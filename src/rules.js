// Bright Freight rules. Pure logic: no screen, no sound, no clock, no Math.random.
// Everything is worked out from the seed and the list of moves, so any run can be replayed.

export const RULES_VERSION = 2;
export const SIZE = 5;
export const ORDERS = 9;
export const HAND = 5;
export const PLACE_MAX = 3;
export const SHOTS = 3;
export const SWAPS = 2;
export const PERMIT_MAX = 5;

// Directions: 0 right, 1 down, 2 left, 3 up
export const DX = [1, 0, -1, 0];
export const DY = [0, 1, 0, -1];

// Colours: w white, r red, g green, b blue
export const COLOURS = ["w", "r", "g", "b"];

// rot = how many different positions the piece can be turned to
export const GLASS = {
  mirror:   { cost: 2, rot: 2 },
  splitter: { cost: 4, rot: 1 },
  red:      { cost: 3, rot: 1, lens: "r" },
  green:    { cost: 3, rot: 1, lens: "g" },
  blue:     { cost: 3, rot: 1, lens: "b" },
  prism:    { cost: 5, rot: 3 },
  express:  { cost: 4, rot: 1 },
  double:   { cost: 4, rot: 1 },
  back:     { cost: 3, rot: 1 },
  cross:    { cost: 4, rot: 1 },
  safety:   { cost: 3, rot: 1 },
  convoy:   { cost: 4, rot: 1 },
};
export const GLASS_IDS = Object.keys(GLASS);

export const PERMITS = {
  night:    { cost: 4 },
  jit:      { cost: 7 },
  ftl:      { cost: 4 },
  wrap:     { cost: 8 },
  customs:  { cost: 5 },
  fragile:  { cost: 9 },
  bulk:     { cost: 7 },
  light:    { cost: 3 },
  backhaul: { cost: 4 },
  split:    { cost: 6 },
  overtime: { cost: 5 },
  mystery:  { cost: 7 },
};
export const PERMIT_IDS = Object.keys(PERMITS);

// Bosses. Each makes a move at the start of every shot, before any glass is placed, and a second one from half health.
export const BOSSES = ["swipes", "pallet", "midnight", "pinch", "ray", "spike"];

export const TARGETS = [100, 180, 300, 500, 800, 1300, 2100, 3400, 5800];

export const START_DECK = ["mirror", "mirror", "mirror", "mirror", "mirror", "splitter", "splitter", "red", "green", "blue", "express", "double"];
export const START_COINS = 3;
export const REWARD = [4, 5, 7];       // order 1, order 2, inspection
export const SHOT_BONUS = 2;           // each unused shot
export const REROLL_COST = 1;
export const SCRAP_COST = 2;
export const SAFETY_STEP = 10;
export const WALL_CHAIN = 8;           // night shift: each wall the light goes through

