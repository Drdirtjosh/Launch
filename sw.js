const CACHE = "launch-hub-v5-1-2-0-videos-in-place";
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || e.request.url.includes('/api/') || e.request.url.includes('/live-room/')) return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
