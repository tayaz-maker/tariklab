// What stands at the places with a name of their own: the enamel plates at the corners, the florist's stall, the spring on the square, the pond
// in the small park, the kiosk at the foot of the slope, the old tower in the water. Drawn like everything else in the street, pixel by pixel.
import { HERE } from "../world/district.ts";
import { hash } from "../core/rng.ts";
import { block, c, planks } from "./kit.ts";
import { wordWidth, write } from "./font.ts";
import { OUT, Pix, dk, hex, lt, type Ink } from "./pix.ts";

type Made = { projektor?: [number, number, number, string][]; g: Pix; ox: number; oy: number; sh?: [number, number, number, number]; lit?: Pix; /** What of it shines by itself at night: where, how large, and the colour it throws on the street. */ neon?: [number, number, number, number, string] };
/** What the plates say, in two lines. */
export const LEVHA: [string, string][] = [["SOKKUM", "SOKAK"], ["AMVERE", "ÇIKMAZI"], ["AMCIKLI", "YOKUŞU"], ["AMISULU", "PARKI"], ["KANGELE", "İSKELESİ"], ["AMAĞACI", "ÇAY BAHÇESİ"]];
const BLUE = hex("#1d4fae"),
  GREEN = hex("#1f7a45");
/** The word on a plate: Daramcık's own, or what the quarter one is in calls it. */
const yazi = (k: "cesme" | "cicekci" | "bufe" | "kule", own: string, any: string): string => (HERE.look ? (HERE.look.yazilar?.[k] ?? any) : own);
export const plaque = (g: Pix, x: number, y: number, words: string, bg: string, fg: string): Pix => {
  const w = wordWidth(words) + 8;
  g.r(x - (w >> 1) - 1, y - 1, w + 2, 13, OUT).r(x - (w >> 1), y, w, 11, hex(bg)).r(x - (w >> 1), y, w, 1, lt(hex(bg), 2)).r(x - (w >> 1), y + 10, w, 1, dk(hex(bg), 1.4));
  return write(g, x - (w >> 1) + 4, y + 1, words, hex(fg));
};

