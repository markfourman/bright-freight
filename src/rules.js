// Bright Freight rules. Pure logic: no screen, no sound, no clock, no Math.random.
// Everything is worked out from the seed and the list of moves, so any run can be replayed.

export const RULES_VERSION = 10;
export const SIZE = 5;
export const ORDERS = 10;                // nine, until the Clock Tower is open: see ordersOf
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
  night:    { cost: 6 },
  jit:      { cost: 7 },
  ftl:      { cost: 4 },
  wrap:     { cost: 8 },
  customs:  { cost: 5 },
  fragile:  { cost: 10 },
  bulk:     { cost: 7 },
  light:    { cost: 3 },
  backhaul: { cost: 4 },
  split:    { cost: 6 },
  overtime: { cost: 5 },
  mystery:  { cost: 10 },
};
export const PERMIT_IDS = Object.keys(PERMITS);

// Bosses. Each makes a move at the start of every shot, before any glass is placed, and a second one from half health.
export const BOSSES = ["pallet", "spike", "pinch", "cerberus", "ymir", "director", "swipes", "brick", "midnight", "ray"];

// Lamp powers, won from bosses and kept for good. The letters are used in saved scores.
export const POWERS = ["ram", "key", "fog", "heat", "twin"];
const LETTER = { ram: "r", key: "k", fog: "f", heat: "h", twin: "t" };
export const CARRY = 2;                // powers that can be taken on a run
// The six areas. needs: the power that opens it. guests: other bosses that sometimes stand in. next: where the line goes from here.
export const AREAS = {
  warehouse: { boss: "pallet", guests: ["swipes", "brick"], power: "ram", next: ["yard", "harbour"] },
  yard:      { boss: "spike", guests: ["midnight"], power: "key", next: ["forge", "pass"] },
  harbour:   { boss: "pinch", guests: [], power: "fog", needs: "ram", next: ["forge", "pass"] },
  forge:     { boss: "cerberus", guests: [], power: "heat", needs: "key", next: ["tower"] },
  pass:      { boss: "ymir", guests: [], power: "twin", needs: "heat", next: ["tower"] },
  tower:     { boss: "director", guests: [], needs: "twin", next: [] },
};
export const AREA_IDS = Object.keys(AREAS);

export const TARGETS = [80, 130, 140, 320, 450, 650, 1050, 1800, 3200, 3900];
export const EASY = [70, 110, 120, 250, 330, 450, 700, 1000, 1450, 2100];   // the Relaxed ride

export const START_DECK = ["mirror", "mirror", "mirror", "mirror", "mirror", "splitter", "splitter", "red", "green", "blue", "express", "double"];
export const START_COINS = 3;
export const REWARD = [4, 5, 7];       // order 1, order 2, boss
export const BONUS = 8;                // Runaway Ray's bonus fight
export const SHOT_BONUS = 2;           // each unused shot
export const REROLL_COST = 1;          // one more each time it is used in the same shop
export const rerollCost = s => REROLL_COST + (s.shop?.rolls || 0);
export const SCRAP_COST = 2;
export const SAFETY_STEP = 10;
export const RAM_CHAIN = 3;            // Ram Beam: the wall it breaks
export const WALL_CHAIN = 7;            // night shift: each wall the light goes through
export const NIGHT_WALLS = 2;          // night shift: walls it adds to each order
export const BACK_CHAIN = 5, BACK_LANES = 1;   // backhaul
export const FTL_CHAIN = 9, FRAGILE_CHAIN = 4;
export const WILD_IN = 12;             // mystery load: which of the first pieces in the pile can be the free choice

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
export const LAST = 9;                                        // the Director's order
export const zoneOf = order => Math.min(3, Math.floor(order / 3));   // which part of the run: 0, 1, 2, or 3 for the Director
export const isBoss = order => order % 3 === 2 || order === LAST;

export const lineOf = dock => { const out = []; for (let [x, y] = dockCell(dock); inside(x, y); x += DX[dock.side], y += DY[dock.side]) out.push(at(x, y)); return out; };   // the squares straight ahead of the train
export const flooded = s => !!s.board.tide && (s.shot === 1 || s.shot === 2);   // the tide is in on shots 2 and 3
export const opened = (s, area) => !AREAS[area].needs || !!s.fair || s.own.includes(AREAS[area].needs);
// Where the run can go once this area's boss is beaten. If both ways on are sealed, the line loops back to the Night Yard.
export function nextAreas(s) {
  const leg = zoneOf(s.order), free = a => opened(s, a) && !s.route.includes(a); if (leg >= 2) return leg === 2 && opened(s, "tower") ? ["tower"] : [];
  const on = AREAS[s.area].next.filter(free); return on.length ? on : ["yard", "harbour"].filter(free);
}
export const ordersOf = s => (opened(s, "tower") ? 10 : 9);

/* ---------- Board ---------- */
// dock: { side, i }. side is the way the light travels as it enters.
export function dockCell(dock) {
  const { side, i } = dock;
  if (side === 0) return [0, i];
  if (side === 2) return [SIZE - 1, i];
  if (side === 1) return [i, 0];
  return [i, SIZE - 1];
}

