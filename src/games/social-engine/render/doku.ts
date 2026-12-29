// The city beyond the two streets of a quarter: what its houses look like, how they stand, and where a street runs between them. Every city has its own.
import { HERE, W } from "../world/district.ts";
import { kayitOf } from "../world/areas/index.ts";
import { ilceOf } from "../world/turkiye.ts";

/**
 * What the city beyond is made of, by city: the walls and roofs it is known for, how wide its houses are, how far they stand from each other, after how many
 * of them a street goes through, and how many roofs in ten are flat. Daramcık has its own colours, and keeps them.
 */
export type Doku = { walls: string[]; tops: string[]; trim: string; en: number[]; ara: number; sokak: number; duz: number };
const DOKU: Record<string, Doku> = {
  // narrow houses shoulder to shoulder under tiles
  istanbul: { walls: ["#e1b16f", "#b56565", "#c9b8a4", "#79a5a0", "#eccfaf", "#d19278", "#b7c7c8"], tops: ["#944435", "#ae5438", "#973f36", "#935349"], trim: "#ffefd5", en: [3, 5, 4, 6, 3, 4, 7], ara: 0, sokak: 4, duz: 3 },
  // blocks of flats, each in its garden
  ankara: { walls: ["#d7b79f", "#bba495", "#e4d9c2", "#d7c5a5", "#cba590", "#c0bdb3", "#edd4b5", "#d1bfb7"], tops: ["#9e5944", "#7d5147", "#b96c4c", "#776b70", "#96634e"], trim: "#f6ebd6", en: [6, 9, 7, 8, 6, 8, 9], ara: 1, sokak: 2, duz: 5 },
  // low and white, for the sun
  izmir: { walls: ["#fff1d8", "#e7dfcd", "#dae6e3", "#f1d2b8", "#f6eddb", "#e5c6b2", "#c3d8d5"], tops: ["#c96744", "#d88459", "#b95a42", "#aaa59a", "#daaa7e"], trim: "#78b9b5", en: [5, 6, 4, 5, 8, 7, 6, 4, 7], ara: 0, sokak: 4, duz: 6 },
  // long rows of grey and ochre that close round a yard
  varsova: { walls: ["#ebdbbf", "#c7b295", "#c9c6be", "#a8644d", "#e6e4d9", "#d7d5c0", "#cba68a"], tops: ["#a84b36", "#615669", "#875044", "#6a686c"], trim: "#f3e7cf", en: [5, 9, 7, 10, 4, 6], ara: 0, sokak: 3, duz: 6 },
};
export const dokuOf = (): Doku | null => (HERE.look ? (DOKU[ilceOf(kayitOf(HERE.id)?.ilce ?? "")?.il ?? ""] ?? DOKU.istanbul) : null);

/** One row of it: where each house begins and how wide it is. The rows differ, and yet the same streets go through all of them. */
export function siraOf(d: Doku, r: number): [number, number][] {
  const out: [number, number][] = [];
  for (let x = -26, g = 0; x < W + 18; g++) {
    const l = Array.from({ length: d.sokak }, (_, i) => d.en[(g * d.sokak + i) % d.en.length]);
    if (r % 2) l.reverse();
    for (const en of l) {
      out.push([x, en]);
      x += en + d.ara;
    }
    x += 2 - d.ara;
  }
  return out;
}

let bilinen: { n: number; s: Set<number> } = { n: -1, s: new Set() };
/** Whether a cell outside the quarter lies in a street of the city beyond. */
export function sokakta(cx: number, cy: number): boolean {
  const d = dokuOf();
  if (!d || (cy >= 3 && cy < 26) || (HERE.sea && cy > 25)) return false;
  if (cy === -5 || cy === -12 || cy === 32 || cy === 33 || cy === 39 || cy === 40) return true;
  if (bilinen.n !== HERE.n) {
    const dolu = new Set(siraOf(d, 0).flatMap(([x, en]) => Array.from({ length: en + d.ara }, (_, i) => x + i))), s = new Set<number>();
    for (let x = -26; x < W + 18; x++) if (!dolu.has(x)) s.add(x);
    bilinen = { n: HERE.n, s };
  }
  return bilinen.s.has(cx) || (d.ara > 0 && bilinen.s.has(cx - 1));
}
