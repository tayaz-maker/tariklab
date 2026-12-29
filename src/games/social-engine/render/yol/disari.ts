// A journey seen from the pavement: whatever comes, stops, takes one in and drives off, with the street sliding past behind it. The old tram and
// the new one, the bus, the minibus that leaves when it is full, the coach between two cities, the lorry of somebody who moves house; the boat, and
// one's own two feet. Every vehicle is a body with holes in it for windows; the inside and whoever is in it are drawn behind them (kit.ts).
import type { Look } from "../../core/types.ts";
import { type Ctx, type Ink, type Sahne, OUT, Pix, ara, balon, camdan, css, dk, geceCok, gokRengi, hatSeridi, gokyuzu, hex, isik, isilti, kelepce, kisi, lt, mod, onden, parlama, pic, rnd, saatinde, sallan, serit, silueti, sira, sokakGec, sokakIsik, sokakSeridi, teker, word, wordWidth, yagis, yazi, yol, yumusak, blend } from "./kit.ts";
import { gull } from "../sprites.ts";

type Yolcu = { cam: number; dx?: number; poz: "ayakta" | "oturan"; ters?: boolean; kim: "ben" | number };
export type Arac = {
  w: number; h: number;
  /** Where one gets in, where the picture is centred on a narrow screen, the floor inside, the wheels. */
  kapi: number; odak: number; taban: number; teker: number[]; r: number;
  cam: [x: number, y: number, w: number, h: number][];
  ic: [duvar: string, alt: string];
  yolcu: Yolcu[];
  govde: (q: Sahne) => HTMLCanvasElement;
  fener: [number, number];
  /** The door that opens. */
  kanat?: [number, number, number, number];
  /** Where the lit board with its name on it begins. */
  tabela?: [number, number];
  tutamak?: boolean;
};
export const kose = (g: Pix, x: number, y: number, w: number, h: number, r: number): void => {
  for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) if ((r - i - 0.5) ** 2 + (r - j - 0.5) ** 2 > r * r) for (const [a, b] of [[x + i, y + j], [x + w - 1 - i, y + j], [x + i, y + h - 1 - j], [x + w - 1 - i, y + h - 1 - j]]) g.p(a, b, -1);
};
const delik = (g: Pix, [x, y, w, h]: [number, number, number, number], cerceve: Ink): void => {
  g.r(x - 2, y - 2, w + 4, h + 4, cerceve).r(x, y, w, h, 0x24304e);
};
export const kanat = (g: Pix, x: number, y: number, w: number, h: number, ink: Ink): void => {
  g.r(x - 1, y - 1, w + 2, h + 2, OUT).r(x, y, w, h, ink);
  const k = Math.floor(w / 2);
  for (const a of [x + 1, x + k + 1]) g.r(a + 1, y + 2, k - 4, h - 8, 0x3a6a9c).r(a + 2, y + 4, 2, h - 16, 0xa8e0f8);
  g.r(x + k, y, 1, h, OUT);
};

