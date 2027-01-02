import { startState, PRACTICE } from "../src/tutorial.js";
import test from "node:test";
import assert from "node:assert/strict";
import * as R from "../src/rules.js";
import { playRun, bestStep } from "../src/bot.js";
import { nameOk } from "../src/names.js";
import { at } from "./stand.mjs"; import { medalsFor } from "../src/medals.js";

const g = (glass, rot = 0, n = 0) => ({ glass, rot, n, ...(glass === "safety" || glass === "signal" ? { stock: 0 } : {}) });
const crate = (c = "w", v = 10) => ({ crate: c, v });
// Builds a position by hand. cells: { "x,y": cell }, light enters from the left on the given row.
function pos(cells, { row = 2, permits = [], shot = 0, hand = ["mirror", "mirror", "red"], handSize = 5, placed = 1, side = 0, powers = [], danger = {}, more = {} } = {}) {
  const b = Array(36).fill(null);
  for (const k in cells) { const [x, y] = k.split(",").map(Number); b[R.at(x, y)] = cells[k]; }
  return { board: { cells: b, dock: { side, i: row }, ...danger }, powers, ...more, permits, shot, extra: 0, hand, handSize, placed, order: 0, swaps: 2, beaten: more.beaten || [] };
}
const run = (cells, o) => R.simulate(pos(cells, o)), wall = () => ({ wall: 1 });

test("the 400-point example in the PRD", () => {
  const r = run({ "1,2": crate(), "2,2": g("splitter"), "2,1": g("express"), "2,0": g("mirror", 0), "3,0": crate(), "2,3": crate(), "2,4": g("mirror", 1), "3,4": g("red"), "4,4": crate("r") });
  assert.equal(r.cargo, 50); assert.equal(r.chain, 8); assert.equal(r.score, 400);
});
test("empty board scores nothing, one crate scores 10", () => {
  assert.equal(run({}).score, 0); assert.equal(run({ "1,2": crate() }).score, 10);
});
test("coloured crate pays 10 in white or other light and double in its own colour", () => {
  assert.equal(run({ "2,2": crate("r") }).cargo, 10);
  assert.equal(run({ "1,2": g("blue"), "2,2": crate("r") }).cargo, 10);
  assert.equal(run({ "1,2": g("red"), "2,2": crate("r") }).cargo, 20);
});

