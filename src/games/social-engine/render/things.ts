// Everything that stands in the street or in a room and is not a person: benches, lamps, trees, carts, shelves, beds,
// boats, the tram and the ferry. Each is drawn once, pixel by pixel, lit from the top left, with a dark line round it.
import { hash } from "../core/rng.ts";
import * as duraklar from "../world/areas/daramcik.duraklar.ts";
import { CLEAR, OUT, Pix, blend, dk, hex, lt, type Ink } from "./pix.ts";
import { word, wordWidth, write } from "./font.ts";
import { still } from "./wheels.ts";
import { block, c, planks } from "./kit.ts";
import { FURNITURE } from "./furniture.ts";
import { FIT } from "../world/oda.ts";
import { SHOPFIT, aisle, fitting, shopTrade } from "./shopfit.ts";
import { YER } from "./yer.ts";
import { HERE, type Building } from "../world/district.ts";
import { roomCity } from "./buildings.ts";
import { resim } from "./resim.ts";
import type { Resim } from "../world/plan.ts";

/** A picture, where its top left corner goes from the corner of its cell, and the shadow it throws (x, y, rx, ry from there). */
export type Thing = { cv: HTMLCanvasElement; g: Pix; ox: number; oy: number; sh?: [number, number, number, number]; lit?: HTMLCanvasElement; neon?: [number, number, number, number, string]; parlak?: Resim["parlak"]; projektor?: Resim["projektor"] };

const fruit = (g: Pix, x: number, y: number, ink: Ink): void => {
  g.r(x, y, 3, 3, ink).p(x, y, lt(ink, 2)).p(x + 2, y + 2, dk(ink)).p(x + 1, y + 2, dk(ink, 0.6));
};
const bottle = (g: Pix, x: number, y: number, ink: Ink): void => {
  g.r(x, y + 2, 2, 5, ink).p(x, y + 1, ink).p(x, y, c.cream).p(x + 1, y + 3, lt(ink, 2));
};

