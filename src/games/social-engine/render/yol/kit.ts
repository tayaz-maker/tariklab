// What passes by a window. The pieces the pictures of a journey are put together from (ui/street/yolculuk.ts shows them): a sky for the hour, the far
// line of the city one is in, streets that slide past at their own pace, a road, and a vehicle whose windows can be looked into. Everything is whole
// pixels, like the street itself. The night falls on whatever stands outside; what is lit from within is drawn after it.
import type { Look } from "../../core/types.ts";
import { hash } from "../../core/rng.ts";
import { type Dir, FH, FW, type Pose, person, portrait } from "../folk.ts";
import { lineWidth, print, word, wordWidth } from "../font.ts";
import { type Light, daylight } from "../palette.ts";
import { type Ink, OUT, Pix, blend, css, dk, hex, lt, rgb } from "../pix.ts";
import { pic, pool } from "../sprites.ts";

export type Ctx = CanvasRenderingContext2D;
export type Tur = "metro" | "metrobus" | "tramvay" | "otobus" | "dolmus" | "taksi" | "araba" | "motor" | "misafir" | "vapur" | "otogar" | "yaya" | "tasima" | "ucak";
/** One moment of a journey, and all a picture of it needs to know. */
export type Sahne = {
  tur: Tur;
  still?: boolean;
  /** How far along it is, 0 to 1; seconds since it began, for whatever moves by itself; how fast it goes just now, 0 to 1; the way behind, in pixels, and all of the way. */
  t: number; s: number; hiz: number; yol: number; son: number;
  W: number; H: number;
  tod: number; yagmur: boolean; bulut: boolean; kar: boolean; kis: boolean;
  il: string; tohum: number;
  ben: Look; o?: Look; halk: Look[];
  nereden: string; nereye: string;
  /** The line: its name, its colour, the stops on the way. */
  hat?: { ad: string; renk: string; duraklar: string[] };
  /** The colour of the vehicle, what the meter says, what is said on the way. */
  renk?: string; sayac?: string; soz?: string[];
  /** Which of the two in a friend's car has the word just now. */
  agiz?: "ben" | "o";
  /** The old tram of one car, rather than the long new one. */
  eski?: boolean;
  /** A suburban train: above the ground, and longer than a tram. */
  banliyo?: boolean;
  /** The metrobus: what is written on the front of it, how full it is, where on the way the bridge is (0 to 1), and where in it one stands or sits. */
  yon?: string; dolu?: number; kopru?: number; yer?: string;
  /** By air: which part of it one is at, how far through that (0 to 1), and what there is to see of what one has done (render/yol/ucak.ts). */
  uc?: import("./ucak.ts").UcSahne;
  /** How much of the top is under a telephone's notch. */
  pay?: number;
};
export const rnd = (q: Sahne, a: number, b = 0): number => hash(q.tohum, a, b);
export const kelepce = (v: number, lo = 0, hi = 1): number => Math.max(lo, Math.min(hi, v));
/** Slow, quick, slow. */
export const yumusak = (v: number): number => { const k = kelepce(v); return k * k * (3 - 2 * k); };
/** From 0 to 1 while t goes from a to b. */
export const ara = (t: number, a: number, b: number): number => kelepce((t - a) / (b - a));
export const mod = (a: number, n: number): number => ((a % n) + n) % n;

/** How fast one goes at each point of a journey: it stands at first, and stands again before the end. */
export const hizi = (t: number): number => yumusak(ara(t, 0.2, 0.34)) * (1 - yumusak(ara(t, 0.72, 0.88)));

/** The share of the way that is behind one at each point of the time. */
const PAY: number[] = [];
export function gidilen(t: number): number {
  if (!PAY.length) { let a = 0; for (let i = 0; i <= 400; i++) PAY.push((a += hizi(i / 400))); for (let i = 0; i <= 400; i++) PAY[i] /= a; }
  const v = kelepce(t) * 400, i = Math.min(399, Math.floor(v));
  return PAY[i] + (PAY[i + 1] - PAY[i]) * (v - i);
}

export const isik = (q: Sahne): Light => daylight(q.tod, { kind: q.bulut ? "cloudy" : "clear" } as never, q.yagmur);

