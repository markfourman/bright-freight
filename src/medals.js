import * as R from "./rules.js";
// What earns each medal. e: what just happened: a shot (sim, pre, post), or a run that ended (over: the run).
export const FAR = 20;   // orders in one endless ride, for its medal
export function medalsFor(w, e) {
  const { sim, pre, post, over } = e, got = [], win = k => { if (!w.medals.includes(k) && !got.includes(k)) got.push(k); }, beat = k => w.beat[k] > 0;
  const special = (post || over?.s)?.special; if (special) { if (post?.phase === "champion") win("s_" + special); return got; }   // a special order only earns its own
  // fell: the Director is down, and the Mainspring comes next.
  if (sim) {
    const id = R.bossOf(pre), fell = post.form === 2 && pre.form !== 2, done = fell || ["won", "champion"].includes(post.phase);
    if (sim.score >= 1000) win("bright"); if (sim.score >= 10000) win("blind"); if (sim.score >= 1000000) win("million"); if (sim.chain >= 40) win("chain");
    if (["r", "g", "b"].every(c => sim.events.some(q => q.k === "crate" && q.match && pre.board.cells[q.i]?.crate === c && (q.c === "w" ? "r" : q.c) === c))) win("rainbow");
    if (done) { if (!fell) win("ship"); if (id && !R.isBeast(id) && !pre.bonus) { win("boss"); if (pre.deck.length <= 10) win("light"); } if (R.isBeast(id)) win("beast"); if (!pre.shot && pre.order > 2 && !pre.bonus) win("once"); }
    if (fell) { win("dawn"); win("steam"); }
    if (id === R.SECOND && done) win("mainspring");
    if (post.phase === "champion") { win("dawn"); if (!pre.easy) win("steam"); if (pre.level >= 3) win("late"); if (!pre.easy && pre.level >= R.LEVELS) win("final"); }
  }
  if (w.powers?.length >= R.POWERS.length) win("lamp"); if (sim && post?.endless && !pre.bonus && post.phase === "won" && pre.order + 1 >= FAR) win("endless");
  if (post && post.permits.length >= 5) win("paper"); if (R.AREA_IDS.every(a => w.lit.includes(a))) win("line"); if (R.BEASTS.every(beat)) win("zoo"); if (over?.mode === "daily") win("daily");
  return got;
}
