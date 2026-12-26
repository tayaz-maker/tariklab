// What the days that are not like the others look like: a table of forty cloths, a stage of two pallets, a tree with bulbs on it, flags,
// lights and paper lanterns over the road. Drawn once each, on the same grids as the rest of the street (render/things.ts); where it stands
// is in world/time/fairs.ts. It comes after the first screen (core/late.ts): no such day begins there.
import { hash } from "../core/rng.ts";
import { FAIR, MID, TREE, type Out } from "../world/time/fairs.ts";
import { HERE, GOZLER, SPOTS } from "../world/district.ts";
import { c, planks } from "./kit.ts";
import { OUT, Pix, dk, hex, lt, type Ink } from "./pix.ts";
import { thing, type Thing } from "./things.ts";

/** A thing and the cell it stands on, how far down the picture it comes, and the points on it that give light. */
export type Piece = { th: Thing; x: number; y: number; d: number; lights: [number, number, string][] };
const kept = new Map<string, Thing>(),
  BULB = ["#ffe08a", "#ff9ad5", "#9ae8ff", "#ffb45a", "#b8f08a"];
const make = (key: string, f: () => Omit<Thing, "cv">): Thing => {
  let t = kept.get(key);
  if (!t) {
    const m = f();
    kept.set(key, (t = { ...m, cv: m.g.canvas() }));
  }
  return t;
};

