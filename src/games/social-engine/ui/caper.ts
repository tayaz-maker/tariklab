// What it looks like in there: a corridor at night with a torch going round in it, a showroom with a dog asleep, a store of boxes under one
// bulb, a shop by day with everybody's hands up; and the kitchen table it was all thought over at. Four frames of each, drawn on the grid of
// the street by the hands that draw the weddings (ui/scene.ts). It comes after the first screen (core/late.ts).
import type { Look, World } from "../core/types.ts";
import { Pix, blend, dk, hex, lt, type Ink } from "../render/pix.ts";
import { faceLook } from "../render/folk.ts";
import { dayOf, minuteOf, todOf } from "../core/time.ts";
import { isWinter } from "../core/season.ts";
import { PH as H, PW as W, keep, stamp } from "./scene.ts";

const FRAMES = 4;
/** Everything there is seen in the light there is: night, evening or day. */
const dim = (g: Pix, how: "gece" | "aksam" | "gun"): void => {
  if (how === "gun") return;
  const to = hex(how === "gece" ? "#120a34" : "#5a2a5c"),
    by = how === "gece" ? 0.62 : 0.24;
  for (let i = 0; i < g.d.length; i++) g.d[i] = blend(g.d[i], to, by);
};
/** A cone of light from a hand: what it falls on is seen as it is. */
function torch(g: Pix, bright: Pix, x: number, y: number, a: number, far: number, wide: number): void {
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const dx = i - x,
      dy = (j - y) * 1.15,
      d = Math.hypot(dx, dy);
    if (d > far || d < 3) continue;
    const off = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - a), Math.cos(Math.atan2(dy, dx) - a)));
    if (off < wide * (0.8 + 0.2 * ((i + j) % 2))) g.p(i, j, blend(blend(g.at(i, j), bright.at(i, j), 0.86 - (d / far) * 0.45), hex("#ffe9a8"), 0.16));
  }
}
const wood = (g: Pix, y: number, col: string): void => {
  const c = hex(col);
  g.r(0, y, W, H - y, c);
  for (let j = y; j < H; j += 5) g.r(0, j, W, 1, dk(c, 1));
  for (let j = y, k = 0; j < H; j += 5, k++) for (let i = 8 + (k % 2) * 17; i < W; i += 34) g.r(i, j, 1, 5, dk(c, 1));
};
function pasaj(g: Pix): void {
  g.r(0, 0, W, H, hex("#c8a070"));
  for (let k = 0; k < 4; k++) {
    // arches with shutters down, one of them books
    const x = 6 + k * 43;
    g.r(x, 14, 32, 36, hex("#7a5236")).e(x + 16, 15, 16, 10, hex("#7a5236")).r(x + 2, 17, 28, 33, hex(k === 1 ? "#4a7a6a" : "#8a8fa0"));
    if (k !== 1) for (let y = 19; y < 50; y += 3) g.r(x + 2, y, 28, 1, hex("#6c7186"));
    else for (let y = 20; y < 48; y += 7) for (let i = 0; i < 9; i++) g.r(x + 3 + i * 3, y, 2, 6, hex(["#c04a3a", "#e8c060", "#3a7ac0", "#7dc05a", "#a86ad0"][(i + y) % 5]));
    g.r(x + 4, 7, 24, 5, hex("#2a1c3c")).r(x + 6, 9, 20, 1, hex(["#ffd76a", "#ff8fc2", "#7de0d8", "#b6e35a"][k]));
  }
  wood(g, 50, "#9a6a48");
  g.r(0, 50, W, 2, hex("#5a3a2a"));
  // the room of the management at the end: a door ajar, a safe behind it
  g.r(138, 12, 38, 40, hex("#e0c89a")).r(142, 16, 34, 36, hex("#5a4436")).r(148, 26, 22, 22, hex("#4a5270")).r(150, 28, 18, 18, hex("#6a7494")).e(159, 37, 4, 4, hex("#c8d0e4")).p(159, 37, hex("#2a1c3c")).r(158, 33, 1, 8, hex("#c8d0e4")).r(155, 36, 8, 1, hex("#c8d0e4")).r(150, 18, 12, 6, hex("#fff6ea")).r(151, 19, 10, 1, hex("#e2304a"));
}
function galeri(g: Pix): void {
  g.r(0, 0, W, H, hex("#d8dce8")).r(0, 6, W, 34, hex("#9cc4e0"));
  for (let x = 0; x < W; x += 29) g.r(x, 6, 2, 34, hex("#5a6480"));
  g.r(0, 2, W, 5, hex("#2f5fd0")).r(10, 3, 60, 3, hex("#ffffff"));
  for (let y = 46; y < H; y += 6) for (let x = (y / 6) % 2 < 1 ? 0 : 7; x < W; x += 14) g.r(x, y, 7, 6, hex("#c4c8d8"));
  for (const [x, col] of [[14, "#e0402f"], [66, "#23b06a"]] as const) {
    const c = hex(col);
    g.r(x, 37, 42, 10, c).r(x + 9, 29, 23, 9, c).r(x + 11, 31, 9, 6, hex("#1c1244")).r(x + 21, 31, 9, 6, hex("#1c1244")).r(x, 37, 42, 1, lt(c, 1)).r(x, 45, 42, 2, dk(c, 1)).e(x + 9, 48, 5, 5, hex("#231c34")).e(x + 33, 48, 5, 5, hex("#231c34")).e(x + 9, 48, 2, 2, hex("#c8d0e4")).e(x + 33, 48, 2, 2, hex("#c8d0e4")).r(x + 14, 24, 14, 4, hex("#fff6ea")).r(x + 16, 25, 10, 1, hex("#e2304a"));
  }
  // the desk, the safe under a frame, and Alarm
  g.r(118, 40, 34, 4, hex("#8a5a3a")).r(121, 44, 3, 16, hex("#6a4028")).r(146, 44, 3, 16, hex("#6a4028")).r(154, 34, 20, 26, hex("#4a5270")).r(156, 36, 16, 22, hex("#6a7494")).e(164, 47, 3, 3, hex("#c8d0e4")).r(157, 14, 15, 12, hex("#7a5236")).r(159, 16, 11, 8, hex("#ffd98a")).r(161, 20, 7, 3, hex("#c04a3a"));
}
function dog(g: Pix, i: number): void {
  const up = i % 4 === 1 ? 1 : 0;
  g.e(103, 62 - up, 9, 4 + up, hex("#8a5a3a")).e(112, 62, 4, 3, hex("#a8724a")).r(114, 59, 2, 3, hex("#6a4028")).r(94, 63, 4, 1, hex("#6a4028"));
  for (let k = 0; k < 3; k++) if ((i + k) % 4 < 2) g.r(117 + k * 4, 54 - k * 5, 3, 1, hex("#ffffff")).r(118 + k * 4, 55 - k * 5, 1, 1, hex("#ffffff")).r(117 + k * 4, 56 - k * 5, 3, 1, hex("#ffffff"));
}
function ambar(g: Pix, i: number): void {
  g.r(0, 0, W, H, hex("#7a7f8e"));
  for (let x = 0; x < W; x += 6) g.r(x, 0, 1, 48, hex("#6a6f7e"));
  g.r(0, 48, W, H - 48, hex("#5a5666")).r(0, 48, W, 1, hex("#403c50"));
  for (const [x, y, n] of [[4, 30, 0], [24, 30, 1], [44, 30, 2], [14, 12, 3], [34, 12, 4], [96, 30, 5], [116, 30, 6], [136, 30, 7], [156, 30, 8], [106, 12, 9], [126, 12, 10], [146, 12, 11]] as const) {
    const c = hex(n % 4 === 3 ? "#c8925a" : "#d8a468");
    g.r(x, y + 1, 19, 17, c).r(x, y + 1, 19, 1, lt(c, 1)).r(x + 18, y + 1, 1, 17, dk(c, 1)).r(x, y + 17, 19, 1, dk(c, 2)).r(x + 8, y + 1, 3, 17, hex("#f0d8a8"));
    if (n % 3 === 0) g.r(x + 2, y + 9, 5, 4, hex("#e2304a")).p(x + 4, y + 10, hex("#ffffff"));
    if (n === 8) g.r(x + 2, y + 6, 14, 5, hex("#fff6ea")).r(x + 4, y + 8, 10, 1, hex("#5a4636"));
  }
  const sway = [0, 2, 0, -2][i];
  g.l(88, 0, 88 + sway, 12, hex("#2a1c3c")).r(86 + sway, 12, 5, 3, hex("#4a5270")).e(88 + sway, 16.5, 2.5, 2.5, hex("#fff2a0"));
}
function dukkan(g: Pix): void {
  g.r(0, 0, W, H, hex("#f0dcb8"));
  for (const y of [6, 19]) {
    g.r(6, y + 11, 164, 2, hex("#8a5a3a"));
    for (let x = 8, k = y; x < 166; x += 7, k++) g.r(x, y + 3 - (k % 3), 5, 8 + (k % 3), hex(["#e2506a", "#3a7ac0", "#ffc93f", "#7dc05a", "#a86ad0", "#ff8a5a", "#7de0d8"][k % 7])).r(x + 1, y + 5, 3, 2, hex("#fff6ea"));
  }
  wood(g, 52, "#b07a50");
}
function counter(g: Pix, open: boolean): void {
  g.r(86, 42, 84, 4, hex("#a86a40")).r(88, 46, 80, 18, hex("#8a5230")).r(88, 46, 80, 1, hex("#6a3a20"));
  for (let x = 94; x < 166; x += 12) g.r(x, 50, 8, 10, hex("#9a6038"));
  g.r(146, 33, 16, 9, hex("#4a5270")).r(148, 35, 9, 3, hex("#7dffb0")).r(144, open ? 40 : 41, 18, 2, hex("#2a1c3c"));
  if (open) g.r(136, 40, 10, 3, hex("#6a7494")).r(137, 39, 3, 2, hex("#7dc05a")).r(141, 39, 3, 2, hex("#7dc05a"));
  g.r(98, 36, 9, 6, hex("#fff6ea")).r(100, 34, 5, 2, hex("#e2506a"));
}
/** The one with the bag: dark clothes, and the bag as heavy as it is. */
const bag = (c: CanvasRenderingContext2D, x: number, feet: number, full: number): void => {
  const s = 5 + Math.round(full / 14);
  c.fillStyle = "#2a1c3c";
  c.fillRect(x, feet - s - 1, s + 2, s + 1);
  c.fillStyle = "#6a5a8a";
  c.fillRect(x + 1, feet - s, s, s - 1);
  c.fillStyle = "#8a7ab0";
  c.fillRect(x + 1, feet - s, s, 1);
};
/** What is going on inside, four frames side by side. */
export function caperPic(w: World): string {
  const p = w.player,
    q = p.isler?.now;
  if (!q) return "";
  const keeper = q.who ? w.npcs.find((n) => n.id === q.who) : undefined,
    hands = q.hands.map((id) => w.npcs.find((n) => n.id === id)).filter((n) => !!n).map((n) => faceLook(n!.id, n!.look)),
    folk = w.npcs.filter((n) => n.id !== q.who && n.id !== "kenan").slice(3, 3 + Math.min(3, q.eyes ?? 0)).map((n) => faceLook(n.id, n.look)),
    hour = q.k === "kasa" || q.style === "kilik" ? "gun" : q.style === "sert" ? "aksam" : "gece",
    me: Look = q.style === "kilik" ? { ...p.look, top: 1 } : p.look;
  return keep(`is|${q.k}|${q.style}|${q.who ?? ""}|${q.hands.join()}|${Math.round(q.bag / 14)}|${q.noise >= 60}|${q.eyes ?? 0}|${w.seed}|${p.name}`, () => {
    const cv = document.createElement("canvas");
    cv.width = W * FRAMES;
    cv.height = H;
    const c = cv.getContext("2d")!;
    for (let i = 0; i < FRAMES; i++) {
      c.save();
      c.translate(W * i, 0);
      c.beginPath();
      c.rect(0, 0, W, H);
      c.clip();
      const g = new Pix(W, H),
        hop = (j: number): number => ((i + j) % 2 ? 1 : 0);
      if (q.k === "pasaj") pasaj(g);
      else if (q.k === "galeri") {
        galeri(g);
        dog(g, i);
      } else if (q.k === "ambar") ambar(g, i);
      else dukkan(g);
      if (hour !== "gun") {
        const bright = new Pix(W, H);
        bright.d.set(g.d);
        dim(g, hour);
        if (hour === "gece") {
          torch(g, bright, 58, 40, -0.25 + [0, 0.12, 0.2, 0.08][i], 118, 0.34);
          if (q.k === "ambar") torch(g, bright, 88 + [0, 2, 0, -2][i], 15, Math.PI / 2, 60, 0.8);
        }
      }
      if (q.noise >= 60 && q.k !== "kasa") for (let y = 0; y < H; y++) for (let x = i % 2 ? 0 : W - 26; x < (i % 2 ? 26 : W); x++) if ((x + y) % 2) g.p(x, y, blend(g.at(x, y), hex(i % 2 ? "#ff3a4a" : "#3a7aff"), 0.4)); // somebody has rung somebody
      if (keeper) {
        c.drawImage(g.canvas(), 0, 0);
        stamp(c, faceLook(keeper.id, keeper.look), 122, 60 - hop(0), { dir: 0, pose: "hurt" });
        const top = new Pix(W, H);
        counter(top, q.bag > 0);
        c.drawImage(top.canvas(), 0, 0);
        folk.forEach((l, j) => stamp(c, l, 16 + j * 15, 66 - hop(j), { dir: 2, pose: "hurt" }));
        stamp(c, me, 72, 67, { dir: 2, pose: "punch", step: 1 });
        bag(c, 58, 68, q.bag);
      } else {
        c.drawImage(g.canvas(), 0, 0);
        if (q.style === "sert") for (const [j, x] of [126, 141].entries()) stamp(c, faceLook(w.npcs[j + 5].id, w.npcs[j + 5].look), x, 64 - hop(j), { dir: 0, pose: "hurt" });
        hands.forEach((l, j) => stamp(c, l, 32 - j * 16, 66 - hop(j), { dir: 2, pose: "walk", step: (i + j * 2) % 4 }));
        stamp(c, me, 54, 67, { dir: 2, pose: q.style === "kilik" ? "carry" : "walk", step: i });
        if (q.style !== "kilik") bag(c, 40, 68, q.bag);
      }
      c.restore();
    }
    return cv;
  });
}

