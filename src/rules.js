// Bright Freight rules. Pure logic: no screen, no sound, no clock, no Math.random.
// Everything is worked out from the seed and the list of moves, so any run can be replayed.

export const RULES_VERSION = 19;
export const SIZE = 6;
export const ORDERS = 15;                // five areas of three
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
  prism:    { cost: 6, rot: 3 },
  express:  { cost: 4, rot: 1 },
  double:   { cost: 4, rot: 1 },
  back:     { cost: 3, rot: 1 },
  cross:    { cost: 4, rot: 1 },
  safety:   { cost: 3, rot: 1 },
  convoy:   { cost: 4, rot: 1 },
  flare:    { cost: 3, rot: 1 },         // from here on: won by travelling, see TRACK
  signal:   { cost: 4, rot: 1 },
  weigh:    { cost: 5, rot: 1 },
  dye:      { cost: 4, rot: 1 },
  lantern:  { cost: 4, rot: 1 },
  header:   { cost: 10, rot: 1, rare: 1 },   // exclusive: only in the showcase, see HEADER_IN
};
// Polished glass is written with a plus, such as "mirror+". It gives POLISH more multiplier each time light hits it.
export const POLISH = 4;
export const base = g => (g ? g.replace("+", "") : g), shiny = g => !!g && g.endsWith("+"), isRare = id => !!(PERMITS[id] || GLASS[base(id)])?.rare;
export const GLASS_IDS = Object.keys(GLASS);
// Action cards. They go in the deck with the glass, but do something the moment they are played: ["a", card, square]. on: what has to be tapped.
// They cost no placement, only their room in the hand, and come back with the next order.
export const ACTIONS = { whistle: { cost: 3 }, coal: { cost: 4 }, crane: { cost: 4, on: "crate" }, repair: { cost: 4, on: "glass" }, lever: { cost: 3 }, relief: { cost: 4 } };
export const ACTION_IDS = Object.keys(ACTIONS), isAction = g => !!ACTIONS[g];
export const DRAW = 2, COAL = 6, LOAD = 20, RELIEF = 2;   // whistle, coal, crane, relief
export const START_ACTIONS = ["whistle", "coal"];

export const PERMITS = {
  night:    { cost: 6 },
  jit:      { cost: 7 },
  ftl:      { cost: 4 },
  wrap:     { cost: 8 },
  customs:  { cost: 5 },
  fragile:  { cost: 7 },
  bulk:     { cost: 7 },
  light:    { cost: 5 },
  backhaul: { cost: 4 },
  split:    { cost: 6 },
  overtime: { cost: 13 },
  mystery:  { cost: 10 },
  savings:  { cost: 4 },
  thin:     { cost: 6 },
  spectrum: { cost: 6 },
  returns:  { cost: 5 },
  trophy:   { cost: 6 },
  round:    { cost: 6 },
  ticket:   { cost: 14, rare: 1 },       // from here on: only in the showcase, see RARE_IN
  glazier:  { cost: 15, rare: 1 },
  heavy:    { cost: 16, rare: 1 },
  crew:     { cost: 18, rare: 1 },
  boiler:   { cost: 20, rare: 1 },
};
export const PERMIT_IDS = Object.keys(PERMITS);

// Bosses. Each makes a move at the start of every shot, before any glass is placed, and a second one from half health.
export const BOSSES = ["pallet", "spike", "pinch", "cerberus", "ymir", "director", "swipes", "brick", "midnight", "ray", "oak"];
// Beasts of the line. They wait on the hard way at a fork, one shot-by-shot trick each, and never block the way.
export const BEASTS = ["griffin", "stormbird", "undertow", "wyrm", "bison", "golem", "creeper", "watcher"];

// Lamp parts. Each area's boss gives up his for the rest of the run, and one that has been won before can ride along from the start.
// The letters are used in saved scores.
export const POWERS = ["ram", "key", "fog", "heat", "twin", "arm", "ghost", "hook"];
const LETTER = { ram: "r", key: "k", fog: "f", heat: "h", twin: "t", arm: "a", ghost: "g", hook: "c" };
// The nine areas. guests: other bosses that sometimes stand in. beasts: who may be met on the hard way.
export const AREAS = {
  warehouse: { boss: "pallet", guests: ["swipes"], power: "ram" },
  yard:      { boss: "spike", guests: ["swipes"], power: "key", beasts: ["griffin", "stormbird"] },
  harbour:   { boss: "pinch", guests: [], power: "fog", beasts: ["undertow"] },
  forge:     { boss: "cerberus", guests: [], power: "heat", beasts: ["wyrm"] },
  pass:      { boss: "ymir", guests: [], power: "twin", beasts: ["bison"] },
  tower:     { boss: "director", guests: [], beasts: ["watcher", "stormbird"] },
  quarry:    { boss: "brick", guests: [], power: "arm", beasts: ["golem"] },
  tunnel:    { boss: "midnight", guests: [], power: "ghost", beasts: ["creeper"] },
  timber:    { boss: "oak", guests: ["swipes"], power: "hook" },
};
export const AREA_IDS = Object.keys(AREAS);
// A run goes through one area of each leg. Every area is always open, and every line leads to the Clock Tower.
export const LEGS = [["warehouse", "timber"], ["yard", "harbour"], ["forge", "pass"], ["quarry", "tunnel"], ["tower"]];
export const legOf = area => LEGS.findIndex(l => l.includes(area));

export const TARGETS = [120, 180, 200, 600, 700, 850, 1700, 2000, 2500, 3900, 4700, 5700, 6900, 8200, 10000];
export const EASY = [70, 110, 120, 300, 350, 430, 750, 900, 1150, 1600, 1900, 2300, 2700, 3100, 3500];   // the Relaxed ride

// Engines: what a run starts with. deck: the glass. permit: one that comes with it. Old Reliable is there from the beginning.
export const ENGINES = {
  old:    { letter: "s", deck: ["mirror", "mirror", "mirror", "mirror", "mirror", "splitter", "splitter", "red", "green", "blue", "express", "double"] },
  paint:  { letter: "p", deck: ["mirror", "mirror", "mirror", "mirror", "splitter", "prism", "red", "red", "green", "green", "blue", "blue"], permit: "customs" },
  echo:   { letter: "e", deck: ["mirror", "mirror", "mirror", "mirror", "splitter", "back", "back", "back", "cross", "cross", "red", "express"], permit: "backhaul" },
  convoy: { letter: "c", deck: ["mirror", "mirror", "mirror", "mirror", "splitter", "splitter", "convoy", "convoy", "convoy", "red", "blue", "double"], permit: "bulk" },
  beacon: { letter: "b", deck: ["mirror", "mirror", "mirror", "mirror", "splitter", "lantern", "lantern", "lantern", "red", "blue", "double", "express"], permit: "light" },
  rocket: { letter: "f", deck: ["mirror", "mirror", "mirror", "mirror", "splitter", "splitter", "flare", "flare", "flare", "green", "double"], permit: "thin" },
};
export const ENGINE_IDS = Object.keys(ENGINES);
export const START_DECK = ENGINES.old.deck;
// What travelling opens, for good: [kilometres in all, kind, id]. Every order shipped is KM kilometres, won or lost.
export const KM = 10;
export const TRACK = [
  [40, "glass", "flare"], [90, "permit", "savings"], [150, "perk", "purse"], [230, "engine", "paint"], [320, "glass", "signal"], [420, "permit", "thin"], [530, "perk", "regular"],
  [650, "engine", "echo"], [780, "glass", "weigh"], [920, "permit", "spectrum"], [1070, "glass", "dye"], [1230, "permit", "returns"], [1400, "engine", "convoy"],
  [1580, "glass", "lantern"], [1770, "permit", "trophy"], [1970, "engine", "beacon"], [2180, "perk", "spare"], [2400, "permit", "round"], [2650, "engine", "rocket"],
];
// A harder ride covers more ground, so that the last thing on TRACK opens at about the time the climb is finished. The endless ride counts as the top level.
export const KM_UP = 2, kmOf = s => KM + KM_UP * (s.endless ? LEVELS : s.level || 0);
export const openAt = km => TRACK.filter(q => km >= q[0]).length;
const ready = (open, kind, id) => TRACK.findIndex(q => q[1] === kind && q[2] === id) < open;   // -1, so always ready, for what was there from the beginning
const perk = (open, id) => ready(open, "perk", id);   // purse: more coins at the start. regular: the first new stock in each shop is free. spare: one more swap in each order. Without them, the wider choice made good permits rarer and runs harder
// What Mystery load can become. Its glass adds no multiplier, so pieces that are there for their multiplier are left out.
const ONLY_CHAIN = ["express", "flare", "convoy", "signal", "weigh"];
export const wildPool = open => glassPool(open).filter(g => !ONLY_CHAIN.includes(g));
export const glassPool = open => GLASS_IDS.filter(g => !GLASS[g].rare && ready(open, "glass", g)), permitPool = open => PERMIT_IDS.filter(p => !PERMITS[p].rare && ready(open, "permit", p)), engineList = open => ENGINE_IDS.filter(e => ready(open, "engine", e));
// The Timetable: harder rides, opened one at a time by beating the Director. Each keeps the rules of the ones before it.
export const LEVELS = 6;
export const LEVEL_UP = 1.25, LEVEL_END = 1.5;   // 1: higher targets. 6: higher again. Between: 2 one swap less, 3 dearer shops, 4 one more wall, 5 two more mirrors

