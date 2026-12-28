// Vehicles, from whichever side they are seen. Each is a small model of blocks (one block, one picture pixel): for every
// one of twenty-four headings the model is turned and laid down slice by slice, from the wheels up, and what is left
// showing is lit from the upper left and given the street's dark outline. So a scooter coming round a corner is drawn as
// a scooter coming round a corner, and not as a picture of one being flipped.
import { CLEAR, OUT, Pix, dk, hex, lt, type Ink } from "./pix.ts";

const c = { dark: hex("#2b2036"), tyre: hex("#241c30"), steel: hex("#a9b4cc"), glass: hex("#5fa8d8"), glint: hex("#bfeaff"), lamp: hex("#fff6c0"), rear: hex("#e0303a"), white: hex("#fbf7f0"), seat: hex("#3a2a48"), iron: hex("#4a4666") };
/** Paint jobs, by number. */
export const PAINT = ["#e0443a", "#1fa39a", "#ffc93f", "#3b7be0", "#f0ece4", "#8d63ea"].map(hex);
const TURNS = 24;

/** Blocks: `u` runs from the tail to the nose, `v` from the left side to the right, `z` up. */
class Blocks {
  readonly l: number;
  readonly w: number;
  readonly h: number;
  readonly d: Int32Array;
  constructor(l: number, w: number, h: number) {
    this.l = l;
    this.w = w;
    this.h = h;
    this.d = new Int32Array(l * w * h).fill(CLEAR);
  }
  at(u: number, v: number, z: number): Ink {
    return u >= 0 && v >= 0 && z >= 0 && u < this.l && v < this.w && z < this.h ? this.d[(z * this.w + v) * this.l + u] : CLEAR;
  }
  box(u: number, v: number, z: number, l: number, w: number, h: number, ink: Ink): this {
    for (let k = z; k < z + h; k++) for (let j = v; j < v + w; j++) for (let i = u; i < u + l; i++) if (i >= 0 && j >= 0 && k >= 0 && i < this.l && j < this.w && k < this.h) this.d[(k * this.w + j) * this.l + i] = ink;
    return this;
  }
  /** A wheel standing on its edge. */
  wheel(u: number, v: number, r: number, thick: number, hub: Ink = c.steel): this {
    for (let j = 0; j < thick; j++)
      for (let k = 0; k <= r * 2; k++)
        for (let i = -r; i <= r; i++) {
          const q = (i / (r + 0.3)) ** 2 + ((k - r) / (r + 0.3)) ** 2;
          if (q <= 1) this.box(u + i, v + j, k, 1, 1, 1, q < 0.22 ? hub : c.tyre);
        }
    return this;
  }
}

/** One extra model per paint job and heading for dents, regardless of the exact repair bill. */
export const looksOf = (mod?: string[], cond = 100): string => (mod?.length ? ["jant", "cam", "ses", "yay", "waw"].filter((q) => mod.includes(q)).map((q) => q[0]).join("") : "") + (cond < 70 ? "x" : "");
function finish(b: Blocks, mod: string): Blocks {
  if (!mod.includes("x")) return b;
  if (b.w === 14) {
    b.box(23, 0, 18, 3, 4, 3, CLEAR).box(23, 2, 16, 2, 2, 3, c.iron);
    b.box(14, 6, 13, 6, 2, 2, c.iron);
  } else if (b.w === 11) {
    // A broken mirror and a scrape through the paint by the front fork.
    const x = b.l === 36 ? 27 : 21;
    b.box(19, 0, 19, 1, 2, 3, CLEAR).box(x, 3, 12, 2, 5, 3, c.iron).box(x, 3, 15, 2, 3, 2, CLEAR);
    b.box(x, 4, 14, 2, 2, 1, c.steel).box(5, 3, 9, 4, 1, 2, c.iron);
  } else {
    // Fold the middle of the bonnet in, leaving its two lamps and a ridge of bare metal.
    const x = b.l - 8;
    b.box(x, 8, 10, 8, 8, 4, CLEAR).box(x + 1, 9, 9, 6, 5, 1, c.iron).box(x, 9, 10, 1, 5, 1, c.steel);
    b.box(x + 5, 7, 5, 3, 8, 5, CLEAR).box(x + 4, 9, 7, 1, 5, 2, c.white);
    // The tall van hides its entire bonnet when driving north. Its rear door has buckled too.
    if (b.l === 54) b.box(1, 7, 11, 1, 5, 3, c.iron).box(1, 10, 13, 1, 4, 2, c.steel);
    for (const edge of [0, b.w - 1]) b.box(x - 3, edge, 5, 5, 1, 5, CLEAR).box(x - 4, edge, 7, 2, 1, 2, c.steel);
  }
  return b;
}
/** Crank positions in the same four frames as the rider's shoes. Positive height is up. */
export const CRANK = [[3, 0], [0, -3], [-3, 0], [0, 3]] as const;

