// The landmarks of Kadıköy, drawn after the real ones: what makes each of them known at a glance is here, the rest is left out. None of them can be
// gone into. (The strokes are explained in world/plan.ts: Komut.)
import type { Komut, Resim } from "../../../plan.ts";
import { balikTezgahi, bayrakDiregi, dolmus, her, kavanozlar, kayalar, neonKapi, ortu } from "../../ortak.yapilar.ts";

const TAS = "#d2ba82", // the station's yellow sandstone
  KOYU = "#a88f5c",
  ARDUVAZ = "#59607f",
  KURSUN = "#93a6b8",
  SIVA = "#ebe4d2";

/** One of the station's two round towers, by its middle. */
const kule = (cx: number): Komut[] => [
  ["govde", cx - 21, 72, 42, 96, TAS],
  ["r", cx - 23, 70, 46, 3, "#eedcae"], ["r", cx - 23, 73, 46, 1, KOYU],
  ["korkuluk", cx - 22, 92, 44, "#e2cd9a"], ["korkuluk", cx - 22, 126, 44, "#e2cd9a"],
  ...her([cx - 15, cx - 3, cx + 9], (x): Komut[] => [["kemer", x, 78, 6, 12, "#eedcae"], ["kemer", x, 104, 6, 16, "#eedcae"], ["cam", x, 140, 6, 9, "#eedcae"]]),
  ["r", cx - 22, 154, 44, 2, "#eedcae"], ["kemer", cx - 5, 157, 10, 11, "#5a4a34"],
  ["kulah", cx, 24, 70, 23, ARDUVAZ, 0.62],
  ["r", cx - 5, 15, 10, 10, "#8a90a8"], ["r", cx - 3, 17, 2, 7, "#1d2038"], ["r", cx + 1, 17, 2, 7, "#1d2038"], ["r", cx - 6, 14, 12, 2, "#b4bacc"],
  ["kubbe", cx, 14, 5, 6, "#8a90a8"], ["l", cx, 2, cx, 8, "#d8c070"],
];

