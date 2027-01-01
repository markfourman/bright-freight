// The band's sheet music: original tunes in 1930s styles. Pure data and arithmetic, so tests can read it.
// Each phrase is four bars. A tune is written in eighth notes: a note name, "-" to hold it, "." for silence.
// add: the player each area brings along (brass, banjo, squeeze box, bells, harmonica, musical saw, fiddle; the forge has heavy drums and the tower a clock in its style). eighths: in a bar, if not 8.
import { MORE } from "./tunes33.js";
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
  dock1: { bpm: 116, style: "stride", add: "brass", key: 65, scale: MAJ, leads: ["clarinet", "piano", "trumpet"], chords: { a: "F6 D7 G7 C7", b: "F6/F7 Bb6/Bo F6/C7 F6", c: "Bb6 F6 G7 C7" }, tune: {
    a: "A4 C5 D5 C5 . A4 C5 . | F#4 A4 C5 D5 . C5 A4 . | B4 D5 F5 D5 . B4 G4 . | E4 G4 Bb4 C5 . D5 E5 .",
    b: "F5 . D5 C5 . A4 C5 Eb5 | D5 . F5 D5 . B4 D5 F5 | C5 . A4 F4 G4 . E4 . | F4 . A4 C5 F5 - . .",
    c: "D5 - - F5 . D5 Bb4 . | C5 - - A4 . C5 A4 . | B4 . D5 . F5 D5 . B4 | C5 . . C5 D5 . E5 ." } },
  dock2: { bpm: 138, style: "swing", add: "brass", key: 67, scale: MAJ, leads: ["trumpet", "vibes", "clarinet"], chords: { a: "G6 E7 A7 D7", b: "G6/G7 C6/Co G6/D7 G6", c: "C6 C#o G6 D7" }, tune: {
    a: "B4 . D5 . E5 D5 . B4 | . G#4 B4 . D5 . E5 . | C#5 . E5 . G5 E5 . C#5 | . A4 C5 . D5 . F#5 .",
    b: "G5 - . D5 . B4 D5 F5 | E5 - . G5 . F#5 Eb5 . | D5 . B4 . A4 . F#4 . | G4 - - . . D5 G5 .",
    c: "E5 . . G5 . . A5 G5 | E5 . . G5 . . Bb5 G5 | D5 . . B4 . . D5 B4 | A4 . C5 . D5 . F#5 ." } },
  yard1: { bpm: 112, style: "sneak", add: "banjo", key: 62, scale: MIN, leads: ["clarinet", "trumpet"], chords: { a: "Dm6 Dm6 A7 Dm6", b: "Gm6 Dm6 E7 A7", c: "Bb7 Bb7 A7 A7" }, tune: {
    a: "D4 . F4 . A4 . G#4 A4 | B4 - A4 . F4 . . . | C#5 . E4 . G4 . F#4 G4 | F4 . E4 . D4 - . .",
    b: "G4 . Bb4 . D5 . C#5 D5 | E5 . D5 . A4 . F4 . | G#4 . B4 . D5 . E5 . | C#5 - A4 . G4 . E4 .",
    c: "F5 . . D5 . . Bb4 . | Ab4 . Bb4 . D5 - . . | E5 . . C#5 . . A4 . | G4 . A4 . C#5 - . ." } },
  yard2: { bpm: 132, style: "swing", add: "banjo", key: 69, scale: MIN, leads: ["vibes", "clarinet", "piano"], chords: { a: "Am6 D7 Am6 E7", b: "Am6/A7 D7 Am6/E7 Am6", c: "Dm6 Am6 B7 E7" }, tune: {
    a: "A4 C5 . E5 . C5 A4 . | F#4 A4 . C5 . D5 . . | E5 . C5 . A4 . F#4 . | G#4 . B4 . D5 B4 . .",
    b: "E5 - . C5 E5 . G5 . | F#5 . D5 . C5 . A4 . | E5 . C5 . B4 . G#4 . | A4 - - . . E4 A4 .",
    c: "F5 . D5 . A4 . B4 D5 | E5 . C5 . A4 . . . | D#5 . F#5 . A5 . F#5 . | E5 . D5 . B4 . G#4 ." } },
  harbour1: { bpm: 152, style: "charleston", add: "squeeze", key: 70, scale: MAJ, leads: ["trumpet", "piano", "clarinet"], chords: { a: "Bb6 G7 C7 F7", b: "Bb6/Bb7 Eb6/Eo Bb6/F7 Bb6", c: "D7 G7 C7 F7" }, tune: {
    a: "D5 . . D5 . . F5 . | B4 . . B4 . . D5 . | E5 . . E5 . . G5 . | C5 . Eb5 . F5 . A5 .",
    b: "Bb5 . G5 F5 . D5 F5 Ab5 | G5 . Eb5 . Bb4 . Db5 E5 | F5 . D5 . C5 . A4 . | Bb4 . D5 F5 Bb5 - . .",
    c: "F#5 . . A5 . F#5 D5 . | F5 . . G5 . F5 D5 . | E5 . . G5 . E5 C5 . | Eb5 . F5 . A5 . C6 ." } },
  harbour2: { bpm: 122, style: "beach", add: "squeeze", key: 60, scale: MAJ, leads: ["vibes", "clarinet", "trumpet"], chords: { a: "C6 F6 G7 C6", b: "C6/C7 F6/Fm6 C6/G7 C6", c: "F6 C6 D7 G7" }, tune: {
    a: "G4 . C5 . E5 . D5 C5 | A4 . C5 . F5 - . . | D5 . F5 . G5 F5 D5 B4 | C5 . E5 . G5 - . .",
    b: "E5 . G5 . E5 D5 . Bb4 | A4 . C5 . Ab4 . D5 . | E5 . C5 . D5 . B4 . | C5 - . G4 C5 - . .",
    c: "A5 - F5 . C5 . D5 F5 | G5 - E5 . C5 . . . | F#5 - D5 . A4 . C5 D5 | B4 . D5 . F5 . G5 ." } },
  forge1: { bpm: 124, style: "forge", key: 64, scale: MIN, leads: ["trumpet", "clarinet"], chords: { a: "Em Em C7 B7", b: "Am6 Em B7 Em", c: "C7 C7 B7 B7" }, tune: {
    a: "E4 . E4 G4 B4 . G4 . | B4 . A#4 B4 G4 . E4 . | C5 . C5 D5 E5 . C5 . | B4 . A4 . F#4 . D#4 .",
    b: "A4 . C5 . E5 . C5 . | G4 . B4 . E5 - . . | D#5 . F#5 . A5 . F#5 D#5 | E5 . B4 . E4 - . .",
    c: "G5 - - . E5 . C5 . | Bb4 . C5 . E5 - . . | F#5 - - . D#5 . B4 . | A4 . B4 . D#5 . F#5 ." } },
  forge2: { bpm: 136, style: "forge", key: 67, scale: MIN, leads: ["clarinet", "trumpet", "piano"], chords: { a: "Gm6 Gm6 Cm6 D7", b: "Gm6/G7 Cm6 Gm6/D7 Gm6", c: "Eb7 D7 Eb7 D7" }, tune: {
    a: "G4 G4 . Bb4 D5 . Bb4 . | G4 G4 . Bb4 E5 . D5 . | C5 C5 . Eb5 G5 . Eb5 . | D5 . C5 . A4 . F#4 .",
    b: "D5 . G5 . F5 . D5 B4 | Eb5 . C5 . G4 . A4 C5 | Bb4 . D5 . C5 . A4 F#4 | G4 . . G4 . . G4 .",
    c: "G5 - . Eb5 Bb4 . Db5 . | F#5 - . D5 A4 . C5 . | Bb5 - . G5 Eb5 . Db5 . | A5 . F#5 . C5 . D5 ." } },
  pass1: { bpm: 104, style: "sneak", add: "bells", key: 71, scale: MIN, leads: ["vibes", "clarinet"], chords: { a: "Bm6 Bm6 Em6 F#7", b: "Bm6 G7 Bm6/F#7 Bm6", c: "Em6 Bm6 C#7 F#7" }, tune: {
    a: "F#5 . . D5 . . B4 . | G#4 . . B4 . . D5 . | E5 . . B4 . . G4 . | A#4 . C#5 . E5 - . .",
    b: "B4 . D5 . F#5 . D5 . | G5 - . F5 D5 . B4 . | D5 . F#5 . E5 . C#5 A#4 | B4 - - . . . . .",
    c: "G5 . E5 . B4 . C#5 E5 | F#5 . D5 . B4 - . . | G#5 . F5 . C#5 . D#5 F5 | F#5 . E5 . C#5 . A#4 ." } },
  pass2: { bpm: 128, style: "swing", add: "bells", key: 65, scale: MIN, leads: ["clarinet", "vibes", "trumpet"], chords: { a: "Fm6 Db7 C7 Fm6", b: "Fm6/F7 Bbm6 Fm6/C7 Fm6", c: "Bbm6 Fm6 G7 C7" }, tune: {
    a: "C5 . Ab4 . F4 . Ab4 C5 | Db5 . . Ab4 F4 . . . | E5 . C5 . G4 . Bb4 C5 | F5 . . C5 Ab4 - . .",
    b: "C5 . F5 . Eb5 . C5 A4 | Db5 . F5 . G5 . F5 Db5 | C5 . Ab4 . Bb4 . G4 E4 | F4 . Ab4 C5 F5 - . .",
    c: "F5 - . Db5 Bb4 . Db5 F5 | Ab5 - . F5 C5 . . . | G5 - . F5 D5 . B4 . | E5 . G5 . Bb5 . C5 ." } },
  shop: { bpm: 98, style: "soft", key: 63, scale: MAJ, leads: ["vibes", "piano"], chords: { a: "Eb6 C7 F7 Bb7", b: "Eb6/Eb7 Ab6/Abm6 Eb6/Bb7 Eb6", c: "G7 C7 F7 Bb7" }, tune: {
    a: "G4 . Bb4 . C5 . Bb4 . | E4 . G4 . Bb4 - . . | A4 . C5 . Eb5 . C5 . | D5 . Bb4 . Ab4 - . .",
    b: "G5 . Eb5 . Db5 . Bb4 . | C5 . Eb5 . B4 . Ab4 . | Bb4 . G4 . F4 . D4 . | Eb4 - - . . . . .",
    c: "B4 . D5 . F5 - . . | E5 . C5 . Bb4 - . . | A4 . C5 . Eb5 - . . | D5 . C5 . Bb4 . Ab4 ." } },
  boss0: { bpm: 212, style: "hot", key: 62, scale: MIN, leads: ["trumpet", "clarinet"], chords: { a: "Dm6 Dm6 Gm6 A7", b: "Dm6/D7 Gm6 Dm6/A7 Dm6", c: "Bb7 A7 Bb7 A7" }, tune: {
    a: "D5 . F5 D5 . A5 . F5 | D5 . F5 D5 . B4 A4 . | Bb4 . D5 Bb4 . G5 . E5 | C#5 E5 . G5 . A5 . .",
    b: "D6 . A5 . F#5 . A5 C6 | Bb5 . G5 . D5 . E5 G5 | F5 . D5 . C#5 . E5 . | D5 . . D5 . . D5 .",
    c: "D5 - - . F5 . Ab5 . | G5 - - . E5 . C#5 . | D5 - . F5 . Ab5 Bb5 . | A5 . G5 . E5 . C#5 ." } },
  boss1: { bpm: 188, style: "jungle", add: "banjo", key: 69, scale: MIN, leads: ["clarinet", "trumpet"], chords: { a: "Am Am Am E7", b: "Dm6 Am E7 Am", c: "F7 F7 E7 E7" }, tune: {
    a: "A4 . . A4 . C5 . A4 | E5 . D#5 . E5 . C5 . | A4 . . A4 . C5 . A4 | B4 . D5 . G#4 . E4 .",
    b: "F5 . . D5 . F5 . A5 | E5 . . C5 . E5 . A5 | G#5 . F5 . E5 . D5 . | A4 . C5 . A5 - . .",
    c: "F5 - - . Eb5 . C5 . | A4 . C5 . Eb5 . F5 . | E5 - - . D5 . B4 . | G#4 . B4 . D5 . E5 ." } },
  boss2: { bpm: 232, style: "hot", add: "squeeze", key: 60, scale: MIN, leads: ["trumpet", "piano", "clarinet"], chords: { a: "Cm6 G7 Cm6 G7", b: "Cm6/C7 Fm6/F#o Cm6/G7 Cm6", c: "Ab7 G7 Ab7 G7" }, tune: {
    a: "C5 Eb5 G5 . C6 . G5 . | B4 D5 F5 . B5 . G5 . | C6 . A5 . G5 . Eb5 . | D5 F5 . D5 . B4 . G4",
    b: "Eb6 . C6 . Bb5 . G5 . | Ab5 . F5 . F#5 . A5 . | G5 . Eb5 . D5 . F5 . | C5 . G5 . C6 . . .",
    c: "Ab5 - - . F#5 . Eb5 . | F5 - - . D5 . B4 . | C5 . Eb5 . F#5 . Ab5 . | G5 F5 D5 B4 G4 . G5 ." } },
  boss3: { bpm: 200, style: "forge", key: 64, scale: MIN, leads: ["trumpet", "clarinet"], chords: { a: "Em Em Am6 B7", b: "Em/E7 Am6 Em/B7 Em", c: "C7 B7 C7 B7" }, tune: {
    a: "E5 E5 . G5 B5 . G5 . | E5 E5 . G5 F#5 . E5 . | A4 . C5 E5 A5 . F#5 . | D#5 . F#5 . A5 . B5 .",
    b: "E5 . G5 . G#5 . B5 D5 | C5 . E5 . A5 . F#5 E5 | G5 . E5 . D#5 . F#5 . | E5 . . E5 . . E5 .",
    c: "G5 - - . Bb5 . G5 . | F#5 - - . D#5 . B4 . | E5 - . G5 Bb5 C6 . . | B5 . A5 . F#5 . D#5 ." } },
  boss4: { bpm: 182, style: "hot", add: "bells", key: 71, scale: MIN, leads: ["trumpet", "vibes"], chords: { a: "Bm Bm G7 F#7", b: "Em6 Bm F#7 Bm", c: "G7 F#7 G7 F#7" }, tune: {
    a: "B4 . . F#5 . . D5 . | B4 . . F#5 . . G#5 . | G5 . . D5 . . B4 . | F#5 . E5 . C#5 . A#4 .",
    b: "E5 . G5 . B5 . G5 . | F#5 . D5 . B4 . D5 F#5 | A#5 . G#5 . F#5 . E5 C#5 | B4 . D5 . B5 - . .",
    c: "D6 - - . B5 . G5 . | C#6 - - . A#5 . F#5 . | F5 . G5 . B5 . D6 . | C#6 . A#5 . F#5 . E5 ." } },
  // The Clock Tower ticks in sevens: two, two and three.
  boss5: { bpm: 222, style: "clock", eighths: 7, key: 60, scale: MIN, leads: ["clarinet", "trumpet", "piano"], chords: { a: "Cm Cm Ab7 G7", b: "Fm6 Cm G7 Cm", c: "Ab7 Ab7 G7 G7" }, tune: {
    a: "C5 Eb5 G5 . C6 . G5 | C5 Eb5 G5 . A5 . G5 | Ab5 . Eb5 . C5 . Eb5 | G5 . F5 . D5 . B4",
    b: "F5 . Ab5 . C6 . Ab5 | G5 . Eb5 . C5 . Eb5 | D5 . F5 . B5 . G5 | C6 . G5 . C5 . .",
    c: "Eb6 - - . C6 . Ab5 | F#5 . Ab5 . C6 . Eb6 | D6 - - . B5 . G5 | F5 . G5 . B5 . D6" } },
  quarry1: { bpm: 100, style: "work", add: "harp", key: 64, scale: MIN, leads: ["trumpet", "clarinet"], chords: { a: "Em6 Em6 Am6 B7", b: "Em6/E7 Am6 Em6/B7 Em6", c: "G7 F#7 G7 B7" }, tune: {
    a: "E4 . G4 A4 . B4 . G4 | B4 - A4 . G4 . E4 . | C5 . A4 . E5 . C5 A4 | D#5 . B4 . A4 . F#4 .",
    b: "E5 . D5 B4 . G#4 . B4 | A4 . C5 . E5 . F#5 . | G5 . E5 . D#5 . B4 . | E4 - . G4 B4 . E5 .",
    c: "D5 - - B4 . G4 . B4 | C#5 - - A#4 . F#4 . A#4 | F5 . D5 . B4 . G4 . | F#5 . D#5 . A4 . B4 ." } },
  quarry2: { bpm: 130, style: "work", add: "harp", key: 69, scale: MAJ, leads: ["piano", "trumpet", "clarinet"], chords: { a: "A6 F#7 B7 E7", b: "A6/A7 D6/D#o A6/E7 A6", c: "D6 A6 B7 E7" }, tune: {
    a: "C#5 . E5 . F#5 E5 . C#5 | A#4 . C#5 . E5 - . . | D#5 . F#5 . A5 F#5 . D#5 | B4 . D5 . E5 . G#5 .",
    b: "A5 . F#5 E5 . C#5 . G5 | F#5 . D5 . A4 . C5 D#5 | E5 . C#5 . B4 . G#4 . | A4 . . A4 C#5 . A4 .",
    c: "F#5 . . D5 . . B4 D5 | E5 . . C#5 . . A4 C#5 | D#5 . B4 . F#5 . A5 . | G#5 . E5 . D5 . B4 ." } },
  tunnel1: { bpm: 96, style: "sneak", add: "saw", key: 70, scale: MIN, leads: ["vibes", "clarinet"], chords: { a: "Bbm6 Bbm6 Ebm6 F7", b: "Bbm6 Gb7 Bbm6/F7 Bbm6", c: "Ebm6 Bbm6 C7 F7" }, tune: {
    a: "F4 . Bb4 . Db5 . C5 Db5 | G4 - F4 . Db4 . . . | Eb4 . Gb4 . C5 . Bb4 Gb4 | A4 . C5 . Eb5 - . .",
    b: "Bb4 . Db5 . F5 . E5 F5 | E5 . Db5 . Bb4 . Gb4 . | F4 . G4 Bb4 C5 . A4 . | Bb4 - - . F4 . . .",
    c: "Gb5 . . Eb5 C5 . . . | F5 . . Db5 Bb4 . . . | E5 . G5 . Bb5 . G5 . | A5 - F5 . Eb5 . C5 ." } },
  tunnel2: { bpm: 126, style: "swing", add: "saw", key: 60, scale: MIN, leads: ["clarinet", "vibes", "piano"], chords: { a: "Cm6 Ab7 G7 Cm6", b: "Cm6/C7 Fm6 Cm6/G7 Cm6", c: "Fm6 Cm6 D7 G7" }, tune: {
    a: "C5 . Eb5 G5 . Eb5 . C5 | Gb5 . Eb5 . C5 . Ab4 . | B4 . D5 F5 . D5 . B4 | C5 . A4 . G4 - . .",
    b: "Eb5 - . C5 E5 . G5 . | Ab5 . F5 . D5 . C5 . | Eb5 . C5 . B4 . D5 . | C5 - - . . G4 C5 .",
    c: "C6 . Ab5 . F5 . D5 F5 | G5 . Eb5 . C5 . A4 . | F#5 . A5 . C6 . A5 . | B5 . G5 . F5 . D5 ." } },
  tower1: { bpm: 124, style: "clock", eighths: 7, key: 67, scale: MIN, leads: ["vibes", "piano"], chords: { a: "Gm6 Gm6 Eb7 D7", b: "Cm6 Gm6 D7 Gm6", c: "Eb7 D7 Eb7 D7" }, tune: {
    a: "G4 . Bb4 . D5 . Bb4 | E5 . D5 . Bb4 . G4 | Eb5 . Db5 . Bb4 . G4 | F#4 . A4 . C5 . D5",
    b: "G5 . Eb5 . C5 . Eb5 | D5 . Bb4 . G4 . Bb4 | A4 . C5 . F#5 . D5 | G5 . D5 . G4 . .",
    c: "G5 - - . Eb5 . Db5 | F#5 - - . D5 . C5 | Bb4 . Db5 . Eb5 . G5 | A5 . F#5 . D5 . C5" } },
  tower2: { bpm: 148, style: "clock", eighths: 7, key: 65, scale: MAJ, leads: ["piano", "vibes", "clarinet"], chords: { a: "F6 Dm6 Gm6 C7", b: "F6/F7 Bb6 F6/C7 F6", c: "A7 D7 G7 C7" }, tune: {
    a: "A4 C5 D5 . F5 . D5 | F5 . D5 . A4 . B4 | Bb4 D5 E5 . G5 . E5 | E5 . C5 . Bb4 . G4",
    b: "C5 . F5 . A5 . F5 | G5 . F5 . D5 . Bb4 | A4 . C5 . E5 . G5 | F5 . C5 . F4 . .",
    c: "C#5 - E5 . G5 . E5 | F#5 - D5 . C5 . A4 | B4 - D5 . F5 . D5 | E5 . G5 . Bb5 . G5" } },
  boss6: { bpm: 192, style: "work", add: "harp", key: 67, scale: MIN, leads: ["trumpet", "clarinet"], chords: { a: "Gm Gm Cm6 D7", b: "Gm/G7 Cm6 Gm/D7 Gm", c: "Eb7 D7 Eb7 D7" }, tune: {
    a: "G4 . G4 Bb4 . D5 . Bb4 | G5 . F5 . D5 . Bb4 . | A4 . C5 . Eb5 . G5 . | F#5 . A5 . C6 . A5 F#5",
    b: "G5 . D5 . B4 . D5 F5 | Eb5 . C5 . G5 . A5 . | Bb5 . G5 . F#5 . A5 . | G5 . . G5 . . G5 .",
    c: "Bb5 - - . G5 . Db5 . | A5 - - . F#5 . C5 . | Db6 - . Bb5 G5 . Eb5 . | D6 . C6 . A5 . F#5 ." } },
  boss7: { bpm: 238, style: "express", add: "saw", key: 65, scale: MIN, leads: ["clarinet", "trumpet", "vibes"], chords: { a: "Fm6 Fm6 C7 C7", b: "Bbm6 Fm6 C7 Fm6", c: "Db7 C7 Db7 C7" }, tune: {
    a: "F5 . C5 . Ab5 . C5 . | F5 . C5 . D6 . C6 . | Bb5 . G5 . E5 . G5 . | C6 . Bb5 . G5 . E5 .",
    b: "Db6 . Bb5 . F5 . G5 . | C6 . Ab5 . F5 . Ab5 . | G5 . E5 . Bb5 . C6 . | F5 . C5 F5 Ab5 . . .",
    c: "B5 - - . Ab5 . F5 . | Bb5 - - . G5 . E5 . | F5 . Ab5 . B5 . Db6 . | E6 . C6 . Bb5 . G5 ." } },
  timber1: { bpm: 114, style: "stride", add: "fiddle", key: 67, scale: MAJ, leads: ["clarinet", "piano"], chords: { a: "G6 C6 D7 G6", b: "G6/G7 C6/Co G6/D7 G6", c: "E7 A7 D7 D7" }, tune: {
    a: "B4 . D5 . E5 . D5 B4 | C5 . E5 . G5 . E5 C5 | A4 . C5 . F#5 . E5 D5 | D5 . B4 . G4 - . .",
    b: "G5 . E5 D5 . B4 D5 F5 | E5 . G5 . Eb5 . C5 . | D5 . B4 . A4 . F#4 . | G4 . B4 D5 G5 - . .",
    c: "G#4 . B4 . D5 . E5 . | C#5 . E5 . G5 . E5 . | A5 . F#5 . D5 . C5 . | F#5 . E5 . C5 . A4 ." } },
  timber2: { bpm: 140, style: "swing", add: "fiddle", key: 62, scale: MAJ, leads: ["trumpet", "clarinet", "piano"], chords: { a: "D6 B7 E7 A7", b: "D6/D7 G6/G#o D6/A7 D6", c: "G6 D6 E7 A7" }, tune: {
    a: "A4 . D5 . F#5 . A5 F#5 | D#5 . F#5 . B5 - . . | G#5 . E5 . D5 . B4 . | C#5 . E5 G5 . E5 C#5 .",
    b: "D5 . F#5 A5 . F#5 D5 C5 | B4 . D5 . G#4 . B4 D5 | F#5 . D5 . C#5 . A4 . | D5 - . A4 D5 - . .",
    c: "G5 . . E5 D5 . B4 . | F#5 . . D5 A4 . . . | B4 . D5 . E5 . G#5 . | A5 . G5 . E5 . C#5 ." } },
  boss8: { bpm: 206, style: "hot", add: "fiddle", key: 69, scale: MIN, leads: ["clarinet", "trumpet"], chords: { a: "Am6 Am6 Dm6 E7", b: "Am6/A7 Dm6 Am6/E7 Am6", c: "F7 E7 F7 E7" }, tune: {
    a: "E5 . A5 E5 . C5 . E5 | F#5 . E5 C5 . A4 . . | F5 . A5 F5 . D5 . F5 | G#5 . E5 . B4 . D5 .",
    b: "A5 . E5 . C#5 . E5 G5 | F5 . D5 . A4 . B4 D5 | C5 . E5 . G#5 . B5 . | A5 . . E5 A5 . . .",
    c: "C6 - - . A5 . F5 . | B5 - - . G#5 . E5 . | Eb5 . F5 . A5 . C6 . | B5 . G#5 . E5 . D5 ." } },
  // The beasts share one tune, wherever they are met.
  boss9: { bpm: 194, style: "jungle", key: 62, scale: MIN, leads: ["trumpet", "vibes", "clarinet"], chords: { a: "Dm Dm Bb7 A7", b: "Gm6 Dm A7 Dm", c: "Eb7 D7 Eb7 A7" }, tune: {
    a: "D5 . . D5 . F5 D5 . | A5 . G#5 A5 . F5 . . | Bb4 . . D5 F5 . Ab5 . | G5 . E5 . C#5 . A4 .",
    b: "Bb5 . G5 . D5 . G5 Bb5 | A5 . F5 . D5 . F5 . | E5 . G5 . C#5 . E5 . | D5 . A4 . D5 - . .",
    c: "Db6 - - . Bb5 . G5 . | C6 - - . A5 . F#5 . | G5 . Bb5 . Db6 . Eb6 . | E6 . C#6 . A5 . G5 ." } },
  // More tunes for each place, so a run never sounds like the last one. SETS says which belong together.
  title2: { bpm: 118, style: "stride", key: 70, scale: MAJ, leads: ["trumpet", "piano", "clarinet"], chords: { a: "Bb6 G7 Cm6 F7", b: "Bb6/Bb7 Eb6/Ebm6 Bb6/F7 Bb6", c: "D7 G7 C7 F7" }, tune: {
    a: "F5 . D5 Bb4 . D5 F5 . | B4 . D5 F5 . G5 F5 . | Eb5 . C5 G4 . C5 Eb5 . | A4 . C5 Eb5 . F5 G5 .",
    b: "F5 . D5 . Ab5 . F5 . | G5 . Eb5 . Gb5 . Eb5 . | D5 . Bb4 . C5 . A4 . | Bb4 - . F5 Bb4 - . .",
    c: "F#5 . . A5 F#5 . D5 . | F5 . . G5 D5 . B4 . | E5 . . G5 E5 . C5 . | Eb5 . F5 . A5 . C5 ." } },
  dock3: { bpm: 126, style: "charleston", add: "brass", key: 63, scale: MAJ, leads: ["piano", "clarinet", "trumpet"], chords: { a: "Eb6 Eb6 F7 Bb7", b: "Eb6/Eb7 Ab6/Ao Eb6/Bb7 Eb6", c: "Ab6 Eb6 F7 Bb7" }, tune: {
    a: "G4 . Bb4 C5 Eb5 . C5 . | Bb4 . G4 . C5 - Bb4 . | A4 . C5 Eb5 F5 . Eb5 . | D5 . F5 . Ab5 F5 D5 .",
    b: "G5 . Eb5 . Bb4 . Db5 . | C5 . Eb5 . F#5 . Eb5 C5 | Bb4 . G4 . F4 . Ab4 . | Eb5 . . Bb4 Eb5 - . .",
    c: "C5 . . Eb5 Ab5 . Eb5 . | Bb4 . . Eb5 G5 . Eb5 . | A4 C5 . Eb5 G5 . F5 . | F5 - D5 . Bb4 . D5 ." } },
  yard3: { bpm: 118, style: "stride", add: "banjo", key: 67, scale: MIN, leads: ["trumpet", "vibes", "clarinet"], chords: { a: "Gm6 Cm6 D7 Gm6", b: "Cm6 Gm6 A7 D7", c: "Eb7 D7 Eb7 D7" }, tune: {
    a: "G4 . Bb4 D5 . Bb4 G4 . | Eb5 . D5 C5 . A4 . . | F#4 . A4 C5 . . D5 C5 | Bb4 . A4 . G4 - . .",
    b: "C5 . Eb5 . G5 . Eb5 C5 | Bb4 . D5 . G5 - . . | C#5 . E5 . G5 . E5 . | F#5 . D5 . C5 . A4 .",
    c: "G5 . . Eb5 . Db5 Bb4 . | A4 . . C5 . D5 F#5 . | Bb5 . G5 . Db5 . Eb5 . | D5 . C5 . A4 . F#4 ." } },
  harbour3: { bpm: 134, style: "beach", add: "squeeze", key: 65, scale: MAJ, leads: ["clarinet", "vibes", "piano"], chords: { a: "F6 Gm6 C7 F6", b: "Bb6 F6 G7 C7", c: "Dm6 A7 Dm6 G7" }, tune: {
    a: "C5 . A4 C5 F5 . . D5 | Bb4 . G4 Bb4 E5 . D5 . | G4 . Bb4 . C5 E5 . G5 | F5 . C5 . A4 - . .",
    b: "D5 . F5 . Bb5 . F5 D5 | C5 . F5 . A5 - . . | B4 . D5 . F5 . G5 . | E5 . G5 . Bb5 . G5 E5",
    c: "F5 . D5 . A4 . B4 D5 | C#5 . E5 . G5 - . . | A5 . F5 . D5 . F5 . | B4 . D5 F5 G5 . B4 ." } },
  forge3: { bpm: 116, style: "forge", key: 62, scale: MIN, leads: ["clarinet", "trumpet", "piano"], chords: { a: "Dm Bb7 A7 Dm", b: "Gm6 Dm A7 Dm", c: "Bb7 A7 Bb7 A7" }, tune: {
    a: "D4 . D4 F4 . A4 . D5 | Bb4 . Ab4 . F4 . D4 . | E4 . G4 . C#5 . A4 G4 | F4 . E4 . D4 . . .",
    b: "G4 . Bb4 . D5 . E5 . | F5 . D5 . A4 - . . | C#5 . E5 . G5 . E5 C#5 | D5 . A4 . D5 - . .",
    c: "F5 - - D5 . Bb4 . . | E5 - - C#5 . A4 . . | D5 . F5 . Ab5 . F5 . | G5 . E5 . C#5 . Bb4 ." } },
  pass3: { bpm: 110, style: "stride", add: "bells", key: 69, scale: MIN, leads: ["clarinet", "vibes", "piano"], chords: { a: "Am6 E7 Am6 D7", b: "F7 E7 Am6/D7 Am6", c: "Dm6 Am6 B7 E7" }, tune: {
    a: "E5 . A5 . E5 . C5 . | D5 . G#4 . B4 . D5 . | C5 . E5 . A5 - . . | F#5 . D5 . C5 . A4 .",
    b: "A4 . C5 . Eb5 . F5 . | E5 . B4 . G#4 . B4 . | C5 . E5 . F#5 . D5 . | A4 - - . . E5 A5 .",
    c: "F5 . . D5 A4 . . D5 | E5 . . C5 A4 . . . | D#5 . F#5 . A5 . F#5 . | G#5 . E5 . D5 . B4 ." } },
  quarry3: { bpm: 116, style: "work", add: "harp", key: 67, scale: MAJ, leads: ["clarinet", "trumpet", "piano"], chords: { a: "G7 C7 G7 D7", b: "C7 G7 D7 G7", c: "E7 A7 D7 G7" }, tune: {
    a: "B4 . D5 . F5 . D5 B4 | E5 . C5 . Bb4 . G4 . | D5 . B4 . G4 . B4 D5 | F#5 . D5 . C5 . A4 .",
    b: "C5 . E5 . G5 . Bb5 . | B5 . G5 . D5 - . . | A4 . C5 . F#5 . D5 C5 | B4 . . D5 G4 - . .",
    c: "G#4 . B4 . E5 . D5 . | C#5 . E5 . G5 . E5 . | F#5 . A5 . F#5 . C5 . | D5 . B4 . F5 . . ." } },
  tunnel3: { bpm: 112, style: "beach", add: "saw", key: 66, scale: MIN, leads: ["clarinet", "vibes"], chords: { a: "F#m6 D7 C#7 F#m6", b: "Bm6 F#m6 C#7 F#m6", c: "D7 C#7 D7 C#7" }, tune: {
    a: "C#5 . . A4 F#4 . . A4 | C5 . . A4 F#4 . . . | B4 . . G#4 F4 . G#4 B4 | A4 . F#4 . C#5 - . .",
    b: "D5 . F#5 . B5 . G#5 . | A5 . F#5 . C#5 . . . | F5 . G#5 . B5 . G#5 F5 | F#5 . C#5 . A4 - . .",
    c: "F#5 - - . D5 . C5 . | F5 - - . C#5 . B4 . | A5 . F#5 . D5 . C5 . | G#5 . F5 . C#5 . B4 ." } },
  tower3: { bpm: 136, style: "clock", eighths: 7, key: 62, scale: MIN, leads: ["clarinet", "vibes", "piano"], chords: { a: "Dm6 A7 Dm6 A7", b: "Gm6 Dm6 A7 Dm6", c: "Bb7 A7 Bb7 A7" }, tune: {
    a: "D5 . A4 . F4 . A4 | C#5 . A4 . G4 . E4 | D5 . F5 . A5 . F5 | E5 . C#5 . G4 . A4",
    b: "Bb4 . D5 . G5 . E5 | F5 . D5 . A4 . F4 | E5 . G5 . C#5 . E5 | D5 . A4 . D4 . .",
    c: "F5 - - . D5 . Bb4 | E5 - - . C#5 . A4 | Ab5 . F5 . D5 . F5 | G5 . E5 . C#5 . Bb4" } },
  timber3: { bpm: 148, style: "charleston", add: "fiddle", key: 60, scale: MAJ, leads: ["piano", "trumpet", "clarinet"], chords: { a: "C6 F6 C6 G7", b: "C6/C7 F6/F#o C6/G7 C6", c: "A7 D7 G7 C6" }, tune: {
    a: "G4 . C5 E5 . G5 E5 . | A5 . F5 C5 . A4 . . | E5 . G5 E5 . C5 G4 . | B4 . D5 F5 . D5 B4 .",
    b: "E5 . G5 . Bb5 . G5 . | A5 . F5 . Eb5 . C5 . | G4 . C5 . D5 . F5 . | E5 . C5 . C5 - . .",
    c: "C#5 . E5 . G5 . A5 . | F#5 . A5 . C6 . A5 . | B5 . G5 . F5 . D5 . | E5 . G5 . C5 - . ." } },
  shop2: { bpm: 104, style: "soft", key: 65, scale: MAJ, leads: ["piano", "vibes"], chords: { a: "F6 D7 Gm6 C7", b: "F6/F7 Bb6/Bbm6 F6/C7 F6", c: "Am6 D7 G7 C7" }, tune: {
    a: "A4 . . C5 D5 . C5 . | F#4 . . A4 C5 - . . | Bb4 . . D5 E5 . D5 . | Bb4 . G4 . E4 - . .",
    b: "C5 . F5 . Eb5 . C5 . | D5 . F5 . Db5 . Bb4 . | A4 . C5 . G4 . E4 . | F4 - - . . . . .",
    c: "E5 . C5 . A4 - . . | F#5 . D5 . C5 - . . | D5 . B4 . F4 - . . | E4 . G4 . Bb4 . C5 ." } },
  shop3: { bpm: 92, style: "beach", key: 67, scale: MAJ, leads: ["vibes", "clarinet"], chords: { a: "G6 Am6 D7 G6", b: "C6 G6 A7 D7", c: "E7 Am6 D7 G6" }, tune: {
    a: "D5 . B4 . G4 . B4 D5 | E5 . C5 . A4 - . . | C5 . A4 . F#4 . A4 C5 | B4 . D5 . G5 - . .",
    b: "E5 . G5 . C5 . E5 . | D5 . B4 . G4 - . . | C#5 . E5 . G5 . E5 . | F#5 . E5 . D5 . C5 .",
    c: "B4 . G#4 . E5 . D5 . | C5 . E5 . A5 - . . | F#5 . D5 . A4 . C5 . | B4 - . D5 G4 - . ." } },
  boss9b: { bpm: 198, style: "hot", key: 64, scale: MIN, leads: ["clarinet", "trumpet", "vibes"], chords: { a: "Em Em Am6 B7", b: "Am6 Em B7 Em", c: "C7 B7 C7 B7" }, tune: {
    a: "E5 . B4 . G5 . E5 . | F#5 G5 . E5 B4 . G4 . | A4 . C5 . F#5 . E5 C5 | D#5 . B4 . A5 . F#5 .",
    b: "C6 . A5 . E5 . A5 C6 | B5 . G5 . E5 . G5 . | A5 . F#5 . D#5 . F#5 . | E5 . . B4 E5 . . .",
    c: "G5 - - . Bb5 . G5 E5 | F#5 - - . A5 . F#5 D#5 | C6 - . Bb5 G5 . E5 . | B5 . A5 . F#5 . D#5 ." } },
  // Slow 1940s ballads: plucked guitar, brushes and humming voices, like a radio left on in an empty station.
  shop4: { bpm: 72, style: "ballad", key: 65, scale: MAJ, leads: ["muted", "clarinet"], chords: { a: "F6 F#o Gm6 C7", b: "F6/F7 Bb6/Bbm6 F6/C7 F6", c: "D7 G7 C7 C7" }, tune: {
    a: "A4 - - C5 F5 - E5 D5 | C5 - - A4 D#5 - - . | D5 - - E5 G5 - F5 D5 | E5 - - . Bb4 - . .",
    b: "C5 - - D5 Eb5 - C5 . | D5 - F5 - Db5 - - Bb4 | A4 - C5 - G4 - Bb4 . | F4 - - - - . . .",
    c: "F#4 - A4 - C5 - D5 - | B4 - D5 - F5 - - . | E5 - - D5 C5 - Bb4 - | G4 - A4 Bb4 C5 - . ." } },
  title3: { bpm: 78, style: "ballad", key: 63, scale: MAJ, leads: ["clarinet", "muted"], chords: { a: "Eb6 Cm6 Fm6 Bb7", b: "Ab6/Abm6 Eb6/C7 F7/Bb7 Eb6", c: "G7 C7 F7 Bb7" }, tune: {
    a: "Bb4 - - C5 Eb5 - - . | G5 - F5 Eb5 C5 - - . | Ab4 - - C5 F5 - Eb5 - | D5 - - F5 Bb4 - . .",
    b: "C5 - Eb5 - B4 - - Eb5 | G5 - - Eb5 E5 - D5 C5 | A4 - C5 - D5 - Ab4 - | Eb5 - - - - . . .",
    c: "B4 - D5 - G5 - F5 - | E5 - - D5 C5 - Bb4 . | A4 - C5 - Eb5 - F5 - | D5 - - C5 Bb4 - . ." } },
  lost: { bpm: 66, style: "ballad", key: 69, scale: MIN, leads: ["muted", "clarinet"], chords: { a: "Am6 Dm6 E7 Am6", b: "Dm6 Am6 B7 E7", c: "F7 E7 Am6 E7" }, tune: {
    a: "E5 - - C5 A4 - - . | F5 - - D5 A4 - B4 - | G#4 - B4 - D5 - - . | C5 - - B4 A4 - . .",
    b: "D5 - F5 - A5 - - F5 | E5 - - C5 A4 - - . | D#5 - F#5 - A5 - F#5 - | E5 - D5 - B4 - G#4 -",
    c: "A4 - C5 - Eb5 - - D5 | D5 - B4 - G#4 - - . | C5 - E5 - F#5 - E5 - | D5 - - B4 E5 - . ." } },
};
for (const [id, { minor, ...T }] of Object.entries(MORE)) TUNES[id] = { ...T, scale: minor ? MIN : MAJ };
export const FORM = "ababccab";   // 32 bars, then round again with another player out front
const FORMS = [FORM, "abccabab", "ccababab"];
// The tunes that take turns. Area names have two ordinary orders to a run ("yard1", "yard2"), which never play the same tune.
export const SETS = Object.fromEntries(["title", "shop", "boss9", "dock", "yard", "harbour", "forge", "pass", "quarry", "tunnel", "tower", "timber", "boss0", "boss1", "boss2", "boss3", "boss4", "boss5", "boss6", "boss7", "boss8"].map(k => [k, Object.keys(TUNES).filter(i => new RegExp(`^${k}[1-9bc]?$`).test(i))]));
const mixed = (...a) => { let h = 2166136261; for (const c of a.join("|")) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return (h ^ h >>> 16) >>> 0; };
// What the band plays: the tune and the way it is played. The same salt and turn always give the same answer, so a run that is carried on sounds the same.
// The map before a run is turn -1. up: steps higher or lower. fast: the tempo. lead: who starts. form: the order of the parts. salt: the solos. Without a salt the tune is played as written.
export function pickTune(id, salt, turn = 0) {
  if (salt === undefined || salt === null) return { song: id };
  const two = /^([a-z]+)([12])$/.exec(id), base = two && SETS[two[1]] ? two[1] : id, set = SETS[base]; let song = id;
  if (set) { const off = mixed(salt, base) % set.length; song = set[(off + (two ? +two[2] - 1 : turn + set.length)) % set.length]; }
  const n = mixed(salt, song, turn); return { song, up: n % 5 - 2, fast: 0.96 + (n >>> 4) % 9 / 100, lead: (n >>> 8) % 3, form: (n >>> 11) % 3, band: mixed(salt, "band", turn) % BANDS.length, salt: n };
}
// Who plays. The same sheet music sounds like another band: as written, a street cafe, a theatre with an organ, and a toy shop.
export const BANDS = [{}, { clarinet: "accord", trumpet: "violin", piano: "pluck", vibes: "flute", keys: "strum" }, { clarinet: "flute", trumpet: "sax", piano: "organ", vibes: "celesta", keys: "organ2" }, { clarinet: "whistler", trumpet: "muted", piano: "marimba", vibes: "musicbox", keys: "pizz" }];
const DRUMS = ["kick", "snare", "ride", "hat", "crash", "tom", "drum"];
// Now and then the drums and the chords drop out for four bars, and the lead is left with the bass.
export const thinAt = (id, n, how) => how.salt !== undefined && !id.startsWith("boss") && n >= 16 && n % 8 < 4 && (Math.floor(n / 8) + how.form) % 5 === 3;
export const bars = s => s.split("|").map(b => b.trim().split(/\s+/));
export const chordsOf = (T, part, bar) => { const c = T.chords[part].split(" ")[bar].split("/").map(chord); return [c[0], c[1] || c[0]]; };
const near = (p, low) => low + ((p - low) % 12 + 12) % 12;   // the first note of that name at or above low
export const swingOf = T => T.style === "beach" || T.style === "jungle" || ["clock", "march", "tango", "rumba", "waltz"].includes(T.style) ? 0.5 : T.style === "boogie" || T.style === "gypsy" ? 0.64 : T.bpm > 180 ? 0.57 : 0.63;

