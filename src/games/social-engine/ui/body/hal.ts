// The inner side of a day, as it is looked at: a kitchen with something on the stove, a socket with its lid off, a street in which one has stopped
// because of a knob, a table with a notebook under a lamp, whatever one is afraid of and the size it has, and five rooms in which somebody shows how a
// thing is done. Drawn by the same hands as the street; nothing is loaded from anywhere. It comes after the first screen (core/late.ts).
import type { Look, World } from "../../core/types.ts";
import { hash } from "../../core/rng.ts";
import { hm, minuteOf, todOf } from "../../core/time.ts";
import { faceLook } from "../../render/folk.ts";
import { Pix, blend, dk, hex, lt, type Ink } from "../../render/pix.ts";
import { createRenderer } from "../../render/renderer.ts";
import { HALLER, SAKIN, type Hal } from "../../world/body/duygu.ts";
import { halOf } from "../../sim/body/duygu.ts";
import { BOYALAR, TUVAL } from "../../sim/play/hobi.ts";
import { esc } from "../esc.ts";
import { icon } from "../icons.ts";
import { film } from "../crime/nizam.ts";
import { chamber, lampOf, nightWindow } from "../street/quarter.ts";
import { PH as H, PW as W, keep, stamp } from "../scene.ts";

const sig = (l: Look): string => Object.values(l).join();
const lookOf = (w: World, id: string): Look => {
  const n = w.npcs.find((q) => q.id === id);
  return n ? faceLook(n.id, n.look) : w.player.look;
};
const some = (w: World, ids: string[]): Look[] => ids.map((id) => lookOf(w, id));

