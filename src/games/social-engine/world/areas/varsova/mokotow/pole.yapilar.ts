// The crossing at Biblioteka Narodowa. The park continues on both banks of the avenue.
// mwfc.pl/lokacja/kladka-przy-al-niepodleglosci-warszawa/
// zzw.waw.pl/nasze-tereny/parki/park-pole-mokotowskie/
// commons.wikimedia.org/wiki/File:Biblioteka_Narodowa_Warsaw_2022_aerial.jpg
import type { Komut, Resim } from "../../../plan.ts";
import { her } from "../../ortak.yapilar.ts";

const row = (n: number, f: (i: number) => Komut[]): Komut[] => Array.from({ length: n }, (_, i) => f(i)).flat();
const ink = "#29283f", steel = "#475467", light = "#edf4ed", amber = "#ffda8e";

function rail(x: number, y: number, width: number): Komut[] {
  return [
    ["r", x, y + 9, width, 2, steel],
    ...row(Math.floor(width / 3), i => [["r", x + 1 + i * 3, y + 1, i % 6 ? 1 : 2, 9, i % 6 ? steel : ink]]),
    ["r", x, y, width, 2, ink], ["r", x, y, width, 1, "#a9bdc2"],
  ];
}

// North rail, uninterrupted walking surface, then the stairs down to the tram platforms.
const kladka: Resim = {
  w: 280, h: 94, ox: -140, oy: -47, arka: true,
  ciz: [
    ...her([43, 120, 152, 229], x => [
      ["blok", x, 60, 8, 30, "#938d90"], ["r", x, 62, 8, 14, "#584f5e"],
      ["r", x - 3, 65, 14, 5, "#686272"], ["r", x - 1, 90, 10, 2, steel],
    ]),
    // Curved access from the west. A return in the path on the east.
    ["e", 22, 30, 20, 22, steel], ["e", 22, 29, 18, 20, "#ccbfb1"],
    ["e", 22, 29, 11, 13, "#507d4a"], ["e", 21, 27, 9, 10, "#71994c"],
    ["blok", 247, 22, 31, 57, steel], ["r", 249, 24, 27, 53, "#bbb2ac"],
    ["r", 257, 30, 11, 37, "#718b55"],
    ["blok", 3, 51, 274, 15, "#9a9898"], ["r", 9, 64, 262, 3, "#504854"],
    ["r", 14, 60, 253, 3, "#dad3c7"], ["r", 4, 35, 272, 25, "#b6adab"],
    ["r", 5, 37, 270, 2, "#736f7c"], ["r", 6, 40, 268, 14, "#cdc4b9"],
    ...row(38, i => [["l", 39 + 5 * i, 39, 42 + 5 * i, 43, "#afa7a5"]]),
    ...row(16, i => [["r", 12 + i * 17, 39, 1, 18, "#a89e9f"]]),
    ...rail(36, 26, 208), ...rail(34, 49, 71), ...rail(175, 49, 71),
    // Protective panels above the contact wires.
    ...her([105, 153], x => [
      ["blok", x, 44, 22, 16, steel], ["r", x + 2, 46, 17, 11, "#687389"],
      ...row(8, i => [["r", x + 3 + i * 2, 46, 1, 11, "#505972"]]),
    ]),
    ["r", 127, 55, 26, 35, "#514958"],
    ...row(12, i => [
      ["r", 130, 55 + i * 3, 20, 2, i < 6 ? "#d9c8b2" : "#b3a8a0"],
      ["r", 131, 56 + i * 3, 18, 1, i < 6 ? "#a59a95" : "#8f8384"],
    ]),
    ...her([127, 151], x => [
      ["r", x, 48, 2, 43, ink], ["r", x, 48, 1, 40, "#b3bfce"],
    ]),
    // The glazed lift shafts sit outside the carriageways.
    ...her([18, 244], x => [
      ["blok", x, 36, 18, 53, "#c2bdb4"], ["r", x + 2, 42, 13, 46, "#35475b"],
      ...row(4, i => [
        ["r", x + 3, 43 + i * 11, 10, 9, i === 2 ? "#94b3ba" : "#608493"],
        ["r", x + 3, 43 + i * 11, 2, 8, "#bad8da"], ["r", x + 7, 43 + i * 11, 1, 9, steel],
        ["r", x + 1, 52 + i * 11, 15, 1, light],
      ]),
      ["blok", x - 1, 34, 20, 6, "#f4e4d3"], ["r", x + 2, 40, 13, 2, steel],
    ]),
    ...her([56, 111, 163, 218], x => [
      ["r", x, 11, 2, 26, steel], ["r", x, 11, 1, 23, "#b4b4b9"],
      ["l", x, 11, x + 1, 8, steel], ["r", x + 1, 8, 7, 1, ink],
      ["blok", x + 5, 8, 6, 3, steel], ["r", x + 6, 10, 4, 1, light],
    ]),
  ],
  gece: [
    ...her([56, 111, 163, 218], x => [["r", x + 5, 9, 6, 2, "#fff0af"]]),
    ...her([18, 244], x => [["r", x + 4, 41, 9, 1, "#a3f8fc"], ["r", x + 3, 76, 4, 8, "#92cfde"]]),
    ...her([71, 196], x => [["r", x, 64, 13, 1, amber]]),
  ],
  isiyan: true, projektor: [[64, 43, 23, amber], [171, 43, 23, amber], [225, 43, 23, amber]],
};

