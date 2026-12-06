import { rand } from '../engine.js';
import { loadThree } from './three.js';
import { wantsPixels } from './modes.js';

const FIRE_HOT = 0xfff1a8;
const FIRE_COOL = 0xff4a12;
const SMOKE = 0x4a4a4a;
const TRAIL = 0xd8d8d8;
const DEBRIS = 0x2e2e2e;

const easeOut = t => 1 - (1 - t) ** 3;

// Explosions and missile smoke drawn in WebGL over the sky game, in screen pixels, on its own frame loop.
// Resolves with undefined when WebGL is unavailable or the game ended while three.js loaded.
export async function createSkyEffects(layer, w, h) {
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
  renderer.domElement.className = 'sky-fx';
  layer.append(renderer.domElement);

  const scene = new THREE.Scene();
  // Top 0 and bottom h, so scene y matches screen y.
  const camera = new THREE.OrthographicCamera(0, w, 0, h, -1000, 1000);
  scene.add(new THREE.AmbientLight(0xffffff, 1.1));
  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(-1, -2, 3);
  scene.add(sun);

  const ball = new THREE.IcosahedronGeometry(1, 2);
  const chunk = new THREE.BoxGeometry(1, 1, 1);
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

  const fireball = (x, y, size, delay) => add(ball, flat(FIRE_HOT), x, y, 520, delay, (mesh, t) => {
    mesh.scale.setScalar(size * (.25 + .75 * easeOut(t)));
    mesh.material.color.copy(hot).lerp(cool, Math.min(1, t * 1.6));
    mesh.material.opacity = 1 - t * t;
  });
  const smoke = (x, y, size, delay) => {
    const angle = rand(0, Math.PI * 2);
    const drift = size * rand(.3, .7);
    add(ball, solid(SMOKE), x, y, 1000, delay + 120, (mesh, t) => {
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
    add(chunk, material, x, y, 750, delay, (mesh, t) => {
      mesh.position.set(x + Math.cos(angle) * reach * easeOut(t), y + Math.sin(angle) * reach * easeOut(t), 10);
      mesh.rotation.set(t * spin, t * spin * .7, 0);
      // Shrinks as it falls toward the ground, far below the camera.
      mesh.scale.setScalar(edge * (1 - t * .7));
      mesh.material.emissiveIntensity = 1 - t;
      mesh.material.opacity = Math.min(1, (1 - t) * 3);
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
      add(ball, solid(TRAIL), x, y, 520, 0, (mesh, t) => {
        mesh.scale.setScalar(2.5 + 5 * t);
        mesh.material.opacity = .55 * (1 - t);
      });
    },
    dispose() {
      cancelAnimationFrame(frame);
      pieces.forEach(piece => piece.mesh.material.dispose());
      [ball, chunk].forEach(geometry => geometry.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    }
  };
}