// From the second time round, the band leaves the written tune for eight bars and a player makes one up over the same chords.
export const soloAt = (n, how) => how.salt !== undefined && n >= 32 && n % 32 < 8;
const RIFFS = ["x.xxx.x.", "x..xx.xx", "xxx.x-..", ".xx.x.xx", "x-.xx.x.", "x.x.xxx.", "xx.xx-..", "x..xx-.x"];
// Notes on the beat belong to the chord, the ones between are its neighbours, and the line moves in small steps.
export function solo(T, part, seed) {
  let s = mixed(seed, part), m = 72 + s % 5; const rnd = k => { s = mixed(s, k); return s % 1000 / 1000; }, size = T.eighths || 8, riffs = [Math.floor(rnd(1) * 8), Math.floor(rnd(2) * 8)];
  return [0, 1, 2, 3].map(bar => { const cs = chordsOf(T, part, bar), riff = bar === 3 ? "x.x.x-.." : RIFFS[riffs[bar % 2]]; let up = rnd(3) < 0.5 ? 1 : -1;
    return [...riff.slice(0, size)].map((c, k) => { if (c !== "x") return c; const h = cs[k < 4 ? 0 : 1], ok = k % 2 ? [...h.tones, 2, 9].filter(d => !(d === 9 && h.tones.includes(10))) : h.tones; if (m > 81) up = -1; if (m < 66) up = 1; else if (rnd(k) < 0.28) up = -up;
      let q = m + up; for (let i = 0; i < 12 && !ok.includes(((q - h.root) % 12 + 12) % 12); i++) q += up; if (rnd(k + 9) < 0.2) for (q += up; !ok.includes(((q - h.root) % 12 + 12) % 12);) q += up; return m = Math.max(62, Math.min(86, q)) === q ? q : near(h.root, 67); }); });
}

