// Saving. Works even where storage is blocked or full (then it lasts until the page closes).
const mem = {}, stuck = new Set();   // stuck: the phone refused the last save of these, so memory is newer
export const store = {
  get(k, or) { if (stuck.has(k)) return mem[k] ?? or; try { const v = localStorage.getItem("bf." + k); return (v === null ? mem[k] : JSON.parse(v)) ?? or; } catch { return mem[k] ?? or; } },
  set(k, v) { mem[k] = v; try { localStorage.setItem("bf." + k, JSON.stringify(v)); stuck.delete(k); return true; } catch { stuck.add(k); return false; } },
  del(k) { delete mem[k]; stuck.delete(k); try { localStorage.removeItem("bf." + k); } catch { } },
  wipe() { for (const k in mem) delete mem[k]; stuck.clear(); try { Object.keys(localStorage).filter(k => k.startsWith("bf.")).forEach(k => localStorage.removeItem(k)); } catch { } },
};
// A damaged save must never stop the game from opening. These keep what makes sense and drop the rest.
export const record = (k, or = {}) => { const v = store.get(k, or); return v && typeof v === "object" && !Array.isArray(v) ? v : or; };
export function goodSettings(saved, def, lists) {
  const out = { ...def }; for (const k in def) { const v = saved?.[k]; if (typeof v !== typeof def[k] || (typeof v === "number" && !(v >= 0 && v <= 1)) || (lists[k] && !lists[k].includes(v))) continue; out[k] = v; } return out;
}
// Older versions could leave six or seven pieces in the hand. The extra ones go to the top of the pile.
const fits = s => { const n = Math.max(0, 5 - s.held.length); return { hand: s.hand.slice(0, n), pile: [...s.hand.slice(n), ...s.pile] }; };
// A run saved by the last version goes on under today's rules. Its moves no longer replay, so it starts again from where it stood (base) and stays off the leaderboards.
export function carryOver(r, version) { if (!(r?.s?.v >= 5 && r.s.v < version) || !goodRun(r, r.s.v) || r.done) return null; const s = { ...r.s, v: version, turn: [], cargo: [], moved: null, ...fits(r.s), board: { ...r.s.board, cells: r.s.board.cells.map(c => c?.glass ? { ...c, old: 1 } : c) } }; return { ...r, moves: [], base: s, s }; }
export function goodRun(r, version) {
  const s = r?.s, list = (...a) => a.every(Array.isArray), whole = (...a) => a.every(n => Number.isInteger(n) && n >= 0);
  return !!s && s.v === version && typeof r.seed === "string" && ["play", "won", "missed", "shop", "map", "lost", "champion"].includes(s.phase) && list(r.moves, s.deck, s.permits, s.route, s.own, s.powers, s.beaten, s.spent, s.held, s.hand, s.pile, s.seen, s.turn, version < 10 ? [] : s.cargo, s.board?.cells) && s.board.cells.length === 25 && !!s.board.dock && whole(s.order, s.score, s.total, s.best, s.coins, s.shot, s.swaps, s.placed, s.fires) && s.order < 10 && typeof s.boss === "string" && typeof s.area === "string" && (r.start === undefined || typeof r.start === "string") && (s.phase !== "shop" || list(s.shop?.items));
}