/** Eight cloths out of eight houses, and on them what the month or the day has to offer. */
const table = (fair: boolean): Thing => make(`masa${fair}`, () => {
  const g = new Pix(168, 34),
    cloth = [c.cream, hex("#cfe3ff"), c.white, hex("#ffd9d9"), hex("#e4f3d4"), c.white, hex("#fff0b0"), hex("#e8dcff")],
    trim = [c.red, c.blue, c.green, c.red, c.teal, c.violet, c.orange, c.pink];
  for (const x of [6, 60, 105, 158]) g.r(x, 24, 3, 8, c.woodD);
  for (let i = 0; i < 8; i++) {
    const x = 4 + i * 20,
      k = cloth[i];
    g.r(x, 6, 20, 13, k).r(x, 19, 20, 7, dk(k, 0.8)).r(x, 19, 20, 1, dk(k, 1.6)).r(x, 25, 20, 1, trim[i]);
    // some have checks, some a border, and every one of them something that would not come out in the wash
    if (i % 3 === 0) for (let a = 0; a < 20; a += 4) for (let b = 0; b < 12; b += 4) g.r(x + a, 7 + b, 2, 2, lt(trim[i], 3));
    else if (i % 3 === 1) for (let a = 1; a < 20; a += 5) g.r(x + a, 6, 1, 13, lt(trim[i], 3)).r(x + a, 19, 1, 6, lt(trim[i], 1.6));
    g.r(x + 5 + ((i * 7) % 10), 9 + (i % 5), 3, 2, dk(k, 0.7));
    if (i) g.r(x, 6, 1, 20, dk(k, 1.1));
  }
  g.r(4, 6, 160, 1, c.white);
  const plate = (x: number, y: number, k: Ink): void => void g.r(x + 1, y, 6, 4, c.white).r(x, y + 1, 8, 2, c.white).r(x + 2, y + 1, 4, 2, k).r(x + 1, y + 4, 6, 1, hex("#b8a8c8"));
  for (let i = 0; i < 8; i++) {
    const x = 9 + i * 20,
      k = fair ? [c.red, hex("#ff8a5a"), c.green, c.gold][i % 4] : [hex("#e07a2a"), hex("#d8a040"), c.green, hex("#b85a34")][i % 4];
    plate(x, 7, k);
    plate(x + (i % 2 ? 2 : -1), 13, i % 3 ? k : c.gold);
    if (fair && i % 2) g.r(x + 9, 10, 7, 3, hex("#ff5a5a")).r(x + 9, 13, 7, 1, hex("#3f9a4a")).p(x + 11, 11, OUT).p(x + 14, 11, OUT); // a slice of melon
    else g.r(x + 9, 11, 7, 3, hex("#d89a4a")).r(x + 9, 11, 7, 1, hex("#f0c070")).p(x + 11, 12, dk(c.wood)).p(x + 13, 12, dk(c.wood)); // half a loaf
    g.r(x + 9, 7, 2, 3, i % 2 ? hex("#d8432a") : c.white).p(x + 9, 7, c.cream);
  }
  for (const x of [46, 126]) g.r(x, 3, 5, 7, c.teal).r(x, 3, 1, 7, lt(c.teal, 2)).r(x + 1, 2, 3, 1, c.white).r(x + 5, 5, 1, 3, c.teal);
  return { g: g.line(), ox: -4, oy: -9, sh: [82, 20, 80, 6] };
});
/** Two pallets, two poles, a string of flags, more balloons than string. */
const stage = (): Thing => make("sahne", () => {
  const g = new Pix(100, 66);
  g.r(8, 16, 2, 34, c.wood).r(90, 16, 2, 34, c.wood).r(8, 16, 1, 34, lt(c.wood, 1.6)).r(90, 16, 1, 34, lt(c.wood, 1.6));
  const sag = (x: number): number => Math.round(Math.sin(((x - 9) / 81) * Math.PI) * 5),
    inks = [c.red, c.gold, c.teal, c.pink, c.violet];
  for (let x = 9; x <= 90; x++) g.p(x, 17 + sag(x), c.dark);
  for (let i = 0, x = 13; x < 86; x += 8, i++) for (let j = 0; j < 5; j++) g.r(x + (j >> 1), 18 + sag(x + 2) + j, 5 - (j >> 1) * 2, 1, inks[i % 5]);
  planks(g, 2, 46, 96, 12, c.wood, 6);
  g.r(2, 58, 96, 5, dk(c.wood, 1.6)).r(8, 63, 6, 2, c.woodD).r(47, 63, 6, 2, c.woodD).r(86, 63, 6, 2, c.woodD);
  for (const [px, n] of [[9, 0], [91, 3]]) [[0, 6], [-5, 9], [5, 9], [-3, 3], [4, 3]].forEach(([dx, dy], i) => {
    const k = inks[(i + n) % 5];
    g.l(px, 17, px + dx, dy + 4, c.cream).e(px + dx, dy, 3.4, 3.9, k).p(px + dx - 1, dy - 2, c.white);
  });
  g.r(50, 36, 1, 12, c.iron).r(48, 48, 5, 1, c.iron).r(49, 33, 3, 4, c.dark).p(49, 33, c.white);
  return { g: g.line(), ox: -10, oy: -47, sh: [50, 58, 46, 6] };
});
const LAMBA: [number, number, string][] = [[26, 13, "#ff9ad5"], [41, 13, "#ffe08a"], [56, 13, "#9ae8ff"], [71, 13, "#ff9ad5"], [86, 13, "#ffe08a"]];
/** A stage off a lorry: pipes, a bar of lamps, two towers of loudspeakers, and a cable everybody will trip over once. */
const rig = (): Thing => make("konser", () => {
  const g = new Pix(112, 78);
  g.r(15, 8, 82, 3, c.steel).r(15, 8, 82, 1, lt(c.steel, 1.4)).r(15, 11, 82, 28, hex("#1a1040")).r(15, 8, 3, 50, c.steel).r(94, 8, 3, 50, c.steel).r(15, 8, 1, 50, lt(c.steel, 1.4)).r(94, 8, 1, 50, lt(c.steel, 1.4));
  for (let x = 19; x < 94; x += 6) g.l(x, 8, x + 3, 10, c.iron);
  for (const [x, y, k] of LAMBA) {
    g.r(x - 2, y - 2, 5, 4, c.dark).r(x - 1, y + 1, 3, 2, hex(k));
    for (let j = 0; j < 22; j++) for (let i = -Math.floor(j / 4) - 1; i <= Math.floor(j / 4) + 1; i++) if ((i + j) % 2 === 0) g.p(x + i, y + 4 + j, hex("#3a2a6a"));
  }
  for (const x of [2, 98]) for (let j = 0; j < 3; j++) {
    const y = 26 + j * 13;
    g.r(x, y, 12, 13, hex("#2a2440")).r(x, y, 12, 1, hex("#4a4468")).e(x + 6, y + 7, 4.4, 4.4, hex("#120a24")).e(x + 6, y + 7, 2, 2, hex("#6a6490"));
  }
  planks(g, 14, 58, 84, 12, c.wood, 6);
  g.r(14, 70, 84, 5, hex("#2a1f63")).r(14, 70, 84, 1, c.pink);
  for (const x of [38, 56, 74]) g.r(x, 46, 1, 14, c.iron).r(x - 2, 59, 5, 1, c.iron).r(x - 1, 43, 3, 4, c.dark).p(x - 1, 43, c.white);
  return { g: g.line(), ox: -16, oy: -59, sh: [56, 70, 52, 6] };
});
const TWIGS: [number, number][] = [[19, 12], [13, 18], [24, 19], [17, 24], [10, 27], [27, 28], [21, 31], [7, 36], [14, 36], [30, 37], [23, 40]];
/** A fir that has come on the ferry, standing in a tub. */
const fir = (): Thing => make("cam", () => {
  const g = new Pix(38, 60),
    leaf = hex("#2f7a4f");
  g.r(17, 44, 4, 8, c.woodD).r(11, 49, 16, 8, c.red).r(11, 49, 16, 1, lt(c.red, 2)).r(11, 55, 16, 2, dk(c.red, 1.4));
  [[8, 14, 8], [17, 24, 12], [28, 38, 16]].forEach(([top, bottom, half]) => {
    for (let y = top - 2; y <= bottom + 6; y++) {
      const r = Math.max(1, Math.round(((y - top + 3) / (bottom - top + 9)) * half));
      for (let x = -r; x <= r; x++) if (y < bottom + 4 || (x + 40) % 4 < 2) g.p(19 + x, y, x < -r * 0.4 ? lt(leaf, 1.3) : x > r * 0.4 ? dk(leaf, 1.2) : hash(x + 40, y, 5) > 0.82 ? lt(leaf, 0.7) : leaf);
    }
  });
  g.r(18, 1, 2, 6, c.gold).r(16, 3, 6, 2, c.gold).p(18, 2, c.white);
  TWIGS.forEach(([x, y], i) => g.r(x - 1, y - 1, 2, 2, hex(BULB[i % 5])));
  return { g: g.line(), ox: -9, oy: -43, sh: [19, 56, 13, 4] };
});