export const START_COINS = 3, PURSE = 3;
// Special orders (3.2): short runs with one strange rule each, opened by the first win. They are played for a medal and never touch the leaderboards, the climb or the distance.
// letter: the ride in the start text. orders: which orders of an ordinary ride it is made of, in turn, for the board, the shop and the prizes; tg: their targets. who: the boss or beast of each. deck, permits, coins: what a run starts with.
// ban: what never turns up. dark: no crate shows its colour. match: what a match pays. shots, swaps, place: how many. power: every shot's multiplier. frail: all glass breaks. red: every crate is red, and only red light pays.
// kit: the deck and permits come from the seed. poor: no coins and no shops. thin: half the crates; load: times their value. wheel: a random hand for every shot. hunt: every second order is a beast with an exclusive permit.
const SIX = [0, 3, 5, 6, 9, 14];
export const SPECIALS = {
  dark:   { letter: "k", orders: SIX, tg: [200, 800, 1300, 2400, 3700, 4200], coins: 6, dark: 1, match: 4, deck: ["mirror", "mirror", "mirror", "mirror", "splitter", "splitter", "red", "red", "green", "green", "blue", "blue", "prism"], ban: [] },
  bend:   { letter: "n", orders: SIX, tg: [600, 2400, 4000, 5400, 6700, 7400], coins: 6, deck: ["splitter", "splitter", "splitter", "splitter", "prism", "prism", "back", "back", "cross", "cross", "red", "double", "express"], ban: ["mirror", "mystery"] },
  rush:   { letter: "b", orders: [2, 2, 5, 5, 5, 8, 8, 11, 11, 14, 14], who: ["pallet", "oak", "swipes", "spike", "pinch", "cerberus", "ymir", "brick", "midnight", "ray", "director"], tg: [180, 800, 1700, 2300, 2600, 4000, 5800, 8200, 10500, 12500, 13500], coins: 6, deck: ENGINES.old.deck, ban: [] },
  single: { letter: "o", orders: SIX, tg: [200, 600, 850, 1500, 1900, 2000], coins: 6, shots: 1, power: 3, place: 5, swaps: 3, deck: ENGINES.old.deck, ban: ["overtime", "jit", "signal", "safety", "returns", "round"] },
  glass:  { letter: "g", orders: SIX, tg: [250, 750, 1000, 1700, 2700, 3000], coins: 6, frail: 1, place: 5, deck: [...ENGINES.old.deck, "mirror", "splitter", "prism", "convoy"], ban: ["fragile", "returns", "signal", "safety", "thin"] },
  red:    { letter: "r", orders: SIX, tg: [80, 600, 1500, 3400, 5000, 6000], coins: 6, red: 1, deck: ["mirror", "mirror", "mirror", "mirror", "mirror", "splitter", "prism", "prism", "prism", "double", "express", "express"], ban: ["red", "dye", "lantern", "mystery", "customs"] },
  pocket: { letter: "p", orders: SIX, tg: [600, 2000, 2700, 4800, 7000, 8000], coins: 0, poor: 1, kit: 1, deck: [], ban: ["ticket", "savings", "mystery", "boiler", "trophy"] },
  heavy:  { letter: "h", orders: SIX, tg: [500, 1900, 2600, 5000, 7600, 9200], coins: 6, thin: 0.5, load: 3, deck: ENGINES.old.deck, ban: [] },
  wheel:  { letter: "w", orders: SIX, tg: [250, 900, 1100, 4000, 6000, 6800], coins: 8, wheel: 1, swaps: 0, deck: [], ban: ["mystery", "thin", "ftl", "backhaul", "whistle"] },
  hunt:   { letter: "t", orders: [0, 4, 6, 10, 12, 13], tg: [300, 750, 2200, 3200, 4000, 6800], coins: 6, hunt: 1, deck: ENGINES.old.deck, ban: [] },
};
export const SPECIAL_IDS = Object.keys(SPECIALS), spOf = s => SPECIALS[s?.special] || NONE; const NONE = {};
export const isDark = s => !!(s.plan?.dark || spOf(s).dark), ordersIn = s => s.special ? spOf(s).orders.length : ORDERS, stepOf = s => s.special ? s.step : s.order;   // stepOf: how many orders came before this one
const tagOf = s => s.special ? `${s.order}s${s.step}` : s.order, allows = s => id => !spOf(s).ban?.includes(id);   // tagOf: a special order can use the same order twice, and its boards must still differ
export const REWARD = [4, 5, 7];       // order 1, order 2, boss
export const TWICE = 6;                // for a lamp part that is already on the train
export const WILD = 1.2, WILD_COINS = 6;   // a beast: a higher target, for a permit (or coins when there is no room for one)
export const BET = 1.3, BET_COINS = 8;
export const BONUS = 8;                // Runaway Ray's bonus fight
export const SHOT_BONUS = 1;           // each unused shot
export const REROLL_COST = 1;          // one more each time it is used in the same shop
export const rerollCost = s => (perk(s.open, "regular") ? 0 : REROLL_COST) + (s.shop?.rolls || 0);
export const TRADE_COST = 4;           // the trade-in: any one piece for a polished one
export const PRICE_UP = [0, 0, 1, 1, 2];   // the further from home, the dearer the shop. Not on a Relaxed ride
export const RARE_IN = 0.3;            // how often a shop past the first area shows an exclusive permit
export const HEADER_IN = 0.2;          // and how often a Double-header stands among its glass
// The Mainspring (3.6): the Director's second form, on Timetable level 6 only. He asks for KEEPER_END there, and it asks for SPRING.
// SPRING_CARRY: the most of it that the Director's last shot can take in advance. SPRING_PAY: what a crate under its hand pays.
export const SECOND = "mainspring";
export const SPRING = 50000, SPRING_CARRY = 0.25, SPRING_PAY = 2, KEEPER_END = 12500;
// The board's quarters of 3 by 3, clockwise from the top right.
export const inQuarter = (q, i) => { const right = i % SIZE >= SIZE / 2, low = Math.floor(i / SIZE) >= SIZE / 2; return [!low && right, low && right, low && !right, !low && !right][q % 4]; };
// Whether the Director has a second form in this run. solo: a run from 3.5 that was already fighting him, which ends as it began.
export const hasSecond = s => s.level >= LEVELS && !s.easy && !s.endless && !s.special && !s.goal && !s.solo;
export const HOLD = 0.5;               // a boss's first shot: the most of his health it can take
export const SAFETY_STEP = 10;
export const RAM_CHAIN = 5;            // Ram Beam: the wall it breaks
export const WALL_CHAIN = 7;            // night shift: each wall the light goes through
export const NIGHT_WALLS = 2;          // night shift: walls it adds to each order
export const BACK_CHAIN = 5, BACK_LANES = 1;   // backhaul
export const FTL_CHAIN = 12, FRAGILE_CHAIN = 3;
export const FLARE_CHAIN = 8, SIGNAL_STEP = 3, GHOST_CHAIN = 3, THIN_CHAIN = 10, SPECTRUM = 5, DYE_CHAIN = 2, THIN_DECK = 16, RETURN_CHAIN = 3, TROPHY_CHAIN = 5, ROUND_CHAIN = 4, TICKET_COINS = 3, TICKET_MAX = 15, GLAZE_CHAIN = 4, HEAVY_CARGO = 10;
export const EXPRESS_CHAIN = 3, CROSS_CHAIN = 2;
// What the player's permits and the polish add to one piece of glass, each time light hits it: [why, how much]. up: polished. plain: made with Mystery load, so nothing counts.
export const extrasOf = (s, up) => { const on = p => !!s?.permits?.includes(p) && !s.plan?.mute?.includes(p); return [up && ["polish", POLISH], up && on("glazier") && ["glazier", GLAZE_CHAIN], on("fragile") && ["fragile", FRAGILE_CHAIN]].filter(Boolean); };
// The number on a tile that has one: the real one, with polish and permits. null for the rest.
export const gainOf = (s, id, { up = shiny(id), plain, stock = 0 } = {}) => { if (plain) return 0; const n = { express: EXPRESS_CHAIN, flare: FLARE_CHAIN, signal: 1 + stock }[base(id)]; return n === undefined ? null : extrasOf(s, up).reduce((a, q) => a + q[1], n); };
// The two that multiply the multiplier. HEADER: what a Double-header does at each hit. BOIL_FROM and BOIL_STEP: the Runaway boiler, in tenths, so that sums stay exact. TOP: as high as the counters and the leaderboards go.
export const HEADER = 2, BOIL_FROM = 12, BOIL_STEP = 2, TOP = 999999999;
export const steamOf = s => BOIL_FROM + BOIL_STEP * (s.steam || 0);   // tenths
export const HOOK = 2;                 // Crane Hook: what the first crate of each shot pays, times its value
export const LOGS = 2;                 // Timber Camp: hollow logs on each board
export const SKIN = 0.1, BOLT = 3;     // the Stone Giant: shots under this share of the target bounce off. The Stormbird: what a struck crate pays
export const LIGHT_CARGO = 2;          // light touch: cargo for each empty square
export const SAVED = 3;                // savings: more coins for each order shipped
export const DIM = 8;                  // The Midnight Express, from half health: how many squares the light lasts
export const WILD_IN = 18;             // mystery load: which of the first pieces in the pile can be the free choice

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
const ROWS = Array.from({ length: SIZE }, (_, i) => i);
const pick = (r, list) => list[Math.floor(r() * list.length)];
function shuffle(r, list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const at = (x, y) => y * SIZE + x;
export const inside = (x, y) => x >= 0 && y >= 0 && x < SIZE && y < SIZE;
export const LAST = ORDERS - 1;                               // the Director's order
export const zoneOf = order => Math.min(LEGS.length - 1, Math.floor(order / 3));   // how far from home, 0 to 4. The endless ride stays at 4
export const lapOf = order => Math.floor(Math.max(0, order) / ORDERS);   // the endless ride: how many times round, from 0
const legAt = order => Math.floor(order / 3) % LEGS.length;
export const isBoss = order => order % 3 === 2;

// A wall stops all light. A hollow log (0 lies left to right, 1 up and down) lets light through along its length only. d: the way the light goes.
export const stops = (c, d) => !!c?.wall || (c?.log !== undefined && d % 2 !== c.log);
export const lineOf = dock => { const out = []; for (let [x, y] = dockCell(dock); inside(x, y); x += DX[dock.side], y += DY[dock.side]) out.push(at(x, y)); return out; };   // the squares straight ahead of the train
export const flooded = s => !!s.board.tide && (s.shot === 1 || s.shot === 2);   // the tide is in on shots 2 and 3
export const nextAreas = s => LEGS[s.endless ? legAt(s.order + 3) : zoneOf(s.order) + 1] || [];   // where the run can go once this area's boss is beaten

/* ---------- Board ---------- */
// dock: { side, i }. side is the way the light travels as it enters.
export function dockCell(dock) {
  const { side, i } = dock;
  if (side === 0) return [0, i];
  if (side === 2) return [SIZE - 1, i];
  if (side === 1) return [i, 0];
  return [i, SIZE - 1];
}

// Dangers: points and hot are squares, tide floods the bottom row, turn moves all glass, ice sits on crates, rock is where the next one falls,
// and the two tunnel mouths are squares of their own (cell.mouth).
const HEAVY = [0, 2, 4, 5, 5], HUGE = [0, 0, 0, 2, 3];   // by leg: crates worth 20 or more, and 30
function makeBoard(seed, order, area, walls = 1, sp = NONE, tag = order) {
  const zone = zoneOf(order);
  for (let attempt = 0; ; attempt++) {
    const r = rng(`${seed}/board/${tag}/${area}/${attempt}`);
    const cells = Array(SIZE * SIZE).fill(null);
    const dock = { side: Math.floor(r() * 4), i: 1 + Math.floor(r() * (SIZE - 2)) };
    const pallet = area === "warehouse" && order % ORDERS === 2, wallCount = walls;   // King Pallet boards up a row as well, so his own board is emptier
    const open = () => cells.flatMap((c, i) => (c ? [] : [i]));
    const logs = area === "timber" ? LOGS : 0;           // logs take the place of the first wall
    for (let k = logs ? 1 : 0; k < wallCount; k++) cells[pick(r, open())] = { wall: 1 };
    for (let k = 0; k < logs; k++) cells[pick(r, open())] = { log: Math.floor(r() * 2) };
    const crates = Math.ceil((pallet ? 6 : 7 + (zone > 0 ? 1 : 0) + (zone > 2 ? 1 : 0)) * (sp.thin || 1));
    for (let k = 0; k < crates; k++) {
      const plain = r() < [0.4, 0.25, 0.1, 0.1, 0.1][zone];
      const c = plain ? "w" : pick(r, ["r", "g", "b"]);
      const low = open().filter(i => i >= SIZE * (SIZE - 1));
      cells[pick(r, area === "harbour" && k < 2 && low.length ? low : open())] = { crate: sp.red ? "r" : c, v: (k < HUGE[zone] ? 30 : k < HEAVY[zone] ? 20 : 10) * (sp.load || 1) };
    }
    // The light needs room: the first square is free of walls, and the first row in has a crate and two empty squares.
    let [x, y] = dockCell(dock), empty = 0, crate = 0, ok = !stops(cells[at(x, y)], dock.side);
    while (inside(x, y)) {
      const c = cells[at(x, y)];
      if (stops(c, dock.side)) break;
      if (c?.crate) crate++; else if (!c) empty++;
      x += DX[dock.side]; y += DY[dock.side];
    }
    ok = ok && empty >= 2 && crate >= 1;
    if (!ok && attempt <= 200) continue;
    // One marked square is on the light's first line, so the danger is met at once.
    const line = lineOf(dock), marks = n => { const near = shuffle(r, line.filter(i => !cells[i])).slice(0, 1); return [...near, ...shuffle(r, open().filter(i => !near.includes(i))).slice(0, n - 1)].sort((a, b) => a - b); }, board = { cells, dock };
    if (area === "yard") board.points = marks(4); if (area === "forge") board.hot = marks(4); if (area === "harbour") board.tide = 1; if (area === "tower") board.turn = 1;
    if (area === "pass") for (const i of shuffle(r, cells.flatMap((c, k) => (c?.crate ? [k] : []))).slice(0, isBoss(order) ? 0 : 2)) cells[i].ice = 1;   // Ymir brings his own
    // One mouth is on the light's first line, past the first square. The other has room behind it for the light to come out.
    if (area === "tunnel") { const a = line.slice(1).filter(i => !cells[i]), m = a.length ? pick(r, a) : line[1], far = open().filter(i => i !== m && !line.includes(i) && inside(i % SIZE + DX[dock.side], Math.floor(i / SIZE) + DY[dock.side])); if (cells[m] || !far.length) continue; cells[m] = { mouth: 1 }; cells[pick(r, far)] = { mouth: 1 }; }
    return board;
  }
}

/* ---------- The beam ---------- */
const TURN = [
  [3, 2, 1, 0], // "/"  right->up, down->left, left->down, up->right
  [1, 0, 3, 2], // "\"  right->down, down->right, left->up, up->left
];
export function shotsAllowed(s) { return (spOf(s).shots || SHOTS) + (s.extra ? 1 : 0); }
export function isLastShot(s) { return s.shot >= shotsAllowed(s) - 1; }

// Cross-docks work in pairs of twins: plain with plain, polished with polished. cell.pair says which pair a half belongs to. Halves without a partner join up with one of their own kind, in the order they were placed.
// Gives a map from each half to its partner; a half that is alone is not in it.
export function matesOf(cells) {
  const all = cells.flatMap((c, i) => (c?.glass === "cross" ? [i] : [])).sort((a, b) => cells[a].n - cells[b].n), out = new Map(), join = (a, b) => out.set(a, b).set(b, a);
  for (const i of all) if (!out.has(i) && cells[i].pair !== undefined) { const j = all.find(k => k !== i && !out.has(k) && cells[k].pair === cells[i].pair); if (j !== undefined) join(i, j); }
  for (const up of [false, true]) { const lone = all.filter(i => !out.has(i) && !!cells[i].up === up); for (let k = 0; k + 1 < lone.length; k += 2) join(lone[k], lone[k + 1]); } return out;
}
// The half with no partner on the board, or -1. There is never more than one of each kind. up: only the polished one, or only the plain one.
export function loneCross(cells, up) { const m = matesOf(cells); return cells.findIndex((c, i) => c?.glass === "cross" && !m.has(i) && (up === undefined || !!c.up === up)); }

// A shot fired without placing glass or playing a card counts for half, unless there is nothing in the hand, or Full truckload asks for it. did: how many cards were used for this shot.
export const lazy = s => s.did === 0 && !s.goal && s.hand?.length > 0 && !(s.permits.includes("ftl") && !s.plan?.mute?.includes("ftl"));

// Works out one shot. Changes nothing. events are in time order, one tick per square.
export function simulate(s) {
  const sp = spOf(s), plan = s.plan || {}, has = p => s.permits.includes(p) && !plan.mute?.includes(p);   // mute: permits the Rail Creeper has webbed
  const { cells, dock } = s.board, shut = new Set(plan.walls), thawed = new Set(), mine = new Set(), can = p => s.powers.includes(p), gone = new Set();   // shut: boarded up for this shot only. gone: walls the Ram Beam has broken. mine: ice the main light has met
  const worth = (i, v) => v * rate(s, i);
  let ram = can("ram") && !has("night"), walls = 0, hook = can("hook"); const glow = new Set(), again = new Set();   // glow: crates a lantern has lit. again: glass the main light has hit
  const events = [], seen = new Set(), first = new Set(), paid = new Set(), litCrates = new Set();
  const count = {};
  let empty = 0;
  for (const c of cells) { if (!c) empty++; else if (c.glass) count[c.glass] = (count[c.glass] || 0) + 1; }
  const mates = matesOf(cells);
  let cargo = 0, chain = 1;
  const door = cells.flatMap((c, i) => (c?.mouth ? [i] : [])), over = i => (door[0] === i ? door[1] : door[0]); let loads = 0; const hues = new Set();   // loads: crates the main light has lit so far. hues: colours of light that have lit one
  const wrap = { left: has("wrap") && !s.shot ? 1 : 0 };   // wraparound route: only the first beam to leave, and only on an order's first shot (it won far too often)
  const bonus = [];
  if (has("ftl") && s.placed === 0 && s.hand.length + (s.held?.length || 0) >= s.handSize) { chain += FTL_CHAIN; bonus.push({ permit: "ftl", chain: FTL_CHAIN }); }
  if (can("ghost")) { chain += GHOST_CHAIN; bonus.push({ power: "ghost", chain: GHOST_CHAIN }); }
  if (s.boil) { chain += s.boil; bonus.push({ card: "coal", chain: s.boil }); }
  if (has("thin") && s.deck?.length <= THIN_DECK) { chain += THIN_CHAIN; bonus.push({ permit: "thin", chain: THIN_CHAIN }); }
  if (has("returns") && s.covered) { const n = s.covered * RETURN_CHAIN; chain += n; bonus.push({ permit: "returns", chain: n }); }
  if (has("trophy")) { const n = s.beaten.filter(b => BEASTS.includes(b)).length * TROPHY_CHAIN; if (n) { chain += n; bonus.push({ permit: "trophy", chain: n }); } }
  if (has("ticket")) { const n = Math.min(TICKET_MAX, Math.floor(s.coins / TICKET_COINS)); if (n) { chain += n; bonus.push({ permit: "ticket", chain: n }); } }
  if (has("light")) { cargo += empty * LIGHT_CARGO; bonus.push({ permit: "light", cargo: empty * LIGHT_CARGO }); }

  const [sx, sy] = dockCell(dock);
  let beams = [{ x: sx, y: sy, d: dock.side, c: plan.hue || "w", m: 1 }], t = 0;
  if (s.twin) { const back = facing(dock), [x, y] = dockCell(back); beams.push({ x, y, d: back.side, c: plan.hue || "w", m: 1, two: 1 }); }
  while (beams.length && t < 500) {
    if (plan.dim && t >= plan.dim) { for (const b of beams) events.push({ t, k: "fade", i: at(b.x, b.y), d: b.d, c: b.c }); break; }
    const next = [];
    for (const b of beams) {
      const i = at(b.x, b.y), key = i + "|" + b.d + b.c + (b.two ? "2" : "");   // the two headlights never stop each other
      if (seen.has(key)) continue;
      seen.add(key);
      const cell = cells[i], outs = []; let wall = (stops(cell, b.d) || shut.has(i)) && !gone.has(i);
      if (wall && ram && !b.two) { ram = false; wall = false; gone.add(i); chain += RAM_CHAIN; events.push({ t, k: "smash", i, d: b.d, c: b.c, add: RAM_CHAIN }); }
      if (wall && !has("night")) { events.push({ t, k: "wall", i, d: b.d, c: b.c }); continue; }
      if (wall) { let add = WALL_CHAIN + (can("ram") && !b.two && !walls++ ? RAM_CHAIN : 0); if (b.two) add = 0; chain += add; events.push({ t, k: "through", i, d: b.d, c: b.c, add }); }   // night shift. The Ram Beam breaks nothing then, but still pays for the first wall
      let c = b.c, m = b.m; const hue = c === "w" && can("heat") ? "r" : c;   // Heat Beam: white light counts as red
      if (cell?.crate && cell.ice && !thawed.has(i) && hue !== "r" && !can("heat")) {   // ice: the first hit only thaws it, unless the light is red
        thawed.add(i); if (!b.two) mine.add(i); events.push({ t, k: "thaw", i, d: b.d, c }); outs.push([b.d, c]);
      } else if (cell?.crate) {
        let v = (cell.v + (has("heavy") ? HEAVY_CARGO : 0)) * m;
        const match = hue !== "w" && (cell.crate === hue || !!b.p); if (match) v *= sp.match || 2; else if (plan.hue) v /= 2;
        if (has("customs")) v = c === "w" ? v / 2 : v * 2;
        if (sp.red && hue !== "r" && !b.p) v = 0; v = Math.ceil(worth(i, v)); const free = cell.ice && !b.two && !mine.has(i) && thawed.has(i) && hue !== "r"; if (!b.two) mine.add(i); if (!free) m = 1; let hung = 0; if (hook && v && !b.two && !free) { hook = false; hung = 1; v *= HOOK; }   // free: the second headlight thawed it, so the main light is paid early and keeps its double
        cargo += v; if (v || !b.two) litCrates.add(i); let add = 0; if (!b.two && !free) { loads++; if (has("spectrum") && hue !== "w" && !hues.has(hue)) { hues.add(hue); chain += add = SPECTRUM; } }
        events.push({ t, k: "crate", i, d: b.d, c, v, match, ...(hung ? { hung } : {}), ...(add ? { add } : {}) });
        outs.push([b.d, c]);
      } else if (cell?.glass) {
        const g = cell.glass;
        let add = g === "express" ? EXPRESS_CHAIN : g === "cross" ? CROSS_CHAIN : g === "dye" ? DYE_CHAIN : g === "flare" ? FLARE_CHAIN : g === "signal" ? 1 + cell.stock : g === "weigh" ? 1 + loads : g === "header" ? 0 : 1, pay = 0, to = null, paint = b.p; if (cell.up) add += POLISH + (has("glazier") ? GLAZE_CHAIN : 0);
        if (g === "convoy") add += DX.reduce((n, dx, k) => n + (inside(b.x + dx, b.y + DY[k]) && cells[at(b.x + dx, b.y + DY[k])]?.glass ? 1 : 0), 0);
        if (g === "back" && has("backhaul")) add += BACK_CHAIN;
        if (has("bulk")) add += count[g] - 1;
        if (has("fragile")) add += FRAGILE_CHAIN;
        if (has("round") && again.has(i)) add += ROUND_CHAIN;
        if (b.two || cell.plain) add = 0;                    // the second headlight and Mystery load bring no multiplier
        const mul = g === "header" && !b.two && !cell.plain ? HEADER : 0;
        first.add(i); if (!b.two) again.add(i);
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
          if (g === "dye") paint = 1;
          if (g === "lantern") DX.forEach((dx, d) => { const x = b.x + dx, y = b.y + DY[d], j = at(x, y), q = cells[j]; if (!inside(x, y) || !q?.crate || q.ice || glow.has(j) || (shut.has(j) && !gone.has(j) && !has("night"))) return; glow.add(j); const v = Math.ceil(worth(j, q.v)); cargo += v; litCrates.add(j); events.push({ t, k: "fog", i: j, v }); });
          if (g === "safety" && isLastShot(s) && !paid.has(i)) { pay = cell.stock + SAFETY_STEP; paid.add(i); }
          outs.push([b.d, c]);
        }
        chain += add; cargo += pay; if (mul) chain = Math.min(TOP, chain * mul);
        events.push({ t, k: "glass", i, d: b.d, c: b.c, g, add, pay, to, ...(mul ? { mul } : {}) });
        if (to !== null) {
          const mx = to % SIZE, my = Math.floor(to / SIZE);
          events.push({ t, k: "out", i: to, d: b.d, c });
          step(next, events, mx, my, b.d, c, m, t, wrap, b.two, b.p);
          continue;
        }
        b.p = paint;
      } else if (cell?.mouth) {                              // a tunnel: in at one mouth, out of the other
        const to = over(i); events.push({ t, k: "tunnel", i, d: b.d, c, to }, { t, k: "out", i: to, d: b.d, c }); step(next, events, to % SIZE, Math.floor(to / SIZE), b.d, c, m, t, wrap, b.two, b.p); continue;
      } else {
        if (!wall && events.at(-1)?.k !== "smash") events.push({ t, k: "pass", i, d: b.d, c });
        outs.push([b.d, c]);
      }
      for (const [d, col] of outs) {
        events.push({ t, k: "out", i, d, c: col });
        step(next, events, b.x, b.y, d, col, m, t, wrap, b.two, b.p);
      }
    }
    beams = next; t++;
  }
  // Fog Lamp: crates right beside the light, but not in it, pay a third.
  if (can("fog")) {
    const near = new Map(); for (const e of events) if (/pass|glass|crate|through|smash|thaw|tunnel|out/.test(e.k)) { const x = e.i % SIZE, y = Math.floor(e.i / SIZE); DX.forEach((dx, d) => { const X = x + dx, Y = y + DY[d], j = at(X, Y); if (inside(X, Y) && cells[j]?.crate && !cells[j].ice && (!shut.has(j) || gone.has(j) || has("night")) && !litCrates.has(j) && !near.has(j)) near.set(j, e.t); }); }
    for (const [i, t] of near) { const v = Math.ceil(worth(i, cells[i].v / 3)); cargo += v; events.push({ t, k: "fog", i, v }); } events.sort((a, b) => a.t - b.t);
  }
  let factor = 1;
  if (has("jit")) factor = isLastShot(s) ? 3 : 0.5;
  if (sp.power) factor *= sp.power;
  if (plan.half) factor /= 2;
  const idle = lazy(s); if (idle) factor /= 2;           // nothing placed or played
  if (s.extra && isLastShot(s)) factor /= 2;             // the shot that overtime gives
  const ends = events.filter(e => e.k === "exit" || e.k === "wall" || e.k === "fade").length;   // how many beams the shot ends in
  const steam = has("boiler") ? steamOf(s) : 10;         // tenths
  const total = Math.min(TOP, Math.max(1, Math.ceil(chain * factor * steam / 10))), raw = Math.min(TOP, cargo * total), bounced = !!plan.skin && raw < plan.skin;   // too weak a shot bounces off the Stone Giant
  return { events, cargo, rawChain: chain, chain: total, factor, steam: steam / 10, score: bounced ? 0 : raw, raw, bounced, ticks: t, bonus, glassHit: [...first], litCrates: [...litCrates], idle, thawed: [...thawed].filter(i => cells[i].ice), broken: [...gone], ends };
}
function step(next, events, x, y, d, c, m, t, wrap, two, p) {
  let nx = x + DX[d], ny = y + DY[d];
  if (!inside(nx, ny)) {
    if (!wrap.left || two) { events.push({ t, k: "exit", i: at(x, y), d, c }); return; }   // the second headlight never uses up the one free pass
    nx = (nx + SIZE) % SIZE; ny = (ny + SIZE) % SIZE; wrap.left--;
    events.push({ t: t + 1, k: "in", i: at(nx, ny), d, c });
  }
  next.push({ x: nx, y: ny, d, c, m, two, p });
}

