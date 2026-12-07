import { reducedMotion, rand, particles } from '../../engine.js';
import { wait, stage, prop, element, retire } from '../stage.js';
import { gameControls } from '../controls.js';
import { bestOf } from '../scores.js';
import { gameEffects, centerOf } from '../fx3d.js';

const SWIPE_MIN = 30;
const GOAL_SIZE = 150;
const GOAL_HALF = GOAL_SIZE * .42;
const KEEPER_REACH = 30;
const FLIGHT_MS = 450;

const KICKS = 5;
const POST_WIDTH = 7;
const WALL_FROM_KICK = 3;
const WALL_SPACING = 30;
// Bending the swipe bends the ball, exaggerated so a small curve of the thumb shows.
const BEND_GAIN = 3;
const MAX_BEND = 150;
// Per kick, the keeper gets quicker, reads more shots and dives further.
const KEEPER_PACE = [620, 300];
const KEEPER_READS = [.2, .6];
const DIVE_REACH = [50, 90];
const SCORED = '✅';
const MISSED = '❌';
const OPEN = '·';

export const SHOOTOUT_SCORE = { id: 'shootout5', best: () => bestOf('shootout5'), format: goals => `${goals}/${KICKS}` };

function badgeOf(goals) {
  if (goals === KICKS) return '🏆';
  return goals >= 3 ? '🎉' : '😢';
}

const ramp = ([from, to], kick) => from + (to - from) * kick / (KICKS - 1);

// Resolves with the shot: how far left or right of the ball it crosses the goal line, and how much it bends.
// A swipe up shoots along the swipe and a curved swipe curls it; a tap above the ball shoots straight at the tap.
function nextShot(layer, spot, reach, aimLine) {
  return new Promise(resolve => {
    let path = null;
    const down = event => { path = [{ x: event.clientX, y: event.clientY }]; };
    const move = event => {
      if (!path) return;
      path.push({ x: event.clientX, y: event.clientY });
      const dx = event.clientX - path[0].x;
      const dy = event.clientY - path[0].y;
      if (dy > -SWIPE_MIN) return;
      Object.assign(aimLine.style, {
        width: `${Math.hypot(dx / dy * reach, reach)}px`,
        transform: `translate(${spot.x}px, ${spot.y}px) rotate(${Math.atan2(dy, dx)}rad)`
      });
    };
    const up = event => {
      if (!path) return;
      const [from] = path;
      const dx = event.clientX - from.x;
      const dy = event.clientY - from.y;
      const tapped = Math.hypot(dx, dy) < 10 && event.clientY < spot.y - 40;
      // The swipe's widest sideways bulge from a straight line, positive to the right.
      const chord = Math.hypot(dx, dy) || 1;
      const bulge = path.reduce((widest, p) => {
        const side = ((p.x - from.x) * -dy - (p.y - from.y) * -dx) / chord;
        return Math.abs(side) > Math.abs(widest) ? side : widest;
      }, 0);
      path = null;
      Object.assign(aimLine.style, { width: '0' });
      if (dy > -SWIPE_MIN && !tapped) return;
      layer.removeEventListener('pointerdown', down);
      layer.removeEventListener('pointermove', move);
      layer.removeEventListener('pointerup', up);
      resolve({
        offset: tapped ? (event.clientX - spot.x) / (event.clientY - spot.y) * reach : dx / dy * reach,
        bend: tapped ? 0 : Math.max(-MAX_BEND, Math.min(MAX_BEND, bulge * BEND_GAIN))
      });
    };
    layer.addEventListener('pointerdown', down);
    layer.addEventListener('pointermove', move);
    layer.addEventListener('pointerup', up);
  });
}

// Where the ball is, sideways from the spot, a fraction `u` of the way along a bent shot.
const curveAt = (aim, bend, u) => 2 * u * (1 - u) * (aim / 2 + bend) + u * u * aim;

