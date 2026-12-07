import { reducedMotion, rand, choose, particles } from '../../engine.js';
import { wait, stage, prop, element, retire } from '../stage.js';
import { gameControls } from '../controls.js';
import { bestOf } from '../scores.js';
import { sfx, wakeSound } from '../sound.js';
import { jumpScare } from '../scare.js';
import { gameEffects } from '../fx3d.js';

const SPEED = [.3, .6];
const RAMP_M = 400;
const PX_PER_M = 30;
const JUMP_V = .78;
const GRAVITY = .0034;
const GAP_PX = [230, 460];
const HIT_X = 24;
const HIT_Y = 26;
// The killer's lead in steps: a stumble costs one, a clean jump wins a quarter back.
const LEAD_START = 3;
const LEAD_MAX = 4;
const LEAD_STEP_PX = 55;
const HEARTBEAT_MS = [1000, 300];
const LIGHTNING_EVERY = [5000, 10000];
const OBSTACLES = ['🪨', '🪵', '🪦'];

export const RUN_SCORE = { id: 'run', best: () => bestOf('run'), format: meters => `${meters}m` };

const between = ([from, to], t) => from + (to - from) * Math.min(1, Math.max(0, t));

// Flee down a dark road from a killer: tap to jump what's in the way. Every stumble lets him closer, and he comes
// out of the dark as he gains. Resolves with the meters run.
export async function nightRun() {
  if (reducedMotion.matches || document.hidden) return undefined;
  const w = innerWidth;
  const h = innerHeight;
  const groundY = h * .66;
  const runnerX = w * .62;
  const layer = stage();
  layer.classList.add('fairway', 'night-run');
  element(layer, 'div', 'road', '').style.top = `${groundY + 20}px`;
  prop(layer, '🌕', 46, w * .8, h * .13).classList.add('moon');
  const trees = Array.from({ length: 4 }, (_, i) => ({ node: prop(layer, '🌲', rand(70, 110), 0, 0), x: i * w / 3 }));
  trees.forEach(tree => tree.node.classList.add('dead-tree'));
  const runner = prop(layer, '🏃', 46, 0, 0);
  const killer = prop(layer, '🧟', 54, 0, 0);
  const knife = prop(layer, '🔪', 30, 0, 0);
  const dark = element(layer, 'i', 'run-dark', '');
  const hud = prop(layer, '', 18, w / 2, 28);
  hud.classList.add('hud');
  const { quit } = gameControls(layer, () => {});
  const effects = gameEffects(layer, w, h);
  const feet = () => effects.burst('dust', runnerX, groundY + 18, () => {});

  let y = 0;
  let vy = 0;
  let lead = LEAD_START;
  let killerX = runnerX - LEAD_START * LEAD_STEP_PX - 60;
  let distance = 0;
  let obstacles = [];
  let gapLeft = GAP_PX[1];
  let stumbleUntil = 0;
  let frame = 0;
  layer.addEventListener('pointerdown', () => {
    wakeSound();
    if (y > 0) return;
    vy = JUMP_V;
    feet();
    sfx('pop');
  });

  try {
    const caught = await Promise.race([new Promise(resolve => {
      let last = performance.now();
      let beatIn = 0;
      let lightningIn = rand(...LIGHTNING_EVERY);
      const step = now => {
        const dt = Math.min(now - last, 33);
        last = now;
        const speed = between(SPEED, distance / RAMP_M);
        const run = speed * dt;
        distance += run / PX_PER_M;
        vy -= GRAVITY * dt;
        const wasUp = y > 0;
        y = Math.max(0, y + vy * dt);
        if (y === 0) vy = 0;
        if (wasUp && y === 0) feet();

        gapLeft -= run;
        if (gapLeft <= 0) {
          gapLeft = rand(...GAP_PX) * between([1, 1.4], distance / RAMP_M);
          obstacles.push({ node: prop(layer, choose(OBSTACLES), 34, 0, 0), x: w + 30, judged: false });
        }
        obstacles = obstacles.filter(obstacle => {
          obstacle.x -= run;
          if (!obstacle.judged && Math.abs(obstacle.x - runnerX) < HIT_X && y < HIT_Y) {
            obstacle.judged = true;
            lead -= 1;
            stumbleUntil = now + 400;
            sfx('hurt');
            effects.burst('debris', obstacle.x, groundY + 4, () => particles(runner, ['💢', '💨'], 5));
            layer.animate([{ translate: '0 0' }, { translate: '-8px 3px' }, { translate: '8px -3px' }, { translate: '0 0' }], { duration: 250 });
          } else if (!obstacle.judged && obstacle.x < runnerX - HIT_X) {
            obstacle.judged = true;
            lead = Math.min(LEAD_MAX, lead + .25);
          }
          if (obstacle.x < -40) {
            obstacle.node.remove();
            return false;
          }
          obstacle.node.style.transform = `translate(${obstacle.x}px, ${groundY + 4}px)`;
          return true;
        });
        trees.forEach(tree => {
          tree.x -= run * .35;
          if (tree.x < -60) tree.x += w + 120;
          tree.node.style.transform = `translate(${tree.x}px, ${groundY - 30}px)`;
        });

        const stumbling = now < stumbleUntil;
        const stride = Math.sin(now / 70) * (y ? 0 : 3);
        runner.style.transform = `translate(${runnerX}px, ${groundY - y + stride}px) scaleX(-1) rotate(${stumbling ? 25 : 0}deg)`;
        killerX += (runnerX - 60 - Math.max(0, lead) * LEAD_STEP_PX - killerX) * Math.min(1, dt / 300);
        const lurch = Math.sin(now / 110) * 4;
        killer.style.transform = `translate(${killerX}px, ${groundY - 4 + lurch}px) rotate(${lurch * 2}deg)`;
        knife.style.transform = `translate(${killerX + 26}px, ${groundY - 30 + lurch}px) rotate(${-40 + Math.sin(now / 90) * 50}deg)`;
        dark.style.setProperty('--rx', `${runnerX}px`);
        dark.style.setProperty('--ry', `${groundY - y}px`);

        const danger = 1 - (lead - 1) / (LEAD_MAX - 1);
        beatIn -= dt;
        if (beatIn <= 0) {
          beatIn = between(HEARTBEAT_MS, danger);
          sfx('heartbeat');
        }
        lightningIn -= dt;
        if (lightningIn <= 0) {
          lightningIn = rand(...LIGHTNING_EVERY);
          sfx('slam');
          dark.animate([{ opacity: 1 }, { opacity: 0, offset: .1 }, { opacity: .6, offset: .2 }, { opacity: 0, offset: .3 }, { opacity: 1 }], { duration: 600 });
        }
        hud.textContent = `${Math.floor(distance)}m`;

        if (lead <= 0 && Math.abs(killerX - (runnerX - 60)) < 8) {
          resolve(true);
        } else {
          frame = requestAnimationFrame(step);
        }
      };
      frame = requestAnimationFrame(step);
    }), quit]);
    cancelAnimationFrame(frame);
    if (!caught) return undefined;

    sfx('scream');
    dark.remove();
    await knife.animate([
      { transform: `translate(${killerX + 26}px, ${groundY - 60}px) rotate(-120deg)` },
      { transform: `translate(${runnerX}px, ${groundY - 10}px) rotate(40deg)` }
    ], { duration: 160, easing: 'ease-in', fill: 'forwards' }).finished;
    runner.textContent = '💀';
    particles(runner, ['🩸', '🩸', '🩸', '🦴'], 16);
    layer.classList.add('caught');
    await wait(500);
    await jumpScare(layer, '🧟');
    await wait(500);
    return Math.floor(distance);
  } finally {
    cancelAnimationFrame(frame);
    effects.dispose();
    retire(layer);
  }
}
