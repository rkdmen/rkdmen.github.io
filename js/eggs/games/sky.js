import { reducedMotion, rand, choose, particles } from '../../engine.js';
import { wait, stage, prop, element, retire } from '../stage.js';
import { gameControls } from '../controls.js';
import { bestOf } from '../scores.js';
import { sfx, wakeSound } from '../sound.js';
import { gameEffects } from '../fx3d.js';

const LIVES = 3;
const BOMBS = 2;
const FIRE_MS = 130;
const RAPID_MS = 6000;
const SHOT_SPEED = .9;
const BULLET_SPEED = .22;
// The plane flies above the finger so it stays visible.
const FINGER_GAP = 70;
const PLAYER_HIT = 9;
const SAFE_MS = 1800;
const ROLL_MS = 700;
const ROLL_COOLDOWN_MS = 2500;
const DOUBLE_TAP_MS = 300;
const MAX_POWER = 3;
const SCROLL = .07;
const LANDMARK_GAP = 500;
const LEVEL_MS = 60000;
const WAVE_MS = [2400, 1300];
// Foes, enemy bullets and the ground speed up through each level and more with every level.
const SPEEDUP_PER_LEVEL = .2;
const SPEEDUP_IN_LEVEL = .15;
const MISSILE_MS = 2200;
const MISSILE_SPEED = .42;
const MISSILE_TURN = .005;
const MISSILE_DAMAGE = 4;
const MISSILE_LIFE_MS = 2600;
const TRAIL_MS = 35;
const BOMB_FALL_MS = 450;
const BOMB_AHEAD = .3;
const BOMB_RADIUS = 170;
const COMBO_MS = 1200;
const COMBO_STEP = 4;
const MAX_COMBO = 5;
const LOOT_CHANCE = .08;
const POWER_UPS = ['⭐', '⭐', '🛡️', '⚡', '💣'];
// Things on the ground the guns can wreck; anything not listed here is scenery only.
const TARGETS = {
  '🗽': { size: 80, hp: 30, points: 2000, award: '🏅', wreck: '🔥' },
  '🗼': { size: 80, hp: 30, points: 2000, award: '🏅', wreck: '🔥' },
  '🏯': { size: 70, hp: 16, points: 800, award: '🏅', wreck: '🏚️' },
  '🏢': { size: 60, hp: 8, points: 300, award: '🪙', wreck: '🏚️' },
  '🏬': { size: 60, hp: 8, points: 300, award: '🪙', wreck: '🏚️' },
  '🚢': { size: 64, hp: 14, points: 700, award: '🏅', wreck: '🔥' },
  '🚕': { size: 40, hp: 2, points: 150, award: '🪙', wreck: '💨' },
  '🚌': { size: 44, hp: 4, points: 200, award: '🪙', wreck: '💨' },
  '⛵': { size: 40, hp: 2, points: 150, award: '🪙', wreck: '💨' }
};

// Top-down planes, nose up, drawn so they face the same way in every emoji font.
const PLANE_SVG = '<svg viewBox="0 0 100 100"><path d="M6 46 43 36h14l37 10v8l-37-2H43L6 54z"/><path d="M50 4c5 0 7 10 7 20v46l-3 18h-8l-3-18V24c0-10 2-20 7-20z"/><path d="m30 84 16-6h8l16 6v6l-16-2h-8l-16 2z"/><ellipse cx="50" cy="24" rx="4" ry="7" fill="#bfe9ff"/></svg>';
const BOMBER_SVG = '<svg viewBox="0 0 100 100"><path d="M1 44 40 35h20l39 9v10l-39-3H40L1 54z"/><path d="M50 5c8 0 10 11 10 21v50l-5 16H45l-5-16V26c0-10 2-21 10-21z"/><path d="m27 86 17-6h12l17 6v6H27z"/><g fill="#2b2b2b"><rect x="13" y="37" width="7" height="13" rx="2"/><rect x="27" y="35" width="7" height="14" rx="2"/><rect x="66" y="35" width="7" height="14" rx="2"/><rect x="80" y="37" width="7" height="13" rx="2"/></g><ellipse cx="50" cy="22" rx="5" ry="8" fill="#bfe9ff"/></svg>';
const ENGINES = [-.34, -.2, .2, .34];

