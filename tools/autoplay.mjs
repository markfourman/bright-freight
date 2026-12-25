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
  const { opts, from, to, life } = workerData, out = [], PAIRS = ["rk", "ft", "kf", "ht", "rf"];
  // A life: one player's runs one after another, keeping the lamp powers won, until the Director is beaten.
  if (life) for (let i = from; i < to; i++) { let own = [], area = 0, n = 0, won = 0, last = []; for (; n < life && !won; n++) { const r = playRun(R.seedFrom(R.hash(`life${i}/${n}`)), { ...opts, start: R.startText({ own, powers: own.slice(-R.CARRY), easy: opts.easy }) }); if (!area && r.state.order > 2) area = n + 1; own = r.state.own; last = own.length; if (r.won && r.state.order === R.LAST) won = n + 1; } out.push({ area, won, own: last }); }
  // Crowding: how many squares on the light's path can take glass when the third shot of an order begins.
  else if (opts.crowd) for (let i = from; i < to; i++) { const seed = R.seedFrom(R.hash("auto" + i)); let s = R.newRun(seed), done = ""; for (const m of playRun(seed, { skill: 0.12 }).moves) { const id = s.order + "/" + s.bonus; if (s.phase === "play" && s.shot === 2 && !s.bonus && done !== id) { done = id; const on = [...new Set(R.simulate(s).events.map(e => e.i))].filter(c => R.canPlace(s, c)); out.push({ o: s.order, free: on.filter(c => !s.board.cells[c]).length, use: on.length }); } s = R.act(s, m); } }
  // Building once: a casual player's own runs, but at each order the board after the first shot is also fired at again without touching the glass.
  else if (opts.idle) for (let i = from; i < to; i++) { const seed = R.seedFrom(R.hash("auto" + i)), start = opts.easy ? R.startText({ own: R.POWERS, powers: [], easy: 1 }) : "*:", r = playRun(seed, { skill: 0.12, start }); let s = R.newRun(seed, start); for (const m of r.moves) { s = R.act(s, m); if (m[0] !== "f" || s.bonus) continue; if (s.fires && !out.some(x => x.i === i && x.o === s.order)) { let q = s; while (q.phase === "play") q = R.act(q, ["f"]); out.push({ i, o: s.order, once: q.phase !== "lost", all: r.log.orders.find(x => x.order === s.order && !x.bonus)?.won }); } } }
  else for (let i = from; i < to; i++) { const r = playRun(R.seedFrom(R.hash("auto" + i)), opts.pairs ? { ...opts, start: "*:" + PAIRS[i % 5].split("").sort((a, b) => "rkfht".indexOf(a) - "rkfht".indexOf(b)).join("") } : opts); out.push({ won: r.won, orders: r.log.orders, permits: [...r.log.permits], glass: Object.keys(r.log.glass), order: r.state.order, own: r.state.own.length }); }
  parentPort.postMessage(out);
} else {
  const N = +process.argv[2] || 1000, M = +process.argv[4] || N, P = cpus().length, lines = [];
  const say = s => { console.log(s); lines.push(s); }, pc = x => (Number.isFinite(x) ? (100 * x).toFixed(0) + "%" : "none"), q = (a, p) => { a = a.slice().sort((x, y) => x - y); return a[Math.floor(p * (a.length - 1))] ?? 0; };
  const many = async (opts, n, life = 0) => (await Promise.all(Array.from({ length: P }, (_, k) => new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { opts, life, from: Math.floor(n * k / P), to: Math.floor(n * (k + 1) / P) } }); w.on("message", ok); w.on("error", no); })))).flat();
  const past = (rs, o) => rs.filter(r => r.order > o || r.won).length / rs.length, wins = rs => rs.filter(r => r.won).length / rs.length;
  say(`Normal targets: ${R.TARGETS.join(", ")}\n\nRelaxed targets: ${R.EASY.join(", ")}`);
  const all = {}; for (const [title, start, n] of [["A new player, with no lamp powers (the run ends at the third boss unless the Twin Headlight is won on the way)", "", N], ["Every area open, no powers taken along (10 orders)", "*:", N]]) {
    const set = {}; for (const name of Object.keys(PLAYERS)) set[name] = await many({ ...PLAYERS[name], start }, n); all[start] = set;
    say(`\n## ${title}\n\n${n} runs each.\n\n| Player | Share of moves noticed | Beats order 1 | Beats the first area | Beats the second area | Wins the run |\n|---|--:|--:|--:|--:|--:|`);
    for (const [k, rs] of Object.entries(set)) say(`| ${k} | ${pc(PLAYERS[k].skill)} | ${pc(past(rs, 0))} | ${pc(past(rs, 2))} | ${pc(past(rs, 5))} | ${pc(wins(rs))} |`);
    say("\nHow often each order is beaten by those who reach it, and the middle score there:\n\n| Order | Target | " + Object.keys(set).join(" | ") + " |\n|---|--:|" + Object.keys(set).map(() => "--:").join("|") + "|");
    R.TARGETS.forEach((t, o) => say(`| ${o + 1} | ${t} | ` + Object.values(set).map(rs => { const got = rs.flatMap(r => r.orders.filter(x => x.order === o && !x.bonus)); return got.length ? `${pc(got.filter(x => x.won).length / got.length)} (${q(got.map(x => x.score), 0.5)})` : "none"; }).join(" | ") + " |"));
  }
  const L = Math.max(100, Math.round(N / 5)), LIFE = 30, inn = (rs, k, n) => pc(rs.filter(r => r[k] && r[k] <= n).length / rs.length);
  for (const easy of [1, 0]) {
  say(`\n## A player's first runs: ${easy ? "Relaxed" : "Normal"}\n\n${L} made-up players each, starting with nothing and keeping the lamp powers they win, up to ${LIFE} runs.\n\n| Player | First area beaten in the first run | Within 3 runs | Within 5 runs | Director beaten within 10 runs | Within 20 runs | Within ${LIFE} runs |\n|---|--:|--:|--:|--:|--:|--:|`);
  for (const k of Object.keys(PLAYERS)) { const rs = await many({ ...PLAYERS[k], easy }, L, LIFE); say(`| ${k} | ${inn(rs, "area", 1)} | ${inn(rs, "area", 3)} | ${inn(rs, "area", 5)} | ${inn(rs, "won", 10)} | ${inn(rs, "won", 20)} | ${inn(rs, "won", LIFE)} |`); }
  }
  const fought = [...all["*:"].careful, ...all["*:"].sharp].flatMap(r => r.orders), rate = f => { const g = fought.filter(f); return `${g.length} | ${pc(g.filter(x => x.won).length / g.length)}`; };
  say("\n## Areas and bosses\n\nCareful and sharp players, every area open. Orders 4 to 9 get harder by number, so compare areas on the same leg.\n\n| Area | Ordinary orders played | Beaten |\n|---|--:|--:|"); for (const a of R.AREA_IDS.slice(0, 5)) say(`| ${a} | ${rate(x => x.area === a && !x.boss)} |`);
  say("\n| Boss | Fights | Beaten |\n|---|--:|--:|"); for (const b of R.BOSSES) say(`| ${b} | ${rate(x => x.boss === b)} |`);
  if (R.CARRY) {
    say(`\n## Lamp powers\n\nCareful players, every area open, ${M} runs for each row. "Wins" is the whole run, with the Director.\n\n| Powers taken | Beats the first area | Beats the second area | Wins the run | Middle order reached |\n|---|--:|--:|--:|--:|`);
    const sets = [[], ...R.POWERS.map(a => [a]), ...R.POWERS.flatMap((a, i) => R.POWERS.slice(i + 1).map(b => [a, b]))], rows = []; for (const p of sets) { const rs = await many({ skill: 0.5, start: R.startText({ fair: 1, powers: p }) }, M); rows.push({ n: p.length, t: `| ${p.join(" + ") || "none"} | ${pc(past(rs, 2))} | ${pc(past(rs, 5))} | ${pc(wins(rs))} | ${q(rs.map(r => r.order + 1), 0.5)} |`, w: wins(rs) }); }
    for (const r of rows.sort((a, b) => a.n - b.n || b.w - a.w)) say(r.t);
  }
  const third = await many({ crowd: 1 }, 3 * N); say("\n## Crowding\n\nCasual players, no lamp powers. How often, when the third shot of an order begins, the light’s path has one square or none where glass can go.\n\n| Order | Third shots | Counting empty squares only | Counting old glass that can be replaced |\n|---|--:|--:|--:|"); for (let o = 0; o < 9; o++) { const g = third.filter(x => x.o === o); say(`| ${o + 1} | ${g.length} | ${pc(g.filter(x => x.free < 2).length / g.length)} | ${pc(g.filter(x => x.use < 2).length / g.length)} |`); }
  say(`\n## Building once, then only firing\n\nCasual players, every area open, no lamp powers. The same boards are finished in two ways: building before every shot, or building before the first shot and then only firing. Lit crates ship out after each shot and new ones arrive elsewhere, so glass that is never moved soon lights nothing.\n\n| Order | Normal: keeps building | Normal: builds once | Relaxed: keeps building | Relaxed: builds once |\n|---|--:|--:|--:|--:|`);
  const idle = [await many({ idle: 1 }, N), await many({ idle: 1, easy: 1 }, N)]; for (let o = 0; o < R.ORDERS; o++) say(`| ${o + 1} | ` + idle.map(rs => { const g = rs.filter(x => x.o === o); return ["all", "once"].map(k => pc(g.filter(x => x[k]).length / g.length)).join(" | "); }).join(" | ") + " |");
  // Like for like: the same run is played twice, with the same boards. After order 3 one gets the permit or glass, the other its price in coins.
  say(`\n## Shop: is it worth the price?\n\nEach of ${2 * M} runs (careful player, two lamp powers, every area open) is played twice on the same boards. After order 3, one copy is given the item and the other its price in coins. Only runs that got that far are counted, so strong runs that can afford more no longer flatter an item. The difference is in points of win rate, give or take about ${Math.round(196 * Math.sqrt(0.36 / (2 * M)))}.\n\n| Item | Price | Pairs | Wins with the coins | Wins with the item | Difference |\n|---|--:|--:|--:|--:|--:|`);
  const Q = 2 * M, pair = {}, paid = async c => pair[c] ??= await many({ skill: 0.5, pairs: 1, gift: { order: 2, coins: c } }, Q);
  for (const [kind, key, ids] of [["Permit", "permit", R.PERMIT_IDS], ["Glass", "glass", R.GLASS_IDS]]) { const rows = []; for (const id of ids) { const cost = (key === "permit" ? R.PERMITS : R.GLASS)[id].cost, a = await paid(cost), b = await many({ skill: 0.5, pairs: 1, gift: { order: 2, [key]: id } }, Q), k = a.map((r, i) => i).filter(i => a[i].order > 2 || a[i].won), x = k.filter(i => a[i].won).length / k.length, y = k.filter(i => b[i].won).length / k.length; rows.push({ d: y - x, t: `| ${kind}: ${id} | ${cost} | ${k.length} | ${pc(x)} | ${pc(y)} | ${y >= x ? "+" : ""}${(100 * (y - x)).toFixed(0)} |` }); } for (const r of rows.sort((a, b) => b.d - a.d)) say(r.t); }
  if (process.argv[3]) writeFileSync(process.argv[3], "# Balance report\n\nMade by `npm run autoplay`. The auto-player picks the best single step it notices, shops at random unless it says otherwise, and never plans ahead for the next shot. These are computer players, not people, so treat them as a starting point.\n\n" + lines.join("\n") + "\n");
}