/* ---------- A run ---------- */
// Before a run's first area is chosen, order is -1 and phase is "map".
// phase: "play" | "won" (order beaten, coins shown) | "missed" (a bonus fight lost) | "shop" | "map" (choose the next area)
// | "fork" (choose the way to the area's second order) | "work" (the workshop) | "event" (someone on the platform) | "lost" | "champion"
export const specialStart = special => startText({ open: TRACK.length, special });   // the same start for everyone: everything is open, and the special order brings its own deck
// start: four letters. How many things travelling has opened, the lamp part taken along ("-" for none), the engine, and the ride: 0 to 6 for the Timetable, e for Relaxed, x for the endless ride, or the letter of a special order.
export const startText = ({ open = 0, part, engine = "old", easy, endless, special, level = 0 } = {}) => open.toString(36) + (LETTER[part] || "-") + ENGINES[engine].letter + (SPECIALS[special]?.letter || (endless ? "x" : easy ? "e" : level));
export function readStart(text = "") {
  if (text === "") text = "0-s0"; const q = String(text), open = parseInt(q[0], 36), engine = ENGINE_IDS.find(e => ENGINES[e].letter === q[2]), part = POWERS.find(p => LETTER[p] === q[1]) || null, special = SPECIAL_IDS.find(k => SPECIALS[k].letter === q[3]), level = q[3] === "e" || q[3] === "x" || special ? 0 : +q[3];
  return q.length !== 4 || !(open >= 0 && open <= TRACK.length) || !engine || !engineList(open).includes(engine) || (!part && q[1] !== "-") || !(level >= 0 && level <= LEVELS) ? null : { open, part, engine, level, easy: q[3] === "e", endless: q[3] === "x", ...(special ? { special } : {}) };
}
export function newRun(seed, start = "") {
  const from = readStart(start); if (!from) return null; const E = ENGINES[from.engine], { open, level } = from;
  const s = {
    v: RULES_VERSION, seed, order: 0, phase: "play", coins: START_COINS + (perk(open, "purse") ? PURSE : 0), deck: [...E.deck, ...START_ACTIONS, ...(level >= 5 ? ["mirror", "mirror"] : [])], permits: E.permit ? [E.permit] : [],
    open, engine: from.engine, level, powers: from.part ? [from.part] : [], ...(from.easy ? { easy: 1 } : {}), ...(from.endless ? { endless: 1 } : {}), area: "warehouse", route: ["warehouse"], beaten: [], told: [], more: 0, way: null, bonus: 0, total: 0, best: 0, fires: 0, steam: 0,
  };
  if (from.special) return openSpecial(s, from.special);
  const r = rng(`${seed}/ray`); s.ray = open && r() < 0.4 ? 1 + Math.floor(r() * 3) : 0;   // Runaway Ray stops some runs on the way to the second, third or fourth area
  meetBoss(s); startOrder(s); if (open) { s.order = -1; s.phase = "map"; s.route = []; } return s;   // from the second run on, the player chooses where to start
}
// A special order begins: its own deck, permits and coins, and no choice of way.
function openSpecial(s, id) {
  const sp = SPECIALS[id]; s.special = id; s.coins = sp.coins; s.deck = [...sp.deck, ...(sp.wheel ? [] : START_ACTIONS)]; s.permits = []; s.route = []; s.ray = 0;
  if (sp.kit) {   // Pocket Change: four mirrors, two splitters, eight pieces with four of them polished, two action cards, two permits and an exclusive one
    const r = rng(`${s.seed}/kit`), glass = shuffle(r, glassPool(s.open).filter(g => g !== "mirror" && !half(g)).filter(allows(s))).slice(0, 8); const own = shuffle(r, permitPool(s.open).filter(p => PERMITS[p].cost >= 5).filter(allows(s))).slice(0, 2), rare = pick(r, PERMIT_IDS.filter(p => PERMITS[p].rare).filter(allows(s)));
    s.deck = ["mirror", "mirror", "mirror", "mirror", "splitter", "splitter", ...glass.map((g, i) => i < 4 ? g + "+" : g), ...shuffle(r, ACTION_IDS).slice(0, 2)]; for (const p of [...own, rare]) earn(s, p);
  }
  return toStep(s, 0);
}
function toStep(s, n) {
  const sp = spOf(s); s.step = n; s.order = sp.orders[n]; s.way = null; const r = rng(`${s.seed}/step/${n}`), who = sp.who?.[n], leg = LEGS[zoneOf(s.order)], was = s.route.at(-1);
  s.area = who ? RUSH_AT[who] || AREA_IDS.find(a => AREAS[a].boss === who) : leg.includes(was) ? was : pick(r, leg); if (s.area !== was) s.route.push(s.area); s.boss = who || AREAS[s.area].boss;
  if (sp.hunt && n % 2) {   // a beast, and an exclusive permit for beating it
    const free = BEASTS.filter(b => !s.beaten.includes(b)), near = free.filter(b => AREAS[s.area].beasts?.includes(b)), rare = PERMIT_IDS.filter(p => PERMITS[p].rare && !s.permits.includes(p));
    s.way = { id: "beast", who: pick(r, near.length ? near : free), k: 1, ...(rare.length ? { prize: pick(r, rare) } : {}) };
  }
  return startOrder(s);
}
const RUSH_AT = { swipes: "timber", ray: "yard" };   // the two bosses without an area of their own
// Roulette: five cards from everything there is, for one shot. The other half of a Cross-dock on the board stays.
function spin(s) {
  const r = rng(`${s.seed}/wheel/${tagOf(s)}/${s.shot}`), pool = [...glassPool(s.open), ...GLASS_IDS.filter(g => GLASS[g].rare), ...ACTION_IDS].filter(allows(s)); s.hand = waitAll(s).map(k => s.hand[k]); s.pile = [];
  while (room(s) > 0) { const g = pick(r, pool); if (s.hand.some(h => base(h) === g)) continue; s.hand.push(!isAction(g) && r() < 0.3 ? g + "+" : g); }
}
// A guest boss sometimes stands in, but never on a player's very first runs, and never twice in a run.
function meetBoss(s) {
  const A = AREAS[s.area], lap = lapOf(s.order), r = rng(`${s.seed}/guest/${s.area}${lap ? "/" + lap : ""}`), who = A.guests.filter(b => !s.beaten.includes(b)); s.boss = s.open && who.length && r() < 0.4 ? pick(r, who) : A.boss;
}
export const bossOf = s => (s.form === 2 ? SECOND : s.bonus ? "ray" : s.way?.who || (isBoss(s.order) ? s.boss : null)), isBeast = id => BEASTS.includes(id);
const tens = n => Math.round(n / 10) * 10;
// The endless ride: past the Director each target is a little further above the last one, so that every ride ends some day. TOP is as high as they can go.
// FAR_MORE: every endless target is this much above the ordinary ride's (3.2: Mark found 3.0's "a bit too easy").
export const FAR_UP = 1.1, FAR_STEP = 0.015, FAR_MORE = 1.15;
// mild: a ride that was begun in 3.0 keeps the targets it had.
const farther = (n, mild) => { let v = TARGETS[LAST] * (mild ? 1 : FAR_MORE); for (let k = 1; k <= n && v < TOP; k++) v *= FAR_UP + (mild ? 0.01 : FAR_STEP) * k; return Math.min(v, TOP - 9); };
export const targetAt = (s, order) => order === LAST && hasSecond(s) ? KEEPER_END : s.special ? spOf(s).tg[Math.min(spOf(s).tg.length - 1, s.step + (order > s.order ? 1 : 0))] : s.endless && order > LAST ? Math.floor(farther(order - LAST, s.mild) / 10) * 10 : tens((s.tg || (s.easy ? EASY : TARGETS))[Math.max(0, order)] * (s.level ? LEVEL_UP : 1) * (s.level >= 6 ? LEVEL_END : 1) * (s.endless && !s.mild ? FAR_MORE : 1));   // tg: a run from an older version keeps its own
export const targetOf = s => s.form === 2 ? SPRING : s.goal || (s.bonus ? targetAt(s, s.order - 1) : Math.min(TOP, tens(targetAt(s, s.order) * (s.way?.k || 1))));   // goal: only the tutorial sets its own. Ray asks for what the last boss did. way: a beast or a bet
export const swapsOf = s => spOf(s).swaps !== undefined ? spOf(s).swaps : SWAPS - (s.level >= 2 ? 1 : 0) + (perk(s.open, "spare") ? 1 : 0) + (s.more || 0), placeMax = s => (spOf(s).place || PLACE_MAX) + (s.powers.includes("arm") ? 1 : 0) + (s.permits.includes("crew") && !s.plan?.mute?.includes("crew") ? 1 : 0) + (s.plus || 0);