/** The green door under the bridge: a cabinet of steel that says it is dangerous, and that is why nobody has ever asked. */
const cabinet = (): Thing => make("yesilkapi", () => {
  const g = new Pix(24, 34),
    k = hex("#3f8f5a");
  g.r(1, 1, 22, 4, lt(k, 1.4)).r(1, 5, 22, 25, k).r(20, 5, 3, 25, dk(k, 1.4)).r(1, 30, 22, 3, hex("#8a8f9e")).r(1, 30, 22, 1, hex("#b8bcc8"));
  g.r(11, 6, 1, 23, dk(k, 2)).r(2, 6, 1, 23, lt(k, 1));
  for (const x of [4, 13]) for (let j = 0; j < 3; j++) g.r(x, 21 + j * 2, 5, 1, dk(k, 1.6));
  // a yellow triangle with a bolt in it
  for (let j = 0; j < 8; j++) g.r(8 - (j >> 1), 8 + j, 1 + (j >> 1) * 2 + 1, 1, hex("#ffd23f"));
  g.p(8, 11, OUT).p(9, 12, OUT).p(8, 13, OUT).p(9, 14, OUT);
  g.r(12, 17, 3, 3, hex("#c8d0e4")).p(13, 18, OUT).r(12, 15, 1, 2, hex("#8a92a8")).r(14, 15, 1, 2, hex("#8a92a8"));
  return { g: g.line(), ox: -2, oy: -19, sh: [12, 11, 12, 4] };
});
/** A crate with a word on it in no alphabet anybody here reads. */
const crate = (i: number): Thing => make(`kasa${i % 4}`, () => {
  const g = new Pix(20, 18);
  g.r(1, 1, 18, 5, lt(c.wood, 1.2)).r(1, 1, 18, 1, lt(c.wood, 2));
  planks(g, 1, 6, 18, 11, c.wood, 4);
  g.r(1, 6, 2, 11, c.woodD).r(17, 6, 2, 11, c.woodD).l(3, 16, 16, 7, dk(c.wood, 1.2));
  const k = [c.red, c.blue, c.dark, c.green][i % 4];
  g.r(6, 9, 2, 3, k).r(9, 9, 1, 3, k).r(11, 9, 3, 1, k).r(11, 11, 3, 1, k);
  return { g: g.line(), ox: -10, oy: -9, sh: [1, 7, 10, 3] };
});
const HEAP: [number, number][] = [[17.2, 26.4], [18.15, 26.45], [19.1, 26.35], [17.7, 25.75], [18.65, 25.7], [18.15, 25.05]];
let wharf: Piece[] = [],
  told = -1;
