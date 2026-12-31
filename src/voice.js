// The bosses' voices, all recorded by Mark: each boss speaks on arrival, when he turns angry, and when he is set free. The words on the screen are the promise and the voice is extra, so the game never waits for one.
// The files are voice/<boss>_<moment>_<language>.mp3. moment: arrival (the text <boss>_t), hit (<boss>_a) and freed (<boss>_w).
import { BOSSES } from "./rules.js"; import { lang } from "./text.js";
export const MOMENTS = ["arrival", "hit", "freed"], LATE = 1500;   // LATE: a line that comes later than this, in thousandths of a second, is left out
export const voiceSrc = (id, moment, l = lang()) => `voice/${id}_${moment}_${l}.mp3`;
const box = {};   // the files that are here, or on their way
const load = src => box[src] ||= fetch(src).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(() => { delete box[src]; return null; });
export class Voices {
  constructor(snd) { this.snd = snd; this.now = null; this.turn = 0; this.said = new Set(); }
  // Fetches a boss's three lines just before they are needed.
  warm(id) { if (BOSSES.includes(id) && this.snd.vol.voice > 0) for (const m of MOMENTS) load(voiceSrc(id, m)); }
  // key: the fight, so that each line is heard once in it. wait: seconds before he speaks.
  async say(id, moment, key, wait = 0) {
    const mark = [key, id, moment].join(); if (!BOSSES.includes(id) || this.said.has(mark) || !(this.snd.vol.voice > 0)) return; this.stop(); this.said.add(mark); const me = ++this.turn, from = performance.now();
    const file = await load(voiceSrc(id, moment)), c = this.snd.ctx; if (!file || !c || me !== this.turn) return;
    let sound; try { sound = await c.decodeAudioData(file.slice(0)); } catch { return; } const gone = performance.now() - from; if (me !== this.turn || gone > wait * 1000 + LATE || document.hidden) return;
    const s = c.createBufferSource(), g = c.createGain(), at = c.currentTime + Math.max(0, wait - gone / 1000); s.buffer = sound; g.gain.value = this.snd.vol.voice ** 1.5 * 1.5; s.connect(g); g.connect(c.destination); s.start(at); this.now = { s, g, id, moment }; this.snd.duck(true, at); s.onended = () => { if (this.now?.s === s) { this.now = null; this.snd.duck(false); } };
  }
  // Any tap or key ends a line, also one that has not begun yet. Never two at once.
  stop() { this.turn++; const q = this.now; if (!q) return; this.now = null; const c = this.snd.ctx; q.g.gain.setTargetAtTime(0, c.currentTime, 0.03); try { q.s.stop(c.currentTime + 0.15); } catch { } this.snd.duck(false); }
}
// Quietly fetches all lines in one language, one at a time, so that sw.js can keep them for offline play.
let saving = "";
export async function saveVoices(l = lang()) {
  if (saving === l || !navigator.serviceWorker?.controller || navigator.connection?.saveData) return; saving = l;
  for (const id of BOSSES) for (const m of MOMENTS) { if (saving !== l) return; try { await fetch(voiceSrc(id, m, l), { priority: "low" }); } catch { saving = ""; return; } }
}
