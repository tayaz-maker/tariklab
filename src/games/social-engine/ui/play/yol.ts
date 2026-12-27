// Where one has been, as it is looked at while something is asked, and while one is away (sim/play/yol.ts): fourteen places, each drawn from what everybody
// knows of it and nobody has a claim on; the inside of a coach at night, a wing, a flat tyre, a booth with a stamp. What comes up in the street by itself
// (sim/people/olay.ts) is laid out here from the very things that stand there, only nearer; and so are a door at six in the morning and a bin at midnight
// (sim/work/ufak.ts). Drawn by the same hands as the street. It comes after the first screen (core/late.ts).
import type { Career, Look, World } from "../../core/types.ts";
import { dayOf, minuteOf, todOf } from "../../core/time.ts";
import { hash } from "../../core/rng.ts";
import { faceLook, fallen } from "../../render/folk.ts";
import { olayAraclar } from "../../sim/street/body.ts";
import { olayEsya, olaydakiler } from "../../render/olay.ts";
import { Pix, blend, dk, hex, lt } from "../../render/pix.ts";
import { sight } from "../../render/wheels.ts";
import { olayDef } from "../../sim/people/olay.ts";
import { matchLookOf } from "../../sim/people/yuzsuz.ts";
import { neredesin, yerOf } from "../../sim/play/yol.ts";
import { YERLER } from "../../world/play/yol.ts";
import { film } from "../crime/nizam.ts";
import { chamber } from "../street/quarter.ts";
import { PH as H, PW as W, stamp } from "../scene.ts";

type At = NonNullable<Career["at"]>;
type Ctx = CanvasRenderingContext2D;
const sig = (l: Look): string => Object.values(l).join();
const lookOf = (w: World, id: string): Look => {
  const n = w.npcs.find((q) => q.id === id);
  return n ? faceLook(n.id, n.look) : matchLookOf(id);
};
/** The sky, and its last colour on down behind whatever stands in front of it. */
export const gok = (g: Pix, a: string, b: string, y: number): void => {
  for (let k = 0; k < y; k++) g.r(0, k, W, 1, blend(hex(a), hex(b), Math.floor(k / 3) / (y / 3)));
  g.r(0, y, W, H - y, hex(b));
};
export const bulut = (g: Pix, x: number, y: number, n: number, ink = "#ffffff"): void => {
  const c = hex(ink);
  for (let k = 0; k < n; k++) g.e(x + k * 5, y - (k % 2) * 2, 5, 2.6, c);
  g.r(x - 4, y + 1, n * 5 + 4, 2, dk(c, 0.4));
};
export const deniz = (g: Pix, y: number, y1: number, ink: string, i: number, foam = "#ffffff"): void => {
  const c = hex(ink);
  for (let k = y; k < y1; k++) g.r(0, k, W, 1, lt(c, Math.max(0, 1.4 - (k - y) * 0.12)));
  for (let k = 0; k < 24; k++) g.r((Math.floor(hash(k, 3) * W) + i * 3) % W, y + 2 + Math.floor(hash(k, 5) * Math.max(1, y1 - y - 3)), 3 + (k % 4), 1, blend(c, hex(foam), 0.45));
};
const tepe = (g: Pix, base: number, amp: number, step: number, ink: string, k: number, y1 = 56): void => {
  const c = hex(ink);
  for (let x = 0; x < W; x++) {
    const y = Math.round(base - Math.sin(x / step + k) * amp - Math.sin(x / (step * 0.37) + k * 2.7) * amp * 0.35);
    g.r(x, y, 1, Math.max(0, y1 - y), c).p(x, y, lt(c, 1)).p(x, y + 1, lt(c, 0.5));
  }
};
const cam = (g: Pix, x: number, y: number, high: number, ink: string): void => {
  const c = hex(ink);
  g.r(x, y - 3, 1, 4, hex("#4a3024"));
  for (let k = 0; k < high; k++) {
    const r = Math.floor((k % 5) * 0.8 + k * 0.32);
    g.r(x - r, y - 3 - high + k, r * 2 + 1, 1, k % 5 === 4 ? dk(c, 1) : c).p(x - r, y - 3 - high + k, lt(c, 1));
  }
};
const palmiye = (g: Pix, x: number, y: number, high: number): void => {
  g.l(x, y, x + 2, y - high, hex("#8a5a3a")).l(x + 1, y, x + 3, y - high, hex("#b07a4a"));
  for (const [dx, dy] of [[-9, 4], [-8, -2], [-3, -6], [4, -6], [9, -2], [10, 4]]) g.l(x + 2, y - high, x + 2 + dx, y - high + dy, hex("#2f8a4a")).l(x + 2, y - high + 1, x + 2 + dx, y - high + dy + 1, hex("#57b85a"));
};
const semsiye = (g: Pix, x: number, y: number, ink: string): void => {
  const c = hex(ink);
  g.r(x, y, 1, 15, hex("#f4ecff")).r(x - 7, y - 1, 15, 2, c).r(x - 5, y - 3, 11, 2, lt(c, 0.8)).r(x - 2, y - 4, 5, 1, lt(c, 1.6)).p(x - 3, y, hex("#ffffff")).p(x + 3, y, hex("#ffffff"));
};
/** A house with a roof of tiles and as many windows as it has room for. */
export const evi = (g: Pix, x: number, y: number, w: number, h: number, wall: string, roof: string, pane = "#4a6a9a", timber = ""): void => {
  const c = hex(wall),
    r = hex(roof);
  g.r(x, y - h, w, h, c).r(x, y - h, 1, h, lt(c, 1)).r(x + w - 1, y - h, 1, h, dk(c, 1));
  for (let k = 0; k < 4; k++) g.r(x - 2 + k, y - h - 1 - k, w + 4 - k * 2, 1, k % 2 ? lt(r, 0.6) : r);
  for (let j = y - h + 3; j < y - 5; j += 8) for (let i = x + 3; i < x + w - 4; i += 7) g.r(i, j, 3, 5, hex(pane)).p(i, j, lt(hex(pane), 2)).r(i - 1, j + 5, 5, 1, timber ? hex(timber) : dk(c, 0.8));
  if (timber) for (let j = y - h; j < y; j += 8) g.r(x, j, w, 1, hex(timber));
};
const ordek = (g: Pix, x: number, y: number): void => void g.e(x, y, 3, 1.8, hex("#fff6d8")).e(x + 3, y - 2, 1.6, 1.6, hex("#2f8a5a")).r(x + 5, y - 2, 2, 1, hex("#ff9f43")).r(x - 4, y + 2, 9, 1, hex("#bfe8d8"));
const balon = (g: Pix, x: number, y: number, r: number, a: string, b: string): void => {
  g.e(x, y, r + 1, r + 1.6, hex("#130b1b"));
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j * 0.86 <= r * r) g.p(x + i, y + j, hex(Math.floor((i / Math.max(1, Math.sqrt(r * r - j * j * 0.86)) + 1) * 2.4) % 2 ? a : b));
  g.l(x - r * 0.5, y + r, x - 2, y + r + 5, hex("#130b1b")).l(x + r * 0.5, y + r, x + 1, y + r + 5, hex("#130b1b")).r(x - 2, y + r + 5, 4, 3, hex("#8a5230"));
};

