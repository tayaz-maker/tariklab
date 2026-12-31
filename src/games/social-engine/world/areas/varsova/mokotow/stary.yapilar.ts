// Stary Mokotów, looking towards the screen from the south lawn, then north up Puławska.
import type { Komut, Resim } from "../../../plan.ts";
import { her } from "../../ortak.yapilar.ts";

const ivory = "#fff7e9", honey = "#ffdb97", stone = "#d5ced0", iron = "#302f46";
const row = (n: number, x: number, d: number): number[] => Array.from({ length: n }, (_, i) => x + i * d);

// Narbutta 50A. The old entrance is a low, freestanding drum off the glass foyer.
// The much taller auditorium behind has six shallow vaults and a deep cornice.
const iluzjon: Resim = {
  w: 160, h: 94, ox: 0, oy: 0,
  ciz: [
    ...her(row(6, 19, 24), x => [
      ["e", x, 13, 13, 9, "#797b91"], ["e", x, 14, 12, 8, ivory], ["e", x, 16, 12, 8, stone],
    ]),
    ["blok", 7, 14, 144, 57, "#e2dfda"], ["r", 7, 15, 144, 4, "#afaab0"],
    ["blok", 4, 12, 150, 4, "#fbf5e7"], ["r", 7, 18, 144, 1, ivory],
    ...her(row(12, 9, 12), x => [
      ["r", x, 19, 2, 14, ivory], ["r", x + 2, 19, 1, 15, "#adaab6"],
    ]),
    ["r", 7, 33, 143, 10, "#b3adad"], ["blok", 4, 34, 150, 5, stone],
    ["r", 7, 39, 143, 2, "#786c77"], ["r", 8, 66, 142, 6, "#897d80"],
    ...her(row(4, 11, 14), x => [
      ["blok", x, 43, 13, 25, iron], ["r", x + 1, 44, 10, 20, "#32506a"],
      ["r", x + 2, 45, 7, 6, "#708b9b"], ["r", x + 1, 51, 10, 1, iron],
      ["r", x + 5, 44, 1, 21, iron], ["r", x + 2, 53, 2, 6, "#8aabb7"],
      ["r", x + 10, 56, 1, 4, honey], ["r", x, 68, 13, 2, "#a5a4a8"],
    ]),
    ["blok", 5, 70, 149, 13, "#beb4ad"], ["r", 6, 79, 66, 1, "#8b7f81"],
    // Three concentric, low steps, pale limestone panels and the old ticket doors.
    ...her([0, 1, 2], i => [
      ["e", 106, 84 - i * 3, 47 - i * 3, 8, "#5a505c"],
      ["e", 106, 82 - i * 3, 47 - i * 3, 8, i === 2 ? "#f7ead6" : "#cebfb1"],
    ]),
    ["e", 106, 75, 34, 6, "#9d8475"], ["govde", 72, 47, 69, 29, "#e1cbb4"],
    ["r", 72, 73, 69, 3, "#9f8880"],
    ...her([78, 94, 110, 126, 137], x => [["r", x, 48, 1, 25, "#b39887"]]),
    ["blok", 77, 50, 17, 27, "#4c3d42"],
    ...her([79, 86], x => [
      ["r", x, 52, 6, 19, "#283449"], ["r", x + 1, 53, 2, 13, "#5e6774"],
      ["r", x, 67, 6, 1, "#897667"], ["r", x, 59, 6, 1, "#897667"],
    ]),
    ["e", 106, 44, 45, 8, "#97827b"], ["e", 106, 42, 45, 8, ivory],
    ["e", 106, 40, 45, 8, "#766671"], ["e", 106, 39, 45, 7, "#d9cbbd"],
    ["e", 106, 35, 32, 6, "#b6b1b5"], ["r", 74, 26, 65, 10, "#4d5063"],
    ...her(row(10, 76, 6), x => [
      ["r", x, 27, 4, 8, "#9bafbf"], ["r", x + 3, 27, 1, 8, ivory],
    ]),
    ["e", 106, 24, 33, 7, "#858796"], ["e", 106, 22, 32, 7, "#e1e0dd"],
    ...her([80, 93, 119, 132], x => [["l", 106, 16, x, 25, "#b4b0af"]]),
    ["r", 104, 15, 5, 2, "#918993"], ["r", 74, 27, 65, 1, ivory],
    // The blue letters stand out against the dark band of high windows.
    ...her([85, 100, 112, 127], x => [["r", x, 38, 1, 5, "#605866"]]),
    ["r", 83, 30, 47, 11, "#32364d"], ["harf", 87, 31, "ILUZJON", "#c3d7ff"],
    ...her([69, 82, 100, 118, 136], x => [["r", x, x === 69 || x === 136 ? 46 : 49, 5, 1, ivory]]),
    // The restored candelabrum and low rail at the edge of the terrace.
    ["blok", 19, 36, 3, 48, iron], ["blok", 17, 79, 7, 7, iron],
    ...her([9, 16, 23, 30], x => [
      ["l", x + 1, 35, 20, 42, iron], ["blok", x - 1, 25, 5, 11, iron], ["r", x, 26, 3, 8, "#ccd8e2"],
    ]),
    ...her([31, 43, 55], x => [["r", x, 73, 1, 11, iron]]),
    ["r", 31, 73, 25, 1, iron], ["r", 31, 77, 25, 1, iron],
  ],
  gece: [
    ["harf", 87, 31, "ILUZJON", "#b7c9ff"],
    ...her([69, 82, 100, 118, 136], x => [["r", x, x === 69 || x === 136 ? 46 : 49, 5, 1, ivory]]),
    ...her([9, 16, 23, 30], x => [["r", x, 26, 3, 8, "#ffeda9"]]),
    ...her([12, 40, 54], x => [["r", x, 45, 4, 5, honey], ["r", x + 6, 45, 3, 5, honey]]),
  ],
  isiyan: true,
  projektor: [[106, 34, 28, "#8192ff"], [82, 50, 22, honey], [129, 50, 26, honey], [20, 34, 20, ivory]],
};

