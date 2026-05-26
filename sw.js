// ═══════════════════════════════════════════════
// AFFIRM — sw.js
// Service Worker: offline cache
// ═══════════════════════════════════════════════

const CACHE_NAME = 'affirm-v1';

const ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './css/cards.css',
  './css/panels.css',
  './css/onboarding.css',
  './js/data.js',
  './js/state.js',
  './js/cards.js',
  './js/streak.js',
  './js/notifications.js',
  './js/app.js',
  './manifest.json',
];

// Install: cache all assets
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// Activate: clean old caches
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch: cache-first strategy
self.addEventListener('fetch', (e) => {
  // Skip non-GET and cross-origin requests
  if (e.request.method !== 'GET') return;
  if (!e.request.url.startsWith(self.location.origin)) return;

  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(response => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(e.request, clone));
        return response;
      });
    })
  );
});