type Make = (a: number) => Omit<Thing, "cv" | "lit"> & { lit?: Pix };
/** A bar and a grocery share their counter cells, never their merchandise. */
export function roomProp(k: string, room?: Building | null): string {
  if (k === "chair") return "stool";
  if (room && (k === "mal" || k === "crate" || k === "planter" || k === "table")) {
    const trade = shopTrade(room.id);
    if (trade && (k === "mal" || (room.id.includes(".") && (k !== "table" || trade === "lokanta")))) {
      const key = "mal." + trade + "." + k;
      MAKE[key] ??= (a) => {
        if (k !== "mal" || a === FIT.bread) return aisle(trade, k, roomCity());
        return a >= FIT.wall ? fitting(trade, a, roomCity()) : MAKE.mal(a);
      };
      return key;
    }
  }
  if (room && (k === "counter" || k === "shelf") && /\.(bar|votka)$/.test(room.id) && roomCity() === "varsova") return k === "shelf" ? "barShelf" : "barCounter";
  return k;
}
const MAKE: Record<string, Make> = {
  ...FURNITURE,
  ...SHOPFIT,
  ...YER,
  bench: (a) => {
    if (a) {
      // facing the water, seen along its side
      const g = new Pix(18, 34);
      g.r(3, 24, 2, 8, c.iron).r(13, 26, 2, 6, c.iron);
      g.r(2, 2, 5, 25, c.wood).r(2, 2, 5, 1, lt(c.wood, 2)).r(2, 2, 1, 25, lt(c.wood, 1.4)).r(6, 3, 1, 24, dk(c.wood, 1.4));
      for (const y of [8, 14, 20]) g.r(2, y, 5, 1, dk(c.wood, 1.4));
      g.r(7, 6, 9, 21, lt(c.wood, 0.9)).r(9, 6, 1, 21, dk(c.wood)).r(12, 6, 1, 21, dk(c.wood)).r(15, 6, 1, 21, dk(c.wood, 1.2)).r(7, 26, 9, 2, dk(c.wood, 1.6));
      g.r(7, 5, 9, 2, c.iron).r(7, 24, 9, 2, c.iron).r(7, 5, 9, 1, lt(c.iron));
      return { g: g.line(), ox: 0, oy: -14, sh: [11, 17, 9, 4] };
    }
    const g = new Pix(26, 19);
    planks(g, 1, 1, 24, 8, c.wood, 4);
    g.r(3, 9, 2, 2, c.iron).r(21, 9, 2, 2, c.iron);
    planks(g, 1, 10, 24, 4, lt(c.wood, 0.8), 4);
    g.r(3, 14, 2, 4, c.iron).r(21, 14, 2, 4, c.iron);
    return { g: g.line(), ox: -3, oy: -6, sh: [12, 12, 13, 4] };
  },
  lamp: () => {
    const draw = (on: boolean): Pix => {
      const g = new Pix(13, 48);
      g.r(6, 14, 2, 31, c.iron).r(6, 14, 1, 31, lt(c.iron)).r(4, 43, 6, 3, c.iron).r(5, 41, 4, 2, c.iron).r(5, 24, 4, 1, lt(c.iron));
      g.r(5, 1, 3, 1, c.iron).r(3, 2, 7, 2, c.iron).r(3, 4, 7, 8, on ? hex("#ffe9a0") : hex("#cfe3e8")).r(4, 4, 2, 8, on ? c.white : hex("#f2fbff")).r(6, 4, 1, 8, on ? hex("#ffc93f") : hex("#9fb8c4")).r(4, 12, 5, 2, c.iron);
      return g.line();
    };
    return { g: draw(false), lit: draw(true), ox: -6, oy: -45, sh: [3, 1, 6, 2] };
  },
  cart: () => {
    const g = new Pix(32, 40);
    // the glass case full of simit, under a striped roof
    for (let i = 0; i < 28; i++) g.r(2 + i, 3, 1, 5, Math.floor(i / 4) % 2 ? c.white : c.red).p(2 + i, 8, Math.floor(i / 4) % 2 ? dk(c.white) : dk(c.red));
    g.r(2, 3, 28, 1, lt(c.red, 2)).r(4, 9, 1, 13, c.steel).r(27, 9, 1, 13, c.steel);
    g.r(5, 11, 22, 11, hex("#bfeaf2")).r(5, 16, 22, 1, c.steel);
    for (const y of [12, 17]) for (let x = 6; x < 25; x += 5) g.r(x, y, 4, 4, hex("#d98a35")).r(x + 1, y + 1, 2, 2, hex("#8a4a1c")).p(x, y, hex("#ffd98a"));
    g.r(3, 22, 26, 9, c.red).r(3, 22, 26, 1, lt(c.red, 2)).r(27, 22, 2, 9, dk(c.red)).r(3, 30, 26, 1, dk(c.red, 2)).r(6, 25, 20, 3, c.gold).r(6, 27, 20, 1, dk(c.gold));
    for (const x of [8, 24]) g.e(x, 34, 4, 4, c.dark).e(x, 34, 2.4, 2.4, c.steel).p(x, 34, c.dark);
    return { g: g.line(), ox: -6, oy: -24, sh: [12, 13, 16, 4] };
  },
  /** Sadık's: a grill on two wheels under a parasol; or, once he has been given a paper for it, a kiosk with a name over it. */
  kofte: (a) => {
    const g = new Pix(38, 46),
      et = hex("#7a4326"),
      nar = hex("#ff7a2a"),
      cam = hex("#5c9c74");
    if (a) {
      // the roof, and on it what had been promised: VAAT
      g.r(1, 4, 36, 9, dk(cam)).r(1, 4, 36, 1, lt(cam, 2)).r(3, 5, 32, 7, hex("#22402f"));
      const V = [[0, 0], [0, 1], [0, 2], [1, 3], [1, 4], [2, 0], [2, 1], [2, 2]],
        A = [[1, 0], [0, 1], [2, 1], [0, 2], [1, 2], [2, 2], [0, 3], [2, 3], [0, 4], [2, 4]],
        T = [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2], [1, 3], [1, 4]];
      [V, A, A, T].forEach((h, i) => h.forEach(([x, y]) => g.p(8 + i * 6 + x, 6 + y, hex("#ffe9a0")).p(9 + i * 6 + x, 6 + y, hex("#ffc93f"))));
      for (let i = 0; i < 36; i++) g.r(1 + i, 13, 1, 3, Math.floor(i / 4) % 2 ? c.cream : cam);
      g.r(3, 16, 2, 24, c.woodD).r(33, 16, 2, 24, c.woodD).r(5, 16, 28, 11, hex("#3a2a3c")).r(5, 16, 28, 1, hex("#ffd98a"));
      g.r(8, 18, 5, 7, hex("#d98a35")).r(8, 18, 5, 1, hex("#ffd98a")).r(15, 19, 4, 6, c.red).r(21, 18, 9, 1, c.steel).r(22, 19, 1, 4, c.steel).r(26, 19, 1, 5, c.steel);
    } else {
      // a parasol of cream and green on a pole
      for (let i = 0; i < 34; i++) {
        const h = 3 + Math.round(Math.sin((i / 33) * Math.PI) * 5);
        g.r(2 + i, 12 - h, 1, h, Math.floor(i / 5) % 2 ? c.cream : cam).p(2 + i, 12, Math.floor(i / 5) % 2 ? dk(c.cream) : dk(cam));
      }
      g.r(18, 2, 2, 2, c.gold).r(18, 13, 2, 14, c.woodD);
      // half loaves in a glass at one side
      g.r(24, 18, 10, 9, hex("#bfeaf2")).r(24, 18, 10, 1, c.white);
      for (const [x, y] of [[25, 23], [29, 23], [27, 20]]) g.r(x, y, 4, 3, hex("#d98a35")).r(x, y, 4, 1, hex("#ffd98a"));
    }
    // the grill, and what lies on it
    g.r(3, 27, 32, 4, hex("#2c2733")).r(3, 27, 32, 1, hex("#4a4354"));
    for (let x = 5; x < 22; x += 2) g.p(x, 30, x % 4 ? nar : hex("#ffc93f"));
    for (const x of [5, 9, 13, 17]) g.r(x, 26, 3, 2, et).r(x, 26, 3, 1, lt(et, 1.4));
    g.r(3, 31, 32, 8, a ? cam : c.wood).r(3, 31, 32, 1, lt(a ? cam : c.wood, 1.6)).r(33, 31, 2, 8, dk(a ? cam : c.wood)).r(3, 38, 32, 1, dk(a ? cam : c.wood, 2));
    if (a) planks(g, 3, 32, 30, 7, cam, 5);
    else planks(g, 3, 32, 30, 6, c.wood, 5);
    if (a) g.r(4, 39, 30, 4, c.woodD);
    else for (const x of [10, 28]) g.e(x, 40, 4, 4, c.dark).e(x, 40, 2.4, 2.4, c.steel).p(x, 40, c.dark);
    return { g: g.line(), ox: -9, oy: -30, sh: [12, 12, 18, 4] };
  },
  crate: (a) => {
    const f = [c.red, hex("#ffd23f"), hex("#8a4fc0"), hex("#7fc850")][a % 4],
      g = new Pix(20, 20);
    g.r(1, 2, 18, 7, dk(c.wood));
    for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) fruit(g, 2 + i * 3 + (j ? 1 : 0), 2 + j * 3, f);
    planks(g, 1, 9, 18, 8, c.wood, 4);
    g.r(1, 9, 2, 9, c.woodD).r(17, 9, 2, 9, c.woodD);
    return { g: g.line(), ox: 0, oy: -4, sh: [11, 13, 11, 4] };
  },
  books: (a) => {
    const g = new Pix(22, 26),
      ink = [c.red, c.blue, c.gold, c.teal, c.violet, c.cream, c.orange, c.green];
    g.r(1, 1, 20, 24, c.woodD).r(2, 2, 18, 9, dk(c.woodD, 2)).r(2, 13, 18, 9, dk(c.woodD, 2));
    for (const y of [2, 13]) for (let i = 0; i < 9; i++) {
      const h = 7 + Math.floor(hash(i, y, a) * 3),
        k = ink[Math.floor(hash(i, y, a + 9) * ink.length)];
      g.r(2 + i * 2, y + 9 - h, 2, h, k).p(2 + i * 2, y + 10 - h, lt(k, 2)).r(3 + i * 2, y + 9 - h, 1, h, dk(k, 0.7));
    }
    g.r(1, 11, 20, 1, lt(c.wood)).r(1, 22, 20, 1, lt(c.wood));
    return { g: g.line(), ox: -1, oy: -11, sh: [12, 13, 11, 4] };
  },
  table: () => {
    const g = new Pix(24, 22);
    g.r(3, 3, 18, 9, c.white).r(2, 5, 20, 6, c.white).r(2, 11, 20, 4, dk(c.white, 0.8)).r(3, 15, 18, 1, dk(c.white, 1.6));
    g.e(8, 8, 3.6, 2.6, hex("#dfe7f5")).e(8, 8, 2, 1.4, c.orange).e(16, 8, 3.6, 2.6, hex("#dfe7f5")).e(16, 8, 2, 1.4, c.green).r(11, 4, 2, 4, c.red).p(11, 3, c.cream);
    g.r(10, 16, 4, 4, c.woodD).r(8, 19, 8, 2, c.woodD);
    return { g: g.line(), ox: -2, oy: -6, sh: [11, 13, 10, 4] };
  },
  ttable: () => {
    const g = new Pix(20, 21);
    if (roomCity() === "varsova") {
      g.r(9, 12, 2, 6, c.iron).r(6, 17, 8, 2, c.iron).e(10, 9, 9, 5, c.woodD).e(10, 7, 9, 5, lt(c.wood));
      g.e(7, 8, 4, 2, c.cream).r(5, 4, 4, 4, c.white).r(5, 4, 4, 1, c.woodD).r(9, 5, 1, 2, c.white);
      g.e(14, 6, 3, 2, c.white).e(14, 5, 2, 1.5, c.orange).p(13, 4, c.cream);
      return { g: g.line(), ox: 0, oy: -5, sh: [11, 13, 8, 3] };
    }
    g.e(10, 7, 8.5, 5.5, c.red);
    for (let y = 2; y < 13; y++) for (let x = 2; x < 18; x++) if (g.at(x, y) !== CLEAR && ((x >> 1) + (y >> 1)) % 2) g.p(x, y, c.white);
    g.over(0, 11, 20, 3, (k) => dk(k, 1.2)).r(9, 13, 2, 5, c.iron).r(6, 17, 8, 2, c.iron);
    for (const x of [6, 12]) g.r(x, 4, 3, 4, hex("#c8371f")).r(x, 3, 3, 1, c.cream).r(x - 1, 8, 5, 1, c.white);
    return { g: g.line(), ox: 0, oy: -5, sh: [11, 13, 8, 3] };
  },
  stool: () => {
    const g = new Pix(14, 14);
    g.r(2, 2, 10, 5, c.gold).r(2, 2, 10, 1, lt(c.gold, 2)).r(2, 6, 10, 1, dk(c.gold)).l(3, 3, 10, 5, dk(c.gold)).l(10, 3, 3, 5, dk(c.gold)).r(3, 7, 2, 5, c.wood).r(9, 7, 2, 5, c.woodD);
    return { g: g.line(), ox: 3, oy: 0, sh: [11, 13, 6, 2] };
  },
  barShelf: (a) => {
    const g = new Pix(22, 32, hex("#281b38"));
    for (const y of [2, 12, 22]) {
      g.r(0, y - 1, 22, 1, hex("#df6788")).r(1, y, 20, 8, hex("#582a4a"));
      for (let i = 0; i < 4; i++) {
        const x = 2 + i * 5, ink = [c.gold, c.teal, c.steel, c.clay, c.green][(i + a + y) % 5];
        g.r(x, y + 3, 3, 5, dk(ink)).r(x + 1, y, 1, 4, ink).r(x, y + 5, 3, 2, c.cream).p(x, y + 3, lt(ink, 2));
      }
    }
    return { g, ox: -1, oy: -17 };
  },
  barCounter: () => {
    const g = new Pix(22, 28);
    block(g, 0, 7, 22, 11, 9, hex("#672d42"));
    g.r(0, 17, 22, 2, hex("#fe82aa")).r(0, 24, 22, 1, c.gold);
    for (const x of [5, 15]) g.e(x, 12, 3, 1.5, c.cream).r(x - 1, 8, 2, 4, c.steel).e(x, 7, 3, 2.5, c.glass).r(x - 2, 6, 4, 1, c.white);
    return { g: g.line(), ox: -1, oy: -12 };
  },
  counter: (a) => {
    const g = new Pix(22, 28),
      coffee = !a && roomCity() === "varsova",
      ink = coffee ? hex("#33555c") : [c.woodD, hex("#2f7d54"), hex("#a8482f")][a % 3];
    block(g, 0, 7, 22, 11, 9, ink);
    g.r(2, 9, 18, 7, lt(ink, 1.8)).r(2, 15, 18, 1, lt(ink, 0.8)).r(3, 21, 16, 4, dk(ink)).r(3, 21, 16, 1, lt(ink));
    if (a === 1) g.r(3, 4, 9, 9, c.steel).r(4, 5, 7, 4, hex("#7dffb0")).r(3, 12, 9, 1, dk(c.steel)).r(5, 10, 5, 1, c.dark).r(14, 10, 5, 4, c.gold).r(14, 10, 5, 1, lt(c.gold, 2));
    else if (a === 2) g.r(1, 5, 20, 10, hex("#c9f1f6")).r(1, 5, 20, 1, c.white).r(3, 8, 5, 5, c.orange).r(3, 8, 5, 1, lt(c.orange, 2)).r(9, 8, 5, 5, c.gold).r(9, 8, 5, 1, lt(c.gold, 2)).r(15, 8, 4, 5, c.green).r(15, 8, 4, 1, lt(c.green, 2));
    else if (coffee) {
      // Curved glass pastry case, cream cakes on the upper shelf.
      g.r(1, 5, 20, 12, c.glass).r(2, 6, 18, 10, hex("#533441")).r(1, 10, 20, 1, c.white).r(0, 17, 22, 2, c.gold);
      for (const x of [3, 9, 15]) g.r(x, 7, 4, 3, c.cream).p(x + 1, 6, c.red).e(x + 2, 14, 2.3, 1.7, c.clay).r(x + 1, 13, 2, 1, c.cream);
      g.l(3, 9, 6, 6, c.white).l(14, 15, 17, 12, c.white);
    } else for (const x of [4, 9, 14]) g.e(x + 1, 13, 2.6, 1.8, c.white).r(x, 9, 3, 4, c.red).r(x, 8, 3, 1, c.cream).p(x, 10, lt(c.red, 2));
    return { g: g.line(OUT), ox: -1, oy: -12 };
  },
  shelf: (a) => {
    // from above: boxes and jars on the top board, and under its lip the front of two rows of goods
    const g = new Pix(22, 32),
      ink = [c.red, c.gold, c.teal, c.blue, c.green, c.orange, c.pink, c.violet],
      any = (i: number, s: number): Ink => ink[Math.floor(hash(i, s, a + 3) * ink.length)];
    g.r(1, 1, 20, 12, lt(c.wood, 0.5)).r(1, 1, 20, 1, lt(c.wood, 2)).r(1, 1, 1, 12, lt(c.wood, 1.6)).r(20, 2, 1, 11, dk(c.wood)).r(1, 12, 20, 1, dk(c.wood, 1.4));
    for (let i = 0; i < 3; i++) {
      const k = any(i, 9),
        x = 2 + i * 6;
      if (hash(i, a, 7) > 0.45) g.r(x, 3, 6, 7, k).r(x, 3, 6, 1, lt(k, 2)).r(x + 5, 3, 1, 7, dk(k)).r(x, 9, 6, 1, dk(k)).r(x + 2, 3, 1, 7, c.cream);
      else for (const [u, v] of [[0, 3], [3, 3], [1, 6]]) g.e(x + u + 1.5, v + 1.5, 1.6, 1.6, k).p(x + u + 1, v + 1, lt(k, 2));
    }
    for (let s = 0; s < 2; s++) {
      const y = 13 + s * 9;
      g.r(1, y, 20, 9, c.woodD).r(2, y, 18, 8, dk(c.woodD, 2));
      const kind = Math.floor(hash(a, s, 5) * 3);
      for (let i = 0; i < 6; i++) {
        const k = any(i, s);
        if (kind === 0) bottle(g, 3 + i * 3, y + 1, k);
        else if (kind === 1) g.r(2 + i * 3, y + 2, 3, 6, k).r(2 + i * 3, y + 4, 3, 1, c.cream).r(4 + i * 3, y + 2, 1, 6, dk(k));
        else {
          fruit(g, 2 + i * 3, y + 5, k);
          fruit(g, 3 + i * 3, y + 2, k);
        }
      }
      g.r(1, y + 8, 20, 1, lt(c.wood, 0.6));
    }
    return { g: g.line(OUT), ox: -1, oy: -17 };
  },
  fridge: () => {
    const g = new Pix(20, 34);
    g.r(1, 1, 18, 10, lt(c.white, 0.6)).r(1, 1, 18, 1, hex("#ffffff")).r(17, 2, 2, 9, dk(c.white, 0.6)).r(4, 4, 11, 1, dk(c.white, 0.9)).r(4, 6, 11, 1, dk(c.white, 0.9)).r(4, 8, 11, 1, dk(c.white, 0.9));
    g.r(1, 11, 18, 22, c.white).r(17, 11, 2, 22, dk(c.white)).r(1, 11, 18, 4, c.red).r(3, 12, 10, 2, c.white).r(3, 16, 13, 14, hex("#5fd0ee")).r(3, 16, 3, 14, hex("#c4f3ff"));
    for (let s = 0; s < 2; s++) {
      for (let i = 0; i < 5; i++) bottle(g, 5 + i * 2, 16 + s * 7, [c.red, c.green, c.orange, c.white, c.violet][(i + s) % 5]);
      g.r(3, 23 + s * 7, 13, 1, c.steel);
    }
    g.r(16, 20, 1, 5, c.steel).r(1, 31, 18, 2, dk(c.steel, 2));
    return { g: g.line(OUT), ox: 0, oy: -19 };
  },
  bed: () => {
    const g = new Pix(42, 34);
    block(g, 0, 1, 42, 26, 5, c.woodD);
    g.r(2, 3, 38, 22, hex("#f4ecff")).r(2, 24, 38, 1, dk(hex("#f4ecff")));
    g.r(3, 6, 11, 15, c.white).r(3, 6, 11, 1, hex("#ffffff")).r(3, 20, 11, 1, dk(c.white)).r(13, 7, 1, 13, dk(c.white, 0.6));
    const city = roomCity(), b = hex(city === "varsova" ? "#216964" : city === "izmir" ? "#238da8" : city === "ankara" ? "#986253" : "#3f74d8");
    g.r(17, 3, 23, 23, b).r(17, 3, 3, 23, lt(b, 2)).r(38, 3, 2, 23, dk(b)).r(17, 25, 23, 1, dk(b, 1.6));
    if (city === "varsova") {
      for (let y = 5; y < 24; y += 6) g.r(20, y, 18, 1, lt(b, 1.7));
      for (let x = 21; x < 38; x += 6) g.r(x, 3, 1, 22, lt(b, 1.7));
      g.r(30, 2, 8, 23, hex("#8e3759")).r(31, 2, 1, 23, c.cream).r(36, 2, 1, 23, c.cream);
    } else for (let y = 6; y < 24; y += 6) for (let x = 23; x < 38; x += 6) g.r(x, y, 2, 2, c.gold);
    g.r(0, 0, 3, 29, lt(c.wood)).r(0, 0, 3, 1, lt(c.wood, 2));
    return { g: g.line(OUT), ox: -1, oy: -10 };
  },
  sofa: () => {
    const g = new Pix(24, 42),
      k = hex(roomCity() === "varsova" ? "#31658a" : "#d8534a");
    g.r(1, 1, 21, 38, k).r(1, 1, 6, 38, lt(k, 0.9)).r(1, 1, 1, 38, lt(k, 2)).r(1, 1, 21, 5, lt(k)).r(1, 33, 21, 6, dk(k)).r(7, 7, 14, 12, lt(k, 1.6)).r(7, 20, 14, 12, lt(k, 1.6)).r(7, 18, 14, 1, dk(k)).r(7, 31, 14, 1, dk(k)).r(20, 7, 1, 25, dk(k));
    g.r(9, 9, 6, 6, c.gold).r(9, 14, 6, 1, dk(c.gold)).r(2, 39, 3, 2, c.woodD).r(18, 39, 3, 2, c.woodD);
    return { g: g.line(OUT), ox: -1, oy: -12 };
  },
  wardrobe: () => {
    // a suitcase on top of it, as in every flat in the district
    const g = new Pix(22, 36);
    g.r(1, 1, 20, 11, lt(c.wood, 1)).r(1, 1, 20, 1, lt(c.wood, 2.2)).r(20, 2, 1, 10, dk(c.wood)).r(1, 11, 20, 1, dk(c.wood));
    g.r(4, 3, 11, 7, c.teal).r(4, 3, 11, 1, lt(c.teal, 2)).r(4, 9, 11, 1, dk(c.teal, 1.4)).r(6, 3, 1, 7, c.woodD).r(12, 3, 1, 7, c.woodD).r(8, 5, 3, 2, c.gold);
    g.r(1, 12, 20, 21, c.wood).r(19, 12, 2, 21, dk(c.wood)).r(3, 14, 7, 16, lt(c.wood, 0.6)).r(12, 14, 7, 16, lt(c.wood, 0.6)).r(9, 14, 1, 16, dk(c.wood)).r(18, 14, 1, 16, dk(c.wood)).r(10, 12, 2, 20, c.woodD).p(9, 22, c.gold).p(12, 22, c.gold).r(2, 32, 3, 3, c.woodD).r(17, 32, 3, 3, c.woodD);
    return { g: g.line(OUT), ox: -1, oy: -21 };
  },
  stove: () => {
    const g = new Pix(22, 32);
    block(g, 1, 3, 19, 14, 14, c.steel);
    g.e(6, 13, 3.4, 2.6, c.dark).e(15, 13, 3.4, 2.6, c.dark).e(15, 7, 3.4, 2.4, c.dark).e(15, 13, 1.6, 1.2, c.red);
    g.e(6.5, 8, 5, 4, dk(c.red)).e(6.5, 7, 4.6, 3.6, c.red).e(6.5, 7, 3, 2.2, hex("#ffb35a")).p(4, 5, lt(c.red, 2)).p(5, 5, lt(c.red, 2)).r(0, 7, 2, 1, c.iron).r(11, 7, 2, 1, c.iron);
    g.r(3, 18, 2, 1, c.red).r(7, 18, 2, 1, c.red).r(11, 18, 2, 1, c.red).r(3, 20, 13, 9, c.dark).r(4, 21, 11, 6, hex("#ff8a2a")).r(4, 25, 11, 2, c.gold).r(3, 20, 13, 1, c.steel);
    return { g: g.line(OUT), ox: -1, oy: -17 };
  },
  kitchen: (a) => {
    const g = new Pix(22, 32),
      k = hex("#cdd6e4");
    block(g, 0, 3, 22, 14, 14, k);
    if (a) g.r(3, 5, 15, 9, dk(c.steel)).r(4, 6, 13, 7, hex("#8fdcf0")).r(4, 6, 13, 1, dk(c.steel, 1.6)).r(9, 2, 2, 6, c.white).r(9, 2, 4, 1, c.white).r(6, 9, 4, 2, hex("#d8f6ff"));
    else g.e(6, 8, 4.4, 3.6, dk(c.orange)).e(6, 7, 4, 3.2, c.orange).e(6, 7, 2.4, 1.8, hex("#ffe08a")).r(12, 5, 8, 9, lt(c.wood, 1)).r(12, 5, 8, 1, lt(c.wood, 2)).r(13, 7, 3, 3, c.red).r(16, 10, 3, 2, c.green).l(18, 6, 15, 12, c.steel);
    g.r(3, 20, 7, 9, dk(k, 0.7)).r(12, 20, 7, 9, dk(k, 0.7)).r(5, 21, 3, 1, c.iron).r(14, 21, 3, 1, c.iron);
    return { g: g.line(OUT), ox: -1, oy: -17 };
  },
  samovar: () => {
    const g = new Pix(20, 34),
      k = hex("#e8903a");
    if (roomCity() === "varsova") {
      // Espresso machine, two groups, pressure gauge and cups warming on top.
      block(g, 1, 20, 18, 4, 9, hex("#244854"));
      block(g, 1, 5, 18, 5, 13, c.steel);
      g.r(2, 11, 16, 3, c.red).r(3, 15, 14, 7, c.dark).e(10, 12, 2, 2, c.cream).p(10, 11, c.iron);
      for (const x of [4, 11]) g.r(x, 2, 5, 4, c.white).r(x + 1, 2, 3, 1, c.steel).r(x, 14, 5, 2, c.iron).r(x, 18, 5, 3, c.white).p(x + 2, 16, c.wood);
      g.r(2, 21, 16, 1, c.white).r(2, 25, 16, 1, c.gold);
      return { g: g.line(), ox: 0, oy: -18 };
    }
    block(g, 1, 20, 18, 4, 9, c.woodD);
    g.e(10, 14, 6, 7, k).r(6, 9, 3, 9, lt(k, 1.8)).r(14, 9, 2, 10, dk(k)).r(8, 4, 5, 4, k).r(7, 2, 7, 2, lt(k)).r(9, 0, 3, 2, c.white).r(9, 18, 3, 2, c.gold).r(3, 12, 2, 1, c.gold).r(16, 12, 2, 1, c.gold);
    return { g: g.line(OUT), ox: 0, oy: -18 };
  },
  oven: () => {
    const g = new Pix(44, 42);
    for (let y = 1; y < 40; y++) for (let x = 1; x < 43; x++) {
      const row = Math.floor(y / 4),
        k = hash(Math.floor((x + (row % 2) * 4) / 8), row, 2) > 0.5 ? hex("#c4714a") : hex("#b0603f"),
        top = y < 15;
      g.p(x, y, y % 4 === 3 || (x + (row % 2) * 4) % 8 === 7 ? (top ? hex("#9a5238") : hex("#7e3d2c")) : top ? lt(k, 1) : k);
    }
    // the top of it: warm bricks, the flue, a tray of loaves set there to rise
    g.r(1, 1, 42, 1, hex("#ffd9b0")).r(1, 14, 42, 2, hex("#e6d3b0")).r(1, 15, 42, 1, hex("#b89f78")).r(29, 3, 10, 9, dk(hex("#7e3d2c"))).r(31, 5, 6, 5, c.dark);
    g.r(4, 4, 20, 8, c.steel).r(4, 4, 20, 1, c.white);
    for (let i = 0; i < 4; i++) g.e(6.5 + i * 5, 8, 2, 2.6, hex("#e8a04a")).p(6 + i * 5, 7, hex("#ffd98a"));
    g.e(22, 27, 13, 9, c.dark).r(9, 27, 26, 9, c.dark).e(22, 30, 10, 6, hex("#ff6a1f")).e(22, 32, 7, 4, c.gold).r(9, 36, 26, 2, c.steel);
    return { g: g.line(OUT), ox: -1, oy: -27 };
  },
  booth: () => {
    const draw = (on: boolean): Pix => {
      const g = new Pix(26, 48);
      g.r(1, 1, 24, 8, c.teal).r(1, 1, 24, 1, lt(c.teal, 2)).r(1, 8, 24, 1, dk(c.teal, 2));
      write(g, 13 - (wordWidth("GİŞE") >> 1), 0, "GİŞE", on ? hex("#ffffff") : c.cream);
      g.r(3, 9, 20, 34, c.white).r(21, 9, 2, 34, dk(c.white)).r(5, 13, 15, 13, on ? hex("#ffe9a0") : hex("#355a86")).r(5, 13, 3, 13, on ? c.white : c.glass).r(4, 26, 17, 2, c.teal).r(3, 34, 20, 9, c.teal).r(21, 34, 2, 9, dk(c.teal)).r(8, 30, 9, 2, c.gold);
      return g.line(OUT);
    };
    return { g: draw(false), lit: draw(true), ox: -3, oy: -31, sh: [13, 13, 13, 4] };
  },
  barrier: () => {
    const g = new Pix(22, 17);
    for (let i = 0; i < 20; i++) g.r(1 + i, 2, 1, 5, Math.floor((i + 0) / 4) % 2 ? c.white : c.red);
    g.r(1, 2, 20, 1, lt(c.red, 1)).r(3, 7, 2, 8, c.iron).r(17, 7, 2, 8, c.iron).r(2, 0, 3, 2, c.orange).r(17, 0, 3, 2, c.orange);
    return { g: g.line(OUT), ox: -1, oy: -2, sh: [10, 13, 11, 2] };
  },
  cathouse: () => {
    const g = new Pix(24, 24);
    for (let j = 0; j < 7; j++) g.r(11 - j, 2 + j, 3 + j * 2, 1, j % 2 ? c.red : dk(c.red, 0.5));
    planks(g, 5, 9, 15, 9, c.wood, 3);
    g.e(12, 14, 3.4, 3.6, c.dark).r(9, 14, 7, 4, c.dark).r(2, 19, 5, 3, c.blue).r(3, 19, 3, 1, c.white).r(9, 19, 5, 3, c.orange).r(10, 19, 3, 1, hex("#8a4a1c"));
    return { g: g.line(OUT), ox: -2, oy: -7, sh: [12, 13, 11, 3] };
  },
  salincak: () => {
    // two ropes, two boards, and whoever is on one of them is drawn in front
    const g = new Pix(62, 50),
      bar = hex("#d8483a"),
      leg = hex("#3a6ac0");
    for (const x of [3, 56]) g.l(x, 47, x + 3, 5, leg).l(x + 1, 47, x + 4, 5, lt(leg, 0.8)).l(x + 6, 41, x + 3, 5, dk(leg)).l(x + 7, 41, x + 4, 5, dk(leg, 1.4));
    g.r(4, 3, 55, 3, bar).r(4, 3, 55, 1, lt(bar, 1.6)).r(4, 5, 55, 1, dk(bar));
    for (const [x, y] of [[13, 34], [35, 32]]) {
      g.r(x, 6, 1, y - 6, c.steel).r(x + 11, 6, 1, y - 6, c.steel);
      g.r(x - 1, y, 14, 3, c.gold).r(x - 1, y, 14, 1, lt(c.gold, 2)).r(x - 1, y + 2, 14, 1, dk(c.gold));
    }
    return { g: g.line(OUT), ox: -31, oy: -46, sh: [31, 2, 27, 3] };
  },
  kumluk: () => {
    const g = new Pix(56, 34),
      sand = hex("#e8c986");
    g.e(28, 17, 27, 16, c.woodD).e(28, 16.5, 25.5, 14.6, c.wood).e(28, 17, 23.5, 13, sand);
    for (let i = 0; i < 46; i++) {
      const x = 8 + Math.floor(hash(i, 3) * 40),
        y = 7 + Math.floor(hash(i, 5) * 20);
      if (g.at(x, y) === sand) g.p(x, y, i % 2 ? dk(sand, 0.6) : lt(sand, 0.8));
    }
    g.r(16, 12, 6, 5, c.red).r(16, 12, 6, 1, lt(c.red, 2)).l(16, 11, 21, 11, c.steel).e(37, 19, 5, 3, dk(sand, 0.5)).e(37, 17, 3.4, 3, sand).r(36, 12, 1, 3, c.woodD).r(37, 12, 3, 2, c.teal);
    return { g: g.line(OUT), ox: -28, oy: 0 };
  },
  trays: (a) => {
    const g = new Pix(22, 22);
    g.r(1, 2, 20, 11, hex("#dff3ff")).r(1, 2, 20, 1, c.white);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
      const x = 2 + i * 6 + (j % 2) * 2,
        y = 3 + j * 3,
        k = [hex("#8fb4d6"), hex("#ff9a86"), hex("#a9c0c8")][a % 3];
      g.r(x, y, 4, 2, k).p(x + 4, y, dk(k)).p(x + 4, y + 1, dk(k)).p(x, y, c.dark).p(x + 1, y, lt(k, 2));
    }
    block(g, 1, 12, 20, 1, 7, c.blue);
    return { g: g.line(OUT), ox: -1, oy: -6, sh: [11, 13, 11, 4] };
  },
  planter: (a) => {
    const g = new Pix(24, 24),
      k = [c.pink, c.gold, c.violet][a % 3];
    g.e(12, 9, 10, 6, c.leaf).e(9, 7, 5, 4, lt(c.leaf, 1.2));
    for (let i = 0; i < 11; i++) {
      const x = 3 + Math.floor(hash(i, a, 1) * 17),
        y = 3 + Math.floor(hash(i, a, 2) * 9),
        q = i % 3 ? k : c.white;
      g.r(x, y, 2, 2, q).p(x, y, lt(q, 1.4)).p(x + 1, y + 1, dk(q));
    }
    block(g, 2, 13, 20, 2, 7, hex("#d9c3a0"));
    return { g: g.line(OUT), ox: -2, oy: -8, sh: [12, 13, 12, 4] };
  },
  bikes: () => {
    const g = new Pix(30, 22);
    for (const [x, k] of [[3, c.red], [13, c.teal]] as [number, Ink][]) {
      for (const dx of [0, 10]) for (let t = 0; t < 40; t++) g.p(Math.round(x + dx + 2 + Math.cos(t / 6.3) * 3.6), Math.round(14 + Math.sin(t / 6.3) * 3.6), c.dark);
      g.l(x + 2, 14, x + 6, 7, k).l(x + 6, 7, x + 11, 7, k).l(x + 11, 7, x + 12, 14, k).l(x + 6, 8, x + 8, 14, k).l(x + 8, 14, x + 11, 8, k).r(x + 4, 5, 4, 2, c.dark).l(x + 11, 7, x + 10, 3, c.steel).r(x + 9, 3, 4, 1, c.dark);
    }
    return { g: g.line(OUT), ox: -4, oy: -5, sh: [11, 13, 13, 3] };
  },
  atm: () => {
    const draw = (on: boolean): Pix => {
      const g = new Pix(22, 42),
        k = hex("#2f6bff");
      g.r(1, 1, 20, 10, k).r(1, 1, 20, 1, lt(k, 2)).r(1, 10, 20, 1, dk(k, 2));
      write(g, 11 - (wordWidth("ATM") >> 1), 1, "ATM", hex("#ffffff"));
      g.r(2, 11, 18, 28, hex("#e8edf8")).r(18, 11, 2, 28, dk(hex("#e8edf8"))).r(4, 14, 12, 8, on ? hex("#7dffe0") : hex("#4fc3e8")).r(4, 14, 12, 1, c.white).r(5, 17, 7, 1, c.white).r(5, 19, 5, 1, c.white).r(4, 24, 7, 6, c.steel);
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) g.p(5 + i * 2, 25 + j * 2, c.dark);
      g.r(13, 25, 4, 1, c.dark).r(6, 33, 9, 2, c.dark).r(7, 33, 7, 1, c.green);
      return g.line(OUT);
    };
    return { g: draw(false), lit: draw(true), ox: -1, oy: -25, sh: [12, 13, 12, 4] };
  },
  goal: (a) => {
    const g = new Pix(16, 58);
    for (let y = 4; y < 54; y += 4) g.r(4, y, 9, 1, hex("#dfe7f5"));
    for (let x = 4; x < 13; x += 4) g.r(x, 3, 1, 51, hex("#dfe7f5"));
    const x = a ? 3 : 12;
    g.r(x, 2, 2, 54, c.white).r(3, 2, 11, 2, c.white).r(3, 54, 11, 2, c.white);
    return { g: g.line(OUT), ox: 2, oy: -21 };
  },
  fence: () => {
    const g = new Pix(20, 24);
    for (let y = 2; y < 22; y++) for (let x = 0; x < 20; x++) if ((x + y) % 5 === 0 || (x - y + 40) % 5 === 0) g.p(x, y, hex("#9fb0cc"));
    g.r(0, 1, 20, 1, c.green).r(0, 0, 20, 1, lt(c.green, 1.4)).r(0, 21, 20, 1, c.green).r(9, 0, 2, 24, dk(c.green));
    return { g, ox: 0, oy: -9 };
  },
  stall: (a) => {
    const k = [c.red, c.teal, c.gold, c.violet, c.green, c.blue, c.orange, c.pink][a % 8],
      g = new Pix(48, 48);
    const goods = [c.red, c.gold, c.green, c.orange, c.violet, hex("#ff8a6a"), hex("#7fc850"), c.cream];
    g.r(4, 14, 2, 30, c.woodD).r(42, 14, 2, 30, c.woodD);
    g.r(3, 26, 42, 10, dk(c.wood));
    for (let j = 0; j < 3; j++) for (let i = 0; i < 13; i++) fruit(g, 4 + i * 3 + (j % 2), 25 + j * 3, goods[(Math.floor(i / 3) + a) % goods.length]);
    planks(g, 3, 36, 42, 8, c.wood, 4);
    for (let i = 0; i < 44; i++) {
      const q = Math.floor(i / 6) % 2 ? c.white : k;
      g.r(2 + i, 2, 1, 14, q).p(2 + i, 2, lt(q, 2)).p(2 + i, 9, dk(q, 0.6)).r(2 + i, 16, 1, Math.floor(i / 3) % 2 ? 2 : 3, dk(q));
    }
    return { g: g.line(OUT), ox: -13, oy: -31, sh: [12, 13, 24, 5] };
  },
  tarp: () => {
    // a stall on any day but market day: poles and canvas tied in a bundle
    const g = new Pix(30, 14);
    g.r(2, 6, 26, 5, hex("#5f8f86")).r(2, 6, 26, 1, lt(hex("#5f8f86"), 1.4)).r(2, 10, 26, 1, dk(hex("#5f8f86"), 1.4)).r(6, 4, 20, 2, c.wood).r(9, 5, 1, 6, c.cream).r(20, 5, 1, 6, c.cream);
    return { g: g.line(OUT), ox: -5, oy: 1, sh: [10, 12, 14, 3] };
  },
  rug: () => {
    const g = new Pix(56, 38),
      k = hex("#d23f52");
    if (roomCity() === "varsova") {
      const ink = [hex("#92314d"), hex("#db7467"), hex("#f6c889"), hex("#2a4757"), hex("#69a899")];
      for (let x = 1; x < 55; x++) {
        const band = Math.abs(27 - x) % 13;
        g.r(x, 2, 1, 34, ink[band < 3 ? 3 : band < 7 ? 0 : band < 9 ? 1 : band < 12 ? 4 : 2]);
        if (x % 2) g.r(x, 0, 1, 2, c.cream).r(x, 36, 1, 2, c.cream);
      }
      for (const y of [5, 30]) for (let x = 1; x < 55; x += 4) g.r(x, y, 2, 1, c.cream).r(x + 2, y + 1, 2, 1, c.cream);
      return { g, ox: -8, oy: -2 };
    }
    g.r(1, 1, 54, 36, k).r(3, 3, 50, 32, c.gold).r(4, 4, 48, 30, k).r(8, 7, 40, 24, hex("#ff8a5c")).r(9, 8, 38, 22, dk(k, 0.6));
    for (let j = 0; j < 9; j++) g.r(28 - j, 10 + j, j * 2, 1, c.blue).r(28 - j, 27 - j, j * 2, 1, c.blue);
    g.r(24, 17, 8, 4, c.gold);
    for (let x = 1; x < 55; x += 3) g.p(x, 0, c.cream).p(x, 37, c.cream);
    return { g, ox: -8, oy: -2 };
  },
  // ---- small street things ----
  pot: (a) => {
    const g = new Pix(16, 24),
      k = [c.pink, c.green, c.leaf, c.red, c.gold, c.violet, c.green, c.orange, c.white, c.pink][a % 10];
    if (a % 3 === 2) g.r(7, 6, 2, 8, c.woodD).e(8, 6, 6, 5.5, c.leaf).e(6.5, 4.5, 3, 2.6, lt(c.leaf, 1.4));
    else {
      g.e(8, 9, 6, 5, c.leaf).e(6, 7, 3, 2.4, lt(c.leaf, 1.2));
      for (let i = 0; i < 7; i++) g.r(3 + Math.floor(hash(i, a, 1) * 9), 4 + Math.floor(hash(i, a, 2) * 7), 2, 2, i % 3 ? k : lt(k, 1.6));
    }
    g.r(4, 14, 8, 2, lt(c.clay)).r(5, 16, 6, 6, c.clay).r(9, 16, 2, 6, dk(c.clay)).r(5, 21, 6, 1, dk(c.clay, 1.6));
    return { g: g.line(OUT), ox: -7, oy: -20, sh: [2, 1, 6, 2] };
  },
  bin: () => {
    const g = new Pix(13, 19);
    g.r(2, 5, 9, 12, c.green).r(2, 5, 2, 12, lt(c.green)).r(9, 5, 2, 12, dk(c.green)).r(1, 3, 11, 2, dk(c.green, 0.6)).r(4, 1, 5, 2, c.green).r(4, 8, 5, 5, c.white).r(5, 9, 3, 3, c.green);
    return { g: g.line(OUT), ox: -6, oy: -15, sh: [2, 1, 6, 2] };
  },
  board: (a) => {
    const g = new Pix(16, 22);
    g.r(2, 1, 12, 16, c.wood).r(3, 2, 10, 14, hex("#24344a")).r(4, 4, 8, 1, a ? c.gold : c.pink).r(4, 7, 6, 1, c.cream).r(4, 9, 7, 1, c.cream).r(4, 11, 5, 1, c.cream).r(4, 13, 6, 1, c.gold).r(2, 17, 2, 4, c.woodD).r(12, 17, 2, 4, c.woodD);
    return { g: g.line(OUT), ox: -7, oy: -18, sh: [2, 2, 7, 2] };
  },
  /** A car left standing beyond the edge of the map. */
  car: (a) => {
    const v = still("araba", a % 6, a % 2 ? 0 : Math.PI);
    return { g: v.g, ox: v.ox, oy: v.oy, sh: [2, 2, 26, 7] };
  },
  /** Two scooters for hire under a bit of striped canvas. */
  /** What a shop of one trade has along its wall (world/oda.ts: MALLAR): ten variants to each trade. */
  mal: (a) => {
    const g = new Pix(22, 32), k = Math.floor(a / 10), n = a % 10, h = (i: number, j = 0): number => hash(i + n * 7, j, a + 5), sec = (l: string[], i: number, j = 0): Ink => hex(l[Math.floor(h(i, j) * l.length)]);
    if (k === 0 || k === 1) {
      // clothes on a rail; or bolts of cloth, standing
      g.r(1, 1, 20, 30, dk(hex("#e8dcc8"), 0.6)).r(1, 1, 20, 2, c.wood).r(1, 29, 20, 2, c.woodD);
      const l = ["#d8433a", "#2f6fae", "#f4ece0", "#3f7a4a", "#e8b84a", "#7a4d9a", "#3a4258", "#e88aa8"];
      if (k === 0) {
        g.r(2, 6, 18, 1, c.steel);
        for (let i = 0; i < 5; i++) {
          const q = sec(l, i), x = 2 + i * 4, u = 13 + Math.floor(h(i, 2) * 6);
          g.p(x + 1, 5, c.steel).r(x, 7, 3, 2, q).r(x - (i ? 0 : 0), 8, 4, u, q).r(x, 8, 1, u, lt(q, 1)).r(x + 3, 8, 1, u, dk(q, 1)).r(x + 1, 11, 1, u - 5, dk(q, 0.5));
        }
      } else for (let i = 0; i < 6; i++) {
        const q = sec(l, i, 3), x = 2 + i * 3, y = 5 + Math.floor(h(i, 4) * 6);
        g.r(x, y, 3, 29 - y, q).r(x, y, 1, 29 - y, lt(q, 1)).e(x + 1.5, y, 1.5, 1, lt(q, 1.6)).p(x + 1, y, c.woodD);
        for (let j = y + 4; j < 28; j += 5) g.p(x + 1, j, lt(q, 2));
      }
      return { g: g.line(), ox: -1, oy: -17, sh: [12, 13, 11, 4] };
    }
    if (k === 2 || k === 3) {
      // clocks on a wall, every one at another hour; or tools and parts on a board
      const duvar = hex(k === 2 ? "#6a4a5a" : "#4a5a6a");
      g.r(1, 1, 20, 30, duvar).r(1, 1, 20, 1, lt(duvar, 1.4)).r(1, 21, 20, 10, c.woodD).r(1, 20, 20, 2, lt(c.wood, 0.6));
      if (k === 2) {
        for (const [i, [x, y, r]] of ([[6, 7, 4], [16, 6, 3.4], [15, 14.5, 3.6], [5.5, 15.5, 3]] as const).entries()) {
          const t = h(i) * 6.28, q = sec(["#c9a05a", "#8a5a3a", "#d8433a", "#3f7a8a", "#e8e0d0"], i, 1);
          g.e(x, y, r, r, q).e(x, y, r - 1, r - 1, c.white).l(x - 0.5, y - 0.5, x - 0.5 + Math.cos(t) * (r - 1.4), y - 0.5 + Math.sin(t) * (r - 1.4), c.dark).l(x - 0.5, y - 0.5, x - 0.5 + Math.cos(t * 3) * (r - 2), y - 0.5 + Math.sin(t * 3) * (r - 2), c.dark);
        }
        for (let i = 0; i < 4; i++) g.r(3 + i * 5, 23, 3, 5, sec(["#c9a05a", "#c8c8d8"], i, 6)).e(4.5 + i * 5, 25.5, 1.4, 1.4, c.white);
      } else {
        for (let i = 0; i < 5; i++) {
          const x = 3 + i * 4, u = 7 + Math.floor(h(i) * 7);
          g.r(x, 3, 1, u, sec(["#d8b04a", "#c8433a", "#c8a070"], i)).r(x - 1, 2 + u, 3, 3, c.steel).p(x - 1, 2 + u, lt(c.steel, 2));
        }
        for (let i = 0; i < 3; i++) g.r(2 + i * 6, 23, 6, 6, sec(["#c8433a", "#2f6fae", "#e8b84a"], i, 2)).r(3 + i * 6, 25, 4, 2, c.cream);
      }
      return { g: g.line(), ox: -1, oy: -17, sh: [12, 13, 11, 4] };
    }
    // boards with something on them
    g.r(1, 1, 20, 30, dk(c.woodD, 1.6));
    for (const y of [10, 20, 30]) g.r(1, y, 20, 1, lt(c.wood, 0.8));
    g.r(1, 1, 1, 30, c.wood).r(20, 1, 1, 30, c.wood).r(1, 1, 20, 1, lt(c.wood, 1.4));
    for (let s = 0; s < 3; s++) {
      const y = 10 + s * 10;
      if (k === 4) for (let i = 0; i < 3; i++) {
        // copper: pots, a jug, a tray on its edge
        const x = 5 + i * 6, q = sec(["#c8763a", "#d88a4a", "#b8602f", "#d8b04a"], i, s);
        if (h(i, s + 9) < 0.35) g.e(x, y - 4.5, 3, 4, q).e(x, y - 4.5, 1.6, 2.4, dk(q, 0.8)).p(x - 2, y - 7, c.white);
        else g.e(x, y - 3, 2.8, 3, q).r(x - 3, y - 6, 6, 1, lt(q, 1.4)).p(x - 2, y - 4, c.white).p(x + 2, y - 7, q);
      } else if (k === 5) for (let i = 0; i < 3; i++) {
        // green things in pots
        const x = 5 + i * 6, q = sec(["#4a9a4a", "#6ab84a", "#3f7a4a"], i, s), f = sec(["#ff6f8f", "#ffd23f", "#ffffff", "#c87ae0"], i, s + 3);
        g.r(x - 2, y - 3, 4, 3, hex("#c8683a")).r(x - 2, y - 3, 4, 1, hex("#e88a5a")).e(x, y - 5, 3, 2.6, q).e(x - 1, y - 6, 1.6, 1.2, lt(q, 1)).p(x + 1, y - 7, f).p(x - 2, y - 5, f);
      } else if (k === 6) for (let i = 0; i < 4; i++) {
        // rolls and boxes of paper and card
        const x = 2 + i * 5, q = sec(["#d8b88a", "#c89a64", "#f4ece0", "#e8c8a0"], i, s);
        if (h(i, s) < 0.45) g.r(x, y - 7, 2, 7, q).r(x + 2, y - 6, 2, 6, dk(q, 0.6)).e(x + 1, y - 7, 1, 1, c.woodD);
        else g.r(x, y - 5, 5, 5, q).r(x, y - 5, 5, 1, lt(q, 1.2)).r(x + 2, y - 5, 1, 5, hex("#c8433a"));
      } else if (k === 7) for (let i = 0; i < 3; i++) {
        // coils of wire
        const x = 5 + i * 6, q = sec(["#c8763a", "#e8a050", "#8a2f2a", "#d8b04a"], i, s);
        g.e(x, y - 4, 3, 3.6, q).e(x, y - 4, 2, 2.6, dk(q, 0.9)).e(x, y - 4, 1, 1.2, c.dark).l(x - 2, y - 6, x + 2, y - 6, lt(q, 1.6));
      } else if (k === 8) for (let i = 0; i < 2; i++) {
        // wheels, saddles, bells
        const x = 6 + i * 9;
        if (s === 1) g.r(x - 3, y - 4, 7, 2, sec(["#8a4a2a", "#2a2430"], i)).r(x, y - 2, 1, 2, c.steel).e(x + 3, y - 2, 1.4, 1.4, c.gold);
        else g.e(x, y - 4.5, 4, 4.4, c.dark).e(x, y - 4.5, 3, 3.4, dk(c.woodD, 1.6)).l(x - 3, y - 5, x + 2, y - 5, c.steel).l(x - 0.5, y - 8, x - 0.5, y - 2, c.steel).p(x - 1, y - 5, c.gold);
      } else if (k === 9) for (let i = 0; i < 4; i++) {
        // bulbs and coils of flex
        const x = 4 + i * 5;
        if (h(i, s) < 0.6) g.e(x, y - 5, 2, 2.2, hex("#ffe9a0")).p(x - 1, y - 6, c.white).r(x - 1, y - 3, 2, 3, c.steel);
        else g.e(x, y - 3, 2.6, 2.8, sec(["#3a3a4a", "#c8433a", "#2f6fae"], i, s)).e(x, y - 3, 1, 1.2, c.cream);
      } else for (let i = 0; i < 2; i++) {
        // cardboard boxes that have not been opened yet
        const x = 2 + i * 9, u = 5 + Math.floor(h(i, s) * 4);
        g.r(x, y - u, 9, u, hex("#c89a64")).r(x, y - u, 9, 1, hex("#e8c08a")).r(x + 4, y - u, 1, u, hex("#f0dcb8")).r(x + 8, y - u, 1, u, hex("#a87a48")).r(x + 1, y - 3, 2, 1, hex("#7a5230"));
      }
    }
    return { g: g.line(), ox: -1, oy: -17, sh: [12, 13, 11, 4] };
  },
  rack: () => {
    const g = new Pix(62, 58);
    for (const [x, col, a] of [[20, 1, 1.15], [41, 2, 1.15]]) {
      const v = still("scooter", col, a);
      g.put(v.g, x + v.ox, 46 + v.oy);
    }
    g.r(3, 14, 2, 38, c.iron).r(3, 14, 1, 38, lt(c.iron)).r(57, 14, 2, 38, c.iron).r(57, 14, 1, 38, lt(c.iron));
    for (let i = 0; i < 10; i++) {
      const k = i % 2 ? c.cream : c.gold;
      g.r(1 + i * 6, 8, 6, 7, k).r(1 + i * 6, 8, 6, 1, lt(k, 2)).r(1 + i * 6, 14, 6, 2, dk(k)).r(2 + i * 6, 16, 4, 1, dk(k));
    }
    const t = word("KİRALIK", hex("#ffe9a8")),
      x = Math.round((62 - t.w) / 2);
    g.r(x - 3, 0, t.w + 6, 11, hex("#43257a")).r(x - 3, 0, t.w + 6, 1, hex("#7a5ad0")).put(t, x, 1);
    return { g: g.line(OUT), ox: -10, oy: -40, sh: [20, 12, 28, 5] };
  },
  /** The old kerb-side pump, with its lit globe. */
  pump: () => {
    const draw = (on: boolean): Pix => {
      const g = new Pix(20, 48),
        ball = on ? hex("#fff0b0") : c.cream;
      g.e(9, 7, 5.5, 5.5, ball).e(7.5, 5.5, 2, 2, c.white).r(7, 5, 4, 4, c.red).r(8, 6, 1, 2, c.cream).r(7, 13, 5, 2, c.steel);
      g.r(3, 15, 13, 28, c.red).r(3, 15, 2, 28, lt(c.red, 1.3)).r(14, 15, 2, 28, dk(c.red)).r(3, 15, 13, 1, lt(c.red, 2));
      g.r(5, 18, 9, 8, c.cream).r(6, 20, 3, 2, c.dark).r(10, 20, 3, 2, c.dark).r(6, 23, 7, 1, c.red).r(5, 29, 9, 1, c.cream).r(5, 31, 9, 1, c.cream).r(2, 43, 15, 3, c.iron).r(2, 43, 15, 1, lt(c.iron));
      g.l(16, 20, 18, 24, c.dark).l(18, 24, 18, 36, c.dark).l(18, 36, 16, 40, c.dark).r(16, 18, 3, 3, c.steel);
      return g.line(OUT);
    };
    return { g: draw(false), lit: draw(true), ox: 0, oy: -34, sh: [10, 12, 9, 3] };
  },
  flowers: (a) => {
    const g = new Pix(16, 22),
      k = [c.pink, c.gold, c.violet][a % 3];
    for (let i = 0; i < 9; i++) {
      const x = 2 + Math.floor(hash(i, a, 4) * 10),
        y = 1 + Math.floor(hash(i, a, 5) * 8);
      g.r(x + 1, y + 3, 1, 9 - y, c.leaf).r(x, y, 3, 3, i % 4 ? k : c.white).p(x + 1, y + 1, i % 4 ? c.gold : k);
    }
    g.r(3, 12, 10, 8, c.steel).r(3, 12, 10, 1, lt(c.steel, 2)).r(11, 12, 2, 8, dk(c.steel));
    return { g: g.line(OUT), ox: -7, oy: -18, sh: [2, 1, 6, 2] };
  },
  bollard: () => {
    const g = new Pix(9, 11);
    g.r(2, 1, 5, 3, c.iron).r(3, 4, 3, 5, c.iron).r(2, 1, 2, 2, lt(c.iron, 2)).r(2, 8, 5, 2, c.iron);
    return { g: g.line(OUT), ox: -4, oy: -8, sh: [1, 0, 4, 2] };
  },
  boat: (a) => {
    const g = new Pix(48, 26),
      k = [c.red, c.blue, c.gold, c.white, c.teal, c.orange, c.violet][a % 7];
    for (let j = 0; j < 9; j++) g.r(4 + j, 11 + j, 40 - j * 2 + (j < 3 ? 3 - j : 0), 1, j < 2 ? c.white : j < 6 ? k : dk(k));
    g.r(9, 9, 28, 3, c.woodD).r(9, 9, 28, 1, c.wood).r(15, 6, 3, 5, c.wood).r(28, 6, 3, 5, c.wood).l(20, 12, 38, 3, c.wood).r(37, 2, 4, 3, lt(c.wood));
    return { g: g.line(OUT), ox: -24, oy: -14 };
  },
  buoy: (a) => {
    const g = new Pix(13, 17);
    g.e(6, 10, 4, 4, a ? c.green : c.red).r(3, 9, 7, 2, c.white).r(6, 1, 1, 6, c.iron).r(4, 1, 5, 2, c.gold);
    return { g: g.line(OUT), ox: -6, oy: -11 };
  },
  notice: () => {
    const g = new Pix(20, 30);
    g.r(4, 14, 2, 14, c.woodD).r(14, 14, 2, 14, c.woodD).r(1, 2, 18, 14, c.wood).r(2, 3, 16, 12, hex("#e8c79a")).r(3, 4, 6, 5, c.white).r(11, 5, 5, 6, c.gold).r(4, 10, 5, 4, c.pink);
    return { g: g.line(OUT), ox: -9, oy: -26, sh: [2, 1, 9, 2] };
  },
  stop: () => {
    const g = new Pix(20, 44),
      k = hex("#e8353f");
    g.r(9, 12, 2, 30, c.steel).r(9, 12, 1, 30, c.white).r(6, 41, 8, 2, c.iron).e(10, 8, 8, 7.5, k).e(10, 8, 6.4, 6, c.white);
    // a small tram on the plate
    g.r(6, 5, 8, 6, k).r(7, 6, 2, 2, c.glass).r(11, 6, 2, 2, c.glass).r(7, 11, 2, 1, c.dark).r(11, 11, 2, 1, c.dark);
    return { g: g.line(OUT), ox: -9, oy: -41, sh: [2, 1, 7, 2] };
  },
};

