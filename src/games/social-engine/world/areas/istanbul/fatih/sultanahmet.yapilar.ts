// Sultanahmet in 2017. The square is seen from the Hippodrome side.
import type { Komut, Resim } from "../../../plan.ts";
import { bayrakDiregi, dolmus, her, minare, pencereler, ton } from "../../ortak.yapilar.ts";

const TAS = "#dfd1ba", AK = "#fff4d9", KURSUN = "#829bb3", MERMER = "#f5ecdf", ALTIN = "#edb64d", ISIK = "#fff3b6", IC = "#302436";
const dizi = (x: number, n: number, ara: number): number[] => Array.from({ length: n }, (_, i) => x + i * ara);
const alem = (x: number, y: number): Komut[] => [
  ["r", x, y - 11, 1, 12, ALTIN], ["e", x, y - 3, 2, 2, ALTIN], ["e", x, y - 7, 1, 1, ALTIN],
  ["satir", x - 2, y - 13, ["x...x", "xx.xx", ".xxx."], { x: ALTIN }],
];
const kemerli = (x: number, y: number, r: number, z: number, tas: string, ic = IC): Komut[] => [
  ["e", x, y, r + 2, r + 2, tas], ["r", x - r - 2, y, r * 2 + 4, z - y, tas],
  ["e", x, y, r, r, ic], ["r", x - r, y, r * 2, z - y, ic],
];
const agac = (x: number, y: number): Komut[] => [
  ["r", x - 2, y, 4, 25, "#604638"], ["e", x, y, 13, 16, "#315b4c"], ["e", x - 4, y - 6, 9, 12, "#598348"],
  ["e", x + 2, y - 11, 8, 8, "#79a74f"], ["e", x + 6, y + 2, 7, 7, "#457144"],
];

