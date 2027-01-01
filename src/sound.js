// All sound is made in code: a small 1930s band (music.js has the tunes) and the effects.
import { TUNES, playBar, pickTune } from "./music.js";
// What a quiet moment sounds like in each area, far behind the band: a steady bed of air [pitch of it, loudness, how slowly it swells], and now and then a small sound of the place.
const AIR = { dock: [320, 0.05, 7, "creak"], warehouse: [320, 0.05, 7, "creak"], yard: [500, 0.05, 9, "rail"], harbour: [620, 0.13, 5, "gull"], forge: [190, 0.13, 3, "clank"], pass: [1100, 0.085, 6, "gust"], quarry: [420, 0.045, 8, "stones"], tunnel: [170, 0.1, 10, "drip"], tower: [260, 0.045, 8, "clock"], timber: [2300, 0.03, 6, "bird"] };
// The crates ring on another instrument in every run.
const CHIMES = [["triangle", 2.01, 0.7, 0.26], ["sine", 4, 0.5, 0.3], ["sine", 2.76, 0.85, 0.24], ["triangle", 3, 0.34, 0.3]];
const any = a => a[Math.floor(Math.random() * a.length)], near = 0.05;
const midi = n => 440 * 2 ** ((n - 69) / 12);
export class Sound {
  constructor() { this.ctx = null; this.vol = { music: 0.35, sound: 0.7, voice: 0.7 }; this.id = "title"; this.how = pickTune("title"); this.rage = false; this.heat = 0; this.playing = false; this.bar = 0; this.queue = []; }
  get chime() { return CHIMES[(this.how.salt || 0) % CHIMES.length]; }
  // The air of an area, or silence.
  place(id) { id = AIR[id] ? id : null; if (this.where === id) return; this.where = id; this.bed?.(); this.bed = null; this.sound1 = 0; }
  air() {
    const c = this.ctx, A = AIR[this.where], at = c.currentTime; if (!A || this.vol.sound <= 0) return;
    if (!this.bed) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), w = c.createOscillator(), d = c.createGain(); s.buffer = this.noise; s.loop = true; f.type = "bandpass"; f.frequency.value = A[0]; f.Q.value = 0.6; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(A[1] * 0.6, at + 2); w.frequency.value = 1 / A[2]; d.gain.value = A[1] * 0.35; w.connect(d); d.connect(g.gain); s.connect(f); f.connect(g); g.connect(this.far); s.start(); w.start(); this.bed = () => { const t = c.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.3); s.stop(t + 1.5); w.stop(t + 1.5); }; this.sound1 = at + 3 + Math.random() * 5; }
    if (at < this.sound1) return; this.sound1 = at + 6 + Math.random() * 11; this.small(A[3], at + 0.02);
  }
  small(what, at) {
    const o = this.far, T = (f, d, l, v, to, ty = "sine", a = 0.01) => { const q = this.tone(o, f, at + d, l, v, ty, a, 0.5); if (to) q.frequency.exponentialRampToValueAtTime(to, at + d + l * 0.9); return q; }, r = Math.random();
    if (what === "creak") T(150 + r * 60, 0, 0.5, 0.08, 230 + r * 60, "sawtooth", 0.1); else if (what === "rail") for (const d of [0, 0.16, 0.62, 0.78]) { this.hiss(o, at + d, 0.06, 0.2, 900, 1); T(190, d, 0.08, 0.14); }
    else if (what === "gull") for (let i = 0, n = 2 + (r > 0.5); i < n; i++) { T(1150, i * 0.34, 0.1, 0.07, 1650); T(1650, 0.1 + i * 0.34, 0.2, 0.07, 1000); } else if (what === "clank") for (const [f, v] of [[610, 0.1], [1490, 0.07], [2630, 0.04]]) T(f * (0.9 + r * 0.2), 0, 0.7, v);
    else if (what === "gust") { const f = this.hiss(o, at, 2.4, 0.22, 700, 2); f.frequency.linearRampToValueAtTime(1500 + r * 500, at + 1); f.frequency.linearRampToValueAtTime(600, at + 2.3); } else if (what === "stones") for (let i = 0; i < 5; i++) this.hiss(o, at + i * (0.09 + r * 0.05), 0.05, 0.9 - i * 0.15, 1500 - i * 130, 3);
    else if (what === "drip") for (const d of r > 0.5 ? [0, 0.42] : [0]) T(900 + r * 300, d, 0.12, 0.16, 1900 + r * 400); else if (what === "clock") for (let i = 0; i < 4; i++) T(i % 2 ? 1500 : 1900, i * 0.5, 0.04, 0.1, 0, "square", 0.001);
    else if (what === "bird") for (let i = 0, n = 3 + Math.floor(r * 4); i < n; i++) T(2600 + (i % 2) * 500 + r * 300, i * 0.13, 0.09, 0.07, 3300 + r * 500);
  }
  start() { // only after a tap, as browsers require
    if (this.ctx) { if (this.ctx.state !== "running" && !document.hidden) this.ctx.resume().catch(() => { }); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { this.ctx = new AC({ latencyHint: "interactive" }); } catch { return; }
    this.wire(); this.timer = setInterval(() => this.pump(), 40); if (document.hidden) this.ctx.suspend();
  }
  wire() {
    const c = this.ctx, comp = c.createDynamicsCompressor(); comp.connect(c.destination); this.mus = c.createGain(); this.sfx = c.createGain(); { const hp = c.createBiquadFilter(), lp = c.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 70; lp.type = "lowpass"; lp.frequency.value = 7800; this.mus.connect(hp); hp.connect(lp); lp.connect(comp); }   // a touch of old gramophone
    this.sfx.connect(comp); this.far = c.createGain(); this.far.gain.value = 0.8; this.far.connect(this.sfx);
    const dl = c.createDelay(1), fb = c.createGain(), lp = c.createBiquadFilter(), wet = c.createGain(); dl.delayTime.value = 0.27; fb.gain.value = 0.36; lp.type = "lowpass"; lp.frequency.value = 2600; wet.gain.value = 0.3; dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(wet); wet.connect(comp); this.echo = dl;
    const n = c.sampleRate; this.noise = c.createBuffer(1, n, n); const d = this.noise.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    this.crackle(); this.setVolume(this.vol);
  }
  // The dust on an old record: a faint hiss with a few clicks, only while music can be heard.
  crackle() { const c = this.ctx, n = c.sampleRate * 7, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), s = c.createBufferSource(), g = c.createGain(); for (let i = 0; i < n; i++) d[i] = (Math.random() - 0.5) * 0.012; for (let k = 0; k < 60; k++) { const at = Math.floor(Math.random() * (n - 90)), v = (0.06 + Math.random() ** 4 * 0.3) * (Math.random() < 0.5 ? -1 : 1); for (let i = 0; i < 80; i++) d[at + i] += v * Math.exp(-i / 14); } s.buffer = b; s.loop = true; g.gain.value = 0.2; s.connect(g); g.connect(this.mus); s.start(); }
  setVolume(v) { Object.assign(this.vol, v); if (this.ctx) { this.mus.gain.setTargetAtTime(this.vol.music ** 1.5 * (this.hushed ? 0.03 : this.low ? 0.16 : 0.5), this.ctx.currentTime, this.hushed ? 0.25 : 0.05); this.sfx.gain.setTargetAtTime(this.vol.sound ** 1.5 * 0.9, this.ctx.currentTime, 0.02); } }
  // The band plays softly while a boss speaks. at: when he begins.
  duck(on, at = 0) { clearTimeout(this.soon); const go = () => { this.low = on; this.setVolume({}); }; const wait = this.ctx ? (at - this.ctx.currentTime) * 1000 - 120 : 0; if (on && wait > 0) this.soon = setTimeout(go, wait); else go(); }
  // Before the last shot the band drops away, and only a heartbeat is left. If effects are off, the band plays on.
  hush(on) { on = on && this.vol.sound > 0; if (this.hushed === on) return; this.hushed = on; this.thump = 0; this.setVolume(this.vol); }
  heart(at) { for (const [d, v] of [[0, 1], [0.24, 0.7]]) { const o = this.tone(this.sfx, 118, at + d, 0.2, 0.62 * v, "sine", 0.006); o.frequency.exponentialRampToValueAtTime(46, at + d + 0.13); this.hiss(this.sfx, at + d, 0.05, 0.07 * v, 260, 0.8); } }
  sleep(off) { if (!this.ctx) return; off ? this.ctx.suspend() : this.ctx.resume().catch(() => { }); }
  // Picks the tune. rage: the boss is under half health, so the band speeds up and climbs a step.
  // salt: one number for the whole run, so every run has its own tunes. turn: counts up, so the shop's change during a run.
  tune(id, rage = false, salt, turn) { const how = pickTune(id, salt, turn); if (this.id !== id || this.how.song !== how.song || this.how.salt !== how.salt) { this.id = id; this.how = how; this.bar = 0; this.queue = []; this.next = this.ctx ? this.ctx.currentTime + 0.12 : 0; } this.rage = rage; }
  rest(sec) { if (this.ctx) { this.queue = []; this.bar = 0; this.next = this.ctx.currentTime + sec; } }   // the band waits, so a fanfare can be heard
  music(on) { if (on && !this.playing) { this.next = (this.ctx?.currentTime || 0) + 0.1; this.bar = 0; this.queue = []; } this.playing = on; }
  tone(out, f, at, len, vol, type = "sine", att = 0.005, echo = 0) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + att); g.gain.exponentialRampToValueAtTime(0.0004, at + len); o.connect(g); g.connect(out); if (echo) { const e = c.createGain(); e.gain.value = echo; g.connect(e); e.connect(this.echo); } o.start(at); o.stop(at + len + 0.02); return o; }
  hiss(out, at, len, vol, freq, q = 1, type = "bandpass") { const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0004, at + len); s.connect(f); f.connect(g); g.connect(out); s.start(at, Math.random() * 0.5); s.stop(at + len + 0.02); return f; }
  pump() {
    const c = this.ctx; if (c?.state === "running" && !this.hushed) this.air(); if (this.hushed && c?.state === "running" && c.currentTime + 0.1 > (this.thump || 0)) { this.thump = Math.max(this.thump || 0, c.currentTime + 0.05); this.heart(this.thump); this.thump += 0.92; }
    if (!this.playing || !c || c.state !== "running" || this.vol.music <= 0) { if (c) this.next = c.currentTime + 0.1; this.queue = []; return; }
    if (this.next < c.currentTime - 1) { this.next = c.currentTime + 0.05; this.queue = []; }
    this.fill(c.currentTime + 0.2);
    while (this.queue.length && this.queue[0][0] < c.currentTime + 0.2) { const [at, ...e] = this.queue.shift(); if (at > c.currentTime - 0.08) this.band(Math.max(at, c.currentTime), ...e); }
  }
  fill(until) { while (this.next < until) { const { song, fast = 1, up = 0 } = this.how, beat = 60 / (TUNES[song].bpm * fast * (this.rage ? 1.07 : 1)); for (const [k, i, n, l, v] of playBar(song, this.bar, this.rage ? 3 : this.heat, this.how)) this.queue.push([this.next + k * beat, i, n + up + (this.rage ? 1 : 0), l * beat, v]); this.bar++; this.next += beat * (TUNES[song].eighths || 8) / 2; } }
  // The players. Each is one or two simple waves shaped to suggest the instrument.
  voice(f, at, len, vol, type, cut, { att = 0.01, end = cut * 0.6, q = 1, vib = 0, bend = 0, detune = 0, kind = "lowpass" } = {}) {
    const c = this.ctx, g = c.createGain(), l = c.createBiquadFilter(), hold = Math.max(att + 0.01, len * 0.8); l.type = kind; l.Q.value = q; l.frequency.setValueAtTime(cut, at); l.frequency.linearRampToValueAtTime(end, at + len);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + att); g.gain.setValueAtTime(vol, at + hold); g.gain.linearRampToValueAtTime(0, at + len + 0.05); l.connect(g); g.connect(this.mus);
    for (const d of detune ? [-detune, detune] : [0]) { const o = c.createOscillator(); o.type = type; o.detune.value = d; if (bend) { o.frequency.setValueAtTime(f * bend, at); o.frequency.exponentialRampToValueAtTime(f, at + 0.06); } else o.frequency.value = f; if (vib && len > 0.22) { const w = c.createOscillator(), a = c.createGain(); w.frequency.value = 5.8; a.gain.setValueAtTime(0, at); a.gain.linearRampToValueAtTime(f * vib, at + 0.2); w.connect(a); a.connect(o.frequency); w.start(at); w.stop(at + len + 0.06); } o.connect(l); o.start(at); o.stop(at + len + 0.06); }
  }
  band(at, who, n, len, v) {
    const m = this.mus, f = midi(n);
    switch (who) {
      case "piano": this.tone(m, f, at, Math.max(0.35, len * 1.6), 0.2 * v, "triangle", 0.003); this.tone(m, f * 2.006, at, 0.28, 0.07 * v, "square", 0.002); this.tone(m, f * 0.997, at, 0.4, 0.09 * v, "triangle", 0.003); break;
      case "keys": this.tone(m, f, at, Math.max(0.14, len), 0.075 * v, "triangle", 0.003); this.tone(m, f * 2.004, at, 0.12, 0.02 * v, "square", 0.002); break;
      case "vibes": this.tone(m, f, at, Math.max(0.9, len * 2), 0.21 * v, "sine", 0.003, 0.25); this.tone(m, f * 4, at, 0.2, 0.05 * v, "sine", 0.002); break;
      case "clarinet": this.voice(f, at, len, 0.085 * v, "square", 1700, { att: 0.02, end: 1300, vib: 0.007 }); break;
      case "trumpet": this.voice(f, at, len, 0.2 * v, "sawtooth", 1500, { att: 0.018, end: 1150, q: 1.4, vib: 0.009, bend: 0.965, kind: "bandpass" }); break;
      case "brass": this.voice(f, at, len, 0.045 * v, "sawtooth", 2400, { att: 0.015, end: 900, detune: 7, bend: 0.98 }); break;
      case "muted": this.voice(f, at, len, 0.17 * v, "sawtooth", 1150, { att: 0.03, end: 1000, q: 2.4, vib: 0.011, bend: 0.975, kind: "bandpass" }); break;
      case "guitar": this.tone(m, f, at, 0.9, 0.13 * v, "triangle", 0.003); this.tone(m, f * 2.003, at, 0.3, 0.035 * v, "sawtooth", 0.002); break;
      case "ooh": this.voice(f, at, len, 0.05 * v, "triangle", 900, { att: 0.12, end: 760, detune: 6, vib: 0.006 }); break;
      // 3.3: the other bands.
      case "accord": for (const [o, v2, d] of [[1, 0.032, 8], [2, 0.012, 5]]) this.voice(f * o, at, len, v2 * v, "sawtooth", 2300, { att: 0.035, end: 1900, detune: d }); break;
      case "violin": this.voice(f, at, len, 0.085 * v, "sawtooth", 2300, { att: 0.05, end: 2000, q: 0.9, vib: 0.013, bend: 0.98, kind: "bandpass" }); this.voice(f, at, len, 0.018 * v, "triangle", 3000, { att: 0.05 }); break;
      case "pluck": this.tone(m, f, at, 0.55, 0.2 * v, "triangle", 0.002); this.tone(m, f * 2.003, at, 0.22, 0.05 * v, "sawtooth", 0.002); this.hiss(m, at, 0.012, 0.06 * v, 3200, 1); break;
      case "strum": this.tone(m, f, at + (n % 5) * 0.006, 0.22, 0.07 * v, "triangle", 0.002); this.tone(m, f * 2.01, at + (n % 5) * 0.006, 0.09, 0.018 * v, "sawtooth", 0.001); break;
      case "flute": this.voice(f, at, len, 0.14 * v, "sine", 4200, { att: 0.045, end: 3600, vib: 0.008 }); this.voice(f * 2, at, len, 0.025 * v, "sine", 5200, { att: 0.05 }); this.hiss(m, at, Math.min(0.12, len), 0.03 * v, f * 3, 2); break;
      case "sax": this.voice(f / 2, at, len, 0.13 * v, "sawtooth", 1250, { att: 0.028, end: 900, q: 1.1, vib: 0.012, bend: 0.955, kind: "bandpass" }); this.voice(f / 2, at, len, 0.035 * v, "square", 1500, { att: 0.03, end: 1000, bend: 0.955 }); break;
      case "organ": for (const [o, v2] of [[0.5, 0.05], [1, 0.07], [2, 0.045], [3, 0.018]]) this.voice(f * o, at, len, v2 * v, "sine", 5000, { att: 0.012, end: 5000, vib: 0.006 }); break;
      case "organ2": for (const [o, v2] of [[1, 0.032], [2, 0.014]]) this.voice(f * o, at, Math.max(0.16, len), v2 * v, "sine", 4000, { att: 0.01, end: 4000 }); break;
      case "celesta": this.tone(m, f * 2, at, 0.9, 0.13 * v, "sine", 0.002, 0.25); this.tone(m, f, at, 0.5, 0.09 * v, "triangle", 0.002); this.tone(m, f * 8, at, 0.08, 0.02 * v, "sine", 0.001); break;
      case "musicbox": this.tone(m, f * 2, at, 1.3, 0.13 * v, "sine", 0.001, 0.35); this.tone(m, f * 5.43, at, 0.18, 0.035 * v, "sine", 0.001); this.hiss(m, at, 0.008, 0.05 * v, 6000, 1); break;
      case "marimba": this.tone(m, f, at, 0.42, 0.28 * v, "sine", 0.002); this.tone(m, f * 3.93, at, 0.07, 0.08 * v, "sine", 0.001); break;
      case "whistler": this.voice(f * 2, at, len, 0.075 * v, "sine", 6000, { att: 0.05, end: 6000, vib: 0.01, bend: 0.97 }); this.hiss(m, at, Math.min(0.1, len), 0.015 * v, f * 2, 6); break;
      case "pizz": this.tone(m, f, at, 0.16, 0.1 * v, "triangle", 0.002); this.tone(m, f * 1.5, at, 0.06, 0.02 * v, "sawtooth", 0.001); break;
      case "bass": this.tone(m, f, at, Math.max(0.2, len), 0.42 * v, "triangle", 0.006); this.tone(m, f * 2, at, 0.09, 0.1 * v, "sine", 0.002); break;
      case "tuba": this.voice(f, at, len, 0.22 * v, "triangle", 700, { att: 0.02, end: 320 }); this.voice(f, at, len, 0.05 * v, "sawtooth", 420, { att: 0.02, end: 220 }); break;
      case "banjo": this.tone(m, f, at, 0.26, 0.11 * v, "sawtooth", 0.002); this.tone(m, f * 2.01, at, 0.09, 0.05 * v, "square", 0.001); break;
      case "squeeze": this.voice(f, at, len, 0.04 * v, "sawtooth", 2000, { att: 0.05, end: 1700, detune: 9 }); this.voice(f * 2, at, len, 0.012 * v, "square", 2600, { att: 0.05, end: 2200 }); break;
      case "bell": this.tone(m, f, at, n < 60 ? 3 : 1.5, 0.13 * v, "sine", 0.002, 0.3); this.tone(m, f * 2.76, at, 0.6, 0.05 * v, "sine", 0.002); this.tone(m, f * 5.4, at, 0.2, 0.025 * v, "sine", 0.001); break;
      case "harp": this.voice(f, at, len, 0.034 * v, "sawtooth", 2600, { att: 0.03, end: 1900, vib: 0.012, bend: 0.955 }); this.voice(f, at, len, 0.03 * v, "square", 1500, { att: 0.03, end: 1200, q: 2, kind: "bandpass" }); break;
      case "fiddle": this.voice(f, at, len, 0.07 * v, "sawtooth", 2500, { att: 0.015, end: 2100, q: 1.1, vib: 0.012, bend: 0.97, kind: "bandpass" }); break;
      case "saw": this.voice(f, at, len, 0.075 * v, "sine", 3200, { att: 0.12, end: 2600, vib: 0.016, bend: 0.94 }); this.voice(f * 2, at, len, 0.012 * v, "sine", 4000, { att: 0.16, end: 3200, vib: 0.016, bend: 0.94 }); break;
      case "pick": for (const [q, l, a] of [[2060, 0.09, 0.05], [3710, 0.05, 0.035]]) this.tone(m, q, at, l, a * v, "triangle", 0.001); this.hiss(m, at, 0.02, 0.08 * v, 4200, 1.2); break;
      case "clap": for (const d of [0, 0.012, 0.026]) this.hiss(m, at + d, d ? 0.07 : 0.02, 0.1 * v, 1500, 0.9); break;
      case "drum": { const o = this.tone(m, 150, at, 0.42, 0.55 * v, "sine", 0.002); o.frequency.exponentialRampToValueAtTime(52, at + 0.14); this.hiss(m, at, 0.09, 0.16 * v, 420, 0.7); break; }
      case "anvil": for (const [q, l, a] of [[1240, 0.34, 0.06], [3180, 0.2, 0.04], [5070, 0.1, 0.025]]) this.tone(m, q, at, l, a * v, "sine", 0.001); this.hiss(m, at, 0.02, 0.1 * v, 5200, 1); break;
      case "tick": case "tock": this.tone(m, who === "tick" ? 2300 : 1650, at, 0.03, 0.09 * v, "square", 0.001); this.hiss(m, at, 0.015, 0.07 * v, 6000, 1.5); break;
      case "ride": this.hiss(m, at, 0.22, 0.05 * v, 6800, 2.2); break;
      case "hat": this.hiss(m, at, 0.04, 0.07 * v, 7000, 1, "highpass"); break;
      case "brush": this.hiss(m, at, 0.13, 0.09 * v, 3000, 0.6); break;
      case "snare": this.hiss(m, at, 0.12, 0.16 * v, 2300, 0.5); this.tone(m, 190, at, 0.08, 0.12 * v, "triangle", 0.002); break;
      case "crash": this.hiss(m, at, 1.1, 0.1 * v, 5600, 0.5); break;
      case "block": this.tone(m, f, at, 0.07, 0.11 * v, "sine", 0.001); this.tone(m, f * 2.7, at, 0.03, 0.04 * v, "square", 0.001); break;
      case "kick": case "tom": { const o = this.tone(m, who === "tom" ? f * 1.7 : 105, at, who === "tom" ? 0.26 : 0.14, (who === "tom" ? 0.42 : 0.4) * v, "sine", 0.002); o.frequency.exponentialRampToValueAtTime(who === "tom" ? f : 45, at + 0.09); break; }
    }
  }
  // Every hit is the next note of the place's own scale, so each shot writes a short tune.
  note(i, kind) { if (!this.ctx || this.vol.sound <= 0) return; const P = TUNES[this.how.song], k = i % 15, f = midi((P.key > 65 ? P.key - 12 : P.key) + 12 + (this.how.up || 0) + (this.rage ? 1 : 0) + P.scale[k % 5] + 12 * Math.floor(k / 5)), at = this.ctx.currentTime; if (kind === "crate") { const [ty, over, len, v] = this.chime; this.tone(this.sfx, f, at, len, v, ty, 0.003, 0.6); this.tone(this.sfx, f * over, at, len / 2, 0.1, "sine", 0.002, 0.4); } else { this.tone(this.sfx, f * 2, at, 0.5, 0.16, "sine", 0.002, 0.7); this.tone(this.sfx, f * 5.4, at, 0.12, 0.04); } }
  // kind: what was put down. The same sound is never quite the same twice.
  play(name, power = 1, kind = "") {
    if (!this.ctx || this.vol.sound <= 0) return; const at = this.ctx.currentTime, s = this.sfx, wob = ["tap", "place", "turn", "coin", "swap", "fire", "thud", "shatter", "bonk", "boom"].includes(name) ? 1 + (Math.random() - 0.5) * 2 * near : 1, T = (f, d, l, v, ty) => this.tone(s, f * wob, at + d, l, v, ty);
    if (name === "place" && kind) {   // each sort of glass has its own clink
      const f = { mirror: 620, splitter: 740, prism: 880, cross: 560, red: 494, green: 587, blue: 698 }[kind] || 440 * 2 ** ([0, 2, 4, 7, 9][[...kind].reduce((n, c) => n + c.charCodeAt(0), 0) % 5] / 12); T(f, 0, 0.13, 0.19, "triangle"); T(f * 3, 0.01, 0.16, 0.08); if (kind === "prism") [5 / 4, 3 / 2, 2].forEach((m, i) => T(f * m, 0.04 + i * 0.035, 0.18, 0.07)); if (kind === "splitter" || kind === "cross") T(f * 1.5, 0.07, 0.14, 0.13, "triangle"); return;
    }
    if (name === "tap") T(660, 0, 0.06, 0.1, "triangle"); else if (name === "place") { T(520, 0, 0.12, 0.2, "triangle"); T(1560, 0.01, 0.16, 0.08); } else if (name === "turn") { T(780, 0, 0.07, 0.14, "triangle"); T(980, 0.05, 0.08, 0.12, "triangle"); }
    else if (name === "no") { T(180, 0, 0.14, 0.2, "square"); } else if (name === "swap") { this.hiss(s, at, 0.22, 0.16, 1800 * any([0.8, 1, 1.25])); } else if (name === "coin") { T(1318, 0, 0.1, 0.13, "square"); T(1760, 0.07, 0.24, 0.12, "square"); }
    else if (name === "fire") { const o = T(140, 0, 0.35, 0.3, "sawtooth"); o.frequency.exponentialRampToValueAtTime(900, at + 0.2); this.hiss(s, at, 0.3, 0.12, 2400); }
    else if (name === "boom") { const o = T(120, 0, 0.35, 0.22 * power); o.frequency.exponentialRampToValueAtTime(38, at + 0.25); this.hiss(s, at, 0.28, 0.12 * power, 900, 0.6); this.hiss(s, at + 0.12, 0.4, 0.03 * power, 5200, 0.7); }
    else if (name === "whistle") for (const [d, l] of any([[[0, 0.22], [0.3, 0.6]], [[0, 0.5], [0.58, 0.16], [0.8, 0.5]], [[0, 0.14], [0.2, 0.14], [0.42, 0.7]]])) for (const f of any([[587, 740, 880], [523, 659, 784, 932], [554, 698, 831]])) this.tone(s, f, at + d, l, 0.09, "square", 0.04, 0.4);
    else if (name === "chuff") for (let i = 0; i < 9; i++) this.hiss(s, at + i * (0.2 - i * 0.012), 0.11, 0.16, 700 + i * 60, 0.7);
    else if (name === "win") any([[0, 4, 7, 12, 16], [0, 7, 4, 12, 19], [-5, 0, 4, 7, 12], [4, 0, 7, 9, 12]]).forEach((n, i) => this.tone(s, midi(62 + n), at + i * 0.09, 0.7, 0.16, "triangle", 0.004, 0.5)); else if (name === "lose") this.horn([[58, 0, 0.32], [57, 0.38, 0.32], [56, 0.76, 0.32], [55, 1.14, 1.1]], 0.4);   // the sad trombone
    else if (name === "shatter") { this.hiss(s, at, 0.16, 0.2, 5200, 0.7); [2637, 3520, 3136, 4186, 2960].forEach((f, i) => T(f, 0.02 + i * 0.045, 0.14, 0.07 - i * 0.008)); }
    else if (name === "thud") { const o = T(170, 0, 0.13, 0.4 * power, "triangle"); o.frequency.exponentialRampToValueAtTime(62, at + 0.1); this.hiss(s, at, 0.05, 0.1 * power, 900, 0.8); }   // a crate lands on the paving
    else if (name === "bonk") { const o = T(520, 0, 0.16, 0.42, "triangle"); o.frequency.exponentialRampToValueAtTime(190, at + 0.13); T(1240, 0, 0.05, 0.12); }
    // One short sound for each boss's move.
    else if (name === "mv_pallet" || name === "mv_brick") for (const d of name === "mv_brick" ? [0.12, 0.26] : [0.1, 0.2, 0.3]) { this.hiss(s, at + d, 0.09, 0.3, 900, 0.6); const o = T(210, d, 0.12, 0.34, "triangle"); o.frequency.exponentialRampToValueAtTime(90, at + d + 0.1); }
    else if (name === "mv_spike") { for (let i = 0; i < 5; i++) T(1400 - i * 90, i * 0.055, 0.04, 0.1, "square"); T(140, 0.3, 0.22, 0.3, "square"); this.hiss(s, at + 0.3, 0.1, 0.22, 2600, 0.8); }
    else if (name === "mv_pinch") for (const d of [0.05, 0.17, 0.32]) { this.hiss(s, at + d, 0.04, 0.3, 4200, 1.2); T(980, d, 0.05, 0.14, "square"); }
    else if (name === "mv_swipes") { const o = T(700, 0, 0.3, 0.16, "sine"); o.frequency.exponentialRampToValueAtTime(2300, at + 0.25); [2093, 2637, 3136].forEach((f, i) => T(f, 0.26 + i * 0.05, 0.16, 0.08)); }
    else if (name === "mv_midnight") { for (const f of [196, 233]) { const o = T(f * 1.5, 0, 0.75, 0.13, "sine"); o.frequency.linearRampToValueAtTime(f, at + 0.7); } this.hiss(s, at, 0.6, 0.08, 500, 0.6); }
    else if (name === "mv_cerberus") for (const [d, f] of [[0.02, 150], [0.2, 190], [0.38, 120]]) { this.hiss(s, at + d, 0.1, 0.26, 700, 0.7); const o = T(f * 2, d, 0.14, 0.3, "sawtooth"); o.frequency.exponentialRampToValueAtTime(f * 0.7, at + d + 0.12); }
    else if (name === "mv_ymir") { this.hiss(s, at, 0.55, 0.16, 5200, 0.4); [2637, 3136, 2349, 3520].forEach((f, i) => T(f, 0.12 + i * 0.09, 0.3, 0.07, "sine")); T(98, 0.05, 0.5, 0.26, "sine"); }
    else if (name === "mv_director") { for (let i = 0; i < 4; i++) T(i % 2 ? 1500 : 1900, i * 0.13, 0.03, 0.18, "square"); for (const f of [131, 262, 311]) T(f, 0.52, 0.45, 0.14, "triangle"); }
    else if (name === "mv_ray") { for (let i = 0; i < 4; i++) this.hiss(s, at + i * 0.11, 0.08, 0.2, 760 + i * 70, 0.7); for (const f of [622, 784]) this.tone(s, f, at + 0.42, 0.2, 0.1, "square", 0.03, 0.3); }
    else if (name === "mv_oak") { const o = T(96, 0, 0.62, 0.24, "sawtooth"); o.frequency.linearRampToValueAtTime(190, at + 0.3); o.frequency.linearRampToValueAtTime(84, at + 0.6); this.hiss(s, at, 0.6, 0.2, 3400, 1.4); }
    else if (name === "mv_griffin") { const o = T(1250, 0, 0.32, 0.12, "sawtooth"); o.frequency.linearRampToValueAtTime(1900, at + 0.09); o.frequency.exponentialRampToValueAtTime(820, at + 0.3); for (const d of [0.36, 0.46]) this.hiss(s, at + d, 0.05, 0.22, 3600, 1.2); }
    else if (name === "mv_stormbird") { this.hiss(s, at, 0.07, 0.4, 6400, 0.6); this.hiss(s, at + 0.05, 0.75, 0.34, 260, 0.5); const o = T(120, 0.04, 0.6, 0.32, "triangle"); o.frequency.exponentialRampToValueAtTime(38, at + 0.55); }
    else if (name === "mv_undertow") { const f = this.hiss(s, at, 0.75, 0.26, 420, 0.8); f.frequency.linearRampToValueAtTime(1500, at + 0.35); f.frequency.linearRampToValueAtTime(320, at + 0.72); for (const [d, n] of [[0.42, 520], [0.52, 690], [0.6, 610]]) T(n, d, 0.07, 0.08); }
    else if (name === "mv_wyrm") { const f = this.hiss(s, at, 0.6, 0.32, 700, 0.6); f.frequency.exponentialRampToValueAtTime(2600, at + 0.3); T(88, 0, 0.5, 0.22, "sawtooth"); }
    else if (name === "mv_bison") for (const [d, v] of [[0, 1], [0.11, 0.7], [0.26, 1], [0.37, 0.7], [0.52, 1.1]]) { const o = T(150, d, 0.12, 0.42 * v, "triangle"); o.frequency.exponentialRampToValueAtTime(52, at + d + 0.1); this.hiss(s, at + d, 0.04, 0.12 * v, 800, 0.8); }
    else if (name === "mv_golem" || name === "bounce") { const o = T(name === "bounce" ? 210 : 110, 0, 0.42, 0.5, "triangle"); o.frequency.exponentialRampToValueAtTime(name === "bounce" ? 420 : 36, at + 0.3); this.hiss(s, at, 0.3, 0.26, 500, 0.6); if (name === "mv_golem") this.hiss(s, at + 0.3, 0.3, 0.1, 1500, 0.8); }
    else if (name === "mv_creeper") for (let i = 0; i < 9; i++) { this.hiss(s, at + i * 0.052, 0.022, 0.24, i % 2 ? 5200 : 3700, 2); T(i % 2 ? 1700 : 1350, i * 0.052, 0.02, 0.06, "square"); }
    else if (name === "mv_watcher") for (const [d, n] of [[0, 740], [0.18, 554], [0.36, 740]]) { T(n, d, 0.17, 0.12, "square"); T(n * 2.01, d, 0.5, 0.06); }
    else if (name === "medal") [0, 7, 12, 16, 19].forEach((n, i) => this.tone(s, midi(67 + n), at + i * 0.07, 0.8, 0.13, "triangle", 0.004, 0.6));
    else if (name === "times") { const o = T(95, 0, 0.36, 0.42, "triangle"); o.frequency.exponentialRampToValueAtTime(42, at + 0.26); this.hiss(s, at, 0.12, 0.2, 2600, 0.6); [55, 62, 67, 74].forEach((n, i) => this.tone(s, midi(n), at + i * 0.035, 0.42, 0.1, "sawtooth", 0.004, 0.4)); }   // the multiplier is multiplied
    else if (name === "slam") {   // the total lands. power: 0 to 3
      const o = T(150, 0, 0.3 + 0.1 * power, 0.26 + 0.09 * power, "triangle"); o.frequency.exponentialRampToValueAtTime(40, at + 0.22); this.hiss(s, at, 0.1 + 0.1 * power, 0.14, 1500, 0.6);
      if (power > 1) { this.hiss(s, at, 1.1, 0.12, 5600, 0.5); this.horn([[62, 0, 0.14], [66, 0, 0.14], [69, 0.02, 0.5]], 0.2); }
      if (power > 2) { this.horn([[74, 0.2, 0.12], [78, 0.34, 0.12], [81, 0.48, 0.8]], 0.26); [74, 78, 81, 86, 90, 93].forEach((n, i) => this.tone(s, midi(n), at + 0.2 + i * 0.06, 0.9, 0.1, "triangle", 0.004, 0.6)); }
    }
    else if (name === "dark") { for (const [d, f] of [[0, 220], [0.12, 196], [0.24, 110]]) { const o = T(f, d, 0.3, 0.22, "sawtooth"); o.frequency.exponentialRampToValueAtTime(f / 3, at + d + 0.28); } this.hiss(s, at + 0.22, 0.4, 0.1, 300, 0.7); }
    else if (name === "blow") for (const f of [440, 554, 659]) this.tone(s, f, at, 0.75, 0.08, "square", 0.06, 0.5);
    else if (name === "flood") { [0, 4, 7, 11, 14, 16, 19].forEach((n, i) => this.tone(s, midi(60 + n), at + i * 0.1, 1.3 - i * 0.05, 0.13, "sine", 0.01, 0.6)); this.hiss(s, at, 0.9, 0.05, 6500, 0.5); }
    else if (name === "lamp") { T(196, 0, 1.4, 0.2, "triangle"); [392, 494, 587, 784].forEach((f, i) => this.tone(s, f, at + 0.08 + i * 0.07, 1.4, 0.12, "sine", 0.02, 0.6)); }
    else if (name === "laugh") this.horn([[70, 0, 0.1], [67, 0.14, 0.1], [70, 0.28, 0.1], [67, 0.42, 0.1], [63, 0.58, 0.3]], 0.3);
    else if (name === "boss") { this.horn([[62, 0, 0.13], [62, 0.17, 0.09], [62, 0.3, 0.09], [68, 0.43, 0.75]], 0.3); this.horn([[53, 0.43, 0.75], [59, 0.43, 0.75]], 0.17); this.hiss(s, at + 0.43, 1.2, 0.14, 5200, 0.5); }
    else if (name === "ko") { this.hiss(s, at, 1.3, 0.22, 4800, 0.5); const o = T(300, 0.05, 1.1, 0.16); o.frequency.setValueAtTime(300, at + 0.05); o.frequency.exponentialRampToValueAtTime(1900, at + 0.95); this.horn([[65, 0, 0.12], [69, 0.15, 0.12], [72, 0.3, 0.12], [77, 0.45, 0.6]], 0.34); }
  }
  horn(notes, vol) { const keep = this.mus, at = this.ctx.currentTime; this.mus = this.sfx; for (const [n, d, l] of notes) this.voice(midi(n), at + d, l, vol, "sawtooth", 1300, { att: 0.02, end: 800, q: 1.2, vib: 0.02, bend: 0.95, kind: "bandpass" }); this.mus = keep; }
}