export const YER: Record<string, (a: number) => Made> = {
  /** A street's name on enamel, on two posts. */
  levha: (a) => {
    const list = HERE.look?.levhalar ?? LEVHA,
      [up, down] = list[a % list.length],
      w = Math.max(wordWidth(up), wordWidth(down)) + 8,
      g = new Pix(w + 2, 42),
      ink = a === 3 || a === 5 ? GREEN : BLUE;
    for (const x of [5, w - 5]) g.r(x, 22, 2, 18, c.iron).r(x, 22, 1, 18, lt(c.iron)).r(x - 1, 39, 4, 2, c.iron);
    g.r(1, 1, w, 23, ink).r(1, 1, w, 1, lt(ink, 2)).r(1, 23, w, 1, dk(ink, 1.6)).r(2, 2, w - 2, 1, c.white).r(2, 22, w - 2, 1, c.white).r(2, 2, 1, 21, c.white).r(w - 1, 2, 1, 21, c.white);
    write(g, 1 + Math.round((w - wordWidth(up)) / 2), 3, up, c.white);
    write(g, 1 + Math.round((w - wordWidth(down)) / 2), 12, down, a === 3 || a === 5 ? c.gold : c.white);
    // at night a small lamp shines on it, so that it can be read; its light lies on whoever walks by as well
    g.line(OUT);
    return { g, lit: g, ox: -(w >> 1), oy: -40, sh: [0, 0, w >> 1, 2], projektor: [[w >> 1, 11, Math.round(w * 0.62), "#ffe9c0"]] };
  },
  /** Buckets of flowers under a pink awning. */
  cicekci: () => {
    const g = new Pix(46, 58),
      ink = [c.red, c.pink, c.gold, c.white, c.violet, c.orange];
    g.r(3, 18, 2, 38, c.woodD).r(41, 18, 2, 38, c.woodD).r(5, 22, 36, 18, dk(hex("#7a3f5f")));
    // two steps of buckets, each with a head of blossom
    for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) {
      const x = 6 + i * 9 + (j ? -1 : 1),
        y = 32 + j * 13,
        k = ink[(i * 2 + j * 3) % 6];
      g.r(x, y, 7, 8, j ? c.steel : c.teal).r(x, y, 7, 1, lt(j ? c.steel : c.teal, 2)).r(x + 5, y, 2, 8, dk(j ? c.steel : c.teal));
      g.r(x, y - 3, 7, 3, c.leaf);
      for (let q = 0; q < 9; q++) g.r(x - 1 + Math.floor(hash(q, i, j + 3) * 7), y - 9 + Math.floor(hash(q, j, i + 7) * 7), 2, 2, q % 3 ? k : lt(k, 2));
    }
    planks(g, 4, 40, 38, 3, c.wood, 3);
    for (let i = 0; i < 11; i++) {
      const k = i % 2 ? c.white : c.pink;
      g.r(1 + i * 4, 12, 4, 7, k).r(1 + i * 4, 12, 4, 1, lt(k, 2)).r(1 + i * 4, 18, 4, 2, dk(k)).r(2 + i * 4, 20, 2, 1, dk(k));
    }
    plaque(g, 23, 1, yazi("cicekci", "AMGÜLÜ", "ÇİÇEK"), "#b8246a", "#fff2d0");
    return { g: g.line(OUT), ox: -3, oy: -43, sh: [20, 13, 23, 5] };
  },
  /** A spring let into a slab of old stone, with its own name over the tap. */
  cesme: () => {
    const g = new Pix(54, 58),
      s = c.stone;
    g.r(3, 14, 47, 38, s).r(3, 14, 47, 1, lt(s, 2)).r(3, 14, 1, 38, lt(s, 1.4)).r(48, 14, 2, 38, dk(s));
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) g.r(4 + i * 10 - (j % 2) * 5, 21 + j * 7, 9, 1, dk(s, 0.8)).r(3 + i * 10 + (j % 2) * 5, 15 + j * 7, 1, 6, dk(s, 0.7));
    // the arch, the tap and the water that never stops
    g.e(26, 31, 12, 12, dk(s, 1.6)).r(14, 31, 25, 15, dk(s, 1.6)).e(26, 31, 10, 10, dk(s, 2.4)).r(16, 31, 21, 15, dk(s, 2.4));
    g.r(24, 31, 5, 3, c.gold).r(25, 34, 3, 2, dk(c.gold)).r(26, 36, 1, 10, c.glass).p(26, 38, c.white).p(26, 43, c.white);
    block(g, 9, 45, 35, 4, 8, lt(s, 0.6));
    g.r(12, 46, 29, 2, hex("#3b9be0")).r(20, 46, 8, 1, c.white).r(33, 47, 4, 1, c.white);
    g.r(1, 11, 51, 4, lt(s, 1.4)).r(1, 14, 51, 1, dk(s, 1.4));
    plaque(g, 26, 1, yazi("cesme", "AMPINAR", "ÇEŞME"), "#1f6f8a", "#fff2d0");
    return { g: g.line(OUT), ox: -7, oy: -42, sh: [20, 13, 25, 5] };
  },
  /** A little water with a rim of stones, a lily and two ducks. */
  havuz: () => {
    const g = new Pix(48, 30),
      w = hex("#2f8fd8");
    g.e(23.5, 15, 22.5, 13, dk(c.stone)).e(23.5, 14, 22.5, 12.6, c.stone);
    for (let a = 0; a < 22; a++) {
      const x = Math.round(23 + Math.cos((a / 22) * 6.283) * 20.6),
        y = Math.round(13.5 + Math.sin((a / 22) * 6.283) * 11);
      g.r(x, y, 2, 1, a % 2 ? lt(c.stone, 1.6) : dk(c.stone, 1.3));
    }
    g.e(23.5, 14.5, 18.5, 9.6, dk(w)).e(23.5, 15.3, 18, 8.8, w).r(12, 11, 7, 1, c.glass).r(27, 19, 9, 1, c.glass).r(18, 21, 5, 1, c.glass);
    g.e(33, 12, 3.6, 1.8, c.green).p(33, 11, c.pink).p(34, 11, c.pink).p(33, 10, lt(c.pink, 2));
    for (const [x, y, k] of [[14, 14, c.white], [23, 12, hex("#c98a4a")]] as [number, number, Ink][]) g.r(x, y, 6, 3, k).r(x + 4, y - 3, 3, 3, k === c.white ? k : c.green).p(x + 7, y - 2, c.gold).p(x + 5, y - 2, c.dark).r(x, y + 3, 6, 1, c.glass);
    return { g: g.line(OUT), ox: -4, oy: -9 };
  },
  /** A kiosk: bottles behind glass, a hatch, and its name on the roof. */
  bufe: () => {
    const draw = (on: boolean): Pix => {
      const g = new Pix(48, 70),
        wall = hex("#f2c23a");
      g.r(4, 26, 39, 42, wall).r(4, 26, 2, 42, lt(wall, 1.6)).r(40, 26, 3, 42, dk(wall));
      g.r(7, 34, 33, 17, on ? hex("#ffe9a0") : hex("#24364f")).r(7, 41, 33, 1, c.woodD).r(7, 50, 33, 1, c.woodD);
      for (let j = 0; j < 2; j++) for (let i = 0; i < 10; i++) {
        const k = [c.green, hex("#8a4a1c"), c.red, c.white, c.blue][(i + j * 2) % 5];
        g.r(8 + i * 3, 36 + j * 9, 2, 5, k).p(8 + i * 3, 35 + j * 9, k).p(8 + i * 3, 37 + j * 9, lt(k, 2));
      }
      g.r(5, 52, 37, 3, c.wood).r(5, 52, 37, 1, lt(c.wood, 2)).r(4, 55, 39, 1, dk(wall, 1.6));
      g.r(9, 58, 12, 8, c.white).r(10, 59, 10, 3, c.red).r(26, 58, 12, 8, c.blue).r(27, 60, 10, 2, c.white);
      for (let i = 0; i < 11; i++) {
        const k = i % 2 ? c.cream : c.blue;
        g.r(2 + i * 4, 25, 4, 6, k).r(2 + i * 4, 25, 4, 1, lt(k, 2)).r(2 + i * 4, 30, 4, 2, dk(k));
      }
      plaque(g, 24, 1, yazi("bufe", "AMIVAR", "BÜFE"), "#b8202c", "#fff2d0");
      plaque(g, 24, 13, "TEKEL", "#b8202c", "#ffd23f");
      return g.line(OUT);
    };
    return { g: draw(false), lit: draw(true), ox: -4, oy: -55, sh: [20, 13, 23, 5] };
  },
  /** Older than anybody's title deed: a round tower with a red hat, up to its ankles in the sea. */
  kule: () => {
    const draw = (on: boolean): Pix => {
      const g = new Pix(66, 112),
        s = hex("#d9c9a4"),
        roof = hex("#b8402f"),
        X0 = 10,
        W = 44;
      // rocks at its foot
      for (const [x, y, r] of [[8, 104, 8], [22, 107, 9], [38, 107, 10], [54, 104, 9]] as [number, number, number][]) g.e(x, y, r, 5, dk(c.stone, 1.6)).e(x, y - 1, r - 1, 4, dk(c.stone, 0.6)).e(x - 2, y - 2, r - 4, 2, c.stone);
      for (let i = 0; i < W; i++) {
        // round: lit on the left, going dark to the right
        const u = i / (W - 1),
          k = u < 0.08 ? s : u < 0.42 ? lt(s, 1.2) : u < 0.68 ? s : u < 0.88 ? dk(s, 0.9) : dk(s, 1.7),
          dip = Math.round(Math.sin(u * Math.PI) * 4);
        g.r(X0 + i, 34, 1, 66 + dip, k);
        for (let j = 0; j < 9; j++) if (hash(Math.floor((i + (j % 2) * 5) / 9), j, 41) > 0.35 && (i + (j % 2) * 5) % 9 === 0) g.r(X0 + i, 38 + j * 7, 1, 6, dk(k, 0.8));
        for (let j = 0; j < 9; j++) g.p(X0 + i, 37 + j * 7 + Math.round(Math.sin(u * Math.PI) * 2), dk(k, 0.8));
      }
      // the gallery and its teeth
      g.r(X0 - 4, 28, W + 8, 7, s).r(X0 - 4, 28, W + 8, 1, lt(s, 2)).r(X0 - 4, 34, W + 8, 1, dk(s, 1.8)).r(X0 + W, 28, 4, 7, dk(s));
      for (let i = 0; i < 7; i++) g.r(X0 - 4 + i * 8, 24, 5, 4, s).r(X0 - 4 + i * 8, 24, 5, 1, lt(s, 2));
      // the hat, with a flag on it
      for (let j = 0; j < 20; j++) {
        const w = 4 + j * 1.9,
          x = Math.round(X0 + W / 2 - w / 2);
        g.r(x, 6 + j, Math.round(w), 1, j % 4 === 3 ? dk(roof, 1.2) : roof).r(x, 6 + j, 2, 1, lt(roof, 1.4)).r(Math.round(x + w) - 3, 6 + j, 3, 1, dk(roof, 1.4));
      }
      g.r(X0 + W / 2 - 1, 0, 1, 7, c.iron).r(X0 + W / 2, 0, 8, 4, c.gold).r(X0 + W / 2, 3, 8, 1, dk(c.gold));
      for (const [x, y] of [[20, 44], [37, 44], [29, 78]] as [number, number][]) g.r(x, y, 6, 9, OUT).r(x + 1, y + 1, 4, 7, on ? hex("#ffd86a") : hex("#35304f")).p(x + 1, y + 1, on ? c.white : hex("#5a5480"));
      // the door is on the side the stones come from
      g.r(X0 + 2, 84, 9, 16, OUT).r(X0 + 3, 86, 7, 14, c.woodD).r(X0 + 3, 86, 7, 1, c.wood).p(X0 + 8, 93, c.gold);
      plaque(g, X0 + W / 2, 60, yazi("kule", "SİKKALE", "KULE"), "#5a3a1c", "#ffe9a8");
      return g.line(OUT);
    };
    return { g: draw(false), lit: draw(true), ox: -8, oy: -98 };
  },
};
/** Where an evening begins: a board at the head of fourteen steps, tonight's posters behind glass, a box of books at the foot of a stair. */
const AKSAM: Record<string, (a: number) => Made> = {
  salon: () => {
    const g = new Pix(46, 28);
    // two legs, a board, a bar with its plates in chalk: low enough to leave the ironmonger his own name
    for (const x of [6, 38]) g.r(x, 16, 2, 9, c.woodD).r(x, 16, 1, 9, c.wood);
    g.r(3, 1, 40, 20, c.woodD).r(4, 2, 38, 18, hex("#b8246a")).r(4, 2, 38, 1, lt(hex("#b8246a"), 2));
    write(g, 8, 3, "SALON", c.white);
    g.r(12, 16, 22, 1, c.white).r(10, 14, 2, 5, c.gold).r(34, 14, 2, 5, c.gold).r(8, 15, 2, 3, hex("#4fe3e0")).r(36, 15, 2, 3, hex("#4fe3e0"));
    return { g: g.line(OUT), ox: -23, oy: -24, sh: [0, 0, 18, 2] };
  },
  afis: () => {
    const draw = (on: boolean): Pix => {
      const g = new Pix(50, 60),
        glass = on ? hex("#ffe9a0") : hex("#cfe0f0");
      for (const x of [6, 41]) g.r(x, 20, 3, 37, c.iron).r(x, 20, 1, 37, lt(c.iron, 1.6));
      g.r(3, 13, 44, 32, c.woodD).r(4, 14, 42, 30, glass).r(3, 13, 44, 1, lt(c.wood, 1.6));
      // two of them: a yellow bus that cannot stop, and a red curtain
      g.r(6, 16, 18, 26, hex("#2a1f63")).r(9, 27, 12, 6, c.gold).r(11, 28, 3, 2, hex("#2a1f63")).r(16, 28, 3, 2, hex("#2a1f63")).r(8, 34, 14, 1, c.white).r(9, 37, 12, 1, c.pink).r(9, 39, 8, 1, c.white).e(19, 20, 2, 2, c.white);
      g.r(26, 16, 18, 26, hex("#5a2440")).r(27, 17, 5, 16, c.red).r(38, 17, 5, 16, c.red).r(27, 17, 16, 3, lt(c.red)).e(35, 26, 3, 3, c.gold).r(29, 36, 12, 1, c.white).r(29, 39, 9, 1, c.gold);
      if (on) for (let i = 0; i < 7; i++) g.p(6 + i * 6, 14, c.white);
      plaque(g, 25, 1, "SİNEMA", "#1f6f8a", "#fff2d0");
      return g.line(OUT);
    };
    return { g: draw(false), lit: draw(true), ox: -25, oy: -56, sh: [0, 0, 20, 3], neon: [4, 14, 42, 30, "#ffe0a0"] };
  },
  /** The way down to a cellar that glows: an arrow of bulbs and a token as large as a plate. */
  jeton: () => {
    const draw = (on: boolean): Pix => {
      const g = new Pix(54, 34),
        ink = on ? hex("#ff4fa3") : hex("#b8246a");
      for (const x of [8, 44]) g.r(x, 20, 2, 11, c.iron).r(x, 20, 1, 11, lt(c.iron, 1.6));
      g.r(2, 5, 50, 17, hex("#1a1040")).r(2, 5, 50, 1, ink).r(2, 21, 50, 1, ink).r(2, 5, 1, 17, ink).r(51, 5, 1, 17, ink);
      write(g, 6, 9, "JETON", on ? c.white : c.cream);
      g.e(45, 13, 4.4, 4.4, c.gold).e(45, 13, 2.6, 2.6, dk(c.gold)).r(44, 11, 2, 4, lt(c.gold, 2));
      g.r(23, 23, 8, 2, c.gold).r(24, 25, 6, 1, c.gold).r(25, 26, 4, 1, c.gold).r(26, 27, 2, 1, c.gold);
      return g.line(OUT);
    };
    return { g: draw(false), lit: draw(true), ox: -27, oy: -30, sh: [0, 0, 21, 2], neon: [2, 5, 50, 17, "#ff6fb8"] };
  },
  /** A small boat, two oars, and a price nobody has changed since it was painted. */
  sandal: () => {
    const g = new Pix(74, 44);
    g.r(63, 12, 3, 30, c.woodD).r(63, 12, 1, 30, c.wood);
    for (let j = 0; j < 9; j++) g.r(3 + j, 28 + j, 46 - j * 2 + (j < 3 ? 3 - j : 0), 1, j < 2 ? c.white : j < 6 ? c.teal : dk(c.teal));
    g.r(8, 26, 34, 3, c.woodD).r(8, 26, 34, 1, c.wood).r(15, 23, 4, 5, c.wood).r(31, 23, 4, 5, c.wood).l(20, 29, 5, 18, c.cream).l(28, 29, 44, 17, c.cream).r(2, 16, 4, 4, c.cream).r(43, 15, 4, 4, c.cream).l(48, 30, 63, 32, c.cream);
    plaque(g, 50, 1, "SANDAL", "#1f6f8a", "#fff2d0");
    return { g: g.line(OUT), ox: -64, oy: -40 };
  },
  kitaplik: () => {
    const g = new Pix(64, 50);
    // a little house on a post: take one, leave one
    g.r(30, 34, 4, 13, c.woodD).r(30, 34, 1, 13, c.wood).r(17, 16, 30, 19, hex("#c0344a")).r(19, 18, 26, 15, hex("#2a1a30")).r(17, 34, 30, 1, dk(hex("#c0344a"), 1.4));
    for (let i = 0; i < 9; i++) {
      const high = 8 + Math.floor(hash(i, 3) * 5);
      g.r(20 + i * 3 - (i > 5 ? 1 : 0), 33 - high, 2, high, [c.gold, c.blue, c.white, c.green, c.pink, c.orange][(i * 5) % 6]);
    }
    for (let i = 0; i < 4; i++) g.r(15 + i, 15 - i, 34 - i * 2, 1, i % 2 ? c.wood : lt(c.wood));
    plaque(g, 32, 1, "KİTAP", "#1f7a45", "#fff2d0");
    return { g: g.line(OUT), ox: -32, oy: -46, sh: [0, 0, 12, 2] };
  },
};
Object.assign(YER, AKSAM);
/** A hoop where the market place meets the road: a board everything has been thrown at, a ring, what is left of a net. */
YER.hoop = () => {
  const g = new Pix(48, 72);
  g.r(15, 66, 17, 4, c.stone).r(15, 66, 17, 1, lt(c.stone, 2)).r(22, 26, 3, 41, c.steel).r(22, 26, 1, 41, c.white).r(24, 26, 1, 41, dk(c.steel, 1.4)).l(18, 24, 22, 34, c.iron).l(29, 24, 25, 34, c.iron);
  g.r(2, 2, 43, 26, c.cream).r(2, 2, 43, 1, c.white).r(2, 27, 43, 1, dk(c.cream, 1.6)).r(3, 3, 41, 1, c.red).r(3, 26, 41, 1, c.red).r(3, 3, 1, 24, c.red).r(43, 3, 1, 24, c.red);
  g.r(15, 12, 17, 12, c.red).r(17, 14, 13, 9, c.cream).r(8, 7, 5, 1, dk(c.cream)).r(35, 9, 4, 1, dk(c.cream)).l(36, 20, 40, 24, dk(c.cream, 1.4));
  g.r(15, 26, 17, 3, hex("#ff5a2a")).r(15, 26, 17, 1, hex("#ff9a6a")).r(16, 28, 15, 1, dk(hex("#ff5a2a"), 1.6));
  for (let y = 0; y < 9; y++) for (let x = 0; x < 6; x++) if (!(x === 4 && y > 4)) g.p(17 + x * 2 + Math.round((y / 9) * (2.5 - x) * 0.7) + (y % 2), 29 + y, c.white);
  return { g: g.line(OUT), ox: -13, oy: -60, sh: [10, 11, 13, 4] };
};
/** A board on the pavement with a palm on it: whoever stops before it has already been there, a little. */
YER.acente = () => {
  const g = new Pix(40, 50);
  g.r(6, 14, 28, 31, c.woodD).r(7, 15, 26, 29, hex("#3fa8e0")).r(7, 32, 26, 12, hex("#ffe0a0")).r(7, 30, 26, 3, hex("#2f8fd0")).e(27, 20, 3, 3, c.gold);
  g.l(15, 38, 17, 24, c.wood).l(16, 38, 18, 24, c.wood);
  for (const [x, y] of [[-7, 3], [-6, -2], [-1, -5], [5, -3], [8, 2]]) g.l(17, 24, 17 + x, 24 + y, c.leaf).l(17, 25, 17 + x, 25 + y, dk(c.leaf));
  g.r(20, 40, 11, 2, c.red).r(22, 36, 1, 5, c.white).r(19, 35, 7, 1, c.red).r(8, 45, 2, 3, c.iron).r(30, 45, 2, 3, c.iron);
  plaque(g, 20, 1, "TURİZM", "#1fa39a", "#fff2d0");
  return { g: g.line(OUT), ox: -20, oy: -47, sh: [0, 0, 14, 2] };
};
/** Paper in bales, tins flattened, a scale that has never been wrong in Cabbar's favour more than a kilo. */
YER.hurda = () => {
  const g = new Pix(44, 40);
  for (const [x, y, w, k] of [[2, 25, 20, "#c89a5a"], [5, 16, 18, "#d8b07a"], [24, 27, 17, "#4fa8e8"]] as const) {
    const h = y === 27 ? 10 : 10;
    g.r(x, y, w, h, hex(k)).r(x, y, w, 1, lt(hex(k), 2)).r(x, y + h - 1, w, 1, dk(hex(k), 1.4)).r(x + 5, y, 1, h, dk(hex(k), 2)).r(x + w - 6, y, 1, h, dk(hex(k), 2));
    for (let q = 0; q < 5; q++) g.r(x + 1 + ((q * 7) % (w - 3)), y + 2 + ((q * 3) % (h - 4)), 3, 1, q % 2 ? lt(hex(k), 1.4) : dk(hex(k)));
  }
  g.r(30, 8, 2, 20, c.steel).r(24, 12, 14, 1, c.steel).e(31, 7, 4, 4, c.white).e(31, 7, 3, 3, hex("#ffe08a")).l(31, 7, 33, 5, c.red).r(23, 13, 5, 1, c.iron).r(35, 13, 5, 1, c.iron);
  return { g: g.line(OUT), ox: -22, oy: -36, sh: [0, 0, 18, 3] };
};
/** The six plates and the tower: which, where they stand. Nothing here is in anybody's way. */
export const DIKILI: { k: string; x: number; y: number; a?: number }[] = [
  { k: "levha", x: 43.55, y: 4.65, a: 0 }, { k: "levha", x: 50.2, y: 9.35, a: 1 }, { k: "levha", x: 119, y: 15.9, a: 2 }, { k: "levha", x: 50, y: 19.7, a: 3 }, { k: "levha", x: 97.2, y: 26.2, a: 4 }, { k: "levha", x: 113.85, y: 21.95, a: 5 },
  { k: "kule", x: 115.3, y: 33 }, { k: "salon", x: 70.4, y: 9.42 }, { k: "afis", x: 41, y: 24.1 }, { k: "kitaplik", x: 100.6, y: 9.42 }, { k: "jeton", x: 79.4, y: 9.42 }, { k: "sandal", x: 97.75, y: 31.6 }, { k: "acente", x: 119.2, y: 9.42 }, { k: "hurda", x: 67.2, y: 3.6 },
];
