// Śródmieście. Warm limestone round the square, silver glass over the tracks.
import type { Komut, Resim } from "../../../plan.ts";
import { her, pencereler, ton } from "../../ortak.yapilar.ts";

const AK = "#fff8e5", TAS = "#d8c7b0", GOL = "#25223a", BAL = "#ffd185", BUZ = "#8aefff", GUL = "#ff5699";
const dizi = (n: number, x: number, ara: number): number[] => Array.from({ length: n }, (_, i) => x + ara * i);
const silme = (x: number, y: number, w: number, c = TAS): Komut[] => [
  ["blok", x, y, w, 4, c], ["r", x + 2, y + 4, w - 4, 1, ton(c, 0.64)],
];
const basamak = (cx: number, y: number, w: number): Komut[] => her([0, 1, 2], n => [
  ["r", cx - w / 2 - 3 * n, y + n * 2, w + 6 * n, 1, "#d9d5cf"],
  ["r", cx - w / 2 - 3 * n, y + n * 2 + 1, w + 6 * n, 1, "#817887"],
]);
const kapi = (cx: number, y: number, c: string): Komut[] => [
  ["blok", cx - 11, y - 24, 22, 24, GOL],
  ...her([cx - 9, cx + 1], x => [
    ["blok", x, y - 22, 9, 21, c], ["r", x + 1, y - 20, 2, 12, ton(c, 1.45)],
    ["r", x, y - 8, 8, 1, GOL],
  ]), ...her([cx - 3, cx + 2], x => [["r", x, y - 12, 1, 5, BAL]]),
];
const zegar = (x: number, y: number): Komut[] => [
  ["e", x, y, 12, 12, GOL], ["e", x, y, 10, 10, AK],
  ...her([-8, 8], d => [["r", x - 1, y + d, 2, 1, GOL], ["r", x + d, y - 1, 1, 2, GOL]]),
  ...her([-6, 6], u => her([-6, 6], v => [["p", x + u, y + v, GOL]])),
  ["l", x, y, x - 5, y - 3, GOL], ["l", x, y, x + 4, y - 7, GOL], ["e", x, y, 1.5, 1.5, "#b02942"],
];
const szczyt = (x: number, y: number, n: number): Komut[] => her(dizi(n, x, 6), u => [
  ["r", u - 1, y - 4, 3, 5, "#a79688"], ["r", u, y - 6, 1, 5, AK], ["p", u, y - 7, BAL],
]);
const szyld = (x: number, y: number, w: number, t: string): Komut[] => [
  ["blok", x, y, w, 22, "#443247"], ["r", x + 2, y + 2, w - 4, 18, t],
  ["e", x + 10, y + 10, 6, 6, BAL], ["alinlik", x + 7, y + 6, w - 11, 13, "#30274e"],
  ["r", x + 5, y + 16, 12, 1, AK], ["r", x + 5, y + 18, 18, 1, AK],
];
const zaglebienie = (x: number, y: number, w: number, h: number): Komut[] => [
  ["blok", x, y, w, h, "#36586f"], ["r", x + 1, y + 2, 2, h - 6, "#68afbc"],
  ["r", x + 2, y + 4, w - 4, 1, "#9dd5d8"],
];

