// What one sees when one is in there (sim/play/mekan.ts): a red room with a stage and a lamp on every table, a floor of lights, shelves of bottles, wet
// marble, rows of heads before a curtain; and out of doors whatever stands there on the street, at this hour, with whoever is about. The same grid, the
// same people as in the street. It comes after the first screen (core/late.ts).
import type { Look, World } from "../../core/types.ts";
import { hash, hashStr } from "../../core/rng.ts";
import { minuteOf, todOf } from "../../core/time.ts";
import { icerdekiler, kapali, mekanOf } from "../../sim/play/mekan.ts";
import { HERE, buildingById } from "../../world/district.ts";
import type { Mekan, Tur } from "../../world/areas/mekan.ts";
import { LADY } from "../../render/folk.ts";
import { roomCity } from "../../render/buildings.ts";
import { CLEAR, Pix, blend, dk, hex, lt, type Ink } from "../../render/pix.ts";
import { resim, tabelasiz } from "../../render/resim.ts";
import { satildiMi } from "../../sim/yer.ts";
import { PH as H, PW as W, backdrop, keep, stamp } from "../scene.ts";
import { faytonDevri } from "../../sim/street/akis.ts";

export type Ekip = { ben: Look; halk: Look[]; sise: number; konuk: boolean; tohum: number; devir?: ReturnType<typeof faytonDevri> };
type Kisi = [look: Look, x: number, ayak: number, o?: Parameters<typeof stamp>[4]];
/** The scenery, whoever stands in it (the further back the sooner), and what is in front of them. */
export type Sahne = { kisiler: Kisi[]; on?: (g: Pix) => void };
const kisi = (a: [number, number, number, number, number, number, number], kadin = false): Look => ({ skin: a[0], hair: a[1], style: a[2], top: a[3], bottom: a[4], build: a[5], extra: a[6] | (kadin ? LADY : 0) }) as Look;
const ASSOLIST = kisi([1, 4, 8, 6, 5, 1, 8], true), SAZCI = kisi([2, 5, 1, 1, 1, 2, 1]), KLARNET = kisi([2, 0, 0, 1, 1, 1, 0]), GARSON = kisi([2, 0, 0, 0, 1, 1, 0]), YONCA = kisi([1, 0, 8, 9, 5, 0, 8], true);
const c = hex;
const isik = (g: Pix, x: number, y: number, w: number, h: number, ink: Ink, k: number): void => void g.over(x, y, w, h, (q) => blend(q, ink, k));
/** A cone of light from above, wider as it falls. */
function huzme(g: Pix, x: number, y0: number, y1: number, r0: number, r1: number, ink: Ink, k: number, dx = 0): void {
  for (let y = y0; y < y1; y++) {
    const f = (y - y0) / (y1 - y0), r = r0 + (r1 - r0) * f, m = x + dx * f;
    isik(g, Math.round(m - r), y, Math.round(r * 2), 1, ink, k * (1 - f * 0.45));
  }
}
export const hale = (g: Pix, x: number, y: number, r: number, ink: Ink, k: number): void => void g.over(Math.floor(x - r), Math.floor(y - r * 0.8), Math.ceil(r * 2), Math.ceil(r * 1.6), (q, i, j) => {
  const d = Math.hypot(i - x, (j - y) / 0.8) / r;
  return d < 1 ? blend(q, ink, k * (d < 0.45 ? 1 : d < 0.75 ? 0.55 : 0.25)) : q;
});
const SISE = ["#2f7a4a", "#8a4a1f", "#c8d8e0", "#a02f3f", "#d8b04a", "#3f5fae"];
const sise = (g: Pix, x: number, y: number, i: number, h = 7): void => void g.r(x, y - h + 3, 3, h - 3, c(SISE[i % SISE.length])).r(x + 1, y - h, 1, 3, c(SISE[i % SISE.length])).p(x, y - h + 4, lt(c(SISE[i % SISE.length]), 2));
/** A round table with a cloth, a small lamp, and what is on it. */
function masa(g: Pix, x: number, y: number, ortu: string, ne: { lamba?: boolean; sise?: number; kadeh?: number; meze?: boolean; cay?: boolean }): void {
  const o = c(ortu);
  g.e(x, y + 9, 9, 2.4, c("#1c1030")).r(x - 1, y, 3, 9, dk(o, 2.4)).e(x, y + 2, 13, 4.6, dk(o, 1.4)).e(x, y, 13, 4.4, o).e(x - 2, y - 0.8, 8, 2.2, lt(o, 0.6));
  for (const dx of [-9, -3, 4, 10]) g.p(x + dx, y + 5, dk(o, 2));
  for (let i = 0; i < (ne.sise ?? 0); i++) sise(g, x - 8 + i * 4, y + 1 - (i % 2), i * 2 + 1, 9);
  for (let i = 0; i < (ne.kadeh ?? 0); i++) g.r(x + 4 + i * 4, y - 3, 2, 3, c("#dff2ff")).p(x + 4 + i * 4, y - 2, c("#ffd86a"));
  if (ne.meze) for (const [dx, k] of [[-8, "#f4ece0"], [-2, "#e2506a"], [3, "#8fc46a"]] as const) g.e(x + dx, y + 1, 2.8, 1.4, c("#ffffff")).e(x + dx, y + 0.6, 1.7, 0.8, c(k));
  if (ne.cay) for (const dx of [-5, 5]) g.e(x + dx, y + 1, 3, 1.3, c("#ffffff")).r(x + dx - 1, y - 3, 2, 4, c("#b8421f")).p(x + dx - 1, y - 3, c("#ffb07a"));
  if (ne.lamba) {
    g.r(x, y - 5, 1, 4, c("#c9a05a")).r(x - 2, y - 8, 5, 3, c("#ff5f7a")).r(x - 1, y - 8, 3, 1, c("#ffd0c0"));
    hale(g, x, y - 4, 15, c("#ffb060"), 0.34);
  }
}
/** A tray held out: two glasses and a bottle. */
const tepsi = (g: Pix, x: number, y: number): void => {
  g.e(x + 4, y + 1, 7, 1.8, c("#8a8aa0")).e(x + 4, y + 0.4, 7, 1.4, c("#d8dcf0")).r(x, y - 3, 2, 3, c("#dff2ff")).r(x + 7, y - 3, 2, 3, c("#dff2ff"));
  sise(g, x + 3, y, 1, 7);
};
const doseme = (g: Pix, y0: number, a: string, b: string, step = 11): void => {
  g.r(0, y0, W, H - y0, c(a));
  for (let y = y0, k = 0; y < H; y += 4 + k, k++) for (let x = (k % 2) * (step >> 1); x < W; x += step) g.r(x, y, step >> 1, 1, c(b)).r(x + step - 1, y, 1, 4 + k, dk(c(a), 0.8));
};
const perde = (g: Pix, x0: number, x1: number, y1: number, renk: string): void => {
  for (let x = x0; x < x1; x++) {
    const k = (x - x0) % 7, ink = c(renk);
    g.r(x, 0, 1, y1 - (k < 2 ? 1 : 0), k === 0 ? dk(ink, 1.8) : k < 3 ? dk(ink, 0.8) : k < 5 ? ink : lt(ink, 0.5));
  }
};
const ampuller = (g: Pix, x0: number, x1: number, y: number, a = "#ffe08a", b = "#ff6f8a", step = 6): void => {
  for (let x = x0, i = 0; x < x1; x += step, i++) g.r(x, y, 2, 2, c(i % 2 ? b : a)).p(x, y, c("#ffffff"));
};

