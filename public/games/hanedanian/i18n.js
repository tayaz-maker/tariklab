// The reader's language and the sentences built from it. The portal owns the
// choice (localStorage "tariklab.language"); this layer only reads it. Texts
// live in text-tr.js, text-en.js and text-pl.js, all written by hand.
import tr from "./text-tr.js";
import en from "./text-en.js";
import pl from "./text-pl.js";

const STORAGE_KEY = "tariklab.language";
const BOOKS = { tr, en, pl };

const reader = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) || "tr";
  } catch {
    return "tr";
  }
};
export const getLang = () => (reader() in BOOKS ? reader() : "tr");

const flat = new Map();
function dictionary(lang) {
  if (!flat.has(lang)) {
    const out = new Map();
    const walk = (node, path) => {
      for (const [key, value] of Object.entries(node)) {
        const full = path ? `${path}.${key}` : key;
        if (typeof value === "string") out.set(full, value);
        else if (value && typeof value === "object") walk(value, full);
      }
    };
    walk(BOOKS[lang], "");
    flat.set(lang, out);
  }
  return flat.get(lang);
}
/** Every sentence of a language, by its full key. Used by the tests as well. */
export const allTexts = (lang) => dictionary(lang);

/* ---- Turkish endings: chosen by the last vowel and the last letter of a name ---- */
// Compound names that already carry a possessive take an n: Kurtboğazı'na, Kutluoğlu'nu.
const COMPOUND = /(?:önü|bağı|deresi|geçidi|boğazı|dibi|dağı|ini|çayırı|yolu|burnu|oğlu)$/;
export function trSuffix(word, kind) {
  const w = String(word).toLocaleLowerCase("tr").replace(/[^a-zçğıöşü]/g, ""),
    vowels = w.match(/[aeıioöuü]/g),
    last = vowels ? vowels[vowels.length - 1] : "a",
    end = w.slice(-1);
  const back = "aıou".includes(last),
    round = "oöuü".includes(last),
    open = "aeıioöuü".includes(end),
    hard = "fstkçşhp".includes(end) && end !== "";
  const a = back ? "a" : "e",
    i = back ? (round ? "u" : "ı") : round ? "ü" : "i";
  if (COMPOUND.test(w)) {
    if (kind === "i") return `n${i}`;
    if (kind === "e") return `n${a}`;
    if (kind === "de") return `nd${a}`;
    if (kind === "den") return `nd${a}n`;
  }
  if (kind === "i") return (open ? "y" : "") + i;
  if (kind === "e") return (open ? "y" : "") + a;
  if (kind === "de") return (hard ? "t" : "d") + a;
  if (kind === "den") return `${hard ? "t" : "d"}${a}n`;
  if (kind === "in") return `${open ? "n" : ""}${i}n`;
  if (kind === "le") return `${open ? "y" : ""}l${a}`;
  return "";
}

/** Fills {name}, in Turkish {name|ending}, in English {n?year:years}. Unknown names stay visible for the tests. */
export function fill(text, params = {}, lang = getLang()) {
  const counted = text.replace(/\{(\w+)\?([^:{}]*):([^{}]*)\}/g, (all, key, one, many) => (params[key] === undefined || params[key] === null ? all : String(params[key]) === "1" ? one : many));
  return counted.replace(/\{(\w+)(?:\|(\w+))?\}/g, (all, key, ending) => {
    const value = params[key];
    if (value === undefined || value === null) return all;
    return ending && lang === "tr" ? `${value}'${trSuffix(value, ending)}` : String(value);
  });
}

export function t(key, params) {
  const lang = getLang(),
    text = dictionary(lang).get(key) ?? dictionary("en").get(key) ?? dictionary("tr").get(key);
  if (text === undefined) return key;
  return params ? fill(text, params, lang) : text;
}
export const has = (key) => dictionary(getLang()).has(key);
/** Plain lists, such as the help rows. */
export const list = (key) => key.split(".").reduce((node, part) => node?.[part], BOOKS[getLang()]) || [];

const LOCALES = { tr: "tr-TR", en: "en-GB", pl: "pl-PL" };
export const num = (n) => Math.round(n).toLocaleString(LOCALES[getLang()]);
/** Changes carry their sign: +4, −3. */
export const signed = (n) => (Math.round(n) > 0 ? "+" : Math.round(n) < 0 ? "−" : "±") + num(Math.abs(n));
export const dateText = (ms) => new Date(ms).toLocaleString(LOCALES[getLang()], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** Calls back when the portal changes the language. */
export function installLanguage(onChange) {
  let now = getLang();
  document.documentElement.lang = now;
  const refresh = (event) => {
    if (event.type === "storage" && event.key && event.key !== STORAGE_KEY) return;
    if (getLang() === now) return;
    now = getLang();
    document.documentElement.lang = now;
    onChange(now);
  };
  window.addEventListener("storage", refresh);
  window.addEventListener("tlab-language", refresh);
}
