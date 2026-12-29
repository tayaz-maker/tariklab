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
  istanbul: { walls: ["#e6c9a0", "#d9a184", "#c9b8a4", "#b9c7c4", "#e3d3b4", "#c98f7c", "#d8bf8c"], tops: ["#a8503a", "#b8603f", "#94453a", "#a45a44"], trim: "#f6ead2", en: [4, 5, 4, 6, 5], ara: 0, sokak: 4, duz: 2 },
  // blocks of flats, each in its garden
  ankara: { walls: ["#d9c8a8", "#cdbb9c", "#dcd2bf", "#c8b5a2", "#d3bba4", "#bfb9ae"], tops: ["#9a5c48", "#8c6a5c", "#a8684c", "#7c7480"], trim: "#f2ead8", en: [7, 8, 7], ara: 1, sokak: 3, duz: 4 },
  // low and white, for the sun
  izmir: { walls: ["#fff1d8", "#e7dfcd", "#dae6e3", "#f1d2b8", "#f6eddb", "#e5c6b2", "#c3d8d5"], tops: ["#c96744", "#d88459", "#b95a42", "#aaa59a", "#daaa7e"], trim: "#78b9b5", en: [5, 6, 4, 5, 8, 7, 6, 4, 7], ara: 0, sokak: 4, duz: 6 },
  // long rows of grey and ochre that close round a yard
  varsova: { walls: ["#c9b487", "#b7a98f", "#a8a59e", "#c2a27c", "#d0c4a8", "#9f9a94"], tops: ["#6a4a44", "#7c5548", "#5c5a62", "#74504a"], trim: "#e8dfc8", en: [10, 12, 9, 11], ara: 0, sokak: 2, duz: 3 },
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