const LEAF: Record<string, Ink[]> = {
  summer: [hex("#1f6b3a"), hex("#2f8f45"), hex("#54b84f"), hex("#9fe06a")],
  spring: [hex("#2f8a45"), hex("#46ac4d"), hex("#7ed05a"), hex("#c4f07a")],
  bloom: [hex("#b8387e"), hex("#e85a9c"), hex("#ff8fc0"), hex("#ffd0e4")],
  autumn: [hex("#a8401f"), hex("#dc6a24"), hex("#ffa030"), hex("#ffd65a")],
};
function tree(kind: "summer" | "spring" | "bloom" | "autumn" | "bare", seed: number, snow: boolean): Omit<Thing, "cv"> {
  const g = new Pix(62, 74),
    t = hex("#8a5a38");
  // the trunk, wider where it meets the ground
  g.r(28, 44, 7, 24, t).r(28, 44, 2, 24, lt(t, 1.2)).r(33, 44, 2, 24, dk(t)).r(26, 66, 11, 3, t).r(25, 68, 13, 2, dk(t)).l(28, 48, 20, 38, t).l(29, 48, 21, 38, t).l(34, 46, 42, 36, dk(t)).l(33, 46, 41, 36, t);
  if (kind === "bare") {
    for (const [a, b, x, y] of [[31, 46, 31, 18], [30, 46, 30, 20], [31, 36, 20, 22], [31, 34, 44, 20], [22, 38, 10, 28], [21, 38, 14, 20], [41, 36, 52, 26], [42, 36, 48, 16], [31, 28, 24, 12], [31, 26, 38, 10], [20, 30, 8, 22], [44, 28, 54, 18]]) g.l(a, b, x, y, dk(t, 0.5));
    if (snow) g.over(0, 0, 62, 50, (k, x, y) => (g.at(x, y - 1) === CLEAR ? hex("#ffffff") : k));
  } else {
    const [d, m, l, h] = LEAF[kind];
    const blobs: [number, number, number][] = [[31, 24, 17], [17, 30, 12], [45, 30, 12], [24, 14, 11], [40, 15, 11], [31, 37, 13], [12, 36, 7], [50, 37, 7]].map(([x, y, r], i) => [x + Math.round((hash(i, seed, 1) - 0.5) * 4), y + Math.round((hash(i, seed, 2) - 0.5) * 3), r] as [number, number, number]);
    for (const [x, y, r] of blobs) g.e(x, y + 1, r, r * 0.86, d);
    for (const [x, y, r] of blobs) g.e(x - 1, y - 1, r - 2, (r - 2) * 0.84, m);
    for (const [x, y, r] of blobs) g.e(x - 3, y - 3, r - 6, (r - 6) * 0.78, l);
    for (const [x, y, r] of blobs) if (r > 9) g.e(x - 5, y - 6, r - 10, (r - 10) * 0.7 + 1, h);
    // leaves, not a balloon: single pixels of the next tone along every edge
    for (let i = 0; i < 260; i++) {
      const x = Math.floor(hash(i, seed, 3) * 62),
        y = Math.floor(hash(i, seed, 4) * 52),
        k = g.at(x, y),
        at = [d, m, l, h].indexOf(k);
      if (at >= 0) g.p(x, y, [d, m, l, h][Math.max(0, Math.min(3, at + (hash(i, seed, 5) > 0.5 ? 1 : -1)))]);
    }
    if (snow) g.over(0, 0, 62, 50, (k, x, y) => (g.at(x, y - 1) === CLEAR || g.at(x, y - 2) === CLEAR ? hex("#f4fbff") : k));
  }
  return { g: g.line(OUT), ox: -21, oy: -59, sh: [14, 12, 23, 9] };
}