/** The table from above: what has been put on it is what is known. */
export function tablePic(w: World): string {
  const q = w.player.isler?.plan,
    key = q ? `${q.k}|${q.facts.join()}|${q.kit.join()}|${q.hands.length}|${q.style}` : "bos";
  return keep(`masa|${key}`, () => {
    const g = new Pix(W, H);
    g.r(0, 0, W, H, hex("#7a4a2c"));
    // a checked cloth, with a corner that never lies flat
    const cell = (x: number, y: number): Ink => hex((Math.floor(x / 6) + Math.floor(y / 6)) % 2 ? "#e8485c" : (Math.floor(x / 6) % 2 ? "#fff6ea" : "#f6b8b8"));
    for (let y = 3; y < H - 3; y++) for (let x = 5; x < W - 5; x++) g.p(x, y, cell(x, y));
    g.r(5, H - 4, W - 10, 1, hex("#a82a3c"));
    const plate = (x: number, y: number, r: number, c = "#ffffff"): void => void g.e(x + 1, y + 1.5, r, r * 0.8, hex("#a82a3c")).e(x, y, r, r * 0.8, hex(c)).e(x, y, r - 3, (r - 3) * 0.8, hex("#e8e4f0"));
    const glass = (x: number, y: number): void => void g.e(x, y, 4, 3.4, hex("#ffffff")).e(x, y, 3, 2.4, hex("#b04a20")).p(x - 1, y - 1, hex("#ffd98a"));
    if (!q) {
      plate(88, 35, 17);
      g.r(66, 26, 2, 18, hex("#c8d0e4")).r(108, 26, 2, 18, hex("#c8d0e4")).e(130, 20, 4, 3, hex("#ffffff")).p(130, 20, hex("#2a1c3c"));
      return g.canvas();
    }
    // the salt is the building; bread, the street in front of it
    g.r(80, 20, 16, 20, hex("#c8d0e4")).r(80, 20, 16, 1, hex("#ffffff")).r(82, 22, 12, 12, hex("#ffffff")).r(82, 16, 12, 5, hex("#9aa4c0"));
    for (let k = 0; k < 3; k++) g.p(85 + k * 3, 18, hex("#2a1c3c"));
    g.r(40, 48, 96, 7, hex("#d8a060")).r(40, 48, 96, 1, hex("#f0c890"));
    for (let x = 44; x < 134; x += 9) g.r(x, 50, 3, 3, hex("#fff0c8"));
    // what has been looked at: a fork at the door, an olive by the clock, a napkin with everything on it
    if (q.facts.includes("giris")) g.r(70, 24, 2, 16, hex("#e8ecf8")).r(68, 18, 1, 7, hex("#e8ecf8")).r(70, 18, 1, 7, hex("#e8ecf8")).r(72, 18, 1, 7, hex("#e8ecf8")).r(73, 32, 7, 1, hex("#ffc93f"));
    if (q.facts.includes("saat")) {
      plate(118, 24, 10);
      for (let k = 0; k < 12; k += 3) g.r(Math.round(118 + Math.cos((k / 6) * Math.PI) * 5), Math.round(24 + Math.sin((k / 6) * Math.PI) * 4), 2, 2, hex("#3a5a2a"));
      g.l(118, 24, 121, 20, hex("#2a1c3c")).l(118, 24, 115, 23, hex("#2a1c3c"));
    }
    if (q.facts.includes("icerisi")) {
      g.r(22, 14, 30, 22, hex("#fff6ea")).r(22, 14, 30, 1, hex("#ffffff"));
      for (let y = 18; y < 34; y += 4) g.r(25, y, 12 + ((y * 7) % 12), 1, hex("#5a4636"));
      g.r(42, 26, 6, 6, hex("#e2304a")).r(44, 28, 2, 2, hex("#fff6ea"));
    }
    for (let k = 0; k < q.hands.length; k++) g.r(142 + k * 9, 30, 2, 14, hex("#c8d0e4")).e(143 + k * 9, 28, 3, 4, hex("#e8ecf8"));
    glass(60 - q.hands.length * 2, 60);
    for (let k = 0; k < q.hands.length; k++) glass(72 + k * 12, 60);
    // the lemon is Komiser Kenan: always there, always a little too near
    g.e(150, 58, 6, 4, hex("#ffd84a")).e(149, 57, 3, 2, hex("#fff2a0")).p(156, 58, hex("#c49a20"));
    if (q.kit.includes("yelek")) g.r(12, 44, 14, 13, hex("#ff8a3a")).r(17, 44, 4, 5, hex("#7a4a2c")).r(12, 51, 14, 2, hex("#fff6ea"));
    if (q.kit.includes("telsiz")) g.r(30, 43, 5, 11, hex("#2a1c3c")).r(31, 38, 1, 5, hex("#2a1c3c")).r(31, 45, 3, 3, hex("#7dffb0"));
    if (q.kit.includes("minibus")) g.r(100, 57, 20, 8, hex("#fff6ea")).r(102, 58, 5, 3, hex("#1c1244")).r(109, 58, 5, 3, hex("#1c1244")).e(104, 65, 2, 2, hex("#231c34")).e(116, 65, 2, 2, hex("#231c34"));
    if (q.style) g.l(88, 42, 88, 47, hex("#ffc93f")).l(88, 42, q.style === "sessiz" ? 72 : q.style === "kilik" ? 88 : 104, 40, hex("#ffc93f"));
    return g.canvas();
  });
}

