import { STAY_PUT } from '../behaviors.js';
import { surprise } from '../celebration.js';
import { play, reducedMotion, rand, choose } from '../engine.js';
import { blackHole, slotMachine, liftoff, hacked, reshuffle, newton, taegeuk, snowGlobe } from './page.js';
import { nightMode, skyline, roadTrip, stockTicker, shoeDrop } from './shows.js';
import { corkPop, bullRun, heartShower, grill, antHeist } from './acts.js';
import { finale } from './controls.js';
import { keepLowest, keepHighest } from './scores.js';
import { applySixteenBit } from './modes.js';

const DOUBLE_TAP_MS = 400;

// Each game's code downloads on its first play, so the page itself loads light.
const GAMES = {
  golf: () => import('./games/golf.js').then(m => ({ play: m.golfGame, score: m.GOLF_SCORE })),
  shootout: () => import('./games/shootout.js').then(m => ({ play: m.shootout, score: m.SHOOTOUT_SCORE })),
  sushi: () => import('./games/sushi.js').then(m => ({ play: m.sushiBelt, score: m.SUSHI_SCORE })),
  slalom: () => import('./games/slalom.js').then(m => ({ play: m.slalom, score: m.SLALOM_SCORE })),
  run: () => import('./games/run.js').then(m => ({ play: m.nightRun, score: m.RUN_SCORE })),
  sky: () => import('./games/sky.js').then(m => ({ play: m.skyShooter, score: m.SKY_SCORE }))
};

// Listens on the document: an emoji gliding away is hidden, so a second tap lands on the empty slot behind it.
function onDoubleTap(el, run) {
  if (!el) return;
  let last = -DOUBLE_TAP_MS;
  const isOnSlot = event => {
    const slot = el.getBoundingClientRect();
    return event.clientX >= slot.left && event.clientX <= slot.right && event.clientY >= slot.top && event.clientY <= slot.bottom;
  };
  document.addEventListener('click', event => {
    if (event.target.closest('.party-stage') || (event.target !== el && !isOnSlot(event))) return;
    const now = performance.now();
    const isSecond = now - last < DOUBLE_TAP_MS;
    last = isSecond ? -DOUBLE_TAP_MS : now;
    if (isSecond) run();
  });
}

function pageMode(name, ms) {
  const root = document.documentElement;
  if (reducedMotion.matches || root.classList.contains(name)) return;
  root.classList.add(name);
  setTimeout(() => root.classList.remove(name), ms);
}

// Eggs that play on top of whatever else is running.
const OVERLAYS = ['heartbeat', 'meltdown', 'disco', 'cork', 'grill', 'shoeDrop'];

const graphemes = new Intl.Segmenter();
const isSingleGlyph = text => [...graphemes.segment(text)].length === 1;

