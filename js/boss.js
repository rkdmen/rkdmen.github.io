import { reducedMotion, rand, choose, particles } from './engine.js';
import { stage, prop } from './eggs.js';

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

const BOSS_HP = 90;
const BOSS_SIZE = 110;
const HIT_HEAL = 4;
const STUN_MS = 900;
const FIRE_MS = 240;
const RAPID_FIRE_MS = 100;
const SHOT_SPEED = 1.1;
const ULTIMATE_HITS = 24;
const BUFF_MS = 6000;
const BUFFS = ['☕', '🍫', '🪙'];
const MINIONS = ['🦇', '👻'];
const PHASE_FACES = ['😈', '👿', '👹'];
const HURT_FACES = ['😖', '😣', '🤬'];

// Third of the fight the boss is in: 0 while healthy, 2 when nearly beaten.
const phaseOf = hp => Math.min(2, Math.floor((1 - hp / BOSS_HP) * 3));

function meter(layer, name) {
  const bar = document.createElement('div');
  bar.className = `boss-meter ${name}`;
  const fill = document.createElement('i');
  bar.append(fill);
  layer.append(bar);
  return fill;
}

// The devil leaves his slot and has to be shot down with the page's own emojis.
// Drag to move; firing is automatic. Getting hit stuns you and heals him, so it ends only when he is beaten.
export async function bossFight(devil, ammo) {
  if (reducedMotion.matches || document.hidden) return;
  const w = innerWidth;
  const h = innerHeight;
  const home = devil.getBoundingClientRect();
  const layer = stage();
  layer.classList.add('fairway', 'boss-arena');
  const health = meter(layer, 'boss-health');
  const charge = meter(layer, 'boss-charge');
  const bossNode = prop(layer, '😈', BOSS_SIZE, 0, 0);
  const playerNode = prop(layer, '🙋🏻‍♂️', 44, 0, 0);
  const boss = { node: bossNode, x: w / 2, y: h * .22, hp: BOSS_HP, hurt: 0, clock: 0, spin: 0 };
  const player = { node: playerNode, x: w / 2, y: h - 70, aim: w / 2, stun: 0, rapid: 0, shield: 0, triple: 0, charge: 0 };
  const timers = { fire: 0, attack: 0, minion: 0, spiral: 0, buff: 3000 };
  let shots = [];
  let hazards = [];
  let drops = [];
  let frame = 0;
  let shake = 0;
  let round = 0;

  const spawn = (list, text, size, body) => {
    const item = { node: prop(layer, text, size, 0, 0), ...body };
    list.push(item);
    return item;
  };
  const place = ({ node, x, y }, extra) => { node.style.transform = `translate(${x}px, ${y}px) ${extra}`; };
  const near = (a, b, reach) => Math.hypot(a.x - b.x, a.y - b.y) < reach;
  const drop = (list, keep) => list.filter(item => {
    if (keep(item)) return true;
    item.node.remove();
    return false;
  });
  const shoot = (vx, size) => {
    round += 1;
    spawn(shots, ammo[round % ammo.length], size, { x: player.x, y: player.y - 24, vx, vy: -SHOT_SPEED });
  };
  const steer = event => { player.aim = event.clientX; };
  layer.addEventListener('pointerdown', steer);
  layer.addEventListener('pointermove', steer);

  devil.style.visibility = 'hidden';
  try {
    place(player, '');
    await bossNode.animate([
      { transform: `translate(${home.left + home.width / 2}px, ${home.top + home.height / 2}px) scale(.2)` },
      { transform: `translate(${boss.x}px, ${boss.y}px) scale(1.25) rotate(-12deg)`, offset: .55 },
      { transform: `translate(${boss.x}px, ${boss.y}px) scale(.9) rotate(10deg)`, offset: .7 },
      { transform: `translate(${boss.x}px, ${boss.y}px) scale(1.2) rotate(-8deg)`, offset: .85 },
      { transform: `translate(${boss.x}px, ${boss.y}px) scale(1)` }
    ], { duration: 1500, easing: 'ease-out', fill: 'both' }).finished.then(intro => intro.cancel());

    await new Promise(resolve => {
      let last = performance.now();
      const step = now => {
        const dt = Math.min(now - last, 33);
        last = now;
        const phase = phaseOf(boss.hp);
        Object.keys(timers).forEach(key => { timers[key] -= dt; });
        ['stun', 'rapid', 'shield', 'triple'].forEach(key => { player[key] = Math.max(0, player[key] - dt); });
        boss.hurt = Math.max(0, boss.hurt - dt);
        shake = Math.max(0, shake - dt);
        boss.clock += dt * (1 + phase * .45);
        boss.x = w / 2 + Math.sin(boss.clock / 1500) * (w / 2 - BOSS_SIZE * .6);
        boss.y = h * .22 + Math.sin(boss.clock / 420) * 16 * phase;
        player.x += (Math.min(Math.max(player.aim, 22), w - 22) - player.x) * Math.min(1, dt / 70);

        if (!player.stun && timers.fire <= 0) {
          timers.fire = player.rapid ? RAPID_FIRE_MS : FIRE_MS;
          const spread = player.triple ? [-.16, 0, .16] : [0];
          spread.forEach(vx => shoot(vx, 26));
        }
        if (player.charge >= ULTIMATE_HITS) {
          player.charge = 0;
          shake = 500;
          for (let i = 0; i < 16; i++) {
            round += 1;
            spawn(shots, ammo[round % ammo.length], 40, { x: rand(20, w - 20), y: h + rand(20, 260), vx: 0, vy: -SHOT_SPEED * 1.3 });
          }
        }
        if (timers.attack <= 0) {
          timers.attack = 950 - phase * 200;
          const angle = Math.atan2(player.y - boss.y, player.x - boss.x);
          spawn(hazards, '🔥', 28, { x: boss.x, y: boss.y + 40, vx: Math.cos(angle) * .34, vy: Math.sin(angle) * .34 });
        }
        if (phase >= 1 && timers.minion <= 0) {
          timers.minion = 1500;
          spawn(hazards, choose(MINIONS), 32, { x: rand(30, w - 30), y: -30, vx: 0, vy: .2, minion: true });
        }
        if (phase === 2 && timers.spiral <= 0) {
          timers.spiral = 170;
          boss.spin += .5;
          [0, Math.PI].forEach(arm => spawn(hazards, '🔥', 20, {
            x: boss.x, y: boss.y, vx: Math.cos(boss.spin + arm) * .22, vy: Math.sin(boss.spin + arm) * .22
          }));
        }
        if (timers.buff <= 0) {
          timers.buff = 5200;
          spawn(drops, choose(BUFFS), 30, { x: rand(40, w - 40), y: -30, vx: 0, vy: .18 });
        }

        [...shots, ...hazards, ...drops].forEach(item => {
          if (item.minion) item.vx += Math.sign(player.x - item.x) * .0006 * dt;
          item.x += item.vx * dt;
          item.y += item.vy * dt;
        });

        shots = drop(shots, shot => {
          if (shot.y < -40) return false;
          const target = hazards.find(hazard => hazard.minion && !hazard.dead && near(shot, hazard, 28));
          if (target) {
            target.dead = true;
            particles(target.node, ['💨', '✨'], 5);
            if (Math.random() < .35) spawn(drops, choose(BUFFS), 30, { x: target.x, y: target.y, vx: 0, vy: .18 });
            return false;
          }
          if (!near(shot, boss, BOSS_SIZE * .5)) return true;
          boss.hp -= 1;
          boss.hurt = 220;
          player.charge += 1;
          particles(shot.node, ['💥', '✨'], 3);
          return false;
        });
        hazards = drop(hazards, hazard => {
          if (hazard.dead || hazard.y > h + 40 || hazard.y < -60 || hazard.x < -60 || hazard.x > w + 60) return false;
          if (!near(hazard, player, 26)) return true;
          if (player.shield) {
            particles(hazard.node, ['🫧'], 4);
          } else if (!player.stun) {
            player.stun = STUN_MS;
            player.charge = 0;
            boss.hp = Math.min(BOSS_HP, boss.hp + HIT_HEAL);
            shake = 350;
            particles(playerNode, ['💫', '⭐'], 6);
          }
          return false;
        });
        drops = drop(drops, buff => {
          if (buff.y > h + 40) return false;
          if (!near(buff, player, 36)) return true;
          const kind = { '☕': 'rapid', '🍫': 'shield', '🪙': 'triple' }[buff.node.textContent];
          player[kind] = BUFF_MS;
          particles(playerNode, [buff.node.textContent, '✨'], 6);
          return false;
        });

        const face = boss.hp < BOSS_HP * .12 ? '😭' : PHASE_FACES[phase];
        bossNode.textContent = boss.hurt ? HURT_FACES[phase] : face;
        place(boss, `scale(${1 + boss.hurt / 1500}) rotate(${Math.sin(boss.clock / 300) * 6}deg)`);
        playerNode.textContent = player.stun ? '😵‍💫' : '🙋🏻‍♂️';
        playerNode.classList.toggle('shielded', player.shield > 0);
        place(player, player.stun ? `rotate(${now % 360}deg)` : '');
        [...shots, ...hazards, ...drops].forEach(item => place(item, item.minion ? '' : `rotate(${item.y * 2}deg)`));
        health.style.width = `${Math.max(0, boss.hp) / BOSS_HP * 100}%`;
        charge.style.width = `${player.charge / ULTIMATE_HITS * 100}%`;
        layer.classList.toggle('shaking', shake > 0 || phase === 2);
        layer.classList.toggle('rage', phase === 2);

        if (boss.hp <= 0) {
          resolve();
        } else {
          frame = requestAnimationFrame(step);
        }
      };
      frame = requestAnimationFrame(step);
    });

    [...shots, ...hazards, ...drops].forEach(({ node }) => node.remove());
    layer.classList.remove('rage');
    layer.classList.add('shaking');
    bossNode.textContent = '😵‍💫';
    for (let i = 0; i < 6; i++) {
      particles(bossNode, ['💥', '🔥', '✨', '⭐'], 10);
      await wait(180);
    }
    layer.classList.remove('shaking');
    bossNode.textContent = '😇';
    devil.textContent = '😇';
    await bossNode.animate([
      { transform: `translate(${boss.x}px, ${boss.y}px) scale(1)` },
      { transform: `translate(${boss.x}px, ${boss.y - 30}px) scale(1.2)`, offset: .4 },
      { transform: `translate(${home.left + home.width / 2}px, ${home.top + home.height / 2}px) scale(.2)` }
    ], { duration: 1300, easing: 'ease-in-out', fill: 'forwards' }).finished;
  } finally {
    cancelAnimationFrame(frame);
    devil.style.visibility = '';
    layer.remove();
  }
}