/* ---------- One test for every glass piece, permit and boss ---------- */
const lens = c => () => { const id = { r: "red", g: "green", b: "blue" }[c]; const r = run({ "1,2": g(id), "2,2": crate(c), "3,2": crate("w") }); assert.equal(r.cargo, 30); assert.equal(r.chain, 2); };
const glassTests = {
  mirror() {
    for (const [side, rot, x, y] of [[0, 0, 2, 0], [0, 1, 2, 4], [2, 0, 2, 4], [2, 1, 2, 0], [1, 0, 0, 2], [1, 1, 4, 2], [3, 0, 4, 2], [3, 1, 0, 2]]) { const r = run({ "2,2": g("mirror", rot), [`${x},${y}`]: crate() }, { side }); assert.equal(r.cargo, 10, `side ${side} rot ${rot}`); assert.equal(r.chain, 2); }
  },
  splitter() { const r = run({ "2,2": g("splitter"), "2,0": crate(), "2,4": crate(), "4,2": crate("w", 99) }); assert.equal(r.cargo, 20); assert.equal(r.chain, 2); },
  red: lens("r"), green: lens("g"), blue: lens("b"),
  prism() {
    const board = rot => ({ "2,2": g("prism", rot), "2,1": crate("r"), "3,2": crate("g"), "2,3": crate("b") });
    assert.equal(run(board(0)).cargo, 60); assert.equal(run(board(1)).cargo, 30); assert.equal(run(board(0)).chain, 2);
    assert.equal(run({ "0,2": g("red"), "2,2": g("prism"), "3,2": crate("r"), "2,1": crate("r") }).cargo, 20);   // coloured light goes straight on
  },
  express() { assert.equal(run({ "2,2": g("express"), "3,2": crate() }).score, 40); },
  double() { assert.equal(run({ "1,2": g("double"), "2,2": crate(), "3,2": crate() }).cargo, 30); assert.equal(run({ "0,2": g("double"), "1,2": g("double"), "2,2": crate() }).cargo, 40); },
  back() { const r = run({ "2,2": crate(), "3,2": g("back"), "4,2": crate("w", 99) }); assert.equal(r.cargo, 20); assert.equal(r.chain, 2); },
  cross() {
    const r = run({ "1,2": g("cross", 0, 0), "1,4": g("cross", 0, 1), "2,4": crate(), "2,2": crate("w", 99) }); assert.equal(r.cargo, 10); assert.equal(r.chain, 3);
    assert.equal(run({ "1,2": g("cross"), "2,2": crate() }).cargo, 10);                                           // a single one lets light through
  },
  safety() {
    const cells = { "1,2": { ...g("safety"), stock: 20 } }; assert.equal(run(cells, { shot: 0 }).cargo, 0); assert.equal(run(cells, { shot: 2 }).cargo, 30);
    let s = R.newRun("SAFETY"); s.order = 8; const e = s.board.cells.findIndex(c => !c); s.board.cells[e] = g("safety"); s = R.act(R.act(s, ["f"]), ["f"]); assert.equal(s.board.cells[e].stock, 20);
  },
  flare() { assert.equal(run({ "2,2": g("flare"), "3,2": crate() }).chain, 1 + R.FLARE_CHAIN); const s = { ...R.newRun("AAAAAA"), goal: 1e9 }, [x, y] = R.dockCell(s.board.dock); s.board.cells[R.at(x, y)] = g("flare"); s.deck.push("flare"); const n = R.act(s, ["f"]); assert.equal(n.board.cells[R.at(x, y)]?.glass, undefined, "it burns out"); assert.ok(n.deck.includes("flare"), "and is back in the next order"); },
  signal() { assert.equal(run({ "2,2": { ...g("signal"), stock: 0 } }).chain, 2); assert.equal(run({ "2,2": { ...g("signal"), stock: 6 } }).chain, 8); const s = { ...R.newRun("AAAAAA"), goal: 1e9 }, [x, y] = R.dockCell(s.board.dock), far = s.board.cells.findIndex((c, i) => !c && i % 6 !== x && Math.floor(i / 6) !== y); s.board.cells[R.at(x, y)] = { ...g("signal"), stock: 0 }; s.board.cells[far] = { ...g("signal"), stock: 0 }; const n = R.act(s, ["f"]); assert.equal(n.board.cells[R.at(x, y)].stock, R.SIGNAL_STEP); assert.equal(n.board.cells[far].stock, 0, "only when light hits it"); },
  weigh() { assert.equal(run({ "0,2": crate(), "1,2": crate(), "2,2": g("weigh"), "3,2": crate() }).chain, 4); assert.equal(run({ "2,2": g("weigh") }).chain, 2); },
  dye() { const b = { "0,2": g("red"), "2,2": g("dye"), "3,2": crate("b"), "4,2": crate("w") }; assert.equal(run(b).cargo, 40); assert.equal(run({ "2,2": g("dye"), "3,2": crate("b") }).cargo, 10, "white light stays white"); assert.equal(run({ "2,2": g("dye") }).chain, 1 + R.DYE_CHAIN); },
  convoy() { assert.equal(run({ "2,2": g("convoy") }).chain, 2); assert.equal(run({ "2,2": g("convoy"), "2,1": g("red"), "2,3": g("blue"), "1,1": g("red") }).chain, 4); },
};
glassTests.header = () => { assert.equal(run({ "1,2": g("red"), "2,2": g("header") }).chain, 4); assert.deepEqual(run({ "1,2": g("red"), "2,2": g("header") }).events.filter(e => e.mul).map(e => [e.i, e.mul, e.add]), [[14, R.HEADER, 0]]); assert.equal(run({ "1,2": g("red"), "2,2": { ...g("header"), plain: 1 } }).chain, 2); };
const beastTests = {
  oak() { many(seed => { let s = fight("oak", seed); const y = s.plan.row, marks = s.plan.saws; assert.deepEqual(marks, [0, 1, 2, 3, 4, 5].map(x => R.at(x, y))); const i = marks.find(i => !s.board.cells[i]), j = s.board.cells.findIndex((c, k) => !c && !marks.includes(k)); if (i === undefined) return; s.board.cells[i] = g("mirror"); s.board.cells[j] = g("mirror"); const deck = s.deck.slice(); s = next(s, true); assert.ok(!s.board.cells[i]?.glass && s.board.cells[j].glass, "only the marked row"); assert.deepEqual(s.deck, deck); assert.notEqual(s.plan.row, y, "another row"); assert.equal(s.plan.saws.length, 11, "a row and a column"); }); },
  griffin() { many(seed => { let s = fight("griffin", seed); const best = s.board.cells.filter(c => c?.crate).map(c => c.v).sort((a, b) => b - a); assert.deepEqual(s.plan.guard.map(i => s.board.cells[i].v).sort((a, b) => b - a), best.slice(0, 2)); for (const i of s.plan.guard) assert.equal(R.worthOf(s, i), 0); s = next(s, true); assert.equal(s.plan.guard.length, 3); }); assert.deepEqual((r => [r.cargo, r.litCrates.length])(run({ "1,2": crate("w", 50), "2,2": crate() }, { more: { plan: { guard: [R.at(1, 2)] } } })), [10, 2], "they still ship"); },
  stormbird() { many(seed => { let s = fight("stormbird", seed); assert.equal(s.plan.bolt.length, 2); s.board.cells.forEach((c, i) => { if (c?.crate) assert.equal(R.worthOf(s, i), Math.ceil(c.v * (s.plan.bolt.includes(i) ? 3 : 0.5))); }); s = next(s, true); assert.equal(s.plan.bolt.length, 1); }); },
  undertow() { many(seed => { let s = fight("undertow", seed); assert.equal(s.plan.wet.length, 2); s.shot = 0; s.board.cells.forEach((c, i) => { if (c?.crate) assert.equal(R.worthOf(s, i), Math.ceil(c.v * (s.plan.wet.includes(Math.floor(i / 6)) ? 0.5 : 1))); }); s = next(s, true); assert.equal(s.plan.wet.length, 3); }); },
  wyrm() { many(seed => { let s = fight("wyrm", seed); assert.equal(s.hand.length, 4); assert.equal(s.plan.burnt.length, 1); assert.deepEqual([...s.hand, ...s.plan.burnt, ...s.pile].sort(), s.deck.slice().sort()); s = next(s, true); assert.equal(s.plan.burnt.length, 2); assert.equal(s.hand.length, 3); }); const s = { ...fight("wyrm"), hand: ["any"], pile: [], held: [] }; assert.deepEqual(next(s).hand, ["any"], "never the last piece"); },
  bison() { many(seed => { let s = fight("bison", seed); assert.equal(s.plan.locks.length, 3); for (const i of s.plan.locks) { assert.equal(s.board.cells[i], null); assert.ok(!R.canPlace(s, i, "mirror")); } s = next(s, true); assert.equal(s.plan.locks.length, 4); }); },
  golem() { const s = fight("golem"); assert.equal(s.plan.skin, R.targetOf(s) / 10); const at = v => run({ "1,2": crate("w", v) }, { more: { plan: { skin: 50 } } }); assert.deepEqual([at(49), at(50)].map(r => [r.score, r.bounced, r.raw]), [[0, true, 49], [50, false, 50]]); },
  creeper() { let s = fight("creeper"); assert.equal(s.plan.locks.length, 2, "no permits, so squares"); s.permits = ["light", "bulk", "savings"]; s = next(s); assert.equal(s.plan.mute.length, 1); s = next(s, true); assert.deepEqual(s.plan.mute.slice().sort(), ["bulk", "light"], "never one that does nothing in a shot"); assert.equal(run({}, { permits: ["light"], more: { plan: { mute: ["light"] } } }).cargo, 0); },
  watcher() { let s = fight("watcher"); const was = s.plan.hue; assert.ok("rgb".includes(was)); s = next(s, true); assert.notEqual(s.plan.hue, was); const on = c => run({ "2,2": crate(c) }, { more: { plan: { hue: "g" } } }).cargo; assert.deepEqual([on("g"), on("r"), on("w")], [20, 5, 5]); assert.equal(run({ "1,2": g("red"), "2,2": crate("r") }, { more: { plan: { hue: "g" } } }).cargo, 20, "a lens changes it"); },
};
const c1 = { "1,2": g("mirror", 0), "1,1": crate() };
Object.assign(glassTests, { lantern() { const r = run({ "2,2": g("lantern"), "2,1": crate("r", 20), "2,3": crate(), "1,1": crate("w", 99) }); assert.deepEqual([r.cargo, r.chain, r.litCrates.length], [30, 2, 2]); assert.equal(run({ "1,2": g("red"), "2,2": g("lantern"), "2,1": crate("r", 20) }).cargo, 20, "plain value"); assert.equal(run({ "2,2": g("lantern"), "2,1": crate(), "4,2": g("back") }).cargo, 10, "once a shot"); assert.equal(run({ "2,2": g("lantern"), "2,1": { ...crate(), ice: 1 } }).cargo, 0); } });
const permitTests = {
  boiler() { for (let steam = 0; steam < 14; steam++) for (const add of [9, 14, 24]) assert.equal(run({ "1,2": { ...g("signal"), stock: add - 1 } }, { permits: ["boiler"], more: { steam } }).chain, Math.ceil((1 + add) * (12 + 2 * steam) / 10), "exact, whatever the number of tenths"); assert.equal(run({}, { permits: ["boiler"], more: { steam: 4, plan: { mute: ["boiler"] } } }).chain, 1, "nothing under the Creeper's web"); },
  trophy() { assert.equal(run({}, { permits: ["trophy"], more: { beaten: ["griffin", "pallet", "golem"] } }).chain, 11); assert.equal(run({}, { permits: ["trophy"] }).chain, 1); },
  ticket() { assert.deepEqual([0, 9, 60].map(coins => run({}, { permits: ["ticket"], more: { coins } }).chain), [1, 1 + 9 / R.TICKET_COINS, 1 + R.TICKET_MAX]); },
  glazier() { const c = { "2,2": { ...g("red"), up: 1 } }; assert.equal(run(c, { permits: ["glazier"] }).chain - run(c).chain, R.GLAZE_CHAIN); },
  heavy() { assert.equal(run({ "2,2": crate() }, { permits: ["heavy"] }).cargo - run({ "2,2": crate() }).cargo, R.HEAVY_CARGO); },
  crew() { const s = at({ order: 1 }); assert.equal(R.placeMax({ ...s, permits: ["crew"] }) - R.placeMax(s), 1); },
  round() { const c = { "2,2": g("red"), "4,2": g("back") }; assert.equal(run(c).chain, 4); assert.equal(run(c, { permits: ["round"] }).chain, 4 + R.ROUND_CHAIN); },
  night() { const w = { "1,2": { wall: 1 }, "2,2": crate() }; assert.equal(run(w).cargo, 0); const r = run(w, { permits: ["night"] }); assert.equal(r.cargo, 10); assert.equal(r.chain, 1 + R.WALL_CHAIN); assert.equal(R.shotsAllowed({ permits: ["night"] }), 3); { let q = R.newRun("AAAAAA"), n = R.newRun("AAAAAA"); q = R.act({ ...q, phase: "shop", shop: { items: [] }, permits: ["night"] }, ["n"]); n = R.act({ ...n, phase: "shop", shop: { items: [] } }, ["n"]); const w = s => s.board.cells.filter(c => c?.wall).length; assert.equal(w(q), w(n) + R.NIGHT_WALLS, "it brings its own walls"); } const both = run(w, { permits: ["night"], powers: ["ram"] }); assert.equal(both.chain, 1 + R.WALL_CHAIN + R.RAM_CHAIN, "the Ram Beam still pays"); assert.deepEqual(both.broken, []); },
  jit() { assert.equal(run(c1, { permits: ["jit"], shot: 0 }).chain, 1); assert.equal(run(c1, { permits: ["jit"], shot: 1 }).chain, 1); assert.equal(run(c1, { permits: ["jit"], shot: 2 }).chain, 6); },
  ftl() { const h = Array(5).fill("red"); assert.equal(run(c1, { permits: ["ftl"], placed: 0, hand: h }).chain, 2 + R.FTL_CHAIN); assert.equal(run(c1, { permits: ["ftl"], placed: 1, hand: h }).chain, 2); assert.equal(run(c1, { permits: ["ftl"], placed: 0, hand: ["red"] }).chain, 2); },
  wrap() { const w = { "1,2": g("mirror", 0), "1,4": crate() }; assert.equal(run(w).cargo, 0); assert.equal(run(w, { permits: ["wrap"] }).cargo, 10); for (const shot of [1, 2]) assert.equal(run(w, { permits: ["wrap"], shot }).cargo, 0); assert.equal(run({ "2,2": g("splitter"), "2,1": crate(), "2,3": crate() }, { permits: ["wrap"] }).cargo, 30); },
  customs() { assert.equal(run({ "2,2": crate() }, { permits: ["customs"] }).cargo, 5); assert.equal(run({ "1,2": g("red"), "2,2": crate("r"), "3,2": crate("w") }, { permits: ["customs"] }).cargo, 60); },
  fragile() {
    assert.equal(run(c1, { permits: ["fragile"] }).chain, 2 + R.FRAGILE_CHAIN);
    let s = R.newRun("AAAAAA"); s.permits = ["fragile"]; s.order = 8; const [x, y] = R.dockCell(s.board.dock), far = s.board.cells.findIndex((c, i) => !c && i % 6 !== x && Math.floor(i / 6) !== y);
    s.board.cells[R.at(x, y)] = g("red"); s.board.cells[far] = g("red"); s = R.act(s, ["f"]); assert.equal(s.board.cells[R.at(x, y)], null); assert.ok(s.board.cells[far]);
  },
  bulk() { assert.equal(run({ "1,2": g("red"), "2,2": g("red"), "3,2": g("blue") }, { permits: ["bulk"] }).chain, 6); },
  light() { assert.equal(run({ "2,2": crate() }, { permits: ["light"] }).cargo, 80); },
  savings() { const s = at({ order: 1 }); for (const [permits, saved] of [[[], undefined], [["savings"], R.SAVED]]) { const n = R.act({ ...s, permits, goal: 1, score: 1 }, ["f"]); assert.equal(n.reward.saved, saved); assert.equal(n.coins, s.coins + n.reward.base + n.reward.shots + (saved || 0)); } },
  thin() { for (const [n, c] of [[R.THIN_DECK, 1 + R.THIN_CHAIN], [R.THIN_DECK + 1, 1]]) assert.equal(run({ "2,2": crate() }, { permits: ["thin"], more: { deck: Array(n).fill("mirror") } }).chain, c); },
  spectrum() { const b = { "1,2": g("prism"), "2,2": crate("g"), "1,1": crate("r"), "1,3": crate("b") }; assert.equal(run(b).chain, 2); assert.equal(run(b, { permits: ["spectrum"] }).chain, 2 + 3 * R.SPECTRUM); assert.equal(run({ ...b, "1,3": null }, { permits: ["spectrum"] }).chain, 2 + 2 * R.SPECTRUM); },
  returns() { assert.equal(run({ "2,2": crate() }, { permits: ["returns"], more: { covered: 2 } }).chain, 1 + 2 * R.RETURN_CHAIN); assert.equal(run({ "2,2": crate() }, { more: { covered: 2 } }).chain, 1); },
  backhaul() { assert.equal(run({ "2,2": g("back") }, { permits: ["backhaul"] }).chain, 2 + R.BACK_CHAIN); const b = { "2,2": g("back"), "3,2": crate() }; assert.equal(run(b).cargo, 0); assert.equal(run(b, { permits: ["backhaul"] }).cargo, 10, "the light goes on as well"); },
  split() { const b = { "1,2": g("splitter"), "2,2": crate(), "1,1": crate(), "1,3": crate() }; assert.equal(run(b).cargo, 20); assert.equal(run(b, { permits: ["split"] }).cargo, 30); },
  overtime() { let s = R.newRun("AAAAAA"); s.permits = ["overtime"]; s.order = 8; for (let i = 0; i < 3; i++) s = R.act(s, ["f"]); assert.equal(s.phase, "play"); assert.deepEqual(s.permits, []); s = R.act(s, ["f"]); assert.equal(s.phase, "lost"); },
  mystery() {
    let seen = 0; for (const seed of Array.from({ length: 30 }, (_, i) => "M" + i)) { let s = R.newRun(seed); s.permits = ["mystery"]; s.phase = "shop"; s.shop = { items: [] }; s = R.act(s, ["n"]); assert.equal([...s.hand, ...s.pile].filter(q => q === "any").length, 1); const k = s.hand.indexOf("any"), e = s.board.cells.findIndex(c => !c); if (k < 0) continue; seen++; assert.equal(R.act(s, ["p", k, e]), null); assert.equal(R.act(s, ["p", k, e, "prism"]).board.cells[e].glass, "prism"); } assert.ok(seen > 0);
  },
};
// Starts a fight. ready: changes the state after the boss has been met but before the shot. mad: puts it under half health.
const fight = (id, seed = "BBBBBB") => { const s = at({ boss: id, seed }); assert.equal(R.bossOf(s), id); assert.equal(s.plan.id, id); assert.equal(s.plan.mad, 0); return s; };
const next = (s, mad) => { s = structuredClone(s); s.score = mad ? Math.ceil(R.targetOf(s) / 2) : 0; s.goal = 1e9; if (mad) s.goal = 2 * s.score; const cells = s.board.cells; s.board.cells = cells.map(c => c?.crate ? { ...c, v: 0 } : c); s = R.act(s, ["f"]); s.board.cells = s.board.cells.map((c, i) => c?.crate ? { ...c, v: cells[i]?.v ?? 10 } : c); assert.equal(s.phase, "play"); assert.equal(s.plan.mad, mad ? 1 : 0); return s; };
const many = f => { for (let k = 0; k < 40; k++) f(R.seedFrom(R.hash("boss" + k))); };
const bossTests = {
  pallet() { many(seed => {
    let s = fight("pallet", seed); const p = s.plan, { side, i } = s.board.dock; assert.deepEqual(p.walls, [0, 1, 2, 3, 4, 5].map(x => R.at(x, p.row))); assert.equal(p.locks, undefined); if (side % 2 === 0) assert.notEqual(p.row, i); else assert.ok(Math.abs(p.row - (side === 1 ? 0 : 5)) >= 2, "two squares stay open");
    const free = p.walls.find(q => !s.board.cells[q]); if (free !== undefined) assert.equal(R.act(s, ["p", 0, free]), null, "no glass on the planks");
    if (side % 2) { const r = R.simulate(s); assert.ok(r.events.some(e => e.k === "wall" && Math.floor(e.i / 6) === p.row), "light stops at the planks"); assert.ok(!r.litCrates.some(q => Math.floor(q / 6) === p.row)); }
    s = next(s, true); assert.notEqual(s.plan.row, p.row, "the row changes"); assert.equal(s.plan.locks.length, 1); const l = s.plan.locks[0]; assert.equal(s.board.cells[l], null); assert.equal(R.act(s, ["p", 0, l]), null, "locked"); assert.ok(p.walls.every(q => R.canPlace(s, q) || s.board.cells[q] || l === q), "the first planks are gone"); }); },
  spike() { many(seed => {
    let s = fight("spike", seed); delete s.board.points; assert.equal(s.plan.cols.length, 1); const c = s.plan.cols[0], e = [0, 1, 2, 3, 4, 5].map(y => R.at(c, y)).find(q => !s.board.cells[q]); if (e === undefined) return; s.hand[0] = "mirror"; const n = R.act(s, ["p", 0, e]); assert.equal(R.act(n, ["t", e]), null, "jammed in his column");
    s.board.cells[e] = g("mirror"); const other = s.board.cells.findIndex((q, k) => !q && k % 6 !== c); s.board.cells[other] = g("red"); s = next(s, true); assert.equal(s.plan.cols.length, 2); assert.ok(s.plan.cols.includes(c), "he goes where glass can turn"); assert.equal(s.board.cells[e].rot, 1); assert.equal(R.act(s, ["t", e]), null); s.plan.cols = []; s.plan.id = "none"; }); 
    let s = fight("spike"); const e = s.board.cells.findIndex(q => !q); s.board.cells[e] = g("mirror"); s = next(s); s.boss = "ray"; s = next(s); assert.ok(R.act(s, ["t", e]), "free again on the next shot"); },
  pinch() { let s = fight("pinch"); assert.equal(s.hand.length, 4); assert.deepEqual(s.held, s.plan.took); assert.equal(s.held.length, 1); const all = [...s.hand, ...s.held].sort(); s = next(s); assert.equal(s.hand.length + s.held.length, 5); assert.deepEqual([...s.hand, ...s.held].sort(), all, "everything he held comes back"); s = next(s, true); assert.equal(s.held.length, 2); assert.equal(s.hand.length, 3); },
  swipes() {
    let s = fight("swipes"); assert.ok(!s.hand.includes("mirror")); assert.ok(s.held.every(q => q === "mirror")); const n = s.held.length, e = s.board.cells.flatMap((c, i) => c ? [] : [i]); s.hand[0] = "any"; assert.equal(R.act(s, ["p", 0, e[0], "mirror"]), null); assert.ok(R.act(s, ["p", 0, e[0], "red"]));
    s = next(s); assert.equal(s.held.length, 0); assert.ok(s.hand.filter(q => q === "mirror").length >= n, "mirrors come back for a shot");
    s.board.cells[e[0]] = g("red", 0, 1); s.board.cells[e[1]] = g("prism", 0, 5); s = next(s, true); assert.equal(s.plan.nest, "prism", "the newest piece"); assert.equal(s.board.cells[e[1]], null); assert.ok(s.board.cells[e[0]]);
    // three beams win it back
    const t = structuredClone(s); t.board = { cells: Array(36).fill(null), dock: { side: 0, i: 2 } }; t.board.cells[R.at(1, 2)] = g("prism"); t.goal = 1e9; t.shot = 0; assert.equal(R.simulate(t).ends, 3); const count = q => q.filter(x => x === "prism").length, before = count([...t.hand, ...t.held, ...t.pile]), won = R.act(t, ["f"]); assert.equal(count([...won.hand, ...won.held, ...won.pile]), before + 1);
    const u = structuredClone(t); u.board.cells = Array(36).fill(null); const lost = R.act(u, ["f"]); assert.equal(count([...lost.hand, ...lost.held, ...lost.pile]), before); },
  midnight() { let s = fight("midnight"); assert.equal(s.plan.dark, 1); assert.equal(s.plan.dim, undefined); assert.equal(s.seen.length, 0); const n = R.simulate(s).litCrates; s = next(s, true); assert.deepEqual(s.seen, s.moved.in, "the new crates show their colours"); assert.equal(s.moved.in.length, n.length); assert.ok(n.length); assert.equal(s.plan.dim, R.DIM); const far = run({ "2,2": g("mirror", 0), "2,0": g("mirror", 0), "4,0": g("mirror", 1), "4,4": crate() }, { more: { plan: { dim: 8 } } }), all = run({ "2,2": g("mirror", 0), "2,0": g("mirror", 0), "4,0": g("mirror", 1), "4,4": crate() }); assert.deepEqual([far.cargo, all.cargo], [0, 10]); assert.equal(far.events.filter(e => e.k === "fade").length, 1); assert.equal(new Set(far.events.filter(e => e.k !== "fade" && e.k !== "exit").map(e => e.i)).size, 8, "eight squares of light"); },
  ray() { let s = fight("ray"); const b = { ...s.board.dock }; assert.deepEqual(s.plan.dock, { side: b.side, i: (b.i + 1) % 6 }); s = next(s, true); assert.deepEqual(s.board.dock, { side: b.side, i: (b.i + 1) % 6 }); assert.equal(s.plan.dock.i, (b.i + 3) % 6, "two squares"); },
  brick() { many(seed => { let s = fight("brick", seed); const a = s.plan.bricks, line = R.lineOf(s.board.dock); assert.equal(a.length, 2); assert.equal(s.board.cells[a[0]].wall, 1); assert.ok(!line.slice(0, 2).includes(a[0]), "never right in front of the train"); s = next(s, true); assert.equal(s.plan.bricks.length, 3); assert.ok(s.board.cells[a[0]].wall, "his walls stay for the order"); assert.ok(s.plan.bricks.every(i => s.board.cells[i].brick && !R.canPlace(s, i))); }); },
  cerberus() { many(seed => {
    let s = fight("cerberus", seed); const h = s.plan.heads, lit = s.plan.lit; assert.equal(new Set(h).size, 3); assert.ok(s.board.cells.some((c, i) => c?.crate && i % 6 === h[lit]), "the bright column holds a crate"); s.board.cells.forEach((c, i) => { if (c?.crate) assert.equal(R.worthOf(s, i), c.v * (i % 6 === h[lit] ? 2 : h.includes(i % 6) ? 0.5 : 1)); });
    let q = next(s); assert.deepEqual(q.plan.heads, h, "the same columns"); assert.notEqual(q.plan.lit, lit, "the light moves on"); q = next(s, true); assert.notEqual(q.plan.heads[q.plan.lit], h[lit]); });
    assert.equal(run({ "1,2": crate(), "2,2": crate(), "3,2": crate() }, { more: { plan: { heads: [1, 3], lit: 0 } } }).cargo, 20 + 10 + 5); },
  ymir() { many(seed => { let s = fight("ymir", seed); assert.ok(s.plan.ice.length <= 2 && s.plan.ice.every(i => s.board.cells[i].ice)); const n = [0, 1, 2, 3, 4, 5].map(y => s.board.cells.filter((c, i) => c?.crate && !c.ice && Math.floor(i / 6) === y).length); s = next(s, true); if (Math.max(...n)) { assert.ok(s.plan.row !== undefined); assert.ok(s.board.cells.every((c, i) => Math.floor(i / 6) !== s.plan.row || !c?.crate || c.ice)); } }); },
  director() {
    let s = fight("director"); assert.equal(s.order, R.LAST); assert.equal(s.plan.half, 1, "the first shot is halved"); assert.equal(R.shotsAllowed(s), 3); s = next(s); assert.equal(s.plan.half, undefined, "the second counts in full"); assert.equal(s.plan.as, undefined);
    s = next(s, true); assert.equal(s.plan.half, 1); assert.equal(s.plan.as, "ymir"); assert.ok(s.plan.ice, "he copies a boss beaten on this run"); assert.equal(run({ "1,2": crate(), "2,2": g("express") }, { more: { plan: { half: 1 } } }).chain, 2);
    // all his glass turns after a shot, whether light hit it or not, and is then stuck for one shot
    s = fight("director"); const e = s.board.cells.findIndex(c => !c); s.board.cells[e] = g("mirror"); s = next(s); assert.equal(s.board.cells[e].rot, 1); assert.equal(R.act(s, ["t", e]), null); },
};
// What makes each area different. The Clock Tower's turning glass is tested with the Director.
test("the Timber Camp: light passes through a hollow log lengthways only, and the Ram Beam breaks one from the side", () => {
  for (const [log, side, cargo] of [[0, 0, 10], [1, 0, 0], [1, 1, 10], [0, 1, 0]]) assert.equal(run({ "2,2": { log }, [side ? "2,4" : "4,2"]: crate() }, { side }).cargo, cargo, `${log} ${side}`); assert.deepEqual(run({ "2,2": { log: 1 }, "4,2": crate() }, { powers: ["ram"] }).broken, [14]); const s = R.act({ ...R.newRun("7K3QPM"), ...pos({ "2,2": { log: 1 } }, { powers: ["ram"] }), goal: 1e9, plan: null, held: [], pile: [] }, ["f"]); assert.equal(s.board.cells[14], null);
});
test("from the second run on, the player chooses where to start", () => { many(seed => {
  assert.equal(R.newRun(seed).order, 0); const s = R.newRun(seed, "1-s0"); assert.deepEqual([s.order, s.phase, s.route, R.nextAreas(s)], [-1, "map", [], ["warehouse", "timber"]]); for (const m of [["n"], ["f"], ["g", "yard"], ["p", 0, 3]]) assert.equal(R.act(s, m), null);
  for (const a of ["warehouse", "timber"]) { const n = R.act(s, ["g", a]); assert.deepEqual([n.order, n.phase, n.area, n.route, n.hand.length], [0, "play", a, [a], 5]); assert.ok(["swipes", R.AREAS[a].boss].includes(n.boss)); } }); });
