// The boards for the little examples on the big cards. No drawing here, so the tests can check that each one shows what the card says.
import * as R from "./rules.js";
const box = (c, more) => ({ crate: c, v: 10, ...more });
export const sq = (x, y) => R.at(x, y + 1);   // x: 0 to 3, y: 0 to 2. The light comes in from the left along the middle row
const LAY = {
  mirror: [[2, 1], { "2,0": box("w") }], splitter: [[2, 1], { "2,0": box("w"), "2,2": box("w") }], red: [[1, 1], { "3,1": box("r") }], green: [[1, 1], { "3,1": box("g") }], blue: [[1, 1], { "3,1": box("b") }],
  prism: [[2, 1], { "2,0": box("r"), "3,1": box("g"), "2,2": box("b") }], express: [[1, 1], { "3,1": box("w") }], double: [[1, 1], { "2,1": box("w"), "3,1": box("w") }], back: [[3, 1], { "1,1": box("w") }],
  cross: [[1, 1], { "2,0": { glass: "cross", rot: 0, pair: 1 }, "3,0": box("w") }], safety: [[1, 1], { "3,1": box("w") }], convoy: [[1, 1], { "1,0": { glass: "red", rot: 0 }, "1,2": { glass: "blue", rot: 0 }, "3,1": box("w") }],
  flare: [[1, 1], { "3,1": box("w") }], signal: [[1, 1], { "3,1": box("w") }], weigh: [[2, 1], { "0,1": box("w"), "1,1": box("w") }], dye: [[1, 1], { "0,1": { glass: "blue", rot: 0 }, "2,1": box("r"), "3,1": box("g") }],
  lantern: [[2, 1], { "2,0": box("w"), "2,2": box("w") }], header: [[2, 1], { "1,1": { glass: "express", rot: 0 }, "3,1": box("w") }],
};
export const hasDemo = id => !!LAY[R.base(id)];
let blank;
export function demoState(id) {
  const g = R.base(id), [spot, rest] = LAY[g]; blank ||= R.newRun("7K3QPM"); const cells = Array(R.SIZE * R.SIZE).fill(null);
  for (const k in rest) cells[sq(...k.split(",").map(Number))] = { n: 1, stock: 0, ...rest[k] };
  const me = { glass: g, rot: 0, n: 1, stock: g === "safety" ? 20 : 0, ...(R.shiny(id) ? { up: 1 } : {}), ...(g === "cross" ? { pair: 1 } : {}) }; cells[sq(...spot)] = me;
  const s = { ...blank, order: 0, permits: [], powers: [], plan: null, spent: [], placed: 1, did: 1, boil: 0, twin: 0, coins: 0, board: { cells, dock: { side: 0, i: 2 } } }; if (g === "safety") s.shot = R.shotsAllowed(s) - 1;
  // Turned the way that lights the most crates.
  let best = 0, top = -1; for (let r = 0; r < R.GLASS[g].rot; r++) { me.rot = r; const n = R.simulate(s).events.filter(e => e.k === "crate").reduce((a, e) => a + e.v, 0); if (n > top) { top = n; best = r; } } me.rot = best; return s;
}
