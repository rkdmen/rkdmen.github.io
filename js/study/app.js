import { loadKnown, saveKnown } from './progress.js';
import '../offline.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

function button(className, text, label) {
  const node = el('button', className, text);
  node.type = 'button';
  node.setAttribute('aria-label', label);
  return node;
}

function shuffled(cards) {
  const copy = [...cards];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const topicOf = (topics, hash) => topics.find(topic => `#${topic.id}` === hash) ?? topics[0];

// The page's markup, shared by every deck.
function buildPage({ icon, name }) {
  const main = el('main', 'study', '');
  const header = el('header', '', '');
  const home = el('a', 'home', '←');
  home.href = '../';
  home.setAttribute('aria-label', 'Home');
  const title = el('h1', '', ` ${name}`);
  title.prepend(el('span', 'mono', icon));
  header.append(home, title);
  const nav = el('nav', 'topics', '');
  nav.setAttribute('aria-label', 'Topics');
  const guide = el('div', 'guide-body', '');
  const card = button('card', '', 'Flip card');
  card.setAttribute('aria-live', 'polite');
  const meter = el('div', 'meter', '');
  const meterFill = el('i', '', '');
  meter.append(meterFill);
  const known = el('span', 'known', '');
  const count = el('span', 'count', '');
  const ui = {
    nav, guide, card, meterFill, known, count,
    prev: button('prev', '←', 'Previous card'),
    next: button('next', '→', 'Next card'),
    shuffle: button('shuffle', '🔀', 'Shuffle'),
    again: button('again', '🔁 Again', 'Study again'),
    gotIt: button('got-it', '✅ Got it', 'Mark as known'),
    reset: button('reset', 'Study all again', 'Reset progress for this topic')
  };
  const rate = el('div', 'rate', '');
  rate.append(ui.again, ui.gotIt);
  const controls = el('div', 'card-controls', '');
  controls.append(ui.prev, count, ui.next, ui.shuffle);
  const progress = el('div', 'progress', '');
  progress.append(meter, known);
  main.append(
    header,
    nav,
    el('h2', '', 'Guide'),
    guide,
    el('h2', '', 'Flashcards'),
    progress,
    card,
    rate,
    ui.reset,
    controls
  );
  document.body.append(main);
  return ui;
}

function guideSection({ heading, points }) {
  const section = el('details', '', '');
  const list = el('ul', '', '');
  list.append(...points.map(point => el('li', '', point)));
  section.append(el('summary', '', heading), list);
  return section;
}

// A study page: guide sections plus flashcards. "Got it" saves a card as known so it leaves the queue.
export function studyPage({ deck, icon, name, topics }) {
  const ui = buildPage({ icon, name });
  const known = loadKnown(deck);
  let topic = topics[0];
  let queue = [];
  let at = 0;
  let flipped = false;

  const showCard = () => {
    const done = topic.cards.filter(({ q }) => known.has(q)).length;
    ui.meterFill.style.width = `${(done / topic.cards.length) * 100}%`;
    ui.known.textContent = `${done} / ${topic.cards.length} known`;
    const finished = queue.length === 0;
    ui.card.disabled = finished;
    ui.reset.hidden = !finished;
    [ui.again, ui.gotIt, ui.prev, ui.next, ui.shuffle].forEach(control => { control.disabled = finished; });
    if (finished) {
      ui.card.classList.remove('flipped');
      ui.card.replaceChildren(el('small', '', 'Done'), el('p', '', `All ${topic.cards.length} cards known 🎉`));
      ui.count.textContent = '';
      return;
    }
    const { q, a } = queue[at];
    ui.card.replaceChildren(el('small', '', flipped ? 'Answer' : 'Question'), el('p', '', flipped ? a : q));
    ui.card.classList.toggle('flipped', flipped);
    ui.count.textContent = `${at + 1} / ${queue.length}`;
  };
  const go = step => {
    at = (at + step + queue.length) % queue.length;
    flipped = false;
    showCard();
  };
  const studyQueue = () => topic.cards.filter(({ q }) => !known.has(q));
  const startQueue = cards => {
    queue = cards;
    at = 0;
    flipped = false;
    showCard();
  };
  const render = () => {
    topic = topicOf(topics, location.hash);
    ui.nav.querySelectorAll('a').forEach(link => {
      if (link.hash === `#${topic.id}`) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
    ui.guide.replaceChildren(...topic.guide.map(guideSection));
    startQueue(studyQueue());
  };
  // Moves the current card to the back of the queue.
  const again = () => {
    queue = [...queue.slice(0, at), ...queue.slice(at + 1), queue[at]];
    at %= queue.length;
    flipped = false;
    showCard();
  };
  const gotIt = () => {
    known.add(queue[at].q);
    saveKnown(deck, known);
    queue = queue.filter((_, i) => i !== at);
    at = queue.length ? at % queue.length : 0;
    flipped = false;
    showCard();
  };
  const reset = () => {
    topic.cards.forEach(({ q }) => known.delete(q));
    saveKnown(deck, known);
    startQueue(studyQueue());
  };

  ui.nav.append(...topics.map(({ id, label }) => {
    const link = el('a', '', label);
    link.href = `#${id}`;
    return link;
  }));
  ui.card.addEventListener('click', () => {
    flipped = !flipped;
    showCard();
  });
  ui.prev.addEventListener('click', () => go(-1));
  ui.next.addEventListener('click', () => go(1));
  ui.shuffle.addEventListener('click', () => startQueue(shuffled(queue)));
  ui.again.addEventListener('click', again);
  ui.gotIt.addEventListener('click', gotIt);
  ui.reset.addEventListener('click', reset);
  addEventListener('keydown', event => {
    if (queue.length === 0) {
      return;
    }
    if (event.key === 'ArrowLeft') {
      go(-1);
    } else if (event.key === 'ArrowRight') {
      go(1);
    }
  });
  addEventListener('hashchange', render);
  render();
}
