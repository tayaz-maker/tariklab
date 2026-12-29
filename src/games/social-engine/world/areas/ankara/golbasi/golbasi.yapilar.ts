// Gölbaşı, 2017. The dry Mogan shore, slatted boardwalk and the wooded hills around Eymir.
import type { Komut, Resim } from "../../../plan.ts";
import { her, minare, ton } from "../../ortak.yapilar.ts";
import { ev } from "../evler.yapilar.ts";

const ink = "#182537", iron = "#495a63", wood = "#885437", sand = "#d5ab72", milk = "#fff8e6", mint = "#63efb3", gold = "#ffd181";

const water = (w: number, y: number, h: number, c: string): Komut[] => [
  ["r", 3, y, w - 6, h, c], ["r", 3, y, w - 6, 6, ton(c, 0.76)], ["r", 3, y + 6, w - 6, 3, ton(c, 1.12)],
  ...her([0, 1, 2, 3, 4, 5], (i) => {
    const x = i * Math.floor((w - 10) / 6) + 5;
    return [
      ["r", x, y + 9 + i % 4, 17, 1, ton(c, 1.41)], ["r", x + 8, y + 11 + i % 4, 11, 1, ton(c, 1.23)],
      ["r", x + 3, y + h - 6 - i % 3, 19, 1, ton(c, 0.79)], ["r", x + 9, y + h - 4 - i % 3, 13, 1, "#85ced3"],
    ];
  }),
];
const reeds = (x: number, y: number): Komut[] => [
  ["e", x, y, 10, 3, "#5c773d"],
  ...her([-8, -5, -2, 1, 3, 6], (j) => [
    ["l", x + j, y, x + j + 3, y - 14 - j % 4, "#bfb253"], ["l", x + j, y, x + j - 3, y - 11 + j % 5, "#698843"],
    ["l", x + j, y, x + j + 1, y - 8, "#eac260"],
  ]),
  ...her([-6, 3], (i) => [["r", x + i, y - 21, 1, 20, "#d7bb55"], ["r", x + i, y - 23, 2, 6, "#905738"]]),
];
const tree = (x: number, y: number): Komut[] => [
  ["r", x - 1, y - 22, 3, 23, wood], ["e", x, y - 21, 9, 17, "#275c3f"], ["e", x - 1, y - 28, 7, 16, "#497f3b"],
  ["e", x - 3, y - 31, 4, 10, "#87ab47"], ["l", x, y - 4, x + 3, y - 22, "#47553a"],
];
const lamp = (x: number, y: number): Komut[] => [
  ["r", x - 1, y - 33, 2, 34, iron], ["blok", x - 3, y - 5, 6, 6, iron], ["e", x, y - 33, 4, 3, milk], ["r", x - 5, y - 36, 10, 2, ink],
];
const grebe = (x: number, y: number): Komut[] => [
  ["r", x - 9, y + 3, 18, 1, "#9ce0df"], ["e", x, y, 7, 3, "#e5e2ce"], ["e", x - 2, y - 1, 5, 2, iron],
  ["r", x + 4, y - 8, 2, 8, milk], ["e", x + 5, y - 8, 3, 3, "#bf6946"], ["r", x + 2, y - 11, 6, 2, ink],
  ["p", x + 6, y - 9, ink], ["r", x + 8, y - 8, 4, 1, "#eeaf6a"],
];
const flowers = (x: number, y: number): Komut[] => [
  ["e", x, y, 8, 5, "#367154"], ["e", x - 4, y, 3, 3, milk], ["e", x + 3, y - 2, 3, 3, "#ff8095"],
  ["e", x + 1, y + 2, 2, 2, "#f4c4ac"], ["p", x + 3, y - 2, "#b84473"], ["p", x - 4, y, gold],
];

