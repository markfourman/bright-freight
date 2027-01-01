// The train: a modern freight diesel in deep red and gold, pulling the light through a world of the 1930s. From 3.4 on; the design is the game's own, with no real railway's name or colours.
// From the side it is painted (art/v3.4/, made ready by tools/art34.py). From above it is drawn here, and so is a plain stand-in for each painting, in the same box and colours, for the moment before it has loaded.
import { rr, INK } from "./draw.js"; import { pic } from "./pics.js";
import engineArt from "./art/v3/train-engine.webp"; import wagonArt from "./art/v3/train-wagon.webp"; import tailArt from "./art/v3/train-caboose.webp"; import trackArt from "./art/v3/train-track.webp";
export const trainPics = [engineArt, wagonArt, tailArt, trackArt];
const TAU = Math.PI * 2;
const TEAL = ["#9bd0ee", "#3f86b4", "#235b80", "#163a55"], RED = ["#f0906a", "#c4502f", "#8a3021", "#571d18"], BRASS = ["#fff0b8", "#eab64a", "#a96c22", "#6b3f14"], STEEL = ["#a9b4c4", "#5b6678", "#333b4a", "#1c212c"], WOOD = ["#d9a062", "#a9713a", "#7c4c26", "#4f2e18"];
const down = (x, y0, y1, c, at = [0.05, 0.36, 0.78, 1]) => { const g = x.createLinearGradient(0, y0, 0, y1); c.forEach((q, i) => g.addColorStop(at[i], q)); return g; };
// A tube lit from above, with a little light coming back from the ground.
const tube = (x, y0, y1, c) => { const g = x.createLinearGradient(0, y0, 0, y1); [[0, c[1]], [0.16, c[0]], [0.3, c[1]], [0.66, c[2]], [0.88, c[3]], [1, c[2]]].forEach(([p, q]) => g.addColorStop(p, q)); return g; };
const shape = (x, fill, lw = 4.5) => { x.lineJoin = "round"; x.strokeStyle = INK; x.lineWidth = lw; x.stroke(); x.fillStyle = fill; x.fill(); };
const box = (x, a, b, w, h, r, fill, lw) => { rr(x, a, b, w, h, r); shape(x, fill, lw); };
const poly = (x, p) => { x.beginPath(); for (let i = 0; i < p.length; i += 2) i ? x.lineTo(p[i], p[i + 1]) : x.moveTo(p[i], p[i + 1]); x.closePath(); };
const dot = (x, X, Y, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); };
const rivets = (x, pts, r = 1.5) => { for (const [X, Y] of pts) { dot(x, X, Y + 0.7, r, "rgba(40,18,6,.75)"); dot(x, X, Y, r * 0.85, "#fff3c4"); } };
// Dry brush strokes, so flat colour looks painted. Always the same strokes.
const brush = (x, a, b, w, h, n, light, dark, seed = 7) => { let s = seed; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; x.lineCap = "round"; for (let i = 0; i < n; i++) { const X = a + r() * w, Y = b + r() * h, l = Math.min(a + w - X, 6 + r() * w * 0.4), up = Y < b + h * 0.5; x.strokeStyle = up ? light : dark; x.lineWidth = 0.8 + r() * 1.5; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + l / 2, Y + (r() - 0.5) * 2.4, X + l, Y + (r() - 0.5) * 1.6); x.stroke(); } };
const clip = (x, f) => { x.save(); x.clip(); f(); x.restore(); };
const grain = (x, a, b, w, h, seed = 5) => { let s = seed; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; x.lineWidth = 0.9; for (let i = 0; i < w * h / 90; i++) { const X = a + r() * w, Y = b + r() * h, l = 8 + r() * 26; x.strokeStyle = r() < 0.6 ? "rgba(58,30,12,.45)" : "rgba(255,214,150,.3)"; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + l / 2, Y + (r() - 0.5) * 2.6, Math.min(a + w, X + l), Y); x.stroke(); } if (w > 60) { const X = a + w * (0.25 + r() * 0.5), Y = b + h * 0.5; x.strokeStyle = "rgba(58,30,12,.6)"; for (const q of [1.2, 2.6]) { x.beginPath(); x.ellipse(X, Y, q * 1.7, q * 0.8, 0, 0, TAU); x.stroke(); } } };
const window_ = (x, a, b, w, h) => { box(x, a - 3, b - 3, w + 6, h + 6, 6, down(x, b, b + h, BRASS), 3); rr(x, a, b, w, h, 4); const g = x.createLinearGradient(a, b, a + w, b + h); g.addColorStop(0, "#fff8cf"); g.addColorStop(0.5, "#ffd566"); g.addColorStop(1, "#e08a2c"); x.fillStyle = g; x.fill(); x.fillStyle = "rgba(255,255,255,.55)"; poly(x, [a + w * 0.2, b + 2, a + w * 0.42, b + 2, a + w * 0.2, b + h - 3, a + 2, b + h - 3]); x.fill(); };

