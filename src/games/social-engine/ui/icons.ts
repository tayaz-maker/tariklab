// The game's icons, sixteen pixels square, drawn on the same grids as everything else in Daramcık.
import { CLEAR, OUT, Pix, dk, hex, lt, type Ink } from "../render/pix.ts";
import { word } from "../render/font.ts";

const C = { cream: hex("#fff2d0"), gold: hex("#ffc93f"), pink: hex("#ff4fa3"), red: hex("#f2445a"), cyan: hex("#4fe3e0"), blue: hex("#4a8dff"), green: hex("#5fd07a"), violet: hex("#8d63ea"), brown: hex("#a8693c"), grey: hex("#a79fc4"), skin: hex("#eeb48a"), ink: hex("#241640") };

/** One face for whatever is felt: its colour, its two eyes, its mouth, and what else it cannot hide. */
const face = (ink: string, eyes: (g: Pix, x: number) => void, mouth: (g: Pix) => void, more?: (g: Pix) => void) => (g: Pix): void => {
  const k = hex(ink);
  g.e(8, 8, 6.6, 6.6, k).e(7, 6.6, 4.6, 4, lt(k)).e(8, 8.4, 5.4, 5, k).r(4, 12, 8, 2, dk(k)).r(5, 12, 6, 1, k);
  eyes(g, 5);
  eyes(g, 10);
  mouth(g);
  more?.(g);
};
const dot = (g: Pix, x: number): void => void g.r(x, 6, 1, 3, C.ink),
  shut = (g: Pix, x: number): void => void g.r(x - 1, 7, 3, 1, C.ink).p(x - 1, 6, C.ink).p(x + 1, 6, C.ink),
  low = (g: Pix, x: number): void => void g.r(x - 1, 6, 3, 1, C.ink).r(x, 7, 1, 1, C.ink);
