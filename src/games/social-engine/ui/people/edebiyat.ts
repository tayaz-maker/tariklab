// The twelve and what they ask, as it is looked at meanwhile (sim/people/edebiyat.ts): a white thing with three arms on a hill, an umbrella heavier than an umbrella is,
// three kinds of shoes before one door, a lamp under a roof, fourteen stones, a board with fewer and fewer men on it, a pillow, an envelope, a light across the
// water that comes and goes. Drawn by the same hands as everything else. It comes after the first screen (core/late.ts).
import type { Career, Look, World } from "../../core/types.ts";
import { faceLook } from "../../render/folk.ts";
import { Pix, hex } from "../../render/pix.ts";
import { yayin } from "../../sim/people/edebiyat.ts";
import { matchLookOf } from "../../sim/people/yuzsuz.ts";
import { film } from "../crime/nizam.ts";
import { chamber, lampOf, nightWindow } from "../street/quarter.ts";
import { PW as W, stamp } from "../scene.ts";
import { arkasi, bulut, deniz, gok } from "../play/yol.ts";

type At = NonNullable<Career["at"]>;
type Ctx = CanvasRenderingContext2D;
/** p: the player; the others by the name on their bell. */
type Yuz = (id: string) => Look;
export type Cizim = (p: Look, y: Yuz, g: Pix, c: Ctx, i: number, hop: (k: number) => number, put: () => void) => void;
const LADY = 1 << 20;
const PAPATYA: Look = { skin: 0, hair: 4, style: 8, top: 12, bottom: 5, build: 0, extra: LADY | 512 },
  IHSAN: Look = { skin: 1, hair: 5, style: 7, top: 6, bottom: 1, build: 0, extra: 5 },
  DAVACI: Look = { skin: 2, hair: 0, style: 1, top: 3, bottom: 1, build: 1, extra: 8 },
  DAVALI: Look = { skin: 1, hair: 5, style: 2, top: 8, bottom: 0, build: 0, extra: 2 };

