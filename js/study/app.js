const nav = document.querySelector('.topics');
const guide = document.querySelector('.guide-body');
const card = document.querySelector('.card');
const count = document.querySelector('.count');

let deck = [];
let at = 0;
let flipped = false;

const topicOf = (topics, hash) => topics.find(topic => `#${topic.id}` === hash) ?? topics[0];

function el(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function showCard() {
  const { q, a } = deck[at];
  card.replaceChildren(el('small', flipped ? 'Answer' : 'Question'), el('p', flipped ? a : q));
  card.classList.toggle('flipped', flipped);
  count.textContent = `${at + 1} / ${deck.length}`;
}

function go(step) {
  at = (at + step + deck.length) % deck.length;
  flipped = false;
  showCard();
}

function shuffled(cards) {
  const copy = [...cards];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function render(topics) {
  const topic = topicOf(topics, location.hash);
  nav.querySelectorAll('a').forEach(link => {
    if (link.hash === `#${topic.id}`) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
  guide.replaceChildren(...topic.guide.map(({ heading, points }) => {
    const section = el('details', '');
    const list = el('ul', '');
    list.append(...points.map(point => el('li', point)));
    section.append(el('summary', heading), list);
    return section;
  }));
  deck = topic.cards;
  at = 0;
  flipped = false;
  showCard();
}

export function studyPage(topics) {
  nav.append(...topics.map(({ id, label }) => {
    const link = el('a', label);
    link.href = `#${id}`;
    return link;
  }));
  card.addEventListener('click', () => {
    flipped = !flipped;
    showCard();
  });
  document.querySelector('.prev').addEventListener('click', () => go(-1));
  document.querySelector('.next').addEventListener('click', () => go(1));
  document.querySelector('.shuffle').addEventListener('click', () => {
    deck = shuffled(deck);
    at = 0;
    flipped = false;
    showCard();
  });
  addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') {
      go(-1);
    } else if (event.key === 'ArrowRight') {
      go(1);
    }
  });
  addEventListener('hashchange', () => render(topics));
  render(topics);
}