function bicycle(paint: Ink, step: number): Blocks {
  const b = new Blocks(38, 14, 22);
  // Narrow tyres, open spokes, then the two triangles of the frame.
  for (const u of [7, 30]) for (let z = -7; z <= 7; z++) for (let x = -7; x <= 7; x++) {
    const d = x * x + z * z;
    if (d <= 54 && (d >= 36 || !x || !z)) b.box(u + x, 6, 7 + z, 1, 2, 1, d >= 36 ? c.tyre : c.steel);
  }
  for (let i = 0; i <= 8; i++) {
    const z = 7 + i;
    for (const u of [7 + i, 18 - (i >> 1), 18 + i, 30 - (i >> 1)]) b.box(u, 6, z, 2, 2, 1, paint);
  }
  b.box(7, 7, 7, 12, 1, 1, dk(paint)).box(14, 6, 15, 13, 2, 1, lt(paint));
  b.box(11, 4, 16, 7, 6, 1, c.seat).box(26, 6, 15, 1, 2, 5, c.steel).box(24, 6, 19, 3, 2, 1, c.steel);
  b.box(24, 0, 19, 1, 14, 1, c.steel).box(23, 0, 19, 2, 3, 1, c.dark).box(23, 11, 19, 2, 3, 1, c.dark);
  b.box(27, 5, 17, 2, 3, 2, c.lamp).box(5, 5, 14, 2, 3, 1, c.rear);
  const [dx, dz] = CRANK[step];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) b.box(18 + dx * s * i / 3, 6 + s * 2, 7 + dz * s * i / 3, 1, 1, 1, c.steel);
    b.box(17 + s * dx, 5 + 3 * s, 7 + s * dz, 3, 3, 1, c.dark);
  }
  return b;
}
/** Somebody sitting, as far as a carriage shows them: a coat, a face, hair. */
function oturan(b: Blocks, u: number, v: number, z: number, coat: Ink, hair: Ink): void {
  b.box(u, v, z, 5, 6, 8, coat).box(u + 4, v, z, 4, 6, 3, dk(coat)).box(u, v + 1, z + 8, 4, 4, 5, hex("#d8a07c")).box(u, v + 1, z + 11, 3, 4, 2, hair).box(u, v + 1, z + 9, 1, 4, 3, hair);
}
/** The island's carriage: a red tub on four wheels under a fringed roof, and a bay horse in front of it that has seen the hill before. */
function fayton(load: boolean, step: number): Blocks {
  const b = new Blocks(66, 21, 33), kir = hex("#c8323a"), krem = hex("#fff0d0"), altin = hex("#ffc93f"), at = hex("#8a4a2c"), yele = hex("#2e1a1c");
  // wheels, red spokes on the big ones
  const teker = (u: number, v: number, r: number): void => {
    for (let k = -r; k <= r; k++) for (let i = -r; i <= r; i++) {
      const d = Math.hypot(i, k), kol = Math.abs(i) < 0.6 || Math.abs(k) < 0.6 || Math.abs(Math.abs(i) - Math.abs(k)) < 0.6;
      if (d < r + 0.45 && (d > r - 1.5 || kol || d < 1.6)) b.box(u + i, v, k + r, 1, 2, 1, d > r - 1.5 ? c.tyre : d < 1.6 ? altin : kir);
    }
  };
  for (const v of [0, 19]) {
    teker(9, v, 8);
    teker(30, v, 6);
  }
  b.box(3, 4, 9, 29, 13, 2, c.iron).box(3, 3, 11, 15, 15, 7, kir).box(3, 3, 14, 15, 15, 1, altin).box(18, 3, 11, 8, 15, 2, kir).box(24, 3, 11, 9, 15, 6, kir).box(24, 3, 14, 9, 15, 1, altin);
  // the bench behind, the box in front
  b.box(5, 5, 18, 8, 11, 2, hex("#6a2a3a")).box(3, 4, 18, 2, 13, 7, hex("#7d3446")).box(26, 5, 17, 6, 11, 2, hex("#6a2a3a"));
  if (load) {
    oturan(b, 6, 4, 19, hex("#3b7be0"), hex("#5a3420"));
    oturan(b, 6, 11, 19, hex("#ff8fb0"), hex("#2a1a18"));
  }
  // four posts, a roof, its fringe
  for (const u of [3, 21]) for (const v of [3, 17]) b.box(u, v, 18, 1, 1, 13, altin);
  b.box(1, 1, 31, 23, 19, 1, krem).box(3, 3, 32, 19, 15, 1, krem);
  for (let u = 1; u < 24; u++) for (const v of [1, 19]) b.box(u, v, 29 + (u % 2), 1, 1, 2 - (u % 2), u % 4 < 2 ? kir : krem);
  for (let v = 1; v < 20; v++) for (const u of [1, 23]) b.box(u, v, 29 + (v % 2), 1, 1, 2 - (v % 2), v % 4 < 2 ? kir : krem);
  // lanterns on either side of the box, and the shafts
  for (const v of [2, 17]) b.box(32, v, 17, 2, 2, 3, c.lamp).box(32, v, 20, 2, 2, 1, altin);
  for (const v of [5, 14]) b.box(33, v, 13, 24, 2, 2, hex("#6b4636"));
  // the horse: the legs go two and two across
  const adim = [[2, -2], [1, -1], [-2, 2], [-1, 1]][step % 4];
  for (const [u, v, i] of [[43, 7, 0], [43, 12, 1], [55, 7, 1], [55, 12, 0]] as const) for (let z = 0; z < 11; z++) b.box(u + Math.round((adim[i] * (11 - z)) / 11), v, z, 2, 2, 1, z < 2 ? yele : z < 4 ? hex("#f2e6da") : at);
  b.box(42, 7, 11, 16, 7, 8, at).box(43, 8, 19, 14, 5, 1, at).box(41, 8, 13, 1, 5, 5, at).box(39, 10, 9, 2, 1, 9, yele).box(38, 10, 7, 1, 1, 7, yele);
  b.box(55, 8, 17, 5, 5, 4, at).box(57, 8, 20, 4, 5, 4, at).box(58, 8, 23, 4, 4, 4, at).box(54, 10, 20, 3, 1, 3, yele).box(56, 10, 23, 2, 1, 4, yele);
  b.box(60, 8, 22, 5, 5, 4, at).box(64, 9, 21, 2, 3, 3, hex("#6a3420")).box(59, 8, 27, 1, 1, 2, at).box(59, 12, 27, 1, 1, 2, at).box(62, 8, 24, 1, 1, 1, yele).box(62, 12, 24, 1, 1, 1, yele).box(63, 10, 24, 2, 1, 2, krem);
  // harness, a blue bead against the evil eye, a red tassel
  b.box(48, 6, 11, 2, 9, 1, kir).box(48, 6, 12, 2, 1, 7, kir).box(48, 14, 12, 2, 1, 7, kir).box(48, 7, 19, 2, 7, 1, kir).box(58, 10, 28, 2, 1, 3, kir).box(60, 10, 26, 1, 1, 1, hex("#3b9ae0"));
  return b;
}
/** What came after the horses: a quiet white car without doors. */
function elektrikli(load: boolean): Blocks {
  const b = new Blocks(46, 21, 30), govde = hex("#f4f6f0"), yesil = hex("#2fae7a"), koltuk = hex("#3a4a5a");
  for (const u of [9, 36]) for (const v of [0, 18]) b.wheel(u, v, 4, 3);
  b.box(1, 1, 4, 44, 19, 4, govde).box(0, 2, 5, 46, 17, 3, dk(govde, 0.5)).box(1, 1, 8, 5, 19, 5, govde).box(38, 1, 8, 7, 19, 7, govde).box(1, 1, 7, 44, 19, 1, yesil).box(39, 3, 15, 4, 15, 1, govde);
  for (const u of [8, 18, 28]) b.box(u, 3, 8, 6, 15, 3, koltuk).box(u - 1, 3, 10, 2, 15, 6, koltuk);
  oturan(b, 29, 11, 11, hex("#4a6ad0"), hex("#3a2a20"));
  if (load) {
    oturan(b, 9, 4, 11, hex("#ffb03a"), hex("#6a3a20"));
    oturan(b, 19, 10, 11, hex("#e05a7a"), hex("#1f1518"));
  }
  for (const u of [2, 22, 38]) for (const v of [2, 18]) b.box(u, v, 8, 1, 1, 18, c.steel);
  b.box(39, 3, 16, 1, 15, 8, c.glass).box(1, 1, 26, 40, 19, 1, govde).box(2, 2, 27, 38, 17, 1, yesil).box(6, 5, 28, 28, 11, 1, hex("#2a3a6a"));
  return b.box(45, 3, 9, 1, 4, 3, c.lamp).box(45, 14, 9, 1, 4, 3, c.lamp).box(0, 3, 9, 1, 3, 3, c.rear).box(0, 15, 9, 1, 3, 3, c.rear);
}
function model(k: string, col: number, load: boolean, mod = "", step = 0): Blocks {
  if (k === "fayton") return fayton(load, step);
  if (k === "elektrikli") return elektrikli(load);
  const yellow = hex("#ffc21f"),
    waw = k === "taksi" && mod.includes("w"),
    paint = k === "ekip" || waw ? c.white : k === "taksi" || k === "kareli" ? yellow : k === "ambulans" ? hex("#ff5a2a") : k === "itfaiye" ? hex("#ffe27a") : PAINT[col % PAINT.length];
  if (k === "bisiklet") return bicycle(paint, step);
  if (k === "scooter" || k === "kareli") {
    const b = new Blocks(32, 11, 24);
    b.wheel(6, 5, 4, 2).wheel(26, 5, 4, 2);
    b.box(2, 3, 6, 13, 5, 6, paint).box(1, 4, 7, 2, 3, 4, paint).box(3, 3, 12, 11, 5, 2, c.seat);
    b.box(14, 3, 4, 8, 5, 2, dk(paint)).box(21, 2, 5, 2, 7, 10, paint).box(23, 4, 8, 2, 3, 7, paint).box(24, 4, 4, 3, 3, 3, dk(paint));
    b.box(20, 0, 17, 2, 11, 2, c.dark).box(21, 4, 14, 2, 3, 4, c.dark).box(24, 4, 14, 1, 3, 2, c.lamp).box(0, 4, 9, 1, 3, 2, c.rear);
    b.box(19, 0, 19, 1, 2, 3, c.steel).box(19, 9, 19, 1, 2, 3, c.steel);
    if (load) b.box(0, 1, 13, 9, 9, 8, hex("#ff9a3c")).box(0, 1, 16, 9, 9, 1, c.white);
    if (k === "kareli") {
      // hired by the minute: a small box behind the seat, in chequers
      if (!load) b.box(0, 2, 12, 6, 7, 6, c.white);
      for (let u = 0; u < 6; u += 2) for (let z = 0; z < 6; z += 2) if ((u + z) % 4 === 0) for (const v of [2, 8]) b.box(u, v, 12 + z, 2, 1, 2, c.dark);
      for (let v = 2; v < 9; v += 2) for (let z = 0; z < 6; z += 2) if ((v + z) % 4 === 0) b.box(0, v, 12 + z, 1, 2, 2, c.dark);
    }
    return b;
  }
  if (k === "motor") {
    const b = new Blocks(36, 11, 24);
    b.wheel(6, 5, 5, 2).wheel(30, 5, 5, 2);
    b.box(11, 3, 5, 10, 5, 5, c.steel).box(12, 2, 6, 7, 7, 3, c.iron).box(5, 4, 7, 9, 3, 2, c.iron).box(2, 8, 5, 13, 1, 2, c.steel);
    b.box(16, 3, 10, 8, 5, 5, paint).box(17, 4, 15, 5, 3, 1, lt(paint, 1.2)).box(4, 3, 11, 12, 5, 2, c.seat).box(1, 4, 11, 4, 3, 3, paint);
    b.box(25, 4, 6, 3, 3, 9, c.iron).box(28, 4, 9, 2, 3, 2, c.iron).box(24, 0, 17, 2, 11, 2, c.dark).box(27, 3, 13, 2, 5, 4, paint).box(29, 4, 14, 1, 3, 2, c.lamp).box(0, 4, 12, 1, 3, 1, c.rear);
    if (load) b.box(0, 1, 14, 8, 9, 7, hex("#ff9a3c")).box(0, 1, 17, 8, 9, 1, c.white);
    return b;
  }
  const alarm = k === "ambulans" || k === "itfaiye",
    van = k === "panelvan" || alarm,
    L = van ? 54 : 48,
    Wd = 23,
    law = k === "ekip",
    cab = k === "taksi",
    b = new Blocks(L, Wd, alarm ? 30 : van ? 27 : law || cab ? 23 : 20),
    body = k === "itfaiye" ? hex("#e0342c") : van ? c.white : paint,
    glass = mod.includes("c") ? hex("#241c30") : c.glass;
  const sills = van ? 5 : 4;
  b.box(1, 1, sills, L - 2, Wd - 2, van ? 8 : 7, body).box(0, 2, sills + 1, L, Wd - 4, 4, dk(body, 0.5)).box(2, 0, sills, L - 4, Wd, 6, body);
  // rounded corners
  for (const [u, v] of [[0, 0], [L - 1, 0], [0, Wd - 1], [L - 1, Wd - 1], [1, 0], [L - 2, 0], [1, Wd - 1], [L - 2, Wd - 1]]) b.box(u, v, 0, 1, 1, b.h, CLEAR);
  b.box(2, 0, sills, L - 4, 1, 1, c.dark).box(2, Wd - 1, sills, L - 4, 1, 1, c.dark);
  if (van) {
    b.box(1, 1, 13, 37, Wd - 2, 12, body).box(2, 2, 25, 35, Wd - 4, 1, lt(body));
    b.box(38, 1, 13, 7, Wd - 2, 9, body).box(38, 2, 22, 5, Wd - 4, 1, body);
    b.box(45, 2, 13, 2, Wd - 4, 6, glass).box(43, 2, 17, 2, Wd - 4, 5, glass).box(39, 1, 15, 5, 1, 6, glass).box(39, Wd - 2, 15, 5, 1, 6, glass);
    // a stripe in the colour it was ordered in
    for (const v of [0, 1, Wd - 2, Wd - 1]) b.box(3, v, 11, 34, 1, 2, paint);
    b.box(1, 3, 14, 1, Wd - 6, 6, glass);
    // a bar of blue on the roof, and a second stripe under the first; a ladder on the red one
    if (alarm) {
      b.box(39, 4, 22, 4, Wd - 8, 1, c.dark).box(39, 4, 23, 4, 6, 2, hex("#3a7aff")).box(39, Wd - 10, 23, 4, 6, 2, hex("#3a7aff")).box(39, 10, 23, 4, Wd - 20, 2, c.white);
      for (const v of [0, 1, Wd - 2, Wd - 1]) b.box(3, v, 15, 34, 1, 1, k === "itfaiye" ? c.white : hex("#3a7aff"));
      if (k === "itfaiye") for (const v of [7, 15]) b.box(3, v, 26, 34, 1, 2, c.steel);
      if (k === "itfaiye") for (let u = 5; u < 36; u += 4) b.box(u, 8, 26, 1, 7, 1, c.steel);
    }
  } else {
    b.box(6, 2, 11, 26, Wd - 4, 8, body).box(7, 3, 19, 22, Wd - 6, 1, lt(body, 0.6));
    // windows all the way round, with the pillars left in
    b.box(8, 2, 12, 10, 1, 5, glass).box(20, 2, 12, 10, 1, 5, glass).box(8, Wd - 3, 12, 10, 1, 5, glass).box(20, Wd - 3, 12, 10, 1, 5, glass);
    b.box(32, 3, 11, 2, Wd - 6, 4, glass).box(30, 3, 14, 2, Wd - 6, 4, glass).box(5, 3, 12, 2, Wd - 6, 5, glass);
    b.box(19, 0, sills + 1, 1, 1, 6, dk(body, 1.4)).box(19, Wd - 1, sills + 1, 1, 1, 6, dk(body, 1.4)).box(16, 0, 9, 2, 1, 1, c.steel).box(16, Wd - 1, 9, 2, 1, 1, c.steel);
    b.box(28, 0, 12, 2, 2, 2, body).box(28, Wd - 2, 12, 2, 2, 2, body);
  }
  const lz = sills + 3;
  b.box(L - 1, 2, lz, 1, 4, 3, c.lamp).box(L - 1, Wd - 6, lz, 1, 4, 3, c.lamp).box(0, 2, lz, 1, 4, 3, c.rear).box(0, Wd - 6, lz, 1, 4, 3, c.rear);
  b.box(L - 1, 8, sills + 1, 1, Wd - 16, 3, c.white).box(0, 8, sills + 1, 1, Wd - 16, 3, c.white).box(L - 1, 7, lz, 1, Wd - 14, 1, c.dark);
  for (const u of [10, L - 11]) b.wheel(u, 0, 4, 3, mod.includes("j") ? hex("#ffd76a") : c.steel).wheel(u, Wd - 3, 4, 3, mod.includes("j") ? hex("#ffd76a") : c.steel);
  if (law) {
    // a blue band all the way round and two lights on the roof
    for (const v of [0, Wd - 1]) b.box(2, v, sills + 3, L - 4, 1, 3, hex("#2f5fd0"));
    b.box(0, 6, sills + 6, 1, Wd - 12, 1, hex("#2f5fd0")).box(15, 4, 20, 4, Wd - 8, 1, c.dark).box(15, 4, 21, 4, 6, 2, hex("#ff3a4a")).box(15, Wd - 10, 21, 4, 6, 2, hex("#3a7aff")).box(15, 10, 21, 4, Wd - 20, 2, c.white);
  }
  if (cab) {
    // chequers along both sides, and a lit box on the roof
    if (waw) for (const v of [0, Wd - 1]) b.box(2, v, sills + 4, L - 4, 1, 2, hex("#ffcd26")).box(2, v, sills + 2, L - 4, 1, 2, hex("#d32439")); // Warsaw's band: yellow over red
    else for (const v of [0, Wd - 1]) for (let u = 3; u < L - 4; u += 2) b.box(u, v, sills + 3 + ((u >> 1) % 2) * 2, 2, 1, 2, c.dark).box(u, v, sills + 5 - ((u >> 1) % 2) * 2, 2, 1, 2, c.white);
    b.box(16, 6, 20, 5, Wd - 12, 3, c.lamp).box(16, 6, 20, 5, Wd - 12, 1, c.dark).box(18, 6, 21, 1, Wd - 12, 1, c.dark);
  }
  if (mod.includes("s") && !van) b.box(6, 5, 18, 5, Wd - 10, 2, c.dark).box(7, 7, 20, 2, 2, 1, hex("#ff4fa3")).box(7, Wd - 9, 20, 2, 2, 1, hex("#4fe3e0"));
  return b;
}

