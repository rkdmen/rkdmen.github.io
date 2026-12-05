import { rand, choose } from '../engine.js';

// Who you can play as. `reach` is how close a hazard must get to hit; `glide` is how slowly the fighter follows your finger.
export const FIGHTERS = [
  { glyph: '🙋🏻‍♂️', hint: '⭐', size: 44, reach: 24, fireMs: 240, shotSize: 26, damage: 1, glide: 70 },
  { glyph: '🐂', hint: '💥', size: 54, reach: 30, fireMs: 400, shotSize: 44, damage: 2.5, glide: 130 },
  { glyph: '🐜', hint: '⚡', size: 26, reach: 13, fireMs: 140, shotSize: 18, damage: .7, glide: 70 },
  { glyph: '🏂', hint: '💨', size: 42, reach: 22, fireMs: 220, shotSize: 24, damage: 1, glide: 20 }
];

const LANES = 5;
const EDGE = 66;

// Each boss moves and attacks through the game's own helpers: `aimed`, `hazard`, `beam` and `fx`.
// `phase` is 0, 1 or 2 as his health drops; `timers` a-d count down in game time and are his to reset.
export const BOSSES = [
  {
    faces: ['😈', '👿', '👹'],
    hurt: ['😖', '😣', '🤬'],
    hp: 90,
    move({ boss, w, baseY }, phase) {
      boss.x = w / 2 + Math.sin(boss.clock / 1500) * (w / 2 - EDGE);
      boss.y = baseY + Math.sin(boss.clock / 420) * 16 * phase;
    },
    attack(game, phase) {
      const { boss, timers, w } = game;
      if (timers.a <= 0) {
        timers.a = 950 - phase * 200;
        game.aimed('🔥', 28, .34);
      }
      if (phase >= 1 && timers.b <= 0) {
        timers.b = 1500;
        game.hazard(choose(['🦇', '👻']), 32, { x: rand(30, w - 30), y: -30, vx: 0, vy: .2, shootable: true, homing: true, hp: 1 });
      }
      if (phase === 2 && timers.c <= 0) {
        timers.c = 170;
        boss.spin += .5;
        [0, Math.PI].forEach(arm => game.hazard('🔥', 20, {
          x: boss.x, y: boss.y, vx: Math.cos(boss.spin + arm) * .22, vy: Math.sin(boss.spin + arm) * .22
        }));
      }
    }
  },
  {
    faces: ['👽', '👽', '👾'],
    hurt: ['😵', '😵', '🫨'],
    hp: 110,
    // Blinks to a new spot instead of gliding.
    move(game, phase) {
      const { boss, timers, w, baseY } = game;
      if (timers.d <= 0) {
        timers.d = 2300 - phase * 500;
        game.fx(boss, ['✨', '💫'], 6);
        boss.x = rand(EDGE, w - EDGE);
      }
      boss.y = baseY + Math.sin(boss.clock / 500) * 14;
    },
    attack(game, phase) {
      const { timers, w, h } = game;
      if (timers.a <= 0) {
        timers.a = 1200 - phase * 250;
        game.aimed('☄️', 26, .3);
      }
      if (timers.b <= 0) {
        timers.b = 3000 - phase * 700;
        const fromLeft = Math.random() < .5;
        game.hazard('🛸', 40, {
          x: fromLeft ? -30 : w + 30, y: h * rand(.36, .5), vx: fromLeft ? .11 : -.11, vy: 0, shootable: true, hp: 3, beamIn: 700, high: true
        });
      }
    }
  },
  {
    faces: ['🤖', '🤖', '👾'],
    hurt: ['😵', '😵', '🤯'],
    hp: 130,
    move({ boss, w, baseY }) {
      boss.x = w / 2 + Math.sin(boss.clock / 2600) * (w / 2 - EDGE);
      boss.y = baseY;
    },
    // Lasers fill every lane but one or two; the warning shows where it is safe.
    attack(game, phase) {
      const { timers, w } = game;
      if (timers.a <= 0) {
        timers.a = 2800 - phase * 550;
        const first = Math.floor(rand(0, LANES));
        const second = phase === 0 ? (first + 1 + Math.floor(rand(0, LANES - 1))) % LANES : first;
        const lane = w / LANES;
        for (let i = 0; i < LANES; i++) {
          if (i !== first && i !== second) game.beam((i + .5) * lane, lane - 8, 100, 950 - phase * 150);
        }
      }
      if (timers.b <= 0) {
        timers.b = 800 - phase * 170;
        game.hazard(choose(['🔩', '⚙️']), 24, { x: rand(20, w - 20), y: -20, vx: 0, vy: .3 });
      }
    }
  }
];
