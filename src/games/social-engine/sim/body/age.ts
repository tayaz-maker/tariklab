// What the years take, in numbers: asked at every step and every night, and so kept apart from the pages of sim/body/clinic.ts, which come later.
import type { Player } from "../../core/types.ts";
import { hash } from "../../core/rng.ts";

/** The most one can be, at an age: health, what a night gives back, the pace of the legs, the strength of the arms. */
export const topHealth = (age: number): number => 100 - Math.max(0, age - 45) * 0.55;
export const topEnergy = (age: number): number => 100 - Math.max(0, age - 55) * 0.7;
export const topStrength = (age: number): number => 100 - Math.max(0, age - 50) * 0.9;
const pace = (age: number): number => 1 - Math.max(0, age - 60) * 0.009;
/** How grey: 0 not at all, 1 here and there, 2 most of it, 3 white. Nobody's hair asks at the same age. */
export function greyAt(seed: number, age: number): 0 | 1 | 2 | 3 {
  const own = 41 + Math.floor(hash(Math.floor(hash(seed, 4117, 3) * 1e9), 5, 7) * 13);
  return age < own ? 0 : age < own + 13 ? 1 : age < own + 28 ? 2 : 3;
}
/** Looked up once a day (sim/body/clinic.ts) and only read in between. */
export const legsOf = (p: Player): number => p.care?.legs ?? 1;
export const nightOf = (p: Player): number => p.care?.night ?? 100;
export const paceAt = pace;
