import { play, reducedMotion, makeStandIn, rand, choose, particles } from './engine.js';
import { onScreen } from './gravity.js';
import { moneyRain, rocketSmoke, champagneBubbles, torchFire, floatUp } from './trails.js';

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

function standIns(items) {
  return items.filter(onScreen).map(el => {
    const { ghost, rect } = makeStandIn(el);
    el.style.visibility = 'hidden';
    return { el, ghost, rect };
  });
}

function restore(actors) {
  actors.forEach(({ el, ghost }) => {
    ghost.remove();
    el.style.visibility = '';
  });
}

const SPIRAL_STEPS = 14;
const SPIRAL_TURN = Math.PI * 1.6;

// Offsets from home that circle the hole while closing in on it.
function spiral(dx, dy) {
  return Array.from({ length: SPIRAL_STEPS + 1 }, (_, i) => {
    const t = i / SPIRAL_STEPS;
    const angle = SPIRAL_TURN * t;
    const x = dx - (dx * Math.cos(angle) - dy * Math.sin(angle)) * (1 - t);
    const y = dy - (dx * Math.sin(angle) + dy * Math.cos(angle)) * (1 - t);
    return { transform: `translate(${x}px, ${y}px) rotate(${t * 540}deg) scale(${1 - t * .95})`, opacity: t < 1 ? 1 : 0 };
  });
}

