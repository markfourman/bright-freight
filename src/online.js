// Leaderboards. Short requests to a Firebase Realtime Database, only after the player joins.
// While online.json is empty everything here stays off and the rest of the game is unchanged.
import { store } from "./save.js";
const DAY = 86400000, CAP = 1e9, KEEP = 4 * 60000;
export const dayNumber = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY);
export const dayText = n => new Date(n * DAY).toISOString().slice(0, 10);
let cfg = null; const cache = {};
const ask = async (url, o = {}) => { const c = new AbortController(), t = setTimeout(() => c.abort(), 9000); try { const r = await fetch(url, { ...o, signal: c.signal }); if (!r.ok) throw new Error("http " + r.status); return await r.json(); } finally { clearTimeout(t); } };
export const Online = {
  get ready() { return !!(cfg?.databaseURL && cfg?.apiKey); },
  get joined() { return !!store.get("nick", null); },
  get uid() { return store.get("auth", null)?.uid || null; },
  async init(url) { try { cfg = await ask(url, { cache: "no-cache" }); store.set("cfg", cfg); } catch { cfg = store.get("cfg", null); } return this.ready; },
  async token() {
    const a = store.get("auth", null), now = Date.now(); if (a && a.exp > now + 60000) return a.token;
    if (a?.refresh) { const r = await ask("https://securetoken.googleapis.com/v1/token?key=" + cfg.apiKey, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=refresh_token&refresh_token=" + encodeURIComponent(a.refresh) }); store.set("auth", { uid: r.user_id, token: r.id_token, refresh: r.refresh_token, exp: now + r.expires_in * 1000 }); return r.id_token; }
    const r = await ask("https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=" + cfg.apiKey, { method: "POST", headers: { "Content-Type": "application/json" }, body: '{"returnSecureToken":true}' }); store.set("auth", { uid: r.localId, token: r.idToken, refresh: r.refreshToken, exp: now + r.expiresIn * 1000 }); return r.idToken;
  },
  async db(path, q = "", o) { const t = await this.token(); return ask(`${cfg.databaseURL.replace(/\/$/, "")}/${path}.json?${q}${q ? "&" : ""}auth=${t}`, o); },
  // Finished runs wait here until they are sent, so playing offline loses nothing.
  queue(entry) { const q = store.get("queue", {}); if (entry.day && !(q.daily?.day === entry.day)) q.daily = entry; if (!q.best || entry.score > q.best.score) q.best = entry; store.set("queue", q); },
  async flush() {
    const n = store.get("nick", null), q = store.get("queue", {}); if (!this.ready || !n || (!q.daily && !q.best)) return;
    const t = await this.token(), uid = this.uid, out = {}, stamp = { ".sv": "timestamp" }, today = dayNumber();
    // Each score travels with its seed and moves, so a suspicious one can be replayed (tools/verify.mjs).
    const put = (path, proof, e, extra) => { out[path] = { n, s: e.score, o: e.orders, t: stamp, ...extra }; out[proof] = { d: e.seed, m: JSON.stringify(e.moves).slice(0, 9000), s: e.score, t: stamp }; };
    if (q.daily && today - q.daily.day <= 1) put(`daily/${q.daily.day % 7}/${uid}`, `proof/${q.daily.day % 7}/${uid}`, q.daily, { r: q.daily.day * CAP + q.daily.score });
    if (q.best && q.best.score > store.get("sentBest", 0)) put(`best/${uid}`, `proof/best/${uid}`, q.best);
    if (Object.keys(out).length) await ask(`${cfg.databaseURL.replace(/\/$/, "")}/.json?auth=${t}`, { method: "PATCH", body: JSON.stringify(out) });
    if (q.best) store.set("sentBest", Math.max(store.get("sentBest", 0), q.best.score)); store.del("queue"); for (const k in cache) delete cache[k];
  },
  // Top 50 only, kept for a few minutes.
  async board(kind, day = dayNumber()) {
    const key = kind + day, c = cache[key]; if (c && Date.now() - c.at < KEEP) return c.list;
    const r = kind === "daily" ? await this.db(`daily/${day % 7}`, `orderBy="r"&startAt=${day * CAP}&endAt=${(day + 1) * CAP - 1}&limitToLast=50`) : await this.db("best", 'orderBy="s"&limitToLast=50');
    const list = Object.entries(r || {}).map(([id, e]) => ({ id, name: String(e.n || ""), score: +e.s || 0, orders: +e.o || 0 })).sort((a, b) => b.score - a.score); cache[key] = { at: Date.now(), list }; return list;
  },
  join(name) { store.set("nick", name); const b = store.get("bestEntry", null), d = store.get("dailyEntry", null); if (b) this.queue(b); if (d) this.queue(d); store.del("sentBest"); return this.flush(); },
  async leave() { if (this.uid && this.ready) { const uid = this.uid, out = { ["best/" + uid]: null, ["proof/best/" + uid]: null }; for (let i = 0; i < 7; i++) { out[`daily/${i}/${uid}`] = null; out[`proof/${i}/${uid}`] = null; } const t = await this.token(); await ask(`${cfg.databaseURL.replace(/\/$/, "")}/.json?auth=${t}`, { method: "PATCH", body: JSON.stringify(out) }); } store.del("nick"); store.del("sentBest"); store.del("queue"); for (const k in cache) delete cache[k]; },
};
