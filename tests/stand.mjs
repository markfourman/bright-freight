// A run standing at the start of an order. boss: who is met there. mad: already past half health. shots: how many have been fired.
import * as R from "../src/rules.js";
const HOMES = { pallet: "warehouse", spike: "yard", pinch: "harbour", cerberus: "forge", ymir: "pass", director: "tower" };
export const at = ({ boss, order = boss === "director" ? 9 : 2, area = HOMES[boss] || (order < 3 ? "warehouse" : order < 6 ? "yard" : "forge"), seed = "7K3QPM", start = "", more = {}, mad = false, shots = 0 } = {}) => {
  let s = { ...R.newRun(seed, start), order: order - 1, phase: "shop", shop: { items: [] }, area, ...more }; s.route = ["warehouse", "yard", "forge", "tower"].slice(0, 1 + Math.floor(order / 3)); s.route[s.route.length - 1] = area; if (boss) s.boss = boss; if (boss === "director") s.beaten = ["pallet", "spike", "ymir"];
  if (order % 3 === 0) { s.order = order; s.phase = "map"; s.route.pop(); s.area = s.route.at(-1); const own = s.own, b = s.boss; s.order--; s.own = R.POWERS.slice(); s = R.act(s, ["g", area]); s.own = own; if (!s) throw new Error("no way to " + area); if (b && R.isBoss(order)) s.boss = b; } else s = R.act(s, ["n"]);
  if (mad) s.score = Math.ceil(R.targetOf(s) * 0.55); for (let i = 0; i < shots; i++) s = R.act(s, ["f"]); return s;
};
export const saved = (s, more = {}) => ({ seed: s.seed, start: "", mode: "free", moves: [["f"]], s, done: false, ...more });
