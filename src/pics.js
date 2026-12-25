// The painted pictures. They are separate files, each loaded just before it is needed.
// The game never waits for one: pic() gives the picture if it is here, or null, and starts loading it.
const all = {}, heard = [];
export const onPic = f => heard.push(f);   // told each time a picture arrives
export function pic(src) {
  const p = all[src]; if (p && (!p.failed || Date.now() - p.failed < 8000)) return p.ok ? p.img : null;   // a failed one is tried again after 8 seconds
  const q = all[src] = { img: new Image() };
  q.img.onload = () => q.img.decode().catch(() => { }).then(() => { q.ok = true; heard.forEach(f => f(src)); });
  q.img.onerror = () => { q.failed = Date.now(); }; q.img.src = src; return null;
}
// Quietly saves every picture for offline play, one at a time. sw.js reads them from the same place.
let saving = false;
export async function savePics(list) {
  if (saving || !globalThis.caches || navigator.connection?.saveData) return; saving = true;
  try { const box = await caches.open("bright-freight-pics"); for (const src of list) if (!await box.match(src)) { const r = await fetch(src, { priority: "low" }); if (r.ok) await box.put(src, r); } } catch { } saving = false;   // no connection or no room: tried again next time
}
