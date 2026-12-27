// Small pictures reused across the street, the rooms and the lettering.
import type { Look } from "../core/types.ts";
import { type Dir, FEET, FW, person } from "./folk.ts";
import { SEAT, sight, turnOf } from "./wheels.ts";
import { OUT, Pix, dk, hex, lt } from "./pix.ts";

/** A pool of light: bands of brightness with ragged edges, as wide as `r`. */
const pools = new Map<string, HTMLCanvasElement>();
export function pool(r: number, col: string): HTMLCanvasElement {
  r = Math.max(4, Math.round(r / 4) * 4);
  const key = `${r}${col}`;
  let cv = pools.get(key);
  if (cv) return cv;
  cv = document.createElement("canvas");
  cv.width = cv.height = r * 2;
  const g = cv.getContext("2d")!,
    im = g.createImageData(r * 2, r * 2),
    k = hex(col),
    BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < r * 2; y++)
    for (let x = 0; x < r * 2; x++) {
      const d = Math.hypot(x + 0.5 - r, (y + 0.5 - r) / 0.82) / r;
      if (d >= 1) continue;
      const v = (1 - d) * (1 - d) * 0.45 + (1 - d) * 0.55,
        q = Math.floor(v * 7 + BAYER[(y % 4) * 4 + (x % 4)] / 16) / 7,
        o = (y * r * 2 + x) * 4;
      im.data[o] = ((k >> 16) & 255) * q;
      im.data[o + 1] = ((k >> 8) & 255) * q;
      im.data[o + 2] = (k & 255) * q;
      im.data[o + 3] = 255;
    }
  g.putImageData(im, 0, 0);
  pools.set(key, cv);
  return cv;
}
const small = new Map<string, HTMLCanvasElement>();
export const pic = (key: string, make: () => Pix): HTMLCanvasElement => {
  let cv = small.get(key);
  if (!cv) small.set(key, (cv = make().canvas()));
  return cv;
};
export const arrow = (ink: string): HTMLCanvasElement =>
  pic(`arrow${ink}`, () => {
    const g = new Pix(13, 11),
      k = hex(ink);
    for (let j = 0; j < 5; j++) g.r(2 + j, 3 + j, 9 - j * 2, 1, j ? k : lt(k, 2));
    return g.r(5, 1, 3, 2, k).line(OUT, true);
  });
export const badge = (): HTMLCanvasElement =>
  pic("badge", () => {
    const g = new Pix(15, 19),
      k = hex("#ffc93f");
    g.r(3, 1, 9, 13, k).r(2, 2, 11, 11, k).r(3, 1, 9, 1, lt(k, 2)).r(12, 3, 1, 9, dk(k)).r(3, 13, 9, 1, dk(k)).r(6, 14, 3, 1, k).r(7, 15, 1, 1, k);
    return g.r(6, 3, 3, 6, hex("#5a1f3a")).r(6, 10, 3, 2, hex("#5a1f3a")).line(OUT);
  });
export const pennant = (ink: string): HTMLCanvasElement =>
  pic(`pennant${ink}`, () => {
    const g = new Pix(13, 15),
      k = hex(ink);
    for (let j = 0; j < 6; j++) g.r(6 - j, 1 + j, 1 + j * 2, 1, lt(k, 1)).r(6 - j, 12 - j, 1 + j * 2, 1, k);
    return g.r(3, 5, 2, 3, lt(k, 2.4)).line(OUT, true);
  });
export const umbrella = (ink: string): HTMLCanvasElement =>
  pic(`umb${ink}`, () => {
    const g = new Pix(34, 24),
      k = hex(ink);
    for (let j = 0; j < 9; j++) {
      const h = Math.round(Math.sqrt(1 - ((8 - j) / 9) ** 2) * 15);
      g.r(17 - h, 2 + j, h * 2, 1, k);
    }
    g.over(17, 2, 17, 9, (q) => dk(q)).over(6, 2, 8, 5, (q) => lt(q, 1.2));
    for (let i = 0; i < 5; i++) g.r(2 + i * 6 + 1, 11, 4, 1, dk(k, 2));
    return g.r(17, 0, 1, 3, OUT).r(16, 11, 1, 12, hex("#3d3a56")).line(OUT);
  });
