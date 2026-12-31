// How often the computer players win each special order. node tools/specials.mjs [runs] [names...]
import * as R from "../src/rules.js"; import { playRun, PLAYERS } from "../src/bot.js";
const [n = 200, ...names] = process.argv.slice(2), mid = l => l.length ? [...l].sort((a, b) => a - b)[l.length >> 1] : 0;
for (const id of names.length ? names : R.SPECIAL_IDS) { const out = [], lost = Array(R.SPECIALS[id].orders.length).fill(0), shots = [];
  for (const who of ["casual", "careful", "sharp"]) { let won = 0; for (let k = 0; k < n; k++) { const r = playRun("TEST" + k, { ...PLAYERS[who], start: R.specialStart(id) }); if (r.won) won++; else if (who === "sharp") lost[r.state.step]++; if (who === "sharp" && r.won) shots.push(r.state.fires); } out.push(who + " " + Math.round(100 * won / n) + "%"); }
  console.log(id.padEnd(7), out.join(", "), "| sharp loses at order", lost.join(" "), "| shots in a win", mid(shots)); }