// ---- the vehicles ---------------------------------------------------------------------------------------------------------
const OTOBUS: Arac = {
  w: 276, h: 86, kapi: 82, odak: 122, taban: 58, teker: [44, 208], r: 11, fener: [272, 58], tabela: [108, 5], kanat: [68, 16, 28, 52], tutamak: true,
  cam: [[10, 18, 25, 27], [39, 18, 24, 27], [102, 18, 36, 27], [142, 18, 36, 27], [182, 18, 38, 27], [256, 18, 15, 30]],
  ic: ["#fbeed2", "#3a6ac0"],
  yolcu: [{ cam: 0, poz: "oturan", kim: 0 }, { cam: 1, poz: "oturan", kim: 1 }, { cam: 2, poz: "ayakta", dx: -8, kim: 2, ters: true }, { cam: 3, poz: "ayakta", kim: "ben" }, { cam: 4, poz: "oturan", dx: -6, kim: 3 }, { cam: 4, poz: "oturan", dx: 10, kim: 4 }, { cam: 5, poz: "oturan", kim: 5 }],
  govde: (q) => pic(`yol:otobus:${q.renk}:${q.nereye}`, () => {
    const g = new Pix(276, 86), a = hex(q.renk ?? "#d8323f");
    g.r(3, 8, 270, 64, a); kose(g, 3, 8, 270, 64, 6);
    g.r(9, 5, 256, 4, 0xf4ecdf).r(56, 1, 46, 5, 0xc8ccd8).r(57, 1, 44, 1, 0xffffff).r(4, 14, 268, 2, lt(a)).r(3, 50, 270, 3, 0xfff2e0).r(3, 62, 270, 8, dk(a, 1.6)).r(3, 70, 270, 2, OUT).r(272, 44, 2, 18, 0xe8ecff);
    for (const k of OTOBUS.cam) delik(g, k, 0x1f1830);
    kanat(g, 68, 16, 28, 52, dk(a, 1)); kanat(g, 226, 16, 26, 52, dk(a, 1));
    for (const x of OTOBUS.teker) g.e(x, 72, 15, 14, OUT);
    g.r(266, 54, 7, 6, 0xfff6c0).r(3, 54, 4, 7, 0xe0303a).r(262, 10, 6, 3, OUT).r(267, 12, 3, 12, OUT);
    const ad = q.nereye.toLocaleUpperCase("tr"), n = Math.min(116, wordWidth(ad) + 8);
    g.r(104, 4, n, 12, OUT).put(word(ad, 0xffb23f), 108, 5);
    return g.line();
  }),
};
const TRAMVAY: Arac = {
  w: 204, h: 98, kapi: 22, odak: 84, taban: 66, teker: [70, 134], r: 8, fener: [198, 62],
  cam: [[42, 26, 26, 26], [72, 26, 26, 26], [102, 26, 26, 26], [132, 26, 26, 26]],
  ic: ["#ffe9b8", "#a05a2a"],
  yolcu: [{ cam: 0, poz: "oturan", kim: 0 }, { cam: 1, poz: "oturan", kim: "ben" }, { cam: 2, poz: "ayakta", kim: 1, ters: true }, { cam: 3, poz: "oturan", kim: 2 }],
  govde: () => pic("yol:tramvay", () => {
    const g = new Pix(204, 98), a = 0xc8283a, k = 0xf6e6c4;
    // the roof, and the raised part of it with its little panes
    g.r(12, 8, 180, 6, 0x8a6a50).r(12, 8, 180, 2, 0xb89a78).r(4, 13, 196, 5, 0x6a4a3a).r(30, 2, 144, 7, 0xd8c49a);
    for (let i = 0; i < 14; i++) g.r(35 + i * 10, 3, 6, 4, 0x8ad0e8);
    g.r(36, 18, 132, 36, k).r(36, 54, 132, 24, a).r(36, 54, 132, 3, 0xffd23f).r(36, 74, 132, 4, dk(a, 1.6)).r(40, 60, 124, 11, dk(a, 0.5)).r(40, 60, 124, 1, lt(a, 1.6));
    for (const c of TRAMVAY.cam) { delik(g, c, 0x7a3a2a); g.r(c[0], c[1], 3, 2, 0x7a3a2a).r(c[0] + c[2] - 3, c[1], 3, 2, 0x7a3a2a).r(c[0], c[1], 1, 5, 0x7a3a2a).r(c[0] + c[2] - 1, c[1], 1, 5, 0x7a3a2a); }
    // an open platform at either end
    for (const x of [6, 168]) g.r(x, 56, 30, 22, a).r(x, 56, 30, 3, 0xffd23f).r(x + 3, 62, 24, 10, dk(a, 0.6)).r(x === 6 ? 6 : 194, 18, 4, 40, 0x6a3a2a).r(x === 6 ? 32 : 168, 18, 4, 40, 0x6a3a2a);
    g.r(16, 56, 14, 22, 0x5a2a2a).r(16, 78, 14, 3, 0x4a4460);
    g.r(6, 78, 192, 4, OUT).r(48, 82, 110, 5, 0x3a3450).r(0, 80, 6, 4, 0x6a6488).r(198, 80, 6, 4, 0x6a6488).e(200, 62, 3.6, 3.6, 0xfff6c0);
    g.r(88, 61, 28, 9, 0xfff2dc).put(word("20", 0xa02030), 96, 62);
    return g.line();
  }),
};
const HIZLI: Arac = {
  w: 312, h: 88, kapi: 96, odak: 134, taban: 63, teker: [], r: 0, fener: [306, 62], kanat: [80, 16, 34, 60], tutamak: true,
  cam: [[18, 20, 58, 32], [118, 20, 44, 32], [166, 20, 44, 32], [254, 20, 40, 32]],
  ic: ["#eef2fa", "#3a6a8a"],
  yolcu: [{ cam: 0, poz: "oturan", dx: -14, kim: 0 }, { cam: 0, poz: "ayakta", dx: 12, kim: 1, ters: true }, { cam: 1, poz: "ayakta", dx: 6, kim: "ben" }, { cam: 1, poz: "oturan", dx: -13, kim: 2 }, { cam: 2, poz: "ayakta", kim: 3 }, { cam: 3, poz: "oturan", dx: 4, kim: 4 }],
  govde: (q) => pic(`yol:hizli:${q.renk}`, () => {
    const g = new Pix(312, 88), a = hex(q.renk ?? "#1fa39a");
    g.r(2, 10, 308, 70, 0xf0f2fa); kose(g, 2, 10, 308, 70, 13);
    g.r(14, 6, 284, 5, 0xb8c0d8).r(3, 56, 306, 13, a).r(3, 56, 306, 2, lt(a, 1.6)).r(5, 74, 302, 6, 0x3a3450).r(3, 17, 306, 38, 0x2a2844);
    for (const c of HIZLI.cam) g.r(c[0], c[1], c[2], c[3], 0x24304e);
    kanat(g, 80, 16, 34, 60, 0xdfe4f2); kanat(g, 214, 16, 34, 60, 0xdfe4f2);
    g.r(300, 60, 8, 5, 0xfff6c0).r(4, 60, 5, 5, 0xe0303a).r(296, 22, 12, 26, 0x5fa8d8).r(298, 24, 4, 18, 0xbfeaff);
    for (const x of [162, 211]) g.r(x, 14, 2, 64, 0x6a6488);
    return g.line();
  }),
};
// Warsaw. Both fleets have black glazed doors, with a button just inside the leading edge.
const SARI = 0xffcd26, KIRMIZI = 0xd32439, LASTIK = 0x211d35;
function camKapi(g: Pix, x: number, w: number, h: number): void {
  kanat(g, x, 16, w, h, LASTIK);
  for (const a of [x + 2, x + w / 2 + 2]) {
    g.r(a, 18, w / 2 - 4, h - 8, 0x304768).r(a, 18, w / 2 - 4, 3, 0x506a86);
    g.l(a + 1, 37, a + w / 2 - 6, 24, 0x678cab).r(a + 2, 42, 1, h - 33, 0xe9a841);
  }
  g.r(x, 14 + h, w, 2, 0x908e9a).r(x + w - 6, 44, 5, 5, OUT).r(x + w - 5, 45, 3, 3, 0x84ea79);
}
// Uneven snow on the roof pods and narrow ledges below the windows.
function birikinti(g: Pix, x: number, y: number, w: number): void {
  g.r(x, y, w, 2, 0xd6eafa).r(x + 1, y, w - 2, 1, 0xffffff);
  for (let i = 2; i < w - 6; i += 11) g.r(x + i, y - 1, 2 + (x + i) % 5, 1, 0xf7fcff).p(x + i + 1, y + 2, 0xb2c8e6);
}
const VARSOVA_OTOBUS: Arac = {
  ...OTOBUS, ic: ["#fff0d8", "#b43644"],
  govde: (q) => pic(`yol:waw:bus:${q.nereye}:${+q.kar}`, () => {
    const g = new Pix(276, 86);
    g.r(3, 7, 270, 65, SARI); kose(g, 3, 7, 270, 65, 6);
    g.r(8, 6, 258, 2, 0xffec8b).r(36, 2, 60, 5, 0x9faabe).r(38, 2, 56, 2, 0xd8dfeb);
    for (let x = 41; x < 90; x += 4) g.r(x, 4, 2, 2, 0x4d5771);
    g.r(4, 14, 268, 34, LASTIK).r(254, 43, 19, 8, LASTIK).r(4, 48, 221, 2, 0xffe780);
    g.r(3, 60, 270, 10, KIRMIZI).r(4, 60, 268, 1, 0xff4b42).r(4, 67, 267, 3, 0x951d39).r(8, 70, 260, 2, OUT);
    for (const [x, y, w, h] of OTOBUS.cam) {
      g.r(x, y, w, h, 0x24304e);
      if (q.kar && x < 250) birikinti(g, x + 1, y + h + 1, w - 5);
    }
    for (const x of [100, 138, 179, 224]) g.r(x, 50, 1, 17, 0xa85d35);
    for (const x of OTOBUS.teker) g.e(x, 72, 17, 16, 0x71223a).e(x, 72, 15, 14, OUT);
    for (const x of [12, 63, 104, 184, 258]) g.r(x, 62, 5, 3, LASTIK).r(x + 1, 63, 3, 1, 0xffc450);
    for (let i = 0; i < 4; i++) g.r(11, 51 + 2 * i, 14, 1, 0x914537);
    camKapi(g, 68, 28, 52); camKapi(g, 226, 26, 52);
    g.r(3, 51, 4, 13, LASTIK).r(3, 53, 3, 6, 0xf32744).r(3, 60, 3, 2, 0xffaa20);
    g.r(263, 55, 10, 8, LASTIK).r(265, 56, 8, 5, 0xfff6c0).r(262, 10, 13, 2, OUT).r(271, 12, 4, 11, OUT).r(273, 13, 2, 8, 0x7388aa);
    const ad = q.nereye.toLocaleUpperCase("pl"), n = wordWidth(ad) + 8;
    g.r(104, 4, n, 12, OUT).put(word(ad, 0xffb23f), 108, 5);
    if (q.kar) { birikinti(g, 11, 5, 24); birikinti(g, 38, 1, 56); birikinti(g, 104, 3, n); birikinti(g, 214, 5, 42); }
    return g.line();
  }),
};
const VARSOVA_TRAM: Arac = {
  ...HIZLI, ic: ["#ffedc8", "#ba3648"],
  cam: [[18, 20, 58, 32], [118, 20, 40, 32], [171, 20, 39, 32], [254, 20, 36, 32]],
  govde: (q) => pic(`yol:waw:tram:${+q.kar}`, () => {
    const g = new Pix(312, 88);
    // A continuous crimson brow, split by the bellows and the recessed pantograph base.
    g.r(3, 9, 306, 70, SARI); kose(g, 3, 9, 306, 70, 14);
    g.r(19, 5, 270, 11, KIRMIZI).r(12, 9, 284, 7, KIRMIZI).r(21, 5, 266, 1, 0xff6461);
    g.r(46, 2, 66, 3, 0x989bab).r(139, 4, 20, 3, LASTIK).r(209, 2, 48, 3, 0x989bab);
    g.r(7, 16, 287, 40, LASTIK).r(10, 56, 283, 2, 0xffed90).r(9, 70, 289, 5, 0xe39821);
    for (const x of [30, 125, 250]) {
      for (const a of [x + 7, x + 26]) g.e(a, 81, 6, 5, OUT).e(a, 81, 3, 2, 0x78768c);
      g.r(x, 75, 33, 6, LASTIK).r(x + 2, 75, 29, 2, 0x554e6a);
      for (let i = 0; i < 6; i++) g.r(x + i * 4, 64, 2, 4, 0xab5b31);
    }
    for (const [x, y, w, h] of VARSOVA_TRAM.cam) {
      g.r(x, y, w, h, 0x24304e);
      if (q.kar) birikinti(g, x + 2, y + h + 2, w - 7);
    }
    camKapi(g, 80, 34, 60); camKapi(g, 214, 34, 60);
    g.r(159, 6, 11, 73, OUT);
    for (const x of [160, 163, 166]) g.r(x, 7, 2, 70, 0x49405d).r(x, 8, 1, 68, 0x89869e);
    // Long swept-back windscreen at the cab, above the paired low headlamps.
    for (let i = 0; i < 40; i++) {
      const k = Math.min(309, 293 + Math.floor(i * 0.55));
      g.r(k, 16 + i, 18, 1, -1).r(291, 16 + i, k - 291, 1, LASTIK);
      if (i > 7 && i < 38) g.r(293, 16 + i, k - 296, 1, 0x416587);
    }
    g.l(294, 30, 303, 48, 0xabdaec).r(298, 59, 11, 7, LASTIK).r(299, 60, 3, 4, 0xffd377).r(304, 60, 5, 4, 0xfff7d8);
    g.r(3, 59, 6, 6, LASTIK).r(3, 60, 4, 4, 0xfb3852).r(282, 74, 21, 3, LASTIK);
    if (q.kar) for (const [x, y, w] of [[20, 4, 26], [46, 1, 65], [111, 4, 26], [170, 4, 39], [209, 1, 47], [256, 4, 34]]) birikinti(g, x, y, w);
    return g.line();
  }),
};
// The suburban train: longer than anything else on rails above the ground, with two pairs of doors, in the colour of its line.
const BANLIYO: Arac = {
  w: 396, h: 96, kapi: 118, odak: 150, taban: 68, teker: [], r: 0, fener: [389, 66], kanat: [100, 18, 36, 64], tutamak: true,
  cam: [[14, 24, 38, 30], [56, 24, 38, 30], [142, 24, 44, 30], [204, 24, 44, 30], [294, 24, 40, 30]],
  ic: ["#f2f6ff", "#2f5a9a"],
  yolcu: [{ cam: 0, poz: "oturan", dx: -8, kim: 0 }, { cam: 0, poz: "oturan", dx: 11, kim: 1, ters: true }, { cam: 1, poz: "ayakta", dx: 4, kim: 2 }, { cam: 2, poz: "ayakta", dx: 6, kim: "ben" }, { cam: 2, poz: "oturan", dx: -13, kim: 3 }, { cam: 3, poz: "oturan", dx: 6, kim: 4, ters: true }, { cam: 4, poz: "ayakta", kim: 5 }],
  govde: (q) => pic(`yol:banliyo:${q.renk}`, () => {
    const g = new Pix(396, 96), a = hex(q.renk ?? "#1f6fb0");
    g.r(2, 12, 390, 74, 0xf4f6fc); kose(g, 2, 12, 390, 74, 4);
    // the slanted face of it, and the board over its window
    for (let i = 0; i < 16; i++) g.r(392 - i, 12, 4, 16 - i, -1);
    g.r(8, 7, 372, 6, 0xaab4cc).r(8, 7, 372, 1, 0xe8ecf8).r(120, 2, 70, 6, 0x8a94b0).r(230, 2, 70, 6, 0x8a94b0).r(3, 20, 372, 38, 0x2a2f4a);
    g.r(3, 62, 389, 11, a).r(3, 62, 389, 2, lt(a, 1.6)).r(3, 73, 389, 2, dk(a, 1.2)).r(6, 80, 384, 6, 0x3a3f58).r(3, 14, 372, 3, a);
    for (const k of BANLIYO.cam) g.r(k[0], k[1], k[2], k[3], 0x24304e);
    kanat(g, 100, 18, 36, 64, 0xe0e6f4); kanat(g, 252, 18, 36, 64, 0xe0e6f4);
    g.r(194, 10, 5, 76, 0x5a6080).r(196, 10, 1, 76, 0x8a90ac);
    for (const x of [101, 253]) {
      g.r(x, 17, 34, 3, a).r(x, 74, 34, 4, 0xffc351);
      for (const k of [5, 22]) g.l(x + k, 38, x + k + 7, 26, 0x98cef4).l(x + k, 40, x + k + 7, 28, 0x98cef4);
    }
    for (let x = 124; x < 186; x += 5) g.r(x, 3, 2, 4, 0x636784);
    g.r(144, 13, 33, 5, 0x30324a).r(147, 14, 25, 2, 0xffad48);
    for (const x of [22, 58, 150, 214, 300, 336]) g.r(x - 13, 80, 26, 8, OUT).r(x - 11, 83, 22, 2, 0x57576c);
    g.r(344, 26, 34, 28, 0x3f7aa8).r(346, 28, 12, 24, 0xbfeaff).r(362, 28, 4, 24, 0x8ad0f0).r(384, 63, 7, 6, 0xfff6c0).r(3, 64, 4, 6, 0xe0303a);
    for (const x of [22, 58, 150, 214, 300, 336]) g.e(x, 88, 7, 6, 0x1a1430).e(x, 88, 3, 2.6, 0x6a6f8c);
    return g.line();
  }),
};
const DOLMUS: Arac = {
  w: 168, h: 78, kapi: 104, odak: 84, taban: 53, teker: [36, 136], r: 10, fener: [164, 48], tabela: [76, 1], kanat: [90, 15, 28, 45],
  cam: [[8, 17, 22, 21], [33, 17, 24, 21], [60, 17, 24, 21], [122, 17, 26, 23]],
  ic: ["#f0dcb8", "#a03a5a"],
  yolcu: [{ cam: 0, poz: "oturan", kim: 0 }, { cam: 1, poz: "oturan", kim: 1 }, { cam: 2, poz: "oturan", kim: "ben" }, { cam: 3, poz: "oturan", kim: 2 }],
  govde: (q) => pic(`yol:dolmus:${q.renk}:${q.nereye}`, () => {
    const g = new Pix(168, 78), a = hex(q.renk ?? "#ffc21f");
    g.r(2, 12, 150, 50, a).r(150, 26, 14, 36, a).r(146, 14, 8, 14, a).r(154, 20, 4, 8, a); kose(g, 2, 12, 162, 50, 4);
    g.r(6, 9, 142, 4, lt(a, 1.4)).r(2, 42, 162, 3, 0x1a1624).r(2, 56, 162, 6, dk(a, 1.4)).r(2, 62, 162, 2, OUT);
    for (const c of DOLMUS.cam) delik(g, c, 0x1f1830);
    g.r(146, 17, 5, 23, a).r(151, 24, 8, 3, 0x9fe4f8);
    kanat(g, 90, 15, 28, 45, dk(a, 0.6));
    for (const x of DOLMUS.teker) g.e(x, 62, 13, 12, OUT);
    g.r(158, 45, 6, 6, 0xfff6c0).r(2, 45, 3, 6, 0xe0303a);
    const ad = q.nereye.toLocaleUpperCase("tr"), n = wordWidth(ad) + 8, x = Math.round(76 - n / 2);
    g.r(x - 1, 0, n + 2, 12, OUT).r(x, 1, n, 10, 0x1f3f8a).put(word(ad, 0xffffff), x + 4, 1);
    return g.line();
  }),
};
const OTOGAR: Arac = {
  w: 304, h: 100, kapi: 270, odak: 214, taban: 55, teker: [58, 80, 226], r: 11, fener: [300, 72], kanat: [256, 17, 22, 66],
  cam: [[14, 18, 34, 24], [52, 18, 34, 24], [90, 18, 34, 24], [128, 18, 34, 24], [166, 18, 34, 24], [204, 18, 38, 24], [282, 20, 16, 34]],
  ic: ["#6a5a8a", "#3a2a5a"],
  yolcu: [{ cam: 0, poz: "oturan", kim: 0 }, { cam: 1, poz: "oturan", kim: 1 }, { cam: 3, poz: "oturan", kim: 2 }, { cam: 4, poz: "oturan", kim: 3 }, { cam: 5, poz: "oturan", kim: "ben" }, { cam: 6, poz: "oturan", kim: 4 }],
  govde: () => pic("yol:otogar", () => {
    const g = new Pix(304, 100);
    g.r(2, 8, 300, 78, 0xf6f2fa); kose(g, 2, 8, 300, 78, 7);
    g.r(12, 4, 276, 5, 0xd0c8e0).r(3, 14, 298, 31, 0x241a38);
    // a wind that has been painted on: three colours running backwards
    for (let i = 0; i < 3; i++) { const e = [0x8a3ac0, 0xff4fa3, 0xffa030][i]; for (let x = 0; x < 200 - i * 26; x++) g.r(4 + x, 49 + i * 7 + Math.round((x / 200) ** 2 * 18), 1, 6, e); }
    g.put(word("RÜZGÂR TURİZM", 0x5a2a9a), 168, 52);
    for (const c of OTOGAR.cam) g.r(c[0], c[1], c[2], c[3], 0x24304e);
    kanat(g, 256, 17, 22, 66, 0xdfd8ee);
    g.r(100, 70, 50, 12, 0xe4dcf0).r(100, 70, 50, 1, 0x9a8ab8).r(154, 70, 50, 12, 0xe4dcf0).r(154, 70, 50, 1, 0x9a8ab8).r(2, 84, 300, 3, OUT);
    for (const x of OTOGAR.teker) g.e(x, 85, 15, 14, OUT);
    g.r(296, 68, 6, 7, 0xfff6c0).r(2, 62, 4, 9, 0xe0303a).r(300, 20, 2, 32, 0x9fe4f8);
    return g.line();
  }),
};
const KAMYON: Arac = {
  w: 196, h: 92, kapi: 168, odak: 104, taban: 60, teker: [40, 158], r: 12, fener: [192, 60],
  cam: [[156, 24, 24, 21]], ic: ["#d8c8b0", "#6a3a4a"], yolcu: [{ cam: 0, poz: "oturan", dx: -2, kim: "ben" }],
  govde: () => pic("yol:kamyon", () => {
    const g = new Pix(196, 92), a = 0x2f8fd0;
    // the bed with its boards, and a whole life on it
    g.r(4, 50, 138, 22, 0xc08a4a).r(4, 50, 138, 2, 0xe8b87a); for (const y of [57, 64]) g.r(4, y, 138, 1, 0x7a4a2a); for (let x = 4; x < 142; x += 23) g.r(x, 48, 3, 24, 0x7a4a2a);
    g.r(12, 26, 44, 24, 0xb84a5a).r(12, 26, 44, 5, 0xe0808a).r(8, 34, 8, 16, 0xa03a4a).r(52, 34, 8, 16, 0xa03a4a).r(17, 36, 34, 2, 0x8a2f3f);
    g.r(66, 10, 22, 40, 0xf0f4fa).r(66, 10, 22, 2, 0xffffff).r(66, 24, 22, 1, 0x9aa6bc).r(69, 15, 2, 6, 0x6a7690).r(69, 28, 2, 8, 0x6a7690).r(84, 12, 4, 38, 0xc8d0de);
    g.r(94, 32, 24, 18, 0xc89a5a).r(94, 32, 24, 1, 0xe8c080).r(104, 32, 3, 18, 0xe8d0a0).r(98, 18, 18, 14, 0xb8864a).r(105, 18, 3, 14, 0xe8d0a0);
    g.r(126, 38, 10, 12, 0xc2603a).e(131, 30, 8, 9, 0x2f8a4a).e(127, 24, 5, 6, 0x4fb05a).e(136, 26, 4, 6, 0x6ad06a);
    g.l(6, 48, 66, 14, 0xf4ecdf).l(66, 14, 98, 17, 0xf4ecdf).l(98, 17, 140, 48, 0xf4ecdf);
    g.r(146, 18, 38, 54, a).r(182, 42, 10, 30, a).r(148, 16, 34, 3, lt(a, 1.6)).r(146, 66, 46, 6, dk(a, 1.4)).r(4, 72, 188, 3, OUT);
    delik(g, KAMYON.cam[0], 0x1f1830);
    g.r(151, 50, 26, 18, dk(a, 0.5)).r(170, 56, 5, 2, 0xe8ecff).r(186, 56, 6, 7, 0xfff6c0).r(4, 60, 3, 6, 0xe0303a);
    for (const x of KAMYON.teker) g.e(x, 72, 15, 14, OUT);
    return g.line();
  }),
};
const ARACLAR = { otobus: OTOBUS, dolmus: DOLMUS, otogar: OTOGAR, tasima: KAMYON } as const;

