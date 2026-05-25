// Passive service worker to satisfy Chrome PWA rules without caching stale index.html or assets
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(keys.map(key => caches.delete(key)));
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  // Always fetch directly from the network to avoid serving stale compiled scripts
  event.respondWith(fetch(event.request));
});
