// The bosses' voices, all recorded by Mark: each boss speaks on arrival, when he turns angry, and when he is set free. The words on the screen are the promise and the voice is extra, so the game never waits for one.
// The beasts have cries instead (cries.js), which follow the same rules: one at a time, once a fight, ended by any tap, as loud as the Voices slider says.
// The files are voice/<boss>_<moment>_<language>.mp3. moment: arrival (the text <boss>_t), hit (<boss>_a) and freed (<boss>_w).
import { BOSSES } from "./rules.js"; import { lang } from "./text.js"; import { CRIES, cry } from "./cries.js";
export const MOMENTS = ["arrival", "hit", "freed"], LATE = 400;   // LATE: a line that comes later than this, in thousandths of a second, is left out
export const voiceSrc = (id, moment, l = lang()) => `voice/${id}_${moment}_${l}.mp3`;
const box = {};   // the files that are here, or on their way
const load = src => box[src] ||= fetch(src).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(() => { delete box[src]; return null; });
const ready = {};   // lines that are decoded: only those of the boss who is next, so they take little room
const open = (src, c) => ready[src] ||= load(src).then(async file => { if (!file) { delete ready[src]; return null; } const b = await c.decodeAudioData(file.slice(0)); return { b, skip: lead(b) }; }).catch(() => { delete ready[src]; return null; });
// Where the voice begins: the files start with about a tenth of a second of silence. Mark's recordings stay as they are.
export function lead(b) { const d = b.getChannelData(0), n = Math.min(d.length, b.sampleRate); let top = 0; for (let i = 0; i < d.length; i += 7) top = Math.max(top, Math.abs(d[i])); for (let i = 0; i < n; i++) if (Math.abs(d[i]) > top * 0.06) return Math.max(0, i / b.sampleRate - 0.015); return 0; }
export class Voices {
  constructor(snd) { this.snd = snd; this.now = null; this.turn = 0; this.said = new Set(); this.log = []; }
  // Fetches and decodes a boss's three lines while the order before him is played.
  warm(id) { if (!BOSSES.includes(id) || !(this.snd.vol.voice > 0)) return; const l = MOMENTS.map(m => voiceSrc(id, m)), c = this.snd.ctx; for (const k in ready) if (!l.includes(k)) delete ready[k]; for (const src of l) c ? open(src, c) : load(src); }
  // key: the fight, so that each line is heard once in it. wait: seconds before he speaks.
  async say(id, moment, key, wait = 0) {
    const mark = [key, id, moment].join(), beast = CRIES.includes(id); if ((!beast && !BOSSES.includes(id)) || this.said.has(mark) || !(this.snd.vol.voice > 0)) return; this.stop(); this.said.add(mark); const me = ++this.turn, from = performance.now(), c = this.snd.ctx; if (!c) return;
    let sound = null; if (!beast) { sound = await open(voiceSrc(id, moment), c); if (!sound || me !== this.turn) return; } const gone = performance.now() - from; if (gone > wait * 1000 + LATE || document.hidden) return;
    const g = c.createGain(), at = c.currentTime + Math.max(0.01, wait - gone / 1000), done = () => { if (this.now?.g === g) { this.now = null; this.snd.duck(false); } }; g.connect(c.destination); let s = null, timer = 0;
    if (beast) { g.gain.value = this.snd.vol.voice ** 1.5 * 0.9; const len = cry(c, g, this.snd.noise, id, moment, at); timer = setTimeout(done, (at - c.currentTime + len) * 1000 + 60); } else { s = c.createBufferSource(); s.buffer = sound.b; g.gain.value = this.snd.vol.voice ** 1.5 * 1.5; s.connect(g); s.start(at, sound.skip); s.onended = done; }
    this.now = { s, g, id, moment, timer }; this.log.push({ id, moment, at, from: at - c.currentTime + gone / 1000 }); if (this.log.length > 40) this.log.shift(); this.snd.duck(true, at);
  }
  // Any tap or key ends a line, also one that has not begun yet. Never two at once.
  stop() { this.turn++; const q = this.now; if (!q) return; this.now = null; const c = this.snd.ctx; q.g.gain.setTargetAtTime(0, c.currentTime, 0.03); clearTimeout(q.timer); setTimeout(() => q.g.disconnect(), 250); try { q.s?.stop(c.currentTime + 0.15); } catch { } this.snd.duck(false); }
}
// Quietly fetches all lines in one language, one at a time, so that sw.js can keep them for offline play.
let saving = "";
export async function saveVoices(l = lang()) {
  if (saving === l || !navigator.serviceWorker?.controller || navigator.connection?.saveData) return; saving = l;
  for (const id of BOSSES) for (const m of MOMENTS) { if (saving !== l) return; try { await fetch(voiceSrc(id, m, l), { priority: "low" }); } catch { saving = ""; return; } }
}
