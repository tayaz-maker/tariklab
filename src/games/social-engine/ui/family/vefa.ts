// What one owes and is owed, as it is looked at while something is asked (sim/family/vefa.ts): a form with one line still empty, a notebook with a number in it, a
// plane tree with three glasses under it, a kitchen at three in the morning with four plates on the table, a room with small chairs, a bag by the door, a bus
// seat somebody has got up from. Drawn by the same hands as everything else. It comes after the first screen (core/late.ts).
import type { Career, Look, World } from "../../core/types.ts";
import { faceLook } from "../../render/folk.ts";
import { Pix, hex } from "../../render/pix.ts";
import { kidLook, kidsOf } from "../../sim/family/child.ts";
import { kinOf } from "../../sim/family/family.ts";
import { cocukYuz } from "../../sim/family/vefa.ts";
import { matchLookOf } from "../../sim/people/yuzsuz.ts";
import { minuteOf } from "../../core/time.ts";
import { film } from "../crime/nizam.ts";
import { chamber, lampOf, nightWindow } from "../street/quarter.ts";
import { PH as H, PW as W, stamp } from "../scene.ts";
import { arkasi, bulut, deniz, gok } from "../play/yol.ts";

type At = NonNullable<Career["at"]>;
type Ctx = CanvasRenderingContext2D;
type Kisi = { p: Look; n: Look; m: Look; t: Look; k: Look };
type Cizim = (z: Kisi, g: Pix, c: Ctx, i: number, hop: (k: number) => number, put: () => void) => void;
const sig = (l: Look): string => Object.values(l).join();
const LADY = 1 << 20;
/** Those who come once with a form, a notebook or a cap. */
const YAZAN: Look = { skin: 1, hair: 1, style: 3, top: 9, bottom: 5, build: 0, extra: LADY | 4 },
  BAKAN: Look = { skin: 2, hair: 5, style: 1, top: 4, bottom: 0, build: 1, extra: 1 },
  CIRAK: Look = { skin: 1, hair: 0, style: 0, top: 3, bottom: 4, build: 0, extra: 0 },
  HICRAN: Look = { skin: 1, hair: 5, style: 8, top: 11, bottom: 5, build: 1, extra: LADY },
  SEVIM: Look = { skin: 2, hair: 2, style: 6, top: 12, bottom: 5, build: 1, extra: 576 },
  HAKIM: Look = { skin: 1, hair: 5, style: 3, top: 5, bottom: 3, build: 0, extra: LADY | 4 };

