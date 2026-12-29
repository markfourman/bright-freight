// Finds made-up leaderboard scores. In the Firebase console choose Export JSON, then run:
// node tools/verify.mjs export.json
// Each version of the rules has its own boards. This checks the ones made with today's rules; for older ones, check out the commit that had them.
import { readFileSync } from "node:fs"; import * as R from "../src/rules.js";
const db = JSON.parse(readFileSync(process.argv[2])), CAP = 1e9, HERE = "v" + R.RULES_VERSION; let good = 0; const bad = [];
// kind: "best", "daily", "shot" (one shot of any run) or "far" (the endless ride).
const check = (kind, where, id, e, proof, day) => {
  let why = "";
  try {
    const s = proof?.m && R.replay(proof.d, JSON.parse(proof.m), proof.p);
    if (!proof) why = "no moves saved"; else if (!proof.m) why = "too long to send its moves, so it can't be checked here"; else if (!s) why = "the moves are not legal"; else if (s.easy) why = "a Relaxed run, which the game never sends"; else if (!!s.endless !== (kind === "far") && kind !== "shot") why = "a ride from another board"; else if (kind === "shot" ? s.last?.score !== e.s : s.total !== e.s) why = `replay gives ${kind === "shot" ? s.last?.score : s.total}`; else if (kind === "far" && s.order + (s.phase === "lost" || s.phase === "play" ? 0 : 1) !== e.o) why = "another number of orders"; else if (e.l !== undefined && s.level !== e.l) why = `the climb level is ${s.level}`;
    else if (kind === "daily" && proof.d !== R.dailySeed(new Date(day * 864e5).toISOString().slice(0, 10))) why = "not that day's boards"; else if (kind === "daily" && proof.p !== R.dailyStart(proof.d)) why = "not that day's lamp powers";
  } catch { why = "the moves can't be read"; }
  why ? bad.push(`boards/${HERE}/${where}/${id}  ${e.n}  ${e.s}: ${why}`) : good++;
};
const box = db.boards?.[HERE] || {}, rest = Object.keys(db.boards || {}).filter(v => v !== HERE);
for (const [id, e] of Object.entries(box.best || {})) check("best", "best", id, e, box.proof?.best?.[id]);
for (const [id, e] of Object.entries(box.far || {})) check("far", "far", id, e, box.proof?.far?.[id]);
for (const [d, list] of Object.entries(box.shot || {})) for (const [id, e] of Object.entries(list || {})) check("shot", "shot/" + d, id, e, box.proof?.["shot" + d]?.[id]);
for (const [d, list] of Object.entries(box.daily || {})) for (const [id, e] of Object.entries(list || {})) check("daily", "daily/" + d, id, e, box.proof?.[d]?.[id], Math.floor(e.r / CAP));
if (rest.length) console.log("Not checked, made with other rules: " + rest.join(", "));
console.log(`${good} scores replay correctly, ${bad.length} do not.`); bad.forEach(b => console.log("  " + b)); if (bad.length) console.log("Remove those entries in the console. To stop a player for good, add their ID under banned with the value true.");
