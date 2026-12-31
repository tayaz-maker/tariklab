// What stands in a shop, drawn the way the rest of a room is: from above and a little in front, lit from the top left. The
// shelves show what is on them: `a` carries the trade and how full they are (trade × 4 + 0 for bare to 3 for full).
import { FIT } from "../world/oda.ts";
import type { Komut, Resim } from "../world/plan.ts";
import { DUKKAN } from "../world/street/meslek.ts";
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

// Each sprite spans the blocked cells of the original piece. The room supplies
// the trade, so two shops called "kitap" can be a stationer and a reading room.
type Fit = { k: string; back: Pix; desk: Pix; side: Pix; accent: Ink; pl: boolean };
const other: Record<string, string> = {
  "kec.file": "giyim", "mam.dikis": "dikis", "sin.forma": "forma",
  "ksk.tel": "bisiklet", "kad.cizgi": "sube", "eti.kuru": "terzi", "blt.cerceve": "elisi",
  "adl.dondurma": "dondurma", "ats.kahve": "cay", "srd.kebap": "kebap", "srd.terzi": "terzi",
  "wol.spor": "pota", "mok.klinik": "saglik", "mok.yeni": "berber", "mok.blok": "terzi", "kad.leylak": "saglik",
};
const common: Record<string, string> = {
  bakkal: "bakkal", bufe: "bakkal", market: "bakkal", sutbari: "lokanta", lokanta: "lokanta",
  kahve: "cay", cay: "cay", sube: "sube", firin: "firin", spor: "kort", bisiklet: "bisiklet", tamir: "tamir",
  berber: "berber", saglik: "saglik", eczane: "eczane", terzi: "terzi",
};
export function shopTrade(id: string): string | undefined {
  return other[id] ?? DUKKAN?.[id]?.[0] ?? common[id.slice(id.lastIndexOf(".") + 1)];
}
const cityTrim: Record<string, Ink> = { istanbul: hex("#167779"), ankara: hex("#973e43"), izmir: hex("#2175b0"), varsova: hex("#506298") };
const art = new Map<string, Fit>();

function assemble(k: string, city: string): Fit {
  const key = city + "." + k, cached = art.get(key);
  if (cached) return cached;
  const back = new Pix(62, 32), desk = new Pix(42, 25), side = new Pix(22, 28), pl = city === "varsova";
  const accent = cityTrim[city] ?? c.teal;
  const fit = { k, back, desk, side, accent, pl };
  if (k !== "berber" && k !== "saglik") {
    block(desk, 1, 9, 40, 7, 8, accent);
    planks(desk, 2, 10, 38, 5, pl ? c.wood : c.cream, 6, false);
    desk.r(2, 17, 37, 1, lt(accent)).r(2, 22, 37, 1, dk(accent));
    for (const x of [4, 21, 36]) desk.r(x, 18, 1, 4, dk(accent));
  }
  if (["firin", "bakkal", "lokanta", "cay", "baharat", "seker", "tursu"].includes(k)) foodFit(fit);
  else if (["kitap", "okuma", "plak", "calgi", "kagit", "baski", "buro", "hirdavat", "tamir", "saat", "sanayi", "bisiklet", "sube"].includes(k)) toolsFit(fit);
  else if (["kort", "pota", "sahne", "saglik", "eczane", "terzi", "berber", "dondurma", "kebap"].includes(k)) serviceFit(fit);
  else craftFit(fit);
  for (const sprite of [back, desk, side]) sprite.line(OUT);
  art.set(key, fit);
  return fit;
}

/** The three pieces of a trade as they are drawn, for a picture of a room one does not walk into (ui/street/iceri.ts). */
export const donanim = (k: string, city: string): { back: Pix; desk: Pix; side: Pix; accent: Ink } => assemble(k, city);
export function fitting(k: string, a: number, city: string): Made {
  const { back, desk, side } = assemble(k, city);
  // 203–204 form the counter, 205 is the side fixture, 206 uses aisle(), 207 is a freestanding tool.
  if (a === 207) return serviceTools(k, cityTrim[city] ?? c.teal);
  if (a === FIT.side) return { g: side, ox: -1, oy: 15 - side.h };
  const till = a >= FIT.till, src = till ? desk : back, i = a - (till ? FIT.till : FIT.wall);
  // Keep the two outline pixels only at the outer edges of the joined cells.
  const left = i === 0 ? 1 : 0, right = i === (till ? 1 : 2) ? 1 : 0;
  const g = new Pix(20 + left + right, src.h).put(src, left - 1 - 20 * i, 0);
  return { g, ox: -left, oy: 15 - g.h };
}

