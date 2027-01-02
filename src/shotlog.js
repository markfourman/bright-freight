// The record of an order's shots: what each one scored, and what every piece did for it. Only shots that have been fired, never a forecast.
import * as R from "./rules.js"; import { t, num, lang } from "./text.js"; import { kw } from "./words.js";
// The runs through this order, from the moves themselves: the state just before each shot, and what the shot did.
export function shotsOf(run) {
  let s = run.base || R.newRun(run.seed, run.start), out = [], key = ""; const at = s => s.order + "/" + s.bonus + "/" + (s.step ?? "") + "/" + (s.form ?? ""), now = at(run.s);
  for (const m of run.moves) { if (m[0] === "f" && s?.phase === "play") { const k = at(s); if (k !== key) { out = []; key = k; } out.push({ pre: s, sim: R.simulate(s) }); } s = R.act(s, m); if (!s) return []; }
  return key === now ? out : [];
}
// What each piece of glass gave, and why one gave nothing.
export function detail({ pre, sim }) {
  const cells = pre.board.cells, mates = R.matesOf(cells), got = new Map(), main = new Set(), other = new Set(), mul = new Map(); let crates = 0, fog = 0, walls = 0;
  for (const e of sim.events) { if (e.k === "glass") { main.add(e.i); got.set(e.i, (got.get(e.i) || 0) + (e.add || 0)); if (e.mul) mul.set(e.i, (mul.get(e.i) || 1) * e.mul); if (e.pay) crates += e.pay; } else if (e.k === "crate") { crates += e.v; walls += e.add || 0; } else if (e.k === "fog") fog += e.v; else if (e.add) walls += e.add; }
  if (pre.twin) for (const [i, n] of got) if (!n && !cells[i].plain && cells[i].glass !== "header") other.add(i);
  const glass = cells.flatMap((c, i) => c?.glass ? [{ i, id: R.nameOf(c), plain: !!c.plain, add: got.get(i) || 0, mul: mul.get(i) || 0, why: got.get(i) || mul.has(i) ? "" : c.plain && main.has(i) ? "whyPlain" : other.has(i) ? "whyTwin" : !main.has(i) && mates.has(i) && main.has(mates.get(i)) ? "whyExit" : !main.has(i) ? "whyMissed" : "" }] : []).sort((a, b) => b.mul - a.mul || b.add - a.add);
  return { crates, fog, walls, glass };
}
const box = (a, b) => `<div class="did"><span>${a}</span><b>${b}</b></div>`;
// fired: how many shots this order has had. A run carried over from an older version starts its record where it was carried.
export function logHtml(list, at, pic, fired = 0) {
  const old = fired > 0 && !(list[0]?.pre.shot === 0) ? `<p class="note">${t("logOld")}</p>` : "";
  if (!list.length) return old || `<p>${t("noShots")}</p>`;
  return `<p>${t("logHelp")}</p>${old}${list.map((q, k) => { const { sim, pre } = q, on = k === at, times = Math.round(sim.factor * sim.steam * 100) / 100, tg = R.targetOf(pre), cap = R.bossOf(pre) && !pre.shot ? Math.ceil(tg * R.HOLD) : Infinity, d = on && detail(q);
    return `<button class="item shotrow" data-shot="${k}" aria-expanded="${on}"><b>${t("shotNo", pre.shot + 1)}</b><span class="sum"><i class="ca">${num(sim.cargo)}</i> × <i class="mu">${num(sim.chain)}</i></span><strong>${num(sim.score)}</strong></button>${!on ? "" : `<div class="plate shotmore">${box(kw(t("logCrates", num(d.crates))), "")}${d.fog ? box(t("logFog", num(d.fog)), "") : ""}${sim.bonus.map(b => box(t(b.permit || b.power || b.card), [b.cargo && `<i class="ca">+${num(b.cargo)}</i>`, b.chain && `<i class="mu">+${num(b.chain)}</i>`].filter(Boolean).join(" "))).join("")}${d.walls ? box(t("logExtra"), `<i class="mu">+${num(d.walls)}</i>`) : ""}${d.glass.map(g => `<div class="did">${pic("tile", g.id, g.plain ? 'data-plain="1"' : "")}<span>${t(g.id)}${g.why ? `<small>${t(g.why)}</small>` : ""}</span><b><i class="${g.why ? "no" : "mu"}">${g.mul ? "×" + g.mul : "+" + num(g.add)}</i></b></div>`).join("")}${times !== 1 ? box(t("logTimes", num(times)), "") : ""}${sim.idle ? `<p class="note">${t("lazyNote")}</p>` : ""}${sim.bounced ? `<p class="note">${t("bounced")} ${num(sim.raw)} &lt; ${num(pre.plan.skin)}. ${t("golem_d")}</p>` : ""}${sim.score > cap ? `<p class="note">${t("logHeld", num(cap))}</p>` : ""}</div>`}`; }).join("")}`;
}