// A plank walk from the quay, piles with diagonal braces and broken glints in the lake.
const landing = (x: number, y: number, length: number): Komut[] => [
  ["blok", x - 7, y, 14, length, "#be8859"],
  ...her([4, 8, 12, 16], (d) => [["r", x - 7, y + d, 14, 1, wood]]),
  ...her([x - 8, x + 6], (u) => [["r", u, y - 4, 2, length + 4, wood], ["r", u, y - 4, 2, 1, milk]]),
];
const pile = (x: number, y: number): Komut[] => [
  ["blok", x - 2, y, 5, 10, wood], ["l", x, y + 8, x + 8, y, "#674234"], ["r", x - 6, y + 10, 13, 1, "#98cdcf"],
];
const ripple = (x: number, y: number, c: string): Komut[] => [
  ["r", x - 3, y, 8, 1, c], ["r", x - 6, y + 3, 5, 1, c], ["r", x + 1, y + 3, 6, 1, c],
  ["r", x - 4, y + 7, 7, 1, c],
];

export const YAPILAR: Record<string, Resim> = {
  evKir: ev("bahce", 4, 2, 0, "AKŞAM", "plain"),
  evBerber: ev("lojman", 3, 1, 1, "KISA KES", "hair"),
  evTerzi: ev("bahce", 6, 3, 2, "PERVAZ", "cloth"),
  evEczane: ev("yetmis", 4, 2, 1, "ECZANE", "drug"),
  evSaglik: ev("lojman", 5, 2, 0, "YAPRAK", "plain"),
  evNalbur: ev("yetmis", 4, 2, 1, "MENTEŞE", "tools"),
  evGumus: ev("koop", 6, 3, 1, "GÜMÜŞ"),
  evFotograf: ev("bahce", 4, 2, 2, "ANLIK", "plain"),
  evKahve: ev("bahce", 6, 3, 1, "DİP", "tea"),
  evDurbun: ev("bahce", 6, 3, 1, "İKİ MERCEK", "tools"),
  evDondurma: ev("yetmis", 5, 2, 0, "SOĞUK KAŞIK", "food"),
  evPansiyon: ev("bahce", 7, 3, 0, "SUSAMIŞ SÖĞÜT"),
  evBalik: ev("yetmis", 6, 3, 1, "İKİ KILÇIK", "food"),
  evKarakol: ev("tas", 4, 2, 0, "POLİS", "plain"),
  evOltaevi: ev("bahce", 6, 3, 0, "MİSİNA", "tools"),
  evGelin: ev("lojman", 3, 1, 2, "TÜL", "cloth"),
  evCayir: ev("koop", 4, 2, 2, "ÇAYIR"),
  // Mogan Park. A strip of rippling water, seen through blue glass beneath the shelter.
  moganBekleme: {
    w: 70, h: 44, ox: 0, oy: -44, sh: [35, 40, 32, 3],
    ciz: [
      ["r", 4, 11, 62, 27, "#2c7185"], ["r", 6, 13, 57, 11, "#76b0c1"],
      ...her([8, 26], (x) => [
        ["l", x, 22, x + 7, 15, "#c3f4f4"], ["l", x + 3, 23, x + 11, 15, "#9fdbe8"],
        ["r", x + 15, 14, 2, 23, iron], ["r", x, 25, 10, 1, "#80cfe0"], ["r", x + 6, 27, 8, 1, "#c8f9ff"],
      ]),
      ["r", 44, 14, 17, 22, "#203245"], ["r", 46, 16, 13, 18, "#eee4bd"], ["r", 46, 16, 13, 3, "#ce2739"],
      ...her([20, 23, 26, 29, 32], (y) => [["r", 47, y, 6, 1, iron], ["r", 55, y, 3, 1, ink]]),
      ...her([4, 63], (x) => [["blok", x, 12, 3, 30, "#a42e3c"], ["r", x, 38, 3, 4, iron]]),
      ...her([12, 34], (x) => [["r", x, 32, 3, 10, ink], ["r", x, 36, 1, 4, "#bec8c9"]]),
      ...her([29, 32, 35], (y) => [["blok", 10, y, 29, 3, "#c47748"]]),
      ["r", 4, 2, 62, 10, "#cd1a2f"], ["blok", 1, 6, 68, 7, "#ef3444"], ["r", 16, 2, 38, 11, "#cb1834"],
      ["harf", 20, 3, "MOGAN", milk],
    ],
    parlak: [[16, 2, 38, 11], [46, 16, 13, 18]], gece: [["r", 7, 13, 55, 1, mint]], projektor: [[35, 24, 30, "#89ece8"]],
  },
  // The glasshouse, with the one flower in it that grows round this lake and nowhere else (golbasi.mulk.ts).
  sera: {
    w: 46, h: 34, ox: 0, oy: -32, sh: [23, 31, 21, 2],
    ciz: [
      ...her([0, 1, 2, 3, 4, 5, 6, 7], (j) => [["r", 22 - j * 3, 1 + j, 2 + j * 6, 1, j ? "#bfeaf0" : "#fff6e4"], ["p", 22 - j * 3, 1 + j, "#fff6e4"], ["p", 23 + j * 3, 1 + j, "#fff6e4"]]),
      ["r", 1, 9, 44, 22, "#a8dce4"], ["r", 1, 9, 44, 1, "#fff6e4"], ["r", 1, 19, 44, 1, "#fff6e4"], ...her([1, 9, 17, 28, 36, 44], (x) => [["r", x, 9, 1, 22, "#fff6e4"]]),
      ["r", 3, 25, 14, 2, "#8a5a3a"], ["r", 30, 25, 14, 2, "#8a5a3a"], ...her([3, 6, 9, 12, 15, 30, 33, 36, 39, 42], (x) => [["r", x, 21, 1, 4, "#3f8a46"], ["r", x - 1, 20, 3, 2, x % 2 ? "#ff5fa8" : "#c43a8a"], ["p", x, 20, "#ffd0ea"]]),
      ["blok", 19, 13, 9, 18, "#e8f4f0"], ["r", 20, 14, 7, 8, "#d8f6fa"], ["p", 26, 23, "#c8963c"], ["l", 3, 11, 7, 17, "#f0fdff"], ["l", 31, 11, 35, 17, "#f0fdff"], ["r", 1, 31, 44, 2, "#b87a52"],
    ],
    gece: [["r", 2, 10, 7, 9, "#ffe6a0"], ["r", 10, 10, 7, 9, "#ffe6a0"], ["r", 29, 10, 7, 9, "#ffe6a0"], ["r", 37, 10, 7, 9, "#ffe6a0"], ["r", 20, 14, 7, 8, "#ffe6a0"]], parlak: [[1, 9, 44, 21]], projektor: [[23, 18, 32, "#ffcf7a"]],
  },
  // The four shore pieces start at the last row of paving. The lake itself shows through.
  // Mogan lighthouse: flared concrete base, a ladder of portholes and the projecting balcony.
  kule: {
    w: 160, h: 60, ox: 0, oy: 0,
    ciz: [
      // The boardwalk from the suspension bridge reaches the same grassy island as the tower.
      ["r", 1, 33, 57, 11, "#74a453"], ["r", 1, 44, 65, 3, "#856947"],
      ["e", 55, 42, 55, 10, "#856947"], ["e", 56, 39, 55, 10, "#74a453"],
      ["e", 55, 36, 42, 6, "#95bb55"], ...reeds(24, 48),
      ["r", 1, 36, 47, 5, sand], ["r", 1, 40, 47, 1, wood],
      ...her([91, 118], (x) => pile(x, 44)),
      ["blok", 30, 40, 98, 6, "#9b6345"], ["r", 31, 41, 96, 1, "#f3d2a1"],
      ["korkuluk", 51, 32, 74, wood], ...lamp(114, 40),
      ...her([0, 1, 2, 3, 4, 5], (i) => [
        ["r", 72 - i, 5 + 6 * i, 13 + 2 * i, 6, "#f2efeb"], ["r", 72 - i, 5 + 6 * i, 4 + i, 6, "#a5b4cb"],
        ["r", 77, 5 + 6 * i, 1, 6, milk], ["r", 83 + i, 5 + 6 * i, 2, 6, "#cdd4e0"],
      ]),
      ["blok", 71, 4, 15, 3, "#d9dfe5"], ["r", 78, 1, 1, 4, iron],
      ...her([10, 15, 20, 25, 30], (y) => [
        ["e", 74, y, 2, 2, milk], ["e", 74, y, 1.5, 1.5, "#213f66"], ["p", 73, y - 1, "#9bdfea"],
      ]),
      ["l", 86, 21, 96, 15, iron], ["l", 86, 22, 97, 15, iron],
      ["korkuluk", 84, 7, 15, iron], ["blok", 84, 15, 17, 2, "#c3d3d9"],
      ["blok", 62, 32, 14, 10, "#c8c6ca"], ["cam", 65, 33, 7, 8, iron],
      ["blok", 60, 42, 32, 3, "#c9bfb6"], ["blok", 57, 45, 38, 3, "#e2d3bf"],
      ...reeds(20, 43), ...reeds(132, 36), ...reeds(145, 39), ...grebe(141, 53),
      ...ripple(78, 50, "#a5dce8"),
    ],
    gece: [
      ...her([10, 15, 20, 25, 30], (y) => [["r", 73, y - 1, 2, 2, "#7dceff"]]),
      ["p", 78, 1, gold], ["r", 84, 15, 17, 1, "#8bcfff"], ["r", 57, 45, 38, 1, "#639dff"],
      ...ripple(78, 50, "#7ac5ff"), ...ripple(114, 50, gold),
    ],
    parlak: [[73, 9, 2, 22], [84, 15, 17, 1], [110, 4, 8, 6], [57, 45, 38, 1], [69, 50, 17, 9], [105, 50, 17, 9]],
    projektor: [[78, 36, 20, "#506cff"], [87, 13, 14, "#478aff"], [114, 7, 12, gold]],
  },
  // Viewing slits look out across the reeds. Leave the water near the birds unlit.
  sazlik: {
    w: 192, h: 60, ox: 0, oy: 0,
    ciz: [
      ...her([15, 28, 48, 67, 84, 103, 145, 163, 178], (x) => reeds(x, 26 + x % 7)),
      ...landing(112, 14, 18),
      ...her([39, 65, 92, 120], (x) => pile(x, 35)),
      ["blok", 40, 15, 62, 18, "#b67a4f"], ...her([16, 20, 24, 28], (y) => [["r", 40, y, 61, 1, "#805334"]]),
      ["cati", 34, 2, 74, 14, "#486950", 13, "arduvaz"], ["r", 35, 15, 72, 2, "#343b33"],
      ...her([45, 64, 83], (x) => [
        ["r", x, 19, 14, 5, ink], ["blok", x - 1, 18, 16, 2, sand], ["r", x, 24, 14, 1, "#5f3e2f"],
      ]),
      ["korkuluk", 31, 26, 97, sand], ["blok", 28, 33, 104, 5, wood],
      ...grebe(155, 42), ...grebe(74, 53),
      ...her([14, 26, 45, 56, 104, 121, 133, 176], (x) => reeds(x, 51 + x % 6)),
    ],
    gece: [["r", 45, 23, 13, 1, "#ffc66a"], ["r", 111, 33, 13, 1, gold], ...ripple(89, 46, "#d19d68")],
    parlak: [[45, 23, 13, 1], [111, 33, 13, 1], [81, 46, 16, 8]],
    projektor: [[51, 23, 13, "#ffbc60"], [117, 33, 9, gold]],
  },
  // The short landward approach runs down to the suspension bridge. Its far end meets the marina island.
  kopru: {
    w: 190, h: 60, ox: 0, oy: 0,
    ciz: [
      ...landing(14, 14, 23),
      ["e", 168, 41, 20, 9, "#856947"], ["e", 168, 39, 20, 8, "#74a453"],
      ["e", 173, 36, 10, 5, "#95bb55"], ...reeds(177, 48),
      ["r", 180, 33, 9, 11, "#74a453"], ["r", 180, 44, 9, 3, "#856947"], ["r", 175, 36, 14, 5, sand], ["r", 175, 40, 14, 1, wood],
      ...her([161, 175], (x) => [
        ["r", x - 1, 21, 3, 18, wood], ["e", x, 21, 8, 14, "#2e6249"], ["e", x - 2, 17, 5, 11, "#619d4c"],
      ]),
      ...her([36, 148], (x) => [
        ...pile(x, 37), ["blok", x - 4, 6, 8, 34, wood], ["r", x - 2, 7, 2, 32, sand],
        ["blok", x - 6, 5, 12, 3, "#bf8155"], ["alinlik", x - 6, 1, 12, 5, iron],
      ]),
      ...her([0, 1], (j) => [
        ["l", 5, 33 + j, 36, 7 + j, wood], ["l", 36, 7 + j, 59, 17 + j, wood], ["l", 59, 17 + j, 81, 22 + j, wood],
        ["l", 81, 22 + j, 103, 22 + j, wood], ["l", 103, 22 + j, 125, 17 + j, wood], ["l", 125, 17 + j, 148, 7 + j, wood],
        ["l", 148, 7 + j, 178, 33 + j, wood],
      ]),
      ...her([0, 1, 2, 3, 4, 5], (i) => {
        const top = [11, 15, 18, 20, 22, 22][i];
        return her([46 + i * 9, 138 - i * 9], (x) => [["r", x, top, 1, 36 - top, iron]]);
      }),
      ["r", 4, 27, 175, 2, "#d4a371"], ["r", 4, 31, 175, 1, wood], ["blok", 4, 36, 175, 5, "#a76c41"],
      ...her([6, 18, 30, 42, 54, 66, 78, 90, 102, 114, 126, 138, 150, 162], (x) => [
        ["r", x, 27, 2, 10, wood], ["l", x, 36, x + 12, 28, sand], ["l", x, 28, x + 12, 36, wood],
      ]),
      ...reeds(14, 51), ...grebe(115, 54),
    ],
    gece: [
      ["r", 4, 27, 175, 1, gold], ["r", 61, 39, 62, 1, mint], ...ripple(91, 45, "#4fcdad"),
      ...her([36, 148], (x) => [["e", x, 7, 2, 2, gold], ...ripple(x, 49, "#ffad58")]),
    ],
    parlak: [[4, 27, 175, 1], [61, 39, 62, 1], [34, 5, 4, 4], [146, 5, 4, 4], [28, 49, 16, 8], [140, 49, 16, 8], [83, 45, 16, 8]],
    projektor: [[36, 17, 18, "#fdbb64"], [91, 39, 22, mint], [148, 17, 18, gold]],
  },
  bahce: {
    w: 202, h: 116, ox: 0, oy: 0,
    ciz: [
      ["r", 4, 47, 194, 66, "#6f9a47"], ...her([14, 29, 43, 58, 80, 95, 104, 124, 143, 161, 173, 187], (x) => tree(x, 54 + x % 9)),
      ["r", 80, 52, 42, 61, "#fee8cf"], ["r", 84, 53, 34, 60, "#c67174"],
      ...her([8, 189], (x) => [["r", x, 10, 3, 75, wood], ["e", x + 1, 9, 3, 3, gold]]),
      ["l", 9, 10, 39, 26, ink], ["l", 39, 26, 70, 10, ink], ["l", 131, 10, 161, 26, ink], ["l", 161, 26, 190, 10, ink],
      ...her([12, 134], (x) => her([0, 1, 2, 3, 4, 5, 6], (j) => [["e", x + j * 9, 28 - Math.abs(3 - j) * 5, 2, 2, gold]])),
      ...her([65, 131], (x) => [
        ["blok", x - 4, 57, 14, 9, milk], ["r", x, 27, 6, 32, milk], ...flowers(x + 3, 43), ...flowers(x + 3, 55),
      ]),
      ...her([0, 1, 2, 3, 4, 5], (i) => {
        const y = [32, 23, 16, 11, 9, 8][i];
        return [...flowers(67 + i * 6, y), ...flowers(135 - i * 6, y)];
      }),
      ...her([10, 130], (x) => [
        ...her([3, 46], (i) => [
          ["blok", x + i, 62, 11, 32, milk], ["r", x + i, 68, 11, 4, "#e78b9e"],
          ["r", x + i + 4, 70, 2, 13, "#b94c72"],
        ]),
        ["e", x + 30, 100, 29, 5, "#486843"], ["blok", x + 7, 78, 46, 22, "#edd3ca"], ["e", x + 30, 78, 26, 6, milk],
        ...her([13, 20, 27, 34, 41, 48], (i) => [["r", x + i, 84, 2, 15, "#ffefe5"]]),
        ...her([14, 46], (i) => [["r", x + i, 68, 2, 10, milk], ["e", x + i + 1, 66, 1, 2, gold]]),
        ["govde", x + 27, 68, 7, 10, "#dfb777"], ...flowers(x + 30, 65),
      ]),
      ...her([76, 126], (x) => [...flowers(x, 89), ...flowers(x, 104)]),
    ],
    gece: [["e", 101, 9, 3, 3, gold], ...her([12, 134], (x) => her([0, 1, 2, 3, 4, 5, 6], (j) => [["e", x + j * 9, 28 - Math.abs(3 - j) * 5, 2, 2, gold]]))], isiyan: true,
    projektor: [[101, 31, 43, "#ff9f99"], [39, 73, 31, gold], [161, 73, 31, gold]],
  },
  // A low, open-sided pavilion with the park's green roof, benches and lifebuoy.
  gol: {
    w: 160, h: 60, ox: 0, oy: 0,
    ciz: [
      ...landing(78, 14, 23), ...her([15, 52, 89, 129], (x) => pile(x, 37)),
      ["blok", 5, 35, 140, 5, "#986544"], ["r", 7, 35, 136, 1, "#f4ce9d"],
      ...her([12, 34, 56], (x) => [
        ["blok", x, 13, 4, 22, "#336054"], ["l", x + 1, 21, x + 7, 15, "#336054"],
        ["l", x + 1, 21, x - 5, 15, "#336054"],
      ]),
      ["cati", 5, 3, 61, 12, "#27805d", 12, "arduvaz"], ["r", 6, 14, 59, 2, "#16403d"],
      ["korkuluk", 10, 27, 53, "#485654"], ["r", 18, 20, 13, 1, "#a0714a"],
      ...her([89, 119], (x) => [
        ["blok", x, 23, 19, 6, wood], ["r", x, 24, 19, 1, sand], ["r", x - 1, 29, 21, 3, "#4c3435"],
        ["r", x, 32, 2, 3, iron], ["r", x + 17, 32, 2, 3, iron],
      ]),
      ...lamp(113, 38), ...reeds(146, 44), ...grebe(68, 53),
      ["e", 45, 31, 7, 7, "#fc553e"], ["e", 45, 31, 4, 4, "#315467"],
      ["r", 38, 30, 3, 2, milk], ["r", 49, 30, 3, 2, milk], ["r", 44, 24, 2, 3, milk], ["r", 44, 35, 2, 3, milk],
      ...ripple(30, 49, "#85ced3"), ...ripple(113, 50, "#adcdb6"),
    ],
    gece: [["r", 7, 15, 57, 1, mint], ...ripple(30, 49, mint), ...ripple(113, 50, gold)],
    parlak: [[7, 15, 57, 1], [109, 2, 8, 6], [22, 49, 16, 8], [105, 50, 16, 8]],
    projektor: [[36, 17, 24, mint], [113, 6, 18, gold]],
  },
  // Two skiffs tied to separate cleats. The oars rest across the thwarts.
  kayik: {
    w: 75, h: 35, ox: 0, oy: -20,
    ciz: [
      ...her([8, 44], (x) => [
        ["blok", x, 3, 5, 15, wood], ["r", x - 1, 4, 7, 2, sand], ["r", x - 1, 9, 7, 2, milk],
        ["l", x + 2, 10, x - 3, 18, milk], ["r", x - 5, 18, 32, 5, "#243047"],
        ["blok", x - 3, 19, 29, 7, x === 8 ? "#d94938" : "#2a72ba"],
        ["e", x + 11, 18, 15, 5, milk], ["e", x + 11, 18, 13, 4, "#945e3b"],
        ["r", x + 6, 15, 3, 6, "#edd5a7"], ["r", x + 16, 15, 3, 6, "#edd5a7"],
        ["l", x + 11, 13, x + 21, 27, sand], ["r", x + 20, 26, 4, 3, "#ffd690"],
        ["r", x + 1, 28, 14, 1, "#91cadb"], ["r", x + 10, 31, 8, 1, "#8cbed8"],
      ]),
    ],
    gece: [["r", 10, 28, 11, 1, "#e7966b"], ["r", 48, 28, 9, 1, "#6fcbff"]],
    parlak: [[10, 28, 11, 1], [48, 28, 9, 1]],
  },
  merkez: {
    w: 150, h: 120, ox: 0, oy: 0,
    ciz: [
      ...her([20, 130], (x) => [
        ...minare(x, 102, 100, 2, "#efe6cf", "#658195"),
        ["r", x - 1, 42, 2, 10, iron], ["tas", x - 9, 81, 18, 26, "#d9b99d"],
      ]),
      ["r", 75, 15, 1, 11, gold], ["e", 75, 22, 2, 2, gold], ["kubbe", 75, 51, 36, 26, "#79939a"],
      ["tas", 38, 51, 74, 18, "#e7d1b4"], ["blok", 37, 50, 76, 3, milk],
      ...her([43, 53, 63, 73, 83, 93, 103], (x) => [["kemer", x, 55, 5, 9, "#b18c73"]]),
      ...her([38, 112], (x) => [["kubbe", x, 68, 12, 9, "#6f8a9a"]]),
      ["tas", 26, 68, 98, 40, "#dfbe9f"], ["blok", 24, 67, 102, 4, milk],
      ...her([32, 45, 96, 109], (x) => [
        ["kemer", x, 77, 9, 18, "#fff3dd"], ["blok", x - 2, 96, 13, 3, "#ae8373"],
      ]),
      ["blok", 57, 67, 36, 41, "#efe4d1"], ["alinlik", 60, 69, 30, 11, "#576f70"],
      ["r", 60, 80, 30, 28, "#576f70"], ["levha", 75, 74, "MERKEZ", "#225349", milk],
      ["r", 64, 87, 22, 22, ink],
      ...her([65, 76], (x) => [
        ["blok", x, 88, 9, 21, "#944936"], ["r", x + 2, 90, 4, 9, wood], ["r", x + 2, 102, 4, 5, wood],
      ]),
      ["p", 72, 100, gold], ["p", 77, 100, gold],
      ...her([0, 3, 6], (d) => [["blok", 58 - d, 109 + d, 34 + 2 * d, 3, "#d8bda8"]]),
      ...her([13, 137], (x) => tree(x, 111)),
      ...her([6, 100], (x) => [["korkuluk", x, 99, 44, iron], ["blok", x - 1, 107, 46, 8, "#caaa88"]]),
      ...lamp(27, 110), ...lamp(123, 110),
    ],
    gece: [
      ...her([20, 130], (x) => [["r", x - 9, 57, 18, 1, gold], ["r", x - 9, 74, 18, 1, gold]]),
      ["r", 64, 87, 22, 1, "#ffcf77"], ["r", 74, 88, 2, 21, "#ffc66b"],
    ],
    parlak: [[11, 57, 18, 1], [121, 57, 18, 1], [11, 74, 18, 1], [121, 74, 18, 1],
      [57, 75, 36, 9], [23, 74, 8, 6], [119, 74, 8, 6], [64, 87, 22, 1]],
    projektor: [[75, 44, 25, "#75bee4"], [27, 77, 18, gold], [123, 77, 18, gold], [75, 101, 22, gold]],
  },
  eymir: {
    w: 198, h: 116, ox: 0, oy: 0,
    ciz: [
      ["e", 47, 43, 44, 18, "#617f4a"], ["e", 107, 39, 64, 26, "#748449"], ["e", 159, 30, 36, 24, "#567447"],
      ...her([16, 29, 42, 58, 74, 88, 102, 116, 131, 146, 162, 181], (x) => [
        ["e", x, 45 - x % 7, 13, 16, "#436339"], ["e", x, 45, 11, 11, "#2d553e"],
      ]),
      ...water(198, 50, 41, "#386c73"),
      ["l", 94, 72, 92, 51, ink], ["l", 92, 56, 84, 48, ink], ["l", 93, 61, 102, 53, ink],
      ["l", 94, 72, 95, 82, "#344e56"], ["r", 88, 73, 13, 1, "#b1d4ca"],
      ["r", 3, 89, 192, 24, "#889244"], ["r", 3, 94, 192, 15, "#bf9f7e"], ["r", 4, 107, 190, 2, "#dcb992"],
      ...tree(15, 98), ...tree(31, 91), ...tree(167, 91), ...tree(183, 96), ...reeds(144, 90),
      ["blok", 40, 69, 4, 29, wood], ["levha", 42, 62, "EYMİR", "#2c684e", milk],
      ...her([77, 114], (x) => [
        ["e", x, 94, 13, 13, ink], ["e", x, 94, 11, 11, "#a7b4b0"], ["e", x, 94, 10, 10, "#9e886f"],
        ["l", x - 7, 87, x + 7, 101, "#e2d7ba"], ["l", x - 7, 101, x + 7, 87, "#e2d7ba"], ["e", x, 94, 2, 2, ink],
      ]),
      ...her([0, 1], (i) => [
        ["l", 77, 94 + i, 87, 79 + i, "#dc4938"], ["l", 87, 79 + i, 106, 78 + i, "#ff5539"],
        ["l", 106, 78 + i, 93, 95 + i, "#de4632"], ["l", 93, 95 + i, 77, 94 + i, iron],
        ["l", 85 + i, 74, 93 + i, 94, "#fa6a42"], ["l", 103 + i, 71, 114 + i, 94, ink],
      ]),
      ["r", 79, 73, 12, 3, ink], ["r", 102, 71, 9, 2, ink], ["e", 93, 95, 3, 3, ink], ["l", 93, 95, 89, 101, iron],
      ["r", 86, 101, 6, 2, ink],
    ],
    gece: [["r", 111, 74, 3, 2, milk]], parlak: [[111, 74, 3, 2]], projektor: [[112, 76, 18, gold]],
  },
  olta: {
    w: 90, h: 90, ox: 0, oy: -54, sh: [44, 49, 41, 4],
    ciz: [
      ...her([5, 26], (x) => [
        ["l", x, 25, x + 15, 49, ink], ["l", x, 49, x + 16, 36, ink],
        ["r", x, 25, 14, 10, x === 5 ? "#387488" : "#bf5b48"], ["r", x + 2, 36, 15, 3, wood],
      ]),
      ["govde", 46, 37, 12, 12, "#acbabc"], ["e", 52, 37, 6, 2, iron],
      ["l", 38, 42, 72, 6, wood], ["l", 39, 42, 72, 7, ink], ["l", 72, 6, 85, 3, iron], ["l", 85, 3, 85, 82, "#c7d6d9"],
      ["e", 43, 40, 3, 3, iron], ["p", 43, 40, milk], ["r", 84, 81, 3, 6, milk], ["r", 84, 81, 3, 3, "#ea4932"], ["r", 81, 87, 8, 1, "#a6deee"],
    ],
  },
  // Fringed scarlet florets around a dark eye with flecks of pollen.
  sevgi: {
    w: 78, h: 48, ox: 0, oy: -48, sh: [39, 44, 36, 3],
    ciz: [
      ["e", 39, 42, 36, 4, "#708541"], ...her([13, 25, 40, 55, 66], (x) => {
        const y = x === 40 ? 3 : x % 2 ? 15 : 22;
        return [
          ["l", x, y + 7, x + 3, 43, "#4e7733"], ["l", x + 3, 42, x - 7, 32, "#82983f"],
          ["l", x + 2, 40, x + 9, 30, "#658236"], ["l", x + 2, 41, x + 6, 35, "#b1c050"],
          ["satir", x - 7, y, [
            "....r..rr.r....", "..rrrhrhrrrrr..", "..rhrrhrhrrrsr.", ".rrrhrrhrrrsrr.",
            "rrhrrrssssrrrsr", ".rrrsghghgsrrs.", "hrrshgdddgssrrs", ".rrsgdddddshrs.",
            "rrrssghddgssrsr", ".rrhrsgsgssrrs.", "..rrhrrssrrssr.", "..srrrhrrrsss..",
            "....srssrr.s...", "......s.s......",
          ], { r: "#e3193d", h: "#ff5962", s: "#ab1135", g: "#ffca7e", d: "#551427" }],
        ];
      }),
    ],
    projektor: [[38, 29, 19, "#ff8974"]],
  },
};