const lines = (g: Pix, x: number, y: number, n: number, w: number, ink = "#8a84a8"): void => {
  for (let k = 0; k < n; k++) g.r(x, y + k * 4, w - ((k * 7) % 9), 1, hex(ink));
};
/** A door in a wall, open or shut, with the stairs' light behind it. */
const kapi = (g: Pix, x: number, open: boolean): void => {
  g.r(x, 4, 34, 46, hex("#130b1b")).r(x + 2, 6, 30, 44, hex(open ? "#ffe0a0" : "#7a4a34"));
  if (open) g.r(x + 24, 6, 10, 46, hex("#6a3e2c")).r(x + 26, 28, 2, 2, hex("#ffd23f"));
  else g.r(x + 5, 10, 24, 16, hex("#6a3e2c")).r(x + 5, 30, 24, 16, hex("#6a3e2c")).r(x + 27, 28, 2, 2, hex("#ffd23f")).r(x + 15, 17, 3, 3, hex("#130b1b"));
};
const masa = (g: Pix, x: number, y: number, w: number): void => void g.r(x, y, w, 4, hex("#b07a4a")).r(x, y, w, 1, hex("#e0a870")).r(x + 4, y + 4, 3, 16, hex("#8a5a3a")).r(x + w - 7, y + 4, 3, 16, hex("#8a5a3a"));
/** A thin glass, with what steams above it. */
const bardak = (g: Pix, x: number, y: number, i: number): void => void g.r(x, y - 6, 4, 6, hex("#c0482f")).r(x, y - 6, 4, 1, hex("#ffffff")).r(x - 1, y, 6, 1, hex("#ffffff")).p(x + 1 + (i % 2), y - 9, hex("#fff6e0")).p(x + 2 - (i % 2), y - 11, hex("#fff6e0"));
const buzdolabi = (g: Pix, x: number, open: boolean): void => {
  g.r(x, 8, 30, 46, hex("#130b1b")).r(x + 1, 9, 28, 44, hex("#e8ecf4"));
  if (!open) return void g.r(x + 1, 24, 28, 1, hex("#a8aec0")).r(x + 24, 14, 2, 7, hex("#8a90a8")).r(x + 24, 28, 2, 9, hex("#8a90a8"));
  g.r(x + 3, 11, 24, 40, hex("#fff6d0")).r(x + 3, 21, 24, 1, hex("#c0c6d8")).r(x + 3, 32, 24, 1, hex("#c0c6d8")).r(x + 3, 42, 24, 1, hex("#c0c6d8"));
  for (let k = 0; k < 4; k++) g.e(x + 6 + k * 5, 30, 1.9, 2.2, hex("#f4e4d0"));
  g.r(x + 6, 15, 5, 6, hex("#ff8a5a")).r(x + 14, 14, 4, 7, hex("#5aa84a")).r(x + 8, 37, 12, 5, hex("#ffd23f")).r(x + 30, 9, 6, 46, hex("#c8cede"));
};
/** The tree everybody in Selvili sits under. */
const cinar = (g: Pix, i: number, late = false): void => {
  gok(g, late ? "#7a4a8a" : "#7ac4f0", late ? "#ffb070" : "#f0f4dc", 34);
  if (late) g.e(30, 30, 9, 9, hex("#ffe08a"));
  g.r(0, 34, W, 36, hex(late ? "#8a6a4a" : "#b8a878")).r(0, 34, W, 1, hex(late ? "#c89a6a" : "#d8c898"));
  g.r(120, 14, 9, 36, hex("#6a4a34")).r(120, 14, 2, 36, hex("#8a6448"));
  for (const [x, y, r] of [[104, 8, 16], [124, 4, 20], [146, 9, 16], [90, 13, 10], [160, 15, 9]] as const) g.e(x, y, r, r * 0.7, hex(late ? "#3a6a3a" : "#3f8a4a"));
  for (let k = 0; k < 40; k++) g.p(82 + ((k * 23) % 86), 1 + ((k * 11) % 19), hex(k % 2 ? "#62aa5a" : "#2f6e3c"));
  for (let k = 0; k < 3; k++) g.r(40 + ((k * 53 + i * 3) % 120), 56 + k * 4, 2, 1, hex("#e0b050"));
};
/** Eight small chairs, a rug with a road on it. */
const oyunOdasi = (g: Pix): void => {
  chamber(g, "#a8d0c8", "#c8a878", 42);
  g.r(10, 6, 34, 22, hex("#fff2d0")).r(12, 8, 30, 18, hex("#9adcff")).e(20, 13, 3, 3, hex("#ffe08a"));
  for (const [x, col] of [[58, "#ff6a5a"], [72, "#ffd23f"], [86, "#4fae6a"]] as const) g.r(x, 10, 11, 14, hex("#ffffff")).r(x + 2, 13, 7, 8, hex(col));
  for (const [x, col] of [[126, "#ff6a5a"], [146, "#5ab0ea"]] as const) g.r(x, 34, 12, 3, hex(col)).r(x, 24, 2, 12, hex(col)).r(x + 1, 37, 2, 7, hex("#8a5a3a")).r(x + 9, 37, 2, 7, hex("#8a5a3a"));
  g.e(84, 60, 46, 8, hex("#7ab0d8")).e(84, 60, 40, 6, hex("#9ac8ea"));
};
const cimen = (g: Pix): void => {
  gok(g, "#8accf4", "#f4f6e0", 30);
  bulut(g, 40, 9, 4);
  bulut(g, 128, 6, 3);
  g.r(0, 30, W, 40, hex("#7aa85a")).r(0, 30, W, 1, hex("#a8cc7a"));
  for (let k = 0; k < 50; k++) g.p((k * 31) % W, 33 + ((k * 13) % 34), hex(k % 2 ? "#96bc6a" : "#5f8f48"));
};
/** A telephone as large as somebody holds it in the middle of the night. */
const telefon = (g: Pix, x: number, ink = "#e8ecff"): void => void g.r(x, 2, 40, 66, hex("#130b1b")).r(x + 2, 4, 36, 62, hex("#2a2040")).r(x + 4, 10, 32, 50, hex(ink)).r(x + 14, 6, 12, 1, hex("#6a5a9a")).e(x + 20, 63, 2, 2, hex("#6a5a9a"));

