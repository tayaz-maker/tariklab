// A picture that comes with a quarter, stroke by stroke (world/plan.ts: Resim), on the same grid and with the same dark line as everything else.
import type { Komut, Resim } from "../world/plan.ts";
import { hash } from "../core/rng.ts";
import { CLEAR, OUT, Pix, dk, hex, lt, type Ink } from "./pix.ts";
import { write } from "./font.ts";
import { plaque } from "./yer.ts";

/** A window of a picture: where its glass is. */
export type Cam = { x: number; y: number; w: number; h: number };
const GLASS = hex("#2f5f94"),
  SKY = hex("#9fe4f8");
/** Glass with the sky in it, and one bar down the middle. */
function glass(g: Pix, x: number, y: number, w: number, h: number, bar: Ink): void {
  g.r(x, y, w, h, GLASS).r(x, y, w, 1, dk(GLASS, 1.4)).r(x + 1, y + 1, Math.max(1, w >> 2), Math.max(1, h >> 1), SKY);
  if (w > 4) g.r(x + (w >> 1), y, 1, h, bar);
}
/** Blocks of cut stone, no two quite the same. */
function ashlar(g: Pix, x: number, y: number, w: number, h: number, c: Ink, second?: Ink): void {
  for (let j = 0; j < h; j++) {
    const row = Math.floor(j / 6),
      k = second !== undefined && row % 2 ? second : c;
    for (let i = 0; i < w; i++) {
      const u = i + (row % 2) * 7,
        n = hash(Math.floor(u / 14), row, 5);
      g.p(x + i, y + j, j % 6 === 5 ? dk(k, 0.55) : u % 14 === 13 ? dk(k, 0.45) : n > 0.78 ? lt(k, 0.5) : n < 0.16 ? dk(k, 0.3) : k);
    }
  }
  g.r(x, y, 1, h, lt(c, 1.2)).r(x + w - 2, y, 2, h, dk(c, 0.9));
}
/** A round body: lit from the left, dark on the right. */
const round = (c: Ink, u: number): Ink => (u < 0.12 ? c : u < 0.36 ? lt(c, 0.9) : u < 0.62 ? c : u < 0.84 ? dk(c, 0.7) : dk(c, 1.4));

