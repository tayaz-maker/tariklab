// Balçova. The cableway drops from the wooded ridge towards the baths and the ferry landing.
import type { Komut, Resim } from "../../../plan.ts";
import { bayrak, bayrakDiregi, dolmus, her, minare, pencereler } from "../../ortak.yapilar.ts";
import { ev } from "../evler.yapilar.ts";

const steel = "#8d9da6", cream = "#edcfa3", ink = "#1d2335", blue = "#25538e", teal = "#148999", mint = "#66ebfc", white = "#fff8e8";
const gold = "#ffcf61", red = "#d73435", wood = "#775041", soil = "#ae7963", leaf = "#83a74b", pine = "#26553f";
const steps = (x: number, y: number, w: number): Komut[] => her([0, 3, 6], (j) => [
  ["r", x - j, y + j, w + 2 * j, 3, "#8f7468"], ["r", x - j, y + j, w + 2 * j, 1, "#f1d9b5"],
]);
const bench = (x: number, y: number, paint: string): Komut[] => [
  ...her([2, 21], (d) => [["r", x + d, y, 2, 14, ink]]),
  ...her([0, 4, 9], (d) => [["blok", x, y + d, 26, 3, paint]]),
];
const poplar = (x: number, y: number, tall: number): Komut[] => [
  ["govde", x - 2, y - tall, 4, tall, "#a18b6e"], ["l", x, y - 13, x - 6, y - 33, wood],
  ["e", x, y - tall, 8, 25, pine], ["e", x + 2, y - tall + 17, 9, 16, "#427947"],
  ["e", x - 4, y - tall - 3, 6, 19, leaf], ["e", x - 3, y - tall + 12, 7, 10, "#5b9245"],
  ["r", x - 2, y - 10, 4, 10, "#ddcec0"],
];
const flowerbed = (x: number, y: number): Komut[] => [
  ["blok", x, y, 23, 8, "#c58c60"], ["e", x + 11, y, 12, 4, pine],
  ...her([3, 7, 11, 15, 19], (d) => [["e", x + d, y - d % 5, 2, 2, d % 3 ? red : white]]),
];
const cabin = (x: number, y: number, paint: string): Komut[] => [
  ["r", x - 3, y, 7, 3, ink], ["l", x, y + 2, x - 4, y + 7, ink], ["r", x - 5, y + 6, 10, 2, ink],
  ["e", x, y + 19, 13, 13, paint], ["blok", x - 11, y + 9, 22, 21, paint], ["r", x - 13, y + 13, 26, 12, paint],
  ["e", x, y + 16, 11, 8, ink], ["r", x - 11, y + 15, 22, 7, ink],
  ["r", x - 8, y + 12, 16, 9, "#294962"], ["r", x - 7, y + 12, 3, 8, "#86b9c8"],
  ["r", x, y + 11, 1, 11, ink], ["r", x - 6, y + 9, 12, 1, white],
  ...her([-10, 5], (d) => [["r", x + d, y + 24, 6, 1, ink], ["r", x + d, y + 26, 6, 1, ink]]),
  ["e", x, y + 24, 3, 2, ink], ["r", x - 10, y + 31, 20, 1, ink],
];

