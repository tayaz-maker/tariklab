// Keçiören. Black and yellow cabins above the ridge, blue lights on the towers after dusk.
import type { Komut, Resim } from "../../../plan.ts";
import { bayrak, dolmus, her, minare, pencereler, ton } from "../../ortak.yapilar.ts";

const ink = "#1d2139", steel = "#67798c", white = "#fff8e3", mint = "#80f6f7", blue = "#538eff", amber = "#ffcc62", gold = "#ffbd21", wood = "#764134";

// The suspension arm meets the cable at (x,y).
const cabin = (x: number, y: number): Komut[] => [
  ["blok", x - 5, y - 2, 11, 4, steel], ["r", x + 2, y, 3, 7, steel],
  ["l", x + 2, y + 6, x - 5, y + 10, steel], ["l", x + 3, y + 6, x - 4, y + 10, ink],
  ["r", x - 9, y + 9, 18, 3, steel], ["r", x - 11, y + 12, 22, 26, ink], ["r", x - 13, y + 15, 26, 20, ink],
  ["r", x - 10, y + 15, 20, 11, "#274166"], ["r", x - 8, y + 13, 16, 5, "#4f78a1"],
  ["r", x - 7, y + 14, 9, 2, "#aadffc"], ["l", x - 5, y + 17, x - 9, y + 22, "#85bcd4"],
  ["r", x - 10, y + 26, 20, 1, "#60748f"], ["r", x - 4, y + 28, 8, 1, white],
  ["r", x - 11, y + 30, 22, 5, gold], ["r", x - 9, y + 35, 18, 2, "#e79514"],
  ["l", x, y + 34, x + 10, y + 31, ink], ["l", x, y + 33, x + 10, y + 30, ink], ["p", x, y + 33, mint],
];
const beacon = (x: number, y: number): Komut[] => [
  ["r", x - 9, y + 12, 18, 1, white], ["r", x - 12, y + 17, 1, 15, amber], ["r", x + 11, y + 17, 1, 15, amber],
  ["r", x - 8, y + 35, 16, 1, white],
];
const tower = (x: number, y: number, h: number): Komut[] => [
  ["govde", x - 5, y + 3, 11, h - 3, "#bdc7d1"], ["blok", x - 10, y + h - 8, 21, 8, steel],
  ["blok", x - 20, y - 3, 41, 6, steel], ["l", x - 15, y + 3, x, y + 16, ink], ["l", x + 15, y + 3, x, y + 16, ink],
  ...her([-16, -10, 10, 16], (i) => [["e", x + i, y, 3, 3, ink], ["p", x + i, y, white]]),
  ["r", x - 1, y + 4, 3, h - 13, steel],
  ...her([10, 15, 20, 25, 30, 35, 40, 45], (i) => [["r", x - 1, y + i, 3, 1, white]]),
];
const pine = (x: number, y: number): Komut[] => [
  ["r", x - 2, y - 7, 4, 8, wood], ["alinlik", x - 11, y - 25, 22, 21, "#155049"],
  ["alinlik", x - 9, y - 33, 18, 21, "#1d6a54"], ["alinlik", x - 7, y - 39, 14, 18, "#378667"],
];
const crenels = (x: number, y: number, n: number, col: string): Komut[] =>
  Array.from({ length: n }, (_, i): Komut => ["blok", x + i * 8, y, 5, 5, col]);

