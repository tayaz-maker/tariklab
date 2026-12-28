// Other money than lira. Every sum in the game is kept in the lira of 2017 (core/prices.ts); where one pays in something else it is said in that, at the rate of
// the day. A price that belongs to such a place is written in its own money of 2017 (`zl(12)`) and grows with the prices there, not with ours.
import { levelIn, monthNo } from "./prices.ts";

/** Lira to the złoty, the average of each year from 2017 on: the dollar's average in lira over its average in złoty (TCMB, NBP). After them it goes the way
 *  the two countries' prices do. */
export const KUR = [0.966, 1.34, 1.48, 1.8, 2.3, 3.71, 5.66, 8.24, 10.5, 12.9];
/** Consumer prices in Poland, the average of each year against the one before, per cent, 2018 on (GUS); then what its central bank aims at. */
const GUS = [1.6, 2.3, 3.4, 5.1, 14.4, 11.4, 3.6, 3.6],
  HEDEF = 2.5;
const nominal = (m: number): number => levelIn(monthNo(m)),
  /** The year of the tables a month is in, by its number (core/prices.ts: monthNo). */
  yilNo = (ay: number): number => Math.max(0, Math.floor((ay + 12) / 12)),
  /** Our prices in the middle of the last year of the table. */
  SON = (KUR.length - 2) * 12 + 6;
const yil = (m: number): number => yilNo(monthNo(m));
/** Prices there against 2017. */
export function plDuzey(m: number): number {
  let v = 1;
  for (let i = 0; i < yil(m); i++) v *= 1 + (GUS[i] ?? HEDEF) / 100;
  return v;
}
/** How many lira one złoty costs on a day. */
export const zlotyKuru = (m: number): number => kurAy(monthNo(m));
function kurAy(ay: number): number {
  const i = yilNo(ay), son = KUR.length - 1;
  if (i <= son) return KUR[i];
  // beyond the table: what our prices have done since, over what theirs have
  return (KUR[son] * (levelIn(ay) / levelIn(SON))) / (1 + HEDEF / 100) ** (i - son);
}
/** What a sum in złoty comes to now of what it was when our prices stood at `was`: a sum in lira loses what lira lost, this one what the złoty did. */
export function zlotyKaldi(was: number, m: number): number {
  let ay = monthNo(m) - 1;
  while (ay >= 0 && levelIn(ay) !== was) ay--;
  return (was / nominal(m)) * (zlotyKuru(m) / kurAy(ay));
}
/** The net minimum wage there, the average of each year from 2017 on (the law's gross, less what is taken off it); after them a little more than prices. */
const ASGARI = [1459, 1530, 1634, 1921, 2062, 2364, 2747, 3242, 3511, 3606];
export const ASGARI_PL = ASGARI[0];
/** Wages there against 2017. */
export function plUcret(m: number): number {
  const i = yil(m), son = ASGARI.length - 1;
  return (ASGARI[Math.min(i, son)] / ASGARI[0]) * (1 + (HEDEF + 1) / 100) ** Math.max(0, i - son);
}
/** What a flat costs there against 2017, the middle of the year (NBP, Warsaw's older flats); after that half as much again as prices. */
const DAIRE_FIYATI = [1, 1.09, 1.18, 1.3, 1.4, 1.55, 1.7, 2, 2.05, 2.1];
export function plDaire(m: number): number {
  const i = yil(m), son = DAIRE_FIYATI.length - 1;
  return DAIRE_FIYATI[Math.min(i, son)] * (1 + (HEDEF * 1.5) / 100) ** Math.max(0, i - son);
}
/** Złoty of the day to one lira of 2017. */
export const zlotyde = (m: number): number => nominal(m) / zlotyKuru(m);
/** A Polish price of 2017 in what everything is kept in. */
export const zl = (n: number, m: number): number => (n * plDuzey(m)) / zlotyde(m);
/** As it stands on a label there: in tenths while it is small, then in whole złoty, a space between the thousands. */
export function zloty(n: number): string {
  const a = Math.abs(n), s = a < 20 ? (Math.round(a * 10) / 10).toFixed(2).replace(".", ",").replace(",00", "") : String(Math.round(a)).replace(/\B(?=(\d{3})+$)/g, "\u00a0");
  return `${n < 0 && s !== "0" ? "−" : ""}${s}\u00a0zł`;
}
