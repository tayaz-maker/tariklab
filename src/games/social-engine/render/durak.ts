// The signs over the stops: a pole beside where one waits, a plate in the colour of its kind with a picture and a word on it, a ring on the ground where one
// stands. They look the same in every city, stand clear of the trees and shine by themselves at night, so that a stop is seen from as far as the picture goes.
import type { World } from "../core/types.ts";
import { BUILDINGS, HERE, PROPS, isOpen } from "../world/district.ts";
import { ISARET, SEKIL, type Isaret } from "../world/street/isaret.ts";
import { type Nokta, noktalar } from "../sim/street/isaret.ts";
import { CH } from "./buildings.ts";
import { wordWidth, write } from "./font.ts";
import type { Scene } from "./frame.ts";
import { OUT, Pix, dk, hex, lt } from "./pix.ts";
import { pic } from "./sprites.ts";

const WHITE = 0xffffff, STEEL = 0xb9b4d6, NIGHT = 0x1d1240;

/** The picture alone, on a plate of its colour with the corners off: seventeen by fifteen. */
export const isaretPic = (tur: Isaret): HTMLCanvasElement => pic(`isaret:${tur}`, () => rozet(tur));
function rozet(tur: Isaret): Pix {
  const k = hex(ISARET[tur].renk);
  return new Pix(17, 15).r(1, 0, 15, 15, WHITE).r(0, 1, 17, 13, WHITE).r(1, 1, 15, 13, k).r(1, 1, 15, 1, lt(k, 1.4)).r(1, 13, 15, 1, dk(k)).rows(2, 2, SEKIL[tur], { "#": WHITE });
}
/** The same as the address of a picture, for a button. */
const adres = new Map<string, string>();
export function isaretUrl(tur: Isaret): string {
  let u = adres.get(tur);
  if (!u) adres.set(tur, (u = isaretPic(tur).toDataURL()));
  return u;
}
/** The whole sign: the plate, and the word under it. */
const tabela = (tur: Isaret): HTMLCanvasElement => pic(`tabela:${tur}`, () => {
  const { yazi, renk } = ISARET[tur], k = hex(renk), w = Math.max(25, wordWidth(yazi) + 8) + 2, o = (w >> 1) - 9, g = new Pix(w, 33);
  g.r(1, 18, w - 2, 13, k).r(2, 19, w - 4, 11, NIGHT);
  g.put(rozet(tur), o, 2);
  write(g, (w - wordWidth(yazi)) >> 1, 20, yazi, WHITE);
  return g.r(2, 29, w - 4, 1, k).line(OUT, true);
});
const DIREK = 34;
const direk = (): HTMLCanvasElement => pic("tabela:direk", () => new Pix(9, DIREK + 2).r(3, 0, 3, DIREK, STEEL).r(3, 0, 1, DIREK, WHITE).r(5, 0, 1, DIREK, dk(STEEL)).r(1, DIREK - 3, 7, 3, dk(STEEL)).r(2, DIREK - 4, 5, 1, STEEL).line(OUT));
/** What stands where, worked out once for a street: the pole keeps off the walls, off what is built there and off the way in. */
let yer: { n: number; l: (Nokta & { px: number })[] } = { n: -1, l: [] };
function yerler(w: World): typeof yer.l {
  if (yer.n === HERE.n) return yer.l;
  const bos = (x: number, y: number): boolean => isOpen(Math.floor(x), Math.floor(y)) && !BUILDINGS.some((b) => x > b.x0 - 0.2 && x < b.x1 + 0.2 && y > b.y0 && y < b.y1) && !PROPS.some((p) => Math.abs(p.x + 0.5 - x) < 0.7 && Math.abs(p.y + 0.5 - y) < 0.8);
  yer = { n: HERE.n, l: noktalar(w).map((q) => ({ ...q, px: q.x + ([1.05, -1.05, 1.5, -1.5].find((d) => bos(q.x + d, q.y)) ?? 0) })) };
  return yer.l;
}
/** A street that is laid anew has its signs put up anew. */
export const tabelaSil = (): void => void (yer = { n: -1, l: [] });

/** Put just the obstructing board and pole behind a pedestrian crossing their footprint. */
export function behindWalker(px: number, y: number, width: number, walker?: [number, number]): boolean {
  return !!walker && Math.abs(walker[0] - px) < width / 2 + 8 && walker[1] >= y - DIREK - 33 && walker[1] <= y + 2;
}

export function drawStops(scene: Scene, w: World, indoors: boolean): void {
  const { X, Y, c, t, dark, seen, nodes, glows, mirrors, late, wet } = scene;
  const p = scene.f.showPlayer && !indoors ? scene.f.at("player", w.player.x, w.player.y) : undefined;
  const walker: [number, number] | undefined = p && [X(p[0]), Y(p[1])];
  for (const q of yerler(w)) {
    const x = X(q.x), y = Y(q.y), px = X(q.px), k = ISARET[q.tur].renk;
    if (!seen(px - 40, y - 80, 80 + Math.abs(px - x), 100)) continue;
    // where one stands: a broken ring that goes round
    if (q.tur !== "scooter") nodes.push({ d: 0, draw: () => {
      for (const [r, col, n] of [[15, "#130b1b", 40], [14, k, 40], [10, "#ffffff", 24]] as [number, string, number][]) {
        c.fillStyle = col;
        c.globalAlpha = col === "#ffffff" ? 0.55 : 0.95;
        for (let a = 0; a < n; a++) if (col !== k || (a + Math.floor(t / 160)) % 8 < 6) c.fillRect(x + Math.round(Math.cos((a / n) * 6.2832) * r) - 1, y + Math.round(Math.sin((a / n) * 6.2832) * r * 0.6), 2, 1);
      }
      c.globalAlpha = 1;
    } });
    const cv = tabela(q.tur), behind = behindWalker(px, y, cv.width, walker);
    const depth = (behind && p ? Math.min(p[1], q.y) : q.y) * CH - 1;
    nodes.push({ d: depth, draw: () => c.drawImage(direk(), px - 4, y - DIREK - 1) });
    if (dark > 0.08) {
      glows.push([px, y - DIREK - 14, 34, k, dark], [x, y, 26, k, dark * 0.8]);
      if (wet > 0) mirrors.push([px, y + 2, 12, 34, k, wet * dark * 0.8]);
    }
    if (!indoors) {
      const draw = () => c.drawImage(cv, px - (cv.width >> 1), y - DIREK - 32);
      if (behind) nodes.push({ d: depth, draw });
      else late.push(draw);
    }
  }
}
