// Finds made-up leaderboard scores. In the Firebase console choose Export JSON, then run:
// node tools/verify.mjs export.json
import { readFileSync } from "node:fs"; import { replay, dailySeed } from "../src/rules.js";
const db = JSON.parse(readFileSync(process.argv[2])), CAP = 1e9; let good = 0; const bad = [];
const check = (where, id, e, proof, day) => { let why = ""; try { const s = proof && replay(proof.d, JSON.parse(proof.m)); if (!proof) why = "no moves saved"; else if (!s) why = "the moves are not legal"; else if (s.total !== e.s) why = `replay gives ${s.total}`; else if (day && proof.d !== dailySeed(new Date(day * 864e5).toISOString().slice(0, 10))) why = "not that day's boards"; } catch { why = "the moves can't be read"; } why ? bad.push(`${where}/${id}  ${e.n}  ${e.s}: ${why}`) : good++; };
for (const [id, e] of Object.entries(db.best || {})) check("best", id, e, db.proof?.best?.[id]);
for (const [d, list] of Object.entries(db.daily || {})) for (const [id, e] of Object.entries(list)) check("daily/" + d, id, e, db.proof?.[d]?.[id], Math.floor(e.r / CAP));
console.log(`${good} scores replay correctly, ${bad.length} do not.`); bad.forEach(b => console.log("  " + b)); if (bad.length) console.log("Remove those entries in the console. To stop a player for good, add their ID under banned with the value true.");
