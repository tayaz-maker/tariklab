// Two things at one hour (sim/people/cakisma.ts), and the places in which somebody else's sentences are found (sim/people/conk.ts), as they are looked at meanwhile: a clock
// over a door, pins in a hem, a spoon that is a microphone, a stool too few, an oven at five in the morning, a bench in the sun, a stair with a window in it.
// Whatever is copied into the notebook has its place behind it and the notebook before it. It comes after the first screen (core/late.ts).
import type { Career, Look, World } from "../../core/types.ts";
import { Pix, hex } from "../../render/pix.ts";
import { matchLookOf } from "../../sim/people/yuzsuz.ts";
import { type Cizim, bardak, gazete, kapi, kiyi, masa, odaIsigi, satir, sig, telefon, yuzOf } from "./edebiyat.ts";
import { film } from "../crime/nizam.ts";
import { chamber, lampOf, nightWindow } from "../street/quarter.ts";
import { PW as W, stamp } from "../scene.ts";
import { arkasi, bulut, deniz, gok } from "../play/yol.ts";

type At = NonNullable<Career["at"]>;
type Ctx = CanvasRenderingContext2D;
const saat = (g: Pix, x: number, y: number, dk: number): void => {
  const a = (dk / 60) * Math.PI * 2 - Math.PI / 2,
    b = (((dk + 7 * 60) % 720) / 720) * Math.PI * 2 - Math.PI / 2;
  g.e(x, y, 8, 8, hex("#130b1b")).e(x, y, 6.6, 6.6, hex("#fff6e0")).l(x, y, Math.round(x + Math.cos(a) * 5), Math.round(y + Math.sin(a) * 5), hex("#130b1b")).l(x, y, Math.round(x + Math.cos(b) * 3), Math.round(y + Math.sin(b) * 3), hex("#c0344a"));
};
const tabure = (g: Pix, x: number, y: number, ink = "#b07a4a"): void => void g.r(x, y, 14, 3, hex(ink)).r(x, y, 14, 1, hex("#e0a870")).r(x + 2, y + 3, 2, 10, hex("#8a5a3a")).r(x + 10, y + 3, 2, 10, hex("#8a5a3a"));
const gitar = (c: Ctx, x: number, y: number): void => {
  const t = new Pix(28, 14);
  t.e(6, 7, 5, 5, hex("#c8783a")).e(12, 7, 4, 4, hex("#c8783a")).e(9, 7, 1.6, 1.6, hex("#3a2230")).r(15, 6, 9, 2, hex("#6a3a2a")).r(23, 5, 3, 4, hex("#3a2230"));
  c.drawImage(t.line().canvas(), x, y);
};
/** Whatever is held out or stands on the ground, drawn over whoever holds it. */
const esya = (c: Ctx, w: number, h: number, x: number, y: number, draw: (t: Pix) => void, cizgi = true): void => {
  const t = new Pix(w, h);
  draw(t);
  c.drawImage((cizgi ? t.line() : t).canvas(), x, y);
};
/** An open book, as somebody holds it who has been reading. */
const kitap = (c: Ctx, x: number, y: number, ink = "#8a3a4a"): void => esya(c, 14, 12, x, y, (t) => void t.r(1, 1, 10, 8, hex(ink)).r(2, 2, 8, 6, hex("#fffaf0")).r(6, 2, 1, 6, hex("#c8b8a0")).r(3, 4, 2, 1, hex("#8a84a8")).r(8, 4, 1, 1, hex("#8a84a8")));
/** A wooden bench by the water, in one light or the other. */
const bank = (g: Pix, x: number, y: number): void => void g.r(x, y, 44, 3, hex("#a86a3a")).r(x, y, 44, 1, hex("#e0a870")).r(x, y - 7, 44, 3, hex("#a86a3a")).r(x + 3, y + 3, 3, 9, hex("#5a3428")).r(x + 38, y + 3, 3, 9, hex("#5a3428"));