/** The gull on its stone, the middle of the square. */
function statue(): ReturnType<Make> {
  const g = new Pix(58, 74),
    s = hex("#d9cdb2"),
    b = hex("#2f9a8a");
  g.e(29, 60, 27, 11, dk(s)).e(29, 57, 27, 11, s).e(29, 56, 25, 9.5, lt(s)).e(29, 53, 19, 7.5, dk(s)).e(29, 50, 19, 7.5, s).e(29, 49, 17, 6.3, lt(s));
  g.r(21, 32, 17, 19, s).r(21, 32, 3, 19, lt(s, 1.4)).r(34, 32, 4, 19, dk(s)).r(19, 30, 21, 3, lt(s)).r(19, 32, 21, 1, dk(s)).r(24, 38, 9, 6, c.gold).r(24, 43, 9, 1, dk(c.gold));
  // wings up, as if it had just landed
  g.e(29, 22, 5, 8, b).e(28, 19, 3, 5, lt(b, 1.4)).r(27, 8, 4, 9, b).r(27, 8, 1, 9, lt(b, 1.4)).e(29, 8, 3.4, 3, b).r(32, 8, 4, 2, c.gold).p(30, 7, c.dark);
  for (let i = 0; i < 12; i++) g.r(23 - i, 20 - i, 3, 9 - (i >> 1), i % 3 ? b : lt(b)).r(33 + i, 20 - i, 3, 9 - (i >> 1), i % 3 ? dk(b, 0.7) : b);
  return { g: g.line(OUT), ox: -29, oy: -56, sh: [2, 4, 29, 9] };
}

