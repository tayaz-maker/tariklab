// Stare Miasto. The square, seen from the cobbles, and the alleys down to the river.
import type { Komut, Resim } from "../../../plan.ts";
import { her, pencereler, ton } from "../../ortak.yapilar.ts";

const AK = "#fff7dc", TAS = "#ecd5b2", BORDO = "#783530", KOYU = "#271e34", BAL = "#ffcd74", SU = "#87dcf4";
const dizi = (n: number, x: number, adim: number): number[] => Array.from({ length: n }, (_, i) => x + i * adim);
const silme = (x: number, y: number, w: number, c = TAS): Komut[] => [
  ["blok", x, y, w, 4, c], ["r", x + 1, y + 4, w - 2, 1, ton(c, 0.68)],
];
const saat = (x: number, y: number): Komut[] => [
  ["e", x, y, 11, 11, KOYU], ["e", x, y, 10, 10, BAL], ["e", x, y, 9, 9, "#29323b"],
  ...her(dizi(12, 0, Math.PI / 6), a => {
    const dx = Math.cos(a), dy = Math.sin(a);
    return [["l", Math.round(x + dx * 7), Math.round(y + dy * 7), Math.round(x + dx * 8), Math.round(y + dy * 8), BAL]];
  }),
  ["l", x, y, x + 3, y - 5, AK], ["l", x, y, x - 4, y - 1, AK], ["e", x, y, 1.4, 1.4, BAL],
];
const kapi = (x: number, y: number, c: string): Komut[] => [
  ["blok", x - 10, y - 23, 20, 23, KOYU],
  ...her([x - 9, x + 1], u => [
    ["blok", u, y - 22, 8, 21, c], ["blok", u + 1, y - 19, 6, 9, ton(c, 0.83)],
    ["r", u + 1, y - 8, 6, 1, ton(c, 1.32)],
  ]),
  ...her([x - 3, x + 2], u => [["e", u, y - 10, 1, 1, BAL]]),
];
const fener = (x: number, y: number): Komut[] => [
  ["r", x, y - 5, 1, 14, KOYU], ["alinlik", x - 5, y - 5, 10, 5, KOYU],
  ["blok", x - 3, y, 7, 8, KOYU], ["r", x - 2, y + 1, 4, 5, BAL], ["r", x, y, 1, 8, KOYU],
];

// A dormer in the tiled slopes, a cap of verdigris on each of the corner towers.
const pencere = (x: number, y: number): Komut[] => [
  ["blok", x - 6, y, 12, 12, "#d9be9d"], ["cam", x - 3, y + 2, 6, 8, "#665c59"],
  ["alinlik", x - 8, y - 6, 16, 7, "#644453"],
];
const kule = (x: number): Komut[] => [
  ["blok", x - 13, 102, 26, 88, "#bd5c46"], ["r", x, 105, 11, 82, "#aa4d40"],
  ...her([x - 12, x + 9], u => her(dizi(19, 110, 4), y => [["r", u, y, 4, 3, TAS]])),
  ...pencereler(x - 5, x + 5, 1, [113, 141, 169], 10, 12, TAS),
  ...her([106, 127, 159, 184], y => silme(x - 14, y, 28)),
  ["govde", x - 9, 94, 18, 9, "#365552"], ...her([-5, 0, 5], d => [["r", x + d, 95, 2, 7, KOYU]]),
  ["kubbe", x, 94, 11, 8, "#42715d"], ["kulah", x, 68, 90, 8, "#578875", 0.7],
  ["e", x, 76, 3, 4, "#436953"], ["r", x, 63, 1, 8, BAL], ["e", x, 68, 2, 2, BAL],
];

// Recessed entrances and painted friezes of the market square.
function kamienica(x: number, w: number, y: number, alt: number, renk: string, kat: number, n: number): Komut[] {
  const a = x + Math.floor(w / 2), kenar = ton(renk, 1.5), sira = kat === 4 ? 19 : 21;
  return [
    ["blok", x, y, w, alt - y, renk], ["cati", x, y - 14, w, 15, n % 2 ? "#ae4e3b" : "#8c4035", 4, "kiremit"],
    ["blok", x + 4, y - 20, 5, 13, "#9f6c51"], ...pencere(a, y - 10), ...silme(x, y, w, kenar),
    ...her(dizi(kat, 0, 1), i => {
      const v = y + 8 + sira * i;
      return [
        ...pencereler(x + 5, x + w - 5, 3, [v], 7, 12, n % 2 ? "#5f4242" : kenar),
        ...her([x + 8, a, x + w - 9], u => [
          ["r", u - 4, v + 13, 9, 1, kenar],
          ...((i + n) % 2 ? [["alinlik", u - 5, v - 4, 11, 4, ton(renk, 0.69)] as Komut] : []),
        ]),
      ];
    }),
    ...silme(x, alt - 26, w, kenar), ["e", a, alt - 15, 9, 8, kenar],
    ["r", a - 9, alt - 15, 18, 15, kenar], ["e", a, alt - 15, 7, 6, KOYU], ["r", a - 7, alt - 15, 14, 15, KOYU],
    ["r", a - 5, alt - 12, 10, 12, "#614337"], ["r", a, alt - 13, 1, 13, KOYU], ["p", a + 2, alt - 6, BAL],
    ...her([x + 3, x + w - 10], u => [["cam", u, alt - 17, 6, 11, kenar]]),
  ];
}

