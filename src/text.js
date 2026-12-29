import en from "./lang/en.js";
import fr from "./lang/fr.js";
import ru from "./lang/ru.js";
export const LANGS = { en, fr, ru };
let now = "en";
export const lang = () => now;
export function setLang(l) { now = LANGS[l] ? l : "en"; }
export function guessLang(list) { for (const l of list || []) { const k = String(l).slice(0, 2).toLowerCase(); if (LANGS[k]) return k; } return "en"; }
// Spaces that must not end a line: before : and % and between a number and its unit. French and Russian use them.
const tied = s => now === "en" ? s : s.replace(/ (?=[:%»])/g, "\u00a0").replace(/« /g, "«\u00a0").replace(/(\d) (?=км|km)/g, "$1\u00a0");
export function t(key, a, b, c, d) {
  const up = /^(\w+)\+(_[ds])?$/.exec(key);   // polished glass, such as "mirror+", is described from the plain piece
  if (up) return up[2] === "_d" ? `${t(up[1] + "_d")} ${t("shiny_d")}` : up[2] ? t(up[1] + up[2]) : t("shiny", t(up[1]));
  const s = LANGS[now][key] ?? en[key] ?? key;
  return tied(s.replace(/\{([abcd])\}/g, (_, k) => ({ a, b, c, d })[k]));
}
export const num = n => Number(n).toLocaleString({ en: "en-CA", fr: "fr-CA", ru: "ru-RU" }[now]);
