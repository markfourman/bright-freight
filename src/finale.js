// The real ending, at the top of the climb. The Great Lamp is put together on its stand part by part, each named after the boss who gave it; then the light crosses the line, everyone comes out to wave, and a last page keeps the record.
import * as R from "./rules.js"; import { t, num } from "./text.js"; import { pic, onPic } from "./pics.js"; import { lampRoom, lineWakes } from "./drama.js"; import { RING, drawLamp, keeperOf, homeOf, lampPics } from "./lamp.js";
const ROOM = [768, 1376], STAND = [383, 722], WIDE = 440;   // the painting, the top of the stand, and how wide the lamp is on it
// Where the areas stand on the painting of the line (x, y and size as shares), in the order in which the light reaches them.
const STOPS = [[0.34, 0.12, 0.42], [0.72, 0.2, 0.4], [0.24, 0.43, 0.34], [0.52, 0.38, 0.32], [0.84, 0.43, 0.34], [0.56, 0.57, 0.36], [0.9, 0.62, 0.32], [0.26, 0.69, 0.36], [0.62, 0.72, 0.34], [0.86, 0.79, 0.34]], night = document.createElement("canvas");
// Fills the box with a painting, keeping the rows from a to b (in its own pixels) in view. Where the box is too wide for that, the painting stands in the middle of a dim copy of itself.
function fill(x, W, H, im, a, b) {
  const [w, h] = ROOM, cover = Math.max(W / w, H / h), k = Math.min(cover, H / (b - a)), top = Math.max(H - h * k, Math.min(0, H / 2 - (a + b) / 2 * k)), left = (W - w * k) / 2; x.fillStyle = "#0b0f1a"; x.fillRect(0, 0, W, H); if (!im) return { k, left, top };
  if (left > 1) { x.drawImage(im, (W - w * cover) / 2, (H - h * cover) / 2, w * cover, h * cover); x.fillStyle = "rgba(8,11,24,.78)"; x.fillRect(0, 0, W, H); } x.drawImage(im, left, top, w * k, h * k);
  if (left > 1) for (const [at, to] of [[left, left + 70], [left + w * k, left + w * k - 70]]) { const g = x.createLinearGradient(at, 0, to, 0); g.addColorStop(0, "rgba(8,11,24,.8)"); g.addColorStop(1, "rgba(8,11,24,0)"); x.fillStyle = g; x.fillRect(Math.min(at, to), 0, 70, H); } return { k, left, top };
}
export function pagesOf(w) {
  const have = RING.filter(p => w.powers.includes(p)), lost = RING.filter(p => !have.includes(p)), one = p => `${t(p)} (${t(keeperOf(p) + "_n")}, ${t(homeOf(p))})`;
  return [{ at: "room", n: 0, text: t("fin1") }, ...have.map((p, i) => ({ at: "room", n: i + 1, fresh: p, text: t("fin2", t(keeperOf(p) + "_n"), t(p)) })), { at: "room", n: have.length, lens: 1, text: lost.length ? t("fin3b", have.length) : t("fin3"), more: lost.length ? t("finMissing", lost.map(one).join(", ")) : "" }, { at: "line", text: t("fin4") }, { at: "friends", text: t("fin5") }, { at: "record", text: t("fin6") }];
}
// kit: what main.js lends. run: the run that has just been won, if there is one.
export function finale(kit, w, stats, run, done) {
  [lampRoom, lineWakes, ...lampPics].forEach(pic); R.BOSSES.forEach(b => (w.beat[b] || 0) > 0 && kit.warm(b)); const pages = pagesOf(w), have = RING.filter(p => w.powers.includes(p)), $ = id => document.getElementById(id); let i = 0, t0 = performance.now(), raf = 0, over = false;
  const box = () => $("sb").querySelector(".scenepic"), end = () => { over = true; cancelAnimationFrame(raf); kit.close(); done(); };
  const draw = now => {
    raf = 0; const c = box()?.querySelector("canvas.big"); if (over || !c?.isConnected) return; const q = pages[i], r = c.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1), W = r.width, H = r.height, f = kit.still ? 1 : Math.min(1, (now - t0) / 1000 / (q.lens ? 1.5 : q.at === "line" ? 3.2 : 0.8)); if (!W) return; if (c.width !== Math.round(W * k) || c.height !== Math.round(H * k)) { c.width = Math.round(W * k); c.height = Math.round(H * k); }
    const x = c.getContext("2d"); x.setTransform(k, 0, 0, k, 0, 0);
    if (q.at === "room") { const m = fill(x, W, H, pic(lampRoom), 225, 1010), s = WIDE * m.k, X = m.left + STAND[0] * m.k - s / 2, Y = m.top + STAND[1] * m.k - s * 0.955; if (q.lens) { const g = x.createRadialGradient(X + s / 2, Y + s / 2, 0, X + s / 2, Y + s / 2, Math.max(W, H) * 0.8); g.addColorStop(0, `rgba(255,214,120,${0.55 * f})`); g.addColorStop(1, "rgba(255,190,90,0)"); x.save(); x.globalCompositeOperation = "lighter"; x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore(); }
      if (q.n || q.lens) drawLamp(x, X, Y, s, have.slice(0, q.n), { fresh: q.fresh ? { p: q.fresh, k: f } : null, lens: q.lens ? f : 0 }); }
    else {   // the light crosses the line: one area after another wakes up
      const m = fill(x, W, H, pic(lineWakes), 0, 1180); if (f < 1) { const y = night.getContext("2d"); night.width = Math.max(1, Math.round(W / 2)); night.height = Math.max(1, Math.round(H / 2)); y.scale(0.5, 0.5); y.fillStyle = `rgba(8,11,34,${0.84 * Math.min(1, (1 - f) * 5)})`; y.fillRect(0, 0, W, H); y.globalCompositeOperation = "destination-out";
        STOPS.forEach(([a, b, r], k) => { const n = Math.max(0, Math.min(1, f * (STOPS.length + 1.5) - k)), e = n * n * (3 - 2 * n); if (!e) return; const X = m.left + a * ROOM[0] * m.k, Y = m.top + b * ROOM[1] * m.k, far = r * ROOM[0] * m.k * (0.5 + 0.5 * e), g = y.createRadialGradient(X, Y, 0, X, Y, far); g.addColorStop(0, `rgba(0,0,0,${e})`); g.addColorStop(0.6, `rgba(0,0,0,${0.85 * e})`); g.addColorStop(1, "rgba(0,0,0,0)"); y.fillStyle = g; y.fillRect(X - far, Y - far, far * 2, far * 2); }); x.drawImage(night, 0, 0, W, H); }
    }
    if (f < 1) raf = requestAnimationFrame(draw);
  };
  const paint = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }; onPic(src => { if (!over && [lampRoom, lineWakes, ...lampPics].includes(src)) paint(); }); const sized = () => over ? removeEventListener("resize", sized) : paint(); addEventListener("resize", sized);
  const show = () => {
    const q = pages[i], e = box(); t0 = performance.now(); e.style.setProperty("--dawn", `url("${lineWakes}")`); $("sf").querySelector(".skip").hidden = i === pages.length - 1; if (q.at === "friends") e.innerHTML = `<div class="friends">${R.BOSSES.filter(b => (w.beat[b] || 0) > 0 && kit.befriends(b)).map(b => `<div>${kit.face(b, 'data-mood="friend"')}<b>${t(b + "_n")}</b></div>`).join("")}</div>`;
    else if (q.at === "record") e.innerHTML = `<div class="record">${kit.medal}<h3>${t("md_final")}</h3><div class="stats">${[...(run ? [["runTotal", run.s.total], ["bestShot", run.s.best]] : [["runTotal", stats.best], ["bestShot", stats.shot]]), ["finRuns", stats.runs], ["wins", stats.wins]].map(([k, v]) => `<div><span>${t(k)}</span><b>${num(v || 0)}</b></div>`).join("")}<div><span>${t("finKm")}</span><b>${t("km", num(w.km))}</b></div><div><span>${t("bigLamp")}</span><b>${have.length}/${R.POWERS.length}</b></div></div></div>`;
    else if (!e.querySelector("canvas.big")) e.innerHTML = '<canvas class="big"></canvas>';
    const c = $("sb").querySelector(".caption"); c.innerHTML = `<span>${q.text}</span>${q.more ? `<small>${q.more}</small>` : ""}`; $("sb").querySelectorAll(".dots i").forEach((d, k) => d.classList.toggle("on", k <= i)); $("sf").querySelector(".go").textContent = t(i === pages.length - 1 ? "home2" : "tutNext"); kit.shown(e); if (q.at === "room" || q.at === "line") paint();
    kit.snd.play(q.fresh ? "lamp" : q.lens ? "flood" : q.at === "record" ? "medal" : q.at === "line" ? "win" : "tap");
  };
  kit.sheet(t("line"), `<button class="scenepic fin" data-do="next" tabindex="-1"></button><div class="tale"><div class="dots" aria-hidden="true">${pages.map(() => "<i></i>").join("")}</div><p class="caption" aria-live="polite"></p></div>`, { do: k => { if (k === "skip" || i === pages.length - 1) return end(); i++; show(); } }, { cls: "story", locked: true, foot: `<div class="row"><button class="btn skip" data-do="skip">${t("tutSkip")}</button><button class="btn go" data-do="next">${t("tutNext")}</button></div>` });
  show();
}
