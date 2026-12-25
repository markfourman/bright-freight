import { startState, PRACTICE } from "../src/tutorial.js";
import test from "node:test";
import assert from "node:assert/strict";
import * as R from "../src/rules.js";
import { playRun, bestStep } from "../src/bot.js";
import { nameOk } from "../src/names.js";
import { at } from "./stand.mjs";

const g = (glass, rot = 0, n = 0) => ({ glass, rot, n, ...(glass === "safety" ? { stock: 0 } : {}) });
const crate = (c = "w", v = 10) => ({ crate: c, v });
// Builds a position by hand. cells: { "x,y": cell }, light enters from the left on the given row.
function pos(cells, { row = 2, permits = [], shot = 0, hand = ["mirror", "mirror", "red"], handSize = 5, placed = 1, side = 0, powers = [], danger = {}, more = {} } = {}) {
  const b = Array(25).fill(null);
  for (const k in cells) { const [x, y] = k.split(",").map(Number); b[R.at(x, y)] = cells[k]; }
  return { board: { cells: b, dock: { side, i: row }, ...danger }, powers, ...more, permits, shot, extra: 0, hand, handSize, placed, order: 0, swaps: 2 };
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
  night() { const w = { "1,2": { wall: 1 }, "2,2": crate() }; assert.equal(run(w).cargo, 0); const r = run(w, { permits: ["night"] }); assert.equal(r.cargo, 10); assert.equal(r.chain, 1 + R.WALL_CHAIN); assert.equal(R.shotsAllowed({ permits: ["night"] }), 3); { let q = R.newRun("AAAAAA"), n = R.newRun("AAAAAA"); q = R.act({ ...q, phase: "shop", shop: { items: [] }, permits: ["night"] }, ["n"]); n = R.act({ ...n, phase: "shop", shop: { items: [] } }, ["n"]); const w = s => s.board.cells.filter(c => c?.wall).length; assert.equal(w(q), w(n) + R.NIGHT_WALLS, "it brings its own walls"); } const both = run(w, { permits: ["night"], powers: ["ram"] }); assert.equal(both.chain, 1 + R.WALL_CHAIN + R.RAM_CHAIN, "the Ram Beam still pays"); assert.deepEqual(both.broken, []); },
  jit() { assert.equal(run(c1, { permits: ["jit"], shot: 0 }).chain, 1); assert.equal(run(c1, { permits: ["jit"], shot: 1 }).chain, 1); assert.equal(run(c1, { permits: ["jit"], shot: 2 }).chain, 6); },
  ftl() { const h = Array(5).fill("red"); assert.equal(run(c1, { permits: ["ftl"], placed: 0, hand: h }).chain, 2 + R.FTL_CHAIN); assert.equal(run(c1, { permits: ["ftl"], placed: 1, hand: h }).chain, 2); assert.equal(run(c1, { permits: ["ftl"], placed: 0, hand: ["red"] }).chain, 2); },
  wrap() { const w = { "1,2": g("mirror", 0), "1,4": crate() }; assert.equal(run(w).cargo, 0); assert.equal(run(w, { permits: ["wrap"] }).cargo, 10); assert.equal(run(w, { permits: ["wrap"], shot: 2 }).cargo, 0); assert.equal(run({ "2,2": g("splitter"), "2,1": crate(), "2,3": crate() }, { permits: ["wrap"] }).cargo, 30); },
  customs() { assert.equal(run({ "2,2": crate() }, { permits: ["customs"] }).cargo, 0); assert.equal(run({ "1,2": g("red"), "2,2": crate("r"), "3,2": crate("w") }, { permits: ["customs"] }).cargo, 60); },
  fragile() {
    assert.equal(run(c1, { permits: ["fragile"] }).chain, 6);
    let s = R.newRun("AAAAAA"); s.permits = ["fragile"]; s.order = 8; const [x, y] = R.dockCell(s.board.dock), far = s.board.cells.findIndex((c, i) => !c && i % 5 !== x && Math.floor(i / 5) !== y);
    s.board.cells[R.at(x, y)] = g("red"); s.board.cells[far] = g("red"); s = R.act(s, ["f"]); assert.equal(s.board.cells[R.at(x, y)], null); assert.ok(s.board.cells[far]);
  },
  bulk() { assert.equal(run({ "1,2": g("red"), "2,2": g("red"), "3,2": g("blue") }, { permits: ["bulk"] }).chain, 6); },
  light() { assert.equal(run({ "2,2": crate() }, { permits: ["light"] }).cargo, 34); },
  backhaul() { assert.equal(run({ "2,2": g("back") }, { permits: ["backhaul"] }).chain, 2 + R.BACK_CHAIN); const b = { "2,2": g("back"), "3,2": crate() }; assert.equal(run(b).cargo, 0); assert.equal(run(b, { permits: ["backhaul"] }).cargo, 10, "the light goes on as well"); },
  split() { const b = { "1,2": g("splitter"), "2,2": crate(), "1,1": crate(), "1,3": crate() }; assert.equal(run(b).cargo, 20); assert.equal(run(b, { permits: ["split"] }).cargo, 30); },
  overtime() { let s = R.newRun("AAAAAA"); s.permits = ["overtime"]; s.order = 8; for (let i = 0; i < 3; i++) s = R.act(s, ["f"]); assert.equal(s.phase, "play"); assert.deepEqual(s.permits, []); s = R.act(s, ["f"]); assert.equal(s.phase, "lost"); },
  mystery() {
    let seen = 0; for (const seed of ["M1", "M2", "M3", "M4", "M5", "M6"]) { let s = R.newRun(seed); s.permits = ["mystery"]; s.phase = "shop"; s.shop = { items: [] }; s = R.act(s, ["n"]); assert.equal([...s.hand, ...s.pile].filter(q => q === "any").length, 1); const k = s.hand.indexOf("any"), e = s.board.cells.findIndex(c => !c); if (k < 0) continue; seen++; assert.equal(R.act(s, ["p", k, e]), null); assert.equal(R.act(s, ["p", k, e, "prism"]).board.cells[e].glass, "prism"); } assert.ok(seen > 0);
  },
};
// Starts a fight. ready: changes the state after the boss has been met but before the shot. mad: puts it under half health.
const fight = (id, seed = "BBBBBB") => { const s = at({ boss: id, seed }); assert.equal(R.bossOf(s), id); assert.equal(s.plan.id, id); assert.equal(s.plan.mad, 0); return s; };
const next = (s, mad) => { s = structuredClone(s); s.score = mad ? Math.ceil(R.targetOf(s) / 2) : 0; s.goal = 1e9; if (mad) s.goal = 2 * s.score; const cells = s.board.cells; s.board.cells = cells.map(c => c?.crate ? { ...c, v: 0 } : c); s = R.act(s, ["f"]); s.board.cells = s.board.cells.map((c, i) => c?.crate ? { ...c, v: cells[i]?.v ?? 10 } : c); assert.equal(s.phase, "play"); assert.equal(s.plan.mad, mad ? 1 : 0); return s; };
const many = f => { for (let k = 0; k < 40; k++) f(R.seedFrom(R.hash("boss" + k))); };
const bossTests = {
  pallet() { many(seed => {
    let s = fight("pallet", seed); const p = s.plan, { side, i } = s.board.dock; assert.deepEqual(p.walls, [0, 1, 2, 3, 4].map(x => R.at(x, p.row))); assert.equal(p.locks, undefined); if (side % 2 === 0) assert.notEqual(p.row, i); else assert.ok(Math.abs(p.row - (side === 1 ? 0 : 4)) >= 2, "two squares stay open");
    const free = p.walls.find(q => !s.board.cells[q]); if (free !== undefined) assert.equal(R.act(s, ["p", 0, free]), null, "no glass on the planks");
    if (side % 2) { const r = R.simulate(s); assert.ok(r.events.some(e => e.k === "wall" && Math.floor(e.i / 5) === p.row), "light stops at the planks"); assert.ok(!r.litCrates.some(q => Math.floor(q / 5) === p.row)); }
    s = next(s, true); assert.notEqual(s.plan.row, p.row, "the row changes"); assert.equal(s.plan.locks.length, 1); const l = s.plan.locks[0]; assert.equal(s.board.cells[l], null); assert.equal(R.act(s, ["p", 0, l]), null, "locked"); assert.ok(p.walls.every(q => R.canPlace(s, q) || s.board.cells[q] || l === q), "the first planks are gone"); }); },
  spike() { many(seed => {
    let s = fight("spike", seed); delete s.board.points; assert.equal(s.plan.cols.length, 1); const c = s.plan.cols[0], e = [0, 1, 2, 3, 4].map(y => R.at(c, y)).find(q => !s.board.cells[q]); if (e === undefined) return; s.hand[0] = "mirror"; const n = R.act(s, ["p", 0, e]); assert.equal(R.act(n, ["t", e]), null, "jammed in his column");
    s.board.cells[e] = g("mirror"); const other = s.board.cells.findIndex((q, k) => !q && k % 5 !== c); s.board.cells[other] = g("red"); s = next(s, true); assert.equal(s.plan.cols.length, 2); assert.ok(s.plan.cols.includes(c), "he goes where glass can turn"); assert.equal(s.board.cells[e].rot, 1); assert.equal(R.act(s, ["t", e]), null); s.plan.cols = []; s.plan.id = "none"; }); 
    let s = fight("spike"); const e = s.board.cells.findIndex(q => !q); s.board.cells[e] = g("mirror"); s = next(s); s.boss = "ray"; s = next(s); assert.ok(R.act(s, ["t", e]), "free again on the next shot"); },
  pinch() { let s = fight("pinch"); assert.equal(s.hand.length, 4); assert.deepEqual(s.held, s.plan.took); assert.equal(s.held.length, 1); const all = [...s.hand, ...s.held].sort(); s = next(s); assert.equal(s.hand.length + s.held.length, 5); assert.deepEqual([...s.hand, ...s.held].sort(), all, "everything he held comes back"); s = next(s, true); assert.equal(s.held.length, 2); assert.equal(s.hand.length, 3); },
  swipes() {
    let s = fight("swipes"); assert.ok(!s.hand.includes("mirror")); assert.ok(s.held.every(q => q === "mirror")); const n = s.held.length, e = s.board.cells.flatMap((c, i) => c ? [] : [i]); s.hand[0] = "any"; assert.equal(R.act(s, ["p", 0, e[0], "mirror"]), null); assert.ok(R.act(s, ["p", 0, e[0], "red"]));
    s = next(s); assert.equal(s.held.length, 0); assert.ok(s.hand.filter(q => q === "mirror").length >= n, "mirrors come back for a shot");
    s.board.cells[e[0]] = g("red", 0, 1); s.board.cells[e[1]] = g("prism", 0, 5); s = next(s, true); assert.equal(s.plan.nest, "prism", "the newest piece"); assert.equal(s.board.cells[e[1]], null); assert.ok(s.board.cells[e[0]]);
    // three beams win it back
    const t = structuredClone(s); t.board = { cells: Array(25).fill(null), dock: { side: 0, i: 2 } }; t.board.cells[R.at(1, 2)] = g("prism"); t.goal = 1e9; t.shot = 0; assert.equal(R.simulate(t).ends, 3); const count = q => q.filter(x => x === "prism").length, before = count([...t.hand, ...t.held, ...t.pile]), won = R.act(t, ["f"]); assert.equal(count([...won.hand, ...won.held, ...won.pile]), before + 1);
    const u = structuredClone(t); u.board.cells = Array(25).fill(null); const lost = R.act(u, ["f"]); assert.equal(count([...lost.hand, ...lost.held, ...lost.pile]), before); },
  midnight() { let s = fight("midnight"); assert.equal(s.plan.dark, 1); assert.equal(s.plan.short, undefined); assert.equal(s.seen.length, 0); const n = R.simulate(s).litCrates; s = next(s, true); assert.deepEqual(s.seen, s.moved.in, "the new crates show their colours"); assert.equal(s.moved.in.length, n.length); assert.ok(n.length); assert.equal(s.plan.short, 2); },
  ray() { let s = fight("ray"); const b = { ...s.board.dock }; assert.deepEqual(s.plan.dock, { side: b.side, i: (b.i + 1) % 5 }); s = next(s, true); assert.deepEqual(s.board.dock, { side: b.side, i: (b.i + 1) % 5 }); assert.equal(s.plan.dock.i, (b.i + 3) % 5, "two squares"); },
  brick() { many(seed => { let s = fight("brick", seed); const a = s.plan.bricks, line = R.lineOf(s.board.dock); assert.equal(a.length, 1); assert.equal(s.board.cells[a[0]].wall, 1); assert.ok(!line.slice(0, 2).includes(a[0]), "never right in front of the train"); s = next(s, true); assert.equal(s.plan.bricks.length, 2); assert.ok(s.board.cells[a[0]].wall, "his walls stay for the order"); assert.ok(s.plan.bricks.every(i => s.board.cells[i].brick && !R.canPlace(s, i))); }); },
  cerberus() { many(seed => {
    let s = fight("cerberus", seed); const h = s.plan.heads, lit = s.plan.lit; assert.equal(new Set(h).size, 3); assert.ok(s.board.cells.some((c, i) => c?.crate && i % 5 === h[lit]), "the bright column holds a crate"); s.board.cells.forEach((c, i) => { if (c?.crate) assert.equal(R.worthOf(s, i), c.v * (i % 5 === h[lit] ? 2 : h.includes(i % 5) ? 0.5 : 1)); });
    let q = next(s); assert.deepEqual(q.plan.heads, h, "the same columns"); assert.notEqual(q.plan.lit, lit, "the light moves on"); q = next(s, true); assert.notEqual(q.plan.heads[q.plan.lit], h[lit]); });
    assert.equal(run({ "1,2": crate(), "2,2": crate(), "3,2": crate() }, { more: { plan: { heads: [1, 3], lit: 0 } } }).cargo, 20 + 10 + 5); },
  ymir() { many(seed => { let s = fight("ymir", seed); assert.ok(s.plan.ice.length <= 2 && s.plan.ice.every(i => s.board.cells[i].ice)); const n = [0, 1, 2, 3, 4].map(y => s.board.cells.filter((c, i) => c?.crate && !c.ice && Math.floor(i / 5) === y).length); s = next(s, true); if (Math.max(...n)) { assert.ok(s.plan.row !== undefined); assert.ok(s.board.cells.every((c, i) => Math.floor(i / 5) !== s.plan.row || !c?.crate || c.ice)); } }); },
  director() {
    let s = fight("director"); assert.equal(R.isBoss(9), true); assert.equal(s.order, 9); assert.equal(s.plan.half, 1, "the first shot is halved"); assert.equal(R.shotsAllowed(s), 3); s = next(s); assert.equal(s.plan.half, undefined, "the second counts in full"); assert.equal(s.plan.as, undefined);
    s = next(s, true); assert.equal(s.plan.half, 1); assert.equal(s.plan.as, "ymir"); assert.ok(s.plan.ice, "he copies a boss beaten on this run"); assert.equal(run({ "1,2": crate(), "2,2": g("express") }, { more: { plan: { half: 1 } } }).chain, 2);
    // all his glass turns after a shot, whether light hit it or not, and is then stuck for one shot
    s = fight("director"); const e = s.board.cells.findIndex(c => !c); s.board.cells[e] = g("mirror"); s = next(s); assert.equal(s.board.cells[e].rot, 1); assert.equal(R.act(s, ["t", e]), null); },
};
// What makes each area different. The Clock Tower's turning glass is tested with the Director.
test("areas: every board has its own danger, and only its own", () => { many(seed => {
  const b = Object.fromEntries(R.AREA_IDS.map(a => [a, at({ area: a, order: a === "tower" ? 9 : 4, seed }).board])), ice = q => q.cells.filter(c => c?.ice).length;
  assert.equal(b.yard.points.length, 4); assert.equal(b.forge.hot.length, 4); assert.ok(b.harbour.tide && b.harbour.cells.slice(20).filter(c => c?.crate).length >= 1); assert.ok(ice(b.pass) >= 2); assert.ok(b.tower.turn);
  for (const a of R.AREA_IDS) { assert.equal(!!b[a].points, a === "yard"); assert.equal(!!b[a].hot, a === "forge"); assert.equal(!!b[a].tide, a === "harbour"); assert.equal(ice(b[a]) > 0, a === "pass"); assert.ok(b[a].cells.filter(c => c?.crate).length >= 6); for (const i of [...(b[a].hot || []), ...(b[a].points || [])]) assert.equal(b[a].cells[i], null, "a marked square starts empty"); } }); });