/** One view of a model: `from`–`to` is the part of its length to draw, so that a rider can be put between two halves. */
function view(b: Blocks, a: number, from: number, to: number): { g: Pix; ox: number; oy: number } {
  const R = Math.ceil(Math.hypot(b.l, b.w) / 2) + 2,
    Wp = R * 2 + 2,
    Hp = Math.ceil(R * 1.5) + b.h + 4,
    cy = Math.ceil(R * 0.75) + b.h + 1,
    g = new Pix(Wp, Hp),
    cos = Math.cos(a),
    sin = Math.sin(a);
  // the turning undone: which block of slice `z` lies under this pixel
  const under = (px: number, py: number, z: number): [number, number] => {
    const dx = px + 0.5 - R - 1,
      dy = (py + 0.5 - cy + z) / 0.75;
    return [Math.floor(dx * cos + dy * sin + b.l / 2), Math.floor(-dx * sin + dy * cos + b.w / 2)];
  };
  const part = (u: number, v: number, z: number): Ink => (u < from || u >= to ? CLEAR : b.at(u, v, z));
  for (let z = 0; z < b.h; z++)
    for (let y = Math.max(0, cy - z - Math.ceil(R * 0.75)); y < Math.min(Hp, cy - z + Math.ceil(R * 0.75) + 1); y++)
      for (let x = 0; x < Wp; x++) {
        const [u, v] = under(x, y, z),
          k = part(u, v, z);
        if (k === CLEAR) continue;
        const up = under(x, y - 1, z + 1),
          shine = k === c.lamp || k === c.rear || k === c.glass;
        // nothing stands on this block: its upper face shows
        if (part(up[0], up[1], z + 1) === CLEAR) {
          g.p(x, y, shine ? k : lt(k, 1.1));
          continue;
        }
        // a side: which way it faces is where the empty air is
        let nu = 0,
          nv = 0;
        for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (b.at(u + i, v + j, z) === CLEAR) {
          nu += i;
          nv += j;
        }
        const len = Math.hypot(nu, nv) || 1,
          face = (nu * cos - nv * sin) / len; // −1 faces left, into the light; +1 faces right, away from it
        g.p(x, y, shine ? (k === c.glass && (x + y) % 9 === 0 ? c.glint : face > 0.5 ? dk(k, 0.6) : k) : face < -0.45 ? lt(k, 0.25) : face < 0.45 ? dk(k, 0.55) : dk(k, 1.35));
      }
  return { g, ox: -(R + 1), oy: -cy };
}