// Foreshorten the Barss side of the square so the cobbles at its four corners stay visible.
function barss(x: number, w: number, y: number, kolor: string, dach: string): Komut[] {
  const a = x + Math.floor(w / 2);
  return [
    ["blok", x, y, w, 73 - y, kolor], ["cati", x, y - 13, w, 14, dach, 3, "kiremit"],
    ["blok", x + 4, y - 15, 4, 8, "#8a5645"], ["r", x + 3, y - 15, 6, 1, KOYU],
    ["alinlik", a - 5, y - 11, 10, 5, TAS], ["r", a - 4, y - 6, 8, 6, TAS], ["cam", a - 2, y - 6, 4, 6, BORDO],
    ["r", x, y + 1, w, 1, AK], ["r", x, y + 2, w, 1, ton(kolor, 0.73)],
    ...her([y + 5, 38, 48], v => her([x + 6, a, x + w - 7], u => [
      ["cam", u - 2, v, 5, 7, TAS], ["r", u - 3, v + 7, 7, 1, AK],
    ])),
    ["r", x, 56, w, 2, ton(kolor, 0.74)], ["r", x + 1, 57, w - 2, 1, TAS],
    ["e", a, 64, 6, 5, TAS], ["r", a - 6, 64, 12, 9, TAS],
    ["e", a, 64, 4, 4, KOYU], ["r", a - 4, 64, 8, 9, KOYU], ["r", a - 3, 65, 6, 8, "#693c34"],
    ["r", a, 65, 1, 8, KOYU], ["p", a - 1, 68, BAL],
    ...her([x + 3, x + w - 7], u => [["cam", u, 61, 5, 8, TAS]]),
  ];
}

// Stagger the two walls of the former moat, with a round flanking tower on the bend.
function mur(w: number, end: number, bend: number): Resim {
  return {
    w: w + 2, h: 89, ox: -1, oy: -89,
    ciz: [
      ...her(dizi(w / 10, 1, 10), x => {
        const y = Math.round(28 + 11 * Math.abs((x - bend) / w));
        return [
          ["tugla", x, y, 10, 76 - y, "#954734"], ["tugla", x + 1, y - 6, 6, 8, "#b35537"],
          ["r", x + 1, y - 7, 6, 1, "#642933"], ["r", x, y + 6, 10, 2, "#622b29"],
          ["r", x + 3, y + 14, 2, 7, KOYU], ["r", x + 5, y + 14, 1, 7, "#e08b57"],
          ["tugla", x, y + 28, 10, 56 - y, "#bf6347"], ["r", x, y + 28, 10, 2, "#f2b181"],
          ["r", x, 82, 10, 3, "#603132"],
        ];
      }),
      ["govde", end - 15, 17, 30, 65, "#b35c42"], ["e", end, 82, 15, 4, "#884136"],
      ["tugla", end - 14, 12, 28, 9, "#bf6841"], ["r", end - 14, 20, 28, 2, "#632e31"],
      ...her([-12, -5, 2, 9], dx => [["blok", end + dx, 6, 5, 9, "#bc5b39"]]),
      ...her([-8, 6], dx => her([29, 57], y => [["r", end + dx, y, 3, 9, KOYU], ["r", end + dx + 3, y, 1, 10, "#e59b72"]])),
      ["r", end - 15, 46, 30, 2, "#723331"], ["r", end - 15, 48, 30, 1, "#da8b66"],
      ["tugla", end - 10, 70, 7, 17, "#ab533e"], ["r", end - 11, 68, 9, 3, "#dc9563"],
    ],
    gece: [["r", end - 10, 70, 7, 1, BAL]], isiyan: true, projektor: [[end - 6, 77, 38, "#ff945f"]],
  };
}