const sedge = (x: number, y: number): Komut[] => [
  ["e", x, y, 8, 3, "#3b6648"],
  ...row(7, i => {
    const u = x - 6 + i * 2, top = y - 5 - (i * 5 + x) % 8;
    return [
      ["l", u, y + 1, u + i % 4 - 2, top, i % 2 ? "#8aaf47" : "#c2c154"],
      ...(i % 3 ? [] : [["r", u + i % 4 - 2, top - 1, 1, 4, "#914e2b"]] as Komut[]),
    ];
  }),
];

function reedIsland(x: number, y: number, rx: number, ry: number): Komut[] {
  return [
    ["e", x, y + 1, rx + 2, ry + 1, "#245f65"], ["e", x, y, rx, ry, "#3d7655"],
    ["e", x - 1, y - 2, rx - 1, ry - 1, "#8fa948"],
    ...sedge(x + 2, y - 2),
  ];
}

// The large western pond narrows at the top. A channel runs east and boardwalks
// cross the wetland islands in the south-west. Leave open grass outside the shore.
const pools: [number, number, number, number][] = [
  [161, 43, 65, 25], [143, 69, 74, 24], [139, 87, 101, 25],
  [112, 102, 75, 19], [71, 116, 46, 17], [223, 66, 20, 8], [247, 57, 23, 7],
];
const staw: Resim = {
  w: 280, h: 148, ox: -140, oy: -74, arka: true,
  ciz: [
    ...["#6f954e", "#a6b75e", "#c9bb80", "#68a99a", "#409393", "#307c8e"].flatMap((c, i) =>
      pools.map(([x, y, rx, ry]): Komut => ["e", x, y, rx + 6 - i * 3, Math.max(3, ry + 5 - i * 2), c])),
    ["e", 157, 46, 48, 16, "#326f81"], ["e", 128, 74, 53, 21, "#327689"],
    ["e", 148, 85, 59, 16, "#2b7184"], ["e", 103, 95, 38, 12, "#337888"],
    ...row(78, i => {
      const [x, y, rx, ry] = pools[i % 5];
      return [["r", x - (rx >> 1) + i * 43 % rx, y - (ry >> 1) + i * 19 % ry, 3 + i % 8, 1,
        i % 7 === 0 ? "#aadfc8" : i % 2 ? "#5caba8" : "#408b99"]];
    }),
    // Two narrow breaks in the green fringe where the plank paths cross.
    ...reedIsland(54, 107, 15, 10), ...reedIsland(85, 118, 20, 12),
    ...her([83, 100, 114, 204], x => sedge(x, x === 83 ? 62 : x === 100 ? 38 : x === 114 ? 29 : 33)),
    ...sedge(210, 57), ...sedge(236, 81), ...sedge(223, 104), ...sedge(211, 108),
    ...sedge(171, 114), ...sedge(133, 122), ...sedge(26, 113), ...sedge(42, 92),
    ["e", 47, 86, 15, 6, "#8ca850"], ...sedge(51, 84), ...sedge(42, 86),
    // An unrailed deck with a wide path past the south bank.
    ["r", 13, 118, 117, 12, "#664f43"],
    ...row(29, i => [["r", 14 + i * 4, 118, 3, 9, i % 3 ? "#d7ae78" : "#e6c190"]]),
    ["r", 13, 118, 117, 1, "#f7d295"], ["r", 13, 126, 117, 1, "#b28360"],
    ["r", 44, 90, 10, 28, "#775846"],
    ...row(9, i => [["r", 44, 91 + i * 3, 9, 2, "#dab686"]]),
    ...her([18, 60, 102, 122], x => [["blok", x, 128, 3, 5, "#7a5548"]]),
    ["r", 229, 54, 10, 25, "#765544"],
    ...row(8, i => [["r", 229, 54 + i * 3, 9, 2, "#e0ba7e"]]),
    ...her([112, 131, 154], x => {
      const y = x === 112 ? 81 : x === 131 ? 73 : 76;
      return [
        ["r", x - 7, y + 3, 13, 1, "#9fd8cf"], ["e", x, y, 5, 2, x === 131 ? "#9f8062" : "#bd9472"],
        ["r", x - 4, y, 6, 1, "#694c3e"], ["r", x + 2, y - 2, 2, 3, light],
        ["e", x + 3, y - 3, 2, 2, x === 131 ? "#6f5041" : "#165540"], ["r", x + 5, y - 3, 2, 1, amber],
      ];
    }),
  ],
  gece: [
    ...row(11, i => [["r", 163 + (i * 11) % 17, 39 + i * 4, 4 + i % 5, 1, i % 2 ? "#61a5ae" : "#a4c2c2"]]),
    ...her([18, 60, 102, 122], x => [["r", x, 128, 3, 1, amber]]),
  ],
  isiyan: true,
};

