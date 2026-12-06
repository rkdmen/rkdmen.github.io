// Known cards per deck, saved by question text so reordering cards keeps progress.
const keyOf = deck => `study-known:${deck}`;

export function loadKnown(deck) {
  try {
    const saved = JSON.parse(localStorage.getItem(keyOf(deck)) ?? '[]');
    return new Set(Array.isArray(saved) ? saved.filter(q => typeof q === 'string') : []);
  } catch {
    return new Set();
  }
}

export function saveKnown(deck, known) {
  localStorage.setItem(keyOf(deck), JSON.stringify([...known]));
}