// Dangers: points and hot are squares, tide floods the bottom row, turn moves all glass, and ice sits on crates.
function makeBoard(seed, order, area) {
  const zone = zoneOf(order);
  for (let attempt = 0; ; attempt++) {
    const r = rng(`${seed}/board/${order}/${area}/${attempt}`);
    const cells = Array(SIZE * SIZE).fill(null);
    const dock = { side: Math.floor(r() * 4), i: 1 + Math.floor(r() * 3) };
    const pallet = area === "warehouse" && order === 2, wallCount = 1;   // King Pallet boards up a row as well, so his own board is emptier
    const open = () => cells.flatMap((c, i) => (c ? [] : [i]));
    for (let k = 0; k < wallCount; k++) cells[pick(r, open())] = { wall: 1 };
    const crates = pallet ? 5 : 6 + (zone > 0 ? 1 : 0);
    for (let k = 0; k < crates; k++) {
      const plain = r() < [0.4, 0.25, 0.1, 0.1][zone];
      const c = plain ? "w" : pick(r, ["r", "g", "b"]);
      const heavy = k < zone * 2, low = open().filter(i => i >= SIZE * (SIZE - 1));
      cells[pick(r, area === "harbour" && k < 2 && low.length ? low : open())] = { crate: c, v: heavy ? 20 : 10 };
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
    if (!ok && attempt <= 200) continue;
    // One marked square is on the light's first line, so the danger is met at once.
    const line = lineOf(dock), marks = n => { const near = shuffle(r, line.filter(i => !cells[i])).slice(0, 1); return [...near, ...shuffle(r, open().filter(i => !near.includes(i))).slice(0, n - 1)].sort((a, b) => a - b); }, board = { cells, dock };
    if (area === "yard") board.points = marks(4); if (area === "forge") board.hot = marks(4); if (area === "harbour") board.tide = 1; if (area === "tower") board.turn = 1;
    if (area === "pass") for (const i of shuffle(r, cells.flatMap((c, k) => (c?.crate ? [k] : []))).slice(0, isBoss(order) ? 0 : zone < 2 ? 2 : 3)) cells[i].ice = 1;   // Ymir brings his own
    return board;
  }
}

/* ---------- The beam ---------- */
const TURN = [
  [3, 2, 1, 0], // "/"  right->up, down->left, left->down, up->right
  [1, 0, 3, 2], // "\"  right->down, down->right, left->up, up->left
];
export function shotsAllowed(s) { return SHOTS + (s.extra ? 1 : 0); }
export function isLastShot(s) { return s.shot >= shotsAllowed(s) - 1; }

// Cross-docks work in pairs. cell.pair says which pair a half belongs to. Halves without a partner join up in the order they were placed.
// Gives a map from each half to its partner; a half that is alone is not in it.
export function matesOf(cells) {
  const all = cells.flatMap((c, i) => (c?.glass === "cross" ? [i] : [])).sort((a, b) => cells[a].n - cells[b].n), out = new Map(), join = (a, b) => out.set(a, b).set(b, a);
  for (const i of all) if (!out.has(i) && cells[i].pair !== undefined) { const j = all.find(k => k !== i && !out.has(k) && cells[k].pair === cells[i].pair); if (j !== undefined) join(i, j); }
  const lone = all.filter(i => !out.has(i)); for (let k = 0; k + 1 < lone.length; k += 2) join(lone[k], lone[k + 1]); return out;
}
// The half with no partner on the board, or -1. There is never more than one.
export function loneCross(cells) { const m = matesOf(cells); return cells.findIndex((c, i) => c?.glass === "cross" && !m.has(i)); }

// Works out one shot. Changes nothing. events are in time order, one tick per square.
export function simulate(s) {
  const has = p => s.permits.includes(p), plan = s.plan || {};
  const { cells, dock } = s.board, shut = new Set(plan.walls), thawed = new Set(), mine = new Set(), can = p => s.powers.includes(p), gone = new Set();   // shut: boarded up for this shot only. gone: walls the Ram Beam has broken. mine: ice the main light has met
  const worth = (i, v) => v * rate(s, i);
  let ram = can("ram") && !has("night"), walls = 0;
  const events = [], seen = new Set(), first = new Set(), paid = new Set(), litCrates = new Set();
  const count = {};
  let empty = 0;
  for (const c of cells) { if (!c) empty++; else if (c.glass) count[c.glass] = (count[c.glass] || 0) + 1; }
  const mates = matesOf(cells);
  let cargo = 0, chain = 1;
  const wrap = { left: has("wrap") && !isLastShot(s) ? 1 : 0 };   // wraparound route: only the first beam to leave, and never on the last shot (it won far too often)
  const bonus = [];
  if (has("ftl") && s.placed === 0 && s.hand.length + (s.held?.length || 0) >= s.handSize) { chain += FTL_CHAIN; bonus.push({ permit: "ftl", chain: FTL_CHAIN }); }
  if (has("light")) { cargo += empty; bonus.push({ permit: "light", cargo: empty }); }

  const [sx, sy] = dockCell(dock);
  let beams = [{ x: sx, y: sy, d: dock.side, c: "w", m: 1 }], t = 0;
  if (s.twin) { const back = facing(dock), [x, y] = dockCell(back); beams.push({ x, y, d: back.side, c: "w", m: 1, two: 1 }); }
  while (beams.length && t < 500) {
    const next = [];
    for (const b of beams) {
      const i = at(b.x, b.y), key = i + "|" + b.d + b.c + (b.two ? "2" : "");   // the two headlights never stop each other
      if (seen.has(key)) continue;
      seen.add(key);
      const cell = cells[i], outs = []; let wall = (!!cell?.wall || shut.has(i)) && !gone.has(i);
      if (wall && ram && !b.two) { ram = false; wall = false; gone.add(i); chain += RAM_CHAIN; events.push({ t, k: "smash", i, d: b.d, c: b.c, add: RAM_CHAIN }); }
      if (wall && !has("night")) { events.push({ t, k: "wall", i, d: b.d, c: b.c }); continue; }
      if (wall) { let add = WALL_CHAIN + (can("ram") && !b.two && !walls++ ? RAM_CHAIN : 0); if (b.two) add = 0; chain += add; events.push({ t, k: "through", i, d: b.d, c: b.c, add }); }   // night shift. The Ram Beam breaks nothing then, but still pays for the first wall
      let c = b.c, m = b.m; const hue = c === "w" && can("heat") ? "r" : c;   // Heat Beam: white light counts as red
      if (cell?.crate && cell.ice && !thawed.has(i) && hue !== "r" && !can("heat")) {   // ice: the first hit only thaws it, unless the light is red
        thawed.add(i); if (!b.two) mine.add(i); events.push({ t, k: "thaw", i, d: b.d, c }); outs.push([b.d, c]);
      } else if (cell?.crate) {
        let v = cell.v * m;
        if (cell.crate === hue && hue !== "w") v *= 2;
        if (has("customs")) v = c === "w" ? 0 : v * 2;
        v = Math.ceil(worth(i, v)); const free = cell.ice && !b.two && !mine.has(i) && thawed.has(i) && hue !== "r"; if (!b.two) mine.add(i); if (!free) m = 1;   // free: the second headlight thawed it, so the main light is paid early and keeps its double
        cargo += v; if (v || !b.two) litCrates.add(i);
        events.push({ t, k: "crate", i, d: b.d, c, v, match: cell.crate === hue && hue !== "w" });
        outs.push([b.d, c]);
      } else if (cell?.glass) {
        const g = cell.glass;
        let add = g === "express" ? 3 : g === "prism" || g === "cross" ? 2 : 1, pay = 0, to = null;
        if (g === "convoy") add += DX.reduce((n, dx, k) => n + (inside(b.x + dx, b.y + DY[k]) && cells[at(b.x + dx, b.y + DY[k])]?.glass ? 1 : 0), 0);
        if (g === "back" && has("backhaul")) add += BACK_CHAIN;
        if (has("bulk")) add += count[g] - 1;
        if (has("fragile")) add += FRAGILE_CHAIN;
        if (b.two) add = 0;                                  // the second headlight brings cargo, not multiplier
        first.add(i);
        if (g === "mirror") outs.push([TURN[cell.rot][b.d], c]);
        else if (g === "splitter") {
          outs.push([(b.d + 3) % 4, c], [(b.d + 1) % 4, c]);
          if (has("split")) outs.push([b.d, c]);
        } else if (GLASS[g].lens) { c = GLASS[g].lens; outs.push([b.d, c]); }
        else if (g === "prism") {
          if (c === "w") ["r", "g", "b"].forEach((q, k) => outs.push([(b.d + 3 + ((k + cell.rot) % 3)) % 4, q]));
          else outs.push([b.d, c]);
        } else if (g === "back") { outs.push([(b.d + 2) % 4, c]); if (has("backhaul")) outs.push([b.d, c]); }
        else if (g === "cross") {
          if (mates.has(i)) to = mates.get(i);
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
          step(next, events, mx, my, b.d, c, m, t, wrap, b.two);
          continue;
        }
      } else {
        if (!wall && events.at(-1)?.k !== "smash") events.push({ t, k: "pass", i, d: b.d, c });
        outs.push([b.d, c]);
      }
      for (const [d, col] of outs) {
        events.push({ t, k: "out", i, d, c: col });
        step(next, events, b.x, b.y, d, col, m, t, wrap, b.two);
      }
    }
    beams = next; t++;
  }
  // Fog Lamp: crates right beside the light, but not in it, pay half.
  if (can("fog")) {
    const near = new Map(); for (const e of events) if (/pass|glass|crate|through|smash|thaw/.test(e.k)) { const x = e.i % SIZE, y = Math.floor(e.i / SIZE); DX.forEach((dx, d) => { const X = x + dx, Y = y + DY[d], j = at(X, Y); if (inside(X, Y) && cells[j]?.crate && !cells[j].ice && (!shut.has(j) || gone.has(j) || has("night")) && !litCrates.has(j) && !near.has(j)) near.set(j, e.t); }); }
    for (const [i, t] of near) { const v = Math.ceil(worth(i, cells[i].v / 2)); cargo += v; events.push({ t, k: "fog", i, v }); } events.sort((a, b) => a.t - b.t);
  }
  let factor = 1;
  if (has("jit")) factor = isLastShot(s) ? 3 : 0.5;
  if (plan.half) factor /= 2;
  const ends = events.filter(e => e.k === "exit" || e.k === "wall").length;   // how many beams the shot ends in
  const total = Math.max(1, Math.ceil(chain * factor));
  return { events, cargo, rawChain: chain, chain: total, factor, score: cargo * total, ticks: t, bonus, glassHit: [...first], litCrates: [...litCrates], thawed: [...thawed].filter(i => cells[i].ice), broken: [...gone], ends };
}
function step(next, events, x, y, d, c, m, t, wrap, two) {
  let nx = x + DX[d], ny = y + DY[d];
  if (!inside(nx, ny)) {
    if (!wrap.left || two) { events.push({ t, k: "exit", i: at(x, y), d, c }); return; }   // the second headlight never uses up the one free pass
    nx = (nx + SIZE) % SIZE; ny = (ny + SIZE) % SIZE; wrap.left--;
    events.push({ t: t + 1, k: "in", i: at(nx, ny), d, c });
  }
  next.push({ x: nx, y: ny, d, c, m, two });
}

/* ---------- A run ---------- */
// phase: "play" | "won" (order beaten, coins shown) | "missed" (a bonus fight lost) | "shop" | "map" (choose the next area) | "lost" | "champion"
// start: the powers owned, a colon, then the powers taken along, one letter each. "*" for the owned ones opens every area.
export const startText = ({ own = [], powers = [], fair, easy }) => `${fair ? "*" : POWERS.filter(p => own.includes(p)).map(p => LETTER[p]).join("")}:${POWERS.filter(p => powers.includes(p)).map(p => LETTER[p]).join("")}${easy ? ":e" : ""}`;
export function readStart(text = "") {
  const [a = "", b = "", mode, more] = String(text).split(":"), list = q => POWERS.filter(p => q.includes(LETTER[p])), fair = a === "*", own = fair ? [] : list(a), powers = list(b);
  return more !== undefined || (mode !== undefined && mode !== "e") || (!fair && a.length !== own.length) || b.length !== powers.length || powers.length > CARRY || (!fair && powers.some(p => !own.includes(p))) ? null : { own, powers, fair, easy: mode === "e" };
}
export function newRun(seed, start = "") {
  const from = readStart(start); if (!from) return null;
  const s = {
    v: RULES_VERSION, seed, order: 0, phase: "play", coins: START_COINS, deck: START_DECK.slice(), permits: [],
    own: from.own, powers: from.powers, fair: from.fair ? 1 : 0, ...(from.easy ? { easy: 1 } : {}), area: "warehouse", route: ["warehouse"], beaten: [], bonus: 0, total: 0, best: 0, fires: 0,
  };
  const r = rng(`${seed}/ray`); s.ray = (s.fair || s.own.length) && r() < 0.4 ? 1 + Math.floor(r() * 2) : 0;   // Runaway Ray stops some runs on the way to the second or third area
  meetBoss(s); return startOrder(s);
}
// A guest boss sometimes stands in, but only once the area's own boss has given up his power. Everyone meets him first.
function meetBoss(s) {
  const A = AREAS[s.area], r = rng(`${s.seed}/guest/${s.area}`), met = s.fair || s.own.includes(A.power); s.boss = met && A.guests.length && r() < (A.guests.length > 1 ? 0.6 : 0.45) ? pick(r, A.guests) : A.boss;
}
export const bossOf = s => (s.bonus ? "ray" : isBoss(s.order) ? s.boss : null);
export const targetAt = (s, order) => (s.easy ? EASY : TARGETS)[order];
export const targetOf = s => s.goal || targetAt(s, s.order - (s.bonus ? 1 : 0));   // goal: only the tutorial sets its own. Ray asks for what the last boss did

function startOrder(s) {
  const tag = s.order + (s.bonus ? "ray" : ""); s.phase = "play"; s.score = 0; s.shot = 0; s.extra = 0; s.swaps = SWAPS; s.placed = 0; s.n = 0;
  s.twin = 0; s.spent = [];                              // spent: powers already used in this order
  s.board = makeBoard(s.seed, s.order, s.bonus ? "ray" : s.area);
  if (s.permits.includes("night")) { const r = rng(`${s.seed}/night/${tag}`), keep = lineOf(s.board.dock)[0]; for (let k = 0; k < NIGHT_WALLS; k++) s.board.cells[pick(r, cellsWhere(s, (c, i) => !c && i !== keep && !s.board.points?.includes(i) && !s.board.hot?.includes(i)))] = { wall: 1 }; }
  s.seen = [];                                           // squares whose crate's colour is known, for the boss that hides colours
  s.cargo = []; s.moved = null;                          // cargo: what waits on the wagons, such as "r20". moved: what left and what came after the last shot
  s.handSize = HAND; s.held = [];                        // held: pieces a boss has taken from the hand until the next shot
  s.pile = shuffle(rng(`${s.seed}/deck/${tag}`), s.deck);
  // Mystery load: one of the first twelve pieces in the pile becomes any glass you like.
  if (s.permits.includes("mystery")) s.pile[Math.floor(rng(`${s.seed}/mystery/${tag}`)() * Math.min(WILD_IN, s.pile.length))] = "any";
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
const rate = (s, i) => (s.plan?.heads ? payOf(s.plan, i) : 1) * (flooded(s) && i >= SIZE * (SIZE - 1) ? 0.5 : 1);   // Cerberus's columns, and the tide
export const worthOf = (s, i) => Math.ceil(s.board.cells[i].v * rate(s, i));   // what a crate pays now, in plain light
// Glass goes on an empty square, or on top of glass from an earlier shot (cell.old), which breaks. Never on jammed glass, nor on the same piece (g), where it would be wasted.
export const covers = (c, g) => !!c?.glass && !!c.old && !c.jam && c.glass !== g;
export const canPlace = (s, i, g) => i >= 0 && i < SIZE * SIZE && (!s.board.cells[i] || covers(s.board.cells[i], g)) && !s.plan?.walls?.includes(i) && !s.plan?.locks?.includes(i);
export const canTurn = (s, i) => { const c = s.board.cells[i]; return !!c?.glass && GLASS[c.glass].rot > 1 && !c.jam; };
const noMirror = s => !!s.plan?.nomirror;
// stock: brings in the new crates. It comes first, except when a row is boarded up: then the crates must keep off the boards.
function makePlan(s, stock = () => {}) {
  const id = bossOf(s), was = s.plan; s.plan = null; if (!id) return stock();
  const mad = s.score >= targetOf(s) / 2, p = { id, mad: mad ? 1 : 0 }; s.plan = p; const boards = (id === "director" ? mad && borrowed(s) : id) === "pallet"; if (!boards) stock();
  MOVES[id](s, p, mad, rng(`${s.seed}/move/${id}/${s.order}/${s.shot}`), was); if (boards) stock();
}
const borrowed = s => { const from = s.beaten.filter(b => b !== "ray"); return from[s.shot % from.length]; };   // the boss the Director copies on this shot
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
  // He leaves the other half of a Cross-dock that is waiting to be placed.
  pinch(s, p, mad, r) { const w = waiting(s); hold(s, p, shuffle(r, s.hand.map((_, k) => k)).filter(k => k !== w).slice(0, Math.min(mad ? 2 : 1, s.hand.length - 1))); },
  // Takes the mirrors in your hand on every other shot. From half health he also takes the newest piece on the board.
  swipes(s, p, mad) {
    if (s.shot % 2 === 0) { p.nomirror = 1; hold(s, p, s.hand.flatMap((g, k) => (g === "mirror" ? [k] : []))); }
    if (mad) { const i = cellsWhere(s, c => c?.glass).sort((a, b) => s.board.cells[b].n - s.board.cells[a].n)[0]; if (i !== undefined) { p.nest = s.board.cells[i].glass; p.from = i; s.board.cells[i] = null; } }
  },
  midnight(s, p, mad) { p.dark = 1; if (mad) p.short = 2; },
  // Bricks up empty squares for the rest of the order. Never the first two in front of the train.
  brick(s, p, mad, r) { const keep = lineOf(s.board.dock).slice(0, 2), free = cellsWhere(s, (c, i) => !c && !keep.includes(i)); p.bricks = free.length > 9 ? shuffle(r, free).slice(0, mad ? 2 : 1) : []; for (const i of p.bricks) s.board.cells[i] = { wall: 1, brick: 1 }; },
  // Three heads, three columns. The lit one moves on each shot; from half health the columns change too.
  cerberus(s, p, mad, r, was) {
    const full = x => [0, 1, 2, 3, 4].some(y => s.board.cells[at(x, y)]?.crate); if (was?.heads && !mad) { p.heads = was.heads; p.lit = (was.lit + 1) % 3; return; }
    const cols = shuffle(r, [0, 1, 2, 3, 4]), first = cols.find(x => full(x) && !(was?.heads && was.heads[was.lit] === x)) ?? cols[0]; p.heads = [first, ...cols.filter(x => x !== first).slice(0, 2)].sort(); p.lit = p.heads.indexOf(first);
  },
  // Freezes two crates; from half health, every crate in the fullest row.
  ymir(s, p, mad, r) {
    const bare = cellsWhere(s, c => c?.crate && !c.ice); p.ice = shuffle(r, bare).slice(0, 2);
    if (mad) { const n = [0, 1, 2, 3, 4].map(y => bare.filter(i => Math.floor(i / SIZE) === y).length), most = Math.max(...n); if (most) { p.row = pick(r, [0, 1, 2, 3, 4].filter(y => n[y] === most)); p.ice = bare.filter(i => Math.floor(i / SIZE) === p.row); } }
    p.ice.sort((a, b) => a - b); for (const i of p.ice) s.board.cells[i].ice = 1;
  },
  // Every other shot counts for half. From half health he also borrows a move from a boss beaten on this run.
  director(s, p, mad, r, was) { if (s.shot % 2 === 0) p.half = 1; const as = borrowed(s); if (mad && as) { p.as = as; MOVES[p.as](s, p, false, r, was); } },
  // The train rolls along its side after this shot, past any walls.
  ray(s, p, mad) { rollOn(s, p, mad); },
};
function rollOn(s, p, two) { const d = { ...s.board.dock }; for (let k = two ? 2 : 1; k > 0; k--) do d.i = (d.i + 1) % SIZE; while (s.board.cells[at(...dockCell(d))]?.wall); p.dock = d; }

const room = s => s.handSize - s.hand.length - s.held.length;   // the hand never goes over five, counting what a boss holds
// Which card in the hand is the other half of the Cross-dock that is alone on the board, or -1.
export const waiting = s => (loneCross(s.board.cells) < 0 ? -1 : s.hand.indexOf("cross"));
// What placing a card costs: one of the three placements, or nothing for the second half of a pair.
export const costOf = (s, g) => (g === "cross" && loneCross(s.board.cells) >= 0 ? 0 : 1);
export const canPick = (s, k) => !!s.hand[k] && s.placed + costOf(s, s.hand[k]) <= PLACE_MAX;
// While one half is alone, the other comes to the hand in place of a normal draw: from the pile, or a new one.
// first: it has just been placed, so it always gets its partner. Later on, only a half made with Mystery load (wild) can get a new one.
function partner(s, first) {
  const i = loneCross(s.board.cells); if (i < 0 || room(s) < 1 || s.hand.includes("cross") || (!first && s.held.includes("cross"))) return;
  const k = s.pile.indexOf("cross"); if (k >= 0) s.pile.splice(k, 1); else if (first) s.board.cells[i].wild = 1; else if (!s.board.cells[i].wild) return; s.hand.push("cross");
}
// Writes down who belongs to whom, so a pair stays together when another half breaks. Both halves count as made with Mystery load if one was.
function couple(s) { const { cells } = s.board; for (const [i, j] of matesOf(cells)) if (i < j) { const a = cells[i], b = cells[j]; a.pair = b.pair = Math.min(a.n, b.n); if (a.wild || b.wild) a.wild = b.wild = 1; } }
function refill(s) { partner(s); while (room(s) > 0 && s.pile.length) s.hand.push(s.pile.shift()); }

export function makeShop(s) {
  const k = s.shop?.rolls || 0, r = rng(`${s.seed}/shop/${s.order}/${k}`);
  const glass = shuffle(r, GLASS_IDS.filter(g => g !== "mirror")).slice(0, 3);
  if (r() < 0.15) glass[2] = "mirror";
  const permits = shuffle(r, PERMIT_IDS.filter(p => !s.permits.includes(p))).slice(0, 2);
  return { rolls: k, scraps: s.shop?.scraps || 0, items: [...glass.map(id => ({ kind: "glass", id, cost: GLASS[id].cost })), ...permits.map(id => ({ kind: "permit", id, cost: PERMITS[id].cost }))] };
}
// The piece to suggest removing: a mirror while there are more than two, else the plain starting piece there is most of. Taking out a mirror helped most in trial runs (docs/balance.md).
export const weakest = deck => { const n = g => deck.filter(q => q === g).length; return n("mirror") > 2 ? "mirror" : ["green", "blue", "red", "splitter", "mirror"].filter(n).sort((a, b) => n(b) - n(a))[0] || deck[0]; };
export const sellPrice = id => Math.max(1, Math.floor(PERMITS[id].cost / 2));

const clone = s => JSON.parse(JSON.stringify(s));
export const facing = dock => ({ side: (dock.side + 2) % 4, i: dock.i });
// Switch Key: the train comes in on another side, at the same place or the next one with no wall in front.
export function dockAt(s, side) { for (let k = 0; k < SIZE; k++) { const d = { side, i: (s.board.dock.i + k) % SIZE }, c = at(...dockCell(d)); if (!s.board.cells[c]?.wall && !s.plan?.walls?.includes(c)) return d; } return null; }
export const canUse = (s, p) => s.phase === "play" && s.powers.includes(p) && !s.spent.includes(p);

// Moves are short arrays, so a whole run is small enough to send with a score:
// ["p",hand,cell,(glass)] place  ["t",cell] turn  ["s"] swap  ["f"] fire  ["o"] open shop
// ["b",item] buy  ["r"] new stock  ["x",deck index] scrap  ["v",permit index] sell  ["n"] next order  ["g",area] go to an area
// ["k",side] Switch Key  ["w"] Twin Headlight
export function act(state, move) {
  const s = clone(state), [k, a, b, c] = move;
  if (s.phase === "play") {
    if (k === "p") {
      let g = s.hand[a]; const h = g;
      if (!g) return null;
      if (g === "any") { if (!GLASS[c] || (c === "mirror" && noMirror(s))) return null; g = c; }
      const cost = costOf(s, g); if (s.placed + cost > PLACE_MAX || !canPlace(s, b, g)) return null;
      s.hand.splice(a, 1);
      s.board.cells[b] = { glass: g, rot: 0, n: s.n++, ...(g === "safety" ? { stock: 0 } : {}), ...(g === "cross" && h === "any" ? { wild: 1 } : {}), ...(s.plan?.cols?.includes(b % SIZE) ? { jam: 1 } : {}) };
      couple(s); if (cost && g === "cross") partner(s, true); s.placed += cost; s.turn.push(move);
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
      const old = s.hand, w = waiting(s), stays = (g, k) => g === "any" || k === w, back = old.filter((g, k) => !stays(g, k));   // the other half of a Cross-dock waits in the hand
      if (!back.length) return null; s.hand = old.filter(stays); partner(s);
      while (s.hand.length < old.length && s.pile.length) s.hand.push(s.pile.shift());
      s.pile.push(...back);
      while (s.hand.length < old.length && s.pile.length) s.hand.push(s.pile.shift());
      s.swaps--; s.turn = [];
      return s;
    }
    if (k === "k") {
      const d = canUse(s, "key") && a >= 0 && a < 4 && a !== s.board.dock.side ? dockAt(s, a) : null; if (!d) return null;
      s.board.dock = d; s.spent.push("key"); if (s.plan?.dock) rollOn(s, s.plan, s.plan.mad && !s.plan.as); s.turn.push(move); return s;
    }
    if (k === "w") { if (!canUse(s, "twin")) return null; s.twin = 1; s.spent.push("twin"); s.turn.push(move); return s; }
    if (k === "f") return fire(s);
    return null;
  }
  if (s.phase === "won" || s.phase === "missed") {
    if (k !== "o") return null; if (s.bonus) { s.bonus = 0; return startOrder(s); }
    s.phase = "shop"; s.shop = null; s.shop = makeShop(s);
    return s;
  }
  if (s.phase === "shop") {
    if (k === "b") {
      const it = s.shop.items[a];
      if (!it || it.sold || it.cost > s.coins || (it.kind === "permit" && s.permits.length >= PERMIT_MAX)) return null;
      s.coins -= it.cost; it.sold = 1;
      if (it.kind === "glass") s.deck.push(...(it.id === "cross" ? ["cross", "cross"] : [it.id])); else { s.permits.push(it.id); if (it.id === "backhaul") s.deck.push(...Array(BACK_LANES).fill("back")); }   // backhaul comes with a return lane
      return s;
    }
    if (k === "r") { if (s.coins < rerollCost(s)) return null; s.coins -= rerollCost(s); s.shop.rolls++; s.shop = makeShop(s); return s; }
    if (k === "x") {
      if (s.coins < SCRAP_COST || s.deck.length <= 8 || !(a >= 0 && a < s.deck.length) || s.shop.scraps >= 1) return null;
      const g = s.deck[a]; s.coins -= SCRAP_COST; s.deck.splice(a, 1); if (g === "cross" && s.deck.includes("cross")) s.deck.splice(s.deck.indexOf("cross"), 1); s.shop.scraps++; return s;   // a pair is bought and removed together
    }
    if (k === "v") { const p = s.permits[a]; if (!p) return null; s.permits.splice(a, 1); s.coins += sellPrice(p); return s; }
    if (k === "n") { s.shop = null; if (s.order % 3 === 2) { s.phase = "map"; return s; } s.order++; return startOrder(s); }
  }
  if (s.phase === "map" && k === "g") {
    if (!nextAreas(s).includes(a)) return null;
    s.order++; s.area = a; s.route.push(a); meetBoss(s); s.bonus = s.ray === zoneOf(s.order) ? 1 : 0; return startOrder(s);
  }
  return null;
}

// Crates that were lit leave for the train, and as many arrive with the same colours and values. They keep off glass, walls, boards,
// the squares just lit and marked squares, unless there is no other room, and leave ways to build: KEEP empty squares stay open on the light's path.
export const KEEP = 3;
function arrive(s, goods, lit) {
  const { cells } = s.board, r = rng(`${s.seed}/cargo/${s.order}${s.bonus ? "ray" : ""}/${s.shot}`), shut = i => s.plan?.walls?.includes(i) || s.plan?.locks?.includes(i), marked = i => s.board.hot?.includes(i) || s.board.points?.includes(i);
  const beam = simulate(s).events, path = new Set(beam.map(e => e.i)), near = new Set(), left = goods.slice();
  for (const e of beam) if (e.k === "pass" && !shut(e.i)) for (const d of [e.d + 1, e.d + 3]) for (let x = e.i % SIZE + DX[d % 4], y = Math.floor(e.i / SIZE) + DY[d % 4]; inside(x, y) && !cells[at(x, y)]?.wall && !cells[at(x, y)]?.glass && !shut(at(x, y)); x += DX[d % 4], y += DY[d % 4]) near.add(at(x, y));   // squares one mirror could reach
  if (s.due?.length) { for (const i of s.due.shift()) { const { c, v } = left.shift(); cells[i] = { crate: c, v }; s.moved.in.push(i); } }   // only the tutorial says where they go
  let open = [...path].filter(i => !cells[i] && !shut(i)).length;
  const clear = i => !shut(i) && !lit.has(i) && !marked(i), beside = i => s.powers.includes("fog") && DX.some((dx, d) => { const x = i % SIZE + dx, y = Math.floor(i / SIZE) + DY[d]; return inside(x, y) && path.has(at(x, y)); });   // the Fog Lamp pays for crates beside the light, so they don't land there for free
  [i => clear(i) && near.has(i) && !beside(i), i => clear(i) && !beside(i), clear, i => !shut(i) && !lit.has(i), i => !shut(i), () => true].forEach((fits, k) => {
    for (const i of shuffle(r, cellsWhere(s, (c, q) => !c && fits(q)))) { if (!left.length) return; if (path.has(i)) { if (k < 5 && open <= KEEP) continue; open--; } const { c, v } = left.shift(); cells[i] = { crate: c, v }; s.moved.in.push(i); }
  });
  s.seen = [...s.seen.filter(i => cells[i]?.crate && !s.moved.in.includes(i)), ...s.moved.in];
}

function fire(s) {
  const res = simulate(s), { cells } = s.board, has = p => s.permits.includes(p), plan = s.plan;
  s.score += res.score; s.total += res.score; s.best = Math.max(s.best, res.score); s.fires++;
  for (const c of cells) if (c?.glass === "safety") c.stock += SAFETY_STEP;
  if (has("fragile")) for (const i of res.glassHit) cells[i] = null;
  for (const i of res.thawed) delete cells[i].ice; for (const i of res.broken) if (cells[i]?.wall) cells[i] = null;
  s.twin = 0;
  s.seen = [...new Set([...s.seen, ...res.litCrates])];
  const lit = new Set(res.events.map(e => e.i)), fogged = new Set(res.events.filter(e => e.k === "fog").map(e => e.i)), out = [...lit].filter(i => res.litCrates.includes(i) || fogged.has(i)).map(i => ({ i, c: cells[i].crate, v: cells[i].v }));   // crates the Fog Lamp paid for go too
  s.moved = { out, in: [] };
  s.shot++; s.placed = 0; s.turn = [];
  s.last = { score: res.score, cargo: res.cargo, chain: res.chain };
  if (s.score >= targetOf(s)) {
    const left = Math.max(0, shotsAllowed(s) - s.shot);
    s.reward = { base: s.bonus ? BONUS : REWARD[s.order % 3], shots: left * SHOT_BONUS, left };
    s.coins += s.reward.base + s.reward.shots; s.phase = "won";
    if (bossOf(s)) s.beaten.push(bossOf(s));
    if (!s.bonus && isBoss(s.order)) {
      const p = AREAS[s.area].power; if (p && !s.fair && !s.own.includes(p)) { s.own.push(p); if (s.powers.length < CARRY) s.powers.push(p); }   // a new power works at once
      if (s.order === LAST || (zoneOf(s.order) === 2 && !opened(s, "tower"))) s.phase = "champion";
    }
    return s;
  }
  if (s.shot >= shotsAllowed(s)) {
    if (has("overtime")) { s.permits.splice(s.permits.indexOf("overtime"), 1); s.extra = 1; s.usedOvertime = s.order + 1; }
    else { s.phase = s.bonus ? "missed" : "lost"; return s; }
  }
  for (const { i, c, v } of out) { cells[i] = null; s.cargo.push(c + v); }
  for (const c of cells) if (c) { delete c.jam; if (c.glass) c.old = 1; }
  // The area's danger: hot squares melt glass, points and the Clock Tower turn it and jam it for one shot.
  for (const i of s.board.hot || []) if (cells[i]?.glass) cells[i] = null;
  for (const i of s.board.turn ? cells.keys() : s.board.points || []) if (canTurn(s, i)) { cells[i].rot = (cells[i].rot + 1) % GLASS[cells[i].glass].rot; cells[i].jam = 1; }
  if (plan?.dock) s.board.dock = plan.dock;
  s.hand.push(...s.held); s.held = [];
  if (plan?.nest && res.ends >= 3) { if (room(s) > 0) s.hand.push(plan.nest); else s.pile.unshift(plan.nest); }   // three beams win the stolen piece back; with a full hand it is the next one drawn
  couple(s); refill(s); makePlan(s, () => arrive(s, out, lit));
  return s;
}

// Undo is worked out by replaying the turn from its start, so it can never leave anything behind.
export function replay(seed, moves, start) {
  let s = newRun(seed, start); if (!s) return null;
  for (const m of moves) { const n = act(s, m); if (!n) return null; s = n; }
  return s;
}
export function canUndo(s) { return s.phase === "play" && s.turn.length > 0; }

/* ---------- Challenge codes ---------- */
const ABC = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"; // no I, L, O or U, so codes are easy to read out
const enc = (n, len) => { let s = ""; for (let i = 0; i < len; i++) { s = ABC[n % 32] + s; n = Math.floor(n / 32); } return s; };
const dec = s => { let n = 0; for (const ch of s) { const v = ABC.indexOf(ch); if (v < 0) return NaN; n = n * 32 + v; } return n; };
export function seedFrom(n) { return enc(n % 1073741824, 6); }
// Daily runs and challenge codes: every area is open, and everyone has the same two powers. The day's seed picks the daily pair.
const PAIRS = POWERS.flatMap((a, i) => POWERS.slice(i + 1).map(b => [a, b])), seedPair = seed => PAIRS[hash(seed + "/pair") % PAIRS.length];
export const dailyStart = seed => startText({ fair: 1, powers: seedPair(seed) });
// A code holds the boards, the score to beat, and the two powers its maker had (filled up from the seed if there were fewer).
export function challengeCode(seed, score, powers = []) {
  const two = [...new Set([...powers, ...seedPair(seed)])].slice(0, 2), body = seed + enc(Math.min(score, 1073741823), 6) + enc(PAIRS.findIndex(p => two.every(q => p.includes(q))), 1);
  return `${body.slice(0, 6)}-${body.slice(6, 12)}-${body[12]}${enc(hash("bf" + RULES_VERSION + body) % 1024, 2)}`;
}
export function readCode(text) {
  const t = String(text).toUpperCase().replace(/O/g, "0").replace(/[IL]/g, "1").replace(/[^0-9A-Z]/g, "");
  if (t.length === 14 && !Number.isNaN(dec(t))) return { old: 1 };   // from a version with other rules
  if (t.length !== 15) return null;
  const body = t.slice(0, 13), score = dec(body.slice(6, 12)), pair = PAIRS[dec(body[12])];
  const from = v => enc(hash("bf" + v + body) % 1024, 2) === t.slice(13); if (!from(RULES_VERSION)) for (let v = 4; v < RULES_VERSION; v++) if (from(v)) return { old: 1 };
  if (!from(RULES_VERSION) || Number.isNaN(score) || Number.isNaN(dec(body.slice(0, 6))) || !pair) return null;
  return { seed: body.slice(0, 6), score, start: startText({ fair: 1, powers: pair }) };
}
export const dailySeed = day => seedFrom(hash("bright-freight/daily/" + RULES_VERSION + "/" + day));
