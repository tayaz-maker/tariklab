// How three more of the small games look (sim/play/el6.ts has their rules, ui/play/el.ts the page they stand on): two needles with a row growing between them in
// front of a lamp, a street through the glass of an old camera, a green table seen from above. It comes after the first screen (core/late.ts).
import { hash } from "../../core/rng.ts";
import type { Look } from "../../core/types.ts";
import { faceLook } from "../../render/folk.ts";
import { blend, dk, hex, lt } from "../../render/pix.ts";
import { ILMEK, KARE, RAKET, gecis, kareDeger, netlik, type Ilmek, type Kare, type Raket } from "../../sim/play/el6.ts";
import { pul } from "./el3.ts";
import { TEN, bas, label, r, uzuv, type Ressam } from "./ressam.ts";

type Ctx = CanvasRenderingContext2D;
const TENLER = ["#ffd9b8", "#f2bd92", "#d99a6c", "#b87448", "#8a5232"];
const css = (v: number): string => `#${v.toString(16).padStart(6, "0")}`;

// ---- two needles ----------------------------------------------------------------------------------------------------------------------------------------------------------
let eller: { ten: string; koyu: string; kol: string; yun: string; ters: string; golge: string } = { ten: TENLER[1], koyu: "#b98a68", kol: "#4a5a9a", yun: "#e0607a", ters: "#a83a58", golge: "#7a2440" };
const YUNLER = ["#e0607a", "#4fae9a", "#e8b04a", "#6a7af0", "#c77dff", "#f08a5a"];
/** Where a stitch of a row hangs: the last row on the needle, the ones before it under it. */
const ILM = { x0: 45, en: 4, y: 40, boy: 6 };
export const ilmekRessam: Ressam = {
  kur: (w) => {
    const L: Look = w.player.look,
      t = TENLER[Math.max(0, Math.min(4, L.skin))],
      y = YUNLER[Math.floor(hash(w.seed, w.player.done.orgu ?? 0, 6151) * YUNLER.length)];
    eller = { ten: t, koyu: css(dk(hex(t), 1.2)), kol: "#4a5a9a", yun: y, ters: css(dk(hex(y), 1)), golge: css(dk(hex(y), 2)) };
  },
  arka: (g) => {
    // an armchair in the evening: its arms at either side, a lamp behind, a basket with what is left of the wool
    const wall = hex("#3a2a5e"),
      cloth = hex("#7a4a72");
    g.r(0, 0, 168, 84, wall);
    for (let y = 0; y < 84; y += 4) for (let x = (y / 4) % 2 ? 6 : 0; x < 168; x += 12) g.r(x, y, 2, 1, dk(wall, 0.5));
    for (let i = 0; i < 26; i++) g.e(146, 14, 62 - i * 2.1, 40 - i * 1.4, blend(wall, hex("#ffcf7a"), i * 0.013));
    g.r(139, 2, 15, 12, hex("#120a24")).r(140, 3, 13, 10, hex("#ffe09a")).r(140, 3, 13, 2, hex("#fff6d8")).r(145, 14, 3, 14, hex("#120a24"));
    g.r(150, 5, 3, 8, hex("#edb672")).r(151, 14, 1, 6, hex("#d49c52")).r(150, 20, 3, 2, hex("#ffce78"));
    g.r(0, 34, 20, 50, hex("#120a24")).r(0, 35, 19, 49, cloth).r(0, 35, 19, 3, lt(cloth, 0.8)).r(148, 34, 20, 50, hex("#120a24")).r(149, 35, 19, 49, cloth).r(149, 35, 19, 3, lt(cloth, 0.8));
    for (let i = 0; i < 9; i++) g.r(3 + (i % 3) * 5, 44 + Math.floor(i / 3) * 12, 2, 2, dk(cloth, 0.8)).r(152 + (i % 3) * 5, 44 + Math.floor(i / 3) * 12, 2, 2, dk(cloth, 0.8));
    g.r(20, 58, 128, 26, hex("#2a2050"));
  },
  ciz: (c, s: Ilmek, still) => {
    const row = Math.min(3, Math.floor(s.n / ILMEK.en)),
      col = s.n - row * ILMEK.en,
      bob = still ? 0 : Math.round(Math.sin(s.t * 6) * 0.6),
      push = s.t - s.son[0] < 0.14 ? 2 : 0;
    // what is done hangs down from the needle, row under row, and grows by itself as wool does: a border that can be read
    const top = ILM.y + 5;
    r(c, ILM.x0 - 2, top - 1, ILMEK.en * ILM.en + 3, 32, "#130b1b");
    r(c, ILM.x0 - 1, top, ILMEK.en * ILM.en + 1, 30, eller.golge);
    for (let j = 0; j < 5; j++) {
      const q = row - 1 - j;
      for (let i = 0; i < ILMEK.en; i++) {
        const k = q * ILMEK.en + i,
          x = ILM.x0 + i * ILM.en,
          y = top + j * ILM.boy,
          ters = q < 0 ? (i + q) % 4 === 0 : s.sira[k] === 1,
          ok = q < 0 || s.oldu[k] === 1;
        if (!ok) {
          r(c, x + 1, y + 1, 2, 4, "#fff2d0");
          continue;
        }
        if (ters) {
          r(c, x, y + 1, 4, 2, eller.ters);
          r(c, x, y + 4, 4, 1, eller.ters);
        } else {
          r(c, x, y, 1, 4, eller.yun);
          r(c, x + 1, y + 2, 1, 3, eller.yun);
          r(c, x + 2, y + 2, 1, 3, eller.yun);
          r(c, x + 3, y, 1, 4, eller.yun);
        }
      }
    }
    // the needle that carries this row, the one that comes for the next stitch
    uzuv(c, 14, ILM.y + 2 + bob, 132, ILM.y + 2 + bob, 3, "#130b1b");
    uzuv(c, 14, ILM.y + 2 + bob, 132, ILM.y + 2 + bob, 1, "#e8dcc0");
    const x = ILM.x0 + col * ILM.en + 2;
    uzuv(c, 150, 66, x + 3 - push, ILM.y - 1 + bob, 4, "#130b1b");
    uzuv(c, 150, 66, x + 3 - push, ILM.y - 1 + bob, 2, "#f4ead0");
    for (let i = 0; i < ILMEK.en; i++) {
      const k = row * ILMEK.en + i,
        xx = ILM.x0 + i * ILM.en;
      if (k < s.n) r(c, xx, ILM.y + bob, 3, 5, s.oldu[k] ? eller.yun : "#fff2d0");
      else r(c, xx + 1, ILM.y + 1 + bob, 1, 3, eller.golge);
    }
    // two hands
    for (const [hx, hy, f] of [[22, 46, 1], [140, 58, -1]] as [number, number, number][]) {
      uzuv(c, hx - f * 22, hy + 34, hx - f * 4, hy + 6, 14, "#130b1b");
      uzuv(c, hx - f * 22, hy + 34, hx - f * 4, hy + 6, 12, eller.kol);
      r(c, hx - 9, hy - 7 + bob, 18, 15, "#130b1b");
      r(c, hx - 8, hy - 6 + bob, 16, 13, eller.ten);
      for (let i = 0; i < 3; i++) r(c, hx - 8 + (f > 0 ? 5 : 0), hy - 3 + i * 3 + bob, 11, 1, eller.koyu);
    }
    // the pattern: what comes now, large; and the four after it
    const say = (i: number, xx: number, yy: number, big: boolean): void => {
      const q = s.sira[s.n + i];
      if (q === undefined) return;
      const w = big ? 17 : 9,
        ink = q ? TEN.mavi : TEN.sari;
      r(c, xx - 1, yy - 1, w + 2, w + 2, "#130b1b");
      r(c, xx, yy, w, w, big ? "#fff2d0" : "#c8bce8");
      if (q) {
        r(c, xx + 2, yy + Math.floor(w / 2) - (big ? 1 : 0), w - 4, big ? 3 : 1, big ? "#1f6a8a" : "#2a4a7a");
      } else {
        const h = Math.floor((w - 4) / 2);
        for (let d = 0; d <= h; d++) {
          r(c, xx + 2 + d, yy + 3 + d * (big ? 1.4 : 1), big ? 3 : 1, big ? 3 : 1, big ? "#a03a5a" : "#7a2a4a");
          r(c, xx + w - (big ? 5 : 3) - d, yy + 3 + d * (big ? 1.4 : 1), big ? 3 : 1, big ? 3 : 1, big ? "#a03a5a" : "#7a2a4a");
        }
      }
      if (big) r(c, xx, yy + w + 2, w, 2, ink);
    };
    say(0, 58, 8, true);
    for (let i = 1; i < 5; i++) say(i, 70 + i * 13, 12, false);
    // seconds that are left, as a thread that is wound up
    r(c, 4, 80, 160, 3, "#130b1b");
    r(c, 5, 81, 158 * Math.max(0, 1 - s.t / ILMEK.sure), 1, eller.yun);
  },
  yaz: (c, s: Ilmek, k, px) => {
    c.textAlign = "left";
    label(c, `${s.oldu.filter(Boolean).length} ilmek`, 5 * k, 13 * k, px * 0.9, TEN.krem);
    const q = s.sira[s.n];
    if (q !== undefined) {
      c.textAlign = "right";
      label(c, q ? "ters" : "düz", 54 * k, 21 * k, px, q ? TEN.mavi : TEN.sari);
      c.textAlign = "left";
    }
    if (s.t < s.bekle) {
      c.textAlign = "center";
      label(c, "kaçtı, geri al", 84 * k, 36 * k, px, TEN.pembe);
      c.textAlign = "left";
    }
  },
  say: (s: Ilmek) => (s.t < s.bekle ? "Bir ilmek kaçtı; geri alıyorsun." : s.n >= s.sira.length ? "Dört sıra bitti." : s.oldu.length > 8 && s.oldu.slice(-8).every(Boolean) ? "Eller kendi biliyor artık." : "V düz, çizgi ters."),
};