// Everything spirals into the earth, the page goes dark, then it all blasts back home.
export async function blackHole(earth, items) {
  if (reducedMotion.matches || document.hidden) return;
  const root = document.documentElement;
  const hole = earth.getBoundingClientRect();
  const cx = hole.left + hole.width / 2;
  const cy = hole.top + hole.height / 2;
  const actors = standIns(items).map(actor => ({
    ...actor,
    dx: cx - (actor.rect.left + actor.rect.width / 2),
    dy: cy - (actor.rect.top + actor.rect.height / 2)
  }));
  try {
    play(earth, { scale: [1, 1.7], rotate: [0, 360] }, { duration: 1.9, ease: 'easeIn' });
    await Promise.all(actors.map(({ ghost, dx, dy }) => ghost.animate(spiral(dx, dy), {
      duration: 1500, delay: rand(0, 400), easing: 'ease-in', fill: 'both'
    }).finished));
    root.classList.add('blackout');
    await play(earth, { scale: [1.7, 0] }, { duration: .35 });
    await wait(550);
    root.classList.remove('blackout');
    play(earth, { scale: [0, 1.4, 1], rotate: [0, 0] }, { duration: .6, ease: 'easeOut' });
    await Promise.all(actors.map(({ ghost, dx, dy }) => ghost.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(.05)`, opacity: 1 },
      { transform: `translate(${-dx * .18}px, ${-dy * .18}px) scale(1.25)`, opacity: 1, offset: .6 },
      { transform: 'translate(0, 0) scale(1)', opacity: 1 }
    ], { duration: 800, delay: rand(0, 150), easing: 'ease-out', fill: 'both' }).finished));
  } finally {
    root.classList.remove('blackout');
    restore(actors);
  }
}

const REEL_TICK_MS = 70;
const FIRST_STOP_MS = 900;
const STOP_GAP_MS = 140;

// The row spins like slot reels, stops left to right on one symbol, and pays out.
export async function slotMachine(reels, coin) {
  if (reducedMotion.matches || document.hidden) return;
  const actors = standIns(reels);
  const symbols = actors.map(({ ghost }) => ghost.textContent);
  const jackpot = choose(symbols);
  actors.forEach(({ ghost }) => ghost.classList.add('reel'));
  const spin = setInterval(() => {
    actors.forEach(({ ghost }) => {
      if (ghost.classList.contains('reel')) ghost.textContent = choose(symbols);
    });
  }, REEL_TICK_MS);
  try {
    await Promise.all(actors.map(async ({ ghost }, i) => {
      await wait(FIRST_STOP_MS + i * STOP_GAP_MS);
      ghost.classList.remove('reel');
      ghost.textContent = jackpot;
      await ghost.animate([
        { transform: 'translateY(-8px) scale(1.3)' },
        { transform: 'translateY(0) scale(1)' }
      ], { duration: 220, easing: 'ease-out' }).finished;
    }));
    await Promise.all([
      moneyRain(coin, 22),
      ...actors.map(({ ghost }, i) => ghost.animate([
        { transform: 'translateY(0)' }, { transform: 'translateY(-10px)' }, { transform: 'translateY(0)' }
      ], { duration: 360, delay: i * 40, iterations: 3 }).finished)
    ]);
  } finally {
    clearInterval(spin);
    restore(actors);
  }
}

export function stage() {
  const layer = document.createElement('div');
  layer.className = 'party-stage';
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  return layer;
}

// A glyph centred on a point of the stage.
export function prop(layer, text, size, x, y) {
  const node = document.createElement('span');
  node.className = 'egg-prop';
  node.textContent = text;
  Object.assign(node.style, { fontSize: `${size}px`, left: `${x}px`, top: `${y}px` });
  layer.append(node);
  return node;
}

const RIDE_MS = 1600;

// Snow buries the page, then the snowboarder carves it away from left to right.
export async function avalanche() {
  if (reducedMotion.matches || document.hidden) return;
  const w = innerWidth;
  const h = innerHeight;
  const layer = stage();
  const snow = document.createElement('div');
  snow.className = 'avalanche';
  layer.append(snow);
  const flakes = Array.from({ length: 40 }, () => prop(layer, '❄️', rand(10, 22), rand(0, w), -20).animate([
    { transform: 'translateY(0) rotate(0deg)' },
    { transform: `translateY(${h + 40}px) rotate(${rand(-360, 360)}deg)` }
  ], { duration: rand(900, 1700), delay: rand(0, 900), easing: 'ease-in', fill: 'both' }).finished);
  try {
    await snow.animate([{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }],
      { duration: 1500, easing: 'ease-in', fill: 'both' }).finished;
    await Promise.all(flakes);
    await wait(300);
    const rider = prop(layer, '🏂', 56, 0, 0);
    await Promise.all([
      snow.animate([
        { clipPath: 'polygon(0% 0%, 130% 0%, 130% 100%, -25% 100%)' },
        { clipPath: 'polygon(125% 0%, 130% 0%, 130% 100%, 100% 100%)' }
      ], { duration: RIDE_MS, easing: 'linear', fill: 'forwards' }).finished,
      rider.animate([
        { transform: `translate(-40px, ${h * .25}px) rotate(10deg)` },
        { transform: `translate(${w * .5}px, ${h * .52}px) rotate(-6deg)` },
        { transform: `translate(${w + 60}px, ${h * .7}px) rotate(10deg)` }
      ], { duration: RIDE_MS, easing: 'linear', fill: 'both' }).finished
    ]);
  } finally {
    layer.remove();
  }
}

const WOLF_RISE = 'translateY(-120px)';

// Night falls, stars come out, and a wolf howls at the moon.
export async function nightMode(moon) {
  if (reducedMotion.matches || document.hidden) return;
  const root = document.documentElement;
  const w = innerWidth;
  const h = innerHeight;
  const layer = stage();
  root.classList.add('night');
  moon.classList.add('is-glowing');
  for (let i = 0; i < 50; i++) {
    const star = prop(layer, '✦', rand(4, 12), rand(0, w), rand(0, h * .75));
    star.classList.add('night-star');
    star.style.animationDelay = `${-rand(0, 1.2)}s`;
  }
  const wolf = prop(layer, '🐺', 64, w * .5, h + 50);
  try {
    play(moon, { scale: [1, 1.9] }, { duration: .8 });
    await wolf.animate([{ transform: 'translateY(0)' }, { transform: WOLF_RISE }],
      { duration: 700, easing: 'ease-out', fill: 'forwards' }).finished;
    await wolf.animate([
      { transform: `${WOLF_RISE} rotate(0deg) scale(1)` },
      { transform: `${WOLF_RISE} translateY(-10px) rotate(-24deg) scale(1.18)`, offset: .45 },
      { transform: `${WOLF_RISE} translateY(-10px) rotate(-24deg) scale(1.18)`, offset: .75 },
      { transform: `${WOLF_RISE} rotate(0deg) scale(1)` }
    ], { duration: 1300, iterations: 3, easing: 'ease-in-out' }).finished;
    await wolf.animate([{ transform: WOLF_RISE }, { transform: 'translateY(0)' }],
      { duration: 500, easing: 'ease-in', fill: 'forwards' }).finished;
    await play(moon, { scale: [1.9, 1] }, { duration: .5 });
  } finally {
    moon.classList.remove('is-glowing');
    root.classList.remove('night');
    layer.remove();
  }
}

const CORK_MS = 3500;
const CORK_SPEED = .9;
const CORK_RADIUS = 6;
const HIT_COOLDOWN_MS = 600;

// The cork shoots off the bottle, bounces around the screen and knocks every emoji it crosses.
export async function corkPop(bottle, targets) {
  if (reducedMotion.matches || document.hidden) return;
  const w = innerWidth;
  const h = innerHeight;
  const from = bottle.getBoundingClientRect();
  const boxes = targets.filter(el => el !== bottle && onScreen(el))
    .map(el => ({ el, rect: el.getBoundingClientRect(), hitAt: 0 }));
  const layer = stage();
  const cork = document.createElement('i');
  cork.className = 'cork';
  layer.append(cork);
  champagneBubbles(bottle, 10);
  play(bottle, { rotate: [0, -20, 14, 0], scale: [1, 1.25, 1] }, { duration: .5 });
  const angle = rand(-2.2, -.9);
  let x = from.left + from.width / 2;
  let y = from.top;
  let vx = Math.cos(angle) * CORK_SPEED;
  let vy = Math.sin(angle) * CORK_SPEED;
  try {
    await new Promise(resolve => {
      const started = performance.now();
      let last = started;
      const step = now => {
        const dt = Math.min(now - last, 33);
        last = now;
        x += vx * dt;
        y += vy * dt;
        if (x < CORK_RADIUS || x > w - CORK_RADIUS) {
          vx = -vx;
          x = Math.min(Math.max(x, CORK_RADIUS), w - CORK_RADIUS);
        }
        if (y < CORK_RADIUS || y > h - CORK_RADIUS) {
          vy = -vy;
          y = Math.min(Math.max(y, CORK_RADIUS), h - CORK_RADIUS);
        }
        boxes.forEach(box => {
          const inside = x > box.rect.left && x < box.rect.right && y > box.rect.top && y < box.rect.bottom;
          if (inside && now - box.hitAt > HIT_COOLDOWN_MS) {
            box.hitAt = now;
            play(box.el, { rotate: [0, rand(-30, 30), 0], y: [0, -12, 0], scale: [1, 1.3, 1] }, { duration: .45 });
          }
        });
        cork.style.transform = `translate(${x}px, ${y}px) rotate(${(now - started) * .8}deg)`;
        cork.style.opacity = Math.min(1, (CORK_MS - (now - started)) / 400);
        if (now - started < CORK_MS) {
          requestAnimationFrame(step);
        } else {
          resolve();
        }
      };
      requestAnimationFrame(step);
    });
  } finally {
    layer.remove();
  }
}

const BUILDINGS = ['🏢', '🏬', '🏙️', '🏨', '🏦', '🏛️'];
const FIREWORKS = ['✨', '🌟', '💥', '✦'];

// A skyline rises behind the statue, a taxi crosses and fireworks go off.
export async function skyline(statue) {
  if (reducedMotion.matches || document.hidden) return;
  const w = innerWidth;
  const h = innerHeight;
  const layer = stage();
  const count = Math.ceil(w / 70);
  const towers = Array.from({ length: count }, (_, i) => {
    const size = rand(54, 100);
    return prop(layer, choose(BUILDINGS), size, (i + .5) * w / count, h - size * .45);
  });
  try {
    torchFire(statue, 2400);
    const shows = Array.from({ length: 7 }, async (_, i) => {
      await wait(700 + i * 300);
      particles(prop(layer, '', 1, rand(w * .1, w * .9), rand(h * .12, h * .5)), FIREWORKS, 12);
    });
    // The taxi glyph faces left, so it is mirrored to drive right.
    const taxi = prop(layer, '🚕', 34, 0, h - 18).animate([
      { transform: 'translateX(-50px) scaleX(-1)' },
      { transform: `translateX(${w + 50}px) scaleX(-1)` }
    ], { duration: 2600, delay: 600, easing: 'linear', fill: 'both' }).finished;
    await Promise.all([
      ...towers.map((tower, i) => tower.animate([{ transform: 'translateY(170px)' }, { transform: 'translateY(0)' }],
        { duration: 600, delay: i * 60, easing: 'cubic-bezier(.2, 1.3, .4, 1)', fill: 'both' }).finished),
      ...shows,
      taxi
    ]);
    await Promise.all(towers.map((tower, i) => tower.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(170px)' }],
      { duration: 400, delay: i * 30, easing: 'ease-in', fill: 'both' }).finished));
  } finally {
    layer.remove();
  }
}

const SHOT_POWER = .006;
const MAX_SPEED = 1.6;
const HOLE_RADIUS = 22;
const SINK_SPEED = 1.1;
const BALL_RADIUS = 7;

// Drag back from anywhere and release to putt; the game ends only when the ball drops.
export async function golfGame() {
  if (reducedMotion.matches || document.hidden) return;
  const root = document.documentElement;
  const w = innerWidth;
  const h = innerHeight;
  const layer = stage();
  layer.classList.add('fairway');
  const hole = { x: rand(w * .55, w * .85), y: rand(h * .15, h * .4) };
  const flag = prop(layer, '⛳', 40, hole.x, hole.y);
  const aim = document.createElement('i');
  aim.className = 'aim';
  const ballNode = document.createElement('i');
  ballNode.className = 'golf-ball';
  layer.append(aim, ballNode);
  const ball = { x: w * .25, y: h * .75, vx: 0, vy: 0 };
  let drag = null;
  let frame = 0;
  const moving = () => Math.hypot(ball.vx, ball.vy) > .04;
  const draw = () => { ballNode.style.transform = `translate(${ball.x}px, ${ball.y}px)`; };
  const pull = event => ({ x: drag.x - event.clientX, y: drag.y - event.clientY });
  const onDown = event => {
    if (!moving()) drag = { x: event.clientX, y: event.clientY };
  };
  const onMove = event => {
    if (!drag) return;
    const { x, y } = pull(event);
    aim.style.width = `${Math.min(Math.hypot(x, y), MAX_SPEED / SHOT_POWER)}px`;
    aim.style.transform = `translate(${ball.x}px, ${ball.y}px) rotate(${Math.atan2(y, x)}rad)`;
  };
  const onUp = event => {
    if (!drag) return;
    const { x, y } = pull(event);
    const speed = Math.min(Math.hypot(x, y) * SHOT_POWER, MAX_SPEED);
    drag = null;
    aim.style.width = '0';
    if (speed < .05) return;
    const angle = Math.atan2(y, x);
    ball.vx = Math.cos(angle) * speed;
    ball.vy = Math.sin(angle) * speed;
  };
  layer.addEventListener('pointerdown', onDown);
  layer.addEventListener('pointermove', onMove);
  layer.addEventListener('pointerup', onUp);
  layer.addEventListener('pointercancel', onUp);
  draw();
  try {
    await new Promise(resolve => {
      let last = performance.now();
      const step = now => {
        const dt = Math.min(now - last, 33);
        last = now;
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;
        const drag16 = .985 ** (dt / 16);
        ball.vx *= drag16;
        ball.vy *= drag16;
        if (ball.x < BALL_RADIUS || ball.x > w - BALL_RADIUS) {
          ball.vx = -ball.vx;
          ball.x = Math.min(Math.max(ball.x, BALL_RADIUS), w - BALL_RADIUS);
        }
        if (ball.y < BALL_RADIUS || ball.y > h - BALL_RADIUS) {
          ball.vy = -ball.vy;
          ball.y = Math.min(Math.max(ball.y, BALL_RADIUS), h - BALL_RADIUS);
        }
        if (!moving()) {
          ball.vx = 0;
          ball.vy = 0;
        }
        draw();
        const inHole = Math.hypot(ball.x - hole.x, ball.y - hole.y) < HOLE_RADIUS && Math.hypot(ball.vx, ball.vy) < SINK_SPEED;
        if (inHole) {
          resolve();
        } else {
          frame = requestAnimationFrame(step);
        }
      };
      frame = requestAnimationFrame(step);
    });
    root.classList.add('on-green');
    particles(flag, ['✨', '🎉', '⛳'], 12);
    await ballNode.animate([
      { transform: `translate(${ball.x}px, ${ball.y}px) scale(1)` },
      { transform: `translate(${hole.x}px, ${hole.y}px) scale(0)` }
    ], { duration: 300, fill: 'forwards' }).finished;
    await flag.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.6) rotate(-12deg)' }, { transform: 'scale(1)' }],
      { duration: 500, iterations: 2 }).finished;
    await wait(400);
  } finally {
    cancelAnimationFrame(frame);
    root.classList.remove('on-green');
    layer.remove();
  }
}

// Everything in the rows blasts off the top of the screen and parachutes back down.
export async function liftoff(items) {
  if (reducedMotion.matches || document.hidden) return;
  const actors = standIns(items).map(actor => ({ ...actor, up: -(actor.rect.bottom + 80) }));
  try {
    await Promise.all(actors.map(async ({ ghost, rect, up }) => {
      await wait(rand(0, 500));
      for (let i = 0; i < 3; i++) {
        rocketSmoke(rect.left + rect.width / 2 + rand(-5, 5), rect.bottom);
      }
      await ghost.animate([
        { transform: 'translateY(0)' },
        { transform: 'translateY(4px)', offset: .15 },
        { transform: `translateY(${up}px)` }
      ], { duration: 1000, easing: 'cubic-bezier(.6, 0, .9, .4)', fill: 'both' }).finished;
    }));
    await wait(400);
    await Promise.all(actors.map(({ ghost, up }) => {
      const chute = document.createElement('span');
      chute.className = 'chute';
      chute.textContent = '🪂';
      ghost.append(chute);
      const sway = rand(14, 30);
      return ghost.animate([
        { transform: `translate(${sway}px, ${up}px) rotate(8deg)` },
        { transform: `translate(${-sway}px, ${up * .66}px) rotate(-8deg)` },
        { transform: `translate(${sway * .6}px, ${up * .33}px) rotate(6deg)` },
        { transform: 'translate(0, 0) rotate(0deg)' }
      ], { duration: rand(1800, 2800), delay: rand(0, 600), easing: 'ease-out', fill: 'both' }).finished
        .then(() => chute.remove());
    }));
  } finally {
    restore(actors);
  }
}

const SCRAMBLE_MS = 2600;
const SCRAMBLE_TICK_MS = 90;

// The page glitches and every emoji scrambles into another, then it all snaps back.
export async function hacked(items) {
  if (reducedMotion.matches || document.hidden) return;
  const root = document.documentElement;
  const actors = standIns(items);
  const glyphs = actors.map(({ ghost }) => ghost.textContent).filter(Boolean);
  const scramble = setInterval(() => {
    actors.forEach(({ ghost }) => { ghost.textContent = choose(glyphs); });
  }, SCRAMBLE_TICK_MS);
  root.classList.add('hacked');
  try {
    await wait(SCRAMBLE_MS);
  } finally {
    clearInterval(scramble);
    root.classList.remove('hacked');
    restore(actors);
  }
}

const SWIPE_MIN = 30;
const GOAL_SIZE = 150;
const KEEPER_REACH = 32;
const DIVES = [-52, 0, 52];

// Resolves with the next upward swipe on the layer.
const nextSwipe = layer => new Promise(resolve => {
  let from = null;
  const down = event => { from = { x: event.clientX, y: event.clientY }; };
  const up = event => {
    if (!from) return;
    const dx = event.clientX - from.x;
    const dy = event.clientY - from.y;
    from = null;
    if (dy < -SWIPE_MIN) {
      layer.removeEventListener('pointerdown', down);
      layer.removeEventListener('pointerup', up);
      resolve({ dx, dy });
    }
  };
  layer.addEventListener('pointerdown', down);
  layer.addEventListener('pointerup', up);
});

// Swipe up to shoot past a keeper who dives at random; the shootout ends on the first goal.
export async function shootout() {
  if (reducedMotion.matches || document.hidden) return;
  const w = innerWidth;
  const h = innerHeight;
  const layer = stage();
  layer.classList.add('fairway');
  const goal = { x: w / 2, y: h * .22 };
  const spot = { x: w / 2, y: h * .78 };
  const net = prop(layer, '🥅', GOAL_SIZE, goal.x, goal.y);
  const keeper = prop(layer, '🧤', 44, goal.x, goal.y + GOAL_SIZE * .28);
  const ball = prop(layer, '⚽', 36, spot.x, spot.y);
  try {
    let scored = false;
    while (!scored) {
      const { dx, dy } = await nextSwipe(layer);
      const reach = goal.y - spot.y;
      const aim = Math.min(Math.max(dx / dy * reach, 12 - spot.x), w - 12 - spot.x);
      const dive = choose(DIVES);
      const onTarget = Math.abs(aim) < GOAL_SIZE * .42;
      const saved = Math.abs(aim - dive) < KEEPER_REACH;
      scored = onTarget && !saved;
      const flight = ball.animate([
        { transform: 'translate(0, 0) scale(1) rotate(0deg)' },
        { transform: `translate(${aim}px, ${reach}px) scale(.6) rotate(540deg)` }
      ], { duration: 450, easing: 'ease-out', fill: 'forwards' });
      const leap = keeper.animate([
        { transform: 'translateX(0) rotate(0deg)' },
        { transform: `translateX(${dive}px) rotate(${dive * .6}deg)` }
      ], { duration: 350, easing: 'ease-out', fill: 'forwards' });
      await Promise.all([flight.finished, leap.finished]);
      if (scored) {
        particles(net, ['🎉', '✨', '⚽'], 14);
        await net.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }],
          { duration: 300, iterations: 3 }).finished;
      } else {
        await wait(500);
        flight.cancel();
        leap.cancel();
      }
    }
  } finally {
    layer.remove();
  }
}

const SCENERY = ['🌲', '🏔️', '🌵', '🌳', '⛰️', '🌴'];
const CRUISE_MS = 3600;

// The car leaves its slot for a drive along a road at the bottom, scenery sliding past.
export async function roadTrip(car) {
  if (reducedMotion.matches || document.hidden) return;
  const w = innerWidth;
  const h = innerHeight;
  const layer = stage();
  const road = document.createElement('div');
  road.className = 'road';
  layer.append(road);
  car.style.visibility = 'hidden';
  try {
    const scenery = Array.from({ length: 7 }, (_, i) => prop(layer, choose(SCENERY), rand(30, 54), 0, h - 62).animate([
      { transform: 'translateX(-60px)' },
      { transform: `translateX(${w + 60}px)` }
    ], { duration: 2200, delay: i * 420, easing: 'linear', fill: 'both' }).finished);
    // The car glyph faces left, so it enters from the right and exits left.
    const drive = prop(layer, '🚗', 46, 0, h - 26).animate([
      { transform: `translate(${w + 50}px, 0)` },
      { transform: `translate(${w * .5}px, 0)`, offset: .15 },
      { transform: `translate(${w * .5}px, -3px)`, offset: .5 },
      { transform: `translate(${w * .5}px, 0)`, offset: .85 },
      { transform: 'translate(-50px, 0)' }
    ], { duration: CRUISE_MS + 1200, easing: 'ease-in-out', fill: 'both' }).finished;
    await Promise.all([
      road.animate([{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }], { duration: 300, fill: 'both' }).finished,
      ...scenery,
      drive
    ]);
  } finally {
    car.style.visibility = '';
    layer.remove();
  }
}

// A big plane crosses the screen towing a banner of emojis.
export async function flyover(banner) {
  if (reducedMotion.matches || document.hidden) return;
  const w = innerWidth;
  const layer = stage();
  const tow = document.createElement('div');
  tow.className = 'flyover';
  tow.style.top = `${innerHeight * .42}px`;
  const flag = document.createElement('span');
  flag.className = 'flyover-banner';
  flag.textContent = banner;
  const rope = document.createElement('i');
  rope.className = 'flyover-rope';
  const plane = document.createElement('span');
  plane.className = 'flyover-plane';
  plane.textContent = '✈️';
  tow.append(flag, rope, plane);
  layer.append(tow);
  try {
    const length = tow.getBoundingClientRect().width;
    await tow.animate([
      { transform: `translate(${-length}px, 20px)` },
      { transform: `translate(${(w - length) / 2}px, -20px)` },
      { transform: `translate(${w}px, 10px)` }
    ], { duration: 5200, easing: 'linear', fill: 'both' }).finished;
  } finally {
    layer.remove();
  }
}

// The bull paws back, charges a red cape at the left edge, and comes back around from the right.
export async function bullRun(bull) {
  if (reducedMotion.matches || document.hidden) return;
  const w = innerWidth;
  const layer = stage();
  const [actor] = standIns([bull]);
  if (!actor) {
    layer.remove();
    return;
  }
  const { ghost, rect } = actor;
  const cape = prop(layer, '🟥', 34, 34, rect.top + rect.height / 2);
  const toCape = -(rect.left - 50);
  try {
    await cape.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 250, fill: 'both' }).finished;
    await ghost.animate([
      { transform: 'translateX(0) rotate(0deg)' },
      { transform: 'translateX(14px) rotate(8deg)', offset: .35, easing: 'ease-in' },
      { transform: `translateX(${toCape}px) rotate(-6deg)` }
    ], { duration: 900, fill: 'forwards' }).finished;
    cape.animate([
      { transform: 'translate(0, 0) rotate(0deg)', opacity: 1 },
      { transform: 'translate(20px, -90px) rotate(-220deg)', opacity: 0 }
    ], { duration: 450, easing: 'ease-out', fill: 'forwards' });
    await ghost.animate([
      { transform: `translateX(${toCape}px) rotate(-6deg)` },
      { transform: `translateX(${-(rect.right + 60)}px) rotate(-6deg)` }
    ], { duration: 220, easing: 'linear', fill: 'forwards' }).finished;
    await ghost.animate([
      { transform: `translateX(${w - rect.left + 60}px)` },
      { transform: 'translateX(0)' }
    ], { duration: 650, easing: 'ease-out', fill: 'forwards' }).finished;
  } finally {
    restore([actor]);
    layer.remove();
  }
}

const HEARTS = ['❤️', '💕', '💗'];

// Hearts drift up from every emoji.
export function heartShower(emojis) {
  if (reducedMotion.matches || document.hidden) return;
  emojis.filter(onScreen).forEach(el => setTimeout(() => floatUp(el, HEARTS, 1), rand(0, 2800)));
}

// Flames lick under each food emoji while it flips like on a grill, then it smokes.
export async function grill(foods) {
  if (reducedMotion.matches || document.hidden) return;
  const layer = stage();
  try {
    await Promise.all(foods.filter(onScreen).map(async (el, i) => {
      const r = el.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const fire = prop(layer, '🔥', r.width * .7, x, r.bottom + 2);
      const burning = fire.animate([
        { transform: 'scale(.6) rotate(-6deg)', opacity: .7 },
        { transform: 'scale(1.1) rotate(6deg)', opacity: 1 }
      ], { duration: 160, iterations: Infinity, direction: 'alternate' });
      await wait(300 + i * 110);
      await play(el, { rotateX: [0, 180, 360], y: [0, -16, 0] }, { duration: .7 });
      for (let puff = 0; puff < 3; puff++) {
        rocketSmoke(x + rand(-4, 4), r.top);
      }
      await wait(500);
      burning.cancel();
      fire.remove();
    }));
  } finally {
    layer.remove();
  }
}

// Shuffles the given emojis among their own slots for good, sliding each to its new place.
export async function reshuffle(emojis) {
  if (reducedMotion.matches || document.hidden) return;
  const before = new Map(emojis.map(el => [el, el.getBoundingClientRect()]));
  const slots = emojis.map(el => {
    const slot = document.createComment('');
    el.before(slot);
    return slot;
  });
  // Fisher-Yates
  const order = [...emojis];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  slots.forEach((slot, i) => slot.replaceWith(order[i]));
  dispatchEvent(new Event('resize'));
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  await Promise.all(emojis.map(el => {
    const from = before.get(el);
    const to = el.getBoundingClientRect();
    return el.animate([
      { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) rotate(${rand(-200, 200)}deg)` },
      { transform: 'translate(0, 0) rotate(0deg)' }
    ], { duration: rand(700, 1100), easing: 'cubic-bezier(.3, 1.3, .5, 1)' }).finished;
  }));
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const CHART_POINTS = 28;
const CHART_MS = 4200;

