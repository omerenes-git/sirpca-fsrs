// Otomatik üretildi — Sırpça FSRS PWA Service Worker
const CACHE_PREFIX = "sirpca-pwa-";
const CACHE_NAME = CACHE_PREFIX + "d6c185bf2f1c";
const ASSETS = ["./", "./index.html", "./icerik.json", "./ses.js", "./baglam.json", "./beceri-haritasi.json", "./beceri.js", "./planlayici.js", "./sinav_performans.js", "./yz.js", "./sozluk.js", "./calisma.js", "./okuma.js", "./yazma.js", "./studyo.js", "./ilerleme.js", "./senkron.js", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png", "./gunluk/akis.js", "./gunluk/ders.html", "./gunluk/dersler.js", "./gunluk/stil.css"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes("/api/")) return;

  if (req.mode === "navigate" && !url.pathname.endsWith("/gunluk/ders.html")) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put("./index.html", copy));
          }
          return res;
        })
        .catch(() => caches.match("./index.html").then((r) => r || caches.match("./"))),
    );
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return res;
      });
    }),
  );
});
