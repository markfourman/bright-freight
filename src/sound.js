// All sound is made in code. Three tracks, one per place, with layers that join as the chain grows.
const midi = n => 440 * 2 ** ((n - 69) / 12);
const PLACES = [
  { bpm: 84, root: 50, scale: [0, 3, 5, 7, 10], chords: [[0, 7, 15], [-4, 8, 15], [-2, 5, 14], [-7, 5, 12]], bass: "x...x...x..x....", arp: "x.x.x.x.x.x.x.x.", hat: "..x...x...x...x." },   // loading dock, D minor
  { bpm: 96, root: 45, scale: [0, 2, 3, 7, 9], chords: [[0, 7, 14], [5, 9, 16], [-2, 7, 14], [3, 10, 14]], bass: "x..x..x.x..x..x.", arp: "x..x.xx..x.x.xx.", hat: "x.x.x.xxx.x.x.xx" },   // night yard, A dorian
  { bpm: 104, root: 53, scale: [0, 2, 4, 7, 11], chords: [[0, 7, 16], [2, 9, 14], [-3, 7, 12], [-5, 7, 14]], bass: "x.....x.x...x...", arp: "xxx.xxx.xxx.xxx.", hat: "..x...xx..x...xx" },  // harbour, F lydian
];
const ODD = { bass: "x.x.x..x.x.x..", arp: "xxxxxxxxxxxxxx", hat: "x.x.x.xx.x.x.x", bpm: 126 };   // inspections: seven beats, not eight
export class Sound {
  constructor() { this.ctx = null; this.vol = { music: 0.35, sound: 0.7 }; this.place = 0; this.odd = false; this.heat = 0; this.playing = false; this.step = 0; }
  start() { // only after a tap, as browsers require
    if (this.ctx) { if (this.ctx.state === "suspended" && !document.hidden) this.ctx.resume().catch(() => { }); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { this.ctx = new AC({ latencyHint: "interactive" }); } catch { return; }
    const c = this.ctx, comp = c.createDynamicsCompressor(); comp.connect(c.destination); this.mus = c.createGain(); this.sfx = c.createGain(); this.mus.connect(comp); this.sfx.connect(comp);
    const dl = c.createDelay(1), fb = c.createGain(), lp = c.createBiquadFilter(), wet = c.createGain(); dl.delayTime.value = 0.27; fb.gain.value = 0.36; lp.type = "lowpass"; lp.frequency.value = 2600; wet.gain.value = 0.3; dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(wet); wet.connect(comp); this.echo = dl;
    const n = c.sampleRate; this.noise = c.createBuffer(1, n, n); const d = this.noise.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    this.setVolume(this.vol); this.timer = setInterval(() => this.pump(), 40); if (document.hidden) c.suspend();
  }
  setVolume(v) { Object.assign(this.vol, v); if (this.ctx) { this.mus.gain.setTargetAtTime(this.vol.music ** 1.5 * 0.5, this.ctx.currentTime, 0.05); this.sfx.gain.setTargetAtTime(this.vol.sound ** 1.5 * 0.9, this.ctx.currentTime, 0.02); } }
  sleep(off) { if (!this.ctx) return; off ? this.ctx.suspend() : this.ctx.resume().catch(() => { }); }
  setPlace(place, odd) { if (this.place !== place || this.odd !== odd) { this.place = place; this.odd = odd; this.step = 0; } this.heat = 0; }
  music(on) { if (on && !this.playing) { this.next = (this.ctx?.currentTime || 0) + 0.1; this.step = 0; } this.playing = on; }
  tone(out, f, at, len, vol, type = "sine", att = 0.005, echo = 0) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + att); g.gain.exponentialRampToValueAtTime(0.0004, at + len); o.connect(g); g.connect(out); if (echo) { const e = c.createGain(); e.gain.value = echo; g.connect(e); e.connect(this.echo); } o.start(at); o.stop(at + len + 0.02); return o; }
  hiss(out, at, len, vol, freq, q = 1, type = "bandpass") { const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0004, at + len); s.connect(f); f.connect(g); g.connect(out); s.start(at, Math.random() * 0.5); s.stop(at + len + 0.02); return f; }
  pump() {
    if (!this.playing || !this.ctx || this.ctx.state !== "running" || this.vol.music <= 0) { if (this.ctx) this.next = this.ctx.currentTime + 0.1; return; }
    if (this.next < this.ctx.currentTime - 0.3) this.next = this.ctx.currentTime + 0.05;
    const P = PLACES[this.place], O = this.odd ? ODD : P, n = O.bass.length, len = 60 / O.bpm / (this.odd ? 2 : 4) * (this.odd ? 1 : 1);
    while (this.next < this.ctx.currentTime + 0.15) {
      const s = this.step % n, bar = Math.floor(this.step / n) % 4, ch = P.chords[bar], at = this.next, m = this.mus, hot = this.heat + (this.odd ? 1 : 0);
      if (s === 0) for (const k of ch) { this.tone(m, midi(P.root + 12 + k), at, len * n * 1.15, 0.09, "triangle", len * 3, 0.3); }
      if (O.bass[s] === "x") this.tone(m, midi(P.root - 12 + ch[0]), at, len * 3.2, 0.34, "triangle", 0.01);
      if (hot >= 1 && O.arp[s] === "x") this.tone(m, midi(P.root + 24 + ch[(s * 2 + bar) % 3] + (s % 5 === 4 ? 12 : 0)), at, 0.3, 0.07, "sine", 0.004, 0.5);
      if (hot >= 2 && O.hat[s] === "x") this.hiss(m, at, 0.05, 0.09, 8200, 0.8, "highpass");
      if (hot >= 2 && (s === 0 || (this.odd ? s === 6 : s === 8))) { const o = this.tone(m, 110, at, 0.22, 0.5); o.frequency.exponentialRampToValueAtTime(42, at + 0.12); }
      if (hot >= 3 && s % 4 === 2) this.tone(m, midi(P.root + 12 + P.scale[(this.step * 3) % 5]), at, 0.4, 0.07, "sawtooth", 0.02, 0.4);
      this.step++; this.next += len;
    }
  }
  // Every hit is the next note of the place's own scale, so each shot writes a short tune.
  note(i, kind) { if (!this.ctx || this.vol.sound <= 0) return; const P = PLACES[this.place], k = i % 15, f = midi(P.root + 24 + P.scale[k % 5] + 12 * Math.floor(k / 5)), at = this.ctx.currentTime; if (kind === "crate") { this.tone(this.sfx, f, at, 0.7, 0.26, "triangle", 0.003, 0.6); this.tone(this.sfx, f * 2.01, at, 0.35, 0.1, "sine", 0.002, 0.4); } else { this.tone(this.sfx, f * 2, at, 0.5, 0.16, "sine", 0.002, 0.7); this.tone(this.sfx, f * 5.4, at, 0.12, 0.04); } }
  play(name, power = 1) {
    if (!this.ctx || this.vol.sound <= 0) return; const at = this.ctx.currentTime, s = this.sfx, T = (f, d, l, v, ty) => this.tone(s, f, at + d, l, v, ty);
    if (name === "tap") T(660, 0, 0.06, 0.1, "triangle"); else if (name === "place") { T(520, 0, 0.12, 0.2, "triangle"); T(1560, 0.01, 0.16, 0.08); } else if (name === "turn") { T(780, 0, 0.07, 0.14, "triangle"); T(980, 0.05, 0.08, 0.12, "triangle"); }
    else if (name === "no") { T(180, 0, 0.14, 0.2, "square"); } else if (name === "swap") { this.hiss(s, at, 0.22, 0.16, 1800); } else if (name === "coin") { T(1318, 0, 0.1, 0.13, "square"); T(1760, 0.07, 0.24, 0.12, "square"); }
    else if (name === "fire") { const o = T(140, 0, 0.35, 0.3, "sawtooth"); o.frequency.exponentialRampToValueAtTime(900, at + 0.2); this.hiss(s, at, 0.3, 0.12, 2400); }
    else if (name === "boom") { const o = T(120, 0, 0.35, 0.22 * power); o.frequency.exponentialRampToValueAtTime(38, at + 0.25); this.hiss(s, at, 0.28, 0.12 * power, 900, 0.6); this.hiss(s, at + 0.12, 0.4, 0.03 * power, 5200, 0.7); }
    else if (name === "whistle") for (const [d, l] of [[0, 0.22], [0.3, 0.6]]) for (const f of [587, 740, 880]) this.tone(s, f, at + d, l, 0.09, "square", 0.04, 0.4);
    else if (name === "chuff") for (let i = 0; i < 9; i++) this.hiss(s, at + i * (0.2 - i * 0.012), 0.11, 0.16, 700 + i * 60, 0.7);
    else if (name === "win") [0, 4, 7, 12, 16].forEach((n, i) => this.tone(s, midi(62 + n), at + i * 0.09, 0.7, 0.16, "triangle", 0.004, 0.5)); else if (name === "lose") [0, -3, -7, -12].forEach((n, i) => this.tone(s, midi(57 + n), at + i * 0.17, 0.6, 0.18, "triangle", 0.01, 0.4));
  }
}
