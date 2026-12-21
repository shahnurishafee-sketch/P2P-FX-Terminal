const CACHE_NAME = 'p2p-fx-terminal-v8';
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

// Background Periodic Sync: Check Red-Folder News even when app is in background
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'p2p-refresh-rates') {
    event.waitUntil(checkBackgroundNewsAlert());
  }
});

async function checkBackgroundNewsAlert() {
  try {
    const res = await fetch('https://faireconomy.media');
    if (!res.ok) return;
    const events = await res.json();
    const nowMs = Date.now();
    for (const ev of events) {
      if ((ev.impact || '').toUpperCase() !== 'HIGH' || !ev.date) continue;
      const diffMins = Math.round((new Date(ev.date).getTime() - nowMs) / 60000);
      if (diffMins > 0 && diffMins <= 15) {
        await self.registration.showNotification('🚨 Red-Folder News in ' + diffMins + 'm', {
          body: ev.country + ' • ' + ev.title + ' — High volatility ahead.',
          icon: '/P2P-FX-Terminal/icon-192.png',
          badge: '/P2P-FX-Terminal/icon-192.png',
          vibrate:,
          tag: 'p2p-bg-news-' + ev.title,
          data: { url: '/P2P-FX-Terminal/dashboard.html' }
        });
        break;
      }
    }
  } catch (e) {}
}

// Tap Notification -> Open or Focus Terminal App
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
