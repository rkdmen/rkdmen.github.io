const SVG_NS = 'http://www.w3.org/2000/svg';
const PIXEL = 3;
// Six brightness steps per colour channel.
const SHADES = '0 .2 .4 .6 .8 1';

// Display modes a visitor can switch in the arcade. `fallback` is the state before they ever choose.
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

// Keeps one sample per PIXEL-sized cell and grows it to fill the cell, then cuts the colours down to a console palette.
function pixelFilter() {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'pixel-filter');
  svg.innerHTML = `<filter id="sixteen-bit" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feFlood x="1" y="1" width="1" height="1"/>
    <feComposite width="${PIXEL}" height="${PIXEL}"/>
    <feTile result="grid"/>
    <feComposite in="SourceGraphic" in2="grid" operator="in"/>
    <feMorphology operator="dilate" radius="${(PIXEL - 1) / 2}"/>
    <feComponentTransfer>${['R', 'G', 'B'].map(channel => `<feFunc${channel} type="discrete" tableValues="${SHADES}"/>`).join('')}</feComponentTransfer>
    <feColorMatrix type="saturate" values="1.35"/>
  </filter>`;
  return svg;
}

// The whole page, games included, is redrawn in chunky pixels and a reduced palette.
export function applySixteenBit() {
  if (!document.querySelector('.pixel-filter')) document.body.append(pixelFilter());
  document.documentElement.classList.toggle('sixteen-bit', wantsPixels());
}
