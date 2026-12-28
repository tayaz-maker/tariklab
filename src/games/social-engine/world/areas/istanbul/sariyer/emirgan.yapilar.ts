// Emirgan. Carved timber in the grove, masonry on the waterfront.
import type { Komut, Resim } from "../../../plan.ts";
import { bayrakDiregi, dolmus, her, pencereler, ton } from "../../ortak.yapilar.ts";

const AK = "#fff9e4", GRI = "#a39284", TAS = "#e5d6bf", KAHVE = "#6b4031", DEMIR = "#2a2837", CAM = "#316279", SU = "#89eeff", ISIK = "#ffdc7a";
const dizi = (x: number, n: number, d: number): number[] => Array.from({ length: n }, (_, i) => x + i * d);
const kapi = (x: number, y: number, h: number, renk: string): Komut[] => [
  ["blok", x - 11, y, 22, h, ton(renk, 0.65)],
  ...her([x - 9, x + 1], u => [
    ["blok", u, y + 2, 8, h - 3, renk], ["cam", u + 1, y + 3, 6, h - 14, renk], ["r", u + 2, y + h - 9, 4, 6, ton(renk, 0.72)],
  ]),
  ["r", x - 3, y + h - 12, 6, 1, ISIK],
];
const yiv = (x: number, y: number, w: number, h: number, renk: string): Komut[] => [
  ["blok", x, y, w, h, renk], ...her(dizi(y + 3, Math.floor((h - 2) / 4), 4), v => [["r", x + 1, v, w - 2, 1, ton(renk, 0.89)]]),
];
const lale = (x: number, y: number, renk: string): Komut[] => [
  ["r", x, y, 1, 9, "#346639"], ["l", x - 3, y + 4, x, y + 8, "#7cb13b"], ["l", x + 2, y + 5, x, y + 7, "#499332"],
  ["e", x, y, 2, 3, renk], ["r", x - 2, y - 3, 1, 3, ton(renk, 1.4)], ["p", x + 2, y - 3, renk],
];
const tarh = (x: number, y: number, n: number, renk: string): Komut[] => [
  ["e", x + n * 3 - 3, y + 7, n * 3 + 1, 4, "#416435"], ...her(dizi(x, n, 6), u => lale(u, y - u % 4, renk)),
];
const basamak = (x: number, y: number, w: number, n: number): Komut[] => her(dizi(0, n, 1), i => [
  ["blok", x - i, y + i * 3, w + i * 2, 3, "#c3b5aa"],
]);
const oya = (x: number, y: number, n: number, renk: string): Komut[] => her(dizi(x, n, 6), u => [
  ["l", u, y, u + 3, y + 4, renk], ["l", u + 3, y + 4, u + 6, y, renk], ["r", u + 3, y + 4, 1, 3, renk],
]);
const halka = (x: number, y: number, zemin: string): Komut[] => [
  ["e", x, y, 7, 7, "#f76237"], ["e", x, y, 4, 4, zemin], ["r", x - 1, y - 7, 3, 3, AK], ["r", x - 1, y + 5, 3, 3, AK],
];
export const YAPILAR: Record<string, Resim> = {
  // The five round-headed windows face the water. A timber wing projects on columns.
  cami: {
    w: 176, h: 174, ox: 0, oy: 0,
    ciz: [
      ["govde", 78, 41, 12, 65, TAS], ["govde", 79, 31, 10, 18, AK], ["kulah", 84, 7, 33, 6, "#5e6d82", 0.12],
      ["r", 84, 2, 1, 6, ISIK], ["e", 84, 7, 2, 1, ISIK], ["blok", 75, 55, 18, 5, GRI],
      ["blok", 73, 52, 22, 4, AK], ["korkuluk", 74, 45, 20, "#a99c89"],
      ["tas", 7, 111, 104, 57, "#ded0b9"], ["cati", 3, 94, 116, 18, "#b9593e", 46, "kiremit"],
      ["blok", 5, 110, 108, 4, AK], ["blok", 6, 143, 105, 3, "#cbbda9"],
      ...her(dizi(14, 5, 19), x => [
        ["kemer", x, 117, 12, 23, AK], ["cam", x, 149, 12, 16, "#bfab93"],
        ...her([123, 128, 133], y => [["r", x + 1, y, 10, 1, "#827464"]]),
        ...her([x + 3, x + 8], u => [["r", u, 121, 1, 18, GRI], ["r", u, 150, 1, 14, DEMIR]]),
      ]),
      ...yiv(108, 116, 52, 52, "#dfdcd3"), ["cati", 98, 103, 74, 14, "#a7543c", 19, "kiremit"],
      ...pencereler(112, 153, 4, [123, 148], 7, 14, AK), ...kapi(126, 141, 28, "#805644"),
      ...yiv(131, 117, 37, 30, "#ebe8df"), ...pencereler(135, 164, 3, [121], 8, 19, AK),
      ...her([134, 161], x => [["sutun", x, 146, 22, AK]]), ...basamak(114, 166, 24, 2),
      ["korkuluk", 6, 162, 102, DEMIR],
    ],
    gece: [["r", 74, 52, 20, 1, ISIK], ["r", 115, 141, 15, 1, ISIK], ["e", 84, 6, 1, 1, AK]],
    isiyan: true, projektor: [[83, 76, 44, "#ffefc7"], [41, 146, 45, "#ffd59e"]],
  },
  sari: {
    w: 195, h: 137, ox: 0, oy: 0,
    ciz: [
      ...her([33, 148], x => [["tugla", x, 9, 10, 25, "#a04d36"], ["blok", x - 1, 7, 12, 4, KAHVE]]),
      ...yiv(11, 39, 173, 87, "#daa54b"), ["cati", 5, 19, 184, 22, "#aa5036", 27, "kiremit"],
      ...oya(8, 41, 29, AK), ...her([15, 139], x => [
        ...pencereler(x + 4, x + 38, 2, [51, 91], 14, 24, AK), ["blok", x - 3, 79, 46, 6, "#fae6a9"],
        ...her([x - 2, x + 18, x + 39], u => [["r", u, 45, 3, 76, "#ffe8ac"]]),
      ]),
      ...yiv(58, 29, 78, 97, "#e6b859"), ["alinlik", 48, 3, 98, 35, "#713e32"],
      ["alinlik", 52, 7, 90, 30, AK], ["alinlik", 58, 10, 78, 26, "#d4a451"], ...oya(60, 36, 12, AK),
      ...her(dizi(0, 7, 1), i => [["l", 97, 15, 70 + i * 9, 33, AK]]), ["e", 97, 31, 5, 4, AK],
      ...pencereler(66, 128, 3, [46], 16, 28, AK, "kemer"), ...pencereler(67, 127, 2, [91], 12, 27, AK),
      ...kapi(97, 87, 37, "#945c39"), ...her([60, 82, 109, 130], x => [
        ["sutun", x, 40, 82, "#ffffda"], ["r", x + 2, 43, 1, 76, "#d0a262"],
      ]),
      ["korkuluk", 59, 70, 75, AK], ["blok", 55, 78, 84, 5, "#ffedbb"], ...oya(58, 82, 13, AK),
      ["tas", 8, 123, 179, 9, "#ae9276"], ["korkuluk", 9, 115, 66, AK], ["korkuluk", 119, 115, 66, AK],
      ...basamak(80, 121, 34, 5), ...tarh(9, 124, 10, ISIK), ...tarh(130, 124, 10, "#ed633c"),
    ],
    gece: [...her([63, 83, 111, 132], x => [["r", x, 87, 2, 5, ISIK]]), ["e", 97, 31, 2, 2, AK]],
    isiyan: true, projektor: [[98, 78, 68, "#ffbf68"]],
  },
  pembe: {
    w: 155, h: 114, ox: 0, oy: 0,
    ciz: [
      ...yiv(12, 22, 130, 76, "#eb9d9d"), ["cati", 7, 10, 141, 15, "#844d49", 38, "kiremit"],
      ["blok", 6, 22, 143, 4, AK], ["blok", 10, 57, 134, 4, AK],
      ...her([16, 102], x => [
        ...pencereler(x + 3, x + 33, 2, [31, 66], 12, 22, AK),
        ...her([x + 3, x + 21], u => [["r", u + 5, 32, 2, 20, AK], ["r", u + 5, 66, 2, 21, AK]]),
      ]),
      ...yiv(52, 18, 50, 43, "#ffb6ad"), ["cati", 48, 6, 58, 14, "#b65a45", 22, "kiremit"],
      ["r", 48, 19, 58, 3, AK], ...pencereler(56, 98, 3, [27], 12, 25, AK),
      ...her([12, 52, 99, 139], x => [["r", x, 26, 3, 70, "#fff2df"]]),
      ...kapi(77, 64, 34, "#f8ebe4"), ["blok", 50, 57, 54, 4, AK],
      ["tas", 6, 96, 143, 14, GRI], ["korkuluk", 8, 89, 49, AK], ["korkuluk", 98, 89, 48, AK],
      ...basamak(62, 94, 30, 6), ...her([28, 127], x => [
        ["r", x - 1, 67, 2, 30, DEMIR], ["alinlik", x - 22, 65, 44, 10, "#983643"],
        ["r", x - 21, 75, 42, 2, "#592433"], ["r", x - 10, 90, 20, 2, KAHVE],
      ]),
      ...tarh(8, 101, 8, "#f64e69"), ...tarh(105, 101, 8, "#ffe678"),
    ],
    gece: [["r", 54, 61, 46, 1, ISIK], ["r", 67, 92, 20, 1, AK]], isiyan: true,
    projektor: [[79, 72, 45, "#ffc6a6"]],
  },
  beyaz: {
    w: 194, h: 116, ox: 0, oy: 0,
    ciz: [
      ...her([32, 51, 142, 160], x => [["tugla", x, 5, 6, 26, "#8d5543"], ["r", x - 1, 4, 8, 3, KAHVE]]),
      ["blok", 10, 24, 174, 73, "#f6f4e9"], ["cati", 6, 12, 182, 15, "#7a7776", 32, "arduvaz"],
      ["blok", 5, 25, 184, 4, AK], ...her([21, 146], x => [
        ...pencereler(x, x + 27, 2, [37, 69], 9, 22, "#eceae6"),
        ...her([x, x + 18], u => [["r", u, 45, 9, 1, DEMIR], ["r", u, 76, 9, 1, DEMIR]]),
      ]),
      ["blok", 59, 17, 76, 80, "#e9e6db"], ["blok", 55, 14, 84, 5, AK],
      ["blok", 59, 19, 76, 4, "#c1baad"], ...pencereler(67, 127, 3, [29, 65], 15, 27, "#f7f5ed", "kemer"),
      ...kapi(97, 66, 31, "#685142"), ...her([59, 82, 106, 129], x => [
        ["sutun", x, 22, 35, AK], ["sutun", x, 61, 36, AK], ["blok", x - 1, 55, 8, 4, TAS],
      ]),
      ["korkuluk", 61, 49, 70, "#646064"], ["blok", 54, 57, 86, 5, AK],
      ["r", 6, 96, 182, 4, GRI], ...basamak(75, 95, 44, 3),
      ["blok", 13, 103, 168, 11, "#d0cdbd"], ["r", 16, 104, 162, 6, "#65b4bf"],
      ...her(dizi(27, 8, 20), x => [
        ["l", x - 2, 106, x, 89 + x % 7, SU], ["l", x, 89 + x % 7, x + 2, 106, AK],
        ["e", x, 107, 5, 1, AK],
      ]),
    ],
    gece: [...her(dizi(27, 8, 20), x => [["e", x, 107, 4, 1, SU]]), ["r", 59, 61, 76, 1, ISIK]],
    isiyan: true, projektor: [[97, 79, 52, "#ffe7c6"]],
  },
  saray: {
    w: 211, h: 114, ox: 0, oy: 0,
    ciz: [
      ["tas", 6, 38, 199, 70, "#e2d4bc"], ["cati", 3, 22, 205, 18, "#b85e41", 47, "kiremit"],
      ...her([12, 142], x => [
        ...pencereler(x, x + 57, 4, [48, 81], 10, 21, AK), ["r", x - 7, 73, 69, 4, AK],
        ...her([x, x + 16, x + 32, x + 47], u => [["blok", u - 2, 44, 14, 3, "#eddcb9"]]),
      ]),
      ["blok", 70, 23, 71, 85, "#ebddc5"], ["cati", 66, 8, 79, 16, "#a84f3e", 31, "kiremit"],
      ...her([25, 30, 72], y => [["blok", 67, y, 77, 4, AK]]),
      ...pencereler(80, 131, 3, [38], 13, 30, AK, "kemer"), ...pencereler(81, 130, 2, [81], 10, 20, AK),
      ...kapi(106, 77, 31, KAHVE), ["korkuluk", 78, 64, 55, DEMIR],
      ...her([71, 133], x => [["sutun", x, 34, 37, AK], ["sutun", x, 76, 31, AK]]),
      ["blok", 5, 106, 200, 5, GRI], ...basamak(88, 104, 36, 3),
      ...her([6, 142], x => [["korkuluk", x, 99, 63, DEMIR]]),
    ],
    gece: [["r", 71, 73, 69, 1, ISIK], ...her([12, 59, 142, 189], x => [["r", x, 80, 10, 1, ISIK]])],
    isiyan: true, projektor: [[105, 69, 62, "#ffd58b"]],
  },
  yali: {
    w: 178, h: 118, ox: 0, oy: 0,
    ciz: [
      ...yiv(9, 28, 160, 84, "#a7534b"), ["cati", 3, 9, 172, 22, "#8d4137", 36, "kiremit"],
      ...her([13, 117], x => [
        ...pencereler(x, x + 48, 3, [38, 78], 12, 23, AK),
        ...her([x + 2, x + 20, x + 38], u => [["r", u, 58, 5, 1, AK], ["r", u + 3, 39, 2, 21, AK]]),
        ["korkuluk", x, 60, 48, AK], ["blok", x - 4, 68, 54, 5, "#ffeddd"],
      ]),
      ...yiv(60, 25, 58, 47, "#c96e54"), ["alinlik", 55, 5, 68, 26, AK], ["alinlik", 61, 9, 56, 20, "#a14137"],
      ["e", 89, 22, 5, 4, AK], ["e", 89, 22, 3, 3, CAM], ...pencereler(64, 114, 3, [35], 14, 27, AK),
      ["korkuluk", 61, 59, 55, AK], ["blok", 56, 67, 66, 5, AK], ...oya(59, 72, 10, AK),
      ...her([63, 111], x => [["sutun", x, 73, 38, AK]]), ...kapi(89, 79, 33, "#6a392f"),
      ["blok", 6, 110, 166, 5, GRI], ["korkuluk", 9, 102, 64, DEMIR], ["korkuluk", 105, 102, 64, DEMIR],
    ],
    gece: [["r", 67, 72, 43, 1, ISIK], ["e", 89, 22, 2, 2, ISIK]], isiyan: true,
    projektor: [[88, 86, 42, "#ffaf88"]],
  },
  mulk: {
    w: 152, h: 100, ox: 0, oy: 0,
    ciz: [
      ["blok", 6, 30, 140, 65, "#365d4a"], ["cati", 3, 9, 146, 25, "#508978", 43, "arduvaz"],
      ...her(dizi(0, 6, 1), i => [["l", 50 + i * 10, 10, 8 + i * 26, 34, "#9ec49f"]]),
      ["blok", 4, 32, 144, 16, "#26573f"], ["levha", 76, 34, "LALE FİDANLIĞI", "#26573f", AK],
      ["levha", 76, 15, "DEVREN", "#bc3143", AK], ...kapi(76, 53, 43, "#935336"),
      ...her([9, 92], x => [
        ["blok", x, 50, 51, 40, CAM], ...her([x + 5, x + 21, x + 37], u => [
          ["blok", u, 70, 10, 10, "#b86542"], ["r", u - 1, 69, 12, 2, "#db9a66"],
          ["e", u + 5, 63, 5, 8, u % 2 ? "#57ac6c" : "#7fb555"],
        ]),
        ["r", x, 80, 51, 3, KAHVE], ["r", x + 1, 51, 49, 2, ISIK],
      ]),
      ...tarh(9, 86, 8, "#f84662"), ...tarh(103, 86, 8, "#f3bb2d"),
      ...her([7, 99], x => [["blok", x, 93, 46, 5, "#9f5939"]]),
    ],
    gece: [["r", 10, 51, 49, 2, ISIK], ["r", 93, 51, 49, 2, ISIK]], isiyan: true,
    parlak: [[51, 15, 50, 11], [31, 34, 90, 11]],
  },
  koy: {
    w: 172, h: 104, ox: 0, oy: 0,
    ciz: [
      ...yiv(8, 27, 156, 72, "#6ba6ac"), ["cati", 4, 9, 164, 19, "#af5236", 20, "kiremit"],
      ...pencereler(17, 155, 7, [33], 13, 19, AK), ["korkuluk", 9, 47, 154, DEMIR],
      ["blok", 4, 55, 164, 8, "#254c62"], ["levha", 86, 51, "KOYDA BALIK", "#1a4c6b", AK],
      ...kapi(86, 66, 34, "#37638b"), ...her([13, 110], x => [
        ["blok", x, 66, 49, 25, "#25455d"], ["r", x + 2, 83, 45, 9, "#a0cdd1"],
        ...her([x + 6, x + 19, x + 32], u => [["e", u, 87, 5, 2, AK], ["p", u - 3, 86, DEMIR], ["r", u + 4, 85, 3, 4, "#5e83a0"]]),
        ["blok", x - 2, 91, 53, 9, "#635345"],
      ]), ...halka(51, 73, "#25455d"), ...halka(121, 73, "#25455d"),
    ],
    gece: [["r", 15, 67, 45, 1, SU], ["r", 112, 67, 45, 1, SU]], isiyan: true,
    parlak: [[49, 51, 74, 11]], projektor: [[85, 73, 34, "#ffdc9a"]],
  },
  ahsap: {
    w: 154, h: 137, ox: 0, oy: 0,
    ciz: [
      ...her([6, 79], x => {
        const y = x === 6 ? 24 : 5, renk = x === 6 ? "#86aea3" : "#c78977";
        return [
          ...yiv(x + 3, y + 18, 62, 111 - y, renk), ["cati", x - 3, y, 74, 19, "#a8503c", 14, "kiremit"],
          ...yiv(x, y + 20, 68, 44, ton(renk, 1.18)), ...pencereler(x + 5, x + 63, 4, [y + 26], 10, 23, AK),
          ["korkuluk", x, y + 52, 67, AK], ["blok", x - 1, y + 61, 70, 4, AK],
          ...oya(x + 1, y + 65, 11, AK), ...pencereler(x + 9, x + 59, 2, [99], 11, 23, AK),
          ...kapi(x + 34, 95, 34, "#654231"), ...basamak(x + 21, 128, 26, 2),
        ];
      }),
      ...pencereler(87, 138, 4, [78], 10, 14, AK),
    ],
    projektor: [[76, 104, 52, "#ffbd74"]],
  },
  iskele: {
    w: 140, h: 77, ox: 0, oy: -51,
    ciz: [
      ["blok", 3, 51, 134, 16, "#79665b"], ["r", 4, 52, 132, 7, TAS],
      ...yiv(7, 18, 126, 35, "#f5ece3"), ["cati", 3, 3, 134, 17, "#bf6243", 21, "kiremit"],
      ["r", 4, 19, 132, 2, AK], ["blok", 9, 28, 20, 24, DEMIR],
      ...her([10, 24], x => [["r", x, 28, 4, 24, AK], ["r", x + 2, 28, 1, 24, GRI]]),
      ...kapi(70, 25, 28, "#915137"), ...pencereler(87, 129, 3, [26], 10, 18, KAHVE),
      ...halka(42, 43, "#f0ded9"), ["levha", 32, 22, "EMİRGAN", "#fcf3df", "#5a4034"],
      ...her([8, 48, 91, 127], x => [
        ["blok", x, 50, 4, 8, DEMIR], ["r", x - 1, 50, 7, 3, DEMIR], ["e", x + 2, 63, 6, 7, DEMIR],
        ["e", x + 2, 63, 3, 3, "#715645"], ["r", x - 4, 72, 10, 1, "#67b3ba"],
      ]),
      ...basamak(58, 53, 24, 3), ["korkuluk", 95, 50, 26, DEMIR],
    ],
    gece: [["r", 58, 23, 23, 1, ISIK], ["r", 95, 71, 9, 1, ISIK], ["r", 110, 74, 7, 1, "#dd8a50"]],
    isiyan: true, parlak: [[7, 22, 50, 11]], projektor: [[71, 46, 29, "#ffd88e"]],
  },
  cinar: {
    w: 110, h: 102, ox: 0, oy: -102, sh: [53, 93, 49, 7],
    ciz: [
      ["e", 55, 91, 33, 7, "#865d42"], ["govde", 43, 39, 22, 54, "#917855"],
      ...her([0, 1, 2, 3, 4], i => [
        ["l", 26 + i, 33, 45 + i, 68, "#83674b"], ["l", 87 + i, 21, 58 + i, 75, "#6c5139"],
        ["l", 48 + i, 75, 34 + i, 95, "#937a52"], ["l", 54 + i, 70, 67 + i, 94, "#785435"],
      ]),
      ["e", 53, 74, 4, 10, "#533b2d"], ["e", 53, 73, 2, 7, DEMIR], ["r", 60, 65, 2, 14, "#c8b48c"],
      ...her([22, 44, 66, 88], x => [
        ["e", x, 40, 19, 16, "#254734"], ["e", x - 4, 33, 15, 15, "#486c36"],
        ["e", x + 5, 27, 12, 15, "#779b45"], ["e", x - 9, 24, 6, 4, "#8dad58"],
      ]),
      ["e", 56, 20, 26, 18, "#61893f"], ["e", 44, 17, 13, 9, "#9ebc50"],
      ...her([19, 88], x => [
        ["r", x - 1, 85, 3, 12, DEMIR], ["e", x, 84, 11, 4, "#ac7645"], ["e", x, 83, 5, 1, AK],
        ["r", x - 2, 79, 5, 4, "#af412b"], ["r", x - 3, 78, 7, 1, AK],
      ]),
    ],
    gece: [...her(dizi(15, 9, 10), x => [["e", x, 51 + x % 7, 1, 2, ISIK]])],
    isiyan: true, projektor: [[55, 78, 35, "#ffbb6c"]],
  },
  lale: {
    w: 105, h: 48, ox: 0, oy: -48,
    ciz: [
      ["e", 52, 27, 50, 19, "#4e7843"], ...tarh(27, 8, 9, "#ffe592"), ...tarh(15, 15, 13, "#f65771"),
      ...tarh(7, 22, 16, "#8b57b7"), ...tarh(13, 29, 14, "#ffc636"), ...tarh(25, 35, 10, "#f0384f"),
    ],
  },
  golet: {
    w: 112, h: 58, ox: 0, oy: -58,
    ciz: [
      ["e", 56, 36, 54, 20, "#928478"], ["e", 56, 35, 51, 18, "#67a698"], ["e", 56, 34, 47, 15, "#367b82"],
      ...her([16, 35, 68, 83], x => [["r", x, 38 - x % 8, 12, 1, SU], ["r", x + 4, 43, 6, 1, "#70d8dc"]]),
      ...her([15, 21, 90, 95], x => [
        ["l", x, 23, x - 3, 10, "#4c7846"], ["r", x, 9, 1, 17, "#6e883b"], ["r", x - 1, 4, 3, 7, KAHVE],
      ]),
      ["e", 58, 32, 13, 6, AK], ["e", 51, 30, 8, 4, "#d9d7ce"], ["r", 65, 16, 4, 16, AK],
      ["e", 69, 15, 5, 4, AK], ["p", 71, 14, DEMIR], ["r", 73, 15, 5, 2, "#df782f"],
      ["r", 48, 39, 19, 1, SU], ["e", 36, 43, 7, 3, "#81b75a"], ["e", 36, 39, 3, 2, "#ff9cc3"],
    ],
    gece: [["r", 47, 40, 13, 1, SU], ["r", 62, 37, 8, 1, SU]], isiyan: true,
  },
  kayik: {
    w: 81, h: 36, ox: 0, oy: -24,
    ciz: [
      ["e", 40, 18, 37, 11, "#633d39"], ["e", 40, 16, 37, 10, AK], ["e", 40, 14, 35, 9, "#1d5579"],
      ["e", 40, 13, 32, 7, "#ab6842"], ...her([21, 38, 55], x => [["blok", x, 6, 4, 14, "#e3bc8a"]]),
      ["l", 49, 2, 25, 26, TAS], ["l", 46, 3, 23, 26, TAS], ...halka(62, 14, "#985937"),
      ["r", 17, 29, 26, 1, SU], ["r", 28, 32, 9, 1, "#6bb6c6"], ["r", 53, 30, 10, 1, SU],
    ],
  },
  bayrak: bayrakDiregi(), dolmus: dolmus("#ffc21f"),
};
