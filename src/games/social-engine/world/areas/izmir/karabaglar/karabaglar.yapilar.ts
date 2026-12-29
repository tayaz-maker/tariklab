// Karabağlar. The same upholstery is on the workshop bench and in the windows along Yeşillik Caddesi.
import type { Komut, Resim } from "../../../plan.ts";
import { dolmus, her, minare, pencereler } from "../../ortak.yapilar.ts";
import { ev } from "../evler.yapilar.ts";

const ink = "#251e33", teal = "#147779", blue = "#2c5599", sky = "#83d1dc", frost = "#73faff";
const white = "#fffaed", gold = "#ffcb6c", cream = "#e9c8a2", oak = "#b47446", wood = "#724231";
const red = "#c53432", pine = "#34593c", lime = "#94aa5c", steel = "#8796a4";
const steps = (x: number, y: number, w: number): Komut[] =>
  her([0, 2, 4, 6, 8, 10], (i) => [["r", x - i, y + i, w + i * 2, 2, "#947668"], ["r", x - i, y + i, w + i * 2, 1, "#f1ddc4"]]);
const olive = (x: number, y: number): Komut[] => [
  ["r", x - 3, y - 32, 7, 33, wood], ["r", x - 3, y - 12, 7, 13, "#d9c9b5"],
  ...her([-1, 1], (s) => her([0, 1, 2], (i) => [["l", x + i, y - 16, x + i + 11 * s, y - 40, wood]])),
  ["e", x - 9, y - 38, 14, 13, pine], ["e", x + 9, y - 36, 13, 15, pine], ["e", x + 3, y - 49, 14, 13, "#55764e"],
  ["e", x - 10, y - 41, 13, 10, "#68824f"], ["e", x - 4, y - 51, 10, 8, lime],
  ["e", x + 12, y - 37, 8, 9, "#708e5b"], ["e", x - 15, y - 40, 5, 5, lime],
  ...her([-14, -8, -5, 0, 5, 10, 14], (d) => [["e", x + d, y - 43 + d % 7, 1, 2, "#2b3831"]]),
];
const bush = (x: number, y: number): Komut[] => [
  ["e", x, y, 11, 5, pine], ["e", x - 3, y - 3, 7, 5, "#718c48"],
  ...her([-6, -2, 3, 8], (d) => [["e", x + d, y - 2 + d % 3, 2, 2, d % 3 ? "#f7a054" : white]]),
];
const legs = (x: number, y: number, w: number): Komut[] =>
  her([x, x + w - 3], (u) => [["r", u, y, 3, 5, wood], ["r", u, y + 3, 3, 1, gold]]);
const couch = (x: number, y: number, c: string): Komut[] => [
  ...legs(x + 2, y + 15, 38), ["blok", x + 3, y, 36, 15, c],
  ...her([5, 21], (d) => [["blok", x + d, y + 1, 16, 10, c], ["p", x + d + 7, y + 5, gold]]),
  ["blok", x, y + 10, 42, 7, c], ["blok", x, y + 7, 6, 10, c], ["blok", x + 36, y + 7, 6, 10, c],
  ["r", x + 6, y + 14, 30, 1, "#6f4145"],
];

