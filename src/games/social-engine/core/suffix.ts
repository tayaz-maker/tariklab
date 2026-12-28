// Turkish endings for names, so that a sentence made at run time reads as if somebody had written it. A name may be
// anybody's: the ending follows how its last word is said aloud, whatever it is written with.
const low = (s: string): string => s.toLocaleLowerCase("tr");
const VOWELS = "aıoueiöü";
const UNITS = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"];
const TENS = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"];

/** The last word of a whole number as it is read out: 7 yedi, 40 kırk, 300 yüz, 25000 bin. */
function lastSaid(n: number): string {
  if (!n) return "sıfır";
  return UNITS[n % 10] || TENS[Math.floor(n / 10) % 10] || (Math.floor(n / 100) % 10 ? "yüz" : n % 1e6 ? "bin" : n % 1e9 ? "milyon" : "milyar");
}
/** The end of a name as an ear hears it: "Hân" is han, "J" is je, "Mary" is mari, "Can 7" is yedi. */
function heard(t: string): string {
  const word = low(t.normalize("NFC")).replace(/[^\p{L}\p{N}]+/gu, " ").trim().split(" ").pop() ?? "",
    figures = /[0-9]+$/.exec(word);
  if (figures) return lastSaid(Number(figures[0].slice(-12)));
  const plain = [...word].map((ch) => ("öüçşğı".includes(ch) ? ch : ch === "ł" ? "l" : ch.normalize("NFD").replace(/\p{M}/gu, ""))).join("");
  if (!/[a-zçğıöşü]$/.test(plain)) return "en"; // a script the rules know nothing about, or no letter at all
  if (![...plain].some((ch) => VOWELS.includes(ch))) return plain.length > 1 && plain.endsWith("y") ? `${plain.slice(0, -1)}i` : `${plain}e`;
  return /[^aıoueiöü]y$/.test(plain) ? `${plain.slice(0, -1)}i` : plain;
}
const lastVowel = (s: string): string => [...s].filter((ch) => VOWELS.includes(ch)).pop() ?? "e";
const open = (s: string): boolean => VOWELS.includes(s.slice(-1));
const two = (s: string): string => ("aıou".includes(lastVowel(s)) ? "a" : "e");
const four = (s: string): string => ({ a: "ı", ı: "ı", e: "i", i: "i", o: "u", u: "u", ö: "ü", ü: "ü" })[lastVowel(s)]!;
const hard = (s: string): string => ("çfhkpsştx".includes(s.slice(-1)) ? "t" : "d");

const to = (h: string): string => `${open(h) ? "y" : ""}${two(h)}`;
/** To somebody: "Rıza Usta'ya", "Songül'e", "Nurettin Bey'e". */
export const dative = (t: string): string => `${t}'${to(heard(t))}`;
/** To a place whose name is itself something's something: "Feneryolu'na"; and at one: "Feneryolu'nda". */
export const dativeOf = (t: string): string => `${t}'n${two(heard(t))}`;
export const locativeOf = (t: string): string => `${t}'nd${two(heard(t))}`;
/** Somebody's: "Rıza Usta'nın", "Songül'ün", "Nurettin Bey'in". */
export const genitive = (t: string): string => `${t}'${open(heard(t)) ? "n" : ""}${four(heard(t))}n`;
/** Somebody, as the one it is done to: "Rıza Usta'yı", "Songül'ü", "Tarık'ı". */
export const accusative = (t: string): string => `${t}'${open(heard(t)) ? "y" : ""}${four(heard(t))}`;
/** With somebody, at a place: "Rıza Usta'da", "Songül'de", "Tarık'ta". */
export const locative = (t: string): string => `${t}'${hard(heard(t))}${two(heard(t))}`;
/** From somebody or somewhere: "Rıza Usta'dan", "Songül'den", "Tarık'tan". */
export const ablative = (t: string): string => `${locative(t)}n`;
/** From a shop or a street: "Çarşı Bakkalı'ndan", "Keten Sokak'tan". A name of two words that ends as something's something has an n in between. */
export function yerden(t: string): string {
  const son = low(t).split(" ").pop()!;
  return t.includes(" ") && /([bcçdfgğhjklmnprstvyz][ıiuü])$/.test(son) && !/^(taksi|kuyu|kapı|mavi|tarihi|yeni|gümrükçü)$/.test(son) ? `${locativeOf(t)}n` : ablative(t);
}
/** "Selin de", "Zofia da": the word that stands by itself goes with whatever is before it as well, and in a line with a name put into it nobody has
 *  looked at that. What is said to somebody ("Merhaba de") is left alone. */
export const dahi = (t: string): string =>
  t.replace(/(\p{Lu}[\p{L}]+) d[ae](?= \p{Ll})/gu, (s, ad: string) => (/^(Merhaba|Evet|Hayır|Selam|Günaydın|Tamam|Olur|Peki|Teşekkürler|Eyvallah)$/.test(ad) ? s : `${ad} d${two(heard(ad))}`));
/** Towards a clock time: "18:30'a", "12:00'ye", "15:05'e". */
export const toTime = (hhmm: string): string => `${hhmm}'${to(said(hhmm))}`;
/** Until a clock time: "18:30'a kadar". */
export const untilTime = (hhmm: string): string => `${toTime(hhmm)} kadar`;
/** The last word of a clock time as it is read out: the minutes, or the hour when there are none. */
function said(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  return lastSaid(m || h);
}
/** At a clock time: "18:30'da", "12:00'de", "19:40'ta"; the ending follows how the number is said. */
export const atTime = (hhmm: string): string => `${hhmm}'${hard(said(hhmm))}${two(said(hhmm))}`;