const DRAW: Record<string, (g: Pix) => void> = {
  // what is felt (sim/body/duygu.ts)
  ynese: face("#ffd23f", dot, (g) => void g.r(5, 10, 6, 1, C.ink).r(6, 11, 4, 1, C.red).p(4, 9, C.ink).p(11, 9, C.ink)),
  ygurur: face("#ff9f43", low, (g) => void g.r(6, 11, 4, 1, C.ink).p(10, 10, C.ink), (g) => void g.r(5, 0, 1, 2, C.gold).r(8, 0, 1, 2, C.gold).r(11, 0, 1, 2, C.gold).r(5, 1, 7, 1, C.gold)),
  yask: face("#ff8fc0", (g, x) => void g.p(x - 1, 6, C.red).p(x + 1, 6, C.red).r(x - 1, 7, 3, 1, C.red).p(x, 8, C.red), (g) => void g.r(6, 11, 4, 1, C.ink).p(5, 10, C.ink).p(10, 10, C.ink)),
  yilham: face("#4fe3e0", (g, x) => void g.r(x, 5, 1, 2, C.ink), (g) => void g.r(7, 11, 2, 1, C.ink), (g) => void g.r(12, 0, 3, 3, C.gold).p(13, 3, C.cream).p(11, 1, C.gold).p(15, 1, C.gold)),
  yhuzur: face("#7dffb0", shut, (g) => void g.r(6, 11, 4, 1, C.ink).p(5, 10, C.ink).p(10, 10, C.ink)),
  yofke: face("#ff4d4d", (g, x) => void g.r(x, 7, 1, 2, C.ink), (g) => void g.r(6, 11, 4, 1, C.ink).p(5, 12, C.ink).p(10, 12, C.ink), (g) => void g.l(3, 4, 6, 6, C.ink).l(12, 4, 9, 6, C.ink)),
  ygergin: face("#c77dff", dot, (g) => void g.p(5, 11, C.ink).p(6, 10, C.ink).p(7, 11, C.ink).p(8, 10, C.ink).p(9, 11, C.ink).p(10, 10, C.ink), (g) => void g.r(13, 3, 2, 3, C.cyan).p(13, 2, C.cyan)),
  ykeder: face("#7fa6ff", (g, x) => void g.r(x, 7, 1, 2, C.ink).p(x + (x < 8 ? -1 : 1), 6, C.ink), (g) => void g.r(6, 11, 4, 1, C.ink).p(5, 12, C.ink).p(10, 12, C.ink), (g) => void g.r(4, 9, 1, 3, C.cream)),
  yutanc: face("#ffb0bc", (g, x) => void g.r(x + 1, 7, 1, 2, C.ink), (g) => void g.r(7, 11, 3, 1, C.ink), (g) => void g.r(3, 9, 2, 1, C.red).r(11, 9, 2, 1, C.red)),
  ykorku: face("#b6bdff", (g, x) => void g.r(x - 1, 5, 3, 4, C.cream).r(x, 6, 1, 2, C.ink), (g) => void g.r(7, 10, 2, 3, C.ink)),
  ybiktim: face("#b8b2a8", (g, x) => void g.r(x - 1, 6, 3, 1, C.ink).r(x - 1, 7, 3, 1, C.cream).p(x, 7, C.ink), (g) => void g.r(6, 11, 5, 1, C.ink)),
  // what is said without a word: a hand up, two hands, a foot off the ground, two of them holding on
  hsalla: (g) => {
    g.r(6, 7, 6, 5, C.skin).r(6, 2, 1, 5, C.skin).r(8, 1, 1, 6, C.skin).r(10, 2, 1, 5, C.skin).r(12, 5, 1, 4, C.skin).r(4, 7, 2, 2, C.skin).r(7, 12, 4, 3, C.blue).r(6, 11, 6, 1, dk(C.skin)).r(2, 3, 1, 3, C.cyan).r(1, 4, 1, 1, C.cyan).r(14, 2, 1, 3, C.cyan).r(15, 3, 1, 1, C.cyan);
  },
  halkis: (g) => {
    g.l(3, 13, 7, 5, C.skin).l(4, 13, 8, 5, C.skin).l(5, 13, 9, 5, C.skin).l(12, 13, 9, 5, lt(C.skin)).l(13, 13, 10, 5, lt(C.skin)).l(11, 13, 8, 6, lt(C.skin)).r(2, 13, 4, 2, C.pink).r(11, 13, 4, 2, C.violet).r(8, 1, 1, 2, C.gold).r(4, 2, 1, 2, C.gold).r(12, 2, 1, 2, C.gold);
  },
  hdans: (g) => {
    g.r(7, 1, 3, 3, C.skin).r(7, 1, 3, 1, C.brown).r(6, 4, 4, 5, C.pink).l(10, 5, 13, 2, C.skin).l(6, 5, 3, 8, C.skin).l(7, 9, 5, 14, C.blue).l(8, 9, 6, 14, C.blue).l(9, 9, 12, 11, C.blue).l(12, 11, 11, 14, C.blue).r(4, 14, 3, 1, C.cream).r(11, 14, 3, 1, C.cream).r(2, 2, 1, 3, C.gold).r(1, 4, 2, 1, C.gold).r(13, 6, 1, 3, C.cyan).r(12, 8, 2, 1, C.cyan);
  },
  hsaril: (g) => {
    g.r(3, 2, 4, 4, C.skin).r(3, 2, 4, 1, C.brown).r(9, 2, 4, 4, lt(C.skin)).r(9, 2, 4, 1, C.ink).r(2, 6, 6, 8, C.red).r(8, 6, 6, 8, C.blue).r(5, 8, 7, 2, dk(C.red)).r(11, 8, 1, 2, C.skin).r(4, 11, 7, 2, dk(C.blue)).r(4, 11, 1, 2, lt(C.skin)).r(7, 0, 1, 1, C.pink).r(9, 0, 1, 1, C.pink).r(7, 1, 3, 1, C.pink).r(8, 2, 1, 1, C.pink);
  },
  // a picture on a washing line, by two pegs
  ip: (g) => {
    g.r(1, 3, 14, 1, C.cream).r(3, 5, 10, 9, C.cream).r(4, 6, 8, 6, C.cyan).r(4, 9, 8, 3, C.green).r(9, 7, 2, 2, C.gold).r(4, 2, 1, 4, C.brown).r(11, 2, 1, 4, C.brown);
  },
  kibrit: (g) => {
    g.r(2, 8, 9, 6, C.red).r(2, 8, 9, 1, lt(C.red)).r(4, 10, 5, 2, C.cream).r(2, 13, 9, 1, C.brown).l(8, 9, 12, 5, C.cream).r(12, 2, 2, 4, C.gold).r(12, 1, 1, 2, C.pink).r(11, 3, 1, 2, C.gold).r(13, 3, 1, 1, C.cream);
  },
  // a word on its way
  laf: (g) => {
    g.r(1, 2, 11, 8, C.cream).r(2, 1, 9, 10, C.cream).r(3, 11, 3, 1, C.cream).r(3, 12, 1, 1, C.cream);
    g.r(6, 3, 1, 4, C.pink).r(6, 8, 1, 1, C.pink).r(13, 3, 2, 1, C.gold).r(13, 6, 3, 1, C.gold).r(13, 9, 2, 1, C.gold);
  },
  // what is under a jacket
  bel: (g) => {
    g.r(2, 2, 3, 12, C.blue).r(11, 2, 3, 12, C.blue).r(4, 2, 1, 12, dk(C.blue)).r(11, 2, 1, 12, dk(C.blue)).r(5, 2, 6, 7, C.cream).r(4, 9, 8, 2, C.brown).r(5, 11, 6, 3, C.ink);
    g.r(7, 9, 2, 2, C.gold).r(9, 5, 2, 4, C.grey).r(9, 5, 2, 1, C.ink);
  },
  kulak: (g) => {
    g.r(5, 2, 6, 1, C.skin).r(4, 3, 8, 6, C.skin).r(5, 9, 6, 2, C.skin).r(5, 11, 4, 3, C.skin).r(6, 4, 4, 1, dk(C.skin)).r(9, 5, 1, 3, dk(C.skin)).r(7, 7, 2, 2, dk(C.skin)).r(6, 10, 1, 2, dk(C.skin)).r(13, 4, 1, 4, C.cyan).r(14, 3, 1, 6, C.cyan);
  },
  // a rubber stamp and the round mark it leaves
  muhur: (g) => {
    g.r(6, 1, 4, 3, C.brown).r(5, 1, 6, 1, lt(C.brown)).r(7, 4, 2, 3, dk(C.brown)).r(3, 7, 10, 3, C.brown).r(3, 7, 10, 1, lt(C.brown)).r(3, 10, 10, 1, C.ink);
    g.r(2, 12, 12, 3, C.cream).r(4, 13, 8, 1, C.red).p(3, 12, C.red).p(12, 14, C.red);
  },
  defter: (g) => {
    g.r(3, 2, 10, 12, C.violet).r(3, 2, 2, 12, dk(C.violet, 2)).r(6, 4, 6, 3, C.cream).r(7, 5, 4, 1, C.ink).r(6, 9, 6, 1, lt(C.violet)).r(6, 11, 4, 1, lt(C.violet)).r(11, 13, 2, 1, dk(C.violet));
  },
  cep: (g) => {
    g.r(3, 6, 10, 8, C.brown).r(3, 6, 10, 2, lt(C.brown)).r(5, 3, 6, 1, dk(C.brown)).r(5, 3, 1, 3, dk(C.brown)).r(10, 3, 1, 3, dk(C.brown)).r(5, 10, 6, 3, dk(C.brown)).r(7, 9, 2, 2, C.gold);
  },
  hayat: (g) => {
    g.r(3, 7, 10, 7, C.cream).l(2, 7, 7, 2, C.red).l(8, 2, 13, 7, C.red);
    for (let i = 0; i < 5; i++) g.r(7 - i, 3 + i, 2 + i * 2, 1, C.red);
    g.r(7, 10, 2, 4, C.brown).r(4, 9, 2, 2, C.cyan).r(10, 9, 2, 2, C.cyan).r(12, 8, 1, 6, dk(C.cream));
  },
  aile: (g) => {
    // a house with two big ones and a small one at the door
    for (let i = 0; i < 6; i++) g.r(7 - i, 1 + i, 2 + i * 2, 1, C.red);
    g.r(3, 7, 10, 7, C.cream).r(3, 13, 10, 1, dk(C.cream)).r(4, 9, 2, 2, C.skin).r(4, 11, 2, 3, C.violet).r(10, 9, 2, 2, C.skin).r(10, 11, 2, 3, C.blue).r(7, 11, 2, 1, C.skin).r(7, 12, 2, 2, C.pink).r(4, 8, 2, 1, C.ink).r(10, 8, 2, 1, C.ink).r(7, 10, 2, 1, C.brown);
  },
  anahtar: (g) => {
    g.r(3, 3, 6, 6, C.gold).r(5, 5, 2, 2, C.ink).r(8, 8, 2, 2, C.gold).r(9, 9, 2, 2, C.gold).r(10, 10, 2, 2, C.gold).r(11, 11, 2, 2, C.gold).r(9, 12, 2, 1, dk(C.gold)).r(12, 9, 1, 2, dk(C.gold)).r(3, 3, 6, 1, lt(C.gold));
  },
  harita: (g) => {
    g.r(2, 3, 4, 10, C.green).r(6, 4, 4, 10, C.cream).r(10, 3, 4, 10, C.green).r(3, 5, 2, 3, C.blue).r(11, 8, 3, 3, C.blue).r(7, 6, 2, 1, C.red).r(8, 7, 1, 4, C.red).r(12, 4, 1, 2, dk(C.green));
  },
  menu: (g) => {
    for (const y of [3, 7, 11]) g.r(3, y, 10, 2, C.cream).r(3, y + 1, 10, 1, dk(C.cream));
  },
  konus: (g) => {
    g.r(2, 3, 12, 7, C.cream).r(3, 2, 10, 9, C.cream).r(5, 11, 3, 1, C.cream).r(5, 12, 1, 1, C.cream);
    for (const x of [5, 8, 11]) g.r(x - 1, 6, 1, 2, C.pink).r(x, 6, 1, 2, C.pink);
  },
  gir: (g) => {
    g.r(4, 2, 8, 12, C.brown).r(5, 3, 6, 11, lt(C.brown)).r(6, 4, 4, 3, dk(C.brown)).r(6, 9, 4, 4, dk(C.brown)).r(10, 8, 1, 1, C.gold);
  },
  otur: (g) => {
    g.r(4, 2, 2, 11, C.brown).r(4, 2, 7, 2, lt(C.brown)).r(4, 5, 7, 2, C.brown).r(4, 8, 8, 2, lt(C.brown)).r(10, 10, 2, 4, C.brown).r(4, 10, 2, 4, dk(C.brown));
  },
  elden: (g) => {
    // a price tag on a string, with an arrow going round it
    g.l(3, 2, 6, 5, C.pink).l(4, 1, 7, 4, C.pink);
    g.r(5, 5, 8, 9, C.gold).r(5, 5, 8, 1, lt(C.gold)).r(5, 5, 1, 9, lt(C.gold)).r(12, 5, 1, 9, dk(C.gold)).r(5, 13, 8, 1, dk(C.gold)).r(6, 6, 2, 2, C.ink);
    g.r(9, 7, 1, 5, C.brown).l(8, 9, 11, 8, C.brown).l(8, 11, 11, 10, C.brown).p(11, 11, C.brown).p(10, 12, C.brown);
  },
  pasta: (g) => {
    g.r(3, 8, 10, 6, C.pink).r(3, 8, 10, 2, C.cream).r(5, 10, 1, 1, C.cream).r(9, 10, 2, 1, C.cream).r(3, 13, 10, 1, dk(C.pink, 1.6));
    g.r(7, 4, 2, 4, C.cyan).r(7, 2, 2, 2, C.gold).p(7, 1, C.gold);
  },
  bayrak: (g) => {
    g.r(3, 1, 1, 14, C.cream).r(4, 2, 10, 7, C.red).r(4, 2, 10, 1, lt(C.red)).r(4, 8, 10, 1, dk(C.red));
    g.r(6, 4, 3, 3, C.cream).r(7, 5, 2, 1, C.red).p(10, 5, C.cream);
  },
  takvim: (g) => {
    g.r(2, 3, 12, 11, C.cream).r(2, 3, 12, 3, C.red).r(2, 3, 12, 1, lt(C.red)).r(4, 1, 2, 3, C.violet).r(10, 1, 2, 3, C.violet);
    for (const y of [7, 10]) for (const x of [4, 7, 10]) g.r(x, y, 2, 2, y === 10 && x === 7 ? C.pink : dk(C.cream));
  },
  ileri: (g) => {
    for (const x of [2, 8]) for (let i = 0; i < 5; i++) g.r(x + i, 3 + i, 1, 10 - i * 2, i ? C.gold : lt(C.gold));
    g.r(14, 3, 1, 10, C.cream);
  },
  zil: (g) => {
    g.r(3, 1, 10, 14, C.brown).r(3, 1, 10, 1, lt(C.brown)).r(4, 2, 8, 12, dk(C.brown)).r(5, 3, 6, 4, C.cream).r(6, 4, 4, 1, C.ink).e(8, 10.6, 2.6, 2.6, C.gold).e(8, 10.6, 1.3, 1.3, C.red).p(13, 8, C.cream).p(14, 6, C.cream).p(14, 10, C.cream);
  },
  mercek: (g) => {
    g.e(6.6, 6.6, 5, 5, C.gold).e(6.6, 6.6, 3.5, 3.5, C.cyan).e(5.4, 5.4, 1.2, 1.2, C.cream).l(10, 11, 13, 14, C.brown).l(11, 11, 14, 14, C.brown).l(10, 12, 12, 14, C.brown);
  },
  kalk: (g) => {
    g.r(7, 6, 2, 8, C.green);
    for (let i = 0; i < 4; i++) g.r(7 - i, 3 + i, 2 + i * 2, 1, lt(C.green));
  },
  uyu: (g) => {
    g.e(8, 8, 5.5, 5.5, C.gold).e(10.5, 6.5, 4.6, 4.6, -1);
    g.r(10, 3, 3, 1, C.cyan).p(11, 4, C.cyan).r(10, 5, 3, 1, C.cyan);
  },
  olta: (g) => {
    g.l(2, 13, 11, 3, C.brown).l(11, 3, 13, 9, C.cream).r(11, 10, 4, 3, C.cyan).p(10, 11, C.cyan).p(14, 11, C.ink);
  },
  pati: (g) => {
    g.e(8, 10.5, 3.4, 2.9, C.pink).e(4, 7, 1.4, 1.8, C.pink).e(6.7, 4.6, 1.4, 1.8, C.pink).e(9.5, 4.6, 1.4, 1.8, C.pink).e(12.2, 7, 1.4, 1.8, C.pink);
  },
  pisir: (g) => {
    g.r(3, 7, 10, 6, C.grey).r(3, 7, 10, 1, lt(C.grey)).r(1, 8, 2, 1, C.grey).r(13, 8, 2, 1, C.grey).r(4, 13, 8, 1, C.red).p(6, 4, C.cream).p(6, 3, C.cream).p(7, 5, C.cream).p(9, 4, C.cream).p(10, 3, C.cream).p(9, 5, C.cream);
  },
  ucak: (g) => {
    g.r(7, 1, 2, 13, C.cream).r(6, 3, 4, 7, C.cream).r(4, 6, 8, 3, C.cream).r(2, 7, 12, 2, C.cream).r(1, 8, 14, 2, C.cream).r(5, 12, 6, 2, C.gold).r(7, 3, 2, 2, C.blue);
  },
  bin: (g) => {
    g.r(3, 3, 10, 9, C.red).r(3, 3, 10, 1, C.cream).r(4, 5, 3, 3, C.cyan).r(9, 5, 3, 3, C.cyan).r(3, 9, 10, 1, C.cream).r(4, 12, 2, 2, C.ink).r(10, 12, 2, 2, C.ink).r(7, 1, 2, 2, C.grey);
  },
  atm: (g) => {
    g.r(2, 4, 12, 8, C.blue).r(2, 6, 12, 2, C.ink).r(4, 9, 3, 2, C.gold).r(9, 10, 4, 1, lt(C.blue));
  },
  cal: (g) => {
    g.r(7, 3, 6, 6, C.skin).r(7, 5, 5, 1, dk(C.skin)).r(7, 7, 5, 1, dk(C.skin)).r(8, 9, 4, 4, C.violet).p(4, 3, C.gold).p(3, 6, C.gold).p(4, 9, C.gold).r(4, 6, 2, 1, C.gold);
  },
  el: (g) => {
    g.r(5, 7, 6, 6, C.skin).r(5, 3, 1, 5, C.skin).r(7, 2, 1, 5, C.skin).r(9, 3, 1, 5, C.skin).r(11, 6, 2, 1, C.skin).r(11, 7, 1, 3, C.skin).r(6, 13, 4, 1, dk(C.skin));
  },
  git: (g) => {
    g.r(4, 2, 1, 12, C.grey).r(5, 3, 7, 5, C.gold).r(5, 7, 7, 1, dk(C.gold)).p(12, 4, C.gold).p(12, 5, C.gold);
  },
  adim: (g) => {
    // two shoes, one ahead of the other
    g.r(3, 7, 4, 5, C.cyan).r(3, 7, 4, 1, lt(C.cyan)).r(3, 13, 4, 2, dk(C.cyan)).r(9, 1, 4, 5, C.gold).r(9, 1, 4, 1, lt(C.gold)).r(9, 7, 4, 2, dk(C.gold));
  },
  damla: (g) => {
    g.rows(3, 1, ["....c.....", "....cc....", "...ccc....", "...cccc...", "..ccccc...", "..cccccc..", ".cwccccc..", ".cwccccccc", ".cwccccccc", ".ccccccccd", "..cccccdd.", "...cddd..."].map((r) => r.slice(0, 10)), { c: C.cyan, w: C.cream, d: dk(C.cyan) });
  },
  cicek: (g) => {
    g.r(7, 8, 2, 7, C.green).r(4, 11, 3, 2, C.green).r(9, 10, 3, 2, lt(C.green));
    for (const [x, y] of [[8, 1], [4, 4], [12, 4], [5, 8], [11, 8]]) g.e(x, y + 1, 2.2, 2.2, C.pink);
    g.e(8, 5.4, 2, 2, C.gold);
  },
  kolsaati: (g) => {
    g.r(5, 0, 6, 16, C.violet).r(5, 0, 1, 16, lt(C.violet)).r(10, 0, 1, 16, dk(C.violet)).p(7, 1, dk(C.violet, 2)).p(8, 1, dk(C.violet, 2)).p(7, 14, dk(C.violet, 2)).p(8, 14, dk(C.violet, 2));
    g.r(3, 3, 10, 10, C.grey).r(3, 3, 10, 1, lt(C.grey)).r(4, 4, 8, 8, C.ink).r(13, 7, 1, 2, C.grey);
    g.r(5, 8, 2, 1, C.cyan).p(7, 7, C.pink).p(8, 5, C.pink).p(8, 6, C.pink).p(9, 9, C.pink).p(9, 8, C.pink).r(10, 8, 1, 1, C.cyan);
  },
  saat: (g) => {
    g.e(8, 8, 6, 6, C.gold).e(8, 8, 4.6, 4.6, C.cream).r(8, 5, 1, 4, C.ink).r(8, 8, 3, 1, C.ink);
  },
  para: (g) => {
    g.e(8, 8, 6, 6, C.gold).e(8, 8, 4.4, 4.4, lt(C.gold)).r(7, 4, 2, 7, dk(C.gold, 2)).r(6, 6, 4, 1, dk(C.gold, 2)).r(6, 8, 4, 1, dk(C.gold, 2)).r(9, 10, 2, 1, dk(C.gold, 2));
  },
  tokluk: (g) => {
    g.e(8, 9, 6, 3.6, C.brown).e(8, 8, 5.4, 3, lt(C.brown, 2)).p(5, 7, dk(C.brown)).p(8, 6, dk(C.brown)).p(11, 7, dk(C.brown)).p(6, 9, dk(C.brown)).p(10, 9, dk(C.brown));
  },
  enerji: (g) => {
    g.rows(4, 1, ["....yy", "...yyy", "..yyy.", ".yyy..", "yyyyyy", "yyyyyy", "..yyy.", ".yyy..", ".yy...", "yy....", "y....."], { y: C.gold });
  },
  saglik: (g) => {
    g.rows(2, 3, [".rr...rr.", "rwrr.rrrr", "rrrrrrrrr", "rrrrrrrrr", ".rrrrrrr.", "..rrrrr..", "...rrr...", "....r...."].map((r) => r.replace(/^/, "")), { r: C.red, w: C.cream });
  },
  nabiz: (g) => {
    g.rows(2, 3, [".rr...rr.", "rrrr.rrrr", "rrrrrrrrr", "rrrrrrrrr", ".rrrrrrr.", "..rrrrr..", "...rrr...", "....r...."], { r: C.red }).r(1, 8, 4, 1, C.cream).p(5, 7, C.cream).p(6, 5, C.cream).p(6, 6, C.cream).p(7, 7, C.cream).p(7, 8, C.cream).p(8, 9, C.cream).p(8, 10, C.cream).p(9, 9, C.cream).r(10, 8, 5, 1, C.cream);
  },
  moral: (g) => {
    g.e(8, 8, 6, 6, C.gold).r(5, 6, 1, 2, C.ink).r(10, 6, 1, 2, C.ink).r(5, 10, 6, 1, C.ink).p(4, 9, C.ink).p(11, 9, C.ink);
  },
  gunes: (g) => {
    g.e(8, 8, 3.6, 3.6, C.gold);
    for (const [x, y] of [[7, 1], [7, 13], [1, 7], [13, 7]]) g.r(x, y, 2, 2, C.gold);
    for (const [x, y] of [[3, 3], [12, 3], [3, 12], [12, 12]]) g.p(x, y, C.gold);
  },
  bulut: (g) => {
    g.e(6, 9, 4, 3.4, C.cream).e(10, 8, 4, 4, C.cream).r(3, 10, 11, 3, C.cream).r(3, 12, 11, 1, dk(C.cream));
  },
  yagmur: (g) => {
    g.e(6, 6, 4, 3.2, C.grey).e(10, 5.5, 4, 3.6, C.grey).r(3, 7, 11, 2, C.grey);
    for (const x of [4, 7, 10, 13]) g.r(x, 10, 1, 2, C.cyan).p(x - 1, 13, C.cyan);
  },
  kar: (g) => {
    g.r(7, 2, 2, 12, C.cream).r(2, 7, 12, 2, C.cream).l(4, 4, 11, 11, C.cyan).l(11, 4, 4, 11, C.cyan);
  },
  ay: (g) => {
    g.e(8, 8, 5.6, 5.6, C.cream).e(10.6, 6.4, 4.6, 4.6, -1).p(12, 4, C.gold).p(13, 9, C.gold);
  },
  kapat: (g) => {
    for (let i = 0; i < 9; i++) g.r(3 + i, 3 + i, 2, 1, C.cream).r(11 - i, 3 + i, 2, 1, C.cream);
  },
  geri: (g) => {
    g.r(6, 7, 8, 2, C.cream);
    for (let i = 0; i < 5; i++) g.r(2 + i, 7 - i, 1, 2 + i * 2, C.cream);
  },
  hedef: (g) => {
    g.e(8, 8, 6, 6, C.red).e(8, 8, 4, 4, C.cream).e(8, 8, 2, 2, C.red);
  },
  yildiz: (g) => {
    g.rows(2, 2, [".....yy.....", ".....yy.....", "....yyyy....", "yyyyyyyyyyyy", ".yyyyyyyyyy.", "..yyyyyyyy..", "...yyyyyy...", "..yyyyyyyy..", "..yyy..yyy..", ".yy......yy."], { y: C.gold });
  },
  // two for tonight, the corner of one torn off
  bilet: (g) => {
    g.r(2, 5, 12, 7, dk(C.pink)).r(1, 3, 12, 7, C.gold).r(1, 3, 12, 1, lt(C.gold)).r(1, 9, 12, 1, dk(C.gold)).r(4, 3, 1, 7, dk(C.gold)).p(4, 4, C.gold).p(4, 6, C.gold).p(4, 8, C.gold).r(6, 5, 5, 1, C.ink).r(6, 7, 4, 1, C.ink).p(1, 6, CLEAR).p(12, 6, CLEAR);
  },
  // a short bar with two plates on either end
  demir: (g) => {
    g.r(4, 7, 8, 2, C.grey).r(4, 7, 8, 1, C.cream).r(3, 4, 2, 8, C.pink).r(11, 4, 2, 8, C.pink).r(1, 5, 2, 6, C.cyan).r(13, 5, 2, 6, C.cyan).r(3, 4, 2, 1, lt(C.pink)).r(11, 4, 2, 1, lt(C.pink));
  },
  // a ball; a stick with a ball at the end of it; two oars; a wheel with four buckets
  top: (g) => {
    g.e(8, 8, 6, 6, C.gold).e(7, 7, 5, 5, hex("#ff8a3a")).r(2, 8, 12, 1, C.ink).r(8, 2, 1, 12, C.ink).l(4, 3, 4, 13, C.ink).l(12, 3, 12, 13, C.ink).p(5, 5, C.cream);
  },
  istaka: (g) => {
    g.l(2, 13, 10, 5, C.brown).l(3, 13, 11, 5, C.gold).p(11, 4, C.cyan).e(12, 11, 2.6, 2.6, C.cream).p(11, 10, hex("#ffffff")).e(5, 5, 2, 2, C.pink);
  },
  kurek: (g) => {
    g.l(3, 13, 11, 3, C.brown).l(4, 13, 12, 3, C.gold).l(13, 13, 5, 3, C.brown).l(12, 13, 4, 3, C.gold).r(10, 1, 4, 4, C.cream).r(2, 1, 4, 4, C.cream).r(1, 13, 14, 1, C.cyan);
  },
  cark: (g) => {
    g.e(8, 7, 6, 6, C.pink).e(8, 7, 4.6, 4.6, C.ink).r(8, 2, 1, 11, C.cream).r(3, 7, 11, 1, C.cream).l(8, 7, 4, 15, C.grey).l(8, 7, 12, 15, C.grey).r(7, 0, 3, 3, C.gold).r(13, 6, 3, 3, C.cyan).r(7, 12, 3, 3, C.green).r(0, 6, 3, 3, C.violet);
  },
  // an eye that has just seen something
  gozac: (g) => {
    g.e(8, 9, 7, 4.4, C.cream).e(8, 9, 3.4, 3.4, C.blue).e(8, 9, 1.6, 1.6, C.ink).p(7, 8, C.cream).r(3, 2, 1, 3, C.gold).r(8, 1, 1, 3, C.gold).r(13, 2, 1, 3, C.gold);
  },
  cekcek: (g) => {
    g.r(3, 2, 8, 9, C.cream).r(3, 2, 8, 1, lt(C.cream)).r(4, 1, 2, 2, C.brown).r(7, 0, 3, 3, C.blue).r(3, 7, 8, 1, C.blue).r(2, 11, 12, 1, C.grey).r(13, 9, 2, 2, C.brown).e(6.5, 13, 2.6, 2.6, C.ink).e(6.5, 13, 1.2, 1.2, C.grey);
  },
  bavul: (g) => {
    g.r(6, 1, 5, 1, C.grey).r(6, 1, 1, 3, C.grey).r(10, 1, 1, 3, C.grey).r(2, 4, 12, 10, C.violet).r(2, 4, 12, 1, lt(C.violet)).r(2, 8, 12, 1, dk(C.violet)).r(4, 4, 1, 10, dk(C.violet)).r(11, 4, 1, 10, dk(C.violet)).r(7, 7, 2, 3, C.gold);
  },
  // a tall case behind glass, with tonight in it
  afis: (g) => {
    g.r(3, 1, 10, 13, C.ink).r(4, 2, 8, 11, C.violet).e(8, 6, 2.6, 2.6, C.gold).r(5, 10, 6, 1, C.cream).r(5, 11, 4, 1, C.cream).r(5, 14, 1, 2, C.grey).r(10, 14, 1, 2, C.grey);
  },
  zar: (g) => {
    g.r(3, 3, 10, 10, C.cream).r(3, 12, 10, 1, dk(C.cream)).r(5, 5, 2, 2, C.red).r(9, 5, 2, 2, C.red).r(7, 7, 2, 2, C.red).r(5, 9, 2, 2, C.red).r(9, 9, 2, 2, C.red);
  },
  gece: (g) => {
    g.r(3, 5, 10, 8, C.ink).r(4, 3, 8, 3, C.ink).r(5, 7, 2, 1, C.red).r(9, 7, 2, 1, C.red).r(2, 5, 12, 1, dk(C.violet)).r(5, 10, 6, 1, C.grey);
  },
  yetenek: (g) => {
    g.r(7, 9, 2, 5, C.brown).e(8, 6, 5, 4.4, C.green).p(6, 5, C.gold).p(9, 4, C.gold).p(10, 7, C.gold).p(7, 8, C.gold);
  },
  kisi: (g) => {
    g.e(8, 5, 3, 3.2, C.skin).r(5, 2, 6, 2, C.brown).r(3, 9, 10, 5, C.pink).r(4, 9, 8, 1, lt(C.pink));
  },
  kitap: (g) => {
    g.r(2, 4, 6, 9, C.cream).r(8, 4, 6, 9, C.cream).r(7, 4, 2, 9, dk(C.cream)).r(3, 6, 3, 1, C.grey).r(3, 8, 3, 1, C.grey).r(10, 6, 3, 1, C.grey).r(10, 8, 3, 1, C.grey).r(2, 12, 12, 1, C.violet);
  },
  // a pointing arrow, and the same at forty-five degrees: the edge of the screen turns them by quarters
  ok: (g) => {
    g.r(2, 6, 7, 4, C.gold).r(2, 9, 7, 1, dk(C.gold));
    for (let i = 0; i < 6; i++) g.r(8 + i, 3 + i, 1, 10 - i * 2, i > 3 ? lt(C.gold) : C.gold);
  },
  okc: (g) => {
    g.r(6, 11, 7, 2, C.gold).r(11, 6, 2, 7, C.gold).r(12, 6, 1, 7, lt(C.gold));
    for (let i = 0; i < 9; i++) g.r(3 + i, 3 + i, 3, 2, C.gold);
  },
  cik: (g) => {
    g.r(2, 2, 7, 12, C.brown).r(3, 3, 5, 11, dk(C.brown, 2)).r(7, 7, 5, 2, C.cream);
    for (let i = 0; i < 3; i++) g.r(11 + i, 5 + i, 1, 6 - i * 2, C.cream);
  },
  cay: (g) => {
    g.r(5, 3, 6, 3, C.cream).r(5, 4, 6, 2, C.red).r(6, 6, 4, 2, C.red).r(5, 8, 6, 4, C.red).r(5, 8, 1, 4, lt(C.red, 2)).r(6, 12, 4, 1, dk(C.red)).r(3, 13, 10, 1, C.cream).p(7, 1, C.grey).p(8, 2, C.grey);
  },
  dukkan: (g) => {
    for (let i = 0; i < 14; i++) g.r(1 + i, 3, 1, 4, hex(Math.floor(i / 2) % 2 ? "#fff6df" : "#e0443a")).p(1 + i, 7, hex(Math.floor(i / 2) % 2 ? "#d8ccb0" : "#a8302a"));
    g.r(1, 2, 14, 1, hex("#fff2d0")).r(2, 8, 12, 6, hex("#f0c05a")).r(3, 9, 5, 4, hex("#8fdcf0")).r(3, 9, 1, 4, hex("#e4fbff")).r(9, 9, 4, 5, hex("#7d4a2c")).p(12, 11, hex("#ffc93f"));
  },
  is: (g) => {
    g.r(3, 5, 10, 9, C.brown).r(3, 5, 10, 2, lt(C.brown)).r(7, 5, 2, 9, C.gold).r(3, 9, 10, 1, C.gold).r(6, 3, 2, 2, C.gold).r(9, 3, 2, 2, C.gold);
  },
  telefon: (g) => {
    g.r(4, 1, 8, 14, C.ink).r(5, 2, 6, 12, C.violet).r(5, 3, 6, 8, C.cyan).r(5, 3, 3, 3, lt(C.cyan, 2)).r(6, 8, 4, 1, C.cream).r(6, 6, 3, 1, C.cream).r(7, 12, 2, 1, C.cream);
  },
  radyo: (g) => {
    g.l(11, 5, 14, 1, C.grey).p(14, 1, C.red).r(1, 5, 14, 9, C.brown).r(1, 5, 14, 1, lt(C.brown, 2)).r(1, 13, 14, 1, dk(C.brown)).e(5, 9.5, 3.2, 3.2, C.ink).e(5, 9.5, 1.6, 1.6, C.gold).r(9, 7, 5, 2, C.cream).r(11, 7, 1, 2, C.red).r(9, 11, 2, 1, C.gold).r(12, 11, 2, 1, C.gold);
  },
  mesaj: (g) => {
    g.r(2, 3, 12, 8, C.green).r(3, 2, 10, 10, C.green).r(4, 12, 3, 1, C.green).r(4, 13, 1, 1, C.green).r(3, 2, 10, 1, lt(C.green, 2)).r(5, 5, 6, 1, C.cream).r(5, 8, 4, 1, C.cream);
  },
  ara: (g) => {
    g.rows(3, 3, ["ww........", "www.......", "www.......", ".ww.......", ".www......", "..www..w..", "...wwwwww.", "....wwwwww", "......www.", "..........",], { w: C.green });
  },
  arac: (g) => {
    g.e(4, 12, 2.6, 2.6, C.grey).e(12.5, 12, 2.6, 2.6, C.grey).r(3, 7, 6, 4, C.red).r(3, 6, 5, 1, C.ink).r(8, 9, 3, 2, dk(C.red)).r(10, 5, 2, 6, C.red).r(9, 3, 3, 1, C.cream).r(11, 3, 1, 2, C.cream);
  },
  koltuk: (g) => {
    g.r(3, 3, 10, 6, C.cyan).r(3, 3, 10, 1, lt(C.cyan, 2)).r(1, 7, 3, 6, C.cyan).r(12, 7, 3, 6, dk(C.cyan)).r(4, 8, 8, 3, lt(C.cyan, 1.4)).r(4, 11, 8, 2, dk(C.cyan)).r(2, 13, 2, 1, C.brown).r(12, 13, 2, 1, C.brown);
  },
  dolap: (g) => {
    g.r(7, 2, 2, 1, C.grey).r(8, 3, 1, 2, C.grey).l(8, 5, 2, 9, C.grey).l(8, 5, 14, 9, C.grey).r(3, 8, 10, 6, C.pink).r(2, 8, 2, 3, C.pink).r(12, 8, 2, 3, dk(C.pink)).r(7, 8, 2, 2, C.cream).r(3, 8, 3, 1, lt(C.pink, 2));
  },
  kilit: (g) => {
    g.r(5, 2, 6, 1, C.grey).r(4, 3, 2, 4, C.grey).r(10, 3, 2, 4, C.grey).r(3, 7, 10, 7, C.gold).r(3, 7, 10, 1, lt(C.gold, 2)).r(7, 9, 2, 3, C.ink);
  },
  alarm: (g) => {
    g.r(4, 6, 8, 6, C.red).r(5, 4, 6, 2, C.red).r(5, 5, 2, 5, lt(C.red, 2)).r(3, 12, 10, 2, C.grey).p(2, 3, C.gold).p(13, 3, C.gold).p(8, 1, C.gold).p(1, 7, C.gold).p(14, 7, C.gold);
  },
  tayfa: (g) => {
    g.r(1, 8, 5, 6, C.violet).r(2, 4, 3, 4, C.skin).r(2, 3, 3, 1, C.ink).r(10, 8, 5, 6, C.cyan).r(11, 4, 3, 4, C.skin).r(11, 3, 3, 1, C.brown);
    g.r(4, 8, 8, 7, C.pink).r(4, 8, 8, 1, lt(C.pink, 2)).r(6, 3, 4, 5, C.skin).r(6, 2, 4, 2, C.ink).p(7, 5, C.ink).p(9, 5, C.ink).r(6, 10, 4, 1, C.cream);
  },
  film: (g) => {
    g.r(2, 4, 12, 9, C.ink).r(3, 5, 10, 7, C.blue).r(3, 5, 10, 1, lt(C.blue, 2)).r(6, 7, 1, 4, C.cream).r(7, 7, 1, 3, C.cream).r(8, 8, 1, 2, C.cream).r(4, 13, 2, 1, C.grey).r(10, 13, 2, 1, C.grey).l(8, 3, 5, 1, C.grey).l(8, 3, 11, 1, C.grey);
  },
  plak: (g) => {
    g.e(8, 8, 6.4, 6.4, C.ink).e(8, 8, 4.4, 4.4, dk(C.violet, 2)).e(8, 8, 2.2, 2.2, C.pink).p(8, 8, C.cream).p(4, 5, C.grey).p(5, 4, C.grey).p(12, 11, C.grey);
  },
  benzin: (g) => {
    g.r(3, 2, 7, 12, C.red).r(4, 3, 5, 4, C.cream).r(3, 14, 8, 1, C.grey).r(11, 5, 1, 7, C.grey).r(12, 6, 1, 3, C.grey).r(10, 11, 2, 1, C.grey);
  },
  korna: (g) => {
    g.r(2, 6, 3, 4, C.cream).r(5, 5, 2, 6, C.gold).r(7, 4, 2, 8, C.gold).r(9, 3, 2, 10, C.gold).r(9, 3, 2, 1, lt(C.gold, 2)).p(13, 5, C.pink).p(13, 8, C.pink).p(13, 11, C.pink).r(12, 8, 3, 1, C.pink);
  },
  paylas: (g) => {
    g.r(3, 8, 2, 6, C.cream).r(11, 8, 2, 6, C.cream).r(3, 13, 10, 1, dk(C.cream)).r(7, 4, 2, 7, C.pink).r(6, 3, 4, 1, C.pink).r(5, 4, 6, 1, C.pink).r(4, 5, 2, 1, C.pink).r(10, 5, 2, 1, C.pink).r(7, 2, 2, 1, C.pink);
  },
  indir: (g) => {
    g.r(3, 11, 2, 3, C.cream).r(11, 11, 2, 3, C.cream).r(3, 13, 10, 1, dk(C.cream)).r(7, 2, 2, 7, C.cyan).r(4, 6, 2, 1, C.cyan).r(10, 6, 2, 1, C.cyan).r(5, 7, 6, 1, C.cyan).r(6, 8, 4, 1, C.cyan).r(7, 9, 2, 1, C.cyan);
  },
  polis: (g) => {
    g.r(3, 5, 10, 3, C.blue).r(2, 8, 12, 2, C.ink).r(4, 3, 8, 2, C.blue).r(7, 4, 2, 2, C.gold).r(4, 10, 8, 4, C.skin).r(5, 11, 1, 1, C.ink).r(10, 11, 1, 1, C.ink);
  },
  haber: (g) => {
    g.r(2, 3, 11, 10, C.cream).r(13, 6, 1, 7, dk(C.cream)).r(4, 5, 7, 2, C.ink).r(4, 8, 3, 3, C.cyan).r(8, 8, 4, 1, C.grey).r(8, 10, 4, 1, C.grey);
  },
};

