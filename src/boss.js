// Six original cartoon bosses in the bendy, ink-and-paint style of the 1930s. One for each inspection rule.
// Drawn in a space 200 wide and 200 tall, feet at y = 0. mood: idle, hit, laugh, ko. rage: under half health.
import { paint3d } from "./boss3d.js";
const TAU = Math.PI * 2, INK = "#17100e", CREAM = "#fbf0d4";
export const BOSSES = ["nomirror", "blocked", "hidden", "small", "moving", "spin"];
export function boss(x, id, t, { mood = "idle", rage = false } = {}) {
  const hit = mood === "hit" || mood === "ko", laugh = mood === "laugh", beat = t * (rage ? 11 : 7), bob = Math.sin(beat), k = hit ? 0.9 : 1 + bob * 0.035;
  const ink = (w = 5) => { x.strokeStyle = INK; x.lineWidth = w; x.stroke(); };
  const ell = (a, b, rx, ry, fill, w = 5, turn = 0) => { x.beginPath(); x.ellipse(a, b, rx, ry, turn, 0, TAU); x.fillStyle = fill; x.fill(); if (w) ink(w); };
  const poly = (pts, fill, w = 5) => { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); x.fillStyle = fill; x.fill(); if (w) ink(w); };
  const box = (a, b, w, h, r, fill, lw = 5) => { x.beginPath(); x.roundRect(a, b, w, h, r); x.fillStyle = fill; x.fill(); if (lw) ink(lw); };
  const hose = (a, b, c, d, e, f, w = 9, col = INK) => { x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(c, d, e, f); x.strokeStyle = INK; x.lineWidth = w; x.stroke(); if (col !== INK) { x.strokeStyle = col; x.lineWidth = w - 6; x.stroke(); } };
  const glove = (a, b, s = 1, turn = 0) => { x.save(); x.translate(a, b); x.rotate(turn); x.scale(s, 1); for (const [p, q] of [[9, -9], [14, 0], [9, 9], [-2, -13]]) ell(p, q, 6.5, 6, CREAM, 4); ell(0, 0, 11, 11, CREAM, 0); x.beginPath(); x.arc(0, 0, 11, 1.2, 5.1); ink(4); x.restore(); };
  const shoe = (a, s, col = "#7a2e22") => { x.beginPath(); x.ellipse(a + 7 * s, -6, 17, 9, 0, Math.PI, TAU); x.lineTo(a + 24 * s, 0); x.lineTo(a - 10 * s, 0); x.closePath(); x.fillStyle = col; x.fill(); ink(4); };
  // eyes with a slice cut out, as old cartoons drew them
  const eye = (a, b, rx, ry, s = 1) => { ell(a, b, rx, ry, "#fff", 4); if (hit) { x.beginPath(); x.moveTo(a - rx * 0.5, b - rx * 0.5); x.lineTo(a + rx * 0.5, b + rx * 0.5); x.moveTo(a + rx * 0.5, b - rx * 0.5); x.lineTo(a - rx * 0.5, b + rx * 0.5); ink(4); return; } if (laugh) { x.beginPath(); x.arc(a, b + 3, rx * 0.62, Math.PI, TAU); ink(4); return; } if (Math.floor(t * 12) % 37 === 0) { ell(a, b, rx, 2, INK, 0); return; } const lx = Math.sin(t * 1.3) * rx * 0.25, py = b + ry * 0.22; x.beginPath(); x.moveTo(a + lx, py); x.ellipse(a + lx, py, rx * 0.55, ry * 0.62, 0, -0.35, -1.15 + TAU); x.closePath(); x.fillStyle = INK; x.fill(); if (rage) { x.beginPath(); x.moveTo(a - rx * 1.2 * s, b - ry * 0.55 - 9); x.lineTo(a + rx * 1.1 * s, b - ry * 0.55 + 5); ink(7); } };
  const eyes = (a, b, gap, rx, ry) => { eye(a - gap, b, rx, ry, 1); eye(a + gap, b, rx, ry, -1); };
  const mouth = (a, b, w) => { x.beginPath(); if (hit) { x.ellipse(a, b + 4, w * 0.35, w * 0.4, 0, 0, TAU); x.fillStyle = "#5a1418"; x.fill(); ink(4); return; } const d = laugh ? w * (0.75 + 0.2 * bob) : w * (rage ? 0.6 : 0.42); x.moveTo(a - w, b - 3); x.quadraticCurveTo(a, b + 6, a + w, b - 3); x.quadraticCurveTo(a + w * 0.7, b + d, a, b + d); x.quadraticCurveTo(a - w * 0.7, b + d, a - w, b - 3); x.closePath(); x.fillStyle = "#5a1418"; x.fill(); x.save(); x.clip(); x.fillStyle = "#fff"; x.fillRect(a - w, b - 6, w * 2, d * 0.42 + 6); if (rage) { x.beginPath(); for (let i = -4; i < 5; i++) { x.moveTo(a + i * w * 0.24, b - 6); x.lineTo(a + i * w * 0.24, b + d * 0.42); } ink(2); } else ell(a, b + d, w * 0.5, d * 0.35, "#e2606a", 0); x.restore(); x.beginPath(); x.moveTo(a - w, b - 3); x.quadraticCurveTo(a, b + 6, a + w, b - 3); x.quadraticCurveTo(a + w * 0.7, b + d, a, b + d); x.quadraticCurveTo(a - w * 0.7, b + d, a - w, b - 3); x.closePath(); ink(4); };
  const sway = bob * 6, arm = (s, a, b, up) => { const X = s * (78 + bob * 3), Y = up ? b - 48 - sway : b + 26 + sway; hose(s * a, b, s * (a + 40), up ? b + 14 : b - 6, X, Y); glove(X, Y, s, up ? -0.6 : 0.5); return [X, Y]; };
  x.save(); x.lineCap = x.lineJoin = "round"; if (hit) x.translate(Math.sin(t * 70) * 4, 0); x.scale(2 - k, k);
  switch (id) {
    case "nomirror": {   // a magpie burglar, off with your mirrors
      hose(-14, -40, -18, -20, -14, -6, 7); hose(14, -40, 18, -20, 14, -6, 7); shoe(-14, -1, "#e0912f"); shoe(14, 1, "#e0912f");
      poly([[-24, -70], [-84, -44 + sway], [-76, -30 + sway], [-20, -46]], "#234f7c"); ell(0, -76, 40, 46, "#1c2230"); ell(6, -66, 26, 34, CREAM, 3); ell(0, -134, 34, 32, "#1c2230"); box(-36, -152, 72, 24, 12, "#b8322f", 4); eyes(4, -140, 13, 11, 14);
      if (hit) { poly([[20, -130], [62, -136], [26, -118]], "#f2a93a"); poly([[20, -116], [54, -98], [16, -108]], "#f2a93a"); } else { poly([[18, -130], [66, -118 + (laugh ? bob * 4 : 0)], [18, -114]], "#f2a93a"); poly([[18, -115], [50, -108 - (laugh ? bob * 7 : 0)], [14, -106]], "#d98a24", 4); }
      poly([[-28, -158], [30, -160], [22, -186], [-20, -184]], "#39465c"); box(-40, -164, 82, 9, 4, "#39465c");
      const [a, b] = arm(1, 30, -88, true); x.save(); x.translate(a + 4, b - 20); x.rotate(0.3 + bob * 0.1); box(-13, -26, 26, 36, 6, "#c9862c", 4); box(-8, -21, 16, 26, 3, "#cdeffc", 2); x.beginPath(); x.moveTo(-4, 0); x.lineTo(5, -14); x.strokeStyle = "#fff"; x.lineWidth = 3; x.stroke(); x.restore(); arm(-1, 32, -88, false); break;
    }
    case "blocked": {   // a baron made of bricks
      box(-40, -24, 28, 20, 4, "#6d2b22"); box(12, -24, 28, 20, 4, "#6d2b22"); shoe(-28, -1, "#2a2c38"); shoe(28, 1, "#2a2c38"); box(-60, -148, 120, 126, 12, "#c2553c");
      x.save(); x.beginPath(); x.roundRect(-57, -145, 114, 120, 9); x.clip(); x.beginPath(); for (let r = 1; r < 6; r++) { x.moveTo(-60, -148 + r * 21); x.lineTo(60, -148 + r * 21); } for (let r = 0; r < 6; r++) for (let q = -2; q < 3; q++) { const X = q * 36 + (r % 2) * 18; x.moveTo(X, -148 + r * 21); x.lineTo(X, -127 + r * 21); } x.strokeStyle = "rgba(60,16,12,.5)"; x.lineWidth = 3; x.stroke(); x.restore();
      eyes(0, -110, 21, 17, 21); x.beginPath(); x.arc(21, -110, 24, 0, TAU); x.strokeStyle = "#f0bd4e"; x.lineWidth = 4; x.stroke(); hose(45, -106, 58, -80, 46, -58, 3, INK); mouth(0, -62, 30);
      x.beginPath(); x.moveTo(0, -76); x.quadraticCurveTo(-26, -64, -40, -82); x.quadraticCurveTo(-28, -84, 0, -86); x.quadraticCurveTo(28, -84, 40, -82); x.quadraticCurveTo(26, -64, 0, -76); x.fillStyle = INK; x.fill();
      box(-34, -194, 68, 44, 5, "#23283a"); box(-34, -164, 68, 10, 0, "#b8322f", 3); box(-52, -154, 104, 10, 5, "#23283a"); arm(-1, 60, -90, false); arm(1, 60, -90, true); break;
    }
    case "hidden": {   // a candle who prefers the dark
      box(-46, -18, 92, 16, 8, "#b98228"); x.beginPath(); x.arc(56, -16, 12, 0, TAU); ink(9); x.strokeStyle = "#e0ac48"; x.lineWidth = 4; x.stroke();
      x.beginPath(); x.moveTo(-34, -18); x.lineTo(-34, -134); x.quadraticCurveTo(-30, -150, 0, -150); x.quadraticCurveTo(32, -150, 34, -130); x.lineTo(34, -96); x.quadraticCurveTo(42, -84, 40, -70); x.quadraticCurveTo(38, -60, 34, -68); x.lineTo(34, -18); x.closePath(); x.fillStyle = rage ? "#a78be0" : "#7d74b8"; x.fill(); ink(); for (const [X, l] of [[-34, 30], [-20, 18], [14, 24]]) { x.beginPath(); x.moveTo(X, -142); x.quadraticCurveTo(X + 12, -142, X + 12, -142 + l); x.quadraticCurveTo(X + 6, -134 + l, X, -142 + l); x.closePath(); x.fillStyle = "#cfc6f2"; x.fill(); ink(3); }
      eyes(0, -98, 15, 13, 18); mouth(0, -62, 21); hose(0, -150, bob * 4, -160, 2, -166, 5);
      if (rage && !hit) { poly([[-14, -162], [-8 + bob * 5, -186], [0, -176], [4 - bob * 6, -198], [15, -164], [2, -156]], "#6ff0c8", 4); } else for (const q of [0, 1, 2]) { const h = (t * 0.6 + q / 3) % 1; x.globalAlpha = 1 - h; ell(Math.sin(h * 7 + q) * 9, -168 - h * 28, 5 + h * 7, 5 + h * 6, "#8f97ab", 0); x.globalAlpha = 1; }
      const [a, b] = arm(1, 34, -84, true); hose(a, b, a + 4, b - 14, a - 8, b - 26, 7, "#e0ac48"); poly([[a - 22, b - 16], [a + 4, b - 16], [a - 9, b - 46]], "#e0ac48", 4); arm(-1, 34, -84, false); break;
    }
    case "small": {   // a crab captain who pockets your glass
      for (const s of [-1, 1]) for (const q of [0, 1, 2]) hose(s * (26 + q * 13), -36, s * (46 + q * 16), -40 + bob * 3, s * (40 + q * 19), -2, 9, "#e2583c"); ell(0, -62, 66, 42, "#e2583c"); ell(0, -46, 44, 20, "#f7a872", 0);
      for (const s of [-1, 1]) { hose(s * 18, -96, s * 16, -110, s * 18, -120, 9, "#e2583c"); const X = s * (80 + bob * 2), Y = -112 - bob * 7 * s; hose(s * 56, -74, s * 88, -70, X, Y + 14, 12, "#e2583c"); const o = hit ? 0.2 : 0.45 + bob * 0.22; for (const [q, w] of [[-1, 11], [1, 11]]) { x.save(); x.translate(X, Y); x.rotate(q * o); x.beginPath(); x.moveTo(-w * q * 0.2, 14); x.quadraticCurveTo(q * 26, 2, q * 5, -34); x.quadraticCurveTo(q * 2, -12, -q * 2, 14); x.closePath(); x.fillStyle = "#e2583c"; x.fill(); ink(4); x.restore(); } }
      eyes(0, -126, 18, 15, 18); mouth(0, -66, 32); box(-34, -168, 68, 18, 8, "#f6f0e0", 4); x.beginPath(); x.moveTo(-34, -164); x.quadraticCurveTo(-44, -194, 0, -194); x.quadraticCurveTo(44, -194, 34, -164); x.closePath(); x.fillStyle = "#f6f0e0"; x.fill(); ink(4); box(-38, -160, 76, 11, 5, "#23365c", 4); ell(0, -172, 8, 8, "#f0bd4e", 3); break;
    }
    case "moving": {   // a runaway engine with a grin
      for (const X of [-46, 0, 46]) { ell(X, -18, 18, 18, "#2a2c38"); x.beginPath(); for (let q = 0; q < 3; q++) { const a = t * (rage ? 14 : 8) + q * Math.PI / 3; x.moveTo(X - Math.cos(a) * 12, -18 - Math.sin(a) * 12); x.lineTo(X + Math.cos(a) * 12, -18 + Math.sin(a) * 12); } x.strokeStyle = "#f0bd4e"; x.lineWidth = 4; x.stroke(); }
      poly([[-60, -34], [60, -34], [74, -8], [-74, -8]], "#b8322f"); x.beginPath(); for (let q = -3; q < 4; q++) { x.moveTo(q * 16, -32); x.lineTo(q * 20, -10); } ink(3); ell(0, -92, 62, 60, "#2f7f8c"); ell(0, -90, 50, 48, "#86d2d4", 4); eyes(0, -104, 19, 16, 21); mouth(0, -72, 32); ell(0, -86, 8, 7, "#b8322f", 3);
      poly([[-16, -148], [16, -148], [24, -184], [-24, -184]], "#3a4358"); box(-30, -192, 60, 11, 5, "#f0bd4e", 4); for (const q of [0, 1, 2]) { const h = (t * (rage ? 1.4 : 0.8) + q / 3) % 1; x.globalAlpha = 0.9 * (1 - h); ell(-h * 44, -196 - h * 8, 8 + h * 10, 7 + h * 8, rage ? "#ffb27a" : "#e6ecf2", 0); x.globalAlpha = 1; } arm(-1, 60, -92, true); arm(1, 60, -92, true); break;
    }
    case "spin": {   // a dizzy little whirlwind
    for (let q = 0; q < 3; q++) { const a = t * 4 + q * TAU / 3, sx = Math.cos(a) * 82, sy = -164 + Math.sin(a) * 12; x.save(); x.translate(sx, sy); x.rotate(a * 2); box(-9, -9, 18, 18, 3, ["#ffc95c", "#cdeffc", "#ff8a7a"][q], 3); x.restore(); }
      for (let q = 0; q < 7; q++) { const w = 12 + q * 9.5, X = Math.sin(beat * 0.9 + q * 0.75) * (11 - q * 0.9); ell(X, -8 - q * 21, w, 13, q % 2 ? "#5d8fd0" : "#8dbcec", 4); }
      const X = Math.sin(beat * 0.9 + 4.2) * 5; eyes(X, -122, 20, 16, 20); mouth(X, -88, 27); poly([[X - 24, -66], [X, -56], [X - 24, -44]], "#b8322f", 4); poly([[X + 24, -66], [X, -56], [X + 24, -44]], "#b8322f", 4); ell(X, -55, 6, 6, "#e85a50", 3);
      arm(-1, 52, -104, true); arm(1, 52, -104, false); break;
    }
  }
  if (hit) for (let q = 0; q < 4; q++) { const a = t * 5 + q * TAU / 4; star(x, Math.cos(a) * 56, -186 + Math.sin(a) * 12, 10); }
  x.restore();
}
function star(x, X, Y, r) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; x.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); } x.closePath(); x.fillStyle = "#ffd95c"; x.fill(); x.strokeStyle = INK; x.lineWidth = 3; x.stroke(); }
// Paints one canvas: a boss, with a sunburst behind it on title cards. In 3D where the device can, flat where it cannot.
const cost = { slow: 0, n: 0, detail: 1, flat: false };
// 3D that only the main processor can draw is refused, unless the player picked High. Otherwise, if most of 24 pictures take over 22 ms, shadows and detail go first, then the boss goes flat.
const plan = o => ({ ...o, strict: o.quality !== "high", detail: o.quality === "high" ? 1 : o.quality === "low" ? 0.6 : cost.detail });
let solid = false; export const bossIs3d = () => solid;
export function paintBoss(c, id, t, o = {}) {
  const x = c.getContext("2d"), W = c.width, H = c.height; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
  if (o.rays) { x.fillStyle = "#b8412a"; x.fillRect(0, 0, W, H); x.fillStyle = "#e9a23c"; for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + t * 0.15; x.beginPath(); x.moveTo(W / 2, H * 0.55); x.arc(W / 2, H * 0.55, W + H, a, a + TAU / 24); x.fill(); } const g = x.createRadialGradient(W / 2, H * 0.5, H * 0.08, W / 2, H * 0.5, W * 0.68); g.addColorStop(0, "rgba(255,236,170,.75)"); g.addColorStop(0.45, "rgba(255,200,110,.08)"); g.addColorStop(1, "rgba(40,8,20,.72)"); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  if (o.glow) { x.save(); x.translate(W / 2, H * 0.56); x.scale(1, H / W); const g = x.createRadialGradient(0, 0, 0, 0, 0, W / 2); g.addColorStop(0, "rgba(255,196,110,.34)"); g.addColorStop(0.55, "rgba(120,130,190,.16)"); g.addColorStop(1, "rgba(60,90,150,0)"); x.fillStyle = g; x.fillRect(-W / 2, -W, W, W * 2); x.restore(); }   // a spotlight, so dark bosses stand out
  if (!cost.flat || o.quality === "high") {
    const was = performance.now(); let ok = false; try { ok = paint3d(c, id, t, plan(o)); } catch { ok = false; }
    solid = ok; if (ok) { if (o.quality !== "high") { if (performance.now() - was > 22) cost.slow++; if (++cost.n === 24) { if (cost.slow > 14) { if (cost.detail < 1 || o.quality === "low") cost.flat = true; else cost.detail = 0.6; } cost.n = cost.slow = 0; } } return; }
  } else solid = false;
  const s = Math.min(W / 224, H / (o.rays ? 236 : 218)); x.translate(W / 2, H - (o.rays ? 10 : 4) * s); x.scale(s, s); boss(x, id, t, o);
}