export const satir = (g: Pix, x: number, y: number, n: number, w: number, ink = "#8a84a8"): void => {
  for (let k = 0; k < n; k++) g.r(x, y + k * 4, w - ((k * 7) % 9), 1, hex(ink));
};
export const masa = (g: Pix, x: number, y: number, w: number): void => void g.r(x, y, w, 4, hex("#b07a4a")).r(x, y, w, 1, hex("#e0a870")).r(x + 4, y + 4, 3, 16, hex("#8a5a3a")).r(x + w - 7, y + 4, 3, 16, hex("#8a5a3a"));
export const bardak = (g: Pix, x: number, y: number, i: number): void => void g.r(x, y - 6, 4, 6, hex("#c0482f")).r(x, y - 6, 4, 1, hex("#ffffff")).r(x - 1, y, 6, 1, hex("#ffffff")).p(x + 1 + (i % 2), y - 9, hex("#fff6e0"));
export const kapi = (g: Pix, x: number, open: boolean, light = "#ffe0a0"): void => {
  g.r(x, 4, 34, 46, hex("#130b1b")).r(x + 2, 6, 30, 44, hex(open ? light : "#7a4a34"));
  if (open) g.r(x + 24, 6, 10, 46, hex("#6a3e2c")).r(x + 26, 28, 2, 2, hex("#ffd23f"));
  else g.r(x + 5, 10, 24, 16, hex("#6a3e2c")).r(x + 5, 30, 24, 16, hex("#6a3e2c")).r(x + 27, 28, 2, 2, hex("#ffd23f")).r(x + 15, 17, 3, 3, hex("#130b1b"));
};
/** An envelope of cream paper; `muhur`: with a drop of red on it. */
const zarf = (g: Pix, x: number, y: number, w = 18, h = 12, muhur = false): void => {
  g.r(x, y, w, h, hex("#130b1b")).r(x + 1, y + 1, w - 2, h - 2, hex("#fff2d0")).l(x + 1, y + 1, x + w / 2, y + h / 2 + 1, hex("#c8a878")).l(x + w - 2, y + 1, x + w / 2, y + h / 2 + 1, hex("#c8a878"));
  if (muhur) g.e(x + w / 2, y + h / 2 + 1, 2, 2, hex("#c0344a"));
};
/** The giant: a white mast, a hub and three arms that go round. */
const dev = (g: Pix, x: number, y: number, boy: number, kol: number, i: number, kalin = 1): void => {
  g.r(x - kalin, y, kalin * 2, boy, hex("#f4f6ff")).r(x + kalin - 1, y, 1, boy, hex("#b8bcd8"));
  for (let k = 0; k < 3; k++) {
    const a = ((i * Math.PI) / 6 + (k * Math.PI * 2) / 3) % (Math.PI * 2), // four pictures are a third of a turn, and it goes on without a jump
      [dx, dy] = [Math.cos(a), Math.sin(a)];
    for (let q = 0; q < kol; q++) g.r(Math.round(x + dx * q) - (q < kol * 0.6 ? kalin : 0), Math.round(y + dy * q), kalin + (q < kol * 0.6 ? 1 : 0), kalin, hex(q % 7 === 6 ? "#dfe4f8" : "#ffffff"));
  }
  g.e(x, y, kalin + 1.4, kalin + 1.4, hex("#c8cde6"));
};
export const kiyi = (g: Pix, i: number, gece: boolean): void => {
  gok(g, gece ? "#0e0a2a" : "#ff9a6a", gece ? "#2a2060" : "#ffe0b0", 26);
  if (gece) for (let k = 0; k < 26; k++) g.p((k * 41) % W, (k * 17) % 20, hex((k + i) % 6 ? "#c8c0ff" : "#ffffff"));
  // the other side: hills, and a few windows
  for (let k = 0; k < 24; k++) g.r(k * 8 - 4, 20 - Math.round(Math.sin(k * 0.5) * 4 + 3), 9, 14, hex(gece ? "#1a1440" : "#a86a8a"));
  deniz(g, 26, 44, gece ? "#1a2a5a" : "#5a7ac0", i, gece ? "#8a90d0" : "#ffd8a0");
  g.r(0, 44, W, 26, hex(gece ? "#3a3258" : "#9a8a9a")).r(0, 44, W, 2, hex(gece ? "#5a5080" : "#c8b8c0"));
  for (let y = 50; y < 70; y += 6) for (let x = (y % 12) * 2; x < W; x += 19) g.r(x, y, 12, 1, hex(gece ? "#4a4070" : "#b0a0ac"));
};
/** Under the roof of the coffee house. */
const tavan = (g: Pix, gece: boolean): void => {
  chamber(g, gece ? "#2f2858" : "#a88a78", gece ? "#1f1838" : "#6a4a3a", 48);
  for (let k = 0; k < 9; k++) g.l(0, 26 - k, 46 + k * 4, 0, hex(gece ? "#1f1838" : "#6a4a3a")).l(W - 1, 26 - k, W - 46 - k * 4, 0, hex(gece ? "#1f1838" : "#6a4a3a"));
  g.r(74, 8, 28, 20, hex("#130b1b")).r(76, 10, 24, 16, hex(gece ? "#2a2a6a" : "#9adcff")).r(87, 10, 2, 16, hex("#130b1b"));
  if (gece) g.p(80, 14, hex("#ffffff")).p(95, 18, hex("#c8c0ff")).e(94, 13, 2, 2, hex("#ffe9a0"));
};
/** Eight by eight, as it is seen from above one's own side: how many men are left, and whether a king lies down. */
const tahta = (g: Pix, x: number, y: number, kac: number, yatik: boolean): void => {
  g.r(x - 2, y - 2, 68, 32, hex("#130b1b")).r(x - 1, y - 1, 66, 30, hex("#8a5a3a"));
  for (let r = 0; r < 7; r++) for (let q = 0; q < 8; q++) g.r(x + q * 8, y + r * 4, 8, 4, hex((q + r) % 2 ? "#a86a44" : "#f0dcb8"));
  const yer: [number, number, number][] = [[4, 6, 1], [3, 0, 0], [6, 5, 1], [1, 1, 0], [2, 4, 1], [5, 2, 0], [0, 5, 1], [7, 1, 0], [4, 3, 1], [2, 2, 0], [6, 1, 0], [1, 6, 1]];
  yer.slice(0, kac).forEach(([q, r, ak], k) => {
    const [a, b] = [x + q * 8 + 2, y + r * 4 - 4],
      ink = hex(ak ? "#fff6e0" : "#3a2a4a"),
      koyu = hex(ak ? "#c8b090" : "#130b1b");
    if (k === 1 && yatik) return void g.r(a - 2, b + 4, 9, 3, ink).r(a + 5, b + 3, 2, 5, koyu);
    g.r(a, b + 2, 4, 5, ink).r(a - 1, b + 6, 6, 2, ink).r(a + 1, b, 2, 2, ink).r(a + 3, b + 2, 1, 5, koyu);
    if (k < 2) g.r(a + 1, b - 2, 2, 1, hex("#ffc93f")).p(a, b - 1, hex("#ffc93f")).p(a + 3, b - 1, hex("#ffc93f"));
  });
};
export const telefon = (g: Pix, x: number, ink = "#e8ecff"): void => void g.r(x, 2, 44, 66, hex("#130b1b")).r(x + 2, 4, 40, 62, hex("#2a2040")).r(x + 4, 10, 36, 50, hex(ink)).r(x + 16, 6, 12, 1, hex("#6a5a9a")).e(x + 22, 63, 2, 2, hex("#6a5a9a"));
/** A pavement in the evening, with the tram's wire over it. */
const kaldirim = (g: Pix, i: number): void => {
  arkasi(g, 10, i, true);
  g.r(0, 56, W, 1, hex("#d8cce8")).r(0, 57, W, 13, hex("#4a4468")).r(0, 62, W, 1, hex("#8a80a4")).r(0, 66, W, 1, hex("#8a80a4"));
};
export const gazete = (c: Ctx, x: number, y: number): void => {
  const t = new Pix(14, 12);
  t.r(0, 0, 12, 10, hex("#fffaf0")).r(6, 0, 1, 10, hex("#c8b8a0")).r(1, 1, 4, 2, hex("#3a2a4a"));
  for (let k = 0; k < 3; k++) t.r(1, 4 + k * 2, 4, 1, hex("#a89ab0")).r(7, 2 + k * 2, 4, 1, hex("#a89ab0"));
  c.drawImage(t.line().canvas(), x, y);
};
const bavul = (c: Ctx, x: number, y: number, ink = "#a86a3a"): void => {
  const t = new Pix(18, 14);
  t.r(5, 0, 6, 2, hex("#5a3428")).r(1, 2, 14, 10, hex(ink)).r(1, 2, 14, 1, hex("#e0a870")).r(3, 2, 2, 10, hex("#5a3428")).r(11, 2, 2, 10, hex("#5a3428"));
  c.drawImage(t.line().canvas(), x, y);
};
const semsiye = (c: Ctx, x: number, y: number, ink: string, acik: boolean): void => {
  const t = new Pix(26, 26);
  if (acik) for (let k = 0; k < 22; k++) t.r(1 + k, 9 - Math.round(Math.sin((k / 21) * Math.PI) * 7), 1, Math.round(Math.sin((k / 21) * Math.PI) * 7) + 1, hex(Math.floor(k / 4) % 2 ? ink : "#fff2d0"));
  t.r(11, acik ? 9 : 2, 2, acik ? 13 : 18, hex(acik ? "#5a3428" : ink)).r(9, 22, 3, 1, hex("#5a3428")).r(8, 20, 1, 2, hex("#5a3428"));
  c.drawImage(t.line().canvas(), x, y);
};
/** An umbrella that is held as a lance is held. */
const mizrak = (c: Ctx, x0: number, y0: number, x1: number, y1: number): void => {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (const [dy, ink] of [[-1, "#130b1b"], [3, "#130b1b"], [0, "#c0547a"], [1, "#7a3a5a"], [2, "#7a3a5a"]] as const) {
    c.fillStyle = ink;
    for (let k = 0; k <= n; k++) if (k < n - 4 || (dy > 0 && dy < 2)) c.fillRect(Math.round(x0 + ((x1 - x0) * k) / n), Math.round(y0 + ((y1 - y0) * k) / n) + dy, 1, 1);
  }
  c.fillStyle = "#5a3428";
  c.fillRect(x0 - 4, y0 + 1, 4, 2);
  c.fillRect(x0 - 5, y0 + 2, 2, 3);
};
export const odaIsigi = (c: Ctx, x: number, y: number, r: number, ink: string, a = 0.22): void => {
  c.save();
  c.globalAlpha = a;
  c.fillStyle = ink;
  for (let k = 0; k < 4; k++) {
    const q = Math.round(r * (1 - k * 0.22));
    for (let yy = -q; yy <= q; yy += 2) {
      const w = Math.round(Math.sqrt(q * q - yy * yy) / 2) * 2;
      c.fillRect(x - w, y + yy, w * 2, 2);
    }
  }
  c.restore();
};

