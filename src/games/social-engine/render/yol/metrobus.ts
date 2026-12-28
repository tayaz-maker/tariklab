// The metrobus as one sees it from the side: a long bus with a bellows in the middle, on a road of its own between two that stand still. The platform one
// waits on, the stations that go by, towers behind them, and for whoever crosses over: the bridge, its cables, and the water under it.
import type { Ctx, Sahne } from "./kit.ts";
import { type Ink, OUT, Pix, ara, blend, camdan, dk, geceCok, gokRengi, gokyuzu, hatSeridi, hex, isik, isilti, kelepce, kisi, lt, mod, onden, pic, rnd, saatinde, sallan, serit, silueti, sira, teker, word, wordWidth, yagis, yazi, yol } from "./kit.ts";
import { type Arac, gelis, icini, kanat, kapisi, kose, soz } from "./disari.ts";
import { ARKA, ARKA_BOY } from "./duraklar.ts";
import { hash } from "../../core/rng.ts";
import { gull } from "../sprites.ts";

const EN = 388, BOY = 88;
/** Four pairs of doors; the picture is about the second, where one gets on. */
const KANAT: [number, number, number, number][] = [[14, 18, 26, 54], [126, 18, 30, 54], [240, 18, 30, 54], [330, 18, 26, 54]];
const METROBUS: Arac = {
  w: EN, h: BOY, kapi: 141, odak: 170, taban: 60, teker: [66, 176, 306], r: 11, fener: [382, 62], kanat: KANAT[1], tutamak: true, tabela: [280, 5],
  cam: [[45, 20, 36, 28], [85, 20, 36, 28], [161, 20, 32, 28], [214, 20, 22, 28], [275, 20, 24, 28], [303, 20, 23, 28], [362, 20, 16, 32]],
  ic: ["#eef2f6", "#2f5fae"], yolcu: [],
  govde: (q) => pic(`yol:metrobus:${q.yon}`, () => {
    const g = new Pix(EN, BOY), a = 0xeceff6, k = 0xc8232f;
    // the two halves of it, and the folds between them
    g.r(3, 9, 194, 65, a); kose(g, 3, 9, 194, 65, 5);
    g.r(209, 9, 175, 65, a); kose(g, 209, 9, 175, 65, 5);
    g.r(196, 12, 14, 60, 0x2a2838); for (let x = 197; x < 210; x += 3) g.r(x, 12, 1, 60, 0x4c4a62);
    g.r(3, 17, 192, 33, 0x1f2238).r(211, 17, 172, 33, 0x1f2238);
    g.r(3, 53, 193, 8, k).r(210, 53, 174, 8, k).r(3, 53, 193, 1, lt(k, 1.6)).r(210, 53, 174, 1, lt(k, 1.6)).r(3, 62, 193, 2, 0xffc93f).r(210, 62, 174, 2, 0xffc93f);
    g.r(3, 70, 193, 5, 0x5a6078).r(210, 70, 174, 5, 0x5a6078).r(3, 74, 381, 1, OUT);
    // what cools it, on the roof
    for (const x of [28, 100, 226, 300]) g.r(x, 3, 44, 7, 0xc4cad8).r(x, 3, 44, 1, 0xf4f6fc).r(x + 4, 6, 36, 1, 0x8f96aa);
    for (const c of METROBUS.cam) g.r(c[0], c[1], c[2], c[3], 0x24304e);
    for (const [x, y, w, h] of KANAT) kanat(g, x, y, w, h, 0xdfe4f0);
    for (const x of METROBUS.teker) g.e(x, 75, 15, 14, OUT);
    g.r(378, 58, 6, 7, 0xfff6c0).r(3, 56, 4, 8, 0xe0303a).r(362, 20, 20, 32, 0x5f8ec0).r(364, 22, 6, 24, 0xbfe6fa).r(382, 22, 3, 14, OUT);
    const ad = (q.yon ?? "").toLocaleUpperCase("tr"), n = wordWidth(ad) + 8;
    g.r(276, 4, n, 12, OUT).put(word(ad, 0xffb23f), 280, 5);
    return g.line();
  }),
};
/** Whoever is in it: more of them the fuller it is; and the one it is about, where they have found a place. */
function yolcular(q: Sahne): Arac["yolcu"] {
  const dolu = q.dolu ?? 1, l: Arac["yolcu"] = [
    { cam: 0, poz: "oturan", dx: -9, kim: 0 }, { cam: 1, poz: "oturan", dx: 8, kim: 1 }, { cam: 3, poz: "oturan", kim: 2 }, { cam: 5, poz: "oturan", kim: 3 }, { cam: 6, poz: "oturan", kim: 4 },
  ];
  if (dolu > 0) l.push({ cam: 0, poz: "ayakta", dx: 9, kim: 5, ters: true }, { cam: 4, poz: "ayakta", dx: -4, kim: 1 }, { cam: 1, poz: "ayakta", dx: -11, kim: 3 });
  if (dolu > 1) l.push({ cam: 2, poz: "ayakta", dx: 11, kim: 0, ters: true }, { cam: 4, poz: "ayakta", dx: 7, kim: 2, ters: true }, { cam: 3, poz: "ayakta", dx: 8, kim: 5 }, { cam: 5, poz: "ayakta", dx: -7, kim: 4 }, { cam: 0, poz: "ayakta", dx: 0, kim: 2 });
  const yer = q.yer ?? "orta";
  l.push(yer === "koltuk" ? { cam: 2, poz: "oturan", dx: -2, kim: "ben" } : { cam: 2, poz: "ayakta", dx: yer === "kapi" ? -10 : -1, kim: "ben" });
  if (yer === "verdi") l.push({ cam: 2, poz: "oturan", dx: 10, kim: 4 });
  return l;
}

