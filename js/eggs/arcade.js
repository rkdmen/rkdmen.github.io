import { reducedMotion } from '../engine.js';
import { stage, element } from './stage.js';
import { MODES, isOn, toggle } from './modes.js';
import { historyOf } from './scores.js';

const dateOf = time => new Date(time).toLocaleDateString(undefined, { month: 'numeric', day: 'numeric' });
const rounded = value => Math.round(value * 10) / 10;

// One block per game: best, times played, average, then the latest results with their dates.
function showHistory(layer, games, visits) {
  const page = element(layer, 'div', 'arcade-history', '');
  element(page, 'p', 'arcade-streak', `🔥 ${visits.streak} · 🏅 ${visits.longest}`);
  games.forEach(game => {
    const { plays, total, recent } = historyOf(game.id);
    const best = game.best();
    const block = element(page, 'section', '', '');
    const summary = plays ? `🏆 ${best ? game.format(best) : '·'} · 🎮 ${plays} · ⌀ ${game.format(rounded(total / plays))}` : '·';
    element(block, 'h3', '', `${game.glyph} ${summary}`);
    const list = element(block, 'ol', '', '');
    recent.forEach(play => {
      const entry = element(list, 'li', '', game.format(play.result));
      element(entry, 'small', '', dateOf(play.at));
    });
  });
  return page;
}

// A menu of every game with its best result, the display mode switches, and the play history.
// Resolves with the tapped game, or undefined when closed.
export function openArcade(games, visits) {
  if (reducedMotion.matches) return Promise.resolve(undefined);
  return new Promise(resolve => {
    const layer = stage();
    layer.classList.add('fairway', 'boss-arena', 'arcade');
    const menu = element(layer, 'div', 'boss-pick', '');
    const close = game => {
      layer.remove();
      resolve(game);
    };
    games.forEach(game => {
      const best = game.best();
      const entry = element(menu, 'button', '', game.glyph);
      element(entry, 'small', '', best ? `🏆 ${game.format(best)}` : '·');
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
    let history;
    const log = element(layer, 'button', 'boss-button arcade-log', '📜');
    log.addEventListener('click', () => {
      history = history ? history.remove() : showHistory(layer, games, visits);
      [menu, switches].forEach(node => { Object.assign(node, { hidden: Boolean(history) }); });
      log.textContent = history ? '🎮' : '📜';
    });
    element(layer, 'button', 'boss-button boss-exit', '✕').addEventListener('click', () => close(undefined));
  });
}