/** The ground each of them stands on, and what is behind it. */
const YERI: Record<string, (g: Pix, i: number, k: string) => void> = {
  agva: (g, i, k) => {
    const gece = k === "elektrik";
    gok(g, gece ? "#0e0a2a" : "#7cc8f2", gece ? "#2a2060" : "#e4f6e8", 30);
    if (gece) for (let q = 0; q < 34; q++) g.p((q * 47) % W, (q * 13) % 24, hex("#cfc4ff"));
    tepe(g, 22, 6, 30, gece ? "#1e2a4a" : "#4fa86a", 1, 40);
    for (let q = 0; q < 13; q++) g.e(4 + q * 14, 26 + (q % 3) * 2, 8, 8, hex(gece ? "#1a3040" : q % 2 ? "#2f8a55" : "#3f9f62"));
    deniz(g, 36, 56, gece ? "#1a3a5a" : "#3f9a7a", i, gece ? "#ffd98a" : "#d8ffe8");
    // a boarding house on legs, with its landing stage
    g.r(110, 18, 58, 20, hex("#a8683e")).r(110, 18, 58, 1, hex("#d89a5e")).r(106, 14, 66, 5, hex("#6a3a2a")).r(106, 14, 66, 1, hex("#9a5a3e"));
    for (let q = 0; q < 5; q++) g.r(114 + q * 11, 22, 6, 8, hex(gece ? "#ffd98a" : "#cdeef8")).r(114 + q * 11, 31, 6, 1, hex("#6a3a2a"));
    g.r(96, 38, 80, 3, hex("#c08a54")).r(96, 38, 80, 1, hex("#e8b87e"));
    for (let q = 0; q < 6; q++) g.r(100 + q * 14, 41, 2, 13, hex("#6a4a34"));
    ordek(g, 40 + i, 44);
    ordek(g, 54 + i, 47);
    if (gece) for (let q = 0; q < 12; q++) g.r(98 + q * 6, 35, 1, 3, hex("#fff2d0")).p(98 + q * 6, 34 - ((q + i) % 2), hex("#ffb03a")).p(98 + q * 6, 44 + ((q + i) % 3), hex("#ffb03a"));
    g.r(0, 56, W, 14, hex(gece ? "#6a4a3a" : "#b8804e")).r(0, 56, W, 1, hex("#e0a870"));
    for (let x = 0; x < W; x += 15) g.r(x, 57, 1, 13, hex("#7a5034"));
  },
  safranbolu: (g, _i, k) => {
    gok(g, "#5ab0ea", "#fdeec8", 40);
    tepe(g, 20, 7, 40, "#8a9a5a", 0.4, 50);
    for (const [x, y, w, h] of [[4, 38, 30, 20], [40, 34, 26, 18], [72, 40, 30, 24], [108, 35, 28, 20], [142, 41, 32, 25]]) evi(g, x, y, w, h, "#fdf4e2", "#b8543a", "#3a2a3a", "#6a4030");
    for (const [x, y, w, h] of [[-8, 56, 34, 24], [30, 57, 34, 21], [120, 57, 30, 20], [152, 56, 34, 25]]) evi(g, x, y, w, h, "#f4e6cc", "#a8483a", "#3a2a3a", "#5a3428");
    g.r(0, 56, W, 14, hex("#a89a8a"));
    for (let y = 57; y < 70; y += 4) for (let x = (y % 8) * 2; x < W; x += 9) g.e(x + 3, y + 1, 3.4, 1.5, hex(x % 2 ? "#c4b6a4" : "#b4a694"));
    if (k === "lokum") {
      g.r(66, 36, 48, 20, hex("#5a3428")).r(66, 36, 48, 4, hex("#ffd23f")).r(68, 42, 44, 8, hex("#fff2d0"));
      for (let q = 0; q < 14; q++) g.r(69 + q * 3, 44 + (q % 2) * 3, 2, 2, hex(q % 3 ? "#ffd86a" : "#ffb0c8"));
    }
  },
  bozcaada: (g, i, k) => {
    const aks = k !== "feribot";
    gok(g, aks ? "#5a3a8a" : "#4aa8e8", aks ? "#ffb46a" : "#d4f0fa", 34);
    if (aks) g.e(120, 30, 9, 9, hex("#fff0b0")).e(120, 30, 7, 7, hex("#ffffff"));
    deniz(g, 33, 58, aks ? "#4a5aa8" : "#2f8fd0", i, aks ? "#ffd08a" : "#ffffff");
    if (!aks) {
      // the deck: a rail, a lifebelt, a funnel
      g.r(0, 40, W, 2, hex("#f4ecff")).r(0, 47, W, 2, hex("#f4ecff"));
      for (let x = 4; x < W; x += 16) g.r(x, 40, 2, 17, hex("#f4ecff"));
      g.e(30, 46, 7, 7, hex("#ff5c4a")).e(30, 46, 4, 4, hex("#3f9ad8")).r(23, 45, 3, 3, hex("#ffffff")).r(35, 45, 3, 3, hex("#ffffff")).r(0, 57, W, 13, hex("#5a8a7a")).r(0, 57, W, 1, hex("#8ac0aa"));
      bulut(g, 60, 12, 5);
      return;
    }
    // the end of the island: white mills turning, and vines
    for (const [x, y] of [[18, 40], [44, 37], [72, 39], [150, 38]]) {
      g.r(x, y - 26, 1, 28, hex("#f4ecff")).e(x, y - 26, 1.4, 1.4, hex("#ffffff"));
      for (let q = 0; q < 3; q++) {
        const a = q * 2.094 + i * 0.52 + x;
        g.l(x, y - 26, x + Math.cos(a) * 9, y - 26 + Math.sin(a) * 9, hex("#ffffff"));
      }
    }
    tepe(g, 47, 3, 28, "#b89a5a", 1, 70);
    for (let y = 52; y < 58; y += 3) for (let x = (y % 2) * 4; x < W; x += 9) g.e(x + 3, y, 3, 1.8, hex("#5a8a3a")).p(x + 4, y + 1, hex("#6a3a8a"));
    g.r(0, 58, W, 12, hex("#c8a868"));
    for (let q = 0; q < 26; q++) g.l((q * 29 + i * 5) % W, 58 + (q % 4) * 3, ((q * 29 + i * 5) % W) + 4, 57 + (q % 4) * 3, hex("#8a7a4a"));
  },
  abant: (g, i, k) => {
    gok(g, "#a8c4d8", "#f0ece0", 34);
    tepe(g, 20, 6, 26, "#5a8a7a", 2, 40);
    for (let q = 0; q < 26; q++) cam(g, 3 + q * 7, 40 - (q % 3) * 2, 13 + (q % 4) * 2, q % 2 ? "#2a6a4a" : "#357a52");
    deniz(g, 38, 54, "#5a8a9a", i, "#eef8f4");
    for (let q = 0; q < 26; q++) for (let y = 0; y < 10; y++) if ((q + y) % 2) g.p(3 + q * 7 + (y % 3) - 1, 40 + y, hex("#3f6a6a"));
    // it has not made up its mind to lift
    for (let y = 30; y < 44; y++) for (let x = 0; x < W; x++) if ((x + y * 2 + i) % 3 === 0 && hash(Math.floor((x + i * 4) / 14), Math.floor(y / 3), 5) < 0.5) g.p(x, y, blend(g.at(x, y), hex("#ffffff"), 0.6));
    g.r(0, 54, W, 16, hex("#6a9a4a")).r(0, 54, W, 1, hex("#a0c86a"));
    if (k === "mantar") for (const [x, y, ink] of [[92, 64, "#c8603a"], [100, 66, "#c8603a"], [108, 63, "#d8a86a"], [84, 66, "#f0e0c0"], [116, 66, "#ff4a4a"]] as const) g.r(x, y - 2, 3, 4, hex("#fff2d8")).e(x + 1, y - 3, 4, 2.4, hex(ink)).p(x, y - 4, hex("#ffffff"));
    else {
      // a cart for whoever would rather not walk round it
      g.r(104, 44, 34, 9, hex("#7a3a2a")).r(104, 44, 34, 1, hex("#b0603e")).r(102, 30, 38, 4, hex("#e0443a")).r(102, 30, 38, 1, hex("#ff8a7a")).r(106, 34, 1, 11, hex("#4a3024")).r(135, 34, 1, 11, hex("#4a3024"));
      for (const x of [110, 132]) g.e(x, 56, 6, 6, hex("#3a2418")).e(x, 56, 4.4, 4.4, hex("#c89a5a")).e(x, 56, 1.6, 1.6, hex("#3a2418")).l(x - 4, 56, x + 4, 56, hex("#3a2418")).l(x, 52, x, 60, hex("#3a2418"));
    }
  },
  eskisehir: (g, i, k) => {
    gok(g, "#5ab4ee", "#f8f0dc", 34);
    bulut(g, 118, 10, 4);
    ["#ffb0a0", "#ffe08a", "#a8d8c8", "#b8c4f0", "#ffd0b0", "#d0b0e0", "#a8e0b0"].forEach((q, n) => evi(g, n * 26 - 4, 40, 24, 19 + (n % 3) * 4, q, "#a8483a", "#5a3a4a", "#8a5a4a"));
    g.r(0, 40, W, 3, hex("#d8c8b0"));
    deniz(g, 43, 57, "#4a9a8a", i, "#e0fff0");
    // a bridge like a raised eyebrow
    for (let x = 90; x < 170; x++) {
      const y = Math.round(42 - Math.sin(((x - 90) / 80) * Math.PI) * 9);
      g.r(x, y, 1, 4, hex("#e8dcc8")).p(x, y, hex("#ffffff")).r(x, y - 5, 1, 1, hex("#5a4a6a"));
      if (x % 8 === 0) g.r(x, y - 5, 1, 5, hex("#5a4a6a"));
    }
    if (k === "gondol") g.l(18, 47, 24, 53, hex("#130b1b")).r(22, 52, 60, 4, hex("#130b1b")).r(24, 52, 56, 2, hex("#c0344a")).l(80, 53, 88, 45, hex("#130b1b")).l(81, 53, 89, 45, hex("#ffd23f")).l(66, 30, 72, 56, hex("#c89a5a"));
    g.r(0, 57, W, 13, hex("#c0b0a0")).r(0, 57, W, 1, hex("#e8dccc"));
    if (k === "borek") {
      g.r(108, 40, 62, 18, hex("#7a3a2a")).r(108, 40, 62, 4, hex("#ffd23f")).r(110, 47, 58, 8, hex("#fff2d0"));
      for (let q = 0; q < 7; q++) g.e(115 + q * 8, 51, 3.4, 2.6, hex("#e0a040")).p(114 + q * 8, 50, hex("#fff0b0"));
    }
  },
  kas: (g, i, k) => {
    const gun = k !== "begonvil";
    gok(g, gun ? "#2f9ae8" : "#5a3a9a", gun ? "#c0f0fa" : "#ffb088", 26);
    if (!gun) g.e(30, 22, 7, 7, hex("#fff0b0"));
    deniz(g, 24, 58, gun ? "#1fa8c8" : "#5a5ab0", i, gun ? "#eaffff" : "#ffd0a8");
    // an island that thinks it is near
    for (let x = 96; x < 170; x++) {
      const y = Math.round(25 - Math.sin(((x - 96) / 74) * Math.PI) * 9 - Math.sin(x / 5) * 1.2);
      g.r(x, y, 1, 27 - y, hex(gun ? "#7a9a7a" : "#5a4a7a")).p(x, y, hex(gun ? "#a0b890" : "#8a6a9a"));
    }
    if (k === "ada") g.r(20, 45, 86, 4, hex("#ffffff")).r(24, 49, 78, 5, hex("#2f6ac0")).r(20, 45, 86, 1, hex("#ff5c4a")).r(50, 34, 26, 11, hex("#ffffff")).r(52, 36, 22, 5, hex("#4a7ab0")).r(62, 16, 1, 18, hex("#f4ecff")).r(63, 17, 9, 5, hex("#ff4a4a"));
    else if (k === "kaplumbaga") {
      g.e(90, 46, 12, 7, hex("#1a6a6a")).e(90, 44.6, 10, 5.6, hex("#4a9a5a")).e(88, 43, 4, 2, hex("#8ac07a")).e(103, 45, 4, 3, hex("#7ab06a")).p(105, 44, hex("#130b1b"));
      g.e(80, 52 - (i % 2), 5, 2, hex("#7ab06a")).e(99, 52 + (i % 2), 5, 2, hex("#7ab06a"));
      for (let q = 0; q < 7; q++) g.p(108 + (q % 3) * 3, 40 - q * 2 + (i % 2), hex("#eaffff"));
    } else {
      evi(g, 100, 58, 40, 34, "#ffffff", "#e8e0f0", "#3f7ac0");
      evi(g, 142, 58, 38, 28, "#fff8ec", "#e8e0f0", "#3f7ac0");
      for (let q = 0; q < 90; q++) {
        const x = 96 + hash(q, 3) * 60,
          y = 20 + hash(q, 5) * 26 * (0.4 + ((x - 96) / 60) * 0.6);
        g.r(Math.round(x), Math.round(y), 2, 2, hex(q % 4 ? (q % 3 ? "#e83a9a" : "#ff6fc0") : "#2f8a4a"));
      }
    }
    g.r(0, 58, W, 12, hex("#e8d8b8")).r(0, 58, W, 1, hex("#fff6e0"));
    for (let x = 6; x < W; x += 17) g.r(x, 60 + (x % 4), 9, 1, hex("#c8b48e"));
  },
  kapadokya: (g, i, k) => {
    const dawn = k === "balon";
    gok(g, dawn ? "#3a2a7a" : "#6ac0f0", dawn ? "#ffb08a" : "#fff0d0", 44);
    if (dawn) for (const [x, y, r, a, b] of [[24, 14, 8, "#ff5c7a", "#ffd23f"], [58, 24, 5, "#4fe3e0", "#fff2d0"], [132, 12, 9, "#8d63ea", "#ffb0d0"], [160, 27, 5, "#ff9f43", "#c0344a"], [100, 30, 4, "#7dffb0", "#2f6ac0"], [84, 10, 4, "#ffd23f", "#ff5a3a"]] as const) balon(g, x, y - ((i + x) % 2), r, a, b);
    tepe(g, 44, 3, 40, "#c89a78", 1, 58);
    // tufa: cones with a hat on, doors at a height nobody can explain
    for (const [x, high, wide] of [[14, 24, 9], [34, 32, 11], [60, 20, 8], [118, 28, 10], [142, 36, 12], [166, 25, 9]]) {
      const c = hex(dawn ? "#d89a88" : "#e8c8a0");
      for (let q = 0; q < high; q++) {
        const r = Math.round(2 + (q / high) ** 1.3 * wide);
        g.r(x - r, 57 - high + q, r * 2, 1, c).p(x - r, 57 - high + q, lt(c, 1.6)).r(x + Math.floor(r * 0.4), 57 - high + q, r - Math.floor(r * 0.4), 1, dk(c, 0.7));
      }
      g.e(x, 57 - high, 5, 2.6, hex(dawn ? "#6a4a5a" : "#8a6a5a")).r(x - 2, 57 - high * 0.45, 4, 5, hex("#4a2c3a")).r(x + 1, 57 - high * 0.72, 2, 3, hex("#4a2c3a"));
    }
    if (k === "magara") {
      g.r(0, 0, W, 57, hex("#b88a6a"));
      for (let y = 3; y < 57; y += 6) for (let x = (y % 12) * 3; x < W; x += 26) g.r(x, y, 14, 1, dk(hex("#b88a6a"), 0.7));
      g.e(48, 30, 17, 19, hex("#8a5f4a")).r(31, 30, 35, 27, hex("#8a5f4a")).r(40, 34, 18, 12, hex("#fff2d0")).r(40, 46, 18, 11, hex("#c0344a")).e(140, 20, 12, 12, hex("#5a3a8a")).e(140, 20, 9, 9, hex("#ffb08a")).r(120, 40, 5, 17, hex("#6a4434")).e(122, 38, 4, 5, hex("#ffd98a"));
    }
    g.r(0, 57, W, 13, hex(dawn ? "#a87068" : "#d8b088")).r(0, 57, W, 1, hex("#f0d0a8"));
  },
  ayder: (g, i, k) => {
    gok(g, "#8ab4c8", "#e8f0ea", 30);
    tepe(g, 12, 10, 34, "#3a7a5a", 0.6, 58);
    tepe(g, 28, 9, 26, "#4a9a5a", 2.2, 58);
    for (let q = 0; q < 22; q++) cam(g, 5 + q * 8, 36 + (q % 4) * 3, 10 + (q % 3) * 3, q % 2 ? "#1f5a42" : "#2a6a4a");
    // the water that comes down from the clouds
    for (let y = 4; y < 46; y++) g.r(84 + Math.round(Math.sin(y / 7) * 2), y, 4, 1, hex((y + i * 2) % 4 ? "#e8fbff" : "#a8e0f0"));
    g.e(87, 47, 9, 2.4, hex("#e8fbff"));
    // a house of planks on a foot of stone, and one further up
    for (const [x, y, s] of [[116, 56, 1], [30, 46, 0]]) {
      const w = s ? 46 : 28,
        h = s ? 24 : 14;
      g.r(x, y - h, w, h, hex("#8a5230")).r(x, y - 7, w, 7, hex("#a8a49c"));
      for (let q = y - h; q < y - 7; q += 3) g.r(x, q, w, 1, hex("#6a3c24"));
      for (let q = 0; q < h * 0.5; q++) g.r(x - 4 + q * 2, y - h - q, Math.max(2, w + 8 - q * 4), 1, hex(q % 2 ? "#4a2c22" : "#5a382a"));
      for (let q = x + 5; q < x + w - 5; q += 10) g.r(q, y - h + 5, 5, 6, hex("#ffd98a")).r(q, y - h + 11, 5, 1, hex("#fff2d0"));
    }
    if (k === "sis") for (let y = 0; y < 60; y++) for (let x = 0; x < W; x++) if ((x + y) % 2 === 0 || hash(Math.floor(x / 9), Math.floor(y / 4), i) < 0.35) g.p(x, y, blend(g.at(x, y), hex("#eef4f4"), 0.72));
    g.r(0, 58, W, 12, hex("#5aa84a")).r(0, 58, W, 1, hex("#a0d86a"));
    for (let q = 0; q < 30; q++) g.p((q * 37) % W, 60 + (q % 9), hex(q % 3 ? "#8acf6a" : "#fff2d0"));
    if (k === "cay") for (let y = 59; y < 70; y += 4) for (let x = (y % 8); x < W; x += 11) g.e(x + 4, y, 5, 2, hex("#2f8a3a")).e(x + 3, y - 1, 3, 1, hex("#6ac04a"));
  },
  mardin: (g, i, k) => {
    gok(g, "#3a2a7a", "#ffb078", 40);
    for (let q = 0; q < 22; q++) g.p((q * 53) % W, (q * 7) % 16, hex("#e8dcff"));
    if (k === "ova") {
      // the plain at dusk lies there like a sea; the lights are its ships
      for (let y = 32; y < 56; y++) g.r(0, y, W, 1, blend(hex("#8a5a8a"), hex("#4a3a7a"), (y - 32) / 24));
      for (let q = 0; q < 40; q++) g.p(Math.floor(hash(q, 3) * W), 35 + Math.floor(hash(q, 5) * 18), hex((q + i) % 5 ? "#ffd98a" : "#fff6d8"));
    } else for (let row = 0; row < 4; row++) for (let x = -6 + (row % 2) * 9, q = 0; x < W; q++) {
      const w = 17 + Math.floor(hash(row, q, 3) * 12),
        y = 26 + row * 10,
        c = blend(hex("#e8c08a"), hex("#b07a5a"), row * 0.13 + hash(q, row) * 0.2);
      g.r(x, y, w - 1, 12, c).r(x, y, w - 1, 1, lt(c, 1.4)).r(x + w - 2, y, 1, 12, dk(c, 1.2));
      for (let z = x + 3; z < x + w - 5; z += 6) g.r(z, y + 4, 3, 5, hex(hash(z, row) < 0.5 ? "#ffd98a" : "#5a3448")).p(z + 1, y + 3, hex("#8a5a4a"));
      x += w;
    }
    g.r(148, 6, 5, 34, hex("#e8c890")).r(147, 16, 7, 1, hex("#fff0c0")).r(147, 26, 7, 1, hex("#fff0c0")).e(150.5, 6, 2.6, 4, hex("#c09060"));
    g.r(0, 56, W, 14, hex("#b88a68")).r(0, 56, W, 1, hex("#f0c890"));
    for (let x = 0; x < W; x += 21) g.r(x, 57, 1, 13, hex("#8a6048"));
    if (k === "telkari") g.r(60, 44, 50, 13, hex("#5a3024")).r(60, 44, 50, 2, hex("#a86a4a")).r(66, 40, 10, 4, hex("#e8ecff")).r(82, 41, 8, 3, hex("#c8d0f0")).e(100, 40, 4, 3, hex("#e8ecff")).e(100, 40, 2, 1.4, hex("#5a3024")).p(70 + (i % 3) * 8, 39, hex("#ffffff"));
    if (k === "dugun") for (let x = 0; x < W; x += 14) g.l(x, 8, x + 7, 12, hex("#4a3a6a")).l(x + 7, 12, x + 14, 8, hex("#4a3a6a")).e(x + 7, 14, 1.8, 1.8, hex(["#ffd23f", "#ff4fa3", "#4fe3e0"][(x / 14 + i) % 3]));
  },
  palmiye: (g, i, k) => {
    gok(g, "#2fa0f0", "#d0f4ff", 26);
    // a hotel like a drawer that has been left open
    for (let q = 0; q < 6; q++) g.r(8 + q * 5, 6 + q * 5, 120 - q * 4, 5, hex(q % 2 ? "#fff6ea" : "#ffe0c8")).r(8 + q * 5, 10 + q * 5, 120 - q * 4, 1, hex("#e0a888"));
    for (let q = 0; q < 6; q++) for (let x = 12 + q * 5; x < 124 + q; x += 8) g.r(x, 7 + q * 5, 4, 3, hex("#5ab0d8"));
    if (k === "bufe") {
      chamber(g, "#fff0dc", "#c89a78", 46);
      g.r(8, 40, 160, 16, hex("#8a3a4a")).r(8, 38, 160, 3, hex("#ffffff"));
      for (let q = 0; q < 12; q++) g.e(17 + q * 13, 36, 6, 2, hex("#c0c8dc")).e(17 + q * 13, 34, 4.6, 2.4, hex(["#ff9f43", "#7dbb5a", "#e0443a", "#ffd23f", "#8a5a3a", "#fff2d0"][q % 6]));
      g.r(80, 18, 18, 16, hex("#cdf2ff")).r(83, 12, 12, 6, hex("#e8fbff")).l(84, 13, 88, 30, hex("#ffffff"));
      g.r(0, 56, W, 14, hex("#c89a78"));
      return;
    }
    g.r(0, 36, W, 22, hex("#e8d8c0"));
    g.e(92, 47, 62, 10, hex("#ffffff")).e(92, 47, 60, 9, hex("#3fc8e8"));
    for (let q = 0; q < 16; q++) g.r(40 + ((q * 29 + i * 3) % 100), 42 + (q % 5) * 2, 5, 1, hex("#c8f8ff"));
    palmiye(g, 12, 58, 34);
    palmiye(g, 158, 58, 30);
    if (k === "sezlong") for (let q = 0; q < 6; q++) {
      semsiye(g, 32 + q * 22, 44, q % 2 ? "#ff5c7a" : "#ffd23f");
      g.r(26 + q * 22, 58, 14, 3, hex("#ffffff")).l(38 + q * 22, 57, 42 + q * 22, 52, hex("#ffffff")).r(27 + q * 22, 57, 9, 1, hex(["#4fe3e0", "#ff9f43", "#8d63ea"][q % 3]));
    }
    g.r(0, 60, W, 10, hex("#d8b890")).r(0, 60, W, 1, hex("#f8e0c0"));
  },
  batum: (g, i, k) => {
    gok(g, "#2a2a6a", "#ff9a9a", 38);
    // towers that have heard of each other
    for (const [x, w, h, ink] of [[10, 12, 30, "#8a9ad0"], [28, 9, 38, "#c8a0c0"], [44, 15, 24, "#7a8ac0"], [122, 10, 34, "#b0a0d0"], [138, 14, 26, "#8a9ad0"], [158, 10, 36, "#d0a8b8"]] as const) {
      g.r(x, 42 - h, w, h, hex(ink)).r(x, 42 - h, 1, h, lt(hex(ink), 1.4));
      for (let y = 45 - h; y < 40; y += 3) for (let q = x + 2; q < x + w - 1; q += 3) g.p(q, y, hex(hash(q, y) < 0.6 ? "#ffe6a0" : "#4a4a8a"));
    }
    g.l(33, 4, 33, -3, hex("#ffffff"));
    // a wheel by the water
    for (let q = 0; q < 40; q++) g.p(Math.round(88 + Math.cos(q * 0.157) * 14), Math.round(24 + Math.sin(q * 0.157) * 14), hex("#fff2d0"));
    for (let q = 0; q < 8; q++) g.l(88, 24, 88 + Math.cos(q * 0.785 + i * 0.2) * 13, 24 + Math.sin(q * 0.785 + i * 0.2) * 13, hex("#8a7ab0")).e(88 + Math.cos(q * 0.785 + i * 0.2) * 14, 24 + Math.sin(q * 0.785 + i * 0.2) * 14, 2, 2, hex(["#ff4fa3", "#4fe3e0", "#ffd23f"][q % 3]));
    deniz(g, 42, 54, "#4a5aa0", i, "#ffc0b0");
    g.r(0, 54, W, 16, hex("#8a7a9a")).r(0, 54, W, 1, hex("#d8c8e0"));
    palmiye(g, 60, 56, 24);
    palmiye(g, 112, 56, 26);
    if (k === "hacapuri") {
      g.r(104, 48, 44, 3, hex("#c9854f")).r(104, 48, 44, 1, hex("#ffc890")).r(108, 51, 3, 9, hex("#8a5230")).r(141, 51, 3, 9, hex("#8a5230"));
      g.e(126, 46, 11, 3, hex("#e0a040")).l(114, 46, 110, 45, hex("#e0a040")).l(138, 46, 142, 45, hex("#e0a040")).e(126, 45.6, 8, 2, hex("#fff6d8")).e(126, 45.4, 2.4, 1.2, hex("#ffb020"));
    }
  },
  saraybosna: (g, i, k) => {
    gok(g, "#6ab0e0", "#f4ecd8", 34);
    tepe(g, 18, 8, 32, "#4a8a5a", 1.4, 56);
    for (let q = 0; q < 15; q++) evi(g, 2 + q * 12, 26 + (q % 4) * 4, 10, 8, "#fdf4e2", "#c0543a", "#5a4a5a");
    if (k === "kopru") {
      deniz(g, 42, 57, "#7a9a6a", i, "#f0f4d8");
      for (let x = 20; x < 156; x++) {
        const u = ((x - 20) % 34) / 34,
          y = 38 - Math.round(Math.sin(((x - 20) / 136) * Math.PI) * 4);
        g.r(x, y, 1, 4 + Math.round(Math.abs(u - 0.5) * 24), hex("#d8c8a8")).p(x, y, hex("#fff6e0")).r(x, y - 3, 1, 2, hex("#c0b090"));
      }
    } else {
      // a wooden spring with a green hat in the middle of a square, and everybody it feeds
      evi(g, 0, 56, 34, 20, "#c89a6a", "#8a3a2a", "#4a3034", "#6a4030");
      evi(g, 142, 56, 36, 22, "#d8a878", "#8a3a2a", "#4a3034", "#6a4030");
      g.r(80, 34, 22, 22, hex("#8a5a3a")).r(78, 32, 26, 3, hex("#b07a4a")).e(91, 28, 13, 6, hex("#3a7a6a")).e(91, 26, 9, 4, hex("#5a9a86")).r(90, 17, 2, 7, hex("#ffd23f")).r(78, 54, 26, 3, hex("#c8b8a0"));
      for (let q = 0; q < 4; q++) g.r(82 + q * 5, 38, 3, 9, hex("#4a2c22")).p(83 + q * 5, 37, hex("#4a2c22"));
      for (let q = 0; q < 14; q++) g.e(44 + q * 8 + (q > 4 ? 14 : 0), 60 + (q % 3) * 3 - ((q + i) % 4 ? 0 : 1), 2.4, 1.6, hex(q % 3 ? "#8a90b0" : "#c8ccdc")).p(46 + q * 8 + (q > 4 ? 14 : 0), 58 + (q % 3) * 3, hex("#5a5a80"));
    }
    if (k === "kahve") g.r(108, 48, 26, 3, hex("#c9a05a")).r(108, 48, 26, 1, hex("#ffe0a0")).r(118, 51, 5, 9, hex("#8a6a3a")).r(112, 44, 4, 4, hex("#c08a3a")).l(115, 45, 119, 43, hex("#c08a3a")).e(126, 47, 3, 1.6, hex("#ffffff"));
    g.r(0, 57, W, 13, hex("#a89c90"));
    for (let y = 58; y < 70; y += 4) for (let x = (y % 8) * 2; x < W; x += 11) g.r(x, y, 7, 1, hex("#c4b8aa"));
  },
  selanik: (g, i, k) => {
    gok(g, "#4aa8ea", "#ffe8d0", 32);
    for (let q = 0; q < 6; q++) g.r(100 + q * 14, 14 + (q % 3) * 3, 13, 34, hex(["#f4e8d8", "#ffd8c0", "#e8e0f0"][q % 3])).r(100 + q * 14, 14 + (q % 3) * 3, 13, 1, hex("#ffffff"));
    for (let q = 0; q < 6; q++) for (let y = 18 + (q % 3) * 3; y < 44; y += 6) g.r(102 + q * 14, y, 9, 2, hex("#5a8ab0")).r(102 + q * 14, y + 2, 9, 1, hex("#c8b8a8"));
    deniz(g, 34, 56, "#3f8fd0", i);
    // the tower everybody is photographed with
    g.r(34, 14, 26, 42, hex("#f4ecdc")).r(34, 14, 3, 42, hex("#ffffff")).r(55, 14, 5, 42, hex("#cfc4b0"));
    for (let q = 0; q < 5; q++) g.r(33 + q * 6, 11, 4, 4, hex("#f4ecdc"));
    g.r(40, 4, 14, 10, hex("#e8dcc8")).r(39, 2, 3, 3, hex("#e8dcc8")).r(45, 2, 3, 3, hex("#e8dcc8")).r(51, 2, 3, 3, hex("#e8dcc8"));
    for (let y = 20; y < 50; y += 9) g.r(44, y, 3, 5, hex("#4a3a4a"));
    g.r(44, 50, 6, 6, hex("#3a2a34"));
    if (k === "ev") {
      gok(g, "#6ab8e8", "#fdf0dc", 40);
      evi(g, 48, 58, 78, 40, "#ffd0c0", "#a8483a", "#5a3a4a", "#8a5a4a");
      g.r(80, 44, 12, 14, hex("#5a3428")).r(82, 46, 4, 10, hex("#8a5a40")).e(150, 34, 16, 14, hex("#3f8a4a")).e(148, 30, 9, 7, hex("#62aa5a")).r(149, 44, 3, 14, hex("#6a4434"));
      for (let q = 0; q < 12; q++) g.e(140 + ((q * 7) % 22), 28 + ((q * 5) % 14), 1.4, 1.4, hex("#c0343a"));
    }
    g.r(0, 56, W, 14, hex("#c8b8a8")).r(0, 56, W, 1, hex("#fff0e0"));
    if (k === "musaka") g.r(104, 48, 42, 3, hex("#4a8ad0")).r(104, 48, 42, 1, hex("#ffffff")).r(108, 51, 2, 9, hex("#8a92b0")).r(140, 51, 2, 9, hex("#8a92b0")).r(114, 44, 12, 4, hex("#c07a3a")).r(114, 43, 12, 2, hex("#ffe08a")).e(134, 46, 4, 1.6, hex("#ffffff"));
  },
  roma: (g, i, k) => {
    gok(g, "#4a90e0", "#ffd8b0", 38);
    // stone arches that nobody has finished tidying up
    for (let row = 0; row < 3; row++) {
      const y = 12 + row * 13;
      for (let x = 84 + row * 2; x < W; x += 13) g.r(x, y, 13, 13, hex("#d8b48a")).r(x, y, 13, 1, hex("#f8dcb0")).e(x + 6, y + 6, 4, 4, hex("#6a4a5a")).r(x + 2, y + 6, 9, 7, hex("#6a4a5a"));
    }
    for (let x = 76; x < 98; x++) g.r(x, 0, 1, Math.max(0, Math.round(34 - (x - 76) * 1.5 + Math.sin(x) * 1.5)), blend(hex("#4a90e0"), hex("#ffd8b0"), 0.35));
    for (const [x, h] of [[12, 34], [40, 28], [66, 38]]) g.r(x, 54 - h, 2, h, hex("#7a4a34")).e(x + 1, 52 - h, 15, 4.4, hex("#2f7a4a")).e(x - 3, 50 - h, 8, 2.6, hex("#4a9a5a"));
    g.r(0, 54, W, 16, hex("#b8a498"));
    for (let y = 55; y < 70; y += 4) for (let x = (y % 8) * 2; x < W; x += 9) g.r(x, y, 7, 3, hex((x + y) % 5 ? "#c8b4a6" : "#a89486"));
    if (k === "cesme") {
      g.r(46, 20, 92, 34, hex("#f0e0c8")).r(46, 20, 92, 3, hex("#ffffff"));
      for (const x of [52, 74, 104, 126]) g.r(x, 23, 5, 28, hex("#ffffff")).r(x + 4, 23, 1, 28, hex("#cfc0a8"));
      g.e(92, 32, 10, 10, hex("#c8b49a")).r(88, 28, 8, 20, hex("#fff6e8")).e(92, 26, 3.4, 3.6, hex("#fff6e8")).e(92, 56, 52, 6, hex("#e8dcc8")).e(92, 55, 49, 5, hex("#4fc8e0"));
      for (let q = 0; q < 22; q++) g.p(60 + ((q * 13 + i * 3) % 64), 46 + ((q * 5 + i * 2) % 8), hex("#eaffff"));
    }
  },
};
/** On the way: a coach at two in the morning, a wing, the side of a road, a booth. */
const YOLU: Record<string, (g: Pix, i: number, k: string) => void> = {
  kaptan: (g, i) => {
    g.r(0, 0, W, H, hex("#2a2048")).r(0, 0, W, 5, hex("#4a3a7a"));
    for (let q = 0; q < 6; q++) {
      g.r(3 + q * 29, 8, 26, 22, hex("#130b1b")).r(4 + q * 29, 9, 24, 20, hex("#1a1a4a"));
      for (let k = 0; k < 4; k++) g.r(5 + q * 29 + ((k * 11 + i * 7) % 20), 12 + k * 4, 4, 1, hex(k % 2 ? "#ffd98a" : "#ff8a8a"));
    }
    for (let q = 0; q < 6; q++) g.r(8 + q * 29, 36, 18, 26, hex("#130b1b")).r(9 + q * 29, 37, 16, 24, hex("#7a3a6a")).r(9 + q * 29, 37, 16, 5, hex("#fff2d0"));
    g.r(0, 62, W, 8, hex("#1a1230")).r(0, 62, W, 1, hex("#ff4fa3"));
  },
  mola: (g, i) => {
    gok(g, "#0e0a2a", "#3a2a6a", 40);
    g.r(20, 14, 136, 44, hex("#e8dcc8")).r(20, 14, 136, 9, hex("#c0344a")).r(20, 14, 136, 1, hex("#ff8a9a"));
    for (let q = 0; q < 5; q++) g.r(26 + q * 26, 28, 20, 18, hex("#ffe6a0")).r(26 + q * 26, 28, 20, 1, hex("#ffffff")).r(30 + q * 26, 38, 12, 8, hex("#c8a060"));
    for (let q = 0; q < 20; q++) g.r(24 + q * 7, 17, 3, 3, hex((q + i) % 3 ? "#ffd23f" : "#ffffff"));
    g.r(0, 58, W, 12, hex("#4a4468")).r(0, 58, W, 1, hex("#8a84b0"));
    g.r(150, 30, 40, 26, hex("#f4ecff")).r(150, 34, 40, 8, hex("#4a6ab0")).e(160, 57, 5, 5, hex("#130b1b"));
  },
  cam: (g, i) => {
    g.r(0, 0, W, H, hex("#d8dcec")).r(0, 0, W, 6, hex("#f4f6ff"));
    for (const x of [22, 74, 126]) {
      g.e(x + 13, 26, 15, 18, hex("#a8b0cc")).e(x + 13, 26, 13, 16, hex("#3f9af0"));
      for (let k = 0; k < 4; k++) g.e(x + 6 + ((k * 7 + i) % 16), 34 + (k % 3) * 2, 5, 2, hex("#ffffff"));
    }
    g.l(74, 34, 100, 27, hex("#c8d0e8")).l(74, 35, 100, 28, hex("#ffffff")).r(97, 22, 3, 7, hex("#e0443a"));
    for (let q = 0; q < 4; q++) g.r(8 + q * 44, 46, 26, 24, hex("#2a3a7a")).r(8 + q * 44, 46, 26, 5, hex("#fff2d0"));
  },
  lastik: (g, i) => {
    gok(g, "#6ac0f0", "#fff0d0", 34);
    tepe(g, 30, 5, 38, "#b8a868", 1, 50);
    g.r(0, 50, W, 20, hex("#5a5670")).r(0, 50, W, 1, hex("#e8e0d0"));
    for (let x = (i * 2) % 20; x < W; x += 24) g.r(x, 67, 12, 1, hex("#fff2d0"));
  },
  tabela: (g) => {
    gok(g, "#5ab4ee", "#fff4d8", 34);
    tepe(g, 32, 6, 44, "#c0b070", 0.4, 50);
    g.r(0, 50, W, 20, hex("#5a5670")).r(0, 50, W, 1, hex("#e8e0d0"));
    for (const [x, y, ink] of [[96, 8, "#2f6ac0"], [96, 21, "#8a5a3a"], [96, 34, "#2fa866"]] as const) g.r(x, y, 60, 11, hex("#ffffff")).r(x + 1, y + 1, 58, 9, hex(ink)).r(x + 6, y + 3, 30, 2, hex("#ffffff")).r(x + 6, y + 6, 20, 1, hex("#ffffff")).l(x + 46, y + 5, x + 53, y + 5, hex("#ffffff")).l(x + 50, y + 2, x + 53, y + 5, hex("#ffffff")).l(x + 50, y + 8, x + 53, y + 5, hex("#ffffff"));
    g.r(124, 45, 3, 14, hex("#8a92b0"));
  },
  sinirda: (g, i) => {
    chamber(g, "#c8d0e0", "#8a90a8", 50);
    g.r(96, 12, 62, 38, hex("#5a6a9a")).r(98, 14, 58, 22, hex("#cdf2ff")).r(98, 14, 58, 1, hex("#ffffff")).r(94, 38, 66, 4, hex("#8a5a40")).r(94, 38, 66, 1, hex("#c89a70")).r(110, 4, 34, 8, hex("#130b1b")).r(111, 5, 32, 6, hex(i % 2 ? "#7dffb0" : "#5adf90"));
    for (let q = 0; q < 6; q++) g.r(6 + q * 14, 46, 2, 14, hex("#c0c8dc")).r(6 + q * 14, 47, 14, 2, hex("#4a5aa0"));
  },
};
const kisiler = (w: World, c: Ctx, kim: string[], y: number, hop: (n: number) => number, x0 = 70): void => {
  // whoever is along: in a row, the small ones in front
  kim.slice(0, 4).forEach((k, i) => {
    const kid = k.startsWith("cocuk:") ? w.player.love.kids[Number(k.slice(6))] : undefined;
    stamp(c, kid ? kid.look : lookOf(w, k), x0 - 24 - i * 15, y - hop(i + 1), { dir: 2, pose: i % 2 ? "idle" : "talk", step: 0 });
  });
};