const kept = new Map<string, Thing>();
const DURAKLAR: Record<string, Resim | undefined> = { kanal: duraklar.kanal, ruzgar: duraklar.ruzgar };
export function thing(k: string, a = 0, snow = 0): Thing {
  // another quarter may have a thing of its own by this name, or another word on its plate; a landmark of its own keeps the snow
  const key = HERE.look ? `${HERE.id}|${k}${a}${snow ? `*${snow}` : ""}` : `${k}${a}`;
  let t = kept.get(key);
  if (!t) {
    // (Daramcık has no `look`: its two shelters are drawn as data as well)
    const own = HERE.look ? HERE.look.resimler?.[k] : DURAKLAR[k],
      m = own ? resim(own, snow) : k === "statue" ? statue() : (MAKE[k] ?? MAKE.bin)(a);
    t = { ...m, cv: m.g.canvas(), lit: m.lit?.canvas() } as Thing;
    kept.set(key, t);
  }
  return t;
}
export const isThing = (k: string): boolean => k in MAKE || k === "statue" || k === "tree" || k === "chair";

/** A tree for the time of year: [bloom, autumn, bare, snow], each from 0 to 1. */
export function treeFor(a: number, season: readonly number[]): Thing {
  const [bloom, autumn, bare, snow] = season,
    kind = bare > 0.45 + (a % 5) * 0.08 ? "bare" : autumn > 0.25 + (a % 4) * 0.12 ? "autumn" : bloom > 0.25 && a % 3 === 1 ? "bloom" : bloom > 0.25 ? "spring" : "summer",
    white = snow > 0.4,
    key = `tree${kind}${a % 4}${white}`;
  let t = kept.get(key);
  if (!t) {
    const m = tree(kind, a % 4, white);
    kept.set(key, (t = { ...m, cv: m.g.canvas() } as Thing));
  }
  return t;
}

