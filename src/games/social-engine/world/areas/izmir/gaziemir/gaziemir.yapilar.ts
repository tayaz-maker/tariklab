// Gaziemir. Two quite different railway buildings stand between the high roofs of the fair and the airport.
import type { Komut, Resim } from "../../../plan.ts";
import { bayrak, dolmus, her, minare, pencereler } from "../../ortak.yapilar.ts";
import { ev } from "../evler.yapilar.ts";

const ink = "#1c2435", slate = "#546575", steel = "#b7bbbf", blue = "#23599b", teal = "#187774";
const sky = "#8ac8e3", mint = "#67f2fc", milk = "#fff8e7", cream = "#edcfac", gold = "#ffd074";
const wood = "#714733", red = "#bd323e", clay = "#aa5038", green = "#366344";
const stairs = (x: number, y: number, w: number): Komut[] =>
  her([0, 2, 4, 6, 8], (d) => [["r", x - d, y + d, w + d * 2, 2, "#9a7766"], ["r", x - d, y + d, w + d * 2, 1, cream]]);
const olive = (x: number, y: number): Komut[] => [
  ["govde", x - 3, y - 34, 7, 35, "#8c7358"], ["r", x - 3, y - 12, 7, 13, "#e6ded5"],
  ["l", x, y - 15, x - 10, y - 32, wood], ["l", x, y - 21, x + 12, y - 37, wood],
  ["e", x - 5, y - 39, 16, 16, "#365540"], ["e", x + 9, y - 34, 12, 13, "#476d4c"],
  ["e", x + 4, y - 48, 12, 14, "#668052"], ["e", x - 9, y - 44, 11, 10, "#71965c"],
  ["e", x - 4, y - 52, 6, 6, "#9bb167"], ["e", x + 7, y - 37, 6, 7, "#80a15f"],
  ...her([-14, -7, 0, 6, 12], (d) => [["e", x + d, y - 41 + d % 5, 1, 2, "#263d35"]]),
];
const glass = (x: number, y: number, w: number, h: number): Komut[] => [
  ["r", x, y, w, h, "#234564"], ["r", x + 2, y + 2, w - 4, h - 4, "#4c8195"],
  ["r", x + 3, y + 2, 2, h - 5, "#97d9e5"], ["r", x, y + Math.floor(h / 2), w, 1, slate],
];
const lamp = (x: number, y: number): Komut[] => [
  ["r", x, y - 43, 2, 44, ink], ["blok", x - 2, y - 4, 6, 6, slate], ["r", x - 2, y - 51, 6, 9, ink],
  ["r", x - 1, y - 50, 4, 6, cream], ["alinlik", x - 4, y - 55, 10, 4, ink],
];