export const YAPILAR: Record<string, Resim> = {
  koruluk: mur(100, 19, 0),
  kuleli: mur(100, 76, 100),
  hendek: mur(40, 20, 0),
  barss: {
    w: 100, h: 75, ox: 0, oy: 0,
    ciz: [
      ...barss(1, 34, 22, "#b76450", "#884338"),
      ...barss(35, 31, 18, "#e3c6a2", "#7c473c"),
      ...barss(66, 33, 23, "#b9a798", "#a54f43"),
      ...her([32, 68], x => fener(x, 61)),
    ],
    gece: her([32, 68], x => [["r", x - 2, 62, 4, 5, BAL]]), isiyan: true, projektor: [[32, 64, 18, BAL], [68, 64, 18, BAL]],
  },
  zakrzewski: {
    w: 80, h: 130, ox: 0, oy: 0,
    ciz: [
      ...kamienica(1, 39, 25, 127, "#b69a69", 3, 1), ...kamienica(40, 39, 33, 127, "#a3a697", 3, 0),
      ...her([50, 71, 92], y => her([8, 20, 31], x => [
        ["e", x, y, 3, 3, "#714436"], ["p", x, y, AK], ["r", x, y - 2, 1, 2, BAL],
      ])),
      ...fener(40, 106),
    ],
    gece: [["r", 38, 107, 4, 5, BAL]], isiyan: true, projektor: [[40, 109, 21, BAL]],
  },
  brama: {
    w: 80, h: 110, ox: 0, oy: 0,
    ciz: [
      ...kamienica(1, 78, 21, 107, "#baa18d", 3, 0),
      ["kemer", 22, 72, 36, 35, "#e6c598"], ["e", 40, 88, 14, 13, KOYU],
      ["r", 26, 88, 28, 20, KOYU], ["e", 40, 92, 8, 8, "#c08557"],
      ["r", 32, 92, 16, 15, "#97664e"], ["r", 36, 90, 6, 8, "#6c4135"],
      ["r", 32, 100, 16, 6, "#c4a38b"], ["l", 27, 107, 33, 101, "#74576c"], ["l", 52, 107, 47, 101, "#74576c"],
      ...her([18, 62], x => fener(x, 81)),
    ],
    gece: her([18, 62], x => [["r", x - 2, 82, 4, 5, BAL]]), isiyan: true, projektor: [[40, 90, 32, BAL]],
  },
  semsiye: {
    w: 39, h: 30, ox: -6, oy: -30, sh: [20, 25, 17, 4],
    ciz: [
      ["r", 19, 10, 2, 17, BORDO], ["e", 20, 24, 10, 3, "#906748"],
      ["e", 20, 23, 9, 2, "#f9e8c1"], ["r", 14, 20, 4, 3, AK], ["r", 25, 20, 2, 4, BAL],
      ["alinlik", 2, 3, 35, 11, "#e5d4bd"], ["alinlik", 10, 3, 19, 11, "#fff7e0"],
      ...her([3, 10, 17, 24, 31], x => [["e", x + 2, 14, 4, 2, TAS]]), ["r", 19, 1, 2, 4, BORDO],
    ],
  },
  zamek: {
    w: 280, h: 196, ox: 0, oy: 0,
    ciz: [
      ["blok", 18, 119, 244, 72, "#ce684b"],
      ...her([49, 84, 192, 227], x => [["blok", x, 78, 7, 23, "#f1c6a0"], ["blok", x - 1, 77, 9, 3, "#984833"]]),
      ["cati", 13, 89, 254, 34, "#bf4931", 22, "kiremit"],
      ...her([45, 83, 197, 235], x => pencere(x, 109)),
      ...her([122, 140, 165, 185], y => silme(17, y, 246, y === 140 ? "#ebae8c" : TAS)),
      ...her([39, 171], x => [
        ...pencereler(x, x + 70, 5, [130, 172], 8, 8, "#f1bc96"), ...pencereler(x, x + 70, 5, [147], 8, 14, AK),
        ...her(dizi(5, x, 15), u => [["r", u, 154, 8, 1, TAS]]),
      ]),
      ...kule(21), ...kule(259),
      // The dark copper lantern sits on a tall square clock chamber.
      ["r", 139, 3, 2, 45, "#567466"], ["r", 140, 3, 1, 21, AK],
      ...her([16, 22, 28], y => [["e", 140, y, 2, 2, BAL]]),
      ["kulah", 140, 19, 53, 19, "#437462", 0.68], ["e", 140, 47, 15, 9, "#2f504c"],
      ["kubbe", 140, 50, 16, 12, "#528771"], ["govde", 125, 51, 30, 12, "#45625a"],
      ...her(dizi(5, 128, 5), x => [["r", x, 52, 3, 9, KOYU], ["r", x, 52, 1, 7, "#7d987b"]]),
      ...her([120, 160], x => [["kulah", x, 45, 65, 4, "#3b6359", 0.5], ["e", x, 45, 1.5, 1.5, BAL]]),
      ["blok", 117, 65, 46, 125, "#be523d"], ["r", 157, 67, 5, 119, "#8e3a32"],
      ...her([118, 157], x => her(dizi(21, 70, 5), y => [["r", x, y, 5, 4, "#eeae8a"]])),
      ...her([62, 94, 98, 127, 158], y => silme(113, y, 54)),
      ...saat(140, 82), ["cam", 135, 108, 10, 13, TAS], ["kemer", 132, 136, 16, 19, AK],
      ["korkuluk", 125, 150, 30, "#56494d"],
      ["tas", 114, 162, 52, 29, TAS], ["e", 140, 177, 16, 14, "#886858"], ["e", 140, 178, 14, 13, "#564044"],
      ["r", 126, 178, 28, 13, "#564044"], ["e", 141, 179, 11, 11, "#f9bf77"],
      ["r", 130, 178, 22, 13, "#dd8c6a"], ["r", 136, 181, 10, 10, "#693e3b"], ["r", 130, 188, 22, 3, AK],
      ...her([119, 154], x => her(dizi(6, 166, 4), y => [["blok", x, y, 7, 4, "#d9bba5"]])),
      ["r", 137, 162, 6, 5, AK], ["r", 140, 166, 1, 6, KOYU], ["e", 140, 172, 2, 2, BAL],
      ["r", 123, 191, 34, 2, "#988474"],
    ],
    gece: [
      ["e", 140, 4, 1, 1, BAL], ["r", 123, 64, 34, 1, "#ffdfae"], ["e", 140, 172, 2, 2, AK],
      ...her([21, 259], x => [["r", x - 9, 103, 18, 1, SU]]),
      ...her([44, 81, 199, 236], x => [["r", x - 6, 186, 12, 1, BAL]]),
    ],
    isiyan: true, parlak: [[130, 72, 20, 20]], projektor: [[140, 74, 33, BAL], [22, 114, 30, BAL], [259, 114, 30, BAL], [140, 177, 30, BAL], [67, 167, 40, BAL], [211, 167, 40, BAL]],
  },
  rynek: {
    w: 260, h: 146, ox: 0, oy: 0,
    ciz: [
      ...kamienica(4, 42, 45, 143, "#cc9062", 3, 0), ...kamienica(46, 43, 31, 143, "#e4d3b4", 4, 1),
      ...kamienica(89, 42, 44, 143, "#998776", 3, 1), ...kamienica(131, 43, 27, 143, "#cea16a", 4, 0),
      ...kamienica(174, 41, 46, 143, "#e2b999", 3, 1), ...kamienica(215, 41, 42, 143, "#95a28d", 3, 0),
      ...her([25, 110, 194], x => her([59, 80, 101], y => [
        ["p", x - 6, y, BAL], ["p", x + 6, y, BAL],
      ])),
      ...her([39, 81, 138, 209], x => fener(x, 121)),
      ...her([5, 216], x => her(dizi(8, x, 5), u => [
        ["r", u, 117, 5, 6, (u - x) % 2 ? AK : BORDO], ["r", u + 1, 123, 3, 2, (u - x) % 2 ? AK : BORDO],
      ])),
    ],
    gece: her([39, 81, 138, 209], x => [["r", x - 2, 122, 4, 5, BAL]]),
    isiyan: true, projektor: [[39, 124, 18, BAL], [81, 124, 22, BAL], [138, 124, 21, BAL], [209, 124, 24, BAL]],
  },
  muze: {
    w: 140, h: 142, ox: 0, oy: 0,
    ciz: [
      ...kamienica(3, 44, 38, 139, "#cc9857", 3, 1), ...kamienica(47, 46, 23, 139, "#ccd1c1", 4, 0),
      ...kamienica(93, 44, 41, 139, "#c27361", 3, 1),
      ...her([3, 93], x => her([60, 81, 102], y => her([x + 8, x + 22, x + 36], u => [
        ["l", u - 5, y + 1, u, y + 3, "#86523a"], ["l", u, y + 3, u + 5, y + 1, "#86523a"],
      ]))),
      ["levha", 70, 106, "MUZEUM WARSZAWY", "#90b2b9", KOYU],
    ],
    gece: [["r", 23, 116, 94, 1, SU]], isiyan: true, parlak: [[22, 106, 96, 11]], projektor: [[70, 116, 26, SU]],
  },
  katedra: {
    w: 160, h: 183, ox: 0, oy: 0,
    ciz: [
      // A stepped Gothic gable. The tall white recesses are plaster, not sky.
      ...her(dizi(13, -6, 1), i => {
        const x = 80 + i * 10, y = 8 + 10 * Math.abs(i);
        return [
          ["tugla", x - 6, y, 12, 87 - y, "#a35543"],
          ["alinlik", x - 4, y + 2, 8, 5, AK], ["r", x - 3, y + 7, 6, 74 - y, AK],
          ["r", x - 6, y - 5, 3, 87 - y, BORDO], ["r", x + 4, y - 5, 3, 87 - y, BORDO],
          ...her([33, 55, 72].filter(v => v > y + 7), v => [["r", x - 4, v, 8, 2, BORDO]]),
        ];
      }),
      ["r", 79, 1, 3, 11, "#463336"], ["r", 76, 3, 9, 2, "#463336"], ["r", 80, 1, 1, 10, BAL],
      ["tugla", 10, 82, 140, 96, "#ae5942"], ...silme(8, 81, 144, "#713c38"),
      ...her([35, 80, 125], x => {
        const h = x === 80 ? 37 : 54, c = x === 80 ? BORDO : TAS;
        return [
          ["alinlik", x - 11, 90, 22, 13, c], ["r", x - 11, 103, 22, h, c],
          ["alinlik", x - 7, 95, 14, 10, KOYU], ["r", x - 7, 105, 14, h - 6, "#455e78"],
          ...her([-4, 0, 4], d => [["r", x + d, 103, 1, h - 2, "#2e2a3b"]]),
          ...her(dizi(5, 105, 7), y => [["r", x - 7, y, 14, 1, KOYU]]),
          ["r", x - 12, 102 + h, 24, 2, "#532f30"],
        ];
      }),
      ...her([51, 105], x => [["blok", x, 96, 5, 78, "#b9684d"], ["r", x, 117, 6, 25, "#ded1b3"]]),
      ["alinlik", 64, 132, 32, 18, "#673633"], ["alinlik", 69, 137, 22, 14, KOYU],
      ["r", 65, 150, 30, 28, "#71352e"], ["r", 69, 150, 22, 27, "#303139"], ...kapi(80, 178, "#3d4544"),
      ["r", 60, 178, 40, 3, "#9e8d82"],
    ],
    gece: [...her([35, 125], x => her([109, 123, 137], y => [["r", x - 3, y, 3, 5, "#e8934a"], ["r", x + 1, y, 3, 5, "#65a4cc"]])),
      ["r", 73, 151, 14, 1, BAL]],
    isiyan: true, projektor: [[35, 134, 23, BAL], [125, 134, 23, BAL], [80, 73, 43, BAL]],
  },
  anna: {
    w: 160, h: 142, ox: 0, oy: 0,
    ciz: [
      ["tas", 11, 32, 138, 104, "#e8d0a7"], ["blok", 39, 21, 82, 26, "#ebd8b9"],
      ...her(dizi(4, 0, 1), i => [["blok", 70 - i * 9, 4 + 5 * i, 20 + i * 18, 5, TAS]]),
      ["e", 80, 80, 22, 23, "#b7966d"], ["r", 58, 80, 44, 56, "#b7966d"],
      ["e", 80, 80, 19, 21, "#ead6af"], ["r", 61, 80, 38, 56, "#ead6af"],
      ...her([34, 53, 102, 121], x => [["govde", x - 1, 49, 8, 66, AK], ["blok", x - 3, 45, 12, 6, "#e2c494"], ["blok", x - 3, 114, 12, 6, TAS]]),
      ...her([23, 46, 114, 137], x => [
        ["alinlik", x - 8, 76, 16, 7, AK], ["blok", x - 6, 83, 12, 25, "#957a59"], ["e", x, 88, 2, 3, TAS],
        ["alinlik", x - 4, 90, 8, 15, TAS], ["r", x - 5, 105, 10, 2, AK], ["e", x, 55, 4, 4, "#93734f"],
      ]),
      ...silme(6, 39, 148), ...silme(8, 44, 144, AK), ...silme(10, 113, 49), ...silme(101, 113, 49),
      ["alinlik", 31, 12, 98, 28, AK], ["alinlik", 42, 17, 76, 21, "#d4bb8e"],
      ["e", 80, 29, 6, 6, AK], ["e", 80, 29, 4, 4, "#a28468"],
      ...her(dizi(22, 17, 6), x => [["r", x, 43, 3, 2, "#ac916e"]]),
      ["kemer", 73, 68, 14, 22, TAS], ...silme(63, 96, 34, AK), ...kapi(80, 136, "#65412d"),
      ...her([64, 91], x => [["sutun", x, 101, 35, AK]]), ...her([14, 146], x => fener(x, 94)),
      ["r", 51, 136, 58, 3, "#847b76"],
    ],
    gece: her([14, 146], x => [["r", x - 2, 95, 4, 5, BAL]]), isiyan: true, projektor: [[80, 47, 44, AK], [25, 100, 29, BAL], [136, 100, 29, BAL]],
  },
  barbakan: {
    w: 220, h: 141, ox: 0, oy: 0,
    ciz: [
      ["tugla", 6, 81, 208, 54, "#a54836"],
      ...her([34, 68, 152, 186], x => [
        ["govde", x - 16, 44, 32, 87, "#b9593b"], ["kulah", x, x === 34 || x === 186 ? 13 : 5, 46, 20, "#994135", 0.16],
        ["r", x, x === 34 || x === 186 ? 8 : 2, 1, 7, "#60463b"], ...silme(x - 16, 48, 32, "#a44638"),
        ...her([63, 86], y => [["r", x - 9, y, 2, 10, "#321f25"], ["r", x + 6, y, 2, 10, "#321f25"]]),
      ]),
      ["tugla", 42, 55, 136, 79, "#b75136"], ...her(dizi(17, 0, 1), i => {
        const x = 43 + i * 8, y = 38 + Math.round((i - 8) ** 2 / 5);
        return [
          ["tugla", x - 1, y + 4, 9, 70 - y, "#b3573e"], ["tugla", x, y - 5, 5, 11, "#a74734"],
          ["r", x, y - 6, 5, 1, "#6a332e"], ["r", x - 1, y + 9, 9, 2, "#702e27"], ["r", x + 1, y + 11, 3, 4, "#8d352c"],
        ];
      }),
      ...her([61, 85, 110, 135, 159], x => [["e", x, 69, 2.5, 3, KOYU]]),
      ...her([0, 4, 8, 12], i => {
        const c = ["#693128", "#ce6844", "#61332d", "#381d27"][i / 4];
        return [["alinlik", 77 + i, 77 + i, 66 - 2 * i, 25 - i, c], ["r", 77 + i, 102, 66 - 2 * i, 32, c]];
      }),
      ["alinlik", 96, 101, 28, 12, "#ec9062"], ["r", 96, 113, 28, 21, "#ec9062"],
      ["r", 98, 117, 24, 17, "#a3a876"], ["r", 97, 128, 26, 6, TAS],
      ...her([0, 1, 2, 3, 4], i => [["r", 87 - i * 3, 131 + i, 46 + 6 * i, 1, "#a37b64"]]),
      ...her([-1, 1], d => [["l", 110 + d * 24, 119, 110 + d * 56, 137, KOYU], ["l", 110 + d * 24, 119, 110 + d * 24, 132, KOYU]]),
    ],
    gece: [["r", 98, 117, 24, 17, BAL], ["alinlik", 98, 105, 24, 12, BAL]], isiyan: true,
    projektor: [[110, 115, 32, "#ff9240"], [48, 111, 29, BAL], [171, 111, 29, BAL]],
  },
  tunel: {
    w: 200, h: 120, ox: 0, oy: 0,
    ciz: [
      // St Anne's freestanding belfry, then the two rails disappearing under the square.
      ["tas", 12, 24, 32, 53, "#d9b07b"], ["kubbe", 28, 15, 14, 11, "#52745a"], ["govde", 15, 15, 26, 10, "#758a63"],
      ...her([19, 25, 31, 37], x => [["r", x, 16, 2, 8, KOYU]]), ...silme(10, 25, 36), ["kemer", 23, 36, 10, 15, TAS],
      ...her([47, 80, 113, 146], x => [
        ["blok", x, 46, 32, 20, x % 2 ? "#d79a68" : "#eac887"], ["cati", x, 36, 32, 12, BORDO, 7, "kiremit"],
        ...pencereler(x + 3, x + 28, 3, [51], 5, 8, AK),
      ]),
      ["tas", 4, 65, 192, 47, "#be9a75"], ["korkuluk", 46, 58, 126, "#726768"], ...silme(4, 65, 192),
      ["r", 4, 107, 192, 10, "#5f5c6a"],
      ...her([0, 4, 7, 13], i => {
        const c = ["#725c4c", "#f0c998", "#3f322f", KOYU][[0, 4, 7, 13].indexOf(i)];
        return [["e", 99, 103, 53 - i, 28 - i, c], ["r", 46 + i, 103, 106 - i * 2, 6, c]];
      }),
      ["r", 91, 99, 16, 7, "#8eafa4"],
      ...her([-1, 1], d => [
        ...her([10, 30, 69], n => [["l", 99 + d * Math.round(n / 10), 103, 99 + d * n, 116, "#b0afae"]]),
        ...her([16, 23, 31], n => [["r", 98 + d * n, 90 + Math.round(n / 3), 3, 1, BAL]]),
      ]),
      ...her([11, 187], x => [["r", x, 61, 2, 54, KOYU], ["l", x, 61, 99, 85, KOYU]]),
    ],
    gece: her([-1, 1], d => her([16, 23, 31], n => [["r", 98 + d * n, 90 + Math.round(n / 3), 3, 1, BAL]])),
    isiyan: true, projektor: [[66, 100, 16, BAL], [132, 100, 16, BAL]],
  },
  schodki: {
    w: 60, h: 75, ox: 0, oy: 0,
    ciz: [
      ...barss(1, 29, 20, "#d49473", "#803c37"), ...barss(30, 29, 24, "#daba90", "#a14a3b"),
      ...her(dizi(10, 0, 1), i => [["e", 56 + i % 3 - 2, 25 + i * 4, 3, 4, i % 2 ? "#3d6236" : "#517946"]]),
      ...fener(49, 59),
    ],
    gece: [["r", 47, 60, 4, 5, BAL]], isiyan: true, projektor: [[49, 63, 19, BAL]],
  },
  // Anchor at the head of the flight: walkers descend on top of the steps.
  basamak: {
    w: 40, h: 90, ox: 0, oy: 0,
    ciz: [
      ["r", 1, 1, 38, 88, "#7d7475"],
      ...her(dizi(17, 0, 5), y => [
        ["r", 3, y + 1, 34, 3, y % 15 === 0 ? "#e4d1b9" : "#cdbeb3"], ["r", 3, y + 4, 34, 1, "#9d8a7a"],
        ["p", 7 + y % 26, y + 2, "#8c7876"],
      ]),
      ...her([2, 35], x => [
        ["r", x, 1, 3, 86, "#53404a"], ["r", x, 1, 1, 86, "#cab191"],
        ...her([6, 26, 46, 66, 84], y => [["r", x - 1, y, 5, 3, KOYU], ["p", x + 1, y, AK]]),
      ]),
      ...her([9, 44, 71], y => [["l", 1, y, 7, y - 2, KOYU], ...fener(7, y)]),
    ],
    gece: her([9, 44, 71], y => [["r", 5, y + 1, 4, 5, BAL]]),
    isiyan: true, projektor: [[7, 12, 14, BAL], [7, 47, 14, BAL], [7, 74, 14, BAL]],
  },
  mulk: {
    w: 120, h: 125, ox: 0, oy: 0,
    ciz: [
      ["blok", 5, 19, 110, 103, "#829888"], ["cati", 3, 4, 114, 19, "#864735", 8, "kiremit"],
      ...her([23, 97], x => pencere(x, 12)), ...silme(3, 22, 114),
      ...pencereler(14, 106, 4, [33], 14, 24, TAS, "kemer"),
      ["blok", 5, 63, 110, 59, "#385047"], ...her([9, 73], x => [
        ["blok", x, 80, 38, 37, "#233449"], ...saat(x + 19, 95), ["r", x + 4, 111, 30, 2, "#95593b"],
      ]),
      ...kapi(60, 122, "#60392b"), ["levha", 60, 66, "ZEGARMISTRZ", "#302739", BAL],
      ["levha", 60, 79, "SATILIK", "#aa2946", AK],
    ],
    gece: [["r", 8, 78, 103, 1, BAL]], isiyan: true, parlak: [[24, 66, 72, 11], [19, 86, 18, 18]], projektor: [[28, 97, 20, BAL]],
  },
  kolumna: {
    w: 44, h: 112, ox: 0, oy: -112,
    ciz: [
      ...her(dizi(4, 0, 1), i => [["blok", 10 - 3 * i, 98 + i * 3, 24 + 6 * i, 3, "#988d8b"]]),
      ["tas", 13, 79, 18, 20, "#bcafa1"], ["blok", 16, 81, 12, 14, "#544841"],
      ...her([84, 87, 90], y => [["r", 18, y, 8, 1, "#8c7663"]]),
      ["e", 22, 87, 3, 4, "#8e7555"], ["r", 21, 84, 2, 5, BAL],
      ["govde", 18, 32, 8, 44, "#b5ad9e"], ...silme(13, 75, 18, "#655646"),
      ["blok", 15, 26, 14, 8, "#444042"], ["blok", 12, 22, 20, 5, "#877a6a"],
      ...her([15, 19, 23, 27], x => [["e", x, 28, 2, 2, "#605849"], ["p", x, 27, "#ceaa66"]]),
      // A bronze finial on a narrow plinth, with a slanting cross.
      ["alinlik", 16, 8, 11, 12, "#394541"], ["e", 21, 8, 2, 3, "#313338"],
      ["r", 19, 18, 6, 4, "#38403e"], ["l", 22, 11, 27, 14, "#414441"], ["l", 26, 21, 31, 2, "#313338"],
      ["l", 26, 5, 35, 7, "#313338"], ["l", 19, 10, 14, 17, "#414441"], ["r", 19, 5, 5, 1, BAL],
    ],
    gece: [["r", 14, 23, 16, 1, BAL]], isiyan: true, projektor: [[22, 27, 17, BAL], [22, 84, 19, BAL]],
  },
  syrenka: {
    w: 58, h: 71, ox: 0, oy: -71,
    ciz: [
      ["e", 29, 63, 26, 6, "#9a9fa5"], ["e", 29, 61, 25, 5, "#398598"], ["e", 29, 61, 19, 3, SU],
      ["blok", 16, 44, 26, 18, "#b2a48f"], ["blok", 12, 42, 34, 5, "#695c52"],
      ...her([13, 44], x => [["l", x, 48, x, 60, SU]]),
      ["e", 29, 40, 14, 5, "#393338"], ["e", 23, 36, 5, 8, "#464347"], ["e", 34, 35, 7, 8, "#50464a"],
      ...her([34, 37, 40], y => her([21, 24, 31, 35, 38], x => [["r", x, y, 2, 1, "#897465"]])),
      ["govde", 24, 19, 11, 13, "#5c4c44"], ["e", 29, 20, 7, 4, "#51413f"], ["e", 28, 13, 5, 6, "#43363a"],
      ["e", 30, 13, 3, 4, "#796250"], ["r", 14, 18, 15, 4, "#554544"], ["r", 13, 8, 4, 13, "#47393a"],
      ["l", 4, 3, 20, 9, "#312e37"], ["l", 4, 4, 19, 10, "#64524a"], ["r", 11, 6, 1, 5, "#352c34"],
      ["e", 39, 22, 7, 8, "#342f39"], ["e", 39, 22, 5, 6, "#665247"], ["e", 40, 21, 2, 2, "#93806b"],
    ],
    gece: her([13, 44], x => [["r", x, 50, 1, 10, SU]]), isiyan: true, projektor: [[29, 60, 23, SU], [29, 29, 18, BAL]],
  },
  fayton: {
    w: 102, h: 53, ox: 0, oy: -53,
    ciz: [
      // The shafts run from the front axle to a standing horse.
      ["e", 31, 29, 14, 7, "#744236"], ["e", 29, 26, 12, 4, "#965739"],
      ...her([19, 24, 36, 41], x => {
        const d = x % 2 ? 2 : -2;
        return [["l", x, 31, x + d, 40, "#733f35"], ["l", x + 1, 31, x + d + 1, 40, "#733f35"],
          ["r", x + d, 39, 2, 8, "#65362c"], ["r", x + d - 2, 47, 4, 2, KOYU]];
      }),
      ["l", 42, 25, 49, 41, KOYU], ["l", 42, 24, 48, 44, KOYU],
      ...her(dizi(8, 12, 1), x => [["l", x, 13, x + 7, 28, x === 19 ? KOYU : "#864c35"]]),
      ["e", 13, 15, 6, 5, "#a56943"], ["l", 10, 12, 9, 7, KOYU], ["l", 16, 12, 16, 7, KOYU],
      ["l", 12, 14, 5, 21, "#7f4a36"], ["e", 7, 20, 4, 3, "#69402f"], ["p", 12, 14, KOYU],
      ["l", 8, 18, 52, 24, KOYU], ["l", 19, 15, 27, 34, KOYU], ["l", 25, 29, 64, 37, "#594238"],
      ["r", 52, 23, 40, 12, AK], ["blok", 51, 20, 12, 8, "#79364a"], ["blok", 77, 17, 16, 9, "#903247"],
      ["r", 63, 23, 14, 6, "#522c3c"], ["blok", 50, 34, 44, 4, "#a97b40"],
      ["e", 88, 13, 10, 10, AK], ["r", 78, 13, 19, 4, "#e4c7a8"], ["r", 92, 13, 5, 16, AK],
      ...her([60, 87], x => [
        ["e", x, 40, 10, 10, KOYU], ["e", x, 40, 8, 8, "#7f6960"],
        ...her([-6, 6], d => [["l", x - 6, 40 - d, x + 6, 40 + d, AK]]),
        ["r", x, 32, 1, 16, AK], ["r", x - 8, 40, 16, 1, AK], ["e", x, 40, 2, 2, BAL],
      ]),
    ],
    gece: [["r", 51, 26, 3, 2, BAL]], isiyan: true, projektor: [[52, 26, 10, BAL]],
  },
  // The white boat at the foot of the stairs: a pontoon, a glass saloon, a canopy over the upper deck.
  statek: {
    w: 124, h: 66, ox: 0, oy: -66,
    ciz: [
      ["r", 50, 1, 22, 23, "#8a6a4e"], ...her(dizi(6, 2, 4), y => [["r", 51, y, 20, 1, "#b08a62"]]), ["r", 49, 1, 1, 23, KOYU], ["r", 72, 1, 1, 23, KOYU],
      ["blok", 30, 22, 62, 6, "#7c8294"], ["r", 31, 22, 60, 1, "#a9b0c2"],
      ["r", 4, 45, 114, 9, AK], ["r", 7, 54, 108, 5, "#b72d48"], ["r", 11, 59, 100, 3, "#5e1f36"], ["r", 2, 44, 118, 2, "#d9cdb8"], ["r", 1, 43, 8, 2, AK], ["r", 114, 43, 8, 2, AK],
      ["blok", 16, 31, 88, 14, "#f0e4cc"], ...her(dizi(10, 20, 8), x => [["r", x, 34, 6, 7, "#31506e"], ["r", x, 34, 2, 3, SU]]),
      ["r", 14, 29, 92, 2, "#204d7a"], ["r", 30, 19, 58, 2, "#e9b54a"], ["r", 30, 18, 58, 1, AK], ...her(dizi(8, 31, 8), x => [["r", x, 21, 1, 8, "#7c6a58"]]),
      ["r", 94, 18, 9, 11, AK], ["r", 96, 20, 6, 4, "#31506e"], ["r", 98, 8, 1, 10, KOYU], ["r", 99, 8, 7, 2, AK], ["r", 99, 10, 7, 2, "#d32439"],
      ["levha", 60, 49, "WISŁA", "#204d7a", AK],
    ],
    gece: [...her(dizi(10, 20, 8), x => [["r", x, 34, 6, 7, BAL]] as Komut[]), ...her(dizi(8, 31, 8), x => [["p", x, 20, BAL]] as Komut[])], isiyan: true, projektor: [[60, 38, 40, BAL], [60, 24, 22, SU]],
  },
};
