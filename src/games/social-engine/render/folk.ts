// The people and the cats of Daramcık, pixel by pixel. A person is thirty-odd pixels tall and is drawn for the way they
// face (towards you, away, or to the side) and for what they are doing; each picture is made once and kept.
import { hashStr } from "../core/rng.ts";
import type { Look } from "../core/types.ts";
import { CLEAR, OUT, Pix, blend, css, dk, hex, lt, type Ink } from "./pix.ts";
import { BOTTOMS, COATS, HAIR, SKIN, TOPS } from "./palette.ts";
import { BIT, EK, NAILS } from "../sim/body/wear.ts";
import { WOMEN } from "../world/people.ts";
import { CRANK } from "./wheels.ts";

/** A figure's frame, and where its feet stand in it. */
export const FW = 30,
  FH = 44,
  FEET = 40;
const M = 15; // the middle: the figure is as wide to its left as to its right
export type Pose = "idle" | "walk" | "sit" | "tea" | "talk" | "carry" | "fish" | "sweep" | "busk" | "feed" | "guard" | "punch" | "hurt" | "phone" | "work" | "ride" | "pedal";
/** Which way: 0 towards the camera, 1 away, 2 to the right (the left is its mirror). */
export type Dir = 0 | 1 | 2;

const SK = SKIN.map(hex),
  HR = HAIR.map(hex),
  TP = TOPS.map(hex),
  BT = BOTTOMS.map(hex),
  CT = COATS.map(hex);
const EYE = hex("#1b1024"),
  SHOE = hex("#2a1c2e");

/** A limb: a strip `w` wide whose rows lean from (x0,y0) to (x1,y1). */
function limb(g: Pix, x0: number, y0: number, x1: number, y1: number, w: number, c: Ink): void {
  const up = Math.abs(y1 - y0) >= Math.abs(x1 - x0);
  if (up) {
    const n = Math.abs(y1 - y0) || 1,
      s = Math.sign(y1 - y0) || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / n);
      for (let k = 0; k < w; k++) g.p(x + k, y0 + i * s, k === w - 1 ? dk(c) : k === 0 ? lt(c, 0.6) : c);
    }
  } else {
    const n = Math.abs(x1 - x0),
      s = Math.sign(x1 - x0);
    for (let i = 0; i <= n; i++) {
      const y = Math.round(y0 + ((y1 - y0) * i) / n);
      for (let k = 0; k < w; k++) g.p(x0 + i * s, y + k, k === w - 1 ? dk(c) : k === 0 ? lt(c, 0.6) : c);
    }
  }
}

function head(g: Pix, L: Look, dir: Dir, y: number, o: { blink?: boolean; winter?: boolean; hurt?: boolean }): void {
  const s = SK[L.skin],
    h = HR[L.hair],
    x = M - 5; // the head is ten wide
  const hd = dk(h),
    hl = lt(h, 1.2),
    sd = dk(s);
  const face = dir === 0,
    back = dir === 1;
  // the skull
  g.r(x + 1, y, 8, 11, s).r(x, y + 2, 10, 8, s);
  if (!back) {
    g.r(x + 9, y + 3, 1, 6, sd).r(x + 2, y + 10, 6, 1, sd);
    if (face) {
      if (o.blink || o.hurt) g.r(x + 2, y + 7, 2, 1, EYE).r(x + 6, y + 7, 2, 1, EYE);
      else g.r(x + 2, y + 6, 1, 2, EYE).r(x + 7, y + 6, 1, 2, EYE).p(x + 3, y + 6, hex("#fff6ea")).p(x + 6, y + 6, hex("#fff6ea"));
      g.p(x + 1, y + 8, blend(s, hex("#e2566a"), 0.35)).p(x + 8, y + 8, blend(s, hex("#e2566a"), 0.35));
      g.r(x + 4, y + 9, 2, 1, dk(s, 2));
    } else {
      // in profile, looking right
      if (o.blink) g.r(x + 6, y + 7, 2, 1, EYE);
      else g.r(x + 7, y + 6, 1, 2, EYE);
      g.r(x + 10, y + 7, 1, 2, s).p(x + 8, y + 9, dk(s, 2)).r(x + 3, y + 6, 1, 2, sd);
    }
  }
  if (L.extra & 2 && !back) {
    // a beard
    if (face) g.r(x, y + 7, 1, 3, h).r(x + 9, y + 7, 1, 3, hd).r(x + 1, y + 9, 8, 2, h).r(x + 2, y + 11, 6, 1, hd).r(x + 4, y + 9, 2, 1, dk(s, 2));
    else g.r(x + 4, y + 8, 6, 3, h).r(x + 5, y + 11, 4, 1, hd).p(x + 8, y + 9, dk(s, 2));
  }
  const ek = L.ek ?? 0;
  if (ek & EK.yorgun && !back && !o.blink) {
    const v = blend(s, hex("#4a2a6a"), 0.42);
    if (face) g.r(x + 2, y + 8, 1, 1, v).r(x + 7, y + 8, 1, 1, v).p(x + 3, y + 8, blend(s, hex("#4a2a6a"), 0.24)).p(x + 6, y + 8, blend(s, hex("#4a2a6a"), 0.24));
    else g.r(x + 7, y + 8, 1, 1, v);
  }
  if (ek & EK.kirli && !back) {
    const v = blend(s, h, 0.34);
    if (face) g.r(x, y + 7, 1, 3, v).r(x + 9, y + 7, 1, 3, v).r(x + 1, y + 9, 3, 2, v).r(x + 6, y + 9, 3, 2, v).r(x + 4, y + 10, 2, 1, v);
    else g.r(x + 4, y + 9, 5, 2, v).p(x + 9, y + 10, v);
  }
  if (ek & EK.top && !back) {
    if (face) g.r(x + 3, y + 8, 4, 1, h).p(x + 3, y + 9, h).p(x + 6, y + 9, h).r(x + 3, y + 10, 4, 1, h).r(x + 4, y + 11, 2, 1, dk(h));
    else g.r(x + 7, y + 8, 2, 1, h).r(x + 7, y + 10, 3, 1, h).p(x + 8, y + 11, dk(h));
  }
  if (L.extra & 1 && !back) {
    if (face) g.r(x + 2, y + 8, 6, 1, h).p(x + 2, y + 9, h).p(x + 7, y + 9, h);
    else g.r(x + 6, y + 8, 4, 1, h);
  }
  if (L.extra & 4 && !back) {
    const f = hex("#2b2036"),
      lens = hex("#bfe6f2");
    if (face) g.r(x + 1, y + 5, 3, 1, f).r(x + 6, y + 5, 3, 1, f).r(x + 4, y + 6, 2, 1, f).p(x + 1, y + 7, lens).p(x + 8, y + 7, lens).r(x + 1, y + 8, 3, 1, f).r(x + 6, y + 8, 3, 1, f);
    else g.r(x + 6, y + 5, 3, 1, f).r(x + 6, y + 8, 3, 1, f).r(x + 3, y + 6, 3, 1, f).p(x + 8, y + 6, lens);
  }
  if (L.extra & BIT.maske && !back) {
    // a scarf up to the eyes: nobody's chin
    const k = hex("#2a2536");
    if (face) g.r(x, y + 8, 10, 3, k).r(x, y + 8, 10, 1, lt(k, 1.6)).r(x + 1, y + 11, 8, 1, dk(k)).p(x + 3, y + 10, dk(k)).p(x + 6, y + 9, dk(k));
    else g.r(x + 2, y + 8, 9, 3, k).r(x + 2, y + 8, 9, 1, lt(k, 1.6)).r(x + 3, y + 11, 6, 1, dk(k));
  }
  if (L.extra & BIT.agiz && !(L.extra & BIT.maske) && !back) {
    // two years of half a face: a pleated one, light blue, with a string behind the ear
    const k = hex("#a8dcec");
    if (face) g.r(x + 1, y + 8, 8, 3, k).r(x + 1, y + 8, 8, 1, hex("#e4f8fc")).r(x + 2, y + 11, 6, 1, dk(k)).p(x, y + 7, hex("#e4f8fc")).p(x + 9, y + 7, hex("#e4f8fc")).r(x + 2, y + 9, 6, 1, dk(k, 0.5));
    else g.r(x + 4, y + 8, 7, 3, k).r(x + 4, y + 8, 7, 1, hex("#e4f8fc")).r(x + 5, y + 11, 4, 1, dk(k)).p(x + 3, y + 7, hex("#e4f8fc"));
  }
  if (L.extra & BIT.gozluk && !back) {
    const f = hex("#15101f");
    if (face) g.r(x + 1, y + 6, 3, 2, f).r(x + 6, y + 6, 3, 2, f).r(x, y + 5, 10, 1, f).p(x + 1, y + 6, hex("#8f7fd8")).p(x + 6, y + 6, hex("#8f7fd8"));
    else g.r(x + 6, y + 6, 4, 2, f).r(x + 2, y + 5, 8, 1, f).p(x + 7, y + 6, hex("#8f7fd8"));
  }
  const crown = (c: Ink, low: number, d = dk(c), l = lt(c, 1.2)): void => {
    // everything above the brow, and round the back of the head
    g.r(x + 2, y - 2, 6, 1, c).r(x + 1, y - 1, 8, 1, c).r(x, y, 10, 3, c);
    if (face) g.r(x, y + 3, 1, low, c).r(x + 9, y + 3, 1, low, d);
    else if (back) g.r(x, y + 3, 10, 6, c).r(x + 1, y + 9, 8, 1, d).r(x + 9, y + 1, 1, 8, d);
    else g.r(x, y + 3, 3, low + 2, c).r(x, y + 3, 1, low + 2, d);
    g.r(x + 2, y - 1, 3, 1, l).r(x + 1, y, 2, 1, l);
  };
  switch (L.style) {
    case 0:
      crown(h, 2);
      if (face) g.p(x + 1, y + 3, h).p(x + 8, y + 3, h).p(x + 4, y + 3, h);
      break;
    case 1:
      crown(h, 3);
      if (face) g.r(x + 1, y + 3, 5, 1, h).r(x + 1, y + 4, 2, 1, h).p(x + 6, y - 1, hd).p(x + 6, y, hd);
      else if (!back) g.r(x + 5, y + 3, 4, 1, h);
      break;
    case 2:
    case 8:
      crown(h, 5);
      if (face) g.r(x + 1, y + 3, 3, 1, h).r(x + 6, y + 3, 3, 1, h);
      if (L.style === 2) {
        if (face) g.r(x - 1, y + 2, 2, 12, h).r(x + 9, y + 2, 2, 12, hd);
        else if (back) g.r(x - 1, y + 2, 12, 12, h).r(x + 9, y + 2, 2, 12, hd).r(x, y + 14, 10, 1, hd);
        else g.r(x - 1, y + 2, 4, 12, h).r(x - 1, y + 3, 1, 11, hd);
      } else if (face) g.r(x + 10, y + 1, 2, 3, h).r(x + 11, y + 4, 1, 5, hd);
      else if (back) g.r(x + 4, y + 1, 3, 11, hd).r(x + 4, y + 1, 1, 10, h).r(x + 3, y + 1, 4, 1, hex("#ff4fa3"));
      else g.r(x - 3, y + 1, 3, 3, h).r(x - 3, y + 4, 2, 6, hd).p(x - 1, y + 2, hex("#ff4fa3"));
      break;
    case 3:
      crown(h, 3);
      if (face || back) g.r(x + 3, y - 7, 4, 1, h).r(x + 2, y - 6, 6, 2, h).r(x + 3, y - 4, 4, 1, hd).r(x + 3, y - 6, 2, 1, hl).r(x + 7, y - 6, 1, 2, hd).r(x + 4, y - 3, 2, 1, hex("#ff4fa3"));
      else g.r(x - 1, y - 3, 4, 4, h).p(x, y - 3, hl).r(x + 2, y - 1, 1, 2, hd);
      break;
    case 4:
      g.r(x + 1, y - 1, 8, 1, s).r(x + 2, y - 1, 3, 1, lt(s, 2));
      if (face) g.r(x, y + 4, 1, 4, h).r(x + 9, y + 4, 1, 4, hd);
      else if (back) g.r(x, y + 5, 10, 4, h).r(x + 1, y + 9, 8, 1, hd);
      else g.r(x, y + 5, 3, 4, h);
      break;
    case 5:
      crown(h, 3);
      for (const [i, j] of [[0, -2], [3, -3], [6, -3], [9, -2], [-1, 1], [10, 1], [-1, 4], [10, 4]]) if (face || back || i < 8) g.r(x + i - (i > 5 ? 1 : 0), y + j, 2, 2, h);
      g.p(x + 2, y - 2, hl).p(x + 5, y - 3, hl).p(x + 7, y - 1, hd).p(x + 3, y + 1, hd).p(x + 6, y + 1, hd);
      if (face) g.p(x + 1, y + 3, h).p(x + 3, y + 3, h).p(x + 6, y + 3, h).p(x + 8, y + 3, h);
      break;
    case 6: {
      const c = TP[(L.top + 5) % TP.length];
      g.r(x + 1, y - 2, 8, 1, c).r(x, y - 1, 10, 4, c).r(x - 1, y + 1, 1, 11, c).r(x + 10, y + 1, 1, 11, dk(c));
      if (face) g.r(x, y + 2, 2, 11, c).r(x + 8, y + 2, 2, 11, dk(c)).r(x + 1, y + 10, 8, 3, c).r(x + 2, y + 12, 6, 1, dk(c));
      else if (back) g.r(x, y + 2, 10, 11, c).r(x + 8, y + 2, 2, 11, dk(c));
      else g.r(x - 1, y + 2, 6, 11, c).r(x + 5, y + 10, 4, 3, c).r(x + 10, y + 1, 1, 11, CLEAR).r(x + 10, y + 7, 1, 2, s);
      g.r(x + 2, y - 1, 3, 1, lt(c, 1.4));
      break;
    }
    case 7:
      crown(h, 3);
      g.r(x + 1, y - 3, 8, 1, hex("#6e6a78")).r(x, y - 2, 10, 3, hex("#6e6a78")).r(x + 2, y - 2, 3, 1, hex("#918da0"));
      if (face) g.r(x, y + 1, 10, 1, hex("#3c3848"));
      else if (!back) g.r(x + 5, y + 1, 7, 1, hex("#3c3848"));
      break;
    case 9: {
      const c = beanie(L);
      if (face) g.r(x, y + 3, 1, 3, h).r(x + 9, y + 3, 1, 3, hd);
      g.r(x + 2, y - 4, 6, 1, c).r(x + 1, y - 3, 8, 2, c).r(x, y - 1, 10, 2, c).r(x, y + 1, 10, 2, lt(c, 1.6)).r(x + 8, y - 2, 2, 5, dk(c)).r(x + 2, y - 3, 3, 1, lt(c, 1.4));
      if (back) g.r(x, y + 3, 10, 5, h).r(x + 1, y + 8, 8, 1, hd);
      break;
    }
  }
  if (L.extra & 128) {
    const c = hex("#22409a");
    g.r(x + 1, y - 3, 8, 1, c).r(x - 1, y - 2, 12, 2, c).r(x, y, 10, 1, dk(c, 2)).r(x + 2, y - 2, 3, 1, lt(c, 1.4)).r(x + 4, y - 1, 2, 1, hex("#ffd23f"));
    if (face) g.r(x, y + 1, 10, 1, hex("#0f1430"));
    else if (!back) g.r(x + 5, y + 1, 7, 1, hex("#0f1430"));
  }
}