export const YAPILAR: Record<string, Resim> = {
  evServis: ev("modern", 8, 4, 2, "VARDİYA", "tools"),
  evValiz: ev("han", 4, 2, 1, "TOKA", "cloth"),
  evDepo: ev("han", 3, 1, 2, "SERGİ", "plain"),
  evKarakol: ev("elli", 6, 3, 2, "POLİS", "plain"),
  evMuhtar: ev("yamac", 4, 2, 1, "MUHTAR", "plain"),
  evFirin: ev("sakiz", 5, 2, 2, "ÇATLAK", "bread"),
  evBerber: ev("elli", 4, 2, 0, "PUSULA", "hair"),
  evEczane: ev("elli", 4, 2, 1, "ROTA", "drug"),
  evSaglik: ev("modern", 7, 3, 0, "BAYIR", "plain"),
  evDugun: ev("levanten", 6, 3, 2, "AKASYA", "plain"),
  evTaksi: ev("elli", 5, 2, 0, "DÖRT", "plain"),
  // A long wing above the roadside bench and a narrow flight path across the glass at Seydiköy.
  seydikoyDurak: {
    w: 75, h: 45, ox: 0, oy: -45, sh: [37, 41, 35, 3],
    ciz: [
      ["r", 6, 11, 61, 27, blue], ["r", 8, 12, 57, 22, "#6496be"],
      ...her([24, 38, 52], (x) => [
        ["r", x, 12, 2, 23, "#315f89"], ["l", x + 2, 25, x + 12, 15, sky],
        ["l", x + 6, 25, x + 12, 19, "#9cdce4"],
      ]),
      ["l", 27, 27, 47, 22, milk], ["l", 48, 22, 60, 19, milk],
      ["l", 53, 17, 57, 20, milk], ["l", 57, 20, 54, 24, milk],
      ...her([5, 64], (x) => [["blok", x, 11, 4, 31, slate], ["r", x - 1, 39, 6, 3, ink]]),
      ["blok", 11, 15, 12, 19, milk], ["r", 13, 17, 8, 3, red],
      ...her([22, 25, 28, 31], (y) => [["r", 13, y, 8 - y % 4, 1, blue]]),
      ...her([29, 56], (x) => [["r", x, 33, 3, 9, ink], ["r", x - 1, 40, 5, 2, slate]]),
      ["blok", 26, 30, 35, 7, wood], ["r", 27, 31, 33, 2, "#e5984f"], ["r", 27, 34, 33, 1, cream],
      ["blok", 2, 6, 70, 7, blue], ["r", 5, 4, 56, 3, "#4087bd"], ["r", 7, 2, 33, 2, sky],
      ["r", 5, 12, 62, 1, mint], ["r", 37, 5, 31, 10, ink], ["harf", 39, 5, "07:20", gold],
      ...her([10, 16, 22, 28], (x) => [["l", x, 10, x + 3, 7, milk]]),
    ],
    gece: [["r", 6, 12, 30, 1, mint], ["r", 40, 15, 24, 1, mint]],
    parlak: [[37, 5, 31, 10], [11, 15, 12, 19], [6, 12, 30, 1]], projektor: [[41, 24, 29, "#79cfff"]],
  },
  // Ribbed A hall and the tall, open portico. The pennants turn with the approach road.
  fuar: {
    w: 240, h: 124, ox: 0, oy: 0,
    ciz: [
      ["blok", 24, 47, 203, 61, "#bdc1b8"], ["r", 116, 43, 67, 65, ink],
      ...her([125, 143, 161], (x) => glass(x, 66, 16, 41)),
      ["blok", 6, 38, 118, 71, teal],
      ...Array.from({ length: 29 }, (_, j): Komut => ["r", 8 + j * 4, 39, 1, 44, "#10565c"]),
      ["r", 7, 62, 115, 14, "#1e3d47"], ["r", 8, 64, 113, 5, "#537079"],
      ...her([15, 27, 39, 51, 63, 75, 87, 99, 111], (x) => [["r", x, 62, 1, 14, "#a2b1aa"]]),
      ["blok", 7, 83, 116, 26, "#928879"], ...pencereler(11, 117, 9, [89], 10, 17, steel),
      ["harf", 108, 48, "A", milk], ["levha", 55, 51, "FUAR İZMİR", teal, milk],
      ...her([132, 184, 194, 204], (x) => [["blok", x, 33, 5, 76, steel]]),
      ...her([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], (d) => [
        ["r", 114 + 10 * d, 21 - d, 10, 19, "#c1c7c2"], ["r", 114 + 10 * d, 21 - d, 1, 19, "#8a989d"],
        ["r", 114 + 10 * d, 39 - d, 10, 2, slate],
      ]),
      ...stairs(141, 108, 36),
      ...her([17, 45, 73, 101, 129], (x) => {
        const y = 43 - Math.floor(x / 4);
        return [
          ["r", x, y, 1, 116 - y, slate], ["blok", x - 3, 114, 7, 4, steel],
          ["r", x - 14, y + 2, 14, 12, milk], ["r", x - 15, y, 6, 12, "#e2e8ed"],
          ["l", x - 13, y + 5, x - 4, y + 9, x % 3 ? red : teal],
        ];
      }),
      ...bayrak(212, 111, 58),
    ],
    gece: [["r", 8, 75, 114, 1, mint], ["r", 7, 83, 115, 1, milk], ...her([132, 184, 194, 204], (x) => [["r", x, 46, 1, 58, mint]])],
    parlak: [[19, 45, 73, 13], [8, 75, 114, 1], [132, 46, 2, 58], [184, 46, 21, 58]],
    projektor: [[58, 69, 37, mint], [156, 93, 26, gold], [190, 39, 28, "#87cafa"]],
  },
  bolge: {
    w: 200, h: 96, ox: 0, oy: 0,
    ciz: [
      ["r", 7, 73, 186, 19, slate], ...her([15, 50, 92, 125, 161], (x) => [["r", x, 85, 18, 2, milk]]),
      ["blok", 89, 41, 99, 38, "#d8c9ac"], ["r", 90, 52, 96, 7, ink],
      ...her([93, 105, 117, 129, 141, 153, 165, 177], (x) => [["r", x, 52, 1, 7, steel]]),
      ...her([28, 139], (x) => [
        ["blok", x, 28, 30, 55, "#e6ddc5"], ["r", x + 21, 32, 8, 50, "#bca991"],
        ["r", x, 63, 29, 8, ink], ["r", x + 4, 64, 7, 6, "#496e7e"], ["r", x + 16, 64, 7, 6, "#496e7e"],
      ]),
      ["blok", 5, 9, 190, 29, "#993442"], ["r", 7, 14, 184, 6, ink],
      ...her([9, 33, 57, 81, 105, 129, 153, 177], (x) => [["r", x, 21, 1, 16, "#742536"]]),
      ["harf", 43, 24, "EGE SERBEST BÖLGESİ", milk], ["r", 8, 38, 184, 3, "#682533"],
      ...her([15, 65, 105, 130, 174], (x) => [["r", x, 40, 6, 2, milk]]),
      ["blok", 74, 61, 27, 21, steel], ["cam", 77, 64, 19, 9, slate], ["r", 74, 78, 27, 2, red],
      ["r", 99, 69, 40, 3, milk], ...her([100, 111, 122, 133], (x) => [["r", x, 69, 6, 3, red]]),
      ...her([30, 58, 103, 133, 173], (x) => [["r", x, 79, 4, 9, "#f17135"], ["r", x, 82, 4, 2, milk], ["r", x - 2, 88, 8, 2, ink]]),
    ],
    gece: her([15, 65, 105, 130, 174], (x) => [["r", x, 40, 6, 2, gold]]),
    parlak: [[43, 24, 115, 8], [15, 40, 165, 2]], projektor: [[66, 46, 24, gold], [130, 46, 24, gold]],
  },
  cami: {
    w: 180, h: 144, ox: 0, oy: 0,
    ciz: [
      ...her([19, 161], (x) => minare(x, 109, 106, 2, "#e8dfce", "#397269")),
      ["kubbe", 90, 64, 41, 29, "#889dad"], ["r", 90, 27, 1, 9, gold], ["e", 90, 32, 2, 2, gold],
      ["govde", 49, 64, 82, 16, "#ebdbbc"], ...pencereler(57, 124, 8, [67], 4, 8, milk, "kemer"),
      ["blok", 23, 75, 134, 56, "#e3dfd5"], ["r", 21, 74, 138, 3, "#964f40"],
      ...her([29, 55, 81, 107, 133], (x) => [
        ["kemer", x, 80, 18, 22, steel],
        ...her([-1, 1], (s) => [["l", x + 9, 89, x + 9 + s * 6, 83, milk]]),
      ]),
      ...her([25, 119], (x) => [
        ["blok", x, 107, 36, 25, "#eee2d2"], ["kubbe", x + 18, 107, 18, 10, "#3b8786"], ["cam", x + 6, 112, 22, 13, slate],
      ]),
      ["r", 71, 103, 38, 28, ink], ["blok", 67, 99, 46, 6, cream], ["blok", 77, 109, 26, 21, wood], ["r", 89, 110, 2, 20, ink],
      ...stairs(75, 130, 30), ...bayrak(115, 116, 57),
      ...her([-1, 1], (s) => [["l", 90 + s * 16, 122, 90 + s * 27, 131, ink], ["r", 90 + s * 27, 131, 1, 9, ink]]),
    ],
    gece: [...her([10, 152], (x) => her([58, 77], (y) => [["r", x, y, 18, 2, gold]])), ["r", 71, 105, 38, 1, milk]],
    parlak: [[10, 58, 18, 2], [152, 58, 18, 2], [71, 105, 38, 1]], projektor: [[19, 67, 21, gold], [161, 67, 21, gold], [90, 97, 28, "#ffdc8e"]],
  },
  carsi: {
    w: 160, h: 90, ox: 0, oy: 0,
    ciz: [
      ...her([0, 1, 2], (i) => {
        const x = 6 + 49 * i, y = i === 1 ? 5 : 27;
        return [
          ["blok", x, y + 13, 48, 64 - y, i === 1 ? "#d1ab87" : "#eed2a3"],
          ["cati", x - 2, y, 52, 15, clay, 11, "kiremit"],
          ...pencereler(x + 6, x + 42, 3, [y + 19], 9, 12, milk),
          ["blok", x + 3, 61, 42, 20, wood], ["cam", x + 5, 63, 21, 16, cream],
          ["r", x + 30, 63, 12, 18, teal], ["r", x + 33, 65, 6, 10, sky],
          ...her([0, 1, 2, 3], (d) => [
            ["r", x + 12 * d, 55, 6, 8, [red, green, blue][i]], ["r", x + 12 * d + 6, 55, 6, 8, milk],
          ]),
        ];
      }),
      ["korkuluk", 58, 35, 42, wood], ["levha", 79, 49, "SEYDİKÖY", green, milk],
      ...her([11, 56, 111], (x) => [
        ["blok", x, 77, 17, 9, "#bd7741"], ...her([3, 7, 12], (d) => [["e", x + d, 77, 3, 3, x === 56 ? gold : red]]),
      ]),
    ],
    gece: her([9, 58, 107], (x) => [["r", x, 63, 42, 1, gold]]),
    parlak: [[9, 63, 140, 1], [51, 44, 56, 11]], projektor: [[27, 64, 19, gold], [77, 64, 19, gold], [131, 64, 19, gold]],
  },
  // Seydiköy's old station has become the memory house. The doorway is in the low wall beside the stone gable.
  eski: {
    w: 180, h: 105, ox: 0, oy: 0,
    ciz: [
      ...olive(26, 85), ["blok", 9, 54, 74, 42, "#d9d8d2"], ["r", 10, 57, 68, 2, milk],
      ["levha", 53, 56, "ANI EVİ", "#d9d8d2", ink], ["e", 54, 76, 12, 6, cream], ["r", 42, 76, 24, 20, cream],
      ["r", 53, 71, 2, 24, wood], ["p", 50, 84, wood], ["p", 56, 84, wood],
      ["tas", 81, 28, 85, 69, "#a3866d"], ["alinlik", 77, 6, 93, 24, "#b49677"],
      ...her([-1, 1], (s) => her([0, 1, 2], (j) => [["l", 123, 5 + j, 123 + s * 48, 27 + j, j === 2 ? milk : wood]])),
      ["e", 123, 19, 4, 4, ink], ["r", 123, 15, 1, 8, slate],
      ...her([84, 157], (x) => her([32, 44, 56, 68], (d) => [["r", x, d, 8, 6, "#daba91"]])),
      ...her([95, 132], (x) => [
        ["blok", x - 3, 34, 26, 43, "#d7b58c"], ["r", x, 37, 20, 38, wood],
        ...her([1, 10], (d) => [
          ["blok", x + d, 37, 9, 38, x === 95 ? "#594640" : steel],
          ...her([49, 61], (v) => [["r", x + d, v, 9, 1, milk]]),
        ]),
      ]),
      ["blok", 109, 34, 11, 43, "#c3c4bb"], ["r", 82, 80, 85, 3, "#d6bb96"],
      ...lamp(170, 98),
    ],
    gece: [["e", 171, 51, 2, 3, gold], ["r", 42, 75, 24, 1, gold]],
    parlak: [[26, 59, 55, 11], [169, 48, 4, 6]], projektor: [[171, 51, 26, gold], [55, 78, 25, gold], [120, 36, 26, "#ffe5c0"]],
  },
  tren: {
    w: 160, h: 87, ox: 0, oy: 0,
    ciz: [
      ["tas", 6, 26, 148, 41, "#94816e"], ["blok", 39, 6, 7, 16, clay], ["blok", 99, 7, 8, 11, clay],
      ["cati", 4, 11, 151, 21, "#a34432", 31, "kiremit"], ["r", 4, 32, 151, 2, milk],
      ...pencereler(12, 61, 4, [39], 8, 20, cream), ...pencereler(100, 147, 4, [39], 8, 20, cream),
      ["r", 64, 34, 31, 33, ink], ["blok", 71, 42, 17, 25, wood], ["r", 78, 43, 2, 24, ink],
      ...her([8, 28, 49, 68, 90, 110, 130, 150], (x) => [
        ["r", x, 34, 2, 35, steel], ["blok", x - 2, 65, 6, 5, milk],
        ["l", x - 4, 34, x, 39, ink], ["l", x + 5, 34, x + 1, 39, ink],
      ]),
      ["levha", 79, 36, "GAZİEMİR", blue, milk],
      ["blok", 4, 70, 152, 7, "#b9aca2"], ["r", 5, 72, 150, 2, gold], ["r", 3, 78, 154, 3, ink],
      ["r", 3, 83, 154, 1, steel],
      ...her([27, 115], (x) => [["r", x, 58, 18, 5, wood], ["r", x + 3, 63, 2, 6, ink], ["r", x + 14, 63, 2, 6, ink]]),
    ],
    gece: [["r", 8, 33, 143, 1, gold], ["r", 72, 42, 16, 1, gold]],
    parlak: [[50, 30, 58, 12], [8, 33, 143, 1]], projektor: [[25, 38, 17, gold], [79, 44, 25, gold], [132, 38, 17, gold]],
  },
  // Curved terminal roof and the control room peering over the glass.
  hava: {
    w: 260, h: 132, ox: 0, oy: 0,
    ciz: [
      ["govde", 137, 29, 18, 47, "#adb7ba"], ["govde", 128, 23, 36, 14, steel],
      ["govde", 124, 16, 44, 13, "#253d51"], ["kubbe", 146, 16, 23, 8, slate],
      ["r", 146, 2, 1, 7, ink], ["p", 146, 2, red], ...her([129, 136, 143, 150, 157, 163], (x) => [["l", x, 18, x + 1, 26, sky]]),
      ...her([69, 184], (x) => [
        ["kubbe", x, 71, 59, 31, slate], ["kubbe", x, 72, 55, 27, "#3d737c"],
        ...her([-3, -2, -1, 0, 1, 2, 3], (d) => [["r", x + d * 13, 48 + Math.abs(d) * 2, 2, 24 - Math.abs(d) * 2, steel]]),
        ["r", x - 49, 61, 98, 1, steel],
      ]),
      ["blok", 8, 69, 243, 44, "#607585"],
      ...Array.from({ length: 17 }, (_, i) => glass(10 + i * 14, 71, 13, 34)).flat(),
      ["r", 8, 68, 243, 3, ink], ["r", 8, 87, 243, 2, steel],
      ["blok", 47, 88, 166, 13, "#cad2ce"], ["harf", 54, 91, "ADNAN MENDERES HAVALİMANI", ink],
      ["r", 111, 101, 38, 14, ink], ["r", 129, 101, 2, 14, milk], ...stairs(106, 115, 48),
      ...her([17, 222], (x) => [
        ["blok", x - 6, 90, 31, 13, steel], ["r", x, 103, 4, 14, slate], ["r", x + 13, 103, 4, 14, slate],
        ...her([1, 6, 11, 16], (d) => [["r", x + d, 91, 2, 11, slate]]),
      ]),
      ...her([40, 217], (x) => [["r", x, 42, 2, 80, steel], ["r", x - 7, 41, 16, 3, ink], ["r", x - 5, 44, 12, 1, milk]]),
      ...her([0, 1, 2, 3, 4, 5], (i) => [["r", 14 + i * 42, 125, 21, 2, gold]]),
    ],
    gece: [["r", 127, 20, 38, 2, "#ffaf58"], ["r", 9, 87, 241, 1, mint], ["r", 48, 100, 163, 1, milk], ["r", 145, 2, 3, 2, red]],
    parlak: [[127, 20, 38, 2], [48, 89, 163, 12], [9, 87, 241, 1]],
    projektor: [[146, 21, 21, gold], [40, 44, 25, milk], [217, 44, 25, milk], [130, 97, 28, mint]],
  },
  haci: {
    w: 140, h: 130, ox: 0, oy: 0,
    ciz: [
      ...minare(104, 97, 94, 1, "#e6decc", "#d5c0a3"),
      ["kubbe", 61, 54, 26, 13, "#c8b7a9"], ["govde", 35, 54, 52, 11, "#e4dabc"],
      ["cati", 9, 61, 115, 9, clay, 20, "kiremit"], ["blok", 12, 69, 110, 49, "#c8d0be"],
      ...pencereler(20, 113, 7, [73, 88], 8, 12, "#a85f57", "kemer"),
      ["r", 14, 103, 105, 13, teal], ["r", 13, 101, 108, 3, "#a8574a"],
      ["r", 52, 104, 26, 12, ink], ["r", 64, 104, 2, 12, steel], ...stairs(52, 116, 26),
      ...her([26, 110], (x) => [["r", x - 2, 87, 5, 35, wood], ["e", x, 75, 12, 29, "#204537"], ["e", x - 4, 67, 6, 23, green]]),
    ],
    gece: [["r", 95, 58, 18, 1, gold], ["r", 52, 104, 26, 1, mint]],
    parlak: [[95, 58, 18, 1], [52, 104, 26, 1]], projektor: [[65, 102, 24, mint], [104, 58, 24, gold]],
  },
  pazar: {
    w: 116, h: 53, ox: 0, oy: -50, sh: [58, 49, 51, 2],
    ciz: [
      ...her([8, 103], (x) => [["r", x, 12, 4, 37, wood]]),
      ["blok", 4, 5, 108, 13, milk], ["r", 5, 15, 106, 3, cream],
      ...her([6, 24, 42, 60, 78, 96], (x) => [["blok", x, 5, 9, 14, teal], ["e", x + 4, 18, 4, 3, blue]]),
      ["blok", 6, 38, 104, 10, wood],
      ...her([0, 1, 2, 3, 4], (i) => {
        const x = 9 + 20 * i;
        return [
          ["blok", x, 28, 19, 14, "#cfa36e"], ["r", x + 1, 29, 17, 9, "#756046"],
          ...her([4, 9, 14], (d) => her([28, 32, 36], (y) => [
            ["e", x + d, y, 3, 3, [green, gold, red, "#ee8941", "#c54e93"][i]], ["p", x + d - 1, y - 1, cream],
          ])),
          ["r", x + 5, 38, 9, 7, milk], ["r", x + 7, 40, 5, 1, ink],
        ];
      }),
    ],
    gece: [["r", 9, 17, 97, 1, gold]], parlak: [[9, 17, 97, 1]],
    projektor: [[24, 22, 17, gold], [58, 22, 17, gold], [91, 22, 17, gold]],
  },
  spor: {
    w: 104, h: 61, ox: 0, oy: -58, sh: [52, 57, 49, 2],
    ciz: [
      ["e", 52, 46, 50, 12, "#bc6753"], ["e", 51, 45, 43, 9, "#487457"],
      ...her([10, 33, 56], (x) => [
        ["r", x, 14, 4, 34, red], ["r", x + 1, 15, 1, 30, gold],
        ["blok", x - 2, 45, 8, 4, steel], ["r", x, 12, 4, 3, blue],
      ]),
      ["r", 13, 15, 45, 3, steel], ...her([22, 46], (x) => [["r", x, 17, 1, 9, ink], ["e", x, 30, 4, 5, gold], ["e", x, 30, 2, 3, "#907665"]]),
      ["govde", 76, 8, 5, 42, blue], ["r", 70, 9, 18, 3, red], ["r", 70, 11, 3, 14, red], ["r", 85, 11, 3, 14, red],
      ["e", 78, 38, 15, 12, steel], ["e", 78, 38, 12, 9, ink], ["e", 78, 38, 3, 3, gold],
      ...her([-1, 1], (s) => [["l", 78, 38, 78 + 10 * s, 38 - s * 5, milk], ["r", 74 + 10 * s, 38 - s * 5, 8, 2, red]]),
    ],
    gece: [["r", 13, 15, 45, 1, mint]], parlak: [[13, 15, 45, 1]], projektor: [[33, 22, 25, "#94deff"]],
  },
  // Wheels down, just above the approach lights. No livery or flight number.
  ucak: {
    w: 165, h: 102, ox: 0, oy: -99,
    ciz: [
      ["r", 3, 92, 159, 6, "#666670"],
      ...her([6, 31, 56, 81, 106, 131, 156], (x) => [
        ["r", x, 68, 2, 30, slate], ["l", x, 68, x + 4, 63, slate], ["r", x + 2, 62, 4, 2, red],
      ]),
      ...her([67, 76, 85, 94], (y) => [["r", 5, y, 154, 1, steel]]),
      ...Array.from({ length: 15 }, (_, i): Komut[] => [
        ["l", 7 + i * 10, 68, 17 + i * 10, 93, "#707e84"], ["l", 17 + i * 10, 68, 7 + i * 10, 93, "#707e84"],
      ]).flat(),
      ...her([0, 1, 2, 3, 4, 5, 6], (j) => [
        ["r", 81 - 4 * j, 13 + 3 * j, 11 + j * 2, 3, steel],
        ["r", 20 + 2 * j, 5 + 4 * j, 8 + 2 * j, 4, teal],
      ]),
      ...her([0, 1, 2, 3, 4, 5, 6, 7], (i) => [
        ["r", 13 + 16 * i, 34 - i, 18, 15, milk], ["r", 13 + 16 * i, 46 - i, 18, 4, "#a0bdcf"],
      ]),
      ["e", 138, 35, 16, 8, milk], ["e", 149, 36, 9, 5, milk], ["r", 135, 40, 18, 2, steel],
      ["r", 137, 30, 8, 4, blue], ["l", 145, 30, 149, 33, ink], ["r", 144, 33, 6, 1, ink],
      ["l", 15, 42, 137, 35, teal], ["r", 14, 34, 10, 4, steel],
      ...Array.from({ length: 15 }, (_, i): Komut => ["r", 39 + i * 6, 35 - Math.floor(i / 3), 3, 3, "#315476"]),
      ...her([0, 1, 2, 3, 4, 5, 6], (j) => [["r", 78 - 6 * j, 41 + j * 2, 28 - j * 3, 2, j > 4 ? slate : steel]]),
      ["r", 38, 52, 8, 3, red], ["blok", 82, 46, 22, 10, teal], ["e", 104, 51, 4, 5, ink], ["p", 105, 51, sky],
      ...her([74, 126], (x) => [
        ["r", x, 45, 2, 11, slate], ["e", x - 2, 57, 3, 3, ink], ["e", x + 3, 57, 3, 3, ink],
      ]),
    ],
    gece: [["r", 148, 37, 6, 1, milk], ["r", 38, 52, 8, 2, red], ["r", 20, 5, 5, 2, "#ff5757"]],
    parlak: [[148, 37, 6, 1], [38, 52, 8, 2], [20, 5, 5, 2], [7, 62, 155, 2]],
    projektor: [[150, 37, 18, gold], [39, 54, 10, "#fa6178"]],
  },
  // An airliner that is not going anywhere: chocks under its wheels, stairs at its door, a string of bulbs from nose to tail (gaziemir.mulk.ts).
  emekli: {
    w: 164, h: 72, ox: 0, oy: -69, sh: [80, 68, 66, 4],
    ciz: [
      // the fin, the tailplane
      ...her([0, 1, 2, 3, 4, 5, 6, 7], (j) => [["r", 141 - 2 * j, 8 + 3 * j, 13 + j, 3, j < 3 ? "#ff5fa8" : teal]]),
      ["r", 146, 12, 4, 8, milk], ["r", 128, 31, 33, 3, steel], ["r", 128, 33, 33, 1, slate],
      // the body, tapering to the tail
      ["e", 20, 40, 17, 10, milk], ["r", 20, 30, 108, 20, milk],
      ...her([0, 1, 2, 3, 4, 5], (j) => [["r", 128 + 5 * j, 30, 5, 17 - 2 * j, milk], ["r", 128 + 5 * j, 44 - 2 * j, 5, 3, "#a0bdcf"]]),
      ["r", 13, 46, 115, 4, "#a0bdcf"], ["r", 20, 31, 106, 1, "#ffffff"], ["r", 5, 41, 137, 2, teal], ["r", 5, 43, 130, 1, "#ff5fa8"],
      // the windscreen, forty seats' worth of windows
      ["r", 6, 35, 8, 4, ink], ["r", 7, 35, 3, 2, sky], ["r", 10, 34, 4, 1, steel],
      ...Array.from({ length: 13 }, (_, i): Komut[] => [["r", 48 + i * 6, 35, 4, 5, slate], ["r", 49 + i * 6, 36, 2, 3, "#315476"]]).flat(),
      // the door and its stairs
      ["r", 32, 32, 10, 18, ink], ["r", 33, 33, 8, 17, "#8a4a2f"], ["r", 35, 35, 4, 5, gold], ["r", 26, 32, 5, 17, steel], ["r", 27, 34, 3, 4, "#315476"],
      ...her([0, 1, 2, 3, 4, 5], (j) => [["r", 32 - 3 * j, 50 + 3 * j, 13, 2, "#d5d8d3"], ["r", 32 - 3 * j, 52 + 3 * j, 13, 1, slate]]),
      ["l", 30, 44, 14, 61, red], ["l", 45, 44, 30, 61, red], ["r", 14, 61, 1, 6, slate], ["r", 30, 61, 1, 6, slate],
      // the wing and its engine, the wheels and what keeps them there
      ...her([0, 1, 2, 3, 4, 5, 6], (j) => [["r", 84 - 5 * j, 46 + j * 2, 30 - j * 2, 2, j > 4 ? slate : steel]]),
      ["r", 54, 59, 6, 2, red], ["blok", 88, 52, 20, 9, teal], ["e", 108, 56, 3, 4, ink], ["r", 90, 54, 9, 1, mint],
      ...her([52, 116], (x) => [["r", x, 50, 2, 13, slate], ["e", x - 2, 64, 3, 3, ink], ["e", x + 4, 64, 3, 3, ink], ["p", x - 2, 64, steel], ["p", x + 4, 64, steel], ["r", x + 8, 65, 4, 3, gold]]),
      // two tables outside, under the tail
      ["r", 140, 58, 14, 2, wood], ["r", 146, 60, 2, 8, wood], ["r", 146, 44, 1, 15, slate],
      ...her([0, 1, 2, 3], (j) => [["r", 146 - 3 * j, 42 + j, 1 + 6 * j, 1, j % 2 ? milk : "#ff5fa8"]]), ["r", 143, 55, 3, 3, "#fff2e0"], ["r", 149, 55, 3, 3, red],
      ["blok", 134, 62, 5, 6, "#c57a48"], ["blok", 156, 62, 5, 6, "#c57a48"],
      // bulbs, from the nose to the fin
      ["l", 14, 28, 50, 20, ink], ["l", 50, 20, 96, 21, ink], ["l", 96, 21, 143, 9, ink],
      ...[20, 32, 44, 56, 68, 80, 92, 104, 116, 128, 140].map((x, i): Komut => ["r", x, Math.floor(x < 50 ? 28 - (x - 14) * 0.22 : x < 96 ? 20 : 21 - (x - 96) * 0.25), 3, 3, ["#ffe08a", "#ff9ad5", "#9ae8ff"][i % 3]]),
    ],
    gece: [
      ...Array.from({ length: 13 }, (_, i): Komut => ["r", 49 + i * 6, 36, 2, 3, i % 4 === 2 ? "#ff9ad5" : gold]), ["r", 33, 33, 8, 17, gold], ["r", 7, 35, 6, 3, mint],
      ["r", 146, 9, 3, 2, "#ff5757"],
    ],
    parlak: [[48, 35, 78, 5], [33, 33, 8, 17], [6, 35, 8, 4], [144, 8, 6, 3], [14, 9, 130, 20]],
    projektor: [[37, 44, 22, gold], [86, 38, 34, "#ffb76a"], [147, 10, 10, "#fa6178"], [60, 24, 24, "#ff9ad5"], [116, 20, 22, "#9ae8ff"]],
  },
  davul: {
    w: 65, h: 46, ox: 0, oy: -43, sh: [32, 42, 27, 2],
    ciz: [
      ["e", 42, 24, 15, 16, clay], ["r", 21, 8, 22, 32, red],
      ...her([0, 1, 2], (j) => [["l", 23 + j * 7, 9, 29 + j * 7, 39, cream], ["l", 29 + j * 7, 9, 23 + j * 7, 39, cream]]),
      ["e", 22, 24, 16, 17, wood], ["e", 22, 24, 14, 15, cream], ["e", 22, 24, 11, 12, "#f2dbb7"], ["e", 22, 24, 3, 3, "#af8553"],
      ["l", 39, 9, 59, 36, wood], ["l", 40, 9, 60, 36, wood], ["blok", 37, 5, 7, 7, "#b17b46"],
      ["l", 56, 5, 38, 38, gold], ["l", 56, 6, 40, 38, wood],
    ],
    gece: [["l", 38, 5, 43, 5, gold]], projektor: [[22, 24, 17, "#ffbd6d"]],
  },
  zeytin: {
    w: 50, h: 73, ox: 0, oy: -70, sh: [25, 69, 13, 2],
    ciz: olive(25, 68), gece: [["r", 23, 56, 1, 12, cream]], projektor: [[25, 30, 23, "#a4c665"]],
  },
  dolmus: dolmus("#338e9d"),
};
