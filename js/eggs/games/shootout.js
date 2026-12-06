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

const KICKS = 5;
const POST_WIDTH = 7;
const DIVE_REACH = 70;
// How often the keeper reads your shot and how often the rival scores.
const KEEPER_READS = .4;
const RIVAL_SCORES = .7;
const SCORED = '✅';
const MISSED = '❌';
const OPEN = '·';

const tally = (kicks, rounds) => [...kicks, ...Array(Math.max(0, rounds - kicks.length)).fill(OPEN)].join('');
const goalsIn = kicks => kicks.filter(kick => kick === SCORED).length;

// Five kicks each against a rival, then sudden death if level. The keeper paces the goal line and dives when you shoot:
// sometimes he reads it, sometimes he guesses. Swipe up or tap the goal to shoot. Resolves with your goals.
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
  const yourCard = prop(layer, '', 16, w / 2, 26);
  const rivalCard = prop(layer, '', 16, w / 2, 50);
  yourCard.classList.add('hud');
  rivalCard.classList.add('hud');
  const { quit } = gameControls(layer, { id: 'shootout5', best: () => bestOf('shootout5'), format: value => `${value} ⚽` }, () => {});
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
  const yours = [];
  const rivals = [];
  const show = () => {
    const rounds = Math.max(KICKS, yours.length, rivals.length);
    yourCard.textContent = `🙂 ${tally(yours, rounds)} ${goalsIn(yours)}`;
    rivalCard.textContent = `🤖 ${tally(rivals, rounds)} ${goalsIn(rivals)}`;
  };
  const decided = () => yours.length === rivals.length && yours.length >= KICKS && goalsIn(yours) !== goalsIn(rivals);
  try {
    show();
    while (!decided()) {
      const offset = await Promise.race([nextShot(layer, spot, reach, aimLine), quit]);
      if (offset === undefined) return undefined;
      const aim = Math.min(Math.max(offset, 12 - spot.x), w - 12 - spot.x);
      const lands = spot.x + aim - goal.x;
      hint.remove();
      // The keeper commits as the ball is struck: toward the shot if he reads it, otherwise a guess.
      diving = true;
      const guess = Math.random() < KEEPER_READS ? lands : rand(-GOAL_HALF, GOAL_HALF);
      const diveTo = keeperX + Math.min(Math.max(guess - keeperX, -DIVE_REACH), DIVE_REACH);
      keeper.animate([
        { transform: `translateX(${keeperX}px) rotate(0deg)` },
        { transform: `translateX(${diveTo}px) rotate(${Math.sign(diveTo - keeperX) * 70}deg)` }
      ], { duration: FLIGHT_MS * .8, easing: 'ease-out', fill: 'forwards' });
      const flight = ball.animate([
        { transform: 'translate(0, 0) scale(1) rotate(0deg)' },
        { transform: `translate(${aim}px, ${reach}px) scale(.6) rotate(540deg)` }
      ], { duration: FLIGHT_MS, easing: 'ease-out', fill: 'forwards' });
      await flight.finished;
      const hitPost = Math.abs(Math.abs(lands) - GOAL_HALF) < POST_WIDTH;
      const saved = !hitPost && Math.abs(lands - diveTo) < KEEPER_REACH;
      const scored = !hitPost && !saved && Math.abs(lands) < GOAL_HALF;
      yours.push(scored ? SCORED : MISSED);
      show();
      if (scored) {
        particles(net, ['🎉', '✨', '⚽'], 14);
        await net.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }],
          { duration: 300, iterations: 2 }).finished;
      } else if (hitPost) {
        particles(ball, ['💥'], 5);
        net.animate([{ rotate: '0deg' }, { rotate: '-3deg' }, { rotate: '3deg' }, { rotate: '0deg' }], { duration: 300 });
        await ball.animate([
          { transform: `translate(${aim}px, ${reach}px) scale(.6)` },
          { transform: `translate(${aim * .7}px, ${reach * .45}px) scale(.85) rotate(-360deg)` }
        ], { duration: 450, easing: 'ease-out', fill: 'forwards' }).finished;
      } else {
        if (saved) particles(keeper, ['🧤', '💥'], 6);
        await wait(550);
      }
      await wait(250);
      rivals.push(Math.random() < RIVAL_SCORES ? SCORED : MISSED);
      show();
      particles(rivalCard, [rivals.at(-1)], 3);
      await wait(400);
      ball.getAnimations().forEach(animation => animation.cancel());
      keeper.getAnimations().forEach(animation => animation.cancel());
      diving = false;
    }
    const won = goalsIn(yours) > goalsIn(rivals);
    const badge = prop(layer, won ? '🏆' : '😢', 110, w / 2, h * .45);
    await badge.animate([
      { transform: 'scale(0)', opacity: 0 },
      { transform: 'scale(1.2)', opacity: 1, offset: .3 },
      { transform: 'scale(1)', opacity: 1 }
    ], { duration: 1200, fill: 'forwards' }).finished;
    return goalsIn(yours);
  } finally {
    cancelAnimationFrame(frame);
    layer.remove();
  }
}