export const YAPILAR: Record<string, Resim> = {
  camDurak: {
    w: 62, h: 44, ox: 0, oy: -44, sh: [31, 41, 29, 2],
    ciz: [
      ["blok", 5, 10, 52, 29, "#263850"],
      ...her([25, 41], x => [["r", x, 13, 14, 24, "#79b5ba"], ["l", x + 1, 22, x + 9, 14, "#bbeced"], ["r", x, 25, 14, 2, "#97fff6"]]),
      ["blok", 7, 14, 16, 21, "#fff5d1"], ["r", 9, 16, 12, 3, "#137586"],
      ...her([21, 24, 27, 30], y => [["r", 9, y, 4, 1, "#a83642"], ["r", 15, y, 6, 1, "#344561"]]),
      ...her([5, 54], x => [["blok", x, 11, 3, 31, "#263850"], ["r", x, 12, 1, 29, "#98cbcd"]]),
      ...her([29, 49], x => [["r", x, 36, 3, 7, "#253452"]]),
      ["blok", 27, 31, 25, 3, "#9b5845"], ["blok", 26, 36, 27, 3, "#e2a467"],
      ["r", 2, 4, 58, 3, "#2ecbbb"], ["r", 5, 3, 52, 1, "#86fff2"],
      ["blok", 2, 5, 58, 9, "#05848d"], ["r", 3, 5, 56, 1, "#62fae4"], ["harf", 11, 6, "GÜLHANE", "#ffffdf"],
    ],
    gece: [["r", 6, 14, 49, 1, "#c8fffb"], ["r", 9, 16, 12, 1, "#afe5ef"]],
    parlak: [[3, 6, 56, 7], [8, 15, 14, 19]], projektor: [[30, 21, 24, "#66ece1"]],
  },
  // The open street of the Arasta, kilims hung out over the low shop fronts.
  arasta: {
    w: 136, h: 96, ox: 0, oy: 0,
    ciz: [
      ["tas", 5, 33, 126, 58, "#dfbf9d"], ["cati", 2, 18, 132, 19, "#b9553e", 20, "kiremit"],
      ...her([18, 41, 95, 118], x => [
        ["cam", x - 9, 44, 18, 38, "#633838"], ["blok", x - 11, 81, 22, 11, "#955440"],
        ["r", x - 10, 45, 20, 5, "#624442"], ["r", x - 9, 46, 18, 1, ALTIN],
        ...her([x - 8, x], u => [["blok", u, 81, 7, 9, "#9d374a"], ["e", u + 3, 84, 3, 2, AK], ["e", u + 3, 84, 1, 1, IC]]),
      ]),
      ...her([11, 34, 88, 111], x => {
        const c = x % 2 ? "#b32f41" : "#1d747f";
        return [["blok", x, 53, 14, 23, c], ["r", x + 2, 55, 10, 19, "#ecd094"], ["r", x + 4, 56, 6, 17, c],
          ...her([59, 64, 69], y => [["e", x + 7, y, 3, 2, ALTIN], ["p", x + 7, y, "#25446b"]]), ...her([x + 1, x + 4, x + 7, x + 10], u => [["r", u, 76, 1, 3, AK]])];
      }),
      ["almasik", 52, 20, 32, 72, "#e9c99d", "#a56753"], ["cati", 47, 6, 42, 16, "#bf6242", 14, "kiremit"],
      ...kemerli(68, 60, 12, 93, AK), ["r", 61, 67, 14, 26, "#8f5842"], ["r", 64, 70, 8, 23, "#eac3a2"],
      ["levha", 68, 29, "ARASTA", "#70303d", ISIK],
    ],
    gece: [...her([18, 41, 95, 118], x => [["r", x - 8, 49, 16, 1, "#ffca75"]]), ["e", 68, 56, 2, 3, ISIK]],
    isiyan: true, projektor: [[68, 73, 36, "#ffac60"]],
  },
  // Four three-gallery minarets by the prayer hall, two shorter ones by the court.
  cami: {
    w: 278, h: 198, ox: 0, oy: 0,
    ciz: [
      ...her([15, 263], x => minare(x, 177, 148, 2, "#d0c2b1", "#667f93")),
      ...her([42, 236], x => minare(x, 170, 168, 3, "#f0e5d4", "#4f6783")),
      ...her([68, 210], x => minare(x, 158, 141, 3, "#c7beae", "#6d8297")),
      ["tas", 51, 128, 176, 56, "#c8bdae"], ["tas", 83, 98, 112, 42, TAS],
      ["govde", 95, 71, 88, 31, TAS], ["kubbe", 139, 71, 45, 26, "#94adbf"], ...alem(139, 45),
      ["r", 92, 71, 94, 2, MERMER], ...pencereler(97, 181, 14, [75], 4, 11, MERMER, "kemer"),
      ...her([87, 191], x => [
        ["govde", x - 8, 87, 16, 42, TAS], ["kubbe", x, 87, 9, 8, KURSUN], ["r", x, 75, 1, 5, ALTIN],
        ["r", x - 9, 89, 18, 2, MERMER], ["kemer", x - 3, 94, 6, 13, MERMER],
      ]),
      ...her([84, 194], x => [
        ["govde", x - 30, 126, 60, 24, "#cfc5b8"], ["kubbe", x, 126, 30, 17, KURSUN],
        ...pencereler(x - 25, x + 25, 7, [129], 4, 9, MERMER, "kemer"),
      ]),
      ["govde", 96, 111, 86, 30, TAS], ["kubbe", 139, 111, 44, 22, "#8ca7bc"], ["r", 94, 111, 90, 2, MERMER],
      ...pencereler(100, 178, 10, [115], 5, 11, MERMER, "kemer"),
      ...her([92, 186], x => [["govde", x - 8, 118, 16, 34, TAS], ["kubbe", x, 118, 9, 8, KURSUN], ["r", x - 9, 118, 18, 2, MERMER], ["kemer", x - 3, 122, 6, 11, MERMER]]),
      ...her([67, 108, 170, 211], x => [["kubbe", x, 150, 21, 13, "#8ca7bc"], ["r", x - 20, 150, 40, 10, TAS]]),
      ["kubbe", 139, 147, 30, 17, KURSUN], ["r", 109, 147, 60, 11, MERMER], ...pencereler(114, 164, 7, [149], 4, 7, TAS, "kemer"),
      ["tas", 4, 167, 270, 26, "#d6c8b2"], ["blok", 3, 164, 272, 4, MERMER],
      ...her([14, 34, 54, 74, 94, 184, 204, 224, 244, 264], x => [
        ["kubbe", x, 164, 10, 8, "#8ca7bc"], ["kemer", x - 4, 171, 8, 16, MERMER], ["korkuluk", x - 5, 181, 10, "#657287"],
      ]),
      ["tas", 107, 158, 64, 29, TAS], ["r", 103, 157, 72, 3, MERMER], ...kemerli(139, 178, 10, 188, MERMER),
      ...her([111, 121, 152, 162], x => [["sutun", x, 165, 22, MERMER]]),
      ...her(dizi(0, 5, 1), i => [["r", 107 - 5 * i, 187 + i * 2, 64 + 10 * i, 2, i % 2 ? "#bbaea4" : MERMER]]),
    ],
    gece: [
      ...her([15, 263], x => her([84, 121], y => [["r", x - 9, y, 18, 2, ISIK]])),
      ...her([42, 236], x => her([57, 89, 121], y => [["r", x - 9, y, 18, 2, ISIK]])),
      ...her([68, 210], x => her([72, 96, 120], y => [["r", x - 9, y, 18, 1, ISIK]])),
      ["r", 96, 71, 86, 1, "#c5ecfe"], ["r", 100, 111, 78, 1, "#fde2a6"], ["r", 138, 35, 2, 8, ISIK], ["e", 139, 175, 2, 2, ISIK],
    ],
    isiyan: true, projektor: [[42, 92, 37, "#ffe0ad"], [236, 92, 37, "#ffe0ad"], [139, 73, 53, "#c5e8ff"], [93, 138, 44, "#fac279"], [185, 138, 44, "#fac279"], [139, 173, 30, "#ffcc74"]],
  },
  // The heavy masonry and the timber balcony projecting over the Hippodrome.
  saray: {
    w: 156, h: 117, ox: 0, oy: 0,
    ciz: [
      ["almasik", 6, 28, 144, 85, "#c3b39b", "#9c7164"], ["cati", 3, 11, 150, 18, "#71586a", 26, "arduvaz"],
      ...her([14, 98], x => [...pencereler(x, x + 44, 3, [35], 8, 18, MERMER, "kemer"), ...pencereler(x, x + 44, 3, [62], 7, 11, TAS)]),
      ["tas", 6, 79, 144, 34, "#ac9c85"], ["r", 5, 78, 146, 3, TAS], ...pencereler(18, 52, 2, [91], 6, 13, "#807769"), ...pencereler(104, 138, 2, [91], 6, 13, "#807769"),
      ...kemerli(78, 99, 12, 113, MERMER), ["r", 69, 99, 18, 14, "#764636"], ["r", 77, 99, 2, 14, IC],
      ["r", 60, 27, 36, 27, "#58343a"], ["cati", 55, 18, 46, 13, "#7d4337", 10, "kiremit"],
      ...her([61, 76, 91], x => [["blok", x, 31, 4, 27, "#965538"]]), ["korkuluk", 58, 49, 40, "#c3704f"], ["blok", 58, 56, 40, 4, "#6a4040"],
      ...her([61, 90], x => [["blok", x, 60, 5, 7, "#815045"]]), ...agac(15, 87), ...agac(141, 87),
      ["levha", 78, 67, "İBRAHİM PAŞA SARAYI", "#423946", AK],
    ],
    gece: [["r", 62, 31, 32, 1, ISIK], ["e", 78, 94, 2, 2, ISIK]],
    isiyan: true, projektor: [[78, 73, 47, "#ffcb83"]],
  },
  // Section through the entrance. The next row of columns is dimly seen behind the first.
  sarnic: {
    w: 138, h: 116, ox: 0, oy: 0,
    ciz: [
      ["tas", 26, 18, 86, 28, "#e0bca9"], ["cati", 21, 4, 96, 14, "#b3523d", 14, "kiremit"],
      ...her([32, 94], x => [["cam", x, 29, 12, 13, MERMER]]), ["r", 58, 29, 22, 16, IC],
      ["tugla", 3, 45, 132, 68, "#754337"], ["blok", 2, 44, 134, 5, "#c8b199"],
      ["r", 5, 62, 128, 48, "#241828"], ["r", 5, 96, 128, 16, "#145255"],
      ...her([24, 54, 84, 114], x => [
        ...kemerli(x, 69, 14, 94, "#a86545", "#452a34"),
        ...kemerli(x, 73, 9, 94, "#744138", "#1c192a"), ["govde", x - 2, 75, 4, 20, "#74555b"],
        ["r", x - 5, 73, 10, 3, "#855a52"], ["p", x + 6, 90, ALTIN],
      ]),
      ...her([9, 39, 69, 99, 129], x => [
        ["govde", x - 4, 69, 8, 32, "#b89172"], ["blok", x - 6, 67, 12, 4, "#d39a6c"], ["blok", x - 5, 99, 10, 4, "#6a534e"],
        ["r", x - 4, 104, 8, 4, "#48827c"], ["r", x - 5, 109, 9, 1, "#64aca4"],
      ]),
      ["korkuluk", 31, 87, 77, "#855744"], ["blok", 29, 94, 81, 3, "#b48760"], ["levha", 69, 16, "YEREBATAN SARNICI", "#843339", AK],
    ],
    gece: [...her([9, 39, 69, 99, 129], x => [["r", x - 3, 98, 3, 2, "#ffac53"], ["r", x - 5, 104, 8, 1, "#ed994f"], ["r", x - 3, 108, 6, 1, "#85dbbb"]])],
    isiyan: true, projektor: [[69, 31, 32, "#ffe2a0"], [40, 88, 27, "#ed7441"], [98, 88, 27, "#ed7441"]],
  },
  // In 2017 the museum's enormous rose-coloured arch faces the garden.
  aya: {
    w: 278, h: 192, ox: 0, oy: 0,
    ciz: [
      ...minare(19, 175, 160, 1, "#d8cebc", "#5a718c"), ...minare(259, 181, 162, 1, "#e5d8bd", "#617787"),
      ...minare(71, 139, 108, 1, "#ccc0ad", "#4e6782"), ...minare(213, 155, 153, 1, "#d08669", "#596477"),
      ["tugla", 43, 107, 192, 65, "#b76054"], ["cati", 40, 89, 198, 19, "#a75b4c", 28, "kiremit"],
      ["tas", 83, 72, 112, 73, "#dfab93"], ["govde", 87, 58, 104, 22, "#dba590"],
      ["kubbe", 139, 58, 54, 29, "#a0afb3"], ...alem(139, 29), ["r", 84, 58, 110, 2, MERMER],
      ...pencereler(89, 189, 16, [62], 4, 11, "#c88571", "kemer"),
      ...her([72, 206], x => [
        ["govde", x - 27, 104, 54, 29, "#e3aa86"], ["kubbe", x, 104, 28, 17, KURSUN], ["r", x - 27, 104, 54, 2, TAS],
        ...pencereler(x - 22, x + 22, 6, [108], 4, 11, MERMER, "kemer"),
      ]),
      ["alinlik", 80, 73, 118, 16, "#994b42"], ["r", 86, 88, 106, 68, "#e7ae94"],
      ...kemerli(139, 130, 43, 163, "#b4634d", "#773943"), ...kemerli(139, 130, 37, 163, "#eeaa80", "#bc6550"),
      ...pencereler(121, 157, 5, [100], 4, 10, "#e8a685", "kemer"),
      ...pencereler(109, 169, 7, [115], 5, 14, "#e8a685", "kemer"), ...pencereler(107, 171, 7, [136], 6, 17, "#ffca97", "kemer"),
      ["r", 101, 132, 76, 2, "#e7ac77"],
      ...her([85, 193], x => [
        ["tas", x - 10, 78, 20, 93, "#f1c0a0"], ["blok", x - 11, 74, 22, 6, "#ffcfad"], ["kubbe", x, 74, 9, 4, "#ae816d"],
        ["r", x + 6, 81, 4, 80, "#b77a66"], ["r", x - 2, 88, 3, 7, "#693949"], ["r", x - 2, 110, 3, 7, "#693949"],
      ]),
      ...her([59, 219], x => [
        ["tas", x - 23, 147, 46, 36, "#c5b8a1"], ["kubbe", x, 147, 24, 18, "#a8b7ba"],
        ...pencereler(x - 18, x + 18, 4, [153], 5, 13, MERMER, "kemer"),
      ]),
      ["tas", 82, 159, 114, 28, "#bd9184"], ["cati", 78, 145, 122, 15, "#889ca8", 24, "arduvaz"],
      ...her([88, 165], x => [...pencereler(x, x + 25, 3, [165], 6, 16, MERMER, "kemer")]),
      ...kemerli(139, 178, 10, 187, MERMER), ["r", 11, 186, 256, 4, "#d2c6b4"], ...agac(27, 160), ...agac(249, 160),
      ["levha", 139, 153, "AYASOFYA MÜZESİ", "#763244", MERMER],
    ],
    gece: [
      ["r", 10, 70, 18, 2, ISIK], ["r", 250, 74, 18, 2, ISIK], ["r", 62, 86, 18, 1, ISIK], ["r", 204, 57, 18, 2, ISIK],
      ["r", 85, 58, 108, 1, "#ffd8bf"], ["r", 113, 132, 52, 1, "#ffb786"], ["e", 139, 177, 2, 2, ISIK],
    ],
    isiyan: true, projektor: [[139, 73, 64, "#ffba91"], [101, 132, 54, "#ff8351"], [177, 132, 54, "#ff8351"], [19, 81, 28, ISIK], [259, 83, 28, ISIK]],
  },
  evler: {
    w: 156, h: 122, ox: 0, oy: 0,
    ciz: [
      ...her([0, 1, 2], i => {
        const x = 5 + i * 50, y = [31, 18, 26][i], c = ["#91b7c1", "#c2c19e", "#e9bb9e"][i], k = ton(c, 0.65);
        return [
          ["blok", x, y, 46, 118 - y, c], ["cati", x - 3, y - 13, 52, 14, "#935144", 13, "kiremit"],
          ...her(dizi(y + 4, 20, 4), v => [["r", x + 1, v, 43, 1, ton(c, 0.92)]]),
          ["r", x, y, 46, 3, AK], ...pencereler(x + 5, x + 41, 3, [y + 7], 8, 13, MERMER),
          ["blok", x - 1, y + 25, 48, 25, ton(c, 1.1)], ["r", x - 2, y + 23, 50, 3, MERMER],
          ...pencereler(x + 3, x + 43, 4, [y + 28], 7, 17, AK),
          ...her([x + 2, x + 39], u => [["blok", u, y + 50, 5, 7, k]]),
          ["blok", x + 15, 91, 16, 27, k], ["cam", x + 19, 94, 8, 10, MERMER], ["r", x + 22, 94, 1, 23, k], ["p", x + 26, 109, ALTIN],
          ...her([x + 6, x + 37], u => [["cam", u - 3, 91, 6, 12, AK], ["r", u - 5, 106, 10, 5, "#9e5239"], ["e", u, 105, 5, 3, "#49805a"], ["e", u - 2, 104, 2, 2, "#ed4876"]]),
        ];
      }),
      ["r", 2, 117, 152, 3, "#beb1a6"],
    ],
    gece: [...her([28, 78, 128], x => [["r", x - 1, 87, 3, 3, ISIK]])], isiyan: true, projektor: [[78, 100, 26, "#ffcd84"]],
  },
  // A single portal, flanked by two blind niches. The gilded lattice is above the opening.
  kapi: {
    w: 158, h: 107, ox: 0, oy: 0,
    ciz: [
      ["tas", 4, 13, 150, 91, "#deccb2"], ["r", 4, 91, 150, 13, "#c2baae"],
      ...her(dizi(5, 30, 5), x => [["blok", x, 9, 3, 6, TAS]]), ["blok", 2, 6, 154, 4, MERMER],
      ["blok", 53, 13, 52, 91, MERMER], ...kemerli(79, 41, 18, 54, TAS, "#3b3631"),
      ...her(dizi(0, 6, 1), i => [["l", 62, 41 + 2 * i, 90, 28 + 2 * i, "#b89042"], ["l", 68, 28 + 2 * i, 96, 41 + 2 * i, "#b89042"]]),
      ...her([46, 112], x => [
        ["blok", x - 11, 40, 22, 64, MERMER], ...kemerli(x, 65, 7, 98, TAS, "#c4b9ab"),
        ["r", x - 7, 75, 14, 23, MERMER], ["r", x - 7, 45, 14, 7, "#393735"], ["r", x - 6, 48, 12, 1, ALTIN],
      ]),
      ...kemerli(79, 81, 11, 104, "#b5a795", "#273933"), ["r", 73, 91, 12, 13, "#929f72"],
      ...her([62, 91], x => [["sutun", x, 57, 47, AK]]), ["e", 79, 63, 5, 5, ALTIN], ["e", 79, 63, 3, 3, IC],
      ["r", 60, 48, 38, 9, "#2f3736"], ...her(dizi(63, 8, 4), x => [["r", x, 50, 1, 5, ALTIN], ["r", x - 1, 53, 4, 1, ALTIN]]),
      ...agac(16, 79), ...agac(142, 79),
    ],
    gece: [["r", 62, 56, 34, 1, "#ffd595"], ["r", 78, 62, 2, 2, ISIK]],
    isiyan: true, projektor: [[79, 56, 52, "#ffdb96"], [79, 97, 24, "#ffc876"]],
  },
  // Soğukçeşme Gate, narrow marble opening beside a broader brick one.
  gulhane: {
    w: 116, h: 98, ox: 0, oy: 0,
    ciz: [
      ...her([17, 37, 59, 92], x => agac(x, 28 + x % 11)),
      ["tas", 3, 39, 110, 56, "#aba090"], ["tas", 57, 28, 56, 67, "#bfb5a3"],
      ["r", 2, 36, 57, 4, "#a16650"], ["r", 56, 25, 58, 4, "#a16650"],
      ...kemerli(26, 72, 17, 95, "#a7654b", "#264532"), ["blok", 69, 51, 33, 44, MERMER], ...kemerli(85, 73, 11, 95, TAS, "#24453f"),
      ...her([26, 85], x => [["e", x, 78, 9, 8, "#51844d"], ["alinlik", x - 8, 77, 16, 18, "#cdba9a"]]),
      ["blok", 48, 64, 14, 31, MERMER], ["alinlik", 47, 60, 16, 7, MERMER], ["r", 51, 71, 8, 3, "#536561"], ["r", 54, 78, 2, 4, ALTIN], ["r", 49, 88, 12, 4, TAS],
      ["levha", 73, 39, "GÜLHANE PARKI", "#24584c", MERMER],
    ],
    gece: [["r", 46, 56, 2, 3, ISIK], ["r", 104, 60, 2, 3, ISIK]], isiyan: true, projektor: [[78, 72, 38, "#ffbc85"]],
  },
  mulk: {
    w: 116, h: 114, ox: 0, oy: 0,
    ciz: [
      ["blok", 8, 34, 100, 77, "#edb080"], ["r", 9, 77, 98, 34, "#d39775"], ["blok", 6, 32, 104, 4, AK],
      ...her([22, 91], x => [["r", x, 14, 2, 18, "#533645"], ["r", x - 3, 25, 9, 2, MERMER], ["r", x - 10, 24, 3, 8, "#644339"], ["r", x + 9, 24, 3, 8, "#644339"], ["kubbe", x, 15, 18, 11, "#b23c42"], ["r", x - 17, 15, 34, 3, AK]]),
      ["korkuluk", 7, 25, 102, "#584258"], ["blok", 3, 35, 110, 4, MERMER],
      ...her([16, 39, 62, 85], x => [["cam", x, 45, 15, 22, AK], ["korkuluk", x - 2, 61, 19, "#734538"]]),
      ["r", 7, 70, 102, 4, MERMER], ["blok", 46, 83, 24, 28, "#793d34"], ["cam", 50, 86, 16, 16, TAS], ["r", 57, 86, 2, 24, "#673a3b"],
      ...her([14, 78], x => [["cam", x, 84, 24, 17, AK], ["blok", x, 103, 24, 6, "#963c3e"], ...her([x + 3, x + 11, x + 19], u => [["e", u, 102, 4, 3, "#56744a"], ["e", u, 101, 2, 2, "#ff3d71"]])]),
      ["levha", 58, 18, "PANSİYON", "#314568", MERMER], ["levha", 58, 69, "SATILIK", "#aa223d", AK],
    ],
    gece: [...her([14, 27, 89, 102], x => [["r", x, 18, 2, 3, ISIK]]), ["r", 46, 81, 24, 1, "#ff957c"]],
    isiyan: true, parlak: [[33, 18, 50, 11], [36, 69, 44, 11]], projektor: [[58, 91, 28, "#ffb163"]],
  },
  // The three monuments along the spine of the Hippodrome.
  dikili: {
    w: 48, h: 119, ox: 0, oy: -119, sh: [24, 115, 22, 3],
    ciz: [
      ["blok", 3, 111, 42, 6, "#968e89"], ["tas", 7, 93, 34, 18, TAS], ["blok", 5, 90, 38, 4, MERMER],
      ...her([11, 18, 25, 32], x => [["r", x, 96, 4, 12, "#968071"], ["r", x - 1, 100, 6, 4, "#bd9f87"], ["e", x + 2, 97, 2, 2, MERMER]]),
      ...her([15, 28], x => [["blok", x, 86, 5, 5, "#554842"]]),
      ["alinlik", 17, 2, 14, 11, "#bd8369"], ["r", 17, 13, 14, 31, "#bc846c"], ["r", 16, 44, 16, 43, "#b47d64"],
      ["r", 26, 13, 5, 74, "#885c56"], ["r", 31, 44, 1, 43, "#885c56"], ["r", 17, 13, 1, 74, "#efbe8f"],
      ...her(dizi(16, 7, 10), y => [["satir", 19, y, [".xxxx", "..x..", ".xxx.", ".....", "x...x", ".xxx.", "..x..", "xxx.."], { x: "#714b4b" }]]),
    ],
    gece: [["r", 9, 110, 3, 2, ISIK], ["r", 36, 110, 3, 2, ISIK]], isiyan: true, projektor: [[24, 84, 34, "#ffbb73"]],
  },
  yilan: {
    w: 40, h: 57, ox: 0, oy: -57, sh: [20, 51, 18, 5],
    ciz: [
      ["e", 20, 49, 18, 6, "#b09b8e"], ["e", 20, 48, 14, 4, "#614949"], ["r", 15, 7, 10, 42, "#24474c"],
      ...her(dizi(3, 6, 7), y => [["satir", 13, y, ["..........bb.", "........abbb.", "......aabbbb.", "....aabbbbcc.", "..aabbbbccc..", ".abbbbccc....", ".bbbccc......", ".bcc........."], { a: "#91c8bd", b: "#528e85", c: "#315b58" }]]),
      ["korkuluk", 3, 46, 34, "#484251"],
    ],
    gece: [["r", 11, 46, 2, 1, "#8ceee5"], ["r", 28, 46, 2, 1, "#8ceee5"]], isiyan: true, projektor: [[20, 34, 19, "#73cbcb"]],
  },
  orme: {
    w: 42, h: 130, ox: 0, oy: -130, sh: [21, 125, 20, 3],
    ciz: [
      ["blok", 3, 121, 36, 7, "#99938a"], ["blok", 6, 116, 30, 6, TAS], ["alinlik", 14, 2, 14, 10, "#b9aa9e"],
      ...her(dizi(0, 6, 1), i => [["tas", 14 - i, 12 + i * 18, 14 + 2 * i, 18, "#c4bbb0"], ["tas", 24, 12 + i * 18, 4 + i, 18, "#928981"]]),
      ...her([23, 36, 49, 57, 72, 81, 106], y => [["r", 12 + y % 9, y, 5, 3, "#746b69"], ["r", 12 + y % 9, y + 3, 4, 1, MERMER]]),
      ["r", 24, 77, 6, 6, "#544a45"], ["r", 22, 83, 5, 4, "#736561"],
    ],
    gece: [["r", 8, 121, 2, 1, ISIK], ["r", 31, 121, 2, 1, ISIK]], isiyan: true, projektor: [[21, 99, 32, "#ffbd7c"]],
  },
  // Dark polished shafts, copper roof and gilded interior of the German Fountain.
  alman: {
    w: 90, h: 89, ox: 0, oy: -89, sh: [45, 84, 43, 4],
    ciz: [
      ["kubbe", 45, 46, 27, 16, "#c69549"], ["r", 19, 45, 52, 4, "#775342"],
      ["kubbe", 45, 26, 39, 19, "#4c998a"], ["r", 44, 2, 2, 7, ALTIN], ["e", 45, 4, 3, 2, "#8c8365"],
      ["r", 5, 26, 80, 4, "#685c4e"], ["r", 7, 30, 76, 8, MERMER], ["korkuluk", 8, 24, 74, "#659285"],
      ...her([10, 31, 59, 80], x => [
        ["govde", x - 3, 48, 6, 22, "#42404a"], ["blok", x - 4, 46, 8, 5, "#76634b"],
        ["r", x - 3, 37, 6, 10, MERMER], ["l", x - 2, 44, x + 5, 37, MERMER], ["l", x + 2, 44, x - 5, 37, MERMER],
      ]),
      ...her([20, 45, 70], x => [["e", x, 34, 3, 3, ALTIN], ["e", x, 34, 2, 2, "#51575a"]]),
      ["blok", 5, 67, 80, 18, MERMER], ["blok", 3, 65, 84, 4, TAS], ["korkuluk", 35, 59, 20, "#654c38"],
      ...her([18, 72], x => [["e", x, 74, 3, 4, "#bb9458"], ["r", x - 1, 75, 2, 4, "#665746"], ["r", x - 5, 80, 10, 2, TAS]]),
      ...her(dizi(0, 6, 1), i => [["r", 35 - 2 * i, 69 + i * 3, 20 + i * 4, 3, i % 2 ? "#bcac9e" : AK]]),
    ],
    gece: [["r", 21, 45, 48, 1, "#ffda6a"], ...her([10, 31, 59, 80], x => [["r", x - 2, 49, 4, 1, ISIK]])],
    isiyan: true, projektor: [[45, 43, 37, "#ffcb65"]],
  },
  havuz: {
    w: 148, h: 63, ox: 0, oy: -63,
    ciz: [
      ["e", 74, 45, 72, 16, "#978f90"], ["e", 74, 42, 72, 16, MERMER], ["e", 74, 42, 67, 13, "#287da4"], ["e", 74, 43, 60, 9, "#49b5bf"],
      ...her(dizi(0, 11, 1), i => {
        const x = 14 + 12 * i, h = 35 - Math.abs(5 - i) * 5;
        return [["e", x, 43, 6, 2, "#a7e9ed"], ["l", x - 1, 42, x - 3, 43 - h, "#a1e2f9"], ["l", x + 1, 42, x + 4, 45 - h, "#75d7ea"],
          ["r", x, 42 - h, 1, h, MERMER], ["p", x, 39 - h, AK], ["p", x - 4, 40 - h, "#bcf5ff"]];
      }),
    ],
    gece: [...her(dizi(0, 11, 1), i => {
      const x = 14 + 12 * i, h = 35 - Math.abs(5 - i) * 5, c = ["#72f6e6", "#ef8cc8", "#9facff"][i % 3];
      return [["r", x, 42 - h, 1, h, c], ["r", x - 3, 43, 7, 1, c], ["r", x - 1, 46, 4, 1, c]];
    })],
    isiyan: true, projektor: [[74, 38, 26, "#8adffd"]],
  },
  lala: {
    w: 77, h: 28, ox: 0, oy: -28,
    ciz: [
      ["e", 38, 18, 36, 8, "#295746"], ["e", 38, 16, 35, 8, "#488c51"],
      ...her(dizi(0, 9, 1), i => {
        const x = 6 + i * 8, y = 3 + Math.floor(Math.abs(4 - i) * 1.45);
        return [["r", x, y + 5, 1, 10, "#a1c757"], ["l", x, y + 13, x - 4, y + 9, "#80b558"], ["l", x, y + 12, x + 4, y + 7, "#c0d857"],
          ["satir", x - 3, y, ["a..b..b", "aa.b.bb", "aaabbbb", ".aabbb.", "..bbb.."], { a: AK, b: ["#ffc33d", "#fb344e", "#e85095"][i % 3] }]];
      }),
    ],
  },
  sehpa: {
    w: 63, h: 43, ox: 0, oy: -43, sh: [31, 38, 29, 3],
    ciz: [
      ...her([7, 52], x => [["blok", x, 20, 4, 20, "#823e2a"]]), ["blok", 3, 15, 57, 11, "#ac6440"],
      ["blok", 5, 7, 38, 14, "#796155"], ["r", 7, 9, 33, 10, "#8be4d6"],
      ...her([12, 23, 34], x => [["e", x, 14, 5, 4, "#206199"], ["e", x - 1, 13, 4, 3, "#fb886a"], ["e", x - 2, 12, 2, 1, AK]]),
      ["l", 27, 14, 42, 2, "#633229"], ["r", 41, 2, 4, 2, "#ad8755"],
      ...her([46, 53], x => [["r", x, 10, 5, 9, "#e2caaf"], ["r", x, 12, 5, 6, x === 46 ? "#be3451" : "#2c6795"], ["r", x + 2, 4, 1, 8, "#664035"]]),
    ],
    gece: [["r", 9, 19, 30, 1, "#8be4d6"]], isiyan: true, projektor: [[25, 18, 17, "#e9bd6e"]],
  },
  dolmus: dolmus("#ffc21f"), bayrak: bayrakDiregi(),
};
