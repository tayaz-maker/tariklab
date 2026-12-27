// The picture at the head of the page of a quarter's one property (sim/money/ozel.ts): the thing itself, as it stands in the street, with a board, a
// ladder or a string of lamps before it. Daramcık's is seen from within: the half of the bath-house that nobody has been into for thirty years.
import type { World } from "../../core/types.ts";
import { hash, hashStr } from "../../core/rng.ts";
import { minuteOf, todOf } from "../../core/time.ts";
import { FIRST } from "../../world/district.ts";
import { burasi } from "../../sim/yer.ts";
import { benimki, mulkOf } from "../../sim/money/ozel.ts";
import { Pix, blend, dk, hex, lt, type Ink } from "../../render/pix.ts";
import { write } from "../../render/font.ts";
import { PH as H, PW as W, backdrop, keep, stamp } from "../scene.ts";
import { disari, hale, saatOf, type Ekip, type Sahne } from "../play/mekan.ts";

const c = hex;
/** The locked half: a dome with holes in it, a stone in the middle, basins along the wall. `usta`: how much of it has been put right. */
function kubbe(g: Pix, e: Ekip, usta: number, gece: boolean): Sahne {
  const tas = (k: string): Ink => (usta >= 3 ? c(k) : blend(c(k), c("#4a4452"), usta ? 0.22 : 0.46)), duvar = tas("#d8cdbc"), koyu = tas("#a99c8c");
  g.r(0, 0, W, H, duvar);
  for (let y = 0; y < 46; y++) for (let x = 0; x < W; x++) {
    const u = (x - W / 2) / 92, v = (y - 46) / 46, r = u * u + v * v;
    if (r < 1) g.p(x, y, blend(duvar, c("#6a5f70"), Math.max(0, 0.62 - r * 0.5) * (0.8 + 0.2 * hash(x >> 1, y >> 1, 5))));
    else g.p(x, y, blend(duvar, koyu, 0.4));
  }
  // the holes in the dome, in two rings, and the light that comes down through them
  const renk = (i: number): Ink => (gece ? c("#9ab4ff") : usta > 1 ? c(["#fff2b8", "#ffb8d8", "#b8ecff"][i % 3]) : c("#fff2b8")), guc = usta > 1 ? 0.38 : 0.17;
  for (let i = 0; i < 12; i++) {
    const a = Math.PI * (0.12 + 0.76 * ((i % 6) / 5)), ic = i < 6, isik = renk(i), x = Math.round(W / 2 - Math.cos(a) * (ic ? 58 : 34)), y = Math.round(40 - Math.sin(a) * (ic ? 33 : 22));
    for (let k = 0; k < 56 - y * 0.2; k++) {
      const px = x + Math.round(k * 0.22), py = y + k;
      for (let d = -2; d <= 2; d++) if (py < H && px + d >= 0 && px + d < W && (d * d < 4 || (k + d) % 2)) g.p(px + d, py, blend(g.d[py * W + px + d], isik, guc * (1 - k / 90)));
    }
    g.e(x, y, 2, 2, usta > 1 || i % 3 ? isik : c("#2a2436"));
  }
  // a band of tiles under the dome, once the lamps are lit
  g.r(0, 28, W, 5, usta > 1 ? tas("#2f8f94") : koyu);
  if (usta > 1) for (let x = 0; x < W; x += 6) g.r(x, 29, 3, 3, c((x / 6) % 2 ? "#ffd86a" : "#ff8ab8")).p(x + 4, 30, c("#d8f6ff"));
  g.r(0, 46, W, 24, tas("#c4b8a6"));
  for (let y = 48; y < H; y += 6) for (let x = (y % 12) - 6; x < W; x += 18) g.r(x, y, 17, 1, koyu);
  // the basins and their taps
  for (const x of [14, 146]) {
    g.r(x - 2, 34, 22, 2, koyu).r(x, 40, 18, 9, tas("#ece4d6")).r(x + 1, 41, 16, 1, lt(tas("#ece4d6"), 1)).r(x + 8, 32, 2, 5, c("#c8963c")).r(x + 6, 35, 6, 1, c("#c8963c"));
    if (usta) g.r(x + 9, 37, 1, 5, c("#aee6f4")).r(x + 3, 41, 12, 2, c("#8ad0e4"));
  }
  // the stone in the middle
  g.r(52, 52, 72, 3, tas("#f4eee2")).r(48, 55, 80, 5, tas("#e6dccb")).r(48, 60, 80, 1, dk(tas("#e6dccb"), 1.6)).r(54, 61, 68, 4, tas("#b8aa98"));
  if (usta >= 3) for (let i = 0; i < 9; i++) g.r(54 + i * 8, 53, 4, 1, c(i % 2 ? "#c23a5a" : "#2f9a94"));
  if (!usta) {
    // cobwebs, a slipper, fallen plaster
    for (const [x, s] of [[2, 1], [W - 3, -1]] as const) for (let k = 0; k < 14; k++) g.p(x + s * k, 2 + ((k * k) >> 4), c("#e8e4ee")).p(x + s * ((k * k) >> 4), 2 + k, c("#e8e4ee")).p(x + s * (k >> 1), 2 + k - (k >> 1), c("#cfc8d8"));
    for (let i = 0; i < 16; i++) g.r(20 + ((i * 37) % 130), 62 + (i % 3) * 2, 2 + (i % 3), 1, koyu);
    g.r(38, 63, 6, 2, c("#8a5a3a")).r(39, 61, 3, 2, c("#5a3a2c"));
  } else for (let i = 0; i < 7; i++) hale(g, 20 + i * 23, 44 + ((i * 7) % 12), 14, c("#ffffff"), usta >= 2 ? 0.13 : 0.08);
  return { kisiler: [...(e.halk[0] ? [[e.halk[0], 136, 67, { dir: 2, pose: "talk", flip: true }] as Sahne["kisiler"][number]] : []), [e.ben, 38, 67, { dir: 2, pose: "idle" }]] };
}
/** What stands before it: a board, a ladder with cones, or lamps on a string. */
function onunde(g: Pix, hal: 0 | 1 | 2, t: string): void {
  if (!hal) {
    g.r(118, 52, 2, 16, c("#6a4632")).r(154, 52, 2, 16, c("#6a4632")).r(112, 42, 50, 13, c("#4a3040")).r(113, 43, 48, 11, c("#fff6e4"));
    write(g, 116, 46, "SATILIK", c("#c23a5a"));
  } else if (hal === 1) {
    g.r(122, 18, 2, 50, c("#8a5a3a")).r(136, 18, 2, 50, c("#8a5a3a"));
    for (let y = 24; y < 66; y += 7) g.r(122, y, 16, 1, c("#c89a6a"));
    for (const x of [106, 146]) g.r(x - 2, 66, 12, 2, c("#4a3040")).r(x, 60, 8, 6, c("#ff8a3a")).r(x + 1, 57, 6, 3, c("#fff6e4")).r(x + 2, 52, 4, 5, c("#ff8a3a"));
  } else {
    for (let x = 4; x < W - 4; x++) g.p(x, 1 + Math.round(Math.sin((x / W) * Math.PI * 3) ** 2 * 3), c("#2b2036"));
    for (let i = 0; i < 15; i++) {
      const x = 9 + i * 11, y = 2 + Math.round(Math.sin((x / W) * Math.PI * 3) ** 2 * 3), k = c(["#ffe08a", "#ff9ad5", "#9ae8ff"][i % 3]);
      g.r(x - 1, y, 3, 3, k);
      if (t !== "gun") hale(g, x, y + 1, 9, k, 0.34);
    }
  }
}
export function ozelPic(w: World, id: string): string {
  const semt = burasi(w), q = mulkOf(semt), m = minuteOf(w);
  if (!q || id !== `ozel:${q.id}`) return "";
  const x = benimki(w, q.id), t = saatOf(todOf(m)), hal = !x ? 0 : x.is || !x.usta ? 1 : 2, n = w.npcs.find((k) => k.id === q.bakan && !k.hidden), ben = w.player.look,
    e: Ekip = { ben, halk: x && n ? [n.look] : [], sise: 0, konuk: false, tohum: hashStr(q.id) % 997 };
  return `<img class="masa" alt="" src="${keep(`oz|${q.id}|${t}|${hal}|${x?.usta ?? 0}|${e.halk.length}|${Object.values(ben).join()}`, () => {
    const g = new Pix(W, H), s = semt === FIRST ? kubbe(g, e, x?.usta ?? 0, t === "gece") : disari(g, e, { tur: "atolye", yer: q.yer, yakin: true, benim: !!x }, t);
    if (semt !== FIRST || hal < 2) onunde(g, hal, t);
    const cv = backdrop(g), k = cv.getContext("2d")!;
    for (const [look, kx, ayak, o] of s.kisiler) stamp(k, look, kx, ayak, o);
    return cv;
  })}" />`;
}
