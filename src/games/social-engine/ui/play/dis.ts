// Out of doors and down in a cellar, as it is looked at while something is asked: a green table under a lamp and two machines that glow, a hoop with somebody's
// tie over his shoulder, three rooms with a tin cup in them, seven metres of water, a boat that has been turned round by the wind, twelve small cars, a
// square full of people who have just stopped being friends; a cloth on the grass and two in a rowing boat. Drawn by the same hands as the street. It comes
// after the first screen (core/late.ts).
import type { Look, World } from "../../core/types.ts";
import { hash, hashStr } from "../../core/rng.ts";
import { faceLook } from "../../render/folk.ts";
import { Pix, blend, dk, hex, lt } from "../../render/pix.ts";
import { faceless, matchLookOf } from "../../sim/people/yuzsuz.ts";
import { film } from "../crime/nizam.ts";
import { olayPic, ufakPic, yolPic } from "./yol.ts";
import { donemPic } from "../time/donem.ts";
import { vefaPic } from "../family/vefa.ts";
import { zanPic } from "./zanaat.ts";
import { edebPic } from "../people/edebiyat.ts";
import { cakisPic } from "../people/cakisma.ts";
import { chamber } from "../street/quarter.ts";
import { PH as H, PW as W, stamp } from "../scene.ts";

const sig = (l: Look): string => Object.values(l).join();
const lookOf = (w: World, id: string): Look => {
  const n = w.npcs.find((q) => q.id === id);
  return n ? faceLook(n.id, n.look) : matchLookOf(id);
};
const yabanci = (k: number): Look => ({ skin: Math.floor(hash(k, 1) * 4), hair: Math.floor(hash(k, 2) * 6), style: [0, 1, 4, 5][Math.floor(hash(k, 3) * 4)], top: Math.floor(hash(k, 4) * 12), bottom: Math.floor(hash(k, 5) * 3), build: k % 3, extra: 0 });
/** Heads from behind, a row of them. */
const sirtlar = (g: Pix, y: number, ink: number, hop: (n: number) => number, from = 0, to = W): void => {
  for (let k = 0, x = from + 6; x < to; k++, x += 14) {
    const sac = hex(["#3a2418", "#120c18", "#5a3a22", "#8a8298", "#2a1a30"][k % 5]),
      up = hop(k % 4);
    g.e(x, y - up, 5, 5.4, sac).e(x, y - 1.4 - up, 4, 3, blend(sac, ink, 0.35)).r(x - 2, y + 4 - up, 4, 3, dk(hex("#c98a5a"))).e(x, y + 11 - up, 8, 5, dk(hex(["#4a3a92", "#5a2440", "#2a5a5a", "#5a4a2a"][k % 4])));
  }
};
const isik = (g: Pix, x: number, y0: number, y1: number, wide: number, ink: string, k = 0.26): void => {
  for (let y = y0; y < y1; y++) {
    const r = 3 + ((y - y0) / Math.max(1, y1 - y0)) * wide;
    for (let d = -Math.floor(r); d <= r; d++) if (x + d >= 0 && x + d < W && (x + d + y) % 2 === 0) g.p(x + d, y, blend(g.at(x + d, y), hex(ink), k));
  }
};
/** A green table seen from the end of the room, with what has been left on it. */
function masa(g: Pix, x: number, y: number, n = 5): void {
  g.r(x + 3, y + 13, 5, 12, hex("#4a2418")).r(x + 53, y + 13, 5, 12, hex("#4a2418")).r(x - 1, y - 1, 64, 16, hex("#130b1b")).r(x, y, 62, 14, hex("#7a4430")).r(x, y, 62, 1, hex("#c98a5a")).r(x + 3, y + 2, 56, 9, hex("#1f8a68")).r(x + 3, y + 2, 56, 1, hex("#36b088"));
  ["#fff8e4", "#ffd23f", "#4a7af0", "#ff4f5e", "#ff9238"].slice(0, n).forEach((q, i) => g.r(x + 9 + ((i * 23) % 45), y + 4 + ((i * 5) % 5), 3, 3, hex(q)).p(x + 9 + ((i * 23) % 45), y + 4 + ((i * 5) % 5), hex("#ffffff")));
}
function makine(g: Pix, x: number, i: number, ink: string): void {
  g.r(x, 14, 20, 46, hex("#130b1b")).r(x + 1, 15, 18, 44, hex("#3a2a7a")).r(x + 1, 15, 18, 6, hex(ink)).r(x + 3, 17, 12, 2, hex("#fff6d8")).r(x + 2, 23, 16, 14, hex("#0a0616"));
  for (let k = 0; k < 9; k++) g.r(x + 3 + ((k * 7 + i * 2) % 13), 24 + ((k * 5 + i) % 11), 2, 1, hex(["#7dffb0", "#ffd23f", "#4fe3e0"][k % 3]));
  g.r(x + 1, 39, 18, 5, hex("#5a48a8")).r(x + 5, 36, 2, 5, hex("#c0c8dc")).r(x + 4, 34, 4, 3, hex("#ff4f5e")).r(x + 12, 40, 3, 2, hex("#ffd23f"));
}
const nane = (g: Pix, wall = "#3d3468"): void => {
  chamber(g, wall, "#241c48", 46);
  for (let y = 6; y < 46; y += 8) for (let x = ((y / 2) % 2) * 7; x < W; x += 15) g.r(x, y, 14, 1, hex("#33295c"));
};

