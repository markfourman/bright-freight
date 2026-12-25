// Rude-word filter for leaderboard names. Carried over from Crossdock Arcade.
// The word lists are stored scrambled so nobody has to read them here.
const rot = s => s.replace(/[a-z]/g, c => String.fromCharCode((c.charCodeAt(0) - 84) % 26 + 97));   // the list is stored scrambled so nobody has to read it here
const FILTER = (() => {
  const inside = rot("shpx fuvg phag avttre avttn snttbg zbgureshpx qvyqb oybjwbo unaqwbo wrexbss tnatonat cbeauho juber fyhg ovgpu nffubyr nefrubyr ohyyfuvg qvpxurnq pbpxfhpx furznyr crqbcuvyr cnrqbcuvyr fuvgurnq").split(" "), endings = rot("snt jnax encr wvmm ergneq").split(" "), exact = rot("fuvggl nff wnpxnff qhzonff nffjvcr sntt snttl qlxr genaal puvax fcvp xvxr tbbx jrgonpx cnxv ornare pbba tbyyvjbt fcnfgvp ubzb wnc lvq jbt pbpx cevpx qvpxf chffl chffvrf phz phzzvat gvgf gvggvrf gvggl obbo obbovr cravf intvan nany nahf cbea cbeab uragnv frk frkl ubeal zvys encvat encvfg crqb cnrqb anmv uvgyre xlf gubg obyybpxf frzra gjng dhrrs chgnva chgr chgrf fnybcr pbaaneq pbaanffr raphyr raphyre raphyrr avdhre avdhr agz pbhvyyr pbhvyyrf zreqr ongneq sqc crqr gncrggr tbhvar obhtabhyr lbhcva punggr oenayre oenayrhe oenayrhfr fnynhq").split(" ");
  const flex = w => w.replace(/(.)\1*/g, (m, c) => c + "{" + m.length + ",}");   // "fuuuck" counts too, but double letters must really be double
  return { inside: new RegExp(inside.map(flex).join("|")), whole: new RegExp("^(?:(?:" + endings.map(flex).join("|") + ")(?:s|es|d|ed|er|ers|ing|y)?|(?:" + exact.map(flex).join("|") + ")(?:s|es)?)$") };
})();
/* Russian: the same idea, with its own scrambled lists. */
const rotC = s => s.replace(/[а-я]/g, c => String.fromCharCode((c.charCodeAt(0) - 0x430 + 16) % 32 + 0x430));
const RUDE_RU = new RegExp("(?:" + rotC("яшчф ьгфръ ьгфшы ьгфючт яшфюа яшфра яхфхарбв урэфюэ иыое чрыгя фаюз эшууха").split(" ").join("|") + ")|^(?:" + rotC("сып(?:$|ф|в)") + "|" + rotC("(?:чр|эр|яю|тл|г|фю|ю|юв|ювк|арчк|арчм|бк|яаю|яхах|эхфю|фюысю)?хс(?:$|р|г|ы|ш|ю|э|х)") + "|" + rotC("(?:эр|яю|ю|эш|фю)?ег(?:щ|х|п|ш|о)") + "|" + rotC("(?:бгъ(?:р|ш|г|ющ)|цшф(?:л|р|ют)?|яхфшъ(?:ш|р)?|ьрэфр)") + "$)");
const plainRu = w => w.toLowerCase().replace(/ё/g, "е").replace(/[^а-я]/g, "").replace(/(.)\1{2,}/g, "$1");
const FINE = /^(scunthorpe|snigger|rapp|shit(t?ake|tah|tim)|mishit|(annals?|spices|japes|hommos)$)/;   // innocent words that look like others
const plain = (w, i) => w.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[013457@$!|+]/g, c => ({ 0: "o", 1: i, 3: "e", 4: "a", 5: "s", 7: "t", "@": "a", $: "s", "!": "i", "|": i, "+": "t" })[c]).replace(/[^a-z]/g, "");
const isRude = w => /[а-яё]/i.test(w) ? RUDE_RU.test(plainRu(w)) : /[a-z]/i.test(w) && ["i", "l"].some(i => { const p = plain(w, i); return !FINE.test(p) && (FILTER.inside.test(p) || FILTER.whole.test(p)); });   // "455" is a score, not a word
const starred = w => w.replace(/[^\s.,!?;:]/g, "*");
export function clean(text) { // words, then letters spaced out one by one
  return String(text).replace(/\S+/g, w => isRude(w) || w.split(/[-/,.]+/).some(isRude) ? starred(w) : w).replace(/(?:^|\s)\S(?:\s+\S){2,}(?=\s|$)/g, m => isRude(m) ? starred(m) : m);
}
// Blank-looking characters, ones that flip the text around, and piles of accents.
const HIDDEN = /[\p{Cc}\p{Zl}\p{Zp}\u115f\u1160\u200b\u200c\u200e\u200f\u202a-\u202e\u2060-\u2069\u3164\ufeff\uffa0]|\p{M}{3}/u;
export const nameOk = text => { const t = String(text).trim(); return t.length >= 1 && t.length <= 14 && /[\p{L}\p{N}\p{Extended_Pictographic}]/u.test(t) && !HIDDEN.test(t) && clean(t) === t; };
