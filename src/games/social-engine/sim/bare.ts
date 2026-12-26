// What a life begins with before it has anything: an empty crew, an empty heart, a desk nobody sits at. The heavy rules of these things come after
// the first screen (core/late.ts), and the street behind the title has to have a player in it before that.
import type { Career, Crew, Elden, Love, Player, Rival, Routine, Schooling, Service, Turf } from "../core/types.ts";
import { hm } from "../core/time.ts";
import { RIVALS, TURFS } from "../world/crime/turf.ts";
import { CAME_WITH } from "../world/work/schools.ts";

export const emptyCrew = (): Crew => ({ name: "", hands: [], kasa: 0, raid: null, how: {}, log: [], f: {} });
export const turfAtStart = (): Record<string, Turf> => Object.fromEntries(TURFS.map((t) => [t.id, { who: RIVALS.find((r) => r.home === t.id)?.id ?? "", grip: RIVALS.find((r) => r.home === t.id)?.grip ?? 0 }]));
export const rivalsAtStart = (): Record<string, Rival> => Object.fromEntries(RIVALS.map((r) => [r.id, { men: r.men, kin: 0, sulh: 0 }]));
export const emptyCareer = (): Career => ({ job: null, at: null, next: 0, seek: null, exp: {}, days: 0, first: 0, past: [], dole: null, pension: 0, f: {} });
export const emptyLove = (): Love => ({ who: null, stage: 0, since: 0, flirts: 0, lastFlirt: -1, huzur: 70, kids: [], wantKids: false, expecting: 0, worth: 0, divorce: null, nafaka: 0, caught: false, exes: [] });
export const emptyService = (): Service => ({ st: "", due: 0, until: 0, next: 0, put: 0, home: "", rent: 0, wait: "", job: null, pal: "", f: {} });
export const emptyFree = (): Player["free"] => ({ on: [], ad: 12, list: [], next: 1, f: {} });
export const emptyRoutine = (): Routine => ({
  on: false, wake: hm(7), bed: hm(23),
  work: { k: "cikar", from: hm(9), to: hm(17), days: 0b0111111 },
  food: "ucuz", sport: { k: "yok", days: 0b0010101 }, free: "dost", invite: "sor", pays: true, quiet: ["selam", "is"], at: null, f: {},
});
/** Which schools somebody of that origin has behind them. */
export function schoolingOf(origin: string): Schooling {
  const c = CAME_WITH[origin] ?? { level: 0 };
  return { level: c.level, docs: [...(c.docs ?? [])], at: null, left: { ...(c.left ?? {}) }, f: {} };
}
export const emptyElden = (): Elden => ({ ads: [], items: [], next: 1, stars: [], n: 0, made: 0, go: 0, late: [], f: {} });