// Fraction of the screen height the chart sits at: a rally, a crash, a recovery.
function chartLevel(t) {
  if (t < .55) return .72 - (t / .55) * .42;
  if (t < .68) return .3 + ((t - .55) / .13) * .5;
  return .8 - ((t - .68) / .32) * .6;
}

// A price chart draws across the screen with the ant riding it up, down and back up.
export async function stockTicker(ant) {
  if (reducedMotion.matches || document.hidden) return;
  const w = innerWidth;
  const h = innerHeight;
  const layer = stage();
  const points = Array.from({ length: CHART_POINTS }, (_, i) => {
    const t = i / (CHART_POINTS - 1);
    return { t, x: t * w, y: h * (chartLevel(t) + rand(-.02, .02)) };
  });
  const chart = document.createElementNS(SVG_NS, 'svg');
  chart.setAttribute('class', 'ticker');
  const line = document.createElementNS(SVG_NS, 'polyline');
  line.setAttribute('points', points.map(({ x, y }) => `${x},${y}`).join(' '));
  chart.append(line);
  layer.append(chart);
  const low = points.reduce((a, b) => (b.y > a.y ? b : a));
  const last = points[points.length - 1];
  ant.style.visibility = 'hidden';
  try {
    prop(layer, '📉', 40, low.x, low.y + 34).animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }],
      { duration: 250, delay: CHART_MS * low.t, fill: 'both' });
    await Promise.all([
      chart.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }],
        { duration: CHART_MS, easing: 'linear', fill: 'both' }).finished,
      // The ant glyph faces left, so it is mirrored to climb right.
      prop(layer, '🐜', 30, 0, 0).animate(points.map(({ t, x, y }) => (
        { transform: `translate(${x}px, ${y - 14}px) scaleX(-1)`, offset: t }
      )), { duration: CHART_MS, easing: 'linear', fill: 'both' }).finished
    ]);
    await prop(layer, '📈', 48, last.x - 40, last.y + 44).animate([{ transform: 'scale(0)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }],
      { duration: 450, fill: 'both' }).finished;
    await wait(600);
  } finally {
    ant.style.visibility = '';
    layer.remove();
  }
}