const RESIM: Record<string, Cizim> = {
  kira: (p, y, g, c, i, hop, put) => {
    chamber(g, "#a88a9a", "#7a5a4a", 48);
    kapi(g, 108, true, "#c8a878");
    saat(g, 84, 14, 52 + i);
    g.r(14, 8, 26, 34, hex("#130b1b")).r(16, 10, 22, 30, hex("#6a4a6a")).r(20, 14, 14, 18, hex("#c0547a")).r(34, 24, 2, 2, hex("#ffd23f"));
    put();
    stamp(c, y("sukran"), 124, 60 - hop(1), { dir: 2, pose: "talk", step: 0, flip: true });
    stamp(c, p, 58, 67 - hop(0), { dir: 2, pose: "idle", step: 0 });
    esya(c, 12, 10, 108, 38 - hop(1), (t) => void t.r(1, 1, 9, 7, hex("#fff2d0")).r(2, 3, 6, 1, hex("#8a84a8")).r(2, 5, 4, 1, hex("#8a84a8")));
  },
  vapur: (p, y, g, c, i, hop, put) => {
    kiyi(g, i, true);
    // the last boat, going; and the first one of tomorrow, on a sign
    g.r(60 + i, 24, 34, 6, hex("#e8ecff")).r(66 + i, 19, 20, 5, hex("#c8cce8")).r(72 + i, 14, 5, 5, hex("#ffd23f"));
    for (let k = 0; k < 5; k++) g.r(68 + k * 4 + i, 21, 2, 2, hex("#ffe9a0"));
    g.r(142, 14, 26, 18, hex("#130b1b")).r(143, 15, 24, 16, hex("#fff2d0")).r(154, 32, 2, 14, hex("#5a4a6a"));
    kucuk(g, 145, 20, "09.00", "#c0344a");
    put();
    stamp(c, y("ad"), 112, 65 - hop(1), { dir: 2, pose: i % 2 ? "talk" : "idle", step: 0, flip: true });
    stamp(c, p, 40, 67 - hop(0), { dir: 2, pose: "idle", step: 0 });
  },
  paca: (p, y, g, c, i, hop, put) => {
    chamber(g, "#c8b090", "#8a6a5a", 46);
    // bolts of cloth, a dummy with no head, and a window with the evening in it
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) g.r(8 + k * 12, 6 + r * 9, 11, 7, hex(["#6a4a8a", "#4a6a8a", "#a84a5a", "#5a7a5a", "#c89a4a"][(k + r * 3) % 5])).r(8 + k * 12, 6 + r * 9, 11, 1, hex("#fff2d0"));
    g.e(146, 22, 8, 10, hex("#4a4a7a")).r(144, 32, 4, 20, hex("#5a3428")).r(138, 50, 16, 3, hex("#5a3428")).r(143, 10, 6, 4, hex("#c8a878"));
    lampOf(g, 92, 10);
    put();
    stamp(c, p, 84, 60 - hop(0), { dir: 0, pose: "idle", step: 0 });
    g = new Pix(40, 10);
    g.r(0, 2, 38, 6, hex("#a86a3a")).r(0, 2, 38, 1, hex("#e0a870"));
    c.drawImage(g.canvas(), 66, 59);
    stamp(c, y("arif"), 112, 68 - hop(1), { dir: 2, pose: "sit", step: 0, flip: true });
    c.fillStyle = "#c9d2e4";
    for (let k = 0; k < 3; k++) c.fillRect(90 + k * 2, 57 - (k + i) % 2, 1, 3);
    c.fillStyle = "#ffd23f";
    c.fillRect(97, 52 + (i % 2), 7, 1);
  },
  saka: (p, y, g, c, i, hop, put) => {
    chamber(g, "#7a4a3a", "#4a2e2a", 46);
    nightWindow(g, 14, 6, true);
    lampOf(g, 92, 8);
    put();
    stamp(c, y("ismet"), 130, 60 - hop(2), { dir: 2, pose: i % 2 ? "talk" : "tea", step: 0, flip: true });
    stamp(c, matchLookOf("saka"), 90, 58 - hop(1), { dir: 0, pose: "talk", step: 0 });
    // what he talks into
    esya(c, 6, 14, 96, 28 - hop(1), (t) => void t.e(2, 2, 2, 2, hex("#e8ecff")).r(2, 4, 1, 8, hex("#c9d2e4")));
    stamp(c, p, 40, 64 - hop(0), { dir: 2, pose: "sit", step: 0 });
    const m = new Pix(120, 24);
    masa(m, 2, 6, 40);
    masa(m, 76, 6, 40);
    bardak(m, 14, 6, i);
    bardak(m, 92, 6, i + 1);
    c.drawImage(m.canvas(), 40, 46);
  },
  pogaca: (p, y, g, c, i, hop, put) => {
    arkasi(g, 11, i, false);
    g.r(96, 6, 76, 40, hex("#130b1b")).r(98, 8, 72, 36, hex("#ffe0a0")).r(98, 8, 72, 6, hex("#c0482f"));
    for (let k = 0; k < 9; k++) g.r(98 + k * 8, 8, 4, 6, hex("#fff2d0"));
    for (let r = 0; r < 2; r++) for (let k = 0; k < 8; k++) g.e(104 + k * 8, 24 + r * 9, 3.2, 2.4, hex("#d89a4a")).p(103 + k * 8, 23 + r * 9, hex("#ffe0a0")).p(105 + k * 8, 24 + r * 9, hex("#3a2230"));
    g.r(98, 38, 72, 6, hex("#a86a3a")).r(98, 38, 72, 1, hex("#e0a870"));
    put();
    stamp(c, y("songul"), 152, 58 - hop(2), { dir: 2, pose: "talk", step: 0, flip: true });
    stamp(c, y("halil"), 18 + i * 3, 64, { dir: 2, pose: "walk", step: i % 4 });
    stamp(c, p, 104, 67 - hop(0), { dir: 2, pose: "talk", step: 0, flip: true });
    esya(c, 14, 12, 82, 44 - hop(0), (t) => void t.r(1, 2, 10, 8, hex("#fff2d0")).r(1, 2, 10, 1, hex("#ffffff")).e(6, 2, 3, 1.6, hex("#d89a4a")));
  },
  tabure: (p, y, g, c, i, hop, put) => {
    arkasi(g, 20, i, true);
    tabure(g, 62, 52);
    // the grocer's door, and somebody who is not listening
    g.r(136, 14, 34, 32, hex("#130b1b")).r(138, 16, 30, 30, hex("#ffe0a0")).r(134, 10, 38, 5, hex("#3a8a5a")).r(134, 10, 38, 1, hex("#8ad4a0"));
    put();
    stamp(c, y("ozan"), 92, 62 - hop(1), { dir: 2, pose: "sit", step: 0, flip: true });
    gitar(c, 72, 44 - hop(1));
    stamp(c, y("emre"), 146, 60 - hop(2), { dir: i % 4 === 3 ? 2 : 0, pose: "idle", step: 0, flip: true });
    stamp(c, p, 34, 67 - hop(0), { dir: 2, pose: "idle", step: 0 });
    c.fillStyle = "#ffd98a";
    for (let k = 0; k < 3; k++) if ((i + k) % 3) c.fillRect(74 + k * 7, 34 - k * 4 - (i % 2), 2, 2);
  },
  safak: (p, y, g, c, i, hop, put) => {
    chamber(g, "#5a3a4a", "#4a3030", 48);
    // the mouth of the oven, and what comes out of it at this hour
    g.r(96, 4, 72, 42, hex("#8a4a3a"));
    for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) g.r(97 + k * 10 + (r % 2) * 4, 5 + r * 8, 9, 7, hex((k + r) % 3 ? "#a85a44" : "#b86a50"));
    g.r(110, 14, 42, 24, hex("#130b1b")).r(112, 16, 38, 20, hex("#ff8a3a")).r(116, 20 + (i % 2), 30, 14, hex("#ffc85a")).r(124, 26 - (i % 2), 14, 8, hex("#fff2a0"));
    for (let k = 0; k < 5; k++) g.e(116 + k * 8, 40, 4, 2.4, hex("#d89a4a"));
    g.r(12, 6, 30, 26, hex("#130b1b")).r(14, 8, 26, 22, hex("#241a4e")).p(20, 13, hex("#ffffff")).p(31, 18, hex("#c8c0ff"));
    put();
    odaIsigi(c, 131, 28, 34, "#ffb05a", 0.12 + (i % 2) * 0.03);
    stamp(c, y("kadir"), 88, 64 - hop(1), { dir: 2, pose: "talk", step: 0, flip: true });
    stamp(c, p, 40, 67 - hop(0), { dir: 2, pose: "carry", step: 0 });
    gazete(c, 48, 44 - hop(0));
    gazete(c, 50, 40 - hop(0));
  },
  cuval: (p, y, g, c, i, hop, put) => {
    arkasi(g, 10, i, true);
    put();
    stamp(c, y("derya"), 130, 65 - hop(1), { dir: 2, pose: "idle", step: 0, flip: true });
    stamp(c, p, 42, 67 - hop(0), { dir: 2, pose: "guard", step: 0 });
    esya(c, 44, 34, 56, 34, (t) => void t.r(4, 4, 32, 18, hex("#c8c8b0")).r(4, 4, 32, 2, hex("#fff6e0")).r(8, 1, 12, 5, hex("#a8784a")).r(22, 0, 9, 6, hex("#e8ecff")).r(12, 12, 16, 1, hex("#8a8a78")).e(10, 26, 4, 4, hex("#2c2733")).e(30, 26, 4, 4, hex("#2c2733")).e(10, 26, 1.4, 1.4, hex("#c9d2e4")).e(30, 26, 1.4, 1.4, hex("#c9d2e4")));
    // a small light, on the most suspicious of the three
    c.save();
    c.globalAlpha = 0.24;
    c.fillStyle = "#fff6c0";
    for (let k = 0; k < 28; k++) c.fillRect(116 - k, 44 - Math.round(k * 0.3), 1, 4 + Math.round(k * 0.6));
    c.restore();
  },
  persembe: (p, y, g, c, i, hop, put) => {
    chamber(g, "#8a7a6a", "#5a4a44", 46);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 8; k++) g.r(80 + k * 11, 4 + r * 10, 10, 8, hex("#a87a4a")).r(80 + k * 11, 4 + r * 10, 10, 1, hex("#e0a870")).r(83 + k * 11, 7 + r * 10, 4, 2, hex(["#c9d2e4", "#ffd23f", "#c0482f"][(k + r) % 3]));
    // a chair, and nobody on it
    g.r(52, 34, 3, 26, hex("#c89a5a")).r(52, 48, 16, 3, hex("#c89a5a")).r(65, 51, 3, 10, hex("#8a5a3a")).r(52, 34, 14, 3, hex("#c89a5a")).r(52, 41, 14, 2, hex("#c89a5a")).r(56, 44, 8, 4, hex("#fff2d0")).r(57, 46, 6, 1, hex("#8a84a8"));
    put();
    stamp(c, y("hasan"), 128, 60 - hop(1), { dir: 2, pose: "work", step: 0, flip: true });
    esya(c, 56, 26, 88, 44, (t) => {
      masa(t, 2, 6, 48);
      for (let k = 0; k < 9; k++) t.r(10 + k * 3, 3 + (k % 2), 1, 3, hex("#c9d2e4"));
      if (i % 2) t.p(37, 2, hex("#ffffff"));
    }, false);
    stamp(c, p, 26, 67 - hop(0), { dir: 2, pose: "idle", step: 0 });
  },
  sira: (p, y, g, c, i, hop, put) => {
    chamber(g, "#a8b4c0", "#8a8a94", 46);
    g.r(58, 4, 60, 20, hex("#130b1b")).r(60, 6, 56, 16, hex("#2a0e14"));
    rakam(g, 68, 9, "19", i % 4 === 3 ? "#8a2a2a" : "#ff5a4a");
    g.r(100, 9, 10, 10, hex("#3a1a1e")).r(102, 13, 6, 2, hex("#ff5a4a"));
    for (let k = 0; k < 7; k++) g.r(14 + k * 22, 44, 16, 3, hex("#4a6aa0")).r(14 + k * 22, 34, 16, 8, hex("#5a7ab8")).r(20 + k * 22, 47, 3, 9, hex("#3a3a5a"));
    put();
    ["muzeyyen", "tolga", "cansu", "ferhat"].forEach((id, k) => stamp(c, y(id), [22, 44, 132, 154][k], 60 - hop(k + 1), { dir: 0, pose: k === 1 ? "phone" : "sit", step: 0 }));
    stamp(c, p, 88, 62 - hop(0), { dir: 0, pose: "sit", step: 0 });
    // a book somebody has left, open at its last page
    esya(c, 18, 12, 102, 44, (t) => void t.r(1, 2, 14, 8, hex("#2a4a8a")).r(2, 2, 6, 6, hex("#fffaf0")).r(8, 2, 6, 6, hex("#fffaf0")).r(3, 4, 4, 1, hex("#8a84a8")).r(9, 4, 3, 1, hex("#8a84a8")));
  },
  olmadi: (p, _y, g, c, i, hop, put) => {
    chamber(g, "#6a5a7a", "#4a3a4a", 50);
    telefon(g, 116);
    g.r(121, 14, 26, 9, hex("#ffd98a")).r(123, 18, 16, 1, hex("#6a4a3a"));
    g.r(121, 27, 18, 8, hex("#ffffff"));
    for (let k = 0; k < 3; k++) g.r(124 + k * 5, 30 - ((i + k) % 3 === 0 ? 1 : 0), 2, 2, hex("#6a5a9a"));
    // the file: thirty-eight sheets of paper, one stamp
    g.r(66, 40, 34, 22, hex("#130b1b")).r(67, 41, 32, 20, hex("#c89a5a")).r(70, 38, 27, 4, hex("#fffaf0"));
    for (let k = 0; k < 4; k++) g.l(72 + k * 6, 44, 78 + k * 6, 58, hex("#c0344a"));
    g.r(72, 48, 22, 6, hex("#c0344a")).r(74, 50, 18, 2, hex("#ffd0d0"));
    put();
    stamp(c, p, 38, 66 - hop(0), { dir: 2, pose: "phone", step: 0 });
  },
  su: (p, y, g, c, i, hop, put) => {
    gok(g, "#5ab4ee", "#ffeab0", 26);
    g.e(142, 9, 8, 8, hex("#fff6c0")).e(142, 9, 6, 6, hex("#ffd23f"));
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4 + i * 0.2;
      g.r(Math.round(142 + Math.cos(a) * 12), Math.round(9 + Math.sin(a) * 12), 2, 2, hex("#ffd23f"));
    }
    deniz(g, 26, 40, "#3f8fd0", i, "#ffffff");
    g.r(0, 40, W, 30, hex("#d8cca8")).r(0, 40, W, 2, hex("#fff2d0"));
    bank(g, 98, 50);
    g.l(156, 62, 170, 22, hex("#8a5a3a")).l(170, 22, 172, 38, hex("#e8ecff"));
    put();
    stamp(c, y("halil"), 116, 63 - hop(1), { dir: 2, pose: "hurt", step: 0 });
    stamp(c, p, 58, 67 - hop(0), { dir: 2, pose: "talk", step: 0 });
    esya(c, 10, 12, 68, 42 - hop(0), (t) => void t.r(1, 1, 6, 9, hex("#cfe8f8")).r(1, 4, 6, 6, hex("#6ab4e8")).r(2, 2, 1, 7, hex("#ffffff")));
    c.fillStyle = "#8accf4";
    if (i % 2) c.fillRect(126, 27, 2, 3);
  },
  adam: (p, _y, g, c, i, hop, put) => {
    gok(g, "#8a9ac8", "#d8e0f4", 40);
    for (let k = 0; k < 6; k++) g.r(k * 32 - 6, 18 + (k % 3) * 4, 26, 24, hex(k % 2 ? "#a89ab8" : "#b8a8b0")).r(k * 32 - 8, 15 + (k % 3) * 4, 30, 5, hex("#ffffff"));
    g.r(0, 40, W, 30, hex("#e8eefc")).r(0, 40, W, 2, hex("#ffffff"));
    for (let k = 0; k < 26; k++) g.p((k * 37) % W, 44 + ((k * 17) % 24), hex("#c8d4f0"));
    // one that is done, and what is left for another
    g.e(96, 56, 10, 9, hex("#130b1b")).e(96, 56, 9, 8, hex("#ffffff")).e(96, 42, 7.4, 7, hex("#130b1b")).e(96, 42, 6.4, 6, hex("#ffffff")).p(94, 41, hex("#130b1b")).p(98, 41, hex("#130b1b")).r(96, 43, 5, 1, hex("#ff9a3a")).r(90, 33, 13, 3, hex("#5a4a5a")).r(92, 28, 9, 6, hex("#5a4a5a")).r(88, 48, 16, 3, hex("#c0344a")).l(105, 54, 114, 47, hex("#5a3428")).l(87, 54, 78, 47, hex("#5a3428"));
    g.e(140, 62, 16, 7, hex("#c8d4f0")).e(140, 61, 15, 6, hex("#ffffff"));
    put();
    stamp(c, p, 46, 67 - hop(0), { dir: 2, pose: "idle", step: 0 });
    c.fillStyle = "#ffffff";
    for (let k = 0; k < 24; k++) c.fillRect((k * 29 + i * 3) % W, (k * 13 + i * 9) % 66, k % 3 ? 1 : 2, k % 3 ? 1 : 2);
  },
  basamak: (p, _y, g, c, i, hop, put) => {
    kuleIci(g, i);
    put();
    stamp(c, p, 88, 42 - hop(0), { dir: 2, pose: "sit", step: 0 });
    c.fillStyle = "#e8ecff";
    const s = [0, 3, 5, 3][i];
    for (const [x, yy] of [[132, 12], [142, 17]] as const) {
      c.fillRect(x - 2 + s, yy, 2, 1);
      c.fillRect(x + s, yy + 1, 1, 1);
      c.fillRect(x + 1 + s, yy, 2, 1);
    }
  },
  kaleci: (p, y, g, c, i, hop, put) => {
    gok(g, "#0e0a2a", "#1e3a4a", 30);
    g.r(0, 30, W, 40, hex("#2f8a4a"));
    for (let k = 0; k < 6; k++) g.r(k * 32, 30, 16, 40, hex("#3a9a56"));
    g.r(0, 44, W, 1, hex("#dff4e0"));
    // two posts and a net, and nobody between them
    g.r(108, 12, 3, 38, hex("#ffffff")).r(164, 12, 3, 38, hex("#ffffff")).r(108, 12, 59, 3, hex("#ffffff"));
    for (let k = 0; k < 9; k++) g.r(112 + k * 6, 15, 1, 34, hex("#8accb0")).r(111, 18 + k * 4, 53, 1, hex("#8accb0"));
    for (const x of [16, 92]) g.r(x, 2, 2, 40, hex("#c9d2e4")).r(x - 5, 0, 12, 5, hex("#fff6c0"));
    put();
    odaIsigi(c, 22, 4, 26, "#fff6c0", 0.1);
    odaIsigi(c, 98, 4, 26, "#fff6c0", 0.1);
    stamp(c, y("erkan"), 80, 60 - hop(1), { dir: 2, pose: "phone", step: 0, flip: true });
    stamp(c, p, 34, 67 - hop(0), { dir: 2, pose: "phone", step: 0 });
    esya(c, 10, 10, 128 + [0, 5, 9, 4][i], 48 - [0, 5, 7, 4][i], (t) => void t.e(4, 4, 3.4, 3.4, hex("#ffffff")).p(3, 3, hex("#130b1b")).p(5, 5, hex("#130b1b")).p(5, 2, hex("#130b1b")));
  },
  civi: (p, y, g, c, i, hop, put) => {
    chamber(g, "#c8b8a0", "#8a6a4a", 48);
    kapi(g, 126, true, "#d8c8b0");
    // a harbour, a little crooked
    const e = i % 2;
    g.r(56, 6 + e, 34, 24, hex("#130b1b")).r(58, 8 + e, 30, 20, hex("#c89a5a")).r(60, 10 + e, 26, 16, hex("#8accf4")).r(60, 19 + e, 26, 7, hex("#3f8fd0")).r(68, 17 + e, 10, 3, hex("#ffffff")).r(72, 13 + e, 2, 4, hex("#c0344a")).r(72, 3, 2, 3, hex("#c9d2e4")).l(73, 4, 62, 7 + e, hex("#8a7a6a")).l(73, 4, 84, 7 + e, hex("#8a7a6a"));
    put();
    stamp(c, y("sukran"), 142, 60 - hop(1), { dir: 2, pose: "talk", step: 0, flip: true });
    stamp(c, p, 40, 67 - hop(0), { dir: 2, pose: "work", step: 0 });
    esya(c, 12, 14, 50, 38 - hop(0), (t) => void t.r(1, 1, 8, 4, hex("#8a90a8")).r(4, 5, 2, 7, hex("#a86a3a")));
  },
  ofke: (p, y, g, c, i, hop, put) => {
    chamber(g, "#d8a878", "#8a5a44", 42);
    lampOf(g, 44, 6);
    lampOf(g, 122, 6);
    put();
    ["ismet", "aylin", "burak", "yildiz", "tolga", "cansu"].forEach((id, k) => stamp(c, y(id), 14 + k * 22, 50 - hop(k), { dir: 0, pose: k % 3 === 1 ? "talk" : "idle", step: 0 }));
    esya(c, 134, 28, 0, 40, (t) => {
      t.r(2, 6, 128, 14, hex("#fff6e0")).r(2, 6, 128, 2, hex("#ffffff")).r(2, 18, 128, 2, hex("#c8b8a0"));
      for (let k = 0; k < 6; k++) t.e(14 + k * 21, 11, 5, 2, hex("#e8ecff")).r(21 + k * 21, 7, 3, 5, hex("#ffffff")).r(21 + k * 21, 6, 3, 2, hex("#cfe8f8"));
    }, false);
    // a bill as long as an evening, and somebody who is counting
    stamp(c, p, 154, 66 - hop(0), { dir: 2, pose: "talk", step: 0, flip: true });
    esya(c, 12, 30, 136, 36 - hop(0), (t) => {
      t.r(1, 1, 8, 26, hex("#ffffff"));
      satir(t, 2, 3, 6, 7, "#8a84a8");
    });
    c.fillStyle = i % 2 ? "#ff6a4a" : "#ff9a3a";
    for (const [x, yy] of [[147, 24], [154, 20], [161, 24]]) c.fillRect(x, yy - (i % 3), 2, 4);
  },
  dursun: (p, _y, g, c, i, hop, put) => {
    chamber(g, "#4a5058", "#3a3a40", 40);
    // lanes, and at the end of them paper men who do not mind
    for (let k = 0; k < 4; k++) g.r(k * 46, 0, 2, 40, hex("#2a2e34")).r(14 + k * 46, 6, 14, 22, hex("#fff6e0")).e(21 + k * 46, 13, 3, 3, hex("#2a2e34")).r(17 + k * 46, 17, 9, 9, hex("#2a2e34")).p(21 + k * 46, 20, hex("#ff5a4a"));
    g.r(0, 38, W, 5, hex("#8a6a4a")).r(0, 38, W, 1, hex("#c8a878"));
    put();
    stamp(c, matchLookOf("dursun"), 118, 65 - hop(1), { dir: 2, pose: "talk", step: 0, flip: true });
    stamp(c, p, 54, 67 - hop(0), { dir: 2, pose: "idle", step: 0 });
    esya(c, 30, 20, 84, 50, (t) => void t.r(8, 1, 10, 3, hex("#1a1a24")).r(1, 4, 24, 12, hex("#2c2c3a")).r(1, 4, 24, 1, hex("#5a5a70")).r(3, 9, 20, 1, hex("#8a8aa0")).r(20 - (i % 2), 8, 2, 3, hex("#ffd23f")));
  },
};
/** Figures of three by five. */
function kucuk(g: Pix, x: number, y: number, t: string, ink: string): void {
  const S: Record<string, number[]> = { "0": [7, 5, 5, 5, 7], "9": [7, 5, 7, 1, 7], ".": [0, 0, 0, 0, 2] };
  let at = x;
  for (const q of t) {
    S[q].forEach((row, r) => { for (let a = 0; a < 3; a++) if (row & (4 >> a)) g.r(at + a + (q === "." ? -1 : 0), y + r * 1, 1, 1, hex(ink)); });
    at += q === "." ? 2 : 4;
  }
}
/** Two figures out of little red lamps. */
function rakam(g: Pix, x: number, y: number, t: string, ink: string): void {
  const S: Record<string, string[]> = {
    "1": ["..#", "..#", "..#", "..#", "..#"], "9": ["###", "#.#", "###", "..#", "###"], "7": ["###", "..#", "..#", "..#", "..#"], "3": ["###", "..#", "###", "..#", "###"],
  };
  [...t].forEach((q, k) => S[q].forEach((row, r) => [...row].forEach((d, a) => d === "#" && g.r(x + k * 12 + a * 3, y + r * 2, 2, 2, hex(ink)))));
}
/** Inside the tower, halfway up: the stair goes round, and a window has the sea in it. */
function kuleIci(g: Pix, i: number): void {
  g.r(0, 0, W, 70, hex("#6a6078"));
  for (let r = 0; r < 10; r++) for (let k = 0; k < 12; k++) g.r(k * 16 - (r % 2) * 8, r * 7, 15, 6, hex((k * 3 + r * 5) % 7 ? "#7a7088" : "#887e96"));
  g.r(116, 4, 40, 30, hex("#130b1b")).r(118, 6, 36, 26, hex("#ffb070")).r(118, 6, 36, 8, hex("#ff8a6a")).e(136, 19, 5, 5, hex("#fff0b0")).r(118, 20, 36, 12, hex("#4a5aa0"));
  for (let k = 0; k < 5; k++) g.r(126 + ((k * 7 + i * 2) % 22), 22 + k * 2, 5, 1, hex("#ffd8a0"));
  for (let k = 0; k < 11; k++) g.r(k * 17 - 6, 66 - k * 5, 24, 60, hex("#5a5068")).r(k * 17 - 6, 66 - k * 5, 24, 2, hex("#b8aec8"));
}