test("areas: every board has its own danger, and only its own", () => { many(seed => {
  const b = Object.fromEntries(R.AREA_IDS.map(a => [a, at({ area: a, order: R.legOf(a) * 3 + 1, seed, start: R.legOf(a) ? "" : "1-s0" }).board])), ice = q => q.cells.filter(c => c?.ice).length;
  assert.equal(b.yard.points.length, 4); assert.equal(b.forge.hot.length, 4); assert.ok(b.harbour.tide && b.harbour.cells.slice(20).filter(c => c?.crate).length >= 1); assert.ok(ice(b.pass) >= 2); assert.ok(b.tower.turn); assert.equal(b.tunnel.cells.filter(c => c?.mouth).length, 2); assert.equal(b.quarry.cells[b.quarry.rock], null);
  for (const a of R.AREA_IDS) { assert.equal(!!b[a].points, a === "yard"); assert.equal(!!b[a].hot, a === "forge"); assert.equal(!!b[a].tide, a === "harbour"); assert.equal(ice(b[a]) > 0, a === "pass"); assert.equal(b[a].rock !== undefined, a === "quarry"); assert.equal(b[a].cells.some(c => c?.mouth), a === "tunnel"); assert.equal(!!b[a].turn, a === "tower"); assert.equal(b[a].cells.filter(c => c?.log !== undefined).length, a === "timber" ? R.LOGS : 0); assert.ok(b[a].cells.filter(c => c?.crate).length >= 6); for (const i of [...(b[a].hot || []), ...(b[a].points || [])]) assert.equal(b[a].cells[i], null, "a marked square starts empty"); } }); });
