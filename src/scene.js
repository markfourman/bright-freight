// The three places behind the board: painted pictures, with lamp light that moves.
import { pic } from "./pics.js";
import warehouse from "./art/places/warehouse.webp"; import yard from "./art/places/yard.webp"; import harbour from "./art/places/harbour.webp";
const TAU = Math.PI * 2, warm = "255,205,110";
// By zone. lamps: x and y as shares of the picture, size, colour, and whether it blinks like a signal instead of flickering.
const PLACES = [
  { src: warehouse, lamps: [[0.501, 0.2, 12, warm]] },
  { src: yard, lamps: [[0.124, 0.242, 5, "255,214,140"], [0.054, 0.227, 3, "255,70,60", 1], [0.904, 0.221, 3, "255,190,80", 1], [0.614, 0.185, 3, "255,80,70", 1], [0.932, 0.8, 5, warm]] },
  { src: harbour, lamps: [[0.386, 0.163, 4, warm], [0.803, 0.156, 5, warm], [0.139, 0.446, 5, warm], [0.857, 0.487, 5, warm], [0.634, 0.897, 6, warm]] },
];
export const placePics = PLACES.map(p => p.src), warmPlace = zone => PLACES[zone] && pic(PLACES[zone].src);
// Fills the screen, keeping the top of the picture, where the skyline is.
const fit = (im, W, H) => { const k = Math.max(W / im.naturalWidth, H / im.naturalHeight); return [(W - im.naturalWidth * k) / 2, im.naturalWidth * k, im.naturalHeight * k]; };

// Painted once per size and zone, then reused every frame.
export function paintScene(x, W, H, zone) {
  const im = pic(PLACES[zone].src), sky = x.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#0b1828"); sky.addColorStop(1, ["#4a3524", "#27405c", "#1d5058"][zone]); x.fillStyle = sky; x.fillRect(0, 0, W, H); if (!im) return;   // a plain evening sky until the picture is here
  const [X, w, h] = fit(im, W, H); x.imageSmoothingQuality = "high"; x.drawImage(im, X, 0, w, h);
}
export function ambient(x, W, H, zone, t) {
  const { src, lamps } = PLACES[zone], img = pic(src); if (!img) return; const [X, w, h] = fit(img, W, H); x.globalCompositeOperation = "lighter";
  lamps.forEach(([a, b, s, c, blink], i) => { const r = w * s / 100, cx = X + a * w, cy = b * h, g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, `rgba(${c},${0.24 + (blink ? 0.16 * Math.sin(t * 1.6 + i * 2) : 0.06 * Math.sin(t * 5 + i * 2) + 0.05 * Math.sin(t * 8.3 + i))})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); });
  x.globalCompositeOperation = "source-over";
}