// ---- the sky ----------------------------------------------------------------------------------------------------------------
type Uc = [number, string, string, string];
const GOK: Uc[] = [
  [0, "#120a2c", "#24134c", "#43246c"], [310, "#17103a", "#342060", "#6a3a7c"], [365, "#3a3478", "#b85c94", "#ffb27a"], [430, "#4a8ad0", "#a8c8ec", "#ffe2b4"], [540, "#3f9ae4", "#86ccf4", "#dcf2ff"],
  [1000, "#3f94de", "#8ac8f0", "#ffeccc"], [1095, "#4a6ac0", "#d88aa8", "#ffc67a"], [1150, "#3c2a80", "#d8507c", "#ff9a58"], [1205, "#24164e", "#7c2f80", "#d4527e"], [1265, "#170c34", "#341a5e", "#6a2e78"], [1440, "#120a2c", "#24134c", "#43246c"],
];
export function gokRengi(q: Sahne): [Ink, Ink, Ink] {
  let i = 0;
  while (i < GOK.length - 2 && q.tod >= GOK[i + 1][0]) i++;
  const a = GOK[i], b = GOK[i + 1], k = kelepce((q.tod - a[0]) / (b[0] - a[0])), l = isik(q),
    gri = q.yagmur ? 0.55 : q.bulut ? 0.3 : 0,
    bir = (n: 1 | 2 | 3): Ink => blend(blend(hex(a[n]), hex(b[n]), k), l.dark > 0.5 ? 0x2a2444 : 0x9aa6bc, gri);
  return [bir(1), bir(2), bir(3)];
}
const bant = (q: Sahne): number => Math.floor(q.tod / 8);
const kip = (q: Sahne): string => `${bant(q)}${q.yagmur ? "y" : q.bulut ? "b" : ""}`;
/** The sky down to the horizon, in bands with a ragged edge; sun, moon and stars where they belong. */
export function gokyuzu(c: Ctx, q: Sahne, ufuk: number): void {
  const [u, o, a] = gokRengi(q), l = isik(q), h = Math.max(20, Math.round(ufuk));
  const cv = pic(`yol:gok:${kip(q)}:${h}`, () => {
    const g = new Pix(64, h), N = 11,
      at = (k: number): Ink => (k < 0.55 ? blend(u, o, k / 0.55) : blend(o, a, (k - 0.55) / 0.45));
    for (let y = 0; y < h; y++) for (let x = 0; x < 64; x++) {
      const v = (y / h) * N, n = Math.floor(v), f = v - n, d = ((x & 1) * 2 + (y & 1)) / 4 + (((x >> 1) & 1) * 2 + ((y >> 1) & 1)) / 16;
      g.p(x, y, at(Math.min(1, (n + (f > 0.55 + d * 0.45 ? 1 : 0)) / N)));
    }
    return g;
  });
  for (let x = 0; x < q.W; x += 64) c.drawImage(cv, x, 0);
  if (l.dark > 0.45 && !q.yagmur) {
    for (let i = 0; i < 46; i++) {
      const x = Math.floor(rnd(q, i, 1) * q.W), y = Math.floor(rnd(q, i, 2) * h * 0.8), p = Math.sin(q.s * 1.7 + i) > 0.75;
      c.fillStyle = i % 5 ? "#c8b8f0" : "#fff6e0";
      if (!(i % 3) || !p) c.fillRect(x, y, 1, 1);
      if (!(i % 11)) { c.fillRect(x - 1, y, 3, 1); c.fillRect(x, y - 1, 1, 3); }
    }
    if (!q.bulut) c.drawImage(pic("yol:ay", () => new Pix(20, 20).e(10, 10, 8, 8, hex("#fff2d0")).e(13, 8, 6.6, 6.6, -1).e(6, 12, 1.4, 1.4, hex("#e8d4a8"))), Math.round(q.W * 0.74), Math.round(h * 0.16));
  } else if (!q.yagmur && !q.bulut) {
    // the sun: high at noon, on the roofs in the evening
    const gun = ara(q.tod, 360, 1170), y = Math.round(h * (0.86 - Math.sin(gun * Math.PI) * 0.66)), x = Math.round(q.W * (0.16 + gun * 0.62)), alcak = l.r - l.b > 24;
    isilti(c, x, y, alcak ? 48 : 34, alcak ? "#ff9040" : "#ffe9a0", 0.9);
    c.drawImage(pic(`yol:gunes${alcak ? 1 : 0}`, () => new Pix(24, 24).e(12, 12, 10, 10, hex(alcak ? "#ff9a58" : "#ffe9a0")).e(11, 11, 8, 8, hex(alcak ? "#ffd08a" : "#fffbe6"))), x - 12, y - 12);
  }
  for (let i = 0; i < 4; i++) {
    const n = Math.floor(rnd(q, i, 5) * 3), en = 60 + n * 12, x = mod(rnd(q, i, 6) * (q.W + en) - q.yol * (0.015 + i * 0.006) - q.s * (1 + i * 0.4), q.W + en) - en, y = Math.round(h * (0.12 + 0.13 * i));
    c.drawImage(pic(`yol:bulut:${n}:${kip(q)}`, () => bulutu(n, blend(a, 0xffffff, l.dark > 0.5 ? 0.06 : q.yagmur ? 0.1 : 0.6), blend(o, a, 0.55))), Math.round(x), y);
  }
}
function bulutu(n: number, ust: Ink, alt: Ink): Pix {
  const g = new Pix(60 + n * 12, 20);
  for (const [x, y, r] of [[14, 13, 7], [26, 9, 8], [40, 11, 7], [50 + n * 5, 14, 5]]) g.e(x, y + 1.6, r + 3, r * 0.62, alt).e(x, y, r + 2, r * 0.56, ust);
  return g.r(6, 17, 50 + n * 9, 3, alt).over(0, 18, g.w, 2, () => -1);
}

