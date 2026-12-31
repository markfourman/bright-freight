// The rules that came with 3.0: twins, "Take it off", distance on harder rides, the endless ride, and runs carried over from 2.5.
import test from "node:test"; import assert from "node:assert/strict";
import * as R from "../src/rules.js"; import { playRun, PLAYERS } from "../src/bot.js"; import { carryOver, goodRun, goodWorld, pastEngines, MEDALS } from "../src/save.js"; import { medalsFor } from "../src/medals.js"; import { at } from "./stand.mjs";
const eq = assert.deepEqual, ok = assert.ok, g = (glass, n = 0, more = {}) => ({ glass, rot: 0, n, ...more });
const blank = (cells, more = {}) => { const s = { ...R.newRun("7K3QPM"), goal: 1e9, plan: null, hand: ["mirror", "red"], pile: [], placed: 0, board: { cells: Array(36).fill(null), dock: { side: 0, i: 2 } }, ...more }; for (const k in cells) s.board.cells[k] = cells[k]; return s; };
const count = (l, q) => l.filter(x => x === q).length, place = (s, card, i) => { const n = R.act(s, ["p", s.hand.indexOf(card), i]); ok(n, "place " + card); return n; };

test("a Cross-dock always gets its own twin: polished with polished, plain with plain", () => {
  // Mark's hand of December 28: one plain half and two polished ones.
  let s = place(blank({}, { hand: ["cross", "cross+", "cross+"] }), "cross+", 0); eq(s.hand, ["cross", "cross+"], "both twins were in the hand already"); eq(R.waitAll(s), [1]); eq([R.costOf(s, "cross+"), R.costOf(s, "cross")], [0, 1]);
  s = place(s, "cross+", 5); eq([s.placed, R.matesOf(s.board.cells).get(0), s.hand], [1, 5, ["cross"]]);
  // From a polished and a plain one, the polished twin comes from the pile, and the plain pair stays whole.
  s = place(blank({}, { hand: ["cross+", "cross"], pile: ["cross", "red", "cross+"] }), "cross+", 0); eq([s.hand, s.pile], [["cross", "cross+"], ["cross", "red"]]);
  s = place(blank({}, { hand: ["cross+"], pile: ["cross"] }), "cross+", 0); eq([s.hand, s.pile], [["cross+"], ["cross"]], "a new twin rather than the wrong one");
  // Two pairs can be half built at once, and each half finds the right one.
  s = place(place(blank({}, { hand: ["cross+", "cross"] }), "cross+", 0), "cross", 1); eq([s.placed, R.waitAll(s).map(k => s.hand[k]).sort()], [2, ["cross", "cross+"]]); s = place(place(s, "cross", 2), "cross+", 3); const m = R.matesOf(s.board.cells); eq([m.get(0), m.get(1), s.placed], [3, 2, 2]);
});
test("the twin always finds room in a full hand, and the hand stays at five", () => { for (const card of ["cross", "cross+"]) { const s = place(blank({}, { hand: [card, "red", "red", "red", "red"], pile: ["blue"] }), card, 0); eq([s.hand.length, count(s.hand, card)], [5, 1]); } });
test("a swap, Captain Pinch and the Wyrm leave every waiting twin in the hand", () => {
  const cells = { 0: g("cross", 0), 1: g("cross", 1, { up: 1 }) }; const s = R.act(blank(cells, { hand: ["cross", "red", "cross+", "red"], pile: ["blue", "blue", "blue"] }), ["s"]); eq(s.hand.filter(q => q.startsWith("cross")).sort(), ["cross", "cross+"]);
  for (const boss of ["pinch", "wyrm"]) for (let k = 0; k < 40; k++) { const q = { ...at({ boss, seed: R.seedFrom(R.hash("twin" + k)) }), goal: 1e6, score: k % 2 ? 6e5 : 0, held: [], hand: ["red", "cross", "cross+", "red", "red"] }, free = q.board.cells.flatMap((c, i) => c ? [] : [i]); q.board.cells[free.at(-1)] = g("cross", 0); q.board.cells[free.at(-2)] = g("cross", 1, { up: 1 }); const n = R.act(q, ["f"]); for (const c of ["cross", "cross+"]) if (R.loneCross(n.board.cells, c === "cross+") >= 0) ok(n.hand.includes(c), boss + " " + n.hand); }
});
test("Quick repair keeps twins alike", () => {
  let s = R.act(blank({ 0: g("cross", 0, { pair: 0 }), 5: g("cross", 1, { pair: 0 }) }, { hand: ["repair"] }), ["a", 0, 0]); eq([s.board.cells[0].up, s.board.cells[5].up], [1, 1]);
  s = R.act(blank({ 0: g("cross", 0) }, { hand: ["repair", "cross"] }), ["a", 0, 0]); eq([s.hand, R.waiting(s)], [["cross+"], 0]); eq(R.canAct(blank({ 0: g("red", 0, { plain: 1 }) }), "repair", 0), false, "nothing to gain on glass from Mystery load");
});
test("both halves made with Mystery load add no multiplier", () => { let s = R.act(blank({}, { hand: ["any"] }), ["p", 0, 13, "cross"]); s = place(s, "cross", 25); eq(R.simulate(s).chain, 1); });
test("Take it off: old glass only, free, undone like any move, and it stays in the deck", () => {
  const old = { 12: g("mirror", 0, { old: 1 }), 14: g("red", 1) }, s = blank(old); eq([R.canLift(s, 12), R.canLift(s, 14), R.canLift(s, 0)], [true, false, false]);
  const n = R.act(s, ["l", 12]); eq([n.board.cells[12], n.placed, n.did, n.hand, n.deck, R.canUndo(n)], [null, 0, 0, s.hand, s.deck, true]); eq(R.act(s, ["l", 14]), null); eq(R.act(s, ["l", 99]), null); ok(R.lazy({ ...n, goal: 0 }), "taking off alone does not make a shot count in full");
  eq(R.act(blank({ 12: g("mirror", 0, { old: 1, jam: 1 }) }), ["l", 12]), null, "never jammed glass"); for (const k of ["walls", "locks"]) eq(R.act(blank(old, { plan: { [k]: [12] } }), ["l", 12]), null, k);
  const pair = { 0: g("cross", 0, { pair: 0, old: 1 }), 5: g("cross", 1, { pair: 0, old: 1 }) }, q = R.act(blank(pair), ["l", 5]); eq([q.board.cells[0], q.board.cells[5]], [null, null], "a pair goes together"); eq(R.act(blank({ ...pair, 5: g("cross", 1, { pair: 0 }) }), ["l", 0]), null, "not while the other half is new");
  for (const phase of ["won", "shop", "map"]) eq(R.act({ ...s, phase, shop: { items: [] } }, ["l", 12]), null);
});
test("harder rides cover more ground", () => { eq([0, 1, 6].map(level => R.kmOf({ level })), [10, 12, 22]); eq(R.kmOf({ endless: 1, level: 0 }), 22); eq(R.kmOf({ easy: 1, level: 0 }), 10); });
test("the endless ride goes round and round, harder each time, and only a loss ends it", () => {
  const start = R.startText({ open: R.TRACK.length, endless: 1, part: "ram" }); eq(start, "jrsx"); eq(R.readStart(start).endless, true); let far = 0;
  for (let k = 0; k < 14; k++) { const { state: s, moves } = playRun("ENDLS" + k % 10, { ...PLAYERS.sharp, start, skill: 0.6 + k / 40 }); eq(s.phase, "lost"); far = Math.max(far, s.order); eq(R.replay("ENDLS" + k % 10, moves, start), s); s.route.forEach((a, i) => ok(R.LEGS[i % 5].includes(a))); ok(s.level === 0 && !s.easy); }
  ok(far > 15, "someone gets past the Director: " + far); const T = o => R.targetAt({ endless: 1, level: 0 }, o); for (let o = 0; o < 15; o++) ok(T(o) >= R.TARGETS[o] * 1.13 && T(o) <= R.TARGETS[o] * 1.17 + 5); for (let o = 15; o < 60; o++) ok(T(o) >= T(o - 1) && T(o) <= R.TOP && T(o) % 10 === 0, o + ": " + T(o)); ok(T(20) > 2 * T(14)); ok(T(9000) <= R.TOP);
  let s = { ...R.newRun("AAAAAA", start), order: 14, area: "tower", phase: "map", route: ["warehouse", "yard", "forge", "quarry", "tower"] }; eq(R.nextAreas(s), R.LEGS[0]); s = R.act(s, ["g", "timber"]); eq([s.order, s.area, s.phase], [15, "timber", "play"]);
  s = { ...s, phase: "shop", shop: { items: [] } }; s = R.act(s, ["n"]); eq(s.phase, "fork"); ok(R.BEASTS.includes(s.fork[0].who), "a beast even where the first lap has none"); eq(R.nextAreas({ order: 14, phase: "map" }), [], "other rides end at the Clock Tower");
});
test("a saved endless ride can be opened again at any order", () => { const s = { ...R.newRun("AAAAAA", "j-sx"), order: 47 }, r = { seed: "AAAAAA", start: "j-sx", moves: [], s: { ...s, phase: "map" } }; ok(goodRun(r, R.RULES_VERSION)); ok(!goodRun({ ...r, s: { ...r.s, endless: undefined } }, R.RULES_VERSION)); });

