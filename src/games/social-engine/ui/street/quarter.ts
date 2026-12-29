// The life of the quarter, as it is looked at: the flat with a cat in it, the rooms with a day on their doors, a school with a curtain in it, a table for
// nine, three chairs on a pavement; and the shelf in the notebook with everything that stands on it. Nothing is loaded from anywhere. It comes after the
// first screen (core/late.ts).
import type { Look, Npc, World } from "../../core/types.ts";
import { tl } from "../../core/money.ts";
import { hash } from "../../core/rng.ts";
import { dateText, hm, minuteOf, todOf } from "../../core/time.ts";
import { cat, dog, faceLook } from "../../render/folk.ts";
import { Pix, blend, dk, hex, lt } from "../../render/pix.ts";
import { HARITA, ROZETLER, TAKIMLAR } from "../../world/play/shelf.ts";
import { HAREKETLER } from "../../world/people/wave.ts";
import { clubOf } from "../../sim/play/club.ts";
import { clueOf, hasPart, haveOf } from "../../sim/play/shelf.ts";
import { kopekOf } from "../../sim/people/kopek.ts";
import { emekOf } from "../../sim/street/meclis.ts";
import { petOf } from "../../sim/people/pet.ts";
import { bilinir, isOf, nerede, yollaWhy } from "../../sim/play/kart.ts";
import { semtiOf, ulkesi } from "../../sim/yer.ts";
import { DOLU, KART_AD, PAKET, PAKET_PL } from "../../world/play/kart.ts";
import { here } from "../../sim/family/party.ts";
import { emptyQuarter } from "../../sim/street/quarter.ts";
import { saidToday } from "../../sim/people/wave.ts";
import { momentView } from "../../sim/work/career.ts";
import { esc } from "../esc.ts";
import { stopped } from "./fame.ts";
import { icon } from "../icons.ts";
import { film, landing } from "../crime/nizam.ts";
import { PH as H, PW as W, keep, stamp } from "../scene.ts";

const sig = (l: Look): string => Object.values(l).join();
const lookOf = (w: World, id: string): Look | null => {
  const n = w.npcs.find((q) => q.id === id);
  return n ? faceLook(n.id, n.look) : null;
};
/** A wall, a floor, the line between them. */
export const chamber = (g: Pix, wall: string, floor: string, y = 44): void => {
  const plaster = hex(wall), boards = hex(floor);
  g.r(0, 0, W, y, plaster).r(0, y - 4, W, 1, lt(plaster, 0.45)).r(0, y - 3, W, 3, dk(plaster));
  g.r(0, y, W, H - y, boards).r(0, y, W, 1, dk(boards, 2)).r(0, y + 1, W, 2, dk(boards, 0.55));
  for (let row = y + 6; row < H; row += 6) {
    g.r(0, row, W, 1, dk(boards, 0.45));
    for (let x = (row * 11) % 43; x < W; x += 43) g.r(x, row - 5, 1, 5, dk(boards, 0.45)).r(x + 2, row - 4, 8, 1, lt(boards, 0.22));
  }
};
export const lampOf = (g: Pix, x: number, y: number): void => {
  g.r(x, y, 1, 14, hex("#8a7a5a")).r(x - 4, y - 5, 9, 6, hex("#ffd98a")).r(x - 4, y - 5, 9, 1, hex("#fff2d0")).r(x - 2, y + 14, 5, 1, hex("#5a4a3a"));
  for (let j = -16; j < 17; j++) for (let i = -16; i < 17; i++) if (i * i + j * j < 240 && (i + j) % 2 === 0 && x + i >= 0 && x + i < W && y + j >= 0 && y + j < H) g.p(x + i, y + j, blend(g.at(x + i, y + j), hex("#ffe6a0"), 0.28));
};
export const nightWindow = (g: Pix, x: number, y: number, night: boolean): void => {
  g.over(x + 2, y + 2, 34, 24, (c) => dk(c, 0.8));
  g.r(x, y, 34, 24, hex("#fff2d0")).r(x + 2, y + 2, 14, 20, hex(night ? "#1c1650" : "#9adcff")).r(x + 18, y + 2, 14, 20, hex(night ? "#241a5e" : "#b8e8ff"));
  g.r(x - 1, y + 23, 36, 1, hex("#d8b89a")).r(x + 2, y + 2, 14, 1, hex(night ? "#120c32" : "#7cc8f2")).r(x + 18, y + 2, 14, 1, hex(night ? "#1c1650" : "#9adcff"));
  if (!night) for (const a of [x + 4, x + 20]) g.l(a, y + 10, a + 5, y + 5, hex("#dff8ff")).l(a + 3, y + 10, a + 6, y + 7, hex("#dff8ff"));
  for (let k = 0; k < 7; k++) g.r(x + 3 + ((k * 5) % 28), y + 12 + ((k * 3) % 9), 2, 2, hex(night ? (k % 2 ? "#ffd23f" : "#ff8fc0") : "#e0a080"));
  if (night) g.e(x + 26, y + 6, 2, 2, hex("#fff2d0"));
};

// ---- a cat ------------------------------------------------------------------------------------------------------------------------------------------------------
/** The living room of an evening: the chair, the lamp, and whoever is on or beside or above it. */
function parlour(w: World, coat: number, what: string, night: boolean): string {
  const p = w.player;
  return film(`oda|${coat}|${what}|${night}|${sig(p.look)}`, (g, c, i, hop, put) => {
    chamber(g, night ? "#4a3a7a" : "#c8a8c0", night ? "#5a3a4a" : "#a8785a");
    nightWindow(g, 14, 8, night);
    // a sofa, a rug, a bowl
    g.r(62, 30, 56, 18, hex("#c0344a")).r(58, 34, 8, 18, hex("#a02a3e")).r(114, 34, 8, 18, hex("#a02a3e")).r(66, 38, 48, 10, hex("#e05a6a")).r(89, 38, 1, 10, hex("#a02a3e")).r(60, 52, 60, 2, hex("#3a1a24"));
    g.e(90, 61, 40, 6, hex(night ? "#3a2a5a" : "#8a6ab0")).e(90, 61, 34, 4, hex(night ? "#4a367a" : "#a88ac8"));
    g.r(142, 59, 12, 5, hex("#4fe3e0")).r(143, 59, 10, 1, hex(what === "ac" ? "#130b1b" : "#8a5a3a"));
    if (night) lampOf(g, 132, 26);
    if (what === "klavye") g.r(136, 40, 34, 3, hex("#8a5230")).r(140, 43, 2, 20, hex("#5a3422")).r(164, 43, 2, 20, hex("#5a3422")).r(150, 27, 15, 11, hex("#130b1b")).r(151, 28, 13, 9, hex(i % 2 ? "#7cf0c8" : "#9adcff")).r(156, 38, 4, 2, hex("#3a3450"));
    if (what === "bardak") g.r(136, 40, 34, 3, hex("#8a5230")).r(140, 43, 2, 20, hex("#5a3422")).r(164, 43, 2, 20, hex("#5a3422")).r(138 - (i === 3 ? 1 : 0), 34, 4, 6, hex("#bcd8ea")).r(138 - (i === 3 ? 1 : 0), 36, 4, 4, hex("#c04a20"));
    if (what === "kus") g.e(58, 62, 3, 2, hex("#a87a4a")).r(60, 59, 3, 3, hex("#a87a4a")).p(63, 60, hex("#ffb03a")).p(61, 60, hex("#130b1b"));
    put();
    stamp(c, p.look, 78, 56, { dir: 0, pose: what === "beste" ? "idle" : "sit", step: hop(0) });
    if (what === "kayip" || what === "veda0") return;
    const at: [number, number, "walk" | "sit" | "nap" | "eat"] = what === "klavye" || what === "bardak" ? [152, 28, "sit"] : what === "pencere" ? [30, 20, "sit"] : what === "kus" ? [38, 53, "sit"] : what === "ac" ? [138, 51, "eat"] : what === "koltuk" ? [104, 24, "sit"] : what === "beste" ? [128, 52, "walk"] : what === "veda" ? [92, 27, "nap"] : [94, 27, i % 2 ? "nap" : "nap"];
    c.drawImage(cat(coat, at[2], hop(1), what === "bardak" || what === "beste"), at[0], at[1]);
  });
}
/** The landing, the door ajar, and somebody on the mat who has been there for two days. */
function mat(w: World, coat: number, night: boolean): string {
  const p = w.player;
  return film(`paspas|${coat}|${night}|${sig(p.look)}`, (g, c, i, hop, put) => {
    chamber(g, "#d8cdb8", "#a89c90", 50);
    g.r(0, 30, W, 20, hex("#8fae9c")).r(0, 29, W, 1, hex("#6f8e7c"));
    g.r(66, 2, 44, 49, hex("#5a3422")).r(69, 5, 38, 46, hex("#ffd98a")).r(72, 8, 32, 30, hex("#ffe6b0")).r(104, 5, 12, 46, hex("#8a5230")).r(107, 9, 7, 16, hex("#7a4426")).r(107, 29, 7, 16, hex("#7a4426")).r(105, 27, 2, 3, hex("#ffd23f"));
    g.r(76, 12, 12, 9, hex("#7a4a2c")).r(77, 13, 10, 7, hex("#7cc8f2"));
    for (let y = 51; y < 68; y++) for (let x = 62 - (y - 51); x < 114 + (y - 51); x++) if ((x + y) % 2) g.p(x, y, blend(g.at(x, y), hex("#ffe6a0"), 0.5));
    g.r(68, 56, 40, 9, hex("#7a5a3a")).r(70, 58, 36, 5, hex("#96724c"));
    // the radiator inside, which is what it is about
    for (let k = 0; k < 6; k++) g.r(90 + k * 2, 32, 1, 12, hex("#ffffff"));
    if (night) for (let k = 0; k < g.d.length; k++) g.d[k] = blend(g.d[k], hex("#2a1a5e"), Math.max(0, Math.min(0.62, (Math.floor((Math.abs((k % W) - 88) - 34) / 6) * 6) / 62)));
    put();
    stamp(c, p.look, 82, 52, { dir: 0, pose: "idle", step: hop(0) });
    c.drawImage(cat(coat, "sit", i % 2, false), 82, 50);
  });
}

