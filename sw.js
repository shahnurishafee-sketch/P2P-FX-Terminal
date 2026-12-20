const CACHE_NAME = 'p2p-fx-terminal-v4';
const CORE_ASSETS = [
  '/P2P-FX-Terminal/',
  '/P2P-FX-Terminal/index.html',
  '/P2P-FX-Terminal/auth.html',
  '/P2P-FX-Terminal/dashboard.html',
  '/P2P-FX-Terminal/manifest.json',
  '/P2P-FX-Terminal/icon-192.png',
  '/P2P-FX-Terminal/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});

// Background Sync & Periodic Sync handlers for PWABuilder + offline trade queue
self.addEventListener('sync', (event) => {
  if (event.tag === 'p2p-sync-trades') {
    event.waitUntil(Promise.resolve());
  }
});

self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'p2p-refresh-rates') {
    event.waitUntil(Promise.resolve());
  }
});
