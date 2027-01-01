// Writes the tunes of 3.3 (src/tunes33.js) from a plan: for each tune its chords, and for each part a rhythm and a shape. node tools/compose.mjs
// A rhythm is four bars ("x" starts a note, "-" holds it, "." is silence). Bars 1 and 3 share their shape, so the ear gets something to hold on to; bar 2 answers and bar 4 closes.
// Notes on the beat belong to the chord, the others are its neighbours. Original music: nothing is taken from an existing tune.
import { writeFileSync } from "node:fs"; import { chordsOf } from "../src/music.js";
const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 11], N = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"], name = m => N[m % 12] + (Math.floor(m / 12) - 1);
const R = {   // rhythms, in eighths
  march: ["x.xxx.x.", "x.x.x...", "x.xxx.x.", "xxx.x-.."], march2: ["x-.xx.x.", "x-.xx...", "x-.xx.x.", "x.x.x-.."], marchc: ["x--.x.x.", "x--.x...", "x--.x.x.", "x.x.xxx."],
  tango: ["x..xx.x.", "x..xx-..", "x..xx.x.", "xxx.x-.."], tango2: ["x-.x.xx.", "x-.xx...", "x-.x.xx.", "x..xx-.."], tangoc: ["x---x.x.", "x--.x...", "x---x.x.", "x.xxx.x."],
  rumba: ["x..x..x.", "x.x-..x.", "x..x..x.", "x.xx.x.."], rumba2: [".xx.x.x.", "x..xx-..", ".xx.x.x.", "x..xx-.."], rumbac: ["x-.x-.x.", "x.x.x...", "x-.x-.x.", "xx.xx.x."],
  boog: ["x.xx.xx.", ".xx.x-..", "x.xx.xx.", "x.x.xx.."], boog2: ["xx.x.xx.", "x-..xx..", "xx.x.xx.", "x..xx-.."], boogc: ["x-..x.xx", "x-..x...", "x-..x.xx", "x.xxx.x."],
  gyp: ["xxx.x.xx", "x.x.x...", "xxx.x.xx", "x.xxx-.."], gyp2: ["x.xxx.xx", "x-.xx...", "x.xxx.xx", "x.x.x-.."], gypc: ["x--xx.x.", "x--xx...", "x--xx.x.", "xxx.x.x."],
  waltz: ["x-.xx.", "x---..", "x-.xx.", "x.xx-."], waltz2: ["x.x.x.", "x-x-..", "x.x.x.", "x---.."], waltzc: ["x--.xx", "x--.x.", "x--.xx", "x.x.x."],
  hot: ["x.xx.xx.", "x.x.xx..", "x.xx.xx.", "xx.x.x.x"], hot2: ["xx.xx.x.", "x-.x.xx.", "xx.xx.x.", "x..xx..."], hotc: ["x--.x.x.", "x--.x.x.", "x--.x.x.", "x.x.xxx."],
  seven: ["x.x.x.x", "x.x.x..", "x.x.x.x", "xx.xx.."], seven2: ["x-x.xx.", "x.x-x..", "x-x.xx.", "x.x.x-."], sevenc: ["x--.x.x", "x--.x..", "x--.x.x", "x.x.x.x"] };
