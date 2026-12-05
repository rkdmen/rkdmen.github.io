import { reducedMotion, rand, choose, particles } from '../engine.js';
import { wait, stage, prop, element } from './stage.js';

const SHOT_POWER = .006;
const COURSE_TREES = [[.04, .06, '🌳'], [.95, .08, '🌲'], [.05, .92, '🌲'], [.94, .9, '🌳'], [.5, .04, '🌳'], [.03, .5, '🌼'], [.97, .52, '🌼']];
const MAX_SPEED = 1.6;
const HOLE_RADIUS = 22;
const SINK_SPEED = 1.1;
const BALL_RADIUS = 7;

// Drag back from anywhere and release to putt; the game ends only when the ball drops.
export async function golfGame() {
  if (reducedMotion.matches || document.hidden) return;
  const root = document.documentElement;
  const w = innerWidth;
  const h = innerHeight;
  const layer = stage();
  layer.classList.add('fairway', 'links');
  const hole = { x: rand(w * .55, w * .85), y: rand(h * .15, h * .4) };
  layer.style.setProperty('--hole-x', `${hole.x}px`);
  layer.style.setProperty('--hole-y', `${hole.y}px`);
  [[.12, .2, 150, 90], [.3, .55, 120, 70]].forEach(([x, y, width, height]) => {
    Object.assign(element(layer, 'i', 'bunker', '').style, { left: `${w * x}px`, top: `${h * y}px`, width: `${width}px`, height: `${height}px` });
  });
  Object.assign(element(layer, 'i', 'pond', '').style, { left: `${w * .62}px`, top: `${h * .68}px` });
  COURSE_TREES.forEach(([x, y, glyph]) => prop(layer, glyph, 46, w * x, h * y));
  const flag = prop(layer, '⛳', 40, hole.x, hole.y);
  const aim = document.createElement('i');
  aim.className = 'aim';
  const ballNode = document.createElement('i');
  ballNode.className = 'golf-ball';
  layer.append(aim, ballNode);
  const ball = { x: w * .25, y: h * .75, vx: 0, vy: 0 };
  let drag = null;
  let frame = 0;
  let strokes = 0;
  const moving = () => Math.hypot(ball.vx, ball.vy) > .04;
  const draw = () => { ballNode.style.transform = `translate(${ball.x}px, ${ball.y}px)`; };
  const pull = event => ({ x: drag.x - event.clientX, y: drag.y - event.clientY });
  const onDown = event => {
    if (!moving()) drag = { x: event.clientX, y: event.clientY };
  };
  const onMove = event => {
    if (!drag) return;
    const { x, y } = pull(event);
    aim.style.width = `${Math.min(Math.hypot(x, y), MAX_SPEED / SHOT_POWER)}px`;
    aim.style.transform = `translate(${ball.x}px, ${ball.y}px) rotate(${Math.atan2(y, x)}rad)`;
  };
  const onUp = event => {
    if (!drag) return;
    const { x, y } = pull(event);
    const speed = Math.min(Math.hypot(x, y) * SHOT_POWER, MAX_SPEED);
    drag = null;
    aim.style.width = '0';
    if (speed < .05) return;
    strokes += 1;
    const angle = Math.atan2(y, x);
    ball.vx = Math.cos(angle) * speed;
    ball.vy = Math.sin(angle) * speed;
  };
  layer.addEventListener('pointerdown', onDown);
  layer.addEventListener('pointermove', onMove);
  layer.addEventListener('pointerup', onUp);
  layer.addEventListener('pointercancel', onUp);
  draw();
  try {
    await new Promise(resolve => {
      let last = performance.now();
      const step = now => {
        const dt = Math.min(now - last, 33);
        last = now;
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;
        const drag16 = .985 ** (dt / 16);
        ball.vx *= drag16;
        ball.vy *= drag16;
        if (ball.x < BALL_RADIUS || ball.x > w - BALL_RADIUS) {
          ball.vx = -ball.vx;
          ball.x = Math.min(Math.max(ball.x, BALL_RADIUS), w - BALL_RADIUS);
        }
        if (ball.y < BALL_RADIUS || ball.y > h - BALL_RADIUS) {
          ball.vy = -ball.vy;
          ball.y = Math.min(Math.max(ball.y, BALL_RADIUS), h - BALL_RADIUS);
        }
        if (!moving()) {
          ball.vx = 0;
          ball.vy = 0;
        }
        draw();
        const inHole = Math.hypot(ball.x - hole.x, ball.y - hole.y) < HOLE_RADIUS && Math.hypot(ball.vx, ball.vy) < SINK_SPEED;
        if (inHole) {
          resolve();
        } else {
          frame = requestAnimationFrame(step);
        }
      };
      frame = requestAnimationFrame(step);
    });
    root.classList.add('on-green');
    particles(flag, ['✨', '🎉', '⛳'], 12);
    await ballNode.animate([
      { transform: `translate(${ball.x}px, ${ball.y}px) scale(1)` },
      { transform: `translate(${hole.x}px, ${hole.y}px) scale(0)` }
    ], { duration: 300, fill: 'forwards' }).finished;
    await flag.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.6) rotate(-12deg)' }, { transform: 'scale(1)' }],
      { duration: 500, iterations: 2 }).finished;
    await wait(400);
    return strokes;
  } finally {
    cancelAnimationFrame(frame);
    root.classList.remove('on-green');
    layer.remove();
  }
}