// ---- a dog --------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Where a dog is, there is a story: the first step of the stairs, a butcher's window, a lamp post with somebody holding on to it, a boat upside down, the stairs. */
function withDog(w: World, coat: number, what: string, other: Look | null, night: boolean): string {
  const p = w.player,
    dark = night || what === "kacti";
  return film(`kopek|${coat}|${what}|${dark}|${sig(p.look)}|${other ? sig(other) : ""}|${petOf(w)?.coat ?? ""}`, (g, c, i, hop, put) => {
    const home = ["havlama", "yatak", "hasta", "ikisi", "kveda"].includes(what),
      wag = i % 2;
    if (home) {
      chamber(g, dark ? "#3f4a7a" : "#b8c8b0", dark ? "#5a3a4a" : "#a8785a");
      nightWindow(g, 14, 8, dark);
      if (what === "yatak") g.r(64, 34, 84, 20, hex("#fff2d0")).r(64, 40, 84, 14, hex("#5a8ad8")).r(64, 40, 84, 2, hex("#8ab4f0")).r(66, 34, 16, 8, hex("#ffffff")).r(146, 28, 4, 28, hex("#7a4a2c")).r(62, 28, 4, 28, hex("#7a4a2c"));
      else g.r(62, 30, 56, 18, hex("#2f8a7a")).r(58, 34, 8, 18, hex("#246a5e")).r(114, 34, 8, 18, hex("#246a5e")).r(66, 38, 48, 10, hex("#4fb0a0")).r(60, 52, 60, 2, hex("#14302c"));
      g.e(96, 62, 42, 6, hex(dark ? "#4a2a3a" : "#c07a5a")).e(96, 62, 36, 4, hex(dark ? "#5e384a" : "#d8987a"));
      if (dark) lampOf(g, 132, 26);
      if (what === "havlama") g.r(150, 6, 20, 46, hex("#8a5230")).r(152, 8, 16, 44, hex("#a86a3a")).r(153, 52, 12, 2, hex("#fff6ea")).r(155, 52, 8, 1, hex("#8a8298"));
      if (what === "ikisi") g.r(142, 16, 26, 36, hex("#7a4a2c")).r(144, 18, 11, 32, hex("#96603a")).r(156, 18, 10, 32, hex("#96603a"));
    } else if (what === "incik") {
      chamber(g, "#e8e0d4", "#9a90a8", 50);
      g.r(20, 4, 100, 46, hex("#fff6ea")).r(24, 14, 92, 30, hex("#bcd8ea")).r(20, 4, 100, 8, hex("#c0344a"));
      for (let k = 0; k < 10; k++) g.r(20 + k * 10, 12, 10, 4, hex(k % 2 ? "#fff6ea" : "#c0344a"));
      for (const x of [36, 54, 72]) g.r(x, 16, 1, 6, hex("#8a8298")).e(x, 28, 4, 7, hex("#d8646a")).e(x, 25, 3, 3, hex("#f0b0a8"));
      g.r(94, 24, 13, 14, hex("#fff6ea")).r(96, 27, 9, 1, hex("#5a4a6a")).r(96, 30, 7, 1, hex("#5a4a6a")).r(96, 33, 8, 1, hex("#5a4a6a")).r(100, 23, 2, 2, hex("#f2445a"));
    } else if (what === "kacti") {
      for (let y = 0; y < H; y++) g.r(0, y, W, 1, y < 30 ? blend(hex("#1c1650"), hex("#4a3a8a"), y / 30) : y < 44 ? hex("#22306a") : hex("#8a7a9a"));
      for (let k = 0; k < 8; k++) g.r((k * 23 + 5) % W, 32 + ((k * 5) % 10), 9, 1, hex("#5a7ac8"));
      // somebody's team has won
      for (const [x, y, ink] of [[40, 10, "#ffd23f"], [120, 14, "#ff4fa3"], [84, 6, "#4fe3e0"]] as const) for (let k = 0; k < 8; k++) g.p(Math.round(x + Math.cos((k * Math.PI) / 4) * (3 + i * 2)), Math.round(y + Math.sin((k * Math.PI) / 4) * (3 + i)), hex(ink));
      g.e(112, 58, 34, 12, hex("#8a4a30")).r(78, 58, 68, 12, hex("#8a7a9a")).r(80, 56, 64, 2, hex("#5a2e20")).r(84, 47, 56, 1, hex("#b06a44")).r(106, 45, 12, 2, hex("#b06a44"));
    } else if (what === "basamak") {
      chamber(g, "#c8b8a8", "#8a7a86", 56);
      for (let k = 0; k < 7; k++) g.r(90 + k * 12, 56 - k * 7, W - 90 - k * 12, 7, hex(k % 2 ? "#a89a90" : "#b8aaa0")).r(90 + k * 12, 56 - k * 7, W - 90 - k * 12, 1, hex("#e0d4c8"));
      for (let k = 0; k < 7; k++) g.r(92 + k * 12, 34 - k * 7, 1, 22, hex("#5a4a56"));
      g.l(90, 33, 172, -14, hex("#7a4426"));
    } else {
      // a pavement, and what stands on it
      chamber(g, "#d89a78", "#a8a0b8", 48);
      for (let k = 0; k < 4; k++) g.r(8 + k * 44, 6, 26, 24, hex("#7a4a2c")).r(10 + k * 44, 8, 22, 20, hex(night ? "#ffd98a" : "#9adcff")).r(20 + k * 44, 8, 2, 20, hex("#7a4a2c"));
      g.r(0, 47, W, 2, hex("#6f6a86"));
      if (what === "korkan") g.r(138, 0, 4, 62, hex("#4a4256")).r(136, 60, 8, 3, hex("#3a3246"));
      if (what === "kapida") g.r(66, 0, 40, 48, hex("#5a3422")).r(70, 3, 32, 45, hex("#8a5230")).r(74, 8, 24, 14, hex("#9adcff")).r(58, 48, 56, 5, hex("#c8bcd4")).r(54, 53, 64, 5, hex("#b0a4c0")).r(96, 30, 2, 3, hex("#ffd23f"));
      if (night) for (let k = 0; k < g.d.length; k++) g.d[k] = blend(g.d[k], hex("#1c1650"), 0.34);
    }
    put();
    if (what === "kacti") {
      stamp(c, p.look, 70, 64, { dir: 2, pose: "idle", step: hop(0) });
      // two eyes under it, for whoever looks twice
      if (i !== 2) {
        c.fillStyle = "#ffd23f";
        c.fillRect(103, 55, 2, 1);
        c.fillRect(108, 55, 2, 1);
      }
      return;
    }
    if (what === "korkan" && other) stamp(c, other, 131, 62, { dir: 2, flip: true, pose: "idle", step: hop(1) });
    if (what === "ikisi") c.drawImage(cat(petOf(w)?.coat ?? 0, "sit", hop(1), true), 146, 1);
    const [x, y, act, flip, px, py]: [number, number, "walk" | "sit" | "nap", boolean, number, number] =
      what === "kapida" ? [76, 33, "sit", true, 40, 62] : what === "yatak" ? [92, 26, "nap", false, 40, 60] : what === "hasta" || what === "kveda" ? [104, 44, "nap", true, 86, 58] : what === "ikisi" ? [112, 42, "sit", false, 80, 56]
      : what === "incik" ? [82, 41, "sit", false, 62, 62] : what === "basamak" ? [84, 34, "sit", false, 70, 62] : what === "korkan" ? [84, 40, "sit", false, 70, 61] : what === "havlama" ? [120, 42, "sit", false, 84, 57] : [92, 42, "sit", true, 72, 62];
    stamp(c, p.look, px, py, { dir: what === "kveda" || what === "hasta" ? 0 : 2, pose: what === "hasta" || what === "kveda" || what === "ikisi" ? "sit" : "idle", step: hop(0) });
    c.drawImage(dog(coat, act, act === "nap" ? 0 : wag, flip, what !== "kapida"), x, y);
    if (what === "cuzdan") {
      c.fillStyle = "#7a4426";
      c.fillRect(88, 62, 8, 5);
      c.fillStyle = "#ffd23f";
      c.fillRect(91, 63, 2, 2);
    }
  });
}