// ---- beside the road --------------------------------------------------------------------------------------------------------
const CAMLI: Ink[] = [0x4a7ab0, 0x5a93a8, 0x6a6fa8, 0x3f6a92, 0x7a8ab0];
const KULE = 13;
/** Offices: glass from the pavement to the sky, and one crane, for there is always one more. */
function kuleler(gece: boolean): Pix {
  const l = Array.from({ length: KULE }, (_, i) => [30 + Math.floor(hash(7, i, 1) * 30), 58 + Math.floor(hash(7, i, 2) * 78)]), H = 150, g = new Pix(l.reduce((a, [w]) => a + w + 10, 0), H);
  let x = 0;
  l.forEach(([w, h], i) => {
    const a = CAMLI[i % CAMLI.length], y = H - h;
    if (!gece) {
      if (i === 5) { g.r(x + 8, 14, 3, H - 14, 0xe0a030).r(x - 14, 18, 60, 3, 0xe0a030).r(x + 38, 21, 1, 26, 0x4a4660).r(x - 12, 21, 8, 8, 0x6a6880); for (let k = 18; k < H; k += 6) g.r(x + 8, k, 3, 1, 0x9a6a20); }
      g.r(x, y, w, h, a).r(x, y, 3, h, lt(a, 1.6)).r(x + w - 3, y, 3, h, dk(a, 1.4)).r(x, y - 1, w, 1, OUT).r(x + 5, y - 5, w - 14, 4, 0xaab2c8);
      for (let r = y + 6; r < H - 4; r += 7) g.r(x + 3, r, w - 6, 1, dk(a, 1.2));
      for (let c = x + 8; c < x + w - 4; c += 8) g.r(c, y + 2, 1, h, dk(a, 0.7));
      for (let k = 0; k < h * 0.5; k++) g.r(x + 6 + Math.floor(k / 3), y + 4 + k, 3, 1, lt(a, 1.1));
      if (i % 4 === 2) g.r(x + 4, y + 10, w - 8, 12, 0x1c1236).r(x + 5, y + 11, w - 10, 10, [0xff5a8a, 0x30c8c0, 0xffb030][i % 3]);
    } else {
      for (let r = y + 7, n = 0; r < H - 8; r += 7, n++) for (let c = x + 4, m = 0; c < x + w - 8; c += 8, m++) if (hash(i, n, m) < 0.42) g.r(c, r, 6, 5, hash(i, m, n) < 0.7 ? 0xffe2a0 : 0xa8d8ff);
      if (i % 4 === 2) g.r(x + 5, y + 11, w - 10, 10, [0xff5a8a, 0x30e8e0, 0xffc040][i % 3]);
      g.r(x + Math.floor(w / 2), y - 7, 2, 2, 0xff4040);
    }
    x += w + 10;
  });
  return g;
}
const RENKLER: Ink[] = [0xe04a4a, 0x4a8ad8, 0xf0f0f4, 0x3a3a4a, 0xe8b030, 0x5aa06a, 0x9a9ab0, 0x7a4ab0];
/** A car that is not getting anywhere, seen from the side; the near ones are larger. */
const araba = (i: number, buyuk: boolean): HTMLCanvasElement => pic(`yol:e5:${i % 8}:${buyuk ? 1 : 0}:${i % 5 === 3 ? 1 : 0}`, () => {
  const a = RENKLER[i % 8], kamyonet = i % 5 === 3, w = buyuk ? (kamyonet ? 66 : 56) : kamyonet ? 40 : 34, h = buyuk ? (kamyonet ? 34 : 25) : kamyonet ? 20 : 15, k = buyuk ? 1.65 : 1, g = new Pix(w, h + 4), n = (v: number): number => Math.round(v * k);
  if (kamyonet) g.r(0, 0, w - n(11), h - n(3), a).r(w - n(12), n(5), n(12), h - n(8), a).r(w - n(9), n(7), n(6), n(4), 0x8fd0ec);
  else g.r(0, n(6), w, h - n(9), a).r(n(7), 0, w - n(17), n(7), a).r(n(9), n(1), n(7), n(5), 0x8fd0ec).r(n(18), n(1), n(6), n(5), 0x8fd0ec);
  g.r(0, h - n(4), w, n(2), dk(a, 1.6)).r(0, n(8), n(2), n(2), 0xe0303a).r(w - n(2), n(8), n(2), n(2), 0xfff0b0);
  for (const x of [n(7), w - n(8)]) g.e(x, h - n(2), n(3.4), n(3.4), 0x1a1424).e(x, h - n(2), n(1.5), n(1.5), 0x8a8aa0);
  return g.line();
});
/** Two rows of them. `dur`: how much slower than the world they go by: they creep. */
function trafik(c: Ctx, q: Sahne, y: number, adim: number, buyuk: boolean, kay: number, k: number, ilk = 0): void {
  for (const [i, x] of sira({ ...q, yol: q.yol * k - q.s * (buyuk ? 3 : 2) }, adim, 1, kay)) {
    if (!((i + ilk) % 7)) continue;
    const cv = araba(i * 3 + ilk, buyuk);
    c.fillStyle = "#1c103455";
    c.fillRect(x + 2, y - 2, cv.width - 4, 3);
    c.drawImage(saatinde(cv, q), x, y - cv.height + 3);
    if (isik(q).dark > 0.3) { isilti(c, x + 1, y - Math.round(cv.height * 0.45), buyuk ? 12 : 8, "#ff4040", 0.9); isilti(c, x + cv.width - 1, y - Math.round(cv.height * 0.45), buyuk ? 14 : 9, "#fff0c0", 0.6); }
  }
}
/** What one stands on, with its yellow line. `buyuk`: one's own station, with room to wait. */
function peron(c: Ctx, q: Sahne, x: number, yer: number, buyuk: boolean): void {
  const w = buyuk ? 330 : 150, x0 = Math.round(x - w * 0.42);
  if (x0 > q.W + 30 || x0 + w < -30) return;
  const cv = pic(`yol:mbperon:${w}`, () => {
    const g = new Pix(w, 104);
    g.r(0, 62, w, 42, 0xd8cfc0).r(0, 62, w, 3, 0xffd23f).r(0, 65, w, 1, 0xa87a20);
    for (let k = 74; k < 104; k += 10) g.r(0, k, w, 1, 0xb8ab98);
    for (let k = 12; k < w; k += 24) g.r(k, 66, 1, 38, 0xc4b8a6);
    return g;
  });
  c.drawImage(saatinde(cv, q), x0, yer - 60);
}
/** The roof over it and the name on top of the roof; at the last one the machine that gives money back. */
function catisi(c: Ctx, q: Sahne, x: number, yer: number, ad: string, buyuk: boolean, son: boolean): void {
  const w = buyuk ? 330 : 150, x0 = Math.round(x - w * 0.42), l = isik(q), ust = yer - 104;
  if (x0 > q.W + 60 || x0 + w < -60) return;
  // a roof on posts at the back of the platform, open to the road
  const cv = pic(`yol:mbcati:${w}`, () => {
    const g = new Pix(w, 112);
    g.r(0, 6, w, 7, 0xc8232f).r(0, 6, w, 2, 0xff6a70).r(0, 13, w, 2, 0x5a1420).r(4, 3, w - 8, 3, 0xf0f2fa);
    for (let k = 16; k < w; k += 74) g.r(k, 15, 4, 97, 0x8a90a8).r(k, 15, 1, 97, 0xc8cede).l(k + 4, 26, k + 16, 15, 0x8a90a8);
    return g.line();
  });
  c.drawImage(saatinde(cv, q), x0, ust - 6);
  const t = yazi(ad.toLocaleUpperCase("tr"), "#ffffff", "#b01824"), tx = Math.round(kelepce(x + 10 - t.width / 2, x0 + 4, x0 + w - t.width - 4));
  c.fillStyle = "#3a3450"; c.fillRect(tx + 5, ust - 6, 2, 6); c.fillRect(tx + t.width - 7, ust - 6, 2, 6);
  c.drawImage(l.dark > 0.4 ? t : saatinde(t, q), tx, ust - 19);
  if (l.dark > 0.2) for (let k = 30; k < w; k += 74) isilti(c, x0 + k + 20, ust + 14, 40, "#fff0d0", l.dark);
  if (buyuk && son) {
    // the machine at the way out: a yellow box with a small green light, and always one person before it
    const ix = x0 + w - 74, cv2 = pic("yol:mbiade", () => new Pix(26, 40).r(2, 6, 18, 30, 0xffc93f).r(2, 6, 18, 2, 0xffe890).r(5, 11, 12, 8, 0x1c2f3a).r(7, 13, 8, 1, 0x60ff90).r(7, 16, 5, 1, 0x60ff90).r(7, 23, 8, 5, 0x5a3a10).r(5, 36, 12, 3, 0x6a4a10).line()), et = yazi("İADE", "#1a1020", "#ffd23f");
    c.drawImage(saatinde(cv2, q, 0.5), ix, yer - 20);
    c.drawImage(et, ix + 11 - Math.round(et.width / 2), yer - 32);
    if (l.dark > 0.2) isilti(c, ix + 11, yer - 6, 18, "#80ffa0", 0.8);
  }
}

