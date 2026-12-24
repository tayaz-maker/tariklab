import { dateOf, dayOf } from "./time.ts";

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
  FEASTS: [string, number, number[]][] = [["Ramazan Bayramı", 3, [68, 423, 777, 1132, 1486, 1840, 2194, 2549, 2903, 3258]], ["Kurban Bayramı", 4, [136, 490, 845, 1200, 1554, 1908, 2262, 2616, 2971, 3326]]];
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
