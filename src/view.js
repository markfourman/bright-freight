// Draws the board, the beam and the send-off. It is told what happened; it never decides anything.
import { gainOf, SIZE, DX, DY, dockCell, at, canPlace, worthOf, flooded, facing, matesOf, burnt, isLastShot, HOOK } from "./rules.js";
import * as D from "./draw.js"; import * as T from "./train.js";
import { Fx } from "./fx.js";
import { paintScene, ambient, mossOf } from "./scene.js"; import { onPic, pic } from "./pics.js"; import burst from "./art/burst.webp"; import burstColour from "./art/burst-colour.webp"; export const burstPics = [burst, burstColour];
const { rgba } = D, PAD = 0.62, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = k => 1 - (1 - k) ** 3;
const LEVELS = { low: { dpr: 1, max: 450, bloom: 0 }, medium: { dpr: 1.5, max: 900, bloom: 0 }, high: { dpr: 2, max: 1600, bloom: 1 } };
const mk = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

export class View {
  constructor(canvas) {
    this.cv = canvas; this.x = canvas.getContext("2d", { alpha: false }); this.fx = new Fx(); this.opt = { quality: "auto", battery: false, calm: false, still: false, signs: true };
    this.level = "high"; this.s = null; this.area = "warehouse"; this.t = 0; this.last = 0; this.dirty = true; this.on = false; this.glows = {}; this.frames = { n: 0, sum: 0, worst: 0, list: [] };
    this.dirs = {}; this.light = mk(1, 1); this.marker = null; this.hint = null; this.preview = null; this.shot = null; this.send = null; this.haul = null; this.charge = 0; this.pops = []; this.doomed = new Set(); this.shards = []; this.keep = null; this.broke = false; this.short = false; this.sink = false; this.landing = null; this.dealt = null; this.blank = false; this.popped = null; this.cam = { z: 1, x: 0, y: 0, shake: 0, kick: 0 }; this.blast = null; onPic(() => { this.bg = null; this.dirty = true; });
    const loop = now => { requestAnimationFrame(loop); this.tick(now); }; requestAnimationFrame(loop);
  }
  setOptions(o) { Object.assign(this.opt, o); this.level = this.opt.quality === "auto" ? (this.opt.battery ? "medium" : this.level) : this.opt.quality; this.fx.calm = this.opt.calm; this.fx.still = this.opt.still; this.resize(); }
  resize(rect = this.rect) {
    if (!rect) return; this.rect = rect; const L = LEVELS[this.level];
    this.W = innerWidth; this.H = innerHeight; this.k = Math.min(devicePixelRatio || 1, L.dpr); this.fx.max = L.max;
    const w = Math.round(this.W * this.k), h = Math.round(this.H * this.k); if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; }
    this.S = Math.floor(Math.min(rect.w / (SIZE + PAD * 2), rect.h / (SIZE + PAD * 2 - 0.12)));
    const bw = this.S * SIZE; this.bx = Math.round(rect.x + (rect.w - bw) / 2); this.by = Math.round(rect.y + rect.h - bw - this.S * (PAD - 0.12)); this.bw = bw;
    this.by = Math.round(Math.max(rect.y + this.S * PAD, this.by - Math.max(0, (this.by - rect.y - this.S * PAD) * (this.sink ? 0.04 : 0.35))));
    this.hz = Math.max(this.by - this.S * 0.34, this.H * 0.13); this.sky = [Math.max(26, rect.y + 12), Math.max(rect.y + 50, this.by - this.S * 0.4)];
    this.light = mk(this.W / 4, this.H / 4); this.bg = null; this.pieces = null; this.dirty = true;
  }
  cell(i) { return [this.bx + (i % SIZE + 0.5) * this.S, this.by + (Math.floor(i / SIZE) + 0.5) * this.S]; }
  hit(px, py, slack = 0) { const x = (px - this.bx) / this.S, y = (py - this.by) / this.S; return x < -slack || y < -slack || x >= SIZE + slack || y >= SIZE + slack ? -1 : at(clamp(Math.floor(x), 0, SIZE - 1), clamp(Math.floor(y), 0, SIZE - 1)); }
  show(s, area, preview) { if (s.endless && s.order >= 15) area = "endless"; if (area !== this.area) { this.area = area; this.bg = null; } this.s = s; if (preview) this.aim(preview); else { this.preview = null; this.crack = undefined; this.hooked = undefined; this.mist = []; } this.pieces = null; this.dirty = true; }
  // Shows where the light will go, and turns each piece to face the light that reaches it first.
  get three() { return !!this.s?.permits?.includes("split") && !this.s.plan?.mute?.includes("split"); }   // a splitter that also lets light straight through
  aim(sim) { this.crack = sim.events.find(e => e.k === "smash")?.i; this.hooked = sim.events.find(e => e.hung)?.i; this.mist = sim.events.filter(e => e.k === "fog").map(e => e.i); this.doomed = new Set(this.s?.deck ? [...burnt(this.s, sim), ...(isLastShot(this.s) ? [] : [...(this.s.board.hot || []), this.s.board.rock].filter(i => this.s.board.cells[i]?.glass))] : []); this.preview = this.path(sim); const cut = this.s?.plan?.short; if (cut) { const end = sim.ticks - cut; this.preview = this.preview.filter(q => q.t0 < end); this.lost = sim.events.filter(e => e.t === Math.max(0, end - 1) && e.k !== "out" && e.k !== "wall").map(e => e.i); } else this.lost = null; this.dirs = {}; for (const e of sim.events) if (e.k === "glass") this.dirs[e.i] ??= e.d; this.pieces = null; this.dirty = true; }
  // The boss's move lands on the board: its marks drop in, in under half a second.
  land() { if (this.opt.still) return; this.landing = { t: 0 }; this.pieces = null; this.dirty = true; }
  // A new order's board is dealt out, corner to corner, in about half a second. blank: nothing on it yet, while the area's name shows.
  deal() { this.dirty = true; if (!this.opt.still && !window.BFquick) this.dealt = { t: 0 }; }
  // A piece just placed or turned gives a small bounce.
  note(i, n, col, wait = 0) { const S = this.S, d = this.s.board.dock; let [X, Y] = this.cell(i < 0 ? at(...dockCell(d)) : i); if (i < 0) { X = clamp(X - DX[d.side] * S, S * 0.5, this.W - S * 0.5); Y = clamp(Y - DY[d.side] * S, S * 0.7, this.H - S * 0.5); } this.pops.push({ i: -1, x: X, y: Y - S * 0.1, n, col, t: -wait / 1.5, slow: 1.5, big: 1.7 }); this.dirty = true; }   // a card has added this here. -1: at the train
  pop(i, by = 0.24) { if (!this.opt.still) this.popped = { i, by, t: 0 }; }
  // Part of the painted pieces, one square, moved by dy and scaled by z.
  patch(x, i, dy, z) { const { S, k } = this, m = S * 0.12, [X, Y] = this.cell(i), w = S + m * 2; x.drawImage(this.pieces, (S + (i % SIZE) * S - m) * k, (S + Math.floor(i / SIZE) * S - m) * k, w * k, w * k, X - w * z / 2, Y - w * z / 2 + dy, w * z, w * z); }
  // Glass that stays after a shot glows once. Glass that breaks (Fragile) leaves the board in pieces.
  keepGlow(cells) { this.keep = { cells, t: 0 }; }
  shatter(cells) {
    const S = this.S; for (const i of cells) { const c = this.s.board.cells[i]; if (!c?.glass) continue; const [x, y] = this.cell(i), col = D.tintOf(c.glass); if (this.opt.still) continue; for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283 + Math.random() * 0.5, v = S * (1.6 + Math.random() * 2.2); this.shards.push({ x: x + Math.cos(a) * S * 0.2, y: y + Math.sin(a) * S * 0.2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - S * 1.6, a, w: (Math.random() - 0.5) * 12, r: S * (0.1 + Math.random() * 0.1), col, t: 0 }); } }
    this.s = { ...this.s, board: { ...this.s.board, cells: this.s.board.cells.map((c, i) => cells.includes(i) ? null : c) } }; this.pieces = null; this.dirty = true;
  }
  // Lit crates hop onto the waiting wagons, and new ones drop in: under half a second. s: the board after both. out: what left. came: squares where a crate arrived.
  ship(s, out, came, done) {
    const gap = n => Math.min(0.02, 0.08 / Math.max(1, n - 1)); this.preview = null; this.s = s; this.dirs = { ...this.dirs }; this.pieces = null; this.dirty = true;
    this.haul = { t: 0, len: this.opt.still ? 0.3 : 0.46, done, had: s.cargo.length - out.length, out: out.map((q, k) => ({ ...q, k, at: k * gap(out.length) })), came: came.map((i, k) => ({ i, at: 0.16 + k * gap(came.length), ...s.board.cells[i] })), hide: new Set(this.opt.still ? [] : came), thud: 0 };
  }
  // The wagons wait along the side of the board next to the train, four crates to each.
  berth(k) { const { S } = this, flat = this.s.board.dock.side % 2 === 0, car = Math.floor(k / 4), a = this.bw / 2 + (car - 1) * S * 1.56 + (k % 4 - 1.5) * S * 0.31; return flat ? [this.bx + a, this.by + this.bw + S * 0.27] : [this.bx + this.bw + S * 0.3, this.by + a]; }
  wagons(x) {
    const s = this.s, flat = s.board.dock.side % 2 === 0, S = this.S, have = s.cargo || [], n = this.haul ? this.haul.had : have.length; x.fillStyle = "#aebccb"; for (const o of [-0.13, 0.13]) if (flat) x.fillRect(this.bx, this.by + this.bw + S * (0.27 + o) - 1, this.bw, 2); else x.fillRect(this.bx + this.bw + S * (0.3 + o) - 1, this.by, 2, this.bw);
    for (let c = 0; c < 3; c++) { const a = this.berth(c * 4 + 1), b = this.berth(c * 4 + 2); T.wagonTop(x, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, S, !flat); } for (let k = 0; k < Math.min(12, n); k++) D.crate(x, have[k][0], +have[k].slice(1), ...this.berth(k), S * 0.32, { signs: this.opt.signs, blank: true });
  }
  // The square under a held piece. It holds on to the last one until the spot is clearly past its edge, so nothing flickers.
  // off: the way the piece floats from the finger. Past the board's far sides a fast flick still counts; on the hand's side it doesn't.
  near(px, py, was, [ox, oy]) {
    const x = (px - this.bx) / this.S, y = (py - this.by) / this.S, X = was % SIZE, Y = Math.floor(was / SIZE), past = 0.1, far = 0.6; if (was >= 0 && x > X - past && x < X + 1 + past && y > Y - past && y < Y + 1 + past) return was;
    return x < (ox > 0 ? 0 : -far) || x >= SIZE + (ox < 0 ? 0 : far) || y < -far || y >= SIZE + (oy < 0 ? 0 : far) ? -1 : at(clamp(Math.floor(x), 0, SIZE - 1), clamp(Math.floor(y), 0, SIZE - 1));
  }
  mark(m) { this.marker = m; this.dirty = true; }
  couple(a, b) { this.link = { a, b, t: 0, len: window.BFquick ? 0.05 : 1.3 }; this.dirty = true; const [x, y] = this.cell(b); if (!this.opt.still) this.fx.sparks(x, y, "p", 16, this.S * 4, this.S); }
  reset() { this.landing = null; this.dealt = null; this.popped = null; this.blank = false; this.free = null; this.link = null; this.fx.clear(); this.pops = []; this.shards = []; this.keep = null; this.doomed = new Set(); this.shot = null; this.send = null; this.haul = null; this.marker = null; this.hint = null; this.preview = null; this.crack = undefined; this.mist = []; this.charge = 0; this.cam = { z: 1, x: 0, y: 0, shake: 0, kick: 0 }; this.blast = null; this.dirty = true; }
  // The total lands. tier: 0 to 3, how big it is. The board jumps, and a big one bursts with light.
  slam(tier) { if (!this.opt.still) { const c = this.cam; if (c.z < 1.02) { c.x = this.bx + this.bw / 2; c.y = this.by + this.bw / 2; } c.shake = this.S * [0.04, 0.08, 0.15, 0.24][tier]; c.kick = [0.01, 0.02, 0.045, 0.07][tier]; } if (tier > 1) this.blast = { t: 0, tier, len: tier > 2 ? 1.5 : 1 }; this.dirty = true; }

  // Turns the list of events into line pieces with a start and an end time.
  path(sim) {
    const out = [], S = this.S;
    for (const e of sim.events) {
      const [x, y] = this.cell(e.i), dx = DX[e.d] * S / 2, dy = DY[e.d] * S / 2;
      if (e.k === "crate" || e.k === "glass" || e.k === "pass" || e.k === "through" || e.k === "thaw" || e.k === "smash" || e.k === "tunnel") out.push({ x1: x - dx, y1: y - dy, x2: x, y2: y, t0: e.t, t1: e.t + 0.5, c: e.c });
      else if (e.k === "fade") out.push({ x1: x - dx, y1: y - dy, x2: x - dx * 0.45, y2: y - dy * 0.45, t0: e.t, t1: e.t + 0.3, c: e.c });
      else if (e.k === "wall") out.push({ x1: x - dx, y1: y - dy, x2: x - dx * 0.86, y2: y - dy * 0.86, t0: e.t, t1: e.t + 0.1, c: e.c });
      else if (e.k === "out") out.push({ x1: x, y1: y, x2: x + dx, y2: y + dy, t0: e.t + 0.5, t1: e.t + 1, c: e.c });
      else if (e.k === "exit" || e.k === "in") { const f = e.k === "in" ? -1 : 1; out.push({ x1: x + dx * f * (f < 0 ? 1.7 : 1), y1: y + dy * f * (f < 0 ? 1.7 : 1), x2: x + dx * f * (f < 0 ? 1 : 1.7), y2: y + dy * f * (f < 0 ? 1 : 1.7), t0: e.t + (f < 0 ? -0.2 : 1), t1: e.t + (f < 0 ? 0 : 1.3), c: e.c }); }
    }
    return out;
  }
  fire(sim, area, hitFn, done, close = 0) {   // close: 1 when it ends near the target, one side or the other; 2 for an unusually large shot
    const hits = sim.events.filter(e => e.k !== "out" && e.k !== "pass" && e.k !== "exit" && e.k !== "in" && e.k !== "fade");
    this.shot = { segs: this.path(sim), hits, k: 0, t: -1.6, end: sim.ticks + 0.4, chain: 1, hitFn, done, fade: 1, fast: 1, lit: new Map(), close: close ? hits.findLastIndex(e => e.k === "crate") : -1, big: close === 2, hold: 0, zoomed: false }; if (close > 1) { pic(burst); pic(burstColour); } this.preview = null; this.marker = null; this.hint = null; this.keep = null; this.broke = false; this.crackN = 0; this.charge = 1;
  }
  skip() { if (this.shot) this.shot.fast = 6; if (this.haul) this.haul.t = this.haul.len; if (this.send) this.send.t = Math.max(this.send.t, this.send.len); }
  sendOff(s, lit, area, done, big) {
    T.painted(); this.pops = []; const now = lit.slice(0, 8).map(i => ({ i, c: s.board.cells[i].crate, v: s.board.cells[i].v })), on = now.length < 8 ? (s.cargo || []).slice(now.length - 8).map(q => ({ on: 1, c: q[0], v: +q.slice(1) })) : [], cars = [...on, ...now].map((q, k) => ({ ...q, k })), first = Math.max(1, Math.ceil(cars.length / 4)), packed = s.board.cells.flatMap((c, i) => c?.glass ? [i] : []).slice(0, 12);
    this.send = { t: 0, len: this.opt.still ? 1.5 : 2.7, done, cars, first, wagons: packed.length ? first + 1 : 2, glass: packed.map((i, k) => ({ i, k, ...s.board.cells[i], dir: this.dirs[i] || 0 })), hide: new Set([...lit.slice(0, 8), ...packed]), spin: 0, big };
    this.pieces = null; const [y0, y1] = this.sky, top = Math.min(y0, 40), low = Math.max(y1, this.H * 0.42), span = Math.min(this.W * 0.8, (low - top) * 1.5);
    const kinds = { mirror: "line", splitter: "diamond", prism: "triangle", red: "ring", green: "ring", blue: "ring", back: "ring", cross: "ring", express: "cross", convoy: "cross", double: "square", safety: "square", flare: "ball", signal: "cross", weigh: "square", dye: "ring", lantern: "ball", header: "diamond" }, col = { mirror: "c", splitter: "c", prism: "p", red: "r", green: "g", blue: "b", back: "p", cross: "p", express: "w", convoy: "b", double: "w", safety: "g", flare: "r", signal: "r", weigh: "w", dye: "p", lantern: "w", header: "r" };
    // The finale is your own board, written in the sky.
    s.board.cells.forEach((c, i) => { if (!c || c.wall || c.mouth || c.log !== undefined) return; const fx = this.W / 2 + ((i % SIZE) - (SIZE - 1) / 2) / (SIZE - 1) * span, fy = top + (Math.floor(i / SIZE) + 0.5) / SIZE * (low - top), wait = 0.25 + Math.random() * (this.opt.still ? 0.5 : 1.3); this.fx.shell(this.W / 2 + (Math.random() - 0.5) * this.W * 0.5, this.H * 0.62, fx, fy, c.glass ? col[c.glass] : c.crate === "w" ? "w" : c.crate, Math.min(this.W, this.H) * (c.glass ? 0.24 : 0.17) * (big ? 1.3 : 1), c.glass ? kinds[c.glass] : "ball", wait); });
    for (let i = 0; i < 7; i++) this.fx.shell(this.W * (0.15 + Math.random() * 0.7), this.H * 0.62, this.W * (0.1 + 0.8 * ((i * 0.618 + 0.2) % 1)), top + Math.random() * (low - top) * 0.7, "wcrgbpw"[i], Math.min(this.W, this.H) * (0.2 + Math.random() * 0.12), "ball", 0.2 + i * 0.2);
    if (big) for (let i = 0; i < 14; i++) this.fx.shell(Math.random() * this.W, this.H * 0.7, Math.random() * this.W, this.H * (0.08 + Math.random() * 0.4), "rgbwpc"[i % 6], Math.min(this.W, this.H) * 0.22, "ball", 0.3 + i * 0.16);
  }

  tick(now) {
    if (!this.on || !this.rect || document.hidden) { this.last = now; return; }
    const busy = this.shot || this.send || this.haul || this.landing || this.dealt || this.popped || this.link || this.pops.length || this.shards.length || this.keep || this.fx.busy || this.charge > 0 || this.blast || this.cam.z > 1.002 || this.cam.shake > 0.2 || this.cam.kick > 0.001, idle = !busy && !this.dirty;
    if (idle && (this.opt.battery || this.opt.still)) { this.last = now; if (!this.hint) return; }
    if (idle && now - this.last < 30) return;                       // calm moments run at half speed to save the battery
    const real = (now - this.last) / 1000, dt = Math.min(0.05, real); this.last = now; this.t += dt;
    if (busy && real < 0.5) { const f = this.frames; f.n++; f.sum += real * 1000; f.worst = Math.max(f.worst, real * 1000); f.list.push(real * 1000); if (f.list.length > 600) f.list.shift(); this.auto(real * 1000); }
    this.update(dt); this.fx.step(dt); this.render(); this.dirty = false;
  }
  // Quality only ever steps down, and only when the phone is clearly struggling.
  auto(ms) { if (this.opt.quality !== "auto") return; this.slow = (this.slow ?? 16) * 0.96 + ms * 0.04; this.seen = (this.seen || 0) + 1; if (this.seen > 24 && this.slow > 23 && this.level !== "low") { this.level = this.level === "high" ? "medium" : "low"; this.seen = 0; this.slow = 16; this.onLevel?.(this.level); this.resize(); if (this.shot) this.shot.lit.clear(); } }
  update(dt) {
    const q = this.shot, S = this.S; if (this.link && (this.link.t += dt) > this.link.len) this.link = null; for (const p of this.pops) p.t += dt / (p.slow || 1); this.pops = this.pops.filter(p => p.t < 1); if (this.keep && (this.keep.t += dt) > 1.4) this.keep = null; if (this.dealt && (this.dealt.t += dt) > 0.6) this.dealt = null; if (this.popped && (this.popped.t += dt) > 0.2) this.popped = null; if (this.landing && (this.landing.t += dt) > 0.42) { this.landing = null; this.pieces = null; } for (const p of this.shards) { p.t += dt; p.vy += S * 11 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt; } this.shards = this.shards.filter(p => p.t < 0.75);
    if (q) {
      // Slow motion up to the last crate, with the picture closing in on the light: about a second for a close call, a little more for a huge shot.
      const near = q.close >= q.k && q.fast === 1, slow = near && q.t > q.hits[q.close].t - (q.big ? 1.3 : 1.1);
      if (q.hold > 0 && q.fast === 1) q.hold -= dt;           // everything stops for a blink when the multiplier is multiplied
      else if (slow) q.t += dt * (q.big ? 1.15 : 1.7);
      else if (q.t < q.end) q.t += dt * Math.min(24, 8.5 + Math.max(0, q.t) * 0.7) * q.fast * (q.rate || 1);
      else q.fade -= dt * (q.fast > 1 ? 6 : q.rate ? 4 : 1.9);
      while (q.k < q.hits.length && q.hits[q.k].t + 0.5 <= q.t) {
        const e = q.hits[q.k++], [x, y] = this.cell(e.i); q.lit.set(e.i, this.t);
        // What this hit is worth: gold for the multiplier, white for cargo, as in the sum below the board.
        const pop = (n, col) => { const same = this.pops.filter(p => p.i === e.i).length; this.pops.push({ i: e.i, x, y: y - S * (0.12 + 0.26 * Math.min(2, same)), n: "+" + n, col, t: 0 }); }; if (e.add) pop(e.add, "#ffd35c"); if (e.v || e.pay) pop(e.v || e.pay, e.k === "fog" ? "#cfe9ff" : "#ffffff");
        if (e.mul) { this.pops.push({ i: e.i, x, y: y - S * 0.1, n: "×" + e.mul, col: "#ff8a4a", t: 0, big: 2.1, slow: 1.25 }); this.fx.sparks(x, y, "r", 22, S * 5, S); this.fx.sparks(x, y, "w", 14, S * 4, S); if (!this.opt.still) { q.hold = 0.13; const c = this.cam; if (c.z < 1.02) { c.x = x; c.y = y; } c.shake = Math.max(c.shake, S * 0.1); c.kick = 0.05; } }
        q.chain += e.add || 0; if (e.k === "glass") { this.fx.sparks(x, y, e.c, 7, S * 3, S); }
        else if (e.k === "thaw") this.fx.sparks(x, y, "c", 16, S * 3, S);
        else if (e.k === "smash") { this.fx.sparks(x, y, "w", 18, S * 4, S); if (!this.opt.still) for (let k = 0; k < 8; k++) { const a = Math.random() * 6.283, v = S * (1.5 + Math.random() * 2.5); this.shards.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - S * 1.5, a, w: (Math.random() - 0.5) * 12, r: S * 0.16, col: "150,146,150", t: 0 }); } this.s = { ...this.s, board: { ...this.s.board, cells: this.s.board.cells.map((c, i) => i === e.i ? null : c) }, plan: this.s.plan?.walls ? { ...this.s.plan, walls: this.s.plan.walls.filter(i => i !== e.i) } : this.s.plan }; this.pieces = null; }
        else if (e.k === "wall") this.fx.sparks(x - DX[e.d] * S * 0.45, y - DY[e.d] * S * 0.45, e.c, 6, S * 2, S);
        else if (e.k === "crate") { const [a, b] = this.sky, c = e.c === "w" ? this.s.board.cells[e.i]?.crate || "w" : e.c; this.fx.shell(x, y, clamp(x + (Math.random() - 0.5) * this.W * 0.35, 30, this.W - 30), a + Math.random() * (b - a) * 0.75, c, Math.min(this.W, this.H) * Math.min(0.42, 0.13 + q.chain * 0.014 + (e.match ? 0.05 : 0))); this.fx.sparks(x, y, c, 6, S * 2.4, S); }
        if (q.k - 1 === q.close && !this.opt.still && q.fast === 1) this.cam.shake = Math.max(this.cam.shake, S * 0.09);
        q.hitFn?.(e, q);
      }
      this.follow(q, slow, dt);
      if (q.fade <= 0) { this.shot = null; this.charge = 0; q.done?.(); }
    }
    { const c = this.cam; c.shake *= Math.exp(-dt * 8); c.kick *= Math.exp(-dt * 11); if (!q) c.z += (1 - c.z) * (1 - Math.exp(-dt * 14)); if (this.blast && (this.blast.t += dt / this.blast.len) >= 1) this.blast = null; }
    const h = this.haul; if (h) { h.t += dt; if (!this.opt.still) for (const c of h.came.slice(h.thud)) if (h.t >= c.at + 0.2) { h.thud++; const [X, Y] = this.cell(c.i); this.fx.sparks(X, Y + S * 0.4, "w", 5, S * 1.6, S * 0.6); this.onThud?.(h.thud, h.came.length); } if (h.t >= h.len) { this.haul = null; this.pieces = null; this.dirty = true; h.done?.(); } }
    const z = this.send;
    if (z) { z.t += dt; if (z.t >= z.len) { this.send = null; this.pieces = null; z.done?.(); } }
  }

  // Closes in on the tip of the light that is on its way to the last crate, and springs back once it has got there.
  follow(q, slow, dt) {
    const c = this.cam, zoom = slow && !this.opt.still; if (zoom !== q.zoomed) { q.zoomed = zoom; const y = q.close >= 0 ? this.cell(q.hits[q.close].i)[1] : 0; this.onZoom?.(zoom, y < this.by + this.bw / 2); }
    if (!zoom) { c.z += (1 - c.z) * (1 - Math.exp(-dt * 14)); return; }
    const [tx, ty] = this.cell(q.hits[q.close].i); let X = tx, Y = ty, best = 1e9; for (const s of q.segs) if (q.t >= s.t0 && q.t <= s.t1) { const k = (q.t - s.t0) / (s.t1 - s.t0), a = s.x1 + (s.x2 - s.x1) * k, b = s.y1 + (s.y2 - s.y1) * k, d = Math.hypot(a - tx, b - ty); if (d < best) { best = d; X = a; Y = b; } }
    if (c.z < 1.02) { c.x = X; c.y = Y; } else { const f = 1 - Math.exp(-dt * 8); c.x += (X - c.x) * f; c.y += (Y - c.y) * f; } c.z += ((q.big ? 2 : 1.75) - c.z) * (1 - Math.exp(-dt * 4.5));
  }
  glow(c) { if (!this.glows[c]) { const g = mk(128, 128), x = g.getContext("2d"), r = x.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, rgba(c, 0.9)); r.addColorStop(0.35, rgba(c, 0.35)); r.addColorStop(1, rgba(c, 0)); x.fillStyle = r; x.fillRect(0, 0, 128, 128); this.glows[c] = g; } return this.glows[c]; }
  spot(x, c, X, Y, r, a) { x.globalAlpha = a; x.drawImage(this.glow(c), X - r, Y - r, r * 2, r * 2); x.globalAlpha = 1; }
  paintBack() {
    const c = mk(this.W * this.k, this.H * this.k), x = c.getContext("2d"); x.scale(this.k, this.k); paintScene(x, this.W, this.H, this.area);
    // The board is a floating island of paving stones with a grassy edge, like the cover.
    const { bx, by, bw, S } = this, m = S * 0.2; let a = 7; const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
    const rim = (d, wob, drop = 0) => { x.beginPath(); const P = []; for (let e = 0; e < 4; e++) for (let i = 0; i < 9; i++) { const f = i / 9 * (bw + d * 2) - d, o = d + (r() - 0.5) * wob; P.push(e === 0 ? [bx + f, by - o] : e === 1 ? [bx + bw + o, by + f] : e === 2 ? [bx + bw - f, by + bw + o + drop * r()] : [bx - o, by + bw - f]); } P.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); };
    x.fillStyle = "rgba(3,9,18,.55)"; rim(m * 1.6, m * 0.4, S * 0.55); x.fill(); const rock = x.createLinearGradient(0, by, 0, by + bw + S * 0.5); rock.addColorStop(0, "#353f4c"); rock.addColorStop(1, "#2a2836"); x.fillStyle = rock; rim(m * 1.25, m * 0.4, S * 0.4); x.fill(); x.lineJoin = "round"; x.strokeStyle = D.INK; x.lineWidth = Math.max(2, S * 0.05); x.stroke();
    // edge stones, some of them mossy
    const moss = mossOf(this.area); for (let e = 0; e < 4; e++) { let p = -m; while (p < bw + m * 0.5) { const w = S * (0.28 + r() * 0.3), d = m * (0.9 + r() * 0.35), g = r() < 0.42, l = Math.min(w, bw + m - p) - 2, box = e === 0 ? [bx + p, by - d, l, d] : e === 1 ? [bx + bw, by + p, d, l] : e === 2 ? [bx + p, by + bw, l, d] : [bx - d, by + p, d, l], tone = r() * 14; x.fillStyle = g ? moss : `rgb(${74 + tone},${88 + tone},${104 + tone})`; D.rr(x, ...box, S * 0.05); x.fill(); x.fillStyle = "rgba(255,255,255,.1)"; x.fillRect(box[0] + 2, box[1] + 1, box[2] - 4, 1.5); if (g) { x.strokeStyle = "#7fae5e"; x.lineWidth = 1.4; x.beginPath(); for (let k = 0; k < 4; k++) { const gx = box[0] + r() * box[2], gy = box[1] + r() * box[3]; x.moveTo(gx, gy + 2); x.lineTo(gx + (r() - 0.5) * 4, gy - 4 - r() * 3); } x.stroke(); } p += w; } }
    x.fillStyle = D.INK; D.rr(x, bx - 4, by - 4, bw + 8, bw + 8, S * 0.1); x.fill();
    for (let i = 0; i < SIZE * SIZE; i++) { const [X, Y] = this.cell(i); D.tile(x, X, Y, S, i % SIZE + Math.floor(i / SIZE)); }
    this.bg = c;
  }
  paintPieces(only = -1) {   // only: one square, painted over what is there
    const m = this.S, c = only < 0 ? mk((this.bw + m * 2) * this.k, (this.bw + m * 2) * this.k) : this.pieces, x = c.getContext("2d"); x.setTransform(this.k, 0, 0, this.k, (m - this.bx) * this.k, (m - this.by) * this.k);
    const dark = this.s.hideColours ? new Set(this.s.seen) : null, mates = matesOf(this.s.board.cells), pairs = [...mates].filter(([a, b]) => a < b).map(p => p.sort((a, b) => a - b)).sort((a, b) => this.s.board.cells[a[0]].n - this.s.board.cells[b[0]].n);
    const plan = this.s.plan, fresh = this.landing ? [...(plan?.bricks || []), ...(plan?.ice || [])] : []; if (only < 0) { this.marks(x); this.under(x, plan); }
    this.s.board.cells.forEach((q, i) => { if (!q || (only >= 0 && i !== only) || (this.send || this.haul)?.hide.has(i)) return; const [X, Y] = this.cell(i); if (q.wall && !fresh.includes(i)) D.wall(x, X, Y, this.S, q.brick, q.rock); else if (q.wall) return; else if (q.mouth) D.mouth(x, X, Y, this.S); else if (q.log !== undefined) D.log(x, X, Y, this.S, q.log); else if (q.crate) { D.crate(x, q.crate, worthOf(this.s, i), X, Y, this.S, { signs: this.opt.signs, hidden: dark && !dark.has(i) && !this.shot?.lit.has(i) }); if (q.ice && !fresh.includes(i) && !this.shot?.lit.has(i)) D.ice(x, X, Y, this.S); } else { D.glass(x, q.glass, X, Y, this.S, { rot: q.rot, dir: this.dirs[i] || 0, three: this.three, signs: this.opt.signs, label: q.stock !== undefined ? "+" + (q.stock + 10) : "", up: !!q.up, plain: !!q.plain, gain: gainOf(this.s, q.glass, { up: !!q.up, plain: !!q.plain, stock: q.stock }), pair: q.glass === "cross" ? (mates.has(i) ? 1 + pairs.findIndex(p => p.includes(i)) : -1) : 0, crack: !this.doomed.has(i) || this.send ? 0 : this.shot?.lit.has(i) ? 2 : 1 }); const S = this.S, bd = this.s.board; if (q.jam) D.turnSign(x, X + S * 0.3, Y + S * 0.29, S * 0.13); else if (!this.send && bd.points?.includes(i)) D.turnSign(x, X + S * 0.3, Y + S * 0.29, S * 0.13, 1, "#d9c2ff"); if (!this.send && bd.hot?.includes(i)) D.flame(x, X + S * 0.31, Y + S * 0.27, S * 0.17); } });
    if (only < 0 && !this.send && pairs.length && !this.s.hideColours) { x.save(); x.globalCompositeOperation = "destination-over"; x.lineCap = "round"; x.setLineDash([0.1, this.S * 0.17]); x.lineWidth = this.S * 0.07; x.strokeStyle = "rgba(214,150,255,.8)"; for (const [a, b] of pairs) { x.beginPath(); x.moveTo(...this.cell(a)); x.lineTo(...this.cell(b)); x.stroke(); } x.restore(); }   // a dotted line joins the two halves of a Cross-dock, behind the pieces
    if (only < 0 && !this.send && this.s.board.tide) D.tide(x, this.bx, this.by + (SIZE - 1) * this.S, this.bw, this.S, flooded(this.s));
    if (only < 0 && !this.landing && !this.send) this.over(x, plan); this.pieces = c;
  }
  // The area's danger, painted on the paving: hot plates and railway points.
  marks(x) { if (this.send) return; const b = this.s.board; for (const i of b.hot || []) D.hot(x, ...this.cell(i), this.S); for (const i of b.points || []) if (!b.cells[i]?.wall) D.points(x, ...this.cell(i), this.S); if (b.rock !== undefined) { const [X, Y] = this.cell(b.rock); D.band(x, X - this.S / 2, Y - this.S / 2, this.S, this.S, this.S, "255,150,60"); } }
  // The marks of the boss's move: bands under the pieces, signs over them.
  under(x, p) {
    if (!p || this.send) return; const { bx, by, bw, S } = this, col = (c, rgb, dash) => D.band(x, bx + c * S, by, S, bw, S, rgb, dash), row = (r, rgb) => D.band(x, bx, by + r * S, bw, S, S, rgb);
    for (const c of p.cols || []) col(c, "255,150,60"); p.heads?.forEach((c, k) => k === p.lit ? col(c, "255,211,92", false) : col(c, "150,160,180")); if (p.ice && p.row !== undefined) row(p.row, "150,222,255"); if (p.saws) { row(p.row, "255,120,80"); if (p.col !== undefined) col(p.col, "255,120,80"); }
  }
  over(x, p, k = 1) {   // k: 0 to 1 while they drop in
    if (!this.send && !this.shot) for (const i of [...(this.s.board.hot || []), ...(this.s.board.rock !== undefined ? [this.s.board.rock] : [])]) if (!this.s.board.cells[i] || this.s.board.cells[i].glass) { const [X, Y] = this.cell(i); D.warn(x, X + this.S * 0.3, Y + this.S * 0.29, this.S * 0.15); }
    if (this.s.board.rock !== undefined) { const i = this.s.board.rock, [X, Y] = this.cell(i); if (this.s.board.cells[i]) D.falling(x, X + this.S * 0.27, Y - this.S * 0.22, this.S * 0.5); else D.falling(x, X, Y, this.S); }
    if (!p) return; const S = this.S, z = 1 + (1 - k) * 0.7, put = (i, f) => { const [X, Y] = this.cell(i); x.globalAlpha = Math.min(1, k * 2); f(X, Y, S * z); x.globalAlpha = 1; };
    for (const i of p.walls || []) put(i, (X, Y, s) => D.planks(x, X, Y, s)); for (const i of p.locks || []) put(i, (X, Y, s) => (p.id === "bison" ? D.hooves : p.id === "creeper" ? D.web : D.padlock)(x, X, Y, s)); if (p.from !== undefined && !this.s.board.cells[p.from]) put(p.from, (X, Y, s) => D.feather(x, X, Y, s * 0.6));
    if (k < 1) { for (const i of p.bricks || []) put(i, (X, Y, s) => D.wall(x, X, Y, s, 1)); for (const i of p.ice || []) put(i, (X, Y, s) => D.ice(x, X, Y, s)); }
    for (const c of p.cols || []) for (let r = 0; r < SIZE; r++) if (!this.s.board.cells[at(c, r)] && canPlace(this.s, at(c, r))) put(at(c, r), (X, Y, s) => D.turnSign(x, X, Y, s * 0.16, 0.75));
    if (p.heads) for (const c of p.heads) for (let r = 0; r < SIZE; r++) if (!this.s.board.cells[at(c, r)] && canPlace(this.s, at(c, r))) put(at(c, r), (X, Y, s) => { x.globalAlpha *= 0.8; D.num(x, c === p.heads[p.lit] ? "×2" : "×½", X, Y, s * 0.3, c === p.heads[p.lit] ? "#ffd35c" : "#c3cbd8"); });
    for (const i of p.bricks || []) put(i, (X, Y, s) => D.band(x, X - s / 2, Y - s / 2, s, s, s, "255,150,60"));
    for (const r of p.wet || []) { x.globalAlpha = Math.min(1, k * 2); D.tide(x, this.bx, this.by + r * S, this.bw, S, true); x.globalAlpha = 1; }
    for (const i of p.guard || []) if (this.s.board.cells[i]?.crate) put(i, (X, Y, s) => D.guard(x, X, Y, s)); for (const i of p.bolt || []) if (this.s.board.cells[i]?.crate) put(i, (X, Y, s) => D.bolt(x, X, Y, s));
    for (const i of p.saws || []) { const c = this.s.board.cells[i]; if (c?.glass) put(i, (X, Y, s) => D.saw(x, X + S * 0.31, Y + S * 0.29, s * 0.14)); else if (!c) put(i, (X, Y, s) => D.saw(x, X, Y, s * 0.17, 0.75)); }
    if (p.dock) { const [a, b] = dockCell(p.dock), d = p.dock.side; put(at(a, b), (X, Y, s) => D.goHere(x, X - DX[d] * S * 0.86, Y - DY[d] * S * 0.86, s * 0.62, d)); }
  }
  // Coloured light has its own line pattern as well as its colour: red dashes, green dots, blue double line.
  strokeSegs(x, segs, t, w, alpha, core) {
    const by = {}; for (const s of segs) if (t === null || t > s.t0) (by[s.c] ||= []).push(s);
    x.lineCap = "round";
    for (const c in by) {
      x.beginPath(); for (const s of by[c]) { const k = t === null ? 1 : Math.min(1, (t - s.t0) / (s.t1 - s.t0)); x.moveTo(s.x1, s.y1); x.lineTo(s.x1 + (s.x2 - s.x1) * k, s.y1 + (s.y2 - s.y1) * k); }
      x.strokeStyle = core ? `rgba(255,252,240,${alpha})` : rgba(c, alpha); x.lineWidth = w;
      if (core && this.opt.signs) { if (c === "r") x.setLineDash([w * 2.6, w * 2.6]); if (c === "g") x.setLineDash([0.1, w * 2]); }
      x.stroke(); x.setLineDash([]);
      if (core && this.opt.signs && c === "b") { const op = x.globalCompositeOperation; x.globalCompositeOperation = "source-over"; x.strokeStyle = "rgba(16,70,130,.95)"; x.lineWidth = w * 0.42; x.stroke(); x.globalCompositeOperation = op; }
    }
  }
  render() {
    const x = this.x, { W, H, S, k } = this, q = this.shot, z = this.send; if (!this.s) return;
    if (!this.bg) this.paintBack(); if (!this.pieces) this.paintPieces();
    // The camera: closer to one spot, with a jolt when something lands. Everything below is drawn through it.
    const cam = this.cam, jolt = cam.shake > 0.2, Z = cam.z * (1 + cam.kick) * (jolt ? 1 + 2.4 * cam.shake / Math.min(W, H) : 1);
    if (Z > 1.001) { const jx = jolt ? Math.sin(this.t * 71) * cam.shake : 0, jy = jolt ? Math.cos(this.t * 59) * cam.shake * 0.8 : 0; x.setTransform(k * Z, 0, 0, k * Z, k * (clamp(cam.x, 0, W) * (1 - Z) + jx), k * (clamp(cam.y, 0, H) * (1 - Z) + jy)); x.drawImage(this.bg, 0, 0, W, H); }
    else { x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(this.bg, 0, 0); x.setTransform(k, 0, 0, k, 0, 0); }
    const rim = S * 0.45;
    if (!this.opt.battery) { x.save(); x.beginPath(); x.rect(0, 0, W, H); x.rect(this.bx - rim, this.by - rim, this.bw + rim * 2, this.bw + rim * 2); x.clip("evenodd"); ambient(x, W, H, this.area, this.opt.still ? 0 : this.t); x.restore(); }   // lamp light stays off the board
    // the bare board is part of the background, so keep reflections and rockets off it
    x.save(); x.beginPath(); x.rect(0, 0, W, H); x.rect(this.bx + this.bw + S * 0.2, this.by - S * 0.2, -this.bw - S * 0.4, this.bw + S * 0.4); x.clip("evenodd"); if (this.level !== "low" && this.fx.p.length) this.fx.draw(x, this.area === "yard" ? 0.18 : 0.42, this.hz, /harbour|pass/.test(this.area) ? S * 0.12 : S * 0.03); x.restore();
    // the train and its headlight
    const d = this.s.board.dock, [cx, cy] = dockCell(d), [px, py] = this.cell(at(cx, cy)), ex = px - DX[d.side] * S * 0.54, ey = py - DY[d.side] * S * 0.54;
    if (!z) for (const e of this.s.twin ? [d, facing(d)] : [d]) { const [a, b] = this.cell(at(...dockCell(e))), X = a - DX[e.side] * S * 0.54, Y = b - DY[e.side] * S * 0.54; T.locoTop(x, X, Y, S, e.side, 0.6 + 0.4 * (q ? 1 : 0.5 + 0.5 * Math.sin(this.t * 2)), this.short && DY[e.side] > 0, !!this.gold, this.s.powers?.length || 0); x.globalCompositeOperation = "lighter"; this.spot(x, "w", X - DX[e.side] * S * 0.2, Y - DY[e.side] * S * 0.2, S * (q ? 1.5 : 0.75), q ? 0.9 : 0.55); x.globalCompositeOperation = "source-over"; }
    if (!z) this.wagons(x);
    if (this.preview && !q && !z && !this.blank && !this.dealt) { x.globalAlpha = 0.5; this.strokeSegs(x, this.preview, null, S * 0.1, 0.35); this.strokeSegs(x, this.preview, null, S * 0.045, 0.85, true); x.globalAlpha = 1; }
    // The squares a picked card can go on. A dashed gold rim: there is old glass there, and the new piece would take its place.
    if (this.free && !q && !z && !this.blank && !this.dealt) { const a = this.opt.still ? 0.8 : 0.62 + 0.26 * Math.sin(this.t * 3.2); for (const [i, over] of this.free) { if (over) continue; const [X, Y] = this.cell(i); D.rr(x, X - S * 0.44, Y - S * 0.44, S * 0.88, S * 0.88, S * 0.12); x.fillStyle = `rgba(143,247,255,${0.2 * a})`; x.fill(); x.lineWidth = S * 0.042; x.strokeStyle = `rgba(143,247,255,${0.85 * a})`; x.stroke(); } }
    // The two halves of a Cross-dock have just been joined.
    if (this.link && !q && !z) { const l = this.link, [X1, Y1] = this.cell(l.a), [X2, Y2] = this.cell(l.b), f = this.opt.still ? 1 : ease(Math.min(1, l.t / 0.3)), a = Math.min(1, (l.len - l.t) * 3); x.save(); x.globalAlpha = Math.max(0, a); x.lineCap = "round"; for (const [w, c] of [[0.2, "rgba(198,112,255,.45)"], [0.09, "#c670ff"], [0.035, "#fff"]]) { x.lineWidth = S * w; x.strokeStyle = c; x.beginPath(); x.moveTo(X1, Y1); x.lineTo(X1 + (X2 - X1) * f, Y1 + (Y2 - Y1) * f); x.stroke(); } for (const [X, Y] of [[X1, Y1], [X2, Y2]]) { x.lineWidth = S * 0.06; x.strokeStyle = "#e9c8ff"; x.beginPath(); x.arc(X, Y, S * (0.42 + 0.16 * f), 0, 6.283); x.stroke(); } x.restore(); }
    const hint = this.hint; if (hint && !q && !z) { const [X, Y] = this.cell(hint.i), a = 0.55 + 0.45 * Math.sin(this.t * 5); x.strokeStyle = hint.ok ? `rgba(90,255,150,${a})` : `rgba(255,201,92,${a})`; x.lineWidth = S * 0.07; D.rr(x, X - S * 0.46, Y - S * 0.46, S * 0.92, S * 0.92, S * 0.12); x.stroke(); x.globalCompositeOperation = "lighter"; this.spot(x, hint.ok ? "g" : "w", X, Y, S * 0.9, 0.3 * a); x.globalCompositeOperation = "source-over"; }
    if (q) { const f = Math.max(0, q.fade); x.globalCompositeOperation = "lighter"; for (const e of q.segs) if (q.t > e.t0 && e.t1 - e.t0 === 0.5) this.spot(x, e.c, (e.x1 + e.x2) / 2, (e.y1 + e.y2) / 2, S * 0.95, 0.16 * f); this.strokeSegs(x, q.segs, q.t, S * 0.32, 0.16 * f); this.strokeSegs(x, q.segs, q.t, S * 0.17, 0.4 * f); this.strokeSegs(x, q.segs, q.t, S * 0.06, f, true); x.globalCompositeOperation = "source-over"; }
    if (q && this.doomed.size && q.lit.size !== this.crackN) { for (const i of [...q.lit.keys()].slice(this.crackN)) if (this.doomed.has(i)) this.paintPieces(i); this.crackN = q.lit.size; }
    if (z) x.globalAlpha = clamp(1 - z.t * 1.6, 0.22, 1);
    if (this.blank) { /* the board waits, empty */ } else if (this.dealt && !z) for (let i = 0; i < SIZE * SIZE; i++) { const f = clamp((this.dealt.t - (i % SIZE + Math.floor(i / SIZE)) * 0.042) / 0.24, 0, 1); if (f <= 0) continue; x.globalAlpha = Math.min(1, f * 1.7); this.patch(x, i, -(1 - ease(f)) * S * 0.45, 0.8 + 0.2 * ease(f)); }
    else x.drawImage(this.pieces, this.bx - S, this.by - S, this.bw + S * 2, this.bw + S * 2); x.globalAlpha = 1;
    if (this.free && !q && !z && !this.blank && !this.dealt) { const a = this.opt.still ? 0.9 : 0.7 + 0.3 * Math.sin(this.t * 3.2); for (const [i, over] of this.free) { if (!over) continue; const [X, Y] = this.cell(i); D.rr(x, X - S * 0.45, Y - S * 0.45, S * 0.9, S * 0.93, S * 0.15); x.setLineDash([S * 0.13, S * 0.09]); for (const [w, c] of [[0.09, "rgba(20,12,8,.85)"], [0.05, `rgba(143,247,255,${a})`]]) { x.lineWidth = S * w; x.strokeStyle = c; x.stroke(); } x.setLineDash([]); } }
    if (this.popped && !z && !q && !this.dealt) { const p = this.popped, f = p.t / 0.2; if (this.s.board.cells[p.i]) this.patch(x, p.i, 0, 1 + p.by * (1 - f) * (1 - f)); }
    if (q) { x.globalCompositeOperation = "lighter"; const f = Math.max(0, q.fade); for (const [i, when] of q.lit) { const [X, Y] = this.cell(i), age = this.t - when, c = this.s.board.cells[i]; if (!c || c.wall || c.mouth || c.log !== undefined) continue; this.spot(x, c.crate || "w", X, Y, S * (0.62 + 0.4 * Math.exp(-age * 7)), (0.3 + 0.6 * Math.exp(-age * 6)) * f); } if ((this.s.hideColours || this.s.board.cells.some(c => c?.ice)) && q.lit.size !== this.litN) { this.litN = q.lit.size; this.pieces = null; } x.globalCompositeOperation = "source-over"; }
    if (this.haul) { const h = this.haul, still = this.opt.still, o = { signs: this.opt.signs };
      for (const c of h.out) if (h.had + c.k < 12) { const f = still ? 1 : clamp((h.t - c.at) / 0.22, 0, 1), [a, b] = this.cell(c.i), [e, g] = this.berth(h.had + c.k); D.crate(x, c.c, c.v, a + (e - a) * f, b + (g - b) * f - Math.sin(f * Math.PI) * S * 0.7, S * (1 - 0.68 * f), { ...o, blank: f > 0.8 }); }
      for (const c of h.came) { const [X, Y] = this.cell(c.i), f = clamp((h.t - c.at) / 0.2, 0, 1); if (still) { x.strokeStyle = "#fff6e0"; x.lineWidth = S * 0.05; D.rr(x, X - S * 0.46, Y - S * 0.46, S * 0.92, S * 0.92, S * 0.12); x.stroke(); continue; } if (h.t < c.at) continue; if (c.rock) { D.boulder(x, X, Y - S * 1.5 * (1 - f * f), S); continue; } const hid = this.s.hideColours && !this.s.seen.includes(c.i); D.crate(x, c.crate, worthOf(this.s, c.i), X, Y - S * 1.5 * (1 - f * f), S, { ...o, hidden: hid }); } }
    if (this.landing && !z) this.over(x, this.s.plan, ease(Math.min(1, this.landing.t / 0.34)));
    if (this.preview && !q && !z) { if (this.crack !== undefined) D.cracks(x, ...this.cell(this.crack), S); if (this.hooked !== undefined) { const [X, Y] = this.cell(this.hooked); D.tag(x, "×" + HOOK, X - S * 0.26, Y - S * 0.34, S, "#0f4d52", "#fff6e0"); } for (const i of this.mist) { const [X, Y] = this.cell(i); x.strokeStyle = "rgba(207,233,255,.85)"; x.lineWidth = S * 0.045; x.setLineDash([S * 0.09, S * 0.09]); D.rr(x, X - S * 0.43, Y - S * 0.43, S * 0.86, S * 0.86, S * 0.13); x.stroke(); x.setLineDash([]); } }
    if (this.lost && this.preview && !q && !z) for (const i of this.lost) { const [X, Y] = this.cell(i); x.globalAlpha = 0.85; D.num(x, "?", X, Y, S * 0.42, "#6effbe"); x.globalAlpha = 1; }
    const m = this.marker; if (m && !q && !z) { const [X, Y] = this.cell(m.i); const col = m.ok ? "#8ff7ff" : "#ff9a72";
      // Under a finger: the square is lit up with a guide along its row and column, and the piece is drawn large enough to see around the thumb.
      if (m.big) { x.fillStyle = col; for (const [r, a] of [[0.72, 0.16], [0.62, 0.24], [0.54, 0.4], [0.47, 0.75]]) { x.globalAlpha = a; D.rr(x, X - S * r, Y - S * r, S * 2 * r, S * 2 * r, S * 0.16); x.fill(); } x.globalAlpha = 1; }   // the square a held piece will land on
      if (m.over && m.ok && !m.big) { x.fillStyle = "#1b2740"; D.rr(x, X - S * 0.45, Y - S * 0.45, S * 0.9, S * 0.9, S * 0.12); x.fill(); }   // it covers the old piece
      if (m.glass && m.ok) { x.globalAlpha = m.big ? 0.5 : 0.85; D.glass(x, m.glass, X, Y, S, { gain: gainOf(this.s, m.glass, { plain: m.plain }), plain: !!m.plain, dir: this.dirs[m.i] || 0, three: this.three, signs: this.opt.signs, crack: this.doomed.has(m.i) ? 1 : 0 }); x.globalAlpha = 1; } x.strokeStyle = m.big && m.ok ? "#fffbe6" : col; x.lineWidth = Math.max(3, S * (m.big ? 0.1 : 0.06)); D.rr(x, X - S * 0.46, Y - S * 0.46, S * 0.92, S * 0.92, S * 0.12); x.stroke(); }
    if (this.keep && !z && !q) { const a = this.opt.still ? 0.85 : Math.sin(Math.min(1, this.keep.t / 1.4) * Math.PI); for (const i of this.keep.cells) { const [X, Y] = this.cell(i); x.globalCompositeOperation = "lighter"; this.spot(x, "w", X, Y, S * 0.8, 0.5 * a); x.globalCompositeOperation = "source-over"; x.strokeStyle = `rgba(255,211,92,${a})`; x.lineWidth = S * 0.06; D.rr(x, X - S * 0.47, Y - S * 0.47, S * 0.94, S * 0.96, S * 0.16); x.stroke(); } }
    for (const p of this.shards) { x.save(); x.globalAlpha = Math.min(1, (0.75 - p.t) * 4); x.translate(p.x, p.y); x.rotate(p.a); x.beginPath(); x.moveTo(p.r, 0); x.lineTo(-p.r * 0.7, p.r * 0.6); x.lineTo(-p.r * 0.4, -p.r * 0.8); x.closePath(); x.lineJoin = "round"; x.lineWidth = S * 0.05; x.strokeStyle = D.INK; x.stroke(); x.fillStyle = `rgb(${p.col})`; x.fill(); x.restore(); }
    if (!z) for (const p of this.pops) { if (p.t < 0) continue; x.globalAlpha = Math.min(1, (1 - p.t) * 3); D.num(x, p.n, p.x, p.y - (this.opt.still ? 0 : S * 0.3 * ease(p.t)), S * 0.36 * (p.big || 1), p.col); } x.globalAlpha = 1;
    if (z) this.drawSend(x, z);
    this.fx.draw(x);
    if (LEVELS[this.level].bloom && (q || this.fx.p.length)) { const l = this.light.getContext("2d"), f = this.light.width / W; l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = "source-over"; l.clearRect(0, 0, this.light.width, this.light.height); l.setTransform(f, 0, 0, f, 0, 0); l.globalCompositeOperation = "lighter"; if (q) this.strokeSegs(l, q.segs, q.t, S * 0.3, 0.32 * Math.max(0, q.fade)); this.fx.draw(l, 1); x.globalCompositeOperation = "lighter"; x.imageSmoothingQuality = "medium"; x.globalAlpha = 0.55; x.drawImage(this.light, 0, 0, W, H); x.globalAlpha = 0.4; x.drawImage(this.light, -W * 0.006, -H * 0.006, W * 1.012, H * 1.012); x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; }
    if (cam.z > 1.02) { const g = x.createRadialGradient(cam.x, cam.y, S * 1.1, cam.x, cam.y, S * 4.2), a = Math.min(0.62, (cam.z - 1) * 0.8); g.addColorStop(0, "rgba(6,8,20,0)"); g.addColorStop(1, `rgba(6,8,20,${a})`); x.fillStyle = g; x.fillRect(0, 0, W, H); }   // the rest of the board steps back
    if (this.blast) { const b = this.blast, still = this.opt.still, u = still ? 0.4 : b.t, a = Math.min(1, b.t * 14) * (1 - b.t) ** 1.4 * (this.opt.calm || still ? 0.35 : 1), X = this.bx + this.bw / 2, Y = this.by + this.bw / 2, one = pic(burst), two = b.tier > 2 && pic(burstColour); x.globalCompositeOperation = "lighter"; if (two) { const w = this.bw * (1.5 + 0.9 * ease(u)); x.globalAlpha = a; x.drawImage(two, X - w / 2, Y - w * 0.214, w, w * 0.4286); } if (one) { const r = this.bw * (0.55 + 0.4 * ease(u)); x.save(); x.translate(X, Y); x.rotate(still ? 0 : this.t * 0.25); x.globalAlpha = a * (two ? 0.55 : 0.9); x.drawImage(one, -r, -r, r * 2, r * 2); x.restore(); } x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; }
    if (this.fx.flash) { x.globalCompositeOperation = "lighter"; x.fillStyle = `rgba(150,190,220,${this.fx.flash * 0.5})`; x.fillRect(0, 0, W, H); x.globalCompositeOperation = "source-over"; }
  }
  // The painted train, on its own track. The crates ride on the first wagon, the glass that stayed on the second, and a caboose closes the train when there is no glass or the screen has room.
  drawTrain(x, z) {
    const { W, H, S } = this, still = this.opt.still, t = z.t, glass = z.glass.length > 0, cars = glass ? (W > H * 1.2 ? ["wagon", "wagon", "caboose"] : ["wagon", "wagon"]) : ["wagon", "caboose"], long = T.LONG + cars.length * T.CAR, U = Math.min(W / (T.LONG + 1.5 * T.CAR), H / 300), ty = Math.min(H * 0.72, this.by + this.bw * 0.74), shine = this.opt.calm ? 0 : this.fx.flash * 1.4;
    { const g = x.createLinearGradient(0, ty - 250 * U, 0, H); g.addColorStop(0, "rgba(6,12,26,0)"); g.addColorStop(0.35, "rgba(6,12,26,.62)"); g.addColorStop(1, "rgba(6,10,22,.78)"); x.globalAlpha = Math.min(1, t * 4); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    const h = T.trackP(x, W, ty, U); { const g = x.createLinearGradient(0, ty + h * 0.55, 0, ty + h * 1.25); g.addColorStop(0, "rgba(8,14,28,0)"); g.addColorStop(1, "rgba(8,12,26,.95)"); x.fillStyle = g; x.fillRect(0, ty + h * 0.55, W, h * 0.75); } x.globalAlpha = 1;
    const stop = Math.min(W * 0.5 + long * U / 2, W - 10 * U), inn = ease(clamp(t / 0.45, 0, 1)), go = clamp((t - 1.25) / 1.4, 0, 1), nose = still ? stop : stop - (1 - inn) * (stop + 40) + go * go * (W + long * U) * 1.05, spin = nose / (27 * U), out = still ? 0 : go; if (still) x.globalAlpha = Math.min(1, t * 3);
    const front = car => nose - (T.LONG + 2 + car * T.CAR) * U, slot = (car, k) => [front(car) - (38 + 25 + k % 4 * 50) * U, ty - (T.DECK + 24 + Math.floor(k / 4) * 47) * U], fall = (k, gap) => 0.75 + k * gap, dips = cars.map(() => 0), land = (car, at) => { const q = t - at; if (!still && q > 0 && q < 0.6) dips[car] += 4 * Math.exp(-q * 7) * Math.cos(q * 26); }, gap = Math.min(0.07, 0.45 / (z.glass.length || 1));
    for (const c of z.cars) if (!c.on) land(0, fall(c.k, 0.07)); if (glass) for (const c of z.glass) land(1, fall(c.k, gap)); const dip = dips.map(d => clamp(d, -4, 5) + (out ? Math.sin(t * 31) * 0.6 : 0));
    for (let car = cars.length - 1; car >= 0; car--) { x.save(); x.translate(front(car), ty); x.scale(U, U); T.carP(x, cars[car], spin, dip[car], shine); x.restore(); }
    x.save(); x.translate(nose, ty); x.scale(U, U); T.beam(x, this.t, this.gold ? 1.25 : 1, 520, still, T.lampAt()); T.engineP(x, spin, t, out ? Math.sin(t * 29) * 0.7 : 0, { parts: this.s.powers?.length || 0, gold: this.gold, shine, still, engine: this.s.engine }); x.restore();
    for (const c of z.cars) { const f = still || c.on ? 1 : ease(clamp((t - 0.3 - c.k * 0.07) / 0.45, 0, 1)), [sx, sy] = this.cell(c.i || 0), [ex, e0] = slot(0, c.k), ey = e0 + (f === 1 ? dip[0] * U : 0), size = S + (55 * U - S) * f; D.crate(x, c.c, c.v, sx + (ex - sx) * f, sy + (ey - sy) * f - Math.sin(f * Math.PI) * S * 1.1, size, { signs: this.opt.signs }); }
    for (const c of z.glass) { const f = still ? 1 : ease(clamp((t - 0.3 - c.k * gap) / 0.45, 0, 1)), [sx, sy] = this.cell(c.i), n = z.glass.length, per = n > 8 ? 6 : 4, w = 200 / per, [ex, ey] = [front(1) - (14 + w / 2 + c.k % per * w) * U, ty - (T.DECK + w * 0.46 + Math.floor(c.k / per) * w * 0.95) * U]; D.glass(x, c.glass, sx + (ex - sx) * f, sy + (ey - sy) * f - Math.sin(f * Math.PI) * S * 1.1, S + (w * 1.06 * U - S) * f, { rot: c.rot, dir: c.dir, up: !!c.up, plain: !!c.plain, signs: this.opt.signs }); }
    x.globalAlpha = 1; if (still) return;
    if (go > 0 || t < 0.4) this.fx.smoke(nose - 83 * U, ty - 168 * U, 90 * U, 1); if (go > 0 && go < 0.7) this.fx.sparks(nose - (120 + Math.random() * 140) * U, ty, "w", 2, 170 * U, 70 * U);
    // a touch of the area: snow, embers, spray, wood dust
    const air = { warehouse: ["255,224,170", 10, 1], yard: ["150,190,255", 10, 1], tunnel: ["150,255,200", 13, -1], tower: ["255,216,120", 12, 1], endless: ["225,232,255", 13, 1], pass: ["240,250,255", 26, 1], forge: ["255,150,60", 22, -1], harbour: ["150,226,255", 12, 1], timber: ["226,196,130", 14, 1], quarry: ["214,196,160", 14, 1] }[this.area]; if (air) for (let i = 0; i < 24; i++) { const f = (i * 0.618 + t * (0.1 + i % 5 * 0.03)) % 1, X = ((i * 0.377 + 0.05 * Math.sin(t * 2 + i)) % 1) * W, Y = air[2] > 0 ? f * (ty + 20) : ty + 20 - f * ty * 0.8; x.fillStyle = `rgba(${air[0]},${0.75 * Math.sin(f * Math.PI)})`; x.beginPath(); x.arc(X, Y, 1.2 + i % 3 * air[1] / 22, 0, 6.283); x.fill(); }
  }
  drawSend(x, z) {
    if (T.painted()) return this.drawTrain(x, z);
    const { W, H, S } = this, still = this.opt.still, t = z.t, U = Math.min(W / (z.wagons > 2 ? 916 : 744), H / 330), ty = Math.min(H * 0.72, this.by + this.bw * 0.72);
    x.fillStyle = `rgba(6,14,28,${0.5 * Math.min(1, t * 4)})`; x.fillRect(0, 0, W, H);
    // rails on stone
    const a = Math.min(1, t * 5); x.globalAlpha = a; const g = x.createLinearGradient(0, ty, 0, ty + 60 * U); g.addColorStop(0, "#46505f"); g.addColorStop(1, "rgba(24,30,42,0)"); x.fillStyle = g; x.fillRect(0, ty + 2 * U, W, 60 * U); x.fillStyle = "#6e4a2c"; for (let i = 0; i < W; i += 26 * U) x.fillRect(i, ty + 3 * U, 15 * U, 9 * U); x.fillStyle = "#aebccb"; x.fillRect(0, ty, W, 4 * U); x.globalAlpha = 1;
    const len = (z.wagons > 2 ? 856 : 684) * U, stop = Math.min(W * 0.5 + len / 2, W - 54 * U), inn = ease(clamp(t / 0.45, 0, 1)), go = clamp((t - 1.25) / 1.4, 0, 1), nose = still ? stop : stop - (1 - inn) * (stop + 40) + go * go * (W + len) * 1.05, spin = nose / (27 * U), out = still ? 0 : go;
    if (still) x.globalAlpha = Math.min(1, t * 3);
    const slot = k => { const car = Math.floor(k / 4), col = k % 2, row = Math.floor(k % 4 / 2); return [nose - (322 + 14 + car * 172 + 34 + col * 74) * U, ty - (38 + 33 + row * 68) * U]; };
    // each piece of cargo presses its wagon down on the springs as it lands
    const fall = (k, gap) => 0.75 + k * gap, dips = Array.from({ length: z.wagons }, () => 0), land = (car, at) => { const q = t - at; if (!still && q > 0 && q < 0.6) dips[car] += 5 * Math.exp(-q * 7) * Math.cos(q * 26); };
    const gap = Math.min(0.07, 0.45 / (z.glass.length || 1)); for (const c of z.cars) if (!c.on) land(Math.floor(c.k / 4), fall(c.k, 0.07)); for (const c of z.glass) land(z.first, fall(c.k, gap)); const dip = dips.map(d => clamp(d, -5, 7) + (out ? Math.sin(t * 31) * 0.9 : 0));
    for (let car = z.wagons - 1; car >= 0; car--) { x.save(); x.translate(nose - (322 + car * 172) * U, ty); x.scale(U, U); T.wagon(x, spin, dip[car]); x.restore(); }
    x.save(); x.translate(nose, ty); x.scale(U, U); T.beam(x, this.t, 1, 520, still); T.engine(x, spin, still ? 0.35 : t, out ? Math.sin(t * 29) * 0.8 : 0); x.restore();
    for (const c of z.cars) { const f = still || c.on ? 1 : ease(clamp((t - 0.3 - c.k * 0.07) / 0.45, 0, 1)), [sx, sy] = this.cell(c.i || 0), [ex, e0] = slot(c.k), ey = e0 + (f === 1 ? dip[Math.floor(c.k / 4)] * U : 0), size = S + (78 * U - S) * f; D.crate(x, c.c, c.v, sx + (ex - sx) * f, sy + (ey - sy) * f - Math.sin(f * Math.PI) * S * 1.1, size, { signs: this.opt.signs }); }
    // the glass rides on its own car
    for (const c of z.glass) { const f = still ? 1 : ease(clamp((t - 0.3 - c.k * gap) / 0.45, 0, 1)), [sx, sy] = this.cell(c.i), ex = nose - (322 + 14 + z.first * 172 + 14 + c.k % 4 * 38) * U, ey = ty - (38 + 19 + Math.floor(c.k / 4) * 39) * U; D.glass(x, c.glass, sx + (ex - sx) * f, sy + (ey - sy) * f - Math.sin(f * Math.PI) * S * 1.1, S + (42 * U - S) * f, { rot: c.rot, dir: c.dir, up: !!c.up, signs: this.opt.signs }); }
    x.globalAlpha = 1;
    if (!still) { if (go > 0 || t < 0.4) this.fx.smoke(nose - 58 * U, ty - 212 * U, 90 * U, 1); if (go > 0 && go < 0.7) this.fx.sparks(nose - (160 + Math.random() * 120) * U, ty, "w", 2, 170 * U, 70 * U); }
  }
}