// ---- the tram -----------------------------------------------------------------------------------
/** The long new one of three cars: a dark band of glass from end to end, two pairs of doors, the floor close to the road. */
function yeniTram(lit: boolean): Pix {
  const g = new Pix(124, 50), w = hex("#eef2fa"), a = hex("#18a5b8"), cam = lit ? hex("#ffe08a") : hex("#3a6ea8"), kapi = hex("#cfd8ea");
  g.r(52, 0, 20, 1, c.iron).r(58, 1, 1, 3, c.iron).r(64, 1, 1, 3, c.iron).r(10, 5, 104, 4, dk(w, 1.4)).r(24, 3, 22, 3, dk(w, 2)).r(80, 3, 22, 3, dk(w, 2));
  g.r(4, 8, 116, 33, w).r(1, 14, 122, 25, w).r(2, 11, 120, 4, w).r(6, 8, 112, 1, c.white).r(1, 33, 122, 5, a).r(1, 33, 122, 1, lt(a, 1.6)).r(3, 40, 118, 4, hex("#2a2e44"));
  g.r(3, 14, 118, 14, hex("#1c2340"));
  for (const [x, n] of [[14, 10], [25, 10], [51, 10], [62, 10], [89, 10], [100, 10]]) g.r(x, 15, n, 12, cam).r(x, 15, 3, 12, lit ? c.white : c.glass);
  for (const x of [37, 75]) g.r(x, 12, 11, 28, kapi).r(x + 5, 12, 1, 28, c.iron).r(x + 1, 14, 3, 18, cam).r(x + 7, 14, 3, 18, cam);
  // the bellows between the cars, and the driver's glass at both ends
  for (const x of [48, 74]) g.r(x, 9, 2, 33, hex("#4a4f68"));
  for (const x of [2, 113]) g.r(x, 14, 9, 13, lit ? hex("#8fb0d8") : c.glass).r(x, 14, 9, 1, c.white);
  g.r(1, 30, 2, 3, hex("#fff6c0")).r(121, 30, 2, 3, hex("#fff6c0")).r(16, 43, 14, 2, c.dark).r(94, 43, 14, 2, c.dark);
  return g;
}
/** Warsaw's low-floor tram. Both cabs have a curved yellow rim around a dark windscreen. */
function warsawTram(lit: boolean, snow: boolean): Pix {
  const g = new Pix(124, 50), yellow = hex("#ffcd26"), red = hex("#d32439"), frame = hex("#18192a"),
    glass = lit ? hex("#ffdb8c") : hex("#365775"), gleam = lit ? c.cream : c.glass, ice = hex("#e6f5ff");
  // The pantograph, roof boxes and the red strip above the windows.
  g.r(51, 0, 21, 1, c.iron).l(61, 1, 67, 4, c.iron).l(67, 4, 54, 7, c.iron);
  for (const x of [19, 82]) {
    g.r(x, 3, 23, 5, c.iron).r(x + 1, 3, 21, 1, c.steel);
    for (let i = 2; i < 20; i += 3) g.r(x + i, 4, 1, 3, frame);
  }
  g.r(10, 6, 104, 35, yellow).r(5, 9, 114, 32, yellow).r(2, 13, 120, 26, yellow).r(1, 20, 122, 16, yellow);
  g.r(6, 9, 112, 3, red).r(10, 6, 104, 4, red).r(12, 6, 100, 1, lt(red, 2)).r(13, 12, 98, 1, lt(yellow, 2));
  g.r(3, 14, 118, 15, frame).r(2, 18, 120, 11, frame).r(14, 29, 96, 1, lt(yellow));
  g.r(4, 39, 116, 3, dk(yellow)).r(7, 42, 110, 2, frame);
  for (const x of [14, 25, 51, 63, 89, 100]) {
    g.r(x, 15, 10, 12, glass).r(x, 15, 2, 12, gleam).l(x + 2, 21, x + 7, 16, lt(glass, 1.5));
    g.e(x + 6, 23, 2, 2, c.iron).r(x + 3, 25, 6, 2, c.iron);
    if (snow) g.r(x, 15, 10, 2, ice).r(x + 8, 17, 2, 4, c.steel).p(x + 8, 22, ice).r(x, 24, 3, 3, ice);
  }
  for (const x of [36, 77]) {
    g.r(x, 13, 11, 28, frame);
    for (const u of [x + 1, x + 6]) {
      g.r(u, 15, 4, 12, glass).r(u, 28, 4, 9, dk(glass, 2)).p(u + 1, 29, yellow);
      if (snow) g.r(u, 15, 4, 2, ice).p(u, 17, ice);
    }
    g.r(x, 40, 11, 1, yellow);
  }
  for (const x of [47, 74]) g.r(x, 7, 3, 35, c.iron).r(x + 1, 8, 1, 33, frame);
  for (const x of [14, 92]) {
    g.r(x, 34, 18, 1, dk(yellow)).r(x + 2, 36, 14, 1, dk(yellow)).r(x + 2, 43, 14, 2, c.dark);
  }
  for (const x of [3, 112]) {
    g.r(x, 15, 9, 12, hex("#57839e")).r(x, 15, 9, 2, c.glass).l(x + 1, 26, x + 6, 20, frame);
    g.r(x, 31, 9, 3, frame).r(x + 2, 32, 5, 1, lit ? c.white : c.steel);
  }
  if (snow) {
    g.r(9, 6, 106, 2, ice).r(11, 5, 23, 2, c.white).r(63, 5, 38, 2, c.white);
    for (const x of [19, 82]) g.r(x, 2, 23, 2, ice).r(x + 3, 1, 13, 1, c.white);
    for (const x of [4, 113]) g.r(x, 14, 7, 2, ice).r(x, 16, 2, 3, ice);
  }
  return g;
}
export function tram(lit: boolean, yeni = false, il?: string, kar = false): Thing {
  const warsaw = yeni && il === "varsova", key = warsaw ? `tramWarsaw${lit}${kar}` : `tram${lit}${yeni}`;
  let t = kept.get(key);
  if (t) return t;
  if (yeni) {
    const g = (warsaw ? warsawTram(lit, kar) : yeniTram(lit)).line(OUT);
    kept.set(key, (t = { g, cv: g.canvas(), ox: -62, oy: -45, sh: [2, 1, 60, 4] }));
    return t;
  }
  const g = new Pix(76, 50),
    r = hex("#d8342c");
  g.r(8, 40, 14, 6, c.dark).r(54, 40, 14, 6, c.dark);
  for (const x of [12, 19, 57, 65]) g.e(x, 44, 3.4, 3.4, c.iron).p(x, 44, c.steel);
  g.r(2, 8, 72, 32, r).r(1, 12, 74, 26, r).r(1, 24, 74, 2, c.cream).r(1, 38, 74, 2, dk(r, 2)).r(3, 5, 70, 4, c.cream).r(6, 3, 64, 2, dk(c.cream)).r(3, 8, 70, 1, dk(c.cream, 1.6));
  g.r(71, 10, 3, 28, dk(r)).r(2, 10, 1, 28, lt(r, 1.6));
  for (let i = 0; i < 5; i++) {
    const x = 14 + i * 10;
    g.r(x, 11, 8, 11, lit ? hex("#ffe08a") : hex("#4a90c4")).r(x, 11, 3, 11, lit ? c.white : c.glass).r(x, 11, 8, 1, c.cream).r(x + 8, 11, 1, 11, dk(r));
  }
  for (const x of [4, 65]) g.r(x, 11, 7, 25, dk(r)).r(x + 1, 12, 5, 12, lit ? hex("#ffe08a") : hex("#4a90c4")).r(x + 1, 12, 2, 12, lit ? c.white : c.glass);
  g.r(27, 28, 22, 8, c.gold);
  write(g, 38 - (wordWidth("1914") >> 1), 27, "1914", dk(r, 2));
  g.r(37, 0, 3, 3, c.iron).r(30, 0, 16, 1, c.iron);
  g.r(74, 30, 1, 4, hex("#fff6c0")).r(1, 30, 1, 4, hex("#fff6c0"));
  t = { g: g.line(OUT), cv: g.canvas(), ox: -38, oy: -45, sh: [2, 1, 38, 4] };
  kept.set(key, t);
  return t;
}