test("a run from 2.5 goes on exactly where it was", () => {
  const s = { ...at({ boss: "spike", seed: "BBBBBB" }), v: 16, permits: ["boiler"], steam: 5, boil: 6, plus: 2, did: 2, placed: 1, cargo: ["r20", "w10"], turn: [["p", 0, 3]] }; const old = { seed: "BBBBBB", mode: "free", start: "0-s0", moves: [["f"]], s, done: false }, n = carryOver(old, 17);
  eq([n.s.v, n.s.steam, n.s.boil, n.s.plus, n.s.did, n.s.cargo, n.s.turn, n.moves], [17, 5, 6, 2, 2, ["r20", "w10"], [], []]); eq({ ...n.s, v: 16, turn: s.turn }, s, "nothing else changes"); ok(n.base, "and it stays off the leaderboards"); ok(goodRun(n, 17)); ok(R.act(n.s, ["f"])); eq(carryOver({ ...old, done: true }, 17), null);
});
test("what the player owns comes through from 2.5", () => { const w = { powers: [...R.POWERS], lit: [...R.AREA_IDS], met: {}, seen: [], beat: { director: 8 }, medals: ["final", "steam", "million"], glow: null, km: 1570, open: 12, level: 6, lv: 6, pick: "ram", engine: "echo" }; const n = goodWorld(w, { runs: 18, wins: 8 }); eq([n.powers, n.km, n.level, n.lv, n.medals.sort(), n.pick, n.engine, n.lit.length], [R.POWERS, 1570, 6, 6, ["final", "million", "steam"], "ram", "echo", 9]); });
test("a half still waiting from 2.5 stays a free twin, and damaged shops, forks and reserved items are refused", () => {
  const s = { ...at({ order: 1 }), v: 16, hand: ["mirror", "cross"], placed: 1 }; s.board.cells = s.board.cells.map(() => null); s.board.cells[0] = { glass: "cross", up: 1, rot: 0, n: 0 };
  const n = carryOver({ seed: "7K3QPM", start: "", mode: "free", moves: [], s, done: false }, R.RULES_VERSION).s; eq(n.hand, ["mirror", "cross+"]); eq(R.costOf(n, "cross+"), 0, "still free");
  const shop = R.newRun("7K3QPM"), fine = { seed: "7K3QPM", start: "", mode: "free", moves: [], s: { ...shop, kept: { i: 0, kind: "glass", id: "prism+", cost: 5 } } }; ok(goodRun(fine, R.RULES_VERSION));
  for (const more of [{ kept: { kind: "glass", id: 7 } }, { open: 99 }, { phase: "event", fork: [null] }, { phase: "event", fork: [{ id: "event", who: "nobody" }] }, { phase: "shop", shop: { items: [4] } }]) ok(!goodRun({ ...fine, s: { ...fine.s, ...more } }, R.RULES_VERSION), JSON.stringify(more));
});