const RESIM: Record<string, Cizim> = {
  "kefil:form": ({ p, n }, g, c, i, hop, put) => {
    chamber(g, "#8a7ab0", "#6a4a4a", 50);
    kapi(g, 124, true);
    // the form, with its second line
    g.r(8, 5, 46, 58, hex("#130b1b")).r(9, 6, 44, 56, hex("#fffaf0")).r(13, 10, 24, 3, hex("#3a4a8a"));
    lines(g, 13, 17, 5, 36);
    g.r(13, 44, 36, 1, hex("#3a4a8a")).l(15, 42, 21, 38, hex("#2a2a6a")).l(21, 38, 26, 43, hex("#2a2a6a")).l(26, 43, 34, 39, hex("#2a2a6a")).r(13, 56, 36, 1, hex("#3a4a8a"));
    if (i % 2) g.r(15, 50, 1, 5, hex("#ff5c4a"));
    put();
    stamp(c, n, 138, 60 - hop(1), { dir: 2, pose: "carry", step: 0, flip: true });
    stamp(c, p, 96, 66 - hop(0), { dir: 2, pose: "idle", step: 0 });
  },
  "kefil:cay": ({ p, n }, g, c, i, hop, put) => {
    chamber(g, "#c8a070", "#7a5a44", 44);
    g.r(16, 6, 44, 24, hex("#fff2d0")).r(18, 8, 40, 20, hex("#9adcff")).r(37, 8, 2, 20, hex("#fff2d0"));
    put();
    stamp(c, n, 60, 58 - hop(1), { dir: 2, pose: "sit", step: 0 });
    stamp(c, p, 126, 58 - hop(0), { dir: 2, pose: "sit", step: 0, flip: true });
    const t = new Pix(76, 34);
    masa(t, 4, 12, 66);
    bardak(t, 18, 12, i);
    bardak(t, 52, 12, i + 1);
    t.r(30, 8, 14, 4, hex("#fffaf0")).r(32, 9, 9, 1, hex("#8a84a8")).e(24, 11, 2, 0.8, hex("#c9d2e4"));
    c.drawImage(t.canvas(), 55, 34);
  },
  gec: ({ p, n }, g, c, i, hop, put) => {
    chamber(g, "#5a4a7a", "#3a2a40", 50);
    kapi(g, 118, false);
    g.r(118, 49, 34, 2, hex("#ffe0a0")); // whoever is at home has a light under the door
    if (i % 3 !== 1) g.r(134, 17, 2, 2, hex("#ffffff"));
    telefon(g, 10);
    g.r(16, 14, 24, 14, hex("#ff8a7a"));
    lines(g, 18, 17, 3, 20, "#7a2030");
    g.r(16, 32, 28, 10, hex("#c8d4f4")).r(16, 46, 18, 6, hex("#c8d4f4"));
    put();
    stamp(c, p, 92, 66 - hop(0), { dir: 2, pose: "talk", step: 0 });
    // and whoever it is about, on the other side of the wood
    c.globalAlpha = 0.35;
    stamp(c, n, 163, 62 - hop(1), { dir: 2, pose: "sit", step: 0, flip: true });
    c.globalAlpha = 1;
  },
  "senet:cirak": ({ p }, g, c, i, hop, put) => {
    chamber(g, "#a87a6a", "#5a3a3a", 50);
    kapi(g, 96, true);
    for (let k = 0; k < 5; k++) g.r(140 + k * 8, 46 - k * 8, 40, 8, hex("#7a5a5a")).r(140 + k * 8, 46 - k * 8, 40, 1, hex("#a88a80"));
    put();
    stamp(c, CIRAK, 112, 61 - hop(1), { dir: 2, pose: "carry", step: 0, flip: true });
    stamp(c, p, 64, 66 - hop(0), { dir: 2, pose: "idle", step: 0 });
    const t = new Pix(30, 20);
    t.r(0, 0, 17, 12, hex("#fffaf0")).r(2, 2, 9, 1, hex("#8a84a8")).r(2, 5, 12, 1, hex("#8a84a8")).e(13, 9, 2, 2, hex("#c0344a")).r(20, 10 + (i % 2), 9, 4, hex("#4a3a3a")).r(20, 8 + (i % 2), 4, 3, hex("#4a3a3a"));
    c.drawImage(t.line().canvas(), 80, 36);
  },
  "senet:defter": ({ p }, g, c, i, hop, put) => {
    chamber(g, "#d8b088", "#8a5a44", 52);
    // an open notebook, a column, a name
    g.r(44, 6, 100, 48, hex("#130b1b")).r(46, 8, 47, 44, hex("#fff6e0")).r(95, 8, 47, 44, hex("#fff6e0")).r(93, 8, 2, 44, hex("#c8b090"));
    lines(g, 50, 13, 9, 38, "#a898b8");
    lines(g, 99, 13, 6, 26, "#a898b8");
    g.r(99, 38, 30, 4, hex("#ffd98a")).r(100, 39, 18, 2, hex("#3a2a5a")).r(132, 39, 7, 2, hex("#c0344a"));
    g.l(150, 20 + (i % 2), 134, 37 + (i % 2), hex("#3a4a8a")).l(151, 20 + (i % 2), 135, 37 + (i % 2), hex("#5a6ab0"));
    put();
    stamp(c, HICRAN, 160, 67 - hop(1), { dir: 2, pose: "work", step: 0, flip: true });
    stamp(c, p, 22, 67 - hop(0), { dir: 2, pose: "phone", step: 0 });
  },
  "cay:davet": ({ p, t }, g, c, i, hop, put) => {
    arkasi(g, 10, i, false);
    put();
    stamp(c, p, 94, 66 - hop(0), { dir: 2, pose: "idle", step: 0, flip: true });
    stamp(c, t, 82, 67 - hop(1), { dir: 2, pose: "talk", step: 0 });
  },
  "cay:cay": ({ p, n, t }, g, c, i, hop, put) => {
    cinar(g, i);
    put();
    stamp(c, t, 154, 50 - hop(2), { dir: 1, pose: "idle", step: 0 });
    stamp(c, n, 88, 60 - hop(1), { dir: 2, pose: "sit", step: 0, flip: true });
    stamp(c, p, 32, 60 - hop(0), { dir: 2, pose: "sit", step: 0 });
    const m = new Pix(62, 34);
    masa(m, 2, 12, 56);
    for (const [k, x] of [10, 29, 46].entries()) bardak(m, x, 12, i + k);
    m.r(20, 8, 6, 4, hex("#fffaf0"));
    c.drawImage(m.canvas(), 30, 37);
  },
  "cay:tuz": ({ p, n, t }, g, c, i, hop, put) => {
    cinar(g, i);
    put();
    stamp(c, t, 164, 58 - hop(2), { dir: 0, pose: "idle", step: 0 });
    stamp(c, n, 92, 62 - hop(1), { dir: 2, pose: "tea", step: 0, flip: true });
    stamp(c, p, 28, 62 - hop(0), { dir: 2, pose: "tea", step: 0 });
    const m = new Pix(62, 34);
    masa(m, 2, 12, 56);
    // two small cups, and a packet that says what it is
    for (const x of [12, 40]) m.r(x, 7, 7, 5, hex("#ffffff")).r(x + 1, 7, 5, 1, hex("#5a3424")).r(x - 1, 12, 9, 1, hex("#c9d2e4"));
    m.r(26, 3, 8, 9, hex("#5ab0ea")).r(27, 5, 6, 3, hex("#ffffff")).p(24, 11, hex("#ffffff")).p(36, 11, hex("#ffffff"));
    c.drawImage(m.line().canvas(), 30, 39);
  },
  "cay:zil": ({ p, n, t }, g, c, i, hop, put) => {
    cinar(g, i, true);
    put();
    stamp(c, t, 158, 60 - hop(i % 2), { dir: 2, pose: "talk", step: 0, flip: true });
    stamp(c, n, 76, 64 - hop(1), { dir: 2, pose: "talk", step: 0, flip: true });
    stamp(c, p, 58, 65 - hop(0), { dir: 2, pose: "talk", step: 0 });
  },
  dustu: ({ p }, g, c, i, hop, put) => {
    chamber(g, "#2a2050", "#1a1434", 48);
    // a corridor, small, as one hears it
    g.r(92, 6, 74, 38, hex("#130b1b")).r(94, 8, 70, 34, hex("#c8dce0")).r(94, 34, 70, 8, hex("#a8c0c8"));
    for (const x of [98, 116, 134, 152]) g.r(x, 12, 9, 22, hex("#8ab0bc")).r(x + 6, 23, 1, 2, hex("#ffffff"));
    g.r(94, 8, 70, 2, hex("#ffffff")).r(120, 28, 26, 4, hex("#ffffff")).r(122, 32, 2, 6, hex("#8a90a8")).r(142, 32, 2, 6, hex("#8a90a8")).r(140, 25, 6, 4, hex("#ff8a7a"));
    if (i % 2) g.r(128, 9, 10, 1, hex("#ff5c4a"));
    g.r(14, 42, 66, 5, hex("#5a3a4a")).r(14, 46, 66, 10, hex("#4a4480"));
    put();
    stamp(c, p, 48, 58 - hop(0), { dir: 2, pose: "phone", step: 0 });
  },
  "bakim:ilac": ({ p, m }, g, c, i, hop, put) => {
    chamber(g, "#c8b0d8", "#8a6a5a", 46);
    // seven eyes, three colours, one that is empty
    g.r(38, 8, 100, 22, hex("#130b1b")).r(40, 10, 96, 18, hex("#e8ecf4"));
    for (let k = 0; k < 7; k++) {
      const x = 42 + k * 13;
      g.r(x, 12, 12, 14, hex(k === 1 ? "#fffaf0" : "#b8d4ea"));
      if (k !== 1) g.e(x + 3, 18, 1.8, 1.8, hex("#ff6a5a")).e(x + 8, 17, 1.8, 1.8, hex("#5ab0ea")).e(x + 6, 23, 1.8, 1.8, hex("#ffd23f"));
      else if (i % 2) g.r(x + 5, 15, 2, 5, hex("#c0344a")).r(x + 5, 22, 2, 2, hex("#c0344a"));
    }
    put();
    stamp(c, m, 112, 65 - hop(1), { dir: 2, pose: "sit", step: 0, flip: true });
    stamp(c, p, 66, 66 - hop(0), { dir: 2, pose: "talk", step: 0 });
  },
  "bakim:gece": ({ p, m }, g, c, i, hop, put) => {
    chamber(g, "#2f2858", "#241a3a", 44);
    nightWindow(g, 12, 6, true);
    buzdolabi(g, 142, false);
    lampOf(g, 90, 12);
    g.r(60, 5, 9, 9, hex("#fff2d0")).l(64, 9, 64, 6, hex("#130b1b")).l(64, 9, 67, 9, hex("#130b1b"));
    put();
    stamp(c, m, 122, 60 - hop(1), { dir: 2, pose: "carry", step: 0, flip: true });
    stamp(c, p, 36, 63 - hop(0), { dir: 2, pose: "idle", step: 0 });
    const t = new Pix(76, 32);
    masa(t, 2, 10, 70);
    // four plates; two of them are for nobody
    for (let k = 0; k < 4; k++) t.e(12 + k * 16, 9, 6, 2.2, hex("#ffffff")).e(12 + k * 16, 9, 3.6, 1.2, hex(k < 2 || i % 2 ? "#e8b060" : "#c89a50"));
    c.drawImage(t.canvas(), 46, 38);
  },
  "bakim:banyo": ({ p }, g, c, i, hop, put) => {
    chamber(g, "#8fc0c8", "#6a8a90", 50);
    for (let y = 2; y < 46; y += 8) for (let x = (y % 16 ? 4 : 0); x < 70; x += 12) g.r(x, y, 10, 6, hex("#a8d4da"));
    g.r(86, 4, 38, 48, hex("#130b1b")).r(88, 6, 34, 46, hex("#e8f8fa")).r(88, 6, 20, 46, hex("#a8785a")).r(103, 28, 2, 2, hex("#ffd23f"));
    for (let k = 0; k < 6; k++) g.e(112 + Math.sin(k + i) * 4, 44 - k * 6, 5, 3, hex("#ffffff"));
    g.r(140, 16, 26, 2, hex("#8a90a8")).r(144, 18, 16, 18, hex("#ff8fc0")).r(144, 32, 16, 2, hex("#ffffff"));
    put();
    stamp(c, p, 62, 64 - hop(0), { dir: 2, pose: "sit", step: 0 });
  },
  "bakim:kumanda": ({ p, m }, g, c, i, hop, put) => {
    chamber(g, "#e0c8a0", "#8a6a5a", 46);
    buzdolabi(g, 78, true);
    // among the eggs
    g.r(100, 26, 5, 9, hex("#130b1b")).p(101, 28, hex("#ff5c4a")).p(103, 28, hex("#ffffff")).p(101, 31, hex("#ffffff")).p(103, 31, hex("#ffffff"));
    if (i % 2) g.p(102, 24, hex("#ffffff")).p(107, 27, hex("#ffffff"));
    put();
    stamp(c, m, 140, 65 - hop(1), { dir: 2, pose: "idle", step: 0, flip: true });
    stamp(c, p, 58, 66 - hop(0), { dir: 2, pose: "talk", step: 0 });
  },
  "bakim:kapi": ({ p }, g, c, i, hop, put) => {
    chamber(g, "#b8a0c0", "#7a5a50", 50);
    kapi(g, 78, true);
    g.r(118, 53, 11, 3, hex("#8a5a3a")).r(118, 58, 11, 3, hex("#6a4a3a"));
    // where the slippers are not
    g.r(136, 53, 11, 3, hex("#6a4e46")).r(136, 58, 11, 3, hex("#6a4e46")).r(20, 10, 24, 18, hex("#fff2d0")).r(22, 12, 20, 14, hex("#5a6ab0"));
    if (i % 2) g.r(141, 47, 1, 3, hex("#ff5c4a")).r(141, 51, 1, 1, hex("#ff5c4a"));
    put();
    stamp(c, p, 60, 66 - hop(0), { dir: 2, pose: "hurt", step: 0 });
  },
  "bakim:foto": ({ p, m }, g, c, i, hop, put) => {
    chamber(g, "#d8b088", "#8a5a44", 44);
    lampOf(g, 26, 16);
    put();
    stamp(c, m, 50, 60 - hop(1), { dir: 2, pose: "sit", step: 0 });
    stamp(c, p, 134, 60 - hop(0), { dir: 2, pose: "sit", step: 0, flip: true });
    const t = new Pix(90, 44);
    masa(t, 6, 22, 76);
    t.r(52, 10, 26, 12, hex("#130b1b")).r(53, 11, 24, 10, hex("#c86a4a")).r(53, 11, 24, 2, hex("#e89a7a"));
    // one held up, others lying about
    t.r(14, 2 + (i % 2), 18, 15, hex("#ffffff")).r(16, 4 + (i % 2), 14, 10, hex("#c8a878")).r(21, 6 + (i % 2), 4, 4, hex("#f0c098")).r(20, 10 + (i % 2), 6, 4, hex("#5ab0ea")).r(36, 19, 9, 3, hex("#ffffff")).r(44, 18, 7, 3, hex("#fff2d0"));
    c.drawImage(t.canvas(), 46, 26);
  },
  "bakim:altkat": ({ p, m }, g, c, i, hop, put) => {
    chamber(g, "#a88ab0", "#6a4a4a", 50);
    kapi(g, 112, true);
    g.r(14, 6, 28, 44, hex("#130b1b")).r(16, 8, 24, 42, hex("#4a3a5a"));
    put();
    stamp(c, m, 28, 58 - hop(1), { dir: 2, pose: "idle", step: 0 });
    stamp(c, matchLookOf("h2"), 130, 61 - hop(2), { dir: 2, pose: "talk", step: 0, flip: true });
    stamp(c, p, 88, 66 - hop(0), { dir: 2, pose: "talk", step: 0 });
    c.fillStyle = "#ffe0a0";
    for (let k = 0; k < 3; k++) if ((i + k) % 3) c.fillRect(150 + k * 7, 60 - (k % 2) * 3, 4, 2);
  },
  "bakim:aksam": ({ p }, g, c, i, hop, put) => {
    gok(g, "#3a2a6a", "#ff9a6a", 26);
    g.e(120, 24, 7, 7, hex("#ffe08a"));
    deniz(g, 26, 46, "#4a4a9a", i, "#ffc88a");
    g.r(0, 46, W, 24, hex("#7a6a80")).r(0, 46, W, 2, hex("#a898b0"));
    for (let x = 4; x < W; x += 22) g.r(x, 38, 2, 9, hex("#5a5070")).r(x, 38, 22, 1, hex("#8a80a0"));
    put();
    stamp(c, p, 74, 66 - hop(0), { dir: 2, pose: "walk", step: i % 4 });
  },
  "bakim:gunluk": ({ m }, g, c, i, hop, put) => {
    chamber(g, "#8a9ac0", "#4a4460", 50);
    telefon(g, 14);
    for (const [k, w] of [24, 20, 26, 18].entries()) g.r(20, 13 + k * 11, w, 8, hex(k === 3 ? "#ffd98a" : "#c8e8d0")).r(22, 16 + k * 11, w - 6, 1, hex("#3a4a3a"));
    g.r(84, 6, 78, 42, hex("#fff2d0")).r(86, 8, 74, 38, hex("#d8c4e0")).r(86, 36, 74, 10, hex("#a88a78"));
    put();
    stamp(c, m, 110, 47 - hop(1), { dir: 2, pose: "sit", step: 0 });
    stamp(c, SEVIM, 138, 47 - hop(2), { dir: 2, pose: "carry", step: 0, flip: true });
  },
  "bakim:zam": ({ m }, g, c, i, hop, put) => {
    chamber(g, "#d8c4e0", "#a88a78", 48);
    nightWindow(g, 16, 8, false);
    g.r(118, 30, 44, 18, hex("#5a8a6a")).r(114, 34, 8, 16, hex("#4a7a5a")).r(158, 34, 8, 16, hex("#4a7a5a"));
    put();
    stamp(c, m, 140, 58 - hop(1), { dir: 2, pose: "sit", step: 0, flip: true });
    stamp(c, SEVIM, 84, 66 - hop(i % 2), { dir: 2, pose: "phone", step: 0 });
  },
  "bakim:resim": ({ p }, g, c, i, hop, put) => {
    chamber(g, "#e8d8b8", "#8a6a5a", 52);
    // a house, a door, and somebody who is taller than both
    g.r(86, 4, 62, 44, hex("#130b1b")).r(88, 6, 58, 40, hex("#ffffff")).r(90, 8, 54, 22, hex("#b8e0f4")).r(90, 30, 54, 14, hex("#a8d48a")).r(98, 22, 18, 14, hex("#ff9a7a")).l(96, 22, 107, 14, hex("#c0344a")).l(107, 14, 118, 22, hex("#c0344a")).r(104, 28, 5, 8, hex("#7a4a34"));
    g.r(124, 12, 6, 6, hex("#f0c098")).r(123, 10, 8, 3, hex("#4a2f24")).r(122, 18, 10, 13, hex("#ff9a2e")).r(123, 31, 3, 8, hex("#33488a")).r(128, 31, 3, 8, hex("#33488a")).e(138, 13, 3, 3, hex("#ffe08a"));
    if (i % 2) g.p(140, 9, hex("#ffe08a")).p(143, 13, hex("#ffe08a"));
    put();
    stamp(c, p, 58, 67 - hop(0), { dir: 2, pose: "idle", step: 0 });
  },
  "bakim:pazar": ({ m }, g, c, _i, hop, put) => {
    cimen(g);
    g.r(16, 8, 60, 28, hex("#f0e0c8")).r(16, 5, 60, 4, hex("#b8543a"));
    for (let k = 0; k < 5; k++) g.r(20 + k * 11, 13, 6, 8, hex("#8fc4e0")).r(20 + k * 11, 25, 6, 8, hex("#8fc4e0"));
    g.r(96, 48, 52, 3, hex("#a86a3a")).r(96, 38, 52, 3, hex("#a86a3a")).r(100, 51, 2, 9, hex("#6a4a34")).r(142, 51, 2, 9, hex("#6a4a34"));
    put();
    stamp(c, matchLookOf("h1"), 134, 60 - hop(2), { dir: 2, pose: "sit", step: 0, flip: true });
    stamp(c, m, 112, 60 - hop(1), { dir: 2, pose: "phone", step: 0 });
  },
  "bakim:insan": ({ p }, g, c, i, hop, put) => {
    chamber(g, "#4a4070", "#2a2040", 50);
    telefon(g, 104);
    g.r(110, 14, 28, 14, hex("#c8e8d0")).r(113, 18, 20, 1, hex("#3a4a3a")).r(113, 22, 13, 1, hex("#3a4a3a")).r(110, 34, 18, 8, hex("#c8e8d0"));
    for (let k = 0; k < 3; k++) if (i % 4 > k) g.r(113 + k * 4, 37, 2, 2, hex("#3a4a3a"));
    put();
    stamp(c, p, 58, 66 - hop(0), { dir: 2, pose: "phone", step: 0 });
  },
  "yuva:ziyaret": ({ p }, g, c, i, hop, put) => {
    chamber(g, "#d8b8c8", "#8a6a5a", 48);
    buzdolabi(g, 118, true);
    nightWindow(g, 14, 8, false);
    put();
    stamp(c, BAKAN, 106, 65 - hop(1), { dir: 2, pose: "talk", step: 0 });
    stamp(c, YAZAN, 82, 66 - hop(2), { dir: 2, pose: "work", step: 0, flip: true });
    stamp(c, p, 36, 67 - hop(0), { dir: 2, pose: "idle", step: 0 });
    c.fillStyle = "#fffaf0";
    c.fillRect(70, 46 + (i % 2), 9, 7);
  },
  "yuva:kurs": ({ p }, g, c, i, hop, put) => {
    chamber(g, "#a8c0a8", "#a8886a", 42);
    g.r(58, 4, 60, 28, hex("#130b1b")).r(60, 6, 56, 24, hex("#ffffff")).r(66, 12, 26, 2, hex("#3a4a8a")).r(66, 18, 18, 2, hex("#3a4a8a"));
    g.l(98, 12, 103, 12, hex("#ff5c4a")).l(103, 12, 103, 16, hex("#ff5c4a")).l(103, 16, 100, 19, hex("#ff5c4a")).r(100, 22, 2, 2, hex("#ff5c4a"));
    put();
    stamp(c, YAZAN, 132, 48 - hop(3), { dir: 0, pose: "talk", step: 0 });
    const l = [matchLookOf("h1"), matchLookOf("h2"), matchLookOf("behice"), CIRAK, BAKAN, matchLookOf("defne")];
    l.forEach((q, k) => stamp(c, { ...q, extra: q.extra & (LADY | 4) }, 14 + k * 28 + (k > 2 ? 12 : 0), 62 + (k % 2) * 3 - hop(k), { dir: 1, pose: "sit", step: 0 }));
    stamp(c, p, 88, 66 - hop(0), { dir: 1, pose: "sit", step: 0 });
    void i;
  },
  "yuva:telefon": ({ p }, g, c, i, hop, put) => {
    chamber(g, "#8a7ab0", "#5a3a4a", 48);
    // the curtain that was hung for somebody
    g.r(100, 4, 52, 36, hex("#fff2d0")).r(104, 7, 44, 30, hex("#9adcff")).r(98, 2, 14, 42, hex("#ffd98a")).r(140, 2, 14, 42, hex("#ffd98a"));
    for (let k = 0; k < 6; k++) g.e(103 + (k % 2) * 5, 8 + k * 6, 1.6, 1.6, hex("#ff8a5a")).e(145 + (k % 2) * 5, 8 + k * 6, 1.6, 1.6, hex("#5ab0ea"));
    put();
    stamp(c, p, 60, 64 - hop(0), { dir: 2, pose: "phone", step: 0 });
    c.fillStyle = "#ffffff";
    if (i % 2) for (const [x, y] of [[74, 24], [78, 20], [74, 16]]) c.fillRect(x, y, 2, 2);
  },
  "yuva:tanis": ({ p, k }, g, c, i, hop, put) => {
    oyunOdasi(g);
    // a puzzle with a window missing
    g.r(74, 55, 22, 11, hex("#130b1b")).r(75, 56, 20, 9, hex("#ffd23f")).r(75, 56, 7, 9, hex("#ff8a5a")).r(89, 56, 6, 9, hex("#4fae6a")).r(83, 58, 4, 4, hex(i % 2 ? "#130b1b" : "#4a3a5a"));
    put();
    stamp(c, k, 106, 66 - hop(1), { dir: 2, pose: "sit", step: 0, flip: true });
    stamp(c, p, 58, 67 - hop(0), { dir: 2, pose: "sit", step: 0 });
  },
  "yuva:geldi": ({ p, k }, g, c, i, hop, put) => {
    chamber(g, "#ffd0a0", "#a8785a", 50);
    kapi(g, 100, true);
    g.r(20, 8, 30, 22, hex("#fff2d0")).r(22, 10, 26, 18, hex("#9adcff"));
    put();
    stamp(c, k, 116, 62 - hop(1), { dir: 2, pose: "carry", step: 0, flip: true });
    stamp(c, p, 72, 66 - hop(0), { dir: 2, pose: "idle", step: 0 });
    // the bag, and what is his
    const t = new Pix(16, 14);
    t.r(1, 3, 13, 10, hex("#5ab0ea")).r(3, 7, 9, 4, hex("#3f8ad0")).r(4, 0, 7, 3, hex("#3f8ad0"));
    c.drawImage(t.line().canvas(), 126, 50);
    c.fillStyle = i % 2 ? "#c8c0d8" : "#a8a0b8";
    c.fillRect(103, 48 - hop(1), 4, 3);
  },
  "yuva:karar": ({ p, k }, g, c, _i, hop, put) => {
    chamber(g, "#8a5a4a", "#5a3a34", 50);
    g.r(52, 2, 72, 6, hex("#ffd98a")).r(56, 4, 64, 2, hex("#8a5a3a"));
    g.r(44, 28, 88, 22, hex("#6a3e2c")).r(44, 28, 88, 3, hex("#a86a44")).r(50, 34, 76, 12, hex("#7a4a34"));
    put();
    stamp(c, HAKIM, 88, 38 - hop(2), { dir: 0, pose: "talk", step: 0 });
    c.drawImage(new Pix(88, 22).r(0, 0, 88, 22, hex("#6a3e2c")).r(0, 0, 88, 3, hex("#a86a44")).r(6, 6, 76, 12, hex("#7a4a34")).canvas(), 44, 28);
    stamp(c, p, 76, 68 - hop(0), { dir: 1, pose: "idle", step: 0 });
    stamp(c, k, 96, 68 - hop(1), { dir: 1, pose: "idle", step: 0 });
  },
  "yas:30": ({ p }, g, c, i, hop, put) => {
    chamber(g, "#7a9ac0", "#5a6a80", 54);
    g.r(92, 4, 54, 46, hex("#fff2d0")).r(94, 6, 50, 42, hex("#c8e8f0")).l(98, 40, 122, 10, hex("#ffffff"));
    for (let k = 0; k < 4; k++) g.e(100 + k * 13, 3, 2.4, 2.4, hex((k + i) % 4 ? "#ffe8a0" : "#fff6d8"));
    put();
    stamp(c, p, 120, 47 - hop(0), { dir: 0, pose: "talk", step: 0 });
    stamp(c, p, 74, 67 - hop(0), { dir: 1, pose: "talk", step: 0 });
  },
  "yas:40": ({ p }, g, c, i, hop, put) => {
    chamber(g, "#a8583a", "#6a3a30", 46);
    lampOf(g, 88, 14);
    put();
    stamp(c, p, 42, 64 - hop(0), { dir: 2, pose: "sit", step: 0 });
    // a menu as far away as an arm goes
    const t = new Pix(34, 42);
    t.r(0, 0, 30, 38, hex("#fffaf0")).r(4, 4, 20, 3, hex("#c0344a"));
    for (let k = 0; k < 6; k++) t.r(4, 11 + k * 4, 14 + ((k * 5) % 7), 1, hex(i % 2 ? "#8a84a8" : "#b8b0c8")).r(24, 11 + k * 4, 3, 1, hex("#8a84a8"));
    c.drawImage(t.line().canvas(), 92, 18);
    c.fillStyle = "#130b1b";
    c.fillRect(58, 43, 34, 1);
  },
  "yas:45": ({ p }, g, c, i, hop, put) => {
    chamber(g, "#c8b090", "#8a6a5a", 40);
    // a stain in the shape of a province
    g.e(132, 9, 11, 4, hex("#b89a78")).e(140, 12, 7, 3, hex("#b89a78")).r(20, 8, 26, 18, hex("#fff2d0")).r(22, 10, 22, 14, hex("#9adcff"));
    g.e(88, 60, 60, 8, hex("#8a3a5a")).e(88, 60, 54, 6, hex("#a84a6a"));
    put();
    c.save();
    c.translate(112, 61 - hop(0));
    c.rotate(-Math.PI / 2);
    stamp(c, p, 0, 10, { dir: 0, pose: "idle", step: 0 });
    c.restore();
    c.fillStyle = "#130b1b";
    c.fillRect(150, 62, 6, 1);
    if (i % 2) for (const [x, y] of [[92, 44], [96, 40], [88, 40]]) c.fillRect(x, y, 1, 2);
  },
  "yas:50": ({ p, n }, g, c, i, hop, put) => {
    cinar(g, i);
    g.r(28, 52, 54, 3, hex("#a86a3a")).r(28, 43, 54, 3, hex("#a86a3a")).r(32, 55, 2, 9, hex("#6a4a34")).r(76, 55, 2, 9, hex("#6a4a34"));
    put();
    stamp(c, n, 46, 63 - hop(1), { dir: 2, pose: "sit", step: 0 });
    stamp(c, p, 66, 63 - hop(0), { dir: 2, pose: "sit", step: 0 });
  },
  "yas:60": ({ p }, g, c, i, hop, put) => {
    gok(g, "#6ab8ec", "#e8f4f4", 28);
    deniz(g, 28, 40, "#3a8ad0", i);
    for (const [k, x] of [40, 78, 132].entries()) g.l(x, 10 + ((i + k) % 2), x + 4, 13, hex("#ffffff")).l(x + 4, 13, x + 8, 10 + ((i + k) % 2), hex("#ffffff"));
    g.r(0, 40, W, 30, hex("#c8b088")).r(0, 40, W, 2, hex("#fff2d0")).r(0, 0, W, 4, hex("#fff2d0"));
    for (let x = 0; x < W; x += 44) g.r(x, 0, 3, 42, hex("#fff2d0"));
    g.r(30, 46, 116, 4, hex("#8a5a3a")).r(30, 36, 116, 3, hex("#a86a44"));
    put();
    stamp(c, CIRAK, 122, 67 - hop(2), { dir: 2, pose: "idle", step: 0, flip: true });
    stamp(c, p, 76, 62 - hop(0), { dir: 2, pose: "sit", step: 0 });
  },
  lise: ({ p }, g, c, _i, _hop, put) => {
    g.r(0, 0, W, H, hex("#6a4a3a")).r(10, 3, 156, 64, hex("#fff6e0")).r(14, 7, 148, 52, hex("#c8b48a")).r(14, 40, 148, 19, hex("#a89060"));
    for (let k = 0; k < 12; k++) g.r(20 + k * 12, 10, 9, 12, hex("#a08860"));
    put();
    // three rows of them, the colour gone; in front, on the left, one who has kept hers
    const t = document.createElement("canvas");
    t.width = W;
    t.height = H;
    const q = t.getContext("2d")!,
      l = ["h1", "h2", "behice", "defne", "selim"].map(matchLookOf);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) if (!(r === 2 && k === 1)) stamp(q, { ...l[(k * 3 + r) % 5], hair: (k + r) % 5, top: 13, extra: 0 }, 26 + k * 15 + (r % 2) * 6, 40 + r * 9, { dir: 0, pose: "idle", step: 0 });
    q.globalCompositeOperation = "source-atop";
    q.fillStyle = "rgba(168,140,96,0.62)";
    q.fillRect(0, 0, W, H);
    q.globalCompositeOperation = "source-over";
    c.drawImage(t, 0, 0);
    stamp(c, p, 41, 58, { dir: 0, pose: "idle", step: 0 });
    c.fillStyle = "#fff6e0";
    c.fillRect(10, 59, 156, 8);
    c.fillStyle = "#6a5a4a";
    c.fillRect(20, 62, 46, 1);
    c.fillRect(20, 64, 28, 1);
  },
};
/** Which picture goes with a question, and who is in it. */
export function vefaPic(w: World, at: At): string {
  const [k, a, b, d] = at.id.split(":").slice(1),
    p = w.player,
    v = p.vefa,
    face = (id: string): Look => {
      const n = w.npcs.find((q) => q.id === id);
      return n ? faceLook(n.id, n.look) : matchLookOf("h1");
    },
    key = k === "kefil" ? `kefil:${["form", "cay"][Number(b)]}` : k === "senet" ? `senet:${["cirak", "defter"][Number(b)]}` : k === "gec" || k === "dustu" || k === "lise" ? k : `${k}:${a}`,
    draw = RESIM[key];
  if (!draw) return "";
  const kin = p.family && v?.bakim ? kinOf(p.family, v.bakim.id).look : matchLookOf("behice"),
    here = k === "yuva" && a === "karar" ? kidsOf(w).find((q) => q.f.yuva === v?.yuva?.n) : undefined,
    z: Kisi = {
      p: p.look,
      n: k === "kefil" ? face(a) : k === "gec" ? face(v?.kefil?.id ?? "") : k === "cay" ? face(b) : k === "yas" ? face("nuri") : p.look,
      t: k === "cay" ? face(d) : p.look,
      m: kin,
      k: here ? kidLook(here, minuteOf(w)) : cocukYuz(w),
    };
  return film(`vefa|${key}|${[z.p, z.n, z.t, z.m, z.k].map(sig).join("|")}`, (g, c, i, hop, put) => draw(z, g, c, i, hop, put));
}
