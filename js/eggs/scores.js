const read = key => Number(localStorage.getItem(key)) || 0;

export const bestOf = game => read(`best-${game}`);

// For games where fewer strokes, shots, gates or seconds is better.
export function keepLowest(game, result) {
  if (!result) return;
  const best = bestOf(game);
  if (!best || result < best) localStorage.setItem(`best-${game}`, String(result));
}