// ---- the city, far off --------------------------------------------------------------------------------------------------
const SERIT = 480;
const kubbe = (g: Pix, x: number, y: number, r: number, ink: Ink): void => {
  g.e(x, y, r, r * 0.86, ink).r(x - r, y, r * 2, 60, ink).r(x - r * 1.5, y + r * 0.9, r * 3, 60, ink).e(x - r * 1.1, y + r * 0.8, r * 0.5, r * 0.45, ink).e(x + r * 1.1, y + r * 0.8, r * 0.5, r * 0.45, ink).r(x, y - r - 4, 1, 6, ink);
};
const minare = (g: Pix, x: number, y: number, ink: Ink): void => void g.r(x, y, 3, 90, ink).r(x - 1, y + 12, 5, 2, ink).r(x + 1, y - 9, 1, 9, ink).r(x, y - 5, 3, 5, ink);
/** Warsaw from the river. Keep the opening between the two districts low enough to see the stays. */
function varsova(g: Pix, ink: Ink, seed: number, near: boolean, night: boolean): void {
  ink = blend(ink, night ? 0x321943 : 0x304c83, near ? 0.42 : 0.24);
  const H = g.h, shade = dk(ink, 0.65), glass = lt(ink, 0.52), lamp = night ? 0xffcd8e : glass;
  for (let i = 0; i < 48; i++) {
    const x = 10 * i, w = 9 + Math.floor(hash(seed, i, 11) * 6),
      h = x > 165 && x < 315 ? 15 : 23 + Math.floor(hash(seed, i, 12) * 13);
    g.r(x, H - h, w, h, ink).r(x + 2, H - h - 2, 2, 2, ink);
    if (i % 3 === 0) g.l(x, H - h, x + 4, H - h - 4, ink).l(x + 4, H - h - 4, x + 9, H - h, ink);
  }
  if (near) return;

  // Palace of Culture and Science. Stepped wings, corner pinnacles, an open gallery, a clock and a needle.
  const cx = 114;
  for (const [w, h] of [[70, 37], [48, 50], [28, 71], [19, 78], [13, 88]]) {
    const x = cx - (w >> 1), y = H - h;
    g.r(x, y, w, h, ink).r(x + w - 4, y, 4, h, shade).r(x - 1, y, w + 2, 2, glass);
    for (let i = x + 2; i < x + w - 3; i += 4) g.r(i, y + 4, 1, Math.min(15, h - 5), shade);
    for (const i of [x, x + w - 1]) g.r(i, y - 4, 1, 5, ink);
  }
  for (let i = -9; i <= 9; i += 3) g.r(cx + i, H - 68, 1, 5, lamp);
  for (let j = 0; j < 6; j++) g.r(cx - j, H - 94 + j, 2 * j + 1, 1, shade);
  g.r(cx, H - 108, 1, 19, shade).r(cx - 1, H - 98, 3, 6, shade).r(cx - 2, H - 100, 5, 1, ink)
    .e(cx, H - 83, 4, 4, shade).e(cx, H - 83, 3, 3, night ? 0xffdf9c : lt(ink, 1.4))
    .l(cx, H - 85, cx, H - 83, shade).l(cx, H - 83, cx + 2, H - 82, shade);
  if (night) {
    g.p(cx, H - 108, 0xff735b);
    for (const x of [-21, -15, -10, 10, 15, 21]) {
      const y = Math.abs(x) > 10 ? H - 47 : H - 59;
      g.r(cx + x, y, 1, 10, 0xb9628c).p(cx + x, y + 2, lamp);
    }
  }

  // Wola's glass towers. The curved one narrows midway and has a sloping crown.
  for (const [x, w, h] of [[11, 21, 69], [40, 30, 88], [72, 13, 54], [147, 18, 62], [430, 19, 58], [454, 15, 70]]) {
    const top = H - h, curve = x === 40;
    for (let y = 0; y < h; y++) {
      const cut = curve ? Math.round(Math.sin(y * Math.PI / h) * 3) : 0;
      g.r(x + cut, top + y, w - 2 * cut, 1, y % 4 ? ink : glass).r(x + w - cut - 6, top + y, 6, 1, shade);
      if (night && !(y % 4)) g.r(x + cut + 3 + (y % 3) * 2, top + y, y % 8 ? 3 : 1, 1, lamp);
    }
    if (curve) {
      for (let j = 0; j < w; j++) g.r(x + j, top - 6 + Math.floor(j / 5), 1, 6, ink);
      g.r(x + 8, top - 11, 1, 9, shade).r(x + 11, top - 11, 1, 10, ink);
    }
  }

  // Most Świętokrzyski has one pylon. Two feet meet over the roadway.
  const p = 245, deck = H - 43, cable = night ? 0x805788 : shade;
  for (let i = 0; i < 7; i++) {
    g.l(p, H - 86 + i * 3, p - 78 + i * 10, deck, cable).l(p, H - 86 + i * 3, p + 63 - i * 8, deck, cable);
  }
  for (let i = -1; i <= 1; i++) g.l(p + i, H - 65, p - 8 + i, deck, shade).l(p + i, H - 65, p + 8 + i, deck, shade);
  g.r(p - 2, H - 88, 5, 24, shade).r(p - 1, H - 88, 1, 24, glass).r(158, deck, 167, 3, shade);
  for (const x of [181, 237, 253, 300]) g.r(x, deck + 3, 4, 40, ink);
  if (night) for (let x = 161; x < 321; x += 8) g.p(x, deck - 1, lamp);

  // Praga's pair of pointed brick spires.
  for (const x of [351, 377]) {
    g.r(x - 5, H - 61, 11, 61, ink).r(x - 6, H - 60, 13, 2, shade).r(x - 5, H - 63, 1, 5, ink).r(x + 5, H - 63, 1, 5, ink);
    for (let i = 0; i < 25; i++) { const r = Math.floor(i / 5); g.r(x - r, H - 86 + i, r * 2 + 1, 1, shade); }
    for (const i of [-2, 1]) g.r(x + i, H - 55, 2, 7, lamp);
    g.r(x, H - 88, 1, 5, ink).r(x - 1, H - 87, 3, 1, ink);
  }
  for (let i = -9; i <= 9; i++) g.r(364 + i, H - 56 + Math.abs(i), 1, 46, ink);
  g.e(364, H - 46, 3, 3, shade).e(364, H - 46, 2, 2, glass);
}