// ---- a free Saturday, a first Thursday, a folder --------------------------------------------------------------------------------------------------------------------------
/** The shore with sacks on it, a kitchen with one very large pot, a class of people over seventy, a hall full of chairs; and what a pavement can be. */
function atWork(w: World, id: string, looks: Look[], night: boolean): string {
  const p = w.player;
  return film(`emek|${id}|${night}|${sig(p.look)}|${looks.map(sig).join("|")}`, (g, c, i, hop, put) => {
    const [a, b, d] = looks;
    let put2 = (): void => {};
    if (id === "kiyi") {
      for (let y = 0; y < H; y++) g.r(0, y, W, 1, y < 22 ? blend(hex("#9adcff"), hex("#ffe6c0"), y / 22) : y < 40 ? blend(hex("#4aa8e0"), hex("#7ccdf0"), (y - 22) / 18) : hex("#d8c8a8"));
      for (let k = 0; k < 9; k++) g.r((k * 21 + i * 3) % W, 25 + ((k * 7) % 13), 10, 1, hex("#d8f4ff"));
      for (let k = 0; k < 8; k++) g.e(8 + k * 23, 42, 8, 4, hex(k % 2 ? "#8f879e" : "#a79fb4")).e(8 + k * 23, 41, 6, 2, hex("#c4bccf"));
      for (const x of [22, 34, 148]) g.e(x, 60, 7, 6, hex("#2f8a5a")).e(x, 58, 6, 4, hex("#4fae78")).r(x - 1, 52, 3, 3, hex("#1f6a44"));
      g.r(96, 65, 7, 2, hex("#5a3422")).r(101, 63, 2, 2, hex("#5a3422"));
      put2 = () => {
        stamp(c, p.look, 80, 66, { dir: 2, pose: hop(0) ? "sweep" : "idle", step: hop(0) });
        if (a) stamp(c, a, 122, 64, { dir: 2, flip: true, pose: "idle", step: hop(1) });
        if (b) stamp(c, b, 52, 62, { dir: 0, pose: hop(1) ? "sweep" : "idle", step: hop(1) });
      };
    } else if (id === "asevi") {
      chamber(g, "#e8dcc8", "#a8785a", 46);
      g.r(8, 6, 40, 20, hex("#c8b89c"));
      for (let k = 0; k < 5; k++) g.r(11 + k * 7, 10, 5, 14, hex(["#e0443a", "#ffc93f", "#4fae55", "#fff6ea", "#8a5230"][k])).r(11 + k * 7, 10, 5, 2, hex("#8f879e"));
      g.r(74, 40, 62, 18, hex("#8a8fa8")).r(74, 40, 62, 2, hex("#c4cad8"));
      g.r(88, 20, 34, 21, hex("#a9b4cc")).r(88, 20, 34, 3, hex("#e0e6f4")).r(84, 26, 4, 3, hex("#5f6478")).r(122, 26, 4, 3, hex("#5f6478")).r(90, 19, 30, 2, hex("#e07a2a"));
      for (let k = 0; k < 4; k++) g.e(94 + k * 7, 14 - ((i + k) % 3) * 3, 3, 2, hex("#fff6ea"));
      for (let k = 0; k < 4; k++) g.r(20 + k * 13, 48, 9, 3, hex("#fff6ea")).r(21 + k * 13, 47, 7, 1, hex("#e07a2a"));
      g.r(14, 51, 54, 4, hex("#8a5230")).r(18, 55, 3, 12, hex("#5a3422")).r(60, 55, 3, 12, hex("#5a3422"));
      put2 = () => {
        stamp(c, p.look, 78, 62, { dir: 2, pose: "carry", step: hop(0) });
        if (a) stamp(c, a, 142, 60, { dir: 2, flip: true, pose: "idle", step: hop(1) });
        if (b) stamp(c, b, 38, 67, { dir: 0, pose: "idle", step: hop(1) });
      };
    } else if (id === "okuma") {
      chamber(g, "#7a5a4a", "#8a5a3a", 46);
      g.r(50, 5, 76, 28, hex("#5a3422")).r(53, 8, 70, 22, hex("#2f5a48")).r(58, 12, 2, 8, hex("#fff6ea")).r(62, 12, 2, 8, hex("#fff6ea")).r(58, 12, 6, 1, hex("#fff6ea")).r(58, 16, 6, 1, hex("#fff6ea")).r(72, 12, 1, 8, hex("#fff6ea")).r(72, 12, 4, 1, hex("#fff6ea")).r(72, 16, 4, 1, hex("#fff6ea")).r(72, 19, 5, 1, hex("#fff6ea")).r(76, 13, 1, 3, hex("#fff6ea")).r(77, 17, 1, 2, hex("#fff6ea")).r(88, 23, 26, 1, hex("#bcd8c8")).r(88, 26, 20, 1, hex("#bcd8c8"));
      for (const x of [34, 80, 126]) g.r(x, 50, 28, 4, hex("#c08a58")).r(x, 50, 28, 1, hex("#e0b080")).r(x + 2, 54, 2, 12, hex("#5a3422")).r(x + 24, 54, 2, 12, hex("#5a3422")).r(x + 8, 48, 10, 2, hex("#fff6ea"));
      lampOf(g, 160, 22);
      put2 = () => {
        if (a) stamp(c, a, 134, 47, { dir: 2, flip: true, pose: "idle", step: hop(1) });
        if (b) stamp(c, b, 92, 58, { dir: 0, pose: "sit", step: hop(0) });
        if (d) stamp(c, d, 46, 58, { dir: 0, pose: "sit", step: hop(1) });
        stamp(c, p.look, 112, 64, { dir: 2, flip: true, pose: "idle", step: hop(0) });
        c.fillStyle = "#c08a58";
        c.fillRect(80, 50, 28, 4);
        c.fillRect(34, 50, 28, 4);
      };
    } else if (id === "meclis") {
      chamber(g, "#c8b89c", "#8a5a3a", 40);
      g.r(12, 5, 44, 26, hex("#5a3422")).r(14, 7, 40, 22, hex("#e4ecd8")).r(14, 17, 40, 3, hex("#8f879e")).r(22, 7, 3, 22, hex("#8f879e")).r(42, 7, 3, 22, hex("#8f879e")).r(14, 25, 40, 4, hex("#6ab4e0")).r(28, 10, 10, 5, hex("#8ad08a")).p(36, 12, hex("#e0443a")).p(37, 12, hex("#e0443a"));
      g.r(126, 5, 30, 20, hex("#fff6ea")).r(129, 9, 18, 1, hex("#5a4a6a")).r(129, 13, 24, 1, hex("#5a4a6a")).r(129, 17, 20, 1, hex("#5a4a6a"));
      g.r(64, 34, 56, 5, hex("#8a5230")).r(64, 34, 56, 1, hex("#b0744a")).r(64, 39, 56, 10, hex("#6a3a24")).r(84, 31, 12, 3, hex("#fff6ea")).r(100, 30, 3, 4, hex("#9adcff"));
      put2 = () => {
        if (a) stamp(c, a, 92, 38, { dir: 0, pose: "idle", step: hop(1) });
        c.fillStyle = "#8a5230";
        c.fillRect(64, 34, 56, 5);
        c.fillStyle = "#6a3a24";
        c.fillRect(64, 39, 56, 10);
        // backs of heads and of chairs
        [b, d, p.look, b, d].forEach((l, k) => {
          if (l) stamp(c, l, 28 + k * 29, 64 + (k % 2) * 2, { dir: 1, pose: "idle", step: k === 2 ? hop(0) : 0 });
          c.fillStyle = "#4a2a3a";
          c.fillRect(20 + k * 29, 54 + (k % 2) * 2, 16, 14);
          c.fillStyle = "#6a4050";
          c.fillRect(20 + k * 29, 54 + (k % 2) * 2, 16, 1);
        });
      };
    } else if (id === "teklif") {
      chamber(g, night ? "#4a3a5a" : "#c8a890", night ? "#4a2a34" : "#8a5a3a", 44);
      nightWindow(g, 14, 8, night);
      g.r(58, 42, 62, 4, hex("#8a5230")).r(58, 42, 62, 1, hex("#b0744a")).r(62, 46, 3, 18, hex("#5a3422")).r(113, 46, 3, 18, hex("#5a3422"));
      g.r(80, 37, 20, 5, hex("#c0344a")).r(80, 37, 20, 1, hex("#e8606a")).r(96, 38, 9, 4, hex("#fff6ea")).r(97, 40, 7, 1, hex("#c8b89c")).r(68, 38, 3, 4, hex("#c04a20"));
      if (night) lampOf(g, 140, 24);
      put2 = () => {
        stamp(c, p.look, 48, 62, { dir: 2, pose: "idle", step: hop(0) });
        if (a) stamp(c, a, 130, 62, { dir: 2, flip: true, pose: "idle", step: hop(1) });
      };
    } else if (id === "tehdit") {
      chamber(g, "#8a8298", "#5a4a5a", 50);
      g.r(66, 2, 44, 49, hex("#5a3422")).r(69, 5, 38, 46, hex("#7a4426")).r(73, 9, 13, 16, hex("#6a3a20")).r(90, 9, 13, 16, hex("#6a3a20")).r(73, 29, 30, 17, hex("#6a3a20")).r(101, 27, 2, 3, hex("#ffd23f"));
      g.r(66, 56, 44, 8, hex("#7a5a3a")).r(68, 58, 40, 4, hex("#96724c"));
      g.r(78, 50, 20, 9, hex("#b8bccb")).r(78, 50, 20, 1, hex("#e8ecf8")).r(78, 58, 20, 1, hex("#6f7488"));
      for (let k = 0; k < 9; k++) g.p(80 + ((k * 7) % 17), 52 + ((k * 5) % 6), hex(k % 2 ? "#5f6478" : "#f2f4fb"));
      for (let k = 0; k < 4; k++) g.e(140 + k * 3 - i, 40 - k * 7, 3 + k, 2, hex("#a79fb4"));
      put2 = () => stamp(c, p.look, 44, 64, { dir: 2, pose: "idle", step: hop(0) });
    } else {
      // a pavement: cracked, or going down stone by stone
      const good = id === "savci";
      chamber(g, "#d89a78", good ? "#b8bccb" : "#c0b8a6", 38);
      for (let k = 0; k < 4; k++) g.r(8 + k * 44, 4, 26, 20, hex("#7a4a2c")).r(10 + k * 44, 6, 22, 16, hex("#9adcff")).r(20 + k * 44, 6, 2, 16, hex("#7a4a2c"));
      for (let r = 0; r < 2; r++) for (let k = 0; k < 8; k++) g.r(k * 24 - r * 10, 40 + r * 15, 23, 14, hex(good ? (k + r) % 2 ? "#a4a9bc" : "#b4b9ca" : (k + r) % 2 ? "#b4ab96" : "#c4bba6")).r(k * 24 - r * 10, 40 + r * 15, 23, 1, hex(good ? "#dfe4f2" : "#ded6c4"));
      if (good) g.r(100, 55, 23, 14, hex("#7a5a3a")).r(101, 47 - hop(0) * 2, 23, 12, hex("#b8bccb")).r(101, 47 - hop(0) * 2, 23, 1, hex("#f2f4fb")).r(101, 58 - hop(0) * 2, 23, 1, hex("#6f7488"));
      else for (let k = 0; k < 7; k++) {
        let x = 10 + k * 24,
          y = 41 + ((k * 5) % 12);
        for (let s = 0; s < 14; s++) {
          g.p(x, y, hex("#4a4038"));
          x += (k * 3 + s * 7) % 5 < 3 ? 1 : -1;
          y += (k + s) % 3 ? 1 : 0;
        }
      }
      put2 = () => {
        stamp(c, p.look, good ? 88 : 56, 66, { dir: 2, pose: good && hop(0) ? "sweep" : "idle", step: hop(0) });
        if (a) stamp(c, a, 140, 64, { dir: 2, flip: true, pose: "idle", step: hop(1) });
      };
    }
    put();
    put2();
  });
}

