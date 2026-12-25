// The three places behind the board, in the colours of the cover art: navy sky, teal haze, brass light.
import { crate, rr } from "./draw.js";
const TAU = Math.PI * 2;
function seeded(n) { let a = n; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; }

// Painted once per size and zone, then reused every frame.
export function paintScene(x, W, H, hz, zone) {
  const r = seeded(77 + zone * 991), U = Math.min(W, H) / 100;
  const sky = x.createLinearGradient(0, 0, 0, hz);
  const S = [["#0a1330", "#12304a", "#2b6672"], ["#0b1030", "#1d2850", "#4a4a78"], ["#07162e", "#0f3a56", "#2f7f88"]][zone];
  S.forEach((c, i) => sky.addColorStop(i / 2, c)); x.fillStyle = sky; x.fillRect(0, 0, W, hz + 1);
  x.fillStyle = "#cfe6ff"; for (let i = 0; i < 70; i++) { x.globalAlpha = 0.15 + r() * 0.5; x.fillRect(r() * W, r() * hz * 0.7, 1.4, 1.4); } x.globalAlpha = 1;
  for (let i = 0; i < 9; i++) blob(x, r() * W, hz * (0.25 + r() * 0.6), U * (18 + r() * 26), U * (5 + r() * 7), "120,170,200", 0.07);
  // far hills
  for (const [k, c] of [[0.2, "#1a3f50"], [0.11, "#12303f"]]) { x.fillStyle = c; x.beginPath(); x.moveTo(0, hz); for (let i = 0; i <= 12; i++) x.lineTo(W * i / 12, hz - U * 100 * k * (0.35 + r() * 0.65)); x.lineTo(W, hz); x.fill(); }
  // ground or water
  const g = x.createLinearGradient(0, hz, 0, H), G = [["#1f4452", "#102433", "#0a1522"], ["#2a2f4a", "#161d33", "#0c1222"], ["#1f6472", "#0d3347", "#071a2b"]][zone];
  G.forEach((c, i) => g.addColorStop(i / 2, c)); x.fillStyle = g; x.fillRect(0, hz, W, H - hz);
  const lights = [];
  if (zone === 0) {                                                     // loading dock: warehouse with lit doors
    const h = U * 15, w = W * 0.62, X = W * 0.19; x.fillStyle = "#14222f"; x.fillRect(X, hz - h, w, h); x.fillStyle = "#23394a"; x.fillRect(X - U, hz - h - U * 1.6, w + U * 2, U * 1.8);
    for (let i = 0; i < 5; i++) { const dx = X + w * (i + 0.18) / 5, dw = w * 0.13; const d = x.createLinearGradient(0, hz - h * 0.66, 0, hz); d.addColorStop(0, "#8a4b1c"); d.addColorStop(1, "#ffcf72"); x.fillStyle = i === 3 ? "#1d3140" : d; x.fillRect(dx, hz - h * 0.66, dw, h * 0.66); if (i !== 3) lights.push([dx + dw / 2, "255,190,96", dw]); }
  } else if (zone === 1) {                                              // night yard: stacked containers
    const cols = ["#7a3730", "#2c6673", "#8a6430", "#39527c", "#2f6b52", "#5b3f78"], cw = U * 13, ch = U * 5.4;
    for (let X = -cw * 0.3; X < W; X += cw * 1.04) { const n = 1 + Math.floor(r() * 3.2); for (let k = 0; k < n; k++) { const y = hz - ch * (k + 1); x.fillStyle = cols[Math.floor(r() * 6)]; x.fillRect(X, y, cw, ch - 1); x.fillStyle = "rgba(0,0,0,.2)"; for (let q = 1; q < 8; q++) x.fillRect(X + cw * q / 8, y + 1, 1.2, ch - 3); x.fillStyle = "rgba(255,255,255,.12)"; x.fillRect(X, y, cw, 1.4); } }
    for (const f of [0.12, 0.5, 0.88]) { x.fillStyle = "#0d1626"; x.fillRect(W * f, hz - U * 30, 2, U * 30); blob(x, W * f, hz - U * 30, U * 9, U * 9, "255,220,150", 0.5); lights.push([W * f, "255,214,140", U * 3]); }
  } else {                                                              // harbour: a ship and its lights
    const X = W * 0.5, y = hz + U; x.fillStyle = "#0b1c2a"; x.beginPath(); x.moveTo(X, y - U * 7); x.lineTo(X + U * 44, y - U * 7); x.lineTo(X + U * 40, y); x.lineTo(X + U * 5, y); x.fill();
    const cols = ["#8a3d34", "#2c7583", "#96702f", "#3f5c8c"]; for (let i = 0; i < 7; i++) for (let k = 0; k < 1 + (i * 7 % 3); k++) { x.fillStyle = cols[(i + k) % 4]; x.fillRect(X + U * (3 + i * 4.3), y - U * (10 + k * 3), U * 4, U * 2.8); }
    x.fillStyle = "#dbe6ee"; x.fillRect(X + U * 35, y - U * 15, U * 5, U * 8); x.fillStyle = "#ffd980"; for (let k = 0; k < 3; k++) x.fillRect(X + U * 35.6, y - U * (14 - k * 2), U * 3.6, U * 0.9);
    lights.push([X + U * 37, "255,217,128", U * 5], [W * 0.1, "79,227,240", U * 3], [W * 0.3, "255,150,90", U * 2]);
    for (const l of lights.slice(1)) blob(x, l[0], hz - U * 2, U * 4, U * 4, l[1], 0.7);
  }
  crane(x, W * 0.02 + U * 6, hz + U * 2, U * 0.42, 1); if (W > H * 0.6 || zone !== 2) crane(x, W * 0.98 - U * 6, hz + U * 2, U * 0.42, -1);
  // lights stretched on wet ground or water
  for (const [lx, c, w] of lights) { const q = x.createLinearGradient(0, hz, 0, hz + (H - hz) * 0.6); q.addColorStop(0, `rgba(${c},.38)`); q.addColorStop(1, `rgba(${c},0)`); x.fillStyle = q; for (let k = 0; k < 14; k++) { const y = hz + (H - hz) * 0.6 * k / 14, ww = w * (0.6 + r() * 0.9); x.fillRect(lx - ww / 2 + (r() - 0.5) * w * 0.4, y, ww, (H - hz) * 0.6 / 14 * 0.7); } }
  if (zone !== 1) { x.strokeStyle = "rgba(170,225,240,.09)"; x.lineWidth = 1.5; for (let i = 0; i < 60; i++) { const y = hz + Math.pow(r(), 1.4) * (H - hz), w = U * (4 + r() * 16), X = r() * W; x.beginPath(); x.moveTo(X, y); x.lineTo(X + w, y); x.stroke(); } }
  for (let i = 0; i < 6; i++) blob(x, r() * W, hz + U * (r() * 8 - 2), U * (25 + r() * 25), U * 5, "150,200,215", 0.09);
}
function blob(x, X, Y, a, b, c, o) { x.save(); x.translate(X, Y); x.scale(1, b / a); const g = x.createRadialGradient(0, 0, 0, 0, 0, a); g.addColorStop(0, `rgba(${c},${o})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.beginPath(); x.arc(0, 0, a, 0, TAU); x.fill(); x.restore(); }
function crane(x, X, Y, u, dir) {
  x.save(); x.translate(X, Y); x.scale(dir * u, u); x.lineJoin = "round"; const brass = "#a8742e", lite = "#e6b45c";
  x.fillStyle = "#3b4654"; rr(x, -18, -10, 36, 12, 3); x.fill(); x.fillStyle = brass; x.strokeStyle = lite; x.lineWidth = 2;
  x.beginPath(); x.moveTo(-9, -10); x.lineTo(-6, -74); x.lineTo(6, -74); x.lineTo(9, -10); x.closePath(); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(-4, -78); x.lineTo(42, -104); x.lineTo(46, -96); x.lineTo(3, -66); x.closePath(); x.fill(); x.stroke();
  for (const [a, b, r] of [[0, -72, 9], [44, -99, 7]]) { x.fillStyle = "#6a4a20"; x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); x.stroke(); }
  x.restore();
}
export const craneHook = (W, H, hz, side) => { const U = Math.min(W, H) / 100; return side < 0 ? [W * 0.02 + U * 6 + 44 * U * 0.42, hz + U * 2 - 99 * U * 0.42] : [W * 0.98 - U * 6 - 44 * U * 0.42, hz + U * 2 - 99 * U * 0.42]; };

// The few things that move while you think: hanging crates, a rolling container, drifting water.
export function ambient(x, W, H, hz, zone, t, right) {
  const U = Math.min(W, H) / 100;
  for (const side of right ? [-1, 1] : [-1]) { const [hx, hy] = craneHook(W, H, hz, side), sw = Math.sin(t * 0.9 + side) * U * 1.1, len = U * 12, s = U * 9; x.strokeStyle = "#0c1622"; x.lineWidth = 2; x.beginPath(); x.moveTo(hx, hy); x.lineTo(hx + sw, hy + len); x.stroke(); crate(x, side < 0 ? "b" : "w", 0, hx + sw, hy + len + s * 0.4, s, { hidden: false, signs: false, blank: true }); }
  if (zone === 1) { const k = (t * 0.03) % 1.4 - 0.2, X = W * k, y = hz - U * 24; x.fillStyle = "#0d1626"; x.fillRect(0, y - U * 1.4, W, U * 0.7); x.strokeStyle = "#0d1626"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(X + U * 2, y - U); x.lineTo(X + U * 2, y + U * 3); x.moveTo(X + U * 11, y - U); x.lineTo(X + U * 11, y + U * 3); x.stroke(); x.fillStyle = "#b5563c"; x.fillRect(X, y + U * 3, U * 13, U * 5.4); x.fillStyle = "rgba(0,0,0,.2)"; for (let q = 1; q < 8; q++) x.fillRect(X + U * 13 * q / 8, y + U * 3, 1.2, U * 5.4); }
  if (zone === 2) { x.strokeStyle = "rgba(180,240,250,.13)"; x.lineWidth = 1.6; x.beginPath(); for (let i = 0; i < 22; i++) { const y = hz + (H - hz) * ((i * 0.618) % 1), X = (i * 137.5 + Math.sin(t * 0.7 + i) * 14) % W, w = U * (5 + i % 5 * 2); x.moveTo(X, y); x.lineTo(X + w, y); } x.stroke(); }
}
