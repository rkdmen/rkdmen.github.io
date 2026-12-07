import { reducedMotion, rand, choose, particles } from '../../engine.js';
import { wait, stage, prop, element, retire } from '../stage.js';
import { gameControls } from '../controls.js';
import { bestOf } from '../scores.js';
import { gameEffects } from '../fx3d.js';

const GOOD = ['🍣', '🍤', '🍙', '🥟', '🍥', '🍱'];
const BAD = ['🐡', '🌶️'];
const LIVES = 3;
const HUNGER_MS = 8000;
const BITE_FILL = .16;
const GOLD_DISHES = 5;
const GOLD_CHANCE = .05;
const BELT_SPEED = [.12, .34];
const SPAWN_MS = [850, 380];
const BAD_CHANCE = [.15, .38];
const RUSH_AFTER = 80;
const DISH_PX = 6;
const PLATE_SIZE = 50;
const FACE_MS = 600;

export const SUSHI_SCORE = { id: 'sushi-eat', best: () => bestOf('sushi-eat'), format: dishes => `${dishes} 🍽️` };

const rushOf = (pair, dishes) => pair[0] + (pair[1] - pair[0]) * Math.min(1, dishes / RUSH_AFTER);

// Sushi eating contest. Resolves with the dishes eaten.
export async function sushiBelt() {
  if (reducedMotion.matches || document.hidden) return undefined;
  const w = innerWidth;
  const h = innerHeight;
  const beltY = h * .64;
  const layer = stage();
  layer.classList.add('fairway', 'sushi-bar');
  layer.style.setProperty('--belt', `${beltY + 16}px`);
  element(layer, 'div', 'belt', '').style.top = `${beltY - 17}px`;
  [.2, .5, .8].forEach((x, i) => {
    prop(layer, '🏮', 40, w * x, 64).animate([{ rotate: '-7deg' }, { rotate: '7deg' }],
      { duration: 1600, delay: -i * 500, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
  });
  const eater = prop(layer, '😋', 96, w * .42, beltY - 130);
  const tower = element(layer, 'div', 'dish-tower', '');
  Object.assign(tower.style, { left: `${w * .8 - 28}px`, bottom: `${h - beltY + 17}px` });
  const hud = prop(layer, '', 16, w / 2, 26);
  hud.classList.add('hud');
  const stomach = element(layer, 'div', 'stomach', '');
  const fill = element(stomach, 'i', '', '');
  const { quit } = gameControls(layer, () => {});
  const effects = gameEffects(layer, w, h);
  const mouth = { x: w * .42, y: beltY - 130 };

  let plates = [];
  let dishes = 0;
  let lives = LIVES;
  let hunger = 1;
  let faceUntil = 0;
  let frame = 0;
  const show = () => {
    hud.textContent = `${'❤️'.repeat(lives)}${'🖤'.repeat(LIVES - lives)} · 🍽️ ${dishes}`;
    tower.style.height = `${Math.min(dishes * DISH_PX, beltY - 150)}px`;
  };
  const makeFace = (face, now) => {
    eater.textContent = face;
    faceUntil = now + FACE_MS;
  };

  const spawnPlate = () => {
    const isBad = Math.random() < rushOf(BAD_CHANCE, dishes);
    const isGold = !isBad && Math.random() < GOLD_CHANCE;
    const glyph = isBad ? choose(BAD) : choose(GOOD);
    const plate = { node: prop(layer, glyph, PLATE_SIZE, 0, beltY), isBad, isGold, x: w + 30 };
    plate.node.classList.add('plate');
    plate.node.classList.toggle('golden', isGold);
    plate.node.addEventListener('pointerdown', () => eat(plate));
    plates.push(plate);
  };
  function eat(plate) {
    const now = performance.now();
    plates = plates.filter(each => each !== plate);
    plate.node.remove();
    if (plate.isBad) {
      lives -= 1;
      makeFace(plate.node.textContent === '🐡' ? '😵' : '🥵', now);
      const isPuffer = plate.node.textContent === '🐡';
      effects.burst(isPuffer ? 'smoke' : 'embers', mouth.x, mouth.y, () => particles(eater, isPuffer ? ['💀', '💢'] : ['🔥', '💦'], 6));
      layer.animate([{ translate: '0 0' }, { translate: '-8px 0' }, { translate: '8px 0' }, { translate: '0 0' }], { duration: 220 });
      show();
      return;
    }
    const gain = plate.isGold ? GOLD_DISHES : 1;
    dishes += gain;
    hunger = Math.min(1, hunger + BITE_FILL * gain);
    makeFace(plate.isGold ? '🤩' : '😋', now);
    prop(layer, plate.node.textContent, PLATE_SIZE, plate.x, beltY).animate([
      { transform: 'translate(0, 0) scale(1)' },
      { transform: `translate(${eater.offsetLeft - plate.x}px, ${eater.offsetTop - beltY}px) scale(.3)`, opacity: .4 }
    ], { duration: 220, easing: 'ease-in', fill: 'forwards' }).finished.then(animation => animation.effect.target.remove());
    eater.animate([{ scale: '1' }, { scale: '1.18 .86' }, { scale: '1' }], { duration: 200, delay: 180 });
    const pop = prop(layer, `+${gain}`, plate.isGold ? 30 : 20, w * .8, beltY - 30 - Math.min(dishes * DISH_PX, beltY - 150));
    pop.classList.add('score-pop');
    pop.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-30px)', opacity: 0 }],
      { duration: 600, fill: 'forwards' }).finished.then(() => pop.remove());
    if (plate.isGold) {
      effects.burst('confetti', mouth.x, mouth.y, () => particles(eater, ['✨', '⭐'], 8));
    } else {
      effects.burst('rice', mouth.x, mouth.y + 20, () => {});
    }
    show();
  }

  try {
    show();
    const finished = await Promise.race([new Promise(resolve => {
      let last = performance.now();
      let spawnIn = 0;
      const step = now => {
        const dt = Math.min(now - last, 33);
        last = now;
        spawnIn -= dt;
        if (spawnIn <= 0) {
          spawnIn = rushOf(SPAWN_MS, dishes) * rand(.7, 1.3);
          spawnPlate();
        }
        const speed = rushOf(BELT_SPEED, dishes);
        plates = plates.filter(plate => {
          plate.x -= speed * dt;
          if (plate.x < -40) {
            plate.node.remove();
            return false;
          }
          plate.node.style.transform = `translateX(${plate.x}px)`;
          return true;
        });
        hunger -= dt / HUNGER_MS;
        fill.style.width = `${Math.max(0, hunger) * 100}%`;
        fill.style.background = `hsl(${Math.max(0, hunger) * 120}, 80%, 50%)`;
        if (now > faceUntil) eater.textContent = hunger < .3 ? '😫' : '🙂';
        if (lives <= 0 || hunger <= 0) {
          resolve(true);
        } else {
          frame = requestAnimationFrame(step);
        }
      };
      frame = requestAnimationFrame(step);
    }), quit]);
    if (!finished) return undefined;
    eater.textContent = lives <= 0 ? '🤢' : '😩';
    await wait(900);
    return dishes;
  } finally {
    cancelAnimationFrame(frame);
    effects.dispose();
    retire(layer);
  }
}