const LEATHER = hex("#3a2b40");
/** What is particular about the player's own clothes: collars, zips, quilting, stripes, strings, a scarf. */
function garments(g: Pix, L: Look, dir: Dir, x: number, y: number, w: number, h: number, top: Ink): void {
  const face = dir === 0,
    e = L.extra,
    cream = hex("#fff6ea");
  if (e & BIT.forma) for (let i = 1; i < w - 1; i += 3) g.r(x + i, y, 1, h - 1, cream);
  if (e & BIT.forma && dir === 1) g.r(M - 2, y + 3, 1, 5, cream).r(M, y + 3, 3, 5, cream).r(M + 1, y + 4, 1, 3, top);
  if (e & BIT.gomlek && face && !(e & BIT.ceket)) {
    g.r(M - 2, y - 1, 1, 2, lt(top, 2.4)).r(M + 1, y - 1, 1, 2, lt(top, 2.4)).r(M, y + 1, 1, h - 2, lt(top, 1.4));
    for (let j = 2; j < h - 1; j += 2) g.p(M, y + j, dk(top, 1.4));
  }
  if (e & BIT.kapuson && !(dir === 1)) {
    g.r(x + 1, y - 2, w - 2, 2, dk(top, 0.8)).r(x + 1, y - 2, w - 2, 1, top).r(x + 1, y + h - 4, w - 2, 2, dk(top, 0.7));
    if (face) g.r(M - 2, y, 1, 3, cream).r(M + 1, y, 1, 4, cream);
  }
  if (e & BIT.deri) {
    g.r(x, y, 1, h, lt(LEATHER, 2)).r(x + 1, y + 2, 1, 3, lt(LEATHER, 1.6)).r(x, y + h - 2, w, 1, hex("#1c1424"));
    if (face) g.r(M, y, 1, h - 1, hex("#c9d2e4")).p(M - 2, y, lt(LEATHER, 2)).p(M + 2, y, lt(LEATHER, 1.4)).p(M - 3, y + 1, lt(LEATHER, 2)).p(M, y + h - 2, hex("#ffc93f"));
  }
  if (e & BIT.mont) {
    // blown up like a duvet, stitched across
    g.r(x - 1, y + 1, 1, h - 2, top).r(x + w, y + 1, 1, h - 2, dk(top)).r(x + 1, y - 2, w - 2, 2, lt(top, 0.8));
    for (let j = 2; j < h - 1; j += 3) g.r(x - 1, y + j, w + 2, 1, dk(top, 1.1)).r(x, y + j + 1, w - 2, 1, lt(top, 1.2));
    if (face) g.r(M, y - 1, 1, h, dk(top, 1.8));
  }
  if (e & BIT.atki) {
    const k = hex("#d8323e");
    g.r(x + 1, y - 2, w - 2, 2, k).r(x + 1, y - 1, w - 2, 1, dk(k));
    if (dir !== 1) g.r(M + 1, y, 2, 6, k).r(M + 1, y + 2, 2, 1, cream).r(M + 1, y + 5, 2, 1, cream);
  }
}

export type Figure = { elder?: boolean; dir: Dir; pose: Pose; step: number; winter?: boolean; blink?: boolean };

/** A knitted hat of their own: it goes with the hair and does not change with the shirt. */
const beanie = (L: Look): Ink => TP[(L.hair * 3 + L.skin * 2 + 4) % TP.length];
/** How tall somebody is stands above their clothes, in three bits: 0 grown, up to 6 for a babe in arms (sim/family/child.ts: SIZE). A child is the
 *  same figure with rows left out of the trunk and of the legs; the head stays as it is, as heads do. */
