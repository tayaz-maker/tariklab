// From the old gates above the market to the two decks of Galata Bridge.
import type { Komut, Resim } from "../../../plan.ts";
import { bayrak, bayrakDiregi, dolmus, her, minare, pencereler, ton } from "../../ortak.yapilar.ts";

const MERMER = "#fff1d6", TAS = "#e0cfb1", KURSUN = "#869bb1", ALTIN = "#f8bd49", ISIK = "#fff2ac", GOLGE = "#312337";
const sira = (x: number, adet: number, ara: number): number[] => Array.from({ length: adet }, (_, i) => x + i * ara);
const gecit = (x: number, y: number, r: number, son: number, renk: string): Komut[] => [
  ["e", x, y, r + 2, r + 2, renk], ["r", x - r - 2, y, r * 2 + 4, son - y, renk],
  ["e", x, y, r, r, GOLGE], ["r", x - r, y, 2 * r, son - y, GOLGE],
  ["r", x - 1, y - r - 3, 3, 4, MERMER],
];
const alem = (x: number, y: number): Komut[] => [
  ["l", x, y, x, y - 8, ALTIN], ["e", x, y - 2, 2, 2, ALTIN], ["r", x - 2, y - 7, 5, 1, ALTIN], ["p", x - 2, y - 8, ISIK], ["p", x + 2, y - 8, ISIK],
];
// The lights have broken reflections, with the current moving the ends away.
const akis = (x: number, y: number, renk: string): Komut[] => [
  ["r", x - 4, y, 9, 1, renk], ["r", x - 1, y + 2, 7, 1, ton(renk, 0.82)], ["r", x + 4, y + 4, 4, 1, ton(renk, 0.68)],
];