export const YAPILAR: Record<string, Resim> = {
  evEczane: ev("modern", 4, 2, 0, "NAR", "drug"),
  evHamam: ev("levanten", 4, 2, 1, "KURNA", "plain"),
  evYurt: ev("elli", 5, 2, 1, "MİMOZA"),
  evServis: ev("modern", 6, 3, 2, "AÇIK YOL", "tools"),
  evBalik: ev("sayfiye", 6, 3, 1, "İNCE AĞ", "food"),
  evKarakol: ev("elli", 6, 3, 0, "POLİS", "plain"),
  evYikama: ev("kordon", 7, 3, 2, "KAT KAT", "cloth"),
  evPansiyon: ev("sakiz", 6, 3, 1, "SÜSEN"),
  evFirin: ev("sakiz", 4, 2, 2, "TAHİNLİ", "bread"),
  evBilet: ev("modern", 5, 2, 1, "BİLET", "paper"),
  evBerber: ev("kordon", 5, 2, 1, "MAŞA", "hair"),
  evNar: ev("sayfiye", 5, 2, 0, "NAR", "food"),
  // Blue steel, a lattice windbreak and individual seats along Mithatpaşa.
  mithatpasaDurak: {
    w: 74, h: 45, ox: 0, oy: -45, sh: [37, 41, 35, 3],
    ciz: [
      ["r", 6, 9, 62, 29, blue], ["r", 8, 11, 58, 25, "#5389a9"],
      ...her([9, 22, 35], (x) => [
        ["r", x, 14, 12, 16, "#6aadce"], ["l", x, 24, x + 9, 15, "#b3f0fc"], ["r", x, 25, 12, 4, blue],
        ...her([1, 5, 9], (i) => [["p", x + i, 26, white], ["p", x + i + 1, 28, mint]]),
      ]),
      ...her([5, 49, 65], (x) => [["blok", x, 10, 3, 32, blue], ["r", x - 1, 40, 5, 2, ink]]),
      ...her([11, 23, 35], (x) => [
        ["r", x + 3, 34, 3, 8, steel], ["r", x + 1, 41, 7, 1, ink],
        ["blok", x, 30, 10, 6, "#d9803d"], ["r", x + 1, 33, 8, 2, "#ffb658"],
      ]),
      ["r", 52, 16, 12, 18, white], ["r", 54, 18, 8, 3, red],
      ...her([23, 26, 29], (y) => [["r", 54, y, 7, 1, blue], ["p", 54, y, red]]),
      ["blok", 2, 4, 70, 9, "#245692"], ["r", 6, 2, 62, 3, "#5ba2d2"], ["r", 8, 13, 57, 1, mint],
      ["r", 5, 5, 30, 10, ink], ["r", 37, 5, 30, 10, ink],
      ["harf", 7, 5, "10:05", gold], ["harf", 39, 5, "10:25", white],
    ],
    gece: [["r", 8, 15, 39, 1, mint]], parlak: [[5, 5, 62, 11], [52, 16, 12, 18]], projektor: [[38, 21, 32, "#93d0ff"]],
  },
  // Balçova's white tensile roof curves over the escalators on slim, leaning ribs.
  balcovaGiris: {
    w: 58, h: 52, ox: 0, oy: -52, sh: [29, 49, 27, 2],
    ciz: [
      ["blok", 6, 31, 49, 18, steel], ["r", 10, 33, 42, 15, ink],
      ...her([0, 1, 2, 3, 4], (i) => [
        ["r", 18 - i, 34 + 3 * i, 10 + 2 * i, 2, ["#454963", "#5c6981", steel, "#beccd2", "#e8eef0"][i]],
        ["r", 36, 34 + 3 * i, 10 + i, 2, ["#454963", "#5c6981", steel, "#beccd2", "#e8eef0"][i]],
      ]),
      ...her([0, 1, 2], (i) => {
        const top = 17 + i * 15, foot = 11 + i * 20;
        return [
          ["r", foot, 42, 2, 7, blue], ["l", top, 31, foot, 46, ink], ["l", top + 1, 31, foot + 1, 46, white],
        ];
      }),
      ["r", 15, 49, 35, 1, gold],
      ...her([0, 1], (i) => [
        ["l", 3 + i, 17, 7 + i, 44, white], ["l", 46 + i, 29, 10 + i, 43, "#e9e6df"],
      ]),
      ...her([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], (i) => {
        const top = [15, 8, 5, 3, 2, 2, 4, 8, 14, 20, 24, 27, 28][i], x = 2 + i * 4;
        const edge = [20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 30, 30][i];
        return [
          ["r", x, top, 4, edge - top + 1, "#c4bcb1"], ["r", x, top, 4, 2, white],
          ["r", x, edge, 4, 2, "#867f77"], ["r", x, edge + 2, 4, 1, white],
        ];
      }),
      ["l", 4, 17, 10, 8, white], ["l", 10, 8, 18, 5, white], ["l", 18, 5, 27, 6, white],
      ["l", 27, 6, 35, 17, white], ["l", 35, 17, 41, 28, white], ["l", 5, 17, 35, 26, "#a0988e"],
    ],
    gece: [["l", 6, 22, 43, 31, "#fff8d8"], ["r", 43, 32, 10, 1, mint], ["r", 16, 34, 31, 1, "#8abbed"]],
    isiyan: true, projektor: [[28, 36, 26, "#96d6ff"]],
  },
  // Two mandarin trees by the wire, a crate of what they gave (balcova.mulk.ts).
  mandalina: {
    w: 62, h: 38, ox: 0, oy: -36, sh: [30, 35, 27, 2],
    ciz: [
      ...her([14, 42], (x) => [
        ["r", x - 1, 22, 3, 13, "#7a4e34"], ["e", x, 14, 13, 12, "#2f6a3a"], ["e", x - 3, 10, 9, 8, "#3f8246"], ["e", x + 5, 15, 6, 6, "#3f8246"], ["e", x - 4, 8, 4, 3, "#58a054"],
        ...([[-8, 14], [-3, 18], [2, 11], [7, 17], [4, 6], [-5, 7], [9, 11], [0, 22]] as const).flatMap(([a, b]): Komut[] => [["r", x + a, b, 3, 3, "#ff9a2a"], ["p", x + a, b, "#ffd08a"]]),
      ]),
      ["blok", 22, 27, 13, 8, "#c08a4e"], ["r", 22, 30, 13, 1, "#8a5a34"], ...her([23, 26, 29, 32], (x) => [["r", x, 25, 3, 3, "#ff9a2a"], ["p", x, 25, "#ffd08a"]]), ["r", 56, 24, 1, 12, "#8a5a3a"], ["r", 52, 25, 9, 6, "#fff6e4"], ["r", 54, 27, 3, 3, "#ff9a2a"],
    ],
    gece: [["r", 54, 27, 3, 3, "#ffc46a"]], projektor: [[28, 14, 26, "#ffcf7a"]],
  },
  bayrak: bayrakDiregi(),
  hastane: {
    w: 200, h: 123, ox: 0, oy: 0,
    ciz: [
      ["blok", 9, 18, 182, 90, "#ead6ad"], ["blok", 133, 5, 56, 86, "#f2dab3"],
      ["blok", 8, 13, 124, 9, teal], ["harf", 13, 14, "ÜNİVERSİTE HASTANESİ", white],
      ...her([16, 34, 52, 70, 88, 106, 136, 154, 172], (x) => [
        ["blok", x - 3, x > 130 ? 5 : 22, 3, 70, "#b68f72"],
        ...her(x > 130 ? [10, 24, 38, 52, 66] : [25, 39, 53, 67], (y) => [
          ["r", x, y, 13, 8, "#478a9c"], ["r", x + 1, y + 1, 11, 6, "#8dd8df"], ["r", x + 6, y, 1, 8, "#447588"],
        ]),
      ]),
      ["blok", 19, 79, 161, 32, "#c8b59a"], ["r", 59, 84, 82, 27, "#655b50"],
      ["r", 68, 91, 64, 20, ink], ...pencereler(70, 130, 5, [92], 10, 17, steel),
      ["r", 68, 98, 63, 2, blue], ["r", 68, 102, 63, 1, red],
      ...her([57, 134], (x) => [["blok", x, 87, 8, 25, "#eddecd"]]),
      ["blok", 42, 72, 116, 17, "#03798a"], ["harf", 79, 77, "HASTANE", white], ["r", 44, 88, 112, 2, "#075168"],
      ...steps(67, 111, 65),
      ...her([12, 186], (x) => poplar(x, 108, 42)), ...flowerbed(26, 105), ...flowerbed(151, 105),
      ...her([72, 127], (x) => [["l", x, 104, x - 5, 111, white], ["r", x, 104, 1, 8, steel], ["r", x - 5, 111, 1, 8, steel]]),
    ],
    gece: [
      ...her([16, 34, 52, 70, 88, 106, 136, 154, 172], (x) => {
        const y = x <= 106 ? 26 + 14 * ((x - 16) / 18 % 3) : 11 + 14 * ((x - 136) / 18);
        return [["r", x + 1, y, 5, 6, gold], ["r", x + 7, y, 5, 6, "#ffedbb"]];
      }),
      ["r", 44, 88, 112, 1, mint],
    ],
    parlak: [[9, 13, 123, 9], [44, 75, 112, 14]], projektor: [[100, 97, 31, mint], [58, 22, 25, "#97dfff"]],
  },
  // The stone arch projects above the colonnade. Green benches and lamps stand in the shade.
  termal: {
    w: 180, h: 100, ox: 0, oy: 0,
    ciz: [
      ["tas", 5, 24, 170, 64, "#d1b799"], ["blok", 4, 21, 172, 5, "#efe1cd"],
      ...her([11, 36, 124, 149], (x) => [
        ["e", x + 10, 45, 10, 13, "#564344"], ["r", x, 45, 20, 39, "#564344"],
        ["r", x + 3, 59, 14, 25, "#745743"], ["r", x + 5, 62, 10, 10, "#503637"],
      ]),
      ["blok", 58, 12, 64, 79, "#ecdbc1"], ["blok", 56, 9, 68, 5, white],
      ["r", 62, 15, 56, 74, "#b69b82"], ["r", 64, 17, 52, 72, "#e1ccb6"], ["harf", 69, 18, "KAPLICA", "#5c413a"],
      ["e", 90, 50, 22, 23, "#574a49"], ["r", 68, 49, 44, 40, "#574a49"],
      ["r", 72, 51, 36, 37, "#765e50"], ["e", 90, 59, 13, 12, "#302933"],
      ["blok", 76, 59, 28, 29, "#bbb3a4"], ["r", 78, 61, 24, 27, ink], ["r", 89, 61, 2, 27, steel],
      ...her([80, 93], (x) => [["r", x, 63, 6, 17, "#427984"], ["r", x, 63, 2, 10, "#7db2b2"]]),
      ...steps(73, 88, 34), ...bench(23, 73, "#38794e"), ...bench(131, 73, "#367c54"),
      ...her([17, 162], (x) => [["r", x, 61, 2, 32, pine], ["e", x + 1, 60, 4, 6, white], ["r", x - 3, 54, 9, 2, pine]]),
      ...flowerbed(31, 89), ...flowerbed(126, 89),
    ],
    gece: [["r", 76, 58, 28, 1, gold], ...her([18, 163], (x) => [["e", x, 60, 4, 5, gold]])],
    parlak: [[14, 54, 9, 12], [158, 54, 9, 12], [69, 18, 42, 7]], projektor: [[17, 61, 22, gold], [162, 61, 22, gold], [90, 39, 31, "#fff0c7"]],
  },
  teleferik: {
    w: 200, h: 137, ox: 0, oy: 0,
    ciz: [
      ...her([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], (j) => {
        const x = 16 + j * 14, y = 42 + Math.round(j * 5.6);
        return [
          ["r", x - 9, y, 19, 122 - y, "#3d7248"], ["e", x, y, 13, 15, pine],
          ["e", x - 4, y - 3, 8, 10, "#5b8a42"], ["e", x + 3, y + 17, 9, 9, "#4b8341"],
          ["e", x - 5, y + 10, 5, 4, leaf],
        ];
      }),
      ["r", 17, 12, 30, 21, "#b1babf"], ["blok", 12, 10, 40, 6, ink], ["r", 22, 17, 20, 11, blue],
      ["r", 25, 4, 1, 9, ink], ["r", 32, 2, 1, 10, ink], ["r", 29, 5, 6, 1, red],
      ["govde", 99, 53, 9, 70, steel], ["blok", 94, 118, 18, 8, "#d7b9a5"],
      ...her([0, 1, 2, 3, 4, 5, 6, 7], (j) => [["r", 100, 59 + j * 7, 7, 1, ink]]),
      ["blok", 88, 49, 33, 6, steel], ["l", 32, 17, 100, 46, ink], ["l", 100, 46, 190, 91, ink],
      ["l", 27, 22, 98, 51, "#b9c6c2"], ["l", 98, 51, 187, 96, "#cad7d5"],
      ...her([91, 98, 105, 112], (x) => [["e", x, 50, 3, 3, ink], ["p", x, 50, white]]),
      ...cabin(39, 25, "#49ac43"), ...cabin(76, 36, red), ...cabin(123, 58, "#3255b1"), ...cabin(158, 80, "#f1ca28"),
      ["blok", 17, 96, 69, 35, "#cbd7d4"], ["r", 23, 108, 56, 23, ink], ...pencereler(26, 76, 4, [110], 10, 19, steel),
      ["blok", 12, 92, 79, 15, "#355f7d"], ["harf", 25, 96, "TELEFERİK", white],
      ["blok", 8, 130, 88, 4, "#c0afa2"], ...flowerbed(119, 119),
    ],
    gece: [["r", 15, 106, 74, 1, mint], ["r", 22, 17, 20, 6, gold], ["r", 29, 5, 6, 1, red]],
    parlak: [[25, 96, 55, 8], [22, 17, 20, 6], [64, 45, 24, 22], [111, 67, 24, 22], [146, 89, 24, 22]],
    projektor: [[32, 19, 19, gold], [108, 47, 16, "#8fdcff"], [52, 105, 28, mint]],
  },
  cami: {
    w: 160, h: 127, ox: 0, oy: 0,
    ciz: [
      ["blok", 14, 75, 133, 43, "#e7decb"], ["r", 14, 111, 133, 7, "#af8769"],
      ["cati", 9, 61, 143, 16, "#a64838", 22, "kiremit"], ["r", 9, 77, 143, 3, "#876e57"],
      ...minare(48, 75, 72, 1, "#f4e8d2", "#909f9e"),
      ...her([24, 50, 103, 129], (x) => [
        ["cam", x + 2, 84, 5, 8, cream], ["kemer", x, 99, 10, 13, cream],
        ...her([2, 5, 8], (d) => [["r", x + d, 104, 1, 8, ink]]),
      ]),
      ["blok", 69, 94, 22, 24, "#8c6b53"], ["r", 71, 96, 18, 22, wood], ["r", 79, 96, 2, 22, ink],
      ["r", 65, 91, 30, 4, "#92755b"], ["levha", 80, 86, "1862", "#cda665", ink],
      ...steps(69, 117, 22), ...flowerbed(9, 113), ...flowerbed(129, 113),
    ],
    gece: [["r", 39, 58, 18, 2, gold], ["r", 67, 94, 26, 1, white]],
    parlak: [[39, 58, 18, 2], [67, 94, 26, 1]], projektor: [[48, 58, 21, gold], [80, 96, 23, gold]],
  },
  evler: {
    w: 160, h: 117, ox: 0, oy: 0,
    ciz: [
      ...her([0, 1, 2], (i) => {
        const x = 5 + 50 * i, y = [17, 9, 14][i], c = ["#ce987d", "#9ac2b0", "#eac689"][i];
        return [
          ["blok", x, y, 49, 111 - y, c], ["blok", x - 2, y - 5, 53, 6, cream],
          ...her([35, 55, 75], (v) => [
            ["cam", x + 5, v - 8, 12, 12, white], ["cam", x + 27, v - 9, 15, 14, wood],
            ["korkuluk", x + 23, v, 24, "#685554"], ["blok", x + 21, v + 7, 28, 4, "#e2cfb9"],
            ["r", x + 27, v + 2, 10, 5, soil], ["e", x + 32, v + 1, 5, 3, pine], ["p", x + 30, v, red],
          ]),
          ["blok", x + 2, 87, 44, 24, ink], ["cam", x + 5, 91, 21, 15, cream],
          ["r", x + 31, 91, 12, 19, blue], ["r", x + 32, 92, 7, 11, "#6da5b0"], ["p", x + 40, 104, gold],
          ["blok", x, 84, 49, 6, i === 1 ? red : teal],
        ];
      }),
      ...flowerbed(37, 106), ...flowerbed(102, 106),
    ],
    gece: her([8, 58, 108], (x) => [["r", x, 89, 42, 1, gold]]),
    parlak: [[8, 89, 142, 1]], projektor: [[31, 92, 23, mint], [79, 92, 23, "#fb6573"], [130, 92, 23, gold]],
  },
  terminal: {
    w: 200, h: 95, ox: 0, oy: 0,
    ciz: [
      ["r", 6, 57, 188, 34, "#8b8791"], ...her([0, 1, 2, 3, 4, 5], (i) => [["r", 15 + 29 * i, 83, 14, 2, white]]),
      ...poplar(21, 70, 39), ...poplar(175, 72, 37),
      ...her([34, 74, 114], (x) => [
        ["blok", x, 31, 32, 38, "#dfdfd8"], ["r", x + 2, 38, 28, 17, blue], ["r", x + 4, 39, 7, 12, "#72bfdf"],
        ["r", x + 15, 38, 2, 17, ink], ["r", x + 5, 33, 22, 4, ink], ["r", x + 8, 34, 15, 1, gold],
        ["r", x + 1, 58, 30, 2, teal], ["r", x + 3, 62, 5, 2, white], ["r", x + 23, 62, 5, 2, white],
        ["r", x + 3, 68, 6, 3, ink], ["r", x + 23, 68, 6, 3, ink],
      ]),
      ...her([7, 148], (x) => [
        ["blok", x, 46, 44, 33, white], ["blok", x - 3, 42, 50, 5, blue],
        ...her([5, 24], (d) => [["cam", x + d, 51, 14, 15, steel], ["r", x + d, 59, 14, 1, steel]]),
        ["r", x, 75, 44, 4, blue],
      ]),
      ["r", 53, 65, 4, 18, ink], ["r", 53, 65, 55, 3, red], ...her([57, 69, 81, 93], (x) => [["r", x, 65, 6, 3, white]]),
      ["r", 132, 57, 2, 27, ink], ["e", 133, 57, 6, 6, blue], ["r", 129, 56, 8, 2, white], ["l", 134, 54, 137, 57, white], ["l", 137, 57, 134, 60, white],
      ["r", 69, 23, 3, 48, steel], ["r", 123, 23, 3, 48, steel], ["levha", 97, 20, "ÜÇKUYULAR", blue, white],
    ],
    gece: [...her([10, 151], (x) => [["r", x, 47, 38, 1, mint]]), ["r", 56, 64, 2, 2, red]],
    parlak: [[64, 14, 66, 12], [10, 47, 38, 1], [151, 47, 38, 1]],
    projektor: [[31, 51, 20, gold], [169, 51, 20, gold], [97, 20, 25, mint]],
  },
  // The double row of poplars frames the long, straight gravel walk.
  orman: {
    w: 180, h: 112, ox: 0, oy: 0,
    ciz: [
      ["e", 90, 86, 86, 22, "#6f974c"],
      ...Array.from({ length: 34 }, (_, j): Komut => ["r", 81 - j, 76 + j, 18 + 2 * j, 1, j % 5 ? "#c0a988" : "#b19b80"]),
      ...her([-1, 1], (s) => her([0, 1, 2, 3, 4], (j) => {
        const x = 90 + s * (19 + 13 * j), y = 76 + j * 6;
        return [
          ["e", x, y, 12, 4, "#4f793d"], ...poplar(x, y, 36 + j * 10),
          ["r", x - 3, y + 1, 4, 1, leaf], ["p", x + 2, y + 2, gold],
        ];
      })),
      ...bench(27, 87, wood), ...bench(129, 88, wood),
      ["r", 21, 59, 2, 36, ink], ["r", 157, 59, 2, 36, ink],
      ...her([22, 158], (x) => [["e", x, 58, 4, 6, white], ["r", x - 4, 53, 8, 2, ink]]),
      ...her([68, 111], (x) => [["blok", x, 98, 3, 10, wood], ["r", x, 99, 3, 2, white]]),
    ],
    gece: her([22, 158], (x) => [["e", x, 58, 4, 5, gold]]),
    parlak: [[18, 54, 8, 10], [154, 54, 8, 10]], projektor: [[22, 62, 23, gold], [158, 62, 23, gold]],
  },
  iskele: {
    w: 175, h: 59, ox: 0, oy: -46,
    ciz: [
      ["blok", 4, 43, 167, 9, "#877d77"], ["r", 6, 44, 163, 1, white], ["r", 6, 52, 163, 1, "#628d9f"],
      ["blok", 20, 22, 135, 22, "#ebdcc0"],
      ...her([10, 115], (x) => [
        ["blok", x, 13, 50, 31, white], ["cati", x - 2, 7, 54, 8, "#a19b92", 10, "arduvaz"],
        ...her([5, 26], (d) => [["kemer", x + d, 15, 17, 12, cream], ["cam", x + d, 33, 17, 8, steel]]),
        ["r", x, 29, 50, 3, teal], ["korkuluk", x + 1, 23, 47, "#738894"],
      ]),
      ["cati", 54, 13, 67, 10, "#989691", 9, "arduvaz"], ["levha", 87, 22, "ÜÇKUYULAR", cream, ink],
      ["r", 74, 34, 27, 10, ink], ["r", 87, 34, 1, 10, steel],
      ...her([9, 37, 66, 99, 128, 153], (x) => [
        ["r", x, 45, 12, 6, ink], ["r", x + 3, 46, 6, 2, "#555155"], ["r", x + 4, 54, 9, 1, "#93d5d7"],
      ]),
      ...her([25, 142], (x) => [
        ["r", x, 44, 9, 2, ink], ["blok", x + 2, 39, 5, 6, "#db8d34"], ["blok", x, 38, 9, 3, gold],
      ]),
    ],
    gece: [["r", 74, 34, 27, 1, mint], ...her([12, 116], (x) => [["r", x, 29, 46, 1, gold]])],
    parlak: [[58, 21, 59, 12], [12, 29, 46, 1], [116, 29, 46, 1]], projektor: [[87, 31, 25, gold], [30, 34, 14, mint], [142, 34, 14, mint]],
  },
  // The car ferry has two ramps, an open deck and a long blue sweep down each side.
  feribot: {
    w: 220, h: 94, ox: 0, oy: -79,
    ciz: [
      ["e", 109, 79, 103, 4, "#345670"], ["r", 14, 61, 192, 18, blue], ["r", 10, 48, 200, 20, white],
      ["r", 25, 38, 170, 24, ink],
      ...her([28, 63, 100, 139, 171], (x) => [
        ["blok", x, 52, 24, 9, x % 2 ? "#c34542" : steel], ["r", x + 5, 48, 13, 5, white], ["r", x + 7, 49, 9, 4, blue],
        ["e", x + 5, 61, 3, 3, ink], ["e", x + 19, 61, 3, 3, ink],
      ]),
      ["blok", 22, 28, 176, 17, white], ...pencereler(29, 191, 13, [32], 10, 8, steel),
      ["r", 17, 43, 185, 4, white], ...her([24, 56, 93, 127, 161, 193], (x) => [["r", x, 46, 4, 20, white]]),
      ...her([29, 157], (x) => [
        ["blok", x, 17, 34, 11, white], ["r", x + 3, 19, 28, 6, ink], ["r", x + 5, 19, 7, 6, "#72bfdf"],
        ["r", x - 2, 16, 38, 2, steel], ["r", x + 16, 4, 2, 12, white], ["r", x + 10, 9, 14, 1, steel],
      ]),
      ...bayrak(101, 28, 25),
      ...her([0, 1, 2, 3, 4], (d) => [
        ["l", 65, 28 + d, 117, 37 + d, blue], ["l", 117, 37 + d, 176, 68 + d, blue],
        ["l", 5 + d, 43, 15 + d, 75, blue], ["l", 214 - d, 43, 204 - d, 75, blue],
      ]),
      ["r", 15, 70, 190, 2, "#3890cc"], ["r", 14, 77, 192, 2, ink],
      ...her([12, 43, 68, 102, 124, 157, 182], (x) => [["r", x, 81, 24, 1, white], ["r", x + 8, 84 + x % 3, 11, 1, "#8cd3e1"]]),
    ],
    gece: [
      ["r", 25, 43, 170, 1, mint], ["r", 10, 50, 4, 2, red], ["r", 205, 50, 4, 2, "#38ff9c"],
      ...her([33, 162], (x) => [["r", x, 19, 24, 4, gold], ["r", x, 84, 28, 1, "#ffca92"], ["r", x + 5, 89, 10, 1, gold]]),
    ],
    parlak: [[25, 43, 170, 1], [33, 19, 24, 4], [162, 19, 24, 4]], projektor: [[45, 28, 26, gold], [174, 28, 26, gold], [110, 63, 33, mint]],
  },
  bisiklet: {
    w: 78, h: 41, ox: 0, oy: -38, sh: [39, 37, 35, 2],
    ciz: [
      ...her([17, 61], (x) => [
        ["e", x, 26, 12, 12, ink], ["e", x, 26, 10, 10, steel], ["e", x, 26, 9, 9, "#739155"],
        ...her([-5, 0, 5], (d) => [["l", x - d, 18, x + d, 34, "#b9c8c3"], ["l", x - 8, 26 - d, x + 8, 26 + d, "#b9c8c3"]]),
        ["e", x, 26, 2, 2, ink],
      ]),
      ...her([0, 1], (d) => [
        ["l", 17, 26 + d, 28, 12 + d, teal], ["l", 17, 26 + d, 37, 29 + d, teal], ["l", 26, 8 + d, 37, 29 + d, teal],
        ["l", 36, 23 + d, 52, 14 + d, teal], ["l", 37, 29 + d, 54, 17 + d, teal], ["l", 49, 6 + d, 61, 26 + d, ink],
      ]),
      ["blok", 20, 5, 13, 4, wood], ["r", 46, 5, 9, 2, ink], ["r", 46, 5, 2, 4, ink],
      ["e", 37, 29, 4, 4, ink], ["l", 37, 29, 41, 34, white], ["r", 39, 34, 6, 2, ink],
      ["blok", 55, 5, 13, 10, soil], ["r", 54, 5, 15, 2, cream], ["r", 56, 10, 11, 1, gold],
      ["r", 10, 12, 12, 2, wood], ["r", 65, 14, 3, 2, gold],
    ],
    gece: [["r", 65, 14, 3, 2, white], ["r", 10, 12, 3, 2, red]], parlak: [[65, 14, 3, 2], [10, 12, 3, 2]],
  },
  piknik: {
    w: 118, h: 51, ox: 0, oy: -48, sh: [59, 46, 55, 3],
    ciz: [
      ...her([17, 65], (x) => [
        ...her([0, 1, 2, 3], (j) => [["l", x + j, 21, x + 28 + j, 46, wood], ["l", x + j, 46, x + 28 + j, 21, soil]]),
      ]),
      ["blok", 8, 19, 100, 9, "#bd7042"], ["blok", 5, 33, 107, 6, "#a96941"],
      ["r", 27, 18, 46, 12, white], ...her([29, 37, 45, 53, 61, 69], (x) => [["r", x, 18, 3, 12, red]]),
      ...her([20, 26], (y) => [["r", 27, y, 46, 2, "#ed8a75"]]),
      ["blok", 20, 6, 9, 15, pine], ["r", 21, 5, 7, 3, white], ["r", 22, 9, 1, 10, leaf],
      ["e", 47, 18, 11, 3, white], ["e", 46, 16, 9, 4, soil], ["e", 46, 16, 4, 2, cream],
      ["e", 87, 11, 9, 7, wood], ["e", 87, 11, 7, 5, leaf], ["blok", 74, 10, 26, 12, "#ca853e"],
      ...her([76, 81, 86, 91, 96], (x) => [["r", x, 11, 1, 10, gold]]), ["r", 74, 14, 26, 2, wood],
    ],
    gece: [["r", 21, 5, 7, 1, gold]], projektor: [[42, 20, 22, "#ffc071"]],
  },
  bahce: {
    w: 95, h: 58, ox: 0, oy: -55, sh: [47, 53, 44, 3],
    ciz: [
      ["r", 46, 5, 3, 47, wood], ["alinlik", 9, 4, 76, 19, teal], ["alinlik", 29, 4, 36, 19, white],
      ...her([10, 22, 34, 46, 58, 70], (x) => [["blok", x, 22, 12, 5, x % 4 === 2 ? teal : white]]),
      ...bench(5, 38, soil), ...bench(63, 38, soil),
      ["e", 47, 42, 20, 6, wood], ["e", 47, 40, 20, 5, cream], ["r", 37, 51, 21, 3, wood],
      ...her([37, 56], (x) => [
        ["e", x, 41, 6, 2, white], ["r", x - 2, 34, 5, 7, "#91252a"], ["r", x - 3, 33, 7, 2, white], ["p", x, 36, gold],
      ]),
      ...her([15, 39, 63, 76], (x) => [["e", x, 28, 2, 3, gold]]),
    ],
    gece: her([15, 39, 63, 76], (x) => [["e", x, 28, 2, 3, white]]),
    parlak: [[12, 25, 68, 7]], projektor: [[32, 29, 22, gold], [66, 29, 22, gold]],
  },
  palmiye: {
    w: 48, h: 86, ox: 0, oy: -85, sh: [24, 82, 13, 3],
    ciz: [
      ["govde", 20, 23, 8, 60, "#916243"],
      ...her([30, 35, 40, 45, 50, 55, 60, 65, 70], (y) => [["l", 20, y, 27, y + 3, wood], ["l", 20, y + 3, 26, y, soil]]),
      ...her([-1, 1], (s) => [
        ...her([4, 12, 23], (y) => [
          ["l", 24, 23, 24 + 12 * s, y, pine], ["l", 24 + 12 * s, y, 24 + 21 * s, y + 8, pine],
          ...her([4, 6, 8, 10, 12, 14, 16, 18], (d) => {
            const h = d < 12 ? 23 + Math.round((y - 23) * d / 12) : y + d - 12;
            return [["l", 24 + d * s, h, 24 + (d + 3) * s, h + 8, pine], ["l", 24 + d * s, h, 24 + (d + 1) * s, h + 6, leaf]];
          }),
        ]),
        ["e", 24 + s * 3, 27, 3, 5, wood],
      ]),
      ["blok", 16, 80, 16, 3, soil],
    ],
    gece: [["r", 21, 34, 1, 45, "#d8bc77"]], projektor: [[24, 24, 22, "#89ec82"]],
  },
  dolmus: dolmus("#378eac"),
};