const S = { wave: [0, 2, 4, 3, 1, 2, 5, 3], climb: [-2, 0, 1, 3, 4, 5, 4, 6], fall: [5, 4, 2, 3, 1, 0, -1, 1], arch: [0, 2, 5, 6, 4, 2, 1, 0], turn: [2, 3, 2, 0, 1, 2, 4, 2], leap: [0, 5, 3, 4, 2, 6, 3, 1], low: [-3, -1, 0, -1, 2, 0, -2, 0] };   // shapes, in steps of the scale from the middle
// id: [bpm, style, add, key, minor?, leads, chords a b c, [rhythm, shape] a b c]
const P = {
  dock4: [112, "march", "brass", 65, 0, "trumpet clarinet piano", "F6 C7 F6 G7/C7", "Bb6 F6 G7 C7/F6", "Dm6 A7 Bb6 C7", "march wave", "march2 arch", "marchc fall"],
  yard4: [108, "tango", "banjo", 69, 1, "clarinet vibes trumpet", "Am6 Dm6 E7 Am6", "Dm6 Am6 B7 E7/Am6", "F7 E7 F7 E7", "tango low", "tango2 climb", "tangoc fall"],
  harbour4: [116, "rumba", "squeeze", 67, 0, "vibes trumpet clarinet", "G6 Am6 D7 G6", "C6 G6 A7 D7/G6", "Em Am6 D7 D7", "rumba turn", "rumba2 wave", "rumbac arch"],
  forge4: [144, "forge", null, 69, 1, "trumpet piano clarinet", "Am D7 Am E7", "Dm6 Am E7 Am", "F7 C7 F7 E7", "boog leap", "boog2 low", "boogc climb"],
  pass4: [132, "waltz", "bells", 64, 1, "vibes clarinet piano", "Em Am6 B7 Em", "C6 G6 F#7 B7/Em", "Am6 Em F#7 B7", "waltz arch", "waltz2 fall", "waltzc wave"],
  quarry4: [126, "boogie", "harp", 67, 0, "piano trumpet clarinet", "G7 G7 C7 G7", "C7 G7 D7 G6", "E7 A7 D7 D7", "boog wave", "boog2 turn", "boogc leap"],
  tunnel4: [104, "tango", "saw", 62, 1, "vibes trumpet clarinet", "Dm6 Gm6 A7 Dm6", "Gm6 Dm6 E7 A7/Dm6", "Bb7 A7 Bb7 A7", "tango2 fall", "tango wave", "tangoc climb"],
  tower4: [130, "clock", null, 69, 1, "piano clarinet vibes", "Am6 F7 E7 Am6", "Dm6 Am6 E7 Am6", "F7 E7 F7 E7", "seven arch", "seven2 leap", "sevenc fall"],
  timber4: [150, "gypsy", "fiddle", 67, 0, "clarinet piano trumpet", "G6 E7 Am6 D7", "C6/Co G6/E7 A7/D7 G6", "B7 E7 A7 D7", "gyp wave", "gyp2 fall", "gypc arch"],
  shop5: [96, "rumba", null, 60, 0, "vibes clarinet", "C6 Dm6 G7 C6", "F6 C6 D7 G7/C6", "Am6 D7 G7 G7", "rumba2 turn", "rumba wave", "rumbac fall"],
  shop6: [112, "waltz", null, 65, 0, "clarinet vibes", "F6 Gm6 C7 F6", "Bb6 F6 G7 C7/F6", "Dm6 G7 C7 C7", "waltz2 wave", "waltz arch", "waltzc turn"],
  title4: [120, "march", null, 67, 0, "trumpet clarinet piano", "G6 D7 G6 A7/D7", "C6 G6 A7 D7/G6", "Em B7 C6 D7", "march2 climb", "march wave", "marchc arch"],
  boss0b: [204, "hot", null, 67, 1, "clarinet trumpet piano", "Gm6 Gm6 Cm6 D7", "Cm6 Gm6 D7 Gm6", "Eb7 D7 Eb7 D7", "hot leap", "hot2 wave", "hotc fall"],
  boss1b: [192, "tango", "banjo", 64, 1, "trumpet clarinet", "Em Em Am6 B7", "Am6 Em B7 Em", "C7 B7 C7 B7", "tango climb", "hot2 fall", "tangoc arch"],
  boss2b: [214, "rumba", "squeeze", 69, 1, "clarinet trumpet piano", "Am Dm6 E7 Am", "Dm6 Am B7 E7/Am", "F7 E7 F7 E7", "hot wave", "rumba leap", "hotc climb"],
  boss3b: [194, "forge", null, 62, 1, "clarinet trumpet", "Dm Dm Gm6 A7", "Gm6 Dm A7 Dm", "Bb7 A7 Bb7 A7", "hot2 low", "hot arch", "hotc leap"],
  boss4b: [208, "waltz", "bells", 69, 1, "vibes trumpet", "Am Am Dm6 E7", "Dm6 Am B7 E7/Am", "F7 E7 F7 E7", "waltz climb", "waltz2 leap", "waltzc fall"],
  boss5b: [210, "clock", null, 67, 1, "trumpet clarinet piano", "Gm Gm Eb7 D7", "Cm6 Gm D7 Gm", "Eb7 Eb7 D7 D7", "seven2 climb", "seven wave", "sevenc leap"],
  boss6b: [198, "work", "harp", 64, 1, "clarinet trumpet", "Em Em Am6 B7", "Am6 Em B7 Em", "C7 B7 C7 B7", "boog low", "hot wave", "boogc arch"],
  boss7b: [226, "express", "saw", 62, 1, "trumpet vibes clarinet", "Dm6 Dm6 A7 A7", "Gm6 Dm6 A7 Dm6", "Bb7 A7 Bb7 A7", "hot fall", "hot2 climb", "hotc wave"],
  boss8b: [216, "gypsy", "fiddle", 62, 1, "clarinet trumpet piano", "Dm6 Dm6 Gm6 A7", "Gm6 Dm6 E7 A7/Dm6", "Bb7 A7 Bb7 A7", "gyp leap", "gyp2 arch", "hotc fall"],
  boss9c: [202, "jungle", null, 69, 1, "clarinet vibes trumpet", "Am Am F7 E7", "Dm6 Am E7 Am", "Bb7 A7 Bb7 E7", "tango leap", "hot climb", "rumbac fall"],
};
const SIX = new Set(["waltz"]), out = {};
for (const [id, [bpm, style, add, key, minor, leads, ca, cb, cc, ...parts]] of Object.entries(P)) {
  const eighths = SIX.has(style) ? 6 : style === "clock" ? 7 : 8, T = { bpm, style, ...(add ? { add } : {}), ...(eighths !== 8 ? { eighths } : {}), key, minor, leads: leads.split(" "), chords: { a: ca, b: cb, c: cc }, tune: {} }, scale = (minor ? MIN : MAJ).map(d => (d + key) % 12);
  "abc".split("").forEach((part, p) => { const [rn, sn] = parts[p].split(" "), mid = key + (key < 65 ? 12 : 5) + (p === 1 ? 2 : p === 2 ? 4 : 0), steps = []; for (let m = 58; m < 92; m++) if (scale.includes(m % 12)) steps.push(m); const home = steps.reduce((a, m, i) => Math.abs(m - mid) < Math.abs(steps[a] - mid) ? i : a, 0); let was = 0;
    T.tune[part] = R[rn].map((line, bar) => { line = line.slice(0, eighths); let k = -1; const cs = chordsOf(T, part, bar), shape = bar === 1 ? [...S[sn]].reverse() : bar === 3 ? S[sn].map(v => Math.round(v / 2)) : S[sn], last = [...line].lastIndexOf("x");
      return [...line].map((c, i) => { if (c !== "x") return c; k++; const h = cs[i < 4 ? 0 : 1], on = h.tones.map(d => (h.root + d) % 12), end = part === "b" && bar === 3 && i === last, ok = end ? [h.root] : i % 2 ? [...scale.filter(d => !on.some(o => (d - o + 12) % 12 === 1 || (o - d + 12) % 12 === 1)), ...on] : on; const goal = steps[Math.max(0, Math.min(steps.length - 1, home + shape[k % 8]))];
        let best = null; for (let m = 60; m <= 86; m++) if (ok.includes(m % 12)) { const cost = Math.abs(m - goal) + (m === was ? 2.5 : 0) + Math.max(0, Math.abs(m - (was || m)) - 7) * 0.6; if (best === null || cost < best[0]) best = [cost, m]; } was = best[1]; return name(was); }).join(" "); }).join(" | "); });
  out[id] = T;
}
writeFileSync(new URL("../src/tunes33.js", import.meta.url), `// Written by tools/compose.mjs: more tunes for every place, boss and shop, in new styles (march, tango, rumba, boogie, waltz, gypsy swing).\nexport const MORE = {\n${Object.entries(out).map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`).join("\n")}\n};\n`);
