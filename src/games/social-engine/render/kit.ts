// The colours and the two or three shapes that everything standing about is made of.
import { Pix, dk, hex, lt, type Ink } from "./pix.ts";

export const c = {
  wood: hex("#b5713f"), woodD: hex("#7d4a2c"), cream: hex("#fff2d0"), iron: hex("#3d3a56"), steel: hex("#a9b4cc"), red: hex("#e0443a"), white: hex("#fbf7f0"),
  teal: hex("#1fa39a"), blue: hex("#3b7be0"), gold: hex("#ffc93f"), green: hex("#4fae55"), leaf: hex("#3f9a4b"), pink: hex("#ff6fae"), violet: hex("#8d63ea"), stone: hex("#cbbfa6"), dark: hex("#2b2036"), glass: hex("#8fdcf0"), orange: hex("#ff9a3c"), clay: hex("#d0693f"),
};
/** Boards lying side by side. */
export function planks(g: Pix, x: number, y: number, w: number, h: number, ink: Ink, gap = 4, across = true): void {
  g.r(x, y, w, h, ink);
  if (across) for (let j = 0; j < h; j += gap) g.r(x, y + j, w, 1, lt(ink, 0.8)).r(x, y + j + gap - 1, w, 1, dk(ink));
  else for (let i = 0; i < w; i += gap) g.r(x + i, y, 1, h, lt(ink, 0.8)).r(x + i + gap - 1, y, 1, h, dk(ink));
}
/** A solid block seen from the front and a little above: a lit top and a front in shade towards the right. */
export function block(g: Pix, x: number, y: number, w: number, top: number, h: number, ink: Ink): void {
  g.r(x, y, w, top, lt(ink, 1.2)).r(x, y + top, w, h, ink).r(x, y + top, w, 1, dk(ink)).r(x + w - 2, y + top, 2, h, dk(ink)).r(x, y + top + h - 1, w, 1, dk(ink, 1.6)).r(x, y, w, 1, lt(ink, 2));
}
