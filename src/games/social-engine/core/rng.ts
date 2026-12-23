import type { World } from "./types.ts";

/** mulberry32 over a counter kept inside the world, so a save resumes the same stream. */
export function rnd(w: World): number {
  let t = (w.rng = (w.rng + 0x6d2b79f5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** The second stream (see World.rng2). */
export function rnd2(w: World): number {
  let t = (w.rng2 = (w.rng2 + 0x6d2b79f5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const rint2 = (w: World, lo: number, hi: number): number => lo + Math.floor(rnd2(w) * (hi - lo + 1));
export const pick2 = <T>(w: World, list: readonly T[]): T => list[Math.floor(rnd2(w) * list.length)];

export const rint = (w: World, lo: number, hi: number): number =>
  lo + Math.floor(rnd(w) * (hi - lo + 1));

export const pick = <T>(w: World, list: readonly T[]): T => list[Math.floor(rnd(w) * list.length)];

/** Stateless hash for things that must look random but never touch the simulation stream. */
export function hash(a: number, b = 0, c = 0): number {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
