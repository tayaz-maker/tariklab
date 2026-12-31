// The four SGH façades. The school museum has the original 1924 drawings of
// the two pavilions. The present library stacks and the roof of G are later views.
import type { Komut, Resim } from "../../../plan.ts";
import { her } from "../../ortak.yapilar.ts";

const ice = "#b8f7ff", gold = "#ffcf89", chalk = "#ffead4", teal = "#38747d", dark = "#2a273b";
const row = (n: number, first = 0, step = 1) => Array.from({ length: n }, (_, i) => first + step * i);
const pane = (x: number, y: number, w: number, h: number): Komut[] => [
  ["r", x - 2, y - 2, w + 4, h + 4, "#855b55"], ["cam", x, y, w, h, "#eed8c5"],
  ...her(h > 12 ? [4, h - 5] : [h >> 1], v => [["r", x, y + v, w, 1, "#e2d6c6"]]),
  ["r", x - 1, y + h, w + 2, 1, chalk],
  ...((x + y) % 5 === 1 ? [["r", x, y, w, 2, "#a5a2a3"] satisfies Komut] : []),
];
const portal = (x: number, y: number, r: number, front: boolean): Komut[] => [
  ["e", x, y, r, r, "#683f3e"], ["e", x, y + 1, r - 1, r, "#392938"],
  ["r", x - r, y, 2 * r + 1, 14, "#633e42"], ["r", x - r + 1, y, 2 * r - 1, 14, dark],
  ["r", x + r - 1, y, 1, 14, "#a66d5e"],
  ...(front ? [
    ["e", x, y + 1, r - 2, r - 2, "#749899"], ["r", x - r + 1, y + 1, 2 * r - 1, 13, dark],
    ...her([x - 5, x + 1], u => [
      ["r", u, y + 2, 5, 12, "#426177"], ["r", u + 1, y + 2, 2, 7, "#ade4ed"],
      ["r", u, y + 9, 5, 1, chalk],
    ]),
  ] : [["r", x - 4, y + 7, 9, 7, "#825c55"]]) satisfies Komut[],
];
// The outer corners descend in steps towards the centre.
const ends = (x: number, w: number, y: number): Komut[] => her(row(5), i =>
  her([x + 3 * i, x + w - 3 * i - 3], a => [
    ["r", a, y + i * 2, 3, 12 - i * 2, "#dda997"], ["r", a, y + i * 2, 3, 2, chalk],
    ["r", a + 2, y + i * 2 + 2, 1, 10 - i * 2, "#b88275"],
  ]));

// Four faces of 56 panes. The ledges cast a shadow on each successively wider tier.
const pyramid = (lit: boolean): Komut[] => her(row(7, 1), i => {
  const x = 150 - i * 8, y = 2 + (i - 1) * 6;
  const glass = her(row(i * 2, x, 8), a => [
    ["r", a + 1, y + 2, 6, 4, lit ? (a < 150 ? "#93ddea" : "#68b8dc") : (a < 150 ? "#5993a6" : "#43667c")],
    ["r", a + 1, y + 3, 5, 2, lit ? "#ecffff" : (a < 150 ? "#aadce0" : "#759eaf")],
    ["p", a + 1, y + 3, lit ? "#ffffff" : ice],
  ]);
  if (lit) return glass;
  return [
    ["r", x - 1, y, i * 16 + 2, 6, dark], ["r", x - 3, y, i * 16 + 6, 1, "#557074"],
    ["r", x - 2, y + 1, i * 16 + 4, 1, "#c6d8c7"], ...glass,
  ];
});
const ramp: Komut[] = [
  ...her(row(6), i => [["l", 271, 128 + i, 201, 117 + i, "#a29694"]]),
  ...her([0, 6], d => [
    ...her(row(12), i => [["r", 270 - i * 6, 120 - i + d, 1, 9, "#393750"]]),
    ["l", 271, 119 + d, 201, 108 + d, chalk], ["l", 271, 120 + d, 201, 109 + d, dark],
    ["l", 271, 128 + d, 201, 117 + d, "#5e565f"],
  ]),
];

