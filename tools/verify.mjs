// Finds made-up leaderboard scores. In the Firebase console choose Export JSON, then run:
// node tools/verify.mjs export.json
// The first boards are checked with the first rules (rules-v1.js). The new ones, under "adventure", are checked with the rules each score was made with: rules-v5.js or today's.
import { readFileSync } from "node:fs"; import * as V1 from "./rules-v1.js"; import * as V5 from "./rules-v5.js"; import * as V2 from "../src/rules.js";
const db = JSON.parse(readFileSync(process.argv[2])), CAP = 1e9; let good = 0; const bad = [];
const check = (R, where, id, e, proof, day) => {
  let why = ""; if (R === V2 && proof?.v === 5) R = V5;
  try {
    const s = proof && R.replay(proof.d, JSON.parse(proof.m), proof.p);
    if (!proof) why = "no moves saved"; else if (proof.v && proof.v !== R.RULES_VERSION) why = `made with version ${proof.v} of the rules, so it can't be checked here`; else if (!s) why = "the moves are not legal"; else if (s.easy) why = "a Relaxed run, which the game never sends"; else if (s.total !== e.s) why = `replay gives ${s.total}`;
    else if (day && proof.d !== R.dailySeed(new Date(day * 864e5).toISOString().slice(0, 10))) why = "not that day's boards"; else if (day && R.dailyStart && proof.p !== R.dailyStart(proof.d)) why = "not that day's lamp powers";
  } catch { why = "the moves can't be read"; }
  why ? bad.push(`${where}/${id}  ${e.n}  ${e.s}: ${why}`) : good++;
};
for (const [at, R, box] of [["", V1, db], ["adventure/", V2, db.adventure || {}]]) {
  for (const [id, e] of Object.entries(box.best || {})) check(R, at + "best", id, e, box.proof?.best?.[id]);
  for (const [d, list] of Object.entries(box.daily || {})) for (const [id, e] of Object.entries(list)) check(R, at + "daily/" + d, id, e, box.proof?.[d]?.[id], Math.floor(e.r / CAP));
}
console.log(`${good} scores replay correctly, ${bad.length} do not.`); bad.forEach(b => console.log("  " + b)); if (bad.length) console.log("Remove those entries in the console. To stop a player for good, add their ID under banned with the value true.");
