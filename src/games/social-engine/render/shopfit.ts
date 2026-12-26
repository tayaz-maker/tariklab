// What stands in a shop, drawn the way the rest of a room is: from above and a little in front, lit from the top left. The
// shelves show what is on them: `a` carries the trade and how full they are (trade × 4 + 0 for bare to 3 for full).
import { hash } from "../core/rng.ts";
import { SHOPS } from "../world/work/shops.ts";
import { OUT, Pix, blend, dk, hex, lt, type Ink } from "./pix.ts";
import { block, c, planks } from "./kit.ts";

type Made = { g: Pix; ox: number; oy: number; sh?: [number, number, number, number]; lit?: Pix };
const stand = (g: Pix, lit?: Pix, ox = -1): Made => ({ g: g.line(OUT), ox, oy: 15 - g.h, ...(lit ? { lit: lit.line(OUT) } : {}) });
const INKS = [c.red, c.gold, c.teal, c.blue, c.green, c.orange, c.pink, c.violet, c.cream];
const any = (i: number, s: number, k: number): Ink => INKS[Math.floor(hash(i, s, k) * INKS.length)];
const tradeOf = (a: number): (typeof SHOPS)[number] => SHOPS[Math.min(SHOPS.length - 1, a >> 2)];

/** One thing on a shelf, four pixels wide and up to seven high, standing on `floor`. */
function piece(g: Pix, x: number, floor: number, goods: string, k: Ink, i: number): void {
  if (goods === "tea") {
    if (i % 3 === 0) g.r(x, floor - 5, 4, 5, dk(c.wood)).r(x, floor - 5, 4, 1, c.gold).r(x + 1, floor - 3, 2, 1, c.cream);
    else if (i % 3 === 1) g.r(x, floor - 3, 3, 3, c.white).p(x + 3, floor - 2, c.white).r(x, floor - 3, 3, 1, hex("#6b3f22"));
    else g.r(x, floor - 6, 3, 6, k).r(x, floor - 7, 3, 1, c.cream).p(x + 1, floor - 4, c.cream);
  } else if (goods === "paper") {
    if (i % 4 === 3) g.r(x, floor - 5, 4, 5, c.white).r(x + 1, floor - 4, 2, 1, k).r(x + 1, floor - 2, 2, 1, k);
    else g.r(x, floor - 6 + (i % 2), 2, 6 - (i % 2), k).r(x + 2, floor - 5, 2, 5, dk(k)).p(x, floor - 5 + (i % 2), lt(k, 2));
  } else if (goods === "tools") {
    if (i % 3 === 0) g.r(x, floor - 4, 4, 4, c.steel).r(x, floor - 4, 4, 1, c.white).r(x + 1, floor - 6, 1, 2, c.iron);
    else if (i % 3 === 1) g.e(x + 1.5, floor - 4, 1.8, 2, hex("#fff0a0")).r(x + 1, floor - 2, 1, 2, c.steel);
    else g.r(x, floor - 5, 4, 5, k).r(x + 1, floor - 4, 2, 1, c.dark);
  } else if (i % 4 === 1) g.r(x, floor - 5, 2, 5, k).p(x, floor - 6, c.cream).r(x + 2, floor - 5, 2, 5, dk(k)).p(x + 2, floor - 6, c.cream); // bottles
  else if (i % 4 === 2) g.e(x + 1.5, floor - 2, 1.9, 1.9, k).p(x + 1, floor - 3, lt(k, 2)); // fruit
  else g.r(x, floor - 6, 4, 6, k).r(x, floor - 4, 4, 1, c.cream).r(x + 3, floor - 6, 1, 6, dk(k)); // boxes
}

