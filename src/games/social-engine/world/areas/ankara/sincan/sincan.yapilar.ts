// Sincan, 2017. An open mainline platform at the station. Red and white tulips in the square.
import type { Komut, Resim } from "../../../plan.ts";
import { her, minare, pencereler, ton } from "../../ortak.yapilar.ts";
import { ev } from "../evler.yapilar.ts";

const ink = "#1d213a", steel = "#56627c", wood = "#815035", milk = "#fff7df", amber = "#ffca73", red = "#e03745", cyan = "#7ef3ff";

const tree = (x: number, y: number): Komut[] => [
  ["r", x - 1, y - 26, 3, 26, wood], ["e", x, y - 24, 10, 13, "#265942"],
  ["e", x - 2, y - 28, 8, 10, "#488242"], ["e", x - 4, y - 31, 4, 5, "#84ae4a"],
  ["l", x, y - 8, x - 3, y - 21, "#613f34"],
];
const flowers = (x: number, y: number, color: string): Komut[] => [
  ["e", x, y, 12, 4, "#38703f"], ...her([-9, -5, -1, 3, 7], (i) => [
    ["r", x + i, y - 6, 1, 7, "#62a551"], ["e", x + i, y - 5 + (i % 3), 2, 2, color],
    ["p", x + i - 1, y - 6 + i % 3, "#ffe9af"],
  ]),
];
const tulip = (x: number, y: number, color: string): Komut[] => [
  ["satir", x, y, [
    "h.......h.......d", "hh.....hl......ld", "hhl...hllm....lmd", "hlhl.hlllmh..lmmd",
    "hlmhhlllmlhhllmmd", "hlmmhhlmmmhllmmmd", "hlmmmhhmmhllmmmmd", "hlmmmmhlllhmmmmmd",
    ".hlmmhlllmhhmmmd.", ".hlmhllmmmmhmmsd.", ".hlhllmmmmmhmmsd.", "..hllmmmmmmhmsd..",
    "..hlmmmmmmmmsdd..", "...hlmmmmmmssd...", "....hmmmmsssd....", ".....hmmsssd.....", ".......ddd.......",
  ], { h: ton(color, 1.6), l: ton(color, 1.2), m: color, s: ton(color, 0.82), d: ton(color, 0.66) }],
];