export const sizeOf = (L: Look): number => (L.extra >> 21) & 7;
const ROWS: [number, number][] = [[0, 0], [1, 1], [2, 2], [3, 3], [4, 5], [5, 6], [5, 6]];
function shorter(g: Pix, [a, b]: [number, number], low: number): Pix {
  const out = new Pix(FW, FH),
    trunk = FEET - 15 + low,
    legs = FEET - 8 + low;
  let to = FH - 1;
  for (let y = FH - 1; y >= 0; y--) {
    if ((y >= trunk && y < trunk + a) || (y >= legs && y < legs + b - (low >> 1))) continue;
    for (let x = 0; x < FW; x++) out.p(x, to, g.at(x, y));
    to--;
  }
  return out;
}
/** One picture of a person. `step` is the frame of whatever they are doing. */
export function figure(L: Look, o: Figure): Pix {
  const g = new Pix(FW, FH),
    { dir, pose } = o,
    step = Math.floor(o.step),
    phase = Math.round(o.step * 2) & 7,
    side = dir === 2,
    back = dir === 1,
    walk = pose === "walk",
    sit = pose === "sit" || pose === "ride";
  const jacket = (L.extra & 64) !== 0,
    skirt = (L.extra & 512) !== 0;
  const shirt = TP[L.top % TP.length],
    top = o.winter ? CT[(L.top + L.bottom) % CT.length] : L.extra & BIT.deri ? LEATHER : jacket ? CT[L.top % CT.length] : shirt,
    legs = BT[L.bottom],
    skin = SK[L.skin];
  const core = side ? [6, 7, 9][L.build] : [6, 8, 10][L.build], // the trunk without the arms
    lw = L.build === 2 ? 5 : 4,
    ek = L.ek ?? 0,
    aw = ek & EK.kasli ? 4 : 3, // an arm that has lifted something
    bare = !!(ek & EK.kol) && !o.winter && !(L.extra & (64 | 32 | BIT.deri | BIT.mont | BIT.kapuson)), // whoever has it there rolls the sleeves up
    ink = hex("#2a3f7a"),
    bob = walk ? (phase % 4 === 2 ? -1 : 0) : (pose === "idle" || pose === "sit") && step === 1 ? 1 : 0,
    low = sit ? 4 : 0,
    x0 = M - Math.floor(core / 2),
    ty = FEET - 18 + bob + low + (o.elder ? 1 : 0), // the shoulders
    hip = FEET - 9 + low;
  const lean = pose === "hurt" ? -2 : pose === "punch" ? 1 : 0;

  // ---- legs, behind the trunk ----
  if (pose === "pedal") {
    // The feet meet opposite cranks. The high knee bends forward while the other leg straightens.
    const [dx, dz] = CRANK[step];
    for (const s of [-1, 1]) {
      const hx = side ? M - 2 : M + s * 4 - 2,
        fx = side ? hx + 4 + s * dx : hx,
        fy = FEET - s * dz + (side ? 0 : Math.round((back ? -1 : 1) * s * dx * 0.75)),
        knee = side ? hx + 6 + Math.round(s * (dx + dz) / 2) : hx,
        bend = hip + 3 - s * dz,
        col = skirt ? skin : s < 0 ? dk(legs) : legs;
      limb(g, hx, hip, knee, bend, 4, col);
      limb(g, knee, bend, fx, fy - 2, 4, dk(col, 0.5));
      g.r(fx, fy - 2, side ? 6 : 4, 2, SHOE).r(fx, fy, 4, 1, hex("#a9b4cc"));
    }
    if (skirt) g.r(x0 - 1, hip - 1, core + 2, 4, legs);
  } else if (sit) {
    if (dir === 0) {
      for (const s of [0, 1]) {
        const lx = M - lw + s * lw;
        g.r(lx, hip - 1, lw, 3, lt(legs, 0.7)).r(lx, hip + 2, lw, FEET - hip - 4, s ? dk(legs) : legs).r(lx - (s ? 0 : 1), FEET - 2, lw + 1, 2, SHOE);
      }
      if (skirt) g.r(M - lw - 1, hip - 1, lw * 2 + 2, 4, legs).r(M + 1, hip - 1, lw, 4, dk(legs));
    } else if (side) {
      g.r(x0 + 1, hip - 2, 9, 4, legs).r(x0 + 1, hip + 1, 9, 1, dk(legs)).r(x0 + 6, hip + 2, 4, FEET - hip - 4, dk(legs, 0.7)).r(x0 + 6, FEET - 2, 6, 2, SHOE);
    }
  } else if (side) {
    const sw = walk ? [4, 2, 0, -2, -4, -2, 0, 2][phase] : pose === "guard" || pose === "punch" ? 3 : 0,
      lift = walk ? [0, 1, 2, 1][phase % 4] : 0;
    const hx = M - 2;
    // far leg, then near leg
    limb(g, hx, hip, hx - sw, FEET - 3 - (phase < 4 ? lift : 0), lw, dk(legs, 1.4));
    g.r(hx - sw, FEET - 2 - (phase < 4 ? lift : 0), lw + 1, 2, dk(SHOE));
    limb(g, hx, hip, hx + sw, FEET - 3 - (phase >= 4 ? lift : 0), lw, legs);
    g.r(hx + sw, FEET - 2 - (phase >= 4 ? lift : 0), lw + 2, 2, SHOE);
    if (skirt) for (let j = 0; j < 6; j++) g.r(x0 - (j >> 2), hip - 2 + j, core + (j >> 1), 1, j === 5 ? dk(legs) : legs);
  } else {
    for (const s of [0, 1]) {
      const up = walk ? [2, 1, 0, 0, 0, 0, 0, 1][(phase + s * 4) % 8] : 0,
        lx = M - lw + s * lw,
        c = skirt ? skin : s ? dk(legs, 0.8) : legs;
      g.r(lx, hip, lw, FEET - 2 - up - hip, c).r(lx, hip, 1, FEET - 2 - up - hip, s ? c : lt(c, 0.8)).r(lx + lw - 1, hip, 1, FEET - 2 - up - hip, dk(c));
      g.r(lx - (s ? 0 : 1), FEET - 2 - up, lw + 1, 2, SHOE).r(lx + (s ? 1 : 0), FEET - 2 - up, 2, 1, lt(SHOE, 1.4));
    }
    if (skirt) for (let j = 0; j < 7; j++) {
      const w = lw * 2 + (j >> 1) * 2;
      g.r(M - w / 2, hip - 2 + j, w, 1, j === 6 ? dk(legs) : legs).r(M + w / 2 - 2, hip - 2 + j, 2, 1, dk(legs));
    }
  }

  if (L.extra & BIT.esofman && !sit) {
    // the white stripe down the leg
    if (side) g.over(0, hip, FW, FEET - 3 - hip, (q, x) => (q === legs && x % 4 === 1 ? hex("#fff6ea") : q));
    else g.r(M - lw, hip, 1, FEET - 3 - hip, hex("#fff6ea")).r(M + lw - 1, hip, 1, FEET - 3 - hip, hex("#fff6ea"));
  }

  // ---- the far arm of someone seen from the side ----
  const sh = ty + 1,
    swing = walk ? [-3, -2, 0, 2, 3, 2, 0, -2][phase] : 0;
  const nail = (ek >> 7) & 7 ? hex(NAILS[((ek >> 7) & 7) - 1] ?? NAILS[0]) : 0;
  const hand = (x: number, y: number): void => {
    g.r(x, y, 3, 2, skin).p(x + 2, y + 1, dk(skin));
    if (nail) g.p(x, y + 1, nail).p(x + 1, y + 1, nail);
    if (ek & EK.bilek && !o.winter) g.p(x + 1, y, ink);
  };
  /** The forearm of somebody with something on it to be seen. */
  const forearm = (x0_: number, y0: number, x1: number, y1: number): void => {
    if (!bare) return;
    limb(g, x0_, y0, x1, y1, aw, skin);
    for (const [i, j] of [[1, 0], [0, 1], [2, 1], [1, 2], [1, 3]]) if (y0 + j <= y1) g.p(Math.round(x0_ + ((x1 - x0_) * j) / Math.max(1, y1 - y0)) + i, y0 + j, ink);
  };
  if (side && (walk || pose === "guard" || pose === "punch" || pose === "carry")) {
    const hx = pose === "walk" ? M - 1 - swing : M + 5,
      hy = pose === "walk" ? ty + 8 : ty + 3;
    limb(g, M, sh, hx, hy, 3, dk(top, 1.6));
    hand(hx, hy + 1);
  }

  // ---- the trunk ----
  const long = o.winter ? 3 : 0,
    bh = 10 + long;
  g.r(x0 + 1 + lean, ty - 1, core - 2, 1, top).r(x0 + lean, ty, core, bh, top);
  g.r(x0 + lean, ty, 1, bh, lt(top, 0.9)).r(x0 + core - 2 + lean, ty, 2, bh, dk(top)).r(x0 + lean, ty + bh - 1, core, 1, dk(top, 1.4));
  if (dir === 0) {
    g.r(M - 1, ty - 1, 2, 1, skin).p(M - 1, ty, skin);
    if (ek & EK.boyun && !o.winter) g.p(M, ty - 1, ink).p(M + 1, ty - 1, blend(skin, ink, 0.6));
    if (jacket || o.winter) {
      const inner = o.winter ? dk(top) : hex("#fff4de");
      g.r(M - 1, ty, 2, bh - 1, inner).p(M - 2, ty + 1, dk(top, 1.5)).p(M + 1, ty + 1, dk(top, 1.5)).p(M - 2, ty + 2, dk(top, 1.5)).p(M + 1, ty + 2, dk(top, 1.5));
      if (jacket && !o.winter) g.r(M - 1, ty + 1, 1, 5, shirt);
    } else if (L.top % 3 === 0) g.r(x0 + 1, ty + 4, core - 2, 1, lt(top, 2));
    else if (L.top % 3 === 1) for (let j = 1; j < 8; j += 2) g.p(M, ty + j, dk(top, 1.6));
  }
  if (!o.winter) garments(g, L, dir, x0 + lean, ty, core, bh, top);
  if (L.extra & 32) {
    const v = hex("#ff8a1f"),
      y = hex("#fff06a");
    g.r(x0 + lean, ty, core, 9, v).r(x0 + core - 2 + lean, ty, 2, 9, dk(v)).r(x0 + lean, ty + 3, core, 1, y).r(x0 + lean, ty + 6, core, 1, y);
  }
  if (o.winter) {
    const wool = TP[(L.top + 3) % TP.length];
    g.r(x0 + 1, ty - 2, core - 2, 2, wool).r(x0 + 1, ty - 1, core - 2, 1, dk(wool));
    if (!back) g.r(M + 1, ty, 2, 4, wool);
  }
  if (L.extra & 8 && !back && !o.winter) {
    const a = hex("#fbf0dc");
    if (dir === 0) g.r(x0 + 1, ty + 3, core - 2, 9, a).r(x0 + core - 2, ty + 3, 1, 9, dk(a)).r(x0 + 2, ty + 8, core - 4, 1, dk(a)).p(x0 + 1, ty + 1, a).p(x0 + core - 2, ty + 1, a).p(x0 + 1, ty + 2, a).p(x0 + core - 2, ty + 2, a);
    else g.r(x0 + core - 3, ty + 3, 3, 9, a).r(x0 + core - 1, ty + 3, 1, 9, dk(a));
  }
  if (L.extra & 16) {
    const b = hex("#8a5230");
    if (dir !== 2) g.l(x0, ty, x0 + core - 1, ty + 8, dk(b));
    else g.l(x0 + 1, ty, x0 + core - 2, ty + 8, dk(b));
    g.r(x0 + core - 1, ty + 7, 5, 5, b).r(x0 + core - 1, ty + 7, 5, 1, lt(b)).r(x0 + core + 3, ty + 8, 1, 4, dk(b));
  }

  if (L.extra & BIT.kapuson && back && !o.winter) g.e(M, ty + 2, core / 2 - 0.5, 3.4, dk(top, 0.6)).e(M, ty + 1, core / 2 - 1.5, 2, dk(top, 1.6));
  // ---- the head ----
  head(g, L, dir, ty - 12 + (pose === "hurt" ? 1 : 0), { blink: o.blink, winter: o.winter, hurt: pose === "hurt" });

  if (o.elder && !back && !o.winter && !(L.extra & BIT.kapuson)) {
    // A highlight at the temple, leaving hats and coloured hair intact.
    const temple = blend(HR[L.hair], 0xede3d5, 0.65);
    g.r(M - 5, ty - 8, 2, 2, temple);
    if (!side) g.r(M + 3, ty - 8, 2, 2, dk(temple));
  }

  // ---- arms and what the hands are doing ----
  const slv = L.extra & 32 ? shirt : top;
  if (side) {
    if (walk) {
      limb(g, M - 2, sh, M - 2 + swing, ty + 8, aw, lt(slv, 0.4));
      forearm(M - 2 + Math.round(swing * 0.57), ty + 5, M - 2 + swing, ty + 8);
      hand(M - 2 + swing, ty + 9);
    } else if (pose === "guard" || pose === "punch") {
      const hx = pose === "punch" ? M + 9 : M + 3;
      limb(g, M - 1, sh, hx, ty + (pose === "punch" ? 1 : 3), 3, slv);
      g.r(hx + 1, ty + (pose === "punch" ? 0 : -1), 3, 3, skin).r(hx + 1, ty + (pose === "punch" ? 2 : 1), 3, 1, dk(skin));
    } else if (pose === "tea" || pose === "phone" || pose === "talk" || pose === "feed" || pose === "work") {
      const lifted = step === 1,
        hx = pose === "phone" ? M + 1 : M + 5,
        hy = pose === "phone" ? ty - 4 : lifted ? ty - 1 : step === 2 ? ty + 2 : ty + 4;
      limb(g, M - 2, sh, hx - (pose === "phone" ? 0 : 1), hy + 1, 3, slv);
      hand(hx, hy);
      if (pose === "tea") g.r(hx + 2, hy - 3, 2, 3, hex("#c8371f")).r(hx + 2, hy - 4, 2, 1, hex("#ffe9d0"));
      if (pose === "phone") g.r(hx + 2, hy - 2, 2, 4, hex("#201a38")).p(hx + 3, hy - 1, hex("#4fe3e0"));
      if (pose === "feed") g.p(hx + 3, hy + 2, hex("#e8c06a")).p(hx + 4, hy + 4, hex("#e8c06a"));
    } else if (pose === "carry") {
      limb(g, M - 2, sh, M + 4, ty + 5, 3, slv);
      parcel(g, M + 3, ty + 1);
      hand(M + 4, ty + 6);
    } else if (pose === "fish" || pose === "sweep" || pose === "busk") tool(g, pose, M, ty, step, slv, skin, true);
    else if (pose === "pedal") {
      limb(g, M - 1, sh, M + 8, ty + 5, 3, slv);
      hand(M + 9, ty + 5);
    } else if (sit) {
      limb(g, M - 2, sh, M + 3, ty + 7, 3, slv);
      hand(M + 4, ty + 7);
    } else {
      limb(g, M - 2, sh, M - 2, ty + 8, aw, slv);
      forearm(M - 2, ty + 5, M - 2, ty + 8);
      hand(M - 2, ty + 9);
    }
  } else {
    const ax = x0 - aw,
      bx = x0 + core;
    const arm = (x: number, hx: number, hy: number, c: Ink): void => {
      limb(g, x, sh, hx, hy, aw, c);
      if (x === ax && hy > ty + 5) forearm(hx, hy - 3, hx, hy);
      hand(hx, hy + 1);
    };
    const sw = walk ? [1, 0, -1, 0][step] : 0;
    const L0: [number, number] = [ax, ty + 7 + sw],
      R0: [number, number] = [bx, ty + 7 - sw];
    const right = dk(slv, 0.8);
    if (pose === "guard") {
      arm(ax, ax + 2, ty + (step ? 1 : 2), slv);
      arm(bx, bx - 2, ty + (step ? 2 : 1), right);
    } else if (pose === "punch") {
      arm(ax, ax + 2, ty + 2, slv);
      limb(g, bx, sh, bx - 1, ty + 10, 3, right);
      g.r(bx - 2, ty + 9, 5, 4, skin).r(bx - 2, ty + 12, 5, 1, dk(skin));
    } else if (pose === "tea" || pose === "talk" || pose === "feed" || pose === "work") {
      arm(ax, L0[0], L0[1], slv);
      const hy = step === 1 ? ty - 1 : step === 2 ? ty + 1 : ty + 3,
        hx = step === 1 ? bx - 2 : bx;
      limb(g, bx, sh, bx, ty + 5, 3, right);
      if (step === 1) limb(g, bx, ty + 4, hx, hy + 2, 3, right);
      hand(hx, hy);
      if (pose === "tea" && !back) g.r(hx, hy - 3, 2, 3, hex("#c8371f")).r(hx, hy - 4, 2, 1, hex("#ffe9d0"));
      if (pose === "work" && !back) g.r(hx - 1, hy - 1, 3, 1, hex("#fff2d0"));
    } else if (pose === "phone") {
      arm(ax, L0[0], L0[1], slv);
      limb(g, bx, sh, bx, ty + 4, 3, right);
      limb(g, bx, ty + 3, bx - 1, ty - 3, 3, right);
      hand(bx - 1, ty - 5);
      if (!back) g.r(bx, ty - 7, 2, 4, hex("#201a38"));
    } else if (pose === "carry") {
      if (!back) parcel(g, M - 5, ty + 3, 10);
      arm(ax, ax + 1, ty + 5, slv);
      arm(bx, bx - 1, ty + 5, right);
    } else if (pose === "fish" || pose === "sweep" || pose === "busk") {
      arm(ax, L0[0], L0[1], slv);
      tool(g, pose, M, ty, step, right, skin, false, bx);
    } else if (pose === "pedal") {
      arm(ax, M - 7, ty + (back ? 2 : 9), slv);
      arm(bx, M + 4, ty + (back ? 2 : 9), right);
    } else if (sit) {
      arm(ax, ax + 1, ty + 7, slv);
      arm(bx, bx - 1, ty + 7, right);
    } else {
      arm(ax, L0[0], L0[1], slv);
      arm(bx, R0[0], R0[1], right);
    }
  }
  const size = sizeOf(L);
  return (size ? shorter(g, ROWS[size], low) : g).line(OUT);
}

