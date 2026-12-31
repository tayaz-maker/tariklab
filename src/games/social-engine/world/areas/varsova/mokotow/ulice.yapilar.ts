// North-south streets are pedestrian crossings in this plan. Paint the carriageways
// at ground depth so the bridge, station and walker can each keep their own depth.
import type { Komut, Resim } from "../../../plan.ts";
import { her } from "../../ortak.yapilar.ts";

const cream = "#fff1d3", rail = "#aeb8bf", ink = "#312b41";
function jezdnia(lanes: number, h: number, tracks: boolean): Resim {
  const half = 20 * lanes + 12, w = 2 * half + 4;
  const lines = Array.from({ length: lanes - 1 }, (_, i) => 14 + i * 20);
  const marks = Array.from({ length: Math.floor(h / 19) }, (_, i) => 6 + i * 19);
  return {
    w, h, ox: -w / 2, oy: 0,
    ciz: [
      ["r", 1, 1, w - 2, h - 2, "#aaa096"], ["r", 3, 1, w - 6, h - 2, "#505861"],
      ...her([3, w - 5], x => [["r", x, 1, 2, h - 2, "#37374a"]]),
      ...her(lines, i => her([i + 9, w - 11 - i], x => her(marks, y => [["r", x, y, 2, 7, "#bdbab0"]]))),
      ...(tracks ? [
        ["r", half - 9, 1, 22, h - 2, "#43494b"], ["r", half - 8, 1, 20, h - 2, "#6a8656"],
        ...her([half - 6, half + 6], x => [
          ["r", x, 1, 1, h - 2, ink], ["r", x + 1, 1, 1, h - 2, rail],
        ]),
      ] as Komut[] : [["r", half - 4, 1, 12, h - 2, "#a09589"], ["r", half - 3, 1, 10, h - 2, "#65854e"]] as Komut[]),
      ...her([0, 1], side => her(Array.from({ length: lanes }, (_, j) => j * 20), j => {
        const x = side ? w - 14 - j : 13 + j, y = side ? h - 18 : 20, d = side ? 1 : -1;
        return [["r", x, y - 4, 2, 9, rail], ["l", x, y + 5 * d, x - 3, y + d, rail], ["l", x + 1, y + 5 * d, x + 4, y + d, rail]];
      })),
      ...her(Array.from({ length: Math.floor((w - 6) / 8) }, (_, j) => j * 8 + 4), x => [
        ["r", x, h - 10, 4, 8, "#deddd4"], ["r", x, 2, 4, 8, "#deddd4"],
      ]),
    ],
  };
}

// Interwar apartment blocks have bands of recessed glass turning the corner.
export function narbutta(c: string, trim: string, floors = 4, sign = ""): Resim {
  const h = floors * 14 + 23;
  return {
    w: 60, h, ox: 0, oy: 0, ciz: [
      ["blok", 1, 6, 57, h - 8, c], ["blok", 5, 2, 50, 5, trim], ["r", 2, 7, 54, 2, cream],
      ...her(Array.from({ length: floors - 1 }, (_, i) => 10 + i * 14), y => [
        ...her([6, 18, 32], x => [["cam", x, y, 9, 9, cream]]),
        ["govde", 41, y, 17, 11, trim], ["r", 41, y + 1, 15, 5, "#45677a"],
        ["r", 47, y + 1, 2, 5, cream], ["r", 53, y + 1, 1, 5, rail],
        ["r", 31, y + 9, 26, 2, cream], ["korkuluk", 31, y + 6, 24, ink],
      ]),
      ["r", 2, h - 23, 55, 20, trim], ["blok", 21, h - 23, 18, 21, ink],
      ...her([23, 31], x => [["r", x, h - 20, 6, 16, "#876747"], ["r", x + 1, h - 19, 4, 8, "#98cbd3"]]),
      ...her([5, 42], x => [["cam", x, h - 19, 12, 13, cream]]),
      ["r", 18, h - 24, 24, 2, cream], ["r", 18, h - 3, 24, 2, "#c5b8ac"],
      ...(sign ? [["levha", 30, h - 33, sign, ink, cream] as Komut] : []),
    ],
  };
}