// The paired toll houses of 1816–18. Both have a high parapet, three little
// paired lights above the lintels and two columns set back in the middle.
const rogatka = (x: number): Komut[] => [
  ["blok", x, 91, 64, 40, "#e1ded4"],
  ...her([104, 108, 112, 116, 120, 124], y => [["r", x + 1, y, 62, 1, "#c4bdb4"]]),
  ["r", x + 1, 127, 62, 4, "#a39b9b"], ["r", x + 17, 99, 30, 32, "#aba5a8"],
  ["r", x + 19, 101, 26, 29, "#ccc1b5"], ["blok", x + 27, 113, 10, 18, "#674739"],
  ["r", x + 32, 114, 1, 16, "#422d30"], ["p", x + 30, 123, honey],
  ...her([19, 40], u => [["sutun", x + u, 100, 30, "#f2eadc"]]),
  ...her([5, 49], u => [
    ["cam", x + u, 113, 10, 11, ivory], ["r", x + u, 117, 10, 1, ivory],
    ["r", x + u - 1, 125, 12, 1, "#938889"],
  ]),
  ...her([5, 27, 49], u => [
    ["blok", x + u, 103, 10, 6, "#565361"], ["r", x + u + 5, 103, 1, 6, ivory],
    ["r", x + u - 1, 109, 12, 1, "#958e8e"],
  ]),
  ["blok", x - 1, 91, 66, 7, "#eeeae1"], ["r", x, 91, 64, 1, "#636275"],
  ["r", x, 98, 64, 2, "#b6aaa0"], ["r", x + 1, 98, 62, 1, ivory],
  ["blok", x + 21, 130, 22, 3, "#a59da1"],
];

const rogatki: Resim = {
  w: 200, h: 134, ox: 0, oy: 0,
  ciz: [
    // The white fins of the modern tower round the corners west of Puławska.
    ["blok", 13, 3, 44, 90, "#d8dcdb"], ["r", 16, 2, 38, 3, "#fbf8ee"],
    ["r", 11, 6, 48, 84, "#eeeae7"], ["r", 55, 6, 4, 81, "#aaa9b5"],
    ...her(row(8, 8, 9), y => [
      ["r", 12, y, 46, 7, "#44647c"],
      ...her(row(11, 13, 4), x => [
        ["r", x, y, 1, 7, x < 52 ? ivory : stone],
        ["r", x + 1, y, 1, 4, x + y / 2 < 51 ? "#99c5d7" : "#618caa"],
        ["r", x + 2, y, 1, 5, x < 18 || x > 48 ? "#354966" : "#6086a1"],
      ]),
      ["r", 15, y + 7, 40, 1, "#fbf9f3"],
    ]),
    ["blok", 3, 78, 64, 26, "#dadee0"], ["r", 4, 77, 61, 2, "#a4a6ab"],
    ...her(row(12, 6, 5), x => [["r", x, 81, 3, 8, "#34577d"], ["r", x, 81, 1, 6, "#91c6df"]]),
    ...rogatka(3), ...rogatka(133),
  ],
  gece: [
    ...her([10, 28, 55, 64], y => her([18, 22, 46], x => [["r", x, y, 2, 4, honey]])),
    ...her([19, 37], y => her([30, 34, 38], x => [["r", x, y, 2, 3, "#c9edff"]])),
    ...her([11, 55, 141, 185], x => [["r", x, 104, 2, 4, "#ffd396"]]),
  ],
  isiyan: true,
  projektor: [[35, 120, 27, honey], [165, 120, 27, honey]],
};