function parcel(g: Pix, x: number, y: number, w = 8): void {
  const b = hex("#c98d4e");
  g.r(x, y, w, 7, b).r(x, y, w, 1, lt(b, 1.4)).r(x + w - 1, y + 1, 1, 6, dk(b)).r(x, y + 6, w, 1, dk(b)).r(x + (w >> 1) - 1, y, 2, 7, hex("#f2e0b8"));
}
/** What needs both hands: a rod, a broom, a guitar. */
function tool(g: Pix, pose: Pose, m: number, ty: number, step: number, slv: Ink, skin: Ink, side: boolean, bx = m + 4): void {
  const wood = hex("#a8693c");
  if (pose === "fish") {
    const x = side ? m : bx;
    g.l(x + 2, ty + 6, side ? 29 : x + 7, ty - 11, wood);
    limb(g, side ? m - 2 : bx, ty + 1, x + 1, ty + 5, 3, slv);
    g.r(x + 1, ty + 5, 3, 2, skin);
  } else if (pose === "sweep") {
    const d = step ? 3 : 0,
      x = side ? m + 4 + d : bx + d - 1;
    g.l(x - 2, ty - 2, x + 2, FEET - 5, wood).r(x, FEET - 5, 5, 4, hex("#e0b04a")).r(x, FEET - 2, 5, 1, dk(hex("#e0b04a")));
    limb(g, side ? m - 2 : bx, ty + 1, x - 1, ty + 5, 3, slv);
    g.r(x - 1, ty + 5, 3, 2, skin);
  } else {
    const w = hex("#d98a3a"),
      x = side ? m - 1 : m - 2;
    g.e(x + 1, ty + 7, 5, 4, w).e(x + 1, ty + 7, 1.6, 1.6, hex("#3a1c0c")).l(x + 6, ty + 5, Math.min(28, x + 13), ty + 1, dk(w, 2)).l(x + 6, ty + 6, Math.min(28, x + 13), ty + 2, dk(w)).r(x - 3, ty + 10, 8, 1, dk(w));
    g.r(x + 1, ty + 5 + (step ? 1 : 0), 3, 3, skin);
    limb(g, side ? m - 2 : bx, ty + 1, x + 3, ty + 4 + (step ? 1 : 0), 3, slv);
  }
}