function foodFit({ k, back, desk, side, pl, accent }: Fit): void {
  const b = back, d = desk, s = side, iron = c.iron, white = c.white, rim = c.cream, oak = pl ? hex("#95594e") : c.wood,
    dark = c.dark, copper = hex("#da7544"), honey = hex("#ec9c39"), rye = hex("#aa5329"), tea = hex("#ac331a");
  const shelf = (x: number, y: number, w: number, metal = false) => {
    b.r(x, y, w, 2, metal ? c.steel : oak).r(x, y, w, 1, metal ? white : lt(oak, 1.6)).r(x, y + 2, w, 1, dark);
  };
  const loaf = (g: Pix, x: number, y: number) => {
    g.e(x, y, 5, 2.6, rye).e(x - 0.5, y - 1, 4.4, 1.9, pl ? copper : honey);
    for (const a of [-2, 1]) g.l(x + a, y - 1, x + a + 1, y - 3, rim);
  };
  const cup = (g: Pix, x: number, y: number) => {
    g.e(x, y, 4, 1.4, white).e(x + 2, y - 2, 1.7, 1.5, white).r(x - 2, y - 4, 4, 4, pl ? rim : c.glass)
      .r(x - 2, y - 4, 4, 1, pl ? dark : tea).r(x - 1, y - 3, 2, 2, pl ? white : tea);
  };
  const steam = (g: Pix, x: number, y: number) => {
    g.l(x, y, x + 1, y - 2, white).l(x + 1, y - 2, x - 1, y - 4, rim).p(x, y - 5, white);
  };
  const scale = () => {
    d.r(28, 11, 12, 3, iron).r(29, 11, 10, 1, accent).e(34, 8, 4, 4, iron).e(34, 8, 3, 3, white)
      .l(34, 8, 35, 6, c.red).r(28, 3, 12, 2, c.steel).r(29, 3, 10, 1, white);
  };
  const jar = (g: Pix, x: number, y: number, colour: Ink) => {
    g.r(x - 4, y - 7, 8, 8, c.glass).r(x - 3, y - 6, 6, 6, colour).r(x - 3, y - 8, 6, 1, rim)
      .r(x - 3, y - 9, 6, 2, pl ? c.red : honey).r(x - 3, y - 7, 2, 1, white).r(x - 4, y - 5, 1, 4, white);
    for (const a of [-2, 1]) g.r(x + a, y + (a < 0 ? -4 : -6), 1, 3, lt(colour, 1.8));
  };
  block(b, 1, 1, 60, 2, 28, dk(accent, 1.7));
  b.r(3, 4, 56, 24, pl ? hex("#393452") : hex("#492931"));
  if (k === "firin") {
    // A stepped brick arch, embers in the mouth and a long peel against the jamb.
    b.r(2, 3, 34, 26, pl ? c.stone : hex("#c77c51"));
    for (let y = 5; y < 29; y += 4) {
      b.r(2, y, 34, 1, dk(rye));
      for (let x = 5 + y % 8; x <= 35; x += 8) b.r(x, y + 1, 1, 3, dk(rye));
    }
    b.e(18, 17, 14, 13, dk(rye)).e(18, 17, 13, 12, c.stone);
    for (let i = -3; i <= 3; i++) b.l(18 + i * 4, 5 + i * i, 18 + i * 3, 9 + i * i, c.woodD);
    b.e(18, 18, 10, 10, dark).r(8, 17, 20, 6, dark).e(18, 19, 9, 6, tea);
    for (const x of [12, 16, 20, 23]) {
      const h = x === 16 ? 11 : x === 23 ? 9 : 6;
      for (let j = 0; j < h; j++) b.r(x + (j > 5 ? 1 : 0), 21 - j, 1 + Math.floor((h - j) / 3), 1, j < 4 ? c.gold : c.orange);
      b.r(x, 22, 3, 2, rye).p(x, 22, rim);
    }
    block(b, 3, 24, 29, 2, 3, c.stone);
    b.l(39, 3, 33, 20, rim).l(40, 3, 34, 20, oak).e(33, 22, 4, 5, oak).e(32, 21, 3, 4, lt(oak, 1.2));
    for (const y of [10, 18, 26]) {
      shelf(38, y, 22, true);
      for (const x of [44, 54]) loaf(b, x, y - 3);
    }
    d.r(2, 10, 25, 12, c.glass).r(3, 11, 23, 10, dk(iron)).r(3, 12, 23, 1, white);
    loaf(d, 10, 17); loaf(d, 20, 17);
    d.l(4, 15, 7, 12, white).l(21, 20, 25, 16, c.glass);
    scale();
    s.e(8, 15, 6, 9, c.stone).e(7, 14, 5, 8, rim).r(5, 5, 6, 4, rim).r(4, 8, 8, 2, oak)
      .r(7, 11, 1, 5, honey).l(5, 11, 7, 13, honey).l(9, 11, 7, 13, honey);
    block(s, 4, 16, 16, 6, 4, oak);
    s.r(6, 17, 12, 4, c.woodD).e(10, 19, 3, 2, white).e(15, 19, 3, 2, rim);
  } else if (k === "lokanta") {
    // Extraction hood over enamel stockpots and a chalk menu in the milk bar.
    b.r(4, 4, 34, 18, dk(c.steel));
    for (let y = 6; y < 20; y += 4) b.r(4, y, 34, 1, c.steel);
    b.r(13, 1, 15, 4, c.steel);
    for (let i = 0; i < 6; i++) b.r(11 - i, 3 + i, 19 + i * 2, 1, i < 2 ? white : c.steel);
    b.r(4, 9, 33, 2, iron).r(7, 10, 27, 1, rim).r(3, 23, 36, 6, c.steel).r(3, 22, 36, 2, dark);
    for (const x of [12, 29]) {
      b.r(x - 7, 16, 14, 2, iron).r(x - 5, 15, 10, 7, x === 12 ? c.red : accent)
        .r(x - 5, 15, 10, 1, white).r(x - 4, 16, 2, 5, rim).r(x - 3, 22, 7, 1, c.glass)
        .p(x - 3, 26, c.red).r(x, 25, 3, 2, iron);
    }
    steam(b, 11, 14); b.e(29, 14, 6, 1.5, white).r(27, 12, 4, 2, iron);
    if (pl) {
      block(b, 39, 3, 20, 2, 18, oak);
      b.r(41, 5, 16, 14, hex("#164035"));
      for (let i = 0; i < 4; i++) b.r(42, 6 + 3 * i, 6 + i % 3, 1, rim).r(53, 6 + 3 * i, 3, 2, c.gold);
      for (const y of [22, 24, 26]) b.r(41, y, 16, 1, c.glass);
    } else {
      for (const y of [13, 26]) {
        shelf(40, y, 19);
        for (const x of [45, 54]) for (const t of [2, 4, 6]) b.e(x, y - t, 4, 1.4, white).r(x - 3, y - t, 6, 1, c.steel);
      }
    }
    d.r(2, 9, 38, 8, iron);
    for (const [i, col] of [c.red, honey, c.green, rim].entries()) {
      const x = 3 + i * 9;
      d.r(x, 9, 8, 7, white).r(x + 1, 10, 6, 5, col).r(x + 2, 11, 2, 1, lt(col, 2)).p(x + 5, 13, dk(col));
    }
    steam(d, 23, 8); steam(d, 32, 9);
    d.l(35, 12, 39, 6, iron).e(34, 12, 2, 1.5, c.steel);
    for (const x of [5, 16]) s.r(x, 16, 2, 10, c.woodD);
    block(s, 2, 9, 18, 8, 4, pl ? c.steel : c.red);
    if (pl) s.r(4, 10, 14, 6, c.teal);
    else for (let y = 10; y <= 18; y += 2) for (let x = 3 + y % 4; x < 19; x += 4) s.r(x, y, 2, 2, white);
    s.e(9, 13, 4, 3, white).e(9, 13, 2, 1.6, honey).r(15, 10, 1, 6, iron);
  } else if (k === "bakkal") {
    block(b, 2, 2, 17, 3, 25, white);
    b.r(3, 3, 15, 2, c.blue).r(4, 6, 13, 20, c.glass).r(16, 12, 1, 6, iron);
    for (const y of [12, 19, 26]) {
      for (const x of [5, 9, 13]) b.r(x, y - 4, 3, 5, white).r(x + 1, y - 5, 1, 1, accent).r(x, y - 2, 3, 1, c.blue);
      b.r(4, y, 12, 1, iron);
    }
    for (const y of [10, 18, 26]) {
      shelf(20, y, 39);
      for (let i = 0; i < 6; i++) {
        const x = 21 + 4 * i, col = [c.red, c.gold, c.green, c.orange, accent][(i + y) % 5];
        b.r(x, y - 5, 3, 5, col).r(x, y - 3, 3, 1, rim).p(x, y - 5, white);
      }
      loaf(b, 52, y - 3);
    }
    d.r(25, 3, 12, 6, iron).r(27, 4, 8, 3, hex("#06423e")).r(28, 5, 6, 1, hex("#70ff91"));
    block(d, 24, 9, 15, 5, 3, c.steel);
    for (let i = 0; i < 4; i++) d.r(26 + i * 3, 10, 2, 1, iron).r(26 + i * 3, 12, 2, 1, i === 3 ? c.red : iron);
    for (const x of [5, 10, 15]) d.r(x, 10, 4, 3, x === 5 ? c.pink : c.teal).r(x, 11, 3, 1, white).r(x, 17, 3, 4, dark).r(x, 17, 3, 1, c.gold);
    s.e(8, 13, 6, 8, dk(c.blue)).r(5, 3, 6, 5, c.glass).r(5, 2, 6, 2, c.blue).r(4, 8, 8, 6, c.glass).r(5, 7, 2, 6, white);
    block(s, 2, 16, 18, 6, 4, oak);
    s.r(3, 16, 16, 6, c.woodD).r(4, 23, 12, 1, dk(oak));
    for (const y of [16, 20]) for (const x of [6, 11, 16]) s.e(x, y, 2.5, 2, y === 16 ? c.leaf : c.red).p(x - 1, y - 1, rim);
  } else if (k === "cay") {
    if (pl) {
      block(b, 4, 5, 26, 5, 17, c.red);
      b.r(6, 12, 21, 12, iron).r(6, 24, 21, 2, c.steel).r(6, 7, 21, 3, dark);
      for (const x of [11, 21]) {
        b.r(x - 2, 12, 5, 3, c.steel).r(x + 2, 12, 5, 1, dark).r(x, 15, 1, 4, oak).p(x, 8, c.green);
        cup(b, x, 23); cup(b, x, 5);
      }
      b.r(34, 6, 24, 21, c.glass).r(35, 8, 22, 18, iron);
      for (const y of [15, 24]) {
        shelf(34, y, 24, true);
        for (const x of [36, 43, 50]) b.r(x, y - 5, 6, 5, honey).r(x, y - 4, 6, 1, c.pink).r(x, y - 6, 6, 2, rim).p(x + 2, y - 7, c.red);
      }
      b.l(35, 14, 41, 8, white).l(49, 25, 55, 19, c.glass);
    } else {
      // Copper samovar with a teapot on its lid and a tap at the shoulder.
      b.e(16, 16, 11, 10, copper).r(7, 11, 18, 11, honey).r(9, 12, 3, 10, rim)
        .e(16, 10, 10, 3, copper).r(11, 24, 10, 3, copper).r(8, 27, 16, 2, c.gold)
        .e(16, 6, 6, 4, c.steel).l(11, 6, 7, 3, white).r(21, 4, 4, 3, c.steel).r(13, 2, 6, 1, white)
        .r(24, 16, 7, 2, iron).r(29, 17, 2, 3, c.steel).r(27, 14, 1, 3, white);
      for (const y of [13, 25]) {
        shelf(33, y, 26);
        for (const x of [38, 46, 54]) cup(b, x, y - 1);
      }
    }
    d.e(28, 11, 11, 4, iron).e(28, 10, 10, 3, c.steel);
    cup(d, 24, 11); cup(d, 32, 11); steam(d, 26, 7);
    s.r(9, 16, 3, 8, c.woodD).r(5, 23, 11, 2, oak).e(10, 14, 9, 5, c.woodD).e(10, 12, 9, 5, oak);
    cup(s, 9, 13);
    s.r(14, 20, 2, 6, c.woodD).r(19, 20, 2, 6, c.woodD).r(13, 18, 8, 3, accent);
  } else if (k === "baharat" || k === "tursu" || k === "seker") {
    const spice = k === "baharat", pickle = k === "tursu";
    const colours = spice ? [c.red, c.gold, c.leaf, c.orange, rye] : pickle ? [c.leaf, honey, c.green, tea, c.leaf] : [c.pink, c.violet, c.glass, c.red, c.gold];
    for (const [i, col] of colours.entries()) jar(b, 10 * i + 11, 13, col);
    shelf(4, 14, 54);
    scale();
    // A folded paper cone on the counter.
    for (let j = 0; j < 6; j++) d.r(18 + (j >> 1), 7 + j, 7 - j, 1, rim);
    d.e(21, 7, 4, 1.5, colours[0]);
    if (spice) {
      for (const [i, col] of colours.entries()) {
        const x = 11 + i * 10;
        b.e(x, 23, 5, 6, c.stone).e(x, 21, 5, 2, rim);
        for (let j = 0; j < 5; j++) b.r(x - j, 17 + j, 1 + j * 2, 1, col).p(x - j, 17 + j, lt(col, 2));
      }
      s.e(11, 18, 9, 8, c.stone).e(11, 14, 9, 5, rim).e(11, 14, 8, 4, c.red).e(10, 12, 6, 4, copper)
        .l(11, 12, 17, 2, iron).e(11, 12, 3, 2, white).r(5, 20, 12, 2, accent);
    } else if (pickle) {
      for (const x of [11, 25, 39, 53]) {
        b.r(x - 6, 18, 12, 11, oak).e(x, 19, 6, 2, c.green);
        for (const y of [21, 26]) b.r(x - 6, y, 12, 2, iron);
        b.r(x - 3, 17, 2, 3, c.leaf).r(x + 1, 18, 3, 1, c.gold);
      }
      s.e(11, 17, 9, 10, c.glass).r(4, 10, 14, 12, hex("#779735")).r(4, 4, 14, 5, c.red).r(5, 5, 12, 1, rim);
      for (let i = 0; i < 5; i++) s.l(6 + i * 2, 18 + i % 3, 9 + i * 2, 11 + i % 3, i % 2 ? c.gold : dk(c.green));
      s.r(5, 10, 1, 10, white);
    } else {
      for (const [i, col] of colours.entries()) {
        const x = 11 + i * 10;
        b.r(x, 20, 1, 8, rim).e(x, 21, 4, 4, col).e(x, 21, 2, 2, white).p(x, 21, c.pink);
      }
      s.e(11, 20, 9, 6, copper).e(11, 16, 9, 4, honey).e(11, 16, 7, 3, tea).r(5, 20, 2, 3, rim);
      for (const x of [7, 14]) s.r(x, 6, 1, 10, rim).e(x, 6, 4, 4, c.pink).e(x, 6, 2, 2, white).p(x, 6, c.red);
    }
    d.r(4, 11, 10, 3, oak).r(6, 14, 1, 3, c.woodD).r(11, 14, 1, 3, c.woodD);
  }
}
function toolsFit({ k, back, desk, side, accent }: Fit): void {
  const { wood, woodD, cream, white, gold, dark, glass, steel, iron, red, teal, orange } = c;
  const inks = [red, accent, teal, c.violet, gold, c.blue, c.clay, c.green];
  const panel = (ink: Ink, rim: Ink): void => {
    block(back, 1, 1, 60, 2, 28, rim);
    back.r(3, 4, 56, 24, ink).r(3, 4, 56, 1, dk(ink)).r(2, 28, 58, 1, lt(rim));
  };
  const openBook = (g: Pix, x: number, y: number): void => {
    g.r(x - 7, y, 15, 6, dk(red)).r(x - 6, y - 1, 13, 6, cream).r(x, y, 1, 5, c.stone);
    for (const u of [x - 5, x + 2]) g.r(u, y + 1, 4, 1, iron).r(u, y + 3, 3, 1, steel);
  };
  const ladder = (x: number): void => {
    for (let i = 0; i < 6; i++) back.r(x - i, 7 + 4 * i, 9, 2, lt(wood));
    for (const u of [x, x + 8]) {
      back.l(u, 5, u - 6, 30, woodD).l(u + 1, 5, u - 5, 30, cream);
      back.p(u, 5, steel);
    }
  };
  if (k === "kitap" || k === "okuma") {
    const reading = k === "okuma";
    panel(dk(woodD, 2), reading ? accent : wood);
    for (const y of [11, 19, 27]) {
      for (let x = 4; x < 57; x += 3) {
        if (reading && x > 18 && x < 43) continue;
        const i = (x * 3 + (y >> 2)) % 8, h = 4 + i % 3;
        back.r(x, y - h, 2, h, inks[i]).p(x, y - h, cream).p(x + 1, y - 2, lt(inks[i]));
      }
      back.r(3, y, 56, 1, lt(wood));
    }
    if (reading) {
      back.r(19, 4, 24, 24, woodD).r(21, 5, 20, 20, glass).r(21, 16, 20, 9, dk(teal));
      back.e(36, 10, 3, 3, cream).r(30, 5, 2, 20, white).r(21, 14, 20, 1, white);
      back.r(17, 4, 5, 22, dk(red)).r(40, 4, 5, 22, dk(red)).r(17, 16, 5, 2, gold).r(40, 16, 5, 2, gold);
      planks(desk, 2, 9, 38, 8, wood, 4);
      openBook(desk, 11, 11);
      openBook(desk, 31, 11);
      desk.e(21, 14, 4, 2, woodD).r(20, 6, 2, 8, gold).e(21, 6, 6, 3, c.green).r(16, 7, 10, 2, cream);
      ladder(10);
    } else {
      ladder(47);
      openBook(desk, 12, 10);
      for (let i = 0; i < 4; i++) {
        const x = 22 + i % 3, y = 11 - 3 * i;
        desk.r(x, y, 14, 3, inks[i]).r(x + 2, y + 1, 11, 1, cream);
      }
    }
    // Club chair, with a standing lamp behind the right arm.
    side.r(16, 6, 1, 18, gold).e(16, 6, 4, 3, orange).r(12, 6, 8, 3, cream);
    const cloth = reading ? teal : red;
    block(side, 3, 11, 12, 2, 14, dk(cloth));
    side.r(4, 12, 10, 7, cloth).p(7, 15, gold).p(11, 15, gold).r(4, 20, 11, 3, lt(cloth));
    for (const u of [1, 14]) block(side, u, 17, 3, 4, 5, cloth);
  } else if (k === "plak" || k === "calgi") {
    panel(dk(accent, 4), wood);
    const vinyl = (g: Pix, x: number, y: number, r: number, label: Ink): void => {
      g.e(x, y, r, r, dark).e(x, y, r - 2, r - 2, iron).e(x, y, 2, 2, label).p(x, y, white).l(x - r + 1, y - 2, x - 2, y - r + 1, steel);
    };
    if (k === "plak") {
      for (let i = 0; i < 4; i++) {
        const x = 4 + 14 * i;
        back.r(x, 5, 12, 12, inks[i]).r(x, 5, 9, 1, cream);
        vinyl(back, x + 6, 11, 5, gold);
        for (let j = 0; j < 4; j++) back.r(x, 18 + 2 * j, 12, 2, inks[i + j]).p(x + 1, 18 + 2 * j, white);
        back.r(x, 24, 12, 4, wood).r(x + 4, 25, 4, 1, dark);
      }
      block(side, 2, 5, 18, 3, 18, woodD);
      side.r(4, 8, 14, 16, dark).e(11, 12, 3, 3, steel).e(11, 12, 2, 2, dark).e(11, 19, 5, 5, iron).e(11, 19, 2, 2, gold);
    } else {
      // Long-necked lute, dreadnought, violin and bow.
      for (const x of [12, 30, 47]) {
        const violin = x === 47, ink = violin ? c.clay : x === 12 ? orange : gold;
        back.r(x - 1, 6, 3, 13, wood).r(x - 2, 5, 5, 4, woodD).p(x - 2, 6, cream).p(x + 2, 8, cream);
        if (x !== 12) back.e(x, 17, 4, 4, ink);
        back.e(x, 22, violin ? 4 : 6, 5, ink).e(x, 19, 2, 2, dark).r(x, 7, 1, 17, cream).r(x - 2, 24, 5, 1, woodD);
        back.p(x - 3, 20, cream).p(x - 1, 12, gold);
      }
      back.l(56, 5, 53, 26, cream).l(57, 5, 54, 26, wood);
      side.r(11, 10, 2, 15, iron).l(12, 21, 6, 26, iron).l(12, 21, 18, 26, iron).r(4, 4, 16, 11, dark);
      openBook(side, 11, 7);
      side.r(2, 20, 2, 6, woodD).r(8, 20, 2, 6, woodD).e(6, 19, 5, 2, red);
    }
    block(desk, 21, 2, 18, 12, 2, steel);
    vinyl(desk, 29, 8, 6, red);
    desk.r(36, 4, 2, 6, dark).l(36, 9, 33, 12, dark).p(37, 13, red);
    desk.l(7, 13, 8, 10, dark).r(8, 9, 8, 2, dark).r(15, 10, 2, 5, dark).r(6, 12, 3, 4, iron).r(14, 12, 3, 4, iron);
  } else if (k === "kagit" || k === "baski" || k === "buro") {
    const press = k === "baski", office = k === "buro";
    panel(iron, office ? wood : accent);
    for (let x = 4; x < 30; x += 4) {
      back.r(x, 6, 3, 10, inks[(x >> 2) % 8]).r(x, 7, 3, 4, white).p(x + 1, 14, dark);
    }
    back.r(3, 16, 29, 2, steel);
    for (let j = 0; j < 3; j++) {
      const y = 19 + 3 * j;
      back.r(4, y, 11, 3, cream).r(17, y, 12, 3, white).r(4, y, 11, 1, inks[j]).r(17, y, 12, 1, inks[6 - j]);
    }
    if (office) {
      // A noticeboard, date pad, blotter and round rubber stamp.
      back.r(32, 4, 26, 23, wood).r(34, 6, 11, 11, white).r(34, 6, 11, 3, red);
      for (let x = 36; x <= 42; x += 3) for (const y of [11, 14]) back.r(x, y, 2, 1, iron);
      back.r(48, 9, 8, 13, cream).p(52, 9, red).r(49, 12, 6, 1, iron).r(49, 14, 6, 1, iron).r(49, 16, 4, 1, iron);
      back.r(37, 19, 7, 6, gold).p(40, 19, red);
      desk.r(4, 10, 17, 6, dk(teal)).r(5, 10, 12, 5, white).r(6, 11, 6, 1, steel).e(14, 13, 2, 2, red).p(14, 13, cream);
      desk.r(23, 10, 6, 5, iron).r(24, 11, 4, 3, dk(red)).e(34, 12, 5, 2, dark).r(33, 6, 2, 6, woodD).e(34, 5, 3, 3, red).p(33, 4, cream);
      block(side, 3, 3, 16, 3, 20, steel);
      for (const y of [7, 13, 19]) {
        block(side, 4, y, 13, 1, 5, dk(steel));
        side.r(8, y + 2, 5, 2, cream).r(9, y + 4, 3, 1, dark);
      }
    } else {
      // The poster rail and the guillotine table.
      back.r(32, 5, 26, 2, steel);
      for (const x of [33, 46]) {
        back.r(x, 7, 11, 17, white).r(x + 1, 8, 9, 11, press ? c.pink : c.blue).e(x + 5, 12, 3, 3, gold);
        back.l(x + 1, 18, x + 9, 10, teal).r(x + 1, 21, 9, 1, iron).r(x + 4, 5, 3, 3, dark);
      }
      side.r(3, 19, 2, 7, iron).r(17, 19, 2, 7, iron);
      block(side, 1, 9, 20, 10, 3, dk(teal));
      side.r(4, 10, 12, 8, cream).l(16, 17, 20, 4, steel).r(18, 2, 3, 6, red);
      for (let x = 3; x < 15; x += 3) side.p(x, 19, gold);
      if (press) {
        block(desk, 19, 4, 20, 4, 9, dk(teal));
        desk.r(21, 7, 15, 6, dark).r(22, 9, 13, 2, steel).r(23, 12, 11, 5, white).r(24, 13, 6, 3, c.pink).e(37, 9, 3, 3, iron).p(37, 9, cream);
        for (const [x, ink] of [[5, glass], [10, c.pink], [15, gold], [20, dark]]) desk.r(x, 10, 4, 5, ink).r(x, 10, 4, 1, white);
      } else {
        block(desk, 21, 3, 18, 4, 10, steel);
        desk.r(23, 1, 14, 3, white).r(21, 6, 18, 1, iron).r(33, 8, 4, 2, teal).r(23, 11, 13, 3, dark).r(25, 12, 9, 5, white).r(26, 14, 6, 1, steel);
        for (let i = 0; i < 5; i++) desk.l(4 + i * 2, 9, 8 + i * 2, 14, inks[i]);
      }
    }
  } else if (k === "hirdavat") {
    panel(dark, wood);
    for (let j = 0; j < 5; j++) for (let i = 0; i < 8; i++) {
      const x = 3 + i * 5, y = 4 + 5 * j;
      back.r(x, y, 4, 4, j % 2 ? woodD : dk(accent)).r(x, y, 4, 1, lt(wood)).r(x + 1, y + 2, 2, 1, cream);
    }
    back.r(43, 4, 16, 24, dk(steel, 2)).r(46, 9, 2, 15, wood).r(44, 7, 7, 4, steel).r(52, 8, 2, 12, steel).r(51, 17, 4, 8, red);
    ladder(11);
    block(desk, 21, 11, 16, 2, 3, teal);
    desk.e(29, 9, 5, 5, iron).e(29, 9, 4, 4, cream).l(29, 10, 31, 7, red).r(21, 3, 16, 2, steel).r(23, 5, 12, 1, dark);
    for (const x of [5, 10, 15]) desk.e(x, 12, 2, 2, steel).p(x, 12, dark);
    side.r(4, 11, 14, 14, accent).e(11, 24, 7, 2, dk(accent)).e(11, 11, 8, 3, steel).e(11, 11, 6, 2, dark);
    side.l(4, 12, 8, 4, iron).l(18, 12, 14, 4, iron).r(8, 3, 7, 2, wood).r(6, 15, 2, 7, cream);
  } else if (k === "tamir" || k === "saat" || k === "sanayi") {
    const clock = (g: Pix, x: number, y: number, r: number): void => {
      g.e(x, y, r, r, woodD).e(x, y, r - 1, r - 1, gold).e(x, y, r - 2, r - 2, cream);
      g.l(x, y, x - 2, y - 2, dark).l(x, y, x + r - 3, y - 1, dark).p(x, y, red);
    };
    const lathe = k === "sanayi", watch = k === "saat";
    panel(watch ? dk(teal, 2) : iron, lathe ? steel : accent);
    if (watch) {
      clock(back, 31, 16, 12);
      for (const x of [11, 51]) {
        back.r(x - 4, 11, 8, 16, woodD).r(x - 2, 14, 4, 11, dark).r(x, 15, 1, 7, gold).e(x, 22, 2, 2, gold);
        clock(back, x, 11, 7);
      }
      side.r(4, 7, 14, 19, woodD).r(6, 11, 10, 12, wood).r(10, 13, 1, 8, gold).e(11, 21, 3, 3, gold);
      clock(side, 11, 9, 8);
      desk.r(10, 9, 3, 7, woodD).e(11, 12, 3, 3, gold).e(11, 12, 2, 2, white).p(11, 12, dark);
    } else {
      // Parts drawers open under the bench.
      for (const y of [10, 18]) {
        block(side, 2, y, 18, 5, 4, dk(accent));
        side.r(4, y + 1, 13, 3, iron).r(9, y + 6, 4, 1, white);
        for (let x = 5; x < 17; x += 3) side.p(x, y + 2, steel).p(x + 1, y + 1, gold);
      }
      if (lathe) {
        for (const x of [10, 30, 50]) {
          back.r(x - 6, 7, 12, 17, c.clay);
          for (let y = 8; y < 24; y += 2) back.r(x - 6, y, 12, 1, orange).r(x - 4, y, 2, 1, gold);
          for (const y of [5, 24]) back.r(x - 8, y, 16, 3, steel).r(x - 8, y, 16, 1, white);
        }
        desk.r(5, 11, 32, 3, iron).r(14, 9, 19, 2, steel).r(18, 8, 8, 3, orange);
        block(desk, 29, 3, 10, 3, 10, teal);
        desk.r(26, 6, 4, 7, steel).r(30, 8, 3, 2, gold).p(35, 8, red).e(13, 12, 4, 4, dark).e(13, 12, 2, 2, steel);
        for (let i = 0; i < 8; i++) side.p(1 + i * 2, 25 + i % 2, orange);
      } else {
        for (const y of [6, 18]) for (const x of [4, 22, 40]) {
          back.r(x + 3, y - 2, 9, 3, steel).r(x + 4, y - 1, 7, 1, iron);
          block(back, x, y, 16, 1, 9, x === 22 ? c.red : wood);
          back.e(x + 5, y + 5, 4, 4, dark).e(x + 5, y + 5, 2, 2, iron).r(x + 10, y + 2, 4, 2, gold).p(x + 10, y + 6, white).p(x + 13, y + 6, steel);
        }
        desk.r(5, 10, 12, 5, dk(c.green)).r(7, 11, 5, 3, dark).r(13, 11, 2, 1, gold);
        desk.l(14, 12, 22, 9, steel).l(19, 10, 25, 8, red).l(19, 9, 25, 7, red);
      }
    }
    if (!lathe) {
      desk.e(28, 7, 6, 6, iron).e(28, 7, 4, 4, glass).l(25, 7, 28, 4, white);
      desk.l(32, 10, 37, 15, dark).l(33, 10, 38, 15, woodD);
    }
  } else if (k === "bisiklet") {
    panel(dk(accent, 2), iron);
    const wheel = (x: number, y: number, r: number): void => {
      back.e(x, y, r, r, dark).e(x, y, r - 1, r - 1, steel).e(x, y, r - 2, r - 2, dk(accent, 3));
      back.l(x - r + 2, y, x + r - 2, y, steel).l(x, y - r + 2, x, y + r - 2, steel).p(x, y, gold);
    };
    for (const x of [11, 51]) {
      back.r(x, 2, 1, 5, cream);
      wheel(x, 11, 7);
    }
    back.r(30, 13, 2, 15, iron).r(25, 26, 12, 2, steel);
    wheel(20, 20, 8);
    wheel(42, 20, 8);
    for (let d = 0; d < 2; d++) {
      back.l(20, 20 + d, 26, 10 + d, orange).l(26, 10 + d, 37, 10 + d, gold).l(26, 10 + d, 30, 20 + d, gold);
      back.l(37, 10 + d, 30, 20 + d, orange).l(42, 20 + d, 36, 7 + d, gold).l(20, 20 + d, 30, 20 + d, orange);
    }
    back.r(22, 7, 7, 2, dark).r(35, 6, 6, 2, white).e(30, 20, 2, 2, dark).p(30, 20, cream);
    for (const x of [19, 25, 31]) desk.r(x, 6, 2, 8, steel).r(x - 1, 4, 4, 4, steel).r(x, 4, 2, 2, iron).r(x, 11, 2, 4, red);
    side.r(6, 24, 13, 2, iron).r(10, 10, 4, 14, red).r(11, 10, 1, 12, orange).r(11, 4, 2, 6, steel).r(7, 3, 10, 2, dark);
    side.l(11, 23, 3, 16, dark).r(3, 12, 1, 5, dark).r(2, 11, 3, 2, steel);
  } else if (k === "sube") {
    panel(iron, accent);
    for (const y of [15, 27]) {
      for (const x of [4, 18, 32, 46]) {
        const h = 6 + (x + y) % 5;
        block(back, x, y - h, 12, 2, h - 2, x === 18 ? wood : lt(wood));
        back.r(x + 5, y - h, 2, h, cream).r(x + 1, y - 4, 3, 2, white).p(x + 1, y - 4, dark);
      }
      back.r(3, y, 56, 1, steel);
    }
    desk.r(23, 1, 15, 10, dark).r(24, 2, 13, 7, dk(accent)).r(25, 3, 8, 1, white).r(25, 5, 5, 1, glass).r(29, 11, 3, 2, iron);
    desk.r(24, 13, 13, 2, steel).r(5, 9, 10, 7, cream).r(6, 11, 7, 1, steel).r(6, 13, 5, 1, steel).p(13, 14, red);
    for (const x of [1, 11]) {
      side.r(x + 2, 18, 2, 8, iron).r(x + 6, 18, 2, 8, iron);
      block(side, x, 9, 9, 2, 8, accent);
      block(side, x, 17, 9, 5, 2, dk(accent));
    }
  }
}
function craftFit({ k, back, desk, side, accent }: Fit): void {
  const g = back, d = desk, s = side, { white, cream, steel, teal, orange, pink, blue, red, green, gold, violet, dark, iron, glass, clay } = c;
  const cloth = [red, gold, teal, violet, pink, blue, orange, cream], timber = dk(accent, 1.6);
  block(g, 1, 1, 60, 3, 27, timber);
  g.r(3, 5, 56, 22, dk(accent, 4)).r(2, 27, 58, 1, lt(accent, 2));
  const shelf = (y: number) => g.r(2, y, 58, 2, timber).r(2, y, 58, 1, lt(accent, 2));
  const scissors = () => {
    d.l(25, 8, 33, 13, white).l(25, 14, 33, 9, steel).p(29, 11, dark);
    for (const y of [9, 13]) d.e(34, y, 2, 2, red).p(34, y, dark);
  };
  const cushion = (ink: Ink) => {
    s.e(11, 22, 10, 5, dk(ink, 2)).e(11, 20, 10, 5, ink).e(11, 19, 8, 3, lt(ink)).p(10, 19, dk(ink, 2));
    for (const x of [3, 6, 9, 12, 15, 18]) s.p(x, x === 3 || x === 18 ? 22 : 24, gold);
  };
  if (k === "hali") {
    // Kilims suspended by their fringe, folded pile and a runner rolled open for inspection.
    for (let i = 0; i < 3; i++) {
      const x = i * 18 + 5, hue = [red, blue, teal][i];
      g.r(x, 4, 16, 21, hue).r(x + 1, 5, 14, 19, gold).r(x + 2, 6, 12, 17, dk(hue, 2));
      for (let u = 0; u < 16; u += 2) g.r(x + u, 25, 1, 2, cream);
      for (let j = -6; j <= 6; j++) {
        const w = 5 - Math.round(Math.abs(j) * 0.8);
        g.r(x + 7 - w, 14 + j, 2 * w + 2, 1, w % 2 ? hue : cream);
      }
      g.r(x + 6, 13, 4, 3, gold);
    }
    d.r(23, 9, 15, 13, dk(red)).r(24, 9, 13, 11, cream).r(25, 10, 11, 9, red).r(28, 12, 5, 5, blue).p(30, 14, gold);
    d.r(22, 6, 17, 5, dk(red)).r(22, 7, 17, 1, pink).e(38, 8, 2, 3, cream).p(38, 8, dark);
    cushion(clay);
    for (let i = 0; i < 4; i++) {
      const y = 15 - i * 3;
      s.r(2 + i % 2, y, 17, 3, cloth[i]).r(3, y, 14, 1, lt(cloth[i], 2)).r(16, y + 1, 3, 1, cream);
    }
    return;
  }
  if (k === "elisi" || k === "ev") {
    const pot = (p: Pix, x: number, y: number, metal: Ink) => {
      p.r(x - 7, y - 4, 14, 2, dk(metal)).r(x - 5, y - 5, 10, 6, metal).e(x, y, 5, 2, metal)
        .r(x - 4, y - 4, 2, 4, lt(metal, 3)).r(x + 3, y - 4, 2, 5, dk(metal))
        .e(x, y - 5, 6, 2, lt(metal)).r(x - 1, y - 8, 2, 2, dark);
    };
    if (k === "elisi") {
      for (const x of [12, 48]) {
        g.r(x - 8, 6, 17, 18, c.wood).r(x - 7, 7, 15, 16, gold).r(x - 6, 8, 13, 14, dark);
        g.e(x + 0.5, 15, 6, 6, white).e(x + 0.5, 15, 5, 5, blue).e(x + 0.5, 15, 4, 4, cream);
        g.r(x - 3, 14, 7, 2, teal).r(x, 12, 1, 6, blue).e(x + 0.5, 15, 2, 2, red);
      }
      g.r(28, 6, 5, 6, clay).e(31, 13, 6, 4, clay).r(27, 6, 7, 1, orange).r(28, 10, 1, 5, cream);
      shelf(17);
      pot(g, 31, 25, clay);
      pot(d, 31, 12, clay);
      d.l(9, 14, 17, 10, c.woodD).l(14, 9, 18, 12, steel);
      cushion(teal);
    } else {
      shelf(16);
      for (const x of [9, 19, 29, 39, 49]) {
        g.r(x, 4, 1, 6, steel).e(x, 11, 4, 4, x % 4 === 1 ? clay : steel).e(x, 11, 3, 3, iron).p(x - 1, 10, white);
      }
      for (const x of [6, 12, 18]) g.r(x, 19, 4, 6, glass).r(x, 19, 4, 1, white).r(x, 25, 4, 1, steel).p(x + 2, 21, white);
      pot(g, 33, 25, red);
      for (const y of [26, 24, 22, 20]) g.e(49, y, 7, 2, steel).e(49, y - 1, 7, 1, white);
      d.r(20, 9, 18, 11, c.stone).r(18, 8, 21, 4, cream).r(19, 11, 19, 1, c.wood).e(38, 10, 2, 2, white).p(38, 10, c.woodD);
      pot(s, 11, 24, steel);
      pot(s, 11, 16, blue);
    }
    return;
  }
  if (k === "taki") {
    for (let i = 0; i < 3; i++) {
      const x = 13 + 18 * i, gem = [glass, pink, green][i];
      g.r(x - 3, 6, 6, 19, iron).e(x, 15, 8, 7, iron).r(x - 6, 25, 12, 2, steel);
      for (let j = -6; j <= 6; j++) g.p(x + j, 19 - Math.round(j * j / 5), j % 2 ? gold : cream);
      g.e(x, 20, 2, 3, gem).p(x - 1, 19, white).p(x, 23, gold);
    }
    d.r(18, 9, 21, 7, c.wood).r(19, 10, 19, 5, iron);
    for (let i = 0; i < 6; i++) d.e(21 + i * 3, 12, 1.5, 1.5, cloth[i]).p(20 + i * 3, 11, white);
    for (const x of [27, 33]) d.r(x, 4, 1, 5, gold).r(x - 1, 6, 3, 1, white).p(x, 8, teal);
    d.r(25, 4, 11, 1, steel);
    cushion(violet);
    s.e(10, 17, 5, 2, gold).e(10, 17, 4, 1, dark).p(10, 19, glass);
    return;
  }
  if (k === "cicek") {
    shelf(15);
    const bunch = (p: Pix, x: number, y: number, ink: Ink, vase: Ink) => {
      for (const i of [-3, 3, 0]) {
        const top = y - (i ? 8 : 10);
        p.l(x, y - 2, x + i, top, green).e(x + i, top, 2, 2, ink).p(x + i, top, gold).p(x + i - 1, top - 1, cream);
      }
      p.r(x - 3, y - 4, 6, 5, vase).r(x - 4, y - 4, 8, 1, lt(vase, 2)).r(x - 2, y - 3, 1, 3, lt(vase, 3));
    };
    for (let i = 0; i < 5; i++) {
      bunch(g, 9 + i * 11, 14, cloth[i], clay);
      bunch(g, 9 + i * 11, 26, [white, pink, red, violet, orange][i], steel);
    }
    d.r(3, 10, 17, 4, cream).r(3, 13, 17, 1, c.stone).e(19, 12, 2, 2, white).p(19, 12, c.wood);
    scissors();
    s.e(11, 23, 10, 3, blue).r(5, 23, 5, 1, glass).r(4, 5, 2, 17, steel).r(5, 5, 8, 2, white).r(11, 6, 2, 3, steel);
    s.r(4, 3, 6, 2, red).r(11, 10, 1, 3, glass);
    bunch(s, 15, 23, pink, teal);
    return;
  }
  if (k === "gozluk") {
    const pair = (p: Pix, x: number, y: number, rim: Ink, lens: Ink) => {
      p.r(x - 1, y - 1, 3, 1, rim).r(x - 7, y - 2, 14, 1, rim);
      for (const u of [x - 3, x + 3]) p.e(u, y, 3, 3, rim).e(u, y, 2, 2, lens).p(u - 1, y - 1, white);
    };
    g.r(3, 4, 56, 23, glass);
    for (const y of [8, 15, 22]) {
      g.r(3, y - 3, 56, 1, white);
      for (let i = 0; i < 3; i++) pair(g, 10 + i * 15, y, [iron, dk(red), dark][i], (y + i) % 3 ? white : blue);
    }
    // Eye chart, trial frames and the padded examination chair.
    g.r(48, 5, 10, 21, white).rows(49, 6, [" xxxxx ", " x     ", " xxxx  ", " x     ", " xxxxx ", "       ", "xxx x x", " x  xx ", " x  x x", "       ", "xx x xx", " x x x ", "       ", "x x x x"], { x: iron });
    d.r(21, 9, 19, 7, cream).r(22, 10, 17, 5, steel);
    pair(d, 30, 12, iron, glass);
    d.e(37, 5, 4, 4, iron).e(37, 5, 3, 3, glass).l(35, 6, 38, 3, white).r(36, 8, 2, 4, iron);
    s.r(10, 6, 2, 19, iron).e(11, 25, 7, 2, steel).r(6, 2, 10, 5, dk(teal)).r(4, 8, 14, 9, teal);
    block(s, 4, 16, 14, 4, 3, dk(teal));
    for (const x of [2, 18]) s.r(x, 14, 2, 7, steel).r(x - 1, 13, 3, 2, iron);
    return;
  }
  if (k === "deniz" || k === "yelken") {
    g.r(3, 5, 56, 22, dk(blue, 3));
    if (k === "deniz") {
      for (let i = 0; i < 4; i++) {
        const x = 6 + 6 * i;
        g.l(x, 26, x + 6, 5, i % 2 ? orange : cream).r(x - 1, 22, 2, 5, c.wood).e(x + 2, 21, 2, 2, steel).p(x + 2, 21, iron);
      }
      // Hanging diamond mesh with cork floats and a silvery catch.
      for (let x = 32; x <= 56; x += 3) {
        const end = 24 - Math.abs(44 - x) / 2;
        for (let y = 8; y <= end; y++) {
          const t = (y - 8) % 6;
          g.p(x + Math.min(t, 6 - t), y, steel).p(x + 3 - Math.min(t, 6 - t), y, glass);
        }
        g.r(x, 6, 2, 2, x % 2 ? red : cream);
      }
      g.e(44, 18, 6, 3, teal).r(39, 18, 10, 2, white).r(36, 16, 3, 5, teal).p(47, 17, dark);
      s.e(11, 14, 7, 8, steel).e(11, 14, 6, 7, iron).r(5, 14, 12, 11, blue)
        .e(11, 24, 6, 2, blue).e(11, 14, 7, 3, white).e(11, 14, 6, 2, iron).r(7, 17, 2, 6, glass);
    } else {
      g.r(23, 4, 1, 22, gold);
      for (let y = 0; y <= 17; y++) {
        g.r(25, 6 + y, 2 + y, 1, y === 12 || y === 14 ? red : cream);
        if (y > 2) g.r(22 - y, 6 + y, y, 1, y === 12 ? blue : white);
      }
      g.l(25, 7, 40, 21, steel).r(6, 24, 38, 2, c.wood);
      for (const r of [6, 4, 2]) g.e(51, 15, r, r + 3, gold).e(51, 15, r - 1, r + 2, dk(c.woodD));
      g.r(49, 5, 4, 4, steel);
      s.r(10, 4, 2, 22, iron).r(4, 25, 14, 2, iron).r(6, 5, 10, 12, dk(orange));
      for (const x of [3, 12]) s.r(x, 9, 7, 12, orange).r(x + 2, 4, 4, 10, orange).r(x, 11, 7, 2, white).r(x, 16, 7, 2, iron);
    }
    d.r(25, 4, 11, 9, c.stone).r(23, 3, 15, 2, iron).r(23, 12, 15, 2, iron).r(26, 5, 2, 7, white);
    for (const y of [6, 8, 10]) d.r(25, y, 11, 1, glass);
    d.l(25, 10, 15, 14, white).r(10, 13, 6, 2, red).r(11, 13, 2, 2, cream);
    return;
  }

  // Tailors, fabric bolts, the rail and sportswear share a measuring strip.
  d.r(2, 15, 38, 3, gold);
  for (let x = 3; x < 40; x += 2) d.r(x, 15, 1, x % 10 === 3 ? 2 : 1, c.woodD);
  const bag = (p: Pix, x: number, y: number, ink: Ink) => {
    p.r(x - 3, y - 5, 7, 1, cream).r(x - 3, y - 4, 1, 5, cream).r(x + 3, y - 4, 1, 5, cream)
      .r(x - 5, y, 11, 9, dk(ink)).r(x - 6, y + 1, 13, 5, ink).r(x - 5, y, 11, 1, lt(ink, 2))
      .r(x - 1, y + 5, 3, 2, gold).r(x - 4, y + 2, 1, 3, lt(ink, 2));
  };
  const machine = () => {
    block(s, 1, 17, 20, 4, 3, c.wood);
    s.r(3, 23, 2, 4, c.woodD).r(17, 23, 2, 4, c.woodD).r(3, 17, 15, 2, iron).r(5, 15, 7, 6, pink)
      .r(13, 8, 5, 9, iron).r(4, 6, 13, 5, iron).r(4, 6, 3, 8, iron).r(5, 14, 1, 3, white)
      .r(4, 6, 12, 1, steel).r(7, 9, 8, 1, gold).e(17, 9, 3, 3, steel).e(17, 9, 2, 2, dark)
      .r(11, 2, 3, 4, red).r(10, 2, 5, 1, cream);
  };
  if (k === "kumas") {
    for (let i = 0; i < 8; i++) {
      const x = 4 + i * 7, y = 6 + i * 5 % 4, hue = cloth[i];
      g.r(x, y, 6, 26 - y, hue).r(x + 1, y, 1, 26 - y, lt(hue, 2)).r(x + 5, y, 1, 26 - y, dk(hue))
        .e(x + 3, y, 3, 2, lt(hue, 2)).r(x + 2, y, 2, 1, dark);
      if (i % 2) for (let v = 12; v < 26; v += 4) g.r(x, v, 5, 1, cream);
    }
    d.r(4, 10, 17, 5, teal).r(20, 7, 4, 8, blue).r(21, 7, 1, 8, glass);
    scissors();
    machine();
  } else if (k === "dikis") {
    for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) {
      const x = 4 + 7 * i, y = 5 + 7 * j, ink = cloth[(i + j * 3) % 8];
      g.r(x, y, 5, 1, cream).r(x, y + 5, 5, 1, c.stone).r(x + 1, y + 1, 3, 4, ink).r(x + 1, y + 1, 1, 3, lt(ink, 2));
    }
    d.e(24, 11, 4, 3, red).l(23, 10, 21, 5, steel).l(25, 10, 26, 4, white).p(21, 5, pink).p(26, 4, gold);
    scissors();
    machine();
  } else if (k === "canta") {
    g.r(3, 6, 56, 1, steel);
    for (let i = 0; i < 4; i++) {
      const x = 10 + 14 * i;
      g.r(x, 5, 1, 9, gold);
      bag(g, x, 12 + 4 * (i % 2), [clay, teal, pink, c.wood][i]);
    }
    bag(d, 31, 6, c.wood);
    s.r(9, 3, 5, 10, steel).r(10, 4, 3, 8, iron).r(5, 23, 3, 4, dark).r(15, 23, 3, 4, dark);
    block(s, 4, 9, 14, 3, 13, red);
    for (const x of [7, 10, 13]) s.r(x, 13, 1, 10, lt(red, 2));
  } else if (k === "forma") {
    for (let i = 0; i < 3; i++) {
      const x = 12 + i * 18, ink = [teal, red, blue][i];
      g.r(x - 5, 7, 10, 17, ink).r(x - 8, 8, 16, 5, ink).r(x - 2, 7, 4, 2, dark)
        .r(x - 8, 12, 3, 1, white).r(x + 5, 12, 3, 1, white).r(x - 5, 22, 10, 1, white);
      g.rows(x - 2, 12, [
        ["xxxxx", "    x", "   x ", "  x  ", "  x  ", " x   ", " x   "],
        ["xxxx ", "x   x", "x   x", "xxxxx", "    x", "    x", "xxxx "],
        [" xxx ", "x   x", "x   x", " xxx ", "x   x", "x   x", " xxx "],
      ][i], { x: white });
    }
    d.e(31, 9, 6, 6, white).e(31, 9, 2, 2, dark).r(26, 7, 2, 2, iron).r(33, 4, 2, 2, iron).r(33, 12, 2, 2, iron);
    s.r(10, 7, 2, 18, steel).r(5, 24, 12, 2, iron).r(4, 9, 14, 2, steel);
    for (const x of [4, 12]) s.r(x, 11, 6, 9, blue).r(x, 13, 6, 2, white).r(x, 19, 6, 3, dark);
  } else {
    g.r(3, 5, 56, 2, steel);
    for (let i = 0; i < 5; i++) {
      const x = 9 + i * 11, hue = [pink, blue, cream, teal, orange][i];
      g.r(x, 5, 1, 4, gold).l(x, 8, x - 5, 11, c.wood).l(x, 8, x + 4, 11, c.wood)
        .r(x - 5, 11, 10, 6, hue).r(x - 3, 11, 6, 12, hue).r(x - 1, 11, 2, 2, dark).r(x + 2, 13, 1, 10, dk(hue));
      if (i % 2 === 0) g.r(x - 4, 19, 8, 6, hue).r(x - 4, 17, 8, 1, gold);
    }
    d.r(22, 11, 15, 3, blue).r(23, 8, 15, 3, pink).r(22, 5, 15, 3, cream).r(24, 6, 3, 1, c.stone);
    s.r(2, 2, 11, 24, c.wood).r(3, 3, 9, 21, glass).l(4, 12, 10, 6, white).l(5, 14, 10, 9, white);
    s.r(14, 5, 2, 20, c.woodD).r(10, 24, 10, 2, c.woodD).r(10, 8, 10, 5, cream)
      .r(12, 12, 6, 5, cream).r(11, 16, 8, 4, cream).r(11, 14, 8, 1, pink).r(13, 5, 4, 3, c.stone);
  }
}

