import { reducedMotion } from '../engine.js';
import { stage, element } from './stage.js';
import { MODES, isOn, toggle } from './modes.js';

// A menu of every game with its best result, and the display mode switches. Resolves with the tapped game, or undefined when closed.
export function openArcade(games) {
  if (reducedMotion.matches) return Promise.resolve(undefined);
  return new Promise(resolve => {
    const layer = stage();
    layer.classList.add('fairway', 'boss-arena');
    const menu = element(layer, 'div', 'boss-pick', '');
    const close = game => {
      layer.remove();
      resolve(game);
    };
    games.forEach(game => {
      const best = game.best();
      const entry = element(menu, 'button', '', game.glyph);
      element(entry, 'small', '', best ? `🏆 ${best}` : '·');
      entry.addEventListener('click', () => close(game));
    });
    const switches = element(layer, 'div', 'boss-pick arcade-modes', '');
    MODES.forEach(mode => {
      const button = element(switches, 'button', '', mode.glyph);
      button.setAttribute('aria-pressed', String(isOn(mode)));
      button.addEventListener('click', () => {
        toggle(mode);
        button.setAttribute('aria-pressed', String(isOn(mode)));
      });
    });
    element(layer, 'button', 'boss-button boss-exit', '✕').addEventListener('click', () => close(undefined));
  });
}