// ---- the ferry, bow to the left ------------------------------------------------------------------
export function ferry(lit: boolean): Thing {
  const key = `ferry${lit}`;
  let t = kept.get(key);
  if (t) return t;
  const g = new Pix(250, 108),
    w = c.white,
    y = hex("#ffd23f"),
    hull = hex("#1d2b52"),
    win = lit ? hex("#ffe08a") : hex("#3f7fb0"),
    wl = lit ? c.white : c.glass;
  // the hull
  for (let j = 0; j < 34; j++) {
    const bow = Math.max(0, 26 - j) + (j > 22 ? (j - 22) * 1.4 : 0),
      stern = j > 24 ? (j - 24) : 0;
    g.r(Math.round(bow * 0.8) + 1, 70 + j, Math.round(247 - bow * 0.8 - stern), 1, j < 4 ? w : j < 6 ? y : j < 26 ? hull : dk(c.red));
  }
  g.r(20, 78, 224, 1, lt(hull, 1.4));
  // decks
  g.r(24, 46, 214, 25, w).r(24, 46, 214, 2, hex("#ffffff")).r(24, 69, 214, 2, dk(w)).r(236, 46, 2, 25, dk(w));
  g.r(40, 24, 176, 23, w).r(40, 24, 176, 2, hex("#ffffff")).r(36, 45, 184, 2, c.wood).r(214, 24, 2, 23, dk(w));
  for (let x = 30; x < 230; x += 12) g.r(x, 52, 8, 10, win).r(x, 52, 3, 10, wl).r(x, 62, 8, 1, dk(w, 1.6));
  for (let x = 48; x < 208; x += 12) g.r(x, 30, 8, 9, win).r(x, 30, 3, 9, wl).r(x, 39, 8, 1, dk(w, 1.6));
  // the bridge and the funnel
  g.r(52, 8, 34, 17, w).r(50, 6, 38, 3, c.red).r(54, 12, 30, 7, win).r(54, 12, 8, 7, wl).r(84, 9, 2, 16, dk(w));
  g.r(128, 2, 22, 23, y).r(128, 2, 22, 5, c.dark).r(146, 2, 4, 23, dk(y)).r(128, 7, 3, 18, lt(y, 2)).r(134, 12, 10, 8, c.red).r(136, 14, 6, 4, w);
  for (let x = 160; x < 210; x += 5) g.r(x, 18, 1, 6, w);
  g.r(158, 17, 54, 1, w).r(230, 34, 1, 13, c.wood).r(231, 34, 12, 8, c.red).r(234, 36, 3, 3, w);
  for (const x of [60, 100, 140, 180, 214]) g.e(x, 74.5, 4, 4, c.orange).e(x, 74.5, 1.8, 1.8, hull);
  write(g, 100, 83, "DARAMCIK", w);
  t = { g: g.line(OUT), cv: g.canvas(), ox: 0, oy: 0 };
  kept.set(key, t);
  return t;
}

/** A sign's word as a small picture for a room. */
export const roomWord = (text: string, ink: Ink): Pix => word(text, ink);
/** Coloured flags on a string, `w` pixels long. */
export function bunting(w: number): HTMLCanvasElement {
  const key = `flags${w}`;
  let t = kept.get(key);
  if (!t) {
    const g = new Pix(w, 16),
      sag = (x: number) => Math.round(Math.sin((x / w) * Math.PI) * 6);
    for (let x = 0; x < w; x++) g.p(x, 1 + sag(x), c.dark);
    const ink = [c.red, c.gold, c.teal, c.pink, c.white, c.violet];
    for (let i = 0, x = 4; x < w - 6; x += 9, i++) for (let j = 0; j < 5; j++) g.r(x + (j >> 1), 2 + sag(x + 2) + j, 5 - (j >> 1) * 2, 1, j ? ink[i % ink.length] : lt(ink[i % ink.length], 1.4));
    t = { g, cv: g.canvas(), ox: 0, oy: 0 };
    kept.set(key, t);
  }
  return t.cv;
}
export const mist = (a: Ink, b: Ink, t: number): Ink => blend(a, b, t);
