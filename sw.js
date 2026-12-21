const CACHE_NAME = 'p2p-fx-terminal-v7';
const CORE_ASSETS = [
  '/P2P-FX-Terminal/',
  '/P2P-FX-Terminal/index.html',
  '/P2P-FX-Terminal/auth.html',
  '/P2P-FX-Terminal/dashboard.html',
  '/P2P-FX-Terminal/manifest.json',
  '/P2P-FX-Terminal/gold-bull-bear.png',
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

// Handle Incoming Web Push Payloads (Background Delivery)
self.addEventListener('push', (event) => {
  let data = { title: 'P2P FX Terminal Alert', body: 'New market or trading guard alert.' };
  try {
    if (event.data) data = Object.assign(data, event.data.json());
  } catch (e) {
    if (event.data) data.body = event.data.text();
  }

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: '/P2P-FX-Terminal/icon-192.png',
      badge: '/P2P-FX-Terminal/icon-192.png',
      vibrate:,
      tag: data.tag || 'p2p-fx-alert',
      renotify: true,
      data: { url: '/P2P-FX-Terminal/dashboard.html' }
    })
  );
});

// Tap Push Notification -> Open or Focus Dashboard App
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || '/P2P-FX-Terminal/dashboard.html';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes('dashboard.html') && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});