/** What a journey looks like while it asks something. */
export function yolPic(w: World, at: At): string {
  const p = w.player,
    v = p.yol,
    q = v?.at ?? v?.soz,
    y = yerOf(q?.yer ?? "agva") ?? YERLER[0],
    [, id] = at.id.split(":"),
    kim = q?.kim ?? [];
  if (id === "anahtar") return kapi(w, kim);
  if (id === "kart") return kartci(w, y.id, kim);
  const key = `gezi|${y.id}|${id}|${kim.join()}|${sig(p.look)}`;
  return film(key, (g, c, i, hop, put) => {
    (YOLU[id] ?? YERI[y.id])(g, i, id);
    put();
    const seat = id === "kaptan" || id === "cam",
      other = OBUR[id];
    if (seat) {
      stamp(c, p.look, 76, 66, { dir: 2, pose: "sit", step: 0 });
      kisiler(w, c, kim.slice(0, 1), 66, () => 0, 71);
      if (other) stamp(c, matchLookOf(other), 134, 66 - hop(1), { dir: 2, pose: "talk", step: 0, flip: true });
      return;
    }
    kisiler(w, c, kim, 66, hop, 78);
    stamp(c, p.look, 78, 66 - hop(0), { dir: 2, pose: id === "tabela" ? "phone" : "idle", step: 0 });
    if (id === "lastik") araba(c, 126, 62, 0);
    if (id === "vespa") scooter(c, 122, 62);
    if (other) stamp(c, matchLookOf(other), 124, 66 - hop(2), { dir: 2, pose: "talk", step: 0, flip: true });
  });
}
/** Who talks, where somebody does. */
const OBUR: Record<string, string> = { dolap: "evsahibi", lokum: "amca", feribot: "esi", tur: "arabaci", mantar: "arabaci", gondol: "gondolcu", borek: "teyze", magara: "gelin1", horon: "asik", cay: "teyze", telkari: "usta", dugun: "damat", bufe: "asci", animasyon: "asik", kapi: "gondolcu", hacapuri: "teyze", kahve: "usta", kopru: "evsahibi", musaka: "teyze", mubadele: "nezihe", vespa: "gelin1", yankesici: "kapkacci", kaptan: "sofor", mola: "sofor", sinirda: "memur", para: "amca" };
const araba = (c: Ctx, x: number, y: number, a: number): void => {
  const s = sight("araba", 1, a);
  c.drawImage(s.all, x + s.ox, y + s.oy);
};
const scooter = (c: Ctx, x: number, y: number): void => {
  const s = sight("scooter", 0, Math.PI);
  c.drawImage(s.all, x + s.ox, y + s.oy);
};
/** Eight in the morning in front of Yokuş Han: a white shuttle, a poster with a palm on it, whoever comes along. */
function kapi(w: World, kim: string[]): string {
  const p = w.player;
  return film(`servis|${kim.join()}|${sig(p.look)}`, (g, c, i, hop, put) => {
    gok(g, "#5a5ab0", "#ffc89a", 24);
    g.r(0, 6, 116, 46, hex("#8a6a9a")).r(0, 6, 116, 2, hex("#b08ac0")).r(6, 12, 100, 9, hex("#130b1b")).r(7, 13, 98, 7, hex("#1fa39a"));
    for (let q = 0; q < 14; q++) g.r(12 + q * 6, 15, 4, 3, hex(q % 5 === 4 ? "#1fa39a" : "#fff2d0"));
    g.r(8, 24, 26, 27, hex("#ffe6a0")).r(9, 25, 24, 25, hex("#3fa8e0")).r(9, 40, 24, 10, hex("#ffe0a0"));
    palmiye(g, 18, 46, 14);
    g.r(38, 24, 20, 28, hex("#130b1b")).r(39, 25, 18, 27, hex("#5a3a6a")).r(41, 27, 14, 14, hex("#ffe6a0")).r(62, 24, 42, 27, hex("#ffe6a0")).r(63, 25, 40, 25, hex("#fff6e0"));
    for (let q = 0; q < 6; q++) g.r(66 + (q % 3) * 12, 28 + Math.floor(q / 3) * 11, 9, 8, hex(["#ff8a5a", "#5ab0e8", "#7dbb5a", "#ffd23f", "#c86aa0", "#8d63ea"][q]));
    g.r(0, 52, W, 18, hex("#5a5480")).r(0, 52, W, 1, hex("#8a84b0"));
    put();
    const s = sight("panelvan", 4, Math.PI);
    c.drawImage(s.all, 146 + s.ox, 62 + s.oy - (i % 2));
    kisiler(w, c, kim, 66, hop, 84);
    stamp(c, p.look, 88, 66 - hop(0), { dir: 2, pose: "carry", step: 0 });
    stamp(c, matchLookOf("nalan"), 112, 64, { dir: 0, pose: "talk", step: 0 });
  });
}
/** A stand of cards that turns, and a box one has to believe in. */
function kartci(w: World, yer: string, kim: string[]): string {
  const p = w.player;
  return film(`kartci|${yer}|${kim.join()}|${sig(p.look)}`, (g, c, i, hop, put) => {
    YERI[yer](g, i, "kart");
    g.r(112, 14, 30, 46, hex("#130b1b"));
    for (let q = 0; q < 12; q++) {
      const x = 114 + (q % 3) * 9,
        y = 17 + Math.floor(q / 3) * 10;
      g.r(x, y, 8, 7, hex("#ffffff")).r(x + 1, y + 1, 6, 3, hex(["#4aa8e8", "#ff9a6a", "#5ab07a", "#8d63ea"][q % 4])).r(x + 1, y + 4, 6, 1, hex(["#e8d0a0", "#4a5aa0", "#3f8a4a"][q % 3]));
    }
    g.r(126, 60, 3, 8, hex("#8a92b0")).r(150, 36, 15, 20, hex("#130b1b")).r(151, 37, 13, 18, hex("#ffc21f")).r(151, 37, 13, 2, hex("#ffe27a")).r(153, 43, 9, 2, hex("#130b1b")).r(156, 56, 3, 12, hex("#5a5480"));
    put();
    kisiler(w, c, kim, 66, hop, 84);
    stamp(c, p.look, 90, 66 - hop(0), { dir: 2, pose: "carry", step: 0 });
  });
}
/** Pictures that are of an evening, a night or an hour before it is light. */
const AKSAMLIK = new Set(["elektrik", "begonvil", "balon", "ruzgar", "ova", "dugun"]);
/** While one is there and nothing is asked: the place itself, and whoever is along. */
export function uzakta(w: World): { pic: string; ad: string; alt: string } | null {
  const a = w.player.yol?.at,
    y = a && yerOf(a.yer);
  if (!a || !y) return null;
  const n = Math.max(1, dayOf(a.until) - dayOf(a.m) + 1),
    k = Math.min(n, dayOf(minuteOf(w)) - dayOf(a.m) + 1),
    tod = todOf(minuteOf(w)),
    gece = tod < 390 || tod >= 1170,
    // what the hour looks like there: the terrace with its candles is not shown at noon
    hour = y.sahne.filter((s) => AKSAMLIK.has(s.id) === gece),
    of = hour.length ? hour : y.sahne,
    l = of[(k + a.adim) % of.length].id,
    dim = gece && !AKSAMLIK.has(l);
  return {
    pic: film(`orada|${y.id}|${l}|${dim}|${a.kim.join()}|${sig(w.player.look)}`, (g, c, i, hop, put) => {
      YERI[y.id](g, i, l);
      if (dim) for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) g.p(u, v, blend(g.at(u, v), hex("#140c36"), 0.55));
      put();
      kisiler(w, c, a.kim, 66, hop, 92);
      stamp(c, w.player.look, 92, 66 - hop(0), { dir: 2, pose: "idle", step: 0 });
    }),
    ad: neredesin(w).replace("…", ""), alt: `${k}. gün / ${n}`,
  };
}

