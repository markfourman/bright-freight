// When a shot is special. No drawing here, so that the tests can count how often it happens.
import * as R from "./rules.js";
// heat: 0 pale, 1 gold, 2 molten from the target on, 3 jewels for a score that has left the scale.
export const heatOf = (v, tg) => v >= 100000 || (v >= 20000 && v >= tg * 5) ? 3 : v >= tg ? 2 : v >= tg * 0.35 ? 1 : 0;
export const NEAR = 0.05, HUGE = 3, LEAP = 1.6;   // NEAR: how close to the target counts as a close call, on either side. HUGE and LEAP: how many times the target, and the run's best shot so far, a shot has to reach
// 0: no slow motion. 1: it ends within NEAR of the target, above or below, so the slowing says nothing about the result. 2: a huge shot.
export const slowOf = (pre, sim) => { const tg = R.targetOf(pre); if (!sim.score || sim.bounced) return 0; if (sim.litCrates.length > 2 && sim.score >= tg * HUGE && sim.score >= (pre.best || 0) * LEAP) return 2; return Math.abs(pre.score + sim.score - tg) <= tg * NEAR ? 1 : 0; };
