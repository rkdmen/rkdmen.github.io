const SVG_NS = 'http://www.w3.org/2000/svg';
// Four greens, darkest to lightest, as the red, green and blue steps of a posterize filter.
const PALETTE = { R: '.06 .19 .55 .61', G: '.22 .38 .67 .74', B: '.06 .19 .06 .06' };

// Display modes a visitor can switch in the arcade. `fallback` is the state before they ever choose.
export const MODES = [
  { key: 'mode-2bit', glyph: '👾', fallback: false },
  { key: 'mode-3d', glyph: '🧊', fallback: true }
];
const [TWO_BIT, THREE_D] = MODES;

export function isOn(mode) {
  const saved = localStorage.getItem(mode.key);
  return saved === null ? mode.fallback : saved === '1';
}

export function toggle(mode) {
  localStorage.setItem(mode.key, isOn(mode) ? '0' : '1');
  applyTwoBit();
}

export const wants3d = () => isOn(THREE_D);

function paletteFilter() {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'two-bit-filter');
  svg.innerHTML = `<filter id="two-bit" color-interpolation-filters="sRGB">
    <feColorMatrix type="saturate" values="0"/>
    <feComponentTransfer>${Object.entries(PALETTE).map(([channel, steps]) => `<feFunc${channel} type="discrete" tableValues="${steps}"/>`).join('')}</feComponentTransfer>
  </filter>`;
  return svg;
}

// The whole page, games included, drops to four shades of green.
export function applyTwoBit() {
  if (!document.querySelector('.two-bit-filter')) document.body.append(paletteFilter());
  document.documentElement.classList.toggle('two-bit', isOn(TWO_BIT));
}