// The lip, falling sheet, a split at a ledge and the small patches of foam below.
const fall = (x: number, w: number, y: number, ledge: number): Komut[] => [
  ["r", x, y, w, ledge - y, "#3777a0"], ["r", x, y, w, 2, "#a8eaf2"], ["r", x + 1, y + 2, 3, ledge - y - 2, "#9cddf4"],
  ["r", x + 6, y + 5, 2, ledge - y - 5, "#79b5d9"], ["l", x + w - 2, y, x + w - 3, ledge - 1, "#d9f9ff"],
  ["e", x + 4, ledge, 7, 2, "#d2fbff"], ["e", x + w - 2, ledge, 4, 1.5, "#91c8d8"],
  ["r", x - 3, ledge, 6, 123 - ledge, "#69bad6"], ["r", x - 2, ledge, 2, 121 - ledge, "#e1fcff"],
  ["r", x + 5, ledge, w - 3, 123 - ledge, "#4186b3"], ["r", x + 7, ledge, 3, 118 - ledge, "#86ddeb"],
  ["l", x + w, ledge, x + w + 2, 124, "#c8faff"], ["l", x + 2, ledge + 5, x + 1, 116, "#9ef9ff"],
  ["e", x + 4, 123, 15, 3, "#93dbe7"], ["e", x, 121, 6, 3, "#defbff"], ["e", x + w, 122, 7, 2, "#f1fcfd"],
  ["r", x + 4, 128, w, 1, mint], ["r", x + 1, 131, 6, 1, "#96d4eb"],
];
const streams = [[17, 14, 48, 83], [38, 11, 47, 62], [59, 17, 46, 70], [82, 21, 46, 96], [112, 12, 47, 75],
  [131, 17, 48, 81], [159, 12, 47, 60], [178, 22, 46, 89], [204, 11, 47, 72], [225, 16, 48, 98], [248, 13, 47, 67]];

