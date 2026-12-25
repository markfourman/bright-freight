// Lets Bright Freight open without internet. It always tries for the newest version first.
const NAME = "bright-freight-4e5fe0a378";
const FILES = ["./", "manifest.webmanifest", "privacy.html", "icon-192.png", "icon-512.png", "online.json"];
self.addEventListener("install", e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("bright-freight-") && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url), base = new URL("./", self.location);
  if (e.request.method !== "GET" || u.origin !== base.origin || !u.pathname.startsWith(base.pathname)) return;   // online play goes straight to the network
  const key = u.pathname.endsWith("/index.html") ? base.href : u.origin + u.pathname;
  e.respondWith((async () => {
    const cache = await caches.open(NAME), saved = await cache.match(key);
    const live = fetch(e.request.mode === "navigate" ? new Request(key, { cache: "no-cache" }) : e.request).then(r => { if (r.ok) { const copy = r.clone(); e.waitUntil(cache.put(key, copy)); } return r; });
    if (!saved) return live;
    live.catch(() => { });
    return Promise.race([live.then(r => r.ok ? r : saved, () => saved), new Promise(ok => setTimeout(() => ok(saved), 3000))]);
  })());
});