test("areas: points turn glass, hot squares melt it, the tide halves the bottom row", () => {
  const fire = s => { s.goal = 1e9; return R.act(s, ["f"]); }; let s = at({ area: "yard", order: 4 }); const [p] = s.board.points, e = s.board.cells.findIndex((c, i) => !c && !s.board.points.includes(i)); s.board.cells[p] = g("mirror"); s.board.cells[e] = g("mirror"); s = fire(s); assert.equal(s.board.cells[p].rot, 1); assert.equal(R.act(s, ["t", p]), null, "stuck for a shot"); assert.equal(s.board.cells[e].rot, 0); s = fire(s); assert.ok(s.board.cells[p]);
  s = at({ area: "forge", order: 4 }); const [h] = s.board.hot, o = s.board.cells.findIndex((c, i) => !c && !s.board.hot.includes(i)); s.board.cells[h] = g("red"); s.board.cells[o] = g("red"); s = fire(s); assert.equal(s.board.cells[h], null); assert.ok(s.board.cells[o]);
  const low = shot => run({ "1,5": crate(), "2,5": crate("r", 20) }, { row: 5, shot, danger: { tide: 1 } }).cargo; assert.deepEqual([low(0), low(1), low(2), low(3)], [30, 15, 15, 30]);
});
test("a run crosses five areas, by the way the player picks, and nothing is ever closed", () => {
  assert.deepEqual(Object.keys(R.AREAS), R.AREA_IDS); assert.equal(R.LEGS.flat().length, 9); assert.deepEqual(R.LEGS.flat().sort(), [...R.AREA_IDS].sort()); assert.equal(R.ORDERS, 15);
  const on = (q, ...m) => { for (const x of m) { q = R.act(q, x); assert.ok(q, x.join()); delete q.goal; } return q; };
  for (const pick of [0, 1]) { let s = { ...at({ order: 2, boss: "pallet" }), goal: 1, plan: null, score: 1 }; s = on(s, ["f"], ["o"], ["n"]); assert.equal(R.act(s, ["n"]), null); s.ray = 0; const way = ["warehouse"];
    for (let leg = 1; leg < 5; leg++) { assert.equal(s.phase, "map"); assert.deepEqual(R.nextAreas(s), R.LEGS[leg]); for (const a of R.AREA_IDS) if (!R.LEGS[leg].includes(a)) assert.equal(R.act(s, ["g", a]), null, a); const to = R.LEGS[leg].at(-1 - pick) || R.LEGS[leg][0]; s = on(s, ["g", to]); way.push(to); assert.deepEqual([s.order, s.area, R.bossOf(s)], [leg * 3, to, null]); s = { ...s, order: leg * 3 + 2, phase: "map" }; }
    assert.deepEqual(s.route, way); assert.equal(R.act(s, ["g", "tower"]), null, "the line ends there"); }
});
test("beating an area's boss gives his lamp part for the rest of the run, or coins if it is already there", () => {
  for (const id of ["pallet", "spike", "pinch", "cerberus", "ymir", "brick", "midnight"]) { const s = { ...at({ boss: id }), goal: 1, score: 1 }, p = R.AREAS[s.area].power, n = R.act(s, ["f"]); assert.deepEqual([n.phase, n.powers, n.reward.part, n.reward.twice], ["won", [p], p, undefined]); const m = R.act({ ...s, powers: [p] }, ["f"]); assert.deepEqual([m.powers, m.reward.part, m.reward.twice, m.coins], [[p], undefined, R.TWICE, n.coins + R.TWICE]); }
  const guest = R.act({ ...at({ boss: "swipes" }), goal: 1, score: 1 }, ["f"]); assert.deepEqual(guest.powers, ["ram"], "a guest holds the same part");
  const end = R.act({ ...at({ boss: "director" }), goal: 1, score: 1 }, ["f"]); assert.deepEqual([end.phase, end.powers], ["champion", []]);
});
test("Loading Arm and Ghost Boiler", () => {
  let s = { ...R.newRun("7K3QPM"), hand: Array(5).fill("red"), powers: ["arm"], goal: 1e9 }; const f = s.board.cells.flatMap((c, i) => c ? [] : [i]); for (let i = 0; i < 4; i++) { s = R.act(s, ["p", 0, f[i]]); assert.ok(s); } assert.equal(R.act(s, ["p", 0, f[4]]), null); assert.equal(R.placeMax(s), 4); assert.equal(run({}, { powers: ["ghost"] }).chain, 1 + R.GHOST_CHAIN);
});
test("the Old Quarry: a rock falls where it was marked, breaks glass and stays; the Ram Beam can clear it", () => { many(seed => {
  let s = { ...at({ area: "quarry", order: 10, seed }), goal: 1e9 }; const i = s.board.rock; assert.ok(!s.board.cells[i]); s.board.cells[i] = g("red"); s = R.act(s, ["f"]); assert.deepEqual([s.board.cells[i].rock, s.board.cells[i].wall], [1, 1]); const j = s.board.rock; assert.ok(j !== i && !s.board.cells[j]?.crate && !s.board.cells[j]?.wall, "the next one is marked at once"); s = R.act(s, ["f"]); assert.ok(s.board.cells[j].rock); assert.equal(s.board.rock, undefined, "none before the last shot, which ends the order"); });
  const s = at({ boss: "brick" }); assert.equal(s.board.rock, undefined, "Baron Brick builds walls enough"); assert.deepEqual(run({ "1,2": { wall: 1, rock: 1 } }, { powers: ["ram"] }).broken, [R.at(1, 2)]); });
test("the Long Tunnel: light goes in one mouth and out of the other, the same way", () => {
  const r = run({ "1,2": { mouth: 1 }, "2,2": crate("w", 99), "3,0": { mouth: 1 }, "4,0": crate() }); assert.equal(r.cargo, 10); assert.deepEqual(r.events.filter(e => e.k === "tunnel").map(e => [e.i, e.to, e.d]), [[R.at(1, 2), R.at(3, 0), 0]]); assert.ok(run({ "1,2": { mouth: 1 }, "0,2": { mouth: 1 }, "3,2": g("back") }).ticks < 60);
  many(seed => { const s = { ...at({ area: "tunnel", order: 10, seed }), goal: 1e9 }, m = q => q.board.cells.flatMap((c, i) => c?.mouth ? [i] : []); assert.equal(m(s).length, 2); assert.equal(R.act(s, ["p", 0, m(s)[0]]), null); assert.deepEqual(m(R.act(s, ["f"])), m(s), "they never move"); }); });
/* ---------- The fork, the workshop and the people on the platform ---------- */
const forks = f => many(seed => { for (const o of [3, 6, 9, 12]) { const s = R.act({ ...at({ order: o, seed, start: "b-s0" }), phase: "shop", bonus: 0, coins: 9, shop: { items: [] } }, ["n"]); assert.equal(s.phase, "fork"); f(s, o); } });
test("the fork: after the first order of every area but the first, a beast or a quiet stop", () => {
  for (const o of [0, 1, 4]) assert.notEqual(R.act({ ...at({ order: o }), phase: "shop", shop: { items: [] } }, ["n"]).phase, "fork"); const kinds = new Set();
  forks((s, o) => { const [rush, calm] = s.fork; kinds.add(calm.who || calm.id); assert.ok(R.AREAS[s.area].beasts.includes(rush.who)); const n = R.act(s, ["y", 0]); assert.equal(R.bossOf(n), rush.who); assert.equal(n.plan.id, rush.who); assert.equal(n.order, o + 1); assert.equal(R.targetOf(n), Math.round(R.TARGETS[o + 1] * R.WILD / 10) * 10); const won = R.act({ ...n, score: 1e9 }, ["f"]); assert.ok(won.permits.includes(rush.prize)); assert.ok(won.beaten.includes(rush.who)); assert.equal(won.reward.prize, rush.prize); assert.equal(R.targetOf(R.act(R.act(won, ["o"]), ["n"])), R.TARGETS[o + 2], "only for one order");
    const full = R.act({ ...n, score: 1e9, permits: R.PERMIT_IDS.slice(0, R.PERMIT_MAX) }, ["f"]); assert.deepEqual([full.reward.way, full.permits.length], [R.WILD_COINS, R.PERMIT_MAX], "coins when there is no room"); const c = R.act(s, ["y", 1]); assert.equal(c.phase, calm.id); assert.equal(R.act(s, ["y", 2]), null); assert.equal(R.act(s, ["n"]), null); });
  assert.deepEqual([...kinds].sort(), ["work", ...R.EVENT_IDS].sort(), "all of them turn up");
});
test("the workshop polishes one piece for good, or both halves of a pair", () => { forks(s => { if (s.fork[1].id !== "work") return; s.deck.push("cross", "cross"); s = R.act(s, ["y", 1]); const n = R.act(s, ["u", 0]); assert.equal(n.deck[0], s.deck[0] + "+"); assert.equal(n.phase, "play"); assert.equal(R.targetOf(n), R.TARGETS[n.order]); assert.equal(R.act({ ...s, deck: ["mirror+"] }, ["u", 0]), null, "not twice"); assert.equal(R.act(s, ["u", 99]), null); const x = R.act(s, ["u", s.deck.indexOf("cross")]); assert.deepEqual(x.deck.slice(-2), ["cross+", "cross+"]); }); });
test("polished glass gives four more, and is the same piece in every other way", () => { for (const id of R.GLASS_IDS) { const b = up => ({ "1,2": { ...g(id), ...(up ? { up: 1 } : {}), ...(id === "signal" ? { stock: 0 } : {}) }, "2,2": crate() }), a = run(b(0)), c = run(b(1)); assert.equal(c.chain, id === "header" ? (1 + R.POLISH) * R.HEADER : a.chain + R.POLISH, id); assert.equal(c.cargo, a.cargo, id); } let s = { ...R.newRun("7K3QPM"), hand: ["mirror+", "red"] }; const e = s.board.cells.findIndex(c => !c); s = R.act(s, ["p", 0, e]); assert.deepEqual([s.board.cells[e].glass, s.board.cells[e].up], ["mirror", 1]); assert.ok(R.act(s, ["t", e])); });
test("the people on the platform keep their word", () => { const met = new Set(); forks(s => { const q = s.fork[1]; if (q.id !== "event") return; s = R.act(s, ["y", 1]); const [a, b] = [R.act(s, ["e", 0]), R.act(s, ["e", 1])], less = (x, y, g) => y.deck.filter(k => k === g).length - x.deck.filter(k => k === g).length; met.add(q.who); assert.ok(a && b); for (const n of [a, b]) { assert.equal(n.phase, "play"); assert.ok(n.told.includes(q.who)); } assert.equal(R.act(s, ["e", 2]), null);
  if (q.who === "trunk") { assert.ok(R.shiny(q.g)); assert.ok(less(s, a, q.g) >= 1); assert.equal(b.coins, s.coins + 4); } if (q.who === "blower") { assert.deepEqual([less(s, a, "mirror"), less(s, a, "mirror+")], [-2, 2]); assert.deepEqual([less(s, b, "mirror"), b.deck.length], [-2, s.deck.length - 2]); }
  if (q.who === "bet") { assert.equal(R.targetOf(a), Math.round(R.TARGETS[a.order] * 1.3 / 10) * 10); const w = R.act({ ...a, score: 1e9 }, ["f"]); assert.equal(w.reward.way, 8); assert.equal(b.coins, s.coins + 2); assert.equal(R.targetOf(b), R.TARGETS[b.order]); } if (q.who === "pedlar") { assert.deepEqual([a.coins, a.permits.at(-1)], [s.coins - 3, q.p]); assert.equal(R.act({ ...s, coins: 2 }, ["e", 0]), null); assert.equal(b.coins, s.coins + 2); } if (q.who === "tinker") { assert.deepEqual([less(s, a, "splitter"), less(s, a, "prism"), b.coins], [-1, 1, s.coins + 3]); } if (q.who === "safe") { assert.equal(a.permits.at(-1), q.p); assert.equal(less(s, a, "mirror"), 2); assert.equal(b.coins, s.coins + 3); } if (q.who === "porter") { assert.equal(a.swaps, 3); assert.equal(b.coins, s.coins + 5); assert.equal(b.swaps, 2); } }); assert.equal(met.size, R.EVENT_IDS.length); });