// ---- a kitchen --------------------------------------------------------------------------------------------------------------------------------------------------
function tiles(g: Pix, dim: boolean): void {
  const wall = hex(dim ? "#5a4a86" : "#cfe6e0"),
    floor = hex(dim ? "#4a3050" : "#c08a5c");
  g.r(0, 0, W, 40, wall).r(0, 40, W, H - 40, floor).r(0, 40, W, 1, dk(floor, 2));
  for (let y = 4; y < 40; y += 8) g.r(0, y, W, 1, dk(wall, 0.5));
  for (let x = 5; x < W; x += 11) g.r(x, 0, 1, 40, dk(wall, 0.35));
  for (let k = 0; k < 7; k++) g.r((k * 47) % W, 46 + ((k * 7) % 20), 16, 1, dk(floor));
  // a counter, a stove, a shelf with three jars
  const top = hex(dim ? "#8a7ab0" : "#f4ead0"),
    door = hex(dim ? "#6a3a5a" : "#c0344a");
  g.r(26, 30, 92, 4, top).r(26, 30, 92, 1, lt(top)).r(26, 34, 92, 16, door);
  for (const x of [28, 51, 97]) g.r(x, 36, 19, 12, lt(door, 0.5)).r(x + 15, 41, 2, 2, hex("#ffd98a"));
  g.r(72, 29, 22, 21, hex("#2a2440")).r(72, 29, 22, 1, hex("#6a6490")).r(75, 38, 16, 9, hex("#120e24")).r(75, 35, 2, 2, hex("#ff5c7a")).r(81, 35, 2, 2, hex("#c8c0e0")).r(87, 35, 2, 2, hex("#c8c0e0"));
  g.r(34, 12, 34, 2, hex(dim ? "#6a4a5a" : "#8a5a3a"));
  for (const [x, c] of [[37, "#e0a080"], [47, "#8df0a0"], [57, "#ffd98a"]] as const) g.r(x, 6, 7, 6, hex(c)).r(x, 5, 7, 1, hex("#3a2a4a")).r(x + 1, 7, 1, 4, lt(hex(c), 1.4));
}
const pot = (g: Pix, x: number, y: number, ink: Ink): void => void g.r(x, y, 14, 8, ink).r(x, y, 14, 1, lt(ink, 1.4)).r(x - 2, y + 2, 2, 2, dk(ink)).r(x + 14, y + 2, 2, 2, dk(ink)).r(x + 11, y + 1, 3, 7, dk(ink)).r(x - 1, y - 2, 16, 2, lt(ink, 0.6)).r(x + 6, y - 4, 2, 2, hex("#ffd98a"));
const steam = (g: Pix, x: number, y: number, i: number, ink: Ink): void => {
  for (let k = 0; k < 9; k++) g.p(x + Math.round(Math.sin((k + i * 2) * 0.9) * 2), y - k * 2, ink).p(x + 5 + Math.round(Math.cos((k + i) * 0.8) * 2), y - 2 - k * 2, ink);
};
/** One tongue of it: broad below, thin above, never twice the same. */
const flame = (g: Pix, x: number, y: number, tall: number, i: number): void => {
  for (let j = 0; j < tall; j++) {
    const wide = Math.max(1, Math.round((1 - j / tall) * 6 + Math.sin(j * 0.9 + i * 1.9) * 1.6)),
      off = Math.round(Math.sin(j * 0.55 + i * 1.7) * 2);
    g.r(x + off - wide, y - j, wide * 2, 1, hex(j < tall * 0.3 ? "#fff2c0" : j < tall * 0.62 ? "#ffc93f" : "#ff6a3a"));
  }
};
function kitchen(w: World, what: string, dim: boolean): string {
  const p = w.player;
  return film(`mutfak|${what}|${dim}|${sig(p.look)}`, (g, c, i, hop, put) => {
    tiles(g, dim);
    if (what === "yangin") {
      g.r(74, 26, 18, 3, hex("#3a3350")).r(92, 26, 9, 2, hex("#8a5a3a"));
      flame(g, 83, 26, 23, i);
      flame(g, 78, 26, 13, i + 1);
      flame(g, 89, 26, 14, i + 2);
      for (let k = 0; k < 26; k++) g.p(60 + Math.floor(hash(k, i, 3) * 48), Math.floor(hash(k, i, 5) * 12), hex("#2a2440"));
      for (let y = 0; y < H; y++) for (let x = 40; x < 128; x++) if ((x + y) % 2 === 0 && Math.hypot(x - 83, (y - 18) * 1.4) < 34) g.p(x, y, blend(g.at(x, y), hex("#ff9a3f"), 0.32));
    } else {
      pot(g, 76, 21, hex("#c0c8dc"));
      steam(g, 80, 16, i, hex(dim ? "#a89ad0" : "#ffffff"));
      g.r(76, 29, 14, 1, hex("#6fd0ff"));
    }
    put();
    stamp(c, p.look, 60, 66 - (what === "yangin" ? hop(0) : 0), { dir: 2, pose: what === "yangin" ? "guard" : "idle", step: 0 });
  });
}

// ---- a wall with its lid off -----------------------------------------------------------------------------------------------------------------------------------
function socket(w: World, live: boolean, dim: boolean): string {
  const p = w.player;
  return film(`priz|${live}|${dim}|${sig(p.look)}`, (g, c, i, _hop, put) => {
    chamber(g, dim ? "#4a3a7a" : "#d8c0a8", dim ? "#3a2a4a" : "#a8785a", 50);
    // the one thing in the room, larger than it is
    g.r(96, 12, 34, 34, hex("#f4ead0")).r(96, 12, 34, 1, hex("#ffffff")).r(129, 13, 1, 33, hex("#b8a888")).r(96, 45, 34, 1, hex("#b8a888"));
    g.e(113, 29, 12, 12, hex("#d8c8a8")).e(113, 29, 10, 10, hex("#8a7a6a")).e(108, 29, 2.4, 2.4, hex("#120e24")).e(118, 29, 2.4, 2.4, hex("#120e24"));
    g.l(108, 29, 100, 40 + (i % 2), hex("#ff5c5c")).l(118, 29, 126, 41, hex("#4a8dff")).r(112, 16, 2, 2, hex("#6a5a4a")).r(112, 41, 2, 2, hex("#6a5a4a"));
    g.r(136, 40, 3, 8, hex("#c0c8dc")).r(135, 46, 5, 12, hex("#ff9f43")).r(135, 46, 1, 12, hex("#ffd28a"));
    if (live && i % 2) {
      const z = hex("#fff2a0");
      g.l(108, 28, 112, 24, z).l(112, 24, 110, 21, z).l(110, 21, 117, 15, z).l(118, 28, 114, 22, z).p(120, 14, z).p(105, 19, z);
    }
    if (dim) lampOf(g, 24, 28);
    put();
    stamp(c, p.look, 78, 64, { dir: 2, pose: "idle", step: 0 });
  });
}