const SWIPE_MIN = 30;
const GOAL_SIZE = 150;
const KEEPER_REACH = 32;
const DIVES = [-52, 0, 52];

// Resolves with the next upward swipe on the layer.
const nextSwipe = layer => new Promise(resolve => {
  let from = null;
  const down = event => { from = { x: event.clientX, y: event.clientY }; };
  const up = event => {
    if (!from) return;
    const dx = event.clientX - from.x;
    const dy = event.clientY - from.y;
    from = null;
    if (dy < -SWIPE_MIN) {
      layer.removeEventListener('pointerdown', down);
      layer.removeEventListener('pointerup', up);
      resolve({ dx, dy });
    }
  };
  layer.addEventListener('pointerdown', down);
  layer.addEventListener('pointerup', up);
});

// Swipe up to shoot past a keeper who dives at random; the shootout ends on the first goal.
export async function shootout() {
  if (reducedMotion.matches || document.hidden) return;
  const w = innerWidth;
  const h = innerHeight;
  const layer = stage();
  layer.classList.add('fairway');
  const goal = { x: w / 2, y: h * .22 };
  const spot = { x: w / 2, y: h * .78 };
  const net = prop(layer, '🥅', GOAL_SIZE, goal.x, goal.y);
  const keeper = prop(layer, '🧤', 44, goal.x, goal.y + GOAL_SIZE * .28);
  const ball = prop(layer, '⚽', 36, spot.x, spot.y);
  try {
    let scored = false;
    let shots = 0;
    while (!scored) {
      shots += 1;
      const { dx, dy } = await nextSwipe(layer);
      const reach = goal.y - spot.y;
      const aim = Math.min(Math.max(dx / dy * reach, 12 - spot.x), w - 12 - spot.x);
      const dive = choose(DIVES);
      const onTarget = Math.abs(aim) < GOAL_SIZE * .42;
      const saved = Math.abs(aim - dive) < KEEPER_REACH;
      scored = onTarget && !saved;
      const flight = ball.animate([
        { transform: 'translate(0, 0) scale(1) rotate(0deg)' },
        { transform: `translate(${aim}px, ${reach}px) scale(.6) rotate(540deg)` }
      ], { duration: 450, easing: 'ease-out', fill: 'forwards' });
      const leap = keeper.animate([
        { transform: 'translateX(0) rotate(0deg)' },
        { transform: `translateX(${dive}px) rotate(${dive * .6}deg)` }
      ], { duration: 350, easing: 'ease-out', fill: 'forwards' });
      await Promise.all([flight.finished, leap.finished]);
      if (scored) {
        particles(net, ['🎉', '✨', '⚽'], 14);
        await net.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }],
          { duration: 300, iterations: 3 }).finished;
      } else {
        await wait(500);
        flight.cancel();
        leap.cancel();
      }
    }
    return shots;
  } finally {
    layer.remove();
  }
}

const PLATES = ['🍣', '🍤', '🍙', '🍱', '🥟', '🍥'];
const BELT_MS = 6000;

