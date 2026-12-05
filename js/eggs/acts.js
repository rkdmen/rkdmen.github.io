import { play, reducedMotion, rand } from '../engine.js';
import { onScreen } from '../gravity.js';
import { rocketSmoke, champagneBubbles, floatUp } from '../trails.js';
import { wait, standIns, restore, stage, prop } from './stage.js';

const CORK_MS = 3500;
const CORK_SPEED = .9;
const CORK_RADIUS = 6;
const HIT_COOLDOWN_MS = 600;

// The cork shoots off the bottle, bounces around the screen and knocks every emoji it crosses.
export async function corkPop(bottle, targets) {
  if (reducedMotion.matches || document.hidden) return;
  const w = innerWidth;
  const h = innerHeight;
  const from = bottle.getBoundingClientRect();
  const boxes = targets.filter(el => el !== bottle && onScreen(el))
    .map(el => ({ el, rect: el.getBoundingClientRect(), hitAt: 0 }));
  const layer = stage();
  const cork = document.createElement('i');
  cork.className = 'cork';
  layer.append(cork);
  champagneBubbles(bottle, 10);
  play(bottle, { rotate: [0, -20, 14, 0], scale: [1, 1.25, 1] }, { duration: .5 });
  const angle = rand(-2.2, -.9);
  let x = from.left + from.width / 2;
  let y = from.top;
  let vx = Math.cos(angle) * CORK_SPEED;
  let vy = Math.sin(angle) * CORK_SPEED;
  try {
    await new Promise(resolve => {
      const started = performance.now();
      let last = started;
      const step = now => {
        const dt = Math.min(now - last, 33);
        last = now;
        x += vx * dt;
        y += vy * dt;
        if (x < CORK_RADIUS || x > w - CORK_RADIUS) {
          vx = -vx;
          x = Math.min(Math.max(x, CORK_RADIUS), w - CORK_RADIUS);
        }
        if (y < CORK_RADIUS || y > h - CORK_RADIUS) {
          vy = -vy;
          y = Math.min(Math.max(y, CORK_RADIUS), h - CORK_RADIUS);
        }
        boxes.forEach(box => {
          const inside = x > box.rect.left && x < box.rect.right && y > box.rect.top && y < box.rect.bottom;
          if (inside && now - box.hitAt > HIT_COOLDOWN_MS) {
            box.hitAt = now;
            play(box.el, { rotate: [0, rand(-30, 30), 0], y: [0, -12, 0], scale: [1, 1.3, 1] }, { duration: .45 });
          }
        });
        cork.style.transform = `translate(${x}px, ${y}px) rotate(${(now - started) * .8}deg)`;
        cork.style.opacity = Math.min(1, (CORK_MS - (now - started)) / 400);
        if (now - started < CORK_MS) {
          requestAnimationFrame(step);
        } else {
          resolve();
        }
      };
      requestAnimationFrame(step);
    });
  } finally {
    layer.remove();
  }
}

// The bull paws back, charges a red cape at the left edge, and comes back around from the right.
export async function bullRun(bull) {
  if (reducedMotion.matches || document.hidden) return;
  const w = innerWidth;
  const layer = stage();
  const [actor] = standIns([bull]);
  if (!actor) {
    layer.remove();
    return;
  }
  const { ghost, rect } = actor;
  const cape = prop(layer, '🟥', 34, 34, rect.top + rect.height / 2);
  const toCape = -(rect.left - 50);
  try {
    await cape.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 250, fill: 'both' }).finished;
    await ghost.animate([
      { transform: 'translateX(0) rotate(0deg)' },
      { transform: 'translateX(14px) rotate(8deg)', offset: .35, easing: 'ease-in' },
      { transform: `translateX(${toCape}px) rotate(-6deg)` }
    ], { duration: 900, fill: 'forwards' }).finished;
    cape.animate([
      { transform: 'translate(0, 0) rotate(0deg)', opacity: 1 },
      { transform: 'translate(20px, -90px) rotate(-220deg)', opacity: 0 }
    ], { duration: 450, easing: 'ease-out', fill: 'forwards' });
    await ghost.animate([
      { transform: `translateX(${toCape}px) rotate(-6deg)` },
      { transform: `translateX(${-(rect.right + 60)}px) rotate(-6deg)` }
    ], { duration: 220, easing: 'linear', fill: 'forwards' }).finished;
    await ghost.animate([
      { transform: `translateX(${w - rect.left + 60}px)` },
      { transform: 'translateX(0)' }
    ], { duration: 650, easing: 'ease-out', fill: 'forwards' }).finished;
  } finally {
    restore([actor]);
    layer.remove();
  }
}

const HEARTS = ['❤️', '💕', '💗'];

// Hearts drift up from every emoji.
export function heartShower(emojis) {
  if (reducedMotion.matches || document.hidden) return;
  emojis.filter(onScreen).forEach(el => setTimeout(() => floatUp(el, HEARTS, 1), rand(0, 2800)));
}

// Flames lick under each food emoji while it flips like on a grill, then it smokes.
export async function grill(foods) {
  if (reducedMotion.matches || document.hidden) return;
  const layer = stage();
  try {
    await Promise.all(foods.filter(onScreen).map(async (el, i) => {
      const r = el.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const fire = prop(layer, '🔥', r.width * .7, x, r.bottom + 2);
      const burning = fire.animate([
        { transform: 'scale(.6) rotate(-6deg)', opacity: .7 },
        { transform: 'scale(1.1) rotate(6deg)', opacity: 1 }
      ], { duration: 160, iterations: Infinity, direction: 'alternate' });
      await wait(300 + i * 110);
      await play(el, { rotateX: [0, 180, 360], y: [0, -16, 0] }, { duration: .7 });
      for (let puff = 0; puff < 3; puff++) {
        rocketSmoke(x + rand(-4, 4), r.top);
      }
      await wait(500);
      burning.cancel();
      fire.remove();
    }));
  } finally {
    layer.remove();
  }
}

const HEIST_ANTS = 4;
const HEIST_MS = 1800;

// Ants lift the food, carry it off the right edge and bring it back from the left.
export async function antHeist(food) {
  if (reducedMotion.matches || document.hidden) return;
  const [actor] = standIns([food]);
  if (!actor) return;
  const { ghost, rect } = actor;
  const layer = stage();
  const ants = Array.from({ length: HEIST_ANTS }, (_, i) => (
    prop(layer, '🐜', rect.width * .4, rect.left + (i + .5) * rect.width / HEIST_ANTS, rect.bottom + 2)
  ));
  const carry = (from, to) => Promise.all([
    ghost.animate([{ transform: `translate(${from}px, -8px)` }, { transform: `translate(${to}px, -8px)` }],
      { duration: HEIST_MS, easing: 'linear', fill: 'forwards' }).finished,
    ...ants.map(ant => ant.animate([{ transform: `translateX(${from}px) scaleX(-1)` }, { transform: `translateX(${to}px) scaleX(-1)` }],
      { duration: HEIST_MS, easing: 'linear', fill: 'forwards' }).finished)
  ]);
  try {
    await carry(0, innerWidth - rect.left + 60);
    await wait(500);
    await carry(-(rect.right + 60), 0);
  } finally {
    restore([actor]);
    layer.remove();
  }
}
