import { STAY_PUT } from '../behaviors.js';
import { surprise } from '../celebration.js';
import { play, reducedMotion, choose } from '../engine.js';
import { blackHole, slotMachine, liftoff, hacked, reshuffle, newton, taegeuk, snowGlobe } from './page.js';
import { avalanche, nightMode, skyline, roadTrip, flyover, stockTicker, shoeDrop } from './shows.js';
import { corkPop, bullRun, heartShower, grill, antHeist } from './acts.js';
import { golfGame, toPar } from './games/golf.js';
import { shootout } from './games/shootout.js';
import { sushiBelt } from './games/sushi.js';
import { slalom } from './games/slalom.js';
import { bossFight } from './boss.js';
import { openArcade } from './arcade.js';
import { bestOf, keepLowest, record, countVisit } from './scores.js';
import { createTracker } from './tracker.js';
import { applySixteenBit } from './modes.js';

const HOLD_MS = 600;
const DOUBLE_TAP_MS = 400;

function onHold(el, run) {
  let hold;
  el?.addEventListener('pointerdown', () => { hold = setTimeout(run, HOLD_MS); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(type => el?.addEventListener(type, () => clearTimeout(hold)));
  el?.addEventListener('contextmenu', event => event.preventDefault());
}

function onDoubleTap(el, run) {
  let last = -DOUBLE_TAP_MS;
  el?.addEventListener('click', () => {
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
const OVERLAYS = ['tipsy', 'caffeine', 'flyover', 'heartbeat', 'meltdown', 'disco', 'cork', 'grill', 'shoeDrop'];

const graphemes = new Intl.Segmenter();
const isSingleGlyph = text => [...graphemes.segment(text)].length === 1;

// Every easter egg and the gesture that starts it. `takeover` runs a scene with the rest of the page paused.
export function wireEggs({ emojis, title, takeover, trigger, isBusy }) {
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
  const caffeine = () => {
    if (reducedMotion.matches || document.documentElement.classList.contains('wired')) return;
    pageMode('wired', 5000);
    const rush = setInterval(() => trigger(choose(emojis)), 60);
    setTimeout(() => clearInterval(rush), 5000);
  };

  const bossRun = async () => {
    const outcome = await bossFight(by('devil'), emojis.map(el => el.textContent).filter(isSingleGlyph));
    if (outcome === 'won') await surprise(title, emojis);
  };
  // Plays a game where the lowest result wins, then files the result under its history and best.
  const scored = (id, game) => async () => {
    const result = await game();
    keepLowest(id, result);
    record(id, result);
  };
  const plain = value => `${value}`;
  const games = [
    { id: 'golf3', glyph: '⛳', best: () => bestOf('golf3'), format: total => `${total} (${toPar(Math.round(total))})`, play: scored('golf3', golfGame) },
    { id: 'shootout', glyph: '⚽', best: () => bestOf('shootout'), format: plain, play: scored('shootout', shootout) },
    { id: 'slalom', glyph: '🏂', best: () => bestOf('slalom'), format: plain, play: scored('slalom', slalom) },
    { id: 'sushi', glyph: '🍣', best: () => bestOf('sushi'), format: seconds => `${seconds}s`, play: scored('sushi', sushiBelt) },
    { id: 'boss', glyph: '😈', best: () => Number(localStorage.getItem('boss-best')) || 0, format: plain, play: bossRun }
  ];
  const [golf, penalties, gates, sushi] = games;
  const visits = countVisit();
  const arcade = () => takeover(async () => {
    const game = await openArcade(games, visits);
    if (game) await game.play();
  });

  // [egg id, element, what it starts]
  const holds = [
    ['blackHole', by('earth'), () => takeover(() => blackHole(by('earth'), rowItems().filter(el => el !== by('earth'))))],
    ['avalanche', by('ski'), () => takeover(avalanche)],
    ['night', labelled('Moon'), () => takeover(() => nightMode(labelled('Moon')))],
    ['hacked', by('code'), () => takeover(() => hacked(rowItems()))],
    ['tipsy', by('wine'), () => pageMode('tipsy', 5000)],
    ['caffeine', by('steam'), caffeine],
    ['flyover', by('fly'), () => flyover(foodRow().map(el => el.textContent).join(''))],
    ['heartbeat', by('heart'), () => { pageMode('heartbeat', 4000); heartShower(emojis); }],
    ['reshuffle', by('shuffle'), () => takeover(() => reshuffle(movable()))],
    ['antHeist', by('crawl'), () => takeover(() => antHeist(choose(foods.filter(el => el !== by('sushi')))))],
    ['meltdown', by('bite'), () => pageMode('melting', 4250)],
    ['taegeuk', by('korea'), () => takeover(() => taegeuk(rowItems()))],
    ['boss', by('devil'), () => takeover(bossRun)],
    ['arcade', title, arcade]
  ];
  const doubleTaps = [
    ['disco', title, disco],
    ['slots', by('coin'), () => takeover(() => slotMachine(foodRow(), by('coin')))],
    ['cork', by('champagne'), () => corkPop(by('champagne'), emojis)],
    ['skyline', by('liberty'), () => takeover(() => skyline(by('liberty')))],
    ['golf', labelled('Golf'), () => takeover(golf.play)],
    ['shootout', by('kick'), () => takeover(penalties.play)],
    ['roadTrip', by('drive'), () => takeover(() => roadTrip(by('drive')))],
    ['bullRun', by('charge'), () => takeover(() => bullRun(by('charge')))],
    ['grill', by('sizzle'), () => grill(foods)],
    ['ticker', by('crawl'), () => takeover(() => stockTicker(by('crawl')))],
    ['shoeDrop', by('stomp'), shoeDrop],
    ['sushi', by('sushi'), () => takeover(sushi.play)],
    ['newton', by('apple'), () => takeover(() => newton(by('apple'), emojis.filter(el => el !== by('apple'))))],
    ['slalom', by('ski'), () => takeover(gates.play)]
  ];
  // Shake and the Konami code are left out of the count: no single device can do both.
  const found = createTracker([...holds, ...doubleTaps].map(([id]) => id).concat('liftoff', 'tabReturn'), arcade);
  // A scene that needs the page neither starts nor counts as found while another one has it.
  const discover = (id, run) => () => {
    if (isBusy() && !OVERLAYS.includes(id)) return;
    found(id);
    run();
  };
  holds.forEach(([id, el, run]) => onHold(el, discover(id, run)));
  doubleTaps.forEach(([id, el, run]) => onDoubleTap(el, discover(id, run)));

  wireLiftoff(discover('liftoff', () => takeover(() => liftoff(rowItems()))));
  wireKonami(disco);
  wireShake(() => takeover(() => snowGlobe(rowItems())));
  wireTabReturn(() => {
    if (reducedMotion.matches || isBusy()) return;
    found('tabReturn');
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
