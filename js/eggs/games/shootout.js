import { reducedMotion, rand, particles } from '../../engine.js';
import { wait, stage, prop, element } from '../stage.js';
import { gameControls } from '../controls.js';
import { bestOf } from '../scores.js';

const SWIPE_MIN = 30;
const GOAL_SIZE = 150;
const GOAL_HALF = GOAL_SIZE * .42;
const KEEPER_REACH = 30;
const FLIGHT_MS = 450;

// Resolves with how far left or right of centre the next shot crosses the goal line.
// A swipe up shoots along the swipe; a tap above the ball shoots at the tap.
function nextShot(layer, spot, reach, aimLine) {
  return new Promise(resolve => {
    let from = null;
    const down = event => { from = { x: event.clientX, y: event.clientY }; };
    const move = event => {
      if (!from) return;
      const dx = event.clientX - from.x;
      const dy = event.clientY - from.y;
      if (dy > -SWIPE_MIN) return;
      Object.assign(aimLine.style, {
        width: `${Math.hypot(dx / dy * reach, reach)}px`,
        transform: `translate(${spot.x}px, ${spot.y}px) rotate(${Math.atan2(dy, dx)}rad)`
      });
    };
    const up = event => {
      if (!from) return;
      const dx = event.clientX - from.x;
      const dy = event.clientY - from.y;
      const tapped = Math.hypot(dx, dy) < 10 && event.clientY < spot.y - 40;
      from = null;
      Object.assign(aimLine.style, { width: '0' });
      if (dy > -SWIPE_MIN && !tapped) return;
      layer.removeEventListener('pointerdown', down);
      layer.removeEventListener('pointermove', move);
      layer.removeEventListener('pointerup', up);
      resolve(tapped ? (event.clientX - spot.x) / (event.clientY - spot.y) * reach : dx / dy * reach);
    };
    layer.addEventListener('pointerdown', down);
    layer.addEventListener('pointermove', move);
    layer.addEventListener('pointerup', up);
  });
}

// The keeper paces the goal line; swipe up or tap the goal to shoot where he is not.
// His speed and reach, and the spot you shoot from, change every game.
// Resolves with the number of shots it took to score.
export async function shootout() {
  if (reducedMotion.matches || document.hidden) return undefined;
  const w = innerWidth;
  const h = innerHeight;
  const layer = stage();
  layer.classList.add('fairway', 'pitch');
  const goal = { x: w / 2, y: h * .22 };
  const spot = { x: w * rand(.25, .75), y: h * rand(.7, .8) };
  const pace = rand(360, 640);
  const range = GOAL_SIZE * rand(.28, .4);
  const lead = rand(0, Math.PI * 2);
  const reach = goal.y - spot.y;
  const net = prop(layer, '🥅', GOAL_SIZE, goal.x, goal.y);
  const keeper = prop(layer, '🧤', 44, goal.x, goal.y + GOAL_SIZE * .28);
  const aimLine = element(layer, 'i', 'aim', '');
  const ball = prop(layer, '⚽', 36, spot.x, spot.y);
  const card = prop(layer, '', 16, w / 2, 26);
  card.classList.add('hud');
  const { quit } = gameControls(layer, { id: 'shootout', best: () => bestOf('shootout'), format: value => `${value}` }, () => {});
  const hint = prop(layer, '👆', 34, spot.x + 26, spot.y + 10);
  hint.animate([
    { transform: 'translateY(0)', opacity: 0 },
    { transform: 'translateY(0)', opacity: 1, offset: .2 },
    { transform: `translateY(${reach * .45}px)`, opacity: 1, offset: .8 },
    { transform: `translateY(${reach * .45}px)`, opacity: 0 }
  ], { duration: 1500, iterations: Infinity });
  let keeperX = 0;
  let frame = 0;
  let diving = false;
  const patrol = now => {
    if (!diving) {
      keeperX = Math.sin(now / pace + lead) * range;
      keeper.style.transform = `translateX(${keeperX}px)`;
    }
    frame = requestAnimationFrame(patrol);
  };
  frame = requestAnimationFrame(patrol);
  try {
    let scored = false;
    let shots = 0;
    while (!scored) {
      card.textContent = `⚽ ${shots}`;
      const offset = await Promise.race([nextShot(layer, spot, reach, aimLine), quit]);
      if (offset === undefined) return undefined;
      const aim = Math.min(Math.max(offset, 12 - spot.x), w - 12 - spot.x);
      const lands = spot.x + aim - goal.x;
      shots += 1;
      card.textContent = `⚽ ${shots}`;
      hint.remove();
      const flight = ball.animate([
        { transform: 'translate(0, 0) scale(1) rotate(0deg)' },
        { transform: `translate(${aim}px, ${reach}px) scale(.6) rotate(540deg)` }
      ], { duration: FLIGHT_MS, easing: 'ease-out', fill: 'forwards' });
      await flight.finished;
      const saved = Math.abs(lands - keeperX) < KEEPER_REACH;
      scored = Math.abs(lands) < GOAL_HALF && !saved;
      if (scored) {
        particles(net, ['🎉', '✨', '⚽'], 14);
        await net.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }],
          { duration: 300, iterations: 3 }).finished;
      } else {
        diving = saved;
        if (saved) {
          particles(keeper, ['🧤', '💥'], 6);
          keeper.animate([{ scale: 1 }, { scale: 1.5 }, { scale: 1 }], { duration: 350 });
        }
        await wait(550);
        flight.cancel();
        diving = false;
      }
    }
    return shots;
  } finally {
    cancelAnimationFrame(frame);
    layer.remove();
  }
}