function startOrder(s) {
  const tag = tagOf(s) + (s.bonus ? "ray" : ""); s.phase = "play"; s.score = 0; s.shot = 0; s.extra = 0; s.swaps = swapsOf(s); s.placed = 0; s.covered = 0; s.did = 0; s.boil = 0; s.plus = 0; s.n = 0;
  s.twin = 0; s.spent = [];                              // spent: powers already used in this order
  s.board = makeBoard(s.seed, s.order, s.bonus ? "ray" : s.area, s.level >= 4 ? 2 : 1, spOf(s), tagOf(s));
  if (s.permits.includes("night")) { const r = rng(`${s.seed}/night/${tag}`), keep = lineOf(s.board.dock)[0]; for (let k = 0; k < NIGHT_WALLS; k++) s.board.cells[pick(r, cellsWhere(s, (c, i) => !c && i !== keep && !s.board.points?.includes(i) && !s.board.hot?.includes(i)))] = { wall: 1 }; }
  s.seen = [];                                           // squares whose crate's colour is known, for the boss that hides colours
  s.cargo = []; s.moved = null;                          // cargo: what waits on the wagons, such as "r20". moved: what left and what came after the last shot
  s.handSize = HAND; s.held = [];                        // held: pieces a boss has taken from the hand until the next shot
  s.pile = shuffle(rng(`${s.seed}/deck/${tag}`), s.deck);
  // Mystery load: one of the first twelve pieces in the pile becomes any glass you like.
  if (s.permits.includes("mystery")) s.pile[Math.floor(rng(`${s.seed}/mystery/${tag}`)() * Math.min(WILD_IN, s.pile.length))] = "any";
  s.hand = [];
  if (spOf(s).wheel) spin(s); else refill(s);
  makePlan(s); if (s.area === "quarry" && !s.bonus && !isBoss(s.order)) loosen(s);
  s.turn = [];                                           // moves since the last shot, for undo
  return s;
}