// ---- a building ----------------------------------------------------------------------------------------------------------------------------------------------------------
/** Two floors cut open like a cake; the glass of a street door with a paper on it; two balconies; a landing; and a kitchen with a jar and a chart in it. */
function floors(w: World, id: string, up: Look, night: boolean): string {
  const p = w.player;
  return film(`bina|${id}|${night}|${sig(p.look)}|${sig(up)}`, (g, c, i, hop, put) => {
    const wall = hex(night ? "#4a4278" : "#d8c8b0"),
      wall2 = hex(night ? "#3f4a7a" : "#b8c8b0"),
      wood = hex(night ? "#5a3a4a" : "#a8785a");
    if (["matkap", "topuk", "su", "pijama"].includes(id)) {
      g.r(0, 0, W, 34, wall).r(0, 30, W, 3, wood).r(0, 33, W, 5, hex("#3a2a34")).r(0, 38, W, 32, wall2).r(0, 63, W, 7, wood).r(0, 0, 4, H, hex("#8a4a3a")).r(W - 4, 0, 4, H, hex("#8a4a3a"));
      for (let k = 0; k < 18; k++) g.r(0, k * 4, 4, 1, hex("#6a3428")).r(W - 4, k * 4, 4, 1, hex("#6a3428"));
      g.r(10, 5, 24, 16, hex("#fff2d0")).r(12, 7, 20, 12, hex(night ? "#1c1650" : "#9adcff")).r(10, 43, 24, 14, hex("#fff2d0")).r(12, 45, 20, 10, hex(night ? "#1c1650" : "#9adcff"));
      // whoever is below
      if (id === "pijama") {
        g.r(60, 50, 34, 12, hex("#c0344a")).r(58, 46, 5, 16, hex("#a02a3e")).r(91, 46, 5, 16, hex("#a02a3e")).r(134, 40, 22, 24, hex("#8a5230")).r(136, 42, 18, 22, hex("#ffd98a"));
        for (const [x, y] of [[104, 44], [112, 40], [120, 46]]) g.r(x, y - i, 1, 6, hex("#ffd23f")).r(x - 2, y + 5 - i, 3, 2, hex("#ffd23f"));
      } else {
        g.r(58, 52, 66, 11, hex("#5a8ad8")).r(58, 50, 66, 3, hex("#fff2d0")).r(54, 46, 4, 18, hex("#7a4a2c")).r(124, 50, 4, 14, hex("#7a4a2c")).r(60, 47, 14, 5, hex("#ffffff"));
        if (id === "su") {
          for (let y = 0; y < 5; y++) for (let x = 0; x < 34 - y * 5; x++) if (hash(x, y, 4) > 0.15) g.p(62 + x + y * 2, 38 + y, hex("#8a7a5a"));
          g.r(68, 41 + ((i * 3) % 9), 1, 3, hex("#4aa8e0")).r(67, 47, 3, 1, hex("#8ad8ff"));
        }
      }
      if (id === "matkap") {
        for (let k = 0; k < 7; k++) g.p(72 + k * 5 + (i % 2), 39 + ((k * 3 + i * 2) % 8), hex("#fff6ea"));
        g.r(112, 8, 20, 14, hex("#7a4a2c")).r(114, 10, 16, 10, hex("#4fb0a8")).r(118, 13, 6, 4, hex("#ffd98a"));
      }
      put();
      if (id === "su") {
        stamp(c, up, 104, 31, { dir: 0, pose: "sit", step: 0 });
        c.fillStyle = "#e8ecf8";
        c.fillRect(118, 16, 16, 14);
        c.fillStyle = "#4aa8e0";
        c.fillRect(125, 12, 2, 6 + (i % 2));
      } else if (id === "matkap") {
        stamp(c, up, 98, 31, { dir: 2, pose: "work", step: hop(0) });
        c.fillStyle = "#ffc93f";
        c.fillRect(104 + (i % 2), 13, 7, 4);
        c.fillStyle = "#a9b4cc";
        c.fillRect(111 + (i % 2), 14, 3, 1);
      } else if (id === "topuk") stamp(c, up, 40 + ((i * 24) % 96), 31, { dir: 2, pose: "walk", step: i });
      else stamp(c, up, 126, 63, { dir: 2, flip: true, pose: "idle", step: hop(1) });
      if (id === "pijama") stamp(c, p.look, 104, 63, { dir: 2, pose: "idle", step: hop(0) });
      else {
        stamp(c, p.look, 78, 60, { dir: 0, pose: "sit", step: 0 });
        c.fillStyle = "#5a8ad8";
        c.fillRect(66, 52, 58, 11);
        c.fillStyle = "#8ab4f0";
        c.fillRect(66, 52, 58, 2);
      }
      return;
    }
    if (id === "hali") {
      g.r(0, 0, W, H, hex("#e0a070"));
      for (let y = 0; y < H; y += 5) g.r(0, y, W, 1, hex("#cc8c5c"));
      for (const y of [6, 40]) g.r(56, y, 26, 20, hex("#7a4a2c")).r(58, y + 2, 22, 18, hex("#9adcff")).r(68, y + 2, 2, 18, hex("#7a4a2c"));
      for (const y of [28, 62]) {
        g.r(40, y, 96, 4, hex("#c4bccf")).r(40, y, 96, 1, hex("#e8e0f2"));
        for (let k = 0; k < 17; k++) g.r(42 + k * 6, y - 11, 1, 11, hex("#5a4a6a"));
        g.r(40, y - 12, 96, 2, hex("#5a4a6a"));
      }
      // the carpet above, the wash below
      g.r(98, 15 + (i % 2), 26, 22, hex("#c0344a")).r(100, 17 + (i % 2), 22, 18, hex("#ffd98a")).r(103, 20 + (i % 2), 16, 12, hex("#3a5a9a")).r(98, 37 + (i % 2), 26, 1, hex("#fff2d0"));
      g.r(44, 43, 88, 1, hex("#fff6ea"));
      for (let k = 0; k < 4; k++) g.r(90 + k * 11, 44, 8, 11, hex("#ffffff")).r(90 + k * 11, 54, 8, 1, hex("#c4d4e8"));
      for (let k = 0; k < 16; k++) g.p(94 + ((k * 7) % 36), 38 + ((k * 5 + i * 3) % 18), hex(k % 2 ? "#a8793a" : "#c0344a"));
      put();
      stamp(c, up, 88, 27, { dir: 0, pose: "work", step: hop(0) });
      stamp(c, p.look, 66, 61, { dir: 0, pose: "idle", step: hop(1) });
      return;
    }
    if (id === "liste" || id === "benim" || id === "cati") {
      const rain = id === "cati";
      chamber(g, rain ? "#8a86a8" : "#d89a78", rain ? "#7a789a" : "#b0a8c0", 54);
      g.r(60, 2, 56, 53, hex("#5a3422")).r(64, 5, 23, 48, hex("#bcd8ea")).r(89, 5, 23, 48, hex("#bcd8ea")).r(66, 7, 3, 44, hex("#e4f4fc")).r(86, 28, 2, 4, hex("#ffd23f")).r(90, 28, 2, 4, hex("#ffd23f"));
      if (!rain) {
        g.r(92, 11, 17, 21, hex("#fff6ea")).r(95, 14, 11, 2, hex("#c0344a")).r(95, 19, 10, 1, hex("#5a4a6a"));
        if (id === "benim") g.r(95, 22, 10, 1, hex("#c0344a")).r(95, 24, 10, 1, hex("#c0344a"));
        else g.r(95, 22, 5, 1, hex("#a79fb4"));
      } else for (let k = 0; k < 40; k++) g.r((k * 37 + i * 5) % W, (k * 23 + i * 9) % 60, 1, 4, hex("#c8d8f4"));
      put();
      stamp(c, p.look, 48, 66, { dir: 2, pose: "idle", step: hop(0) });
      stamp(c, up, 132, 66, { dir: 2, flip: true, pose: "idle", step: hop(1) });
      if (rain) for (const [k, n] of ["zeki", "elif", "burak"].map((x) => w.npcs.find((q) => q.id === x)).entries()) {
        if (n) stamp(c, n.look, 70 + k * 20, 62, { dir: 0, pose: "idle", step: hop(k % 2 ? 1 : 0) });
        c.fillStyle = ["#c0344a", "#3b7be0", "#4fae55"][k];
        c.fillRect(60 + k * 20, 26 - (k % 2) * 3, 20, 3);
        c.fillRect(64 + k * 20, 23 - (k % 2) * 3, 12, 3);
        c.fillStyle = "#2b2036";
        c.fillRect(77 + k * 20, 29 - (k % 2) * 3, 1, 16);
      }
      return;
    }
    // the landing: two doors, stairs up, a lamp that goes out by itself
    chamber(g, "#a8a0b8", "#7a7290", 52);
    g.r(14, 10, 30, 43, hex("#5a3422")).r(17, 13, 24, 40, hex("#8a5230")).r(37, 32, 2, 3, hex("#ffd23f")).r(20, 17, 18, 10, hex("#7a4426")).r(20, 31, 14, 16, hex("#7a4426"));
    for (let k = 0; k < 6; k++) g.r(120 + k * 10, 46 - k * 7, W - 120 - k * 10, 7, hex(k % 2 ? "#8f879e" : "#9d95ac")).r(120 + k * 10, 46 - k * 7, W - 120 - k * 10, 1, hex("#c8c0d8"));
    g.r(84, 2, 8, 3, hex("#ffe9a0"));
    for (let j = 0; j < 22; j++) for (let k = -j; k <= j; k++) if ((j + k) % 2 === 0) g.p(88 + k, 5 + j, blend(g.at(88 + k, 5 + j), hex("#ffe9a0"), 0.35));
    if (id === "poset") g.e(56, 58, 7, 6, hex("#2b2a3a")).e(56, 56, 5, 4, hex("#454358")).r(54, 49, 4, 4, hex("#2b2a3a")).r(58, 53, 8, 6, hex("#fff6ea")).r(59, 55, 6, 1, hex("#5a4a6a"));
    put();
    stamp(c, p.look, id === "poset" ? 78 : 62, 64, { dir: 2, pose: "idle", step: hop(0) });
    stamp(c, up, id === "sahanlik" ? 116 : 104, 62, { dir: 2, flip: true, pose: id === "asure" ? "carry" : "idle", step: hop(1) });
    if (id === "asure") {
      c.fillStyle = "#fff6ea";
      c.fillRect(90, 44, 9, 4);
      c.fillStyle = "#c0344a";
      c.fillRect(91, 43, 7, 1);
    }
    if (id === "sahanlik" && i % 2) for (const [x, y] of [[84, 30], [92, 26], [88, 36]]) {
      c.fillStyle = "#f2445a";
      c.fillRect(x, y, 1, 5);
      c.fillRect(x - 2, y + 2, 5, 1);
    }
  });
}
/** A kitchen with two people in it, a jar, and a chart held up by a banana. */
function jar(w: World, id: string, mate: Look, full: number, night: boolean): string {
  const p = w.player;
  return film(`kavanoz|${id}|${full}|${night}|${sig(p.look)}|${sig(mate)}`, (g, c, i, hop, put) => {
    chamber(g, night ? "#5a4a6a" : "#e8dcc0", night ? "#4a3a4a" : "#b09070", 48);
    for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) if ((x + y) % 2) g.r(48 + x * 8, 8 + y * 5, 7, 4, hex(night ? "#6a5a7a" : "#f4ecd8"));
    // the fridge and what is on it
    g.r(130, 4, 32, 56, hex("#dfe6f4")).r(130, 4, 32, 1, hex("#ffffff")).r(130, 24, 32, 1, hex("#9aa4bc")).r(133, 14, 2, 7, hex("#8a94ac")).r(133, 28, 2, 12, hex("#8a94ac"));
    g.r(140, 28, 18, 18, hex("#fff6ea"));
    for (let k = 0; k < 4; k++) g.r(142, 31 + k * 4, 5, 1, hex("#5a4a6a")).r(149, 30 + k * 4, 3, 3, hex(id === "cizelge" && k === 1 ? "#f2445a" : "#8ad08a")).r(153, 30 + k * 4, 3, 3, hex(k % 2 ? "#8ad08a" : "#d8d0e0"));
    g.l(146, 27, 151, 26, hex("#ffd23f")).l(147, 28, 151, 27, hex("#ffd23f"));
    // the counter, the jar
    g.r(44, 38, 78, 4, hex("#8a5230")).r(44, 38, 78, 1, hex("#b0744a")).r(44, 42, 78, 18, hex(night ? "#4a5a8a" : "#7ab0a8")).r(82, 42, 1, 18, hex("#3a5a6a"));
    g.r(76, 22, 15, 16, hex("#cfeaf4")).r(78, 19, 11, 3, hex("#e0443a")).r(76, 22, 1, 16, hex("#ffffff"));
    const deep = Math.max(1, Math.min(13, Math.round(full / 8)));
    for (let k = 0; k < deep * 4; k++) g.r(78 + ((k * 5) % 11), 37 - Math.floor(k / 4), 2, 1, hex(["#ffc93f", "#8ad08a", "#ff9ad5"][k % 3]));
    if (id === "tost") g.r(100, 29, 16, 9, hex("#e0443a")).r(102, 27, 12, 2, hex("#5a4a6a")).r(104, 25 - (i % 2), 8, 3, hex("#e8b070"));
    if (id === "eksik") g.r(94, 33, 9, 5, hex("#fff6ea")).r(95, 35, 6, 1, hex("#5a4a6a"));
    if (night) lampOf(g, 24, 24);
    put();
    stamp(c, p.look, 58, 66, { dir: 2, pose: "idle", step: hop(0) });
    stamp(c, mate, 112, 66, { dir: 2, flip: true, pose: "idle", step: hop(1) });
  });
}

