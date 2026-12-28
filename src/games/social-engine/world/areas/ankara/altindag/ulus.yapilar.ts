// Ulus. From the glazed concourse up to the red andesite ramparts.
import type { Komut, Resim } from "../../../plan.ts";
import { bayrak, bayrakDiregi, dolmus, her, minare, pencereler } from "../../ortak.yapilar.ts";

const sun = "#ffcb78", cream = "#fff1d8", coral = "#e44643", wood = "#623d39", ink = "#22213c", teal = "#53dada";

// A pointed recess. A second, smaller arch of glass can sit inside.
const niche = (x: number, y: number, w: number, h: number, stone: string, shade: string): Komut[] => [
  ["alinlik", x, y, w, 8, stone], ["r", x, y + 8, w, h - 8, stone],
  ["alinlik", x + 2, y + 3, w - 4, 7, shade], ["r", x + 2, y + 10, w - 4, h - 10, shade],
];
const steps = (x: number, y: number, w: number): Komut[] => her([0, 2, 4], (i) => [
  ["r", x - i, y + i, w + i * 2, 2, "#9a7d77"], ["r", x - i, y + i, w + i * 2, 1, "#edd1aa"],
]);

// The horse in profile. The pale lines of the bridle catch light from the square.
const bronze = { d: "#141a2c", s: "#313244", m: "#535555", l: "#87917b", h: "#c2c399" };
const horse = [
  ".....l..l............................",
  ".....ml.ms..........llll.............",
  ".....hlmmss.......lhmmmsd............",
  "....lmmsmsms......ddsmmsd............",
  "....hdsmmmsms.......lmsd.............",
  "...lmmlmmmmsms......smlml............",
  "...hssmlmmlmssm....lmmlmsd...........",
  "..lmlssdlmmmmssm...msmmlsd...........",
  "..sdl..dhlmmmmssm.lmssmmsd...........",
  "..msd..dmlmmmsssllsddsmsd............",
  "...dlllllmlhmmmlmssllmlsd............",
  "........lmmsmlmlsmmlldssd............",
  "........hmmmsmsdlmmmsddddlllll.......",
  "........lmmlmmsdlmssmlllhmmmmml......",
  "........lmmlmmsdmsmmssmmmlmmsmss.....",
  ".........hmmmmmdmlmmmsmmmmlmssmss....",
  ".........lmmssmsmlmssmsmsmmlmsdms....",
  "..........lmlmsdlmsddssssmmlssd.ms...",
  "..........lmslsdddddssdddsmmms..msd..",
  "..........lms.ms.........lmssms..ms..",
  "..........lsd.ms........lms..lm..ds..",
  "..........lm..sd........ms....ms..s..",
  "..........ls..sd........lms...lm..m..",
  "..........ls..sd.........ls....ls.d..",
  "..........ms..s..........ms....ls....",
  "..........ls.ds..........ms....ls....",
  ".........lms.ss.........lms...lm.....",
  ".........ddd...........dddd...ddd....",
];
const sentinel = [
  ".....lll.....", "....hmmms....", "....sssssd...", "....lmds....l", ".....ms...lls",
  "....mlmllmsd.", "...lmmlmsd...", "..lmmmsd.....", "..lsmmsd.....", ".lslmmsd.....",
  ".mslssmd.....", "..slmlms.....", "...hmmmsd....", "...lmssms....", "...lsd.ms....",
  "...msd..ls...", "...ls...ls...", "..lsd...ms...", "..ls....ls...", ".lms....lms..",
];

