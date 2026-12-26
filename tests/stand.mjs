// A run standing at the start of an order. boss: who is met there. mad: already past half health. shots: how many have been fired.
import * as R from "../src/rules.js";
const HOMES = { ...Object.fromEntries(R.AREA_IDS.map(a => [R.AREAS[a].boss, a])), swipes: "warehouse", ...Object.fromEntries(R.BEASTS.map(b => [b, R.AREA_IDS.find(a => R.AREAS[a].beasts?.includes(b))])) };
export const at = ({ boss, area, order, seed = "7K3QPM", start = "", more = {}, mad = false, shots = 0 } = {}) => {
  area ||= HOMES[boss] || (order === undefined ? "warehouse" : ["warehouse", "yard", "forge", "quarry", "tower"][R.zoneOf(order)]); const leg = R.legOf(area); const wild = R.isBeast(boss); order ??= leg * 3 + (wild ? 1 : 2);   // a beast blocks the way to an area's second order
  const line = ["warehouse", "yard", "forge", "quarry", "tower"].slice(0, leg); let s = { ...R.newRun(seed, start), order: order - 1, phase: "shop", shop: { items: [] }, area, ...more }; if (leg === 4) s.beaten = ["pallet", "spike", "ymir"];
  if (order % 3 === 0 && order) { s = { ...s, phase: "map", area: line.at(-1), route: line }; s = R.act(s, ["g", area]); if (!s) throw new Error("no way to " + area); }
  else if (order) { s = { ...s, route: [...line, area], boss: (!wild && boss) || s.boss }; if (!boss || wild) s.boss = R.AREAS[area].boss; s = R.act(s, ["n"]); if (s.phase === "fork") { s = R.act({ ...s, fork: [{ id: "beast", k: wild ? R.WILD : 1, ...(wild ? { who: boss } : {}) }, s.fork[1]] }, ["y", 0]); if (!wild) s.way = null; } } else { s = { ...R.newRun(seed, start), ...more }; }
  if (mad) s.score = Math.ceil(R.targetOf(s) * 0.55); for (let i = 0; i < shots; i++) s = R.act(s, ["f"]); return s;
};
export const saved = (s, more = {}) => ({ seed: s.seed, start: "", mode: "free", moves: [["f"]], s, done: false, ...more });