const HEIST_ANTS = 4;
const HEIST_MS = 1800;

// Ants lift the food, carry it off the right edge and bring it back from the left.
export async function antHeist(food) {
  if (reducedMotion.matches || document.hidden) return;
  const [actor] = standIns([food]);
  if (!actor) return;
  const { ghost, rect } = actor;
  const layer = stage();
  const ants = Array.from({ length: HEIST_ANTS }, (_, i) => (
    prop(layer, '🐜', rect.width * .4, rect.left + (i + .5) * rect.width / HEIST_ANTS, rect.bottom + 2)
  ));
  const carry = (from, to) => Promise.all([
    ghost.animate([{ transform: `translate(${from}px, -8px)` }, { transform: `translate(${to}px, -8px)` }],
      { duration: HEIST_MS, easing: 'linear', fill: 'forwards' }).finished,
    ...ants.map(ant => ant.animate([{ transform: `translateX(${from}px) scaleX(-1)` }, { transform: `translateX(${to}px) scaleX(-1)` }],
      { duration: HEIST_MS, easing: 'linear', fill: 'forwards' }).finished)
  ]);
  try {
    await carry(0, innerWidth - rect.left + 60);
    await wait(500);
    await carry(-(rect.right + 60), 0);
  } finally {
    restore([actor]);
    layer.remove();
  }
}

