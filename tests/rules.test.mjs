import { startState } from "../src/tutorial.js";
import test from "node:test";
import assert from "node:assert/strict";
import * as R from "../src/rules.js";
import { playRun, bestStep } from "../src/bot.js";
import { nameOk } from "../src/names.js";

const g = (glass, rot = 0, n = 0) => ({ glass, rot, n, ...(glass === "safety" ? { stock: 0 } : {}) });
const crate = (c = "w", v = 10) => ({ crate: c, v });
// Builds a position by hand. cells: { "x,y": cell }, light enters from the left on the given row.
function pos(cells, { row = 2, permits = [], shot = 0, hand = ["mirror", "mirror", "red"], handSize = 5, placed = 1, side = 0 } = {}) {
  const b = Array(25).fill(null);
  for (const k in cells) { const [x, y] = k.split(",").map(Number); b[R.at(x, y)] = cells[k]; }
  return { board: { cells: b, dock: { side, i: row } }, permits, shot, extra: 0, hand, handSize, placed, order: 0, swaps: 2 };
}
const run = (cells, o) => R.simulate(pos(cells, o));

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

/* ---------- One test for every glass piece, permit and inspection ---------- */
const lens = c => () => { const id = { r: "red", g: "green", b: "blue" }[c]; const r = run({ "1,2": g(id), "2,2": crate(c), "3,2": crate("w") }); assert.equal(r.cargo, 30); assert.equal(r.chain, 2); };
const glassTests = {
  mirror() {
    for (const [side, rot, x, y] of [[0, 0, 2, 0], [0, 1, 2, 4], [2, 0, 2, 4], [2, 1, 2, 0], [1, 0, 0, 2], [1, 1, 4, 2], [3, 0, 4, 2], [3, 1, 0, 2]]) { const r = run({ "2,2": g("mirror", rot), [`${x},${y}`]: crate() }, { side }); assert.equal(r.cargo, 10, `side ${side} rot ${rot}`); assert.equal(r.chain, 2); }
  },
  splitter() { const r = run({ "2,2": g("splitter"), "2,0": crate(), "2,4": crate(), "4,2": crate("w", 99) }); assert.equal(r.cargo, 20); assert.equal(r.chain, 2); },
  red: lens("r"), green: lens("g"), blue: lens("b"),
  prism() {
    const board = rot => ({ "2,2": g("prism", rot), "2,1": crate("r"), "3,2": crate("g"), "2,3": crate("b") });
    assert.equal(run(board(0)).cargo, 60); assert.equal(run(board(1)).cargo, 30); assert.equal(run(board(0)).chain, 3);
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
  convoy() { assert.equal(run({ "2,2": g("convoy") }).chain, 2); assert.equal(run({ "2,2": g("convoy"), "2,1": g("red"), "2,3": g("blue"), "1,1": g("red") }).chain, 4); },
};
const c1 = { "1,2": g("mirror", 0), "1,1": crate() };
const permitTests = {
  night() { const w = { "1,2": { wall: 1 }, "2,2": crate() }; assert.equal(run(w).cargo, 0); const r = run(w, { permits: ["night"] }); assert.equal(r.cargo, 10); assert.equal(r.chain, 9); assert.equal(R.shotsAllowed({ permits: ["night"] }), 2); },
  jit() { assert.equal(run(c1, { permits: ["jit"], shot: 0 }).chain, 1); assert.equal(run(c1, { permits: ["jit"], shot: 1 }).chain, 1); assert.equal(run(c1, { permits: ["jit"], shot: 2 }).chain, 6); },
  ftl() { const h = Array(5).fill("red"); assert.equal(run(c1, { permits: ["ftl"], placed: 0, hand: h }).chain, 7); assert.equal(run(c1, { permits: ["ftl"], placed: 1, hand: h }).chain, 2); assert.equal(run(c1, { permits: ["ftl"], placed: 0, hand: ["red"] }).chain, 2); },
  wrap() { const w = { "1,2": g("mirror", 0), "1,4": crate() }; assert.equal(run(w).cargo, 0); assert.equal(run(w, { permits: ["wrap"] }).cargo, 10); assert.equal(run(w, { permits: ["wrap"], shot: 2 }).cargo, 0); assert.equal(run({ "2,2": g("splitter"), "2,1": crate(), "2,3": crate() }, { permits: ["wrap"] }).cargo, 30); },
  customs() { assert.equal(run({ "2,2": crate() }, { permits: ["customs"] }).cargo, 0); assert.equal(run({ "1,2": g("red"), "2,2": crate("r"), "3,2": crate("w") }, { permits: ["customs"] }).cargo, 60); },
  fragile() {
    assert.equal(run(c1, { permits: ["fragile"] }).chain, 6);
    let s = R.newRun("AAAAAA"); s.permits = ["fragile"]; s.order = 8; const [x, y] = R.dockCell(s.board.dock), far = s.board.cells.findIndex((c, i) => !c && i % 5 !== x && Math.floor(i / 5) !== y);
    s.board.cells[R.at(x, y)] = g("red"); s.board.cells[far] = g("red"); s = R.act(s, ["f"]); assert.equal(s.board.cells[R.at(x, y)], null); assert.ok(s.board.cells[far]);
  },
  bulk() { assert.equal(run({ "1,2": g("red"), "2,2": g("red"), "3,2": g("blue") }, { permits: ["bulk"] }).chain, 6); },
  light() { assert.equal(run({ "2,2": crate() }, { permits: ["light"] }).cargo, 34); },
  backhaul() { assert.equal(run({ "2,2": g("back") }, { permits: ["backhaul"] }).chain, 7); },
  split() { const b = { "1,2": g("splitter"), "2,2": crate(), "1,1": crate(), "1,3": crate() }; assert.equal(run(b).cargo, 20); assert.equal(run(b, { permits: ["split"] }).cargo, 30); },
  overtime() { let s = R.newRun("AAAAAA"); s.permits = ["overtime"]; s.order = 8; for (let i = 0; i < 3; i++) s = R.act(s, ["f"]); assert.equal(s.phase, "play"); assert.deepEqual(s.permits, []); s = R.act(s, ["f"]); assert.equal(s.phase, "lost"); },
  mystery() {
    let seen = 0; for (const seed of ["M1", "M2", "M3", "M4", "M5", "M6"]) { let s = R.newRun(seed); s.permits = ["mystery"]; s.phase = "shop"; s.shop = { items: [] }; s = R.act(s, ["n"]); assert.equal([...s.hand, ...s.pile].filter(q => q === "any").length, 1); const k = s.hand.indexOf("any"), e = s.board.cells.findIndex(c => !c); if (k < 0) continue; seen++; assert.equal(R.act(s, ["p", k, e]), null); assert.equal(R.act(s, ["p", k, e, "prism"]).board.cells[e].glass, "prism"); } assert.ok(seen > 0);
  },
};
const boss = id => { let s = R.newRun("BBBBBB"); s.inspections = [id, id, id]; s.order = 1; s.phase = "shop"; s.shop = { items: [] }; s = R.act(s, ["n"]); assert.equal(R.inspectionOf(s), id); return s; };
const inspectionTests = {
  nomirror() { const s = boss("nomirror"); assert.ok(![...s.hand, ...s.pile].includes("mirror")); assert.ok(s.deck.includes("mirror")); },
  blocked() { const w = boss("blocked").board.cells.flatMap((c, i) => c?.wall ? [i] : []); assert.equal(w.length, 5); assert.ok(new Set(w.map(i => i % 5)).size === 1 || new Set(w.map(i => Math.floor(i / 5))).size === 1); },
  hidden() { let s = boss("hidden"); assert.equal(s.seen.length, 0); const n = R.simulate(s).litCrates; s = R.act(s, ["f"]); assert.deepEqual(s.seen, n); assert.ok(n.length); },
  small() { let s = boss("small"); assert.equal(s.hand.length, 3); s = R.act(s, ["p", 0, s.board.cells.findIndex(c => !c)]); s = R.act(s, ["f"]); assert.equal(s.hand.length, 3); },
  moving() { let s = boss("moving"); const b = { ...s.board.dock }; s = R.act(s, ["f"]); assert.equal(s.board.dock.side, b.side); assert.equal(s.board.dock.i, (b.i + 1) % 5); },
  spin() { let s = boss("spin"); const e = s.board.cells.flatMap((c, i) => c ? [] : [i]); s.board.cells[e[0]] = g("mirror"); s.board.cells[e[1]] = g("prism", 2); s = R.act(s, ["f"]); assert.equal(s.board.cells[e[0]].rot, 1); assert.equal(s.board.cells[e[1]].rot, 0); },
};
for (const [kind, ids, tests] of [["glass", R.GLASS_IDS, glassTests], ["permit", R.PERMIT_IDS, permitTests], ["inspection", R.INSPECTIONS, inspectionTests]]) {
  test(`there is a test for every ${kind}`, () => assert.deepEqual(Object.keys(tests).sort(), [...ids].sort()));
  for (const id of ids) test(`${kind}: ${id}`, tests[id]);
}

test("light can never loop for ever", () => { assert.ok(run({ "0,2": g("mirror", 1), "0,3": crate(), "0,4": g("back"), "0,1": g("back") }).ticks < 60); });
test("a new order starts with an empty board", () => {
  const { moves } = playRun("CLEAN1", { skill: 0.3 });
  let s = R.newRun("CLEAN1");
  for (const m of moves) { s = R.act(s, m); if (m[0] === "n") assert.ok(!s.board.cells.some(c => c?.glass)); }
  assert.ok(!R.newRun("CLEAN1").board.cells.some(c => c?.glass));
});
test("only three pieces a shot, never onto a full square, two swaps", () => {
  let s = R.newRun("CCCCCC"); const free = s.board.cells.flatMap((c, i) => c ? [] : [i]), full = s.board.cells.findIndex(c => c);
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
    for (let k = 0; k < 14; k++) cells[`${Math.floor(r() * 5)},${Math.floor(r() * 5)}`] = r() < 0.7 ? g(R.GLASS_IDS[Math.floor(r() * 12)], Math.floor(r() * 2), k) : crate("rgbw"[Math.floor(r() * 4)]);
    const o = run(cells, { permits: R.PERMIT_IDS.filter(() => r() < 0.4), shot: Math.floor(r() * 3), side: Math.floor(r() * 4) });
    assert.ok(Number.isFinite(o.score) && o.ticks < 500);
  }
});
test("challenge codes survive typing mistakes", () => {
  const code = R.challengeCode("7K3QPM", 48210);
  assert.deepEqual(R.readCode(code), { seed: "7K3QPM", score: 48210 });
  assert.deepEqual(R.readCode(" " + code.toLowerCase().replace(/-/g, " ")), { seed: "7K3QPM", score: 48210 });
  assert.equal(R.readCode(code.slice(0, -1) + (code.endsWith("0") ? "1" : "0")), null);
  assert.equal(R.readCode("hello"), null);
});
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
test("the lesson board: one mirror ships the first order in one shot", () => { const s = R.newRun("BCBQSM"), b = bestStep(s); let n = s; for (const m of b.move) n = R.act(n, m); assert.equal(s.hand[b.move[0][1]], "mirror"); assert.equal(R.act(n, ["f"]).phase, "won"); });
test("name filter", () => { assert.ok(nameOk("Mark")); assert.ok(nameOk("Оля")); assert.ok(!nameOk("")); assert.ok(!nameOk("x".repeat(15))); assert.ok(!nameOk("sh1t")); });

test("the tutorial's sums are the ones it tells the player", () => {
  let s = startState(); const go = (...m) => { for (const x of m) { s = R.act(s, x); assert.ok(s); } return s; };
  assert.equal(go(["f"]).last.score, 20); go(["p", 0, 9]); assert.equal(R.simulate(s).cargo, 20, "the mirror first points the wrong way"); go(["t", 9], ["f"]); assert.deepEqual(s.last, { score: 80, cargo: 40, chain: 2 });
  assert.equal(s.hand[0], "red"); assert.equal(s.phase, "play"); go(["p", 0, 7], ["f"]); assert.equal(s.last.score, 180); assert.equal(s.phase, "won");
});
