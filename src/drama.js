// Short scenes that play over the game: arriving in an area, and a boss's entrance. Each lasts about two seconds, and any tap or key ends it.
// The story's pictures are here too, with the point each one pans from and to (shares of its width, for tall screens), and its height on wide ones.
import { paintBoss } from "./boss.js";
import open1 from "./art/scenes/open1.webp"; import open2 from "./art/scenes/open2.webp"; import open3 from "./art/scenes/open3.webp"; import open4 from "./art/scenes/open4.webp"; import open5 from "./art/scenes/open5.webp"; import open6 from "./art/scenes/open6.webp"; import ending from "./art/scenes/ending.webp";
export const OPENING = [[open1, "open1", 14, 78], [open2, "open2", 74, 88], [open3, "open3", 8, 62], [open4, "open4", 14, 74], [open5, "open5", 36, 88], [open6, "open6", 34, 60]], ENDING = [[ending, "end1", 22, 97, 96]];
export const storyPics = [...OPENING, ...ENDING].map(s => s[0]);
const { min, max, PI } = Math, clamp = v => min(1, max(0, v)), ease = v => v * v * (3 - 2 * v);

// The lights fail, a whistle blows, and the headlight sweeps across and finds the boss.
export const ENTRANCE = 2;
export function entrance(c, id, { calm, quality }, done) {
  const W = innerWidth, H = innerHeight, k = min(1.5, devicePixelRatio || 1), x = c.getContext("2d"), art = document.createElement("canvas"), dark = document.createElement("canvas"), dx = dark.getContext("2d"); c.width = W * k; c.height = H * k; dark.width = W / 2; dark.height = H / 2;
  // The boss fills the width on tall screens and most of the height on wide ones.
  const w = min(W, H * 1.35), h = min(H, w * (W < H ? 0.8 : 0.72)), X = (W - w) / 2, Y = (H - h) * (W < H ? 0.42 : 0.5), t0 = performance.now(); art.width = w * k; art.height = h * k; let on = true;
  const frame = now => {
    if (!on) return; const t = (now - t0) / 1000; if (t >= ENTRANCE) return done(); requestAnimationFrame(frame);
    // How dark it is. The lamps gutter twice before they fail, unless "Less flashing" is on.
    const out = calm ? ease(clamp(t / 0.4)) : t < 0.1 ? t * 7 : t < 0.18 ? 0.25 : t < 0.28 ? 0.85 : t < 0.33 ? 0.55 : 1;
    x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, H); x.fillStyle = `rgba(5,7,16,${out})`; x.fillRect(0, 0, W, H); if (t < 0.4) return;
    paintBoss(art, id, t, { quality, mood: t > 1.45 ? "lunge" : "idle", lunge: clamp((t - 1.45) / 0.55), glow: false }); x.drawImage(art, X, Y, w, h);
    // The light: in from the left, past him, and back. Then it opens up.
    const a = clamp((t - 0.4) / 0.6), b = ease(clamp((t - 1) / 0.4)), grow = ease(clamp((t - 1.4) / 0.5)), sx = a < 1 ? -W * 0.15 + W * 1.05 * ease(a) : W * 0.9 + (W / 2 - W * 0.9) * b, sy = Y + h * (0.62 - 0.2 * b - 0.08 * Math.sin(a * PI)), r = min(W, H) * (0.2 + 0.08 * b) + grow * max(W, H) * 0.62;
    dx.setTransform(0.5, 0, 0, 0.5, 0, 0); dx.globalCompositeOperation = "source-over"; dx.fillStyle = "rgb(5,7,16)"; dx.clearRect(0, 0, W, H); dx.fillRect(0, 0, W, H); dx.globalCompositeOperation = "destination-out"; const g = dx.createRadialGradient(sx, sy, 0, sx, sy, r); g.addColorStop(0, "#000"); g.addColorStop(0.72, "rgba(0,0,0,.94)"); g.addColorStop(1, "rgba(0,0,0,0)"); dx.fillStyle = g; dx.fillRect(0, 0, W, H); x.drawImage(dark, 0, 0, W, H);
    if (grow < 1) { const px = W * 0.5, py = H * 1.04, q = Math.atan2(sy - py, sx - px), n = [-Math.sin(q) * r * 0.82, Math.cos(q) * r * 0.82]; x.globalCompositeOperation = "lighter"; const l = x.createLinearGradient(px, py, sx, sy); l.addColorStop(0, `rgba(255,232,160,${0.5 * (1 - grow)})`); l.addColorStop(1, `rgba(255,232,160,${0.06 * (1 - grow)})`); x.fillStyle = l; x.beginPath(); x.moveTo(px - 8, py); x.lineTo(sx - n[0], sy - n[1]); x.arc(sx, sy, r * 0.82, q - PI / 2, q + PI / 2); x.lineTo(px + 8, py); x.fill(); x.globalCompositeOperation = "source-over"; }
  };
  requestAnimationFrame(frame); return () => { on = false; };
}
