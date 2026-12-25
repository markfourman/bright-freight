// Auto-player. Used to tune the targets and to point out a good square in the first-order lesson.
import { SIZE, BACK_LANES, GLASS, GLASS_IDS, PERMITS, PERMIT_MAX, SCRAP_COST, rerollCost, simulate, act, targetOf, newRun, canPlace, canTurn, canPick, costOf, canUse, dockAt, nextAreas, isLastShot, rng, bossOf } from "./rules.js";

// Every single thing the player could do next, with the score the shot would then be worth.
function options(s, rand, keep) {
  const out = [], { cells } = s.board, tried = new Set();
  const test = move => { if (keep < 1 && rand() > keep) return; out.push({ move, score: simulate(s).score }); };
  s.hand.forEach((h, k) => {
    if (tried.has(h) || !canPick(s, k)) return; tried.add(h); const cost = costOf(s, h);
    const kinds = h === "any" ? GLASS_IDS.filter(g => !(g === "mirror" && s.plan?.nomirror)) : [h];
    s.hand.splice(k, 1); s.placed += cost;
    for (const g of kinds) for (let i = 0; i < SIZE * SIZE; i++) {
      if (!canPlace(s, i, g)) continue; const under = cells[i];   // may be old glass, which the new piece replaces
      for (let r = 0; r < (s.plan?.cols?.includes(i % SIZE) ? 1 : GLASS[g].rot); r++) {
        cells[i] = { glass: g, rot: r, n: 99, stock: 0 };
        test(h === "any" ? [["p", k, i, g], ...Array(r).fill(["t", i])] : [["p", k, i], ...Array(r).fill(["t", i])]);
      }
      cells[i] = under;
    }
    s.placed -= cost; s.hand.splice(k, 0, h);
  });
  cells.forEach((c, i) => {
    if (!canTurn(s, i)) return;
    const n = GLASS[c.glass].rot, was = c.rot;
    for (let r = 1; r < n; r++) { c.rot = (was + r) % n; test(Array(r).fill(["t", i])); }
    c.rot = was;
  });
  return out;
}
export function bestStep(s, rand = () => 0, keep = 1) {
  let best = null;
  for (const o of options(JSON.parse(JSON.stringify(s)), rand, keep)) if (!best || o.score > best.score) best = o;
  return best;
}

// once: builds on the first shot of each order, and then only fires.
// When the light reaches no crate at all, a player looks a second and a third time before giving up.
const look = (s, rand, skill) => { let b = null; for (let k = 0; k < 3; k++) { b = bestStep(s, rand, skill); if ((b && b.score > 0) || simulate(s).score) break; } return b; };
// skill: share of the options the player notices at each step (1 = all of them)
export function playRun(seed, { skill = 1, shop = "random", ban = null, start = "", route = "random", gift = null, once = false } = {}) {
  const rand = rng(seed + "/bot/" + skill), moves = [], log = { orders: [], permits: new Set(), glass: {} };
  let s = newRun(seed, start);
  const go = m => { const n = act(s, m); if (!n) throw new Error("illegal " + JSON.stringify(m)); s = n; moves.push(m); };
  while (s.phase !== "lost" && s.phase !== "champion") {
    if (s.phase === "play") {
      const fired = s.fires;
      while (s.fires === fired) {
        if (once && s.shot > 0) { go(["f"]); continue; }
        // Switch Key: takes another side when the first piece there would be worth a lot more. Skilled players only.
        if (s.placed === 0 && canUse(s, "key") && rand() < skill * 2) {
          const worth = q => Math.max(simulate(q).score, bestStep(q, rand, skill)?.score || 0), base = worth(s); let top = null;
          for (let d = 0; d < 4; d++) { const n = act(s, ["k", d]); if (n) { const v = worth(n); if (v > base * 1.3 && v > (top?.v || 0)) top = { d, v }; } } if (top) go(["k", top.d]);
        }
        if (s.placed === 0 && isLastShot(s) && canUse(s, "twin") && rand() < skill * 3) go(["w"]);   // Twin Headlight: kept for the last shot, unless it ends the order sooner
        // Full truckload: builds first, and holds back only when that wins the order now or beats what building gives on the last shot.
        const ftl = s.permits.includes("ftl"), bare = q => ftl ? { ...q, permits: q.permits.filter(p => p !== "ftl") } : q, idle = simulate(s).score, plan = []; let q = s;
        let now = simulate(bare(q)).score, step = look(bare(q), rand, skill);
        while (step && step.score > now) { for (const m of step.move) { q = act(q, m); plan.push(m); } now = simulate(bare(q)).score; step = look(bare(q), rand, skill); }
        if (ftl && plan.length && simulate(q).score < idle && (isLastShot(s) || idle >= targetOf(s) - s.score)) now = idle; else plan.forEach(go);
        const need = targetOf(s) - s.score; if (now < need && canUse(s, "twin") && simulate(act(s, ["w"])).score >= need && rand() < skill * 3) go(["w"]);
        if (s.placed === 0 && s.swaps && s.hand.length && now < need / 3 && s.pile.length) { go(["s"]); continue; }
        go(["f"]);
      }
      if (s.phase !== "play") log.orders.push({ order: s.order, area: s.area, boss: bossOf(s), bonus: s.bonus, score: s.score, shot: s.shot, won: s.phase !== "lost" && s.phase !== "missed" });
    } else if (s.phase === "won" || s.phase === "missed") go(["o"]);
    else if (s.phase === "map") { const ways = nextAreas(s); go(["g", typeof route === "function" ? route(ways, s) : ways[Math.floor(rand() * ways.length)]]); }
    else {
      if (gift && s.order === gift.order) { if (gift.permit) { if (!s.permits.includes(gift.permit)) s.permits.push(gift.permit); if (gift.permit === "backhaul") s.deck.push(...Array(BACK_LANES).fill("back")); s.shop.items.forEach(it => { if (it.id === gift.permit) it.sold = 1; }); } else if (gift.glass) s.deck.push(gift.glass); else s.coins += gift.coins || 0; if (gift.cut) { const k = s.deck.indexOf(gift.cut); if (k >= 0) s.deck.splice(k, 1); } gift = null; }   // balance tests: the same run with a permit or a piece of glass, or with coins instead
      for (let tries = 0; tries < 6; tries++) {
        const can = s.shop.items.map((it, i) => ({ it, i })).filter(({ it }) => !it.sold && it.cost <= s.coins && it.id !== ban && (it.kind === "glass" || s.permits.length < PERMIT_MAX));
        if (!can.length) { if (s.coins >= rerollCost(s) + 4 && tries < 5) { go(["r"]); continue; } break; }
        let c;
        if (shop === "random") c = can[Math.floor(rand() * can.length)];
        else c = can.sort((a, b) => (shop[b.it.id] ?? 0) - (shop[a.it.id] ?? 0))[0];
        if (shop !== "random" && (shop[c.it.id] ?? 0) <= 0) { if (s.coins >= rerollCost(s) + 4) { go(["r"]); continue; } break; }
        go(["b", c.i]);
        if (c.it.kind === "permit") log.permits.add(c.it.id); else log.glass[c.it.id] = (log.glass[c.it.id] || 0) + 1;
      }
      const spare = s.deck.indexOf("mirror");
      if (s.coins >= SCRAP_COST + 6 && spare >= 0) act(s, ["x", spare]) && go(["x", spare]);
      go(["n"]);
    }
  }
  return { state: s, moves, log, won: s.phase === "champion" };
}
