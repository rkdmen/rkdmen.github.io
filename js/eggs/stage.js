import { makeStandIn } from '../engine.js';
import { onScreen } from '../gravity.js';
import { pixelate } from './pixels.js';
import { wantsPixels } from './modes.js';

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
  return layer;
}

// A glyph centred on a point of the stage.
export function prop(layer, text, size, x, y) {
  const node = document.createElement('span');
  node.className = 'egg-prop';
  node.textContent = text;
  Object.assign(node.style, { fontSize: `${size}px`, left: `${x}px`, top: `${y}px` });
  layer.append(node);
  if (wantsPixels() && layer.closest('.fairway')) pixelate(node);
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

// A ✕ in the corner of a game. Resolves when it is tapped.
export function exitButton(layer) {
  return new Promise(resolve => {
    const exit = element(layer, 'button', 'boss-button boss-exit', '✕');
    exit.setAttribute('aria-label', 'Exit');
    exit.addEventListener('pointerdown', event => event.stopPropagation());
    exit.addEventListener('click', () => resolve(undefined));
  });
}
