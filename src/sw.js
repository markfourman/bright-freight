// Lets Bright Freight open without internet. It always tries for the newest version first.
const NAME = "bright-freight-VERSION";
const FILES = ["./", "manifest.webmanifest", "privacy.html", "icon-192.png", "icon-512.png", "online.json"];
// Pictures keep their own box, so a new version only downloads the ones that changed.
const BOX = "bright-freight-pics", PICS = [/*PICS*/];
self.addEventListener("install", e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("bright-freight-") && k !== NAME && k !== BOX).map(k => caches.delete(k)))).then(async () => { const box = await caches.open(BOX), keep = new Set(PICS.map(p => new URL(p, self.location).href)); for (const r of await box.keys()) if (!keep.has(r.url)) await box.delete(r); }).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url), base = new URL("./", self.location);
  if (e.request.method !== "GET" || u.origin !== base.origin || !u.pathname.startsWith(base.pathname)) return;   // online play goes straight to the network
  if (u.pathname.startsWith(base.pathname + "pics/")) return e.respondWith(caches.open(BOX).then(async box => await box.match(u.href) || fetch(e.request).then(r => { if (r.ok) e.waitUntil(box.put(u.href, r.clone()).catch(() => { })); return r; })));
  const key = u.pathname.endsWith("/index.html") ? base.href : u.origin + u.pathname;
  e.respondWith((async () => {
    const cache = await caches.open(NAME), saved = await cache.match(key);
    const live = fetch(e.request.mode === "navigate" ? new Request(key, { cache: "no-cache" }) : e.request).then(r => { if (r.ok) { const copy = r.clone(); e.waitUntil(cache.put(key, copy)); } return r; });
    if (!saved) return live;
    live.catch(() => { });
    return Promise.race([live.then(r => r.ok ? r : saved, () => saved), new Promise(ok => setTimeout(() => ok(saved), 3000))]);
  })());
});