export const YAPILAR: Record<string, Resim> = {
  // Kalaba. A barrel roof and two amber departure rows above the route strip.
  kalabaBekleme: {
    w: 60, h: 46, ox: 0, oy: -46, sh: [30, 42, 28, 3],
    ciz: [
      ["r", 5, 14, 50, 24, "#395c81"], ["r", 7, 15, 46, 15, "#6699aa"],
      ...her([7, 22], (x) => [
        ["l", x, 23, x + 6, 17, "#bce3ee"], ["l", x, 26, x + 9, 17, "#91cfdc"], ["r", x + 13, 15, 2, 23, "#334e60"],
        ["r", x, 26, 13, 1, white], ["r", x, 28, 13, 1, white],
      ]),
      ["r", 37, 17, 15, 20, ink], ["r", 39, 27, 11, 8, "#dde5d4"], ["r", 41, 28, 1, 6, "#db3042"],
      ...her([19, 23], (y) => [["r", 39, y, 6, 1, amber], ["r", 47, y, 3, 1, amber]]),
      ["r", 41, 29, 6, 1, "#378593"], ["r", 41, 32, 8, 1, steel],
      ...her([4, 53], (x) => [["blok", x, 14, 3, 30, steel], ["r", x, 29, 3, 11, "#c9263a"]]),
      ...her([10, 29], (x) => [["r", x, 33, 2, 10, ink]]),
      ...her([31, 34, 37], (y) => [["blok", 8, y, 25, 3, "#b4552f"]]),
      ["kubbe", 30, 11, 28, 10, "#c7213a"], ["blok", 1, 9, 58, 7, "#dc243b"],
      ["r", 10, 4, 40, 11, "#bf1b32"], ["harf", 12, 5, "KALABA", white],
    ],
    parlak: [[10, 4, 40, 11], [37, 17, 15, 9]], gece: [["r", 7, 16, 46, 1, mint]], projektor: [[23, 22, 25, mint]],
  },
  // The silver lift box at Belediye rises above the pale stone stairwell.
  belediyeGiris: {
    w: 60, h: 47, ox: 0, oy: -47, sh: [30, 43, 28, 3],
    ciz: [
      ["blok", 2, 3, 19, 40, "#a4acb8"], ["r", 4, 5, 14, 35, "#405878"], ["blok", 1, 1, 21, 5, "#b3bdc5"],
      ...her([7, 15], (y) => [
        ["r", 5, y, 12, 6, "#5b819b"], ["l", 5, y + 4, 9, y, "#aeebf5"], ["l", 8, y + 5, 13, y, "#9fd1dd"],
      ]),
      ["r", 10, 6, 2, 15, "#8a9dac"], ["r", 3, 21, 17, 4, "#677487"], ["r", 5, 23, 10, 1, white],
      ...her([5, 11], (x) => [["r", x, 26, 5, 15, "#a6b7c6"], ["r", x, 26, 1, 15, "#e7eff3"], ["r", x + 1, 28, 3, 7, "#427495"]]),
      ["r", 17, 34, 2, 3, ink], ["p", 18, 35, mint], ["r", 3, 41, 15, 2, "#dcd4c4"],
      ["tas", 20, 22, 38, 22, "#d6c9ae"], ["r", 25, 25, 28, 19, ink], ["r", 20, 21, 38, 2, "#f5efdf"],
      ...her([27, 30, 33, 36, 39, 42], (y) => [
        ["r", 25, y, 28, 2, y < 35 ? "#524f57" : "#9e907f"], ["r", 25, y, 28, 1, y < 35 ? "#78767b" : "#eee1c9"],
      ]),
      ...her([22, 54], (x) => [
        ["r", x, 17, 2, 20, steel], ["r", x, 17, 1, 20, white], ["r", x, 37, 2, 6, "#8a8e91"],
        ["r", x + 2, 23, 1, 12, "#aebac3"],
      ]),
      ["r", 22, 16, 34, 2, "#9aa5ac"], ["r", 22, 16, 34, 1, white], ["r", 24, 24, 29, 1, "#d9f6fd"],
      ["r", 25, 44, 28, 2, "#ebad2a"], ["r", 4, 43, 12, 2, "#ebad2a"],
      ...her([26, 30, 34, 38, 42, 46, 50], (x) => [["p", x, 45, "#af7418"]]),
    ],
    gece: [["r", 5, 23, 10, 1, white], ["r", 25, 24, 28, 1, mint], ["p", 18, 35, "#75ff89"]],
    projektor: [[10, 32, 17, "#a3efff"], [42, 32, 21, amber]],
  },
  tele: {
    w: 218, h: 128, ox: 0, oy: 0,
    ciz: [
      ["tas", 4, 112, 210, 13, "#9d9186"], ["korkuluk", 68, 105, 142, steel],
      ...her([90, 108, 180, 202], (x) => pine(x, 113)), ...tower(134, 30, 83),
      ["l", 37, 62, 135, 30, ink], ["l", 135, 30, 215, 4, ink], ["l", 37, 65, 215, 7, steel],
      ...cabin(177, 16), ...cabin(95, 43),
      ["blok", 7, 45, 68, 69, "#b1c3c7"], ["r", 11, 53, 60, 45, "#31455f"],
      ["r", 12, 55, 59, 4, steel], ...her([17, 28, 39, 50, 61], (x) => [["e", x, 56, 4, 4, ink], ["e", x, 56, 2, 2, "#b0bfcb"]]),
      ...cabin(26, 60), ...cabin(55, 60), ["blok", 7, 98, 66, 5, steel], ["korkuluk", 10, 92, 59, "#d1dde2"],
      ["alinlik", 2, 28, 78, 14, "#d4dfdd"], ["r", 2, 41, 78, 5, ink],
      ["levha", 41, 36, "TELEFERİK", "#12406c", white], ["blok", 3, 110, 76, 6, "#b5c7c5"],
      ["r", 3, 122, 212, 3, "#d7c8b1"], ["r", 4, 116, 72, 3, "#eee2c4"],
    ],
    gece: [
      ...beacon(177, 16), ...beacon(95, 43), ["r", 129, 34, 3, 55, blue], ["r", 137, 34, 2, 55, mint],
      ["r", 129, 89, 9, 3, white], ["r", 12, 53, 58, 1, white],
    ],
    parlak: [[164, 28, 26, 24], [82, 55, 26, 24], [128, 34, 12, 58], [9, 35, 64, 13], [12, 53, 58, 1]],
    projektor: [[134, 64, 44, blue], [41, 62, 40, mint], [196, 108, 24, "#5cffa0"]],
  },
  // The projecting timber floor rests on two stone floors. A herringbone infill between the posts.
  bag: {
    w: 158, h: 128, ox: 0, oy: 0,
    ciz: [
      ["tas", 15, 56, 128, 68, "#dfbfa2"], ["r", 14, 92, 130, 3, "#b97c5a"],
      ...pencereler(28, 130, 5, [70], 10, 17, wood), ...pencereler(34, 124, 2, [99], 12, 20, wood),
      ["blok", 64, 90, 30, 34, white], ["e", 79, 105, 11, 10, wood], ["r", 68, 105, 22, 19, wood],
      ...her([70, 75, 80, 85], (x) => [["r", x, 104, 4, 20, "#bc713f"]]), ["e", 76, 111, 1, 1, amber],
      ["cati", 7, 13, 144, 12, "#883f35", 21, "kiremit"], ["r", 10, 24, 138, 38, "#edc39f"],
      ...her([11, 23, 35, 47, 99, 111, 123, 135], (x) => [
        ["r", x, 25, 2, 37, "#ae683f"],
        ...her([27, 33, 39, 45, 51, 57], (y) => [["l", x + 2, y, x + 6, y + 4, "#c68c67"], ["l", x + 7, y + 4, x + 11, y, "#c68c67"]]),
      ]),
      ...her([18, 38, 109, 129], (x) => [
        ["cam", x, 32, 10, 17, wood], ["blok", x - 5, 31, 4, 20, "#bd724a"], ["blok", x + 11, 31, 4, 20, "#b56443"],
      ]),
      ["r", 7, 23, 144, 3, wood], ["r", 9, 60, 140, 5, wood], ["blok", 52, 12, 54, 55, "#c98152"],
      ["alinlik", 46, 2, 66, 14, "#915142"], ["r", 47, 15, 64, 3, wood],
      ...her([56, 72, 88], (x) => [
        ["cam", x, 23, 13, 23, wood], ["r", x - 1, 22, 15, 5, "#532b2a"], ["blok", x - 1, 47, 15, 14, "#dc9a66"],
        ["r", x + 3, 49, 1, 10, "#b36c43"], ["r", x + 8, 49, 1, 10, "#b36c43"],
      ]),
      ["blok", 9, 123, 140, 3, "#c8ab95"], ...pine(13, 122), ...pine(145, 122),
    ],
    gece: [["r", 67, 94, 24, 1, amber]], parlak: [[67, 94, 24, 1]], projektor: [[79, 57, 38, "#ffad71"], [79, 109, 23, amber]],
  },
  // Octagonal keep, pale stone parapets winding across the slope and the little keyhole openings.
  kale: {
    w: 218, h: 144, ox: 0, oy: 0,
    ciz: [
      ["alinlik", 5, 68, 208, 72, "#825f5a"], ["alinlik", 10, 76, 123, 63, "#946b63"],
      ["govde", 80, 24, 58, 32, "#f4e7d8"], ["alinlik", 77, 9, 64, 16, "#d3c8bb"], ["l", 109, 3, 109, 10, ink],
      ...pencereler(85, 133, 5, [29], 5, 10, white, "kemer"), ...bayrak(143, 47, 39),
      ["tas", 47, 51, 124, 50, "#dedacc"], ["r", 47, 51, 23, 50, "#fff1d9"], ["r", 148, 51, 23, 50, "#adadb0"],
      ["blok", 70, 45, 78, 58, "#f3e6d4"], ...crenels(47, 47, 3, white), ...crenels(71, 41, 10, "#fff0d7"), ...crenels(150, 47, 3, "#cfc8c1"),
      ...pencereler(50, 68, 2, [55], 7, 9, white, "kemer"), ...pencereler(150, 168, 2, [55], 7, 9, "#c8c7c2", "kemer"),
      ...pencereler(76, 142, 3, [50], 19, 13, white, "kemer"),
      ...her([55, 81, 105, 129, 155], (x) => her([67, 82], (y) => [
        ["blok", x - 1, y - 1, 10, 13, "#ded2c7"], ["e", x + 4, y + 3, 2, 3, ink], ["r", x + 1, y + 5, 6, 5, "#344368"],
      ])),
      ...her([9, 33, 57, 137, 161, 185], (x) => {
        const y = x < 100 ? 82 + Math.floor(x / 3) : 80 + Math.floor((209 - x) / 3);
        return [["tas", x, y, 24, 138 - y, "#dbd3c6"], ...crenels(x, y - 4, 3, "#f1e6d7")];
      }),
      ["tas", 79, 100, 60, 38, "#f3e3ce"], ...crenels(81, 96, 7, white), ["blok", 91, 103, 36, 35, white],
      ["alinlik", 95, 105, 28, 15, "#9e4d49"], ["r", 95, 120, 28, 18, "#9e4d49"],
      ["kemer", 98, 112, 22, 25, wood], ["r", 97, 122, 24, 15, wood], ["r", 108, 122, 2, 15, ink],
      ...her([14, 30, 59, 154, 186, 201], (x) => pine(x, 139)), ["blok", 3, 138, 212, 4, "#bd9f81"],
    ],
    gece: [["r", 72, 63, 74, 1, amber], ["r", 93, 103, 32, 1, mint]],
    parlak: [[72, 63, 74, 1], [93, 103, 32, 1], [143, 9, 24, 14]],
    projektor: [[108, 32, 34, "#a3eaff"], [58, 90, 40, amber], [160, 90, 40, amber], [109, 126, 28, "#ff9260"]],
  },
  // The long terrace runs all the way along the top. Leave gaps in the water for the dark cliff.
  selale: {
    w: 278, h: 138, ox: 0, oy: 0,
    ciz: [
      ["r", 5, 43, 268, 84, "#363749"],
      ...her([10, 29, 52, 72, 93, 115, 129, 152, 177, 195, 215, 233, 257], (x) => [
        ["e", x + 6, 67, 13, 25, "#575366"], ["e", x + 2, 74, 7, 16, "#868082"],
        ["e", x + 5, 96, 13, 17, "#4d4554"], ["e", x + 5, 89, 9, 8, "#6b605e"],
        ["r", x + 2, 92, 3, 20, "#645662"], ["e", x + 4, 57, 7, 3, "#486352"],
      ]),
      ["r", 3, 121, 272, 13, "#235e8d"], ["r", 5, 126, 268, 2, "#448db0"],
      ...streams.flatMap(([x, w, y, s]) => fall(x, w, y, s)),
      ["blok", 2, 133, 274, 4, "#bcaaa2"], ["blok", 8, 40, 262, 6, "#b09f9e"],
      ...her([15, 31, 139, 161, 181, 242, 261], (x) => pine(x, 40)),
      ["r", 41, 20, 88, 21, "#663f3d"], ...pencereler(43, 127, 8, [22], 9, 16, wood),
      ["cati", 34, 6, 102, 15, "#ad4a3d", 17, "kiremit"], ["r", 35, 20, 100, 2, wood],
      ["korkuluk", 7, 33, 264, steel], ["korkuluk", 196, 26, 40, "#bacada"],
      ...her([22, 52, 88, 124, 156, 194, 235, 257], (x) => [
        ["r", x, 26, 2, 16, ink], ["e", x + 1, 26, 3, 3, white], ["r", x - 2, 22, 6, 2, ink],
      ]),
    ],
    gece: [
      ...streams.flatMap(([x, w, y, s], i): Komut[] => {
        const c = [mint, "#76beff", "#ffd493", "#b8fdff"][i % 4];
        return [
          ["r", x, y, w, 2, white], ["r", x + 1, y + 1, 2, s - y, c], ["r", x + 7, s, 2, 121 - s, c],
          ["e", x + 3, 123, 9, 2, c], ["r", x + 5, 128, 6, 1, c],
        ];
      }),
      ["r", 8, 40, 262, 1, amber],
    ],
    parlak: [[8, 40, 262, 1], [6, 46, 266, 3], [6, 121, 266, 4], [6, 128, 266, 1]],
    projektor: [[35, 62, 42, mint], [85, 101, 46, "#75cfff"], [142, 63, 42, "#f8e0b6"], [192, 106, 42, mint], [242, 74, 47, "#79c8ff"]],
  },
  // Stacked crates of produce under the poles and folded awnings of the market.
  pazar: {
    w: 178, h: 93, ox: 0, oy: 0,
    ciz: [
      ["r", 7, 27, 164, 59, "#393143"], ["alinlik", 3, 5, 172, 23, "#6f8692"],
      ["alinlik", 19, 12, 140, 15, "#b7d0ca"], ["r", 3, 26, 172, 4, "#545b70"],
      ...her([9, 48, 87, 126, 165], (x) => [
        ["blok", x, 30, 5, 55, "#91a3af"], ["e", x + 2, 33, 3, 2, white],
      ]),
      ["levha", 89, 15, "KALABA PAZARI", "#1c595e", white],
      ...her([5, 61, 117], (x) => [
        ...her([0, 14, 28, 42], (i) => [
          ["blok", x + i, 38, 7, 14, x === 61 ? "#25819b" : "#db4b44"], ["blok", x + i + 7, 38, 7, 12, white],
        ]),
        ["r", x + 1, 51, 2, 32, wood], ["r", x + 53, 51, 2, 32, wood], ["blok", x + 3, 69, 50, 16, "#b87848"],
        ...her([0, 25], (i) => {
          const c = x === 5 ? (i ? "#f38e29" : "#f34e35") : x === 61 ? (i ? "#7ab746" : "#4ea162") : (i ? "#75528a" : "#e2b446");
          return [
            ["blok", x + i + 4, 66, 24, 11, "#e5a86d"],
            ...her([7, 13, 19, 24], (j) => [
              ["e", x + i + j, 65, 3, 3, c], ["e", x + i + j, 60, 3, 3, ton(c, 0.85)], ["p", x + i + j - 1, 64, white],
            ]),
            ["r", x + i + 5, 71, 22, 2, "#985237"], ["r", x + i + 14, 54, 1, 10, wood],
            ["r", x + i + 11, 54, 8, 4, white], ["r", x + i + 13, 55, 4, 1, ink],
          ];
        }),
      ]),
      ["blok", 3, 85, 172, 6, "#b5a499"],
    ],
    gece: [["r", 8, 34, 162, 1, amber]], parlak: [[44, 14, 90, 13], [8, 34, 162, 1]],
    projektor: [[30, 54, 33, "#ff956e"], [89, 54, 30, mint], [147, 54, 33, amber]],
  },
  // The street climbs to the right. Satellite dishes, hanging laundry and sunrooms on the landings.
  yokus: {
    w: 258, h: 148, ox: 0, oy: 0,
    ciz: [
      ...her([4, 54, 104, 154, 204], (x) => {
        const i = (x - 4) / 50, floor = 136 - i * 8, roof = floor - 89 - (i % 2) * 7;
        const c = ["#edb187", "#dcc58c", "#c17776", "#b6c8c4", "#d29979"][i];
        return [
          ["tas", x, floor, 50, 146 - floor, "#93888d"], ["blok", x, roof, 49, floor - roof, c],
          ["cati", x - 1, roof - 7, 51, 10, "#ac4e42", 10, "kiremit"], ["r", x, roof + 3, 49, 2, wood],
          ["blok", x + 32, roof - 8, 5, 7, "#916a61"],
          ["l", x + 12, roof - 6, x + 12, roof - 11, ink], ["e", x + 12, roof - 11, 4, 3, "#d6dbe3"],
          ["l", x + 11, roof - 11, x + 7, roof - 14, steel],
          ...her([83, 67, 51, 35], (h) => [
            ...pencereler(x + 3, x + 26, 2, [floor - h], 9, 11, white),
            ["r", x + 28, floor - h - 1, 19, 14, ton(c, 0.6)], ["cam", x + 31, floor - h, 12, 11, steel],
            ["korkuluk", x + 28, floor - h + 6, 20, white], ["r", x + 27, floor - h + 13, 21, 2, ton(c, 1.4)],
          ]),
          ["r", x + 28, floor - 52, 19, 1, ink], ["r", x + 31, floor - 51, 6, 8, i % 2 ? "#f05566" : "#71bfc5"],
          ["r", x + 38, floor - 51, 5, 5, white],
          ["blok", x + 1, floor - 19, 47, 19, ton(c, 0.8)], ["cam", x + 19, floor - 16, 11, 15, ink],
          ...pencereler(x + 4, x + 45, 2, [floor - 14], 10, 9, steel),
          ...her([0, 1, 2, 3, 4], (j) => [
            ["blok", x + j * 10, floor + 8 - Math.round(j * 1.6), 10, 3, "#c5c1b6"], ["r", x + j * 10, floor + 4 - Math.round(j * 1.6), 10, 1, "#807175"],
          ]),
        ];
      }),
      ["r", 3, 145, 252, 2, "#aaa39e"],
    ],
    gece: her([19, 69, 119, 169, 219], (x) => [["r", x, 120 - (x - 19) * 4 / 25, 17, 1, amber]]),
    projektor: [[27, 122, 28, amber], [125, 101, 30, "#ffa879"], [227, 81, 29, amber]],
  },
  // Open uphill terminus, return wheel, boarding rails and an arriving cabin.
  tepe: {
    w: 158, h: 104, ox: 0, oy: 0,
    ciz: [
      ...tower(23, 35, 65), ["l", 2, 42, 109, 15, ink], ["l", 2, 45, 108, 18, steel], ...cabin(52, 29),
      ["blok", 71, 14, 82, 86, "#b2c2cb"], ["r", 75, 18, 73, 58, "#303850"],
      ["e", 112, 27, 33, 8, steel], ["e", 112, 27, 26, 5, ink], ["r", 109, 18, 6, 19, "#96a9bb"],
      ...her([81, 91, 101, 121, 131, 141], (x) => [["e", x, 32, 3, 3, steel], ["p", x, 32, white]]),
      ...cabin(94, 35), ...cabin(130, 35), ["r", 127, 47, 8, 25, ink], ["r", 125, 48, 2, 24, gold],
      ["alinlik", 65, 2, 91, 13, "#cbdbdb"], ["r", 65, 14, 91, 5, steel], ["levha", 111, 8, "TEPEBAŞI", "#12406c", white],
      ["korkuluk", 77, 68, 30, "#b7d9e1"], ["korkuluk", 137, 68, 12, "#b7d9e1"],
      ["blok", 67, 76, 88, 5, "#d3d9d8"], ["tas", 72, 81, 80, 19, "#ad988c"],
      ...her([0, 3, 6, 9, 12, 15], (j) => [["blok", 108 - j, 82 + j, 24 + 2 * j, 3, "#dbcbc1"]]),
      ["blok", 4, 99, 151, 3, "#b7ada1"], ...pine(42, 100), ...pine(62, 100),
    ],
    gece: [...beacon(52, 29), ["r", 18, 40, 3, 49, blue], ["r", 26, 40, 2, 49, mint], ["r", 76, 76, 73, 1, white]],
    parlak: [[39, 41, 26, 24], [18, 40, 10, 49], [82, 7, 58, 13], [76, 76, 73, 1]],
    projektor: [[23, 66, 33, blue], [113, 45, 47, "#75dbff"]],
  },
  fiskiye: {
    w: 110, h: 65, ox: 0, oy: -65, sh: [55, 58, 53, 6],
    ciz: [
      ["e", 55, 53, 52, 10, "#8f7777"], ["e", 55, 49, 53, 10, "#e1c4a0"], ["e", 55, 49, 49, 8, "#217baa"],
      ["e", 55, 48, 46, 6, "#4ec1ca"], ["govde", 49, 25, 12, 25, "#ebd7b8"],
      ["e", 55, 26, 17, 5, "#c7a994"], ["e", 55, 24, 17, 3, mint], ["r", 54, 6, 2, 19, "#baf2fc"],
      ...her([-1, 1], (d) => [
        ["l", 55, 6, 55 + 5 * d, 3, mint], ["l", 55 + 6 * d, 5, 55 + 11 * d, 20, white],
        ...her([24, 38], (r) => [
          ["l", 55 + 5 * d, 38, 55 + (r - 13) * d, 28, "#73deea"], ["l", 55 + (r - 13) * d, 28, 55 + (r - 6) * d, 30, white],
          ["l", 55 + (r - 6) * d, 30, 55 + r * d, 47, mint], ["e", 55 + r * d, 48, 5, 1, white],
        ]),
      ]),
    ],
    gece: [["e", 55, 23, 15, 1, white], ["r", 54, 8, 2, 16, mint]],
    parlak: [[53, 8, 4, 16], [40, 22, 30, 3]], projektor: [[30, 47, 26, blue], [79, 47, 26, "#73ecff"]],
  },
  // Kalaba. The white gallery and window frames stand out against the pink Ankara stone.
  toygar: {
    w: 86, h: 96, ox: 0, oy: -96, sh: [43, 91, 41, 4],
    ciz: [
      ...minare(75, 77, 75, 1, "#bc8678", steel),
      ["r", 66, 52, 18, 2, white], ["r", 66, 57, 18, 2, "#f8e4c5"],
      ...her([67, 71, 75, 79, 83], (x) => [["r", x, 54, 1, 3, white]]),
      ["tas", 67, 66, 16, 14, "#b57b6b"], ["r", 73, 43, 3, 9, "#5f4248"],
      ["r", 36, 13, 1, 10, gold], ["e", 36, 19, 2, 2, amber],
      ["kubbe", 36, 41, 28, 19, "#8198a5"], ["blok", 7, 41, 58, 4, "#ede1ce"],
      ["tas", 6, 45, 60, 34, "#c08e7c"],
      ...her([19, 36, 53], (x) => [
        ["kemer", x - 4, 47, 8, 10, white], ["r", x - 3, 52, 6, 1, mint],
        ["r", x - 2, 49, 1, 7, "#327cb3"], ["r", x + 1, 49, 1, 7, "#327cb3"],
        ["p", x, 52, amber], ["r", x - 6, 58, 12, 1, "#fbebcd"],
      ]),
      ["blok", 4, 60, 64, 3, steel], ["r", 5, 63, 62, 2, "#ead5bf"],
      ["r", 8, 65, 56, 14, "#845554"], ["r", 27, 65, 18, 14, "#234389"],
      ...her([29, 42], (x) => [
        ...her([66, 70, 74], (y) => [["satir", x - 1, y, [".t.", "twt", ".t."], { t: mint, w: white }]]),
      ]),
      ["r", 31, 67, 10, 12, ink], ["blok", 32, 68, 4, 11, wood], ["blok", 37, 68, 3, 11, wood],
      ["p", 34, 74, amber], ["p", 37, 74, amber],
      ...her([12, 50], (x) => [["cam", x, 67, 10, 9, "#efd6b4"], ["korkuluk", x - 3, 71, 16, "#f2dcc1"]]),
      ...her([7, 22, 45, 60], (x) => [["sutun", x, 65, 14, "#e8d9bf"]]),
      ["blok", 4, 79, 78, 3, "#e1b2a0"],
      // Uneven rock ledges flank the broad flight of steps.
      ["r", 5, 82, 76, 8, "#71525a"], ["r", 2, 86, 21, 7, "#86615e"], ["r", 56, 87, 28, 6, "#8d665c"],
      ...her([6, 18, 54, 69], (x) => [
        ["l", x, 87, x + 4, 82, "#e5ab8e"], ["l", x + 4, 82, x + 10, 83, "#d09177"],
        ["l", x + 10, 83, x + 5, 91, "#583d4e"], ["r", x + 1, 89, 5, 2, "#a77970"],
      ]),
      ...her([0, 2, 4, 6, 8, 10, 12], (d) => [
        ["r", 27 - d, 81 + d, 18 + 2 * d, 2, "#925e5d"], ["r", 27 - d, 81 + d, 18 + 2 * d, 1, "#e5b5a0"],
      ]),
    ],
    gece: [["r", 66, 57, 18, 1, amber], ["r", 31, 66, 10, 1, amber], ["r", 36, 68, 1, 11, "#ffb461"]],
    parlak: [[66, 57, 18, 1], [31, 66, 10, 1], [36, 68, 1, 11]],
    projektor: [[75, 53, 14, amber], [36, 74, 18, "#ffb067"], [36, 32, 22, "#78bed6"]],
  },
  minibus: dolmus("#3f8fd0"),
};