function panes(x: number, y: number, n: number): Komut[] {
  return row(n, i => [
    ["r", x + i * 7, y, 6, 8, i % 4 ? "#3d6471" : "#4c7c87"],
    ["r", x + i * 7, y, 6, 3, i % 5 ? "#6f9f9d" : "#96c0b8"],
    ["r", x + i * 7, y + 6, 6, 1, "#2d4752"],
  ]);
}

// The patterned book stack rises behind the low reading rooms. Entry A faces the park.
const narodowa: Resim = {
  w: 226, h: 88, ox: -113, oy: -88,
  ciz: [
    ["blok", 12, 5, 103, 65, "#9b8581"], ["r", 13, 3, 100, 2, "#575361"],
    ["blok", 18, 1, 26, 4, "#968a86"], ["blok", 79, 1, 18, 4, "#a49892"],
    ...row(9, j => row(24, i => [
      ["r", 15 + i * 4, 7 + j * 3, 4, 3, (i * 17 + j * 7 + i * j * 3) % 13 < 11 - j ? "#d6cbbf" : "#ac9790"],
    ])),
    ...row(6, i => [["r", 65, 8 + i * 4, 5, 2, "#635762"]]),
    ["blok", 127, 19, 94, 51, "#ded6cf"], ["r", 130, 25, 89, 37, "#715e56"],
    ...row(4, i => panes(134, 26 + i * 9, 12)),
    ["blok", 3, 33, 163, 44, "#e7e0d6"], ["r", 5, 40, 159, 21, "#655455"],
    ...panes(7, 41, 22), ...panes(7, 51, 22),
    ["r", 5, 60, 158, 2, "#f7f4e8"], ["r", 6, 62, 157, 2, "#958d87"],
    ["r", 5, 64, 111, 12, "#e2d8c8"], ["harf", 7, 66, "BIBLIOTEKA NARODOWA", "#42384a"],
    ["r", 116, 63, 48, 14, "#403846"],
    ...her([117, 127, 137, 147], x => [
      ["blok", x, 65, 10, 12, "#bda87b"], ["r", x + 2, 66, 6, 7, "#365766"],
    ]),
    ["r", 130, 54, 13, 11, ink], ["harf", 134, 55, "A", light],
    ["blok", 166, 60, 53, 17, "#bdb5aa"], ["r", 167, 64, 50, 12, "#806d53"],
    ...panes(168, 65, 7), ["r", 14, 77, 197, 3, "#98918d"],
    ["r", 107, 78, 58, 2, "#e4dbcc"], ["r", 102, 80, 68, 2, "#c9bdb4"],
    ...her([28, 73, 181], x => [
      ["r", x, 81, 27, 2, ink], ["r", x, 80, 27, 1, steel], ["r", x + 2, 83, 3, 3, "#aca099"], ["r", x + 22, 83, 3, 3, "#aca099"],
    ]),
  ],
  gece: [
    ...her([14, 49, 56, 63, 105, 112, 140, 147], x => [["r", x, 51, 6, 5, "#d7a36d"]]),
    ...her([134, 141], x => [["r", x, 26, 6, 4, amber]]),
    ...her([183, 190, 204], x => [["r", x, 35, 6, 4, amber]]),
    ...her([117, 127, 137, 147], x => [["r", x + 2, 66, 6, 7, amber]]),
  ],
  isiyan: true, projektor: [[136, 75, 17, amber]],
};

