import { rand } from '../engine.js';
import { wantsPixels } from './modes.js';
import { spriteOf } from './pixels.js';

const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
const EMOJI_FONT = '100px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
const FIELD_DEPTH = 26;
const PX_PER_UNIT = 36;
const GRID_CELL = 2;
const GRID_SPEED = .012;
const BURST_MS = 520;
const HURT_MS = 200;
const CALM = { sky: 0x0b0410, grid: 0xff3e81 };
const STRUCK_TINT = 0xff5566;
const CHARGING_TINT = 0xffa040;
const RAGE = { sky: 0x2a0408, grid: 0xff5a2e };
let three;

function tintOf(punch, charging) {
  if (punch > 0) return STRUCK_TINT;
  return charging ? CHARGING_TINT : 0xffffff;
}

// Fetched on the first fight so visitors who never play never download it.
async function loadThree() {
  three ??= await import(THREE_URL);
  return three;
}

// Draws the fight as a 3D scene: the same game state, seen from behind the fighter on a neon grid.
// Resolves with the view, or undefined when WebGL is not available.
export async function createBossView(game) {
  let THREE;
  try {
    THREE = await loadThree();
  } catch {
    return undefined;
  }
  const { w, h, layer, boss, player } = game;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true });
  } catch {
    return undefined;
  }
  // Drawn small and scaled up, so the 3D scene has the same chunky pixels as the rest of the page.
  renderer.setPixelRatio(wantsPixels() ? 1 / 3 : Math.min(devicePixelRatio, 1.5));
  renderer.setSize(w, h);
  renderer.domElement.className = 'boss-canvas';
  layer.prepend(renderer.domElement);
  layer.classList.add('three');

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(CALM.sky);
  scene.fog = new THREE.Fog(CALM.sky, 18, 60);
  const camera = new THREE.PerspectiveCamera(58, w / h, .1, 300);
  const eye = new THREE.Vector3(0, 4.4, 7);
  const focus = new THREE.Vector3(0, 1.2, -9);
  camera.position.copy(eye);
  camera.lookAt(focus);
  camera.updateMatrixWorld();

  // Wide enough that the fighter's row spans the screen, so the fighter stays under the finger.
  const edge = new THREE.Vector3(1, .6, 0).project(camera);
  const fieldWidth = 2 / edge.x * .9;
  const worldX = x => (x / w - .5) * fieldWidth;
  const worldZ = y => (y / player.y - 1) * FIELD_DEPTH;

  const grid = new THREE.GridHelper(240, 240 / GRID_CELL, CALM.grid, CALM.grid);
  grid.material.transparent = true;
  grid.material.opacity = .55;
  scene.add(grid);
  const rails = [-1, 1].map(side => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(.08, .08, 120), new THREE.MeshBasicMaterial({ color: 0x49b8ff }));
    rail.position.set(side * fieldWidth / 2, .04, -50);
    scene.add(rail);
    return rail;
  });

  const starSpots = new Float32Array(900);
  for (let i = 0; i < starSpots.length; i += 3) {
    starSpots.set([rand(-120, 120), rand(4, 70), rand(-140, -40)], i);
  }
  const starShape = new THREE.BufferGeometry();
  starShape.setAttribute('position', new THREE.BufferAttribute(starSpots, 3));
  scene.add(new THREE.Points(starShape, new THREE.PointsMaterial({ color: 0xfff6db, size: .5, fog: false })));

  const sunArt = document.createElement('canvas');
  sunArt.width = 256;
  sunArt.height = 256;
  const sunPaint = sunArt.getContext('2d');
  const glow = sunPaint.createLinearGradient(0, 30, 0, 226);
  glow.addColorStop(0, '#ffe04a');
  glow.addColorStop(1, '#ff3e81');
  sunPaint.fillStyle = glow;
  sunPaint.arc(128, 128, 98, 0, Math.PI * 2);
  sunPaint.fill();
  sunPaint.globalCompositeOperation = 'destination-out';
  for (let y = 140; y < 226; y += 18) {
    sunPaint.fillRect(0, y, 256, 6);
  }
  sunArt.getContext('2d').imageSmoothingEnabled = false;
  const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(sunArt), fog: false, depthWrite: false }));
  sun.scale.set(60, 60, 1);
  sun.position.set(0, 16, -130);
  scene.add(sun);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.1, 1.6, 40),
    new THREE.MeshBasicMaterial({ color: 0xff4a6a, transparent: true, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = .06;
  scene.add(ring);

  const textures = new Map();
  const textureOf = glyph => {
    if (!textures.has(glyph)) {
      let texture;
      if (wantsPixels()) {
        texture = new THREE.TextureLoader().load(spriteOf(glyph));
        texture.magFilter = THREE.NearestFilter;
        texture.minFilter = THREE.NearestFilter;
      } else {
        const art = document.createElement('canvas');
        art.width = 128;
        art.height = 128;
        const paint = art.getContext('2d');
        paint.font = EMOJI_FONT;
        paint.textAlign = 'center';
        paint.textBaseline = 'middle';
        paint.fillText(glyph, 64, 72);
        texture = new THREE.CanvasTexture(art);
      }
      texture.colorSpace = THREE.SRGBColorSpace;
      textures.set(glyph, texture);
    }
    return textures.get(glyph);
  };
  const newSprite = () => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false }));
    scene.add(sprite);
    return sprite;
  };
  const discard = mesh => {
    scene.remove(mesh);
    mesh.material.dispose();
  };

  const sprites = new Map();
  const beams = new Map();
  let bursts = [];
  let frame = 0;
  let last = performance.now();
  let scroll = 0;
  let ascent = 0;

  // Keeps one sprite per game object, matching its emoji and size.
  const show = (item, x, y, z, spin) => {
    const glyph = item.node.textContent;
    if (!glyph || item.node.hidden) return;
    const entry = sprites.get(item) ?? { sprite: newSprite(), glyph: '' };
    sprites.set(item, entry);
    if (entry.glyph !== glyph) {
      entry.glyph = glyph;
      entry.sprite.material.map = textureOf(glyph);
      entry.sprite.material.needsUpdate = true;
    }
    const size = parseFloat(item.node.style.fontSize) / PX_PER_UNIT;
    entry.seen = true;
    entry.sprite.scale.set(size, size, 1);
    entry.sprite.position.set(x, y + size / 2, z);
    entry.sprite.material.rotation = spin;
  };

  const draw = now => {
    const dt = Math.min(now - last, 33);
    last = now;
    const raging = layer.classList.contains('rage');
    const mood = raging ? RAGE : CALM;
    scene.background.setHex(mood.sky);
    scene.fog.color.setHex(mood.sky);
    grid.material.color.setHex(mood.grid);
    rails.forEach(rail => rail.material.color.setHex(player.slow ? 0x9462f5 : 0x49b8ff));
    scroll = (scroll + dt * GRID_SPEED * (player.slow ? .3 : 1)) % GRID_CELL;
    grid.position.z = scroll;

    sprites.forEach(entry => { Object.assign(entry, { seen: false }); });
    const sinceEntry = now - game.enteredAt;
    const drop = Math.max(0, 1 - sinceEntry / 900) ** 2 * 26;
    ascent = boss.node.textContent === '😇' ? ascent + dt * .004 : 0;
    const punch = boss.hurt / HURT_MS;
    show(boss, worldX(boss.x) + punch * rand(-.25, .25), 1 + drop + ascent + Math.sin(now / 400) * .3, worldZ(boss.y) - punch * 1.6, Math.sin(boss.clock / 300) * .1 + punch * rand(-.2, .2));
    const bossSprite = sprites.get(boss)?.sprite;
    const gloat = boss.gloating ? .8 + Math.sin(now / 90) * .25 : 0;
    bossSprite?.scale.multiplyScalar(1.5 + punch * .25 + gloat);
    bossSprite?.material.color.setHex(tintOf(punch, boss.charging));
    show(player, worldX(player.x), 0, 0, player.stun ? now / 90 : 0);
    show(game.side, worldX(game.side.x), 0, .6, 0);
    game.shots.forEach(shot => show(shot, worldX(shot.x), .5, worldZ(shot.y), shot.y / 30));
    game.hazards.forEach(hazard => show(hazard, worldX(hazard.x), hazard.high ? 3.2 : .4, worldZ(hazard.y), hazard.shootable ? 0 : hazard.y / 40));
    game.drops.forEach(item => show(item, worldX(item.x), .5 + Math.sin(now / 200 + item.x) * .25, worldZ(item.y), 0));
    game.corks.forEach(cork => show(cork, worldX(cork.x), .8, worldZ(cork.y), now / 120));
    sprites.forEach((entry, item) => {
      if (entry.seen) return;
      discard(entry.sprite);
      sprites.delete(item);
    });

    const liveBeams = new Set(game.beams);
    game.beams.forEach(beam => {
      if (!beams.has(beam)) {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xff4a6a, transparent: true }));
        scene.add(wall);
        beams.set(beam, wall);
      }
      const wall = beams.get(beam);
      const far = worldZ(beam.top);
      const live = beam.left <= 0;
      const height = live ? 5 : .08;
      wall.scale.set(beam.width / w * fieldWidth, height, -far + 1);
      wall.position.set(worldX(beam.x), height / 2, (far + 1) / 2);
      wall.material.opacity = live ? .75 : .28;
    });
    beams.forEach((wall, beam) => {
      if (liveBeams.has(beam)) return;
      discard(wall);
      beams.delete(beam);
    });

    ring.visible = Boolean(boss.slam) && boss.slam.stage !== 'rise';
    if (boss.slam) ring.position.set(worldX(boss.slam.x), .06, 0);
    ring.material.opacity = .5 + Math.sin(now / 60) * .4;

    bursts = bursts.filter(spark => {
      const age = (now - spark.born) / BURST_MS;
      if (age >= 1) {
        discard(spark.sprite);
        return false;
      }
      spark.sprite.position.addScaledVector(spark.drift, dt);
      spark.sprite.material.opacity = 1 - age;
      return true;
    });

    const jolt = game.shake > 0 || raging ? .12 : 0;
    camera.position.set(eye.x + rand(-jolt, jolt), eye.y + rand(-jolt, jolt), eye.z);
    camera.lookAt(focus);
    renderer.render(scene, camera);
    frame = requestAnimationFrame(draw);
  };
  frame = requestAnimationFrame(draw);

  return {
    // Emoji sparks flying out from a spot on the field.
    burst({ x, y }, glyphs, count) {
      for (let i = 0; i < count; i++) {
        const sprite = newSprite();
        sprite.material.map = textureOf(glyphs[i % glyphs.length]);
        sprite.scale.set(.7, .7, 1);
        sprite.position.set(worldX(x), 1, worldZ(y));
        bursts.push({ sprite, born: performance.now(), drift: new THREE.Vector3(rand(-.006, .006), rand(.002, .009), rand(-.006, .006)) });
      }
    },
    dispose() {
      cancelAnimationFrame(frame);
      textures.forEach(texture => texture.dispose());
      renderer.dispose();
      // Browsers allow only a handful of live WebGL contexts.
      renderer.forceContextLoss();
      renderer.domElement.remove();
      layer.classList.remove('three');
    }
  };
}