const otur = (c: Ctx, a: Arac, x: number, y: number, k: [number, number, number, number], dx: number): void => {
  const sx = x + k[0] + k[2] / 2 + dx, sy = y + a.taban - 21;
  c.fillStyle = "#130b1b"; c.fillRect(Math.round(sx - 12), sy, 6, 30);
  c.fillStyle = a.ic[1]; c.fillRect(Math.round(sx - 11), sy + 1, 4, 30);
  c.fillStyle = "#ffffff40"; c.fillRect(Math.round(sx - 11), sy + 1, 1, 20);
};
/** The inside of a vehicle, as much of it as its windows let one see. `binmis`: whether one is in it already. */
export function icini(c: Ctx, q: Sahne, a: Arac, x: number, y: number, binmis: boolean): void {
  const gece = isik(q).dark, sal = sallan(q);
  a.cam.forEach((k, i) => camdan(c, x + k[0], y + k[1], k[2], k[3], () => {
    c.fillStyle = a.ic[0];
    c.fillRect(x + k[0], y + k[1], k[2], k[3]);
    c.fillStyle = "#00000022";
    c.fillRect(x + k[0], y + k[1] + k[3] - 7, k[2], 7);
    if (gece < 0.4) { c.fillStyle = "#3a5a9022"; c.fillRect(x + k[0], y + k[1], k[2], k[3]); }
    c.fillStyle = "#fffbe6"; c.fillRect(x + k[0], y + k[1], k[2], 2);
    if (a.tutamak) for (let h = 0; h < 2; h++) { const sx = x + k[0] + 8 + h * 18 + Math.round(Math.sin(q.s * 6 + i + h) * q.hiz * 1.5); c.fillStyle = "#c8b8a0"; c.fillRect(sx + 1, y + k[1] + 2, 1, 4); c.fillStyle = "#e0506a"; c.fillRect(sx - 1, y + k[1] + 6, 5, 4); c.fillStyle = a.ic[0]; c.fillRect(sx, y + k[1] + 7, 3, 2); }
    for (const p of a.yolcu) {
      if (p.cam !== i || (p.kim === "ben" && !binmis)) continue;
      const L = p.kim === "ben" ? q.ben : q.halk[p.kim % Math.max(1, q.halk.length)];
      if (!L) continue;
      const px = x + k[0] + k[2] / 2 + (p.dx ?? 0);
      if (p.poz === "oturan") otur(c, a, x, y, k, p.dx ?? 0);
      kisi(c, L, px + (p.poz === "ayakta" ? sal * 0.5 : 0), y + a.taban - (p.poz === "oturan" ? 4 : 0) + sal * (p.kim === "ben" ? 1 : i % 2), { pose: p.poz === "oturan" ? "sit" : "idle", flip: p.ters, winter: q.kis, blink: Math.sin(q.s * 1.3 + i * 2) > 0.97 });
    }
    if (gece > 0.2) { c.fillStyle = "#ffd89014"; c.fillRect(x + k[0], y + k[1], k[2], k[3]); }
  }));
  for (const k of a.cam) parlama(c, x + k[0], y + k[1], k[2], k[3], q);
}
/** How far the door is open: while one gets in, and again at the end. */
export const acik = (t: number): number => Math.min(ara(t, 0.115, 0.135), 1 - ara(t, 0.18, 0.2)) + ara(t, 0.9, 0.93);
export function kapisi(c: Ctx, q: Sahne, a: { kanat?: [number, number, number, number]; ic: [string, string] }, x: number, y: number): void {
  const k = acik(q.t);
  if (!a.kanat || k <= 0) return;
  const [kx, ky, w, h] = a.kanat, n = Math.round((w / 2) * 0.86 * k), m = x + kx + w / 2;
  c.fillStyle = a.ic[0]; c.fillRect(m - n, y + ky, n * 2, h);
  c.fillStyle = "#00000030"; c.fillRect(m - n, y + ky + h - 12, n * 2, 12); c.fillRect(m - n, y + ky + h - 6, n * 2, 6);
  c.fillStyle = "#ffc93f"; if (n > 5) c.fillRect(m - 1, y + ky + 4, 2, h - 14);
  c.fillStyle = "#130b1b"; c.fillRect(m - n - 1, y + ky, 1, h); c.fillRect(m + n, y + ky, 1, h);
  if (isik(q).dark > 0.2) isilti(c, m, y + ky + h - 4, 24, "#ffd890", 0.8 * k);
}
/** Where one stands and waits, walks up to the door, and is gone. */
function binis(c: Ctx, q: Sahne, kx: number, bekle: number, esik: number): void {
  const k = ara(q.t, 0.12, 0.18);
  if (k >= 1) return;
  const yurur = k > 0;
  kisi(c, q.ben, kx + 16 * (1 - k), bekle + (esik - bekle) * k, { q, dir: 1, pose: yurur ? "walk" : "idle", step: Math.floor(q.s * 8) % 4, winter: q.kis });
}
const DEVRE = 0.115;
/** Where the vehicle stands on the screen: it comes in from the left, and is met half way. */
export const gelis = (q: Sahne, a: { w: number; odak: number }): number => {
  const x = q.W >= a.w + 20 ? Math.round((q.W - a.w) / 2) : Math.round(q.W / 2 - a.odak), k = 1 - ara(q.t, 0, DEVRE);
  return Math.round(x - (a.w + x + 30) * k * k);
};
/** A stop: its pole and its name; `kala` is how far ahead of the door it is. */
function durak(c: Ctx, q: Sahne, x: number, yer: number, ad: string, renk: string, harf: string): void {
  if (x < -90 || x > q.W + 90) return;
  const cv = pic(`yol:durak:${renk}:${harf}`, () => new Pix(20, 66).r(9, 14, 3, 50, 0x3a3550).r(9, 14, 1, 50, 0x7a7498).r(6, 60, 9, 5, 0x2a2540).e(10, 9, 9, 9, hex(renk)).e(10, 9, 7.4, 7.4, 0xffffff).e(10, 9, 6.4, 6.4, hex(renk)).put(word(harf, 0xffffff), 10 - Math.floor(wordWidth(harf) / 2), 4).line()),
    t = yazi(ad.toLocaleUpperCase(q.il === "varsova" ? "pl" : "tr"), "#ffffff", "#1c2f6a");
  c.drawImage(saatinde(cv, q), Math.round(x) - 10, yer - 60);
  // a long name goes on to the right: whoever waits stands on the left of the pole
  c.drawImage(isik(q).dark > 0.5 ? t : saatinde(t, q), Math.round(x) - Math.min(19, Math.round(t.width / 2)), yer - 34);
}