/** Two of them on a pavement, a fist each in the air. */
function hands(w: World, other: Look, step: number): string {
  const p = w.player;
  return film(`tkm|${step % 3}|${sig(p.look)}|${sig(other)}`, (g, c, i, hop, put) => {
    chamber(g, "#7ab0c8", "#b0a8c0", 46);
    for (let k = 0; k < 4; k++) g.r(6 + k * 46, 4, 28, 24, hex("#7a4a2c")).r(8 + k * 46, 6, 24, 20, hex("#ffe6b0")).r(19 + k * 46, 6, 2, 20, hex("#7a4a2c"));
    g.r(0, 44, W, 2, hex("#6f6a86"));
    put();
    stamp(c, p.look, 58, 64, { dir: 2, pose: "idle", step: hop(0) });
    stamp(c, other, 118, 64, { dir: 2, flip: true, pose: "idle", step: hop(1) });
    // the hands, larger than they are
    const y = 30 - [0, 3, 6, 3][i],
      fist = (x: number, skin: string, flip: boolean): void => {
        c.fillStyle = "#1a1024";
        c.fillRect(x - 7, y - 6, 15, 12);
        c.fillStyle = skin;
        c.fillRect(x - 6, y - 5, 13, 10);
        c.fillStyle = "rgba(20,10,30,0.35)";
        for (let k = 0; k < 3; k++) c.fillRect(x - 3 + k * 3, y - 5, 1, 7);
        c.fillStyle = skin;
        c.fillRect(flip ? x + 5 : x - 8, y + 1, 4, 4);
      };
    fist(80, "#eeb48a", false);
    fist(97, "#c98a5a", true);
    if (i === 3) for (const [x, z] of [[72, 16], [88, 12], [104, 16]]) {
      c.fillStyle = "#ffd23f";
      c.fillRect(x, z, 2, 5);
    }
  });
}