// A continuous strip of the western park replaces the default roof row north of Batorego.
// Strokes touch the four edges so the engine outlines the treetops in snow without a seam.
function lime(x: number, base: number, r: number, crown: string, sunny: string): Komut[] {
  const y = base - r - 7;
  return [
    ["e", x + 4, base, r, 3, "#39744b"],
    ["r", x - 2, y, 4, r + 8, "#533f43"], ["r", x - 1, y, 1, r + 6, "#987050"],
    ["l", x, base - 4, x + 6, base - 13, "#523c38"],
    ["e", x, y, r, r + 2, "#194f42"],
    ["e", x - 2, y - 3, r - 1, r - 2, crown],
    ["e", x - r + 3, y, 5, 6, crown], ["e", x + r - 3, y - 5, 5, 6, "#286344"],
    ["e", x - 4, y - r + 4, r - 5, 6, sunny], ["e", x - r + 4, y - 3, 4, 3, sunny],
    ["e", x + 3, y - 3, 4, 4, crown],
    ...row(7, i => [["r", x - 8 + (i * 9 + r) % 15, y - 6 + (i * 5) % 10, 2, 1, i % 3 ? sunny : "#205e45"]]),
  ];
}

function jogger(x: number, y: number, top: string, sign: number): Komut[] {
  return [
    ["e", x + 2, y + 1, 6, 2, "#987e59"],
    ["l", x, y - 6, x - sign * 3, y - 3, ink], ["l", x - sign * 3, y - 3, x - sign * 6, y - 4, ink],
    ["l", x, y - 6, x + sign * 4, y - 5, ink], ["l", x + sign * 4, y - 5, x + sign * 2, y, ink],
    ["r", x - sign * 6, y - 4, 2, 2, light], ["r", x + sign * 2, y, 3, 1, light],
    ["r", x - 2, y - 11, 5, 6, ink], ["r", x - 1, y - 11, 4, 5, top],
    ["l", x - 2, y - 10, x - 4, y - 7, "#af6f52"], ["l", x + 2, y - 8, x + 5, y - 10, "#f4bb89"],
    ["r", x, y - 15, 3, 4, "#edb486"], ["r", x - 1, y - 16, 4, 2, ink], ["r", x - 1, y - 15, 1, 3, ink],
  ];
}