// Condensation stays with the pane, not the reflections. The centre has been wiped clear by hand.
function buguluCam(c: Ctx, a: Arac, x: number, y: number): void {
  const sis = pic(`yol:waw:bugu:${a.w}`, () => {
    const g = new Pix(a.w, a.h);
    for (const [u, v, w, h] of a.cam) {
      const cx = u + Math.floor(w / 2), cy = v + Math.floor(h / 2);
      g.r(u, v, w, h, 0xb6d7f0).r(u, v + h - 3, w, 3, 0xf2fbff);
      g.e(cx, cy, w * 0.42, h * 0.34, -1).e(cx + 1, cy + 3, w * 0.39, h * 0.29, -1);
      for (let i = 3; i < w; i += 7) {
        const n = (i + u) % 4;
        g.r(u + i, v, 1, n + 1, 0xdff6ff).r(u + i - 2, v + h - n - 4, 1, n + 2, 0xffffff).p(u + i, v + h - 2, 0x6e99ba);
      }
    }
    return g;
  });
  c.globalAlpha = 0.47;
  c.drawImage(sis, x, y);
  c.globalAlpha = 1;
}

/** In the gaps between platforms the suburbs are further from the line than a tram's shopfronts. */
function embankment(c: Ctx, q: Sahne, yer: number): void {
  const rise = Math.max(0, Math.min(q.H < 300 ? 23 : 37, yer - 92));
  const strip = sokakSeridi(q, "gun"), dark = isik(q).dark;
  const width = Math.round(strip.width * 0.7);
  const offset = -Math.round(mod(q.yol * 0.32, width));
  for (let x = offset; x < q.W; x += width) {
    c.drawImage(saatinde(strip, q), x, yer - 76 - rise, width, 75);
    if (dark > 0.1) {
      c.globalAlpha = Math.min(1, dark * 1.6);
      c.drawImage(sokakSeridi(q, "gece"), x, yer - 76 - rise, width, 75);
      c.globalAlpha = 1;
    }
  }
  c.fillStyle = "#443b58";
  c.fillRect(0, yer - rise - 1, q.W, rise + 1);
}