// ---- a finder ------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Who goes by: a tram, a gull, a cat, somebody with an umbrella. */
const GECEN: ((c: Ctx, x: number, y: number, f: number, t: number) => void)[] = [
  (c, x, y) => {
    r(c, x - 17, y - 11, 34, 19, "#130b1b");
    r(c, x - 16, y - 10, 32, 17, "#e0465a");
    r(c, x - 16, y - 2, 32, 2, "#fff2d0");
    for (let i = 0; i < 5; i++) r(c, x - 14 + i * 6, y - 8, 4, 5, "#ffe9a0");
    r(c, x - 15, y + 7, 30, 1, "#5a1a2a");
    r(c, x - 1, y - 14, 2, 3, "#130b1b");
  },
  (c, x, y, f, t) => {
    const u = Math.sin(t * 9) > 0 ? -4 : 3;
    uzuv(c, x - 13, y + u, x, y, 3, "#130b1b");
    uzuv(c, x + 13, y + u, x, y, 3, "#130b1b");
    uzuv(c, x - 12, y + u, x, y, 2, "#dfe6ff");
    uzuv(c, x + 12, y + u, x, y, 2, "#dfe6ff");
    r(c, x - 4, y - 2, 9, 5, "#130b1b");
    r(c, x - 3, y - 1, 7, 3, "#ffffff");
    r(c, x + (f > 0 ? 4 : -6), y - 1, 3, 2, "#ffb02e");
  },
  (c, x, y, f, t) => {
    const u = Math.floor(t * 7) % 2;
    r(c, x - 9, y - 4, 18, 8, "#130b1b");
    r(c, x - 8, y - 3, 16, 6, "#f0a048");
    for (let i = 0; i < 3; i++) r(c, x - 5 + i * 4, y - 3, 1, 6, "#b8682a");
    r(c, x + (f > 0 ? 7 : -13), y - 8, 7, 7, "#130b1b");
    r(c, x + (f > 0 ? 8 : -12), y - 7, 5, 5, "#f0a048");
    r(c, x + (f > 0 ? 8 : -12), y - 9, 1, 2, "#f0a048");
    r(c, x + (f > 0 ? 12 : -8), y - 9, 1, 2, "#f0a048");
    r(c, x - 7 + u, y + 4, 2, 3, "#130b1b");
    r(c, x + 5 - u, y + 4, 2, 3, "#130b1b");
    uzuv(c, x - f * 9, y - 1, x - f * 15, y - 8 + u, 2, "#f0a048");
  },
  (c, x, y, f, t) => {
    const u = Math.floor(t * 5) % 2;
    pul(c, x, y - 6, 11, "#130b1b");
    pul(c, x, y - 6, 10, "#4a7af0");
    for (let i = 0; i < 4; i++) uzuv(c, x, y - 6, x + Math.cos(i * 0.785) * 9, y - 6 + Math.sin(i * 0.785) * 9, 1, "#2a4ab0");
    for (let i = 0; i < 4; i++) uzuv(c, x, y - 6, x - Math.cos(i * 0.785) * 9, y - 6 - Math.sin(i * 0.785) * 9, 1, "#2a4ab0");
    r(c, x - 1, y - 7, 2, 2, "#fff2d0");
    r(c, x - 4 + u * 2 * f, y + 5, 3, 4, "#130b1b");
    r(c, x + 1 - u * 2 * f, y + 5, 3, 4, "#130b1b");
  },
];
export const kareRessam: Ressam = {
  arka: (g) => {
    // a street, seen from where one stands: stones, a kerb, two lamps and what they throw down
    const road = hex("#332a66"),
      walk = hex("#5a4f92");
    g.r(0, 0, 168, 88, walk);
    for (let y = 0; y < 20; y += 5) for (let x = (y / 5) % 2 ? 0 : -6; x < 168; x += 12) g.r(x, y, 11, 4, hash(x + 20, y, 3) < 0.3 ? lt(walk, 0.4) : hash(x + 20, y, 3) > 0.8 ? dk(walk, 0.4) : walk).r(x, y + 4, 12, 1, dk(walk, 0.9));
    g.r(0, 20, 168, 2, hex("#c8bce8")).r(0, 22, 168, 44, road).r(0, 66, 168, 2, hex("#c8bce8"));
    for (let i = 0; i < 90; i++) g.r(Math.floor(hash(i, 11) * 168), 24 + Math.floor(hash(i, 13) * 40), 2, 1, i % 3 ? dk(road, 0.4) : lt(road, 0.4));
    for (const y of [38, 50]) g.r(0, y, 168, 1, hex("#8f86c8")).r(0, y + 1, 168, 1, dk(road, 0.8));
    // Leave the focusing frame clear. The shop lights tint the tracks and kerb instead of painting over them.
    for (const [x, ink] of [[28, "#ff4fa3"], [132, "#4fe3e0"]] as const) {
      const neon = hex(ink);
      g.r(x - 26, 0, 52, 14, hex("#1c1330")).r(x - 24, 0, 48, 12, dk(neon, 2.7));
      for (let i = -21; i < 24; i += 8) {
        g.r(x + i, 1, 6, 9, dk(neon, 1.2)).r(x + i, 2, 1, 5, lt(neon));
        g.r(x + i, 8 - (i & 2), 6, 3, hex("#483269")).p(x + i + 2, 8, hex("#ffd07a"));
      }
      g.r(x - 26, 11, 52, 2, neon).r(x - 22, 11, 42, 1, lt(neon, 4));
      g.over(x - 28, 8, 56, 48, (base, u, v) => blend(base, neon, Math.max(0, 0.52 - Math.abs(u - x) * 0.018 - Math.abs(v - 14) * 0.011)));
      for (let i = 0; i < 26; i++) {
        const u = x + Math.floor(hash(x, i) * 30) - 15, y = 23 + Math.floor(hash(i, x) * 39);
        g.r(u, y, 1 + (i % 6), 1, blend(road, neon, 0.83 - (y - 23) * 0.012));
      }
      for (const u of [x - 20, x + 18]) g.r(u, 4, 2, 14, hex("#211b3b")).r(u - 2, 4, 6, 5, neon).r(u - 1, 5, 4, 3, hex("#fff8bd"));
    }
    for (let y = 26; y < 66; y += 7) g.r(44, y, 8, 4, hex("#bdb5bc"));
    for (let y = 68; y < 88; y += 5) for (let x = (y % 2) * 6 - 6; x < 168; x += 12) g.r(x, y, 11, 4, hash(x + 20, y, 5) < 0.3 ? lt(walk, 0.4) : walk).r(x, y + 4, 12, 1, dk(walk, 0.9));
  },
  ciz: (c, s: Kare, still) => {
    const w = gecis(s),
      n = netlik(s, s.t),
      { x0, x1, y0, y1 } = KARE,
      cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2;
    if (w) {
      // out of focus it is seen three times
      const off = Math.round(n * 4);
      if (off) {
        c.globalAlpha = 0.34;
        GECEN[w.ne](c, w.x - off, w.y, w.yon, still ? 0 : s.t);
        GECEN[w.ne](c, w.x + off, w.y, w.yon, still ? 0 : s.t);
        c.globalAlpha = 0.62;
      }
      GECEN[w.ne](c, w.x, w.y, w.yon, still ? 0 : s.t);
      c.globalAlpha = 1;
    }
    // everything that will not be on the film
    c.globalAlpha = 0.35;
    r(c, 0, 0, 168, y0, "#120a34");
    r(c, 0, y1, 168, 88 - y1, "#120a34");
    r(c, 0, y0, x0, y1 - y0, "#120a34");
    r(c, x1, y0, 168 - x1, y1 - y0, "#120a34");
    c.globalAlpha = 1;
    const v = kareDeger(s),
      ink = v > 0.72 ? TEN.yesil : v > 0.44 ? TEN.sari : TEN.krem;
    for (const [x, y, a, b] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]] as [number, number, number, number][]) {
      r(c, a > 0 ? x : x - 11, b > 0 ? y : y - 2, 11, 2, ink);
      r(c, a > 0 ? x : x - 2, b > 0 ? y : y - 11, 2, 11, ink);
    }
    // the split in the middle of the glass: its halves meet when it is sharp
    const d = n * 9;
    r(c, cx - 8 - d, cy - 1, 7, 2, ink);
    r(c, cx + 2 + d, cy - 1, 7, 2, ink);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 6.2832;
      r(c, cx + Math.cos(a) * (12 + d), cy + Math.sin(a) * (9 + d * 0.8), 1, 1, ink);
    }
    // three frames of film, along the foot
    for (let i = 0; i < KARE.film; i++) {
      const x = 57 + i * 19,
        q = s.cek[i];
      r(c, x, 73, 17, 12, "#130b1b");
      for (let j = 0; j < 4; j++) {
        r(c, x + 2 + j * 4, 74, 2, 1, "#5a4a86");
        r(c, x + 2 + j * 4, 83, 2, 1, "#5a4a86");
      }
      r(c, x + 1, 76, 15, 6, !q ? "#3a2f6a" : q[0] > 0.72 ? TEN.yesil : q[0] > 0.44 ? TEN.sari : TEN.pembe);
    }
    // The blades close briefly at the edges. The scene never flashes white.
    const son = s.cek.at(-1)?.[1] ?? -9;
    if (s.t - son < 0.24 && !still) {
      const h = Math.round(10 * Math.sin((s.t - son) * Math.PI / 0.24));
      for (const y of [y0 + 2, y1 - h - 2]) r(c, x0 + 2, y, x1 - x0 - 4, h, "#120a34");
    }
  },
  yaz: (c, s: Kare, k, px) => {
    c.textAlign = "center";
    const q = s.cek.at(-1);
    if (q && s.t - q[1] < 0.8) label(c, q[0] > 0.72 ? "Tamam!" : q[0] > 0.44 ? "Fena değil" : "Kaçtı", 84 * k, 15 * k, px, q[0] > 0.72 ? TEN.yesil : q[0] > 0.44 ? TEN.sari : TEN.pembe);
    c.textAlign = "left";
    label(c, `${s.film} kare`, 5 * k, 82 * k, px * 0.9, TEN.krem);
  },
  say: (s: Kare) => (!s.film ? "Film bitti." : gecis(s) ? (kareDeger(s) > 0.66 ? "Şimdi!" : "Geliyor…") : "Bekle. Sokak kendi gelir."),
};

