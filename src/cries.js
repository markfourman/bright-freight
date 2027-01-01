// The eight beasts cry out without words: on arrival, when they turn angry, and when they are beaten. All made in code, like the other effects.
// f: pitches, as [second, hertz] pairs. e: loudness, as [second, 0 to 1] pairs. cut: a filter that moves the same way. An angry cry is higher, rougher and a little longer; a beaten one is lower and sinks away.
const TONES = {
  // an eagle's screech that falls into a growl
  griffin: [0.95, [{ w: "sawtooth", f: [[0, 1500], [0.08, 2350], [0.3, 2050], [0.52, 900]], e: [[0, 0], [0.03, 0.5], [0.34, 0.42], [0.55, 0]], cut: [[0, 2600], [0.5, 1500]], q: 3, kind: "bandpass", shake: [34, 0.05] }, { w: "sawtooth", f: [[0.4, 210], [0.95, 105]], e: [[0.4, 0], [0.52, 0.8], [0.75, 0.6], [0.95, 0]], cut: [[0.4, 1100], [0.95, 480]], q: 1.5, rough: 27 }], [{ e: [[0, 0], [0.04, 0.16], [0.4, 0.08], [0.6, 0]], cut: [[0, 4200], [0.5, 2400]], q: 1.2 }]],
  // a sharp shriek with an electric crackle
  stormbird: [0.75, [{ w: "square", f: [[0, 1250], [0.05, 2900], [0.16, 2500], [0.24, 3100], [0.42, 1500]], e: [[0, 0], [0.015, 0.3], [0.28, 0.26], [0.42, 0]], cut: [[0, 3000], [0.42, 2600]], q: 2.5, kind: "bandpass", shake: [61, 0.07] }], [0.06, 0.13, 0.19, 0.31, 0.37, 0.46, 0.5, 0.58, 0.69].map((t, i) => ({ e: [[t, 0], [t + 0.003, 0.75 - i * 0.05], [t + 0.03, 0]], cut: [[t, 5200 - (i % 3) * 1300], [t + 0.03, 3000]], q: 1 }))],
  // a deep, bubbling gulp
  undertow: [1.05, [{ w: "sine", f: [[0, 130], [0.16, 330], [0.3, 110]], e: [[0, 0], [0.05, 1], [0.24, 0.8], [0.32, 0]] }, { w: "triangle", f: [[0.28, 95], [0.44, 250], [0.62, 90]], e: [[0.28, 0], [0.34, 0.9], [0.54, 0.7], [0.64, 0]] }, ...[[0.5, 420], [0.6, 560], [0.68, 470], [0.77, 690], [0.85, 600], [0.94, 820]].map(([t, f]) => ({ w: "sine", f: [[t, f * 0.7], [t + 0.07, f * 1.5]], e: [[t, 0], [t + 0.015, 0.45], [t + 0.08, 0]] }))], [{ e: [[0, 0], [0.2, 0.22], [0.6, 0.1], [0.9, 0]], cut: [[0, 300], [0.25, 800], [0.9, 260]], q: 1.4 }]],
  // a hiss that grows into a roar
  wyrm: [1.2, [{ w: "sawtooth", f: [[0.4, 95], [0.75, 190], [1.2, 80]], e: [[0.4, 0], [0.72, 1], [0.95, 0.85], [1.2, 0]], cut: [[0.4, 500], [0.75, 1700], [1.2, 500]], q: 1.2, rough: 33 }, { w: "sawtooth", f: [[0.45, 143], [0.75, 283], [1.2, 118]], e: [[0.45, 0], [0.74, 0.6], [0.95, 0.5], [1.2, 0]], cut: [[0.45, 700], [0.75, 2000], [1.2, 600]], q: 1, rough: 41 }], [{ e: [[0, 0], [0.5, 0.6], [0.85, 0.35], [1.2, 0]], cut: [[0, 6500], [0.5, 4200], [0.8, 1300], [1.2, 700]], q: 0.8 }]],
  // a heavy snort, then a stomp of metal
  bison: [0.95, [{ w: "sawtooth", f: [[0, 120], [0.1, 165], [0.36, 78]], e: [[0, 0], [0.04, 0.75], [0.25, 0.6], [0.4, 0]], cut: [[0, 700], [0.36, 380]], q: 2, rough: 22 }, { w: "triangle", f: [[0.52, 190], [0.62, 62], [0.8, 50]], e: [[0.52, 0], [0.525, 1.3], [0.8, 0]] }, ...[[412, 0.4], [1037, 0.26], [1713, 0.16]].map(([f, v]) => ({ w: "sine", f: [[0.52, f], [0.95, f * 0.99]], e: [[0.52, 0], [0.524, v], [0.95, 0]] }))], [{ e: [[0, 0], [0.03, 0.9], [0.13, 0.25], [0.18, 0.8], [0.38, 0]], cut: [[0, 1100], [0.38, 520]], q: 0.9 }, { e: [[0.52, 0], [0.523, 0.8], [0.6, 0]], cut: [[0.52, 2600], [0.6, 1400]], q: 0.8 }]],
  // stone grinding on stone, slowly
  golem: [1.2, [{ w: "sawtooth", f: [[0, 62], [0.5, 84], [1.2, 52]], e: [[0, 0], [0.18, 0.9], [0.85, 0.8], [1.2, 0]], cut: [[0, 420], [0.5, 760], [1.2, 300]], q: 2.2, rough: 11 }, { w: "square", f: [[0.05, 93], [0.6, 121], [1.15, 79]], e: [[0.05, 0], [0.25, 0.34], [0.8, 0.3], [1.15, 0]], cut: [[0, 600], [0.6, 900], [1.15, 400]], q: 1.4, rough: 7 }], [{ e: [[0, 0], [0.2, 0.9], [0.9, 0.75], [1.2, 0]], cut: [[0, 360], [0.5, 620], [1.2, 300]], q: 1.3, rough: 14 }]],
  // quick clicks and a squeak
  creeper: [0.72, [{ w: "triangle", f: [[0.42, 1700], [0.52, 2700], [0.6, 2300], [0.7, 3200]], e: [[0.42, 0], [0.45, 0.5], [0.64, 0.42], [0.71, 0]], shake: [48, 0.06] }, ...[0, 0.05, 0.1, 0.17, 0.22, 0.27, 0.34].map((t, i) => ({ w: "square", f: [[t, i % 2 ? 1550 : 1120], [t + 0.02, 700]], e: [[t, 0], [t + 0.002, 0.34], [t + 0.022, 0]] }))], [0, 0.05, 0.1, 0.17, 0.22, 0.27, 0.34].map((t, i) => ({ e: [[t, 0], [t + 0.002, 0.8], [t + 0.02, 0]], cut: [[t, i % 2 ? 4800 : 3400], [t + 0.02, 2600]], q: 1.6 }))],
  // two hollow hoots, like a signal nobody set
  watcher: [1.2, [[0, 466, 0.42], [0.52, 392, 0.66]].flatMap(([t, f, l]) => [{ w: "sine", f: [[t, f * 0.9], [t + 0.09, f], [t + l, f * 0.93]], e: [[t, 0], [t + 0.07, 0.9], [t + l * 0.6, 0.7], [t + l, 0]], shake: [5, 0.012] }, { w: "sine", f: [[t, f * 1.35], [t + 0.09, f * 1.507], [t + l, f * 1.4]], e: [[t, 0], [t + 0.1, 0.26], [t + l, 0]] }]), [[0, 0.42], [0.52, 0.66]].map(([t, l]) => ({ e: [[t, 0], [t + 0.05, 0.2], [t + l, 0]], cut: [[t, 900], [t + l, 760]], q: 3 }))],
};
export const CRIES = Object.keys(TONES);
// How loud each one is made, so that all eight sound equally strong (measured).
const LEVEL = { griffin: 1.1, stormbird: 1, undertow: 0.62, wyrm: 0.95, bison: 0.55, golem: 0.9, creeper: 1, watcher: 0.45 };
// Plays one into out, beginning at the given time, and returns how long it lasts. moment: arrival, hit or freed, as for the bosses' voices. noise: one second of noise.
export function cry(c, out, noise, id, moment, at) {
  const [len, tones, airs] = TONES[id], hit = moment === "hit", sad = moment === "freed", P = hit ? 1.16 : sad ? 0.86 : 1, L = Math.min(1.2 / len, hit ? 1.08 : sad ? 1.15 : 1), T = t => at + t * L, sink = t => sad ? 1 - 0.42 * (t / len) : 1, vol = LEVEL[id] * (hit ? 1.15 : sad ? 0.85 : 1);
  const line = (p, pts, f = v => v) => pts.forEach(([t, v], i) => i ? p.linearRampToValueAtTime(f(v, t), T(t)) : p.setValueAtTime(f(v, t), T(t)));
  const voice = (src, q, from, to) => {
    const g = c.createGain(); line(g.gain, q.e, v => v * vol); let end = src; if (q.cut) { const l = c.createBiquadFilter(); l.type = q.kind || (q.w ? "lowpass" : "bandpass"); l.Q.value = q.q || 1; line(l.frequency, q.cut, (v, t) => v * P * sink(t)); src.connect(l); end = l; }
    const rough = q.rough && q.rough * (hit ? 1.25 : 1); if (rough) { const r = c.createGain(), o = c.createOscillator(), d = c.createGain(); r.gain.value = 0.58; o.type = "triangle"; o.frequency.value = rough; d.gain.value = 0.42; o.connect(d); d.connect(r.gain); o.start(from); o.stop(to); end.connect(r); end = r; }
    end.connect(g); g.connect(out); src.start(from, ...(q.w ? [] : [Math.random() * 0.5])); src.stop(to);
  };
  for (const q of tones) { const o = c.createOscillator(), from = T(q.e[0][0]), to = T(q.e.at(-1)[0]) + 0.02; o.type = q.w; line(o.frequency, q.f, (v, t) => v * P * sink(t)); if (q.shake) { const s = c.createOscillator(), d = c.createGain(); s.frequency.value = q.shake[0]; d.gain.value = q.f[0][1] * P * q.shake[1]; s.connect(d); d.connect(o.frequency); s.start(from); s.stop(to); } voice(o, q, from, to); }
  for (const q of airs) { const s = c.createBufferSource(); s.buffer = noise; s.loop = true; voice(s, q, T(q.e[0][0]), T(q.e.at(-1)[0]) + 0.02); }
  return len * L;
}