test("3.2: endless targets are a little higher, ordinary ones are not, and a ride begun in 3.0 keeps its own", () => {
  const far = [15, 20, 25, 30], of = s => far.map(n => R.targetAt(s, n - 1)); eq(of({ endless: 1 }), [11500, 22610, 61060, 222260]); eq(of({ endless: 1, mild: 1 }), [10000, 18410, 42110, 118530]);
  eq(R.TARGETS.map((_, i) => R.targetAt({}, i)), R.TARGETS); ok(R.TARGETS.every((n, i) => R.targetAt({ endless: 1 }, i) >= n * 1.1));
  const s = { ...R.newRun("BBBBBB", "0-sx"), v: 17, hand: ["cross", "red", "cross+", "green", "blue"], swaps: 1 }, n = carryOver({ seed: "BBBBBB", mode: "free", start: "0-sx", moves: [["f"]], s, done: false }, 18);
  eq({ ...n.s, v: 17, mild: undefined, turn: s.turn }, { ...s, mild: undefined }, "a run from 3.0 stays whole"); eq(n.s.mild, 1); ok(goodRun(n, 18));
  const m = { ...s, endless: undefined }; delete m.endless; eq(carryOver({ seed: "BBBBBB", mode: "free", start: "0-s0", moves: [["f"]], s: m, done: false }, 18).s.mild, undefined);
});

