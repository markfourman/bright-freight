// Leaderboards. Short requests to a Firebase Realtime Database, only after the player joins.
// While online.json is empty everything here stays off and the rest of the game is unchanged.
import { store, record } from "./save.js"; import { RULES_VERSION } from "./rules.js";
// Scores made under different rules cannot be compared, so each version of the rules has its own boards. The Firebase rules accept any version.
const at = v => `boards/v${v}/`, HERE = at(RULES_VERSION);
// The best score sent under each version, by version number. It also says which boards the player has to be taken off.
const sent = () => record("sent");
const DAY = 86400000, CAP = 1e9, KEEP = 4 * 60000;
export const dayNumber = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY);
export const dayText = n => new Date(n * DAY).toISOString().slice(0, 10);
// Turning a piece all the way round changes nothing, so those turns are left out of what is sent.
export function tidy(moves) {
  const out = []; let turns = new Map(); const flush = () => { for (const [i, n] of turns) for (let k = 0; k < n % 6; k++) out.push(["t", i]); turns = new Map(); };
  for (const m of moves) if (m[0] === "t") turns.set(m[1], (turns.get(m[1]) || 0) + 1); else { flush(); out.push(m); } flush(); return out;
}
let cfg = null; const cache = {};
const ask = async (url, o = {}) => { const c = new AbortController(), t = setTimeout(() => c.abort(), 9000); try { const r = await fetch(url, { ...o, signal: c.signal }); if (!r.ok) throw new Error("http " + r.status); return await r.json(); } finally { clearTimeout(t); } };
export const Online = {
  get ready() { return !!(cfg?.databaseURL && cfg?.apiKey); },
  get joined() { return !!store.get("nick", null); },
  open: null,   // true once Firebase accepts these boards. Until Mark adds the rules it refuses, and the boards stay hidden.
  async probe() { if (!this.ready) return false; if (this.open === null) try { await this.db(HERE + "best", 'orderBy="s"&limitToLast=1'); this.open = true; } catch (e) { if (!/http 40[013]/.test(e.message)) throw e; this.open = false; } return this.open; },
  get uid() { return store.get("auth", null)?.uid || null; },
  async init(url) { try { cfg = await ask(url, { cache: "no-cache" }); store.set("cfg", cfg); } catch { cfg = store.get("cfg", null); } return this.ready; },
  token() { return this.asking ||= this.newToken().finally(() => { this.asking = null; }); },   // one request at a time, so nobody ends up with two IDs
  async newToken() {
    const a = store.get("auth", null), now = Date.now(); if (a && a.exp > now + 60000) return a.token;
    if (a?.refresh) try { const r = await ask("https://securetoken.googleapis.com/v1/token?key=" + cfg.apiKey, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=refresh_token&refresh_token=" + encodeURIComponent(a.refresh) }); store.set("auth", { uid: r.user_id, token: r.id_token, refresh: r.refresh_token, exp: now + r.expires_in * 1000 }); return r.id_token; } catch (e) { if (!/http 40[013]/.test(e.message)) throw e; }   // refused: the ID no longer exists, so get a new one
    const r = await ask("https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=" + cfg.apiKey, { method: "POST", headers: { "Content-Type": "application/json" }, body: '{"returnSecureToken":true}' }); store.set("auth", { uid: r.localId, token: r.idToken, refresh: r.refreshToken, exp: now + r.expiresIn * 1000 }); if (a) { store.del("sent"); const b = store.get("bestEntry", null); if (b && this.joined) this.queue(b); } return r.idToken;
  },
  async db(path, q = "", o) { const t = await this.token(); return ask(`${cfg.databaseURL.replace(/\/$/, "")}/${path}.json?${q}${q ? "&" : ""}auth=${t}`, o); },
  // Finished runs wait here until they are sent, so playing offline loses nothing.
  queue(entry) { const q = store.get("queue", {}); if (entry.day && !(q.daily?.day === entry.day && q.daily.v === entry.v)) q.daily = entry; if (!q.best || q.best.v !== entry.v || entry.score > q.best.score) q.best = entry; store.set("queue", q); },
  // Joining, sending and leaving wait for each other. Otherwise a score sent late could come back after "Take me off".
  inTurn(fn) { const p = (this.line || Promise.resolve()).then(fn); this.line = p.catch(() => { }); return p; },
  flush() { return this.inTurn(() => this.send()); },
  async send() {
    const n = store.get("nick", null), q = store.get("queue", {}), today = dayNumber(); if (!this.ready || !n || (!q.daily && !q.best)) return; if (!await this.probe()) return;
    const t = await this.token(), uid = this.uid, stamp = { ".sv": "timestamp" };
    // A run that ends while this one is being sent must stay in the queue.
    const done = (kind, e) => { const now = store.get("queue", {}); if (JSON.stringify(now[kind]) === JSON.stringify(e)) delete now[kind]; store.set("queue", now); for (const k in cache) delete cache[k]; };
    // Each score travels with its seed and moves, so a suspicious one can be replayed (tools/verify.mjs).
    const put = (path, proof, e, extra) => ask(`${cfg.databaseURL.replace(/\/$/, "")}/.json?auth=${t}`, { method: "PATCH", body: JSON.stringify({ [path]: { n, s: e.score, o: Math.min(10, e.orders), t: stamp, ...extra }, [proof]: { d: e.seed, m: JSON.stringify(tidy(e.moves)).slice(0, 9000), s: e.score, t: stamp, p: e.start || "" } }) });
    // The two boards are sent apart, so one refused score cannot hold back the other.
    let failed = null;
    const mark = score => { const s = sent(); s[RULES_VERSION] = Math.max(score, s[RULES_VERSION] ?? -1); store.set("sent", s); };
    for (const k of ["best", "daily"]) if (q[k] && q[k].v !== RULES_VERSION) { done(k, q[k]); delete q[k]; }   // left over from older rules, whose boards nobody sees any more
    if (q.best) { if (q.best.score > (sent()[RULES_VERSION] ?? 0)) try { await put(`${HERE}best/${uid}`, `${HERE}proof/best/${uid}`, q.best); mark(q.best.score); done("best", q.best); } catch (e) { failed = e; } else done("best", q.best); }
    if (q.daily) { if (today - q.daily.day <= 1) try { await put(`${HERE}daily/${q.daily.day % 7}/${uid}`, `${HERE}proof/${q.daily.day % 7}/${uid}`, q.daily, { r: q.daily.day * CAP + q.daily.score }); mark(0); done("daily", q.daily); } catch (e) { failed = e; } else done("daily", q.daily); }
    if (failed) throw failed;
  },
  // Top 50 only, kept for a few minutes.
  async board(kind, day = dayNumber()) {
    const key = kind + day, c = cache[key]; if (c && Date.now() - c.at < KEEP) return c.list;
    const r = kind === "daily" ? await this.db(`${HERE}daily/${day % 7}`, `orderBy="r"&startAt=${day * CAP}&endAt=${(day + 1) * CAP - 1}&limitToLast=50`) : await this.db(HERE + "best", 'orderBy="s"&limitToLast=50');
    const list = Object.entries(r || {}).map(([id, e]) => ({ id, name: String(e.n || ""), score: +e.s || 0, orders: +e.o || 0 })).sort((a, b) => b.score - a.score); cache[key] = { at: Date.now(), list }; return list;
  },
  join(name) { store.set("nick", name); const b = store.get("bestEntry", null), d = store.get("dailyEntry", null); if (b) this.queue(b); if (d) this.queue(d); const s = sent(); if (s[RULES_VERSION]) { s[RULES_VERSION] = 0; store.set("sent", s); } return this.flush(); },
  leave() { return this.inTurn(() => this.remove()); },
  async remove() { if (this.uid && this.ready) { const uid = this.uid, t = await this.token(); if (await this.probe()) for (const v of new Set([...Object.keys(sent()).map(Number), RULES_VERSION])) { const b = at(v), out = { [`${b}best/${uid}`]: null, [`${b}proof/best/${uid}`]: null }; for (let i = 0; i < 7; i++) { out[`${b}daily/${i}/${uid}`] = null; out[`${b}proof/${i}/${uid}`] = null; } await ask(`${cfg.databaseURL.replace(/\/$/, "")}/.json?auth=${t}`, { method: "PATCH", body: JSON.stringify(out) }); } } store.del("nick"); store.del("sent"); store.del("queue"); for (const k in cache) delete cache[k]; },
};
