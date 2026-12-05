// Display modes a visitor can switch inside the games. `fallback` is the state before they ever choose.
export const MODES = [
  { key: 'mode-16bit', glyph: '👾', fallback: false },
  { key: 'mode-3d', glyph: '🧊', fallback: true }
];
const [SIXTEEN_BIT, THREE_D] = MODES;

export function isOn(mode) {
  const saved = localStorage.getItem(mode.key);
  return saved === null ? mode.fallback : saved === '1';
}

export function toggle(mode) {
  localStorage.setItem(mode.key, isOn(mode) ? '0' : '1');
  applySixteenBit();
}

export const wants3d = () => isOn(THREE_D);
export const wantsPixels = () => isOn(SIXTEEN_BIT);

// Games draw their glyphs as pixel sprites and their scenery in flat blocks.
export function applySixteenBit() {
  document.documentElement.classList.toggle('sixteen-bit', wantsPixels());
}
