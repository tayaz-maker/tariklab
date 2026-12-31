// Rooms that are ready to be put into a house: a flat, a grocery, an eating house, a tea house, a shop with one counter. `x`, `y`: the top left corner of
// the house (x0, y0). Each knows the places the rules ask for by name, so a quarter has at most one grocery, one eating house and one tea house of this kind;
// flats and shops as many as it likes.
import type { Taslak } from "./plan.ts";

export type Oda = Pick<Taslak, "props"> & Partial<Pick<Taslak, "tables" | "spots">>;

/** Six cells by six, the door in the middle of the south side: a bed, a stove, a table, a wardrobe, a sofa. `id`: the house. */
export const daire = (id: string, x: number, y: number): Oda => ({
  props: [["bed", x, y], ["bed", x + 1, y, 1], ["wardrobe", x + 5, y], ["stove", x + 4, y], ["sofa", x, y + 3], ["sofa", x, y + 4, 1], ["table", x + 4, y + 3], ["stool", x + 4, y + 4], ["rug", x + 2, y + 3]],
  spots: [
    [`${id}.seat`, "home", x + 4.5, y + 4.5, 0, -1, true], [`${id}.bed`, "bed", x + 0.9, y + 0.55, 0, 1, true], [`${id}.cook`, "cook", x + 4.5, y + 1.5, 0, -1],
    [`${id}.dolap`, "dolap", x + 5.5, y + 1.5, 0, -1], [`${id}.misafir`, "misafir", x + 1.5, y + 3.5, 1, 0],
  ],
});
// Parts of one drawing share a silhouette, but each still occupies its own blocked cell.
// Keep the legacy single-shelf variants (0..109) available for loose merchandise.
export const FIT = { wall: 200, till: 203, side: 205, bread: 206 } as const;
const row = (x: number, y: number, first: number, count: number): Oda["props"] =>
  Array.from({ length: count }, (_, i) => ["mal", x + i, y, first + i]);

/** Six by six, the door in the middle: the counter is on the right. */
export const bakkal = (x: number, y: number): Oda => ({
  props: [...row(x, y, FIT.wall, 3), ["shelf", x + 3, y, 3], ["fridge", x + 5, y], ["shelf", x, y + 2, 4], ["mal", x, y + 3, FIT.side], ["shelf", x + 2, y + 3, 6], ...row(x + 4, y + 3, FIT.till, 2)],
  spots: [["w.bakkal", "work", x + 4.5, y + 2.5, 0, 1], ["w.bakkal2", "work", x + 5.5, y + 1.5, 0, 1], ["c.bakkal", "cust", x + 4.5, y + 4.5, 0, -1]],
});
/** Seven by six, the door on the fourth cell from the left: the kitchen is on the left, three tables, room for two waiters. */
export const lokanta = (x: number, y: number): Oda => ({
  props: [...row(x, y, FIT.wall, 3), ["mal", x, y + 2, FIT.side], ...row(x + 1, y + 2, FIT.till, 2)],
  tables: [["lk1", "lok", "table", x + 5, y + 1, "x"], ["lk2", "lok", "table", x + 5, y + 3, "x"], ["lk3", "lok", "table", x + 1, y + 4, "x"]],
  spots: [
    ["w.lokanta", "work", x + 1.5, y + 1.5, 0, 1], ["c.lokanta", "cust", x + 1.5, y + 3.5, 0, -1], ["w.garson0", "work", x + 3.5, y + 2.5, 0, 1], ["w.garson1", "work", x + 3.5, y + 3.5, 0, 1],
    ["w.garson2", "work", x + 5.5, y + 2.3, 0, 1], ["w.garson3", "work", x + 2.5, y + 3.5, 0, 1], ["w.garson4", "work", x + 4.5, y + 4.5, 0, 1],
  ],
});
/** Six by six, the door in the middle: the samovar along the north wall, two tables. */
export const cayOcagi = (x: number, y: number): Oda => ({
  props: [["mal", x, y, FIT.side], ...row(x + 3, y, FIT.wall, 3), ...row(x + 1, y + 2, FIT.till, 2)],
  tables: [["ti1", "teaIn", "ttable", x + 5, y + 3, "y"], ["ti2", "teaIn", "ttable", x + 1, y + 4, "x"]],
  spots: [["w.cay", "work", x + 1.5, y + 1.5, 0, 1], ["w.cay2", "work", x + 2.5, y + 1.5, 0, 1]],
});
/** What stands along the wall of a shop, by its trade: clothes, cloth, clocks, tools, copper, plants, paper, wire, bicycles, lamps, boxes. */
export const MALLAR = ["giysi", "kumas", "saat", "alet", "bakir", "cicek", "kagit", "tel", "bisiklet", "elektrik", "kutu"] as const;
export type Mal = (typeof MALLAR)[number];
/** At least five by six: a counter with somebody behind it (`w.<ad>`) and somebody before it (`c.<ad>`), and what it sells along the wall: groceries
 *  (`shelf`), cases of books, or the goods of its trade. (`rack` is the old word for clothes; an empty branch has boxes.) */
export const dukkan = (ad: string, x: number, y: number, w: number, raf: "shelf" | "books" | "rack" | Mal = "shelf"): Oda => {
  const bar = ad === "bar" || ad === "votka";
  const stock = MALLAR.indexOf(raf === "rack" ? "giysi" : raf as Mal);
  const end: Oda["props"] = Array.from({ length: Math.max(0, w - 6) }, (_, i) => stock < 0
    ? [raf, x + i + 4, y, i] : ["mal", x + i + 4, y, stock * 10 + i]);
  const fixtures: Oda["props"] = bar ? [
    ...Array.from({ length: w - 2 }, (_, i): [string, number, number, number] => ["shelf", x + i, y, i]),
    ["counter", x + w - 2, y + 2, 1], ["counter", x + w - 1, y + 2, 1],
  ] : [
    ...row(x, y, FIT.wall, 3), ["mal", x + (w === 5 ? 4 : 3), y, FIT.side], ...end,
    ...row(x + w - 2, y + 2, FIT.till, 2),
  ];
  return {
    props: fixtures,
    spots: [[`w.${ad}`, "work", x + w - 1.5, y + 1.5, 0, 1], [`c.${ad}`, "browse", x + w - 1.5, y + 3.5, 0, -1], [`b.${ad}`, "browse", x + 1.5, y + 1.5, 0, -1]],
  };
};
