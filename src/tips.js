// After a lost run: one tip that fits what happened. Works from the saved moves, changes nothing.
import * as R from "./rules.js"; import { bestStep } from "./bot.js";
export function tipFor(run, last = "") {
  const all = []; let s = run.base || R.newRun(run.seed, run.start), shops = 0, scraps = 0, start = s, final = null; const order = q => q.order + "/" + q.bonus + "/" + (q.step ?? "") + "/" + (q.form ?? "");
  let least = 9, chain = 0, match = 0, idle = 0;
  for (const m of run.moves) {
    if (s.phase === "play" && order(s) !== order(start)) { start = s; least = 9; chain = 0; match = 0; idle = 0; }
    if (m[0] === "f") { const q = R.simulate(s); final = s; least = Math.min(least, s.placed); if (s.shot && !q.litCrates.length && s.board.cells.some(c => c?.glass)) idle++; chain = Math.max(chain, q.chain); match += q.events.filter(e => e.match).length; }
    if (m[0] === "x" && s.phase === "shop") scraps++; if (m[0] === "o") shops++;
    s = R.act(s, m); if (!s) return null;
  }
  if (s.phase !== "lost" || !final) return null;
  const need = R.targetOf(final) - final.score, boss = R.bossOf(final), add = (id, ...a) => all.push([id, ...a]);
  const best = bestStep(final), m = best?.score >= need && best.move[0];   // one more move that would have shipped it
  if (m?.[0] === "p") add("piece", m[3] || final.hand[m[1]], Math.floor(m[2] / R.SIZE) + 1, m[2] % R.SIZE + 1); if (m?.[0] === "t") add("turn", final.board.cells[m[1]].glass, Math.floor(m[1] / R.SIZE) + 1, m[1] % R.SIZE + 1);
  for (const p of ["twin", "key"]) if (R.canUse(final, p)) add(p);
  if (idle) add("ships"); if (least < 2) add("place", R.placeMax(final)); if (boss) add(boss); else if (final.area === "quarry" || final.area === "tunnel") add(final.area); if (final.swaps) add("swap"); if (final.coins >= 6) add("coins", final.coins);
  if (chain <= 6) add("chain", chain); if (!match) add("colour"); if (final.special) { const fine = all.filter(q => !["coins", "ships", "colour"].includes(q[0])); return fine.find((q, i) => q[0] === "piece" || q[0] === "turn" || q[0] !== last || i === fine.length - 1) || null; } if (shops >= 2 && !scraps) add("scrap");
  if (!all.length) add("scrap");
  return all.find((q, i) => q[0] === "piece" || q[0] === "turn" || q[0] !== last || i === all.length - 1);   // not the same advice twice running
}
