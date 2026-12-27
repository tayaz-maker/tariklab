// The square in 2017. Stone, green bronze and pale Ankara concrete in daylight, cobalt glass and amber lamps after work.
import type { Komut, Resim } from "../../../plan.ts";
import { bayrakDiregi, dolmus, her, minare, neonKapi, pencereler, ton } from "../../ortak.yapilar.ts";

const ink = "#18203c", steel = "#52617b", sun = "#ffe7a2", blue = "#57dafa", milk = "#fff4dc";

// The two men of green bronze stand side by side before the stone, an older one with his staff and a younger one with his hand on his shoulder: broad,
// facing whoever comes, the light on their chests from the left.
const bronze = { d: "#1b3037", s: "#385452", m: "#58746a", l: "#94a88a", h: "#c9cfa6" };
const adam = (cx: number, y: number, yasli: boolean): Komut[] => {
  const { d, s, m, l, h } = bronze, y0 = yasli ? 1 : -1; // which side the free arm is on
  return [
    // legs, apart, the weight on one of them
    ["r", cx - 8, y + 27, 7, 10, m], ["r", cx + 2, y + 27, 7, 10, s], ["r", cx - 8, y + 27, 2, 9, l], ["r", cx + 2, y + 27, 1, 9, m],
    ["r", cx - 8, y + 37, 5, 8, m], ["r", cx + 4, y + 37, 5, 8, s], ["p", cx - 7, y + 37, h], ["r", cx - 8, y + 38, 1, 6, l], ["l", cx - 1, y + 29, cx - 1, y + 36, d], ["l", cx + 1, y + 29, cx + 1, y + 36, d],
    ["r", cx - 10, y + 44, 8, 2, s], ["r", cx + 3, y + 44, 8, 2, d], ["r", cx - 10, y + 44, 4, 1, l],
    // the cloth round the hips
    ["r", cx - 8, y + 24, 17, 5, s], ["r", cx - 8, y + 24, 17, 1, l], ["l", cx - 4, y + 25, cx - 6, y + 28, d], ["l", cx + 1, y + 25, cx, y + 28, d], ["l", cx + 5, y + 25, cx + 6, y + 28, d],
    // the chest and what lies under it
    ["r", cx - 10, y + 10, 21, 4, m], ["r", cx - 9, y + 14, 19, 4, m], ["r", cx - 7, y + 18, 15, 6, m], ["r", cx + 5, y + 14, 5, 5, s], ["r", cx + 4, y + 18, 4, 6, s],
    ["r", cx - 9, y + 10, 8, 2, l], ["r", cx - 8, y + 12, 7, 3, l], ["r", cx + 1, y + 12, 6, 2, l], ["r", cx - 7, y + 11, 4, 1, h], ["l", cx - 8, y + 16, cx - 2, y + 16, d], ["l", cx + 1, y + 16, cx + 7, y + 16, d],
    ["l", cx, y + 12, cx, y + 23, s], ["l", cx - 4, y + 19, cx + 3, y + 19, s], ["l", cx - 4, y + 21, cx + 3, y + 21, s],
    // neck and head: short hair, and a beard on the older one
    ["r", cx - 2, y + 8, 5, 3, s], ["e", cx + 0.5, y + 4, 4, 5, m], ["r", cx - 3, y + 2, 2, 5, l], ["r", cx - 3, y - 1, 7, 2, d], ["p", cx - 1, y + 4, d], ["p", cx + 2, y + 4, d], ["r", cx, y + 5, 1, 2, h],
    ...(yasli ? ([["r", cx - 2, y + 7, 6, 3, d], ["r", cx - 1, y + 10, 4, 1, d]] as Komut[]) : ([["l", cx - 1, y + 8, cx + 2, y + 8, d]] as Komut[])),
    // the arm that hangs down, and the hand
    ["r", cx + (y0 > 0 ? -13 : 10), y + 11, 4, 8, m], ["r", cx + (y0 > 0 ? -14 : 11), y + 18, 4, 8, s], ["r", cx + (y0 > 0 ? -13 : 10), y + 11, 1, 7, l], ["r", cx + (y0 > 0 ? -14 : 11), y + 25, 4, 3, m],
  ];
};

// One paired reflection in the pond. The neck and the tiny orange bill are single pixels at the far bank.
const swan = (x: number, y: number, dark: boolean): Komut[] => [
  ["e", x, y + 3, 11, 2.5, "#267594"], ["l", x - 12, y + 5, x + 7, y + 5, "#a4f3e8"],
  ["e", x, y, 9, 3.5, dark ? ink : "#cee5ef"], ["e", x - 2, y - 2, 6, 3, dark ? "#263049" : "#fffcee"],
  ["l", x + 6, y, x + 4, y - 8, dark ? ink : milk], ["l", x + 7, y, x + 5, y - 8, dark ? ink : milk],
  ["l", x + 6, y - 2, x + 5, y - 8, dark ? ink : "#c9e0ef"],
  ["e", x + 7, y - 9, 3, 2, dark ? ink : "#fffee8"], ["p", x + 8, y - 10, "#25161e"], ["l", x + 10, y - 9, x + 12, y - 8, "#ff7739"],
];

