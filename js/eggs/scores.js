const RECENT = 10;

const read = key => Number(localStorage.getItem(key)) || 0;
const isPlay = play => Number.isFinite(play?.at) && Number.isFinite(play?.result);

function readJson(key) {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
}

export const bestOf = game => read(`best-${game}`);

// For games where fewer strokes, shots, gates or seconds is better.
export function keepLowest(game, result) {
  if (!result) return;
  const best = bestOf(game);
  if (!best || result < best) localStorage.setItem(`best-${game}`, String(result));
}

export function keepHighest(game, result) {
  if (result > bestOf(game)) localStorage.setItem(`best-${game}`, String(result));
}

// How often a game has been played, its running total, and its latest results, newest first.
export function historyOf(game) {
  const saved = readJson(`history-${game}`);
  return {
    plays: Number.isFinite(saved?.plays) ? saved.plays : 0,
    total: Number.isFinite(saved?.total) ? saved.total : 0,
    recent: Array.isArray(saved?.recent) ? saved.recent.filter(isPlay) : []
  };
}

export function record(game, result) {
  if (!result) return;
  const { plays, total, recent } = historyOf(game);
  localStorage.setItem(`history-${game}`, JSON.stringify({
    plays: plays + 1,
    total: total + result,
    recent: [{ at: Date.now(), result }, ...recent].slice(0, RECENT)
  }));
}