// ---- a cellar with two tables ----------------------------------------------------------------------------------------------------------------------------------------
function jeton(w: World, id: string): string {
  const p = w.player,
    o = faceless(`x:${id}`)?.look ?? yabanci(hashStr(id) % 91),
    kid = id === "cocuk";
  return film(`jeton|${id}|${sig(p.look)}`, (g, c, i, hop, put) => {
    nane(g);
    makine(g, 6, i, "#ff4fa3");
    makine(g, 29, i + 3, "#4fe3e0");
    g.r(56, 8, 26, 16, hex("#130b1b")).r(57, 9, 24, 14, hex("#5a2440")).r(60, 12, 18, 2, hex("#ffd23f")).r(60, 16, 12, 1, hex("#fff2d0")).r(60, 19, 15, 1, hex("#fff2d0"));
    g.r(121, 0, 1, 9, hex("#120a24")).r(108, 9, 27, 3, hex("#1f8a68")).r(110, 12, 23, 1, hex("#fff2c0"));
    isik(g, 121, 12, 62, 34, "#ffe6a0", 0.3);
    masa(g, 92, 38);
    put();
    if (kid) {
      stamp(c, o, 39, 62, { dir: 1, pose: "idle", step: 0 });
      stamp(c, p.look, 62, 66 - hop(0), { dir: 2, pose: "talk", step: 0, flip: true });
      return;
    }
    stamp(c, p.look, 70, 66 - hop(0), { dir: 2, pose: "idle", step: 0 });
    stamp(c, o, 164, 64 - hop(1), { dir: 2, pose: id === "rovans" ? "carry" : "talk", step: 0, flip: true });
    if (id === "tezgah") {
      stamp(c, yabanci(17), 148, 60, { dir: 2, pose: "phone", step: 0, flip: true });
      // behind the table, and the table before him
      stamp(c, yabanci(5), 112, 54, { dir: 0, pose: "idle", step: 0 });
      const t = new Pix(W, H);
      masa(t, 92, 38);
      c.drawImage(t.canvas(), 0, 0);
    }
  });
}