/* ---------- What the player opens by travelling ---------- */
test("distance opens glass, permits and engines one at a time, and never makes the shop show what is not open", () => {
  assert.deepEqual(R.TRACK.map(q => q[0]), R.TRACK.map(q => q[0]).sort((a, b) => a - b)); assert.equal(R.openAt(0), 0); assert.equal(R.openAt(39), 0); assert.equal(R.openAt(40), 1); assert.equal(R.openAt(1e6), R.TRACK.length); assert.equal(R.glassPool(0).length, 12); assert.equal(R.permitPool(0).length, 12); assert.deepEqual([R.glassPool(R.TRACK.length), R.permitPool(R.TRACK.length), R.engineList(R.TRACK.length)], [R.GLASS_IDS.filter(g => !R.isRare(g)), R.PERMIT_IDS.filter(p => !R.isRare(p)), R.ENGINE_IDS]);
  for (let open = 0; open <= R.TRACK.length; open++) for (let k = 0; k < 40; k++) for (const it of R.makeShop({ ...R.newRun(R.seedFrom(R.hash("sh" + k)), R.startText({ open })), order: k % 15 }).items) assert.ok((it.kind === "glass" ? [...R.glassPool(open), "header"] : it.kind === "action" ? R.ACTION_IDS : [...R.permitPool(open), ...R.PERMIT_IDS.filter(p => R.PERMITS[p].rare)]).includes(R.base(it.id)), it.id);
  assert.equal(R.act({ ...R.newRun("7K3QPM"), hand: ["any"] }, ["p", 0, R.newRun("7K3QPM").board.cells.findIndex(c => !c), "dye"]), null, "nor does Mystery load");
});
test("engines: twelve pieces each, and the permit that comes with them", () => { for (const e of R.ENGINE_IDS) { const E = R.ENGINES[e], s = R.newRun("7K3QPM", R.startText({ open: R.TRACK.length, engine: e })); assert.equal(E.deck.length, e === "rocket" ? 11 : 12); assert.deepEqual(s.deck, [...E.deck, ...R.START_ACTIONS]); assert.deepEqual(s.permits, E.permit ? [E.permit] : []); assert.ok(s.hand.length === 5); } });
test("medals: each one for what its card says, and only once", () => {
  const w = (more = {}) => ({ medals: [], beat: {}, lit: [], ...more }), got = (pre, w0 = w(), over) => { const post = R.act(pre, ["f"]); return medalsFor(w0, { sim: R.simulate(pre), pre, post, over }); }, win = q => ({ ...q, goal: 1, score: 1 }), order = (n, more = {}) => ({ ...at({ order: n }), ...more }), lay = (s, cells) => ({ ...s, ...pos(cells), beaten: [], order: s.order, plan: null, pile: [], held: [], goal: 1e9 }), base = R.newRun("7K3QPM");
  assert.deepEqual(got(win(base)), ["ship"]); assert.deepEqual(got(win(base), w({ medals: ["ship"] })), []); assert.deepEqual(got(win(order(3))), ["ship", "once"]); assert.deepEqual(got(win(order(1))), ["ship"]); assert.ok(!got(win({ ...order(3), shot: 1 })).includes("once"));
  assert.ok(got(win(at({ boss: "pallet" }))).includes("boss")); assert.ok(got(win({ ...at({ boss: "pallet" }), deck: Array(10).fill("red") })).includes("light")); assert.ok(!got(win(at({ boss: "pallet" }))).includes("light")); { const g = got(win(at({ boss: "griffin" }))); assert.ok(g.includes("beast") && !g.includes("boss")); }
  const end = win(at({ boss: "director" })); assert.deepEqual(["dawn", "steam", "late"].filter(k => got(end).includes(k)), ["dawn", "steam"]); assert.deepEqual(["dawn", "steam", "late"].filter(k => got({ ...end, easy: 1 }).includes(k)), ["dawn"]); assert.ok(got({ ...end, level: 3 }).includes("late")); assert.deepEqual([[{ level: 5 }, false], [{ level: 6 }, true], [{ level: 6, easy: 1 }, false]].map(([q]) => got({ ...end, ...q }).includes("final")), [false, true, false]);
  for (const [v, want] of [[999, []], [1000, ["bright"]], [10000, ["bright", "blind"]], [999999, ["bright", "blind"]], [1000000, ["bright", "blind", "million"]]]) assert.deepEqual(got(lay(base, { "1,2": crate("w", v) })), want); assert.deepEqual(got(lay(base, { "1,2": g("prism"), "1,1": crate("r"), "2,2": crate("g"), "1,3": crate("b") })), ["rainbow"]); assert.deepEqual(got(lay(base, { "1,2": g("prism"), "1,1": crate("g"), "2,2": crate("r"), "1,3": crate("b") })), []);
  assert.deepEqual(got({ ...lay(base, { "1,2": { ...g("signal"), stock: 38 } }) }), ["chain"]); assert.deepEqual(got({ ...lay(base, {}), permits: R.PERMIT_IDS.slice(0, 5) }), ["paper"]); assert.deepEqual(got(lay(base, {}), w({ lit: [...R.AREA_IDS] })), ["line"]); assert.deepEqual(got(lay(base, {}), w({ beat: Object.fromEntries(R.BEASTS.map(b => [b, 1])) })), ["zoo"]); assert.deepEqual(got(lay(base, {}), w(), { mode: "daily" }), ["daily"]);
});
test("exclusive cards: only in the shops past the first area, never from anyone else", () => {
  const rare = [...R.GLASS_IDS, ...R.PERMIT_IDS].filter(R.isRare); assert.deepEqual(rare, ["header", "ticket", "glazier", "heavy", "crew", "boiler"]); assert.ok(R.isRare("header+") && !R.isRare("mirror+")); assert.ok(!R.glassPool(19).some(R.isRare) && !R.permitPool(19).some(R.isRare));
  const seen = {}; let late = 0; for (let k = 0; k < 900; k++) for (const order of [0, 1, 2, 3, 8, 13]) { const s = { ...R.newRun(R.seedFrom(R.hash("rare" + k)), "0-s0"), order, phase: "shop", shop: null }, all = R.makeShop(s); assert.equal(all.items.length, 5); assert.ok(!R.isRare(all.trade)); const got = all.items.map(i => i.id).filter(R.isRare); if (order < 3) assert.deepEqual(got, []); else { late++; for (const id of got) seen[R.base(id)] = (seen[R.base(id)] || 0) + 1; } }
  assert.deepEqual(Object.keys(seen).sort(), [...rare].sort()); assert.ok(Math.abs(seen.header / late - R.HEADER_IN) < 0.03, seen.header / late); assert.ok(Math.abs((late && Object.entries(seen).filter(([k]) => k !== "header").reduce((n, [, v]) => n + v, 0) / late) - R.RARE_IN) < 0.03);
});
test("scores that break the scale stay whole numbers under a thousand million, as high as the leaderboards go", () => {
  const b = { "0,2": { ...g("signal"), stock: 900 } }; for (const x of [1, 2, 3, 4]) b[`${x},2`] = g("header", x); b["5,2"] = g("back"); const s = { ...run(b).events && R.newRun("7K3QPM"), ...pos(b), permits: ["boiler", "round", "jit"], steam: 14, shot: 2, goal: 1e9, plan: null, placed: 1, did: 1, total: 5, pile: [], held: [] }; s.board.cells[R.at(4, 2)] = crate("w", 30); s.board.cells[R.at(3, 2)].up = 1;
  const r = R.simulate(s); assert.ok(r.score > 1e6 && r.score <= R.TOP, r.score); assert.ok([r.chain, r.rawChain, r.score].every(Number.isSafeInteger)); const huge = { ...s, board: { ...s.board, cells: s.board.cells.map(c => c?.glass === "signal" ? { ...c, stock: 9e8 } : c) } }, q = R.simulate(huge); assert.deepEqual([q.chain, q.score], [R.TOP, R.TOP]); const n = R.act(huge, ["f"]); assert.deepEqual([n.total, n.best], [R.TOP, R.TOP]);
});
test("the Timetable: each level adds one rule and keeps the others", () => {
  const on = (level, order = 0) => ({ ...R.newRun("7K3QPM", R.startText({ level })), order }), walls = l => { let n = 0; many(seed => { n += R.newRun(seed, R.startText({ level: l })).board.cells.filter(c => c?.wall).length; }); return n / 40; }; assert.equal(R.targetAt(on(0), 1), 180); for (let l = 1; l <= 6; l++) assert.equal(R.targetAt(on(l), 1), l < 6 ? 230 : 340); assert.deepEqual([1, 2, 6].map(l => on(l).swaps), [2, 1, 1]); assert.deepEqual([2, 3].map(l => R.costIn(on(l), "red")), [3, 4]); assert.ok(Math.abs(walls(4) - walls(3) - 1) < 0.2); assert.deepEqual([4, 5].map(l => on(l).deck.length), [14, 16]); assert.ok(R.targetAt(on(6), 14) === R.targetAt(on(5), 14) && R.targetAt(on(6), 13) > R.targetAt(on(5), 13) * 1.4); assert.equal(R.readStart("0-s7"), null);
});
test("guests, and Runaway Ray's bonus fight", () => {
  const met = new Set(); for (let k = 0; k < 200; k++) { const seed = R.seedFrom(R.hash("guest" + k)), a = R.newRun(seed), b = R.newRun(seed, "3-s0"); assert.equal(a.boss, "pallet", "a new player meets the area's own boss"); assert.equal(a.ray, 0); met.add(b.boss); met.add("ray" + b.ray); } assert.deepEqual([...met].sort(), ["pallet", "ray0", "ray1", "ray2", "ray3", "swipes"]);
  let s = { ...R.newRun("BONUS2", "3-s0"), ray: 1, phase: "map", order: 2 }; s = R.act(s, ["g", "yard"]); assert.equal(s.bonus, 1); assert.equal(R.bossOf(s), "ray"); assert.ok(!s.board.points); const won = R.act({ ...s, goal: 1, score: 1 }, ["f"]); assert.equal(won.phase, "won"); assert.equal(won.reward.base, R.BONUS); assert.equal(won.powers.length, 0, "no lamp part"); assert.equal(R.act(won, ["o"]).order, 3);
  s.goal = 1e9; for (let i = 0; i < 3; i++) s = R.act(s, ["f"]); assert.equal(s.phase, "missed"); s = R.act(s, ["o"]); assert.equal(s.phase, "play"); assert.equal(s.order, 3); assert.equal(s.bonus, 0); assert.equal(R.bossOf(s), null);
  let twice = 0; for (let k = 0; k < 60; k++) { const { state: z } = playRun(R.seedFrom(R.hash("sw" + k)), { start: "5-s0", skill: 0.6 }); if (z.beaten.filter(b => b === "swipes").length > 1) twice++; } assert.equal(twice, 0, "never the same guest twice in a run");
});
test("the start of a run is a short text that cannot be made up", () => {
  assert.equal(R.startText(), "0-s0"); assert.equal(R.startText({ open: 13, part: "fog", engine: "convoy", level: 3 }), "dfc3"); assert.equal(R.startText({ easy: 1 }), "0-se"); assert.deepEqual(R.readStart(""), R.readStart("0-s0"));
  for (let open = 0; open <= R.TRACK.length; open++) for (const part of [null, ...R.POWERS]) for (const engine of R.engineList(open)) for (const level of [0, 6]) assert.deepEqual(R.readStart(R.startText({ open, part, engine, level })), { open, part, engine, level, easy: false, endless: false });
  for (const bad of ["0", "0-s", "0-s00", "k-s0", "0zs0", "0-z0", "0-p0", "3-p0", "c-c0", "0-s7", "0-sy", "rk:rk", "*:"]) { assert.equal(R.readStart(bad), null, bad); assert.equal(R.newRun("AAAAAA", bad), null); }
  const a = playRun("STARTS".replace(/[ILOU]/g, "A"), { start: "dte2", skill: 0.5 }); assert.deepEqual(R.replay(a.state.seed, a.moves, "dte2"), a.state);
});
test("a boss's plan is the same for everyone, and only bosses have one", () => { const a = R.newRun("PLAN01"); assert.equal(a.plan, null); for (const id of R.BOSSES) assert.deepEqual(fight(id).plan, fight(id).plan); });
test("ice needs two hits, or one of red", () => {
  const f = { ...crate("g"), ice: 1 }; let r = run({ "2,2": f, "3,2": crate() }); assert.equal(r.cargo, 10); assert.deepEqual(r.thawed, [R.at(2, 2)]); assert.equal(run({ "1,2": g("red"), "2,2": f }).cargo, 10); assert.equal(run({ "2,2": f, "4,2": g("back") }).cargo, 10, "there and back");
});
Object.assign(bossTests, beastTests);
for (const [kind, ids, tests] of [["glass", R.GLASS_IDS, glassTests], ["permit", R.PERMIT_IDS, permitTests], ["boss", [...R.BOSSES, ...R.BEASTS], bossTests]]) {
  test(`there is a test for every ${kind}`, () => assert.deepEqual(Object.keys(tests).sort(), [...ids].sort()));
  for (const id of ids) test(`${kind}: ${id}`, tests[id]);
}