/** The sleepers and a second track on this side. Platforms at either end slide over them. */
function tracks(c: Ctx, q: Sahne, yer: number, door: number): void {
  const ballast = pic(`yol:tracks:${+q.kar}`, () => {
    const g = new Pix(168, 120, q.kar ? 0xb0b9d2 : 0x443f56);
    for (let i = 0; i < 850; i++) {
      const x = (i * 37 + i % 7 * 3) % g.w, y = (i * 53 + Math.floor(i / 9) * 7) % g.h;
      g.r(x, y, i % 4 + 1, 1 + i % 2, q.kar ? i % 3 ? 0xdfe6fa : 0x8a8ab0 : i % 3 ? 0x554f66 : 0x353244);
    }
    for (let x = 0; x < g.w; x += 21) {
      g.r(x, 17, 12, 43, 0x232034).r(x + 1, 17, 10, 41, 0x897479).r(x + 1, 17, 2, 41, 0xb39892);
      for (const y of [23, 47]) g.r(x, y, 12, 9, 0x494057).r(x + 4, y + 1, 3, 7, 0xb9b7bf);
    }
    for (const y of [6, 25, 49]) g.r(0, y, g.w, 6, OUT).r(0, y + 1, g.w, 2, 0xc9d5ee).r(0, y + 3, g.w, 1, 0x65637e);
    return g;
  });
  const left = Math.round(door + 138 - q.yol), right = Math.round(door - 138 + q.son - q.yol);
  if (left >= q.W || right <= 0) return;
  camdan(c, Math.max(0, left), yer - 6, Math.min(q.W, right) - Math.max(0, left), q.H, () => {
    const strip = saatinde(ballast, q);
    for (let y = yer - 6; y < q.H; y += strip.height) serit(c, strip, q, q.yol, y);
  });
}

/** One of the vehicles on the city's streets. */
export function sokakta(c: Ctx, q: Sahne): void {
  const tram = q.tur === "tramvay", varsova = q.il === "varsova", eski = q.eski && !varsova,
    a = tram ? (q.banliyo ? BANLIYO : eski ? TRAMVAY : varsova ? VARSOVA_TRAM : HIZLI)
      : varsova && q.tur === "otobus" ? VARSOVA_OTOBUS : ARACLAR[q.tur as keyof typeof ARACLAR],
    yer = Math.round(q.H * (q.H > q.W ? q.banliyo && q.uc ? 0.81 : 0.72 : 0.8)),
    ust = yer - (tram ? 24 : 34), ufuk = ust - 26, x = gelis(q, a), y = yer - 6 - a.h + sallan(q) + (a.r ? 0 : 2), l = isik(q), xr = gelis({ ...q, t: 1 }, a);
  gokyuzu(c, q, ufuk);
  // Keep the skyline below the line panel and the additional airport caption.
  const minHorizon = q.H < 230 ? 94 : q.uc ? 190 : 158;
  silueti(c, q, q.banliyo ? Math.max(minHorizon, ufuk - 26) : ufuk);
  if (q.banliyo) embankment(c, q, ust);
  else sokakGec(c, q, ust);
  yol(c, q, ust, yer, tram);
  if (tram) {
    // the wire, and what holds it up
    c.fillStyle = "#2a2040";
    const ty = yer - 132;
    c.fillRect(0, ty, q.W, 1);
    for (const [, tx] of sira(q, 210, 0.95, 90)) { c.fillRect(tx, ty - 6, 3, yer - 26 - ty); c.fillRect(tx - 14, ty - 3, 30, 1); }
  }
  geceCok(c, q, 0, ust - 7, q.W, q.H);
  if (q.banliyo) tracks(c, q, yer, xr + a.kapi);
  else sokakIsik(c, q, ust);
  const gx = xr + a.kapi + 44, ad = q.banliyo ? "B" : tram ? "T" : a === VARSOVA_OTOBUS ? "A" : "D", renk = q.banliyo ? (q.renk ?? "#1f6fb0") : tram ? "#c8283a" : "#1f4ab0", ayak = yer + 26;
  if (tram) {
    // the pole that leans on the wire, and the spark where they touch
    const px = x + (eski ? 96 : 150), ty = yer - 132;
    c.fillStyle = "#1a1230";
    if (eski) for (let k = 0; k < y + 4 - ty; k++) c.fillRect(px - Math.round(k * 0.5) + 14, y + 4 - k, 2, 1);
    else for (let k = 0; k < (y + 6 - ty) / 2; k++) { c.fillRect(px + k, y + 6 - k, 2, 1); c.fillRect(px + Math.round((y + 6 - ty) / 2) - k, y + 6 - Math.round((y + 6 - ty) / 2) - k, 2, 1); }
    const kx = eski ? px + 14 - Math.round((y + 4 - ty) * 0.5) : px;
    if (q.hiz > 0.4) { isilti(c, kx, ty, 12, "#a8e8ff", 0.6); c.fillStyle = "#ffffff"; c.fillRect(kx - 2, ty - 1, 5, 3); c.fillRect(kx, ty - 4, 1, 9); }
  }
  c.fillStyle = "#1c103466";
  c.fillRect(x + 6, yer - 7, a.w - 12, 5);
  c.drawImage(saatinde(a.govde(q), q, 0.3), x, y);
  if (a.tabela && l.dark > 0.3) { const ad = q.nereye.toLocaleUpperCase(varsova ? "pl" : "tr"); isilti(c, x + a.tabela[0] + 24, y + a.tabela[1] + 5, 26, "#ff9a30", l.dark * 0.7); c.drawImage(pic(`yol:led:${ad}:${q.tur}`, () => word(ad, hex(q.tur === "otobus" ? "#ffb23f" : "#ffffff"))), x + (q.tur === "otobus" ? a.tabela[0] : Math.round(76 - (wordWidth(ad) + 8) / 2) + 4), y + a.tabela[1]); }
  icini(c, q, a, x, y, q.t > 0.18);
  if (q.kar && (a === VARSOVA_OTOBUS || a === VARSOVA_TRAM)) buguluCam(c, a, x, y);
  kapisi(c, q, a, x, y);
  for (const t of a.teker) teker(c, x + t, yer - 6 - a.r, a.r, q);
  if (q.tur === "dolmus") para(c, q, a, x, y);
  if (l.dark > 0.2 || q.yagmur) {
    const [fx, fy] = a.fener;
    isilti(c, x + fx, y + fy, 24, "#fff0c0", 0.9);
    c.globalCompositeOperation = "lighter";
    c.fillStyle = "#fff0c0";
    for (let k = 0; k < 70; k++) { c.globalAlpha = 0.16 * (1 - k / 70); c.fillRect(x + fx + k, y + fy + Math.round(k * 0.1), 1, 5 + Math.round(k * 0.24)); }
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
  }
  durak(c, q, gx - q.yol, yer + 20, q.nereden, renk, ad);
  durak(c, q, gx - q.yol + q.son, yer + 20, q.nereye, renk, ad);
  for (const [i, o] of [[1, 64], [3, 82]]) { const L = q.halk[i]; if (L) kisi(c, L, gx - q.yol + o - 6, ayak - 2, { q, dir: i === 1 ? 0 : 2, flip: true, winter: q.kis }); }
  for (const [i, o] of [[2, 58], [4, -88]]) { const L = q.halk[i]; if (L) kisi(c, L, gx - q.yol + q.son + o, ayak - 2, { q, dir: 0, winter: q.kis }); }
  if (q.tur !== "tasima") binis(c, q, xr + a.kapi, ayak, y + a.h - 14);
  yagis(c, q, yer + 4);
  soz(c, q, a, x, y);
  onden(c, q);
  hatSeridi(c, q);
}
/** Whoever has something to say while it goes. */
export function soz(c: Ctx, q: Sahne, a: Arac, x: number, y: number): void {
  const n = q.soz?.length ?? 0;
  if (!n) return;
  const k = ara(q.t, 0.34, 0.8), i = Math.min(n - 1, Math.floor(k * n)), ic = k * n - i, p = a.yolcu.filter((v) => (i % 2 ? v.kim === "ben" : v.kim !== "ben"))[i % 2 ? 0 : Math.min(2, a.yolcu.length - 2)] ?? a.yolcu[0], w = a.cam[p.cam];
  if (k <= 0 || k >= 1 || ic < 0.08 || ic > 0.92) return;
  balon(c, x + w[0] + w[2] / 2 + (p.dx ?? 0), y + w[1] + 2, q.soz![i], x + w[0] > q.W * 0.6, q.W);
}
/** The fare goes from hand to hand to the driver, and the change comes back the same way. */
function para(c: Ctx, q: Sahne, a: Arac, x: number, y: number): void {
  const yolu = [2, 3].map((i) => a.cam[i]).map((k) => x + k[0] + k[2] / 2), git = ara(q.t, 0.36, 0.5), don = ara(q.t, 0.54, 0.68), k = git < 1 ? git : 1 - don;
  if (git <= 0 || don >= 1) return;
  const px = yolu[0] + (yolu[1] - yolu[0]) * yumusak(k), py = y + 34 - Math.abs(Math.sin(k * Math.PI * 3)) * 5;
  c.fillStyle = "#130b1b"; c.fillRect(Math.round(px) - 3, Math.round(py) - 3, 7, 7);
  c.fillStyle = "#ffd23f"; c.fillRect(Math.round(px) - 2, Math.round(py) - 2, 5, 5);
  c.fillStyle = "#fff6c0"; c.fillRect(Math.round(px) - 1, Math.round(py) - 2, 1, 4);
}

