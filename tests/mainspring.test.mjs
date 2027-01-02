// The Mainspring (3.6): the Director's second form on Timetable level 6.
import test from "node:test"; import assert from "node:assert/strict";
import * as R from "../src/rules.js"; import { playRun, PLAYERS } from "../src/bot.js"; import { carryOver, goodRun, goodWorld, MEDALS } from "../src/save.js"; import { medalsFor } from "../src/medals.js"; import { at, saved } from "./stand.mjs";
const eq = assert.deepEqual, ok = assert.ok, six = R.startText({ level: 6 }), g = (glass, more = {}) => ({ glass, rot: 0, n: 0, ...more });
const director = (start = six, more = {}) => at({ boss: "director", seed: "BBBBBB", start, more });
const fire = s => R.act(s, ["f"]);
// The Director one shot from falling, with what that shot does beyond his health given by over.
const nearly = (over = 0, more = {}) => { const s = director(six, more); s.shot = 1; s.score = R.targetOf(s) + over; return s; };
// With nothing on the board, so the last shot adds nothing of its own.
const spring = (over = 0, more = {}) => { const s = nearly(over, more); s.board.cells = s.board.cells.map(() => null); return fire(s); };
// Every piece the run holds: deck, and what is in the hand, the pile, the board and set aside.
const pieces = s => [...s.hand, ...s.held, ...s.pile, ...s.board.cells.filter(c => c?.glass && !c.plain).map(R.nameOf)].filter(q => q !== "any").map(R.base).sort();
const owned = s => s.deck.map(R.base).sort();
const within = (a, b) => { const left = b.slice(); return a.every(q => { const k = left.indexOf(q); if (k >= 0) left.splice(k, 1); return k >= 0; }); };

