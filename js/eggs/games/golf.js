import { reducedMotion, rand, particles } from '../../engine.js';
import { wait, stage, prop, element } from '../stage.js';
import { gameControls } from '../controls.js';
import { bestOf } from '../scores.js';

const HOLES = 3;
const PAR = 3;
// Double par: the ball is picked up and the hole is over.
const MAX_STROKES = PAR * 2;
const SHOT_POWER = .006;
const MAX_SPEED = 1.6;
const HOLE_RADIUS = 22;
const GREEN_RADIUS = 78;
const SINK_SPEED = 1.1;
const BALL_RADIUS = 7;
const GRASS_ROLL = .985;
const SAND_ROLL = .88;
const TREE_RADIUS = 20;
const TREE_BOUNCE = .75;
const SPLASH_MS = 800;
const SAND_SPRAY_MS = 70;
const TEE_CLEARANCE = 70;
// The white OB line sits this far inside the screen edge.
const OB_INSET = 10;
const PLACE_TRIES = 40;
// Strongest wind push on a rolling ball, in px/ms²; kept low enough that rolling friction still stops the ball.
const WIND_MAX = .00003;
// On the green the aim line shows where the putt stops.
const ROLL_REACH = 16 / (1 - GRASS_ROLL);
// Strokes on a par 3, from a hole in one to par; anything over is an onion.
const RESULTS = ['🎯', '🐦', '👌'];
const ONION = '🧅';

const inside = (point, shape) => ((point.x - shape.x) / shape.rx) ** 2 + ((point.y - shape.y) / shape.ry) ** 2 < 1;
const resultOf = strokes => RESULTS[strokes - 1] ?? ONION;

// A round's total against par: E, +2, -1.
function toPar(total) {
  const over = total - HOLES * PAR;
  if (over === 0) return 'E';
  return over > 0 ? `+${over}` : `${over}`;
}

// Dots that fly out from a point and fade: sand grains or water drops.
function spray(layer, { x, y }, kind, count, reach) {
  for (let i = 0; i < count; i++) {
    const dot = element(layer, 'i', `grain ${kind}`, '');
    const angle = rand(0, Math.PI * 2);
    const far = rand(reach * .4, reach);
    dot.animate([
      { transform: `translate(${x}px, ${y}px) scale(1)`, opacity: 1 },
      { transform: `translate(${x + Math.cos(angle) * far}px, ${y + Math.sin(angle) * far - reach * .5}px) scale(.4)`, opacity: 0 }
    ], { duration: rand(350, 600), easing: 'ease-out', fill: 'forwards' }).finished.then(() => dot.remove());
  }
}

// A fresh layout: tee at the bottom, green at the top, and sand, water and trees dropped where they fit between them.
function buildCourse(layer, w, h) {
  const ground = element(layer, 'div', 'course', '');
  Object.assign(element(ground, 'i', 'ob-line', '').style, { inset: `${OB_INSET}px` });
  const tee = { x: rand(w * .18, w * .82), y: rand(h * .82, h * .9) };
  const hole = { x: rand(w * .18, w * .82), y: rand(h * .13, h * .28) };
  const taken = [
    { x: tee.x, y: tee.y, rx: TEE_CLEARANCE, ry: TEE_CLEARANCE },
    { x: hole.x, y: hole.y, rx: GREEN_RADIUS, ry: GREEN_RADIUS }
  ];
  // Tries random spots until one clears everything already placed.
  const fit = (rx, ry) => {
    for (let i = 0; i < PLACE_TRIES; i++) {
      const spot = { x: rand(rx, w - rx), y: rand(h * .1 + ry, h * .92 - ry), rx, ry };
      const clear = taken.every(other => Math.abs(spot.x - other.x) > rx + other.rx || Math.abs(spot.y - other.y) > ry + other.ry);
      if (clear) {
        taken.push(spot);
        return spot;
      }
    }
    return undefined;
  };
  const patch = (name, count, size) => Array.from({ length: count }, () => fit(...size())).filter(Boolean).map(shape => {
    Object.assign(element(ground, 'i', name, '').style, {
      left: `${shape.x - shape.rx}px`, top: `${shape.y - shape.ry}px`, width: `${shape.rx * 2}px`, height: `${shape.ry * 2}px`
    });
    return shape;
  });
  const bunkers = patch('bunker', 2, () => [rand(48, 78), rand(30, 46)]);
  const ponds = patch('pond', Math.random() < .5 ? 1 : 2, () => [rand(52, 80), rand(34, 50)]);
  const trees = Array.from({ length: Math.round(rand(3, 5)) }, () => fit(TREE_RADIUS + 6, TREE_RADIUS + 6)).filter(Boolean)
    .map(({ x, y }) => ({ node: prop(ground, Math.random() < .5 ? '🌳' : '🌲', 46, x, y), x, y }));
  layer.style.setProperty('--hole-x', `${hole.x}px`);
  layer.style.setProperty('--hole-y', `${hole.y}px`);
  const flag = prop(ground, '⛳', 40, hole.x, hole.y);
  const gust = rand(0, Math.PI * 2);
  const strength = rand(0, 1);
  const wind = { x: Math.cos(gust) * strength * WIND_MAX, y: Math.sin(gust) * strength * WIND_MAX };
  const vane = prop(ground, '🌬️', 22, 28, 58);
  vane.classList.add('hud');
  const arrow = element(ground, 'i', 'wind-arrow', '');
  Object.assign(arrow.style, { width: `${12 + strength * 30}px`, transform: `translate(46px, 58px) rotate(${gust}rad)` });
  return { ground, tee, hole, flag, bunkers, ponds, trees, wind };
}