// ---- over the water ---------------------------------------------------------------------------------------------------------
/** What of the way is on the bridge: from where to where, along the whole of it. */
const koprusu = (q: Sahne): [number, number] | null => (q.kopru === undefined ? null : [q.son * q.kopru - 330, q.son * q.kopru + 330]);
function bogaz(c: Ctx, q: Sahne, a: number, b: number, su0: number, ust: number): void {
  const x0 = Math.max(0, Math.round(a)), x1 = Math.min(q.W, Math.round(b)), l = isik(q), [, orta, alt] = gokRengi(q), aksam = l.r - l.b > 24 || l.dark > 0.2,
    su = blend(aksam ? 0x34489a : q.yagmur ? 0x4a6a8a : 0x2f86c8, aksam ? orta : alt, aksam ? 0.42 : 0.2), H = ust - su0;
  if (x1 <= x0) return;
  camdan(c, x0, 0, x1 - x0, ust, () => {
    // the other shore: a wooded hill with houses down to the water, a palace, a fort
    const kiyi = (ne: "gun" | "gece"): HTMLCanvasElement => pic(`yol:mbkiyi:${ne}`, () => {
      const g = new Pix(520, 52);
      if (ne === "gun") {
        for (let x = 0; x < 520; x++) { const t = Math.round(24 + 9 * Math.sin((x / 520) * Math.PI * 4) + 5 * Math.sin((x / 520) * Math.PI * 14)); g.r(x, 52 - t, 1, t, x % 9 < 5 ? 0x4a8a5e : 0x3f7a56); }
        for (let i = 0; i < 40; i++) { const x = Math.floor((i / 40) * 520) + (i % 3) * 3, y = 34 + Math.floor(hash(3, i, 1) * 9), e = [0xf4e2c4, 0xe8b48a, 0xd87a6a, 0xf0f0ea, 0xb8d0e0][i % 5]; g.r(x, y, 9, 52 - y, e).r(x - 1, y - 2, 11, 2, 0xb8543a).r(x + 2, y + 3, 2, 3, 0x3a5a80).r(x + 6, y + 3, 2, 3, 0x3a5a80); }
        g.r(206, 34, 74, 18, 0xf2ead8).r(204, 32, 78, 2, 0xd0c6b0).r(236, 27, 14, 6, 0xf2ead8); for (let k = 0; k < 14; k++) g.r(209 + k * 5, 38, 2, 7, 0x4a6a90);
        for (const x of [400, 424, 452]) g.r(x, 16, 10, 36, 0xb8ac94).r(x - 1, 14, 12, 3, 0xd0c4aa); g.r(400, 28, 60, 12, 0xa89c84);
      } else for (let i = 0; i < 90; i++) g.r(Math.floor(hash(5, i, 2) * 518), 34 + Math.floor(hash(5, i, 3) * 15), 1 + (i % 2), 1, i % 5 ? 0xffd890 : 0xff9ac8);
      return g;
    });
    serit(c, saatinde(kiyi("gun"), q), q, q.yol * 0.1 + 60, su0 - 48);
    if (l.dark > 0.25) serit(c, kiyi("gece"), q, q.yol * 0.1 + 60, su0 - 48);
    c.fillStyle = `#${su.toString(16).padStart(6, "0")}`;
    c.fillRect(x0, su0, x1 - x0, H);
    for (let i = 0; i < 90; i++) {
      const v = rnd(q, i, 181) ** 1.4, y = su0 + 2 + v * (H - 4), en = 3 + v * 16, x = mod(rnd(q, i, 182) * (q.W + 60) - q.yol * (0.1 + v * 0.25) - q.s * 3 * v, q.W + 60) - 30, p = Math.sin(q.s * 2 + i);
      c.fillStyle = p > 0.2 ? `#${blend(su, l.dark > 0.4 ? orta : 0xffffff, 0.36).toString(16).padStart(6, "0")}` : `#${dk(su, 0.8).toString(16).padStart(6, "0")}`;
      c.fillRect(Math.round(x), Math.round(y), Math.round(en), 1);
    }
    if (l.dark > 0.45) geceCok(c, q, x0, su0, x1 - x0, H);
    // a boat down there, small, with its tea; and a tanker that takes all of the water for itself
    const git = (hiz: number, kay: number, en: number): number => Math.round(mod(q.W * kay - q.yol * 0.16 - q.s * hiz, q.W + en * 2) - en),
      vx = git(2, 0.95, 54), tx = git(-1.5, 0.35, 96), vy = su0 + 6,
      cv = pic("yol:mbvapur", () => { const g = new Pix(54, 24); for (let j = 0; j < 6; j++) g.r(2 + j, 16 + j, 50 - j * 2, 1, j < 2 ? 0xe0474f : 0x1c2348); g.r(6, 10, 40, 6, 0xf8f4ee).r(12, 5, 24, 5, 0xf8f4ee).r(5, 9, 42, 1, 0xe8a030).r(24, 0, 6, 6, 0xffc93f); for (let k = 0; k < 9; k++) g.r(8 + k * 4, 12, 2, 2, 0x24406a); return g.line(); }),
      tn = pic("yol:mbtanker", () => new Pix(96, 22).r(2, 11, 92, 8, 0x8a2f3a).r(2, 11, 92, 1, 0xc85a62).r(5, 19, 86, 2, 0x3a2030).r(4, 2, 12, 9, 0xf0ece4).r(5, 4, 10, 2, 0x24406a).r(8, 0, 4, 2, 0xe8a030).r(30, 8, 50, 1, 0xd8c8b0).r(34, 5, 2, 6, 0xd8c8b0).r(56, 5, 2, 6, 0xd8c8b0).r(78, 5, 2, 6, 0xd8c8b0).line());
    c.drawImage(saatinde(tn, q, 0.15), tx, su0 - 8);
    c.drawImage(saatinde(cv, q, 0.2), vx, vy);
    if (l.dark > 0.3) { isilti(c, vx + 26, vy + 12, 20, "#ffd890", 1); isilti(c, tx + 10, su0 - 3, 9, "#ffb060", 1); }
  });
}
/** Where the land ends: a slope with pines on it, down to the water. */
const yamac = (): HTMLCanvasElement => pic("yol:mbyamac", () => {
  const g = new Pix(150, 96);
  for (let x = 0; x < 150; x++) { const t = Math.round(66 * Math.sin((x / 150) * Math.PI) ** 0.7); g.r(x, 96 - t, 1, t, x % 11 < 6 ? 0x4a8a56 : 0x3f7a4e); }
  for (let i = 0; i < 15; i++) { const x = 14 + i * 8 + (i % 3) * 2, y = 96 - Math.round(66 * Math.sin((x / 150) * Math.PI) ** 0.7) + 6 + (i % 4) * 7; g.r(x, y, 2, 9, 0x6a4632).e(x + 1, y - 5, 6, 8, i % 2 ? 0x2f7044 : 0x3a8450).e(x, y - 7, 3, 4, 0x5aa45a); }
  return g.line();
});
/** The cables and the two towers, before the sky and behind the bus. */
function halatlar(c: Ctx, q: Sahne, a: number, b: number, ust: number): void {
  const l = isik(q), kule = [a + 110, b - 110], tepe = ust - Math.min(168, Math.round(ust * 0.72)), dip = ust - 34, g = saatinde(pic(`yol:mbkule:${ust - tepe}`, () => {
    const h = ust - tepe, p = new Pix(22, h);
    p.r(2, 0, 6, h, 0x9aa4ba).r(14, 0, 6, h, 0x7c86a0).r(2, 0, 2, h, 0xd0d8e8).r(2, 0, 18, 4, 0xb8c2d6);
    for (const y of [22, 60, 100]) p.r(8, y, 6, 5, 0x8a94ae);
    return p.line();
  }), q),
    at = (x: number): number => {
      if (x < kule[0]) return dip - (dip - tepe) * kelepce((x - a) / (kule[0] - a));
      if (x > kule[1]) return dip - (dip - tepe) * kelepce((b - x) / (b - kule[1]));
      const k = (2 * (x - kule[0])) / (kule[1] - kule[0]) - 1;
      return dip - 8 - (dip - 8 - tepe) * k * k;
    }, x0 = Math.max(0, Math.round(a)), x1 = Math.min(q.W, Math.round(b));
  if (x1 <= x0) return;
  const ink = l.dark > 0.5 ? "#6a74a0" : l.dark > 0.2 ? "#5a5a86" : "#6f7c98";
  c.fillStyle = ink;
  for (let x = x0; x < x1; x++) c.fillRect(x, Math.round(at(x)), 1, 2);
  for (let i = Math.ceil((x0 - a) / 14); a + i * 14 < x1; i++) { const x = Math.round(a + i * 14), y = Math.round(at(x)); if (y < ust - 8) c.fillRect(x, y, 1, ust - 4 - y); }
  for (const x of kule) if (x > -30 && x < q.W + 30) c.drawImage(g, Math.round(x) - 11, tepe);
  // by night it is strung with lights, and they change their minds
  if (l.dark > 0.25) for (let i = Math.ceil((x0 - a) / 14); a + i * 14 < x1; i++) {
    const x = Math.round(a + i * 14), y = Math.round(at(x)), r = ["#ff4fa8", "#8a5aff", "#30c8ff"][Math.floor(mod(i / 5 + q.s * 0.5, 3))];
    c.fillStyle = r; c.fillRect(x - 1, y - 1, 3, 3);
    isilti(c, x, y, 9, r, l.dark);
  }
}