/** What there is to be seen of it from the street: the door always, and on a Thursday night a boat without a name and what has come in it. */
export function quayside(n: number): Piece[] {
  const many = Math.min(HEAP.length, Math.ceil(n / 2));
  if (many === told) return wharf;
  told = many;
  wharf = [{ th: cabinet(), x: 44.35, y: 23.4, d: 24.1, lights: [] }];
  if (many) wharf.push({ th: thing("boat", 6), x: 17.3, y: 28.1, d: 28.5, lights: [[41, 3, "#ffe08a"], [12, 8, "#7dffe0"]] });
  for (let i = 0; i < many; i++) wharf.push({ th: crate(i), x: HEAP[i][0], y: HEAP[i][1], d: 26.8 + i / 50, lights: [] });
  return wharf;
}

/** A grey box with an eye in it: over a door, or on a pole of its own. Put out, it hangs its head and its little lamp is dark. */
const box = (pole: boolean, on: boolean): Thing => make(`goz${pole}${on}`, () => {
  const g = new Pix(15, pole ? 52 : 14),
    k = hex("#c4cad8"),
    x = 2;
  if (pole) g.r(7, 9, 2, 41, c.iron).r(7, 9, 1, 41, lt(c.iron)).r(5, 49, 6, 2, c.iron);
  g.r(x + 5, 1, 2, 3, c.iron).r(x + 3, 1, 6, 1, c.iron);
  if (on) g.r(x, 4, 11, 5, k).r(x, 4, 11, 1, lt(k, 2)).r(x, 8, 11, 1, dk(k, 1.4)).r(x - 1, 5, 2, 3, OUT).p(x - 1, 5, hex("#8fd8ff")).p(x + 8, 6, hex("#ff3b4a")).p(x + 9, 6, hex("#ff8a8a"));
  else g.r(x + 3, 4, 6, 8, dk(k, 0.6)).r(x + 3, 4, 1, 8, k).r(x + 4, 11, 4, 2, OUT).l(x + 4, 6, x + 7, 9, dk(k, 2.4)).p(x + 8, 5, dk(c.red, 2));
  return { g: g.line(), ox: -7, oy: pole ? -49 : -44 };
});
let eyes: Piece[] = [],
  shutEyes = "-";
/** Every box there is, by which of them see nothing just now. */
export function gozler(kor: Record<string, number> | undefined, m: number): Piece[] {
  const k = kor ? GOZLER.map((q) => ((kor[q.id] ?? 0) > m ? "1" : "0")).join("") : "",
    all = `${HERE.n}|${k}`;
  if (all === shutEyes) return eyes;
  shutEyes = all;
  eyes = GOZLER.map((q, i) => ({ th: box(q.yon === 2, k[i] !== "1"), x: q.x, y: q.y, d: q.y + 0.06, lights: k[i] === "1" ? [] : [[10, 6, "#ff3b4a"]] }));
  return eyes;
}

let key = "",
  out: Piece[] = [];