// One hole from the tee to the cup. Resolves with the strokes it took, water and OB penalties included.
function playHole(layer, course, w, h, onStroke) {
  const { tee: firstTee, hole, bunkers, ponds, trees, ground, wind } = course;
  const aim = element(ground, 'i', 'aim', '');
  const ballNode = element(ground, 'i', 'golf-ball', '');
  const ball = { x: firstTee.x, y: firstTee.y, vx: 0, vy: 0 };
  const input = new AbortController();
  let tee = { ...firstTee };
  let drag = null;
  let strokes = 0;
  let dryAt = 0;
  let sandIn = 0;
  let wasInSand = false;
  const moving = () => Math.hypot(ball.vx, ball.vy) > .04;
  const draw = () => { ballNode.style.transform = `translate(${ball.x}px, ${ball.y}px)`; };
  const pull = event => ({ x: drag.x - event.clientX, y: drag.y - event.clientY });
  const stroke = () => {
    strokes = Math.min(MAX_STROKES, strokes + 1);
    onStroke(strokes);
  };
  const listen = (type, handler) => layer.addEventListener(type, handler, { signal: input.signal });
  listen('pointerdown', event => {
    if (!moving() && !dryAt && strokes < MAX_STROKES) drag = { x: event.clientX, y: event.clientY };
  });
  listen('pointermove', event => {
    if (!drag) return;
    const { x, y } = pull(event);
    const speed = Math.min(Math.hypot(x, y) * SHOT_POWER, MAX_SPEED);
    const putting = Math.hypot(ball.x - hole.x, ball.y - hole.y) < GREEN_RADIUS;
    aim.classList.toggle('putt', putting);
    aim.style.width = `${putting ? speed * ROLL_REACH : speed / SHOT_POWER}px`;
    aim.style.transform = `translate(${ball.x}px, ${ball.y}px) rotate(${Math.atan2(y, x)}rad)`;
  });
  const release = event => {
    if (!drag) return;
    const { x, y } = pull(event);
    const speed = Math.min(Math.hypot(x, y) * SHOT_POWER, MAX_SPEED);
    drag = null;
    aim.style.width = '0';
    if (speed < .05) return;
    stroke();
    tee = { x: ball.x, y: ball.y };
    if (wasInSand) spray(ground, ball, 'sand', 12, 46);
    const angle = Math.atan2(y, x);
    ball.vx = Math.cos(angle) * speed;
    ball.vy = Math.sin(angle) * speed;
  };
  listen('pointerup', release);
  listen('pointercancel', release);
  draw();

  return new Promise(resolve => {
    let last = performance.now();
    const step = now => {
      const dt = Math.min(now - last, 33);
      last = now;
      if (dryAt && now > dryAt) {
        dryAt = 0;
        Object.assign(ball, tee, { vx: 0, vy: 0 });
        ballNode.style.opacity = '';
      }
      if (!dryAt) {
        if (moving()) {
          ball.vx += wind.x * dt;
          ball.vy += wind.y * dt;
        }
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;
        const inSand = bunkers.some(bunker => inside(ball, bunker));
        const roll = (inSand ? SAND_ROLL : GRASS_ROLL) ** (dt / 16);
        ball.vx *= roll;
        ball.vy *= roll;
        sandIn -= dt;
        if (inSand && !wasInSand) spray(ground, ball, 'sand', 14, 40);
        if (inSand && moving() && sandIn <= 0) {
          sandIn = SAND_SPRAY_MS;
          spray(ground, ball, 'sand', 3, 22);
        }
        wasInSand = inSand;
        trees.forEach(tree => {
          const gap = Math.hypot(ball.x - tree.x, ball.y - tree.y);
          if (gap >= TREE_RADIUS + BALL_RADIUS || gap === 0) return;
          const nx = (ball.x - tree.x) / gap;
          const ny = (ball.y - tree.y) / gap;
          const into = ball.vx * nx + ball.vy * ny;
          ball.x = tree.x + nx * (TREE_RADIUS + BALL_RADIUS);
          ball.y = tree.y + ny * (TREE_RADIUS + BALL_RADIUS);
          if (into >= 0) return;
          ball.vx = (ball.vx - 2 * into * nx) * TREE_BOUNCE;
          ball.vy = (ball.vy - 2 * into * ny) * TREE_BOUNCE;
          particles(tree.node, ['🍃'], 4);
          tree.node.animate([{ rotate: '0deg' }, { rotate: '-10deg' }, { rotate: '8deg' }, { rotate: '0deg' }], { duration: 350 });
        });
        const out = ball.x < OB_INSET || ball.x > w - OB_INSET || ball.y < OB_INSET || ball.y > h - OB_INSET;
        const wet = !out && ponds.some(pond => inside(ball, pond));
        if (out || wet) {
          dryAt = now + SPLASH_MS;
          stroke();
          ballNode.style.opacity = '0';
          Object.assign(ball, { vx: 0, vy: 0 });
        }
        if (out) {
          const x = Math.min(Math.max(ball.x, 50), w - 50);
          const y = Math.min(Math.max(ball.y, 50), h - 50);
          const call = prop(ground, 'OB', 34, x, y);
          call.classList.add('hud', 'ob-call');
          call.animate([
            { transform: 'scale(.3)', opacity: 0 },
            { transform: 'scale(1.2)', opacity: 1, offset: .25 },
            { transform: 'scale(1)', opacity: 1, offset: .75 },
            { transform: 'scale(1)', opacity: 0 }
          ], { duration: SPLASH_MS, fill: 'forwards' }).finished.then(() => call.remove());
        }
        if (wet) {
          spray(ground, ball, 'water', 18, 60);
          particles(ballNode, ['💦'], 4);
          const ripple = element(ground, 'i', 'ripple', '');
          ripple.animate([
            { transform: `translate(${ball.x}px, ${ball.y}px) scale(.2)`, opacity: 1 },
            { transform: `translate(${ball.x}px, ${ball.y}px) scale(2.4)`, opacity: 0 }
          ], { duration: 700, easing: 'ease-out', fill: 'forwards' }).finished.then(() => ripple.remove());
        }
        if (!moving()) {
          ball.vx = 0;
          ball.vy = 0;
        }
      }
      draw();
      const holed = !dryAt && Math.hypot(ball.x - hole.x, ball.y - hole.y) < HOLE_RADIUS && Math.hypot(ball.vx, ball.vy) < SINK_SPEED;
      const pickedUp = strokes >= MAX_STROKES && !moving() && !dryAt;
      if (!holed && !pickedUp) {
        Object.assign(course, { frame: requestAnimationFrame(step) });
        return;
      }
      input.abort();
      const rest = holed ? hole : ball;
      ballNode.animate([
        { transform: `translate(${ball.x}px, ${ball.y}px) scale(1)` },
        { transform: `translate(${rest.x}px, ${rest.y}px) scale(0)` }
      ], { duration: 300, fill: 'forwards' });
      resolve(strokes);
    };
    Object.assign(course, { frame: requestAnimationFrame(step) });
  });
}

