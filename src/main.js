// The game screens and controls. Rules live in rules.js, drawing in view.js, words in lang/.
import * as R from "./rules.js";
import * as D from "./draw.js"; import * as T from "./train.js";
import { bestStep } from "./bot.js";
import { View, burstPics } from "./view.js";
import { Sound } from "./sound.js";
import { keepNow, store, record, goodSettings, goodRun, carryOver, pastEngines, MEDALS } from "./save.js";
import { t, num, setLang, guessLang, lang, LANGS } from "./text.js";
import { Online, farther, dayNumber, dayText } from "./online.js";
import { nameOk } from "./names.js";
import { paintBoss, hasFriend, befriends, warm, bossPics, bossFace } from "./boss.js"; import { warmPlace, placePics, placeSrc } from "./scene.js"; import { pic as picture, onPic, savePics } from "./pics.js";
import { world, saveWorld, mapHtml, placesHtml, tellHtml, drawMap, mapPic, travel, lookAt, edges } from "./world.js"; import { medalsFor } from "./medals.js";
import shopPic from "./art/scenes/shop.webp"; import lostPic from "./art/scenes/lost.webp"; import stationPic from "./art/scenes/station.webp";
import icoWatch from "./art/icons/watch.webp"; import icoPrism from "./art/icons/prism.webp"; import icoLantern from "./art/icons/lantern.webp"; import icoTools from "./art/icons/tools.webp";
import { mini, full, cardPics, hasArt, artSrc } from "./cards.js"; import yardMap from "./art/scenes/yardmap.webp"; import steel from "./art/scenes/steel.webp"; import planks from "./art/scenes/planks.webp"; import digits from "./art/digits.webp"; import digitsHot from "./art/digits-hot.webp"; import digitsJewel from "./art/v3/digits-jewels.webp"; import { heatOf, slowOf } from "./feel.js";
import { Voices, saveVoices } from "./voice.js"; import { kw } from "./words.js"; import { shotsOf, logHtml } from "./shotlog.js"; import { demo, hasDemo } from "./demo.js"; import { tipFor } from "./tips.js"; import { atDirector } from "./testrun.js"; import { STEPS, PRACTICE, startState } from "./tutorial.js"; import { OPENING, ENDING, storyPics, finalePics, clockBreaks } from "./drama.js"; import { finale } from "./finale.js"; import { lampHtml, paintLamps, lampPics, lostLine, RING } from "./lamp.js"; import { climbSheet, climbLine, climbCard, climbPic, climbed } from "./climb.js"; import { won as atTop } from "./climb.js"; import medalFinal from "./art/medal-final.webp"; import medalMainspring from "./art/v3/medal-mainspring.webp"; import medalLamp from "./art/v3/medal-lamp.webp"; import medalEndless from "./art/v3/medal-endless.webp"; const MEDAL_ART = { final: medalFinal, lamp: medalLamp, endless: medalEndless, mainspring: medalMainspring };

const $ = id => document.getElementById(id), B = document.body, dlg = $("sheet");
const EMAIL = "markfourman@proton.me", VERSION = "3.5.1";
// The email starts with a question and ends with what helps to find a fault. The player sees all of it before sending.
const mailTo = () => `mailto:${EMAIL}?subject=${encodeURIComponent(`Bright Freight ${VERSION}`)}&body=${encodeURIComponent(`${t("feedbackAsk")}\n\n\n\n--\n${VERSION}, ${window.BFNative ? "Android" : "web"}, ${innerWidth}×${innerHeight}, ${lang()}`)}`;
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const DEF = { lang: guessLang(navigator.languages), music: 0.35, sound: 0.7, voice: 0.7, vib: true, quality: "auto", battery: false, calm: false, still: !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches, signs: true, big: !!window.BFNative?.big?.(), theme: "cream", hand: "right", ride: "normal", learned: false, mute: false };
const CHOICES = { lang: Object.keys(LANGS), quality: ["auto", "low", "medium", "high"], theme: ["cream", "night"], hand: ["left", "right"], ride: ["normal", "relaxed", "endless"] };
let set = goodSettings(store.get("set", null), DEF, CHOICES);
const view = new View($("cv")), snd = new Sound(), voices = new Voices(snd);
// A boss says a line of his own. Each is heard once in a fight.
const speak = (id, moment, wait) => { if (!tut && run) voices.say(id, moment, `${R.stepOf(run.s)}/${run.s.bonus}`, wait); };
for (const e of ["pointerdown", "keydown"]) document.addEventListener(e, () => voices.stop(), true);
view.level = ["low", "medium", "high"].find(l => l === store.get("level", "high")) || "high"; view.onLevel = l => store.set("level", l);   // remembers what this phone can manage
let run = null;                                  // { seed, mode, day, toBeat, practice, moves, s, done }
let tut = null;                                  // the tutorial, while it runs
let ui = { sel: -1, any: null, busy: false, pts: null, drain: null, cur: 14, kbd: false, tip: "", lesson: null, slide: null };

