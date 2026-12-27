const CACHE = "calcpass-v2";
const ASSETS = ["./calcpass.html", "./calcpass.webmanifest", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  e.respondWith(
    caches.match(e.request).then(r => {
      // Bei HTML immer Netzt prüfen (Cache-First mit Network-Fallback)
      if (e.request.mode === "navigate" || e.request.url.endsWith(".html")) {
        return fetch(e.request).then(resp => {
          const clone = resp.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
          return resp;
        }).catch(() => r);
      }
      return r || fetch(e.request);
    })
  );
});
