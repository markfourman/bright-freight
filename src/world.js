// The map of the Long Line, and what the player keeps between runs: lamp powers won, areas relit, dangers met.
import * as R from "./rules.js"; import { store, record } from "./save.js"; import { t } from "./text.js"; import { pic } from "./pics.js"; import { rr, INK } from "./draw.js";
import mapPic from "./art/scenes/map.webp"; export { mapPic };
const some = (all, v) => all.filter(x => Array.isArray(v) && v.includes(x)), obj = v => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
export const world = () => { const w = record("world"); return { powers: some(R.POWERS, w.powers), lit: some(R.AREA_IDS, w.lit), met: obj(w.met), pick: some(R.POWERS, w.pick), glow: R.AREA_IDS.includes(w.glow) ? w.glow : null }; };   // glow: an area just relit, which the map has not shown yet
export const saveWorld = w => store.set("world", w);
export const areaOf = power => R.AREA_IDS.find(a => R.AREAS[a].power === power), opens = power => R.AREA_IDS.find(a => R.AREAS[a].needs === power);

// Where each area is on the painting (x, y and size as shares of its width and height), and in the wide layout, as columns and rows.
const SPOT = { warehouse: [0.55, 0.875, 0.34], yard: [0.27, 0.66, 0.32], harbour: [0.82, 0.63, 0.32], forge: [0.2, 0.37, 0.3], pass: [0.8, 0.35, 0.34], tower: [0.5, 0.14, 0.32] };
const TALL = { warehouse: [50, 88], yard: [27, 65], harbour: [74, 62], forge: [26, 40], pass: [75, 37], tower: [50, 14] }, WIDE = { warehouse: [12.5, 50], yard: [37.5, 25], harbour: [37.5, 75], forge: [62.5, 25], pass: [62.5, 75], tower: [87.5, 50] };
const TRACKS = [["warehouse", "yard"], ["warehouse", "harbour"], ["yard", "forge"], ["yard", "pass"], ["harbour", "forge"], ["harbour", "pass"], ["forge", "tower"], ["pass", "tower"]];

