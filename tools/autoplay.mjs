// Plays thousands of runs and reports how hard each order, area, boss and pair of lamp powers is, and which buys are too strong or too weak.
// node tools/autoplay.mjs [runs per player] [file to write] [runs per pair of powers]
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { cpus } from "node:os";
import { writeFileSync } from "node:fs";
import { playRun } from "../src/bot.js";
import * as R from "../src/rules.js";

const shops = { wrap: 9, mystery: 8, customs: 7, fragile: 6, jit: 6, overtime: 5, split: 3, light: 2, prism: 4, splitter: 3, back: 3, express: 2, cross: 1, double: 1 };
const PLAYERS = { newcomer: { skill: 0.03 }, beginner: { skill: 0.06 }, casual: { skill: 0.12 }, careful: { skill: 0.5 }, sharp: { skill: 1 }, "careful, shops well": { skill: 0.5, shop: shops } };
if (!isMainThread) {
  const { opts, from, to, life } = workerData, out = [];
  // A life: one player's runs one after another, keeping the lamp powers won, until the Director is beaten.
  if (life) for (let i = from; i < to; i++) { let own = [], area = 0, n = 0, won = 0, last = []; for (; n < life && !won; n++) { const r = playRun(R.seedFrom(R.hash(`life${i}/${n}`)), { ...opts, start: R.startText({ own, powers: own.slice(-R.CARRY) }) }); if (!area && r.state.order > 2) area = n + 1; own = r.state.own; last = own.length; if (r.won && r.state.order === R.LAST) won = n + 1; } out.push({ area, won, own: last }); }
  else   for (let i = from; i < to; i++) { const r = playRun(R.seedFrom(R.hash("auto" + i)), opts); out.push({ won: r.won, orders: r.log.orders, permits: [...r.log.permits], glass: Object.keys(r.log.glass), order: r.state.order, own: r.state.own.length }); }
  parentPort.postMessage(out);
} else {
  const N = +process.argv[2] || 1000, M = +process.argv[4] || N, P = cpus().length, lines = [];
  const say = s => { console.log(s); lines.push(s); }, pc = x => (Number.isFinite(x) ? (100 * x).toFixed(0) + "%" : "none"), q = (a, p) => { a = a.slice().sort((x, y) => x - y); return a[Math.floor(p * (a.length - 1))] ?? 0; };
  const many = async (opts, n, life = 0) => (await Promise.all(Array.from({ length: P }, (_, k) => new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { opts, life, from: Math.floor(n * k / P), to: Math.floor(n * (k + 1) / P) } }); w.on("message", ok); w.on("error", no); })))).flat();
  const past = (rs, o) => rs.filter(r => r.order > o || r.won).length / rs.length, wins = rs => rs.filter(r => r.won).length / rs.length;
  say(`Targets: ${R.TARGETS.join(", ")}`);
  const all = {}; for (const [title, start, n] of [["A new player, with no lamp powers (the run ends at the third boss unless the Twin Headlight is won on the way)", "", N], ["Every area open, no powers taken along (10 orders)", "*:", N]]) {
    const set = {}; for (const name of Object.keys(PLAYERS)) set[name] = await many({ ...PLAYERS[name], start }, n); all[start] = set;
    say(`\n## ${title}\n\n${n} runs each.\n\n| Player | Share of moves noticed | Beats order 1 | Beats the first area | Beats the second area | Wins the run |\n|---|--:|--:|--:|--:|--:|`);
    for (const [k, rs] of Object.entries(set)) say(`| ${k} | ${pc(PLAYERS[k].skill)} | ${pc(past(rs, 0))} | ${pc(past(rs, 2))} | ${pc(past(rs, 5))} | ${pc(wins(rs))} |`);
    say("\nHow often each order is beaten by those who reach it, and the middle score there:\n\n| Order | Target | " + Object.keys(set).join(" | ") + " |\n|---|--:|" + Object.keys(set).map(() => "--:").join("|") + "|");
    R.TARGETS.forEach((t, o) => say(`| ${o + 1} | ${t} | ` + Object.values(set).map(rs => { const got = rs.flatMap(r => r.orders.filter(x => x.order === o && !x.bonus)); return got.length ? `${pc(got.filter(x => x.won).length / got.length)} (${q(got.map(x => x.score), 0.5)})` : "none"; }).join(" | ") + " |"));
  }
  const L = Math.max(100, Math.round(N / 5)), LIFE = 30, inn = (rs, k, n) => pc(rs.filter(r => r[k] && r[k] <= n).length / rs.length);
  say(`\n## A player's first runs\n\n${L} made-up players each, starting with nothing and keeping the lamp powers they win, up to ${LIFE} runs.\n\n| Player | First area beaten in the first run | Within 3 runs | Within 5 runs | Director beaten within 10 runs | Within 20 runs | Within ${LIFE} runs |\n|---|--:|--:|--:|--:|--:|--:|`);
  for (const k of Object.keys(PLAYERS)) { const rs = await many(PLAYERS[k], L, LIFE); say(`| ${k} | ${inn(rs, "area", 1)} | ${inn(rs, "area", 3)} | ${inn(rs, "area", 5)} | ${inn(rs, "won", 10)} | ${inn(rs, "won", 20)} | ${inn(rs, "won", LIFE)} |`); }
  const fought = [...all["*:"].careful, ...all["*:"].sharp].flatMap(r => r.orders), rate = f => { const g = fought.filter(f); return `${g.length} | ${pc(g.filter(x => x.won).length / g.length)}`; };
  say("\n## Areas and bosses\n\nCareful and sharp players, every area open. Orders 4 to 9 get harder by number, so compare areas on the same leg.\n\n| Area | Ordinary orders played | Beaten |\n|---|--:|--:|"); for (const a of R.AREA_IDS.slice(0, 5)) say(`| ${a} | ${rate(x => x.area === a && !x.boss)} |`);
  say("\n| Boss | Fights | Beaten |\n|---|--:|--:|"); for (const b of R.BOSSES) say(`| ${b} | ${rate(x => x.boss === b)} |`);
  if (R.CARRY) {
    say(`\n## Lamp powers\n\nCareful players, every area open, ${M} runs for each row. "Wins" is the whole run, with the Director.\n\n| Powers taken | Beats the first area | Beats the second area | Wins the run | Middle order reached |\n|---|--:|--:|--:|--:|`);
    const sets = [[], ...R.POWERS.map(a => [a]), ...R.POWERS.flatMap((a, i) => R.POWERS.slice(i + 1).map(b => [a, b]))], rows = []; for (const p of sets) { const rs = await many({ skill: 0.5, start: R.startText({ fair: 1, powers: p }) }, M); rows.push({ n: p.length, t: `| ${p.join(" + ") || "none"} | ${pc(past(rs, 2))} | ${pc(past(rs, 5))} | ${pc(wins(rs))} | ${q(rs.map(r => r.order + 1), 0.5)} |`, w: wins(rs) }); }
    for (const r of rows.sort((a, b) => a.n - b.n || b.w - a.w)) say(r.t);
  }
  // Fair comparison: only runs that got past order 5, so buying early is not mistaken for winning.
  const rs = [...all["*:"].careful, ...all["*:"].sharp].filter(r => r.order >= 5 || r.won), base = wins(rs);
  say(`\n## Shop\n\nWin rate among runs that reached order 6, with and without each buy (random shopping, careful and sharp players, average ${pc(base)}):\n\n| Buy | Runs with it | Wins with | Wins without | Difference |\n|---|--:|--:|--:|--:|`);
  const row = (id, key) => { const w = rs.filter(r => r[key].includes(id)), o = rs.filter(r => !r[key].includes(id)), a = w.filter(r => r.won).length / (w.length || 1), b = o.filter(r => r.won).length / (o.length || 1); return { id, n: w.length, a, b, d: a - b }; };
  for (const key of ["permits", "glass"]) for (const x of (key === "permits" ? R.PERMIT_IDS : R.GLASS_IDS).map(i => row(i, key)).sort((a, b) => b.d - a.d)) say(`| ${key === "permits" ? "Permit" : "Glass"}: ${x.id} | ${x.n} | ${pc(x.a)} | ${pc(x.b)} | ${x.d >= 0 ? "+" : ""}${(100 * x.d).toFixed(0)} |`);
  if (process.argv[3]) writeFileSync(process.argv[3], "# Balance report\n\nMade by `npm run autoplay`. The auto-player picks the best single step it notices, shops at random, and never plans ahead for the next shot. These are computer players, not people, so treat them as a starting point.\n\n" + lines.join("\n") + "\n");
}
