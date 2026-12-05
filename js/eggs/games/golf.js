import { reducedMotion, rand, particles } from '../../engine.js';
import { wait, stage, prop, element } from '../stage.js';

const SHOT_POWER = .006;
const MAX_SPEED = 1.6;
const HOLE_RADIUS = 22;
const SINK_SPEED = 1.1;
const BALL_RADIUS = 7;
const GRASS_ROLL = .985;
const SAND_ROLL = .88;
const TREE_RADIUS = 20;
const TREE_BOUNCE = .75;
const SPLASH_MS = 800;
// Centre and half-size of each shape, as fractions of the screen.
const BUNKERS = [[.3, .26, 75, 45], [.45, .6, 60, 36]];
const POND = [.78, .74, 75, 48];
const TREES = [[.06, .06, '🌳'], [.94, .08, '🌲'], [.06, .93, '🌲'], [.46, .36, '🌳'], [.22, .5, '🌲'], [.8, .52, '🌳']];

const inside = (point, shape) => ((point.x - shape.x) / shape.rx) ** 2 + ((point.y - shape.y) / shape.ry) ** 2 < 1;

// Drag back from anywhere and release to putt. Sand slows the ball, trees bounce it, water costs a stroke.
// Resolves with the stroke count once the ball drops.
export async function golfGame() {
  if (reducedMotion.matches || document.hidden) return undefined;
  const root = document.documentElement;
  const w = innerWidth;
  const h = innerHeight;
  const layer = stage();
  layer.classList.add('fairway', 'links');
  const hole = { x: rand(w * .6, w * .85), y: rand(h * .14, h * .3) };
  layer.style.setProperty('--hole-x', `${hole.x}px`);
  layer.style.setProperty('--hole-y', `${hole.y}px`);
  const patch = (name, [x, y, rx, ry]) => {
    const shape = { x: w * x, y: h * y, rx, ry };
    Object.assign(element(layer, 'i', name, '').style, {
      left: `${shape.x - rx}px`, top: `${shape.y - ry}px`, width: `${rx * 2}px`, height: `${ry * 2}px`
    });
    return shape;
  };
  const bunkers = BUNKERS.map(spot => patch('bunker', spot));
  const pond = patch('pond', POND);
  const trees = TREES.map(([x, y, glyph]) => ({ node: prop(layer, glyph, 46, w * x, h * y), x: w * x, y: h * y }));
  const flag = prop(layer, '⛳', 40, hole.x, hole.y);
  const card = prop(layer, '🏌️ 0', 16, w / 2, 26);
  const aim = element(layer, 'i', 'aim', '');
  const ballNode = element(layer, 'i', 'golf-ball', '');
  const ball = { x: w * .22, y: h * .82, vx: 0, vy: 0 };
  let tee = { x: ball.x, y: ball.y };
  let drag = null;
  let frame = 0;
  let strokes = 0;
  let dryAt = 0;
  const moving = () => Math.hypot(ball.vx, ball.vy) > .04;
  const draw = () => { ballNode.style.transform = `translate(${ball.x}px, ${ball.y}px)`; };
  const pull = event => ({ x: drag.x - event.clientX, y: drag.y - event.clientY });
  const count = () => { card.textContent = `🏌️ ${strokes}`; };
  const onDown = event => {
    if (!moving() && !dryAt) drag = { x: event.clientX, y: event.clientY };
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
    count();
    tee = { x: ball.x, y: ball.y };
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
        if (dryAt && now > dryAt) {
          dryAt = 0;
          Object.assign(ball, tee, { vx: 0, vy: 0 });
          ballNode.style.opacity = '';
        }
        if (!dryAt) {
          ball.x += ball.vx * dt;
          ball.y += ball.vy * dt;
          const roll = (bunkers.some(bunker => inside(ball, bunker)) ? SAND_ROLL : GRASS_ROLL) ** (dt / 16);
          ball.vx *= roll;
          ball.vy *= roll;
          if (ball.x < BALL_RADIUS || ball.x > w - BALL_RADIUS) {
            ball.vx = -ball.vx;
            ball.x = Math.min(Math.max(ball.x, BALL_RADIUS), w - BALL_RADIUS);
          }
          if (ball.y < BALL_RADIUS || ball.y > h - BALL_RADIUS) {
            ball.vy = -ball.vy;
            ball.y = Math.min(Math.max(ball.y, BALL_RADIUS), h - BALL_RADIUS);
          }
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
            tree.node.animate([{ rotate: '0deg' }, { rotate: '-10deg' }, { rotate: '8deg' }, { rotate: '0deg' }], { duration: 350 });
          });
          if (inside(ball, pond)) {
            dryAt = now + SPLASH_MS;
            strokes += 1;
            count();
            particles(ballNode, ['💦', '💧'], 8);
            ballNode.style.opacity = '0';
          }
          if (!moving()) {
            ball.vx = 0;
            ball.vy = 0;
          }
        }
        draw();
        const inHole = !dryAt && Math.hypot(ball.x - hole.x, ball.y - hole.y) < HOLE_RADIUS && Math.hypot(ball.vx, ball.vy) < SINK_SPEED;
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