// view: { lit, open(area), route, ways, at }. ways: the areas that can be chosen now. at: the one being looked at.
export function mapHtml(v, badge) {
  return `<div class="line" id="line"><canvas></canvas>${R.AREA_IDS.map(a => { const A = R.AREAS[a], open = v.open(a), lit = v.lit.includes(a), can = v.ways.includes(a), word = lit ? t("relit") : open ? t(a === "warehouse" ? "startHere" : "openNow") : t("needs", t(A.needs));
    return `<button class="stop ${lit ? "lit" : ""} ${open ? "" : "sealed"} ${can ? "can" : ""} ${v.route.includes(a) ? "been" : ""}" data-stop="${a}" aria-pressed="${v.at === a}" aria-label="${t(a)}. ${word}"><canvas></canvas><b>${t(a)}</b><small>${open ? "" : badge(A.needs)}${word}</small></button>`; }).join("")}</div>`;
}
export function tellHtml(v) {
  const a = v.at, A = R.AREAS[a], sealed = !v.open(a), from = sealed && areaOf(A.needs);
  return `<b>${t(a)}</b><p>${sealed ? `${t("needs", t(A.needs))}. ${t(from)}: ${t(R.AREAS[from].boss + "_n")}.` : t(a + "_d")}</p><p>${t("areaBoss")}: ${t(A.boss + "_n")}.${A.power && opens(A.power) && !sealed ? ` ${t(A.power)} (${t("opens", t(opens(A.power))).replace(/^./, c => c.toLocaleLowerCase())}).` : ""}</p>`;
}
let greyed = null; const grey = (im, w, h) => { if (greyed?.w === w && greyed.h === h && greyed.im === im) return copy(greyed.c); const c = document.createElement("canvas"); c.width = Math.max(1, w); c.height = Math.max(1, h); const x = c.getContext("2d"); x.drawImage(im, 0, 0, c.width, c.height); x.globalCompositeOperation = "saturation"; x.fillStyle = "#777"; x.fillRect(0, 0, c.width, c.height); greyed = { im, w, h, c }; return copy(c); };
function copy(a) { const c = document.createElement("canvas"); c.width = a.width; c.height = a.height; c.getContext("2d").drawImage(a, 0, 0); return c; }
// Draws the painting: grey and dark where no lamp burns, in full colour where one does. pop: 0 to 1 while an area lights up.
export function drawMap(v, pop = {}) {
  const box = document.getElementById("line"); if (!box) return; const k = Math.min(2, devicePixelRatio || 1), W = box.clientWidth, H = box.clientHeight, wide = W > H * 1.1 && W > 480, c = box.firstChild, x = c.getContext("2d"), im = pic(mapPic), at = wide ? WIDE : TALL; if (!W || !H) return;
  box.classList.toggle("wide", wide); c.width = W * k; c.height = H * k; for (const b of box.querySelectorAll(".stop")) { const [l, q] = at[b.dataset.stop]; b.style.left = l + "%"; b.style.top = q + "%"; }
  const much = a => pop[a] ?? (v.lit.includes(a) ? 1 : v.open(a) ? 0.42 : 0); x.setTransform(k, 0, 0, k, 0, 0); x.fillStyle = "#141a2c"; x.fillRect(0, 0, W, H); x.lineCap = "round"; x.lineJoin = "round";
  const path = pts => { x.beginPath(); pts.forEach(([X, Y], i) => { if (!i) return x.moveTo(X, Y); const [p, q] = pts[i - 1]; wide ? x.bezierCurveTo((p + X) / 2, q, (p + X) / 2, Y, X, Y) : x.bezierCurveTo(p, (q + Y) / 2, X, (q + Y) / 2, X, Y); }); }, rail = (pts, col, w, dash) => { path(pts); x.lineWidth = w + 4; x.strokeStyle = INK; x.stroke(); path(pts); x.lineWidth = w; x.strokeStyle = col; if (dash) x.setLineDash([w * 1.4, w * 1.6]); x.stroke(); x.setLineDash([]); };
  if (wide) {
    const P = a => [at[a][0] / 100 * W, at[a][1] / 100 * H]; for (const [a, b] of TRACKS) rail([P(a), P(b)], v.open(b) ? "#8f7a52" : "#4b4a55", 5); if (v.route.length > 1) rail(v.route.map(P), "#f4b233", 7);
    for (const b of box.querySelectorAll(".stop")) { const q = b.firstChild, a = b.dataset.stop, w = q.clientWidth, h = q.clientHeight, y = q.getContext("2d"); if (!w || !h) continue; q.width = w * k; q.height = h * k; y.scale(k, k); y.fillStyle = "#26304a"; y.fillRect(0, 0, w, h); if (!im) continue; const [sx, sy, r] = SPOT[a], iw = im.naturalWidth, sw = iw * r * 1.5, sh = sw * h / w, X = Math.max(0, Math.min(iw - sw, sx * iw - sw / 2)), Y = Math.max(0, Math.min(im.naturalHeight - sh, sy * im.naturalHeight - sh / 2)); y.drawImage(im, X, Y, sw, sh, 0, 0, w, h); const g = much(a); if (g < 1) { y.globalAlpha = 1 - g; y.globalCompositeOperation = "saturation"; y.fillStyle = "#777"; y.fillRect(0, 0, w, h); y.globalCompositeOperation = "source-over"; y.globalAlpha = (1 - g) * 0.55; y.fillStyle = "#0c1226"; y.fillRect(0, 0, w, h); y.globalAlpha = 1; } else { y.globalCompositeOperation = "lighter"; y.globalAlpha = 0.45; y.drawImage(im, X, Y, sw, sh, 0, 0, w, h); y.globalAlpha = 1; y.globalCompositeOperation = "source-over"; } }
    return;
  }
  if (!im) return; const s = Math.min(Math.max(W / im.naturalWidth, 0), H / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s, X = (W - w) / 2, cover = Math.max(W / im.naturalWidth, H / im.naturalHeight);
  if (X > 1) { x.drawImage(im, (W - im.naturalWidth * cover) / 2, (H - im.naturalHeight * cover) / 2, im.naturalWidth * cover, im.naturalHeight * cover); x.fillStyle = "rgba(12,16,34,.82)"; x.fillRect(0, 0, W, H); }
  x.drawImage(im, X, 0, w, h);
  // a grey copy and a dark sheet, each with holes where the lamps are lit
  const holes = (y, f) => { y.globalCompositeOperation = "destination-out"; for (const a of R.AREA_IDS) { const [sx, sy, r] = SPOT[a], g = y.createRadialGradient(sx * w, sy * h, 0, sx * w, sy * h, r * w * 1.25), n = much(a) * f; g.addColorStop(0, `rgba(0,0,0,${n})`); g.addColorStop(0.55, `rgba(0,0,0,${n * 0.9})`); g.addColorStop(1, "rgba(0,0,0,0)"); y.fillStyle = g; y.fillRect(0, 0, w, h); } };
  const G = grey(im, Math.round(w), Math.round(h)); holes(G.getContext("2d"), 1); x.drawImage(G, X, 0, w, h); const M = document.createElement("canvas"); M.width = Math.max(1, Math.round(w)); M.height = Math.max(1, Math.round(h)); const m = M.getContext("2d"); m.fillStyle = "rgba(10,14,34,.66)"; m.fillRect(0, 0, w, h); holes(m, 1); x.drawImage(M, X, 0, w, h);
  // lit areas shine: a second, lighter layer of the painting around each lamp
  const L = document.createElement("canvas"); L.width = M.width; L.height = M.height; const l = L.getContext("2d"); for (const a of R.AREA_IDS) { const n = pop[a] ?? (v.lit.includes(a) ? 1 : 0); if (!n) continue; const [sx, sy, r] = SPOT[a], g = l.createRadialGradient(sx * w, sy * h, 0, sx * w, sy * h, r * w * 1.1); g.addColorStop(0, `rgba(255,255,255,${n})`); g.addColorStop(0.6, `rgba(255,255,255,${n * 0.8})`); g.addColorStop(1, "rgba(255,255,255,0)"); l.fillStyle = g; l.fillRect(0, 0, w, h); } l.globalCompositeOperation = "source-in"; l.drawImage(im, 0, 0, w, h);
  x.globalCompositeOperation = "lighter"; x.globalAlpha = 0.85; x.drawImage(L, X, 0, w, h); x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
  if (X > 1) { const e = x.createLinearGradient(X, 0, X + w, 0); for (const [p, a] of [[0, 1], [0.06, 0], [0.94, 0], [1, 1]]) e.addColorStop(p, `rgba(17,22,42,${a})`); x.fillStyle = e; x.fillRect(X, 0, w, h); }
  if (v.route.length > 1) { x.globalAlpha = 0.95; rail(v.route.map(a => [X + SPOT[a][0] * w, SPOT[a][1] * h]), "#f4b233", 5, true); x.globalAlpha = 1; }
}