const IC: Partial<Record<Tur, (g: Pix, e: Ekip) => Sahne>> = {
  pavyon: (g, e) => {
    g.r(0, 0, W, 46, c("#3a0d22"));
    for (let x = 0; x < 84; x += 14) for (let y = 4; y < 44; y += 10) g.p(x + 6, y, c("#7a2a48")).p(x + 5, y + 1, c("#7a2a48")).p(x + 7, y + 1, c("#7a2a48")).p(x + 6, y + 2, c("#5a1a36"));
    g.r(0, 32, 84, 14, c("#2a0a1c")).r(0, 32, 84, 1, c("#8a3a4f"));
    // framed faces of those who sang here before
    for (const [i, x] of [8, 28, 48, 68].entries()) g.r(x, 12, 11, 14, c("#c9a05a")).r(x + 1, 13, 9, 12, c("#241030")).e(x + 5.5, 18, 2.4, 2.8, c(["#e8b890", "#c88a5a", "#f0c8a0", "#d8a070"][i])).r(x + 2, 21, 7, 4, c(["#e2506a", "#4a8dff", "#ffc93f", "#8a5ad0"][i]));
    perde(g, 84, W, 44, "#a01f3f");
    // the stage and its bulbs
    g.r(84, 40, 92, 12, c("#5a1a2c")).r(84, 40, 92, 1, c("#ffb07a")).r(84, 44, 92, 8, c("#2a0c1a")).r(84, 36, 92, 4, c("#8a4a3a"));
    ampuller(g, 87, W - 2, 46);
    ampuller(g, 86, W - 2, 1, "#ffd34d", "#ff2f6e");
    for (const [x0, y0, x1, y1] of [[130, 5, 124, 21], [130, 5, 136, 21], [120, 11, 140, 11], [120, 11, 136, 21], [140, 11, 124, 21]]) g.l(x0, y0, x1, y1, c("#ffd34d"));
    hale(g, 130, 13, 17, c("#ff6fa0"), 0.4);
    doseme(g, 52, "#4a2030", "#5e2c3c");
    g.r(0, 46, 84, 6, c("#4a2030"));
    huzme(g, 128, 0, 42, 2, 17, c("#fff0c0"), 0.34);
    huzme(g, 100, 0, 42, 2, 11, c("#ff7ac0"), 0.26, 4);
    huzme(g, 158, 0, 42, 2, 11, c("#7ab8ff"), 0.26, -4);
    masa(g, 14, 50, "#8a1f34", { lamba: true, kadeh: 1 });
    return {
      kisiler: [[SAZCI, 103, 42, { pose: "busk" }], [KLARNET, 156, 42, { pose: "tea" }], [ASSOLIST, 129, 43, { pose: "talk" }], ...(e.halk[0] ? [[e.halk[0], 27, 58, { dir: 2, pose: "sit", flip: true }] as Kisi] : []), [GARSON, 112, 67, { dir: 2, pose: "walk", step: 1, flip: true }], [e.ben, 40, 67, { dir: 2, pose: "sit" }], ...(e.konuk ? [[YONCA, 78, 67, { dir: 2, pose: "sit", flip: true }] as Kisi] : [])],
      on: (f) => {
        f.r(135, 25, 1, 18, c("#c8c8d8")).l(135, 25, 132, 23, c("#c8c8d8")).e(131.5, 22.5, 1.8, 1.8, c("#2a2440")).p(131, 22, c("#8a84a8"));
        tepsi(f, 98, 43);
        masa(f, 59, 58, "#c8283f", { lamba: true, sise: Math.min(3, e.sise), kadeh: 2 });
      },
    };
  },
  kulup: (g, e) => {
    g.r(0, 0, W, H, c("#10103a"));
    const renk = ["#ff2f9e", "#2fd6ff", "#ffd23f", "#7a4dff", "#2fe08a"];
    for (let x = 0, i = 0; x < W; x += 11, i++) for (let y = 3, j = 0; y < 42; y += 8, j++) g.r(x + 1, y, 9, 6, blend(c("#10103a"), c(renk[(i + j * 2 + e.tohum) % 5]), hash(i, j, e.tohum) < 0.42 ? 0.62 : 0.16));
    // the booth
    g.r(66, 24, 46, 22, c("#1c1440")).r(66, 24, 46, 2, c("#2fd6ff")).r(70, 30, 38, 12, c("#2a1f5a")).e(80, 26, 6, 1.8, c("#0a0818")).e(98, 26, 6, 1.8, c("#0a0818")).p(80, 26, c("#ff2f9e")).p(98, 26, c("#ff2f9e"));
    for (let i = 0; i < 9; i++) g.r(71 + i * 4, 40 - Math.floor(hash(i, e.tohum, 3) * 9), 3, 10, c(renk[i % 5]));
    for (let y = 48, k = 0; y < H; y += 5 + k, k++) for (let x = -((k * 9) % 18), i = 0; x < W; x += 18 + k, i++) g.r(x, y, 17 + k, 5 + k, blend(c("#1a1450"), c(renk[(i + k + e.tohum) % 5]), 0.4 + 0.25 * ((i + k) % 2)));
    for (const [x, dx, r] of [[24, 30, "#ff2f9e"], [62, -26, "#2fd6ff"], [116, 24, "#ffd23f"], [150, -30, "#2fe08a"]] as const) huzme(g, x, 0, H, 1, 12, c(r), 0.24, dx);
    g.e(88, 7, 6, 6, c("#c8d0e8")).e(86, 5, 2, 2, c("#ffffff"));
    for (let i = 0; i < 26; i++) g.p(84 + (i % 6) * 2, 3 + Math.floor(i / 6) * 2, c(i % 3 ? "#8a94b8" : "#ffffff"));
    const l = e.halk.length ? e.halk : [KLARNET, YONCA];
    return { kisiler: [[SAZCI, 89, 34, { pose: "work" }], [l[0], 30, 56, { pose: "talk" }], [l[1 % l.length], 146, 57, { pose: "walk", step: 1, dir: 2, flip: true }], [YONCA, 120, 61, { pose: "talk" }], [l[2 % l.length], 56, 63, { pose: "walk", step: 1, dir: 2 }], [e.ben, 90, 67, { pose: "talk" }]] };
  },
  bar: (g, e) => {
    g.r(0, 0, W, 46, c("#4a2c22"));
    for (let x = 0; x < W; x += 12) g.r(x, 0, 1, 46, c("#38201a"));
    // shelves behind the counter
    g.r(96, 4, 76, 30, c("#2a1614"));
    for (const y of [15, 26]) {
      g.r(96, y, 76, 2, c("#8a5a3a"));
      for (let x = 99, i = 0; x < 168; x += 5, i++) sise(g, x, y, i + y, 6 + (i % 3));
    }
    isik(g, 96, 4, 76, 30, c("#ffb060"), 0.14);
    // what hangs on the wall: strings, a record, a paper
    for (const x of [12, 34, 60]) {
      g.l(x + 9, 6, x + 3, 22, c("#c98a4a")).l(x + 10, 6, x + 4, 22, c("#8a5a2a")).e(x + 1, 27, 5, 6.5, c("#b8682f")).e(x, 26, 2, 3, c("#d88a4a")).p(x + 1, 28, c("#2a1614"));
    }
    ampuller(g, 0, 94, 2, "#ffe08a", "#ffb060", 9);
    doseme(g, 46, "#5e3a28", "#704832");
    g.r(92, 38, 84, 12, c("#7a4426")).r(92, 36, 84, 3, c("#c9884a")).r(92, 50, 84, 1, c("#38201a"));
    for (const x of [104, 128, 152]) g.r(x, 52, 9, 2, c("#c23a3a")).r(x + 4, 54, 1, 9, c("#c8c8d8")).r(x + 1, 63, 7, 1, c("#c8c8d8"));
    hale(g, 48, 26, 40, c("#ffb060"), 0.16);
    return {
      kisiler: [[GARSON, 134, 40, { pose: "work" }], [SAZCI, 20, 56, { pose: "busk" }], ...(e.halk[0] ? [[e.halk[0], 76, 62, { dir: 2, pose: "sit", flip: true }] as Kisi] : []), ...(e.halk[1] ? [[e.halk[1], 157, 60, { dir: 1, pose: "sit" }] as Kisi] : []), [e.ben, 38, 67, { dir: 2, pose: "sit" }]],
      on: (f) => masa(f, 57, 58, "#7a4426", { kadeh: 2, lamba: true }),
    };
  },
  meyhane: (g, e) => {
    g.r(0, 0, W, 46, c("#f0e4cc")).r(0, 22, W, 24, c("#dfe8f0"));
    for (let x = 0; x < W; x += 9) for (let y = 23; y < 46; y += 8) g.r(x, y, 8, 7, c("#f8fbff")).e(x + 4, y + 3.5, 2.4, 2.2, c((x / 9 + y) % 2 ? "#2f6fae" : "#c8433a")).p(x + 3, y + 3, c("#ffffff"));
    g.r(0, 21, W, 2, c("#2f6fae"));
    for (const [i, x] of [14, 50, 86, 122, 156].entries()) g.r(x, 6, 14, 11, c("#5a3a28")).r(x + 1, 7, 12, 9, c(["#7ab8d8", "#e8c080", "#a8c890", "#d89a8a", "#8aa8d8"][i])).l(x + 2, 14, x + 8, 9, c("#fff2d0"));
    for (const x of [30, 90, 150]) {
      g.r(x, 0, 1, 7, c("#5a3a28")).r(x - 4, 7, 9, 3, c("#c8433a"));
      hale(g, x, 14, 26, c("#ffc070"), 0.3);
    }
    doseme(g, 46, "#a86a4a", "#ba7c5a");
    masa(g, 132, 51, "#ffffff", { meze: true, sise: 1 });
    return {
      kisiler: [[GARSON, 100, 54, { dir: 2, pose: "walk", step: 1 }], ...(e.halk[0] ? [[e.halk[0], 114, 60, { dir: 2, pose: "sit" }] as Kisi] : []), ...(e.halk[1] ? [[e.halk[1], 151, 60, { dir: 2, pose: "sit", flip: true }] as Kisi] : []), [e.ben, 34, 67, { dir: 2, pose: "sit" }], ...(e.halk[2] ? [[e.halk[2], 74, 67, { dir: 2, pose: "sit", flip: true }] as Kisi] : [])],
      on: (f) => {
        tepsi(f, 106, 30);
        masa(f, 54, 58, "#ffffff", { meze: true, sise: 1, kadeh: 2 });
      },
    };
  },
  hamam: (g) => {
    g.r(0, 0, W, 44, c("#b8c4c8"));
    for (let x = 0; x < W; x += 16) for (let y = 0; y < 44; y += 9) g.r(x + ((y / 9) % 2) * 8, y, 15, 8, c((x + y) % 3 ? "#c8d4d4" : "#d4dedc"));
    for (const x of [18, 74, 130]) {
      g.e(x + 14, 26, 15, 20, c("#8a9aa4")).e(x + 14, 27, 12, 17, c("#6a7c8a")).r(x - 1, 28, 30, 16, c("#6a7c8a")).r(x - 1, 28, 3, 16, c("#8a9aa4")).r(x + 26, 28, 3, 16, c("#8a9aa4"));
      g.e(x + 14, 40, 9, 4, c("#f0f0e4")).e(x + 14, 39, 7, 2.6, c("#7ad0e0")).r(x + 13, 31, 3, 4, c("#c9a05a")).r(x + 14, 35, 1, 4, c("#d8f6ff"));
    }
    // the dome's glass eyes
    for (let i = 0; i < 11; i++) g.e(8 + i * 16, 3 + (i % 2) * 4, 2.6, 2, c("#fff6d0"));
    for (const [x, dx] of [[40, 14], [88, 0], [136, -14]] as const) huzme(g, x, 4, 58, 2, 10, c("#fff6d0"), 0.36, dx);
    doseme(g, 44, "#d8dcd4", "#c4cac8", 15);
    g.e(88, 60, 46, 11, c("#9aa8ac")).e(88, 56, 46, 11, c("#eef0e8")).e(82, 54, 30, 6, c("#ffffff"));
    g.r(62, 50, 16, 5, c("#c23a4a")).r(62, 51, 16, 1, c("#ffffff")).r(62, 53, 16, 1, c("#ffffff")).e(108, 53, 5, 2.4, c("#c9a05a")).e(108, 52, 4, 1.6, c("#ffe9b0")).e(96, 55, 4, 2, c("#f4ece0"));
    for (let i = 0; i < 16; i++) hale(g, 10 + hash(i, 5) * 156, 8 + hash(i, 6) * 50, 9 + hash(i, 7) * 9, c("#ffffff"), 0.26);
    return { kisiler: [] };
  },
  sahne: (g, e) => seyirci(g, e, (f) => {
    perde(f, 20, 48, 42, "#b02a3a");
    perde(f, 128, 156, 42, "#b02a3a");
    f.r(48, 6, 80, 36, c("#2a3a6a")).e(110, 14, 6, 6, c("#fff2c0")).r(48, 34, 80, 8, c("#8a5a3a"));
    f.r(60, 26, 22, 3, c("#c9884a")).r(62, 29, 2, 8, c("#8a5a2a")).r(78, 29, 2, 8, c("#8a5a2a")).r(66, 23, 5, 3, c("#fff6e0"));
    huzme(f, 92, 0, 40, 3, 20, c("#fff0c0"), 0.4);
    f.r(18, 0, 140, 5, c("#8a1f30"));
    for (let x = 18; x < 158; x += 10) f.e(x + 5, 5, 5, 3, c("#8a1f30")).r(x, 7, 10, 1, c("#ffd86a"));
  }, [[GARSON, 96, 39, { pose: "talk" }], [YONCA, 112, 39, { dir: 2, pose: "talk", flip: true }]]),
  sinema: (g, e) => seyirci(g, e, (f) => {
    f.r(28, 3, 120, 38, c("#0a0818")).r(31, 6, 114, 32, c("#8ac8e8")).r(31, 26, 114, 12, c("#3a6a9a")).e(122, 15, 6, 6, c("#fff2c0"));
    for (let x = 31; x < 145; x++) f.r(x, 24 - Math.round(Math.sin(x / 11) * 3 + Math.sin(x / 4) * 1.2), 1, 6, c("#4a7a8a"));
    f.r(62, 29, 26, 4, c("#c8433a")).r(66, 25, 14, 4, c("#fff2e0")).r(72, 17, 2, 8, c("#5a3a28")).r(60, 33, 30, 1, c("#d8f0ff"));
    for (let i = 0; i < 9; i++) f.r(31, 7 + i * 4, 114, 1, blend(f.at(40, 7 + i * 4), c("#ffffff"), 0.16));
    for (let y = 0; y < 40; y++) isik(f, 88 - Math.round(y * 1.4), y, Math.round(y * 2.8), 1, c("#dff2ff"), 0.07);
  }, []),
  dugun: (g, e) => {
    g.r(0, 0, W, 46, c("#e8c8d8"));
    for (let x = 0; x < W; x += 22) g.r(x, 0, 2, 46, c("#fff2e0")).e(x + 11, 2, 11, 5, c("#ff8fb8")).e(x + 11, 0, 9, 4, c("#ffc0d8"));
    for (let i = 0; i < 18; i++) g.e(6 + i * 10, 13 + (i % 3) * 3, 3, 3.4, c(["#ff5f8a", "#ffffff", "#ffd86a", "#8ac8ff"][i % 4]));
    ampuller(g, 0, W, 9, "#fff2c0", "#ffd0e0", 8);
    doseme(g, 46, "#c89a6a", "#d8ac7a");
    huzme(g, 88, 0, H, 3, 34, c("#fff6d0"), 0.3);
    masa(g, 16, 52, "#ffffff", { kadeh: 2 });
    masa(g, 162, 52, "#ffffff", { kadeh: 2 });
    const l = e.halk.length ? e.halk : [SAZCI, YONCA];
    return { kisiler: [[SAZCI, 40, 54, { pose: "busk" }], [KLARNET, 134, 54, { pose: "tea" }], [GARSON, 76, 58, { pose: "talk" }], [YONCA, 94, 58, { pose: "talk" }], [l[0], 58, 66, { pose: "walk", step: 1, dir: 2 }], [e.ben, 84, 68, { pose: "talk" }], [l[1 % l.length], 112, 66, { pose: "walk", step: 1, dir: 2, flip: true }]] };
  },
};
IC.turkuevi = (g, e) => {
  const s = IC.bar!(g, e);
  // no counter with bottles here: a divan, cushions, a kilim on the wall and tea
  g.r(92, 0, 84, 50, c("#6a3a2a")).r(98, 4, 72, 30, c("#a8303a"));
  for (let y = 5; y < 33; y++) for (let x = 99; x < 169; x++) {
    const k = (Math.abs(((x - 99) % 18) - 9) + Math.abs(((y - 5) % 14) - 7) * 1.3) | 0;
    g.p(x, y, c(k < 2 ? "#ffd86a" : k < 4 ? "#2a3a6a" : k < 6 ? "#e8d8b8" : k < 7 ? "#2a3a6a" : "#a8303a"));
  }
  g.r(92, 38, 84, 12, c("#8a2f3a")).r(92, 38, 84, 2, c("#c8505a"));
  for (const x of [96, 122, 148]) g.r(x, 32, 18, 7, c("#2a5a6a")).r(x, 32, 18, 1, c("#5aa0b0")).p(x + 9, 35, c("#ffd86a"));
  g.r(92, 50, 84, 20, c("#5e3a28"));
  return { kisiler: s.kisiler.filter(([l]) => l !== GARSON).map(([l, x, y, o]) => (y === 60 ? [l, 134, 52, { pose: "sit" }] : [l, x, y, o]) as Kisi), on: (f) => masa(f, 57, 58, "#c9a05a", { cay: true }) };
};
/** Rows of heads, and what they are looking at. */
function seyirci(g: Pix, e: Ekip, ne: (g: Pix) => void, oyun: Kisi[]): Sahne {
  g.r(0, 0, W, H, c("#1c1030"));
  for (let x = 0; x < W; x += 8) g.r(x, 0, 1, 42, c("#2a1840"));
  ne(g);
  g.r(0, 42, W, 28, c("#160c26"));
  hale(g, 88, 40, 86, c("#ffd8a0"), 0.18);
  return {
    kisiler: oyun,
    on: (f) => {
      const sac = ["#2a1a14", "#5a3a22", "#8a8a94", "#1a1420", "#a86a3a", "#3a2a3a"];
      for (const [k, y] of [46, 55, 65].entries()) {
        for (let x = 6 + (k % 2) * 9, i = 0; x < W; x += 19, i++) {
          const dolu = hash(i, k, e.tohum) < 0.72, ben = k === 1 && i === 4;
          f.r(x - 7, y + 2, 15, 12, c(k === 2 ? "#5a1424" : k ? "#6e1a2c" : "#4a1020")).r(x - 7, y + 2, 15, 1, c("#a8303f"));
          if (dolu || ben) f.e(x + 0.5, y - 2, 4.2, 4.8, c(ben ? "#ffd86a" : sac[(i * 3 + k) % 6])).r(x - 5, y + 2, 12, 3, c(ben ? "#c8a040" : ["#3a4a7a", "#7a3a4a", "#3a6a5a"][(i + k) % 3])).r(x - 1, y - 6, 3, 1, lt(c(ben ? "#ffd86a" : sac[(i * 3 + k) % 6]), 1));
        }
      }
    },
  };
}

