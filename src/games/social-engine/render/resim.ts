// A picture that comes with a quarter, stroke by stroke (world/plan.ts: Resim), on the same grid and with the same dark line as everything else.
import type { Komut, Resim } from "../world/plan.ts";
import { OUT, Pix, dk, hex, lt } from "./pix.ts";
import { write } from "./font.ts";
import { plaque } from "./yer.ts";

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
  }
}
export function resim(q: Resim): { g: Pix; ox: number; oy: number; sh?: [number, number, number, number]; lit?: Pix } {
  const draw = (night: boolean): Pix => {
    const g = new Pix(q.w, q.h);
    for (const k of q.ciz) stroke(g, k);
    if (night) for (const k of q.gece ?? []) stroke(g, k);
    return g.line(OUT);
  };
  return { g: draw(false), ox: q.ox, oy: q.oy, ...(q.sh ? { sh: q.sh } : {}), ...(q.gece ? { lit: draw(true) } : {}) };
}