// Shoe boxes drop from the top, burst open, and sneakers bounce out of them.
export async function shoeDrop() {
  if (reducedMotion.matches || document.hidden) return;
  const w = innerWidth;
  const h = innerHeight;
  const landed = h + 10;
  const layer = stage();
  try {
    await Promise.all(Array.from({ length: 7 }, async (_, i) => {
      const box = prop(layer, '📦', 42, rand(w * .08, w * .92), -40);
      await box.animate([
        { transform: 'translateY(0)', easing: 'ease-in' },
        { transform: `translateY(${landed}px)`, offset: .7, easing: 'ease-out' },
        { transform: `translateY(${landed - 30}px)`, offset: .85, easing: 'ease-in' },
        { transform: `translateY(${landed}px)` }
      ], { duration: 900, delay: i * 180, fill: 'both' }).finished;
      box.textContent = '👟';
      particles(box, ['✨'], 5);
      await box.animate([
        { transform: `translateY(${landed}px) rotate(0deg)`, easing: 'ease-out' },
        { transform: `translate(${rand(-60, 60)}px, ${landed - 170}px) rotate(${rand(-200, 200)}deg)`, easing: 'ease-in' },
        { transform: `translate(${rand(-90, 90)}px, ${landed + 140}px) rotate(360deg)` }
      ], { duration: 1100, fill: 'forwards' }).finished;
    }));
  } finally {
    layer.remove();
  }
}

