// Auto-player. Used to tune the targets and to point out a good square in the first-order lesson.
import { SPECIALS, SIZE, BACK_LANES, GLASS, ACTIONS, isAction, PERMITS, PERMIT_MAX, isRare, base, shiny, wildPool, canLift, EVENTS, tradeCost, rerollCost, simulate, act, targetOf, newRun, canPlace, canTurn, canPick, costOf, canUse, dockAt, nextAreas, isLastShot, rng, bossOf } from "./rules.js";

// What a shot is worth. One that would bounce off the Stone Giant still counts a little, so that a player can build up to it.
// In a special order that hides the colours, the computer player may not see them either: it takes every crate for a plain one.
const blind = s => SPECIALS[s.special]?.dark ? { ...s, board: { ...s.board, cells: s.board.cells.map(c => c?.crate ? { ...c, crate: "w" } : c) } } : s;
const value = s => { const q = simulate(blind(s)); return q.bounced ? q.raw / 1e6 : q.score; };
// Every single thing the player could do next, with the score the shot would then be worth.
function options(s, rand, keep, cards) {
  const out = [], { cells } = s.board, tried = new Set();
  const test = (move, q = s) => { if (keep < 1 && rand() > keep) return; out.push({ move, score: value(q) }); };
  s.hand.forEach((h, k) => {
    if (tried.has(h) || !canPick(s, k)) return; tried.add(h); const cost = costOf(s, h);
    const kinds = h === "any" ? wildPool(s.open).filter(g => !(g === "mirror" && s.plan?.nomirror)) : [h];
    s.hand.splice(k, 1); s.placed += cost;
    for (const g of kinds) for (let i = 0; i < SIZE * SIZE; i++) {
      if (!canPlace(s, i, g)) continue; const under = cells[i]; if (under) s.covered = (s.covered || 0) + 1;   // may be old glass, which the new piece replaces
      for (let r = 0; r < (s.plan?.cols?.includes(i % SIZE) ? 1 : GLASS[base(g)].rot); r++) {
        cells[i] = { glass: base(g), rot: r, n: 99, stock: 0, up: shiny(g) ? 1 : 0, ...(h === "any" ? { plain: 1 } : {}) };
        test(h === "any" ? [["p", k, i, g], ...Array(r).fill(["t", i])] : [["p", k, i], ...Array(r).fill(["t", i])]);
      }
      cells[i] = under; if (under) s.covered--;
    }
    s.placed -= cost; s.hand.splice(k, 0, h);
  });
  // Action cards that change what this shot is worth.
  if (cards) s.hand.forEach((h, k) => { const A = ACTIONS[h]; if (!A || tried.has(h)) return; tried.add(h); for (const m of A.on ? cells.map((_, i) => ["a", k, i]) : ["coal", "lever"].includes(h) ? [["a", k]] : []) { if (keep < 1 && rand() > keep * 2) continue; const n = act(s, m); if (n) out.push({ move: [m], score: value(n) }); } });
  // Taking an old piece off the board, which is free.
  if (cards) cells.forEach((c, i) => { if (!canLift(s, i)) return; const n = act(s, ["l", i]); if (n) test([["l", i]], n); });
  cells.forEach((c, i) => {
    if (!canTurn(s, i)) return;
    const n = GLASS[c.glass].rot, was = c.rot;
    for (let r = 1; r < n; r++) { c.rot = (was + r) % n; test(Array(r).fill(["t", i])); }
    c.rot = was;
  });
  return out;
}
export function bestStep(s, rand = () => 0, keep = 1, cards = false) {
  let best = null;
  for (const o of options(JSON.parse(JSON.stringify(s)), rand, keep, cards)) if (!best || o.score > best.score) best = o;
  return best;
}