// ---- a street, and a knob in the air ---------------------------------------------------------------------------------------------------------------------------
function knob(w: World, night: boolean): string {
  const p = w.player;
  return film(`ocak|${night}|${sig(p.look)}`, (g, c, i, _hop, put) => {
    const sky = night ? ["#1c1650", "#2a1f63", "#4a2a78"] : ["#7cc8f2", "#a8dcf6", "#dff2f6"];
    sky.forEach((k, j) => g.r(0, j * 12, W, 12, hex(k)));
    for (let k = 0; k < 8; k++) {
      const h = 16 + ((k * 11) % 14),
        x = k * 24 - 6,
        ink = hex(night ? ["#3a2a6a", "#472f74"][k % 2] : ["#e8a08a", "#f0c08a"][k % 2]);
      g.r(x, 46 - h, 22, h, ink).r(x, 46 - h, 22, 1, lt(ink));
      for (let y = 50 - h; y < 42; y += 6) for (let q = 4; q < 18; q += 7) g.r(x + q, y, 3, 4, hex(night && hash(k, y, q) < 0.5 ? "#ffd98a" : night ? "#241a5e" : "#7a5a86"));
    }
    g.r(0, 46, W, H - 46, hex(night ? "#33277a" : "#c8b0a8")).r(0, 46, W, 2, hex(night ? "#4a3a9a" : "#e8d8c8")).r(0, 60, W, 10, hex(night ? "#1a1244" : "#6a6478"));
    // what one is thinking of: a knob, and which way it points
    g.e(66, 25, 2, 2, hex("#fff2d0")).e(72, 20, 3, 3, hex("#fff2d0")).e(97, 17, 24, 14, hex("#fff2d0")).e(97, 17, 22, 12, hex("#ffffff"));
    g.e(97, 17, 9, 9, hex("#3a3350")).e(96.4, 16.4, 7, 7, hex("#5a5278"));
    const a = [0.2, 0.5, 1.2, 0.6][i % 4];
    g.l(97, 17, Math.round(97 + Math.cos(a - 1.57) * 7), Math.round(17 + Math.sin(a - 1.57) * 7), hex("#ff5c7a"));
    g.r(110, 11, 3, 2, hex("#ff5c7a")).r(113, 13, 2, 3, hex("#ff5c7a")).r(111, 16, 2, 2, hex("#ff5c7a")).r(111, 20, 2, 2, hex("#ff5c7a"));
    put();
    stamp(c, p.look, 56, 66, { dir: 0, pose: "idle", step: 0 });
  });
}

