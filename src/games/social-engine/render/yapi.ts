// What the quarter has settled and built (sim/street/meclis.ts), drawn once each on the same grid as the rest of the street: a lamp or a bench, a hump or stripes,
// a machine for bottles or a row of bowls, a fish ten steps long or a board to let, beds of tomatoes or white lines, a watchman's box or one more eye on a
// pole; and a pavement that is what it says, or is not. It comes after the first screen (core/late.ts).
import type { World } from "../core/types.ts";
import { hash } from "../core/rng.ts";
import type { Piece } from "./feast.ts";
import { c } from "./kit.ts";
import { OUT, Pix, blend, dk, hex, lt } from "./pix.ts";
import { thing, type Thing } from "./things.ts";

const kept = new Map<string, Thing>();
const make = (key: string, f: () => Omit<Thing, "cv">): Thing => {
  let t = kept.get(key);
  if (!t) {
    const m = f();
    kept.set(key, (t = { ...m, cv: m.g.canvas() }));
  }
  return t;
};
/** Rubber, yellow and black, right across the lane. */
const kasis = (): Thing => make("kasis", () => {
  const g = new Pix(44, 9);
  for (let i = 0; i < 11; i++) g.r(i * 4, 2, 4, 5, i % 2 ? hex("#ffc93f") : hex("#2b2036"));
  g.r(0, 2, 44, 1, hex("#fff2b0")).r(0, 6, 44, 2, hex("#1a1226"));
  return { g, ox: 0, oy: -4 };
});
const cizgi = (n: number, w: number, h: number, gap: number, ink: string): Thing => make(`cizgi${n}${w}${h}${gap}`, () => {
  const g = new Pix(n * gap, h);
  for (let i = 0; i < n; i++) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (hash(i * 31 + x, y, 5) > 0.08) g.p(i * gap + x, y, hex(ink));
  return { g, ox: 0, oy: 0 };
});
/** A bottle goes in at the top, a handful comes out at the bottom. */
const otomat = (): Thing => make("otomat", () => {
  const g = new Pix(20, 36);
  g.r(1, 2, 18, 30, hex("#2fa58a")).r(1, 2, 18, 2, hex("#7fe0c4")).r(1, 2, 2, 30, hex("#55c4a6")).r(17, 4, 2, 28, hex("#1f7a66"));
  g.r(4, 6, 12, 7, hex("#fff6ea")).e(7, 9.5, 1.6, 1.6, hex("#c98a4b")).e(12, 9.5, 1.6, 1.6, hex("#8f879e")).p(6, 7, hex("#c98a4b")).p(8, 7, hex("#c98a4b")).p(11, 7, hex("#8f879e")).p(13, 7, hex("#8f879e"));
  g.e(10, 17, 3, 3, OUT).e(10, 17, 2, 2, hex("#4a4256")).r(5, 24, 10, 5, OUT).r(6, 27, 8, 2, hex("#a8693c")).p(8, 26, hex("#a8693c")).p(11, 26, hex("#a8693c")).r(2, 32, 16, 2, dk(hex("#1f7a66"), 2));
  return { g: g.line(), ox: -10, oy: -33, sh: [1, 1, 11, 4] };
});
const kap = (water: boolean): Thing => make(`kap${water}`, () => {
  const g = new Pix(12, 8);
  g.r(1, 3, 10, 3, hex(water ? "#4a8dff" : "#f2445a")).r(2, 2, 8, 2, hex(water ? "#a8e8ff" : "#a8693c")).r(1, 5, 10, 1, dk(hex(water ? "#4a8dff" : "#f2445a")));
  if (water) g.p(4, 2, hex("#ffffff"));
  return { g: g.line(), ox: -6, oy: -5 };
});
/** Ten steps long and in no hurry: chalk and road paint. */
const balik = (): Thing => make("balik", () => {
  const g = new Pix(104, 36),
    skin = hex("#3fb0c8"),
    light = hex("#ffd98a");
  for (let y = 0; y < 36; y++) for (let x = 0; x < 104; x++) {
    const u = (x - 58) / 42,
      v = (y - 18) / 13.5,
      in1 = u * u + v * v < 1,
      tail = x < 24 && Math.abs(y - 18) < (24 - x) * 0.72 + 1 && x > 2;
    if ((!in1 && !tail) || hash(x, y, 7) < 0.07) continue;
    const scale = in1 && (Math.floor((x + (Math.floor(y / 6) % 2) * 5) / 10) + Math.floor(y / 6)) % 2 === 0;
    g.p(x, y, tail ? (Math.floor(y / 4) % 2 ? hex("#ff8a5a") : light) : v > 0.42 ? light : scale ? blend(skin, hex("#1f7a9a"), 0.5) : skin);
  }
  g.e(84, 14, 4, 3.6, hex("#fff6ea")).e(85, 14, 2, 2, OUT).l(92, 22, 86, 24, hex("#c0344a")).l(56, 5, 46, 1, hex("#ff8a5a")).l(60, 5, 50, 0, hex("#ff8a5a")).l(64, 5, 54, 0, light);
  for (let y = 8; y < 29; y++) if (hash(1, y, 3) > 0.1) g.p(74 - Math.round(Math.cos(((y - 18) / 11) * 1.3) * 4) + 4, y, hex("#1f7a9a"));
  return { g, ox: 0, oy: 0 };
});
const pano = (): Thing => make("pano", () => {
  const g = new Pix(60, 56);
  g.r(10, 32, 3, 22, c.iron).r(47, 32, 3, 22, c.iron).r(10, 32, 1, 22, lt(c.iron)).r(47, 32, 1, 22, lt(c.iron));
  g.r(1, 2, 58, 31, c.iron).r(3, 4, 54, 27, hex("#fff6ea")).r(3, 4, 54, 7, hex("#f2445a"));
  // a word in no alphabet, a telephone, an arrow
  for (let i = 0; i < 6; i++) g.r(7 + i * 8, 15, 6, 6, hex(["#3a2a5a", "#8d63ea"][i % 2])).r(9 + i * 8, 17, 2, 2, hex("#fff6ea"));
  g.r(9, 25, 28, 2, hex("#8a8298")).r(42, 24, 8, 4, hex("#ffc93f")).r(8, 6, 18, 2, hex("#ffd9d9"));
  return { g: g.line(), ox: -30, oy: -54, sh: [12, 1, 40, 4] };
});
const bostan = (ripe: boolean): Thing => make(`bostan${ripe}`, () => {
  const g = new Pix(66, 40);
  for (let r = 0; r < 3; r++) {
    g.r(3, 8 + r * 11, 60, 8, hex("#7a4a2c")).r(3, 8 + r * 11, 60, 1, hex("#9a6440")).r(3, 15 + r * 11, 60, 1, hex("#5a3422"));
    for (let i = 0; i < 9; i++) {
      const x = 5 + i * 6.6,
        y = 3 + r * 11;
      g.r(Math.round(x) + 1, y, 1, 9, hex("#c8a070")).e(x + 2, y + 5, 2.4, 3, hex(i % 3 ? "#4fae55" : "#3f9a4b")).p(Math.round(x) + 1, y + 3, hex("#8ae08a"));
      if (ripe && (i + r) % 2 === 0) g.r(Math.round(x) + 2, y + 5, 2, 2, hex(r === 1 ? "#ffc93f" : "#f2445a"));
    }
  }
  g.r(0, 1, 2, 37, c.wood).r(64, 1, 2, 37, c.wood).r(0, 1, 66, 1, lt(c.wood, 1.4)).r(0, 37, 66, 2, c.woodD);
  // whose it is
  g.r(50, 28, 9, 6, hex("#fff6ea")).r(54, 34, 1, 4, c.woodD).r(52, 30, 5, 1, OUT);
  return { g, ox: 0, oy: 0 };
});
const kulube = (): Thing => make("kulube", () => {
  const g = new Pix(28, 46),
    blue = hex("#3b6fc0");
  g.r(3, 8, 22, 34, blue).r(3, 8, 2, 34, lt(blue)).r(23, 8, 2, 34, dk(blue)).r(1, 4, 26, 5, hex("#f2445a")).r(1, 4, 26, 1, hex("#ff8a9a")).r(6, 2, 16, 2, hex("#c0344a"));
  g.r(7, 13, 14, 11, OUT).r(8, 14, 12, 9, hex("#ffe9a0")).r(12, 16, 4, 4, hex("#eeb48a")).r(12, 15, 4, 1, hex("#2b3a6a")).r(11, 20, 6, 3, hex("#2b3a6a")).r(18, 19, 2, 3, hex("#c0344a"));
  g.r(6, 26, 16, 1, dk(blue)).r(9, 30, 10, 12, dk(blue)).r(17, 36, 1, 2, c.gold).r(2, 42, 24, 2, c.dark);
  return { g: g.line(), ox: -14, oy: -43, sh: [1, 1, 18, 4] };
});
const goz = (): Thing => make("mgoz", () => {
  const g = new Pix(15, 58),
    k = hex("#c4cad8");
  g.r(7, 9, 2, 46, c.iron).r(7, 9, 1, 46, lt(c.iron)).r(5, 54, 6, 2, c.iron).r(2, 4, 11, 5, k).r(2, 4, 11, 1, lt(k, 2)).r(2, 8, 11, 1, dk(k, 1.4)).r(1, 5, 2, 3, OUT).p(1, 5, hex("#8fd8ff")).p(10, 6, hex("#ff3b4a"));
  return { g: g.line(), ox: -7, oy: -55 };
});
/** Slabs, five by two: grey and even; and what becomes of them when there was only the look of it. */
const kaldirim = (good: boolean, broken: boolean): Thing => make(`kaldirim${good}${broken}`, () => {
  const g = new Pix(120, 22);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) {
    const x = i * 20,
      y = r * 11,
      k = blend(hex(good ? "#b8bccb" : "#c6bfae"), hex(good ? "#8f94a8" : "#a89c86"), hash(i, r, 3) * 0.5);
    g.r(x, y, 20, 11, k).r(x, y, 20, 1, lt(k, 1.2)).r(x, y + 10, 20, 1, dk(k, 1.2)).r(x + 19, y, 1, 11, dk(k, 1.2));
    if (good) for (let s = 0; s < 9; s++) g.p(x + 2 + Math.floor(hash(s, i, r) * 16), y + 2 + Math.floor(hash(s, r, i + 9) * 7), s % 2 ? hex("#5f6478") : hex("#e8ecf8"));
    if (broken) {
      let u = x + Math.floor(hash(i, r, 11) * 12) + 3,
        v = y + 1;
      for (let s = 0; s < 13; s++) {
        if (u >= x && u < x + 19 && v < y + 10) g.p(u, v, hex("#4a4038")).p(u, v + 1, hex("#6a5e50"));
        u += hash(s, i, r + 5) < 0.5 ? 1 : -1;
        v += hash(s, r, i + 7) < 0.7 ? 1 : 0;
      }
      if ((i + r) % 3 === 0) g.e(x + 11, y + 6, 4, 2.6, hex("#5a4e40")).e(x + 11, y + 6, 2.6, 1.4, hex("#8a7a5e"));
    }
  }
  return { g, ox: 0, oy: 0 };
});

