import { reducedMotion, rand, choose, particles } from '../engine.js';
import { createBossView } from './boss3d.js';
import { MODES, wants3d, toggle, isOn } from './modes.js';
import { gameControls, switchButton } from './controls.js';
import { wait, stage, prop, element, retire } from './stage.js';
import { FIGHTER, BOSSES } from './bossRoster.js';
import { sfx, wakeSound, isMuted, toggleMute } from './sound.js';
import { jumpScare } from './scare.js';

const BOSS_SIZE = 110;
const LIVES = 3;
const CONTROL_STRIP = 96;
const BEST_KEY = 'boss-best';
const STUN_MS = 900;
const RAPID_PACE = .42;
const SHOT_SPEED = 1.1;
const ULTIMATE_HITS = 24;
const BUFF_MS = 6000;
const SLOW_MS = 3000;
const SLOW_PACE = .35;
const CORK_MS = 5000;
const COMBO_STEP = 8;
const WINCE_EVERY = 4;
const HURT_MS = 200;
const MAX_MULTIPLIER = 4;
const BEAM_LIVE_MS = 450;
const SLAM_WARN_MS = 900;
const SLAM_DROP_MS = 200;
const SLAM_RISE_MS = 500;
const SLAM_REACH = 62;
const SLAM_EVERY_MS = 8000;
const LOOP_HEALTH = .4;
const LOOP_TEMPO = .2;
const WARN_MS = 380;
const HEARTBEAT_MS = 650;
const EFFECTS = ['stun', 'rapid', 'shield', 'triple', 'magnet', 'slow'];

const BUFFS = {
  '☕': game => { game.player.rapid = BUFF_MS; },
  '🍫': game => { game.player.shield = BUFF_MS; },
  '🪙': game => { game.player.triple = BUFF_MS; },
  '🧲': game => { game.player.magnet = BUFF_MS; },
  '🌙': game => { game.player.slow = SLOW_MS; },
  '❤️': game => { game.player.lives = Math.min(LIVES, game.player.lives + 1); },
  '🐜': game => { game.sidekick = true; },
  '🍾': game => {
    game.spawn(game.corks, '🍾', 28, { x: game.player.x, y: game.player.y - 30, vx: rand(-.5, .5), vy: -.6, left: CORK_MS, cool: 0 });
  }
};
const BUFF_GLYPHS = Object.keys(BUFFS);
const ENDINGS = [{ glyph: '🏁', hint: '🎆', finish: true }, { glyph: '🔁', hint: '🔥' }];

// Third of the fight the boss is in: 0 while healthy, 2 when nearly beaten.
const phaseOf = (hp, full) => Math.min(2, Math.floor((1 - hp / full) * 3));
const near = (a, b, reach) => Math.hypot(a.x - b.x, a.y - b.y) < reach;
const multiplierOf = combo => Math.min(MAX_MULTIPLIER, 1 + Math.floor(combo / COMBO_STEP));
const place = ({ node, x, y }, extra) => { node.style.transform = `translate(${x}px, ${y}px) ${extra}`; };

function prune(list, keep) {
  return list.filter(item => {
    if (keep(item)) return true;
    item.node.remove();
    return false;
  });
}

function meter(layer, name) {
  return element(element(layer, 'div', `boss-meter ${name}`, ''), 'i', '', '');
}

// Resolves with the tapped option, or undefined when the fight is quit first.
function pick(game, options) {
  return new Promise(resolve => {
    const menu = element(game.layer, 'div', 'boss-pick', '');
    const done = option => {
      menu.remove();
      game.cancel = () => {};
      resolve(option);
    };
    options.forEach(option => {
      const choice = element(menu, 'button', '', option.glyph);
      element(choice, 'small', '', option.hint);
      choice.addEventListener('click', () => {
        wakeSound();
        done(option);
      });
    });
    game.cancel = () => done(undefined);
  });
}

function clearField(game) {
  game.pending = [];
  ['shots', 'hazards', 'drops', 'beams', 'corks'].forEach(name => {
    game[name].forEach(({ node }) => node.remove());
    game[name] = [];
  });
  game.shadow.hidden = true;
  game.boss.slam = null;
}