// ---- a table, a notebook, a lamp ---------------------------------------------------------------------------------------------------------------------------------
function table(w: World, steps: number, night: boolean): string {
  const p = w.player;
  return film(`defter|${steps}|${night}|${sig(p.look)}`, (g, c, i, _hop, put) => {
    chamber(g, night ? "#3a2f74" : "#c8a8c0", night ? "#4a2f44" : "#a8785a", 46);
    nightWindow(g, 14, 8, night);
    if (night) lampOf(g, 150, 22);
    g.r(66, 42, 84, 5, hex("#c9854f")).r(66, 42, 84, 1, hex("#e8b07a")).r(70, 47, 4, 17, hex("#8a5230")).r(142, 47, 4, 17, hex("#8a5230"));
    // the page, seen from above: four boxes, as many of them ticked as lie behind one
    g.r(84, 12, 46, 30, hex("#fff6dc")).r(84, 12, 46, 1, hex("#ffffff")).r(106, 12, 1, 30, hex("#d8c8a0")).r(84, 41, 46, 1, hex("#c8b48a"));
    for (let k = 0; k < 4; k++) {
      const x = k < 2 ? 88 : 110,
        y = 17 + (k % 2) * 12;
      g.r(x, y, 5, 5, hex("#8a6a5a")).r(x + 1, y + 1, 3, 3, hex("#fff6dc")).r(x + 7, y + 1, 9, 1, hex("#a89a8a")).r(x + 7, y + 3, 6, 1, hex("#a89a8a"));
      if (k < steps) g.l(x, y + 2, x + 2, y + 4, hex("#ff2e88")).l(x + 2, y + 4, x + 6, y - 2, hex("#ff2e88"));
    }
    if (steps < 0) g.r(96, 22, 2, 2, hex("#ff2e88")).r(98, 20, 4, 2, hex("#ff2e88")).r(102, 22, 2, 4, hex("#ff2e88")).r(99, 26, 3, 2, hex("#ff2e88")).r(99, 31, 2, 2, hex("#ff2e88"));
    g.l(134, 40, 141, 26 + (i % 2), hex("#4fe3e0"));
    g.r(72, 37, 7, 5, hex("#c0344a")).r(72, 37, 7, 1, hex("#e87a8a")).r(79, 38, 2, 3, hex("#c0344a"));
    steam(g, 73, 34, i, hex(night ? "#a89ad0" : "#ffffff"));
    put();
    stamp(c, p.look, 54, 66, { dir: 2, pose: "idle", step: 0 });
  });
}

