// The nine areas behind the board: painted pictures, with lamp light that moves.
import { pic } from "./pics.js";
import warehouse from "./art/places/warehouse.webp"; import yard from "./art/places/yard.webp"; import harbour from "./art/places/harbour.webp"; import forge from "./art/places/forge.webp"; import pass from "./art/places/pass.webp"; import tower from "./art/places/tower.webp"; import quarry from "./art/places/quarry.webp"; import tunnel from "./art/places/tunnel.webp"; import timber from "./art/places/timber.webp";
import endless from "./art/v3/area-endless.webp";
const TAU = Math.PI * 2, warm = "255,205,110";
// By area. lamps: x and y as shares of the picture, size, colour, and whether it blinks like a signal instead of flickering. sky: the plain colour under the picture. moss: what grows on the paving's edge.
const PLACES = {
  warehouse: { sky: "#4a3524", moss: "#4f7d4c", src: warehouse, lamps: [[0.501, 0.2, 12, warm]] },
  yard: { sky: "#27405c", moss: "#4b6a55", src: yard, lamps: [[0.124, 0.242, 5, "255,214,140"], [0.054, 0.227, 3, "255,70,60", 1], [0.904, 0.221, 3, "255,190,80", 1], [0.614, 0.185, 3, "255,80,70", 1], [0.932, 0.8, 5, warm]] },
  harbour: { sky: "#1d5058", moss: "#46795f", src: harbour, lamps: [[0.386, 0.163, 4, warm], [0.803, 0.156, 5, warm], [0.139, 0.446, 5, warm], [0.857, 0.487, 5, warm], [0.634, 0.897, 6, warm]] },
  forge: { sky: "#4a2214", moss: "#7a4a2a", src: forge, lamps: [[0.3, 0.145, 5, "255,170,70"], [0.665, 0.303, 7, "255,150,50"], [0.56, 0.27, 6, "255,130,40"], [0.09, 0.365, 9, "255,140,40"], [0.93, 0.35, 8, "255,140,40"], [0.36, 0.77, 16, "255,110,30"], [0.68, 0.845, 14, "255,110,30"], [0.55, 0.96, 18, "255,110,30"]] },
  pass: { sky: "#1c4058", moss: "#cfe6f2", src: pass, lamps: [[0.36, 0.07, 26, "70,240,200", 1], [0.62, 0.06, 26, "90,200,255", 1], [0.905, 0.205, 3, "255,80,70", 1]] },
  quarry: { sky: "#4a3a2a", moss: "#8a7a52", src: quarry, lamps: [[0.227, 0.182, 6, "255,190,90"], [0.473, 0.182, 6, "255,190,90"], [0.725, 0.213, 6, "255,190,90"]] },
  timber: { sky: "#33402a", moss: "#5c7a3c", src: timber, lamps: [[0.27, 0.07, 26, "255,226,150", 1], [0.62, 0.385, 5, "255,190,90"]] },
  tunnel: { sky: "#1c1628", moss: "#3e5a55", src: tunnel, lamps: [[0.5, 0.215, 13, "120,255,190", 1], [0.072, 0.162, 10, "255,180,90"], [0.928, 0.162, 10, "255,180,90"], [0.254, 0.187, 6, "255,180,90"], [0.746, 0.187, 6, "255,180,90"], [0.328, 0.198, 4, "255,180,90"], [0.672, 0.198, 4, "255,180,90"], [0.93, 0.8, 5, "255,205,110"]] },
  tower: { sky: "#3a2f22", moss: "#6b5a3a", src: tower, lamps: [[0.315, 0.955, 8, warm], [0.5, 0.295, 24, "255,236,180", 1]] },
  endless: { sky: "#0a1030", moss: "#3c4a74", src: endless, lamps: [[0.09, 0.305, 4, warm], [0.28, 0.27, 3, warm], [0.45, 0.24, 3, warm], [0.6, 0.225, 2, warm], [0.125, 0.55, 5, warm], [0.55, 0.675, 7, warm], [0.86, 0.765, 8, warm], [0.2, 0.09, 16, "190,205,255", 1]] },   // the endless ride, past the Clock Tower
};
export const placeSrc = area => PLACES[area].src;
export const placePics = Object.values(PLACES).map(p => p.src), warmPlace = area => PLACES[area] && pic(PLACES[area].src), mossOf = area => PLACES[area].moss;
// Fills the screen, keeping the top of the picture, where the skyline is.
const fit = (im, W, H) => { const k = Math.max(W / im.naturalWidth, H / im.naturalHeight); return [(W - im.naturalWidth * k) / 2, im.naturalWidth * k, im.naturalHeight * k]; };

// Painted once per size and area, then reused every frame.
export function paintScene(x, W, H, area) {
  const im = pic(PLACES[area].src), sky = x.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#0b1828"); sky.addColorStop(1, PLACES[area].sky); x.fillStyle = sky; x.fillRect(0, 0, W, H); if (!im) return;   // a plain evening sky until the picture is here
  const [X, w, h] = fit(im, W, H); x.imageSmoothingQuality = "high"; x.drawImage(im, X, 0, w, h);
}
export function ambient(x, W, H, area, t) {
  const { src, lamps } = PLACES[area], img = pic(src); if (!img) return; const [X, w, h] = fit(img, W, H); x.globalCompositeOperation = "lighter";
  lamps.forEach(([a, b, s, c, blink], i) => { const r = w * s / 100, cx = X + a * w, cy = b * h, g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, `rgba(${c},${0.24 + (blink ? 0.16 * Math.sin(t * 1.6 + i * 2) : 0.06 * Math.sin(t * 5 + i * 2) + 0.05 * Math.sin(t * 8.3 + i))})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); });
  x.globalCompositeOperation = "source-over";
}
