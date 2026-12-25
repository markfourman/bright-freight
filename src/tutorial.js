// The tutorial's script: one small order, one action at a time, then a practice order.
// want: "next" (read, then tap Next), "pick" a card, "place" on a cell, "turn" a cell, or "fire".
import * as R from "./rules.js";
export const PRACTICE = "BCBQSM";   // one mirror ships this order in one shot
export const GOAL = 250;
export const STEPS = [
  { want: "next", at: "train" }, { want: "next", at: 6 }, { want: "fire" },
  { want: "next", at: "#sc" }, { want: "next", at: ".pips" },
  { want: "pick", card: 0 }, { want: "place", cell: 9 }, { want: "turn", cell: 9 }, { want: "fire" },
  { want: "next" }, { want: "next", at: 9 },
  { want: "pick", card: 0 }, { want: "place", cell: 7 }, { want: "fire" },
];
export function startState() {
  const s = R.newRun(PRACTICE), cells = Array(25).fill(null);
  cells[6] = { crate: "w", v: 10 }; cells[8] = { crate: "w", v: 10 }; cells[14] = { crate: "r", v: 10 }; cells[19] = { crate: "r", v: 10 };
  return { ...s, goal: GOAL, board: { cells, dock: { side: 0, i: 1 } }, hand: ["mirror", "red"], pile: [], handSize: 2 };
}