// ---- in the street, only nearer ----------------------------------------------------------------------------------------------------------------------------------------------
const CW = 20,
  CH = 15;
/** Behind it: house fronts, the trees of the square, or the water. */
export function arkasi(g: Pix, y: number, i: number, gece: boolean): void {
  const c = (s: string): number => (gece ? blend(hex(s), hex("#1c1244"), 0.5) : hex(s));
  if (y < 13) {
    for (let k = 0, x = -8; x < W; k++) {
      const wide = 34 + Math.floor(hash(k, 3) * 16),
        wall = c(["#c86a7a", "#5a8ab0", "#d8a86a", "#7a6ab0", "#5aa08a"][(k + Math.floor(y * 7)) % 5]);
      g.r(x, 0, wide, 38, wall).r(x + wide - 1, 0, 1, 38, dk(wall, 1.4)).r(x + 3, 14, wide - 7, 3, c("#fff2d0"));
      for (let q = x + 4; q < x + wide - 9; q += 11) {
        g.r(q, 2, 6, 8, hex(gece && hash(q, k) < 0.6 ? "#ffd98a" : "#4a5a8a")).r(q - 1, 10, 8, 1, lt(wall, 0.7)).r(q, 11, 7, 1, dk(wall, 0.7));
      }
      const glass = hex(gece ? "#ffe0a0" : "#a8d8f0");
      g.r(x + 4, 19, wide - 16, 17, glass).r(x + 4, 19, wide - 16, 2, dk(glass, 0.46)).r(x + wide - 11, 18, 7, 20, c("#5a3428"));
      g.l(x + 7, 29, x + 13, 23, lt(glass, 2)).l(x + 11, 28, x + 14, 25, lt(glass, 2)).p(x + wide - 10, 29, hex("#ffd23f"));
      x += wide;
    }
    g.r(0, 38, W, 7, c("#a89cb8")).r(0, 38, W, 1, c("#d8cce8"));
  } else if (y > 23.5) {
    gok(g, gece ? "#0e0a2a" : "#5ab4ee", gece ? "#2a2060" : "#e8f6f8", 24);
    for (let k = 0; k < 22; k++) g.r(k * 9, 18 + ((k * 5) % 4), 9, 7, c("#7a8ab0"));
    deniz(g, 24, 42, gece ? "#1a2a5a" : "#3f8fd0", i, gece ? "#ffd98a" : "#ffffff");
    g.r(0, 38, W, 2, c("#c0c8dc"));
    for (let x = 6; x < W; x += 20) g.r(x, 38, 2, 7, c("#c0c8dc"));
    g.r(0, 42, W, 3, c("#8a84a8"));
  } else {
    gok(g, gece ? "#0e0a2a" : "#7ac4f0", gece ? "#2a2060" : "#f0f4e0", 41);
    for (let k = 0; k < 6; k++) evi(g, k * 32 - 8, 40, 28, 22 + (k % 3) * 4, gece ? "#5a4a7a" : "#f0dcc0", gece ? "#4a2a4a" : "#b8543a", gece ? "#ffd98a" : "#4a6a9a");
    for (const x of [22, 150]) g.r(x, 20, 4, 24, c("#7a5238")).e(x + 2, 14, 18, 11, c("#3f8a4a")).e(x - 3, 10, 9, 6, c("#62aa5a"));
    g.r(0, 40, W, 5, c("#c8bca8"));
  }
  g.r(0, 45, W, 25, c(y < 13 ? "#7a7090" : "#b8aa9a"));
  for (let yy = 46; yy < 70; yy += 5) for (let x = (yy % 10) * 2; x < W; x += 17) g.r(x, yy, 11, 1, c(y < 13 ? "#8a80a4" : "#ccbeae"));
}
export function olayPic(w: World, at: At): string {
  const p = w.player,
    [k, id, step] = at.id.split(":"),
    o = olayDef(id);
  if (!o) return "";
  if (k === "dost") return esik(w, id);
  const m = minuteOf(w),
    gece = todOf(m) < 380 || todOf(m) >= 1200,
    real = w.olay?.id === id ? w.olay : null,
    // the same things, whether or not they still stand there
    yaka = id === "kapkac" && step === "0",
    f: World = { ...w, olay: { id, x: real?.x ?? o.yer[0][0], y: real?.y ?? o.yer[0][1], m, until: m + 20, st: "var", ...(yaka ? { yaka: 1 as const } : {}) } },
    y0 = f.olay!.y,
    mid = 96,
    feet = 60;
  return film(`olay|${at.id}|${gece}|${y0 < 13 ? 0 : y0 > 23.5 ? 2 : 1}|${sig(p.look)}`, (g, c, i, hop, put) => {
    arkasi(g, y0, i, gece);
    put();
    const X = (x: number): number => Math.round(mid + (x - f.olay!.x) * CW),
      Y = (y: number): number => Math.round(feet + (y - y0) * CH),
      list: [number, () => void][] = [];
    for (const q of olayAraclar(f)) {
      const s = sight(q.k, q.col, q.a);
      list.push([q.y, () => c.drawImage(s.all, X(q.x) + s.ox, Y(q.y) + s.oy)]);
    }
    for (const q of olayEsya(f, i * 420)) list.push([q.d, () => c.drawImage(q.th.cv, X(q.x) + q.th.ox, Y(q.y) + q.th.oy)]);
    const { ayakta, yatan } = olaydakiler(f, i * 420);
    for (const q of ayakta) list.push([q.y, () => stamp(c, q.look, X(q.x), Y(q.y) + q.low - (q.pose === "talk" ? hop(1) : 0), { dir: 2, pose: q.pose, step: 0, flip: q.fx < 0 })]);
    if (yatan) list.push([yatan.y, () => c.drawImage(fallen(yatan.look), X(yatan.x) - 21, Y(yatan.y) - 20)]);
    if (yaka) list.push([y0 + 0.3, () => stamp(c, matchLookOf("kapkacci"), 104, 66, { dir: 2, pose: "hurt", step: 0, flip: true })]);
    list.push([y0 + 0.42, () => stamp(c, p.look, yaka ? 76 : 46, 67 - hop(0), { dir: 2, pose: "idle", step: 0 })]);
    list.sort((a, b) => a[0] - b[0]).forEach((q) => q[1]());
  });
}
/** Somebody at the door who has come only to say so. */
function esik(w: World, id: string): string {
  const p = w.player,
    f = id === "cocuk" ? "defne" : (olayDef(id)?.sahne[0]?.f ?? "h1");
  return film(`esik|${id}|${sig(p.look)}`, (g, c, _i, hop, put) => {
    chamber(g, "#8a6a9a", "#6a4a5a", 50);
    g.r(76, 4, 42, 46, hex("#130b1b")).r(78, 6, 38, 44, hex("#d8cdb8")).r(78, 38, 38, 12, hex("#a89c90")).r(118, 6, 10, 46, hex("#7a4a34")).r(118, 6, 1, 46, hex("#b0704e")).e(125, 30, 1.6, 1.6, hex("#ffd23f"));
    g.r(20, 12, 26, 18, hex("#fff2d0")).r(22, 14, 22, 14, hex("#5a8ab0")).r(140, 40, 24, 12, hex("#5a3428")).r(142, 34, 5, 6, hex("#c86a4a")).e(144, 30, 5, 5, hex("#4fae6a"));
    put();
    stamp(c, matchLookOf(f), 97, 54 - hop(1), { dir: 0, pose: "carry", step: 0 });
    stamp(c, p.look, 62, 66 - hop(0), { dir: 2, pose: "idle", step: 0 });
  });
}