// ---- a hoop --------------------------------------------------------------------------------------------------------------------------------------------------------------
function pota(w: World, id: string): string {
  const p = w.player,
    o = faceless(`x:${id}`)?.look ?? yabanci(hashStr(id) % 91);
  return film(`pota|${id}|${sig(p.look)}`, (g, c, i, hop, put) => {
    for (let y = 0; y < 44; y++) g.r(0, y, W, 1, blend(hex("#5a48b0"), hex("#ff9a7a"), Math.floor(y / 5) / 9));
    for (let k = 0, x = 0; x < W; k++) {
      const wide = 17 + Math.floor(hash(k, 3) * 15),
        top = 10 + Math.floor(hash(k, 5) * 18),
        wall = hex(["#5a3a8a", "#6a4494", "#4e3480"][k % 3]);
      g.r(x, top, wide, 40 - top, wall).r(x, top, wide, 1, lt(wall, 0.8));
      for (let y = top + 4; y < 38; y += 7) for (let q = 3; q < wide - 3; q += 6) g.r(x + q, y, 3, 3, hash(k * 31 + q, y) < 0.4 ? hex("#ffd98a") : dk(wall, 0.8));
      x += wide;
    }
    g.r(0, 40, W, 30, hex("#7a6a98")).r(0, 40, W, 1, hex("#b0a0d0")).r(20, 56, 130, 1, hex("#f4ecff"));
    // the pole, the board and the ring, from the front
    const bad = id === "bozuk" ? 2 : 0;
    g.r(84, 12, 4, 44, hex("#130b1b")).r(85, 12, 2, 43, hex("#c0c8dc")).r(68, 2, 36, 22, hex("#130b1b")).r(69, 3, 34, 20, hex("#fff2d0")).r(78, 10, 16, 10, hex("#ff5c7a")).r(80, 12, 12, 7, hex("#fff2d0"));
    g.r(77, 22 + bad, 9, 3, hex("#130b1b")).r(86, 22, 9, 3, hex("#130b1b")).r(78, 23 + bad, 8, 1, hex("#ff5a3a")).r(86, 23, 8, 1, hex("#ff5a3a"));
    for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) if ((x + y) % 2 === 0) g.p(79 + x * 3 + Math.round((y / 8) * (2 - x)), 25 + y, hex("#f4ecff"));
    if (id === "faul") {
      // a car with its door open
      g.r(112, 44, 58, 16, hex("#130b1b")).r(113, 45, 56, 12, hex("#5a6284")).r(122, 36, 34, 10, hex("#130b1b")).r(123, 37, 32, 8, hex("#8fd4e8")).r(138, 37, 2, 8, hex("#130b1b"));
      for (const x of [120, 152]) g.e(x + 4, 58, 5, 5, hex("#130b1b")).e(x + 4, 58, 2.4, 2.4, hex("#8a92b0"));
    }
    const jump = id === "faul" ? [0, 6, 12, 5][i % 4] : 0;
    put();
    stamp(c, p.look, 40, 66 - hop(0), { dir: 2, pose: id === "bozuk" ? "carry" : "talk", step: 0 });
    stamp(c, o, id === "faul" ? 104 : 126, 66 - (id === "faul" ? jump : hop(1)), { dir: 2, pose: "idle", step: 0, flip: true });
    const bx = id === "faul" ? 94 : 58,
      by = id === "faul" ? 34 - jump : 60;
    c.fillStyle = "#130b1b";
    c.fillRect(bx - 4, by - 4, 9, 9);
    c.fillStyle = "#ff8a3a";
    c.fillRect(bx - 3, by - 3, 7, 7);
    c.fillStyle = "#8a3a1a";
    c.fillRect(bx - 3, by, 7, 1);
    c.fillRect(bx, by - 3, 1, 7);
  });
}

// ---- a cup ------------------------------------------------------------------------------------------------------------------------------------------------------------------
function kupa(w: World): string {
  const p = w.player,
    t = p.dis!.tur!,
    n = w.npcs.find((q) => q.title === t.el[t.n]),
    o = n ? faceLook(n.id, n.look) : yabanci(hashStr(t.el[t.n]) % 91);
  return film(`kupa|${t.id}|${t.n}|${sig(o)}|${sig(p.look)}`, (g, c, i, hop, put) => {
    if (t.id === "saha") {
      for (let y = 0; y < 30; y++) g.r(0, y, W, 1, blend(hex("#120a30"), hex("#3a2a7a"), y / 34));
      g.r(0, 30, W, 40, hex("#2f8a4a")).r(0, 30, W, 1, hex("#7dffb0"));
      for (let x = 0; x < W; x += 24) g.r(x, 31, 12, 39, hex("#2a7e44"));
      g.r(86, 30, 1, 40, hex("#f4ecff")).e(86.5, 52, 15, 9, hex("#f4ecff")).e(86.5, 52, 14, 8, hex("#2f8a4a")).r(86, 44, 1, 17, hex("#f4ecff"));
      for (const x of [16, 154]) {
        g.r(x, 2, 3, 30, hex("#8a92b0")).r(x - 6, 0, 15, 5, hex("#130b1b")).r(x - 5, 1, 13, 3, hex("#fff6d8"));
        isik(g, x + 1, 5, 66, 46, "#fff6d8", 0.24);
      }
      sirtlar(g, 22, hex("#fff6d8"), hop, 26, 150);
      for (let y = 14; y < 31; y += 3) for (let x = 22 + (y % 2); x < 154; x += 4) g.p(x, y, hex("#b8a8d8"));
    } else {
      nane(g, t.id === "tavla" ? "#6a4438" : "#3d3468");
      g.r(87, 0, 1, 8, hex("#120a24")).r(74, 8, 27, 3, hex(t.id === "tavla" ? "#ff9f43" : "#1f8a68")).r(76, 11, 23, 1, hex("#fff2c0"));
      sirtlar(g, 33, hex("#ffe6a0"), hop);
      isik(g, 87, 11, 66, 44, "#ffe6a0", 0.3);
      if (t.id === "bilardo") masa(g, 57, 44, 5 - t.n);
      else {
        g.r(62, 44, 52, 16, hex("#130b1b")).r(63, 45, 50, 14, hex("#8a5236")).r(63, 45, 50, 1, hex("#e8b07a")).r(68, 47, 40, 10, hex("#130b1b")).r(69, 48, 38, 8, hex("#d8a86a")).r(87, 47, 2, 10, hex("#5a2f24"));
        for (let k = 0; k < 12; k++) g.r(70 + k * 3 + (k > 5 ? 2 : 0), k % 2 ? 48 : 53, 2, 3, hex(k % 2 ? "#5a2f24" : "#fff2d0"));
        g.r(85, 51, 3, 3, hex("#ffffff")).r(90, 50, 3, 3, hex("#ffffff")).p(86, 52, hex("#130b1b")).p(91, 51, hex("#130b1b")).r(66, 62, 4, 4, hex("#c85a34")).r(106, 62, 4, 4, hex("#c85a34"));
      }
    }
    // the cup itself, once it has come to that
    if (t.n === 2) g.r(82, 13, 11, 2, hex("#130b1b")).r(83, 14, 9, 8, hex("#ffd23f")).r(80, 15, 3, 5, hex("#ffd23f")).r(92, 15, 3, 5, hex("#ffd23f")).r(86, 22, 3, 3, hex("#c98a3a")).r(83, 25, 9, 2, hex("#7a4430")).r(84, 15, 2, 5, hex("#fff6d8"));
    put();
    stamp(c, p.look, 36, 66 - hop(0), { dir: 2, pose: "idle", step: 0 });
    stamp(c, o, 140, 66 - hop(1), { dir: 2, pose: "talk", step: 0, flip: true });
    if (t.id === "saha") {
      c.fillStyle = "#130b1b";
      c.fillRect(82, 60, 9, 9);
      c.fillStyle = "#ffffff";
      c.fillRect(83, 61, 7, 7);
      c.fillStyle = "#130b1b";
      c.fillRect(85, 63, 3, 3);
    }
  });
}