const kept = new Map<string, HTMLCanvasElement>();
/** A person's picture, ready to stamp. */
export function person(L: Look, o: Figure, flip = false): HTMLCanvasElement {
  const key = `${L.skin},${L.hair},${L.style},${L.top},${L.bottom},${L.build},${L.extra},${L.ek ?? 0}|${o.dir}${o.pose}${o.step}${o.elder ? "e" : ""}${o.winter ? "w" : ""}${o.blink ? "b" : ""}${flip ? "f" : ""}`;
  let cv = kept.get(key);
  if (!cv) {
    const g = figure(L, o);
    cv = (flip ? g.flip() : g).canvas();
    kept.set(key, cv);
  }
  return cv;
}
/** The same shape in one flat colour, a pixel bigger all round: for the line that tells the player from everyone else. */
export function halo(L: Look, o: Figure, flip: boolean, c: Ink): HTMLCanvasElement {
  const key = `h${c}|${L.skin},${L.hair},${L.style},${L.top},${L.bottom},${L.build},${L.extra},${L.ek ?? 0}|${o.dir}${o.pose}${o.step}${o.elder ? "e" : ""}${o.winter ? "w" : ""}${flip ? "f" : ""}`;
  let cv = kept.get(key);
  if (!cv) {
    const f = figure(L, o),
      g = new Pix(FW + 2, FH + 2);
    g.put(flip ? f.flip() : f, 1, 1);
    const inner = g.d.slice();
    g.line(c);
    for (let i = 0; i < inner.length; i++) if (inner[i] !== CLEAR) g.d[i] = CLEAR;
    cv = g.canvas();
    kept.set(key, cv);
  }
  return cv;
}
/** Someone lying down: the same person, turned on their side. */
export function fallen(L: Look, winter = false): HTMLCanvasElement {
  const key = `d${JSON.stringify(L)}${winter}`;
  let cv = kept.get(key);
  if (!cv) {
    const f = figure(L, { dir: 0, pose: "idle", step: 0, winter, blink: true }),
      g = new Pix(FH, FW);
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) g.p(y, FW - 1 - x, f.at(x, y));
    cv = g.canvas();
    kept.set(key, cv);
  }
  return cv;
}
/** A sleeper's head on the pillow. */
export function sleeper(L: Look): HTMLCanvasElement {
  const key = `s${JSON.stringify(L)}`;
  let cv = kept.get(key);
  if (!cv) {
    const g = new Pix(20, 20),
      p = new Pix(FW, FH);
    head(p, { ...L, style: L.style === 6 || L.style === 9 || L.style === 7 ? 0 : L.style, extra: L.extra & 3 }, 0, 10, { blink: true });
    for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) g.p(x, y, p.at(x + 5, y + 3));
    cv = g.line(OUT).canvas();
    kept.set(key, cv);
  }
  return cv;
}

/** Somebody asleep on a mattress on the floor, under a blanket of their own colour. */
export function bedroll(L: Look, blanket: string): HTMLCanvasElement {
  const key = `y${JSON.stringify(L)}${blanket}`;
  let cv = kept.get(key);
  if (!cv) {
    const b = hex(blanket),
      g = new Pix(26, 40);
    g.r(2, 2, 22, 36, hex("#efe6f4")).r(2, 2, 22, 1, hex("#ffffff")).r(4, 3, 18, 11, hex("#ffffff")).r(4, 13, 18, 1, hex("#cfc2dc")).r(2, 36, 22, 2, hex("#b8a8c8"));
    const top = new Pix(26, 40);
    top.r(1, 18, 24, 20, b).r(1, 18, 24, 3, lt(b, 1.4)).r(1, 36, 24, 2, dk(b));
    for (let y = 23; y < 36; y += 4) for (let x = 3 + ((y >> 2) % 2) * 3; x < 24; x += 6) top.r(x, y, 2, 2, lt(b, 0.8));
    cv = g.line(OUT).canvas();
    const c = cv.getContext("2d")!;
    c.drawImage(sleeper(L), 3, 1);
    c.drawImage(top.line(OUT).canvas(), 0, 0);
    kept.set(key, cv);
  }
  return cv;
}

/** A cot, and whoever is in it. */
export function cot(L: Look | null, blanket: string): HTMLCanvasElement {
  const key = `z${JSON.stringify(L)}${blanket}`;
  let cv = kept.get(key);
  if (!cv) {
    const w = hex("#e2b878"),
      b = hex(blanket),
      g = new Pix(26, 36),
      rail = new Pix(26, 36);
    g.r(2, 5, 22, 26, w).r(2, 5, 22, 2, lt(w, 1.4)).r(4, 8, 18, 22, hex("#fff6ea")).r(4, 8, 18, 9, hex("#ffffff"));
    for (let x = 4; x < 23; x += 4) g.r(x, 3, 2, 5, dk(w, 0.6));
    g.r(2, 2, 22, 2, lt(w, 1.2));
    rail.r(4, 19, 18, 9, b).r(4, 19, 18, 2, lt(b, 1.4));
    for (let x = 6; x < 21; x += 5) rail.r(x, 23, 2, 2, lt(b, 0.9));
    rail.r(2, 26, 22, 2, lt(w, 1.4));
    for (let x = 2; x < 25; x += 4) rail.r(x, 28, 2, 6, w).r(x + 1, 28, 1, 6, dk(w, 0.7));
    rail.r(2, 33, 22, 2, dk(w, 0.5));
    cv = g.line(OUT).canvas();
    const c = cv.getContext("2d")!;
    if (L) c.drawImage(sleeper(L), 3, 4);
    c.drawImage(rail.line(OUT).canvas(), 0, 0);
    kept.set(key, cv);
  }
  return cv;
}

