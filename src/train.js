// The train, after the one on the cover: blue boiler, red cab roof and cowcatcher, brass bands, a goggled driver with a lantern.
// It is built from separate parts, each with its own size and place. To swap one for a painted picture, import the picture and put it in PAINTED under
// the part's name: it is drawn in the same box, and everything else stays as it is. The pictures should have a see-through background.
import { rr, INK } from "./draw.js"; import { pic } from "./pics.js";
import engineArt from "./art/v3/train-engine.webp"; import wagonArt from "./art/v3/train-wagon.webp"; import cabooseArt from "./art/v3/train-caboose.webp"; import trackArt from "./art/v3/train-track.webp";
export const trainPics = [engineArt, wagonArt, cabooseArt, trackArt];
export const PAINTED = {};   // for example { boiler: boilerPic }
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

// Every part draws itself inside its own box, from 0,0 to w,h. x and y: where the box goes. The nose of the train is x = 0 and the rail is y = 0.
export const PARTS = {
  frame: { x: -312, y: -64, w: 296, h: 26, draw(x) {
    box(x, 4, 5, 286, 15, 4, down(x, 5, 20, RED)); clip(x, () => brush(x, 4, 5, 286, 15, 34, "rgba(255,190,150,.2)", "rgba(50,10,8,.16)", 21)); x.fillStyle = "#eab64a"; x.fillRect(6, 4.5, 282, 2.6); rivets(x, Array.from({ length: 19 }, (_, i) => [14 + i * 15, 14])); } },
  boiler: { x: -218, y: -142, w: 142, h: 84, draw(x) {
    box(x, 4, 5, 134, 74, 9, tube(x, 5, 79, TEAL)); clip(x, () => { brush(x, 4, 7, 134, 70, 70, "rgba(200,255,246,.28)", "rgba(6,30,40,.35)", 3); x.fillStyle = "rgba(235,255,250,.5)"; rr(x, 8, 14, 126, 3.4, 2); x.fill(); });
    for (const k of [8, 50, 92, 126]) { box(x, k, 3, 9, 78, 2, tube(x, 3, 81, BRASS), 3); rivets(x, [9, 24, 40, 56, 71].map(y => [k + 4.5, y]), 1.4); } } },
  tank: { x: -196, y: -90, w: 76, h: 34, draw(x) { box(x, 4, 4, 68, 26, 5, down(x, 4, 30, TEAL)); clip(x, () => brush(x, 4, 4, 68, 26, 22, "rgba(200,255,246,.3)", "rgba(6,30,40,.35)", 13)); rr(x, 9, 9, 58, 16, 3); x.strokeStyle = "#eab64a"; x.lineWidth = 2; x.stroke(); } },
  smokebox: { x: -88, y: -146, w: 72, h: 92, draw(x) {
    box(x, 4, 9, 44, 76, 5, tube(x, 9, 85, STEEL)); clip(x, () => brush(x, 4, 10, 44, 74, 34, "rgba(220,232,250,.25)", "rgba(6,8,16,.4)", 17)); rivets(x, [16, 30, 46, 62, 77].map(y => [9.5, y])); rr(x, 16, 44, 20, 20, 3); x.strokeStyle = "rgba(10,12,20,.8)"; x.lineWidth = 2; x.stroke(); rivets(x, [[19, 47], [33, 47], [19, 61], [33, 61]], 1.1);
    box(x, 44, 4, 13, 86, 5, tube(x, 4, 90, BRASS)); rivets(x, [12, 26, 40, 54, 68, 82].map(y => [50.5, y]), 1.6);
    x.beginPath(); x.ellipse(56, 47, 11, 34, 0, -Math.PI / 2, Math.PI / 2); x.closePath(); shape(x, tube(x, 13, 81, TEAL), 4); x.beginPath(); x.ellipse(57, 47, 8, 19, 0, -Math.PI / 2, Math.PI / 2); x.closePath(); shape(x, tube(x, 28, 66, BRASS), 3); dot(x, 61, 47, 5.5, "#fffbe0"); } },
  chimney: { x: -82, y: -210, w: 48, h: 74, draw(x) {
    box(x, 11, 14, 25, 50, 3, side(x, 11, 36, STEEL)); clip(x, () => brush(x, 11, 14, 25, 50, 12, "rgba(220,232,250,.2)", "rgba(6,8,16,.3)", 9)); box(x, 5, 6, 37, 12, 4, side(x, 5, 42, STEEL)); box(x, 8, 19, 31, 6, 3, side(x, 8, 39, BRASS), 3); poly(x, [11, 58, 36, 58, 44, 70, 3, 70]); shape(x, side(x, 3, 44, BRASS), 4); } },
  dome: { x: -166, y: -184, w: 48, h: 50, draw(x) { box(x, 5, 36, 38, 10, 4, side(x, 5, 43, BRASS)); x.beginPath(); x.moveTo(9, 38); x.lineTo(9, 24); x.arc(24, 24, 15, Math.PI, 0); x.lineTo(39, 38); x.closePath(); shape(x, side(x, 9, 39, BRASS)); dot(x, 24, 7, 4, INK); dot(x, 24, 7, 2.6, "#ffe9a6"); x.fillStyle = "rgba(255,255,240,.75)"; x.beginPath(); x.ellipse(17.5, 22, 2.6, 8, 0.12, 0, TAU); x.fill(); } },
  valve: { x: -192, y: -172, w: 22, h: 36, draw(x) { box(x, 6, 12, 10, 21, 2, side(x, 6, 16, BRASS), 4); box(x, 4, 21, 14, 4, 2, "#c98a34", 3); box(x, 7, 4, 8, 9, 4, side(x, 7, 15, BRASS), 3.5); } },
  pipes: { x: -214, y: -122, w: 152, h: 78, draw(x) {
    const pipe = (pts, w) => { x.lineJoin = x.lineCap = "round"; for (const [c, k, o] of [[INK, w + 4.5, 0], ["#a96c22", w, 0], ["#ffe08a", w * 0.36, -w * 0.18]]) { x.strokeStyle = c; x.lineWidth = k; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b + o) : x.moveTo(a, b + o)); x.stroke(); } };
    pipe([[6, 12], [144, 12]], 4.4); for (const k of [22, 74, 126]) { dot(x, k, 12, 5.4, INK); dot(x, k, 12, 3.8, "#eab64a"); dot(x, k - 1, 11, 1.4, "#fff6cf"); } pipe([[84, 40], [108, 40], [112, 45], [112, 68]], 5); for (const [a, b] of [[88, 40], [112, 62]]) { dot(x, a, b, 6, INK); dot(x, a, b, 4.2, "#eab64a"); } } },
  cab: { x: -308, y: -160, w: 100, h: 104, draw(x) {
    box(x, 5, 10, 90, 88, 4, down(x, 10, 98, TEAL, [0, 0.25, 0.75, 1])); clip(x, () => brush(x, 5, 10, 90, 88, 60, "rgba(200,255,246,.22)", "rgba(6,30,40,.35)", 31)); window_(x, 15, 22, 34, 34); window_(x, 64, 22, 22, 34); rr(x, 13, 67, 74, 25, 3); x.strokeStyle = "#eab64a"; x.lineWidth = 2.2; x.stroke(); rivets(x, [[9, 15], [91, 15], [9, 93], [91, 93], [9, 54], [91, 54]]); } },
  roof: { x: -322, y: -181, w: 128, h: 40, draw(x) { x.beginPath(); x.moveTo(4, 33); x.quadraticCurveTo(8, 9, 64, 7); x.quadraticCurveTo(120, 9, 124, 33); x.quadraticCurveTo(64, 25, 4, 33); x.closePath(); shape(x, down(x, 7, 34, RED)); clip(x, () => { brush(x, 6, 9, 116, 22, 26, "rgba(255,200,160,.24)", "rgba(60,12,8,.14)", 41); }); box(x, 46, 4, 36, 8, 3, down(x, 4, 12, STEEL), 3.5); rivets(x, [[14, 27], [34, 23.5], [94, 23.5], [114, 27]]); } },
  driver: { x: -306, y: -158, w: 56, h: 64, draw(x) {   // leans out of the window
    x.beginPath(); x.moveTo(12, 60); x.quadraticCurveTo(12, 38, 30, 37); x.quadraticCurveTo(48, 38, 48, 60); x.closePath(); shape(x, down(x, 37, 60, ["#a9713a", "#7a4a26", "#55301a", "#3c2112"]), 4); poly(x, [24, 38, 36, 38, 30, 49]); x.fillStyle = "#3b78a8"; x.fill(); x.strokeStyle = "rgba(30,14,6,.7)"; x.lineWidth = 1.6; x.beginPath(); x.moveTo(30, 49); x.lineTo(30, 60); x.stroke();
    x.beginPath(); x.ellipse(31, 26, 11.5, 12.5, 0, 0, TAU); shape(x, down(x, 14, 39, ["#ffd9b0", "#f0b483", "#c98256", "#a8653e"]), 4); x.strokeStyle = "#7a2c1c"; x.lineWidth = 2; x.lineCap = "round"; x.beginPath(); x.arc(33, 29, 5.6, 0.25, 2.2); x.stroke();
    x.beginPath(); x.moveTo(16, 17); x.quadraticCurveTo(15, 5, 31, 5); x.quadraticCurveTo(46, 5, 45, 16); x.closePath(); shape(x, down(x, 5, 17, ["#b58452", "#8a5a30", "#5f3a1e", "#472a15"]), 4); poly(x, [17, 16, 45, 14, 51, 19, 34, 20]); shape(x, "#472a15", 3); dot(x, 35, 12, 3, "#7fe9dc");
    for (const a of [26.5, 37]) { dot(x, a, 23.5, 6.2, INK); dot(x, a, 23.5, 4.8, "#eab64a"); dot(x, a, 23.5, 3.5, "#7ff0e0"); dot(x, a - 1, 22.4, 1.2, "#fff"); } } },
  arm: { x: -334, y: -152, w: 48, h: 62, px: 44, py: 48, draw(x) {   // waves: it swings round the shoulder at px, py
    x.lineCap = "round"; x.lineJoin = "round"; for (const [c, w] of [[INK, 15], ["#7a4a26", 10.5], ["#a9713a", 3.4]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(43, 49 - (w < 4 ? 3 : 0)); x.lineTo(25, 38 - (w < 4 ? 3 : 0)); x.lineTo(20, 18); x.stroke(); } dot(x, 20, 14, 8, INK); dot(x, 20, 14, 5.8, "#5b3219"); } },
  lantern: { x: -330, y: -150, w: 32, h: 44, px: 16, py: 4, draw(x) { x.strokeStyle = INK; x.lineWidth = 3; x.beginPath(); x.arc(16, 11, 7, Math.PI, 0); x.stroke(); box(x, 9, 11, 14, 5, 2, side(x, 9, 23, BRASS), 3.4); const g = x.createRadialGradient(16, 24, 1, 16, 24, 10); g.addColorStop(0, "#fffdf0"); g.addColorStop(1, "#ffb63a"); box(x, 8, 16, 16, 16, 4, g, 3.4); x.strokeStyle = "#a96c22"; x.lineWidth = 1.6; x.beginPath(); x.moveTo(13, 16); x.lineTo(13, 32); x.moveTo(19, 16); x.lineTo(19, 32); x.stroke(); box(x, 6, 32, 20, 6, 2, side(x, 6, 26, BRASS), 3.4); } },
  headlamp: { x: -62, y: -186, w: 52, h: 48, draw(x) { box(x, 12, 36, 14, 9, 2, "#a96c22", 4); box(x, 5, 6, 30, 32, 6, tube(x, 6, 38, TEAL)); box(x, 32, 3, 8, 38, 3, tube(x, 3, 41, BRASS), 4); x.beginPath(); x.ellipse(40, 22, 7, 15, 0, -Math.PI / 2, Math.PI / 2); x.closePath(); shape(x, "#fff7cf", 4); } },
  cylinder: { x: -92, y: -46, w: 62, h: 38, draw(x) { box(x, 9, 5, 44, 28, 6, tube(x, 5, 33, TEAL)); for (const k of [6, 45]) box(x, k, 3, 10, 32, 3, tube(x, 3, 35, BRASS), 4); rivets(x, [[11, 9], [11, 19], [11, 29], [50, 9], [50, 19], [50, 29]]); } },
  catcher: { x: -46, y: -62, w: 52, h: 62, draw(x) {
    box(x, 4, 4, 34, 15, 4, down(x, 4, 19, RED)); poly(x, [6, 18, 30, 18, 48, 57, 6, 57]); shape(x, down(x, 18, 57, RED)); x.strokeStyle = "#34110e"; x.lineWidth = 3.4; x.lineCap = "round"; for (const k of [0, 1, 2, 3]) { x.beginPath(); x.moveTo(11 + k * 5.6, 24); x.lineTo(12 + k * 9.6, 52); x.stroke(); } x.strokeStyle = "rgba(255,196,160,.6)"; x.lineWidth = 1.3; for (const k of [0, 1, 2, 3]) { x.beginPath(); x.moveTo(13.6 + k * 5.6, 24); x.lineTo(14.8 + k * 9.6, 52); x.stroke(); }
    box(x, 24, 3, 12, 17, 4, side(x, 24, 36, BRASS), 4); x.beginPath(); x.ellipse(36, 11.5, 4.5, 7, 0, -Math.PI / 2, Math.PI / 2); x.closePath(); shape(x, "#fff7cf", 3); } },
  wheel: { x: 0, y: 0, w: 64, h: 64, draw(x) {   // the middle is 32,32; big wheels and small ones use the same part
    dot(x, 32, 32, 30, INK); dot(x, 32, 32, 27.5, "#d39a3e"); x.strokeStyle = "#ffe9a6"; x.lineWidth = 1.5; x.beginPath(); x.arc(32, 32, 26.5, Math.PI * 1.05, Math.PI * 1.75); x.stroke(); dot(x, 32, 32, 23.5, INK); dot(x, 32, 32, 22, "#2a1c20"); for (let k = 0; k < 10; k++) { const a = k * TAU / 10, c = Math.cos(a), q = Math.sin(a); for (const [col, w] of [[INK, 6.4], ["#c4502f", 3.8], ["#f0906a", 1.1]]) { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(32 + c * 5, 32 + q * 5); x.lineTo(32 + c * 22, 32 + q * 22); x.stroke(); } }
    x.beginPath(); x.arc(32, 32, 22, 2.45, 3.85); x.closePath(); x.fillStyle = "#a83c28"; x.strokeStyle = INK; x.lineWidth = 2; x.fill(); x.stroke(); dot(x, 32, 32, 8, INK); dot(x, 32, 32, 6, "#eab64a"); dot(x, 30.5, 30.5, 2.2, "#fff3c4"); } },
  rod: { x: 0, y: 0, w: 128, h: 18, draw(x) { rr(x, 9, 5, 110, 8, 4); shape(x, down(x, 5, 13, ["#f2f6fb", "#b9c5d3", "#77859a", "#566278"]), 4); for (const k of [9, 64, 119]) { dot(x, k, 9, 8, INK); dot(x, k, 9, 5.8, "#c5cfdb"); dot(x, k, 9, 2.6, "#a96c22"); } } },
  // One wagon. Its cargo stands on the deck, 34 above the rail.
  wagon: { x: -164, y: -52, w: 168, h: 44, draw(x) {
    box(x, 6, 14, 154, 8, 1, WOOD[1], 4.5); for (const [y, h, s] of [[21, 11, 5], [31, 7, 11]]) { box(x, 6, y, 154, h, 1, down(x, y, y + h, WOOD), 3.5); clip(x, () => grain(x, 6, y, 154, h, s)); } x.fillStyle = "rgba(255,220,160,.45)"; x.fillRect(8, 14.5, 150, 1.6);
    for (const k of [6, 80, 151]) { box(x, k - 2, 12, 12, 27, 2, side(x, k - 2, k + 10, STEEL), 3.5); rivets(x, [[k + 4, 17], [k + 4, 25], [k + 4, 34]], 1.5); } box(x, 6, 37, 154, 4.5, 1, down(x, 37, 42, RED), 3); } },
  coupling: { x: -4, y: -34, w: 22, h: 14, draw(x) { x.lineCap = "round"; for (const [c, w] of [[INK, 9], ["#77859a", 5]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(4, 7); x.lineTo(18, 7); x.stroke(); } } },
};
function side(x, a, b, c) { const g = x.createLinearGradient(a, 0, b, 0);[[0, c[2]], [0.22, c[0]], [0.45, c[1]], [0.85, c[2]], [1, c[3]]].forEach(([p, q]) => g.addColorStop(p, q)); return g; }

// Each part is drawn once at the size it is needed, then copied, so the train costs little to move.
const made = new Map(); let sharp = 0;
const cut = (key, w, h, k, draw) => { let c = made.get(key); if (!c) { c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w * k)); c.height = Math.max(1, Math.ceil(h * k)); const x = c.getContext("2d"); x.scale(k, k); draw(x); made.set(key, c); } return c; };
const size = x => { const m = x.getTransform(), k = Math.max(0.2, Math.min(3, Math.round(Math.hypot(m.a, m.b) * 12) / 12)); if (sharp && Math.abs(k - sharp) > 0.01) for (const q of made.keys()) if (q[0] === "s") made.delete(q); sharp = k; return k; };
const put = (x, name, X, Y, w = PARTS[name].w, h = PARTS[name].h) => { const p = PARTS[name], im = PAINTED[name] && pic(PAINTED[name]); x.drawImage(im || cut("s" + name, p.w, p.h, sharp, q => p.draw(q)), X, Y, w, h); };
const part = (x, name) => put(x, name, PARTS[name].x, PARTS[name].y);
const swing = (x, name, a) => { const p = PARTS[name]; x.save(); x.translate(p.x + p.px, p.y + p.py); x.rotate(a); put(x, name, -p.px, -p.py); x.restore(); };
const wheel = (x, X, r, spin) => { x.save(); x.translate(X, -r); x.rotate(spin); put(x, "wheel", -r * 1.067, -r * 1.067, r * 2.133, r * 2.133); x.restore(); };

