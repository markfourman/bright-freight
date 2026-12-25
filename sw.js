// Lets Bright Freight open without internet. It always tries for the newest version first.
const NAME = "bright-freight-8949599afb";
const FILES = ["./", "manifest.webmanifest", "privacy.html", "icon-192.png", "icon-512.png", "online.json"];
// Pictures keep their own box, so a new version only downloads the ones that changed.
const BOX = "bright-freight-pics", PICS = ["pics/warehouse-XQTADNMW.webp", "pics/yard-NOZT4P6A.webp", "pics/harbour-DWRK6JXO.webp", "pics/forge-OZ7B4OJO.webp", "pics/pass-PLUGW5KJ.webp", "pics/tower-6NANLFYF.webp", "pics/quarry-362YN6QU.webp", "pics/tunnel-JZI4WBLQ.webp", "pics/swipes-angry-KJ6WK6GC.webp", "pics/swipes-friend-2GRXS6ON.webp", "pics/midnight-angry-SGN3BID5.webp", "pics/midnight-friend-4WAZB4J4.webp", "pics/pallet-3TJ4JPMB.webp", "pics/midnight-DZ72LBOM.webp", "pics/ray-WIIP6F5J.webp", "pics/swipes-HKLZKAYE.webp", "pics/pinch-UIPQEWHZ.webp", "pics/spike-F6JHM7JB.webp", "pics/spike-angry-PASCVJKU.webp", "pics/spike-friend-UEX3IQJQ.webp", "pics/pallet-angry-H2POQF67.webp", "pics/pinch-angry-XUQYYTOG.webp", "pics/pallet-friend-TNI2ASFZ.webp", "pics/pinch-friend-QTHYZHKM.webp", "pics/cerberus-EOEIPW5T.webp", "pics/cerberus-angry-7WHAX7CL.webp", "pics/cerberus-friend-TJQFRYIU.webp", "pics/ymir-W6WVS7OF.webp", "pics/ymir-angry-3NVBKY3Z.webp", "pics/ymir-friend-D26IGEHN.webp", "pics/director-W267UVMM.webp", "pics/director-angry-WUOMOJFN.webp", "pics/director-friend-M3SL72VJ.webp", "pics/brick-RUNZCEV6.webp", "pics/brick-angry-LYYLSLNF.webp", "pics/brick-friend-BR4U3FHP.webp", "pics/map-SF7Z3DAV.webp", "pics/shop-Z3JCJ3KF.webp", "pics/lost-KNWWNLY6.webp", "pics/open1-HK2NC44T.webp", "pics/open2-63JQUBX5.webp", "pics/open3-APZBML6C.webp", "pics/open4-A37NLVJM.webp", "pics/open5-S3745R74.webp", "pics/open6-KR32TPXO.webp", "pics/ending-727DJR4Z.webp"];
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