// A par 3 round: three holes on freshly laid-out courses. Drag back from anywhere and release to putt: sand slows the ball,
// trees bounce it, wind pushes it, water and OB cost a stroke. Each hole ends with its result, and more than par is an onion.
// Resolves with the total strokes.
export async function golfGame() {
  if (reducedMotion.matches || document.hidden) return undefined;
  const w = innerWidth;
  const h = innerHeight;
  const layer = stage();
  layer.classList.add('fairway', 'links');
  const card = prop(layer, '', 16, w / 2, 26);
  card.classList.add('scorecard');
  const { quit } = gameControls(layer, { id: 'golf3', best: () => bestOf('golf3'), format: total => `${total} (${toPar(total)})` }, () => {});
  const results = [];
  let course;
  let total = 0;
  try {
    for (let number = 1; number <= HOLES; number++) {
      course = buildCourse(layer, w, h);
      const show = strokes => { card.textContent = `⛳ ${number}/${HOLES} · PAR ${PAR} · 🏌️ ${strokes} ${results.join('')}`; };
      show(0);
      const strokes = await Promise.race([playHole(layer, course, w, h, show), quit]);
      if (strokes === undefined) return undefined;
      total += strokes;
      results.push(resultOf(strokes));
      show(strokes);
      particles(course.flag, ['✨', '🎉'], 10);
      const badge = prop(layer, resultOf(strokes), 110, w / 2, h * .45);
      await badge.animate([
        { transform: 'scale(0) rotate(-30deg)', opacity: 0 },
        { transform: 'scale(1.25) rotate(8deg)', opacity: 1, offset: .25 },
        { transform: 'scale(1) rotate(0deg)', opacity: 1, offset: .4 },
        { transform: 'scale(1) rotate(0deg)', opacity: 1, offset: .85 },
        { transform: 'scale(1.6)', opacity: 0 }
      ], { duration: 1500, fill: 'forwards' }).finished;
      badge.remove();
      course.ground.remove();
    }
    card.textContent = `🏌️ ${total} (${toPar(total)}) ${results.join('')}`;
    await wait(900);
    return total;
  } finally {
    cancelAnimationFrame(course?.frame);
    layer.remove();
  }
}