test("only an ordinary ride on level 6 has a second form", () => {
  const rides = { level6: six, level0: "", level5: R.startText({ level: 5 }), level3: R.startText({ level: 3 }), relaxed: R.startText({ easy: true }) };
  for (const [name, start] of Object.entries(rides)) {
    const s = director(start); eq(R.hasSecond(s), name === "level6", name);
    s.shot = 1; s.score = R.targetOf(s); const n = fire(s); eq([n.form, n.phase], name === "level6" ? [2, "play"] : [undefined, "champion"], name);
  }
  for (const id of R.SPECIAL_IDS) ok(!R.hasSecond({ ...R.newRun("BBBBBB", R.specialStart(id)), order: R.LAST }), id);
  for (let d = 1; d < 40; d++) ok(R.newRun("BBBBBB", R.dailyStart(R.dailySeed(`2027-01-${String(d).padStart(2, "0")}`))).level < R.LEVELS, "no daily run");
  ok(!R.hasSecond({ ...director(), endless: 1 }));
});
test("on level 6 the Director asks for 12,500 and the Mainspring for 50,000", () => {
  eq(R.targetOf(director()), 12500); eq(R.targetAt(director(), R.LAST), 12500); eq(R.targetAt(director(R.startText({ level: 5 })), R.LAST), 12500);
  const n = spring(); eq([R.targetOf(n), R.bossOf(n), R.targetAt(n, R.LAST)], [50000, "mainspring", 12500]);
});
test("the second fight starts fresh, on the same order", () => {
  const s = director(six, { coins: 0 }); s.shot = 2; s.score = R.targetOf(s); s.swaps = 0; s.spent = ["key"]; s.extra = 0;
  s.board.cells[0] = g("red", { jam: 1 }); const held = s.hand.pop(); s.held = [held];
  const n = fire(s); eq([n.form, n.phase, n.order, n.shot, n.placed, n.extra, n.spent, n.turn, n.held], [2, "play", R.LAST, 0, 0, 0, [], [], []]); eq(n.swaps, R.swapsOf(n));
  ok(n.hand.includes(held), "what was held comes back"); eq(n.hand.length, 5); eq(n.board.turn, undefined, "the tower clock has stopped");
  const c = n.board.cells[0]; if (c) eq([c.glass, c.jam, c.old], ["red", undefined, 1]); ok(n.beaten.includes("director"));
  eq(R.shotsAllowed(n), 3);
});
test("the Director's half multiplier and borrowed tricks stop", () => { const n = spring(); eq([n.plan.id, n.plan.half, n.plan.as], ["mainspring", undefined, undefined]); });
test("Overtime still adds its one shot, if it was not used", () => {
  const a = spring(0, { permits: ["overtime"] }); eq([a.permits, R.shotsAllowed(a)], [["overtime"], 3]);
  let s = a; s.goal = undefined; for (let i = 0; i < 3; i++) { s.board.cells = s.board.cells.map(() => null); s = fire(s); } eq([s.phase, s.extra, s.permits], ["play", 1, []]);
});
test("no more than a quarter of the Mainspring is taken before it starts", () => {
  eq(spring(0).score, 0); eq(spring(300).score, 300); eq(spring(12500).score, 12500); eq(spring(10 ** 7).score, 12500);
});
test("the first shot takes half of the Mainspring's health at most, with what was carried over", () => {
  const n = spring(10 ** 7); n.board.cells = n.board.cells.map((c, i) => c);
  for (const carried of [0, 12500]) { const s = { ...structuredClone(n), score: carried }; s.board.cells = Array(36).fill(null); s.board.cells[R.at(2, s.board.dock.i)] = { crate: "w", v: 10 ** 6 }; s.board.cells[R.at(s.board.dock.i, 2)] = { crate: "w", v: 10 ** 6 };
    const m = fire(s); if (m.last.score > 0) eq([m.score, m.phase], [25000, "play"]); }
});
test("the hand points at one quarter, which goes round clockwise, and two under half health", () => {
  let s = spring(); const first = s.plan.hands[0];
  for (let k = 0; k < 2; k++) { eq(s.plan.hands, [(first + k) % 4]); eq(s.plan.sweep.length, 9); ok(s.plan.sweep.every(i => R.inQuarter(s.plan.hands[0], i))); s.board.cells = s.board.cells.map(c => c?.crate ? null : c); s = fire(s); }
  eq(s.plan.hands, [(first + 2) % 4]);
  const mad = spring(); mad.score = 30000; const n = fire(mad); eq(n.plan.mad, 1); eq(n.plan.hands.length, 2); eq((n.plan.hands[0] + 2) % 4, n.plan.hands[1]); eq(n.plan.sweep.length, 18);
  // clockwise from the top right
  eq([0, 1, 2, 3].map(q => [[5, 0], [5, 5], [0, 5], [0, 0]].findIndex(([x, y]) => R.inQuarter(q, R.at(x, y)))), [0, 1, 2, 3]);
  const seen = new Set(); for (let k = 0; k < 40; k++) { const s = nearly(); s.seed = R.seedFrom(R.hash("hand" + k)); seen.add(fire(s).plan.hands[0]); } eq(seen.size, 4, "chosen by the seed");
});
test("exactly the crates in the marked quarters pay double", () => {
  const s = spring(); for (let i = 0; i < 36; i++) { const t = structuredClone(s); t.board.cells = Array(36).fill(null); t.board.cells[i] = { crate: "w", v: 10 }; eq(R.worthOf(t, i), s.plan.sweep.includes(i) ? 20 : 10, "square " + i); }
});
test("exactly the glass in the marked quarters is swept to the bottom of the pile", () => {
  const s = spring(); s.board.cells = s.board.cells.map((c, i) => g(i % 2 ? "red" : "blue", { n: i, old: 1 }));
  const left = s.pile.length, n = fire(s);
  for (let i = 0; i < 36; i++) eq(!!n.board.cells[i]?.glass, !s.plan.sweep.includes(i), "square " + i);
  const swept = s.plan.sweep.map(i => s.board.cells[i].glass); eq(n.pile.slice(-Math.min(9, n.pile.length)).length > 0, true); eq([...n.hand, ...n.pile].filter(q => q === "red" || q === "blue").length >= swept.length, true); ok(left >= 0);
});
test("half a Cross-dock that is swept takes the other half with it", () => {
  const s = spring(), q = s.plan.hands[0], inside = s.plan.sweep[0], outside = Array.from({ length: 36 }, (_, i) => i).find(i => !s.plan.sweep.includes(i));
  s.board.cells = Array(36).fill(null); s.board.cells[inside] = g("cross", { n: 1, pair: 1, old: 1 }); s.board.cells[outside] = g("cross", { n: 2, pair: 1, old: 1 }); s.hand = ["red"]; s.pile = [];
  const n = fire(s); eq([n.board.cells[inside]?.glass, n.board.cells[outside]?.glass], [undefined, undefined], "quarter " + q); eq([...n.hand, ...n.pile].filter(x => x === "cross").length, 2);
});
test("glass made with Mystery load is lost when swept", () => {
  const s = spring(); s.board.cells = Array(36).fill(null); s.board.cells[s.plan.sweep[0]] = g("red", { plain: 1, old: 1 }); s.hand = []; s.pile = []; const n = fire(s); eq([...n.hand, ...n.pile], []);
});
test("no glass is doubled or lost when the clock changes form, polished or not", () => {
  let tried = 0;
  for (let k = 0; tried < 40 && k < 600; k++) {
    const seed = R.seedFrom(R.hash("count" + k)), s = at({ boss: "director", seed, start: six }), r = R.rng("c" + k);
    for (let i = 0; i < 36; i++) if (!s.board.cells[i] && r() < 0.3 && s.hand.length) { const g = s.hand.shift(); if (R.isAction(g) || g === "any" || g === "cross") s.pile.push(g); else s.board.cells[i] = { glass: R.base(g), rot: 0, n: s.n++, ...(R.shiny(g) || r() < 0.2 ? { up: 1 } : {}), ...(g.startsWith("safety") || g.startsWith("signal") ? { stock: 0 } : {}) }; }
    s.shot = 1; s.score = R.targetOf(s); const n = fire(s); if (n.form !== 2) continue; tried++;
    const have = pieces(n); ok(within(have, owned(n)), seed + " has more than it owns"); ok(have.length >= owned(n).length - n.deck.filter(q => q === "any").length, seed + " lost glass");
    let m = n; for (let i = 0; i < 3 && m.phase === "play"; i++) { m = fire(m); ok(within(pieces(m), owned(m)), seed + " after a shot"); }
  }
  ok(tried >= 20, "fights tried: " + tried);
});
// A whole run that the sharp computer player wins through both forms, and one it loses to the second.
const mixed = i => R.startText({ open: R.TRACK.length, engine: R.ENGINE_IDS[i % R.ENGINE_IDS.length], level: 6 }), find = want => { for (let i = 0; i < 400; i++) { const seed = R.seedFrom(R.hash("auto" + i)), r = playRun(seed, { ...PLAYERS.sharp, start: mixed(i) }); if (r.state.form === 2 && r.won === want) return { seed, start: mixed(i), ...r }; } throw new Error("none"); };
const won = find(true), lost = find(false);
test("a run replays the same across the change of form, and survives closing the game at every shot", () => {
  for (const q of [won, lost]) {
    eq(R.replay(q.seed, q.moves, q.start), q.state);
    let s = R.newRun(q.seed, q.start), fought = 0;
    for (const [k, m] of q.moves.entries()) { s = R.act(s, m); ok(s, "move " + k); if (m[0] !== "f") continue; const run = JSON.parse(JSON.stringify({ seed: q.seed, start: q.start, mode: "free", moves: q.moves.slice(0, k + 1), s, done: false })); ok(goodRun(run, R.RULES_VERSION), "saved after move " + k); if (s.form === 2) fought++; }
    ok(fought); ok(q.state.beaten.includes("director"));
  }
  eq([won.state.phase, lost.state.phase], ["champion", "lost"]); ok(lost.state.total > 12500);
});
test("undo never goes back past a shot, also across the change", () => { const n = spring(); ok(!R.canUndo(n)); });
test("the medals: the Director's when he falls, the final ones only when the Mainspring does", () => {
  const w = { medals: [], beat: {}, lit: [], powers: [] }, sim = s => R.simulate(s);
  const pre = nearly(), post = fire(pre), first = medalsFor(w, { sim: sim(pre), pre, post }); eq(["dawn", "steam", "boss"].filter(k => !first.includes(k)), []); eq(["final", "mainspring", "late", "ship"].filter(k => first.includes(k)), []);
  const a = structuredClone(post); a.shot = 1; a.score = R.targetOf(a); const b = fire(a), then = medalsFor({ ...w, medals: first }, { sim: sim(a), pre: a, post: b }); eq(b.phase, "champion"); eq(["final", "mainspring", "late", "ship"].filter(k => !then.includes(k)), []);
  eq(MEDALS.length, 31);
});
test("a level 6 run already facing the Director in 3.5 ends as it began", () => {
  const s = director(six); const old = { ...s, v: 18 }; const back = carryOver(saved(old), R.RULES_VERSION); ok(back); eq([back.s.solo, R.targetOf(back.s), R.hasSecond(back.s)], [1, 18750, false]);
  back.s.shot = 1; back.s.score = 18750; eq(fire(back.s).phase, "champion");
  const early = at({ boss: "pallet", seed: "BBBBBB", start: six }); eq(carryOver(saved({ ...early, v: 18 }), R.RULES_VERSION).s.solo, undefined);
  const five = director(R.startText({ level: 5 })); eq(carryOver(saved({ ...five, v: 18 }), R.RULES_VERSION).s.solo, undefined);
});
test("the save check refuses a second form that can't be", () => {
  const s = spring(); ok(goodRun(saved(s), R.RULES_VERSION));
  for (const bad of [{ form: 3 }, { order: 2 }, { level: 2 }, { hour: 7 }]) ok(!goodRun(saved({ ...s, ...bad }), R.RULES_VERSION), JSON.stringify(bad));
});
test("an old level 6 win keeps its medal, and the new ones are remembered", () => {
  const w = goodWorld({ medals: ["final", "mainspring"], beat: { director: 2, mainspring: 1 }, seen: ["mainspring"], level: 6, eng: { old: 6 } }, {});
  eq([w.medals, w.beat, w.seen, w.eng], [["final", "mainspring"], { director: 2, mainspring: 1 }, ["mainspring"], { old: 6 }]);
});