export type Sight = { rear: HTMLCanvasElement; front: HTMLCanvasElement; all: HTMLCanvasElement; ring: HTMLCanvasElement; ox: number; oy: number };
const kept = new Map<string, Sight>();
/** Which of the headings is nearest to an angle. */
export const turnOf = (a: number): number => ((Math.round((a / (Math.PI * 2)) * TURNS) % TURNS) + TURNS) % TURNS;
/** Where the model is cut to seat a rider: the front part is in front of their knees. */
const CUT: Record<string, number> = { scooter: 19, motor: 22, bisiklet: 23, fayton: 34 };

/** A vehicle seen from this heading: whole, in two halves for a rider to sit between, and a bright line to go round it. */
export function sight(k: string, col: number, a: number, load = false, mod = "", step = 0): Sight {
  const turn = turnOf(a),
    key = `${k}${col}${turn}${load}${mod}${step}`;
  let s = kept.get(key);
  if (!s) {
    const b = finish(model(k, col, load, mod, step), mod),
      at = (turn / TURNS) * Math.PI * 2,
      all = view(b, at, 0, b.l),
      cut = CUT[k] ?? b.l,
      rear = view(b, at, 0, cut),
      front = view(b, at, cut, b.l),
      // the line of the whole goes round both halves, so that no seam shows between them
      line = (part: Pix, back: boolean): Pix => {
        const o = new Pix(part.w, part.h).put(all.g, 0, 0).line(OUT),
          out = new Pix(part.w, part.h);
        for (let i = 0; i < part.d.length; i++) {
          if (part.d[i] !== CLEAR) out.d[i] = part.d[i];
          else if (back && all.g.d[i] === CLEAR && o.d[i] === OUT) out.d[i] = OUT;
        }
        return out;
      },
      ring = new Pix(all.g.w + 2, all.g.h + 2);
    ring.put(new Pix(all.g.w, all.g.h).put(all.g, 0, 0).line(OUT), 1, 1);
    const solid = ring.d.slice();
    ring.line(hex("#ffffff"));
    for (let i = 0; i < solid.length; i++) if (solid[i] !== CLEAR) ring.d[i] = CLEAR;
    s = { rear: line(rear.g, true).canvas(), front: line(front.g, false).canvas(), all: new Pix(all.g.w, all.g.h).put(all.g, 0, 0).line(OUT).canvas(), ring: ring.canvas(), ox: all.ox, oy: all.oy };
    kept.set(key, s);
  }
  return s;
}
/** The same picture as a grid, for the stand that hires them out. */
export function still(k: string, col: number, a: number, cond = 100, step = 0): { g: Pix; ox: number; oy: number } {
  const b = finish(model(k, col, false, "", step), looksOf(undefined, cond)),
    v = view(b, a, 0, b.l);
  return { g: v.g.line(OUT), ox: v.ox, oy: v.oy };
}

