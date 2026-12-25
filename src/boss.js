// The six bosses: painted scenes, brought to life in code. One for each inspection rule.
// Each picture is 1.92 to 1 or taller. at: the middle of the face. eyes: where the eyes glow. All are shares of the picture's width and height.
// mood: idle, hit, laugh, ko. rage: second form, under half health.
import blocked from "./art/bosses/blocked.webp"; import hidden from "./art/bosses/hidden.webp"; import moving from "./art/bosses/moving.webp"; import nomirror from "./art/bosses/nomirror.webp"; import small from "./art/bosses/small.webp"; import spin from "./art/bosses/spin.webp";
const TAU = Math.PI * 2, { sin, cos, min, max, floor, abs } = Math;
const CAST = {
  nomirror: { src: nomirror, at: [0.5, 0.36], span: 0.62, eyes: [[0.513, 0.25]], glow: "255,120,80", dust: "255,226,150" },
  blocked: { src: blocked, at: [0.47, 0.42], span: 0.7, eyes: [[0.429, 0.431], [0.497, 0.431]], glow: "255,214,70", dust: "226,190,140" },
  hidden: { src: hidden, at: [0.72, 0.42], span: 0.62, eyes: [[0.757, 0.475], [0.788, 0.475], [0.771, 0.315]], glow: "110,255,190", dust: "130,255,200" },
  small: { src: small, at: [0.46, 0.46], span: 0.74, eyes: [[0.404, 0.55], [0.497, 0.548]], glow: "255,206,60", dust: "210,240,250" },
  moving: { src: moving, at: [0.5, 0.36], span: 0.62, eyes: [[0.445, 0.219], [0.49, 0.219]], glow: "120,225,255", dust: "255,176,70" },
  spin: { src: spin, at: [0.5, 0.4], span: 0.72, eyes: [[0.419, 0.314], [0.504, 0.307]], glow: "255,90,70", dust: "255,220,140" },
};
export const BOSSES = Object.keys(CAST);
for (const b of Object.values(CAST)) { b.img = new Image(); b.img.src = b.src; }
export const ready = Promise.all(Object.values(CAST).map(b => b.img.decode().catch(() => { })));
export function paintBoss(c, id, t, { mood = "idle", rage = false, still = false, quality } = {}) {
  const x = c.getContext("2d"), W = c.width, H = c.height, b = CAST[id], im = b.img, iw = im.naturalWidth, ih = im.naturalHeight; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = "#1b1418"; x.fillRect(0, 0, W, H); if (!iw) return;
  const hit = mood === "hit", ko = mood === "ko", laugh = mood === "laugh", T = still ? 0 : t, u = W / 100;
  // Fill the frame, keeping the face in it. Small frames move in closer; wide strips sit higher, so hats and crowns stay in.
  const near = W / H < 1.5 ? 1.12 : 1, breathe = 1.035 + 0.018 * sin(T * (rage ? 6 : 2.4)) + (laugh ? 0.035 * abs(sin(T * 11)) : 0) + (hit ? 0.05 : 0), k = max(W / iw, H / ih) * near * breathe, w = iw * k, h = ih * k;
  let X = min(0, max(W - w, W / 2 - b.at[0] * w)), Y = min(0, max(H - h, H * (W / H > 2.2 ? 0.6 : 0.46) - b.at[1] * h));
  const shake = still ? 0 : hit || ko ? 1.6 * u : rage ? 0.22 * u : 0; X += sin(t * 71) * shake; Y += cos(t * 57) * shake * 0.7 - (laugh ? abs(sin(T * 11)) * 0.9 * u : 0); X = min(0, max(W - w, X)); Y = min(0, max(H - h, Y));
  x.save(); if (ko) x.filter = "saturate(.25) brightness(.7)"; x.imageSmoothingQuality = "high"; x.drawImage(im, X, Y, w, h); x.restore();
  // Eyes that smoulder, and blaze in the second form.
  if (!ko && !hit) { x.globalCompositeOperation = "lighter"; for (const [ex, ey] of b.eyes) { const a = X + ex * w, e = Y + ey * h, r = w * (rage ? 0.058 : 0.042) * (1 + 0.14 * sin(T * (rage ? 13 : 3) + ex * 9)), g = x.createRadialGradient(a, e, 0, a, e, r); g.addColorStop(0, `rgba(${rage ? "255,90,40" : b.glow},${rage ? 0.85 : 0.42})`); g.addColorStop(1, `rgba(${rage ? "255,40,20" : b.glow},0)`); x.fillStyle = g; x.fillRect(a - r, e - r, r * 2, r * 2); } x.globalCompositeOperation = "source-over"; }
  // Specks drifting through the scene; embers when angry.
  if (!still && quality !== "low") for (let i = 0, n = rage ? 26 : 12; i < n; i++) { const s = (i * 0.618) % 1, p = (T * (rage ? 0.42 : 0.1) * (0.6 + s) + i * 0.37) % 1, a = ((s * 7.3 + i * 0.13) % 1 + sin(T + i) * 0.02) * W, e = H * (1.05 - p * 1.1), r = u * (rage ? 0.34 + s * 0.5 : 0.22 + s * 0.3); x.globalAlpha = 0.8 * sin(p * Math.PI); x.fillStyle = `rgb(${rage ? (i % 3 ? "255,150,50" : "255,226,120") : b.dust})`; x.beginPath(); x.arc(a, e, r, 0, TAU); x.fill(); } x.globalAlpha = 1;
  // The light in the room: darker edges, red when angry, a short warm wash when hit.
  const g = x.createRadialGradient(W / 2, H * 0.45, min(W, H) * 0.35, W / 2, H * 0.5, max(W, H) * 0.68); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, rage ? `rgba(150,14,10,${0.62 + 0.12 * sin(T * 6)})` : "rgba(24,10,14,.42)"); x.fillStyle = g; x.fillRect(0, 0, W, H); if (hit) { x.fillStyle = "rgba(255,214,130,.24)"; x.fillRect(0, 0, W, H); }
  if (hit || ko) for (let i = 0; i < 5; i++) { const a = t * 5 + i * TAU / 5; star(x, X + b.at[0] * w + cos(a) * 15 * u, Y + b.at[1] * h - 13 * u + sin(a) * 3.5 * u, 2.6 * u); }
}
function star(x, X, Y, r) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; x.lineTo(X + cos(a) * q, Y + sin(a) * q); } x.closePath(); x.fillStyle = "#ffd95c"; x.fill(); x.strokeStyle = "#1b0f0c"; x.lineWidth = r * 0.24; x.stroke(); }
