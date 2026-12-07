import { rand, choose } from '../engine.js';
import { loadThree } from './three.js';
import { wants3d, wantsPixels } from './modes.js';

const FIRE_HOT = 0xfff1a8;
const FIRE_COOL = 0xff4a12;
const SMOKE = 0x4a4a4a;
const TRAIL = 0xd8d8d8;
const DEBRIS = 0x2e2e2e;

// Bits that fly out of a point. Sizes and reach are in screen pixels; `lift` arcs them up, `fall` pulls them down,
// `up` keeps them in an upward fan instead of all around.
const BURSTS = {
  splash: { shape: 'ball', colors: [0x9ad8ff, 0x3b8fd6, 0xffffff], count: 16, size: [3, 6], reach: [20, 55], lift: 40, fall: 0, life: 650 },
  sand: { shape: 'chunk', colors: [0xe9d49a, 0xd8bd78], count: 14, size: [3, 5], reach: [15, 45], lift: 30, fall: 0, life: 550 },
  leaves: { shape: 'flake', colors: [0x4caf50, 0x2e7d32, 0x8bc34a], count: 8, size: [7, 11], reach: [20, 50], lift: 10, fall: 40, life: 900 },
  confetti: { shape: 'flake', colors: [0xff4f6d, 0xffd23f, 0x3bceac, 0x5b8cff, 0xb36bff], count: 36, size: [9, 14], reach: [60, 150], lift: 80, fall: 160, life: 1400 },
  sparkle: { shape: 'ball', glow: true, colors: [0xfff1a8, 0xffffff, 0xffd700], count: 14, size: [2, 4], reach: [25, 70], lift: 0, fall: 0, life: 500 },
  dust: { shape: 'ball', up: true, colors: [0x8a7f72, 0x6b6258], count: 6, size: [5, 9], reach: [10, 30], lift: 8, fall: 0, life: 500 },
  turf: { shape: 'chunk', up: true, colors: [0x3f9a48, 0x6b4426, 0x2f7a37], count: 14, size: [5, 9], reach: [20, 50], lift: 40, fall: 0, life: 600 },
  debris: { shape: 'chunk', up: true, colors: [0x7a6a58, 0x5b4a3a, 0x9a9a9a], count: 10, size: [4, 8], reach: [20, 50], lift: 40, fall: 0, life: 700 },
  rice: { shape: 'chunk', colors: [0xffffff, 0xf4f1e8], count: 10, size: [3, 5], reach: [15, 40], lift: 20, fall: 0, life: 450 },
  smoke: { shape: 'ball', colors: [0x5a4a6a, 0x3a3a3a], count: 6, size: [10, 18], reach: [10, 35], lift: 20, fall: 0, life: 900 },
  embers: { shape: 'ball', glow: true, colors: [0xff7a1a, 0xffb020, 0xff3d00], count: 14, size: [2, 5], reach: [20, 60], lift: 30, fall: 0, life: 700 }
};

const easeOut = t => 1 - (1 - t) ** 3;