// ---- small work ------------------------------------------------------------------------------------------------------------------------------------------------------------------
export function ufakPic(w: World, at: At): string {
  const p = w.player,
    [k, id, who] = at.id.split(":");
  if (k === "kapida") return film(`gazete|${id}|${who}|${sig(p.look)}`, (g, c, _i, hop, put) => {
    // a landing before it is light: a bulb, two doors, one of them open a hand's breadth
    chamber(g, "#8fae9c", "#8a7f90", 50);
    g.r(0, 0, W, 20, hex("#d8cdb8")).r(0, 20, W, 1, hex("#6f8e7c"));
    for (const [x, on] of [[22, 0], [96, 1]] as const) g.r(x, 8, 34, 42, hex("#130b1b")).r(x + 2, 10, 30, 40, hex(on ? "#ffd98a" : "#7a4a34")).r(x + 26, 28, 2, 3, hex("#ffd23f")).r(x + 4, 52, 26, 4, hex(on ? "#c0344a" : "#5a6a4a"));
    g.r(60, 2, 1, 6, hex("#5a4a4a")).e(60.5, 9, 3, 3, hex("#fff6d8"));
    for (let y = -14; y < 15; y++) for (let x = -20; x < 21; x++) if (x * x * 0.6 + y * y < 200 && (x + y) % 2 === 0 && 9 + y >= 0) g.p(60 + x, 9 + y, blend(g.at(60 + x, 9 + y), hex("#ffe6a0"), 0.35));
    put();
    stamp(c, lookOf(w, who), 113, 56 - hop(1), { dir: 0, pose: "talk", step: 0 });
    stamp(c, p.look, 78, 66 - hop(0), { dir: 2, pose: "carry", step: 0 });
    // what is left of the bundle
    const t = new Pix(20, 14);
    t.r(1, 6, 17, 7, hex("#e8e4f0")).r(1, 6, 17, 1, hex("#ffffff")).r(1, 9, 17, 1, hex("#a8a4b8")).r(3, 2, 13, 5, hex("#f4f0fa")).r(5, 3, 8, 1, hex("#4a4460")).r(5, 5, 5, 1, hex("#8a84a0")).r(8, 1, 2, 12, hex("#c89a5a"));
    c.drawImage(t.line().canvas(), 46, 54);
  });
  return film(`cop|${id}|${sig(p.look)}`, (g, c, i, hop, put) => {
    arkasi(g, 11, i, true);
    // a lamp, and the round of light under it
    g.r(24, 2, 2, 50, hex("#130b1b")).r(20, 1, 10, 4, hex("#fff2d0"));
    for (let y = 5; y < 62; y++) for (let x = -Math.floor(y * 0.6); x < y * 0.6; x++) if ((x + y) % 2 === 0 && 25 + x >= 0) g.p(25 + x, y, blend(g.at(25 + x, y), hex("#ffe6a0"), 0.24));
    g.r(100, 30, 42, 28, hex("#130b1b")).r(101, 31, 40, 26, hex("#3a8a5a")).r(101, 31, 40, 3, hex("#6ac08a")).r(101, 50, 40, 7, hex("#2a6a44")).r(104, 57, 5, 4, hex("#130b1b")).r(133, 57, 5, 4, hex("#130b1b"));
    g.l(100, 30, 108, 16, hex("#130b1b")).l(108, 16, 146, 16, hex("#130b1b")).r(108, 17, 38, 3, hex("#5ab07a")).e(112, 30, 7, 5, hex("#2a2440")).e(124, 29, 8, 5, hex("#4a3a6a")).r(130, 24, 8, 6, hex("#c89a5a"));
    put();
    stamp(c, p.look, 84, 66 - hop(0), { dir: 2, pose: "carry", step: 0 });
    if (OBUR_COP[id]) stamp(c, matchLookOf(OBUR_COP[id]), 158, 66 - hop(1), { dir: 2, pose: "talk", step: 0, flip: true });
  });
}
const OBUR_COP: Record<string, string> = { rakip: "h1", kedi: "", cocuk: "ufak1" };