/** A moulded seat with vent slots. Several share one beam in the waiting room. */
function waitingSeat(g: Pix, x: number, y: number, hue: Ink): void {
  g.r(x + 1, y, 10, 10, dk(hue)).r(x + 2, y, 8, 8, hue).r(x + 2, y, 8, 1, lt(hue, 2));
  for (const i of [3, 5, 7]) g.r(x + i, y + 2, 1, 3, dk(hue));
  block(g, x, y + 8, 12, 5, 2, hue);
}

/** A single bay beside the main fittings. It blocks only the tile it stands on. */
function serviceTools(k: string, trim: Ink): Made {
  const g = new Pix(22, 29);
  const { white, cream, steel, iron, wood, woodD, dark, gold } = c;
  if (k === "eczane") {
    // A brass balance in a glass case above a shallow wooden drawer.
    block(g, 1, 19, 20, 4, 5, wood);
    g.r(2, 2, 18, 19, woodD).r(3, 4, 16, 16, dk(c.glass))
      .l(3, 9, 8, 4, white).r(10, 6, 2, 13, gold).r(5, 8, 12, 1, gold)
      .r(8, 18, 6, 2, woodD).r(9, 24, 4, 1, gold);
    for (const x of [6, 16]) g.l(x, 9, x - 2, 15, cream).l(x, 9, x + 2, 15, cream)
      .e(x, 16, 3, 1, steel).r(x - 2, 15, 5, 1, white);
  } else if (k === "saglik") {
    // Diagnostic panel with a pressure dial, cuff and hanging leads.
    block(g, 1, 5, 19, 3, 18, cream);
    g.e(7, 13, 4, 4, iron).e(7, 13, 3, 3, white).l(7, 13, 9, 11, dark)
      .r(12, 10, 6, 9, trim).r(13, 11, 4, 4, dark).p(15, 16, white)
      .l(7, 17, 7, 23, dark).l(7, 23, 12, 25, dark).l(12, 25, 15, 19, dark);
  } else if (k === "terzi") {
    // Upright bolts of cloth and a tape dangling over the front of the bin.
    for (const [i, ink] of [trim, gold, c.violet, c.teal].entries()) {
      const x = 2 + i * 5, top = 2 + (i % 3) * 3;
      g.r(x, top, 4, 21 - top, ink).r(x, top, 4, 1, cream).r(x + 3, top + 1, 1, 16, dk(ink));
    }
    block(g, 1, 19, 20, 2, 6, wood);
    g.r(14, 17, 3, 11, gold);
    for (let y = 18; y < 28; y += 2) g.p(15, y, dark);
  } else {
    // Wheeled trolley with a spray bottle, combs and a fresh towel.
    for (const x of [4, 16]) g.e(x, 26, 2, 2, iron).r(x, 10, 2, 15, steel);
    for (const y of [10, 20]) block(g, 1, y, 20, 2, 2, trim);
    g.r(3, 4, 5, 7, c.glass).r(4, 2, 3, 3, steel).r(4, 1, 6, 2, iron)
      .r(12, 6, 6, 5, iron).r(13, 2, 1, 5, c.red).l(16, 6, 18, 2, white)
      .r(6, 16, 10, 4, white).r(7, 18, 9, 1, c.pink);
  }
  return stand(g);
}