/* ---------- Special orders (3.2) ---------- */
const sp = (id, seed = "SPCLSP") => R.newRun(seed, R.specialStart(id)), CR = s => s.board.cells.filter(c => c?.crate);
test("special orders: the start text, and the same seed and moves give the same score", () => {
  eq(R.SPECIAL_IDS.length, 10); eq(new Set(R.SPECIAL_IDS.map(k => R.SPECIALS[k].letter)).size, 10); for (const k of R.SPECIAL_IDS) ok(!/[0-6ex]/.test(R.SPECIALS[k].letter)); eq(R.readStart("j-sz"), null);
  for (const id of R.SPECIAL_IDS) { const start = R.specialStart(id), N = R.SPECIALS[id].orders.length; eq(R.readStart(start).special, id); eq(R.SPECIALS[id].tg.length, N); let won = 0;
    for (let k = 0; k < 6; k++) { const { state: s, moves } = playRun("SPX" + k, { ...PLAYERS.sharp, start }); eq(R.replay("SPX" + k, moves, start), s); eq(R.ordersIn(s), N); ok(s.powers.length === 0 || R.SPECIALS[id].orders.some(R.isBoss)); ok(goodRun({ s, seed: "x", moves, start }, R.RULES_VERSION)); if (s.phase === "champion") { won++; eq(s.step, N - 1); } } }
  ok(!goodRun({ s: { ...sp("dark"), step: 9 }, seed: "x", moves: [] }, R.RULES_VERSION)); ok(!goodRun({ s: { ...sp("dark"), special: "nonsense" }, seed: "x", moves: [] }, R.RULES_VERSION));
});
test("special orders: each rule does what its sentence says", () => {
  const every = (id, f) => { for (let k = 0; k < 8; k++) { const start = R.specialStart(id), { moves } = playRun("RUL" + k, { ...PLAYERS.careful, start }); let s = R.newRun("RUL" + k, start); f(s); for (const m of moves) { const was = s; s = R.act(s, m); f(s, was, m); } } };
  every("dark", s => { ok(R.isDark(s)); if (s.phase === "play") eq(s.seen, []); });
  { const s = sp("dark"), b = { ...s, board: { ...s.board, dock: { side: 0, i: 1 }, cells: Array(36).fill(null) } }; b.board.cells[7] = { glass: "red", rot: 0, n: 0 }; b.board.cells[9] = { crate: "r", v: 10 }; eq(R.simulate(b).cargo, 40); eq(R.simulate({ ...b, special: undefined }).cargo, 20); }
  every("bend", s => ok(![...s.deck, ...s.hand, ...s.pile, ...(s.shop ? [s.shop.trade, ...s.shop.items.map(q => q.id)] : [])].some(g => R.base(g) === "mirror")));
  every("rush", s => { if (s.phase === "play") eq(R.bossOf(s), R.SPECIALS.rush.who[s.step]); }); eq([...R.SPECIALS.rush.who].sort(), [...R.BOSSES].sort());
  every("single", (s, was, m) => { eq(R.shotsAllowed(s), 1); ok(s.powers.includes("arm") || s.permits.includes("crew") || R.placeMax(s) === 5 + s.plus); if (m?.[0] === "f") ok(s.phase !== "play"); }); { const s = { ...sp("single"), did: 1 }; eq(R.simulate(s).chain, 3 * R.simulate({ ...s, special: undefined }).chain); }
  every("glass", (s, was, m) => { if (m?.[0] === "f" && s.phase === "play") ok(!s.board.cells.some(c => c?.glass)); if (!s.permits.includes("crew") && !s.powers.includes("arm")) eq(R.placeMax(s), 5 + s.plus); });
  every("red", s => { ok(CR(s).every(c => c.crate === "r")); ok(![...s.deck, ...s.hand].some(g => R.base(g) === "red")); if (s.phase === "play") for (const e of R.simulate(s).events) if (e.k === "crate" && e.c !== "r" && !s.powers.includes("heat")) eq(e.v, 0); });
  every("pocket", s => { eq(s.coins, 0); ok(s.phase !== "shop"); }); { const s = sp("pocket"); eq(s.permits.length, 3); ok(s.permits.some(p => R.PERMITS[p].rare)); }
  { let n = 0; for (let k = 0; k < 40; k++) { const s = sp("heavy", "HV" + k); n += CR(s).length; ok(CR(s).every(c => c.v >= 30 && c.v % 30 === 0)); } eq(n, 160); }
  every("wheel", (s, was, m) => { if (s.phase === "play") { eq(s.swaps, 0); if (!m || m[0] === "f" || m[0] === "n") ok(s.hand.length + s.held.length + (s.plan?.burnt?.length || 0) === 5); } if (s.shop) ok(s.shop.items.every(q => q.kind === "permit") && !s.shop.trade); });
  every("hunt", (s, was, m) => { if (s.phase === "play") eq(!!R.isBeast(R.bossOf(s)), s.step % 2 === 1); if (m?.[0] === "f" && R.isBeast(R.bossOf(was)) && s.phase === "won" && was.permits.length < R.PERMIT_MAX) ok(R.PERMITS[s.permits.at(-1)].rare); });
});
test("special orders: boards differ even where an order is used twice, and nothing else changed", () => {
  const s = sp("rush"), boards = []; let q = s; for (let k = 0; k < 4; k++) { boards.push(JSON.stringify(q.board)); q = R.act({ ...q, score: 1e9 }, ["f"]); q = R.act(R.act(q, ["o"]), ["n"]); } eq(new Set(boards).size, 4);
  eq(medalsFor({ medals: [], beat: {}, lit: [] }, { sim: R.simulate(s), pre: s, post: { ...s, phase: "champion" } }), ["s_rush"]); eq(medalsFor({ medals: [], beat: {}, lit: [] }, { sim: { ...R.simulate(s), score: 1e7 }, pre: s, post: s }), []);
});
test("3.2: engine badges and special bests survive damage, and only a known old win is filled in", () => {
  const w = goodWorld({ eng: { echo: 6, old: 0, nonsense: 3, paint: 9, convoy: "x" }, spec: { dark: { n: 99, s: -1, w: 2 }, rush: null, bend: { n: 3, s: 500, w: 0 }, what: {} }, medals: ["s_dark", "s_no"] }, {}); eq(w.eng, { echo: 6, old: 0 }); eq(w.spec, { dark: { n: 0, s: 0, w: 2 }, bend: { n: 3, s: 500, w: 0 } }); eq(w.medals, ["s_dark"]); for (const bad of [null, 7, "x", []]) { eq(goodWorld({ eng: bad, spec: bad }, {}).eng, {}); }
  eq(pastEngines({ start: "jre6", orders: 15 }), { echo: 6 }); eq(pastEngines({ start: "jre6", orders: 14 }), {}); eq(pastEngines({ start: "jrex", orders: 15 }), {}); eq(pastEngines(null), {}); eq(pastEngines({ start: 5 }), {}); eq(MEDALS.length, 30);
});