test("areas: points turn glass, hot squares melt it, the tide halves the bottom row", () => {
  const fire = s => { s.goal = 1e9; return R.act(s, ["f"]); }; let s = at({ area: "yard", order: 4 }); const [p] = s.board.points, e = s.board.cells.findIndex((c, i) => !c && !s.board.points.includes(i)); s.board.cells[p] = g("mirror"); s.board.cells[e] = g("mirror"); s = fire(s); assert.equal(s.board.cells[p].rot, 1); assert.equal(R.act(s, ["t", p]), null, "stuck for a shot"); assert.equal(s.board.cells[e].rot, 0); s = fire(s); assert.ok(s.board.cells[p]);
  s = at({ area: "forge", order: 4 }); const [h] = s.board.hot, o = s.board.cells.findIndex((c, i) => !c && !s.board.hot.includes(i)); s.board.cells[h] = g("red"); s.board.cells[o] = g("red"); s = fire(s); assert.equal(s.board.cells[h], null); assert.ok(s.board.cells[o]);
  const low = shot => run({ "1,4": crate(), "2,4": crate("r", 20) }, { row: 4, shot, danger: { tide: 1 } }).cargo; assert.deepEqual([low(0), low(1), low(2), low(3)], [30, 15, 15, 30]);
});
test("a run crosses three areas and the Clock Tower, by the way the player picks", () => {
  const own = "rkfht:"; assert.deepEqual(Object.keys(R.AREAS), R.AREA_IDS); let s = at({ order: 2, boss: "pallet", start: own }); const win = q => { q.goal = 1; for (const c of q.board.cells) if (c) c.v = 50; while (q.phase === "play") q = R.act(q, ["f"]) || q; return q; };
  const on = (q, ...m) => { for (const x of m) { q = R.act(q, x); assert.ok(q, x.join()); delete q.goal; } return q; }; s = { ...s, goal: 1, plan: null, score: 1 }; s = on(s, ["f"], ["o"], ["n"]); assert.equal(s.phase, "map"); assert.deepEqual(R.nextAreas(s), ["yard", "harbour"]); assert.equal(R.act(s, ["g", "forge"]), null); assert.equal(R.act(s, ["n"]), null); s.ray = 0;
  s = on(s, ["g", "harbour"]); assert.equal(s.order, 3); assert.equal(s.area, "harbour"); assert.equal(s.boss, "pinch"); s = { ...s, order: 5, phase: "map" }; assert.deepEqual(R.nextAreas(s), ["forge", "pass"]); s = on(s, ["g", "pass"]); s = { ...s, order: 8, phase: "map" }; assert.deepEqual(R.nextAreas(s), ["tower"]); s = on(s, ["g", "tower"]); assert.equal(s.order, 9); assert.equal(R.bossOf(s), "director"); assert.deepEqual(s.route, ["warehouse", "harbour", "pass", "tower"]); assert.equal(R.ordersOf(s), 10);
});
test("sealed areas: a new player's line, and what opens the rest", () => {
  const map = (order, area, own, route) => ({ ...R.newRun("SEALED".replace(/[ILOU]/g, "A")), phase: "map", order, area, own, route }), ways = (...a) => R.nextAreas(map(...a));
  assert.deepEqual(ways(2, "warehouse", [], ["warehouse"]), ["yard"]); assert.deepEqual(ways(2, "warehouse", ["ram"], ["warehouse"]), ["yard", "harbour"]); assert.deepEqual(ways(5, "yard", ["ram"], ["warehouse", "yard"]), ["harbour"]); assert.deepEqual(ways(5, "yard", ["key"], ["warehouse", "yard"]), ["forge"]); assert.deepEqual(ways(5, "harbour", ["ram"], ["warehouse", "harbour"]), ["yard"], "loops back if both ways on are sealed");
  for (let k = 0; k < 32; k++) { const own = R.POWERS.filter((_, i) => k >> i & 1); if (!own.includes("ram")) continue; for (const a of ["yard", "harbour"]) assert.ok(ways(5, a, own, ["warehouse", a]).length, "there is always a way on"); }
  // the run ends in victory at the third boss while the tower is sealed
  let s = at({ order: 8, boss: "cerberus" }); s.goal = 1; s.score = 1; s.own = []; s = R.act(s, ["f"]); assert.equal(s.phase, "champion"); assert.deepEqual(s.own, ["heat"], "his power is won"); s = at({ order: 8, boss: "ymir" }); s.goal = 1; s.score = 1; s.own = []; s = R.act(s, ["f"]); assert.equal(s.phase, "won", "the Twin Headlight opens the tower at once");
});
test("guests, and Runaway Ray's bonus fight", () => {
  const met = new Set(); for (let k = 0; k < 200; k++) { const seed = R.seedFrom(R.hash("guest" + k)), a = R.newRun(seed), b = R.newRun(seed, "rkfht:"); assert.equal(a.boss, "pallet", "a new player meets the area's own boss"); assert.equal(a.ray, 0); met.add(b.boss); met.add("ray" + b.ray); } assert.deepEqual([...met].sort(), ["brick", "pallet", "ray0", "ray1", "ray2", "swipes"]);
  for (const a of R.AREA_IDS) for (const x of R.AREAS[a].guests) assert.ok(["swipes", "brick", "midnight", "ray"].includes(x));
  let s = R.newRun("BONUS2", "rk:"); s = { ...s, ray: 1, phase: "map", order: 2 }; s = R.act(s, ["g", "yard"]); assert.equal(s.bonus, 1); assert.equal(R.bossOf(s), "ray"); assert.ok(!s.board.points); const won = R.act({ ...s, goal: 1, score: 1 }, ["f"]); assert.equal(won.phase, "won"); assert.equal(won.reward.base, R.BONUS); assert.equal(won.own.length, 2, "no lamp part");
  s.goal = 1e9; for (let i = 0; i < 3; i++) s = R.act(s, ["f"]); assert.equal(s.phase, "missed"); s = R.act(s, ["o"]); assert.equal(s.phase, "play"); assert.equal(s.order, 3); assert.equal(s.bonus, 0); assert.equal(R.bossOf(s), null);
});
test("the start of a run is a short text that cannot be made up", () => {
  assert.equal(R.startText({ own: ["key", "ram"], powers: [] }), "rk:"); assert.equal(R.startText({ fair: 1, powers: [] }), "*:"); assert.deepEqual(R.readStart("rk:").own, ["ram", "key"]); for (const bad of ["r", "zz:", "rr:", "r:k", "*:z", "a:b:c", "*r:"]) if (bad !== "r") assert.equal(R.readStart(bad), null, bad); assert.equal(R.newRun("AAAAAA", "q:"), null);
  const a = playRun("STARTS".replace(/[ILOU]/g, "A"), { start: "*:", skill: 0.5 }); assert.deepEqual(R.replay(a.state.seed, a.moves, "*:"), a.state);
});
test("a boss's plan is the same for everyone, and only bosses have one", () => { const a = R.newRun("PLAN01"); assert.equal(a.plan, null); for (const id of R.BOSSES) assert.deepEqual(fight(id).plan, fight(id).plan); });
test("ice needs two hits, or one of red", () => {
  const f = { ...crate("g"), ice: 1 }; let r = run({ "2,2": f, "3,2": crate() }); assert.equal(r.cargo, 10); assert.deepEqual(r.thawed, [R.at(2, 2)]); assert.equal(run({ "1,2": g("red"), "2,2": f }).cargo, 10); assert.equal(run({ "2,2": f, "4,2": g("back") }).cargo, 10, "there and back");
});
for (const [kind, ids, tests] of [["glass", R.GLASS_IDS, glassTests], ["permit", R.PERMIT_IDS, permitTests], ["boss", R.BOSSES, bossTests]]) {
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
test("challenge codes survive typing mistakes, and carry the maker's two powers", () => {
  const code = R.challengeCode("7K3QPM", 48210, ["ram", "twin"]), want = { seed: "7K3QPM", score: 48210, start: "*:rt" };
  assert.deepEqual(R.readCode(code), want);
  assert.deepEqual(R.readCode(" " + code.toLowerCase().replace(/-/g, " ")), want);
  assert.equal(R.readCode(code.slice(0, -1) + (code.endsWith("0") ? "1" : "0")), null);
  assert.equal(R.readCode("hello"), null); assert.deepEqual(R.readCode("K8K461-000VRE-N5"), { old: 1 }); assert.deepEqual(R.readCode("7K3QPM-00000M-6MX"), { old: 1 }, "from version 4"); assert.equal(R.readCode("7K3QPM-00000M-6MY"), null);
  for (const had of [[], ["fog"], ["key", "heat"]]) { const s = R.newRun("7K3QPM", R.readCode(R.challengeCode("7K3QPM", 5, had)).start); assert.equal(s.powers.length, 2); assert.ok(had.every(p => s.powers.includes(p)) && s.fair); }
});
test("daily runs: two powers for everyone, not always the same two", () => {
  const all = new Set(); for (let d = 1; d < 90; d++) { const start = R.dailyStart(R.dailySeed("day" + d)), q = R.readStart(start); assert.equal(q.powers.length, 2); assert.ok(q.fair); all.add(start); } assert.equal(all.size, 10, "every pair comes up");
});
test("Ram Beam: the first wall each shot breaks for good, multiplier +3", () => {
  const cells = { "1,2": wall(), "2,2": wall(), "3,2": crate() }, r = run(cells, { powers: ["ram"] }); assert.equal(r.chain, 4); assert.deepEqual(r.broken, [R.at(1, 2)]); assert.equal(r.cargo, 0);
  assert.equal(run({ "1,2": wall(), "3,2": crate() }, { powers: ["ram"] }).score, 40); assert.equal(run({ "1,2": wall(), "3,2": crate() }).score, 0);
  const s = at({ order: 1, start: "r:r" }); s.board.cells.fill(null); s.board.dock = { side: 0, i: 2 }; s.board.cells[R.at(1, 2)] = wall(); s.board.cells[R.at(3, 2)] = crate("w", 1); const n = R.act(s, ["f"]); assert.ok(!n.board.cells[R.at(1, 2)]?.wall); assert.deepEqual(n.cargo, ["w1"], "and the light went through");
});
test("Fog Lamp: crates beside the light pay half, once each, and lit ones pay in full only", () => {
  const r = run({ "2,1": crate("w", 20), "2,3": crate("r", 10), "2,0": crate(), "3,2": crate() }, { powers: ["fog"] }); assert.equal(r.cargo, 10 + 5 + 10); assert.equal(r.events.filter(e => e.k === "fog").length, 2);
});
test("Heat Beam: white light counts as red and thaws ice at once; Customs is not fooled", () => {
  assert.equal(run({ "2,2": crate("r") }, { powers: ["heat"] }).cargo, 20); assert.equal(run({ "2,2": crate("b") }, { powers: ["heat"] }).cargo, 10); assert.equal(run({ "2,2": crate("w") }, { powers: ["heat"] }).cargo, 10);
  assert.equal(run({ "2,2": { ...crate("b"), ice: 1 } }, { powers: ["heat"] }).cargo, 10); assert.equal(run({ "2,2": { ...crate("b"), ice: 1 } }).cargo, 0);
  assert.equal(run({ "2,2": crate("r") }, { powers: ["heat"], permits: ["customs"] }).cargo, 0);
});
test("Switch Key: once an order, any open side, and undo gives it back", () => {
  for (const seed of ["7K3QPM", "AREA22", "BOSS01"]) { const s = R.newRun(seed, "k:k"), here = s.board.dock.side; assert.equal(R.act(s, ["k", here]), null); assert.equal(R.act(s, ["k", 7]), null);
    for (let d = 0; d < 4; d++) { if (d === here) continue; const n = R.act(s, ["k", d]); assert.equal(n.board.dock.side, d); assert.ok(!n.board.cells[R.at(...R.dockCell(n.board.dock))]?.wall); assert.ok(R.canUndo(n)); assert.equal(R.act(n, ["k", (d + 1) % 4]), null, "only once"); n.goal = 1e9; const m = R.act(n, ["f"]); assert.equal(m.board.dock.side, d, "the train stays there"); assert.equal(R.act(m, ["k", here]), null, "still only once"); } }
  assert.equal(R.act(R.newRun("7K3QPM"), ["k", 1]), null, "not without the power");
});
test("Twin Headlight: one shot an order, from the other side, cargo but no multiplier", () => {
  const cells = { "0,2": g("green"), "1,2": wall(), "3,2": g("express"), "2,2": crate() }; assert.equal(run(cells).score, 0);
  const r = run(cells, { more: { twin: 1 } }); assert.equal(r.cargo, 10); assert.equal(r.chain, 2, "only the first light's glass counts");
  const s = { ...R.newRun("7K3QPM", "t:t"), goal: 1e9 }, n = R.act(s, ["w"]); assert.equal(n.twin, 1); assert.ok(R.canUndo(n)); assert.equal(R.act(n, ["w"]), null); const m = R.act(n, ["f"]); assert.equal(m.twin, 0); assert.equal(R.act(m, ["w"]), null, "once an order"); assert.equal(R.act(R.newRun("7K3QPM"), ["w"]), null);
});
test("a power won on the way joins the run if there is room, and opens the way at once", () => {
  const win = start => { const s = at({ boss: "pallet", start }); s.score = 1e6; return R.act(s, ["f"]); };
  let n = win(""); assert.deepEqual([n.own, n.powers], [["ram"], ["ram"]]); assert.ok(R.opened(n, "harbour")); n = win("kf:kf"); assert.deepEqual(n.powers, ["key", "fog"]); assert.ok(n.own.includes("ram"));
  n = win("*:kf"); assert.deepEqual([n.own, n.powers], [[], ["key", "fog"]]); assert.equal(R.readStart("rkf:rkf"), null, "no more than two");
});
test("whole runs with powers replay to the same score", () => { for (const start of ["rk:rk", "*:ft", "rkfht:ht", "*:kt"]) for (let i = 0; i < 6; i++) { const seed = R.seedFrom(R.hash("pw" + start + i)), r = playRun(seed, { skill: 0.6, start }), again = R.replay(seed, r.moves, start); assert.equal(again.total, r.state.total); assert.equal(again.phase, r.state.phase); } });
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
  assert.equal(go(["f"]).last.score, 20); go(["p", 0, 14]); assert.equal(R.simulate(s).cargo, 0, "the mirror first points the wrong way"); go(["t", 14]); go(["f"]); assert.deepEqual(s.last, { score: 80, cargo: 40, chain: 2 });
  assert.equal(R.simulate(s).cargo, 0, "the red crates have shipped"); go(["t", 14]); assert.equal(R.simulate(s).cargo, 40, "and the new ones are the other way"); assert.equal(s.hand[0], "red"); assert.equal(s.phase, "play"); go(["p", 0, 12], ["f"]); assert.equal(s.last.score, 240); assert.equal(s.phase, "won");
});