/** Hills and roofs, and the landmarks of each city. */
function uzak(il: string, yer: string): (g: Pix, ink: Ink, tohum: number) => void {
  return (g, ink, tohum) => {
    if (il === "varsova") return varsova(g, ink, tohum, yer === "dam", yer === "gece");
    const H = g.h;
    for (let x = 0; x < SERIT; x++) {
      const y = H - 20 - Math.round(9 * Math.sin((x / SERIT) * Math.PI * 4 + 1) + 6 * Math.sin((x / SERIT) * Math.PI * 10) + (il === "izmir" ? 10 * Math.sin((x / SERIT) * Math.PI * 2) : 0));
      g.r(x, y, 1, H - y, ink);
    }
    for (let i = 0; i < 46; i++) {
      const w = 6 + Math.floor(hash(tohum, i, 11) * 10), h = 26 + Math.floor(hash(tohum, i, 12) * (il === "ankara" ? 26 : 20)), x = Math.floor((i / 46) * SERIT);
      g.r(x, H - h, w, h, ink);
      if (!(i % 7)) g.r(x + 2, H - h - 5, 1, 5, ink);
    }
    if (yer) return;
    if (il === "istanbul") {
      kubbe(g, 90, H - 62, 15, ink);
      for (const x of [58, 68, 112, 122]) minare(g, x, H - 84, ink);
      // a round tower with a pointed hat, a bridge between two piers
      g.r(232, H - 66, 14, 66, ink).r(229, H - 60, 20, 4, ink);
      for (let k = 0; k < 15; k++) g.r(239 - Math.floor(k / 2.4), H - 82 + k, 1 + 2 * Math.floor(k / 2.4), 1, ink);
      for (const x of [330, 412]) g.r(x, H - 80, 4, 80, ink);
      for (let x = 296; x < 448; x++) { const k = (x - 332) / 82, y = x < 332 ? H - 78 + (332 - x) * 1.3 : x > 414 ? H - 78 + (x - 414) * 1.3 : H - 44 - 34 * (2 * k - 1) ** 2; g.r(x, Math.round(y), 1, 1, ink); if (!(x % 5)) g.r(x, Math.round(y), 1, Math.round(H - 38 - y), ink); }
      g.r(290, H - 38, 164, 3, ink);
    } else if (il === "ankara") {
      // a ball on a stalk, a colonnade on its hill, a mosque with four pencils
      g.r(96, H - 78, 8, 78, ink).e(100, H - 84, 13, 10, ink).r(86, H - 80, 28, 4, ink).r(99, H - 102, 2, 10, ink);
      g.r(89, H - 89, 22, 3, dk(ink)).r(85, H - 79, 30, 1, lt(ink)).r(99, H - 102, 2, 2, 0xff9e79);
      for (let x = 91; x < 110; x += 4) g.r(x, H - 88, 2, 2, 0xffddac);
      g.e(238, H - 20, 60, 22, ink).r(208, H - 62, 60, 4, ink).r(204, H - 45, 68, 6, ink);
      for (let k = 0; k < 11; k++) g.r(209 + k * 5.5, H - 60, 3, 18, ink);
      kubbe(g, 380, H - 58, 16, ink);
      for (const x of [350, 358, 400, 408]) minare(g, x, H - 86, ink);
    } else {
      // a clock tower by the water, and a hill with a wall on top
      g.r(118, H - 52, 12, 52, ink).r(115, H - 34, 18, 3, ink).r(113, H - 18, 22, 18, ink).e(124, H - 56, 6, 6, ink).r(123, H - 70, 2, 10, ink);
      g.r(116, H - 50, 16, 2, dk(ink)).r(120, H - 47, 2, 11, lt(ink)).r(126, H - 47, 2, 11, lt(ink))
        .e(124, H - 56, 4, 4, 0xffe2a7).l(124, H - 58, 124, H - 56, OUT).l(124, H - 56, 126, H - 55, OUT);
      g.e(330, H - 18, 70, 40, ink);
      for (let k = 0; k < 9; k++) g.r(296 + k * 8, H - 64 + Math.abs(k - 4), 5, 10, ink);
      g.r(294, H - 58, 72, 8, ink);
    }
  };
}
/** The far line of the city, laid along the horizon twice: once pale and slow, once nearer. */
export function silueti(c: Ctx, q: Sahne, ufuk: number, hizli = 1): void {
  const [, o, a] = gokRengi(q), l = isik(q);
  for (const k of [0, 1]) {
    const ink = blend(blend(a, o, 0.3), l.dark > 0.5 ? 0x1c1140 : l.dark > 0.2 ? 0x5a2f70 : 0x6a86b4, k ? 0.62 : 0.34),
      cv = pic(`yol:uzak:${q.il}:${k}:${kip(q)}`, () => {
        const g = new Pix(SERIT, 110);
        uzak(q.il, k ? "dam" : q.il === "varsova" && l.dark > 0.35 ? "gece" : "")(g, ink, 3 + k);
        return g;
      });
    const base = Math.round(ufuk) - (k ? 92 : 104);
    // Keep the spire clear of the top edge on a phone turned on its side.
    const y = q.il === "varsova" && !k ? Math.max(base, 0) : base;
    serit(c, cv, q, q.yol * (k ? 0.13 : 0.06) * hizli + k * 170, y);
    if (k && l.dark > 0.35) for (let i = 0; i < 60; i++) {
      const x = mod(rnd(q, i, 21) * SERIT - q.yol * 0.13 * hizli - 170, SERIT);
      if (x < q.W && Math.sin(i * 7 + q.s * 0.7) > -0.8) { c.fillStyle = i % 4 ? "#ffd890" : "#ff9ac8"; c.fillRect(Math.floor(x), Math.round(ufuk) - 4 - Math.floor(rnd(q, i, 22) * 26), 1, 1); }
    }
  }
}
/** A strip as wide as it is, laid end to end and pushed to the left. */
export function serit(c: Ctx, cv: HTMLCanvasElement, q: Sahne, yol: number, y: number): void {
  for (let x = -Math.round(mod(yol, cv.width)); x < q.W; x += cv.width) c.drawImage(cv, x, y);
}