test("light can never loop for ever", () => { assert.ok(run({ "0,2": g("mirror", 1), "0,3": crate(), "0,4": g("back"), "0,1": g("back") }).ticks < 60); });
test("a new order starts with an empty board", () => {
  const { moves } = playRun("CLEAN1", { skill: 0.3 });
  let s = R.newRun("CLEAN1");
  for (const m of moves) { s = R.act(s, m); if (/[ngo]/.test(m[0]) && s.phase === "play") assert.ok(!s.board.cells.some(c => c?.glass)); }
  assert.ok(!R.newRun("CLEAN1").board.cells.some(c => c?.glass));
});
test("only three pieces a shot, never onto a full square, two swaps", () => {
  let s = { ...R.newRun("CCCCCC"), hand: Array(5).fill("red") }; const free = s.board.cells.flatMap((c, i) => c ? [] : [i]), full = s.board.cells.findIndex(c => c);
  assert.equal(R.act(s, ["p", 0, full]), null);
  for (let i = 0; i < 3; i++) s = R.act(s, ["p", 0, free[i]]);
  assert.equal(R.act(s, ["p", 0, free[3]]), null);
  s = R.newRun("CCCCCC"); s = R.act(R.act(s, ["s"]), ["s"]); assert.equal(R.act(s, ["s"]), null); assert.equal(s.hand.length, 5);
});
test("same seed and moves always give the same run", () => {
  for (const seed of ["DDDDDD", "EEEEEE", "FFFFFF"]) { const a = playRun(seed, { skill: 0.5 }); assert.deepEqual(R.replay(seed, a.moves), a.state); }
});
test("no permit or piece breaks the engine", () => {
  for (let i = 0; i < 150; i++) {
    const r = R.rng("fuzz" + i), cells = {};
    for (let k = 0; k < 14; k++) cells[`${Math.floor(r() * 5)},${Math.floor(r() * 5)}`] = r() < 0.7 ? g(R.GLASS_IDS[Math.floor(r() * R.GLASS_IDS.length)], Math.floor(r() * 2), k) : crate("rgbw"[Math.floor(r() * 4)]);
    const o = run(cells, { permits: R.PERMIT_IDS.filter(() => r() < 0.4), shot: Math.floor(r() * 3), side: Math.floor(r() * 4) });
    assert.ok(Number.isFinite(o.score) && o.ticks < 500);
  }
});
test("challenge codes survive typing mistakes, and carry how their maker started", () => {
  const code = R.challengeCode("7K3QPM", 48210, "dte2"), want = { seed: "7K3QPM", score: 48210, start: "dte2" }; assert.equal(code.length, 19);
  assert.deepEqual(R.readCode(code), want);
  assert.deepEqual(R.readCode(" " + code.toLowerCase().replace(/-/g, " ")), want);
  assert.equal(R.readCode(code.slice(0, -1) + (code.endsWith("0") ? "1" : "0")), null);
  assert.equal(R.readCode("hello"), null); assert.deepEqual(R.readCode("K8K461-000VRE-N5"), { old: 1 }); assert.deepEqual(R.readCode("7K3QPM-00000M-6MX"), { old: 1 }, "from version 4"); assert.equal(R.readCode("7K3QPM-00000M-6MY"), null);
  for (const start of ["", "0-s0", "4fp6", "dgc0"]) assert.equal(R.readCode(R.challengeCode("7K3QPM", 5, start)).start, start || "0-s0");
});
test("daily runs: the same engine and lamp part for everyone, not always the same ones", () => {
  const all = new Set(); for (let d = 1; d < 400; d++) { const start = R.dailyStart(R.dailySeed("day" + d)), q = R.readStart(start); assert.ok(q.part && q.open === R.TRACK.length && !q.easy && q.level >= 1 && q.level <= R.DAILY_LEVELS); all.add(start.slice(0, 3)); } assert.equal(all.size, R.ENGINE_IDS.length * R.POWERS.length, "every engine with every part");
});
test("Ram Beam: the first wall each shot breaks for good, multiplier +5", () => {
  const cells = { "1,2": wall(), "2,2": wall(), "3,2": crate() }, r = run(cells, { powers: ["ram"] }); assert.equal(r.chain, 6); assert.deepEqual(r.broken, [R.at(1, 2)]); assert.equal(r.cargo, 0);
  assert.equal(run({ "1,2": wall(), "3,2": crate() }, { powers: ["ram"] }).score, 60); assert.equal(run({ "1,2": wall(), "3,2": crate() }).score, 0);
  const s = at({ order: 1, start: "0rs0" }); s.board.cells.fill(null); s.board.dock = { side: 0, i: 2 }; s.board.cells[R.at(1, 2)] = wall(); s.board.cells[R.at(3, 2)] = crate("w", 1); const n = R.act(s, ["f"]); assert.ok(!n.board.cells[R.at(1, 2)]?.wall); assert.deepEqual(n.cargo, ["w1"], "and the light went through");
});
test("Fog Lamp: crates beside the light pay a third, once each, and lit ones pay in full only", () => {
  const r = run({ "2,1": crate("w", 20), "2,3": crate("r", 10), "2,0": crate(), "3,2": crate() }, { powers: ["fog"] }); assert.equal(r.cargo, 7 + 4 + 10); assert.equal(r.events.filter(e => e.k === "fog").length, 2);
});
test("Heat Beam: white light counts as red and thaws ice at once; Customs is not fooled", () => {
  assert.equal(run({ "2,2": crate("r") }, { powers: ["heat"] }).cargo, 20); assert.equal(run({ "2,2": crate("b") }, { powers: ["heat"] }).cargo, 10); assert.equal(run({ "2,2": crate("w") }, { powers: ["heat"] }).cargo, 10);
  assert.equal(run({ "2,2": { ...crate("b"), ice: 1 } }, { powers: ["heat"] }).cargo, 10); assert.equal(run({ "2,2": { ...crate("b"), ice: 1 } }).cargo, 0);
  assert.equal(run({ "2,2": crate("r") }, { powers: ["heat"], permits: ["customs"] }).cargo, 10);
});
test("Switch Key: once an order, any open side, and undo gives it back", () => {
  for (const seed of ["7K3QPM", "AREA22", "BOSS01"]) { const s = R.newRun(seed, "0ks0"), here = s.board.dock.side; assert.equal(R.act(s, ["k", here]), null); assert.equal(R.act(s, ["k", 7]), null);
    for (let d = 0; d < 4; d++) { if (d === here) continue; const n = R.act(s, ["k", d]); assert.equal(n.board.dock.side, d); assert.ok(!n.board.cells[R.at(...R.dockCell(n.board.dock))]?.wall); assert.ok(R.canUndo(n)); assert.equal(R.act(n, ["k", (d + 1) % 4]), null, "only once"); n.goal = 1e9; const m = R.act(n, ["f"]); assert.equal(m.board.dock.side, d, "the train stays there"); assert.equal(R.act(m, ["k", here]), null, "still only once"); } }
  assert.equal(R.act(R.newRun("7K3QPM"), ["k", 1]), null, "not without the power");
});
test("Twin Headlight: one shot an order, from the other side, cargo but no multiplier", () => {
  const cells = { "0,2": g("green"), "1,2": wall(), "3,2": g("express"), "2,2": crate() }; assert.equal(run(cells).score, 0);
  const r = run(cells, { more: { twin: 1 } }); assert.equal(r.cargo, 10); assert.equal(r.chain, 2, "only the first light's glass counts");
  const s = { ...R.newRun("7K3QPM", "0ts0"), goal: 1e9 }, n = R.act(s, ["w"]); assert.equal(n.twin, 1); assert.ok(R.canUndo(n)); assert.equal(R.act(n, ["w"]), null); const m = R.act(n, ["f"]); assert.equal(m.twin, 0); assert.equal(R.act(m, ["w"]), null, "once an order"); assert.equal(R.act(R.newRun("7K3QPM"), ["w"]), null);
});