/** Everything that has been put out, back to front is up to whoever draws it. */
export function laidOut(o: Out): Piece[] {
  const k = `${o.mid}${o.fair}${o.tree}`;
  if (k === key) return out;
  key = k;
  out = [];
  const put = (th: Thing, x: number, y: number, d: number, lights: Piece["lights"] = []): void => void out.push({ th, x, y, d, lights });
  if (o.mid === "masa") {
    put(table(o.fair), MID[0][0], MID[0][1], 14.9);
    for (const s of Object.values(SPOTS)) if (s.t === "masa" || s.t === "karsi") put(thing("stool"), s.cx, s.cy, s.cy + 0.3);
  } else if (o.mid === "konser") put(rig(), MID[2][0], MID[2][1], 14.1, LAMBA);
  else if (o.mid) {
    put(stage(), MID[2][0], MID[2][1], 14.1);
    for (const s of Object.values(SPOTS)) if (s.t === "masa") put(thing("stool"), s.cx, s.cy, s.cy + 0.3);
  }
  if (o.fair) FAIR.forEach(([x, y], i) => put(thing("stall", [0, 2, 4, 7][i]), x, y, y + 0.95));
  if (o.tree) put(fir(), TREE[0], TREE[1], 17.9, TWIGS.map(([x, y], i) => [x, y, BULB[i % 5]]));
  return out;
}

/** What hangs over the road that day, `w` pixels long, and the points of it that shine after dark. */
export type Strung = { cv: HTMLCanvasElement; lights: [number, number, string][] };
const ropes = new Map<string, Strung>();
const CRESCENT = ["RRRRRRRR", "RRWWRRRR", "RWWRRWRR", "RWWRRRRR", "RRWWRRRR", "RRRRRRRR"];
export function strung(kind: "bayrak" | "isik" | "fener", w: number): Strung {
  const id = `${kind}${w}`;
  let r = ropes.get(id);
  if (!r) {
    const g = new Pix(w, 20),
      sag = (x: number): number => Math.round(Math.sin((x / w) * Math.PI) * 6),
      lights: Strung["lights"] = [];
    for (let x = 0; x < w; x++) g.p(x, 1 + sag(x), c.dark);
    if (kind === "bayrak") for (let x = 5; x < w - 9; x += 13) g.rows(x, 2 + sag(x + 4), CRESCENT, { R: hex("#e0202e"), W: c.white }).r(x, 2 + sag(x + 4), 8, 1, hex("#ff5a62"));
    else for (let i = 0, x = 4; x < w - 6; x += kind === "isik" ? 9 : 16, i++) {
      const y = 2 + sag(x + 1),
        k = BULB[i % 5];
      if (kind === "isik") g.r(x, y, 1, 1, c.dark).r(x - 1, y + 1, 3, 3, hex("#fff0c8")).p(x - 1, y + 1, c.white);
      else g.r(x + 1, y, 5, 1, c.dark).r(x, y + 1, 7, 6, hex(k)).r(x + 1, y + 7, 5, 1, dk(hex(k))).r(x + 1, y + 1, 1, 6, lt(hex(k), 2)).r(x + 5, y + 1, 1, 6, dk(hex(k), 0.8)).r(x + 3, y + 8, 1, 2, c.gold);
      lights.push(kind === "isik" ? [x, y + 2, k] : [x + 3, y + 4, k]);
    }
    ropes.set(id, (r = { cv: g.canvas(), lights }));
  }
  return r;
}
const paper: HTMLCanvasElement[] = [];
/** The lantern somebody carries, on a stick. */
export function lantern(i: number): HTMLCanvasElement {
  const k = i % BULB.length;
  if (!paper[k]) {
    const g = new Pix(9, 20);
    g.r(4, 10, 1, 9, c.wood).r(2, 2, 5, 1, c.dark).r(1, 3, 7, 6, hex(BULB[k])).r(2, 3, 1, 6, lt(hex(BULB[k]), 2)).r(2, 9, 5, 1, c.dark);
    paper[k] = g.line().canvas();
  }
  return paper[k];
}
export const lanternInk = (i: number): string => BULB[i % BULB.length];
