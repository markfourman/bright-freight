// Plays thousands of runs and reports how hard each order is and which buys are too strong or too weak.
// node tools/autoplay.mjs [runs per player]
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { cpus } from "node:os";
import { writeFileSync } from "node:fs";
import { playRun } from "../src/bot.js";
import { seedFrom, hash, TARGETS, PERMIT_IDS, GLASS_IDS } from "../src/rules.js";

const PLAYERS = { newcomer: { skill: 0.03 }, casual: { skill: 0.12 }, careful: { skill: 0.5 }, sharp: { skill: 1 },
  "careful, shops well": { skill: 0.5, shop: { wrap: 9, mystery: 8, customs: 7, fragile: 6, jit: 6, overtime: 5, split: 3, light: 2, prism: 4, splitter: 3, back: 3, express: 2, cross: 1, double: 1 } } };
if (!isMainThread) {
  const { name, from, to } = workerData, out = [];
  for (let i = from; i < to; i++) {
    const r = playRun(seedFrom(hash("auto" + i)), PLAYERS[name]);
    out.push({ won: r.won, orders: r.log.orders, permits: [...r.log.permits], glass: Object.keys(r.log.glass), order: r.state.order, best: r.state.best });
  }
  parentPort.postMessage(out);
} else {
  const N = +process.argv[2] || 1000, P = cpus().length, lines = [];
  const say = s => { console.log(s); lines.push(s); };
  const pc = x => (100 * x).toFixed(0) + "%", q = (a, p) => { a = a.slice().sort((x, y) => x - y); return a[Math.floor(p * (a.length - 1))] ?? 0; };
  const all = {};
  for (const name of Object.keys(PLAYERS)) {
    const parts = await Promise.all(Array.from({ length: P }, (_, k) => new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { name, from: Math.floor(N * k / P), to: Math.floor(N * (k + 1) / P) } }); w.on("message", ok); w.on("error", no); })));
    all[name] = parts.flat();
  }
  say(`Runs per player: ${N}. Targets: ${TARGETS.join(", ")}\n`);
  say("| Player | Share of moves noticed | Beats order 1 | Beats zone 1 | Beats zone 2 | Wins the run |\n|---|--:|--:|--:|--:|--:|");
  for (const [n, rs] of Object.entries(all)) { const past = o => rs.filter(r => r.order > o || r.won).length / rs.length; say(`| ${n} | ${pc(PLAYERS[n].skill)} | ${pc(past(0))} | ${pc(past(2))} | ${pc(past(5))} | ${pc(rs.filter(r => r.won).length / rs.length)} |`); }
  say("\nHow often each order is beaten by those who reach it, and the middle score there:\n");
  say("| Order | Target | " + Object.keys(all).join(" | ") + " |\n|---|--:|" + Object.keys(all).map(() => "--:").join("|") + "|");
  TARGETS.forEach((t, o) => say(`| ${o + 1} | ${t} | ` + Object.values(all).map(rs => { const got = rs.filter(r => r.orders[o]); return got.length ? `${pc(got.filter(r => r.orders[o].score >= t).length / got.length)} (${q(got.map(r => r.orders[o].score), 0.5)})` : "none"; }).join(" | ") + " |"));
  // Fair comparison: only runs that got past order 5, so buying early is not mistaken for winning.
  const rs = [...all.careful, ...all.sharp].filter(r => r.order >= 5 || r.won), base = rs.filter(r => r.won).length / rs.length;
  say(`\nWin rate among runs that reached order 6, with and without each buy (random shopping, careful and sharp players, average ${pc(base)}):\n`);
  say("| Buy | Runs with it | Wins with | Wins without | Difference |\n|---|--:|--:|--:|--:|");
  const row = (id, key) => { const w = rs.filter(r => r[key].includes(id)), o = rs.filter(r => !r[key].includes(id)), a = w.filter(r => r.won).length / (w.length || 1), b = o.filter(r => r.won).length / (o.length || 1); return { id, n: w.length, a, b, d: a - b }; };
  for (const key of ["permits", "glass"]) for (const x of (key === "permits" ? PERMIT_IDS : GLASS_IDS).map(i => row(i, key)).sort((a, b) => b.d - a.d)) say(`| ${key === "permits" ? "Permit" : "Glass"}: ${x.id} | ${x.n} | ${pc(x.a)} | ${pc(x.b)} | ${x.d >= 0 ? "+" : ""}${(100 * x.d).toFixed(0)} |`);
  if (process.argv[3]) writeFileSync(process.argv[3], "# Balance report\n\nMade by `npm run autoplay`. The auto-player picks the best single step it notices, shops at random, and never plans ahead for the next shot. These are computer players, not people, so treat them as a starting point.\n\n" + lines.join("\n") + "\n");
}
