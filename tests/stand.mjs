// A run standing at the start of an order. boss: who is met there. mad: already past half health. shots: how many have been fired.
import * as R from "../src/rules.js";
const HOMES = { ...Object.fromEntries(R.AREA_IDS.map(a => [R.AREAS[a].boss, a])), swipes: "warehouse" };
export const at = ({ boss, area, order, seed = "7K3QPM", start = "", more = {}, mad = false, shots = 0 } = {}) => {
  area ||= HOMES[boss] || (order === undefined ? "warehouse" : ["warehouse", "yard", "forge", "quarry", "tower"][R.zoneOf(order)]); const leg = R.legOf(area); order ??= leg * 3 + 2;
  const line = ["warehouse", "yard", "forge", "quarry", "tower"].slice(0, leg); let s = { ...R.newRun(seed, start), order: order - 1, phase: "shop", shop: { items: [] }, area, ...more }; if (leg === 4) s.beaten = ["pallet", "spike", "ymir"];
  if (order % 3 === 0 && order) { s = { ...s, phase: "map", area: line.at(-1), route: line }; s = R.act(s, ["g", area]); if (!s) throw new Error("no way to " + area); }
  else if (order) { s = { ...s, route: [...line, area], boss: boss || s.boss }; if (!boss) s.boss = R.AREAS[area].boss; s = R.act(s, ["n"]); if (s.phase === "fork") { s = R.act({ ...s, fork: [{ id: "rush", k: 1 }, s.fork[1]] }, ["y", 0]); s.way = null; } } else { s = { ...R.newRun(seed, start), ...more }; }
  if (mad) s.score = Math.ceil(R.targetOf(s) * 0.55); for (let i = 0; i < shots; i++) s = R.act(s, ["f"]); return s;
};
export const saved = (s, more = {}) => ({ seed: s.seed, start: "", mode: "free", moves: [["f"]], s, done: false, ...more });