const main: Resim = {
  w: 280, h: 136, ox: 0, oy: 0,
  ciz: [
    ...pyramid(false),
    ["blok", 4, 59, 272, 63, "#d9a596"], ...ends(5, 270, 47),
    ["blok", 3, 59, 274, 4, "#c79482"], ["r", 3, 59, 274, 1, teal],
    ...her([...row(6, 10, 12), ...row(4, 230, 12)], x => [
      ...her([65, 78, 93, 108], y => pane(x, y, 8, y === 65 ? 7 : 10)),
      ["r", x - 3, 63, 1, 56, "#fac5af"],
    ]),
    ["blok", 3, 74, 274, 3, "#bb8375"], ["r", 3, 74, 274, 1, teal],
    ["blok", 4, 119, 272, 4, "#988176"],
    ["blok", 77, 45, 146, 77, "#eeb6a5"], ["blok", 75, 44, 150, 3, "#ca9781"],
    ["r", 75, 44, 150, 1, "#a85d41"],
    ...her(row(7, 90, 20), x => [
      ["blok", x - 9, 47, 18, 10, "#dba08f"],
      ...her([61, 75, 89], y => pane(x - 7, y, 14, 9)),
      ...(Math.abs(150 - x) <= 40 ? portal(x, 108, 8, Math.abs(150 - x) === 20) : pane(x - 7, 105, 14, 12)),
    ]),
    ...her(row(8, 80, 20), x => [
      ["r", x - 1, 47, 2, 62, "#ffdac0"], ["r", x + 1, 47, 1, 62, "#a77569"],
      ["blok", x - 2, 109, 5, 13, "#8f796d"],
      ["r", x, 102, 1, 3, dark], ["p", x, 102, chalk],
    ]),
    ["r", 76, 57, 148, 2, "#ae6649"], ["harf", 142, 48, "SGH", "#60403e"],
    ...her(row(6), i => [
      ["r", 95 - i * 2, 122 + i * 2, 110 + i * 4, 1, i % 5 ? "#d5cace" : "#fff4cf"],
      ["r", 95 - i * 2, 123 + i * 2, 110 + i * 4, 1, "#786a75"],
    ]),
    ...ramp,
    ["r", 79, 105, 22, 11, "#164a7a"], ["harf", 82, 107, "162", chalk],
  ],
  gece: [
    ...pyramid(true),
    ...her(row(8, 80, 20), x => [["r", x - 1, 102, 3, 2, gold]]),
    ...her([130, 170], x => her([x - 4, x + 2], a => [["r", a, 111, 3, 6, "#ffde9a"]])),
  ],
  isiyan: true, projektor: [[150, 29, 48, ice], [89, 53, 44, gold], [211, 53, 44, gold], [150, 110, 41, gold]],
};

// Glazed brick lozenges below the eaves. No insignia in the central panel.
const tile = (x: number, y: number, ochre: boolean): Komut[] => [
  ...her(row(13, -6), j => [["r", x - 6 + Math.abs(j), y + j, 13 - 2 * Math.abs(j), 1, "#814939"]]),
  ...her(row(9, -4), j => [["r", x - 4 + Math.abs(j), y + j, 9 - 2 * Math.abs(j), 1, ochre ? "#d3a253" : "#67746f"]]),
  ["r", x - 1, y - 2, 3, 5, "#59413d"], ["r", x - 2, y - 1, 5, 3, "#59413d"],
  ["r", x - 1, y, 3, 1, "#ffe5b6"], ["p", x, y - 1, chalk], ["p", x, y + 1, chalk],
];

const pavilion: Resim = {
  w: 180, h: 112, ox: 0, oy: 0,
  ciz: [
    ["blok", 3, 14, 174, 94, "#c4a17e"], ...ends(3, 174, 2),
    ["blok", 3, 30, 174, 4, "#846551"],
    ...her(row(11, 10, 16), x => [
      ...her([37, 61], y => [
        ...pane(x - 5, y, 11, 18),
        ...her([x - 3, x + 3], a => [["r", a, y, 1, 18, "#bba98e"]]),
      ]),
      ...portal(x, 94, 7, x === 90),
      ["r", x - 7, 84, 15, 1, "#e6c59f"],
    ]),
    ...her(row(10, 18, 16), x => [
      ["r", x - 1, 34, 2, 73, "#e6c59f"], ["r", x + 1, 34, 1, 73, "#785544"],
      ["r", x - 1, 97, 3, 11, "#807364"],
    ]),
    ...her([3, 67, 83, 99, 161], x => [
      ["blok", x, 12, 16, 18, "#daaf84"], ...tile(x + 7, 21, x === 67 || x === 161),
    ]),
    ...her(row(3), i => [["r", 70 - i * 2, 5 + 2 * i, 42 + 4 * i, 3, "#dbb899"]]),
    ["blok", 65, 11, 52, 3, "#9e7757"],
    ["blok", 75, 108, 30, 3, "#cac3b6"], ["r", 105, 91, 9, 11, "#214a7d"], ["harf", 107, 93, "A", chalk],
  ],
  gece: [
    ...her(row(11, 9, 16), x => [["r", x, 90, 3, 1, gold]]),
    ...her([86, 92], x => [["r", x, 97, 3, 5, gold]]),
  ],
  isiyan: true, projektor: [[89, 20, 44, gold], [90, 98, 30, gold]],
};

