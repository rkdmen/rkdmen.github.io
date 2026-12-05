const SPRITE_PX = 16;
const LEVELS = 6;
const EMOJI_FONT = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
const sprites = new Map();

const quantize = value => Math.round(value / 255 * (LEVELS - 1)) * (255 / (LEVELS - 1));

// The glyph drawn on a 16×16 grid with a six-step palette and hard-edged alpha, as an image URL.
// Drawn once per glyph; the page scales it up with nearest-neighbour sampling.
export function spriteOf(glyph) {
  if (!sprites.has(glyph)) {
    const art = document.createElement('canvas');
    art.width = SPRITE_PX;
    art.height = SPRITE_PX;
    const paint = art.getContext('2d', { willReadFrequently: true });
    paint.font = `${SPRITE_PX * .86}px ${EMOJI_FONT}`;
    paint.textAlign = 'center';
    paint.textBaseline = 'middle';
    paint.fillText(glyph, SPRITE_PX / 2, SPRITE_PX * .56);
    const image = paint.getImageData(0, 0, SPRITE_PX, SPRITE_PX);
    for (let i = 0; i < image.data.length; i += 4) {
      const solid = image.data[i + 3] > 110;
      image.data[i] = quantize(image.data[i] / Math.max(image.data[i + 3] / 255, .01));
      image.data[i + 1] = quantize(image.data[i + 1] / Math.max(image.data[i + 3] / 255, .01));
      image.data[i + 2] = quantize(image.data[i + 2] / Math.max(image.data[i + 3] / 255, .01));
      image.data[i + 3] = solid ? 255 : 0;
    }
    paint.putImageData(image, 0, 0);
    sprites.set(glyph, art.toDataURL());
  }
  return sprites.get(glyph);
}

// Shows a stage glyph as its pixel sprite, and keeps it in step when the glyph changes.
export function pixelate(node) {
  const swap = () => {
    const glyph = node.textContent.trim();
    node.style.setProperty('--sprite', glyph ? `url("${spriteOf(glyph)}")` : 'none');
  };
  swap();
  new MutationObserver(swap).observe(node, { childList: true, characterData: true, subtree: true });
}
