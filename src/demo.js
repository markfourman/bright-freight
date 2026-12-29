// Draws the little example on a big card: the train, the piece and a few crates. The rules themselves work out where the light goes, so the picture is always true.
import * as R from "./rules.js"; import * as D from "./draw.js"; import { locoTop } from "./train.js"; import { View } from "./view.js"; import { demoState, sq } from "./examples.js"; export { hasDemo } from "./examples.js";
// w by h: the size of the picture. Gold numbers are multiplier, white ones cargo, as on the board.
// more: what permits add to a polished piece, so the number here is the one on the card.
export function demo(x, id, w, h, signs = true, more = 0) {
  const s = demoState(id), sim = R.simulate(s), S = Math.min(w / 4.75, h / 3.12), X0 = (w - 4.75 * S) / 2 + 0.68 * S, Y0 = (h - 3 * S) / 2, q = { S, opt: { signs }, cell: i => [X0 + (i % R.SIZE + 0.5) * S, Y0 + (Math.floor(i / R.SIZE) - 0.5) * S] }, inside = i => i % R.SIZE < 4 && i >= R.SIZE && i < R.SIZE * 4;
  x.save(); D.rr(x, X0 - S * 0.07, Y0 - S * 0.05, S * 4.14, S * 3.1, S * 0.1); x.fillStyle = D.INK; x.fill(); for (let i = 0; i < 36; i++) if (inside(i)) D.tile(x, ...q.cell(i), S, i % R.SIZE + Math.floor(i / R.SIZE));
  const segs = View.prototype.path.call(q, sim); x.save(); x.beginPath(); x.rect(X0 - S * 0.1, Y0 - S * 0.06, S * 4.2, S * 3.12); x.clip(); x.globalCompositeOperation = "lighter"; for (const [k, a, core] of [[0.32, 0.2], [0.17, 0.5], [0.07, 1, true]]) View.prototype.strokeSegs.call(q, x, segs, null, S * k, a, core); x.restore();
  s.board.cells.forEach((c, i) => { if (c?.crate) D.crate(x, c.crate, c.v, ...q.cell(i), S, { signs }); else if (c?.glass) D.glass(x, c.glass, ...q.cell(i), S, { rot: c.rot, signs, up: !!c.up, pair: c.pair || 0 }); });
  const [a, b] = q.cell(sq(0, 1)); locoTop(x, a - S * 0.54, b, S, 0, 1, true);
  // Only what is special gets a number, so the picture stays easy to read: a crate that pays double, glass that gives more than the usual +1.
  const add = new Map(), pay = new Map(); for (const e of sim.events) { if (e.add) add.set(e.i, (add.get(e.i) || 0) + e.add); if (e.v || e.pay) pay.set(e.i, (pay.get(e.i) || 0) + (e.v || 0) + (e.pay || 0)); }
  const put = (i, n, col, bg) => { const [X, Y] = q.cell(i); x.font = `800 ${S * 0.33}px ${D.FONT}`; const W = x.measureText(n).width + S * 0.18; D.rr(x, X + S * 0.58 - W, Y - S * 0.58, W, S * 0.37, S * 0.11); x.lineWidth = S * 0.09; x.strokeStyle = D.INK; x.stroke(); x.fillStyle = bg; x.fill(); x.fillStyle = col; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(n, X + S * 0.58 - W / 2, Y - S * 0.38); };
  for (const e of sim.events) if (e.mul) put(e.i, "×" + e.mul, "#fff", "#b3261b");
  if (more) for (const [i, n] of add) if (R.nameOf(s.board.cells[i]) === id && n) add.set(i, n + more);
  for (const [i, n] of add) if (n > 1 && !pay.has(i)) put(i, "+" + n, "#221410", "#ffcf4d"); for (const [i, n] of pay) { const c = s.board.cells[i]; if (!c.crate) put(i, "+" + n, "#fff", "#1b6a70"); else if (sim.events.some(e => e.k === "fog" && e.i === i)) put(i, "+" + n, "#fff", "#1b6a70"); else if (n !== c.v) put(i, "×" + n / c.v, "#fff", "#1b6a70"); } x.restore();
}
