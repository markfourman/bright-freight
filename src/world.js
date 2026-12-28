// The map of the Long Line, and what the player keeps between runs: who they have met and beaten, medals, lamp parts found, areas relit, dangers met, how far they have travelled and how hard a ride they have opened.
import * as R from "./rules.js"; import * as T from "./train.js"; import { store, record, goodWorld } from "./save.js"; import { t, lang } from "./text.js"; import { pic } from "./pics.js"; import { rr, INK } from "./draw.js";
import mapPic from "./art/scenes/map.webp"; export { mapPic };
export const world = () => goodWorld(record("world"), record("stats"));
export const saveWorld = w => store.set("world", w);

// Where each area is on the painting (x, y and size as shares of its width and height), and where its label goes. Sideways, the painting is as wide as its frame and slides up and down.
const SPOT = { warehouse: [0.48, 0.875, 0.34], yard: [0.27, 0.66, 0.32], harbour: [0.82, 0.63, 0.32], forge: [0.2, 0.37, 0.3], pass: [0.74, 0.43, 0.3], tower: [0.5, 0.14, 0.32], quarry: [0.52, 0.255, 0.24], tunnel: [0.82, 0.325, 0.24], timber: [0.88, 0.925, 0.2] };
const TALL = { warehouse: [33, 86], yard: [27, 65], harbour: [74, 62], forge: [26, 40], pass: [75, 44], tower: [50, 13], quarry: [29, 26.5], tunnel: [75, 30], timber: [80, 93] };

