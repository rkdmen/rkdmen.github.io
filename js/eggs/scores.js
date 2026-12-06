const read = key => Number(localStorage.getItem(key)) || 0;

export const bestOf = game => read(`best-${game}`);

// For games where fewer strokes or gates is better.
export function keepLowest(game, result) {
  if (!result) return;
  const best = bestOf(game);
  if (!best || result < best) localStorage.setItem(`best-${game}`, String(result));
}

export function keepHighest(game, result) {
  if (result > bestOf(game)) localStorage.setItem(`best-${game}`, String(result));
}