export const YAPILAR: Record<string, Resim> = {
  // A round dial above the printed departure sheet on the square.
  meydanBekleme: {
    w: 62, h: 44, ox: 0, oy: -44, sh: [31, 40, 28, 3],
    ciz: [
      ["blok", 5, 10, 52, 27, "#315579"], ["r", 8, 14, 46, 15, "#7eaabe"],
      ...her([22, 39], (x) => [
        ["r", x, 13, 2, 23, "#37465a"], ["l", x + 2, 25, x + 12, 15, "#afdeea"],
        ["l", x + 6, 24, x + 13, 17, "#ace4df"], ["r", x + 2, 26, 14, 2, cream],
      ]),
      ["r", 8, 18, 12, 16, "#efe2b5"], ["r", 9, 19, 10, 2, coral],
      ...her([22, 25, 28, 31], (y) => [["r", 9, y, 6, 1, ink], ["r", 17, y, 2, 1, "#925122"]]),
      ...her([4, 55], (x) => [["blok", x, 9, 3, 33, "#993040"], ["r", x, 37, 3, 5, "#475264"]]),
      ...her([26, 48], (x) => [["r", x, 33, 3, 8, ink], ["r", x + 1, 35, 1, 5, "#a7ada9"]]),
      ["blok", 24, 29, 29, 4, "#ad5b39"], ["blok", 23, 34, 31, 4, "#df8742"],
      ["r", 5, 2, 50, 11, "#be1635"], ["r", 2, 5, 58, 8, "#c61a35"], ["r", 2, 12, 58, 2, "#852137"],
      ["e", 14, 9, 7, 7, ink], ["e", 14, 9, 5, 5, cream], ["l", 14, 9, 14, 5, ink], ["l", 14, 9, 17, 10, ink],
      ["harf", 26, 3, "ULUS", cream],
    ],
    parlak: [[7, 2, 46, 13]], gece: [["r", 23, 14, 30, 1, sun], ["r", 8, 18, 12, 1, sun]], projektor: [[28, 21, 25, sun]],
  },
  // The low grey parapet of Ulus with a steel handrail above it and an escalator beside the steps.
  ulusGiris: {
    w: 74, h: 36, ox: 0, oy: -36, sh: [37, 32, 35, 3],
    ciz: [
      ["tas", 2, 11, 70, 22, "#a7a6a2"], ["r", 7, 15, 60, 18, ink], ["r", 2, 10, 69, 2, "#e0dcd5"],
      ...her([3, 15, 27, 39, 51, 63, 69], (x) => [["r", x, 4, 2, 7, "#728495"], ["r", x, 4, 1, 6, cream]]),
      ["r", 2, 3, 70, 2, "#506277"], ["r", 2, 3, 70, 1, cream], ["r", 2, 7, 70, 1, "#bdc5d1"],
      ["r", 9, 14, 54, 2, "#45445a"], ["r", 9, 15, 54, 1, "#eee7b8"],
      ...her([17, 20, 23, 26, 29, 32], (y) => [
        ["r", 7, y, 33, 2, y < 25 ? "#474859" : "#767a81"], ["r", 7, y, 33, 1, y < 25 ? "#807e86" : "#c1b8ae"],
      ]),
      ["r", 41, 15, 24, 19, "#7a8897"], ["r", 45, 16, 16, 16, ink],
      ...her([17, 19, 21, 23, 25, 27, 29, 31], (y) => [["r", 46, y, 14, 1, "#67758c"]]),
      ...her([41, 61], (x) => [
        ["blok", x, 15, 4, 18, "#b0c0c9"], ["r", x, 14, 2, 14, ink], ["e", x + 1, 28, 2, 3, ink],
        ["r", x + 2, 14, 1, 13, cream], ["p", x + 1, 29, "#73f48d"],
      ]),
      ...her([4, 22, 37], (x) => [
        ["r", x, 13, 2, 15, "#4a5566"], ["r", x, 13, 1, 14, "#f4f9ff"], ["r", x, 27, 2, 6, "#979fa6"],
      ]),
      ["r", 7, 33, 33, 2, "#ecb822"], ["r", 46, 32, 14, 1, "#ffc144"],
      ["r", 2, 2, 27, 11, "#b71835"], ["harf", 4, 3, "ULUS", cream],
    ],
    parlak: [[2, 2, 27, 11]], gece: [["r", 9, 15, 27, 1, "#fff1bb"], ["r", 45, 15, 16, 1, "#91f9ff"]],
    projektor: [[19, 18, 22, "#ffbe65"], [53, 23, 17, teal]],
  },
  // Two round stair towers, six stone piers and the winged station sign.
  gar: {
    w: 210, h: 108, ox: 0, oy: 0,
    ciz: [
      ["tas", 3, 39, 204, 62, "#b69783"], ["r", 2, 37, 206, 3, cream],
      ...her([6, 177], (x) => [
        ...pencereler(x, x + 27, 2, [44, 59], 11, 8, wood), ...pencereler(x, x + 27, 2, [79], 11, 20, wood),
        ["blok", x - 4, 72, 35, 5, "#87746f"],
      ]),
      ["tas", 47, 24, 116, 76, "#c7aa8b"], ["r", 48, 40, 114, 60, "#493b42"],
      ...her([65, 82, 99, 116, 133], (x) => [
        ["cam", x, 45, 12, 53, "#1c2b40"],
        ...her([51, 58, 65, 72, 79, 85], (y) => [["r", x, y, 12, 1, "#24354d"]]), ["r", x + 1, 89, 10, 1, "#99b2af"],
      ]),
      ...her([59, 76, 93, 110, 127, 144], (x) => [["blok", x, 41, 6, 59, "#d7b997"]]),
      ["r", 47, 38, 116, 3, cream], ["r", 47, 24, 116, 2, "#ffe4bd"],
      ...her([32, 153], (x) => [
        ["govde", x, 10, 25, 92, "#d3a580"], ["r", x, 9, 25, 2, cream], ["r", x, 24, 25, 2, "#875f55"],
        ...pencereler(x + 4, x + 21, 3, [14], 3, 6, wood), ...pencereler(x + 4, x + 21, 3, [32], 4, 51, wood),
        ...her([37, 44, 51, 58, 65, 72, 79], (y) => [["r", x + 4, y, 17, 1, wood]]),
      ]),
      ...steps(56, 100, 98), ["r", 70, 12, 70, 12, "#bf202b"],
      ...her([0, 3, 6, 9], (i) => [["r", 58 + i, 12 + i, 94 - i * 2, 2, coral]]), ["harf", 72, 14, "ANKARA GARI", cream],
    ],
    gece: [["harf", 72, 14, "ANKARA GARI", "#ffffff"], ["r", 57, 40, 96, 1, sun]],
    parlak: [[58, 12, 94, 12], [57, 40, 96, 1]], projektor: [[105, 18, 45, "#ff5250"], [46, 85, 39, sun], [164, 85, 39, sun]],
  },
  // Three pointed arches under a deep eave with a strip of blue tiles.
  ikinci: {
    w: 170, h: 117, ox: 0, oy: 0,
    ciz: [
      ["tas", 5, 40, 160, 72, "#be9984"], ["r", 2, 35, 166, 5, "#454054"],
      ...her([7, 126], (x) => [
        ["tas", x, 40, 37, 70, "#c9af95"], ["r", x - 2, 34, 41, 3, "#675059"], ["r", x - 3, 33, 43, 1, cream],
        ...pencereler(x + 4, x + 32, 2, [46], 11, 20, cream, "kemer"), ...pencereler(x + 5, x + 31, 2, [81], 9, 21, "#876259"),
        ["korkuluk", x + 2, 65, 33, "#e2c9a4"], ["r", x + 3, 76, 31, 2, "#6caebb"],
      ]),
      ...bayrak(84, 28, 26), ["tas", 44, 27, 82, 84, "#dabda5"], ["r", 42, 25, 86, 4, wood],
      ["r", 38, 23, 94, 3, ink], ["r", 36, 21, 98, 2, "#c2aaa0"],
      ...her([48, 74, 100], (x) => [
        ["blok", x, 30, 22, 6, "#17508b"],
        ...her([3, 9, 15], (i) => [["satir", x + i, 31, [".x..", "xhx.", ".xxh", "x..x"], { x: teal, h: cream }]]),
        ...niche(x - 1, 38, 24, 66, "#fff0cb", "#86585b"), ["kemer", x + 4, 49, 14, 19, wood],
        ["r", x + 1, 69, 20, 3, cream], ["cam", x + 4, 77, 14, 23, "#d8b599"],
      ]),
      ["blok", 70, 69, 30, 42, "#f2e1ca"], ["kemer", 75, 80, 20, 29, wood],
      ["r", 74, 90, 22, 3, "#905e40"], ["r", 84, 91, 2, 18, wood], ...steps(68, 110, 34),
    ],
    gece: [["r", 45, 28, 80, 1, teal]], parlak: [[45, 28, 80, 8]], projektor: [[85, 84, 47, sun], [85, 31, 32, "#58c6fe"]],
  },
  // Low and broad, with braces and basement grilles rather than a second storey.
  birinci: {
    w: 158, h: 92, ox: 0, oy: 0,
    ciz: [
      ["tas", 6, 39, 146, 50, "#ae8276"], ["tas", 6, 73, 146, 16, "#8c6b68"],
      ["cati", 2, 21, 154, 20, "#d86342", 27, "kiremit"], ["blok", 24, 11, 6, 16, "#d49b7e"], ["r", 23, 10, 8, 3, cream],
      ["r", 3, 40, 152, 3, wood], ...pencereler(11, 147, 10, [48], 9, 20, "#f4ceaa", "kemer"),
      ...her([6, 35, 116, 145], (x) => [["l", x, 42, x + 6, 53, wood], ["l", x + 1, 42, x + 7, 53, wood]]),
      ["tas", 49, 23, 60, 61, "#be9681"], ["cati", 42, 4, 74, 21, "#e47251", 32, "kiremit"],
      ["r", 43, 24, 72, 3, "#5b3634"], ["l", 44, 27, 51, 41, wood], ["l", 114, 27, 107, 41, wood],
      ...pencereler(56, 102, 5, [31], 5, 6, wood), ["blok", 53, 41, 52, 31, "#e0ae88"],
      ...pencereler(58, 100, 3, [44], 11, 25, wood, "kemer"), ["r", 4, 71, 150, 3, "#ebc6ab"],
      ...her([12, 32, 55, 74, 93, 116, 136], (x) => [
        ["r", x, 78, 10, 6, ink], ...her([1, 4, 7], (i) => [["r", x + i, 78, 1, 6, "#b3a7a1"]]),
      ]),
      ["blok", 3, 87, 152, 3, "#af897c"],
    ],
    gece: [["r", 50, 26, 58, 1, sun]], parlak: [[50, 26, 58, 1]], projektor: [[33, 72, 37, sun], [116, 70, 39, sun]],
  },
  cami: {
    w: 172, h: 148, ox: 0, oy: 0,
    ciz: [
      ...minare(17, 140, 138, 2, "#cb6951", "#576782"), ["tas", 10, 110, 13, 34, "#c7957c"],
      ["tugla", 30, 69, 134, 74, "#cc694f"], ["cati", 24, 46, 146, 25, "#a44135", 34, "kiremit"],
      ["r", 24, 70, 146, 4, wood], ["r", 30, 74, 134, 2, "#773b3c"],
      ...her([34, 53, 72, 91, 110, 129, 148], (x) => [
        ...niche(x, 78, 12, 24, "#ea9672", "#863f3b"), ["kemer", x + 3, 85, 6, 15, wood],
        ...niche(x - 3, 109, 18, 33, "#e98f68", "#5c3940"), ["kemer", x + 1, 120, 10, 20, wood],
        ["blok", x - 4, 126, 4, 16, "#dcc0a5"],
      ]),
      ["r", 29, 104, 136, 3, "#ecb780"], ["r", 29, 107, 136, 1, wood],
      ["blok", 26, 142, 141, 4, "#e3c4ae"], ["r", 96, 40, 2, 7, "#d89a4c"], ["e", 97, 42, 2, 2, sun],
    ],
    gece: [["r", 8, 57, 18, 2, sun], ["r", 8, 90, 18, 2, sun], ["r", 30, 106, 134, 1, "#ffd484"]],
    parlak: [[8, 57, 18, 2], [8, 90, 18, 2], [30, 106, 134, 1]], projektor: [[17, 80, 43, sun], [94, 120, 57, "#ff985b"]],
  },
  // The chipped ends of the cella wall, lintel, inscription and steel stays.
  tapinak: {
    w: 125, h: 119, ox: 0, oy: 0,
    ciz: [
      ["tas", 13, 24, 13, 84, "#c7ad99"], ["tas", 14, 18, 9, 6, "#cab9a2"],
      ["tas", 35, 10, 14, 99, "#d8c2a8"], ["blok", 37, 4, 8, 7, "#eddac3"],
      ["tas", 47, 19, 13, 90, "#c7b698"], ["tas", 59, 31, 22, 78, "#e3c8a8"],
      ["tas", 80, 40, 17, 69, "#ccb190"], ["tas", 96, 36, 9, 72, "#bb9e8e"],
      ["blok", 9, 29, 38, 9, "#f2dabc"], ["r", 11, 39, 34, 2, "#876e69"],
      ...her([18, 37], (x) => [["r", x, 42, 3, 62, "#f3e4cb"], ["r", x + 3, 42, 1, 62, "#98806c"]]),
      ...her([23, 47, 71, 95], (y) => [["r", 43, y, 3, 4, "#604f52"], ["r", 42, y + 4, 4, 1, cream]]),
      ...her([51, 55, 59, 63, 67, 71, 75], (y) => [["r", 53, y, 13, 1, "#aa876f"], ["r", 68, y, y % 6 + 6, 1, "#a5826b"]]),
      ...her([83, 101], (x) => [
        ["r", x, 34, 2, 72, "#435463"], ["l", x, 36, x + 17, 105, "#546479"], ["l", x + 1, 36, x + 18, 105, "#869dad"],
      ]),
      ...her([38, 57, 79], (y) => [["r", 81, y, 24, 2, "#506074"]]),
      ["tas", 6, 104, 113, 12, "#d7b995"], ["blok", 3, 113, 119, 4, "#e7caaa"],
      ...her([5, 24, 53, 100], (x) => [["govde", x, 99, 15, 11, "#d1ae9b"], ["e", x + 7, 99, 7, 2, cream]]),
    ],
    gece: [["r", 14, 95, 2, 10, sun], ["r", 48, 92, 2, 12, sun]], parlak: [[14, 95, 2, 10], [48, 92, 2, 12]],
    projektor: [[26, 85, 46, "#ffb55b"], [83, 73, 38, "#fea978"]],
  },
  // The curtain steps down the crag. Arrow slits and square merlons follow each change of level.
  kale: {
    w: 200, h: 144, ox: 0, oy: 0,
    ciz: [
      ...bayrak(100, 44, 34), ["alinlik", 2, 40, 196, 99, "#795767"],
      ["tas", 28, 63, 147, 52, "#b37863"], ["tas", 50, 52, 101, 47, "#ca8870"],
      ...her([30, 40, 154, 164], (x) => [["blok", x, 57, 6, 7, "#db9a7e"]]),
      ...her([52, 62, 72, 82, 112, 122, 132, 142], (x) => [["blok", x, 46, 6, 7, "#e2a98a"]]),
      ...her([19, 51, 87, 124, 156], (x) => {
        const y = x === 87 ? 38 : x === 51 || x === 124 ? 55 : 70;
        return [
          ["tas", x, y, 26, 48, "#cf937b"], ["r", x + 21, y, 5, 47, "#895b57"],
          ["blok", x - 1, y, 28, 5, "#b27766"],
          ...her([0, 10, 20], (i) => [["blok", x + i, y - 6, 6, 7, "#e4ac8c"], ["r", x + i + 2, y + 11, 2, 6, "#523942"]]),
          ["r", x, y + 24, 22, 2, "#f2bf98"], ["blok", x + 6, y + 30, 8, 5, "#a56f61"],
        ];
      }),
      ["alinlik", 4, 75, 192, 65, "#775768"], ["alinlik", 52, 74, 81, 65, "#ae7980"],
      ...her([2, 29, 57, 85, 113, 142, 167], (x) => {
        const y = 75 + Math.floor(Math.abs(x - 85) * 0.45);
        return [
          ["alinlik", x, y, 29, 140 - y, "#c28d82"], ["alinlik", x + 13, y + 8, 13, 131 - y, "#855b68"],
          ["l", x + 14, y + 2, x + 9, y + 17, "#ffd2a0"], ["l", x + 9, y + 17, x + 2, 138, "#97606a"],
          ["e", x + 12, 137, 12, 4, "#77753e"], ["e", x + 9, 135, 6, 3, "#b0ac53"],
        ];
      }),
      ["r", 3, 140, 193, 2, "#50523b"],
    ],
    gece: [...her([27, 59, 95, 132, 164], (x) => [["e", x, x === 95 ? 75 : 95, 2, 1, sun]])],
    parlak: [[100, 10, 24, 16]], projektor: [[34, 93, 32, sun], [97, 71, 49, "#ff9571"], [163, 93, 34, sun]],
  },
  // Stepped eaves, timber braces under projecting bays and geranium boxes.
  hamamonu: {
    w: 176, h: 112, ox: 0, oy: 0,
    ciz: [
      ...her([3, 60, 117], (x) => {
        const y = x === 3 ? 37 : x === 60 ? 24 : 32, beam = x === 60 ? "#432e3a" : wood;
        return [
          ["blok", x + 1, y, 54, 108 - y, "#ddc6af"], ["tas", x + 1, 96, 54, 13, "#a59087"],
          ["blok", x + 5, 78, 14, 30, beam], ["cam", x + 8, 81, 8, 8, "#9b6244"], ["p", x + 15, 97, sun],
          ...pencereler(x + 25, x + 48, 2, [78], 9, 16, beam),
          ["l", x + 1, 68, x + 9, 78, beam], ["l", x + 53, 68, x + 45, 78, beam],
          ["blok", x, y, 55, 68 - y, x === 60 ? cream : "#fff8ed"],
          ["r", x, 67, 55, 4, beam], ["r", x, y, 2, 68 - y, beam], ["r", x + 53, y, 2, 68 - y, beam],
          ...pencereler(x + 5, x + 50, 4, [y + 6], 8, 57 - y, beam),
          ["r", x + 4, y + 12, 47, 1, beam], ["r", x, y, 55, 3, beam],
          ["blok", x + 39, y - 21, 6, 15, "#d69f80"], ["cati", x - 1, y - 16, 58, 17, x === 3 ? "#b84b3f" : "#d96847", 13, "kiremit"],
          ["korkuluk", x + 2, 61, 50, beam],
          ...her([6, 30], (i) => [
            ["blok", x + i, 63, 17, 5, "#b05635"], ["e", x + i + 8, 62, 9, 3, "#38764c"],
            ["e", x + i + 3, 60, 2, 2, coral], ["e", x + i + 10, 62, 2, 2, "#ff5a98"], ["p", x + i + 14, 60, sun],
          ]),
        ];
      }),
      ["blok", 2, 108, 171, 3, "#d1a683"],
    ],
    gece: her([24, 81, 138], (x) => [["e", x, 76, 2, 2, sun]]),
    parlak: [[22, 74, 4, 4], [79, 74, 4, 4], [136, 74, 4, 4]], projektor: [[24, 76, 23, sun], [81, 76, 24, sun], [138, 76, 23, sun]],
  },
  palas: {
    w: 184, h: 125, ox: 0, oy: 0,
    ciz: [
      ["blok", 10, 50, 164, 69, "#f1d4ab"], ["r", 5, 46, 174, 5, wood],
      ...pencereler(13, 171, 12, [60, 90], 9, 21, cream, "kemer"), ["r", 9, 83, 166, 3, cream],
      ...her([6, 143], (x) => [
        ["blok", x, 26, 35, 92, "#ffe3bd"], ["r", x - 4, 22, 43, 4, ink], ["r", x - 5, 20, 45, 2, "#c19a7d"],
        ...her([1, 7, 13, 19, 25, 31], (i) => [["blok", x + i, 28, 3, 5, "#d8ae82"]]),
        ...pencereler(x + 6, x + 29, 3, [37], 5, 8, cream), ...niche(x + 6, 48, 23, 35, cream, "#9e7865"),
        ["kemer", x + 10, 56, 15, 24, cream], ["korkuluk", x + 2, 76, 31, cream], ["blok", x, 84, 35, 4, "#eccca0"],
        ["kemer", x + 10, 92, 15, 22, cream],
      ]),
      ["kubbe", 92, 37, 24, 20, "#596e8b"], ["kulah", 92, 6, 23, 12, "#61738b", 0.6],
      ["l", 92, 2, 92, 9, ink], ["e", 92, 6, 2, 2, sun], ["blok", 66, 36, 52, 81, "#ffe7c4"],
      ...her([66, 72, 78, 84, 90, 96, 102, 108, 114], (x) => [["alinlik", x, 32, 4, 5, cream]]),
      ["r", 65, 40, 54, 3, "#bd8b71"], ...niche(70, 48, 44, 69, "#e0ac82", "#6e4750"),
      ["kemer", 79, 61, 26, 33, cream], ["korkuluk", 74, 85, 36, cream], ["cam", 80, 96, 24, 20, wood],
      ...steps(68, 117, 48),
    ],
    gece: [["r", 75, 85, 34, 1, sun]], parlak: [[75, 85, 34, 1]], projektor: [[92, 90, 50, sun], [92, 27, 31, "#80d5ff"]],
  },
  zafer: {
    w: 116, h: 119, ox: 0, oy: -119, sh: [58, 114, 55, 5],
    ciz: [
      ["blok", 32, 57, 52, 52, "#d8bda0"], ["r", 75, 59, 9, 48, "#b99b8d"], ["blok", 29, 56, 58, 5, "#f9dfbe"],
      ["r", 39, 66, 33, 25, "#c49f85"], ["r", 40, 67, 32, 24, "#d9b99b"],
      ...her([43, 52, 61], (x) => [
        ["e", x + 2, 72, 2, 2, "#a88473"], ["l", x + 2, 74, x, 86, "#fae1ba"],
        ["l", x + 3, 74, x + 7, 86, "#b79281"], ["l", x, 80, x + 8, 72, "#fff1c9"],
      ]),
      ["blok", 27, 95, 62, 17, "#c8a78e"], ["blok", 25, 95, 66, 4, "#f4d9ac"],
      ["satir", 17, 2, horse.flatMap((row) => {
        const line = row.replace(/./g, "$&$&");
        return [line, line];
      }), bronze],
      ...her([10, 92], (x) => [
        ["blok", x - 4, 102, 22, 9, "#e9ceaa"], ["satir", x, 82, x === 10 ? sentinel : sentinel.map((s) => [...s].reverse().join("")), bronze], ["l", x - 4, 78, x + 12, 101, bronze.s],
      ]),
      ...steps(6, 111, 104),
    ],
    projektor: [[36, 54, 35, sun], [78, 88, 38, "#ffae61"]],
  },
  // Hammered trays on hooks and long-handled coffee pots.
  bakir: {
    w: 74, h: 60, ox: 0, oy: -60, sh: [37, 57, 35, 3],
    ciz: [
      ["blok", 6, 4, 62, 53, wood], ["r", 9, 8, 56, 35, "#462631"],
      ...her([17, 37, 57], (x) => [
        ["r", x, 7, 1, 7, cream], ["e", x, 21, 9, 9, "#f89861"],
        ["e", x, 21, 8, 8, "#a34733"], ["e", x, 21, 6, 6, "#df7746"], ["e", x, 21, 3, 3, sun],
        ["l", x - 7, 19, x - 3, 14, cream], ["p", x + 5, 26, sun],
      ]),
      ["blok", 2, 3, 70, 6, "#18868b"], ["blok", 3, 43, 68, 14, "#904538"],
      ...her([9, 22, 35, 48], (x) => [
        ["l", x + 4, 36, x + 15, 30, "#f5b758"], ["govde", x, 35, 8, 8, "#f99755"], ["r", x - 1, 35, 10, 1, sun],
        ["r", x + 1, 37, 2, 4, cream], ["r", x - 1, 43, 10, 2, "#732e28"],
      ]),
      ["harf", 22, 47, "BAKIR", cream],
    ],
    gece: [["r", 5, 8, 64, 1, teal]], parlak: [[5, 8, 64, 1], [22, 47, 30, 7]], projektor: [[37, 26, 34, "#ff963f"]],
  },
  // The marquee hangs just above the velvet curtains. The runner widens down the steps.
  morcep: {
    w: 54, h: 35, ox: 0, oy: -35, sh: [27, 32, 24, 2],
    ciz: [
      ["blok", 5, 6, 44, 23, "#57264d"], ["r", 9, 14, 36, 14, "#2e1434"],
      ["r", 17, 14, 20, 14, "#c47b4d"], ["r", 18, 14, 18, 14, "#160f26"],
      ...her([19, 28], (x) => [
        ["blok", x, 16, 7, 11, "#532656"], ["l", x, 21, x + 4, 17, "#925086"],
      ]),
      ...her([25, 28], (x) => [["r", x, 22, 1, 3, sun]]),
      ...her([10, 38], (x) => [
        ["r", x, 15, 6, 12, "#8e164b"], ["r", x + 2, 15, 2, 12, "#d8285d"],
        ["r", x, 22, 6, 1, sun], ["r", x + 1, 23, 4, 1, "#bc6939"],
      ]),
      ["blok", 4, 1, 46, 12, "#993f9f"], ["r", 6, 2, 42, 9, "#2d1242"],
      ["harf", 8, 2, "MOR CEP", "#ff90de"],
      ["r", 2, 11, 50, 2, "#ce52ab"], ["blok", 1, 12, 52, 4, "#761452"],
      ...her([3, 7, 11, 15, 19, 23, 27, 31, 35, 39, 43, 47, 51], (x) => [["p", x, 13, cream], ["p", x, 14, sun]]),
      ...steps(9, 28, 36),
      ...her([0, 2, 4], (d) => [
        ["r", 18 - d, 28 + d, 18 + 2 * d, 2, "#991b3b"], ["r", 18 - d, 28 + d, 18 + 2 * d, 1, "#f12e42"],
        ["r", 19 - d, 28 + d, 1, 2, sun], ["r", 34 + d, 28 + d, 1, 2, sun],
      ]),
    ],
    gece: [
      ["harf", 8, 2, "MOR CEP", "#ffd3ff"], ["r", 2, 11, 50, 1, "#ff40b9"],
      ...her([7, 46], (x) => [["r", x, 16, 1, 11, "#ed5cff"]]),
    ],
    parlak: [[6, 2, 42, 9], [2, 11, 50, 4], [7, 16, 1, 11], [46, 16, 1, 11]],
    projektor: [[27, 9, 24, "#fd4aba"], [27, 27, 11, coral]],
  },
  // Two bays of the bedesten, lead over alternating brick and stone.
  bedesten: {
    w: 58, h: 77, ox: 0, oy: -77, sh: [29, 73, 27, 3],
    ciz: [
      ...her([15, 43], (x) => [
        ["r", x, 2, 1, 5, wood], ["e", x, 4, 1.5, 1.5, sun],
        ["kubbe", x, 18, 13, 12, "#728699"], ["blok", x - 13, 18, 26, 3, "#a18370"],
        ["tas", x - 12, 21, 24, 9, "#d7b593"],
        ...her([-7, 0, 7], (d) => [["kemer", x + d - 2, 22, 4, 6, wood]]),
      ]),
      ["almasik", 3, 30, 52, 40, "#cda988", "#b17154"], ["blok", 1, 29, 56, 4, "#e3c39d"],
      ...her([6, 45], (x) => [
        ["kemer", x, 43, 7, 14, "#e7caab"], ["r", x, 49, 7, 1, wood], ["r", x, 54, 7, 1, wood],
        ["blok", x - 1, 58, 9, 2, "#f3cb9c"],
      ]),
      ["tas", 15, 35, 28, 35, "#ead0ad"], ["blok", 13, 33, 32, 3, "#c69874"],
      ...niche(17, 41, 24, 29, "#ac7251", "#513538"),
      ["levha", 29, 36, "MÜZE", "#603b32", cream],
      ["r", 21, 52, 16, 18, "#291f2b"],
      ...her([22, 30], (x) => [
        ["blok", x, 53, 6, 17, "#8a4d39"], ["r", x, 57, 6, 1, wood], ["r", x, 66, 6, 1, wood],
      ]),
      ...her([26, 31], (x) => [["p", x, 61, sun], ["p", x, 62, "#ba7c3f"]]),
      ...steps(15, 70, 28),
    ],
    gece: [["r", 20, 51, 18, 1, sun], ["r", 28, 54, 2, 16, "#ffad55"]],
    parlak: [[17, 36, 24, 11], [20, 51, 18, 1], [28, 54, 2, 16]],
    projektor: [[29, 49, 23, sun], [15, 18, 14, "#ffba7b"], [43, 18, 14, "#ffba7b"]],
  },
  // Gençlik Parkı. The wheel shows through between the spokes, behind the rowing pool.
  havuz: {
    w: 85, h: 45, ox: 0, oy: -45, sh: [44, 39, 36, 5],
    ciz: [
      ["e", 48, 35, 36, 9, "#ab7964"], ["e", 48, 34, 36, 8, "#fbd699"],
      ["e", 48, 34, 34, 7, "#297199"], ["e", 48, 35, 32, 5, "#3fc4ce"],
      ...her([27, 39, 67], (x) => [["r", x, 34, 6, 1, "#8bf1de"], ["r", x + 2, 37, 5, 1, teal]]),
      ["l", 20, 3, 20, 31, cream], ["l", 6, 17, 34, 17, cream],
      ["l", 10, 7, 30, 27, cream], ["l", 30, 7, 10, 27, cream],
      ...her([-1, 1], (s) => [
        ["l", 20, 3, 20 + 6 * s, 4, coral], ["l", 20 + 6 * s, 4, 20 + 10 * s, 7, coral],
        ["l", 20 + 10 * s, 7, 20 + 13 * s, 11, coral], ["l", 20 + 13 * s, 11, 20 + 14 * s, 17, coral],
        ["l", 20 + 14 * s, 17, 20 + 13 * s, 23, coral], ["l", 20 + 13 * s, 23, 20 + 10 * s, 27, coral],
        ["l", 20 + 10 * s, 27, 20 + 6 * s, 30, coral], ["l", 20 + 6 * s, 30, 20, 31, coral],
        ["l", 20, 17, 20 + 9 * s, 38, ink], ["l", 20 + s, 17, 20 + 10 * s, 38, sun],
      ]),
      ["blok", 7, 37, 26, 4, "#a85c54"], ["e", 20, 17, 4, 4, "#dd3763"], ["e", 20, 17, 2, 2, sun],
      ...her([3, 31], (y) => [["blok", 17, y, 6, 4, "#df3749"], ["r", 17, y, 6, 1, cream]]),
      ...her([6, 34], (x) => [["blok", x - 3, 17, 6, 4, "#3775c5"], ["r", x - 3, 17, 6, 1, cream]]),
      ...her([10, 30], (x) => [
        ["blok", x - 3, 7, 6, 4, sun], ["r", x - 3, 7, 6, 1, cream],
        ["blok", x - 3, 27, 6, 4, "#e3569e"], ["r", x - 3, 27, 6, 1, cream],
      ]),
      ["e", 67, 30, 9, 1.5, "#b0f9ef"], ["r", 66, 14, 2, 16, "#dbfff4"],
      ...her([-1, 1], (s) => [
        ["l", 67, 25, 67 + 4 * s, 19, "#7aeae4"], ["l", 67 + 4 * s, 19, 67 + 7 * s, 23, cream],
        ["r", 67 + 8 * s, 25, 1, 3, "#affff2"], ["p", 67 + 2 * s, 16, cream],
      ]),
      ["e", 50, 37, 11, 1, "#246182"], ["r", 42, 33, 16, 4, coral], ["r", 40, 32, 20, 2, cream],
      ["e", 50, 32, 8, 1.5, wood], ["r", 48, 31, 3, 2, sun],
      ["l", 46, 31, 55, 38, "#ffdea0"], ["r", 54, 38, 4, 1, cream],
    ],
    gece: [
      ["e", 20, 17, 2, 2, cream], ["r", 66, 14, 2, 16, teal],
      ...her([10, 30], (x) => [["r", x - 2, 7, 4, 1, "#ff79d7"], ["r", x - 2, 27, 4, 1, "#ff79d7"]]),
      ...her([3, 31], (y) => [["r", 18, y, 4, 1, sun]]),
      ...her([6, 34], (x) => [["r", x - 2, 17, 4, 1, teal]]),
      ["r", 64, 32, 6, 1, teal], ["r", 66, 35, 3, 1, teal], ["r", 37, 33, 3, 1, "#ff79d7"],
    ],
    parlak: [[9, 7, 23, 1], [3, 17, 34, 1], [9, 27, 23, 1], [17, 3, 6, 1], [17, 31, 6, 1], [66, 14, 2, 16]],
    projektor: [[20, 17, 19, "#ff629c"], [67, 28, 16, teal]],
  },
  dolmus: dolmus("#3f8fd0"), bayrak: bayrakDiregi(),
};
