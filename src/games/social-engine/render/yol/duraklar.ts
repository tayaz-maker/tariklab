// What stands behind the stations of the metrobus, seen from the road: the one thing by which one knows, without looking at the board, where one is.
// `w` wide and 176 high, its foot on the pavement behind the far lane. The bus and the roof of the station hide the lowest 66 of them, and the board with the
// name some of the middle: whatever is to be recognised stands in the upper 110, left or right of the middle. `gece` is what is lit in it once it is
// dark. Whole pixels, no name of a firm. No offices are drawn behind it; a station that has nothing here has them (metrobus.ts).
import { type Ink, OUT, Pix, dk, lt } from "./kit.ts";

export const ARKA_BOY = 176;
/** `isik`: floodlights on it by night (x, y, how wide, colour). */
export type Arka = { w: number; gun: (g: Pix) => void; gece?: (g: Pix) => void; isik?: [x: number, y: number, r: number, renk: string][] };
const TAS: Ink = 0xb8a888, TUGLA: Ink = 0xa8614a;
/** A stretch of the land walls: courses of brick between the stone, teeth on top. */
function sur(g: Pix, x: number, y: number, w: number, dis = 8): void {
  const H = ARKA_BOY;
  g.r(x, y, w, H - y, TAS).r(x, y, 2, H - y, lt(TAS, 1)).r(x + w - 3, y, 3, H - y, dk(TAS, 1.2));
  for (let k = y + 8; k < H; k += 15) g.r(x, k, w, 3, TUGLA).r(x, k + 1, w, 1, dk(TUGLA));
  for (let r = y + 4, n = 0; r < H; r += 5, n++) for (let k = x + (n % 2) * 4; k < x + w - 2; k += 9) if ((k * 7 + r) % 5) g.r(k, r, 1, 3, dk(TAS, 0.8));
  for (let k = x; k < x + w - 3; k += dis) g.r(k, y - 6, 5, 6, TAS).r(k, y - 6, 5, 1, lt(TAS, 1)).r(k - 1, y - 7, 1, 7, OUT).r(k + 5, y - 7, 1, 7, OUT).r(k, y - 7, 5, 1, OUT);
}
export const ARKA: Record<string, Arka> = {
  // two towers of the walls with a gap that a thousand years have made, a fig tree in it, a single minaret far behind
  "Edirnekapı": {
    w: 420,
    gun: (g) => {
      // the mosque on the hill behind
      g.r(262, 34, 7, 142, 0xe6dcc8).r(262, 34, 2, 142, 0xf6eedc).r(259, 62, 13, 4, 0xcabfa8).r(259, 90, 13, 4, 0xcabfa8);
      for (let k = 0; k < 22; k++) g.r(265 - Math.floor(k / 5), 12 + k, 1 + 2 * Math.floor(k / 5), 1, 0x7f8fa6);
      g.r(265, 6, 1, 6, 0xffd23f).e(312, 82, 38, 30, 0x9aa6b8).e(304, 76, 20, 15, 0xb4c0d0).r(311, 46, 1, 7, 0xffd23f).r(276, 84, 74, 92, 0xe6dcc8);
      for (let k = 0; k < 7; k++) g.e(284 + k * 10, 92, 3, 4, 0x3a5a80).r(281 + k * 10, 92, 6, 8, 0x3a5a80);
      sur(g, 4, 86, 70); sur(g, 70, 44, 54, 10); sur(g, 120, 92, 46); sur(g, 204, 104, 40); sur(g, 240, 112, 120); sur(g, 352, 52, 52, 10); sur(g, 400, 92, 18);
      for (const [x, y] of [[84, 66], [106, 66], [366, 74], [388, 74], [96, 92], [378, 100]]) g.e(x, y, 3, 5, 0x3a2e34).r(x - 3, y, 6, 6, 0x3a2e34);
      // the gap, and the fig tree that has come to stay
      for (let k = 0; k < 26; k++) g.r(166, 98 + k * 3, 6 + Math.floor(k * 0.9), 3, TAS).r(204 - Math.floor(k * 0.8), 106 + k * 3, 6 + Math.floor(k * 0.8), 3, TAS);
      g.r(185, 96, 4, 60, 0x6a4a34);
      for (const [x, y, r] of [[186, 84, 18], [176, 74, 12], [197, 72, 13], [187, 64, 11]]) g.e(x, y, r, r * 0.86, 0x3a7a44).e(x - 3, y - 3, r * 0.6, r * 0.5, 0x5a9a50);
    },
    isik: [[97, 100, 46, "#ffb060"], [378, 104, 44, "#ffb060"], [265, 90, 26, "#fff0c0"]],
    // the two galleries of the minaret, and whoever still prays
    gece: (g) => {
      g.r(259, 61, 13, 1, 0xffe08a).r(259, 89, 13, 1, 0xffe08a);
      for (let k = 0; k < 7; k++) g.r(282 + k * 10, 90, 4, 9, 0xffd890);
    },
  },
};
