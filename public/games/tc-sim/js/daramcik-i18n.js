// @ts-nocheck — plain ES module copied byte-for-byte into static games; covered by scripts/daramcik-pack.test.mjs.
// Daramcık paketinin metinlerini [Türkçe, English, Polski] tablosuyla çevirir. Boardworld'ün
// çeviri motoruyla aynı kuralları izler: önce tam eşleşme, sonra {ad} desenleri, sonra " · " ve
// cümle sınırlarından bölüp parça parça çeviri. Oyun durumuna dokunmaz.
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const NUMERIC_AFTER = /^(?:\s+(?:TL|dk|dakika|saat|gün|kg|gr|adet|kişi|puan)\b)/;

export function createLocalizer(table) {
  const cache = new Map();
  function build(lang) {
    const col = lang === "pl" ? 2 : 1;
    const dict = new Map();
    const patterns = [];
    for (const row of table) {
      const [key, target] = [row[0], row[col]];
      if (!/\{\w+\}/.test(key)) {
        if (!dict.has(key)) dict.set(key, target);
        continue;
      }
      const parts = key.split(/(\{\w+\})/);
      const names = [];
      const source = parts
        .map((part, i) => {
          if (!/^\{\w+\}$/.test(part)) return escape(part);
          names.push(part.slice(1, -1));
          return NUMERIC_AFTER.test(parts[i + 1] || "") || /[%]$/.test(parts[i - 1] || "") ? "([+−-]?\\d[\\d., \\u00a0]*)" : "(.+)";
        })
        .join("");
      patterns.push({ regex: new RegExp(`^${source}$`), names, target, size: key.replace(/\{\w+\}/g, "").length, numeric: parts.map((p, i) => NUMERIC_AFTER.test(parts[i + 1] || "")) });
    }
    patterns.sort((a, b) => b.size - a.size);
    return { dict, patterns, values: new Set(dict.values()) };
  }
  const number = (lang, text) => {
    if (!/^[+−-]?(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d+)?$/.test(text)) return text;
    const n = Number(text.replaceAll(".", "").replace(",", ".").replace("−", "-"));
    const digits = text.includes(",") ? Math.min(3, text.split(",")[1].length) : 0;
    return n.toLocaleString(lang === "pl" ? "pl-PL" : "en-GB", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  };
  function translate(lang, cat, raw, depth) {
    const text = String(raw ?? "").trim().replace(/\s+/g, " ");
    if (!text || cat.values.has(text)) return raw;
    let out = cat.dict.get(text);
    const amount = /^([+−-]?\d[\d.,]*) TL$/.exec(text);
    if (out === undefined && amount) out = `${number(lang, amount[1])} TL`;
    if (out === undefined && depth < 6)
      for (const p of cat.patterns) {
        const m = p.regex.exec(text);
        if (!m) continue;
        out = p.target;
        p.names.forEach((name, i) => {
          const value = m[i + 1];
          const isNumber = /^[+−-]?\d[\d., \u00a0]*$/.test(value);
          out = out.replaceAll(`{${name}}`, isNumber ? number(lang, value.trim()) : translate(lang, cat, value, depth + 1));
        });
        break;
      }
    if (out === undefined && depth < 5) {
      const punct = text.match(/^(.+?)([.!?])$/);
      if (punct && cat.dict.has(punct[1])) out = cat.dict.get(punct[1]) + punct[2];
      if (out === undefined) {
        const parts = text.split(/( · | → | \/ |(?<=[.!?])\s+)/);
        if (parts.length > 1) out = parts.map((part, i) => (i % 2 ? part : translate(lang, cat, part, depth + 1))).join("");
      }
    }
    return out === undefined ? raw : String(raw).replace(String(raw).trim(), out);
  }
  return (text, lang) => {
    if (lang !== "en" && lang !== "pl") return text;
    if (!cache.has(lang)) cache.set(lang, build(lang));
    return translate(lang, cache.get(lang), text, 0);
  };
}
