// The one thing in a quarter that is worth more than a flat: an old han, a yacht, half a racehorse, a house on an island. A quarter has one, written as
// data beside its other places (`<quarter>.mekanlar.ts`: MULK); how it is bought, mended, run and sold is the same for all of them (sim/money/ozel.ts).
import type { Eylem } from "./mekan.ts";

/** One of the things that are to be put right before it earns what it can, in the order they are done. `oldu` is a message of whoever sees to it. */
export type Tamir = { ad: string; tl: number; gun: number; oldu: string };
/** What goes wrong with this one and with no other. Whoever sees to it tells of it in a message (`soz`), and of what came of leaving it for two weeks
 *  (`boyle`); `care`: what the button at the door says, what it costs and what is told then. */
export type Dert = { id: string; soz: string; care: string; tl: number; oldu: string; boyle: string; mevsim?: "yaz" | "kis" };
export type OzelMulk = {
  /** `<prefix>mulk`; on the island `adl.kosk`. */
  id: string;
  ad: string;
  /** What it is, in a word or two, for the map and the telephone. */
  kisa: string;
  /** Its door: an open cell of the street, at least a cell and a half from any other. */
  x: number;
  y: number;
  /** What one sees of it: a building or a drawing, as for a place (areas/mekan.ts). */
  yer: string;
  /** What is asked for it as it stands, in Kadıköy's lira of 2017; the district's own figure is laid on it. */
  fiyat: number;
  /** What it brings in a week when all of it has been put right, by the same measure. */
  gelir: number;
  /** Months in which it earns more or less: twelve numbers, 1 is an ordinary month. */
  aylar?: number[];
  /** One can spend the night in it, once the first repair is done. */
  yatak?: true;
  /** Before one has bought it: two or three, in turn. */
  satilik: string[];
  tamir: [Tamir, Tamir, Tamir];
  /** Whoever of the quarter sees to it while one is away. */
  bakan: string;
  /** What the week was made of, told over the till. */
  hafta: string[];
  dertler: Dert[];
  /** What one does there oneself, once it is one's own. The first needs nothing but that; the others the first repair. */
  isler: Eylem[];
  /** What is said when it is given up. */
  veda: string;
};