function stroke(g: Pix, k: Komut): void {
  switch (k[0]) {
    case "r":
      return void g.r(k[1], k[2], k[3], k[4], hex(k[5]));
    case "e":
      return void g.e(k[1], k[2], k[3], k[4], hex(k[5]));
    case "l":
      return void g.l(k[1], k[2], k[3], k[4], hex(k[5]));
    case "p":
      return void g.p(k[1], k[2], hex(k[3]));
    case "blok": {
      const [, x, y, w, h, col] = k,
        c = hex(col);
      return void g.r(x, y, w, h, c).r(x, y, w, 1, lt(c, 2)).r(x, y, 1, h, lt(c, 1.4)).r(x + w - 2, y, 2, h, dk(c)).r(x, y + h - 1, w, 1, dk(c, 1.4));
    }
    case "tugla": {
      const [, x, y, w, h, col] = k,
        c = hex(col);
      g.r(x, y, w, h, c);
      for (let j = 0; j < h; j += 4) {
        g.r(x, y + j + 3, w, j + 3 < h ? 1 : 0, dk(c));
        for (let i = (j / 4) % 2 ? 3 : 7; i < w; i += 8) g.r(x + i, y + j, 1, Math.min(3, h - j), dk(c));
      }
      return void g.r(x, y, 1, h, lt(c)).r(x + w - 1, y, 1, h, dk(c, 1.6));
    }
    case "harf":
      return void write(g, k[1], k[2], k[3], hex(k[4]));
    case "levha":
      return void plaque(g, k[1], k[2], k[3], k[4], k[5]);
    case "satir":
      return void g.rows(k[1], k[2], k[3], Object.fromEntries(Object.entries(k[4]).map(([q, v]) => [q, hex(v)])));
    case "cam": {
      const [, x, y, w, h, col] = k,
        c = hex(col);
      g.r(x - 1, y - 1, w + 2, h + 2, c);
      glass(g, x, y, w, h, c);
      return void g.r(x - 1, y + h, w + 2, 1, dk(c));
    }
    case "kemer": {
      const [, x, y, w, h, col] = k,
        c = hex(col),
        r = w / 2;
      g.e(x + r, y + r, r + 1, r + 1, c).r(x - 1, y + Math.floor(r), w + 2, h - Math.floor(r) + 1, c);
      g.e(x + r, y + r, r, r, GLASS).r(x, y + Math.floor(r), w, h - Math.floor(r), GLASS).r(x + 1, y + Math.floor(r), Math.max(1, w >> 2), Math.max(1, (h - r) >> 1), SKY);
      if (w > 4) g.r(x + (w >> 1), y, 1, h, c);
      if (w > 7) g.r(x, y + Math.floor(r), w, 1, c);
      return void g.r(x - 1, y + h, w + 2, 1, dk(c));
    }
    case "tas":
      return ashlar(g, k[1], k[2], k[3], k[4], hex(k[5]));
    case "almasik":
      return ashlar(g, k[1], k[2], k[3], k[4], hex(k[5]), hex(k[6]));
    case "govde": {
      const [, x, y, w, h, col] = k,
        c = hex(col);
      for (let i = 0; i < w; i++) g.r(x + i, y, 1, h, round(c, i / w));
      for (let j = 5; j < h; j += 6) for (let i = 0; i < w; i++) g.p(x + i, y + j, dk(round(c, i / w), 0.45));
      return;
    }
    case "kubbe": {
      const [, cx, base, rx, ry, col] = k,
        c = hex(col);
      for (let j = 0; j < ry; j++) {
        const v = 1 - (j + 0.5) / ry,
          half = rx * Math.sqrt(1 - v * v);
        for (let i = Math.ceil(-half); i < half; i++) {
          // sheets of lead, narrowing towards the top
          const u = half ? i / half : 0,
            sheet = Math.floor((Math.asin(Math.max(-1, Math.min(1, u))) / Math.PI + 0.5) * 9),
            next = Math.floor((Math.asin(Math.max(-1, Math.min(1, (i + 1) / half))) / Math.PI + 0.5) * 9);
          g.p(Math.floor(cx + i), base - ry + j, sheet !== next && j > 1 ? dk(round(c, (u + 1) / 2), 0.8) : round(c, (u + 1) / 2));
        }
      }
      return void g.e(cx - rx * 0.36, base - ry * 0.68, rx * 0.16, ry * 0.12, lt(c, 2.4));
    }
    case "kulah": {
      // a pointed roof whose foot flares out: `kavis` 0 is a plain cone, 1 the bell of a station's tower
      const [, cx, top, base, r, col, bend] = k,
        c = hex(col);
      for (let y = top; y < base; y++) {
        const v = (y - top + 0.5) / (base - top),
          half = Math.max(0.6, r * ((1 - bend) * v + bend * v ** 2.6));
        for (let i = Math.floor(-half); i < half; i++) {
          const q = round(c, (i / half + 1) / 2);
          g.p(Math.floor(cx + i), y, (y - top) % 5 === 4 ? dk(q, 0.6) : (i + ((y - top) % 10 < 5 ? 0 : 2)) % 4 === 0 ? dk(q, 0.3) : q);
        }
      }
      return;
    }
    case "cati": {
      const [, x, y, w, h, col, slope, kind] = k,
        c = hex(col);
      for (let j = 0; j < h; j++) {
        const off = Math.round(slope * (1 - (j + 1) / h)),
          row = Math.floor(j / 5);
        for (let i = off; i < w - off; i++) {
          const n = hash(Math.floor((i + (row % 2) * 3) / 6), row, 9),
            q = n > 0.82 ? lt(c, 0.6) : n < 0.16 ? dk(c, 0.5) : c;
          g.p(x + i, y + j, j % 5 === 4 ? dk(c, kind === "kiremit" ? 1.5 : 1) : (i + (row % 2) * 3) % 6 === 5 ? dk(c, 0.7) : kind === "kiremit" && j % 5 === 0 ? lt(q, 0.8) : q);
        }
      }
      return void g.r(x + slope, y, w - slope * 2, 2, lt(c, 1.6)).r(x, y + h - 1, w, 1, dk(c, 1.8));
    }
    case "alinlik": {
      const [, x, y, w, h, col] = k,
        c = hex(col);
      for (let j = 0; j < h; j++) {
        const half = ((j + 1) / h) * (w / 2);
        g.r(Math.round(x + w / 2 - half), y + j, Math.round(half * 2), 1, c);
        g.r(Math.round(x + w / 2 - half), y + j, 2, 1, lt(c, 1.8)).r(Math.round(x + w / 2 + half) - 2, y + j, 2, 1, dk(c, 0.9));
      }
      return void g.r(x, y + h - 1, w, 1, dk(c, 1.4));
    }
    case "sutun": {
      const [, x, y, h, col] = k,
        c = hex(col);
      return void g.r(x, y, 5, h, c).r(x, y, 1, h, lt(c, 1.6)).r(x + 3, y, 2, h, dk(c, 0.9)).r(x - 1, y, 7, 3, lt(c, 1.2)).r(x - 1, y + 3, 7, 1, dk(c, 1.2)).r(x - 1, y + h - 2, 7, 2, lt(c, 0.6));
    }
    case "korkuluk": {
      const [, x, y, w, col] = k,
        c = hex(col);
      g.r(x, y, w, 2, lt(c, 1.4)).r(x, y + 6, w, 2, dk(c, 0.8));
      for (let i = 1; i < w - 1; i += 3) g.r(x + i, y + 2, 1, 4, c).r(x + i + 1, y + 2, 1, 4, dk(c, 1.8));
    }
  }
}
/** The windows among the strokes. */
export const camlar = (q: Resim): Cam[] => q.ciz.flatMap((k) => (k[0] === "cam" || k[0] === "kemer" ? [{ x: k[1], y: k[2], w: k[3], h: k[4] }] : []));
/** Its strokes on an empty grid of its size: `ciz`, or `gece` alone. */
const satilan = new WeakMap<Resim, Resim>();
/** The same picture without the plate that offers it for sale. */
export function tabelasiz(q: Resim): Resim {
  let r = satilan.get(q);
  if (!r) satilan.set(q, (r = { ...q, ciz: q.ciz.filter((k) => !(k[0] === "levha" && (k[3] === "SATILIK" || k[3] === "DEVREN"))) }));
  return r;
}
export function strokes(q: Resim, which: "ciz" | "gece"): Pix {
  const g = new Pix(q.w, q.h);
  for (const k of q[which] ?? []) stroke(g, k);
  return g;
}
/** Snow on whatever looks up: the top of every column, and a little further down where it drifts. */
export function snowed(g: Pix, snow: number, seed: number): void {
  if (snow <= 0.35) return;
  const white = hex("#f4fbff"), shade = hex("#d8e6fa");
  for (let x = 0; x < g.w; x++) {
    let y = 0;
    while (y < g.h && g.at(x, y) === CLEAR) y++;
    const deep = Math.round(snow * (4 + hash(x >> 2, seed) * 9));
    for (let j = 0; j < deep && y + j < g.h; j++) if (j < 3 || hash(x >> 1, j >> 1, seed) < 0.62) g.p(x, y + j, j < deep - 2 ? white : shade);
  }
}
export type Kutu = [x: number, y: number, w: number, h: number];
const BUZLU = dk(GLASS, 1.4);
/** Somebody is in: the glass itself turns warm, whatever its shape; the bars, the arch and a sign that hangs before it stay what they are. Null if hardly
 *  any of the glass is to be seen. */