// A run saved on the smaller board of version 1 starts its order again on today's.
export const resize = s => { if (s.board.cells.length === SIZE * SIZE) return s; const n = clone(s); if (n.phase === "play") return startOrder(n); n.board = { cells: Array(SIZE * SIZE).fill(null), dock: n.board.dock }; n.plan = null; return n; };

// The Old Quarry: a rock hangs over one square, and falls there after the shot. Never on a crate, nor on the first two squares in front of the train.
function loosen(s) {
  const keep = lineOf(s.board.dock).slice(0, 2), free = cellsWhere(s, (c, i) => !c && !keep.includes(i)), r = rng(`${s.seed}/rock/${tagOf(s)}/${s.shot}`), line = free.filter(i => lineOf(s.board.dock).includes(i));
  delete s.board.rock; if (s.shot < shotsAllowed(s) - 1 && free.length > 6) s.board.rock = pick(r, line.length && r() < 0.5 ? line : free);
}

/* ---------- Boss moves ---------- */
// The plan is worked out from the seed, so it is the same for everyone. It says what the boss does to this shot:
// walls: squares boarded up. locks: squares that take no glass. cols: columns whose glass has turned and is stuck. took: pieces held.
// heads and lit: columns that pay double or half. ice: crates just frozen. bricks: squares just walled. dark: colours hidden.
// saws: squares whose glass is cut down after this shot. wet: rows under water. guard: crates that pay nothing. bolt: crates that pay triple, while the rest pay half.
// burnt: pieces gone from the hand for this order. skin: shots under this do nothing. mute: permits that don't work. hue: the headlight's colour.
// dim: how many squares the light lasts. dock: where the train goes after this shot. half: multiplier halved. as: the boss it copies.
// hands: the quarters the Mainspring points at. sweep: their squares, which pay double and lose their glass after the shot.
export const payOf = (plan, i) => { const k = plan.heads.indexOf(i % SIZE); return k < 0 ? 1 : k === plan.lit ? 2 : 0.5; };
const rate = (s, i) => (s.plan?.heads ? payOf(s.plan, i) : 1) * (s.plan?.wet?.includes(Math.floor(i / SIZE)) ? 0.5 : 1) * (s.plan?.guard?.includes(i) ? 0 : 1) * (s.plan?.bolt ? (s.plan.bolt.includes(i) ? BOLT : 0.5) : 1) * (s.plan?.sweep?.includes(i) ? SPRING_PAY : 1) * (flooded(s) && i >= SIZE * (SIZE - 1) ? 0.5 : 1);   // Cerberus's columns, the beasts' marks, and the tide
export const worthOf = (s, i) => Math.ceil(s.board.cells[i].v * rate(s, i));   // what a crate pays now, in plain light
// Glass goes on an empty square, or on top of glass from an earlier shot (cell.old), which breaks. Never on jammed glass, nor on the same piece (g), where it would be wasted.
export const covers = (c, g) => !!c?.glass && !!c.old && !c.jam && (c.glass !== base(g) || (shiny(g) && !c.up));
export const canPlace = (s, i, g) => i >= 0 && i < SIZE * SIZE && (!s.board.cells[i] || covers(s.board.cells[i], g)) && !s.plan?.walls?.includes(i) && !s.plan?.locks?.includes(i);
// Take it off: a piece from an earlier shot leaves the board, for free. It stays in the deck. A Cross-dock goes with its other half, so both have to be free to go.
const loose = (s, i) => { const c = s.board.cells[i]; return !!c?.glass && !!c.old && !c.jam && !s.plan?.walls?.includes(i) && !s.plan?.locks?.includes(i); };
export const canLift = (s, i) => { if (s.phase !== "play" || !loose(s, i)) return false; const j = matesOf(s.board.cells).get(i); return j === undefined || loose(s, j); };
export const canTurn = (s, i) => { const c = s.board.cells[i]; return !!c?.glass && GLASS[c.glass].rot > 1 && !c.jam; };
const noMirror = s => !!s.plan?.nomirror;
// stock: brings in the new crates. It comes first, except when a row is boarded up: then the crates must keep off the boards.
function makePlan(s, stock = () => {}) {
  const id = bossOf(s), was = s.plan; s.plan = null; if (!id) return stock();
  const mad = s.score >= targetOf(s) / 2, p = { id, mad: mad ? 1 : 0 }; s.plan = p; const boards = (id === "director" ? mad && borrowed(s) : id) === "pallet"; if (!boards) stock();
  MOVES[id](s, p, mad, rng(`${s.seed}/move/${id}/${tagOf(s)}/${s.shot}`), was); if (boards) stock();
}
const borrowed = s => { const from = s.beaten.filter(b => b !== "ray" && BOSSES.includes(b)); return from[s.shot % from.length]; };   // the boss the Director copies on this shot
export const nameOf = c => c.glass + (c.up ? "+" : "");
const cellsWhere = (s, f) => s.board.cells.flatMap((c, i) => (f(c, i) ? [i] : []));
const hold = (s, p, list) => { p.took = list.map(k => s.hand[k]); s.held.push(...p.took); s.hand = s.hand.filter((_, k) => !list.includes(k)); };
const MOVES = {
  // Boards up a row. Never the row the light comes in on, nor the first two squares it crosses.
  pallet(s, p, mad, r, was) {
    const { side, i } = s.board.dock, rows = ROWS.filter(y => (side % 2 === 0 ? y !== i : side === 1 ? y > 1 : y < SIZE - 2) && y !== was?.row);
    const busy = rows.filter(y => ROWS.some(x => s.board.cells[at(x, y)])); p.row = pick(r, busy.length ? busy : rows); p.walls = ROWS.map(x => at(x, p.row));
    if (mad) { const e = cellsWhere(s, (c, k) => !c && Math.floor(k / SIZE) !== p.row); if (e.length) p.locks = [pick(r, e)]; }
  },
  // Turns the glass in a column and jams it. He looks for glass that can turn.
  spike(s, p, mad, r) {
    const loose = i => canTurn(s, i), busy = ROWS.filter(x => ROWS.some(y => loose(at(x, y)))), all = [...shuffle(r, busy), ...shuffle(r, ROWS.filter(x => !busy.includes(x)))];
    p.cols = all.slice(0, mad ? 2 : 1).sort(); p.turned = [];
    for (const i of cellsWhere(s, (c, k) => c?.glass && p.cols.includes(k % SIZE))) if (loose(i)) { const c = s.board.cells[i]; c.rot = (c.rot + 1) % GLASS[c.glass].rot; c.jam = 1; p.turned.push(i); }
  },
  // He leaves the other half of a Cross-dock that is waiting to be placed.
  pinch(s, p, mad, r) { const w = waitAll(s); hold(s, p, shuffle(r, s.hand.map((_, k) => k)).filter(k => !w.includes(k)).slice(0, Math.min(mad ? 2 : 1, s.hand.length - 1))); },
  // Takes the mirrors in your hand on every other shot, and always when the Director copies him (as). From half health he also takes the newest piece on the board.
  swipes(s, p, mad) {
    if (s.shot % 2 === 0 || p.as) { p.nomirror = 1; hold(s, p, s.hand.flatMap((g, k) => (base(g) === "mirror" ? [k] : []))); }
    if (mad) { const i = cellsWhere(s, c => c?.glass).sort((a, b) => s.board.cells[b].n - s.board.cells[a].n)[0]; if (i !== undefined) { p.nest = nameOf(s.board.cells[i]); p.from = i; s.board.cells[i] = null; } }
  },
  midnight(s, p, mad) { p.dark = 1; if (mad) p.dim = DIM; },
  // Bricks up empty squares for the rest of the order. Never the first two in front of the train.
  brick(s, p, mad, r) { const keep = lineOf(s.board.dock).slice(0, 2), free = cellsWhere(s, (c, i) => !c && !keep.includes(i)); p.bricks = free.length > 9 ? shuffle(r, free).slice(0, mad ? 3 : 2) : []; for (const i of p.bricks) s.board.cells[i] = { wall: 1, brick: 1 }; },
  // Three heads, three columns. The lit one moves on each shot; from half health the columns change too.
  cerberus(s, p, mad, r, was) {
    const full = x => ROWS.some(y => s.board.cells[at(x, y)]?.crate); if (was?.heads && !mad) { p.heads = was.heads; p.lit = (was.lit + 1) % 3; return; }
    const cols = shuffle(r, ROWS), first = cols.find(x => full(x) && !(was?.heads && was.heads[was.lit] === x)) ?? cols[0]; p.heads = [first, ...cols.filter(x => x !== first).slice(0, 2)].sort(); p.lit = p.heads.indexOf(first);
  },
  // Freezes two crates; from half health, every crate in the fullest row.
  ymir(s, p, mad, r) {
    const bare = cellsWhere(s, c => c?.crate && !c.ice); p.ice = shuffle(r, bare).slice(0, 2);
    if (mad) { const n = ROWS.map(y => bare.filter(i => Math.floor(i / SIZE) === y).length), most = Math.max(...n); if (most) { p.row = pick(r, ROWS.filter(y => n[y] === most)); p.ice = bare.filter(i => Math.floor(i / SIZE) === p.row); } }
    p.ice.sort((a, b) => a - b); for (const i of p.ice) s.board.cells[i].ice = 1;
  },
  // Every other shot counts for half. From half health he also borrows a move from a boss beaten on this run.
  director(s, p, mad, r, was) { if (s.shot % 2 === 0) p.half = 1; const as = borrowed(s); if (mad && as) { p.as = as; MOVES[p.as](s, p, false, r, was); } },
  // The train rolls along its side after this shot, past any walls.
  ray(s, p, mad) { rollOn(s, p, mad); },
  // The Mainspring's hand points at a quarter, chosen on the first shot, and goes one quarter round after each. Under half health there are two, opposite each other.
  mainspring(s, p, mad, r) {
    s.hour ??= Math.floor(r() * 4); const a = (s.hour + s.shot) % 4; p.hands = mad ? [a, (a + 2) % 4] : [a];
    p.sweep = Array.from(s.board.cells.keys()).filter(i => p.hands.some(q => inQuarter(q, i)));
  },
  // His saw runs along a row after the shot and cuts down the glass there; from half health along a column as well.
  oak(s, p, mad, r, was) {
    p.row = pick(r, ROWS.filter(y => y !== was?.row)); if (mad) p.col = pick(r, ROWS.filter(x => x !== was?.col));
    p.saws = Array.from(s.board.cells.keys()).filter(i => Math.floor(i / SIZE) === p.row || i % SIZE === p.col);
  },
  // The beasts. Each has one trick, a little stronger from half health.
  griffin(s, p, mad, r) { const c = shuffle(r, cellsWhere(s, c => c?.crate)).sort((a, b) => s.board.cells[b].v - s.board.cells[a].v); p.guard = c.slice(0, mad ? 3 : 2).sort((a, b) => a - b); },
  stormbird(s, p, mad, r) { p.bolt = shuffle(r, cellsWhere(s, c => c?.crate)).slice(0, mad ? 1 : 2).sort((a, b) => a - b); },
  undertow(s, p, mad, r) { const full = shuffle(r, ROWS.slice(0, -1).filter(y => cellsWhere(s, (c, i) => c?.crate && Math.floor(i / SIZE) === y).length)); p.wet = [...full, ...shuffle(r, ROWS.slice(0, -1).filter(y => !full.includes(y)))].slice(0, mad ? 3 : 2).sort(); },
  wyrm(s, p, mad, r) { const w = waitAll(s), gone = shuffle(r, s.hand.map((_, k) => k)).filter(k => !w.includes(k) && s.hand[k] !== "any").slice(0, Math.min(mad ? 2 : 1, s.hand.length - 1)); p.burnt = gone.map(k => s.hand[k]); s.hand = s.hand.filter((_, k) => !gone.includes(k)); },
  bison(s, p, mad, r) { const free = cellsWhere(s, c => !c), line = lineOf(s.board.dock), near = shuffle(r, free.filter(i => line.includes(i))).slice(0, 1); p.locks = [...near, ...shuffle(r, free.filter(i => !near.includes(i))).slice(0, mad ? 3 : 2)].sort((a, b) => a - b); },
  golem(s, p) { p.skin = Math.round(targetOf(s) * SKIN); },
  creeper(s, p, mad, r) { const all = shuffle(r, s.permits.filter(q => !["mystery", "savings", "overtime"].includes(q))); if (all.length) p.mute = all.slice(0, mad ? 2 : 1); else p.locks = shuffle(r, cellsWhere(s, c => !c)).slice(0, 2).sort((a, b) => a - b); },
  watcher(s, p, mad, r, was) { p.hue = pick(r, ["r", "g", "b"].filter(c => c !== was?.hue)); },
};
function rollOn(s, p, two) { const d = { ...s.board.dock }; for (let k = two ? 2 : 1; k > 0; k--) do d.i = (d.i + 1) % SIZE; while (stops(s.board.cells[at(...dockCell(d))], d.side)); p.dock = d; }