const PLATES = ['🍣', '🍤', '🍙', '🍱', '🥟', '🍥'];
const BELT_MS = 6000;

// Plates loop past on a conveyor; tap each one to eat it, and the bar closes when none are left.
export async function sushiBelt() {
  if (reducedMotion.matches || document.hidden) return;
  const w = innerWidth;
  const y = innerHeight * .55;
  const layer = stage();
  layer.classList.add('fairway', 'sushi-bar');
  const belt = document.createElement('div');
  belt.className = 'belt';
  belt.style.top = `${y + 16}px`;
  layer.append(belt);
  try {
    await new Promise(resolve => {
      let left = PLATES.length;
      PLATES.forEach((glyph, i) => {
        const plate = prop(layer, glyph, 46, 0, y);
        plate.animate([{ transform: `translateX(${w + 40}px)` }, { transform: 'translateX(-40px)' }],
          { duration: BELT_MS, delay: -i * BELT_MS / PLATES.length, iterations: Infinity });
        plate.addEventListener('pointerdown', () => {
          particles(plate, ['✨', '😋'], 6);
          plate.remove();
          left -= 1;
          if (!left) resolve();
        }, { once: true });
      });
    });
    await wait(500);
  } finally {
    layer.remove();
  }
}

// The apple drops and bounces on the bottom edge, everything else falls after it, then all spring home.
export async function newton(apple, others) {
  if (reducedMotion.matches || document.hidden) return;
  const h = innerHeight;
  const actors = standIns([apple, ...others]);
  const drop = ({ el, ghost, rect }) => {
    const fall = h - rect.bottom;
    return ghost.animate([
      { transform: 'translateY(0)', easing: 'ease-in' },
      { transform: `translateY(${fall}px)`, offset: .3, easing: 'ease-out' },
      { transform: `translateY(${fall * .75}px)`, offset: .42, easing: 'ease-in' },
      { transform: `translateY(${fall}px)`, offset: .54 },
      { transform: `translateY(${fall}px)`, offset: .7, easing: 'cubic-bezier(.3, 1.4, .5, 1)' },
      { transform: 'translateY(0)' }
    ], { duration: 2400, delay: el === apple ? 0 : rand(500, 1000), fill: 'both' }).finished;
  };
  try {
    await Promise.all(actors.map(drop));
  } finally {
    restore(actors);
  }
}