export const spark = (): HTMLCanvasElement =>
  pic("spark", () => {
    const g = new Pix(23, 23),
      y = hex("#ffe46a");
    for (let a = 0; a < 8; a++) {
      const u = Math.cos((a * Math.PI) / 4),
        v = Math.sin((a * Math.PI) / 4),
        n = a % 2 ? 6 : 10;
      g.l(11, 11, Math.round(11 + u * n), Math.round(11 + v * n), y).l(11, 11, Math.round(11 + u * (n - 3)), Math.round(11 + v * (n - 3)), hex("#ffffff"));
    }
    return g.e(11.5, 11.5, 4.5, 4.5, y).e(11.5, 11.5, 2.8, 2.8, hex("#ffffff")).line(OUT);
  });
export const gull = (up: boolean): HTMLCanvasElement =>
  pic(`gull${up}`, () => {
    const g = new Pix(21, 11),
      k = hex("#ffffff");
    if (up) g.l(1, 2, 7, 6, k).l(1, 3, 7, 7, k).l(19, 2, 13, 6, k).l(19, 3, 13, 7, dk(k));
    else g.l(1, 7, 7, 5, k).l(2, 8, 7, 6, k).l(19, 7, 13, 5, k).l(18, 8, 13, 6, dk(k));
    return g.r(7, 5, 7, 3, k).r(14, 6, 2, 1, hex("#ffb03a")).line(OUT);
  });

/** Somebody on two wheels, as one picture, with the bright line that goes round the player; the middle of the machine
 * on the ground is at (`HX`, `HY`). */
export const HX = 38,
  HY = 62;
const riders = new Map<string, { cv: HTMLCanvasElement; ring: HTMLCanvasElement | null }>();
export function riding(look: Look, k: string, col: number, a: number, winter: boolean, load: boolean, me: boolean, mod = "", step = 0): { cv: HTMLCanvasElement; ring: HTMLCanvasElement | null } {
  const turn = turnOf(a),
    key = `${Object.values(look).join()}|${k}${col}|${turn}|${winter}${load}${me}${mod}${step}`;
  let r = riders.get(key);
  if (r) return r;
  if (riders.size > 160) riders.clear();
  const cv = document.createElement("canvas"),
    s = sight(k, col, a, load, mod, step),
    at = (turn / 24) * Math.PI * 2,
    cos = Math.cos(at),
    sin = Math.sin(at),
    [along] = SEAT[k],
    dir: Dir = Math.abs(cos) > 0.55 ? 2 : sin > 0 ? 0 : 1,
    pedalling = k === "bisiklet",
    phase = pedalling && (dir === 0 || (dir === 2 && cos < 0)) ? (step + 2) % 4 : step,
    who = person(look, { dir, pose: pedalling ? "pedal" : "ride", step: phase, winter }, dir === 2 && cos < 0);
  cv.width = HX * 2;
  cv.height = HY + 26;
  const g = cv.getContext("2d")!,
    rear = () => g.drawImage(s.rear, HX + s.ox, HY + s.oy),
    front = () => g.drawImage(s.front, HX + s.ox, HY + s.oy),
    body = () => g.drawImage(who, HX - (FW >> 1) + Math.round(along * cos), HY - FEET - (k === "fayton" ? 17 : 7) + Math.round(along * sin * 0.75));
  // whatever is further from us goes first
  if (sin > 0.3) {
    rear();
    body();
    front();
  } else if (sin < -0.3) {
    front();
    body();
    rear();
  } else {
    rear();
    front();
    body();
  }
  let ring: HTMLCanvasElement | null = null;
  if (me) {
    const im = g.getImageData(0, 0, cv.width, cv.height).data,
      o = new Pix(cv.width, cv.height);
    for (let i = 0; i < o.d.length; i++) if (im[i * 4 + 3] > 0) o.d[i] = 1;
    o.line(hex("#ffffff"));
    for (let i = 0; i < o.d.length; i++) if (o.d[i] === 1) o.d[i] = -1;
    ring = o.canvas();
  }
  r = { cv, ring };
  riders.set(key, r);
  return r;
}
