// By air, part by part: the hall with its board and its counters, the gate that whistles, the officer behind the glass, the seats before the window, the sky
// from outside and from within, and the belt with everybody's suitcases on it. What each part shows of the life it is about comes in `uc` (ui/street/gecit.ts
// fills it); nothing is decided here. Astra draws on: every part is a function of its own, and may be made richer without anything else being touched
// (docs/social-engine/ASTRA_VARSOVA.md).
import type { Look } from "../../core/types.ts";
import type { Adim, Belge } from "../../sim/street/ucus.ts";
import type { Bavul } from "../../world/havalimani.ts";
import { sokakta } from "./disari.ts";
import { type Ctx, type Ink, type Sahne, OUT, Pix, ara, balon, blend, camdan, dk, geceCok, gidilen, gokyuzu, hex, hizi, isik, isilti, kisi, lt, mod, pic, portrait, rnd, saatinde, word, wordWidth, yazi, yumusak } from "./kit.ts";
import { metroda } from "./metro.ts";

export type UcSahne = {
  adim: Adim;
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
/** An aeroplane from the side, in the colours of whoever it belongs to. */
const ucak = (renk: string, ad: string, isikli: boolean): HTMLCanvasElement => pic(`uc:ucak:${renk}:${ad}:${isikli ? 1 : 0}`, () => {
  const g = new Pix(252, 84), r = hex(renk), a = 0xf2f4fb;
  // the tail
  for (let y = 0; y < 34; y++) g.r(8 + Math.round(y * 0.62), 4 + y, 27 - Math.round(y * 0.1), 1, y % 9 < 6 ? r : lt(r, 1.5));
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
/** The board: ours blinks among the others. */
function tabela(c: Ctx, q: Sahne, u: UcSahne, x: number, y: number, w: number): void {
  const n = 3, YER = ["TZX", "BJV", "DLM", "VAN", "GZT", "AYT", "ERZ"];
  c.drawImage(pic(`uc:tabela:${w}:${u.pl ? 1 : 0}`, () => new Pix(w, 14 + n * 13).r(0, 0, w, 14 + n * 13, OUT).r(1, 1, w - 2, 12 + n * 13, 0x14122a).r(1, 1, w - 2, 10, 0x2a2650).put(word(u.pl ? "ODLOTY" : "GİDİŞ", 0xffe04a), 5, 2)), x, y);
  for (let i = 0; i < n; i++) {
    const benim = i === 1, yy = y + 14 + i * 13, sa = benim ? u.kalkis : `${10 + ((q.tohum + i * 3) % 12)}.${(q.tohum * (i + 2)) % 6}5`, yaniyor = Math.sin(q.s * 5) > -0.3, ink = benim ? (u.rotar ? "#ff7a5a" : "#ffe04a") : "#9ad8ff";
    if (benim && yaniyor) boyali(c, "#3a3470", x + 2, yy - 1, w - 4, 12);
    c.drawImage(harf(sa, ink), x + 5, yy);
    c.drawImage(harf(benim ? u.b : YER[(q.tohum + i * 2) % YER.length], ink), x + 40, yy);
    if (w > 134) c.drawImage(harf(benim ? (u.rotar ? `+${u.rotar} DK` : u.pl ? "NA CZAS" : "ZAMANINDA") : ["KAPI", "RÖTAR", "SON"][(q.tohum + i) % 3], ink), x + 72, yy);
  }
}
const harf = (t: string, ink: string): HTMLCanvasElement => pic(`uc:harf:${t}:${ink}`, () => new Pix(wordWidth(t) + 2, 13).put(word(t, hex(ink)), 0, 0));
/** The glass wall every one of these halls has, with whatever stands on the apron behind it. */
function camekan(c: Ctx, q: Sahne, u: UcSahne, alt: number, ucakX: number): void {
  gokyuzu(c, q, alt - 26);
  boyali(c, isik(q).dark > 0.4 ? "#2a2846" : "#8f98ac", 0, alt - 26, q.W, 26);
  boyali(c, isik(q).dark > 0.4 ? "#4a4870" : "#c4cad8", 0, alt - 26, q.W, 2);
  for (let x = 10 - Math.round(mod(q.s * 6, 40)); x < q.W; x += 40) boyali(c, "#ffd23f", x, alt - 9, 14, 2);
  const cv = ucak(u.renk, u.hava, isik(q).dark > 0.3);
  c.drawImage(saatinde(cv, q, 0.25), Math.round(ucakX), alt - 88);
  geceCok(c, q, 0, alt - 26, q.W, 26);
  // the steel that holds it, and light that lies across it
  for (let x = Math.round(q.W / 2) - 260; x < q.W; x += 52) { boyali(c, "#e4e8f4", x, 0, 4, alt); boyali(c, "#9aa2ba", x + 4, 0, 1, alt); }
  for (const y of [Math.round(alt * 0.3), Math.round(alt * 0.62)]) { boyali(c, "#e4e8f4", 0, y, q.W, 3); boyali(c, "#9aa2ba", 0, y + 3, q.W, 1); }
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
  const yer = yerde(q), o = Math.round(q.W / 2), bw = q.W > 340 ? 146 : 94;
  camekan(c, q, u, yer - 34, o - 60 - u.p * 26);
  zemin(c, q, yer - 34);
  // a roof like the inside of a wing
  for (let x = -20; x < q.W; x += 34) for (let k = 0; k < 9; k++) boyali(c, k < 2 ? "#ffffff" : "#c8cede", x + k * 4, 26 - k * 3, 5, 3);
  tabela(c, q, u, Math.max(3, o - bw - 26), sozAlti(q), bw);
  // the counters
  const kx = o + 16, r = hex(u.renk);
  c.drawImage(pic(`uc:kontuar:${u.renk}`, () => { const g = new Pix(92, 52); for (const x of [0, 46]) g.r(x + 2, 18, 40, 30, 0xf2f0fa).r(x + 2, 18, 40, 5, r).r(x + 2, 18, 40, 1, lt(r, 1.7)).r(x + 2, 44, 40, 4, 0xb0a8c8).r(x + 26, 6, 13, 10, OUT).r(x + 27, 7, 11, 8, 0x5ac8f0).r(x + 31, 16, 3, 3, 0x6a6488); return g.line(); }), kx - 6, yer - 50);
  kisi(c, GOREVLI, kx + 12, yer - 27, { dir: 0 });
  boyali(c, "#f2f0fa", kx - 3, yer - 32, 40, 26); boyali(c, u.renk, kx - 3, yer - 32, 40, 5);
  const ad = yazi(u.hava.toLocaleUpperCase("tr"), "#ffffff", u.renk);
  c.drawImage(ad, Math.min(kx - 12, q.W - ad.width - 3), yer - 70);
  // the belt that takes it away, and the curtain it goes through
  const verdi = u.yap.includes("bavul"), vx = kx + 46;
  boyali(c, "#2a2838", vx, yer - 12, 60, 7); boyali(c, "#5a5670", vx, yer - 12, 60, 1);
  for (let i = 0; i < 8; i++) boyali(c, "#8a86a0", vx + mod(i * 8 + q.s * 12, 60), yer - 9, 2, 3);
  if (verdi) c.drawImage(valiz(BAVUL[u.bavul ?? "siyah"]), Math.round(vx + Math.min(46, ara(u.p, 0.2, 1) * 70)), yer - 38);
  for (let i = 0; i < 6; i++) boyali(c, i % 2 ? "#1c1830" : "#322c50", vx + 48 + i * 3, yer - 40, 3, 30);
  for (let i = 0; i < 4; i++) { kisi(c, sirada(q, i), o - 40 - i * 21 + Math.round(yumusak(ara(u.p, 0.1, 0.3)) * 10), yer + 10 + (i % 2) * 5, { dir: 2, step: i }); c.drawImage(valiz([0x4a9a6a, 0xd88a30, 0x7a5ab0, 0x5a6078][i]), o - 32 - i * 21, yer - 8 + (i % 2) * 5); }
  kisi(c, q.ben, o - 4, yer + 6, { dir: 2 });
  if (!verdi) c.drawImage(valiz(0x6a6488), o - 20, yer - 14);
}
function guvenlik(c: Ctx, q: Sahne, u: UcSahne): void {
  const yer = yerde(q), o = Math.round(q.W / 2), ottu = u.yap.includes("ottu"), kirmizi = ottu && Math.sin(q.s * 10) > 0;
  boyali(c, "#cfd4e4", 0, 0, q.W, yer); boyali(c, "#b4bbd0", 0, yer - 70, q.W, 70);
  for (let x = o % 48; x < q.W; x += 48) boyali(c, "#bcc3d8", x, 0, 2, yer);
  for (let x = -10; x < q.W; x += 62) { boyali(c, "#ffffff", x, 24, 40, 5); isilti(c, x + 20, 28, 34, "#fffbe8", 0.5); }
  zemin(c, q, yer, "#c8c4d8");
  c.drawImage(yazi(u.pl ? "KONTROLA BEZPIECZEŃSTWA" : "GÜVENLİK KONTROLÜ", "#ffffff", "#2a4a9a"), Math.max(4, o - (q.H > q.W ? 92 : 128)), Math.max(yer - 128, sozAlti(q)));
  // what looks into the bags, and what it sees
  c.drawImage(pic("uc:xray", () => new Pix(96, 74).r(8, 14, 62, 50, 0xe8ecf6).r(8, 14, 62, 6, 0x3a5ab0).r(14, 30, 50, 24, 0x1a1830).r(0, 54, 96, 8, 0x3a3650).r(0, 54, 96, 1, 0x7a769a).r(6, 62, 4, 12, 0x5a5670).r(84, 62, 4, 12, 0x5a5670).r(44, 0, 34, 24, OUT).r(46, 2, 30, 20, 0x0e2440).line()), o - 108, yer - 66);
  for (let i = 0; i < 5; i++) boyali(c, i % 2 ? "#4a3a30" : "#2c2230", o - 94 + i * 10, yer - 36, 10, 22);
  const gx = o - 61, gy = yer - 63;
  camdan(c, gx, gy, 28, 18, () => { const x = gx + 30 - mod(q.s * 9, 62); boyali(c, "#2a80d0", x, gy + 4, 22, 11); boyali(c, "#ff9a3a", x + 4, gy + 7, 6, 4); boyali(c, "#60ff9a", x + 13, gy + 6, 3, 7); });
  for (let i = 0; i < 3; i++) {
    const x = o - 112 + mod(q.s * 10 + i * 36, 104);
    camdan(c, 0, 0, x > o - 100 && x < o - 44 ? 0 : q.W, q.H, () => { boyali(c, "#8a93b0", x, yer - 19, 24, 7); boyali(c, ["#3a2a20", "#2f6fd0", "#e8e0d0"][i], x + 4, yer - 23, 15, 5); });
  }
  // the gate; it is red until every pocket is empty
  const kx = o + 30;
  c.drawImage(pic("uc:kapi", () => new Pix(46, 88).r(0, 0, 46, 12, 0x5a6078).r(0, 0, 46, 2, 0xa8b0c8).r(0, 12, 8, 76, 0x7a82a0).r(38, 12, 8, 76, 0x7a82a0).r(1, 12, 2, 76, 0xc0c8dc).r(39, 12, 2, 76, 0xc0c8dc).line()), kx, yer - 80);
  const lamba = kirmizi ? "#ff3a4a" : ottu ? "#7a2030" : "#4aff8a";
  boyali(c, lamba, kx + 18, yer - 76, 10, 4); isilti(c, kx + 23, yer - 74, 22, lamba, 0.9);
  const ben = Math.round(o - 6 + ara(u.p, 0.1, 0.95) * (ottu ? 40 : 82));
  kisi(c, q.ben, ben, yer + 8, { dir: 2, pose: "walk", step: Math.floor(q.s * 3) % 4 });
  boyali(c, "#7a82a0", kx + 38, yer - 68, 8, 78); boyali(c, "#c0c8dc", kx + 39, yer - 68, 2, 78);
  kisi(c, MEMUR, kx + 56, yer + 6, { dir: 2, flip: true });
  for (let i = 0; i < 3; i++) kisi(c, sirada(q, i + 1), o - 34 - i * 19, yer + 18, { dir: 2, step: i });
  // what is still in one's pockets is shown over one's head
  const l = (["kemer", "cep", "su"] as const).filter((k) => !u.yap.includes(k));
  l.forEach((k, i) => {
    const x = ben - l.length * 9 + i * 18, y = yer - 58 + Math.round(Math.sin(q.s * 3 + i) * 2);
    c.drawImage(pic(`uc:cep:${k}`, () => {
      const g = new Pix(16, 16).r(0, 0, 16, 16, OUT).r(1, 1, 14, 14, 0xfffaf0);
      if (k === "kemer") g.r(3, 7, 10, 3, 0x6a3a20).r(6, 5, 4, 7, 0xffc93f).r(7, 7, 2, 3, 0x6a3a20);
      else if (k === "cep") g.e(5, 9, 3, 3, 0xffc93f).e(10, 6, 3, 3, 0xc8cede).e(10, 11, 2, 2, 0xd88a50);
      else g.r(6, 2, 4, 2, 0x2f6fd0).r(5, 4, 6, 9, 0x8ad4ff).r(5, 8, 6, 5, 0x4aa8f0);
      return g;
    }), x, y);
  });
}
/** Behind the glass. One's own passport lies open below; the arm comes down on it once everything is in order. */
function gise(c: Ctx, q: Sahne, u: UcSahne): void {
  const g = u.gise, o = Math.round(q.W / 2), masa = Math.round(q.H * (q.H > q.W ? 0.5 : 0.56)), dar = q.H < 230, koyu = u.pl ? "#1c3a2a" : "#1a2450", duvar = u.pl ? "#8a9a88" : "#8a90b0";
  boyali(c, duvar, 0, 0, q.W, masa); boyali(c, u.pl ? "#74846e" : "#747a9c", 0, masa - 60, q.W, 60);
  // the queue behind one, as the glass gives it back
  c.globalAlpha = 0.28;
  for (let i = 0; i < 5; i++) kisi(c, sirada(q, i), o - 78 + i * 40, masa - 6, { dir: 0, step: i });
  c.globalAlpha = 1;
  const yaz = yazi(u.pl ? "KONTROLA PASZPORTOWA" : u.adim === "giris" ? "PASAPORT · GİRİŞ" : "PASAPORT · ÇIKIŞ", "#ffffff", koyu);
  c.drawImage(yaz, o - Math.round(yaz.width / 2), masa - (dar ? 96 : 122));
  // the officer, twice as large as life
  const L: Look = { ...MEMUR, skin: u.pl ? 0 : 2, hair: u.pl ? 4 : 1, style: q.tohum % 2 ? 1 : 0 }, bak = !!g?.damga || !!g?.soru, yuz = pic(`uc:memur:${u.pl ? 1 : 0}:${L.style}:${bak ? 1 : 0}`, () => portrait(L, "calm", 0, !bak)), k = 2, fw = yuz.width * k, my = masa - fw + 12 + Math.round(Math.sin(q.s * 1.3));
  boyali(c, koyu, o - fw / 2 - 12, masa - 26, fw + 24, 26); boyali(c, u.pl ? "#2f6a4a" : "#3450a0", o - fw / 2 - 12, masa - 26, fw + 24, 2);
  c.drawImage(yuz, o - fw / 2, my, fw, fw);
  boyali(c, koyu, o - fw / 2 + 4, my + 2, fw - 8, 12); boyali(c, "#ffc93f", o - 4, my + 4, 8, 6); boyali(c, "#0e0a1c", o - fw / 2, my + 14, fw, 4);
  // the pane and the slot in it
  c.globalAlpha = 0.16; for (let i = 0; i < 3; i++) for (let y = 0; y < masa; y += 1) boyali(c, "#ffffff", o - 60 + i * 44 + (masa - y) * 0.4, y, i ? 6 : 16, 1); c.globalAlpha = 1;
  boyali(c, "#5a4a3a", 0, masa, q.W, q.H - masa); boyali(c, "#a88a64", 0, masa, q.W, 3); boyali(c, "#7a6248", 0, masa + 3, q.W, 6);
  for (let y = masa + 18; y < q.H; y += 11) boyali(c, "#4c3e30", 0, y, q.W, 1);
  boyali(c, "#1a1424", o - 40, masa - 4, 80, 5);
  // the passport
  const pw = 132, ph = 74, px = o - 66, py = masa + (dar ? 8 : 20) + Math.round((1 - yumusak(ara(u.p, 0, 0.08))) * 40);
  c.drawImage(pic(`uc:pasaport:${u.pl ? 1 : 0}:${JSON.stringify(q.ben)}`, () => {
    const p = new Pix(pw, ph), kapak = 0x6a1c30;
    p.r(0, 0, pw, ph, OUT).r(1, 1, pw - 2, ph - 2, kapak).r(4, 4, 61, ph - 8, 0xf4ecd8).r(67, 4, 61, ph - 8, 0xf0e6d0).r(65, 3, 2, ph - 6, 0xb8a888);
    const yuzum = portrait(q.ben, "calm", 0, false);
    p.r(8, 10, yuzum.w + 2, yuzum.h + 2, 0x8a7a60).r(9, 11, yuzum.w, yuzum.h, 0xc8dcea).put(yuzum, 9, 11);
    for (let i = 0; i < 4; i++) p.r(12 + yuzum.w, 13 + i * 8, 16 - (i % 2) * 5, 2, 0x6a5a48);
    for (const y of [ph - 16, ph - 11]) for (let x = 8; x < 62; x += 4) p.r(x, y, 3, 2, 0x3a3040);
    // where one has been before is on the other page
    p.e(84, 20, 9, 9, 0x9ab8d8).e(84, 20, 7, 7, 0xf0e6d0).r(78, 19, 13, 2, 0x9ab8d8).r(104, 12, 18, 11, 0xd8a8b0).r(105, 13, 16, 9, 0xf0e6d0).r(107, 17, 12, 2, 0xd8a8b0);
    return p;
  }), px, py);
  if (g?.damga) {
    const v = g.dm * 1.6, iniyor = v < 0.5 ? 1 - yumusak(v / 0.5) : yumusak(ara(v, 0.75, 1.5)), renk = g.damga === "gecti" ? "#1f9a4a" : "#d02a3a", ad = g.damga === "gecti" ? (u.pl ? "WJAZD" : "GEÇTİ") : "RET";
    if (v >= 0.5) {
      c.save(); c.translate(px + 98, py + 48); c.rotate(-0.12);
      const t = pic(`uc:damga:${ad}`, () => { const w = wordWidth(ad) + 12; return new Pix(w, 19).r(0, 0, w, 19, hex(renk)).r(2, 2, w - 4, 15, 0xf0e6d0).r(3, 3, w - 6, 13, hex(renk)).r(4, 4, w - 8, 11, 0xf0e6d0).put(word(ad, hex(renk)), 6, 4); });
      c.drawImage(t, -Math.round(t.width / 2), -9); c.restore();
    }
    const dy = Math.round(iniyor * -(q.H * 0.55)), sars = v > 0.45 && v < 0.7 ? 2 : 0;
    c.drawImage(pic(`uc:kol:${koyu}`, () => new Pix(46, 150).r(12, 0, 24, 96, hex(koyu)).r(12, 0, 3, 96, lt(hex(koyu), 1.8)).r(10, 92, 28, 8, 0xe8ecf6).r(13, 100, 22, 15, 0xe8b48c).r(16, 113, 16, 8, 0x3a2a40).r(20, 119, 8, 12, 0x3a2a40).r(8, 130, 30, 12, 0x5a3a28).r(8, 130, 30, 2, 0x9a6a48).r(10, 142, 26, 4, hex(renk)).line()), px + 76 + sars, py + 48 - 146 + dy);
  } else if (g?.ister && !dar) {
    // what is wanted is drawn on the glass, for whoever has no Polish
    const ad = { pas: u.pl ? "PASZPORT" : "PASAPORT", harc: "HARÇ PULU", vize: u.pl ? "WIZA" : "VİZE" }[g.ister];
    balon(c, o + 26, masa - 74, ad.charAt(0) + ad.slice(1).toLocaleLowerCase(u.pl ? "pl" : "tr"), false, q.W);
  }
}
function kapida(c: Ctx, q: Sahne, u: UcSahne): void {
  const yer = yerde(q), o = Math.round(q.W / 2), son = u.p > 0.86;
  camekan(c, q, u, yer - 22, o - 126);
  // the arm that reaches out to the door
  boyali(c, "#d8dcea", o + 72, yer - 78, q.W, 30); boyali(c, "#9aa2ba", o + 72, yer - 78, q.W, 2); for (let x = o + 78; x < q.W; x += 12) boyali(c, "#5a6a94", x, yer - 70, 7, 9);
  zemin(c, q, yer - 22, "#cfcadd");
  const t = yazi(`${u.pl ? "BRAMKA" : "KAPI"} ${200 + (q.tohum % 30)}`, "#1a1424", "#ffd23f");
  const ty = Math.max(yer - 116, sozAlti(q));
  c.drawImage(t, o + 20, ty);
  const n = yazi(u.rotar ? `${u.no} · +${u.rotar} DK` : u.no, u.rotar ? "#ff8a6a" : "#9ad8ff", "#14122a");
  c.drawImage(n, Math.min(o + 20, q.W - n.width - 3), ty + 16);
  // rows of seats; one of them is one's own
  const koltuk = pic(`uc:koltuk:${u.renk}`, () => { const g = new Pix(100, 30); for (let i = 0; i < 4; i++) g.r(2 + i * 24, 2, 21, 13, 0x3a4a80).r(2 + i * 24, 2, 21, 2, 0x7a8ac8).r(2 + i * 24, 15, 21, 5, 0x2a3460); g.r(0, 20, 100, 3, 0x9aa2ba).r(10, 22, 3, 8, 0x6a7290).r(87, 22, 3, 8, 0x6a7290); return g.line(); });
  for (const [x, y, k] of [[o - 96, yer - 16, 0], [o + 8, yer - 16, 1], [o - 60, yer + 22, 2]] as const) {
    if (k !== 2 || !u.uyku) c.drawImage(koltuk, x, y);
    for (let i = 0; i < 4; i++) if (rnd(q, i, 71 + k) < 0.55 && !(k === 2 && i === 1)) kisi(c, sirada(q, i + k * 2), x + 13 + i * 24, y + 24, { dir: 0, pose: son ? "idle" : "sit" });
  }
  if (u.uyku) {
    c.drawImage(koltuk, o - 60, yer + 22);
    c.save(); c.translate(o - 14, yer + 36); c.rotate(-Math.PI / 2); kisi(c, q.ben, 0, 16, { dir: 0, blink: true }); c.restore();
    for (let i = 0; i < 3; i++) { const f = mod(q.s * 0.5 + i / 3, 1); c.globalAlpha = 1 - f; c.drawImage(harf("Z", "#ffffff"), o + 14 + Math.round(f * 14), yer + 20 - Math.round(f * 26)); c.globalAlpha = 1; }
  } else kisi(c, q.ben, o - 23, yer + 46, { dir: u.yap.includes("izle") ? 1 : 0, pose: son || u.yap.includes("izle") ? "idle" : "sit" });
}
/** Above the clouds: from outside while it climbs and while it comes down, from one's own seat between. */
function gokte(c: Ctx, q: Sahne, u: UcSahne): void {
  const o = Math.round(q.W / 2), dis = u.p < 0.17 || u.p > 0.87, sar = u.sarsinti ? Math.round(Math.sin(q.s * 31) * 3) : 0, v = u.p * 2600 + q.s * 26;
  if (dis) {
    const kalk = u.p < 0.5, k = kalk ? yumusak(ara(u.p, 0.01, 0.17)) : 1 - yumusak(ara(u.p, 0.87, 0.99)), ufuk = Math.round(q.H * (0.72 + k * 0.5));
    gokyuzu(c, { ...q, yol: v * 6 }, Math.min(q.H, ufuk));
    if (ufuk < q.H) {
      boyali(c, "#4a7a4a", 0, ufuk, q.W, q.H - ufuk); boyali(c, "#6a6480", 0, ufuk + 8, q.W, 26); boyali(c, "#8a84a0", 0, ufuk + 8, q.W, 2);
      for (let x = -mod(q.s * 160, 46); x < q.W; x += 46) boyali(c, "#f4f2fb", x, ufuk + 20, 22, 3);
      for (let i = 0; i < 9; i++) { const x = mod(i * 61 - q.s * 40, q.W + 60) - 40, h = 10 + (i * 7) % 18; boyali(c, ["#8a7ab0", "#a88a90", "#7a8ab0"][i % 3], x, ufuk - h, 24, h); }
      geceCok(c, q, 0, ufuk - 30, q.W, q.H);
    }
    for (let i = 0; i < 9; i++) { const x = mod(rnd(q, i, 81) * (q.W + 140) - q.s * (24 + i * 9) * (0.3 + k), q.W + 140) - 100, y = Math.round(q.H * (0.2 + rnd(q, i, 82) * 0.75) + (1 - k) * q.H * 0.5); c.drawImage(saatinde(bulut(i % 3), q), Math.round(x), y); }
    const cv = ucak(u.renk, u.hava, isik(q).dark > 0.3), y = Math.round(q.H * 0.46 + (1 - k) * (ufuk - q.H * 0.46 - 52)) + sar;
    c.save(); c.translate(o, y + 40); c.rotate((kalk ? -1 : 1) * 0.13 * Math.sin(Math.PI * Math.min(1, k * 1.05))); c.drawImage(saatinde(cv, q, 0.25), -Math.round(cv.width * (q.W < 260 ? 0.62 : 0.5)), -40);
    if (Math.sin(q.s * 7) > 0.7) isilti(c, -30, 30, 14, "#ff5050", 1);
    c.restore();
    return;
  }
  // within: the wall, three windows, the seats
  const yer = Math.round(q.H * (q.H > q.W ? 0.6 : 0.8)) + 14, cy = yer - 96 + sar, aralik = 62;
  boyali(c, "#e6e4ee", 0, 0, q.W, q.H); boyali(c, "#f6f4fc", 0, 0, q.W, yer - 124); boyali(c, "#c8c4d8", 0, yer - 126 + sar, q.W, 3);
  for (let x = (o % 74) - 74; x < q.W; x += 74) c.drawImage(pic("uc:dolap", () => new Pix(72, 40).r(0, 0, 72, 40, 0xb8b4ca).r(1, 1, 70, 37, 0xf0eef8).r(1, 1, 70, 2, 0xffffff).r(1, 33, 70, 5, 0xd6d2e4).r(30, 28, 12, 3, 0x8a86a0)), x, yer - 170 + sar);
  if (q.H > q.W) for (let x = (o % 74) - 40; x < q.W; x += 74) { boyali(c, "#ffffff", x, yer - 206 + sar, 46, 6); isilti(c, x + 23, yer - 203 + sar, 30, "#fff6e0", 0.35); }
  boyali(c, "#d6d2e4", 0, yer - 122 + sar, q.W, 14); for (let x = o % 31; x < q.W; x += 31) boyali(c, "#ffe9a0", x, yer - 117 + sar, 6, 2);
  if (u.sarsinti || u.p > 0.8) { boyali(c, "#1a1424", o - 14, yer - 121 + sar, 28, 11); boyali(c, Math.sin(q.s * 8) > 0 ? "#ff9a3a" : "#7a4a20", o - 8, yer - 118 + sar, 16, 5); }
  for (let i = -4; i <= 4; i++) {
    const x = o + i * aralik;
    if (x < -40 || x > q.W + 40) continue;
    camdan(c, x - 13, cy, 26, 36, () => {
      const s = { ...q, W: q.W, yol: v * 3, bulut: false, yagmur: false };
      gokyuzu(c, s, cy + 60);
      for (let k = 0; k < 5; k++) c.drawImage(saatinde(bulut(k % 3), q), Math.round(mod(k * 71 - v * 0.9, q.W + 120) - 90), cy + 20 + (k % 3) * 6);
      if (i === 0) { boyali(c, "#d8dcea", x - 16, cy + 27, 40, 4); boyali(c, u.renk, x + 6, cy + 24, 4, 4); }
    });
    c.drawImage(pic("uc:pencere", () => { const g = new Pix(36, 46); g.r(3, 0, 30, 46, 0xb8b4ca).r(0, 3, 36, 40, 0xb8b4ca).r(4, 1, 28, 1, 0xffffff); for (let y = 5; y < 41; y++) for (let xx = 5; xx < 31; xx++) g.p(xx, y, -1); g.p(5, 5, 0xb8b4ca).p(30, 5, 0xb8b4ca).p(5, 40, 0xb8b4ca).p(30, 40, 0xb8b4ca); return g; }), x - 18, cy - 5);
  }
  for (let i = -4; i <= 4; i++) {
    const x = o + i * aralik + 6, r = hex(u.renk);
    if (x < -50 || x > q.W + 50) continue;
    const ben = i === 0, kim = ben ? q.ben : sirada(q, i + 4);
    c.drawImage(pic(`uc:yer:${u.renk}`, () => new Pix(40, 70).r(0, 6, 12, 50, r).r(0, 6, 3, 50, lt(r, 1.6)).r(1, 2, 10, 8, 0xf4f2fb).r(10, 40, 26, 12, dk(r, 1.2)).r(10, 40, 26, 2, r).r(6, 56, 4, 14, 0x6a6488).r(30, 52, 4, 18, 0x6a6488).line()), x - 26, yer - 46 + sar);
    if (ben || rnd(q, i + 9, 91) < 0.75) kisi(c, kim, x - 3, yer + 6 + sar, { dir: ben && u.yap.includes("bak") && !u.uyku ? 1 : 2, pose: "sit", blink: ben && u.uyku });
    boyali(c, "#5a5670", x - 12, yer - 14 + sar, 20, 3); boyali(c, "#8a86a4", x - 12, yer - 14 + sar, 20, 1);
    if (ben && u.yap.includes("ikram")) { boyali(c, "#d8d4e6", x + 12, yer - 10 + sar, 16, 3); boyali(c, "#c8402a", x + 17, yer - 16 + sar, 6, 6); boyali(c, "#ffffff", x + 16, yer - 17 + sar, 8, 1); }
  }
  boyali(c, "#6a6488", 0, yer + 22, q.W, q.H - yer - 22); boyali(c, "#8a84a8", 0, yer + 22, q.W, 2);
  if (u.uyku) for (let i = 0; i < 3; i++) { const f = mod(q.s * 0.5 + i / 3, 1); c.globalAlpha = 1 - f; c.drawImage(harf("Z", "#3a3060"), o + 6 + Math.round(f * 12), yer - 58 - Math.round(f * 26)); c.globalAlpha = 1; }
}
const bulut = (n: number): HTMLCanvasElement => pic(`uc:bulut:${n}`, () => { const g = new Pix(96, 34); for (const [x, y, r] of [[18, 22, 12], [36, 15, 14], [56, 14 + n, 15], [76, 22, 12]]) g.e(x, y + 4, r + 3, r * 0.62, 0xc4ccec).e(x, y, r + 2, r * 0.62, 0xffffff); return g; });
function bant(c: Ctx, q: Sahne, u: UcSahne): void {
  const yer = yerde(q), o = Math.round(q.W / 2), geldi = u.yap.includes("geldi") || u.yap.includes("tek"), aldi = u.yap.includes("aldi") && !u.yap.includes("tek");
  boyali(c, "#dcd8e8", 0, 0, q.W, yer); boyali(c, "#c8c2da", 0, yer - 60, q.W, 60); const ys = Math.max(yer - 112, sozAlti(q)); boyali(c, "#3a3260", 0, ys, q.W, 20);
  for (let x = -14; x < q.W; x += 58) { boyali(c, "#ffffff", x, 22, 36, 5); isilti(c, x + 18, 26, 30, "#fffbe8", 0.5); }
  const t = yazi(`${u.pl ? "BAGAŻ" : "BAGAJ"} · ${u.no}`, "#ffe04a", "#1c1236");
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
  for (let i = 0; i < 4; i++) kisi(c, sirada(q, i), o - 78 + i * 46 + (i > 1 ? 14 : 0), yer + 50 + (i % 2) * 6, { dir: 1, step: i });
  kisi(c, q.ben, o + 4, yer + 58, { dir: aldi ? 0 : 1 });
  if (aldi && u.bavul) c.drawImage(valiz(BAVUL[u.bavul]), o + 12, yer + 34);
}
export function ucakta(c: Ctx, q: Sahne): void {
  const u = q.uc;
  if (!u) { gokyuzu(c, q, q.H); return; }
  if (u.adim === "yol" || u.adim === "sehir") {
    // the ride out and in: by rail where there are rails, else on the airport bus
    const y = { ...q, t: u.p, hiz: hizi(u.p), son: 2600, yol: 2600 * gidilen(u.p), soz: undefined };
    return u.hat ? metroda(c, { ...y, tur: "metro", hat: u.hat, nereden: u.hat.duraklar[0], nereye: u.hat.duraklar.at(-1)! }) : sokakta(c, { ...y, tur: "otobus", renk: "#e8eaf4", nereden: u.adim === "sehir" ? q.nereye : q.nereden, nereye: u.adim === "yol" ? q.nereden : "Merkez", son: 1150, yol: 1150 * gidilen(u.p) });
  }
  const f = { salon, guvenlik, pasaport: gise, giris: gise, kapi: kapida, ucus: gokte, bant }[u.adim];
  f(c, q, u);
}