const library: Resim = {
  w: 200, h: 92, ox: 0, oy: 0,
  ciz: [
    // Clerestories of the reading room rise above the book stacks.
    ...her([113, 140, 167], x => [
      ["e", x, 14, 13, 8, "#555660"], ["r", x - 11, 9, 22, 6, "#344957"],
      ...her(row(5, x - 9, 4), u => [["r", u, 9, 1, 6, "#aaa8a0"]]),
    ]),
    ["blok", 4, 14, 192, 72, "#c4aa97"], ...ends(4, 192, 2),
    ["blok", 3, 13, 194, 4, "#ae553c"],
    ...her(row(5, 24, 16), x => [["e", x, 26, 3, 3, "#7f4130"], ["p", x, 26, gold]]),
    ...her(row(6, 16, 16), x => [
      ...tile(x, 26, x === 32 || x === 80),
      ...pane(x - 6, 37, 12, 9),
      ...pane(x - 6, 53, 12, 11),
      ...(x > 32 ? pane(x - 6, 69, 12, 14) : []),
    ]),
    // Close-set windows at the level of each of the eight stack floors.
    ...her(row(5, 110, 18), x => [
      ["r", x - 5, 17, 3, 69, "#ecd1ad"], ["r", x - 2, 17, 1, 69, "#7a5d4b"],
      ...her(row(8, 19, 8), y => [
        ["cam", x, y, 12, 6, "#d9c8ac"], ["r", x, y + 3, 12, 1, "#b4b5aa"],
        ...her([x + 2, x + 9], a => [["r", a, y, 1, 6, "#b4b5aa"]]),
      ]),
    ]),
    ["r", 4, 85, 192, 2, "#776657"], ...portal(30, 72, 7, true),
    ["blok", 20, 86, 20, 4, "#b9a89d"], ["l", 39, 86, 77, 89, "#e8d8c9"],
    ["l", 39, 81, 77, 85, dark], ["r", 39, 81, 1, 6, dark], ["r", 76, 85, 1, 5, dark],
  ],
  gece: [...her([26, 32], x => [["r", x, 75, 3, 5, gold]])],
  isiyan: true, projektor: [[30, 79, 28, gold], [47, 22, 40, gold]],
};

// Building S, Batorego 8. The concrete braces run parallel across each
// floor. The projecting horizontal edges double as long grass planters.
const hub: Resim = {
  w: 160, h: 112, ox: 0, oy: 0,
  ciz: [
    ["r", 8, 14, 144, 94, "#253845"],
    ...her(row(4), i => {
      const y = 15 + i * 23;
      return [
        ...her(row(24, 9, 6), x => [
          ["r", x, y, 5, 20, (x + 11 * i) % 8 < 3 ? "#38707b" : "#335567"],
          ["r", x, y + 4, 1, 14, "#a5ced0"], ["r", x + 1, y + 1, 4, 2, "#223642"],
          ["r", x + 1, y + 13, 4, 3, (x + i) % 3 ? "#35766d" : "#56847b"],
        ]),
        ...her(row(4, 7, 36), x => her(row(5), d => [
          ["l", x, y + d, x + 32, y + 20 + d, ["#ffd1ac", "#d98a73", "#bf735e", "#b06450", "#643641"][d]],
        ])),
        ...her(row(47, 10, 3), x => [
          ["r", x, y, 3, 1, "#99a852"], ["l", x, y, x + 1, y - 1 - (x + i) % (i ? 4 : 7), "#55995e"],
          ["p", x + 2, y - 1 - (x + i) % 4, "#a5d562"],
        ]),
        ["blok", 3, y, 154, 4, "#cb7a61"], ["r", 5, y + 4, 150, 1, "#5d3840"],
      ];
    }),
    ["blok", 4, 104, 152, 5, "#825957"],
    ["blok", 68, 91, 24, 17, "#243444"], ["r", 70, 93, 20, 14, "#7296a1"],
    ...her([71, 81], x => [["r", x, 94, 8, 13, "#2f4d5b"], ["r", x + 1, 95, 2, 9, "#9bc7cc"]]),
    ["r", 66, 107, 28, 3, "#dfcabc"], ["r", 93, 94, 9, 11, "#213c55"], ["harf", 95, 96, "S", chalk],
  ],
  gece: [
    ...her([20, 43, 66, 89], y => her(row(4, 27, 36), x => [["r", x, y, 8, 1, "#fee6b1"]])),
  ],
  isiyan: true, projektor: [[80, 97, 36, gold], [26, 53, 34, ice], [138, 53, 34, ice]],
};