// ---- by day: what a kind of place looks like when the street has no drawing of its own for it -------------------------------------------------------------
const agac = (g: Pix, x: number, y: number, k: string): void => {
  const a = c(k);
  g.r(x - 2, y - 20, 4, 20, c("#6a4632")).r(x - 2, y - 20, 1, 20, c("#8a6242")).e(x, y - 28, 17, 12, dk(a, 1.2)).e(x - 3, y - 31, 14, 9, a).e(x - 6, y - 34, 7, 4.6, lt(a, 0.8)).e(x + 7, y - 30, 5, 3.4, lt(a, 0.5));
};
IC.caybahcesi = (g, e) => {
  g.r(0, 0, W, 26, c("#8cd0f4")).r(0, 0, W, 9, c("#6abcec")).r(0, 20, W, 10, c("#3f86b8")).r(0, 27, W, 3, c("#58a0cc"));
  for (let i = 0; i < 14; i++) g.r((i * 37) % W, 21 + (i * 3) % 8, 6, 1, c("#a8dcf0"));
  g.r(0, 30, W, 40, c("#7ab856"));
  for (let i = 0; i < 60; i++) g.p((i * 53) % W, 31 + (i * 17) % 38, c(i % 3 ? "#5f9c44" : "#a4d478"));
  g.r(0, 29, W, 1, c("#e8e0cc"));
  for (let x = 4; x < W; x += 12) g.r(x, 25, 2, 6, c("#f4ece0"));
  g.r(0, 26, W, 1, c("#f4ece0"));
  agac(g, 26, 48, "#4a9a4a");
  agac(g, 120, 46, "#5aa850");
  for (let x = 30, i = 0; x < 118; x += 9, i++) g.r(x, 13 + Math.round(Math.sin((i / 10) * Math.PI) * 4), 2, 3, c(i % 2 ? "#ffd86a" : "#ff8f6a"));
  masa(g, 150, 45, "#c8433a", { cay: true });
  const l = e.halk;
  return {
    kisiler: [[GARSON, 92, 52, { pose: "walk", step: 1, dir: 2 }], ...(l[0] ? [[l[0], 133, 55, { dir: 2, pose: "sit" }] as Kisi] : []), ...(l[1] ? [[l[1], 167, 55, { dir: 2, pose: "sit", flip: true }] as Kisi] : []), [e.ben, 46, 67, { dir: 2, pose: "sit" }], ...(l[2] ? [[l[2], 86, 67, { dir: 2, pose: "sit", flip: true }] as Kisi] : [])],
    on: (f) => {
      tepsi(f, 98, 28);
      masa(f, 66, 58, "#ffffff", { cay: true });
    },
  };
};
/** A stall: its awning, its boards, and heaps of whatever is on it. */
function tezgah(g: Pix, x: number, y: number, w: number, tente: [string, string], yigin: string[], buz = false): void {
  g.r(x + 1, y - 26, 2, 36, c("#6a4a34")).r(x + w - 3, y - 26, 2, 36, c("#6a4a34"));
  for (let i = 0, k = x - 2; k < x + w + 2; k += 8, i++) g.r(k, y - 32, Math.min(8, x + w + 2 - k), 7, c(tente[i % 2])).e(k + 4, y - 25, 4, 2.4, c(tente[i % 2]));
  g.r(x - 2, y - 32, w + 4, 1, lt(c(tente[0]), 1.4)).r(x, y - 4, w, 14, c("#9a6a44")).r(x, y - 4, w, 1, c("#d0a070")).r(x, y + 3, w, 1, c("#6a4630"));
  if (buz) g.r(x + 2, y - 8, w - 4, 5, c("#dff2fa")).r(x + 2, y - 8, w - 4, 1, c("#ffffff"));
  yigin.forEach((k, i) => {
    const m = x + 7 + i * ((w - 12) / Math.max(1, yigin.length - 1)), a = c(k);
    if (buz) for (let j = 0; j < 3; j++) g.e(m, y - 9 + j * 2, 5, 1.4, a).e(m - 1, y - 9.4 + j * 2, 3, 0.7, lt(a, 1.2)).p(m + 4, y - 9 + j * 2, c("#1a1020"));
    else for (const [dx, dy] of [[-4, -5], [0, -5], [4, -5], [-2, -8], [2, -8], [0, -10]]) g.e(m + dx, y + dy, 2.4, 2.2, a).p(Math.round(m + dx) - 1, y + dy - 1, lt(a, 1.6));
  });
}
IC.pazar = (g, e) => {
  g.r(0, 0, W, 34, c("#a8d8ee")).r(0, 0, W, 4, c("#c8433a"));
  for (let x = 0; x < W; x += 24) g.r(x, 0, 12, 5, c("#fff2e0")).e(x + 6, 5, 6, 3, c("#fff2e0")).e(x + 18, 5, 6, 3, c("#c8433a"));
  for (let x = 0, i = 0; x < W; x += 22, i++) g.r(x, 12 + (i * 5) % 9, 21, 24, c(["#d8b0a0", "#b8c0d8", "#d8c89a"][i % 3]));
  doseme(g, 34, "#b8a898", "#a89684");
  tezgah(g, 6, 44, 50, ["#3f8a4a", "#fff2e0"], ["#e2403a", "#ff9a2e", "#8fc43a", "#7a3a8a"]);
  tezgah(g, 118, 44, 50, ["#2f6fae", "#fff2e0"], ["#ffd23f", "#5fae4a", "#e8e0c8", "#e2506a"]);
  tezgah(g, 62, 42, 50, ["#c8433a", "#fff2e0"], ["#c98a4a", "#f4ece0", "#a02f3f"]);
  const l = e.halk;
  return { kisiler: [...(l[0] ? [[l[0], 28, 66, { dir: 1, pose: "idle" }] as Kisi] : []), [e.ben, 78, 68, { dir: 2, pose: "carry" }], ...(l[1] ? [[l[1], 146, 66, { dir: 1, pose: "idle" }] as Kisi] : []), ...(l[2] ? [[l[2], 110, 65, { dir: 2, pose: "walk", step: 1, flip: true }] as Kisi] : [])] };
};
IC.hal = (g, e) => {
  g.r(0, 0, W, 40, c("#2a3450"));
  for (let x = 0; x < W; x += 22) g.r(x, 0, 3, 40, c("#4a5678")).r(x + 8, 3, 8, 2, c("#fff6d0"));
  for (let x = 0; x < W; x += 22) hale(g, x + 12, 8, 20, c("#fff0c0"), 0.24);
  g.r(104, 10, 72, 34, c("#c8433a")).r(104, 10, 72, 3, c("#e87a5a")).r(108, 15, 64, 25, c("#1c1428"));
  doseme(g, 40, "#6a6a78", "#5c5c6a");
  g.e(118, 46, 6, 6, c("#1a1420")).e(118, 46, 2.4, 2.4, c("#8a8a9a")).e(164, 46, 6, 6, c("#1a1420")).e(164, 46, 2.4, 2.4, c("#8a8a9a"));
  const kasa = (x: number, y: number, k: string): void => {
    g.r(x, y, 15, 8, c("#a8764a")).r(x, y, 15, 1, c("#d8a874")).r(x, y + 4, 15, 1, c("#7a5230"));
    for (let i = 0; i < 4; i++) g.e(x + 2.5 + i * 3.4, y - 0.5, 2, 1.8, c(k));
  };
  for (const [x, y, k] of [[6, 46, "#ff9a2e"], [22, 46, "#ff9a2e"], [6, 37, "#ff9a2e"], [22, 37, "#e2403a"], [14, 28, "#8fc43a"], [44, 47, "#ffd23f"], [112, 31, "#8fc43a"], [128, 31, "#e2403a"], [144, 31, "#ff9a2e"], [120, 22, "#ffd23f"], [136, 22, "#8fc43a"]] as const) kasa(x, y, k);
  return { kisiler: [...(e.halk[0] ? [[e.halk[0], 74, 58, { dir: 2, pose: "carry", flip: true }] as Kisi] : []), [e.ben, 92, 68, { dir: 2, pose: "carry", flip: true }], [GARSON, 40, 66, { pose: "talk" }]] };
};
IC.balik = (g, e) => {
  g.r(0, 0, W, 36, c("#7ac0d8"));
  for (let x = 0; x < W; x += 9) for (let y = 0; y < 36; y += 7) g.r(x, y, 8, 6, c((x + y) % 2 ? "#a8dcea" : "#98d0e2"));
  for (const x of [30, 88, 146]) {
    g.r(x, 0, 1, 5, c("#2a3a5a")).e(x + 0.5, 7, 5, 2.4, c("#e8433a")).e(x + 0.5, 9, 2, 1.4, c("#fff6d0"));
    hale(g, x, 16, 24, c("#fff0b0"), 0.3);
  }
  doseme(g, 36, "#8a98a8", "#7a8898");
  tezgah(g, 6, 46, 72, ["#2f6fae", "#ffffff"], ["#a8b8c8", "#c8d0dc", "#8a9ab0", "#e8a08a"], true);
  tezgah(g, 98, 46, 72, ["#e0303a", "#ffffff"], ["#c8d0dc", "#8ab0c8", "#a8b8c8", "#f0b8a0"], true);
  return { kisiler: [...(e.halk[0] ? [[e.halk[0], 142, 67, { dir: 1, pose: "idle" }] as Kisi] : []), [e.ben, 74, 68, { dir: 1, pose: "idle" }], ...(e.halk[1] ? [[e.halk[1], 30, 66, { dir: 1, pose: "idle" }] as Kisi] : [])] };
};
IC.muze = (g, e) => {
  g.r(0, 0, W, 46, c("#d8c8a8"));
  for (const x of [0, 58, 116, 174]) g.r(x - 4, 0, 9, 46, c("#b8a480")).r(x - 4, 0, 2, 46, c("#e8dcc0")).r(x - 6, 0, 13, 4, c("#a08c68")).r(x - 6, 42, 13, 4, c("#a08c68"));
  doseme(g, 46, "#a87a5a", "#ba8c6a", 17);
  // a disc of rays, a jar, a broken king
  g.r(18, 44, 24, 12, c("#8a7a60")).r(18, 44, 24, 2, c("#c8b890")).e(30, 28, 11, 11, c("#a8782f")).e(30, 28, 8, 8, c("#d8c8a8")).e(30, 28, 3, 3, c("#c8963f"));
  for (let a = 0; a < 6.28; a += 0.785) g.l(30 + Math.cos(a) * 3, 28 + Math.sin(a) * 3, 30 + Math.cos(a) * 9, 28 + Math.sin(a) * 9, c("#c8963f"));
  g.r(29, 38, 3, 6, c("#a8782f"));
  g.r(76, 44, 24, 12, c("#8a7a60")).r(76, 44, 24, 2, c("#c8b890")).e(88, 33, 8, 10, c("#b8603a")).r(84, 21, 8, 4, c("#b8603a")).r(83, 20, 10, 2, c("#d8825a")).r(81, 31, 15, 2, c("#3a2430")).r(81, 35, 15, 1, c("#f0d8b0"));
  g.r(134, 44, 26, 12, c("#8a7a60")).r(134, 44, 26, 2, c("#c8b890")).r(140, 26, 14, 18, c("#c8c4bc")).e(147, 20, 6, 7, c("#d8d4cc")).r(142, 22, 10, 6, c("#b8b0a4")).r(139, 14, 16, 3, c("#a8a298")).p(145, 19, c("#6a6460")).p(149, 19, c("#6a6460")).r(152, 28, 3, 7, c("#d8c8a8"));
  for (const x of [30, 88, 147]) huzme(g, x, 0, 46, 2, 14, c("#fff2c0"), 0.34);
  return { kisiler: [...(e.halk[0] ? [[e.halk[0], 128, 64, { dir: 1, pose: "idle" }] as Kisi] : []), [e.ben, 62, 68, { dir: 1, pose: "idle" }]] };
};
/** A room with a counter, a kettle, and people who come every day. */
const salon = (duvar: string, ortu: string, boru = false) => (g: Pix, e: Ekip): Sahne => {
  g.r(0, 0, W, 46, c(duvar)).r(0, 30, W, 16, dk(c(duvar), 1.1)).r(0, 30, W, 1, lt(c(duvar), 1));
  for (const x of [10, 44]) g.r(x, 5, 24, 20, c("#f4ece0")).r(x + 1, 6, 22, 18, c("#9ad0ea")).r(x + 12, 6, 1, 18, c("#f4ece0")).r(x + 1, 15, 22, 1, c("#f4ece0"));
  g.r(82, 6, 16, 14, c("#5a3a28")).r(83, 7, 14, 12, c("#e8d8b8")).e(90, 13, 5, 5, c("#ffffff")).l(90, 13, 90, 9, c("#1a1020")).l(90, 13, 93, 14, c("#1a1020"));
  g.r(112, 18, 60, 2, c("#8a5a3a"));
  for (let i = 0; i < 9; i++) g.r(115 + i * 6, 13, 3, 5, c(i % 2 ? "#ffffff" : "#e2506a")).p(115 + i * 6, 13, c("#fff2d0"));
  doseme(g, 46, "#a8785a", "#b88a68");
  g.r(108, 34, 68, 16, c("#8a5236")).r(108, 32, 68, 3, c("#d09a64")).e(128, 26, 6, 7, c("#c8c8d8")).r(125, 17, 7, 4, c("#a8a8bc")).r(133, 27, 4, 2, c("#a8a8bc")).e(126, 24, 2, 3, c("#ffffff"));
  const l = e.halk;
  return {
    kisiler: [[GARSON, 152, 38, { pose: "work" }], ...(l[0] ? [[l[0], 76, 66, { dir: 2, pose: "sit", flip: true }] as Kisi] : []), ...(l[1] ? [[l[1], 150, 64, { pose: "tea" }] as Kisi] : []), [e.ben, 36, 67, { dir: 2, pose: "sit" }]],
    on: (f) => {
      masa(f, 56, 58, ortu, { cay: true });
      if (boru) f.r(96, 40, 4, 20, c("#c9a05a")).e(98, 62, 6, 5, c("#3f7ab8")).e(98, 60, 4, 2, c("#8ac0e8")).r(94, 36, 8, 4, c("#8a4a2a")).r(96, 34, 4, 2, c("#ff7a3a")).l(98, 52, 82, 50, c("#a02f3f")).l(82, 50, 78, 44, c("#a02f3f"));
    },
  };
};
IC.dernek = salon("#8ab0a0", "#3f7a5a");
IC.gazoz = salon("#e8b0c0", "#ffffff");
IC.lezzet = salon("#f0c890", "#c8433a");
IC.nargile = salon("#7a5a8a", "#c9a05a", true);
IC.atolye = (g, e) => {
  g.r(0, 0, W, 44, c("#8a6a52"));
  for (let x = 0; x < W; x += 13) g.r(x, 0, 1, 44, c("#745642"));
  g.r(8, 4, 92, 24, c("#6a4c3a")).r(8, 4, 92, 1, c("#a88468"));
  for (let i = 0; i < 9; i++) g.r(14 + i * 10, 7, 2, 9 + (i % 3) * 3, c("#c8a070")).r(12 + i * 10, 15 + (i % 3) * 3, 6, 4, c(["#c8c8d8", "#a8a8bc", "#d8b04a"][i % 3]));
  g.r(114, 6, 50, 26, c("#9ad0ea")).r(114, 6, 50, 1, c("#f4ece0")).r(138, 6, 2, 26, c("#f4ece0")).r(112, 32, 54, 2, c("#c8a070"));
  doseme(g, 44, "#9a7a5a", "#8a6a4c");
  g.r(58, 44, 72, 5, c("#c89060")).r(58, 44, 72, 1, c("#f0c090")).r(62, 49, 5, 17, c("#8a5a3a")).r(121, 49, 5, 17, c("#8a5a3a")).r(74, 38, 16, 6, c("#a8a8bc")).r(72, 40, 20, 2, c("#6a6a80")).e(108, 41, 7, 4, c("#d8a040")).e(108, 40, 5, 2.4, c("#ffd880"));
  for (let i = 0; i < 24; i++) g.p(50 + (i * 31) % 90, 62 + (i * 7) % 7, c("#f0c890"));
  huzme(g, 140, 8, 66, 12, 26, c("#fff6d0"), 0.2, -40);
  return { kisiler: [[SAZCI, 96, 43, { pose: "work" }], [e.ben, 40, 67, { dir: 2, pose: "idle" }], ...(e.halk[0] ? [[e.halk[0], 148, 66, { dir: 2, pose: "idle", flip: true }] as Kisi] : [])] };
};
IC.sanayi = (g, e) => {
  g.r(0, 0, W, 44, c("#5a6478"));
  for (let y = 0; y < 44; y += 6) g.r(0, y, W, 1, c("#4a5468"));
  g.r(6, 5, 46, 26, c("#3a4258")).r(6, 5, 46, 1, c("#8a94ac"));
  for (let i = 0; i < 7; i++) g.r(10 + i * 6, 8, 2, 8 + (i % 3) * 4, c("#c8c8d8")).e(11 + i * 6, 17 + (i % 3) * 4, 2.4, 2, c("#a8a8bc"));
  for (const [i, x] of [120, 140, 158].entries()) g.e(x, 34, 8, 8, c("#1a1624")).e(x, 34, 4, 4, c(["#8a8a9a", "#c8c8d8", "#8a8a9a"][i])).e(x, 34, 1.6, 1.6, c("#1a1624"));
  doseme(g, 42, "#6e6a72", "#605c66");
  g.e(96, 63, 30, 3, c("#4a4650"));
  // a car with its bonnet up, on a jack
  g.r(62, 40, 74, 14, c("#d8433a")).r(62, 40, 74, 1, c("#ff8a7a")).r(62, 51, 74, 3, c("#8a2028")).r(82, 28, 36, 12, c("#d8433a")).r(82, 28, 36, 1, c("#ff8a7a")).r(85, 30, 14, 9, c("#a8dcf0")).r(101, 30, 14, 9, c("#a8dcf0")).r(132, 42, 4, 4, c("#ffe08a")).l(118, 40, 136, 24, c("#d8433a")).l(118, 39, 136, 23, c("#ff8a7a")).r(120, 38, 14, 3, c("#3a3a4a"));
  for (const x of [78, 120]) g.e(x, 55, 7, 7, c("#1a1624")).e(x, 55, 3, 3, c("#c8c8d8"));
  hale(g, 128, 34, 18, c("#ffe0a0"), 0.3);
  return { kisiler: [[SAZCI, 150, 60, { dir: 2, pose: "work", flip: true }], [e.ben, 46, 67, { dir: 2, pose: "idle" }], ...(e.halk[0] ? [[e.halk[0], 22, 63, { pose: "tea" }] as Kisi] : [])] };
};
IC.kaplica = (g, e) => {
  g.r(0, 0, W, 34, c("#c8a884"));
  for (let y = 0; y < 34; y += 8) for (let x = -((y / 8) % 2) * 9; x < W; x += 18) g.r(x, y, 17, 7, c((x + y) % 5 ? "#d4b692" : "#c09c74"));
  for (const x of [20, 74, 128]) g.r(x, 4, 28, 20, c("#8a6a4c")).r(x + 2, 6, 24, 16, c("#a8dcea")).r(x + 2, 15, 24, 7, c("#6aa86a")).r(x + 13, 6, 2, 16, c("#8a6a4c"));
  g.r(0, 34, W, 36, c("#e8dcc4")).r(8, 40, W - 16, 26, c("#8a7a68")).r(10, 42, W - 20, 23, c("#3fa8b8"));
  for (let i = 0; i < 34; i++) g.r(12 + (i * 41) % (W - 32), 43 + (i * 7) % 20, 7, 1, c(i % 2 ? "#7ad0d8" : "#a8ecf0"));
  // heads above the water, each with a towel on it
  for (const [i, x] of [40, 72, 118, 146].entries()) g.e(x, 53 + (i % 2) * 5, 5, 5.4, c(["#e8b890", "#c88a5a", "#f0c8a0", "#d8a070"][i])).r(x - 5, 46 + (i % 2) * 5, 10, 4, c(["#ffffff", "#e2506a", "#ffd86a", "#ffffff"][i])).p(x - 2, 53 + (i % 2) * 5, c("#2a1a20")).p(x + 1, 53 + (i % 2) * 5, c("#2a1a20")).r(x - 7, 58 + (i % 2) * 5, 14, 1, c("#c8f6f8"));
  for (let i = 0; i < 18; i++) hale(g, 10 + hash(i, 15) * 156, 20 + hash(i, 16) * 40, 10 + hash(i, 17) * 9, c("#ffffff"), 0.24);
  void e;
  return { kisiler: [] };
};
IC.halisaha = (g, e) => {
  g.r(0, 0, W, 30, c("#22305a"));
  for (let x = 0; x < W; x += 6) for (let y = 4; y < 34; y += 6) g.p(x + (y % 12 ? 3 : 0), y, c("#5a6a9a")).p(x + (y % 12 ? 4 : 1), y + 1, c("#5a6a9a"));
  for (const x of [22, 150]) {
    g.r(x, 2, 2, 32, c("#a8b0c8")).r(x - 6, 0, 14, 5, c("#fff6d0"));
    huzme(g, x + 1, 4, 66, 5, 40, c("#fff6d0"), 0.22, x < 88 ? 30 : -30);
  }
  g.r(0, 32, W, 38, c("#3f9a4a"));
  for (let x = 0; x < W; x += 36) g.r(x, 32, 18, 38, c("#4aaa54"));
  g.r(0, 34, W, 1, c("#e8f6e0")).e(88, 52, 20, 9, c("#e8f6e0")).e(88, 52, 19, 8, c("#45a24f")).r(87, 35, 1, 35, c("#e8f6e0"));
  g.r(4, 22, 26, 1, c("#ffffff")).r(4, 22, 1, 18, c("#ffffff")).r(29, 22, 1, 18, c("#ffffff"));
  for (let y = 24; y < 40; y += 3) for (let x = 6; x < 29; x += 3) g.p(x, y, c("#c8d8e8"));
  const l = e.halk.length ? e.halk : [GARSON, SAZCI];
  return { kisiler: [[KLARNET, 18, 44, { pose: "idle" }], [l[0], 60, 54, { dir: 2, pose: "walk", step: 1 }], [l[1 % l.length], 132, 58, { dir: 2, pose: "walk", step: 1, flip: true }], [e.ben, 92, 67, { dir: 2, pose: "walk", step: 1 }]], on: (f) => void f.e(112, 64, 3, 3, c("#ffffff")).p(112, 64, c("#1a1020")).p(110, 63, c("#1a1020")) };
};
IC.hipodrom = (g, e) => {
  g.r(0, 0, W, 24, c("#8cd0f4")).r(0, 20, W, 8, c("#5a9a4a"));
  for (let i = 0; i < 12; i++) g.e(6 + i * 16, 20, 9, 6, c(i % 2 ? "#4a8a44" : "#5fa052"));
  g.r(0, 41, W, 5, c("#5a9a4a"));
  g.r(0, 27, W, 14, c("#c8a070")).r(0, 27, W, 1, c("#ffffff")).r(0, 41, W, 1, c("#ffffff"));
  for (let x = 2; x < W; x += 14) g.r(x, 41, 1, 5, c("#ffffff"));
  // four of them, a neck apart
  for (const [i, x] of [22, 58, 86, 130].entries()) {
    const at = c(["#6a3a22", "#2a1a18", "#a8683a", "#d8c8b8"][i]), y = 30 + (i % 2) * 3;
    g.e(x, y, 8, 3.4, at).l(x + 6, y - 1, x + 11, y - 6, at).l(x + 6, y - 2, x + 11, y - 7, at).e(x + 13, y - 6, 3, 1.6, at).l(x - 7, y - 1, x - 12, y + 1, dk(at, 0.8));
    for (const [a, b] of [[-6, -10], [-3, -1], [5, 9], [7, 12]]) g.l(x + a, y + 2, x + b, y + 8, at);
    g.r(x - 1, y - 9, 5, 5, c(["#ff5f8a", "#ffd23f", "#4a8dff", "#5fae4a"][i])).e(x + 3, y - 11, 2, 2, c("#ffffff"));
  }
  doseme(g, 46, "#a8a0b0", "#98909f");
  const l = e.halk;
  return { kisiler: [...(l[0] ? [[l[0], 34, 66, { dir: 1, pose: "talk" }] as Kisi] : []), [e.ben, 82, 68, { dir: 1, pose: "talk" }], ...(l[1] ? [[l[1], 128, 66, { dir: 1, pose: "idle" }] as Kisi] : [])] };
};
/** The coffee house where things are settled: green baize, a stove, a clock that is ten minutes fast, and a chair nobody offers one. */
IC.racon = (g, e) => {
  g.r(0, 0, W, 46, c("#5a7a5e")).r(0, 26, W, 20, c("#6a4a34"));
  for (let x = 0; x < W; x += 11) g.r(x, 27, 1, 19, c("#4e3426"));
  g.r(0, 25, W, 2, c("#8a6244"));
  // pictures of wrestlers and of a team from before anybody here was born, the clock, the shelf of glasses
  for (const [i, x] of [10, 30, 128].entries()) g.r(x, 6, 14, 12, c("#2a1c18")).r(x + 1, 7, 12, 10, c("#d8c8a4")).e(x + 5, 11, 2, 2, c("#8a6a50")).e(x + 9, 11, 2, 2, c("#8a6a50")).r(x + 3, 13, 8, 4, c(["#a83a3a", "#3a5a8a", "#5a5a5a"][i]));
  g.e(62, 12, 7, 7, c("#2a1c18")).e(62, 12, 6, 6, c("#fff6e4")).l(62, 12, 62, 8, c("#2a1c18")).l(62, 12, 65, 13, c("#2a1c18"));
  g.r(84, 8, 34, 2, c("#8a6244")).r(84, 18, 34, 2, c("#8a6244"));
  for (let i = 0; i < 8; i++) g.r(86 + i * 4, 5, 2, 3, c("#e8f6ff")).r(86 + i * 4, 15, 2, 3, c(i % 3 ? "#e8f6ff" : "#c8542f"));
  // the stove and its pipe
  g.r(158, 0, 3, 26, c("#3a3a46")).r(150, 26, 18, 20, c("#2e2e3a")).r(152, 32, 14, 7, c("#ff7a2a")).r(154, 34, 10, 4, c("#ffd86a")).e(159, 24, 6, 3, c("#c8963c")).r(156, 20, 7, 4, c("#c8963c"));
  hale(g, 159, 35, 26, c("#ff9a4a"), 0.26);
  doseme(g, 46, "#8a7a6a", "#7a6a5c");
  g.r(87, 0, 1, 10, c("#2a1c18")).r(80, 10, 15, 3, c("#3f7a4a"));
  huzme(g, 87, 12, 62, 8, 42, c("#ffe6a8"), 0.3);
  // smoke of tea
  for (let i = 0; i < 6; i++) hale(g, 50 + i * 16, 18 + (i % 3) * 5, 12, c("#e8e0d0"), 0.1);
  const l = e.halk, usta = kisi([2, 5, 1, 1, 1, 2, 33]), genc = kisi([1, 0, 0, 3, 1, 2, 16]);
  return {
    kisiler: [[GARSON, 118, 48, { pose: "work" }], [l[0] ?? usta, 62, 60, { dir: 1, pose: "sit" }], [l[1] ?? genc, 112, 60, { dir: 2, pose: "sit", flip: true }], [e.ben, 22, 67, { dir: 1, pose: "idle" }]],
    on: (f) => {
      f.r(74, 54, 27, 3, c("#2f7a4a")).r(74, 57, 27, 1, c("#1f5a34")).r(77, 58, 2, 9, c("#5a3a28")).r(96, 58, 2, 9, c("#5a3a28"));
      for (const x of [78, 92]) f.e(x, 54, 3, 1.2, c("#ffffff")).r(x - 1, 50, 2, 4, c("#b8421f"));
      f.r(84, 53, 4, 1, c("#fff6e4")).r(87, 52, 3, 1, c("#fff6e4")).r(40, 57, 8, 2, c("#6a4a34")).r(41, 59, 1, 8, c("#6a4a34")).r(46, 59, 1, 8, c("#6a4a34"));
    },
  };
};
/** Under the vaults: a lane of counters, brass, cloth, a hundred lamps. */
IC.carsi = (g, e) => {
  g.r(0, 0, W, H, c("#e8c890"));
  // the vaults, one behind another
  for (let k = 0; k < 4; k++) {
    const m = 88, r = 88 - k * 20, y = 46 - k * 3, ink = blend(c("#c8885a"), c("#fff0c8"), k * 0.2);
    for (let x = m - r; x < m + r; x++) {
      const u = (x - m) / r, h = Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * (44 - k * 5));
      if (Math.abs(u) > 0.86 || h < 44 - k * 5 - 4) g.r(x, y - h, 1, 3, dk(ink, 0.8));
      g.r(x, y - h + 3, 1, h + 24, k === 3 ? c("#fff6dc") : blend(ink, c("#f4d8a0"), 0.3));
    }
  }
  for (const [x0, x1, k] of [[0, 50, 1], [126, W, -1]] as const) {
    g.r(x0, 14, x1 - x0, 40, c("#7a4a30")).r(x0, 12, x1 - x0, 3, c("#c8963c"));
    for (let i = 0; i < 4; i++) {
      // cloth hung out, brass on the shelf
      const x = x0 + 3 + i * 12;
      g.r(x, 16, 10, 20, c(["#c23a5a", "#2f8f94", "#e0a030", "#5a4a9a"][(i + (k > 0 ? 0 : 2)) % 4])).r(x, 18, 10, 1, c("#fff0c8")).r(x + 2, 22, 6, 1, c("#ffe08a")).r(x + 2, 28, 6, 1, c("#ffe08a")).r(x, 35, 10, 1, c("#fff0c8"));
      g.e(x + 4, 43, 4, 3, c("#d8963c")).r(x + 3, 38, 3, 3, c("#d8963c")).p(x + 3, 42, c("#ffe9a8"));
    }
    g.r(x0, 47, x1 - x0, 9, c("#8a5a3a")).r(x0, 46, x1 - x0, 2, c("#c9884a"));
  }
  for (let i = 0; i < 13; i++) {
    const x = 8 + i * 13, y = 4 + ((i * 5) % 7), k = c(["#ff7a5a", "#4fc8d8", "#ffd86a", "#b87aff"][i % 4]);
    g.r(x, 0, 1, y, c("#5a3a28")).e(x, y + 3, 3, 3.4, k).p(x - 1, y + 2, c("#ffffff"));
    hale(g, x, y + 3, 10, k, 0.26);
  }
  for (let y = 56; y < H; y += 5) for (let x = (y % 2) * 7; x < W; x += 15) g.r(x, y, 14, 4, c("#d8b888")).r(x, y + 4, 14, 1, c("#b8986a"));
  const l = e.halk, usta = kisi([2, 6, 1, 5, 1, 2, 5]);
  return { kisiler: [[usta, 34, 58, { dir: 1, pose: "talk" }], ...(l[0] ? [[l[0], 118, 60, { dir: 2, pose: "walk", step: 1, flip: true }] as Kisi] : []), [e.ben, 62, 67, { dir: 2, pose: "idle", flip: true }]] };
};
/** From the rail of the upper deck: a shore that goes by, a gull that does not. */
IC.vapurturu = (g, e) => {
  if (roomCity() === "varsova") {
    // Looking back towards the castle above the Vistula. A tram is crossing the low bridge.
    for (let y = 0; y < 34; y++) g.r(0, y, W, 1, blend(c("#63abe0"), c("#ffe8be"), y / 36));
    g.r(0, 30, W, 9, c("#55735f")).r(0, 39, W, 14, c("#558e92"));
    distant(g, "rynek", 6, 31, 6);
    distant(g, "zamek", 45, 29, 7);
    for (let i = 0; i < 45; i++) {
      const x = (i * 37) % W;
      g.e(x, 33 + (i % 3), 4, 2 + (i % 4), c(i % 2 ? "#397252" : "#70984e"));
      g.r(x, 39 + i % 14, 3, 1, c(i % 2 ? "#70b9ba" : "#3d838b"));
    }
    for (let x = 99; x < W; x += 27) g.r(x, 22, 5, 17, c("#988780")).r(x - 1, 21, 7, 3, c("#5a5963")).r(x, 12, 1, 8, c("#535462"));
    g.r(86, 20, 90, 3, c("#58706e")).r(86, 19, 90, 1, c("#d5dbd3")).r(99, 13, 77, 1, c("#697084"));
    for (const x of [120, 135]) {
      g.r(x, 14, 14, 5, c("#ffd243")).r(x, 18, 14, 1, c("#c62846"));
      for (let u = 1; u < 13; u += 4) g.r(x + u, 15, 3, 2, c("#41354d"));
    }
  } else {
    // the bridge, the hills, the houses on the water
    g.r(0, 34, W, 3, c("#4f8a56"));
    for (let y = 0; y < 34; y++) g.r(0, y, W, 1, blend(c("#5ab4ec"), c("#ffd8a8"), y / 38));
    for (let x = 0; x < W; x++) {
      const u = (x - 88) / 88;
      g.p(x, Math.round(6 + u * u * 10), c("#8a94b0")).p(x, 17, c("#6a7490")).p(x, 18, c("#6a7490"));
      if (x % 5 === 0) g.r(x, Math.round(6 + u * u * 10), 1, 17 - Math.round(6 + u * u * 10), c("#a8b0c8"));
    }
    for (const x of [12, 160]) g.r(x, 2, 4, 28, c("#7a84a0")).r(x, 2, 1, 28, c("#9aa4c0"));
    for (let x = 0; x < W; x++) g.r(x, 26 - Math.round(4 * Math.sin(x / 17 + 1) + 2 * Math.sin(x / 7)), 1, 12, c("#4f8a56")).p(x, 26 - Math.round(4 * Math.sin(x / 17 + 1) + 2 * Math.sin(x / 7)), c("#6aa86a"));
    for (let i = 0; i < 9; i++) {
      const x = 4 + i * 19, h = 7 + ((i * 7) % 4), k = c(["#c8483a", "#f4e8d8", "#e8c878", "#a8c8d8", "#e8a8a0"][i % 5]);
      g.r(x, 36 - h, 14, h, k).r(x - 1, 34 - h, 16, 2, c("#8a4a38"));
      for (let j = 0; j < 4; j++) g.r(x + 1 + j * 3, 38 - h, 2, 3, c("#3a4a6a"));
      g.r(x, 36, 14, 1, c("#e8dcc8"));
    }
    g.r(0, 37, W, 16, c("#2f7fa8"));
    for (let i = 0; i < 40; i++) g.r((i * 31) % W, 38 + (i * 7) % 14, 4 + (i % 4), 1, c(i % 3 ? "#4a9ac0" : "#bfe8f4"));
  }
  // the gull, and what it is after
  g.l(108, 12, 112, 15, c("#ffffff")).l(112, 15, 117, 11, c("#ffffff")).e(112, 16, 3, 1.4, c("#f4f4ff")).p(115, 16, c("#ffb03a")).p(104, 18, c("#c98a4a"));
  doseme(g, 53, "#c89a6a", "#b0845a");
  g.r(0, 44, W, 2, c("#f4f0e6")).r(0, 50, W, 2, c("#f4f0e6"));
  for (let x = 6; x < W; x += 16) g.r(x, 44, 2, 12, c("#f4f0e6"));
  g.e(150, 48, 7, 7, c("#ff7a3a")).e(150, 48, 4, 4, c("#c89a6a")).r(149, 41, 3, 3, c("#ffffff")).r(149, 52, 3, 3, c("#ffffff"));
  const l = e.halk;
  return { kisiler: [...(l[0] ? [[l[0], 122, 66, { dir: 1, pose: "talk" }] as Kisi] : []), [e.ben, 62, 67, { dir: 1, pose: "talk" }], ...(l[1] ? [[l[1], 24, 66, { dir: 1, pose: "idle" }] as Kisi] : [])] };
};
/** A view from the carriage through a fringed canopy. */
IC.fayton = (g, e) => {
  const at = e.devir !== "elektrik";
  for (let y = 0; y < 34; y++) g.r(0, y, W, 1, blend(c("#52b0ea"), c("#ffe6c0"), y / 40));
  if (roomCity() === "varsova") {
    // The old square through the opening below the carriage canopy.
    g.r(0, 7, W, 32, c("#99caeb")).r(0, 39, W, 31, c("#ad938a"));
    for (let y = 40; y < H; y += 4) for (let x = y % 8; x < W; x += 9) g.r(x, y, 8, 3, c((x + y) % 3 ? "#d5ba9d" : "#bda48f"));
    distant(g, "rynek", 0, 43, 4);
    distant(g, "zamek", 103, 43, 5);
    distant(g, "kolumna", 63, 48, 3);
  } else {
    // the sea between the pines, the other shore on it
    g.r(0, 27, W, 8, c("#2f8fb4"));
    for (let i = 0; i < 24; i++) g.r((i * 23) % W, 28 + (i * 5) % 7, 4, 1, c("#8fd4e4"));
    for (let x = 96; x < W; x += 6) g.r(x, 25 - (x % 5), 5, 3 + (x % 5), c("#9ab0cc"));
    // the ground and the road that goes up between them
    for (let y = 34; y < H; y++) {
      const v = (y - 34) / 36, sol = Math.round(82 - v * 62), sag = Math.round(94 + v * 62);
      g.r(0, y, W, 1, c(y % 3 ? "#7aa84a" : "#86b454")).r(sol, y, sag - sol, 1, c(y % 5 ? "#d2b48c" : "#c4a47c"));
      g.r(sol, y, 1 + Math.round(v * 3), 1, c("#f0e2c8")).r(sag - Math.round(v * 3), y, 1 + Math.round(v * 3), 1, c("#f0e2c8"));
    }
    // a wooden house with a tower on the left, bougainvillea over its wall
    g.r(4, 10, 44, 30, c("#f6ead6")).r(4, 9, 44, 2, c("#8a4a38")).r(12, 0, 14, 11, c("#fff4e2")).r(10, 0, 18, 1, c("#8a4a38"));
    for (let y = 13; y < 40; y += 3) g.r(4, y, 44, 1, c("#e4d2b8"));
    for (const [x, y] of [[8, 15], [18, 15], [28, 15], [38, 15], [8, 27], [38, 27], [16, 3]] as const) g.r(x - 1, y - 1, 8, 9, c("#3f7f6a")).r(x + 1, y, 4, 7, c("#5a90b0"));
    g.r(21, 27, 10, 13, c("#7a4a30")).r(20, 26, 12, 1, c("#8a4a38"));
    for (let i = 0; i < 40; i++) g.e(2 + (i * 7) % 50, 36 + (i * 11) % 9, 2.4, 2, c(["#d8408a", "#f05aa0", "#4f8a3f"][i % 3]));
    // stone pines on the right
    for (const [x, y, r] of [[128, 14, 13], [158, 9, 17], [112, 22, 8]] as const) {
      g.r(x - 1, y, 3, 40 - y, c("#7a4a34")).e(x, y, r, r * 0.46, c("#3f7a44")).e(x - 2, y - 2, r * 0.72, r * 0.26, c("#5f9c50"));
    }
  }
  if (at) {
    // the horse: a back, a neck, two ears that listen
    const doru = c("#8a4a2c"), acik = c("#a4603a"), yele = c("#2e1a1c");
    g.r(80, 48, 4, 20, dk(doru, 1)).r(94, 48, 4, 20, dk(doru, 1)).e(89, 45, 12, 10, doru).e(87, 42, 9, 6, acik).e(89, 34, 6, 8, doru).r(86, 27, 7, 9, doru).r(88, 24, 3, 14, yele);
    g.r(84, 23, 2, 5, doru).r(93, 23, 2, 5, doru).r(88, 50, 3, 15, yele).r(87, 63, 5, 4, yele).r(77, 40, 24, 2, c("#c8323a")).r(88, 20, 3, 4, c("#c8323a")).p(89, 26, c("#3b9ae0"));
    g.l(78, 41, 60, 69, c("#4a2a20")).l(100, 41, 118, 69, c("#4a2a20"));
    g.r(64, 58, 3, 12, c("#6b4636")).r(111, 58, 3, 12, c("#6b4636"));
  } else {
    g.r(0, 56, W, 14, c("#e8ece6")).r(0, 55, W, 2, c("#2fae7a")).r(20, 59, 26, 7, c("#22303a")).r(22, 60, 14, 2, c("#4fe0a0")).e(60, 60, 10, 7, c("#2a3038")).e(60, 60, 7, 4.6, c("#e8ece6")).r(52, 59, 17, 2, c("#2a3038"));
  }
  return {
    kisiler: [],
    // the roof is nearer than anybody
    on: (f) => {
      f.r(0, 0, W, 3, c(at ? "#fff0d0" : "#f4f6f0"));
      if (at) for (let x = 0; x < W; x += 6) f.r(x, 3, 6, 3, c((x / 6) % 2 ? "#c8323a" : "#ffc93f")).e(x + 3, 6, 2.4, 2, c((x / 6) % 2 ? "#c8323a" : "#ffc93f"));
      for (const x of [2, 171]) f.r(x, 0, 3, H, c(at ? "#ffc93f" : "#a9b4cc"));
    },
  };
};
/** The colours of whoever plays here (world/play/semtoyun.ts tells their names). */
const FORMA: Record<string, [string, string]> = { besiktas: ["#1c1c26", "#f8f8ff"], kadikoy: ["#ffd23f", "#23407f"], karagumruk: ["#c8233a", "#1c1c26"] };
IC.tribun = (g, e) => {
  const [a, b] = (FORMA[HERE.id] ?? ["#7a3a9a", "#ff8a3a"]).map(c);
  g.r(0, 0, W, 20, c("#1a2450"));
  for (const x of [20, 156]) {
    g.r(x, 0, 2, 20, c("#8a94b8")).r(x - 7, 0, 16, 5, c("#fff6d0"));
    huzme(g, x + 1, 4, 50, 5, 46, c("#fff6d0"), 0.24, x < 88 ? 36 : -36);
  }
  // the stand across the field, as many heads as it holds
  for (let y = 8; y < 21; y += 2) for (let x = 0; x < W; x += 2) g.r(x, y, 2, 2, hash(x, y, e.tohum) < 0.45 ? a : hash(x, y, 7) < 0.6 ? b : c("#d8a888"));
  g.r(0, 20, W, 24, c("#3f9a4a"));
  for (let x = 0; x < W; x += 24) g.r(x, 20, 12, 24, c("#4aaa54"));
  g.r(0, 21, W, 1, c("#e8f6e0")).r(87, 21, 1, 23, c("#e8f6e0")).e(87, 32, 14, 7, c("#e8f6e0")).e(87, 32, 13, 6, c("#45a24f"));
  for (const [x, y, k] of [[34, 28, 0], [58, 36, 0], [80, 30, 0], [112, 27, 1], [128, 37, 1], [70, 40, 1]] as const) g.r(x, y, 2, 3, k ? c("#3fae8a") : a).r(x, y - 2, 2, 2, c("#d8a888")).r(x, y + 3, 2, 1, k ? c("#ffffff") : b);
  g.p(92, 33, c("#ffffff"));
  // one's own steps: backs, scarves held up
  g.r(0, 44, W, 26, c("#6a6a7c"));
  for (let y = 48; y < H; y += 7) g.r(0, y, W, 1, c("#55556a"));
  for (let i = 0; i < 16; i++) {
    const x = 2 + i * 11, y = 47 + (i % 2) * 3;
    g.e(x + 3, y, 3, 3, c(["#2a1a18", "#5a3a28", "#8a6a4a"][i % 3])).r(x, y + 3, 7, 6, i % 3 ? a : b);
    if (i % 3 === 1) for (let k = 0; k < 14; k++) g.r(x - 4 + k, y - 7, 1, 3, (k >> 1) % 2 ? a : b);
  }
  const l = e.halk;
  return { kisiler: [...(l[0] ? [[l[0], 40, 69, { dir: 1, pose: "talk" }] as Kisi] : []), [e.ben, 88, 70, { dir: 2, pose: "talk" }], ...(l[1] ? [[l[1], 134, 69, { dir: 1, pose: "talk" }] as Kisi] : [])] };
};
/** Where the street's own drawing says it better, if there is one. */
const DISARIDA = new Set<Tur>(["caybahcesi", "pazar", "hal", "balik", "muze", "dernek", "gazoz", "lezzet", "nargile", "atolye", "sanayi", "turkuevi", "kaplica", "halisaha", "hipodrom"]);

