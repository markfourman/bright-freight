// The Great Lamp: one painting dark, the same one lit. Each lamp part that has been won lights its own circle, and the lens burns when all eight are there.
import { POWERS, AREAS, AREA_IDS } from "./rules.js"; import { pic } from "./pics.js"; import { badge } from "./draw.js"; import { t } from "./text.js";
import lit from "./art/v3/lamp-lit.webp"; import dark from "./art/v3/lamp-dark.webp"; export const lampPics = [lit, dark];
// Clockwise from the top. The circles stand on the painting (640 wide) at 241 from its middle, with a radius of 60. The lens has 103.
export const RING = ["heat", "fog", "key", "arm", "ram", "ghost", "hook", "twin"];
export const homeOf = p => AREA_IDS.find(a => AREAS[a].power === p), keeperOf = p => AREAS[homeOf(p)].boss;
export const spotOf = p => { const a = RING.indexOf(p) * Math.PI / 4 - Math.PI / 2; return [320 + Math.cos(a) * 241, 320 + Math.sin(a) * 241]; };
// own: the parts that shine. pick: the one with a ring round it. fresh: { p, k }, a part that is lighting up, k from 0 to 1. lens: how brightly the middle burns, if not by the rule.
export function drawLamp(x, X, Y, w, own, { pick = null, fresh = null, lens = null } = {}) {
  const A = pic(dark), B = pic(lit), k = w / 640, full = lens ?? (own.length >= POWERS.length ? 1 : 0); x.save(); x.translate(X, Y); x.scale(k, k);
  const cut = (cx, cy, r, a) => { if (!B || a <= 0) return; x.save(); x.globalAlpha = Math.min(1, a); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.clip(); x.drawImage(B, 0, 0, 640, 640); x.restore(); };
  if (A) x.drawImage(A, 0, 0, 640, 640); else { x.lineWidth = 26; x.strokeStyle = "#6b5a3a"; x.beginPath(); x.arc(320, 320, 241, 0, 7); x.stroke(); }   // until the painting is here: a plain ring
  if (full >= 1 && B) x.drawImage(B, 0, 0, 640, 640); else { for (const p of own) if (p !== fresh?.p) cut(...spotOf(p), 60, 1); if (full > 0) cut(320, 320, 103, full); }
  if (!A) for (const p of own) badge(x, p, ...spotOf(p), 110);
  if (full > 0) { x.save(); x.globalCompositeOperation = "lighter"; const g = x.createRadialGradient(320, 320, 20, 320, 320, 300); g.addColorStop(0, `rgba(255,220,120,${0.55 * full})`); g.addColorStop(1, "rgba(255,190,80,0)"); x.fillStyle = g; x.fillRect(0, 0, 640, 640); x.restore(); }
  if (fresh) { const [cx, cy] = spotOf(fresh.p), f = fresh.k; cut(cx, cy, 60, f * 1.6); x.save(); x.globalCompositeOperation = "lighter"; const r = 70 + 130 * f, g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, `rgba(255,236,170,${0.9 * (1 - f)})`); g.addColorStop(1, "rgba(255,200,90,0)"); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); x.restore(); }
  if (pick) { const [cx, cy] = spotOf(pick); for (const [lw, c] of [[17, "#17100e"], [9, "#ffe27a"]]) { x.lineWidth = lw; x.strokeStyle = c; x.beginPath(); x.arc(cx, cy, 66, 0, 7); x.stroke(); } } x.restore();
}
// The lamp as a picture with a button on every part. have: the parts won. pick: the one taken along. at: the one being read about.
export const lampHtml = (have, pick, at, tap = true) => `<div class="greatlamp" role="group" aria-label="${t("bigLamp")}"><canvas width="640" height="640" data-lampart="${have.join()}" data-pick="${at || pick || ""}"></canvas>${!tap ? "" : RING.map(p => { const [x, y] = spotOf(p), own = have.includes(p); return `<button data-${own ? "lamp" : "lost"}="${p}" ${own ? `aria-pressed="${pick === p}"` : ""} aria-label="${t(p)}${own ? "" : `. ${lostLine(p)}`}" style="left:${x / 6.4}%;top:${y / 6.4}%"></button>`; }).join("")}</div>`;
export const lostLine = p => t("lampGone", t(keeperOf(p) + "_n"), t(homeOf(p)));
export const paintLamps = (root, o = {}) => { for (const c of root.querySelectorAll("canvas[data-lampart]")) { const x = c.getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); drawLamp(x, 0, 0, c.width, c.dataset.lampart.split(",").filter(Boolean), { pick: c.dataset.pick || null, ...o }); } };
