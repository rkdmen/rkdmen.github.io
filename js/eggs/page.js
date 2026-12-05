import { play, reducedMotion, rand, choose } from '../engine.js';
import { moneyRain, rocketSmoke } from '../trails.js';
import { wait, standIns, restore, stage } from './stage.js';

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

// Everything in the rows blasts off the top of the screen and parachutes back down.
export async function liftoff(items) {
  if (reducedMotion.matches || document.hidden) return;
  const actors = standIns(items).map(actor => ({ ...actor, up: -(actor.rect.bottom + 80) }));
  try {
    await Promise.all(actors.map(async ({ ghost, rect, up }) => {
      await wait(rand(0, 500));
      for (let i = 0; i < 3; i++) {
        rocketSmoke(rect.left + rect.width / 2 + rand(-5, 5), rect.bottom);
      }
      await ghost.animate([
        { transform: 'translateY(0)' },
        { transform: 'translateY(4px)', offset: .15 },
        { transform: `translateY(${up}px)` }
      ], { duration: 1000, easing: 'cubic-bezier(.6, 0, .9, .4)', fill: 'both' }).finished;
    }));
    await wait(400);
    await Promise.all(actors.map(({ ghost, up }) => {
      const chute = document.createElement('span');
      chute.className = 'chute';
      chute.textContent = '🪂';
      ghost.append(chute);
      const sway = rand(14, 30);
      return ghost.animate([
        { transform: `translate(${sway}px, ${up}px) rotate(8deg)` },
        { transform: `translate(${-sway}px, ${up * .66}px) rotate(-8deg)` },
        { transform: `translate(${sway * .6}px, ${up * .33}px) rotate(6deg)` },
        { transform: 'translate(0, 0) rotate(0deg)' }
      ], { duration: rand(1800, 2800), delay: rand(0, 600), easing: 'ease-out', fill: 'both' }).finished
        .then(() => chute.remove());
    }));
  } finally {
    restore(actors);
  }
}

const SCRAMBLE_MS = 2600;
const SCRAMBLE_TICK_MS = 90;

// The page glitches and every emoji scrambles into another, then it all snaps back.
export async function hacked(items) {
  if (reducedMotion.matches || document.hidden) return;
  const root = document.documentElement;
  const actors = standIns(items);
  const glyphs = actors.map(({ ghost }) => ghost.textContent).filter(Boolean);
  const scramble = setInterval(() => {
    actors.forEach(({ ghost }) => { ghost.textContent = choose(glyphs); });
  }, SCRAMBLE_TICK_MS);
  root.classList.add('hacked');
  try {
    await wait(SCRAMBLE_MS);
  } finally {
    clearInterval(scramble);
    root.classList.remove('hacked');
    restore(actors);
  }
}

// Shuffles the given emojis among their own slots for good, sliding each to its new place.
export async function reshuffle(emojis) {
  if (reducedMotion.matches || document.hidden) return;
  const before = new Map(emojis.map(el => [el, el.getBoundingClientRect()]));
  const slots = emojis.map(el => {
    const slot = document.createComment('');
    el.before(slot);
    return slot;
  });
  // Fisher-Yates
  const order = [...emojis];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  slots.forEach((slot, i) => slot.replaceWith(order[i]));
  dispatchEvent(new Event('resize'));
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  await Promise.all(emojis.map(el => {
    const from = before.get(el);
    const to = el.getBoundingClientRect();
    return el.animate([
      { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) rotate(${rand(-200, 200)}deg)` },
      { transform: 'translate(0, 0) rotate(0deg)' }
    ], { duration: rand(700, 1100), easing: 'cubic-bezier(.3, 1.3, .5, 1)' }).finished;
  }));
}

// The apple drops and bounces on the bottom edge, everything else falls after it, then all spring home.
export async function newton(apple, others) {
  if (reducedMotion.matches || document.hidden) return;
  const h = innerHeight;
  const actors = standIns([apple, ...others]);
  const drop = ({ el, ghost, rect }) => {
    const fall = h - rect.bottom;
    return ghost.animate([
      { transform: 'translateY(0)', easing: 'ease-in' },
      { transform: `translateY(${fall}px)`, offset: .3, easing: 'ease-out' },
      { transform: `translateY(${fall * .75}px)`, offset: .42, easing: 'ease-in' },
      { transform: `translateY(${fall}px)`, offset: .54 },
      { transform: `translateY(${fall}px)`, offset: .7, easing: 'cubic-bezier(.3, 1.4, .5, 1)' },
      { transform: 'translateY(0)' }
    ], { duration: 2400, delay: el === apple ? 0 : rand(500, 1000), fill: 'both' }).finished;
  };
  try {
    await Promise.all(actors.map(drop));
  } finally {
    restore(actors);
  }
}

const TAEGEUK_MS = 5000;
const ORBIT_STEPS = 16;

// Everything gathers into a ring that circles a spinning taegeuk, then returns home.
export async function taegeuk(items) {
  if (reducedMotion.matches || document.hidden) return;
  const cx = innerWidth / 2;
  const cy = innerHeight / 2;
  const radius = Math.min(innerWidth, innerHeight) * .36;
  const layer = stage();
  const disc = document.createElement('i');
  disc.className = 'taegeuk';
  Object.assign(disc.style, { left: `${cx}px`, top: `${cy}px`, width: `${radius * 1.3}px`, height: `${radius * 1.3}px` });
  layer.append(disc);
  const actors = standIns(items);
  try {
    disc.animate([
      { transform: 'scale(0) rotate(0deg)' },
      { transform: 'scale(1) rotate(180deg)', offset: .2 },
      { transform: 'scale(1) rotate(900deg)', offset: .8 },
      { transform: 'scale(0) rotate(1080deg)' }
    ], { duration: TAEGEUK_MS, fill: 'both' });
    await Promise.all(actors.map(({ ghost, rect }, i) => {
      const homeX = rect.left + rect.width / 2;
      const homeY = rect.top + rect.height / 2;
      const orbit = Array.from({ length: ORBIT_STEPS + 1 }, (_, step) => {
        const angle = 2 * Math.PI * (i / actors.length + step / ORBIT_STEPS);
        return {
          transform: `translate(${cx + radius * Math.cos(angle) - homeX}px, ${cy + radius * Math.sin(angle) - homeY}px)`,
          offset: .2 + .6 * step / ORBIT_STEPS
        };
      });
      return ghost.animate([{ transform: 'translate(0, 0)' }, ...orbit, { transform: 'translate(0, 0)' }],
        { duration: TAEGEUK_MS, fill: 'both' }).finished;
    }));
  } finally {
    restore(actors);
    layer.remove();
  }
}

// Everything tumbles loose and settles back into place.
export async function snowGlobe(items) {
  if (reducedMotion.matches || document.hidden) return;
  const w = innerWidth;
  const h = innerHeight;
  const tumble = () => `translate(${rand(-w * .3, w * .3)}px, ${rand(-h * .3, h * .3)}px) rotate(${rand(-360, 360)}deg)`;
  const actors = standIns(items);
  try {
    await Promise.all(actors.map(({ ghost }) => ghost.animate([
      { transform: 'translate(0, 0) rotate(0deg)' },
      { transform: tumble() },
      { transform: tumble() },
      { transform: 'translate(0, 0) rotate(0deg)' }
    ], { duration: 2400, easing: 'ease-in-out' }).finished));
  } finally {
    restore(actors);
  }
}
