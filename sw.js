// Bump to drop every old cache on the next visit.
const CACHE = 'kmj-v1';
const THREE_HOST = 'cdn.jsdelivr.net';

// Fetched in the background on the first visit so every page and game works offline afterwards.
// A file missing here is still cached the first time it loads.
const FILES = [
  '/', '/study/', '/wine/', '/whiskey/', '/coffee/', '/cocktails/', '/sake/',
  '/manifest.webmanifest', '/assets/favicon.ico', '/assets/icon-192.png', '/assets/icon-512.png', '/assets/apple-touch-icon.png',
  '/styles/index.css', '/styles/eggs.css', '/styles/study.css',
  '/js/index.js', '/js/layout.js', '/js/headline.js', '/js/offline.js', '/js/behaviors.js', '/js/celebration.js', '/js/decode.js',
  '/js/engine.js', '/js/flags.js', '/js/gravity.js', '/js/intro.js', '/js/matrix.js', '/js/rocket.js', '/js/stars.js', '/js/trails.js',
  '/js/eggs/acts.js', '/js/eggs/boss.js', '/js/eggs/boss3d.js', '/js/eggs/bossRoster.js', '/js/eggs/controls.js', '/js/eggs/fx3d.js',
  '/js/eggs/modes.js', '/js/eggs/page.js', '/js/eggs/pixels.js', '/js/eggs/scare.js', '/js/eggs/scores.js', '/js/eggs/shows.js',
  '/js/eggs/sound.js', '/js/eggs/stage.js', '/js/eggs/three.js', '/js/eggs/triggers.js',
  '/js/eggs/games/golf.js', '/js/eggs/games/run.js', '/js/eggs/games/shootout.js', '/js/eggs/games/sky.js',
  '/js/eggs/games/slalom.js', '/js/eggs/games/sushi.js',
  '/js/study/app.js', '/js/study/progress.js', '/js/study/decks/tech.js', '/js/study/decks/wine.js', '/js/study/decks/whiskey.js',
  '/js/study/decks/coffee.js', '/js/study/decks/cocktails.js', '/js/study/decks/sake.js'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => Promise.all(FILES.map(file => cache.add(file).catch(() => {})))));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});

// Serves from the cache at once and refreshes it from the network, so a deploy shows up on the next visit.
// Analytics and error reporting go straight to the network.
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || (url.origin !== location.origin && url.host !== THREE_HOST)) return;
  event.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(event.request, { ignoreSearch: true });
    const fresh = fetch(event.request).then(response => {
      if (response.ok) cache.put(event.request, response.clone());
      return response;
    });
    if (cached) {
      event.waitUntil(fresh.catch(() => {}));
      return cached;
    }
    return fresh;
  }));
});