// The driver, who leans out of the window and waves a lantern. Each part draws itself inside its own box, from 0,0 to w,h.
const PARTS = {
  driver: { x: -306, y: -158, w: 56, h: 64, draw(x) {   // leans out of the window
    x.beginPath(); x.moveTo(12, 60); x.quadraticCurveTo(12, 38, 30, 37); x.quadraticCurveTo(48, 38, 48, 60); x.closePath(); shape(x, down(x, 37, 60, ["#a9713a", "#7a4a26", "#55301a", "#3c2112"]), 4); poly(x, [24, 38, 36, 38, 30, 49]); x.fillStyle = "#3b78a8"; x.fill(); x.strokeStyle = "rgba(30,14,6,.7)"; x.lineWidth = 1.6; x.beginPath(); x.moveTo(30, 49); x.lineTo(30, 60); x.stroke();
    x.beginPath(); x.ellipse(31, 26, 11.5, 12.5, 0, 0, TAU); shape(x, down(x, 14, 39, ["#ffd9b0", "#f0b483", "#c98256", "#a8653e"]), 4); x.strokeStyle = "#7a2c1c"; x.lineWidth = 2; x.lineCap = "round"; x.beginPath(); x.arc(33, 29, 5.6, 0.25, 2.2); x.stroke();
    x.beginPath(); x.moveTo(16, 17); x.quadraticCurveTo(15, 5, 31, 5); x.quadraticCurveTo(46, 5, 45, 16); x.closePath(); shape(x, down(x, 5, 17, ["#b58452", "#8a5a30", "#5f3a1e", "#472a15"]), 4); poly(x, [17, 16, 45, 14, 51, 19, 34, 20]); shape(x, "#472a15", 3); dot(x, 35, 12, 3, "#7fe9dc");
    for (const a of [26.5, 37]) { dot(x, a, 23.5, 6.2, INK); dot(x, a, 23.5, 4.8, "#eab64a"); dot(x, a, 23.5, 3.5, "#7ff0e0"); dot(x, a - 1, 22.4, 1.2, "#fff"); } } },
  arm: { x: -334, y: -152, w: 48, h: 62, px: 44, py: 48, draw(x) {   // waves: it swings round the shoulder at px, py
    x.lineCap = "round"; x.lineJoin = "round"; for (const [c, w] of [[INK, 15], ["#7a4a26", 10.5], ["#a9713a", 3.4]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(43, 49 - (w < 4 ? 3 : 0)); x.lineTo(25, 38 - (w < 4 ? 3 : 0)); x.lineTo(20, 18); x.stroke(); } dot(x, 20, 14, 8, INK); dot(x, 20, 14, 5.8, "#5b3219"); } },
  lantern: { x: -330, y: -150, w: 32, h: 44, px: 16, py: 4, draw(x) { x.strokeStyle = INK; x.lineWidth = 3; x.beginPath(); x.arc(16, 11, 7, Math.PI, 0); x.stroke(); box(x, 9, 11, 14, 5, 2, side(x, 9, 23, BRASS), 3.4); const g = x.createRadialGradient(16, 24, 1, 16, 24, 10); g.addColorStop(0, "#fffdf0"); g.addColorStop(1, "#ffb63a"); box(x, 8, 16, 16, 16, 4, g, 3.4); x.strokeStyle = "#a96c22"; x.lineWidth = 1.6; x.beginPath(); x.moveTo(13, 16); x.lineTo(13, 32); x.moveTo(19, 16); x.lineTo(19, 32); x.stroke(); box(x, 6, 32, 20, 6, 2, side(x, 6, 26, BRASS), 3.4); } },
};
function side(x, a, b, c) { const g = x.createLinearGradient(a, 0, b, 0);[[0, c[2]], [0.22, c[0]], [0.45, c[1]], [0.85, c[2]], [1, c[3]]].forEach(([p, q]) => g.addColorStop(p, q)); return g; }

// Drawn once at the size it is needed, then copied.
const made = new Map();
const cut = (key, w, h, k, draw) => { let c = made.get(key); if (!c) { c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w * k)); c.height = Math.max(1, Math.ceil(h * k)); const x = c.getContext("2d"); x.scale(k, k); draw(x); made.set(key, c); } return c; };
// A small open wagon from above, waiting beside the board. It lies along the x axis; the drawing is 145 long and 40 wide.
export function wagonTop(x, X, Y, S, up) {
  x.save(); x.translate(X, Y); if (up) x.rotate(Math.PI / 2); x.scale(S / 100, S / 100); x.lineJoin = "round";
  x.fillStyle = "#17100e"; x.fillRect(-77, -4, 154, 8); x.beginPath(); x.roundRect(-72, -21, 144, 42, 6); x.fill(); x.fillStyle = "#9a4a2a"; x.beginPath(); x.roundRect(-68, -17, 136, 34, 4); x.fill(); x.fillStyle = "#6b3a22"; x.fillRect(-63, -12, 126, 24);
  x.strokeStyle = "rgba(20,10,6,.55)"; x.lineWidth = 2; x.beginPath(); for (let i = -42; i <= 42; i += 21) { x.moveTo(i, -12); x.lineTo(i, 12); } x.stroke(); x.fillStyle = "#e0a94a"; for (const a of [-68, 62]) for (const b of [-17, 11]) x.fillRect(a, b, 6, 6); x.restore();
}
// The headlight's beam, with dust in it. t: seconds. on: 0 to 1.
export function beam(x, t, on = 1, len = 520, still = false, at = null) {
  x.save(); x.globalCompositeOperation = "lighter"; const [X, Y] = at || [-18, -164], ray = (up, low, a) => { const g = x.createLinearGradient(X, 0, X + len, 0); g.addColorStop(0, `rgba(255,240,180,${a * on})`); g.addColorStop(0.35, `rgba(255,222,140,${a * 0.5 * on})`); g.addColorStop(1, "rgba(255,210,120,0)"); x.fillStyle = g; x.beginPath(); x.moveTo(X, Y - 14); x.lineTo(X + len, Y + up); x.lineTo(X + len, Y + low); x.lineTo(X, Y + 14); x.closePath(); x.fill(); };
  for (let i = 0; i < 9; i++) ray(-128 + i * 16, 178 - i * 11, 0.075 + i * 0.012); { const g = x.createRadialGradient(X, Y, 0, X, Y, 62); g.addColorStop(0, `rgba(255,255,250,${on})`); g.addColorStop(0.3, `rgba(255,226,140,${0.5 * on})`); g.addColorStop(1, "rgba(255,200,100,0)"); x.fillStyle = g; x.fillRect(X - 62, Y - 62, 124, 124); if (!at) { const l = x.createRadialGradient(-6, -50, 0, -6, -50, 26); l.addColorStop(0, `rgba(255,246,200,${0.7 * on})`); l.addColorStop(1, "rgba(255,200,100,0)"); x.fillStyle = l; x.fillRect(-32, -76, 52, 52); } }
  // where it falls on the rails
  x.save(); x.translate(len * 0.5, 0); x.scale(1, 0.09); const p = x.createRadialGradient(0, 0, 0, 0, 0, len * 0.44); p.addColorStop(0, `rgba(255,226,140,${0.5 * on})`); p.addColorStop(1, "rgba(255,226,140,0)"); x.fillStyle = p; x.beginPath(); x.arc(0, 0, len * 0.44, 0, TAU); x.fill(); x.restore();
  for (let i = 0; i < 22; i++) { const f = ((i * 0.618 + (still ? 0 : t * (0.05 + i % 5 * 0.012))) % 1), h = ((i * 0.7548 + 0.13) % 1 - 0.36) * 250 * f; x.fillStyle = `rgba(255,244,200,${0.55 * on * (1 - f)})`; x.beginPath(); x.arc(X + 20 + f * len * 0.9, Y + h + 30 * f, 1.4 + i % 3 * 0.5, 0, TAU); x.fill(); } x.restore();
}

