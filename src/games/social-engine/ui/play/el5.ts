// The painter of the one small game that is about somebody else's heart (sim/play/el5.ts): two hands on a chest, seen from above whoever kneels there; how deep
// they are, where that has to be, and a line that crosses the middle a hundred and ten times a minute. It comes after the first screen (core/late.ts).
import type { Look } from "../../core/types.ts";
import { hash } from "../../core/rng.ts";
import { blend, dk, hex, lt } from "../../render/pix.ts";
import { MASAJ, type Masaj } from "../../sim/play/el5.ts";
import { TEN, label, r, uzuv, type Ressam } from "./ressam.ts";

type Ctx = CanvasRenderingContext2D;
const TENLER = ["#ffd9b8", "#f2bd92", "#d99a6c", "#b87448", "#8a5232"];
let ben: { ten: string; koyu: string; acik: string; kol: string } | null = null;
const css = (v: number): string => `#${v.toString(16).padStart(6, "0")}`;
/** The gauge at the side: how far down is how far down. */
const OLCU = { x: 146, y0: 12, y1: 62 };
const olcu = (d: number): number => OLCU.y0 + d * (OLCU.y1 - OLCU.y0);
const GOGUS: [number, number] = [74, 48];

/** One forearm from the edge of the picture to the chest, with its sleeve pushed up. */
function kol(c: Ctx, from: [number, number], to: [number, number]): void {
  const k = ben!,
    mid: [number, number] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  uzuv(c, from[0], from[1], to[0], to[1], 12, "#130b1b");
  uzuv(c, from[0], from[1], to[0], to[1], 10, k.koyu);
  uzuv(c, from[0] - 1, from[1] - 1, to[0] - 1, to[1] - 1, 7, k.ten);
  uzuv(c, from[0], from[1], mid[0], mid[1], 14, "#130b1b");
  uzuv(c, from[0], from[1], mid[0], mid[1], 12, k.kol);
}
export const masajRessam: Ressam = {
  kur: (w) => {
    const L: Look = w.player.look,
      t = TENLER[Math.max(0, Math.min(4, L.skin))];
    ben = { ten: t, koyu: css(dk(hex(t), 1.2)), acik: css(lt(hex(t), 1)), kol: "#4a5a9a" };
  },
  arka: (g) => {
    // the pavement at night, and the blue of a light that has not come yet
    const stone = hex("#4a4478");
    g.r(0, 0, 168, 88, stone);
    for (let y = 0, k = 0; y < 88; y += 11, k++) for (let x = (k % 2) * 11 - 11; x < 168; x += 22) {
      const v = hash(x + 30, y, 5);
      g.r(x, y, 21, 10, v < 0.3 ? lt(stone, 0.35) : v < 0.55 ? dk(stone, 0.35) : stone).r(x, y + 10, 22, 1, dk(stone, 1)).r(x + 21, y, 1, 11, dk(stone, 1));
    }
    for (let i = 0; i < 20; i++) g.r(0, i * 2, 168, 2, blend(stone, hex("#6a8cff"), 0.2 * (1 - i / 20)));
    // a coat somebody has folded, a bag, a cap that rolled away
    g.over(6, 75, 20, 2, (ink) => dk(ink, 1)).over(28, 76, 96, 2, (ink) => dk(ink, 1));
    g.r(4, 62, 20, 13, hex("#130b1b")).r(5, 63, 18, 11, hex("#8a4a5e")).r(5, 63, 18, 2, hex("#b0687c")).r(13, 65, 1, 9, hex("#5e2c40"));
    g.r(112, 68, 13, 9, hex("#130b1b")).r(113, 69, 11, 7, hex("#c89a4a")).r(116, 66, 5, 3, hex("#130b1b")).r(117, 67, 3, 2, hex("#4a4478"));
    // whoever lies there: a shirt that has been opened, shoulders, an arm on the ground at either side
    const shirt = hex("#c8d4f0"),
      vest = hex("#f2f4ff");
    g.r(26, 24, 96, 52, hex("#130b1b")).r(27, 25, 94, 50, shirt).r(27, 25, 94, 2, lt(shirt, 0.6)).r(27, 71, 94, 4, dk(shirt, 0.6));
    g.r(46, 25, 56, 50, vest).r(45, 25, 1, 50, dk(shirt, 1)).r(102, 25, 1, 50, dk(shirt, 1));
    for (const y of [32, 42, 52, 62]) g.r(41, y, 2, 2, dk(shirt, 1.4)).r(105, y, 2, 2, dk(shirt, 1.4));
    g.r(18, 30, 9, 40, hex("#130b1b")).r(19, 31, 8, 38, dk(shirt, 0.3)).r(121, 30, 9, 40, hex("#130b1b")).r(121, 31, 8, 38, dk(shirt, 0.3));
    g.r(64, 16, 20, 10, hex("#130b1b")).r(65, 16, 18, 10, hex("#d99a6c")).r(65, 23, 18, 3, dk(hex("#d99a6c"), 0.7));
    // the ribs under a vest, only just
    for (let i = 0; i < 4; i++) g.r(52, 36 + i * 8, 14, 1, dk(vest, 0.35)).r(82, 36 + i * 8, 14, 1, dk(vest, 0.35));
    // the gauge, its frame and its marks
    g.r(OLCU.x - 2, OLCU.y0 - 3, 17, OLCU.y1 - OLCU.y0 + 7, hex("#130b1b")).r(OLCU.x - 1, OLCU.y0 - 2, 15, OLCU.y1 - OLCU.y0 + 5, hex("#241c48"));
    // the beat, along the foot of the picture
    g.r(6, 80, 130, 7, hex("#130b1b")).r(7, 81, 128, 5, hex("#241c48"));
  },
  ciz: (c, s: Masaj, still) => {
    const y = Math.round(s.d * 9),
      [gx, gy] = GOGUS,
      in_ = s.d >= s.bant[0] && s.d <= s.bant[1];
    // the chest goes down round the hands
    for (let i = 3; i >= 1; i--) {
      c.globalAlpha = 0.1 + s.d * 0.16;
      r(c, gx - 9 - i * 4, gy - 5 - i * 3, 18 + i * 8, 10 + i * 6, "#2a2060");
    }
    c.globalAlpha = 1;
    // two arms, straight, out of the edge nearest to one; a hand on a hand
    kol(c, [gx - 26, 92], [gx - 4, gy + 6 + y * 0.4]);
    kol(c, [gx + 26, 92], [gx + 4, gy + 6 + y * 0.4]);
    const k = ben!,
      sq = s.d * 2;
    r(c, gx - 11 - sq / 2, gy - 8 + y * 0.3, 22 + sq, 17, "#130b1b");
    r(c, gx - 10 - sq / 2, gy - 7 + y * 0.3, 20 + sq, 15, k.koyu);
    r(c, gx - 10 - sq / 2, gy - 7 + y * 0.3, 20 + sq, 10, k.ten);
    for (let i = 0; i < 4; i++) {
      r(c, gx - 8 + i * 5, gy - 11 + y * 0.3, 4, 6, "#130b1b");
      r(c, gx - 7 + i * 5, gy - 10 + y * 0.3, 3, 6, k.ten);
      r(c, gx - 7 + i * 5, gy - 10 + y * 0.3, 3, 1, k.acik);
    }
    // the gauge: a band that has to be reached, and where one is
    const a = olcu(s.bant[0]),
      b = olcu(s.bant[1]);
    r(c, OLCU.x, a, 13, b - a, in_ ? TEN.yesil : "#3a8a6a");
    r(c, OLCU.x, OLCU.y0 - 1, 13, 1, "#8a84c0");
    r(c, OLCU.x, OLCU.y0, 13, olcu(s.d) - OLCU.y0, in_ ? "#ffffff" : s.d > s.bant[1] ? TEN.pembe : TEN.mavi);
    r(c, OLCU.x - 2, a, 2, 1, TEN.yesil);
    r(c, OLCU.x - 2, b, 2, 1, TEN.yesil);
    // the beat: a mark in the middle, and lines that come to it from the right
    const ph = (s.t % MASAJ.vurus) / MASAJ.vurus;
    for (let i = -2; i <= 2; i++) {
      const x = 71 + (i + 1 - ph) * 26,
        near = Math.abs(x - 71) < 3;
      if (x > 8 && x < 134 && !still) r(c, x - 1, 82, 2, 3, near ? "#ffffff" : TEN.sari);
    }
    r(c, 69, 79, 1, 9, TEN.pembe);
    r(c, 73, 79, 1, 9, TEN.pembe);
    // thirty of them, each as good as it was
    for (let i = 0; i < MASAJ.adet; i++) {
      const q = s.basi[i];
      r(c, 5 + (i % 10) * 3, 6 + Math.floor(i / 10) * 4, 2, 3, !q ? "#2a2350" : i === s.basi.length - 1 && s.tut ? "#ffffff" : q[3] > 0.84 ? TEN.yesil : q[3] > 0.55 ? TEN.sari : TEN.pembe);
    }
  },
  yaz: (c, s: Masaj, k, px) => {
    c.textAlign = "center";
    const [, t, m] = s.son;
    if (t && s.t - m < 0.9) label(c, t, 74 * k, 13 * k, px, s.son[0] === 2 ? TEN.yesil : s.son[0] ? TEN.sari : TEN.pembe);
    c.textAlign = "left";
    label(c, `${s.basi.length}/${MASAJ.adet}`, 5 * k, 27 * k, px * 0.86, TEN.krem);
    c.textAlign = "right";
    label(c, "5-6 cm", 142 * k, (olcu((s.bant[0] + s.bant[1]) / 2) + 2) * k, px * 0.8, TEN.yesil);
    c.textAlign = "left";
  },
  say: (s: Masaj) => (s.basi.length >= MASAJ.adet ? "Otuz. Siren sesi yaklaşıyor…" : s.son[1] || "Kollar dik, eller üst üste."),
};