// The boss shakes over a shadow, drops on it, and climbs back.
function slam(game, dt) {
  const { boss, player, baseY, shadow } = game;
  const move = boss.slam;
  const floor = player.y - 30;
  move.left -= dt;
  shadow.hidden = move.stage === 'rise';
  shadow.style.transform = `translate(${move.x}px, ${player.y + 20}px)`;
  if (move.stage === 'warn') {
    boss.x += (move.x - boss.x) * .1;
    boss.y = baseY + rand(-4, 4);
    if (move.left <= 0) boss.slam = { ...move, stage: 'drop', left: SLAM_DROP_MS };
  } else if (move.stage === 'drop') {
    boss.x = move.x;
    boss.y = baseY + (floor - baseY) * (1 - Math.max(0, move.left) / SLAM_DROP_MS);
    if (move.left <= 0) {
      boss.slam = { ...move, stage: 'rise', left: SLAM_RISE_MS };
      game.shake = 400;
      sfx('slam');
      game.fx(boss, ['💥', '💨'], 10);
      if (Math.abs(player.x - move.x) < SLAM_REACH) game.hurt();
    }
  } else {
    boss.y = baseY + (floor - baseY) * Math.max(0, move.left) / SLAM_RISE_MS;
    if (move.left <= 0) {
      boss.slam = null;
      game.timers.slam = SLAM_EVERY_MS;
    }
  }
}

