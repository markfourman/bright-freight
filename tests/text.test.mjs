import test from "node:test";
import assert from "node:assert/strict";
import { LANGS } from "../src/text.js";
import { GLASS_IDS, PERMIT_IDS, BOSSES, AREA_IDS } from "../src/rules.js";
const en = LANGS.en, slots = s => (s.match(/\{[a-d]\}/g) || []).sort().join();
for (const [l, words] of Object.entries(LANGS)) test("language file: " + l, () => {
  assert.deepEqual(Object.keys(words).sort(), Object.keys(en).sort());
  for (const k in en) { assert.equal(slots(words[k]), slots(en[k]), k); assert.ok(words[k].length <= Math.max(en[k].length * 1.6, en[k].length + 14), `${l} ${k} is much longer than English`); }
  for (const id of [...GLASS_IDS, ...PERMIT_IDS, ...BOSSES, "any"]) assert.ok(words[id] && words[id + "_d"], id);
  for (const id of BOSSES) for (const q of ["_n", "_t", "_a", "_w", "_m", "_m2"]) assert.ok(words[id + q], id + q);
  for (const a of AREA_IDS) assert.ok(words[a + "_l"], a);
  for (const id of [...GLASS_IDS, ...PERMIT_IDS, "scrap"]) assert.ok(words[id + "_s"], id + " needs words for its shop card");
});