// ---- the street that goes by --------------------------------------------------------------------------------------------
const CEPHE = ["#e8b48a", "#b8d0e0", "#e89a94", "#c0a8dc", "#a8d4b4", "#f0d088", "#d8c8b0", "#8fb4d8", "#e8a4c0"].map(hex);
const DUKKAN: [string, string, string][] = [["ÇAY", "#7a2a3a", "#ffe04a"], ["BÜFE", "#1f4a7a", "#ffffff"], ["KOPYA", "#2a2a4a", "#6ff0e8"], ["LOKANTA", "#8a2a2a", "#ffe9b0"], ["BERBER", "#2a3a6a", "#ff9ac8"], ["TERZİ", "#4a2a6a", "#ffd0f0"], ["NALBUR", "#5a3a1a", "#ffc93f"], ["ECZANE", "#ffffff", "#e0203a"], ["KASAP", "#a02030", "#ffffff"], ["PASTANE", "#c84a7a", "#fff2e0"], ["TÜTÜN", "#1a4a3a", "#ffe04a"], ["OYUNCAK", "#2f6fd0", "#ffe04a"], ["SAAT", "#1a1a2a", "#ffd23f"], ["HAN", "#6a4a2a", "#ffe9b0"]];
/** One house of the street, 40 to 76 wide: by day, and only what is lit in it. */
function ev(i: number, tohum: number): { gun: Pix; gece: Pix } {
  const w = 44 + Math.floor(hash(tohum, i, 31) * 5) * 8, kat = 3 + Math.floor(hash(tohum, i, 32) * 3), h = 30 + kat * 20, duvar = CEPHE[Math.floor(hash(tohum, i, 33) * CEPHE.length)], tavan = hash(tohum, i, 34) < 0.45,
    gun = new Pix(w, h + 14), gece = new Pix(w, h + 14), y0 = 14, ad = DUKKAN[Math.floor(hash(tohum, i, 35) * DUKKAN.length)];
  gun.r(0, y0, w, h, duvar).r(0, y0, w, 3, lt(duvar, 2)).r(w - 4, y0 + 3, 4, h - 3, dk(duvar)).r(0, y0, 1, h, OUT).r(w - 1, y0, 1, h, OUT);
  if (tavan) { for (let k = 0; k < 9; k++) gun.r(k, y0 - 1 - k, w - 2 * k, 1, k === 8 ? OUT : k % 3 ? 0xb8543a : 0x94402e); } else gun.r(0, y0 - 1, w, 1, OUT).r(8, y0 - 7, 9, 6, 0xdfe6f0).r(9, y0 - 5, 6, 1, 0x8fa0b8).r(w - 14, y0 - 10, 1, 9, 0x5a5a78).r(w - 17, y0 - 9, 7, 1, 0x5a5a78);
  const n = Math.floor((w - 8) / 14), pay = Math.floor((w - n * 14 + 4) / 2);
  for (let r = 0; r < kat; r++) for (let k = 0; k < n; k++) {
    const x = pay + k * 14, y = y0 + 8 + r * 20, acik = hash(tohum + i, r, k) < 0.55, sari = hash(tohum + i, k, r + 40) < 0.7 ? 0xffe2a0 : 0xa8d8ff;
    gun.r(x - 1, y - 1, 12, 14, lt(duvar, 2.4)).r(x, y, 10, 12, 0x2f5f94).r(x + 1, y + 1, 3, 7, 0x9fe4f8).r(x + 5, y, 1, 12, 0xf4ecdf);
    if (acik) { gece.r(x, y, 10, 12, sari).r(x + 5, y, 1, 12, 0xa87a50); if (hash(tohum + i, r, k + 60) < 0.3) gece.r(x + 6, y + 5, 3, 7, 0x8a5a4a).e(x + 7.5, y + 4, 1.6, 1.6, 0x8a5a4a); }
    if (hash(tohum + i, k, r + 80) < 0.22) gun.r(x - 1, y + 11, 12, 3, 0xc2703a).r(x, y + 9, 3, 2, 0xff5a7a).r(x + 5, y + 9, 3, 2, 0xffd23f);
  }
  const yz = y0 + h - 26, cam = [hex("#2a3f68"), hex("#ffe0a0")];
  gun.r(1, yz, w - 2, 26, dk(duvar, 1.4)).r(4, yz + 12, w - 8, 13, cam[0]).r(5, yz + 13, 5, 8, 0x7fc8e8);
  gece.r(4, yz + 12, w - 8, 13, cam[1]);
  for (let k = 0; k < (w - 10) / 7; k++) { const e = [0xe0474f, 0x3fa06a, 0xf0b030, 0x7a5ac0][(k + i) % 4]; gun.r(6 + k * 7, yz + 20, 5, 5, e); gece.r(6 + k * 7, yz + 20, 5, 5, dk(e, 0.4)); }
  for (let k = 0; k < w - 4; k++) gun.r(2 + k, yz + 9, 1, 4 + (Math.floor(k / 4) % 2), Math.floor(k / 4) % 2 ? hex(ad[1]) : 0xfff2dc);
  const en = Math.min(w - 4, wordWidth(ad[0]) + 6), x = Math.floor((w - en) / 2);
  for (const g of [gun, gece]) g.r(x, yz - 3, en, 12, hex(ad[1])).put(word(ad[0], hex(ad[2])), x + 3, yz - 2);
  return { gun, gece };
}
/** Whole streets of them: the strip by day and the strip by night. */
function sokak(tohum: number, ne: "gun" | "gece"): Pix {
  const list = Array.from({ length: 12 }, (_, i) => ev(i, tohum)), H = 150, g = new Pix(list.reduce((a, e) => a + e.gun.w + 6, 0), H);
  let x = 0;
  for (const e of list) { g.put(e[ne], x, H - e.gun.h); x += e.gun.w + 6; }
  return g;
}
/** The strip of houses of this journey, by day or as it is lit. */
export const sokakSeridi = (q: Sahne, ne: "gun" | "gece"): HTMLCanvasElement => {
  const t = 1 + (q.tohum % 3);
  if (q.il !== "varsova") return pic(`yol:sokak:${t}:${ne}`, () => sokak(t, ne));
  // Leave views across the river between the low frontages. Keep the day and light masks aligned.
  return pic(`yol:waw:${t}:${ne}:${+q.kar}`, () => {
    const g = new Pix(760, 150);
    for (let i = 0; i < 10; i++) {
      const x = i * 76, w = 55 + Math.floor(hash(t, i, 31) * 17), h = 43 + Math.floor(hash(t, i, 32) * 3) * 12,
        y = g.h - h, wall = [0xe4d0a1, 0xb27559, 0xdba680, 0x95aa9d, 0xd8b6a9][(t + i) % 5],
        sign = ["KAWA", "KINO", "APTEKA", "KWIATY", "CHLEB", "LODY", "SOK", "KIOSK", "ZEGAR", "PRASA"][i];
      if (i === 2 || i === 7) continue;
      if (ne === "gun") {
        g.r(x, y, w, h, wall).r(x + w - 3, y, 3, h, dk(wall)).r(x, y, w, 2, lt(wall));
        for (let j = 0; j < 7; j++) g.r(x + j, y - j - 1, w - 2 * j, 1, q.kar && j > 1 ? 0xe7f5ff : j % 2 ? 0x693745 : 0x9e4936);
        g.r(x + 12, y - 11, 5, 9, 0x815051).r(x + 11, y - 11, 7, 2, q.kar ? 0xffffff : 0x643d41);
      }
      for (let yy = y + 6; yy < 120; yy += 12) for (let k = 5; k < w - 10; k += 12) {
        if (ne === "gece" && hash(i, k, yy) < 0.5) continue;
        const a = x + k;
        g.r(a, yy, 7, 9, ne === "gece" ? 0xffd987 : 0x42617c).r(a + 3, yy, 1, 9, 0x695054).r(a, yy + 3, 7, 1, 0x695054);
        if (ne === "gun") g.r(a - 1, yy + 9, 9, 1, q.kar ? 0xe6f4ff : dk(wall));
      }
      g.r(x + 4, 137, w - 8, 13, ne === "gece" ? 0xffdd9c : 0x3d526d).r(x + 14, 137, 2, 13, OUT);
      const label = word(sign, 0xffe8bc);
      g.r(x + 3, 124, w - 6, 13, i % 2 ? 0x782639 : 0x235453).put(label, x + Math.floor((w - label.w) / 2), 126);
    }
    return g;
  });
};
/** Bare lime trees, with little shelves of snow at the forks. */
function kisAgaci(i: number, kar: boolean): Pix {
  const g = new Pix(38, 60), dark = 0x483746, bark = 0x84635b;
  g.r(17, 25, 4, 35, dark).r(17, 25, 1, 34, bark).l(18, 27, 15 + i * 6, 4, dark);
  for (let j = 0; j < 7; j++) {
    const y = 44 - j * 4, dx = (j % 2 ? 1 : -1) * (15 - j - i), x = 19 + dx;
    g.l(19, y, x, y - 11, dark).l(19, y - 1, x, y - 12, bark).l(x, y - 12, x + i * 2 - 1, y - 18, dark);
    g.l(19 + dx * 0.6, y - 7, 19 + dx * 0.45, y - 17, dark);
    if (kar) g.l(19 + dx * 0.2, y - 4, 19 + dx * 0.7, y - 10, 0xe3f4ff);
  }
  if (kar) g.e(19, 58, 9, 2, 0xbfdbec).e(17, 57, 6, 1, 0xffffff);
  return g.line();
}

