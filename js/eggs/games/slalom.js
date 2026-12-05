import { reducedMotion, rand, particles } from '../../engine.js';
import { wait, stage, prop, element } from '../stage.js';
import { gameControls } from '../controls.js';
import { bestOf } from '../scores.js';

const GATE_SPEED = .3;
const STREAK_SPEED = .035;
const GATES_TO_WIN = 5;
const FLURRIES = 40;
const CARVE_EVERY_MS = 45;
const CARVE_LIFE_MS = 900;
const MAX_LEAN = 28;

// Steer the boarder between the flags through the snowfall; the run ends after five gates in a row.
// Gates vary in width, and the slope speeds up as the streak builds.
// Resolves with the number of gates it took.
export async function slalom() {
  if (reducedMotion.matches || document.hidden) return undefined;
  const w = innerWidth;
  const h = innerHeight;
  const riderY = h * .75;
  const layer = stage();
  layer.classList.add('fairway', 'piste');
  const trail = element(layer, 'div', '', '');
  const rider = prop(layer, '🏂', 44, 0, 0);
  const flags = [prop(layer, '🚩', 30, 0, 0), prop(layer, '🚩', 30, 0, 0)];
  const trees = Array.from({ length: 10 }, (_, i) => ({
    node: prop(layer, '🌲', rand(34, 54), 0, 0), x: i % 2 ? rand(0, 34) : w - rand(0, 34), y: rand(0, h)
  }));
  for (let i = 0; i < FLURRIES; i++) {
    const size = rand(3, 8);
    Object.assign(element(layer, 'i', 'flurry', '').style, {
      left: `${rand(-20, 110)}%`, width: `${size}px`, height: `${size}px`, opacity: rand(.5, 1),
      animationDuration: `${rand(1.4, 3.2)}s`, animationDelay: `${-rand(0, 3)}s`
    });
  }
  const score = prop(layer, '', 18, w / 2, 28);
  score.classList.add('hud');
  const { quit } = gameControls(layer, { id: 'slalom', best: () => bestOf('slalom'), format: value => `${value}` }, () => {});
  const newGate = () => {
    const gap = rand(105, 155);
    return { x: rand(gap, w - gap), y: -40, gap, judged: false };
  };
  let x = w / 2;
  let riderX = w / 2;
  let lean = 0;
  let gate = newGate();
  let streak = 0;
  let gates = 0;
  let frame = 0;
  let carves = [];
  let carveIn = 0;
  const steer = event => { x = event.clientX; };
  layer.addEventListener('pointerdown', steer);
  layer.addEventListener('pointermove', steer);
  try {
    const finished = await Promise.race([new Promise(resolve => {
      let last = performance.now();
      const step = now => {
        const dt = Math.min(now - last, 33);
        const fall = (GATE_SPEED + streak * STREAK_SPEED) * dt;
        last = now;
        const glide = (x - riderX) * Math.min(1, dt / 60);
        riderX += glide;
        lean += (Math.max(-MAX_LEAN, Math.min(MAX_LEAN, glide * 5)) - lean) * .2;
        gate.y += fall;
        trees.forEach(tree => {
          const y = tree.y + fall > h + 40 ? -40 : tree.y + fall;
          Object.assign(tree, { y });
          tree.node.style.transform = `translate(${tree.x}px, ${y}px)`;
        });
        carveIn -= dt;
        if (carveIn <= 0) {
          carveIn = CARVE_EVERY_MS;
          carves.push({ node: element(trail, 'i', 'carve', ''), x: riderX, y: riderY + 16, born: now });
        }
        carves = carves.filter(carve => {
          const age = (now - carve.born) / CARVE_LIFE_MS;
          if (age >= 1) {
            carve.node.remove();
            return false;
          }
          Object.assign(carve, { y: carve.y + fall });
          Object.assign(carve.node.style, { transform: `translate(${carve.x}px, ${carve.y}px)`, opacity: 1 - age });
          return true;
        });
        if (!gate.judged && gate.y >= riderY) {
          const through = Math.abs(riderX - gate.x) < gate.gap / 2;
          gate.judged = true;
          gates += 1;
          streak = through ? streak + 1 : 0;
          particles(rider, through ? ['❄️', '✨'] : ['💢'], through ? 6 : 3);
          if (!through) layer.animate([{ translate: '0 0' }, { translate: '-8px 0' }, { translate: '8px 0' }, { translate: '0 0' }], { duration: 250 });
        }
        if (gate.y > h + 40) gate = newGate();
        rider.style.transform = `translate(${riderX}px, ${riderY}px) rotate(${lean}deg)`;
        flags.forEach((flag, i) => {
          flag.style.transform = `translate(${gate.x + (i - .5) * gate.gap}px, ${gate.y}px)`;
        });
        score.textContent = '●'.repeat(streak) + '○'.repeat(GATES_TO_WIN - streak);
        if (streak === GATES_TO_WIN) {
          resolve(true);
        } else {
          frame = requestAnimationFrame(step);
        }
      };
      frame = requestAnimationFrame(step);
    }), quit]);
    if (!finished) return undefined;
    particles(rider, ['✨', '🎉', '❄️'], 12);
    await wait(700);
    return gates;
  } finally {
    cancelAnimationFrame(frame);
    layer.remove();
  }
}