// ---- where a sentence is found ---------------------------------------------------------------------------------------------------------------------------------------------------
/** The notebook itself, long and narrow, opening upwards; what is in it is somebody else's hand. */
function defter(c: Ctx, i: number): void {
  esya(c, 34, 58, 134, 8, (t) => {
    t.r(3, 1, 26, 25, hex("#fff2d0")).r(3, 28, 26, 25, hex("#fffaf0")).r(3, 26, 26, 2, hex("#a8703a")).r(2, 24, 28, 1, hex("#7a4326"));
    for (let k = 0; k < 5; k++) t.r(6, 5 + k * 4, 20 - ((k * 5) % 7), 1, hex("#5a4a8a"));
    for (let k = 0; k < 3 + (i > 1 ? 1 : 0); k++) t.r(6, 32 + k * 4, k === 2 + (i > 1 ? 1 : 0) ? 6 + (i % 2) * 6 : 19 - ((k * 3) % 5), 1, hex("#3a3a7a"));
  });
  const k = 3 + (i > 1 ? 1 : 0) - 1;
  // the pen, where the last word is
  c.fillStyle = "#130b1b";
  for (let q = 0; q < 9; q++) c.fillRect(147 + (i % 2) * 6 + q, 38 + k * 4 - q, 2, 2);
  c.fillStyle = "#c0344a";
  for (let q = 3; q < 8; q++) c.fillRect(147 + (i % 2) * 6 + q, 38 + k * 4 - q, 1, 1);
}
const YER: Record<string, Cizim> = {
  merdiven: (p, _y, g, c, i, hop, put) => {
    kuleIci(g, i);
    put();
    stamp(c, p, 70, 48 - hop(0), { dir: 2, pose: "sit", step: 0 });
    c.fillStyle = "#e0703a";
    for (let k = 0; k < 7; k++) c.fillRect((k * 23 + i * 4) % 120, 30 + ((k * 11 + i * 5) % 34), 3, 2);
  },
  akinti: (p, _y, g, c, i, hop, put) => {
    gok(g, "#ff9a6a", "#ffe0b0", 22);
    deniz(g, 22, 70, "#2a5a8a", i, "#cfe8f8");
    put();
    stamp(c, p, 60 - i, 50 - hop(1), { dir: 2, pose: "sit", step: 0 });
    esya(c, 64, 18, 28 - i, 42, (t) => void t.r(4, 4, 52, 6, hex("#a86a3a")).r(8, 10, 44, 4, hex("#8a5430")).r(4, 4, 52, 1, hex("#e0a870")).l(26, 2, 14, 15, hex("#e0a870")).l(38, 2, 50, 15, hex("#e0a870")));
  },
  icerde: (p, y, g, c, _i, hop, put) => {
    kitaplar(g);
    lampOf(g, 58, 12);
    put();
    stamp(c, y("nurettin"), 92, 64 - hop(1), { dir: 2, pose: "talk", step: 0, flip: true });
    stamp(c, p, 36, 67 - hop(0), { dir: 2, pose: "idle", step: 0 });
    kitap(c, 74, 43 - hop(1));
  },
  yesil: (p, y, g, c, i, hop, put) => {
    kiyi(g, i, true);
    if (i % 4 < 2) g.r(108, 20, 3, 3, hex("#7dffb0"));
    put();
    if (i % 4 < 2) odaIsigi(c, 109, 21, 10, "#7dffb0", 0.14);
    stamp(c, y("celil"), 86, 65 - hop(1), { dir: 1, pose: "idle", step: 0 });
    stamp(c, p, 46, 67 - hop(0), { dir: 2, pose: "talk", step: 0 });
    kitap(c, 54, 45 - hop(0), "#2a4a8a");
  },
  elestir: (p, y, g, c, i, hop, put) => {
    arkasi(g, 20, i, false);
    bank(g, 6, 50);
    put();
    stamp(c, y("aylin"), 18, 62 - hop(3), { dir: 2, pose: "talk", step: 0 });
    stamp(c, y("burak"), 40, 62 - hop(2), { dir: 2, pose: "sit", step: 0, flip: true });
    stamp(c, y("kihano"), 104, 65 - hop(1), { dir: 2, pose: "talk", step: 0, flip: true });
    kitap(c, 86, 44 - hop(1), "#3a7a5a");
    stamp(c, p, 76, 67 - hop(0), { dir: 2, pose: "idle", step: 0 });
  },
  cimen: (p, y, g, c, i, hop, put) => {
    gok(g, "#5ab4ee", "#e8f6f8", 24);
    bulut(g, 40, 9, 4);
    deniz(g, 24, 48, "#3f8fd0", i, "#ffffff");
    g.r(0, 48, W, 22, hex("#8a84a8")).r(0, 48, W, 2, hex("#c8c0d8"));
    put();
    stamp(c, y("yusuf"), 82, 46 - hop(1), { dir: 2, pose: "idle", step: 0, flip: true });
    esya(c, 62, 18, 54, 38, (t) => void t.r(2, 2, 54, 7, hex("#c0482f")).r(6, 9, 46, 4, hex("#8a2a24")).r(2, 2, 54, 1, hex("#fff2d0")));
    stamp(c, p, 32, 67 - hop(0), { dir: 2, pose: "idle", step: 0 });
    kitap(c, 70, 24 - hop(1), "#2a4a8a");
  },
  saltanat: (p, _y, g, c, i, hop, put) => {
    chamber(g, "#4a4450", "#2e2a36", 52);
    g.r(66, 2, 48, 50, hex("#130b1b")).r(68, 4, 44, 48, hex("#6a3a30")).r(90, 4, 1, 48, hex("#4a2620")).r(106, 28, 3, 3, hex("#ffd23f"));
    for (let k = 0; k < 4; k++) g.r(72, 11 + k * 5, 34 - ((k * 7) % 13), 1, hex("#ffffff"));
    g.r(68, 51, 44, 1, hex(i % 2 ? "#ffb05a" : "#ff8a3a"));
    put();
    odaIsigi(c, 90, 54, 18, "#ff9a4a", 0.1);
    stamp(c, p, 42, 67 - hop(0), { dir: 2, pose: "idle", step: 0 });
  },
  yer: (p, _y, g, c, i, hop, put) => {
    chamber(g, "#4a4a5e", "#3a3240", 46);
    nightWindow(g, 14, 6, true);
    for (const [x, yy] of [[60, 10], [64, 14], [62, 20], [70, 8]]) g.r(x, yy, 6, 5, hex("#5a5a70"));
    lampOf(g, 104, 12);
    g.r(70, 46, 54, 5, hex("#5a3a30")).r(70, 40, 54, 7, hex("#8a8ab0")).r(112, 36, 12, 6, hex("#e8ecff"));
    put();
    stamp(c, p, 92, 56 - hop(0), { dir: 0, pose: "sit", step: 0 });
    if (i % 2) {
      c.fillStyle = "#c8c0ff";
      c.fillRect(60, 24 + i * 3, 1, 3);
    }
  },
  ucus: (p, y, g, c, i, hop, put) => {
    arkasi(g, 10, i, true);
    put();
    stamp(c, y("rasit"), 92, 66 - hop(1), { dir: 2, pose: "idle", step: 0, flip: true });
    stamp(c, p, 48, 67 - hop(0), { dir: 2, pose: "idle", step: 0 });
    esya(c, 12, 12, 74, 40 - hop(1), (t) => void t.r(1, 1, 8, 9, hex("#fffaf0")).l(1, 5, 8, 5, hex("#c8b8a0")).l(5, 1, 5, 9, hex("#c8b8a0")));
  },
  gok: (p, y, g, c, i, hop, put) => {
    gok(g, "#0e0a2a", "#3a2a70", 46);
    for (let k = 0; k < 40; k++) g.p((k * 41) % W, (k * 17) % 40, hex((k + i) % 6 ? "#c8c0ff" : "#ffffff"));
    g.l(98, 6, 112 - i, 12, hex("#ffffff"));
    g.r(0, 46, W, 24, hex("#3a3258")).r(0, 46, W, 1, hex("#5a5080"));
    put();
    stamp(c, y("kihano"), 60, 65 - hop(1), { dir: 1, pose: "idle", step: 0 });
    stamp(c, y("sadik"), 102, 66 - hop(2), { dir: 2, pose: "tea", step: 0, flip: true });
    stamp(c, p, 28, 67 - hop(0), { dir: 2, pose: "talk", step: 0 });
    kitap(c, 36, 45 - hop(0));
  },
  erken: (p, _y, g, c, _i, hop, put) => {
    chamber(g, "#5a4a7a", "#4a3a4a", 46);
    nightWindow(g, 12, 6, true);
    lampOf(g, 118, 14);
    g.r(56, 34, 4, 28, hex("#8a5a3a")).r(58, 44, 58, 12, hex("#6a7ac0")).r(58, 44, 58, 3, hex("#a8b4e8")).r(60, 38, 16, 8, hex("#ffffff")).r(114, 40, 4, 22, hex("#8a5a3a"));
    put();
    stamp(c, p, 74, 52 - hop(0), { dir: 2, pose: "sit", step: 0 });
    esya(c, 62, 16, 56, 44, (t) => void t.r(14, 2, 44, 11, hex("#6a7ac0")).r(14, 2, 44, 3, hex("#a8b4e8")), false);
    esya(c, 16, 12, 86, 36 - hop(0), (t) => void t.r(1, 1, 12, 8, hex("#8a3a4a")).r(2, 2, 10, 6, hex("#fffaf0")).r(7, 2, 1, 6, hex("#c8b8a0")));
  },
  ani: (p, y, g, c, i, hop, put) => {
    chamber(g, "#e8c8b0", "#a87a5a", 44);
    nightWindow(g, 14, 6, false);
    put();
    stamp(c, y("muzeyyen"), 96, 60 - hop(1), { dir: 2, pose: "tea", step: 0, flip: true });
    stamp(c, p, 38, 61 - hop(0), { dir: 2, pose: "sit", step: 0 });
    esya(c, 56, 34, 44, 38, (t) => {
      masa(t, 2, 12, 48);
      bardak(t, 34, 12, i);
      t.e(16, 11, 5, 2, hex("#e8ecff")).e(15, 9, 3, 2, hex("#d89a4a")).e(18, 9, 2.4, 1.8, hex("#c88a3a"));
    }, false);
  },
  ayna: (p, y, g, c, i, hop, put) => {
    yolda(g, i, false);
    put();
    stamp(c, y("celasun"), 94, 65 - hop(1), { dir: 2, pose: "guard", step: 0, flip: true });
    stamp(c, p, 40, 67 - hop(0), { dir: 2, pose: "idle", step: 0 });
    ayna(c, 66, 30 - hop(1), "#8accf4");
  },
  camur: (p, y, g, c, i, hop, put) => {
    yolda(g, i, true);
    put();
    stamp(c, y("celasun"), 94, 65 - hop(1), { dir: 2, pose: "guard", step: 0, flip: true });
    stamp(c, p, 40, 67 - hop(0), { dir: 2, pose: "idle", step: 0 });
    ayna(c, 66, 30 - hop(1), i % 4 < 2 ? "#8accf4" : "#7a5a3a");
  },
  azinlik: (p, y, g, c, _i, hop, put) => {
    kitaplar(g);
    lampOf(g, 64, 12);
    put();
    stamp(c, y("nurettin"), 94, 64 - hop(1), { dir: 2, pose: "talk", step: 0, flip: true });
    stamp(c, p, 40, 67 - hop(0), { dir: 2, pose: "idle", step: 0 });
  },
};
function kitaplar(g: Pix): void {
  chamber(g, "#6a4a3a", "#4a3430", 48);
  for (let r = 0; r < 4; r++) {
    g.r(4, 3 + r * 11, W - 8, 10, hex("#3a2622"));
    for (let k = 0; k < 40; k++) {
      const t = 6 + ((k * 7 + r * 3) % 4);
      g.r(6 + k * 4, 3 + r * 11 + 10 - t, 3, t, hex(["#a84a4a", "#4a6a8a", "#c89a4a", "#5a8a5a", "#7a5a9a", "#d8b890"][(k * 5 + r * 2) % 6]));
    }
  }
}
/** A road that goes on; with rain in its holes, or dry. */
function yolda(g: Pix, i: number, islak: boolean): void {
  gok(g, "#7ac4f0", "#f0f4e0", 36);
  bulut(g, 30 + i, 9, 4);
  bulut(g, 104 + i, 14, 3);
  g.r(0, 36, W, 34, hex("#7ab060")).r(0, 36, W, 1, hex("#b0d890"));
  for (let k = 0; k < 34; k++) {
    const w = 14 + k * 4;
    g.r(Math.round(96 - w / 2), 36 + k, w, 1, hex("#b89a78"));
  }
  if (islak) for (const [x, yy, r] of [[70, 62, 10], [112, 54, 6]]) g.e(x, yy, r, r * 0.34, hex("#6a4a30")).e(x, yy, r - 2, (r - 2) * 0.3, hex("#8accf4"));
}
/** A mirror that somebody carries along a road. */
const ayna = (c: Ctx, x: number, y: number, ne: string): void =>
  esya(c, 20, 28, x, y, (t) => void t.r(1, 1, 15, 23, hex("#c89a3a")).r(3, 3, 11, 19, hex(ne)).r(3, 3, 11, 5, hex(ne === "#8accf4" ? "#e8f8ff" : "#8a6a48")).l(4, 12, 9, 6, hex("#ffffff")));