export const YAPILAR: Record<string, Resim> = {
  // Haydarpaşa Garı on its own quay across the harbour: slate roof, two towers, the clock in the middle, and since 2013 no train
  haydarpasa: {
    w: 272, h: 192, ox: 0, oy: -192,
    ciz: [
      ["tas", 44, 88, 184, 80, TAS],
      ["cati", 38, 50, 196, 38, ARDUVAZ, 20, "arduvaz"],
      ...her([66, 84, 178, 196], (x): Komut[] => [["alinlik", x - 3, 62, 13, 7, "#e2cd9a"], ["r", x - 1, 69, 9, 11, "#e2cd9a"], ["cam", x + 1, 70, 5, 8, "#e2cd9a"]]),
      ["r", 40, 86, 192, 3, "#eedcae"], ["r", 40, 89, 192, 1, KOYU],
      ...her([57, 68, 79, 90, 175, 186, 197, 208], (x): Komut[] => [["cam", x, 94, 5, 8, "#eedcae"], ["kemer", x, 109, 5, 11, "#eedcae"], ["cam", x, 128, 5, 8, "#eedcae"], ["kemer", x, 146, 6, 14, "#eedcae"]]),
      ["r", 44, 124, 184, 2, "#e2cd9a"], ["r", 44, 141, 184, 2, "#e2cd9a"],
      // the middle, with its gable and its clock
      ["tas", 100, 58, 72, 110, "#dac48e"], ["alinlik", 96, 30, 80, 24, "#dac48e"], ["r", 96, 54, 80, 4, "#eedcae"], ["r", 96, 58, 80, 1, KOYU],
      ["r", 98, 40, 5, 14, "#dac48e"], ["r", 169, 40, 5, 14, "#dac48e"], ["e", 100.5, 39, 3, 4, "#eedcae"], ["e", 171.5, 39, 3, 4, "#eedcae"],
      ["e", 136, 69, 10, 10, "#eedcae"], ["e", 136, 69, 8, 8, "#fffbe8"], ["l", 136, 69, 136, 63, "#1a1020"], ["l", 136, 69, 140, 71, "#1a1020"],
      ...her([107, 129, 151], (x): Komut[] => [["kemer", x, 86, 14, 32, "#eedcae"]]),
      ["sutun", 101, 84, 40, "#e8d6a4"], ["sutun", 166, 84, 40, "#e8d6a4"],
      ["levha", 136, 126, "HAYDARPAŞA", "#24386a", "#ffffff"],
      ...her([107, 129, 151], (x): Komut[] => [["kemer", x, 143, 14, 25, "#5a4a34"]]),
      ...kule(34), ...kule(238),
      // the steps, the quay, and the tyres the boats lean on
      ["r", 98, 164, 76, 2, "#efe6d2"], ["r", 95, 166, 82, 2, "#d8cdb8"], ["r", 92, 168, 88, 2, "#efe6d2"],
      ["r", 1, 170, 270, 4, "#cfc4c8"], ["tas", 1, 174, 270, 14, "#a89c90"], ["r", 1, 187, 270, 3, "#5f8f62"],
      ...her([10, 24, 60, 74, 190, 204, 244, 258], (x): Komut[] => [["e", x, 180, 4.5, 5, "#1a1624"], ["e", x, 180, 2, 2.4, "#6a6270"]]),
    ],
    gece: [["e", 136, 69, 8, 8, "#ffe9a0"], ["l", 136, 69, 136, 63, "#1a1020"], ["l", 136, 69, 140, 71, "#1a1020"]],
    parlak: [[127, 60, 18, 18], [101, 124, 70, 13]],
    projektor: [[34, 120, 46, "#ffc46a"], [238, 120, 46, "#ffc46a"], [136, 110, 64, "#ffc46a"], [34, 52, 26, "#ffb45a"], [238, 52, 26, "#ffb45a"]],
  },
  // The old landing: paired windows and two lead caps. Its apron meets the west side of the boarding pier.
  iskele: {
    w: 151, h: 101, ox: -126, oy: -35,
    ciz: [
      ["tas", 11, 32, 112, 45, "#d8d0be"], ["r", 11, 36, 111, 3, "#a3968c"],
      ["cati", 6, 18, 122, 15, "#994b3c", 20, "kiremit"], ["r", 5, 32, 124, 3, "#f6eee0"],
      ...her([21, 36, 61, 76, 101, 116], x => [
        ["kemer", x - 5, 38, 10, 15, "#fcf1d7"], ["r", x - 3, 44, 6, 1, "#b79e80"],
      ]),
      ...her([46, 90], x => [
        ["blok", x - 7, 21, 14, 52, "#eee4d3"], ["kubbe", x, 21, 9, 8, "#62708e"],
        ["r", x, 5, 1, 10, "#ce9850"], ["e", x, 11, 1, 2, "#ffde83"], ["r", x - 8, 23, 16, 2, "#96846f"],
        ["r", x - 4, 28, 8, 2, "#778b9b"], ["r", x - 4, 33, 8, 17, "#e1d2be"],
      ]),
      ["r", 8, 53, 118, 3, "#fff4da"], ["r", 8, 56, 118, 1, "#9c8b7e"],
      ...her([15, 33, 86, 104], x => [
        ["kemer", x, 58, 15, 20, "#f8efdd"], ["r", x + 7, 61, 1, 16, "#59424a"], ["r", x, 66, 15, 1, "#59424a"],
      ]),
      ["r", 53, 60, 30, 19, "#2c2439"], ...her([55, 72], x => [
        ["blok", x, 65, 9, 14, "#505e6c"], ["r", x + 1, 66, 7, 5, "#7fa9b0"], ["r", x + 1, 73, 7, 2, "#47c3b8"],
      ]),
      ["r", 5, 78, 143, 6, "#bdb7b2"], ["r", 5, 78, 143, 1, "#ece8de"],
      ["r", 52, 78, 96, 2, "#f2ba37"], ["tas", 4, 84, 125, 9, "#87818a"],
      ...her([10, 42, 95, 125], x => [
        ["r", x - 3, 74, 6, 6, "#423b46"], ["blok", x - 5, 72, 10, 3, "#6e696c"],
        ["e", x, 87, 5, 6, "#211e31"], ["e", x, 87, 2, 3, "#878591"],
      ]),
      ...her([126, 146], x => [["blok", x - 1, 63, 3, 13, "#496479"], ["r", x - 2, 61, 5, 3, "#fff0c2"]]),
      ["korkuluk", 127, 68, 18, "#50677c"], ["levha", 68, 51, "KADIKÖY", "#254969", "#fff6df"],
    ],
    gece: [
      ...her([22, 55, 74, 109], x => [["r", x - 6, 95, 12, 1, "#ffa15f"], ["r", x - 2, 98, 6, 1, "#f39462"]]),
      ...her([126, 146], x => [["r", x - 2, 61, 5, 3, "#fff2bc"]]), ["r", 56, 62, 24, 1, "#ffd87d"],
    ],
    isiyan: true, parlak: [[44, 51, 48, 11]], projektor: [[27, 57, 29, "#ffbe68"], [104, 57, 29, "#ffbe68"], [68, 72, 18, "#ffe1a0"]],
  },
  // Blue wall plate, glass escalator cheeks and yellow paving at the top of the M4 descent.
  rihtimInis: {
    w: 65, h: 45, ox: 0, oy: -45, sh: [32, 41, 30, 3],
    ciz: [
      ["blok", 5, 5, 55, 31, "#d7d6ce"], ["r", 11, 18, 43, 20, "#191b33"],
      ...her([0, 1, 2, 3, 4], i => [
        ["r", 17 - i, 23 + 3 * i, 30 + 2 * i, 2, ["#464658", "#5a5a6f", "#6f7083", "#9295a2", "#bebcc0"][i]!],
      ]),
      ...her([0, 1], i => {
        const x = i ? 61 : 3, d = i ? -1 : 1;
        return [
          ...her([0, 1, 2, 3, 4, 5], j => [["l", x + j * d, 34, x + (j + 6) * d, 15, j === 3 ? "#d4f5f9" : "#85bccc"]]),
          ["l", x, 34, x + d * 7, 12, "#262938"], ["l", x + d, 34, x + d * 8, 12, "#282e42"],
          ["e", x + d * 2, 34, 3, 4, "#333346"], ["r", x + d * 2, 33, 1, 2, "#70e6a2"],
          ["l", x + d * 8, 35, x + d * 14, 22, "#c8d8dd"],
        ];
      }),
      ["r", 9, 38, 47, 4, "#e9b32b"], ...her([12, 17, 22, 27, 32, 37, 42, 47, 52], x => [["p", x, 39, "#ffec8b"]]),
      ["levha", 32, 6, "KADIKÖY", "#294e91", "#ffffff"],
    ],
    gece: [["r", 13, 17, 39, 2, "#a7edff"], ["l", 11, 35, 17, 22, "#8cdef6"], ["l", 53, 35, 47, 22, "#8cdef6"]],
    isiyan: true, parlak: [[8, 6, 48, 10]], projektor: [[32, 22, 22, "#69cdff"]],
  },
  rihtim: {
    w: 51, h: 43, ox: 0, oy: -43, sh: [25, 39, 23, 3],
    ciz: [
      ["blok", 4, 13, 43, 24, "#254860"], ["r", 6, 15, 27, 18, "#66adbb"],
      ...her([7, 20], x => [["l", x, 24, x + 8, 16, "#a5e5ee"], ["r", x + 11, 15, 1, 17, "#384364"]]),
      ["blok", 33, 15, 12, 20, "#233148"], ...her([18, 22, 26, 30], y => [["r", 35, y, 5, 1, "#f5cc75"], ["r", 41, y, 2, 1, "#8adfe3"]]),
      ...her([4, 44], x => [["r", x, 13, 2, 27, "#263046"]]), ...her([9, 26], x => [["r", x, 34, 2, 5, ARDUVAZ]]),
      ["blok", 7, 31, 23, 4, "#e1a060"], ["blok", 1, 2, 49, 12, "#17b5b6"], ["levha", 25, 3, "RIHTIM", "#126b75", "#fffce1"],
    ],
    gece: [["r", 6, 14, 38, 1, "#bcffff"], ...her([18, 22, 26, 30], y => [["r", 35, y, 5, 1, "#ffd479"]])],
    isiyan: true, parlak: [[4, 3, 42, 10]], projektor: [[21, 17, 21, "#62e4e4"]],
  },
  // İskele Camii: cut stone, one dome, one minaret, facing the square
  iskelecamii: {
    w: 156, h: 158, ox: 6, oy: 0,
    ciz: [
      ["govde", 133, 48, 10, 108, "#ece2cc"], ["r", 129, 62, 18, 3, "#fff8e8"], ["r", 131, 65, 14, 2, "#c8bca0"], ["r", 129, 57, 18, 5, "#dccfb2"], ["r", 131, 59, 1, 3, "#8a7f6a"], ["r", 135, 59, 1, 3, "#8a7f6a"], ["r", 139, 59, 1, 3, "#8a7f6a"], ["r", 143, 59, 1, 3, "#8a7f6a"],
      ["govde", 134, 30, 8, 27, "#ece2cc"], ["kulah", 138, 6, 30, 6, KURSUN, 0.1], ["l", 138, 1, 138, 6, "#ffd23f"],
      ["tas", 16, 76, 112, 60, "#e6dabd"], ["r", 13, 73, 118, 4, "#f8f0dc"], ["r", 13, 77, 118, 1, "#b0a284"],
      ["r", 38, 62, 68, 12, "#e6dabd"], ["r", 36, 60, 72, 2, "#f8f0dc"], ...her([44, 57, 70, 83, 96], (x): Komut[] => [["kemer", x, 64, 5, 9, "#f8f0dc"]]),
      ["kubbe", 72, 60, 34, 32, KURSUN], ["r", 72, 23, 1, 6, "#ffd23f"], ["satir", 69, 16, ["xx...xx", "xx...xx", "xxx.xxx", ".xxxxx.", "..xxx..", "...x..."], { x: "#ffd23f" }],
      ["kubbe", 24, 73, 9, 9, KURSUN], ["kubbe", 120, 73, 9, 9, KURSUN],
      ...her([24, 110], (x): Komut[] => [["kemer", x, 86, 10, 20, "#f8f0dc"]]),
      // the porch
      ["r", 36, 104, 72, 3, "#f8f0dc"], ["cati", 34, 94, 76, 10, KURSUN, 5, "arduvaz"], ["r", 38, 107, 68, 29, "#5a5266"],
      ["kemer", 62, 110, 20, 26, "#c8a060"], ["r", 71, 120, 2, 16, "#7a5230"], ["sutun", 38, 107, 29, "#f2e8d2"], ["sutun", 55, 107, 29, "#f2e8d2"], ["sutun", 84, 107, 29, "#f2e8d2"], ["sutun", 101, 107, 29, "#f2e8d2"],
      ["levha", 72, 81, "İSKELE CAMİİ", "#1f6a52", "#ffe9a8"],
      ["r", 6, 136, 132, 3, "#efe6d2"], ["r", 2, 139, 140, 3, "#d8cdb8"], ["r", 1, 142, 145, 14, "#c6bcc4"], ["r", 1, 154, 145, 2, "#9a8fa0"],
      ["r", 8, 144, 18, 9, "#8a7f90"], ["r", 8, 144, 18, 2, "#e0d8dc"], ["r", 12, 148, 2, 3, "#d8b050"], ["r", 19, 148, 2, 3, "#d8b050"],
    ],
    gece: [["r", 129, 56, 18, 1, "#ffe9a0"], ["r", 131, 59, 2, 2, "#ffe9a0"], ["r", 143, 59, 2, 2, "#ffe9a0"]],
    parlak: [[34, 79, 76, 13], [129, 55, 18, 8]],
    projektor: [[72, 60, 48, "#ffd890"], [138, 60, 26, "#ffe0a0"], [72, 120, 44, "#ffc870"]],
  },
  // Osmanağa Camii on Söğütlüçeşme: a wall of brick and stone in stripes, the arched gate, the low lead roof behind and the plane tree
  osmanaga: {
    w: 116, h: 134, ox: 2, oy: 0,
    ciz: [
      ["govde", 82, 36, 11, 78, "#ddd2bc"], ["r", 78, 50, 19, 4, "#f2e8d2"], ["r", 80, 54, 15, 2, "#b4a88e"], ["r", 78, 45, 19, 5, "#cfc2a6"], ["govde", 83, 22, 9, 23, "#ddd2bc"], ["kulah", 87, 4, 22, 6, KURSUN, 0.1], ["l", 87, 0, 87, 4, "#ffd23f"],
      ["cati", 10, 56, 70, 24, KURSUN, 26, "arduvaz"], ["r", 8, 79, 74, 3, "#f2e8d2"], ["r", 12, 82, 66, 20, "#e8dcc4"], ...her([16, 26, 36, 58, 68], (x): Komut[] => [["cam", x, 84, 7, 12, "#8a5230"]]),
      ["almasik", 6, 100, 104, 32, "#e2d6bc", "#a4523c"], ["r", 4, 97, 108, 4, "#c8bca0"], ["r", 4, 96, 108, 1, "#6f9a5a"],
      ...her([13, 25, 81, 96], (x): Komut[] => [["cam", x, 109, 8, 13, "#f2e8d2"], ["r", x + 2, 109, 1, 13, "#2a2436"], ["r", x + 5, 109, 1, 13, "#2a2436"]]),
      ["tas", 40, 88, 34, 44, "#efe4cc"], ["r", 38, 86, 38, 3, "#fff8e8"], ["kemer", 48, 104, 18, 28, "#c8a878"], ["r", 48, 118, 18, 14, "#6a3f24"], ["r", 56, 118, 2, 14, "#3a2010"], ["r", 43, 92, 28, 7, "#24564a"], ["r", 46, 95, 22, 1, "#ffe9a8"],
    ],
    projektor: [[57, 108, 40, "#ffcf80"], [87, 48, 24, "#ffe0a0"]],
  },
  // the old market hall by the quay, a theatre since: pink walls, pointed corners, a row of arches
  halsahnesi: {
    w: 168, h: 116, ox: 0, oy: 0,
    ciz: [
      ["r", 40, 56, 88, 56, "#eec8c0"], ["cati", 38, 44, 92, 14, "#b9b0b8", 6, "arduvaz"], ["r", 38, 57, 92, 3, "#fff2ea"],
      ...her([6, 122], (x): Komut[] => [
        ["cati", x - 2, 22, 44, 12, "#c2603e", 5, "kiremit"], ["r", x, 34, 40, 78, "#f2d0c6"], ["r", x, 34, 2, 78, "#ffeae0"], ["r", x + 37, 34, 3, 78, "#c89c98"], ["r", x - 1, 33, 42, 3, "#fff2ea"],
        ["kulah", x + 2, 14, 32, 3, "#e8bcb4", 0.2], ["kulah", x + 38, 14, 32, 3, "#e8bcb4", 0.2], ["kulah", x + 20, 18, 34, 9, "#8fc4c0", 0], ["r", x + 11, 33, 18, 1, "#4a8a86"],
        ["kemer", x + 6, 42, 7, 14, "#fff2ea"], ["kemer", x + 17, 42, 7, 14, "#fff2ea"], ["kemer", x + 28, 42, 7, 14, "#fff2ea"], ["r", x, 62, 40, 2, "#fff2ea"], ["kemer", x + 5, 70, 13, 40, "#fff2ea"], ["kemer", x + 23, 70, 13, 40, "#fff2ea"],
      ]),
      ...her([52, 104], (x): Komut[] => [["kemer", x, 70, 13, 40, "#fff2ea"]]),
      ["r", 68, 52, 32, 60, "#f6dcd2"], ["alinlik", 64, 38, 40, 14, "#f6dcd2"], ["e", 84, 48, 4, 4, "#5fb0ac"], ["kemer", 74, 76, 20, 36, "#8a3f3a"], ["r", 83, 88, 2, 24, "#4a1f1f"],
      ["levha", 84, 60, "HAL SAHNESİ", "#7a1f2f", "#ffe9c8"], ["r", 1, 110, 166, 4, "#d8cdd0"],
    ],
    parlak: [[50, 58, 68, 13]],
    projektor: [[26, 74, 38, "#ffc890"], [142, 74, 38, "#ffc890"], [84, 92, 40, "#ffb070"]],
  },
  // Süreyya Operası: three tall arched windows, the reliefs between the pilasters, the iron canopy over three doors
  sureyya: {
    w: 196, h: 118, ox: 0, oy: 0,
    ciz: [
      ["r", 6, 36, 184, 78, "#e2dac6"], ["r", 4, 34, 188, 3, "#f6f0e2"], ["r", 6, 37, 184, 1, "#b4aa94"], ["r", 6, 22, 184, 12, "#a8a0a8"], ["r", 6, 22, 184, 2, "#c8c0c4"],
      ...her([14, 172], (x): Komut[] => [["kemer", x, 48, 11, 20, "#f6f0e2"], ["cam", x, 80, 4, 12, "#5a2a24"], ["cam", x + 8, 80, 4, 12, "#5a2a24"]]),
      ["r", 34, 18, 128, 96, SIVA], ["r", 34, 18, 2, 96, "#fffaf0"], ["r", 159, 18, 3, 96, "#c4bca8"],
      ["r", 34, 8, 128, 10, "#e2dac6"], ...her([34, 49, 64, 128, 143, 157], (x): Komut[] => [["r", x, 5, 5, 13, "#f6f0e2"], ["e", x + 2.5, 4, 2, 3, "#cfc6b2"]]),
      ["e", 98, 17, 24, 13, "#f6f0e2"], ["e", 98, 18, 19, 9, "#dcd2bc"], ["r", 72, 18, 52, 2, "#f6f0e2"], ["e", 72, 14, 6, 3, "#cfc6b2"], ["e", 124, 14, 6, 3, "#cfc6b2"],
      ["r", 30, 18, 136, 3, "#f6f0e2"], ["r", 30, 21, 136, 1, "#a89e88"],
      ...her([38, 58, 76, 96, 114, 134, 152], (x): Komut[] => (x === 58 || x === 96 || x === 134 ? [] : [["sutun", x, 24, 50, "#f2ecdc"]])),
      ...her([52, 90, 128], (x): Komut[] => [["kemer", x, 28, 16, 25, "#6a2f26"], ["cam", x, 60, 16, 10, "#6a2f26"]]),
      ...her([44, 83, 121, 146], (x): Komut[] => [["r", x, 30, 5, 5, "#cfc6b2"], ["r", x, 38, 5, 16, "#cfc6b2"], ["r", x + 1, 40, 2, 11, "#f6f0e2"], ["e", x + 2.5, 40, 1.5, 1.5, "#f6f0e2"], ["r", x, 60, 5, 8, "#cfc6b2"]]),
      ["r", 32, 75, 132, 3, "#f6f0e2"],
      ...her([52, 90, 128], (x): Komut[] => [["cam", x, 90, 16, 24, "#5a1f1a"], ["r", x + 1, 104, 6, 9, "#7a2f26"], ["r", x + 9, 104, 6, 9, "#7a2f26"]]),
      // the canopy, with the name standing on it
      ["r", 30, 82, 136, 4, "#26303a"], ["r", 30, 82, 136, 1, "#5a6a78"], ...her([34, 74, 114, 156], (x): Komut[] => [["l", x, 86, x + 5, 92, "#26303a"], ["r", x, 86, 1, 10, "#26303a"]]),
      ["levha", 98, 71, "SÜREYYA OPERASI", "#26303a", "#ffe9a8"],
      ["r", 38, 92, 9, 14, "#7a1f3f"], ["r", 40, 94, 5, 5, "#ffd98a"], ["r", 149, 92, 9, 14, "#1f3f7a"], ["r", 151, 94, 5, 5, "#ffd98a"], ["r", 6, 112, 184, 3, "#cfc4c8"],
    ],
    gece: [["r", 32, 86, 132, 1, "#ffe08a"]],
    parlak: [[50, 69, 96, 13], [32, 85, 132, 3], [52, 90, 16, 24], [90, 90, 16, 24], [128, 90, 16, 24]],
    projektor: [[60, 44, 36, "#ffdc9a"], [98, 44, 36, "#ffdc9a"], [136, 44, 36, "#ffdc9a"], [98, 104, 54, "#ffb45a"]],
  },
  // Aya Triada: grey stone, the wide dome on its ring of arches, half domes in front, a white iron gate and trees before it
  ayatriada: {
    w: 156, h: 140, ox: 0, oy: 0,
    ciz: [
      ["tas", 14, 58, 128, 66, "#cfc3a8"], ["cati", 10, 46, 136, 14, "#8e9cae", 12, "arduvaz"],
      ["r", 48, 38, 60, 12, "#dcd2ba"], ...her([51, 59, 67, 75, 83, 91, 99], (x): Komut[] => [["kemer", x, 39, 5, 10, "#f4ecda"]]), ["kubbe", 78, 38, 32, 28, KURSUN], ["r", 77, 2, 2, 10, "#c89a3a"], ["r", 74, 5, 8, 2, "#c89a3a"],
      ["tas", 36, 62, 84, 62, "#d8ccb0"], ["alinlik", 32, 44, 92, 20, "#d8ccb0"], ["r", 32, 63, 92, 3, "#6f7d90"], ["e", 40, 71, 3, 3, "#efe6d2"], ["e", 116, 71, 3, 3, "#efe6d2"],
      ["govde", 50, 84, 56, 40, "#d2c6aa"], ["r", 48, 82, 60, 3, "#6f7d90"], ["kubbe", 78, 82, 27, 15, KURSUN],
      ...her([57, 74, 91], (x): Komut[] => [["kemer", x, 92, 8, 16, "#efe6d2"]]), ...her([22, 126], (x): Komut[] => [["kemer", x, 72, 7, 34, "#efe6d2"]]),
      // the garden and its fence
      ...her([10, 34, 118, 144], (x): Komut[] => [["e", x, 114, 12, 11, "#3f8f4a"], ["e", x - 3, 110, 6, 5, "#66b860"], ["e", x + 4, 116, 5, 4, "#2f7040"]]),
      ["r", 3, 121, 57, 9, "#35694a"], ["r", 95, 121, 57, 9, "#35694a"], ["r", 2, 130, 152, 7, "#d8ccb4"], ["r", 2, 130, 152, 1, "#fff8e8"], ["r", 2, 120, 60, 1, "#f4f4f0"], ["r", 94, 120, 60, 1, "#f4f4f0"], ...her([4, 9, 14, 19, 24, 29, 34, 39, 44, 49, 54, 97, 102, 107, 112, 117, 122, 127, 132, 137, 142, 147], (x): Komut[] => [["r", x, 117, 1, 13, "#f4f4f0"]]),
      ["r", 60, 112, 7, 25, "#e2d6bc"], ["r", 89, 112, 7, 25, "#e2d6bc"], ["r", 59, 110, 9, 3, "#fff8e8"], ["r", 88, 110, 9, 3, "#fff8e8"], ["r", 67, 114, 22, 22, "#8a8494"], ...her([68, 71, 74, 80, 83, 86], (x): Komut[] => [["r", x, 113, 1, 23, "#f4f4f0"]]), ["r", 77, 113, 2, 23, "#f4f4f0"], ["r", 67, 118, 22, 1, "#f4f4f0"], ["r", 67, 129, 22, 1, "#f4f4f0"],
    ],
    projektor: [[78, 34, 42, "#ffe0a8"], [78, 100, 40, "#ffcf80"]],
  },
  // the old Moda landing: a white pavilion under a wide tiled roof, at the end of its stone way
  modaiskelesi: {
    w: 128, h: 116, ox: 0, oy: -116,
    ciz: [
      ["cati", 20, 10, 88, 26, "#c8583a", 26, "kiremit"], ["r", 18, 35, 92, 3, "#f8f4ec"], ["r", 62, 4, 4, 7, "#f0dcc0"],
      ["r", 30, 38, 68, 26, "#f8f4ec"], ...her([33, 44, 55, 66, 77, 88], (x): Komut[] => [["cam", x, 41, 7, 12, "#f8f4ec"]]), ["korkuluk", 26, 56, 76, "#f0ece2"],
      ["r", 26, 64, 76, 30, "#f4eee2"], ["r", 26, 64, 2, 30, "#ffffff"], ["r", 99, 64, 3, 30, "#c8c0b4"], ["r", 26, 64, 76, 2, "#4f8fb0"],
      ["kemer", 56, 69, 16, 25, "#4f8fb0"], ["r", 63, 80, 2, 14, "#5a3a24"], ...her([33, 44, 78, 89], (x): Komut[] => [["kemer", x, 72, 7, 14, "#4f8fb0"]]),
      ["korkuluk", 2, 86, 26, "#efe9de"], ["korkuluk", 100, 86, 26, "#efe9de"], ["levha", 64, 38, "MODA", "#1f5f7a", "#ffffff"],
      ["r", 1, 94, 126, 4, "#d8ccc4"], ["tas", 1, 98, 126, 13, "#a89c90"], ["r", 1, 110, 126, 3, "#5f8f62"],
    ],
    parlak: [[47, 36, 34, 13]],
    projektor: [[64, 50, 40, "#ffd890"], [64, 84, 46, "#ffc870"]],
  },
  // (what other cities have as well is in world/areas/ortak.yapilar.ts)
  bayrak: bayrakDiregi(), baliktezgahi: balikTezgahi("LÜFER"), kavanozlar: kavanozlar(), dolmus: dolmus("#ffc21f"), ortu: ortu("#e0476f"), kayalar: kayalar(),
  // what is painted on the wall of the rehearsal rooms: an octopus at the drums
  duvarresmi: {
    w: 88, h: 32, ox: 0, oy: -50,
    ciz: [
      ["r", 1, 1, 86, 30, "#2a2450"], ["r", 1, 24, 86, 7, "#1f6f8a"], ["e", 14, 8, 5, 5, "#ffd23f"], ["e", 74, 10, 2, 2, "#ff9ad5"], ["e", 66, 6, 1.4, 1.4, "#7dffe0"],
      ["e", 44, 11, 11, 9, "#ff5f8f"], ["e", 41, 8, 5, 3, "#ff9ab8"], ["e", 40, 12, 2.4, 2.8, "#ffffff"], ["e", 49, 12, 2.4, 2.8, "#ffffff"], ["r", 40, 12, 2, 2, "#1a1020"], ["r", 49, 12, 2, 2, "#1a1020"], ["r", 32, 6, 3, 8, "#4fe3e0"], ["r", 54, 6, 3, 8, "#4fe3e0"], ["l", 33, 6, 44, 1, "#4fe3e0"], ["l", 44, 1, 55, 6, "#4fe3e0"],
      ["l", 36, 17, 24, 20, "#ff5f8f"], ["l", 36, 18, 24, 21, "#ff5f8f"], ["l", 52, 17, 64, 20, "#ff5f8f"], ["l", 52, 18, 64, 21, "#ff5f8f"], ["l", 40, 19, 34, 26, "#e0406f"], ["l", 48, 19, 54, 26, "#e0406f"], ["l", 24, 20, 20, 14, "#f4e6c8"], ["l", 64, 20, 68, 14, "#f4e6c8"],
      ["r", 16, 22, 14, 7, "#ffb84a"], ["r", 16, 21, 14, 2, "#fff6df"], ["r", 59, 22, 14, 7, "#ffb84a"], ["r", 59, 21, 14, 2, "#fff6df"], ["e", 44, 26, 8, 4, "#c84a5a"], ["e", 44, 26, 6, 3, "#fff6df"],
    ],
  },
  // Down from the arcade of records: whoever plays out of tune is applauded first.
  falso: neonKapi("FALSO", "#a45cff", "#7dffe0", "nota", "#241a44"),
  // A tavern on the quay, white and blue, its tables out by the water under a string of bulbs.
  kupeste: {
    w: 116, h: 78, ox: -58, oy: -75, sh: [58, 73, 54, 4],
    ciz: [
      ["blok", 14, 22, 88, 34, "#f2ede0"], ["r", 14, 47, 88, 9, "#2f6fae"], ["r", 14, 46, 88, 1, "#1c4a7e"],
      ["cam", 22, 30, 16, 14, "#2f6fae"], ["cam", 78, 30, 16, 14, "#2f6fae"], ["r", 49, 28, 18, 28, "#24588e"], ["r", 51, 30, 14, 16, "#ffe3a0"], ["r", 57, 30, 1, 16, "#24588e"], ["p", 63, 48, "#ffd86a"],
      ...her([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], (i) => [["r", 10 + i * 8, 15, 8, 9, i % 2 ? "#ffffff" : "#2f6fae"], ["e", 14 + i * 8, 24, 4, 3, i % 2 ? "#e4e8f0" : "#24588e"]]),
      ["levha", 58, 2, "KÜPEŞTE", "#123a62", "#fff2c0"],
      ["e", 43.5, 36, 4.5, 4.5, "#e8433a"], ["e", 43.5, 36, 2, 2, "#f2ede0"], ["r", 43, 31, 1, 2, "#ffffff"], ["r", 43, 39, 1, 2, "#ffffff"],
      // posts and the string of bulbs
      ["r", 3, 20, 2, 52, "#6a4a34"], ["r", 111, 20, 2, 52, "#6a4a34"],
      ...her([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], (i) => { const x = 5 + i * 10.6, y = 22 + Math.round(Math.sin((i / 10) * Math.PI) * 5); return [["l", x, y, Math.min(111, x + 10.6), 22 + Math.round(Math.sin(((i + 1) / 10) * Math.PI) * 5), "#4a3a4a"], ["r", Math.round(x) + 4, y + 1, 2, 3, i % 2 ? "#ffd86a" : "#ff9a6a"]]; }),
      // three tables: white cloths, a small bottle, plates nobody hurries
      ...her([22, 58, 94], (x) => [
        ["r", x - 13, 58, 3, 13, "#8a5a3a"], ["r", x + 11, 58, 3, 13, "#8a5a3a"], ["r", x - 13, 64, 6, 2, "#a8704a"], ["r", x + 8, 64, 6, 2, "#a8704a"],
        ["r", x - 1, 62, 3, 11, "#6a4a34"], ["e", x + 0.5, 62, 10, 4, "#dfe4ee"], ["e", x + 0.5, 60.5, 10, 3.6, "#ffffff"], ["r", x - 8, 62, 2, 4, "#eef2fa"], ["r", x + 7, 62, 2, 4, "#eef2fa"],
        ["r", x - 1, 53, 3, 6, "#cfe4ea"], ["r", x, 51, 1, 2, "#cfe4ea"], ["r", x - 1, 55, 3, 2, "#2f6fae"], ["e", x - 5, 60, 2.6, 1.2, "#e8433a"], ["e", x + 6, 60, 2.6, 1.2, "#8fc46a"], ["r", x + 3, 57, 1, 3, "#e8f6ff"],
      ]),
    ],
    gece: [["r", 51, 30, 14, 1, "#fff6d0"], ...her([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], (i) => [["r", Math.round(5 + i * 10.6) + 4, 23 + Math.round(Math.sin((i / 10) * Math.PI) * 5), 2, 3, "#fff2b0"]])],
    parlak: [[34, 2, 48, 10], [3, 20, 110, 11], [51, 30, 14, 16]], projektor: [[58, 40, 60, "#ffd07a"], [22, 58, 22, "#ffb060"], [94, 58, 22, "#ffb060"]],
  },
};
