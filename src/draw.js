// Pieces, crates, walls, icons. Draws shapes only: knows nothing about whose turn it is.
import { gainOf } from "./rules.js";
export const RGB = { w: [255, 198, 104], r: [255, 82, 92], g: [74, 232, 128], b: [70, 176, 255], p: [198, 112, 255], c: [79, 227, 240] };
export const rgba = (c, a = 1) => { const [r, g, b] = RGB[c] || c; return `rgba(${r},${g},${b},${a})`; };
const TAU = Math.PI * 2;
export const INK = "#17100e";   // the outline round everything on the board, as on the boss pictures

export function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }

// The colour's own sign: triangle, square, circle. Used on lenses, crates and beams.
export function sign(x, c, X, Y, r, fill = true) {
  x.beginPath();
  if (c === "r") { x.moveTo(X, Y - r * 1.05); x.lineTo(X + r, Y + r * 0.75); x.lineTo(X - r, Y + r * 0.75); x.closePath(); }
  else if (c === "g") x.rect(X - r * 0.82, Y - r * 0.82, r * 1.64, r * 1.64);
  else if (c === "b") x.arc(X, Y, r * 0.95, 0, TAU);
  else { x.moveTo(X, Y - r); x.lineTo(X + r, Y); x.lineTo(X, Y + r); x.lineTo(X - r, Y); x.closePath(); }
  fill ? x.fill() : x.stroke();
}