// ---- what one would rather not meet --------------------------------------------------------------------------------------------------------------------------------
function fear(w: World, id: string): string {
  const p = w.player,
    crowd = some(w, ["riza", "hatice", "zeki", "ferhat", "gulay", "sami", "tolga", "selin"]);
  return film(`kork|${id}|${sig(p.look)}`, (g, c, i, _hop, put) => {
    if (id === "deniz") {
      for (let y = 0; y < H; y++) g.r(0, y, W, 1, blend(hex("#4a2578"), hex("#0e0a3a"), y / H));
      for (let k = 0; k < 40; k++) g.r(Math.floor(hash(k, i, 1) * W), 34 + Math.floor(hash(k, i, 2) * 34), 3 + Math.floor(hash(k, 3) * 6), 1, hex(k % 3 ? "#5b6ad0" : "#9adcff"));
      g.r(0, 30, 74, 40, hex("#5a4a6a")).r(0, 30, 74, 2, hex("#8a7a9a")).r(72, 32, 2, 34, hex("#c0c8dc")).r(80, 32, 2, 34, hex("#c0c8dc"));
      for (let y = 36; y < 64; y += 6) g.r(72, y, 10, 1, hex(y > 48 ? "#6a78b0" : "#e8ecf8"));
    } else if (id === "direksiyon") {
      for (let y = 0; y < H; y++) g.r(0, y, W, 1, blend(hex("#2a1f63"), hex("#6a3a78"), Math.min(1, y / 34)));
      for (let y = 32; y < H; y++) {
        const wide = (y - 30) * 2.6;
        g.r(Math.round(W / 2 - wide), y, Math.round(wide * 2), 1, hex("#26204a"));
        if ((y + i * 3) % 9 < 5) g.r(W / 2 - 1, y, 2 + ((y - 32) >> 4), 1, hex("#ffd98a"));
      }
      g.r(0, 54, W, 16, hex("#1a1236")).e(W / 2, 64, 26, 17, hex("#120c28")).e(W / 2, 64, 22, 13, hex("#1a1236")).r(W / 2 - 24, 63, 48, 4, hex("#120c28")).e(W / 2, 65, 6, 4, hex("#3a3060"));
    } else if (id === "kalabalik") {
      g.r(0, 0, W, H, hex("#c8b0d8")).r(0, 26, W, H - 26, hex("#a890c0"));
      for (let x = 0; x < W; x += 22) g.r(x, 26, 1, H, hex("#9880b0"));
    } else if (id === "doktor") {
      chamber(g, "#d8ece8", "#a8c0c0", 42);
      g.r(0, 30, W, 3, hex("#7fb8b0")).r(118, 6, 30, 14, hex("#1c1650")).r(118, 6, 30, 1, hex("#5a5490"));
      for (const [x, y, a, b] of [[123, 9, 1, 8], [128, 9, 4, 1], [128, 13, 4, 1], [131, 13, 1, 4], [128, 16, 4, 1], [136, 9, 5, 1], [136, 12, 5, 1], [140, 9, 1, 8], [136, 9, 1, 4]] as const) g.r(x, y, a, b, hex(i % 2 ? "#ff5c7a" : "#e84a6a"));
      for (const x of [22, 40, 58, 76]) g.r(x, 40, 14, 3, hex("#4a8dff")).r(x, 32, 14, 8, hex("#6aa4ff")).r(x + 1, 43, 1, 8, hex("#8a94a8")).r(x + 12, 43, 1, 8, hex("#8a94a8"));
    } else if (id === "bicak" || id === "ates" || id === "elektrik") {
      tiles(g, true);
      if (id === "bicak") {
        g.r(98, 24, 40, 6, hex("#c9854f")).r(98, 24, 40, 1, hex("#e8b07a")).e(108, 20, 5, 4, hex("#ff4d4d")).e(107, 19, 2, 1.4, hex("#ff9a9a")).r(118, 19, 14, 3, hex("#dfe6f4")).r(118, 19, 14, 1, hex("#ffffff")).r(132, 19, 7, 3, hex("#3a2a4a"));
        if (i % 2) g.r(122, 17, 1, 5, hex("#ffffff")).r(120, 19, 5, 1, hex("#ffffff"));
      } else if (id === "ates") flame(g, 83, 29, 9, i);
      else g.r(120, 12, 14, 14, hex("#f4ead0")).e(127, 19, 4.4, 4.4, hex("#8a7a6a")).p(125, 19, hex("#120e24")).p(129, 19, hex("#120e24"));
    } else if (id === "yalniz") {
      chamber(g, "#241a5e", "#1a1244", 50);
      g.r(92, 8, 32, 46, hex("#120c36")).r(90, 6, 36, 2, hex("#4a3a8a")).r(90, 6, 2, 48, hex("#4a3a8a")).r(124, 6, 2, 48, hex("#4a3a8a"));
      g.r(128, 28, 3, 3, hex("#ffd98a"));
    } else {
      // a street without a lamp in it
      for (let y = 0; y < H; y++) g.r(0, y, W, 1, blend(hex("#3d3290"), hex("#1c1452"), y / H));
      g.r(0, 0, 58, H, hex("#1e154c")).r(118, 0, 58, H, hex("#1e154c")).r(58, 0, 1, H, hex("#33277a")).r(117, 0, 1, H, hex("#33277a"));
      for (const [x, y] of [[14, 14], [36, 30], [132, 20], [150, 38]]) g.r(x, y, 8, 10, hex("#120a34"));
      for (let y = 52; y < H; y += 5) g.r(59, y, 58, 1, hex("#33277a"));
      g.r(140, 4, 3, 44, hex("#2a1f63")).e(141, 4, 4, 3, hex("#2a1f63"));
    }
    put();
    if (id === "kalabalik") crowd.forEach((l, k) => stamp(c, l, 16 + k * 21, 40 + ((k * 7) % 11), { dir: k % 2 ? 0 : 1, pose: "idle", step: 0 }));
    const [x, y] = id === "deniz" ? [62, 38] : id === "direksiyon" ? [-60, 0] : id === "kalabalik" ? [88, 67] : [60, 66];
    if (x < 0) return;
    // its own shadow is larger than whoever throws it
    const s = document.createElement("canvas");
    s.width = 60;
    s.height = 60;
    const q = s.getContext("2d")!;
    stamp(q, p.look, 30, 52, { dir: 1, pose: "idle", step: 0 });
    q.globalCompositeOperation = "source-atop";
    q.fillStyle = "#08041e";
    q.fillRect(0, 0, 60, 60);
    c.save();
    c.globalAlpha = 0.5;
    c.imageSmoothingEnabled = false;
    c.drawImage(s, 0, 0, 60, 60, x - 6 + (i % 2), y - 96, 108, 108);
    c.restore();
    stamp(c, p.look, x, y, { dir: 0, pose: "idle", step: 0 });
  });
}

