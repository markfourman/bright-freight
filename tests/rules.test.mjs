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
test("coloured crate pays 10 in white light and double in its own colour", () => {
  assert.equal(run({ "2,2": crate("r") }).cargo, 10);
  assert.equal(run({ "1,2": g("red"), "2,2": crate("r") }).cargo, 20);
  assert.equal(run({ "1,2": g("blue"), "2,2": crate("r") }).cargo, 10);
});
test("prism splits white three ways and turning it moves the colours", () => {
  const board = rot => ({ "2,2": g("prism", rot), "2,1": crate("r"), "3,2": crate("g"), "2,3": crate("b") });
  assert.equal(run(board(0)).cargo, 60);
  assert.equal(run(board(1)).cargo, 30);
  assert.equal(run({ "0,2": g("red"), "2,2": g("prism"), "3,2": crate("r"), "2,1": crate("r") }).cargo, 20);
});
test("double stack doubles only the next crate", () => {
  assert.equal(run({ "1,2": g("double"), "2,2": crate(), "3,2": crate() }).cargo, 30);
});
test("return lane sends light back and the crate scores once each way", () => {
  assert.equal(run({ "2,2": crate(), "3,2": g("back") }).cargo, 20);
});
test("two return lanes cannot loop for ever", () => {
  const r = run({ "0,2": g("mirror", 1), "0,3": crate(), "0,4": g("back"), "0,1": g("back") });
  assert.ok(r.ticks < 60);
});
test("cross-dock: enters one, leaves the other, same way; a single one lets light through", () => {
  const r = run({ "1,2": g("cross", 0, 0), "1,4": g("cross", 0, 1), "2,4": crate(), "2,2": crate("w", 99) });
  assert.equal(r.cargo, 10);
  assert.equal(run({ "1,2": g("cross"), "2,2": crate() }).cargo, 10);
});
test("safety stock pays everything on the last shot only", () => {
  let cells = { "1,2": { ...g("safety"), stock: 20 } };
  assert.equal(run(cells, { shot: 0 }).cargo, 0);
  assert.equal(run(cells, { shot: 2 }).cargo, 30);
});
test("convoy counts the pieces touching it", () => {
  assert.equal(run({ "2,2": g("convoy"), "2,1": g("red"), "2,3": g("blue") }).chain, 4);
});
test("permits", () => {
  const wall = { "1,2": { wall: 1 }, "2,2": crate() };
  assert.equal(run(wall).cargo, 0);
  assert.equal(run(wall, { permits: ["night"] }).cargo, 10);
  const c = { "1,2": g("mirror", 0), "1,1": crate() };
  assert.equal(run(c, { permits: ["jit"] }).chain, 1);
  assert.equal(run(c, { permits: ["jit"], shot: 2 }).chain, 6);
  assert.equal(run(c, { permits: ["ftl"], placed: 0, hand: Array(5).fill("red") }).chain, 7);
  assert.equal(run(c, { permits: ["ftl"], placed: 1, hand: Array(5).fill("red") }).chain, 2);
  assert.equal(run({ "1,2": g("mirror", 0), "1,4": crate() }).cargo, 0);
  assert.equal(run({ "1,2": g("mirror", 0), "1,4": crate() }, { permits: ["wrap"] }).cargo, 10);
  assert.equal(run({ "2,2": crate() }, { permits: ["customs"] }).cargo, 0);
  assert.equal(run({ "1,2": g("red"), "2,2": crate("r") }, { permits: ["customs"] }).cargo, 40);
  assert.equal(run(c, { permits: ["fragile"] }).chain, 6);
  assert.equal(run({ "1,2": g("red"), "2,2": g("red") }, { permits: ["bulk"] }).chain, 5);
  assert.equal(run({ "2,2": crate() }, { permits: ["light"] }).cargo, 34);
  assert.equal(run({ "2,2": g("back") }, { permits: ["backhaul"] }).chain, 7);
  assert.equal(run({ "1,2": g("splitter"), "2,2": crate() }, { permits: ["split"] }).cargo, 10);
});
test("fragile glass breaks after the shot, other glass stays", () => {
  let s = R.newRun("AAAAAA"); s.permits = ["fragile"]; s.order = 8;
  const [x, y] = R.dockCell(s.board.dock); s.board.cells[R.at(x, y)] = g("red");
  s = R.act(s, ["f"]);
  assert.equal(s.board.cells[R.at(x, y)], null);
});
test("overtime gives one more shot, once", () => {
  let s = R.newRun("AAAAAA"); s.permits = ["overtime"]; s.order = 8;
  for (let i = 0; i < 3; i++) s = R.act(s, ["f"]);
  assert.equal(s.phase, "play"); assert.deepEqual(s.permits, []);
  s = R.act(s, ["f"]); assert.equal(s.phase, "lost");
});
test("each inspection changes one rule", () => {
  const boss = (id, tweak = () => {}) => { let s = R.newRun("BBBBBB"); s.inspections = [id, id, id]; s.order = 1; s.phase = "shop"; s.shop = { items: [] }; tweak(s); return R.act(s, ["n"]); };
  assert.ok(![...boss("nomirror").hand, ...boss("nomirror").pile].includes("mirror"));
  assert.equal(boss("small").hand.length, 3);
  assert.equal(boss("blocked").board.cells.filter(c => c?.wall).length, 5);
  let s = boss("moving"), before = s.board.dock.i; s = R.act(s, ["f"]); assert.notEqual(s.board.dock.i, before);
  s = boss("spin"); const e = s.board.cells.findIndex(c => !c); s.board.cells[e] = g("mirror"); s = R.act(s, ["f"]); assert.equal(s.board.cells[e].rot, 1);
  assert.equal(boss("hidden").seen.length, 0);
});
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
test("name filter", () => { assert.ok(nameOk("Mark")); assert.ok(nameOk("Оля")); assert.ok(!nameOk("")); assert.ok(!nameOk("x".repeat(15))); assert.ok(!nameOk("sh1t")); });