// ---- cats -------------------------------------------------------------------------------------
const FUR = ["#a98d5e", "#a6a6b4", "#f0a040", "#3a3442", "#fbf4e6", "#2a2430"].map(hex);
export function cat(coat: number, act: "walk" | "sit" | "nap" | "eat", step: number, flip: boolean): HTMLCanvasElement {
  const key = `c${coat}${act}${step}${flip}`;
  let cv = kept.get(key);
  if (cv) return cv;
  const g = new Pix(20, 16),
    f = FUR[coat],
    d = dk(f),
    eye = coat === 3 || coat === 5 ? hex("#ffd23f") : hex("#3a8f4a");
  if (act === "nap") {
    g.e(9, 11, 6, 3, f).e(14, 10, 2.6, 2.4, f).p(13, 7, f).p(15, 7, f).r(4, 13, 9, 1, d).l(3, 12, 8, 13, d).r(13, 10, 1, 1, d).r(15, 10, 1, 1, d);
  } else if (act === "sit") {
    g.e(9, 11, 3.6, 4, f).e(12, 6, 3, 2.8, f).p(10, 2, f).p(10, 3, f).p(14, 2, f).p(14, 3, f).r(8, 13, 6, 2, f).l(4, 14, 6, 10 + step, f).p(11, 6, eye).p(13, 6, eye).p(12, 7, hex("#ff8fa0")).r(6, 11, 1, 3, d);
  } else {
    const y = act === "eat" ? 3 : 0;
    g.r(4, 7, 9, 4, f).r(4, 10, 9, 1, d).e(14.5, 6 + y, 2.8, 2.6, f).p(13, 3 + y, f).p(16, 3 + y, f).p(15, 6 + y, eye).p(17, 7 + y, hex("#ff8fa0"));
    g.l(3, 7, 1, step ? 3 : 4, f).p(1, 2, f);
    const a = step ? 1 : 0;
    g.r(5 - a, 11, 1, 3, f).r(7 + a, 11, 1, 3, d).r(10 - a, 11, 1, 3, d).r(12 + a, 11, 1, 3, f);
  }
  if (coat === 0) for (const x of [6, 8, 10]) g.over(x, 6, 1, 5, () => dk(f, 2));
  if (coat === 5) g.over(8, 9, 4, 4, () => hex("#fbf4e6"));
  g.line(OUT);
  cv = (flip ? g.flip() : g).canvas();
  kept.set(key, cv);
  return cv;
}
/** Coat, muzzle and patches of the dogs: tan, black with tan brows, white with grey. */
const HIDE: [number, number, number][] = [[hex("#c98a4b"), hex("#f2d6a6"), hex("#a86a34")], [hex("#423a56"), hex("#c08a58"), hex("#2e2742")], [hex("#efe6da"), hex("#fff8ee"), hex("#8f879e")]];
/** A dog of the street: a yellow tag in the ear, and a red collar once it lives with somebody. */
export function dog(coat: number, act: "walk" | "sit" | "nap", step: number, flip: boolean, collar: boolean): HTMLCanvasElement {
  const key = `d${coat}${act}${step}${flip}${collar}`;
  let cv = kept.get(key);
  if (cv) return cv;
  const g = new Pix(32, 24),
    [f, l, q] = HIDE[coat],
    d = dk(f),
    ink = hex("#1a1024"),
    tag = hex("#ffd23f"),
    red = hex("#f2445a");
  const head = (x: number, y: number): void => {
    g.e(x, y, 4, 3.6, f).r(x + 2, y, 5, 3, l).r(x + 2, y + 2, 4, 1, dk(l)).r(x + 6, y, 1, 1, ink).p(x + 1, y - 1, ink).r(x - 4, y - 3, 3, 6, q).r(x - 3, y - 4, 2, 1, q).p(x - 3, y + 1, tag).p(x - 3, y + 2, tag);
    if (coat === 1) g.p(x + 1, y - 3, l);
  };
  if (act === "nap") {
    g.e(13, 18, 9, 4, f).r(6, 21, 17, 1, d).l(5, 19, 2, 21, f).l(2, 21, 4, 22, f).r(17, 20, 8, 2, f).r(22, 20, 3, 2, l);
    if (coat !== 1) g.over(8, 14, 6, 4, () => q);
    head(23, 17);
    g.p(24, 16, d);
    if (collar) g.r(18, 17, 1, 4, red);
  } else if (act === "sit") {
    g.e(11, 17, 5.4, 5, f).r(14, 10, 6, 11, f).r(14, 12, 1, 8, d).r(18, 12, 2, 8, l).r(15, 19, 2, 4, d).r(18, 19, 2, 4, f).r(9, 21, 6, 2, d).l(6, 20, 2, step ? 17 : 19, f).l(6, 21, 2, step ? 18 : 20, f);
    if (coat !== 1) g.over(8, 13, 5, 5, () => q);
    if (collar) g.r(14, 10, 6, 2, red).p(18, 12, tag);
    head(19, 7);
  } else {
    const a = step ? 2 : 0;
    g.r(9 + a, 17, 2, 6, d).r(20 - a, 17, 2, 6, d);
    g.r(7, 10, 15, 8, f).r(8, 9, 13, 1, f).r(20, 8, 4, 9, f).r(8, 17, 13, 1, l).r(7, 16, 1, 1, d);
    g.r(8 - (step ? 1 : 0), 17, 2, 6, f).r(18 + a, 17, 2, 6, f).r(8 - (step ? 1 : 0), 22, 2, 1, l).r(18 + a, 22, 2, 1, l);
    g.l(7, 10, 4, 6 + step, f).l(7, 11, 4, 7 + step, f).l(4, 6 + step, 5, 4 + step, f);
    if (coat !== 1) g.over(9, 9, 7, 5, () => q);
    if (collar) g.r(20, 9, 3, 2, red).p(22, 11, tag);
    head(24, 7);
  }
  g.line(OUT);
  cv = (flip ? g.flip() : g).canvas();
  kept.set(key, cv);
  return cv;
}
export function pigeon(pose: number, flip: boolean): HTMLCanvasElement {
  const key = `p${pose}${flip}`;
  let cv = kept.get(key);
  if (cv) return cv;
  const g = new Pix(11, 9),
    b = hex("#8f9ac0"),
    n = hex("#5fbf9a");
  if (pose < 2) g.r(2, 4, 5, 3, b).r(1, 5, 2, 1, dk(b)).r(6, pose ? 4 : 2, 2, 3, n).p(8, pose ? 5 : 3, hex("#ffb03a")).p(4, 7, hex("#ff6a6a")).p(6, 7, hex("#ff6a6a")).r(3, 5, 3, 1, dk(b));
  else g.r(3, 4, 5, 2, b).p(8, 4, hex("#ffb03a")).r(pose === 2 ? 4 : 3, pose === 2 ? 1 : 6, 3, 3, lt(b));
  g.line(OUT);
  cv = (flip ? g.flip() : g).canvas();
  kept.set(key, cv);
  return cv;
}

