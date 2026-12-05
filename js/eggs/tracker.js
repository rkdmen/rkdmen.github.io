import { element } from './stage.js';

const FOUND_KEY = 'eggs-found';

function savedFinds(ids) {
  try {
    const saved = JSON.parse(localStorage.getItem(FOUND_KEY) ?? '[]');
    return new Set(Array.isArray(saved) ? saved.filter(id => ids.includes(id)) : []);
  } catch {
    return new Set();
  }
}

// A corner badge counting the easter eggs this visitor has found. Returns the function that records a find.
export function createTracker(ids, onOpen) {
  const found = savedFinds(ids);
  const badge = element(document.body, 'button', 'egg-tracker', '');
  badge.setAttribute('aria-label', 'Easter eggs found');
  badge.addEventListener('click', onOpen);
  const render = () => {
    const complete = found.size === ids.length;
    badge.hidden = found.size === 0;
    badge.textContent = `${complete ? '👑' : '🥚'} ${found.size}/${ids.length}`;
    document.documentElement.classList.toggle('all-found', complete);
  };
  render();
  return id => {
    if (!ids.includes(id) || found.has(id)) return;
    found.add(id);
    localStorage.setItem(FOUND_KEY, JSON.stringify([...found]));
    render();
    badge.animate([{ scale: 1 }, { scale: 1.5 }, { scale: 1 }], { duration: 450 });
  };
}