// ---- from one city to another ------------------------------------------------------------------------------------------
const tepe = (n: number, H: number, ink: Ink, kar: boolean): HTMLCanvasElement => pic(`yol:tepe:${n}:${ink}:${kar ? 1 : 0}`, () => {
  const g = new Pix(400, H), y = (x: number): number => Math.round(H * (0.52 - 0.24 * Math.sin((x / 400) * Math.PI * 2 * (n + 1) + n) - 0.13 * Math.sin((x / 400) * Math.PI * 2 * (n * 2 + 3)))),
    ust = lt(ink, 1.2);
  for (let x = 0; x < 400; x++) {
    const a = y(x);
    g.r(x, a, 1, H - a, ink).r(x, a, 1, kar ? 5 + (x % 3) : 2, kar ? 0xf0f4ff : ust);
    if (n && !((x * 7) % 23)) g.r(x, a + 8 + ((x * 13) % 20), 5, 1, ust);
  }
  return g;
});
export function sehirlerArasi(c: Ctx, q: Sahne): void {
  const a = OTOGAR, yer = Math.round(q.H * (q.H > q.W ? 0.72 : 0.8)), ust = yer - 34, ufuk = ust - 34, x = gelis(q, a), y = yer - 7 - a.h + sallan(q), l = isik(q), [, , alt] = gokRengi(q), xr = gelis({ ...q, t: 1 }, a),
    sehir = q.yol < 260 || q.son - q.yol < 420, ova = q.kis ? 0xd8d4c0 : 0xc8b45a;
  gokyuzu(c, q, ufuk);
  serit(c, saatinde(tepe(0, 110, blend(0x7a86b8, alt, 0.45), q.kis), q), q, q.yol * 0.035, ufuk - 84);
  serit(c, saatinde(tepe(1, 90, blend(0x8a9a78, alt, 0.2), q.kis && q.kar), q), q, q.yol * 0.09, ufuk - 52);
  serit(c, saatinde(tepe(2, 70, q.kis ? 0x9a9a7a : 0x9ab04a, q.kis && q.kar), q), q, q.yol * 0.2, ufuk - 28);
  c.fillStyle = `#${ova.toString(16)}`;
  c.fillRect(0, ufuk + 6, q.W, ust - ufuk);
  c.fillStyle = `#${dk(ova, 0.5).toString(16)}`;
  for (let r = 0; r < 4; r++) for (let vx = -Math.round(mod(q.yol * (0.3 + r * 0.1), 60)); vx < q.W; vx += 60) c.fillRect(vx + r * 9, ufuk + 10 + r * 7, 26 + r * 6, 1);
  for (const [i, tx] of sira(q, 74, 0.42, 20)) if (i % 3) c.drawImage(saatinde(pic(`yol:kavak:${i % 2}:${q.kis ? 1 : 0}`, () => { const g = new Pix(16, 46).r(7, 30, 2, 16, 0x7a4a34); if (q.kis) g.r(7, 6, 1, 26, 0x7a4a34).l(7, 20, 3, 10, 0x7a4a34).l(8, 24, 12, 12, 0x7a4a34); else g.e(8, 20, 5 + (i % 2), 17, 0x2f8040).e(7, 18, 3.4, 14, 0x5ab84a); return g.line(); }), q), tx, ust - 44);
  for (const [, tx] of sira(q, 260, 0.6, 140)) { c.fillStyle = "#4a4060"; c.fillRect(tx, ust - 78, 3, 74); c.fillRect(tx - 11, ust - 74, 25, 2); c.fillRect(tx - 9, ust - 66, 21, 2); }
  yol(c, q, ust, yer);
  c.fillStyle = "#c8ccd8"; c.fillRect(0, ust - 7, q.W, 3); for (let vx = -Math.round(mod(q.yol, 30)); vx < q.W; vx += 30) c.fillRect(vx, ust - 7, 2, 8);
  geceCok(c, q, 0, ufuk + 6, q.W, q.H);
  if (l.dark > 0.3) for (let i = 0; i < 22; i++) { const vx = mod(rnd(q, i, 71) * 400 - q.yol * 0.2, 400); if (vx < q.W) { c.fillStyle = i % 3 ? "#ffd890" : "#ff9a58"; c.fillRect(Math.round(vx), ufuk - 6 + Math.floor(rnd(q, i, 72) * 14), 1 + (i % 2), 1); } }
  // how far it still is: a blue board every so often, the last of them with a zero left out
  const D = 640, n = Math.max(1, Math.round((q.son - 700) / D));
  for (let i = 0; i <= n; i++) {
    const bx = xr + 240 + 520 + i * D - q.yol, kala = Math.round((450 * (1 - (i + 0.6) / (n + 1))) / 5) * 5;
    if (bx < -120 || bx > q.W + 20 || i > n - 0.5) continue;
    const ad = q.nereye.toLocaleUpperCase("tr"), cv = pic(`yol:km:${ad}:${kala}`, () => { const w = Math.max(wordWidth(ad), 40) + 14, g = new Pix(w, 62); g.r(8, 30, 3, 32, 0x8a90a8).r(w - 11, 30, 3, 32, 0x8a90a8).r(0, 0, w, 32, 0xffffff).r(1, 1, w - 2, 30, 0x1f58b8).put(word(ad, 0xffffff), 7, 5).put(word(`${kala}`, 0xffffff), 7, 18); return g.line(); });
    c.drawImage(saatinde(cv, q), Math.round(bx), ust - 66);
  }
  if (sehir) for (const [ox, ad] of [[0, q.nereden], [q.son, q.nereye]] as [number, string][]) {
    const t = yazi(`${ad.toLocaleUpperCase("tr")} OTOGARI`, "#ffe04a", "#5a2a9a"), px = xr + a.kapi + 30 - q.yol + ox;
    if (px > -200 && px < q.W + 200) { c.fillStyle = "#3a3550"; c.fillRect(Math.round(px), yer - 30, 3, 52); c.drawImage(t, Math.round(px) - Math.round(t.width / 2), yer - 44); }
  }
  c.fillStyle = "#1c103466"; c.fillRect(x + 6, yer - 8, a.w - 12, 6);
  c.drawImage(saatinde(a.govde(q), q, 0.3), x, y);
  icini(c, q, a, x, y, q.t > 0.18);
  kapisi(c, q, a, x, y);
  for (const t of a.teker) teker(c, x + t, yer - 7 - a.r, a.r, q);
  // he comes down the aisle with the cologne, and then with the cake
  const mu = ara(q.t, 0.36, 0.76);
  if (mu > 0 && mu < 1) for (const k of a.cam.slice(0, 6)) camdan(c, x + k[0], y + k[1], k[2], k[3], () => {
    const mx = x + 250 - mu * 230;
    kisi(c, MUAVIN, mx, y + a.taban + 1, { flip: true, pose: "walk", step: Math.floor(q.s * 5) % 4 });
    c.fillStyle = "#8ae0a0"; c.fillRect(Math.round(mx) - 9, y + 34, 3, 6); c.fillStyle = "#ffffff"; c.fillRect(Math.round(mx) - 9, y + 32, 3, 2);
  });
  if (l.dark > 0.2) { isilti(c, x + a.fener[0], y + a.fener[1], 28, "#fff0c0", 1); c.globalCompositeOperation = "lighter"; c.fillStyle = "#fff0c0"; for (let k = 0; k < 90; k++) { c.globalAlpha = 0.17 * (1 - k / 90); c.fillRect(x + a.fener[0] + k, y + a.fener[1] + Math.round(k * 0.08), 1, 5 + Math.round(k * 0.22)); } c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; }
  binis(c, q, xr + a.kapi - 4, yer + 26, y + a.taban + 22);
  yagis(c, q, yer + 4);
  soz(c, q, { ...a, yolcu: a.yolcu.slice(3, 5) }, x, y);
  onden(c, q, 1.9, 700);
}
const MUAVIN: Look = { skin: 1, hair: 0, style: 1, top: 13, bottom: 3, build: 0, extra: 0 };