// Under the cut-away roof, the same stepped glazing is reflected in the
// terrazzo. Furniture and occupants sit above this single back layer.
const aula: Resim = {
  w: 280, h: 72, ox: 0, oy: -12, arka: true,
  ciz: [
    ["r", 1, 1, 278, 70, "#c0b8af"],
    ...her(row(3, 27, 15), y => her(row(14, 2, 20), x => [
      ["r", x, y, Math.min(19, 279 - x), 14, x > 90 && x < 190 ? "#e9e4ce" : "#dcd5c8"],
    ])),
    ...her(row(4), i => her(row(8 - 2 * i, 93 + i * 12, 12), x => [
      ["r", x, 30 + i * 6, 10, 4, "#fff5d8"],
    ])),
    ["r", 1, 1, 278, 26, "#605962"],
    ...her([2, 10], y => [
      ["r", 2, y, 276, 3, "#958886"], ["r", 2, y + 3, 276, 1, "#fbf3df"],
      ["r", 2, y + 4, 276, 3, "#c4beb3"],
      ...her(row(34, 6, 8), x => [["r", x, y + 4, 5, 2, "#827b79"], ["r", x + 1, y + 5, 3, 1, "#bdb4a5"]]),
    ]),
    ...her(row(9, 4, 34), x => [
      ["blok", x - 2, 1, 5, 26, "#e8e4d6"], ["r", x - 2, 24, 5, 3, "#9a8c81"],
    ]),
    ...her(row(8, 21, 34), x => [
      ["r", x - 13, 18, 26, 8, "#bbab99"], ["r", x - 6, 19, 12, 7, "#613e33"],
      ["r", x - 1, 19, 1, 7, "#ab866c"], ["r", x - 7, 19, 14, 1, gold],
    ]),
    ...her(row(3), i => [
      ["r", 111 - 7 * i, 1 + 3 * i, 58 + 14 * i, 3, "#e4e6dd"],
      ...her(row(8 + 2 * i, 112 - 7 * i, 7), x => [["r", x, 1 + 3 * i, 6, 2, i === 2 ? "#89bfce" : "#b7eafa"]]),
    ]),
    ...her([3, 271], x => her([31, 52], y => [["blok", x, y, 6, 12, "#ece5d6"], ["r", x, y + 10, 6, 2, "#968a84"]])),
  ],
  gece: her(row(8, 21, 34), x => [["r", x - 6, 19, 12, 1, "#fff4bd"]]), isiyan: true,
};

// Three ring lights and wood-clad columns mark the reading room.
const reading: Resim = {
  w: 200, h: 57, ox: 0, oy: -12, arka: true,
  ciz: [
    ["r", 1, 1, 198, 20, "#b69a74"],
    ...her(row(12, 6, 16), x => [
      ["r", x, 5, 12, 14, "#7e9994"], ["r", x, 5, 12, 7, "#bbe2dd"],
      ["r", x + 5, 5, 2, 14, chalk], ["r", x, 12, 12, 1, chalk],
    ]),
    ...her([36, 100, 164], x => [
      ["e", x, 6, 23, 6, "#ae865f"], ["e", x, 6, 22, 5, "#fff1c9"],
      ...her(row(7, -15, 5), u => [["l", x + u, 9, x + 3 * u / 5, 5, "#ceb794"]]),
      ["e", x, 5, 10, 3, "#c5ac89"],
    ]),
    ...her(row(7, 6, 31), x => [
      ["govde", x - 2, 4, 5, 19, "#a35532"], ["blok", x - 3, 3, 7, 3, "#edd8ab"],
      ["blok", x - 3, 20, 7, 4, "#75462e"],
    ]),
    ...her([2, 192], x => her([27, 43], y => [
      ["govde", x, y, 6, 10, "#ae6239"], ["blok", x - 1, y + 9, 8, 2, "#61381c"],
    ])),
  ],
  gece: her([36, 100, 164], x => [["r", x - 10, 10, 20, 1, "#ffe6a3"]]), isiyan: true,
};

export const KAMPUS: Record<string, Resim> = { sgh: main, pavyonA: pavilion, biblioteka: library, pavyonS: hub, aula, czytelnia: reading };