// ---- the rooms -----------------------------------------------------------------------------------------------------------------------------------------------------
/** Whoever is there: the one who runs it, two or three of the others, and the player. */
function crowd(w: World, ids: string[]): Look[] {
  return ids.map((id) => lookOf(w, id)).filter((l): l is Look => !!l).slice(0, 4);
}
function roomPic(w: World, id: string, night: boolean): string {
  const p = w.player,
    k0 = clubOf(id),
    l = crowd(w, k0 ? [k0.bas, ...k0.uyeler] : (w.player.mah?.kur?.uye ?? []));
  return film(`oda2|${id}|${night}|${sig(p.look)}|${l.map(sig).join("|")}`, (g, c, i, hop, put) => {
    const chairs = (y: number, l2: number[], ink = "#8a5230"): void => { for (const x of l2) g.r(x - 6, y - 10, 12, 2, hex(ink)).r(x - 6, y - 8, 2, 9, dk(hex(ink))).r(x + 4, y - 8, 2, 9, dk(hex(ink))).r(x - 6, y - 22, 2, 13, hex(ink)); };
    if (id === "kitap") {
      chamber(g, "#5a3a4a", "#7a4a3a");
      for (let r = 0; r < 3; r++) {
        g.r(4, 13 + r * 13, 168, 2, hex("#3a1f24"));
        for (let k = 0; k < 40; k++) {
          const t = 7 + ((k * 7 + r * 5) % 4);
          if ((k * 5 + r) % 11) g.r(5 + k * 4, 13 + r * 13 - t, 3, t, hex(["#c0344a", "#2f6fc0", "#e8a040", "#3f9a58", "#8d63ea", "#fff2d0", "#4fb0a8"][(k * 3 + r * 2) % 7])).r(5 + k * 4, 15 + r * 13 - t, 3, 1, hex("#ffd98a"));
        }
      }
      g.e(88, 60, 44, 7, hex("#8a5230")).e(88, 59, 44, 6, hex("#a86a3a"));
      for (const x of [62, 82, 108]) g.r(x, 56, 8, 3, hex("#fff6ea")).r(x + 4, 56, 1, 3, hex("#8a8298"));
      lampOf(g, 88, 44);
    } else if (id === "tavla") {
      chamber(g, "#3a7a6a", "#a8785a");
      g.r(8, 6, 40, 26, hex("#5a3422"));
      for (let k = 0; k < 8; k++) g.r(11 + (k % 4) * 9, 9 + Math.floor(k / 4) * 12, 6, 8, hex("#bcd8ea")).r(11 + (k % 4) * 9, 12 + Math.floor(k / 4) * 12, 6, 5, hex("#c04a20"));
      g.r(134, 14, 16, 26, hex("#e8a040")).e(142, 13, 7, 4, hex("#ffd23f")).r(148, 26, 6, 2, hex("#8a5a1a")).r(136, 40, 12, 3, hex("#8a5a1a"));
      if (hop(0)) g.p(141, 6, hex("#ffffff")).p(143, 4, hex("#ffffff"));
      else g.p(143, 6, hex("#ffffff")).p(141, 3, hex("#ffffff"));
      g.r(66, 48, 44, 4, hex("#8a5230")).r(70, 52, 3, 14, hex("#5a3422")).r(103, 52, 3, 14, hex("#5a3422")).r(72, 43, 32, 5, hex("#5a3422")).r(74, 44, 13, 3, hex("#e8c890")).r(89, 44, 13, 3, hex("#e8c890"));
      for (let k = 0; k < 6; k++) g.p(75 + k * 2, 44 + (k % 2), hex(k % 2 ? "#c0344a" : "#fff6ea")).p(90 + k * 2, 45 - (k % 2), hex(k % 2 ? "#fff6ea" : "#c0344a"));
      g.r(86 + i * 2, 41 - hop(1), 2, 2, hex("#ffffff")).r(92 + i, 42, 2, 2, hex("#ffffff"));
    } else if (id === "olta") {
      for (let y = 0; y < 30; y++) g.r(0, y, W, 1, blend(hex("#4a4a9a"), hex("#ffb87a"), Math.floor(y / 5) / 6));
      g.e(132, 28, 8, 8, hex("#ffe6a0"));
      g.r(0, 28, W, 26, hex("#3a5a9a"));
      for (let k = 0; k < 18; k++) g.r((k * 31 + i * 2) % W, 31 + ((k * 7) % 21), 6, 1, hex(k % 3 ? "#6a8ac8" : "#ffd8a0"));
      g.r(0, 54, W, 16, hex("#8a8298")).r(0, 54, W, 2, hex("#c8c0d0")).r(20, 60, 10, 8, hex("#c0344a")).r(20, 60, 10, 2, hex("#ff8a9a")).e(25, 60, 3, 1, hex("#c8d8ea"));
    } else if (id === "bisiklet") {
      for (let y = 0; y < 34; y++) g.r(0, y, W, 1, blend(hex("#6ab0e0"), hex("#d8f0ff"), Math.floor(y / 6) / 6));
      g.r(0, 24, W, 14, hex("#c88a6a"));
      for (let k = 0; k < 6; k++) g.r(k * 30, 14 + (k % 3) * 3, 26, 24, hex(["#e0b080", "#d89a8a", "#c8b088", "#b8a8d0"][k % 4])).r(k * 30 + 5, 21, 5, 6, hex("#9adcff")).r(k * 30 + 15, 21, 5, 6, hex("#9adcff"));
      g.r(0, 38, W, 32, hex("#b8aca0"));
      for (let k = 0; k < 16; k++) g.r((k * 23) % W, 42 + ((k * 9) % 26), 9, 1, hex("#a89c90"));
      for (const [x, ink] of [[28, "#c0344a"], [66, "#2f6fc0"], [150, "#3f9a58"]] as const) {
        for (const o of [0, 19]) for (let a = 0; a < 24; a++) g.p(Math.round(x + o + Math.cos(a / 3.8) * 6), Math.round(60 + Math.sin(a / 3.8) * 6), hex("#130b1b"));
        g.l(x, 60, x + 7, 51, hex(ink)).l(x + 7, 51, x + 16, 51, hex(ink)).l(x + 16, 51, x + 19, 60, hex(ink)).l(x + 7, 51, x + 10, 60, hex(ink)).l(x + 10, 60, x + 16, 51, hex(ink)).r(x + 5, 48, 5, 2, hex("#130b1b")).r(x + 14, 47, 6, 1, hex("#c8d0e4"));
      }
    } else if (id === "koro") {
      chamber(g, "#a8c8c8", "#c8d8d8");
      for (let k = 0; k < 4; k++) g.r(8 + k * 44, 10, 30, 34, hex("#e8f0f0")).e(23 + k * 44, 12, 15, 9, hex("#e8f0f0")).r(12 + k * 44, 14, 22, 30, hex("#6a9aa0")).e(23 + k * 44, 15, 11, 7, hex("#6a9aa0"));
      g.r(0, 44, W, 3, hex("#ffffff")).e(88, 64, 38, 5, hex("#b8c8c8"));
      for (let k = 0; k < 8; k++) {
        const y = 28 - ((k * 9 + i * 4) % 28);
        g.r(26 + ((k * 37) % 124), y + 3, 2, 2, hex(["#c0344a", "#8d63ea", "#e8a040"][k % 3])).r(28 + ((k * 37) % 124), y - 1, 1, 6, hex(["#c0344a", "#8d63ea", "#e8a040"][k % 3]));
      }
    } else if (id === "dernek") {
      chamber(g, "#d8c8a0", "#8a6a5a");
      g.r(10, 6, 30, 22, hex("#5a3422")).r(12, 8, 26, 18, hex("#7ac0e0")).r(12, 18, 26, 8, hex("#5fae58")).r(24, 12, 3, 8, hex("#ffffff"));
      g.r(128, 4, 38, 30, hex("#8a5230"));
      for (let k = 0; k < 9; k++) g.r(130 + (k % 3) * 12, 6 + Math.floor(k / 3) * 9, 10, 7, hex(["#fff6ea", "#ffe6a0", "#e8f0ff"][k % 3])).r(132 + (k % 3) * 12, 8 + Math.floor(k / 3) * 9, 6, 1, hex("#8a8298"));
      g.r(48, 48, 80, 4, hex("#a86a3a")).r(52, 52, 3, 14, hex("#5a3422")).r(121, 52, 3, 14, hex("#5a3422"));
      for (let k = 0; k < 4; k++) g.r(56 + k * 17, 45, 9, 3, hex("#fff6ea"));
      g.r(116, 38, 6, 6, hex("#c0344a")).e(119, 35, 5, 4, hex("#3f9a58"));
    } else {
      // one's own: a ring of chairs in the tea garden after dark
      for (let y = 0; y < 34; y++) g.r(0, y, W, 1, blend(hex("#120a3a"), hex("#3a2a7a"), Math.floor(y / 5) / 6));
      for (let k = 0; k < 24; k++) g.p((k * 47) % W, (k * 11) % 26, hex((k + i) % 5 ? "#fff2d0" : "#8d63ea"));
      g.r(0, 34, W, 36, hex("#5a4a5a")).e(88, 58, 60, 9, hex("#6a5868"));
      for (let k = 0; k < 11; k++) g.r(10 + k * 15, 20 + ((k * (10 - k)) >> 3), 2, 2, hex((k + i) % 3 ? "#ffe6a0" : "#ff9ad0"));
      if (w.player.mah?.kur?.id === "gokyuzu") g.l(112, 44, 122, 34, hex("#c8d0e4")).l(112, 45, 123, 35, hex("#c8d0e4")).l(114, 44, 110, 56, hex("#8a8298")).l(114, 44, 118, 56, hex("#8a8298"));
    }
    if (night && id === "bisiklet") for (let k = 0; k < g.d.length; k++) g.d[k] = blend(g.d[k], hex("#2a1a5e"), 0.4);
    const row = id === "tavla" ? [[52, 64], [122, 64], [28, 66], [152, 66]] : id === "koro" ? [[38, 62], [60, 62], [116, 62], [138, 62]] : id === "dernek" ? [[60, 45], [82, 45], [104, 45], [152, 66]] : id === "bisiklet" ? [[52, 66], [92, 66], [138, 66], [16, 66]] : id === "olta" ? [[44, 62], [72, 62], [126, 62], [152, 62]] : [[40, 60], [64, 54], [112, 54], [136, 60]];
    if (!["koro", "bisiklet", "olta", "dernek"].includes(id)) chairs(68, [40, 136, 88].slice(0, id === "tavla" ? 0 : 3));
    put();
    const pose = (k: number): "sit" | "tea" | "talk" | "idle" | "fish" => (id === "olta" ? "fish" : id === "koro" ? ((i + k) % 2 ? "talk" : "idle") : id === "bisiklet" ? "idle" : (i + k) % 4 === 0 ? "tea" : "sit");
    l.forEach((q, k) => stamp(c, q, row[k][0], row[k][1], { dir: id === "olta" ? 1 : id === "dernek" && k < 3 ? 0 : row[k][0] < 88 ? 2 : 2, pose: pose(k), step: (i + k) % 2, flip: row[k][0] > 88 }));
    if (id === "dernek") c.drawImage(g.canvas(), 48, 45, 80, 22, 48, 45, 80, 22);
    stamp(c, p.look, id === "tavla" ? 88 : id === "bisiklet" ? 112 : id === "olta" ? 98 : 88, id === "tavla" ? 66 : id === "dernek" ? 69 : 66, { dir: id === "olta" ? 1 : id === "koro" ? 0 : 0, pose: id === "olta" ? "fish" : id === "koro" ? (i % 2 ? "talk" : "idle") : id === "bisiklet" || id === "dernek" ? "idle" : "sit", step: hop(1) });
  });
}

// ---- the seal -----------------------------------------------------------------------------------------------------------------------------------------------------------
/** The first form of the school: small benches, a curtain, a box with a slot in it, and in the evening chalk. */
function school(w: World, count: boolean): string {
  const p = w.player,
    s = p.mah?.secim,
    mine = s?.ben === "sen" ? s.oy : 50,
    clerk = lookOf(w, "meltem");
  return film(`okul|${count}|${Math.round(mine)}|${sig(p.look)}`, (g, c, i, hop, put) => {
    chamber(g, "#e8dcb8", "#b08a62");
    g.r(38, 4, 84, 32, hex("#8a5230")).r(40, 6, 80, 28, hex("#2a5a44"));
    if (count) {
      // two names, and as many lines as have been read out so far
      const all = 26,
        a = Math.round((all * mine) / 100),
        done = 14 + i * 4;
      for (const [y, n] of [[9, a], [22, all - a]] as const) {
        g.r(44, y, 14, 2, hex("#e8f6ea")).r(44, y + 4, 9, 1, hex("#a8c8b4"));
        for (let k = 0; k < Math.min(n, done / 1.4); k++) g.r(64 + k * 3 + Math.floor(k / 5) * 2, y - 1, 1, 7, hex("#ffffff"));
      }
    } else {
      g.r(46, 11, 40, 2, hex("#e8f6ea")).r(46, 17, 56, 1, hex("#a8c8b4")).r(46, 21, 48, 1, hex("#a8c8b4"));
      // the booth
      g.r(132, 6, 34, 44, hex("#5a3422")).r(134, 8, 30, 42, hex("#c0344a"));
      for (let k = 0; k < 7; k++) g.r(136 + k * 4, 8, 2, 42, hex(k % 2 ? "#a02a3e" : "#e05a6a"));
      g.r(140, 50, 5, 5, hex("#130b1b")).r(150, 50, 5, 5, hex("#130b1b"));
    }
    g.r(66, 48, 44, 4, hex("#a86a3a")).r(70, 52, 3, 14, hex("#5a3422")).r(103, 52, 3, 14, hex("#5a3422"));
    g.r(78, 34, 20, 15, hex("#bcd8ea")).r(78, 34, 20, 2, hex("#e8f6ff")).r(84, 34, 8, 1, hex("#130b1b"));
    for (let k = 0; k < 6; k++) g.r(80 + ((k * 7) % 14), 44 - ((k * 3) % 7), 5, 3, hex(k % 2 ? "#ffffff" : "#e8dcc0"));
    if (!count && i % 4 < 2) g.r(85, 30 + (i % 2) * 2, 6, 4, hex("#ffffff"));
    if (hop(0)) g.p(112, 30, hex("#ffffff")).p(60, 27, hex("#ffffff"));
    put();
    if (clerk) stamp(c, clerk, 124, 62, { dir: 2, pose: i % 2 ? "talk" : "idle", step: i % 2, flip: true });
    stamp(c, p.look, 52, 66, { dir: 2, pose: "idle", step: hop(1) });
  });
}
/** A desk, a lamp, a stamp, a kettle; somebody on the other side of it, whatever the hour. */
function office(w: World, look: Look, name: string, night: boolean): string {
  const p = w.player;
  return film(`muhur|${name}|${night}|${sig(p.look)}|${sig(look)}`, (g, c, i, hop, put) => {
    chamber(g, night ? "#4a4a6a" : "#c8c0a0", "#7a5a4a");
    g.r(8, 5, 46, 34, hex("#8a5230"));
    for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) g.r(10 + k * 5, 7 + r * 11, 4, 9, hex(["#2f6fc0", "#3a3450", "#c0344a", "#3f9a58"][(k + r) % 4])).r(11 + k * 5, 10 + r * 11, 2, 2, hex("#fff6ea"));
    nightWindow(g, 130, 8, night);
    g.r(52, 48, 72, 5, hex("#a86a3a")).r(54, 53, 68, 14, hex("#7a4426")).r(60, 56, 26, 8, hex("#6a3820")).r(92, 56, 26, 8, hex("#6a3820"));
    g.r(62, 45, 16, 3, hex("#fff6ea")).r(64, 43, 14, 3, hex("#ffffff")).r(108, 42, 5, 6, hex("#5a3422")).r(107, 46, 7, 2, hex("#c0344a")).r(116, 46, 7, 2, hex("#2a1838")).r(117, 46, 5, 1, hex("#8d63ea"));
    // the seal comes down
    if (hop(0)) g.r(70, 38, 4, 5, hex("#5a3422")).r(69, 42, 6, 2, hex("#c0344a"));
    else g.r(70, 34, 4, 5, hex("#5a3422")).r(69, 38, 6, 2, hex("#c0344a"));
    if (night) lampOf(g, 88, 34);
    put();
    // whoever keeps it stands behind the desk; what lies on it lies before them
    stamp(c, p.look, 91, 61, { dir: 0, pose: "idle", step: hop(1) });
    c.drawImage(g.canvas(), 52, 48, 72, 20, 52, 48, 72, 20);
    stamp(c, look, 146, 66, { dir: 2, pose: i % 2 ? "talk" : "idle", step: i % 2, flip: true });
  });
}

