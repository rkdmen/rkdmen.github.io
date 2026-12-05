import { element } from './stage.js';
import { MODES, isOn, toggle } from './modes.js';
import { historyOf } from './scores.js';

const [SIXTEEN_BIT] = MODES;
const dateOf = time => new Date(time).toLocaleDateString(undefined, { month: 'numeric', day: 'numeric' });
const rounded = value => Math.round(value * 10) / 10;

// Best, times played, average, and the latest results with their dates, over the game.
function historyPanel(layer, { id, best, format }) {
  const panel = element(layer, 'div', 'game-history', '');
  const { plays, total, recent } = historyOf(id);
  const top = best();
  element(panel, 'h3', '', plays ? `🏆 ${top ? format(top) : '·'} · 🎮 ${plays} · ⌀ ${format(rounded(total / plays))}` : 'No games yet');
  const list = element(panel, 'ol', '', '');
  recent.forEach(play => {
    const entry = element(list, 'li', '', format(play.result));
    element(entry, 'small', '', dateOf(play.at));
  });
  return panel;
}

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

// The buttons down a game's right edge: history, 16-bit and ✕. `addExtras` adds the game's own between them.
// Returns the row and a promise that resolves on ✕.
export function gameControls(layer, game, addExtras) {
  const row = element(layer, 'div', 'game-controls', '');
  row.addEventListener('pointerdown', event => event.stopPropagation());
  let panel;
  const log = element(row, 'button', '', '📜');
  log.addEventListener('click', () => {
    panel = panel ? panel.remove() : historyPanel(layer, game);
    log.textContent = panel ? '🎮' : '📜';
  });
  switchButton(row, '👾', () => isOn(SIXTEEN_BIT), () => toggle(SIXTEEN_BIT));
  addExtras(row);
  const quit = new Promise(resolve => {
    const exit = element(row, 'button', '', '✕');
    exit.setAttribute('aria-label', 'Exit');
    exit.addEventListener('click', () => resolve(undefined));
  });
  return { row, quit };
}