// ---- the whole of it --------------------------------------------------------------------------------------------------------
export function metrobuste(c: Ctx, q: Sahne): void {
  const a = METROBUS, dik = q.H > q.W, dar = q.H < 230, yer = Math.round(q.H * (dik ? 0.66 : dar ? 0.84 : 0.76)), /* on a low screen the line map takes the top: what stands behind sinks a little behind the bus, so that the roofs show */ cok = dar ? 14 : 0, ust = yer - 32, ufuk = ust - 26, l = isik(q),
    x = gelis(q, a), y = yer - 7 - a.h + sallan(q), xr = gelis({ ...q, t: 1 }, a), sifir = xr + a.kapi - q.yol, k = koprusu(q), [ka, kb] = k ? [sifir + k[0], sifir + k[1]] : [1e9, 1e9],
    yakin = yer + 62, duraklar = q.hat?.duraklar ?? [q.nereden, q.nereye], n = duraklar.length;
  gokyuzu(c, q, ufuk);
  silueti(c, q, ufuk);
  const yerleri = duraklar.map((ad, i): [string, number, boolean] => [ad, sifir + (q.son * i) / Math.max(1, n - 1), i === 0 || i === n - 1]).filter(([, v]) => v < ka - 150 || v > kb + 150 || !k);
  const arkalari = yerleri.flatMap(([ad, v]): [string, number][] => { const e = ARKA[ad], ex = e ? Math.round(v + 30 - e.w / 2) : 0; return e && ex < q.W && ex + e.w > 0 ? [[ad, ex]] : []; }),
    bos: [number, number][] = [...(k && ka < q.W && kb > 0 ? [[ka, kb] as [number, number]] : []), ...arkalari.map(([ad, ex]): [number, number] => [ex + 8, ex + ARKA[ad].w - 8])];
  // the towers stand on land only
  const kule = (): void => serit(c, saatinde(pic("yol:mbkuleler", () => kuleler(false)), q), q, q.yol * 0.34, ust - 150 - 14 + cok),
    kuleGece = (): void => { c.globalAlpha = kelepce(l.dark * 1.6); serit(c, pic("yol:mbkuleler:g", () => kuleler(true)), q, q.yol * 0.34, ust - 150 - 14 + cok); c.globalAlpha = 1; },
    // nowhere over the water, nor behind a station that has something of its own to show
    karada = (f: () => void): void => { c.save(); c.beginPath(); c.rect(0, 0, q.W, q.H); for (const [a0, a1] of bos) c.rect(Math.round(a0), 0, Math.round(a1 - a0), q.H); c.clip("evenodd"); f(); c.restore(); };
  karada(kule);
  if (l.dark > 0.12) karada(kuleGece);
  // what one knows the station by
  for (const [ad, ex] of arkalari) {
    const e = ARKA[ad], ey = ust - 14 - ARKA_BOY + cok;
    c.drawImage(saatinde(pic(`yol:mbarka:${ad}`, () => { const g = new Pix(e.w, ARKA_BOY); e.gun(g); return g.line(); }), q), ex, ey);
    if (l.dark <= 0.12) continue;
    for (const [x0, y0, r, renk] of e.isik ?? []) isilti(c, ex + x0, ey + y0, r, renk, l.dark * 0.8);
    c.globalAlpha = kelepce(l.dark * 1.6);
    if (e.gece) c.drawImage(pic(`yol:mbarka:${ad}:g`, () => { const g = new Pix(e.w, ARKA_BOY); e.gece!(g); return g; }), ex, ey);
    c.globalAlpha = 1;
  }
  if (k) { bogaz(c, q, ka, kb, Math.min(ufuk, y - (dik ? 46 : 16)), ust - 14); for (const v of [ka, kb]) if (v > -90 && v < q.W + 90) c.drawImage(saatinde(yamac(), q), Math.round(v) - 75, ust - 14 - 96); halatlar(c, q, ka, kb, ust - 14); }
  // the far side of the road, where nothing moves
  c.fillStyle = "#565070"; c.fillRect(0, ust - 18, q.W, 18);
  c.fillStyle = "#e8dcc0"; for (let v = -Math.round(mod(q.yol, 40)); v < q.W; v += 40) c.fillRect(v, ust - 9, 16, 1);
  yol(c, q, ust, yer);
  c.fillStyle = "#b8434a"; c.fillRect(0, ust + 1, q.W, 1); c.fillRect(0, yer - 2, q.W, 1);
  // under the bus and before it: the rail, and the near side of the road
  c.fillStyle = "#4c4768"; c.fillRect(0, yer, q.W, q.H - yer);
  c.fillStyle = "#e8dcc0"; for (let v = -Math.round(mod(q.yol, 46)); v < q.W; v += 46) c.fillRect(v, yakin + 4, 22, 2);
  c.fillStyle = "#c8ccd8"; c.fillRect(0, yer + 3, q.W, 3); c.fillStyle = "#8a90a8"; c.fillRect(0, yer + 6, q.W, 2);
  for (let v = -Math.round(mod(q.yol, 28)); v < q.W; v += 28) c.fillRect(v, yer + 3, 2, 10);
  if (q.H > yakin + 50) { c.fillStyle = "#3f8a55"; c.fillRect(0, yakin + 44, q.W, q.H); c.fillStyle = "#d8c8a8"; c.fillRect(0, yakin + 42, q.W, 3); c.fillStyle = "#2f7548"; for (let i = 0; i < 40; i++) c.fillRect(Math.round(mod(rnd(q, i, 191) * (q.W + 20) - q.yol, q.W + 20)) - 8, yakin + 48 + Math.floor(rnd(q, i, 192) * 60), 6, 2); }
  geceCok(c, q, 0, ust - 18, q.W, q.H);
  trafik(c, q, ust - 6, 46, false, 10, 0.94);
  for (const [ad, v, b] of yerleri) catisi(c, q, v, yer, ad, b, v > sifir + 9);
  c.fillStyle = "#1c103466"; c.fillRect(x + 6, yer - 8, a.w - 12, 6);
  c.drawImage(saatinde(a.govde(q), q, 0.3), x, y);
  if (l.dark > 0.3) { const ad = (q.yon ?? "").toLocaleUpperCase("tr"); isilti(c, x + 306, y + 10, 28, "#ff9a30", l.dark * 0.7); c.drawImage(pic(`yol:led:${ad}:mb`, () => word(ad, 0xffb23f)), x + 280, y + 5); }
  const dolu: Arac = { ...a, yolcu: yolcular(q) };
  icini(c, q, dolu, x, y, q.t > 0.18);
  for (const w of KANAT) kapisi(c, q, { kanat: w, ic: a.ic }, x, y);
  for (const t of a.teker) teker(c, x + t, yer - 7 - a.r, a.r, q);
  if (l.dark > 0.2 || q.yagmur) {
    const [fx, fy] = a.fener;
    isilti(c, x + fx, y + fy, 24, "#fff0c0", 0.9);
    c.globalCompositeOperation = "lighter"; c.fillStyle = "#fff0c0";
    for (let i = 0; i < 70; i++) { c.globalAlpha = 0.16 * (1 - i / 70); c.fillRect(x + fx + i, y + fy + Math.round(i * 0.1), 1, 5 + Math.round(i * 0.24)); }
    c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
  }
  // the near side: two rows of them, and in the rush hour hardly a hand between one and the next
  const sik = (q.dolu ?? 1) > 1 ? 66 : 96;
  trafik(c, q, yer + 48, sik, true, 12, 1);
  if (q.H > yakin + 20) trafik(c, q, yakin + 36, sik + 4, true, 40, 1.06, 5);
  // the platforms lie before the wheels; those who wait there, and whoever has just got off
  for (const [, v, b] of yerleri) peron(c, q, v, yer + 2, b);
  const ayak = yer + 26;
  for (const [ad, v, b] of yerleri) {
    if (v < -260 || v > q.W + 260) continue;
    const kac = b ? 3 + (q.dolu ?? 1) * 2 : 2 + (q.dolu ?? 1);
    for (let i = 0; i < kac; i++) {
      const L = q.halk[(i + ad.length) % Math.max(1, q.halk.length)], px = v + (b ? [-62, 48, -96, 92, 66, -36, 118][i] : [-30, 26, 54, -8][i % 4]);
      // those before the door have got on by the time it leaves
      if (L && !(b && i < 2 + (q.dolu ?? 1) && v < sifir + 9 && q.t > 0.17)) kisi(c, L, px, ayak + (i % 2) * 7, { q, dir: i % 3 === 0 ? 1 : 0, flip: px > v, winter: q.kis });
    }
  }
  const bin = ara(q.t, 0.12, 0.18);
  if (bin < 1) kisi(c, q.ben, xr + a.kapi + 14 * (1 - bin), ayak + 4 + (y + a.h - 14 - ayak - 4) * bin, { q, dir: 1, pose: bin > 0 ? "walk" : "idle", step: Math.floor(q.s * 8) % 4, winter: q.kis });
  if (k && ka < q.W && kb > 0 && !q.yagmur && l.dark < 0.4) for (let i = 0; i < 3; i++) { const gx = mod(rnd(q, i, 195) * q.W + q.s * (14 + i * 5) - q.yol * 0.2, q.W + 40) - 20; if (gx > ka && gx < kb) c.drawImage(gull(Math.floor(q.s * 6 + i) % 2 === 0), Math.round(gx), Math.round(y - 34 - i * 17 + Math.sin(q.s * 2 + i) * 4)); }
  yagis(c, q, yer + 4);
  soz(c, q, dolu, x, y);
  onden(c, q, 1.9, 640);
  hatSeridi(c, q);
}