function serviceFit({ k, back: b, desk: d, side: s, accent }: Fit): void {
  const { white, dark, cream, green, gold, red, glass, steel, iron, wood, woodD } = c;
  const lime = hex("#d7f553");
  if (k === "kort" || k === "pota") {
    const tennis = k === "kort";
    // Locker vents, inset trophy case, deep benches and an oval string bed.
    for (let x = 1; x < 25; x += 8) {
      block(b, x, 2, 8, 3, 25, accent);
      for (const y of [6, 8, 25]) b.r(x + 1, y, 5, 1, iron);
      b.r(x + 1, 13, 2, 4, steel).p(x + 1, 16, dark);
    }
    b.r(26, 2, 34, 27, woodD).r(28, 4, 30, 15, iron);
    for (const x of [33, 43, 53]) {
      const h = x === 43 ? 5 : 8, cup = x === 33 ? steel : gold;
      b.e(x, h + 2, 4, 2, cup).e(x, h + 2, 3, 1, dark).r(x - 2, h, 5, 5, cup)
        .r(x - 1, h + 1, 1, 3, cream).r(x, h + 5, 1, 16 - h - 5, cup).r(x - 2, 16, 5, 2, dark);
      b.r(x - 4, 21, 8, 5, lt(accent, 1)).r(x - 2, 22, 4, 2, steel);
    }
    const racket = (g: Pix, x: number, y: number) => {
      g.e(x, y, 6, 7, red).e(x, y, 5, 6, dark);
      for (let i = -3; i <= 3; i += 2) g.r(x + i, y - 4, 1, 9, steel).r(x - 4, y + i, 9, 1, cream);
      g.l(x - 4, y + 5, x, y + 10, red).l(x + 4, y + 5, x, y + 10, red).r(x - 1, y + 10, 3, 5, white);
    };
    if (tennis) racket(d, 31, 8);
    else d.e(31, 9, 8, 8, c.orange).e(31, 9, 5, 8, woodD).e(31, 9, 4, 8, c.orange).r(23, 9, 17, 1, woodD);
    d.r(3, 9, 15, 6, iron);
    for (const x of [6, 11, 16]) d.e(x, 11, 2, 2, tennis ? lime : c.orange).p(x - 1, 10, white);
    for (const x of [3, 16]) s.r(x, 20, 3, 6, iron);
    planks(s, 1, 14, 20, 8, wood, 4);
    if (tennis) racket(s, 9, 9);
    else s.r(3, 2, 15, 10, cream).r(6, 4, 9, 7, iron).r(7, 5, 7, 5, white).e(10, 11, 6, 2, red).e(10, 11, 4, 1, dark);
  } else if (k === "sahne") {
    b.r(1, 2, 60, 26, dark);
    for (const x of [19, 31, 43]) {
      const hue = x === 19 ? c.pink : x === 31 ? gold : glass;
      b.r(x - 2, 3, 5, 4, iron).r(x - 2, 7, 5, 1, hue);
      for (let y = 0; y < 15; y++) b.r(x - 2 - (y >> 2), 8 + y, 5 + (y >> 2) * 2, 1, blend(dark, hue, (18 - y) / 44));
    }
    for (const x of [1, 45]) for (let j = 0; j < 25; j++) {
      const w = 9 + Math.abs(j - 15) / 2;
      for (let i = 0; i < w; i++) b.p(x === 1 ? x + i : 60 - i, j + 2, dk(red, (i % 4) * 1.2));
    }
    for (let j = 0; j < 6; j++) b.e(6 + j * 10, 2, 5, 3, dk(red)).p(6 + j * 10, 5, gold);
    block(b, 6, 24, 50, 3, 4, wood);
    b.r(31, 12, 1, 14, steel).r(29, 12, 5, 2, white).r(28, 25, 7, 1, dark);
    d.r(2, 8, 37, 11, iron);
    for (let x = 4; x < 38; x += 4) d.r(x, 10, 1, 8, dark).r(x - 1, 11 + x % 5, 3, 2, white).p(x, 9, x % 3 ? red : gold);
    for (const y of [2, 15]) for (const x of [2, 12]) {
      block(s, x, y + 4, 8, 4, 4, dk(red, 2));
      s.r(x, y, 8, 5, red).r(x + 1, y, 6, 1, c.pink);
    }
  } else if (k === "saglik") {
    // The curtain parts above the exam couch. A wheeled lamp reaches over the pillow.
    const mint = blend(c.teal, accent, 0.33), sheet = lt(mint, 3);
    b.r(1, 2, 59, 2, steel).r(2, 2, 57, 1, white);
    for (let x = 2; x < 59; x += 5) {
      if (x > 23 && x < 46) continue;
      b.r(x + 1, 2, 1, 4, iron).r(x, 5, 5, 21, mint).r(x, 5, 1, 21, dk(mint))
        .r(x + 2, 5, 2, 21, sheet).r(x, 9, 5, 1, white).r(x, 23, 5, 1, cream);
    }
    for (const x of [12, 44]) b.r(x, 23, 3, 6, iron).r(x, 23, 1, 5, steel).r(x - 1, 28, 5, 2, dark);
    block(b, 8, 16, 43, 6, 3, iron);
    b.r(8, 15, 43, 7, white).r(9, 21, 41, 1, steel).r(12, 14, 11, 7, steel).r(11, 13, 11, 7, cream)
      .r(12, 13, 9, 2, white).r(37, 15, 10, 9, sheet).r(39, 15, 1, 9, mint);
    b.r(54, 8, 2, 20, iron).r(54, 9, 1, 18, steel).r(49, 27, 11, 2, iron)
      .l(55, 9, 44, 5, iron).l(44, 5, 36, 10, iron).e(44, 6, 2, 2, steel)
      .e(35, 10, 6, 3, iron).e(35, 11, 5, 2, gold).e(35, 11, 4, 1, white);
    block(s, 1, 2, 20, 3, 21, mint);
    s.r(9, 6, 4, 11, white).r(5, 10, 12, 4, white).r(2, 18, 16, 1, iron).r(8, 20, 6, 1, cream);
    // Keep the seats low enough that a person behind them is visible.
    d.r(2, 18, 38, 2, iron);
    for (const x of [6, 33]) d.r(x, 18, 2, 5, iron).r(x - 2, 22, 6, 1, steel);
    for (const x of [2, 15, 28]) waitingSeat(d, x, 4, accent);
  } else if (k === "eczane") {
    const teal = hex("#288c86");
    b.r(1, 2, 60, 28, teal);
    for (let y = 5; y < 28; y += 6) for (let x = 3; x < 40; x += 9)
      b.r(x, y, 8, 5, white).r(x + 2, y + 2, 4, 1, teal).p(x + 6, y + 1, c.pink);
    b.r(48, 5, 5, 15, white).r(43, 10, 15, 5, white).r(44, 23, 13, 4, glass);
    d.r(2, 10, 36, 11, glass).l(4, 19, 11, 11, white).l(9, 19, 16, 11, white)
      .r(27, 9, 2, 6, iron).e(28, 7, 6, 6, teal).e(28, 7, 5, 5, white).l(28, 8, 25, 5, red).r(22, 14, 13, 2, steel);
    block(s, 2, 15, 18, 6, 5, teal);
    s.r(3, 7, 16, 9, lt(teal)).r(2, 15, 18, 1, steel).r(10, 8, 2, 12, iron);
  } else if (k === "berber") {
    // Hair wash basin, hose and folded towels under the mirrors.
    b.r(1, 1, 60, 27, woodD);
    for (const x of [3, 32]) {
      b.r(x, 3, 27, 15, glass).l(x + 2, 12, x + 10, 4, white).l(x + 2, 16, x + 14, 4, white);
      for (const i of [1, 6, 11, 16, 21]) b.r(x + i, 1, 2, 2, cream);
    }
    block(b, 1, 18, 60, 4, 7, accent);
    for (const x of [7, 51]) b.r(x, 24, 4, 1, gold);
    for (let i = 0; i < 4; i++) {
      const x = 3 + i * 5, y = i % 2 ? 14 : 12;
      b.r(x, y, 4, 21 - y, [green, cream, red, c.violet][i]).r(x + 1, y - 2, 2, 2, steel).r(x + 1, y + 1, 1, 3, white);
    }
    b.r(29, 11, 2, 9, iron).r(29, 10, 7, 2, steel).r(34, 11, 2, 4, iron)
      .e(33, 21, 11, 6, steel).e(33, 20, 11, 5, white).e(33, 19, 8, 3, glass).r(31, 22, 5, 3, white);
    for (let i = 0; i < 3; i++) b.r(46 + i % 2, 18 - 3 * i, 12, 3, i === 1 ? accent : cream).r(47, 18 - 3 * i, 10, 1, white);
    // Glass barber pole, a powered clipper and its coiled lead.
    s.r(2, 3, 8, 20, white).r(1, 1, 10, 3, steel).r(1, 22, 10, 3, iron);
    for (let y = 4; y < 22; y++) for (let x = 2; x < 10; x++) {
      const v = (x + y) % 12;
      if (v % 6 < 3) s.p(x, y, v < 6 ? red : c.blue);
    }
    s.r(3, 4, 1, 17, white).r(14, 8, 5, 12, iron).r(15, 10, 1, 6, steel).p(17, 12, red)
      .r(13, 6, 7, 3, steel).l(16, 20, 13, 25, dark).l(13, 25, 19, 24, dark);
    for (const x of [13, 15, 17, 19]) s.p(x, 5, iron);
    // Keep the tall mirror beside the worker. The chair stands on a chrome pedestal.
    d.r(23, 1, 17, 22, woodD).r(25, 3, 13, 16, glass).l(26, 11, 33, 4, white).l(26, 14, 36, 4, white)
      .r(22, 17, 19, 2, wood).r(29, 20, 5, 1, gold).r(24, 12, 4, 5, accent).r(25, 10, 2, 2, steel);
    const leather = blend(red, accent, 0.2);
    d.e(11, 21, 9, 2, iron).e(11, 20, 8, 2, steel).r(9, 15, 4, 6, iron).r(10, 16, 1, 4, white)
      .r(5, 5, 12, 10, dk(leather)).r(6, 5, 10, 8, leather).r(8, 2, 6, 4, cream)
      .r(4, 11, 14, 6, dk(leather)).r(5, 11, 12, 4, lt(leather)).r(8, 17, 6, 1, steel);
    for (const x of [2, 17]) d.r(x, 10, 3, 7, steel).r(x, 9, 3, 5, cream);
  } else if (k === "terzi") {
    b.r(2, 1, 58, 28, dk(woodD));
    for (const x of [4, 33]) {
      b.r(x, 3, 25, 19, glass).l(x + 1, 15, x + 12, 4, white).l(x + 1, 18, x + 15, 4, white);
      b.r(x, 23, 25, 2, wood);
      for (let i = 0; i < 5; i++) b.r(x + i * 5, 18, 4, 5, [steel, green, cream, red, gold][i]).r(x + 1 + i * 5, 16, 2, 2, white);
    }
    b.l(10, 10, 18, 5, iron).l(18, 5, 26, 10, iron).r(10, 10, 13, 17, accent).r(6, 11, 6, 13, dk(accent))
      .l(10, 10, 17, 17, cream).l(23, 10, 17, 17, cream).r(16, 18, 1, 8, dark);
    d.r(19, 14, 20, 2, woodD).r(32, 6, 5, 8, iron).r(21, 4, 16, 5, dark).r(22, 7, 1, 7, steel).e(36, 7, 3, 3, gold).r(30, 1, 3, 3, red);
    s.e(11, 25, 9, 2, iron).r(10, 4, 2, 21, woodD).r(9, 1, 4, 6, cream).r(4, 5, 14, 6, accent).r(6, 10, 10, 9, accent).l(6, 6, 12, 15, gold);
  } else {
    foodFit({ k: k === "kebap" ? "lokanta" : "cay", back: b, desk: d, side: s, pl: true, accent });
    if (k === "kebap") {
      b.r(7, 2, 28, 26, iron).r(9, 4, 24, 19, red).r(21, 1, 2, 26, steel);
      for (let y = 4; y < 23; y++) b.r(13 + (y >> 2), y, 17 - (y >> 2) * 2, 1, y % 3 ? woodD : c.orange);
    } else {
      d.r(2, 8, 38, 12, glass);
      for (let x = 6; x < 39; x += 8) d.e(x, 14, 3, 4, [c.pink, cream, c.green, woodD, c.orange][(x - 6) / 8]);
      s.r(4, 5, 14, 7, c.pink).e(10, 6, 6, 5, white);
      for (let i = 0; i < 13; i++) s.r(4 + (i >> 1), 12 + i, 13 - (i >> 1) * 2, 1, i % 2 ? gold : wood);
    }
  }
}
/** Anchor the open service window at the pavement. In Warsaw allow room on its right for the shared fridge. */
export function geceBufesi(polish: boolean): Resim {
  const trim = polish ? "#285475" : "#b33653", w = polish ? 135 : 82;
  const ink = "#241c34", brass = "#ffc668", light = "#fff5c6", aqua = "#bdeaea";
  const ciz: Komut[] = [
    ["blok", 3, 7, 75, 58, "#646274"], ["r", 6, 19, 69, 39, ink],
    ["r", 7, 20, 67, 35, "#804333"], ["r", 8, 21, 65, 3, "#c4773e"],
    ["blok", 2, 2, 77, 14, trim], ["r", 3, 14, 75, 1, brass],
    ["harf", polish ? 12 : 28, 4, polish ? "ZAPIEKANKA" : "BÜFE", light],
    ["blok", 1, 16, 79, 4, "#45435b"], ["r", 26, 19, 28, 2, light],
    ["r", 9, 24, 23, 22, "#542f30"], ["r", 8, 34, 25, 2, "#eca463"], ["r", 8, 45, 25, 2, "#eca463"],
    ["r", 57, 25, 15, 20, "#281e2f"], ["r", 58, 26, 13, 18, "#345155"],
  ];
  for (let i = 0; i < 5; i++) {
    const x = 10 + 4 * i;
    ciz.push(["r", x, 28, 3, 6, ["#f79636", "#57b589", "#e34939", "#59a8ba", "#d98946"][i]],
      ["r", x + 1, 26, 1, 2, brass], ["r", x, 30, 3, 2, light],
      ["r", x, 39, 3, 6, i % 2 ? "#eab660" : "#ea755e"], ["p", x, 39, light]);
  }
  for (const y of [30, 35, 40]) ciz.push(["r", 59, y, 7, 1, light], ["r", 67, y, 2, 2, brass]);
  // A pot of soup or hot bread beneath the heat lamp. A sliding pane is stacked on the left.
  ciz.push(
    ["r", 7, 22, 2, 26, aqua], ["r", 32, 22, 2, 26, "#c8d4cd"],
    ["l", 10, 31, 17, 24, aqua], ["l", 19, 42, 26, 35, aqua],
    ["blok", 3, 49, 75, 6, "#b98d68"], ["r", 4, 49, 73, 1, "#ffe4a7"],
    ["blok", 35, 46, 24, 5, "#615260"],
    ["r", 6, 56, 69, 7, trim], ["r", 7, 56, 67, 1, "#431f37"],
    ["r", 12, 58, 8, 2, "#f4b252"], ["r", 61, 58, 8, 2, "#f4b252"],
  );
  if (polish) {
    for (const y of [41, 46]) {
      ciz.push(["blok", 37, y, 20, 4, "#b85c32"], ["r", 39, y, 16, 3, brass]);
      for (const x of [41, 46, 51]) ciz.push(["r", x, y, 2, 2, "#d53636"], ["p", x + 3, y + 1, "#367148"]);
    }
    // Two imperatives on the shared fridge and an open glass shelf for each.
    ciz.push(
      ["blok", 84, 9, 47, 55, "#c0d2ce"], ["blok", 82, 4, 51, 13, "#22635d"],
      ["harf", 86, 6, "LODÓWKA", light], ["r", 87, 18, 41, 41, "#466677"],
      ["r", 89, 19, 36, 39, "#a5d4df"], ["r", 127, 32, 2, 12, ink],
      ["r", 89, 19, 36, 10, "#35646a"], ["harf", 98, 19, "WEŹ", light],
      ["r", 89, 39, 36, 10, "#35646a"], ["harf", 90, 39, "ZOSTAW", light],
      ["r", 93, 61, 27, 1, "#536976"],
    );
    for (const y of [38, 57]) {
      ciz.push(["r", 89, y, 36, 1, "#335579"], ["blok", 93, y - 6, 10, 6, "#eeb478"],
        ["r", 93, y - 6, 10, 2, light], ["e", 108, y - 3, 4, 3, "#d34c44"],
        ["r", 107, y - 7, 3, 2, "#41752b"], ["blok", 115, y - 6, 6, 6, light],
        ["r", 116, y - 7, 4, 2, "#55769f"], ["r", 115, y - 4, 6, 2, "#55769f"]);
    }
  } else {
    ciz.push(["blok", 38, 39, 18, 9, "#aab4bd"], ["r", 40, 39, 3, 8, light],
      ["r", 35, 40, 4, 2, ink], ["r", 55, 40, 4, 2, ink], ["e", 47, 38, 9, 3, "#f8d2a6"],
      ["e", 47, 38, 7, 2, "#de6b32"], ["l", 50, 39, 56, 32, "#f6e5ca"]);
  }
  for (const x of [41, 47]) {
    const y = x === 41 ? 36 : 34;
    ciz.push(["l", x, y, x + 2, y - 3, light], ["l", x + 2, y - 3, x, y - 6, "#e9c5a4"], ["p", x + 1, y - 8, light]);
  }
  const gece: Komut[] = [
    ["harf", polish ? 12 : 28, 4, polish ? "ZAPIEKANKA" : "BÜFE", light],
    ["r", 26, 19, 28, 2, "#fffbd2"], ["r", 8, 34, 23, 1, brass], ["r", 8, 45, 23, 1, brass],
    ["r", 5, 55, 71, 1, "#ffac46"], ["r", 39, 49, 16, 1, brass],
  ];
  if (polish) gece.push(["harf", 86, 6, "LODÓWKA", aqua], ["r", 89, 29, 36, 1, aqua], ["r", 89, 49, 36, 1, aqua]);
  return {
    w, h: 67, ox: -40, oy: -67, ciz, gece, isiyan: true,
    projektor: [[40, 28, 34, "#ffc04a"], [40, 56, 27, "#ffb157"]],
  };
}

