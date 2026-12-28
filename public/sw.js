// QualPraia service worker: app shell + último snapshot de dados para uso offline.
// Só cacheia respostas same-origin, "basic", 200, de páginas, /data/*.json e estáticos.
// Nunca cacheia /api/*, /_vercel/* (Analytics/Speed Insights), cross-origin (tiles, unpkg) nem respostas opacas.
const CACHE = "qualpraia-v4";
const MAX_ENTRIES = 80;
const SHELL = ["/pt", "/es", "/en", "/ru", "/data/top5.json", "/data/pontos.json", "/brand/logo-icon.svg", "/brand/logo-b-lockup.svg"];
const CACHEABLE = (url, req) =>
  req.mode === "navigate" || url.pathname.startsWith("/data/") || url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/brand/") || url.pathname.startsWith("/fonts/");

self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });

async function trim(cache) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - MAX_ENTRIES; i++) await cache.delete(keys[i]);
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || req.headers.has("range")) return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/_vercel/") || url.pathname === "/sw.js") return;
  if (!CACHEABLE(url, req)) return;
  // network-first: dados frescos quando há sinal, último snapshot quando não há
  e.respondWith(
    fetch(req)
      .then((res) => {
        const noStore = /no-store|private/i.test(res.headers.get("cache-control") || "");
        if (res.ok && res.status === 200 && res.type === "basic" && !noStore) {
          const copy = res.clone();
          e.waitUntil(caches.open(CACHE).then((c) => c.put(req, copy).then(() => trim(c))));
        }
        return res;
      })
      .catch(() => caches.match(req).then((r) => {
        if (r) return r;
        if (req.mode !== "navigate") return Response.error();
        const segment = url.pathname.split("/")[1];
        const locale = ["pt", "es", "en", "ru"].includes(segment) ? segment : "pt";
        if (url.pathname !== "/" + locale) return Response.redirect("/" + locale, 302);
        return caches.match("/" + locale);
      })),
  );
});