const FOES = {
  fighter: { look: 'plane', color: '#5b7d3c', size: 40, hp: 1, points: 100, hit: [18, 16] },
  ace: { look: 'plane', color: '#c8402f', size: 48, hp: 4, points: 300, hit: [21, 18] },
  kamikaze: { look: 'plane', color: '#2c2f36', size: 34, hp: 1, points: 150, hit: [15, 14] },
  heli: { look: '🚁', size: 46, hp: 7, points: 400, hit: [20, 18] },
  ufo: { look: '🛸', size: 44, hp: 5, points: 500, hit: [22, 14] },
  dragon: { look: '🐉', size: 64, hp: 14, points: 900, hit: [28, 24] },
  balloon: { look: '🎈', size: 40, hp: 2, points: 50, hit: [16, 20], harmless: true },
  duck: { look: '🦆', size: 30, hp: 1, points: 30, hit: [14, 12], harmless: true },
  bomber: { look: 'bomber', size: 270, hp: 1, points: 5000, hit: [125, 34] }
};

const LEVELS = [
  { name: '🗽 New York', scene: 'sky-nyc', props: ['🗽', '🏢', '🏬', '🚕', '🚕', '🌳'], landmarks: ['central-park'], waves: ['snake', 'cross', 'aces', 'balloons', 'ducks', 'heli'], bossHp: 130, bossColor: '#55703f' },
  { name: '🇰🇷 Seoul', scene: 'sky-seoul', props: ['🏯', '🗼', '⛰️', '🌸', '🏢', '🚌'], landmarks: ['han-river', 'palace'], waves: ['snake', 'kamikaze', 'aces', 'dragon', 'balloons', 'heli', 'ducks'], bossHp: 180, bossColor: '#3d4a6b' },
  { name: '🌊 Final', scene: 'sky-mix', props: ['🏝️', '🚢', '⛵', '🗽', '🏯', '🗼'], landmarks: [], waves: ['snake', 'cross', 'kamikaze', 'aces', 'ufo', 'dragon', 'heli', 'balloons'], bossHp: 240, bossColor: '#7a2f3a' }
];

export const SKY_SCORE = { id: 'sky', best: () => bestOf('sky'), format: score => `${score}` };

const between = ([from, to], t) => from + (to - from) * Math.min(1, t);
const hits = (point, foe) => Math.abs(point.x - foe.x) < foe.hit[0] && Math.abs(point.y - foe.y) < foe.hit[1];
const place = (item, extra) => { item.node.style.transform = `translate(${item.x}px, ${item.y}px) ${extra}`; };

function keep(list, alive) {
  return list.filter(item => {
    if (alive(item)) return true;
    item.node.remove();
    return false;
  });
}

function drawn(layer, svg, size, color) {
  const node = element(layer, 'span', 'sky-plane', '');
  node.innerHTML = svg;
  Object.assign(node.style, { width: `${size}px`, height: `${size}px`, color });
  return node;
}