test("whole runs with powers replay to the same score", () => { for (const start of ["0rs0", "dfc0", "4ts3", "dke6", "dape"]) for (let i = 0; i < 6; i++) { const seed = R.seedFrom(R.hash("pw" + start + i)), r = playRun(seed, { skill: 0.6, start }), again = R.replay(seed, r.moves, start); assert.equal(again.total, r.state.total); assert.equal(again.phase, r.state.phase); } });
test("daily seed is fixed for a day and changes the next", () => {
  assert.equal(R.dailySeed("2027-01-01"), R.dailySeed("2027-01-01"));
  assert.notEqual(R.dailySeed("2027-01-01"), R.dailySeed("2027-01-02"));
});
test("the lesson can always find a useful first step", () => { assert.ok(bestStep(R.newRun("GGGGGG")).score > 0); });
test("the shop: buying, selling, new stock and removing a piece", () => {
  let s = R.newRun("SHOPPE"); s.phase = "won"; s = R.act(s, ["o"]); s.coins = 50; const it = s.shop.items;
  let n = R.act(s, ["b", 0]); assert.equal(n.coins, 50 - it[0].cost); assert.ok(n.deck.length > s.deck.length); assert.equal(R.act(n, ["b", 0]), null);
  n = R.act(n, ["b", 3]); assert.deepEqual(n.permits, [it[3].id]); const c = n.coins; n = R.act(n, ["v", 0]); assert.equal(n.coins, c + R.sellPrice(it[3].id)); assert.deepEqual(n.permits, []);
  n = R.act(n, ["r"]); assert.equal(n.shop.rolls, 1); n = R.act(n, ["x", 0]); assert.equal(R.act(n, ["x", 0]), null); s.coins = 0; assert.equal(R.act(s, ["b", 0]), null);
});
test("the lesson board: one mirror ships the first order in one shot", () => { const s = R.newRun(PRACTICE), b = bestStep(s); let n = s; for (const m of b.move) n = R.act(n, m); assert.equal(s.hand[b.move[0][1]], "mirror"); assert.equal(R.act(n, ["f"]).phase, "won"); });
test("name filter", () => { assert.ok(nameOk("Mark")); assert.ok(nameOk("Оля")); assert.ok(!nameOk("")); assert.ok(!nameOk("x".repeat(15))); assert.ok(!nameOk("sh1t")); });

test("the tutorial's sums are the ones it tells the player", () => {
  let s = startState(); const go = (...m) => { for (const x of m) { s = R.act(s, x); assert.ok(s); } return s; };
  assert.equal(go(["f"]).last.score, 20); go(["p", 0, 16]); assert.equal(R.simulate(s).cargo, 0, "the mirror first points the wrong way"); go(["t", 16]); go(["f"]); assert.deepEqual(s.last, { score: 80, cargo: 40, chain: 2 });
  assert.equal(R.simulate(s).cargo, 0, "the red crates have shipped"); go(["t", 16]); assert.equal(R.simulate(s).cargo, 40, "and the new ones are the other way"); assert.equal(s.hand[0], "red"); assert.equal(s.phase, "play"); go(["p", 0, 14], ["f"]); assert.equal(s.last.score, 240); assert.equal(s.phase, "won");
});

test("the Relaxed ride: lower targets, the same boards, and only where it was chosen", () => {
  const a = R.newRun("BCBQSM", "5rs0"), b = R.newRun("BCBQSM", "5rse"); assert.equal(b.easy, 1); assert.equal(a.easy, undefined); assert.deepEqual([b.board, b.hand, b.powers], [a.board, a.hand, a.powers]); assert.equal(R.TARGETS.length, 15); assert.equal(R.EASY.length, 15); R.TARGETS.forEach((t, i) => { assert.ok(R.EASY[i] < t); assert.equal(R.targetAt(b, i), R.EASY[i]); assert.equal(R.targetAt(a, i), t); });
  for (const T of [R.TARGETS, R.EASY]) assert.ok(T.every((t, i) => !i || t > T[i - 1])); for (let d = 0; d < 40; d++) assert.equal(R.newRun("BCBQSM", R.dailyStart("day" + d)).easy, undefined); assert.equal(R.newRun("BCBQSM", R.readCode(R.challengeCode("BCBQSM", 500, "5rse")).start).easy, undefined);
});
// Random boards with random glass, permits and powers. Used to check promises that must hold on every board.
const wild = (n, powers, fn) => { const r = R.rng("wild" + powers), pick = a => a[Math.floor(r() * a.length)]; for (let k = 0; k < n; k++) { const boss = r() < 0.45 ? pick([...R.BOSSES, ...R.BEASTS]) : undefined, s = at({ ...(boss ? { boss } : { order: pick([1, 4, 7]), area: pick(R.AREA_IDS) }), seed: R.seedFrom(Math.floor(r() * 2 ** 30)) }), c = s.board.cells; s.permits = R.PERMIT_IDS.filter(() => r() < 0.3); s.powers = [...powers, ...R.POWERS.filter(p => !powers.includes(p) && r() < 0.35)]; s.shot = Math.floor(r() * 3); for (let j = 0; j < 9; j++) { const i = Math.floor(r() * 25); if (!c[i]) { const g = pick(R.GLASS_IDS); c[i] = { glass: g, rot: Math.floor(r() * R.GLASS[g].rot), n: j, stock: 20, ...(r() < 0.3 ? { up: 1 } : {}) }; } } fn(s, k); } };
test("the Twin Headlight never lowers a score, and adds no multiplier", () => {
    let more = 0; wild(12000, ["twin"], (s, k) => { const a = R.simulate({ ...s, twin: 0 }), b = R.simulate({ ...s, twin: 1 }), why = JSON.stringify([k, s.permits, s.powers, s.boss]); assert.ok(b.score >= a.score, `${a.score} fell to ${b.score}: ${why}`); assert.equal(b.rawChain, a.rawChain, why); more += b.score > a.score; }); assert.ok(more > 4000, "and it usually helps: " + more);
});
test("the Fog Lamp does not reach into boarded squares, unless light can pass them", () => {
  let shut = 0, night = 0; wild(6000, ["fog"], s => { if (!s.plan?.walls?.length) return; for (const permits of [[], ["night"]]) { const { events, broken } = R.simulate({ ...s, permits }), hit = events.filter(e => e.k === "fog" && s.plan.walls.includes(e.i) && !broken.includes(e.i)).length; if (permits.length) night += hit; else assert.equal(hit, 0); } shut++; }); assert.ok(shut > 100 && night > 0);
});

test("new glass can go on top of old glass, which breaks", () => {
  const s0 = R.newRun("7K3QPM"), i = s0.board.cells.findIndex((c, k) => !c && R.canPlace(s0, k)), hand = ["mirror", "red", "mirror", "express", "blue"];
  let s = R.act({ ...s0, hand, goal: 1e9 }, ["p", 0, i]); assert.equal(R.act(s, ["p", 0, i]), null, "not on glass placed this shot");
  s = R.act(s, ["f"]); assert.equal(s.board.cells[i].old, 1); const deck = s.deck.slice(), m = s.hand.indexOf("mirror"), k = s.hand.indexOf("red");
  assert.equal(R.act(s, ["p", m, i]), null, "the same piece would be wasted");
  for (const stop of [{ jam: 1 }, {}]) { const q = structuredClone(s); Object.assign(q.board.cells[i], stop); if (!stop.jam) q.plan = { locks: [i] }; assert.equal(R.act(q, ["p", k, i]), null, "not when jammed or locked"); }
  { const q = structuredClone(s); q.plan = { walls: [i] }; assert.equal(R.act(q, ["p", k, i]), null, "not when boarded up"); }
  const n = R.act(s, ["p", k, i]); assert.equal(n.board.cells[i].glass, "red"); assert.equal(n.placed, 1); assert.deepEqual(n.deck, deck, "the old piece is still in the deck"); assert.ok(R.canUndo(n)); assert.equal(n.pile.length, s.pile.length);
  assert.equal(R.act(R.act(n, ["f"]), ["p", 0, s.board.cells.findIndex(c => c?.crate)]), null, "never on a crate");
});
test("new stock costs one more each time, and starts again in the next shop", () => {
  let s = { ...R.newRun("7K3QPM"), phase: "won", coins: 6 }; s = R.act(s, ["o"]);
  for (const [price, left] of [[1, 5], [2, 3], [3, 0]]) { assert.equal(R.rerollCost(s), price); s = R.act(s, ["r"]); assert.equal(s.coins, left); } assert.equal(R.act(s, ["r"]), null);
  s = R.act({ ...R.act(s, ["n"]), phase: "won", coins: 9 }, ["o"]); assert.equal(R.rerollCost(s), 1);
});
test("the shop suggests removing a plain piece", () => { assert.equal(R.weakest(R.START_DECK), "mirror"); assert.equal(R.weakest(["mirror", "mirror", "prism", "red", "red", "red"]), "red"); assert.equal(R.weakest(["prism", "convoy"]), "prism"); });

test("placing one cross-dock brings the other to the hand", () => {
  const s0 = { ...R.newRun("7K3QPM"), goal: 1e9 }, free = s0.board.cells.flatMap((c, k) => c ? [] : [k]), n = (s, q = "hand") => s[q].filter(g => g === "cross").length;
  const bought = { ...s0, hand: ["cross", "red", "mirror", "red", "blue"], pile: ["mirror", "green", "cross"] }; let s = R.act(bought, ["p", 0, free[0]]); assert.deepEqual([n(s), n(s, "pile"), s.hand.length], [1, 0, 5]);
  s = R.act(s, ["p", s.hand.indexOf("cross"), free[1]]); assert.deepEqual([n(s), s.placed], [0, 1], "a full pair needs no more, and costs one placement");
  s = R.act({ ...s0, hand: ["any", "red"], pile: [] }, ["p", 0, free[0], "cross"]); assert.equal(n(s), 1, "Mystery load gives the pair too"); s = R.act(s, ["p", s.hand.indexOf("cross"), free[1]]); assert.equal(n(s), 0);
  s = R.act({ ...s0, hand: ["cross", "cross"], pile: ["cross"] }, ["p", 0, free[0]]); assert.deepEqual([n(s), n(s, "pile")], [1, 1], "already in hand");
  s = R.act({ ...s0, hand: ["cross"], pile: [] }, ["p", 0, free[0]]); assert.equal(n(s), 1, "the pair always comes, even if the other half is gone from the pile");
});