const TAEGEUK_MS = 5000;
const ORBIT_STEPS = 16;

// Everything gathers into a ring that circles a spinning taegeuk, then returns home.
export async function taegeuk(items) {
  if (reducedMotion.matches || document.hidden) return;
  const cx = innerWidth / 2;
  const cy = innerHeight / 2;
  const radius = Math.min(innerWidth, innerHeight) * .36;
  const layer = stage();
  const disc = document.createElement('i');
  disc.className = 'taegeuk';
  Object.assign(disc.style, { left: `${cx}px`, top: `${cy}px`, width: `${radius * 1.3}px`, height: `${radius * 1.3}px` });
  layer.append(disc);
  const actors = standIns(items);
  try {
    disc.animate([
      { transform: 'scale(0) rotate(0deg)' },
      { transform: 'scale(1) rotate(180deg)', offset: .2 },
      { transform: 'scale(1) rotate(900deg)', offset: .8 },
      { transform: 'scale(0) rotate(1080deg)' }
    ], { duration: TAEGEUK_MS, fill: 'both' });
    await Promise.all(actors.map(({ ghost, rect }, i) => {
      const homeX = rect.left + rect.width / 2;
      const homeY = rect.top + rect.height / 2;
      const orbit = Array.from({ length: ORBIT_STEPS + 1 }, (_, step) => {
        const angle = 2 * Math.PI * (i / actors.length + step / ORBIT_STEPS);
        return {
          transform: `translate(${cx + radius * Math.cos(angle) - homeX}px, ${cy + radius * Math.sin(angle) - homeY}px)`,
          offset: .2 + .6 * step / ORBIT_STEPS
        };
      });
      return ghost.animate([{ transform: 'translate(0, 0)' }, ...orbit, { transform: 'translate(0, 0)' }],
        { duration: TAEGEUK_MS, fill: 'both' }).finished;
    }));
  } finally {
    restore(actors);
    layer.remove();
  }
}