const RESIM: Record<string, Cizim> = {
  "kihano:dev": (p, y, g, c, i, hop, put) => {
    kiyi(g, i, false);
    g.e(30, 20, 9, 9, hex("#ffe9a0"));
    dev(g, 130, 9, 14, 12, i);
    dev(g, 156, 13, 9, 7, i + 1);
    put();
    stamp(c, y("kihano"), 62, 66 - hop(1), { dir: 2, pose: "talk", step: 0 });
    stamp(c, p, 36, 67 - hop(0), { dir: 2, pose: "idle", step: 0 });
    mizrak(c, 74, 47 - hop(1), 100, 32 - hop(1));
  },
  "kihano:sefer": (p, y, g, c, i, hop, put) => {
    gok(g, "#6ab8f0", "#e8f4ec", 46);
    bulut(g, 34, 8, 4);
    bulut(g, 92, 14, 3);
    for (let k = 0; k < W; k++) g.r(k, 46 - Math.round(Math.sin(k / 38) * 4), 1, 30, hex("#6fa858")).p(k, 46 - Math.round(Math.sin(k / 38) * 4), hex("#a8d47a"));
    for (let k = 0; k < 60; k++) g.r((k * 37) % W, 50 + ((k * 11) % 19), k % 3 ? 1 : 2, 1, hex(k % 2 ? "#8ac06a" : "#5a9048"));
    // so near that only half of it is in the picture
    dev(g, 136, 6, 52, 44, i, 4);
    g.r(126, 54, 20, 5, hex("#c8cde6")).r(126, 54, 20, 1, hex("#ffffff"));
    put();
    stamp(c, y("sadik"), 28, 66 - hop(2), { dir: 2, pose: "carry", step: 0 });
    stamp(c, p, 58, 67 - hop(0), { dir: 2, pose: "idle", step: 0 });
    stamp(c, y("kihano"), 104, 64 - hop(1), { dir: 2, pose: "guard", step: 0 });
    // the lid of a pot, held as a shield is
    const t = new Pix(12, 12);
    t.e(5, 5, 4.6, 4.6, hex("#c9d2e4")).e(5, 5, 3, 3, hex("#a8b0c8")).r(4, 4, 2, 2, hex("#3a2a4a"));
    c.drawImage(t.line().canvas(), 110, 38 - hop(1));
  },
  "sadik:muhur": (p, y, g, c, i, hop, put) => {
    arkasi(g, 10, i, false);
    // what he has in mind, as large as he has it in mind
    g.e(140, 18, 24, 15, hex("#ffffff")).e(118, 36, 3, 2.4, hex("#ffffff")).e(112, 42, 2, 1.6, hex("#ffffff"));
    g.r(136, 6, 8, 9, hex("#8a5a3a")).r(134, 15, 12, 4, hex("#6a3e2c")).r(130, 20, 20, 5, hex("#4a6ad0")).r(132, 26 + (i % 2), 16, 2, hex("#8aa0f0"));
    put();
    stamp(c, y("sadik"), 96, 66 - hop(1), { dir: 2, pose: "talk", step: 0, flip: true });
    stamp(c, p, 58, 67 - hop(0), { dir: 2, pose: "idle", step: 0 });
    const t = new Pix(30, 22);
    t.r(1, 6, 26, 3, hex("#2c2733")).r(1, 9, 26, 8, hex("#b07a4a")).e(7, 18, 3, 3, hex("#2c2733")).e(21, 18, 3, 3, hex("#2c2733"));
    for (const x of [4, 10, 16, 21]) t.r(x, 4, 4, 2, hex("#7a4326"));
    if (i % 2) t.p(9, 1, hex("#ffffff")).p(18, 0, hex("#ffffff"));
    c.drawImage(t.line().canvas(), 112, 46);
  },
  "sadik:dava": (p, y, g, c, i, hop, put) => {
    chamber(g, "#c8b090", "#8a6a5a", 46);
    // a clock that has stopped at eleven, and a cupboard with everybody in it
    g.e(88, 12, 8, 8, hex("#130b1b")).e(88, 12, 6.6, 6.6, hex("#fff6e0")).l(88, 12, 88, 8, hex("#130b1b")).l(88, 12, 85, 10, hex("#c0344a"));
    g.r(10, 6, 26, 40, hex("#130b1b")).r(12, 8, 22, 38, hex("#8a6a5a"));
    for (let r = 0; r < 4; r++) g.r(13, 9 + r * 9, 20, 8, hex("#a88a78")).r(20, 12 + r * 9, 6, 2, hex("#fff2d0"));
    put();
    stamp(c, y("sadik"), 88, 50 - hop(1), { dir: 0, pose: "sit", step: 0 });
    const m = new Pix(72, 26);
    masa(m, 2, 8, 66);
    m.r(30, 2, 5, 4, hex("#8a5a3a")).r(28, 6, 9, 3, hex("#4a6ad0")).r(44, 6, 14, 2, hex("#fffaf0"));
    c.drawImage(m.canvas(), 52, 34);
    stamp(c, DAVACI, 34, 66 - hop(2), { dir: 2, pose: "talk", step: 0 });
    stamp(c, DAVALI, 142, 66 - hop(3), { dir: 2, pose: "idle", step: 0, flip: true });
    stamp(c, p, 160, 68 - hop(0), { dir: 2, pose: "idle", step: 0, flip: true });
    semsiye(c, 120, 38, "#2f6a8a", false);
    c.fillStyle = "#ffd23f";
    if (i % 3 !== 1) c.fillRect(131, 50, 2, 2);
    if (i % 3) c.fillRect(134, 55, 2, 2);
  },
  "sadik:bufe": (p, y, g, c, i, hop, put) => {
    arkasi(g, 20, i, false);
    // where it is to stand, in chalk; and a stone that has been there longer
    for (let k = 0; k < 44; k += 4) g.r(66 + k, 48, 2, 1, hex("#ffffff")).r(66 + k, 66, 2, 1, hex("#ffffff"));
    for (let k = 0; k < 18; k += 4) g.r(66, 48 + k, 1, 2, hex("#ffffff")).r(109, 48 + k, 1, 2, hex("#ffffff"));
    g.e(102, 62, 5, 3, hex("#8a84a0")).e(101, 61, 3, 1.6, hex("#c8c0d8"));
    put();
    stamp(c, y("necdet"), 136, 66 - hop(2), { dir: 2, pose: "carry", step: 0, flip: true });
    stamp(c, y("sadik"), 86, 62 - hop(1), { dir: 2, pose: "idle", step: 0 });
    stamp(c, p, 42, 67 - hop(0), { dir: 2, pose: "idle", step: 0 });
    c.fillStyle = "#fffaf0";
    c.fillRect(119, 42, 10, 8);
    c.fillStyle = i % 2 ? "#4a6ad0" : "#8aa0f0";
    c.fillRect(123, 46, 4, 2);
  },
  "sahin:iz": (p, y, g, c, i, hop, put) => {
    chamber(g, "#8a94a8", "#b0a090", 40);
    kapi(g, 128, false);
    // three pairs of soles on their way to one door
    for (let k = 0; k < 7; k++) {
      const x = 20 + k * 17;
      g.r(x, 46 + (k % 2) * 3, 6, 3, hex("#6a5a5a")).r(x + 1, 46 + (k % 2) * 3, 2, 3, hex("#4a3a3a"));
      if (k < 6) g.r(x + 6, 55 + (k % 2) * 2, 4, 2, hex("#7a6a64"));
      if (k > 1) g.r(x + 2, 63 - (k % 2) * 2, 5, 2, hex("#8a7a70")).p(x + 7, 63 - (k % 2) * 2, hex("#8a7a70"));
    }
    put();
    stamp(c, y("sahin"), 114, 50 - hop(1), { dir: 2, pose: "idle", step: 0, flip: true });
    stamp(c, p, 58, 62 - hop(0), { dir: 2, pose: "sit", step: 0 });
    // what is seen through a glass
    const t = new Pix(30, 30);
    t.e(12, 12, 11, 11, hex("#130b1b")).e(12, 12, 9.4, 9.4, hex("#cfe8f0")).r(7, 9, 10, 6, hex("#5a4a4a")).r(9, 9, 3, 6, hex("#3a2a2a")).r(7, 11, 10, 1, hex("#8a7a70")).l(20, 20, 27, 27, hex("#8a5a3a")).l(21, 20, 28, 27, hex("#8a5a3a"));
    c.drawImage(t.canvas(), 72 + (i % 2), 36);
  },
  "sahin:kapi": (p, y, g, c, i, hop, put) => {
    chamber(g, "#8a94a8", "#8a7a70", 50);
    g.r(66, 2, 56, 50, hex("#130b1b")).r(68, 4, 52, 48, hex("#3a2a4a"));
    // behind him: books, one candle's worth of them
    for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) g.r(71 + k * 5, 8 + r * 11, 4, 8, hex(["#a84a4a", "#4a6a8a", "#c89a4a", "#5a8a5a", "#7a5a9a"][(k + r * 2) % 5])).r(71 + k * 5, 10 + r * 11, 4, 1, hex("#ffe9a0"));
    put();
    odaIsigi(c, 108, 36, 22, "#ffd98a", 0.12 + (i % 2) * 0.03);
    stamp(c, IHSAN, 94, 58 - hop(1), { dir: 0, pose: "idle", step: 0 });
    const t = new Pix(8, 14);
    t.r(2, 5, 3, 8, hex("#fff6e0")).e(3.5, 3, 1.4, 2.2, hex(i % 2 ? "#ffd23f" : "#ff9a3a"));
    c.drawImage(t.canvas(), 104, 40);
    stamp(c, y("sahin"), 142, 66 - hop(2), { dir: 2, pose: "idle", step: 0, flip: true });
    stamp(c, p, 36, 67 - hop(0), { dir: 2, pose: "idle", step: 0 });
  },
  "vedat:nobet": (p, y, g, c, i, hop, put) => {
    tavan(g, true);
    g.r(104, 42, 62, 6, hex("#5a3a4a")).r(106, 47, 58, 11, hex("#6a5ab0")).r(150, 38, 12, 6, hex("#fff2d0")).r(104, 56, 3, 8, hex("#5a3a4a")).r(163, 38, 3, 26, hex("#5a3a4a"));
    put();
    // somebody with a fever, propped up on two pillows, a cloth on his forehead; and somebody who counts
    c.drawImage(new Pix(20, 18).r(1, 1, 18, 16, hex("#130b1b")).r(2, 2, 16, 14, hex("#fff2d0")).r(2, 13, 16, 3, hex("#c8b090")).canvas(), 140, 28);
    stamp(c, y("rasit"), 150, 60 - hop(2), { dir: 0, pose: "sit", step: 0 });
    c.fillStyle = "#ffffff";
    c.fillRect(145, 32 - hop(2), 10, 3);
    c.drawImage(new Pix(64, 18).r(0, 0, 62, 16, hex("#130b1b")).r(1, 1, 60, 14, hex("#6a5ab0")).r(1, 1, 60, 3, hex("#9a8ae0")).r(10, 6, 2, 9, hex("#5a4a9a")).r(30, 6, 2, 9, hex("#5a4a9a")).r(50, 6, 2, 9, hex("#5a4a9a")).canvas(), 105, 46);
    stamp(c, y("vedat"), 94, 64 - hop(1), { dir: 2, pose: "work", step: 0 });
    stamp(c, p, 46, 66 - hop(0), { dir: 2, pose: "carry", step: 0 });
    const t = new Pix(10, 14);
    t.r(2, 0, 4, 1, hex("#c9d2e4")).r(1, 2, 6, 9, hex("#ffe9a0")).r(1, 2, 6, 1, hex("#8a5a3a")).r(1, 11, 6, 2, hex("#8a5a3a")).r(3, 5, 2, 4, hex(i % 2 ? "#ff9a3a" : "#ffd23f"));
    c.drawImage(t.line().canvas(), 56, 42 - hop(0));
    odaIsigi(c, 60, 48, 34, "#ffd98a", 0.1 + (i % 2) * 0.02);
  },
  "vedat:rapor": (p, y, g, c, i, hop, put) => {
    chamber(g, "#a8583a", "#6a3a30", 46);
    g.r(14, 6, 40, 26, hex("#fff2d0")).r(16, 8, 36, 22, hex("#9adcff")).r(33, 8, 2, 22, hex("#fff2d0"));
    lampOf(g, 90, 12);
    put();
    stamp(c, y("vedat"), 118, 60 - hop(1), { dir: 2, pose: "work", step: 0, flip: true });
    stamp(c, p, 46, 61 - hop(0), { dir: 2, pose: "tea", step: 0 });
    const m = new Pix(68, 34);
    masa(m, 2, 12, 62);
    bardak(m, 10, 12, i);
    m.r(28, 7, 26, 6, hex("#130b1b")).r(29, 8, 12, 4, hex("#fffaf0")).r(41, 8, 12, 4, hex("#fffaf0")).r(31, 9, 8, 1, hex("#8a84a8")).r(43, 9, 6 + (i % 3), 1, hex("#3a4a8a"));
    c.drawImage(m.canvas(), 48, 38);
  },
  "rasit:tas": (p, _y, g, c, i, hop, put) => {
    gok(g, "#0e0a2a", "#2a2060", 26);
    for (let k = 0; k < 18; k++) g.p((k * 53) % W, (k * 13) % 14, hex((k + i) % 5 ? "#c8c0ff" : "#ffffff"));
    // across the way: a house with a blue lamp
    g.r(120, 4, 48, 24, hex("#3a3a6a")).r(126, 9, 8, 8, hex("#ffe9a0")).r(140, 9, 8, 8, hex("#1a1440")).r(153, 14, 9, 14, hex("#1a1440")).r(155, 7, 5, 4, hex(i % 2 ? "#6aa8ff" : "#3a68c8"));
    g.r(0, 26, W, 44, hex("#2a5040")).r(0, 26, W, 1, hex("#4a7a5a"));
    for (let k = 0; k < 40; k++) g.p((k * 37) % W, 30 + ((k * 19) % 38), hex(k % 2 ? "#3a6a4e" : "#1f3e34"));
    // fourteen; the ninth has been moved
    for (let k = 0; k < 14; k++) {
      const x = 8 + k * 12;
      if (k === 8) g.r(x - 3, 41, 12, 5, hex("#130b1b")).r(x - 1, 42, 7, 3, hex("#a8703a")).r(x + 1, 41, 3, 1, hex("#ffd23f")).e(x + 4, 35, 5, 3, hex("#a8a2c0")).e(x + 3, 34, 3, 1.4, hex("#dcd6f0"));
      else g.e(x + 3, 42, 4.6, 2.8, hex("#8a84a0")).e(x + 2, 41, 2.8, 1.4, hex("#b8b2cc"));
    }
    put();
    stamp(c, p, 90, 66 - hop(0), { dir: 2, pose: "sit", step: 0 });
    odaIsigi(c, 108, 42, 12, "#ffe9a0", 0.08 + (i % 2) * 0.03);
  },
  "rasit:itiraf": (p, y, g, c, i, hop, put) => {
    tavan(g, false);
    g.r(118, 44, 48, 6, hex("#5a3a4a")).r(118, 48, 48, 10, hex("#7a6a9a"));
    put();
    stamp(c, y("rasit"), 92, 60 - hop(1), { dir: 1, pose: "idle", step: 0 });
    stamp(c, p, 44, 67 - hop(0), { dir: 2, pose: "idle", step: 0 });
    const m = new Pix(40, 26);
    masa(m, 2, 8, 34);
    m.r(12, 2, 11, 7, hex("#a8703a")).r(15, 0, 5, 2, hex("#c8904a")).r(16, 4, 3, 3, hex("#ffd23f"));
    c.drawImage(m.canvas(), 62, 46);
    if (i % 2) {
      c.fillStyle = "#ffffff";
      c.fillRect(101, 14, 1, 6);
    }
  },
  "pertan:birinci": (p, y, g, c, i, hop, put) => {
    arkasi(g, 11, i, true);
    put();
    stamp(c, y("pertan"), 138, 62 - hop(1), { dir: 2, pose: "talk", step: 0, flip: true });
    stamp(c, p, 36, 62 - hop(0), { dir: 2, pose: "sit", step: 0 });
    const t = new Pix(70, 36);
    tahta(t, 3, 4, 12, false);
    c.drawImage(t.canvas(), 53, 34);
  },
  "pertan:ikinci": (p, y, g, c, i, hop, put) => {
    arkasi(g, 11, i, true);
    put();
    stamp(c, y("pertan"), 138, 62 - hop(1), { dir: 2, pose: "tea", step: 0, flip: true });
    stamp(c, p, 36, 62 - hop(0), { dir: 2, pose: "tea", step: 0 });
    const t = new Pix(70, 36);
    tahta(t, 3, 4, 8, i % 4 < 2);
    c.drawImage(t.canvas(), 53, 34);
  },
  "pertan:ucuncu": (p, y, g, c, i, hop, put) => {
    arkasi(g, 11, i, true);
    // the file: thick, and quite empty
    g.r(146, 38, 26, 20, hex("#130b1b")).r(147, 39, 24, 18, hex("#c89a5a")).r(149, 36, 20, 4, hex("#fffaf0")).r(150, 45, 16, 2, hex("#8a5a3a")).e(163, 52, 3, 2, hex("#a8703a"));
    put();
    stamp(c, y("pertan"), 132, 62 - hop(1), { dir: 2, pose: "idle", step: 0, flip: true });
    stamp(c, p, 36, 62 - hop(0), { dir: 2, pose: "sit", step: 0 });
    const t = new Pix(70, 36);
    tahta(t, 3, 4, 4, false);
    c.drawImage(t.canvas(), 50, 34);
  },
  "celasun:portre": (p, y, g, c, i, hop, put) => {
    chamber(g, "#d8c8e0", "#a88a78", 44);
    nightWindow(g, 14, 6, false);
    // a bed made with a ruler, and what is under its pillow
    g.r(100, 30, 70, 5, hex("#8a5a3a")).r(100, 35, 70, 18, hex("#ffffff")).r(100, 41, 70, 12, hex("#5a7ab0")).r(100, 41, 70, 2, hex("#8aa8d8")).r(146, 26, 20, 10, hex("#fff2d0")).r(146, 34, 20, 2, hex("#c8b090"));
    g.e(142, 34, 5, 6, hex("#c89a3a")).e(142, 34, 3.4, 4.4, hex("#2a3a5a")).r(140, 32, 4, 3, hex("#f0c098")).r(139, 30, 6, 2, hex("#130b1b"));
    if (i % 2) g.p(137, 28, hex("#ffffff")).p(147, 40, hex("#ffffff"));
    put();
    stamp(c, y("celasun"), 84, 65 - hop(1), { dir: 2, pose: "talk", step: 0, flip: true });
    stamp(c, p, 50, 67 - hop(0), { dir: 2, pose: "idle", step: 0 });
  },
  "celasun:sonra": (p, y, g, c, i, hop, put) => {
    arkasi(g, 10, i, false);
    put();
    stamp(c, y("celasun"), 104, 65 - hop(1), { dir: 2, pose: "idle", step: 0, flip: true });
    bavul(c, 114, 53);
    stamp(c, p, 62, 67 - hop(0), { dir: 2, pose: "idle", step: 0 });
  },
  "celil:davet": (p, _y, g, c, i, hop, put) => {
    chamber(g, "#5a4a7a", "#3a2a40", 50);
    kapi(g, 96, false);
    g.r(98, 49, 30, 2, hex("#ffe0a0"));
    zarf(g, 104 - [0, 4, 6, 6][i], 54, 24, 13, true);
    put();
    odaIsigi(c, 112, 58, 18, "#fff2d0", 0.08);
    stamp(c, p, 56, 66 - hop(0), { dir: 2, pose: "idle", step: 0 });
  },
  "celil:parti": (p, y, g, c, i, hop, put) => {
    chamber(g, "#4a2a5a", "#8a5a3a", 46);
    // a chandelier that has come with its own lorry
    g.r(66, 0, 2, 5, hex("#ffd23f")).r(48, 5, 38, 2, hex("#ffd23f"));
    for (let k = 0; k < 8; k++) g.r(49 + k * 5, 7, 2, 4 + (k % 2) * 2, hex((k + i) % 3 ? "#ffe9a0" : "#ffffff"));
    // the window, and what is behind it
    g.r(124, 6, 38, 30, hex("#130b1b")).r(126, 8, 34, 26, hex("#1a1a4a")).r(126, 26, 34, 8, hex("#1a2a5a")).r(142, 8, 2, 26, hex("#130b1b"));
    if (i % 4) g.r(152, 23, 3, 3, hex("#5aff9a")).r(153, 28, 1, 4, hex("#3aa86a"));
    put();
    const kalabalik = ["yildiz", "ozan", "cansu", "burak", "aylin"];
    kalabalik.forEach((id, k) => stamp(c, y(id), 16 + k * 21, 58 - (k % 2) * 3 - hop(k), { dir: k % 2 ? 0 : 2, pose: k === 1 ? "tea" : k === 3 ? "talk" : "idle", step: 0, flip: k > 2 }));
    stamp(c, y("celil"), 142, 60 - hop(3), { dir: 1, pose: "idle", step: 0 });
    stamp(c, p, 116, 68 - hop(0), { dir: 2, pose: "idle", step: 0 });
    for (let k = 0; k < 12; k++) {
      c.fillStyle = ["#ff4fa3", "#4fe3e0", "#ffd23f", "#8a5cff"][k % 4];
      c.fillRect((k * 31 + i * 5) % 118, (k * 17 + i * 7) % 60, 2, 2);
    }
  },
  "celil:isik": (p, y, g, c, i, hop, put) => {
    kiyi(g, i, true);
    // the light across the water comes and goes
    const yanar = i % 4 < 2;
    g.r(138, 20, 3, 3, hex(yanar ? "#7dffb0" : "#2a5a4a"));
    if (yanar) for (let k = 0; k < 6; k++) g.r(137 + (k % 2) * 2, 28 + k * 2, 3, 1, hex("#3aa86a"));
    put();
    if (yanar) odaIsigi(c, 139, 21, 12, "#7dffb0", 0.12);
    stamp(c, y("celil"), 104, 65 - hop(1), { dir: 1, pose: "idle", step: 0 });
    stamp(c, p, 70, 67 - hop(0), { dir: 1, pose: "idle", step: 0 });
    c.fillStyle = "#c8c0ff";
    if (i < 3) c.fillRect(114 + i * 8, 38 - [0, 6, 2][i], 2, 2);
    else c.fillRect(134, 41, 9, 1);
  },
  "celil:bulusma": (p, y, g, c, i, hop, put) => {
    chamber(g, "#7a4a6a", "#8a5a3a", 48);
    g.r(16, 6, 38, 28, hex("#130b1b")).r(18, 8, 34, 24, hex("#1a1a4a")).r(34, 8, 2, 24, hex("#130b1b")).p(24, 14, hex("#ffffff")).p(44, 12, hex("#c8c0ff"));
    kapi(g, 130, true, "#ffd8b0");
    for (const x of [70, 96]) g.r(x, 40, 12, 3, hex("#c89a5a")).r(x, 28, 2, 14, hex("#c89a5a")).r(x + 1, 43, 2, 8, hex("#8a5a3a")).r(x + 9, 43, 2, 8, hex("#8a5a3a"));
    lampOf(g, 88, 10);
    put();
    stamp(c, PAPATYA, 144, 63 - hop(1), { dir: 2, pose: "idle", step: 0, flip: true });
    stamp(c, y("celil"), 60, 65 - hop(2), { dir: 2, pose: "carry", step: 0 });
    stamp(c, p, 24, 68 - hop(0), { dir: 2, pose: "idle", step: 0 });
    const t = new Pix(20, 14);
    zarf(t, 1, 1, 14, 10);
    c.drawImage(t.canvas(), 124, 42 - hop(1));
    c.fillStyle = "#ffe08a";
    for (const x of [68, 73]) c.fillRect(x, 44 - (i % 2), 3, 5);
  },
  "celil:soru": (p, y, g, c, i, hop, put) => {
    arkasi(g, 10, i, false);
    put();
    stamp(c, y("kenan"), 106, 66 - hop(1), { dir: 2, pose: "work", step: 0, flip: true });
    stamp(c, p, 66, 67 - hop(0), { dir: 2, pose: "idle", step: 0 });
    const t = new Pix(24, 22);
    t.r(3, 5, 6, 15, hex("#3a8a5a")).r(4, 1, 4, 4, hex("#3a8a5a")).r(4, 0, 4, 1, hex("#ffd23f")).r(3, 10, 6, 5, hex("#fff2d0")).r(13, 7, 6, 13, hex("#8a3a3a")).r(14, 3, 4, 4, hex("#8a3a3a")).r(13, 12, 6, 4, hex("#fff2d0"));
    c.drawImage(t.line().canvas(), 130, 46);
    if (i % 2) {
      c.fillStyle = "#3a4a8a";
      c.fillRect(90, 49, 4, 1);
    }
  },
  "naile:mektup": (p, y, g, c, i, hop, put) => {
    gok(g, "#8accf4", "#f4f6e0", 34);
    g.r(0, 34, W, 36, hex("#b8a878")).r(0, 34, W, 1, hex("#d8c898")).r(20, 10, 7, 30, hex("#6a4a34")).e(24, 8, 26, 12, hex("#3f8a4a")).e(12, 12, 14, 8, hex("#62aa5a"));
    put();
    stamp(c, y("naile"), 122, 61 - hop(1), { dir: 2, pose: "sit", step: 0, flip: true });
    stamp(c, p, 54, 64 - hop(0), { dir: 2, pose: "sit", step: 0 });
    // a basket turned out: wool, needles, and at the bottom of it what was under the wool
    const t = new Pix(50, 30);
    t.r(4, 14, 26, 13, hex("#a86a3a")).r(4, 14, 26, 2, hex("#e0a870")).e(11, 12, 6, 5, hex("#c0344a")).e(22, 11, 6, 5, hex("#5a7ad0"));
    for (let k = 4; k < 30; k += 4) t.r(k, 18, 2, 8, hex("#8a5430"));
    t.l(27, 9, 38, 20, hex("#5a7ad0")).l(38, 20, 34, 26, hex("#5a7ad0")).l(18, 2, 26, 12, hex("#c9d2e4")).l(24, 1, 16, 12, hex("#c9d2e4"));
    c.drawImage(t.line().canvas(), 74, 40);
    const m = new Pix(26, 18);
    zarf(m, 1, 1, 22, 14);
    m.r(16, 3, 5, 5, hex("#5a9a6a"));
    c.drawImage(m.canvas(), 84, 23 - (i % 2));
  },
  "naile:hesap": (p, y, g, c, i, hop, put) => {
    chamber(g, "#e0c8a0", "#a87a5a", 44);
    g.r(16, 6, 32, 24, hex("#fff2d0")).r(18, 8, 28, 20, hex("#3a3a7a")).p(26, 13, hex("#ffffff")).p(38, 17, hex("#c8c0ff"));
    lampOf(g, 88, 14);
    put();
    stamp(c, p, 24, 68 - hop(0), { dir: 2, pose: "idle", step: 0 });
    stamp(c, y("celil"), 60, 60 - hop(1), { dir: 2, pose: "sit", step: 0 });
    stamp(c, y("naile"), 118, 60 - hop(2), { dir: 2, pose: "sit", step: 0, flip: true });
    const m = new Pix(56, 34);
    masa(m, 2, 12, 50);
    zarf(m, 18, 3, 18, 10);
    bardak(m, 8, 12, i);
    bardak(m, 44, 12, i + 1);
    c.drawImage(m.canvas(), 62, 37);
  },
  "merve:zarf": (p, y, g, c, i, hop, put) => {
    chamber(g, "#a8c0c8", "#a8886a", 48);
    telefon(g, 116);
    g.r(122, 13, 22, 4, hex("#8a84a8"));
    for (let k = 0; k < 3; k++) g.r(122, 20 + k * 9, 30 - k * 5, 7, hex("#ffd98a")).r(124, 23 + k * 9, 22 - k * 5, 1, hex("#6a4a3a"));
    g.r(134, 49, 20, 6, hex("#c0344a")).r(136, 51, 2, 2, hex("#ffffff")).r(140, 51, 2, 2, hex("#ffffff")).r(145, 51, 2, 2, hex(i % 2 ? "#ffffff" : "#c0344a")).r(149, 51, 2, 2, hex("#ffffff"));
    put();
    stamp(c, y("meltem"), 84, 66 - hop(1), { dir: 2, pose: "phone", step: 0, flip: true });
    stamp(c, p, 44, 67 - hop(0), { dir: 2, pose: "idle", step: 0 });
  },
  "merve:iyilik": (p, y, g, c, i, hop, put) => {
    chamber(g, "#3a3068", "#241a3a", 50);
    telefon(g, 12);
    g.r(18, 14, 32, 20, hex("#ffffff"));
    satir(g, 20, 18, 4, 27, "#5a4a7a");
    if (i % 2) g.r(18, 40, 18, 8, hex("#c8b0e8"));
    // another window, and what lies behind it in rows
    g.r(104, 4, 62, 44, hex("#130b1b")).r(106, 6, 58, 40, hex("#ffe0a0")).r(106, 34, 58, 12, hex("#a86a4a"));
    for (let k = 0; k < 4; k++) zarf(g, 109 + k * 13, 30 - (k % 2), 12, 8, true);
    put();
    stamp(c, y("merve"), 134, 48 - hop(1), { dir: 2, pose: "phone", step: 0, flip: true });
    stamp(c, p, 80, 67 - hop(0), { dir: 2, pose: "idle", step: 0 });
  },
  "merve:goruntu": (p, _y, g, c, i, hop, put) => {
    chamber(g, "#4a3a6a", "#2a2040", 50);
    telefon(g, 108, "#d8e8d0");
    // the group goes on and on
    for (let k = 0; k < 6; k++) {
      const yy = 12 + ((k * 9 + 54 - Math.round(i * 2.25)) % 54);
      if (yy < 53) g.r(k % 3 === 1 ? 124 : 114, yy, 22 - (k % 3) * 4, 7, hex(k === 2 ? "#ff8a7a" : "#ffffff")).r((k % 3 === 1 ? 124 : 114) + 2, yy + 3, 14 - (k % 3) * 3, 1, hex("#6a6a8a"));
    }
    g.r(146, 4, 9, 9, hex("#ff4d4d")).r(148, 6, 1, 5, hex("#ffffff")).r(151, 6, 2, 5, hex("#ffffff"));
    put();
    stamp(c, p, 62, 64 - hop(0), { dir: 2, pose: i < 3 ? "phone" : "hurt", step: 0 });
  },
  "bodrumlu:birinci": (p, y, g, c, i, hop, put) => {
    kaldirim(g, i);
    put();
    stamp(c, p, 24, 54 - hop(0), { dir: 2, pose: "idle", step: 0 });
    stamp(c, y("bodrumlu"), 84, 60 - hop(1), { dir: 2, pose: "idle", step: 0 });
    stamp(c, y("okan"), 158, 60, { dir: 2, pose: "walk", step: i % 4, flip: true });
    gazete(c, 142, 40);
  },
  "bodrumlu:ikinci": (p, y, g, c, i, hop, put) => {
    kaldirim(g, i);
    put();
    stamp(c, p, 46, 54 - hop(0), { dir: 2, pose: "talk", step: 0 });
    stamp(c, y("bodrumlu"), 78, 60 - hop(1), { dir: 2, pose: "work", step: 0 });
    stamp(c, y("okan"), 132, 60, { dir: 2, pose: "walk", step: i % 4, flip: true });
    gazete(c, 116, 40);
    c.fillStyle = "#fffaf0";
    c.fillRect(86, 41 + (i % 2), 7, 9);
    c.fillStyle = "#8a84a8";
    for (let k = 0; k < 3; k++) c.fillRect(87, 43 + k * 2 + (i % 2), 4, 1);
  },
  "bodrumlu:ucuncu": (p, y, g, c, i, hop, put) => {
    kaldirim(g, i);
    put();
    stamp(c, p, 26, 54 - hop(0), { dir: 2, pose: "idle", step: 0 });
    const s = i;
    stamp(c, y("bodrumlu"), 78 + s * 2, 60, { dir: 2, pose: "walk", step: i % 4 });
    stamp(c, y("okan"), 108 - s * 3, 60, { dir: 2, pose: "walk", step: (i + 2) % 4, flip: true });
    gazete(c, 104 - s * 3, 41 + s);
    if (s === 3) {
      c.fillStyle = "#ffd23f";
      for (const [x, yy] of [[92, 32], [88, 29], [97, 29]]) c.fillRect(x, yy, 2, 2);
    }
  },
  "sehrazat:son": (p, y, g, c, i, hop, put) => {
    chamber(g, "#3a2a5a", "#241a3a", 46);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 18; k++) g.r(4 + k * 10 + (r % 2) * 4, 4 + r * 10, 6, 6, hex("#4a3a6e")).p(6 + k * 10 + (r % 2) * 4, 6 + r * 10, hex("#2a1e46"));
    g.r(72, 4, 34, 20, hex("#130b1b")).r(74, 6, 30, 16, hex("#1a1a4a")).e(96, 12, 4, 4, hex("#ffe9a0")).e(98, 11, 3.2, 3.2, hex("#1a1a4a")).p(80, 10, hex("#ffffff")).p(86, 17, hex("#c8c0ff"));
    // the lamp that is red while somebody is on the air
    g.r(142, 6, 18, 8, hex("#130b1b")).r(143, 7, 16, 6, hex("#5a2030"));
    put();
    stamp(c, y("sehrazat"), 122, 60 - hop(1), { dir: 2, pose: "sit", step: 0, flip: true });
    stamp(c, p, 48, 61 - hop(0), { dir: 2, pose: "sit", step: 0 });
    const m = new Pix(68, 36);
    masa(m, 2, 14, 62);
    m.r(32, 2, 5, 8, hex("#8a90a8")).r(32, 2, 5, 1, hex("#ffffff")).r(33, 4, 3, 1, hex("#3a3a5a")).r(33, 6, 3, 1, hex("#3a3a5a")).r(34, 10, 1, 4, hex("#8a90a8"));
    m.r(42, 10, 20, 4, hex("#130b1b")).r(43, 10, 18, 3, hex("#fffaf0")).r(45, 11, i % 3 ? 9 : 5, 1, hex("#8a84a8")).r(8, 9, 5, 5, hex("#c0482f"));
    c.drawImage(m.canvas(), 50, 36);
  },
};
export const sig = (l: Look): string => Object.values(l).join();
export const yuzOf = (w: World): Yuz => (id) => {
  const n = w.npcs.find((q) => q.id === id);
  return n ? faceLook(n.id, n.look) : matchLookOf("h1");
};
/** What is looked at while one of them asks; "" where there is nothing of it. */
export function edebPic(w: World, at: At): string {
  const [a, b] = at.id.split(":").slice(1),
    key = `${a}:${b}`,
    draw = RESIM[key],
    y = yuzOf(w),
    p = w.player.look;
  if (!draw) return "";
  return film(`edeb|${key}|${sig(p)}|${sig(y(a))}|${sig(y("kenan"))}|${sig(y("meltem"))}|${sig(y("necdet"))}|${sig(y("okan"))}`, (g, c, i, hop, put) => draw(p, y, g, c, i, hop, put));
}
export const EDEB_PICS = (): string[] => Object.keys(RESIM);
/** Over the page of the radio: a set, a dial that glows, what comes out of it, and a window with the hour in it. */
export function radyoPic(w: World, acik: boolean): string {
  const p = w.player.look;
  return film(`radyo|${acik ? 1 : 0}|${sig(p)}`, (g, c, i, hop, put) => {
    chamber(g, "#2f2858", "#241a3a", 48);
    nightWindow(g, 126, 6, true);
    g.r(64, 22, 46, 26, hex("#130b1b")).r(65, 23, 44, 24, hex("#a86a3a")).r(65, 23, 44, 2, hex("#e0a870")).e(77, 36, 8.6, 8.6, hex("#3a2a3a")).e(77, 36, 6, 6, hex("#5a4450")).e(77, 36, 2, 2, hex("#ffc93f"));
    g.r(90, 28, 16, 7, hex(acik ? "#ffe9a0" : "#5a4a5a")).r(91 + (acik ? 9 : 2), 28, 1, 7, hex("#ff4d4d")).e(93, 41, 2, 2, hex("#ffc93f")).e(102, 41, 2, 2, hex("#ffc93f")).l(106, 22, 116, 8, hex("#c9d2e4")).p(117, 7, hex("#ff4d4d"));
    g.r(56, 48, 62, 4, hex("#8a5a3a"));
    if (acik) for (let k = 0; k < 3; k++) if ((i + 3 - k) % 4 < 3) g.l(56 - k * 7, 30 + k, 53 - k * 7, 36, hex("#c8a0ff")).l(53 - k * 7, 36, 56 - k * 7, 42 - k, hex("#c8a0ff"));
    put();
    stamp(c, p, 26, 64 - hop(0), { dir: 2, pose: "sit", step: 0 });
  });
}
/** Over the page of it (ui/app.ts). */
export const radyoBas = (w: World): string => `<div class="an-sahne" aria-hidden="true" style="--kare:url(${radyoPic(w, yayin(w))})"><i></i><i></i><i></i><i></i></div>`;