/* ---------- Every shot matters: lit crates ship out and new ones arrive ---------- */
const load = s => s.board.cells.filter(c => c?.crate).map(c => c.crate + c.v).sort();
test("after a shot, lit crates ship out and as many arrive with the same colours and values", () => {
  let shots = 0, tight = 0, few = 0; const seen = new Set();
  for (const power of [[], ["fog"], ["ram", "twin"], ["heat"]]) wild(1500, power, s => {
    s.goal = 1e9; s.shot = Math.min(s.shot, 1); if (s.powers.includes("twin")) s.twin = shots % 2; const res = R.simulate(s), lit = new Set(res.events.map(e => e.i)), before = structuredClone(s), n = R.act(s, ["f"]), again = R.act(before, ["f"]); assert.deepEqual(n, again, "the same for everyone"); shots++; seen.add(s.boss && s.plan?.id);
    const gone = n.moved.out.map(q => q.i), paid = res.events.filter(e => (e.k === "crate" && res.litCrates.includes(e.i)) || e.k === "fog").map(e => e.i); assert.deepEqual([...gone].sort(), [...new Set(paid)].sort(), "all that were lit, and those the Fog Lamp paid for");
    assert.deepEqual(load(n), load(s), "nothing is lost and nothing is added"); assert.deepEqual(n.cargo.slice(-gone.length || 99), n.moved.out.map(q => q.c + q.v)); assert.equal(n.moved.in.length, gone.length); assert.equal(new Set(n.moved.in).size, gone.length);
    const glass = n.board.cells.filter(c => c?.glass).length + n.board.cells.filter(c => c?.wall).length; assert.ok(glass >= s.board.cells.filter((c, i) => c?.glass && !R.burnt(s, res).includes(i) && !s.board.hot?.includes(i) && s.board.rock !== i && !s.plan?.saws?.includes(i)).length - (n.plan?.nest ? 1 : 0), "no glass is covered");
    const shut = i => n.plan?.walls?.includes(i) || n.plan?.locks?.includes(i), empty = n.board.cells.flatMap((c, i) => c || shut(i) || lit.has(i) ? [] : [i]), onLit = n.moved.in.filter(i => lit.has(i)); if (n.moved.in.some(shut)) few++;
    for (const i of n.moved.in) assert.ok(n.board.cells[i].crate); if (onLit.length) { tight++; const path = new Set(R.simulate({ ...n, board: { ...n.board, cells: n.board.cells.map((c, i) => n.moved.in.includes(i) ? null : c) } }).events.map(e => e.i)); assert.ok(empty.every(i => path.has(i)) || n.plan, "a lit square is used only when there is no other room"); }
  });
  assert.ok(shots === 6000 && tight < shots * 0.03 && few < shots * 0.002, `${shots} shots, ${tight} short of room, ${few} on boards`);
});
test("new crates leave room to build on the light's path", () => { let n = 0, ok = 0; for (let k = 0; k < 150; k++) { const seed = R.seedFrom(R.hash("room" + k)); let s = R.newRun(seed); for (const m of playRun(seed, { skill: 0.12 }).moves) { s = R.act(s, m); if (m[0] !== "f" || s.phase !== "play" || !s.moved) continue; n++; const path = [...new Set(R.simulate(s).events.map(e => e.i))]; if (path.filter(i => R.canPlace(s, i)).length >= 2) ok++; } } assert.ok(ok / n > 0.93, `${ok} of ${n}`); });
test("firing again without building scores almost nothing", () => { let a = 0, b = 0; for (let k = 0; k < 200; k++) { const s = { ...R.newRun(R.seedFrom(R.hash("idle" + k))), goal: 1e9 }, step = bestStep(s); let q = step.move.reduce((x, m) => R.act(x, m), s); q = R.act(q, ["f"]); a += q.last.score; q = R.act(q, ["f"]); b += q.last.score; } assert.ok(b < a * 0.05, `${a} then ${b}`); });
test("ice, tide, Safety stock and the last shot with shipping crates", () => {
  const blank = (cells, more) => ({ ...R.newRun("7K3QPM"), ...pos(cells, more), goal: 1e9, plan: null, pile: [], cargo: [], held: [] }); let s = blank({ "2,2": { ...crate("r", 20), ice: 1 }, "3,2": crate() }); s = R.act(s, ["f"]); assert.deepEqual(s.cargo, ["w10"], "a crate that only thawed stays"); assert.ok(s.board.cells[14].crate && !s.board.cells[14].ice); s = R.act(s, ["f"]); assert.deepEqual(s.cargo, ["w10", "r20"]); assert.ok(s.board.cells.filter(c => c?.crate).every(c => !c.ice), "new crates come without ice");
  s = blank({ "1,2": g("safety") }); s = R.act(R.act(s, ["f"]), ["f"]); assert.equal(R.simulate(s).cargo, 30); s = blank({ "2,5": crate("w", 20) }, { row: 5, shot: 1, danger: { tide: 1 } }); s = R.act(s, ["f"]); assert.deepEqual([s.last.cargo, s.cargo], [10, ["w20"]], "half pay, full value");
  s = blank({ "2,2": crate() }, { shot: 2 }); s = R.act(s, ["f"]); assert.equal(s.phase, "lost"); assert.deepEqual([s.moved.in, s.board.cells[14].crate], [[], "w"], "nothing moves once the order is over");
});

/* ---------- Found by the testers of version 1.2 ---------- */
test("the Switch Key never brings the train in where a rock is about to fall", () => {
  let seen = 0; for (let k = 0; k < 400; k++) { const s = at({ area: "quarry", order: 9, seed: R.seedFrom(R.hash("rock" + k)), more: { powers: ["key"] } }); if (s.phase !== "play" || s.board.rock === undefined) continue; for (let d = 0; d < 4; d++) { const n = R.act(s, ["k", d]); if (!n) continue; seen++; const [x, y] = R.dockCell(n.board.dock); assert.notEqual(R.at(x, y), s.board.rock, "seed " + k); } } assert.ok(seen > 300, "tries: " + seen);
});
test("the Fog Lamp also reaches beside the far end of a Cross-dock", () => {
  const b = { "1,2": g("cross", 0, 1), "3,0": g("cross", 0, 2), "3,1": crate("w", 30) }; b["1,2"].pair = b["3,0"].pair = 1; assert.equal(run(b).cargo, 0); assert.equal(run(b, { powers: ["fog"] }).cargo, 10);
});
test("Full spectrum counts the Heat Beam's white light as red", () => { assert.equal(run({ "2,2": crate("w") }, { permits: ["spectrum"], powers: ["heat"] }).chain, 1 + R.SPECTRUM); assert.equal(run({ "2,2": crate("w") }, { permits: ["spectrum"] }).chain, 1); });
test("the rainbow medal needs three colours of light, not a Paint shop", () => {
  const s = { ...at({ order: 1 }), ...pos({ "0,2": g("red"), "1,2": g("dye"), "2,2": crate("g"), "3,2": crate("b"), "4,2": crate("r") }), beaten: [] }, sim = R.simulate(s); assert.equal(sim.events.filter(e => e.match).length, 3); assert.ok(!medalsFor({ medals: [], beat: {}, lit: [] }, { sim, pre: s, post: R.act(s, ["f"]) }).includes("rainbow"));
});
test("the Director always takes the mirrors when he copies Light Fingers", () => {
  for (let k = 0; k < 30; k++) { let s = at({ boss: "director", seed: R.seedFrom(R.hash("copy" + k)), }); s = { ...s, beaten: ["swipes"], goal: 1e6, score: 6e5 }; for (let n = 0; n < 2; n++) { s = R.act(s, ["f"]); assert.equal(s.plan.as, "swipes"); { assert.equal(s.plan.nomirror, 1); assert.ok(!s.hand.includes("mirror")); } } }
});
test("a move with a strange number in it is refused", () => { const s = R.newRun("BCBQSM"); for (const m of [["p", "length", 0], ["p", 0, 1.5], ["p", -1, 3], ["t", "x"], ["k", 1.2], ["f", -1]]) assert.equal(R.act(s, m), null, JSON.stringify(m)); const f = { ...at({ order: 3, area: "yard" }), phase: "fork", fork: [{ id: "beast", who: "griffin" }, { id: "work" }] }; assert.equal(R.act(f, ["y", "length"]), null); });


test("no boss falls to his first shot, and the run's score still counts all of it", () => {
  for (const boss of [...R.BOSSES, ...R.BEASTS]) { let s; try { s = at({ boss }); } catch { continue; } if (R.bossOf(s) !== boss) continue; const tg = R.targetOf(s); s = { ...s, permits: [], powers: [], plan: null, board: { cells: Array(36).fill(null), dock: { side: 0, i: 2 } } }; s.board.cells[14] = { crate: "w", v: tg * 9 };
    const n = R.act(s, ["f"]), score = R.simulate(s).score; assert.ok(score > tg, boss); assert.equal(n.phase, "play", boss); assert.equal(n.score, Math.ceil(tg * R.HOLD), boss); assert.equal(n.total - s.total, score, boss); assert.equal(n.last.held, 1); assert.equal(n.plan.mad, 1, "and it makes him angry"); assert.equal(R.act({ ...s, shot: 1 }, ["f"]).phase === "play", false, "the second shot can win"); }
  const o = at({ order: 1 }); o.board.cells = Array(36).fill(null); o.board.dock = { side: 0, i: 2 }; o.board.cells[14] = { crate: "w", v: 9999 }; assert.equal(R.act(o, ["f"]).phase, "won", "ordinary orders still can");
});
test("the shop: dearer further on but not on a Relaxed ride, and exclusive permits only past the first area", () => {
  const s = R.newRun("7K3QPM"), cost = (order, more) => R.costIn({ ...s, order, ...more }, "prism"); assert.deepEqual([0, 3, 6, 9, 12].map(o => cost(o) - cost(0)), R.PRICE_UP); assert.equal(cost(12, { easy: 1 }), cost(0));
  let seen = 0, low = 0, high = 0; for (let k = 0; k < 600; k++) for (const order of [1, 7]) { const q = { ...s, seed: R.seedFrom(R.hash("rare" + k)), order, open: R.TRACK.length, shop: null }, ids = R.makeShop(q).items.filter(i => i.kind === "permit").map(i => i.id), rare = ids.filter(p => R.PERMITS[p].rare); assert.equal(new Set(ids).size, 2); if (order === 1) assert.equal(rare.length, 0); else seen += rare.length; for (const p of ids) { if (R.PERMITS[p].cost >= 8 && !R.PERMITS[p].rare) high++; if (R.PERMITS[p].cost <= 5) low++; } }
  assert.ok(seen > 130 && seen < 230, "about three shops in ten: " + seen); const n = f => R.PERMIT_IDS.filter(p => !R.PERMITS[p].rare && f(R.PERMITS[p].cost)).length; assert.ok(low / n(c => c <= 5) > 1.8 * high / n(c => c >= 8), "dear permits turn up less often");
});

test("a reserved shop item keeps its price through new stock and into the next shop", () => {
  let kinds = new Set(), rare = 0;
  for (let k = 0; k < 150; k++) {
    const make = () => { const s = { ...R.newRun(R.seedFrom(R.hash("keep" + k))), open: R.TRACK.length, order: 3 + (k % 9), phase: "shop", coins: 60, shop: null }; s.shop = R.makeShop(s); return s; };
    let s = make(); const i = k % 5, it = { ...s.shop.items[i] }, same = q => assert.deepEqual([q.kind, q.id, q.cost, q.kept], [it.kind, it.id, it.cost, 1]); kinds.add(it.kind); if (R.PERMITS[it.id]?.rare) rare++;
    s = R.act(s, ["h", i]); same(s.shop.items[i]); s = R.act(s, ["r"]); same(s.shop.items[i]); assert.equal(s.shop.items.length, 5); assert.equal(s.shop.items.filter(q => q.id === it.id && q.kind === "permit").length, it.kind === "permit" ? 1 : 0, "never twice");
    let t = R.act(s, ["n"]); assert.deepEqual([t.kept.id, t.kept.cost], [it.id, it.cost]); t = { ...structuredClone(t), order: s.order + 1, phase: "shop", shop: null }; t.shop = R.makeShop(t); same(t.shop.items[i]); assert.equal(new Set(t.shop.items.map(q => q.id)).size >= 4, true);
    // Only one at a time; it can be let go; a bought one is gone; and one already owned makes room.
    const j = (i + 1) % 5; let u = R.act(s, ["h", j]); assert.deepEqual(u.shop.items.map(q => !!q.kept), [0, 1, 2, 3, 4].map(n => n === j)); u = R.act(R.act(u, ["h", j]), ["n"]); assert.equal(u.kept, undefined, "let go");
    const b = R.act(s, ["b", i]); assert.ok(b && b.coins === s.coins - it.cost); assert.equal(R.act(b, ["h", i]), null, "sold"); assert.equal(R.act(b, ["n"]).kept, undefined);
    if (it.kind === "permit") { const o = { ...structuredClone(t), shop: null, permits: [it.id] }; o.shop = R.makeShop(o); assert.ok(!o.shop.items.some(q => q.id === it.id || q.kept)); }
  }
  assert.equal(kinds.size, 3); assert.ok(rare > 3, "exclusive permits too");
});