// Plates loop past on a conveyor; tap each one to eat it, and the bar closes when none are left.
export async function sushiBelt() {
  if (reducedMotion.matches || document.hidden) return;
  const w = innerWidth;
  const y = innerHeight * .55;
  const layer = stage();
  layer.classList.add('fairway', 'sushi-bar');
  layer.style.setProperty('--belt', `${y + 16}px`);
  const belt = document.createElement('div');
  belt.className = 'belt';
  belt.style.top = `${y + 16}px`;
  layer.append(belt);
  [.2, .5, .8].forEach((x, i) => {
    prop(layer, '🏮', 44, w * x, 46).animate([{ rotate: '-7deg' }, { rotate: '7deg' }],
      { duration: 1600, delay: -i * 500, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
  });
  prop(layer, '👨‍🍳', 64, w / 2, y - 90).animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-6px)' }],
    { duration: 500, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
  [[.12, '🍵'], [.3, '🥢'], [.7, '🍶'], [.88, '🥢']].forEach(([x, glyph]) => prop(layer, glyph, 34, w * x, y + 100));
  const opened = performance.now();
  try {
    await new Promise(resolve => {
      let left = PLATES.length;
      PLATES.forEach((glyph, i) => {
        const plate = prop(layer, glyph, 46, 0, y);
        plate.animate([{ transform: `translateX(${w + 40}px)` }, { transform: 'translateX(-40px)' }],
          { duration: BELT_MS, delay: -i * BELT_MS / PLATES.length, iterations: Infinity });
        plate.addEventListener('pointerdown', () => {
          particles(plate, ['✨', '😋'], 6);
          plate.remove();
          left -= 1;
          if (!left) resolve();
        }, { once: true });
      });
    });
    const seconds = Math.round((performance.now() - opened) / 100) / 10;
    await wait(500);
    return seconds;
  } finally {
    layer.remove();
  }
}

const GATE_GAP = 130;
const GATE_SPEED = .32;
const GATES_TO_WIN = 5;

// Steer the boarder between the flags; the run ends after five gates in a row.
export async function slalom() {
  if (reducedMotion.matches || document.hidden) return;
  const w = innerWidth;
  const h = innerHeight;
  const riderY = h * .75;
  const layer = stage();
  layer.classList.add('fairway', 'piste');
  const rider = prop(layer, '🏂', 44, 0, 0);
  const flags = [prop(layer, '🚩', 30, 0, 0), prop(layer, '🚩', 30, 0, 0)];
  const score = prop(layer, '', 18, w / 2, 28);
  const trees = Array.from({ length: 10 }, (_, i) => ({
    node: prop(layer, '🌲', rand(34, 54), 0, 0), x: i % 2 ? rand(0, 34) : w - rand(0, 34), y: rand(0, h)
  }));
  const newGate = () => ({ x: rand(GATE_GAP, w - GATE_GAP), y: -40, judged: false });
  let x = w / 2;
  let gate = newGate();
  let streak = 0;
  let gates = 0;
  let frame = 0;
  const steer = event => { x = event.clientX; };
  layer.addEventListener('pointerdown', steer);
  layer.addEventListener('pointermove', steer);
  try {
    await new Promise(resolve => {
      let last = performance.now();
      const step = now => {
        const fall = GATE_SPEED * Math.min(now - last, 33);
        last = now;
        gate.y += fall;
        trees.forEach(tree => {
          const y = tree.y + fall > h + 40 ? -40 : tree.y + fall;
          Object.assign(tree, { y });
          tree.node.style.transform = `translate(${tree.x}px, ${y}px)`;
        });
        if (!gate.judged && gate.y >= riderY) {
          gate.judged = true;
          gates += 1;
          streak = Math.abs(x - gate.x) < GATE_GAP / 2 ? streak + 1 : 0;
        }
        if (gate.y > h + 40) gate = newGate();
        rider.style.transform = `translate(${x}px, ${riderY}px)`;
        flags.forEach((flag, i) => {
          flag.style.transform = `translate(${gate.x + (i - .5) * GATE_GAP}px, ${gate.y}px)`;
        });
        score.textContent = '●'.repeat(streak) + '○'.repeat(GATES_TO_WIN - streak);
        if (streak === GATES_TO_WIN) {
          resolve();
        } else {
          frame = requestAnimationFrame(step);
        }
      };
      frame = requestAnimationFrame(step);
    });
    particles(rider, ['✨', '🎉', '❄️'], 12);
    await wait(700);
    return gates;
  } finally {
    cancelAnimationFrame(frame);
    layer.remove();
  }
}
