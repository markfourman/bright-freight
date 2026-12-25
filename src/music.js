// The band's sheet music: original tunes in 1930s styles. Pure data and arithmetic, so tests can read it.
// Each phrase is four bars. A tune is written in eighth notes: a note name, "-" to hold it, "." for silence.
const Q = { "": [0, 4, 7], 6: [0, 4, 7, 9], 7: [0, 4, 7, 10], m: [0, 3, 7], m6: [0, 3, 7, 9], o: [0, 3, 6, 9] };
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pc = s => (PC[s[0]] + (s[1] === "#" ? 1 : s[1] === "b" ? -1 : 0) + 12) % 12;
export const pitch = n => { const m = /^([A-G][#b]?)(\d)$/.exec(n); return 12 * (+m[2] + 1) + PC[m[1][0]] + (m[1][1] === "#" ? 1 : m[1][1] === "b" ? -1 : 0); };
export const chord = s => { const m = /^([A-G][#b]?)(.*)$/.exec(s); return { root: pc(m[1]), tones: Q[m[2]] }; };
const MAJ = [0, 2, 4, 7, 9], MIN = [0, 3, 5, 7, 10];
export const TUNES = {
  title: { bpm: 108, style: "stride", key: 60, scale: MAJ, leads: ["piano", "clarinet"], chords: { a: "C6 A7 D7 G7", b: "C6 C7/F6 C6/G7 C6", c: "E7 A7 D7 G7" }, tune: {
    a: "E5 . G5 A5 . G5 E5 . | C#5 . E5 G5 . E5 C#5 . | D5 . F#5 A5 . F#5 D5 . | B4 . D5 F5 . D5 B4 G4",
    b: "E5 . G5 A5 . G5 E5 C5 | Bb4 . C5 E5 F5 . A5 . | G5 . E5 C5 D5 . B4 . | C5 - - . G4 . C5 .",
    c: "G#5 . E5 . B4 . D5 E5 | G5 - E5 . C#5 . A4 . | F#5 . D5 . A4 . C5 D5 | F5 - D5 . B4 . G4 ." } },
  dock1: { bpm: 116, style: "stride", key: 65, scale: MAJ, leads: ["clarinet", "piano", "trumpet"], chords: { a: "F6 D7 G7 C7", b: "F6/F7 Bb6/Bo F6/C7 F6", c: "Bb6 F6 G7 C7" }, tune: {
    a: "A4 C5 D5 C5 . A4 C5 . | F#4 A4 C5 D5 . C5 A4 . | B4 D5 F5 D5 . B4 G4 . | E4 G4 Bb4 C5 . D5 E5 .",
    b: "F5 . D5 C5 . A4 C5 Eb5 | D5 . F5 D5 . B4 D5 F5 | C5 . A4 F4 G4 . E4 . | F4 . A4 C5 F5 - . .",
    c: "D5 - - F5 . D5 Bb4 . | C5 - - A4 . C5 A4 . | B4 . D5 . F5 D5 . B4 | C5 . . C5 D5 . E5 ." } },
  dock2: { bpm: 138, style: "swing", key: 67, scale: MAJ, leads: ["trumpet", "vibes", "clarinet"], chords: { a: "G6 E7 A7 D7", b: "G6/G7 C6/Co G6/D7 G6", c: "C6 C#o G6 D7" }, tune: {
    a: "B4 . D5 . E5 D5 . B4 | . G#4 B4 . D5 . E5 . | C#5 . E5 . G5 E5 . C#5 | . A4 C5 . D5 . F#5 .",
    b: "G5 - . D5 . B4 D5 F5 | E5 - . G5 . F#5 Eb5 . | D5 . B4 . A4 . F#4 . | G4 - - . . D5 G5 .",
    c: "E5 . . G5 . . A5 G5 | E5 . . G5 . . Bb5 G5 | D5 . . B4 . . D5 B4 | A4 . C5 . D5 . F#5 ." } },
  yard1: { bpm: 112, style: "sneak", key: 62, scale: MIN, leads: ["clarinet", "trumpet"], chords: { a: "Dm6 Dm6 A7 Dm6", b: "Gm6 Dm6 E7 A7", c: "Bb7 Bb7 A7 A7" }, tune: {
    a: "D4 . F4 . A4 . G#4 A4 | B4 - A4 . F4 . . . | C#5 . E4 . G4 . F#4 G4 | F4 . E4 . D4 - . .",
    b: "G4 . Bb4 . D5 . C#5 D5 | E5 . D5 . A4 . F4 . | G#4 . B4 . D5 . E5 . | C#5 - A4 . G4 . E4 .",
    c: "F5 . . D5 . . Bb4 . | Ab4 . Bb4 . D5 - . . | E5 . . C#5 . . A4 . | G4 . A4 . C#5 - . ." } },
  yard2: { bpm: 132, style: "swing", key: 69, scale: MIN, leads: ["vibes", "clarinet", "piano"], chords: { a: "Am6 D7 Am6 E7", b: "Am6/A7 D7 Am6/E7 Am6", c: "Dm6 Am6 B7 E7" }, tune: {
    a: "A4 C5 . E5 . C5 A4 . | F#4 A4 . C5 . D5 . . | E5 . C5 . A4 . F#4 . | G#4 . B4 . D5 B4 . .",
    b: "E5 - . C5 E5 . G5 . | F#5 . D5 . C5 . A4 . | E5 . C5 . B4 . G#4 . | A4 - - . . E4 A4 .",
    c: "F5 . D5 . A4 . B4 D5 | E5 . C5 . A4 . . . | D#5 . F#5 . A5 . F#5 . | E5 . D5 . B4 . G#4 ." } },
  harbour1: { bpm: 152, style: "charleston", key: 70, scale: MAJ, leads: ["trumpet", "piano", "clarinet"], chords: { a: "Bb6 G7 C7 F7", b: "Bb6/Bb7 Eb6/Eo Bb6/F7 Bb6", c: "D7 G7 C7 F7" }, tune: {
    a: "D5 . . D5 . . F5 . | B4 . . B4 . . D5 . | E5 . . E5 . . G5 . | C5 . Eb5 . F5 . A5 .",
    b: "Bb5 . G5 F5 . D5 F5 Ab5 | G5 . Eb5 . Bb4 . Db5 E5 | F5 . D5 . C5 . A4 . | Bb4 . D5 F5 Bb5 - . .",
    c: "F#5 . . A5 . F#5 D5 . | F5 . . G5 . F5 D5 . | E5 . . G5 . E5 C5 . | Eb5 . F5 . A5 . C6 ." } },
  harbour2: { bpm: 122, style: "beach", key: 60, scale: MAJ, leads: ["vibes", "clarinet", "trumpet"], chords: { a: "C6 F6 G7 C6", b: "C6/C7 F6/Fm6 C6/G7 C6", c: "F6 C6 D7 G7" }, tune: {
    a: "G4 . C5 . E5 . D5 C5 | A4 . C5 . F5 - . . | D5 . F5 . G5 F5 D5 B4 | C5 . E5 . G5 - . .",
    b: "E5 . G5 . E5 D5 . Bb4 | A4 . C5 . Ab4 . D5 . | E5 . C5 . D5 . B4 . | C5 - . G4 C5 - . .",
    c: "A5 - F5 . C5 . D5 F5 | G5 - E5 . C5 . . . | F#5 - D5 . A4 . C5 D5 | B4 . D5 . F5 . G5 ." } },
  shop: { bpm: 98, style: "soft", key: 63, scale: MAJ, leads: ["vibes", "piano"], chords: { a: "Eb6 C7 F7 Bb7", b: "Eb6/Eb7 Ab6/Abm6 Eb6/Bb7 Eb6", c: "G7 C7 F7 Bb7" }, tune: {
    a: "G4 . Bb4 . C5 . Bb4 . | E4 . G4 . Bb4 - . . | A4 . C5 . Eb5 . C5 . | D5 . Bb4 . Ab4 - . .",
    b: "G5 . Eb5 . Db5 . Bb4 . | C5 . Eb5 . B4 . Ab4 . | Bb4 . G4 . F4 . D4 . | Eb4 - - . . . . .",
    c: "B4 . D5 . F5 - . . | E5 . C5 . Bb4 - . . | A4 . C5 . Eb5 - . . | D5 . C5 . Bb4 . Ab4 ." } },
  boss0: { bpm: 212, style: "hot", key: 62, scale: MIN, leads: ["trumpet", "clarinet"], chords: { a: "Dm6 Dm6 Gm6 A7", b: "Dm6/D7 Gm6 Dm6/A7 Dm6", c: "Bb7 A7 Bb7 A7" }, tune: {
    a: "D5 . F5 D5 . A5 . F5 | D5 . F5 D5 . B4 A4 . | Bb4 . D5 Bb4 . G5 . E5 | C#5 E5 . G5 . A5 . .",
    b: "D6 . A5 . F#5 . A5 C6 | Bb5 . G5 . D5 . E5 G5 | F5 . D5 . C#5 . E5 . | D5 . . D5 . . D5 .",
    c: "D5 - - . F5 . Ab5 . | G5 - - . E5 . C#5 . | D5 - . F5 . Ab5 Bb5 . | A5 . G5 . E5 . C#5 ." } },
  boss1: { bpm: 188, style: "jungle", key: 69, scale: MIN, leads: ["clarinet", "trumpet"], chords: { a: "Am Am Am E7", b: "Dm6 Am E7 Am", c: "F7 F7 E7 E7" }, tune: {
    a: "A4 . . A4 . C5 . A4 | E5 . D#5 . E5 . C5 . | A4 . . A4 . C5 . A4 | B4 . D5 . G#4 . E4 .",
    b: "F5 . . D5 . F5 . A5 | E5 . . C5 . E5 . A5 | G#5 . F5 . E5 . D5 . | A4 . C5 . A5 - . .",
    c: "F5 - - . Eb5 . C5 . | A4 . C5 . Eb5 . F5 . | E5 - - . D5 . B4 . | G#4 . B4 . D5 . E5 ." } },
  boss2: { bpm: 232, style: "hot", key: 60, scale: MIN, leads: ["trumpet", "piano", "clarinet"], chords: { a: "Cm6 G7 Cm6 G7", b: "Cm6/C7 Fm6/F#o Cm6/G7 Cm6", c: "Ab7 G7 Ab7 G7" }, tune: {
    a: "C5 Eb5 G5 . C6 . G5 . | B4 D5 F5 . B5 . G5 . | C6 . A5 . G5 . Eb5 . | D5 F5 . D5 . B4 . G4",
    b: "Eb6 . C6 . Bb5 . G5 . | Ab5 . F5 . F#5 . A5 . | G5 . Eb5 . D5 . F5 . | C5 . G5 . C6 . . .",
    c: "Ab5 - - . F#5 . Eb5 . | F5 - - . D5 . B4 . | C5 . Eb5 . F#5 . Ab5 . | G5 F5 D5 B4 G4 . G5 ." } },
};
export const FORM = "ababccab";   // 32 bars, then round again with another player out front
export const bars = s => s.split("|").map(b => b.trim().split(/\s+/));
export const chordsOf = (T, part, bar) => { const c = T.chords[part].split(" ")[bar].split("/").map(chord); return [c[0], c[1] || c[0]]; };
const near = (p, low) => low + ((p - low) % 12 + 12) % 12;   // the first note of that name at or above low
export const swingOf = T => T.style === "beach" || T.style === "jungle" ? 0.5 : T.bpm > 180 ? 0.57 : 0.63;

// One bar as a list of [when in beats, instrument, note, length in beats, loudness]. hot: 0 calm to 3 wild.
export function playBar(id, n, hot = 0) {
  const T = TUNES[id], part = FORM[Math.floor(n / 4) % 8], round = Math.floor(n / 32), bar = n % 4, [c1, c2] = chordsOf(T, part, bar), ev = [], sw = swingOf(T);
  const at = k => Math.floor(k / 2) + (k % 2 ? sw : 0), add = (k, i, note, len, v) => ev.push([at(k), i, note, len, v]);
  const nextRoot = near(chordsOf(T, FORM[Math.floor((n + 1) / 4) % 8], (n + 1) % 4)[0].root, 36), of = k => k < 4 ? c1 : c2, low = c => near(c.root, 36), fifth = c => { const f = low(c) + c.tones[2]; return f > 45 ? f - 12 : f; };
  const comp = (k, len, v, inst = "keys") => { const c = of(k); for (const q of c.tones.slice(-3)) add(k, inst, near(c.root + q, 53), len, v); };
  const st = T.style, last = bar === 3, boss = id.startsWith("boss");
  // melody: the lead changes every phrase pair and every time round
  const lead = T.leads[(Math.floor((n % 32) / 8) + round) % T.leads.length], line = bars(T.tune[part])[bar];
  line.forEach((q, k) => { if (q === "." || q === "-") return; let h = 1; while (line[k + h] === "-") h++; const m = pitch(q); add(k, lead, m, h / 2 + (h > 1 ? 0.2 : 0.1), k % 4 === 0 ? 1 : 0.82); if (boss && hot >= 1 && k % 2 === 0) add(k, "brass", m - 12, h / 2, 0.6); });
  // rhythm section
  const walk = () => { [low(c1), low(c1) + c1.tones[1], c1 === c2 ? fifth(c1) : low(c2), nextRoot + (n % 2 ? 1 : -1)].forEach((m, i) => add(i * 2, "bass", m, 0.9, i % 2 ? 0.85 : 1)); };
  if (st === "stride") { add(0, "tuba", low(c1), 0.8, 1); add(4, "tuba", c1 === c2 ? fifth(c1) : low(c2), 0.8, 0.9); comp(2, 0.35, 0.8); comp(6, 0.35, 0.8); for (const k of [2, 6]) add(k, "brush", 0, 0.2, 0.8); if (hot >= 1) for (const k of [1, 3, 5, 7]) add(k, "hat", 0, 0.1, 0.5); if (last) { add(6, "block", 84, 0.1, 0.8); add(7, "block", 79, 0.1, 0.8); } }
  if (st === "swing" || st === "soft") { walk(); for (const k of [0, 2, 3, 4, 6, 7]) add(k, "ride", 0, 0.3, (k % 4 === 2 ? 1 : 0.7) * (st === "soft" ? 0.5 : 1)); for (const k of bar % 2 ? [1, 4] : [3, 6]) comp(k, 0.4, st === "soft" ? 0.5 : 0.7); for (const k of [2, 6]) add(k, "brush", 0, 0.2, 0.6); if (hot >= 2) add(3, "snare", 0, 0.2, 0.5); }
  if (st === "sneak") { [[0, low(c1), 1], [3, fifth(c1), 0.7], [4, low(c2), 0.9], [6, fifth(c2), 0.8]].forEach(([k, m, v]) => add(k, "bass", m, 0.5, v)); comp(2, 0.2, 0.55); if (bar % 2) comp(7, 0.2, 0.55); for (const k of [2, 6]) add(k, "block", 76 - (k === 6 ? 5 : 0), 0.1, 0.55); for (const k of [0, 2, 4, 6]) add(k, "hat", 0, 0.08, 0.45); if (hot >= 1) add(6, "brush", 0, 0.3, 0.8); }
  if (st === "charleston") { add(0, "tuba", low(c1), 0.7, 1); add(4, "tuba", c1 === c2 ? fifth(c1) : low(c2), 0.7, 0.9); comp(0, 0.35, 0.9); comp(3, 0.7, 0.9); for (const k of [2, 6]) add(k, "snare", 0, 0.2, 0.5); for (const k of [0, 2, 3, 4, 6, 7]) add(k, "hat", 0, 0.1, 0.6); if (last) add(7, "crash", 0, 1, 0.4); }
  if (st === "beach") { [[0, low(c1)], [3, fifth(c1)], [4, low(c2)], [7, fifth(c2)]].forEach(([k, m]) => add(k, "bass", m, 0.6, 0.95)); for (const k of [1, 2, 5, 6]) comp(k, 0.25, 0.55); for (const k of bar % 2 ? [2, 4] : [0, 3, 6]) add(k, "block", 82, 0.1, 0.6); for (let k = 0; k < 8; k++) add(k, "hat", 0, 0.06, k % 2 ? 0.55 : 0.3); }
  if (st === "hot") { walk(); for (const k of [0, 2, 4, 6]) add(k, "kick", 0, 0.2, 0.75); for (const k of [0, 2, 3, 4, 6, 7]) add(k, "ride", 0, 0.25, 0.9); for (const k of [2, 6]) add(k, "snare", 0, 0.2, 0.75); for (const k of bar % 2 ? [3, 7] : [1, 4]) comp(k, 0.3, 0.8, "brass"); if (last) for (const k of [4, 5, 7]) add(k, "snare", 0, 0.15, 0.7); if (n % 8 === 0) add(0, "crash", 0, 2, 0.7); }
  if (st === "jungle") { [1, 0.35, 0.45, 0.9, 0.35, 0.45, 0.9, 0.4].forEach((v, k) => add(k, "tom", k % 3 ? 43 : 38, 0.3, v)); [[0, low(c1)], [3, low(c1)], [6, fifth(c1)]].forEach(([k, m]) => add(k, "bass", m, 0.7, 1)); if (bar % 2) { comp(3, 0.25, 0.9, "brass"); comp(6, 0.25, 0.9, "brass"); } for (const k of [2, 6]) add(k, "hat", 0, 0.1, 0.8); if (last) for (const k of [6, 7]) add(k, "snare", 0, 0.2, 0.7); if (n % 8 === 0) add(0, "crash", 0, 2, 0.6); }
  if (hot >= 3 && !boss) for (const k of [0, 4]) comp(k, 0.4, 0.6, "brass");
  return ev.sort((a, b) => a[0] - b[0]);
}