// One boss from full health to zero. Resolves with 'beaten', 'lost' or 'quit'.
function fightBoss(game, foe, fullHp, tempo) {
  const { w, h, layer, player, boss, fighter, timers, clock } = game;
  boss.hp = fullHp;
  boss.slam = null;
  Object.assign(timers, { a: 900, b: 1800, c: 0, d: 1500, slam: SLAM_EVERY_MS });
  let shown = multiplierOf(game.combo);
  let reached = 0;

  return new Promise(resolve => {
    let last = performance.now();
    const step = now => {
      const dt = Math.min(now - last, 33);
      last = now;
      const foeDt = dt * tempo * (player.slow ? SLOW_PACE : 1);
      const phase = phaseOf(boss.hp, fullHp);
      Object.keys(timers).forEach(key => { timers[key] -= foeDt; });
      Object.keys(clock).forEach(key => { clock[key] -= dt; });
      EFFECTS.forEach(key => { player[key] = Math.max(0, player[key] - dt); });
      boss.hurt = Math.max(0, boss.hurt - dt);
      boss.wince = Math.max(0, boss.wince - dt);
      game.shake = Math.max(0, game.shake - dt);
      if ((player.lives === 1 || phase === 2) && clock.beat <= 0) {
        clock.beat = HEARTBEAT_MS;
        sfx('heartbeat');
        game.vignette.animate([{ opacity: .3 }, { opacity: player.lives === 1 ? 1 : .6 }, { opacity: .3 }], { duration: 300, fill: 'forwards' });
      }
      boss.clock += foeDt * (1 + phase * .45);
      // Each new phase clears the field and announces itself before the harder attacks start.
      if (phase > reached) {
        reached = phase;
        game.hazards.forEach(({ node }) => node.remove());
        game.hazards = [];
        game.shake = 600;
        timers.a = 900;
        sfx('scream');
        game.blackout();
        jumpScare(layer, boss.node.textContent);
      }
      game.pending = game.pending.filter(shot => {
        shot.left -= foeDt;
        if (shot.left > 0) return true;
        shot.fire();
        return false;
      });
      boss.charging = game.pending.length > 0;

      if (boss.slam) {
        slam(game, foeDt);
      } else {
        foe.move(game, phase);
        foe.attack(game, phase);
        if (timers.slam <= 0) boss.slam = { stage: 'warn', left: SLAM_WARN_MS, x: player.x };
      }
      player.x += (Math.min(Math.max(player.aim, 22), w - 22) - player.x) * Math.min(1, dt / fighter.glide);
      game.side.x += (player.x - 38 - game.side.x) * Math.min(1, dt / 120);

      if (!player.stun && clock.fire <= 0) {
        clock.fire = fighter.fireMs * (player.rapid ? RAPID_PACE : 1);
        const spread = player.triple ? [-.16, 0, .16] : [0];
        spread.forEach(vx => game.shoot(player.x, player.y - 24, vx, fighter.shotSize, fighter.damage));
        sfx('shoot');
      }
      if (game.sidekick && clock.side <= 0) {
        clock.side = 480;
        game.shoot(game.side.x, player.y - 14, 0, 16, .5);
      }
      if (player.charge >= ULTIMATE_HITS) {
        player.charge = 0;
        game.shake = 500;
        sfx('power');
        for (let i = 0; i < 16; i++) {
          game.shoot(rand(20, w - 20), h + rand(20, 260), 0, 40, 1);
        }
      }
      if (clock.buff <= 0) {
        clock.buff = 4600;
        game.drop(rand(40, w - 40), -30);
      }

      game.shots.forEach(shot => {
        shot.x += shot.vx * dt;
        shot.y += shot.vy * dt;
      });
      game.hazards.forEach(hazard => {
        if (hazard.homing) hazard.vx += Math.sign(player.x - hazard.x) * .0006 * foeDt;
        hazard.x += hazard.vx * foeDt;
        hazard.y += hazard.vy * foeDt;
        if (hazard.beamIn === undefined) return;
        hazard.beamIn -= foeDt;
        if (hazard.beamIn <= 0) {
          hazard.beamIn = 1500;
          game.beam(hazard.x, 52, hazard.y + 14, 650);
        }
      });
      game.drops.forEach(item => {
        const pull = player.magnet ? Math.atan2(player.y - item.y, player.x - item.x) : Math.PI / 2;
        const speed = player.magnet ? .5 : .18;
        item.x += Math.cos(pull) * speed * dt;
        item.y += Math.sin(pull) * speed * dt;
      });

      game.shots = prune(game.shots, shot => {
        if (shot.y < -40) return false;
        const target = game.hazards.find(hazard => hazard.shootable && hazard.hp > 0 && near(shot, hazard, 30));
        if (target) {
          target.hp -= shot.damage;
          if (target.hp <= 0) {
            game.score += 50 * multiplierOf(game.combo);
            sfx('pop');
            game.fx(target, ['💨', '✨'], 5);
            if (Math.random() < .35) game.drop(target.x, target.y);
          }
          return false;
        }
        if (!near(shot, boss, BOSS_SIZE * .5 + shot.size * .25)) return true;
        game.damage(shot.damage);
        game.fx(shot, ['💥', '✨', '💢'], 5);
        return false;
      });
      game.corks = prune(game.corks, cork => {
        cork.left -= dt;
        cork.cool -= dt;
        cork.x += cork.vx * dt;
        cork.y += cork.vy * dt;
        if (cork.x < 14 || cork.x > w - 14) cork.vx = -cork.vx;
        if (cork.y < 100 || cork.y > player.y) cork.vy = -cork.vy;
        cork.x = Math.min(Math.max(cork.x, 14), w - 14);
        cork.y = Math.min(Math.max(cork.y, 100), player.y);
        if (cork.cool <= 0 && near(cork, boss, BOSS_SIZE * .5)) {
          cork.cool = 250;
          game.damage(2);
        }
        game.hazards.filter(hazard => near(cork, hazard, 28)).forEach(hazard => {
          Object.assign(hazard, { shootable: true, hp: 0 });
        });
        return cork.left > 0;
      });
      game.hazards = prune(game.hazards, hazard => {
        const gone = hazard.y > h + 40 || hazard.y < -60 || hazard.x < -60 || hazard.x > w + 60;
        if (gone || (hazard.shootable && hazard.hp <= 0)) return false;
        if (hazard.high || !near(hazard, player, fighter.reach + 4)) return true;
        if (player.shield) game.fx(hazard, ['🫧'], 4);
        game.hurt();
        return false;
      });
      game.beams = prune(game.beams, beam => {
        beam.left -= foeDt;
        const live = beam.left <= 0;
        beam.node.classList.toggle('live', live);
        if (live && !beam.fired) {
          beam.fired = true;
          sfx('beam');
        }
        if (live && Math.abs(player.x - beam.x) < beam.width / 2 + fighter.reach * .4) game.hurt();
        return beam.left > -BEAM_LIVE_MS;
      });
      game.drops = prune(game.drops, item => {
        if (item.y > h + 40) return false;
        if (!near(item, player, 36)) return true;
        BUFFS[item.glyph](game);
        sfx('power');
        game.fx(player, [item.glyph, '✨'], 6);
        return false;
      });

      const face = boss.hp < fullHp * .12 ? '😭' : foe.faces[phase];
      boss.node.textContent = boss.wince ? foe.hurt[phase] : face;
      const punch = boss.hurt / HURT_MS;
      place({ node: boss.node, x: boss.x, y: boss.y - punch * 10 }, `scale(${1 + punch * .14}) rotate(${Math.sin(boss.clock / 300) * 6 + punch * rand(-10, 10)}deg)`);
      boss.node.classList.toggle('struck', boss.hurt > 0);
      boss.node.classList.toggle('charging', boss.charging && !boss.hurt);
      game.health.classList.toggle('struck', boss.hurt > 0);
      player.node.textContent = player.stun ? '😵‍💫' : fighter.glyph;
      player.node.classList.toggle('shielded', player.shield > 0);
      place(player, player.stun ? `rotate(${now % 360}deg)` : '');
      game.side.node.hidden = !game.sidekick;
      place({ node: game.side.node, x: game.side.x, y: player.y + 8 }, '');
      [...game.shots, ...game.hazards, ...game.corks].forEach(item => place(item, item.shootable ? '' : `rotate(${item.y * 2}deg)`));
      game.drops.forEach(item => place(item, ''));
      game.knob.style.transform = `translateX(${player.x}px)`;
      game.hearts.textContent = '❤️'.repeat(player.lives) + '🖤'.repeat(LIVES - player.lives);
      const multiplier = multiplierOf(game.combo);
      game.tally.textContent = multiplier > 1 ? `${game.score} ×${multiplier}` : `${game.score}`;
      if (multiplier > shown) {
        sfx('combo');
        game.tally.animate([{ scale: 1 }, { scale: 1.7 }, { scale: 1 }], { duration: 350 });
      }
      shown = multiplier;
      game.health.style.width = `${Math.max(0, boss.hp) / fullHp * 100}%`;
      game.charge.style.width = `${player.charge / ULTIMATE_HITS * 100}%`;
      layer.classList.toggle('shaking', game.shake > 0 || phase === 2);
      layer.classList.toggle('rage', phase === 2);
      layer.classList.toggle('slowed', player.slow > 0);

      const result = (game.quit && 'quit') || (player.lives <= 0 && 'lost') || (boss.hp <= 0 && 'beaten');
      if (result) {
        resolve(result);
      } else {
        game.frame = requestAnimationFrame(step);
      }
    };
    game.frame = requestAnimationFrame(step);
  });
}

