import type { World } from "./types.ts";
import { at } from "./prices.ts";

export const TPM = 20; // simulation ticks per game minute; at 1× speed a game minute is one real second, so a tick is 50 ms
export const DAY = 1440;
/** Cells a second, on foot and running. Whoever goes after the player or keeps up with them is measured by these. */
export const YURU = 3.8,
  KOSU = 6.1;
export const START_MIN = 5 * 60; // the world wakes at 05:00 on Tuesday 18 April 2017; a new game warms up to 07:00

export const minuteOf = (w: World): number => at(START_MIN + Math.floor(w.tick / TPM));
export const todOf = (m: number): number => m % DAY;
export const dayOf = (m: number): number => Math.floor(m / DAY);
/** Day of the week, 0 = Monday. Day 0 of the game, 18 April 2017, was a Tuesday. */
export const dowOf = (m: number): number => (dayOf(m) + 1) % 7;

export const EPOCH = { y: 2017, mo: 4, d: 18 };
export const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
/** The calendar date of a game day counted from the epoch; days before the game began are as good as any other: somebody's lease, somebody's
 *  first day at work, somebody's birthday. */
export function dateOfDay(day: number): { y: number; mo: number; d: number } {
  // counted from 1 March of the year nought, so that the leap day is the last of its year
  const n = day + 736742,
    era = Math.floor(n / 146097),
    e = n - era * 146097,
    y = Math.floor((e - Math.floor(e / 1460) + Math.floor(e / 36524) - Math.floor(e / 146096)) / 365),
    inYear = e - (365 * y + Math.floor(y / 4) - Math.floor(y / 100)),
    q = Math.floor((5 * inYear + 2) / 153),
    mo = q < 10 ? q + 3 : q - 9;
  return { y: era * 400 + y + (mo <= 2 ? 1 : 0), mo, d: inYear - Math.floor((153 * q + 2) / 5) + 1 };
}
export const dateOf = (m: number): { y: number; mo: number; d: number } => dateOfDay(dayOf(m));
export function dateText(m: number, year = true): string {
  const { y, mo, d } = dateOf(m);
  return `${d} ${MONTHS[mo - 1]}${year ? ` ${y}` : ""}`;
}
/** The first day number after `day` that is the 1st of a month. */
export function nextMonthStart(day: number): number {
  let n = day + 1;
  while (dateOfDay(n).d !== 1) n++;
  return n;
}

export const DAY_NAMES = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];

export function clockText(m: number): string {
  const t = todOf(m);
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}

export const hm = (h: number, m = 0): number => h * 60 + m;

/** True when `tod` falls in [from, to) on a clock that may wrap past midnight. */
export const inWindow = (tod: number, from: number, to: number): boolean =>
  from <= to ? tod >= from && tod < to : tod >= from || tod < to;

export function partOfDay(tod: number): "sabah" | "öğle" | "akşamüstü" | "akşam" | "gece" {
  if (tod < hm(5)) return "gece";
  if (tod < hm(11)) return "sabah";
  if (tod < hm(15)) return "öğle";
  if (tod < hm(18, 30)) return "akşamüstü";
  if (tod < hm(22, 30)) return "akşam";
  return "gece";
}
