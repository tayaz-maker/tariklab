// The day of the move as it is looked at while something is asked (sim/family/tasinma.ts): the lorry with two wheels on the pavement, somebody at the
// door with a plate, and an empty room with the mark of somebody else's picture on its wall. It comes after the first screen (core/late.ts).
import type { Career, Look, World } from "../../core/types.ts";
import { faceLook } from "../../render/folk.ts";
import { Pix, hex } from "../../render/pix.ts";
import { momentView } from "../../sim/work/career.ts";
import { film } from "../crime/nizam.ts";
import { PH as H, PW as W, stamp } from "../scene.ts";
import { chamber } from "../street/quarter.ts";
import { gok } from "../play/yol.ts";

const sig = (l: Look): string => Object.values(l).join();
const OUT = hex("#130b1b");
/** A box with tape across it, and a word on it that is not true. */
const kutu = (g: Pix, x: number, y: number, w: number, h: number, ink = "#c8985a"): void =>
  void g.r(x - 1, y - 1, w + 2, h + 2, OUT).r(x, y, w, h, hex(ink)).r(x, y, w, 2, hex("#e8c08a")).r(x + Math.floor(w / 2) - 1, y, 3, h, hex("#f4e4c0")).r(x + 3, y + h - 4, Math.min(8, w - 8), 1, hex("#6a4426"));
/** The lorry from behind its side: a cab, a box open at the back. */
function kamyonet(g: Pix, x: number, y: number, i: number): void {
  const b = (dx: number, dy: number, w: number, h: number, c: string) => g.r(x + dx, y + dy, w, h, hex(c));
  g.r(x - 1, y - 1, 62, 34, OUT).r(x + 60, y + 8, 27, 25, OUT);
  b(0, 0, 60, 32, "#e8ecf4");
  b(0, 0, 60, 2, "#ffffff");
  b(0, 26, 60, 6, "#c0c6d8");
  b(6, 9, 48, 9, "#d8433a");
  g.r(x + 10, y + 12, 40, 1, hex("#ffffff")).r(x + 16, y + 14, 28, 1, hex("#ffd8c8"));
  b(61, 9, 25, 23, "#4a8ad0");
  b(61, 9, 25, 2, "#8abaf0");
  b(66, 12, 15, 9, "#bfe8ff");
  g.l(x + 68, y + 19, x + 74, y + 13, hex("#ffffff"));
  b(83, 24, 3, 3, i % 2 ? "#fff0a0" : "#ffd23f");
  for (const wx of [12, 70]) g.e(x + wx, y + 33, 6, 5.4, OUT).e(x + wx, y + 33, 3, 2.7, hex("#a8aec0"));
  if (i % 2) g.e(x - 6, y + 31, 2.4, 1.6, hex("#c8c4d4")).e(x - 11, y + 29, 1.6, 1.2, hex("#dcd8e4"));
}
function sokak(g: Pix): void {
  gok(g, "#7ac4f0", "#f0f4dc", 24);
  // the house one leaves, and the one beside it
  g.r(0, 2, 58, 46, hex("#f0c8a0")).r(0, 2, 58, 2, hex("#fff2d0")).r(58, 8, 60, 40, hex("#c0a8d8")).r(58, 8, 60, 2, hex("#e8dcf4")).r(118, 4, 58, 44, hex("#a8d0b8")).r(118, 4, 58, 2, hex("#dcf4e4"));
  for (const [x, y] of [[6, 9], [38, 9], [66, 15], [96, 15], [126, 11], [154, 11]]) g.r(x, y, 13, 13, hex("#ffffff")).r(x + 1, y + 1, 11, 11, hex("#4a8ad0")).r(x + 6, y + 1, 1, 11, hex("#ffffff")).l(x + 2, y + 8, x + 5, y + 3, hex("#bfe8ff"));
  g.r(20, 24, 17, 25, OUT).r(22, 26, 13, 23, hex("#ffe0a0"));
  g.r(0, 48, W, 6, hex("#c8bcd4")).r(0, 48, W, 1, hex("#e8e0f0")).r(0, 53, W, 1, hex("#8a7e9c")).r(0, 54, W, H - 54, hex("#5a5474"));
  for (let k = 0; k < 9; k++) g.r(4 + k * 21, 63, 11, 1, hex("#7a7494"));
}
export function tasinPic(w: World): string {
  const at = w.player.career.at as NonNullable<Career["at"]>,
    n = w.npcs.find((q) => q.id === at.what),
    me = w.player.look,
    usta = momentView(w)?.who.look ?? me,
    o = n ? faceLook(n.id, n.look) : usta,
    boxes = Math.min(5, 2 + w.player.house.box.length);
  return film(`tasin|${at.id}|${sig(me)}|${sig(o)}|${boxes}`, (g, c, i, hop, put) => {
    if (at.id === "kapi") {
      sokak(g);
      kamyonet(g, 78, 22, i);
      kutu(g, 40, 42, 15, 11);
      kutu(g, 43, 32, 11, 9, "#b88448");
      put();
      stamp(c, usta, 66, 64 - hop(1), { dir: 2, pose: "carry", step: i % 4, flip: true });
      stamp(c, me, 24, 62 - hop(0), { dir: 2, pose: "idle", step: 0 });
    } else if (at.id === "veda") {
      sokak(g);
      kamyonet(g, 118, 22, i);
      put();
      stamp(c, o, 40, 62 - hop(1), { dir: 2, pose: "carry", step: 0 });
      stamp(c, me, 78, 64 - hop(0), { dir: 2, pose: "idle", step: 0, flip: true });
    } else {
      chamber(g, "#e0d0b0", "#a8784a", 46);
      // where somebody else's picture hung, and the bulb without a shade
      g.r(52, 8, 28, 20, hex("#efe4cc")).r(66, 5, 1, 2, hex("#8a7a5a")).r(98, 0, 1, 10, OUT).e(98, 12, 3, 3.4, hex(i % 3 ? "#ffe890" : "#fff6d0"));
      g.r(130, 4, 34, 46, OUT).r(132, 6, 30, 44, hex("#ffe0a0")).r(156, 6, 10, 46, hex("#7a4a34"));
      for (let k = 0; k < boxes; k++) kutu(g, 8 + (k % 3) * 19 - Math.floor(k / 3) * 3, 38 - Math.floor(k / 3) * 13 + (k % 2), 16, 12, k % 2 ? "#b88448" : "#c8985a");
      put();
      if (n) stamp(c, o, 145, 60 - hop(1), { dir: 2, pose: "idle", step: 0, flip: true });
      stamp(c, me, 92, 64 - hop(0), { dir: 2, pose: "idle", step: 0 });
    }
  });
}
