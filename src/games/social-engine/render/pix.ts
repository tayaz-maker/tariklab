// Pictures made of whole pixels. Every sprite, icon, tile and sign in the game is drawn on one of these little
// grids: a cell is either empty or exactly one colour, so nothing is ever smeared across a pixel edge. A finished
// grid is turned into a canvas once and stamped from then on.

/** 0xRRGGBB, or -1 for an empty cell. */
export type Ink = number;
export const CLEAR = -1;
/** The dark line round everything that stands on the ground. */
export const OUT: Ink = 0x130b1b;
/** Shadows lean towards this violet, lights towards this cream: one light for the whole street. */
const SHADE: Ink = 0x1c1034;
const LIGHT: Ink = 0xfff2d0;

const cut = (v: number): number => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));
export const rgb = (r: number, g: number, b: number): Ink => (cut(r) << 16) | (cut(g) << 8) | cut(b);
export const hex = (s: string): Ink => {
  const h = s.charAt(0) === "#" ? s.slice(1) : s;
  return h.length === 3 ? parseInt(h[0] + h[0] + h[1] + h[1] + h[2] + h[2], 16) : parseInt(h, 16);
};
export const css = (c: Ink): string => `#${(c & 0xffffff).toString(16).padStart(6, "0")}`;
export const blend = (a: Ink, b: Ink, t: number): Ink =>
  rgb(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t, (a & 255) + ((b & 255) - (a & 255)) * t);
/** A step into shadow (1 is the usual step, 2 a deep one). */
export const dk = (c: Ink, n = 1): Ink => blend(c, SHADE, 1 - Math.pow(0.76, n));
/** A step into the light. */
export const lt = (c: Ink, n = 1): Ink => blend(c, LIGHT, 1 - Math.pow(0.78, n));

export class Pix {
  readonly w: number;
  readonly h: number;
  readonly d: Int32Array;
  private cv: HTMLCanvasElement | null = null;
  constructor(w: number, h: number, fill: Ink = CLEAR) {
    this.w = w;
    this.h = h;
    this.d = new Int32Array(w * h).fill(fill);
  }
  /** One pixel. */
  p(x: number, y: number, c: Ink): this {
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c;
    return this;
  }
  at(x: number, y: number): Ink {
    return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : CLEAR;
  }
  /** A filled rectangle. */
  r(x: number, y: number, w: number, h: number, c: Ink): this {
    const x1 = Math.min(this.w, x + w),
      y1 = Math.min(this.h, y + h);
    for (let j = Math.max(0, y); j < y1; j++) for (let i = Math.max(0, x); i < x1; i++) this.d[j * this.w + i] = c;
    return this;
  }
  /** A filled ellipse; the centre and radii may fall on half pixels. */
  e(cx: number, cy: number, rx: number, ry: number, c: Ink): this {
    for (let j = Math.floor(cy - ry); j <= Math.ceil(cy + ry); j++)
      for (let i = Math.floor(cx - rx); i <= Math.ceil(cx + rx); i++) {
        const u = (i + 0.5 - cx) / rx,
          v = (j + 0.5 - cy) / ry;
        if (u * u + v * v <= 1) this.p(i, j, c);
      }
    return this;
  }
  /** A line of single pixels, from one of them to another: an end between two of them would never be reached. */
  l(x0: number, y0: number, x1: number, y1: number, c: Ink): this {
    x0 = Math.round(x0);
    y0 = Math.round(y0);
    x1 = Math.round(x1);
    y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0),
      dy = -Math.abs(y1 - y0),
      sx = x0 < x1 ? 1 : -1,
      sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      this.p(x0, y0, c);
      if (x0 === x1 && y0 === y1) return this;
      const e2 = 2 * e;
      if (e2 >= dy) {
        e += dy;
        x0 += sx;
      }
      if (e2 <= dx) {
        e += dx;
        y0 += sy;
      }
    }
  }
  /** Rows of characters, one a pixel; anything not in the key is skipped. */
  rows(x: number, y: number, rows: string[], key: Record<string, Ink>): this {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] in key) this.p(x + i, y + j, key[row[i]]);
    });
    return this;
  }
  /** Stamp another picture on this one. */
  put(src: Pix, x: number, y: number, flip = false): this {
    for (let j = 0; j < src.h; j++)
      for (let i = 0; i < src.w; i++) {
        const c = src.d[j * src.w + (flip ? src.w - 1 - i : i)];
        if (c !== CLEAR) this.p(x + i, y + j, c);
      }
    return this;
  }
  /** Repaint only what is already there. */
  over(x: number, y: number, w: number, h: number, f: (c: Ink, x: number, y: number) => Ink): this {
    for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++)
      for (let i = Math.max(0, x); i < Math.min(this.w, x + w); i++) {
        const c = this.d[j * this.w + i];
        if (c !== CLEAR) this.d[j * this.w + i] = f(c, i, j);
      }
    return this;
  }
  /** The dark line round the figure: every empty cell that touches a filled one. */
  line(c: Ink = OUT, corners = false): this {
    const { w, h, d } = this,
      on = d.slice();
    const has = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && on[y * w + x] !== CLEAR;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        if (on[y * w + x] !== CLEAR) continue;
        if (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1) || (corners && (has(x - 1, y - 1) || has(x + 1, y - 1) || has(x - 1, y + 1) || has(x + 1, y + 1)))) d[y * w + x] = c;
      }
    return this;
  }
  /** The same picture seen in a mirror. */
  flip(): Pix {
    const o = new Pix(this.w, this.h);
    return o.put(this, 0, 0, true);
  }
  /** The picture as a canvas, made once. */
  canvas(): HTMLCanvasElement {
    if (this.cv) return this.cv;
    const cv = document.createElement("canvas");
    cv.width = this.w;
    cv.height = this.h;
    const c = cv.getContext("2d")!,
      im = c.createImageData(this.w, this.h),
      o = im.data;
    for (let i = 0; i < this.d.length; i++) {
      const v = this.d[i];
      if (v === CLEAR) continue;
      o[i * 4] = (v >> 16) & 255;
      o[i * 4 + 1] = (v >> 8) & 255;
      o[i * 4 + 2] = v & 255;
      o[i * 4 + 3] = 255;
    }
    c.putImageData(im, 0, 0);
    return (this.cv = cv);
  }
}