// ---- an evening, a pavement ----------------------------------------------------------------------------------------------------------------------------------------------
function evening(w: World, what: string): string {
  const p = w.player,
    z = p.mah?.parti,
    l = (here(w).length ? here(w) : (z?.kim ?? []).map((id) => w.npcs.find((n) => n.id === id)).filter((n): n is Npc => !!n)).slice(0, 6).map((n) => faceLook(n.id, n.look)),
    dark = what === "elektrik";
  return film(`davet|${what}|${z?.sofra}|${z?.muzik}|${sig(p.look)}|${l.map(sig).join("|")}`, (g, c, i, hop, put) => {
    chamber(g, "#7a4a8a", "#8a5a4a");
    nightWindow(g, 8, 7, true);
    g.r(126, 8, 26, 18, hex("#5a3422")).r(128, 10, 22, 14, hex("#ffd98a")).e(139, 17, 6, 4, hex("#ff8fc0"));
    // a string of lamps from corner to corner
    for (let k = 0; k < 14; k++) g.r(2 + k * 13, 3 + ((k * (13 - k)) >> 4) * 1, 2, 3, hex(["#ffd23f", "#4fe3e0", "#ff4fa3", "#7cf0c8"][(k + i) % 4]));
    g.e(88, 61, 62, 7, hex("#4a2a5a")).e(88, 61, 56, 5, hex("#6a3a7a"));
    // the table and what is on it
    g.r(58, 42, 60, 4, hex("#fff2d0")).r(58, 46, 60, 2, hex("#c8a878")).r(63, 48, 3, 12, hex("#5a3422")).r(110, 48, 3, 12, hex("#5a3422"));
    if (z?.sofra === "mangal" || z?.sofra === "ismarlama") g.e(88, 41, 16, 3, hex("#c8d0e4")).e(88, 40, 12, 2, hex("#a84a24")).r(80, 38, 4, 2, hex("#5fae58")).r(94, 38, 4, 2, hex("#c0344a"));
    else if (z?.sofra === "cekirdek") g.e(80, 41, 7, 3, hex("#4fe3e0")).e(80, 40, 5, 2, hex("#3a3450")).e(98, 41, 7, 3, hex("#ff4fa3")).e(98, 40, 5, 2, hex("#c8c0b0"));
    else g.r(72, 38, 14, 4, hex("#e8b060")).r(72, 38, 14, 1, hex("#ffd98a")).e(98, 41, 8, 3, hex("#fff6ea")).e(98, 40, 6, 2, hex("#c0543a"));
    for (const x of [64, 110]) g.r(x, 36, 3, 6, hex("#bcd8ea")).r(x, 38, 3, 4, hex("#c04a20"));
    if (z?.muzik === "hoparlor") g.r(156, 28, 16, 24, hex("#130b1b")).e(164, 34, 4 + hop(0), 4 + hop(0), hex("#5a5470")).e(164, 45, 5 + hop(1), 5 + hop(1), hex("#5a5470"));
    else g.r(158, 38, 14, 10, hex("#8a5230")).e(163, 43, 3, 3, hex("#130b1b")).r(168, 41, 2, 4, hex("#ffd23f"));
    for (let k = 0; k < 4; k++) g.r(154 + ((k * 7) % 18), 26 - ((k * 7 + i * 4) % 24), 2, 3, hex(["#ffd23f", "#7cf0c8", "#ff8fc0"][k % 3]));
    if (dark) {
      for (let k = 0; k < g.d.length; k++) g.d[k] = blend(g.d[k], hex("#0a0620"), Math.min(0.86, Math.hypot((k % W) - 88, (Math.floor(k / W) - 40) * 1.3) / 80));
      g.r(87, 34, 3, 7, hex("#fff6ea")).r(87, 30 + hop(0), 3, 4 - hop(0), hex("#ffd23f"));
    }
    put();
    const at = [[24, 62], [44, 58], [134, 58], [152, 64], [112, 68], [12, 68]];
    l.forEach((q, k) => stamp(c, q, at[k][0], at[k][1] - (what === "dans" ? ((i + k) % 2) * 2 : 0), { dir: 2, pose: what === "dans" ? ((i + k) % 2 ? "talk" : "idle") : k % 3 === 0 ? "tea" : (i + k) % 2 ? "talk" : "idle", step: (i + k) % 2, flip: at[k][0] > 88 }));
    stamp(c, p.look, 74, 68, { dir: 0, pose: what === "dans" ? (i % 2 ? "talk" : "idle") : "idle", step: hop(0) });
  });
}
/** Three chairs, a line of chalk, and a cat that has not entered. */
function parade(w: World): string {
  const p = w.player,
    l = ["arif", "cansu", "zeliha"].map((id) => lookOf(w, id));
  return film(`sik|${sig(p.look)}`, (g, c, i, _hop, put) => {
    g.r(0, 0, W, 38, hex("#c88a6a")).r(0, 0, W, 6, hex("#a86a54")).r(0, 36, W, 4, hex("#8a5a4a")).r(0, 40, W, 30, hex("#c8bcae"));
    for (let k = 0; k < 6; k++) g.r(6 + k * 30, 10, 16, 18, hex("#fff2d0")).r(8 + k * 30, 12, 12, 14, hex(k % 2 ? "#9adcff" : "#7ac0e0")).r(6 + k * 30, 28, 16, 2, hex("#8a5a4a"));
    g.r(66, 8, 28, 32, hex("#5a3422")).r(69, 11, 22, 29, hex("#3a2230"));
    for (let k = 0; k < 12; k++) g.r(k * 15, 44, 14, 1, hex("#b0a498"));
    g.r(0, 57, 118, 1, hex("#ffffff")).r(0, 68, 118, 1, hex("#ffffff"));
    for (const x of [130, 147, 164]) g.r(x - 6, 52, 12, 2, hex("#a86a3a")).r(x - 6, 54, 2, 10, hex("#7a4426")).r(x + 4, 54, 2, 10, hex("#7a4426")).r(x + 5, 38, 2, 16, hex("#a86a3a"));
    // lights of a telephone or two
    if (i % 2) g.r(40, 34, 2, 2, hex("#ffffff")).r(100, 33, 2, 2, hex("#ffffff"));
    put();
    l.forEach((q, k) => q && stamp(c, q, 130 + k * 17, 62, { dir: 2, pose: (i + k) % 3 ? "sit" : "tea", step: i % 2, flip: true }));
    stamp(c, p.look, 26 + i * 18, 67, { dir: 2, pose: "walk", step: i % 4 });
    c.drawImage(cat(0, "sit", i % 2, false), 2, 38);
  });
}
/** The room the present question is asked in. */
export function mahPic(w: World): string {
  const at = w.player.career.at,
    v = momentView(w);
  if (!at || !v) return "";
  const [k, a] = at.id.split(":"),
    night = todOf(minuteOf(w)) >= hm(19) || todOf(minuteOf(w)) < hm(6),
    n = w.npcs.find((q) => q.title === v.who.name),
    look = n ? faceLook(n.id, n.look) : v.who.look;
  if (k === "geldi") return mat(w, w.cats.find((c) => c.id === a)?.coat ?? 0, night);
  if (k === "hal" || k === "veda") return parlour(w, petOf(w)?.coat ?? 0, k === "veda" ? "veda" : a, night);
  if (k === "kapida") return withDog(w, w.dogs?.find((c) => c.id === a)?.coat ?? 0, "kapida", null, night);
  if (k === "kopek" || k === "kveda") return withDog(w, kopekOf(w)?.coat ?? 0, k === "kveda" ? "kveda" : a, n ? look : null, night);
  if (k === "ust") return floors(w, at.what ?? "", look, night);
  if (k === "kavanoz") return jar(w, at.what ?? "", v.who.look, w.player.ortak?.f.kav ?? 0, night);
  if (k === "tkm") return hands(w, look, at.step ?? 0);
  if (k === "emek") return atWork(w, a, crowd(w, [emekOf(a)?.bas ?? "", ...(emekOf(a)?.kim ?? [])]), night);
  if (k === "meclis") return atWork(w, "meclis", [look, ...crowd(w, ["gulsum", "nurettin"])], night);
  if (k === "ihale") return atWork(w, a, a === "teklif" ? [v.who.look] : a === "savci" ? crowd(w, ["zeki"]) : a === "kirik" ? crowd(w, ["erkan"]) : [], night);
  if (k === "kulup") return roomPic(w, a, night);
  if (k === "kur") return roomPic(w, "kur", true);
  if (k === "sandik") return school(w, false);
  if (k === "sayim") return school(w, true);
  if (k === "muhur" || k === "hesap") return office(w, look, v.who.name, night);
  if (k === "kampanya") return stopped(w, look, v.who.name, night);
  if (k === "parti") return a === "polis" ? landing(w, look, v.who.name, [], true) : evening(w, a);
  if (k === "tarz") return parade(w);
  return "";
}