const room = s => s.handSize - s.hand.length - s.held.length;   // the hand never goes over five, counting what a boss holds
const half = g => base(g) === "cross";
// Which cards in the hand are the twins of Cross-docks that are alone on the board. There can be two: a plain one and a polished one. waiting: the first of them, or -1.
export const waitAll = s => ["cross", "cross+"].flatMap(g => { const k = loneCross(s.board.cells, shiny(g)) < 0 ? -1 : s.hand.indexOf(g); return k < 0 ? [] : [k]; });
export const waiting = s => { const w = waitAll(s); return w.length ? Math.min(...w) : -1; };
// What placing a card costs: one of the placements, or nothing for the second half of a pair.
export const costOf = (s, g) => (half(g) && loneCross(s.board.cells, shiny(g)) >= 0 ? 0 : 1);
export const canPick = (s, k) => !!s.hand[k] && !isAction(s.hand[k]) && s.placed + costOf(s, s.hand[k]) <= placeMax(s);
// While one half is alone, its twin comes to the hand in place of a normal draw: from the pile, or a new one. A twin is polished if the half on the board is.
// first: the card that has just been placed, so it always gets its twin; there is room, because it left the hand. Later on, only a half made with Mystery load (wild) can get a new one.
function partner(s, first) {
  for (const g of first ? [first] : ["cross", "cross+"]) {
    const i = loneCross(s.board.cells, shiny(g)); if (i < 0 || room(s) < 1 || s.hand.includes(g) || (!first && s.held.includes(g))) continue;
    const k = s.pile.indexOf(g); if (k >= 0) s.pile.splice(k, 1); else if (first) s.board.cells[i].wild = 1; else if (!s.board.cells[i].wild) continue; s.hand.push(g);
  }
}
// Writes down who belongs to whom, so a pair stays together when another half breaks. Both halves count as made with Mystery load if one was, so such a pair adds no multiplier either way.
function couple(s) { const { cells } = s.board; for (const [i, j] of matesOf(cells)) if (i < j) { const a = cells[i], b = cells[j]; a.pair = b.pair = Math.min(a.n, b.n); if (a.wild || b.wild) a.wild = b.wild = 1; if (a.plain || b.plain) a.plain = b.plain = 1; } }
function refill(s) { partner(s); while (room(s) > 0 && s.pile.length) s.hand.push(s.pile.shift()); }

const SHINY = [[0, 0], [0, 0.35], [0.3, 0.5], [0.5, 0.7], [0.7, 0.9]];   // chance that a piece in the shop is polished, by area
const dearer = s => (s.easy ? 0 : PRICE_UP[zoneOf(Math.max(0, s.order))]);
export const costIn = (s, id) => (GLASS[base(id)] || ACTIONS[id] || PERMITS[id]).cost + (shiny(id) ? 2 : 0) + dearer(s) + (s.level >= 3 ? 1 : 0), tradeCost = s => TRADE_COST + dearer(s) + (s.level >= 3 ? 1 : 0);
export function makeShop(s) {
  const k = s.shop?.rolls || 0, r = rng(`${s.seed}/shop/${tagOf(s)}/${k}`);
  // The reserved item keeps its place and its price, through new stock and into the next shop, unless the run got that permit another way.
  let kept = s.shop ? s.shop.items.map((it, i) => ({ ...it, i })).find(it => it.kept && !it.sold) : s.kept; if (kept?.kind === "permit" && s.permits.includes(kept.id)) kept = null;
  const glass = shuffle(r, glassPool(s.open).filter(g => g !== "mirror" && g !== base(kept?.id || "")).filter(allows(s))).slice(0, 2);
  if (r() < 0.15 && allows(s)("mirror")) glass[1] = "mirror"; const action = pick(r, ACTION_IDS.filter(g => g !== kept?.id));
  const z = zoneOf(s.order); glass.forEach((g, i) => { if (r() < SHINY[z][i % 2]) glass[i] += "+"; });   // from the second area on, more and more polished pieces
  // The dearer a permit, the less often it turns up. Past the first area, an exclusive one sometimes takes the second place.
  const left = permitPool(s.open).filter(p => !s.permits.includes(p) && p !== kept?.id).filter(allows(s)), wheel = spOf(s).wheel, permits = [], often = p => (PERMITS[p].cost >= 8 ? 1 : PERMITS[p].cost >= 6 ? 2 : 3);
  while (permits.length < (wheel ? 5 : 2) && left.length) { let n = r() * left.reduce((a, p) => a + often(p), 0), i = 0; while (i < left.length - 1 && (n -= often(left[i])) >= 0) i++; permits.push(...left.splice(i, 1)); }
  const rare = PERMIT_IDS.filter(p => PERMITS[p].rare && !s.permits.includes(p) && p !== kept?.id).filter(allows(s)); if (z && rare.length && r() < RARE_IN) permits[Math.min(1, permits.length)] = pick(r, rare);
  if (z && base(kept?.id || "") !== "header" && r() < HEADER_IN) glass[1] = "header" + (shiny(glass[1]) ? "+" : "");
  // The trade-in is the same all visit long, whatever the new stock brings.
  const trade = wheel ? null : s.shop?.trade || pick(rng(`${s.seed}/trade/${tagOf(s)}`), glassPool(s.open).filter(g => g !== "mirror" && !half(g)).filter(allows(s))) + "+";
  const items = [...(wheel ? [] : [...glass.map(id => ({ kind: "glass", id, cost: costIn(s, id) })), { kind: "action", id: action, cost: costIn(s, action) }]), ...permits.map(id => ({ kind: "permit", id, cost: costIn(s, id) }))];
  if (kept) items[Math.min(kept.i, items.length)] = { kind: kept.kind, id: kept.id, cost: kept.cost, kept: 1 };
  return { rolls: k, trades: s.shop?.trades || 0, trade, items };
}