// Five kicks at a keeper who gets sharper every time; from the third kick a wall stands in the way, so bend the
// swipe to curl the ball around it. Swipe up or tap the goal to shoot. Resolves with the goals scored.
export async function shootout() {
  if (reducedMotion.matches || document.hidden) return undefined;
  const w = innerWidth;
  const h = innerHeight;
  const layer = stage();
  layer.classList.add('fairway', 'pitch');
  const goal = { x: w / 2, y: h * .22 };
  const net = prop(layer, '🥅', GOAL_SIZE, goal.x, goal.y);
  const keeper = prop(layer, '🧤', 44, goal.x, goal.y + GOAL_SIZE * .28);
  const aimLine = element(layer, 'i', 'aim', '');
  const ball = prop(layer, '⚽', 36, 0, 0);
  const card = prop(layer, '', 16, w / 2, 26);
  card.classList.add('hud');
  const { quit } = gameControls(layer, () => {});
  const effects = gameEffects(layer, w, h);
  const hint = prop(layer, '👆', 34, 0, 0);
  const lead = rand(0, Math.PI * 2);
  const range = GOAL_SIZE * rand(.28, .4);
  let pace = KEEPER_PACE[0];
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
  const kicks = [];
  const show = () => {
    card.textContent = `⚽ ${[...kicks, ...Array(KICKS - kicks.length).fill(OPEN)].join('')} ${kicks.filter(k => k === SCORED).length}`;
  };
  try {
    show();
    for (let kick = 0; kick < KICKS; kick++) {
      pace = ramp(KEEPER_PACE, kick);
      const spot = { x: w * rand(.25, .75), y: h * rand(.7, .8) };
      const reach = goal.y - spot.y;
      Object.assign(ball.style, { left: `${spot.x}px`, top: `${spot.y}px` });
      if (kick === 0) {
        Object.assign(hint.style, { left: `${spot.x + 26}px`, top: `${spot.y + 10}px` });
        hint.animate([
          { transform: 'translateY(0)', opacity: 0 },
          { transform: 'translateY(0)', opacity: 1, offset: .2 },
          { transform: `translateY(${reach * .45}px)`, opacity: 1, offset: .8 },
          { transform: `translateY(${reach * .45}px)`, opacity: 0 }
        ], { duration: 1500, iterations: Infinity });
      }
      // The wall stands halfway, in the straight line from the ball to the middle of the goal.
      const wallSize = kick + 1 >= WALL_FROM_KICK ? Math.min(3, kick) : 0;
      const wallX = spot.x + (goal.x - spot.x) / 2 + rand(-15, 15);
      const wall = Array.from({ length: wallSize }, (_, i) => prop(layer, '🧍', 36, wallX + (i - (wallSize - 1) / 2) * WALL_SPACING, spot.y + reach / 2));

      const shot = await Promise.race([nextShot(layer, spot, reach, aimLine), quit]);
      if (shot === undefined) return undefined;
      hint.remove();
      effects.burst('turf', spot.x, spot.y + 12, () => {});
      const aim = Math.min(Math.max(shot.offset, 12 - spot.x), w - 12 - spot.x);
      const lands = spot.x + aim - goal.x;
      const blocked = wallSize > 0 && Math.abs(spot.x + curveAt(aim, shot.bend, .5) - wallX) < wallSize * WALL_SPACING / 2 + 8;

      diving = true;
      const guess = Math.random() < ramp(KEEPER_READS, kick) ? lands : rand(-GOAL_HALF, GOAL_HALF);
      const reachOut = ramp(DIVE_REACH, kick);
      const diveTo = keeperX + Math.min(Math.max(guess - keeperX, -reachOut), reachOut);
      keeper.animate([
        { transform: `translateX(${keeperX}px) rotate(0deg)` },
        { transform: `translateX(${diveTo}px) rotate(${Math.sign(diveTo - keeperX) * 70}deg)` }
      ], { duration: FLIGHT_MS * .8, easing: 'ease-out', fill: 'forwards' });
      const end = blocked ? .5 : 1;
      const frames = Array.from({ length: 13 }, (_, i) => {
        const u = i / 12 * end;
        return { transform: `translate(${curveAt(aim, shot.bend, u)}px, ${reach * u}px) scale(${1 - u * .4}) rotate(${u * 540}deg)` };
      });
      const flight = ball.animate(frames, { duration: FLIGHT_MS * end, easing: 'ease-out', fill: 'forwards' });
      await flight.finished;

      const hitPost = !blocked && Math.abs(Math.abs(lands) - GOAL_HALF) < POST_WIDTH;
      const saved = !blocked && !hitPost && Math.abs(lands - diveTo) < KEEPER_REACH;
      const scored = !blocked && !hitPost && !saved && Math.abs(lands) < GOAL_HALF;
      kicks.push(scored ? SCORED : MISSED);
      show();
      if (scored) {
        effects.burst('confetti', goal.x, goal.y, () => particles(net, ['🎉', '✨', '⚽'], 14));
        await net.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }],
          { duration: 300, iterations: 2 }).finished;
      } else if (blocked || hitPost) {
        const { x, y } = centerOf(ball);
        effects.burst(blocked ? 'turf' : 'sparkle', x, y, () => particles(ball, ['💥'], 5));
        const at = frames.at(-1).transform.split(' scale')[0];
        await ball.animate([
          { transform: at },
          { transform: `translate(${curveAt(aim, shot.bend, end) * .7}px, ${reach * end * .45}px) rotate(-360deg)` }
        ], { duration: 450, easing: 'ease-out', fill: 'forwards' }).finished;
      } else {
        if (saved) {
          const { x, y } = centerOf(keeper);
          effects.burst('sparkle', x, y, () => particles(keeper, ['🧤', '💥'], 6));
        }
        await wait(550);
      }
      await wait(350);
      wall.forEach(man => man.remove());
      ball.getAnimations().forEach(animation => animation.cancel());
      keeper.getAnimations().forEach(animation => animation.cancel());
      diving = false;
    }
    const goals = kicks.filter(k => k === SCORED).length;
    const badge = prop(layer, badgeOf(goals), 110, w / 2, h * .45);
    await badge.animate([
      { transform: 'scale(0)', opacity: 0 },
      { transform: 'scale(1.2)', opacity: 1, offset: .3 },
      { transform: 'scale(1)', opacity: 1 }
    ], { duration: 1200, fill: 'forwards' }).finished;
    return goals;
  } finally {
    cancelAnimationFrame(frame);
    effects.dispose();
    retire(layer);
  }
}