/* ---------- Glass ---------- */
const TINT = { mirror: [196, 224, 240], splitter: [150, 220, 236], red: RGB.r, green: RGB.g, blue: RGB.b, prism: [236, 236, 255], express: [255, 190, 80], double: [255, 160, 90], back: [230, 150, 255], cross: RGB.p, safety: [150, 235, 170], convoy: [120, 200, 255], any: [255, 200, 90], flare: [255, 130, 70], signal: [240, 96, 96], weigh: [200, 190, 160], dye: [240, 170, 210], lantern: [255, 208, 110], header: [255, 196, 96] };
export const tintOf = id => TINT[id.replace("+", "")];
export function glass(x, id, X, Y, S, { rot = 0, label = "", signs = true, pair = 0, dir = 0, three = false, crack = 0, up = false, gain = null, plain = false } = {}) {   // gain: the real number of a piece that shows one. plain: made with Mystery load, so it gives none   // dir: the way the light travels as it enters, 0 right, 1 down, 2 left, 3 up
  if (id.endsWith("+")) { id = id.slice(0, -1); up = true; }   // polished: a gold rim and a star
  const r = S * 0.4, col = TINT[id], u = S / 100;
  x.save(); x.translate(X, Y); x.lineCap = "round"; x.lineJoin = "round";
  // Painted like the crates: ink outline, a darker side, a bright face and a hard streak of light, so it still reads as glass.
  const mix = (k, to = [22, 40, 58]) => `rgb(${col.map((v, i) => Math.round(v * k + to[i] * (1 - k)))})`, lift = 8 * u;
  x.fillStyle = INK; rr(x, -r - 4.5 * u, -r - 4.5 * u, r * 2 + 9 * u, r * 2 + lift + 7 * u, 18 * u); x.fill(); if (up) { x.fillStyle = "#ffcf4a"; rr(x, -r - 1.5 * u, -r - 1.5 * u, r * 2 + 3 * u, r * 2 + lift + u, 15.5 * u); x.fill(); }
  x.fillStyle = mix(0.3, [14, 22, 34]); rr(x, -r, -r + lift - 2 * u, r * 2, r * 2, 14 * u); x.fill();
  const body = x.createLinearGradient(-r, -r, r, r); body.addColorStop(0, mix(0.78)); body.addColorStop(1, mix(0.44)); x.fillStyle = body; rr(x, -r, -r, r * 2, r * 2 - 2 * u, 14 * u); x.fill();
  x.save(); x.clip(); x.fillStyle = "rgba(255,255,255,.17)"; for (const [a, w] of [[-30, 17], [-6, 7]]) { x.beginPath(); x.moveTo(a * u, -r); x.lineTo((a + w) * u, -r); x.lineTo((a + w - 44) * u, r); x.lineTo((a - 44) * u, r); x.fill(); } x.restore();
  x.lineWidth = 2.6 * u; x.strokeStyle = INK; rr(x, -r, -r, r * 2, r * 2 - 2 * u, 14 * u); x.stroke(); if (up) { x.lineWidth = 5 * u; x.strokeStyle = "#ffd65a"; rr(x, -r + 3.6 * u, -r + 3.6 * u, r * 2 - 7.2 * u, r * 2 - 9 * u, 11 * u); x.stroke(); }
  x.lineWidth = 3 * u; x.strokeStyle = mix(0.75, [255, 255, 255]); x.beginPath(); x.moveTo(-r + 11 * u, -r + 4.5 * u); x.lineTo(r - 11 * u, -r + 4.5 * u); x.stroke();

  const inked = w => { const c = x.strokeStyle; x.strokeStyle = INK; x.lineWidth = (w + 7) * u; x.stroke(); x.strokeStyle = c; x.lineWidth = w * u; };   // the outline under a stroke
  const line = (w, c, pts) => { x.lineWidth = w * u; x.strokeStyle = c; x.beginPath(); pts.forEach((p, i) => p === null ? 0 : i === 0 || pts[i - 1] === null ? x.moveTo(p[0] * u, p[1] * u) : x.lineTo(p[0] * u, p[1] * u)); inked(w); x.stroke(); };
  const ink = "#fff6e0", turned = f => { x.save(); x.rotate(dir * Math.PI / 2); f(); x.restore(); };
  if (id === "mirror") {
    const a = rot === 0 ? [[-25, 25], [25, -25]] : [[-25, -25], [25, 25]];
    line(12, "#7fb0c6", a); x.lineWidth = 5 * u; x.strokeStyle = "#f2fbff"; x.stroke();
  } else if (id === "splitter") {
    turned(() => { line(6, ink, [[-27, 0], [-4, 0], null, [0, -25], [0, 25], null, [-7, -18], [0, -26], [7, -18], null, [-7, 18], [0, 26], [7, 18], ...(three ? [null, [4, 0], [25, 0], null, [18, -7], [26, 0], [18, 7]] : [])]);
      x.fillStyle = `rgb(${col})`; x.beginPath(); x.moveTo(0, -11 * u); x.lineTo(11 * u, 0); x.lineTo(0, 11 * u); x.lineTo(-11 * u, 0); x.closePath(); x.lineWidth = 6 * u; x.strokeStyle = INK; x.stroke(); x.fill(); });
  } else if (id === "red" || id === "green" || id === "blue") {
    const c = id[0], g = x.createRadialGradient(-8 * u, -10 * u, 2 * u, 0, 0, 28 * u);
    g.addColorStop(0, "#fff"); g.addColorStop(0.25, rgba(c, 1)); g.addColorStop(1, mix(0.7));
    x.fillStyle = g; x.beginPath(); x.arc(0, 0, 27 * u, 0, TAU); x.strokeStyle = "#fff6e0"; inked(4); x.stroke(); x.fill();
    if (signs) { x.fillStyle = INK; sign(x, c, 0, 0, 13 * u); }
  } else if (id === "prism") {
    const g = x.createLinearGradient(-26 * u, 0, 26 * u, 0); g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(1, "#9fb4e0");
    x.fillStyle = g; x.beginPath(); x.moveTo(0, -17 * u); x.lineTo(16 * u, 11 * u); x.lineTo(-16 * u, 11 * u); x.closePath(); x.lineWidth = 7 * u; x.strokeStyle = INK; x.stroke(); x.fill();
    // each colour's sign sits on the side it leaves by: left of the light, straight on, right of the light
    ["r", "g", "b"].forEach((c, k) => { const a = (dir + 3 + (k + rot) % 3) * Math.PI / 2; x.fillStyle = rgba(c, 1); x.strokeStyle = INK; x.lineWidth = 6 * u; sign(x, c, Math.cos(a) * 27 * u, Math.sin(a) * 27 * u, 8 * u, false); sign(x, c, Math.cos(a) * 27 * u, Math.sin(a) * 27 * u, 8 * u); });
  } else if (id === "express") {
    turned(() => line(8, ink, [[-22, -16], [-6, 0], [-22, 16], null, [0, -16], [16, 0], [0, 16]]));
    if (!plain) num(x, "+" + (gain ?? gainOf(null, id, { up })), 16 * u, -20 * u, 20 * u, "#ffd27a");
  } else if (id === "double") {
    x.lineWidth = 5 * u; x.strokeStyle = INK; x.fillStyle = "#ffcf95";
    for (const [bx, by] of [[-19, 2], [-11, -22]]) { rr(x, bx * u, by * u, 26 * u, 22 * u, 4 * u); x.stroke(); x.fill(); }
    num(x, "×2", 21 * u, 18 * u, 20 * u, "#ffd27a");
  } else if (id === "back") {
    turned(() => {
    x.lineWidth = 8 * u; x.strokeStyle = ink; x.beginPath(); x.moveTo(-20 * u, 14 * u); x.lineTo(6 * u, 14 * u); x.arc(6 * u, 0, 14 * u, Math.PI / 2, -Math.PI / 2, true); x.lineTo(-18 * u, -14 * u); inked(8); x.stroke();
    line(8, ink, [[-9, -24], [-20, -14], [-9, -4]]); x.beginPath(); x.moveTo(-18 * u, -14 * u); x.lineTo(4 * u, -14 * u); x.stroke();
    });
  } else if (id === "cross") {
    for (const [q, w] of [[25, 6], [15, 4]]) { x.lineWidth = w * u; x.strokeStyle = q > 20 ? rgba("p", 1) : ink; x.beginPath(); x.arc(0, 0, q * u, 0, TAU); inked(w); x.stroke(); }
    if (pair < 0) { x.setLineDash([9 * u, 9 * u]); x.lineWidth = 5 * u; x.strokeStyle = "#ff8a5c"; x.beginPath(); x.arc(0, 0, 33 * u, 0, TAU); x.stroke(); x.setLineDash([]); x.fillStyle = "#a02c14"; x.beginPath(); x.arc(0, 0, 17 * u, 0, TAU); x.lineWidth = 4 * u; x.strokeStyle = INK; x.stroke(); x.fill(); num(x, "?", 0, 1 * u, 26 * u, "#fff"); }   // no partner
    else if (pair) num(x, String(pair), 0, 1 * u, 22 * u, "#fff"); else { x.fillStyle = "#fff"; x.beginPath(); x.arc(0, 0, 5 * u, 0, TAU); x.fill(); }
  } else if (id === "safety") {
    x.strokeStyle = ink; x.fillStyle = "#3f9a63";
    x.beginPath(); x.moveTo(0, -27 * u); x.lineTo(23 * u, -17 * u); x.lineTo(20 * u, 10 * u); x.lineTo(0, 27 * u); x.lineTo(-20 * u, 10 * u); x.lineTo(-23 * u, -17 * u); x.closePath(); inked(4); x.stroke(); x.fill();
    num(x, label || "+10", 0, 0, 19 * u, "#fff");
  } else if (id === "convoy") {
    x.fillStyle = "#8fd2ff"; line(5, ink, [[-24, 2], [24, 2]]);
    x.lineWidth = 6 * u; x.strokeStyle = INK; for (const k of [-1, 0, 1]) { rr(x, (k * 20 - 8) * u, -10 * u, 16 * u, 18 * u, 3 * u); x.stroke(); x.fill(); }
    x.fillStyle = ink; for (const k of [-1, 0, 1]) { x.beginPath(); x.arc(k * 20 * u, 15 * u, 4.5 * u, 0, TAU); x.lineWidth = 5 * u; x.stroke(); x.fill(); }
  } else if (id === "flare") {
    flame(x, -3 * u, 3 * u, 23 * u); if (!plain) num(x, "+" + (gain ?? gainOf(null, id, { up })), 15 * u, -21 * u, 20 * u, "#ffd27a");
  } else if (id === "signal") {   // a railway semaphore: a post with an arm and a lamp
    line(6, "#e8dcc2", [[-13, 28], [-13, -24]]); x.save(); x.translate(-13 * u, -16 * u); x.rotate(-0.32); x.lineWidth = 7 * u; x.strokeStyle = INK; rr(x, -4 * u, -7 * u, 40 * u, 14 * u, 3 * u); x.stroke(); x.fillStyle = "#e23b33"; x.fill(); x.fillStyle = "#fff6e0"; x.fillRect(24 * u, -7 * u, 5 * u, 14 * u); x.restore(); num(x, "+" + (gain ?? gainOf(null, id, { up })), 11 * u, 17 * u, 24 * u, "#ffd27a");
  } else if (id === "weigh") {   // scales
    line(5, ink, [[0, -26], [0, 22], null, [-15, 24], [15, 24], null, [-24, -17], [24, -17]]); for (const k of [-1, 1]) { x.lineWidth = 3 * u; x.strokeStyle = ink; x.beginPath(); x.moveTo(k * 24 * u, -17 * u); x.lineTo((k * 24 - 10) * u, 4 * u); x.moveTo(k * 24 * u, -17 * u); x.lineTo((k * 24 + 10) * u, 4 * u); inked(3); x.stroke(); x.beginPath(); x.arc(k * 24 * u, 4 * u, 12 * u, 0, Math.PI); x.closePath(); x.lineWidth = 6 * u; x.strokeStyle = INK; x.stroke(); x.fillStyle = "#ffcf6e"; x.fill(); }
  } else if (id === "dye") {   // a paint pot with three drips
    x.lineWidth = 6 * u; x.strokeStyle = INK; rr(x, -21 * u, -10 * u, 42 * u, 35 * u, 6 * u); x.stroke(); x.fillStyle = "#e9e2d2"; x.fill(); x.beginPath(); x.ellipse(0, -10 * u, 21 * u, 8 * u, 0, 0, TAU); x.stroke(); x.fillStyle = rgba("b"); x.fill(); x.lineWidth = 4 * u; x.strokeStyle = ink; x.beginPath(); x.arc(0, -11 * u, 19 * u, Math.PI * 1.05, -0.05 * Math.PI); inked(4); x.stroke();
    ["r", "g", "b"].forEach((c, k) => { x.fillStyle = rgba(c); x.strokeStyle = INK; x.lineWidth = 4 * u; const X0 = (k - 1) * 13 * u; sign(x, c, X0, 10 * u, 6.5 * u, false); sign(x, c, X0, 10 * u, 6.5 * u); });
  } else if (id === "lantern") {   // a lantern with light on all four sides
    x.lineWidth = 4 * u; x.strokeStyle = ink; x.beginPath(); x.arc(0, -13 * u, 12 * u, Math.PI * 1.02, -0.02 * Math.PI); inked(4); x.stroke(); x.lineWidth = 6 * u; x.strokeStyle = INK; for (const [a, b, w, h, c] of [[-11, -16, 22, 6, "#b9762c"], [-14, 16, 28, 8, "#b9762c"]]) { rr(x, a * u, b * u, w * u, h * u, 2 * u); x.stroke(); x.fillStyle = c; x.fill(); }
    rr(x, -11 * u, -10 * u, 22 * u, 26 * u, 8 * u); x.stroke(); x.fillStyle = "#ffe27a"; x.fill(); x.fillStyle = "#fffbe6"; x.beginPath(); x.ellipse(0, 4 * u, 4 * u, 8 * u, 0, 0, TAU); x.fill(); line(4, "#ffe9a8", [[-19, 3], [-30, 3], null, [19, 3], [30, 3], null, [-18, -11], [-26, -18], null, [18, -11], [26, -18]]);
  } else if (id === "header") {   // two engines nose to nose, and what comes of it
    for (const [k, c] of [[-1, "#3f86e0"], [1, "#e0463c"]]) { x.beginPath(); for (const [a, b] of [[33, -17], [13, 0], [33, 17]]) x.lineTo(k * a * u, b * u); x.closePath(); x.lineWidth = 8 * u; x.strokeStyle = INK; x.stroke(); x.fillStyle = c; x.fill(); }
    x.beginPath(); for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10, q = (i % 2 ? 20 : 29) * u; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); x.lineWidth = 7 * u; x.strokeStyle = INK; x.stroke(); x.fillStyle = "#ffe27a"; x.fill(); num(x, "×2", 0, 1 * u, 30 * u, "#8e1f18", "#fff6dc");
  } else if (id === "any") {
    num(x, "?", 0, 2 * u, 50 * u, "#ffc95c");
  }
  if (plain) { rr(x, -37 * u, 13 * u, 34 * u, 23 * u, 7 * u); x.lineWidth = 5 * u; x.strokeStyle = INK; x.stroke(); x.fillStyle = "#59606e"; x.fill(); num(x, "+0", -20 * u, 25.500 * u, 20 * u, "#f3ecdd", "transparent"); }
  if (up) { x.save(); x.translate(-29 * u, -29 * u); x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = (i % 2 ? 6 : 13) * u; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); x.lineWidth = 6 * u; x.strokeStyle = INK; x.stroke(); x.fillStyle = "#ffe27a"; x.fill(); x.restore(); }
  // Fragile. 1: this piece will break if you fire now. 2: the light has hit it.
  if (crack === 2) { const z = [[-34, -30], [-16, -12], [-22, 6], [0, 2], [12, 18], [8, 34], null, [0, 2], [16, -12], [12, -26], [30, -34], null, [-22, 6], [-36, 16], null, [12, 18], [34, 14]]; line(3.5, "#ffffff", z); }
  if (crack === 1) { x.setLineDash([9 * u, 7 * u]); x.strokeStyle = "#ff9a72"; x.lineWidth = 4 * u; rr(x, -r + 3 * u, -r + 3 * u, r * 2 - 6 * u, r * 2 - 8 * u, 12 * u); x.stroke(); x.setLineDash([]); badge(x, "fragile", -25 * u, -25 * u, 40 * u); }
  x.restore();
}
export const FONT = '"Sofia Sans Semi Condensed", system-ui, sans-serif';
export function num(x, s, X, Y, size, fill, stroke = "rgba(6,14,26,.85)") {
  x.font = `900 ${size}px ${FONT}`; x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round";
  x.lineWidth = size * 0.22; x.strokeStyle = stroke; x.strokeText(s, X, Y); x.fillStyle = fill; x.fillText(s, X, Y);
}