export const agacResmi = (q: Sahne, i: number): HTMLCanvasElement => {
  if (q.il === "varsova" && q.kis) return pic(`yol:waw:agac:${i & 1}:${+q.kar}`, () => kisAgaci(i & 1, q.kar));
  const palmiye = q.il === "izmir", cicek = i % 4 === 1 && !q.kis; return pic(`yol:agac:${palmiye ? "p" : cicek ? "c" : q.kis ? "k" : i % 2}`, () => agac(palmiye, cicek, q.kis, i % 2));
};
export const direkResmi = (): HTMLCanvasElement => pic("yol:direk", () => direk());
export const LAMBA = 132;
/** The street behind whoever passes: houses, trees, lamps, the pavement on the far side. `yer`: the kerb's height. */
export function sokakGec(c: Ctx, q: Sahne, yer: number, k = 0.62): void {
  serit(c, saatinde(sokakSeridi(q, "gun"), q), q, q.yol * k, yer - 150 - 7);
  c.fillStyle = q.il === "varsova" && q.kar ? "#e0eef8" : "#e8c090";
  c.fillRect(0, yer - 7, q.W, 5);
  c.fillStyle = q.il === "varsova" && q.kar ? "#b3c7de" : "#c89a70";
  for (let x = -Math.round(mod(q.yol * k, 14)); x < q.W; x += 14) c.fillRect(x, yer - 7, 1, 5);
  c.fillStyle = "#7a5a5a";
  c.fillRect(0, yer - 2, q.W, 2);
  for (const [i, x] of sira(q, 98, k + 0.1)) c.drawImage(saatinde(agacResmi(q, i), q), x - 18, yer - 60);
  for (const [, x] of sira(q, LAMBA, k + 0.1, 50)) c.drawImage(saatinde(direkResmi(), q), x - 5, yer - 66);
}
/** The same street once it is dark: windows, signs, lamps. After the night has been laid on. */
export function sokakIsik(c: Ctx, q: Sahne, yer: number, k = 0.62): void {
  const l = isik(q);
  if (l.dark < 0.12) return;
  c.globalAlpha = kelepce(l.dark * 1.6);
  serit(c, sokakSeridi(q, "gece"), q, q.yol * k, yer - 150 - 7);
  for (const [, x] of sira(q, LAMBA, k + 0.1, 50)) { isilti(c, x, yer - 60, 30, "#ffd890", l.dark); isilti(c, x, yer - 4, 26, "#ffb870", l.dark * 0.6); }
  c.globalAlpha = 1;
}
/** Things that stand along the way, one every so often: their number, and where they are now. */
export function sira(q: Sahne, adim: number, k: number, kay = 0): [number, number][] {
  const y = q.yol * k - kay, i0 = Math.floor(y / adim) - 1, l: [number, number][] = [];
  for (let i = i0; i * adim - y < q.W + adim; i++) l.push([mod(i, 997), Math.round(i * adim - y)]);
  return l;
}
function agac(palmiye: boolean, cicek: boolean, kis: boolean, n: number): Pix {
  const g = new Pix(38, 60);
  if (palmiye) {
    for (let y = 18; y < 60; y++) g.r(18 + Math.round(Math.sin(y / 16) * 1.4), y, 4, 1, y % 5 ? 0x9a6a48 : 0x6a4632);
    for (const [dx, dy] of [[-15, 4], [-13, -5], [-6, -12], [6, -12], [13, -5], [15, 4]]) for (let k = 0; k <= 12; k++) { const x = 20 + (dx * k) / 12, y = 17 + dy * Math.sin((k / 12) * Math.PI * 0.62) + (k * k) / 40; g.r(Math.round(x), Math.round(y), 2, 3, k % 3 ? 0x3fa05a : 0x2a7a48).p(Math.round(x), Math.round(y), 0x8ade6a); }
    return g.line();
  }
  g.r(17, 36, 4, 24, 0x7a4a34).r(17, 36, 1, 24, 0xa06a4a);
  if (kis) { for (const [x, y, u] of [[18, 40, -9], [19, 36, 8], [18, 32, -7], [20, 28, 6], [19, 24, -3]]) g.l(x, y, x + u, y - 12, 0x7a4a34).l(x + 1, y, x + u + 1, y - 12, 0x5a3426); return g.line(); }
  const [a, b, d] = cicek ? [0xff8ac0, 0xe0609c, 0xffc0dc] : n ? [0x4fb04a, 0x2f8040, 0x96dc5a] : [0x3fa05a, 0x267048, 0x7ed06a];
  for (const [x, y, r] of [[12, 26, 10], [26, 26, 10], [19, 16, 13], [19, 30, 11]]) g.e(x, y, r, r * 0.92, b);
  for (const [x, y, r] of [[11, 24, 8], [25, 23, 7.6], [18, 14, 10.6]]) g.e(x, y, r, r * 0.9, a);
  for (const [x, y, r] of [[9, 20, 4], [16, 9, 5], [24, 19, 3.4]]) g.e(x, y, r, r * 0.8, d);
  return g.line();
}
const direk = (): Pix => new Pix(11, 60).r(4, 10, 3, 50, 0x3a3550).r(4, 10, 1, 50, 0x6a6488).r(3, 54, 5, 6, 0x2a2540).r(2, 0, 7, 9, 0xfff0c0).r(2, 0, 7, 2, 0x2a2540).r(3, 3, 2, 5, 0xffffff).line();
/** A round light, in steps. */
export function isilti(c: Ctx, x: number, y: number, r: number, renk: string, guc: number): void {
  if (guc <= 0.02) return;
  const a = c.globalAlpha, o = c.globalCompositeOperation;
  c.globalCompositeOperation = "lighter";
  c.globalAlpha = a * kelepce(guc) * 0.5;
  c.drawImage(pool(r, renk), Math.round(x) - r, Math.round(y) - r);
  c.globalAlpha = a;
  c.globalCompositeOperation = o;
}
/** Night, dusk or rain, laid over everything that has been drawn so far. */
export function geceCok(c: Ctx, q: Sahne, x = 0, y = 0, w = q.W, h = q.H): void {
  const l = isik(q), o = c.globalCompositeOperation;
  c.globalCompositeOperation = "multiply";
  c.fillStyle = l.css;
  c.fillRect(x, y, w, h);
  c.globalCompositeOperation = o;
}
/** The same picture as it looks at this hour, for whatever stands before a lit window: made once for each light. */
const golge = new WeakMap<HTMLCanvasElement, Map<string, HTMLCanvasElement>>();
export function saatinde(cv: HTMLCanvasElement, q: Sahne, kendi = 0): HTMLCanvasElement {
  const l = isik(q);
  if (l.r > 250 && l.g > 250 && l.b > 250) return cv;
  let m = golge.get(cv);
  if (!m) golge.set(cv, (m = new Map()));
  const k = kip(q);
  let out = m.get(k);
  if (!out) {
    if (m.size > 2) m.delete(m.keys().next().value!); // the light moves on; what it was an hour ago is not asked for again
    out = document.createElement("canvas");
    out.width = cv.width;
    out.height = cv.height;
    const c = out.getContext("2d")!;
    c.drawImage(cv, 0, 0);
    c.globalCompositeOperation = "multiply";
    c.fillStyle = kendi ? css(blend(rgb(l.r, l.g, l.b), 0xffffff, kendi)) : l.css; // `kendi`: what it has of light of its own
    c.fillRect(0, 0, cv.width, cv.height);
    c.globalCompositeOperation = "destination-in";
    c.drawImage(cv, 0, 0);
    m.set(k, out);
  }
  return out;
}
/** The road: what is under the wheels, from the far kerb to the near one, and the pavement one waits on. */
export function yol(c: Ctx, q: Sahne, ust: number, alt: number, ray = false): void {
  c.fillStyle = ray ? "#6f6690" : "#4c4768";
  c.fillRect(0, ust, q.W, alt - ust);
  c.fillStyle = ray ? "#5f5680" : "#433e5e";
  for (let i = 0; i < 70; i++) { const x = mod(rnd(q, i, 51) * (q.W + 20) - q.yol, q.W + 20) - 10; c.fillRect(Math.round(x), ust + 2 + Math.floor(rnd(q, i, 52) * (alt - ust - 4)), 3 + (i % 5), 1); }
  if (ray) for (const y of [ust + 5, alt - 6]) { c.fillStyle = "#2a2440"; c.fillRect(0, y, q.W, 3); c.fillStyle = "#c8d0e8"; c.fillRect(0, y, q.W, 1); }
  else { c.fillStyle = "#e8dcc0"; for (let x = -Math.round(mod(q.yol, 46)); x < q.W; x += 46) c.fillRect(x, ust + Math.round((alt - ust) * 0.3), 22, 2); }
  // snow lies on the pavement, not on the road
  c.fillStyle = q.kar ? "#ffffff" : "#f0dcb8";
  c.fillRect(0, alt, q.W, 3);
  c.fillStyle = q.kar ? "#d9e2f2" : "#c08a68";
  c.fillRect(0, alt + 3, q.W, q.H - alt);
  c.fillStyle = q.kar ? "#c3cfe6" : "#a87458";
  for (let r = 0; alt + 3 + r * 9 < q.H; r++) { c.fillRect(0, alt + 3 + r * 9, q.W, 1); for (let x = -Math.round(mod(q.yol + (r % 2) * 11, 22)); x < q.W; x += 22) c.fillRect(x, alt + 3 + r * 9, 1, 9); }
}
/** Rain that leans back the faster one goes, or snow; and drops that burst on the ground. */
export function yagis(c: Ctx, q: Sahne, zemin = q.H): void {
  if (!q.yagmur) return;
  const egik = 3 + q.hiz * 7;
  c.fillStyle = q.kar ? "#ffffff" : "#b8d8ff";
  for (let i = 0; i < (q.kar ? 90 : 120); i++) {
    const hizli = q.kar ? 34 + (i % 5) * 9 : 330 + (i % 5) * 50, y = mod(rnd(q, i, 61) * q.H + q.s * hizli, q.H), x = mod(rnd(q, i, 62) * q.W - q.yol * (0.6 + (i % 3) * 0.3) - (q.kar ? Math.sin(q.s + i) * 6 : (y * egik) / 16), q.W);
    if (q.kar) c.fillRect(Math.round(x), Math.round(y), i % 4 ? 1 : 2, i % 4 ? 1 : 2);
    else { c.globalAlpha = 0.5; for (let k = 0; k < 4; k++) c.fillRect(Math.round(x - (k * egik) / 5), Math.round(y) + k * 2, 1, 2); c.globalAlpha = 1; }
  }
  if (!q.kar) for (let i = 0; i < 16; i++) { const f = mod(q.s * 3 + rnd(q, i, 63), 1); c.fillRect(Math.round(mod(rnd(q, i, 64) * q.W - q.yol, q.W)) - Math.round(f * 2), zemin + Math.round(rnd(q, i, 65) * (q.H - zemin - 2)), 1 + Math.round(f * 4), 1); }
}
/** Dark things that rush past right before one's eyes: a pole, a tree trunk. */
export function onden(c: Ctx, q: Sahne, k = 1.9, adim = 520): void {
  if (q.hiz < 0.25) return;
  c.fillStyle = "#160d26";
  for (const [i, x] of sira(q, adim, k, 260)) { const w = 7 + (i % 3) * 3; c.globalAlpha = 0.62; c.fillRect(x, 0, w, q.H); c.globalAlpha = 0.24; c.fillRect(x - 6, 0, 6, q.H); c.fillRect(x + w, 0, 6, q.H); c.globalAlpha = 1; }
}

