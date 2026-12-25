import en from "./lang/en.js";
import fr from "./lang/fr.js";
import ru from "./lang/ru.js";
export const LANGS = { en, fr, ru };
let now = "en";
export const lang = () => now;
export function setLang(l) { now = LANGS[l] ? l : "en"; }
export function guessLang(list) { for (const l of list || []) { const k = String(l).slice(0, 2).toLowerCase(); if (LANGS[k]) return k; } return "en"; }
export function t(key, a, b, c, d) {
  const s = LANGS[now][key] ?? en[key] ?? key;
  return s.replace(/\{([abcd])\}/g, (_, k) => ({ a, b, c, d })[k]);
}
export const num = n => Number(n).toLocaleString({ en: "en-CA", fr: "fr-CA", ru: "ru-RU" }[now]);