export function yanan(g: Pix, c: Cam): { g: Pix; parca: Kutu[] } | null {
  const out = new Pix(c.w, c.h);
  let n = 0;
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
    const k = g.at(c.x + x, c.y + y);
    if (k !== GLASS && k !== SKY && k !== BUZLU) continue;
    out.p(x, y, k === SKY ? hex("#fff6dc") : k === BUZLU ? hex("#f0b45a") : hex("#ffd27a"));
    n++;
  }
  return n < c.w * c.h * 0.2 ? null : { g: out, parca: doluya(out, [0, 0, c.w, c.h]) };
}
/** What of a rectangle there is something drawn in: the night stays as dark as it is in the gaps of a neon sign and beside a tower's top. */
export function doluya(g: Pix, [x, y, w, h]: Kutu): Kutu[] {
  const out: Kutu[] = [];
  let ust: Kutu[] = [];
  for (let j = y; j < y + h; j++) {
    const sira: Kutu[] = [];
    for (let i = x; i < x + w; i++) {
      if (g.at(i, j) === CLEAR) continue;
      const a = i;
      while (i < x + w && g.at(i, j) !== CLEAR) i++;
      // a run as wide as the one above it only makes that one taller
      const b = ust.find((k) => k[0] === a && k[2] === i - a);
      if (b) b[3]++;
      else out.push((sira[sira.length] = [a, j, i - a, 1]));
      if (b) sira.push(b);
    }
    ust = sira;
  }
  return out;
}
/** What its night strokes light up by themselves. */
export const isiklar = (q: Resim): Kutu[] => (q.isiyan ? doluya(strokes(q, "gece"), [0, 0, q.w, q.h]) : []);
export type Cizim = { g: Pix; ox: number; oy: number; sh?: [number, number, number, number]; lit?: Pix; parlak?: Resim["parlak"]; projektor?: Resim["projektor"] };
export function resim(q: Resim, snow = 0): Cizim {
  // behind two windows out of three somebody is still up
  const up = camlar(q).filter((_, i) => hash(i, q.w, 3) < 0.66),
    night = q.gece || up.length || q.projektor;
  const draw = (dark: boolean): Pix => {
    const g = strokes(q, "ciz");
    if (dark) {
      for (const c of up) g.over(c.x, c.y, c.w, c.h, (k) => (k === GLASS || k === SKY || k === dk(GLASS, 1.4) ? hex("#ffd98a") : k));
      for (const k of q.gece ?? []) stroke(g, k);
    }
    snowed(g, snow, q.w);
    return g.line(OUT);
  };
  const gunduz = draw(false), gece = night ? draw(true) : undefined, cam = up.length ? strokes(q, "ciz") : undefined;
  return {
    g: gunduz, ox: q.ox, oy: q.oy,
    // (it is written from the corner of the picture, and laid from the corner of the cell)
    ...(q.sh ? { sh: [q.sh[0] + q.ox, q.sh[1] + q.oy, q.sh[2], q.sh[3]] } : {}),
    ...(gece ? { lit: gece } : {}),
    ...(q.parlak || q.isiyan || up.length ? { parlak: [...(q.parlak ?? []).flatMap((k) => doluya(gece ?? gunduz, k)), ...isiklar(q), ...up.flatMap((c) => (yanan(cam!, c)?.parca ?? []).map(([x, y, w, h]): Kutu => [c.x + x, c.y + y, w, h]))] } : {}),
    ...(q.projektor ? { projektor: q.projektor } : {}),
  };
}