export function centerOf(node) {
  const rect = node.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

// WebGL effects over a game layer, in screen pixels, on their own frame loop.
// Resolves with undefined when WebGL is unavailable or the layer left the page while three.js loaded.
async function createEffects(layer, w, h) {
  let THREE;
  let renderer;
  try {
    THREE = await loadThree();
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  } catch {
    return undefined;
  }
  if (!layer.isConnected) {
    renderer.dispose();
    return undefined;
  }
  renderer.setPixelRatio(wantsPixels() ? 1 / 3 : Math.min(devicePixelRatio, 1.5));
  renderer.setSize(w, h);
  renderer.domElement.className = 'fx3d';
  layer.append(renderer.domElement);

  const scene = new THREE.Scene();
  // Top 0 and bottom h, so scene y matches screen y.
  const camera = new THREE.OrthographicCamera(0, w, 0, h, -1000, 1000);
  scene.add(new THREE.AmbientLight(0xffffff, 2));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(-1, -2, 3);
  scene.add(sun);

  const shapes = {
    ball: new THREE.IcosahedronGeometry(1, 2),
    chunk: new THREE.BoxGeometry(1, 1, 1),
    flake: new THREE.BoxGeometry(1, .6, .08)
  };
  const flat = color => new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const solid = color => new THREE.MeshStandardMaterial({ color, transparent: true, roughness: .8, side: THREE.DoubleSide });
  const hot = new THREE.Color(FIRE_HOT);
  const cool = new THREE.Color(FIRE_COOL);
  let pieces = [];

  // One animated mesh. `update` gets the progress from 0 to 1 each frame.
  const add = (geometry, material, x, y, life, delay, update) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, 0);
    mesh.visible = false;
    scene.add(mesh);
    pieces.push({ mesh, age: -delay, life, update });
  };

  const fireball = (x, y, size, delay) => add(shapes.ball, flat(FIRE_HOT), x, y, 520, delay, (mesh, t) => {
    mesh.scale.setScalar(size * (.25 + .75 * easeOut(t)));
    mesh.material.color.copy(hot).lerp(cool, Math.min(1, t * 1.6));
    mesh.material.opacity = 1 - t * t;
  });
  const smoke = (x, y, size, delay) => {
    const angle = rand(0, Math.PI * 2);
    const drift = size * rand(.3, .7);
    add(shapes.ball, solid(SMOKE), x, y, 1000, delay + 120, (mesh, t) => {
      mesh.position.set(x + Math.cos(angle) * drift * easeOut(t), y + Math.sin(angle) * drift * easeOut(t), -5);
      mesh.scale.setScalar(size * (.25 + .4 * t));
      mesh.material.opacity = .75 * (1 - t);
    });
  };
  const debris = (x, y, size, delay) => {
    const angle = rand(0, Math.PI * 2);
    const reach = size * rand(.8, 1.6);
    const spin = rand(4, 10);
    const edge = size * rand(.06, .12);
    const material = solid(DEBRIS);
    material.emissive = new THREE.Color(FIRE_COOL);
    add(shapes.chunk, material, x, y, 750, delay, (mesh, t) => {
      mesh.position.set(x + Math.cos(angle) * reach * easeOut(t), y + Math.sin(angle) * reach * easeOut(t), 10);
      mesh.rotation.set(t * spin, t * spin * .7, 0);
      // Shrinks as it falls toward the ground, far below the camera.
      mesh.scale.setScalar(edge * (1 - t * .7));
      mesh.material.emissiveIntensity = 1 - t;
      mesh.material.opacity = Math.min(1, (1 - t) * 3);
    });
  };
  const bit = (spec, x, y) => {
    const angle = spec.up ? -Math.PI / 2 + rand(-1, 1) : rand(0, Math.PI * 2);
    const reach = rand(...spec.reach);
    const size = rand(...spec.size);
    const spin = rand(3, 9) * choose([-1, 1]);
    const color = choose(spec.colors);
    add(shapes[spec.shape], spec.glow ? flat(color) : solid(color), x, y, spec.life * rand(.8, 1.1), 0, (mesh, t) => {
      const out = reach * easeOut(t);
      mesh.position.set(x + Math.cos(angle) * out, y + Math.sin(angle) * out - spec.lift * Math.sin(Math.PI * t) + spec.fall * t * t, 10);
      // Flakes flutter but mostly face the camera; solid bits tumble freely.
      if (spec.shape === 'flake') {
        mesh.rotation.set(Math.sin(t * spin) * 1.1, 0, t * spin);
      } else {
        mesh.rotation.set(t * spin, t * spin * .6, t * spin * .3);
      }
      mesh.scale.setScalar(size * (spec.shape === 'ball' ? 1 + t * .6 : 1 - t * .4));
      mesh.material.opacity = Math.min(1, (1 - t) / .3);
    });
  };

  let last = performance.now();
  let drewLast = false;
  let frame = 0;
  const tick = now => {
    const dt = Math.min(now - last, 33);
    last = now;
    pieces = pieces.filter(piece => {
      piece.age += dt;
      if (piece.age < 0) return true;
      const t = piece.age / piece.life;
      if (t >= 1) {
        scene.remove(piece.mesh);
        piece.mesh.material.dispose();
        return false;
      }
      piece.mesh.visible = true;
      piece.update(piece.mesh, t);
      return true;
    });
    // One more draw after the last piece ends clears the canvas.
    if (pieces.length || drewLast) renderer.render(scene, camera);
    drewLast = pieces.length > 0;
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);

  return {
    explode(x, y, size, delay) {
      fireball(x, y, size * .55, delay);
      fireball(x + rand(-.2, .2) * size, y + rand(-.2, .2) * size, size * .35, delay + 90);
      for (let i = 0; i < 3; i++) smoke(x, y, size * .4, delay);
      for (let i = 0; i < Math.min(14, Math.round(size / 6)); i++) debris(x, y, size, delay);
    },
    puff(x, y) {
      add(shapes.ball, solid(TRAIL), x, y, 520, 0, (mesh, t) => {
        mesh.scale.setScalar(2.5 + 5 * t);
        mesh.material.opacity = .55 * (1 - t);
      });
    },
    burst(kind, x, y) {
      for (let i = 0; i < BURSTS[kind].count; i++) bit(BURSTS[kind], x, y);
    },
    dispose() {
      cancelAnimationFrame(frame);
      pieces.forEach(piece => piece.mesh.material.dispose());
      Object.values(shapes).forEach(geometry => geometry.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    }
  };
}

// A game's 3D effects. Each call runs `fallback` instead while 3D is off, unsupported or still loading.
export function gameEffects(layer, w, h) {
  let fx;
  let over = false;
  if (wants3d()) {
    createEffects(layer, w, h).then(view => {
      if (over) {
        view?.dispose();
      } else {
        fx = view;
      }
    });
  }
  return {
    explode(x, y, size, delay, fallback) {
      if (fx) {
        fx.explode(x, y, size, delay);
      } else {
        fallback();
      }
    },
    puff(x, y) {
      fx?.puff(x, y);
    },
    burst(kind, x, y, fallback) {
      if (fx) {
        fx.burst(kind, x, y);
      } else {
        fallback();
      }
    },
    dispose() {
      over = true;
      fx?.dispose();
    }
  };
}
