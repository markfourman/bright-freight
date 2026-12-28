// The climb: the Timetable's seven levels, as platforms on the way up to a lighthouse. The real ending is at the top.
import * as R from "./rules.js"; import { world } from "./world.js"; import { t, lang } from "./text.js"; import { pic } from "./pics.js"; import climbPic from "./art/scenes/climb.webp"; export { climbPic };
const TOP = R.LEVELS + 1, C = () => lang() === "fr" ? "\u00a0: " : ": ";
// Where the platforms are on the painting, from the bottom up, and the lighthouse last (shares of its width and height).
const SPOT = [[73, 75.5], [32, 65.5], [72, 56.3], [37, 47.7], [68, 39.5], [34, 32], [64.500, 25], [50, 8.700]];
export const won = w => w.medals.includes("final"), beaten = (w, lv) => lv < w.level || (lv === R.LEVELS && won(w)), climbed = w => Math.max(0, w.level - 1) + (won(w) ? 1 : 0);
const nameOf = lv => lv === TOP ? t("topName") : lv ? t("lv", lv) : t("lv0");
// What a win at this level brings, in a few words.
export const climbLine = (w, lv) => beaten(w, lv) ? t("stepBeaten") : lv > w.level ? t("stepShut", nameOf(w.level)) : lv === R.LEVELS ? t("stepLast") : t("stepOpen", lv + 1);
const dots = w => `<span class="rungs" role="img" aria-label="${t("climbAt", climbed(w), R.LEVELS)}">${Array.from({ length: R.LEVELS }, (_, i) => `<i class="${beaten(w, i + 1) ? "on" : i + 1 === w.level ? "now" : ""}"></i>`).join("")}</span>`;
// On the last page of a won run. first: the player's very first win, which opens the climb.
export const climbCard = (w, first) => { pic(climbPic); return `<div class="peakcard"><div class="view"></div><div><h3>${t(first ? "climbNew" : "climb")}</h3><p>${won(w) ? t("topDone") : first ? t("climbLead") : `<b>${nameOf(w.level)}.</b> ${climbLine(w, w.level)}`}</p>${dots(w)}<button class="btn go" data-do="peak">${t("seeClimb")}</button></div></div>`; };
function tell(w, at) {
  if (at === TOP) return `<b>${t("topName")}</b><p>${won(w) ? t("topDone") : t("top_d", R.LEVELS)}</p>`;
  const rules = Array.from({ length: at }, (_, i) => t(`lv${i + 1}_d`)); return `<b>${at ? t("timetable") + C() : ""}${nameOf(at)}</b><p class="rule">${at ? rules.at(-1) : t("lv0_d")}</p>${at > 1 ? `<p><small>${t("stepRules")}${C()}${rules.slice(0, -1).join(" ")}</small></p>` : ""}<p class="goal">${climbLine(w, at)}</p>`;
}
// kit: what main.js lends: its window, sounds and what happens next.
export function climbSheet(kit) {
  const w = world(), dlg = document.querySelector("dialog"), $ = id => document.getElementById(id); let at = won(w) ? TOP : Math.max(0, w.level); if (kit.back && at !== TOP) at = w.lv;
  const mark = lv => lv === TOP ? kit.svg("lamp") : beaten(w, lv) ? "✓" : lv > w.level ? kit.svg("shut") : lv || "★";
  const foot = () => { const go = at === TOP ? won(w) && `<button class="btn go" data-do="see">${t("topSee")}</button>` : `<button class="btn go" data-do="ride" ${at > w.level ? "disabled" : ""}>${t("rideHere")}</button>`; return go || `<button class="btn go" data-do="ride" disabled>${t("rideHere")}</button>`; };
  const show = () => { $("step").innerHTML = tell(w, at); $("sf").innerHTML = foot(); for (const b of $("sb").querySelectorAll("[data-step]")) b.setAttribute("aria-pressed", +b.dataset.step === at); };
  pic(climbPic); kit.sheet(t("climb"), `<div id="mount"><div class="cliff">${SPOT.map(([x, y], lv) => `<button class="step ${lv === TOP ? "top" : ""} ${lv === TOP ? (won(w) ? "done" : "shut") : beaten(w, lv) ? "done" : lv > w.level ? "shut" : "now"}" data-step="${lv}" style="left:${x}%;top:${y}%" aria-label="${nameOf(lv)}. ${lv === TOP ? "" : climbLine(w, lv)}">${mark(lv)}</button>`).join("")}</div></div><div id="ledge"><p class="lead">${t("climbLead")}</p><div id="step" class="plate" aria-live="polite"></div></div>`, {
    step: k => { at = +k; kit.snd.play("tap"); show(); }, do: k => { if (k === "ride") kit.ride(at); if (k === "see") kit.story(kit.again); },
  }, { cls: "peak", foot: " " });
  show(); const m = $("mount"), b = dlg.querySelector(`[data-step="${at}"]`); if (m && b) m.scrollTop = b.offsetTop - m.clientHeight * 0.55;
}