// ---- portraits ----------------------------------------------------------------------------------
export const FACE = 36;
/** What a face shows: at ease, glad, cross, sad, startled. */
export type Mood = "calm" | "glad" | "cross" | "sad" | "startled";
/** A bit of `Look.extra` that only a portrait knows: lashes, lips, a softer jaw. */
export const LADY = 1 << 20;
/** Only the drawing knows this profile. A change of coat or mood never changes the face. */
type Face = Look & { profile?: number };
export const faceLook = (id: string, L: Look): Face => ({ ...L, extra: WOMEN.has(id) ? L.extra | LADY : L.extra, profile: hashStr(id) });
/** A neighbour's face for the conversation box: head and shoulders on a coloured ground. `mouth` opens as they speak. */
export function portrait(L: Face, mood: Mood = "calm", mouth = 0, shut = false): Pix {
  const g = new Pix(FACE, FACE),
    profile = L.profile ?? 0,
    // Keep the palette, varying the warmth of the light across the cheek.
    s = blend(SK[L.skin], (profile & 16) ? 0xffdfad : 0xad4963, (profile & 15) / 110),
    sd = dk(s),
    sl = lt(s, 1.2),
    h = HR[L.hair],
    hd = dk(h),
    hl = lt(h, 1.4),
    t = L.extra & BIT.deri ? LEATHER : L.extra & 64 ? CT[L.top % CT.length] : TP[L.top % TP.length],
    lady = (L.extra & LADY) !== 0,
    gold = hex("#ffc93f");
  const sky = [0x3b2a78, 0x4a2f86, 0x2f3b86, 0x5a2a6e, 0x215470, 0x514093][(L.top + L.hair + (profile >>> 24)) % 6];
  g.r(0, 0, FACE, FACE, sky);
  for (let y = 0; y < FACE; y += 2) for (let x = (y / 2) % 2; x < FACE; x += 2) if (y > 20 || (x + y) % 6 === 0) g.p(x, y, dk(sky, 0.7));
  g.r(0, 0, FACE, 1, lt(sky, 0.8));
  const f = new Pix(FACE, FACE);
  // shoulders
  const ek = L.ek ?? 0,
    w = [22, 26, 30][L.build] + (ek & EK.kasli ? 4 : 0);
  f.r(18 - w / 2 + 2, 29, w - 4, 1, t).r(18 - w / 2 + 1, 30, w - 2, 1, t).r(18 - w / 2, 31, w, 5, t).r(18 + w / 2 - 4, 30, 4, 6, dk(t)).r(18 - w / 2, 31, 1, 5, lt(t));
  if (ek & EK.kasli) f.r(12, 28, 12, 2, t).r(13, 27, 2, 3, sd).r(21, 27, 2, 3, dk(s, 1.3));
  f.r(15, 26, 6, 5, sd).r(15, 26, 6, 2, dk(s, 1.6)).r(16, 30, 4, 1, s);
  if (ek & EK.boyun) f.p(19, 28, hex("#2a3f7a")).p(20, 27, hex("#2a3f7a")).p(20, 29, hex("#2a3f7a")).p(18, 29, hex("#2a3f7a")).p(19, 30, hex("#2a3f7a"));
  if (L.extra & 64) f.l(14, 30, 17, 35, dk(t, 2)).l(21, 30, 18, 35, dk(t, 2)).r(16, 31, 4, 5, hex("#fff4de")).r(17, lady ? 30 : 32, 2, lady ? 2 : 4, lady ? gold : TP[(L.top + 3) % TP.length]);
  if (L.extra & BIT.forma) for (let x = 18 - w / 2 + 2; x < 18 + w / 2 - 1; x += 4) f.r(x, 31, 2, 5, hex("#fff6ea"));
  if (L.extra & BIT.gomlek && !(L.extra & 64)) f.l(14, 30, 17, 33, lt(t, 2.4)).l(21, 30, 18, 33, lt(t, 2.4)).l(13, 30, 16, 33, lt(t, 2)).l(22, 30, 19, 33, lt(t, 1.6)).p(18, 34, dk(t, 1.6));
  if (L.extra & BIT.kapuson) f.r(10, 27, 4, 5, dk(t, 0.7)).r(22, 27, 4, 5, dk(t, 1.2)).r(12, 30, 12, 2, dk(t, 0.7)).r(15, 32, 1, 4, hex("#fff6ea")).r(20, 32, 1, 3, hex("#fff6ea"));
  if (L.extra & BIT.deri) f.r(18, 31, 1, 5, hex("#c9d2e4")).r(12, 29, 3, 4, lt(LEATHER, 1.6)).r(21, 29, 3, 4, lt(LEATHER, 1)).r(18 - w / 2, 31, 1, 5, lt(LEATHER, 2));
  if (L.extra & BIT.mont) f.r(18 - w / 2, 33, w, 1, dk(t, 1.1)).r(18 - w / 2 + 1, 34, w - 2, 1, lt(t, 1.2)).r(13, 27, 10, 3, lt(t, 0.8)).r(13, 29, 10, 1, dk(t)).r(18, 30, 1, 6, dk(t, 1.8));
  if (L.extra & BIT.atki) f.r(12, 26, 12, 4, hex("#d8323e")).r(12, 29, 12, 1, dk(hex("#d8323e"))).r(20, 30, 3, 6, hex("#d8323e")).r(20, 33, 3, 1, hex("#fff6ea"));
  if (L.extra & 8) f.r(13, 32, 10, 4, hex("#fbf0dc")).r(12, 29, 2, 4, hex("#fbf0dc")).r(22, 29, 2, 4, dk(hex("#fbf0dc")));
  if (L.extra & 32) f.r(18 - w / 2, 31, w, 5, hex("#ff8a1f")).r(18 - w / 2, 33, w, 1, hex("#fff06a"));
  // long hair hangs behind the face
  if (L.style === 2) f.r(8, 10, 20, 20, h).r(25, 10, 3, 20, hd).r(9, 30, 4, 1, hd).r(23, 30, 4, 1, hd);
  if (L.style === 8) f.r(26, 9, 4, 5, h).r(27, 14, 3, 11, hd);
  if (L.style === 3 && lady) f.e(28, 5.5, 4.2, 4.4, h).e(29.5, 7, 2.4, 2.6, hd).r(26, 2, 2, 1, hl).p(28, 1, hl); // a bun, gathered at the back
  if (L.style === 6) f.r(10, 12, 16, 14, dk(TP[(L.top + 5) % TP.length], 1.7)); // the inside of a headscarf
  // the head
  if (lady) f.r(11, 7, 14, 15, s).r(10, 10, 16, 10, s).r(12, 22, 12, 2, s).r(13, 24, 10, 1, s).r(14, 25, 8, 1, s).r(14, 26, 8, 1, sd).r(24, 9, 2, 11, sd).r(23, 20, 2, 2, sd).r(22, 22, 2, 2, sd).r(11, 9, 2, 3, sl);
  else f.r(11, 7, 14, 18, s).r(10, 10, 16, 12, s).r(12, 25, 12, 1, s).r(13, 26, 10, 1, sd).r(24, 9, 2, 13, sd).r(22, 22, 3, 3, sd).r(11, 9, 2, 3, sl);
  f.r(9, 14, 1, 4, s).r(26, 14, 1, 4, sd); // ears
  // eyes, brows, nose, mouth
  const iris = [0x3a2414, 0x2f5a86, 0x3f6b3a, 0x623726, 0x1c515a, 0x735032][(L.skin + L.hair + (profile >>> 18)) % 6];
  const deep = (profile >> 6) & 3;
  if (deep === 1) f.r(10, 18, 1, 5, s).r(25, 18, 1, 5, sd).p(11, 23, s).p(24, 23, sd);
  if (deep === 2) f.r(12, 25, 2, 1, sd).r(22, 25, 2, 1, sd).r(13, 26, 10, 1, sd);
  f.r(11, 11, 1, 6, lt(s, 0.45)).r(23, 13, 2, 7, dk(s, 0.45));
  for (const x of [13, 20]) {
    if (shut) f.r(x, 15, 3, 1, EYE).r(x, 14, 3, 1, sd);
    else if (mood === "glad") f.r(x, 14, 3, 2, hex("#fff8ee")).r(x + 1, 14, 2, 2, iris).p(x + 1, 14, hex("#ffffff")).r(x, 13, 3, 1, EYE).r(x, 16, 3, 1, blend(s, hex("#e2566a"), 0.25));
    else if (mood === "cross") f.r(x, 14, 3, 2, hex("#fff8ee")).r(x + 1, 14, 2, 2, iris).r(x, 13, 3, 1, EYE).p(x === 13 ? 15 : 20, 14, EYE);
    else if (mood === "startled") f.r(x, 13, 3, 4, hex("#fff8ee")).r(x + 1, 14, 1, 2, iris).r(x, 12, 3, 1, EYE);
    else f.r(x, 14, 3, 3, hex("#fff8ee")).r(x + 1, 14, 2, 3, iris).p(x + 1, 14, hex("#ffffff")).r(x, 13, 3, 1, EYE);
  }
  if (!shut && (profile & 32) && mood === "calm") f.r(13, 16, 3, 1, sd).r(20, 16, 3, 1, sd);
  if (lady) {
    // lashes at the outer corners, and a breath of colour on the lid
    const lid = blend(s, hex("#a8527a"), 0.45);
    for (const x of [13, 20]) f.r(x, 12, 3, 1, lid);
    f.p(12, 13, EYE).p(11, 12, EYE).p(23, 13, EYE).p(24, 12, EYE);
  }
  // the brows say most of it
  if (mood === "glad") f.r(12, 11, 1, 1, hd).r(13, 10, 3, 1, hd).r(20, 10, 3, 1, hd).r(23, 11, 1, 1, hd);
  else if (mood === "cross") f.r(12, 10, 2, 1, hd).r(14, 11, 2, 1, hd).p(16, 12, hd).r(22, 10, 2, 1, hd).r(20, 11, 2, 1, hd).p(19, 12, hd);
  else if (mood === "sad") f.r(12, 12, 2, 1, hd).r(14, 11, 2, 1, hd).r(20, 11, 2, 1, hd).r(22, 12, 2, 1, hd);
  else if (mood === "startled") f.r(12, 9, 4, 1, hd).r(20, 9, 4, 1, hd);
  else if (lady) f.r(12, 10, 3, 1, hd).p(15, 11, hd).p(20, 11, hd).r(21, 10, 3, 1, hd);
  else f.r(12, 11, 4, 1, hd).r(20, 11, 4, 1, hd);
  if (lady) f.r(18, 16, 1, 3, sd).r(17, 19, 2, 1, sd);
  else f.r(17, 16, 2, 4, sd).p(16, 19, sd).p(17, 16, s);
  if (profile & 0x800 && mood === "calm") f.r(12, 10, 3, 1, hd).r(21, 10, 3, 1, hd);
  if (profile & 0x100) f.r(17, 15, 1, 3, sl).p(19, 19, sd);
  if (profile & 0x200) f.p(17, 19, dk(s, 1.6)).p(19, 18, sd);
  const lip = lady ? [0xc22f52, 0xb4394e, 0x9f374e, 0xbf5350][(profile >> 12) & 3] : (profile & 0x1000) ? 0x883338 : 0x9c3b3f,
    gums = hex("#5a1f2c");
  const say = (): void => {
    if (mouth === 2) f.r(15, 21, 6, 4, lip).r(16, 22, 4, 2, gums).r(16, 21, 4, 1, hex("#fff8ee"));
    else if (mouth === 1) f.r(15, 22, 6, 2, lip).r(16, 22, 4, 1, gums);
    else if (mood === "glad") f.p(14, 21, lip).r(15, 22, 6, 1, lip).p(21, 21, lip).r(16, 23, 4, 1, blend(s, hex("#d8606a"), 0.5));
    else if (mood === "sad") f.p(15, 23, lip).r(16, 22, 4, 1, lip).p(20, 23, lip);
    else if (mood === "cross") f.r(15, 22, 6, 1, lip).p(14, 23, sd).p(21, 23, sd);
    else if (mood === "startled") f.r(16, 21, 4, 3, lip).r(17, 22, 2, 1, gums);
    else if (lady) f.p(16, 21, lip).p(19, 21, lip).r(15, 22, 6, 1, lip).r(16, 23, 4, 1, hex("#e0688a"));
    else f.r(15, 22, 6, 1, lip).r(16, 23, 4, 1, blend(s, hex("#d8606a"), 0.5));
  };
  say();
  const rouge = blend(s, hex("#e2566a"), lady ? 0.42 : 0.3),
    cheek = lady ? 18 : 19;
  f.r(11, cheek, 2, 2, rouge).r(23, cheek, 2, 2, rouge);
  // Freckles, a beauty spot or fine smile lines. Hair and glasses still go on top.
  switch ((profile >> 14) & 7) {
    case 1:
    case 2:
      f.p(12, 18, sd).p(13, 19, sd).p(14, 18, sd).p(23, 18, sd).p(22, 19, sd);
      break;
    case 3:
      f.p(21, 19, dk(s, 2.2));
      break;
    case 4:
      f.p(13, 20, dk(s, 2.2));
      break;
    case 5:
      f.r(12, 21, 1, 2, sd).r(23, 21, 1, 2, sd);
      break;
  }
  if (mood === "glad") f.p(13, 21, lip).p(22, 21, lip);
  if (mood === "sad") f.r(12, 17, 4, 1, sd).r(20, 17, 4, 1, sd);
  if (lady && ![2, 6].includes(L.style)) f.r(9, 18, 1, 2, gold).r(26, 18, 1, 2, dk(gold)); // earrings, where the ears are to be seen
  if (ek & EK.yorgun) f.r(12, 18, 5, 1, blend(s, hex("#4a2a6a"), 0.4)).r(19, 18, 5, 1, blend(s, hex("#4a2a6a"), 0.4)).r(13, 19, 3, 1, blend(s, hex("#4a2a6a"), 0.22)).r(20, 19, 3, 1, blend(s, hex("#4a2a6a"), 0.22));
  if (ek & EK.kirli) {
    const v = blend(s, h, 0.3);
    f.r(10, 18, 1, 5, v).r(25, 18, 1, 5, v).r(11, 21, 3, 4, v).r(22, 21, 3, 4, v).r(13, 24, 10, 2, v).r(14, 20, 8, 1, blend(s, h, 0.22));
    say();
  }
  if (ek & EK.top) {
    f.r(14, 20, 8, 1, h).r(13, 21, 1, 3, h).r(22, 21, 1, 3, h).r(15, 24, 6, 2, h).r(16, 26, 4, 1, hd);
    say();
  }
  if (L.extra & 2) f.r(10, 18, 2, 6, h).r(24, 18, 2, 6, hd).r(11, 21, 14, 5, h).r(13, 26, 10, 2, hd).r(13, 20, 10, 1, h);
  if (L.extra & 2) say();
  if (L.extra & 1) {
    const cut = (profile >>> 22) % 3;
    f.r(13 + cut, 20, 10 - 2 * cut, 2, h).p(12 + cut, 21, h).p(23 - cut, 21, h).r(17, 20, 2, 1, hd);
    if (cut === 0) f.r(12, 21, 1, 2, hd).r(23, 21, 1, 2, hd);
  }
  const crown = (c: Ink, low: number): void => {
    f.r(13, 3, 10, 1, c).r(11, 4, 14, 1, c).r(10, 5, 16, 4, c).r(9, 7, 2, low, c).r(25, 7, 2, low, dk(c)).r(23, 5, 3, 3, dk(c)).r(12, 5, 5, 1, lt(c, 1.4)).r(11, 6, 2, 1, lt(c, 1.4));
  };
  switch (L.style) {
    case 0:
      crown(h, 6);
      f.r(11, 9, 3, 1, h).r(16, 9, 4, 1, h).r(22, 9, 3, 1, h);
      break;
    case 1:
      crown(h, 8);
      f.r(11, 9, 9, 1, h).r(11, 10, 5, 1, h).r(20, 4, 1, 5, hd);
      break;
    case 2:
    case 8:
      crown(h, 9);
      f.r(11, 9, 5, 1, h).r(20, 9, 5, 1, h).r(11, 10, 2, 2, h).r(23, 10, 2, 2, hd);
      break;
    case 3:
      crown(h, 7);
      if (!lady) f.r(14, 0, 8, 4, h).r(15, 0, 3, 1, hl).r(20, 1, 2, 3, hd);
      f.r(11, 9, 4, 1, h).r(21, 9, 4, 1, h);
      if (lady) f.r(26, 5, 1, 3, TP[(L.top + 4) % TP.length]);
      break;
    case 4:
      f.r(12, 5, 12, 2, s).r(13, 4, 10, 1, s).r(14, 5, 4, 1, lt(s, 2)).r(9, 11, 2, 7, h).r(25, 11, 2, 7, hd);
      break;
    case 5:
      crown(h, 8);
      for (const [x, y] of [[9, 3], [12, 1], [16, 0], [20, 1], [24, 3], [7, 7], [26, 7], [7, 11], [26, 11]]) f.e(x + 1.5, y + 2, 2.4, 2.4, h);
      for (const [x, y] of [[11, 3], [17, 2], [22, 4], [13, 6], [20, 7]]) f.p(x, y, hl).p(x + 2, y + 2, hd);
      f.r(12, 9, 2, 1, h).r(16, 9, 2, 1, h).r(20, 9, 3, 1, h);
      break;
    case 6: {
      const c = TP[(L.top + 5) % TP.length];
      f.r(12, 2, 12, 2, c).r(9, 4, 18, 5, c).r(7, 8, 4, 20, c).r(25, 8, 4, 20, dk(c)).r(9, 25, 18, 6, c).r(20, 27, 7, 4, dk(c)).r(13, 24, 10, 2, sd).r(12, 4, 6, 1, lt(c, 1.4)).l(11, 27, 18, 30, dk(c, 1.6)).r(11, 9, 14, 1, dk(c));
      break;
    }
    case 7:
      crown(h, 8);
      f.r(11, 2, 14, 2, hex("#6e6a78")).r(9, 4, 18, 4, hex("#6e6a78")).r(12, 3, 6, 1, hex("#918da0")).r(8, 8, 20, 2, hex("#3c3848"));
      break;
    case 9: {
      const c = beanie(L);
      f.r(9, 9, 2, 6, h).r(25, 9, 2, 6, hd).r(13, 1, 10, 1, c).r(11, 2, 14, 2, c).r(10, 4, 16, 3, c).r(9, 7, 18, 3, lt(c, 1.6)).r(23, 3, 3, 7, dk(c));
      for (let x = 10; x < 27; x += 2) f.p(x, 8, dk(c, 0.7));
      break;
    }
  }
  if (L.extra & 128) {
    const c = hex("#22409a");
    f.r(10, 0, 16, 2, c).r(7, 2, 22, 4, c).r(9, 6, 18, 2, dk(c, 2)).r(8, 8, 20, 2, hex("#0f1430")).r(16, 3, 4, 3, hex("#ffd23f")).r(10, 2, 6, 1, lt(c, 1.4));
  }
  if (L.extra & BIT.maske) {
    const k = hex("#2a2536");
    f.r(9, 17, 18, 8, k).r(9, 17, 18, 1, lt(k, 1.8)).r(11, 25, 14, 2, dk(k)).r(13, 27, 10, 1, dk(k, 2)).r(9, 18, 2, 7, lt(k, 0.9)).r(24, 18, 3, 7, dk(k));
    for (const [x, y] of [[13, 20], [17, 22], [21, 20], [15, 24], [20, 24]]) f.p(x, y, dk(k, 1.4)).p(x + 1, y, dk(k, 1.4));
  }
  if (L.extra & BIT.agiz && !(L.extra & BIT.maske)) {
    const k = hex("#a8dcec");
    f.r(11, 18, 14, 7, k).r(11, 18, 14, 1, hex("#e4f8fc")).r(12, 25, 12, 1, dk(k)).r(14, 26, 8, 1, dk(k, 1.4)).r(12, 20, 12, 1, dk(k, 0.5)).r(12, 22, 12, 1, dk(k, 0.5)).l(8, 15, 11, 18, hex("#e4f8fc")).l(27, 15, 24, 18, hex("#e4f8fc"));
  }
  if (L.extra & BIT.gozluk) f.r(10, 13, 16, 1, hex("#15101f")).r(11, 13, 6, 5, hex("#15101f")).r(19, 13, 6, 5, hex("#15101f")).r(12, 14, 2, 1, hex("#8f7fd8")).r(20, 14, 2, 1, hex("#8f7fd8")).p(12, 15, hex("#5f4fa8")).p(20, 15, hex("#5f4fa8"));
  if (L.extra & 4) {
    const k = hex("#2b2036");
    for (const x of [12, 19]) f.r(x, 13, 5, 1, k).r(x, 17, 5, 1, k).r(x, 13, 1, 5, k).r(x + 4, 13, 1, 5, k).p(x + 3, 14, hex("#e8fbff"));
    f.r(17, 14, 2, 1, k);
  }
  f.line(OUT);
  return g.put(f, 0, 0);
}
type CachedFace = { key: string; canvas: HTMLCanvasElement };
const faces = new Map<string, CachedFace>();
/** A mirror, a conversation and a car window can all reuse the same expression. */
function cachedFace(L: Face, mood: Mood, mouth: number, shut: boolean): CachedFace {
  const key = `${L.profile ?? 0}|${L.skin},${L.hair},${L.style},${L.top},${L.bottom},${L.build},${L.extra},${L.ek ?? 0}|${mood}${mouth}${shut}`;
  let p = faces.get(key);
  if (!p) {
    p = { key, canvas: portrait(L, mood, mouth, shut).canvas() };
    if (faces.size >= 256) faces.clear();
    faces.set(key, p);
  }
  return p;
}
export function faceCanvas(L: Face, mood: Mood = "calm", mouth = 0, shut = false): HTMLCanvasElement {
  return cachedFace(L, mood, mouth, shut).canvas;
}
export function drawFace(cv: HTMLCanvasElement, L: Face, mood: Mood = "calm", mouth = 0, shut = false): void {
  const { key, canvas } = cachedFace(L, mood, mouth, shut);
  if (cv.dataset.face === key) return;
  cv.dataset.face = key;
  if (cv.width !== FACE) cv.width = cv.height = FACE;
  const c = cv.getContext("2d")!;
  c.clearRect(0, 0, FACE, FACE);
  c.drawImage(canvas, 0, 0);
}
/** The whole figure in one colour: the instant a blow lands, the one who takes it flares white. */
export function flare(L: Look, o: Figure, flip: boolean): HTMLCanvasElement {
  const key = `w|${L.skin},${L.hair},${L.style},${L.top},${L.bottom},${L.build},${L.extra},${L.ek ?? 0}|${o.dir}${o.pose}${o.step}${o.elder ? "e" : ""}${o.winter ? "w" : ""}${flip ? "f" : ""}`;
  let cv = kept.get(key);
  if (!cv) {
    const f = figure(L, o),
      g = new Pix(FW, FH);
    g.put(flip ? f.flip() : f, 0, 0).over(0, 0, FW, FH, () => hex("#ffffff"));
    cv = g.canvas();
    kept.set(key, cv);
  }
  return cv;
}
export const inkOf = css;