// once: builds on the first shot of each order, and then only fires.
// When the light reaches no crate at all, a player looks a second and a third time before giving up.
const look = (s, rand, skill) => { let b = null; for (let k = 0; k < 3; k++) { b = bestStep(s, rand, skill, true); if ((b && b.score > 0) || simulate(s).score) break; } return b; };
// What is worth buying, from the like-for-like test in docs/balance.md. Anything not listed is left on the shelf.
export const WORTH = { coal: 5, crane: 4, repair: 3, relief: 4, whistle: 3, lever: 1, wrap: 9, overtime: 9, spectrum: 8, mystery: 8, night: 6, fragile: 6, prism: 6, light: 5, bulk: 4, splitter: 3, split: 2, returns: 2, lantern: 4, trophy: 3, round: 3, crew: 10, heavy: 8, glazier: 7, ticket: 5, header: 12, boiler: 11 };
// Players as the balance tests see them. skill: see playRun. taste: how often they buy what is worth most, and not just something.
export const PLAYERS = { newcomer: { skill: 0.03, taste: 0 }, beginner: { skill: 0.06, taste: 0.25 }, casual: { skill: 0.12, taste: 0.5 }, careful: { skill: 0.5, taste: 0.75 }, sharp: { skill: 1, taste: 1 } };
// skill: share of the options the player notices at each step (1 = all of them)
export function playRun(seed, { skill = 1, shop = "random", ban = null, start = "", route = "random", gift = null, once = false, fork = "random", polish = "random", taste = 0, far = 400 } = {}) {   // far: where a computer player gives up on the endless ride
  let took = [];   // the way chosen at the last fork, for the report
  const rand = rng(seed + "/bot/" + skill), moves = [], log = { orders: [], permits: new Set(), glass: {} };
  let s = newRun(seed, start);
  const go = m => { const n = act(s, m); if (!n) throw new Error("illegal " + JSON.stringify(m)); s = n; moves.push(m); };
  while (s.phase !== "lost" && s.phase !== "champion" && s.order < far) {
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
        const relief = s.hand.indexOf("relief"); if (relief >= 0 && s.hand.filter(g => !isAction(g)).length >= 4 && rand() < skill * 4 + 0.2) go(["a", relief]);
        // Full truckload: builds first, and holds back only when that wins the order now or beats what building gives on the last shot.
        const ftl = s.permits.includes("ftl"), bare = q => ftl ? { ...q, permits: q.permits.filter(p => p !== "ftl") } : q, idle = simulate(s).score, plan = []; let q = s;
        let now = value(bare(q)), step = look(bare(q), rand, skill);
        while (step && step.score > now) { for (const m of step.move) { q = act(q, m); plan.push(m); } now = value(bare(q)); step = look(bare(q), rand, skill); }
        if (ftl && plan.length && simulate(q).score < idle && (isLastShot(s) || idle >= targetOf(s) - s.score)) now = idle; else plan.forEach(go);
        const w = s.hand.indexOf("whistle"); if (w >= 0 && now < targetOf(s) - s.score && !(ftl && !s.placed) && rand() < skill * 4 + 0.2 && act(s, ["a", w])) { go(["a", w]); continue; }
        const need = targetOf(s) - s.score; if (now < need && canUse(s, "twin") && simulate(act(s, ["w"])).score >= need && rand() < skill * 3) go(["w"]);
        if (s.placed === 0 && s.swaps && s.hand.length && now < need / 3 && s.pile.length && act(s, ["s"])) { go(["s"]); continue; }
        go(["f"]);
      }
      if (s.phase !== "play") log.orders.push({ order: s.order, area: s.area, boss: bossOf(s), bonus: s.bonus, way: took[0] === s.order ? took[1] : null, score: s.score, shot: s.shot, won: s.phase !== "lost" && s.phase !== "missed" });
    } else if (s.phase === "won" || s.phase === "missed") go(["o"]);
    else if (s.phase === "map") { const ways = nextAreas(s); go(["g", typeof route === "function" ? route(ways, s) : ways[Math.floor(rand() * ways.length)]]); }
    // The fork: a beast for the bold or the lucky, else the quiet way. fork: always "beast" or always "calm" for balance tests.
    else if (s.phase === "fork") { const w = fork === "beast" ? 0 : fork === "calm" ? 1 : rand() < 0.4 ? 0 : 1; took = [s.order + 1, s.fork[w].id]; go(["y", w]); }
    else if (s.phase === "work") { const k = s.deck.flatMap((g, i) => (shiny(g) || (polish !== "random" && g !== polish) || isAction(g) ? [] : [i])), all = k.length ? k : s.deck.flatMap((g, i) => (shiny(g) || isAction(g) ? [] : [i])); go(["u", s.deck.indexOf(s.deck[all[Math.floor(rand() * all.length)]])]); }   // the first of its kind, as the workshop does
    else if (s.phase === "event") { const q = s.fork[0], first = rand() < 0.6 ? 0 : 1; go(["e", act(s, ["e", first]) ? first : 1 - first]); }
    else {
      if (gift && s.order === gift.order) { if (gift.permit) { if (!s.permits.includes(gift.permit)) s.permits.push(gift.permit); if (gift.permit === "backhaul") s.deck.push(...Array(BACK_LANES).fill("back")); s.shop.items.forEach(it => { if (it.id === gift.permit) it.sold = 1; }); } else if (gift.part) { if (!s.powers.includes(gift.part)) s.powers.push(gift.part); } else if (gift.polish) for (let k = 0; k < gift.polish; k++) { const i = s.deck.findIndex(g => g === "mirror"); if (i >= 0) s.deck[i] = "mirror+"; } else if (gift.glass) s.deck.push(gift.glass, ...(base(gift.glass) === "cross" ? [gift.glass] : [])); else s.coins += gift.coins || 0; if (gift.cut) { const k = s.deck.indexOf(gift.cut); if (k >= 0) s.deck.splice(k, 1); } gift = null; }   // balance tests: the same run with a permit or a piece of glass, or with coins instead
      for (let tries = 0; tries < 6; tries++) {
        const can = s.shop.items.map((it, i) => ({ it, i })).filter(({ it }) => !it.sold && it.cost <= s.coins && it.id !== ban && (it.kind !== "permit" || s.permits.length < PERMIT_MAX));
        if (!can.length) { if (s.coins >= rerollCost(s) + 4 && tries < 5) { go(["r"]); continue; } break; }
        let c; const wise = shop !== "random" || (taste && rand() < taste), list = shop === "random" ? WORTH : shop;
        if (!wise) c = can[Math.floor(rand() * can.length)];
        else c = can.sort((a, b) => (list[base(b.it.id)] ?? 0) - (list[base(a.it.id)] ?? 0))[0];
        if (wise && (list[base(c.it.id)] ?? 0) <= 0) { if (s.coins >= rerollCost(s) + 4) { go(["r"]); continue; } break; }
        go(["b", c.i]);
        if (c.it.kind === "permit") log.permits.add(c.it.id); else log.glass[c.it.id] = (log.glass[c.it.id] || 0) + 1;
      }
      const save = s.shop.items.findIndex(it => !it.sold && isRare(it.id)); if (taste && save >= 0 && !s.shop.items[save].kept && (s.shop.items[save].kind === "glass" || s.permits.length < PERMIT_MAX)) go(["h", save]);
      const spare = s.deck.indexOf("mirror");
      if (s.coins >= tradeCost(s) + 3 && spare >= 0) act(s, ["x", spare]) && go(["x", spare]);
      go(["n"]);
    }
  }
  return { state: s, moves, log, won: s.phase === "champion" };
}
