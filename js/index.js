import { behaviors, STAY_PUT } from './behaviors.js';
import { surprise } from './celebration.js';
import { play, reducedMotion, rand, choose } from './engine.js';
import { entrance } from './intro.js';
import { coffeeSteam, idleTrails, bloodDrops, torchFlicker } from './trails.js';
import { cycleGreeting } from './greeting.js';
import { waveFlags } from './flags.js';
import { startStarfield } from './stars.js';
import { blackHole, slotMachine, avalanche, nightMode, corkPop, skyline, golfGame, liftoff, hacked, shootout,
  roadTrip, flyover, bullRun, heartShower, grill, reshuffle, stockTicker, antHeist, shoeDrop, sushiBelt, newton,
  taegeuk, slalom, snowGlobe } from './eggs.js';
import { bossFight } from './boss.js';

const emojis = [...document.querySelectorAll('.emoji')];
const drinks = emojis.filter(el => ['cheers', 'wine', 'sway'].includes(el.dataset.action));
const ball = emojis.find(el => el.dataset.action === 'kick');
const golfer = emojis.find(el => el.getAttribute('aria-label') === 'Golfer');
const heart = emojis.find(el => el.dataset.action === 'heart');
const noEntry = emojis.find(el => el.dataset.action === 'censor');
const coffee = emojis.find(el => el.dataset.action === 'steam');
const adobe = emojis.find(el => el.dataset.action === 'bleed');
const statue = emojis.find(el => el.dataset.action === 'liberty');
const earth = emojis.find(el => el.dataset.action === 'earth');
const coin = emojis.find(el => el.dataset.action === 'coin');
const moon = emojis.find(el => el.getAttribute('aria-label') === 'Moon');
const golfFlag = emojis.find(el => el.getAttribute('aria-label') === 'Golf');
const champagne = emojis.find(el => el.dataset.action === 'champagne');
const byAction = action => emojis.find(el => el.dataset.action === action);
const rowItems = () => [...document.querySelectorAll('.emoji-line > *')];
const foodRow = emojis.filter(el => el.parentElement === coffee?.parentElement);
const vehicles = {
  car: emojis.find(el => el.dataset.action === 'drive'),
  plane: emojis.find(el => el.dataset.action === 'fly'),
  board: emojis.find(el => el.dataset.action === 'ski')
};
const busy = new WeakSet();
const lastRun = new WeakMap();
const highlights = ['fly', 'ski', 'kick', 'drive', 'heart', 'cheers', 'wine'];
let ticks = 0;
let surpriseRunning = false;

function participants(el) {
  if (el === ball || el === golfer) return [ball, golfer];
  if (drinks.includes(el)) return drinks;
  return [el];
}

function trigger(el, clicked = false) {
  if (!el || document.hidden || reducedMotion.matches || surpriseRunning) return;
  const group = participants(el);
  if (group.some(item => !item)) return;
  // Taps always run; only the idle scheduler waits for an emoji to finish.
  if (!clicked && group.some(item => busy.has(item))) return;
  if (!clicked && performance.now() - (lastRun.get(el) || 0) < 1100) return;
  const behavior = behaviors[el.dataset.action];
  if (!behavior) return;
  group.forEach(item => { busy.add(item); lastRun.set(item, performance.now()); });
  Promise.resolve().then(() => behavior(el, { emojis, drinks, clicked, trigger, takeover }))
    .catch(() => {}).finally(() => group.forEach(item => busy.delete(item)));
}

emojis.forEach(el => el.addEventListener('click', () => trigger(el, true)));

function tick() {
  if (!document.hidden && !reducedMotion.matches && !surpriseRunning) {
    ticks++;
    if (ticks % 4 === 0) trigger(choose(drinks));
    const pool = ticks % 3 === 0 ? emojis.filter(e => highlights.includes(e.dataset.action)) : emojis;
    trigger(choose(pool));
    if (Math.random() < .3) trigger(choose(emojis));
  }
  setTimeout(tick, rand(300, 540));
}

