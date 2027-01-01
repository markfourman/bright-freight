import { readFileSync } from "node:fs"; import test from "node:test"; import assert from "node:assert/strict"; import { MORE } from "../src/tunes33.js"; import { TUNES, FORM, bars, chordsOf, pitch, playBar, pickTune, solo, soloAt, SETS } from "../src/music.js";
for (const [id, T] of Object.entries(TUNES)) test("sheet music: " + id, () => {
  let on = 0, fit = 0; for (const part of "abc") { const b = bars(T.tune[part]); assert.equal(b.length, 4); assert.equal(T.chords[part].split(" ").length, 4); b.forEach((line, n) => { assert.equal(line.length, T.eighths || 8, `${part}${n + 1}`); line.forEach((q, k) => { if (q === "." || q === "-") return; const m = pitch(q); assert.ok(m >= 60 && m <= 88, q); if (k % 4) return; on++; const c = chordsOf(T, part, n)[k < 4 ? 0 : 1], d = ((m - c.root) % 12 + 12) % 12; if (c.tones.includes(d) || d === 2 || d === 9) fit++; else assert.fail(`${id} ${part}${n + 1} beat ${k / 2 + 1}: ${q} clashes with the chord`); }); }); }
  assert.ok(on > 12 && fit === on);
  for (let n = 0; n < FORM.length * 4 * 2; n++) for (const hot of [0, 3]) for (const [t, , note, len, v] of playBar(id, n, hot)) assert.ok(t >= 0 && t < (T.eighths || 8) / 2 && note >= 0 && note < 100 && len > 0 && v > 0 && v <= 1);
});
test("every pair of tunes is different, and boss tunes are the fastest", () => { const k = Object.keys(TUNES); assert.equal(new Set(k.map(i => TUNES[i].tune.a)).size, k.length); const slow = Math.max(...k.filter(i => !i.startsWith("boss")).map(i => TUNES[i].bpm)); for (const i of k.filter(i => i.startsWith("boss"))) assert.ok(TUNES[i].bpm > slow); });
test("each area has its own player, and a boss's second form has twice the drums", () => {
  const who = id => new Set(Array.from({ length: 8 }, (_, n) => playBar(id, n, 0)).flat().map(e => e[1])), own = { dock: "brass", yard: "banjo", harbour: "squeeze", forge: "anvil", pass: "bell", tower: "tick", quarry: "harp", tunnel: "saw" }, boss = ["brass", "banjo", "squeeze", "anvil", "bell", "tick", "harp", "saw"];
  for (const [a, i] of Object.entries(own)) for (const k of [1, 2, 3]) { assert.ok(who(a + k).has(i)); for (const [b, j] of Object.entries(own)) if (j !== "brass" && !(j === "bell" && a === "tower")) assert.equal(who(a + k).has(j), a === b, a + k + " " + j); }; boss.forEach((i, k) => assert.ok(who("boss" + k).has(i)));
  const drums = (id, hot) => Array.from({ length: 8 }, (_, n) => playBar(id, n, hot)).flat().filter(e => ["kick", "snare", "tom", "drum"].includes(e[1])).length; for (let k = 0; k < 8; k++) assert.ok(drums("boss" + k, 3) >= drums("boss" + k, 0) * 1.5, "boss" + k + " " + drums("boss" + k, 0) + " " + drums("boss" + k, 3));
});
const AREAS = ["dock", "yard", "harbour", "forge", "pass", "quarry", "tunnel", "tower", "timber"];
test("every run mixes its own tunes, and a run carried on sounds the same", () => {
  assert.deepEqual(pickTune("dock1"), { song: "dock1" }, "as written without a salt"); for (const k in SETS) assert.ok(SETS[k].length >= 2 && SETS[k].every(i => TUNES[i]), k); assert.equal(SETS.shop.length, 4);
  const heard = new Set(), ways = new Set(); for (let r = 0; r < 90; r++) { for (const a of AREAS) { const x = pickTune(a + 1, "run" + r, 0); assert.deepEqual(x, pickTune(a + 1, "run" + r, 0)); heard.add(x.song); if (a === "dock") ways.add(JSON.stringify(x)); } assert.deepEqual(pickTune("shop", "run" + r, 0), pickTune("shop", "run" + r, 0)); }
  for (const id of ["shop", "title", "boss9", "boss0", "boss3b", "special", "endless", "yard1"]) for (let o = -1; o < 16; o++) for (let r = 0; r < 20; r++) assert.ok(TUNES[pickTune(id, "run" + r, o).song], `${id} on order ${o}`);   // a run starts on the map, at order -1
  assert.equal(heard.size, 27, "every tune gets its turn"); assert.ok(ways.size > 50, "even the same tune is played another way");
});
test("the original soundtrack plays everywhere, and the eleven guests only where they belong", () => {
  const guests = Object.keys(MORE); assert.deepEqual(guests.slice().sort(), ["special", "endless", ...Array.from({ length: 9 }, (_, i) => `boss${i}b`)].sort()); for (const k in SETS) for (const g of guests) assert.ok(!SETS[k].includes(g), g + " in " + k);
  const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8"); assert.ok(main.includes('s.level >= 3 && !s.easy ? "b" : ""')); for (const w of ["accord", "violin", "organ", "sax", "celesta", "marimba"]) assert.ok(!readFileSync(new URL("../src/sound.js", import.meta.url), "utf8").includes(`case "${w}"`), w);
});
test("solos stay in tune, start on the second round, and differ from run to run", () => {
  for (const [id, T] of Object.entries(TUNES)) { const seen = new Set(); for (let r = 0; r < 12; r++) { const how = pickTune(id, "run" + r, 0), song = how.song, S = TUNES[song]; for (const part of "abc") solo(S, part, how.salt).forEach((line, n) => { assert.equal(line.length, S.eighths || 8); line.forEach((m, k) => { if (typeof m !== "number") return; assert.ok(m >= 62 && m <= 86, song + " " + m); const c = chordsOf(S, part, n)[k < 4 ? 0 : 1], d = ((m - c.root) % 12 + 12) % 12; if (k % 2 === 0) assert.ok(c.tones.includes(d), `${song} ${part}${n + 1}: ${m}`); }); }); seen.add(JSON.stringify(solo(S, "a", how.salt)));
      let solos = 0; for (let n = 0; n < 128; n++) { solos += soloAt(n, how); if (n < 32) assert.ok(!soloAt(n, how)); for (const [t, , note, len, v] of playBar(song, n, n % 4, how)) assert.ok(t >= 0 && t < (S.eighths || 8) / 2 && note >= 0 && note < 100 && len > 0 && v > 0 && v <= 1); } assert.equal(solos, 24); } assert.ok(seen.size > 9, id); }
});

test("the band has a player for every part it is given", () => {
  const code = readFileSync(new URL("../src/sound.js", import.meta.url), "utf8"), used = new Set(); for (const id of Object.keys(TUNES)) for (let lead = 0; lead < 3; lead++) for (let n = 0; n < 48; n++) for (const e of playBar(id, n, n % 4, { lead, form: 1, salt: 7 + lead })) used.add(e[1]); for (const i of used) assert.ok(code.includes(`case "${i}":`), i);
});
