// All sound is made in code: a small 1930s band (music.js has the tunes) and the effects.
import { TUNES, playBar, pickTune } from "./music.js";
// The few sounds that belong to a place: a hammer in the forge, a clock in the tower, a drip in the tunnel. Each has some ways to sound, and never the same one twice in a row. REST: how long it is quiet after one, in seconds.
export const AIR = { forge: ["hammer", 3], tower: ["clock", 3], tunnel: ["drip", 3] }, REST = [40, 70];
// How long one tune takes to fade into the next, in seconds. AHEAD: how far ahead the band is planned, so that a busy moment on the phone never makes a gap.
const FADE = 1, FAST = 0.4, AHEAD = 0.4;
const curve = up => Float32Array.from({ length: 33 }, (_, i) => up ? Math.sin(i / 32 * Math.PI / 2) : Math.cos(i / 32 * Math.PI / 2)), UP = curve(1), DOWN = curve(0);   // both together are equally loud all the way
const midi = n => 440 * 2 ** ((n - 69) / 12);
export class Sound {
  constructor() { this.ctx = null; this.vol = { music: 0.35, sound: 0.7, voice: 0.7 }; this.id = "title"; this.how = pickTune("title"); this.rage = false; this.heat = 0; this.playing = false; this.now = null; this.old = null; this.spots = new Map(); this.log = []; this.fades = []; }
  // The area whose small sounds may be heard, or none.
  place(id) { this.where = AIR[id] ? id : null; if (this.where && this.ctx) this.quiet = Math.max(this.quiet || 0, this.ctx.currentTime + 15); }
  air() {
    const A = AIR[this.where], at = this.ctx.currentTime; if (!A || this.vol.sound <= 0 || at < this.quiet) return; this.quiet = at + REST[0] + Math.random() * (REST[1] - REST[0]);
    let way = Math.floor(Math.random() * A[1]); if (way === this.way) way = (way + 1) % A[1]; this.way = way; this.small(A[0], way, at + 0.02); this.mark("air_" + A[0]);
  }
  small(what, way, at) {
    const o = this.far, T = (f, d, l, v, to, ty = "sine") => { const q = this.tone(o, f, at + d, l, v, ty, 0.004, 0.5); if (to) q.frequency.exponentialRampToValueAtTime(to, at + d + l * 0.9); };
    if (what === "hammer") for (const [d, v] of [[[0, 1], [0.42, 0.8]], [[0, 0.6], [0.2, 0.6], [0.55, 1]], [[0, 1]]][way]) for (const [f, l, g] of [[610, 0.7, 0.1], [1490, 0.5, 0.07], [2630, 0.3, 0.04]]) T(f, d, l, g * v);
    else if (what === "clock") for (let i = 0; i < [4, 6, 2][way]; i++) T(i % 2 ? 1500 : 1900, i * [0.5, 0.4, 0.7][way], 0.04, 0.1, 0, "square");
    else for (const d of [[0], [0, 0.42], [0, 0.3, 0.95]][way]) T(1000 + way * 130 - d * 200, d, 0.12, 0.16, 2100 + way * 150);
  }
  // What was played lately, for the tests.
  mark(name) { this.log.push([name, this.ctx.currentTime]); if (this.log.length > 80) this.log.shift(); }
  start() { // only after a tap, as browsers require
    if (this.ctx) { if (this.ctx.state !== "running" && !document.hidden) this.ctx.resume().catch(() => { }); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { this.ctx = new AC({ latencyHint: "interactive" }); } catch { return; }
    this.wire(); this.timer = setInterval(() => this.pump(), 40); if (document.hidden) this.ctx.suspend();
  }
  wire() {
    const c = this.ctx, comp = c.createDynamicsCompressor(); comp.connect(c.destination); this.mus = this.out = c.createGain(); this.far = c.createGain(); this.far.gain.value = 0.8; this.sfx = c.createGain(); { const hp = c.createBiquadFilter(), lp = c.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 70; lp.type = "lowpass"; lp.frequency.value = 7800; this.mus.connect(hp); hp.connect(lp); lp.connect(comp); }   // a touch of old gramophone
    this.sfx.connect(comp); this.far.connect(this.sfx);
    const dl = c.createDelay(1), fb = c.createGain(), lp = c.createBiquadFilter(), wet = c.createGain(); dl.delayTime.value = 0.27; fb.gain.value = 0.36; lp.type = "lowpass"; lp.frequency.value = 2600; wet.gain.value = 0.3; dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(wet); wet.connect(comp); this.echo = dl;
    const n = c.sampleRate; this.noise = c.createBuffer(1, n, n); const d = this.noise.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    this.crackle(); this.setVolume(this.vol);
  }
  // The dust on an old record: a faint hiss with a few clicks, only while music can be heard.
  crackle() { const c = this.ctx, n = c.sampleRate * 7, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), s = c.createBufferSource(), g = c.createGain(); for (let i = 0; i < n; i++) d[i] = (Math.random() - 0.5) * 0.012; for (let k = 0; k < 60; k++) { const at = Math.floor(Math.random() * (n - 90)), v = (0.06 + Math.random() ** 4 * 0.3) * (Math.random() < 0.5 ? -1 : 1); for (let i = 0; i < 80; i++) d[at + i] += v * Math.exp(-i / 14); } s.buffer = b; s.loop = true; g.gain.value = 0.2; s.connect(g); g.connect(this.mus); s.start(); }
  setVolume(v, slow = 0.05) { Object.assign(this.vol, v); if (this.ctx) { this.mus.gain.setTargetAtTime(this.vol.music ** 1.5 * (this.hushed ? 0.03 : this.low ? 0.16 : this.dipped ? 0.2 : 0.5), this.ctx.currentTime, this.hushed ? 0.25 : slow); this.sfx.gain.setTargetAtTime(this.vol.sound ** 1.5 * 0.9, this.ctx.currentTime, 0.02); } }
  // The band plays softly while a boss speaks. at: when he begins.
  duck(on, at = 0) { clearTimeout(this.soon); const go = () => { this.low = on; this.setVolume({}, on ? 0.08 : 0.25); }; const wait = this.ctx ? (at - this.ctx.currentTime) * 1000 - 120 : 0; if (on && wait > 0) this.soon = setTimeout(go, wait); else go(); }
  // Before the last shot the band drops away, and only a heartbeat is left. If effects are off, the band plays on.
  hush(on) { on = on && this.vol.sound > 0; if (this.hushed === on) return; this.hushed = on; this.thump = 0; this.setVolume({}, 0.2); }
  heart(at) { for (const [d, v] of [[0, 1], [0.24, 0.7]]) { const o = this.tone(this.sfx, 118, at + d, 0.2, 0.62 * v, "sine", 0.006); o.frequency.exponentialRampToValueAtTime(46, at + d + 0.13); this.hiss(this.sfx, at + d, 0.05, 0.07 * v, 260, 0.8); } }
  sleep(off) { if (!this.ctx) return; off ? this.ctx.suspend() : this.ctx.resume().catch(() => { }); }
  // Picks the tune. rage: the boss is under half health, so the band speeds up and climbs a step.
  // salt: one number for the whole run, so every run has its own tunes. turn: counts up, so the shop's change during a run.
  tune(id, rage = false, salt, turn) { this.id = id; this.how = pickTune(id, salt, turn); this.rage = rage; try { this.follow(); } catch { } }   // a sound that fails must never hold up the game
  // Each tune plays on a deck of its own, so that one can fade out while the next fades in. now: the tune that is heard. old: the one that is leaving.
  deck(how, id, at) { const c = this.ctx, g = c.createGain(), key = how.song + "/" + how.salt; g.gain.setValueAtTime(0, c.currentTime); g.connect(this.mus); return { id, how, key, g, rage: this.rage, next: at, bar: this.spots.get(key) || 0, queue: [] }; }
  // Brings in the tune that is wanted. It begins on the next bar line of the one before, where it was left the last time. Only one change at a time: what is asked for meanwhile comes after it.
  follow() {
    const c = this.ctx, d = this.now; if (!c || !this.playing) return; if (d && d.key === this.how.song + "/" + this.how.salt) { d.id = this.id; d.rage = this.rage; return; }
    if (this.old) { if (c.currentTime + 0.05 > this.old.end - this.old.len) return; const q = this.old; this.now.g.disconnect(); q.g.gain.cancelScheduledValues(c.currentTime); q.end = 0; this.now = q; this.old = null; this.fades.pop(); return this.follow(); }   // not begun yet: changed without a sound
    const still = c.state !== "running" || this.vol.music <= 0, len = this.id.startsWith("boss") ? FAST : FADE, at = d && !still ? this.line(d) : c.currentTime + 0.05, n = this.now = this.deck(this.how, this.id, at);
    if (d) { this.spots.set(d.key, d.bar); d.end = at + len; d.len = len; if (still) { d.g.disconnect(); n.g.gain.setValueAtTime(1, c.currentTime); } else { d.g.gain.setValueCurveAtTime(DOWN, at, len); n.g.gain.setValueCurveAtTime(UP, at, len); this.old = d; } this.fades.push({ from: d.how.song, to: n.how.song, at, len: still ? 0 : len, asked: c.currentTime }); if (this.fades.length > 40) this.fades.shift(); }
    else { n.g.gain.setValueCurveAtTime(UP, at, 0.4); n.free = at + 0.42; }   // free: from when it may fade again
  }
  // The next bar line of a tune. In a slow one that can be three seconds away, and then the middle of the bar will do.
  line(d) { const now = this.ctx.currentTime, half = 60 / (TUNES[d.how.song].bpm * (d.how.fast || 1) * (d.rage ? 1.07 : 1)) * (TUNES[d.how.song].eighths || 8) / 4; const soon = Math.max(now + 0.03, d.free || 0); let at = Math.max(soon, d.next); while (at - now > 1.5 && at - half > soon) at -= half; return at; }
  dip(sec) { clearTimeout(this.up); if (!this.ctx) return; this.dipped = true; this.setVolume({}, 0.12); this.up = setTimeout(() => { this.dipped = false; this.setVolume({}, 0.3); }, sec * 1000); }   // the band plays softly for a while, so a fanfare can be heard
  music(on) { if (this.playing === on) return; this.playing = on; if (on) return this.follow(); for (const d of [this.now, this.old]) if (d) { const at = this.ctx.currentTime; this.spots.set(d.key, d.bar); d.g.gain.cancelScheduledValues(at); d.g.gain.setTargetAtTime(0, at, 0.05); setTimeout(() => d.g.disconnect(), 600); } this.now = this.old = null; }
  tone(out, f, at, len, vol, type = "sine", att = 0.005, echo = 0) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + att); g.gain.exponentialRampToValueAtTime(0.0004, at + len); o.connect(g); g.connect(out); if (echo) { const e = c.createGain(); e.gain.value = echo; g.connect(e); e.connect(this.echo); } o.start(at); o.stop(at + len + 0.02); return o; }
  hiss(out, at, len, vol, freq, q = 1, type = "bandpass") { const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0004, at + len); s.connect(f); f.connect(g); g.connect(out); s.start(at, Math.random() * 0.5); s.stop(at + len + 0.02); return f; }
  pump() {
    const c = this.ctx; if (c?.state === "running" && !this.hushed) this.air(); if (this.hushed && c?.state === "running" && c.currentTime + 0.1 > (this.thump || 0)) { this.thump = Math.max(this.thump || 0, c.currentTime + 0.05); this.heart(this.thump); this.thump += 0.92; }
    if (!this.playing || !c) return; if (this.old && c.currentTime > this.old.end + 0.1) { this.old.g.disconnect(); this.old = null; } this.follow(); const silent = c.state !== "running" || this.vol.music <= 0;
    for (const d of [this.old, this.now]) if (d) {
      if (silent) { d.next = Math.max(d.next, c.currentTime + 0.1); d.queue = []; continue; } if (d.next < c.currentTime - 1) { d.next = c.currentTime + 0.05; d.queue = []; }
      this.fill(d, Math.min(c.currentTime + AHEAD, d.end || 1e9)); this.out = d.g;
      while (d.queue.length && d.queue[0][0] < c.currentTime + AHEAD) { const [at, ...e] = d.queue.shift(); if (at > c.currentTime - 0.08 && at < (d.end || 1e9)) this.band(Math.max(at, c.currentTime), ...e); }
    }
  }
  fill(d, until) { while (d.next < until) { const { song, fast = 1, up = 0 } = d.how, beat = 60 / (TUNES[song].bpm * fast * (d.rage ? 1.07 : 1)); for (const [k, i, n, l, v] of playBar(song, d.bar, d.rage ? 3 : this.heat, d.how)) d.queue.push([d.next + k * beat, i, n + up + (d.rage ? 1 : 0), l * beat, v]); d.bar++; d.next += beat * (TUNES[song].eighths || 8) / 2; } }
  // The players. Each is one or two simple waves shaped to suggest the instrument.
  voice(f, at, len, vol, type, cut, { att = 0.01, end = cut * 0.6, q = 1, vib = 0, bend = 0, detune = 0, kind = "lowpass" } = {}) {
    const c = this.ctx, g = c.createGain(), l = c.createBiquadFilter(), hold = Math.max(att + 0.01, len * 0.8); l.type = kind; l.Q.value = q; l.frequency.setValueAtTime(cut, at); l.frequency.linearRampToValueAtTime(end, at + len);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + att); g.gain.setValueAtTime(vol, at + hold); g.gain.linearRampToValueAtTime(0, at + len + 0.05); l.connect(g); g.connect(this.out);
    for (const d of detune ? [-detune, detune] : [0]) { const o = c.createOscillator(); o.type = type; o.detune.value = d; if (bend) { o.frequency.setValueAtTime(f * bend, at); o.frequency.exponentialRampToValueAtTime(f, at + 0.06); } else o.frequency.value = f; if (vib && len > 0.22) { const w = c.createOscillator(), a = c.createGain(); w.frequency.value = 5.8; a.gain.setValueAtTime(0, at); a.gain.linearRampToValueAtTime(f * vib, at + 0.2); w.connect(a); a.connect(o.frequency); w.start(at); w.stop(at + len + 0.06); } o.connect(l); o.start(at); o.stop(at + len + 0.06); }
  }
  band(at, who, n, len, v) {
    const m = this.out, f = midi(n);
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
  note(i, kind) { if (!this.ctx || this.vol.sound <= 0) return; const how = this.now?.how || this.how, P = TUNES[how.song], k = i % 15, f = midi((P.key > 65 ? P.key - 12 : P.key) + 12 + (how.up || 0) + (this.rage ? 1 : 0) + P.scale[k % 5] + 12 * Math.floor(k / 5)), at = this.ctx.currentTime; if (kind === "crate") { this.tone(this.sfx, f, at, 0.7, 0.26, "triangle", 0.003, 0.6); this.tone(this.sfx, f * 2.01, at, 0.35, 0.1, "sine", 0.002, 0.4); } else { this.tone(this.sfx, f * 2, at, 0.5, 0.16, "sine", 0.002, 0.7); this.tone(this.sfx, f * 5.4, at, 0.12, 0.04); } }
  play(name, power = 1) {
    if (!this.ctx || this.vol.sound <= 0) return; this.mark(name); const at = this.ctx.currentTime, s = this.sfx, T = (f, d, l, v, ty) => this.tone(s, f, at + d, l, v, ty);
    if (name === "tap") T(660, 0, 0.06, 0.1, "triangle"); else if (name === "place") { T(520, 0, 0.12, 0.2, "triangle"); T(1560, 0.01, 0.16, 0.08); } else if (name === "turn") { T(780, 0, 0.07, 0.14, "triangle"); T(980, 0.05, 0.08, 0.12, "triangle"); }
    else if (name === "no") { T(180, 0, 0.14, 0.2, "square"); } else if (name === "swap") { this.hiss(s, at, 0.22, 0.16, 1800); } else if (name === "coin") { T(1318, 0, 0.1, 0.13, "square"); T(1760, 0.07, 0.24, 0.12, "square"); }
    else if (name === "fire") { const o = T(140, 0, 0.35, 0.3, "sawtooth"); o.frequency.exponentialRampToValueAtTime(900, at + 0.2); this.hiss(s, at, 0.3, 0.12, 2400); }
    else if (name === "boom") { const o = T(120, 0, 0.35, 0.22 * power); o.frequency.exponentialRampToValueAtTime(38, at + 0.25); this.hiss(s, at, 0.28, 0.12 * power, 900, 0.6); this.hiss(s, at + 0.12, 0.4, 0.03 * power, 5200, 0.7); }
    else if (name === "horn") this.trainHorn(at); else if (name === "hum") this.hum(at, 2.1);
    else if (name === "win") [0, 4, 7, 12, 16].forEach((n, i) => this.tone(s, midi(62 + n), at + i * 0.09, 0.7, 0.16, "triangle", 0.004, 0.5)); else if (name === "lose") this.brassy([[58, 0, 0.32], [57, 0.38, 0.32], [56, 0.76, 0.32], [55, 1.14, 1.1]], 0.4);   // the sad trombone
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
    else if (name === "mv_mainspring") { for (let i = 0; i < 7; i++) T(900 + i * 130, i * 0.075 - i * i * 0.004, 0.03, 0.13, "square"); for (const [f, v] of [[165, 0.3], [330, 0.12], [445, 0.07]]) T(f, 0.42, 0.75, v, "sine"); this.hiss(s, at + 0.42, 0.08, 0.16, 2400, 1); }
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
      if (power > 1) { this.hiss(s, at, 1.1, 0.12, 5600, 0.5); this.brassy([[62, 0, 0.14], [66, 0, 0.14], [69, 0.02, 0.5]], 0.2); }
      if (power > 2) { this.brassy([[74, 0.2, 0.12], [78, 0.34, 0.12], [81, 0.48, 0.8]], 0.26); [74, 78, 81, 86, 90, 93].forEach((n, i) => this.tone(s, midi(n), at + 0.2 + i * 0.06, 0.9, 0.1, "triangle", 0.004, 0.6)); }
    }
    else if (name === "dark") { for (const [d, f] of [[0, 220], [0.12, 196], [0.24, 110]]) { const o = T(f, d, 0.3, 0.22, "sawtooth"); o.frequency.exponentialRampToValueAtTime(f / 3, at + d + 0.28); } this.hiss(s, at + 0.22, 0.4, 0.1, 300, 0.7); }
    else if (name === "flood") { [0, 4, 7, 11, 14, 16, 19].forEach((n, i) => this.tone(s, midi(60 + n), at + i * 0.1, 1.3 - i * 0.05, 0.13, "sine", 0.01, 0.6)); this.hiss(s, at, 0.9, 0.05, 6500, 0.5); }
    else if (name === "lamp") { T(196, 0, 1.4, 0.2, "triangle"); [392, 494, 587, 784].forEach((f, i) => this.tone(s, f, at + 0.08 + i * 0.07, 1.4, 0.12, "sine", 0.02, 0.6)); }
    else if (name === "laugh") this.brassy([[70, 0, 0.1], [67, 0.14, 0.1], [70, 0.28, 0.1], [67, 0.42, 0.1], [63, 0.58, 0.3]], 0.3);
    else if (name === "boss") { this.brassy([[62, 0, 0.13], [62, 0.17, 0.09], [62, 0.3, 0.09], [68, 0.43, 0.75]], 0.3 * power); this.brassy([[53, 0.43, 0.75], [59, 0.43, 0.75]], 0.17 * power); this.hiss(s, at + 0.43, 1.2, 0.14 * power, 5200, 0.5); }
    else if (name === "ko") { this.hiss(s, at, 1.3, 0.22, 4800, 0.5); const o = T(300, 0.05, 1.1, 0.16); o.frequency.setValueAtTime(300, at + 0.05); o.frequency.exponentialRampToValueAtTime(1900, at + 0.95); this.brassy([[65, 0, 0.12], [69, 0.15, 0.12], [72, 0.3, 0.12], [77, 0.45, 0.6]], 0.34); }
  }
  // One blast of a modern diesel's horn: five notes together, round and bright, with a soft start and end. Only for the first tap and for leaving an area for good.
  trainHorn(at) {
    const c = this.ctx, wave = this.reed ||= c.createPeriodicWave(new Float32Array(8), new Float32Array([0, 1, 0.55, 0.38, 0.2, 0.1, 0.05, 0.02])), lp = c.createBiquadFilter(), g = c.createGain(), e = c.createGain(), len = 0.9; lp.type = "lowpass"; lp.frequency.setValueAtTime(1500, at); lp.frequency.linearRampToValueAtTime(3600, at + 0.14); lp.frequency.linearRampToValueAtTime(2000, at + len);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.8, at + 0.1); g.gain.linearRampToValueAtTime(1, at + 0.35); g.gain.setValueAtTime(1, at + 0.62); g.gain.linearRampToValueAtTime(0, at + len); lp.connect(g); g.connect(this.sfx); e.gain.value = 0.35; g.connect(e); e.connect(this.echo);
    for (const [f, v, d] of [[554, 0.085, -4], [659, 0.08, 5], [740, 0.07, -3], [880, 0.07, 3], [1109, 0.045, 0]]) { const o = c.createOscillator(), q = c.createGain(); o.setPeriodicWave(wave); o.detune.value = d; o.frequency.setValueAtTime(f * 0.975, at); o.frequency.exponentialRampToValueAtTime(f, at + 0.12); o.frequency.setValueAtTime(f, at + 0.7); o.frequency.linearRampToValueAtTime(f * 0.985, at + len); q.gain.value = v; o.connect(q); q.connect(lp); o.start(at); o.stop(at + len + 0.05); }
  }
  // The engine's soft hum as it passes: it swells and fades. Most of it lies high enough for a phone's small speaker.
  hum(at, len) {
    const c = this.ctx, g = c.createGain(), lp = c.createBiquadFilter(), w = c.createOscillator(), d = c.createGain(); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.5, at + len * 0.4); g.gain.linearRampToValueAtTime(0.42, at + len * 0.6); g.gain.linearRampToValueAtTime(0, at + len); lp.type = "lowpass"; lp.frequency.value = 620; lp.connect(g); g.connect(this.sfx); w.frequency.value = 13; d.gain.value = 0.12; w.connect(d); d.connect(g.gain); w.start(at); w.stop(at + len); d.gain.setValueAtTime(0, at); d.gain.linearRampToValueAtTime(0.12, at + len * 0.4); d.gain.linearRampToValueAtTime(0, at + len);
    for (const [f, v] of [[58, 0.2], [87, 0.16], [116.5, 0.16], [174, 0.12], [233, 0.07]]) { const o = c.createOscillator(), q = c.createGain(); o.type = "triangle"; o.frequency.setValueAtTime(f * 0.94, at); o.frequency.linearRampToValueAtTime(f * 1.03, at + len * 0.45); o.frequency.linearRampToValueAtTime(f * 1.12, at + len); q.gain.value = v; o.connect(q); q.connect(lp); o.start(at); o.stop(at + len + 0.02); }
    const n = c.createBufferSource(), nf = c.createBiquadFilter(), ng = c.createGain(); n.buffer = this.noise; n.loop = true; nf.type = "bandpass"; nf.frequency.value = 260; nf.Q.value = 0.7; ng.gain.value = 0.16; n.connect(nf); nf.connect(ng); ng.connect(lp); n.start(at); n.stop(at + len);
  }
  brassy(notes, vol) { const keep = this.out, at = this.ctx.currentTime; this.out = this.sfx; for (const [n, d, l] of notes) this.voice(midi(n), at + d, l, vol, "sawtooth", 1300, { att: 0.02, end: 800, q: 1.2, vib: 0.02, bend: 0.95, kind: "bandpass" }); this.out = keep; }
}
