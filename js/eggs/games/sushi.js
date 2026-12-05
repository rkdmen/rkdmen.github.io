import { reducedMotion, choose, particles } from '../../engine.js';
import { wait, stage, prop, element } from '../stage.js';
import { gameControls } from '../controls.js';
import { bestOf } from '../scores.js';

const PLATES = ['🍣', '🍤', '🍙', '🍱', '🥟', '🍥'];
const GUESTS = ['🧑', '👩', '👴', '👧', '🧔', '👵'];
const BELT_MS = 6500;
const SPEED_UP = .18;
const WRONG_PLATE_SECONDS = 2;

const shuffled = items => items.map(item => [Math.random(), item]).sort(([a], [b]) => a - b).map(([, item]) => item);

// Each guest shows the dish they want; tap that plate as it passes on the belt. The belt speeds up with every guest.
// Resolves with the seconds taken, wrong plates adding a penalty.
export async function sushiBelt() {
  if (reducedMotion.matches || document.hidden) return undefined;
  const w = innerWidth;
  const y = innerHeight * .5;
  const layer = stage();
  layer.classList.add('fairway', 'sushi-bar');
  layer.style.setProperty('--belt', `${y + 16}px`);
  element(layer, 'div', 'belt', '').style.top = `${y + 16}px`;
  [.2, .5, .8].forEach((x, i) => {
    prop(layer, '🏮', 44, w * x, 46).animate([{ rotate: '-7deg' }, { rotate: '7deg' }],
      { duration: 1600, delay: -i * 500, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
  });
  prop(layer, '👨‍🍳', 64, w / 2, y - 90).animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-6px)' }],
    { duration: 500, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
  [[.1, '🍵'], [.9, '🍶']].forEach(([x, glyph]) => prop(layer, glyph, 34, w * x, y + 100));
  const seat = { x: w / 2 - 34, y: y + 112 };
  const guest = prop(layer, '', 56, seat.x, seat.y);
  const ticket = element(layer, 'i', 'ticket', '');
  Object.assign(ticket.style, { left: `${seat.x + 44}px`, top: `${seat.y - 44}px` });
  const progress = prop(layer, '', 16, w / 2, 96);
  progress.classList.add('hud');
  const { quit } = gameControls(layer, { id: 'sushi', best: () => bestOf('sushi'), format: seconds => `${seconds}s` }, () => {});
  const guests = shuffled(GUESTS);
  const opened = performance.now();
  let served = 0;
  let wrong = 0;
  let order = '';
  const seatGuest = () => {
    order = choose(PLATES.filter(glyph => glyph !== order));
    guest.textContent = guests[served];
    ticket.textContent = order;
    progress.textContent = '●'.repeat(served) + '○'.repeat(GUESTS.length - served);
    guest.animate([{ transform: 'translateY(70px)' }, { transform: 'translateY(0)' }], { duration: 300, easing: 'ease-out' });
  };
  try {
    const finished = await Promise.race([new Promise(resolve => {
      const runs = shuffled(PLATES).map((glyph, i) => {
        const plate = prop(layer, glyph, 46, 0, y);
        const run = plate.animate([{ transform: `translateX(${w + 40}px)` }, { transform: 'translateX(-40px)' }],
          { duration: BELT_MS, delay: -i * BELT_MS / PLATES.length, iterations: Infinity });
        plate.addEventListener('pointerdown', () => {
          if (glyph !== order) {
            wrong += 1;
            guest.textContent = '😠';
            plate.animate([{ rotate: '0deg' }, { rotate: '-18deg' }, { rotate: '18deg' }, { rotate: '0deg' }], { duration: 300, composite: 'add' });
            setTimeout(() => { guest.textContent = guests[served] ?? '😋'; }, 500);
            return;
          }
          served += 1;
          particles(plate, ['✨', '😋'], 6);
          particles(guest, ['💕', '😋'], 5);
          runs.forEach(each => { Object.assign(each, { playbackRate: 1 + served * SPEED_UP }); });
          if (served === GUESTS.length) {
            resolve(true);
          } else {
            seatGuest();
          }
        });
        return run;
      });
      seatGuest();
    }), quit]);
    if (!finished) return undefined;
    progress.textContent = '●'.repeat(GUESTS.length);
    guest.textContent = '😋';
    ticket.textContent = '💯';
    const seconds = Math.round((performance.now() - opened) / 100) / 10 + wrong * WRONG_PLATE_SECONDS;
    await wait(750);
    return seconds;
  } finally {
    layer.remove();
  }
}