// Three levels over New York, Seoul and the open sea, each ending with a giant bomber. Drag to fly; the guns
// fire on their own, and a double tap rolls the plane through bullets. Resolves with the score.
export async function skyShooter() {
  if (reducedMotion.matches || document.hidden) return undefined;
  const w = innerWidth;
  const h = innerHeight;
  const layer = stage();
  layer.classList.add('fairway', 'sky-war');
  const landmark = { node: element(layer, 'div', 'sky-landmark', ''), index: 0, y: 0 };
  const scenery = Array.from({ length: 7 }, () => ({ node: prop(layer, '', 60, 0, 0), x: rand(20, w - 20), y: rand(0, h), hp: 0 }));
  const clouds = Array.from({ length: 2 }, () => ({ node: prop(layer, '☁️', rand(80, 120), 0, 0), x: rand(0, w), y: rand(0, h) }));
  clouds.forEach(cloud => cloud.node.classList.add('sky-cloud'));
  const player = { node: drawn(layer, PLANE_SVG, 48, '#eef2f5'), x: w / 2, y: h * .78, aimX: w / 2, aimY: h * .78 };
  const wingmen = [-1, 1].map(side => ({ node: drawn(layer, PLANE_SVG, 26, '#eef2f5'), side, x: w / 2, y: h * .8 }));
  const hud = prop(layer, '', 16, w / 2, 30);
  hud.classList.add('hud');
  const progress = element(element(layer, 'div', 'sky-progress', ''), 'i', '', '');
  const bombButton = element(layer, 'button', 'sky-bomb', '');
  const { quit } = gameControls(layer, () => {});
  const effects = gameEffects(layer, w, h);

  let shots = [];
  let missiles = [];
  let falling = null;
  let pace = 1;
  let bullets = [];
  let foes = [];
  let drops = [];
  let score = 0;
  let lives = LIVES;
  let bombs = BOMBS;
  let power = 1;
  let shield = false;
  let rapidUntil = 0;
  let safeUntil = 0;
  let rollAt = -ROLL_COOLDOWN_MS;
  let lastTap = 0;
  let chain = 0;
  let lastKill = 0;
  let level = 0;
  let frame = 0;
  const multiplier = () => Math.min(MAX_COMBO, 1 + Math.floor(chain / COMBO_STEP));
  const show = () => {
    const combo = multiplier() > 1 ? ` ×${multiplier()}` : '';
    hud.textContent = `${level + 1}/${LEVELS.length}  ${'❤️'.repeat(lives)}  ${score}${combo}`;
    bombButton.textContent = `💣 ${bombs}`;
    bombButton.disabled = bombs === 0;
  };
  // Fills a scenery slot with something from the current level, standing or wreckable.
  const dress = item => {
    const glyph = choose(LEVELS[level].props);
    const target = TARGETS[glyph];
    item.node.textContent = glyph;
    item.node.style.fontSize = `${target?.size ?? 60}px`;
    Object.assign(item, { target, hp: target?.hp ?? 0 });
  };
  // Big ground features take turns, with plain city between them.
  const showLandmark = index => {
    const kinds = LEVELS[level].landmarks;
    landmark.node.hidden = kinds.length === 0;
    landmark.node.className = `sky-landmark ${kinds[index % kinds.length]}`;
    landmark.index = index;
    landmark.y = -landmark.node.offsetHeight - LANDMARK_GAP;
  };
  const boom = (item, size, delay) => effects.explode(item.x, item.y, size, delay,
    () => particles(item.node, ['💥', '🔥', '💨'], Math.min(16, Math.max(4, Math.round(size / 8)))));
  const popUp = (text, x, y) => {
    const pop = prop(layer, text, 22, x, y);
    pop.classList.add('score-pop');
    pop.animate([{ translate: '-50% -50%', opacity: 1 }, { translate: '-50% -150%', opacity: 0 }], { duration: 800, fill: 'forwards' }).finished.then(() => pop.remove());
  };
  const enterLevel = () => {
    const { scene, name } = LEVELS[level];
    LEVELS.forEach(each => layer.classList.remove(each.scene));
    layer.classList.add(scene);
    scenery.forEach(dress);
    showLandmark(0);
    landmark.y = h * .6 - landmark.node.offsetHeight;
    const title = prop(layer, name, 30, w / 2, h * .4);
    title.classList.add('sky-title');
    title.animate([{ opacity: 0, scale: .6 }, { opacity: 1, scale: 1, offset: .2 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 2200, fill: 'forwards' })
      .finished.then(() => title.remove());
    sfx('enter');
  };

  const steer = event => Object.assign(player, { aimX: event.clientX, aimY: event.clientY - FINGER_GAP });
  layer.addEventListener('pointerdown', event => {
    wakeSound();
    steer(event);
    const now = performance.now();
    if (now - lastTap < DOUBLE_TAP_MS && now - rollAt > ROLL_COOLDOWN_MS) {
      rollAt = now;
      sfx('combo');
    }
    lastTap = now;
  });
  layer.addEventListener('pointermove', steer);

  const spawn = (kind, x, y, path) => {
    const type = FOES[kind];
    let node;
    if (type.look === 'plane') {
      node = drawn(layer, PLANE_SVG, type.size, type.color);
    } else if (type.look === 'bomber') {
      node = drawn(layer, BOMBER_SVG, type.size, LEVELS[level].bossColor);
    } else {
      node = prop(layer, type.look, type.size, 0, 0);
    }
    const hp = kind === 'bomber' ? LEVELS[level].bossHp : type.hp;
    const foe = { ...type, kind, node, x, y, age: 0, fireIn: rand(700, 1600), path, hp, full: hp, burning: 0 };
    foes.push(foe);
    return foe;
  };
  const fireAt = (from, speed, angle) => {
    bullets.push({ node: element(layer, 'i', 'sky-bullet', ''), x: from.x, y: from.y, vx: Math.cos(angle) * speed * pace, vy: Math.sin(angle) * speed * pace });
  };
  const angleTo = from => Math.atan2(player.y - from.y, player.x - from.x);
  const ring = (from, count, speed, turn) => {
    for (let i = 0; i < count; i++) fireAt(from, speed, turn + i / count * Math.PI * 2);
  };
  const WAVES = {
    snake: () => {
      const x = rand(60, w - 60);
      const swing = rand(40, 90);
      for (let i = 0; i < 5; i++) spawn('fighter', x, -40 - i * 50, { kind: 'snake', x, swing, speed: .16 });
    },
    cross: () => {
      const dir = Math.random() < .5 ? 1 : -1;
      for (let i = 0; i < 4; i++) spawn('fighter', dir > 0 ? -40 - i * 45 : w + 40 + i * 45, h * .12 + i * 30, { kind: 'cross', dir, speed: .2 });
    },
    aces: () => [.3, .7].forEach(at => spawn('ace', w * at, -50, { kind: 'dive', speed: .13 })),
    kamikaze: () => [0, 1, 2].forEach(i => spawn('kamikaze', rand(40, w - 40), -40 - i * 120, { kind: 'home', speed: .32 })),
    heli: () => spawn('heli', rand(80, w - 80), -50, { kind: 'hover', stopAt: rand(h * .18, h * .35), speed: .1 }),
    ufo: () => [.25, .75].forEach(at => spawn('ufo', w * at, -40, { kind: 'zigzag', speed: .09 })),
    dragon: () => spawn('dragon', w / 2, -60, { kind: 'snake', x: w / 2, swing: w * .3, speed: .07 }),
    balloons: () => [0, 1, 2].forEach(i => spawn('balloon', rand(40, w - 40), -40 - i * 70, { kind: 'drift', speed: .06 })),
    ducks: () => {
      const y = rand(h * .15, h * .45);
      for (let i = 0; i < 6; i++) spawn('duck', w + 30 + i * 32, y + (i % 2) * 18, { kind: 'flyby', speed: .18 });
    }
  };
  const fly = (foe, dt) => {
    const { path } = foe;
    foe.age += dt;
    if (path.kind === 'snake') {
      foe.y += path.speed * dt;
      foe.x = path.x + Math.sin(foe.age / 400) * path.swing;
    } else if (path.kind === 'cross') {
      foe.x += path.dir * path.speed * dt;
      foe.y += .05 * dt;
    } else if (path.kind === 'dive') {
      foe.y += path.speed * dt;
      foe.x += Math.sign(player.x - foe.x) * .05 * dt;
    } else if (path.kind === 'home') {
      path.angle ??= angleTo(foe);
      foe.x += Math.cos(path.angle) * path.speed * dt;
      foe.y += Math.sin(path.angle) * path.speed * dt;
    } else if (path.kind === 'hover') {
      foe.y = Math.min(path.stopAt, foe.y + path.speed * dt);
      foe.x += Math.sin(foe.age / 700) * .08 * dt;
    } else if (path.kind === 'zigzag') {
      foe.y += path.speed * dt;
      foe.x += Math.sign(Math.sin(foe.age / 500)) * .2 * dt;
      foe.x = Math.min(Math.max(foe.x, 30), w - 30);
    } else if (path.kind === 'drift') {
      foe.y += path.speed * dt;
      foe.x += Math.sin(foe.age / 600) * .03 * dt;
    } else if (path.kind === 'flyby') {
      foe.x -= path.speed * dt;
      foe.y += Math.sin(foe.age / 150) * .03 * dt;
    } else {
      foe.y = Math.min(h * .26, foe.y + .05 * dt);
      foe.x = w / 2 + Math.sin(foe.age / 1600) * w * .2;
    }
  };
  // Which way each foe points: drawn planes turn to their heading, the rest wobble.
  const headingOf = foe => {
    if (foe.look === 'plane' && foe.path.kind === 'cross') return `rotate(${foe.path.dir * 90}deg)`;
    if (foe.look === 'plane' && foe.path.kind === 'home') return `rotate(${foe.path.angle * 180 / Math.PI + 90}deg)`;
    if (foe.look === 'plane' || foe.look === 'bomber') return 'rotate(180deg)';
    return `rotate(${Math.sin(foe.age / 200) * 8}deg)`;
  };
  const bossFire = foe => {
    const engines = ENGINES.map(at => ({ x: foe.x + at * foe.size, y: foe.y + 10 }));
    const left = foe.hp / foe.full;
    if (left < .35) {
      ring(foe, 16, BULLET_SPEED * .8, foe.age / 400);
    } else if (left < .7) {
      engines.forEach(engine => fireAt(engine, BULLET_SPEED, Math.PI / 2 + (engine.x - foe.x) / 400));
    } else {
      engines.filter((_, i) => i % 2 === Math.floor(foe.age / 900) % 2).forEach(engine => fireAt(engine, BULLET_SPEED, angleTo(engine)));
    }
    if (level === 2 && Math.random() < .25) WAVES.snake();
  };
  const fire = (foe, elapsed) => {
    foe.fireIn = (foe.kind === 'bomber' ? 800 : rand(1400, 2600)) / between([1, 1.5], elapsed / LEVEL_MS + level * .5);
    if (foe.harmless || foe.kind === 'kamikaze' || foe.y < 0 || foe.y > h * .7) return;
    if (foe.kind === 'bomber') {
      bossFire(foe);
    } else if (foe.kind === 'heli') {
      [-.3, 0, .3].forEach(spread => fireAt(foe, BULLET_SPEED, angleTo(foe) + spread));
    } else if (foe.kind === 'ufo') {
      ring(foe, 8, BULLET_SPEED * .7, foe.age / 300);
    } else if (foe.kind === 'dragon') {
      [-.5, -.25, 0, .25, .5].forEach(spread => fireAt(foe, BULLET_SPEED * 1.1, Math.PI / 2 + spread));
    } else if (foe.kind === 'ace' || Math.random() < .4) {
      fireAt(foe, BULLET_SPEED, angleTo(foe));
    }
  };
  const burnEngines = foe => {
    const burning = Math.floor((1 - foe.hp / foe.full) * ENGINES.length);
    for (; foe.burning < burning; foe.burning++) {
      const fire = element(foe.node, 'span', 'sky-fire', '🔥');
      fire.style.left = `${(.5 + ENGINES[[0, 3, 1, 2][foe.burning]]) * 100}%`;
      particles(fire, ['💥', '💨'], 6);
      sfx('slam');
    }
  };
  const loot = (glyph, x, y) => drops.push({ node: prop(layer, glyph, 28, 0, 0), glyph, x, y });
  const killed = (foe, now) => {
    chain = now - lastKill < COMBO_MS ? chain + 1 : 1;
    lastKill = now;
    const before = multiplier();
    score += foe.points * multiplier();
    if (multiplier() > before) {
      popUp(`×${multiplier()}`, foe.x, foe.y);
      sfx('combo');
    }
    boom(foe, Math.min(foe.size, 90), 0);
    sfx('pop');
    if (foe.kind === 'balloon') {
      loot(power < MAX_POWER ? '⭐' : choose(POWER_UPS), foe.x, foe.y);
    } else if (foe.kind === 'duck') {
      loot('🪙', foe.x, foe.y);
    } else if (Math.random() < LOOT_CHANCE) {
      loot(choose(POWER_UPS), foe.x, foe.y);
    }
  };
  const wreck = item => {
    const { target } = item;
    score += target.points * multiplier();
    boom(item, target.size * 1.2, 0);
    sfx(target.award === '🏅' ? 'slam' : 'pop');
    popUp(`+${target.points * multiplier()}`, item.x, item.y - 20);
    item.node.textContent = target.wreck;
    loot(target.award, item.x, item.y);
  };
  const hurt = now => {
    if (now < safeUntil || now - rollAt < ROLL_MS) return;
    safeUntil = now + SAFE_MS;
    if (shield) {
      shield = false;
      sfx('power');
      particles(player.node, ['🛡️', '✨'], 6);
      return;
    }
    lives -= 1;
    power = Math.max(1, power - 1);
    chain = 0;
    sfx('hurt');
    boom(player, 50, 0);
    layer.animate([{ translate: '0 0' }, { translate: '-8px 4px' }, { translate: '8px -4px' }, { translate: '0 0' }], { duration: 250 });
  };
  // The bomb falls ahead of the plane, then clears the sky and wrecks the ground around it.
  const bomb = () => {
    if (!bombs || falling) return;
    bombs -= 1;
    const to = { x: player.x, y: Math.max(h * .2, player.y - h * BOMB_AHEAD) };
    falling = { ...to, node: prop(layer, '💣', 34, 0, 0), at: performance.now() + BOMB_FALL_MS };
    falling.node.animate([
      { transform: `translate(${player.x}px, ${player.y}px) scale(1) rotate(0deg)` },
      { transform: `translate(${to.x}px, ${to.y}px) scale(.4) rotate(220deg)` }
    ], { duration: BOMB_FALL_MS, easing: 'ease-in', fill: 'forwards' });
    sfx('shoot');
  };
  const detonate = () => {
    boom(falling, 200, 0);
    falling.node.remove();
    sfx('slam');
    layer.animate([{ filter: 'brightness(1.8)' }, { filter: 'none' }], { duration: 450 });
    layer.animate([{ translate: '0 0' }, { translate: '-10px 6px' }, { translate: '10px -6px' }, { translate: '0 0' }], { duration: 200, iterations: 3 });
    bullets = keep(bullets, () => false);
    foes.forEach(foe => { foe.hp -= foe.kind === 'bomber' ? 25 : 99; });
    scenery.filter(item => item.hp > 0 && Math.hypot(item.x - falling.x, item.y - falling.y) < BOMB_RADIUS).forEach(item => {
      item.hp = 0;
      wreck(item);
    });
    falling = null;
  };
  const nearestFoe = from => foes
    .filter(foe => foe.hp > 0 && !foe.harmless && foe.y > 0)
    .reduce((best, foe) => (!best || Math.hypot(foe.x - from.x, foe.y - from.y) < Math.hypot(best.x - from.x, best.y - from.y) ? foe : best), undefined);
  const launch = side => missiles.push({
    node: element(layer, 'i', 'sky-missile', ''), x: player.x + side * 16, y: player.y, angle: -Math.PI / 2 + side * .7, age: 0, trailIn: 0
  });
  const steerMissile = (missile, dt) => {
    const target = nearestFoe(missile);
    if (target) {
      const want = Math.atan2(target.y - missile.y, target.x - missile.x);
      const turn = Math.atan2(Math.sin(want - missile.angle), Math.cos(want - missile.angle));
      missile.angle += Math.max(-MISSILE_TURN * dt, Math.min(MISSILE_TURN * dt, turn));
    }
    missile.x += Math.cos(missile.angle) * MISSILE_SPEED * dt;
    missile.y += Math.sin(missile.angle) * MISSILE_SPEED * dt;
    missile.age += dt;
    missile.trailIn -= dt;
    if (missile.trailIn <= 0) {
      missile.trailIn = TRAIL_MS;
      effects.puff(missile.x - Math.cos(missile.angle) * 8, missile.y - Math.sin(missile.angle) * 8);
    }
    missile.node.style.transform = `translate(${missile.x}px, ${missile.y}px) rotate(${missile.angle + Math.PI / 2}rad)`;
  };
  const collect = drop => {
    sfx('power');
    particles(player.node, [drop.glyph, '✨'], 5);
    if (drop.glyph === '⭐') {
      power = Math.min(MAX_POWER, power + 1);
    } else if (drop.glyph === '🛡️') {
      shield = true;
    } else if (drop.glyph === '⚡') {
      rapidUntil = performance.now() + RAPID_MS;
    } else if (drop.glyph === '💣') {
      bombs += 1;
    } else if (drop.glyph === '🏅') {
      score += 1000 * multiplier();
    } else {
      score += 200 * multiplier();
    }
  };
  bombButton.addEventListener('pointerdown', event => {
    event.stopPropagation();
    bomb();
  });

  try {
    show();
    enterLevel();
    const outcome = await Promise.race([new Promise(resolve => {
      let levelStart = performance.now();
      let last = levelStart;
      let fireIn = 0;
      let waveIn = 2400;
      let boss = null;
      let clearedAt = 0;
      let missileIn = MISSILE_MS;
      let travelled = 0;
      const step = now => {
        const dt = Math.min(now - last, 33);
        const elapsed = now - levelStart;
        last = now;
        pace = 1 + level * SPEEDUP_PER_LEVEL + Math.min(1, elapsed / LEVEL_MS) * SPEEDUP_IN_LEVEL;
        travelled += SCROLL * pace * dt;

        [...scenery, ...clouds].forEach(item => {
          item.y += SCROLL * pace * (item.node.classList.contains('sky-cloud') ? 1.8 : 1) * dt;
          if (item.y > h + 80) {
            Object.assign(item, { y: -80, x: rand(20, w - 20) });
            if (!item.node.classList.contains('sky-cloud')) dress(item);
          }
          place(item, '');
        });
        layer.style.setProperty('--scroll', `${travelled}px`);
        landmark.y += SCROLL * pace * dt;
        if (landmark.y > h) showLandmark(landmark.index + 1);
        landmark.node.style.translate = `0 ${landmark.y}px`;

        player.x += (Math.min(Math.max(player.aimX, 20), w - 20) - player.x) * Math.min(1, dt / 70);
        player.y += (Math.min(Math.max(player.aimY, 60), h - 30) - player.y) * Math.min(1, dt / 70);
        const roll = Math.max(0, 1 - (now - rollAt) / ROLL_MS);
        place(player, roll ? `scaleX(${Math.cos(roll * Math.PI * 2)}) scale(${1 + Math.sin(roll * Math.PI) * .3})` : '');
        player.node.classList.toggle('blinking', now < safeUntil);
        player.node.classList.toggle('shielded', shield);
        wingmen.forEach(mate => {
          mate.node.hidden = power < MAX_POWER;
          mate.x += (player.x + mate.side * 40 - mate.x) * Math.min(1, dt / 120);
          mate.y += (player.y + 18 - mate.y) * Math.min(1, dt / 120);
          place(mate, '');
        });

        fireIn -= dt;
        if (fireIn <= 0) {
          fireIn = now < rapidUntil ? FIRE_MS / 2 : FIRE_MS;
          const guns = [[0], [-8, 8], [-14, 0, 14]][power - 1];
          guns.forEach(offset => shots.push({ node: element(layer, 'i', 'sky-shot', ''), x: player.x + offset, y: player.y - 24, vx: offset * .004 }));
          if (power === MAX_POWER) wingmen.forEach(mate => shots.push({ node: element(layer, 'i', 'sky-shot', ''), x: mate.x, y: mate.y - 14, vx: 0 }));
          sfx('shoot');
        }
        missileIn -= dt;
        if (power > 1 && missileIn <= 0) {
          missileIn = MISSILE_MS;
          [-1, 1].forEach(launch);
        }
        if (falling && now >= falling.at) detonate();

        if (!boss && !clearedAt && elapsed > LEVEL_MS) {
          boss = spawn('bomber', w / 2, -160, { kind: 'boss' });
          sfx('enter');
        } else if (!boss && !clearedAt) {
          waveIn -= dt;
          if (waveIn <= 0) {
            waveIn = between(WAVE_MS, elapsed / LEVEL_MS + level * .4);
            WAVES[choose(LEVELS[level].waves)]();
          }
        }

        foes.forEach(foe => {
          fly(foe, foe.kind === 'bomber' ? dt : dt * pace);
          foe.fireIn -= dt;
          if (foe.fireIn <= 0) fire(foe, elapsed);
          place(foe, headingOf(foe));
          foe.node.classList.toggle('struck', foe.struckUntil > now);
          if (foe.kind === 'bomber') burnEngines(foe);
          if (!foe.harmless && hits(player, foe)) {
            hurt(now);
            if (foe.kind !== 'bomber') foe.hp = 0;
          }
        });
        shots = keep(shots, shot => {
          shot.x += shot.vx * dt;
          shot.y -= SHOT_SPEED * dt;
          const target = foes.find(foe => foe.hp > 0 && hits(shot, foe));
          if (target) {
            target.hp -= 1;
            target.struckUntil = now + 60;
            return false;
          }
          const ground = scenery.find(item => item.hp > 0 && Math.abs(shot.x - item.x) < item.target.size * .4 && Math.abs(shot.y - item.y) < item.target.size * .4);
          if (ground) {
            ground.hp -= 1;
            ground.node.animate([{ filter: 'brightness(2)' }, { filter: 'none' }], { duration: 80 });
            if (ground.hp <= 0) wreck(ground);
            return false;
          }
          shot.node.style.transform = `translate(${shot.x}px, ${shot.y}px)`;
          return shot.y > -20;
        });
        missiles = keep(missiles, missile => {
          steerMissile(missile, dt);
          const target = foes.find(foe => foe.hp > 0 && !foe.harmless && hits(missile, foe));
          if (target) {
            target.hp -= MISSILE_DAMAGE;
            target.struckUntil = now + 60;
            boom(missile, 28, 0);
            return false;
          }
          return missile.age < MISSILE_LIFE_MS && missile.y > -30 && missile.y < h + 30 && missile.x > -30 && missile.x < w + 30;
        });
        foes = keep(foes, foe => {
          if (foe.hp > 0) return foe.y < h + 80 && foe.x > -260 && foe.x < w + 260;
          killed(foe, now);
          if (foe === boss) {
            boss = null;
            clearedAt = now;
            [-.35, 0, .35, -.15, .2].forEach((at, i) => boom({ ...foe, x: foe.x + at * foe.size }, 130, i * 160));
            sfx('beaten');
            bullets = keep(bullets, () => false);
            layer.animate([{ translate: '0 0' }, { translate: '-12px 6px' }, { translate: '12px -6px' }, { translate: '0 0' }], { duration: 300, iterations: 3 });
          }
          return false;
        });
        bullets = keep(bullets, bullet => {
          bullet.x += bullet.vx * dt;
          bullet.y += bullet.vy * dt;
          bullet.node.style.transform = `translate(${bullet.x}px, ${bullet.y}px)`;
          if (Math.hypot(bullet.x - player.x, bullet.y - player.y) < PLAYER_HIT) {
            hurt(now);
            return now - rollAt < ROLL_MS;
          }
          return bullet.y < h + 20 && bullet.y > -20 && bullet.x > -20 && bullet.x < w + 20;
        });
        drops = keep(drops, drop => {
          drop.y += .1 * dt;
          drop.x += Math.sin(drop.y / 30) * .05 * dt;
          place(drop, '');
          if (Math.hypot(drop.x - player.x, drop.y - player.y) > 34) return drop.y < h + 30;
          collect(drop);
          return false;
        });
        show();
        progress.parentElement.classList.toggle('boss', Boolean(boss));
        progress.style.width = `${boss ? Math.max(0, boss.hp) / boss.full * 100 : Math.min(1, elapsed / LEVEL_MS) * 100}%`;

        if (clearedAt && now - clearedAt > 2500) {
          clearedAt = 0;
          if (level === LEVELS.length - 1) {
            resolve('won');
            return;
          }
          level += 1;
          levelStart = now;
          waveIn = 2400;
          enterLevel();
        }
        if (lives <= 0) {
          resolve('lost');
        } else {
          frame = requestAnimationFrame(step);
        }
      };
      frame = requestAnimationFrame(step);
    }), quit]);
    cancelAnimationFrame(frame);
    if (!outcome) return undefined;
    if (outcome === 'won') {
      score += lives * 2000;
      const title = prop(layer, '🏆', 90, w / 2, h * .4);
      title.classList.add('sky-title');
      particles(title, ['🎉', '✨', '🎊'], 20);
      sfx('win');
      await wait(1800);
      return score;
    }
    boom(player, 110, 0);
    player.node.hidden = true;
    sfx('lose');
    await wait(1200);
    return score;
  } finally {
    effects.dispose();
    cancelAnimationFrame(frame);
    retire(layer);
  }
}