// view: { lit, route, ways, at }. ways: the areas that can be chosen now. at: the one being looked at.
export function mapHtml(v, badge) {
  return `<div class="line" id="line"><div class="paper"><canvas></canvas>${R.AREA_IDS.map(a => { const lit = v.lit.includes(a), can = v.ways.includes(a), part = can && !v.own?.includes(R.AREAS[a].power) && R.AREAS[a].power, word = part ? t(part) : t(lit ? "relit" : "dark");
    return `<button class="stop ${lit ? "lit" : "dim"} ${can ? "can" : ""} ${v.route.includes(a) ? "been" : ""}" data-stop="${a}" aria-pressed="${v.at === a}" aria-label="${t(a)}. ${word}"><b>${t(a)}</b><small>${part ? badge(part) : ""}${word}</small></button>`; }).join("")}</div></div>`;
}
// Sideways only part of the painting fits, so all the areas are listed beside it, from the top of the map down. A tap slides the painting there.
export function placesHtml(v, svg) { return R.AREA_IDS.slice().sort((a, b) => TALL[a][1] - TALL[b][1]).map(a => { const lit = v.lit.includes(a); return `<button data-stop="${a}" class="${lit ? "lit" : "dim"} ${v.ways.includes(a) ? "can" : ""}" aria-pressed="${v.at === a}">${svg(lit ? "lamp" : "moon")}<span><b>${t(a)}</b><small>${t(lit ? "relit" : "dark")}</small></span></button>`; }).join(""); }
// Fades the edge of the painting where there is more to see.
export function edges() { const f = document.getElementById("line"); if (!f) return; f.classList.toggle("up", f.scrollTop > 4); f.classList.toggle("down", f.scrollTop + f.clientHeight < f.scrollHeight - 4); }
export function tellHtml(v, badge) {
  const a = v.at, A = R.AREAS[a]; return `<b>${t(a)}</b><p>${t(a + "_d")}</p><p>${t("areaBoss")}${lang() === "fr" ? "\u00a0: " : ": "}${t(A.boss + "_n")}.</p>${!A.power ? "" : `<div class="gives">${badge(A.power)}<p><b>${t("gives", t(A.power))}.</b> ${v.own?.includes(A.power) ? t("gainTwice", t(A.power), R.TWICE) : t(A.power + "_d")}</p></div>`}`;
}
let greyed = null; const grey = (im, w, h) => { if (greyed?.w === w && greyed.h === h && greyed.im === im) return copy(greyed.c); const c = document.createElement("canvas"); c.width = Math.max(1, w); c.height = Math.max(1, h); const x = c.getContext("2d"); x.drawImage(im, 0, 0, c.width, c.height); x.globalCompositeOperation = "saturation"; x.fillStyle = "#777"; x.fillRect(0, 0, c.width, c.height); greyed = { im, w, h, c }; return copy(c); };
function copy(a) { const c = document.createElement("canvas"); c.width = a.width; c.height = a.height; c.getContext("2d").drawImage(a, 0, 0); return c; }
// Draws the painting: grey and dark where no lamp burns, in full colour where one does. pop: 0 to 1 while an area lights up.
export function drawMap(v, pop = {}) {
  const frame = document.getElementById("line"); if (!frame) return; const box = frame.firstChild, side = innerWidth > innerHeight; box.style.height = side ? Math.round(frame.clientWidth * 1344 / 756) + "px" : "100%"; const k = Math.min(2, devicePixelRatio || 1), W = box.clientWidth, H = box.clientHeight, c = box.firstChild, x = c.getContext("2d"), im = pic(mapPic), at = TALL; if (!W || !H) return;
  c.width = W * k; c.height = H * k; for (const b of box.querySelectorAll(".stop")) { const [l, q] = at[b.dataset.stop]; const n = b.offsetWidth / 2 + 5; b.style.left = Math.max(n, Math.min(W - n, l * W / 100)) + "px"; b.style.top = q + "%"; }   // a long name near the edge moves in, so none of it is cut off
  const much = a => pop[a] ?? (v.lit.includes(a) ? 1 : 0.42); x.setTransform(k, 0, 0, k, 0, 0); x.fillStyle = "#141a2c"; x.fillRect(0, 0, W, H); x.lineCap = "round"; x.lineJoin = "round";
  const path = pts => { x.beginPath(); pts.forEach(([X, Y], i) => { if (!i) return x.moveTo(X, Y); const [p, q] = pts[i - 1]; x.bezierCurveTo(p, (q + Y) / 2, X, (q + Y) / 2, X, Y); }); }, rail = (pts, col, w, dash) => { path(pts); x.lineWidth = w + 4; x.strokeStyle = INK; x.stroke(); path(pts); x.lineWidth = w; x.strokeStyle = col; if (dash) x.setLineDash([w * 1.4, w * 1.6]); x.stroke(); x.setLineDash([]); };
  if (!im) return; const s = Math.min(Math.max(W / im.naturalWidth, 0), H / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s, X = (W - w) / 2, cover = Math.max(W / im.naturalWidth, H / im.naturalHeight);
  if (X > 1) { x.drawImage(im, (W - im.naturalWidth * cover) / 2, (H - im.naturalHeight * cover) / 2, im.naturalWidth * cover, im.naturalHeight * cover); x.fillStyle = "rgba(12,16,34,.82)"; x.fillRect(0, 0, W, H); }
  // The painting is put together on its own sheet, so that its sides can fade into whatever is behind it.
  const sheet = document.createElement("canvas"), out = x; sheet.width = Math.max(1, Math.round(w * k)); sheet.height = Math.max(1, Math.round(h * k)); const p = sheet.getContext("2d"); p.scale(k, k); p.drawImage(im, 0, 0, w, h);
  // a grey copy and a dark sheet, each with holes where the lamps are lit
  const holes = (y, f) => { y.globalCompositeOperation = "destination-out"; for (const a of R.AREA_IDS) { const [sx, sy, r] = SPOT[a], g = y.createRadialGradient(sx * w, sy * h, 0, sx * w, sy * h, r * w * 1.25), n = much(a) * f; g.addColorStop(0, `rgba(0,0,0,${n})`); g.addColorStop(0.55, `rgba(0,0,0,${n * 0.9})`); g.addColorStop(1, "rgba(0,0,0,0)"); y.fillStyle = g; y.fillRect(0, 0, w, h); } };
  const G = grey(im, Math.round(w), Math.round(h)); holes(G.getContext("2d"), 1); p.drawImage(G, 0, 0, w, h); const M = document.createElement("canvas"); M.width = Math.max(1, Math.round(w)); M.height = Math.max(1, Math.round(h)); const m = M.getContext("2d"); m.fillStyle = "rgba(10,14,34,.66)"; m.fillRect(0, 0, w, h); holes(m, 1); p.drawImage(M, 0, 0, w, h);
  // lit areas shine: a second, lighter layer of the painting around each lamp
  const L = document.createElement("canvas"); L.width = M.width; L.height = M.height; const l = L.getContext("2d"); for (const a of R.AREA_IDS) { const n = pop[a] ?? (v.lit.includes(a) ? 1 : 0); if (!n) continue; const [sx, sy, r] = SPOT[a], g = l.createRadialGradient(sx * w, sy * h, 0, sx * w, sy * h, r * w * 1.1); g.addColorStop(0, `rgba(255,255,255,${n})`); g.addColorStop(0.6, `rgba(255,255,255,${n * 0.8})`); g.addColorStop(1, "rgba(255,255,255,0)"); l.fillStyle = g; l.fillRect(0, 0, w, h); } l.globalCompositeOperation = "source-in"; l.drawImage(im, 0, 0, w, h);
  p.globalCompositeOperation = "lighter"; p.globalAlpha = 0.85; p.drawImage(L, 0, 0, w, h); p.globalAlpha = 1;
  if (X > 1) { p.globalCompositeOperation = "destination-out"; const e = p.createLinearGradient(0, 0, w, 0); for (const [q, a] of [[0, 1], [0.03, 0.8], [0.11, 0], [0.89, 0], [0.97, 0.8], [1, 1]]) e.addColorStop(q, `rgba(0,0,0,${a})`); p.fillStyle = e; p.fillRect(-2, -2, w + 4, h + 4); }   // wider than the painting, or half a pixel stays as a thin line
  out.drawImage(sheet, X, 0, w, h);
  if (v.route.length > 1) { x.globalAlpha = 0.95; rail(v.route.map(a => [X + SPOT[a][0] * w, SPOT[a][1] * h]), "#f4b233", 5, true); x.globalAlpha = 1; }
}
// The train rolls along its track from one area to the next: a second at most.
export function travel(from, to, done) {
  const box = document.getElementById("line")?.firstChild; if (!box) return done(); const im = pic(mapPic), k = Math.min(2, devicePixelRatio || 1), W = box.clientWidth, H = box.clientHeight, c = document.createElement("canvas"), x = c.getContext("2d"), iw = im?.naturalWidth || 756, ih = im?.naturalHeight || 1344, s = Math.min(W / iw, H / ih), w = iw * s, h = ih * s, X = (W - w) / 2;
  c.width = W * k; c.height = H * k; c.className = "rider"; box.append(c); const P = a => [X + SPOT[a][0] * w, SPOT[a][1] * h], [ax, ay] = P(from), [bx, by] = P(to), my = (ay + by) / 2, pt = u => { const v = 1 - u; return [v ** 3 * ax + 3 * v * v * u * ax + 3 * v * u * u * bx + u ** 3 * bx, v ** 3 * ay + 3 * v * v * u * my + 3 * v * u * u * my + u ** 3 * by]; }, t0 = performance.now(), len = 950;
  const go = now => { if (!c.isConnected) return; const p = Math.min(1, Math.max(0, now - t0) / len), u = p * p * (3 - 2 * p), [px, py] = pt(u), [qx, qy] = pt(Math.min(1, u + 0.01)), [ox, oy] = pt(Math.max(0, u - 0.01)); x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, H); x.lineCap = "round"; x.beginPath(); for (let i = 0; i <= 24; i++) { const [a, b] = pt(u * i / 24); i ? x.lineTo(a, b) : x.moveTo(a, b); } for (const [n, col] of [[9, INK], [5, "#f4b233"]]) { x.lineWidth = n; x.strokeStyle = col; x.stroke(); }
    x.translate(px, py); x.rotate(Math.atan2(qy - oy, qx - ox)); T.locoTop(x, 0, 0, Math.max(26, w * 0.065), 0, 1); if (p < 1) requestAnimationFrame(go); else setTimeout(done, 120); };
  requestAnimationFrame(go);
}
// Sideways: slides the painting to an area.
export function lookAt(a, smooth) { const f = document.getElementById("line"), b = f?.querySelector(`[data-stop=${a}]`); if (b) f.scrollTo({ top: b.offsetTop - f.clientHeight * 0.62, behavior: smooth ? "smooth" : "instant" }); edges(); }
