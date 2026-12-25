// The bosses: painted scenes, brought to life in code.
// Each picture is 1.92 to 1 or taller. at: the middle of the face. eyes: where the eyes glow. All are shares of the picture's width and height.
// mood: idle, hit, laugh, lunge, ko, friend. rage: second form, under half health. mad and kind: a picture of its own for the second form, and for a beaten boss turned friendly.
// zoom: pictures that show the whole body move in closer in small frames.
// face: left, top, right and bottom of the head with its hat. All of it always shows, even in the thin strip on small phones.
import { pic } from "./pics.js"; import { badge } from "./draw.js";
import swipesMad from "./art/bosses/swipes-angry.webp"; import swipesKind from "./art/bosses/swipes-friend.webp"; import midnightMad from "./art/bosses/midnight-angry.webp"; import midnightKind from "./art/bosses/midnight-friend.webp";
import pallet from "./art/bosses/pallet.webp"; import midnight from "./art/bosses/midnight.webp"; import ray from "./art/bosses/ray.webp"; import swipes from "./art/bosses/swipes.webp"; import pinch from "./art/bosses/pinch.webp"; import spike from "./art/bosses/spike.webp";
import spikeMad from "./art/bosses/spike-angry.webp"; import spikeKind from "./art/bosses/spike-friend.webp"; import palletMad from "./art/bosses/pallet-angry.webp"; import pinchMad from "./art/bosses/pinch-angry.webp"; import palletKind from "./art/bosses/pallet-friend.webp"; import pinchKind from "./art/bosses/pinch-friend.webp";
const TAU = Math.PI * 2, { sin, cos, min, max, floor, abs } = Math;
const CAST = {
  swipes: { src: swipes, face: [0.39, 0.07, 0.64, 0.45], at: [0.53, 0.34], zoom: 1.15, eyes: [[0.516, 0.3]], glow: "255,120,80", dust: "255,226,150", mad: { src: swipesMad, at: [0.53, 0.34], zoom: 1.15, eyes: [[0.521, 0.304]] }, kind: { src: swipesKind, at: [0.53, 0.34], zoom: 1.15 } },
  pallet: { src: pallet, face: [0.36, 0.08, 0.7, 0.72], at: [0.5, 0.4], zoom: 1.1, eyes: [[0.447, 0.44], [0.516, 0.437]], glow: "255,214,70", dust: "226,190,140", mad: { src: palletMad, at: [0.5, 0.4], zoom: 1.1, eyes: [[0.446, 0.447], [0.516, 0.44]] }, kind: { src: palletKind, at: [0.5, 0.4], zoom: 1.1 } },
  midnight: { src: midnight, face: [0.21, 0.16, 0.57, 0.64], at: [0.34, 0.42], zoom: 1.15, eyes: [[0.325, 0.47], [0.351, 0.47], [0.34, 0.31]], glow: "110,255,190", dust: "130,255,200", mad: { src: midnightMad, at: [0.34, 0.45], zoom: 1.15, eyes: [[0.311, 0.46], [0.356, 0.474], [0.335, 0.307]] }, kind: { src: midnightKind, at: [0.34, 0.42], zoom: 1.15 } },
  pinch: { src: pinch, face: [0.33, 0.12, 0.64, 0.72], at: [0.47, 0.47], zoom: 1.1, eyes: [[0.412, 0.55], [0.502, 0.55]], glow: "255,206,60", dust: "210,240,250", mad: { src: pinchMad, at: [0.47, 0.47], zoom: 1.1, eyes: [[0.414, 0.553], [0.5, 0.553]] }, kind: { src: pinchKind, at: [0.47, 0.47], zoom: 1.1 } },
  ray: { src: ray, face: [0.33, 0.01, 0.57, 0.43], at: [0.5, 0.36], eyes: [[0.445, 0.219], [0.49, 0.219]], glow: "120,225,255", dust: "255,176,70" },
  spike: { src: spike, face: [0.4, 0.16, 0.64, 0.64], at: [0.5, 0.42], zoom: 1.25, eyes: [[0.447, 0.402], [0.522, 0.401]], glow: "255,90,70", dust: "255,220,140", mad: { src: spikeMad, at: [0.5, 0.42], zoom: 1.25, eyes: [[0.447, 0.388], [0.516, 0.388]] }, kind: { src: spikeKind, at: [0.5, 0.42], zoom: 1.25 } },
};
export const BOSSES = Object.keys(CAST);
export const hasFriend = id => !!CAST[id].kind && !!pic(CAST[id].kind.src);   // without its picture, a beaten boss spins off instead
export const warm = id => { const b = CAST[id]; for (const v of [b, b.mad, b.kind]) if (v) pic(v.src); };   // loads a boss before its fight
export const bossPics = Object.values(CAST).flatMap(b => [b, b.mad, b.kind]).filter(Boolean).map(v => v.src);
// since: seconds a boss has been friendly, for the fade.
export function paintBoss(c, id, t, o = {}) {
  const b = CAST[id]; if (o.mood !== "friend" || !hasFriend(id)) return scene(c, b, t, { ...o, id });
  const k = o.still ? 1 : min(1, (o.since || 0) / 0.5), x = c.getContext("2d"); if (k < 1) scene(c, b, t, { ...o, id, mood: "ko" }); x.globalAlpha = k; scene(c, b, t, { ...o, rage: false }, k); x.globalAlpha = 1;
}
const softened = new WeakMap();   // the same picture with its left and right edges faded out
function soft(im) { let c = softened.get(im); if (!c) { c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext("2d"), g = x.createLinearGradient(0, 0, c.width, 0); x.drawImage(im, 0, 0); for (const [p, a] of [[0, 0], [0.16, 1], [0.84, 1], [1, 0]]) g.addColorStop(p, `rgba(0,0,0,${a})`); x.globalCompositeOperation = "destination-in"; x.fillStyle = g; x.fillRect(0, 0, c.width, c.height); softened.set(im, c); } return c; }
function scene(c, b, t, { id, lunge = 0, mood = "idle", rage = false, still = false, quality } = {}, fade = 1) {
  const x = c.getContext("2d"), W = c.width, H = c.height, friend = mood === "friend", v = friend ? b.kind : rage && b.mad && pic(b.mad.src) ? b.mad : b, im = pic(v.src), iw = im?.naturalWidth, ih = im?.naturalHeight;   // until the angry picture is here, the calm one turns red
  x.setTransform(1, 0, 0, 1, 0, 0); if (fade === 1) { x.globalAlpha = 1; x.fillStyle = "#1b1418"; x.fillRect(0, 0, W, H); } if (!iw) { if (id) badge(x, id, W / 2, H / 2, min(W, H) * 0.7, true); return; }   // no picture: the sign of its trick
  if (mood === "ko") rage = false; const hit = mood === "hit", ko = mood === "ko", laugh = mood === "laugh", T = still ? 0 : t, u = W / 100;
  // Fill the frame, keeping the face in it. Small frames move in closer; wide strips sit higher, so hats and crowns stay in.
  const near = (W / H < 1.5 ? 1.12 : 1) * (W / H > 1.7 && W / H < 1.9 ? 1 : v.zoom || 1), breathe = 1.035 + 0.018 * sin(T * (rage ? 6 : 2.4)) + (laugh ? 0.035 * abs(sin(T * 11)) : 0) + (hit ? 0.05 : 0), F = v.face || b.face, cover = max(W / iw, H / ih), snug = min(H * 0.95 / ((F[3] - F[1]) * ih), W * 0.95 / ((F[2] - F[0]) * iw)), dash = mood === "lunge" && !still ? sin(min(1, lunge) * Math.PI) : 0,
    k = min(cover * near * breathe, snug * (breathe / 1.035)) * (1 + 0.16 * dash), w = iw * k, h = ih * k;
  // A thin strip can be too low for the whole head at full width. Then the picture is drawn smaller, and a darker copy fills the sides.
  const slim = w < W, held = (p, lo, hi, size, len) => max(min(p, size * 0.02 - lo * len), size * 0.98 - hi * len), inX = p => slim ? p : min(0, max(W - w, p)), inY = p => min(0, max(H - h, p));
  let X = inX(slim ? W / 2 - (F[0] + F[2]) / 2 * w : W / 2 - v.at[0] * w), Y = inY(held(H * (W / H > 2.2 ? 0.6 : 0.46) - v.at[1] * h, F[1], F[3], H, h));
  const shake = still ? 0 : hit || ko ? 1.6 * u : rage ? 0.22 * u : 0; X += sin(t * 71) * shake; Y += cos(t * 57) * shake * 0.7 - (laugh ? abs(sin(T * 11)) * 0.9 * u : 0); X = inX(X); Y = inY(Y + dash * H * 0.05);
  x.save(); if (fade < 1) { x.drawImage(slim ? soft(im) : im, X, Y, w, h); x.restore(); return; } if (ko) x.filter = "saturate(.25) brightness(.7)"; x.imageSmoothingQuality = "high";
  if (slim) { const q = cover * 1.1, a = iw * q, e = ih * q; x.drawImage(im, W / 2 - v.at[0] * a, min(0, max(H - e, H / 2 - v.at[1] * e)), a, e); x.fillStyle = "rgba(20,12,14,.62)"; x.fillRect(0, 0, W, H); x.drawImage(soft(im), X, Y, w, h); } else x.drawImage(im, X, Y, w, h); x.restore();
  // Eyes that smoulder, and blaze in the second form.
  if (!ko && !hit && !friend) { x.globalCompositeOperation = "lighter"; for (const [ex, ey] of v.eyes) { const a = X + ex * w, e = Y + ey * h, r = w * (rage ? 0.058 : 0.042) * (1 + 0.14 * sin(T * (rage ? 13 : 3) + ex * 9)), g = x.createRadialGradient(a, e, 0, a, e, r); g.addColorStop(0, `rgba(${rage ? "255,90,40" : b.glow},${rage ? (v === b ? 0.85 : 0.4) : 0.42})`); g.addColorStop(1, `rgba(${rage ? "255,40,20" : b.glow},0)`); x.fillStyle = g; x.fillRect(a - r, e - r, r * 2, r * 2); } x.globalCompositeOperation = "source-over"; }
  // Specks drifting through the scene; embers when angry.
  if (!still && quality !== "low") for (let i = 0, n = rage ? 26 : 12; i < n; i++) { const s = (i * 0.618) % 1, p = (T * (rage ? 0.42 : 0.1) * (0.6 + s) + i * 0.37) % 1, a = ((s * 7.3 + i * 0.13) % 1 + sin(T + i) * 0.02) * W, e = H * (1.05 - p * 1.1), r = u * (rage ? 0.34 + s * 0.5 : 0.22 + s * 0.3); x.globalAlpha = 0.8 * sin(p * Math.PI); x.fillStyle = `rgb(${rage ? (i % 3 ? "255,150,50" : "255,226,120") : b.dust})`; x.beginPath(); x.arc(a, e, r, 0, TAU); x.fill(); } x.globalAlpha = 1;
  // The light in the room: darker edges, red when angry, a short warm wash when hit.
  const g = x.createRadialGradient(W / 2, H * 0.45, min(W, H) * 0.35, W / 2, H * 0.5, max(W, H) * 0.68); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, friend ? "rgba(90,50,10,.2)" : rage ? `rgba(150,14,10,${0.62 + 0.12 * sin(T * 6)})` : "rgba(24,10,14,.42)"); x.fillStyle = g; x.fillRect(0, 0, W, H); if (hit) { x.fillStyle = "rgba(255,214,130,.24)"; x.fillRect(0, 0, W, H); }
  if (hit || ko) for (let i = 0; i < 5; i++) { const a = t * 5 + i * TAU / 5; star(x, X + v.at[0] * w + cos(a) * 15 * u, Y + v.at[1] * h - 13 * u + sin(a) * 3.5 * u, 2.6 * u); }
}
function star(x, X, Y, r) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; x.lineTo(X + cos(a) * q, Y + sin(a) * q); } x.closePath(); x.fillStyle = "#ffd95c"; x.fill(); x.strokeStyle = "#1b0f0c"; x.lineWidth = r * 0.24; x.stroke(); }
