const CACHE = "launch-hub-v6-0-4-zero-glitch-compositor-and-reels-safe-frame";
const PRECACHE_ASSETS = [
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
  if (u.includes("/api/") || u.includes("/live-room/") || u.includes("private-price-sheet.pdf") || u.includes("beacon.js") || u.includes("sw.js")) return;

  const isNavOrHtml = e.request.mode === "navigate" || /\/(index|boss|giveaways)?(\.html)?(\?|$)/i.test(new URL(u).pathname);
  if (isNavOrHtml) {
    e.respondWith(
      fetch(e.request, { cache: "no-store" })
        .then((res) => {
          if (res && res.ok && u.startsWith(self.location.origin)) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(e.request))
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
