/** Language of the words that the new screens write themselves (TR is canonical). */
export const dil = () => { const l = globalThis.window?.tlabI18n?.getLang?.(); return l === "en" || l === "pl" ? l : "tr"; };
/** Picks one of three texts for the language on screen. */
export const soz = (tr, en, pl) => { const l = dil(); return l === "en" ? en : l === "pl" ? pl : tr; };
export const sec = (list) => soz(list[0], list[1], list[2]);
/** Text of the game catalogue in the language on screen (English layer; the Polish layer follows it). */
export const katalog = (text) => globalThis.window?.tlabI18n?.phrase?.(text) ?? text;
export const kacir = (text) => String(text ?? "").replace(/[&<>'"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[c]);
const AYLAR = { tr: ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"], en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], pl: ["Styczeń", "Luty", "Marzec", "Kwiecień", "Maj", "Czerwiec", "Lipiec", "Sierpień", "Wrzesień", "Październik", "Listopad", "Grudzień"] };
const KISA = { tr: ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"], en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], pl: ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paź", "lis", "gru"] };
const GUNLER = { tr: ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"], en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], pl: ["niedziela", "poniedziałek", "wtorek", "środa", "czwartek", "piątek", "sobota"] };
/** The real weekday and month of the game's civil date. */
export function tarihParca(iso, language = dil()) {
  const [y, m, d] = String(iso).split("-").map(Number), date = new Date(Date.UTC(y, m - 1, d));
  return { yil: y, ay: AYLAR[language][m - 1], ayKisa: KISA[language][m - 1], ayNo: m, gun: d, gunAdi: GUNLER[language][date.getUTCDay()] };
}
/** Old lira is marked in every language: 188.406 TL (eski), (old), (stare). */
export const paraDili = (text) => String(text).replace(" (eski)", soz(" (eski)", " (old)", " (stare)"));