// The same train from above, on the edge of the board. (X, Y) is where its headlight meets the board; d is the way it faces.
const GOLD = ["#ffe39a", "#e9b04a", "#b97f2a", "#7a4d18"], DEEP = ["#e8705a", "#c2332b", "#8f201f", "#571114"];
const top = (x, short) => {   // 100 to a square, facing right, nose at 0,0. The picture starts at -340,-50.
  const bar = (a, b, w, h, r, c, lw = 6) => box(x, a, b, w, h, r, tube(x, b, b + h, c), lw), fan = X => { dot(x, X, 0, 15, INK); dot(x, X, 0, 12, "#4a4f5c"); x.strokeStyle = "#1c2029"; x.lineWidth = 2.6; for (let k = 0; k < 6; k++) { const a = k * TAU / 6; x.beginPath(); x.moveTo(X, 0); x.lineTo(X + Math.cos(a) * 11, Math.sin(a) * 11); x.stroke(); } dot(x, X, 0, 3.4, "#e9b04a"); }; x.lineJoin = "round";
  x.fillStyle = "rgba(2,8,18,.5)"; rr(x, short ? -80 : -236, -30, short ? 78 : 232, 70, 12); x.fill();
  if (!short) {
    // a wagon with its boards showing, then the walkways along both sides and the long red hood between them
    box(x, -336, -31, 92, 62, 3, WOOD[1], 7); for (let k = 0; k < 5; k++) { rr(x, -334, -29 + k * 11.8, 88, 10.4, 1); x.fillStyle = [WOOD[1], "#b57d43", "#9c6733", "#b0763d", "#99632f"][k]; x.fill(); clip(x, () => grain(x, -334, -29 + k * 11.8, 88, 10.4, 5 + k * 3)); } for (const k of [-337, -252]) { box(x, k, -33, 9, 66, 2, STEEL[1], 4); rivets(x, [[k + 4.5, -26], [k + 4.5, 0], [k + 4.5, 26]], 2); } x.strokeStyle = INK; x.lineWidth = 10; x.beginPath(); x.moveTo(-243, 0); x.lineTo(-226, 0); x.stroke();
    bar(-230, -33, 196, 66, 5, STEEL, 6); for (const y of [-31, 27]) { x.fillStyle = "#e9b04a"; x.fillRect(-227, y, 190, 4); }
    bar(-224, -23, 128, 46, 5, DEEP, 6); rr(x, -224, -23, 128, 46, 5); clip(x, () => brush(x, -222, -21, 124, 42, 40, "rgba(255,200,170,.3)", "rgba(60,6,8,.35)", 5)); for (const k of [-178, -138]) { x.strokeStyle = "rgba(40,8,8,.6)"; x.lineWidth = 2; x.beginPath(); x.moveTo(k, -20); x.lineTo(k, 20); x.stroke(); } fan(-203); fan(-160); box(x, -128, -8, 20, 16, 3, down(x, -8, 8, STEEL), 4);
  }
  // the cab across the full width, with its two front windows, then the nose
  bar(-96, -30, 40, 60, 6, DEEP, 6); box(x, -88, -12, 18, 24, 3, down(x, -12, 12, ["#f59a86", "#d2463a", "#a62c28", "#6d1719"]), 3.5); for (const y of [-25, 3]) { rr(x, -63, y, 9, 22, 2); x.fillStyle = INK; x.fill(); rr(x, -61.5, y + 2, 6, 18, 1.5); x.fillStyle = "#9fd0e0"; x.fill(); }
  poly(x, [-54, -25, -12, -20, -2, -11, -2, 11, -12, 20, -54, 25]); shape(x, tube(x, -25, 25, DEEP), 6); poly(x, [-50, -9, -30, -7, -30, 7, -50, 9]); x.fillStyle = "#3b3f4b"; x.fill(); x.fillStyle = "#e9b04a"; for (const y of [-17, 13]) x.fillRect(-46, y, 30, 4); bar(-4, -27, 7, 54, 2, GOLD, 4); dot(x, -20, 0, 17.5, INK); dot(x, -20, 0, 15, "#e9b04a");
};
export function locoTop(x, X, Y, S, d, on = 1, short = false, gold = false, parts = 0) {
  const m = x.getTransform(), k = Math.max(0.2, Math.round(Math.hypot(m.a, m.b) * S / 100 * 16) / 16), key = `t${k}${short}`; if (!made.has(key)) for (const q of made.keys()) if (q[0] === "t" && !q.startsWith("t" + k)) made.delete(q);
  const c = cut(key, 350, 100, k, q => { q.translate(342, 50); top(q, short); }), u = S / 100; x.save(); x.translate(X, Y); x.rotate(d * Math.PI / 2); if (Math.abs(d) === 2) x.scale(1, -1); x.scale(u, u); x.drawImage(c, -342, -50, 350, 100);
  const l = x.createRadialGradient(-20, 0, 1, -20, 0, 13); l.addColorStop(0, "#fffdf0"); l.addColorStop(0.55, `rgba(255,226,140,${0.55 + 0.45 * on})`); l.addColorStop(1, "#d9902f"); dot(x, -20, 0, 12, l); if (gold) { x.lineWidth = 4.5; x.strokeStyle = "#ffcf3f"; x.beginPath(); x.arc(-20, 0, 17, 0, TAU); x.stroke(); } if (parts) { for (let k = 0; k < Math.min(8, parts); k++) { const q = k * TAU / 8 - Math.PI / 2; dot(x, -20 + Math.cos(q) * 17, Math.sin(q) * 17, 3.6, INK); dot(x, -20 + Math.cos(q) * 17, Math.sin(q) * 17, 2.7, GEMS[k]); } } x.restore();
}