/** How long and how wide it is on the ground, in picture pixels: for its shadow. */
export const SIZE: Record<string, [number, number]> = { bisiklet: [19, 4], scooter: [16, 6], kareli: [16, 6], motor: [18, 6], araba: [25, 13], ekip: [25, 13], taksi: [25, 13], panelvan: [28, 13], ambulans: [28, 13], itfaiye: [28, 13], fayton: [33, 9], elektrikli: [24, 11] };
/** Where the rider sits, in pixels from the middle of the machine: along it, and up. */
export const SEAT: Record<string, [number, number]> = { bisiklet: [-5, 16], scooter: [-5, 9], kareli: [-5, 9], motor: [-5, 8], fayton: [-4, 20] };
/** The headlamps, in pixels from the middle: along, half the distance between them, up. */
export const LAMPS: Record<string, [number, number, number]> = { bisiklet: [9, 0, 17], scooter: [9, 0, 14], kareli: [9, 0, 14], motor: [12, 0, 14], araba: [23, 7, 8], ekip: [23, 7, 8], taksi: [23, 7, 8], panelvan: [26, 7, 9], ambulans: [26, 7, 9], itfaiye: [26, 7, 9], fayton: [2, 0, 20], elektrikli: [22, 7, 9] };

const beams = new Map<string, HTMLCanvasElement>();
/** What a headlamp throws on the road: a wedge of light in bands with ragged edges, brightest near the lamp. */
export function beam(a: number, reach: number): HTMLCanvasElement {
  const turn = turnOf(a),
    key = `${turn},${reach}`;
  let cv = beams.get(key);
  if (cv) return cv;
  cv = document.createElement("canvas");
  cv.width = cv.height = reach * 2;
  const g = cv.getContext("2d")!,
    im = g.createImageData(reach * 2, reach * 2),
    at = (turn / TURNS) * Math.PI * 2,
    BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < reach * 2; y++)
    for (let x = 0; x < reach * 2; x++) {
      const dx = x + 0.5 - reach,
        dy = (y + 0.5 - reach) / 0.75,
        d = Math.hypot(dx, dy) / reach;
      if (d >= 1 || d < 0.02) continue;
      let off = Math.atan2(dy, dx) - at;
      while (off > Math.PI) off -= Math.PI * 2;
      while (off < -Math.PI) off += Math.PI * 2;
      const wide = 0.44,
        side = 1 - (Math.abs(off) / wide) ** 2;
      if (side <= 0) continue;
      const v = side * (1 - d) ** 0.8 * Math.min(1, d * 9),
        q = Math.floor(v * 6 + BAYER[(y % 4) * 4 + (x % 4)] / 16) / 6,
        o = (y * reach * 2 + x) * 4;
      im.data[o] = 255 * q;
      im.data[o + 1] = 238 * q;
      im.data[o + 2] = 184 * q;
      im.data[o + 3] = 255;
    }
  g.putImageData(im, 0, 0);
  beams.set(key, cv);
  return cv;
}
