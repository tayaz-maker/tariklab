// What the player can buy for the flat, drawn the way the rest of a room is: from above and a little in front, lit from
// the top left. `a` is what it is doing: 1 when it is on, or how many boxes are stacked.
import { CLEAR, OUT, Pix, blend, dk, hex, lt, type Ink } from "./pix.ts";
import { block, c, planks } from "./kit.ts";

type Made = { g: Pix; ox: number; oy: number; sh?: [number, number, number, number]; lit?: Pix };
/** Standing on its cell: the foot of the picture on the foot of the cell. */
const stand = (g: Pix, lit?: Pix, ox = -1): Made => ({ g: g.line(OUT), ox, oy: 15 - g.h, ...(lit ? { lit: lit.line(OUT) } : {}) });
const legs = (g: Pix, x: number, y: number, w: number, ink: Ink): void => void g.r(x, y, 2, 3, ink).r(x + w - 2, y, 2, 3, ink);

/** What stands on the easel, and the colours it is painted with: told by the renderer before it is drawn. */
export const TUVALDE: { d: string; renk: string[] } = { d: "", renk: [] };
export const FURNITURE: Record<string, (a: number) => Made> = {
  tv: (a) => {
    const draw = (on: boolean): Pix => {
      const g = new Pix(22, 34);
      block(g, 1, 17, 20, 5, 8, c.woodD);
      g.r(3, 24, 7, 4, dk(c.woodD)).r(12, 24, 7, 4, dk(c.woodD)).p(9, 25, c.gold).p(12, 25, c.gold);
      legs(g, 3, 30, 16, dk(c.woodD));
      g.r(1, 2, 20, 14, c.dark).r(1, 2, 20, 1, lt(c.dark, 1.6)).r(8, 16, 6, 2, c.iron).r(6, 18, 10, 1, c.iron);
      if (!on) g.r(3, 4, 16, 10, hex("#1f2a48")).l(5, 12, 11, 4, hex("#34466e")).l(6, 12, 12, 4, hex("#34466e"));
      else {
        // a serial: two people looking at one another
        g.r(3, 4, 16, 10, hex("#7fd4ff")).r(3, 10, 16, 4, hex("#3f74d8")).r(3, 4, 16, 1, hex("#d8f6ff"));
        g.e(7.5, 8, 2, 2.2, hex("#f2c09a")).r(5, 10, 5, 4, c.red).r(6, 5, 4, 2, hex("#4a2f24")).e(14.5, 8, 2, 2.2, hex("#e8a878")).r(12, 10, 5, 4, c.cream).r(12, 5, 5, 2, c.dark);
      }
      return g;
    };
    return stand(draw(a === 1));
  },
  berjer: () => {
    const g = new Pix(22, 30),
      k = hex("#2f9f96");
    g.r(3, 1, 16, 2, lt(k, 1.4)).r(2, 2, 18, 12, k).r(2, 2, 18, 1, lt(k, 2)).r(18, 4, 2, 10, dk(k));
    for (const x of [6, 10, 14]) for (const y of [5, 9]) g.p(x, y, dk(k, 1.4));
    g.r(5, 12, 12, 8, lt(k, 1.7)).r(5, 12, 12, 1, lt(k, 2.6)).r(5, 19, 12, 1, k);
    g.r(1, 10, 5, 13, lt(k, 0.9)).r(1, 10, 5, 1, lt(k, 2)).r(16, 10, 5, 13, dk(k, 0.6)).r(16, 10, 5, 1, lt(k, 1.2));
    g.r(1, 20, 20, 6, k).r(1, 20, 20, 1, dk(k)).r(1, 25, 20, 1, dk(k, 1.6)).r(19, 20, 2, 6, dk(k));
    g.r(7, 7, 7, 6, c.gold).r(7, 7, 7, 1, lt(c.gold, 1.6)).r(7, 12, 7, 1, dk(c.gold));
    legs(g, 3, 26, 16, c.woodD);
    return stand(g);
  },
  hali: () => {
    const g = new Pix(40, 30),
      red = hex("#c8323e"),
      deep = hex("#8a1f3a"),
      cream = hex("#f6e2b8"),
      blue = hex("#27488f");
    g.r(1, 1, 38, 28, red).r(3, 3, 34, 24, deep).r(5, 5, 30, 20, red);
    for (let x = 4; x < 36; x += 4) g.r(x, 3, 2, 1, cream).r(x + 1, 4, 2, 1, cream).r(x, 26, 2, 1, cream).r(x + 1, 25, 2, 1, cream);
    for (let y = 6; y < 24; y += 4) g.r(3, y, 1, 2, cream).r(36, y, 1, 2, cream);
    for (const [cx, k1, k2] of [[12, blue, c.gold], [20, cream, blue], [28, blue, c.gold]] as [number, Ink, Ink][])
      for (let j = -6; j <= 6; j++) {
        const h = 6 - Math.abs(j);
        g.r(cx - h, 15 + j, h * 2 + 1, 1, Math.abs(j) < 3 ? k1 : dk(k1, 0.5));
        if (Math.abs(j) <= 2) g.r(cx - (2 - Math.abs(j)), 15 + j, (2 - Math.abs(j)) * 2 + 1, 1, k2);
      }
    for (const [x, y] of [[7, 7], [32, 7], [7, 22], [32, 22]]) g.r(x, y, 2, 2, c.gold);
    // the fringe
    for (let y = 2; y < 29; y += 2) g.p(0, y, cream).p(39, y, cream);
    return { g: g.over(0, 0, 40, 30, (k, x, y) => ((x + y) % 7 === 0 ? dk(k, 0.25) : k)), ox: 0, oy: 0 };
  },
  lamba: () => {
    const draw = (on: boolean): Pix => {
      const g = new Pix(18, 44),
        k = on ? hex("#fff0b0") : hex("#f0c890");
      g.e(9, 40, 6, 3, c.iron).e(9, 39, 5, 2.2, lt(c.iron)).r(8, 15, 2, 24, c.gold).r(8, 15, 1, 24, lt(c.gold, 1.6));
      for (let j = 0; j < 13; j++) g.r(5 - Math.floor(j / 3.2), 2 + j, 8 + Math.floor(j / 3.2) * 2, 1, k);
      g.r(5, 2, 8, 1, lt(k, 2)).r(1, 14, 16, 1, on ? c.gold : dk(k, 0.7)).over(11, 2, 6, 13, (q) => dk(q, on ? 0.2 : 0.5));
      if (on) g.over(4, 5, 7, 8, () => hex("#fffbe4"));
      return g;
    };
    return stand(draw(false), draw(true), 1);
  },
  bitki: () => {
    const g = new Pix(24, 38),
      k = hex("#2f9f55"),
      l = hex("#63c96a");
    g.r(7, 25, 10, 9, c.clay).r(6, 24, 12, 3, lt(c.clay, 0.8)).r(6, 24, 12, 1, lt(c.clay, 2)).r(15, 26, 2, 8, dk(c.clay)).r(8, 34, 8, 1, dk(c.clay, 1.6));
    g.r(11, 16, 2, 9, dk(k, 1.4)).l(12, 20, 6, 14, dk(k)).l(12, 18, 18, 12, dk(k));
    const leaf = (x: number, y: number, r: number, q: Ink): void => {
      const e = Math.floor(r) - 1;
      g.e(x, y, r, r * 0.8, q).l(x - e, y + 1, x + e, y - 1, lt(q, 1.4));
      for (const s of [-1, 1]) g.p(Math.round(x + s * (r - 1)), Math.round(y + 2), CLEAR).p(Math.round(x + s * (r - 2)), Math.round(y - 3), CLEAR);
    };
    leaf(6, 13, 5.5, k);
    leaf(18, 11, 5.5, dk(k, 0.5));
    leaf(12, 6, 5.8, l);
    leaf(12, 16, 5, l);
    return stand(g, undefined, -2);
  },
  kitaplik: () => {
    const g = new Pix(22, 46);
    block(g, 1, 1, 20, 6, 37, c.wood);
    const spines = [c.red, c.blue, c.gold, c.teal, c.violet, c.cream, c.green, c.orange, c.pink];
    for (let s = 0; s < 4; s++) {
      const y = 9 + s * 8;
      g.r(3, y, 16, 7, dk(c.woodD, 1.4));
      let x = 3;
      for (let i = 0; x < 18; i++) {
        const w = 1 + ((i * 7 + s * 3) % 3 === 0 ? 1 : 0),
          h = 5 + ((i * 5 + s) % 3 === 0 ? 0 : 1);
        if ((i + s * 2) % 7 === 5) {
          x += 2; // a gap, where one has been lent
          continue;
        }
        g.r(x, y + 7 - h, Math.min(w, 19 - x), h, spines[(i * 4 + s * 5) % spines.length]).p(x, y + 7 - h, c.white);
        x += w + (i % 4 === 3 ? 0 : 0);
      }
      g.r(2, y + 7, 18, 1, lt(c.wood, 1));
    }
    g.r(6, 2, 5, 3, c.clay).e(8.5, 1, 3, 1.6, c.green);
    return stand(g);
  },
  masa: () => {
    const g = new Pix(42, 36);
    block(g, 1, 9, 40, 14, 6, c.wood);
    for (let x = 5; x < 40; x += 9) g.r(x, 10, 1, 12, dk(c.wood, 0.4));
    g.r(26, 24, 13, 9, dk(c.wood, 0.4)).r(26, 24, 13, 1, lt(c.wood, 1)).r(27, 26, 11, 2, dk(c.wood)).r(27, 29, 11, 2, dk(c.wood)).r(31, 26, 3, 1, c.gold).r(31, 29, 3, 1, c.gold).r(2, 28, 3, 6, dk(c.wood, 1.4)).r(36, 32, 3, 2, dk(c.wood, 1.4));
    // a laptop open at a blank page, papers, a mug of pencils
    g.r(12, 3, 14, 10, c.iron).r(13, 4, 12, 8, hex("#eaf6ff")).r(14, 5, 6, 1, hex("#9fb0d0")).r(14, 7, 9, 1, hex("#9fb0d0")).r(14, 9, 4, 1, hex("#9fb0d0"));
    g.r(11, 13, 16, 6, c.steel).r(11, 13, 16, 1, c.white).r(13, 14, 12, 3, dk(c.steel)).r(17, 17, 4, 1, c.white);
    g.r(30, 11, 8, 9, c.white).r(31, 13, 5, 1, hex("#9fa8c8")).r(31, 15, 6, 1, hex("#9fa8c8")).r(31, 17, 4, 1, hex("#9fa8c8")).r(29, 13, 1, 8, dk(c.white));
    g.r(4, 13, 4, 6, c.red).r(4, 13, 4, 1, lt(c.red, 2)).r(4, 9, 1, 4, c.gold).r(6, 8, 1, 5, c.blue).r(7, 10, 1, 3, c.green);
    return stand(g);
  },
  radyo: () => {
    const g = new Pix(22, 30);
    block(g, 2, 13, 18, 5, 4, c.woodD);
    legs(g, 3, 22, 16, dk(c.woodD));
    g.r(3, 24, 2, 3, dk(c.woodD)).r(17, 24, 2, 3, dk(c.woodD));
    const k = hex("#a8562e");
    g.r(3, 4, 16, 12, k).r(4, 2, 14, 2, lt(k, 1.2)).r(3, 4, 16, 1, lt(k, 2)).r(17, 5, 2, 11, dk(k));
    g.r(5, 6, 6, 8, hex("#e8cf9a"));
    for (let y = 7; y < 14; y += 2) g.r(5, y, 6, 1, hex("#b89a62"));
    g.r(12, 6, 5, 4, hex("#ffe9a0")).l(13, 9, 15, 6, c.red).e(13.5, 12.5, 1.4, 1.4, c.cream).e(16.5, 12.5, 1.4, 1.4, c.cream);
    return stand(g);
  },
  pikap: (a) => {
    const g = new Pix(22, 34);
    block(g, 1, 9, 20, 14, 7, c.wood);
    g.r(3, 24, 7, 5, dk(c.wood)).r(12, 24, 7, 5, dk(c.wood));
    for (let i = 0; i < 3; i++) g.r(4 + i * 2, 24, 1, 5, [c.red, c.blue, c.gold][i]).r(13 + i * 2, 24, 1, 5, [c.teal, c.pink, c.cream][i]);
    legs(g, 3, 30, 16, c.woodD);
    // the lid stands open behind it
    g.r(2, 2, 18, 7, hex("#7f8fb8")).r(2, 2, 18, 1, c.white).l(5, 7, 9, 3, hex("#aebcdc")).r(2, 11, 18, 11, hex("#d8dfee")).r(2, 11, 18, 1, c.white);
    g.e(9, 16.5, 6, 4.6, c.dark).e(9, 16.5, 4, 3, hex("#3a3050")).e(9, 16.5, 1.8, 1.4, a ? c.gold : c.red).p(9, 16, c.white);
    if (a) g.p(5, 14, c.white).p(13, 19, c.white);
    g.r(17, 12, 2, 2, c.iron).l(18, 13, a ? 13 : 18, a ? 17 : 20, c.steel);
    return stand(g);
  },
  akvaryum: (a) => {
    const draw = (on: boolean): Pix => {
      const g = new Pix(22, 36),
        water = on ? hex("#4fd0f0") : hex("#3a9fd8");
      block(g, 2, 21, 18, 3, 8, c.iron);
      legs(g, 3, 32, 16, dk(c.iron));
      g.r(1, 4, 20, 18, hex("#dff4ff")).r(1, 4, 20, 2, c.iron).r(2, 7, 18, 14, water).r(2, 7, 18, 1, c.white).r(2, 18, 18, 3, hex("#e8cf9a")).r(2, 18, 18, 1, hex("#fff0c0"));
      for (const [x, h] of [[4, 8], [6, 5], [16, 9], [18, 6]]) for (let j = 0; j < h; j++) g.p(x + (j % 3 === 1 ? 1 : 0), 18 - j, j % 2 ? hex("#2f9f55") : hex("#63c96a"));
      const fish = (x: number, y: number, k: Ink, s: number): void => void g.r(x, y, 4, 2, k).p(s > 0 ? x - 1 : x + 4, y - 1, k).p(s > 0 ? x - 1 : x + 4, y + 2, k).p(s > 0 ? x + 3 : x, y, c.white);
      fish(8, 10 + a, c.orange, 1);
      fish(11, 14 - a, c.gold, -1);
      fish(9, 16, c.red, 1);
      g.p(14, 9, c.white).p(15, 11, c.white).p(14, 13, c.white).r(2, 7, 1, 14, hex("#bdeaff"));
      return g;
    };
    return stand(draw(false), draw(true));
  },
  sovale: () => {
    const g = new Pix(24, 42);
    g.l(5, 28, 2, 40, c.wood).l(6, 28, 3, 40, c.woodD).l(18, 28, 21, 40, c.wood).l(17, 28, 20, 40, c.woodD).r(11, 1, 2, 38, c.woodD).r(3, 27, 18, 2, c.wood).r(3, 27, 18, 1, lt(c.wood, 1.4));
    g.r(2, 6, 20, 21, c.cream).r(2, 6, 20, 1, c.white).r(20, 7, 2, 20, dk(c.cream));
    // the ferry at sunset
    for (let y = 8; y < 17; y++) g.r(4, y, 15, 1, blend(hex("#ff8fae"), hex("#ffd27a"), (y - 8) / 9));
    g.e(14.5, 13, 2.4, 2.4, hex("#fff2c0")).r(4, 17, 15, 8, hex("#3f5fc0")).r(5, 19, 5, 1, hex("#ffb38a")).r(12, 21, 6, 1, hex("#ffb38a")).r(6, 23, 4, 1, hex("#7f9fe8"));
    g.r(6, 15, 9, 3, c.white).r(8, 13, 5, 2, c.white).r(10, 10, 2, 3, c.red).r(6, 18, 9, 1, c.dark).p(16, 24, c.dark).p(17, 24, c.dark);
    return stand(g, undefined, -2);
  },
  halter: () => {
    const g = new Pix(42, 32);
    // the bench under the bar
    g.r(14, 11, 18, 9, c.red).r(14, 11, 18, 1, lt(c.red, 2)).r(14, 20, 18, 3, dk(c.red, 1.4)).r(16, 23, 2, 6, c.iron).r(28, 23, 2, 6, c.iron).r(14, 28, 6, 2, c.iron).r(26, 28, 6, 2, c.iron);
    g.r(9, 6, 2, 21, c.iron).r(9, 6, 1, 21, lt(c.iron, 1.4)).r(34, 6, 2, 21, c.iron).r(34, 6, 1, 21, lt(c.iron, 1.4)).r(6, 27, 8, 2, c.iron).r(31, 27, 8, 2, c.iron);
    g.r(1, 8, 40, 2, c.steel).r(1, 8, 40, 1, c.white);
    for (const [x, h, k] of [[3, 14, c.dark], [6, 10, c.blue], [37, 14, c.dark], [34, 10, c.blue]] as [number, number, Ink][]) g.r(x, 9 - (h >> 1), 3, h, k).r(x, 9 - (h >> 1), 1, h, lt(k, 1.4)).r(x, 9 - (h >> 1), 3, 1, lt(k, 2));
    return stand(g);
  },
  bilgisayar: (a) => {
    const draw = (on: boolean): Pix => {
      const g = new Pix(22, 36);
      block(g, 1, 18, 20, 5, 9, hex("#d8b48a"));
      g.r(13, 25, 7, 6, hex("#e8e4da")).r(13, 25, 7, 1, c.white).p(15, 28, on ? c.green : c.red).r(17, 27, 2, 1, c.iron);
      legs(g, 3, 32, 16, c.woodD);
      g.r(3, 2, 16, 12, c.dark).r(3, 2, 16, 1, lt(c.dark, 1.6)).r(9, 14, 4, 2, c.iron).r(6, 16, 10, 1, c.iron);
      if (on) g.r(5, 4, 12, 8, hex("#1f3a68")).r(6, 5, 5, 1, hex("#4fe3e0")).r(6, 7, 8, 1, hex("#ffd23f")).r(6, 9, 6, 1, hex("#ff7fae")).r(13, 9, 2, 2, c.white);
      else g.r(5, 4, 12, 8, hex("#1a2036")).l(7, 11, 13, 5, hex("#2c3558"));
      g.r(4, 19, 10, 2, hex("#e8e4da")).r(4, 19, 10, 1, c.white).r(16, 19, 2, 2, c.white);
      return g;
    };
    return stand(draw(a === 1), draw(true));
  },
  /** A low shelf, a black box with one green eye, two pads that have been thrown. */
  konsol: (a) => {
    const g = new Pix(22, 24),
      k = hex("#2a2a3c");
    block(g, 1, 11, 20, 4, 7, c.wood);
    g.r(3, 16, 7, 4, dk(c.wood, 2)).r(12, 16, 7, 4, dk(c.wood, 2)).r(4, 17, 1, 3, c.red).r(5, 17, 1, 3, c.gold).r(6, 17, 1, 3, c.blue).r(8, 17, 1, 3, c.white);
    g.r(3, 6, 12, 6, k).r(3, 6, 12, 1, lt(k, 2)).r(3, 11, 12, 1, dk(k, 2)).r(5, 9, 6, 1, lt(k)).p(13, 9, a ? hex("#7dffb0") : hex("#3f9a5a"));
    g.r(12, 12, 6, 3, hex("#f4ecff")).p(13, 13, k).p(16, 13, c.red).r(2, 13, 6, 3, hex("#8d63ea")).p(3, 14, k).p(6, 14, c.gold).l(8, 14, 12, 11, k);
    return stand(g);
  },
  dikis: (a) => {
    const g = new Pix(22, 34),
      k = hex("#2a2a3c");
    block(g, 1, 17, 20, 4, 5, c.wood);
    // the treadle and the wheel below, the black machine with its gold line above
    g.l(3, 26, 6, 32, c.iron).l(18, 26, 15, 32, c.iron).r(5, 30, 12, 2, c.iron).e(16, 28, 2.6, 2.6, c.iron).e(16, 28, 1.4, 1.4, dk(c.woodD));
    g.r(4, 13, 15, 4, k).r(4, 13, 15, 1, lt(k, 1.8)).r(5, 5, 12, 4, k).r(5, 5, 12, 1, lt(k, 2)).r(14, 8, 4, 6, k).r(5, 8, 3, 4, k).r(7, 7, 8, 1, c.gold).e(19, 8, 1.8, 2.6, c.steel);
    g.r(6, 12, 1, a ? 2 : 1, c.white).r(9, 2, 2, 3, c.red).r(2, 16, 9, 3, hex("#ff9ac0")).r(2, 16, 9, 1, hex("#ffc8dc"));
    return stand(g);
  },
  tezgahcik: (a) => {
    const g = new Pix(42, 34);
    block(g, 1, 14, 40, 6, 5, hex("#c08a50"));
    legs(g, 3, 25, 36, c.woodD);
    g.r(5, 27, 32, 2, c.wood).r(8, 24, 8, 3, c.red).r(8, 24, 8, 1, lt(c.red, 2)).r(24, 23, 6, 4, c.blue).r(24, 23, 6, 1, lt(c.blue, 2));
    // a board with the tools on it, a vice, and somebody's radio with its back off
    g.r(4, 1, 34, 11, hex("#8f6a44")).r(4, 1, 34, 1, lt(hex("#8f6a44"), 1.4)).l(8, 3, 8, 9, c.steel).r(7, 2, 3, 2, c.red).l(14, 3, 14, 8, c.steel).r(13, 7, 3, 3, c.gold).r(20, 3, 6, 2, c.iron).r(22, 5, 2, 5, c.wood).e(32, 6, 2.6, 2.6, c.steel).e(32, 6, 1.2, 1.2, hex("#8f6a44"));
    g.r(4, 12, 7, 5, c.iron).r(4, 12, 7, 1, lt(c.iron, 1.6)).r(20, 11, 13, 7, c.woodD).r(20, 11, 13, 1, lt(c.woodD, 1.6)).r(22, 13, 5, 3, hex("#2a2036")).p(23, 14, c.gold).p(25, 14, a ? c.green : c.red).r(29, 13, 2, 3, c.gold);
    return stand(g);
  },
  bolme: () => {
    const g = new Pix(22, 36),
      k = hex("#f0e6d2");
    g.r(1, 1, 20, 7, lt(k, 0.6)).r(1, 1, 20, 1, c.white).r(1, 8, 20, 26, k).r(1, 8, 20, 2, dk(k, 0.7)).r(1, 30, 20, 4, hex("#c08a50")).r(1, 30, 20, 1, lt(hex("#c08a50"), 1.4));
    for (let y = 13; y < 29; y += 5) for (let x = 3 + ((y / 5) % 2 ? 0 : 5); x < 20; x += 10) g.p(x, y, dk(k, 0.5));
    return stand(g);
  },
  camasir: (a) => {
    const g = new Pix(22, 34),
      k = hex("#eef2fb"),
      s = a ? 1 : 0;
    block(g, 1 + s, 3, 19, 11, 17, k);
    g.r(1 + s, 15, 19, 4, hex("#cdd6ea")).e(5 + s, 17, 1.4, 1.4, c.iron).r(9 + s, 16, 5, 2, hex("#2f3a5c")).p(16 + s, 16, c.green).p(18 + s, 16, c.red);
    g.e(10 + s, 25, 6, 5.4, c.steel).e(10 + s, 25, 4.6, 4.2, hex("#3a5f9a")).e(10 + s, 26, 4, 2.6, a ? hex("#bfe6ff") : hex("#5f8fd0"));
    if (a) g.r(7 + s, 24, 3, 2, c.red).r(11 + s, 26, 3, 2, c.gold).p(9 + s, 23, c.white).p(12 + s, 24, c.white);
    else g.p(8, 23, c.white).p(9, 22, c.white);
    g.r(4 + s, 5, 8, 5, hex("#7fc8ee")).r(4 + s, 5, 8, 1, c.white).r(6 + s, 7, 4, 1, c.white);
    return stand(g);
  },
  // a saz leaning on its own stool; the strings are one lighter line
  saz: () => {
    const g = new Pix(20, 44);
    block(g, 2, 27, 13, 5, 4, c.woodD);
    legs(g, 3, 36, 11, dk(c.woodD));
    g.r(3, 27, 11, 5, c.red).r(3, 27, 11, 1, lt(c.red, 1.8));
    const w = hex("#c9743a"),
      n = hex("#5a2f1c");
    for (let y = 2; y < 19; y++) g.r(13 - Math.floor((y - 2) / 6), y, 2, 1, n);
    g.r(12, 1, 4, 3, dk(n)).p(11, 2, c.cream).p(16, 2, c.cream).p(11, 4, c.cream).p(16, 4, c.cream);
    g.e(9, 23, 5.4, 6.6, w).e(8, 22, 3.6, 4.6, lt(w, 1.5)).e(9, 22, 1.4, 1.4, dk(n)).r(7, 27, 4, 1, n);
    for (let y = 5; y < 27; y++) g.p(13 - Math.floor((y - 2) / 6), y, hex("#fff2c0"));
    return stand(g);
  },
  // an easel and a crate of tubes; what stands on it is the last thing one has painted (`TUVALDE`, and `a` tells one from another)
  boya: (a) => {
    const g = new Pix(24, 42);
    g.l(5, 26, 2, 40, c.wood).l(18, 26, 21, 40, c.wood).l(17, 26, 20, 40, c.woodD).r(11, 1, 2, 38, c.woodD).r(3, 23, 18, 2, c.wood).r(3, 23, 18, 1, lt(c.wood, 1.4));
    g.r(1, 8, 22, 15, c.cream).r(1, 8, 22, 1, c.white).r(22, 9, 1, 14, dk(c.cream));
    if (a && TUVALDE.d) for (let y = 0; y < 13; y++) for (let x = 0; x < 20; x++) g.p(2 + x, 9 + y, hex(TUVALDE.renk[parseInt(TUVALDE.d[Math.floor((y * 16) / 13) * 24 + Math.floor((x * 24) / 20)], 36)] ?? "#f7f0dc"));
    else g.l(5, 18, 9, 12, hex("#c8b8d8")).l(9, 12, 13, 17, hex("#c8b8d8")).l(13, 17, 19, 13, hex("#c8b8d8"));
    g.r(5, 33, 14, 6, c.wood).r(5, 33, 14, 1, lt(c.wood, 1.6)).r(5, 38, 14, 1, dk(c.wood, 1.6));
    for (const [x, k] of [[6, c.red], [9, c.gold], [12, hex("#4fae6a")], [15, c.blue]] as [number, Ink][]) g.r(x, 31, 2, 3, k).p(x, 30, c.white);
    return stand(g, undefined, -2);
  },
  // four pots on a rack: `a` holds how high each of them stands, a digit a pot (0 bare earth … 3 in flower)
  saksi: (a) => {
    const g = new Pix(42, 36);
    planks(g, 1, 24, 40, 5, c.wood, 4);
    for (const x of [3, 37]) g.r(x, 29, 2, 6, c.woodD);
    for (let i = 0; i < 4; i++) {
      const x = 2 + i * 10,
        k = Math.floor(a / 4 ** i) % 4;
      g.r(x + 1, 17, 7, 7, c.clay).r(x, 16, 9, 2, lt(c.clay, 1)).r(x, 16, 9, 1, lt(c.clay, 2)).r(x + 6, 18, 2, 6, dk(c.clay)).r(x + 2, 15, 5, 1, hex("#4a2f24"));
      if (k >= 1) g.r(x + 4, 12, 1, 3, hex("#3f9f5a")).p(x + 3, 12, hex("#8df0a0")).p(x + 5, 13, hex("#8df0a0"));
      if (k >= 2) g.e(x + 4.5, 9, 3.6, 3.6, hex("#3f9f5a")).e(x + 3.8, 8, 2.2, 2.2, hex("#63c96a"));
      if (k >= 3) for (const [dx, dy] of [[2, 7], [6, 8], [4, 5], [5, 11]]) g.r(x + dx, dy, 2, 2, [hex("#ff4d4d"), hex("#ffd23f"), hex("#ff8fc0"), hex("#ff4d6a")][i]);
    }
    return stand(g);
  },
  // an old typewriter on a small table, a sheet half way through it
  daktilo: () => {
    const g = new Pix(22, 34),
      k = hex("#3f7f8a");
    block(g, 1, 17, 20, 6, 4, c.wood);
    legs(g, 3, 28, 16, c.woodD);
    g.r(7, 1, 9, 10, c.cream).r(7, 1, 9, 1, c.white).r(9, 4, 5, 1, hex("#8a84a8")).r(9, 6, 4, 1, hex("#8a84a8"));
    g.r(3, 9, 16, 4, dk(k, 0.6)).r(3, 9, 16, 1, lt(k, 1.4)).r(1, 10, 2, 2, c.dark).r(19, 10, 2, 2, c.dark).r(3, 13, 16, 7, k).r(3, 13, 16, 1, lt(k, 1));
    for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) g.p(5 + i * 2 + (j % 2), 15 + j * 2, c.cream);
    return stand(g);
  },
  // a basket, two needles through a ball
  orgu: () => {
    const g = new Pix(20, 26),
      k = hex("#b07a4a");
    g.e(7, 9, 4.6, 4.2, hex("#e0607a")).e(6, 8, 2.8, 2.4, hex("#ff8aa0")).e(13, 10, 4, 3.6, hex("#4fae9a")).e(12.4, 9.2, 2.4, 2, hex("#7ad8c4"));
    g.l(3, 1, 11, 12, hex("#f4ead0")).l(16, 1, 9, 12, hex("#f4ead0")).r(2, 0, 2, 2, c.red).r(15, 0, 2, 2, c.red);
    g.r(1, 12, 18, 12, k).r(1, 12, 18, 2, lt(k, 1.2)).r(1, 22, 18, 2, dk(k, 1));
    for (let y = 15; y < 22; y += 2) for (let x = 2 + ((y >> 1) % 2) * 2; x < 18; x += 4) g.r(x, y, 2, 1, dk(k, 0.7));
    return stand(g);
  },
  // a corner with a cloth before it, a red bulb, three prints on a line; and the thing one hangs round one's neck
  foto: () => {
    const g = new Pix(22, 42);
    block(g, 1, 24, 20, 6, 8, c.woodD);
    g.r(2, 2, 18, 1, c.iron).r(3, 3, 5, 7, c.cream).r(4, 4, 3, 4, hex("#6a7af0")).r(9, 3, 5, 8, c.cream).r(10, 4, 3, 5, hex("#e0903a")).r(15, 3, 4, 6, c.cream).r(16, 4, 2, 3, hex("#4fae9a"));
    g.e(5, 15, 2.6, 2.6, hex("#ff3a4a")).p(4, 14, hex("#ffb0b0")).r(4, 12, 2, 2, c.iron);
    g.r(10, 17, 10, 7, c.dark).r(10, 17, 10, 2, hex("#8a90a8")).r(12, 15, 4, 2, c.dark).e(15, 21, 2.6, 2.4, hex("#4a5a8a")).e(15, 21, 1.2, 1.2, hex("#c8e8ff"));
    g.r(3, 33, 16, 4, dk(c.woodD)).r(9, 34, 4, 1, c.gold);
    legs(g, 3, 38, 16, dk(c.woodD));
    return stand(g);
  },
  // two barrels on three legs, and a notebook on a string
  durbun: () => {
    const g = new Pix(20, 40);
    g.l(9, 14, 3, 37, c.wood).l(10, 14, 16, 37, c.wood).l(9, 14, 10, 38, c.woodD);
    g.r(3, 5, 13, 4, c.dark).r(3, 10, 13, 4, c.dark).r(3, 5, 13, 1, hex("#5a5a7a")).r(3, 10, 13, 1, hex("#5a5a7a")).r(8, 7, 4, 5, hex("#3a3a5a")).r(1, 4, 3, 6, hex("#7fc8ee")).r(1, 9, 3, 6, hex("#7fc8ee")).r(1, 4, 1, 11, c.white);
    g.r(12, 20, 6, 8, c.red).r(12, 20, 6, 1, lt(c.red, 1.6)).r(13, 22, 4, 1, c.cream).r(13, 24, 3, 1, c.cream).l(10, 16, 14, 20, c.cream);
    return stand(g);
  },
  kedi: (a) => {
    const g = new Pix(20, 15),
      k = hex("#e86a9a");
    g.e(10, 8, 9, 6, k).e(10, 7, 7, 4.4, lt(k, 1.8)).e(10, 7, 6, 3.6, hex("#ffd8e6"));
    if (a) g.e(10, 7, 5, 3.4, c.orange).r(6, 5, 2, 1, lt(c.orange, 1.6)).e(13, 5.5, 2.2, 1.9, c.orange).p(12, 3, c.orange).p(14, 3, c.orange).p(12, 6, c.dark).p(14, 6, c.dark).l(5, 8, 9, 10, c.white).p(8, 5, dk(c.orange)).p(10, 5, dk(c.orange));
    else for (const [x, y] of [[8, 5], [10, 4], [12, 5]]) g.p(x, y, k);
    if (!a) g.r(9, 7, 3, 2, k);
    return { g: g.line(OUT), ox: 0, oy: 0 };
  },
  koli: (a) => {
    const g = new Pix(24, 40),
      k = hex("#c9955a"),
      n = Math.max(1, Math.min(3, a));
    const box = (x: number, y: number, w: number, h: number, q: Ink): void => {
      block(g, x, y, w, 7, h, q);
      g.r(x + (w >> 1) - 1, y, 3, 7 + 4, hex("#ead9b0")).r(x + 2, y + h, 4, 2, dk(q, 1.4)).r(x + 2, y + h + 3, 6, 1, dk(q));
    };
    box(1, 21, 20, 11, k);
    if (n > 1) box(3, 11, 15, 8, lt(k, 0.8));
    if (n > 2) box(6, 3, 11, 5, k);
    return stand(g, undefined, -1);
  },
  yatak2: () => {
    const g = new Pix(42, 38),
      q = hex("#7a4fd0"),
      w = hex("#f8f2ff");
    g.r(0, 0, 5, 33, hex("#5a3a86")).r(0, 0, 5, 1, lt(hex("#5a3a86"), 2)).r(0, 0, 1, 33, lt(hex("#5a3a86"), 1.4));
    for (let y = 5; y < 30; y += 6) g.r(2, y, 2, 2, lt(hex("#5a3a86"), 1.8));
    g.r(5, 4, 36, 25, w).r(5, 4, 36, 1, c.white).r(5, 29, 36, 4, dk(w)).r(5, 32, 36, 1, dk(w, 2));
    for (const y of [6, 17]) g.r(7, y, 9, 10, c.white).r(7, y, 9, 1, hex("#ffffff")).r(7, y + 9, 9, 1, dk(c.white)).r(15, y + 1, 1, 8, dk(c.white, 0.6));
    g.r(19, 4, 22, 27, q).r(19, 4, 4, 27, lt(q, 2)).r(23, 4, 1, 27, dk(q)).r(39, 4, 2, 27, dk(q)).r(19, 30, 22, 2, dk(q, 1.6));
    for (let y = 7; y < 28; y += 7) for (let x = 27; x < 39; x += 6) g.p(x, y, c.gold).p(x + 1, y + 1, c.gold).p(x - 1, y + 1, c.gold).p(x, y + 2, c.gold);
    planks(g, 7, 33, 3, 4, c.woodD);
    planks(g, 36, 33, 3, 4, c.woodD);
    return { g: g.line(OUT), ox: -1, oy: -12 };
  },
  kanepe2: () => {
    const g = new Pix(24, 44),
      k = hex("#3f7f6a");
    g.r(1, 1, 22, 40, k).r(1, 1, 7, 40, lt(k, 0.9)).r(1, 1, 1, 40, lt(k, 2)).r(1, 1, 22, 6, lt(k, 1)).r(1, 1, 22, 1, lt(k, 2.2)).r(1, 35, 22, 6, dk(k)).r(1, 40, 22, 1, dk(k, 1.8));
    g.r(8, 8, 14, 13, lt(k, 1.7)).r(8, 8, 14, 1, lt(k, 2.6)).r(8, 21, 14, 13, lt(k, 1.7)).r(8, 21, 14, 1, dk(k, 0.6)).r(8, 34, 14, 1, dk(k)).r(21, 8, 1, 26, dk(k));
    g.r(9, 10, 7, 7, c.orange).r(9, 10, 7, 1, lt(c.orange, 1.8)).r(9, 16, 7, 1, dk(c.orange)).r(9, 25, 7, 7, c.cream).r(9, 25, 7, 1, c.white).r(9, 31, 7, 1, dk(c.cream)).p(12, 28, c.red).p(11, 28, c.red).p(12, 27, c.red);
    legs(g, 2, 41, 20, c.woodD);
    return { g: g.line(OUT), ox: -1, oy: -14 };
  },
};
