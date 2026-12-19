// Otomatik üretildi — Sırpça FSRS PWA Service Worker
const CACHE_PREFIX = "sirpca-pwa-";
const CACHE_NAME = CACHE_PREFIX + "43c4be4d130c";
const MEDYA_CACHE = "sirpca-medya-v1";
const ASSETS = ["./", "./index.html", "./icerik.json", "./ses.js", "./animasyon.js", "./alt-konular.json", "./baglam.json", "./beceri-haritasi.json", "./beceri.js", "./yontem.js", "./planlayici.js", "./sinav_performans.js", "./yz.js", "./sozluk.js", "./calisma.js", "./okuma.js", "./yazma.js", "./studyo.js", "./ilerleme.js", "./senkron.js", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png", "./gunluk/akis.js", "./gunluk/ders.html", "./gunluk/dersler.js", "./gunluk/stil.css"];

async function medyaYaniti(req, url) {
  const tamIstek = new Request(url.origin + url.pathname);
  const rangeBaslik = req.headers.get("Range");
  const cache = await caches.open(MEDYA_CACHE);
  const cached = await cache.match(tamIstek);
  if (cached) {
    if (!rangeBaslik) return cached;
    const buf = await cached.arrayBuffer();
    const toplam = buf.byteLength;
    const m = /^bytes=(\d*)-(\d*)$/.exec(rangeBaslik.trim());
    if (!m || (!m[1] && !m[2]) || toplam === 0) {
      return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${toplam}` } });
    }
    let bas = m[1] ? Number(m[1]) : Math.max(0, toplam - Number(m[2]));
    let bit = m[1] && m[2] ? Math.min(Number(m[2]), toplam - 1) : (m[1] ? toplam - 1 : toplam - 1);
    if (bas > bit || bas >= toplam) {
      return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${toplam}` } });
    }
    const parca = buf.slice(bas, bit + 1);
    const basliklar = new Headers(cached.headers);
    basliklar.set("Content-Range", `bytes ${bas}-${bit}/${toplam}`);
    basliklar.set("Content-Length", String(parca.byteLength));
    basliklar.set("Accept-Ranges", "bytes");
    return new Response(parca, { status: 206, statusText: "Partial Content", headers: basliklar });
  }
  if (rangeBaslik) {
    // <audio> küçük kart seslerini de Range ile ister: tamamını indirip sakla, sonra parçayı önbellekten ver
    // (böylece bir kez dinlenen kelime çevrimdışı da çalar).
    if (!url.pathname.includes("/medya/kart/")) return fetch(req);
    const tamYanit = await fetch(tamIstek);
    if (tamYanit.status !== 200) return tamYanit;
    await cache.put(tamIstek, tamYanit);
    return medyaYaniti(req, url);
  }
  const res = await fetch(req);
  if (res.status === 200) cache.put(tamIstek, res.clone());
  return res;
}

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
  if (url.pathname.endsWith("/medya/kart/dizin.json")) {
    // Ses dizini yeni kayıtlarla güncellenebilir: önce ağ, çevrimdışıyken önbellek.
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) { const copy = res.clone(); caches.open(MEDYA_CACHE).then((c) => c.put(url.origin + url.pathname, copy)); }
          return res;
        })
        .catch(() => caches.open(MEDYA_CACHE).then((c) => c.match(url.origin + url.pathname)).then((r) => r || Response.error())),
    );
    return;
  }
  if (url.pathname.includes("/medya/")) {
    event.respondWith(medyaYaniti(req, url));
    return;
  }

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
