// The days that come once, and the evenings that come again, as they are looked at while something is asked (sim/time/donem.ts): ice on a bonnet, a lamp that
// swings, a square full of slippers, chairs with their legs in the air, windows that clap, a basket on a string, sixteen small faces, boxes, a hundred and
// four lanterns. Drawn by the same hands as everything else; nobody in them is anybody. It comes after the first screen (core/late.ts).
import type { Career, Look, World } from "../../core/types.ts";
import { hash } from "../../core/rng.ts";
import { faceLook } from "../../render/folk.ts";
import { Pix, blend, dk, hex } from "../../render/pix.ts";
import { sight } from "../../render/wheels.ts";
import { matchLookOf } from "../../sim/people/yuzsuz.ts";
import { roomAt } from "../../world/district.ts";
import { BIT } from "../../sim/body/wear.ts";
import { film } from "../crime/nizam.ts";
import { chamber, lampOf } from "../street/quarter.ts";
import { PH as H, PW as W, stamp } from "../scene.ts";
import { arkasi, bulut, deniz, evi, gok } from "../play/yol.ts";

type At = NonNullable<Career["at"]>;
type Ctx = CanvasRenderingContext2D;
const sig = (l: Look): string => Object.values(l).join();
const lookOf = (w: World, id: string): Look => {
  const n = w.npcs.find((q) => q.id === id);
  return n ? faceLook(n.id, n.look) : matchLookOf(id);
};
/** Half a face, for whoever stands near somebody in those years. */
const yarim = (l: Look): Look => ({ ...l, extra: l.extra | BIT.agiz });
const HALK = ["nuri", "hatice", "elif", "riza", "sukran", "ozan", "feride", "kadir", "meltem", "baris"];
/** Some of the quarter, standing about. */
const kalabalik = (w: World, c: Ctx, hop: (k: number) => number, at: [number, number][], half = false, pose: "idle" | "talk" | "tea" | "carry" | "phone" = "talk"): void => {
  at.map(([x, y], k) => ({ x, y, k })).sort((a, b) => a.y - b.y).forEach(({ x, y, k }) => {
    const l = lookOf(w, HALK[k % HALK.length]);
    stamp(c, half ? yarim(l) : l, x, y - hop(k), { dir: 2, pose: k % 3 === 2 ? "idle" : pose, step: 0, flip: k % 2 === 1 });
  });
};
const tas = (g: Pix, n: number, i: number, y0 = 0): void => {
  for (let k = 0; k < n; k++) g.r(Math.floor(hash(k, i, 3) * W), y0 + Math.floor(hash(k, i, 5) * (H - y0)), k % 4 ? 2 : 3, k % 4 ? 2 : 3, hex(k % 3 ? "#ffffff" : "#cfe0f2"));
};
/** A front with windows, some of them lit. */
const cephe = (g: Pix, wall: string, lit: (k: number) => boolean, night: boolean): void => {
  const c = night ? blend(hex(wall), hex("#1c1244"), 0.55) : hex(wall);
  g.r(0, 0, W, H, c);
  for (let j = 0; j < 3; j++) for (let k = 0; k < 6; k++) {
    const x = 8 + k * 28,
      y = 4 + j * 22,
      on = lit(j * 6 + k);
    g.r(x, y, 20, 15, hex("#fff2d0")).r(x + 1, y + 1, 18, 13, on ? hex("#ffd98a") : night ? hex("#241a5e") : hex("#8fc4e0")).r(x + 10, y + 1, 1, 13, hex("#fff2d0")).r(x - 1, y + 15, 22, 2, dk(c, 1));
  }
};
const mum = (g: Pix, x: number, y: number, i: number): void => {
  g.r(x, y, 2, 5, hex("#fff6e0")).p(x, y - 1 - (i % 2), hex("#ffd23f")).p(x + 1, y - 1, hex("#ff9f43")).p(x, y - 2, hex("#fff2c0"));
  for (let b = -13; b < 14; b++) for (let a = -13; a < 14; a++) if (a * a + b * b < 160 && (a + b + i) % 2 === 0 && x + a >= 0 && x + a < W && y + b >= 0 && y + b < H) g.p(x + a, y + b, blend(g.at(x + a, y + b), hex("#ffb45a"), 0.3));
};
const koli = (g: Pix, x: number, y: number, w = 16, h = 12): void => void g.r(x, y - h, w, h, hex("#130b1b")).r(x + 1, y - h + 1, w - 2, h - 2, hex("#c8965a")).r(x + 1, y - h + 1, w - 2, 1, hex("#e8bc84")).r(x + (w >> 1) - 1, y - h + 1, 3, h - 2, hex("#e8dcc0"));