// ---- five rooms ------------------------------------------------------------------------------------------------------------------------------------------------------
function lesson(w: World, id: string, mate: Look, night: boolean): string {
  const p = w.player,
    hoca = lookOf(w, ({ saz: "ozan", resim: "cansu", tornavida: "hasan", balkon: "sukran", kepce: "zeki" })[id] ?? "ozan"),
    rest = some(w, id === "resim" ? ["elif", "burak"] : id === "balkon" ? ["gulsum", "meltem"] : ["tolga", "selin"]);
  return film(`ders|${id}|${night}|${sig(p.look)}|${sig(mate)}`, (g, c, i, hop, put) => {
    const seat = (x: number, y: number): void => void g.r(x - 5, y - 8, 10, 3, hex("#8a5a3a")).r(x - 5, y - 8, 10, 1, hex("#c98a5a")).r(x - 4, y - 5, 1, 6, hex("#5a3a2a")).r(x + 3, y - 5, 1, 6, hex("#5a3a2a"));
    if (id === "saz") {
      chamber(g, night ? "#5a3a6a" : "#c8a08a", night ? "#4a2f3a" : "#9a6a4a", 44);
      for (let k = 0; k < 5; k++) {
        const x = 20 + k * 32;
        g.r(x, 6, 24, 22, hex("#6a4230")).r(x + 1, 7, 22, 6, hex("#4a2c22")).r(x + 1, 15, 22, 6, hex("#4a2c22"));
        for (let q = 0; q < 9; q++) g.r(x + 2 + q * 2, 8 + (q % 2), 1, 5, hex(["#ff5c7a", "#ffd23f", "#4fe3e0", "#c77dff"][(q + k) % 4])).r(x + 2 + q * 2, 16 + (q % 3 ? 0 : 1), 1, 5, hex(["#7dffb0", "#ff9f43", "#9adcff"][(q + k) % 3]));
      }
    } else if (id === "resim") {
      // a pavilion by the water: three posts, the sea between them
      for (let y = 0; y < 40; y++) g.r(0, y, W, 1, blend(hex("#7cc8f2"), hex("#f0e0c0"), y / 40));
      g.r(0, 28, W, 14, hex("#3f7fd0"));
      for (let k = 0; k < 22; k++) g.r(Math.floor(hash(k, i, 9) * W), 29 + Math.floor(hash(k, 4) * 11), 5, 1, hex("#9adcff"));
      g.r(0, 42, W, H - 42, hex("#d8b48a")).r(0, 42, W, 1, hex("#a8845a")).r(0, 0, W, 5, hex("#c0344a")).r(0, 4, W, 1, hex("#7a1a2e"));
      for (const x of [2, 86, 170]) g.r(x, 5, 4, 40, hex("#f4ead0")).r(x + 3, 5, 1, 40, hex("#c8b89a"));
      for (const x of [58, 102, 146]) {
        g.l(x - 6, 62, x - 3, 40, hex("#8a5a3a")).l(x + 6, 62, x + 3, 40, hex("#8a5a3a")).r(x - 7, 34, 14, 14, hex("#fff6dc")).r(x - 7, 34, 14, 1, hex("#ffffff"));
        g.e(x, 41, 3.4, 2.6, hex(x === 102 ? "#c9a06a" : "#ffd23f"));
      }
    } else if (id === "tornavida") {
      chamber(g, "#3a3050", "#2a2440", 42);
      for (let k = 0; k < 16; k++) g.r(8 + (k % 8) * 20, 6 + Math.floor(k / 8) * 14, 14, 10, hex("#5a4a6a")).r(12 + (k % 8) * 20, 10 + Math.floor(k / 8) * 14, 6, 2, hex(["#ffd98a", "#c0c8dc"][k % 2]));
      g.r(50, 44, 82, 5, hex("#8a5a3a")).r(50, 44, 82, 1, hex("#c98a5a")).r(54, 49, 4, 14, hex("#5a3a2a")).r(124, 49, 4, 14, hex("#5a3a2a"));
      g.r(82, 0, 1, 18, hex("#120e24")).r(76, 18, 13, 5, hex("#3f8f6a")).r(78, 23, 9, 1, hex("#fff2c0"));
      for (let y = 24; y < 48; y++) for (let x = 82 - (y - 20); x < 82 + (y - 20); x++) if ((x + y) % 2 === 0) g.p(x, y, blend(g.at(x, y), hex("#ffe6a0"), 0.34));
      for (const [x, k] of [[62, "#c0c8dc"], [74, "#ffd23f"], [84, "#ff5c7a"], [94, "#c0c8dc"], [106, "#4fe3e0"], [116, "#c0c8dc"]] as const) g.r(x, 42, 5, 2, hex(k));
    } else if (id === "balkon") {
      for (let y = 0; y < 34; y++) g.r(0, y, W, 1, blend(hex("#4aa8e8"), hex("#c8ecf6"), y / 34));
      g.r(0, 20, W, 16, hex("#e8a08a")).r(0, 20, W, 1, hex("#ffd0b8")).r(0, 36, W, H - 36, hex("#b8a088"));
      for (let k = 0; k < 9; k++) {
        const x = 6 + k * 19;
        g.r(x, 30, 12, 9, hex("#c0603a")).r(x - 1, 29, 14, 2, hex("#e0885a")).e(x + 6, 24, 6, 5, hex(k % 2 ? "#3f9f5a" : "#4fae6a"));
        for (let q = 0; q < 3; q++) g.r(x + 2 + q * 4, 20 + ((q * 5 + k) % 6), 2, 2, hex(["#ff4d6a", "#ffd23f", "#ff8fc0"][(q + k) % 3]));
      }
    } else {
      tiles(g, true);
      pot(g, 70, 20, hex("#c9854f"));
      pot(g, 92, 21, hex("#c0c8dc"));
      steam(g, 75, 14, i, hex("#e8d8f0"));
      steam(g, 96, 15, i + 1, hex("#e8d8f0"));
      for (let k = 0; k < 6; k++) g.r(122 + k * 8, 6, 1, 6, hex("#8a94a8")).e(122.5 + k * 8, 14, 3, 3, hex(k % 2 ? "#c0c8dc" : "#c9854f"));
    }
    if (id === "saz") for (const x of [36, 66, 124, 152]) seat(x, 66);
    put();
    const at: [Look, number, number, 0 | 1 | 2 | 3][] = [[rest[0], 36, 64, 1], [p.look, 66, 66, 1], [mate, 124, 66, 1], [rest[1], 152, 64, 1]];
    stamp(c, hoca, 95, 58 - hop(1), { dir: 0, pose: "idle", step: 0 });
    for (const [l, x, y, dir] of at) stamp(c, l, x, y - (l === p.look ? hop(0) : 0), { dir: dir as 1, pose: "idle", step: 0 });
    if (id === "saz") for (const x of [36, 66, 95, 124, 152]) {
      // the bowl of it on a knee, the neck of it past an elbow
      c.fillStyle = "#130b1b";
      c.fillRect(x - 7, 52, 10, 8);
      c.fillRect(x + 2, 51, 13, 4);
      c.fillStyle = "#e08a3f";
      c.fillRect(x - 6, 53, 8, 6);
      c.fillStyle = "#ffc27a";
      c.fillRect(x - 5, 54, 3, 2);
      c.fillStyle = "#f0c890";
      c.fillRect(x + 2, 52, 12, 2);
      c.fillStyle = "#ff4fa3";
      c.fillRect(x + 12, 51, 1, 1);
    }
  });
}

