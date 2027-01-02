// How hard the last fight on Timetable level 6 is, with the Mainspring after the Director.
// node tools/mainspring.mjs [runs] [the Mainspring's health]
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { cpus } from "node:os";
import { playRun, PLAYERS } from "../src/bot.js";
import * as R from "../src/rules.js";

const seedOf = i => R.seedFrom(R.hash("auto" + i));
const mixed = i => { const r = R.rng("w" + i); return R.startText({ open: R.TRACK.length, engine: R.ENGINE_IDS[i % R.ENGINE_IDS.length], part: R.POWERS[Math.floor(r() * R.POWERS.length)], level: R.LEVELS }); };
if (!isMainThread) parentPort.on("message", ({ who, i }) => { const r = playRun(seedOf(i), { ...PLAYERS[who], start: mixed(i) }), s = r.state; parentPort.postMessage({ won: r.won, reached: s.form === 2, shots: s.form === 2 && r.won ? s.shot : 0 }); });
else {
  const N = +process.argv[2] || 600, crew = Array.from({ length: cpus().length }, () => new Worker(new URL(import.meta.url)));
  const many = who => new Promise((ok, no) => { const out = []; let next = 0, done = 0; for (const w of crew) { const more = () => { if (next < N) { const i = next++; w.once("message", r => { out[i] = r; done++; more(); if (done === N) ok(out); }); w.postMessage({ who, i }); } }; w.removeAllListeners("error"); w.on("error", no); more(); } });
  const pc = (a, b) => (b ? (100 * a / b).toFixed(1) + "%" : "none");
  console.log(`Level 6, ${N} runs for each player, the Director at ${R.KEEPER_END}, the Mainspring at ${R.SPRING}.\n\n| Player | Wins | Reached the Mainspring | Beat it when reached | Shots it took (middle) |\n|---|--:|--:|--:|--:|`);
  for (const who of ["careful", "sharp"]) { const rs = await many(who), won = rs.filter(r => r.won), got = rs.filter(r => r.reached), shots = won.map(r => r.shots).sort((a, b) => a - b); console.log(`| ${who} | ${pc(won.length, N)} | ${pc(got.length, N)} | ${pc(won.length, got.length)} | ${shots[Math.floor(shots.length / 2)] ?? "none"} |`); }
  for (const w of crew) w.terminate();
}