/* ---------- The fork: a beast, or a quiet stop ---------- */
// Every area after the first has one, before its second order. The quiet way is a workshop or a meeting, turn about.
// People on the platform. fits: whether they can turn up now. deal: what the offer is about, worked out from the seed so that it can be shown first.
// a, b: the two answers. Each changes the run and returns true, or returns false if it can't be done.
const add = (s, g) => s.deck.push(g, ...(half(g) ? [g] : [])), strip = (s, g, n) => { for (; n > 0 && s.deck.includes(g); n--) s.deck.splice(s.deck.indexOf(g), 1); };
export const EVENTS = {
  trunk:  { fits: () => true, deal: (s, r) => ({ g: pick(r, glassPool(s.open).filter(g => g !== "mirror")) + "+" }), a: (s, q) => { add(s, q.g); return true; }, b: s => { s.coins += 4; return true; } },
  blower: { fits: s => s.deck.filter(g => g === "mirror").length >= 2 && s.deck.length >= 10, deal: () => ({}), a: s => { strip(s, "mirror", 2); s.deck.push("mirror+", "mirror+"); return true; }, b: s => { strip(s, "mirror", 2); return true; } },
  bet:    { fits: () => true, deal: () => ({}), a: s => { s.way = { id: "bet", k: BET, coins: BET_COINS }; return true; }, b: s => { s.coins += 2; return true; } },
  pedlar: { fits: s => s.coins >= 3 && s.permits.length < PERMIT_MAX && permitPool(s.open).some(p => !s.permits.includes(p) && PERMITS[p].cost >= 5), deal: (s, r) => ({ p: pick(r, permitPool(s.open).filter(p => !s.permits.includes(p) && PERMITS[p].cost >= 5)) }), a: (s, q) => { if (s.coins < 3) return false; s.coins -= 3; earn(s, q.p); return true; }, b: s => { s.coins += 2; return true; } },
  tinker: { fits: s => s.deck.includes("splitter"), deal: () => ({}), a: s => { s.deck[s.deck.indexOf("splitter")] = "prism"; return true; }, b: s => { s.coins += 3; return true; } },
  safe:   { fits: s => s.permits.length < PERMIT_MAX && permitPool(s.open).some(p => !s.permits.includes(p) && PERMITS[p].cost >= 5), deal: (s, r) => ({ p: pick(r, permitPool(s.open).filter(p => !s.permits.includes(p) && PERMITS[p].cost >= 5)) }), a: (s, q) => { earn(s, q.p); s.deck.push("mirror", "mirror"); return true; }, b: s => { s.coins += 3; return true; } },
  porter: { fits: s => !s.more, deal: () => ({}), a: s => { s.more = 1; return true; }, b: s => { s.coins += 5; return true; } },
};
export const EVENT_IDS = Object.keys(EVENTS);
function makeFork(s) {
  const r = rng(`${s.seed}/fork/${tagOf(s)}`), left = permitPool(s.open).filter(p => !s.permits.includes(p) && PERMITS[p].cost >= 5), calm = (hash(s.seed + "/calm") + Math.floor(s.order / 3)) % 2 ? "work" : "event", around = AREAS[s.area].beasts || BEASTS, wild = { id: "beast", who: pick(r, around.filter(b => !s.beaten.includes(b)).length ? around.filter(b => !s.beaten.includes(b)) : around), k: WILD, ...(left.length ? { prize: pick(r, left) } : {}) };
  if (calm === "work" && s.deck.some(g => !shiny(g) && !isAction(g))) return [wild, { id: "work" }]; const all = EVENT_IDS.filter(e => EVENTS[e].fits(s)), who = pick(r, all.filter(e => !s.told.includes(e)).length ? all.filter(e => !s.told.includes(e)) : all); return [wild, { id: "event", who, ...EVENTS[who].deal(s, r) }];
}
const earn = (s, p) => { s.permits.push(p); if (p === "boiler") s.steam = 0; if (p === "backhaul") s.deck.push(...Array(BACK_LANES).fill("back")); };   // backhaul comes with a return lane
const onward = s => { s.fork = null; s.order++; return startOrder(s); };
// The piece to suggest removing: a mirror while there are more than two, else the plain starting piece there is most of. Taking out a mirror helped most in trial runs (docs/balance.md).
export const weakest = deck => { const n = g => deck.filter(q => q === g).length; return n("mirror") > 2 ? "mirror" : ["green", "blue", "red", "splitter", "mirror"].filter(n).sort((a, b) => n(b) - n(a))[0] || deck[0]; };
export const sellPrice = id => Math.max(1, Math.floor(PERMITS[id].cost / 2));

// Whether an action card can be used on a square.
export const canAct = (s, g, i) => { const c = s.board.cells[i], on = ACTIONS[g]?.on; return on === "crate" ? !!c?.crate : on === "glass" ? !!c?.glass && !c.up && !c.plain : false; };   // glass from Mystery load gives no multiplier, so polishing it would be wasted
const clone = s => JSON.parse(JSON.stringify(s));
export const facing = dock => ({ side: (dock.side + 2) % 4, i: dock.i });
// Switch Key: the train comes in on another side, at the same place or the next one with no wall in front. Never where a rock is about to fall on the way in.
export function dockAt(s, side) { for (let k = 0; k < SIZE; k++) { const d = { side, i: (s.board.dock.i + k) % SIZE }, c = at(...dockCell(d)); if (!stops(s.board.cells[c], side) && !s.plan?.walls?.includes(c) && !(s.board.rock !== undefined && lineOf(d).slice(0, 2).includes(s.board.rock))) return d; } return null; }
export const canUse = (s, p) => s.phase === "play" && s.powers.includes(p) && !s.spent.includes(p);