// ---- the water ----------------------------------------------------------------------------------------------------------------------------------------------------------------
function dipte(w: World, derin: number): string {
  const p = w.player;
  return film(`dalis|${derin}|${sig(p.look)}`, (g, c, i, hop, put) => {
    const top = hex(["#4fc8d8", "#2f94c0", "#1f5a98"][derin]),
      low = hex(["#1f7aa8", "#17508a", "#0e2a5a"][derin]);
    for (let y = 0; y < H; y++) g.r(0, y, W, 1, blend(top, low, Math.floor(y / 4) / 18));
    if (derin === 0) for (let x = 0; x < W; x += 4) g.r(x, 3 + Math.round(Math.sin(x * 0.12 + i) * 1.5), 4, 1, hex("#e8fbff"));
    // the light comes down in bars, fewer the deeper it is
    for (let k = 0; k < 5 - derin; k++) for (let y = 0; y < H; y++) {
      const x = 22 + k * 34 + Math.round(y * 0.42) + ((i + k) % 2);
      for (let q = 0; q < 6; q++) if ((x + q + y) % 2 === 0) g.p(x + q, y, blend(g.at(x + q, y), hex("#e8fbff"), 0.3 - derin * 0.07 - y / 500));
    }
    // rocks, weed that leans, and what shines between them
    for (let k = 0; k < 11; k++) {
      const x = k * 17 - 6,
        h = 8 + Math.floor(hash(k, 3) * 14) + derin * 3;
      g.e(x + 9, H + 3, 14, h, dk(low, 0.8 + (k % 3) * 0.3)).e(x + 6, H + 1, 8, h * 0.62, dk(low, 0.4));
    }
    for (let k = 0; k < 8; k++) for (let y = 0; y < 12 + (k % 3) * 4; y++) g.r(12 + k * 21 + Math.round(Math.sin(y * 0.4 + i * 1.2 + k) * 2), H - 6 - y, 2, 1, hex(k % 2 ? "#2f9a6a" : "#1f7a5a"));
    g.r(134, H - 13, 3, 3, hex(i % 2 ? "#fff6d8" : "#ffd23f")).p(135, H - 15 - (i % 2), hex("#ffffff")).p(138 + (i % 2), H - 12, hex("#ffffff"));
    for (let k = 0; k < 4; k++) {
      const x = ((k * 47 + i * (k % 2 ? 3 : -3) + 200) % (W + 20)) - 10,
        y = 16 + k * 11;
      g.e(x, y, 4, 2, hex(["#ffb35a", "#c8f0ff", "#ffd23f", "#ff8aa8"][k])).r(x + (k % 2 ? -6 : 4), y - 2, 2, 4, hex(["#ffb35a", "#c8f0ff", "#ffd23f", "#ff8aa8"][k])).p(x + (k % 2 ? 2 : -2), y - 1, hex("#130b1b"));
    }
    put();
    // the rope goes up to somebody
    c.fillStyle = "#fff2d0";
    for (let y = 0; y < 26; y++) c.fillRect(70 + Math.round(Math.sin(y * 0.2 + i) * 1), y, 1, 1);
    c.save();
    c.translate(84, 38 - hop(0));
    c.rotate(0.95);
    stamp(c, { ...p.look, top: 13, bottom: 1 }, 0, 16, { dir: 2, pose: "idle", step: i % 2 });
    c.restore();
    c.fillStyle = "#e8fbff";
    for (let k = 0; k < 4; k++) c.fillRect(100 + ((k * 5) % 9), 34 - ((i * 5 + k * 9) % 32), 2 + (k % 2), 2 + (k % 2));
  });
}
function yuzuk(w: World, id: string): string {
  const p = w.player;
  return film(`yuzuk|${id}|${sig(p.look)}`, (g, c, i, hop, put) => {
    for (let y = 0; y < 40; y++) g.r(0, y, W, 1, blend(hex("#ff9a7a"), hex("#ffe6b8"), Math.floor(y / 5) / 8));
    g.e(138, 30, 11, 11, hex("#fff6d8")).r(0, 40, W, 12, hex("#2f7ab8"));
    for (let k = 0; k < 16; k++) g.r((k * 29 + i * 3) % W, 41 + (k % 5) * 2, 9, 1, hex(k % 3 ? "#7fd0ff" : "#ffe6b8"));
    g.r(0, 52, W, 18, hex("#a08ab0")).r(0, 52, W, 1, hex("#d8c8e8"));
    // the ring, as large as it is just now
    g.e(88, 25, 16, 16, hex("#130b1b")).e(88, 25, 15, 15, hex("#ffd23f")).e(88, 25, 11, 11, hex("#130b1b")).e(88, 25, 10, 10, blend(hex("#ff9a7a"), hex("#ffe6b8"), 0.5));
    for (let k = 0; k < 7; k++) g.r(78 + k * 3, 35 + (k === 0 || k === 6 ? -1 : 1), 2, 1, hex("#8a5a1a"));
    g.r(80, 15, 4, 2, hex("#fff6d8")).r(102 + (i % 2), 10, 1, 7, hex("#ffffff")).r(99 + (i % 2), 13, 7, 1, hex("#ffffff"));
    put();
    stamp(c, p.look, 40, 67 - hop(0), { dir: 2, pose: "idle", step: 0 });
    stamp(c, lookOf(w, id), 140, 67 - hop(1), { dir: 0, pose: "idle", step: 0 });
  });
}
/** A boat, a sea, a sky; `hava`: 0 the last hour of light, 1 a wind that has turned. */
function teknede(w: World, who: string, hava: 0 | 1, k = 0): string {
  const p = w.player;
  return film(`tekne|${who}|${hava}|${k}|${sig(p.look)}`, (g, c, i, hop, put) => {
    const sky: [string, string] = hava ? ["#2a2a5a", "#6a7a9a"] : k === 2 ? ["#6a3a9a", "#ff8a5a"] : ["#4fa8e8", "#ffe0b0"];
    for (let y = 0; y < 36; y++) g.r(0, y, W, 1, blend(hex(sky[0]), hex(sky[1]), Math.floor(y / 4) / 9));
    if (hava) for (let q = 0; q < 30; q++) g.l((q * 31 + i * 9) % W, (q * 13 + i * 17) % 60, ((q * 31 + i * 9) % W) - 2, ((q * 13 + i * 17) % 60) + 5, hex("#a8c0e0"));
    else g.e(k === 2 ? 132 : 40, k === 2 ? 33 : 10, 9, 9, hex("#fff6d8"));
    // the shore, small, with its lamps
    for (let q = 0, x = 0; x < W; q++) {
      const wide = 8 + Math.floor(hash(q, 3) * 11),
        top = 30 - Math.floor(hash(q, 5) * 9);
      g.r(x, top, wide, 36 - top, hex(hava ? "#3a3a6a" : "#8a6aa8"));
      if (k === 2 || hava) g.r(x + 2, top + 2, 2, 2, hex("#ffd98a"));
      x += wide;
    }
    const deep = hex(hava ? "#2a4a7a" : k === 2 ? "#5a4a9a" : "#2f8ac8");
    for (let y = 36; y < H; y++) g.r(0, y, W, 1, dk(deep, (y - 36) / 60));
    const amp = hava ? 5 : 1.4,
      line = (x: number): number => 47 + Math.sin(x * 0.07 + i * 1.57) * amp;
    if (!hava && k === 2) for (let y = 36; y < H; y += 2) g.r(124 + ((y * 7) % 9), y, 14 - ((y * 3) % 8), 1, hex("#ffb878"));
    for (let q = 0; q < 26; q++) g.r((q * 37 + i * 5) % W, 38 + ((q * 11) % 30), 8 + (q % 5), 1, lt(deep, 0.8));
    put();
    const y = Math.round(line(88)) - hop(0),
      lean = hava ? (i % 2 ? 2 : -2) : 0;
    stamp(c, p.look, 74, y + 9 + lean, { dir: 2, pose: "sit", step: 0 });
    if (who) stamp(c, lookOf(w, who), 106, y + 9 - lean, { dir: 2, pose: "sit", step: 0, flip: true });
    // the boat in front of the two, and the oars
    const t = new Pix(84, 18);
    for (let q = 0; q < 12; q++) t.r(q < 6 ? 6 - q : 0, q, 84 - (q < 6 ? 12 - q * 2 : 0) - (q > 5 ? (q - 5) * 6 : 0) + (q > 5 ? 0 : 0), 1, hex(q < 2 ? "#fff2d0" : q < 7 ? "#c85a4a" : "#7a2a3a"));
    t.line(hex("#130b1b"));
    c.drawImage(t.canvas(), 48, y + 2);
    c.fillStyle = "#130b1b";
    for (const [x0, d] of [[66, -1], [84, 1]] as const) for (let q = 0; q < 26; q++) c.fillRect(Math.round(x0 + d * q * 0.7), Math.round(y - 2 + q * 0.62 + (i % 2) * 2), 2, 2);
    c.fillStyle = "#ffe0a8";
    for (const [x0, d] of [[66, -1], [84, 1]] as const) for (let q = 0; q < 26; q++) c.fillRect(Math.round(x0 + d * q * 0.7), Math.round(y - 2 + q * 0.62 + (i % 2) * 2), 1, 1);
    // the water before it
    for (let x = 0; x < W; x += 4) {
      const h = Math.round(line(x + 40)) + 11;
      c.fillStyle = hava ? "#1f3a66" : k === 2 ? "#4a3a86" : "#1f6aa8";
      c.fillRect(x, h, 4, H - h);
      c.fillStyle = hava ? "#d8e8ff" : "#a8e4ff";
      c.fillRect(x, h, 4, 1);
    }
  });
}
export const sandalda = (w: World, who: string, k: number): string => teknede(w, who, 0, k);
export function cimende(w: World, who: string, k: number): string {
  const p = w.player;
  return film(`cimen|${who}|${k}|${sig(p.look)}`, (g, c, i, hop, put) => {
    for (let y = 0; y < 30; y++) g.r(0, y, W, 1, blend(hex("#5ab8f0"), hex("#e8f4d8"), Math.floor(y / 4) / 7));
    // a cloud that is a rabbit or a teapot
    if (k === 1) g.e(120, 10, 13, 6, hex("#ffffff")).e(110, 6, 4, 5, hex("#ffffff")).e(117, 4, 3, 5, hex("#ffffff")).e(134, 9, 5, 4, hex("#ffffff"));
    else g.e(30 + i, 8, 11, 4, hex("#ffffff")).e(38 + i, 6, 6, 4, hex("#ffffff")).e(140, 13, 12, 4, hex("#f4fbff"));
    for (let q = 0, x = -6; x < W; q++, x += 23) g.e(x + 10, 26, 15, 11 + (q % 3) * 2, hex(q % 2 ? "#3f9a5a" : "#348a50")).e(x + 7, 22, 8, 6, hex(q % 2 ? "#5ab870" : "#4aa862"));
    g.r(0, 32, W, 38, hex("#5ab860")).r(0, 32, W, 1, hex("#8ae088"));
    for (let q = 0; q < 60; q++) g.r(Math.floor(hash(q, 5) * W), 34 + Math.floor(hash(q, 7) * 35), 2, 1, hex(q % 4 ? "#4aa652" : "#a8f0a0"));
    for (let q = 0; q < 9; q++) g.r((q * 41) % W, 38 + ((q * 13) % 28), 2, 2, hex(["#ffffff", "#ffd23f", "#ff8aa8"][q % 3]));
    // the cloth, in squares, seen from where one stands
    for (let y = 0; y < 18; y++) for (let x = 0; x < 96; x++) {
      const q = Math.round(x + 40 + (17 - y) * 0.7 - (x / 96) * (17 - y) * 1.4);
      g.p(q, 48 + y, hex((Math.floor(x / 8) + Math.floor(y / 4)) % 2 ? "#fff2e0" : "#e2506a"));
    }
    // a basket, a samovar, plates
    g.r(82, 48, 17, 10, hex("#130b1b")).r(83, 49, 15, 8, hex("#c98a5a")).r(83, 52, 15, 1, hex("#8a5230")).r(85, 45, 11, 4, hex("#8a5230")).r(87, 46, 7, 3, hex("#c98a5a"));
    g.r(104, 44, 9, 13, hex("#130b1b")).r(105, 45, 7, 11, hex("#ffc93f")).r(106, 42, 5, 3, hex("#c0c8dc")).r(103, 51, 2, 2, hex("#c98a3a")).r(106, 46, 1, 8, hex("#fff6d8"));
    for (let q = 0; q < 3; q++) g.p(108 + ((i + q) % 3), 40 - q * 2 - (i % 2), hex("#ffffff"));
    g.e(73, 57, 5, 2.4, hex("#ffffff")).r(71, 55, 5, 2, hex("#ffd23f")).e(120, 60, 5, 2.4, hex("#ffffff")).r(118, 58, 4, 2, hex("#7dc86a"));
    put();
    stamp(c, p.look, 56, 66 - hop(0), { dir: 2, pose: "sit", step: 0 });
    if (who) stamp(c, lookOf(w, who), 132, 66 - hop(1), { dir: 2, pose: k === 2 ? "talk" : "sit", step: 0, flip: true });
  });
}