export const YAPILAR: Record<string, Resim> = {
  camDurak: {
    w: 62, h: 44, ox: 0, oy: -44, sh: [31, 41, 29, 2],
    ciz: [
      ["blok", 5, 10, 52, 29, "#155169"],
      ...her([7, 23], x => [["r", x, 13, 14, 24, "#608d9f"], ["l", x + 1, 22, x + 9, 14, "#bbeced"], ["r", x, 25, 14, 2, "#97fff6"]]),
      ["blok", 39, 14, 16, 21, "#fff5d1"], ["r", 41, 16, 12, 3, "#137586"],
      ...her([21, 24, 27, 30], y => [["r", 41, y, 4, 1, "#a83642"], ["r", 47, y, 6, 1, "#344561"]]),
      ...her([5, 54], x => [["blok", x, 11, 3, 31, "#155169"], ["r", x, 12, 1, 29, "#98cbcd"]]),
      ...her([12, 32], x => [["r", x, 36, 3, 7, "#253452"]]),
      ["blok", 10, 31, 25, 3, "#cd7c54"], ["blok", 9, 36, 27, 3, "#e2a467"],
      ["r", 6, 4, 50, 4, "#34dece"], ["r", 10, 2, 42, 2, "#96f6e8"],
      ["blok", 2, 5, 58, 9, "#05848d"], ["r", 3, 5, 56, 1, "#62fae4"], ["harf", 11, 6, "EMİNÖNÜ", "#ffffdf"],
    ],
    gece: [["r", 6, 14, 49, 1, "#c8fffb"], ["r", 41, 16, 12, 1, "#afe5ef"]],
    parlak: [[3, 6, 56, 7], [40, 15, 14, 19]], projektor: [[30, 21, 24, "#66ece1"]],
  },
  sirkeci: {
    w: 66, h: 48, ox: 0, oy: -48, sh: [33, 44, 30, 3],
    ciz: [
      ["tas", 3, 7, 60, 37, "#dbcebc"], ["blok", 11, 15, 44, 27, "#f2e5d0"], ["r", 14, 20, 38, 23, "#302939"],
      ["r", 1, 3, 64, 6, "#a79795"], ["r", 1, 2, 64, 3, "#f3edd4"], ["r", 9, 9, 48, 10, "#eadfca"],
      ["harf", 14, 10, "SİRKECİ", "#494259"], ["r", 15, 21, 36, 2, "#e9dbb4"],
      ...her([6, 57], x => [["r", x, 9, 3, 30, "#f6e3c5"], ["r", x - 1, 33, 5, 8, "#948384"]]),
      ...her([0, 1, 2, 3, 4], i => [["r", 16 - i * 2, 30 + i * 3, 34 + 4 * i, 2, ["#60576c", "#827789", "#9e9999", "#b4aca2", "#d5d1b7"][i]!]]),
      ...her([0, 1], i => [["l", 5 + i * 55, 45, 15 + i * 35, 27, "#505369"], ["l", 4 + i * 55, 44, 14 + i * 35, 26, "#e7e6d7"]]),
      ["r", 32, 29, 2, 16, "#e5aa4e"], ["r", 32, 29, 1, 15, "#fff2ab"],
    ],
    gece: [["r", 17, 29, 32, 1, "#ffd588"], ["r", 9, 42, 47, 1, "#ffebbc"]],
    isiyan: true, projektor: [[33, 32, 23, "#ffc37a"]],
  },
  // A vaulted bedesten bay. The upper shutter folds up and the lower one forms the counter.
  mulk: {
    w: 60, h: 102, ox: 0, oy: 0,
    ciz: [
      ["almasik", 2, 27, 56, 72, "#cfad85", "#a26448"], ["kubbe", 30, 27, 27, 21, "#788c95"],
      ["blok", 1, 25, 58, 4, "#e6c489"], ["r", 4, 30, 52, 64, "#614239"],
      ["r", 6, 32, 48, 57, "#ac7443"], ["r", 9, 44, 42, 44, "#322634"],
      ["r", 10, 54, 23, 31, "#594039"], ["r", 11, 65, 21, 2, "#da945c"],
      ...her([14, 21, 28], x => [
        ["e", x, 61, 3, 4, "#dfa466"], ["r", x - 1, 55, 3, 5, ALTIN], ["p", x - 1, 60, MERMER],
        ["e", x, 72, 3, 4, "#48aeac"], ["p", x - 1, 70, MERMER],
      ]),
      ["blok", 7, 76, 27, 11, "#ad673b"], ["r", 7, 76, 27, 2, "#f3cc86"],
      ...her([10, 16, 22, 28], x => [["l", x, 82, x + 2, 80, MERMER], ["l", x + 2, 80, x + 4, 82, "#acded4"]]),
      ["r", 32, 54, 16, 41, "#271f32"], ["r", 31, 94, 18, 3, "#d9bf98"],
      ["cati", 4, 43, 52, 10, "#925637", 3, "kiremit"], ["r", 4, 52, 52, 2, ALTIN],
      ["levha", 30, 13, "SEDEF", "#473336", "#fff5cb"], ["levha", 30, 32, "DEVREN", "#6b2140", "#ffe294"],
    ],
    gece: [["r", 11, 54, 20, 1, "#ffcd75"], ["r", 38, 55, 8, 2, "#ffbd67"]],
    isiyan: true, projektor: [[23, 65, 25, "#ffb751"]],
  },
  // The deep, pointed niche and the double doors at the Nuruosmaniye end.
  kapali: {
    w: 180, h: 148, ox: 0, oy: 0,
    ciz: [
      ["almasik", 4, 70, 172, 75, "#cab191", "#b36950"], ["cati", 2, 58, 176, 14, "#a1573d", 16, "kiremit"],
      ...her([10, 141], x => [
        ...pencereler(x, x + 29, 3, [78], 6, 13, MERMER, "kemer"), ["blok", x - 3, 101, 35, 43, "#683c40"], ["cam", x, 104, 29, 32, ALTIN],
        ...her([x, x + 9, x + 18, x + 27], u => [["r", u - 3, 95, 8, 9, "#903041"], ["e", u + 1, 104, 4, 3, "#bb3941"], ["p", u, 105, ALTIN]]),
        ...her([x + 4, x + 13, x + 22], u => [["l", u - 3, 115, u, 121, ALTIN], ["l", u + 3, 115, u, 121, ALTIN], ["r", u - 1, 121, 3, 2, ISIK]]),
      ]),
      ...bayrak(89, 26, 24),
      ["tas", 45, 26, 90, 119, TAS], ["korkuluk", 45, 21, 90, MERMER], ["blok", 41, 29, 98, 5, TAS],
      ...her(sira(46, 15, 6), x => [["blok", x, 34, 4, 5, MERMER]]),
      ...her([53, 127], x => [["kubbe", x, 23, 4, 6, TAS], ["e", x, 50, 4, 4, "#b48b62"], ["e", x, 50, 2, 2, MERMER], ["sutun", x - 2, 86, 58, MERMER]]),
      ...her([0, 3, 6], i => [
        ["alinlik", 57 + i, 39 + i, 66 - 2 * i, 29, "#b79c7b"], ["alinlik", 59 + i, 42 + i, 62 - 2 * i, 27, MERMER],
        ["r", 57 + i, 68 + i, 2, 17, "#b79c7b"], ["r", 121 - i, 68 + i, 2, 17, "#b79c7b"],
      ]),
      ["r", 69, 70, 42, 12, "#20434a"], ["r", 70, 73, 40, 1, ALTIN], ["r", 81, 54, 18, 19, "#284552"],
      ["e", 90, 64, 7, 6, ALTIN], ["e", 90, 65, 4, 4, "#c13f32"], ["r", 86, 59, 8, 2, ISIK],
      ...gecit(90, 112, 22, 145, "#ab8b68"),
      ...her([68, 104], x => [["blok", x, 114, 8, 31, "#4b443b"], ["r", x + 3, 115, 1, 26, ALTIN], ["e", x + 3, 131, 2, 2, ALTIN]]),
      ["e", 90, 114, 13, 13, "#945643"], ["e", 90, 114, 11, 11, "#513043"], ["r", 79, 114, 22, 31, "#513043"],
      ["r", 79, 117, 4, 23, ALTIN], ["r", 97, 117, 4, 23, ALTIN], ["r", 78, 141, 24, 4, "#d5ad82"],
      ["levha", 90, 77, "KAPALIÇARŞI", "#164452", ISIK],
    ],
    gece: [["r", 79, 117, 3, 23, "#ffba45"], ["r", 98, 117, 3, 23, "#ffba45"], ["e", 90, 109, 2, 3, ISIK]],
    isiyan: true, parlak: [[55, 77, 70, 11]], projektor: [[90, 59, 46, "#ffdc8d"], [90, 133, 39, "#ffac51"]],
  },
  // Projecting stone room above the dark passage, sacks of cloth in the street.
  han: {
    w: 160, h: 120, ox: 0, oy: 0,
    ciz: [
      ...her([20, 48, 76, 104, 132], x => [["kubbe", x, 24, 14, 11, "#938785"]]),
      ["tas", 4, 24, 152, 92, "#b2a089"], ["r", 3, 23, 154, 3, "#d0bda4"],
      ...her([10, 117], x => [
        ...pencereler(x, x + 33, 3, [34], 8, 18, "#77695d", "kemer"), ["r", x - 6, 61, 46, 3, "#75604d"],
        ...gecit(x + 15, 89, 15, 116, TAS), ["korkuluk", x - 3, 50, 37, "#534853"],
        ...her([0, 1, 2, 3, 4], i => {
          const u = x + 7 * i, c = ["#b4294d", "#e87739", "#388d84", "#485784", "#deb758"][i];
          return [["blok", u, 80 + (i % 3) * 3, 6, 26, c], ["r", u, 96, 6, 2, MERMER], ["e", u + 3, 110, 5, 6, c], ["e", u + 3, 110, 3, 3, "#774533"]];
        }),
      ]),
      ["tas", 54, 8, 52, 45, "#c5b497"], ["blok", 51, 6, 58, 4, "#a28f76"],
      ...her([63, 86], x => [["kemer", x, 15, 11, 27, MERMER], ["korkuluk", x - 1, 35, 13, "#4e4751"]]),
      ...her([55, 66, 77, 88, 99], x => [["blok", x, 51, 7, 12, "#796752"], ["blok", x, 53, 5, 5, "#b7a68f"]]),
      ...gecit(80, 98, 18, 116, "#efe3ca"), ["r", 71, 93, 18, 23, "#68504a"], ["r", 74, 96, 12, 20, "#e6bd8f"],
      ["levha", 80, 65, "BÜYÜK VALİDE HAN", "#533a32", MERMER],
    ],
    gece: [["r", 74, 96, 12, 19, "#ffc567"], ...her([17, 31, 124, 138], x => [["r", x, 77, 3, 2, ISIK]])],
    isiyan: true, projektor: [[80, 78, 48, "#ffb878"], [34, 106, 24, "#ff9252"]],
  },
  // Rüstem Paşa rises a whole storey above the shops of Tahtakale.
  rustem: {
    w: 178, h: 157, ox: 0, oy: 0,
    ciz: [
      ...minare(158, 120, 117, 1, "#cfbca9", "#465777"),
      ["tas", 21, 79, 134, 46, "#cfbfa4"], ["govde", 40, 56, 96, 33, TAS],
      ["kubbe", 88, 57, 47, 33, KURSUN], ...alem(88, 24),
      ...her(sira(43, 10, 9), x => [["kemer", x, 60, 7, 13, "#826450"], ["r", x, 74, 7, 1, MERMER]]),
      ...her([33, 66, 110, 143], x => [["kubbe", x, 87, 17, 13, KURSUN], ["r", x - 16, 87, 32, 3, MERMER]]),
      ["r", 18, 90, 140, 28, "#214b94"],
      ...her(sira(21, 19, 7), x => [["e", x, 99, 3, 6, "#53bbb8"], ["e", x, 99, 2, 3, MERMER], ["p", x, 99, "#f2553d"], ["r", x, 103, 1, 9, "#39a3b6"]]),
      ...her(sira(22, 6, 26), x => [["sutun", x, 94, 22, MERMER]]), ["cati", 13, 86, 150, 9, "#748098", 10, "arduvaz"],
      ["almasik", 5, 114, 168, 39, TAS, "#a3604e"], ["blok", 3, 113, 172, 4, MERMER],
      ...her([18, 44, 130, 156], x => [...gecit(x, 137, 10, 153, MERMER), ["r", x - 9, 140, 18, 8, "#aa7346"], ["r", x - 9, 147, 18, 6, "#85544c"]]),
      ...her(sira(0, 12, 1), i => [["r", 76 - i, 116 + i * 3, 24 + i * 2, 3, i % 2 ? "#bcab9e" : MERMER]]),
      ["levha", 88, 101, "RÜSTEM PAŞA", "#113f75", MERMER],
    ],
    gece: [["r", 149, 58, 18, 2, ISIK], ["r", 16, 94, 144, 1, "#7ef8ee"], ["p", 158, 3, "#ff6a48"]],
    isiyan: true, projektor: [[88, 61, 61, "#ffdeb6"], [88, 110, 42, "#5af3eb"]],
  },
  // Three domes over three openings. Cones of spice spill out of the two side stalls.
  misir: {
    w: 196, h: 119, ox: 0, oy: 0,
    ciz: [
      ["almasik", 4, 54, 188, 62, "#cfb598", "#945340"],
      ...her([20, 176], x => [["kubbe", x, 54, 16, 12, KURSUN], ["cam", x - 5, 61, 10, 16, TAS]]),
      ["almasik", 35, 29, 126, 86, TAS, "#ae5c48"], ["blok", 32, 26, 132, 4, TAS],
      ...her([56, 98, 140], x => [
        ["kubbe", x, 26, 19, 14, KURSUN], ...alem(x, 12),
        ...pencereler(x - 10, x + 10, 2, [36], 7, 16, MERMER, "kemer"), ...gecit(x, 91, 17, 116, "#edcfab"),
      ]),
      ["r", 34, 55, 128, 3, MERMER], ["r", 35, 58, 126, 1, "#905a4c"],
      ["r", 84, 90, 28, 22, "#a5552a"], ...gecit(98, 91, 9, 113, "#ce8045"), ["r", 92, 95, 12, 18, "#e4aa59"],
      ...her([0, 2, 4], i => [["r", 87 - i, 111 + i, 22 + 2 * i, 2, "#e6bb92"]]),
      ...her([6, 126], x => [
        ...her(sira(0, 8, 1), i => {
          const a = x + 8 * i, c = i % 2 ? "#b32c35" : "#e8733e";
          return [["r", a, 80, 8, 10, c], ["e", a + 4, 90, 4, 3, c]];
        }),
        ["blok", x, 106, 64, 10, "#aa6640"],
        ...her(sira(0, 6, 1), i => {
          const u = x + 2 + 10 * i;
          return [["alinlik", u, i % 2 ? 98 : 95, 10, i % 2 ? 8 : 11, ["#8e3536", "#ffb420", "#db3829", "#80834a", "#ea7f25", "#855047"][i]], ["r", u, 106, 9, 3, "#6d3826"], ["r", u + 2, 107, 5, 2, MERMER]];
        }),
      ]),
      ["levha", 98, 58, "MISIR ÇARŞISI", "#f9ebcd", "#183959"],
    ],
    gece: [["e", 98, 83, 2, 3, ISIK], ...her([9, 24, 39, 54, 69, 129, 144, 159, 174, 187], x => [["r", x, 92, 2, 2, "#ffc276"]])],
    isiyan: true, projektor: [[98, 69, 55, "#ffb445"], [36, 100, 35, "#ff974f"], [160, 100, 35, "#ff974f"]],
  },
  // The cascade of half domes steps down to the much smaller ones round the courtyard.
  cami: {
    w: 260, h: 198, ox: 0, oy: 0,
    ciz: [
      ...minare(23, 166, 164, 3, TAS, "#778aa0"), ...minare(237, 166, 164, 3, TAS, "#778aa0"),
      ["tas", 35, 121, 190, 61, "#c1bcae"], ["tas", 63, 90, 134, 48, TAS],
      ["govde", 87, 62, 86, 31, TAS], ["kubbe", 130, 62, 44, 33, "#9eafc2"], ...alem(130, 29),
      ["r", 85, 62, 90, 2, MERMER], ...pencereler(90, 170, 12, [66], 4, 12, MERMER, "kemer"),
      ...her([74, 186], x => [
        ["govde", x - 9, 79, 18, 26, TAS], ["kubbe", x, 79, 10, 11, KURSUN], ...alem(x, 68),
        ["r", x - 10, 80, 20, 2, MERMER], ["kemer", x - 3, 85, 6, 12, "#af9575"],
      ]),
      ...her([70, 190], x => [
        ["govde", x - 28, 115, 56, 30, TAS], ["kubbe", x, 115, 29, 19, KURSUN],
        ...pencereler(x - 23, x + 23, 6, [119], 4, 10, MERMER, "kemer"),
      ]),
      ["govde", 86, 103, 88, 32, "#e7d3b6"], ["kubbe", 130, 103, 45, 24, "#96aabd"],
      ["r", 84, 103, 92, 2, MERMER], ...pencereler(89, 171, 10, [108], 5, 12, MERMER, "kemer"),
      ...her([44, 88, 172, 216], x => [
        ["govde", x - 9, 110, 18, 42, TAS], ["kubbe", x, 110, 9, 9, KURSUN], ["r", x - 10, 110, 20, 2, MERMER],
        ["kemer", x - 3, 114, 6, 16, "#b7a78b"],
      ]),
      ...her([66, 108, 152, 194], x => [
        ["govde", x - 21, 140, 42, 22, TAS], ["kubbe", x, 140, 22, 14, "#9bafc1"],
        ...pencereler(x - 15, x + 15, 4, [143], 4, 9, MERMER, "kemer"),
      ]),
      ["tas", 6, 159, 248, 33, "#d9ceb7"], ["blok", 4, 156, 252, 4, MERMER],
      ...her([18, 42, 66, 90, 170, 194, 218, 242], x => [
        ["kubbe", x, 156, 12, 9, KURSUN], ["r", x, 144, 1, 4, ALTIN], ["kemer", x - 5, 165, 10, 19, MERMER], ["korkuluk", x - 6, 177, 12, "#776b5d"],
      ]),
      ["tas", 105, 138, 50, 46, TAS], ["blok", 102, 136, 56, 4, MERMER], ...gecit(130, 168, 13, 184, MERMER),
      ["r", 120, 169, 20, 15, "#83543e"], ["r", 129, 169, 2, 15, "#482535"], ["r", 125, 175, 10, 1, ALTIN],
      ...her([107, 148], x => [["sutun", x, 155, 28, MERMER]]),
      ...her(sira(0, 7, 1), i => [["r", 105 - 6 * i, 182 + i * 2, 50 + i * 12, 2, i % 2 ? "#b0a9a5" : MERMER]]),
      ["levha", 130, 141, "YENİ CAMİ", "#1c5550", ISIK],
    ],
    gece: [
      ...her([23, 237], x => [["p", x, 2, "#ff6432"], ...her([57, 88, 119], y => [["r", x - 9, y, 18, 2, ISIK]])]),
      ["r", 85, 62, 90, 1, "#fff4ca"], ["r", 84, 103, 92, 1, "#ffd599"], ["r", 129, 21, 2, 8, ISIK],
      ...her([18, 42, 66, 90, 170, 194, 218, 242], x => [["r", x - 1, 158, 2, 2, ISIK]]),
    ],
    isiyan: true, projektor: [[130, 77, 70, "#ffdea8"], [23, 88, 38, "#ffdeb8"], [237, 88, 38, "#ffdeb8"], [88, 134, 48, "#ffbf72"], [172, 134, 48, "#ffbf72"], [130, 170, 38, "#fff2ac"]],
  },
  // Overhanging shuttered rooms and the long covered ascent to the pavilion.
  kasir: {
    w: 140, h: 119, ox: 0, oy: 0,
    ciz: [
      ["tas", 8, 56, 72, 60, "#c8bdaa"], ["r", 8, 60, 72, 13, "#765c50"], ...gecit(38, 99, 13, 116, MERMER),
      ...her(sira(10, 9, 8), x => [["blok", x, 58, 5, 15, TAS], ["r", x, 60, 5, 3, MERMER]]),
      ["almasik", 7, 21, 73, 39, "#efe2cd", "#ae6449"], ["blok", 5, 58, 77, 3, MERMER],
      ...her([12, 26, 40, 54, 68], x => [
        ["kemer", x, 24, 8, 12, MERMER], ["blok", x - 1, 41, 10, 14, "#784936"], ["r", x + 3, 42, 1, 12, GOLGE], ["r", x, 47, 8, 1, GOLGE],
      ]),
      ["cati", 2, 7, 86, 15, "#7e7d84", 14, "arduvaz"], ["r", 5, 21, 81, 2, "#654442"],
      ...her(sira(0, 30, 1), i => [
        ["r", 78 + 2 * i, 42 + i, 2, 74 - i, "#c7bba1"], ["r", 78 + 2 * i, 42 + i, 2, 25, "#9e674c"],
        ["r", 77 + 2 * i, 65 + i, 3, 3, MERMER], ["r", 75 + 2 * i, 28 + i, 5, 15, KURSUN], ["r", 75 + 2 * i, 42 + i, 5, 2, "#553c39"],
      ]),
      ...her(sira(0, 6, 1), i => [["kemer", 80 + 10 * i, 49 + 5 * i, 6, 14, MERMER]]),
      ["tas", 115, 80, 24, 36, TAS], ...gecit(128, 101, 8, 116, MERMER), ["blok", 113, 79, 26, 4, KURSUN],
    ],
    gece: [["r", 9, 22, 67, 1, "#ffd585"], ["l", 79, 46, 139, 76, "#ffcc80"]],
    isiyan: true, projektor: [[40, 60, 49, "#ffc782"], [128, 104, 21, "#ffb765"]],
  },
  postane: {
    w: 180, h: 141, ox: 0, oy: 0,
    ciz: [
      ["tas", 10, 32, 160, 101, "#e3d9c7"], ["blok", 8, 30, 164, 5, "#ab9d91"],
      ...her([50, 67, 84, 101, 118], x => [
        ...pencereler(x, x + 12, 3, [40], 3, 15, MERMER, "kemer"), ["cam", x, 62, 12, 15, MERMER],
        ["r", x + 4, 62, 1, 15, MERMER], ["r", x + 8, 62, 1, 15, MERMER], ["sutun", x - 5, 35, 46, TAS],
      ]),
      ["blok", 7, 79, 166, 4, MERMER],
      ...her([26, 154], x => [
        ["govde", x - 14, 20, 28, 25, TAS], ["kubbe", x, 20, 15, 10, KURSUN], ...alem(x, 10),
        ["e", x, 27, 3, 3, "#826b64"], ["tas", x - 20, 33, 40, 100, "#d9ccb5"], ["blok", x - 23, 31, 46, 4, MERMER],
        ["e", x, 53, 15, 15, "#a26649"], ["e", x, 53, 13, 13, MERMER],
        ...pencereler(x - 9, x + 9, 3, [45], 5, 15, "#2396a2", "kemer"), ["cam", x - 10, 63, 20, 14, MERMER],
        ["korkuluk", x - 14, 76, 28, MERMER], ["kemer", x - 9, 97, 18, 32, MERMER],
        ...her([x - 17, x + 12], u => [["sutun", u, 85, 46, TAS]]),
        ["e", x, 90, 4, 4, "#2e7d86"], ["e", x, 90, 2, 2, MERMER],
      ]),
      ...her([57, 79, 101, 123], x => [...gecit(x, 110, 9, 129, MERMER), ["cam", x - 7, 110, 14, 19, "#795441"]]),
      ...her([46, 68, 90, 112, 134], x => [["sutun", x - 2, 106, 26, TAS]]),
      ...her(sira(0, 5, 1), i => [["r", 44 - 2 * i, 129 + 2 * i, 92 + 4 * i, 2, i % 2 ? "#c0b5a6" : MERMER]]),
      ["levha", 90, 85, "BÜYÜK POSTANE", "#15545c", ISIK],
    ],
    gece: [...her([26, 154], x => [["r", x - 21, 34, 42, 1, ISIK], ["r", x - 11, 83, 22, 1, "#67f5eb"]])],
    isiyan: true, parlak: [[49, 85, 82, 11]], projektor: [[26, 66, 51, "#ffde99"], [90, 101, 47, "#ffd99f"], [154, 66, 51, "#ffde99"]],
  },
  // Sirkeci. Twin lanterns, a rose window and the low striped wings.
  gar: {
    w: 208, h: 128, ox: 0, oy: 0,
    ciz: [
      ["almasik", 5, 65, 198, 58, "#e0ccad", "#b74738"], ["cati", 2, 50, 204, 16, "#805b5c", 17, "arduvaz"],
      ...her([16, 34, 52, 156, 174, 192], x => [
        ["e", x, 78, 7, 7, MERMER], ["e", x, 78, 5, 5, "#364259"], ["e", x - 1, 77, 2, 2, "#bde0ec"],
        ["kemer", x - 5, 88, 10, 29, MERMER], ["korkuluk", x - 7, 112, 14, "#4e4d57"],
      ]),
      ["tas", 63, 38, 82, 85, TAS], ["cati", 63, 19, 82, 19, "#7299a4", 20, "arduvaz"], ["blok", 63, 37, 82, 4, MERMER],
      ...her([64, 144], x => [
        ["govde", x - 6, 22, 12, 101, "#c9ae8d"], ["r", x - 7, 21, 14, 2, MERMER],
        ["kubbe", x, 21, 7, 9, "#7299a4"], ...alem(x, 12), ["kemer", x - 3, 25, 6, 12, MERMER],
        ["korkuluk", x - 7, 36, 14, "#966e5a"], ["r", x - 3, 51, 6, 26, "#71544b"],
        ["r", x, 54, 1, 21, MERMER], ["r", x - 3, 89, 6, 22, "#ad8772"],
      ]),
      ...her([73, 122], x => [...pencereler(x, x + 14, 2, [47, 70], 6, 18, MERMER, "kemer"), ...pencereler(x, x + 14, 2, [96], 6, 25, MERMER, "kemer")]),
      ["e", 104, 61, 16, 16, MERMER], ["e", 104, 61, 13, 13, "#4b4050"],
      ...her(sira(0, 8, 1), i => [["e", 104 + Math.round(8 * Math.cos(i * Math.PI / 4)), 61 + Math.round(8 * Math.sin(i * Math.PI / 4)), 2, 2, i % 2 ? "#7cc6cc" : "#ff9a69"]]),
      ["e", 104, 61, 4, 4, ISIK], ...gecit(104, 102, 11, 122, MERMER), ["r", 96, 103, 16, 19, "#855348"], ["r", 103, 103, 2, 19, GOLGE],
      ["r", 4, 122, 200, 4, "#cabca8"], ["levha", 104, 78, "SİRKECİ", "#273961", MERMER],
    ],
    gece: [["e", 104, 61, 4, 4, "#fff6c5"], ...her([64, 144], x => [["r", x - 2, 27, 4, 9, ISIK], ["r", x - 6, 43, 12, 1, ISIK]])],
    isiyan: true, parlak: [[81, 78, 46, 11]], projektor: [[104, 62, 57, "#ffbf81"], [34, 91, 32, "#ffbc78"], [174, 91, 32, "#ffbc78"]],
  },
  // Steel rails, restaurants below and a thicket of fishing rods above.
  kopru: {
    w: 190, h: 93, ox: 0, oy: -74,
    ciz: [
      ...her([13, 82, 151], x => [["blok", x, 64, 25, 18, "#636879"], ["r", x - 3, 80, 31, 4, "#4b7879"]]),
      ["blok", 4, 41, 182, 33, "#374c60"], ...pencereler(9, 181, 13, [50], 10, 18, "#42677a"),
      ...her(sira(7, 9, 21), x => [["l", x, 46, x + 10, 60, "#a3abb7"], ["l", x + 20, 46, x + 10, 60, "#a3abb7"], ["r", x + 9, 59, 3, 9, "#a3abb7"]]),
      ["korkuluk", 4, 65, 182, MERMER], ["blok", 2, 72, 186, 4, "#85989f"], ["blok", 1, 39, 188, 8, "#97acb6"], ["korkuluk", 2, 31, 186, "#52728d"],
      ...her([26, 90, 154], x => [["r", x, 9, 2, 31, "#5f697a"], ["l", x, 10, x - 6, 4, "#5f697a"], ["r", x - 11, 4, 6, 3, MERMER]]),
      ...her(sira(0, 22, 1), i => {
        const x = 5 + i * 8, y = 10 + i * 7 % 13, u = x + 6 + i % 4 * 2, renk = ["#fd7245", "#445aa2", "#d91d53", "#22acba", "#ffbc1c"][i % 5];
        return [["l", x, 37, u, y, "#2d3044"], ["l", x + 1, 36, u + 1, y, renk], ["e", x + 1, 31, 2, 2, "#23334c"], ["p", x + 1, 31, ISIK],
          ["r", u, y + 2, 1, 28 - y, "#bfe1e5"], ["r", u - 1, y, 3, 2, renk], ["r", x - 2, 36, 4, 3, renk]];
      }),
    ],
    gece: [...her([26, 90, 154], x => [["r", x - 11, 5, 6, 2, ISIK], ...akis(x, 86, "#eeca7a")]), ["r", 3, 46, 184, 1, "#76e6fb"], ["r", 4, 73, 182, 1, "#ffad6a"]],
    isiyan: true, projektor: [[18, 14, 15, ISIK], [82, 14, 15, ISIK], [146, 14, 15, ISIK]],
  },
  iskele: {
    w: 156, h: 73, ox: 0, oy: -48,
    ciz: [
      ...her([10, 44, 106, 138], x => [["blok", x, 52, 8, 12, "#49566a"]]),
      ["blok", 2, 48, 152, 9, "#82949d"], ["blok", 16, 23, 124, 25, "#faf6ea"], ...bayrak(69, 23, 21),
      ["cati", 9, 14, 138, 11, "#52647a", 15, "arduvaz"], ["r", 8, 24, 140, 3, "#1c485b"],
      ...her([20, 95], x => [...pencereler(x, x + 41, 5, [29], 7, 14, "#407388"), ["r", x - 2, 44, 45, 3, "#345267"]]),
      ["cam", 65, 29, 26, 18, "#234465"], ["r", 77, 30, 2, 17, MERMER], ["korkuluk", 3, 41, 15, MERMER], ["korkuluk", 138, 41, 15, MERMER],
      ...her([15, 34, 122, 141], x => [["e", x, 55, 5, 6, "#1b192a"], ["e", x, 55, 2, 3, "#687586"]]),
      ["levha", 78, 17, "EMİNÖNÜ", "#173658", MERMER],
      ...her([8, 147], x => [
        ["blok", x - 2, 44, 5, 8, "#36364a"], ["r", x - 3, 43, 7, 3, "#29253b"],
        ["r", x - 2, 43, 5, 1, "#ffe18c"], ["r", x - 2, 47, 5, 2, "#daa775"],
      ]),
    ],
    gece: [...her([23, 43, 67, 90, 113, 133], x => [["r", x, 26, 4, 2, ISIK], ...akis(x, 66, "#ffd56b")])],
    isiyan: true, parlak: [[55, 17, 46, 10]], projektor: [[78, 36, 32, "#ffc572"]],
  },
  vapur: {
    w: 218, h: 87, ox: 0, oy: -73,
    ciz: [
      ...bayrak(12, 41, 32), ["r", 147, 2, 2, 29, "#70402a"], ["r", 139, 8, 18, 2, "#915133"], ["l", 148, 8, 163, 26, "#656477"],
      ["govde", 85, 9, 22, 24, "#e5ac39"], ["r", 84, 8, 24, 6, GOLGE], ["r", 85, 18, 22, 2, MERMER],
      ["blok", 123, 23, 47, 15, MERMER], ...pencereler(126, 167, 5, [25], 7, 7, "#fffefd"),
      ["r", 10, 36, 185, 25, "#fffdf2"], ["r", 9, 34, 188, 3, MERMER], ["r", 5, 48, 195, 3, "#e8d5ad"],
      ...pencereler(19, 189, 19, [38, 52], 6, 7, "#fffdf2"),
      ["r", 9, 61, 196, 8, "#242337"], ["r", 16, 68, 183, 4, "#242337"], ["r", 22, 72, 171, 2, "#b23638"],
      ["r", 198, 55, 16, 8, "#242337"], ["r", 202, 62, 8, 4, "#242337"], ["l", 195, 59, 214, 54, MERMER],
      ["korkuluk", 11, 41, 59, "#f9f9ff"], ["korkuluk", 156, 41, 39, "#f9f9ff"],
      ...her([15, 30, 45, 60, 164, 179], x => [["e", x, 44, 4, 4, "#e64a3f"], ["e", x, 44, 2, 2, "#2c4658"], ["p", x, 41, MERMER], ["p", x, 47, MERMER]]),
      ...her([31, 55, 77, 141, 163, 185], x => [["r", x, 64, 4, 2, "#aacacb"]]),
      ["r", 4, 74, 58, 1, "#ace4f0"], ["r", 171, 74, 41, 1, "#bcf4ff"], ["r", 17, 76, 21, 1, "#94c2d0"],
    ],
    gece: [["r", 11, 36, 183, 1, "#fff2b1"], ["r", 9, 50, 190, 1, "#ffd888"], ["p", 148, 2, "#ff5749"], ["r", 210, 55, 4, 2, "#abffea"],
      ...her([27, 39, 62, 86, 106, 120, 147, 172, 187, 204], x => akis(x, 77 + x % 3, "#ffdf81"))],
    isiyan: true, projektor: [[148, 33, 26, "#ffdb94"], [208, 56, 12, "#72efdb"]],
  },
  // The far bank is a silhouette against the sky, with broken light on the water.
  galata: {
    w: 265, h: 101, ox: 0, oy: -94,
    ciz: [
      ["e", 137, 80, 111, 17, "#728299"],
      ...her(sira(0, 18, 1), i => {
        const x = 5 + i * 14, y = 45 + Math.abs(i - 9) * 3 + 7 * i % 9;
        return [["blok", x, y, 16, 91 - y, ["#988e99", "#cfaaa1", "#8c99a0", "#b5adab"][i % 4]], ["cati", x - 1, y - 6, 18, 6, "#995e57", 4, "kiremit"], ...pencereler(x + 2, x + 14, 3, [y + 3, y + 9], 2, 3, "#b9a598")];
      }),
      ["govde", 118, 29, 28, 49, "#c0aea1"], ["kulah", 132, 4, 29, 17, "#526277", 0.02], ["r", 132, 1, 1, 4, ALTIN],
      ...pencereler(119, 145, 6, [31], 3, 6, "#e7d4ae", "kemer"), ["korkuluk", 114, 37, 36, "#695258"], ["r", 116, 44, 32, 2, TAS],
      ...pencereler(122, 142, 3, [49, 58], 3, 5, "#dfc7b2", "kemer"),
      ...her(sira(0, 13, 1), i => {
        const x = 4 + i * 20, y = 64 + i * 11 % 15;
        return [["blok", x, y, 19, 28 - (y - 64), ["#a9907d", "#cdc4af", "#b58c79"][i % 3]], ["r", x, y, 19, 2, "#704d57"], ...pencereler(x + 2, x + 17, 3, [y + 4], 3, 6, TAS)];
      }),
      ["r", 2, 91, 261, 3, "#595978"],
    ],
    gece: [["r", 115, 43, 34, 1, "#ffc675"], ["r", 119, 30, 26, 1, "#fff4bc"],
      ...her(sira(7, 18, 14), x => [["r", x, 90, 2, 2, ISIK], ...akis(x, 94, x % 3 ? "#d9964d" : "#76bde6")])],
    isiyan: true, projektor: [[132, 45, 29, "#ffb774"]],
  },
  tekne: {
    w: 125, h: 72, ox: 0, oy: -58,
    ciz: [
      ["r", 11, 46, 104, 8, "#a52e30"], ["r", 15, 54, 95, 4, "#64282d"], ["r", 9, 46, 108, 2, ALTIN],
      ...her([8, 116], x => [["govde", x - 3, 35, 6, 15, ALTIN], ["e", x, 34, 5, 6, ALTIN], ["e", x, 34, 3, 3, "#b84533"]]),
      ...her([20, 45, 80, 104], x => [["govde", x - 2, 21, 5, 26, ALTIN]]),
      ["kubbe", 62, 20, 43, 10, "#ad243b"], ...alem(62, 10), ["blok", 15, 20, 95, 5, "#da9222"],
      ...her(sira(20, 11, 8), x => [["e", x, 25, 4, 3, "#cb2842"], ["r", x, 26, 1, 3, ISIK]]),
      ["blok", 23, 38, 77, 8, "#643b3c"],
      ...her([29, 40, 51, 62], x => [["e", x, 37, 5, 2, "#b0c1c8"], ["p", x - 3, 37, GOLGE], ["r", x + 4, 35, 2, 4, "#718799"]]),
      ...her([76, 85, 94], x => [["e", x, 36, 4, 3, "#f7bd6d"], ["l", x - 1, 37, x + 1, 34, MERMER]]),
      ["levha", 62, 16, "BALIK EKMEK", "#941d36", ISIK],
    ],
    gece: [["r", 12, 46, 101, 1, "#ffa030"], ...her(sira(20, 11, 8), x => [["r", x, 27, 2, 2, ISIK]]),
      ...her([19, 32, 52, 68, 75, 89, 104], x => akis(x, 61 + x % 3, x % 2 ? "#ffbb42" : "#e3516e"))],
    isiyan: true, parlak: [[27, 16, 70, 11]], projektor: [[62, 35, 43, "#ffb443"]],
  },
  hamal: {
    w: 40, h: 44, ox: 0, oy: -44, sh: [20, 40, 17, 2],
    ciz: [
      ["e", 20, 36, 11, 5, "#864e31"],
      ...her(sira(0, 10, 1), i => [["blok", 5 + Math.floor(i / 2), 9 + i * 3, 30 - Math.floor(i / 2) * 2, 3, i % 2 ? "#dc994f" : "#c38245"]]),
      ["e", 20, 9, 16, 7, "#e8ad6a"], ["e", 20, 9, 14, 5, "#744326"], ["e", 20, 11, 11, 3, "#563033"],
      ...her([11, 26], x => [["r", x, 15, 3, 23, "#784029"], ["r", x, 15, 1, 22, "#f2bd7b"]]),
      ["r", 11, 18, 18, 6, "#9d3835"], ["r", 11, 20, 18, 1, MERMER], ["r", 13, 34, 15, 3, "#b13936"],
    ],
  },
  misirci: {
    w: 68, h: 57, ox: 0, oy: -57, sh: [34, 54, 30, 2],
    ciz: [
      ...her([12, 55], x => [["e", x, 49, 6, 6, GOLGE], ["e", x, 49, 3, 3, MERMER], ["r", x, 13, 2, 33, "#834a38"]]),
      ...her(sira(0, 10, 1), i => {
        const x = 4 + i * 6, renk = i % 2 ? "#d73038" : MERMER;
        return [["r", x, 4, 6, 10, renk], ["e", x + 3, 14, 3, 3, renk]];
      }),
      ["blok", 6, 35, 56, 13, "#bc2636"], ["blok", 5, 31, 58, 5, MERMER],
      ["govde", 16, 22, 19, 11, "#bdc1ca"], ["e", 25, 22, 10, 2, "#efebdc"], ["r", 22, 19, 6, 2, GOLGE],
      ...her([40, 46, 52], x => [["e", x, 26, 2, 6, ALTIN], ["r", x - 1, 22, 1, 7, ISIK], ["l", x, 31, x + 3, 25, "#79af63"]]),
      ["harf", 21, 37, "MISIR", MERMER],
    ],
    gece: [["r", 13, 16, 42, 1, ISIK]], isiyan: true, parlak: [[19, 36, 30, 11]], projektor: [[34, 26, 27, "#ffcd52"]],
  },
  dolmus: dolmus("#ffc21f"), bayrak: bayrakDiregi(),
};
