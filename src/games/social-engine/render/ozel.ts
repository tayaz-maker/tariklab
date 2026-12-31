// What stands at the door of a quarter's one property (sim/money/ozel.ts), so that one sees from the street how it is with it: a board with a key while
// it is for sale, a ladder and two cones while somebody works on it, a lantern and a pot of flowers once it earns. It comes after the first screen.
import type { World } from "../core/types.ts";
import type { Resim } from "../world/plan.ts";
import { SERVICES, isHere } from "../world/district.ts";
import { resim } from "./resim.ts";
import { geceBufesi } from "./shopfit.ts";
import { roomCity } from "./buildings.ts";
import type { Thing } from "./things.ts";

const wood = "#8a5a3a", dark = "#4a3040", gold = "#ffd86a", red = "#c23a5a", milk = "#fff6e4", cone = "#ff8a3a", steel = "#c8ccd4", teal = "#2f9a94", leaf = "#4f9a4a";
const HALLER: Resim[] = [
  {
    w: 24, h: 34, ox: -12, oy: -32, sh: [12, 31, 9, 2],
    ciz: [
      ["r", 4, 14, 2, 18, wood], ["r", 18, 14, 2, 18, wood], ["blok", 1, 3, 22, 15, red], ["r", 3, 5, 18, 11, milk],
      ["e", 8, 10, 3, 3, gold], ["p", 8, 10, dark], ["r", 11, 10, 8, 2, gold], ["r", 15, 12, 1, 2, gold], ["r", 18, 12, 1, 2, gold], ["r", 1, 1, 22, 2, dark],
    ],
  },
  {
    w: 34, h: 40, ox: -17, oy: -37, sh: [17, 37, 14, 2],
    ciz: [
      ["r", 11, 3, 2, 34, wood], ["r", 20, 3, 2, 34, wood], ["r", 11, 8, 11, 1, "#c89a6a"], ["r", 11, 14, 11, 1, "#c89a6a"], ["r", 11, 20, 11, 1, "#c89a6a"], ["r", 11, 26, 11, 1, "#c89a6a"], ["r", 11, 32, 11, 1, "#c89a6a"],
      ["r", 1, 35, 9, 2, dark], ["r", 3, 30, 5, 5, cone], ["r", 4, 27, 3, 3, milk], ["r", 5, 24, 1, 3, cone],
      ["r", 24, 35, 9, 2, dark], ["r", 26, 30, 5, 5, cone], ["r", 27, 27, 3, 3, milk], ["r", 28, 24, 1, 3, cone], ["blok", 14, 33, 7, 4, steel],
    ],
  },
  {
    w: 26, h: 42, ox: -13, oy: -39, sh: [13, 39, 10, 2],
    ciz: [
      ["r", 6, 12, 2, 28, dark], ["r", 6, 10, 10, 2, dark], ["r", 14, 12, 1, 3, dark], ["blok", 11, 15, 7, 9, gold], ["r", 11, 14, 7, 1, dark], ["r", 11, 24, 7, 1, dark],
      ["r", 1, 14, 5, 6, teal], ["r", 1, 16, 5, 1, milk],
      ["blok", 14, 33, 10, 7, "#c5704a"], ["e", 19, 30, 6, 4, leaf], ["p", 15, 29, "#ff9ad5"], ["p", 18, 27, milk], ["p", 21, 29, gold], ["p", 23, 31, "#ff9ad5"], ["p", 18, 31, "#ff5fa8"],
    ],
    gece: [["r", 12, 16, 5, 7, "#fff2b0"]], parlak: [[11, 15, 7, 9]], projektor: [[14, 20, 26, "#ffd27a"]],
  },
];
const hazir: Thing[] = [];
/** The mark at the door of the one that is in this quarter, and where it stands. */
export function ozelIsaret(w: World): { k: string; x: number; y: number; th: Thing } | null {
  const v = SERVICES.find((s) => s.id.startsWith("ozel:") && isHere(s));
  if (!v) return null;
  const q = w.player.ozel?.find((o) => o.id === v.id.slice(5)), i = !q ? 0 : q.is ? 1 : q.usta ? 2 : 1;
  const m = resim(HALLER[i]);
  return { k: `ozel${i}`, x: v.x + 0.85, y: v.y - 0.2, th: (hazir[i] ??= { ...m, cv: m.g.canvas(), lit: m.lit?.canvas() } as Thing) };
}
const bufeler: Record<string, Thing> = {};
/** The night window (world/areas/index.ts: bufesi), a step behind whoever stands before it. */
export function bufeIsaret(): { k: string; x: number; y: number; th: Thing } | null {
  const s = SERVICES.find((q) => q.id === "bufe" && isHere(q));
  if (!s) return null;
  const pl = roomCity() === "varsova", k = pl ? "geceBufe1" : "geceBufe0";
  if (!bufeler[k]) {
    const m = resim(geceBufesi(pl));
    bufeler[k] = { ...m, cv: m.g.canvas(), lit: m.lit?.canvas() } as Thing;
  }
  return { k, x: s.x, y: s.y - 0.42, th: bufeler[k] };
}