// ---- out of doors ---------------------------------------------------------------------------------------------------------------------------------------
type Saat = "gun" | "aksam" | "gece";
export const saatOf = (tod: number): Saat => (tod < 360 || tod >= 1230 ? "gece" : tod < 470 || tod >= 1080 ? "aksam" : "gun");
const GOK: Record<Saat, [string, string, string]> = { gun: ["#58b0ea", "#8cd0f4", "#d0eef6"], aksam: ["#4a2a80", "#c84a7a", "#ffb464"], gece: ["#120a2c", "#261850", "#44287a"] };
const SUDA = new Set<Tur>(["sandal", "balik", "kaplica", "vapurturu"]), CIMDE = new Set<Tur>(["koru", "bisiklet", "okulbahcesi", "halisaha", "spor", "teleferik"]);
export function disari(g: Pix, e: Ekip, q: Pick<Mekan, "tur" | "yer"> & { yakin?: true; benim?: boolean }, t: Saat): Sahne {
  const [a, b, d] = GOK[t].map(c), karart = (k: string): Ink => (t === "gece" ? blend(c(k), c("#1c1244"), 0.5) : t === "aksam" ? blend(c(k), c("#7a2f68"), 0.24) : c(k));
  for (let y = 0; y < 50; y++) for (let x = 0; x < W; x++) {
    const v = (y / 50) * 2, i = v < 1 ? a : b, j = v < 1 ? b : d;
    g.p(x, y, v % 1 > ((x + y * 2) % 4) / 4 + 0.12 ? j : i);
  }
  if (t === "gece") for (let i = 0; i < 34; i++) g.p((i * 47) % W, (i * 29) % 26, c("#cfc4ff"));
  else g.e(150, t === "aksam" ? 30 : 10, 6, 6, c(t === "aksam" ? "#ffe08a" : "#fff6c0"));
  // the town behind it
  for (let x = 0, i = 0; x < W; i++) {
    const w = 9 + Math.floor(hash(i, e.tohum, 1) * 12), h = 12 + Math.floor(hash(i, e.tohum, 2) * 18), ink = karart(["#8a7aa8", "#a88a9a", "#7a8ab0", "#9a94b4"][i % 4]);
    g.r(x, 50 - h, w, h, ink).r(x, 50 - h, w, 1, lt(ink, 0.7));
    for (let y = 53 - h; y < 47; y += 5) for (let k = 2; k < w - 2; k += 4) g.r(x + k, y, 2, 2, t !== "gun" && hash(x + k, y, e.tohum) < 0.6 ? c("#ffd98a") : dk(ink, 0.8));
    x += w + 1;
  }
  const yer = SUDA.has(q.tur) ? "#3f86a8" : CIMDE.has(q.tur) ? "#6aa84a" : "#c0a08a", z = karart(yer);
  g.r(0, 50, W, 20, z);
  if (SUDA.has(q.tur)) for (let i = 0; i < 26; i++) g.r((i * 37) % W, 51 + (i * 7) % 12, 5, 1, lt(z, 1));
  else for (let y = 52; y < H; y += 5) for (let x = (y % 2) * 6; x < W; x += 13) g.r(x, y, 12, 1, dk(z, 0.35));
  if (SUDA.has(q.tur)) {
    g.r(0, 62, W, 8, karart("#c8b8a8")).r(0, 62, W, 1, karart("#fff2e0"));
  }
  // what stands there on the street, seen from close by
  const L = HERE.look, bina = L?.houses[q.yer], ad = bina?.anit ?? q.yer, ilk = L?.resimler?.[ad], res = ilk && q.benim ? tabelasiz(ilk) : ilk;
  if (q.tur === "sahne" && roomCity() === "varsova" && (ad === "syrenka" || ad === "mural")) {
    if (ad === "syrenka") {
      distant(g, "rynek", 45, 50, 3, t);
      distant(g, ad, 74, 62, 2, t);
    } else distant(g, ad, 65, 55, 3, t);
  } else if (res) {
    // (what is small is gone up to: twice as large)
    const s = resim(res), r = t === "gun" ? s.g : (s.lit ?? s.g), z = q.yakin && r.w <= 92 && r.h <= 42 ? 2 : 1, x0 = Math.round(W / 2 - (r.w * z) / 2) + (z > 1 ? 8 : 0),
      // a name that the upper edge would cut through is let down on to the pavement by as much as it takes
      kes = r.h * z - 61, ust = kes > 0 ? res.ciz.flatMap((k) => (k[0] === "levha" && k[2] * z >= kes - 8 && k[2] * z < kes ? [k[2] * z] : [])).sort((m, n) => m - n)[0] : undefined,
      y0 = -kes + (ust === undefined ? 0 : kes - ust + 1);
    for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) {
      const ink = r.d[y * r.w + x];
      if (ink !== CLEAR && y0 + y * z + z > 0) g.r(x0 + x * z, y0 + y * z, z, z, t === "gece" && !(s.parlak ?? []).some(([px, py, pw, ph]) => x >= px && x < px + pw && y >= py && y < py + ph) ? blend(ink, c("#1c1244"), 0.3) : ink);
    }
    if (t !== "gun") for (const [x, y, rad, renk] of s.projektor ?? []) hale(g, x0 + x * z, y0 + y * z, rad * z, c(renk), 0.2);
  } else if (bina) ev(g, buildingById(q.yer).name, bina, t);
  const l = e.halk;
  return { kisiler: [...(l[0] ? [[l[0], 150, 64, { dir: 2, pose: "talk", flip: true }] as Kisi] : []), ...(l[1] ? [[l[1], 20, 63, { pose: "idle" }] as Kisi] : []), [e.ben, res && res.w > 110 ? 32 : 40, 68, { dir: 2, pose: "idle" }]] };
}
/** An ordinary house of the street, from close by: its wall, its awning, its lit window. */
function ev(g: Pix, _ad: string, h: NonNullable<NonNullable<typeof HERE.look>["houses"]>[string], t: Saat): void {
  const duvar = c(h.wall), gece = t === "gece" ? 0.42 : t === "aksam" ? 0.16 : 0, k = (i: Ink): Ink => blend(i, c("#1c1244"), gece), cam = t === "gun" ? c("#a8d8ea") : c("#ffd98a");
  g.r(38, 0, 100, 60, k(duvar)).r(38, 0, 1, 60, k(lt(duvar, 1))).r(137, 0, 1, 60, k(dk(duvar, 1.4)));
  for (const x of [50, 74, 98, 120]) g.r(x, 3, 10, 13, k(c(h.trim))).r(x + 1, 4, 8, 11, cam).r(x + 4, 4, 1, 11, k(c(h.trim)));
  g.r(38, 20, 100, 1, k(dk(duvar, 1)));
  const [a, b] = h.awning ?? [h.top, h.trim];
  for (let x = 40, i = 0; x < 136; x += 8, i++) g.r(x, 25, 8, 7, k(c(i % 2 ? b : a))).e(x + 4, 32, 4, 2.4, k(c(i % 2 ? b : a)));
  g.r(44, 37, 34, 19, k(dk(duvar, 1.6))).r(45, 38, 32, 17, cam).r(98, 37, 32, 19, k(dk(duvar, 1.6))).r(99, 38, 30, 17, cam).r(82, 35, 13, 25, k(c("#5a3a2c"))).r(84, 37, 9, 12, cam).p(92, 51, c("#ffd86a"));
  for (let i = 0; i < 6; i++) g.r(47 + i * 5, 49 - (i % 3), 3, 6 + (i % 3), k(c(SISE[i]))).r(102 + i * 4, 50 - (i % 2) * 2, 3, 5 + (i % 2) * 2, k(c(SISE[(i + 3) % 6])));
  if (t !== "gun") for (const x of [60, 114]) hale(g, x, 48, 26, c("#ffd98a"), 0.26);
}