let key = "",
  out: Piece[] = [];
/** Everything that stands by now, back to front. `mo`: the month, for whatever ripens. */
export function yapilar(yapi: World["yapi"], day: number, mo: number): Piece[] {
  if (!yapi) return [];
  const k = Object.entries(yapi).map(([id, q]) => (day >= q[1] ? `${id}${q[0]}${q[2] ?? ""}` : "")).join() + (mo >= 5 && mo <= 10);
  if (k === key) return out;
  key = k;
  out = [];
  const on = (id: string): 0 | 1 | 2 => (yapi[id] && day >= yapi[id][1] ? ((yapi[id][0] + 1) as 1 | 2) : 0),
    put = (th: Thing, x: number, y: number, d = y, lights: Piece["lights"] = []): void => void out.push({ th, x, y, d, lights }),
    glow: Piece["lights"] = [[6, 8, "#ffe08a"], [6, 8, "#ffe08a"]];
  if (on("lamba") === 1) {
    put(thing("lamp"), 14.2, 8.4, 8.4, glow);
    put(thing("lamp"), 15.85, 5.2, 5.2, glow);
  } else if (on("lamba")) put(thing("bench"), 14.1, 5.4, 5.6);
  if (on("kasis") === 1) put(kasis(), 82.95, 8.6, -9);
  else if (on("kasis")) put(cizgi(5, 5, 16, 9, "#f2ecff"), 82.95, 7.6, -9);
  if (on("mama") === 1) put(otomat(), 59.4, 22.4, 22.4, [[10, 9, "#7dffe0"], [10, 9, "#7dffe0"]]);
  else if (on("mama")) for (const [x, y] of [[23.4, 9.7], [35.6, 9.7], [60.4, 22.6], [74.3, 9.7], [98.9, 9.7], [30.2, 23.3]]) {
    put(kap(false), x, y, y);
    put(kap(true), x + 0.6, y + 0.05, y);
  }
  if (on("resim") === 1) put(balik(), 92.2, 19.55, -9);
  else if (on("resim")) put(pano(), 96.6, 14.2, 14.2);
  if (on("bostan") === 1) put(bostan(mo >= 5 && mo <= 10), 80.6, 14.6, -9);
  else if (on("bostan")) put(cizgi(5, 2, 40, 20, "#f2ecff"), 80.5, 14.5, -9);
  if (on("bekci") === 1) put(kulube(), 36.8, 14.4, 14.4, [[14, 18, "#ffe08a"], [14, 18, "#ffe08a"]]);
  else if (on("bekci")) put(goz(), 36.8, 13.4, 13.4, [[10, 6, "#ff3b4a"]]);
  if (on("kaldirim")) put(kaldirim(on("kaldirim") === 1, !!yapi.kaldirim[2]), 26, 13, -10);
  return out;
}
