// What the painters of the small games share (ui/play/el.ts, ui/play/el2.ts): a brush on the grid of the street, letters over it that can be read, a limb drawn in
// that grid, a head without the wall behind it. It comes after the first screen (core/late.ts).
import type { Look, World } from "../../core/types.ts";
import { CLEAR, Pix, type Ink } from "../../render/pix.ts";
import { portrait, type Mood } from "../../render/folk.ts";
import type { OyunId } from "../../sim/play/el.ts";

/** What is on the bench: which of them, what it is called this time, how hard it is, how much one's own hand helps, who listens, who sits across. */
export interface Is { oyun: OyunId; ad: string; zor: number; el: number; dinleyen?: boolean; karsi?: { id: string; ad: string; look: Look } }
type Ctx = CanvasRenderingContext2D;
export type Ressam = {
  /** Whoever is in it this evening is got ready once. */
  kur?: (w: World, o: Is) => void;
  arka: (g: Pix) => void; ciz: (c: Ctx, s: never, still: boolean) => void; yaz: (c: Ctx, s: never, k: number, px: number) => void; say: (s: never) => string;
};
export const TEN = { yesil: "#7dffb0", pembe: "#ff4fa3", sari: "#ffd23f", mavi: "#4fe3e0", krem: "#fff2d0", gece: "#1a1244" };
export const r = (c: Ctx, x: number, y: number, w: number, h: number, ink: string): void => {
  c.fillStyle = ink;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};
export const label = (c: Ctx, t: string, x: number, y: number, px: number, ink: string): void => {
  c.font = `700 ${px}px ui-sans-serif, system-ui, sans-serif`;
  c.textBaseline = "alphabetic";
  c.lineWidth = px * 0.28;
  c.strokeStyle = "#120a34";
  c.lineJoin = "round";
  c.strokeText(t, x, y);
  c.fillStyle = ink;
  c.fillText(t, x, y);
};
/** A limb from here to there, as thick as it is, one square of the grid after another. */
export function uzuv(c: Ctx, x0: number, y0: number, x1: number, y1: number, wide: number, ink: string): void {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  c.fillStyle = ink;
  for (let i = 0; i <= n; i++) c.fillRect(Math.round(x0 + ((x1 - x0) * i) / n - wide / 2), Math.round(y0 + ((y1 - y0) * i) / n - wide / 2), wide, wide);
}
/** Where an elbow goes, between a shoulder and a hand; `out` is the side it goes to. */
export function dirsek(x0: number, y0: number, x1: number, y1: number, long: number, out: number): [number, number] {
  const d = Math.max(1, Math.hypot(x1 - x0, y1 - y0)),
    h = Math.sqrt(Math.max(0, long * long - (d * d) / 4)),
    nx = -(y1 - y0) / d,
    ny = (x1 - x0) / d,
    k = Math.sign(nx || 1) === out ? 1 : -1;
  return [(x0 + x1) / 2 + nx * h * k, (y0 + y1) / 2 + ny * h * k];
}
/** Head and shoulders, without the wall they are drawn on. */
export function bas(L: Look, mood: Mood = "calm", mouth = 0, shut = false): HTMLCanvasElement {
  const g = portrait(L, mood, mouth, shut),
    wall = new Set<Ink>([g.at(0, 0), g.at(1, 0), g.at(0, 1), g.at(1, 1), g.at(0, 2), g.at(2, 2), g.at(1, 3), g.at(0, 4), g.at(2, 4)]),
    todo: [number, number][] = [];
  for (let i = 0; i < g.w; i++) todo.push([i, 0], [0, i], [g.w - 1, i]);
  while (todo.length) {
    const [x, y] = todo.pop()!;
    if (x < 0 || y < 0 || x >= g.w || y >= g.h || g.at(x, y) === CLEAR || !wall.has(g.at(x, y))) continue;
    g.p(x, y, CLEAR);
    todo.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  return g.canvas();
}