/** The same castle and tenements that stand on the district plan, seen at a distance. */
function distant(g: Pix, name: string, left: number, bottom: number, scale: number, t: Saat = "gun"): void {
  const def = HERE.look?.resimler?.[name];
  if (!def) return;
  const s = resim(def), p = t === "gun" ? s.g : s.lit ?? s.g;
  for (let y = 0; y < p.h; y += scale) for (let x = 0; x < p.w; x += scale) {
    const ink = p.at(x, y);
    if (ink !== CLEAR) g.p(left + x / scale, bottom - Math.ceil(p.h / scale) + y / scale, t === "gece" ? blend(ink, c("#1c1244"), 0.3) : ink);
  }
}

/** Dress only the room behind the actors, leaving their poses, table and order untouched. */
function warsawScene(g: Pix, q: Pick<Mekan, "tur" | "yer">): void {
  if (q.tur === "bar" || q.tur === "kulup") {
    const bar = q.tur === "bar", end = bar ? 93 : W;
    for (let y = 0; y < 46; y += 5) for (let x = y % 2 ? -6 : 0; x < end; x += 12) {
      if (!bar && x > 52 && x < 116) continue;
      g.r(x, y, Math.min(end - x, 11), 4, c((x + y) % 3 ? "#613045" : "#793945"));
    }
    for (const x of bar ? [8, 34, 60] : [12, 136]) {
      g.r(x, 6, 22, 26, c("#271634")).r(x + 1, 7, 20, 24, c("#f9d99b")).r(x + 2, 8, 18, 22, c(x % 5 ? "#365487" : "#aa2e5f"));
      g.e(x + 11, 17, 8, 8, c("#191330")).e(x + 11, 17, 3, 3, c("#fb8b6e")).r(x + 4, 27, 14, 1, c("#fff3c6"));
      hale(g, x + 11, 14, 19, c("#fd5ab7"), 0.25);
    }
    ampuller(g, 0, end, 2, "#ffb467", "#ff83c0", 10);
  } else if (q.tur === "atolye") {
    // Praga's radio bench and the print shop off Chmielna.
    const radio = q.yer === "prg.tamir";
    g.r(8, 4, 91, 24, c("#2e3c47"));
    for (const x of [10, 32, 54, 76]) {
      g.r(x, 8, 20, 16, c(radio ? "#ac664b" : "#eadcbc")).r(x + 2, 10, 16, 12, c(radio ? "#472738" : "#47888b"));
      if (radio) g.e(x + 7, 16, 4, 4, c("#dcac6a")).r(x + 12, 12, 5, 2, c("#9ae6ed")).r(x + 13, 18, 3, 3, c("#e4d4c0"));
      else g.l(x + 2, 21, x + 15, 10, c("#fff6da")).e(x + 14, 18, 3, 3, c("#e99a51"));
    }
  } else if (q.tur === "racon") {
    // The back table in Praga looks out on the courtyard.
    g.r(0, 0, W, 43, c("#995e52"));
    for (const x of [10, 52, 112, 142]) g.r(x, 3, 20, 26, c("#efc597")).r(x + 2, 5, 16, 21, c("#425571")).r(x + 9, 5, 2, 21, c("#f8d0ab")).r(x, 12, 20, 2, c("#f8d0ab"));
    g.r(76, 18, 26, 28, c("#3d3042")).e(89, 18, 13, 13, c("#3d3042"));
    ampuller(g, 0, W, 3, "#ffe0a8", "#ffb080", 12);
    hale(g, 88, 36, 48, c("#ffcf70"), 0.3);
  } else if (q.tur === "sinema") {
    // The matinee is a city film.
    g.r(31, 6, 114, 32, c("#787398")).r(31, 30, 114, 8, c("#2c2a4e")).e(112, 14, 6, 6, c("#ffe0af"));
    for (let x = 31; x < 142; x += 7) g.r(x, 20 - x % 6, 6, 10 + x % 6, c("#433464")).r(x + 2, 24, 1, 2, c("#f2c495"));
    g.r(78, 19, 20, 12, c("#332d57")).r(82, 12, 12, 9, c("#332d57")).r(85, 9, 6, 4, c("#332d57")).r(87, 6, 2, 5, c("#332d57"));
    for (let y = 7; y < 37; y += 4) isik(g, 31, y, 114, 1, c("#e2deff"), 0.15);
  }
}