export const YAPILAR: Record<string, Resim> = {
  evPres: ev("lojman", 6, 3, 0, "DÖNÜŞ PRES", "tools"),
  evServis: ev("koop", 5, 2, 1, "BEŞ KALA", "plain"),
  evEczane: ev("blok", 5, 2, 1, "ECZANE", "drug"),
  evConta: ev("blok", 6, 3, 2, "HALKA", "tools"),
  evNalbur: ev("lojman", 5, 2, 1, "PERÇİN", "tools"),
  evKarakol: ev("tas", 6, 3, 2, "POLİS", "plain"),
  evCinar: ev("koop", 7, 3, 2, "BEŞDAL"),
  evBerber: ev("yetmis", 5, 2, 1, "KESKİN", "hair"),
  evCicek: ev("bahce", 4, 2, 0, "ÇİY", "plain"),
  evTerzi: ev("koop", 5, 2, 2, "RENKLİ İPLİK", "cloth"),
  evKahve: ev("yetmis", 6, 3, 0, "ZARALTI", "tea"),
  evSaat: ev("bahce", 4, 2, 1, "İLERİ", "plain"),
  evSaglik: ev("tas", 4, 2, 1, "SEDİR", "plain"),
  evPerde: ev("yetmis", 3, 1, 2, "GÜNIŞIĞI", "cloth"),
  evSen: ev("koop", 4, 2, 0, "ÜÇGEN"),
  // The glass at Lale Meydanı has a red tulip on either side of the bench.
  laleBekleme: {
    w: 78, h: 46, ox: 0, oy: -46, sh: [39, 42, 36, 3],
    ciz: [
      ["r", 5, 12, 68, 28, "#366086"], ["r", 7, 14, 64, 18, "#669cab"],
      ...her([10, 31, 52], (x) => [["l", x, 25, x + 9, 16, "#8ccad2"], ["l", x, 22, x + 6, 16, "#c5e3e7"]]),
      ["r", 6, 25, 66, 2, milk], ["r", 7, 17, 15, 20, ink], ["r", 9, 19, 11, 16, milk], ["r", 9, 19, 11, 3, red],
      ...her([23, 26, 29, 32], (y) => [["r", 10, y, 5, 1, steel], ["r", 17, y, 2, 1, "#b32038"]]),
      ...her([4, 23, 50, 71], (x) => [["blok", x, 13, 3, 30, steel], ["r", x, 38, 3, 5, ink]]),
      ...her([30, 62], (x) => [
        ["r", x, 23, 1, 6, milk], ["l", x, 28, x + 3, 26, milk], ["r", x - 2, 20, 5, 3, red],
        ["r", x - 2, 18, 1, 2, red], ["r", x + 2, 18, 1, 2, red], ["p", x, 19, red],
      ]),
      ...her([32, 60], (x) => [["r", x, 34, 3, 10, ink]]),
      ["blok", 29, 31, 38, 4, "#e28d46"], ["blok", 28, 36, 40, 4, "#d07430"],
      ["blok", 1, 2, 76, 13, "#cb1d32"], ["r", 5, 14, 67, 1, "#851736"], ["harf", 6, 4, "LALE MEYDANI", milk],
    ],
    parlak: [[4, 3, 70, 11], [8, 18, 13, 18]], gece: [["r", 7, 15, 63, 1, cyan]], projektor: [[37, 25, 34, "#9befff"]],
  },
  // The little train of the park: an engine with a face of brass and two carriages (sincan.mulk.ts).
  tren: {
    w: 79, h: 33, ox: 0, oy: -31, sh: [39, 30, 36, 2],
    ciz: [
      ["r", 1, 30, 77, 1, "#6a5a60"], ...her([4, 14, 24, 34, 44, 54, 64, 74], (x) => [["r", x, 31, 3, 1, "#8a5a3a"]]),
      // the engine
      ["blok", 4, 14, 14, 11, "#c8344a"], ["blok", 17, 8, 9, 17, "#a82840"], ["r", 19, 10, 5, 6, "#a8e0ea"], ["r", 15, 6, 13, 2, "#ffd86a"], ["blok", 6, 7, 5, 8, "#3a3a56"], ["r", 5, 5, 7, 2, "#ffd86a"],
      ["e", 3, 19, 2, 4, "#ffd86a"], ["p", 3, 18, "#fff6e4"], ["r", 1, 24, 6, 3, "#3a3a56"], ["r", 4, 20, 14, 1, "#ffd86a"],
      // the carriages, each under its striped roof
      ...her([30, 55], (x) => [
        ["blok", x, 17, 21, 8, x === 30 ? "#2f8f94" : "#e0a030"], ["r", x + 1, 19, 19, 1, "#fff6e4"], ["r", x + 1, 8, 1, 9, "#5a3a2c"], ["r", x + 19, 8, 1, 9, "#5a3a2c"], ["r", x + 10, 8, 1, 9, "#5a3a2c"],
        ...[0, 1, 2, 3, 4, 5, 6].map((i): Komut => ["r", x - 1 + i * 3, 5, 3, 3, i % 2 ? "#fff6e4" : "#ff5fa8"]), ["r", x + 4, 14, 4, 3, "#8a5a3a"], ["r", x + 13, 14, 4, 3, "#8a5a3a"], ["r", x - 4, 23, 4, 1, "#3a3a56"],
      ]),
      ...her([7, 14, 22, 34, 46, 59, 71], (x) => [["e", x, 27, 3, 3, "#2b2436"], ["p", x, 27, "#ffd86a"]]),
    ],
    gece: [["r", 1, 17, 3, 4, "#fff2b0"], ...[33, 40, 47, 58, 65, 72].map((x): Komut => ["r", x, 9, 2, 2, "#ffe08a"])], parlak: [[1, 16, 4, 6], [30, 5, 46, 6], [19, 10, 5, 6]], projektor: [[2, 19, 20, "#ffe08a"], [40, 12, 20, "#ff9ad5"], [66, 12, 20, "#ffd27a"]],
  },
  // Long low canopies and a double track with a yellow safety line.
  gar: {
    w: 199, h: 98, ox: 0, oy: 0,
    ciz: [
      ["r", 3, 67, 193, 28, "#9b9083"], ...her([18, 145], (x) => [
        ["blok", x, 4, 5, 70, "#a6acaf"], ["r", x - 5, 12, 40, 2, steel], ["l", x + 3, 6, x + 32, 13, steel],
        ...her([8, 27], (i) => [["r", x + i, 8, 4, 4, ink], ["r", x + i + 1, 14, 2, 8, ink]]),
      ]),
      ["r", 3, 9, 193, 1, ink], ["r", 3, 21, 193, 1, steel],
      ["blok", 5, 29, 78, 43, "#b3c3c4"], ["r", 8, 34, 72, 33, steel], ...pencereler(10, 77, 6, [36], 9, 29, ink),
      ["r", 9, 47, 69, 2, "#b7c4ce"], ["r", 53, 48, 20, 20, "#163353"], ["r", 61, 48, 2, 20, "#b0c1c4"],
      ["blok", 3, 26, 82, 10, "#39518a"], ["levha", 44, 26, "SİNCAN", "#27457e", milk],
      ...her([92, 131, 170], (x) => [
        ["r", x, 37, 4, 35, "#8797a8"], ["l", x + 1, 50, x - 11, 36, steel], ["l", x + 1, 50, x + 15, 36, steel],
      ]),
      ["blok", 77, 32, 117, 6, "#a9bdc9"], ["r", 77, 37, 117, 2, "#3c6386"],
      ...her([101, 141], (x) => [
        ["r", x, 60, 25, 5, steel], ["r", x + 2, 65, 2, 6, ink], ["r", x + 21, 65, 2, 6, ink],
        ["r", x, 55, 25, 3, "#8cb2cd"],
      ]),
      ["e", 119, 44, 7, 7, ink], ["e", 119, 44, 6, 6, milk], ["l", 119, 44, 119, 40, ink], ["l", 119, 44, 122, 45, ink],
      ["blok", 2, 70, 195, 8, "#bbb5a8"], ["r", 2, 71, 194, 2, "#ffcb33"],
      ...her([6, 19, 32, 45, 58, 71, 84, 97, 110, 123, 136, 149, 162, 175, 188], (x) => [["blok", x, 79, 5, 15, "#716362"]]),
      ...her([81, 90], (y) => [["r", 2, y, 195, 3, steel], ["r", 2, y, 195, 1, "#ddd3c5"]]),
    ],
    gece: [["r", 82, 38, 111, 1, cyan], ["r", 9, 47, 69, 1, amber]],
    parlak: [[82, 38, 111, 1], [22, 25, 44, 13], [112, 37, 14, 14]], projektor: [[50, 58, 35, amber], [140, 57, 38, "#9ae6ff"]],
  },
  // Lake, amphitheatre sails, a tree house and a gateway of piled pink boulders.
  harika: {
    w: 249, h: 128, ox: 0, oy: 0,
    ciz: [
      ["r", 6, 42, 237, 77, "#629546"], ...her([16, 34, 56, 73, 115, 132, 165, 182, 198, 215, 231], (x) => tree(x, 54)),
      ["r", 21, 28, 79, 24, "#253f47"], ...her([28, 49, 70, 91], (x) => [
        ["r", x - 7, 27, 2, 25, "#d5d5c8"], ["kulah", x, 8, 32, 19, "#d4e4ef", 0.7],
        ["l", x, 3, x, 10, steel], ["r", x - 8, 35, 16, 2, "#718c98"],
      ]),
      ["e", 118, 62, 111, 17, "#287f9b"], ["e", 120, 58, 104, 11, "#51a1b4"],
      ...her([42, 166], (x) => [
        ["e", x, 61, 11, 2, cyan], ["r", x - 1, 44, 2, 16, milk],
        ["l", x - 2, 47, x - 6, 60, cyan], ["l", x + 2, 47, x + 6, 60, cyan],
      ]),
      ...her([18, 50, 85, 108, 149, 192], (x) => [["r", x, 66 + x % 4, 20, 1, "#a4ecd9"]]),
      ["r", 3, 86, 243, 38, "#6fac43"], ["e", 124, 117, 74, 9, "#cda4a0"], ["r", 103, 74, 42, 44, "#dbb7a6"],
      ["e", 211, 58, 27, 23, "#317b47"], ["e", 206, 46, 24, 16, "#86b940"],
      ["govde", 202, 62, 14, 40, "#89533b"], ["blok", 192, 45, 33, 26, wood],
      ["alinlik", 186, 29, 45, 18, "#bf6933"], ["cam", 198, 50, 10, 13, "#f0daab"], ["r", 212, 51, 8, 19, "#4f302f"],
      ["korkuluk", 182, 65, 52, "#e2aa68"], ["r", 182, 72, 52, 3, wood],
      ...her([0, 1, 2, 3, 4, 5], (i) => [["blok", 182 - i * 4, 75 + i * 5, 16, 5, wood]]),
      ...her([16, 61], (x) => [
        ["govde", x + 1, 80, 13, 23, "#f7d9ac"], ["kubbe", x + 7, 84, 17, 16, "#ef5942"],
        ["e", x + 2, 75, 3, 3, milk], ["e", x + 14, 79, 2, 2, milk], ["kemer", x + 4, 89, 6, 12, wood],
      ]),
      ...her([91, 157], (x) => [
        ["e", x, 105, 15, 8, "#704d53"], ["e", x, 87, 12, 21, "#a47667"], ["e", x - 2, 82, 9, 16, "#c59679"],
        ["e", x, 64, 17, 10, "#986855"], ["e", x - 2, 60, 14, 7, "#dfa77f"],
      ]),
      ["e", 124, 58, 33, 14, "#ae7864"], ["e", 117, 52, 18, 8, "#d59d77"],
      ["levha", 124, 55, "HARİKALAR DİYARI", "#1e624e", "#fff497"],
      ...her([17, 41, 68, 94, 157, 181, 209, 232], (x) => flowers(x, 114 + x % 4, x % 2 ? "#ff6376" : amber)),
    ],
    gece: [["r", 73, 66, 102, 1, amber], ["r", 182, 71, 52, 1, amber], ["r", 41, 44, 2, 16, cyan]],
    parlak: [[72, 54, 104, 13], [182, 71, 52, 1], [41, 44, 2, 16]],
    projektor: [[45, 52, 30, "#68e6fb"], [92, 85, 32, "#ffbc64"], [155, 85, 32, "#ffba75"], [208, 61, 29, "#ff9773"]],
  },
  // Roof exhausts, strip glazing and a loading apron with a raised safety arm.
  osb: {
    w: 240, h: 116, ox: 0, oy: 0,
    ciz: [
      ...her([25, 44, 164], (x) => [
        ["govde", x, 6, 11, 50, "#9199a0"], ["blok", x - 2, 4, 15, 6, steel],
        ...her([14, 25], (y) => [["r", x, y, 11, 5, "#bb4c40"]]),
      ]),
      ["blok", 7, 43, 224, 57, "#c1c6c8"], ["blok", 5, 39, 229, 9, "#295585"],
      ...her([12, 58, 158, 197], (x) => [
        ["blok", x, 34, 26, 5, steel], ["r", x + 5, 30, 16, 4, "#a7acaf"],
        ["blok", x, 51, 30, 43, "#768390"], ["r", x + 3, 57, 24, 36, ink],
        ...her([57, 62, 67, 72, 77], (y) => [["r", x + 3, y, 24, 4, "#a2a9ac"]]),
        ["r", x + 4, 81, 22, 1, amber], ["r", x + 7, 89, 4, 10, "#ffb645"], ["r", x + 20, 89, 4, 10, "#ffb645"],
      ]),
      ["blok", 89, 20, 65, 79, "#e4d6b6"], ["r", 87, 18, 69, 5, steel],
      ...pencereler(94, 149, 6, [28, 46, 64], 8, 12, steel), ["r", 90, 60, 63, 2, steel],
      ["cam", 107, 81, 29, 17, ink], ["levha", 121, 71, "SANAYİ", "#254566", milk],
      ["r", 2, 99, 236, 15, "#858996"], ["r", 2, 110, 236, 2, "#dfd0b6"],
      ["blok", 57, 84, 31, 23, "#adbcc7"], ["cam", 60, 88, 24, 10, ink], ["r", 55, 82, 35, 4, "#215798"],
      ["blok", 89, 94, 5, 15, red], ...her([0, 1, 2], (i) => [["l", 91 + i, 96, 104 + i, 63, milk]]),
      ...her([0, 1, 2], (i) => [["l", 91 + i, 96, 94 + i, 89, red], ["l", 98 + i, 79, 100 + i, 73, red]]),
      ...her([7, 152], (x) => [["korkuluk", x, 100, 46, steel]]),
    ],
    gece: [["r", 6, 46, 227, 1, cyan], ["r", 58, 85, 30, 1, amber]],
    parlak: [[6, 46, 227, 1], [58, 85, 30, 1], [99, 70, 44, 13]],
    projektor: [[39, 93, 39, "#ffc267"], [121, 86, 36, cyan], [187, 90, 40, "#ffb256"]],
  },
  cadde: {
    w: 188, h: 106, ox: 0, oy: 0,
    ciz: [
      ...her([4, 64, 124], (x) => {
        const y = x === 64 ? 15 : 24, paint = x === 4 ? "#476789" : x === 64 ? "#bd6a56" : "#418880";
        return [
          ["blok", x, y, 59, 75 - y, "#e7d0ad"], ["cati", x - 2, y - 10, 63, 13, "#ae5841", 15, "kiremit"],
          ["r", x + 5, y - 11, 2, 9, steel], ["e", x + 6, y - 10, 4, 3, "#ddd9d4"],
          ["r", x + 17, y + 3, 5, 69 - y, paint], ["r", x + 37, y + 3, 5, 69 - y, paint],
          ...pencereler(x + 3, x + 56, 3, [y + 6, y + 24], 13, 13, milk),
          ...her([y + 15, y + 33], (h) => [["korkuluk", x + 1, h, 16, steel], ["korkuluk", x + 42, h, 16, steel]]),
          ["r", x, 69, 59, 31, ink], ...pencereler(x + 4, x + 55, 3, [82], 15, 17, steel),
          ["levha", x + 29, 68, x === 4 ? "YÜN" : x === 64 ? "KUMAŞ" : "TÜL", paint, milk],
          ...her([0, 12, 24, 36, 48], (i) => [
            ["r", x + i, 80, 6, 6, milk], ["r", x + i + 6, 80, 6, 7, paint],
            ["r", x + i + 3, 93 - i % 5, 4, 7, ton(paint, 1.4)],
          ]),
        ];
      }),
      ["blok", 2, 100, 184, 4, "#afa098"],
    ],
    gece: [["r", 5, 79, 177, 1, amber]],
    parlak: [[13, 67, 161, 13]], projektor: [[32, 90, 29, "#ff918a"], [93, 89, 34, amber], [153, 89, 32, cyan]],
  },
  // Lale Merkez: the short drum, four small porch domes and two two-gallery minarets.
  cami: {
    w: 168, h: 146, ox: 0, oy: 0,
    ciz: [
      ...her([15, 153], (x) => minare(x, 137, 134, 2, "#dcbea1", "#805545")),
      ["kubbe", 84, 67, 42, 27, "#988d7f"], ["l", 84, 33, 84, 41, "#d9a438"], ["e", 84, 37, 2, 2, amber],
      ["govde", 42, 67, 84, 18, "#ecd7c4"], ...pencereler(48, 120, 8, [70], 4, 9, wood, "kemer"),
      ["r", 40, 66, 88, 2, "#6b625b"], ["almasik", 25, 83, 118, 55, "#f5e6d6", "#d2af98"],
      ...her([42, 70, 98, 126], (x) => [
        ["kubbe", x, 93, 14, 10, "#a5978a"], ["r", x - 14, 92, 28, 3, "#665856"], ["l", x, 80, x, 84, amber],
        ["kemer", x - 5, 100, 10, 18, milk], ["cam", x - 6, 124, 12, 12, wood],
      ]),
      ["r", 23, 120, 122, 3, "#a97961"], ["blok", 68, 117, 32, 21, "#ebcdb7"], ["kemer", 74, 119, 20, 19, wood],
      ["r", 74, 128, 20, 10, wood], ["r", 83, 128, 2, 10, ink],
      ["tas", 9, 137, 150, 6, "#b59980"], ...her([0, 2, 4], (i) => [["blok", 65 - i, 137 + i, 38 + 2 * i, 2, "#d4b699"]]),
    ],
    gece: her([6, 144], (x) => [["r", x, 58, 18, 2, amber], ["r", x, 89, 18, 2, amber]]),
    parlak: [[6, 58, 18, 2], [6, 89, 18, 2], [144, 58, 18, 2], [144, 89, 18, 2]],
    projektor: [[15, 77, 33, amber], [84, 66, 38, "#9edafa"], [153, 77, 33, amber], [84, 126, 37, amber]],
  },
  torekent: {
    w: 189, h: 137, ox: 0, oy: 0,
    ciz: [
      ...her([5, 66, 127], (x) => {
        const y = x === 66 ? 29 : 16, c = x === 5 ? "#54817b" : x === 66 ? "#b55d4c" : "#4e798d";
        return [
          ["blok", x, y, 56, 132 - y, "#f1debe"], ["r", x + 2, y, 17, 116 - y, c], ["r", x + 37, y, 17, 116 - y, c],
          ["cati", x - 2, y - 8, 60, 11, "#a9513b", 12, "kiremit"], ["blok", x + 19, y - 10, 18, 10, "#e6b67a"],
          ["alinlik", x + 17, y - 14, 22, 6, "#944630"],
          ...her(x === 66 ? [35, 48, 61, 74, 87, 100] : [22, 35, 48, 61, 74, 87, 100], (f) => [
            ...pencereler(x + 22, x + 34, 2, [f], 4, 9, steel), ...pencereler(x + 5, x + 51, 2, [f], 11, 9, milk),
            ...her([2, 37], (j) => [["blok", x + j, f + 6, 17, 5, "#e3ac78"], ["r", x + j, f + 6, 17, 1, milk]]),
          ]),
          ["r", x + 1, 115, 54, 15, "#a79b88"], ["cam", x + 21, 115, 14, 15, ink], ["blok", x + 16, 112, 24, 5, milk],
        ];
      }),
      ["r", 3, 130, 183, 5, "#75834b"], ...her([14, 62, 124, 177], (x) => tree(x, 132)),
    ],
    gece: her([21, 82, 143], (x) => [["r", x, 116, 24, 1, amber]]),
    parlak: [[21, 116, 24, 1], [82, 116, 24, 1], [143, 116, 24, 1]], projektor: [[33, 124, 26, amber], [94, 124, 27, cyan], [155, 124, 26, amber]],
  },
  // Lale Meydanı has three red and white tulips above a low hedge.
  lale: {
    w: 108, h: 82, ox: 0, oy: -82, sh: [54, 76, 51, 5],
    ciz: [
      ["e", 54, 72, 52, 8, "#bfa7a4"], ["e", 54, 69, 50, 8, "#54703d"],
      ["r", 52, 16, 5, 52, "#337448"], ["r", 52, 18, 1, 43, "#9cd367"],
      ...her([-1, 1], (d) => [
        ...her([0, 1, 2, 3], (j) => [["l", 53 + j, 64, 53 + j + 18 * d, 38, "#3f8c53"]]),
        ["l", 54, 62, 54 + 17 * d, 37, "#96bc5b"], ["e", 54 + d * 10, 56, 6, 13, "#225942"],
      ]),
      ...tulip(46, 3, red), ...tulip(26, 22, red), ...tulip(66, 22, "#e5e9ec"),
      ...her([30, 40, 51, 64, 76], (x) => [
        ["e", x, 60, 8, 9, "#265639"], ["e", x - 2, 57, 6, 5, "#4e8741"], ["p", x - 3, 54, "#a0b34e"],
      ]),
      ...flowers(20, 71, red), ...flowers(87, 71, red), ...flowers(43, 73, milk), ...flowers(65, 73, milk),
      ...her([24, 30, 36, 42, 48, 54, 60, 66, 72, 78, 84], (x) => [["e", x, 74, 2, 2, red], ["p", x, 73, "#ffac88"]]),
    ],
    projektor: [[54, 31, 30, "#ff837c"], [54, 66, 24, amber]],
  },
  servis: {
    w: 96, h: 48, ox: 0, oy: -48, sh: [49, 43, 44, 4],
    ciz: [
      ["blok", 4, 9, 77, 28, milk], ["r", 7, 6, 67, 5, "#e8e7df"], ["r", 80, 24, 12, 13, milk],
      ["r", 3, 30, 89, 4, "#285c89"], ["r", 3, 36, 90, 4, ink],
      ...pencereler(8, 54, 4, [13], 10, 11, ink), ["cam", 58, 13, 10, 15, ink], ["cam", 71, 13, 8, 11, ink],
      ["r", 56, 12, 1, 23, steel], ["r", 69, 12, 1, 23, steel], ["r", 90, 27, 3, 4, amber], ["r", 4, 27, 2, 4, red],
      ...her([20, 77], (x) => [["e", x, 38, 7, 7, ink], ["e", x, 38, 4, 4, "#96a5b6"], ["p", x, 38, milk]]),
    ],
    gece: [["r", 90, 27, 3, 4, milk]], parlak: [[90, 27, 3, 4]],
  },
};