const GEMS = ["#ff4d6a", "#4a7bff", "#38d66b", "#f4fbff", "#b45cff", "#ffd23c", "#ff9a2e", "#4fe3e0"];

/* ---------- The train from the side: the send-off ---------- */
// Sizes in units with the rail at y = 0. LONG: the engine. CAR: a wagon, and the gap to the next one. DECK: how high a wagon's floor is.
export const LONG = 500, CAR = 232, DECK = 47;
const E = LONG / 720, C = 228 / 560, SINK = 3;   // SINK: the wheels stand a little into the rail
// Plain stand-ins, as large as the paintings.
const plain = {
  [engineArt]: [720, 331, x => { for (const X of [82, 144, 207, 501, 561, 623]) { dot(x, X, 306, 20, INK); dot(x, X, 306, 16, "#5b6678"); } box(x, 250, 276, 206, 42, 5, down(x, 276, 318, STEEL)); box(x, 20, 262, 682, 14, 3, GOLD[1]); box(x, 46, 152, 488, 110, 6, down(x, 152, 262, DEEP)); x.fillStyle = GOLD[1]; x.fillRect(49, 212, 410, 22); for (let X = 78; X < 190; X += 20) { x.fillStyle = INK; x.fillRect(X, 210, 10, 42); } box(x, 534, 148, 82, 114, 6, down(x, 148, 262, DEEP)); window_(x, 548, 168, 44, 26); poly(x, [612, 186, 670, 190, 672, 262, 612, 262]); shape(x, down(x, 186, 262, DEEP)); for (const Y of [197, 207, 225]) dot(x, 671, Y, 4, "#fff"); }],
  [wagonArt]: [560, 127, x => { for (const X of [91, 183, 376, 468]) { dot(x, X, 98, 25, INK); dot(x, X, 98, 20, "#8a3021"); } box(x, 10, 26, 540, 34, 4, down(x, 26, 60, ["#6fa8c4", "#3b7590", "#285469", "#183643"])); box(x, 30, 8, 500, 18, 2, WOOD[1]); }],
  [tailArt]: [560, 253, x => { for (const X of [69, 166, 389, 485]) { dot(x, X, 230, 19, INK); dot(x, X, 230, 15, "#5b6678"); } box(x, 20, 200, 520, 14, 3, GOLD[1]); box(x, 54, 168, 450, 42, 3, down(x, 168, 210, DEEP)); x.fillStyle = GOLD[1]; x.fillRect(57, 182, 444, 9); dot(x, 42, 140, 9, INK); dot(x, 42, 140, 6, "#ff3b30"); }],
  [trackArt]: [720, 56, x => { x.fillStyle = "#4c4a50"; x.fillRect(0, 16, 720, 40); x.fillStyle = "#6e4a2c"; for (let i = 6; i < 720; i += 48) x.fillRect(i, 10, 28, 20); x.fillStyle = "#aebccb"; x.fillRect(0, 0, 720, 8); }],
};
const art = src => pic(src) || cut("p" + src, plain[src][0], plain[src][1], 1, plain[src][2]);
const wheelAt = (x, im, k, X, cx, cy, r, spin) => { x.save(); x.translate(X + cx * k, SINK - (im.height - cy) * k); x.rotate(spin); x.beginPath(); x.arc(0, 0, r * k, 0, TAU); x.clip(); x.drawImage(im, (-cx) * k, (-cy) * k, im.width * k, im.height * k); x.restore(); };
const FLAGS = { old: ["#c4402f", "#fff1d2"], paint: ["#8b4fd0", "#ffd23c"], echo: ["#1f8f95", "#fff1d2"], convoy: ["#d98a1f", "#2b1710"], beacon: ["#ffd23c", "#c4402f"], rocket: ["#e2542a", "#ffe27a"] };
// The engine, its nose at x = 0. bob: how much the body rocks. parts: how many lamp parts are on the train, shown as gems round its headlight. gold: the Great Lamp is whole. shine: how brightly the fireworks light it.
export function engineP(x, spin, wave, bob, { parts = 0, gold = false, shine = 0, still = false, engine = "old" } = {}) {
  const im = art(engineArt), X = -LONG, H = im.height * E, Y = SINK - H; x.drawImage(im, X, Y + bob, LONG, H);
  // the driver at his window, waving his lantern
  x.save(); x.translate(X, Y + bob); x.scale(E, E); x.save(); rr(x, 557, 168, 32, 24, 2); x.clip(); x.fillStyle = "#ffd98a"; x.fillRect(556, 166, 34, 28); x.translate(554, 164); x.scale(0.62, 0.62); PARTS.driver.draw(x); x.restore();
  const a = still ? -0.2 : Math.sin(wave * 9) * 0.3 - 0.1; x.save(); x.translate(563, 190); x.rotate(a); x.scale(0.72, 0.72); x.translate(-PARTS.arm.px, -PARTS.arm.py); PARTS.arm.draw(x); x.translate(4, 10); x.rotate(-a * 0.6); PARTS.lantern.draw(x); x.restore(); x.restore();
  // each engine flies its own pennant at the back
  { const [a, b] = FLAGS[engine] || FLAGS.old, w = still ? 0 : Math.sin(wave * 11) * 5, px = X + 52 * E, py = Y + bob + 154 * E; x.lineCap = "round"; for (const [lw, c] of [[6, INK], [3, "#eab64a"]]) { x.lineWidth = lw; x.strokeStyle = c; x.beginPath(); x.moveTo(px, py); x.lineTo(px, py - 58); x.stroke(); } x.beginPath(); x.moveTo(px - 1, py - 57); x.quadraticCurveTo(px - 20, py - 60 + w, px - 42, py - 45 - w); x.quadraticCurveTo(px - 20, py - 34 + w, px - 1, py - 32); x.closePath(); shape(x, a, 4.5); dot(x, px - 13, py - 45 + w * 0.3, 5, b); }
  // the headlight, with a gem for each lamp part on board
  const [hx, hy] = lampAt(bob); if (gold) { x.save(); x.globalCompositeOperation = "lighter"; const g = x.createRadialGradient(hx, hy, 0, hx, hy, 46); g.addColorStop(0, "rgba(255,214,90,.95)"); g.addColorStop(0.4, "rgba(255,180,40,.45)"); g.addColorStop(1, "rgba(255,160,20,0)"); x.fillStyle = g; x.fillRect(hx - 46, hy - 46, 92, 92); x.restore(); dot(x, hx - 7, hy, 13, INK); dot(x, hx - 7, hy, 11, "#ffcf3f"); dot(x, hx - 7, hy, 7.5, "#fff8d8"); }
  for (let i = 0; i < Math.min(8, parts); i++) { const q = -Math.PI * 0.98 + i * Math.PI * 0.98 / 7, gx = hx - 8 + Math.cos(q) * 22, gy = hy + 1 + Math.sin(q) * 21; dot(x, gx, gy, 5, INK); dot(x, gx, gy, 3.8, "#eab64a"); dot(x, gx, gy, 2.7, GEMS[i]); dot(x, gx - 0.8, gy - 0.9, 0.9, "#fff"); }
  if (shine > 0.01) { x.save(); x.globalCompositeOperation = "lighter"; x.globalAlpha = Math.min(0.5, shine); x.drawImage(im, X, Y + bob, LONG, H); x.restore(); }
}
export const lampAt = (bob = 0) => [(672 - 720) * E, SINK - (331 - 203) * E + bob];
// A wagon or the last one, its front end at x = 0. dip: how far cargo that has just landed presses it down.
export function carP(x, kind, spin, dip, shine = 0) {
  const im = art(kind === "tail" ? tailArt : wagonArt), w = im.width * C, h = im.height * C; x.drawImage(im, -w, SINK - h, w, h); if (kind !== "tail") { if (dip) x.drawImage(im, 0, 0, im.width, 54, -w, SINK - h + dip, w, 54 * C); for (const cx of [91, 183, 376, 468]) wheelAt(x, im, C, -w, cx, 98, 25, spin * 2.1); }
  if (shine > 0.01) { x.save(); x.globalCompositeOperation = "lighter"; x.globalAlpha = Math.min(0.5, shine); x.drawImage(im, -w, SINK - h, w, h); x.restore(); }
}
// The track, from the left edge to the right one. U: pixels to a unit. y: the top of the rail.
export function trackP(x, W, y, U) { const im = art(trackArt), w = 470 * U, h = im.height / im.width * w; for (let a = 0; a < W; a += w - 0.5) x.drawImage(im, a, y - 1, w, h); return h; }
