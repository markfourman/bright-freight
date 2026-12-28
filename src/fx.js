// Fireworks and sparks. Simple particles, drawn additively. Nothing here affects the score.
import { RGB, rgba } from "./draw.js";
const TAU = Math.PI * 2, R = Math.random;
let soft = null; function puff() { if (!soft) { soft = document.createElement("canvas"); soft.width = soft.height = 64; const x = soft.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(205,218,230,1)"); g.addColorStop(1, "rgba(205,218,230,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); } return soft; }
const glows = {}; function glow(c) { if (!glows[c]) { const g = glows[c] = document.createElement("canvas"); g.width = g.height = 64; const x = g.getContext("2d"), q = x.createRadialGradient(32, 32, 0, 32, 32, 32), k = c in RGB ? c : "w"; q.addColorStop(0, "rgba(255,252,240,.95)"); q.addColorStop(0.25, rgba(k, 0.7)); q.addColorStop(1, rgba(k, 0)); x.fillStyle = q; x.fillRect(0, 0, 64, 64); } return glows[c]; }
export class Fx {
  constructor() { this.p = []; this.shells = []; this.puffs = []; this.flash = 0; this.lastFlash = -9; this.t = 0; this.max = 1600; this.calm = false; this.still = false; this.onBurst = null; }
  clear() { this.p.length = 0; this.shells.length = 0; this.puffs.length = 0; this.flash = 0; }
  get busy() { return this.p.length > 0 || this.shells.length > 0 || this.puffs.length > 0 || this.flash > 0.01; }
  // life in seconds, speed in pixels a second. kind: 0 streak, 1 smoke
  add(x, y, vx, vy, life, c, size, g = 60, drag = 1.6, kind = 0) { if (this.p.length < this.max) this.p.push({ x, y, vx, vy, life, max: life, c, size, g, drag, kind, tw: R() }); }
  // At most three big flashes a second, whatever happens on the board.
  flashNow(power) { if (this.calm || this.t - this.lastFlash < 0.36) return; this.lastFlash = this.t; this.flash = Math.max(this.flash, power); }
  sparks(x, y, c, n, sp, unit) { if (this.still) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const a = R() * TAU, v = sp * (0.3 + R()); this.add(x, y, Math.cos(a) * v, Math.sin(a) * v, 0.25 + R() * 0.4, c, unit * (0.02 + R() * 0.02), unit * 3, 2.5); } }
  smoke(x, y, unit, n = 1) { if (this.still) return; for (let i = 0; i < n; i++) this.add(x + (R() - 0.5) * unit * 0.2, y, (R() - 0.7) * unit * 0.8, -unit * (0.7 + R() * 0.6), 0.9 + R() * 0.7, "s", unit * (0.16 + R() * 0.14), -unit * 0.2, 0.9, 1); }
  shell(x, y, tx, ty, c, size, shape = "ball", wait = 0) { this.shells.push({ x, y, x0: x, y0: y, tx, ty, c, size, shape, t: -wait, d: 0.42 + R() * 0.12 }); }
  burst(x, y, c, size, shape) {
    const n = Math.round((this.still ? 30 : 62) * Math.min(2.2, 0.7 + size / 110)), v = size * 2.7, put = (a, k, col = c, life = 1) => { k *= 0.95 + R() * 0.1; this.add(x, y, Math.cos(a) * v * k, Math.sin(a) * v * k, (0.75 + R() * 0.55) * life, col, 1.5 + size / 60, size * 0.55, 1.9); };
    this.puffs.push({ x, y, c, size, t: 0 });   // a soft round glow while it opens
    const poly = (sides, turn) => { for (let i = 0; i < n; i++) { const f = i / n * sides, s = Math.floor(f), q = f - s, a = turn + s / sides * TAU, b = turn + (s + 1) / sides * TAU, px = Math.cos(a) * (1 - q) + Math.cos(b) * q, py = Math.sin(a) * (1 - q) + Math.sin(b) * q; put(Math.atan2(py, px), Math.hypot(px, py)); } for (let i = 0; i < n / 5; i++) put(R() * TAU, 0.2 + R() * 0.35, "w", 0.6); };
    if (shape === "triangle") poly(3, -Math.PI / 2);
    else if (shape === "square") poly(4, Math.PI / 4);
    else if (shape === "diamond") poly(4, 0);
    else if (shape === "ring") { for (let i = 0; i < n; i++) put(i / n * TAU, 1); for (let i = 0; i < n / 3; i++) put(R() * TAU, 0.45, "w"); }
    else if (shape === "line" || shape === "cross") { const a = shape === "line" ? -Math.PI / 4 : 0; for (let i = 0; i < n; i++) put(a + (i % (shape === "line" ? 2 : 4)) * (shape === "line" ? Math.PI : Math.PI / 2), 0.15 + R() * 0.95); }
    else { for (let i = 0; i < n; i++) put(R() * TAU, 0.35 + Math.sqrt(R()) * 0.75); for (let i = 0; i < n / 4; i++) put(R() * TAU, 0.3 * R(), "w", 0.6); }
    this.flashNow(Math.min(0.3, size / 420));
    this.onBurst?.(size, x);
  }
  step(dt) {
    this.t += dt; this.flash *= Math.exp(-dt * 7); if (this.flash < 0.01) this.flash = 0;
    for (const s of this.shells) {
      s.t += dt; if (s.t < 0) continue;
      const k = Math.min(1, s.t / s.d), e = 1 - (1 - k) * (1 - k); s.x = s.x0 + (s.tx - s.x0) * k; s.y = s.y0 + (s.ty - s.y0) * e;
      if (!this.still) this.add(s.x, s.y, (R() - 0.5) * 20, 20 + R() * 20, 0.3, s.c, 1.4, 30, 1);
      if (k >= 1) { s.done = 1; this.burst(s.tx, s.ty, s.c, s.size, s.shape); }
    }
    this.shells = this.shells.filter(s => !s.done);
    for (const g of this.puffs) g.t += dt / 0.34; this.puffs = this.puffs.filter(g => g.t < 1);
    let n = 0;
    for (const p of this.p) { p.life -= dt; if (p.life <= 0) continue; const f = Math.exp(-p.drag * dt); p.vx *= f; p.vy = p.vy * f + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; this.p[n++] = p; }
    this.p.length = n;
  }
  // Streaks are grouped by colour and brightness so the browser draws a few big paths, not thousands of small ones.
  draw(x, dim = 1, mirrorY = null, wobble = 0) {
    const groups = {};
    for (const p of this.p) {
      if (p.kind) { if (mirrorY === null) { const k = p.life / p.max, s = p.size * (2.4 - k); x.globalCompositeOperation = "source-over"; x.globalAlpha = 0.34 * k; x.drawImage(puff(), p.x - s, p.y - s, s * 2, s * 2); x.globalAlpha = 1; } continue; }
      let k = p.life / p.max; const age = p.max - p.life; if (age < 0.1) k *= 0.45 + age * 5; if (k < 0.4 && p.tw > 0.55) k *= 0.5 + R(); const b = Math.min(3, Math.floor(k * 4)), w = p.size > 2 ? 1 : 0; (groups[p.c + b + w] ||= []).push(p);
    }
    x.globalCompositeOperation = "lighter"; x.lineCap = "round";
    if (mirrorY === null) for (const g of this.puffs) { const r = g.size * (0.35 + 0.5 * g.t); x.globalAlpha = (this.calm ? 0.25 : 0.6) * (1 - g.t) * dim; x.drawImage(glow(g.c), g.x - r, g.y - r, r * 2, r * 2); } x.globalAlpha = 1;
    for (const key in groups) {
      const c = key[0], b = +key[1], list = groups[key];
      x.beginPath();
      for (const p of list) { const tail = Math.min(0.085, (p.max - p.life) * 0.4); let y = p.y, vy = p.vy, X = p.x; if (mirrorY !== null) { y = mirrorY + (mirrorY - y) * 0.7; vy = -vy * 0.7; if (y < mirrorY) continue; X += Math.sin(y * 0.09 + this.t * 3) * wobble; } x.moveTo(X, y); x.lineTo(X - p.vx * tail, y - vy * tail); }
      x.strokeStyle = rgba(c in RGB ? c : "w", [0.25, 0.5, 0.8, 1][b] * dim); x.lineWidth = list[0].size * (b > 1 ? 1.5 : 1.1); x.stroke();
      if (b === 3 && mirrorY === null) { x.strokeStyle = "rgba(255,255,255,.42)"; x.lineWidth = list[0].size * 0.6; x.stroke(); }
    }
    x.globalCompositeOperation = "source-over";
  }
}