export type IconName = keyof typeof DRAW & string;
const urls = new Map<string, string>();

/** An icon as a canvas, for stamping on a map. */
const stamps = new Map<string, HTMLCanvasElement>();
export function iconCanvas(name: string): HTMLCanvasElement {
  let cv = stamps.get(name);
  if (!cv) {
    const g = new Pix(16, 16);
    DRAW[name]?.(g);
    stamps.set(name, (cv = g.line(hex("#130b1b")).canvas()));
  }
  return cv;
}
/** An icon as a picture address for CSS or an <img>. Unknown names give an empty square, never an error. */
export function iconUrl(name: string, line: Ink = hex("#130b1b")): string {
  let u = urls.get(name);
  if (!u) {
    const g = new Pix(16, 16);
    DRAW[name]?.(g);
    u = g.line(line).canvas().toDataURL();
    urls.set(name, u);
  }
  return u;
}
/** The markup for an icon; `px` is how many screen pixels one of its own pixels takes. */
export const icon = (name: string, px = 2): string => `<img class="ico" alt="" width="${16 * px}" height="${16 * px}" src="${iconUrl(name)}" />`;
/** Fill in every `<i data-i="name">` placeholder under an element. */
export function paintIcons(root: ParentNode): void {
  root.querySelectorAll<HTMLElement>("i[data-i]").forEach((el) => {
    el.classList.add("ico");
    el.style.backgroundImage = `url(${iconUrl(el.dataset.i!)})`;
    el.removeAttribute("data-i");
  });
}