// ---- people, words, wheels ---------------------------------------------------------------------------------------------
export function kisi(c: Ctx, L: Look, x: number, ayak: number, o: { q?: Sahne; dir?: Dir; pose?: Pose; step?: number; flip?: boolean; winter?: boolean; blink?: boolean } = {}): void {
  const cv = person(L, { dir: o.dir ?? 2, pose: o.pose ?? "idle", step: o.step ?? 0, winter: o.winter, blink: o.blink }, o.flip);
  c.drawImage(o.q ? saatinde(cv, o.q, 0.28) : cv, Math.round(x - FW / 2), Math.round(ayak) - FH + 4);
}
/** What is behind a pane: a rectangle of the inside, with whoever is in it cut off at its edges. */
export function camdan(c: Ctx, x: number, y: number, w: number, h: number, icerde: () => void): void {
  c.save();
  c.beginPath();
  c.rect(Math.round(x), Math.round(y), w, h);
  c.clip();
  icerde();
  c.restore();
}
/** Light that lies across a pane. */
export function parlama(c: Ctx, x: number, y: number, w: number, h: number, q: Sahne, k = 0.3): void {
  camdan(c, x, y, w, h, () => {
    c.fillStyle = "#e8f6ff";
    c.globalAlpha = isik(q).dark > 0.4 ? 0.07 : 0.17;
    const g = mod(q.yol * k + x, 150) - 30;
    for (let j = 0; j < h; j++) { c.fillRect(Math.round(x + g - j * 0.6), y + j, 9, 1); c.fillRect(Math.round(x + g + 14 - j * 0.6), y + j, 3, 1); }
    c.globalAlpha = 1;
  });
}
/** The line one is on, as it is shown over the door: its stops, and a light that moves along them. */
export function hatSeridi(c: Ctx, q: Sahne): void {
  const h = q.hat;
  if (!h) return;
  // one row where the screen is low, two where there is room
  const dar = q.H < 230, w = Math.min(q.W - 12, dar ? 320 : 250), x = Math.round((q.W - w) / 2), y = (dar ? 4 : 6) + (q.pay ?? 0), n = h.duraklar.length, r = hex(h.renk), hatAd = wordWidth(h.ad) + 8,
    dil = q.il === "varsova" ? "pl" : "tr", ilk = h.duraklar[0].toLocaleUpperCase(dil), son = h.duraklar[n - 1].toLocaleUpperCase(dil), sw = wordWidth(son), iw = wordWidth(ilk), ikisi = dar ? hatAd + iw + sw + 100 < w : iw + sw + 22 < w,
    a0 = x + (dar ? hatAd + 16 + (ikisi ? iw + 8 : 0) : 10), b0 = x + w - (dar ? sw + 18 : 11), dy = dar ? 7 : 23, at = (i: number): number => Math.round(a0 + ((b0 - a0) * i) / Math.max(1, n - 1));
  c.drawImage(pic(`yol:serit:${dil}:${h.ad}:${h.renk}:${w}:${dar ? 1 : 0}:${h.duraklar.join()}`, () => {
    const H = dar ? 18 : 45, g = new Pix(w, H);
    g.r(1, 0, w - 2, H, OUT).r(0, 1, w, H - 2, OUT).r(1, 1, w - 2, H - 2, 0x1c1236).r(1, 1, w - 2, 1, 0x4a3a7a);
    g.r(5, dar ? 3 : 4, hatAd, dar ? 12 : 11, r).put(word(h.ad, 0xffffff), 9, dar ? 4 : 5);
    // both ends are written out; if there is no room for both side by side, the first of them gives way
    if (ikisi) g.put(word(ilk, 0xb8a8e0), dar ? hatAd + 11 : 6, dar ? 4 : 32);
    g.put(word(son, 0xffe04a), w - 7 - sw, dar ? 4 : 32);
    g.r(a0 - x, dy, b0 - a0, 3, r);
    return g;
  }), x, y);
  const v = kelepce(q.yol / Math.max(1, q.son)) * (n - 1);
  for (let i = 0; i < n; i++) {
    const k = i <= v + 0.02;
    c.fillStyle = "#130b1b"; c.fillRect(at(i) - 3, y + dy - 2, 7, 7);
    c.fillStyle = k ? "#ffe04a" : "#f4ecff"; c.fillRect(at(i) - 2, y + dy - 1, 5, 5);
    if (!k) { c.fillStyle = "#1c1236"; c.fillRect(at(i) - 1, y + dy, 3, 3); }
  }
  const px = Math.round(a0 + (b0 - a0) * (v / Math.max(1, n - 1)));
  c.fillStyle = "#ffffff";
  c.fillRect(px - 1, y + dy - 4, 3, 11);
  isilti(c, px, y + dy + 1, 12, "#ffe04a", 0.75);
}
export const yazi = (metin: string, ink: string, zemin: string, kenar = "#130b1b"): HTMLCanvasElement => pic(`yol:yazi:${metin}:${ink}:${zemin}:${kenar}`, () => {
  const w = wordWidth(metin) + 8;
  return new Pix(w, 15).r(0, 0, w, 15, hex(kenar)).r(1, 1, w - 2, 13, hex(zemin)).put(word(metin, hex(ink)), 4, 3);
});
/** Something said, in a balloon over whoever says it. */
export function balon(c: Ctx, x: number, y: number, metin: string, sag = false, W = 1e9): void {
  const cv = pic(`yol:balon:${metin}:${sag ? 1 : 0}`, () => {
    const w = lineWidth(metin) + 12, g = new Pix(w, 22);
    g.r(1, 0, w - 2, 17, OUT).r(0, 1, w, 15, OUT).r(1, 1, w - 2, 15, 0xfffaf0).r(sag ? w - 14 : 9, 16, 6, 2, OUT).r(sag ? w - 13 : 10, 15, 4, 3, 0xfffaf0).r(sag ? w - 12 : 10, 18, 2, 2, OUT);
    print(g, 6, 3, metin, 0x2a1a3a);
    return g;
  });
  c.drawImage(cv, Math.round(kelepce(sag ? x - cv.width + 10 : x - 10, 2, W - cv.width - 2)), Math.round(y) - 21);
}
export function teker(c: Ctx, x: number, y: number, r: number, q: Sahne, jant = "#b8c0d8"): void {
  const n = Math.floor(mod(q.yol / (r * 0.8), 4));
  c.drawImage(pic(`yol:teker:${r}:${n}:${jant}`, () => {
    const g = new Pix(r * 2 + 2, r * 2 + 2), o = r + 1;
    g.e(o, o, r, r, 0x1a1424).e(o, o, r - 2, r - 2, 0x3a3348).e(o, o, r - 3.4, r - 3.4, hex(jant)).e(o, o, 1.6, 1.6, 0x1a1424);
    for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2 + (n / 4) * (Math.PI / 2); g.p(Math.round(o + Math.cos(a) * (r - 5)), Math.round(o + Math.sin(a) * (r - 5)), 0x4a4460); }
    return g;
  }), Math.round(x) - r - 1, Math.round(y) - r - 1);
}
/** Up and down a little, as anything on wheels does. */
export const sallan = (q: Sahne, k = 1): number => (q.hiz > 0.15 ? Math.round((Math.sin(q.s * 11) * 0.5 + Math.sin(q.s * 17.3) * 0.5) * k * q.hiz) : 0);
export { type Ink } from "../pix.ts";
export { FH, FW, OUT, Pix, blend, css, dk, hex, lt, pic, print, lineWidth, word, wordWidth, portrait };