const BIG = [-276, -218, -160], R = 27;
// The engine from the side. spin: how far the big wheels have turned. wave: seconds, for the driver's arm. bob: how much the body rocks.
export function engine(x, spin, wave = 0, bob = 0) {
  size(x); const cx = Math.cos(spin), sy = Math.sin(spin);
  for (const X of BIG) wheel(x, X, R, spin); wheel(x, -112, 14, spin * R / 14); wheel(x, -70, 14, spin * R / 14);
  x.save(); x.translate(0, bob);
  part(x, "chimney"); part(x, "dome"); part(x, "valve"); part(x, "boiler"); part(x, "smokebox"); part(x, "pipes"); part(x, "tank"); part(x, "cab"); part(x, "driver"); part(x, "roof"); part(x, "headlamp"); part(x, "frame"); part(x, "catcher"); part(x, "cylinder");
  const a = Math.sin(wave * 9) * 0.3 - 0.12; swing(x, "arm", a); { const p = PARTS.arm, c = Math.cos(a), s = Math.sin(a), hx = 20 - p.px, hy = 14 - p.py; x.save(); x.translate(p.x + p.px + hx * c - hy * s, p.y + p.py + hx * s + hy * c); x.rotate(-a * 0.6); put(x, "lantern", -16, -4); x.restore(); }
  x.restore();
  // rods: one joins the wheels, one is pushed by the cylinder
  const px = cx * 13, py = -R + sy * 13; x.lineCap = "round"; const head = -92 + cx * 9; for (const [c, w] of [[INK, 9], ["#b9c5d3", 5]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(-160 + px, py); x.lineTo(head - 22, -27); x.lineTo(-84, -27 + bob); x.stroke(); }
  put(x, "rod", BIG[0] + px - 9, py - 9, BIG[2] - BIG[0] + 18, 18);
}
// A wagon. dip: how far it is pressed down on its springs by cargo that has just landed.
// A small open wagon from above, waiting beside the board. It lies along the x axis; the drawing is 145 long and 40 wide.
export function wagonTop(x, X, Y, S, up) {
  x.save(); x.translate(X, Y); if (up) x.rotate(Math.PI / 2); x.scale(S / 100, S / 100); x.lineJoin = "round";
  x.fillStyle = "#17100e"; x.fillRect(-77, -4, 154, 8); x.beginPath(); x.roundRect(-72, -21, 144, 42, 6); x.fill(); x.fillStyle = "#9a4a2a"; x.beginPath(); x.roundRect(-68, -17, 136, 34, 4); x.fill(); x.fillStyle = "#6b3a22"; x.fillRect(-63, -12, 126, 24);
  x.strokeStyle = "rgba(20,10,6,.55)"; x.lineWidth = 2; x.beginPath(); for (let i = -42; i <= 42; i += 21) { x.moveTo(i, -12); x.lineTo(i, 12); } x.stroke(); x.fillStyle = "#e0a94a"; for (const a of [-68, 62]) for (const b of [-17, 11]) x.fillRect(a, b, 6, 6); x.restore();
}
export function wagon(x, spin, dip = 0) { size(x); for (const X of [-134, -104, -62, -32]) wheel(x, X, 12, spin * R / 12); x.save(); x.translate(0, dip); part(x, "coupling"); part(x, "wagon"); x.restore(); }

// The headlight's beam, with dust in it. t: seconds. on: 0 to 1.
export function beam(x, t, on = 1, len = 520, still = false, at = null) {
  x.save(); x.globalCompositeOperation = "lighter"; const [X, Y] = at || [-18, -164], ray = (up, low, a) => { const g = x.createLinearGradient(X, 0, X + len, 0); g.addColorStop(0, `rgba(255,240,180,${a * on})`); g.addColorStop(0.35, `rgba(255,222,140,${a * 0.5 * on})`); g.addColorStop(1, "rgba(255,210,120,0)"); x.fillStyle = g; x.beginPath(); x.moveTo(X, Y - 14); x.lineTo(X + len, Y + up); x.lineTo(X + len, Y + low); x.lineTo(X, Y + 14); x.closePath(); x.fill(); };
  for (let i = 0; i < 9; i++) ray(-128 + i * 16, 178 - i * 11, 0.075 + i * 0.012); { const g = x.createRadialGradient(X, Y, 0, X, Y, 62); g.addColorStop(0, `rgba(255,250,220,${0.95 * on})`); g.addColorStop(0.3, `rgba(255,226,140,${0.5 * on})`); g.addColorStop(1, "rgba(255,200,100,0)"); x.fillStyle = g; x.fillRect(X - 62, Y - 62, 124, 124); if (!at) { const l = x.createRadialGradient(-6, -50, 0, -6, -50, 26); l.addColorStop(0, `rgba(255,246,200,${0.7 * on})`); l.addColorStop(1, "rgba(255,200,100,0)"); x.fillStyle = l; x.fillRect(-32, -76, 52, 52); } }
  // where it falls on the rails
  x.save(); x.translate(len * 0.5, 0); x.scale(1, 0.09); const p = x.createRadialGradient(0, 0, 0, 0, 0, len * 0.44); p.addColorStop(0, `rgba(255,226,140,${0.5 * on})`); p.addColorStop(1, "rgba(255,226,140,0)"); x.fillStyle = p; x.beginPath(); x.arc(0, 0, len * 0.44, 0, TAU); x.fill(); x.restore();
  for (let i = 0; i < 22; i++) { const f = ((i * 0.618 + (still ? 0 : t * (0.05 + i % 5 * 0.012))) % 1), h = ((i * 0.7548 + 0.13) % 1 - 0.36) * 250 * f; x.fillStyle = `rgba(255,244,200,${0.55 * on * (1 - f)})`; x.beginPath(); x.arc(X + 20 + f * len * 0.9, Y + h + 30 * f, 1.4 + i % 3 * 0.5, 0, TAU); x.fill(); } x.restore();
}

// The same train from above, on the edge of the board. (X, Y) is where its headlight meets the board; d is the way it faces.
const top = (x, short) => {   // 100 to a square, facing right, nose at 0,0. The picture starts at -340,-50.
  const bar = (a, b, w, h, r, c, lw = 6) => box(x, a, b, w, h, r, tube(x, b, b + h, c), lw); x.lineJoin = "round";
  x.fillStyle = "rgba(2,8,18,.5)"; rr(x, short ? -80 : -236, -30, short ? 78 : 232, 70, 12); x.fill();
  if (!short) {
    // a wagon with its boards showing, then the cab's red roof
    box(x, -336, -31, 92, 62, 3, WOOD[1], 7); for (let k = 0; k < 5; k++) { rr(x, -334, -29 + k * 11.8, 88, 10.4, 1); x.fillStyle = [WOOD[1], "#b57d43", "#9c6733", "#b0763d", "#99632f"][k]; x.fill(); clip(x, () => grain(x, -334, -29 + k * 11.8, 88, 10.4, 5 + k * 3)); } for (const k of [-337, -252]) { box(x, k, -33, 9, 66, 2, STEEL[1], 4); rivets(x, [[k + 4.5, -26], [k + 4.5, 0], [k + 4.5, 26]], 2); } x.strokeStyle = INK; x.lineWidth = 10; x.beginPath(); x.moveTo(-243, 0); x.lineTo(-226, 0); x.stroke();
    bar(-150, -31, 104, 62, 5, RED, 6); bar(-228, -35, 80, 70, 8, RED, 7); rr(x, -228, -35, 80, 70, 8); clip(x, () => brush(x, -226, -33, 76, 66, 40, "rgba(255,200,160,.35)", "rgba(60,12,8,.35)", 5)); box(x, -206, -15, 38, 30, 4, down(x, -15, 15, STEEL), 5); rivets(x, [[-220, -27], [-156, -27], [-220, 27], [-156, 27]], 2.4);
    bar(-150, -25, 76, 50, 6, TEAL, 6); rr(x, -150, -25, 76, 50, 6); clip(x, () => brush(x, -148, -23, 72, 46, 22, "rgba(200,255,246,.3)", "rgba(6,30,40,.35)", 3)); for (const k of [-146, -114, -84]) bar(k, -27, 9, 54, 2, BRASS, 4); dot(x, -98, 0, 15, INK); { const g = x.createRadialGradient(-102, -4, 1, -98, 0, 13); g.addColorStop(0, "#fff6cf"); g.addColorStop(0.5, "#eab64a"); g.addColorStop(1, "#8a5518"); dot(x, -98, 0, 12, g); }
  }
  bar(-76, -26, 46, 52, 6, STEEL, 6); bar(-37, -28, 9, 56, 3, BRASS, 5); dot(x, -57, 0, 16, INK); dot(x, -57, 0, 13, "#eab64a"); dot(x, -57, 0, 9.5, "#4b5566"); dot(x, -57, 0, 6.5, "#07090e");
  poly(x, [-30, -35, -14, -29, 1, 0, -14, 29, -30, 35]); shape(x, tube(x, -35, 35, RED), 7); x.strokeStyle = "#571d18"; x.lineWidth = 3; for (const k of [-22, -11, 11, 22]) { x.beginPath(); x.moveTo(-28, k * 1.15); x.lineTo(-12, k * 0.75); x.stroke(); } dot(x, -20, 0, 17.5, INK); dot(x, -20, 0, 15, "#eab64a");
};
export function locoTop(x, X, Y, S, d, on = 1, short = false, gold = false, parts = 0) {
  const m = x.getTransform(), k = Math.max(0.2, Math.round(Math.hypot(m.a, m.b) * S / 100 * 16) / 16), key = `t${k}${short}`; if (!made.has(key)) for (const q of made.keys()) if (q[0] === "t" && !q.startsWith("t" + k)) made.delete(q);
  const c = cut(key, 350, 100, k, q => { q.translate(342, 50); top(q, short); }), u = S / 100; x.save(); x.translate(X, Y); x.rotate(d * Math.PI / 2); if (Math.abs(d) === 2) x.scale(1, -1); x.scale(u, u); x.drawImage(c, -342, -50, 350, 100);
  const l = x.createRadialGradient(-20, 0, 1, -20, 0, 13); l.addColorStop(0, "#fffdf0"); l.addColorStop(0.55, `rgba(255,226,140,${0.55 + 0.45 * on})`); l.addColorStop(1, "#d9902f"); dot(x, -20, 0, 12, l); if (gold) { x.lineWidth = 4.5; x.strokeStyle = "#ffcf3f"; x.beginPath(); x.arc(-20, 0, 17, 0, TAU); x.stroke(); } if (parts) { for (let k = 0; k < Math.min(8, parts); k++) { const q = k * TAU / 8 - Math.PI / 2; dot(x, -20 + Math.cos(q) * 17, Math.sin(q) * 17, 3.6, INK); dot(x, -20 + Math.cos(q) * 17, Math.sin(q) * 17, 2.7, GEMS[k]); } } x.restore();
}

/* ---------- The painted train of the send-off ---------- */
// Sizes in the same units as above, with the rail at y = 0. LONG: the engine with its tender. CAR: a wagon or the caboose, and the gap to the next one. DECK: how high a wagon's floor is.
export const LONG = 360, CAR = 232, DECK = 47;
export const painted = () => trainPics.map(pic).every(Boolean);
const E = LONG / 720, C = 228 / 560, SINK = 3;   // SINK: the wheels stand a little into the rail
const wheelAt = (x, im, k, X, cx, cy, r, spin) => { x.save(); x.translate(X + cx * k, SINK - (im.height - cy) * k); x.rotate(spin); x.beginPath(); x.arc(0, 0, r * k, 0, TAU); x.clip(); x.drawImage(im, (-cx) * k, (-cy) * k, im.width * k, im.height * k); x.restore(); };
const FLAGS = { old: ["#c4402f", "#fff1d2"], paint: ["#8b4fd0", "#ffd23c"], echo: ["#1f8f95", "#fff1d2"], convoy: ["#d98a1f", "#2b1710"], beacon: ["#ffd23c", "#c4402f"], rocket: ["#e2542a", "#ffe27a"] };
const GEMS = ["#ff4d6a", "#4a7bff", "#38d66b", "#f4fbff", "#b45cff", "#ffd23c", "#ff9a2e", "#4fe3e0"];
// The engine, its nose at x = 0. bob: how much the body rocks. parts: how many lamp parts are on the train, shown as gems round its headlight. gold: the Great Lamp is whole. shine: how brightly the fireworks light it.
export function engineP(x, spin, wave, bob, { parts = 0, gold = false, shine = 0, still = false, engine = "old" } = {}) {
  const im = pic(engineArt), X = -LONG, H = im.height * E, Y = SINK - H; x.drawImage(im, X, Y + bob, LONG, H); for (const [cx, cy, r] of [[525, 305, 23], [627, 305, 23]]) wheelAt(x, im, E, X, cx, cy, r, spin * 1.9);
  // the driver at his window, waving his lantern
  x.save(); x.translate(X, Y + bob); x.scale(E, E); x.save(); rr(x, 161, 92, 36, 53, 6); x.clip(); x.fillStyle = "#ffd98a"; x.fillRect(158, 90, 44, 58); x.translate(150, 84); x.scale(1.06, 1.06); PARTS.driver.draw(x); x.restore();
  const a = still ? -0.2 : Math.sin(wave * 9) * 0.3 - 0.1; x.save(); x.translate(166, 136); x.rotate(a); x.scale(1.15, 1.15); x.translate(-PARTS.arm.px, -PARTS.arm.py); PARTS.arm.draw(x); x.translate(4, 10); x.rotate(-a * 0.6); PARTS.lantern.draw(x); x.restore(); x.restore();
  // each engine flies its own pennant behind the cab
  { const [a, b] = FLAGS[engine] || FLAGS.old, w = still ? 0 : Math.sin(wave * 11) * 5, px = X + 14, py = Y + bob + 62; x.lineCap = "round"; for (const [lw, c] of [[6, INK], [3, "#eab64a"]]) { x.lineWidth = lw; x.strokeStyle = c; x.beginPath(); x.moveTo(px, py); x.lineTo(px, py - 58); x.stroke(); } x.beginPath(); x.moveTo(px - 1, py - 57); x.quadraticCurveTo(px - 20, py - 60 + w, px - 42, py - 45 - w); x.quadraticCurveTo(px - 20, py - 34 + w, px - 1, py - 32); x.closePath(); shape(x, a, 4.5); dot(x, px - 13, py - 45 + w * 0.3, 5, b); }
  // the headlight, with a gem for each lamp part on board
  const [hx, hy] = lampAt(bob); if (gold) { x.save(); x.globalCompositeOperation = "lighter"; const g = x.createRadialGradient(hx, hy, 0, hx, hy, 46); g.addColorStop(0, "rgba(255,214,90,.95)"); g.addColorStop(0.4, "rgba(255,180,40,.45)"); g.addColorStop(1, "rgba(255,160,20,0)"); x.fillStyle = g; x.fillRect(hx - 46, hy - 46, 92, 92); x.restore(); dot(x, hx - 7, hy, 13, INK); dot(x, hx - 7, hy, 11, "#ffcf3f"); dot(x, hx - 7, hy, 7.5, "#fff8d8"); }
  for (let i = 0; i < Math.min(8, parts); i++) { const q = -Math.PI * 0.98 + i * Math.PI * 0.98 / 7, gx = hx - 8 + Math.cos(q) * 22, gy = hy + 1 + Math.sin(q) * 21; dot(x, gx, gy, 5, INK); dot(x, gx, gy, 3.8, "#eab64a"); dot(x, gx, gy, 2.7, GEMS[i]); dot(x, gx - 0.8, gy - 0.9, 0.9, "#fff"); }
  if (shine > 0.01) { x.save(); x.globalCompositeOperation = "lighter"; x.globalAlpha = Math.min(0.5, shine); x.drawImage(im, X, Y + bob, LONG, H); x.restore(); }
}
export const lampAt = (bob = 0) => [(617 - 720) * E, SINK - (331 - 57) * E + bob];
// A wagon or the caboose, its front end at x = 0. dip: how far cargo that has just landed presses it down.
export function carP(x, kind, spin, dip, shine = 0) {
  const im = pic(kind === "caboose" ? cabooseArt : wagonArt), w = im.width * C, h = im.height * C; x.drawImage(im, -w, SINK - h, w, h); if (kind !== "caboose") { if (dip) x.drawImage(im, 0, 0, im.width, 54, -w, SINK - h + dip, w, 54 * C); for (const cx of [91, 183, 376, 468]) wheelAt(x, im, C, -w, cx, 98, 25, spin * 2.1); }
  if (shine > 0.01) { x.save(); x.globalCompositeOperation = "lighter"; x.globalAlpha = Math.min(0.5, shine); x.drawImage(im, -w, SINK - h, w, h); x.restore(); }
}
// The track, from the left edge to the right one. U: pixels to a unit. y: the top of the rail.
export function trackP(x, W, y, U) { const im = pic(trackArt), w = 470 * U, h = im.height / im.width * w; for (let a = 0; a < W; a += w - 0.5) x.drawImage(im, a, y - 1, w, h); return h; }
