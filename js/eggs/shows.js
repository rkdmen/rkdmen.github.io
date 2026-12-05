import { play, reducedMotion, rand, choose, particles } from '../engine.js';
import { torchFire } from '../trails.js';
import { wait, stage, prop } from './stage.js';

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