/* ---------- Crates, walls, floor, dock ---------- */
const CRATE = { w: [[206, 146, 70], [122, 74, 34], [255, 214, 134]], r: [[208, 56, 58], [118, 24, 34], [255, 140, 128]], g: [[42, 156, 84], [16, 84, 48], [132, 250, 170]], b: [[42, 124, 204], [16, 60, 122], [140, 212, 255]], u: [[92, 104, 122], [48, 56, 72], [170, 186, 206]] };
const css = (a, o = 1) => `rgba(${a[0]},${a[1]},${a[2]},${o})`;
export function crate(x, c, v, X, Y, S, { signs = true, hidden = false, blank = false } = {}) {
  const [face, dark, edge] = CRATE[hidden ? "u" : c], u = S / 100, h = 37 * u, lift = 9 * u;
  x.save(); x.translate(X, Y);
  x.fillStyle = INK; rr(x, -h - 4.5 * u, -h - lift / 2 - 4.5 * u, h * 2 + 9 * u, h * 2 + lift + 9 * u, 10 * u); x.fill();
  x.fillStyle = css(dark); rr(x, -h, -h + lift - 4 * u, h * 2, h * 2, 7 * u); x.fill();           // side
  const g = x.createLinearGradient(-h, -h, h, h); g.addColorStop(0, css(face.map(q => Math.min(255, q * 1.18)))); g.addColorStop(1, css(face.map(q => q * 0.8)));
  x.fillStyle = g; rr(x, -h, -h - lift / 2, h * 2, h * 2 - 2 * u, 7 * u); x.fill();              // lid
  x.lineWidth = 2.6 * u; x.strokeStyle = INK; x.stroke(); x.lineWidth = 3 * u; x.strokeStyle = css(edge, 0.95); x.beginPath(); x.moveTo(-h + 7 * u, -h - lift / 2 + 4 * u); x.lineTo(h - 7 * u, -h - lift / 2 + 4 * u); x.stroke();   // light along the top edge
  x.translate(0, -lift / 2 - u);
  x.strokeStyle = "rgba(23,16,14,.42)"; x.lineWidth = 2.4 * u; x.beginPath(); for (const k of [-12, 12]) { x.moveTo(-h + 4 * u, k * u); x.lineTo(h - 4 * u, k * u); } x.stroke();
  x.strokeStyle = css(edge, 0.75); x.lineWidth = 3 * u; x.beginPath();                          // glowing circuit corners, as on the cover
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { x.moveTo(a * 28 * u, b * 14 * u); x.lineTo(a * 28 * u, b * 28 * u); x.lineTo(a * 14 * u, b * 28 * u); }
  x.stroke();
  if (blank) {} else if (hidden) num(x, "?", 0, 1 * u, 40 * u, "#dfe9f4");
  else {
    num(x, String(v), 0, signs && c !== "w" ? 9 * u : 2 * u, 31 * u, "#fff");
    if (signs && c !== "w") { x.fillStyle = "#fff"; x.strokeStyle = "rgba(6,14,26,.75)"; x.lineWidth = 3 * u; sign(x, c, 0, -17 * u, 8.5 * u, false); sign(x, c, 0, -17 * u, 8.5 * u); }
  }
  x.restore();
}
export function wall(x, X, Y, S, brick, rock) {
  const u = S / 100, h = 44 * u; if (rock) return boulder(x, X, Y, S);
  x.save(); x.translate(X, Y);
  x.fillStyle = INK; rr(x, -h - 3 * u, -h - 5 * u, h * 2 + 6 * u, h * 2 + 9 * u, 7 * u); x.fill();
  const g = x.createLinearGradient(0, -h, 0, h); g.addColorStop(0, brick ? "#c4583c" : "#8d8a8c"); g.addColorStop(1, brick ? "#8c3423" : "#5c5a64");
  x.fillStyle = g; rr(x, -h, -h - 3 * u, h * 2, h * 2 - 2 * u, 5 * u); x.fill(); x.save(); x.clip();
  x.strokeStyle = INK; x.lineWidth = 3.6 * u; x.beginPath();
  for (let r = 0; r < 4; r++) { const y = -h - 3 * u + (r + 1) * 22 * u; x.moveTo(-h, y); x.lineTo(h, y); for (let k = -2; k < 3; k++) { const bx = (k * 40 + (r % 2) * 20) * u; x.moveTo(bx, y - 22 * u); x.lineTo(bx, y); } }
  x.stroke(); x.restore(); x.strokeStyle = "rgba(255,244,220,.4)"; x.lineWidth = 2.6 * u; x.beginPath(); x.moveTo(-h + 5 * u, -h - u); x.lineTo(h - 5 * u, -h - u); x.stroke();
  x.restore();
}
export function boulder(x, X, Y, S) {   // a block that fell in the quarry
  const u = S / 100; x.save(); x.translate(X, Y); x.lineJoin = "round"; const P = [[-40, -14], [-24, -40], [8, -44], [38, -24], [43, 10], [28, 38], [-12, 43], [-41, 24]]; x.beginPath(); P.forEach(([a, b], i) => i ? x.lineTo(a * u, b * u) : x.moveTo(a * u, b * u)); x.closePath(); x.lineWidth = 8 * u; x.strokeStyle = INK; x.stroke(); const g = x.createLinearGradient(-30 * u, -40 * u, 30 * u, 40 * u); g.addColorStop(0, "#d9c39a"); g.addColorStop(1, "#7d6650"); x.fillStyle = g; x.fill();
  x.fillStyle = "rgba(255,248,224,.4)"; x.beginPath(); for (const [a, b] of [[-40, -14], [-24, -40], [8, -44], [0, -16]]) x.lineTo(a * u, b * u); x.closePath(); x.fill(); x.fillStyle = "rgba(60,38,28,.28)"; x.beginPath(); for (const [a, b] of [[0, -16], [43, 10], [28, 38], [-12, 43]]) x.lineTo(a * u, b * u); x.closePath(); x.fill(); x.strokeStyle = "rgba(23,16,14,.65)"; x.lineWidth = 3 * u; x.beginPath(); x.moveTo(8 * u, -44 * u); x.lineTo(0, -16 * u); x.lineTo(-40 * u, -14 * u); x.moveTo(0, -16 * u); x.lineTo(43 * u, 10 * u); x.moveTo(0, -16 * u); x.lineTo(-12 * u, 43 * u); x.stroke(); x.restore();
}
export function mouth(x, X, Y, S) {   // a tunnel mouth: a stone arch over the dark. Light that goes into one comes out of the other
  const u = S / 100; x.save(); x.translate(X, Y); x.lineJoin = "round"; rr(x, -45 * u, -45 * u, 90 * u, 90 * u, 10 * u); x.lineWidth = 7 * u; x.strokeStyle = INK; x.stroke(); x.fillStyle = "#7f7398"; x.fill(); x.save(); x.clip(); x.strokeStyle = "rgba(23,16,14,.5)"; x.lineWidth = 3 * u; x.beginPath(); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; x.moveTo(Math.cos(a) * 28 * u, Math.sin(a) * 28 * u); x.lineTo(Math.cos(a) * 66 * u, Math.sin(a) * 66 * u); } x.stroke(); x.restore();
  const g = x.createRadialGradient(0, 0, 2 * u, 0, 0, 31 * u); g.addColorStop(0, "#1d5a50"); g.addColorStop(0.45, "#122038"); g.addColorStop(1, "#070a16"); x.beginPath(); x.arc(0, 0, 31 * u, 0, TAU); x.lineWidth = 7 * u; x.strokeStyle = INK; x.stroke(); x.fillStyle = g; x.fill(); x.lineWidth = 4 * u; x.strokeStyle = "#7dffcf"; x.beginPath(); x.arc(0, 0, 24 * u, 0.2, 2.6); x.moveTo(24 * u * Math.cos(3.35), 24 * u * Math.sin(3.35)); x.arc(0, 0, 24 * u, 3.35, 5.75); x.stroke(); x.lineWidth = 3 * u; x.strokeStyle = "rgba(125,255,207,.55)"; x.beginPath(); x.arc(0, 0, 13 * u, 1.4, 4); x.stroke(); x.restore();
}
export function log(x, X, Y, S, up) {   // a hollow log: light goes in at one end and out at the other. up: it lies up and down
  const u = S / 100; x.save(); x.translate(X, Y); if (up) x.rotate(Math.PI / 2); x.lineJoin = "round"; x.lineCap = "round"; const g = x.createLinearGradient(0, -34 * u, 0, 34 * u); g.addColorStop(0, "#b77a45"); g.addColorStop(0.55, "#8a5530"); g.addColorStop(1, "#54301d");
  rr(x, -44 * u, -34 * u, 88 * u, 68 * u, 13 * u); x.lineWidth = 8 * u; x.strokeStyle = INK; x.stroke(); x.fillStyle = g; x.fill(); x.save(); x.clip(); x.lineWidth = 3 * u; x.strokeStyle = "rgba(38,18,10,.6)"; x.beginPath(); for (const [a, y, w] of [[-38, -23, 30], [6, -25, 26], [-22, 25, 34], [22, 23, 14]]) { x.moveTo(a * u, y * u); x.lineTo((a + w) * u, y * u); } x.stroke(); x.fillStyle = "rgba(255,226,170,.22)"; x.fillRect(-44 * u, -34 * u, 88 * u, 7 * u); x.restore();
  rr(x, -46 * u, -15 * u, 92 * u, 30 * u, 6 * u); x.fillStyle = "#1a0f0c"; x.fill(); x.lineWidth = 3 * u; x.strokeStyle = "rgba(255,214,120,.55)"; x.setLineDash([9 * u, 8 * u]); x.beginPath(); x.moveTo(-32 * u, 0); x.lineTo(32 * u, 0); x.stroke(); x.setLineDash([]);
  for (const k of [-1, 1]) { x.beginPath(); x.ellipse(k * 41 * u, 0, 8 * u, 31 * u, 0, 0, TAU); x.lineWidth = 6 * u; x.strokeStyle = INK; x.stroke(); x.fillStyle = "#e6b878"; x.fill(); x.lineWidth = 2.4 * u; x.strokeStyle = "#a86c38"; x.beginPath(); x.ellipse(k * 41 * u, 0, 5.4 * u, 23 * u, 0, 0, TAU); x.stroke(); x.beginPath(); x.ellipse(k * 41 * u, 0, 5 * u, 15 * u, 0, 0, TAU); x.fillStyle = "#1a0f0c"; x.fill(); } x.restore();
}
export function falling(x, X, Y, S) {   // where a rock falls after this shot: its shadow, and a small block on its way down
  const u = S / 100; x.save(); x.translate(X, Y); x.lineJoin = "round"; x.beginPath(); x.ellipse(0, 24 * u, 36 * u, 14 * u, 0, 0, TAU); x.fillStyle = "rgba(10,6,8,.6)"; x.fill(); x.setLineDash([10 * u, 8 * u]); x.lineWidth = 7 * u; x.strokeStyle = INK; x.stroke(); x.lineWidth = 4 * u; x.strokeStyle = "#ffb46a"; x.stroke(); x.setLineDash([]); x.restore(); boulder(x, X, Y - 16 * u, S * 0.42); x.save(); x.translate(X, Y); x.lineCap = "round"; for (const [w, c] of [[9, INK], [4.5, "#ffb46a"]]) { x.lineWidth = w * u; x.strokeStyle = c; x.beginPath(); for (const k of [-27, 27]) { x.moveTo(k * u, -36 * u); x.lineTo(k * u, -8 * u); x.moveTo((k - 7) * u, -15 * u); x.lineTo(k * u, -7 * u); x.lineTo((k + 7) * u, -15 * u); } x.stroke(); } x.restore();
}
// Marks of the bosses' moves. Each one is a clear sign on the square itself.
export function cracks(x, X, Y, S) {   // this wall will break when the light hits it
  const u = S / 100; x.save(); x.translate(X, Y); x.lineJoin = "round"; x.lineCap = "round"; for (const [w, c] of [[13, INK], [6, "#ffe59a"]]) { x.lineWidth = w * u; x.strokeStyle = c; x.beginPath(); for (const p of [[-34, -30, -12, -12, -16, 4, 4, 14, 2, 36], [-12, -12, 14, -20, 34, -34], [4, 14, 22, 8, 38, 18], [-16, 4, -38, 16]]) for (let i = 0; i < p.length; i += 2) i ? x.lineTo(p[i] * u, p[i + 1] * u) : x.moveTo(p[i] * u, p[i + 1] * u); x.stroke(); }
  x.restore();
}
export function planks(x, X, Y, S) {   // boarded up for this shot
  const u = S / 100; x.save(); x.translate(X, Y); x.lineJoin = "round";
  for (const [a, y, c] of [[-0.05, -27, "#c08a4c"], [0.04, 0, "#a87438"], [-0.03, 27, "#b98246"]]) { x.save(); x.translate(0, y * u); x.rotate(a); rr(x, -50 * u, -13 * u, 100 * u, 25 * u, 4 * u); x.fillStyle = c; x.lineWidth = 7 * u; x.strokeStyle = INK; x.stroke(); x.fill(); x.strokeStyle = "rgba(60,32,12,.55)"; x.lineWidth = 2 * u; x.beginPath(); x.moveTo(-44 * u, -4 * u); x.lineTo(20 * u, -3 * u); x.moveTo(-10 * u, 6 * u); x.lineTo(42 * u, 5 * u); x.stroke(); x.fillStyle = "#ece4d4"; for (const k of [-40, 40]) { x.beginPath(); x.arc(k * u, 0, 4 * u, 0, TAU); x.lineWidth = 3 * u; x.strokeStyle = INK; x.stroke(); x.fill(); } x.restore(); }
  x.restore();
}
export function padlock(x, X, Y, S) {
  const u = S / 100; x.save(); x.translate(X, Y); x.lineCap = "round"; x.lineJoin = "round"; x.fillStyle = "rgba(20,12,14,.5)"; rr(x, -44 * u, -44 * u, 88 * u, 88 * u, 8 * u); x.fill();
  for (const [w, c] of [[17, INK], [9, "#d7dde4"]]) { x.lineWidth = w * u; x.strokeStyle = c; x.beginPath(); x.moveTo(-15 * u, 0); x.lineTo(-15 * u, -14 * u); x.arc(0, -14 * u, 15 * u, Math.PI, 0); x.lineTo(15 * u, 0); x.stroke(); }
  rr(x, -26 * u, -6 * u, 52 * u, 38 * u, 7 * u); x.lineWidth = 8 * u; x.strokeStyle = INK; x.stroke(); x.fillStyle = "#f0b43c"; x.fill(); x.fillStyle = INK; x.beginPath(); x.arc(0, 9 * u, 6 * u, 0, TAU); x.fill(); x.fillRect(-2.5 * u, 10 * u, 5 * u, 12 * u); x.restore();
}
export function ice(x, X, Y, S) {   // over a frozen crate
  const u = S / 100; x.save(); x.translate(X, Y); x.lineJoin = "round"; rr(x, -44 * u, -48 * u, 88 * u, 92 * u, 12 * u); x.fillStyle = "rgba(150,222,255,.5)"; x.fill(); x.lineWidth = 9 * u; x.strokeStyle = INK; x.stroke(); x.lineWidth = 4.5 * u; x.strokeStyle = "#e4f8ff"; x.stroke();
  x.save(); x.clip(); x.fillStyle = "rgba(255,255,255,.5)"; for (const [a, w] of [[-26, 16], [4, 7]]) { x.beginPath(); x.moveTo(a * u, -48 * u); x.lineTo((a + w) * u, -48 * u); x.lineTo((a + w - 40) * u, 48 * u); x.lineTo((a - 40) * u, 48 * u); x.fill(); } x.restore();
  x.fillStyle = "#e4f8ff"; x.strokeStyle = INK; x.lineWidth = 5 * u; x.beginPath(); x.moveTo(-40 * u, 40 * u); for (const [a, b] of [[-34, 58], [-26, 44], [-14, 54], [-4, 43], [12, 60], [22, 44], [32, 52], [40, 40]]) x.lineTo(a * u, b * u); x.closePath(); x.stroke(); x.fill(); flake(x, 27 * u, -31 * u, 13 * u); x.restore();
}
export function flake(x, X, Y, r) { x.save(); x.translate(X, Y); x.lineCap = "round"; for (const [w, c] of [[0.75, INK], [0.32, "#ffffff"]]) { x.lineWidth = r * w; x.strokeStyle = c; x.beginPath(); for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; x.moveTo(-Math.cos(a) * r, -Math.sin(a) * r); x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.stroke(); } x.restore(); }
export function turnSign(x, X, Y, r, a = 1, tone = "#ffb44a") {   // two arrows chasing each other: this turns
  x.save(); x.translate(X, Y); x.lineCap = "round"; x.lineJoin = "round"; x.globalAlpha *= a;
  for (const [w, c] of [[0.62, INK], [0.27, tone]]) { x.lineWidth = r * w; x.strokeStyle = c; for (const h of [0, Math.PI]) { x.save(); x.rotate(h); x.beginPath(); x.arc(0, 0, r, -2.5, -0.35); x.stroke(); x.beginPath(); x.moveTo(r * 0.52, -r * 0.42); x.lineTo(r * 0.97, -r * 0.3); x.lineTo(r * 1.08, -r * 0.78); x.stroke(); x.restore(); } } x.restore();
}
export function saw(x, X, Y, r, a = 1) { x.save(); x.translate(X, Y); x.globalAlpha *= a; x.lineJoin = "round"; x.beginPath(); for (let i = 0; i < 20; i++) { const b = i * Math.PI / 10, q = i % 2 ? r * 0.76 : r; x.lineTo(Math.cos(b + (i % 2 ? 0 : 0.16)) * q, Math.sin(b + (i % 2 ? 0 : 0.16)) * q); } x.closePath(); x.lineWidth = r * 0.36; x.strokeStyle = INK; x.stroke(); x.fillStyle = "#dfe5ea"; x.fill(); x.beginPath(); x.arc(0, 0, r * 0.3, 0, TAU); x.fillStyle = "#c33a2c"; x.lineWidth = r * 0.16; x.stroke(); x.fill(); x.restore(); }
export function tag(x, s, X, Y, S, fill, text) { const u = S / 100; x.save(); x.translate(X, Y); x.lineJoin = "round"; rr(x, -21 * u, -14 * u, 42 * u, 28 * u, 8 * u); x.lineWidth = 7 * u; x.strokeStyle = INK; x.stroke(); x.fillStyle = fill; x.fill(); num(x, s, 0, 1.5 * u, 25 * u, text, "transparent"); x.restore(); }
export function guard(x, X, Y, S) {   // a beast's talons, holding a crate from above
  const u = S / 100; x.save(); x.translate(X, Y); x.lineJoin = "round"; rr(x, -42 * u, -42 * u, 84 * u, 84 * u, 10 * u); x.fillStyle = "rgba(20,12,24,.46)"; x.fill();
  for (const [a, r, l] of [[-27, 0.2, 44], [0, 0, 54], [27, -0.2, 44]]) { x.save(); x.translate(a * u, -46 * u); x.rotate(r); x.beginPath(); x.moveTo(-10 * u, 0); x.quadraticCurveTo(-13 * u, l * 0.6 * u, 3 * u, l * u); x.quadraticCurveTo(4 * u, l * 0.6 * u, 10 * u, 0); x.closePath(); x.lineWidth = 7 * u; x.strokeStyle = INK; x.stroke(); x.fillStyle = "#e8b04a"; x.fill(); x.beginPath(); x.moveTo(-9.5 * u, l * 0.34 * u); x.quadraticCurveTo(-12 * u, l * 0.68 * u, 3 * u, l * u); x.quadraticCurveTo(5 * u, l * 0.64 * u, 9 * u, l * 0.34 * u); x.closePath(); x.fillStyle = "#3a2c33"; x.fill(); x.restore(); }
  x.restore(); tag(x, "×0", X + S * 0.24, Y + S * 0.32, S, "#7c1d18", "#ffe9d6");
}
export function bolt(x, X, Y, S) { const u = S / 100; x.save(); x.translate(X - 27 * u, Y - 25 * u); x.lineJoin = "round"; x.beginPath(); for (const [a, b] of [[8, -28], [-15, 5], [-2, 5], [-9, 28], [17, -7], [3, -7]]) x.lineTo(a * u, b * u); x.closePath(); x.lineWidth = 9 * u; x.strokeStyle = INK; x.stroke(); x.fillStyle = "#ffe14a"; x.fill(); x.restore(); }
export function hooves(x, X, Y, S) {   // broken paving under one big split hoof print
  const u = S / 100; x.save(); x.translate(X, Y); x.lineJoin = "round"; x.lineCap = "round"; rr(x, -43 * u, -43 * u, 86 * u, 86 * u, 9 * u); x.fillStyle = "rgba(16,12,14,.6)"; x.fill();
  x.lineWidth = 3.4 * u; x.strokeStyle = "#0d090b"; x.beginPath(); for (const p of [[[-24, -20], [-33, -28], [-41, -26]], [[24, -22], [30, -34], [41, -38]], [[-26, 16], [-36, 20], [-41, 33]], [[26, 14], [35, 24], [40, 22]], [[4, 30], [2, 37], [9, 42]]]) p.forEach(([a, b], i) => i ? x.lineTo(a * u, b * u) : x.moveTo(a * u, b * u)); x.stroke();
  for (const k of [-1, 1]) { x.save(); x.scale(k, 1); x.beginPath(); x.moveTo(5 * u, -29 * u); x.quadraticCurveTo(25 * u, -20 * u, 27 * u, 6 * u); x.quadraticCurveTo(27 * u, 27 * u, 12 * u, 28 * u); x.quadraticCurveTo(4 * u, 27 * u, 4 * u, 14 * u); x.closePath(); x.lineWidth = 6 * u; x.strokeStyle = INK; x.stroke(); x.fillStyle = "#cfd9e4"; x.fill(); x.beginPath(); x.moveTo(8 * u, -21 * u); x.quadraticCurveTo(20 * u, -13 * u, 21 * u, 4 * u); x.lineWidth = 3 * u; x.strokeStyle = "rgba(255,255,255,.8)"; x.stroke(); x.restore(); }
  x.restore();
}
export function web(x, X, Y, S) { const u = S / 100; x.save(); x.translate(X, Y); x.lineCap = "round"; rr(x, -43 * u, -43 * u, 86 * u, 86 * u, 9 * u); x.fillStyle = "rgba(24,14,22,.5)"; x.fill(); for (const [w, c] of [[8, INK], [3.4, "#f1ecff"]]) { x.lineWidth = w * u; x.strokeStyle = c; x.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; x.moveTo(0, 0); x.lineTo(Math.cos(a) * 42 * u, Math.sin(a) * 42 * u); } for (const r of [15, 29]) for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, b = a + Math.PI / 4, m = a + Math.PI / 8; x.moveTo(Math.cos(a) * r * u, Math.sin(a) * r * u); x.quadraticCurveTo(Math.cos(m) * r * 0.78 * u, Math.sin(m) * r * 0.78 * u, Math.cos(b) * r * u, Math.sin(b) * r * u); } x.stroke(); } x.restore(); }
export const burn = (x, X, Y, S) => flame(x, X, Y, S * 0.34);
// Marks of the areas' dangers, painted on the paving under the pieces.
export function hot(x, X, Y, S) {   // a glowing plate that melts glass, with a striped edge so that it can't pass for a bonus
  const u = S / 100, g = x.createRadialGradient(X, Y, 4 * u, X, Y, 40 * u); g.addColorStop(0, "#a83818"); g.addColorStop(0.7, "#5a1a10"); g.addColorStop(1, "#33110e"); x.save(); x.lineJoin = "round"; x.lineCap = "butt"; x.translate(X, Y);
  rr(x, -44 * u, -44 * u, 88 * u, 88 * u, 11 * u); x.lineWidth = 6 * u; x.strokeStyle = INK; x.stroke(); x.save(); x.clip(); x.fillStyle = "#f2b826"; x.fillRect(-50 * u, -50 * u, 100 * u, 100 * u); x.fillStyle = "#1a120f"; for (let k = -100; k < 100; k += 25) { x.beginPath(); x.moveTo(k * u, 50 * u); x.lineTo((k + 12.5) * u, 50 * u); x.lineTo((k + 112.5) * u, -50 * u); x.lineTo((k + 100) * u, -50 * u); x.fill(); } x.restore();
  rr(x, -33 * u, -33 * u, 66 * u, 66 * u, 7 * u); x.lineWidth = 5 * u; x.strokeStyle = INK; x.stroke(); x.fillStyle = g; x.fill(); x.lineCap = "round";
  for (const [w, c] of [[10, "rgba(255,120,40,.35)"], [4.5, "#ff9b3d"]]) { x.strokeStyle = c; x.lineWidth = w * u; x.beginPath(); for (const k of [-17, 0, 17]) { x.moveTo(-21 * u, k * u); x.bezierCurveTo(-9 * u, (k - 9) * u, 9 * u, (k + 9) * u, 21 * u, k * u); } x.stroke(); } x.restore();
}
export function warn(x, X, Y, r) {   // a warning triangle: something here will cost you glass
  x.save(); x.translate(X, Y); x.lineJoin = "round"; x.beginPath(); x.moveTo(0, -r); x.lineTo(r * 1.05, r * 0.8); x.lineTo(-r * 1.05, r * 0.8); x.closePath(); x.lineWidth = r * 0.62; x.strokeStyle = INK; x.stroke(); x.lineWidth = r * 0.24; x.strokeStyle = "#ffd23c"; x.stroke(); x.fillStyle = "#ffd23c"; x.fill(); x.fillStyle = INK; rr(x, -r * 0.13, -r * 0.42, r * 0.26, r * 0.66, r * 0.1); x.fill(); x.beginPath(); x.arc(0, r * 0.5, r * 0.16, 0, TAU); x.fill(); x.restore();
}
export function flame(x, X, Y, r) { x.save(); x.translate(X, Y); x.lineJoin = "round"; const p = k => { x.beginPath(); x.moveTo(0, -r * 1.15 * k); x.quadraticCurveTo(r * 0.95 * k, -r * 0.2 * k, r * 0.66 * k, r * 0.5); x.quadraticCurveTo(0, r * 1.15, -r * 0.66 * k, r * 0.5); x.quadraticCurveTo(-r * 0.95 * k, 0, -r * 0.3 * k, -r * 0.35 * k); x.quadraticCurveTo(-r * 0.1 * k, -r * 0.5 * k, 0, -r * 1.15 * k); x.closePath(); }; p(1); x.lineWidth = r * 0.42; x.strokeStyle = INK; x.stroke(); x.fillStyle = "#ff7a2c"; x.fill(); p(0.52); x.fillStyle = "#ffe27a"; x.fill(); x.restore(); }
export function points(x, X, Y, S) {   // a round plate with crossed rails: glass here turns after a shot
  const u = S / 100; x.save(); x.translate(X, Y); x.beginPath(); x.arc(0, 0, 42 * u, 0, TAU); x.lineWidth = 7 * u; x.strokeStyle = INK; x.stroke(); x.fillStyle = "#6d5a86"; x.fill(); x.lineCap = "round"; for (const [w, c] of [[13, INK], [6, "#cfd8e4"]]) { x.lineWidth = w * u; x.strokeStyle = c; x.beginPath(); x.moveTo(-24 * u, -24 * u); x.lineTo(24 * u, 24 * u); x.moveTo(24 * u, -24 * u); x.lineTo(-24 * u, 24 * u); x.stroke(); } x.beginPath(); x.arc(0, 0, 15 * u, 0, TAU); x.fillStyle = "#6d5a86"; x.fill(); x.restore(); turnSign(x, X, Y, 15 * u, 1, "#d9c2ff");
}
export function tide(x, X, Y, w, S, full) {   // full: the row is under water. Otherwise it laps at the edge, about to rise
  const u = S / 100, top = full ? 6 * u : 72 * u, wave = y => { x.moveTo(X, Y + y); for (let k = 0; k < w / (20 * u) - 0.01; k++) x.quadraticCurveTo(X + (k * 20 + 10) * u, Y + y + (k % 2 ? 9 : -9) * u, X + (k + 1) * 20 * u, Y + y); }; x.save(); x.beginPath(); x.rect(X, Y - 10 * u, w, S + 10 * u); x.clip(); x.beginPath(); wave(top); x.lineTo(X + w, Y + S); x.lineTo(X, Y + S); x.closePath(); x.fillStyle = full ? "rgba(26,140,176,.5)" : "rgba(26,140,176,.75)"; x.fill();
  x.lineJoin = "round"; for (const [lw, c] of [[9, INK], [4.5, "#c9f4ff"]]) { x.beginPath(); wave(top); x.lineWidth = lw * u; x.strokeStyle = c; x.stroke(); } if (full) { x.beginPath(); wave(80 * u); x.lineWidth = 3 * u; x.strokeStyle = "rgba(201,244,255,.55)"; x.stroke(); } x.restore();
}
export function claw(x, X, Y, S) { const u = S / 100; x.save(); x.translate(X, Y); x.lineJoin = "round"; for (const m of [1, -1]) { x.save(); x.scale(m, 1); x.beginPath(); x.moveTo(3 * u, 40 * u); x.quadraticCurveTo(44 * u, 26 * u, 34 * u, -22 * u); x.quadraticCurveTo(28 * u, -40 * u, 8 * u, -40 * u); x.quadraticCurveTo(22 * u, -20 * u, 12 * u, 0); x.quadraticCurveTo(8 * u, 14 * u, 3 * u, 18 * u); x.closePath(); x.lineWidth = 9 * u; x.strokeStyle = INK; x.stroke(); x.fillStyle = m > 0 ? "#e2572f" : "#c8431f"; x.fill(); x.restore(); } x.restore(); }
export function feather(x, X, Y, S) { const u = S / 100; x.save(); x.translate(X, Y); x.rotate(0.6); x.lineJoin = "round"; x.beginPath(); x.moveTo(0, 40 * u); x.quadraticCurveTo(-26 * u, 0, 0, -42 * u); x.quadraticCurveTo(26 * u, 0, 0, 40 * u); x.lineWidth = 8 * u; x.strokeStyle = "#f3ead6"; x.stroke(); x.fillStyle = "#23233c"; x.fill(); x.strokeStyle = "#8fa3d8"; x.lineWidth = 3.5 * u; x.beginPath(); x.moveTo(0, 44 * u); x.lineTo(0, -30 * u); for (const k of [-16, 0, 16]) { x.moveTo(0, (k + 8) * u); x.lineTo(-11 * u, (k - 5) * u); x.moveTo(0, (k + 8) * u); x.lineTo(11 * u, (k - 5) * u); } x.stroke(); x.restore(); }
export function goHere(x, X, Y, S, d) {   // where the train goes after this shot: an empty headlight and an arrow. d: the way the light will travel
  const u = S / 100; x.save(); x.translate(X, Y); x.rotate(d * Math.PI / 2); x.lineJoin = "round"; x.beginPath(); x.moveTo(-36 * u, -20 * u); x.lineTo(-4 * u, -20 * u); x.lineTo(-4 * u, -36 * u); x.lineTo(28 * u, 0); x.lineTo(-4 * u, 36 * u); x.lineTo(-4 * u, 20 * u); x.lineTo(-36 * u, 20 * u); x.closePath(); x.lineWidth = 9 * u; x.strokeStyle = INK; x.stroke(); x.fillStyle = "#ffd35c"; x.fill(); x.restore();
}
export function band(x, X, Y, w, h, S, rgb, dash = true) { const u = S / 100; x.save(); rr(x, X + 3 * u, Y + 3 * u, w - 6 * u, h - 6 * u, 12 * u); x.fillStyle = `rgba(${rgb},.2)`; x.fill(); if (dash) x.setLineDash([16 * u, 11 * u]); x.lineWidth = 8 * u; x.strokeStyle = INK; x.stroke(); x.lineWidth = 4.5 * u; x.strokeStyle = `rgb(${rgb})`; x.stroke(); x.restore(); }
export function tile(x, X, Y, S, k) {
  const u = S / 100, h = 47 * u;
  const g = x.createLinearGradient(X, Y - h, X, Y + h); g.addColorStop(0, k % 2 ? "#37536a" : "#40607a"); g.addColorStop(1, k % 2 ? "#2b4358" : "#334f67");
  x.fillStyle = g; rr(x, X - h, Y - h, h * 2, h * 2, 7 * u); x.fill();
  x.strokeStyle = "rgba(255,240,210,.2)"; x.lineWidth = 2.4 * u; x.beginPath(); x.moveTo(X - h + 6 * u, Y - h + 2 * u); x.lineTo(X + h - 6 * u, Y - h + 2 * u); x.stroke();
  x.fillStyle = "rgba(23,16,14,.45)"; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { x.beginPath(); x.arc(X + a * 37 * u, Y + b * 37 * u, 2.6 * u, 0, TAU); x.fill(); }
}
/* ---------- Medals: a gold disc on a ribbon, purple for the special orders. got: false for one still to win ---------- */
const FACE = { ship: "ftl", boss: "regular", line: "rails", beast: "beast", zoo: "griffin", dawn: "dawn", steam: "steam", late: "jit", bright: "bright", blind: "blind", chain: "times40", once: "first", rainbow: "spectrum", light: "thin", paper: "paper", daily: "daily", million: "million", final: "dawn", mainspring: "mainspring" };
export function medal(x, id, X, Y, S, got = true) {
  const u = S / 100; x.save(); x.translate(X, Y); x.lineJoin = "round"; const own = id.startsWith("s_"); for (const [k, c] of [[-1, got ? own ? "#7a4bb0" : "#c9372c" : "#5d5560"], [1, got ? own ? "#4d2a7a" : "#8f1f22" : "#4a434e"]]) { x.beginPath(); for (const [a, b] of [[4, 8], [30, 2], [36, 47], [23, 38], [13, 49]]) x.lineTo(k * a * u, b * u); x.closePath(); x.lineWidth = 7 * u; x.strokeStyle = INK; x.stroke(); x.fillStyle = c; x.fill(); }
  x.beginPath(); for (let i = 0; i < 32; i++) { const a = i * Math.PI / 16, q = (i % 2 ? 35 : 39) * u; x.lineTo(Math.cos(a) * q, Math.sin(a) * q - 8 * u); } x.closePath(); x.lineWidth = 8 * u; x.strokeStyle = INK; x.stroke(); const g = x.createLinearGradient(-30 * u, -44 * u, 30 * u, 30 * u); (got ? ["#fff0a8", "#f2b32e", "#a9640f"] : ["#a9a2ac", "#7b7480", "#544d5a"]).forEach((c, i) => g.addColorStop(i / 2, c)); x.fillStyle = g; x.fill();
  x.beginPath(); x.arc(0, -8 * u, 28 * u, 0, TAU); x.fillStyle = got ? "#1d5a66" : "#3d3743"; x.fill(); x.lineWidth = 3.4 * u; x.strokeStyle = INK; x.stroke(); x.restore(); badge(x, FACE[id] || id, X, Y - 8 * u, S * 0.62, "bare");
}
/* ---------- Permit and inspection icons ---------- */
export function badge(x, id, X, Y, S, bad = false) {
  const u = S / 100; x.save(); x.translate(X, Y); x.lineCap = "round"; x.lineJoin = "round";
  const g = x.createLinearGradient(0, -46 * u, 0, 46 * u); if (bad) { g.addColorStop(0, "#8e2f2a"); g.addColorStop(1, "#4c1718"); } else { g.addColorStop(0, "#1f6a76"); g.addColorStop(1, "#123c4c"); }
  if (bad !== "bare") { x.fillStyle = g; rr(x, -44 * u, -44 * u, 88 * u, 88 * u, 18 * u); x.lineWidth = 11 * u; x.strokeStyle = INK; x.stroke(); x.fill(); x.lineWidth = 4 * u; x.strokeStyle = bad ? "#ff9a72" : "#ffc95c"; x.stroke(); x.save(); rr(x, -41 * u, -41 * u, 82 * u, 82 * u, 15 * u); x.clip(); x.fillStyle = "rgba(255,255,255,.13)"; x.beginPath(); x.ellipse(0, -46 * u, 66 * u, 42 * u, 0, 0, TAU); x.fill(); x.restore(); }
  x.strokeStyle = "#fff3d6"; x.fillStyle = "#fff3d6"; x.lineWidth = 7 * u;
  const L = (...p) => { x.beginPath(); p.forEach((q, i) => q === null ? 0 : i === 0 || p[i - 1] === null ? x.moveTo(q[0] * u, q[1] * u) : x.lineTo(q[0] * u, q[1] * u)); x.stroke(); };
  const A = (cx, cy, r, a = 0, b = TAU, fill) => { x.beginPath(); x.arc(cx * u, cy * u, r * u, a, b); fill ? x.fill() : x.stroke(); };
  const B = (a, b, w, h, fill) => { rr(x, a * u, b * u, w * u, h * u, 4 * u); fill ? x.fill() : x.stroke(); };
  const T = (s, size, px = 0, py = 3) => num(x, s, px * u, py * u, size * u, "#fff3d6", "transparent");
  switch (id) {
    // the ten special orders
    case "s_dark": x.beginPath(); x.moveTo(-32 * u, 0); x.quadraticCurveTo(0, -32 * u, 32 * u, 0); x.quadraticCurveTo(0, 32 * u, -32 * u, 0); x.stroke(); A(0, 0, 9, 0, TAU, 1); L([-26, 27], [26, -27]); break;
    case "s_bend": A(0, 0, 30); L([-13, 13], [13, -13]); L([-21, -21], [21, 21]); break;
    case "s_rush": T("11", 58); break;
    case "s_single": A(0, 0, 31); T("1", 50); break;
    case "s_glass": B(-26, -26, 52, 52); L([-26, -8], [-6, -2], [4, -26], null, [-6, -2], [2, 12], [-10, 26], null, [2, 12], [26, 4]); break;
    case "s_red": x.fillStyle = rgba("r"); B(-27, -27, 54, 54, 1); B(-27, -27, 54, 54); x.fillStyle = "#fff3d6"; sign(x, "r", 0, 0, 15 * u); break;
    case "s_pocket": x.beginPath(); x.moveTo(-26 * u, -20 * u); x.lineTo(26 * u, -20 * u); x.lineTo(24 * u, 10 * u); x.quadraticCurveTo(0, 38 * u, -24 * u, 10 * u); x.closePath(); x.stroke(); L([-26, -8], [26, -8]); T("0", 28, 0, 10); break;
    case "s_heavy": A(0, -19, 10); x.beginPath(); x.moveTo(-17 * u, -9 * u); x.lineTo(17 * u, -9 * u); x.lineTo(28 * u, 27 * u); x.lineTo(-28 * u, 27 * u); x.closePath(); x.fill(); break;
    case "s_wheel": A(0, 0, 29); A(0, 0, 7, 0, TAU, 1); for (let k = 0; k < 8; k++) L([Math.cos(k * Math.PI / 4) * 10, Math.sin(k * Math.PI / 4) * 10], [Math.cos(k * Math.PI / 4) * 28, Math.sin(k * Math.PI / 4) * 28]); break;
    case "s_hunt": x.beginPath(); x.ellipse(0, 13 * u, 18 * u, 14 * u, 0, 0, TAU); x.fill(); for (const [a, b] of [[-25, -5], [-10, -20], [10, -20], [25, -5]]) A(a, b, 7.500, 0, TAU, 1); break;
    case "night": x.beginPath(); x.arc(0, 0, 25 * u, 0.9, 5.0); x.quadraticCurveTo(-8 * u, 2 * u, 15 * u, 20 * u); x.fill(); break;
    case "jit": A(0, 2, 25); L([0, -12], [0, 2], [10, 9]); L([-6, -32], [6, -32]); break;
    case "ftl": B(-32, -16, 36, 28, 1); B(8, -6, 22, 18); A(-18, 20, 6, 0, TAU, 1); A(18, 20, 6, 0, TAU, 1); break;
    case "wrap": A(0, 0, 24, 0.5, 5.6); L([12, -26], [21, -14], [7, -8]); break;
    case "customs": ["r", "g", "b"].forEach((c, k) => { x.fillStyle = rgba(c); sign(x, c, (k - 1) * 23 * u, 0, 10 * u); }); break;
    case "fragile": L([-18, -26], [18, -26], [13, -4], [0, 6], [-13, -4], [-18, -26], null, [0, 6], [0, 26], null, [-12, 27], [12, 27]); L([4, -24], [-3, -14], [5, -8]); break;
    case "bulk": for (const [a, b] of [[-28, 2], [2, 2], [-13, -26]]) B(a, b, 24, 24, 1); break;
    case "light": B(-25, -25, 50, 50); T("+2", 34); break;
    case "backhaul": L([24, 14], [-20, 14], null, [-8, 3], [-20, 14], [-8, 25]); L([-24, -14], [20, -14], null, [8, -25], [20, -14], [8, -3]); break;
    case "split": L([-28, 0], [0, 0], [24, -22], null, [0, 0], [27, 0], null, [0, 0], [24, 22]); break;
    case "overtime": T("+1", 46); break;
    case "mystery": case "event": T("?", 62); break;
    case "savings": for (const [a, b] of [[-13, 14], [13, 14], [0, -12]]) { A(a, b, 14, 0, TAU, 1); } x.strokeStyle = "#1a4a56"; x.lineWidth = 4 * u; for (const [a, b] of [[-13, 14], [13, 14], [0, -12]]) L([a, b - 6], [a, b + 6]); break;
    case "purse": x.beginPath(); x.moveTo(-9 * u, -17 * u); x.bezierCurveTo(-34 * u, 2 * u, -32 * u, 29 * u, 0, 29 * u); x.bezierCurveTo(32 * u, 29 * u, 34 * u, 2 * u, 9 * u, -17 * u); x.closePath(); x.fill(); L([-15, -30], [-9, -18], [9, -18], [15, -30], [0, -25], [-15, -30]); x.strokeStyle = "#1a4a56"; x.lineWidth = 4 * u; A(0, 8, 10); break;
    case "regular": x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = (k % 2 ? 14 : 32) * u; x[k ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r + 2 * u); } x.closePath(); x.fill(); break;
    case "thin": for (const [a, r] of [[-15, -0.28], [15, 0.28]]) { x.save(); x.translate(a * u, 3 * u); x.rotate(r); rr(x, -13 * u, -21 * u, 26 * u, 40 * u, 5 * u); x.stroke(); x.restore(); } break;
    case "spectrum": x.lineWidth = 8 * u; ["r", "g", "b"].forEach((c, k) => { x.strokeStyle = rgba(c); x.beginPath(); x.arc(0, 17 * u, (33 - k * 10) * u, Math.PI, 0); x.stroke(); }); break;
    case "returns": B(-24, -24, 30, 30); rr(x, -6 * u, -6 * u, 32 * u, 32 * u, 4 * u); x.fill(); break;
    case "arm": L([-24, 28], [-24, -24], [18, -24], null, [-24, -8], [-8, -24], null, [18, -24], [18, -6]); B(6, -6, 24, 20, 1); L([-34, 28], [-12, 28]); break;
    case "ghost": x.beginPath(); x.moveTo(-23 * u, 26 * u); x.lineTo(-23 * u, -4 * u); x.arc(0, -4 * u, 23 * u, Math.PI, 0); x.lineTo(23 * u, 26 * u); x.lineTo(12 * u, 16 * u); x.lineTo(0, 27 * u); x.lineTo(-12 * u, 16 * u); x.closePath(); x.fill(); x.fillStyle = "#14404e"; for (const k of [-9, 9]) A(k, -5, 5, 0, TAU, 1); break;
    // ways at the fork, and the people met there
    case "beast": A(0, 11, 13, 0, TAU, 1); for (const [a, b, r] of [[-21, -3, 6.5], [-9, -17, 7], [9, -17, 7], [21, -3, 6.5]]) A(a, b, r, 0, TAU, 1); break;   // a paw print
    case "tinker": L([-22, 24], [6, -4]); A(13, -11, 13, 2.6, 7.1); L([-24, -22], [-10, -8]); B(-32, -31, 14, 14, 1); break;
    case "safe": B(-27, -27, 54, 50); A(0, -2, 12); L([0, -2], [7, -9]); L([-18, 30], [-18, 24], null, [18, 30], [18, 24]); break;
    case "stormbird": x.beginPath(); for (const [a, b] of [[6, -34], [-20, 6], [-2, 6], [-8, 34], [21, -9], [3, -9]]) x.lineTo(a * u, b * u); x.closePath(); x.fill(); break;
    case "griffin": x.save(); x.translate(0, 3 * u); for (const k of [-1, 0, 1]) { x.save(); x.translate(k * 17 * u, Math.abs(k) * 4 * u); x.rotate(k * 0.3); x.beginPath(); x.moveTo(-6 * u, -24 * u); x.quadraticCurveTo(8 * u, -4 * u, 0, 26 * u); x.quadraticCurveTo(-16 * u, 0, -6 * u, -24 * u); x.fill(); x.restore(); } x.restore(); break;
    case "undertow": for (const k of [-16, 2, 20]) { x.beginPath(); x.moveTo(-31 * u, k * u); for (const a of [-1, 0, 1]) x.quadraticCurveTo((a * 20.6 - 5) * u, (k - 15) * u, (a * 20.6 + 10.3) * u, k * u); x.stroke(); } break;
    case "wyrm": flame(x, -9 * u, 5 * u, 21 * u); flame(x, 15 * u, -5 * u, 15 * u); break;
    case "bison": for (const k of [-1, 1]) { x.save(); x.scale(k, 1); x.beginPath(); x.moveTo(4 * u, 26 * u); x.quadraticCurveTo(29 * u, 20 * u, 24 * u, -8 * u); x.quadraticCurveTo(19 * u, -28 * u, 4 * u, -25 * u); x.closePath(); x.fill(); x.restore(); } break;
    case "golem": x.beginPath(); for (const [a, b] of [[-29, 24], [-29, -12], [-14, -28], [14, -28], [29, -12], [29, 24]]) x.lineTo(a * u, b * u); x.closePath(); x.fill(); x.fillStyle = "#4c1718"; B(-17, -9, 10, 8, 1); B(7, -9, 10, 8, 1); B(-14, 9, 28, 5, 1); break;
    case "creeper": A(0, 4, 11, 0, TAU, 1); x.lineWidth = 5 * u; for (const k of [-1, 1]) L([k * 9, -2], [k * 24, -20], [k * 31, -9], null, [k * 10, 3], [k * 30, 2], null, [k * 9, 9], [k * 24, 24], [k * 31, 15]); break;
    case "watcher": x.beginPath(); x.moveTo(-32 * u, 0); x.quadraticCurveTo(0, -34 * u, 32 * u, 0); x.quadraticCurveTo(0, 34 * u, -32 * u, 0); x.stroke(); x.fillStyle = "#ff5a48"; A(0, 0, 11, 0, TAU, 1); break;
    case "oak": saw(x, 0, 0, 27 * u); break;
    case "hook": A(9, -26, 8, 0, 6.3); L([9, -17], [9, 9]); A(-6, 9, 15, 0, 3.1416); L([-21, 9], [-21, -3], [-11, 4]); break;
    case "trophy": x.beginPath(); x.moveTo(-17 * u, -27 * u); x.lineTo(17 * u, -27 * u); x.quadraticCurveTo(16 * u, 7 * u, 0, 9 * u); x.quadraticCurveTo(-16 * u, 7 * u, -17 * u, -27 * u); x.closePath(); x.fill(); x.lineWidth = 5 * u; A(-18, -15, 9, 1.4, 4.9); A(18, -15, 9, -1.8, 1.7); x.lineWidth = 7 * u; L([0, 8], [0, 20]); L([-14, 26], [14, 26]); break;
    case "ticket": x.beginPath(); x.moveTo(-29 * u, -17 * u); x.lineTo(29 * u, -17 * u); x.lineTo(29 * u, -6 * u); x.arc(29 * u, 0, 6 * u, -Math.PI / 2, Math.PI / 2, true); x.lineTo(29 * u, 17 * u); x.lineTo(-29 * u, 17 * u); x.lineTo(-29 * u, 6 * u); x.arc(-29 * u, 0, 6 * u, Math.PI / 2, -Math.PI / 2, true); x.closePath(); x.stroke(); A(0, 0, 8, 0, TAU, 1); break;
    case "glazier": x.beginPath(); for (let k = 0; k < 10; k++) { const q = -Math.PI / 2 + k * Math.PI / 5, d = k % 2 ? 11 : 27; x.lineTo(Math.cos(q) * d * u, Math.sin(q) * d * u); } x.closePath(); x.fill(); break;
    case "heavy": A(0, -20, 8); x.beginPath(); x.moveTo(-15 * u, -11 * u); x.lineTo(15 * u, -11 * u); x.lineTo(25 * u, 25 * u); x.lineTo(-25 * u, 25 * u); x.closePath(); x.fill(); break;
    case "boiler": A(0, 2, 27); x.save(); x.strokeStyle = "#ff6a4a"; x.lineWidth = 9 * u; A(0, 2, 17, -0.75, 0.55); x.restore(); L([0, 4], [13, -13]); A(0, 3, 5, 0, TAU, 1); L([-17, 2], [-13, 2], null, [-12, -10], [-9, -7]); break;   // a pressure gauge in the red
    case "crew": for (const [a, b, d] of [[-14, -11, 9], [14, -11, 9]]) A(a, b, d, 0, TAU, 1); for (const a of [-14, 14]) { x.beginPath(); x.arc(a * u, 22 * u, 14 * u, Math.PI, 0); x.closePath(); x.fill(); } break;
    case "round": A(0, 0, 23, -0.7, 2.2); A(0, 0, 23, 2.45, 5.35); L([28, -20], [18, -15], [15, -26]); L([-28, 20], [-18, 15], [-15, 26]); break;
    case "spare": L([-28, 0], [-6, 0], null, [-17, -11], [-17, 11]); L([4, -12], [28, -12], [21, -20], null, [28, 12], [4, 12], [11, 20]); break;
    // on medals
    case "dawn": A(0, 12, 14, Math.PI, 0, 1); L([-31, 14], [31, 14]); for (const a of [-2.75, -2.15, -1.57, -0.99, -0.39]) L([Math.cos(a) * 21, 12 + Math.sin(a) * 21], [Math.cos(a) * 32, 12 + Math.sin(a) * 32]); break;
    case "steam": B(-9, 2, 18, 26, 1); B(-14, -3, 28, 8, 1); A(-5, -16, 9, 0, TAU, 1); A(9, -22, 11, 0, TAU, 1); break;
    case "bright": case "blind": x.beginPath(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, r = (k % 2 ? 14 : id === "blind" ? 35 : 28) * u; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); x.fillStyle = "#1d5a66"; if (id === "blind") A(0, 0, 7, 0, TAU, 1); break;
    case "times40": T("×40", 40); break; case "first": T("1", 62); break; case "million": T("1M", 42); break;
    case "paper": B(-20, -28, 30, 40); x.fillStyle = "#fff3d6"; B(-6, -14, 28, 42, 1); break;
    case "daily": B(-26, -20, 52, 46); L([-26, -6], [26, -6]); L([-13, -28], [-13, -18], null, [13, -28], [13, -18]); A(0, 10, 7, 0, TAU, 1); break;
    case "rails": L([-14, 30], [-6, -30], null, [14, 30], [6, -30], null, [-20, 20], [20, 20], null, [-16, 3], [16, 3], null, [-12, -14], [12, -14]); break;
    case "work": L([-24, 25], [6, -5]); x.save(); x.translate(12 * u, -11 * u); x.rotate(Math.PI / 4); rr(x, -20 * u, -10 * u, 40 * u, 20 * u, 4 * u); x.fill(); x.restore(); break;
    case "trunk": B(-29, -8, 58, 32); x.beginPath(); x.moveTo(-29 * u, -8 * u); x.quadraticCurveTo(-29 * u, -29 * u, -10 * u, -29 * u); x.lineTo(10 * u, -29 * u); x.quadraticCurveTo(29 * u, -29 * u, 29 * u, -8 * u); x.stroke(); B(-6, -13, 12, 16, 1); break;
    case "blower": L([-30, -20], [-2, 4]); A(13, 14, 15); A(8, 9, 4, 0, TAU, 1); break;
    case "bet": B(-26, -26, 52, 52); for (const [a, b] of [[-13, -13], [13, -13], [0, 0], [-13, 13], [13, 13]]) A(a, b, 5, 0, TAU, 1); break;
    case "pedlar": B(-27, -12, 54, 36); L([-11, -12], [-11, -25], [11, -25], [11, -12]); L([-27, 5], [27, 5]); break;
    case "porter": A(0, 7, 20, Math.PI, 0); L([-27, 9], [27, 9]); L([0, -13], [0, -22]); A(0, -24, 4, 0, TAU, 1); L([-18, 23], [18, 23]); break;
    case "quarry": x.beginPath(); for (const [a, b] of [[-32, 6], [-18, -24], [10, -28], [31, -6], [24, 25], [-20, 26]]) x.lineTo(a * u, b * u); x.closePath(); x.fill(); break;
    case "swipes": feather(x, 0, 0, 74 * u); break;
    case "pallet": for (const k of [-1, 0, 1]) B(k * 22 - 9, -9, 18, 18, 1); L([-30, -22], [30, -22], null, [-30, 22], [30, 22]); break;
    case "midnight": A(0, 0, 13); x.beginPath(); x.moveTo(-31 * u, 0); x.quadraticCurveTo(0, -36 * u, 31 * u, 0); x.quadraticCurveTo(0, 36 * u, -31 * u, 0); x.stroke(); L([-24, 24], [24, -24]); break;
    case "pinch": claw(x, 0, 0, 76 * u); break;
    case "ray": L([-26, 0], [26, 0], null, [-15, -11], [-26, 0], [-15, 11], null, [15, -11], [26, 0], [15, 11]); break;
    case "cerberus": for (const k of [-1, 1]) { x.globalAlpha = 0.55; B(k * 24 - 8, -24, 16, 48, 1); } x.globalAlpha = 1; x.fillStyle = "#ffd35c"; B(-9, -30, 18, 60, 1); break;
    case "ymir": flake(x, 0, 0, 27 * u); break;
    case "brick": x.lineWidth = 5 * u; for (const [a, b, w] of [[-30, -25, 34], [8, -25, 22], [-30, -7, 18], [-8, -7, 38], [-30, 11, 34], [8, 11, 22]]) B(a, b, w, 14, 1); break;
    case "director": A(0, 0, 28); T("½", 36); break;
    case "mainspring": x.fillStyle = "#ffd35c"; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 29 * u, -TAU / 4, 0); x.closePath(); x.fill(); x.lineWidth = 6 * u; A(0, 0, 30); x.lineWidth = 7 * u; L([0, 0], [17, -17], null, [9, -19], [19, -19], [19, -9]); A(0, 0, 5, 0, TAU, 1); break;
    // lamp powers
    case "ram": B(8, -28, 20, 16, 1); B(8, 12, 20, 16, 1); L([-30, 0], [26, 0], null, [12, -13], [27, 0], [12, 13]); break;
    case "key": A(-15, 0, 13); L([-2, 0], [29, 0], [29, 13], null, [16, 0], [16, 11]); break;
    case "fog": L([-30, 0], [30, 0]); x.globalAlpha = 0.75; for (const k of [-19, 19]) for (const h of [-20, 0, 20]) A(h, k, 5, 0, TAU, 1); x.globalAlpha = 1; break;
    case "heat": flame(x, 0, 2 * u, 27 * u); break;
    case "twin": L([-31, -11], [2, -11], null, [-9, -21], [3, -11], [-9, -1]); L([31, 13], [-2, 13], null, [9, 3], [-3, 13], [9, 23]); break;
    case "spike": A(0, 0, 22, -2.6, 2.0); L([-30, -22], [-19, -11], [-7, -23]); break;
  }
  x.restore();
}