/** Koğuş 7: bunks on both sides, a barred window the day goes by behind, a kettle, and one mark on the wall for every morning. */
export function wardPic(w: World): string {
  const p = w.player,
    s = p.kogus;
  if (!s) return "";
  const m = minuteOf(w),
    tod = todOf(m),
    dark = tod < 400 || tod >= 1170,
    marks = Math.max(1, dayOf(m) - dayOf(s.m0) + 1),
    cold = isWinter(m),
    what = p.career.at?.what ?? "",
    glass = what === "ziyaret",
    n = w.npcs.find((q) => q.id === p.love.who && p.love.stage >= 3) ?? [...w.npcs].filter((q) => p.met[q.id]).sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0))[0];
  return keep(`kogus|${marks}|${dark}|${cold}|${glass ? n?.id : ""}|${w.seed}|${p.name}`, () => {
    const cv = document.createElement("canvas");
    cv.width = W * FRAMES;
    cv.height = H;
    const c = cv.getContext("2d")!;
    for (let i = 0; i < FRAMES; i++) {
      c.save();
      c.translate(W * i, 0);
      c.beginPath();
      c.rect(0, 0, W, H);
      c.clip();
      const g = new Pix(W, H),
        hop = (j: number): number => ((i + j) % 2 ? 1 : 0);
      if (glass && n) {
        // one pane, two receivers, and a hand on it from either side
        g.r(0, 0, W, H, hex("#b8bcc8")).r(0, 46, W, H - 46, hex("#8a8f9e")).r(0, 45, W, 2, hex("#5a6078"));
        g.r(86, 0, 4, H, hex("#6a7494")).r(82, 6, 12, 38, hex("#cfe6f2")).r(82, 6, 12, 1, hex("#ffffff")).l(84, 40, 92, 12, hex("#ffffff"));
        for (const x of [30, 146]) g.r(x - 5, 8, 10, 12, hex("#e2e6f0")).r(x - 3, 10, 6, 1, hex("#8a8f9e")).r(x - 3, 13, 5, 1, hex("#8a8f9e"));
        c.drawImage(g.canvas(), 0, 0);
        stamp(c, p.look, 66, 66, { dir: 2, pose: "phone", step: hop(0) });
        stamp(c, faceLook(n.id, n.look), 112, 66, { dir: 2, pose: "phone", step: hop(1), flip: true });
        c.fillStyle = "#e8b890";
        c.fillRect(80, 40, 3, 5);
        c.fillRect(93, 40, 3, 5);
        c.restore();
        continue;
      }
      g.r(0, 0, W, H, hex("#c8ccd2")).r(0, 30, W, 22, hex("#7fa08c")).r(0, 30, W, 1, hex("#5f8070")).r(0, 52, W, H - 52, hex("#8a8680"));
      for (let x = 0; x < W; x += 16) g.r(x, 52, 1, H - 52, hex("#7a7670"));
      // the window
      g.r(74, 6, 30, 18, hex("#5a6078")).r(76, 8, 26, 14, hex(dark ? "#1c1244" : cold ? "#c8d4e4" : "#7cc8f2"));
      if (dark) g.e(96, 12, 2.5, 2.5, hex("#fff2c0")).p(82, 11, hex("#ffffff")).p(88, 17, hex("#ffffff"));
      else g.r(79 + i * 2, 11, 8, 2, hex("#ffffff")).r(81 + i * 2, 10, 4, 1, hex("#ffffff"));
      for (let x = 80; x < 102; x += 5) g.r(x, 8, 1, 14, hex("#4a5068"));
      // bunks, two high, and whoever is asleep in them
      for (const [x, k] of [[4, 0], [36, 1], [112, 2], [144, 3]] as const) {
        for (const y of [20, 42]) {
          const b = hex(["#8a5a5a", "#5a6a8a", "#7a7a4a", "#5a7a6a"][(k + (y > 30 ? 1 : 0)) % 4]);
          g.r(x, y, 28, 5, b).r(x, y, 28, 1, lt(b, 1)).r(x, y + 5, 28, 2, hex("#4a5068")).r(x + 1, y - 2, 7, 3, hex("#fff6ea"));
          if ((k + (y > 30 ? 1 : 0)) % 3 === 0) g.r(x + 8, y - 3 + (i % 4 === 1 ? 0 : 1), 17, 3, lt(b, 1)).e(x + 5, y - 2, 2.5, 2, hex("#d8a078"));
        }
        g.r(x, 12, 2, 46, hex("#4a5068")).r(x + 27, 12, 2, 46, hex("#4a5068"));
      }
      // a mark for every morning, in fives
      for (let k = 0; k < Math.min(marks, 45); k++) {
        const x = 70 + (k % 20) * 2 + Math.floor((k % 20) / 5),
          y = 32 + Math.floor(k / 20) * 6;
        if (k % 5 === 4) g.l(x - 8, y + 3, x - 1, y, hex("#fff6ea"));
        else g.r(x, y, 1, 4, hex("#fff6ea"));
      }
      // the stove, the kettle, and what comes out of it
      g.r(82, 54, 14, 9, hex("#3a3444")).r(83, 57, 12, 3, hex(i % 2 ? "#ff8a3a" : "#ffb04a")).r(84, 48, 10, 6, hex("#c8d0e4")).r(94, 50, 3, 1, hex("#c8d0e4")).r(87, 46, 4, 2, hex("#8a92a8"));
      for (let k = 0; k < 3; k++) g.p(89 + ((i + k) % 2), 43 - k * 3, hex("#ffffff"));
      if (dark) dim(g, "aksam");
      c.drawImage(g.canvas(), 0, 0);
      stamp(c, { skin: 1, hair: 6, style: 1, top: 9, bottom: 1, build: 0, extra: 2 }, 108, 67, { dir: 0, pose: "tea", step: hop(1) });
      stamp(c, p.look, 72, 67, { dir: 2, pose: what === "gun" ? "idle" : "tea", step: hop(0) });
      c.restore();
    }
    return cv;
  });
}
