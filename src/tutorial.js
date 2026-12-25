// The tutorial's script: one small order, one action at a time (11 steps), then a practice order for those who want one.
// want: "next" (read, then tap Next), "pick" a card, "place" on a cell, "turn" a cell, or "fire".
import * as R from "./rules.js";
export const PRACTICE = "FW9MZF";   // one mirror ships this order in one shot
export const GOAL = 250;
export const STEPS = [
  { want: "fire" }, { want: "next", at: "#sc" },
  { want: "pick", card: 0 }, { want: "place", cell: 14 }, { want: "turn", cell: 14 }, { want: "fire" }, { want: "next", at: 14 },
  { want: "turn", cell: 14 }, { want: "pick", card: 0 }, { want: "place", cell: 12 }, { want: "fire" },
];
export function startState() {
  const s = R.newRun(PRACTICE), cells = Array(25).fill(null);
  cells[11] = { crate: "w", v: 10 }; cells[13] = { crate: "w", v: 10 }; cells[19] = { crate: "r", v: 20 }; cells[24] = { crate: "r", v: 20 };
  return { ...s, goal: GOAL, board: { cells, dock: { side: 0, i: 2 } }, due: [[1, 22], [9, 4]],   // due: where the new crates land after each shot
    hand: ["mirror", "red"], pile: [], handSize: 2 };
}