const paths: [number, number][][] = [
  [[0, 79], [30, 79], [68, 68], [94, 68], [150, 85], [177, 85], [210, 79], [239, 79]],
  [[60, 70], [80, 85], [84, 92], [72, 107], [64, 121]],
  [[175, 85], [150, 66], [147, 59], [156, 50]],
];
const koru: Resim = {
  w: 240, h: 122, ox: 0, oy: -122,
  ciz: [
    ...row(122, y => [["l", 0, y, 239, y, y < 18 ? "#386760" : y < 40 ? "#1e5447" : y < 54 ? "#398051" : y < 75 ? "#69a352" : y < 113 ? "#71b94e" : "#5cc052"]]),
    // Small overlapping crowns in three shaded rows. The last crown wraps onto the next strip.
    ...row(3, j => row(21, i => {
      const x = i * 12, y = 5 + j * 14 + (i * 7 + j * i) % 10, r = 6 + (i * 9 + j) % 5;
      return [
        ["e", x, y + 3, r + 2, r + 3, j === 1 ? "#1b5249" : "#25594b"],
        ["e", x, y, r + 1, r + 2, ["#427b68", "#337458", "#3a794d"][j]],
        ["e", x - 2, y - 3, r - 2, r - 3, ["#5c957a", "#45885a", "#689c4b"][j]],
      ];
    })),
    ["e", 68, 62, 60, 12, "#80b858"], ["e", 96, 89, 66, 29, "#86c254"],
    ["e", 139, 91, 39, 14, "#9ac95b"], ["e", 192, 67, 31, 17, "#79b657"],
    ["e", 185, 106, 50, 10, "#68ad47"],
    ...row(114, i => [["r", 2 + i * 41 % 229, 52 + i * 23 % 68, 2 + i % 5, i % 2 + 1, i % 3 ? "#91cc5d" : "#4c984b"]]),
    ...row(3, j => paths.flatMap((path, branch) => path.slice(1).flatMap(([x, y], i) =>
      row([12, 10, 2][j], k => {
        const a = branch ? k - 5 : 0, b = branch ? 0 : k - 5;
        return [["l", path[i][0] + a, path[i][1] + b, x + a, y + b, ["#547e41", "#cfa674", "#f2d79f"][j]]];
      })))),
    ...her([25, 103, 134, 156, 208], x => lime(x, 58 + x % 6, 9 + x % 3, "#43814b", "#85b64c")),
    ...her([37, 119], x => {
      const y = x === 37 ? 68 : 64;
      return [
        ["r", x, y, 16, 3, "#845848"], ["r", x, y, 16, 1, "#e9a660"],
        ["r", x, y + 4, 16, 2, "#b57947"], ["r", x + 2, y + 2, 1, 6, ink], ["r", x + 13, y + 2, 1, 6, ink],
      ];
    }),
    ...her([31, 201], x => [
      ["r", x, 50, 2, 21, steel], ["blok", x - 2, 48, 6, 6, ink], ["r", x - 1, 49, 4, 3, light],
      ["r", x - 3, 47, 8, 1, steel], ["r", x - 1, 69, 4, 3, ink],
    ]),
    ...jogger(72, 69, "#e94b62", 1), ...jogger(159, 86, "#48b7e3", -1),
    ...lime(23, 108, 15, "#418651", "#79b94d"), ...lime(213, 102, 12, "#459457", "#a0c854"),
    ...lime(193, 116, 16, "#38844d", "#78b74a"), ...lime(110, 119, 11, "#469347", "#97c44f"),
    ...her([39, 56, 128, 135, 156, 215], x => [
      ["e", x, 115 - x % 8, 9, 6, "#308046"], ["e", x - 2, 113 - x % 8, 7, 4, "#67ae49"],
      ["e", x - 3, 111 - x % 8, 4, 2, "#a7c748"],
    ]),
  ],
  gece: [...her([31, 201], x => [["r", x - 1, 49, 4, 3, amber]])], isiyan: true,
  projektor: [[32, 70, 16, amber], [202, 72, 16, amber]],
};

export const POLE: Record<string, Resim> = { kladka, staw, narodowa, koru };