/** What is looked at while it is asked. */
export function cakisPic(w: World, at: At): string {
  const [a, b = ""] = at.id.split(":").slice(1),
    yer = a === "conk",
    draw = yer ? YER[b] : RESIM[a],
    y0 = yuzOf(w),
    // whoever has a boat to catch is somebody else every time
    y = (id: string): Look => (id === "ad" ? y0(b) : y0(id)),
    p = w.player.look;
  if (!draw) return "";
  return film(`cakis|${a}|${b}|${sig(p)}|${!yer && w.npcs.some((n) => n.id === b) ? sig(y0(b)) : ""}`, (g, c, i, hop, put) => {
    draw(p, y, g, c, i, hop, put);
    if (yer) defter(c, i);
  });
}
export const CAKIS_PICS = (): string[] => [...Object.keys(RESIM), ...Object.keys(YER).map((k) => `conk:${k}`)];
/** Over the page of the notebook (ui/app.ts). */
export function conkBas(w: World): string {
  const p = w.player.look,
    n = w.player.edeb?.conk?.l.length ?? 0;
  const url = film(`conk|${n}|${sig(p)}`, (g, c, i, hop, put) => {
    chamber(g, "#4a3a5a", "#3a2a3a", 48);
    lampOf(g, 40, 12);
    masa(g, 14, 48, 120);
    bardak(g, 24, 48, i);
    for (let k = 0; k < Math.min(15, n); k++) g.r(52 + (k % 8) * 9, 8 + Math.floor(k / 8) * 16, 7, 12, hex("#fff2d0")).r(53 + (k % 8) * 9, 11 + Math.floor(k / 8) * 16, 5, 1, hex("#5a4a8a")).r(53 + (k % 8) * 9, 14 + Math.floor(k / 8) * 16, 4, 1, hex("#5a4a8a"));
    put();
    stamp(c, p, 100, 62 - hop(0), { dir: 2, pose: "sit", step: 0 });
    defter(c, i);
  });
  return `<div class="an-sahne" aria-hidden="true" style="--kare:url(${url})"><i></i><i></i><i></i><i></i></div>`;
}
