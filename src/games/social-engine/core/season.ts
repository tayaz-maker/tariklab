import { DAY, dateOf, dayOf, dowOf } from "./time.ts";

/**
 * What the time of year does to the district, from the date alone: Judas trees flower from late March to
 * early June, the leaves turn through October and are down by mid-December, snow lies from late December
 * to late February, and the first leaves are out again in March.
 * Returns [blossom, autumn colour, bare branches, snow lying], each 0..1.
 */
export function seasonOf(mo: number, d: number): [number, number, number, number] {
  const doy = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334][mo - 1] + d,
    ramp = (a: number, b: number): number => Math.max(0, Math.min(1, (doy - a) / (b - a)));
  const bloom = Math.min(ramp(78, 92), 1 - ramp(140, 160)),
    autumn = Math.min(ramp(262, 300), 1 - ramp(345, 356)),
    bare = doy < 120 ? 1 - ramp(62, 88) : ramp(318, 349),
    snow = doy < 120 ? 1 - ramp(50, 60) : ramp(354, 362);
  return [bloom, autumn, bare, snow];
}

/** Deep winter at this game minute: snow on the ground, and whatever falls from the sky is snow. */
export const isWinter = (m: number): boolean => {
  const day = dayOf(m);
  if (day !== asked) {
    const { mo, d } = dateOf(m);
    asked = day;
    winter = seasonOf(mo, d)[3] > 0.5;
  }
  return winter;
};
// it is asked at every tick of the clock and the answer changes twice a year, so the last day's is kept
let asked = -1,
  winter = false;

// Photograph mode can show another time of year than the game's own date; both views read it from here.
let shown: [number, number] | null = null;
/** Show the district in another month (0 = the game's own date). */
export const showSeason = (mo: number, d: number): void => void (shown = mo ? [mo, d] : null);
/** The time of year the views paint for the game's date `mo`/`d`, or the one photograph mode asked for. */
export const seasonShown = (mo: number, d: number): [number, number, number, number] => (shown ? seasonOf(shown[0], shown[1]) : seasonOf(mo, d));

// ---- the two feasts ------------------------------------------------------------------------------------------------------------
// They go by the moon and so come ten or eleven days earlier every year. The days the calendar has already given are kept as
// they were; from then on they are counted, a twelfth moon after a twelfth moon.
const MOONS = 354.367,
  FEASTS: [string, number, number[]][] = [["Ramazan Bayramı", 3, [68, 423, 777, 1132, 1486, 1840, 2194, 2549, 2903, 3258, 3612]], ["Kurban Bayramı", 4, [136, 490, 845, 1200, 1554, 1908, 2262, 2616, 2971, 3326, 3680]]];
/** The feast that begins on this day or on the first day after it on which one does: its name, its first day and how long it lasts. */
export function feastFrom(day: number): { name: string; day: number; days: number } {
  let best = { name: "", day: Infinity, days: 0 };
  for (const [name, days, known] of FEASTS) {
    const last = known.length - 1;
    for (let i = Math.max(0, Math.floor((day - known[0]) / MOONS) - 1); ; i++) {
      const at = i <= last ? known[i] : Math.round(known[last] + (i - last) * MOONS);
      if (at < day) continue;
      if (at < best.day) best = { name, day: at, days };
      break;
    }
  }
  return best;
}

