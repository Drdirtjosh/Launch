const CACHE = "launch-hub-v5-7-7-clean-video-stage";
const PRECACHE_ASSETS = [
  "./",
  "./index.html",
  "./boss.html",
  "./manifest.json",
  "./boss-manifest.json",
  "./apple-touch-icon.png",
  "./giveaways-apple-touch-icon.png",
  "./giveaways-icon-192.png",
  "./giveaways-icon-512.png",
  "./icon-192.png",
  "./icon-512.png",
  "./favicon-32.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const u = e.request.url;
  if (u.includes("/api/") || u.includes("/live-room/") || u.includes("private-price-sheet.pdf") || u.includes("beacon.js")) return;

  const isIcon = /\/(giveaways-apple-touch-icon|giveaways-icon-192|giveaways-icon-512|apple-touch-icon|icon-192|icon-512|favicon-32)\.png(\?|$)/i.test(u);
  if (isIcon) {
    e.respondWith(
      caches.match(e.request).then((hit) => {
        const net = fetch(e.request).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
          }
          return res;
        }).catch(() => hit);
        return hit || net;
      })
    );
    return;
  }

  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res && res.ok && u.startsWith(self.location.origin)) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
