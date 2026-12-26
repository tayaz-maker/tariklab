// Pictures of the second-hand things in world/money/goods.ts, twenty-eight pixels square, as somebody would photograph them
// for an advertisement: from the front, on nothing.
import { Pix, blend, dk, hex, lt, type Ink } from "./pix.ts";

export const GS = 28;
const C = {
  wood: hex("#a9622f"), walnut: hex("#7c4526"), pale: hex("#d9a05a"), brass: hex("#e9b23c"), copper: hex("#d9743a"), silver: hex("#cfd6e6"), steel: hex("#8d97b0"), ink: hex("#231a33"), cream: hex("#fff2d6"), paper: hex("#f1e4c6"), red: hex("#d63a4c"),
  pink: hex("#ff5fa8"), teal: hex("#2fb6a8"), blue: hex("#3f78d8"), sky: hex("#8fd4f4"), green: hex("#4fa862"), violet: hex("#6f4fc0"), black: hex("#3a3350"), white: hex("#f4f1fa"), glass: hex("#5fd6e8"),
};
/** A block with its light from the upper left. */
const box = (g: Pix, x: number, y: number, w: number, h: number, c: Ink): Pix => g.r(x, y, w, h, c).r(x, y, w, 1, lt(c)).r(x, y, 1, h, lt(c)).r(x, y + h - 1, w, 1, dk(c)).r(x + w - 1, y, 1, h, dk(c));
const disc = (g: Pix, x: number, y: number, r: number, c: Ink): Pix => g.e(x, y, r, r, dk(c)).e(x - 0.4, y - 0.4, r - 0.7, r - 0.7, c);

