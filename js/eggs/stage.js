import { makeStandIn } from '../engine.js';
import { onScreen } from '../gravity.js';
import { pixelate } from './pixels.js';

export const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

export function standIns(items) {
  return items.filter(onScreen).map(el => {
    const { ghost, rect } = makeStandIn(el);
    el.style.visibility = 'hidden';
    return { el, ghost, rect };
  });
}

export function restore(actors) {
  actors.forEach(({ el, ghost }) => {
    ghost.remove();
    el.style.visibility = '';
  });
}

export function stage() {
  const layer = document.createElement('div');
  layer.className = 'party-stage';
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  // In-app browsers (Instagram, Threads) drag their sheet down on a swipe unless the touch is cancelled.
  layer.addEventListener('touchmove', event => event.preventDefault(), { passive: false });
  return layer;
}

// A glyph centred on a point of the stage.
// Fades a finished scene out instead of cutting it.
export function retire(layer) {
  layer.style.pointerEvents = 'none';
  layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, fill: 'forwards' }).finished
    .catch(() => {})
    .then(() => layer.remove());
}

export function prop(layer, text, size, x, y) {
  const node = document.createElement('span');
  node.className = 'egg-prop';
  node.textContent = text;
  Object.assign(node.style, { fontSize: `${size}px`, left: `${x}px`, top: `${y}px` });
  layer.append(node);
  if (layer.closest('.fairway')) pixelate(node);
  return node;
}

export function element(parent, tag, name, text) {
  const node = document.createElement(tag);
  node.className = name;
  node.textContent = text;
  if (tag === 'button') node.type = 'button';
  parent.append(node);
  return node;
}

