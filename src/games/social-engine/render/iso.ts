// The camera: a straight three-quarter view. The ground is seen from above, pitched towards
// the viewer, so a tile is TS pixels wide and GY deep; anything that stands up (people, trees,
// lamps, a box's front face) rises straight up the screen, one pixel a pixel of height. Nothing
// is turned: the camera looks north, so only fronts (the +y faces) and tops are seen, and what is
// nearer the bottom of the screen stands in front. Everything on screen is drawn with these calls;
// there are no image files anywhere in the game.
export type Ctx = CanvasRenderingContext2D;

/** Pixels per tile across the screen (x). */
export const TS = 40;
/** Pixels per tile up the screen (y): the ground is foreshortened by the camera's pitch. */
export const GY = 30;
export const px = (x: number, _y = 0): number => x * TS;
export const py = (_x: number, y: number, z = 0): number => y * GY - z;
/** Screen back to the ground: which tile point is under (X, Y) world pixels. */
export const toTile = (X: number, Y: number): [number, number] => [X / TS, Y / GY];

export function poly(c: Ctx, pts: number[], fill?: string | CanvasGradient, stroke?: string, lw = 1): void {
  c.beginPath();
  c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.closePath();
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = lw;
    c.stroke();
  }
}

/** A polygon through 3D points given as flat [x, y, z, …]. */
export function poly3(c: Ctx, p: number[], fill?: string | CanvasGradient, stroke?: string, lw = 1): void {
  const out: number[] = [];
  for (let i = 0; i < p.length; i += 3) out.push(px(p[i], p[i + 1]), py(p[i], p[i + 1], p[i + 2]));
  poly(c, out, fill, stroke, lw);
}

/** An axis-aligned box: its front (+y) face and its top, the two the camera sees. */
export function box(c: Ctx, x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, col: string, line?: string): void {
  poly3(c, [x0, y1, z0, x1, y1, z0, x1, y1, z1, x0, y1, z1], shade(col, -0.1), line, 0.6);
  poly3(c, [x0, y0, z1, x1, y0, z1, x1, y1, z1, x0, y1, z1], shade(col, 0.08), line, 0.6);
}

export function line(c: Ctx, x0: number, y0: number, x1: number, y1: number, col: string, lw = 1): void {
  c.beginPath();
  c.moveTo(x0, y0);
  c.lineTo(x1, y1);
  c.strokeStyle = col;
  c.lineWidth = lw;
  c.stroke();
}

export function ellipse(c: Ctx, x: number, y: number, rx: number, ry: number, fill: string, stroke?: string): void {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = 0.8;
    c.stroke();
  }
}

export function rrect(c: Ctx, x: number, y: number, w: number, h: number, r: number, fill: string, stroke?: string): void {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = 0.8;
    c.stroke();
  }
}

const cache = new Map<string, [number, number, number]>();
export function rgb(hex: string): [number, number, number] {
  let v = cache.get(hex);
  if (!v) {
    const n = parseInt(hex.slice(1), 16);
    v = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    cache.set(hex, v);
  }
  return v;
}
const hex2 = (n: number): string => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
// The same few shades of the same few colours are asked for on every frame (a sleeve, its shadow
// side, a trouser cuff): each is worked out once and remembered.
const shades = new Map<string, Map<number, string>>();
/** f < 0 darkens towards black, f > 0 lightens towards white. */
export function shade(hex: string, f: number): string {
  let known = shades.get(hex);
  if (!known) {
    if (shades.size > 4096) shades.clear();
    shades.set(hex, (known = new Map()));
  }
  let v = known.get(f);
  if (v === undefined) {
    const [r, g, b] = rgb(hex),
      t = f < 0 ? 0 : 255,
      k = Math.abs(f);
    v = `#${hex2(r + (t - r) * k)}${hex2(g + (t - g) * k)}${hex2(b + (t - b) * k)}`;
    if (known.size < 64) known.set(f, v);
  }
  return v;
}
export function mix(a: string, b: string, t: number): string {
  const p = rgb(a),
    q = rgb(b);
  return `#${hex2(p[0] + (q[0] - p[0]) * t)}${hex2(p[1] + (q[1] - p[1]) * t)}${hex2(p[2] + (q[2] - p[2]) * t)}`;
}
export function rgba(hex: string, a: number): string {
  const [r, g, b] = rgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}