// ---- across the water ---------------------------------------------------------------------------------------------------
const VW = 326;
const vapurGovde = (): HTMLCanvasElement => pic("yol:vapur", () => {
  const g = new Pix(VW, 128), beyaz = 0xf8f4ee, golge = 0xd4cfe0;
  // hull, first deck, the open deck above it, the bridge, the funnel
  for (let j = 0; j < 30; j++) g.r(6 + Math.floor(j * 0.7), 92 + j, 312 - Math.floor(j * 1.1), 1, j < 5 ? beyaz : j < 8 ? 0xe0474f : 0x1c2348);
  g.r(18, 60, 274, 32, beyaz).r(18, 88, 274, 4, golge).r(12, 56, 288, 4, 0xe8a030).r(12, 59, 288, 1, 0xa86a20);
  for (let i = 0; i < 15; i++) if (i !== 7) g.r(28 + i * 17, 67, 11, 14, 0x24406a).r(29 + i * 17, 68, 4, 9, 0x8ad8f4);
  g.r(146, 64, 14, 26, 0x8a5a3a).r(148, 67, 10, 10, 0x24406a);
  g.r(30, 26, 84, 30, beyaz).r(24, 22, 214, 4, 0xe8a030).r(24, 25, 214, 1, 0xa86a20);
  for (let i = 0; i < 5; i++) g.r(35 + i * 15, 32, 10, 14, 0x24406a).r(36 + i * 15, 33, 3, 9, 0x8ad8f4);
  for (let x = 118; x < 240; x += 24) g.r(x, 26, 2, 30, golge);
  g.r(236, 12, 44, 44, beyaz).r(230, 8, 56, 4, 0xe8a030).r(240, 18, 36, 12, 0x24406a).r(242, 19, 6, 9, 0x8ad8f4).r(260, 19, 5, 9, 0x8ad8f4).r(276, 16, 4, 40, golge);
  g.r(76, 0, 28, 22, 0xffc93f).r(76, 0, 28, 5, 0x1c2348).r(76, 10, 28, 4, 0xe0474f).r(98, 0, 6, 22, 0xd89a20);
  g.r(254, 0, 2, 9, 0x5a4a6a);
  for (let x = 114; x < 238; x += 6) g.r(x, 46, 1, 10, 0xffffff);
  g.r(112, 45, 126, 2, 0xffffff);
  for (const x of [52, 176, 250]) g.e(x, 98, 4, 4, 0xff7a3a).e(x, 98, 2, 2, beyaz);
  return g.line();
});
/** The hull breaks the light from each window into a short trail. All motion uses the picture clock. */
function wake(c: Ctx, q: Sahne, x: number, y: number, dark: number): void {
  const blue = q.il === "izmir", amber = dark > 0.22, start = y + 122;
  c.fillStyle = "#100b3266";
  c.fillRect(x + 28, start, 277, 4);
  const light = amber ? ["#ffae6c", "#fff1a7", "#f5835a"] : ["#d3f7ff", "#ecfaff", "#a2dcea"];
  for (let i = 0; i < 15; i++) {
    const cx = x + 33 + i * 17;
    if (i === 7 || cx < -12 || cx > q.W + 12) continue;
    for (let k = 0; k < 10; k++) {
      const drift = Math.round(Math.sin(q.s * 1.7 + k * 2 + i) * (1 + k * 0.4));
      const yy = start + 4 + k * 4 + (i * k) % 3;
      c.globalAlpha = (amber ? 0.8 : 0.48) * (10 - k) / 10;
      c.fillStyle = light[(i + k) % 3];
      c.fillRect(cx + drift - 4, yy, 4 + (i * 3 + k * 5) % 9, k > 4 ? 1 : 2);
    }
  }
  c.globalAlpha = 1;
  const foam = blue ? "#85ebe8" : "#a3d7ff";
  for (let dx = 28; dx < 298; dx += 4) {
    const n = Math.round(Math.sin(dx * 0.31 + q.s * 3) * q.hiz);
    c.fillStyle = dx % 12 ? foam : "#ffffff";
    c.fillRect(x + dx, start + n, 5, 1 + (dx % 3));
    if (q.hiz && dx % 12) c.fillRect(x + dx + n * 3, start + 5 + n, 4, 1);
  }
}