/** Something for a wrist: a strap up and down, a case, a black glass with a beat on it. */
const wrist = (strap: Ink, body: Ink, w: number, h: number) => (g: Pix): void => {
  const x = 14 - w / 2,
    y = 14 - h / 2;
  g.r(x + 2, 1, w - 4, 26, strap).r(x + 2, 1, 1, 26, lt(strap)).r(x + w - 3, 1, 1, 26, dk(strap));
  for (const q of [3, 5, 22, 24]) g.r(13, q, 2, 1, dk(strap, 2));
  box(g, x, y, w, h, body).r(x + 2, y + 2, w - 4, h - 4, C.ink);
  for (let i = 0; i < w - 6; i++) g.p(x + 3 + i, 14 + [0, 0, -1, -3, 2, 0, 0, -1, 0, 0, 0, 0][i % 12], i % 12 > 1 && i % 12 < 5 ? C.pink : C.teal);
  g.p(x + w, 13, dk(body)).p(x + w, 14, dk(body));
};
const DRAW: Record<string, (g: Pix) => void> = {
  kolbant: wrist(C.black, C.steel, 10, 12),
  kolkosu: wrist(C.green, C.steel, 14, 14),
  kolusta: wrist(C.violet, C.silver, 16, 16),
  radyo: (g) => {
    g.l(19, 1, 22, 8, C.steel).p(19, 1, C.silver);
    box(g, 4, 8, 20, 15, C.teal).r(4, 8, 20, 2, lt(C.teal, 2));
    for (let y = 12; y < 21; y += 2) for (let x = 6; x < 14; x += 2) g.p(x, y, dk(C.teal, 2)).p(x + 1, y + 1, dk(C.teal, 2));
    g.r(15, 11, 7, 4, C.paper).r(16, 13, 5, 1, dk(C.paper)).r(19, 11, 1, 4, C.red);
    disc(g, 18.5, 18.5, 2.6, C.cream);
    g.r(18, 16, 1, 2, C.red).r(6, 23, 3, 1, C.ink).r(19, 23, 3, 1, C.ink);
  },
  fener: (g) => {
    g.e(14, 4, 4, 3.4, C.steel).e(14, 4.4, 2.6, 2.2, -1);
    box(g, 9, 6, 10, 3, C.brass);
    g.r(8, 9, 12, 11, hex("#ffe9a0")).r(8, 9, 1, 11, C.brass).r(19, 9, 1, 11, dk(C.brass)).r(13, 9, 1, 11, dk(C.brass)).r(8, 14, 12, 1, dk(C.brass));
    g.e(14, 14.6, 2.2, 4.2, hex("#ff9a2e")).e(14, 15.6, 1.2, 2.6, C.cream);
    box(g, 7, 20, 14, 4, C.brass).r(9, 24, 10, 1, dk(C.brass, 2));
  },
  cezve: (g) => {
    // the pot: a wide lip, a narrow neck, a belly, and a long wooden handle going up
    for (let i = 0; i < 9; i++) g.r(16 + i, 8 - (i >> 1), 2, 2, i < 2 ? C.copper : C.walnut).p(16 + i, 8 - (i >> 1), i < 2 ? lt(C.copper) : lt(C.walnut));
    g.r(3, 6, 14, 2, lt(C.copper, 2)).r(1, 7, 3, 1, lt(C.copper)).r(5, 8, 10, 3, C.copper).r(4, 11, 12, 3, C.copper).r(3, 14, 14, 8, C.copper).r(4, 22, 12, 1, dk(C.copper)).r(5, 23, 10, 1, dk(C.copper, 2));
    g.r(5, 8, 2, 14, lt(C.copper)).r(4, 14, 2, 7, lt(C.copper, 2)).r(13, 8, 2, 14, dk(C.copper)).r(15, 14, 2, 8, dk(C.copper)).r(5, 6, 10, 1, C.walnut);
    for (let x = 5; x < 16; x += 3) g.p(x, 16, dk(C.copper, 2)).p(x + 1, 17, dk(C.copper, 2)).p(x, 18, dk(C.copper, 2));
    // and a cup of what comes out of it
    g.r(19, 17, 6, 4, C.white).r(20, 21, 4, 1, dk(C.white)).r(19, 17, 6, 1, C.walnut).r(25, 18, 1, 2, C.white).r(18, 22, 8, 1, C.white).r(19, 23, 6, 1, dk(C.white)).p(21, 19, C.red).p(22, 19, C.red);
  },
  tavla: (g) => {
    box(g, 2, 5, 24, 18, C.walnut);
    g.r(4, 7, 9, 14, C.pale).r(15, 7, 9, 14, C.pale).r(13, 5, 2, 18, dk(C.walnut));
    for (let i = 0; i < 4; i++) for (const x0 of [4, 15]) {
      const c = i % 2 ? C.red : C.walnut,
        x = x0 + i * 2 + (i > 1 ? 1 : 0);
      g.r(x, 7, 2, 4, c).r(x, 11, 1, 2, c).r(x, 17, 2, 4, i % 2 ? C.walnut : C.red).r(x, 15, 1, 2, i % 2 ? C.walnut : C.red);
    }
    disc(g, 7, 13.6, 1.7, C.cream);
    disc(g, 20, 14.4, 1.7, C.ink);
    g.r(16, 13, 2, 2, C.white).r(21, 12, 2, 2, C.white).p(16, 13, C.ink).p(22, 13, C.ink);
  },
  saat: (g) => {
    g.r(11, 1, 6, 2, C.walnut).r(8, 3, 12, 2, C.walnut);
    box(g, 6, 5, 16, 20, C.walnut).r(8, 17, 12, 6, C.ink);
    disc(g, 14, 10.6, 5, C.paper);
    g.r(14, 7, 1, 4, C.ink).r(14, 10, 3, 1, C.ink).p(14, 6, C.red).p(9, 10, dk(C.paper)).p(18, 10, dk(C.paper)).p(14, 14, dk(C.paper));
    g.l(14, 17, 16, 20, C.brass);
    disc(g, 16.6, 20.6, 1.7, C.brass);
    g.r(8, 25, 12, 1, dk(C.walnut, 2));
  },
  bebek: (g) => {
    g.e(12, 10, 9, 8, C.blue).r(3, 10, 19, 9, -1).r(12, 2, 9, 8, -1).e(12, 10, 9, 8, C.blue).r(13, 1, 9, 9, -1);
    g.r(3, 10, 19, 6, C.blue).r(3, 10, 19, 1, lt(C.blue, 2)).r(4, 16, 17, 2, dk(C.blue)).r(12, 3, 1, 7, lt(C.blue)).r(7, 4, 1, 6, dk(C.blue));
    g.l(21, 11, 25, 5, C.steel).l(25, 5, 26, 6, C.ink).l(7, 18, 9, 21, C.steel).l(18, 18, 17, 21, C.steel);
    disc(g, 8, 22.6, 2.8, C.ink);
    disc(g, 18, 22.6, 2.8, C.ink);
    g.p(8, 22, C.silver).p(18, 22, C.silver).r(14, 8, 4, 2, C.cream).p(16, 7, C.pink);
  },
  kilim: (g) => {
    g.r(5, 3, 18, 22, C.red);
    for (let y = 3; y < 25; y++) g.p(5, y, C.cream).p(22, y, C.cream);
    g.r(5, 5, 18, 2, C.ink).r(5, 21, 18, 2, C.ink);
    for (let x = 6; x < 22; x += 2) g.p(x, 5, C.brass).p(x + 1, 6, C.brass).p(x, 22, C.brass).p(x + 1, 21, C.brass);
    for (const cy of [10, 17]) for (let i = 0; i < 4; i++) g.r(14 - i, cy - 3 + i, 1 + i * 2, 1, i % 2 ? C.cream : C.teal).r(14 - i, cy + 3 - i, 1 + i * 2, 1, i % 2 ? C.cream : C.teal);
    g.r(13, 13, 3, 1, C.brass);
    for (let x = 6; x < 23; x += 2) g.p(x, 2, C.cream).p(x, 25, C.cream);
  },
  semaver: (g) => {
    // a teapot sitting on its chimney
    g.e(14, 4.4, 4, 2.8, C.white).r(12, 1, 4, 1, C.white).p(13, 0, C.red).p(14, 0, C.red).l(18, 4, 21, 2, C.white).l(18, 5, 21, 3, C.white).e(9.4, 4.6, 1.8, 1.8, C.white).e(9.4, 4.6, 0.8, 0.8, -1).p(13, 4, C.red).p(15, 5, C.red).p(12, 5, C.red);
    g.r(11, 7, 7, 2, dk(C.brass)).r(9, 9, 11, 1, lt(C.brass, 2));
    // the belly, two ears, and the tap everybody waits by
    g.r(8, 10, 13, 9, C.brass).r(7, 11, 15, 6, C.brass).r(9, 10, 2, 8, lt(C.brass, 2)).r(18, 10, 2, 9, dk(C.brass)).r(20, 11, 2, 6, dk(C.brass, 2)).r(9, 19, 11, 1, dk(C.brass));
    g.r(4, 11, 3, 1, C.walnut).r(4, 12, 1, 3, C.walnut).r(4, 15, 3, 1, C.walnut).r(22, 11, 3, 1, C.walnut).r(24, 12, 1, 3, C.walnut).r(22, 15, 3, 1, C.walnut);
    g.r(13, 14, 3, 2, dk(C.brass, 2)).r(13, 16, 1, 3, dk(C.brass, 2)).r(12, 13, 5, 1, C.walnut).r(12, 12, 3, 1, dk(C.brass));
    g.r(11, 20, 7, 2, dk(C.brass)).r(8, 22, 13, 2, C.brass).r(8, 22, 13, 1, lt(C.brass)).r(8, 24, 3, 2, dk(C.brass, 2)).r(18, 24, 3, 2, dk(C.brass, 2));
  },
  daktilo: (g) => {
    g.r(8, 2, 12, 8, C.paper).r(10, 4, 8, 1, C.steel).r(10, 6, 6, 1, C.steel);
    g.r(3, 9, 22, 3, C.ink).r(2, 9, 2, 3, C.steel).r(24, 9, 2, 3, C.steel).r(6, 12, 16, 3, C.red).r(6, 12, 16, 1, lt(C.red, 2));
    g.r(4, 15, 20, 8, C.red).r(4, 15, 20, 1, lt(C.red)).r(4, 22, 20, 1, dk(C.red, 2));
    for (let y = 0; y < 3; y++) for (let x = 0; x < 7; x++) g.r(6 + x * 2 + (y % 2), 16 + y * 2, 1, 1, C.cream);
    g.r(9, 22, 10, 1, C.cream).r(3, 23, 22, 1, dk(C.red, 2));
  },
  plak: (g) => {
    g.e(17, 10.6, 9, 9, C.ink).e(17, 10.6, 7.4, 7.4, C.black).e(17, 10.6, 5.8, 5.8, C.ink).e(17, 10.6, 3.2, 3.2, C.red).p(17, 10, C.cream);
    g.l(11, 5, 13, 7, C.violet).l(21, 14, 23, 16, C.violet);
    box(g, 2, 13, 22, 12, C.pale);
    g.r(4, 11, 3, 3, C.teal).r(7, 10, 2, 4, C.pink).r(9, 11, 3, 3, C.brass).r(12, 10, 2, 4, C.blue).r(3, 18, 20, 1, dk(C.pale)).r(10, 20, 6, 2, dk(C.pale, 2));
  },
  gitar: (g) => {
    for (let i = 0; i < 12; i++) g.r(23 - i, 3 + i, 2, 2, C.walnut).p(24 - i, 3 + i, lt(C.walnut));
    g.r(22, 1, 4, 4, C.ink).p(21, 1, C.silver).p(23, 0, C.silver).p(26, 3, C.silver).p(26, 5, C.silver);
    // two rounds with a waist between them
    g.e(15.4, 13, 4.4, 4.4, C.wood).e(8.6, 19.4, 6.6, 6.6, C.wood).e(15, 12.6, 3.4, 3.4, C.pale).e(8.2, 19, 5.6, 5.6, C.pale).e(11.8, 16, 3.4, 3.4, C.pale).e(7, 17.8, 3, 3, lt(C.pale)).e(14, 11.6, 1.8, 1.8, lt(C.pale));
    g.e(13, 15, 2.2, 2.2, C.walnut).e(13, 15, 1.4, 1.4, C.ink).l(6, 19, 9, 22, C.walnut).l(7, 19, 10, 22, C.ink);
    g.l(8, 20, 23, 5, C.cream);
  },
  kamera: (g) => {
    g.r(10, 4, 8, 4, C.steel).r(10, 4, 8, 1, C.silver).r(12, 5, 4, 2, C.glass);
    box(g, 3, 8, 22, 14, C.ink);
    g.r(3, 8, 22, 4, C.steel).r(3, 8, 22, 1, C.silver).r(5, 6, 3, 2, C.silver).r(20, 6, 3, 2, C.red);
    disc(g, 14, 15, 5.4, C.steel);
    g.e(14, 15, 3.8, 3.8, C.ink).e(14, 15, 2.6, 2.6, C.violet).e(13, 14, 1, 1, C.glass).r(20, 13, 3, 2, C.cream);
    for (let y = 14; y < 21; y += 2) g.p(5, y, C.black).p(7, y + 1, C.black).p(21, y + 1, C.black).p(23, y, C.black);
  },
  baglama: (g) => {
    for (let i = 0; i < 15; i++) g.r(25 - i, 1 + i, 1, 2, C.walnut).p(25 - i, 1 + i, lt(C.walnut));
    for (let i = 2; i < 13; i += 3) g.p(24 - i, 2 + i, C.cream).p(25 - i, 3 + i, C.cream);
    g.e(8.6, 18.6, 5.6, 7, C.wood).e(8, 18, 4.2, 5.4, C.pale).e(7, 17, 2.2, 3.4, lt(C.pale)).r(6, 21, 5, 1, C.ink);
    g.l(8, 21, 23, 4, C.silver).p(27, 2, C.ink).p(26, 0, C.ink).p(23, 1, C.ink);
  },
  dikis: (g) => {
    g.r(5, 4, 18, 5, C.ink).r(5, 4, 18, 1, C.black).r(4, 5, 4, 9, C.ink).r(18, 8, 5, 11, C.ink).r(18, 8, 1, 11, C.black).r(8, 6, 9, 1, C.brass).r(19, 10, 3, 1, C.brass).p(20, 12, C.brass);
    disc(g, 25, 8.4, 2.4, C.steel);
    g.r(5, 14, 2, 4, C.silver).p(5, 18, C.silver).r(9, 2, 2, 2, C.pink).r(9, 1, 2, 1, C.cream);
    g.r(3, 19, 21, 2, C.pale).r(3, 19, 21, 1, lt(C.pale)).r(3, 21, 21, 3, C.wood).r(3, 23, 21, 1, dk(C.wood)).r(2, 18, 9, 1, C.teal).r(2, 17, 4, 1, C.teal);
  },
  bisiklet: (g) => {
    for (const x of [7, 21]) g.e(x, 18, 5.4, 5.4, C.ink).e(x, 18, 4.1, 4.1, -1).l(x - 4, 18, x + 3, 18, C.steel).l(x, 14, x, 21, C.steel).p(x, 18, C.silver);
    g.l(7, 18, 11, 10, C.red).l(11, 10, 19, 10, C.red).l(11, 10, 14, 18, C.red).l(14, 18, 20, 10, C.red).l(7, 18, 14, 18, C.red).l(21, 18, 19, 8, C.red).l(8, 18, 12, 10, lt(C.red));
    g.r(9, 8, 5, 2, C.walnut).r(18, 6, 5, 1, C.steel).p(23, 7, C.ink).p(18, 7, C.steel).r(13, 18, 3, 1, C.silver).r(21, 9, 4, 3, C.pale).r(21, 9, 4, 1, lt(C.pale));
  },
  komodin: (g) => {
    box(g, 3, 5, 22, 17, C.walnut).r(2, 4, 24, 2, lt(C.walnut)).r(2, 6, 24, 1, dk(C.walnut));
    for (const y of [8, 13, 18]) g.r(5, y, 18, 4, C.wood).r(5, y, 18, 1, lt(C.wood)).r(5, y + 3, 18, 1, dk(C.wood)).r(12, y + 1, 4, 1, C.brass).p(12, y + 2, dk(C.brass)).p(15, y + 2, dk(C.brass));
    g.r(4, 22, 3, 3, dk(C.walnut)).r(21, 22, 3, 3, dk(C.walnut)).r(6, 1, 3, 3, C.pink).p(7, 0, C.green).r(18, 2, 5, 2, C.paper);
  },
  telefon: (g) => {
    box(g, 8, 2, 13, 24, C.ink).r(9, 5, 11, 17, C.sky);
    for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) g.r(10 + x * 3 + (x ? 0 : 0), 7 + y * 4, 2, 2, [C.pink, C.brass, C.teal, C.green, C.violet, C.red, C.blue, C.cream, C.pink][y * 3 + x]);
    g.r(9, 19, 11, 3, C.violet).e(14.5, 24, 1.2, 1.2, C.steel).r(13, 3, 3, 1, C.steel).l(9, 5, 13, 11, C.white).l(18, 5, 19, 7, C.white);
  },
  konsol: (g) => {
    box(g, 3, 4, 22, 9, C.ink).r(5, 6, 12, 1, C.violet).r(19, 7, 4, 2, C.steel).p(22, 11, C.glass).r(5, 10, 6, 1, C.black);
    g.e(7, 20, 4.4, 4.4, C.blue).e(21, 20, 4.4, 4.4, C.blue).r(7, 16, 14, 6, C.blue).r(7, 16, 14, 1, lt(C.blue, 2)).r(5, 18, 3, 1, C.cream).r(6, 17, 1, 3, C.cream);
    g.p(20, 17, C.brass).p(22, 18, C.red).p(20, 19, C.teal).p(18, 18, C.pink);
    disc(g, 11.6, 20.6, 1.5, C.ink);
    disc(g, 16.4, 20.6, 1.5, C.ink);
    g.l(14, 13, 14, 15, C.ink);
  },
  camasir: (g) => {
    box(g, 4, 2, 20, 23, C.white).r(4, 2, 20, 5, dk(C.white)).r(6, 4, 6, 1, C.steel).r(18, 3, 3, 3, C.steel).p(19, 3, C.red).p(14, 4, C.green);
    disc(g, 14, 15.4, 7, C.steel);
    g.e(14, 15.4, 5.2, 5.2, C.blue).e(12.4, 13.6, 2, 1.6, C.sky).e(16, 17.6, 2.4, 1.4, C.pink).e(12, 18, 1.8, 1.2, C.cream).r(5, 25, 3, 1, C.ink).r(20, 25, 3, 1, C.ink);
  },
  buzdolabi: (g) => {
    box(g, 6, 1, 16, 25, C.white).r(6, 9, 16, 1, C.steel).r(8, 4, 1, 4, C.steel).r(8, 11, 1, 7, C.steel).r(20, 2, 1, 23, dk(C.white));
    g.r(14, 3, 2, 2, C.red).r(17, 5, 2, 2, C.brass).r(12, 12, 6, 4, C.paper).r(13, 13, 4, 1, C.steel).p(14, 12, C.pink).r(17, 18, 2, 1, C.teal).r(7, 26, 3, 1, C.ink).r(18, 26, 3, 1, C.ink);
  },
  seker: (g) => {
    g.e(14, 5, 1.6, 1.6, C.silver).e(14, 11, 7, 4.4, C.silver).e(12, 9.6, 3, 1.6, C.white).r(6, 12, 16, 1, dk(C.silver, 2));
    g.e(14, 14, 8, 5.4, C.silver).r(5, 9, 18, 3, -1).e(14, 10.6, 7, 4.2, C.silver).e(12, 9, 3, 1.4, C.white).r(6, 12, 16, 1, dk(C.silver, 2)).r(6, 13, 2, 3, C.white).r(20, 13, 2, 3, dk(C.silver));
    g.r(3, 13, 2, 3, C.steel).r(23, 13, 2, 3, C.steel).r(12, 19, 4, 2, dk(C.silver)).r(9, 21, 10, 2, C.silver).r(8, 23, 12, 1, dk(C.silver, 2));
    for (let x = 8; x < 21; x += 3) g.p(x, 15, dk(C.silver, 2)).p(x + 1, 16, dk(C.silver, 2));
    g.r(3, 24, 3, 2, C.pink).r(22, 24, 3, 2, C.teal);
  },
  tv: (g) => {
    box(g, 1, 4, 26, 16, C.ink).r(3, 6, 22, 12, C.violet).r(3, 13, 22, 5, C.pink);
    g.e(18, 13, 3, 3, C.brass).r(15, 13, 7, 5, blend(C.pink, C.brass, 0.4)).r(3, 14, 22, 4, dk(C.violet)).r(5, 15, 7, 1, C.sky).r(14, 16, 8, 1, C.brass).l(4, 7, 8, 11, lt(C.violet, 2));
    g.r(12, 20, 4, 2, C.steel).r(8, 22, 12, 2, C.ink).p(24, 18, C.red);
  },
  akordeon: (g) => {
    box(g, 2, 5, 7, 18, C.red).r(3, 7, 2, 14, C.cream);
    for (let y = 7; y < 21; y += 2) g.r(3, y, 2, 1, C.steel);
    for (let y = 8; y < 20; y += 3) g.r(4, y, 1, 1, C.ink);
    for (let x = 0; x < 10; x++) g.r(9 + x, 6 + (x % 2), 1, 16 - (x % 2) * 2, x % 2 ? C.ink : C.brass);
    box(g, 19, 5, 7, 18, C.red);
    for (let y = 7; y < 21; y += 3) g.p(21, y, C.cream).p(23, y + 1, C.cream);
    g.r(2, 3, 7, 2, C.walnut).r(19, 3, 7, 2, C.walnut).r(6, 9, 2, 10, dk(C.red));
  },
  dizustu: (g) => {
    box(g, 5, 3, 18, 14, C.steel).r(7, 5, 14, 10, C.ink).r(8, 6, 5, 1, C.green).r(10, 8, 7, 1, C.sky).r(10, 10, 4, 1, C.pink).r(8, 12, 6, 1, C.green).r(17, 6, 3, 2, C.violet);
    g.r(3, 17, 22, 1, C.silver).r(2, 18, 24, 5, C.silver).r(2, 22, 24, 1, dk(C.silver));
    for (let y = 18; y < 21; y++) for (let x = 5 + (y % 2); x < 23; x += 2) g.p(x, y, C.ink);
    g.r(11, 21, 6, 1, C.steel).e(23.6, 25, 0.1, 0.1, C.wood).r(20, 23, 4, 1, C.wood);
  },
  tablo: (g) => {
    box(g, 1, 3, 26, 21, C.brass).r(2, 4, 24, 19, dk(C.brass)).r(3, 5, 22, 17, C.brass).r(4, 6, 20, 15, C.sky);
    g.r(4, 6, 20, 3, hex("#ffd9a0")).r(4, 14, 20, 7, C.blue).r(4, 14, 20, 1, C.cream).r(8, 13, 11, 3, C.white).r(9, 11, 8, 2, C.white).r(14, 8, 2, 3, C.red).r(8, 16, 11, 1, C.ink).r(6, 18, 5, 1, C.sky).r(14, 19, 7, 1, C.sky);
    g.l(16, 7, 19, 6, C.steel).p(21, 20, C.red).p(22, 20, C.red).p(23, 19, C.red).p(6, 9, C.white).p(7, 8, C.white).p(8, 9, C.white);
  },
  hali: (g) => {
    g.r(3, 4, 22, 20, dk(C.red)).r(5, 6, 18, 16, C.ink).r(6, 7, 16, 14, C.red);
    for (let x = 4; x < 25; x += 3) g.p(x, 4, C.brass).p(x, 23, C.brass);
    for (let y = 5; y < 23; y += 3) g.p(3, y, C.brass).p(24, y, C.brass);
    for (let i = 0; i < 6; i++) g.r(14 - i, 8 + i, i * 2 + 1, 1, i % 2 ? C.brass : C.teal).r(14 - i, 19 - i, i * 2 + 1, 1, i % 2 ? C.brass : C.teal);
    g.r(12, 13, 5, 2, C.ink).r(13, 13, 3, 2, C.cream).p(7, 8, C.cream).p(20, 8, C.cream).p(7, 19, C.cream).p(20, 19, C.cream);
    for (let x = 4; x < 25; x += 2) g.p(x, 3, C.cream).p(x, 24, C.cream);
  },
};
const made = new Map<string, Pix>();
/** One of them, outlined, made once. */
export function good(k: string): Pix {
  let g = made.get(k);
  if (!g) {
    g = new Pix(GS, GS);
    DRAW[k]?.(g);
    made.set(k, g.line());
  }
  return g;
}
export const PICTURED = Object.keys(DRAW);
