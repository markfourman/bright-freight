// Plays thousands of runs and reports how hard each order, area, boss, engine and Timetable level is, and which buys are too strong or too weak.
// node tools/autoplay.mjs [runs per player] [file to write] [runs per item in the shop test]
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { cpus } from "node:os";
import { writeFileSync } from "node:fs";
import { playRun, PLAYERS } from "../src/bot.js";
import * as R from "../src/rules.js";

const ALL = R.TRACK.length;
const seedOf = i => R.seedFrom(R.hash("auto" + i)), shipped = r => r.log.orders.filter(x => x.won && !x.bonus).length;
// Everything opened, with a different engine and lamp part from one run to the next.
const mixed = (i, easy = 0) => { const r = R.rng("w" + i); return R.startText({ open: ALL, engine: R.ENGINE_IDS[i % R.ENGINE_IDS.length], part: R.POWERS[Math.floor(r() * R.POWERS.length)], easy }); };

const JOBS = {
  runs: (i, o) => { const r = playRun(seedOf(i), { ...o, start: o.start ?? mixed(i, o.easy) }); return { won: r.won, order: r.state.order, orders: r.log.orders, shots: r.moves.filter(m => m[0] === "f").length }; },
  // A life: one player's runs one after another, keeping the distance, lamp parts and engines, until the Director is beaten.
  life: (i, o) => {
    let km = 0, area = 0, won = 0, at = [], parts = new Set(); const rand = R.rng("life" + i);
    for (let n = 0; n < o.life && !won; n++) {
      const open = R.openAt(km), engines = R.engineList(open), own = [...parts];
      const r = playRun(R.seedFrom(R.hash(`life${i}/${n}`)), { ...o, start: R.startText({ open, engine: engines[Math.floor(rand() * engines.length)], part: own[Math.floor(rand() * own.length)] || "", easy: o.easy }) });
      const done = shipped(r); km += done * R.KM; if (!area && done > 2) area = n + 1; r.state.powers.forEach(p => parts.add(p)); if (r.won) won = n + 1; at.push(R.openAt(km));
    }
    return { area, won, at };
  },
  // Crowding: how many squares on the light's path can take glass when the third shot of an order begins.
  crowd: i => { const out = []; let s = R.newRun(seedOf(i)), done = ""; for (const m of playRun(seedOf(i), { skill: 0.12 }).moves) { const id = s.order + "/" + s.bonus; if (s.phase === "play" && s.shot === 2 && !s.bonus && done !== id) { done = id; const on = [...new Set(R.simulate(s).events.map(e => e.i))].filter(c => R.canPlace(s, c)); out.push({ o: s.order, free: on.filter(c => !s.board.cells[c]).length, use: on.length }); } s = R.act(s, m); } return out; },
  // Building once: a casual player's own runs, but at each order the board after the first shot is also fired at again without touching the glass.
  idle: (i, o) => { const out = [], start = R.startText({ open: 0, engine: "old", part: "", easy: o.easy }), r = playRun(seedOf(i), { skill: 0.12, start }); let s = R.newRun(seedOf(i), start); for (const m of r.moves) { s = R.act(s, m); if (m[0] !== "f" || s.bonus) continue; if (s.fires && !out.some(x => x.o === s.order)) { let q = s; while (q.phase === "play") q = R.act(q, ["f"]); out.push({ o: s.order, once: q.phase !== "lost", all: r.log.orders.find(x => x.order === s.order && !x.bonus)?.won }); } } return out; },
};
if (!isMainThread) parentPort.on("message", ({ job, opts, from, to }) => { const out = []; for (let i = from; i < to; i++) out.push(JOBS[job](i, opts)); parentPort.postMessage(out); });
else {
  const N = +process.argv[2] || 600, M = +process.argv[4] || N, P = cpus().length, crew = Array.from({ length: P }, () => new Worker(new URL(import.meta.url))), lines = [];
  const say = s => { console.log(s); lines.push(s); }, mean = a => a.reduce((n, x) => n + x, 0) / (a.length || 1), pc = x => (Number.isFinite(x) ? (100 * x).toFixed(0) + "%" : "none"), mid = a => a.slice().sort((x, y) => x - y)[Math.floor((a.length - 1) / 2)] ?? 0, near = n => Math.round(196 * Math.sqrt(0.2 / n));
  // Each worker takes small helpings, so that long runs don't leave the others waiting.
  const many = (job, opts, n) => new Promise((ok, no) => { const out = [], size = Math.max(1, Math.ceil(n / P / 6)); let next = 0, left = 0; for (const w of crew) { const more = () => { if (next >= n) { if (!left) ok(out.sort((a, b) => a[0] - b[0]).flatMap(x => x[1])); return; } const from = next, to = Math.min(n, next += size); left++; w.once("message", r => { left--; out.push([from, r]); more(); }); w.postMessage({ job, opts, from, to }); }; w.removeAllListeners("error"); w.on("error", no); more(); } });
  const past = (rs, o) => mean(rs.map(r => +(r.won || r.order > o))), wins = rs => mean(rs.map(r => +r.won)), table = (head, rows) => say(`\n| ${head.join(" | ")} |\n|${head.map((_, i) => (i ? "--:" : "---")).join("|")}|\n${rows.map(r => `| ${r.join(" | ")} |`).join("\n")}`);
  say(`Normal targets: ${R.TARGETS.join(", ")}\n\nRelaxed targets: ${R.EASY.join(", ")}`);

  const all = {};
  for (const [title, opts] of [["Normal, a new player's first run", { start: "" }], ["Normal, everything opened", {}], ["Relaxed, a new player's first run", { start: "0-se" }]]) {
    const set = all[title] = {}; for (const k in PLAYERS) set[k] = await many("runs", { ...opts, ...PLAYERS[k] }, N);
    say(`\n## ${title}\n\n${N} runs each.`); table(["Player", "Share of moves noticed", "Shops sensibly", "Beats order 1", "Beats the 1st boss", "2nd boss", "3rd boss", "4th boss", "Beats the Director"], Object.entries(set).map(([k, rs]) => [k, pc(PLAYERS[k].skill), pc(PLAYERS[k].taste), ...[0, 2, 5, 8, 11].map(o => pc(past(rs, o))), pc(wins(rs))]));
    say("\nHow often each order is beaten by those who reach it, and the middle score there:"); table(["Order", "Target", ...Object.keys(set)], (title[0] === "R" ? R.EASY : R.TARGETS).map((t, o) => [o + 1, t, ...Object.values(set).map(rs => { const got = rs.flatMap(r => r.orders.filter(x => x.order === o && !x.bonus)); return got.length ? `${pc(mean(got.map(x => +x.won)))} (${mid(got.map(x => x.score))})` : "none"; })]));
  }
  const full = all["Normal, everything opened"], won = full.careful.filter(r => r.won); say(`\nA won run takes ${mid(won.map(r => r.shots))} shots in the middle case.`);

  const L = Math.max(80, Math.round(N / 4)), LIFE = 30, inn = (rs, k, n) => pc(mean(rs.map(r => +(r[k] && r[k] <= n))));
  for (const easy of [1, 0]) {
    const rows = []; let casual; for (const k in PLAYERS) { const rs = await many("life", { ...PLAYERS[k], easy, life: LIFE }, L); if (k === "casual") casual = rs; rows.push([k, inn(rs, "area", 1), inn(rs, "area", 3), inn(rs, "won", 5), inn(rs, "won", 10), inn(rs, "won", 20), inn(rs, "won", LIFE)]); }
    say(`\n## A player's runs one after another: ${easy ? "Relaxed" : "Normal"}\n\n${L} made-up players each. They start with nothing, keep the distance, lamp parts and engines, and stop once they beat the Director.`); table(["Player", "1st boss beaten in the first run", "Within 3 runs", "Director beaten within 5 runs", "10 runs", "20 runs", LIFE + " runs"], rows);
    if (!easy) say(`\nOut of ${ALL} things that distance opens, a casual player has opened ${[1, 3, 5, 10, 15].map(n => `${mean(casual.filter(r => r.at.length >= n).map(r => r.at[n - 1])).toFixed(1)} after ${n}`).join(", ")} runs.`);
  }

  const fought = [...full.careful, ...full.sharp, ...full.casual].flatMap(r => r.orders), rate = f => { const g = fought.filter(f); return [g.length, pc(mean(g.map(x => +x.won)))]; };
  say("\n## Areas and bosses\n\nCasual, careful and sharp players, everything opened. Compare the areas of one leg with each other; later legs are met by stronger decks."); table(["Leg", "Area", "Ordinary orders played", "Beaten"], R.LEGS.flatMap((leg, n) => leg.map(a => [n + 1, a, ...rate(x => x.area === a && !x.boss)]))); table(["Boss", "Fights", "Beaten"], [...R.BOSSES, ...R.BEASTS].map(b => [b, ...rate(x => x.boss === b)]));
  table(["Way at the fork", "Orders", "Beaten"], ["beast", "work", "event"].map(w => [w, ...rate(x => x.way === w)]).filter(r => r[1]));

  say(`\n## Engines, lamp parts and what has been opened\n\nCareful players, ${M} runs for each row, give or take about ${near(M)} points.`);
  const one = async (name, o) => { const rs = await many("runs", { ...PLAYERS.careful, start: R.startText({ open: ALL, engine: "old", part: "", ...o }) }, M); return [name, pc(past(rs, 2)), pc(past(rs, 8)), pc(wins(rs))]; }, head = ["", "Beats the 1st boss", "Beats the 3rd boss", "Wins"];
  { const rows = []; for (const e of R.ENGINE_IDS) rows.push(await one("Engine: " + e, { engine: e })); for (const p of ["", ...R.POWERS]) rows.push(await one("Part: " + (p || "none"), { part: p })); for (const o of [0, 4, 8, ALL]) rows.push(await one(`Opened: ${o} of ${ALL}`, { open: o })); table(head, rows); }
  say(`\n## The Timetable\n\nEverything opened, ${M} runs for each row.`); { const rows = []; for (let level = 0; level <= R.LEVELS; level++) { const g = []; for (const k of ["casual", "careful", "sharp"]) g.push(pc(wins(await many("runs", { ...PLAYERS[k], start: R.startText({ open: ALL, engine: "old", part: "ram", level }) }, M)))); rows.push([level, ...g]); } table(["Level", "Casual wins", "Careful wins", "Sharp wins"], rows); }

  const third = (await many("crowd", {}, 2 * N)).flat(); say("\n## Crowding\n\nCasual players, nothing opened. How often, when the third shot of an order begins, the light’s path has one square or none where glass can go."); table(["Order", "Third shots", "Counting empty squares only", "Counting old glass that can be replaced"], [...Array(9).keys()].map(o => { const g = third.filter(x => x.o === o); return [o + 1, g.length, pc(mean(g.map(x => +(x.free < 2)))), pc(mean(g.map(x => +(x.use < 2))))]; }));
  const idle = [(await many("idle", {}, N)).flat(), (await many("idle", { easy: 1 }, N)).flat()]; say("\n## Building once, then only firing\n\nCasual players, nothing opened. The same boards are finished in two ways: building before every shot, or building before the first shot and then only firing. Lit crates ship out after each shot and new ones arrive elsewhere, so glass that is never moved soon lights nothing.");
  table(["Order", "Normal: keeps building", "Normal: builds once", "Relaxed: keeps building", "Relaxed: builds once"], [...Array(R.ORDERS).keys()].map(o => [o + 1, ...idle.flatMap(rs => { const g = rs.filter(x => x.o === o); return ["all", "once"].map(k => (g.length > 19 ? pc(mean(g.map(x => +x[k]))) : "too few")); })]));

  // Like for like: the same run is played twice, with the same boards. After order 6 one gets the item, the other its price in coins.
  say(`\n## Shop: is it worth the price?\n\nEach of ${M} runs (careful player who shops at random, everything opened) is played twice on the same boards. After order 6, one copy is given the item and the other its price in coins. Only runs that got that far are counted. The difference is in points of win rate, give or take about ${near(M)}. The auto-player doesn’t plan around what it owns, so pieces that need a plan do better for people.`);
  const pair = {}, paid = async c => pair[c] ??= await many("runs", { skill: 0.5, gift: { order: 5, coins: c } }, M);
  for (const [kind, key, ids] of [["Permit", "permit", R.PERMIT_IDS], ["Glass", "glass", [...R.GLASS_IDS, "mirror+", "express+"]]]) { const rows = []; for (const id of ids) { const cost = (key === "permit" ? R.PERMITS[id] : R.GLASS[R.base(id)]).cost + (key === "glass" && R.shiny(id) ? 2 : 0), a = await paid(cost), b = await many("runs", { skill: 0.5, gift: { order: 5, [key]: id } }, M), k = a.map((_, i) => i).filter(i => a[i].won || a[i].order > 5), x = mean(k.map(i => +a[i].won)), y = mean(k.map(i => +b[i].won)); rows.push([`${kind}: ${id}`, cost, k.length, pc(x), pc(y), `${y >= x ? "+" : ""}${(100 * (y - x)).toFixed(0)}`]); } table(["Item", "Price", "Pairs", "Wins with the coins", "Wins with the item", "Difference"], rows.sort((a, b) => b[5] - a[5])); }
  if (process.argv[3]) writeFileSync(process.argv[3], "# Balance report\n\nMade by `npm run autoplay`. The auto-player picks the best single step it notices and never plans ahead for the next shot. In the shop it buys what the shop test below found worth most, as often as its “shops sensibly” share says, and otherwise something at random. These are computer players, not people, so treat them as a starting point.\n\n" + lines.join("\n") + "\n");
  crew.forEach(w => w.terminate());
}