// Every easter egg and the gesture that starts it. `takeover` runs a scene with the rest of the page paused.
export function wireEggs({ emojis, title, takeover, isBusy }) {
  applySixteenBit();
  const by = action => emojis.find(el => el.dataset.action === action);
  const labelled = label => emojis.find(el => el.getAttribute('aria-label') === label);
  const rowItems = () => [...document.querySelectorAll('.emoji-line > *')];
  const foodLine = by('steam')?.parentElement;
  // Read when used: a reshuffle changes who sits in the row.
  const foodRow = () => emojis.filter(el => el.parentElement === foodLine);
  const foods = ['sushi', 'sizzle', 'egg', 'croissant'].map(by);
  const movable = () => emojis.filter(el => !STAY_PUT.includes(el.dataset.action) && getComputedStyle(el).visibility !== 'hidden');
  const disco = () => pageMode('disco', 5000);

  const bossRound = async () => {
    const { bossFight } = await import('./boss.js');
    const { outcome, score } = await bossFight(by('devil'), emojis.map(el => el.textContent).filter(isSingleGlyph));
    if (outcome === 'won') await surprise(title, emojis);
    return outcome === 'quit' ? undefined : score;
  };
  // Plays a game, keeps its best, and shows its result card, again and again until the player closes it. ✕ mid-game skips the card.
  const arcade = (glyph, load, keep) => () => takeover(async () => {
    const { play, score } = await load();
    let again = true;
    while (again) {
      const before = score.best();
      const result = await play();
      if (result === undefined) return;
      keep(score.id, result);
      again = await finale({ glyph, score: score.format(result), isBest: score.best() !== before });
    }
  });
  // Each game emoji pulses on its own slow, random beat.
  [labelled('Golf'), by('kick'), by('ski'), by('sushi'), by('devil'), by('bleed'), by('fly')].forEach(el => {
    el?.classList.add('has-game');
    el?.style.setProperty('--pulse-every', `${rand(7, 12)}s`);
    el?.style.setProperty('--pulse-delay', `${rand(0, 10)}s`);
  });

  // [egg id, element, what it starts]
  const doubleTaps = [
    ['disco', title, disco],
    ['slots', by('coin'), () => takeover(() => slotMachine(foodRow(), by('coin')))],
    ['cork', by('champagne'), () => corkPop(by('champagne'), emojis)],
    ['skyline', by('liberty'), () => takeover(() => skyline(by('liberty')))],
    ['golf', labelled('Golf'), arcade('⛳', GAMES.golf, keepLowest)],
    ['shootout', by('kick'), arcade('⚽', GAMES.shootout, keepHighest)],
    ['roadTrip', by('drive'), () => takeover(() => roadTrip(by('drive')))],
    ['bullRun', by('charge'), () => takeover(() => bullRun(by('charge')))],
    ['grill', by('sizzle'), () => grill(foods)],
    ['ticker', by('crawl'), () => takeover(choose([() => stockTicker(by('crawl')), () => antHeist(choose(foods.filter(el => el !== by('sushi'))))]))],
    ['shoeDrop', by('stomp'), shoeDrop],
    ['sushi', by('sushi'), arcade('🍣', GAMES.sushi, keepHighest)],
    ['newton', by('apple'), () => takeover(() => newton(by('apple'), emojis.filter(el => el !== by('apple'))))],
    ['slalom', by('ski'), arcade('🏂', GAMES.slalom, keepLowest)],
    ['run', by('bleed'), arcade('🔪', GAMES.run, keepHighest)],
    ['blackHole', by('earth'), () => takeover(() => blackHole(by('earth'), rowItems().filter(el => el !== by('earth'))))],
    ['night', labelled('Moon'), () => takeover(() => nightMode(labelled('Moon')))],
    ['hacked', by('code'), () => takeover(() => hacked(rowItems()))],
    ['study', by('matrix'), () => location.assign('./study/')],
    ['wine', by('wine'), () => location.assign('./wine/')],
    ['coffee', by('steam'), () => location.assign('./coffee/')],
    ['whiskey', labelled('Whiskey'), () => location.assign('./whiskey/')],
    ['cocktails', labelled('Cocktail'), () => location.assign('./cocktails/')],
    ['sake', labelled('Sake'), () => location.assign('./sake/')],
    ['sky', by('fly'), arcade('✈️', GAMES.sky, keepHighest)],
    ['heartbeat', by('heart'), () => { pageMode('heartbeat', 4000); heartShower(emojis); }],
    ['reshuffle', by('shuffle'), () => takeover(() => reshuffle(movable()))],
    ['meltdown', by('bite'), () => pageMode('melting', 4250)],
    ['taegeuk', by('korea'), () => takeover(() => taegeuk(rowItems()))],
    ['boss', by('devil'), arcade('😈', () => import('./boss.js').then(m => ({ play: bossRound, score: m.BOSS_SCORE })), () => {})]
  ];
  // A scene that needs the page doesn't start while another one has it.
  const unlessBusy = (id, run) => () => {
    if (isBusy() && !OVERLAYS.includes(id)) return;
    run();
  };
  doubleTaps.forEach(([id, el, run]) => onDoubleTap(el, unlessBusy(id, run)));

  wireLiftoff(unlessBusy('liftoff', () => takeover(() => liftoff(rowItems()))));
  wireKonami(disco);
  wireShake(() => takeover(() => snowGlobe(rowItems())));
  wireTabReturn(() => {
    if (reducedMotion.matches || isBusy()) return;
    emojis.forEach((el, i) => play(el, { rotate: [0, -20, 20, -12, 0] }, { duration: .7, delay: i * .02 }));
  });
}

const SWIPE_PX = 160;
const SWIPE_MS = 350;
const WHEEL_PX = 500;

// A fast swipe up, or a hard scroll on desktop.
function wireLiftoff(run) {
  let swipe;
  addEventListener('touchstart', event => {
    swipe = { y: event.touches[0].clientY, at: performance.now() };
  }, { passive: true });
  addEventListener('touchend', event => {
    const rise = swipe ? swipe.y - event.changedTouches[0].clientY : 0;
    if (rise > SWIPE_PX && performance.now() - swipe.at < SWIPE_MS) run();
  });
  let wheeled = 0;
  let wheeledAt = 0;
  addEventListener('wheel', event => {
    const now = performance.now();
    wheeled = now - wheeledAt < 300 ? wheeled + event.deltaY : event.deltaY;
    wheeledAt = now;
    if (Math.abs(wheeled) > WHEEL_PX) {
      wheeled = 0;
      run();
    }
  }, { passive: true });
}

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

function wireKonami(run) {
  let typed = [];
  addEventListener('keydown', event => {
    typed = [...typed, event.key].slice(-KONAMI.length);
    if (typed.join() === KONAMI.join()) run();
  });
}

const SHAKE_FORCE = 22;

function wireShake(run) {
  addEventListener('devicemotion', event => {
    const { x, y, z } = event.acceleration ?? {};
    if (Math.hypot(x ?? 0, y ?? 0, z ?? 0) > SHAKE_FORCE) run();
  });
}

// The tab title watches while the page is hidden.
function wireTabReturn(run) {
  const pageTitle = document.title;
  document.addEventListener('visibilitychange', () => {
    document.title = document.hidden ? '👀' : pageTitle;
    if (!document.hidden) run();
  });
}
