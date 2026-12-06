import { reducedMotion, rand, choose, particles } from '../../engine.js';
import { wait, stage, prop, element, retire } from '../stage.js';
import { gameControls } from '../controls.js';
import { bestOf } from '../scores.js';
import { sfx, wakeSound } from '../sound.js';

const SURVIVE_MS = 60000;
const BEAM_RADIUS = 95;
const BANISH_MS = 1100;
const CATCH_RADIUS = 46;
const DRAIN = .022;
const RECHARGE = .012;
const RELIGHT_AT = 25;
const FLICKER_EVERY = [5000, 9000];
const FLICKER_MS = 450;
const SPAWN_MS = [3600, 1500];
const CREEP_SPEED = [.035, .075];
const HEARTBEAT_MS = [1100, 280];
const DRIP_EVERY_MS = 4500;
const CREEPERS = ['🧟', '🧟‍♀️', '👹', '💀'];
const TRAIL_EVERY_MS = 380;
const HANDPRINT_EVERY = [6000, 11000];
const SPLAT_LIFE_MS = 5000;

export const DARK_SCORE = { id: 'dark', best: () => bestOf('dark'), format: seconds => `${seconds}s` };

// How far into the night, from 0 to 1, picks a value between a pair.
const between = ([from, to], dread) => from + (to - from) * dread;

function bloodDrip(layer, delay) {
  const drip = element(layer, 'i', 'blood-drip', '');
  const width = rand(3, 9);
  Object.assign(drip.style, { left: `${rand(0, 100 - width)}%`, width: `${width}%`, height: `${rand(15, 45)}%` });
  drip.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }],
    { duration: rand(2500, 5000), delay, easing: 'ease-in', fill: 'forwards' });
}

function splat(layer, { x, y }) {
  for (let i = 0; i < 14; i++) {
    const blot = element(layer, 'i', 'blood-blot', '');
    const size = rand(5, 16);
    const angle = rand(0, Math.PI * 2);
    const far = rand(10, 70);
    Object.assign(blot.style, { width: `${size}px`, height: `${size}px` });
    blot.animate([
      { transform: `translate(${x}px, ${y}px) scale(.3)` },
      { transform: `translate(${x + Math.cos(angle) * far}px, ${y + Math.sin(angle) * far}px) scale(1)` }
    ], { duration: 260, easing: 'ease-out', fill: 'forwards' });
  }
}

// Blood thrown onto the screen itself, sliding and fading.
function screenSplat(layer, x, y, size) {
  const blob = element(layer, 'i', 'screen-splat', '');
  Object.assign(blob.style, { width: `${size}px`, height: `${size * rand(.7, 1.1)}px`, left: `${x - size / 2}px`, top: `${y - size / 2}px` });
  blob.animate([
    { transform: 'scale(.2)', opacity: 1 },
    { transform: 'scale(1.1)', opacity: 1, offset: .04 },
    { transform: 'scale(1) translateY(0)', opacity: .95, offset: .5 },
    { transform: `scale(1) translateY(${rand(30, 90)}px)`, opacity: 0 }
  ], { duration: SPLAT_LIFE_MS, easing: 'ease-in', fill: 'forwards' }).finished.then(() => blob.remove());
}

// Shows how to play over the dark room. Resolves on the first tap.
function intro(layer) {
  const card = element(layer, 'div', 'dark-intro', '');
  element(card, 'b', '', '🅰️ Bleed');
  ['🔦 Hold to shine the light', '🔥 Keep it on them until they burst', '🕯️ Keep them away from the candle', '🌅 Last until dawn'].forEach(line => element(card, 'p', '', line));
  element(card, 'small', '', 'Tap to start');
  return new Promise(resolve => {
    card.addEventListener('pointerdown', event => {
      event.stopPropagation();
      card.remove();
      resolve(true);
    }, { once: true });
  });
}