// ---- a green table -----------------------------------------------------------------------------------------------------------------------------------------------------------
let karsi: { ben: HTMLCanvasElement; o: HTMLCanvasElement; ad: string; tenB: string; tenO: string } | null = null;
export const raketRessam: Ressam = {
  kur: (w, o) => {
    const L = o.karsi ? faceLook(o.karsi.id, o.karsi.look) : w.npcs[0].look;
    karsi = { ben: bas(w.player.look), o: bas(L), ad: o.karsi?.ad ?? o.ad, tenB: TENLER[Math.max(0, Math.min(4, w.player.look.skin))], tenO: TENLER[Math.max(0, Math.min(4, L.skin))] };
  },
  arka: (g) => {
    // concrete under the planes of a yard, with a table of concrete on it: it has stood there for longer than anybody
    const yard = hex("#4a4078"),
      top = hex("#2a8a78"),
      { x0, x1, y0, y1 } = RAKET;
    g.r(0, 0, 168, 84, yard);
    for (let i = 0; i < 130; i++) g.r(Math.floor(hash(i, 21) * 168), Math.floor(hash(i, 23) * 84), 1 + (i % 3), 1, i % 2 ? dk(yard, 0.4) : lt(yard, 0.4));
    for (let i = 0; i < 9; i++) {
      const x = Math.floor(hash(i, 25) * 160),
        y = Math.floor(hash(i, 27) * 78);
      g.r(x, y, 3, 2, hex(i % 2 ? "#e0903a" : "#c8602a")).p(x + 3, y + 1, hex("#8a4020"));
    }
    g.r(x0 - 4, y0 - 2, x1 - x0 + 10, y1 - y0 + 8, dk(yard, 1.4));
    g.r(x0 - 3, y0 - 3, x1 - x0 + 6, y1 - y0 + 6, hex("#130b1b")).r(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4, hex("#e8f4ec")).r(x0, y0, x1 - x0, y1 - y0, top);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (hash(x, y, 9) < 0.07) g.p(x, y, hash(x, y, 11) < 0.5 ? dk(top, 0.35) : lt(top, 0.35));
    g.r(x0, (y0 + y1) / 2, x1 - x0, 1, hex("#bfe8d8"));
    g.r(x0, y0, x1 - x0, 1, lt(top, 0.5)).r(x0, y1 - 1, x1 - x0, 1, dk(top, 0.8));
    // somebody has cut two letters into it, with a key
    g.r(118, 62, 1, 5, dk(top, 1.2)).r(119, 62, 2, 1, dk(top, 1.2)).r(119, 64, 2, 1, dk(top, 1.2)).r(123, 62, 1, 5, dk(top, 1.2)).r(126, 62, 1, 5, dk(top, 1.2)).r(124, 63, 2, 1, dk(top, 1.2));
    // the net, and its shadow
    g.r(86, y0 - 5, 3, y1 - y0 + 10, dk(top, 1.1)).r(82, y0 - 6, 4, y1 - y0 + 12, hex("#130b1b")).r(83, y0 - 5, 2, y1 - y0 + 10, hex("#f4f4ff"));
    for (let y = y0 - 4; y < y1 + 5; y += 2) g.p(84, y, hex("#9a94c8"));
  },
  ciz: (c, s: Raket, still) => {
    const q = karsi!,
      { x0, x1 } = RAKET,
      kol = RAKET.kol + s.el * 0.35;
    // whoever plays, at either end: a head from above the shoulder of the picture, an arm, a bat
    c.save();
    c.globalAlpha = 0.92;
    c.drawImage(q.ben, 0, 0, q.ben.width, q.ben.height, -8, Math.round(s.ben - 30), 24, 24);
    c.translate(168, 0);
    c.scale(-1, 1);
    c.drawImage(q.o, 0, 0, q.o.width, q.o.height, -8, Math.round(s.o - 30), 24, 24);
    c.restore();
    uzuv(c, 2, s.ben + 8, x0 - 3, s.ben + 1, 5, "#130b1b");
    uzuv(c, 2, s.ben + 8, x0 - 3, s.ben + 1, 3, q.tenB);
    uzuv(c, 166, s.o + 8, x1 + 3, s.o + 1, 5, "#130b1b");
    uzuv(c, 166, s.o + 8, x1 + 3, s.o + 1, 3, q.tenO);
    for (const [x, y, k, ink] of [[x0 - 1, s.ben, kol, "#ff4f5e"], [x1 + 1, s.o, RAKET.kol, "#4a7af0"]] as [number, number, number, string][]) {
      r(c, x - 2, y - k, 5, k * 2, "#130b1b");
      r(c, x - 1, y - k + 1, 3, k * 2 - 2, ink);
      r(c, x - 1, y - k + 1, 1, k * 2 - 2, "#ffffff");
    }
    const b = s.top;
    if (b) {
      if (!still) for (let i = 3; i >= 1; i--) {
        c.globalAlpha = 0.13 * (4 - i);
        pul(c, b.x - b.vx * 0.016 * i, b.y - b.vy * 0.016 * i, 2, "#ffffff");
      }
      c.globalAlpha = 0.4;
      pul(c, b.x + 2, b.y + 3, 2, "#0a2a2a");
      c.globalAlpha = 1;
      pul(c, b.x, b.y, 2.4, "#130b1b");
      pul(c, b.x, b.y, 1.6, "#fff6d8");
    }
    // points, as chalk on the edge
    for (let i = 0; i < RAKET.sayi; i++) {
      r(c, 60 - i * 5, 2, 3, 4, i < s.sayi[0] ? TEN.yesil : "#2a2350");
      r(c, 106 + i * 5, 2, 3, 4, i < s.sayi[1] ? TEN.pembe : "#2a2350");
    }
  },
  yaz: (c, s: Raket, k, px) => {
    c.textAlign = "center";
    label(c, `${s.sayi[0]} - ${s.sayi[1]}`, 84 * k, 8 * k, px, TEN.krem);
    if (s.son[1] && s.t - s.son[0] < 0.9) label(c, s.son[1], 84 * k, 82 * k, px, s.son[1] === "Kaçtı" ? TEN.pembe : TEN.yesil);
    c.textAlign = "left";
  },
  say: (s: Raket) => (!s.top ? (s.t < 1 ? "Servis sende." : s.servis === 1 ? "Servis sende." : `Servis onda.`) : s.ralli > 6 ? "Uzadı bu…" : "Topun geleceği yerde ol."),
};