// In the east courtyard the low pavilions leave sight of the flats and the path behind.
export function pawilon(name: string, tint: string, step: number): Resim {
  return { w: 60, h: 40, ox: 0, oy: 0,
    ciz: [
      ["blok", 1, 3, 58, 36, "#e0d7bd"], ["blok", 2, 2, 56, 4, tint],
      ...her([4, 22, 40], x => [["blok", x, 16, 15, 19, tint], ["r", x + 2, 17, 11, 15, "#4484a4"], ["l", x + 2, 24, x + 7, 18, "#b2edee"]]),
      ["blok", step, 14, 16, 24, ink], ["r", step + 2, 16, 12, 18, "#558897"], ["r", step + 7, 16, 2, 19, tint],
      ["r", step - 2, 36, 20, 2, cream], ["levha", 30, 4, name, tint, cream],
    ], gece: [["r", 3, 15, 52, 1, "#ffda7a"]], isiyan: true, projektor: [[30, 12, 28, "#edc783"]],
  };
}

export const ULICE: Record<string, Resim> = {
  aleja: jezdnia(3, 134, true), poludnie: jezdnia(2, 105, false),
  pulawska: jezdnia(1, 133, true), tor: jezdnia(1, 104, true),
  parking: { w: 229, h: 27, ox: 0, oy: 0, ciz: [
    ["r", 1, 1, 227, 25, "#8c8e90"], ["r", 2, 1, 224, 2, "#c7c0b2"],
    ...her([5, 47, 89, 169], x => [["l", x, 24, x + 9, 4, cream]]),
    ["r", 181, 4, 39, 20, "#437998"], ["l", 190, 20, 199, 6, cream],
    ["l", 200, 20, 209, 6, cream], ["l", 210, 20, 219, 6, cream],
  ] },
  pompka: { w: 22, h: 30, ox: -10, oy: -29, ciz: [
    ["blok", 5, 26, 11, 2, ink], ["blok", 8, 5, 5, 21, "#dd4e34"], ["blok", 2, 2, 17, 5, "#df5037"],
    ["r", 5, 5, 2, 8, ink], ["r", 14, 5, 2, 9, ink], ["r", 4, 11, 4, 5, rail],
    ["r", 13, 13, 4, 4, rail], ["l", 12, 20, 18, 24, ink], ["l", 18, 24, 20, 15, ink], ["r", 17, 13, 4, 2, ink],
  ] },
  mordor: { w: 100, h: 117, ox: 0, oy: 0, ciz: [
    ...her([3, 60], x => [
      ["blok", x, 32, 37, 81, "#405671"],
      ...her([36, 47, 58, 69, 80, 91, 102], y => [["r", x + 2, y, 33, 7, "#6396a8"], ["r", x + 2, y + 7, 33, 2, rail]]),
    ]),
    ["blok", 20, 6, 60, 104, "#36485d"], ["blok", 27, 2, 44, 5, rail], ["govde", 22, 8, 34, 99, "#31667d"],
    ...her([11, 21, 31, 41, 51, 61, 71, 81, 91], y => [
      ["r", 23, y, 32, 2, "#243c4a"], ["r", 24, y + 2, 29, 1, "#77aec1"], ["cam", 59, y, 16, 7, "#8793a0"],
    ]),
    ...her([27, 35, 43, 51], x => [["r", x, 9, 1, 92, ink]]),
    ["blok", 35, 94, 30, 20, ink], ...her([39, 51], x => [["r", x, 96, 10, 17, "#6d9fab"]]),
    ["blok", 30, 90, 40, 5, rail], ["r", 29, 113, 43, 2, "#bab5bc"],
  ], gece: [["r", 32, 94, 36, 1, "#82ebff"]], isiyan: true },
};
