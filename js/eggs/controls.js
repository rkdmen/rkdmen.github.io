import { particles } from '../engine.js';
import { stage, element } from './stage.js';
import { MODES, isOn, toggle } from './modes.js';

const [SIXTEEN_BIT] = MODES;

// A switch that shows its on or off state.
export function switchButton(row, glyph, isPressed, flip) {
  const button = element(row, 'button', '', glyph);
  button.setAttribute('aria-pressed', String(isPressed()));
  button.addEventListener('click', () => {
    flip();
    button.setAttribute('aria-pressed', String(isPressed()));
  });
  return button;
}

// The buttons down a game's right edge: 16-bit and ✕. `addExtras` adds the game's own between them.
// Returns the row and a promise that resolves on ✕.
export function gameControls(layer, addExtras) {
  const row = element(layer, 'div', 'game-controls', '');
  row.addEventListener('pointerdown', event => event.stopPropagation());
  switchButton(row, '👾', () => isOn(SIXTEEN_BIT), () => toggle(SIXTEEN_BIT));
  addExtras(row);
  const quit = new Promise(resolve => {
    const exit = element(row, 'button', '', '✕');
    exit.setAttribute('aria-label', 'Exit');
    exit.addEventListener('click', () => resolve(undefined));
  });
  return { row, quit };
}

// The result card over a finished game. Resolves true to play again, false to close.
export function finale({ glyph, score, isBest }) {
  const layer = stage();
  layer.classList.add('fairway', 'finale');
  const card = element(layer, 'div', 'finale-card', '');
  const badge = element(card, 'div', 'finale-glyph', glyph);
  element(card, 'div', 'finale-score', score);
  if (isBest) {
    element(card, 'div', 'finale-best', '🏆 New best');
    setTimeout(() => particles(badge, ['🎉', '✨', '⭐'], 14), 350);
  }
  const row = element(card, 'div', 'finale-actions', '');
  const again = element(row, 'button', '', '🔁');
  again.setAttribute('aria-label', 'Play again');
  const done = element(row, 'button', '', '✕');
  done.setAttribute('aria-label', 'Close');
  return new Promise(resolve => {
    const close = choice => {
      layer.style.pointerEvents = 'none';
      layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).finished
        .catch(() => {})
        .then(() => {
          layer.remove();
          resolve(choice);
        });
    };
    again.addEventListener('click', () => close(true));
    done.addEventListener('click', () => close(false));
  });
}