const PAINTED = { daily: icoWatch, code: icoPrism, how: icoLantern, settings: icoTools };   // painted icons on the home screen
const ICON = { loud: "M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15 9a4.200 4.200 0 0 1 0 6M17.500 6.500a8 8 0 0 1 0 11", quiet: "M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9.500l5 5M20.500 9.500l-5 5", shut: "M7 11h10v9H7zM9 11V8a3 3 0 0 1 6 0v3", hold: "M7 4h10v16l-5-4.500L7 20z", album: "M12 6c-2-1.600-5-2-8-1.500V18c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V4.500C17 4 14 4.400 12 6zM12 6v13", go: "M7 4.500 19 12 7 19.500z", menu: "M4 7h16M4 12h16M4 17h16", x: "M6 6l12 12M18 6L6 18", undo: "M9 6L4 11l5 5M4 11h10a6 6 0 0 1 0 12", swap: "M4 9h14l-4-4M20 15H6l4 4", deck: "M9 4h10v13H9zM6 7H5v13h10v-1", how: "M9 9a3 3 0 1 1 4.500 2.600c-1 .6-1.500 1.200-1.500 2.400M12 18.500v.01", code: "M4 6h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4zM10 10v4M14 10v4", scores: "M6 20v-7M12 20V5M18 20v-10", map: "M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14", moon: "M19 14.500A8 8 0 1 1 10 5a6.500 6.500 0 0 0 9 9.500z", lamp: "M9 10h6l1.500 8h-9zM10 10V8h4v2M12 5V2M5 7L3 5M19 7l2-2M9 21h6", settings: "M4 8h7M17 8h3M4 16h3M13 16h7M14 5v6M10 13v6" };
const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path class="o" d="${ICON[k]}"/><path d="${ICON[k]}"/></svg>`;   // drawn twice: a thick ink outline, then the icon
const coin = '<i class="coin"></i>', price = n => `<span class="price">${coin}${n}</span>`;
const pic = (kind, id, extra = "") => `<canvas width="192" height="192" data-pic="${kind}" data-id="${id}" ${extra}></canvas>`;
// Kinds: glass and action are small cards, tile is the piece as it looks on the board, art is a permit's small card, full is a whole card.
const whole = (id, how = "") => `<canvas class="whole" width="300" height="430" data-pic="full" data-id="${id}" ${how && "data-" + how}></canvas>`;   // how: big for the hand, brief for the big card, which has its name beside it
// What a card says, with its key words in colour. Polished glass adds a gold star line: the whole sum for a piece whose text is a number, else what the polish gives.
const mine = () => B.dataset.screen === "game" && run && !tut ? run.s : null, polishOf = () => R.extrasOf(mine(), true).filter(q => q[0] !== "fragile").reduce((a, q) => a + q[1], 0), counts = g => /^(express|flare)/.test(g);
const starLine = g => { if (!R.shiny(g)) return ""; const n = counts(g) && [[R.gainOf(null, R.base(g))], ...R.extrasOf(mine(), true).map(([k, v]) => [v, k === "polish" ? null : t(k)])]; return `<span class="star">★ ${n ? t("sumLine", n.map(([v, w], i) => i === 0 ? v : w ? `${v} ${w}` : t("sumPolish", v)).join(" + "), num(R.gainOf(mine(), g))) : t("starMore", polishOf()).slice(2)}</span>`; };
const desc = id => R.shiny(id) ? `${kw(t(R.base(id) + "_d"))} ${starLine(id)}` : kw(t(id + "_d"));
// The few words on a small card. The numbers are the real ones.
const brief = g => counts(g) ? t(R.base(g) + "_s").replace(/\d+/, R.gainOf(mine(), g)) : t(R.base(g) + "_s"), briefHtml = g => `${R.shiny(g) && counts(g) ? "★\u00a0" : ""}${kw(brief(g))}${R.shiny(g) && !counts(g) ? ` <span class="star">${t("starMore", polishOf()).replace(/^(★ \+\d+)(.*)$/, "$1<span class=\"w\">$2</span>")}</span>` : ""}`;
function paintPics(root, only) {   // only: pictures that have just arrived. The rest is left as it is.
  if (!only) paintLamps(root);
  for (const c of root.querySelectorAll("canvas[data-pic]")) {
    const { pic: kind, id, plain } = c.dataset; if (only && !only.has(kind === "medal" ? MEDAL_ART[id] : /^(full|glass|action|art)$/.test(kind) ? artSrc(id) : "")) continue;
    const x = c.getContext("2d"), gain = R.GLASS[R.base(id)] && !plain ? R.gainOf(mine(), id) : null; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); if (kind === "full") { full(x, id, 4, 2, 292, { name: c.dataset.brief !== undefined && id !== "any" ? brief(id) : t(id), big: c.dataset.big !== undefined, signs: set.signs, gain }); continue; }
    if (kind === "demo") { demo(x, id, c.width, c.height, set.signs, R.isAction(id) ? 0 : R.shiny(id) ? polishOf() - R.POLISH : 0); continue; } x.scale(1.5, 1.5);
    if (kind === "tile") D.glass(x, id, 64, 62, 140, { signs: set.signs, gain, plain: !!plain }); else if (kind === "glass" || kind === "action" || kind === "art") mini(x, id, 64, 64, 128, { signs: set.signs, gain });
    else if (kind === "mark") D[id](x, 64, 64, 118); else if (kind === "medal" && MEDAL_ART[id] && picture(MEDAL_ART[id])) { const im = picture(MEDAL_ART[id]), h = 126, w = h * im.width / im.height; x.save(); x.drawImage(im, 64 - w / 2, 1, w, h); if (c.dataset.off) { x.globalCompositeOperation = "source-atop"; x.fillStyle = "rgba(84,77,90,.86)"; x.fillRect(0, 0, 128, 128); } x.restore(); } else if (kind === "medal") D.medal(x, id, 64, 64, 124, !c.dataset.off); else D.badge(x, id, 64, 64, 132, kind === "bad");
  }
}
let artT = 0; const artIn = new Set(), repaintArt = src => { artIn.add(src); if (!artT) artT = setTimeout(() => { artT = 0; paintPics(document, artIn); artIn.clear(); }, 60); };   // a card's picture has just arrived
const wideHand = () => innerWidth >= 1000 && innerHeight >= 760;   // room for whole cards in the hand
const strong = () => num(R.steamOf(run.s) / 10), ruleOf = p => desc(p) + (p === "boiler" && run?.s.permits.includes(p) ? ` <b>${t("timesNow", strong())}</b>` : "");   // the Runaway boiler says how hot it is by now
const permit = p => run?.s.plan?.mute?.includes(p) ? `<span class="webbed">${pic("permit", p)}${pic("mark", "web")}</span>` : p === "boiler" ? `<span class="heated" data-x="×${strong()}">${pic("permit", p)}</span>` : pic("permit", p);   // under the Rail Creeper's web it does nothing
const saveRun = () => tut ? 0 : run ? store.set("run", run) : store.del("run");
const buzz = p => { if (!set.vib) return; try { if (window.BFNative?.vibrate) window.BFNative.vibrate([].concat(p).join(",")); else navigator.vibrate?.(p); } catch { } };
let toastT; const hushed = () => [$("info"), $("sh")]; function toastOff() { clearTimeout(toastT); $("toast").classList.remove("on"); hushed().forEach(e => e.classList.remove("hush")); }
function toast(s) { // takes the place of the hint line or the sheet's heading, so it never covers the board, text or a button
  toastOff(); const e = $("toast"), over = dlg.open ? $("sh") : B.dataset.screen === "game" ? $("info") : null; (dlg.open ? dlg : B).append(e); e.style.cssText = "";
  if (over) { const r = over.getBoundingClientRect(), d = dlg.open ? dlg.getBoundingClientRect() : { left: 0, top: 0 }; e.style.left = r.left - d.left + r.width / 2 + "px"; e.style.top = r.top - d.top + r.height / 2 + "px"; e.style.maxWidth = r.width + "px"; over.classList.add("hush"); }
  e.textContent = s; if (over) { const cut = e.getBoundingClientRect().top - (dlg.open ? Math.max(0, dlg.getBoundingClientRect().top) : 0) - 2; if (cut < 0) e.style.top = parseFloat(e.style.top) - cut + "px"; } e.classList.add("on"); toastT = setTimeout(toastOff, 1900);
}
const C = () => lang() === "fr" ? "\u00a0: " : ": ";   // French puts a space before a colon
const say = s => { $("say").textContent = s; };
// Shrinks a label a little if a translation is too wide for its button.
function fit(root) { for (const e of root.querySelectorAll(".btn,.where b,.where span,.lair h3,.calc,.chips button span,.side .all span,.side .purse,.land b,.boost,.tool span,.good b,.good small,.tabbar span,.places b,.stop b,.square span,.kmbar b,.postcard b,.choice span,.pool span,.stats b,#sh")) { e.style.fontSize = ""; let f = parseFloat(getComputedStyle(e).fontSize), n = 0; while (n++ < 14 && e.scrollWidth > e.clientWidth + 1 && f > (e.closest(".duel,.side,.one") ? 8.5 : e.closest(".where") ? 9.5 : 11)) { f *= 0.94; e.style.fontSize = f + "px"; } } }

/* ---------- From one screen to the next ---------- */
// Every change of screen is the same short move: the old one slides away as the new one slides in, both solid, 0.3 seconds. Going back to the title slides the other way. With "Less motion" it is a short fade to dark and back.
// fn changes the screen. The browser keeps a picture of the old one meanwhile (view transitions; a browser without them changes at once). need: the pictures of the next screen, waited for a quarter of a second at most.
// What is asked for while a change is waiting happens right after it, and a change inside another is part of it.
let flip = null, within = false;
const wanted = list => { const miss = () => list.some(q => q && !picture(q)); return !miss() ? null : new Promise(ok => { const t0 = performance.now(), look = () => !miss() || performance.now() - t0 > 250 ? ok() : setTimeout(look, 20); look(); }); };
function change(fn, { back = false, need = [] } = {}) {
  if (within || quick() || document.hidden || !document.startViewTransition) return fn(); if (flip) { if (flip.open) flip.more.push(fn); else fn(); return; }
  const me = flip = { open: true, more: [] }, root = document.documentElement, go = () => { if (!me.open) return; me.open = false; within = true; B.classList.add("flip"); try { fn(); for (const f of me.more) f(); } finally { within = false; } settleTaps(); }, end = () => { if (flip !== me) return; flip = null; B.classList.remove("flip"); root.classList.remove("back", "dim"); };
  const start = () => { root.classList.toggle("back", back); root.classList.toggle("dim", !!set.still); try { const v = document.startViewTransition(go); setTimeout(() => { if (me.open) { v.skipTransition(); go(); } }, 600);   // a phone that is too busy to draw the slide still gets its next screen
      v.ready.catch(() => { }); v.finished.then(end, end); } catch { if (me.open) go(); end(); } }, late = wanted(need); if (late) late.then(start); else start();
}
for (const e of ["pointerdown", "click", "keydown"]) addEventListener(e, q => { if (flip?.open) { q.stopPropagation(); q.preventDefault(); } }, true);   // the old screen takes no more taps

/* ---------- Title ---------- */
function title() { if (B.dataset.screen === "game") change(titleNow, { back: true }); else titleNow(); }
function titleNow() {
  clearTimeout(ui.after); ui.after = null; ui.drain = null; ui.pts = null; tallyOff(); endScene(); snd.hush(false); leaveTutorial(); B.dataset.screen = "title"; closeSheet(); view.on = false; view.reset(); ui.busy = false; $("skip").hidden = true; ui.rolling = false; B.classList.remove("away", "meeting"); $("game").hidden = true; $("title").hidden = false; foeSync(); tune("title"); snd.place(null); snd.music(true); nav(); guardHand();
}
// Today’s Daily run, if it has been played. One played under older rules had other boards, so it doesn’t count.
const dailyNow = () => { const d = record("daily", null); return d?.day === dayNumber() && d.v === R.RULES_VERSION ? d : null; };
function nav() {
  const live = run && !run.done, done = !!dailyNow();
  $("cover").alt = t("coverAlt"); const w = world(), next = R.TRACK[R.openAt(w.km)], from = R.TRACK[R.openAt(w.km) - 1]?.[0] || 0;
  // Painted buttons stand on both sides of the train, the way to play is under it, and what the player collects is along the bottom.
  const square = (a, l, dot = "") => `<button class="square" data-a="${a}"><img src="${PAINTED[a]}" alt=""><span>${t(l)}</span>${dot}</button>`, tab = (a, l) => `<button class="${a === "album" ? "mid" : ""}" data-a="${a}">${svg(a)}<span>${t(l)}</span></button>`;
  $("bar1").innerHTML = `<button class="kmbar" data-a="track" aria-label="${t("trip")}${C()}${t("km", num(w.km))}"><b>${t("km", num(w.km))}</b>${next ? `<span class="bar"><i style="width:${Math.max(4, 100 * (w.km - from) / (next[0] - from))}%"></i></span>${newPic(next[1], next[2])}` : `<span class="bar done"><i style="width:100%"></i></span>`}</button>`; paintPics($("bar1"));
  const was = document.activeElement?.dataset?.a;   // back to the button that opened the window
  $("nav").innerHTML = `<div class="squares">${square("daily", "daily", done ? "" : `<i class="dot" aria-hidden="true">!</i>`)}${square("how", "how")}${square("code", "challenge")}${square("settings", "settings")}</div><div class="big3">${TESTING ? `<button class="btn" data-a="testfight">Test: Director, level 6</button>` : ""}${live ? `<button class="btn go" data-a="continue">${t("continue")}</button><button class="btn" data-a="new">${t("again")}</button>` : `<button class="btn go" data-a="new">${t("play")}</button>`}${w.level ? `<button class="btn climbto" data-a="climb" aria-label="${t("climbAt", climbed(w), R.LEVELS)}">${svg("lamp")}<span>${t("climb")} <b class="feat">${t("climbOf", climbed(w), R.LEVELS)}</b></span></button>` : ""}</div><div class="tabbar">${tab("map", "map")}${tab("album", "album")}${tab("scores", "scores")}</div>`;
  for (const i of $("nav").querySelectorAll("img")) i.onerror = () => { i.outerHTML = svg(ICON[i.parentNode.dataset.a] ? i.parentNode.dataset.a : "lamp"); };   // a picture that didn't come
  fit($("nav")); fit($("bar1")); muteBtn(); if (B.classList.contains("intro")) return; if (ui.kbd) ((was && $("title").querySelector(`[data-a="${was}"]`)) || $("nav").querySelector(".big3 button")).focus();
}

// Sound on or off, in one tap.
const muteText = () => t(set.mute ? "soundOff" : "soundOn");
function muteBtn() { const b = $("mute"); b.innerHTML = svg(set.mute ? "quiet" : "loud"); b.title = muteText(); b.setAttribute("aria-label", muteText()); b.setAttribute("aria-pressed", !set.mute); }
function mute() { set.mute = !set.mute; if (set.mute) voices.stop(); saveSet(); muteBtn(); snd.play("tap"); }
// The opening screen, once each time the game is opened. Nothing makes a sound before its tap. An early tap works too: what hasn't loaded yet arrives by itself.
function intro() {
  const e = $("enter"), need = [...Object.values(PAINTED), record("told").open ? yardMap : storyPics[0]]; let n = 0; snd.music(false); B.classList.add("intro"); $("intro").hidden = false; introText();
  const step = () => { const i = e.querySelector(".load i"); if (i) i.style.width = 6 + 94 * ++n / (need.length + 1) + "%"; if (n > need.length) ready(); }, ready = () => { e.classList.add("ready"); introText(); }; setTimeout(ready, 2500);
  for (const src of need) { const q = new Image(); q.onload = q.onerror = step; q.src = src; } (document.fonts?.ready || Promise.resolve()).then(step); e.focus({ preventScroll: true });
}
function introText() { const e = $("enter"), bar = e.querySelector(".load i")?.style.width || ""; e.innerHTML = `${set.learned ? "" : `<p class="tip">${t("firstTip")}</p>`}<b class="go2">${t("tapStart")}</b><span class="load" role="img" aria-label="${t("loading")}"><i style="width:${bar}"></i></span>`; }
// Upright, the home screen keeps the picture exactly where it was. Sideways it moves to the left half, so the old view fades away over 0.3 seconds.
function fadeCover() { if (innerHeight >= innerWidth || quick()) return; const r = $("art").getBoundingClientRect(), g = new Image(); g.className = "ghost"; g.alt = ""; g.src = $("cover").currentSrc; g.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; B.append(g); setTimeout(() => g.remove(), 320); }
function arrive() { if (!B.classList.contains("intro")) return; snd.start(); fadeCover(); $("intro").hidden = true; B.classList.remove("intro"); if (!set.still) { B.classList.add("landing"); setTimeout(() => B.classList.remove("landing"), 500); } snd.play("horn"); buzz(15); snd.music(false); snd.music(true); snd.dip(0.9); nav(); settleTaps(); opened?.(); opened = null; }
let opened = null;   // what waits for the first tap

/* ---------- Bosses ---------- */
// The boss stands above the board on tall phones, in the open part of the side panel on computers and tablets, and in a small frame where there is no room.
const foe = { id: null, mood: "idle", until: 0, t: 0.9, timer: 0, wait: 0, gap: 16, n: 0, ups: 0 };
const wideRoom = () => innerWidth >= innerHeight && innerHeight >= 640, tall = () => (innerHeight > innerWidth && innerHeight >= Math.max(800, innerWidth * 1.45) && !set.big) || wideRoom();
const look = o => ({ quality: set.quality === "auto" && (set.battery || view.level === "low") ? "low" : set.quality, still: set.still, ...o });
// The score the player can see. While the light travels it is still the old one, so nothing gives the result away early.
const seenScore = s => ui.busy && ui.pts !== null ? ui.pts : s.score;
const raging = s => !!R.bossOf(s) && (ui.busy || s.phase === "play") && seenScore(s) >= R.targetOf(s) / 2;
const face = (id, extra = "") => `<canvas width="840" height="470" data-foe="${id}" ${extra}></canvas>`;
const cards = () => dlg.open ? [...dlg.querySelectorAll("canvas[data-foe]")] : [];
// What the boss is doing to this shot, in one line with its sign. angry: it has just passed half health.
const moveText = s => { const p = s.plan; return p.as ? `${t(p.half ? "director_h" : "director_f")} ${trick(p)}` : trick(p); };
const trick = p => { const id = p.as || p.id, low = p.mad && !p.as, n = (p.took || []).map(g => t(g)); return id === "pallet" ? t(low ? "pallet_m2" : "pallet_m", p.row + 1) : id === "spike" ? t(low ? "spike_m2" : "spike_m", ...p.cols.map(c => c + 1)) : id === "pinch" ? t(["pinch_z", "pinch_m"][n.length] || "pinch_m2", ...n) : id === "cerberus" ? t(low ? "cerberus_m2" : "cerberus_m") : id === "ymir" ? (!p.ice.length ? t("ymir_z") : p.row !== undefined ? t("ymir_m2", p.row + 1) : t("ymir_m")) : id === "brick" ? t(["brick_z", "brick_m", "brick_m2", "brick_m3"][p.bricks.length]) : id === "director" ? t(p.half ? "director_m" : "director_m2") : id === "mainspring" ? t(p.hands.length > 1 ? "mainspring_m2" : "mainspring_m") : id === "swipes" ? (p.nest ? t("swipes_m2", t(p.nest)) : t(p.nomirror ? "swipes_m" : "swipes_r")) : id === "oak" ? (low ? t("oak_m2", p.row + 1, p.col + 1) : t("oak_m", p.row + 1)) : id === "undertow" ? t(low ? "undertow_m2" : "undertow_m", p.wet.map(r => r + 1).join(", ")) : id === "wyrm" ? (p.burnt.length ? t("wyrm_m", p.burnt.map(g => t(g)).join(", ")) : t("wyrm_z")) : id === "golem" ? t("golem_m", num(p.skin)) + (run.s.placed && R.simulate(run.s).bounced ? ` <b>${t("golem_b")}</b>` : "") : id === "creeper" ? (p.mute ? t("creeper_m", p.mute.map(q => t(q)).join(", ")) : t("creeper_z")) : id === "watcher" ? t("watcher_m", t("c_" + p.hue)) : t(id + (low ? "_m2" : "_m")); };
const moveLine = (s, angry) => s.plan ? `<span class="move">${pic("bad", s.plan.as || s.plan.id)}<span>${angry ? `<b>${quote(t(s.plan.id + "_a"))}</b> ` : s.powers.length && (innerWidth < 700 || innerHeight < 430) ? "" : `<b>${t(s.plan.id + "_n")}${C()}</b> `}${moveText(s)}</span></span>` : "";
// The move itself: a quick lunge and a sound, while its marks drop onto the board.
function strike(angry) { const p = run.s.plan; if (!p || !foe.id || tut) return; ui.tip = moveLine(run.s, angry); info(); if (angry) speak(p.id, "hit", 0.12); foe.at = performance.now(); feel("lunge", 0.7); view.land(); snd.play("mv_" + (p.as || p.id)); buzz([20, 40, 30]); say(t(p.id + "_n") + ". " + moveText(run.s)); }
function feel(mood, sec) { foe.mood = mood; foe.until = foe.t + sec; foe.real = performance.now() + sec * 1000; foeDraw(); }
function foeSync() {
  const e = $("foe"), id = B.dataset.screen === "game" && !tut && run && (run.s.phase === "play" || ui.busy) ? R.bossOf(staged()) : null;
  if (id !== foe.id) { foe.id = id; foe.mood = "idle"; e.classList.remove("ko"); } e.hidden = !id; $("ko").hidden = true; $("tag").hidden = !id;
  if (id) { const slot = $("fslot"), S = view.S; let x, y, w, h; view.short = false; if (slot) { const q = slot.getBoundingClientRect(); w = q.width; h = q.height; x = q.left; y = q.top; } else if (wideRoom()) { const a = $("hud").getBoundingClientRect(), low = $("info").getBoundingClientRect().top - 6; h = Math.max(60, Math.min(low - a.bottom - 8, a.width * 0.8)); w = Math.min(h * 1.6, a.width - 16); h = Math.min(h, w / 1.2); x = a.left + (a.width - w) / 2; y = low - h; } else {
      // Above the board. A train that comes in from the top is cut short and rolls out from under the frame.
      const down = R.DY[run.s.board.dock.side] > 0, top = $("stage").getBoundingClientRect().top + 9, low = view.by - S * (down ? 0.46 : 0.2); view.short = down || !!run.s.twin; h = Math.max(40, Math.min(low - top - 5, innerWidth * 0.55)); w = Math.min(h * 3.3, innerWidth - 22); x = innerWidth / 2 - w / 2; y = low - h - 4;
    } e.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; const g = $("tag"); g.hidden = !!slot && h < 130; view.dirty = true; g.dataset.id = id; g.textContent = t(id); g.title = t(id + "_d"); g.setAttribute("aria-label", t(id) + ". " + t(id + "_d")); g.style.cssText = w > h * 1.9 ? `left:auto;right:${innerWidth - x - w + 6}px;top:${y + h - 5}px;max-width:${w / 2}px;transform:translateY(-100%)` : `left:${x + w / 2}px;top:${y + h}px;max-width:${w - 8}px`; const k = Math.min(2, devicePixelRatio || 1); if (e.width !== Math.round(w * k) || e.height !== Math.round(h * k)) { e.width = Math.round(w * k); e.height = Math.round(h * k); } }
  foeDraw(); const on = id || cards().length; if (on && !foe.timer) { foe.now = performance.now(); foe.last = 0; foe.timer = requestAnimationFrame(foeTick); } if (!on && foe.timer) { cancelAnimationFrame(foe.timer); foe.timer = 0; }
}
onPic(src => { if ([yardMap, steel, planks, digits, digitsHot, digitsJewel].includes(src)) dress(); if (cardPics.includes(src) || Object.values(MEDAL_ART).includes(src)) repaintArt(src); if (lampPics.includes(src)) paintLamps(document); if (src === climbPic) dress(); foeDraw(); mug(); posts(src); const spot = $("hud").querySelector(".spot"); if (spot && src === placeSrc(spot.dataset.area)) spot.style.backgroundImage = `url("${src}")`; for (const v of document.querySelectorAll(".view[data-area]")) if (src === placeSrc(v.dataset.area)) v.style.backgroundImage = `url("${src}")`; if (src === mapPic && ui.map) drawMap(ui.map); if (src === shopPic || src === lostPic) dress(); });
const dress = () => { for (const [src, name] of [[shopPic, "--shop"], [lostPic, "--lost"], [steel, "--steel"], [planks, "--planks"], [yardMap, "--yard"], [digits, "--digits"], ...(document.readyState === "complete" ? [[digitsHot, "--hot"], [digitsJewel, "--jewel"]] : []), ...(world().level ? [[climbPic, "--climb"]] : [])]) if (picture(src)) B.style.setProperty(name, `url("${src}")`); const had = B.classList.contains("stocked"); if (B.classList.toggle("stocked", !!picture(shopPic)) !== had && dlg.open) fit(dlg); };   // pictures used by the style sheet
// Bosses move at the screen's own speed. If frames come late for a while they step down to 30, then 20 a second, and try again when things are calm.
function foeTick(now) {
  foe.timer = requestAnimationFrame(foeTick); const gap = foe.last ? now - foe.last : 0; foe.last = now;
  if (gap && gap < 250) { foe.gap = foe.gap * 0.95 + gap * 0.05; foe.n++; if (foe.n > 50 && foe.gap > 24 && foe.wait < 50) { foe.wait = foe.wait ? 50 : 33; foe.n = 0; foe.gap = 16; } else if (foe.n > 600 && foe.gap < 18 && foe.wait && foe.ups < 2) { foe.wait = foe.wait > 40 ? 33 : 0; foe.ups++; foe.n = 0; } }
  if (now - foe.now < Math.max(foe.wait, set.battery ? 33 : 0) - 5) return;
  if (!set.still) foe.t += Math.max(0, Math.min(0.12, (now - foe.now) / 1000)); foe.now = now; if (foe.mood !== "idle" && foe.mood !== "ko" && foe.mood !== "friend" && performance.now() > foe.real) { foe.mood = "idle"; foeDraw(true); } else if (!set.still) foeDraw(true); if (!foe.id && !cards().length) foeSync(); }
function foeDraw(tick) { const front = cards(); $("tag").classList.toggle("hush", foe.mood === "ko" || foe.mood === "friend" || !!ui.aim); if (foe.id && !(tick && front.length)) paintBoss($("foe"), foe.id, foe.t, look({ mood: foe.mood, since: (performance.now() - foe.real) / 1000, lunge: (performance.now() - (foe.at || 0)) / 700, rage: raging(staged()), glow: !$("fslot") && wideRoom() })); for (const c of front) paintBoss(c, c.dataset.foe, foe.t, look({ mood: c.dataset.mood || "idle", since: (performance.now() - (c.born ??= performance.now())) / 1000 - 0.35, rays: !!c.dataset.rays })); }
const quote = w => lang() === "en" ? `“${w}”` : lang() === "fr" ? `«\u00a0${w}\u00a0»` : `«${w}»`;
const ruleBox = id => `<div class="item">${pic("bad", id)}<div style="grid-column:2/4"><b>${t(id)}</b><span>${kw(t(id + "_d"))}</span></div></div>`;
function bossCard(id) {
  const calm = set.still || quick(); snd.dip(1.3); snd.play("boss", set.voice > 0 && !set.mute ? 0.45 : 1); buzz([40, 40, 90]); B.classList.toggle("meeting", !calm); speak(id, "arrival", calm ? 0.25 : 0.45);   // as the card lands
  meet(id); sheet(t(run.s.bonus ? "bonusFight" : R.isBeast(id) ? "beastFight" : "bossFight"), `<div class="vs">${face(id, 'data-rays="1"')}<h3>${t(id + "_n")}</h3><p>${quote(t(id + "_t"))}</p></div>${id === R.SECOND && run.s.carried && !run.s.shot ? `<p><b>${t("carriedHit")}</b></p>` : ""}${ruleBox(id)}${areaBox()}${run.s.bonus ? `<p>${t("rayStops", R.BONUS)}</p>` : ""}<div class="stick"><button class="btn go" data-do="fight">${t("fight")}</button></div>`, { do: () => { const from = $("sb").querySelector("canvas[data-foe]").getBoundingClientRect(); snd.play("tap"); closeSheet(); toRing(from); setTimeout(() => { if (B.dataset.screen === "game" && !ui.busy && !dlg.open) strike(); }, calm ? 180 : 480); if (ui.kbd) focusHand(); } }, { locked: true, cls: "boss" });
}
// The boss flies from the card to his place by the board, in one move.
function toRing(from) {
  B.classList.remove("meeting"); const e = $("foe"), q = e.getBoundingClientRect(); if (set.still || quick() || e.hidden || !q.width || !from.width || !e.animate) return; const k = from.width / q.width;
  e.animate([{ transformOrigin: "0 0", transform: `translate(${from.left - q.left}px,${from.top - q.top}px) scale(${k})` }, { transformOrigin: "0 0", transform: "none" }], { duration: 460, easing: "cubic-bezier(.3,.8,.3,1)" });
}
// Which tune the band plays now. Each run mixes its own set from its seed: one tune for the ordinary orders of an area, and one for all its shops, maps, forks and workshops. The title's changes each time the game is opened.
// Three guests: special orders have a tune of their own, the endless ride one from order 16 on (every other area), and the bosses a second one from climb level 3 up.
let homeMix = Math.random();
const tune = (id, rage) => snd.tune(id, rage, id === "title" || !run?.seed ? homeMix : "run" + run.seed, id === "title" || id === "shop" ? 0 : Math.floor((run?.s?.order || 0) / 3));
const orderTune = s => s.special ? "special" : s.endless && s.order >= R.ORDERS && Math.floor(s.order / 3) % 2 ? "endless" : (s.area === "warehouse" ? "dock" : s.area) + "1";
function band() { const s = run?.s; snd.place(B.dataset.screen === "game" && s?.phase === "play" && !tut && !insp() ? s.area : null); if (B.dataset.screen !== "game" || !s) return tune("title"); if (tut) return snd.tune("dock1"); if (["shop", "won", "map", "fork", "work", "event"].includes(s.phase)) return tune("shop"); if (s.phase !== "play") return; tune(R.isBeast(insp()) ? "boss9" : insp() ? "boss" + R.AREA_IDS.indexOf(s.area) + (s.level >= 3 && !s.easy ? "b" : "") : orderTune(s), raging(s)); }

/* ---------- Starting and saving a run ---------- */
const freshSeed = () => { const a = new Uint32Array(1); crypto.getRandomValues(a); return R.seedFrom(a[0]); };
const started = () => !!run && !run.done && (run.moves.some(m => m[0] !== "g" || run.moves.length > 1) || !!run.base);   // choosing where to start is not playing yet
function begin(o) { if (!tut && started()) { if (o.mode === "special" && !run.s.special) store.set("aside", run); else bank(run); } voices.said.clear(); run = { mode: "free", moves: [], ...o, s: R.newRun(o.seed, o.start), done: false }; saveRun(); change(() => { enterNow(); curtain(); }, { need: [placeSrc(run.s.area)] }); }
// A special order never costs anyone the ordinary run they had saved: that one waits in bf.aside and comes back when the special order is over.
function shelve() { const a = store.get("aside", null), back = goodRun(a, R.RULES_VERSION) ? a : carryOver(a, R.RULES_VERSION); run = back && !back.done ? back : null; saveRun(); store.del("aside"); }
// Before anything else is started, a special order that is still going on is closed.
const leaveSpecial = () => { if (!run?.s.special) return; if (started() && !run.done) bank(run); shelve(); };
const startSpecial = id => { const go = () => begin({ seed: freshSeed(), start: R.specialStart(id), mode: "special" }); if (run?.s.special && started()) ask(t("replaceRun"), t("start"), () => { leaveSpecial(); go(); }); else { leaveSpecial(); go(); } };
// The page of special orders: name, rule, best result and medal.
function specials(back) {
  const w = world(), best = id => { const q = w.spec[id], n = R.SPECIALS[id].orders.length; return q?.w ? t("spWon", num(q.s)) : q?.n ? t("spBest", q.n, n) : t("spNone"); };
  sheet(t("specials"), `<p>${t("spNote")}${started() && !run.s.special ? ` <b>${t("spAside")}</b>` : ""}</p><div class="orders">${R.SPECIAL_IDS.map(id => { const got = w.medals.includes("s_" + id); return `<button class="item order ${got ? "won" : ""}" data-special="${id}">${pic("medal", "s_" + id, got ? "" : 'data-off="1"')}<span class="tells"><b>${t("sp_" + id)}</b><span>${t("sp_" + id + "_d")}</span><small><i>${t("spLen", R.SPECIALS[id].orders.length)}</i> · ${best(id)}</small></span></button>`; }).join("")}</div>`, { special: id => { snd.play("place"); startSpecial(id); }, do: () => { snd.play("tap"); back(); } }, { cls: "specials", foot: back ? `<button class="btn" data-do="back">${t("pickRide")}</button>` : "" });
}
// The story's opening plays once, before anything else.
const afterOpening = fn => { if (quick() || record("told").open) return fn(); opening(() => { store.set("told", { ...record("told"), open: 1 }); fn(); }); };
function startWith(o) { if (run?.s.special && !tut) { if (started()) return ask(t("replaceRun"), t("start"), () => { leaveSpecial(); startWith(o); }); leaveSpecial(); } if (!quick() && !record("told").open) return afterOpening(() => startWith(o)); if (!set.learned) return tutorial(o); if (started()) ask(t("replaceRun"), t("start"), () => begin(o)); else begin(o); }
// What the climb screen needs from here. back: where to go once a level has been chosen, if not to the choice of ride.
const climbKit = back => ({ sheet, snd, svg, story: done => ending(null, done), again: () => climbSheet(climbKit(back)), ride: lv => { const w = world(); w.lv = lv; saveWorld(w); takeRide("normal"); snd.play("place"); if (back) return back(); closeSheet(); startFree(); }, ...(back ? { back } : {}) });
const ownStart = () => { const w = world(); const easy = set.ride === "relaxed", endless = set.ride === "endless" && atTop(w); return R.startText({ open: w.open, part: w.pick, engine: w.engine, easy, endless, level: easy || endless ? 0 : w.lv }); }, ownRun = () => ({ seed: freshSeed(), start: ownStart() });
// Only in the app Mark tries things in: the home screen has one more button, which starts right before the Director on level 6. It is in English only and is never on the website or in the real app.
const TESTING = document.querySelector('meta[name="bf-test"]')?.content === "1";
function startTest() { if (!TESTING) return; leaveSpecial(); const seed = freshSeed(), s = atDirector(seed); run = { mode: "free", seed, start: R.startText({ level: R.LEVELS }), moves: [], base: s, s, done: false }; set.learned = true; store.set("set", set); saveRun(); change(enterNow, { need: [placeSrc(s.area)] }); }
function startFree() { if (run?.s.special && !tut) { if (started()) return ask(t("replaceRun"), t("tutNext"), () => { leaveSpecial(); startFree(); }); leaveSpecial(); } if (!quick() && !record("told").open) return afterOpening(startFree); if (!set.learned) return tutorial("free"); if (started()) ask(t("replaceRun"), t("tutNext"), () => pickRide(begin)); else pickRide(begin); }
// Special orders open with the first win of any kind.
const canSpecial = () => { const w = world(); return w.level > 0 || (myStats().wins || 0) > 0 || atTop(w); }, wonSpecials = () => Object.values(world().spec).filter(q => q.w).length;
// Relaxed has lower targets and keeps its scores to itself. The game suggests it after three lost runs in a row.
const slump = () => (myStats().slump || 0) >= 3;
const rides = now => `<div class="rides">${["relaxed", "normal", ...(!now && atTop(world()) ? ["endless"] : [])].map(k => `<button class="item ride ${k}" data-ride="${k}" ${now ? "" : `aria-pressed="${set.ride === k || (k === "normal" && set.ride === "endless" && !atTop(world()))}"`}><b>${t(k)}${k === "relaxed" && slump() ? ` <em>${t("suggested")}</em>` : k === "endless" && !myStats().far ? ` <em>${t("newRide")}</em>` : ""}</b><span>${t(k + "_d")}${k === "endless" && myStats().far ? ` <b>${t("farBest", num(myStats().far))}.</b>` : ""}</span></button>`).join("")}${!now && canSpecial() ? `<button class="item ride special" data-specials="1"><b>${t("specials")}${Object.keys(world().spec).length ? "" : ` <em>${t("newRide")}</em>`}</b><span>${t("specials_d")} <b>${wonSpecials()} / ${R.SPECIAL_IDS.length}</b></span></button>` : ""}</div>`;
const takeRide = k => { set.ride = k; store.set("set", set); };
// What is new on the line. kind: glass, permit or engine.
const NEW = { glass: "newGlass", permit: "newPermit", engine: "newEngine", perk: "newPerk" }, newName = (kind, id) => t(kind === "engine" ? "eng_" + id : id), newPic = (kind, id, extra) => kind === "permit" && hasArt(id) ? pic("art", id, extra) : kind === "engine" ? pic("glass", ENGINE_PIC[id], extra) : pic(kind === "perk" ? "permit" : kind, id, extra), ENGINE_PIC = { old: "mirror", paint: "prism", echo: "back", convoy: "convoy", beacon: "lantern", rocket: "flare" };
// The distance travelled in all runs, and what it opens next.
function trip(km, was = km, seen = false) {   // seen: this page has shown the growth before, so the bar stands still
  const next = R.TRACK[R.openAt(km)], from = R.TRACK[R.openAt(km) - 1]?.[0] || 0, part = n => Math.max(0, Math.min(100, 100 * (n - from) / (next[0] - from)));
  return `<div class="trip"><div class="line"><b>${t("trip")}${C()}${t("km", num(km))}</b>${km > was ? `<em>${t("tripNow", num(km - was))}</em>` : ""}</div>${next ? `<div class="bar ${km > was && !seen ? "grew" : ""}"><i style="width:${part(km)}%"></i></div><p class="next">${newPic(next[1], next[2])}<span>${t("kmTo", num(next[0] - km))}${C()}<b>${newName(next[1], next[2])}</b> (${t(NEW[next[1]]).toLocaleLowerCase(lang())})</span></p>` : `<p>${t("allOpen")}</p>`}</div>`;
}
// The highest climb level won with the engine that is picked, in words.
const engineFeat = w => { const n = w.eng[w.engine]; return n === undefined ? t("engNone") : n ? t("engBest", n) : t("engBest0"); };
// Before each run: the ride, the engine, and one lamp part to take along. The last choices are remembered.
function pickRide(go) {
  const w = world(); if (quick() && !w.open && !w.powers.length) return go(ownRun()); const more = w.open || w.powers.length || w.level, pair = (h, l, p) => `<h3>${h}</h3><div class="choices">${l}</div><p class="about">${p}</p>`;
  let seen = null; const show = again => {
    const el = again && ui.kbd ? Object.entries(document.activeElement?.dataset || {})[0] : null, easy = set.ride !== "normal" && (set.ride === "relaxed" || atTop(w));
    const eng = R.ENGINE_IDS.map(e => { const own = R.engineList(w.open).includes(e), at = R.TRACK.find(q => q[2] === e && q[1] === "engine")?.[0]; return `<button class="choice ${own ? "" : "none"}" ${own ? `data-eng="${e}" aria-pressed="${w.engine === e}"` : "disabled"}>${own && w.eng[e] !== undefined ? `<i class="peak ${w.eng[e] === R.LEVELS ? "top" : ""}" aria-hidden="true">${w.eng[e] || "✓"}</i>` : ""}${pic("glass", ENGINE_PIC[e])}<span>${own ? t("eng_" + e) : t("km", num(at))}</span></button>`; }).join("");
    const lv = w.level && !easy ? `<div class="ladder plate"><button class="btn" data-lv="-1" aria-label="${t("easier")}" ${w.lv ? "" : "disabled"}>−</button><div aria-live="polite"><b>${t("timetable")}${C()}${w.lv ? t("lv", w.lv) : t("lv0")}</b><span>${w.lv ? Array.from({ length: w.lv }, (_, i) => t(`lv${i + 1}_d`)).join(" ") : t("lv0_d")}</span></div><button class="btn" data-lv="1" aria-label="${t("harder")}" ${w.lv < w.level ? "" : "disabled"}>+</button><p class="goal">${climbLine(w, w.lv).replace(/([^.!])$/, "$1.")} ${t("kmEach", R.kmOf({ level: w.lv }))}</p><button class="btn" data-peak="1">${t("seeClimb")}</button></div>` : "";
    sheet(t("pickRide"), `${rides()}${lv}${more ? `${pair(t("engine"), eng, `<b>${t("eng_" + w.engine)}.</b> ${t("eng_" + w.engine + "_d")} <b class="feat">${engineFeat(w)}</b>`)}<div class="lampbox"><h3>${t("pickPart")}</h3><p class="about" aria-live="polite">${seen ? `<b>${t(seen)}.</b> ${lostLine(seen)}` : w.pick ? `${pic("permit", w.pick)}<span><b class="taking">${t("taking", t(w.pick))}</b> ${desc(w.pick)}</span>` : t("takeNone") + "."}</p><div class="lit">${lampHtml(w.powers, w.pick, seen)}</div><p class="note"><b>${t("lampCount", w.powers.length, R.POWERS.length)}.</b> ${w.powers.length ? t("lampHow") : t("noPart")}</p></div>${trip(w.km)}` : ""}`, {
      specials: () => { snd.play("tap"); const n = world(); n.pick = w.pick; n.engine = w.engine; n.lv = w.lv; saveWorld(n); specials(() => pickRide(go)); }, ride: k => { takeRide(k); snd.play("place"); show(true); }, eng: e => { w.engine = e; snd.play("place"); show(true); }, lamp: p => { seen = null; w.pick = w.pick === p ? null : p; snd.play("place"); show(true); }, lost: p => { seen = seen === p ? null : p; snd.play("tap"); show(true); }, lv: d => { w.lv = Math.max(0, Math.min(w.level, w.lv + +d)); snd.play("place"); show(true); }, peak: () => { const n = world(); n.pick = w.pick; n.engine = w.engine; n.lv = w.lv; saveWorld(n); climbSheet(climbKit(() => pickRide(go))); },
      do: () => { const n = world(); n.pick = w.pick; n.engine = w.engine; n.lv = w.lv; saveWorld(n); go(ownRun()); },
    }, { cls: "pick", again, keep: again ? $("sb").scrollTop : 0, foot: `<button class="btn go" data-do="go">${t("startRun")}</button>` });
    if (el) (dlg.querySelector(`[data-${el[0]}="${el[1]}"]:not(:disabled)`) || dlg.querySelector("[data-do=go]")).focus({ preventScroll: true });
  };
  show(false);
}
// What a daily run or a friend's code starts with.
function setLamps(start) { const q = R.readStart(start), row = (p, name, d) => `<div class="item">${p}<div style="grid-column:2/4"><b>${name}</b><span>${d}</span></div></div>`; return `<p><b>${t("fairLamps")}</b></p><div class="lampset">${row(pic("glass", ENGINE_PIC[q.engine]), t("eng_" + q.engine), t("eng_" + q.engine + "_d"))}${q.part ? row(pic("permit", q.part), t(q.part), t(q.part + "_d")) : ""}</div>${q.level ? `<p><b>${t("timetable")}${C()}${t("lv", q.level)}.</b> ${Array.from({ length: q.level }, (_, i) => t(`lv${i + 1}_d`)).join(" ")}</p>` : ""}`; }
function startDaily() { const day = dayNumber(), done = !!dailyNow(); if (run && !run.done && run.mode === "daily" && run.day === day) return enter(); const seed = R.dailySeed(dayText(day)); startWith({ mode: "daily", day, seed, start: R.dailyStart(seed), practice: done }); }
function enter() { change(enterNow, { need: [placeSrc(run.s.area)] }); }
function enterNow() {
  closeSheet(); snd.start(); B.dataset.screen = "game"; $("title").hidden = true; $("game").hidden = false; view.reset(); view.gold = !tut && world().powers.length === R.POWERS.length; view.on = true; clearSel(); ui.busy = false; ui.deal = true; ui.lesson = null; ui.tip = ""; ui.cur = 14; meetArea(); if (tut) tut.focused = -1;
  place(); paint(); snd.music(true); if (run.s.phase !== "play") { view.show(shown(run.s), run.s.area, null); after(); } else if (!quick() && !tut && insp() && !run.s.shot && !run.s.placed) bossCard(insp()); else if (ui.kbd) focusHand();
}
// mark: where the run stood when there was nothing to take back. Undo starts from there, so that it stays quick on a long ride.
let mark = null;
function act(m) { const n = R.act(run.s, m); if (!n) return false; run.s = n; run.moves.push(m); if (!n.turn.length) mark = { run, base: run.base, n: run.moves.length, s: n }; saveRun(); return true; }

/* ---------- Drawing the play screen ---------- */
const perched = () => !tut && !!run && !!insp() && tall() && !wideRoom();   // the boss stands above the board
let stageKey = ""; const stageAt = r => [r.left, r.top, r.width, r.height, innerWidth, innerHeight, perched()].join(), stageMoved = () => stageKey !== stageAt($("stage").getBoundingClientRect());
function place() {
  const r = $("stage").getBoundingClientRect(); if (!r.width) return; stageKey = stageAt(r); view.sink = perched(); view.resize({ x: r.left, y: r.top, w: r.width, h: r.height });
  const b = $("board").style; b.left = view.bx - r.left + "px"; b.top = view.by - r.top + "px"; b.width = b.height = view.bw + "px"; requestAnimationFrame(guardHand);
}
const orderText = n => run.s.special ? t("orderOf", Math.min(R.ordersIn(run.s), run.s.step + 1 + (n > run.s.order + 1 ? 1 : 0)), R.ordersIn(run.s)) : run.s.endless ? t("orderNo", n) : t("orderOf", n, R.ORDERS);
const nextBoss = s => R.isBoss(s.order + 1) && s.order % 3 !== 2 ? s.boss : null, insp = () => R.bossOf(run.s);
// While the Director's last shot is still playing out, he is the one on stage, although the Mainspring's fight is already saved.
const staged = () => ui.busy && ui.was || run.s;
const shown = s => ({ ...s, hideColours: R.isDark(s) });
function paint() {
  if (!tut) { warm(run.s.boss); if (insp() || run.s.order % 3) voices.warm(insp() || run.s.boss); picture(shopPic); T.trainPics.forEach(picture); if (run.s.order % 3 === 2) { picture(mapPic); picture(lostPic); } }   // what is coming next
  B.classList.toggle("arena", !tut && !!insp() && wideRoom()); B.classList.toggle("ringside", !tut && !!insp() && !tall()); const vista = !tut && !insp() && innerWidth > innerHeight; B.classList.toggle("vista", vista); const s = run.s, tg = R.targetOf(s), shots = R.shotsAllowed(s), boss = tut ? null : insp(), duel = boss && !tall(), pts = seenScore(s), hp = Math.max(0, tg - pts), roomy = wideRoom() && innerWidth >= 900, named = roomy || s.permits.length <= 2, told = roomy && !boss && !set.big && s.permits.length <= (innerHeight >= 860 ? 5 : 3);   // named: permits show their names; told: and what they do
  lastShot(!tut && !ui.busy && s.phase === "play" && shots > 1 && shots - s.shot === 1);
  if (tut) B.dataset.tut = tut.practice ? "free" : tut.i < 1 ? "a" : tut.i < 2 ? "b" : "c"; else delete B.dataset.tut;   // shows each part of the screen when it is explained
  const purse = `<div class="purse box" role="img" title="${t("coins")}" aria-label="${t("coins")}: ${s.coins}">${coin}${s.coins}</div>`;
  const kind = run.mode === "daily" ? t(run.practice ? "practice" : "daily") : s.special ? innerWidth < 375 ? "" : t("sp_" + s.special) : s.endless ? t("endless") : s.easy ? t("relaxed") : s.level ? t("lv", s.level) : "";   // what sort of run this is
  const menuBtn = `<button class="ic plate" data-a="menu" title="${t("menu")}" aria-label="${t("menu")}">${svg("menu")}</button>`, bill = `<button class="plate bill ${duel ? "duel" : ""}" data-a="log" title="${t("logOpen")}" aria-label="${t(boss ? "health" : "target")}${C()}${num(tg)}. ${num(hp)} ${t("leftOver")}. ${t("logOpen")}"><div class="in"><div class="line"><div class="where"><b>${t(tut ? "tutorial" : boss ? boss + "_n" : s.area)}</b>${duel || tut || !kind ? "" : `<small>${kind}</small>`}${duel ? "" : `<span>${tut ? tut.practice ? t("practice") : `${tut.i + 1} / ${STEPS.length}` : s.bonus ? t("bonusFight") : innerWidth < 340 && s.special ? `${s.step + 1} / ${R.ordersIn(s)}` : innerWidth < 375 ? orderText(s.order + 1).replace(" sur ", "/") : orderText(s.order + 1)}${[s.way && t(s.way.id), kind].filter(Boolean).map(q => `<em> · ${q}</em>`).join("")}</span>`}</div><div class="score" title="${t(boss ? "health" : "target")}${C()}${num(tg)}"><b id="sc">${num(hp)}</b><span>${t("leftOver")}</span></div></div><div class="bar ${boss ? "hp" : ""}"><i id="bar" style="width:${100 * hp / tg}%"></i></div></div></button>`;
  // Small screens: the boss gets the middle of the header, or the open part of the side panel, with coins and permits beside it.
  if (duel) $("hud").innerHTML = `<div class="ring">${menuBtn}${bill}<button id="fslot" data-a="about" data-id="${boss}" data-k="bad" aria-label="${t(boss + "_n")}. ${t(boss + "_d")}"></button><div class="side">${purse}${s.permits.length ? `<button class="all" data-a="permits" aria-label="${t("permits")}: ${s.permits.map(p => t(p)).join(", ")}"><span>${t("permits")}</span><i>${s.permits.map(permit).join("")}</i></button>` : ""}</div></div>`;
  else $("hud").innerHTML = `<div class="top">${menuBtn}${bill}${tut ? `<button class="btn skipt" data-a="skiptut">${t("tutSkip")}</button>` : purse}</div>
    ${vista ? land(s, roomy) : s.permits.length ? `<div class="chips ${told ? "told" : ""}">${!named ? `<button class="all" data-a="permits">${t("permits")}</button>` : ""}${s.permits.map(p => `<button data-a="about" data-id="${p}" data-k="permit" title="${t(p)}. ${t(p + "_d")}" aria-label="${t(p)}. ${t(p + "_d")}">${permit(p)}${named ? `<span><b>${t(p)}</b>${told ? `<small>${ruleOf(p)}</small>` : ""}</span>` : ""}</button>`).join("")}</div>` : ""}`;
  $("hand").classList.toggle("grand", wideHand()); $("hand").classList.toggle("deal", !!ui.deal && !set.still && !quick()); ui.deal = false; $("hand").setAttribute("aria-label", t("hand")); $("board").setAttribute("aria-label", t("board"));
  // A Cross-dock in the hand is a pair: one card marked 2, until one half is on the board. spare: the second half, which the 2 on the first stands for.
  const mates = R.waitAll(s), pair = g => R.base(g) === "cross" && !mates.some(k => s.hand[k] === g), spare = (g, i) => pair(g) && s.hand.indexOf(g) !== i;
  $("hand").innerHTML = s.hand.map((g, i) => `<button class="card ${R.isAction(g) ? "deed" : ""} ${mates.includes(i) ? "mate" : ""} ${spare(g, i) ? "spare" : ""}" data-i="${i}" aria-label="${t(g)}. ${pair(g) ? t("pairOf") + ". " : ""}${t(g + "_d")}">${pair(g) ? '<em class="two" aria-hidden="true">2</em>' : ""}${wideHand() ? whole(g, "big") : pic(R.isAction(g) || g === "any" ? "glass" : "tile", g)}</button>`).join("") + (tut ? "" : s.held.map(g => `<div class="card held" role="img" aria-label="${t("heldCard", t(g))}">${pic("glass", g)}${pic("mark", (s.plan?.as || s.plan?.id) === "swipes" ? "feather" : "claw", 'class="grip"')}</div>`).join("") + (s.plan?.burnt || []).slice(0, Math.max(0, 5 - s.hand.length - s.held.length)).map(g => `<div class="card held" role="img" aria-label="${t("burntCard", t(g))}">${pic("glass", g)}${pic("mark", "burn", 'class="grip"')}</div>`).join(""));
  $("lamps").setAttribute("aria-label", t("lampParts")); const own = tut ? [] : s.powers, rest = own.filter(p => !ACTIVE.includes(p)), pack = own.length > 2 && rest.length > 1 ? rest : [];   // parts that work by themselves share one button when there are many
  $("lamps").innerHTML = own.filter(p => !pack.includes(p)).map(p => { const on = p === "key" ? ui.aim : p === "twin" && s.twin, used = s.spent.includes(p) && !on; return `<button class="tool lamp ${ACTIVE.includes(p) ? "act" : ""} ${on ? "on" : ""} ${used ? "used" : ""}" data-a="lamp" data-id="${p}" title="${t(p)}. ${t(p + "_d")}" aria-label="${t(p)}. ${t(used ? "lampUsed" : p + "_d")}">${pic("permit", p)}<span>${t(p + "_s")}</span></button>`; }).join("") + (pack.length ? `<button class="tool lamp pack" data-a="parts" title="${t("lampParts")}: ${partsOn()}" aria-label="${t("lampParts")}: ${partsOn()}. ${pack.map(p => t(p)).join(", ")}">${pack.map(p => pic("permit", p)).join("")}</button>` : "");
  $("lift").textContent = t("liftIt"); const tool = (k, n, name) => `<button class="tool ${k}" data-a="${k}" title="${name || t(k)}" aria-label="${name || t(k)}${n === "" ? "" : ": " + n}">${svg(k)}<span>${t(k)}</span>${n === "" ? "" : `<i>${n}</i>`}</button>`;
  $("acts").innerHTML = `${tool("undo", "")}${tool("swap", s.swaps)}<button class="btn go fire" data-a="fire" aria-label="${t("fire")}. ${t("shots")}: ${shots - s.shot}">${t("fire")}<span class="pips">${Array.from({ length: shots }, (_, i) => `<i class="${i >= s.shot ? "on" : ""}"></i>`).join("")}</span><small id="odds"></small></button>${tut ? "" : R.spOf(s).wheel ? `<button class="tool hush" disabled aria-hidden="true"></button>` : tool("deck", s.deck.length, t("yourDeck"))}`;
  paintPics($("hud")); mug(); paintPics($("hand")); paintPics($("lamps")); if (stageMoved()) place(); refresh(); fit($("hud")); fit($("acts")); fit($("lamps")); point(); foeSync(); if (!ui.busy) band();
}
// Sideways, an ordinary order shows where the train is, who comes next and the permits in words, in the open part of the panel.
function land(s, roomy) {
  const b = s.boss, src = placeSrc(s.area), at = Math.floor(s.order / 3) * 3 + 3, one = p => `${permit(p)}<span><b>${t(p)}</b>${roomy && !set.big && s.permits.length <= (innerHeight >= 860 ? 5 : 3) ? `<small>${ruleOf(p)}</small>` : ""}</span>`;
  return `<div class="land ${s.permits.length ? s.permits.length > 3 ? "many" : "" : "alone"}"><div class="spot" data-area="${s.area}" ${picture(src) ? `style="background-image:url('${src}')"` : ""}><p><b>${t(s.area)}</b><span>${t(s.area + "_k")}</span></p>${s.special ? `<div class="ruleof"><b>${t("sp_" + s.special)}</b><span>${t("sp_" + s.special + "_d")}</span></div>` : ""}<button ${s.special ? "hidden" : ""} data-a="about" data-id="${b}" data-k="bad" aria-label="${t("nextBoss")}${C()}${t("bossAt", t(b + "_n"), at)}"><canvas width="240" height="180" data-mug="${b}"></canvas><span><small>${t("nextBoss")}</small><b>${t(b + "_n")}</b></span></button></div>${s.permits.length ? `<button class="words" data-a="permits" aria-label="${t("permits")}: ${s.permits.map(p => t(p)).join(", ")}">${s.permits.map(p => `<span class="one">${one(p)}</span>`).join("")}</button>` : ""}</div>`;
}
const mug = () => { const c = $("hud").querySelector("[data-mug]"); if (c) paintBoss(c, c.dataset.mug, 0.9, look({ mood: "idle", still: true })); };
function refresh() { // the light parts: selection, buttons, path of the beam
  const s = run.s, off = ui.busy || s.phase !== "play", Q = step(); lesson();
  document.querySelectorAll("#hand .card").forEach((c, i) => { c.classList.toggle("sel", i === ui.sel); c.setAttribute("aria-pressed", i === ui.sel); c.classList.toggle("glow", !off && ((ui.lesson?.step === 1 && ui.lesson.card === i) || (Q?.want === "pick" && Q.card === i))); });
  const q = k => $("acts").querySelector(k); q(".undo").disabled = off || !!Q; q(".undo").classList.toggle("none", !off && !R.canUndo(s)); q(".swap").disabled = off || !!Q || !canSwap(s); q(".fire").disabled = off || (!!Q && Q.want !== "fire"); B.classList.toggle("waits", !off && Q?.want === "next"); q(".fire").classList.toggle("glow", !off && (ui.lesson?.step === 4 || Q?.want === "fire"));
  sides(off); const sim = off ? null : R.simulate(s); odds(); if (off) return point(); view.show(shown(s), s.area, sim); nameSquares(); view.free = freeFor(s); view.hint = ui.lesson?.cell !== undefined ? { i: ui.lesson.cell, ok: ui.lesson.ok } : Q?.cell !== undefined ? { i: Q.cell, ok: false } : null; info(); point();
  if (tut && ui.kbd && !dlg.open && tut.focused !== tut.i) { tut.focused = tut.i; focusHand(); }
}
// The squares the picked card can go on, lit up: [square, whether old glass stands there]. Not in the tutorial, which points at one square.
function freeFor(s) {
  const g = ui.sel >= 0 ? (s.hand[ui.sel] === "any" && ui.any) || s.hand[ui.sel] : null, deed = R.isAction(g); if (!g || tut || g === "any" || (deed && !R.ACTIONS[g].on)) return null;
  return s.board.cells.flatMap((c, i) => (deed ? R.canAct(s, g, i) : R.canPlace(s, i, g)) ? [[i, deed || !!c]] : []);
}
// The shots left, in words. What a shot will score is never shown before it is fired: Mark tried that in 1.4 and it took the surprise away.
function odds() {
  const s = run.s, e = $("odds"), left = R.shotsAllowed(s) - s.shot - (ui.busy && s.phase === "play" ? 1 : 0); if (!e) return;
  const more = e.parentNode.clientWidth < 130 && s.boil ? `<em class="boost">+${s.boil}</em>` : boost(s); if (more && !tut && !ui.busy) { e.innerHTML = more; fit(e.parentNode); return; }
  e.textContent = (tut && !tut.practice) || e.parentNode.clientWidth < 82 ? "" : left === 1 && s.phase === "play" ? t("lastOne") : t("shotsLeft", Math.max(0, left));   // the tiniest buttons keep only the dots
}
// The score of a shot in the middle of the board. It starts small, grows as it nears the target and beyond, and shrinks again only to fit its digits.

let sumT = 0; const swing = (e, frames, ms, easing = "cubic-bezier(.2,.8,.3,1)") => { if (!set.still && e?.animate) e.animate(frames, { duration: ms, easing }); }, lean = () => (Math.random() < 0.5 ? -1 : 1) * (2 + Math.random() * 3);
function tally(n, end, note) {
  const e = $("tally"), q = $("board"), w = q.offsetWidth, tg = R.targetOf(run.s), from = e.hidden ? 0 : +e.dataset.now || 0;
  if (e.hidden) { e.innerHTML = "<div><b></b></div><em hidden></em>"; e.hidden = false; e.className = ""; } const b = e.querySelector("b"), em = e.lastChild; e.style.cssText = `left:${q.offsetLeft}px;top:${q.offsetTop}px;width:${w}px;height:${w}px;--far:${Math.round(w * 0.37)}px`; e.dataset.n = n; em.hidden = !note; em.textContent = note || ""; em.className = note && note === t("jackpot") ? "wow" : "";
  const draw = v => {
    const s = num(Math.round(v)), k = v / tg, size = Math.min(w * (0.1 + 0.19 * Math.min(1.45, Math.sqrt(k))), w * 0.95 / [...s].reduce((n, c) => n + (c >= "0" && c <= "9" ? 0.53 : 0.27), 0)), drawn = !!picture(digits), key = c => c >= "0" && c <= "9" ? c : c === "," ? "c" : "s"; e.dataset.now = v; b.dataset.t = s; b.setAttribute("aria-label", s);
    if (!drawn) b.textContent = s; else if (b.children.length === s.length) [...s].forEach((c, i) => { if (b.children[i].dataset.d !== key(c)) b.children[i].dataset.d = key(c); }); else { let p = -1; b.innerHTML = [...s].map((c, i) => `<i data-d="${key(c)}" style="--n:${i};--c:${(c >= "0" && c <= "9" ? ++p : Math.max(0, p)) % 4}"></i>`).join(""); }
    b.classList.toggle("drawn", drawn); b.style.fontSize = size + "px"; const heat = heatOf(v, tg); if (+e.dataset.heat !== heat) e.dataset.heat = heat;
  };
  cancelAnimationFrame(sumT); if (set.still || view.shotFast) draw(n); else { const t0 = performance.now(), len = end ? 60 : 150, go = now => { const f = Math.min(1, Math.max(0, now - t0) / len); draw(from + (n - from) * f); if (f < 1) sumT = requestAnimationFrame(go); }; draw(from); sumT = requestAnimationFrame(go); }
  // Every hit makes the number jump and lean, more so the more it grew. The total drops in from above.
  if (end) { const big = heatOf(n, tg) > 1; swing(b, [{ transform: `scale(${big ? 2.3 : 1.5}) rotate(${lean() * 1.5}deg)`, opacity: 0.2 }, { transform: "scale(.88)", opacity: 1, offset: 0.42 }, { transform: `scale(${big ? 1.09 : 1.04}) rotate(${-lean() / 2}deg)`, offset: 0.68 }, { transform: "none" }], big ? 520 : 380); }
  else if (n !== from) { const grew = Math.min(0.42, 0.07 + 0.16 * Math.log2(Math.max(1, n / Math.max(1, from)))); swing(b, [{ transform: `scale(${1 + grew}) rotate(${lean() * (0.6 + grew * 2)}deg)` }, { transform: `scale(${1 - grew * 0.25})`, offset: 0.55 }, { transform: "none" }], 170 + grew * 420); }
  e.classList.toggle("end", !!end);
}
view.onZoom = (on, high) => { const e = $("tally"); e.classList.toggle("aside", on); if (on) e.dataset.side = high ? "low" : "high"; };   // while the picture closes in on the light, the number waits at the edge
const tallyOff = () => { cancelAnimationFrame(sumT); $("tally").hidden = true; };
// Glass that will be lost to the square it stands on, apart from the last shot, when nothing is left to lose.
const inDanger = s => { if (s.phase !== "play" || ui.busy || R.isLastShot(s)) return ""; const on = i => s.board.cells[i]?.glass && !s.board.cells[i].old; return (s.board.hot || []).some(on) ? t("onHot") : s.board.rock !== undefined && on(s.board.rock) ? t("onRock") : R.sweptBy(s.board.cells, s.plan?.sweep).some(on) ? t("onSweep") : ""; };
// A prism that only coloured light reaches does nothing, so the hint line says why.
const idlePrism = s => { const hit = R.simulate(s).events.filter(e => e.k === "glass" && e.g === "prism"); return hit.length > 0 && hit.every(e => e.c !== "w"); };
function info(html) {
  plate(); if (ui.lift !== null && ui.lift !== undefined && (ui.sel >= 0 || ui.busy || html || !R.canLift(run.s, ui.lift))) ui.lift = null; const up = !tut && Number.isInteger(ui.lift); $("lift").hidden = !up; $("mid").classList.toggle("lifts", up);
  const s = run.s, g = ui.sel >= 0 ? (s.hand[ui.sel] === "any" && ui.any || s.hand[ui.sel]) : null, L = ui.lesson, boss = s.plan;
  if (tut) { const q = step(), txt = q ? t("tut" + (tut.i + 1)) : L ? t("teach" + L.step) : g ? `<b>${t(g)}.</b> ${t(g + "_d")}` : s.shot || s.placed ? t("tutTip2") : t("tutTip1", R.targetOf(s)); $("info").innerHTML = `<div class="coach"><p>${txt}</p>${q?.want === "next" ? `<button class="btn go" data-a="next">${t("tutNext")}</button>` : !q && !L ? `<button class="btn" data-a="showme">${t("tutHelp")}</button>` : ""}</div>`; }
  $("mid").classList.toggle("reads", !tut && !!g && !html && !ui.aim);
  if (!tut) $("info").innerHTML = `<div>${html || (L ? t("teach" + L.step) : ui.aim ? t("keyAsk") : (!g || g === "prism") && s.phase === "play" && !ui.busy && idlePrism(s) ? `<b>${t("prism")}.</b> ${t("prismOff")}` : g ? (plateOn() ? `<b>${t(g)}.</b> ${R.isAction(g) ? useIt(g) : t(freeFor(s)?.some(q => q[1]) ? "pickLit" : "placeIt")}` : `<button class="more" data-a="bigcard" aria-label="${t(g)}. ${t(g + "_d")} ${t("bigCard")}"><span><b>${t(g)}.</b> ${desc(g)}${R.isAction(g) ? " " + useIt(g) : ""}</span><i aria-hidden="true">i</i></button>`) : inDanger(s) || ui.tip || (boss ? moveLine(s) : "") || (s.hand.some(R.isAction) && !record("told").deed && s.order ? t("actionNew") : R.lazy(s) && s.shot ? t("lazyShot") : allSet(s) ? t("hintFull") : R.waiting(s) >= 0 ? t("crossNew") : !s.hand.length ? "" : s.special && !s.shot ? `<b>${t("sp_" + s.special)}.</b> ${t("sp_" + s.special + "_d")}` : (s.order === 0 && s.shot === 1) || (s.order === 1 && !s.shot && s.swaps && !myStats().runs) ? t(s.order ? "swapNew" : "teach5") : t("hintPick")))}</div>`;
  paintPics($("info")); const b = $("info"), d = b.firstChild; let f = parseFloat(getComputedStyle(b).fontSize); const full = f, snug = () => { for (let n = 0; n < 10 && d.offsetHeight > b.clientHeight; n++) { f *= 0.95; d.style.fontSize = f + "px"; } }; snug();
  if (g && f < 11.5 && !R.isAction(g)) { const e = d.querySelector(".more>span"); if (e) { e.innerHTML = `<b>${t(g)}.</b> ${briefHtml(g)}`; f = full; d.style.fontSize = ""; snug(); } }   // rather a few words that can be read than a small full text; the big card has all of it
}
// "Show me" in the practice order: pick this, put it there, turn it, fire.
function lesson() {
  const s = run.s, p = ui.plan; ui.lesson = null; if (!tut || !tut.practice || !p || s.phase !== "play" || ui.busy) return;
  const c = s.board.cells[p.cell];
  if (p.fire) ui.lesson = { step: 4 };
  else if (c?.glass === p.glass) ui.lesson = c.rot === p.rot ? { step: 4, cell: p.cell, ok: true } : { step: 3, cell: p.cell, ok: false };
  else if ((c && !R.canPlace(s, p.cell, p.glass)) || !s.hand.includes(p.glass) || allSet(s)) ui.lesson = { step: 4 };
  else if (ui.sel >= 0 && s.hand[ui.sel] === p.glass) ui.lesson = { step: 2, cell: p.cell, ok: false };
  else ui.lesson = { step: 1, card: s.hand.indexOf(p.glass) };
}
function showMe() {
  const s = run.s, b = bestStep({ ...s, hand: s.hand.slice() }), m = b?.move?.[0]; clearSel();
  if (m?.[0] === "p") ui.plan = { glass: s.hand[m[1]], cell: m[2], rot: b.move.length - 1 };
  else if (m?.[0] === "t") { const c = s.board.cells[m[1]]; ui.plan = { glass: c.glass, cell: m[1], rot: (c.rot + b.move.length) % R.GLASS[c.glass].rot }; }
  else ui.plan = { fire: 1 };
  snd.play("tap"); refresh();
}

/* ---------- Tutorial ---------- */
// While it runs, `run` is a stand-in that is never saved. The player's own run waits in tut.kept.
function tutorial(then) {  tut = { i: 0, kept: run, then, practice: false, focused: -1 }; run = { mode: "tut", seed: PRACTICE, moves: [], base: startState(), done: false }; run.s = run.base; ui.plan = null; enter(); }
const step = () => tut && !tut.practice ? STEPS[tut.i] : null;
const allow = (want, what) => { const q = step(); if (!q || (q.want === want && (what === undefined || what === (q.card ?? q.cell)))) return true; snd.play("no"); const e = $("point"); e.classList.remove("nudge"); void e.offsetWidth; e.classList.add("nudge"); return false; };
const advance = () => { if (step()) tut.i++; };
function practice() { tut.practice = true; ui.plan = null; const base = { ...R.newRun(PRACTICE), goal: 90 }; run = { mode: "tut", seed: PRACTICE, moves: [], base, s: base, done: false }; enter(); }   // its own target: three plain shots make 60, and must not be enough
function leaveTutorial() { if (tut) { run = tut.kept; tut = null; } B.classList.remove("waits"); delete B.dataset.tut; $("point").hidden = true; }
function endTutorial(ride) {
  const then = tut.then; $("skip").hidden = true; tallyOff(); set.learned = true; saveSet(); view.reset(); ui.busy = false; clearTimeout(ui.after); ui.after = null; leaveTutorial(); if (!then) return title(); titleNow(); if (then !== "free") return startWith(then);
  if (typeof ride !== "string") return startFree(); takeRide(ride); if (started()) ask(t("replaceRun"), t("start"), () => begin(ownRun())); else begin(ownRun());
}
function tutorialAfter() {
  if (tut.practice && run.s.phase === "lost") return sheet(t("tutAgain"), `<p>${t("tutAgain1")}</p><button class="btn go" data-do="go">${t("tutRetry")}</button>`, { do: practice }, { locked: true });
  const free = tut.then === "free";
  sheet(t("tutDone"), `<p>${t("tutDone1")}</p>${free ? `<h3>${t("pickRide")}</h3>${rides(true)}` : `<button class="btn go" data-do="go">${t(tut.then ? "tutStart" : "home")}</button>`}<button class="btn" data-do="practice">${t("tutPractice")}</button>`, { ride: endTutorial, do: k => k === "practice" ? practice() : endTutorial() }, { locked: true });
}
// While the tutorial waits for Next, Fire is grey. A tap on it gives Next a nudge, to show where to go.
$("acts").addEventListener("click", () => { if (!B.classList.contains("waits")) return; const b = $("info").querySelector("[data-a=next]"); if (!b) return; snd.start(); snd.play("no"); b.classList.remove("nudge"); void b.offsetWidth; b.classList.add("nudge"); clearTimeout(ui.nudged); ui.nudged = setTimeout(() => b.classList.remove("nudge"), 700); });
// The arrow that shows what to tap or look at.
function point() {
  const e = $("point"), q = step(), L = ui.lesson, S = view.S; e.hidden = true; if (!tut || ui.busy || dlg.open || run.s.phase !== "play") return;
  let at = q ? q.at ?? (q.want === "fire" ? ".fire" : q.want === "pick" ? `.card[data-i="${q.card}"]` : q.cell) : L ? L.step === 4 ? ".fire" : L.step === 1 ? `.card[data-i="${L.card}"]` : L.cell : null; if (at === null || at === undefined) return;
  let x, y, h; if (typeof at === "string" && at !== "train") { const r = document.querySelector(at).getBoundingClientRect(); x = r.left + r.width / 2; y = r.top; h = r.height; } else { [x, y] = view.cell(at === "train" ? 5 : at); if (at === "train") x = Math.max(24, x - S * 0.85); y -= S * 0.46; h = S * 0.92; }
  const above = typeof at === "number" && at >= R.SIZE && run.s.board.cells[at - R.SIZE]?.crate && !run.s.board.cells[at + R.SIZE]?.crate, under = y < 70 || (!!q && q.card !== undefined) || above;   // never on top of a crate's number
  e.hidden = false; e.classList.toggle("under", under); e.style.left = x + "px"; e.style.top = (under ? y + h : y) + "px";
}

/* ---------- Playing ---------- */
const allSet = s => s.hand.length > 0 && !s.hand.some((_, k) => R.canPick(s, k));   // three pieces placed, and no free half of a Cross-dock waiting
const alone = i => !R.matesOf(run.s.board.cells).has(i);
const letGo = () => { ui.slide = null; press = null; finger = false; unghost(); };   // forgets a drag that another finger or a key has interrupted
// Before an order's last shot the band falls silent and a heart beats, until the light is fired.
function lastShot(on) { snd.hush(on); B.classList.toggle("tense", on); }
function clearSel() { ui.sel = -1; ui.lift = null; ui.any = null; ui.aim = false; view.mark(null); }
// Lamp parts. Three work by themselves, and a tap explains them. The Switch Key and the Twin Headlight are used by hand, once an order.
const ACTIVE = ["key", "twin"];
function lamp(p) {
  if (ui.busy || tut || run.s.phase !== "play") return; letGo(); const s = run.s, was = ui.aim; clearSel(); snd.play("tap"); ui.tip = `<b>${t(p)}.</b> ${t(ACTIVE.includes(p) && s.spent.includes(p) ? (p === "twin" && s.twin ? "twinOn" : "lampUsed") : p + "_d")}`.replace(t(p + "_d"), desc(p));
  if (p === "key" && R.canUse(s, p) && !was) { ui.aim = true; paint(); if (ui.kbd) $("sides").querySelector("button")?.focus(); return; }
  if (p === "twin" && act(["w"])) { snd.play("lamp"); buzz(20); ui.tip = `<b>${t(p)}.</b> ${t("twinOn")}`; }
  paint();
}
function comeFrom(d) { if (ui.busy || !act(["k", d])) return; clearSel(); snd.play("turn"); buzz(20); ui.tip = `<b>${t("key")}.</b> ${t("keyDone")}`; paint(); if (ui.kbd) focusHand(); }
// While the Switch Key is in hand: an arrow on each side the train could come in from.
function sides(off) {
  if (foe.id) $("tag").classList.toggle("hush", !!ui.aim && !off);   // the arrows for the Switch Key need the place where the boss's words hang
  const e = $("sides"), s = run.s; if (off || !ui.aim) { e.innerHTML = ""; return; } const r = $("stage").getBoundingClientRect(), S = view.S;
  e.innerHTML = [0, 1, 2, 3].map(d => { const k = d === s.board.dock.side ? null : R.dockAt(s, d); if (!k) return ""; const [X, Y] = view.cell(R.at(...R.dockCell(k))), x = X - R.DX[d] * S * 0.8 - r.left, y = Math.min(r.height - S * 0.29, Y - R.DY[d] * S * 0.8 - r.top); return `<button class="way" data-a="side" data-id="${d}" aria-label="${t("from" + d)}" title="${t("from" + d)}" style="left:${x}px;top:${y}px;width:${S * (d % 2 ? 0.94 : 0.56)}px;height:${S * (d % 2 ? 0.56 : 0.94)}px"><svg viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(${d * 90 + 90}deg)"><path d="M12 2 21 13h-5v9H8v-9H3z"/></svg></button>`; }).join("");
}
function choose(i, quiet) {
  if (ui.busy || !run.s.hand[i] || !allow("pick", i)) return; snd.start(); advance(); ui.tip = "";
  if (ui.sel === i && !quiet) { if (R.isAction(run.s.hand[i]) && !R.ACTIONS[run.s.hand[i]].on) return playCard(); clearSel(); refresh(); return; }
  if (R.isAction(run.s.hand[i])) { ui.sel = i; ui.any = null; if (ui.aim) { ui.aim = false; paint(); } snd.play("tap"); buzz(8); return refresh(); }
  if (!R.canPick(run.s, i)) { snd.play("no"); toast(t("noPlace", R.placeMax(run.s))); return; }
  ui.sel = i; ui.any = null; if (ui.aim) { ui.aim = false; paint(); } snd.play("tap"); buzz(8); refresh();
  if (run.s.hand[i] === "any" && !quiet) pickAny();
}
function pickAny(then) { if (!ui.kbd) guard = performance.now() + 300; sheet(t("chooseGlass"), `<p class="note">${t("wildNote")}</p><div>${R.wildPool(run.s.open).filter(g => !(g === "mirror" && run.s.plan?.nomirror)).map(g => `<button class="btn" style="justify-content:flex-start;text-align:left;margin-bottom:.4rem" data-any="${g}">${pic("glass", g, 'style="width:2.6rem;height:2.6rem;flex:none"')}<span><b>${t(g)}.</b> <span class="note">${desc(g).replace(/ ?(Multiplier|Multiplicateur|Множитель) \+2\.?|<b class="k mu">[^<]*<\/b>\.?/g, "")}</span></span></button>`).join("")}</div>`, { any: g => { ui.any = g; closeSheet(); refresh(); then ? then() : ui.kbd && toBoard(); } }); }
// An action card happens at once. i: the square it was tapped or dropped on, which only some cards need.
// The card picked, or the one under the mouse, shown large with an example: beside the board, or above it where there is room. Never on the board.
let peek = null, peekT = 0; const clamp = (v, a, b) => Math.max(a, Math.min(b, v)); const plateOn = () => !$("plate").hidden, useIt = g => t({ crate: "onCrate", glass: "onGlass" }[R.ACTIONS[g].on] || "playIt");
const boost = s => { const l = [s.boil && t("boost", s.boil), s.plus && t("extra", s.plus)].filter(Boolean); return l.length && !tut ? `<em class="boost" title="${l.join(". ")}">${l.join(" · ")}</em>` : ""; };   // what cards have added to this shot
const cardText = g => `<h3>${t(g)}</h3><p>${desc(g)}</p>`, demoPic = (g, w = 380, h = 250) => hasDemo(g) ? `<canvas class="demo" width="${w}" height="${h}" data-pic="demo" data-id="${g}"></canvas>` : "";
function plateBox() {
  const top = $("hud").getBoundingClientRect(), low = $("info").getBoundingClientRect().top - 6, slot = $("fslot"), land = $("hud").querySelector(".land"), fr = $("foe").getBoundingClientRect(); let q;
  if (land) q = land.getBoundingClientRect(); else if (slot && innerWidth > innerHeight) { const a = slot.getBoundingClientRect(); q = { left: a.left - 4, top: a.top - 3, width: top.right - 6 - a.left, height: a.height + 8 }; }
  else if (innerWidth > innerHeight) { const y = top.bottom + 8, gap = fr.top - y - 10; q = { left: top.left + 9, top: y, width: top.width - 18, height: gap >= 170 ? gap : low - y + 3 }; }
  else { const down = R.DY[run.s.board.dock.side] > 0, y = top.bottom + 7, end = view.by - view.S * (down ? 0.5 : 0.22) - 4, w = Math.min(innerWidth - 16, 680), h = Math.min(end - y, 250); q = { left: (innerWidth - w) / 2, top: end - h, width: w, height: h }; }
  return q.width >= 240 && q.height >= 92 ? q : null;
}
function plate() {
  const e = $("plate"), s = run?.s, g = !s || tut || ui.busy || s.phase !== "play" || ui.aim || B.dataset.screen !== "game" ? null : ui.sel >= 0 ? (s.hand[ui.sel] === "any" && ui.any) || s.hand[ui.sel] : peek, q = g && plateBox(), had = !e.hidden, flat = innerHeight > innerWidth;
  e.hidden = !q; B.classList.toggle("plated", !!q); if (flat && !foe.id) { const cut = !!q && (R.DY[s.board.dock.side] > 0 || !!s.twin); if (view.short !== cut) { view.short = cut; view.dirty = true; } } if (!q) { e.dataset.key = ""; return; }
  const kind = q.height < 215 ? "strip" : q.width / q.height > 1.12 ? "wide" : "tower", play = ui.sel >= 0 && R.isAction(g) && !R.ACTIONS[g].on, key = [g, kind, play, lang(), Math.round(q.width), Math.round(q.height), set.signs].join(); e.style.cssText = `left:${q.left}px;top:${q.top}px;width:${q.width}px;height:${q.height}px`; if (e.dataset.key === key) return;
  const fresh = !had || e.dataset.id !== g; e.dataset.key = key; e.dataset.id = g; e.className = kind + (R.isAction(g) ? " deed" : ""); e.innerHTML = `${whole(g, "brief")}<div class="say">${cardText(g)}${play ? `<button class="btn go" data-a="playit">${t("playIt2")}</button>` : ""}</div>${demoPic(g)}`; paintPics(e);
  const box = e.querySelector(".say"); let f = parseFloat(getComputedStyle(box).fontSize); for (let n = 0; n < 26 && (box.scrollHeight > box.clientHeight + 1 || box.scrollWidth > box.clientWidth + 1); n++) { if (f < 12 && e.querySelector(".demo")) { e.querySelector(".demo").remove(); f = 17; } box.style.fontSize = (f *= 0.95) + "px"; }
  if (fresh && !set.still && !quick()) e.animate([{ transform: "translateY(8px) scale(.96)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 160, easing: "ease-out" });
}
function bigCard(g) { sheet(t(g), `<div class="bigcard ${R.isAction(g) ? "deed" : ""}">${whole(g, "brief")}<div class="say"><p>${desc(g)}</p>${R.isAction(g) ? `<p class="note">${t("deedNote")}</p>` : ""}</div>${demoPic(g, 570, 375)}</div>`); }
// A card just played flies to what it changes, so it never seems to vanish.
function flyCard(g, from, i) {
  if (set.still || quick() || !from) return; const el = document.createElement("canvas"), r = $("board").getBoundingClientRect(), d = run.s.board.dock, k = R.dockCell(d), [cx, cy] = view.cell(i ?? R.at(...k)), h = $("hand").getBoundingClientRect(), hand = g === "whistle" || g === "relief", to = hand ? [h.left + h.width / 2, h.top + h.height * 0.4] : i !== undefined ? [cx, cy] : [clamp(cx - R.DX[d.side] * view.S * 0.8, 24, innerWidth - 24), clamp(cy - R.DY[d.side] * view.S * 0.8, 24, innerHeight - 24)], big = Math.min(190, r.width * 0.36);
  el.className = "flying"; el.width = 300; el.height = 430; el.style.cssText = `width:${big}px;height:${big * 1.433}px;left:${-big / 2}px;top:${-big * 0.717}px`; full(el.getContext("2d"), g, 4, 2, 292, { name: brief(g), signs: set.signs }); B.append(el);
  const at = (x, y, s, o = 1) => ({ transform: `translate(${x}px,${y}px) scale(${s})`, opacity: o }), mid = [(from[0] + to[0]) / 2, hand ? h.top - big * 0.5 : (from[1] + to[1]) / 2 - 20], a = el.animate([{ ...at(...from, 0.5), easing: "cubic-bezier(.2,.9,.3,1)" }, { ...at(...mid, 1), offset: 0.32 }, { ...at(...mid, 1), offset: 0.68, easing: "ease-in" }, at(...to, 0.18, 0.5)], { duration: 760 }); a.onfinish = a.oncancel = () => el.remove();
}
// Half a Cross-dock that was tapped into place goes there in a quick arc, so it never seems to vanish.
function flyTile(g, i, from) {
  if (set.still || quick() || !from) return; const el = document.createElement("canvas"), S = view.S, [x, y] = view.cell(i), X = from.left + from.width / 2, Y = from.top + from.height / 2; el.className = "flying"; el.width = el.height = 192; el.style.cssText = `width:${S * 1.2}px;height:${S * 1.2}px;left:${-S * 0.6}px;top:${-S * 0.6}px`; D.glass(el.getContext("2d"), g, 96, 96, 160, { signs: set.signs }); B.append(el);
  const a = el.animate([{ transform: `translate(${X}px,${Y}px) scale(.8)` }, { transform: `translate(${(X + x) / 2}px,${(Y + y) / 2 - S * 0.5}px) scale(1.12)`, offset: 0.55 }, { transform: `translate(${x}px,${y}px) scale(1)`, opacity: 0.9 }], { duration: 230, easing: "ease-in-out" }); a.onfinish = a.oncancel = () => el.remove();
}
const gained = { coal: s => ["+" + R.COAL, "#ffd35c"], crane: () => ["+" + R.LOAD, "#fff"], repair: () => ["+" + R.POLISH, "#ffd35c"] };   // the number that pops up where the card lands
function playCard(i) {
  const s = run.s, g = s.hand[ui.sel], on = R.ACTIONS[g].on; if (on && !R.canAct(s, g, i)) { snd.play("no"); buzz(30); toast(t(on === "crate" ? "onCrate" : "onGlass")); return false; }
  const card = $("hand").querySelector(`.card[data-i="${ui.sel}"]`)?.getBoundingClientRect(), from = card && [card.left + card.width / 2, card.top + card.height / 2];
  if (!act(on ? ["a", ui.sel, i] : ["a", ui.sel])) { snd.play("no"); toast(t("cantPlay")); return false; }
  if (!tut) store.set("told", { ...record("told"), deed: 1 }); clearSel(); ui.plan = null; if (g === "whistle") ui.deal = true; ui.tip = `<b>${t(g)}.</b> ${t(g + "_d")}`; snd.play({ whistle: "swap", coal: "place", crane: "thud", repair: "coin", lever: "swap", relief: "place" }[g]); buzz(18); feel("hit", 0.15); peek = null; calmTill = performance.now() + 900; paint(); if (on) view.pop(i, 0.25); flyCard(g, from, on ? i : undefined); if (gained[g]) view.note(on ? i : -1, ...gained[g](), set.still || quick() ? 0 : 0.7); if (ui.kbd) focusHand(); return true;
}
function put(i) {
  const s = run.s, card = s.hand[ui.sel]; if (ui.sel < 0 || !allow("place", i)) return false;
  if (R.isAction(card)) return playCard(i);
  if (card === "any" && !ui.any) { pickAny(() => put(i)); return false; }
  const g = ui.any || card, old = s.board.cells[i], cardAt = $("hand").querySelector(`.card[data-i="${ui.sel}"]`)?.getBoundingClientRect(); if (!R.canPlace(s, i, g)) { snd.play("no"); buzz(30); toast(t(!old ? "shutTight" : old.jam ? "jammed" : "noSquare")); return false; }
  if (!act(card === "any" ? ["p", ui.sel, i, ui.any] : ["p", ui.sel, i])) { snd.play("no"); toast(t("noPlace", R.placeMax(run.s))); return false; }
  if (R.base(g) === "cross" && !ghost) flyTile(g, i, cardAt); advance(); clearSel(); if (old) { view.shatter([i]); snd.play("shatter"); } ui.tip = R.GLASS[R.base(g)].rot > 1 ? `<b>${t(g)}.</b> ${t(run.s.board.cells[i].jam ? "jammed" : "hintTurn")}` : R.base(g) === "cross" ? `<b>${t(g)}.</b> ${t(alone(i) ? "crossNew" : "linked")}` : ""; snd.play("place"); buzz(12); paint(); view.pop(i);
  if (R.base(g) === "cross" && !alone(i)) { view.couple(R.matesOf(run.s.board.cells).get(i), i); snd.play("lamp"); if (!tut && !set.still && !quick()) view.note(i, t("linkedTag"), "#e9c8ff", 0); } return true;
}
function tapCell(i) {
  if (ui.busy || i < 0) return; snd.start(); if (ui.aim) { clearSel(); ui.tip = ""; return paint(); } const s = run.s, c = s.board.cells[i]; if (ui.sel >= 0 && R.isAction(s.hand[ui.sel])) return playCard(i); const lay = ui.sel >= 0 && (!c || R.canPlace(s, i, ui.any || s.hand[ui.sel])); if (step() && !lay && !allow("turn", i)) return; ui.cur = i;
  if (lay) return put(i); if (!c && !R.canPlace(s, i)) { ui.tip = cellName(i, 1); return refresh(); }
  if (c?.glass) { if (ui.sel >= 0) { if (c.jam) { snd.play("no"); return toast(t("jammed")); } clearSel(); } const g = R.nameOf(c); const extra = c.plain ? " " + t("plainNote") : ""; ui.lift = !tut && R.canLift(s, i) ? i : null; if (act(["t", i])) { advance(); snd.play("turn"); buzz(8); ui.tip = `<b>${t(g)}.</b> ${ui.lift === i && extra ? extra.trim() : desc(g) + extra}`; paint(); view.pop(i, 0.1); } else { ui.tip = `<b>${t(g)}.</b> ${c.jam ? t("jammed") : R.base(g) === "cross" && alone(i) ? t("crossLone") : ui.lift === i ? extra.trim() || desc(g) : desc(g) + extra + " " + t("noTurn")}`; refresh(); if (c.jam) snd.play("no"); } return; }
  if (c) { if (ui.sel >= 0) { snd.play("no"); toast(t("noSquare")); } else { ui.tip = cellName(i, 1); refresh(); } return; }
  ui.tip = tellSquare(i) || t("hintPick"); refresh();
}
// What a square will do to glass, in full: when it happens, and what becomes of the piece.
function tellSquare(i) { const b = run.s.board, p = run.s.plan, last = R.isLastShot(run.s); return [p?.sweep?.includes(i) && (last ? "tellHandLast" : "tellHand"), p?.sweep && !last && !p.sweep.includes(i) && R.sweptBy(b.cells, p.sweep).includes(i) && "tellSweepMate", p?.saws?.includes(i) && "cellSaw", b.rock === i && "tellFall", b.hot?.includes(i) && "tellHot", b.points?.includes(i) && "tellPoint", b.tide && i >= R.SIZE * (R.SIZE - 1) && "tellTide", b.turn && "tellTurn"].filter(Boolean).map(k => t(k)).join(" "); }
// The area's own danger, told below a boss's trick, because his moves and the board's are two different things.
const areaDanger = s => { const b = s?.board; return !!b && !s.bonus && (!!(b.points || b.hot || b.tide || b.turn) || (s.area === "quarry" && !R.isBoss(s.order)) || (s.area === "pass" && !R.isBoss(s.order)) || b.cells.some(c => c?.mouth || c?.log !== undefined)); };
const areaBox = () => mine() && areaDanger(run.s) ? `<div class="item areabox"><span class="view mini" data-area="${run.s.area}" ${picture(placeSrc(run.s.area)) ? `style="background-image:url('${placeSrc(run.s.area)}')"` : ""}></span><div style="grid-column:2/4"><b>${t("inArea")}</b><span>${t(run.s.area + "_d")}</span></div></div>` : "";
// Takes an old piece off the board.
function liftOff() { const i = ui.lift; if (ui.busy || !Number.isInteger(i)) return; const c = run.s.board.cells[i], j = R.matesOf(run.s.board.cells).get(i); if (!act(["l", i])) return snd.play("no"); clearSel(); ui.tip = `<b>${t(R.nameOf(c))}.</b> ${t(j === undefined ? "lifted" : "liftPair")}`; snd.play("swap"); buzz(14); paint(); if (ui.kbd) toBoard(); }
// The board is a picture, which a screen reader can't look into. An unseen button over each square says what is on it and does what a tap does.
// Fingers and the mouse pass through them to the board (style.css), and arrow keys have their own cursor, so they are no stops on the way round.
const squares = Array.from({ length: R.SIZE * R.SIZE }, (_, i) => { const b = document.createElement("button"); b.type = "button"; b.tabIndex = -1; b.addEventListener("click", e => { e.stopPropagation(); tapCell(i); if (!ui.busy && run) say(cellName(i)); }); $("board").append(b); return b; });
const nameSquares = () => squares.forEach((b, i) => { const n = cellName(i); if (b.getAttribute("aria-label") !== n) b.setAttribute("aria-label", n); });
function cellName(i, short) {
  const s = run.s, p = s.plan || {}, bd = s.board, c = bd.cells[i], hid = R.isDark(s) && !s.seen.includes(i), row = Math.floor(i / R.SIZE), crate = c?.crate, at = short ? "" : t("cell", row + 1, i % R.SIZE + 1) + ". ";
  const spot = c?.wall ? "" : bd.rock === i ? t("cellFall") : bd.hot?.includes(i) ? t("cellHot") : bd.points?.includes(i) ? t("cellPoint") : R.flooded(s) && i >= R.SIZE * (R.SIZE - 1) ? t("cellTide") : "";
  const what = !c ? spot || t("cellEmpty") : c.log !== undefined ? t("cellLog" + c.log) : c.brick ? t("cellBrick") : c.rock ? t("cellRock") : c.mouth ? t("cellMouth") : c.wall ? t("cellWall") : c.glass ? t(R.nameOf(c)) : hid ? t("cellUnknown") : t("cellCrate", t("c_" + crate), c.v);
  const mark = p.walls?.includes(i) ? "cellShut" : p.locks?.includes(i) ? "cellLock" : c?.jam ? "cellJam" : crate && p.guard?.includes(i) ? "cellGuard" : crate && p.bolt?.includes(i) ? "cellBolt" : crate && (p.bolt || p.wet?.includes(row)) ? "cellHalf" : c?.ice ? "cellIce" : p.saws?.includes(i) && (!c || c.glass) ? "cellSaw" : c?.glass && alone(i) ? "cellLone" : c?.glass && !spot && view.doomed.has(i) ? "cellBreak" : "";
  const hand = p.sweep && !c?.wall ? (p.sweep.includes(i) ? ". " + t("cellHand") : "") + (!R.isLastShot(s) && c?.glass && R.sweptBy(bd.cells, p.sweep).includes(i) ? ". " + t("cellSwept") : "") : "";
  return at + what + (mark ? ". " + t(mark) : spot && c ? ". " + spot : "") + hand;
}
const rebuild = moves => mark && mark.run === run && mark.base === run.base && mark.n <= moves.length ? moves.slice(mark.n).reduce((s, m) => R.act(s, m), mark.s) : moves.reduce((s, m) => R.act(s, m), run.base || R.newRun(run.seed, run.start));
// Undo says what it took back. Held down, it takes back the whole shot. With nothing left, it says why.
function undo(all) {
  const s = run.s; if (ui.busy || step()) return; letGo();
  if (!R.canUndo(s)) { const last = run.moves.at(-1); clearSel(); ui.tip = t(last && (last[0] === "s" || last[0] === "a") ? "undoSeen" : "undoNone"); snd.play("no"); return refresh(); }
  const back = all === true ? s.turn.length : 1; let m; for (let k = 0; k < back; k++) m = run.moves.pop(); ui.plan = null; run.s = rebuild(run.moves); saveRun(); clearSel(); const was = run.s, name = i => t(R.nameOf(was.board.cells[i]));
  const what = m[0] === "p" ? t("didPlace", t(m[3] || was.hand[m[1]])) : m[0] === "t" ? t("didTurn", name(m[1])) : m[0] === "l" ? t("didLift", name(m[1])) : m[0] === "a" ? t("didPlay", t(was.hand[m[1]])) : t(m[0] === "k" ? "key" : "twin");
  ui.tip = back > 1 ? t("undidAll") : `${t("undid", what)}${R.canUndo(run.s) && (record("told").undo || 0) < 6 ? " " + t("undoHold") : ""}`; if (!tut) store.set("told", { ...record("told"), undo: Math.min(9, (record("told").undo || 0) + 1) }); snd.play("tap"); buzz(back > 1 ? [12, 20, 12] : 8); paint();
}
const canSwap = s => s.swaps > 0 && s.pile.length > 0 && s.hand.some((g, k) => g !== "any" && !R.waitAll(s).includes(k));   // "any" pieces stay, so with nothing else in hand a swap would be wasted
function swap() { if (ui.busy || step()) return; letGo(); ui.plan = null; clearSel(); if (!canSwap(run.s) || !act(["s"])) return toast(t("noSwap")); ui.tip = ""; ui.deal = true; snd.play("swap"); buzz(15); paint(); if (ui.kbd) focusHand(); }
function fire() {
  if (ui.busy || run.s.phase !== "play" || !allow("fire")) return; letGo(); snd.start(); ui.plan = null; clearSel(); ui.tip = ""; const pre = run.s, sim = R.simulate(pre), tg = R.targetOf(pre); if (!act(["f"])) return;
  const post = run.s, fell = post.form === 2 && pre.form !== 2; ui.was = fell ? pre : null; if (!tut) { relight(pre, post, sim); const q = myStats(); if (sim.score > (q.shot || 0) && !pre.special) { q.shot = sim.score; q.shotv = R.RULES_VERSION; store.set("stats", q); } if (sim.score && !pre.easy && !pre.special && !run.base) { const day = dayNumber(), was = store.get("shotEntry", null); if (was?.v !== R.RULES_VERSION || was.day !== day || sim.score > was.score) { const e = { v: R.RULES_VERSION, day, score: sim.score, seed: run.seed, start: run.start || "", moves: run.moves.slice(), ...(pre.endless ? {} : { level: pre.level }) }; store.set("shotEntry", e); run.shotSent = sim.score; if (Online.joined) Online.queue(e, "shot"); } } } const lost = (post.phase === "play" && !fell ? [...(pre.board.hot || []), pre.board.rock, ...(pre.plan?.saws || [])] : []).filter(i => pre.board.cells[i]?.glass), burnt = R.burnt(pre, sim), swept = post.phase === "play" && !fell ? R.sweptBy(pre.board.cells.map((c, i) => burnt.includes(i) ? null : c), pre.plan?.sweep) : [], frail = [...new Set([...burnt, ...lost])]; ui.pts = pre.score; ui.busy = true; lastShot(false); ui.lesson = null; run.s = pre; refresh(); run.s = post; view.show(shown(pre), pre.area, null); $("skip").hidden = false; $("skip").innerHTML = ""; $("skip").setAttribute("aria-label", t("skip"));
  let cargo = sim.bonus.reduce((n, b) => n + (b.cargo || 0), 0), chain = 1 + sim.bonus.reduce((n, b) => n + (b.chain || 0), 0), hits = 0, tier = heatOf(sim.score, tg);
  // Below the board: cargo and multiplier, each jumping when it grows. The board has the one big number, their product.
  const times = sim.factor * sim.steam, by = times === 1 ? "" : times === 0.5 ? "½" : times === 0.25 ? "¼" : num(Math.round(times * 100) / 100), box = $("info"); box.innerHTML = `<div class="calc"><span><small>${t("cargo")}</small><b></b></span><i>×</i><span class="mu"><small>${t("chain")}</small><b></b></span></div>`; const [cg, mu] = box.querySelectorAll("b"), sums = box.firstChild; let was = [-1, -1];
  const show = (e, k, v, old) => { if (v === old) return; e.textContent = num(v); if (old >= 0) { const g = Math.min(0.5, 0.16 + 0.12 * Math.log2(Math.max(1, v / Math.max(1, old)))); swing(e.parentNode, [{ transform: `translateY(-${g * 0.5}em) scale(${1 + g}) rotate(${lean() / 2}deg)` }, { transform: "scale(.96)", offset: 0.6 }, { transform: "none" }], 190 + g * 260); } if (k) mu.parentNode.dataset.h = v >= 60 ? 3 : v >= 24 ? 2 : v >= 10 ? 1 : 0; };
  const calc = (end, then) => {
    const m = end ? sim.chain : chain; if (end && by) sums.insertAdjacentHTML("beforeend", `<u>×${by}</u>`); show(cg, 0, cargo, was[0]); show(mu, 1, m, was[1]); was = [cargo, m]; if (end && tut) sums.insertAdjacentHTML("beforeend", `<i>= ${num(sim.score)}</i>`); sums.style.fontSize = ""; const wide = sums.offsetWidth; if (wide > box.clientWidth) sums.style.fontSize = parseFloat(getComputedStyle(sums).fontSize) * box.clientWidth / wide * 0.98 + "px"; if (tut) return then?.(); if (!end) return tally(cargo * chain);
    const wow = tier > 2 && !run.jackpot; if (wow) run.jackpot = 1; const note = wow ? t("jackpot") : sim.idle ? t("lazyNote") : post.last?.held && post.phase === "play" ? t("heldOn") : "", land = () => { if (run?.s !== post || !ui.busy) return; tally(sim.score, true, note); then(); if (sim.score) { view.slam(tier); snd.play("slam", tier); buzz([18, [20, 30, 40], [40, 30, 60], [60, 30, 60, 30, 120]][tier] || 18); } };
    if (set.still || view.shotFast || quick() || !sim.score) return land(); for (const [e, x] of [[cg, 1], [mu, -1]]) swing(e.parentNode, [{ transform: "none" }, { transform: `translateX(${-x * 0.35}em)`, offset: 0.35 }, { transform: `translateX(${x * 0.9}em) scale(1.12)`, offset: 0.75 }, { transform: "none" }], 340, "ease-in-out"); setTimeout(land, 230);   // the two slam together, and the total drops on the board
  };

  ui.lost = lost.some(i => pre.board.hot?.includes(i)) ? "didMelt" : lost.includes(pre.board.rock) ? "didFall" : ""; calc(); snd.play("fire"); buzz(25); view.shotFast = 0;
  view.fire(sim, pre.area, (e, q) => { cargo += (e.v || 0) + (e.pay || 0); chain += e.add || 0; if (e.mul) { chain = Math.min(R.TOP, chain * e.mul); snd.play("times"); buzz([12, 18, 30]); } if (e.k !== "wall") { snd.note(hits++, e.k); snd.heat = chain >= 14 ? 3 : chain >= 8 ? 2 : chain >= 4 ? 1 : 0; if (e.k === "crate") { buzz(12); if (foe.id) feel("hit", 0.35); } } if (q.fast === 1 || q.k === q.hits.length) calc(); }, () => calc(true, () => {
    if (sim.bounced) { $("info").innerHTML = `<div class="calc"><small>${t("bounced")}</small><em>${num(sim.raw)}</em><small>&lt; ${num(pre.plan.skin)}</small></div>`; fit($("info")); feel("laugh", 1.1); snd.play("bounce"); } if (foe.id && sim.score) { feel("hit", 0.7); snd.play("bonk"); } const to = fell ? tg : post.score; if (!foe.id) { showScore(to, tg); }
    if (swept.length) { view.sweep(swept); snd.play("swap"); }
    if (frail.length) { view.shatter(frail); view.broke = lost.some(i => !burnt.includes(i)); snd.play("shatter"); buzz([15, 25, 15]); if (pre.permits.includes("fragile")) for (const c of $("hud").querySelectorAll('canvas[data-id="fragile"], .side .all')) c.classList.add("flash"); }
    say(t("saidShot", num(sim.cargo), num(sim.chain), num(sim.score), num(fell ? pre.score + sim.score : post.score)));
    const left = !frail.length && !swept.length ? pre : { ...pre, board: { ...pre.board, cells: pre.board.cells.map((c, i) => frail.includes(i) || swept.includes(i) ? null : c) } };   // glass that broke does not ride the train
    const slow = post.last?.held && !set.still ? 700 : 0, enjoy = set.still || quick() ? 0 : [0, 150, 450, 1100][tier], land = wait => { ui.land = () => settle(left, post); ui.after = setTimeout(ui.land, wait + (view.shotFast ? 0 : Math.max(slow, enjoy))); };   // time to enjoy the total
    if (foe.id && sim.score) drain(pre.score, to, tg, () => land(to >= tg ? 60 : view.shotFast ? 100 : 350)); else land(view.shotFast ? 250 : tut ? 320 : sim.bounced ? 1300 : 750);
  }), tut ? 0 : slowOf(pre, sim)); if (tut && view.shot) view.shot.rate = 1.7;   // close calls on both sides of the target, so it gives nothing away, and huge shots
}
function showScore(v, tg) { ui.pts = v; const left = Math.max(0, tg - v); $("sc").textContent = num(Math.round(left)); $("bar").style.width = 100 * left / tg + "%"; fit($("hud")); }
// The health bar runs down, and the boss turns angry as it passes half. A shot that goes from above half to nothing stops there for a moment first.
function drain(from, to, tg, done) {
  const half = tg / 2, end = Math.min(to, tg), legs = from < half && to >= tg ? [[from, half, 260], [half, half, 450], [half, end, 420]] : [[from, end, 420]], me = ui.drain = { fast: view.shotFast ? 3 : 1 }; let k = 0, at = 0, last = performance.now(), mad = raging(staged()); $("bar").style.transition = "none";
  const go = now => { if (ui.drain !== me) return; at += Math.max(0, now - last) * me.fast; last = now; while (k < legs.length && at >= legs[k][2]) at -= legs[k++][2];
    if (k < legs.length) { const [a, b, d] = legs[k]; showScore(a + (b - a) * at / d, tg); } else showScore(to, tg);
    if (!mad && raging(staged())) { mad = true; feel("hit", 0.25); band(); } if (k < legs.length) requestAnimationFrame(go); else { ui.drain = null; done(); } };
  requestAnimationFrame(go);
}
view.fx.onBurst = size => { snd.play("boom", Math.min(1, size / 120)); };
function settle(pre, post) {
  ui.after = null; const s = run.s;
  if (s.phase === "won" || s.phase === "champion") {
    const lit = post.moved.out.map(q => q.i).filter(i => pre.board.cells[i]?.crate); B.classList.add("away"); view.show(shown({ ...pre, seen: post.seen }), pre.area, null); if (foe.id) { snd.dip(2); snd.play("ko"); if (R.isBeast(foe.id)) speak(foe.id, "freed", 0.7); foe.mood = "ko"; foeDraw(); const id = foe.id; if (hasFriend(id)) setTimeout(() => { if (foe.id !== id || foe.mood !== "ko" || !view.send) return; foe.mood = "friend"; foe.real = performance.now(); foeDraw(); const e = $("ko"), q = $("foe").getBoundingClientRect(); e.textContent = t("kind"); e.style.cssText = wideRoom() ? `left:${q.left + q.width / 2}px;top:${q.top - q.width * 0.07}px;font-size:${q.width / 9}px` : `top:${q.bottom + Math.min(innerWidth, innerHeight) * 0.11}px`; }, 900); else $("foe").classList.add("ko"); $("ko").style.cssText = ""; $("ko").textContent = t("ko"); $("ko").hidden = false; } else snd.play("win"); const leaves = R.isBoss(pre.order) && !pre.bonus; setTimeout(() => { if (view.send) snd.play(leaves ? "horn" : "hum"); }, leaves ? 1000 : 60);   // the horn only when an area is left for good buzz([30, 60, 30, 60, 60]); $("skip").innerHTML = `<span>${t("skip")}</span>`;
    view.sendOff({ ...pre, seen: post.seen }, lit, 0, () => { B.classList.remove("away"); finishShot(); }, s.phase === "champion");
  } else if (s.phase === "play" && (post.moved?.out.length || (pre.board.rock !== undefined && s.board.cells[pre.board.rock]?.rock))) { const p = s.plan || {}, fell = pre.board.rock !== undefined && s.board.cells[pre.board.rock]?.rock ? [pre.board.rock] : [], cells = s.board.cells.map((c, i) => p.bricks?.includes(i) ? null : c?.ice && p.ice?.includes(i) ? { ...c, ice: 0 } : c); view.ship(shown({ ...s, plan: s.plan ? { id: p.id, dark: p.dark, heads: p.heads, lit: p.lit } : null, board: { ...s.board, cells } }), post.moved?.out || [], [...(post.moved?.in || []), ...fell], ui.was ? breakOut : finishShot); }   // the boss's move waits until the crates are down
  else if (ui.was) breakOut(); else finishShot();
}
// The Director is down: his clock shakes, cracks and lets the Mainspring out. Under three seconds, and any tap ends it.
function breakOut() {
  tallyOff(); $("skip").hidden = true; snd.heat = 0; snd.dip(2); snd.play("ko"); buzz([30, 60, 30]); foe.mood = "ko"; foeDraw(); $("foe").classList.add("ko"); $("ko").style.cssText = ""; $("ko").textContent = t("ko"); $("ko").hidden = false; say(t("director_n") + ": " + t("ko") + " " + t("mainspring_t"));
  play(`<div class="clockwork"><canvas width="600" height="600"></canvas></div>`, 2.5, v => { const c = v.querySelector("canvas"), x = c.getContext("2d"), t0 = performance.now(); let raf = 0, out = false; const go = now => { const k = Math.max(0, Math.min(1, (now - t0 - 700) / 1700)); if (k > 0) { if (!out) { out = true; c.classList.add("on"); $("ko").hidden = true; snd.play("mv_mainspring"); } clockBreaks(x, c.width, set.still ? 0.9 : k, !!set.still); } if (k < 1) raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go); return () => cancelAnimationFrame(raf); },
    () => { ui.was = null; ui.busy = false; ui.pts = null; ui.deal = true; ui.lost = ""; ui.tip = ""; $("ko").hidden = true; $("ko").style.cssText = ""; paint(); bossCard(R.SECOND); });
}
view.onThud = (k, n) => { if (k > 3) return; snd.play("thud", 1 - (k - 1) * 0.2); if (k === 1) buzz(14); };
// Putting new glass on top of old is taught once: when the light has almost no free square left and the best next piece goes on an old one.
function overHelps(s) { const free = [...new Set(R.simulate(s).events.map(e => e.i))].filter(i => !s.board.cells[i] && R.canPlace(s, i)).length, m = free < 2 && bestStep({ ...s, hand: s.hand.slice() })?.move[0]; return m?.[0] === "p" && !!s.board.cells[m[2]]; }
function finishShot() { tallyOff(); $("skip").hidden = true; ui.busy = false; ui.deal = true; ui.pts = null; snd.heat = 0; if (run.s.phase === "play") advance();
  const fought = foe.id && run.s.phase === "play" && !tut, turned = fought && raging(run.s) && run.s.score - (run.s.last?.score || 0) < R.targetOf(run.s) / 2; if (fought) ui.tip = moveLine(run.s, turned);
  // Say what stays and what goes, the first few times.
  const s2 = run.s, kept = s2.phase === "play" ? s2.board.cells.flatMap((c, i) => c?.glass ? [i] : []) : [], frail = s2.permits.includes("fragile"), brokeBy = view.broke && s2.area + "_d", sent = s2.moved?.out.length && (record("told").ships || 0) < 2, word = sent ? "ships" : frail ? "broke" : brokeBy || "ships", told = record("told")[word] || 0, over = !tut && !fought && s2.phase === "play" && !record("told").over && overHelps(s2);
  if (!tut && !fought && !over && s2.phase === "play" && (sent || kept.length || view.broke) && told < 3) { ui.tip = `<b>${t(word)}</b>`; store.set("told", { ...record("told"), [word]: told + 1 }); }
  if (ui.lost && s2.phase === "play" && !fought) ui.tip = `<b>${t(ui.lost)}</b>`; ui.lost = "";
  if (!tut && !fought && !over && s2.phase === "play" && s2.shot === 2 && s2.last?.score && !record("told").log) { ui.tip = `<b>${t("logTip")}</b>`; store.set("told", { ...record("told"), log: 1 }); }
  if (over) { ui.tip = `<b>${t("overNew")}</b>`; store.set("told", { ...record("told"), over: 1 }); }
  if (["won", "champion"].includes(run.s.phase)) view.blank = true;   // the train took everything with it
  paint(); if (kept.length) view.keepGlow(kept); if (fought) strike(turned); if (run.s.phase !== "play") after(); else if (ui.kbd) focusHand(); if (run.s.usedOvertime === run.s.order + 1 && run.s.extra && run.s.shot === R.shotsAllowed(run.s) - 1) toast(t("overtime") + "!"); praise(); }
// Medals won by the last shot or run, once everything else has been shown.
// A page has its heading to itself first: whether the run was won or lost matters more than a medal.
function praise() { const m = ui.won; ui.won = null; if (!m?.length) return; if ((dlg.open || flip) && !quick()) setTimeout(() => { if (dlg.open) cheer(m); else ui.won = [...m, ...(ui.won || [])]; }, 2400);   // gone already: it waits for the next page
  else cheer(m); }
function cheer(m) { toast(t("medalNew", t("md_" + m[0]) + (m.length > 1 ? ` (+${m.length - 1})` : ""))); snd.play("medal"); buzz([20, 30, 60]); }
function award(w, e) { const m = medalsFor(w, e).sort((a, b) => (b === "final") - (a === "final")); if (!m.length) return; w.medals.push(...m); (run.medals ||= []).push(...m); ui.won = [...(ui.won || []), ...m]; }
// The album remembers everyone who was met.
function meet(id) { const w = world(); if (!w.seen.includes(id)) { w.seen.push(id); saveWorld(w); } }
function skip() { if (scene) return scene.end(); if (ui.drain) { ui.drain.fast = 4; view.shotFast = 1; return; } if (ui.after) { clearTimeout(ui.after); ui.land(); return; } view.shotFast = 1; view.skip(); }
function after() { point(); if (tut) return tutorialAfter(); const p = run.s.phase; if (run.freed || run.gain) return freed(); if (p === "missed" || (p === "won" && run.s.bonus)) return rayOver(p === "won"); if (p === "won" && R.spOf(run.s).poor) { act(["o"]); setOff(); } else if (p === "won") { act(["o"]); snd.play("coin"); change(() => shop(true), { need: [shopPic] }); } else change(() => p === "shop" ? shop(false) : p === "map" ? pickWay() : p === "fork" ? forkSheet() : p === "work" ? workSheet() : p === "event" ? eventSheet() : ended(), { need: p === "shop" ? [shopPic] : p === "map" ? [mapPic] : p === "lost" ? [lostPic] : [] }); }

/* ---------- The map and lamp parts ---------- */
// A beaten boss lights up his area for good, and gives up his lamp part. Both are saved at once.
// run.freed and run.gain wait there until the player has seen him turn friendly, so closing the game loses nothing.
function relight(pre, post, sim) {
  if (pre.special) { const w = world(); if (["won", "champion"].includes(post.phase)) { if (R.BOSSES.includes(R.bossOf(pre))) run.freed = R.bossOf(pre); if (post.reward?.part) run.gain = post.reward.part; } award(w, { sim, pre, post }); saveWorld(w); return saveRun(); }   // nothing that lasts, apart from its own medal
  const fell = post.form === 2 && pre.form !== 2;   // the Director is beaten and counted, although his order goes on
  const w = world(), won = fell || ["won", "champion"].includes(post.phase), id = won && R.bossOf(pre); if (id) { w.beat[id] = (w.beat[id] || 0) + 1; if (!w.seen.includes(id)) w.seen.push(id); }
  if (!R.isBoss(pre.order) || pre.bonus || !won) { award(w, { sim, pre, post }); saveWorld(w); return saveRun(); } const p = post.reward?.part, mine = p || (post.reward?.twice && R.AREAS[pre.area].power), fresh = mine && !w.powers.includes(mine);
  if (!fell) run.freed = pre.form === 2 ? "director" : R.bossOf(pre); if (!w.lit.includes(pre.area)) { w.lit.push(pre.area); w.glow = pre.area; } if (p) run.gain = p; if (fresh) { w.powers.push(mine); w.pick ||= mine; (run.got ||= []).push(mine); }   // won for good, even if the train already carried it
  award(w, { sim, pre, post }); saveWorld(w); saveRun();
}
// Colour floods back into the scene, the boss says one line, and a new lamp part is handed over.
function freed() {
  const id = run.freed, p = run.gain, s = run.s, had = s.reward?.twice && R.AREAS[s.area].power, line = id ? t(id + "_w") + (id === "pallet" && p === "ram" ? " " + t("gift", t(p)) : "") : ""; lastShot(false); foeSync(); tune("shop"); setTimeout(() => { if (dlg.open && $("sb").querySelector(".freed")) snd.play(p ? "win" : "flood"); }, p ? 900 : 300); if (id) speak(id, "freed", 0.3); if (p) snd.play("flood"); buzz(p ? [40, 40, 40, 40, 120] : [30, 60, 60]);
  sheet(p ? t("gain") : t("shines", t(s.area)), `<div class="freed ${p ? "" : "alone"}">${id ? `<div class="vs">${face(id, 'data-mood="friend"')}<h3>${t(id + "_n")}</h3><p>${quote(line)}</p></div>` : ""}${p ? `<div class="gain"><div class="shine">${pic("permit", p)}</div><div><h3>${t(p)}</h3><p>${desc(p)}</p><p class="note">${t("gainNew")}${run.got?.includes(p) ? " " + t("gainFirst") : ""}</p></div>${s.special ? "" : `<div class="lampline"><canvas width="640" height="640" data-lampart="${world().powers.join()}" data-pick="${p}"></canvas><span><b>${t("bigLamp")}</b><br>${t("lampCount", world().powers.length, R.POWERS.length)}<br>${partsOn()}</span></div>`}</div>` : had ? `<p><b>${t("gainTwice", t(had), s.reward.twice)}</b>${run.got?.includes(had) ? " " + t("gainFirst") : ""}</p>` : ""}</div><div class="stick"><button class="btn go" data-do="on">${t("tutNext")}</button></div>`, { do: () => { snd.play("tap"); if (s.endless && id === "director") setTimeout(() => toast(t("nextLap")), 600); delete run.gain; delete run.freed; saveRun(); const next = () => { if (world().powers.length === R.POWERS.length && !record("told").lamp && !quick()) return lampWhole(next2); next2(); }, next2 = () => { if (id === "director" && !s.endless && !s.special) { snd.play("win"); return story(ENDING, s.level >= R.LEVELS && !s.easy ? () => ending(run, after) : after); } after(); }; next(); } }, { locked: true });
}

/* ---------- Story and scenes ---------- */
const quick = () => !!window.BFquick;   // the browser tests skip the scenes they are not about
// Pictures with one line each, over the whole screen. Next or a tap on the picture goes on; Skip or Back ends it.
function story(list, done) {
  if (quick()) return done(); let i = -1; const many = list.length > 1; lastShot(false); foeSync(); snd.tune(many ? "pass1" : "title"); snd.music(true); list.slice(0, 2).forEach(p => picture(p[0]));
  const end = () => change(() => { closeSheet(); if (B.dataset.screen === "game" && !ui.busy) paint(); else band(); done(); }), show = () => {
    if (++i >= list.length) return end();   // every picture waits for a tap: a player with slow reading or another language lost the captions
    const [src, line, a, b, y = 45] = list[i], e = $("sb").querySelector(".scenepic"); e.innerHTML = ""; const im = new Image(); im.alt = ""; im.style.setProperty("--a", a + "%"); im.style.setProperty("--b", b + "%"); im.style.setProperty("--y", y + "%"); im.onload = () => im.classList.add("on"); im.src = src; e.append(im);
    $("sb").querySelector(".caption").textContent = t(line); if (list[i + 1]) picture(list[i + 1][0]); $("sb").querySelectorAll(".dots i").forEach((d, k) => d.classList.toggle("on", k <= i)); if (many && line === "open2") snd.play("dark"); if (line === "open6") snd.play("hum");
  };
  sheet(t("line"), `<button class="scenepic" data-do="next" tabindex="-1" aria-hidden="true"></button><div class="tale"><div class="dots" aria-hidden="true">${many ? list.map(() => "<i></i>").join("") : ""}</div><p class="caption" aria-live="polite"></p></div>`, { do: k => { snd.play("tap"); k === "skip" ? end() : show(); } }, { cls: "story", locked: true, foot: `<div class="row">${many ? `<button class="btn skip" data-do="skip">${t("skipStory")}</button>` : ""}<button class="btn go" data-do="next">${t("tutNext")}</button></div>` });
  show(); if (ui.kbd) $("sf").querySelector(".go").focus();
}
const opening = done => story(OPENING, done);
// The real ending, with everything it needs from here.
function ending(run, done) { if (quick()) return done(); lastShot(false); foeSync(); snd.tune("pass1"); snd.music(true); const kit = { sheet, snd, face, befriends, warm, still: set.still, medal: pic("medal", "final"), shown: e => { paintPics(e); fit(e); foeSync(); }, close: () => { closeSheet(); if (B.dataset.screen === "game" && !ui.busy) paint(); else band(); } }; finale(kit, world(), myStats(), run, done); }
// The Great Lamp is whole: shown once, when the last part is won, or on the first start of 3.0 for those who had all eight already.
function lampWhole(done) {
  store.set("told", { ...record("told"), lamp: 1 }); const w = world(), top = atTop(w), new_ = medalsFor(w, {}).filter(k => k === "lamp"); if (new_.length) { w.medals.push(...new_); saveWorld(w); } snd.play("flood"); buzz([30, 40, 60]);
  sheet(t("lampWhole"), `<div class="whole8">${lampHtml(w.powers, null, null, false)}<p>${t("lampFull")}</p>${new_.length ? `<div class="item new">${pic("medal", "lamp")}<div style="grid-column:2/4"><b>${t("medalNew", t("md_lamp"))}</b><span>${t("md_lamp_d")}</span></div></div>` : ""}${top && !done ? `<p>${t("endlessNew")}</p>` : ""}</div>`, { do: k => { snd.play("tap"); if (k === "see") return ending(null, () => { title(); }); change(() => { closeSheet(); done?.(); }); } }, { locked: true, foot: `<div class="row">${top && !done ? `<button class="btn" data-do="see">${t("topSee")}</button>` : ""}<button class="btn go" data-do="on">${t("tutNext")}</button></div>` });
  if (set.still || quick()) return; const t0 = performance.now(), c = $("sb").querySelector("[data-lampart]"), go = now => { if (!c.isConnected) return; const k = Math.min(1, (now - t0) / 1800); paintLamps(c.parentNode, { lens: Math.max(0.001, k * 1.0001) }); if (k < 1) requestAnimationFrame(go); }; requestAnimationFrame(go);
}
// A scene covers the game for about two seconds. A tap or key ends it, and so does going back to the title.
let scene = null;
function endScene() { if (!scene) return; const q = scene; scene = null; q.stop?.(); clearTimeout(q.timer); ui.busy = false; $("veil").hidden = true; $("veil").innerHTML = ""; $("skip").hidden = true; B.classList.remove("scene"); return q.done; }
function play(html, sec, run_, done) {
  if (quick()) return done(); endScene(); const v = $("veil"), me = scene = { done }; me.end = () => { if (scene !== me) return; const next = endScene(); place(); paint(); next(); }; ui.busy = true; view.mark(null); B.classList.add("scene"); v.innerHTML = html; v.hidden = false; $("skip").innerHTML = ""; $("skip").hidden = false; $("skip").setAttribute("aria-label", t("tutSkip")); if (sec) me.timer = setTimeout(me.end, sec * 1000); me.stop = run_?.(v, me.end);
}
// Before an order: the area's name and its line, on arriving there. A boss comes in on his own card.
function curtain() {
  const s = run.s, b = insp(), deal = () => { view.blank = false; view.deal(); }; if (tut || s.phase !== "play") return; const boss = () => { deal(); if (b) bossCard(b); else if (ui.kbd) focusHand(); };
  if (s.order % 3 || s.bonus || s.shot || s.placed || quick()) return s.shot || s.placed ? (b ? bossCard(b) : 0) : boss();
  const key = "at_" + s.area, before = record("told")[key]; store.set("told", { ...record("told"), [key]: 1 }); say(t(s.area) + ". " + t(s.area + "_l")); view.blank = !set.still; play(`<div class="arrive"><b>${t(s.area)}</b><p>${t(s.area + "_l")}</p></div>`, before ? 1.5 : 2.5, null, boss);
}
const look2 = (s, o) => ({ lit: world().lit, own: s ? s.powers : [], route: s ? s.route.slice(R.lapOf(s.order) * R.LEGS.length) : [], ways: [], ...o });
function mapSheet(v, o = {}) {
  ui.map = v; const badge = p => pic("permit", p), go = () => { const b = $("sf").querySelector("[data-do=go]"); if (b) { b.disabled = !v.ways.includes(v.at); b.textContent = v.ways.includes(v.at) ? t("goTo", t(v.at)) : t("whereTo"); fit($("sf")); } };
  sheet(o.head || t("line"), mapHtml(v, badge) + `<div id="beside"><div class="places">${placesHtml(v, svg)}</div><div id="tell" class="plate" aria-live="polite">${tellHtml(v, badge)}</div></div>`, { stop: a => { snd.play("tap"); v.at = a; lookAt(a, !set.still); for (const b of $("sb").querySelectorAll("[data-stop]")) b.setAttribute("aria-pressed", b.dataset.stop === a); const tall = $("line").clientHeight; $("tell").innerHTML = tellHtml(v, badge); paintPics($("tell")); go(); if ($("line").clientHeight !== tall) drawMap(v); }, ...o.on }, { cls: "map", locked: o.locked, side: o.side, foot: o.foot });
  picture(mapPic); go(); $("line").addEventListener("scroll", edges, { passive: true }); drawMap(v); lookAt(v.at); requestAnimationFrame(() => brighten(v, o.from));
}
// An area that has just been relit lights up on the map. from: how bright it starts, for an area that was lit before.
function brighten(v, from) {
  const w = world(), a = w.glow || (from !== undefined && run.s.route.at(-1)); if (!a || set.still) { if (w.glow) { w.glow = null; saveWorld(w); } return drawMap(v); } const low = w.glow ? 0 : from, t0 = performance.now(); let last = 0; if (w.glow) { w.glow = null; saveWorld(w); } snd.play("lamp");
  const go = now => { if (ui.map !== v) return; const p = Math.min(1, Math.max(0, (now - t0 - 250) / 1300)); if (p < 1 && now - last < 32) return requestAnimationFrame(go); last = now; drawMap(v, { [a]: low + (1 - low) * p * p * (3 - 2 * p) }); if (p < 1) requestAnimationFrame(go); else drawMap(v); }; requestAnimationFrame(go);
}
const mapHome = () => mapSheet(look2(null, { at: world().lit.length ? R.AREA_IDS.find(a => !world().lit.includes(a)) || "tower" : "warehouse" }));
function pickWay() {
  const s = run.s, ways = R.nextAreas(s); toastOff(); foeSync(); tune("shop"); ways.forEach(warmPlace);
  const first = !s.route.length; mapSheet(look2(s, { ways, at: ways[0] }), { head: t(first ? "startWhere" : "whereTo"), ...(first ? {} : { from: 0.45 }), locked: true, side: purse(s), on: { do: k => { if (k === "home") { snd.play("tap"); return title(); } const to = ui.map.at, from = s.area; if (k === "go" && !ui.rolling && act(["g", to])) { snd.play("hum"); if (set.still || quick() || first) return setOff(); ui.rolling = true; dlg.classList.add("rolling"); lookAt(to, true); travel(from, to, () => { ui.rolling = false; if (dlg.open && dlg.classList.contains("map")) setOff(); }); } } },
    foot: `<div class="row"><button class="tool home" data-do="home" title="${t("home")}" aria-label="${t("home")}">${svg("menu")}<span>${t("menu")}</span></button><button class="btn go" data-do="go"></button></div>` });
}
// Closes the window and shows the next order, or its boss.
function setOff(then) { change(() => { setOffNow(); then?.(); }, { need: [placeSrc(run.s.area)] }); }
function setOffNow() { ui.scrap = null; ui.shelf = "buy"; clearSel(); ui.deal = true; ui.tip = run.s.way && run.s.way.id !== "beast" ? `<b>${t("betOn")}</b>` : ""; meetArea(); closeSheet(); view.reset(); place(); paint(); requestAnimationFrame(() => { place(); refresh(); }); curtain(); }
// Each area's danger is explained once, in the hint line, the first time it is met.
function meetArea() { const s = run.s, w = world(); if (tut || (s.special && !s.step) || s.phase !== "play" || s.bonus || s.shot || s.placed || insp() || (w.met[s.area] && !(/forge|quarry/.test(s.area) && s.order % 3 === 0))) return; w.met[s.area] = 1; saveWorld(w); ui.tip = `<b>${t(s.area)}${C()}</b>${t(s.area + "_d")}`; }
function rayOver(won) { const r = run.s.reward; foeSync(); tune("shop"); if (won) { snd.play("coin"); speak("ray", "freed", 0.3); } sheet(t(won ? "ko" : "missed"), `<div class="vs solo">${face("ray", won ? 'data-mood="ko"' : 'data-mood="laugh"')}${won ? `<p>${quote(t("ray_w"))}</p>` : ""}</div><p style="text-align:center"><b>${won ? payLine(r) : t("missedNext")}</b></p><button class="btn go" data-do="on">${t("next")}</button>`, { do: () => { snd.play("tap"); act(["o"]); setOff(); } }, { locked: true }); }

/* ---------- The fork: a beast, or a quiet stop ---------- */
const placeTop = area => `<div class="view" data-area="${area}" ${picture(placeSrc(area)) ? `style="background-image:url('${placeSrc(area)}')"` : ""}></div>`, homeBtn = () => `<button class="tool home" data-do="home" title="${t("home")}" aria-label="${t("home")}">${svg("menu")}<span>${t("menu")}</span></button>`;
function forkSheet() {
  const s = run.s, q = s.fork, next = { ...s, order: s.order + 1, bonus: 0 }, aim = way => num(R.targetOf({ ...next, way })); toastOff(); foeSync(); tune("shop"); const room = s.permits.length < R.PERMIT_MAX, prize = q[0].prize && room;
  const who = q[0].who, side = (i, id, top, text, extra, go) => `<div class="branch ${id}">${top}<p>${text}</p>${extra}<div class="off"><p class="aim">${t("target")}${C()}<b>${aim(i ? null : q[0])}</b></p><button class="btn go" data-way="${i}">${t(go)}</button></div></div>`;
  warm(who); sheet(t("fork"), `<div class="branches">${side(0, "beast", `<div class="lair">${face(who)}<h3>${t(who + "_n")}</h3></div>`, `<b>${t(who)}${C()}</b>${kw(t(who + "_d")).replace(/ (Under half health|Sous la moitié|Когда здоровья)[^.]*\./, q => `<span class="long">${q}</span>`)}<br><span class="${prize ? "long" : ""}">${t(prize ? "beast_d" : "beast_c", R.WILD_COINS)}</span>`, prize ? `<div class="item">${pic("art", q[0].prize)}<div style="grid-column:2/4"><b><span class="brief">${t("prize")}${C()}</span>${t(q[0].prize)}</b><span class="long">${desc(q[0].prize)}</span><span class="brief">${briefHtml(q[0].prize)}</span></div></div>` : "", "beastGo")}${side(1, q[1].id, `<div class="lair">${placeTop(s.area)}<h3>${pic("permit", q[1].id)}${t(q[1].id)}</h3></div>`, `<span class="long">${t(q[1].id + "_d")}</span><span class="brief">${t(q[1].id + "Short")}</span>`, "", q[1].id + "Go")}</div>`, {
    way: i => { if (!act(["y", +i])) return; snd.play("hum"); buzz(20); if (run.s.phase === "play") setOff(); else after(); }, do: () => { snd.play("tap"); title(); } }, { cls: "forked", locked: true, side: purse(s), foot: `<div class="row">${homeBtn()}<div class="btn plain">${orderText(s.order + 2)}</div></div>` });
}
// all: the whole deck instead, only to look at.
function workSheet(sel = null, all = false) {
  const s = run.s, can = s.deck.filter(g => !R.shiny(g) && !R.isAction(g)); foeSync(); tune("shop"); if (sel && !can.includes(sel)) sel = null;
  sheet(all ? `${t("yourDeck")} (${s.deck.length})` : t("work"), all ? tiles(s.deck) : `<p>${t("workPick")} ${t("shiny_d")}</p>${can.length ? tiles(can, true, "+", sel) : `<p class="note">${t("workNone")}</p>`}<button class="btn" data-do="deck">${t("yourDeck")} (${s.deck.length})</button><div id="desc" class="plate" aria-live="polite">${sel ? `<b>${t(sel + "+")}</b><p>${desc(sel + "+")}${sel === "cross" ? " " + t("scrapPair") : ""}</p>` : `<p>${kw(t("work_d"))}</p>`}</div>`, {
    glass: g => { snd.play("tap"); workSheet(sel === g ? null : g); if (ui.kbd) $("sb").querySelector(`[data-glass="${g}"]`)?.focus(); },
    do: k => { if (k === "home") { snd.play("tap"); return title(); } if (k === "deck" || k === "back") { snd.play("tap"); return workSheet(sel, k === "deck"); } if (sel && act(["u", s.deck.indexOf(sel)])) { snd.play("win"); setOff(() => toast(t(sel + "+"))); } } }, { cls: "work", locked: true, again: !!sel, keep: sel && !all ? $("sb").scrollTop : 0, foot: all ? `<button class="btn go" data-do="back">${t("backWork")}</button>` : `<div class="row">${homeBtn()}<button class="btn go" data-do="go" ${sel ? "" : "disabled"}>${sel ? t("polishThis", t(sel)) : t("polish")}</button></div>` });
}
function eventSheet() {
  const s = run.s, q = s.fork[0], id = q.who, what = q.g || q.p, name = what && t(what); foeSync(); tune("shop");
  sheet(t(id), `${placeTop(s.area)}<div class="meet">${pic("permit", id)}<p>${quote(t(id + "_l"))}</p></div>${what ? `<div class="item">${pic(q.g ? "glass" : "art", what)}<div style="grid-column:2/4"><b>${name}</b><span>${desc(what)}</span></div></div>` : ""}<button class="btn go" data-ans="0">${t(id + "_a", name)}</button><button class="btn" data-ans="1">${t(id + "_b", name)}</button>`, {
    ans: i => { if (!act(["e", +i])) { snd.play("no"); return toast(t("poor")); } snd.play(i === "0" ? "win" : "coin"); setOff(() => { if (i === "0" && what) toast(t(q.g ? "added" : "active", name)); }); }, do: () => { snd.play("tap"); title(); } }, { cls: "forked", locked: true, side: purse(s), foot: `<div class="row">${homeBtn()}<div class="btn plain">${orderText(s.order + 2)}</div></div>` });
}

/* ---------- Shop and deck ---------- */
for (const src of [yardMap, digits, planks, steel]) picture(src); addEventListener("load", () => setTimeout(() => { for (const src of [digitsHot, digitsJewel, ...burstPics]) picture(src); }, 1500));
// Pieces with their names and how many there are. With pick, each one is a button.
function tiles(list, pick, best, on = ui.scrap) {
  const n = {}; list.forEach(g => n[g] = (n[g] || 0) + 1);
  return `<div class="pool">${[...R.GLASS_IDS.flatMap(g => [g, g + "+"]), ...R.ACTION_IDS, "any"].filter(g => n[g]).map(g => `<${pick ? "button" : "div"} ${pick ? `data-glass="${g}" aria-pressed="${on === g}" ${best === "+" && (R.shiny(g) || R.isAction(g)) ? "disabled" : ""}` : ""}>${pic("glass", g)}<span>${t(g)}</span>${R.shiny(g) ? `<small class="star">${counts(g) ? `+${num(R.gainOf(mine(), g))}\u00a0★` : `★ +${polishOf()}`}</small>` : ""}<i>×${n[g]}</i>${g === best ? `<em>${t("scrapBest")}</em>` : ""}</${pick ? "button" : "div"}>`).join("")}</div>`;
}
const payLine = r => { const more = (r.way || 0) + (r.twice || 0), shots = r.shots, all = r.base + shots + (r.saved || 0) + more; return t("earned", all, [t("payOrder", r.base), shots && t("payShots", shots), r.saved && t("payFrom", r.saved, t("savings")), more && t("payBonus", more), r.prize && t("payAlso", t(r.prize))].filter(Boolean).join(", ")); };
const purse = s => `<span class="purse" role="img" aria-label="${t("coins")}: ${s.coins}">${coin}${s.coins}</span>`;
function deckSheet() { const s = run.s; sheet(`${t("yourDeck")} (${s.deck.length})`, `<p>${t("deckHelp")}</p><h3>${t("toDraw")} (${s.pile.length})</h3>${s.pile.length ? tiles(s.pile) : `<p class="note">${t("none")}</p>`}<h3>${t("whole")} (${s.deck.length})</h3>${tiles(s.deck)}`); }
let logAt = 0;
function logSheet(at) { if (!record("told").log) store.set("told", { ...record("told"), log: 1 }); const list = shotsOf(run); logAt = at ?? list.length - 1; sheet(t("shotLog"), logHtml(list, logAt, pic, run.s.shot), { shot: k => { snd.play("tap"); const top = $("sb").scrollTop; logSheet(+k === logAt ? -1 : +k); $("sb").scrollTop = top; } }, { cls: "log" }); }
// Four areas on the way give a part each, and one can ride along. The endless ride can find them all.
const partsOn = () => t("onTrainN", run.s.powers.length, run.s.endless ? R.POWERS.length : Math.max(run.s.powers.length, 4 + (R.readStart(run.start || "")?.part ? 1 : 0)));
function partSheet() { sheet(t("lampParts"), `<div class="lampbox"><h3>${t("onTrain")}</h3><p class="about">${partsOn()}.</p><div class="lit">${lampHtml(run.s.powers, null, null, false)}</div></div>` + run.s.powers.map(p => `<div class="item">${pic("permit", p)}<div style="grid-column:2/4"><b>${t(p)}</b><span>${desc(p)}</span></div></div>`).join("")); }
function permitSheet() { sheet(t("yourPermits"), run.s.permits.map(p => `<div class="item">${pic("art", p)}<div style="grid-column:2/4"><b>${t(p)}</b><span>${ruleOf(p)}</span></div></div>`).join("")); }
// The description never ends under the red bar: the line about reserving goes first, then the next boss's rule, which his own card tells anyway, and at last the letters shrink a little.
function fitDesc() { const e = $("desc"), sb = $("sb"); if (!e || !dlg.classList.contains("shop") || !e.offsetParent) return; e.style.fontSize = ""; const last = sb.querySelector(".row.tabs") || e, cut = () => last.getBoundingClientRect().bottom > sb.getBoundingClientRect().bottom - 1; if (innerWidth > innerHeight || sb.scrollTop > 2 || !cut()) return; e.querySelector(".note")?.remove(); const rule = $("sf").querySelector(".ahead .rule"); if (cut() && rule) rule.hidden = true; let f = parseFloat(getComputedStyle(e).fontSize); for (let k = 0; k < 5 && cut() && f > 14; k++) e.style.fontSize = (f *= 0.96) + "px"; }
function shop(fresh) {
  foeSync(); band(); if (run.s.order % 3 === 2) { picture(mapPic); R.nextAreas(run.s).forEach(warmPlace); } else warm(run.s.boss); dress(); if (fresh) { ui.scrap = null; ui.shelf = "buy"; ui.look = null; }
  const s = run.s, r = s.reward, n = s.order + 1, nx = s.special ? R.act(s, ["n"]) : null, boss = nx ? R.bossOf(nx) : nextBoss(s), wheel = !!R.spOf(s).wheel, again = !fresh && dlg.open && dlg.classList.contains("shop"), shelf = ui.shelf ||= "buy";
  const el = again ? document.activeElement : null, at = el && dlg.contains(el) ? Object.entries(el.dataset)[0] : null;
  const items = s.shop.items; ui.look ??= !record("told").shop ? "new" : String(Math.max(0, items.findIndex(it => !it.sold)));   // the very first shop starts by saying what it is for
  const card = (i, p, name, tag, buy, sold) => `<div class="good ${sold ? "sold" : ""} ${ui.look === String(i) ? "on" : ""} ${i === "cut" ? "cut" : ""}" data-of="${i}"><button data-look="${i}" aria-pressed="${ui.look === String(i)}">${p}<b>${t(name)}</b><small>${items[i]?.kept ? `<strong>${t("heldItem")}</strong>` : tag ? briefHtml(tag) : t("scrap_s", t(s.shop.trade || "mirror"))}</small></button>${buy}${i === "cut" || sold ? "" : `<button class="hold" data-hold="${i}" aria-pressed="${!!items[i].kept}" title="${t(items[i].kept ? "heldItem" : "hold")}" aria-label="${t("hold")}: ${t(name)}">${svg("hold")}</button>`}</div>`;
  const goods = items.map((it, i) => (R.isRare(it.id) ? q => q.replace('class="good ', 'class="good rare ').replace("<b>", `<u>${t("exclusive")}</u><b>`) : q => q)(card(i, pic(it.kind === "permit" ? "art" : it.kind, it.id), it.id, it.id, `<button class="btn cost ${it.cost > s.coins && !it.sold ? "dear" : ""}" data-buy="${i}" ${it.sold ? "disabled" : ""} aria-label="${t("buy")}: ${t(it.id)}, ${it.cost}">${it.sold ? t("sold") : price(it.cost)}</button>`, it.sold)));
  const fee = R.tradeCost(s), no = s.shop.trades || !s.shop.trade ? "removeDone" : s.coins < fee ? "poor" : null, keep = again ? $("sb").scrollTop : 0;
  if (!wheel) goods.push(card("cut", pic("glass", s.shop.trade || "mirror"), "removeOne", null, `<button class="btn cost" data-shelf="deck" ${no ? "disabled" : ""} aria-label="${t("removeOne")}, ${fee}">${price(fee)}</button>`));
  const many = g => s.deck.filter(q => q === g).length, weak = wheel ? "mirror" : R.weakest(s.deck), why = g => t("scrapWhy", t(g), many(g), s.deck.length, t(s.shop.trade || g)) + (R.base(g) === "cross" ? " " + t("scrapPair") : "");
  const told = () => { if (ui.look === "new") return `<b>${t("shop")}</b><p>${t("shopNew")}</p>`; const it = items[ui.look]; return it ? `<b>${t(it.id)}</b><p>${R.isRare(it.id) ? `<strong>${t("exclusive")}.</strong> ` : ""}${desc(it.id)}</p>${it.sold ? "" : `<p class="note">${t(it.kept ? "holdNow" : "holdHelp")}</p>`}` : `<b>${t("removeOne")}</b><p>${no ? t(no) : `${why(weak)} ${s.shop.trade ? desc(s.shop.trade) + " " : ""}${t("scrapOnce")}`}</p>`; };
  ui.lookAt = i => { if (ui.look === i) return; ui.look = i; for (const e of $("sb").querySelectorAll(".good")) { const me = e.dataset.of === i; e.classList.toggle("on", me); e.firstChild.setAttribute("aria-pressed", me); } $("desc").innerHTML = told(); fitDesc(); if ($("desc").getBoundingClientRect().bottom > $("sb").getBoundingClientRect().bottom) $("desc").scrollIntoView({ block: "nearest", behavior: set.still ? "instant" : "smooth" }); };
  sheet(t("shop"), `<div class="shelves" data-on="${shelf}"><section class="buy"><div class="keeper"></div>${fresh && r ? `<p class="paid">${payLine(r)}</p>` : ""}
    <div class="goods">${goods.join("")}</div><div id="desc" class="plate" aria-live="polite">${told()}</div>
    <div class="row tabs"><button class="btn" data-do="reroll" aria-label="${t("reroll")}, ${R.rerollCost(s)}" ${s.coins < R.rerollCost(s) ? "disabled" : ""}>${t("reroll")} ${price(R.rerollCost(s))}</button><button class="btn flip" data-shelf="deck">${t(wheel ? "yourPermits" : "yourDeck")} (${wheel ? s.permits.length : s.deck.length})</button></div></section>
    <section class="deck ${wheel ? "wheel" : ""}"><div class="tabs flip"><button class="btn" data-shelf="buy">← ${t("shop")}</button></div><h3>${t("yourDeck")} (${s.deck.length})</h3><p class="note">${t("deckHelp")}</p>${tiles(s.deck, true, no ? null : weak)}
    <div class="remove"><b>${t("removeOne")}</b><p>${ui.scrap && !no ? why(ui.scrap) : no ? t(no) : `<b>${t("scrapPick", t(weak))}</b> ${why(weak)}`}</p><button class="btn" data-do="scrap" ${!ui.scrap || no ? "disabled" : ""}>${ui.scrap && !no ? t("removeThis", t(ui.scrap)) + " " + price(fee) : t("removeOne")}</button></div>
    <h3>${t("yourPermits")} (${s.permits.length}/${R.PERMIT_MAX})</h3>${s.permits.length ? `<div class="mine">${s.permits.map((p, i) => `<div class="item">${pic("art", p)}<div><b>${t(p)}</b><span>${ruleOf(p)}</span></div><button class="btn" data-sell="${i}" aria-label="${t(p)}. ${t("sell", R.sellPrice(p))}">${t("sell", R.sellPrice(p))}</button></div>`).join("")}</div>` : `<p class="note">${t("none")}</p>`}</section></div>`, {
    look: i => { snd.play("tap"); ui.lookAt(i); },
    shelf: k => { ui.shelf = k; ui.look = k === "deck" ? "cut" : ui.look; snd.play("tap"); shop(); $("sb").scrollTop = 0; const box = $("sb").querySelector(".remove"); if (k === "deck" && !$("sb").querySelector(".deck .flip").offsetParent) { box.classList.add("ping"); box.scrollIntoView({ block: "nearest" }); } if (ui.kbd) $("sb").querySelector(k === "deck" ? "[data-glass]" : "[data-look]")?.focus(); },
    buy: i => { const it = s.shop.items[i]; if (it.kind === "permit" && s.permits.length >= R.PERMIT_MAX) { snd.play("no"); return toast(t("full")); } if (!act(["b", +i])) { snd.play("no"); ui.lookAt(String(i)); return toast(t("poor")); } snd.play("coin"); buzz(12); shop(); toast(t(it.kind === "glass" ? "added" : "active", t(it.id))); const w = world(); award(w, { post: run.s }); if (ui.won?.length) { saveWorld(w); saveRun(); praise(); } },   // the medal for five permits
    hold: i => { if (act(["h", +i])) { ui.look = i; snd.play("tap"); buzz(8); shop(); if (run.s.shop.items[i].kept) toast(t("holdNow")); } },
    sell: i => { if (act(["v", +i])) { snd.play("coin"); shop(); } },
    glass: g => { ui.scrap = ui.scrap === g ? null : g; snd.play("tap"); shop(); },
    do: k => {
      if (k === "home") { ui.scrap = null; snd.play("tap"); return title(); }
      if (k === "reroll" && act(["r"])) { ui.look = null; snd.play("swap"); shop(); }
      if (k === "scrap" && act(["x", s.deck.indexOf(ui.scrap)])) { ui.scrap = null; snd.play("swap"); shop(); toast(t("removed", t(run.s.shop.trade))); }
      if (k === "next" && act(["n"])) { store.set("told", { ...record("told"), shop: 1 }); if (run.s.phase === "play") setOff(); else after(); }
    },
  }, { locked: true, keep, again, cls: "shop", side: `<i class="face"></i>${purse(s)}`, foot: `<div class="ahead plate">${boss ? face(boss, 'class="mug"') : ""}<p><b>${t("nextUp")}${C()}${boss ? t(boss + "_n") : nx ? t(nx.area) : s.order % 3 === 2 ? t("aFork") : t(s.area)}</b><br><span>${orderText(n + 1)}. ${t("target")}${C()}${num(R.targetAt(s, n))}.</span>${boss ? ` <span class="rule">${t(boss + "_d")}</span>` : ""}</p></div><div class="row"><button class="tool home" data-do="home" title="${t("home")}" aria-label="${t("home")}">${svg("menu")}<span>${t("menu")}</span></button><button class="btn go" data-do="next">${t(nx ? "next" : s.order % 3 === 2 ? "map" : s.order % 3 === 0 && s.order ? "tutNext" : "next")}</button></div>` });
  fitDesc(); const paid = $("sb").querySelector(".paid"); if (paid && shelf === "buy" && !paid.offsetParent) toast(t("earnedAll", r.base + r.shots + (r.saved || 0) + (r.way || 0) + (r.twice || 0)));   // no room for the line on small phones
  if (ui.kbd && at) { const same = dlg.querySelector(`[data-${at[0]}="${at[1]}"]:not(:disabled)`); (same || (at[0] === "buy" && dlg.querySelector(`.good[data-of="${at[1]}"]>button`)) || dlg.querySelector("[data-do=next]")).focus({ preventScroll: !!same }); }   // keyboard and screen reader users stay where they were
}

/* ---------- The end of a run ---------- */
const shippedBy = s => R.stepOf(s) + (!s.bonus && ["champion", "won", "shop", "map", "fork", "work", "event"].includes(s.phase) ? 1 : 0);
// Writes a finished run into the scores. Replacing an unfinished run counts too, so the daily run cannot be tried again for a better score.
const myStats = () => record("stats");
function bank(run) {
  if (run.s.special) {   // a special order only has its own best: more orders first, then the higher score
    const s = run.s, w = world(), was = w.spec[s.special] || { n: 0, s: 0, w: 0 }, n = shippedBy(s), won = s.phase === "champion"; run.done = true; run.fresh = n > was.n || (n === was.n && s.total > was.s); w.spec[s.special] = { ...(run.fresh ? { n, s: s.total } : { n: was.n, s: was.s }), w: was.w + (won ? 1 : 0) }; saveWorld(w); return saveRun();
  }
  const s = run.s, won = s.phase === "champion", stats = myStats(), entry = { v: R.RULES_VERSION, start: run.start || "", seed: run.seed, moves: run.moves, score: s.total, orders: shippedBy(s), ...(s.easy || s.endless ? {} : { level: s.level }) };
  const top = s.easy ? "easy" : "best"; run.done = true; run.fresh = !s.endless && s.total > (stats[top] || 0) && (stats.runs || 0) > 0; if (run.mode === "free") stats.slump = won ? 0 : s.phase === "lost" && !s.easy ? (stats.slump || 0) + 1 : stats.slump || 0;
  stats.runs = (stats.runs || 0) + 1; stats.wins = (stats.wins || 0) + (won ? 1 : 0);
  const ranked = !s.easy && !run.base;   // Relaxed runs, and runs begun under older rules, never go to the leaderboards
  const sends = Online.joined, note = run.sent = { shot: run.shotSent || 0 };   // what goes to the leaderboards, so that the last page only says what is true
  if (s.endless) {   // the endless ride has its own record and its own board, and never touches the others
    const now = { orders: entry.orders, score: s.total }, was = stats.far ? { orders: stats.far, score: stats.farScore || 0 } : null; run.fresh = !!was && farther(now, was); if (farther(now, was) && entry.orders) { stats.far = entry.orders; stats.farScore = s.total; } const old = store.get("farEntry", null); note.far = ranked && entry.orders > 0 && (old?.v !== entry.v || farther(entry, old)); if (note.far) { store.set("farEntry", entry); if (sends) Online.queue(entry, "far"); } store.set("stats", stats);
  }
  const kept = store.get("bestEntry", null); note.best = ranked && !s.endless && (kept?.v !== entry.v || s.total > kept.score); note.keep = kept?.v === entry.v ? kept.score : 0; if (note.best) store.set("bestEntry", entry); if (!s.endless) stats[top] = Math.max(stats[top] || 0, s.total); store.set("stats", stats);   // bestEntry is what the leaderboard gets, so it is compared with the last one under the same rules, never with stats.best, which is the player's own record under any rules
  if (run.mode === "daily" && !run.practice) { store.set("daily", { day: run.day, score: s.total, orders: entry.orders, v: entry.v }); note.daily = ranked; if (ranked) store.set("dailyEntry", { ...entry, day: run.day }); if (ranked && sends) { Online.queue({ ...entry, day: run.day }, "daily"); Online.queue(entry); } } else if (ranked && sends && !s.endless) Online.queue(entry);
  // Every order shipped is distance travelled, won or lost. The Director, beaten on the hardest open Timetable level, opens the next one.
  const w = world(), from = w.km; w.km += entry.orders * R.kmOf(s); run.trip = [from, w.km]; if (won && !s.easy && !s.endless && !run.base && s.level >= w.level && w.level < R.LEVELS) { w.level = s.level + 1; run.up = w.level; w.lv = Math.min(w.level, w.lv + 1); } if (won && !s.easy && !s.endless) w.eng[s.engine] = Math.max(w.eng[s.engine] ?? 0, s.level || 0); if (["lost", "champion"].includes(s.phase)) award(w, { over: run, post: s }); saveWorld(w);
  saveRun(); Online.flush().catch(() => { });
}
// The last page of a special order.
function endedSpecial() {
  const s = run.s, won = s.phase === "champion", lost = s.phase === "lost", id = s.special, n = shippedBy(s); if (!run.done) { if (lost) { run.tip = tipFor(run); snd.dip(3); snd.play("lose"); } bank(run); }
  const nemesis = lost ? insp() : null, tg = R.targetOf(s), pct = Math.min(99, Math[s.score * 100 < tg ? "ceil" : "floor"](100 * s.score / tg)), tip = run.tip, medal = run.medals?.[0]; dress(); foeSync(); tune(lost ? "lost" : "title");
  sheet(t(won ? "spWin" : lost ? "lost" : "runTotal"), `<div class="item order ${won ? "won" : ""}">${pic("medal", "s_" + id, world().medals.includes("s_" + id) ? "" : 'data-off="1"')}<span class="tells"><b>${t("sp_" + id)}</b><span>${medal ? `<b>${t("medalNew", t("md_" + medal))}</b>` : t("sp_" + id + "_d")}</span></span></div>${lost ? `<div class="missed"><div>${nemesis ? `<div class="fell">${face(nemesis, 'data-mood="laugh"')}</div><p class="gloat">${t(nemesis + "_n")}${C()}${quote(t("gloat"))}</p>` : `<div class="fell"></div>`}</div><div class="facts"><div class="near"><p><b>${t("howClose", pct)}</b> ${t("lostBy", num(tg - s.score))}</p><div class="bar"><i style="width:${pct}%"></i></div></div>${tip ? `<div class="tip"><b>${t("tip")}</b><p>${t("tip_" + tip[0], ...tip.slice(1).map(q => typeof q === "string" ? t(q) : num(q)))}</p></div>` : ""}</div></div>` : ""}${run.fresh ? `<p><b>${t("newBest")}</b></p>` : ""}
    <div class="stats"><div><span>${t("runTotal")}</span><b>${num(s.total)}</b></div><div><span>${t("bestShot")}</span><b>${num(s.best)}</b></div><div><span>${t("reached")}</span><b>${n} / ${R.ordersIn(s)}</b></div></div><div class="row"><button class="btn" data-do="list">${t("spMore")}</button><button class="btn" data-do="home">${t("home")}</button></div>`, {
    do: k => { snd.play("tap"); shelve(); if (k === "again") return startSpecial(id); change(() => { titleNow(); if (k === "list") specials(() => pickRide(begin)); }, { back: true }); } }, { locked: true, cls: "over", foot: `<button class="btn go" data-do="again">${t("spAgain")}</button>` }); saveRun(); praise();
}
const TALES = 8;   // lines of story, one after each lost run
function ended() {
  if (run.s.special) return endedSpecial();
  const s = run.s, won = s.phase === "champion", shipped = shippedBy(s);
  if (!run.done) { if (s.phase === "lost") { const told = record("told"); run.tale = (told.tale || 0) % TALES + 1; run.tip = tipFor(run, told.tip); store.set("told", { ...told, tale: run.tale, tip: run.tip?.[0] }); } bank(run); if (!won) { snd.dip(3); snd.play("lose"); } }
  const nemesis = s.phase === "lost" ? insp() : null, [was, km] = run.trip || [world().km, world().km], fresh = R.TRACK.slice(R.openAt(was), R.openAt(km)); dress(); foeSync(); tune(s.phase === "lost" ? "lost" : "title");
  const boardLine = () => { const q = run.sent || {}, out = []; if (s.endless) out.push(q.far ? t("posted") : t("farBest", num(myStats().far || 0)) + "."); else out.push(q.best || q.daily ? t("posted") : t("notBest", num(q.keep || 0))); if (q.shot && Online.more !== false) out.push(t("shotPosted", num(q.shot))); return out.join(" "); };
  const ranks = Online.ready && (!s.endless || Online.more !== false) && Online.open !== false && !s.easy && !run.base && !run.practice;
  const d = Number.isFinite(run.toBeat) ? s.total - run.toBeat : null, code = R.challengeCode(run.seed, s.total, run.start || "");
  // A lost run: how close it was, what was won, and one tip.
  const lost = s.phase === "lost", tg = R.targetOf(s), got = run.got || [], tip = run.tip, pct = Math.min(99, Math[s.score * 100 < tg ? "ceil" : "floor"](100 * s.score / tg));   // never 0% after scoring
  const near = lost ? `<div class="near"><p><b>${t("howClose", pct)}</b> ${t("lostBy", num(tg - s.score))}</p><div class="bar"><i style="width:${pct}%"></i></div></div>` : "", line = (p, name, text) => `<div class="item new">${p}<div style="grid-column:2/4"><b>${name}</b><span>${text}</span></div></div>`,
    first = run.up && !(myStats().wins > 1), news = [...(run.up ? [line(pic("permit", "jit"), t("lvOpen", run.up), t(`lv${run.up}_d`))] : []), ...fresh.map(([, k, id]) => line(newPic(k, id), `${t(NEW[k])}${C()}${newName(k, id)}`, `${k === "engine" ? t(`eng_${id}_d`) : desc(id)}${k === "perk" ? "" : " " + t(k === "engine" ? "inPick" : "inShop")}`)), ...got.map(p => line(pic("permit", p), t(p), t("inPick"))), ...(run.medals || []).map(k => line(pic("medal", k), t("medalNew", t("md_" + k)), t(`md_${k}_d`)))], won2 = `${won && !s.easy ? climbCard(world(), first) : ""}${trip(km, was, run.grown)}${run.medals?.includes("final") ? `<p><b>${t("endlessNew")}</b></p>` : ""}${news.length ? `<h3>${t("unlocked")}</h3>${news.join("")}` : ""}`;
  const hint = lost && tip ? `<div class="tip"><b>${t("tip")}</b><p>${t("tip_" + tip[0], ...tip.slice(1).map(q => typeof q === "string" ? t(q) : num(q)))}</p></div>` : "", ease = lost && !s.easy && run.mode === "free" && slump() ? `<div class="item ease"><span>${t("tryNote")}</span><button class="btn" data-do="ease">${t("tryRelaxed")}</button></div>` : "";
  sheet(won ? t("relitAll") : lost && s.endless ? t("farEnd") : lost ? t("lost") : t("runTotal"), `${lost ? `<div class="missed"><div>${nemesis ? `<div class="fell">${face(nemesis, 'data-mood="laugh"')}</div><p class="gloat">${t(nemesis + "_n")}${C()}${quote(t("gloat"))}</p>` : `<div class="fell"></div>`}</div><div class="facts">${near}${hint}${won2}</div></div>${ease}` : won2}${d !== null ? `<p><b>${d > 0 ? t("beatBy", num(d)) : d < 0 ? t("lostTo", num(-d)) : t("tie")}</b></p>` : ""}${run.fresh ? `<p><b>${t(s.endless ? "farNew" : "newBest")}</b></p>` : s.endless && myStats().far ? `<p><b>${t("farBest", num(myStats().far))}</b></p>` : ""}
    <div class="stats"><div><span>${t("runTotal")}</span><b>${num(s.total)}</b></div><div><span>${t("bestShot")}</span><b>${num(s.best)}</b></div><div><span>${t("reached")}</span><b>${shipped}${s.endless ? "" : ` / ${R.ORDERS}`}</b></div></div>
    ${lost && run.tale ? `<p class="told">${t("tale" + run.tale)}</p>` : ""}${ranks ? `<h3>${t("post")}</h3>${Online.joined ? `<p>${boardLine()}</p><button class="btn go" data-do="board">${t("seeBoard")}</button>` : `<label for="ni"><b>${t("postAsk")}</b></label><input id="ni" type="text" maxlength="14" autocomplete="off" placeholder="${t("nick")}"><p class="note" id="ne">${t("nickHelp")}</p><button class="btn go" data-do="join">${t("join")}</button>`}` : ""}${s.easy || s.endless ? "" : `<h3>${t("code")}</h3><div class="code">${code}</div><p class="note">${t("codeHelp")}</p><button class="btn" data-do="copy">${t("copy")}</button>`}<div class="row"><button class="btn" data-do="same">${t("sameAgain")}</button><button class="btn" data-do="home">${t("home")}</button></div>`, {
    do: (k, b) => { if (k === "board") { tab = s.endless ? "far" : run.mode === "daily" ? "daily" : "best"; return scores(true); } if (k === "join") return joinUp(b, () => ended()); if (k === "peak") return climbSheet(climbKit(() => ended())); if (k === "again") change(() => { run = null; saveRun(); titleNow(); pickRide(begin); }, { back: true }); if (k === "ease") { takeRide("relaxed"); begin(ownRun()); } if (k === "same") begin({ seed: run.seed, start: run.start, mode: run.mode === "daily" ? "daily" : "code", day: run.day, practice: true, toBeat: s.total }); if (k === "copy") copy(code); if (k === "home") change(() => { run = null; saveRun(); titleNow(); }, { back: true }); },
  }, { locked: true, cls: "over", foot: `<button class="btn go" data-do="again">${t("again")}</button>` }); run.grown = true; saveRun(); praise();
}
async function copy(s) { try { await navigator.clipboard.writeText(s); toast(t("copied")); } catch { const e = dlg.querySelector(".code"); if (!e) return; const r = document.createRange(); r.selectNodeContents(e); getSelection().removeAllRanges(); getSelection().addRange(r); document.execCommand?.("copy") && toast(t("copied")); } }

/* ---------- Sheets ---------- */
let on = {}, locked = false, guard = 0;
// The second half of a double tap, or a tap meant to hurry something along, must not press a button on the screen that has just come up.
// So taps rest for a moment after a window opens or closes. Each early tap keeps them resting a little longer, up to HUSH in all. Keys are not held back.
const HUSH = 1200; let calmed = 0, calmBy = 0, hurry = -9e9; const settleTaps = () => { if (quick()) return; const rest = performance.now() - hurry < 1500 ? 650 : 350, from = () => { const n = performance.now(); calmed = n + rest; calmBy = n + HUSH; }; from(); requestAnimationFrame(from); };   // counted from when the new screen shows
const early = e => { const n = e.timeStamp; if (!e.detail || n >= calmed) return false; calmed = Math.min(calmBy, n + 300); return true; };
// Behind a menu that covers the whole screen there is only the menu's own colour: if a phone drops part of the menu for a moment, nothing else shows through.
// It comes once the menu has finished opening and goes before it closes. A small window keeps the dark you can see through.
let coverRun = 0;
function uncover() { coverRun++; B.classList.remove("covered"); }
function cover() {
  const me = ++coverRun; if (!dlg.open) return uncover();
  Promise.allSettled(dlg.getAnimations().map(a => a.finished)).then(() => requestAnimationFrame(() => { if (me !== coverRun || !dlg.open) return; const r = dlg.getBoundingClientRect(), full = r.width >= innerWidth * 0.95 && r.height >= innerHeight * 0.85;
    if (full) { const head = dlg.querySelector("header"); for (const [k, v] of [["--behind", getComputedStyle(dlg).backgroundColor], ["--band", getComputedStyle(head).backgroundColor], ["--cut", head.getBoundingClientRect().bottom + "px"]]) B.style.setProperty(k, v); }   // the strip above the menu takes its heading's colour, so the clock and battery stay readable
    B.classList.toggle("covered", full); }));
}
new ResizeObserver(() => { if (dlg.open) cover(); }).observe(dlg);   // a menu can grow after it has opened, as Scores does when the boards arrive
// The pictures a menu shows are loaded before it opens, so none pops in afterwards. A quarter of a second at most, then it opens anyway.
let asked = 0;
function ready(need, open) { const me = ++asked, late = !dlg.open && wanted(need), at = B.dataset.screen; if (!late) return open(); late.then(() => { if (me === asked && !dlg.open && B.dataset.screen === at) open(); }); }
function sheet(head, html, handlers = {}, o = {}) {
  asked++; if (!dlg.open) toastOff(); if (!dlg.open || dlg.className !== (o.cls || "") || $("sh").textContent !== head) settleTaps();
  if (o.cls !== "map") ui.map = null; $("sh").textContent = head; $("sb").innerHTML = html; $("sf").innerHTML = o.foot || ""; $("sm").innerHTML = o.side || ""; dlg.className = o.cls || ""; on = handlers; locked = !!o.locked; $("sx").hidden = locked; $("sx").innerHTML = svg("x"); $("sx").setAttribute("aria-label", t("close"));
  $("point").hidden = true; if (!dlg.open) dlg.showModal(); $("sb").scrollTop = o.keep || 0; paintPics($("sb")); fit(dlg); snug(); cover();
  if (dlg.querySelector("canvas[data-foe]")) requestAnimationFrame(() => setTimeout(foeSync));   // the window opens first, then the boss walks in
  const first = o.again ? null : $("sb").querySelector("button:not(:disabled),input,a"); if (ui.kbd && first) first.focus({ preventScroll: true }); else if (!ui.kbd) { document.activeElement?.blur?.(); }
}
// The pictures at a fork give up some height when the words need it, so both buttons show without scrolling.
const titleOf = q => { const h = q.querySelector("h3"); return h ? Math.ceil(h.offsetHeight - parseFloat(getComputedStyle(h).paddingTop) + 6) : 0; };   // a picture never gets lower than its name, however many lines that takes
function snug() { const e = $("sb"), l = [...dlg.querySelectorAll(".lair")]; if (!l.length) return; for (const q of l) q.style.height = ""; const over = e.scrollHeight - e.clientHeight, side = l.length > 1 && l[0].offsetTop === l[1].offsetTop; if (over > 0) for (const q of l) q.style.height = Math.max(innerHeight < 360 ? 28 : innerHeight < 600 ? 34 : 38, titleOf(q), q.offsetHeight - Math.ceil(over / (side ? 1 : l.length))) + "px";
  for (const c of dlg.querySelectorAll(".lair canvas[data-foe]")) if (c.clientHeight) { c.width = 840; c.height = Math.round(840 * c.clientHeight / c.clientWidth); } }   // painted at the shape it is shown in, so no head is cut off
function closeSheet() { asked++; if (dlg.open) { uncover(); settleTaps(); toastOff(); dlg.close(); ui.map = null; } on = {}; locked = false; if (B.dataset.screen === "title") nav(); else if (tut) point(); }
function ask(text, yes, fn) { sheet(yes, `<p>${text}</p><div class="row"><button class="btn" data-do="no">${t("cancel")}</button><button class="btn go" data-do="yes">${yes}</button></div>`, { do: k => { closeSheet(); if (k === "yes") fn(); } }); }
dlg.addEventListener("pointerover", e => { const c = e.pointerType === "mouse" && dlg.classList.contains("shop") && e.target.closest(".good"); if (c) ui.lookAt(c.dataset.of); });   // a mouse shows what a card does without a click
const leaveStory = () => dlg.classList.contains("story") && (on.do("skip"), true);
dlg.addEventListener("cancel", e => { e.preventDefault(); if (!leaveStory() && !locked) closeSheet(); });
// A phone's Back button can close a window without asking. One that has to be answered comes straight back.
dlg.addEventListener("close", () => { if (dlg.open) return; uncover(); if (locked) { dlg.showModal(); cover(); foeSync(); } else if (Object.keys(on).length) closeSheet(); });
dlg.addEventListener("click", e => {
  if (performance.now() < guard || early(e)) return;   // the tap that opened this sheet must not also press something on it
  if (e.target === dlg && !locked) return closeSheet(); const b = e.target.closest("button"); if (!b || b.disabled) return; if (b.id === "sx") { snd.play("tap"); return closeSheet(); }
  for (const k in b.dataset) if (on[k]) { snd.start(); return on[k](b.dataset[k], b); } if (b.dataset.a) click(b.dataset.a, b);
});
function about(id, k) { if (k === "bad") return sheet(t(id + "_n"), `<div class="vs">${face(id, 'data-rays="1"')}</div>${ruleBox(id)}${insp() === id ? areaBox() : ""}`);
  sheet(t(id), `<div class="item">${pic(k, id)}<div style="grid-column:2/4"><b>${t("permit")}</b><span>${ruleOf(id)}</span></div></div>`); }
function menu() { if (tut) return sheet(t("menu"), `<button class="btn go" data-do="x">${t("resume")}</button><button class="btn" data-a="settings">${t("settings")}</button><button class="btn" data-do="mute">${muteText()}</button><button class="btn" data-do="skip">${t("tutSkip")}</button><button class="btn" data-do="home">${t("home")}</button>`, { do: (k, b) => { if (k === "mute") { mute(); b.textContent = muteText(); } if (k === "x") closeSheet(); if (k === "home") title(); if (k === "skip") endTutorial(); } });
  sheet(t("menu"), `<button class="btn go" data-do="x">${t("resume")}</button><button class="btn" data-a="how">${t("how")}</button><button class="btn" data-a="settings">${t("settings")}</button><button class="btn" data-do="mute">${muteText()}</button><button class="btn" data-do="end">${t("abandon")}</button><button class="btn" data-do="home">${t("home")}</button>`, { do: (k, b) => { if (k === "mute") { mute(); b.textContent = muteText(); } if (k === "x") closeSheet(); if (k === "home") title(); if (k === "end") ask(t("abandonAsk"), t("abandon"), () => { view.reset(); ui.busy = false; $("skip").hidden = true; ended(); }); } }); }
function how() { ready([...R.GLASS_IDS, ...R.ACTION_IDS].map(artSrc), howNow); }
function howNow() {
  sheet(t("how"), `<button class="btn go" data-do="lesson">${t("replayLesson")}</button><button class="btn" data-do="story">${t("seeStory")}</button><div class="how">${[1, 2, 12, 3, 4, 5, 8, 7, 6, 9, 10, 11].map(i => `<div><canvas width="280" height="176" data-how="${i}"></canvas><p>${t("how" + i)}</p></div>`).join("")}</div><p class="note">${t("howKeys")}</p><h3>${t("glass")}</h3><p>${t("glassNote")}</p>${[...R.GLASS_IDS, ...R.ACTION_IDS].map(g => `<div class="item">${pic("glass", g)}<div style="grid-column:2/4"><b>${t(g)}</b><span>${desc(g)}</span></div></div>`).join("")}`, { do: k => { if (k === "story") return opening(how); closeSheet(); tutorial(null); } });
  for (const c of $("sb").querySelectorAll("canvas[data-how]")) drawHow(c.getContext("2d"), +c.dataset.how);
}
function drawHow(x, i) { // picture rules
  const S = 88, X = k => 50 + k * S, Y = 88, ray = (pts, c) => { x.globalCompositeOperation = "lighter"; x.lineCap = "round"; x.lineJoin = "round"; for (const [w, a] of [[22, 0.25], [11, 0.6], [4, 1]]) { x.lineWidth = w; x.strokeStyle = w === 4 ? "#fffbe8" : D.rgba(c, a); x.beginPath(); pts.forEach((p, k) => k ? x.lineTo(...p) : x.moveTo(...p)); x.stroke(); } x.globalCompositeOperation = "source-over"; };
  for (const k of [0, 1, 2]) D.tile(x, X(k) + 2, Y, S, k); const op = { signs: true };
  if (i === 1) { ray([[70, Y], [280, Y]], "w"); T.locoTop(x, 78, Y, S, 0); } if (i === 2) { ray([[0, Y], [X(1), Y], [X(1), 0]], "w"); D.glass(x, "mirror", X(1), Y, S); } if (i === 3) { ray([[0, Y], [X(1), Y]], "w"); ray([[X(1), Y], [280, Y]], "r"); D.glass(x, "red", X(1), Y, S, op); D.crate(x, "r", 10, X(2), Y, S, op); }
  if (i === 4) { D.crate(x, "w", 10, X(0), Y, S, op); D.num(x, "×", X(1), Y, 60, "#ffc95c"); D.glass(x, "express", X(2), Y, S); } if (i === 5) { ray([[0, Y], [280, Y]], "w"); D.glass(x, "express", X(0), Y, S); D.glass(x, "convoy", X(1), Y, S); D.glass(x, "double", X(2), Y, S); } if (i === 6) { D.badge(x, "wrap", X(0), Y, S * 0.9); D.badge(x, "fragile", X(1), Y, S * 0.9); D.badge(x, "split", X(2), Y, S * 0.9); }
  if (i === 12) ["coal", "crane", "whistle"].forEach((g, k) => mini(x, g, X(k), Y, S * 0.98));
  if (i === 10) { D.glass(x, "flare", X(0), Y, S); D.badge(x, "spectrum", X(1), Y, S * 0.9); D.glass(x, "mirror+", X(2), Y, S); }
  if (i === 11) { D.badge(x, "beast", X(0), Y, S * 0.9, true); D.badge(x, "work", X(1), Y, S * 0.9); D.medal(x, "beast", X(2), Y, S * 0.95); }
  if (i === 9) { D.badge(x, "ram", X(0), Y, S * 0.9); D.badge(x, "key", X(1), Y, S * 0.9); D.badge(x, "twin", X(2), Y, S * 0.9); }
  if (i === 8) { D.crate(x, "r", 10, X(0), Y, S, op); D.ice(x, X(0), Y, S); D.planks(x, X(1), Y, S); D.hot(x, X(2) + 2, Y, S); }
  if (i === 7) { ray([[0, Y], [X(1), Y]], "w"); D.glass(x, "express", X(0), Y, S, { crack: 1 }); D.glass(x, "double", X(1), Y, S, { crack: 2 }); D.glass(x, "convoy", X(2), Y, S); x.strokeStyle = "#ffd35c"; x.lineWidth = 6; D.rr(x, X(2) - 42, Y - 42, 84, 86, 12); x.stroke(); }
}
function codeSheet() { sheet(t("challenge"), `<p>${t("codeHelp")}</p><label for="ci"><b>${t("enterCode")}</b></label><input id="ci" type="text" maxlength="20" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="7K3QPM-001F2H-39C"><p id="ce" class="note" role="alert"></p><button class="btn go" data-do="go">${t("start")}</button>`, { do: () => { const c = R.readCode($("ci").value); if (!c || c.old) { snd.play("no"); $("ce").textContent = t(c ? "oldCode" : "badCode"); return; } $("ce").textContent = ""; sheet(t("challenge"), `<div class="stats one"><div><span>${t("toBeat")}</span><b>${num(c.score)}</b></div></div>${setLamps(c.start)}<button class="btn go" data-do="go">${t("start")}</button>`, { do: () => startWith({ seed: c.seed, start: c.start, mode: "code", toBeat: c.score }) }); } }); }

/* ---------- The album: everyone on the line, and the medals ---------- */
const beatIt = id => world().beat[id] || 0;
// Cards turn to colour when their owner has been beaten. Those not met yet stay face down.
function album(keep = 0) { const w = world(), met = [...R.BOSSES, R.SECOND, ...R.BEASTS].filter(k => w.beat[k] || w.seen.includes(k)); ready([...met.flatMap(k => bossFace(k, w.beat[k])), ...Object.values(MEDAL_ART), ...(w.beat.director ? [stationPic] : [])], () => albumNow(keep)); }
function albumNow(keep) {
  const w = world(), n = k => w.beat[k] || 0, met = k => n(k) || w.seen.includes(k), people = [...R.BOSSES, R.SECOND], row = l => `<div class="cards">${l.map(k => `<button class="postcard ${n(k) ? "" : met(k) ? "grey" : "back"}" data-who="${k}" aria-label="${met(k) ? t(k + "_n") : t("notMet")}. ${n(k) ? t("times", num(n(k))) : met(k) ? t("metOnly") : ""}">${met(k) ? `<canvas width="280" height="190" data-post="${k}"></canvas><b>${t(k + "_n")}</b>` : `<i>?</i><b>${t("notMet")}</b>`}</button>`).join("")}</div>`, count = l => ` <small>${l.filter(n).length}/${l.length}</small>`;
  sheet(t("album"), `${n("director") ? `<div class="view station" style="background-image:url('${stationPic}')"></div>` : ""}<p>${t("albumNote")}</p><h3>${t("people")}${count(people)}</h3>${row(people)}<h3>${t("beasts")}${count(R.BEASTS)}</h3>${row(R.BEASTS)}<h3>${t("medals")} <small>${w.medals.length}/${MEDALS.length}</small></h3><div class="medals">${MEDALS.map(k => { const got = w.medals.includes(k); return `<div class="medal ${got ? "" : "off"}">${pic("medal", k, got ? "" : 'data-off="1"')}<div><b>${t("md_" + k)}<span class="sr">. ${t(got ? "medalYes" : "medalNo")}</span></b><span>${t(`md_${k}_d`)}</span></div></div>`; }).join("")}</div>`, { who: k => { const at = $("sb").scrollTop; snd.play(met(k) ? "tap" : "no"); if (met(k)) who(k, at); else toast(t("notMet")); } }, { cls: "album", keep }); posts();
}
// src: a picture that has just arrived. Only the portraits that use it are painted again.
const posts = src => { for (const c of dlg.querySelectorAll("canvas[data-post]")) { const k = c.dataset.post; if (src && !bossFace(k, beatIt(k)).includes(src)) continue; paintBoss(c, k, 0.9, look({ mood: beatIt(k) && hasFriend(k) ? "friend" : "idle", since: 9, still: true })); } };
function who(k, at) { const n = beatIt(k); sheet(t(k + "_n"), `<div class="vs">${face(k, `data-rays="1" ${n && hasFriend(k) ? 'data-mood="friend"' : ""}`)}<p>${quote(t(k + (n && R.BOSSES.includes(k) ? "_w" : "_t")))}</p></div>${ruleBox(k)}<p><b>${n ? t("times", num(n)) : t("metOnly")}</b></p><button class="btn go" data-do="back">${t("album")}</button>`, { do: () => { snd.play("tap"); album(at); } }, { cls: "who" }); }
// Everything on the Long Line that kilometres open, and what is open already.
function trackSheet() { const w = world(); sheet(t("trip"), `${trip(w.km)}<div class="track">${R.TRACK.map(([at, k, id]) => { const own = w.km >= at; return `<div class="item ${own ? "own" : "shut"}">${newPic(k, id)}<div><b>${newName(k, id)}</b><span>${k === "engine" ? t(`eng_${id}_d`) : desc(id)}</span></div><em>${own ? "✓" : t("km", num(at))}</em></div>`; }).join("")}</div>`); }

let tab = "best", drawn = 0;
async function joinUp(b, then) {
  const n = $("ni").value.trim(); if (!nameOk(n)) { $("ne").textContent = t("badName"); return; } b.disabled = true; const here = $("ni");
  try { await Online.join(n); toast(t("joined")); } catch { toast(t("offline")); } if (dlg.open && $("ni") === here) then();   // not if the player has moved on
}
// back: opened from the end of a run, so there is a way back to it.
async function scores(back) {
  const open = Online.open, s = record("stats"), d = dailyNow(), nick = store.get("nick", null), me = ++drawn, tabs = ["best", ...(Online.more ? ["shot"] : []), "daily", ...(Online.more && (atTop(world()) || s.far) ? ["far"] : [])]; if (!tabs.includes(tab)) tab = "best";
  const b = store.get("bestEntry", null), old = [s.best && !(b?.v === R.RULES_VERSION && b.score >= s.best) && "runTotal", s.shot && s.shotv !== R.RULES_VERSION && "bestShot"].filter(Boolean), none = k => t(k === "dailyDone" ? "notPlayed" : "notYet");
  sheet(t("scores"), `<h3>${t("yourBest")}</h3><div class="stats">${[["runTotal", s.best], ["bestShot", s.shot], ["dailyDone", d?.score], ["runs", s.runs || 0], ["wins", s.wins || 0], ...(s.easy ? [["relaxedBest", s.easy]] : []), ...(s.far ? [["endless", s.far]] : [])].map(([k, v]) => `<div class="${old.includes(k) ? "old" : ""}"><span>${t(k)}${old.includes(k) ? " *" : ""}</span>${v === undefined || (!v && !/runs|wins/.test(k)) ? `<b>–</b><small>${none(k)}</small>` : `<b>${k === "endless" ? t("ordersShort", num(v)) : num(v)}</b>`}</div>`).join("")}</div>${old.length ? `<p class="note">* ${t("olderBest")}</p>` : ""}${Online.ready ? `${open ? `<div class="seg boards">${tabs.map(k => `<button data-tab="${k}" aria-pressed="${tab === k}">${t({ daily: "tabDaily", best: "tabBest", shot: "tabShot", far: "tabFar" }[k])}</button>`).join("")}</div><p class="note">${t({ daily: "noteDaily", best: "noteBest", shot: "noteShot", far: "noteFar" }[tab])}</p>` : ""}${nick || !open ? "" : `<label for="ni"><b>${t("nick")}</b></label><input id="ni" type="text" maxlength="14" autocomplete="off"><p class="note" id="ne">${t("nickHelp")}</p><button class="btn go" data-do="join">${t("join")}</button>`}<div id="lb"><p class="note">${t("loading")}</p></div>${nick ? `<button class="btn" data-do="leave">${t("leave")}</button>` : ""}` : ""}`, {
    tab: k => { tab = k; scores(back); },
    do: async (k, b) => { if (k === "back") { snd.play("tap"); return ended(); } if (k === "join") return joinUp(b, () => scores(back)); b.disabled = true; try { await Online.leave(); toast(t("left")); } catch { toast(t("offline")); } if (dlg.open && $("lb")) scores(back); },   // not if the player has moved on
  }, back ? { locked: true, foot: `<button class="btn go" data-do="back">${t("backRun")}</button>` } : {});
  if (!Online.ready) return; let html; try { if (open === null) { await Online.probe(); if (Online.open && me === drawn && dlg.open && $("lb")) return scores(back); } if (!Online.open) { if (me === drawn && $("lb")) $("lb").innerHTML = `<p class="note">${t("boardsShut")}</p>`; return; } await Online.flush().catch(() => { }); const list = await Online.board(tab); html = list.length ? `<ol class="lb">${list.map((e, i) => `<li class="${e.id === Online.uid ? "me" : ""}"><span>${i + 1}</span><span>${esc(nameOk(e.name) ? e.name : "***")}${e.id === Online.uid ? ` (${t("you")})` : ""}${tab !== "far" && e.level !== null ? ` <em>${e.level ? t("lvShort", e.level) : t("lv0")}</em>` : ""}</span><b>${tab === "far" ? `<small>${t("ordersShort", num(e.orders))}</small> ` : ""}${num(e.score)}</b></li>`).join("")}</ol>` : `<p class="note">${t("emptyBoard")}</p>`; } catch { html = `<p class="note">${t("offline")}</p>`; }
  if (me === drawn && $("lb")) $("lb").innerHTML = html;
}

/* ---------- Settings ---------- */
const loud = () => set.mute ? { music: 0, sound: 0, voice: 0 } : { music: set.music, sound: set.sound, voice: set.voice };
function saveSet() { store.set("set", set); applySet(); }
function applySet() {
  setLang(set.lang); document.documentElement.lang = lang(); document.documentElement.classList.toggle("big", set.big); B.dataset.theme = set.theme; B.classList.toggle("lefty", set.hand === "left"); B.classList.toggle("calm", set.still); B.classList.toggle("noflash", set.calm);
  view.setOptions({ quality: set.quality, battery: set.battery, calm: set.calm, still: set.still, signs: set.signs }); snd.setVolume(loud());
}
function settings() {
  const seg = (k, opts, name = t(k === "lang" ? "language" : k === "hand" ? "handed" : k === "calm" ? "flash" : k === "still" ? "motion" : k === "signs" ? "symbols" : k === "big" ? "bigText" : k === "vib" ? "vibration" : k)) => `<div class="set"><span>${name}</span><span class="seg" role="group" aria-label="${name}">${opts.map(([v, l]) => `<button data-set="${k}" data-v='${JSON.stringify(v)}' aria-pressed="${set[k] === v}" ${k === "lang" ? `lang="${v}"` : ""}>${l}</button>`).join("")}</span></div>`, yn = k => seg(k, [[true, t("on")], [false, t("off")]]), vol = k => `<div class="set"><label for="v${k}" style="flex:1 1 8rem;font-weight:700">${t(k)}</label><input id="v${k}" type="range" min="0" max="1" step="0.05" value="${set[k]}" data-vol="${k}"></div>`;
  const keep = dlg.open && $("sh").textContent === t("settings") ? $("sb").scrollTop : 0;
  sheet(t("settings"), `<div>${vol("music")}${vol("sound")}${vol("voice")}${seg("lang", Object.entries(LANGS).map(([k, w]) => [k, w._name]))}${yn("vib")}${seg("quality", ["auto", "low", "medium", "high"].map(q => [q, t(q)]))}${yn("battery")}${yn("calm")}${yn("still")}${yn("signs")}${yn("big")}${seg("theme", [["cream", t("light_t")], ["night", t("night_t")]])}${seg("hand", [["left", t("left_h")], ["right", t("right_h")]])}</div><div class="row"><a class="btn" href="privacy.html">${t("privacy")}</a><a class="btn go" href="${mailTo()}">${t("feedback")}</a></div><p class="note">${t("feedbackNote")}</p><button class="btn" data-do="erase">${t("erase")}</button><p class="note">Bright Freight ${VERSION} · ${EMAIL}<br>${t("credit")}</p>`, {
    set: (k, b) => { const v = JSON.parse(b.dataset.v), key = b.dataset.set; set[key] = v; if (key === "quality" && v === "auto") { view.level = "high"; store.del("level"); } if (key === "lang") { ui.tip = ""; setTimeout(() => saveVoices(), 3000); } saveSet(); snd.play("tap"); if (key === "vib" && v) buzz(40); refreshAll(); if (B.dataset.screen === "title") nav(); settings(); $("sb").scrollTop = keep || $("sb").scrollTop; if (ui.kbd) $("sb").querySelector(`[data-set="${key}"][aria-pressed=true]`)?.focus(); },
    do: () => ask(t("eraseAsk"), t("erase"), async () => { try { if (Online.joined) await Online.leave(); } catch { return toast(t("eraseOffline")); } store.wipe(); set = { ...DEF }; run = null; if (tut) tut.kept = null; saveSet(); titleNow(); toast(t("erased")); }),
  }, { keep });
}
let tryVoice = 0;   // the slider lets King Pallet say his line, so the volume can be heard
dlg.addEventListener("input", e => { const k = e.target.dataset?.vol; if (k) { set[k] = +e.target.value; snd.start(); if (set.mute) { set.mute = false; muteBtn(); } snd.setVolume(loud()); store.set("set", set); if (k === "sound") snd.note(4, "crate"); if (k === "voice") { voices.said.clear(); clearTimeout(tryVoice); tryVoice = setTimeout(() => voices.say("pallet", "arrival", "try"), 250); } } });
function refreshAll() { if (B.dataset.screen === "game") { place(); if (!ui.busy) paint(); requestAnimationFrame(() => { place(); if (!ui.busy) refresh(); }); } }

/* ---------- Taps ---------- */
function click(a, b) {
  snd.start(); if (["menu", "how", "map", "album", "track", "climb", "settings", "code", "scores", "about", "deck", "permits"].includes(a)) snd.play("tap");
  ({ enter: arrive, mute, testfight: startTest, continue: enter, new: startFree, climb: () => climbSheet(climbKit()), daily: () => { if (run?.s.special) { const a = store.get("aside", null); if (a?.mode === "daily" && a.day === dayNumber() && !a.done) { leaveSpecial(); return enter(); } } const live = run && !run.done && run.mode === "daily" && run.day === dayNumber(); if (live) return enter(); sheet(t("daily"), `<p>${t("dailyHelp")}</p>${setLamps(R.dailyStart(R.dailySeed(dayText(dayNumber()))))}${dailyNow() ? `<p><b>${t("dailyDone")}${C()}${num(dailyNow().score)}</b></p>` : ""}<button class="btn go" data-do="go">${t(dailyNow() ? "practice" : "start")}</button>`, { do: startDaily }); }, map: mapHome, album: () => album(), track: trackSheet, code: codeSheet, playit: () => { if (ui.sel >= 0 && R.isAction(run.s.hand[ui.sel])) playCard(); }, bigcard: () => { if (ui.sel >= 0 && !ui.busy) bigCard((run.s.hand[ui.sel] === "any" && ui.any) || run.s.hand[ui.sel]); }, scores, how, settings, menu: () => { if (!ui.busy) menu(); }, deck: () => { if (!ui.busy) deckSheet(); }, permits: permitSheet, parts: partSheet, about: () => about(b.dataset.id, b.dataset.k), undo: () => undo(), lift: liftOff, log: () => { if (!tut && !ui.busy) logSheet(); }, swap, fire, lamp: () => lamp(b.dataset.id), side: () => comeFrom(+b.dataset.id), next: () => { if (step()?.want === "next" && !ui.busy) { snd.play("tap"); advance(); paint(); } }, showme: () => { if (!ui.busy) showMe(); }, skiptut: () => endTutorial() })[a]?.();
}
// A tap that began on a card or the board must not press a button that has just moved under the finger, as when the last card is played and the hand closes up.
let began = null; document.addEventListener("pointerdown", e => { began = e.target.closest?.("#hand,#board") || null; }, true);
document.addEventListener("click", e => { if (dlg.contains(e.target) || (e.detail && began && !began.contains(e.target))) return; const b = e.target.closest("[data-a]"); if (b && !b.disabled && !early(e)) click(b.dataset.a, b); });
$("skip").addEventListener("click", e => { if (early(e)) return; hurry = performance.now(); skip(); });

// Hand: tap to pick, or drag the piece onto the board. The square under the piece is the one that counts.
// By touch the piece floats LIFT squares away from the finger, so a thumb never covers it: straight above it, or sideways to the side away from the hand.
// It keeps that distance exactly. Only its first GLIDE thousandths of a second, on the way there, are for show. A mouse or pen drags right under the pointer.
const wide = () => innerWidth > innerHeight, LIFT = 1.3, GLIDE = 90;
let ghost = null; const unghost = () => { if (ghost) { cancelAnimationFrame(ghost.raf); ghost.el.remove(); } ghost = null; };
const lift = () => { const h = $("hand").getBoundingClientRect(), S = view.S * LIFT; return h.top + h.height / 2 > view.by + view.bw ? [0, -S] : [h.left > view.bx ? -S : S, 0]; };
function float() { // draws the piece in the air
  const g = ghost, k = g.still ? 1 : Math.min(1, (performance.now() - g.t0) / GLIDE), f = k * (2 - k); g.el.style.left = g.x + g.off[0] * f + "px"; g.el.style.top = g.y + g.off[1] * f + "px"; cancelAnimationFrame(g.raf); if (k < 1) g.raf = requestAnimationFrame(float);
}
// Where the held piece is, and which square that means: -1 for none. z: the drag.
function hold(e, z) {
  const touch = e.pointerType === "touch";
  if (!ghost) { const el = document.createElement("canvas"), id = ui.any || run.s.hand[ui.sel], w = Math.round(view.S * 0.84); el.id = "ghost"; el.width = el.height = 192; el.style.width = el.style.height = w * 1.2 + "px"; if (R.isAction(id)) mini(el.getContext("2d"), id, 96, 96, 170); else D.glass(el.getContext("2d"), id, 96, 96, 160, { signs: set.signs }); ghost = { el, off: touch ? lift() : [0, 0], t0: performance.now(), still: !touch || set.still }; B.append(el); }
  ghost.x = e.clientX; ghost.y = e.clientY; float();
  const cell = touch ? view.near(e.clientX + ghost.off[0], e.clientY + ghost.off[1], z.cell, ghost.off) : view.hit(e.clientX, e.clientY);   // let go off the board and it returns to the hand
  if (touch && cell >= 0 && cell !== z.cell) buzz(6); z.cell = cell; finger = touch; steer(cell);
}
function slide(e, z) { // a piece dragged out of the hand
  if (!z.on) { if (Math.hypot(e.clientX - z.x, e.clientY - z.y) < 14) return; z.on = true; if (ui.sel !== z.i) choose(z.i, true); if (ui.sel !== z.i) { ui.slide = null; return; } }
  hold(e, z);
}
$("hand").addEventListener("pointerdown", e => { const c = e.target.closest(".card"); if (!c || ui.busy || ui.slide?.on || press?.on) return; ui.kbd = false; const z = ui.slide = { id: e.pointerId, i: +c.dataset.i, x: e.clientX, y: e.clientY, cell: -1, on: false }; clearTimeout(peekT); if (e.pointerType === "touch" && !tut) peekT = setTimeout(() => { if (ui.slide !== z || z.on || ui.busy || dlg.open) return; const g = run.s.hand[z.i]; ui.slide = null; buzz(15); if (g) bigCard(g); }, 480); $("hand").setPointerCapture(e.pointerId); });
$("hand").addEventListener("pointermove", e => { const z = ui.slide; if (z && z.id === e.pointerId) slide(e, z); });
// A mouse resting on a card, or on glass on the board, shows it large.
let calmTill = 0; const peekAt = (g, wait) => { clearTimeout(peekT); if (g && performance.now() < calmTill) return; peekT = setTimeout(() => { if (peek === g || !run || B.dataset.screen !== "game") return; peek = g; if (ui.sel < 0 && !ui.busy) info(); }, wait); };
$("hand").addEventListener("pointerover", e => { const c = e.target.closest(".card:not(.held)"); if (e.pointerType === "mouse" && !tut) peekAt(c ? run.s.hand[+c.dataset.i] : null, c ? 90 : 160); });
$("hand").addEventListener("pointerleave", e => { if (e.pointerType === "mouse" && !tut) peekAt(null, 160); });
let finger = false;   // true while a finger, not a mouse, is holding a piece in the air
function steer(i) { // shows the marker, the piece and the light's new path
  if (i < 0) { view.mark(null); view.show(shown(run.s), run.s.area, R.simulate(run.s)); return; } const card = run.s.hand[ui.sel], g = ui.any || (card === "any" ? null : card), deed = R.isAction(card), ok = deed ? !R.ACTIONS[card].on || R.canAct(run.s, card, i) : R.canPlace(run.s, i, g || "any"), big = !!finger; if (deed) { view.mark({ i, ok, big }); const n = ok && card !== "whistle" && R.act(run.s, R.ACTIONS[card].on ? ["a", ui.sel, i] : ["a", ui.sel]); if (n) view.aim(R.simulate(n)); return; } if (view.marker?.i === i && view.marker.glass === g && !!view.marker.big === big) return; view.mark({ i, glass: g, ok, big, over: !!run.s.board.cells[i] });
  if (ok && g) { const n = R.act(run.s, card === "any" ? ["p", ui.sel, i, g] : ["p", ui.sel, i]); if (n) { view.aim(R.simulate(n)); } }
}
const drop = e => { const z = ui.slide; if (!z || z.id !== e.pointerId) return; if (e.type === "pointerup") slide(e, z); finger = false; ui.slide = null; unghost(); if (!z.on) { if (e.type === "pointerup") choose(z.i); return; } const i = z.cell; view.mark(null); if (e.type === "pointerup" && i >= 0 && put(i)) return; refresh(); };
// Undo held down takes back the whole shot.
let undoT = 0, undone = false; $("acts").addEventListener("pointerdown", e => { undone = false; clearTimeout(undoT); if (e.target.closest(".undo") && !ui.busy && !step()) undoT = setTimeout(() => { if (run?.s.turn.length > 1) { undone = true; undo(true); } }, 520); });
for (const k of ["pointerup", "pointercancel", "pointerleave"]) $("acts").addEventListener(k, () => clearTimeout(undoT)); $("acts").addEventListener("click", e => { if (undone && e.target.closest(".undo")) { undone = false; e.stopPropagation(); } });
$("hand").addEventListener("pointerup", drop); $("hand").addEventListener("pointercancel", drop);
// A quick flick must not count as a scroll, or the browser swallows the next tap.
for (const id of ["hand", "board"]) $(id).addEventListener("touchmove", e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
let press = null; const board = { peek: null };
$("board").addEventListener("pointerdown", e => { if (ui.busy) return; ui.kbd = false; $("board").setPointerCapture(e.pointerId); press = { id: e.pointerId, i: view.hit(e.clientX, e.clientY), x: e.clientX, y: e.clientY }; if (ui.sel >= 0) steer(press.i); });
const hover = (e, i) => { if (e.pointerType === "touch" || press || ui.slide || ui.busy || ui.kbd || ui.sel < 0) return; if (i >= 0 || view.marker) steer(i); };
$("board").addEventListener("pointerleave", e => { hover(e, -1); if (e.pointerType === "mouse" && !tut && peek) peekAt(null, 160); });
$("board").addEventListener("pointermove", e => {
  if (e.pointerType === "mouse" && !tut && !press && ui.sel < 0 && !ui.busy) { const c = run.s.board.cells[view.hit(e.clientX, e.clientY)], g = c?.glass ? R.nameOf(c) : null; if (g !== board.peek) { board.peek = g; peekAt(g, g ? 200 : 160); } }
  hover(e, view.hit(e.clientX, e.clientY)); const z = press; if (!z || z.id !== e.pointerId || ui.sel < 0) return;
  if (e.pointerType !== "touch") { const i = view.hit(e.clientX, e.clientY); if (i !== z.i) { z.i = i; steer(i); } return; }
  if (!z.on) { if (Math.hypot(e.clientX - z.x, e.clientY - z.y) < 14 || view.near(e.clientX, e.clientY, z.i, [0, 0]) === z.i) return; z.on = true; z.cell = -1; }   // a finger that leaves the square it tapped is dragging
  hold(e, z);
});
$("board").addEventListener("pointerup", e => { const z = press; if (!z || z.id !== e.pointerId) return; if (z.on) hold(e, z); press = null; finger = false; unghost(); view.mark(null); if (z.on) { if (z.cell < 0 || !put(z.cell)) refresh(); } else if (z.i >= 0) tapCell(z.i); else refresh(); });
$("board").addEventListener("pointercancel", () => { press = null; finger = false; unghost(); view.mark(null); refresh(); });
document.addEventListener("contextmenu", e => { if (!e.target.closest("input,.code")) e.preventDefault(); });

/* ---------- Keyboard, D-pad and TV remote ---------- */
const focusHand = () => { // in the tutorial, goes to whatever comes next
  const q = step(); if (q?.want === "next") return $("info").querySelector("button")?.focus(); if (q?.want === "fire") return $("acts").querySelector(".fire").focus(); if (q?.cell !== undefined) { ui.cur = q.cell; return toBoard(); }
  ($("hand").querySelector(".card") && !allSet(run.s) ? $("hand").querySelector(R.waiting(run.s) >= 0 ? `.card[data-i="${R.waiting(run.s)}"]` : ".card") : $("acts").querySelector(".fire")).focus();
};
function toBoard() { $("board").focus(); showCursor(); }
function showCursor() { if (ui.sel >= 0) steer(ui.cur); else view.mark({ i: ui.cur, ok: true }); say(cellName(ui.cur)); }
$("board").addEventListener("blur", () => { if (ui.kbd && run && !ui.busy) { view.mark(null); if (B.dataset.screen === "game") view.show(shown(run.s), run.s.area, R.simulate(run.s)); } });
function moveFocus(d) { // goes to the nearest button in that direction
  const root = dlg.open ? dlg : B.dataset.screen === "title" ? $("title") : $("game"), all = [...root.querySelectorAll("button,a,input,#board")].filter(e => !e.disabled && e.offsetParent !== null && e.parentElement.id !== "board"), cur = document.activeElement; if (!all.includes(cur)) return (all.find(e => e.closest(".big3")) || all[0])?.focus();
  const a = cur.getBoundingClientRect(), cx = a.left + a.width / 2, cy = a.top + a.height / 2, dx = R.DX[d], dy = R.DY[d]; let best = null, bs = 1e9;
  // Up and down in a window: first what is in its scrolling part, then scrolling, then the buttons above and below it.
  const sb = dlg.open && dy && $("sb"), more = sb && (dy > 0 ? sb.scrollTop + sb.clientHeight < sb.scrollHeight - 2 : sb.scrollTop > 2), near = more && sb.contains(cur) ? all.filter(e => sb.contains(e)) : all;
  for (const e of near) { if (e === cur) continue; const b = e.getBoundingClientRect(), x = b.left + b.width / 2 - cx, y = b.top + b.height / 2 - cy, along = x * dx + y * dy, edge = dx ? (dx > 0 ? b.left - a.right : a.left - b.right) : (dy > 0 ? b.top - a.bottom : a.top - b.bottom); if (along <= 2 || edge < -Math.min(a.height, b.height) * 0.6) continue; const over = dx ? Math.max(0, Math.max(a.top, b.top) - Math.min(a.bottom, b.bottom)) : Math.max(0, Math.max(a.left, b.left) - Math.min(a.right, b.right)), side = Math.abs(dx ? y : x), score = Math.max(0, edge) + over * 3 + side * 0.15; if (score < bs) { bs = score; best = e; } }
  if (more && !(best && sb.contains(best))) return sb.scrollBy({ top: dy * sb.clientHeight * 0.6, behavior: set.still ? "auto" : "smooth" });
  if (best) { best.focus(); best.scrollIntoView?.({ block: "nearest" }); if (best.id === "board") showCursor(); }
}
document.addEventListener("keydown", e => {
  const k = e.key, typing = e.target.matches?.("input[type=text]"), d = { ArrowRight: 0, ArrowDown: 1, ArrowLeft: 2, ArrowUp: 3 }[k]; if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (typing) { if (k === "Enter") { dlg.querySelector(".btn.go")?.click(); e.preventDefault(); } if (d !== 1 && d !== 3) return; }
  if (!$("skip").hidden) { if (["Enter", " ", "Escape"].includes(k) || d !== undefined) { e.preventDefault(); if (!e.repeat) skip(); } return; }
  if (e.repeat && (k === "Enter" || k.length === 1)) { e.preventDefault(); return; }   // holding a key down counts once
  if (d !== undefined) {
    if (e.target.matches?.("input[type=range]") && d % 2 === 0) return; ui.kbd = true; e.preventDefault();
    if (document.activeElement === $("board") && !dlg.open) { const x = ui.cur % R.SIZE + R.DX[d], y = Math.floor(ui.cur / R.SIZE) + R.DY[d]; if (R.inside(x, y)) { ui.cur = R.at(x, y); showCursor(); return; } }
    return moveFocus(d);
  }
  if ((k === "Enter" || k === " ") && document.activeElement === $("board") && !dlg.open) { e.preventDefault(); ui.kbd = true; const had = ui.sel >= 0; tapCell(ui.cur); if ((step() || (had && ui.sel < 0)) && !dlg.open) focusHand(); else if (!dlg.open) toBoard(); return; }
  if ((k === "Enter" || k === " ") && e.target.closest?.(".card")) { e.preventDefault(); ui.kbd = true; choose(+e.target.closest(".card").dataset.i); if (ui.sel >= 0 && !dlg.open) toBoard(); return; }
  if (k === "Escape" || k === "GoBack" || k === "BrowserBack") { if (dlg.open) { if (!leaveStory() && !locked) closeSheet(); } else if (B.dataset.screen === "game") { if (ui.sel >= 0 || ui.aim) { clearSel(); paint(); } else menu(); } e.preventDefault(); return; }
  if (dlg.open || B.dataset.screen !== "game" || ui.busy) return; const l = k.toLowerCase();
  if (k >= "1" && k <= "5") { const c = $("hand").querySelectorAll(".card:not(.held):not(.spare)")[k - 1]; if (!c) return; ui.kbd = true; choose(+c.dataset.i); if (ui.sel >= 0 && !dlg.open) toBoard(); } else if (l === "f" || l === "а") fire(); else if (l === "s" || l === "ы") swap(); else if (l === "u" || l === "г") undo();
});
document.addEventListener("pointerdown", () => { ui.kbd = false; snd.start(); }, true);

/* ---------- Start ---------- */
const ALL_PICS = [...lampPics, ...T.trainPics, ...finalePics, medalLamp, medalEndless, yardMap, steel, planks, digits, digitsHot, digitsJewel, ...burstPics, climbPic, medalFinal, medalMainspring, ...cardPics, icoWatch, icoLantern, icoPrism, icoTools, shopPic, mapPic, ...placePics, ...bossPics, lostPic, ...storyPics];
let rz; const onSize = () => { clearTimeout(rz); rz = setTimeout(() => { if (B.dataset.screen === "game") { place(); if (!ui.busy) { paint(); } } else fit($("nav")); if (dlg.open) { fit(dlg); snug(); foeSync(); if (ui.map) { drawMap(ui.map); lookAt(ui.map.at); } } }, 60); };
addEventListener("resize", onSize); addEventListener("orientationchange", onSize);
document.addEventListener("visibilitychange", () => { snd.sleep(document.hidden); if (document.hidden) voices.stop(); if (document.hidden) keepNow(); });
/* ---------- The Android app (window.BFNative): see android/ ---------- */
// Safe screen edges, in the order top, right, bottom, left. The app calls this again whenever they change.
window.BFsafe = text => { const q = String(text ?? "").split(","); if (q.length !== 4 || q.some(v => !(+v >= 0))) return; ["--st", "--sr", "--sb", "--sl"].forEach((k, i) => document.documentElement.style.setProperty(k, q[i] + "px")); onSize(); };
if (window.BFNative?.safe) window.BFsafe(window.BFNative.safe());
// Android's Back: closes what is open, or goes from an order to the title. False means that there is nothing left to close, so the app may leave.
window.BFback = () => {
  if (scene || !$("skip").hidden) { skip(); return true; }
  if (dlg.open) { if (leaveStory()) return true; if (dlg.classList.contains("who")) { on.do(); return true; } if (!locked) { closeSheet(); return true; } if (B.dataset.screen !== "game") return false; title(); return true; }   // the run is saved after every move
  if (B.dataset.screen !== "game") return false; if (ui.sel >= 0 || ui.aim) { letGo(); clearSel(); paint(); } else title(); return true;
};
// The hand reaches the sides of the screen, where Android listens for its Back swipe. This tells it which strip to leave alone.
function guardHand() { if (!window.BFNative?.edges) return; const h = $("hand").getBoundingClientRect(), on = B.dataset.screen === "game" && h.height > 0; window.BFNative.edges(on ? Math.round(h.top) - 8 : 0, on ? Math.round(h.bottom) + 8 : 0); }
// A new day: refresh the title so the daily button is right.
document.addEventListener("visibilitychange", () => { if (!document.hidden && B.dataset.screen === "title" && !dlg.open) title(); });
const load = () => { const r = store.get("run", null); run = null; if (goodRun(r, R.RULES_VERSION)) run = r; else if (run = carryOver(r, R.RULES_VERSION)) saveRun(); if (!run && store.get("aside", null)) shelve(); }; load();
// The game open twice, in two tabs: the one played last is right, so the other goes home and picks up from there. Otherwise a run could count twice.
addEventListener("storage", e => { if (tut || (e.key !== null && e.key !== "bf.run")) return; load(); titleNow(); });
if (!record("told").open) picture(storyPics[0]);
if (record("world").km === undefined) saveWorld(world());   // distance from the runs before it was counted
if (record("world").eng === undefined) { const w = world(); w.eng = pastEngines(store.get("bestEntry", null)); saveWorld(w); }   // the one engine that is known from before 3.2
B.classList.toggle("quick", quick()); applySet(); document.fonts?.load('400 20px "Yeseva One"', "AЯé").catch(() => { }); document.fonts?.ready.then(() => { if (B.dataset.screen === "game") { if (!ui.busy) paint(); else fit($("game")); } else fit($("nav")); }); titleNow();
const direct = quick() || window.BFdirect; if (!direct) intro();
// Those who had every lamp part before 3.0 see the finished lamp once.
const lampLate = () => { if (world().powers.length === R.POWERS.length && !record("told").lamp && record("told").open) lampWhole(); }; if (direct) { if (!quick()) lampLate(); } else opened = lampLate;

addEventListener("load", () => setTimeout(() => savePics(ALL_PICS).then(() => saveVoices()), 6000)); addEventListener("online", () => savePics(ALL_PICS).then(() => saveVoices()));   // after the first screens have had the connection to themselves
Online.init(window.BFNative ? "https://markfourman.github.io/bright-freight/online.json" : "online.json").then(ok => { if (ok) Online.flush().catch(() => { }); });
try { if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol) && !window.BFNative) navigator.serviceWorker.register("sw.js").catch(() => { }); } catch { }   // some frames refuse even the question
window.BF = { foe, voices, get ready() { return performance.now() >= calmed; }, get scene() { return !!scene; }, cellName, get angry() { return raging(run.s); }, snd, get run() { return run; }, get tut() { return tut; }, step, view, R, ui, t, paint: () => paint() };   // for the browser tests
