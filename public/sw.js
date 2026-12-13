// QualPraia service worker: app shell + último snapshot de dados para uso offline.
const CACHE = "qualpraia-v2";
const SHELL = ["/pt", "/es", "/en", "/ru", "/data/top5.json", "/data/pontos.json", "/brand/logo-icon.svg", "/brand/logo-b-lockup.svg"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  // Vercel Analytics / Speed Insights: nunca interceptar nem cachear
  if (new URL(req.url).pathname.startsWith("/_vercel/")) return;
  // network-first: dados frescos quando há sinal, último snapshot quando não há
  e.respondWith(fetch(req).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return res; }).catch(() => caches.match(req).then((r) => r || caches.match("/pt"))));
});
