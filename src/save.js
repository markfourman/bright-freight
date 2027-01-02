// Saving. Works even where storage is blocked or full (then it lasts until the page closes).
import { SPECIALS, SPECIAL_IDS, ENGINE_IDS, readStart, loneCross, TRACK, EVENTS, TARGETS, EASY, POWERS, AREAS, AREA_IDS, LEVELS, BOSSES, BEASTS, SECOND, LAST, GLASS, ACTIONS, PERMITS, SIZE, resize, openAt, engineList, simulate, targetOf } from "./rules.js";
const FOES = [...BOSSES, SECOND, ...BEASTS]; export const MEDALS = ["ship", "boss", "beast", "once", "bright", "chain", "rainbow", "paper", "light", "daily", "dawn", "steam", "late", "blind", "million", "line", "zoo", "final", "mainspring", "lamp", "endless", ...SPECIAL_IDS.map(k => "s_" + k)];
const mem = {}, stuck = new Set();   // stuck: the phone refused the last save of these, so memory is newer
// The Android app keeps a second copy of every save, because its web view can take a minute to write its own to disk. bf.n counts the saves, so the newer copy wins.
const app = globalThis.window?.BFNative; let soon = 0;
const every = () => Object.keys(localStorage).filter(k => k.startsWith("bf."));
export const keepNow = () => { clearTimeout(soon); soon = 0; if (app?.save) try { app.save(JSON.stringify(Object.fromEntries(every().map(k => [k, localStorage.getItem(k)])))); } catch { } };
const keep = () => { if (!app?.save) return; try { localStorage.setItem("bf.n", +(localStorage.getItem("bf.n") || 0) + 1); } catch { } soon ||= setTimeout(keepNow, 250); };
if (app?.load) try { const was = JSON.parse(app.load() || "null"); if (was && +was["bf.n"] > +(localStorage.getItem("bf.n") || 0)) { every().forEach(k => localStorage.removeItem(k)); for (const k in was) localStorage.setItem(k, was[k]); } } catch { }
export const store = {
  get(k, or) { if (stuck.has(k)) return mem[k] ?? or; try { const v = localStorage.getItem("bf." + k); return (v === null ? mem[k] : JSON.parse(v)) ?? or; } catch { return mem[k] ?? or; } },
  set(k, v) { mem[k] = v; try { localStorage.setItem("bf." + k, JSON.stringify(v)); stuck.delete(k); keep(); return true; } catch { stuck.add(k); return false; } },
  del(k) { delete mem[k]; stuck.delete(k); try { localStorage.removeItem("bf." + k); } catch { } keep(); },
  wipe() { for (const k in mem) delete mem[k]; stuck.clear(); try { const n = localStorage.getItem("bf.n"); every().forEach(k => localStorage.removeItem(k)); if (n) localStorage.setItem("bf.n", n); } catch { } keep(); },
};
// A damaged save must never stop the game from opening. These keep what makes sense and drop the rest.
export const record = (k, or = {}) => { const v = store.get(k, or); return v && typeof v === "object" && !Array.isArray(v) ? v : or; };
export function goodSettings(saved, def, lists) {
  const out = { ...def }; for (const k in def) { const v = saved?.[k]; if (typeof v !== typeof def[k] || (typeof v === "number" && !(v >= 0 && v <= 1)) || (lists[k] && !lists[k].includes(v))) continue; out[k] = v; } return out;
}
// Older versions could leave six or seven pieces in the hand. The extra ones go to the top of the pile.
const fits = s => { const n = Math.max(0, 5 - s.held.length); return { hand: s.hand.slice(0, n), pile: [...s.hand.slice(n), ...s.pile] }; };
// Under older rules the Director's order was the tenth. It is the fifteenth now, and keeps the target it had.
const OLD_LAST = { 0: 3900, 1: 2100 };
// Rush orders of version 11 became beasts.
const wild = s => s.phase === "fork" ? { fork: s.fork.map(q => q.id === "rush" ? { ...q, id: "beast", who: AREAS[s.area]?.beasts?.[0] || BEASTS[0] } : q) } : {};
const longer = s => s.v > 10 ? wild(s) : { order: s.order === 9 ? 14 : s.order, open: 0, engine: "old", level: 0, told: [], more: 0, way: null, covered: 0, own: undefined, fair: undefined, tg: [...(s.easy ? EASY : TARGETS).slice(0, 14), OLD_LAST[s.easy ? 1 : 0]] };
// 2.5 let a polished half and a plain one be partners. Now both are of one kind, so a half still waiting in the hand becomes what its partner on the board is, and stays free.
const twinned = s => { const hand = [...s.hand]; for (const up of [false, true]) { const own = up ? "cross+" : "cross", other = up ? "cross" : "cross+"; if (loneCross(s.board.cells, up) >= 0 && loneCross(s.board.cells, !up) < 0 && !hand.includes(own) && hand.includes(other)) hand[hand.indexOf(other)] = own; } return hand; };
// A run saved by the last version goes on under today's rules. Its moves no longer replay, so it starts again from where it stood (base) and stays off the leaderboards.
// A level 6 run that was already facing the Director before 3.6 finishes that fight as it began: the old target, and nothing behind him.
const fightingDirector = s => s.phase === "play" && s.order === LAST && s.level >= LEVELS && !s.easy && !s.endless && !s.special;
export function carryOver(r, version) {
  if (!(r?.s?.v >= 5 && r.s.v < version) || !goodRun(r, r.s.v) || r.done) return null;
  if (r.s.v >= 16) { const s = { ...r.s, v: version, turn: [], hand: r.s.v === 16 ? twinned(r.s) : r.s.hand, ...(r.s.endless && r.s.v < 18 ? { mild: 1 } : {}), ...(r.s.v < 19 && fightingDirector(r.s) ? { solo: 1 } : {}) }; return { ...r, moves: [], base: s, s }; }   // 2.5 and 3.0 had the same board and targets, so everything stays: the boiler's heat, cards already played, cargo on the wagons. An endless ride keeps 3.0's lower targets
  const s = resize({ ...r.s, did: 0, boil: 0, plus: 0, steam: 0, v: version, turn: [], cargo: [], moved: null, ...longer(r.s), ...fits(r.s), board: { ...r.s.board, cells: r.s.board.cells.map(c => c?.glass ? { ...c, old: 1 } : c) } }); return { ...r, moves: [], base: s, s };
}
export function goodRun(r, version) {
  const s = r?.s, list = (...a) => a.every(Array.isArray), whole = (...a) => a.every(n => Number.isInteger(n) && n >= 0);
  return !!s && (s.form === undefined || (s.form === 2 && s.order === LAST && s.level >= LEVELS)) && (s.hour === undefined || [0, 1, 2, 3].includes(s.hour)) && s.v === version && typeof r.seed === "string" && ["play", "won", "missed", "shop", "map", "fork", "work", "event", "lost", "champion"].includes(s.phase) && list(r.moves, s.deck, s.permits, s.route, version < 11 ? s.own : s.told, s.powers, s.beaten, s.spent, s.held, s.hand, s.pile, s.seen, s.turn, version < 10 ? [] : s.cargo, s.board?.cells) && s.board.cells.length === (version < 15 ? 25 : SIZE * SIZE) && !!s.board.dock && (s.order >= 0 || (s.order === -1 && s.phase === "map")) && whole(s.score, s.total, s.best, s.coins, s.shot, s.swaps, s.placed, s.fires) && s.order < (s.endless ? 10000 : version < 11 ? 10 : 15) && (s.special === undefined || (!!SPECIALS[s.special] && whole(s.step) && s.step < SPECIALS[s.special].orders.length)) && typeof s.boss === "string" && typeof s.area === "string" && (r.start === undefined || typeof r.start === "string") && (s.phase !== "shop" || list(s.shop?.items)) && (!["fork", "work", "event"].includes(s.phase) || list(s.fork)) && (version < 16 || whole(s.steam)) && (version < 11 || (Number.isInteger(s.open) && Number.isInteger(s.level) && sound(s)));
}
// What a shop, a fork and a reserved item hold must be things the rules know.
const ware = it => !!it && typeof it === "object" && !!(it.kind === "permit" ? PERMITS[it.id] : typeof it.id === "string" && (ACTIONS[it.id] || GLASS[it.id.replace("+", "")])), way = q => !!q && typeof q === "object" && (q.id === "beast" ? BEASTS.includes(q.who) && q.k > 0 : q.id === "event" ? !!EVENTS[q.who] : q.id === "work");
// The board makes sense to the rules: every piece is known, and a shot can be worked out.
function sound(s) {
  try { return Number.isInteger(s.order) && !!AREAS[s.area] && FOES.includes(s.boss) && s.open >= 0 && s.open <= TRACK.length && (!["fork", "work", "event"].includes(s.phase) || (s.fork.length === (s.phase === "fork" ? 2 : 1) && s.fork.every(q => way(q) || q?.id === "rush"))) && (s.phase !== "shop" || s.shop.items.every(ware)) && (!s.kept || ware(s.kept)) && [...s.deck, ...s.hand, ...s.pile, ...s.held].every(g => g === "any" || ACTIONS[g] || GLASS[String(g).replace("+", "")]) && s.board.cells.every(c => !c || !c.glass || (GLASS[c.glass] && Number.isInteger(c.rot) && c.rot < Math.max(1, GLASS[c.glass].rot))) && s.permits.every(p => PERMITS[p]) && (s.phase !== "play" || ((s.board.cells.length === 25 || Number.isFinite(simulate(s).score)) && targetOf(s) > 0)); } catch { return false; }
}
const some = (all, v) => all.filter(x => Array.isArray(v) && v.includes(x)), obj = v => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const whole = (v, top, or) => Number.isInteger(v) && v >= 0 && v <= top ? v : or;
// eng: the highest climb level won with each engine, 0 for the ordinary ride. spec: each special order's best: orders shipped, score, wins.
// glow: an area just relit, which the map has not shown yet. km: distance travelled in all runs. level: the hardest Timetable level that is open; lv: the one chosen last. pick and engine: what was taken along last.
// Runs from before distances were counted are worth something too, but leave a few things to discover.
export function goodWorld(w, past) {
  const powers = some(POWERS, w.powers), lit = some(AREA_IDS, w.lit), km = whole(w.km, 1e7, Math.min(430, whole(past.runs, 1e6, 0) * 30 + whole(past.wins, 1e6, 0) * 50)), open = openAt(km), level = whole(w.level, LEVELS, past.wins && lit.includes("tower") ? 1 : 0);
  return { powers, lit, met: obj(w.met), seen: some(FOES, w.seen), beat: Object.fromEntries(Object.entries(obj(w.beat)).filter(([k, n]) => FOES.includes(k) && n > 0).map(([k, n]) => [k, whole(n, 1e6, 0)])), medals: some(MEDALS, w.medals), glow: AREA_IDS.includes(w.glow) ? w.glow : null, km, open, level, lv: Math.min(level, whole(w.lv, LEVELS, 0)), pick: [w.pick].flat().find(p => powers.includes(p)) || null, engine: engineList(open).includes(w.engine) ? w.engine : "old",
    eng: Object.fromEntries(Object.entries(obj(w.eng)).filter(([k, n]) => ENGINE_IDS.includes(k) && Number.isInteger(n) && n >= 0 && n <= LEVELS)),
    spec: Object.fromEntries(Object.entries(obj(w.spec)).filter(([k, q]) => SPECIALS[k] && q && typeof q === "object").map(([k, q]) => [k, { n: whole(q.n, SPECIALS[k].orders.length, 0), s: whole(q.s, 999999999, 0), w: whole(q.w, 1e6, 0) }])) };
}
// Wins from before 3.2 were not written down by engine. Only the best saved run says which engine it had, so only that one is filled in.
export function pastEngines(best) { const q = typeof best?.start === "string" ? readStart(best.start) : null; return q && best.orders === 15 && !q.easy && !q.endless && !q.special ? { [q.engine]: q.level } : {}; }