export function denizde(c: Ctx, q: Sahne): void {
  const ufuk = Math.round(q.H * (q.H > q.W ? 0.46 : 0.5)), l = isik(q), [, orta, alt] = gokRengi(q), aksam = l.r - l.b > 24 || l.dark > 0.2,
    gulf = q.il === "izmir", su = blend(gulf ? 0x168b9e : 0x2f66b0, aksam ? orta : alt, aksam ? 0.42 : 0.2),
    x0 = q.W >= VW + 16 ? (q.W - VW) / 2 : q.W / 2 - 176, dip = Math.round(q.H * (q.H > q.W ? 0.76 : 0.84)), k = 1 - ara(q.t, 0, DEVRE), x = Math.round(x0 - (VW + x0 + 20) * k * k), y = dip - 112 + Math.round(Math.sin(q.s * 1.5) * 1.6);
  gokyuzu(c, q, ufuk);
  silueti(c, { ...q, yol: q.yol * 0.7 }, ufuk + 3);
  c.fillStyle = `#${su.toString(16).padStart(6, "0")}`;
  c.fillRect(0, ufuk, q.W, q.H - ufuk);
  // Short, cool ripples on the Bosphorus, longer turquoise runs in the gulf.
  const bright = css(blend(su, gulf ? 0x83ffff : 0xabbfff, 0.46)), deep = css(dk(su, 1.1));
  for (let i = 0; i < 150; i++) {
    const v = rnd(q, i, 81) ** 1.6, yy = ufuk + 1 + v * (q.H - ufuk), en = 3 + v * (gulf ? 25 : 15);
    const xx = mod(rnd(q, i + 115, 43) * (q.W + 60) - q.yol * (0.12 + v * 1.1) - q.s * 4 * v, q.W + 60) - 30;
    const p = Math.sin(q.s * 1.6 + i);
    c.fillStyle = i % 2 ? bright : deep;
    c.fillRect(Math.round(xx), Math.round(yy), Math.round(en * (0.7 + p * 0.3)), v > 0.6 ? 2 : 1);
  }
  if (l.dark > 0.45) geceCok(c, q, 0, ufuk, q.W, q.H - ufuk);
  // the piers one leaves and comes to
  for (const [ox, ad] of [[0, q.nereden], [q.son, q.nereye]] as [number, string][]) {
    const px = Math.round(x0 + 220 - q.yol + ox);
    if (px > -190 && px < q.W + 190) {
      const cv = pic("yol:iskele", () => { const g = new Pix(150, 96); g.r(0, 60, 150, 8, 0xb07a4a).r(0, 60, 150, 2, 0xe0a870); for (let i = 0; i < 9; i++) g.r(4 + i * 17, 68, 5, 28, 0x6a4632); g.r(28, 24, 92, 36, 0xf0dcb8).r(22, 18, 104, 7, 0xb8543a).r(30, 12, 88, 7, 0xd8704a); for (let i = 0; i < 4; i++) g.e(46 + i * 20, 40, 6, 6, 0x24406a).r(40 + i * 20, 40, 13, 20, 0x24406a); return g.line(); });
      c.drawImage(saatinde(cv, q), px - 40, dip - 78);
      const t = yazi(`${ad.toLocaleUpperCase("tr")} İSKELESİ`, "#ffffff", "#1c2f6a");
      c.drawImage(t, px + 34 - Math.round(t.width / 2), dip - 76);
    }
  }
  wake(c, q, x, y, l.dark);
  c.drawImage(saatinde(vapurGovde(), q, 0.3), x, y);
  if (l.dark > 0.2) {
    c.globalAlpha = kelepce(l.dark * 1.5);
    c.fillStyle = "#ffe2a0";
    for (let i = 0; i < 15; i++) if (i !== 7) c.fillRect(x + 28 + i * 17, y + 67, 11, 14);
    for (let i = 0; i < 5; i++) c.fillRect(x + 35 + i * 15, y + 32, 10, 14);
    c.globalAlpha = 1;
    for (let i = 0; i < 8; i++) isilti(c, x + 40 + i * 32, y + 74, 21, "#ffd890", l.dark * 0.52);
    for (let i = 0; i < 15; i++) if (i !== 7) {
      c.fillStyle = "#7b544c";
      c.fillRect(x + 33 + i * 17, y + 67, 1, 14);
      c.fillRect(x + 28 + i * 17, y + 70, 11, 1);
    }
    for (let dx = 131; dx < 236; dx += 24) {
      c.fillStyle = "#ffedab";
      c.fillRect(x + dx - 3, y + 26, 6, 2);
      isilti(c, x + dx, y + 33, 22, "#ffb357", l.dark * 0.7);
    }
  }
  // on the open deck: whoever came along, and one with a simit for the gulls
  if (q.t > 0.15) {
    for (const [i, dx] of [[0, 128], [1, 142], [2, 216]]) { const L = q.halk[i]; if (L) camdan(c, x + 100, y - 10, 140, 57, () => kisi(c, L, x + dx, y + 57, { q, dir: i ? 2 : 0, flip: i === 2, winter: q.kis })); }
    camdan(c, x + 100, y - 10, 140, 56, () => kisi(c, q.ben, x + 176, y + 57, { q, dir: 2, winter: q.kis, pose: Math.sin(q.s * 2.2) > 0.5 ? "talk" : "idle", step: 0 }));
    c.fillStyle = "#ffffff"; c.fillRect(x + 112, y + 45, 126, 2); for (let vx = 114; vx < 238; vx += 6) c.fillRect(x + vx, y + 46, 1, 10);
  }
  // the smoke, the gulls, the water she pushes aside
  for (let i = 0; i < 7; i++) { const f = mod(q.s * 0.45 + i / 7, 1), r = 3 + f * 9; c.globalAlpha = 0.4 * (1 - f); c.fillStyle = l.dark > 0.5 ? "#6a5a8a" : "#e8e4f0"; c.beginPath(); c.fillRect(Math.round(x + 90 - f * (24 + q.hiz * 60) - r), Math.round(y - 4 - f * 26 - r / 2), Math.round(r * 2), Math.round(r)); c.fillRect(Math.round(x + 90 - f * (24 + q.hiz * 60) - r * 0.6), Math.round(y - 4 - f * 26 - r), Math.round(r * 1.2), Math.round(r * 2)); } c.globalAlpha = 1;
  if (!q.yagmur && l.dark < 0.8) for (let i = 0; i < 6; i++) {
    const cv = gull(Math.floor(q.s * 5 + i) % 2 === 0), gx = x + 196 + Math.sin(q.s * (0.7 + i * 0.13) + i * 2) * (26 + i * 9) + i * 7, gy = y - 4 - i * 9 + Math.cos(q.s * (0.9 + i * 0.1) + i) * 9;
    c.drawImage(cv, Math.round(gx), Math.round(gy));
  }
  c.fillStyle = "#eaf6ff";
  for (let i = 0; i < 46; i++) { const f = rnd(q, i, 91), on = i < 16, vx = on ? x + 312 - f * 26 + mod(q.s * 30 * q.hiz + i * 5, 14) : x + 30 - f * 120 * q.hiz, vy = dip + 6 - (on ? (1 - f) * 9 * q.hiz : -Math.sin(i) * 3); if (q.hiz > 0.1 && Math.sin(q.s * 9 + i * 3) > -0.3) c.fillRect(Math.round(vx), Math.round(vy), on ? 4 : 7, 2); }
  yagis(c, q, ufuk + 10);
}

/** On foot by the water: the lamps go by, the shore does not hurry. */
export function yuruyerek(c: Ctx, q: Sahne): void {
  const ust = Math.round(q.H * 0.6), yer = Math.round(q.H * (q.H > q.W ? 0.74 : 0.82)), l = isik(q), [, orta, alt] = gokRengi(q), su = blend(0x2f86c8, alt, 0.2), n = Math.floor(q.s * (q.hiz > 0.1 ? 9 : 0)) % 4;
  gokyuzu(c, q, ust);
  silueti(c, { ...q, yol: q.yol * 0.5 }, ust + 2);
  c.fillStyle = `#${su.toString(16).padStart(6, "0")}`; c.fillRect(0, ust, q.W, q.H - ust);
  for (let i = 0; i < 70; i++) { const v = rnd(q, i, 81), xx = mod(rnd(q, i, 82) * (q.W + 40) - q.yol * (0.1 + v * 0.5), q.W + 40) - 20; c.fillStyle = Math.sin(q.s * 2 + i) > 0 ? `#${blend(su, l.dark > 0.4 ? orta : 0xffffff, 0.34).toString(16).padStart(6, "0")}` : `#${dk(su, 0.8).toString(16).padStart(6, "0")}`; c.fillRect(Math.round(xx), Math.round(ust + 2 + v * (yer - 30 - ust)), 4 + Math.round(v * 12), 1); }
  yol(c, q, yer - 26, yer + 200);
  c.fillStyle = "#e8c090"; c.fillRect(0, yer - 26, q.W, q.H); c.fillStyle = "#c89a70";
  for (let r = 0; yer - 26 + r * 9 < q.H; r++) { c.fillRect(0, yer - 26 + r * 9, q.W, 1); for (let x = -Math.round(mod(q.yol + (r % 2) * 13, 26)); x < q.W; x += 26) c.fillRect(x, yer - 26 + r * 9, 1, 9); }
  c.fillStyle = "#f4f0fa"; c.fillRect(0, yer - 46, q.W, 2); c.fillRect(0, yer - 37, q.W, 1); for (let x = -Math.round(mod(q.yol, 24)); x < q.W; x += 24) c.fillRect(x, yer - 46, 2, 21);
  const dir = pic("yol:direk2", () => new Pix(11, 92).r(4, 10, 3, 82, 0x3a3550).r(4, 10, 1, 82, 0x6a6488).r(2, 84, 7, 8, 0x2a2540).r(2, 0, 7, 10, 0xfff0c0).r(2, 0, 7, 2, 0x2a2540).line());
  for (const [, x] of sira(q, 150, 1, 40)) c.drawImage(saatinde(dir, q), x - 5, yer - 106);
  geceCok(c, q, 0, yer - 26, q.W, q.H);
  if (l.dark > 0.2) for (const [, x] of sira(q, 150, 1, 40)) { isilti(c, x, yer - 100, 34, "#ffd890", l.dark); isilti(c, x, yer - 6, 38, "#ffb870", l.dark * 0.6); }
  const gx = q.W / 2 + 60;
  durak(c, q, gx - q.yol, yer + 6, q.nereden, "#2f8a4a", "·"); durak(c, q, gx - q.yol + q.son, yer + 6, q.nereye, "#2f8a4a", "·");
  c.fillStyle = "#1c103455"; c.fillRect(Math.round(q.W / 2) - 9, yer + 10, 18, 2);
  kisi(c, q.ben, q.W / 2, yer + 12, { q, pose: n || q.hiz > 0.1 ? "walk" : "idle", step: n, winter: q.kis });
  yagis(c, q, yer);
  onden(c, q, 1.9, 760);
}
