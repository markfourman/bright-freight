// Plays whole winning runs through the real buttons, at several sizes and in every language,
// and checks every screen for cut-off or overlapping text. node tests/browser-runs.mjs <out folder> [part] [parts]
import { chromium, serve } from "./helpers.mjs"; import { mkdirSync } from "node:fs";
import { playRun } from "../src/bot.js"; import * as R from "../src/rules.js";
const [out = "/tmp/bf", part = 0, parts = 1] = process.argv.slice(2); 
export const SIZES = { small: [360, 640], large: [412, 915], tablet: [800, 1280] };
// Four winning runs: three with every area open, which between them see all the areas and as many bosses and buys as possible, and one by a new player, whose line ends at the third boss.
const wants = [["overtime", "ftl", "night", "light"], ["wrap", "customs", "bulk", "jit"], ["fragile", "split", "backhaul", "mystery"], ["wrap", "mystery", "jit", "fragile"]], pickRuns = () => {
  const got = [], seen = new Set();
  wants.forEach((w, n) => { let best = null; for (let i = 0; i < 420; i++) { const seed = R.seedFrom(R.hash("tour" + w[0] + i)), start = n === 3 ? "" : R.dailyStart(seed), shop = { prism: 3, splitter: 2, back: 2, cross: 3, safety: 2, convoy: 2, express: 1, double: 1 }; w.forEach((p, k) => shop[p] = 9 - k); const r = playRun(seed, { skill: 0.5, shop, start }); if (!r.won || (n === 3 && r.state.order !== 8)) continue; const new_ = [...new Set([...r.state.beaten, ...r.state.route, ...r.state.powers])].filter(x => !seen.has(x)).length, val = new_ * 3 + r.log.permits.size + Object.keys(r.log.glass).length * 0.3; if (!best || val > best.val) best = { val, seed, start, moves: r.moves, insp: [...r.state.beaten, ...r.state.route, ...r.state.powers], permits: [...r.log.permits] }; } best.insp.forEach(x => seen.add(x)); got.push(best); });
  return got;
};
// Finds text that is cut off, off the screen, or on top of other text.
export const audit = () => {
  const bad = [], dlg = document.querySelector("dialog[open]"), root = dlg || (document.body.dataset.screen === "title" ? document.querySelector("#title") : document.querySelector("#game")), W = innerWidth, H = innerHeight, boxes = [], sc = dlg?.querySelector("#sb");
  const toast = document.querySelector("#toast"), roots = toast.classList.contains("on") && !root.contains(toast) ? [root, toast] : [root];   // a message on top of other text counts too
  for (const top of roots) for (let walk = document.createTreeWalker(top, NodeFilter.SHOW_TEXT), n; n = walk.nextNode();) {
    if (!n.data.trim()) continue; const e = n.parentElement, cs = getComputedStyle(e); if (e.closest(".sr,.story>header") || cs.visibility === "hidden" || !e.offsetParent) continue; const r = document.createRange(); r.selectNodeContents(n);
    for (const q of r.getClientRects()) { if (q.width < 1) continue; const t = n.data.trim().slice(0, 40); if (q.left < -0.5 || q.right > W + 0.5) bad.push(["off the side", t]); const inSheet = sc?.contains(e); if (inSheet) { const k = sc.getBoundingClientRect(); if (q.top < k.top + 1 || q.bottom > k.bottom - 1) continue; } if (!inSheet && (q.top < -0.5 || q.bottom > H + 0.5) && !e.closest("#title")) bad.push(["off top or bottom", t]);
      const b = e.closest("button,.btn,.item,.pay,.stats div,#info,dialog>header,#hud"); if (b) { const k = b.getBoundingClientRect(); if (q.left < k.left - 1 || q.right > k.right + 1 || q.top < k.top - 1.5 || q.bottom > k.bottom + 1.5) bad.push(["outside its box", t]); } boxes.push({ q, t, e, stick: !!e.closest(".stick") }); }
  }
  for (const e of root.querySelectorAll("*")) if (e.clientWidth && getComputedStyle(e).overflowX !== "visible" && e.scrollWidth > e.clientWidth + 1 && !e.matches("input,#board,.sr,.shine,.story>header,.story>header *,dialog.story")) bad.push(["cut off", e.id || e.className || `${e.parentElement.className}: ${e.textContent.slice(0, 30)}`]);
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const a = boxes[i], b = boxes[j]; if (a.stick !== b.stick || a.e === b.e) continue; const w = Math.min(a.q.right, b.q.right) - Math.max(a.q.left, b.q.left), h = Math.min(a.q.bottom, b.q.bottom) - Math.max(a.q.top, b.q.top); if (w > 2 && h > 4) bad.push(["overlap", a.t + " / " + b.t]); }
  if (!dlg && document.body.dataset.screen === "game") { const b = document.querySelector("#board").getBoundingClientRect(), S = b.width / 5; for (const id of ["hud", "ctl"]) { const q = document.querySelector("#" + id).getBoundingClientRect(); if (Math.min(q.right, b.right) - Math.max(q.left, b.left) > 1 && Math.min(q.bottom, b.bottom) - Math.max(q.top, b.top) > 1) bad.push(["board covered by", id]); } const fo = document.querySelector("#foe"); if (!fo.hidden) { const q = fo.getBoundingClientRect(); if (Math.min(q.right, b.right) - Math.max(q.left, b.left) > 1 && Math.min(q.bottom, b.bottom) - Math.max(q.top, b.top) > 1) bad.push(["board covered by", "boss"]); if (q.height < 50) bad.push(["boss too small", q.height.toFixed(0)]); } if (S < 38) bad.push(["squares under 38 px", S.toFixed(0)]); if (b.left < 0 || b.right > W || b.top < 0 || b.bottom > H) bad.push(["board off screen", ""]); }
  if (document.body.dataset.screen === "title" && !dlg) for (const e of root.querySelectorAll("button")) { const q = e.getBoundingClientRect(); if (q.bottom > H + 1 || q.top < -1) bad.push(["title button off screen", e.textContent]); }
  return bad;
};
if (import.meta.url === "file://" + process.argv[1]) {
  mkdirSync(out, { recursive: true });
  const jobs = []; Object.entries(SIZES).forEach(([n, [w, h]], si) => ["en", "ru", "fr"].forEach((lang, li) => [0, 1].forEach(o => jobs.push({ name: `${n}-${o ? "land" : "port"}-${lang}`, w: o ? h : w, h: o ? w : h, lang, run: (si + li + o * 2) % 4 }))));
  const runs = pickRuns(); if (+part === 0) runs.forEach((r, i) => console.log(`run ${i}: ${r.seed} bosses and areas ${r.insp.join(", ")}; permits ${r.permits.join(", ")}`));
  const mine = jobs.filter((_, i) => i % parts == part), srv = await serve(), br = await chromium.launch(); let failed = 0;
  for (const j of mine) {
    const ctx = await br.newContext({ viewport: { width: j.w, height: j.h }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, locale: j.lang + "-CA" }), p = await ctx.newPage(), bad = new Map(), errs = [], t0 = Date.now(); p.setDefaultTimeout(5000); p.on("pageerror", e => errs.push(e.message));
    const look = async (tag, shot) => { for (const b of await p.evaluate(audit)) { const k = b.join(": "); if (!bad.has(k)) bad.set(k, tag); } if (shot) await p.screenshot({ path: `${out}/${j.name}-${tag}.png` }); };
    await p.addInitScript(s => { if (!localStorage.getItem("bf.set")) localStorage.setItem("bf.set", JSON.stringify(s)); }, { lang: j.lang, learned: true, quality: "low", music: 0 }); await p.goto(srv.url); await p.waitForTimeout(250); await look("title", 1);
    for (const [a, n] of [["map", "map"], ["how", "how"], ["settings", "settings"], ["code", "code"], ["scores", "scores"], ["daily", "daily"]]) { await p.tap(`#nav [data-a=${a}]`); await p.waitForTimeout(60); await look(n, /settings|how|map/.test(a)); if (n === "settings") { await p.evaluate(() => { const s = document.querySelector("#sb"); s.scrollTop = 9999; }); await look("settings2"); } await p.tap("#sx"); }
    const { seed, moves, start } = runs[j.run]; if (start) { await p.tap("#nav [data-a=code]"); await p.fill("#ci", R.challengeCode(seed, 5000)); await p.tap('[data-do=go]'); await look("code2", 1); await p.tap(".lampset ~ [data-do=go]"); } else { await p.evaluate(r => localStorage.setItem("bf.run", JSON.stringify(r)), { seed, start, mode: "free", moves: [], s: R.newRun(seed, start), done: false }); await p.reload(); await p.tap("[data-a=continue]"); } await p.waitForTimeout(120);
    // The opening, arrivals and entrances play here as they do for a player; each is looked at once, then tapped away.
    const scenes = async () => { for (let k = 0; k < 30; k++) { if (await p.locator("dialog.story[open]").count()) { await p.waitForTimeout(60); await look("story"); await p.tap("#sf .go"); } else if (await p.evaluate(() => BF.scene)) { await p.waitForTimeout(150); await look("scene"); await p.evaluate(() => document.querySelector("#skip").click()); } else break; await p.waitForTimeout(50); } };
    await scenes(); const cell = i => p.evaluate(i => { const [x, y] = BF.view.cell(i); return [x, y]; }, i); let shots = 0, lastPhase = "", order = -1;
    const fight = async () => { await scenes(); if (await p.locator("[data-do=fight]").count()) { await look("boss" + (await st()).order, 1); await p.tap("[data-do=fight]"); await p.waitForTimeout(60); } };
    const st = () => p.evaluate(() => ({ phase: BF.run.s.phase, bonus: BF.run.s.bonus, order: BF.run.s.order, busy: BF.ui.busy, n: BF.run.moves.length, total: BF.run.s.total }));
    for (const m of moves) {
      const s = await st(); if (s.order !== order && s.phase === "play") { order = s.order; await look("order" + (order + 1), [0, 2, 3, 5, 6, 8, 9].includes(order)); }
      const [k, a, b, c] = m;
      if (k === "o") { if (s.phase === "missed" || s.bonus) { await p.waitForSelector("[data-do=on]"); await look("ray-over", 1); await p.tap("[data-do=on]"); await p.waitForTimeout(60); } continue; }
      if (k === "g") { await p.waitForSelector(".stop.can"); await p.waitForTimeout(350); await look("way" + s.order, 1); await p.tap(`[data-stop=${a}]`); await look("way-" + a); await p.tap("[data-do=go]"); await p.waitForTimeout(80); await fight(); continue; }
      if (k === "p") { await p.tap(`#hand .card:nth-child(${a + 1})`); if (c) { await p.waitForTimeout(320); await look("mystery", 1); await p.tap(`[data-any=${c}]`); } await look("picked"); await p.touchscreen.tap(...await cell(b)); await look("placed"); }
      if (k === "t") await p.touchscreen.tap(...await cell(a)); if (k === "s") await p.tap(".swap");
      if (k === "k") { await p.tap(".lamp[data-id=key]"); await look("key", 1); await p.tap(`.way[data-id="${a}"]`); await look("key-done"); } if (k === "w") { await p.tap(".lamp[data-id=twin]"); await look("twin", 1); }
      if (k === "f") { await p.tap(".fire"); await p.waitForTimeout(40); if (shots++ < 3 || shots % 5 === 0) await look("firing"); for (let q = 0; q < 200; q++) { if (!(await st()).busy) break; await p.evaluate(() => { const s = document.querySelector("#skip"); if (!s.hidden) s.click(); }); if (shots === 2) await look("calc"); await p.waitForTimeout(50); } const e = await st(); if (e.phase !== "play") { await p.waitForSelector("dialog[open]"); if (await p.locator(".freed").count()) { await p.waitForTimeout(500); await look("freed" + e.order, 1); await p.tap("[data-do=on]"); await p.waitForTimeout(60); await scenes(); } await look(e.phase + (e.phase === "shop" ? e.order + 1 : ""), [0, 5].includes(e.order) || e.phase !== "shop"); } }
      const shelf = async n => { const b = p.locator(`.tabs [data-shelf=${n}]`); if (await b.isVisible()) await b.tap(); };   // small screens show one half of the shop at a time
      if (k === "b" || k === "r") await shelf("buy"); if (k === "v" || k === "x") await shelf("deck");
      if (k === "b") await p.tap(`[data-buy="${a}"]`); if (k === "r") await p.tap("[data-do=reroll]"); if (k === "v") await p.tap(`[data-sell="${a}"]`);
      if (k === "x") { await p.tap(`[data-glass=mirror]`); await look("scrap"); await p.tap("[data-do=scrap]"); } if (k === "n") { await look("shop-after"); await p.tap("[data-do=next]"); await p.waitForTimeout(60); await fight(); }
    }
    const e = await st(), want = R.replay(seed, moves, start); const ok = e.phase === "champion" && e.total === want.total && !errs.length && !bad.size; if (!ok) failed++;
    await p.tap("[data-do=home]"); await look("title2"); console.log(`${ok ? "PASS" : "FAIL"} ${j.name} run ${j.run}: ${e.phase}, score ${e.total}, ${shots} shots, ${((Date.now() - t0) / 1000).toFixed(0)} s`, errs.slice(0, 3).join(" | ")); for (const [k, v] of [...bad].slice(0, 14)) console.log("   ", v, "->", k); await ctx.close();
  }
  await br.close(); srv.close(); process.exit(failed ? 1 : 0);
}