// One bar as a list of [when in beats, instrument, note, length in beats, loudness]. hot: 0 calm to 3 wild.
export function playBar(id, n, hot = 0, how = {}) {
  const partAt = n => FORMS[how.salt === undefined ? 0 : (Math.floor(n / 32) + how.form) % 3][Math.floor(n / 4) % 8];
  const T = TUNES[id], part = partAt(n), round = Math.floor(n / 32), bar = n % 4, [c1, c2] = chordsOf(T, part, bar), ev = [], sw = swingOf(T);
  const at = k => Math.floor(k / 2) + (k % 2 ? sw : 0), size = T.eighths || 8, cast = BANDS[how.band || 0], add = (k, i, note, len, v) => { if (k < size) ev.push([at(k), cast[i] || i, note, len, v]); };
  const nextRoot = near(chordsOf(T, partAt(n + 1), (n + 1) % 4)[0].root, 36), of = k => k < 4 ? c1 : c2, low = c => near(c.root, 36), fifth = c => { const f = low(c) + c.tones[2]; return f > 45 ? f - 12 : f; };
  const comp = (k, len, v, inst = "keys") => { const c = of(k); for (const q of c.tones.slice(-3)) add(k, inst, near(c.root + q, 53), len, v); };
  const st = T.style, last = bar === 3, boss = id.startsWith("boss");
  // melody: the lead changes every phrase pair and every time round
  const lead = T.leads[(Math.floor((n % 32) / 8) + round + (how.lead || 0)) % T.leads.length], line = soloAt(n, how) ? solo(T, part, how.salt + Math.floor(n / 4))[bar] : bars(T.tune[part])[bar];
  line.forEach((q, k) => { if (q === "." || q === "-") return; let h = 1; while (line[k + h] === "-") h++; const m = typeof q === "number" ? q : pitch(q); add(k, lead, m, h / 2 + (h > 1 ? 0.2 : 0.1), k % 4 === 0 ? 1 : 0.82); if (boss && hot >= 1 && k % 2 === 0) add(k, "brass", m - 12, h / 2, 0.6); });
  // rhythm section
  const walk = () => { [low(c1), low(c1) + c1.tones[1], c1 === c2 ? fifth(c1) : low(c2), nextRoot + (n % 2 ? 1 : -1)].forEach((m, i) => add(i * 2, "bass", m, 0.9, i % 2 ? 0.85 : 1)); };
  if (st === "stride") { add(0, "tuba", low(c1), 0.8, 1); add(4, "tuba", c1 === c2 ? fifth(c1) : low(c2), 0.8, 0.9); comp(2, 0.35, 0.8); comp(6, 0.35, 0.8); for (const k of [2, 6]) add(k, "brush", 0, 0.2, 0.8); if (hot >= 1) for (const k of [1, 3, 5, 7]) add(k, "hat", 0, 0.1, 0.5); if (last) { add(6, "block", 84, 0.1, 0.8); add(7, "block", 79, 0.1, 0.8); } }
  if (st === "swing" || st === "soft") { walk(); for (const k of [0, 2, 3, 4, 6, 7]) add(k, "ride", 0, 0.3, (k % 4 === 2 ? 1 : 0.7) * (st === "soft" ? 0.5 : 1)); for (const k of bar % 2 ? [1, 4] : [3, 6]) comp(k, 0.4, st === "soft" ? 0.5 : 0.7); for (const k of [2, 6]) add(k, "brush", 0, 0.2, 0.6); if (hot >= 2) add(3, "snare", 0, 0.2, 0.5); }
  if (st === "sneak") { [[0, low(c1), 1], [3, fifth(c1), 0.7], [4, low(c2), 0.9], [6, fifth(c2), 0.8]].forEach(([k, m, v]) => add(k, "bass", m, 0.5, v)); comp(2, 0.2, 0.55); if (bar % 2) comp(7, 0.2, 0.55); for (const k of [2, 6]) add(k, "block", 76 - (k === 6 ? 5 : 0), 0.1, 0.55); for (const k of [0, 2, 4, 6]) add(k, "hat", 0, 0.08, 0.45); if (hot >= 1) add(6, "brush", 0, 0.3, 0.8); }
  if (st === "charleston") { add(0, "tuba", low(c1), 0.7, 1); add(4, "tuba", c1 === c2 ? fifth(c1) : low(c2), 0.7, 0.9); comp(0, 0.35, 0.9); comp(3, 0.7, 0.9); for (const k of [2, 6]) add(k, "snare", 0, 0.2, 0.5); for (const k of [0, 2, 3, 4, 6, 7]) add(k, "hat", 0, 0.1, 0.6); if (last) add(7, "crash", 0, 1, 0.4); }
  if (st === "beach") { [[0, low(c1)], [3, fifth(c1)], [4, low(c2)], [7, fifth(c2)]].forEach(([k, m]) => add(k, "bass", m, 0.6, 0.95)); for (const k of [1, 2, 5, 6]) comp(k, 0.25, 0.55); for (const k of bar % 2 ? [2, 4] : [0, 3, 6]) add(k, "block", 82, 0.1, 0.6); for (let k = 0; k < 8; k++) add(k, "hat", 0, 0.06, k % 2 ? 0.55 : 0.3); }
  if (st === "hot") { walk(); for (const k of [0, 2, 4, 6]) add(k, "kick", 0, 0.2, 0.75); for (const k of [0, 2, 3, 4, 6, 7]) add(k, "ride", 0, 0.25, 0.9); for (const k of [2, 6]) add(k, "snare", 0, 0.2, 0.75); for (const k of bar % 2 ? [3, 7] : [1, 4]) comp(k, 0.3, 0.8, "brass"); if (last) for (const k of [4, 5, 7]) add(k, "snare", 0, 0.15, 0.7); if (n % 8 === 0) add(0, "crash", 0, 2, 0.7); }
  if (st === "jungle") { [1, 0.35, 0.45, 0.9, 0.35, 0.45, 0.9, 0.4].forEach((v, k) => add(k, "tom", k % 3 ? 43 : 38, 0.3, v)); [[0, low(c1)], [3, low(c1)], [6, fifth(c1)]].forEach(([k, m]) => add(k, "bass", m, 0.7, 1)); if (bar % 2) { comp(3, 0.25, 0.9, "brass"); comp(6, 0.25, 0.9, "brass"); } for (const k of [2, 6]) add(k, "hat", 0, 0.1, 0.8); if (last) for (const k of [6, 7]) add(k, "snare", 0, 0.2, 0.7); if (n % 8 === 0) add(0, "crash", 0, 2, 0.6); }
  if (st === "ballad") { [0, 2, 4, 6].forEach(k => { const c = of(k); add(k, "guitar", k % 4 ? near(c.root + c.tones[1], 52) : low(c) + 12, 0.8, 0.9); add(k + 1, "guitar", near(c.root + c.tones[k % 4 ? 2 : 1], 57), 0.5, 0.55); }); add(0, "bass", low(c1), 1.6, 0.75); add(4, "bass", c1 === c2 ? fifth(c1) : low(c2), 1.6, 0.65); comp(0, c1 === c2 ? 3.8 : 1.9, 0.8, "ooh"); if (c1 !== c2) comp(4, 1.9, 0.8, "ooh"); for (const k of [2, 6]) add(k, "brush", 0, 0.2, 0.45); }
  // The forge beats iron: big drums, and an anvil on the off beats.
  if (st === "forge") { [1, 0, 0, 0.8, 0.95, 0, 0.7, bar % 2 ? 0.6 : 0].forEach((v, k) => v && add(k, "drum", 0, 0.4, v)); for (const k of [2, 6]) add(k, "anvil", 0, 0.3, k === 6 ? 1 : 0.75); [[0, low(c1)], [3, low(c1)], [4, low(c2)], [6, fifth(c2)]].forEach(([k, m]) => add(k, "bass", m, 0.6, 1)); for (const k of bar % 2 ? [3, 6] : [3]) comp(k, 0.35, boss ? 0.9 : 0.6, "brass"); if (boss) { for (const k of [0, 2, 4, 6]) add(k, "kick", 0, 0.2, 0.7); for (const k of [2, 6]) add(k, "snare", 0, 0.2, 0.7); if (n % 8 === 0) add(0, "crash", 0, 2, 0.7); } else for (const k of [1, 3, 5, 7]) add(k, "hat", 0, 0.08, 0.4); if (last) for (const k of [5, 6, 7]) add(k, "drum", 0, 0.3, 0.6); }
  // The quarry: a work song, with a stamp on the beat and picks on stone between.
  if (st === "work") { for (const k of [0, 4]) add(k, "drum", 0, 0.35, boss ? 0.95 : 0.7); for (const k of [2, 6]) { add(k, "pick", 0, 0.12, k === 6 ? 0.9 : 0.6); add(k, "clap", 0, 0.15, boss ? 0.7 : 0.45); } [[0, low(c1)], [3, fifth(c1)], [4, low(c2)], [7, nextRoot]].forEach(([k, m]) => add(k, "bass", m, 0.7, 1)); for (const k of bar % 2 ? [3, 6] : [3]) comp(k, 0.35, 0.6, boss ? "brass" : "keys"); if (boss) { for (const k of [0, 2, 4, 6]) add(k, "kick", 0, 0.2, 0.7); for (const k of [2, 6]) add(k, "snare", 0, 0.2, 0.75); if (last) for (const k of [4, 5, 7]) add(k, "snare", 0, 0.15, 0.7); if (n % 8 === 0) add(0, "crash", 0, 2, 0.7); } }
  // The Midnight Express: wheels over rail joints, faster and faster.
  if (st === "express") { walk(); [1, 0.4, 0.55, 0.4, 0.9, 0.4, 0.6, 0.45].forEach((v, k) => add(k, "snare", 0, 0.1, v * 0.7)); for (const k of [0, 4]) add(k, "kick", 0, 0.2, 0.9); for (const k of [3, 7]) comp(k, 0.25, 0.8, "brass"); for (const k of [2, 6]) add(k, "hat", 0, 0.1, 0.7); if (n % 8 === 0) add(0, "crash", 0, 2, 0.6); }
  // The tower: a clock that never misses, while the band runs in sevens on top of it.
  if (st === "clock") { for (let k = 0; k < 7; k++) add(k, k % 2 ? "tock" : "tick", 0, 0.05, k === 0 ? 1 : 0.7); [[0, low(c1)], [2, fifth(c1)], [4, low(c2)], [6, nextRoot - 1]].forEach(([k, m]) => add(k, "bass", m, 0.6, 1)); for (const k of bar % 2 ? [1, 4] : [4]) comp(k, 0.4, boss ? 0.8 : 0.6, boss ? "brass" : "keys"); if (!boss) { add(3, "brush", 0, 0.2, 0.6); add(6, "brush", 0, 0.2, 0.7); if (n % 8 === 0) add(0, "bell", 60, 2, 0.45); } else { for (const k of [0, 2, 4]) add(k, "kick", 0, 0.2, 0.8); for (const k of [3, 6]) add(k, "snare", 0, 0.2, 0.5); if (last) for (const k of [4, 5, 6]) add(k, "snare", 0, 0.15, 0.7); } if (boss && n % 8 === 0) { add(0, "bell", 48, 3, 1); add(0, "crash", 0, 2, 0.5); } }
  // 3.3: a march, a tango, a rumba, a boogie, a waltz in threes, and gypsy swing.
  const fight = (...k) => { if (!boss) return; for (const q of [0, 2, 4, 6]) add(q, "kick", 0, 0.2, 0.75); for (const q of k) add(q, "snare", 0, 0.2, 0.7); if (n % 8 === 0) add(0, "crash", 0, 2, 0.7); };
  if (st === "march") { add(0, "tuba", low(c1), 0.7, 1); add(4, "tuba", c1 === c2 ? fifth(c1) : low(c2), 0.7, 0.9); comp(2, 0.3, 0.7); comp(6, 0.3, 0.7); [0.8, 0, 0.5, 0.35, 0.8, 0, 0.5, 0.5].forEach((v, k) => v && add(k, "snare", 0, 0.1, v * 0.6)); if (last) for (const k of [5, 6, 7]) add(k, "snare", 0, 0.1, 0.6); if (n % 8 === 0) add(0, "crash", 0, 1.5, 0.35); }
  if (st === "tango") { for (const [k, m, v] of [[0, low(c1), 1], [3, low(c1), 0.7], [4, c1 === c2 ? fifth(c1) : low(c2), 1], [6, fifth(c2), 0.85]]) add(k, "bass", m, 0.5, v); for (const k of [0, 2, 4, 6]) comp(k, 0.22, k ? 0.6 : 0.85); add(3, "brush", 0, 0.15, 0.7); if (last) for (const k of [6, 7]) add(k, "snare", 0, 0.1, 0.5); fight(3, 4, 6); }
  if (st === "rumba") { [[0, low(c1)], [3, fifth(c1)], [6, low(c2)]].forEach(([k, m]) => add(k, "bass", m, 0.8, 1)); for (const k of bar % 2 ? [2, 4] : [0, 3, 6]) add(k, "block", 79, 0.1, 0.7); for (const k of [1, 2, 5, 7]) comp(k, 0.3, 0.5); for (let k = 0; k < 8; k++) add(k, "hat", 0, 0.05, k % 4 === 2 ? 0.6 : 0.3); add(7, "tom", 43, 0.25, 0.45); fight(3, 6); }
  if (st === "boogie") { [0, 4, 7, 9, 10, 9, 7, 4].forEach((d, k) => add(k, "bass", low(of(k)) + (d === 4 ? of(k).tones[1] : d), 0.42, k % 2 ? 0.7 : 1)); for (const k of bar % 2 ? [1, 4, 6] : [3, 6]) comp(k, 0.25, 0.65); for (const k of [2, 6]) { add(k, "snare", 0, 0.15, 0.45); add(k, "clap", 0, 0.1, 0.35); } for (const k of [0, 2, 3, 4, 6, 7]) add(k, "ride", 0, 0.2, 0.55); }
  if (st === "waltz") { add(0, "bass", bar % 2 ? fifth(c1) : low(c1), 0.9, 1); for (const k of [2, 4]) { comp(k, 0.35, 0.6); add(k, "brush", 0, 0.2, 0.55); } add(5, "hat", 0, 0.08, 0.35); if (boss) { for (const k of [0, 3]) add(k, "kick", 0, 0.2, 0.8); for (const k of [2, 4, 5]) add(k, "snare", 0, 0.15, 0.55); if (n % 8 === 0) add(0, "crash", 0, 2, 0.6); } }
  if (st === "gypsy") { add(0, "bass", low(c1), 0.5, 1); add(4, "bass", c1 === c2 ? fifth(c1) : low(c2), 0.5, 0.95); for (const k of [0, 2, 4, 6]) { comp(k, k % 4 ? 0.14 : 0.3, k % 4 ? 0.85 : 0.5); add(k, "brush", 0, 0.1, k % 4 ? 0.6 : 0.3); } if (bar % 2) comp(7, 0.12, 0.45); fight(2, 6); }
  // The player each area brings along.
  const arp = (k, c, low, i) => near(c.root + c.tones[i % Math.min(3, c.tones.length)], low);
  if (T.add === "brass") { comp(bar % 2 ? 3 : 4, 0.8, 0.55, "brass"); if (last) comp(6, 0.4, 0.7, "brass"); }
  if (T.add === "banjo") for (let k = 0; k < 8; k++) add(k, "banjo", arp(k, of(k), 60, [0, 2, 1, 2][k % 4]), 0.3, k % 4 === 0 ? 0.8 : boss ? 0.4 : 0.55);
  if (T.add === "squeeze") for (const k of boss ? [2, 6] : [0, 4]) comp(k, boss ? 0.45 : 1.6, 0.8, "squeeze");
  if (T.add === "bells") for (const k of boss ? [0, 4] : [0, 2, 4, 6]) add(k, "bell", arp(k, of(k), 76, bar % 2 ? 2 - (k >> 1) % 3 : (k >> 1) % 3), 1, k ? 0.5 : 0.75);
  if (T.add === "harp") for (const k of boss ? [2, 6] : bar % 2 ? [0, 5] : [2]) comp(k, boss ? 0.4 : 0.9, 0.7, "harp");
  if (T.add === "saw") { const c = of(0), q = c.tones[(bar + round) % 3]; add(0, "saw", near(c.root + q, 72), boss ? 1.6 : 3, 0.7); if (!boss || bar % 2) add(4, "saw", near(of(4).root + of(4).tones[(bar + 1) % 3], 72), 1.6, 0.6); }
  if (T.add === "fiddle") for (const k of boss ? [1, 3, 5, 7] : bar % 2 ? [2, 3, 6] : [2, 6, 7]) { const c = of(k); add(k, "fiddle", near(c.root + c.tones[1], 67), 0.3, boss ? 0.6 : 0.8); add(k, "fiddle", near(c.root + c.tones[2], 67), 0.3, boss ? 0.5 : 0.65); }
  // Second form: twice the drums.
  if (boss && hot >= 3) { for (let k = 1; k < (T.eighths || 8); k += 2) add(k, "kick", 0, 0.15, 0.55); for (const k of [1, 5]) add(k, "snare", 0, 0.12, 0.35); for (const k of [3, 6]) add(k, "tom", k === 3 ? 45 : 41, 0.25, 0.6); }
  if (hot >= 3 && !boss) for (const k of [0, 4]) comp(k, 0.4, 0.6, "brass");
  return (thinAt(id, n, how) ? ev.filter(e => !DRUMS.includes(e[1]) && e[1] !== (cast.keys || "keys") && e[1] !== "tuba") : ev).sort((a, b) => a[0] - b[0]);
}