// ---- the days of the year that are not like the others -------------------------------------------------------------------------------
/** The first day of the feast of sacrifice that was last, or is today. */
function sacrificeBefore(day: number): number {
  const known = FEASTS[1][2],
    last = known.length - 1;
  let at = -Infinity;
  for (let i = Math.max(0, Math.floor((day - known[0]) / MOONS) - 1); ; i++) {
    const d = i <= last ? known[i] : Math.round(known[last] + (i - last) * MOONS);
    if (d > day) return at;
    at = d;
  }
}
/** The twelve days that are kept from the twentieth day after it, by whoever keeps them: which one this is. */
export function muharremOn(day: number): { n: number; of: number } | null {
  const n = day - sacrificeBefore(day) - 19;
  return n >= 1 && n <= 12 ? { n, of: 12 } : null;
}
/** The day the street has a pot on for the ten things that go into one bowl. */
export const bowlDay = (day: number): boolean => day - sacrificeBefore(day) === 30;
// the evening another new year begins, by a calendar of nineteen years that comes round again
const APPLES = [920, 909, 929, 918, 906, 925, 915, 1002, 922, 911, 1001, 920, 909, 927, 917, 905, 923, 913, 1003];
export function applesOn(day: number): boolean {
  const { y, mo, d } = dateOf(day * DAY);
  return (mo === 9 || mo === 10) && APPLES[(((y - 2017) % 19) + 19) % 19] === mo * 100 + d;
}
/** How many days the month before each of those feasts had: twenty-nine or thirty, as the moon has it. */
const NIGHTS = [29, 30, 29, 30, 30, 30, 29, 30, 29, 29, 29];
/** The month of fasting this day is in: which night of it, of how many, and the feast it ends with. */
export function ramadanOn(day: number): { n: number; of: number; eid: number } | null {
  const known = FEASTS[0][2],
    last = known.length - 1,
    i = Math.max(0, day <= known[last] ? known.findIndex((q) => q >= day) : last + Math.ceil((day - known[last]) / MOONS - 0.004)),
    eid = i <= last ? known[i] : Math.round(known[last] + (i - last) * MOONS),
    of = NIGHTS[i] ?? (i % 2 ? 30 : 29);
  return day < eid && day >= eid - of ? { n: day - (eid - of) + 1, of, eid } : null;
}
/** The feast this day is part of, and which of its days it is. */
export function feastOn(day: number): { name: string; n: number; of: number } | null {
  for (let back = 0; back < 4; back++) {
    const f = feastFrom(day - back);
    if (f.day <= day && day < f.day + f.days) return { name: f.name, n: day - f.day + 1, of: f.days };
  }
  return null;
}
export type Fest = "yilbasi" | "cocuk" | "genclik" | "zafer" | "cumhuriyet" | "anma" | "ramazan" | "arife" | "bayram" | "senlik" | "hidir" | "asure";
const FIXED: Record<string, Fest> = { "1.1": "yilbasi", "12.31": "yilbasi", "4.23": "cocuk", "5.19": "genclik", "8.30": "zafer", "10.29": "cumhuriyet", "11.10": "anma", "5.5": "hidir" };
/** The street's own day: the first Saturday of July, or the one after it when there is a feast in the way. */
export function fairDay(y: number): number {
  let d = Math.round((y - 2017) * 365.25) + 74; // about the first of July
  while (dateOf(d * DAY).mo !== 7 || dateOf(d * DAY).d !== 1) d += dateOf(d * DAY).mo < 7 ? 1 : -1;
  while (dowOf(d * DAY) !== 5 || feastOn(d) || feastFrom(d).day === d + 1) d++;
  return d;
}
let seen = -1,
  was: Fest[] = [];
/** What kind of day it is: nothing at all, most of the year. */
export function festsOn(day: number): Fest[] {
  if (day === seen) return was;
  const { y, mo, d } = dateOf(day * DAY),
    out: Fest[] = [],
    one = FIXED[`${mo}.${d}`];
  if (one) out.push(one);
  if (mo === 7 && d < 20 && fairDay(y) === day) out.push("senlik");
  if (feastOn(day)) out.push("bayram");
  else if (feastFrom(day).day === day + 1) out.push("arife");
  if (ramadanOn(day)) out.push("ramazan");
  if (bowlDay(day)) out.push("asure");
  seen = day;
  return (was = out);
}
/** A day nobody has to be at a desk. */
export const isHoliday = (day: number): boolean => {
  const { mo, d } = dateOf(day * DAY);
  return festsOn(day).some((q) => q === "bayram" || q === "cocuk" || q === "genclik" || q === "zafer" || q === "cumhuriyet") || (mo === 1 && d === 1) || (mo === 5 && d === 1) || (mo === 7 && d === 15);
};
/** Five past nine on the tenth of November: for two minutes nobody in the street takes a step. */
export const stillAt = (m: number): boolean => (m % DAY === 545 || m % DAY === 546) && dateOf(m).mo === 11 && dateOf(m).d === 10;
/** When the sun goes down on Istanbul, in minutes past midnight, give or take a few: a table waits for it a month in the year. */
export function sunset(day: number): number {
  const { mo, d } = dateOf(day * DAY),
    doy = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334][mo - 1] + d;
  // the clocks stand on summer time all year round since 2016
  return Math.round(1149 + 94 * Math.sin(((doy - 81) / 365.25) * 2 * Math.PI) - 7 * Math.sin(((doy - 81) / 365.25) * 4 * Math.PI));
}
/** And when the fast begins: a good hour and a half before it comes up. */
export const dawn = (day: number): number => Math.round(2 * 780 - sunset(day)) - 105;
