// Turkish endings for names, so that a sentence made at run time reads as if somebody had written it.
const low = (s: string): string => s.toLocaleLowerCase("tr");
const VOWELS = "aıoueiöü";
const lastVowel = (s: string): string => [...low(s)].filter((ch) => VOWELS.includes(ch)).pop() ?? "e";
const open = (s: string): boolean => VOWELS.includes(low(s).slice(-1));
const four: Record<string, string> = { a: "ı", ı: "ı", e: "i", i: "i", o: "u", u: "u", ö: "ü", ü: "ü" };

/** To somebody: "Rıza Usta'ya", "Songül'e", "Nurettin Bey'e". */
export const dative = (t: string): string => `${t}'${open(t) ? "y" : ""}${"aıou".includes(lastVowel(t)) ? "a" : "e"}`;
/** Somebody's: "Rıza Usta'nın", "Songül'ün", "Nurettin Bey'in". */
export const genitive = (t: string): string => `${t}'${open(t) ? "n" : ""}${four[lastVowel(t)]}n`;
/** Somebody, as the one it is done to: "Rıza Usta'yı", "Songül'ü", "Tarık'ı". */
export const accusative = (t: string): string => `${t}'${open(t) ? "y" : ""}${four[lastVowel(t)]}`;
/** At a clock time: "18:30'da", "12:00'de", "19:40'ta"; the ending follows how the number is said. */
export function atTime(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number),
    n = m || h,
    // the last word of the number: units, or the round ten when there are none
    unit = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"][n % 10],
    ten = ["sıfır", "on", "yirmi", "otuz", "kırk", "elli"][Math.floor(n / 10)],
    word = unit || ten,
    hard = "çfhkpsşt".includes(word.slice(-1));
  return `${hhmm}'${hard ? "t" : "d"}${"aıou".includes(lastVowel(word)) ? "a" : "e"}`;
}
