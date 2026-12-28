// The way up to the metrobus, as it stands in the street: stairs with yellow rails, the covered bridge over the road, the handrail below the automatic street sign. One drawing for each station that a quarter has (world/metrobus.ts: MB); the quarter puts it in its own list of pictures under the name `metrobus`.
import type { Komut, Resim } from "../../plan.ts";
import { her } from "../ortak.yapilar.ts";

const SARI = "#ffcf33", CELIK = "#8f98b0", CAM = "#8fd0ec";
/** Stairs `en` wide, from the pavement up to the deck: nine steps, each a little narrower than the one before it. */
const merdiven = (x: number, y: number, en: number): Komut[] => [
  ["blok", x, y, en, 30, "#4f5670"],
  ...Array.from({ length: 9 }, (_, i): Komut[] => { const v = 8 - i, pay = Math.round(v * 0.55); return [["r", x + 3 + pay, y + 28 - v * 3, en - 6 - pay * 2, 2, i % 2 ? "#c9c2b4" : "#dcd6c8"], ["r", x + 3 + pay, y + 30 - v * 3, en - 6 - pay * 2, 1, "#8d8798"]]; }).flat(),
  ["l", x + 2, y + 29, x + 7, y + 2, SARI], ["l", x + en - 3, y + 29, x + en - 8, y + 2, SARI], ["l", x + Math.floor(en / 2), y + 29, x + Math.floor(en / 2), y + 3, SARI],
];
/** The pale retaining walls and steel beams of the underpass. */
export const EDIRNEKAPI: Resim = {
  w: 64, h: 64, ox: 0, oy: -64, sh: [32, 58, 30, 4],
  ciz: [
    ["blok", 2, 14, 60, 44, "#333748"],
    ...her([2, 51], x => [
      ["blok", x, 18, 11, 42, "#bcaa94"],
      ...her([24, 31, 38, 45, 52], y => [
        ["r", x, y, 11, 1, "#897e78"], ["r", x, y + 1, 11, 1, "#e0d0b2"], ["r", x + (y % 2 ? 3 : 7), y + 2, 1, 5, "#88797a"],
      ]),
    ]),
    ["blok", 1, 11, 62, 10, "#47706d"], ["r", 1, 11, 62, 2, "#92b3a9"], ["r", 1, 18, 62, 2, "#7a9682"],
    ...her([5, 15, 25, 35, 45, 55], x => [["r", x, 13, 2, 5, "#283844"], ["r", x + 2, 13, 1, 5, CELIK]]),
    ...merdiven(12, 31, 40),
    ...her([16, 39], x => [["r", x, 23, 9, 2, "#e6f9f9"], ["r", x, 29, 9, 1, "#faf2be"]]),
    ["korkuluk", 2, 3, 60, "#64827b"], ["r", 3, 11, 58, 2, "#becbbf"], ["r", 2, 13, 60, 1, "#304455"],
  ],
  isiyan: true, projektor: [[32, 44, 26, "#ffd89f"]],
  gece: her([16, 39], x => [["r", x, 23, 9, 2, "#e4ffff"], ["r", x, 29, 9, 1, "#fce7a5"]]),
};
/** A pair of translucent wings on a forked mast, by the Golden Horn. */
export const AYVANSARAY: Resim = {
  w: 64, h: 64, ox: 0, oy: -64, sh: [32, 58, 30, 4],
  ciz: [
    ...her([5, 55], x => [["blok", x, 23, 4, 36, "#66819b"], ["r", x, 25, 1, 33, "#bddcdf"]]),
    ["blok", 7, 26, 50, 6, "#31566d"], ["r", 30, 9, 4, 21, "#314562"],
    ...her([0, 1], i => {
      const x = i ? 62 : 1, d = i ? -1 : 1;
      return [
        ...her([0, 1, 2, 3, 4], k => [
          ["r", i ? x - 5 - k * 6 : x + k * 6, 12 + 2 * k, 6, 6, k % 2 ? "#8ab9cc" : "#cce6e6"],
          ["l", x + d * k * 6, 12 + 2 * k, x + d * (k * 6 + 6), 14 + 2 * k, "#e7faf9"],
          ["r", x + d * k * 6, 12 + 2 * k, 1, 7, "#53677e"],
        ]),
        ["l", x, 18, 31, 28, "#2b3957"], ["l", x + d * 10, 15, 31, 29, CELIK],
      ];
    }),
    ...merdiven(12, 31, 40), ["r", 11, 30, 42, 2, "#b9e1e2"],
    ["r", 30, 2, 4, 9, CELIK], ["r", 28, 2, 8, 2, "#d4eaf1"], ["l", 2, 11, 30, 8, "#445e78"], ["l", 61, 11, 33, 8, "#445e78"],
  ],
  isiyan: true, projektor: [[32, 39, 29, "#aedff7"]],
  gece: [["l", 4, 17, 29, 25, "#9af1ff"], ["l", 59, 17, 34, 25, "#9af1ff"], ["r", 13, 30, 38, 1, "#ffe090"]],
};
/** Söğütlüçeşme. The board stands separately in the lane. A clock hangs beside the railway deck. */
export const SOGUTLUCESME: Resim = {
  w: 40, h: 64, ox: 0, oy: -64, sh: [20, 58, 18, 4],
  ciz: [
    ["blok", 2, 14, 36, 44, "#486073"], ["r", 5, 20, 30, 20, CAM],
    ...her([6, 15, 24, 33], x => [["r", x, 19, 2, 21, "#59647a"], ["l", x + 2, 28, x + 6, 21, "#e0f7ff"]]),
    ["blok", 1, 12, 38, 8, "#9297a0"], ["r", 1, 12, 38, 2, "#dad8ce"], ["r", 2, 17, 36, 2, "#626882"],
    ...her([16, 19, 22, 25, 28, 31, 34, 37], x => [["r", x, 4, 1, 8, CELIK]]),
    ["r", 14, 4, 25, 2, "#51718f"], ["r", 15, 6, 24, 1, "#c4d3d5"],
    ["r", 2, 8, 2, 22, "#484359"], ["e", 9, 8, 7, 7, "#353750"], ["e", 9, 8, 5, 5, "#fff4d5"],
    ["l", 9, 8, 6, 6, "#2f3a5f"], ["l", 9, 8, 12, 5, "#2f3a5f"],
    ...merdiven(4, 31, 32), ["blok", 1, 28, 38, 4, "#326392"], ["r", 3, 28, 34, 1, "#a7e1eb"],
  ],
  parlak: [[3, 2, 12, 12]], gece: [["r", 4, 31, 32, 1, "#d5ffff"]], isiyan: true, projektor: [[20, 42, 19, "#bdefff"]],
};
export const TABELA: Resim = {
  w: 60, h: 51, ox: 0, oy: -51,
  ciz: [["r", 10, 6, 3, 44, CELIK], ["r", 47, 6, 3, 44, CELIK], ["levha", 30, 0, "METROBÜS", "#c8232f", "#ffffff"], ["blok", 21, 14, 18, 13, "#1f58b8"], ...her([29], (x): Komut[] => [["r", x, 17, 2, 8, "#ffffff"], ["r", x - 2, 19, 6, 1, "#ffffff"], ["r", x - 1, 18, 4, 1, "#ffffff"], ["r", x - 3, 20, 2, 1, "#ffffff"], ["r", x + 3, 20, 2, 1, "#ffffff"]])],
  parlak: [[2, 0, 56, 28]],
};