// The lights go out. Hold a finger down for a flashlight: things in its beam freeze and burst, things in the dark
// creep closer, and the battery only lasts so long. Survive until dawn. Resolves with the seconds survived.
export async function darkRoom() {
  if (reducedMotion.matches || document.hidden) return undefined;
  const w = innerWidth;
  const h = innerHeight;
  const you = { x: w / 2, y: h * .58 };
  const layer = stage();
  layer.classList.add('fairway', 'dark-room');
  const floor = element(layer, 'div', '', '');
  const shadow = element(layer, 'i', 'darkness', '');
  const glow = element(layer, 'div', '', '');
  const clock = prop(layer, '', 16, w / 2, 26);
  clock.classList.add('hud');
  const battery = element(element(layer, 'div', 'battery', ''), 'i', '', '');
  const vignette = element(layer, 'i', 'vignette', '');
  const glass = element(layer, 'div', '', '');
  const { quit } = gameControls(layer, () => {});
  for (let i = 0; i < 6; i++) bloodDrip(layer, rand(0, 900));
  prop(floor, '🕯️', 28, you.x, you.y);

  const light = { on: false, x: you.x, y: you.y, charge: 100, dead: false, flickerAt: 0, flickerUntil: 0 };
  const aimLight = event => Object.assign(light, { x: event.clientX, y: event.clientY });
  layer.addEventListener('pointerdown', event => {
    wakeSound();
    aimLight(event);
    light.on = true;
  });
  layer.addEventListener('pointermove', aimLight);
  ['pointerup', 'pointercancel'].forEach(type => layer.addEventListener(type, () => { light.on = false; }));

  let creepers = [];
  let banished = 0;
  let frame = 0;
  const spawn = () => {
    const edge = choose(['top', 'left', 'right', 'bottom']);
    const x = { left: -30, right: w + 30 }[edge] ?? rand(0, w);
    const y = { top: -30, bottom: h + 30 }[edge] ?? rand(0, h);
    const body = prop(floor, choose(CREEPERS), 54, 0, 0);
    const eyes = element(glow, 'i', 'eyes', '');
    creepers.push({ body, eyes, x, y, burn: 0, trailIn: 0 });
  };

  try {
    if (!await Promise.race([intro(layer), quit])) return undefined;
    const outcome = await Promise.race([new Promise(resolve => {
      const start = performance.now();
      let last = start;
      let spawnIn = 1200;
      let beatIn = 0;
      let dripIn = DRIP_EVERY_MS;
      let handIn = 10000;
      light.flickerAt = start + rand(...FLICKER_EVERY);
      const step = now => {
        const dt = Math.min(now - last, 33);
        last = now;
        const elapsed = now - start;
        const dread = Math.min(1, elapsed / SURVIVE_MS);

        if (now > light.flickerAt) {
          light.flickerUntil = now + FLICKER_MS;
          light.flickerAt = now + rand(...FLICKER_EVERY);
        }
        if (light.charge <= 0) light.dead = true;
        if (light.dead && light.charge >= RELIGHT_AT) light.dead = false;
        const shining = light.on && !light.dead && now > light.flickerUntil;
        light.charge = Math.min(100, Math.max(0, light.charge + (shining ? -DRAIN : RECHARGE) * dt));
        layer.style.setProperty('--lx', `${light.x}px`);
        layer.style.setProperty('--ly', `${light.y}px`);
        shadow.classList.toggle('lit', shining);
        battery.style.width = `${light.charge}%`;
        battery.classList.toggle('low', light.dead);

        spawnIn -= dt;
        if (spawnIn <= 0) {
          spawnIn = between(SPAWN_MS, dread);
          spawn();
        }
        dripIn -= dt;
        if (dripIn <= 0) {
          dripIn = DRIP_EVERY_MS;
          bloodDrip(layer, 0);
        }
        // A bloody hand slaps the glass now and then.
        handIn -= dt;
        if (handIn <= 0) {
          handIn = rand(...HANDPRINT_EVERY);
          const hand = prop(glass, choose(['🖐️', '✋']), rand(70, 110), rand(40, w - 40), rand(h * .15, h * .85));
          hand.classList.add('handprint');
          hand.style.rotate = `${rand(-40, 40)}deg`;
          sfx('slam');
          hand.animate([{ transform: 'scale(1.6)', opacity: 0 }, { transform: 'scale(1)', opacity: .9, offset: .05 }, { transform: 'scale(1) translateY(40px)', opacity: 0 }],
            { duration: 4000, easing: 'ease-in', fill: 'forwards' }).finished.then(() => hand.remove());
        }

        let nearest = Infinity;
        let closest;
        creepers = creepers.filter(creeper => {
          const inBeam = shining && Math.hypot(creeper.x - light.x, creeper.y - light.y) < BEAM_RADIUS;
          const gap = Math.hypot(you.x - creeper.x, you.y - creeper.y);
          creeper.trailIn -= dt;
          if (creeper.trailIn <= 0 && !inBeam) {
            creeper.trailIn = TRAIL_EVERY_MS;
            const drop = element(floor, 'i', 'blood-blot', '');
            Object.assign(drop.style, { width: '9px', height: '6px', transform: `translate(${creeper.x + rand(-8, 8)}px, ${creeper.y + 22}px)` });
          }
          if (inBeam) {
            creeper.burn += dt;
          } else {
            creeper.burn = Math.max(0, creeper.burn - dt / 2);
            const pace = between(CREEP_SPEED, dread) * dt / gap;
            creeper.x += (you.x - creeper.x) * pace;
            creeper.y += (you.y - creeper.y) * pace;
          }
          if (creeper.burn >= BANISH_MS) {
            banished += 1;
            splat(floor, creeper);
            particles(creeper.body, ['🩸', '🦴', '🩸'], 10);
            screenSplat(glass, creeper.x, creeper.y, rand(90, 150));
            screenSplat(glass, creeper.x + rand(-80, 80), creeper.y + rand(-80, 80), rand(40, 70));
            layer.animate([{ translate: '0 0' }, { translate: '-6px 4px' }, { translate: '6px -4px' }, { translate: '0 0' }], { duration: 220 });
            sfx('hit');
            sfx('slam');
            creeper.body.remove();
            creeper.eyes.remove();
            return false;
          }
          if (gap < nearest) {
            nearest = gap;
            closest = creeper;
          }
          const twitch = inBeam ? rand(-3, 3) : 0;
          creeper.body.style.transform = `translate(${creeper.x + twitch}px, ${creeper.y}px)`;
          creeper.body.style.opacity = String(1 - creeper.burn / BANISH_MS * .7);
          creeper.eyes.style.transform = `translate(${creeper.x}px, ${creeper.y - 8}px)`;
          creeper.eyes.hidden = inBeam;
          return true;
        });

        beatIn -= dt;
        if (beatIn <= 0 && nearest < Infinity) {
          beatIn = between(HEARTBEAT_MS, 1 - Math.min(1, nearest / (h * .6)));
          sfx('heartbeat');
          layer.animate([{ scale: 1 }, { scale: 1.006 }, { scale: 1 }], { duration: 180 });
          const danger = 1 - Math.min(1, nearest / (h * .5));
          vignette.animate([{ opacity: danger * .4 }, { opacity: danger }, { opacity: danger * .4 }], { duration: 300, fill: 'forwards' });
        }
        clock.textContent = `🌙 ${Math.ceil((SURVIVE_MS - elapsed) / 1000)} · 🩸 ${banished}`;

        if (nearest < CATCH_RADIUS) {
          resolve({ caught: closest, seconds: Math.floor(elapsed / 1000) });
        } else if (elapsed >= SURVIVE_MS) {
          resolve({ seconds: SURVIVE_MS / 1000 });
        } else {
          frame = requestAnimationFrame(step);
        }
      };
      frame = requestAnimationFrame(step);
    }), quit]);
    cancelAnimationFrame(frame);
    if (!outcome) return undefined;

    if (outcome.caught) {
      shadow.remove();
      glow.remove();
      sfx('scream');
      for (let i = 0; i < 10; i++) screenSplat(glass, rand(0, w), rand(0, h), rand(80, 200));
      const face = prop(layer, outcome.caught.body.textContent, 60, w / 2, h / 2);
      face.classList.add('jump-scare');
      layer.classList.add('caught');
      await face.animate([
        { transform: 'scale(1)', opacity: 0 },
        { transform: 'scale(7)', opacity: 1, offset: .12 },
        { transform: 'scale(6.4) rotate(-4deg)', offset: .3 },
        { transform: 'scale(7.2) rotate(5deg)', offset: .5 },
        { transform: 'scale(6.6) rotate(-3deg)', opacity: 1, offset: .8 },
        { transform: 'scale(8)', opacity: 0 }
      ], { duration: 1400, fill: 'forwards' }).finished;
      for (let i = 0; i < 14; i++) bloodDrip(layer, i * 40);
      await wait(1200);
    } else {
      creepers.forEach(({ body, eyes }) => { body.remove(); eyes.remove(); });
      shadow.remove();
      glow.remove();
      layer.classList.add('dawn');
      prop(layer, '🌅', 110, w / 2, h * .45);
      sfx('win');
      await wait(1800);
    }
    return outcome.seconds;
  } finally {
    cancelAnimationFrame(frame);
    retire(layer);
  }
}