/** The game's name, in the lettering of its own shop signs: lit from above, burning pink at the foot. */
export function logo(cv: HTMLCanvasElement): void {
  const lines = ["SOCIAL", "ENGINE"].map((t) => word(t, 1, CLEAR, 1)),
    w = Math.max(...lines.map((l) => l.w)) * 2,
    g = new Pix(w, 46),
    ramp = ["#ffffff", "#fff2d0", "#ffe08a", "#ffc93f", "#ffa23c", "#ff7a5a", "#ff5f8f", "#ff4fa3"].map(hex);
  lines.forEach((l, i) => {
    const y0 = 1 + i * 20;
    for (const [dy, deep] of [[4, true], [3, true], [2, true], [1, true], [0, false]] as [number, boolean][])
      for (let y = 0; y < l.h * 2; y++)
        for (let x = 0; x < l.w * 2; x++) if (l.at(x >> 1, y >> 1) !== CLEAR) g.p(x - 1, y0 + y + dy, deep ? hex(dy > 2 ? "#5a1f6a" : "#a3225f") : ramp[Math.max(0, Math.min(ramp.length - 1, (y - 3) >> 1))]);
  });
  g.line(OUT, true);
  // A ticket-sized evening view across the water. Draw it once at native pixel size.
  const bay = new Pix(108, 56, 0x191343), pier = 0x22173e;
  for (const [y, c] of [[8, 0x38216d], [16, 0x6b2b81], [22, 0xa72e7f], [27, 0xe55275], [31, 0xff845b], [35, 0xffb35a], [39, 0x603192], [42, 0x392886], [49, 0x221b55]]) bay.r(0, y, 108, 56 - y, c);
  for (let i = 0; i < 24; i++) bay.p(i * 23 % 108, i * 7 % 18, i % 4 ? 0x8276c4 : C.cream);
  bay.e(89, 26, 10, 10, C.gold).e(89, 26, 8, 8, C.cream).r(80, 29, 19, 1, C.gold).r(76, 32, 26, 1, 0xff845b);
  for (let i = 0; i < 108; i += 5) {
    const h = 2 + (i * 7) % 6;
    bay.r(i, 40 - h, 5, h, 0x3b2267).p(i + 1, 41 - h, C.gold);
  }
  bay.e(74, 34, 6, 6, pier).r(68, 34, 12, 6, pier);
  for (const x of [66, 81]) bay.r(x, 23, 1, 17, pier).r(x - 1, 26, 3, 1, pier).p(x, 22, pier);
  for (let i = 0; i < 44; i++) bay.r(i * 29 % 108, 41 + i * 3 % 14, 2 + i % 5, 1, i % 3 ? 0x7350bd : 0x4897bd);
  for (let i = 0; i < 7; i++) bay.r(83 + i % 4, 40 + 2 * i, 12 - i, 1, i % 3 ? C.pink : C.gold);
  for (const x of [77, 87, 97]) bay.p(x - 1, x % 6 + 8, C.cream).p(x, x % 6 + 9, C.cream).p(x + 1, x % 6 + 8, C.cream);
  // Lit cabins, two decks, stack and wake.
  bay.r(74, 45, 25, 4, pier).r(76, 49, 20, 1, pier).r(75, 44, 23, 2, C.red).r(78, 39, 19, 5, C.cream)
    .r(79, 38, 17, 1, pier).r(80, 35, 1, 4, pier).r(86, 33, 3, 5, C.red).r(86, 33, 3, 2, pier).r(77, 41, 21, 1, pier)
    .r(78, 38, 17, 1, 0xffce80).p(80, 35, C.cream).p(96, 39, C.gold);
  for (let i = 79; i < 97; i += 3) bay.r(i, 39, 2, 2, pier).r(i, 42, 2, 2, 0xc56e36).p(i, 42, C.gold);
  bay.r(68, 49, 8, 1, C.cream).r(63, 50, 10, 1, C.cyan).r(80, 50, 20, 1, C.cyan).put(g, 3, 5);
  cv.width = bay.w;
  cv.height = bay.h;
  cv.getContext("2d")!.drawImage(bay.canvas(), 0, 0);
}