export const YAPILAR: Record<string, Resim> = {
  saray: {
    w: 280, h: 200, ox: 0, oy: 0,
    ciz: [
      // Antenna, lantern clock and the upper gallery.
      ["r", 139, 2, 2, 28, "#907051"], ["kulah", 140, 4, 30, 4, "#a68e70", 0.2],
      ...her([13, 18, 23, 27], y => [["r", 136, y, 8, 1, "#bda888"]]),
      ["e", 140, 30, 5, 4, "#847665"], ["kulah", 140, 31, 40, 16, "#7b8687", 0.8],
      ["tas", 127, 39, 26, 29, "#bda996"], ...silme(124, 37, 32), ...zegar(140, 54),
      ["tas", 120, 67, 40, 24, "#bba992"], ...szczyt(122, 67, 7), ...silme(118, 67, 44),
      ...pencereler(123, 157, 5, [73], 4, 9, TAS, "kemer"), ["korkuluk", 121, 82, 38, TAS],
      ["tas", 103, 88, 74, 76, "#c2ad93"], ...szczyt(104, 89, 13), ...silme(99, 88, 82),
      ["r", 106, 93, 68, 14, "#574c4a"], ...her(dizi(9, 106, 8), x => [["sutun", x, 93, 14, TAS]]),
      ...silme(101, 107, 78), ...pencereler(109, 171, 9, [114, 123, 132, 141], 4, 6, TAS),
      ...her([63, 179], x => [
        ["tas", x, 128, 38, 47, "#bca387"], ...szczyt(x + 1, 129, 7), ...silme(x - 3, 128, 44),
        ...pencereler(x + 4, x + 34, 4, [135, 148], 5, 9, TAS), ...silme(x - 1, 144, 40),
      ]),
      ["tas", 12, 154, 256, 38, "#c3ac92"], ...szczyt(17, 155, 42), ...silme(7, 153, 266),
      ...her([16, 192], x => [
        ...pencereler(x, x + 72, 6, [162], 8, 22, TAS),
        ...her(dizi(5, x + 8, 13), u => [["sutun", u, 159, 31, TAS]]),
        ...silme(x - 6, 187, 83),
      ]),
      ["tas", 94, 145, 92, 47, "#d7c4a7"], ...silme(92, 144, 96), ["korkuluk", 98, 149, 84, TAS],
      ["blok", 98, 158, 84, 33, "#644f49"], ...her([116, 140, 164], x => kapi(x, 190, "#664637")),
      ...her([98, 104, 125, 150, 171, 177], x => [["sutun", x, 160, 31, AK]]),
      ...silme(93, 156, 94), ...basamak(140, 191, 104),
    ],
    gece: [
      ["p", 140, 2, "#ff515f"], ["r", 124, 40, 32, 1, BAL], ["r", 102, 91, 76, 1, GUL],
      ...her([66, 182], x => [["r", x, 131, 32, 1, BUZ]]),
      ...her(dizi(8, 111, 8), x => [["r", x, 94, 3, 2, BAL]]),
      ...her([116, 140, 164], x => [["r", x - 8, 164, 16, 2, BAL]]),
    ],
    isiyan: true, parlak: [[130, 44, 20, 20]], projektor: [[140, 55, 22, BAL], [140, 103, 50, GUL], [84, 146, 36, BUZ], [195, 146, 36, BUZ], [140, 172, 44, BAL]],
  },
  gar: {
    w: 240, h: 102, ox: 0, oy: 0,
    ciz: [
      ["blok", 22, 29, 196, 66, "#1c3746"],
      ...her(dizi(16, 25, 12), x => [
        ...zaglebienie(x, 32, 11, 34), ...zaglebienie(x, 70, 11, 22), ["r", x - 1, 33, 1, 60, "#9fbacc"],
      ]),
      ...silme(15, 65, 210, "#708794"), ...her([95, 120, 145], x => kapi(x, 94, "#4b7485")),
      // The four ribs flare out under the white canopy.
      ...her([-1, 1], d => [
        ["blok", 116 + 67 * d, 34, 8, 61, "#617182"],
        ...her(dizi(7, -3, 1), i => [
          ["l", 120 + 67 * d + i, 45, 120 + 112 * d + i, 18, "#667384"],
          ["l", 120 + 67 * d + i, 43, 120 + 24 * d + i, 23, "#5b687b"],
        ]),
      ]),
      ...her(dizi(232, 4, 1), x => {
        const y = 26 + Math.round(9 * Math.sin(Math.abs(x - 120) / 42) - Math.max(0, Math.abs(x - 120) - 69) * 0.34);
        return [["r", x, 11, 1, y - 11, "#e6e5d9"], ["r", x, y - 3, 1, 3, "#bfc2c6"], ["p", x, y, "#768296"]];
      }),
      ["blok", 4, 8, 232, 5, "#f6f5e8"], ["r", 61, 69, 118, 2, AK], ...basamak(120, 94, 80),
      ["levha", 120, 40, "WARSZAWA CENTRALNA", "#233849", AK],
    ],
    gece: [["r", 6, 10, 228, 1, BUZ], ["r", 61, 69, 118, 2, BAL], ...her(dizi(16, 26, 12), x => [["r", x, 61, 6, 2, "#86cedd"]])],
    isiyan: true, parlak: [[62, 40, 116, 11]], projektor: [[120, 47, 44, BUZ], [93, 78, 26, BAL], [148, 78, 26, BAL]],
  },
  politeknik: {
    w: 220, h: 128, ox: 0, oy: 0,
    ciz: [
      ["tas", 8, 43, 204, 78, "#c6b7aa"], ...her([8, 166], x => [
        ["govde", x, 37, 46, 84, "#d9cdbd"], ...pencereler(x + 4, x + 42, 3, [46, 91], 9, 21, AK, "kemer"),
        ...pencereler(x + 4, x + 42, 3, [71], 9, 12, AK), ...silme(x - 3, 35, 52), ...silme(x - 2, 84, 50),
      ]),
      ["tas", 43, 30, 134, 91, "#ebdac4"], ["blok", 48, 25, 124, 7, "#7f7d7f"],
      ...her([58, 162], x => [
        ["blok", x - 9, 21, 18, 12, TAS], ["e", x, 27, 4, 4, AK], ["govde", x - 3, 14, 6, 8, "#655955"],
        ["e", x, 13, 5, 4, "#867469"], ["e", x, 58, 9, 10, "#cab59c"], ["alinlik", x - 10, 43, 20, 7, AK],
        ...pencereler(x - 5, x + 6, 1, [91], 11, 19, AK, "kemer"),
      ]),
      ["blok", 88, 16, 44, 17, "#d5c3ad"], ...silme(86, 15, 48),
      ...her([96, 101, 119, 124], x => [["e", x, 13, 4, 3, "#705d51"], ["r", x, 8, 2, 6, "#947c62"]]),
      ["r", 109, 2, 2, 14, "#736557"], ["alinlik", 101, 5, 18, 11, "#827667"],
      ...silme(38, 32, 144, AK), ...silme(41, 81, 138, AK),
      ...her([79, 110, 141], x => [
        ["kemer", x - 8, 45, 16, 32, AK], ["korkuluk", x - 9, 73, 18, "#725d57"],
        ["e", x, 97, 12, 12, AK], ["e", x, 97, 10, 10, GOL], ...kapi(x, 119, "#63372f"),
      ]),
      ...her([88, 95, 119, 126], x => [["sutun", x, 38, 43, AK]]), ...basamak(110, 120, 84),
    ],
    gece: her([79, 110, 141], x => [["r", x - 7, 93, 14, 2, BAL]]), isiyan: true, projektor: [[110, 24, 34, AK], [79, 92, 25, BAL], [141, 92, 25, BAL]],
  },
  kosciol: {
    w: 180, h: 170, ox: 0, oy: 0,
    ciz: [
      ["cati", 8, 82, 164, 30, "#678582", 27, "arduvaz"], ["tas", 12, 111, 156, 50, "#e1d1bc"],
      ...her([39, 141], x => [
        ["kulah", x, 8, 44, 12, "#36655e", 0.42], ["r", x, 2, 1, 9, "#9e7043"], ["r", x - 2, 5, 5, 1, "#9e7043"],
        ["e", x, 22, 5, 4, "#38504d"], ["e", x, 11, 2, 3, "#406153"],
        ["govde", x - 13, 43, 26, 58, "#f2e5cd"], ["tas", x - 17, 95, 34, 65, "#ebdecc"],
        ...her([x - 9, x + 3], u => [["kemer", u, 49, 6, 18, AK], ["kemer", u, 79, 6, 12, AK], ["kemer", u - 1, 106, 8, 13, AK]]),
        ...her([41, 69, 93, 124], y => silme(x - 16, y, 32)),
        ["kemer", x - 5, 133, 10, 23, AK], ...her([x - 15, x + 10], u => [["sutun", u, 129, 31, AK]]),
      ]),
      ["tas", 55, 94, 70, 67, "#d4bea2"], ["alinlik", 52, 73, 76, 24, AK], ["alinlik", 60, 77, 60, 17, TAS],
      ...szczyt(60, 84, 2), ...szczyt(114, 84, 2), ["r", 89, 59, 2, 17, "#795242"], ["r", 84, 64, 12, 2, "#795242"],
      ...her([77, 87, 97], x => [["kemer", x, 98, 7, 24, AK]]),
      ...her([56, 66, 109, 119], x => [["sutun", x, 96, 28, AK], ["sutun", x, 128, 33, AK]]),
      ...silme(49, 123, 82), ["alinlik", 65, 118, 50, 13, AK], ["alinlik", 72, 121, 36, 8, TAS],
      ["e", 90, 139, 11, 10, GOL], ...kapi(90, 161, "#774534"), ...basamak(90, 162, 84),
    ],
    gece: [["r", 82, 135, 16, 1, BAL], ...her([39, 141], x => [["r", x - 14, 72, 28, 1, BAL]])],
    isiyan: true, projektor: [[39, 73, 31, BAL], [141, 73, 31, BAL], [90, 139, 36, BAL]],
  },
  oturum: {
    w: 160, h: 116, ox: 0, oy: 0,
    ciz: [
      // The former printing works: a setback, long bands of windows and the square stack.
      ["blok", 131, 3, 11, 67, "#726e74"], ...her([7, 14, 21, 28], y => [["r", 131, y, 11, 1, "#5a525b"]]),
      ["blok", 15, 26, 130, 68, "#cdc7bd"], ["blok", 15, 25, 130, 4, "#746d72"],
      ...pencereler(18, 142, 13, [33, 49], 7, 10, AK),
      ...her([9, 57, 123], x => [["blok", x, 22, 12, 51, "#e6ded1"], ["r", x, 26, 12, 2, "#9d9da2"]]),
      ["blok", 5, 66, 150, 45, "#96877a"], ...silme(3, 64, 154, "#998b7a"),
      ...her([10, 103], x => [
        ...pencereler(x, x + 47, 3, [82], 13, 23, TAS),
        ...her([x, x + 17, x + 34], u => [["r", u, 88, 13, 2, TAS]]),
      ]),
      ["blok", 63, 79, 34, 31, "#4d453f"], ...kapi(80, 110, "#427287"), ["r", 66, 81, 28, 4, BUZ],
      ...basamak(80, 109, 32), ["levha", 80, 69, "SPRAWY CUDZOZIEMCÓW", "#9e2c41", AK],
    ],
    gece: [["r", 67, 81, 26, 2, AK]], isiyan: true, parlak: [[19, 69, 122, 11]], projektor: [[80, 88, 25, BUZ]],
  },
  teatr: {
    w: 160, h: 104, ox: 0, oy: 0,
    ciz: [
      ["blok", 5, 12, 150, 88, "#d3cabd"], ...pencereler(11, 149, 12, [14], 6, 8, AK, "kemer"),
      ...pencereler(10, 150, 10, [29, 52], 9, 15, AK), ...silme(4, 23, 152),
      ...her([25, 109], x => [
        ["blok", x, 8, 26, 65, "#e8deca"], ["alinlik", x - 1, 3, 28, 8, TAS],
        ...pencereler(x + 4, x + 22, 2, [13, 28, 51], 7, 11, AK), ...silme(x - 2, 23, 30),
      ]),
      ["tas", 4, 71, 152, 29, "#bda994"], ...szyld(9, 76, 51, "#cf5478"), ...szyld(100, 76, 51, "#3389a2"),
      ...kapi(80, 100, "#553739"), ...silme(6, 70, 148), ["levha", 80, 70, "TEATR", "#4b2037", GUL],
    ],
    gece: [...her([10, 101], x => [["r", x, 76, 49, 1, AK]]), ["r", 63, 81, 34, 1, GUL]],
    isiyan: true, parlak: [[61, 70, 38, 11]], projektor: [[80, 76, 27, GUL], [31, 87, 17, BAL], [126, 87, 17, BUZ]],
  },
  pasaz: {
    w: 160, h: 114, ox: 0, oy: 0,
    ciz: [
      // The pedestrian street recedes between shop windows and globe lamps.
      ["blok", 49, 41, 64, 55, "#a79582"], ...pencereler(54, 108, 5, [46, 60], 7, 10, TAS),
      ["blok", 46, 38, 68, 5, TAS], ["r", 48, 76, 64, 34, "#c6a594"],
      ...her([52, 67, 94, 106], x => [["l", 80, 76, x, 110, "#a07770"]]),
      ...her([4, 106], x => [
        ["blok", x, 13, 50, 92, x === 4 ? "#d6ab86" : "#c2c4c2"], ["cati", x - 2, 4, 54, 12, "#735465", 8, "arduvaz"],
        ...pencereler(x + 5, x + 45, 3, [22, 44], 10, 16, AK), ...silme(x - 1, 62, 52), ...zaglebienie(x + 2, 68, 45, 34),
        ...her(dizi(7, x + 1, 7), u => [["r", u, 71, 7, 8, (u - x) % 2 ? "#a02e44" : AK]]),
      ]),
      ...her([46, 114], x => [
        ["r", x - 1, 59, 2, 50, GOL], ["e", x, 55, 6, 6, BAL], ["e", x - 1, 54, 4, 4, AK],
        ["blok", x - 5, 106, 10, 5, GOL], ["e", x, 78, 10, 6, "#347346"],
        ...her([-7, -3, 2, 6], d => [["e", x + d, 75 + d % 3, 2, 2, GUL]]),
      ]),
      ["levha", 80, 36, "CHMIELNA", "#274953", AK],
    ],
    gece: her([46, 114], x => [["e", x, 55, 5, 5, BAL]]), isiyan: true, projektor: [[46, 55, 27, BAL], [114, 55, 27, BAL]],
  },
  muze: {
    w: 200, h: 98, ox: 0, oy: 0,
    ciz: [
      ["tas", 30, 25, 140, 56, "#bea680"], ...silme(28, 23, 144),
      ...her(dizi(7, 52, 15), x => [["blok", x, 29, 6, 51, "#dfcfb2"]]),
      ...her([60, 75, 105, 120], x => [["r", x, 28, 9, 23, x < 90 ? "#286480" : "#2b3353"], ["l", x, 47, x + 8, 34, AK]]),
      ...kapi(100, 79, "#443833"), ...basamak(100, 79, 52),
      ...her([4, 159], x => [
        ["tas", x, 7, 37, 81, "#d4c2a8"], ...silme(x - 2, 4, 41),
        ...her(dizi(4, x + 1, 9), u => [["blok", u, 8, 6, 80, "#ddcdb2"]]),
        ["r", x, 86, 37, 3, "#675970"],
      ]),
      ...her([5, 119], x => [
        ...her(dizi(19, x, 4), u => [["r", u, 63, 1, 31, GOL], ["p", u, 61, GOL]]),
        ...her([66, 86, 92], y => [["r", x, y, 74, 2, GOL]]),
      ]),
      ["levha", 100, 14, "MUZEUM NARODOWE", "#3d4150", AK],
    ],
    gece: her([10, 28, 165, 183], x => [["r", x, 86, 5, 2, BAL]]), isiyan: true,
    parlak: [[51, 14, 98, 11]], projektor: [[24, 78, 35, BAL], [178, 78, 35, BAL], [100, 59, 22, BUZ]],
  },
  mulk: {
    w: 120, h: 110, ox: 0, oy: 0,
    ciz: [
      ["tugla", 6, 17, 108, 89, "#b47458"], ["cati", 4, 5, 112, 14, "#4d4350", 12, "arduvaz"],
      ...pencereler(12, 108, 5, [26], 13, 21, AK, "kemer"), ...silme(5, 49, 110),
      ["blok", 6, 60, 108, 47, "#486363"], ...her([10, 79], x => [
        ...zaglebienie(x, 64, 31, 38), ["blok", x + 5, 77, 20, 15, AK], ["r", x + 6, 78, 18, 11, "#514869"],
        ["e", x + 15, 81, 3, 3, BAL], ["alinlik", x + 6, 81, 17, 8, "#729c8d"],
      ]),
      ["e", 60, 78, 16, 16, GOL], ["r", 44, 78, 32, 29, GOL], ["r", 50, 80, 20, 23, "#87a179"],
      ["e", 55, 82, 4, 6, "#446544"], ["r", 50, 100, 20, 5, TAS],
      ["levha", 60, 52, "ZAKŁAD FOTO", "#193949", AK], ["levha", 84, 65, "SATILIK", "#bd3649", AK],
    ],
    gece: [["r", 9, 63, 32, 1, BUZ], ["r", 78, 63, 32, 1, BUZ], ["e", 60, 75, 2, 2, BAL]],
    isiyan: true, parlak: [[24, 52, 72, 11]], projektor: [[60, 80, 25, BAL]],
  },
  palma: {
    w: 78, h: 110, ox: 0, oy: -110,
    ciz: [
      ["e", 39, 104, 24, 4, "#747b43"], ["govde", 34, 36, 10, 68, "#664734"],
      ...her(dizi(13, 40, 5), y => [["l", 34, y, 38, y + 3, "#ca9060"], ["l", 38, y + 3, 43, y, "#432e30"]]),
      ...her([-1, 1], d => her([0, 1, 2, 3, 4, 5, 6], i => {
        const x = 39 + d * [4, 14, 25, 33, 36, 32, 18][i], y = [3, 7, 14, 25, 36, 46, 56][i];
        const a = Math.round((x + 39) / 2), b = Math.round((y + 37) / 2) - 6;
        return [
          ...her([-2, -1, 0, 1, 2], n => [
            ["l", 39 + n, 37, a + n, b + n, "#173f38"], ["l", a + n, b + n, x, y, n < 0 ? "#608743" : "#214f43"],
          ]),
          ["l", 39, 34, a, b - 2, "#709452"], ["l", a, b - 2, x, y, "#92ac54"],
        ];
      })),
    ],
    gece: [["e", 32, 102, 2, 1, BAL], ["e", 46, 102, 2, 1, BAL]], isiyan: true, projektor: [[39, 96, 25, BAL]],
  },
  // Jadwiga’nın camlı arabası. İpliğe dizilen halkalarla iki sıra tepsi.
  kiosk: {
    w: 64, h: 48, ox: 0, oy: -48, sh: [32, 45, 28, 3],
    ciz: [
      ...her([8, 55], x => [["e", x, 44, 3, 3, GOL], ["p", x, 44, BUZ], ["r", x - 1, 8, 2, 27, GOL]]),
      ["blok", 3, 15, 58, 24, "#244d89"], ["r", 6, 17, 52, 17, "#183352"],
      ...her([12, 25, 38, 51], x => her([20, 28], y => [
        ["e", x, y + 1, 6, 4, "#994623"], ["e", x, y, 5, 3, "#e58e3e"], ["e", x, y, 2, 1, "#312740"],
        ["r", x - 3, y - 2, 3, 1, BAL], ["p", x + 3, y - 1, AK], ["p", x - 2, y + 2, AK],
      ])),
      ["r", 5, 24, 54, 1, "#bf7945"], ["r", 31, 16, 2, 17, "#44709c"],
      ["l", 6, 23, 11, 18, BUZ], ["l", 52, 31, 57, 26, BUZ],
      ["blok", 1, 33, 62, 11, "#173c78"], ["harf", 3, 34, "OBWARZANKI", AK],
      ...her([0, 1, 2, 3, 4, 5, 6, 7], n => [["r", 10 - n, 2 + n, 44 + 2 * n, 1, AK]]),
      ...her(dizi(7, 4, 8), x => [
        ["r", x, 10, 8, 2, TAS], ["r", x + 1, 12, 6, 1, TAS], ["r", x + 2, 13, 4, 1, "#bf9369"],
      ]),
    ],
    gece: [["r", 6, 16, 52, 1, BAL]], isiyan: true, parlak: [[3, 34, 58, 9]], projektor: [[32, 23, 22, BAL]],
  },
  neon: {
    w: 82, h: 58, ox: 0, oy: -58,
    ciz: [
      ["tugla", 3, 4, 76, 52, "#80465b"], ["e", 41, 34, 22, 22, "#221731"], ["r", 19, 34, 44, 22, "#221731"],
      ...her([21, 28, 54, 61], x => [["r", x, 29, 1, 23, "#924994"], ["l", x, 52, 41, 44, "#ab538b"]]),
      ["levha", 41, 7, "PODWÓRKO", GOL, GUL],
    ],
    gece: [...her([21, 61], x => [["r", x, 29, 1, 23, GUL], ["l", x, 52, 41, 44, GUL]]), ["r", 29, 26, 25, 1, BUZ]],
    isiyan: true, parlak: [[13, 7, 56, 11]], projektor: [[41, 14, 29, GUL], [42, 32, 18, BUZ]],
  },
  lawka: {
    w: 52, h: 32, ox: 0, oy: -32,
    ciz: [
      ...her([6, 43], x => [["blok", x, 5, 4, 24, GOL]]),
      ...her([5, 10, 15, 20], y => [["blok", 3, y, 46, 5, "#ae643f"]]),
      ["r", 14, 12, 17, 11, AK], ...her([14, 16, 18, 20], y => [["r", 15, y, 15, 1, "#afa29d"]]),
      ...her([17, 21, 26], x => [["r", x, 14, 1, 5, GOL], ["r", x - 1, 18, 2, 2, GOL]]),
    ],
  },
  zegar: {
    w: 34, h: 67, ox: 0, oy: -67,
    ciz: [
      ["blok", 14, 25, 6, 38, "#2a4455"], ["blok", 8, 60, 18, 5, "#566473"],
      ["blok", 3, 2, 28, 28, "#185679"], ...zegar(17, 16),
    ],
    parlak: [[7, 6, 20, 20]], projektor: [[17, 16, 16, BUZ]],
  },
  rower: {
    w: 74, h: 30, ox: 0, oy: -30,
    ciz: [
      ...her([17, 54], x => [["blok", x, 10, 3, 18, "#9097a1"]]), ["r", 17, 10, 40, 2, "#b5bbca"],
      ...her([10, 45], x => [
        ...her([x, x + 18], u => [
          ["e", u, 20, 8, 8, GOL], ["e", u, 20, 6, 6, "#b5c1c3"],
          ["l", u - 5, 19, u + 5, 21, "#697379"], ["l", u, 14, u, 26, "#697379"],
        ]),
        ["l", x, 20, x + 6, 9, "#d23850"], ["l", x + 6, 9, x + 10, 20, "#d23850"],
        ["l", x, 20, x + 10, 20, "#d23850"], ["l", x + 10, 20, x + 15, 9, "#d23850"],
        ["l", x + 18, 20, x + 14, 5, GOL], ["r", x + 3, 7, 6, 2, GOL], ["r", x + 11, 4, 6, 2, GOL],
      ]),
    ],
  },
};