export const YAPILAR: Record<string, Resim> = {
  evEczane: ev("modern", 4, 2, 0, "EKRU", "drug"),
  evTerzi: ev("yamac", 4, 2, 1, "ÇARK", "cloth"),
  evMuhtar: ev("yamac", 5, 2, 2, "MUHTAR", "plain"),
  evSogus: ev("sakiz", 5, 2, 1, "ÇATAL", "food"),
  evSanayi: ev("han", 4, 2, 1, "MİL", "tools"),
  evNakliye: ev("elli", 9, 4, 1, "ÇİFT HALAT", "plain"),
  evKarakol: ev("elli", 6, 3, 0, "POLİS", "plain"),
  evBerber: ev("yamac", 4, 2, 2, "MAKAS", "hair"),
  evBoya: ev("han", 8, 4, 1, "ALACA", "tools"),
  evFirin: ev("elli", 5, 2, 2, "TEKNE", "bread"),
  evIp: ev("han", 4, 2, 0, "ÇÖZGÜ", "cloth"),
  evCam: ev("elli", 5, 2, 0, "SIRÇA", "plain"),
  evDepo: ev("modern", 8, 4, 1, "YAN KAPI", "plain"),
  // The route card and the departure times share the deep blue backing at Bozyaka.
  bozyakaSaat: {
    w: 66, h: 44, ox: 0, oy: -44, sh: [33, 40, 31, 3],
    ciz: [
      ["r", 4, 10, 58, 27, blue], ["r", 7, 12, 53, 22, "#6591ac"],
      ...her([10, 24], (x) => [
        ["r", x, 13, 12, 19, "#477ba0"], ["l", x + 1, 21, x + 7, 15, sky],
        ["l", x + 4, 22, x + 10, 16, "#93cbdb"], ["r", x, 24, 12, 1, cream],
      ]),
      ...her([4, 58], (x) => [["blok", x, 8, 4, 33, "#1d5394"], ["r", x - 1, 40, 6, 2, ink]]),
      ["blok", 38, 13, 18, 20, white], ["r", 40, 15, 14, 3, red],
      ...her([20, 23, 26, 29], (y) => [["r", 41, y, 3, 1, ink], ["r", 46, y, 7 - y % 3, 1, blue]]),
      ...her([11, 32], (x) => [["r", x, 34, 3, 8, ink]]),
      ["blok", 9, 30, 27, 7, wood], ...her([30, 33], (y) => [["r", 10, y, 25, 2, oak]]),
      ["blok", 2, 4, 62, 8, "#195eae"], ["r", 7, 2, 52, 3, "#4898cc"],
      ["r", 6, 12, 53, 1, "#9acde8"], ["r", 6, 5, 29, 10, ink],
      ["harf", 8, 5, "09:20", gold], ...her([39, 45, 51, 57], (x) => [["r", x, 7, 3, 1, white], ["r", x, 9, 2, 1, sky]]),
    ],
    gece: [["r", 36, 12, 23, 1, frost], ["r", 11, 14, 21, 1, frost]],
    parlak: [[6, 4, 54, 11], [39, 14, 16, 18]], projektor: [[30, 24, 30, "#85cbff"]],
  },
  // The deep Üçyol shaft: red handrails and a blue lintel between low concrete walls.
  ucyolYuruyen: {
    w: 49, h: 43, ox: 0, oy: -43, sh: [24, 40, 23, 2],
    ciz: [
      ["blok", 2, 15, 25, 23, "#aca29d"], ["blok", 26, 21, 20, 19, steel],
      ["r", 4, 14, 22, 2, white], ["r", 5, 18, 16, 1, "#897e7d"],
      ...her([6, 14, 22], (x) => [["r", x, 5, 2, 10, steel], ["r", x, 6, 1, 8, white]]),
      ["r", 4, 4, 22, 2, "#627780"], ["r", 4, 4, 21, 1, white], ["r", 6, 10, 18, 1, steel],
      ["r", 5, 22, 38, 18, ink], ["r", 5, 23, 36, 1, "#393858"],
      ...her([0, 1, 2, 3, 4], (i) => {
        const y = 25 + 3 * i, w = 8 + 2 * i, shade = ["#505066", "#696d7b", "#7b8591", "#94a3ab", "#cbd0ce"][i];
        return [
          ["r", 8 - i, y, w, 2, shade], ["r", 25, y, w, 2, shade],
          ["r", 8 - i, y, 1, 2, gold], ["r", 24 + w, y, 1, 2, gold],
        ];
      }),
      ...her([0, 1, 2], (i) => {
        const x = 6 + 14 * i, end = 2 + 20 * i;
        return [
          ["l", x, 23, end, 39, "#202132"], ["l", x + 1, 23, end + 1, 39, "#ed4639"],
          ["l", x + 2, 23, end + 2, 39, steel], ["r", end, 38, 3, 3, ink],
        ];
      }),
      ["blok", 2, 20, 43, 4, blue], ["r", 6, 23, 34, 1, white],
      ...her([7, 25], (x) => [["r", x, 40, 14, 1, gold]]),
    ],
    gece: [["r", 6, 20, 20, 1, "#709bd1"], ["r", 7, 23, 32, 1, white], ["p", 4, 37, frost], ["p", 43, 37, frost]],
    isiyan: true, projektor: [[20, 28, 24, "#ffca83"]],
  },
  // Cobalt edging, the arched gate and tiled minaret of Yeşilyurt Merkez.
  cami: {
    w: 160, h: 141, ox: 0, oy: 0,
    ciz: [
      ["kubbe", 69, 63, 39, 33, "#a2adae"], ["r", 69, 22, 1, 9, gold], ["e", 69, 27, 2, 2, gold],
      ...her([23, 112], (x) => [["kubbe", x, 65, 15, 12, "#a5b1c1"]]),
      ["blok", 10, 62, 125, 68, "#eae4d9"], ["r", 9, 62, 127, 3, blue],
      ...her([11, 128], (x) => [["r", x, 64, 4, 64, blue]]),
      ...pencereler(18, 123, 6, [76], 11, 21, "#89869a", "kemer"),
      ...her([18, 36, 102, 118], (x) => [["kemer", x, 103, 9, 20, steel]]),
      ["harf", 50, 67, "MERKEZ", blue], ["blok", 52, 95, 46, 30, white], ["alinlik", 49, 85, 52, 12, cream],
      ["r", 52, 97, 46, 3, blue], ...pencereler(56, 95, 4, [101], 7, 19, blue),
      ...minare(141, 119, 116, 1, "#dfded9", "#9eacaf"),
      ["tas", 131, 90, 19, 39, "#d5d2d1"], ["blok", 129, 89, 23, 4, blue],
      ["tas", 6, 123, 148, 11, "#e6dacd"], ["r", 6, 121, 148, 3, blue],
      ["e", 80, 120, 17, 12, blue], ["r", 63, 120, 34, 15, blue], ["e", 80, 121, 12, 9, teal],
      ["r", 68, 121, 24, 14, ink], ...her([-2, -1, 0, 1, 2], (d) => [["l", 80, 121, 80 + 5 * d, 112 + Math.abs(d) * 2, sky]]),
      ["r", 79, 121, 2, 14, steel], ["blok", 60, 134, 40, 4, cream], ...bush(24, 132), ...bush(139, 132),
    ],
    gece: [["r", 132, 58, 18, 2, gold], ["r", 9, 62, 120, 2, "#699bff"], ["r", 68, 120, 24, 1, frost]],
    parlak: [[132, 58, 18, 2], [9, 62, 120, 2], [68, 120, 24, 1]],
    projektor: [[141, 56, 24, gold], [80, 116, 26, "#79ccff"], [67, 55, 34, "#a1b6ff"]],
  },
  // The fluted grey towers over the low outpatient wing.
  hastane: {
    w: 200, h: 143, ox: 0, oy: 0,
    ciz: [
      ["blok", 41, 17, 118, 106, "#8795a0"], ["blok", 65, 9, 75, 14, "#b5c3ce"], ["r", 78, 6, 31, 5, steel],
      ...her([44, 108], (x) => [
        ["blok", x, 12, 47, 103, "#bcc8cb"],
        ...her([0, 1, 2, 3], (d) => [
          ["r", x + 10 * d + 4, 15, 8, 96, "#2b485d"], ["r", x + 10 * d + 5, 15, 3, 96, "#617e8d"],
          ...her([22, 33, 44, 55, 66, 77, 88], (y) => [["r", x + 10 * d + 3, y, 10, 2, "#e6ded0"]]),
        ]),
      ]),
      ["blok", 92, 5, 16, 112, "#d7d7d0"], ["r", 99, 6, 3, 105, steel],
      ...her([5, 136], (x) => [
        ["blok", x, 84, 59, 47, "#b9b9af"], ["r", x, 84, 59, 3, white],
        ...pencereler(x + 4, x + 54, 5, [91, 103, 115], 8, 9, steel),
      ]),
      ["blok", 64, 88, 72, 41, "#c6cec9"], ["r", 76, 108, 48, 22, ink],
      ...pencereler(81, 119, 3, [110], 11, 18, steel), ["r", 80, 117, 40, 1, red],
      ["blok", 58, 96, 84, 13, "#3a606f"], ["harf", 73, 99, "YEŞİLYURT", white],
      ["levha", 165, 96, "ACİL", red, white], ["r", 154, 110, 22, 20, ink], ["r", 164, 110, 2, 19, steel],
      ...steps(80, 129, 40), ...olive(26, 134), ...bush(140, 131), ...bush(185, 131),
    ],
    gece: [
      ...her([48, 68, 112, 132], (x) => her([19, 37, 59, 82], (y) => [["r", x + (y === 37 ? 10 : 0), y, 6, 3, "#ffdc8b"]])),
      ["r", 59, 108, 81, 1, frost], ["r", 154, 111, 22, 1, red],
    ],
    parlak: [[59, 96, 81, 13], [145, 98, 40, 14]], projektor: [[99, 108, 31, frost], [165, 109, 21, "#ff596a"]],
  },
  // Bozyaka: a tall plain base, two galleries and turquoise doors above street level.
  sevgi: {
    w: 160, h: 140, ox: 0, oy: 0,
    ciz: [
      ["r", 92, 32, 1, 8, gold], ["kubbe", 92, 57, 30, 19, "#60755b"], ["govde", 62, 57, 60, 12, "#cfab88"],
      ...pencereler(68, 115, 7, [59], 4, 6, cream, "kemer"),
      ...her([50, 131], (x) => [["kubbe", x, 69, 15, 10, "#4b6958"]]),
      ["blok", 22, 67, 125, 59, "#c8aba2"], ["r", 21, 67, 127, 2, "#768170"],
      ...her([47, 74, 101, 128], (x) => [
        ["e", x, 83, 12, 14, "#996c5a"], ["r", x - 12, 83, 24, 36, "#996c5a"],
        ["e", x, 83, 10, 12, "#d6b9ad"], ["r", x - 10, 83, 20, 36, "#d6b9ad"],
        ...her([x - 7, x + 2], (d) => [["kemer", d, 78, 5, 12, cream], ["kemer", d, 99, 5, 12, cream]]),
      ]),
      ...minare(22, 111, 109, 2, "#e9d8bb", "#709987"),
      ["tas", 11, 95, 23, 34, "#c3ced3"], ["blok", 9, 94, 27, 4, steel],
      ["blok", 63, 91, 34, 33, "#bc927e"], ["r", 67, 98, 26, 23, ink],
      ...her([67, 86], (x) => [["blok", x, 97, 7, 25, "#36b3a1"], ["r", x + 2, 99, 3, 11, "#215752"]]),
      ["r", 60, 93, 40, 3, pine], ...steps(66, 121, 28),
      ...her([-1, 1], (s) => [["l", 80 + s * 14, 112, 80 + s * 26, 124, teal], ["r", 80 + s * 26, 124, 1, 9, teal]]),
      ...bush(36, 129), ...bush(139, 129),
    ],
    gece: [...her([57, 77], (y) => [["r", 13, y, 18, 2, gold]]), ["r", 67, 97, 26, 1, gold]],
    parlak: [[13, 57, 18, 2], [13, 77, 18, 2], [67, 97, 26, 1]], projektor: [[22, 63, 23, gold], [80, 98, 24, "#6cffdc"]],
  },
  mobilya: {
    w: 200, h: 113, ox: 0, oy: 0,
    ciz: [
      ...her([0, 1, 2], (i) => {
        const x = 5 + i * 64, y = 6 + 5 * i, c = [blue, "#83334d", teal][i];
        return [
          ["blok", x, y, 62, 107 - y, "#e9dcc9"], ["blok", x + 4, y - 3, 53, 4, "#c6b29b"],
          ...pencereler(x + 6, x + 55, 3, [y + 5, y + 23], 12, 13, cream),
          ...her([1, 21, 40, 58], (j) => [["blok", x + j, y + 1, 4, 55 - y, white]]),
          ["blok", x - 1, 55, 64, 20, c], ["r", x + 2, 58, 57, 1, gold],
          ["harf", x + 10, 62, ["KOLTUK", "BAŞLIK", "DÖŞEME"][i], white],
          ["blok", x + 1, 75, 60, 32, ink], ["r", x + 4, 77, 42, 27, "#344653"], ...couch(x + 4, 83, [red, "#a8724b", "#247a7f"][i]),
          ["blok", x + 49, 78, 10, 28, steel], ["r", x + 50, 80, 7, 20, "#28404d"], ["p", x + 56, 95, gold],
          ["r", x + 2, 105, 57, 2, white],
        ];
      }),
    ],
    gece: her([7, 71, 135], (x) => [["r", x, 58, 57, 1, gold], ["r", x + 2, 77, 42, 1, frost]]),
    parlak: [[5, 58, 188, 12], [9, 77, 42, 1], [73, 77, 42, 1], [137, 77, 42, 1]],
    projektor: [[30, 80, 25, "#f97868"], [97, 80, 25, gold], [159, 80, 25, frost]],
  },
  // The chair is still clamped to the bench. Offcuts lean against the rolling shutter.
  usta: {
    w: 160, h: 103, ox: 0, oy: 0,
    ciz: [
      ["tugla", 7, 21, 146, 74, "#b76543"], ["cati", 4, 6, 152, 17, "#6d6867", 8, "arduvaz"],
      ["r", 11, 39, 136, 56, ink], ["r", 14, 43, 80, 49, "#674334"],
      ...her([17, 25, 33, 41], (x) => [["blok", x, 49 + x % 7, 7, 37, x % 3 ? oak : cream]]),
      ["r", 96, 42, 50, 52, steel], ...her([45, 51, 57, 63, 69, 75, 81, 87], (y) => [["r", 96, y, 50, 1, "#566270"]]),
      ...her([0, 1, 2, 3], (i) => [["l", 120 + i, 95, 129 + i, 53, oak], ["l", 130 + i, 95, 134 + i, 63, wood]]),
      ["blok", 10, 23, 140, 16, "#4c332d"], ["harf", 30, 27, "ÜÇ AYAK MARANGOZ", cream], ["r", 12, 38, 136, 2, wood],
      ["r", 66, 39, 1, 8, ink], ["alinlik", 56, 46, 21, 6, pine], ["e", 66, 52, 3, 2, gold],
      ["blok", 36, 80, 76, 7, oak], ...her([40, 102], (x) => [["blok", x, 86, 7, 12, wood]]),
      ...her([59, 76], (x) => [["blok", x, 58, 3, 22, oak]]), ["blok", 59, 59, 20, 4, cream], ["blok", 56, 69, 26, 3, oak],
      ["r", 81, 69, 2, 18, steel], ["r", 78, 69, 6, 2, red], ["r", 79, 87, 5, 2, red],
      ["blok", 89, 75, 14, 5, cream], ["r", 93, 72, 6, 3, wood],
      ...her([36, 51, 65, 74, 81, 95], (x) => [["l", x, 93 + x % 4, x + 4, 96 + x % 3, cream]]),
    ],
    gece: [["e", 66, 52, 4, 2, white], ["r", 13, 38, 134, 1, gold]],
    parlak: [[30, 27, 100, 8], [62, 50, 8, 4]], projektor: [[66, 59, 39, gold], [107, 34, 20, "#ffab6f"]],
  },
  yamac: {
    w: 200, h: 118, ox: 0, oy: 0,
    ciz: [
      ["e", 99, 67, 91, 46, "#82774c"], ["e", 124, 44, 51, 33, "#667242"],
      ...her([0, 1, 2], (i) => her([0, 1, 2, 3], (j) => {
        const x = 9 + j * 44 + (i % 2) * 9, y = 10 + i * 29 + (j === 0 ? 9 : 0) + (i + j) % 3 * 4;
        const c = ["#ddb279", "#d0937b", "#d9d7b8", "#90aaa1", "#e4cb97"][(i + 2 * j) % 5];
        return [
          ["blok", x, y, 42, 31, c], ["r", x, y + 27, 42, 5, "#9f7c6a"], ["r", x - 1, y - 2, 44, 3, white],
          ["blok", x + 23, y - 7, 12, 6, steel], ["r", x + 36, y - 9, 1, 8, ink],
          ["cam", x + 5, y + 7, 11, 12, wood], ["cam", x + 19, y + 7, 7, 12, wood],
          ["blok", x + 30, y + 6, 10, 23, teal], ["r", x + 32, y + 8, 6, 7, sky], ["p", x + 38, y + 19, gold],
          ["korkuluk", x + 2, y + 17, 26, steel],
        ];
      })),
      ...olive(29, 109), ...bush(177, 107), ["l", 24, 33, 100, 48, ink], ["l", 100, 48, 178, 31, ink],
      ...her([60, 72, 82, 92, 107, 119, 131], (x) => {
        const y = 48 - Math.round(Math.abs(x - 100) / 5);
        return [["r", x, y, 7, 8 + x % 5, x % 2 ? sky : white], ["r", x, y + 1, 7, 1, x % 2 ? blue : red]];
      }),
    ],
    gece: [["r", 38, 78, 11, 1, gold], ["r", 83, 87, 11, 1, gold]],
    parlak: [[38, 78, 11, 1], [83, 87, 11, 1]], projektor: [[87, 88, 23, gold], [156, 84, 21, "#fca77a"]],
  },
  // Only a length of wall and the minaret base remain. Open sky between them, wire guards on the masonry.
  yikik: {
    w: 160, h: 96, ox: 0, oy: 0,
    ciz: [
      ["e", 79, 76, 76, 17, "#b09a76"], ["r", 15, 61, 129, 17, "#81724a"], ...olive(87, 72),
      ...her([0, 1, 2, 3, 4, 5], (j) => {
        const x = 11 + j * 9, y = 18 + 3 * j;
        return [["tas", x, y, 10, 67 - y, ["#a58266", "#c1aa8e", "#b2967b"][j % 3]], ["r", x + 1, y - 3, 6, 4, "#baa78d"]];
      }),
      ...her([28, 47], (x) => [["r", x, 37, 6, 15, "#4f3c31"], ["r", x - 1, 35, 8, 2, "#dfbc99"]]),
      ["almasik", 116, 24, 29, 42, "#95735b", "#7f4b3f"], ["tas", 122, 16, 23, 11, "#87684f"],
      ...her([12, 112], (x) => [
        ...her([0, 5, 10, 15, 20, 25, 30, 35], (d) => [["r", x + d, 10, 1, 57, "#675c56"]]),
        ...her([12, 21, 30, 39, 48, 57], (y) => [["r", x, y, 36, 1, "#69564f"]]),
        ["r", x, 9, 2, 58, ink], ["r", x + 35, 9, 2, 58, ink], ["r", x, 9, 36, 2, ink],
      ]),
      ["tas", 9, 64, 141, 11, "#c8b99f"], ["r", 55, 64, 29, 12, "#8f8278"],
      ...her([0, 3, 6], (i) => [["r", 55 - i, 66 + i, 29 + 2 * i, 1, cream]]),
      ...her([20, 36, 51, 89, 103, 125], (x) => [["e", x, 81 + x % 6, 6, 3, "#966e55"], ["e", x - 1, 79 + x % 6, 5, 2, cream]]),
      ...bush(141, 77),
    ],
    gece: [["r", 55, 73, 30, 1, gold]], parlak: [[55, 73, 30, 1]], projektor: [[37, 59, 30, "#ffbd70"], [132, 52, 27, "#f49c63"]],
  },
  pazar: {
    w: 116, h: 51, ox: 0, oy: -48, sh: [58, 46, 52, 3],
    ciz: [
      ...her([8, 104], (x) => [["r", x, 7, 3, 40, wood]]), ["blok", 4, 5, 108, 13, cream],
      ...her([5, 23, 41, 59, 77, 95], (x) => [
        ["r", x, 5, 9, 13, "#b94532"], ["e", x + 4, 17, 4, 3, red], ["e", x + 13, 17, 4, 3, white],
      ]),
      ...her([0, 1, 2, 3], (i) => {
        const x = 8 + 25 * i;
        return [
          ["blok", x, 29, 25, 17, oak], ["r", x + 1, 30, 22, 9, wood],
          ...her([4, 9, 14, 19], (d) => her([27, 31, 35], (y) => [
            ["e", x + d, y, 3, 3, [red, "#65ae50", "#f6b843", "#7a4178"][i]], ["p", x + d - 1, y - 2, cream],
          ])),
          ["r", x + 1, 39, 23, 2, cream], ["r", x + 7, 37, 10, 7, white], ["r", x + 9, 40, 6, 1, ink],
        ];
      }),
    ],
    gece: her([16, 58, 99], (x) => [["e", x, 20, 2, 3, gold]]),
    parlak: [[13, 18, 89, 6]], projektor: [[16, 21, 19, gold], [58, 21, 19, gold], [99, 21, 19, gold]],
  },
  saha: {
    w: 136, h: 68, ox: 0, oy: -65, sh: [68, 64, 63, 2],
    ciz: [
      ["blok", 5, 21, 126, 43, pine],
      ...her([0, 1, 2, 3], (i) => [["r", 7 + 30 * i, 24, 15, 37, "#45904f"], ["r", 22 + 30 * i, 24, 15, 37, "#38784c"]]),
      ...her([26, 58], (y) => [["r", 10, y, 116, 1, white]]),
      ...her([11, 124], (x) => [["r", x, 26, 1, 33, white]]),
      ["e", 68, 42, 10, 7, white], ["e", 68, 42, 9, 6, "#38784c"], ["r", 68, 26, 1, 33, white],
      ...her([-1, 1], (s) => {
        const x = s === -1 ? 11 : 114;
        return [
          ["r", x, 34, 11, 1, white], ["r", x, 50, 11, 1, white],
          ["r", s < 0 ? 21 : 114, 34, 1, 17, white], ["r", s < 0 ? 6 : 125, 38, 5, 10, white],
        ];
      }),
      ...her([6, 46, 88, 127], (x) => [["r", x, 9, 3, 17, steel], ["blok", x - 4, 4, 11, 6, ink], ["r", x - 3, 5, 8, 3, white]]),
      ...her([13, 17, 21, 25], (y) => [["r", 6, y, 123, 1, "#6f8e87"]]),
      ...her([9, 27, 45, 63, 81, 99, 117], (x) => [["l", x, 13, x + 6, 25, "#597d76"], ["l", x + 9, 13, x + 3, 25, "#82a193"]]),
      ["e", 87, 50, 3, 3, white], ["p", 86, 49, ink], ["r", 88, 51, 2, 1, ink],
    ],
    gece: her([6, 46, 88, 127], (x) => [["r", x - 3, 5, 8, 3, frost]]),
    parlak: [[3, 5, 129, 3]], projektor: [[22, 20, 27, "#97f9eb"], [68, 21, 23, "#b9fcff"], [112, 20, 27, "#97f9eb"]],
  },
  // Across the rooftops, the thin blue line of the gulf and the far shore.
  seyir: {
    w: 125, h: 67, ox: 0, oy: -64,
    ciz: [
      ["e", 64, 27, 54, 14, "#78b9c4"], ["e", 57, 16, 40, 11, "#7c8c94"], ["e", 92, 19, 25, 8, "#698495"],
      ["r", 15, 22, 103, 10, "#5799b8"], ["r", 39, 26, 30, 1, sky], ["r", 80, 24, 12, 1, white],
      ...her([0, 1, 2, 3, 4, 5, 6], (j) => {
        const x = 11 + j * 15, y = 27 + j % 3 * 4;
        return [
          ["r", x, y, 16, 46 - y, j % 2 ? cream : "#d2ac96"], ["cati", x - 1, y - 3, 18, 5, "#b5513a", 3, "kiremit"],
          ["r", x + 3, y + 3, 4, 4, blue], ["r", x + 10, y + 3, 3, 4, teal],
        ];
      }),
      ["tas", 4, 44, 117, 16, "#997563"], ["r", 4, 44, 117, 3, cream],
      ...her([6, 34, 61, 89, 117], (x) => [["r", x, 35, 2, 13, ink]]),
      ["r", 6, 35, 112, 2, wood], ["r", 6, 40, 112, 1, wood],
      ...her([42, 77], (x) => [["r", x, 49, 3, 15, ink]]),
      ...her([40, 45, 54], (y) => [["blok", 38, y, 45, 5, oak]]),
      ...bush(16, 56), ...bush(106, 56),
    ],
    gece: [...her([18, 34, 65, 75, 94], (x) => [["r", x, 22, 3, 1, gold], ["r", x + 1, 25, 1, 2, gold]])],
    parlak: [[17, 21, 84, 6]], projektor: [[59, 49, 23, "#f5af69"]],
  },
  kanepe: {
    w: 70, h: 38, ox: 0, oy: -35, sh: [35, 34, 32, 2],
    ciz: [
      ...legs(9, 30, 52), ["blok", 7, 5, 56, 22, "#872834"],
      ...her([10, 27, 44], (x) => [
        ["blok", x, 6, 16, 15, "#b43b51"], ["p", x + 8, 13, gold], ["r", x + 1, 18, 12, 1, "#842237"],
        ["blok", x, 21, 16, 6, "#d15a66"],
      ]),
      ["blok", 7, 27, 56, 5, "#9e2d3e"],
      ...her([3, 57], (x) => [["blok", x, 16, 10, 15, "#a03646"], ["e", x + 5, 17, 5, 3, "#d65358"]]),
      ["r", 45, 8, 10, 12, gold], ["r", 47, 9, 6, 10, cream],
    ],
    gece: [["r", 11, 21, 45, 1, "#ff9284"]], projektor: [[33, 21, 19, "#ffc18b"]],
  },
  zeytin: {
    w: 52, h: 73, ox: 0, oy: -70, sh: [26, 68, 17, 3],
    ciz: olive(26, 68), gece: [["r", 24, 55, 1, 12, cream]], projektor: [[26, 29, 21, "#a5d880"]],
  },
  dolmus: dolmus("#3689a0"),
};