// Moves are short arrays, so a whole run is small enough to send with a score:
// ["p",hand,cell,(glass)] place  ["t",cell] turn  ["s"] swap  ["f"] fire  ["o"] open shop
// ["b",item] buy  ["r"] new stock  ["x",deck index] scrap  ["v",permit index] sell  ["n"] next order  ["g",area] go to an area
// ["a",hand,(square)] an action card
// ["k",side] Switch Key  ["w"] Twin Headlight  ["l",cell] take an old piece off the board
// ["y",0 or 1] a way at the fork  ["u",deck index] polish  ["e",0 or 1] an answer
export function act(state, move) {
  const s = clone(state), [k, a, b, c] = move, n = q => q === undefined || (Number.isInteger(q) && q >= 0);
  if (k !== "g" && !(n(a) && n(b))) return null;   // squares and cards are whole numbers
  if (s.phase === "play") {
    if (k === "p") {
      let g = s.hand[a]; const h = g;
      if (!g) return null;
      if (isAction(g)) return null; if (g === "any") { if (!wildPool(s.open).includes(c) || (c === "mirror" && noMirror(s))) return null; g = c; }
      const cost = costOf(s, g), up = shiny(g); if (s.placed + cost > placeMax(s) || !canPlace(s, b, g)) return null;
      const kind = g; s.hand.splice(a, 1); g = base(g); if (s.board.cells[b]) s.covered++;
      s.board.cells[b] = { glass: g, rot: 0, n: s.n++, ...(up ? { up: 1 } : {}), ...(g === "safety" || g === "signal" ? { stock: 0 } : {}), ...(h === "any" ? { plain: 1, ...(g === "cross" ? { wild: 1 } : {}) } : {}), ...(s.plan?.cols?.includes(b % SIZE) ? { jam: 1 } : {}) };
      couple(s); if (cost && g === "cross") partner(s, kind); s.placed += cost; s.did++; s.turn.push(move);
      return s;
    }
    if (k === "t") {
      const cell = s.board.cells[a];
      if (!canTurn(s, a)) return null;
      cell.rot = (cell.rot + 1) % GLASS[cell.glass].rot; s.turn.push(move);
      return s;
    }
    if (k === "l") {   // free, but it is not a piece placed, so a shot with nothing else still counts for half
      if (!canLift(s, a)) return null; const j = matesOf(s.board.cells).get(a); s.board.cells[a] = null; if (j !== undefined) s.board.cells[j] = null; s.turn.push(move); return s;
    }
    if (k === "s") {
      if (s.swaps < 1 || !s.hand.length || !s.pile.length) return null;
      const old = s.hand, w = waitAll(s), stays = (g, k) => g === "any" || w.includes(k), back = old.filter((g, k) => !stays(g, k));   // the other half of a Cross-dock waits in the hand
      if (!back.length) return null; s.hand = old.filter(stays); partner(s);
      while (s.hand.length < old.length && s.pile.length) s.hand.push(s.pile.shift());
      s.pile.push(...back);
      while (s.hand.length < old.length && s.pile.length) s.hand.push(s.pile.shift());
      s.swaps--; s.turn = [];
      return s;
    }
    if (k === "a") {
      const g = s.hand[a], A = ACTIONS[g], c = s.board.cells[b]; if (!A || (A.on ? !canAct(s, g, b) : b !== undefined)) return null; s.hand.splice(a, 1);
      if (g === "coal") s.boil += COAL; if (g === "relief") s.plus += RELIEF; if (g === "crane") c.v += LOAD;
      if (g === "repair") {   // twins stay twins: the other half is polished with it, on the board or in the hand
        const w = c.glass === "cross" && !c.up && matesOf(s.board.cells).get(b), k = c.glass === "cross" && w === undefined ? s.hand.indexOf("cross") : -1; c.up = 1; if (w !== undefined && w !== false) s.board.cells[w].up = 1; if (k >= 0) s.hand[k] = "cross+";
      }
      if (g === "lever") { const d = dockAt(s, (s.board.dock.side + 2) % 4); if (!d) return null; s.board.dock = d; if (s.plan?.dock) rollOn(s, s.plan, s.plan.mad && !s.plan.as); }
      s.did++; s.turn.push(move); if (g === "whistle") { if (room(s) < 1 || !s.pile.length) return null; for (let k = 0; k < DRAW && room(s) > 0 && s.pile.length; k++) s.hand.push(s.pile.shift()); s.turn = []; } return s;   // new cards have been seen, so there is no undo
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
    if (k !== "o") return null; if (s.bonus) { s.bonus = 0; return startOrder(s); } if (spOf(s).poor) return toStep(s, s.step + 1);
    s.phase = "shop"; s.shop = null; s.shop = makeShop(s);
    return s;
  }
  if (s.phase === "shop") {
    if (k === "b") {
      const it = s.shop.items[a];
      if (!it || it.sold || it.cost > s.coins || (it.kind === "permit" && s.permits.length >= PERMIT_MAX)) return null;
      s.coins -= it.cost; it.sold = 1; delete it.kept;
      if (it.kind === "permit") earn(s, it.id); else add(s, it.id);
      return s;
    }
    if (k === "h") {   // reserve one item, or let it go again
      const it = s.shop.items[a]; if (!it || it.sold) return null; const was = it.kept; for (const q of s.shop.items) delete q.kept; if (!was) it.kept = 1; return s;
    }
    if (k === "r") { if (s.coins < rerollCost(s)) return null; s.coins -= rerollCost(s); s.shop.rolls++; s.shop = makeShop(s); return s; }
    if (k === "x") {   // the trade-in: one piece out, the polished one in
      if (!s.shop.trade || s.shop.trades >= 1 || s.coins < tradeCost(s) || !(a >= 0 && a < s.deck.length)) return null;
      const g = s.deck[a]; s.coins -= tradeCost(s); s.deck.splice(a, 1); if (half(g)) { const k = [g, "cross", "cross+"].map(q => s.deck.indexOf(q)).find(k => k >= 0); if (k >= 0) s.deck.splice(k, 1); } add(s, s.shop.trade); s.shop.trades++; return s;   // a pair goes together
    }
    if (k === "v") { const p = s.permits[a]; if (!p) return null; s.permits.splice(a, 1); s.coins += sellPrice(p); return s; }
    if (k === "n") { const i = s.shop.items.findIndex(it => it.kept && !it.sold); if (i >= 0) { const { kind, id, cost } = s.shop.items[i]; s.kept = { i, kind, id, cost }; } else delete s.kept; s.shop = null; s.way = null; if (s.special) return toStep(s, s.step + 1); if (isBoss(s.order)) { s.phase = "map"; return s; } if (s.order % 3 === 0 && s.order) { s.phase = "fork"; s.fork = makeFork(s); return s; } return onward(s); }
  }
  if (s.phase === "fork") {
    const q = k === "y" && s.fork[a]; if (!q) return null; if (q.id === "beast") { s.way = { ...q }; return onward(s); }
    s.phase = q.id; s.fork = [q]; return s;
  }
  if (s.phase === "work") {
    const g = k === "u" && s.deck[a]; if (!g || shiny(g) || isAction(g)) return null; s.deck[a] = g + "+"; if (g === "cross" && s.deck.includes("cross")) s.deck[s.deck.indexOf("cross")] = "cross+"; return onward(s);   // both halves of a pair
  }
  if (s.phase === "event") { const q = s.fork[0]; if (k !== "e" || (a !== 0 && a !== 1) || !EVENTS[q.who][a ? "b" : "a"](s, q)) return null; s.told.push(q.who); return onward(s); }
  if (s.phase === "map" && k === "g") {
    if (!nextAreas(s).includes(a)) return null;
    s.order++; s.area = a; s.route.push(a); meetBoss(s); s.bonus = s.ray && s.ray === zoneOf(s.order) && !lapOf(s.order) ? 1 : 0; return startOrder(s);
  }
  return null;
}

// Crates that were lit leave for the train, and as many arrive with the same colours and values. They keep off glass, walls, boards,
// the squares just lit and marked squares, unless there is no other room, and leave ways to build: KEEP empty squares stay open on the light's path.
export const KEEP = 4;
function arrive(s, goods, lit) {
  const { cells } = s.board, r = rng(`${s.seed}/cargo/${tagOf(s)}${s.bonus ? "ray" : ""}/${s.shot}`), shut = i => s.plan?.walls?.includes(i) || s.plan?.locks?.includes(i), marked = i => s.board.hot?.includes(i) || s.board.points?.includes(i);
  const beam = simulate(s).events, path = new Set(beam.map(e => e.i)), near = new Set(), left = goods.slice();
  for (const e of beam) if (e.k === "pass" && !shut(e.i)) for (const d of [e.d + 1, e.d + 3]) for (let x = e.i % SIZE + DX[d % 4], y = Math.floor(e.i / SIZE) + DY[d % 4]; inside(x, y) && !stops(cells[at(x, y)], d % 4) && !cells[at(x, y)]?.glass && !shut(at(x, y)); x += DX[d % 4], y += DY[d % 4]) near.add(at(x, y));   // squares one mirror could reach
  if (s.due?.length) { for (const i of s.due.shift()) { const { c, v } = left.shift(); cells[i] = { crate: c, v }; s.moved.in.push(i); } }   // only the tutorial says where they go
  let open = [...path].filter(i => !cells[i] && !shut(i)).length;
  const clear = i => !shut(i) && !lit.has(i) && !marked(i), beside = i => s.powers.includes("fog") && DX.some((dx, d) => { const x = i % SIZE + dx, y = Math.floor(i / SIZE) + DY[d]; return inside(x, y) && path.has(at(x, y)); });   // the Fog Lamp pays for crates beside the light, so they don't land there for free
  [i => clear(i) && near.has(i) && !beside(i), i => clear(i) && !beside(i), clear, i => !shut(i) && !lit.has(i), i => !shut(i), () => true].forEach((fits, k) => {
    for (const i of shuffle(r, cellsWhere(s, (c, q) => !c && fits(q)))) { if (!left.length) return; if (path.has(i)) { if (k < 5 && open <= KEEP) continue; open--; } const { c, v } = left.shift(); cells[i] = { crate: c, v }; s.moved.in.push(i); }
  });
  s.seen = [...s.seen.filter(i => cells[i]?.crate && !s.moved.in.includes(i)), ...s.moved.in];
}

// Glass that this shot uses up: every piece the light hits under Fragile, and flares always. In the Glass House, everything.
export const burnt = (s, res) => spOf(s).frail ? cellsWhere(s, c => c?.glass) : res.glassHit.filter(i => (s.permits.includes("fragile") && !s.plan?.mute?.includes("fragile")) || s.board.cells[i]?.glass === "flare");

function fire(s) {
  const res = simulate(s), { cells } = s.board, has = p => s.permits.includes(p), plan = s.plan;
  // A boss always lives through the first shot: it takes half of his health at most. The run's score still gets all of it.
  const most = bossOf(s) && !s.shot && shotsAllowed(s) > 1 ? Math.ceil(targetOf(s) * HOLD) : Infinity, held = s.score + res.score > most;
  s.score = Math.min(Math.max(s.score, most), s.score + res.score); s.total = Math.min(TOP, s.total + res.score); s.best = Math.max(s.best, res.score); s.fires++;
  for (const c of cells) if (c?.glass === "safety") c.stock += SAFETY_STEP;
  for (const i of res.glassHit) if (cells[i].glass === "signal") cells[i].stock += SIGNAL_STEP;
  for (const i of burnt(s, res)) cells[i] = null;
  for (const i of res.thawed) delete cells[i].ice; for (const i of res.broken) if (cells[i]?.wall || cells[i]?.log !== undefined) cells[i] = null;
  s.twin = 0;
  s.seen = [...new Set([...s.seen, ...res.litCrates])];
  const lit = new Set(res.events.map(e => e.i)), fogged = new Set(res.events.filter(e => e.k === "fog").map(e => e.i)), out = [...lit].filter(i => res.litCrates.includes(i) || fogged.has(i)).map(i => ({ i, c: cells[i].crate, v: cells[i].v }));   // crates the Fog Lamp paid for go too
  s.moved = { out, in: [] };
  s.shot++; s.placed = 0; s.covered = 0; s.did = 0; s.boil = 0; s.plus = 0; s.turn = [];
  s.last = { score: res.score, cargo: res.cargo, chain: res.chain, ...(held ? { held: 1 } : {}) };
  if (s.score >= targetOf(s)) {
    const left = Math.max(0, shotsAllowed(s) - s.shot);
    const r = s.reward = { base: s.bonus ? BONUS : REWARD[s.order % 3], shots: left * SHOT_BONUS, left }; if (has("savings")) r.saved = SAVED; if (has("boiler")) s.steam++;
    if (!s.bonus && s.way) { const { prize, coins } = s.way; if (prize && s.permits.length < PERMIT_MAX) { earn(s, prize); r.prize = prize; } else r.way = coins || WILD_COINS; }
    s.phase = "won"; if (bossOf(s)) s.beaten.push(bossOf(s));
    if (s.form === 2) s.phase = "champion";   // the Director's part was given when he fell
    else if (!s.bonus && isBoss(s.order)) {
      const p = AREAS[s.area].power; if (p && s.powers.includes(p)) r.twice = TWICE; else if (p) { s.powers.push(p); r.part = p; }   // a new part works from the next order on
      if (s.order === LAST && hasSecond(s)) return second(s, out, lit);
      if (s.order === LAST && !s.endless && !s.special) s.phase = "champion";
    }
    if (s.special && s.step === ordersIn(s) - 1) s.phase = "champion"; if (spOf(s).poor) { Object.assign(r, { base: 0, shots: 0 }); delete r.way; delete r.twice; }
    s.coins += r.base + r.shots + (r.saved || 0) + (r.way || 0) + (r.twice || 0);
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
  for (const i of plan?.saws || []) if (cells[i]?.glass) cells[i] = null;
  sweep(s, plan);
  if (s.board.rock !== undefined && !cells[s.board.rock]?.crate) cells[s.board.rock] = { wall: 1, rock: 1 };
  for (const i of s.board.turn ? cells.keys() : s.board.points || []) if (canTurn(s, i)) { cells[i].rot = (cells[i].rot + 1) % GLASS[cells[i].glass].rot; cells[i].jam = 1; }
  if (plan?.dock) s.board.dock = plan.dock;
  s.hand.push(...s.held); s.held = [];
  if (plan?.nest && res.ends >= 3) { if (room(s) > 0) s.hand.push(plan.nest); else s.pile.unshift(plan.nest); }   // three beams win the stolen piece back; with a full hand it is the next one drawn
  couple(s); if (spOf(s).wheel) spin(s); else refill(s); makePlan(s, () => arrive(s, out, lit)); if (spOf(s).dark) s.seen = []; if (s.board.rock !== undefined) loosen(s);
  return s;
}

// The glass under the Mainspring's hand is swept off to the bottom of the pile. Half a Cross-dock takes the other half with it. Glass made with Mystery load is lost.
export function sweptBy(cells, squares) {   // the squares whose glass goes: what is under the hand, and the other half of any Cross-dock there
  const mates = matesOf(cells), gone = new Set();
  for (const i of squares || []) if (cells[i]?.glass) { gone.add(i); if (mates.has(i)) gone.add(mates.get(i)); }
  return [...gone].sort((a, b) => a - b);
}
function sweep(s, plan) {
  const { cells } = s.board;
  for (const i of sweptBy(cells, plan?.sweep)) { if (!cells[i].plain) s.pile.push(nameOf(cells[i])); cells[i] = null; }
}
// The Director is down and the Mainspring breaks out of his clock: the same order goes on, with its own health and fresh shots.
// The glass stays, the tower clock has stopped, and the pile is made again from the deck, without what is on the board or in the hand.
// What the Director's last shot did beyond his health is already taken from the new one, up to SPRING_CARRY of it.
function second(s, out, lit) {
  const { cells } = s.board, over = s.score - targetOf(s);
  s.form = 2; s.phase = "play"; s.score = Math.min(over, Math.round(SPRING * SPRING_CARRY)); s.carried = s.score;
  s.shot = 0; s.extra = 0; s.swaps = swapsOf(s); s.spent = []; s.turn = [];
  for (const { i, c, v } of out) { cells[i] = null; s.cargo.push(c + v); }
  for (const c of cells) if (c) { delete c.jam; if (c.glass) c.old = 1; }
  delete s.board.turn; s.hand.push(...s.held); s.held = [];
  couple(s);
  // What is in use comes out of the deck once. A piece polished during the order may be listed in the deck as a plain one.
  const rest = s.deck.slice(), used = [...cells.filter(c => c?.glass && !c.plain).map(nameOf), ...s.hand.filter(g => g !== "any")], take = g => { const k = rest.indexOf(g); if (k >= 0) rest.splice(k, 1); return k >= 0; };
  used.filter(g => !take(g)).forEach(g => take(shiny(g) ? base(g) : g + "+"));
  const r = rng(`${s.seed}/deck/${tagOf(s)}/spring`), wild = s.pile.includes("any");
  s.pile = shuffle(r, rest); if (wild && s.pile.length) s.pile[Math.floor(r() * s.pile.length)] = "any";
  refill(s); makePlan(s, () => arrive(s, out, lit)); return s;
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
// Daily runs: everything is open, and the day's seed picks the same engine, lamp part and Timetable level for everyone.
export const DAILY_LEVELS = 3;
export const dailyStart = seed => { const r = rng(seed + "/daily"); return startText({ open: TRACK.length, engine: pick(r, ENGINE_IDS), part: pick(r, POWERS), level: 1 + Math.floor(r() * DAILY_LEVELS) }); };
// A code holds the boards, the score to beat, and how its maker started: what was open, the engine, the lamp part and the Timetable.
export function challengeCode(seed, score, start = "") {
  const q = readStart(start), body = seed + enc(Math.min(score, 1073741823), 6) + enc(((q.open * ENGINE_IDS.length + ENGINE_IDS.indexOf(q.engine)) * (POWERS.length + 1) + POWERS.indexOf(q.part) + 1) * (LEVELS + 1) + q.level, 3);
  return `${body.slice(0, 6)}-${body.slice(6, 12)}-${body.slice(12)}${enc(hash("bf" + RULES_VERSION + body) % 1024, 2)}`;
}
export function readCode(text) {
  const t = String(text).toUpperCase().replace(/O/g, "0").replace(/[IL]/g, "1").replace(/[^0-9A-Z]/g, "");
  if (Number.isNaN(dec(t))) return null; if (t.length === 14) return { old: 1 };   // from a version with other rules
  const body = t.slice(0, -2), from = v => enc(hash("bf" + v + body) % 1024, 2) === t.slice(-2);
  if (t.length === 15) { for (let v = 4; v < 11; v++) if (from(v)) return { old: 1 }; return null; }
  if (t.length !== 17) return null; if (!from(RULES_VERSION)) { for (let v = 11; v < RULES_VERSION; v++) if (from(v)) return { old: 1 }; return null; }
  let n = dec(body.slice(12)); const take = q => { const v = n % q; n = Math.floor(n / q); return v; }, level = take(LEVELS + 1), part = POWERS[take(POWERS.length + 1) - 1], engine = ENGINE_IDS[take(ENGINE_IDS.length)], start = n <= TRACK.length && startText({ open: n, engine, part, level });
  return start && readStart(start) ? { seed: body.slice(0, 6), score: dec(body.slice(6, 12)), start } : null;
}
export const dailySeed = day => seedFrom(hash("bright-freight/daily/" + RULES_VERSION + "/" + day));