const GATE_GAP = 130;
const GATE_SPEED = .32;
const GATES_TO_WIN = 5;

// Steer the boarder between the flags; the run ends after five gates in a row.
export async function slalom() {
  if (reducedMotion.matches || document.hidden) return;
  const w = innerWidth;
  const h = innerHeight;
  const riderY = h * .75;
  const layer = stage();
  layer.classList.add('fairway', 'piste');
  const rider = prop(layer, '🏂', 44, 0, 0);
  const flags = [prop(layer, '🚩', 30, 0, 0), prop(layer, '🚩', 30, 0, 0)];
  const score = prop(layer, '', 18, w / 2, 28);
  const newGate = () => ({ x: rand(GATE_GAP, w - GATE_GAP), y: -40, judged: false });
  let x = w / 2;
  let gate = newGate();
  let streak = 0;
  let frame = 0;
  const steer = event => { x = event.clientX; };
  layer.addEventListener('pointerdown', steer);
  layer.addEventListener('pointermove', steer);
  try {
    await new Promise(resolve => {
      let last = performance.now();
      const step = now => {
        gate.y += GATE_SPEED * Math.min(now - last, 33);
        last = now;
        if (!gate.judged && gate.y >= riderY) {
          gate.judged = true;
          streak = Math.abs(x - gate.x) < GATE_GAP / 2 ? streak + 1 : 0;
        }
        if (gate.y > h + 40) gate = newGate();
        rider.style.transform = `translate(${x}px, ${riderY}px)`;
        flags.forEach((flag, i) => {
          flag.style.transform = `translate(${gate.x + (i - .5) * GATE_GAP}px, ${gate.y}px)`;
        });
        score.textContent = '●'.repeat(streak) + '○'.repeat(GATES_TO_WIN - streak);
        if (streak === GATES_TO_WIN) {
          resolve();
        } else {
          frame = requestAnimationFrame(step);
        }
      };
      frame = requestAnimationFrame(step);
    });
    particles(rider, ['✨', '🎉', '❄️'], 12);
    await wait(700);
  } finally {
    cancelAnimationFrame(frame);
    layer.remove();
  }
}

// Everything tumbles loose and settles back into place.
export async function snowGlobe(items) {
  if (reducedMotion.matches || document.hidden) return;
  const w = innerWidth;
  const h = innerHeight;
  const tumble = () => `translate(${rand(-w * .3, w * .3)}px, ${rand(-h * .3, h * .3)}px) rotate(${rand(-360, 360)}deg)`;
  const actors = standIns(items);
  try {
    await Promise.all(actors.map(({ ghost }) => ghost.animate([
      { transform: 'translate(0, 0) rotate(0deg)' },
      { transform: tumble() },
      { transform: tumble() },
      { transform: 'translate(0, 0) rotate(0deg)' }
    ], { duration: 2400, easing: 'ease-in-out' }).finished));
  } finally {
    restore(actors);
  }
}