export const SHOPFIT: Record<string, (a: number) => Made> = {
  "dk.tezgah": (a) => {
    const t = tradeOf(a),
      ink = blend(hex(t.awning[0]), c.woodD, 0.35),
      g = new Pix(42, 32);
    block(g, 1, 9, 40, 9, 13, ink);
    // a lighter board along the front, and a band in the colours of the awning
    planks(g, 3, 21, 36, 8, lt(ink, 0.6), 4, false);
    for (let i = 0; i < 36; i++) g.r(3 + i, 19, 1, 2, Math.floor(i / 4) % 2 ? hex(t.awning[1]) : hex(t.awning[0]));
    // the glass top and the till
    g.r(3, 10, 21, 7, hex("#c9f1f6")).r(3, 10, 21, 1, c.white).r(4, 12, 6, 1, c.white);
    g.r(27, 4, 11, 10, c.steel).r(27, 4, 11, 1, c.white).r(28, 5, 9, 4, hex("#0f3a2a")).r(29, 6, 5, 1, hex("#7dffb0")).r(29, 7, 3, 1, hex("#7dffb0"));
    for (let i = 0; i < 4; i++) g.r(28 + i * 2 + (i > 1 ? 1 : 0), 10, 1, 1, c.dark).r(28 + i * 2 + (i > 1 ? 1 : 0), 12, 1, 1, c.dark);
    g.r(26, 14, 13, 3, dk(c.steel)).r(31, 15, 3, 1, c.gold);
    return { ...stand(g), sh: [21, 14, 20, 3] };
  },
  "dk.raf": (a) => {
    const g = new Pix(22, 46),
      t = tradeOf(a),
      full = a & 3;
    block(g, 1, 1, 20, 6, 37, c.wood);
    for (let s = 0; s < 4; s++) {
      const floor = 15 + s * 8;
      g.r(3, floor - 7, 16, 7, dk(c.woodD, 1.5));
      for (let i = 0; i < 4; i++) if (hash(i, s, 31) < [0, 0.36, 0.72, 1.1][full]) piece(g, 3 + i * 4, floor, t.goods, any(i, s, a >> 2), i + s);
      g.r(2, floor, 18, 1, lt(c.wood, 1));
    }
    // something always ends up on the top
    if (full > 1) g.r(5, 2, 6, 3, any(1, 9, a >> 2)).r(13, 1, 5, 4, c.cream).r(13, 1, 5, 1, c.white);
    return { ...stand(g), sh: [11, 14, 10, 3] };
  },
  "dk.dolap": (a) => {
    const draw = (on: boolean): Pix => {
      const g = new Pix(22, 48),
        full = a & 3;
      g.r(1, 1, 20, 8, lt(c.white, 0.4)).r(1, 1, 20, 1, hex("#ffffff")).r(4, 4, 13, 1, dk(c.white)).r(4, 6, 13, 1, dk(c.white));
      g.r(1, 9, 20, 37, c.white).r(19, 9, 2, 37, dk(c.white)).r(1, 9, 20, 4, c.blue).r(3, 10, 12, 2, c.white);
      g.r(3, 14, 15, 26, on ? hex("#a8ecff") : hex("#4fb4dc")).r(3, 14, 3, 26, hex("#d8f6ff"));
      for (let s = 0; s < 4; s++) {
        for (let i = 0; i < 5; i++) if (hash(i, s, 17) < [0, 0.4, 0.75, 1.1][full]) {
          const k = [c.white, c.red, c.green, c.orange, c.cream][(i + s * 2) % 5];
          g.r(6 + i * 2 + (i > 2 ? 1 : 0), 15 + s * 6, 2, 4, k).p(6 + i * 2 + (i > 2 ? 1 : 0), 15 + s * 6, c.cream);
        }
        g.r(3, 19 + s * 6, 15, 1, c.steel);
      }
      g.r(18, 24, 1, 6, c.steel).r(1, 42, 20, 4, dk(c.steel, 2)).r(3, 43, 14, 1, c.iron);
      return g;
    };
    return { ...stand(draw(false), draw(true)), sh: [11, 14, 10, 3] };
  },
  "dk.vitrin": (a) => {
    const draw = (on: boolean): Pix => {
      const g = new Pix(22, 34),
        t = tradeOf(a),
        full = a & 3;
      block(g, 1, 20, 20, 3, 8, c.woodD);
      g.r(1, 2, 20, 18, on ? hex("#fff0c0") : hex("#bfeaf2")).r(1, 2, 20, 2, c.white).r(1, 2, 1, 18, c.steel).r(20, 2, 1, 18, c.steel);
      for (let s = 0; s < 2; s++) {
        const floor = 11 + s * 8;
        for (let i = 0; i < 4; i++) if (hash(i, s, 5) < [0.1, 0.5, 0.8, 1.1][full]) piece(g, 3 + i * 4, floor, t.goods, any(i, s + 4, a >> 2), i);
        g.r(2, floor, 18, 1, c.steel);
      }
      g.r(3, 4, 1, 14, c.white).r(5, 4, 1, 6, c.white).r(3, 31, 3, 2, dk(c.woodD)).r(16, 31, 3, 2, dk(c.woodD));
      return g;
    };
    return { ...stand(draw(false), draw(true)), sh: [11, 14, 10, 3] };
  },
  // a table across three cells: a chair, the table, a chair
  "dk.masa": (a) => {
    const g = new Pix(62, 28),
      t = tradeOf(a),
      cloth = t.id === "lokanta" ? c.red : hex(t.awning[1]);
    const chair = (x: number, back: number): void => {
      g.r(x + 2, 12, 12, 8, c.wood).r(x + 2, 12, 12, 1, lt(c.wood, 2)).r(x + 2, 20, 2, 6, c.woodD).r(x + 12, 20, 2, 6, c.woodD);
      g.r(back ? x + 12 : x, 3, 3, 17, c.woodD).r(back ? x + 12 : x, 3, 3, 1, lt(c.woodD, 2)).r(back ? x + 12 : x, 8, 3, 1, lt(c.woodD));
    };
    chair(3, 0);
    chair(43, 1);
    g.r(21, 7, 20, 11, cloth).r(21, 7, 20, 1, lt(cloth, 2)).r(21, 18, 20, 3, dk(cloth, 0.9)).r(39, 7, 2, 14, dk(cloth));
    if (t.id === "lokanta") for (let y = 8; y < 18; y++) for (let x = 21; x < 41; x++) if (((x >> 1) + (y >> 1)) % 2) g.p(x, y, c.white);
    g.r(29, 21, 4, 5, c.iron).r(26, 25, 10, 1, c.iron);
    if (t.id === "lokanta") g.e(26, 13, 3.4, 2.4, c.white).e(26, 13, 1.8, 1.2, c.orange).e(35, 13, 3.4, 2.4, c.white).e(35, 13, 1.8, 1.2, c.green).r(30, 8, 2, 4, c.red);
    else g.r(25, 11, 4, 4, c.white).r(25, 11, 4, 1, hex("#6b3f22")).p(29, 13, c.white).r(33, 12, 4, 3, c.white).r(33, 12, 4, 1, hex("#6b3f22")).r(30, 8, 2, 3, c.green).p(30, 7, c.pink);
    return { ...stand(g), sh: [31, 14, 28, 3] };
  },
  // a desk with a screen, and the chair in front of it one cell nearer
  "dk.ekran": (a) => {
    const draw = (on: boolean): Pix => {
      const g = new Pix(22, 44);
      block(g, 1, 14, 20, 7, 7, hex("#4a5578"));
      g.r(3, 1, 16, 12, c.dark).r(3, 1, 16, 1, lt(c.dark, 1.6)).r(9, 13, 4, 2, c.iron);
      if (on) g.r(5, 3, 12, 8, hex("#2f6fe0")).r(5, 8, 12, 3, hex("#4fae55")).r(7, 5, 3, 3, c.gold).r(12, 6, 2, 3, c.red).r(5, 3, 12, 1, hex("#9fe4f8"));
      else g.r(5, 3, 12, 8, hex("#1f2a48")).l(7, 9, 12, 4, hex("#34466e"));
      g.r(5, 16, 9, 3, c.steel).r(5, 16, 9, 1, c.white).r(16, 16, 2, 3, c.white).r(3, 28, 2, 2, c.iron).r(17, 28, 2, 2, c.iron);
      // the chair
      g.r(5, 32, 12, 6, hex("#d8344a")).r(5, 32, 12, 1, lt(hex("#d8344a"), 2)).r(9, 38, 4, 3, c.iron).r(6, 41, 10, 1, c.iron);
      return g;
    };
    const g = draw((a & 3) > 0);
    return { g: g.line(OUT), lit: draw(true).line(OUT), ox: -1, oy: -14, sh: [11, 28, 9, 3] };
  },
  "dk.sira": () => {
    const g = new Pix(22, 26);
    planks(g, 2, 2, 18, 8, c.wood, 4);
    g.r(2, 10, 18, 2, dk(c.wood, 1.5)).r(3, 12, 2, 5, c.iron).r(17, 12, 2, 5, c.iron).r(6, 4, 6, 4, c.white).r(7, 5, 4, 1, c.blue).r(14, 4, 1, 4, c.gold);
    g.r(5, 16, 12, 4, lt(c.wood, 0.8)).r(5, 16, 12, 1, lt(c.wood, 2)).r(6, 20, 2, 4, c.iron).r(14, 20, 2, 4, c.iron);
    return { g: g.line(OUT), ox: -1, oy: -9, sh: [11, 14, 9, 3] };
  },
  "dk.tahta": () => {
    const g = new Pix(42, 40);
    g.r(5, 24, 2, 14, c.woodD).r(35, 24, 2, 14, c.woodD);
    g.r(1, 1, 40, 25, c.wood).r(1, 1, 40, 1, lt(c.wood, 2)).r(3, 3, 36, 20, hex("#1f5a48")).r(3, 3, 36, 1, hex("#14403a"));
    // a sum that comes out, and a figure that does not
    for (const [x, y, w] of [[6, 7, 5], [13, 7, 3], [18, 7, 7], [6, 12, 9], [17, 12, 4], [6, 17, 6]]) g.r(x, y, w, 1, hex("#e8fff2"));
    g.l(28, 18, 35, 9, hex("#e8fff2")).l(28, 18, 36, 18, hex("#e8fff2")).l(35, 9, 36, 18, hex("#ffd27a")).r(30, 24, 5, 1, c.white).r(24, 24, 3, 1, c.gold);
    return { ...stand(g), sh: [21, 14, 19, 2] };
  },
  "dk.isbasi": () => {
    const g = new Pix(42, 34);
    block(g, 1, 13, 40, 8, 11, c.wood);
    g.r(4, 25, 15, 5, dk(c.wood)).r(22, 25, 15, 5, dk(c.wood)).r(10, 27, 3, 1, c.gold).r(28, 27, 3, 1, c.gold);
    // a radio with its back off, a vice, a jar of screws, a lamp bent over all of it
    g.r(5, 9, 12, 9, hex("#c9762a")).r(5, 9, 12, 1, lt(hex("#c9762a"), 2)).r(7, 11, 8, 5, c.dark).r(8, 12, 2, 1, c.red).r(11, 13, 3, 1, c.green).r(8, 14, 3, 1, c.gold);
    g.r(20, 14, 6, 4, c.iron).r(19, 13, 8, 1, c.steel).r(29, 12, 4, 6, c.glass).r(29, 12, 4, 1, c.steel).r(30, 15, 2, 2, c.gold);
    g.l(37, 17, 34, 6, c.iron).l(34, 6, 28, 3, c.iron).e(26, 4, 3.4, 2.2, c.red).r(24, 5, 5, 1, hex("#fff0a0"));
    return { ...stand(g), sh: [21, 14, 20, 3] };
  },
  "dk.ocak": (a) => {
    const g = new Pix(42, 36),
      full = a & 3;
    block(g, 1, 13, 40, 9, 12, c.steel);
    g.r(4, 25, 14, 7, c.dark).r(5, 26, 12, 3, hex("#ff9a3c")).r(5, 26, 12, 1, hex("#ffe08a")).r(23, 25, 14, 7, dk(c.steel)).r(24, 27, 12, 1, c.steel);
    for (let i = 0; i < 6; i++) g.r(20 + (i % 2), 24 + i, 1, 1, i % 2 ? c.red : c.dark);
    const pots: [number, Ink][] = [[4, c.red], [16, c.steel], [28, hex("#3b7be0")]];
    for (const [x, k] of pots) {
      g.r(x, 9, 10, 8, k).r(x, 9, 10, 1, lt(k, 2)).r(x + 8, 9, 2, 8, dk(k)).r(x - 1, 11, 1, 2, c.dark).r(x + 10, 11, 1, 2, c.dark).e(x + 4.5, 9, 4.6, 2, dk(k, 1.4));
      if (full) g.e(x + 4.5, 9, 3.6, 1.4, k === c.red ? hex("#ffb84a") : k === c.steel ? hex("#c8462a") : hex("#fff2d0"));
      if (full > 1) g.p(x + 3, 5, c.white).p(x + 5, 3, c.white).p(x + 6, 6, c.white);
    }
    return { ...stand(g), sh: [21, 14, 20, 3] };
  },
  // on the counter: small, put down by whoever draws it
  "dk.makine": () => {
    const g = new Pix(18, 20);
    g.r(1, 5, 16, 12, c.steel).r(1, 5, 16, 1, c.white).r(15, 5, 2, 12, dk(c.steel)).r(3, 7, 10, 3, c.red).r(3, 12, 11, 4, c.dark).r(5, 11, 2, 2, c.iron).r(10, 11, 2, 2, c.iron);
    g.r(4, 14, 3, 3, c.white).r(10, 14, 3, 3, c.white).e(8, 4, 4, 2.6, c.gold).p(8, 1, c.gold).r(1, 17, 16, 1, dk(c.steel, 2));
    return { g: g.line(OUT), ox: 0, oy: 0 };
  },
  "dk.tostcu": () => {
    const g = new Pix(18, 14);
    g.r(1, 7, 16, 5, c.iron).r(1, 7, 16, 1, c.steel).r(2, 3, 14, 4, dk(c.steel)).r(2, 3, 14, 1, c.white).r(13, 1, 4, 2, c.red).r(3, 6, 12, 2, hex("#e8a24a")).r(3, 6, 12, 1, hex("#ffd98a")).p(6, 9, c.red);
    return { g: g.line(OUT), ox: 0, oy: 0 };
  },
  "dk.fotokopi": () => {
    const g = new Pix(20, 20);
    g.r(1, 5, 18, 13, hex("#e8ecf6")).r(1, 5, 18, 1, c.white).r(17, 5, 2, 13, dk(c.white)).r(2, 2, 15, 3, dk(c.white, 1.4)).r(3, 8, 8, 2, c.dark).r(13, 8, 3, 2, hex("#7dffb0")).r(3, 12, 12, 1, dk(c.white, 1.6)).r(4, 13, 10, 3, c.white).r(5, 14, 7, 1, c.steel);
    return { g: g.line(OUT), ox: 0, oy: 0 };
  },
  "dk.kamera": () => {
    const g = new Pix(16, 14);
    g.r(1, 1, 3, 11, c.steel).r(3, 5, 4, 2, c.iron).r(6, 3, 8, 6, c.white).r(6, 3, 8, 1, hex("#ffffff")).r(12, 4, 3, 4, c.dark).p(13, 5, c.blue).p(7, 7, c.red);
    return { g: g.line(OUT), ox: 0, oy: 0 };
  },
  "dk.kepenk": () => {
    const g = new Pix(24, 24);
    g.r(1, 1, 22, 4, dk(c.steel, 1.4));
    for (let y = 5; y < 22; y += 3) g.r(2, y, 20, 3, c.steel).r(2, y, 20, 1, c.white).r(2, y + 2, 20, 1, dk(c.steel, 1.6));
    g.r(10, 20, 4, 2, c.dark);
    return { g: g.line(OUT), ox: 0, oy: 0 };
  },
  "dk.tabela": () => {
    const g = new Pix(28, 20);
    g.r(1, 4, 26, 12, c.dark).r(2, 5, 24, 1, c.pink).r(2, 14, 24, 1, c.pink).r(2, 5, 1, 10, c.pink).r(25, 5, 1, 10, c.pink);
    for (const [x, w] of [[5, 4], [11, 2], [15, 5], [22, 2]]) g.r(x, 8, w, 1, hex("#7dffe8")).r(x, 11, w, 1, hex("#7dffe8")).r(x, 8, 1, 4, hex("#7dffe8"));
    g.r(6, 1, 1, 3, c.iron).r(21, 1, 1, 3, c.iron);
    return { g: g.line(OUT), ox: 0, oy: 0 };
  },
};
