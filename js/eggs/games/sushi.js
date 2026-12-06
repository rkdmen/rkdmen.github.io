import { reducedMotion, rand, choose, particles } from '../../engine.js';
import { wait, stage, prop, element, retire } from '../stage.js';
import { gameControls } from '../controls.js';
import { bestOf } from '../scores.js';

const PLATES = ['🍣', '🍤', '🍙', '🍱', '🥟', '🍥', '🍜'];
const GUESTS = ['🧑', '👩', '👴', '👧', '🧔', '👵', '👨‍🦰', '👩‍🦱', '🧕', '👲'];
const SEATS = 3;
const LIVES = 3;
const BELT_SPEED = [.07, .16];
const SPAWN_MS = [1300, 650];
// How long a guest waits for their dish, shrinking as more guests are served.
const PATIENCE_MS = [16000, 7000];
const RUSH_AFTER = 20;
const ORDERED_CHANCE = .6;
const WRONG_DISH_MS = 3000;
const NEXT_GUEST_MS = 900;
const SERVE_REACH = 60;

export const SUSHI_SCORE = { id: 'sushi-rush', best: () => bestOf('sushi-rush'), format: served => `${served} 🍣` };

const rushOf = (pair, served) => pair[0] + (pair[1] - pair[0]) * Math.min(1, served / RUSH_AFTER);

// Guests sit at the counter with an order and a patience bar. Drag the right plate off the belt to each of them
// before they storm off; three walkouts and the bar closes. The belt and the guests speed up as you serve.
// Resolves with the guests served.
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
  const chef = prop(layer, '👨‍🍳', 56, w / 2, beltY + 110);
  chef.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-6px)' }],
    { duration: 500, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
  const hud = prop(layer, '', 16, w / 2, 26);
  hud.classList.add('hud');
  const { quit } = gameControls(layer, () => {});

  const seats = Array.from({ length: SEATS }, (_, i) => {
    const x = w * (i * 2 + 1) / (SEATS * 2);
    const y = h * .36;
    const ticket = element(layer, 'i', 'ticket', '');
    Object.assign(ticket.style, { left: `${x}px`, top: `${y - 62}px` });
    const meter = element(layer, 'div', 'patience', '');
    Object.assign(meter.style, { left: `${x}px`, top: `${y + 34}px` });
    meter.hidden = true;
    ticket.hidden = true;
    return { x, y, guest: prop(layer, '', 52, x, y), ticket, meter, bar: element(meter, 'i', '', ''), order: '', patience: 0, full: 1, emptyFor: rand(0, 600) };
  });
  let plates = [];
  let held = null;
  let served = 0;
  let lives = LIVES;
  let frame = 0;
  const show = () => { hud.textContent = `${'❤️'.repeat(lives)}${'🖤'.repeat(LIVES - lives)} · 🍣 ${served}`; };

  const seatGuest = seat => {
    const taken = seats.map(each => each.order);
    const patience = rushOf(PATIENCE_MS, served);
    Object.assign(seat, { order: choose(PLATES.filter(dish => !taken.includes(dish))), patience, full: patience });
    seat.guest.getAnimations().forEach(animation => animation.cancel());
    seat.guest.textContent = choose(GUESTS);
    seat.ticket.textContent = seat.order;
    seat.ticket.hidden = false;
    seat.meter.hidden = false;
    seat.guest.animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 300, easing: 'ease-out' });
  };
  const leave = (seat, face) => {
    seat.guest.textContent = face;
    seat.order = '';
    seat.emptyFor = NEXT_GUEST_MS;
    seat.ticket.hidden = true;
    seat.meter.hidden = true;
    seat.guest.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-10px)', opacity: 1, offset: .5 }, { transform: 'translateY(-40px)', opacity: 0 }],
      { duration: NEXT_GUEST_MS, fill: 'forwards' });
  };
  const spawnPlate = () => {
    const orders = seats.map(seat => seat.order).filter(Boolean);
    const glyph = orders.length && Math.random() < ORDERED_CHANCE ? choose(orders) : choose(PLATES);
    const plate = { node: prop(layer, glyph, 42, 0, beltY), glyph, x: w + 30, y: beltY };
    plate.node.classList.add('plate');
    plate.node.addEventListener('pointerdown', () => { held = plate; });
    plates.push(plate);
  };
  const serve = plate => {
    const seat = seats.find(each => each.order && Math.abs(each.x - plate.x) < SERVE_REACH && plate.y < beltY - 40);
    plate.node.remove();
    if (!seat) return;
    if (seat.order === plate.glyph) {
      served += 1;
      particles(seat.guest, ['😋', '💕', '💴'], 7);
      leave(seat, '😋');
    } else {
      seat.patience -= WRONG_DISH_MS;
      particles(seat.guest, ['💢', '💥'], 5);
      seat.guest.animate([{ translate: '0 0' }, { translate: '-6px 0' }, { translate: '6px 0' }, { translate: '0 0' }], { duration: 250 });
    }
  };
  layer.addEventListener('pointermove', event => {
    if (held) Object.assign(held, { x: event.clientX, y: event.clientY });
  });
  layer.addEventListener('pointerup', () => {
    if (!held) return;
    serve(held);
    plates = plates.filter(plate => plate !== held);
    held = null;
  });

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
          spawnIn = rushOf(SPAWN_MS, served);
          spawnPlate();
        }
        const speed = rushOf(BELT_SPEED, served);
        plates = plates.filter(plate => {
          if (plate !== held) plate.x -= speed * dt;
          if (plate.x < -40) {
            plate.node.remove();
            return false;
          }
          plate.node.style.transform = `translate(${plate.x}px, ${plate.y - beltY}px) scale(${plate === held ? 1.25 : 1})`;
          return true;
        });
        seats.forEach(seat => {
          if (!seat.order) {
            seat.emptyFor -= dt;
            if (seat.emptyFor <= 0) seatGuest(seat);
            return;
          }
          seat.patience -= dt;
          const left = Math.max(0, seat.patience / seat.full);
          seat.bar.style.width = `${left * 100}%`;
          seat.bar.style.background = `hsl(${left * 120}, 80%, 50%)`;
          if (left < .3 && seat.guest.textContent !== '😠') seat.guest.textContent = '😠';
          if (seat.patience <= 0) {
            lives -= 1;
            particles(seat.guest, ['💢', '😡'], 6);
            leave(seat, '😡');
          }
        });
        show();
        if (lives <= 0) {
          resolve(true);
        } else {
          frame = requestAnimationFrame(step);
        }
      };
      frame = requestAnimationFrame(step);
    }), quit]);
    if (!finished) return undefined;
    chef.textContent = '😵';
    await wait(900);
    return served;
  } finally {
    cancelAnimationFrame(frame);
    retire(layer);
  }
}
