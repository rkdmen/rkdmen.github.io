import { reducedMotion, rand, particles } from '../../engine.js';
import { wait, stage, prop, element, retire } from '../stage.js';
import { gameControls } from '../controls.js';
import { bestOf } from '../scores.js';

const GATE_SPEED = .3;
const STREAK_SPEED = .035;
const GATES_TO_WIN = 5;
const FLURRIES = 40;
const CARVE_EVERY_MS = 45;
const CARVE_LIFE_MS = 900;
const MAX_LEAN = 28;
const HIT_X = 28;
const HIT_Y = 18;
const JUMP_MS = 700;
const RAMP_CHANCE = .35;
// The yeti's lead in steps: a miss or crash costs one, a clean gate wins half back.
const YETI_START = 3;
const YETI_MAX = 4;
const YETI_STEP_PX = 34;

// A run the yeti ends scores 0.
export const SLALOM_SCORE = { id: 'slalom', best: () => bestOf('slalom'), format: gates => (gates ? `${gates} 🚩` : '🦍') };

// Steer the boarder between the flags through the snowfall; the run ends after five gates in a row.
// Gates vary in width, and the slope speeds up as the streak builds. Between gates sits a rock or tree that breaks
// the streak, or a ramp whose jump takes a gate off the count. A yeti closes in on every miss and crash and ends
// the run when it catches you. Resolves with the number of gates it took, or 0 when caught.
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
  const { quit } = gameControls(layer, () => {});
  // Halfway between gates: something to dodge, or a ramp to hit.
  const newObstacle = () => {
    const ramp = Math.random() < RAMP_CHANCE;
    const node = ramp ? element(layer, 'i', 'ramp', '') : prop(layer, Math.random() < .5 ? '🪨' : '🌲', 40, 0, 0);
    return { node, ramp, x: rand(40, w - 40), y: -40, judged: false };
  };
  const newGate = () => {
    const gap = rand(105, 155);
    return { x: rand(gap, w - gap), y: -40, gap, judged: false };
  };
  let x = w / 2;
  let riderX = w / 2;
  let lean = 0;
  let gate = newGate();
  let obstacle;
  let airborneUntil = 0;
  let lead = YETI_START;
  const yeti = { node: prop(layer, '🦍', 52, 0, 0), x: w / 2, y: h + 60 };
  yeti.node.classList.add('yeti');
  const loseGround = () => {
    lead -= 1;
    yeti.node.animate([{ scale: 1 }, { scale: 1.3 }, { scale: 1 }], { duration: 300 });
  };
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
        if (!obstacle && gate.y > h / 2) obstacle = newObstacle();
        if (obstacle) {
          obstacle.y += fall;
          obstacle.node.style.transform = `translate(${obstacle.x}px, ${obstacle.y}px)`;
          const reached = !obstacle.judged && Math.abs(obstacle.y - riderY) < HIT_Y && Math.abs(riderX - obstacle.x) < HIT_X;
          if (reached && obstacle.ramp && now > airborneUntil) {
            obstacle.judged = true;
            airborneUntil = now + JUMP_MS;
            gates = Math.max(0, gates - 1);
            particles(rider, ['✨', '⭐'], 6);
          } else if (reached && !obstacle.ramp && now > airborneUntil) {
            obstacle.judged = true;
            streak = 0;
            loseGround();
            particles(rider, ['💥', '❄️'], 6);
            layer.animate([{ translate: '0 0' }, { translate: '-10px 4px' }, { translate: '10px -4px' }, { translate: '0 0' }], { duration: 300 });
          }
          if (obstacle.y > h + 40) {
            obstacle.node.remove();
            obstacle = undefined;
          }
        }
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
          if (through) {
            lead = Math.min(YETI_MAX, lead + .5);
          } else {
            loseGround();
          }
          particles(rider, through ? ['❄️', '✨'] : ['💢'], through ? 6 : 3);
          if (!through) layer.animate([{ translate: '0 0' }, { translate: '-8px 0' }, { translate: '8px 0' }, { translate: '0 0' }], { duration: 250 });
        }
        if (gate.y > h + 40) gate = newGate();
        const air = Math.max(0, airborneUntil - now) / JUMP_MS;
        const lift = Math.sin(air * Math.PI);
        const spin = air > 0 ? (1 - air) * 360 : 0;
        rider.style.transform = `translate(${riderX}px, ${riderY - lift * 40}px) rotate(${lean + spin}deg) scale(${1 + lift * .5})`;
        layer.style.setProperty('--streak', streak);
        const chaseY = riderY + 30 + Math.max(0, lead) * YETI_STEP_PX;
        yeti.y += (chaseY - yeti.y) * Math.min(1, dt / 250);
        yeti.x += (riderX - yeti.x) * Math.min(1, dt / 400);
        yeti.node.style.transform = `translate(${yeti.x}px, ${yeti.y}px) rotate(${Math.sin(now / 120) * 8}deg)`;
        flags.forEach((flag, i) => {
          flag.style.transform = `translate(${gate.x + (i - .5) * gate.gap}px, ${gate.y}px)`;
        });
        score.textContent = '●'.repeat(streak) + '○'.repeat(GATES_TO_WIN - streak);
        if (lead <= 0 && Math.abs(yeti.y - (riderY + 30)) < 6) {
          resolve('caught');
        } else if (streak === GATES_TO_WIN) {
          resolve('won');
        } else {
          frame = requestAnimationFrame(step);
        }
      };
      frame = requestAnimationFrame(step);
    }), quit]);
    if (!finished) return undefined;
    if (finished === 'caught') {
      particles(rider, ['💢', '❄️', '💥'], 12);
      await Promise.all([
        yeti.node.animate([
          { transform: `translate(${yeti.x}px, ${yeti.y}px) scale(1)` },
          { transform: `translate(${riderX}px, ${riderY - 20}px) scale(2.2)` }
        ], { duration: 450, easing: 'ease-in', fill: 'forwards' }).finished,
        layer.animate([{ translate: '0 0' }, { translate: '-12px 6px' }, { translate: '12px -6px' }, { translate: '0 0' }], { duration: 300, iterations: 2 }).finished
      ]);
      rider.textContent = '😵';
      await wait(900);
      return 0;
    }
    particles(rider, ['✨', '🎉', '❄️'], 12);
    await wait(700);
    return gates;
  } finally {
    cancelAnimationFrame(frame);
    retire(layer);
  }
}