// ---- the lamps, the snow ------------------------------------------------------------------------------------------------------------------------------------------------------------
function carpan(w: World, id: string): string {
  const p = w.player;
  return film(`carpan|${id}|${sig(p.look)}`, (g, c, i, hop, put) => {
    for (let y = 0; y < H; y++) g.r(0, y, W, 1, blend(hex("#120a30"), hex("#4a2a7a"), y / H));
    for (let k = 0; k < 24; k++) g.r(k * 8, 4 + Math.round(Math.sin(k * 0.52) * 3) + 3, 3, 3, hex((k + i) % 3 === 0 ? "#ffffff" : ["#ff4fa3", "#4fe3e0", "#ffd23f"][k % 3]));
    for (let x = 0; x < W; x += 9) for (let y = 14; y < 24; y += 5) g.p(x + (y % 2) * 4, y, hex("#8a7ac0"));
    g.r(0, 26, W, 44, hex("#3a3468")).r(0, 26, W, 2, hex("#ff9f43")).r(0, 28, W, 1, hex("#ffd98a"));
    for (let k = 0; k < 20; k++) g.r((k * 37) % W, 32 + ((k * 17) % 36), 12, 1, hex("#4a4480"));
    put();
    const araba = (x: number, y: number, ink: string, l: Look, flip: boolean): void => {
      c.fillStyle = "#130b1b";
      c.fillRect(x + 7, y - 40, 1, 24);
      c.fillStyle = "#ffffff";
      if ((x + i) % 3 === 0) c.fillRect(x + 6, y - 42, 3, 3);
      stamp(c, l, x + 8, y + 4, { dir: 2, pose: "ride", step: 0, flip });
      c.fillStyle = "#130b1b";
      c.fillRect(x - 11, y - 6, 38, 14);
      c.fillStyle = ink;
      c.fillRect(x - 9, y - 5, 34, 9);
      c.fillStyle = "#ffffff";
      c.fillRect(x - 9, y - 5, 34, 2);
      c.fillStyle = "#5a5e80";
      c.fillRect(x - 10, y + 4, 36, 3);
      c.fillStyle = "#ffd23f";
      c.fillRect(flip ? x - 9 : x + 22, y - 1, 3, 3);
    };
    const hit = i % 4 === 2 ? 4 : 0;
    araba(20, 42, "#7dc86a", yabanci(31), false);
    araba(140, 44, "#8d63ea", yabanci(44), true);
    araba(48 + hit, 60 - hop(0), "#4fa8e8", p.look, false);
    araba(108 - hit, 60 - hop(1), "#ff4f5e", lookOf(w, id), true);
    if (hit) {
      c.fillStyle = "#ffffff";
      for (const [dx, dy, a, b] of [[0, 0, 5, 5], [-5, 2, 3, 1], [7, 2, 3, 1], [2, -5, 1, 3], [2, 7, 1, 3]]) c.fillRect(86 + dx, 52 + dy, a, b);
    }
  });
}
function karda(w: World, id: string): string {
  const p = w.player;
  return film(`karda|${id}|${sig(p.look)}`, (g, c, i, hop, put) => {
    for (let y = 0; y < 34; y++) g.r(0, y, W, 1, blend(hex("#7a8ac8"), hex("#e8eefc"), Math.floor(y / 4) / 8));
    for (let k = 0, x = 0; x < W; k++) {
      const wide = 20 + Math.floor(hash(k, 3) * 14),
        top = 6 + Math.floor(hash(k, 5) * 12),
        wall = hex(["#c86a7a", "#8a6ab8", "#d8a05a", "#5a8ab8"][k % 4]);
      g.r(x, top, wide, 32 - top, wall).r(x, top - 2, wide, 4, hex("#ffffff"));
      for (let y = top + 6; y < 30; y += 8) for (let q = 4; q < wide - 4; q += 8) g.r(x + q, y, 4, 4, hex("#ffe0a0")).r(x + q, y + 4, 4, 1, hex("#ffffff"));
      x += wide;
    }
    g.r(0, 32, W, 38, hex("#eef4ff"));
    for (let k = 0; k < 40; k++) g.r(Math.floor(hash(k, 5) * W), 34 + Math.floor(hash(k, 7) * 35), 6, 1, hex("#cfe0f8"));
    // the man who has been standing there since morning
    if (p.dis?.kar) g.e(24, 58, 10, 9, hex("#130b1b")).e(24, 58, 9, 8, hex("#ffffff")).e(24, 45, 7, 7, hex("#130b1b")).e(24, 45, 6, 6, hex("#ffffff")).p(22, 43, hex("#130b1b")).p(26, 43, hex("#130b1b")).r(24, 45, 5, 2, hex("#ff8a3a")).r(18, 37, 13, 3, hex("#3a2a7a")).r(20, 33, 9, 4, hex("#4a3a92"));
    for (let k = 0; k < 22; k++) g.r((k * 53 + i * 4) % W, (k * 29 + i * 12) % H, 2, 2, hex("#ffffff"));
    put();
    stamp(c, p.look, 58, 66 - hop(0), { dir: 2, pose: i % 4 === 1 ? "punch" : "idle", step: 0 });
    stamp(c, lookOf(w, id), 126, 66 - hop(1), { dir: 1, pose: "idle", step: 0 });
    stamp(c, yabanci(23), 158, 58, { dir: 2, pose: "idle", step: 0, flip: true });
    const u = (i % 4) / 3,
      x = 66 + u * 54,
      y = 44 - Math.sin(u * 3.1) * 16;
    c.fillStyle = "#9ab4dc";
    c.fillRect(Math.round(x) - 3, Math.round(y) - 3, 7, 7);
    c.fillStyle = "#ffffff";
    c.fillRect(Math.round(x) - 2, Math.round(y) - 2, 5, 5);
  });
}

// ---- whose turn it is -----------------------------------------------------------------------------------------------------------------------------------------------------------------
export function disPic(w: World): string {
  const at = w.player.career.at;
  if (!at) return "";
  const [k, a = ""] = at.id.split(":");
  if (k === "olay" || k === "dost") return olayPic(w, at);
  if (k === "kapida" || k === "copte") return ufakPic(w, at);
  if (k === "yol") return yolPic(w, at);
  if (k === "donem") return donemPic(w, at);
  if (k === "vefa") return vefaPic(w, at);
  if (k === "zan") return zanPic(w, at);
  if (k === "edeb") return edebPic(w, at);
  if (k === "cakis") return cakisPic(w, at);
  if (k === "kup") return w.player.dis?.tur ? kupa(w) : "";
  if (k === "laf") return at.what === "pota" ? pota(w, a) : jeton(w, a);
  if (k === "dalis") return dipte(w, Number(a));
  if (k === "yuzuk") return yuzuk(w, a);
  if (k === "firtina") return teknede(w, "", 1);
  if (k === "carpan") return carpan(w, a);
  return k === "top" ? karda(w, a) : "";
}
