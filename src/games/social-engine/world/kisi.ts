// How somebody is written down, whichever quarter they live in: who they are, how they look, when they get up and go to bed, what they like and what
// they do for a living.
import type { Job, Look } from "../core/types.ts";
import type { Moment, Way } from "./work/moments.ts";

/** Look = [skin, hair, style, top, bottom, build, extra]; extra bits: 1 moustache, 2 beard, 4 glasses, 8 apron, 16 bag, 32 hi-vis vest, 64 cardigan,
 *  128 peaked cap, 256 guitar, 512 long skirt. */
export type PersonDef = {
  id: string;
  name: string;
  title: string;
  age: number;
  home: string;
  look: Look;
  wake: number;
  bed: number;
  social: number;
  hobbies: string[];
  job: Job | null;
};

/** The days somebody works: every day, Monday to Friday, all but Sunday. */
export const ALL = 127,
  WEEK = 31,
  SIX = 63;
export const L = (a: number[]): Look => ({ skin: a[0], hair: a[1], style: a[2], top: a[3], bottom: a[4], build: a[5], extra: a[6] });
/** Behind a counter or a barrow, at a place of their own (`spot`). */
export const vendor = (label: string, spot: string, s: number, e: number, days = ALL, sells?: string[], alt?: [number, number]): Job => ({
  kind: "vendor", label, spot, start: s, end: e, days, sells, alt,
});
/** Indoors, out of sight: in by that door and out of it again. */
export const hiddenJob = (label: string, door: [number, number], place: string, s: number, e: number, days = SIX): Job => ({
  kind: "hidden", label, door, place, start: s, end: e, days,
});
/** Across the water by the ferry, and back in the evening. */
export const commute = (label: string, ferry: number, end: number): Job => ({ kind: "commute", label, start: ferry, end, days: WEEK });

/** One of them. `hobbies`: words with a space between them: tea bench fish stroll home cats watch meet shop halisaha pazar. */
export function P(
  id: string, name: string, title: string, age: number, home: string, look: number[],
  wake: number, bed: number, social: number, hobbies: string, job: Job | null,
): PersonDef {
  return { id, name, title, age, home, look: L(look), wake, bed, social, hobbies: hobbies.split(" "), job };
}
/** Something that comes up on a working day: what, and the ways to go about it (what each leaves behind: world/work/moments.ts). */
export const an = (id: string, text: string, ...ways: Way[]): Moment => ({ id, text, ways });
