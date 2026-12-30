// By air, part by part: the hall with its board and its counters, the gate that whistles, the officer behind the glass, the seats before the window, the sky
// from outside and from within, and the belt with everybody's suitcases on it. What each part shows of the life it is about comes in `uc` (ui/street/gecit.ts
// fills it); nothing is decided here. Astra draws on: every part is a function of its own, and may be made richer without anything else being touched
// (docs/social-engine/ASTRA.md).
import type { Look } from "../../core/types.ts";
import type { Adim, Belge } from "../../sim/street/ucus.ts";
import { ALANLAR, HAVALAR, type Bavul } from "../../world/havalimani.ts";
import { cati, ufuk } from "./alanlar.ts";
import { sokakta } from "./disari.ts";
import { type Ctx, type Ink, type Sahne, OUT, Pix, ara, balon, blend, camdan, dk, geceCok, gidilen, gokyuzu, hex, hizi, isik, isilti, kisi, lt, mod, pic, portrait, rnd, saatinde, word, wordWidth, yazi, yumusak } from "./kit.ts";
import { metroda } from "./metro.ts";

export type UcSahne = {
  adim: Adim;
  /** Going back to town without having boarded. */
  geri?: boolean;
  /** How far through this part, 0 to 1. */
  p: number;
  hava: string; renk: string; no: string; a: string; b: string; kalkis: string; rotar?: number;
  yap: string[]; bavul?: Bavul; cam: boolean; uyku: boolean; sarsinti: boolean;
  gise?: { ister?: Belge; damga?: "gecti" | "ret"; /** Minutes since it came down. */ dm: number; soru?: true };
  /** Poland's side of the border: other uniforms, other words on the walls. */
  pl: boolean;
  hat?: { ad: string; renk: string; duraklar: string[] };
};
const BAVUL: Record<Bavul, Ink> = { kirmizi: 0xd8344a, siyah: 0x2c2a3c, mavi: 0x2f6fd0 };
const MEMUR: Look = { skin: 1, hair: 2, style: 1, top: 9, bottom: 1, build: 1, extra: 2 }, GOREVLI: Look = { skin: 0, hair: 3, style: 3, top: 5, bottom: 1, build: 0, extra: 4 };
const boyali = (c: Ctx, renk: string, x: number, y: number, w: number, h: number): void => { c.fillStyle = renk; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
/** Under the words that lie over the picture (ui/yolculuk.ts): whatever is to be read stands lower than this. */
const sozAlti = (q: Sahne): number => (q.H > q.W ? 108 : 71);
const yerde = (q: Sahne): number => Math.round(q.H * (q.H > q.W ? 0.66 : 0.8));

/** A suitcase on its wheels. */
const valiz = (renk: Ink): HTMLCanvasElement => pic(`uc:valiz:${renk}`, () => new Pix(20, 28).r(7, 0, 6, 2, 0x8a90a8).r(7, 2, 1, 6, 0x8a90a8).r(12, 2, 1, 6, 0x8a90a8).r(2, 8, 16, 17, renk).r(2, 8, 16, 2, lt(renk, 1.6)).r(5, 11, 1, 12, dk(renk, 1.4)).r(10, 11, 1, 12, dk(renk, 1.4)).r(14, 11, 1, 12, dk(renk, 1.4)).r(12, 13, 4, 4, 0xf4f0e0).r(4, 25, 3, 2, 0x1a1424).r(13, 25, 3, 2, 0x1a1424).line());
/** A different pennant on each tail. A tram ticket, a pair of cherries, a castle, a rising moon. */
function kuyruk(g: Pix, ad: string, r: Ink): void {
  const beyaz = 0xfff9dd;
  for (let y = 0; y < 34; y++) {
    const x = 8 + Math.round(y * 0.62), w = 27 - Math.round(y * 0.1);
    g.r(x, 4 + y, w, 1, r).r(x, 4 + y, 3, 1, lt(r)).r(x + w - 4, 4 + y, 3, 1, dk(r));
  }
  if (ad === HAVALAR.daramcik.ad) {
    g.r(22, 12, 14, 11, beyaz).r(21, 16, 3, 3, r).r(34, 16, 3, 3, r);
    for (const y of [13, 16, 19, 22]) g.p(26, y, r);
    g.r(29, 15, 4, 1, r).r(29, 19, 3, 1, r);
  } else if (ad === HAVALAR.daliyarak.ad) {
    g.l(26, 21, 29, 12, OUT).l(29, 12, 35, 20, OUT).e(26, 12, 3, 1, 0x174957);
    for (const x of [26, 35]) g.e(x, 21, 4, 4, 0xab284a).r(x - 2, 19, 2, 2, beyaz);
  } else if (ad === HAVALAR.sikkale.ad) {
    g.r(23, 16, 14, 7, beyaz).e(30, 21, 2, 3, r);
    for (const x of [23, 29, 35]) g.r(x, 12, 2, 5, beyaz);
  } else {
    g.e(27, 17, 6, 6, beyaz).r(23, 18, 13, 5, r).r(35, 10, 1, 5, beyaz).r(33, 12, 5, 1, beyaz);
    for (let i = 0; i < 3; i++) g.r(23 + i * 4, 18 + i * 3, 12 - i * 3, 1, beyaz);
  }
}
/** An aeroplane from the side, in the colours of whoever it belongs to. */
const ucak = (renk: string, ad: string, isikli: boolean): HTMLCanvasElement => pic(`uc:ucak:${renk}:${ad}:${isikli ? 1 : 0}`, () => {
  const g = new Pix(252, 84), r = hex(renk), a = 0xf2f4fb;
  kuyruk(g, ad, r);
  g.r(4, 36, 30, 4, dk(a, 1.3));
  // the body, round at both ends
  g.e(222, 46, 24, 12, a).r(30, 34, 194, 24, a).e(34, 44, 22, 9, a).r(30, 34, 194, 2, 0xffffff).r(26, 53, 210, 5, dk(a, 0.9)).r(24, 51, 216, 2, r);
  g.r(230, 38, 10, 5, 0x24304e).r(230, 38, 10, 1, 0x9fd4f8);
  for (let x = 52; x < 216; x += 8) g.r(x, 46, 4, 4, isikli ? 0xffe6a8 : 0x3a4a70).r(x, 46, 4, 1, isikli ? 0xfff6d8 : 0x8ab4e0);
  for (const x of [44, 218]) g.r(x, 38, 6, 14, 0xd8dcea).r(x, 38, 6, 1, OUT).r(x, 38, 1, 14, 0x9aa2ba).r(x + 5, 38, 1, 14, 0x9aa2ba);
  // the wing comes towards one, with an engine under it
  g.put(word(ad.toLocaleUpperCase("tr"), r), 66, 34);
  for (let i = 0; i < 20; i++) g.r(104 - i * 2, 56 + i, 46 - i, 1, i < 2 ? 0xffffff : blend(0xc8cede, 0x9aa2ba, i / 20));
  g.e(128, 63, 13, 6, 0xdfe4f0).e(139, 63, 3, 5, 0x2a2838).r(116, 62, 14, 2, r);
  return g.line();
});
/** The board keeps our flight highlighted, including when animations are off. */
function tabela(c: Ctx, q: Sahne, u: UcSahne, x: number, y: number, w: number): void {
  const n = 3, YER = u.pl ? ["GDN", "KRK", "PRG", "VIE", "RZE", "WRO", "BUD"] : ["TZX", "BJV", "DLM", "VAN", "GZT", "AYT", "ERZ"];
  c.drawImage(pic(`uc:tabela:${w}:${u.pl ? 1 : 0}`, () => new Pix(w, 14 + n * 13).r(0, 0, w, 14 + n * 13, OUT).r(1, 1, w - 2, 12 + n * 13, 0x14122a).r(1, 1, w - 2, 10, 0x2a2650).put(word(u.pl ? "ODLOTY" : "GİDİŞ", 0xffe04a), 5, 2)), x, y);
  for (let i = 0; i < n; i++) {
    const benim = i === 1, yy = y + 14 + i * 13, sa = benim ? u.kalkis : `${10 + ((q.tohum + i * 3) % 12)}.${(q.tohum * (i + 2)) % 6}5`, ink = benim ? (u.rotar ? "#ff7a5a" : "#ffe04a") : "#9ad8ff";
    if (benim) boyali(c, "#3a3470", x + 2, yy - 1, w - 4, 12);
    c.drawImage(harf(sa, ink), x + 5, yy);
    c.drawImage(harf(benim ? u.b : YER[(q.tohum + i * 2) % YER.length], ink), x + 40, yy);
    if (w > 134) c.drawImage(harf(benim ? (u.rotar ? `+${u.rotar} ${u.pl ? "MIN" : "DK"}` : u.pl ? "NA CZAS" : "ZAMANINDA") : (u.pl ? ["BRAMKA", "OPÓŹN.", "OSTATNI"] : ["KAPI", "RÖTAR", "SON"])[(q.tohum + i) % 3], ink), x + 72, yy);
  }
}
const harf = (t: string, ink: string): HTMLCanvasElement => pic(`uc:harf:${t}:${ink}`, () => new Pix(wordWidth(t) + 2, 13).put(word(t, hex(ink)), 0, 0));
/** The tug and its two baggage dollies are on the service lane nearest the windows. */
function hizmet(c: Ctx, q: Sahne, alt: number): void {
  const gece = isik(q).dark > 0.3;
  const tren = pic("uc:ceki", () => {
    const g = new Pix(86, 21);
    g.r(6, 14, 74, 2, 0x6b7282);
    for (const x of [2, 28]) {
      g.r(x, 8, 22, 8, 0x47638c).r(x + 2, 6, 18, 3, 0x6d91bc).r(x, 14, 22, 2, 0xf0bb61);
      for (const a of [4, 16]) g.r(x + a, 8, 2, 6, 0x323e65);
    }
    g.r(55, 11, 28, 5, 0xe69223).r(59, 4, 13, 10, 0xf8e9d1).r(61, 6, 10, 6, 0x345678).r(66, 6, 1, 6, 0xa6dcec)
      .r(76, 12, 3, 2, 0x57384d).r(64, 1, 3, 3, 0xff9226).r(81, 12, 2, 2, 0xffffd8);
    for (const x of [6, 20, 32, 46, 61, 78]) g.e(x, 17, 2, 2, OUT).p(x, 17, 0xbab9b4);
    return g.line();
  });
  const x = Math.round(mod(q.s * 18 + 28, q.W + 102)) - 88;
  c.drawImage(saatinde(tren, q, 0.4), x, alt - 21);
  if (gece) {
    boyali(c, "#ffffd6", x + 81, alt - 9, 2, 2);
    if (Math.sin(q.s * 5) > 0) isilti(c, x + 66, alt - 18, 9, "#ffc044", 0.95);
  }
}
/** The bellows meet the forward door, even on a narrow phone. */
function koruk(c: Ctx, q: Sahne, x: number, y: number, alt: number): void {
  const w = Math.max(9, q.W - x), h = alt - y - 20;
  boyali(c, "#424761", x + 9, y + 2, 6, h);
  boyali(c, "#b1bbcd", x + 10, y + 2, 2, h);
  boyali(c, "#130b1b", x + 6, y + h, 14, 4);
  boyali(c, "#7b889b", x, y - 13, w, 20);
  boyali(c, "#dce2e5", x, y - 12, w, 16);
  for (let i = x + 15; i < q.W; i += 6) {
    boyali(c, "#94a0b1", i, y - 11, 1, 14);
    boyali(c, "#f4f2ec", i + 1, y - 11, 1, 14);
  }
  for (let i = 0; i < 5; i++) boyali(c, i % 2 ? "#7b7f90" : "#45495e", x - 4 + 2 * i, y - 10, 2, 16);
  boyali(c, "#e4dfd3", x + 5, y - 14, 8, 20);
  boyali(c, "#2e4e75", x + 6, y - 11, 5, 6);
  boyali(c, "#ffc85c", x + 6, y + 4, 7, 2);
}
/** The runway stays put. Only the vehicles and their lights are in motion. */
function camekan(c: Ctx, q: Sahne, u: UcSahne, alt: number): void {
  const gece = isik(q).dark > 0.3, kapi = u.adim === "kapi";
  gokyuzu(c, q, alt - 26);
  ufuk(c, q, u.a, alt);
  boyali(c, gece ? "#2a2846" : "#8f98ac", 0, alt - 26, q.W, 26);
  boyali(c, gece ? "#4a4870" : "#c4cad8", 0, alt - 26, q.W, 2);
  for (let x = 6; x < q.W; x += 32) {
    boyali(c, "#ffd23f", x, alt - 7, 14, 1);
    boyali(c, gece ? "#77ddff" : "#ffffff", x + 7, alt - 25, 4, 2);
    if (gece) isilti(c, x + 9, alt - 24, 6, "#49beff", 0.7);
  }
  const w = Math.min(252, q.W - 10, Math.max(135, (alt - 46) * 4)), h = Math.round(w / 3), x = Math.round((q.W - w) / 2), y = alt - 10 - h;
  const X = (v: number) => x + Math.round(w * v / 252), Y = (v: number) => y + Math.round(h * v / 84);
  boyali(c, "#44455f", X(26), Y(76), X(221) - X(26), 3);
  for (const a of [105, 113, 205]) {
    boyali(c, "#505867", X(a), Y(55), 2, Y(76) - Y(55));
    boyali(c, "#130b1b", X(a) - 2, Y(76) - 3, 5, 4);
  }
  c.drawImage(saatinde(ucak(u.renk, u.hava, gece), q, 0.25), x, y, w, h);
  if (kapi) koruk(c, q, X(221), Y(47), alt);
  hizmet(c, q, alt);
  cati(c, q, u.a, alt);
}
function zemin(c: Ctx, q: Sahne, yer: number, a = "#d6d2e2"): void {
  boyali(c, a, 0, yer, q.W, q.H - yer);
  boyali(c, "#f4f2fb", 0, yer, q.W, 2);
  c.fillStyle = "#b8b2cc";
  for (let y = yer + 12, k = 14; y < q.H; y += k, k += 5) c.fillRect(0, y, q.W, 1);
  for (let i = -6; i < 7; i++) for (let y = yer + 2; y < q.H; y += 3) c.fillRect(Math.round(q.W / 2 + i * (24 + (y - yer) * 0.42)), y, 1, 3);
}
const sirada = (q: Sahne, i: number): Look => q.halk[i % Math.max(1, q.halk.length)] ?? MEMUR;

function salon(c: Ctx, q: Sahne, u: UcSahne): void {
  const yer = yerde(q), o = Math.round(q.W / 2), bw = q.W > 340 ? 146 : 68;
  camekan(c, q, u, yer - 34);
  zemin(c, q, yer - 34);
  tabela(c, q, u, Math.max(3, o - bw - 26), Math.min(yer - 86, sozAlti(q)), bw);
  // the counters
  const kx = Math.min(o + 16, q.W - 84), r = hex(u.renk);
  c.drawImage(pic(`uc:kontuar:${u.renk}`, () => { const g = new Pix(92, 52); for (const x of [0, 46]) g.r(x + 2, 18, 40, 30, 0xf2f0fa).r(x + 2, 18, 40, 5, r).r(x + 2, 18, 40, 1, lt(r, 1.7)).r(x + 2, 44, 40, 4, 0xb0a8c8).r(x + 26, 6, 13, 10, OUT).r(x + 27, 7, 11, 8, 0x5ac8f0).r(x + 31, 16, 3, 3, 0x6a6488); return g.line(); }), kx - 6, yer - 50);
  kisi(c, GOREVLI, kx + 12, yer - 27, { dir: 0 });
  boyali(c, "#f2f0fa", kx - 3, yer - 32, 40, 26); boyali(c, u.renk, kx - 3, yer - 32, 40, 5);
  const ad = yazi(u.hava.toLocaleUpperCase("tr"), "#ffffff", u.renk);
  c.drawImage(ad, Math.min(kx - 12, q.W - ad.width - 3), q.W < bw + ad.width + 7 ? 30 + (q.pay ?? 0) : yer - 70);
  // the belt that takes it away, and the curtain it goes through
  const verdi = u.yap.includes("bavul"), vx = kx + 42, uzunluk = Math.min(60, q.W - vx);
  boyali(c, "#2a2838", vx, yer - 12, uzunluk, 7); boyali(c, "#5a5670", vx, yer - 12, uzunluk, 1);
  for (let i = 0; i < 8; i++) boyali(c, "#8a86a0", vx + mod(i * 8 + q.s * 12, uzunluk), yer - 9, 2, 3);
  if (verdi) c.drawImage(valiz(BAVUL[u.bavul ?? "siyah"]), Math.round(vx + Math.min(uzunluk - 16, ara(u.p, 0.2, 1) * uzunluk)), yer - 38);
  for (let i = 0; i < 6; i++) boyali(c, i % 2 ? "#1c1830" : "#322c50", vx + uzunluk - 12 + i * 3, yer - 40, 3, 30);
  for (let i = 0; i < 4; i++) {
    const x = o - 40 - i * 21, y = yer + 10 + (i % 2) * 5;
    if (x < 6) break;
    kisi(c, sirada(q, i), x + Math.round(yumusak(ara(u.p, 0.1, 0.3)) * 10), y, { dir: 2, step: i });
    c.drawImage(valiz([0x4a9a6a, 0xd88a30, 0x7a5ab0, 0x5a6078][i]), x + 8, y - 18);
  }
  kisi(c, q.ben, o - 4, yer + 6, { dir: 2 });
  if (!verdi) c.drawImage(valiz(0x6a6488), o - 20, yer - 14);
}
/** Four familiar shapes under the moving scan line, still legible on a small screen. */
function tarayici(c: Ctx, q: Sahne, x: number, y: number): void {
  const cv = pic("uc:tarama", () => {
    const g = new Pix(60, 38).r(0, 0, 60, 38, OUT).r(1, 1, 58, 36, 0x505578).r(3, 3, 54, 31, 0x061a30);
    g.r(5, 6, 50, 25, 0x3281ba).r(6, 7, 48, 23, 0x113550).r(23, 4, 12, 2, 0x479ec2);
    // A bent pair of socks, with elastic cuffs and darker toes.
    for (const k of [8, 16]) {
      g.r(k, 10, 5, 13, 0x71f2cf).r(k + 1, 20, 7, 4, 0x71f2cf).r(k + 6, 20, 2, 4, 0x408fbf);
      g.r(k, 11, 5, 1, 0x2579a0).r(k, 13, 5, 1, 0x2579a0);
    }
    // Spine, page block and bookmark.
    g.r(25, 9, 15, 9, 0xff8244).r(27, 11, 12, 5, 0xffdb78).r(33, 10, 2, 5, 0xe94947);
    g.e(33, 24, 7, 5, 0xf2a543).e(33, 24, 4, 2, 0x113550);
    for (const [a, b] of [[28, 22], [34, 20], [38, 24], [30, 27], [35, 27]]) g.p(a, b, 0xfff1b1);
    g.r(45, 9, 5, 3, 0xabccf9).e(47, 16, 4, 4, 0x5da9ee).r(43, 16, 9, 11, 0x5da9ee)
      .r(45, 17, 5, 6, 0x285faf).r(44, 15, 1, 8, 0x9af8ff).r(52, 35, 4, 1, 0x7bfeb1);
    return g;
  });
  c.drawImage(cv, x, y);
  const beam = x + 4 + Math.round(mod(q.s * 16, 51));
  boyali(c, "#acfcff40", beam - 1, y + 3, 3, 31);
  boyali(c, "#d8ffffaf", beam, y + 3, 1, 31);
}
function guvenlik(c: Ctx, q: Sahne, u: UcSahne): void {
  const yer = yerde(q), o = Math.round(q.W / 2), ottu = u.yap.includes("ottu");
  boyali(c, "#cfd4e4", 0, 0, q.W, yer); boyali(c, "#b4bbd0", 0, yer - 70, q.W, 70);
  for (let x = o % 48; x < q.W; x += 48) boyali(c, "#bcc3d8", x, 0, 2, yer);
  for (let x = -10; x < q.W; x += 62) { boyali(c, "#ffffff", x, 24, 40, 5); isilti(c, x + 20, 28, 34, "#fffbe8", 0.5); }
  zemin(c, q, yer, "#c8c4d8");
  const kontrol = yazi(u.pl ? "KONTROLA BEZPIECZEŃSTWA" : "GÜVENLİK KONTROLÜ", "#ffffff", "#2a4a9a");
  c.drawImage(kontrol, Math.max(2, o - Math.round(kontrol.width / 2)), yer - 100 < sozAlti(q) ? 6 + (q.pay ?? 0) : yer - 100);
  // what looks into the bags, and what it sees
  c.drawImage(pic("uc:xray", () => new Pix(96, 74).r(8, 14, 62, 50, 0xe8ecf6).r(8, 14, 62, 6, 0x3a5ab0).r(14, 30, 50, 24, 0x1a1830).r(0, 54, 96, 8, 0x3a3650).r(0, 54, 96, 1, 0x7a769a).r(6, 62, 4, 12, 0x5a5670).r(84, 62, 4, 12, 0x5a5670).line()), o - 108, yer - 66);
  for (let i = 0; i < 5; i++) boyali(c, i % 2 ? "#4a3a30" : "#2c2230", o - 94 + i * 10, yer - 36, 10, 22);
  tarayici(c, q, Math.max(2, o - 82), yer - 75);
  for (let i = 0; i < 3; i++) {
    const x = o - 112 + mod(q.s * 10 + i * 36, 104);
    camdan(c, 0, 0, x > o - 100 && x < o - 44 ? 0 : q.W, q.H, () => { boyali(c, "#8a93b0", x, yer - 19, 24, 7); boyali(c, ["#3a2a20", "#2f6fd0", "#e8e0d0"][i], x + 4, yer - 23, 15, 5); });
  }
  // the gate; it is red until every pocket is empty
  const kx = Math.min(o + 30, q.W - 68);
  c.drawImage(pic("uc:kapi", () => new Pix(46, 88).r(0, 0, 46, 12, 0x5a6078).r(0, 0, 46, 2, 0xa8b0c8).r(0, 12, 8, 76, 0x7a82a0).r(38, 12, 8, 76, 0x7a82a0).r(1, 12, 2, 76, 0xc0c8dc).r(39, 12, 2, 76, 0xc0c8dc).line()), kx, yer - 80);
  const lamba = ottu ? "#ff3a4a" : "#4aff8a";
  boyali(c, lamba, kx + 18, yer - 76, 10, 4); isilti(c, kx + 23, yer - 74, 22, lamba, 0.9);
  const ben = Math.round(o - 6 + ara(u.p, 0.1, 0.95) * (kx - o + (ottu ? 14 : 49)));
  kisi(c, q.ben, ben, yer + 8, { dir: 2, pose: "walk", step: Math.floor(q.s * 3) % 4 });
  boyali(c, "#7a82a0", kx + 38, yer - 68, 8, 78); boyali(c, "#c0c8dc", kx + 39, yer - 68, 2, 78);
  kisi(c, MEMUR, kx + 56, yer + 6, { dir: 2, flip: true });
  for (let i = 0; i < 3; i++) kisi(c, sirada(q, i + 1), o - 34 - i * 19, yer + 18, { dir: 2, step: i });
  // what is still in one's pockets is shown over one's head
  const l = (["kemer", "cep", "su"] as const).filter((k) => !u.yap.includes(k));
  l.forEach((k, i) => {
    const x = Math.max(o - 20, Math.min(q.W - 18 * l.length, ben - l.length * 9)) + i * 18, y = yer - 58 + Math.round(Math.sin(q.s * 3 + i) * 2);
    c.drawImage(pic(`uc:cep:${k}`, () => {
      const g = new Pix(16, 16).r(0, 0, 16, 16, OUT).r(1, 1, 14, 14, 0xfffaf0);
      if (k === "kemer") g.r(3, 7, 10, 3, 0x6a3a20).r(6, 5, 4, 7, 0xffc93f).r(7, 7, 2, 3, 0x6a3a20);
      else if (k === "cep") g.e(5, 9, 3, 3, 0xffc93f).e(10, 6, 3, 3, 0xc8cede).e(10, 11, 2, 2, 0xd88a50);
      else g.r(6, 2, 4, 2, 0x2f6fd0).r(5, 4, 6, 9, 0x8ad4ff).r(5, 8, 6, 5, 0x4aa8f0);
      return g;
    }), x, y);
  });
}
// Three shifts on each side of the border. The officer who took the passport finishes the check.
const TEN = [0xc77b51, 0xffca96, 0xe59b6b, 0xf4b88d, 0xe7a078, 0xffcfaa];
const nobet = new WeakMap<Ctx, { pl: boolean; adim: Adim; dakika: number; yuz: number; bas: number | undefined }>();

function memurYuzu(i: number, bak: boolean, kirp: boolean): Pix {
  const g = new Pix(56, 56), pl = i >= 3, ten = TEN[i], golge = dk(ten), sac = [0x312338, 0x70312c, 0x523a40, 0xc78a47, 0x838091, 0x8c392b][i],
    lacivert = pl ? 0x24424c : 0x263b73, yaka = pl ? 0xbacdc8 : 0xaccbee, metal = pl ? 0xd2e7ee : 0xffc54c;
  // Jacket, shirt points and a clipped photographic pass.
  g.e(28, 55, 26, 13, dk(lacivert)).e(27, 53, 24, 11, lacivert).r(21, 35, 14, 11, golge);
  for (let t = 0; t < 9; t++) {
    g.r(16 + t, 42 + t, 24 - 2 * t, 1, yaka);
    g.r(26, 45 + t, 4, 1, dk(lacivert, 2));
  }
  g.r(24, 45, 8, 2, OUT).r(16, 48, 6, 1, metal).r(34, 48, 8, 7, 0xf4f1d7).r(36, 47, 4, 2, OUT)
    .r(35, 50, 3, 4, lacivert).r(39, 51, 2, 1, 0x99404c);
  for (const x of [7, 41]) g.r(x, 45, 8, 3, dk(lacivert, 2)).r(x + 1, 45, 5, 1, metal).r(x + 6, 46, 1, 1, metal);
  if (pl) g.r(48, 50, 4, 2, 0xfaf4ef).r(48, 52, 4, 2, 0xcb2448);
  // A low bun, a blunt bob, or long hair held back by a narrow barrette.
  if (i === 1) g.e(41, 30, 8, 8, dk(sac)).r(44, 25, 2, 7, lt(sac));
  if (i === 3 || i === 5) g.e(28, 25, 17, 18, dk(sac)).r(11, 20, 34, i === 3 ? 15 : 21, dk(sac));
  const large = i === 0 || i === 4;
  g.e(28, 19, 15, 16, sac).e(14, 26, 3, 4, ten).e(42, 26, 3, 4, golge)
    .e(28, 25, 13, 16, golge).e(27, 24, 12, 16, ten).r(large ? 19 : 22, 33, large ? 18 : 12, 7, golge)
    .r(large ? 19 : 22, 32, large ? 16 : 10, 6, ten).r(23, 38, 8, 1, lt(ten));
  if (i === 0 || i === 3) {
    // Peaked cap, brass button and piping.
    g.e(28, 9, 18, 7, lacivert).r(12, 9, 32, 5, lacivert).r(13, 13, 30, 2, metal)
      .e(28, 15, 16, 3, OUT).r(16, 15, 15, 1, 0x505376).e(28, 9, 4, 4, metal).r(26, 7, 3, 3, 0xffffff);
  } else if (i === 2) {
    for (let x = 15; x < 44; x += 4) g.e(x, 8 + x % 3, 4, 5, sac).r(x - 1, 6 + x % 3, 2, 1, lt(sac));
    g.r(15, 15, 2, 7, sac).r(39, 15, 2, 7, sac);
  } else if (i === 4) {
    g.e(28, 11, 11, 3, ten).r(14, 15, 3, 7, lt(sac)).r(39, 15, 3, 7, lt(sac)).r(23, 14, 10, 1, golge);
  } else {
    const x = i === 1 ? 21 : 35;
    g.e(x, 9, 10, 6, sac).e(x, 6, 6, 2, lt(sac)).r(14, 11, 3, 11, sac).r(39, 11, 3, 11, sac);
    if (i === 5) g.r(13, 15, 5, 2, metal).r(12, 24, 1, 12, sac);
  }
  const gozluk = i === 1 || i === 4;
  for (const x of [22, 34]) {
    g.r(x - 3, 19, 6, large ? 2 : 1, dk(sac)).p(x - 4, 20, dk(sac));
    if (gozluk) g.r(x - 5, 21, 11, 8, OUT).r(x - 4, 22, 9, 6, lt(ten)).r(x - 4, 22, 3, 1, 0xfff8e7);
    if (kirp) g.r(x - 3, 25, 6, 1, OUT);
    else g.r(x - 3, 23, 6, 3, 0xfff7de).r(x - 3, 22, 6, 1, OUT).r(x - 1, bak ? 23 : 24, 3, 3, OUT).p(x, bak ? 23 : 24, 0xfff7de);
    g.r(x - 2, 29, 4, 1, blend(ten, 0xb32e42, 0.36));
  }
  if (gozluk) g.r(27, 23, 2, 1, OUT);
  g.r(27, 26, 2, 4, lt(ten)).r(29, 27, 1, 4, golge).r(26, 30, 3, 1, dk(ten, 2))
    .r(25, 34, 7, bak ? 2 : 1, i === 5 ? 0xa52848 : 0x703242);
  if (i === 0) g.r(23, 31, 10, 2, sac).r(21, 32, 3, 3, sac).r(32, 32, 3, 3, sac);
  if (i === 2) for (let x = 21; x < 36; x += 2) g.p(x, 36 + x % 3, dk(ten, 2));
  if (i === 5) for (let x = 19; x <= 37; x += 3) g.p(x, 28 + x % 2, dk(ten, 1.6));
  return g.line();
}

// The tilted reader on a short screen puts the stamping page nearest the officer's hand.
function pasaport(ben: Look, yan: boolean): Pix {
  const g = new Pix(104, 54), sayfa = 0xf6edd4, kimlik = yan ? 53 : 3, vize = yan ? 3 : 53;
  g.r(1, 1, 102, 52, 0x7b1735).r(3, 4, 98, 47, 0xb99c89).r(3, 3, 97, 46, sayfa)
    .r(50, 3, 3, 46, 0xe1c8a9).r(51, 3, 1, 46, 0xbd9a80).r(53, 4, 46, 1, 0xfffbec);
  g.put(portrait(ben, "calm"), kimlik + 2, 6);
  for (let n = 0; n < 7; n++) g.r(kimlik + 39, 8 + n * 5, 6 - n % 3, 2, 0x947964);
  for (let j = 0; j < 13; j++) g.r(kimlik + 3 + j * 3, 44, 2, j % 3 + 1, 0x57455a);
  for (let n = 0; n < 6; n++) g.r(vize + 2, 14 + n * 6, 43, 1, 0xe7d7bb);
  return g.e(vize + 12, 14, 8, 8, 0x97b4c5).e(vize + 12, 14, 6, 6, sayfa)
    .r(vize + 6, 13, 13, 2, 0x97b4c5).r(vize + 23, 8, 19, 11, 0xd2a0a1)
    .r(vize + 24, 9, 17, 9, sayfa).r(vize + 26, 12, 12, 2, 0xd2a0a1).line();
}

function evrak(pl: boolean): Pix {
  const g = new Pix(24, 53), cam = 0xe0eff2;
  for (let y = 30; y >= 24; y -= 3) g.r(3, y, 19, 21, 0x77647c).r(3, y, 19, 20, y === 24 ? 0xfff6dd : 0xcac1ad);
  g.r(5, 26, 9, 2, 0xa73b50);
  for (let y = 30; y < 40; y += 3) g.r(5, y, 14 - y % 4, 1, 0x91848e);
  g.l(20, 29, 10, 42, 0x172144).l(19, 29, 9, 42, 0x2967ae).r(18, 30, 2, 2, 0xffc354);
  g.e(12, 19, 10, 2, 0xa5b4c2).e(12, 18, 10, 2, cam);
  if (pl) g.e(18, 11, 5, 6, cam).e(18, 11, 3, 4, 0x594045).r(3, 5, 14, 13, cam)
    .r(13, 6, 4, 11, 0x9fa5ba).r(3, 13, 14, 3, 0xcf3455).e(10, 5, 7, 2, cam).e(10, 5, 6, 1, 0x572634);
  else g.e(12, 14, 6, 5, cam).r(8, 4, 8, 10, cam).e(12, 4, 6, 3, cam).e(12, 4, 5, 2, 0xa3461c)
    .r(9, 5, 6, 10, 0xb02e17).e(12, 14, 5, 4, 0x82202a).r(8, 12, 1, 3, 0xff9651).l(13, 6, 18, 1, 0xfff8d9);
  return g.line();
}

/** Pick up the wooden stamp by its knob. The metal shank sinks into the base on impact. */
function damgaSapi(i: number, elle: boolean, basili: boolean): Pix {
  const g = new Pix(24, 28), y = basili ? 3 : 0, ten = TEN[i];
  g.r(1, 20, 22, 6, 0x652b27).r(1, 20, 22, 2, 0xd88a50).r(3, 22, 4, 2, 0xb85b36).r(2, 25, 20, 2, OUT)
    .r(8, 17, 8, 3, 0x857c8b).r(10, 10, 4, 10, 0xffedab).r(12, 10, 2, 10, 0xb77029)
    .e(12, 7 + y, 6, 6, 0x762538).e(11, 6 + y, 5, 4, 0xca443a).r(9, 3 + y, 3, 2, 0xffb578);
  if (elle) {
    g.r(1, 5 + y, 10, 10, dk(ten)).r(6, 7 + y, 11, 8, dk(ten));
    for (let j = 0; j < 3; j++) g.r(7 + 4 * j, 5 + y + j, 3, 7, ten).r(7 + 4 * j, 5 + y + j, 3, 1, lt(ten));
    g.r(2, 4 + y, 7, 8, ten).r(6, 3 + y, 7, 3, ten).r(10, 3 + y, 3, 2, lt(ten));
  }
  return g.line();
}

// A full passport, a cup and an open ink pad fit even on a 160-pixel counter.
function gise(c: Ctx, q: Sahne, u: UcSahne): void {
  const { W, H, tod } = q, { pl, adim, gise: g } = u, o = Math.floor(W / 2), pay = q.pay ?? 0;
  const once = nobet.get(c), ayni = once && once.adim === adim && once.pl === pl && mod(tod - once.dakika, 1440) <= 1;
  const i = ayni ? once.yuz : (pl ? 3 : 0) + Math.floor(mod(tod - 360, 1440) / 480);
  // The simulation records the whole minute. Take the fraction at the gesture, or resume an already stamped page.
  const bas = g?.damga ? (ayni ? (once.bas ?? (g.dm < 1 ? g.dm : 0)) : 0) : undefined;
  nobet.set(c, { pl, adim, dakika: tod, yuz: i, bas });
  const dm = g?.damga ? Math.max(0, g.dm - (bas ?? 0)) : -1, vur = dm >= 0.35 && dm < 0.43, elle = dm >= 0 && dm < 0.98;
  const yan = W >= 224 && H < 268, ust = (H < 230 ? 71 : 108) + pay, bos = H - ust - (W < 218 ? 55 : 32);
  const k = !yan && bos >= 181 && W >= 185 ? 2 : 1;
  const masa = yan ? ust + 56 + Math.max(0, Math.floor((bos - 75) / 2)) : ust + 56 * k + Math.max(0, Math.floor((bos - 56 * k - 64) / 2));
  const yuzX = o - (yan ? 39 : 14 * k), koyu = pl ? "#183536" : "#182551";
  c.save();
  c.imageSmoothingEnabled = false;
  // Slats over the cabin, a recessed strip light and the metal uprights in front of the reflected queue.
  boyali(c, pl ? "#384955" : "#46547a", 0, 0, W, masa);
  const ustluk = Math.max(24 + pay, masa - 64 * k);
  boyali(c, pl ? "#9e6750" : "#324879", 0, 0, W, ustluk);
  for (let y = 2; y < ustluk; y += 6) {
    boyali(c, pl ? "#cd9064" : "#506493", 0, y, W, 1);
    boyali(c, pl ? "#673e3d" : "#1a2955", 0, y + 3, W, 2);
  }
  boyali(c, koyu, 0, ustluk - 4, W, 6);
  boyali(c, "#b8fbf4", 0, ustluk, W, 1);
  for (let x = o % 42; x < W; x += 42) {
    boyali(c, pl ? "#638082" : "#697fac", x, ustluk + 3, 40, masa - ustluk);
    boyali(c, pl ? "#829893" : "#8496b2", x, ustluk + 5, 38, 2);
  }
  c.globalAlpha = 0.35;
  for (let n = -4; n <= 4; n++) kisi(c, sirada(q, n + 4), o + n * 43, masa - 8, { dir: 0, step: n + 4 });
  c.globalAlpha = 0.15;
  for (const x of [o - 76, o + 29]) for (let y = ustluk; y < masa; y++) {
    const a = x + (masa - y) * 0.36;
    boyali(c, "#d1fdff", a, y, 9, 1); boyali(c, "#ffffff", a + 12, y, 2, 1);
  }
  c.globalAlpha = 1;
  for (const x of [4, W - 11]) {
    boyali(c, "#1a2039", x, 0, 7, masa); boyali(c, "#8498b7", x + 1, 0, 4, masa); boyali(c, "#d9f3ef", x + 2, 0, 1, masa);
  }
  const yaz = yazi(pl ? "KONTROLA PASZPORTOWA" : adim === "giris" ? "PASAPORT · GİRİŞ" : "PASAPORT · ÇIKIŞ", "#ffffff", koyu);
  c.drawImage(yaz, o - Math.round(yaz.width / 2), 4 + pay);
  const bak = dm < 0 ? !!g?.soru || !!g?.ister : dm > 0.7, kirp = mod(q.s + i * 1.1 + 0.43, 4.4) < 0.11;
  const yuz = pic(`uc:nobet:${i}:${bak}:${kirp}`, () => memurYuzu(i, bak, kirp));
  c.drawImage(yuz, yuzX - 28 * k, masa - 56 * k, 56 * k, 56 * k);

  // The opening in the glass and a raised tray to the side on landscape screens.
  boyali(c, "#643c42", 0, masa, W, H - masa); boyali(c, "#d79565", 0, masa, W, 3); boyali(c, "#98553d", 0, masa + 3, W, 5);
  for (let y = masa + 10; y < H; y += 9) {
    boyali(c, "#503038", 0, y, W, 1); boyali(c, "#815049", 8, y + 2, W - 16, 1);
  }
  const px = o + (yan ? 5 : -52), gir = Math.round((1 - yumusak(ara(u.p, 0, 0.08))) * 4);
  const py = masa + (yan ? -42 : 4) + gir + (vur ? 2 : 0), izX = px + (yan ? 26 : 76), izY = py + 35;
  boyali(c, "#141024", px - 2, py - 5, 108, 61);
  boyali(c, "#94a9bd", px - 1, py - 4, 106, 1);
  if (yan) {
    boyali(c, "#4b2b39", yuzX - 56, masa - 15, 28, 15);
    boyali(c, "#e9a270", yuzX - 56, masa - 15, 28, 2);
  }
  c.drawImage(pic(`uc:evrak:${pl}`, () => evrak(pl)), yan ? yuzX - 53 : px - 26, masa + (yan ? -35 : 2));
  c.drawImage(pic(`uc:pasaport:${yan}:${JSON.stringify(q.ben)}`, () => pasaport(q.ben, yan)), px, py);
  const pedX = yan ? px - 18 : px + 117, pedY = masa + (yan ? 10 : 30);
  c.drawImage(pic("uc:ped", () => new Pix(24, 23).r(1, 1, 22, 21, 0x8394ad).r(2, 2, 20, 8, 0x3d4160).r(3, 3, 18, 1, 0xc8dfef)
    .r(1, 10, 22, 2, OUT).r(2, 12, 20, 8, 0x22143f).r(4, 13, 17, 1, 0x5d3c8d).r(9, 20, 6, 2, 0xf9cc7d).line()), pedX - 12, pedY - 15);
  if (g?.damga && dm >= 0.35) {
    const ret = g.damga === "ret", renk = ret ? 0xc52640 : 0x14734c;
    const metin = ret ? (pl ? "ODMOWA" : "RET") : pl ? (adim === "giris" ? "WJAZD" : "WYJAZD") : "GEÇTİ";
    const iz = pic(`uc:iz:${metin}`, () => {
      const w = wordWidth(metin) + 10;
      return new Pix(w, 19).r(0, 0, w, 19, renk).r(2, 2, w - 4, 15, 0xf6edd4).r(3, 3, w - 6, 13, renk)
        .r(4, 4, w - 8, 11, 0xf6edd4).put(word(metin, renk), 4, 4);
    });
    c.drawImage(iz, izX - Math.floor(iz.width / 2), izY - 9);
  }
  // Lift from the pad, move over the page, accelerate down, hold, then return by the same hand.
  const yol = yumusak(ara(dm, 0.04, 0.26)) - yumusak(ara(dm, 0.61, 0.96));
  const kalk = yumusak(ara(dm, 0, 0.19)) - ara(dm, 0.22, 0.35) ** 3 + yumusak(ara(dm, 0.5, 0.64)) - yumusak(ara(dm, 0.71, 0.97));
  const x = Math.round(pedX + (izX - pedX) * yol), y = Math.round(pedY + (izY + 5 - pedY) * yol - (yan ? 17 : 26) * kalk);
  if (elle) {
    const omuz = yuzX + 18 * k, bilek = x - 10, bitis = y - (vur ? 15 : 18), basla = masa - 6 * k;
    const boy = Math.max(1, Math.abs(omuz - bilek), Math.abs(basla - bitis));
    for (let n = 0; n <= boy; n++) {
      const a = n / boy, sx = Math.round(omuz + (bilek - omuz) * a), sy = Math.round(basla + (bitis - basla) * a + 19 * a * (1 - a));
      boyali(c, "#161129", sx - 5, sy - 6, 11, 13);
      boyali(c, n > boy - 4 ? "#deeff4" : koyu, sx - 4, sy - 5, 9, 11);
      boyali(c, pl ? "#568785" : "#4e66a3", sx - 4, sy - 5, 9, 2);
    }
  }
  c.drawImage(pic(`uc:sap:${i}:${elle}:${vur}`, () => damgaSapi(i, elle, vur)), x - 12, y - 27);
  if (vur) for (const d of [-1, 1]) {
    boyali(c, "#ffcc57", x + d * 16 - 1, y - 2, 3, 1);
    boyali(c, "#ffe987", x + d * 15, y - 6, 2, 2);
  }
  if (g?.ister && !g.damga) {
    const ad = { pas: pl ? "Paszport" : "Pasaport", harc: "Harç pulu", vize: pl ? "Wiza" : "Vize" }[g.ister];
    balon(c, yan ? yuzX - 29 : yuzX + 18 * k + 10, masa - (yan ? 35 : 25 * k), ad, yan, W);
  }
  c.restore();
}
function kapida(c: Ctx, q: Sahne, u: UcSahne): void {
  const yer = Math.min(yerde(q), q.H - 50), o = Math.round(q.W / 2), son = u.p > 0.86;
  camekan(c, q, u, yer - 22);
  zemin(c, q, yer - 22, "#cfcadd");
  const t = yazi(`${u.pl ? "BRAMKA" : "KAPI"} ${200 + (q.tohum % 30)}`, "#1a1424", "#ffd23f");
  const yan = q.H < 230, ty = yan ? yer - 57 : 10 + (q.pay ?? 0);
  c.drawImage(t, yan ? q.W - t.width - 3 : Math.min(o + 20, q.W - t.width - 3), ty);
  const n = yazi(u.rotar ? `${u.no} · +${u.rotar} ${u.pl ? "MIN" : "DK"}` : u.no, u.rotar ? "#ff8a6a" : "#9ad8ff", "#14122a");
  c.drawImage(n, yan ? q.W - n.width - 3 : Math.min(o + 20, q.W - n.width - 3), ty + 16);
  // rows of seats; one of them is one's own
  const koltuk = pic(`uc:koltuk:${u.renk}`, () => { const g = new Pix(100, 30); for (let i = 0; i < 4; i++) g.r(2 + i * 24, 2, 21, 13, 0x3a4a80).r(2 + i * 24, 2, 21, 2, 0x7a8ac8).r(2 + i * 24, 15, 21, 5, 0x2a3460); g.r(0, 20, 100, 3, 0x9aa2ba).r(10, 22, 3, 8, 0x6a7290).r(87, 22, 3, 8, 0x6a7290); return g.line(); });
  const on = yan ? yer - 11 : yer + 22;
  for (const [x, y, k] of [[o - (yan ? 154 : 96), yer - 16, 0], [o + (yan ? 54 : 8), yer - 16, 1], [o - (yan ? 50 : 60), on, 2]] as const) {
    if (k === 2 && u.uyku) continue;
    c.drawImage(koltuk, x, y);
    for (let i = 0; i < 4; i++) if (rnd(q, i, 71 + k) < 0.55 && !(k === 2 && i === 1)) kisi(c, sirada(q, i + k * 2), x + 13 + i * 24, y + 24, { dir: 0, pose: son ? "idle" : "sit" });
  }
  if (u.uyku) {
    c.drawImage(koltuk, o - (yan ? 50 : 60), on);
    c.save(); c.translate(o - 14, on + 14); c.rotate(-Math.PI / 2); kisi(c, q.ben, 0, 16, { dir: 0, blink: true }); c.restore();
    for (let i = 0; i < 3; i++) { const f = mod(q.s * 0.5 + i / 3, 1); c.globalAlpha = 1 - f; c.drawImage(harf("Z", "#ffffff"), o + 14 + Math.round(f * 14), on - 2 - Math.round(f * 26)); c.globalAlpha = 1; }
  } else kisi(c, q.ben, o - (yan ? 13 : 23), on + 24, { dir: u.yap.includes("izle") ? 1 : 0, pose: son || u.yap.includes("izle") ? "idle" : "sit" });
}
/** Looking down past the cloud deck. Keep the crossing, headland or cluster of towers in the middle 120 pixels.
 * The lighted streets follow the same blocks as the daytime streets. Each strip is painted just once per light. */
const kusbakisi = (kod: string, gece: boolean, kar: boolean): HTMLCanvasElement => pic(`uc:kent:${kod}:${gece}:${kar}`, () => {
  const g = new Pix(512, 92), o = g.w / 2, varsova = kod === "WAW", ankara = kod === "ESB", izmir = kod === "ADB";
  const ton = (gun: Ink, aksam: Ink): Ink => gece ? aksam : gun;
  const su = ton(izmir ? 0x278eaa : varsova ? 0x54999f : 0x3077aa, 0x141638), dalga = ton(lt(su, 2), 0x29446a);
  const agac = ton(kar ? 0xa3b6c7 : 0x39826c, 0x182341), tas = ton(0xffeac8, 0xffbd7d), cam = ton(0x547da0, 0xffe493);
  const zemin = ton(kar ? 0xdfe9f3 : ankara ? 0xd09f70 : 0x93a079, 0x2b2553), yol = ton(0x848098, 0x734063);
  const tepe = ton(ankara ? 0xba9091 : 0x879ac0, 0x3a2e63), kiremit = ton(kar ? 0xe6f6fb : 0xd9644b, 0x492752);
  // Distant ridges, stepped streets, courtyards and roof terraces.
  for (let x = 0; x < g.w; x++) {
    const h = Math.round((varsova ? 12 : 8) + Math.sin(x / 9) * 2 + Math.sin(x / 22) * (varsova ? 1 : 5));
    g.r(x, h, 1, 15, tepe).r(x, h + 5, 1, 13, dk(tepe)).r(x, 19, 1, g.h, zemin);
  }
  const blok = (x: number, y: number, w: number, h: number, renk: Ink): void => {
    const b = y - h;
    g.r(x + 2, y, w + 1, 2, dk(zemin, 2)).r(x, b, w, h, renk).r(x + w - 2, b, 2, h, dk(renk, 2));
    g.r(x, b - 1, w, 2, kiremit).r(x, b - 1, w, 1, lt(kiremit));
    for (let j = y - 2; j > b; j -= 3) for (let i = x + 1; i < x + w - 1; i += 2)
      g.p(i, j, (i * 7 + j * 3) % 11 < 4 ? cam : dk(renk, 2));
  };
  for (let y = 23; y <= 101; y += y < 36 ? 6 : 10) {
    for (let x = -4; x < g.w;) {
      const n = ((x + 9) * 41 + y * 77 + x * y * 3) % 101, b = y + Math.round(Math.sin(x / 31 + y / 27) * 3), w = (y < 36 ? 4 : 6) + n % 4;
      g.r(x, b, w + 2, 2, yol).p(x, b, tas).p(x + 3, b, gece ? 0xf88c60 : 0xffffff);
      if (n < 21) g.e(x + 3, b - 3, 5, 3, dk(agac)).e(x + 2, b - 4, 4, 2, agac);
      else blok(x, b, w, 3 + n % (y < 36 ? 4 : 8), ton([0xd5b2a7, 0xffdcb2, 0xbec8db][n % 3], 0x453a6b));
      x += w + 2;
    }
  }
  if (ankara) {
    // A lit boulevard winds across the ochre slopes towards Kocatepe and the round deck of Atakule.
    for (let y = 22; y < 92; y++) {
      const x = o + Math.round(Math.sin(y / 15) * 9);
      g.r(x - 3, y, 7, 1, yol).p(x, y, zemin);
      if (y % 3 === 0) g.p(x - 2, y, tas).p(x + 2, y, gece ? 0xff745a : tas);
    }
    const m = o - 33, a = o + 28, kursun = ton(0x536389, 0x63568c);
    g.e(m, 64, 22, 7, dk(zemin)).r(m - 14, 51, 28, 12, tas).e(m, 50, 9, 8, kursun).e(m - 2, 48, 6, 5, lt(kursun));
    for (let k = -12; k <= 12; k += 6) g.e(m + k, 53, 4, 3, kursun).r(m + k - 1, 57, 3, 5, dk(kursun));
    for (const i of [-17, -12, 12, 17]) {
      const y = Math.abs(i) === 17 ? 40 : 34;
      g.r(m + i, y, 2, 63 - y, tas).r(m + i, y - 5, 1, 6, kursun).p(m + i, y - 6, 0xff8741);
      for (let j = 2; j < 14; j += 5) g.r(m + i - 1, y + j, 4, 1, 0xfff4c8);
    }
    g.e(a, 75, 22, 7, agac).e(a, 74, 12, 4, dk(agac)).r(a - 3, 36, 7, 39, tas).r(a + 1, 36, 3, 39, dk(tas, 2));
    g.e(a, 38, 9, 5, dk(tas)).e(a, 33, 13, 6, tas).r(a - 12, 32, 24, 4, dk(kursun)).e(a, 30, 12, 4, 0xfff3d9)
      .e(a, 28, 8, 4, kursun).r(a, 17, 1, 9, tas).p(a, 16, 0xff554f);
    for (let i = -10; i <= 10; i += 3) g.r(a + i, 34, 2, 1, cam);
    return g;
  }
  // The negative space is the water. Only the Gulf runs out before it crosses the frame.
  for (let x = 0; x < g.w; x++) {
    const d = x - o, a = Math.round((varsova ? 37 : 31) + 3 * Math.sin(d / 19) + 2 * Math.sin(d / 8));
    const b = Math.round(varsova ? a + 13 : izmir ? Math.min(78, 58 - d * 0.69) : 71 - 5 * Math.sin(d / 16));
    if (b <= a) continue;
    g.r(x, a - 2, 1, b - a + 5, agac).r(x, a, 1, b - a, su).p(x, b, tas).p(x, a, dalga);
    if (x % 4 === 0) g.p(x, a - 1, tas).p(x, b + 2, tas);
    if (x % 13 === 0) g.r(x, a + 1, 1, Math.min(5, b - a), gece ? 0xb85a65 : dalga);
    if (x % 7 === 0) g.r(x, a + (x * 13) % (b - a), 3, 1, dalga);
  }
  const tekne = (x: number, y: number): void => {
    g.l(x - 12, y - 1, x, y, dalga).l(x - 12, y + 3, x, y + 1, dalga)
      .r(x, y, 10, 2, 0xfff7de).r(x + 2, y - 2, 5, 2, cam).r(x + 4, y - 3, 2, 1, 0xff694b).r(x + 1, y + 2, 8, 1, dk(su));
  };
  if (kod === "IST") {
    // Two suspension towers, a sagging cable between them and the shadow of the deck in the strait.
    const kablo = ton(0xfff7e6, 0xff6374);
    for (let i = -55; i <= 55; i++) {
      const x = o + i, y = 49 + Math.round(i * 0.55), b = y - Math.round(6 + 18 * (Math.min(Math.abs(i), 30) / 30) ** 2 - Math.max(0, Math.abs(i) - 30) * 0.91);
      if (Math.abs(i) < 28) g.r(x - 6, y + 6, 1, 4, dk(su, 2));
      g.r(x, y, 1, 5, 0x2b3053).r(x, y, 1, 3, gece ? 0x8d66cf : 0xa799a0);
      if (i % 4 === 0) g.r(x, b, 1, y - b, kablo).p(x, y + 1, 0xffeeac);
      g.p(x, b, kablo);
    }
    for (const i of [-30, 30]) {
      const x = o + i, y = 49 + Math.round(i * 0.55);
      for (const j of [-4, 4]) g.r(x + j, y - 25, 2, 32, tas).p(x + j, y - 26, 0xff4a62);
      g.r(x - 4, y - 24, 10, 2, tas).r(x - 4, y - 18, 10, 1, tas);
    }
    tekne(o - 39, 55); tekne(o + 34, 42);
  } else if (kod === "SAW") {
    // The Princes' Islands, wooded ridges above the waterfronts and small wakes in the Sea of Marmara.
    for (const [i, y, w] of [[-98, 40, 16], [-55, 44, 14], [-24, 50, 12], [4, 42, 13], [39, 52, 20], [89, 44, 11]]) {
      const x = o + i;
      g.e(x, y + 2, w + 2, 6, dalga).e(x, y, w, 7, dk(agac)).e(x - 3, y - 3, w * 0.66, 6, agac).e(x + 4, y - 5, w * 0.42, 6, lt(agac));
      for (let j = -w + 3; j < w - 3; j += 3) g.r(x + j, y + 4 - Math.round(j * j * 4 / (w * w)), 2, 2, tas).p(x + j, y + 2, kiremit);
    }
    g.l(o - 54, 70, o - 48, 61, tas).r(o - 48, 61, 23, 1, tas);
    for (let x = o - 44; x < o - 23; x += 4) g.r(x, 64, 1, 7, tas).r(x + 1, 65, 1, 3, 0xfff6ce);
    tekne(o + 4, 59);
  } else if (izmir) {
    // Alsancak port across the bay, a ferry, the green curve of the Kordon and its apartment blocks.
    for (let i = -52; i < -15; i += 14) {
      const x = o + i;
      g.r(x - 1, 24, 3, 11, 0xdc4e47).r(x - 5, 26, 15, 2, 0xf97448).l(x, 22, x + 9, 26, tas).p(x, 21, 0xff674b);
    }
    tekne(o - 31, 52);
    for (let i = -25; i < 36; i++) {
      const x = o + i, y = 61 - Math.round(i * 0.69);
      g.r(x, y, 1, 6, agac).p(x, y + 6, tas);
      if (i % 7 === 0) g.r(x, y - 4, 1, 7, dk(tas, 2)).e(x, y - 4, 3, 2, dk(agac)).p(x + 1, y - 5, lt(agac));
    }
    for (let i = 54; i > -16; i -= 7) {
      const x = o + i, y = Math.min(89, 78 - Math.round(i * 0.65)), h = i === 47 ? 26 : 12 + i % 4;
      blok(x, y, 7, h, i % 2 ? tas : ton(0xeac1af, 0x77629a));
      for (let j = 0; j < h; j += 4) g.r(x, y - h + j, 5, 1, ton(0xfffaf2, 0xf69870));
    }
  } else if (varsova) {
    // Warsaw's stepped clock tower, Vistula bridges and the National Stadium's red and white basket.
    const a = o - 28, b = o + 10;
    for (const i of [-59, 47]) g.l(o + i, 30, o + i + 12, 58, tas).l(o + i + 2, 30, o + i + 14, 58, yol);
    for (let i = -3; i <= 3; i++) blok(a + i * 7, 32, 6, 11 + ((i + 4) * 7) % 11, ton(0x829ab6, 0x56508a));
    g.r(a - 4, 13, 9, 19, tas).r(a - 2, 8, 5, 6, dk(tas)).r(a, 1, 1, 8, tas).p(a, 1, 0xff5c62).e(a + 0.5, 10.5, 1.5, 1.5, 0xffffd6);
    for (let i = -3; i <= 3; i += 2) g.r(a + i, 16, 1, 14, dk(tas, 2));
    g.e(b, 78, 43, 12, dk(agac)).e(b, 73, 38, 12, 0xd63651);
    for (let i = -36; i <= 36; i += 3) {
      const y = 65 + Math.round(Math.sqrt(1 - (i / 37) ** 2) * 11);
      g.l(b + i, y - 12, b + i, y + 4, 0xeee6df).r(b + i, y + (i % 2 ? 4 : 1), 2, 3, tas);
    }
    g.e(b, 66, 38, 11, ton(0xfff7ea, 0xe4b1c3));
    for (let i = -35; i <= 35; i += 4) g.l(b, 65, b + i, 65 + Math.sqrt(1 - (i / 37) ** 2) * 11, 0xa49ab3);
    g.e(b, 65, 19, 5, dk(agac)).e(b, 65, 15, 4, agac).r(b - 8, 63, 16, 4, ton(0x97be68, 0xc7e991));
  }
  return g;
});
/** Three drifting shelves of cumulus, first lit along their top edges at dusk. */
function bulutDenizi(c: Ctx, q: Sahne, y: number, v: number): void {
  const l = isik(q), gece = l.dark > 0.36, turuncu = !gece && l.r - l.b > 34;
  for (let i = 0; i < 3; i++) {
    const kat = pic(`uc:kume:${i}:${gece}:${turuncu}`, () => {
      const g = new Pix(176, 64);
      const renk = gece ? 0x645699 : turuncu ? 0xffc796 : 0xfefaff, alt = gece ? 0x24204d : turuncu ? 0x775783 : 0x93add8;
      // Wrap the contours so adjacent copies form one bank, even at low scroll speeds.
      for (let s = 0; s < 2; s++) for (let n = 0; n < 13; n++) {
        const x = (n * 43 + i * 23 + s * 37) % g.w, r = 7 + (n * 7 + i * 9) % 13, b = 20 + s * 13 + n % 7;
        for (const a of [x - g.w, x, x + g.w]) {
          g.e(a, b, r + 6, r * 0.72, renk).e(a - 2, b + 4, r + 7, r * 0.65, blend(renk, alt, 0.32 + s * 0.3))
            .e(a, b + 10, r + 9, r * 0.6, alt).r(a - 10, b + 11, 24, 32, alt);
        }
      }
      return g;
    });
    for (let x = -Math.round(mod(v * (0.08 + i * 0.15), kat.width)); x < q.W; x += kat.width)
      c.drawImage(kat, x, y + i * 28);
  }
}
/** The seated sprite has its shoulders 14 pixels above its feet. */
export const cabinRow = (floor: number) => ({ feet: floor - 11, scale: 2, arm: floor - 32 });

/** The back, the cushion and the floor runners. The armrest is in front of the passenger. */
function cabinSeat(colour: Ink): Pix {
  const g = new Pix(46, 70), shade = dk(colour, 2.2), seam = lt(colour, 1.5);
  g.r(4, 52, 30, 5, 0x4f4863).r(14, 56, 6, 11, 0x736a85).r(15, 58, 1, 8, 0xbfbad2)
    .r(32, 56, 5, 11, 0x736a85).r(33, 58, 1, 8, 0xbfbad2).r(9, 66, 34, 3, 0x484162)
    .r(6, 45, 37, 10, shade).r(8, 44, 34, 7, colour).r(9, 44, 32, 2, seam);
  for (let i = 0; i < 49; i++) {
    const x = 1 + Math.floor(i / 9);
    g.r(x, 3 + i, 12, 1, shade).r(x + 1, 3 + i, 8, 1, colour).r(x + 2, 3 + i, 1, 1, seam);
  }
  g.r(1, 4, 15, 14, 0xc0bfd5).r(3, 2, 12, 14, 0xfffbf0).r(14, 4, 2, 11, 0xe4e2ec)
    .r(5, 9, 7, 3, colour).r(7, 8, 4, 5, colour).r(1, 26, 3, 15, 0x675979).r(2, 27, 1, 10, 0xa9a2c1);
  return g.line();
}

/** Above the clouds: from outside while it climbs and while it comes down, from one's own seat between. */
function gokte(c: Ctx, q: Sahne, u: UcSahne): void {
  const o = Math.round(q.W / 2), dis = u.p < 0.17 || u.p > 0.84, sar = u.sarsinti && !q.still ? Math.round(Math.sin(q.s * 31) * 3) : 0, v = u.p * 2600 + q.s * 26;
  const acik = { ...q, yol: v * 3, bulut: false, yagmur: false }, gece = isik(q).dark > 0.36;
  if (dis) {
    const kalk = u.p < 0.5, kod = kalk ? u.a : u.b, dik = q.H > q.W;
    const pist = kalk ? 1 - yumusak(ara(u.p, 0.012, 0.08)) : yumusak(ara(u.p, 0.946, 0.992));
    const ortu = kalk ? yumusak(ara(u.p, 0.09, 0.154)) : 1 - yumusak(ara(u.p, 0.845, 0.896));
    const kent = kusbakisi(kod, gece, kod === "WAW" && q.kis);
    const h = Math.round(Math.min(128, Math.max(82, q.H * 0.32), q.W * 0.6)), w = Math.max(q.W + 58, Math.round(kent.width * h / kent.height));
    const x = Math.round(o - w / 2 + 22 - 44 * ara(u.p, kalk ? 0 : 0.84, kalk ? 0.17 : 1)), y = q.H - h;
    c.save();
    c.imageSmoothingEnabled = false;
    gokyuzu(c, acik, y + 26);
    c.drawImage(gece ? kent : saatinde(kent, q), x, y, w, h);
    if (ortu) {
      const ust = q.H - Math.round(ortu * Math.min(h, 105));
      bulutDenizi(c, acik, ust - 8, v);
      for (let i = 0; i < 4; i++) {
        const x = mod(i * 133 - v * (0.45 + i * 0.12), q.W + 100) - 96;
        c.drawImage(saatinde(bulut(i % 3), acik), Math.round(x), ust + i * 15);
      }
    }
    if (pist) {
      const b = q.H - Math.round(pist * 44);
      boyali(c, kod === "WAW" && q.kis ? "#c2d2e0" : "#547c50", 0, b, q.W, 44);
      boyali(c, "#57536f", 0, b + 6, q.W, 30);
      for (const d of [8, 33]) boyali(c, "#b4abc5", 0, b + d, q.W, 1);
      for (let i = -mod(q.s * 160, 46); i < q.W; i += 46) boyali(c, "#f4f2fb", i, b + 20, 22, 3);
      geceCok(c, q, 0, b, q.W, 44);
      for (let i = -mod(q.s * 160, 23); i < q.W; i += 23) {
        boyali(c, "#ffe081", i, b + 5, 3, 2); boyali(c, "#8adeff", i, b + 36, 3, 2);
        if (gece) isilti(c, Math.round(i), b + 5, 6, "#ffb336", 0.6);
      }
    }
    const cv = ucak(u.renk, u.hava, gece), en = Math.min(q.W - 6, dik ? cv.width : Math.round(Math.min(cv.width, q.H * (1.02 + 0.38 * pist))));
    const boy = Math.round(en * cv.height / cv.width), oran = en / cv.width;
    const seyir = Math.round(Math.max(sozAlti(q) + 12, y * (dik ? 0.74 : 0.77))), temas = q.H - 21 - Math.round(boy * 0.39);
    const egim = kalk ? -0.14 * Math.sin(Math.PI * ara(u.p, 0.01, 0.16)) : 0.09 * Math.sin(Math.PI * ara(u.p, 0.85, 0.99));
    c.translate(o, Math.round(seyir + pist * (temas - seyir)) + sar); c.rotate(egim);
    // Lower the gear before the runway reaches the window. Its tyres meet the centre stripe.
    const acilma = kalk ? 1 - ara(u.p, 0.042, 0.08) : ara(u.p, 0.925, 0.96);
    if (acilma) {
      const teker = Math.round(oran * (16 + acilma * 17)), r = Math.max(2, Math.round(3 * oran));
      for (const a of [-22, -14, 79]) {
        const x = Math.round(a * oran);
        boyali(c, "#777e94", x, Math.round(14 * oran), 2, teker - Math.round(14 * oran));
        boyali(c, "#130b1b", x - r, teker - r, 2 * r, 2 * r);
        boyali(c, "#b2b9cf", x, teker, 1, 1);
      }
    }
    c.drawImage(saatinde(cv, acik, 0.25), -Math.round(en / 2), -Math.round(boy / 2), en, boy);
    isilti(c, -Math.round(44 * oran), Math.round(32 * oran), 10, "#ff5050", 0.72);
    c.restore();
    return;
  }
  // within: the wall, three windows, the seats
  const yer = Math.min(q.H - 22, Math.max(sozAlti(q) + 96, Math.round(q.H * (q.H > q.W ? 0.6 : 0.8)) + 14)), cy = yer - 96 + sar, aralik = 62;
  boyali(c, "#e6e4ee", 0, 0, q.W, q.H); boyali(c, "#f6f4fc", 0, 0, q.W, yer - 124); boyali(c, "#c8c4d8", 0, yer - 126 + sar, q.W, 3);
  for (let x = (o % 74) - 74; x < q.W; x += 74) c.drawImage(pic("uc:dolap", () => new Pix(72, 40).r(0, 0, 72, 40, 0xb8b4ca).r(1, 1, 70, 37, 0xf0eef8).r(1, 1, 70, 2, 0xffffff).r(1, 33, 70, 5, 0xd6d2e4).r(30, 28, 12, 3, 0x8a86a0)), x, yer - 170 + sar);
  if (q.H > q.W) for (let x = (o % 74) - 40; x < q.W; x += 74) { boyali(c, "#ffffff", x, yer - 206 + sar, 46, 6); isilti(c, x + 23, yer - 203 + sar, 30, "#fff6e0", 0.35); }
  boyali(c, "#d6d2e4", 0, yer - 122 + sar, q.W, 14); for (let x = o % 31; x < q.W; x += 31) boyali(c, "#ffe9a0", x, yer - 117 + sar, 6, 2);
  if (u.sarsinti || u.p > 0.8) { boyali(c, "#1a1424", o - 14, yer - 121 + sar, 28, 11); boyali(c, "#ff9a3a", o - 8, yer - 118 + sar, 16, 5); }
  // Reading lights and a recessed sill. Keep the view through each pane clear.
  boyali(c, "#b3afc9", 0, cy + 45, q.W, 4); boyali(c, "#ffffff", 0, cy + 45, q.W, 1);
  boyali(c, "#9d94b4", 0, yer + 8, q.W, 14);
  for (let x = o - 4 * aralik; x < q.W + 28; x += aralik) {
    boyali(c, "#bbb5cb", x - 31, cy - 11, 1, 55);
    boyali(c, "#8882a4", x - 12, cy - 14, 24, 5);
    for (const i of [-7, 2]) boyali(c, "#fff1bf", x + i, cy - 13, 6, 3);
    isilti(c, x, cy - 10, 14, "#ffdc96", 0.32);
  }
  if (gece) boyali(c, "#231a5866", 0, 0, q.W, yer + 22);
  // One moving sky across all the portholes. Through the breaks in the clouds at night, ribbons of traffic.
  c.save();
  c.beginPath();
  for (let i = -4; i <= 4; i++) c.rect(o + i * aralik - 13, cy, 26, 36);
  c.clip(); c.translate(0, cy);
  gokyuzu(c, acik, 36);
  if (gece) {
    const isiklar = pic("uc:uzak", () => {
      const g = new Pix(142, 18, 0x151433);
      for (let i = 0; i < 142; i++) {
        const y = Math.round(9 + 4 * Math.sin(i * Math.PI / 71));
        g.r(i, y - 1, 1, 3, 0x553653).p(i, y, i % 2 ? 0xffda86 : 0xb56564)
          .p(i, (i * i + 3) % 18, i % 3 ? 0xde7660 : 0xf7ddb8);
      }
      return g;
    });
    for (let x = -Math.round(mod(v / 6, isiklar.width)); x < q.W; x += isiklar.width) c.drawImage(isiklar, x, 18);
  }
  for (let i = 0; i < 5; i++) c.drawImage(saatinde(bulut(i % 3), acik), Math.round(mod(i * 71 - v * 0.56, q.W + 100) - 96), 15 + (i % 3) * 4, 65, 17);
  // The city is still visible through the clouds on the climb, and again on approach.
  const coast = Math.round(20 * (1 - yumusak(ara(u.p, 0.17, 0.33)) + yumusak(ara(u.p, 0.68, 0.84))));
  if (coast) {
    const code = u.p < 0.5 ? u.a : u.b;
    c.drawImage(kusbakisi(code, gece, code === "WAW" && q.kis), o - 100, 36 - coast, 200, 27);
  }
  const kanat = pic(`uc:kanat:${u.renk}`, () => {
    const g = new Pix(29, 20);
    for (let i = 0; i < 26; i++) {
      const y = 13 - Math.floor(i * 0.31);
      g.r(i, y, 1, 9 - Math.floor(i / 4), 0xbac2d8).p(i, y, 0xfffcf4).p(i, y + 2, 0x7b8aaa);
    }
    return g.l(21, 7, 27, 1, hex(u.renk)).l(23, 7, 28, 1, hex(u.renk)).p(26, 1, 0xff7262);
  });
  c.drawImage(saatinde(kanat, acik, 0.22), o - 16, 17);
  c.restore();
  for (let i = -4; i <= 4; i++) {
    const x = o + i * aralik;
    if (x < -40 || x > q.W + 40) continue;
    c.drawImage(pic("uc:pencere", () => { const g = new Pix(36, 46); g.r(3, 0, 30, 46, 0xb8b4ca).r(0, 3, 36, 40, 0xb8b4ca).r(4, 1, 28, 1, 0xffffff); for (let y = 5; y < 41; y++) for (let xx = 5; xx < 31; xx++) g.p(xx, y, -1); g.p(5, 5, 0xb8b4ca).p(30, 5, 0xb8b4ca).p(5, 40, 0xb8b4ca).p(30, 40, 0xb8b4ca); return g; }), x - 18, cy - 5);
  }
  const floor = yer + 22 + sar;
  boyali(c, "#514968", 0, floor, q.W, q.H - floor);
  for (let y = floor; y < q.H; y += 8) {
    boyali(c, "#61597c", 0, y, q.W, 3);
    for (let x = o % aralik - aralik; x < q.W; x += aralik) boyali(c, "#47405f", x + (y % 16), y + 4, 22, 1);
  }
  boyali(c, "#292644", 0, floor + 10, q.W, 6);
  for (let x = o % aralik - aralik; x < q.W; x += aralik) boyali(c, "#7fdfdd", x, floor + 11, 32, 2);
  const { feet, scale, arm } = cabinRow(floor);
  const seat = pic(`uc:seat:${u.renk}`, () => cabinSeat(hex(u.renk)));
  for (let i = -4; i <= 4; i++) {
    const x = o + i * aralik;
    if (x < -45 || x > q.W + 38) continue;
    const ben = i === 0, kim = ben ? q.ben : sirada(q, i + 4);
    boyali(c, "#2e2749", x - 21, floor - 2, 50, 4);
    c.drawImage(seat, x - 25, floor - 70);
    if (ben || rnd(q, i + 9, 91) < 0.75) {
      c.save();
      c.translate(x, feet);
      c.scale(scale, scale);
      kisi(c, kim, 0, 0, { dir: ben && u.yap.includes("bak") && !u.uyku ? 1 : 2, pose: "sit", blink: ben && u.uyku });
      c.restore();
    }
    // The armrest is level with the elbow. Even the shortest seated face clears it.
    boyali(c, "#302944", x - 14, arm, 24, 5);
    boyali(c, "#b1acc8", x - 13, arm + 1, 22, 2);
    boyali(c, "#52496b", x - 12, arm + 5, 5, 7);
    if (ben && u.yap.includes("ikram")) {
      boyali(c, "#736f92", x + 10, floor - 30, 27, 3);
      boyali(c, "#fff7d4", x + 10, floor - 31, 27, 2);
      boyali(c, "#c8402a", x + 17, floor - 38, 7, 7);
      boyali(c, "#ffffff", x + 16, floor - 39, 9, 2);
      boyali(c, "#ee9153", x + 18, floor - 37, 1, 5);
    }
  }
  if (u.uyku) for (let i = 0; i < 3; i++) { const f = mod(q.s * 0.5 + i / 3, 1); c.globalAlpha = 1 - f; c.drawImage(harf("Z", "#3a3060"), o + 6 + Math.round(f * 12), yer - 58 - Math.round(f * 26)); c.globalAlpha = 1; }
}
const bulut = (n: number): HTMLCanvasElement => pic(`uc:bulut:${n}`, () => { const g = new Pix(96, 34); for (const [x, y, r] of [[18, 22, 12], [36, 15, 14], [56, 14 + n, 15], [76, 22, 12]]) g.e(x, y + 4, r + 3, r * 0.62, 0xc4ccec).e(x, y, r + 2, r * 0.62, 0xffffff); return g; });
function bant(c: Ctx, q: Sahne, u: UcSahne): void {
  const yer = Math.min(yerde(q), q.H - 62), o = Math.round(q.W / 2), geldi = u.yap.includes("geldi") || u.yap.includes("tek"), aldi = u.yap.includes("aldi") && !u.yap.includes("tek");
  boyali(c, "#dcd8e8", 0, 0, q.W, yer); boyali(c, "#c8c2da", 0, yer - 60, q.W, 60); const ys = Math.min(yer - 72, Math.max(yer - 112, sozAlti(q))); boyali(c, "#3a3260", 0, ys, q.W, 20);
  for (let x = -14; x < q.W; x += 58) { boyali(c, "#ffffff", x, 22, 36, 5); isilti(c, x + 18, 26, 30, "#fffbe8", 0.5); }
  const t = yazi(`${u.b === "WAW" ? "BAGAŻ" : "BAGAJ"} · ${u.no}`, "#ffe04a", "#1c1236");
  c.drawImage(t, o - Math.round(t.width / 2), ys + 2);
  zemin(c, q, yer, "#cfcadd");
  // the belt: up through a curtain, round, and back into the wall
  const bw = Math.min(q.W - 16, 230), bx = o - Math.round(bw / 2), by = yer - 6;
  for (const x of [bx + 14, bx + bw - 44]) { boyali(c, "#2a2440", x, yer - 50, 30, 44); for (let i = 0; i < 5; i++) boyali(c, i % 2 ? "#14101f" : "#3a3458", x + 2 + i * 5.4, yer - 46, 5, 40 + Math.round(Math.sin(q.s * 4 + i) * 1.5)); }
  boyali(c, "#8a90a8", bx, by + 14, bw, 14); boyali(c, "#c8cede", bx, by + 14, bw, 2); boyali(c, "#2c2a3c", bx, by, bw, 14);
  for (let i = 0; i < bw / 10; i++) boyali(c, "#4c4a62", bx + mod(i * 10 + q.s * 16, bw), by, 1, 14);
  const l: Ink[] = [0x4a9a6a, BAVUL.kirmizi, 0xd8a030, BAVUL.siyah, 0x9a7ac0, BAVUL.mavi], hepsi = !!u.bavul;
  l.forEach((renk, i) => {
    const benim = hepsi && renk === BAVUL[u.bavul!], x = bx + mod(q.s * 16 + i * (bw / l.length), bw);
    if ((i % 2 && !geldi) || (benim && (aldi || u.yap.includes("kayip"))) || (u.yap.includes("tek") && !benim)) return;
    camdan(c, bx + 22, 0, bw - 44, q.H, () => c.drawImage(valiz(renk), Math.round(x) - 10, by - 18));
  });
  const bekleyen = q.W < 180 ? [-66, -31, 51] : [-78, -37, 47, 78];
  bekleyen.forEach((x, i) => kisi(c, sirada(q, i), o + x, yer + 50 + (i % 2) * 6, { dir: 1, step: i }));
  kisi(c, q.ben, o + 4, yer + 58, { dir: aldi ? 0 : 1 });
  if (aldi && u.bavul) c.drawImage(valiz(BAVUL[u.bavul]), o + 12, yer + 34);
}
// The game changes district after the last ride. Draw the airport at this end of the
// flight, including the two suburban trains that run outside, before that change.
export function airportRide(u: Pick<UcSahne, "adim" | "a" | "b" | "hat" | "geri">): Pick<Sahne, "il" | "tur" | "banliyo" | "renk"> {
  const airport = ALANLAR.find((a) => a.kod === (u.adim === "sehir" && !u.geri ? u.b : u.a))!;
  const banliyo = u.hat?.ad === "S2" || u.hat?.ad === "İZBAN";
  return { il: airport.il, tur: banliyo ? "tramvay" : u.hat ? "metro" : "otobus", banliyo, renk: u.hat?.renk ?? "#e8eaf4" };
}

/** An airport has its own simulation clock. Freeze incidental motion, not the ticket or the available choices. */
export const flightFrame = (q: Pick<Sahne, "uc" | "still">): UcSahne | undefined =>
  q.still && q.uc ? { ...q.uc, p: 0.5 } : q.uc;

export function ucakta(c: Ctx, q: Sahne): void {
  const u = flightFrame(q);
  if (!u) { gokyuzu(c, q, q.H); return; }
  if (u.adim === "yol" || u.adim === "sehir") {
    // the ride out and in: by rail where there are rails, else on the airport bus
    const ride = airportRide(u), son = u.hat ? 2600 : 1150;
    const y = { ...q, ...ride, t: u.p, hiz: hizi(u.p), son, yol: son * gidilen(u.p), soz: undefined, hat: u.hat,
      nereden: u.hat?.duraklar[0] ?? (u.adim === "sehir" && !u.geri ? q.nereye : q.nereden),
      nereye: u.hat?.duraklar.at(-1) ?? (u.adim === "yol" ? q.nereden : "Merkez") };
    return ride.tur === "metro" ? metroda(c, y) : sokakta(c, y);
  }
  const f = { salon, guvenlik, pasaport: gise, giris: gise, kapi: kapida, ucus: gokte, bant }[u.adim];
  f(c, q, u);
}
