// What is sprayed on the ground at a quarter's corner: a ring and the sign of whoever holds it.
import { hash } from "../core/rng.ts";
import { colourOf } from "../world/crime/turf.ts";
import { Pix, hex, lt } from "./pix.ts";

const SIGNS: Record<string, string[]> = {
  // the player's star, Necmi's K, Ferdi's cloud
  sen: ["......x......", ".....xxx.....", ".....xxx.....", "xxxxxxxxxxxxx", ".xxxxxxxxxxx.", "...xxxxxxx...", "...xxxxxxx...", "..xxxx.xxxx..", "..xx.....xx.."],
  keten: ["..xxx....xxx.", "..xxx...xxx..", "..xxx..xxx...", "..xxxxxxx....", "..xxxxxx.....", "..xxxxxxx....", "..xxx..xxx...", "..xxx...xxx..", "..xxx....xxx."],
  bulut: [".....xxxx....", "...xxxxxxx...", ".xxxxxxxxxx..", "xxxxxxxxxxxx.", "xxxxxxxxxxxxx", "xxxxxxxxxxxxx", ".xxxxxxxxxxx.", "...x...x...x.", "..x...x...x.."],
};
const made = new Map<string, HTMLCanvasElement>();
export const EMBLEM: [number, number] = [46, 30];
export function emblem(who: string, col = colourOf(who)): HTMLCanvasElement {
  let cv = made.get(who + col);
  if (cv) return cv;
  const [w, h] = EMBLEM,
    g = new Pix(w, h),
    ink = hex(col || "#d8cff0"),
    pale = lt(ink, 2);
  for (let a = 0; a < 150; a++) {
    const t = (a / 150) * Math.PI * 2,
      thick = who ? 3 : 1;
    if (!who && Math.floor(a / 9) % 2) continue;
    for (let k = 0; k < thick; k++) {
      // paint from a can: solid in the middle of the stroke, ragged at its edges
      if (k !== 1 && hash(a, k, who.length) < 0.28) continue;
      g.p(Math.round(w / 2 + Math.cos(t) * (20 - k)), Math.round(h / 2 + Math.sin(t) * (12.4 - k * 0.7)), k === 1 ? pale : ink);
    }
  }
  // (a crew of another quarter has a door for its sign: one is let in or one is not)
  const sign = SIGNS[who] ?? (who ? ["..xxxxxxxxx..", "..xx.....xx..", "..xx.....xx..", "..xx.....xx..", "..xx...x.xx..", "..xx.....xx..", "..xx.....xx..", "..xx.....xx..", "xxxxxxxxxxxxx"] : undefined);
  if (sign) {
    const x0 = Math.round((w - 13) / 2),
      y0 = Math.round((h - 9) / 2);
    sign.forEach((row, y) => [...row].forEach((q, x) => q === "x" && g.p(x0 + x, y0 + y, hash(x, y, 5) < 0.06 ? pale : ink)));
    // where it ran
    for (const [x, n] of [[3, 3], [9, 4], [6, 2]] as [number, number][]) for (let i = 0; i < n; i++) g.p(x0 + x, y0 + 9 + i, ink);
    for (let i = 0; i < 26; i++) {
      const a = hash(i, 1, 9) * 6.28,
        r = 0.55 + hash(i, 2, 9) * 0.6;
      g.p(Math.round(w / 2 + Math.cos(a) * 21 * r), Math.round(h / 2 + Math.sin(a) * 13 * r), ink);
    }
  }
  cv = g.canvas();
  made.set(who + col, cv);
  return cv;
}