// ---- the shelf ------------------------------------------------------------------------------------------------------------------------------------------------------------
/** The small picture of one of a set. */
const piece = (set: string, i: number): string => keep(`parca|${set}|${i}`, () => {
  const g = new Pix(18, 18);
  if (set === "plak") {
    const ink = hex(["#ff4fa3", "#4fe3e0", "#ffd23f", "#8d63ea", "#5fd07a", "#ffa23c", "#4a8dff", "#c8d0e4"][i]);
    g.e(9, 9, 8, 8, hex("#1c1430")).e(9, 9, 6, 6, hex("#2a2044")).e(9, 9, 3, 3, ink).p(9, 9, hex("#130b1b")).p(5, 5, hex("#6a5a9a")).p(6, 4, hex("#6a5a9a"));
  } else if (set === "kart") {
    const top = ["#ffd8a0", "#9adcff", "#ff9a7a", "#e8f6ff", "#7ac0e0", "#a8e08a", "#ffb8d8", "#e8dcc0"][i];
    g.r(1, 3, 16, 12, hex("#fff6e0")).r(2, 4, 14, 7, hex(top)).r(2, 9, 14, 2, hex(i === 3 ? "#ffffff" : "#3a7ab0")).r(5 + (i % 3) * 2, 6, 5, 4, hex(i === 7 ? top : "#8a5a4a")).r(3, 12, 8, 1, hex("#8a8298")).r(3, 13, 6, 1, hex("#8a8298")).r(13, 12, 2, 2, hex("#c0344a"));
  } else if (set === "cam") {
    const ink = hex(["#5fd07a", "#f2faff", "#b07a3a", "#4a8dff", "#f2445a", "#2a3a8a", "#ff9ad0", "#ff9a3a"][i]);
    g.e(9, 9, 7, 5 + (i % 3), dk(ink)).e(9, 8, 6, 4 + (i % 3), ink).r(6, 6, 4, 1, lt(ink)).r(5, 7, 2, 1, lt(ink));
  } else {
    const ink = hex(i === 5 ? "#c8804a" : i % 2 ? "#e8b84a" : "#c8d0e4");
    g.e(9, 9, 7, 7, dk(ink)).e(9, 9, 6, 6, ink).e(9, 9, 4, 4, lt(ink)).r(8, 6, 2, 6, dk(ink)).r(6, 11, 6, 1, dk(ink));
    if (i === 0) g.e(9, 9, 1, 1, hex("#130b1b"));
    if (i === 5) g.r(9, 1, 8, 16, 0);
  }
  return g.canvas();
});
/** Which small picture a badge carries. */
const SIGN: Record<string, string> = {
  balik: "olta", kova: "balik", duraklar: "harita", birin: "is", kilit: "anahtar", kepenk: "dukkan", tanidik: "konus", dost: "aile", kediler: "pati", namaz: "ay", halay: "pasta", besik: "aile", diploma: "kitap", terhis: "bayrak", temiz30: "salik", temiz365: "salik", kar: "kar", gece: "ay", sir: "kulak", bakan: "ip", kulup: "tayfa", miyav: "pati", muhur: "eri", yanki: "mesaj", usta: "yetenek", temizel: "polis", seyyah: "ir", raf: "plak",
};
/** What has been touched on the shelf. */
export const raf = { sec: "" };
export function rafPage(w: World): string {
  const q = w.player.mah ?? emptyQuarter(),
    n = ROZETLER.filter(([id]) => q.rozet[id]).length,
    [kind, a, b] = raf.sec.split(":"),
    badge = kind === "rozet" ? ROZETLER.find(([id]) => id === a) : undefined,
    set = kind === "parca" ? TAKIMLAR.find((t) => t.id === a) : undefined,
    got = !!badge && !!q.rozet[badge[0]],
    line = badge ? `<b>${esc(badge[1])}</b><span>${got ? `${esc(badge[3])} <small>${q.rozet[badge[0]] > 1 ? dateText(q.rozet[badge[0]]) : ""}</small>` : `${esc(badge[2].replace(/^./, (c) => c.toLocaleUpperCase("tr")))}.`}</span>`
      : set && hasPart(q, set.id, Number(b)) ? `<b>${esc(set.parca[Number(b)][0])}</b><span>${esc(set.parca[Number(b)][1])}</span>`
      : set ? `<b>${esc(set.ad)}</b><span>Burası boş. ${esc(set.yer.replace(/^./, (c) => c.toLocaleUpperCase("tr")))} çıkar.</span>` : `<span>Bir şeye dokun; ne olduğunu söylesin.</span>`,
    clue = clueOf(w);
  return `<p class="raf-say" role="status">${line}</p>
    <h3>Rozetler <small>${n} / ${ROZETLER.length}</small></h3>
    <div class="raf">${ROZETLER.map(([id, ad]) => `<button type="button" data-raf="rozet:${id}" class="${q.rozet[id] ? "var" : ""}" aria-label="${esc(ad)}${q.rozet[id] ? "" : ", daha değil"}" aria-pressed="${raf.sec === `rozet:${id}`}">${icon(SIGN[id] ?? "yildiz", 1.5)}</button>`).join("")}</div>
    ${TAKIMLAR.map((t) => `<h3>${esc(t.ad)} <small>${haveOf(q, t.id)} / 8</small></h3><div class="raf sekiz">${t.parca.map(([ad], i) => (hasPart(q, t.id, i) ? `<button type="button" data-raf="parca:${t.id}:${i}" class="var" aria-label="${esc(ad)}" aria-pressed="${raf.sec === `parca:${t.id}:${i}`}"><img alt="" src="${piece(t.id, i)}" /></button>` : `<button type="button" data-raf="parca:${t.id}:${i}" aria-label="${esc(t.ad)}, boş yer" aria-pressed="${raf.sec === `parca:${t.id}:${i}`}"></button>`)).join("")}</div>`).join("")}
    ${q.harita ? `<h3>Kenar notu <small>${q.harita >= 8 ? "bitti" : `${(q.harita + 1) / 2} / ${HARITA.length}`}</small></h3><p>${clue ? `${esc(clue.ipucu)} <small>Yakınına gelince elinin altında "Buraya bak" çıkar.</small>` : "Dört satır, dört yer, bir bisküvi kutusu. Topaç rafta duruyor."}</p>` : ""}`;
}
// ---- the day's card, and a parcel ------------------------------------------------------------------------------------------------------------------------------------------------
/** Three errands and a row of stamps, at the top of the notebook. */
export function kartRow(w: World): string {
  const k = w.player.mah?.kart;
  if (!k) return "";
  return `<section class="kart"><h3>${KART_AD} <small>mühür ${k.muhur} / ${DOLU}</small></h3>${k.l.map((id, i) => {
    const [, says, n] = isOf(id),
      done = !!(k.ok & (1 << i));
    return `<div class="check ${done ? "done" : ""}"><i></i><span>${esc(says)}</span>${n > 1 && !done ? `<small>${nerede(w, k, i)} / ${n}</small>` : ""}</div>`;
  }).join("")}<div class="muhurler" role="img" aria-label="${k.muhur} mühür, ${DOLU} olunca dolar">${Array.from({ length: DOLU }, (_, i) => `<i class="${i < k.muhur ? "var" : ""}"></i>`).join("")}</div></section>`;
}
type Head = (title: string, sub?: string, back?: string) => string;
type Act = (id: string, label: string, off?: string, cls?: string) => string;
/** What can be sent to somebody, what it costs, and what one knows by now of how they take it. */
export function paketPage(w: World, id: string, head: Head, act: Act): string {
  const n = w.npcs.find((q) => q.id === id),
    polonya = n && ulkesi(semtiOf(n)) === "pl",
    why = yollaWhy(w, id),
    says = ["", "ne yapacağını bilememişti", "sevmişti", "bayılmıştı"];
  return `${head("Hediye yolla", n?.title ?? "", "rehber")}<div class="ph-body"><p class="ph-none">Gündüz bir saate kapısında olur, gece sabahı bekler. Herkesin bir sevdiği var; kimse söylemez.${why ? ` <b>${esc(why.replace(/^./, (c) => c.toLocaleUpperCase("tr")))}.</b>` : ""}</p>
    ${PAKET.map(([g, ad, fiyat, yer]) => `<div class="ph-job"><b>${esc(ad)}</b><small>${esc(polonya ? PAKET_PL[g] ?? yer : yer)} · ${tl(fiyat)}${bilinir(w, id, g) ? ` · ${says[bilinir(w, id, g)]}` : ""}</small>${act(`paketle:${id}:${g}`, "Yolla", why, "go")}</div>`).join("")}</div>`;
}
/** The four things that can be said without a word, under what somebody has just said. */
export function waveRow(w: World, n: Npc): string {
  const had = saidToday(w, n);
  return HAREKETLER.map((h, i) => `<button type="button" data-opt="hal:${h.id}" class="${had & (1 << i) ? "did" : ""}">${icon(`h${h.id}`, 1.25)}<span>${esc(h.ad)}</span></button>`).join("");
}