const MERYEM: Look = { skin: 2, hair: 6, style: 6, top: 11, bottom: 3, build: 1, extra: 576 };

type Cizim = (w: World, p: Look, g: Pix, c: Ctx, i: number, hop: (k: number) => number, put: () => void) => void;
const RESIM: Record<string, Cizim> = {
  dolu: (w, p, g, c, i, hop, put) => {
    arkasi(g, 11, i, true);
    tas(g, 60, 9, 46);
    put();
    const s = sight("araba", 3, 0);
    c.drawImage(s.all, 112 + s.ox, 60 + s.oy);
    const h = new Pix(56, 22);
    // a carpet over it, with its fringe
    h.r(4, 2, 46, 12, hex("#8a1f3a")).r(6, 4, 42, 8, hex("#c0344a")).r(12, 6, 30, 4, hex("#ffc86a")).r(20, 7, 14, 2, hex("#8a1f3a"));
    for (let k = 0; k < 15; k++) h.r(4 + k * 3, 14, 1, 3, hex("#ffe6b0"));
    if (w.player.cars.length) c.drawImage(h.line().canvas(), 84, 27);
    stamp(c, p, 46, 67 - hop(0), { dir: 2, pose: "carry", step: 0 });
    stamp(c, lookOf(w, "feride"), 24, 66 - hop(1), { dir: 2, pose: "idle", step: 0 });
    const f = new Pix(W, H);
    tas(f, 34, i);
    c.drawImage(f.canvas(), 0, 0);
  },
  sarsinti: (w, p, g, c, i, _hop, put) => {
    const dx = [0, 2, -1, 1][i % 4];
    if (roomAt(Math.floor(w.player.x), Math.floor(w.player.y)) === 0) {
      arkasi(g, 18, i, false);
      for (const [x, y] of [[40, 6], [58, 3], [76, 8], [92, 4], [120, 7]]) g.l(x + dx, y + (i % 2), x + 3 + dx, y + 2, hex("#ffffff")).l(x + 3 + dx, y + 2, x + 6 + dx, y + (i % 2), hex("#ffffff"));
      g.r(132 + dx, 22 + i * 8, 8, 7, hex("#c86a4a")).e(136 + dx, 20 + i * 8, 5, 4, hex("#4fae6a"));
      put();
      stamp(c, p, 74 + dx, 66, { dir: 2, pose: "hurt", step: 0 });
      stamp(c, matchLookOf("h2"), 104 - dx, 66, { dir: 2, pose: "talk", step: 0, flip: true });
      return;
    }
    chamber(g, "#c8a8d8", "#8a6a5a", 46);
    g.l(88, 0, 88 + dx * 5, 13, hex("#5a4a3a")).r(82 + dx * 5, 12, 13, 6, hex("#ffd98a")).r(82 + dx * 5, 12, 13, 1, hex("#fff2d0"));
    g.r(14 + dx, 12, 30, 34, hex("#6a4a3a")).r(16 + dx, 14, 26, 14, hex("#8a6a4a")).r(16 + dx, 30, 26, 14, hex("#8a6a4a")).r(24 - dx, 6 + (i % 2), 6, 6, hex("#5ab0ea")).r(34 + dx * 2, 7, 5, 5, hex("#ff8a5a"));
    g.r(140 - dx, 10, 24, 18, hex("#fff2d0")).r(142 - dx, 12, 20, 14, hex("#8fc4e0"));
    // a table with somebody under it
    put();
    stamp(c, p, 104, 64, { dir: 2, pose: "sit", step: 0 });
    const t = new Pix(70, 26);
    t.r(0, 0, 70, 5, hex("#b07a4a")).r(0, 0, 70, 1, hex("#e0a870")).r(3, 5, 4, 20, hex("#8a5a3a")).r(63, 5, 4, 20, hex("#8a5a3a"));
    c.drawImage(t.line().canvas(), 70 + dx, 36);
  },
  meydan: (w, p, g, c, i, hop, put) => {
    gok(g, "#5ab0ea", "#e8f4f0", 22);
    deniz(g, 22, 36, "#3a8ad0", i);
    g.r(0, 36, W, 34, hex("#c8b8a8")).r(0, 36, W, 1, hex("#f0e4d4"));
    for (let y = 40; y < 70; y += 6) for (let x = (y % 12) * 2; x < W; x += 19) g.r(x, y, 12, 1, hex("#b8a898"));
    put();
    kalabalik(w, c, hop, [[18, 54], [36, 50], [58, 53], [120, 51], [142, 55], [160, 50], [100, 50], [30, 68], [150, 69]], false, "tea");
    stamp(c, p, 86, 68 - hop(0), { dir: 2, pose: "carry", step: 0 });
  },
  catlak: (_w, p, g, c, _i, hop, put) => {
    chamber(g, "#e8d8b8", "#8a6a5a", 50);
    let x = 60,
      y = 3;
    for (let k = 0; k < 26; k++) {
      const nx = x + Math.round((hash(k, 5) - 0.32) * 5),
        ny = y + 1 + Math.floor(hash(k, 7) * 2);
      g.l(x, y, nx, ny, hex("#5a4a4a")).p(nx + 1, ny, hex("#fff6e0"));
      x = nx;
      y = ny;
    }
    g.r(112, 8, 22, 26, hex("#ffffff")).r(112, 8, 22, 6, hex("#ff5c4a")).r(116, 18, 3, 3, hex("#4a3a6a")).r(122, 18, 3, 3, hex("#4a3a6a")).r(128, 18, 3, 3, hex("#ff5c4a")).r(116, 24, 3, 3, hex("#4a3a6a")).r(122, 24, 3, 3, hex("#4a3a6a"));
    put();
    stamp(c, p, 46, 66 - hop(0), { dir: 2, pose: "idle", step: 0 });
  },
  haber: (_w, p, g, c, i, hop, put) => {
    chamber(g, "#4a3a6a", "#2a2040", 48);
    g.r(104, 12, 52, 32, hex("#130b1b")).r(106, 14, 48, 28, hex(i % 2 ? "#3a6ac0" : "#3460b4")).r(110, 30, 40, 10, hex("#e8ecff")).r(112, 32, 30, 2, hex("#4a4460")).r(112, 36, 22, 2, hex("#4a4460")).e(130, 23, 5, 5, hex("#ffd8b0")).r(125, 27, 11, 4, hex("#2a2440")).r(118, 44, 24, 6, hex("#5a3428"));
    for (let y = 14; y < 66; y++) for (let x = 40; x < 104; x++) if ((x + y) % 2 === 0) g.p(x, y, blend(g.at(x, y), hex("#6a9aff"), 0.18));
    put();
    stamp(c, p, 62, 64 - hop(0), { dir: 2, pose: "sit", step: 0 });
  },
  kapandi: (w, p, g, c, _i, hop, put) => {
    g.r(0, 0, W, 46, hex("#8a5a4a")).r(8, 4, 118, 40, hex("#130b1b")).r(10, 6, 114, 36, hex("#4a3a5a"));
    for (const x of [20, 56, 92]) {
      g.r(x, 28, 24, 3, hex("#b07a4a")).r(x + 11, 31, 2, 11, hex("#8a5a3a"));
      for (const dx of [2, 13]) g.r(x + dx, 18, 8, 3, hex("#e8b87a")).r(x + dx, 21, 8, 7, hex("#c8965a")).r(x + dx, 10, 1, 8, hex("#e8b87a")).r(x + dx + 7, 10, 1, 8, hex("#e8b87a"));
    }
    g.r(58, 12, 22, 16, hex("#ffffff")).r(61, 15, 16, 1, hex("#4a4460")).r(61, 18, 16, 1, hex("#4a4460")).r(61, 21, 10, 1, hex("#4a4460")).r(68, 25, 4, 2, hex("#ff5c4a"));
    g.r(134, 4, 30, 42, hex("#130b1b")).r(136, 6, 26, 40, hex("#ffd98a")).r(0, 46, W, 24, hex("#a89a9a")).r(0, 46, W, 1, hex("#d8ccc4"));
    put();
    stamp(c, lookOf(w, "riza"), 149, 54 - hop(1), { dir: 0, pose: "tea", step: 0 });
    stamp(c, p, 112, 67 - hop(0), { dir: 2, pose: "idle", step: 0 });
  },
  alkis: (w, p, g, c, i, _hop, put) => {
    cephe(g, "#c86a7a", (k) => hash(k, 11) < 0.75, true);
    put();
    // a head and two hands in every window that is lit
    for (let j = 0; j < 3; j++) for (let k = 0; k < 6; k++) if (hash(j * 6 + k, 11) < 0.75) {
      const x = 8 + k * 28 + 6,
        y = 4 + j * 22 + 3,
        t = new Pix(12, 12),
        open = (i + j + k) % 2;
      t.r(3, 0, 6, 3, hex(["#3a2420", "#8a8a9a", "#c8843a", "#1a1420"][(j * 5 + k) % 4])).r(3, 2, 6, 5, hex(["#f0c098", "#c88a5a", "#e8b080"][(j + k) % 3])).r(2, 7, 8, 5, hex(["#4fe3e0", "#ff8a5a", "#5aa84a", "#ffd23f"][(j + k * 3) % 4]));
      t.r(open ? 0 : 4, open ? 5 : 6, 2, 2, hex("#f0c098")).r(open ? 10 : 6, open ? 5 : 6, 2, 2, hex("#f0c098"));
      if (j === 1 && k === 2) continue;
      c.drawImage(t.canvas(), x, y);
    }
    stamp(c, p, 74, 47, { dir: 2, pose: "talk", step: 0 });
    c.fillStyle = "#7a2f4a";
    c.fillRect(60, 41, 26, 4);
    void w;
  },
  kuyruk: (w, p, g, c, _i, hop, put) => {
    arkasi(g, 10, 0, true);
    g.r(118, 0, 58, 44, hex("#5a3428")).r(122, 6, 50, 8, hex("#ffc86a")).r(126, 8, 42, 4, hex("#8a3a2a")).r(122, 18, 32, 26, hex("#ffe6a0")).r(126, 22, 8, 4, hex("#c8843a")).r(138, 22, 8, 4, hex("#c8843a")).r(158, 16, 14, 28, hex("#ffd98a"));
    put();
    kalabalik(w, c, hop, [[108, 54], [94, 58], [80, 55], [66, 59], [50, 56], [34, 60], [18, 57], [6, 61]], true, "phone");
    stamp(c, yarim(p), 74, 69 - hop(0), { dir: 2, pose: "idle", step: 0 });
  },
  acildi: (w, p, g, c, _i, hop, put) => {
    gok(g, "#6ac0f0", "#f4f6e4", 26);
    bulut(g, 120, 9, 4);
    g.r(0, 26, W, 44, hex("#c8b8a8"));
    for (const [x, col] of [[6, "#c86a7a"], [128, "#5a8ab0"]] as const) evi(g, x, 38, 42, 34, col, "#a0443a");
    for (const x of [40, 82, 124]) g.r(x, 46, 22, 3, hex("#e8b87a")).r(x + 10, 49, 2, 11, hex("#8a5a3a")).r(x + 4, 42, 3, 4, hex("#c0482f")).r(x + 14, 42, 3, 4, hex("#c0482f"));
    put();
    kalabalik(w, c, hop, [[34, 58], [66, 60], [112, 59], [150, 60]], false, "tea");
    stamp(c, lookOf(w, "riza"), 20, 68 - hop(2), { dir: 2, pose: "carry", step: 0 });
    stamp(c, p, 92, 68 - hop(0), { dir: 2, pose: "talk", step: 0 });
  },
  subat: (w, p, g, c, _i, hop, put) => {
    arkasi(g, 9, 1, false);
    for (let y = 0; y < 44; y++) for (let x = 0; x < W; x++) if ((x + y) % 2) g.p(x, y, blend(g.at(x, y), hex("#8a94a8"), 0.5));
    for (const [x, y] of [[96, 58], [113, 58], [130, 58], [147, 58], [104, 46], [121, 46], [138, 46], [112, 34], [129, 34]]) koli(g, x, y);
    put();
    kalabalik(w, c, hop, [[84, 60], [60, 57], [166, 62]], false, "carry");
    stamp(c, p, 40, 67 - hop(0), { dir: 2, pose: "carry", step: 0 });
  },
  misafir: (w, p, g, c, _i, hop, put) => {
    chamber(g, "#d8c4a0", "#8a6a5a", 48);
    g.r(118, 6, 40, 28, hex("#fff2d0")).r(120, 8, 17, 24, hex("#2a2a6a")).r(139, 8, 17, 24, hex("#3a3478"));
    lampOf(g, 128, 18);
    for (const x of [58, 76, 94]) g.r(x, 40, 10, 3, hex("#c8965a")).r(x, 30, 1, 10, hex("#c8965a")).r(x + 1, 43, 1, 8, hex("#8a5a3a")).r(x + 8, 43, 1, 8, hex("#8a5a3a"));
    g.r(18, 36, 20, 15, hex("#6a4a8a")).r(18, 36, 20, 1, hex("#a07ac8")).r(25, 33, 6, 3, hex("#4a3060"));
    put();
    // seventy, from Antakya, with a scarf of her own
    stamp(c, MERYEM, 104, 64 - hop(1), { dir: 2, pose: "tea", step: 0, flip: true });
    stamp(c, p, 72, 66 - hop(0), { dir: 2, pose: "carry", step: 0 });
    void w;
  },
  yuzuncu: (w, p, g, c, i, hop, put) => {
    gok(g, "#0e0a2a", "#3a2a6a", 34);
    for (let k = 0; k < 40; k++) g.p((k * 47) % W, (k * 13) % 26, hex("#cfc4ff"));
    deniz(g, 34, 52, "#1c2a6a", i, "#ffc86a");
    g.r(0, 52, W, 18, hex("#4a4060")).r(0, 52, W, 1, hex("#8a7ab0"));
    for (let k = 0; k < 13; k++) {
      const x = 6 + k * 13,
        y = 38 + ((k * 5) % 7);
      g.r(x, y, 5, 6, hex(["#ff5c4a", "#ffffff", "#ffd23f"][k % 3])).p(x + 2, y + 2, hex("#fff6d8")).r(x + 2, 60 - (y - 38), 2, 5, blend(hex("#1c2a6a"), hex("#ffb45a"), 0.5));
    }
    put();
    kalabalik(w, c, hop, [[14, 64], [40, 62], [62, 65], [114, 63], [138, 65], [160, 62]], false, "carry");
    stamp(c, p, 88, 68 - hop(0), { dir: 2, pose: "carry", step: 0 });
  },
  sepet: (_w, p, g, c, i, hop, put) => {
    cephe(g, "#5a8ab0", (k) => k === 3, false);
    g.r(0, 58, W, 12, hex("#a89a9a"));
    g.l(102, 14, 102, 40 + (i % 2), hex("#fff2d0")).r(96, 40 + (i % 2), 13, 9, hex("#130b1b")).r(97, 41 + (i % 2), 11, 7, hex("#c8965a")).r(97, 43 + (i % 2), 11, 1, hex("#8a5a3a")).r(100, 38 + (i % 2), 5, 3, hex("#ffffff"));
    put();
    const t = new Pix(14, 12);
    t.r(4, 0, 6, 3, hex("#d8d4e4")).r(4, 3, 6, 5, hex("#f0c098")).r(2, 8, 10, 4, hex("#8a5ab0"));
    c.drawImage(t.canvas(), 95, 5);
    stamp(c, yarim(p), 78, 67 - hop(0), { dir: 2, pose: "carry", step: 0 });
  },
  ekran: (_w, _p, g, _c, i, _hop, put) => {
    chamber(g, "#8a7ab0", "#5a3a4a", 60);
    g.r(26, 2, 124, 56, hex("#130b1b")).r(28, 4, 120, 50, hex("#241a3e"));
    for (let k = 0; k < 16; k++) {
      const x = 30 + (k % 4) * 29,
        y = 5 + Math.floor(k / 4) * 12,
        on = (k * 7 + 3) % 5 !== 0;
      g.r(x, y, 27, 11, hex(on ? ["#c8a8d8", "#a8c8b0", "#d8c4a0", "#8fb4d0"][k % 4] : "#3a3056"));
      if (!on) continue;
      g.r(x + 9, y + 2, 9, 3, hex(["#3a2420", "#8a8a9a", "#c8843a", "#1a1420", "#e8c050"][k % 5])).r(x + 10, y + 4, 7, 5, hex(["#f0c098", "#c88a5a", "#e8b080"][k % 3])).r(x + 8, y + 9, 11, 2, hex(["#4fe3e0", "#ff8a5a", "#5aa84a"][k % 3])).p(x + 12, y + 6, hex("#2a2036")).p(x + 15, y + 6, hex("#2a2036"));
      if ((k + i) % 6 === 0) g.r(x, y, 27, 1, hex("#7dffb0")).r(x, y + 10, 27, 1, hex("#7dffb0")).r(x, y, 1, 11, hex("#7dffb0")).r(x + 26, y, 1, 11, hex("#7dffb0"));
    }
    g.r(70, 58, 36, 3, hex("#130b1b")).r(56, 61, 64, 5, hex("#4a4460")).r(56, 61, 64, 1, hex("#8a84a8"));
    put();
  },
  maya: (_w, p, g, c, i, hop, put) => {
    chamber(g, "#a8c8b0", "#8a7a6a", 44);
    g.r(66, 38, 96, 6, hex("#e8dcc8")).r(66, 44, 96, 18, hex("#b8a488"));
    g.r(100, 20, 16, 18, hex("#130b1b")).r(101, 21, 14, 16, hex("#d8f0f0")).r(101, 26 - (i % 2), 14, 11 + (i % 2), hex("#f4e4b8")).e(105, 30, 1.4, 1.4, hex("#ffffff")).e(110, 33, 1.4, 1.4, hex("#ffffff")).r(99, 18, 18, 3, hex("#ffffff"));
    g.e(140, 34, 13, 6, hex("#c8843a")).e(139, 32, 10, 4, hex("#e8b060")).l(132, 30, 136, 34, hex("#8a5a2a")).l(140, 29, 144, 33, hex("#8a5a2a"));
    put();
    stamp(c, p, 84, 62 - hop(0), { dir: 2, pose: "work", step: 0 });
  },
  berber: (_w, p, g, c, _i, hop, put) => {
    chamber(g, "#8fc0c8", "#6a8a90", 54);
    g.r(92, 4, 54, 46, hex("#fff2d0")).r(94, 6, 50, 42, hex("#c8e8f0")).l(98, 40, 122, 10, hex("#ffffff")).l(102, 42, 126, 12, hex("#ffffff"));
    put();
    stamp(c, p, 120, 47 - hop(0), { dir: 0, pose: "talk", step: 0 });
    stamp(c, p, 78, 67 - hop(0), { dir: 1, pose: "talk", step: 0 });
    c.fillStyle = "#c9d2e4";
    c.fillRect(88, 38, 7, 1);
    c.fillRect(88, 41, 7, 1);
  },
  hasta: (_w, p, g, c, _i, hop, put) => {
    chamber(g, "#6a5a8a", "#3a2a4a", 48);
    g.r(16, 6, 34, 26, hex("#fff2d0")).r(18, 8, 14, 22, hex("#9adcff")).r(34, 8, 14, 22, hex("#b8e8ff")).r(14, 4, 9, 30, hex("#c86a8a")).r(43, 4, 9, 30, hex("#c86a8a"));
    g.r(84, 34, 80, 5, hex("#8a5a3a")).r(84, 38, 80, 14, hex("#e8ecff")).r(84, 38, 80, 2, hex("#ffffff")).r(146, 32, 16, 8, hex("#ffffff")).r(84, 52, 4, 8, hex("#8a5a3a")).r(160, 52, 4, 8, hex("#8a5a3a"));
    g.r(62, 44, 12, 14, hex("#8a5a3a")).r(65, 38, 5, 6, hex("#ffffff")).r(66, 40, 3, 3, hex("#6a3a2a"));
    put();
    stamp(c, p, 108, 56 - hop(0), { dir: 2, pose: "sit", step: 0 });
  },
  iyi: (_w, p, g, c, i, hop, put) => {
    chamber(g, "#ffd8a0", "#8a6a5a", 46);
    g.r(110, 6, 36, 24, hex("#fff2d0")).r(112, 8, 15, 20, hex("#9adcff")).r(129, 8, 15, 20, hex("#b8e8ff"));
    g.r(76, 36, 80, 5, hex("#e8dcc8")).r(76, 41, 80, 20, hex("#b8a488")).r(94, 26, 11, 10, hex("#c08a3a")).l(105, 28, 112, 25, hex("#8a5a2a"));
    for (let k = 0; k < 3; k++) g.l(97 + k * 3, 22 - ((i + k) % 3) * 2, 98 + k * 3, 17 - ((i + k) % 3) * 2, hex("#fff6e0"));
    put();
    stamp(c, p, 64, 66 - hop(0), { dir: 2, pose: "idle", step: 0 });
  },
  elektrik: (w, p, g, c, i, hop, put) => {
    chamber(g, "#3a3060", "#241a40", 46);
    for (let k = 0; k < 6; k++) g.r(110 + k * 11, 46 - k * 6, 60, 6, hex("#4a3e74")).r(110 + k * 11, 46 - k * 6, 60, 1, hex("#6a5a9a"));
    for (const [x, y] of [[20, 40], [58, 42], [118, 40], [142, 28], [164, 16]]) mum(g, x, y, i);
    put();
    kalabalik(w, c, hop, [[36, 58], [74, 56], [128, 57]], false, "tea");
    stamp(c, p, 96, 67 - hop(0), { dir: 2, pose: "carry", step: 0 });
  },
  su: (w, p, g, c, i, hop, put) => {
    gok(g, "#6ab8e8", "#f4f0dc", 26);
    g.r(0, 26, W, 44, hex("#c0b0a0"));
    g.r(108, 4, 34, 44, hex("#e8dcc8")).r(108, 4, 34, 2, hex("#ffffff")).r(114, 12, 22, 22, hex("#c8b8a0")).r(122, 24, 6, 3, hex("#c08a3a")).r(124, 27, 2, 14 + (i % 2), hex("#9ae0ff")).r(112, 42, 26, 8, hex("#a89880")).r(114, 43, 22, 4, hex("#6ac0e8"));
    for (let k = 0; k < 7; k++) g.r(12 + k * 13, 56 + (k % 2) * 3, 9, 11, hex("#130b1b")).r(13 + k * 13, 57 + (k % 2) * 3, 7, 9, hex(["#5ab0ea", "#ffffff", "#ff8a5a", "#ffd23f"][k % 4])).r(15 + k * 13, 54 + (k % 2) * 3, 3, 3, hex("#4a4460"));
    put();
    stamp(c, lookOf(w, "sukran"), 158, 62 - hop(1), { dir: 2, pose: "talk", step: 0, flip: true });
    stamp(c, p, 104, 67 - hop(0), { dir: 2, pose: "carry", step: 0 });
  },
};
/** Five in the morning was too early to be glad; at ten everybody stands a little too close to everybody. */
RESIM.bitti = (w, p, g, c, _i, hop, put) => {
  gok(g, "#6ac0f0", "#f4f6e4", 26);
  bulut(g, 58, 8, 3);
  g.r(0, 26, W, 44, hex("#c8b8a8"));
  for (const [x, col] of [[4, "#5aa088"], [50, "#c89a5a"]] as const) evi(g, x, 38, 40, 32, col, "#a0443a");
  // the door the paper came off: the wood behind it has stayed lighter
  g.r(112, 0, 64, 42, hex("#7a3f52")).r(112, 41, 64, 1, hex("#5a2c3c")).r(120, 8, 22, 34, hex("#130b1b")).r(121, 9, 20, 33, hex("#8a5a3a")).r(126, 13, 10, 12, hex("#d8a878")).r(138, 27, 2, 2, hex("#ffd23f"));
  g.r(148, 10, 22, 18, hex("#130b1b")).r(149, 11, 20, 16, hex("#ffd98a")).r(158, 11, 1, 16, hex("#130b1b"));
  put();
  kalabalik(w, c, hop, [[22, 57], [31, 58], [58, 56], [67, 57], [150, 58], [159, 59]]);
  stamp(c, lookOf(w, "riza"), 104, 66 - hop(2), { dir: 2, pose: "talk", step: 0, flip: true });
  stamp(c, p, 95, 67 - hop(0), { dir: 2, pose: "talk", step: 0 });
};
RESIM.hafif = (_w, p, g, c, i, hop, put) => {
  chamber(g, "#4a3a6a", "#2a2040", 48);
  const dx = [0, 3, 0, -3][i % 4];
  g.l(88, 0, 88 + dx, 10, hex("#c8a868"));
  for (const k of [-8, -3, 3, 8]) g.l(88 + dx, 10, 88 + dx + k, 15, hex("#c8a868")).r(87 + dx + k, 15, 3, 4, hex("#ffd98a"));
  put();
  stamp(c, p, 62, 66 - hop(0), { dir: 2, pose: "phone", step: 0 });
};
export function donemPic(w: World, at: At): string {
  const id = at.id.split(":")[1],
    draw = RESIM[id];
  if (!draw) return "";
  const p = w.player.look,
    out = id === "sarsinti" && roomAt(Math.floor(w.player.x), Math.floor(w.player.y)) === 0;
  return film(`donem|${id}|${out}|${id === "dolu" ? w.player.cars.length > 0 : ""}|${sig(p)}`, (g, c, i, hop, put) => draw(w, p, g, c, i, hop, put));
}
