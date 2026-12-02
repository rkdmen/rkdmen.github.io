import { play, reducedMotion, makeStandIn, rand, choose } from './engine.js';
import { onScreen } from './gravity.js';
import { moneyRain } from './trails.js';

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

function standIns(items) {
  return items.filter(onScreen).map(el => {
    const { ghost, rect } = makeStandIn(el);
    el.style.visibility = 'hidden';
    return { el, ghost, rect };
  });
}

function restore(actors) {
  actors.forEach(({ el, ghost }) => {
    ghost.remove();
    el.style.visibility = '';
  });
}

const SPIRAL_STEPS = 14;
const SPIRAL_TURN = Math.PI * 1.6;

// Offsets from home that circle the hole while closing in on it.
function spiral(dx, dy) {
  return Array.from({ length: SPIRAL_STEPS + 1 }, (_, i) => {
    const t = i / SPIRAL_STEPS;
    const angle = SPIRAL_TURN * t;
    const x = dx - (dx * Math.cos(angle) - dy * Math.sin(angle)) * (1 - t);
    const y = dy - (dx * Math.sin(angle) + dy * Math.cos(angle)) * (1 - t);
    return { transform: `translate(${x}px, ${y}px) rotate(${t * 540}deg) scale(${1 - t * .95})`, opacity: t < 1 ? 1 : 0 };
  });
}

// Everything spirals into the earth, the page goes dark, then it all blasts back home.
export async function blackHole(earth, items) {
  if (reducedMotion.matches || document.hidden) return;
  const root = document.documentElement;
  const hole = earth.getBoundingClientRect();
  const cx = hole.left + hole.width / 2;
  const cy = hole.top + hole.height / 2;
  const actors = standIns(items).map(actor => ({
    ...actor,
    dx: cx - (actor.rect.left + actor.rect.width / 2),
    dy: cy - (actor.rect.top + actor.rect.height / 2)
  }));
  try {
    play(earth, { scale: [1, 1.7], rotate: [0, 360] }, { duration: 1.9, ease: 'easeIn' });
    await Promise.all(actors.map(({ ghost, dx, dy }) => ghost.animate(spiral(dx, dy), {
      duration: 1500, delay: rand(0, 400), easing: 'ease-in', fill: 'both'
    }).finished));
    root.classList.add('blackout');
    await play(earth, { scale: [1.7, 0] }, { duration: .35 });
    await wait(550);
    root.classList.remove('blackout');
    play(earth, { scale: [0, 1.4, 1], rotate: [0, 0] }, { duration: .6, ease: 'easeOut' });
    await Promise.all(actors.map(({ ghost, dx, dy }) => ghost.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(.05)`, opacity: 1 },
      { transform: `translate(${-dx * .18}px, ${-dy * .18}px) scale(1.25)`, opacity: 1, offset: .6 },
      { transform: 'translate(0, 0) scale(1)', opacity: 1 }
    ], { duration: 800, delay: rand(0, 150), easing: 'ease-out', fill: 'both' }).finished));
  } finally {
    root.classList.remove('blackout');
    restore(actors);
  }
}

const REEL_TICK_MS = 70;
const FIRST_STOP_MS = 900;
const STOP_GAP_MS = 140;

// The row spins like slot reels, stops left to right on one symbol, and pays out.
export async function slotMachine(reels, coin) {
  if (reducedMotion.matches || document.hidden) return;
  const actors = standIns(reels);
  const symbols = actors.map(({ ghost }) => ghost.textContent);
  const jackpot = choose(symbols);
  actors.forEach(({ ghost }) => ghost.classList.add('reel'));
  const spin = setInterval(() => {
    actors.forEach(({ ghost }) => {
      if (ghost.classList.contains('reel')) ghost.textContent = choose(symbols);
    });
  }, REEL_TICK_MS);
  try {
    await Promise.all(actors.map(async ({ ghost }, i) => {
      await wait(FIRST_STOP_MS + i * STOP_GAP_MS);
      ghost.classList.remove('reel');
      ghost.textContent = jackpot;
      await ghost.animate([
        { transform: 'translateY(-8px) scale(1.3)' },
        { transform: 'translateY(0) scale(1)' }
      ], { duration: 220, easing: 'ease-out' }).finished;
    }));
    await Promise.all([
      moneyRain(coin, 22),
      ...actors.map(({ ghost }, i) => ghost.animate([
        { transform: 'translateY(0)' }, { transform: 'translateY(-10px)' }, { transform: 'translateY(0)' }
      ], { duration: 360, delay: i * 40, iterations: 3 }).finished)
    ]);
  } finally {
    clearInterval(spin);
    restore(actors);
  }
}
