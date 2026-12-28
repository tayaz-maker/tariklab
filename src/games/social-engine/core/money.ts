// Money is kept in the lira of 2017 with kuruş as two decimals, and said in the lira of the day (core/prices.ts). In 2017 the two are one,
// and every price is a multiple of 25 kuruş, which a binary float holds exactly, so sums never drift.
import { unit } from "./prices.ts";

/** Where one pays in something else, a sum is said in that (core/para.ts); in lira while this is empty. It follows the map (sim/yer.ts). */
let yerel: ((n: number) => string) | null = null, kur: (() => number) | null = null;
/** `k`: how many of them go to a lira of 2017, for what is typed there. */
export const paraSec = (f: typeof yerel, k: typeof kur = null): void => void ([yerel, kur] = [f, k]);
/** What stands behind a sum that is typed. */
export const birim = (): string => (yerel ? "zł" : "TL");

/** A price as it stands on a label: to the nearest 25 kuruş in 2017; the steps grow with the noughts. */
export function q25(n: number): number {
  const k = unit();
  if (k === 1) return Math.round(n * 4) / 4;
  const v = Math.abs(n * k),
    s = v < 5 ? 0.25 : v < 20 ? 0.5 : v < 100 ? 1 : v < 500 ? 5 : v < 2000 ? 10 : v < 10000 ? 50 : 100;
  return (Math.round((n * k) / s) * s) / k;
}
/** A sum for a button: 100 in 2017, and whatever round sum that has become since. */
export function even(n: number): number {
  const k = unit();
  if (k === 1) return n;
  const v = n * k,
    p = 10 ** Math.floor(Math.log10(v)),
    s = v / p < 2 ? p / 5 : p / 2;
  return (Math.round(v / s) * s) / k;
}
/** A number as somebody typed it: "1.250,50", "1250,5" and "1250.5" are what they look like, and a dot with three figures after it stands
 *  between thousands, as on every label here. */
export function amountOf(text: string): number {
  const t = text.replace(/[₺\s]|TL|zł/gi, "");
  return Number(t.includes(",") || /^[1-9]\d{0,2}(\.\d{3})+$/.test(t) ? t.replace(/\./g, "").replace(",", ".") : t);
}
/** What was typed or read in the lira of the day, in the lira everything is kept in. */
export const typed = (n: number): number => n / (kur?.() ?? unit());

/** A sum of 2017 in the lira of the day: exact while it is still 2017, and after that as people say it, in quarters while it is small and
 *  then in whole lira. */
export function tl(n: number): string {
  return yerel ? yerel(n) : liraya(n);
}
/** The same in lira, wherever one is. */
export function liraya(n: number): string {
  const k = unit();
  if (k === 1) return lira(n);
  const v = n * k;
  return lira(Math.abs(v) < 20 ? Math.round(v * 4) / 4 : Math.round(v));
}
/** The sums written into a sentence, in the lira of the day. For the sentence as it was written, before any other sum is put into it. */
export const priced = (t: string): string => (unit() === 1 && !yerel ? t : t.replace(/₺(\d{1,3}(?:\.\d{3})*|\d+)(?:,(\d\d))?/g, (_, a: string, b?: string) => tl(Number(a.replace(/\./g, "")) + Number(b ?? 0) / 100)));

/** A sum in the lira of its own day, as it was printed: "₺1,50", "₺850", "₺1.100". Turkish separators, kuruş only when there is any. */
export function lira(n: number): string {
  const neg = n < 0,
    kurus = Math.round(Math.abs(n) * 100),
    whole = String(Math.floor(kurus / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, "."),
    frac = kurus % 100;
  return `${neg ? "−" : ""}₺${whole}${frac ? `,${String(frac).padStart(2, "0")}` : ""}`;
}

/** The same where there is little room: from ten million up the kuruş go, from a billion up it is said in words. */
export function tlShort(n: number): string {
  if (yerel) return yerel(n);
  const v = Math.abs(n * unit()),
    say = (of: number, word: string): string => `${n < 0 ? "−" : ""}₺${(Math.floor((v / of) * 100) / 100).toFixed(2).replace(".", ",")} ${word}`;
  return v >= 1e12 ? say(1e12, "trilyon") : v >= 1e9 ? say(1e9, "milyar") : v >= 1e7 ? lira(Math.trunc(n * unit())) : tl(n);
}
/** A count of things: "1", "850", "12.345". */
export const count = (n: number): string => num(Math.round(n), 0);

/** Round to the kuruş. Used wherever a rate, a spread or interest produces fractions. */
export const r2 = (n: number): number => Math.round(n * 100) / 100;

/** A percentage the Turkish way: "%11,4". */
export const pct = (n: number, digits = 1): string => `%${n.toFixed(digits).replace(".", ",")}`;

/** A plain number with Turkish separators and fixed decimals: "3,6512", "90.512". */
export function num(n: number, digits = 2): string {
  const [whole, frac] = Math.abs(n).toFixed(digits).split(".");
  return `${n < 0 ? "−" : ""}${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ".")}${frac ? `,${frac}` : ""}`;
}