// ---- whose turn it is ------------------------------------------------------------------------------------------------------------------------------------------------
export function halPic(w: World): string {
  const at = w.player.career.at;
  if (!at) return "";
  const [k, a = "", b = ""] = at.id.split(":"),
    tod = todOf(minuteOf(w)),
    night = tod >= hm(19) || tod < hm(6);
  if (k === "yangin") return kitchen(w, "yangin", night);
  if (k === "tamir") return socket(w, true, night);
  if (k === "ocak") return knob(w, night);
  if (k === "ders") return lesson(w, a, b ? lookOf(w, b) : w.player.look, night);
  if (k === "kork") return fear(w, a);
  return table(w, at.what === "adim" ? (w.player.heves?.amac?.st ?? 0) + 1 : -1, night);
}
/** The head of the page: the face it has, as large as it feels. */
export function halBas(w: World): string {
  const k = halOf(w.player),
    d = k ? HALLER[k as Hal] : SAKIN,
    g = Math.min(100, w.player.duygu?.g ?? 0);
  return `<div class="hal-bas" style="--hal:${d.renk}">${icon(k ? `y${k}` : "moral", 4)}<i class="gauge" role="img" aria-label="${esc(k ? `${d.ad}, yüzde ${g}` : d.ad)}"><u style="transform:scaleX(${(k ? Math.max(0.06, g / 100) : 0.02).toFixed(2)})"></u></i></div>`;
}
/** What is before one, looked at with half-shut eyes: the street as it is drawn at this hour and under this sky, eight of its dots to one of the canvas. */
export function gorulen(w: World, { en, boy }: { en: number; boy: number } = TUVAL, n = 8): number[] {
  const cv = document.createElement("canvas"),
    p = w.player,
    from = createRenderer(cv, [en * n, boy * n]);
  from.draw(w, { x: p.x, y: p.y - 1, zoom: 1 }, 0, { at: (_id, x, y) => [x, y], alpha: 0, target: null, showPlayer: false, floats: [], quiet: true, plain: true });
  const d = cv.getContext("2d")!.getImageData(0, 0, cv.width, cv.height).data,
    out: number[] = [];
  for (let y = 0; y < boy; y++) for (let x = 0; x < en; x++) {
    const sum = [0, 0, 0];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) sum[k] += d[((y * n + j) * cv.width + x * n + i) * 4 + k];
    out.push(...sum.map((v) => Math.round(v / (n * n))));
  }
  return out;
}
/** What one has painted, on the wall and off it. */
export const tuvalPic = (d: string): string => keep(`tuval|${d}`, () => {
  const g = new Pix(TUVAL.en, TUVAL.boy);
  for (let i = 0; i < d.length; i++) g.p(i % TUVAL.en, Math.floor(i / TUVAL.en), hex(BOYALAR[parseInt(d[i], 36)] ?? BOYALAR[0]));
  return g.canvas();
});
export function duvar(w: World): string {
  const l = w.player.hobi?.resim ?? [];
  return l.length ? `<div class="duvar">${l.map((r) => `<figure class="${r.as ? "asili" : ""}"><img alt="" src="${tuvalPic(r.d)}" /><figcaption>${esc(r.ad)}</figcaption></figure>`).join("")}</div>` : "";
}
