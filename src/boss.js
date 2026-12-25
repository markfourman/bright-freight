// The six bosses: painted scenes, brought to life in code. One for each inspection rule.
// Each picture is 1.92 to 1 or taller. at: the middle of the face. eyes: where the eyes glow. All are shares of the picture's width and height.
// mood: idle, hit, laugh, ko, friend. rage: second form, under half health. mad and kind: a picture of its own for the second form, and for a beaten boss turned friendly.
// zoom: pictures that show the whole body move in closer in small frames.
import { pic } from "./pics.js"; import { badge } from "./draw.js";
import nomirrorMad from "./art/bosses/nomirror-angry.webp"; import nomirrorKind from "./art/bosses/nomirror-friend.webp"; import hiddenMad from "./art/bosses/hidden-angry.webp"; import hiddenKind from "./art/bosses/hidden-friend.webp";
import blocked from "./art/bosses/blocked.webp"; import hidden from "./art/bosses/hidden.webp"; import moving from "./art/bosses/moving.webp"; import nomirror from "./art/bosses/nomirror.webp"; import small from "./art/bosses/small.webp"; import spin from "./art/bosses/spin.webp";
import spinMad from "./art/bosses/spin-angry.webp"; import spinKind from "./art/bosses/spin-friend.webp"; import blockedMad from "./art/bosses/blocked-angry.webp"; import smallMad from "./art/bosses/small-angry.webp"; import blockedKind from "./art/bosses/blocked-friend.webp"; import smallKind from "./art/bosses/small-friend.webp";
const TAU = Math.PI * 2, { sin, cos, min, max, floor, abs } = Math;
const CAST = {
  nomirror: { src: nomirror, at: [0.53, 0.34], zoom: 1.15, eyes: [[0.516, 0.3]], glow: "255,120,80", dust: "255,226,150", mad: { src: nomirrorMad, at: [0.53, 0.34], zoom: 1.15, eyes: [[0.521, 0.304]] }, kind: { src: nomirrorKind, at: [0.53, 0.34], zoom: 1.15 } },
  blocked: { src: blocked, at: [0.5, 0.4], zoom: 1.1, eyes: [[0.447, 0.44], [0.516, 0.437]], glow: "255,214,70", dust: "226,190,140", mad: { src: blockedMad, at: [0.5, 0.4], zoom: 1.1, eyes: [[0.446, 0.447], [0.516, 0.44]] }, kind: { src: blockedKind, at: [0.5, 0.4], zoom: 1.1 } },
  hidden: { src: hidden, at: [0.34, 0.42], zoom: 1.15, eyes: [[0.325, 0.47], [0.351, 0.47], [0.34, 0.31]], glow: "110,255,190", dust: "130,255,200", mad: { src: hiddenMad, at: [0.34, 0.45], zoom: 1.15, eyes: [[0.311, 0.46], [0.356, 0.474], [0.335, 0.307]] }, kind: { src: hiddenKind, at: [0.34, 0.42], zoom: 1.15 } },
  small: { src: small, at: [0.47, 0.47], zoom: 1.1, eyes: [[0.412, 0.55], [0.502, 0.55]], glow: "255,206,60", dust: "210,240,250", mad: { src: smallMad, at: [0.47, 0.47], zoom: 1.1, eyes: [[0.414, 0.553], [0.5, 0.553]] }, kind: { src: smallKind, at: [0.47, 0.47], zoom: 1.1 } },
  moving: { src: moving, at: [0.5, 0.36], eyes: [[0.445, 0.219], [0.49, 0.219]], glow: "120,225,255", dust: "255,176,70" },
  spin: { src: spin, at: [0.5, 0.42], zoom: 1.25, eyes: [[0.447, 0.402], [0.522, 0.401]], glow: "255,90,70", dust: "255,220,140", mad: { src: spinMad, at: [0.5, 0.42], zoom: 1.25, eyes: [[0.447, 0.388], [0.516, 0.388]] }, kind: { src: spinKind, at: [0.5, 0.42], zoom: 1.25 } },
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
function scene(c, b, t, { id, mood = "idle", rage = false, still = false, quality } = {}, fade = 1) {
  const x = c.getContext("2d"), W = c.width, H = c.height, friend = mood === "friend", v = friend ? b.kind : rage && b.mad && pic(b.mad.src) ? b.mad : b, im = pic(v.src), iw = im?.naturalWidth, ih = im?.naturalHeight;   // until the angry picture is here, the calm one turns red
  x.setTransform(1, 0, 0, 1, 0, 0); if (fade === 1) { x.globalAlpha = 1; x.fillStyle = "#1b1418"; x.fillRect(0, 0, W, H); } if (!iw) { if (id) badge(x, id, W / 2, H / 2, min(W, H) * 0.7, true); return; }   // no picture: the sign of its trick
  if (mood === "ko") rage = false; const hit = mood === "hit", ko = mood === "ko", laugh = mood === "laugh", T = still ? 0 : t, u = W / 100;
  // Fill the frame, keeping the face in it. Small frames move in closer; wide strips sit higher, so hats and crowns stay in.
  const near = (W / H < 1.5 ? 1.12 : 1) * (W / H > 1.7 && W / H < 1.9 ? 1 : v.zoom || 1), breathe = 1.035 + 0.018 * sin(T * (rage ? 6 : 2.4)) + (laugh ? 0.035 * abs(sin(T * 11)) : 0) + (hit ? 0.05 : 0), k = max(W / iw, H / ih) * near * breathe, w = iw * k, h = ih * k;
  let X = min(0, max(W - w, W / 2 - v.at[0] * w)), Y = min(0, max(H - h, H * (W / H > 2.2 ? 0.6 : 0.46) - v.at[1] * h));
  const shake = still ? 0 : hit || ko ? 1.6 * u : rage ? 0.22 * u : 0; X += sin(t * 71) * shake; Y += cos(t * 57) * shake * 0.7 - (laugh ? abs(sin(T * 11)) * 0.9 * u : 0); X = min(0, max(W - w, X)); Y = min(0, max(H - h, Y));
  x.save(); if (fade < 1) { x.drawImage(im, X, Y, w, h); x.restore(); return; } if (ko) x.filter = "saturate(.25) brightness(.7)"; x.imageSmoothingQuality = "high"; x.drawImage(im, X, Y, w, h); x.restore();
  // Eyes that smoulder, and blaze in the second form.
  if (!ko && !hit && !friend) { x.globalCompositeOperation = "lighter"; for (const [ex, ey] of v.eyes) { const a = X + ex * w, e = Y + ey * h, r = w * (rage ? 0.058 : 0.042) * (1 + 0.14 * sin(T * (rage ? 13 : 3) + ex * 9)), g = x.createRadialGradient(a, e, 0, a, e, r); g.addColorStop(0, `rgba(${rage ? "255,90,40" : b.glow},${rage ? (v === b ? 0.85 : 0.4) : 0.42})`); g.addColorStop(1, `rgba(${rage ? "255,40,20" : b.glow},0)`); x.fillStyle = g; x.fillRect(a - r, e - r, r * 2, r * 2); } x.globalCompositeOperation = "source-over"; }
  // Specks drifting through the scene; embers when angry.
  if (!still && quality !== "low") for (let i = 0, n = rage ? 26 : 12; i < n; i++) { const s = (i * 0.618) % 1, p = (T * (rage ? 0.42 : 0.1) * (0.6 + s) + i * 0.37) % 1, a = ((s * 7.3 + i * 0.13) % 1 + sin(T + i) * 0.02) * W, e = H * (1.05 - p * 1.1), r = u * (rage ? 0.34 + s * 0.5 : 0.22 + s * 0.3); x.globalAlpha = 0.8 * sin(p * Math.PI); x.fillStyle = `rgb(${rage ? (i % 3 ? "255,150,50" : "255,226,120") : b.dust})`; x.beginPath(); x.arc(a, e, r, 0, TAU); x.fill(); } x.globalAlpha = 1;
  // The light in the room: darker edges, red when angry, a short warm wash when hit.
  const g = x.createRadialGradient(W / 2, H * 0.45, min(W, H) * 0.35, W / 2, H * 0.5, max(W, H) * 0.68); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, friend ? "rgba(90,50,10,.2)" : rage ? `rgba(150,14,10,${0.62 + 0.12 * sin(T * 6)})` : "rgba(24,10,14,.42)"); x.fillStyle = g; x.fillRect(0, 0, W, H); if (hit) { x.fillStyle = "rgba(255,214,130,.24)"; x.fillRect(0, 0, W, H); }
  if (hit || ko) for (let i = 0; i < 5; i++) { const a = t * 5 + i * TAU / 5; star(x, X + v.at[0] * w + cos(a) * 15 * u, Y + v.at[1] * h - 13 * u + sin(a) * 3.5 * u, 2.6 * u); }
}
function star(x, X, Y, r) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; x.lineTo(X + cos(a) * q, Y + sin(a) * q); } x.closePath(); x.fillStyle = "#ffd95c"; x.fill(); x.strokeStyle = "#1b0f0c"; x.lineWidth = r * 0.24; x.stroke(); }
