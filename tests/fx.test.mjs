import test from "node:test"; import assert from "node:assert/strict"; import { Fx } from "../src/fx.js";
const flashes = o => { const f = new Fx(); Object.assign(f, o); let n = 0, last = f.lastFlash; const times = []; for (let i = 0; i < 600; i++) { f.burst(100, 100, "r", 90, "ball"); f.step(1 / 60); if (f.lastFlash !== last) { last = f.lastFlash; n++; times.push(f.lastFlash); } } return times; };
test("never more than three big flashes in any second, even with constant bursts", () => { const t = flashes({}); assert.ok(t.length > 5); for (const a of t) assert.ok(t.filter(b => b >= a && b < a + 1).length <= 3); });
test("less flashing turns big flashes off", () => assert.equal(flashes({ calm: true }).length, 0));
test("sparks stay under the limit for the chosen quality", () => { const f = new Fx(); f.max = 450; for (let i = 0; i < 40; i++) f.burst(0, 0, "g", 120, "ring"); assert.ok(f.p.length <= 450); });
