// The story's pictures, with the point each one pans from and to (shares of its width, for tall screens), and its height on wide ones.
import open1 from "./art/scenes/open1.webp"; import open2 from "./art/scenes/open2.webp"; import open3 from "./art/scenes/open3.webp"; import open4 from "./art/scenes/open4.webp"; import open5 from "./art/scenes/open5.webp"; import open6 from "./art/scenes/open6.webp"; import ending from "./art/scenes/ending.webp"; import station from "./art/scenes/station.webp";
export const OPENING = [[open1, "open1", 14, 78], [open2, "open2", 74, 88], [open3, "open3", 8, 62], [open4, "open4", 14, 74], [open5, "open5", 36, 88], [open6, "open6", 34, 60]], ENDING = [[ending, "end1", 22, 97, 96], [station, "end2", 20, 80, 40]];
export const storyPics = [...new Set([...OPENING, ...ENDING].map(s => s[0]))];
// The Director's clock, shaking and cracking until the Mainspring's spring bursts out of it. k runs from 0 to 1.
export function clockBreaks(x, size, k, still) {
  const R = size * 0.36, u = R / 100, INK = "#241610", TAU = Math.PI * 2, shake = still ? 0 : k * k * 9 * u; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, size, size); x.translate(size / 2 + Math.sin(k * 97) * shake, size / 2 + Math.cos(k * 83) * shake); x.lineCap = "round"; x.lineJoin = "round";
  const disc = (r, fill, w) => { x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fillStyle = fill; x.fill(); if (w) { x.lineWidth = w * u; x.strokeStyle = INK; x.stroke(); } };
  disc(116 * u, "#b9812f", 7); disc(101 * u, "#e9b95a", 4); disc(90 * u, "#f8ecd0", 5);
  x.strokeStyle = INK; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; x.lineWidth = (i % 3 ? 4 : 9) * u; x.beginPath(); x.moveTo(Math.cos(a) * (i % 3 ? 74 : 68) * u, Math.sin(a) * (i % 3 ? 74 : 68) * u); x.lineTo(Math.cos(a) * 81 * u, Math.sin(a) * 81 * u); x.stroke(); }
  for (const [len, w, turn] of [[48, 11, 3], [70, 7, 12]]) { const a = -TAU / 4 + (turn === 3 ? -TAU / 12 : 0) + k * k * turn * TAU; x.lineWidth = w * u; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * len * u, Math.sin(a) * len * u); x.stroke(); }
  const grow = Math.min(1, k * 1.35);
  for (let i = 0; i < 7; i++) { let a = i / 7 * TAU + 0.5, r = 6; x.beginPath(); x.moveTo(0, 0); for (let n = 1; n <= 6 && n / 6 <= grow + 0.01; n++) { r += 19; a += Math.sin(i * 5 + n * 2.7) * 0.2; x.lineTo(Math.cos(a) * r * u, Math.sin(a) * r * u); } for (const [w, c] of [[7, INK], [2.4, "#fff3c4"]]) { x.lineWidth = w * u; x.strokeStyle = c; x.stroke(); } }
  const out = still ? 0.6 : Math.max(0, (k - 0.55) / 0.45);
  if (out) { disc((14 + 40 * out) * u, "#2a1a14", 5); x.beginPath(); for (let a = 0; a <= TAU * 3.5; a += 0.2) { const r = (4 + a * 3.4 * (0.35 + out)) * u, q = a + k * 14, px = Math.cos(q) * r, py = Math.sin(q) * r; a ? x.lineTo(px, py) : x.moveTo(px, py); } for (const [w, c] of [[15, INK], [9, "#f0b63e"], [3, "#ffe9a6"]]) { x.lineWidth = w * u; x.strokeStyle = c; x.stroke(); } }
  else disc(8 * u, "#d9a23c", 4);
}
import lampRoom from "./art/v3/ending-lamp-room.webp"; import lineWakes from "./art/v3/ending-line-wakes.webp"; export const finalePics = [lampRoom, lineWakes]; export { lampRoom, lineWakes };