/** Paint the backdrop alone before stamping its cast and foreground. */
export function venueBackdrop(g: Pix, e: Ekip, q: Pick<Mekan, "tur" | "yer">, t: Saat, closed: boolean, mine: boolean): Sahne {
  const pl = roomCity() === "varsova", outdoor = pl && q.tur === "sahne" && (q.yer === "syrenka" || q.yer === "prg.mural"),
    inside = closed || outdoor || (q.tur === "fayton" && e.devir === "dur") || (DISARIDA.has(q.tur) && HERE.look?.resimler?.[HERE.look.houses[q.yer]?.anit ?? q.yer]) ? undefined : IC[q.tur];
  if (!inside) return disari(g, e, { ...q, benim: mine }, t);
  const scene = inside(g, e);
  if (pl) warsawScene(g, q);
  return scene;
}

/** The picture at the head of its page; "" for a door that is shut. */
export function mekanPic(w: World, id: string): string {
  const q = mekanOf(w, id), m = minuteOf(w);
  if (!q) return "";
  const p = w.player, ben = p.look, l = icerdekiler(w, q), t = saatOf(todOf(m)), kapi = !!kapali(w, q), masasi = p.masa?.y === q.id ? p.masa : undefined, benim = satildiMi(w, q.yer),
    e: Ekip = { ben, halk: l.map((n) => n.look), sise: masasi?.sise ?? 0, konuk: !!masasi?.konuk, tohum: hashStr(q.id) % 997, devir: faytonDevri(m) };
  return `<img class="masa" alt="" src="${keep(`mk|${q.id}|${benim ? "b" : ""}${q.tur === "fayton" ? e.devir : ""}${t}|${kapi}|${e.sise}|${e.konuk}|${l.map((n) => n.id).join()}|${Object.values(ben).join()}`, () => {
    const g = new Pix(W, H), s = venueBackdrop(g, e, q, t, kapi, benim), cv = backdrop(g), x = cv.getContext("2d")!;
    for (const [look, kx, ayak, o] of s.kisiler) stamp(x, look, kx, ayak, o);
    if (s.on) {
      const f = new Pix(W, H);
      s.on(f);
      x.drawImage(f.canvas(), 0, 0);
    }
    return cv;
  })}" />`;
}