/* ---------- Seeded numbers ---------- */
export function hash(s) {
  let x = 2166136261;
  for (let i = 0; i < s.length; i++) x = Math.imul(x ^ s.charCodeAt(i), 16777619);
  x ^= x >>> 16; x = Math.imul(x, 2246822507); x ^= x >>> 13; x = Math.imul(x, 3266489909); x ^= x >>> 16;
  return x >>> 0;
}
export function rng(key) {
  let a = hash(key);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (r, list) => list[Math.floor(r() * list.length)];
function shuffle(r, list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const at = (x, y) => y * SIZE + x;
export const inside = (x, y) => x >= 0 && y >= 0 && x < SIZE && y < SIZE;
export const zoneOf = order => Math.floor(order / 3);
export const isBoss = order => order % 3 === 2;

/* ---------- Board ---------- */
// dock: { side, i }. side is the way the light travels as it enters.
export function dockCell(dock) {
  const { side, i } = dock;
  if (side === 0) return [0, i];
  if (side === 2) return [SIZE - 1, i];
  if (side === 1) return [i, 0];
  return [i, SIZE - 1];
}

function makeBoard(seed, order) {
  const zone = zoneOf(order);
  for (let attempt = 0; ; attempt++) {
    const r = rng(`${seed}/board/${order}/${attempt}`);
    const cells = Array(SIZE * SIZE).fill(null);
    const dock = { side: Math.floor(r() * 4), i: 1 + Math.floor(r() * 3) };
    const wallCount = [0, 1, 2][zone];
    const open = () => cells.flatMap((c, i) => (c ? [] : [i]));
    for (let k = 0; k < wallCount; k++) cells[pick(r, open())] = { wall: 1 };
    const crates = 6 + (zone > 0 ? 1 : 0);
    for (let k = 0; k < crates; k++) {
      const plain = r() < [0.4, 0.25, 0.1][zone];
      const c = plain ? "w" : pick(r, ["r", "g", "b"]);
      const heavy = k < zone * 2;
      cells[pick(r, open())] = { crate: c, v: heavy ? 20 : 10 };
    }
    // The light needs room: the first square is free of walls, and the first row in has a crate and two empty squares.
    let [x, y] = dockCell(dock), empty = 0, crate = 0, ok = !cells[at(x, y)]?.wall;
    while (inside(x, y)) {
      const c = cells[at(x, y)];
      if (c?.wall) break;
      if (c?.crate) crate++; else if (!c) empty++;
      x += DX[dock.side]; y += DY[dock.side];
    }
    ok = ok && empty >= 2 && crate >= 1;
    if (ok || attempt > 200) return { cells, dock };
  }
}

/* ---------- The beam ---------- */
const TURN = [
  [3, 2, 1, 0], // "/"  right->up, down->left, left->down, up->right
  [1, 0, 3, 2], // "\"  right->down, down->right, left->up, up->left
];
export function shotsAllowed(s) { return (s.permits.includes("night") ? 2 : SHOTS) + (s.extra ? 1 : 0); }
export function isLastShot(s) { return s.shot >= shotsAllowed(s) - 1; }

// Works out one shot. Changes nothing. events are in time order, one tick per square.
export function simulate(s) {
  const has = p => s.permits.includes(p), plan = s.plan || {};
  const { cells, dock } = s.board, shut = new Set(plan.walls), thawed = new Set();   // shut: boarded up for this shot only
  const events = [], seen = new Set(), first = new Set(), paid = new Set(), litCrates = new Set();
  const count = {};
  let empty = 0;
  for (const c of cells) { if (!c) empty++; else if (c.glass) count[c.glass] = (count[c.glass] || 0) + 1; }
  const crossAt = cells.flatMap((c, i) => (c?.glass === "cross" ? [i] : []));
  let cargo = 0, chain = 1;
  const wrap = { left: has("wrap") && !isLastShot(s) ? 1 : 0 };   // wraparound route: only the first beam to leave, and never on the last shot (it won far too often)
  const bonus = [];
  if (has("ftl") && s.placed === 0 && s.hand.length + (s.held?.length || 0) >= s.handSize) { chain += 5; bonus.push({ permit: "ftl", chain: 5 }); }
  if (has("light")) { cargo += empty; bonus.push({ permit: "light", cargo: empty }); }

  const [sx, sy] = dockCell(dock);
  let beams = [{ x: sx, y: sy, d: dock.side, c: "w", m: 1 }], t = 0;
  while (beams.length && t < 500) {
    const next = [];
    for (const b of beams) {
      const i = at(b.x, b.y), key = i + "|" + b.d + b.c;
      if (seen.has(key)) continue;
      seen.add(key);
      const cell = cells[i], wall = !!cell?.wall || shut.has(i), outs = [];
      if (wall && !has("night")) { events.push({ t, k: "wall", i, d: b.d, c: b.c }); continue; }
      if (wall) { chain += WALL_CHAIN; events.push({ t, k: "through", i, d: b.d, c: b.c, add: WALL_CHAIN }); }
      let c = b.c, m = b.m;
      if (cell?.crate && cell.ice && !thawed.has(i) && c !== "r") {   // ice: the first hit only thaws it, unless the light is red
        thawed.add(i); events.push({ t, k: "thaw", i, d: b.d, c }); outs.push([b.d, c]);
      } else if (cell?.crate) {
        let v = cell.v * m;
        if (cell.crate === c && c !== "w") v *= 2;
        if (has("customs")) v = c === "w" ? 0 : v * 2;
        if (plan.heads) v *= payOf(plan, i);
        v = Math.ceil(v); m = 1; thawed.add(i);
        cargo += v; litCrates.add(i);
        events.push({ t, k: "crate", i, d: b.d, c, v, match: cell.crate === c && c !== "w" });
        outs.push([b.d, c]);
      } else if (cell?.glass) {
        const g = cell.glass;
        let add = g === "express" ? 3 : g === "prism" || g === "cross" ? 2 : 1, pay = 0, to = null;
        if (g === "convoy") add += DX.reduce((n, dx, k) => n + (inside(b.x + dx, b.y + DY[k]) && cells[at(b.x + dx, b.y + DY[k])]?.glass ? 1 : 0), 0);
        if (g === "back" && has("backhaul")) add += 5;
        if (has("bulk")) add += count[g] - 1;
        if (has("fragile")) add += 4;
        first.add(i);
        if (g === "mirror") outs.push([TURN[cell.rot][b.d], c]);
        else if (g === "splitter") {
          outs.push([(b.d + 3) % 4, c], [(b.d + 1) % 4, c]);
          if (has("split")) outs.push([b.d, c]);
        } else if (GLASS[g].lens) { c = GLASS[g].lens; outs.push([b.d, c]); }
        else if (g === "prism") {
          if (c === "w") ["r", "g", "b"].forEach((q, k) => outs.push([(b.d + 3 + ((k + cell.rot) % 3)) % 4, q]));
          else outs.push([b.d, c]);
        } else if (g === "back") outs.push([(b.d + 2) % 4, c]);
        else if (g === "cross") {
          // Pairs are made in the order placed: first with second, third with fourth.
          const mates = crossAt.slice().sort((p, q) => cells[p].n - cells[q].n), k = mates.indexOf(i), mate = mates[k ^ 1];
          if (mate !== undefined) to = mate;
          outs.push([b.d, c]);
        } else {
          if (g === "double") m = Math.min(16, m * 2);
          if (g === "safety" && isLastShot(s) && !paid.has(i)) { pay = cell.stock + SAFETY_STEP; paid.add(i); }
          outs.push([b.d, c]);
        }
        chain += add; cargo += pay;
        events.push({ t, k: "glass", i, d: b.d, c: b.c, g, add, pay, to });
        if (to !== null) {
          const mx = to % SIZE, my = Math.floor(to / SIZE);
          events.push({ t, k: "out", i: to, d: b.d, c });
          step(next, events, mx, my, b.d, c, m, t, wrap);
          continue;
        }
      } else {
        if (!wall) events.push({ t, k: "pass", i, d: b.d, c });
        outs.push([b.d, c]);
      }
      for (const [d, col] of outs) {
        events.push({ t, k: "out", i, d, c: col });
        step(next, events, b.x, b.y, d, col, m, t, wrap);
      }
    }
    beams = next; t++;
  }
  let factor = 1;
  if (has("jit")) factor = isLastShot(s) ? 3 : 0.5;
  if (plan.half) factor /= 2;
  const ends = events.filter(e => e.k === "exit" || e.k === "wall").length;   // how many beams the shot ends in
  const total = Math.max(1, Math.ceil(chain * factor));
  return { events, cargo, rawChain: chain, chain: total, factor, score: cargo * total, ticks: t, bonus, glassHit: [...first], litCrates: [...litCrates], thawed: [...thawed].filter(i => cells[i].ice), ends };
}
function step(next, events, x, y, d, c, m, t, wrap) {
  let nx = x + DX[d], ny = y + DY[d];
  if (!inside(nx, ny)) {
    if (!wrap.left) { events.push({ t, k: "exit", i: at(x, y), d, c }); return; }
    nx = (nx + SIZE) % SIZE; ny = (ny + SIZE) % SIZE; wrap.left--;
    events.push({ t: t + 1, k: "in", i: at(nx, ny), d, c });
  }
  next.push({ x: nx, y: ny, d, c, m });
}

/* ---------- A run ---------- */
// phase: "play" | "won" (order beaten, coins shown) | "shop" | "lost" | "champion"
export function newRun(seed) {
  const r = rng(`${seed}/bosses`);
  const s = {
    v: RULES_VERSION, seed, order: 0, phase: "play", coins: START_COINS, deck: START_DECK.slice(), permits: [],
    bosses: shuffle(r, BOSSES).slice(0, 3), total: 0, best: 0, fires: 0,
  };
  return startOrder(s);
}
export const bossOf = s => (isBoss(s.order) ? s.bosses[zoneOf(s.order)] : null);
export const targetOf = s => s.goal || TARGETS[s.order];   // goal: only the tutorial sets its own

function startOrder(s) {
  s.phase = "play"; s.score = 0; s.shot = 0; s.extra = 0; s.swaps = SWAPS; s.placed = 0; s.n = 0;
  s.board = makeBoard(s.seed, s.order);
  s.seen = [];                                           // crates lit so far, for the boss that hides colours
  s.handSize = HAND; s.held = [];                        // held: pieces a boss has taken from the hand until the next shot
  s.pile = shuffle(rng(`${s.seed}/deck/${s.order}`), s.deck);
  // Mystery load: one of the first eight pieces dealt becomes any glass you like.
  if (s.permits.includes("mystery")) s.pile[Math.floor(rng(`${s.seed}/mystery/${s.order}`)() * Math.min(8, s.pile.length))] = "any";
  s.hand = [];
  refill(s); makePlan(s);
  s.turn = [];                                           // moves since the last shot, for undo
  return s;
}

/* ---------- Boss moves ---------- */
// The plan is worked out from the seed, so it is the same for everyone. It says what the boss does to this shot:
// walls: squares boarded up. locks: squares that take no glass. cols: columns whose glass has turned and is stuck. took: pieces held.
// heads and lit: columns that pay double or half. ice: crates just frozen. bricks: squares just walled. dark: colours hidden.
// short: how much of the light's path is hidden. dock: where the train goes after this shot. half: multiplier halved. as: the boss it copies.
export const payOf = (plan, i) => { const k = plan.heads.indexOf(i % SIZE); return k < 0 ? 1 : k === plan.lit ? 2 : 0.5; };
export const canPlace = (s, i) => i >= 0 && i < SIZE * SIZE && !s.board.cells[i] && !s.plan?.walls?.includes(i) && !s.plan?.locks?.includes(i);
export const canTurn = (s, i) => { const c = s.board.cells[i]; return !!c?.glass && GLASS[c.glass].rot > 1 && !c.jam; };
const noMirror = s => !!s.plan?.nomirror;
function makePlan(s) {
  const id = bossOf(s), was = s.plan; s.plan = null; if (!id) return;
  const mad = s.score >= targetOf(s) / 2, p = { id, mad: mad ? 1 : 0 }; s.plan = p; MOVES[id](s, p, mad, rng(`${s.seed}/move/${s.order}/${s.shot}`), was);
}
const cellsWhere = (s, f) => s.board.cells.flatMap((c, i) => (f(c, i) ? [i] : []));
const hold = (s, p, list) => { p.took = list.map(k => s.hand[k]); s.held.push(...p.took); s.hand = s.hand.filter((_, k) => !list.includes(k)); };
const MOVES = {
  // Boards up a row. Never the row the light comes in on, nor the first two squares it crosses.
  pallet(s, p, mad, r, was) {
    const { side, i } = s.board.dock, rows = [0, 1, 2, 3, 4].filter(y => (side % 2 === 0 ? y !== i : side === 1 ? y > 1 : y < 3) && y !== was?.row);
    const busy = rows.filter(y => [0, 1, 2, 3, 4].some(x => s.board.cells[at(x, y)])); p.row = pick(r, busy.length ? busy : rows); p.walls = [0, 1, 2, 3, 4].map(x => at(x, p.row));
    if (mad) { const e = cellsWhere(s, (c, k) => !c && Math.floor(k / SIZE) !== p.row); if (e.length) p.locks = [pick(r, e)]; }
  },
  // Turns the glass in a column and jams it. He looks for glass that can turn.
  spike(s, p, mad, r) {
    const loose = i => canTurn(s, i), busy = [0, 1, 2, 3, 4].filter(x => [0, 1, 2, 3, 4].some(y => loose(at(x, y)))), all = [...shuffle(r, busy), ...shuffle(r, [0, 1, 2, 3, 4].filter(x => !busy.includes(x)))];
    p.cols = all.slice(0, mad ? 2 : 1).sort(); p.turned = [];
    for (const i of cellsWhere(s, (c, k) => c?.glass && p.cols.includes(k % SIZE))) if (loose(i)) { const c = s.board.cells[i]; c.rot = (c.rot + 1) % GLASS[c.glass].rot; c.jam = 1; p.turned.push(i); }
  },
  pinch(s, p, mad, r) { hold(s, p, shuffle(r, s.hand.map((_, k) => k)).slice(0, Math.min(mad ? 2 : 1, s.hand.length - 1))); },
  // Takes the mirrors in your hand on every other shot. From half health he also takes the newest piece on the board.
  swipes(s, p, mad) {
    if (s.shot % 2 === 0) { p.nomirror = 1; hold(s, p, s.hand.flatMap((g, k) => (g === "mirror" ? [k] : []))); }
    if (mad) { const i = cellsWhere(s, c => c?.glass).sort((a, b) => s.board.cells[b].n - s.board.cells[a].n)[0]; if (i !== undefined) { p.nest = s.board.cells[i].glass; p.from = i; s.board.cells[i] = null; } }
  },
  midnight(s, p, mad) { p.dark = 1; if (mad) p.short = 2; },
  // The train rolls along its side after this shot, past any walls.
  ray(s, p, mad) { const d = { ...s.board.dock }; for (let k = mad ? 2 : 1; k > 0; k--) do d.i = (d.i + 1) % SIZE; while (s.board.cells[at(...dockCell(d))]?.wall); p.dock = d; },
};

function refill(s) { while (s.hand.length < s.handSize && s.pile.length) s.hand.push(s.pile.shift()); }

export function makeShop(s) {
  const k = s.shop?.rolls || 0, r = rng(`${s.seed}/shop/${s.order}/${k}`);
  const glass = shuffle(r, GLASS_IDS.filter(g => g !== "mirror")).slice(0, 3);
  if (r() < 0.15) glass[2] = "mirror";
  const permits = shuffle(r, PERMIT_IDS.filter(p => !s.permits.includes(p))).slice(0, 2);
  return { rolls: k, scraps: s.shop?.scraps || 0, items: [...glass.map(id => ({ kind: "glass", id, cost: GLASS[id].cost })), ...permits.map(id => ({ kind: "permit", id, cost: PERMITS[id].cost }))] };
}
export const sellPrice = id => Math.max(1, Math.floor(PERMITS[id].cost / 2));

const clone = s => JSON.parse(JSON.stringify(s));

// Moves are short arrays, so a whole run is small enough to send with a score:
// ["p",hand,cell,(glass)] place  ["t",cell] turn  ["s"] swap  ["f"] fire  ["o"] open shop
// ["b",item] buy  ["r"] new stock  ["x",deck index] scrap  ["v",permit index] sell  ["n"] next order
export function act(state, move) {
  const s = clone(state), [k, a, b, c] = move;
  if (s.phase === "play") {
    if (k === "p") {
      let g = s.hand[a];
      if (!g || s.placed >= PLACE_MAX || !canPlace(s, b)) return null;
      if (g === "any") { if (!GLASS[c] || (c === "mirror" && noMirror(s))) return null; g = c; }
      s.hand.splice(a, 1);
      s.board.cells[b] = { glass: g, rot: 0, n: s.n++, ...(g === "safety" ? { stock: 0 } : {}), ...(s.plan?.cols?.includes(b % SIZE) ? { jam: 1 } : {}) };
      s.placed++; s.turn.push(move);
      return s;
    }
    if (k === "t") {
      const cell = s.board.cells[a];
      if (!canTurn(s, a)) return null;
      cell.rot = (cell.rot + 1) % GLASS[cell.glass].rot; s.turn.push(move);
      return s;
    }
    if (k === "s") {
      if (s.swaps < 1 || !s.hand.length || !s.pile.length) return null;
      const old = s.hand, keep = old.filter(g => g === "any"), back = old.filter(g => g !== "any");
      s.hand = keep;
      while (s.hand.length < old.length && s.pile.length) s.hand.push(s.pile.shift());
      s.pile.push(...back);
      while (s.hand.length < old.length && s.pile.length) s.hand.push(s.pile.shift());
      s.swaps--; s.turn = [];
      return s;
    }
    if (k === "f") return fire(s);
    return null;
  }
  if (s.phase === "won") {
    if (k !== "o") return null;
    s.phase = "shop"; s.shop = null; s.shop = makeShop(s);
    return s;
  }
  if (s.phase === "shop") {
    if (k === "b") {
      const it = s.shop.items[a];
      if (!it || it.sold || it.cost > s.coins || (it.kind === "permit" && s.permits.length >= PERMIT_MAX)) return null;
      s.coins -= it.cost; it.sold = 1;
      if (it.kind === "glass") s.deck.push(...(it.id === "cross" ? ["cross", "cross"] : [it.id])); else { s.permits.push(it.id); if (it.id === "backhaul") s.deck.push("back"); }   // backhaul comes with a return lane
      return s;
    }
    if (k === "r") { if (s.coins < REROLL_COST) return null; s.coins -= REROLL_COST; s.shop.rolls++; s.shop = makeShop(s); return s; }
    if (k === "x") {
      if (s.coins < SCRAP_COST || s.deck.length <= 8 || !(a >= 0 && a < s.deck.length) || s.shop.scraps >= 1) return null;
      s.coins -= SCRAP_COST; s.deck.splice(a, 1); s.shop.scraps++; return s;
    }
    if (k === "v") { const p = s.permits[a]; if (!p) return null; s.permits.splice(a, 1); s.coins += sellPrice(p); return s; }
    if (k === "n") { s.order++; s.shop = null; return startOrder(s); }
  }
  return null;
}

function fire(s) {
  const res = simulate(s), { cells } = s.board, has = p => s.permits.includes(p), plan = s.plan;
  s.score += res.score; s.total += res.score; s.best = Math.max(s.best, res.score); s.fires++;
  for (const c of cells) if (c?.glass === "safety") c.stock += SAFETY_STEP;
  if (has("fragile")) for (const i of res.glassHit) cells[i] = null;
  for (const i of res.thawed) delete cells[i].ice;
  s.seen = [...new Set([...s.seen, ...res.litCrates])];
  s.shot++; s.placed = 0; s.turn = [];
  s.last = { score: res.score, cargo: res.cargo, chain: res.chain };
  if (s.score >= targetOf(s)) {
    const left = Math.max(0, shotsAllowed(s) - s.shot);
    s.reward = { base: REWARD[s.order % 3], shots: left * SHOT_BONUS, left };
    s.coins += s.reward.base + s.reward.shots;
    s.phase = s.order === ORDERS - 1 ? "champion" : "won";
    return s;
  }
  if (s.shot >= shotsAllowed(s)) {
    if (has("overtime")) { s.permits.splice(s.permits.indexOf("overtime"), 1); s.extra = 1; s.usedOvertime = s.order + 1; }
    else { s.phase = "lost"; return s; }
  }
  for (const c of cells) if (c) delete c.jam;
  if (plan?.dock) s.board.dock = plan.dock;
  if (plan?.nest && res.ends >= 3) s.held.push(plan.nest);   // three beams win the stolen piece back
  s.hand.push(...s.held); s.held = [];
  refill(s); makePlan(s);
  return s;
}

// Undo is worked out by replaying the turn from its start, so it can never leave anything behind.
export function replay(seed, moves) {
  let s = newRun(seed);
  for (const m of moves) { const n = act(s, m); if (!n) return null; s = n; }
  return s;
}
export function canUndo(s) { return s.phase === "play" && s.turn.length > 0; }

/* ---------- Challenge codes ---------- */
const ABC = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"; // no I, L, O or U, so codes are easy to read out
const enc = (n, len) => { let s = ""; for (let i = 0; i < len; i++) { s = ABC[n % 32] + s; n = Math.floor(n / 32); } return s; };
const dec = s => { let n = 0; for (const ch of s) { const v = ABC.indexOf(ch); if (v < 0) return NaN; n = n * 32 + v; } return n; };
export function seedFrom(n) { return enc(n % 1073741824, 6); }
export function challengeCode(seed, score) {
  const body = seed + enc(Math.min(score, 1073741823), 6);
  return `${body.slice(0, 6)}-${body.slice(6)}-${enc(hash("bf" + RULES_VERSION + body) % 1024, 2)}`;
}
export function readCode(text) {
  const t = String(text).toUpperCase().replace(/O/g, "0").replace(/[IL]/g, "1").replace(/[^0-9A-Z]/g, "");
  if (t.length !== 14) return null;
  const body = t.slice(0, 12);
  if (enc(hash("bf" + RULES_VERSION + body) % 1024, 2) !== t.slice(12)) return null;
  const score = dec(body.slice(6));
  return Number.isNaN(score) || Number.isNaN(dec(body.slice(0, 6))) ? null : { seed: body.slice(0, 6), score };
}
export const dailySeed = day => seedFrom(hash("bright-freight/daily/" + RULES_VERSION + "/" + day));