// Signature moments and ambient effects keep their own beat, independent of the random scheduler.
function every(min, max, run) {
  if (!document.hidden && !surpriseRunning) run();
  setTimeout(() => every(min, max, run), rand(min, max));
}

const title = document.querySelector('.headline');
// Page-wide scenes pause the idle scheduler and every other tap until they finish.
async function takeover(run) {
  if (surpriseRunning || reducedMotion.matches) return;
  surpriseRunning = true;
  try {
    await run();
  } finally {
    surpriseRunning = false;
  }
}

title?.addEventListener('click', () => takeover(() => surprise(title, emojis)));

const HOLD_MS = 600;
function onHold(el, run) {
  let hold;
  el?.addEventListener('pointerdown', () => { hold = setTimeout(run, HOLD_MS); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(type => el?.addEventListener(type, () => clearTimeout(hold)));
  el?.addEventListener('contextmenu', event => event.preventDefault());
}

onHold(earth, () => takeover(() => blackHole(earth, rowItems().filter(el => el !== earth))));
onHold(vehicles.board, () => takeover(avalanche));
onHold(moon, () => takeover(() => nightMode(moon)));
onHold(emojis.find(el => el.dataset.action === 'code'), () => takeover(() => hacked(rowItems())));
onHold(emojis.find(el => el.dataset.action === 'wine'), () => pageMode('tipsy', 5000));
onHold(coffee, caffeine);
onHold(vehicles.plane, () => flyover(foodRow.map(el => el.textContent).join('')));
onHold(heart, () => {
  pageMode('heartbeat', 4000);
  heartShower(emojis);
});
onHold(byAction('shuffle'), () => takeover(() => reshuffle(emojis.filter(el => !STAY_PUT.includes(el.dataset.action) && getComputedStyle(el).visibility !== 'hidden'))));
onHold(byAction('crawl'), () => takeover(() => antHeist(choose(foodRow.slice(foodRow.indexOf(byAction('sizzle')))))));
onHold(byAction('bite'), () => pageMode('melting', 4250));
const graphemes = new Intl.Segmenter();
const isSingleGlyph = text => [...graphemes.segment(text)].length === 1;
onHold(byAction('devil'), () => takeover(async () => {
  await bossFight(byAction('devil'), emojis.map(el => el.textContent).filter(isSingleGlyph));
  await surprise(title, emojis);
}));
onHold(byAction('korea'), () => takeover(() => taegeuk(rowItems())));

// Runs once `count` taps land with no more than `gap` ms between them.
function onTaps(el, count, gap, run) {
  let taps = 0;
  let last = 0;
  el?.addEventListener('click', () => {
    const now = performance.now();
    taps = now - last < gap ? taps + 1 : 1;
    last = now;
    if (taps === count) {
      taps = 0;
      run();
    }
  });
}

function pageMode(name, ms) {
  const root = document.documentElement;
  if (reducedMotion.matches || root.classList.contains(name)) return;
  root.classList.add(name);
  setTimeout(() => root.classList.remove(name), ms);
}
const disco = () => pageMode('disco', 5000);

const RUSH_MS = 5000;
// Everything fidgets at once.
function caffeine() {
  if (reducedMotion.matches || document.documentElement.classList.contains('wired')) return;
  pageMode('wired', RUSH_MS);
  const rush = setInterval(() => trigger(choose(emojis)), 60);
  setTimeout(() => clearInterval(rush), RUSH_MS);
}

onTaps(coin, 2, 400, () => takeover(() => slotMachine(foodRow, coin)));
onTaps(title, 2, 400, disco);
onTaps(champagne, 2, 400, () => corkPop(champagne, emojis));
onTaps(statue, 2, 400, () => takeover(() => skyline(statue)));
onTaps(golfFlag, 2, 400, () => takeover(golfGame));
onTaps(ball, 2, 400, () => takeover(shootout));
onTaps(vehicles.car, 2, 400, () => takeover(() => roadTrip(vehicles.car)));
onTaps(byAction('charge'), 2, 400, () => takeover(() => bullRun(byAction('charge'))));
onTaps(byAction('sizzle'), 2, 400, () => grill(foodRow.slice(foodRow.indexOf(byAction('sushi')))));
onTaps(byAction('crawl'), 2, 400, () => takeover(() => stockTicker(byAction('crawl'))));
onTaps(byAction('stomp'), 2, 400, shoeDrop);
onTaps(byAction('sushi'), 2, 400, () => takeover(sushiBelt));
onTaps(byAction('apple'), 2, 400, () => takeover(() => newton(byAction('apple'), emojis.filter(el => el.dataset.action !== 'apple'))));
onTaps(vehicles.board, 2, 400, () => takeover(slalom));

const SHAKE_FORCE = 22;
addEventListener('devicemotion', event => {
  const { x, y, z } = event.acceleration ?? {};
  if (Math.hypot(x ?? 0, y ?? 0, z ?? 0) > SHAKE_FORCE) takeover(() => snowGlobe(rowItems()));
});

const pageTitle = document.title;
document.addEventListener('visibilitychange', () => {
  document.title = document.hidden ? '👀' : pageTitle;
  if (document.hidden || reducedMotion.matches || surpriseRunning) return;
  emojis.forEach((el, i) => play(el, { rotate: [0, -20, 20, -12, 0] }, { duration: .7, delay: i * .02 }));
});

const launch = () => takeover(() => liftoff(rowItems()));
const SWIPE_PX = 160;
const SWIPE_MS = 350;
let swipe;
addEventListener('touchstart', event => {
  swipe = { y: event.touches[0].clientY, at: performance.now() };
}, { passive: true });
addEventListener('touchend', event => {
  const rise = swipe ? swipe.y - event.changedTouches[0].clientY : 0;
  if (rise > SWIPE_PX && performance.now() - swipe.at < SWIPE_MS) launch();
});
const WHEEL_PX = 500;
let wheeled = 0;
let wheeledAt = 0;
addEventListener('wheel', event => {
  const now = performance.now();
  wheeled = now - wheeledAt < 300 ? wheeled + event.deltaY : event.deltaY;
  wheeledAt = now;
  if (Math.abs(wheeled) > WHEEL_PX) {
    wheeled = 0;
    launch();
  }
}, { passive: true });

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let typed = [];
addEventListener('keydown', event => {
  typed = [...typed, event.key].slice(-KONAMI.length);
  if (typed.join() === KONAMI.join()) disco();
});

cycleGreeting(document.querySelector('.greeting'));
waveFlags(emojis.filter(el => ['korea', 'usa'].includes(el.dataset.action)));

const whenVisible = () => new Promise(resolve => {
  const onChange = () => {
    if (document.hidden) return;
    document.removeEventListener('visibilitychange', onChange);
    requestAnimationFrame(resolve);
  };
  document.addEventListener('visibilitychange', onChange);
  onChange();
});

if (!reducedMotion.matches) {
  whenVisible().then(() => {
    setTimeout(() => every(1400, 2200, () => coffeeSteam(coffee)), 700);
    setTimeout(() => every(1000, 2000, () => torchFlicker(statue, 450)), 900);
    return entrance();
  }).catch(() => {}).finally(() => {
    // Fill the genuinely empty area below the emojis with random ambient starlight.
    setTimeout(startStarfield, 400);
    trigger(choose(drinks));
    setTimeout(tick, 220);
    setTimeout(() => every(2000, 2800, () => trigger(heart)), 750);
    setTimeout(() => every(3500, 5500, () => trigger(noEntry)), 1500);
    setTimeout(() => every(5000, 8000, () => trigger(vehicles.board)), 2500);
    setTimeout(() => every(380, 600, () => idleTrails(vehicles)), 300);
    setTimeout(() => every(900, 1700, () => bloodDrops(adobe, 1)), 1100);
  });
}