// Rakowiecka 37. Unadorned rendered panels and the low observation post.
// The separate span repeats west of the gate at the same height.
const wall = (width: number): Komut[] => [
  ["r", 1, 44, width - 2, 1, "#746e75"],
  ...her(row(width / 20, 7, 20), x => [
    ["l", x, 48, x + 2, 42, "#595461"],
    ["l", x + 4, 46, x + 9, 42, "#8c8587"], ["l", x + 9, 42, x + 11, 46, "#746e75"],
  ]),
  ["r", 1, 48, width - 2, 37, "#918f95"], ["r", 1, 79, width - 2, 6, "#706f78"],
  ["r", 1, 48, width - 2, 3, "#62616d"], ["r", 1, 48, width - 2, 1, "#bbb8ae"],
  ...her(row(width / 20, 6, 20), x => [
    ["r", x, 51, 4, 33, "#87848b"], ["r", x, 51, 1, 26, "#afaaac"],
    ["r", x + 4, 51, 1, 32, "#72717d"], ["r", x + 5, 76, 3, 3, "#83818b"],
    ["r", x + 11, 53, 2, 1, "#aba6aa"],
  ]),
];

const rakowiecka: Resim = {
  w: 260, h: 86, ox: 0, oy: 0,
  ciz: [
    // Rear wing with the high arc of the stair landing and its small round window.
    ["blok", 63, 29, 56, 26, "#b6b0ae"], ["blok", 95, 15, 105, 40, "#cdc8c1"],
    ["r", 94, 13, 105, 3, "#888793"], ["r", 95, 13, 104, 1, ivory],
    ...her([73, 82, 116, 168, 176, 184], x => [
      ["blok", x, x < 90 ? 35 : 27, 5, 9, "#635f6b"],
      ["r", x + 2, x < 90 ? 35 : 27, 1, 8, "#a79f9f"],
    ]),
    ["e", 104, 29, 3, 3, "#726e77"], ["r", 104, 26, 1, 7, "#beb4af"],
    ...her([125, 156], x => [["blok", x, 12, 6, 37, "#b8aca5"]]),
    ["e", 143, 25, 5, 6, "#535765"], ["r", 138, 25, 11, 15, "#535765"],
    ...her([140, 143, 146], x => [["r", x, 21, 1, 18, "#adaaad"]]),
    ...her([24, 30, 36], y => [["r", 138, y, 11, 1, "#adaaad"]]),
    ["r", 137, 40, 13, 1, "#8f8b88"],
    // The blue gate marks the change in colour of the street wall.
    ...wall(200),
    ["blok", 190, 4, 68, 81, "#bc985f"], ["r", 189, 3, 69, 2, "#826347"],
    ["r", 190, 4, 2, 45, "#d2af79"], ["r", 189, 27, 69, 2, "#896c54"],
    ["r", 189, 26, 69, 1, "#d6b88a"],
    ["r", 183, 48, 75, 36, "#bf9b69"], ["r", 183, 48, 75, 2, "#83684d"],
    ["r", 183, 79, 75, 6, "#977a60"],
    ...her([187, 221, 253], x => [["blok", x, 49, 4, 35, "#b29367"]]),
    ["blok", 149, 53, 33, 32, "#59586a"], ["r", 151, 55, 29, 30, "#243d71"],
    ...her(row(9, 152, 3), x => [["r", x, 56, 1, 28, "#2f4c7c"]]),
    ["blok", 165, 67, 11, 18, "#233963"], ["p", 173, 76, "#9b9a98"],
    ["r", 154, 51, 4, 1, "#394050"], ["r", 175, 51, 4, 1, "#394050"],
    ["blok", 198, 60, 15, 11, "#1e4481"], ["r", 199, 70, 13, 2, "#96363c"],
    ["harf", 200, 61, "37", ivory],
    ["blok", 232, 67, 12, 18, "#373441"], ["r", 234, 69, 8, 6, "#70838b"],
    ["blok", 227, 64, 22, 3, "#c0b5a2"],
    ["blok", 39, 32, 30, 16, "#4b505a"], ["blok", 35, 29, 38, 4, "#888899"],
    ...her([41, 50, 59], x => [["r", x, 34, 7, 9, "#59727f"], ["r", x, 34, 2, 7, "#91a8ad"]]),
    ["r", 40, 44, 27, 3, "#5d626c"],
    // Memorial tablets, with a single votive light below the cross.
    ["r", 14, 65, 7, 7, "#424047"], ["r", 48, 61, 10, 17, "#323039"],
    ["r", 45, 65, 16, 6, "#323039"], ["r", 47, 57, 12, 1, "#57535b"],
    ["r", 48, 59, 10, 1, "#57535b"], ["r", 46, 71, 14, 1, "#57535b"],
    ["r", 112, 65, 8, 4, "#37333d"], ["blok", 131, 60, 13, 11, "#c2a575"],
    ...her([63, 65, 67], y => [["r", 133, y, 8, 1, "#917251"]]),
    ["r", 52, 81, 3, 3, "#9f3836"], ["r", 52, 81, 3, 1, "#f7d0a1"],
  ],
  gece: [["p", 53, 81, "#ffdc8a"], ["r", 233, 66, 8, 1, "#e7d9bb"]],
  isiyan: true,
  projektor: [[53, 79, 10, "#e8ac77"], [237, 74, 17, "#eedfc4"]],
};

export const STARY: Record<string, Resim> = {
  iluzjon, rogatki, rakowiecka,
  mur: { w: 80, h: 86, ox: 0, oy: 0, ciz: wall(80) },
};