export const YAPILAR: Record<string, Resim> = {
  // The sheer ends and the gridded glass curtain of the tall block, on a long, low shop front.
  gokdelen: {
    w: 158, h: 136, ox: 0, oy: 0,
    ciz: [
      ["l", 48, 2, 48, 11, steel], ["p", 48, 1, "#fd5337"], ["blok", 39, 9, 65, 8, "#c2b7a1"],
      ["r", 20, 14, 112, 75, "#d7cbb7"], ["r", 23, 17, 103, 67, "#344859"], ["r", 126, 15, 7, 71, "#a79082"],
      ["r", 19, 14, 114, 3, milk],
      ...her([19, 26, 33, 40, 47, 54, 61, 68, 75], (y) => [
        ["r", 23, y, 102, 5, "#6f93a5"], ...pencereler(24, 125, 13, [y], 6, 5, "#a2b8be"),
        ["r", 23, y + 5, 103, 1, "#ebd9be"],
      ]),
      ...her([24, 55, 87, 118], (x) => [["r", x, 18, 1, 64, "#cad3d0"]]),
      ["r", 5, 84, 148, 45, "#cbb697"], ["r", 3, 81, 152, 4, milk], ["r", 5, 85, 148, 2, "#746568"],
      ...pencereler(7, 150, 18, [88, 97], 7, 8, "#9a8881"),
      ["r", 4, 105, 150, 23, "#36435f"], ...pencereler(9, 149, 10, [109], 12, 18, "#9ab4c5"),
      ["r", 2, 105, 154, 3, "#f3d4af"], ["r", 2, 108, 154, 1, "#86665e"], ["levha", 77, 98, "GÖKDELEN", "#172d49", sun],
      ["r", 3, 128, 152, 3, "#938582"], ["r", 1, 131, 156, 3, "#ccbeb0"],
    ],
    gece: [["p", 48, 1, "#ff334b"], ["r", 4, 107, 150, 1, sun]],
    parlak: [[48, 97, 58, 12], [3, 106, 152, 3]], projektor: [[36, 120, 36, "#fbcb78"], [119, 120, 35, blue]],
  },
  // The square's other corner: a pale box suspended over a dark glazed cut-out. No commercial signage.
  carsi: {
    w: 100, h: 104, ox: 0, oy: 0,
    ciz: [
      ["r", 5, 11, 90, 89, "#c3c6c9"], ["r", 7, 8, 87, 23, "#ece1d2"], ["r", 4, 9, 5, 88, "#faf3e4"],
      ...her([14, 22, 30, 38, 70, 78, 86], (x) => [["r", x, 13, 2, 10, "#594c54"], ["r", x + 2, 14, 1, 10, "#fcf4e6"]]),
      ["r", 10, 30, 80, 68, "#25384a"], ...her([34, 42, 50, 58, 66, 74, 82], (y) => [["r", 12, y, 74, 6, "#3f687f"], ["r", 13, y, 71, 1, "#82aec0"]]),
      ...her([18, 27, 36, 62, 71, 80], (x) => [["r", x, 30, 1, 60, "#22314b"]]),
      ["r", 41, 25, 18, 69, "#d1b7a4"], ["r", 41, 25, 3, 68, "#f2e3d7"],
      ["r", 47, 29, 9, 44, "#9c394e"], ["r", 49, 30, 5, 40, "#e96056"], ["levha", 50, 74, "ÇARŞI", ink, milk],
      ...pencereler(17, 81, 6, [89], 9, 10, steel), ["r", 2, 99, 96, 3, "#d4c8bf"],
    ],
    gece: [["r", 47, 29, 2, 43, "#ff5956"], ["r", 55, 29, 1, 43, "#ff8b68"]],
    parlak: [[45, 29, 13, 43], [31, 73, 38, 12]], projektor: [[50, 86, 42, "#ec967c"]],
  },
  guven: {
    w: 146, h: 92, ox: 0, oy: -90, sh: [73, 85, 70, 6],
    ciz: [
      ["tas", 35, 7, 76, 54, "#946f61"], ["r", 34, 5, 78, 3, "#d8ae8b"], ["r", 106, 7, 5, 53, "#715252"],
      ["r", 39, 11, 63, 48, "#5f4743"], ["r", 42, 14, 60, 45, "#b28c71"],
      ...her([27, 40, 53], (y) => [["r", 42, y, 60, 1, "#96725b"]]),
      ...her([29, 102], (x) => [["tas", x, 52, 15, 16, "#b38b72"], ["r", x - 1, 50, 17, 2, "#ddb390"]]),
      ["tas", 5, 62, 136, 23, "#b3876c"], ["r", 4, 61, 138, 2, "#dfb68d"],
      ...her([7, 112], (x) => [
        ["r", x, 65, 27, 16, "#7d5d52"],
        ...her([1, 7, 13, 19], (a) => [["e", x + a + 3, 68, 2, 2, "#bc9476"], ["l", x + a + 3, 70, x + a + 1, 79, "#c89d7c"], ["l", x + a + 4, 71, x + a + 6, 78, "#af8467"]]),
      ]),
      ["r", 36, 59, 74, 6, "#e0b990"], ["r", 36, 65, 74, 1, "#876656"],
      ["l", 43, 9, 43, 59, "#1b3037"], ["l", 44, 9, 44, 59, "#94a88a"], ...adam(57, 14, true), ...adam(84, 14, false),
      // the arm between them, over the older one's shoulder
      ["r", 68, 24, 8, 4, bronze.m], ["r", 68, 24, 8, 1, bronze.l], ["r", 65, 23, 4, 4, bronze.l], ["r", 72, 27, 4, 1, bronze.d],
      ["harf", 43, 71, "GÜVEN ANITI", "#433735"],
      ["r", 3, 84, 140, 3, "#856759"], ["r", 1, 87, 144, 3, "#cfafa0"],
    ],
    projektor: [[47, 54, 46, "#ffca82"], [98, 48, 48, "#ffce8a"]],
  },
  // Kocatepe: the second pair of minarets rises behind the half domes.
  kocatepe: {
    w: 236, h: 136, ox: 0, oy: 0,
    ciz: [
      ...her([46, 190], (x) => minare(x, 105, 97, 3, "#d7d7dc", "#3d4d69")),
      // The lead roof and its gilded crescent above the ring of narrow windows.
      ["kubbe", 118, 54, 39, 28, "#677f9c"], ["r", 78, 54, 80, 2, "#384569"],
      ["govde", 80, 56, 76, 15, "#eee6da"], ["r", 78, 56, 80, 1, "#fff8e4"],
      ...pencereler(83, 153, 10, [58], 4, 6, "#fff7e4", "kemer"),
      ["r", 117, 20, 2, 6, "#e8aa37"], ["e", 118, 23, 2, 2, "#ffcb55"], ["r", 115, 26, 6, 1, "#c98928"],
      ["satir", 114, 14, ["x......x", "x......x", "xx....xx", ".xxxxxg.", "..xxxg..", "...xg..."], { x: "#ffdb58", g: "#da8633" }],
      // The front half dome sits a step below the side pair.
      ["tas", 53, 78, 130, 24, "#e6ded7"],
      ...her([75, 161], (x): Komut[] => [
        ["kubbe", x, 78, 21, 13, "#788ca6"], ["r", x - 22, 78, 44, 2, "#485473"],
        ["r", x - 20, 80, 40, 1, "#fff8eb"], ["l", x, 61, x, 65, "#ffc44a"],
        ...pencereler(x - 12, x + 12, 3, [82], 5, 6, "#fff9ea", "kemer"),
      ]),
      ["govde", 88, 80, 60, 17, "#f3ebdd"], ["kubbe", 118, 80, 31, 15, "#536c8d"],
      ["r", 86, 80, 64, 2, "#384267"], ["r", 87, 82, 62, 1, "#fffae9"],
      ...pencereler(93, 143, 7, [84], 4, 6, "#fff9ef", "kemer"),
      ...her([85, 151], (x): Komut[] => [
        ["govde", x - 4, 75, 8, 15, "#e1d6c2"], ["kubbe", x, 75, 5, 5, "#637695"],
        ["r", x - 5, 75, 10, 1, "#fff9eb"], ["l", x, 67, x, 70, "#ffbb43"], ["r", x - 1, 78, 2, 4, "#53546e"],
      ]),
      ["tas", 19, 98, 198, 28, "#e8e2da"],
      ...her([47, 189], (x): Komut[] => [
        ["kubbe", x, 98, 19, 10, "#667d98"], ["r", x - 20, 98, 40, 2, "#435471"], ["l", x, 85, x, 88, "#ffcc56"],
      ]),
      ...her([82, 154], (x): Komut[] => [
        ["kubbe", x, 98, 14, 8, "#798fae"], ["r", x - 15, 98, 30, 2, "#435471"],
      ]),
      // Six small vaults along the arcade, with the far wall in deep shade.
      ["r", 21, 107, 194, 19, "#ede7dd"], ["r", 19, 105, 198, 2, "#fff7e9"], ["r", 20, 107, 196, 1, "#a69da3"],
      ...her([36, 57, 78, 158, 179, 200], (x): Komut[] => [
        ["kubbe", x, 105, 10, 5, "#889cb2"], ["r", x - 10, 104, 20, 1, "#536682"],
        ["e", x, 116, 9, 7, "#b6a8a7"], ["e", x, 117, 8, 7, "#4e5066"], ["r", x - 8, 117, 16, 9, "#4e5066"],
        ["kemer", x - 3, 115, 6, 9, "#857d81"], ["r", x - 1, 108, 2, 3, "#fff8df"],
      ]),
      ...her([23, 44, 65, 86, 145, 166, 187, 208], (x): Komut[] => [["sutun", x, 113, 13, "#fff5e2"]]),
      // A recessed marble portal, lapis and brass over the two wooden leaves.
      ["blok", 94, 93, 48, 33, "#d7cec6"], ["tas", 97, 95, 42, 31, "#f6eddb"],
      ["r", 92, 92, 52, 2, "#fff8e9"], ["r", 94, 94, 48, 1, "#a8968e"],
      ["e", 118, 111, 16, 12, "#a99a98"], ["r", 102, 111, 32, 15, "#a99a98"],
      ["e", 118, 112, 14, 12, "#4b4153"], ["r", 104, 112, 28, 14, "#4b4153"],
      ["r", 108, 96, 20, 3, "#1a686e"], ["r", 110, 97, 16, 1, "#f6c66d"],
      ["e", 118, 106, 4, 4, "#e3b46a"], ["e", 118, 106, 3, 3, "#277584"],
      ...her([97, 134], (x): Komut[] => [["sutun", x, 101, 25, "#fff9ea"], ["e", x + 2, 98, 2, 2, "#4a8493"]]),
      ...her([108, 119], (x): Komut[] => [
        ["blok", x, 111, 10, 15, "#8a4631"], ["r", x + 2, 113, 6, 5, "#602c2a"], ["r", x + 2, 120, 6, 4, "#602c2a"],
        ["r", x + 4, 114, 2, 2, "#efa94e"], ["r", x + 4, 121, 2, 1, "#efa94e"],
      ]),
      ["r", 115, 118, 1, 2, "#ffdb74"], ["r", 120, 118, 1, 2, "#ffdb74"],
      ...her([14, 222], (x): Komut[] => [
        ...minare(x, 126, 124, 3, "#f3eadb", "#334866"),
        ["govde", x - 8, 102, 16, 24, "#dfd8d2"], ["r", x - 9, 102, 18, 2, "#fffbed"],
        ["kemer", x - 2, 108, 4, 10, "#fffbed"], ["blok", x - 10, 121, 20, 5, "#dbd5ce"],
      ]),
      // The terrace and stairs widen towards the street.
      ["r", 3, 126, 230, 2, "#fff6e6"], ["tas", 5, 128, 226, 6, "#ada6ae"],
      ...her([0, 1, 2, 3], (i): Komut[] => [
        ["r", 91 - i * 6, 127 + i * 2, 54 + i * 12, 2, "#b8b0ba"],
        ["r", 91 - i * 6, 127 + i * 2, 54 + i * 12, 1, "#fff7eb"],
      ]),
    ],
    gece: [
      ...her([14, 222], (x) => her([52, 71, 90], (y): Komut[] => [["r", x - 9, y, 18, 1, "#fff5bb"], ["r", x - 8, y + 6, 16, 1, "#ffbc51"]])),
      ...her([46, 190], (x) => her([58, 69, 80], (y): Komut[] => [["r", x - 9, y, 18, 1, "#ffdb86"]])),
      ...her([36, 57, 78, 158, 179, 200], (x): Komut[] => [["e", x, 112, 1.5, 2, "#ffe7a4"]]),
      ["e", 118, 106, 2, 2, "#ffce65"], ["r", 104, 112, 1, 14, "#ffb341"], ["r", 131, 112, 1, 14, "#ffb341"],
    ],
    parlak: [[114, 14, 8, 13], [4, 52, 20, 48], [212, 52, 20, 48], [37, 58, 18, 26], [181, 58, 18, 26], [113, 102, 10, 8]],
    projektor: [[14, 72, 29, "#ffce7b"], [222, 72, 29, "#ffce7b"], [118, 60, 44, "#ffe4b8"], [60, 105, 33, "#ffc578"], [176, 105, 33, "#ffc578"], [118, 120, 28, "#ffab4d"]],
  },
  // Sıhhiye: the twisted bronze hoop is open to the sky. A stag between two bulls.
  hitit: {
    w: 118, h: 104, ox: -49, oy: -89, sh: [59, 95, 56, 6],
    ciz: [
      ["e", 59, 95, 56, 7, "#6e6267"], ["e", 59, 93, 56, 7, "#d2ba9c"], ["e", 59, 93, 53, 6, "#487242"],
      // Three legs of pale stone. The space below the braces stays clear.
      ...her([-1, 1], (s) => her([0, 1, 2, 3, 4, 5], (d): Komut[] => [
        ["l", 59 + s * 4, 74 + d, 59 + s * 40, 89 + d, d === 0 ? "#fff2cf" : d < 3 ? "#d7c3a5" : "#81716b"],
      ])),
      ["blok", 53, 76, 12, 19, "#d6c8b3"], ["r", 55, 77, 8, 7, "#857675"],
      ["blok", 47, 66, 24, 12, "#433c3d"], ["r", 51, 69, 16, 5, "#7d6245"], ["r", 54, 71, 10, 1, "#eeb75e"],
      ["blok", 34, 63, 50, 5, "#695544"], ["r", 36, 67, 46, 2, "#292834"],
      ...her([-1, 1], (s): Komut[] => [
        // The rim and its diagonal flutes, from the crown down to the two big horns.
        ...her([0, 1, 2, 3, 4], (d): Komut[] => [
          ["l", 59, 14 + d, 59 + 10 * s, 16 + d, d ? "#79634b" : "#d79f52"],
          ["l", 59 + 10 * s, 16 + d, 59 + (20 - d) * s, 22 + d, "#675143"],
          ["l", 59 + (20 - d) * s, 22 + d, 59 + (27 - d) * s, 31 + d, "#675143"],
          ["l", 59 + (27 - d) * s, 31 + d, 59 + (31 - d) * s, 42, "#675143"],
          ["l", 59 + (31 - d) * s, 42, 59 + (30 - d) * s, 53 - d, "#614839"],
          ["l", 59 + (30 - d) * s, 53 - d, 59 + (24 - d) * s, 64 - d, "#614839"],
        ]),
        ["l", 59 + 4 * s, 14, 59 + s, 18, "#f4ba69"], ["l", 59 + 10 * s, 16, 59 + 6 * s, 19, "#d5a062"],
        ["l", 59 + 16 * s, 20, 59 + 11 * s, 21, "#e3ae69"], ["l", 59 + 21 * s, 24, 59 + 16 * s, 25, "#c28d4e"],
        ["l", 59 + 25 * s, 29, 59 + 19 * s, 29, "#bc8749"], ["l", 59 + 28 * s, 35, 59 + 23 * s, 33, "#d49954"],
        ["l", 59 + 30 * s, 41, 59 + 25 * s, 38, "#c8894f"], ["l", 59 + 30 * s, 47, 59 + 26 * s, 43, "#b5804b"],
        ["l", 59 + 29 * s, 53, 59 + 26 * s, 49, "#76a390"], ["l", 59 + 26 * s, 59, 59 + 24 * s, 54, "#669987"],
        // Two horns sweep out, curl back towards the centre and taper to a point.
        ...her([0, 1, 2], (d): Komut[] => [
          ["l", 59 + 22 * s, 60 + d, 59 + 35 * s, 64 + d, d ? "#574239" : "#ce9556"],
          ["l", 59 + 35 * s, 64 + d, 59 + 46 * s, 63 + d, d ? "#574239" : "#a78450"],
          ["l", 59 + 46 * s, 63 + d, 59 + (52 + d) * s, 58 + d, "#654a37"],
          ["l", 59 + (52 + d) * s, 58 + d, 59 + (54 + d) * s, 50, "#655242"],
        ]),
        ["l", 59 + 55 * s, 51, 59 + 53 * s, 44, "#dda963"], ["l", 59 + 54 * s, 52, 59 + 53 * s, 45, "#755440"],
        ["l", 59 + 52 * s, 58, 59 + 54 * s, 51, "#82ad99"],
        // Antlers pass through the hoop, branching on either side of it.
        ["l", 59 + 2 * s, 31, 59 + 6 * s, 23, "#624330"], ["l", 59 + 6 * s, 23, 59 + 8 * s, 4, "#8d6138"],
        ["l", 59 + 7 * s, 23, 59 + 9 * s, 4, "#ce914d"], ["l", 59 + 9 * s, 5, 59 + 12 * s, 2, "#e3ad68"],
        ["l", 59 + 8 * s, 9, 59 + 5 * s, 6, "#b47c43"], ["l", 59 + 7 * s, 13, 59 + 12 * s, 10, "#c38a56"],
        ["l", 59 + 5 * s, 25, 59 + 10 * s, 22, "#d79a57"], ["l", 59 + 3 * s, 32, 59 + 9 * s, 29, "#a2794f"],
      ]),
      // Front-facing figures in the casting. Thin legs and the air between them
      // keep the silhouette legible against an avenue full of people.
      ...her([37, 69], (x): Komut[] => [
        ["satir", x, 40, [
          "g..........g", "hg........gh", ".hgg....ggh.", "..baahhaab..", "...gahabb...", "...gdbbdb...", "....gabb....",
          "...agbbaa...", "..hgabbaab..", "..gaagabbd..", "..gaabbvbd..", "..vaabbbbd..", "..vbbbbbbd..", "...vbbbbd...",
          "...va..bd...", "...ga..bd...", "...va..bd...", "...gb..bd...", "...ab..vd...", "...ab..vd...", "...ab..bd...", "...vb..bd...", "..bab..bbd..",
        ], { g: "#d9a159", h: "#f6c771", a: "#90613d", b: "#574237", v: "#729680", d: "#2d222b" }],
      ]),
      ["satir", 53, 30, [
        "g.........g", ".baahhhabb.", "...gaaba...", "...gdabd...", "...gaabb...", "....gab....", "....gab....", "....gab....", "....gvb....",
        "....gvb....", "...agvbb...", "...agvbb...", "...agvbb...", "..gagvbbb..", "..gaavbbd..", ".hgagabbvd.", ".gagaaabbd.", ".gaagabbbd.",
        ".vaagabbbd.", ".vaabbbvbd.", "..vabbbbd..", "..vaabbbd..", "..va...bd..", "..ga...bd..", "..gb...bd..", "..ab...bd..", "..ab...bd..",
        "..ab...vd..", "..ab...vd..", "..vb...bd..", "..ab...bd..", "..ab...bd..", ".bab...bbd.",
      ], { g: "#da9e53", h: "#ffdc88", a: "#916442", b: "#543c34", v: "#72a48f", d: "#2b1f27" }],
      ...her([13, 20, 27, 34, 41, 48, 55, 62, 69, 76, 83, 90, 97, 104], (x): Komut[] => [
        ["e", x, 96, 3, 2, "#a5284a"], ["r", x - 2, 94, 3, 2, "#f7304d"], ["p", x - 1, 94, "#ffba85"],
        ["r", x + 3, 95, 2, 1, "#89b84d"], ["p", x + 2, 97, "#eb6872"],
      ]),
    ],
    gece: [["r", 54, 71, 10, 1, "#ffd078"], ["p", 47, 2, "#ffca65"], ["p", 71, 2, "#ffca65"]],
    parlak: [[52, 69, 14, 5]],
    projektor: [[59, 29, 37, "#ffaf55"], [35, 61, 26, "#ff993d"], [83, 61, 26, "#ff993d"]],
  },
  // The shopping floors were still a building site. The enclosed revolving room and its lattice rise clear of the cranes.
  atakule: {
    w: 138, h: 136, ox: 0, oy: 0,
    ciz: [
      ["r", 58, 50, 22, 67, "#a49591"], ["r", 58, 51, 12, 66, "#e6d9cc"], ["r", 58, 58, 3, 51, milk],
      ["r", 70, 51, 4, 58, "#cdbeb7"], ["r", 76, 56, 3, 52, "#4e5765"], ["r", 62, 73, 2, 30, "#bcada3"],
      ["r", 67, 2, 2, 9, steel], ["p", 67, 1, "#f24656"],
      ["e", 68, 32, 32, 26, "#98785e"], ["e", 68, 32, 32, 24, "#e1ae76"],
      ["e", 68, 50, 24, 9, "#947064"], ["govde", 44, 44, 49, 10, "#254260"],
      ...her([47, 52, 57, 62, 67, 72, 77, 82, 87], (x) => [["r", x, 45, 1, 8, "#8eaec6"]]),
      ["r", 43, 53, 52, 2, "#eed3a8"], ["e", 68, 38, 32, 7, "#b67b59"], ["r", 36, 34, 65, 5, "#d0a783"],
      ["kubbe", 68, 34, 32, 28, "#364669"],
      ...her([44, 54, 64, 74, 84], (x) => [
        ["l", x - 4, 33, x + 2, 24, "#99b4c6"], ["l", x + 2, 24, x + 8, 33, "#99b4c6"],
        ["l", x + 2, 24, x + 5, 16, "#96a5bb"], ["l", x + 5, 16, x + 12, 24, "#96a5bb"],
      ]),
      ["r", 38, 24, 60, 1, "#b4aaaa"], ["r", 44, 16, 48, 1, "#c7c5ba"], ["r", 36, 33, 65, 2, "#ffe1ab"],
      ...her([52, 60, 68, 76], (x) => [["l", x - 2, 16, x + 3, 9, "#b2b3c5"], ["l", x + 3, 9, x + 8, 16, "#b2b3c5"]]),
      ["r", 47, 41, 42, 3, "#f8d184"], ["r", 54, 57, 28, 2, "#eeb665"],
      // Tower crane, rebar, concrete slab and temporary hoarding.
      ...her([15, 25], (x) => [["r", x, 63, 2, 55, "#eba43d"]]),
      ...her([66, 78, 90], (y) => [["l", 16, y, 25, y + 12, "#f7bf51"], ["l", 25, y, 16, y + 12, "#9b642e"]]),
      ["r", 3, 65, 50, 4, "#f1a02a"], ["l", 20, 54, 51, 65, steel], ["l", 20, 54, 5, 65, steel], ["r", 20, 54, 1, 11, steel],
      ["r", 40, 68, 1, 14, steel], ["blok", 37, 82, 6, 5, "#f9c44f"], ["blok", 2, 66, 11, 9, steel],
      ...her([9, 29, 46, 85, 104, 123], (x) => [["r", x, 91, 6, 33, "#b69e91"], ["r", x + 1, 82, 1, 11, steel], ["r", x + 4, 82, 1, 11, steel]]),
      ["blok", 6, 92, 125, 5, "#ccbaa6"], ["blok", 4, 107, 128, 5, "#baafa5"], ["r", 2, 113, 134, 21, "#356182"],
      ...her([5, 20, 35, 50, 65, 80, 95, 110, 125], (x) => [["r", x, 113, 2, 21, "#7c9eb3"], ["r", x + 2, 113, 1, 20, ink]]),
      ["levha", 69, 117, "İNŞAAT", "#e4a645", ink], ["r", 2, 132, 134, 2, steel],
    ],
    gece: [["r", 36, 34, 65, 2, "#ff9756"], ["r", 46, 41, 44, 2, "#ff9056"], ["r", 44, 53, 50, 1, "#ffbc5e"], ["p", 67, 1, "#ff2828"]],
    parlak: [[36, 33, 65, 3], [46, 41, 44, 2], [44, 53, 50, 2], [66, 1, 3, 2]],
    projektor: [[67, 49, 38, "#f8834d"], [70, 104, 22, "#ffd389"]],
  },
  // Kuğulu Park's pond is local scenery, not a stretch of coastline. Water under the footbridge, weeping willow on the far bank.
  kugulu: {
    w: 188, h: 91, ox: 0, oy: -89, sh: [95, 68, 90, 17],
    ciz: [
      ["e", 95, 60, 92, 28, "#937d69"], ["e", 95, 58, 92, 28, "#d1be97"], ["e", 94, 58, 87, 25, "#318092"], ["e", 96, 61, 80, 20, "#46a8bc"],
      ["e", 52, 57, 37, 11, "#5dc7c5"], ["e", 139, 65, 31, 8, "#63ced1"],
      ...her([24, 43, 70, 105, 143], (x) => [["r", x, 55, 9, 1, "#aeefda"], ["r", x + 4, 57, 11, 1, "#248b9b"], ["r", x + 6, 69, 15, 1, "#aeefda"]]),
      ["r", 21, 17, 6, 30, "#653641"], ["l", 25, 26, 38, 12, "#673842"], ["l", 23, 32, 14, 9, "#673842"],
      ["e", 26, 14, 21, 12, "#4c803f"], ["e", 42, 19, 13, 10, "#55884a"], ["e", 16, 20, 14, 8, "#718f38"],
      ...her([5, 10, 15, 27, 30, 36, 43, 48, 51], (x) => [
        ["r", x, 16, 3, 15 + (x % 7), "#548331"], ["r", x, 14, 1, 19 + (x % 9), "#abc93e"], ["r", x + 2, 18, 1, 14 + (x % 5), "#8aad43"],
      ]),
      ...her([97, 111, 124, 139, 160, 171], (x) => [["e", x, 37, 10, 7, "#326641"], ["e", x - 3, 34, 7, 4, "#85b849"]]),
      ["e", 111, 43, 43, 12, "#754842"], ["e", 111, 49, 35, 10, "#308c9f"],
      ...her([71, 81, 91, 101, 111, 121, 131, 141, 151], (x) => {
        const y = 20 + Math.round(Math.abs(x - 111) / 4);
        return [["blok", x - 1, y, 3, 15, "#f6e0b3"], ["l", x - 5, y, x + 5, y, "#754536"], ["r", x - 4, y + 7, 9, 1, "#a86547"], ["r", x - 5, y + 14, 11, 3, "#e3b386"]];
      }),
      ...swan(41, 59, false), ...swan(71, 68, false), ...swan(134, 61, true), ...swan(155, 53, false),
      ...her([20, 83, 96, 102, 120, 167], (x) => [["e", x, x < 50 || x > 140 ? 69 : 84, 5, 3, "#426c38"], ["p", x, x < 50 || x > 140 ? 67 : 82, "#ffc738"]]),
    ],
    gece: [["e", 53, 66, 9, 1, "#e4aa69"], ["e", 118, 71, 13, 1, "#e4aa69"]],
    projektor: [[44, 51, 36, "#ffe784"], [134, 45, 39, "#a2efff"]],
  },
  // A red M and separate colours for the two lines at the stairs.
  metro: {
    w: 73, h: 63, ox: 0, oy: -61, sh: [36, 58, 34, 4],
    ciz: [
      ["r", 6, 41, 60, 19, "#151937"], ...her([45, 49, 53, 57], (y) => [["r", 12, y, 47, 1, "#788299"]]),
      ...her([4, 62], (x) => [["blok", x, 26, 5, 35, steel], ["r", x + 1, 27, 1, 29, "#bdc9d0"]]),
      ["r", 2, 22, 68, 15, "#262e48"], ["r", 2, 22, 32, 2, "#ed252f"], ["r", 34, 22, 36, 2, "#12c5ac"], ["harf", 15, 27, "KIZILAY", milk],
      ["e", 36, 12, 10, 10, "#cf243e"], ["harf", 33, 9, "M", "#ffffff"], ["r", 13, 40, 46, 2, "#798f9f"],
      ["l", 4, 37, 10, 59, "#cad7e2"], ["l", 67, 37, 61, 59, "#cad7e2"],
    ],
    parlak: [[1, 21, 70, 16], [26, 2, 21, 19]], gece: [["r", 11, 41, 50, 1, "#f3d889"]], projektor: [[36, 48, 29, "#94deff"]],
  },
  // Buckets of carnations in the pedestrian market, just under a scissor awning.
  buket: {
    w: 92, h: 57, ox: 0, oy: -54, sh: [45, 52, 42, 4],
    ciz: [
      ["r", 7, 14, 4, 34, "#563c43"], ["r", 80, 14, 4, 34, "#563c43"], ["r", 4, 18, 84, 21, "#1b3944"],
      ...her([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], (i) => [
        ["r", 2 + i * 8, 9, 8, 10, i % 2 ? "#fff0be" : "#cb3459"], ["e", 6 + i * 8, 19, 4, 3, i % 2 ? milk : "#f65864"],
      ]),
      ["levha", 46, 2, "ÇİÇEK", "#3c143d", "#ffb6d7"], ["blok", 5, 37, 81, 15, "#538078"], ["r", 8, 41, 75, 2, "#385968"],
      ...her([0, 1, 2, 3, 4, 5], (i) => {
        const x = 13 + 13 * i, c = ["#ee325e", "#ffb121", "#cf72d8", "#ffe6cf", "#f05547", "#ff7ac7"][i];
        return [["blok", x - 5, 38, 11, 11, "#5e89ae"], ["r", x - 6, 37, 13, 2, "#aed6dd"], ["l", x, 37, x - 5, 28, "#a6ce45"], ["l", x, 37, x + 5, 31, "#56cc7a"],
          ["e", x, 32, 5, 4, "#497936"], ["e", x - 4, 29, 3, 3, c], ["e", x, 26, 3, 3, ton(c, 1.35)], ["e", x + 4, 29, 3, 3, c], ["p", x, 26, milk], ["p", x - 4, 29, sun]];
      }),
    ],
    gece: [["r", 4, 18, 84, 1, "#ffce84"]], parlak: [[27, 2, 38, 10]], projektor: [[46, 31, 36, "#ffd791"]],
  },
  // Paper guillotine and binding press. The pile has a single sheet of blue carbon paper.
  pres: {
    w: 39, h: 32, ox: 0, oy: -17, sh: [20, 28, 17, 3],
    ciz: [
      ["blok", 2, 18, 35, 11, "#45736a"], ["r", 3, 23, 33, 1, "#274656"], ["blok", 6, 13, 25, 5, milk],
      ["r", 5, 15, 27, 1, "#4262af"], ["blok", 4, 5, 3, 14, ink], ["blok", 31, 5, 3, 14, ink],
      ["r", 3, 5, 32, 3, steel], ["r", 17, 2, 4, 10, steel], ["r", 11, 2, 16, 2, "#a7bfca"], ["blok", 8, 11, 22, 3, "#6dc3a6"],
    ],
  },
  // A cinema marquee on Tunalı and the red ramp of bulbs under it.
  matine: {
    w: 128, h: 38, ox: 0, oy: -70,
    ciz: [
      ["blok", 1, 10, 126, 25, "#8e3266"], ["r", 4, 13, 120, 18, ink], ["levha", 64, 15, "LACİVERT SİNEMASI", "#282a6c", "#a5f7ff"],
      ...her([0, 1, 2, 3, 4], (i) => [["r", 46 + 8 * i, 2 + Math.abs(i - 2) * 2, 5, 11, i % 2 ? "#ffde75" : "#ff7599"]]),
      ...her([6, 15, 24, 33, 42, 51, 60, 69, 78, 87, 96, 105, 114, 122], (x) => [["e", x, 32, 1.5, 1.5, sun]]),
    ],
    parlak: [[3, 13, 122, 22]], projektor: [[23, 28, 28, "#fc4595"], [103, 28, 28, "#fc4595"]],
  },
  // A pair of street bookcases with the paperbacks in the shade.
  kasa: {
    w: 44, h: 24, ox: -1, oy: -10, sh: [22, 19, 21, 4],
    ciz: [
      ...her([2, 23], (x) => [
        ["blok", x, 7, 19, 14, "#8f573f"], ["r", x + 2, 9, 15, 7, ink],
        ...her([0, 1, 2, 3, 4], (i) => [["r", x + 2 + 3 * i, 2 + (i % 3), 2, 13 - (i % 3), [sun, "#b66ac5", "#4ed8ad", "#d64e41", milk][i]]]),
        ["r", x + 2, 16, 15, 1, "#d8a57a"],
      ]),
    ],
  },
  semsiye: {
    w: 46, h: 52, ox: -13, oy: -40, sh: [23, 46, 18, 4],
    ciz: [
      ["blok", 21, 6, 3, 41, "#93644d"], ["e", 22, 47, 7, 2, "#664442"], ["kubbe", 23, 20, 21, 14, "#b62239"],
      ["l", 23, 6, 11, 20, "#ffe398"], ["l", 23, 6, 34, 20, "#ffe398"], ["r", 2, 19, 42, 3, "#fa5a42"], ["e", 23, 5, 2, 2, "#ffae47"],
    ],
  },
  durak: {
    w: 58, h: 48, ox: 0, oy: -45, sh: [29, 43, 26, 4],
    ciz: [
      ["r", 5, 14, 48, 28, "#5fabb5"], ["r", 8, 16, 22, 16, "#a7cada"], ["r", 34, 16, 16, 20, milk],
      ...her([4, 30, 51], (x) => [["blok", x, 12, 3, 32, steel]]), ["blok", 1, 10, 56, 5, "#298ab0"],
      ...her([19, 23, 27, 31], (y) => [["r", 36, y, 12, 1, "#3775b6"]]), ["blok", 10, 33, 18, 3, "#db6c30"], ["levha", 29, 1, "AŞTİ", "#1c537c", milk],
    ],
    parlak: [[15, 1, 27, 10]], projektor: [[39, 25, 20, blue]],
  },
  // Down from Gazi Mustafa Kemal towards Maltepe, and down from the flower sellers of Sakarya.
  sarizarf: neonKapi("SARI ZARF", "#ff2f6e", "#ffd34d", "yildiz", "#3a1630"),
  telkoptu: neonKapi("TEL KOPTU", "#2fd6a0", "#ffe9a8", "saz", "#1c2f33"),
  // A cart with a coal bed, a tray of small plates nobody has ordered.
  ikram: {
    w: 66, h: 62, ox: -13, oy: -46, sh: [33, 57, 29, 4],
    ciz: [
      ["r", 8, 16, 3, 40, "#7a4b34"], ["r", 55, 16, 3, 40, "#7a4b34"],
      ...her([0, 1, 2, 3, 4, 5, 6], (i) => [["r", 2 + i * 9, 11, 8, 9, i % 2 ? "#fff3d2" : "#c9402f"], ["e", 6 + i * 9, 20, 4, 3, i % 2 ? "#e8d8b0" : "#9c2b26"]]),
      ["levha", 33, 1, "İKRAM", "#7a2018", "#ffe08a"],
      ["r", 11, 22, 44, 13, "#2a1a20"], ["r", 27, 21, 3, 15, "#8f8f9c"], ["e", 28, 28, 6, 7, "#9a4a24"], ["e", 27, 26, 4, 5, "#c8702f"], ["r", 24, 30, 9, 1, "#6e3018"], ["r", 25, 25, 7, 1, "#e09a4a"],
      ["blok", 5, 35, 56, 20, "#b5532f"], ["r", 5, 35, 56, 3, "#f0c98a"], ["r", 8, 42, 50, 1, "#7c3422"], ["r", 8, 48, 50, 1, "#7c3422"],
      ...her([0, 1, 2, 3], (i) => [["e", 13 + i * 13, 35, 4, 2, "#fff6e4"], ["e", 13 + i * 13, 34, 2.6, 1.2, ["#7ab84a", "#d8433a", "#f4efe0", "#c98a3a"][i]]]),
      ["e", 14, 56, 4, 4, "#33262e"], ["e", 52, 56, 4, 4, "#33262e"], ["p", 14, 56, "#c8c0d0"], ["p", 52, 56, "#c8c0d0"],
    ],
    gece: [["r", 11, 22, 44, 1, "#ffce84"], ["r", 11, 34, 44, 1, "#ff8a3a"]], parlak: [[16, 1, 34, 10], [11, 22, 44, 13]], projektor: [[33, 34, 34, "#ffb060"]],
  },
  bayrak: bayrakDiregi(), dolmus: dolmus("#508ddc"),
};