test("the Relaxed ride: lower targets, the same boards, and only where it was chosen", () => {
  const a = R.newRun("BCBQSM", "rk:rk"), b = R.newRun("BCBQSM", "rk:rk:e"); assert.equal(b.easy, 1); assert.equal(a.easy, undefined); assert.deepEqual([b.board, b.hand, b.powers], [a.board, a.hand, a.powers]); R.TARGETS.forEach((t, i) => { assert.ok(R.EASY[i] < t); assert.equal(R.targetAt(b, i), R.EASY[i]); assert.equal(R.targetAt(a, i), t); });
  assert.ok(R.EASY.every((t, i) => !i || t > R.EASY[i - 1])); for (const bad of ["rk:rk:x", "rk:rk:", "rk:rk:e:e"]) assert.equal(R.readStart(bad), null, bad); for (let d = 0; d < 40; d++) assert.equal(R.newRun("BCBQSM", R.dailyStart("day" + d)).easy, undefined); assert.equal(R.newRun("BCBQSM", R.readCode(R.challengeCode("BCBQSM", 500, b.powers)).start).easy, undefined);
});
// Random boards with random glass, permits and powers. Used to check promises that must hold on every board.
const wild = (n, powers, fn) => { const r = R.rng("wild" + powers), pick = a => a[Math.floor(r() * a.length)]; for (let k = 0; k < n; k++) { const boss = r() < 0.35 ? pick(R.BOSSES) : undefined, s = at({ ...(boss ? { boss } : { order: pick([1, 4, 7]), area: pick(R.AREA_IDS.slice(0, 5)) }), seed: R.seedFrom(Math.floor(r() * 2 ** 30)) }), c = s.board.cells; s.permits = R.PERMIT_IDS.filter(() => r() < 0.3); s.powers = [...powers, ...R.POWERS.filter(p => !powers.includes(p) && r() < 0.35)]; s.shot = Math.floor(r() * 3); for (let j = 0; j < 9; j++) { const i = Math.floor(r() * 25); if (!c[i]) { const g = pick(R.GLASS_IDS); c[i] = { glass: g, rot: Math.floor(r() * R.GLASS[g].rot), n: j, stock: 20 }; } } fn(s, k); } };
test("the Twin Headlight never lowers a score, and adds no multiplier", () => {
  const s = R.replay("MDY6AX", [["p", 0, 3], ["p", 0, 4]], "*:kt"); assert.equal(R.simulate(s).score, 120); assert.equal(R.simulate({ ...s, twin: 1 }).score, 210);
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
    const glass = n.board.cells.filter(c => c?.glass).length + n.board.cells.filter(c => c?.wall).length; assert.ok(glass >= s.board.cells.filter((c, i) => c?.glass && !(s.permits.includes("fragile") && res.glassHit.includes(i)) && !s.board.hot?.includes(i)).length - (n.plan?.nest ? 1 : 0), "no glass is covered");
    const shut = i => n.plan?.walls?.includes(i) || n.plan?.locks?.includes(i), empty = n.board.cells.flatMap((c, i) => c || shut(i) || lit.has(i) ? [] : [i]), onLit = n.moved.in.filter(i => lit.has(i)); if (n.moved.in.some(shut)) few++;
    for (const i of n.moved.in) assert.ok(n.board.cells[i].crate); if (onLit.length) { tight++; const path = new Set(R.simulate({ ...n, board: { ...n.board, cells: n.board.cells.map((c, i) => n.moved.in.includes(i) ? null : c) } }).events.map(e => e.i)); assert.ok(empty.every(i => path.has(i)) || n.plan, "a lit square is used only when there is no other room"); }
  });
  assert.ok(shots === 6000 && tight < shots * 0.03 && few < shots * 0.002, `${shots} shots, ${tight} short of room, ${few} on boards`);
});
test("new crates leave room to build on the light's path", () => { let n = 0, ok = 0; for (let k = 0; k < 150; k++) { const seed = R.seedFrom(R.hash("room" + k)); let s = R.newRun(seed); for (const m of playRun(seed, { skill: 0.12 }).moves) { s = R.act(s, m); if (m[0] !== "f" || s.phase !== "play" || !s.moved) continue; n++; const path = [...new Set(R.simulate(s).events.map(e => e.i))]; if (path.filter(i => R.canPlace(s, i)).length >= 2) ok++; } } assert.ok(ok / n > 0.93, `${ok} of ${n}`); });
test("firing again without building scores almost nothing", () => { let a = 0, b = 0; for (let k = 0; k < 200; k++) { const s = { ...R.newRun(R.seedFrom(R.hash("idle" + k))), goal: 1e9 }, step = bestStep(s); let q = step.move.reduce((x, m) => R.act(x, m), s); q = R.act(q, ["f"]); a += q.last.score; q = R.act(q, ["f"]); b += q.last.score; } assert.ok(b < a * 0.05, `${a} then ${b}`); });
test("ice, tide, Safety stock and the last shot with shipping crates", () => {
  const blank = (cells, more) => ({ ...R.newRun("7K3QPM"), ...pos(cells, more), goal: 1e9, plan: null, pile: [], cargo: [], held: [] }); let s = blank({ "2,2": { ...crate("r", 20), ice: 1 }, "3,2": crate() }); s = R.act(s, ["f"]); assert.deepEqual(s.cargo, ["w10"], "a crate that only thawed stays"); assert.ok(s.board.cells[12].crate && !s.board.cells[12].ice); s = R.act(s, ["f"]); assert.deepEqual(s.cargo, ["w10", "r20"]); assert.ok(s.board.cells.filter(c => c?.crate).every(c => !c.ice), "new crates come without ice");
  s = blank({ "1,2": g("safety") }); s = R.act(R.act(s, ["f"]), ["f"]); assert.equal(R.simulate(s).cargo, 30); s = blank({ "2,4": crate("w", 20) }, { row: 4, shot: 1, danger: { tide: 1 } }); s = R.act(s, ["f"]); assert.deepEqual([s.last.cargo, s.cargo], [10, ["w20"]], "half pay, full value");
  s = blank({ "2,2": crate() }, { shot: 2 }); s = R.act(s, ["f"]); assert.equal(s.phase, "lost"); assert.deepEqual([s.moved.in, s.board.cells[12].crate], [[], "w"], "nothing moves once the order is over");
});