export const BOSS_SCORE = { id: 'boss', best: () => Number(localStorage.getItem(BEST_KEY)) || 0, format: score => `${score}` };

// The devil leaves his slot and has to be shot down with the page's own emojis, followed by two more bosses.
// Slide along the bottom strip to move; firing is automatic. Resolves with the outcome ('won', 'lost' or 'quit')
// and the score.
export async function bossFight(devil, ammo) {
  if (reducedMotion.matches || document.hidden) return { outcome: 'quit', score: 0 };
  const w = innerWidth;
  const h = innerHeight;
  const slot = devil.getBoundingClientRect();
  const home = { x: slot.left + slot.width / 2, y: slot.top + slot.height / 2 };
  const layer = stage();
  layer.classList.add('fairway', 'boss-arena');
  const best = Number(localStorage.getItem(BEST_KEY)) || 0;
  const game = {
    w,
    h,
    layer,
    ammo,
    fighter: FIGHTER,
    baseY: h * .24,
    health: meter(layer, 'boss-health'),
    charge: meter(layer, 'boss-charge'),
    knob: element(element(layer, 'div', 'boss-slider', ''), 'i', '', ''),
    shadow: element(layer, 'i', 'boss-shadow', ''),
    vignette: element(layer, 'i', 'vignette', ''),
    hearts: prop(layer, '', 16, 52, 58),
    tally: prop(layer, `🏆 ${best}`, 16, w / 2, 58),
    lineup: prop(layer, '', 14, w / 2, 84),
    boss: { node: prop(layer, '', BOSS_SIZE, 0, 0), x: w / 2, y: h * .24, hp: 1, hurt: 0, wince: 0, charging: false, gloating: false, clock: 0, spin: 0, slam: null },
    player: { node: prop(layer, '', 44, 0, 0), x: w / 2, y: h - CONTROL_STRIP - 44, aim: w / 2, charge: 0, lives: LIVES },
    side: { node: prop(layer, '🐜', 22, 0, 0), x: w / 2 },
    timers: {},
    clock: { fire: 0, side: 0, buff: 3000, beat: 0 },
    shots: [],
    pending: [],
    hazards: [],
    drops: [],
    beams: [],
    corks: [],
    sidekick: false,
    score: 0,
    combo: 0,
    shake: 0,
    round: 0,
    frame: 0,
    quit: false,
    pixels: isOn(MODES[0]),
    enteredAt: 0,
    view: undefined,
    cancel: () => {}
  };
  const { boss, player } = game;
  EFFECTS.forEach(key => { player[key] = 0; });
  game.shadow.hidden = true;
  game.side.node.hidden = true;
  [game.hearts, game.tally, game.lineup].forEach(node => node.classList.add('hud'));

  game.spawn = (list, text, size, body) => {
    const item = { node: prop(layer, text, size, 0, 0), ...body };
    list.push(item);
    return item;
  };
  game.shoot = (x, y, vx, size, damage) => {
    game.round += 1;
    game.spawn(game.shots, ammo[game.round % ammo.length], size, { x, y, vx, vy: -SHOT_SPEED, size, damage });
  };
  game.hazard = (text, size, body) => game.spawn(game.hazards, text, size, body);
  // The boss glows first; the shot locks onto where you stood when the glow began.
  game.aimed = (text, size, speed) => {
    const angle = Math.atan2(player.y - boss.y, player.x - boss.x);
    game.pending.push({
      left: WARN_MS,
      fire: () => game.hazard(text, size, { x: boss.x, y: boss.y + 40, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed })
    });
  };
  game.beam = (x, width, top, warnMs) => {
    const node = element(layer, 'i', 'boss-beam', '');
    Object.assign(node.style, { left: `${x - width / 2}px`, width: `${width}px`, top: `${top}px`, height: `${player.y + 30 - top}px` });
    game.beams.push({ node, x, width, top, left: warnMs, fired: false });
  };
  game.fx = (item, glyphs, count) => {
    if (game.view) {
      game.view.burst(item, glyphs, count);
    } else {
      particles(item.node, glyphs, count);
    }
  };
  game.drop = (x, y) => {
    const glyph = choose(BUFF_GLYPHS);
    game.spawn(game.drops, glyph, 30, { x, y, glyph });
  };
  game.damage = amount => {
    boss.hp -= amount;
    boss.hurt = HURT_MS;
    game.shake = Math.max(game.shake, 90);
    game.combo += 1;
    if (game.combo % WINCE_EVERY === 0) boss.wince = 350;
    player.charge += 1;
    game.score += Math.round(10 * amount * multiplierOf(game.combo));
    sfx('hit');
  };
  game.hurt = () => {
    if (player.shield || player.stun) return;
    player.stun = STUN_MS;
    player.lives -= 1;
    player.charge = 0;
    game.combo = 0;
    game.sidekick = false;
    game.shake = 350;
    sfx('hurt');
    game.fx(player, ['💫', '⭐'], 6);
  };
  game.blackout = () => {
    layer.classList.add('blackout');
    setTimeout(() => layer.classList.remove('blackout'), 450);
  };

  const steer = event => { player.aim = event.clientX; };
  layer.addEventListener('pointerdown', steer);
  // Browsers only start audio from a tap.
  layer.addEventListener('pointerdown', wakeSound, { once: true });
  layer.addEventListener('pointermove', steer);
  const [SIXTEEN_BIT, THREE_D] = MODES;
  // Swaps the 3D view in or out, or redraws it, when a switch changes mid-fight.
  const rebuildView = async () => {
    game.view?.dispose();
    game.view = undefined;
    if (!wants3d()) return;
    const view = await createBossView(game);
    if (game.quit || !layer.isConnected) {
      view?.dispose();
    } else {
      game.view = view;
    }
  };
  const { row, quit } = gameControls(layer, extras => {
    switchButton(extras, '🧊', () => isOn(THREE_D), () => {
      toggle(THREE_D);
      rebuildView();
    });
    const mute = element(extras, 'button', '', isMuted() ? '🔇' : '🔊');
    mute.addEventListener('click', () => {
      toggleMute();
      wakeSound();
      mute.textContent = isMuted() ? '🔇' : '🔊';
    });
  });
  row.querySelector('[aria-pressed]').addEventListener('click', () => {
    if (isOn(SIXTEEN_BIT) !== game.pixels) rebuildView();
    game.pixels = isOn(SIXTEEN_BIT);
  });
  quit.then(() => {
    game.quit = true;
    game.cancel();
  });

  const bossAt = (x, y, extra) => `translate(${x}px, ${y}px) ${extra}`;
  const enter = async (foe, from) => {
    boss.node.textContent = foe.faces[0];
    Object.assign(boss, { x: w / 2, y: game.baseY, clock: 0, hurt: 0 });
    game.enteredAt = performance.now();
    sfx('enter');
    const intro = await boss.node.animate([
      { transform: bossAt(from.x, from.y, 'scale(.2)') },
      { transform: bossAt(boss.x, boss.y, 'scale(1.25) rotate(-12deg)'), offset: .55 },
      { transform: bossAt(boss.x, boss.y, 'scale(.9) rotate(10deg)'), offset: .7 },
      { transform: bossAt(boss.x, boss.y, 'scale(1.2) rotate(-8deg)'), offset: .85 },
      { transform: bossAt(boss.x, boss.y, 'scale(1)') }
    ], { duration: 1500, easing: 'ease-out', fill: 'both' }).finished;
    intro.cancel();
    place(boss, '');
  };
  const explode = async () => {
    layer.classList.add('shaking');
    boss.node.textContent = '😵‍💫';
    sfx('beaten');
    for (let i = 0; i < 6; i++) {
      game.fx(boss, ['💥', '🔥', '✨', '⭐'], 10);
      await wait(180);
    }
    layer.classList.remove('shaking');
  };

  devil.style.visibility = 'hidden';
  let cleared = false;
  let result = 'quit';
  try {
    game.view = wants3d() ? await createBossView(game) : undefined;
    let beaten = 0;
    while (!game.quit) {
      const foe = BOSSES[beaten % BOSSES.length];
      const lap = Math.floor(beaten / BOSSES.length);
      const stageNo = beaten % BOSSES.length;
      game.lineup.textContent = BOSSES.map((each, i) => (i < stageNo ? '✅' : each.faces[0])).join(' ') + (lap ? ` 🔁${lap}` : '');
      player.node.textContent = game.fighter.glyph;
      player.node.style.fontSize = `${game.fighter.size}px`;
      place(player, '');
      await enter(foe, beaten ? { x: w / 2, y: -140 } : home);
      result = await fightBoss(game, foe, foe.hp * (1 + lap * LOOP_HEALTH), 1 + lap * LOOP_TEMPO);
      clearField(game);
      layer.classList.remove('rage', 'shaking', 'slowed');
      if (result !== 'beaten') break;
      game.score += 500 * (beaten + 1);
      await explode();
      beaten += 1;
      player.lives = Math.min(LIVES, player.lives + 1);
      if (beaten % BOSSES.length === 0) {
        cleared = true;
        boss.node.textContent = '😇';
        sfx('win');
        const ending = await pick(game, ENDINGS);
        if (!ending || ending.finish) break;
      }
    }

    localStorage.setItem(BEST_KEY, String(Math.max(best, game.score)));
    if (cleared) {
      devil.textContent = '😇';
      boss.node.textContent = '😇';
      await boss.node.animate([
        { transform: bossAt(boss.x, boss.y, 'scale(1)') },
        { transform: bossAt(boss.x, boss.y - 30, 'scale(1.2)'), offset: .4 },
        { transform: bossAt(home.x, home.y, 'scale(.2)') }
      ], { duration: 1300, easing: 'ease-in-out', fill: 'forwards' }).finished;
      return { outcome: 'won', score: game.score };
    }
    if (result === 'lost') {
      player.node.textContent = '💀';
      boss.gloating = true;
      sfx('scream');
      layer.classList.add('blackout');
      boss.node.hidden = true;
      await jumpScare(layer, boss.node.textContent);
      await wait(600);
      return { outcome: 'lost', score: game.score };
    }
    return { outcome: 'quit', score: game.score };
  } finally {
    cancelAnimationFrame(game.frame);
    game.view?.dispose();
    devil.style.visibility = '';
    retire(layer);
  }
}