// Small freestanding fittings replace packing crates on the same occupied cells.
// The till, the stock and these objects all use the neighbourhood's trim colour.
export function aisle(k: string, part: string, city: string): Made {
  const g = new Pix(22, 32), { white, iron, steel, wood, cream, red, gold, dark } = c;
  const col = cityTrim[city] ?? c.teal;
  if (part === "table") {
    block(g, 1, 12, 20, 11, 6, city === "varsova" ? c.cream : red);
    for (let x = 2; x < 21; x += 4) g.r(x, 23, 2, 5, white);
    g.r(2, 13, 18, 9, white).e(9, 17, 6, 4, steel).e(9, 16, 5, 3, cream).e(9, 16, 3, 2, c.orange);
    g.r(16, 14, 1, 7, iron).r(17, 14, 1, 2, steel).p(8, 15, c.green);
  } else if (k === "firin") {
    block(g, 1, 1, 20, 3, 26, iron);
    for (const y of [10, 18, 26]) {
      g.r(2, y, 18, 1, steel);
      for (const x of [6, 15]) g.e(x, y - 3, 4, 2, c.orange).l(x - 2, y - 3, x, y - 5, cream).p(x + 1, y - 3, cream);
    }
  } else if (k === "saglik" || k === "berber" || k === "eczane") {
    g.r(4, 25, 14, 2, iron).r(6, 27, 2, 4, steel).r(14, 27, 2, 4, steel);
    waitingSeat(g, 5, 11, k === "berber" ? blend(red, col, 0.2) : col);
  } else if (part === "planter") {
    // A matching basket by the door, or a little stool for waiting customers.
    if (["hirdavat", "tamir", "saat", "sanayi", "baski", "bisiklet", "kagit"].includes(k)) {
      block(g, 2, 15, 18, 7, 7, iron);
      for (const x of [4, 10, 16]) for (const y of [16, 19]) g.r(x, y, 4, 2, dark).r(x, y, 2, 1, y === 16 ? steel : gold);
      g.r(5, 25, 11, 1, steel);
    } else {
      for (const x of [5, 15]) g.r(x, 20, 2, 9, iron);
      g.e(11, 20, 9, 5, dark).e(11, 18, 9, 5, col).e(11, 17, 7, 3, lt(col)).p(11, 17, white);
      if (k === "sube") g.r(3, 10, 17, 8, col).r(3, 10, 17, 1, steel);
    }
  } else if (["kort", "sube", "okuma", "kitap", "sahne"].includes(k)) {
    for (const x of [3, 16]) g.r(x, 23, 3, 6, iron);
    block(g, 2, 15, 18, 9, 3, k === "sahne" ? red : col);
    g.r(2, 8, 18, 9, col).r(3, 9, 16, 6, lt(col));
    if (k === "kort") g.r(4, 15, 13, 4, white).r(6, 15, 2, 4, c.blue).e(16, 21, 2, 2, gold);
    if (k === "kitap" || k === "okuma") g.r(4, 17, 12, 5, cream).r(10, 17, 1, 5, wood);
  } else if (["kumas", "forma", "giyim", "dikis", "canta", "hali", "terzi"].includes(k)) {
    block(g, 3, 24, 16, 3, 3, wood);
    for (const [i, tone] of [col, red, cream, c.teal].entries()) {
      const x = 3 + i % 2, y = 20 - i * 4;
      g.r(x, y, 15, 4, dk(tone)).r(x, y, 13, 3, tone).r(x + 3, y, 1, 3, gold);
    }
  } else if (["tursu", "baharat", "seker"].includes(k)) {
    block(g, 3, 14, 16, 4, 10, wood);
    for (let x = 4; x < 20; x += 4) g.r(x, 17, 1, 10, c.woodD);
    g.r(3, 20, 16, 2, steel).e(11, 14, 8, 4, dark);
    for (const x of [6, 10, 14, 16]) g.e(x, 13 - x % 3, 2, 3, k === "tursu" ? c.leaf : x % 3 ? c.orange : red).p(x, 11, cream);
  } else if (k === "plak" || k === "calgi") {
    block(g, 2, 6, 18, 3, 20, iron);
    for (const y of [13, 22]) g.e(11, y, 6, 5, dark).e(11, y, 5, 4, steel).e(11, y, 4, 3, iron).p(11, y, gold);
  } else if (k === "cicek") {
    for (let x = 3; x < 20; x += 5) g.l(x, 9, 10, 21, c.leaf).e(x, 9 + x % 3, 3, 3, x % 2 ? c.pink : white).p(x, 10, gold);
    g.r(5, 19, 13, 9, steel).r(5, 19, 13, 2, white).r(7, 22, 2, 5, c.glass);
  } else if (k === "yelken" || k === "deniz") {
    g.r(10, 2, 2, 26, wood).e(11, 16, 10, 10, white).e(11, 16, 6, 6, iron);
    for (const x of [2, 17]) g.r(x, 14, 4, 5, red);
    for (const y of [7, 22]) g.r(9, y, 5, 4, red);
  } else {
    block(g, 2, 12, 18, 6, 11, col);
    for (const y of [19, 24]) g.r(3, y, 15, 4, dk(col)).r(8, y + 1, 6, 1, cream);
    if (k === "kagit" || k === "baski") g.r(4, 9, 13, 7, steel).r(4, 8, 13, 6, white).r(5, 10, 9, 1, col);
    else if (k === "ev" || k === "elisi" || k === "taki") g.e(10, 12, 7, 4, c.clay).e(10, 11, 6, 3, gold).e(10, 10, 5, 2, dark);
    else g.r(3, 14, 14, 2, steel).r(11, 8, 4, 7, iron).r(5, 7, 13, 3, steel).r(6, 9, 2, 3, gold);
  }
  return stand(g);
}
