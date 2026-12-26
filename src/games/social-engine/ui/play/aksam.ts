// An evening as it is looked at while something is asked: a cellar full of iron, the corner of a ring, a door with a caterpillar in neon over it and the
// floor behind it, a hall with a screen or a curtain or a brick wall, a square with a band on it, a table for two by the water, the pavement afterwards,
// a room full of books. Drawn by the same hands as the street; nothing is loaded from anywhere. It comes after the first screen (core/late.ts).
import type { Look, World } from "../../core/types.ts";
import { hash, hashStr } from "../../core/rng.ts";
import { faceLook, fallen } from "../../render/folk.ts";
import { Pix, blend, dk, hex } from "../../render/pix.ts";
import { yazlik } from "../../sim/play/gezi.ts";
import { rakip } from "../../sim/play/ring.ts";
import { FILMLER, GRUPLAR, KOMIKLER, OYUNLAR } from "../../world/play/gezi.ts";
import { METIN, RAKIPLER } from "../../world/play/ring.ts";
import { cimende, sandalda } from "./dis.ts";
import { film } from "../crime/nizam.ts";
import { chamber, lampOf } from "../street/quarter.ts";
import { PH as H, PW as W, stamp } from "../scene.ts";

const sig = (l: Look): string => Object.values(l).join();
const lookOf = (w: World, id: string): Look => {
  const n = w.npcs.find((q) => q.id === id);
  return n ? faceLook(n.id, n.look) : w.player.look;
};
/** Somebody nobody knows: another one for every number, and the same one every evening. */
const yabanci = (k: number, top?: number): Look => ({ skin: Math.floor(hash(k, 1) * 4), hair: Math.floor(hash(k, 2) * 6), style: Math.floor(hash(k, 3) * 6), top: top ?? Math.floor(hash(k, 4) * 10), bottom: Math.floor(hash(k, 5) * 4), build: Math.floor(hash(k, 6) * 3), extra: 0 });
/** A head seen from behind, in the light of whatever is in front of it. */
function ense(g: Pix, x: number, y: number, k: number, ink: number): void {
  const sac = hex(["#3a2418", "#120c18", "#5a3a22", "#8a8298", "#2a1a30"][k % 5]);
  g.e(x, y, 5, 5.4, sac).e(x, y - 1.4, 4, 3, blend(sac, ink, 0.35)).r(x - 2, y + 4, 4, 3, dk(hex("#c98a5a"))).e(x, y + 11, 8, 5, dk(hex(["#4a3a92", "#5a2440", "#2a5a5a", "#5a4a2a"][k % 4])));
}
const isik = (g: Pix, x: number, y0: number, y1: number, wide: number, ink: string, k = 0.26): void => {
  for (let y = y0; y < y1; y++) {
    const r = 3 + ((y - y0) / Math.max(1, y1 - y0)) * wide;
    for (let d = -Math.floor(r); d <= r; d++) if (x + d >= 0 && x + d < W && (x + d + y) % 2 === 0) g.p(x + d, y, blend(g.at(x + d, y), hex(ink), k));
  }
};

// ---- a cellar ---------------------------------------------------------------------------------------------------------------------------------------------------
const REMZI = (): Look => RAKIPLER.find((r) => r.id === "remzi")!.look;
function salon(w: World, id: string): string {
  const p = w.player,
    soyunma = id === "kutu1" || id === "ayna",
    o = id === "remzi" || id === "kutu3" || id === "sarki" ? REMZI() : yabanci(hashStr(id) % 97, id === "acemi" ? 4 : undefined);
  return film(`salon|${id}|${sig(p.look)}`, (g, c, i, hop, put) => {
    chamber(g, soyunma ? "#4a5a7a" : "#3d3468", soyunma ? "#8a94a8" : "#2a2350", 46);
    if (soyunma) {
      for (let k = 0; k < 7; k++) {
        const x = 96 + k * 11;
        g.r(x, 8, 10, 36, hex(k % 2 ? "#6a7a9a" : "#5b6b8c")).r(x, 8, 10, 1, hex("#9aa8c8")).r(x + 2, 12, 6, 1, hex("#3a4660")).r(x + 2, 14, 6, 1, hex("#3a4660")).r(x + 7, 26, 1, 3, hex("#ffd98a"));
      }
      g.r(14, 6, 46, 34, hex("#c0c8dc")).r(16, 8, 42, 30, hex("#7fb0d0")).l(20, 34, 40, 10, hex("#c8ecf6")).l(24, 36, 44, 12, hex("#a8d8ec"));
      g.r(70, 52, 90, 4, hex("#c9854f")).r(70, 52, 90, 1, hex("#e8b07a")).r(76, 56, 3, 9, hex("#8a5230")).r(150, 56, 3, 9, hex("#8a5230"));
      if (id === "kutu1") g.r(108, 43, 13, 9, hex("#f4f4f8")).r(108, 43, 13, 1, hex("#ffffff")).r(119, 44, 2, 8, hex("#c0c8dc")).r(111, 47, 5, 1, hex("#c0c8dc"));
    } else {
      for (let y = 4; y < 46; y += 7) for (let x = (y % 2) * 6; x < W; x += 13) g.r(x, y, 12, 1, hex("#33295c"));
      // a rack, a bar on its stand, a poster of oil and leather, a lamp in a cage
      g.r(118, 26, 46, 2, hex("#8a92b0")).r(118, 38, 46, 2, hex("#8a92b0")).r(120, 22, 2, 26, hex("#5a6284")).r(160, 22, 2, 26, hex("#5a6284"));
      for (const [x, y, k] of [[124, 20, "#ff4fa3"], [134, 20, "#4fe3e0"], [144, 20, "#ffd23f"], [126, 32, "#7dffb0"], [138, 32, "#ff9f43"], [149, 32, "#ff4fa3"]] as const) g.r(x, y, 2, 6, hex(k)).r(x + 2, y + 2, 4, 2, hex("#c8c0e0")).r(x + 6, y, 2, 6, hex(k));
      g.r(14, 8, 17, 23, hex("#120a24")).r(15, 9, 15, 21, hex("#d8b88a")).e(22.5, 15, 3, 3, hex("#7a4630")).r(18, 19, 9, 6, hex("#7a4630")).r(15, 27, 15, 3, hex("#c8506a"));
      g.r(70, 0, 1, 5, hex("#120a24")).r(66, 5, 9, 3, hex("#fff2c0"));
      isik(g, 70, 8, 60, 28, "#ffe6a0");
      g.r(46, 46, 3, 18, hex("#6a6490")).r(94, 46, 3, 18, hex("#6a6490"));
    }
    put();
    stamp(c, p.look, soyunma ? 62 : 70, 66 - (soyunma ? 0 : hop(0)), { dir: soyunma ? 2 : 0, pose: "idle", step: 0 });
    if (!soyunma) {
      // the bar, on the two hooks of its stand
      const y = 49;
      c.fillStyle = "#130b1b";
      c.fillRect(34, y - 1, 74, 4);
      c.fillStyle = "#c0c8dc";
      c.fillRect(34, y, 74, 2);
      for (const x of [38, 100]) {
        c.fillStyle = "#130b1b";
        c.fillRect(x - 1, y - 8, 6, 18);
        c.fillStyle = "#ff4fa3";
        c.fillRect(x, y - 7, 4, 16);
      }
    }
    if (id !== "havlu" && id !== "yeni") stamp(c, o, soyunma ? 100 : 128, 66 - hop(1), { dir: 2, pose: id === "ayna" ? "phone" : "talk", step: 0, flip: true });
  });
}

// ---- a corner of a ring ------------------------------------------------------------------------------------------------------------------------------------------
/** `how`: a word before the bell, the bell, a blow that lands, one that comes back, both, and what is left of one of them. */
export function ringPic(w: World, how: "kose" | "gong" | "vurdu" | "yedi" | "ikisi" | "kazandi" | "bitti"): string {
  const p = w.player,
    e = RAKIPLER.find((r) => r.ad === w.fight?.name) ?? rakip(w);
  return film(`ring|${how}|${e.id}|${sig(p.look)}`, (g, c, i, hop, put) => {
    for (let y = 0; y < H; y++) g.r(0, y, W, 1, blend(hex("#120a30"), hex("#2a1a4a"), y / H));
    // forty people, of whom one sees the heads
    const loud = how === "vurdu" || how === "ikisi" || how === "kazandi" ? 2 : 5;
    for (let k = 0; k < 30; k++) ense(g, 3 + k * 6, 24 + ((k * 7) % 9) - ((k + i) % loud === 0 ? 2 : 0), k, hex("#ffe6a0"));
    g.r(0, 40, W, 30, hex("#c8b8d8")).r(0, 40, W, 1, hex("#f4ecff")).r(0, 62, W, 8, hex("#4a2a6a")).r(0, 62, W, 1, hex("#7a4a9a"));
    isik(g, 88, 0, 62, 60, "#fff2c0", 0.3);
    put();
    const near = how !== "kose",
      mine = near && (how === "vurdu" || how === "ikisi") && i % 4 === 1,
      theirs = near && (how === "yedi" || how === "ikisi") && i % 4 === (how === "ikisi" ? 3 : 1),
      end = how === "kazandi" || how === "bitti",
      lies = (l: Look, x: number): void => void c.drawImage(fallen(l), x, 46);
    if (how === "kazandi") lies(e.look, 96);
    else stamp(c, e.look, (near ? 104 : 134) - (theirs ? 4 : 0) + (mine ? 3 : 0), 62 - (theirs || mine ? 0 : hop(1)), { dir: 2, pose: end ? "idle" : theirs ? "punch" : mine ? "hurt" : "guard", step: 0, flip: true });
    if (how === "bitti") stamp(c, p.look, 52, 62, { dir: 2, pose: "hurt", step: 0, flip: true });
    else stamp(c, p.look, (near ? 74 : 40) + (mine ? 4 : 0) - (theirs ? 3 : 0), 62 - (theirs || mine ? 0 : hop(0)), { dir: how === "kazandi" ? 0 : 2, pose: how === "kazandi" ? "talk" : mine ? "punch" : theirs ? "hurt" : "guard", step: 0 });
    if (mine || theirs) {
      // where it lands
      c.fillStyle = "#ffffff";
      const x = mine ? 97 : 80;
      for (const [dx, dy, a, b] of [[0, 0, 5, 5], [-4, 2, 3, 1], [6, 2, 3, 1], [2, -4, 1, 3], [2, 6, 1, 3]]) c.fillRect(x + dx, 36 + dy, a, b);
    }
    stamp(c, REMZI(), 18, 62, { dir: 2, pose: near ? "idle" : "talk", step: 0 });
    // four ropes and two posts, before everybody
    for (const [y, k] of [[44, "#ff4fa3"], [50, "#f4ecff"], [56, "#4fe3e0"]] as const) {
      c.fillStyle = "#130b1b";
      c.fillRect(0, y, W, 3);
      c.fillStyle = k;
      c.fillRect(0, y, W, 2);
    }
    for (const x of [2, W - 8]) {
      c.fillStyle = "#130b1b";
      c.fillRect(x - 1, 37, 8, 27);
      c.fillStyle = x < 9 ? "#ff4fa3" : "#4a8dff";
      c.fillRect(x, 38, 6, 24);
    }
  });
}

// ---- a door, and what is behind it -------------------------------------------------------------------------------------------------------------------------------
/** The caterpillar over the door: eight rings of it, and one that is lit. */
function tirtil(g: Pix, x: number, y: number, i: number): void {
  for (let k = 0; k < 7; k++) {
    const dy = Math.round(Math.sin((k + i) * 1.3) * 1.6),
      ink = hex(k % 2 ? "#ff4fa3" : "#7dffb0");
    g.e(x + k * 6, y + dy, 4, 4, dk(ink, 1.4)).e(x + k * 6, y + dy, 2.8, 2.8, ink).p(x + k * 6 - 1, y + dy - 1, hex("#ffffff"));
  }
  g.p(x + 37, y - 1, hex("#120a30")).l(x + 37, y - 5, x + 40, y - 8, hex("#7dffb0")).l(x + 35, y - 5, x + 36, y - 9, hex("#7dffb0"));
}
function kapida(w: World): string {
  const p = w.player;
  return film(`sokkapi|${sig(p.look)}`, (g, c, i, hop, put) => {
    for (let y = 0; y < 50; y += 5) for (let x = -((y / 5) % 2) * 6; x < W; x += 12) g.r(x, y, 11, 4, hex((x + y) % 3 ? "#3a2458" : "#442a64")).r(x, y + 4, 12, 1, hex("#241640"));
    g.r(0, 50, W, 20, hex("#2a2048")).r(0, 50, W, 1, hex("#5a4a8a"));
    for (let k = 0; k < 18; k++) g.r((k * 37) % W, 54 + ((k * 5) % 14), 9, 1, hex(k % 3 ? "#352a5c" : "#6a2f78"));
    g.r(74, 17, 32, 34, hex("#120a24")).r(77, 20, 26, 31, hex("#2a1244"));
    for (let k = 0; k < 9; k++) g.r(78 + ((k * 7 + i * 5) % 24), 22 + k * 3, 3, 2, hex(["#ff4fa3", "#4fe3e0", "#ffd23f"][(k + i) % 3]));
    tirtil(g, 70, 10, i);
    isik(g, 90, 12, 68, 46, "#ff4fa3", 0.2);
    // a rope between two brass posts, for a queue that is not there
    g.r(120, 40, 2, 16, hex("#ffc93f")).r(150, 40, 2, 16, hex("#ffc93f")).e(121, 39, 2, 2, hex("#fff2a0")).e(151, 39, 2, 2, hex("#fff2a0")).l(122, 42, 136, 48, hex("#c0344a")).l(136, 48, 150, 42, hex("#c0344a"));
    put();
    stamp(c, METIN, 112, 66, { dir: 0, pose: "idle", step: 0 });
    stamp(c, p.look, 58, 66 - hop(0), { dir: 2, pose: "idle", step: 0 });
    const n = w.player.gezi?.plan;
    if (n?.k === "dans" && n.who) stamp(c, lookOf(w, n.who), 36, 66 - hop(1), { dir: 2, pose: "idle", step: 0 });
  });
}
function pist(w: World, who: string): string {
  const p = w.player;
  return film(`pist|${who}|${sig(p.look)}`, (g, c, i, hop, put) => {
    g.r(0, 0, W, H, hex("#140c34"));
    for (let y = 30; y < H; y += 10) for (let x = 0; x < W; x += 14) g.r(x, y, 13, 9, blend(hex("#1c1446"), hex(["#ff2e88", "#2fd6e6", "#ffd23f", "#7a5cff"][(x / 14 + y / 10 + i) % 4 | 0]), ((x * 3 + y + i * 5) % 7) / 16));
    for (const [x, k] of [[20, "#ff2e88"], [70, "#2fd6e6"], [120, "#ffd23f"], [160, "#7a5cff"]] as const) isik(g, x + (i % 2 ? 5 : 0), 0, 60, 16, k, 0.3);
    g.r(66, 4, 44, 14, hex("#120a24")).r(67, 5, 42, 6, hex("#3a2a6a")).e(78, 8, 3, 3, hex("#4fe3e0")).e(98, 8, 3, 3, hex("#ff4fa3")).r(86, 7, 4, 2, hex("#ffd23f"));
    put();
    for (let k = 0; k < 6; k++) stamp(c, yabanci(k + 31), [14, 36, 62, 116, 140, 164][k], 50 + ((k * 5) % 7) - hop(k), { dir: k % 2 ? 0 : 1, pose: "talk", step: 0, flip: k % 3 === 0 });
    stamp(c, p.look, who ? 78 : 88, 67 - hop(0), { dir: 0, pose: "talk", step: 0 });
    if (who) stamp(c, lookOf(w, who), 102, 67 - hop(1), { dir: 0, pose: "talk", step: 0, flip: true });
  });
}

// ---- a hall ------------------------------------------------------------------------------------------------------------------------------------------------------
/** What runs on the screen while one looks at something else: a few squares of each kind. */
function perde(g: Pix, x: number, y: number, en: number, boy: number, tur: string, i: number): void {
  const at = (dx: number, dy: number, a: number, b: number, k: string): void => void g.r(x + dx, y + dy, Math.min(a, en - dx), Math.min(b, boy - dy), hex(k));
  g.r(x, y, en, boy, hex(tur === "korku" || tur === "gerilim" ? "#1a2438" : tur === "uzay" ? "#0e0a2a" : tur === "ask" ? "#f0a0b0" : tur === "tarih" ? "#c8a060" : tur === "sanat" ? "#b8b0a8" : "#7cc8f2"));
  if (tur === "uzay") {
    for (let k = 0; k < 16; k++) g.p(x + Math.floor(hash(k, 3) * en), y + Math.floor(hash(k, 5) * boy), hex("#fff2d0"));
    g.e(x + 20, y + 12, 8, 8, hex("#d0603a")).e(x + 18, y + 10, 4, 3, hex("#f0905a"));
    at(38 + i * 3, 9, 14, 6, "#e8ecf8");
    at(52 + i * 3, 11, 3, 2, "#4fe3e0");
  } else if (tur === "korku" || tur === "gerilim") {
    at(26, 5, 20, boy - 5, "#0a1020");
    at(28, 7, 16, boy - 7, i % 2 ? "#ffd98a" : "#c8a060");
    at(34, 10, 5, boy - 10, "#120a24");
  } else if (tur === "ask") {
    g.e(x + 26 + i, y + 14, 6, 7, hex("#8a4a3a")).e(x + 42 - i, y + 14, 6, 7, hex("#5a3044"));
    at(32, 5, 2, 2, "#ff2e88");
    at(36, 5, 2, 2, "#ff2e88");
    at(32, 7, 6, 2, "#ff2e88");
    at(34, 9, 2, 1, "#ff2e88");
  } else if (tur === "aksiyon") {
    at(0, boy - 6, en, 6, "#5a5278");
    at(14 + i * 6, boy - 12, 22, 7, "#ffd23f");
    at(17 + i * 6, boy - 10, 4, 3, "#2a1f63");
    at(24 + i * 6, boy - 10, 4, 3, "#2a1f63");
    if (i % 2) g.e(x + 9, y + boy - 9, 5, 5, hex("#ff8a3a")).e(x + 9, y + boy - 9, 3, 3, hex("#ffe08a"));
  } else if (tur === "tarih") {
    at(0, boy - 7, en, 7, "#8a6a3a");
    for (let k = 0; k < 4; k++) at(8 + k * 15, boy - 17 - (k % 2) * 2, 10, 12, "#e8d8b0");
    at(30, boy - 9, 7, 3, "#c0344a");
  } else if (tur === "sanat") {
    g.e(x + 34, y + 12, 7, 7, hex("#d8a86a")).e(x + 33, y + 11, 5, 5, hex("#e8c890")).l(x + 34, y + 4, x + 36, y + 1, hex("#8aa85a"));
  } else {
    // a family, a comedy, a gull that looks into the lens
    at(0, boy - 7, en, 7, tur === "belgesel" ? "#3f7fd0" : "#8fd07a");
    if (tur === "belgesel") g.e(x + 32, y + 13, 7, 5, hex("#ffffff")).e(x + 38, y + 8, 3.4, 3.4, hex("#ffffff")).r(x + 41, y + 8, 4, 2, hex("#ffb03a")).p(x + 39, y + 7, hex("#120a24"));
    else for (let k = 0; k < 3; k++) at(14 + k * 16, boy - 17 + ((k + i) % 2), 8, 12, ["#ff5c7a", "#ffd23f", "#4a8dff"][k]);
  }
}
function sinema(w: World, once: boolean, yaz: boolean, tur: string, who: string): string {
  const p = w.player;
  return film(`sinema|${once}|${yaz}|${tur}|${who}|${sig(p.look)}`, (g, c, i, hop, put) => {
    if (once && !yaz) {
      // the foyer: a carpet that was red once, a glass box that pops
      chamber(g, "#6a2a4a", "#8a2a3a", 46);
      for (let x = 0; x < W; x += 16) g.r(x, 0, 8, 44, hex("#74304f"));
      g.r(110, 14, 32, 34, hex("#c0344a")).r(110, 14, 32, 2, hex("#ff8a9a")).r(113, 18, 26, 18, hex("#fff2d0")).r(114, 19, 24, 16, hex("#4a2a3a"));
      for (let k = 0; k < 34; k++) g.r(115 + Math.floor(hash(k, 3) * 21), 27 + Math.floor(hash(k, 5) * 7), 2, 2, hex(k % 3 ? "#fff6d8" : "#ffe08a"));
      for (let k = 0; k < 6; k++) g.r(116 + ((k * 9 + i * 4) % 20), 20 + ((k * 5 + i * 3) % 7), 2, 2, hex("#fff6d8"));
      g.r(14, 8, 24, 30, hex("#ffd98a")).r(16, 10, 20, 26, hex("#2a1f63"));
      g.r(17, 24, 18, 4, hex("#3f7fd0")).r(21, 20, 10, 4, hex("#f4ead0")).r(24, 16, 4, 4, hex("#c0344a")).e(30, 14, 2, 2, hex("#fff2d0")).r(19, 31, 14, 2, hex("#ffd23f"));
      g.r(52, 8, 24, 30, hex("#ffd98a")).r(54, 10, 20, 26, hex("#5a2440")).e(64, 20, 6, 6, hex("#ffd23f")).r(58, 30, 12, 2, hex("#fff2d0"));
      for (let k = 0; k < 11; k++) g.r(8 + k * 16, 2, 3, 3, hex((k + i) % 2 ? "#fff2a0" : "#a87a3a"));
      put();
      stamp(c, yabanci(12), 126, 62, { dir: 0, pose: "work", step: 0 });
      stamp(c, p.look, 92, 66 - hop(0), { dir: 2, pose: "idle", step: 0 });
      if (who) stamp(c, lookOf(w, who), 70, 66 - hop(1), { dir: 2, pose: "talk", step: 0 });
      return;
    }
    if (yaz) {
      for (let y = 0; y < 40; y++) g.r(0, y, W, 1, blend(hex("#1c1452"), hex("#4a2a78"), y / 40));
      for (let k = 0; k < 24; k++) g.p((k * 47) % W, (k * 11) % 26, hex("#cfc4ff"));
      g.r(0, 38, W, 32, hex("#2a2350"));
      for (let k = 0; k < 14; k++) g.e(k * 13, 36, 7, 5, hex(k % 2 ? "#1e4a4a" : "#245a52"));
      for (let x = 6; x < W; x += 14) g.p(x, 6 + (x % 5), hex("#ffe08a")).p(x + 1, 7 + (x % 5), hex("#fff6c8"));
    } else {
      g.r(0, 0, W, H, hex("#140c2c")).r(0, 0, 26, H, hex("#3a1430")).r(W - 26, 0, 26, H, hex("#3a1430"));
      for (let x = 2; x < 26; x += 6) g.r(x, 0, 2, 56, hex("#5a1f44")).r(W - x - 2, 0, 2, 56, hex("#5a1f44"));
    }
    g.r(52, 5, 72, 32, hex("#0a0620")).r(54, 7, 68, 28, hex("#f4ead0"));
    perde(g, 54, 7, 68, 28, tur, i);
    for (let y = 36; y < H; y++) for (let x = 30; x < W - 30; x++) if ((x + y) % 2 === 0) g.p(x, y, blend(g.at(x, y), hex("#cfe0ff"), 0.14));
    for (let k = 0; k < 9; k++) ense(g, 14 + k * 19, 46, k + 2, hex("#cfe0ff"));
    put();
    // the two of them, in the row before one's nose
    const row = document.createElement("canvas");
    row.width = 60;
    row.height = 44;
    const q = row.getContext("2d")!;
    stamp(q, p.look, 16, 42, { dir: 1, pose: "idle", step: 0 });
    if (who) stamp(q, lookOf(w, who), 38, 42 + hop(1), { dir: 1, pose: "idle", step: 0 });
    c.drawImage(row, 0, 0, 60, 44, 62, 41, 60, 44);
    c.fillStyle = "#120a24";
    c.fillRect(0, 66, W, 4);
    c.fillStyle = "#7a2440";
    for (let x = 4; x < W; x += 21) c.fillRect(x, 65, 18, 5);
  });
}
function sahne(w: World, once: boolean, tur: string, who: string): string {
  const p = w.player;
  return film(`tiyatro|${once}|${tur}|${who}|${sig(p.look)}`, (g, c, i, hop, put) => {
    if (once) {
      // the cloakroom: thirteen hooks, and one that is always the last
      chamber(g, "#4a2a5a", "#7a3a3a", 46);
      g.r(20, 12, 92, 2, hex("#c9854f"));
      for (let k = 0; k < 11; k++) g.r(24 + k * 8, 14, 1, 3, hex("#ffd98a")).r(21 + k * 8, 17, 7, 15 + ((k * 5) % 7), hex(["#5a3044", "#2a4a6a", "#6a6a5a", "#7a4a2a"][k % 4])).r(21 + k * 8, 17, 7, 1, hex("#a890c0"));
      g.r(14, 42, 104, 5, hex("#c9854f")).r(14, 42, 104, 1, hex("#ffc890")).r(16, 47, 100, 14, hex("#8a4a34"));
      g.r(140, 6, 24, 32, hex("#ffd98a")).r(142, 8, 20, 28, hex("#2a1f63")).e(152, 18, 5, 5, hex("#ffd23f")).r(148, 16, 2, 2, hex("#2a1f63")).r(154, 16, 2, 2, hex("#2a1f63")).r(149, 20, 6, 1, hex("#2a1f63")).r(146, 28, 12, 1, hex("#fff2d0")).r(146, 31, 9, 1, hex("#fff2d0"));
      put();
      stamp(c, yabanci(21), 66, 48, { dir: 0, pose: "work", step: 0 });
      c.drawImage(g.canvas(), 14, 42, 104, 20, 14, 42, 104, 20);
      stamp(c, p.look, 128, 66 - hop(0), { dir: 2, pose: "idle", step: 0, flip: true });
      if (who) stamp(c, lookOf(w, who), 150, 66 - hop(1), { dir: 2, pose: "talk", step: 0, flip: true });
      return;
    }
    g.r(0, 0, W, H, hex("#1a0e2a")).r(22, 8, 132, 34, hex(tur === "tarih" ? "#6a5a4a" : tur === "gerilim" ? "#2a2440" : "#5a4a86"));
    // a set of a door and a window that is painted on, boards, footlights
    g.r(40, 14, 14, 28, hex("#8a5230")).r(42, 16, 10, 26, hex("#a86a3e")).p(50, 30, hex("#ffd98a")).r(118, 13, 20, 15, hex("#fff2d0")).r(120, 15, 16, 11, hex("#9adcff")).r(127, 15, 1, 11, hex("#fff2d0"));
    g.r(22, 40, 132, 8, hex("#b87a4a")).r(22, 40, 132, 1, hex("#e8b07a")).r(16, 48, 144, 4, hex("#5a3020"));
    for (let k = 0; k < 9; k++) g.r(24 + k * 15, 47, 5, 2, hex((k + i) % 4 ? "#ffe6a0" : "#fff6d8"));
    isik(g, 88, 4, 46, 26, "#fff2c0", 0.34);
    for (const s of [0, 1]) for (let k = 0; k < 6; k++) g.r(s ? W - 26 + k * 4 : 2 + k * 4, 0, 3, 50 - ((k * 3) % 5), hex(k % 2 ? "#a82440" : "#c8344f"));
    for (let x = 0; x < W; x += 9) g.e(x + 4, 4, 5, 5, hex("#c8344f")).e(x + 4, 2, 4, 3, hex("#e0506a"));
    put();
    stamp(c, yabanci(41, 3), 78, 43 - hop(0), { dir: 2, pose: "talk", step: 0 });
    stamp(c, yabanci(47, 6), 104, 43 - hop(1), { dir: 2, pose: "talk", step: 0, flip: true });
    const seats = new Pix(W, 24);
    for (let k = 0; k < 9; k++) ense(seats, 10 + k * 20, 8, k + 1, hex("#ffe6a0"));
    c.drawImage(seats.canvas(), 0, 50);
    stamp(c, p.look, 82, 88, { dir: 1, pose: "idle", step: 0 });
    if (who) stamp(c, lookOf(w, who), 104, 88, { dir: 1, pose: "idle", step: 0 });
  });
}
function mikrofon(w: World, id: string, once: boolean, who: string): string {
  const p = w.player,
    k0 = Math.max(0, KOMIKLER.findIndex((q) => q[0] === id));
  return film(`gulme|${id}|${once}|${who}|${sig(p.look)}`, (g, c, i, hop, put) => {
    for (let y = 0; y < 46; y += 5) for (let x = -((y / 5) % 2) * 6; x < W; x += 12) g.r(x, y, 11, 4, hex(["#8a4438", "#9a5040", "#7a3a34"][Math.floor(hash(x + 20, y) * 3)])).r(x, y + 4, 12, 1, hex("#4a2230"));
    g.r(0, 44, W, 26, hex("#3a2440")).r(48, 42, 80, 8, hex("#6a4a3a")).r(48, 42, 80, 1, hex("#c9854f"));
    for (let y = 0; y < 46; y++) for (let x = 0; x < W; x++) if (Math.hypot(x - 88, (y - 22) * 1.1) > 30 && (x + y) % 2 === 0) g.p(x, y, dk(g.at(x, y), 1.6));
    isik(g, 88, 0, 44, 22, "#fff2c0", 0.4);
    g.r(96, 20, 1, 23, hex("#c0c8dc")).r(93, 42, 7, 1, hex("#c0c8dc")).r(94, 17, 4, 4, hex("#2a2440")).r(94, 17, 4, 1, hex("#8a92b0"));
    put();
    if (!once) stamp(c, yabanci(60 + k0), 84, 44 - hop(0), { dir: 0, pose: "talk", step: 0 });
    // three tables, each with its candle
    for (const x of [22, 88, 154]) {
      c.fillStyle = "#130b1b";
      c.fillRect(x - 15, 57, 30, 6);
      c.fillStyle = "#c9854f";
      c.fillRect(x - 14, 58, 28, 3);
      c.fillStyle = i % 2 ? "#ffe08a" : "#ffb03a";
      c.fillRect(x - 1, 53, 2, 4);
    }
    stamp(c, yabanci(71), 10, 74, { dir: 1, pose: "idle", step: 0 });
    stamp(c, yabanci(73), 34, 74, { dir: 1, pose: "idle", step: 0 });
    stamp(c, p.look, who ? 78 : 88, 76 - hop(1), { dir: 1, pose: "idle", step: 0 });
    if (who) stamp(c, lookOf(w, who), 100, 76 - hop(2), { dir: 1, pose: "idle", step: 0 });
    stamp(c, yabanci(77), 144, 74, { dir: 1, pose: "idle", step: 0 });
    stamp(c, yabanci(79), 166, 74, { dir: 1, pose: "idle", step: 0 });
  });
}
function konser(w: World, id: string, who: string): string {
  const p = w.player,
    b = Math.max(0, GRUPLAR.findIndex((q) => q[0] === id));
  return film(`konser|${id}|${who}|${sig(p.look)}`, (g, c, i, hop, put) => {
    for (let y = 0; y < H; y++) g.r(0, y, W, 1, blend(hex("#2a1a6a"), hex("#c8507a"), Math.min(1, y / 44)));
    for (let k = 0; k < 6; k++) g.r(k * 32 - 6, 18 - ((k * 7) % 9), 26, 40, hex(k % 2 ? "#3a2468" : "#442a72"));
    // a stage of pipes: two towers of loudspeakers, a bar of lamps
    g.r(36, 8, 104, 3, hex("#c0c8dc")).r(36, 8, 3, 36, hex("#8a92b0")).r(137, 8, 3, 36, hex("#8a92b0")).r(39, 11, 98, 28, hex("#1a1040")).r(32, 38, 112, 6, hex("#3a2a5a")).r(32, 38, 112, 1, hex("#ff4fa3"));
    for (const x of [24, 142]) for (let k = 0; k < 3; k++) g.r(x, 12 + k * 10, 11, 9, hex("#120a24")).e(x + 5.5, 16.5 + k * 10, 3.4, 3.4, hex(i % 2 ? "#5a4a8a" : "#4a3a7a")).e(x + 5.5, 16.5 + k * 10, 1.2, 1.2, hex("#c0c8dc"));
    for (let k = 0; k < 6; k++) {
      const ink = ["#ff2e88", "#ffd23f", "#2fd6e6"][(k + i) % 3];
      g.r(46 + k * 16, 11, 5, 3, hex(ink));
      isik(g, 48 + k * 16, 14, 40, 9, ink, 0.32);
    }
    put();
    for (const [k, x] of [62, 88, 114].entries()) stamp(c, yabanci(90 + b * 3 + k), x, 40 - hop(k), { dir: 0, pose: k === 1 ? "talk" : "busk", step: 0, flip: k === 2 });
    for (let k = 0; k < 9; k++) stamp(c, yabanci(120 + k), 8 + k * 20, 64 - hop(k) + (k % 2) * 2, { dir: 1, pose: k % 3 === 1 ? "phone" : "idle", step: 0 });
    stamp(c, p.look, who ? 78 : 88, 76 - hop(1), { dir: 1, pose: "idle", step: 0 });
    if (who) stamp(c, lookOf(w, who), 100, 76 - hop(0), { dir: 1, pose: "idle", step: 0 });
  });
}

// ---- a table for two, the pavement, a room full of books --------------------------------------------------------------------------------------------------------------
function sofra(w: World, who: string): string {
  const p = w.player;
  return film(`sofra|${who}|${sig(p.look)}`, (g, c, i, _hop, put) => {
    for (let y = 0; y < 34; y++) g.r(0, y, W, 1, blend(hex("#1a1244"), hex("#3a2a78"), y / 34));
    for (let k = 0; k < 20; k++) g.p((k * 53) % W, (k * 13) % 18, hex("#cfc4ff"));
    g.e(140, 10, 6, 6, hex("#fff2d0")).e(143, 9, 5, 5, hex("#1f1650"));
    // the other shore, and what it leaves on the water
    for (let k = 0; k < 24; k++) g.r(k * 8, 22 + ((k * 5) % 4), 8, 6, hex("#120c36"));
    for (let k = 0; k < 16; k++) g.p(6 + k * 11, 25, hex(k % 3 ? "#ffd98a" : "#ff8fc0"));
    g.r(0, 28, W, 16, hex("#16245a"));
    for (let k = 0; k < 26; k++) g.r(Math.floor(hash(k, i, 3) * W), 29 + Math.floor(hash(k, 7) * 14), 4 + (k % 4), 1, hex(k % 4 ? "#2a4a8a" : "#ffd98a"));
    g.r(0, 44, W, 26, hex("#7a4a34")).r(0, 44, W, 1, hex("#c98a5a"));
    for (let x = 0; x < W; x += 18) g.r(x, 45, 1, 25, hex("#5a3424"));
    g.r(0, 38, W, 2, hex("#c0c8dc"));
    for (let x = 6; x < W; x += 22) g.r(x, 38, 2, 8, hex("#c0c8dc"));
    for (let x = 0; x < W; x += 16) g.l(x, 2, x + 8, 5, hex("#4a3a6a")).l(x + 8, 5, x + 16, 2, hex("#4a3a6a")).e(x + 8, 7, 2, 2, hex((x / 16 + i) % 3 ? "#ffd23f" : "#fff2a0"));
    put();
    stamp(c, p.look, 62, 66, { dir: 2, pose: "idle", step: 0 });
    stamp(c, lookOf(w, who), 114, 66, { dir: 2, pose: "talk", step: 0, flip: true });
    // a white cloth, two plates, a flame between two people
    const t = new Pix(44, 26);
    t.r(2, 6, 40, 3, hex("#ffffff")).r(2, 9, 40, 9, hex("#e8ddf4")).r(2, 9, 40, 1, hex("#c8bce0")).r(6, 18, 3, 8, hex("#5a3424")).r(35, 18, 3, 8, hex("#5a3424"));
    for (let x = 5; x < 42; x += 7) t.r(x, 10, 1, 8, hex("#cfc2e4"));
    t.e(11, 6, 5, 1.6, hex("#c0c8dc")).e(33, 6, 5, 1.6, hex("#c0c8dc")).r(9, 4, 5, 1, hex("#ff9f43")).r(31, 4, 5, 1, hex("#7dbb5a")).r(21, 2, 2, 5, hex("#fff2d0")).r(21, 0 + (i % 2), 2, 2, hex("#ffb03a"));
    c.drawImage(t.canvas(), 66, 43);
  });
}
function cikista(w: World, who: string, yaz: boolean): string {
  const p = w.player;
  return film(`cikis|${who}|${yaz}|${sig(p.look)}`, (g, c, i, hop, put) => {
    for (let y = 0; y < 50; y++) g.r(0, y, W, 1, blend(hex("#120c36"), hex("#3a2a78"), y / 50));
    // the houses over the way, asleep but for two windows
    for (const [x, high] of [[118, 26], [140, 18], [160, 30]] as const) g.r(x, 50 - high, 22, high, hex("#1e154c")).r(x, 50 - high, 22, 1, hex("#33277a"));
    g.r(124, 32, 3, 4, hex("#ffd98a")).r(166, 28, 3, 4, hex("#ffd98a"));
    g.r(0, 6, 120, 44, hex("#5a3472")).r(0, 6, 120, 1, hex("#8a5aa0")).r(8, 12, 96, 9, hex("#120a24")).r(9, 13, 94, 7, hex("#ffe6a0"));
    for (let k = 0; k < 15; k++) g.r(12 + k * 6, 15, 4, 3, hex(k % 4 === 3 ? "#ffe6a0" : "#5a2440"));
    for (let k = 0; k < 17; k++) g.r(7 + k * 6, 10, 2, 2, hex((k + i) % 3 ? "#ffd23f" : "#fff6d8")).r(7 + k * 6, 22, 2, 2, hex((k + i + 1) % 3 ? "#ffd23f" : "#fff6d8"));
    g.r(38, 27, 32, 23, hex("#120a24")).r(40, 29, 13, 21, hex("#ffd98a")).r(55, 29, 13, 21, hex("#e8b860")).r(12, 27, 16, 21, hex("#ffd98a")).r(13, 28, 14, 19, hex("#2a1f63")).r(80, 27, 16, 21, hex("#ffd98a")).r(81, 28, 14, 19, hex("#5a2440"));
    g.r(0, 50, W, 20, hex("#3a3068")).r(0, 50, W, 1, hex("#6a5a9a"));
    isik(g, 54, 26, 70, 40, "#ffe6a0", 0.24);
    lampOf(g, 150, 18);
    g.r(149, 32, 3, 20, hex("#120a24"));
    if (!yaz) for (let k = 0; k < 20; k++) g.l((k * 31 + i * 7) % W, (k * 17 + i * 9) % 60, ((k * 31 + i * 7) % W) - 1, ((k * 17 + i * 9) % 60) + 3, hex("#6a7ac0"));
    put();
    for (const [k, x] of [22, 34].entries()) stamp(c, yabanci(140 + k), x, 60, { dir: 2, pose: k ? "talk" : "idle", step: 0, flip: !!k });
    stamp(c, p.look, who ? 96 : 104, 66 - hop(0), { dir: 2, pose: "idle", step: 0 });
    if (who) stamp(c, lookOf(w, who), 124, 66 - hop(1), { dir: 2, pose: "talk", step: 0, flip: true });
  });
}
function kitaplik(w: World, who: string): string {
  const p = w.player;
  return film(`kutup|${who}|${sig(p.look)}`, (g, c, i, _hop, put) => {
    chamber(g, "#6a4a3a", "#8a5a3a", 48);
    for (let s = 0; s < 3; s++) {
      g.r(4, 4 + s * 14, 104, 13, hex("#4a2c22")).r(4, 16 + s * 14, 104, 2, hex("#c9854f"));
      for (let x = 6, k = 0; x < 104; k++) {
        const wide = 2 + Math.floor(hash(k, s, 3) * 3),
          high = 8 + Math.floor(hash(k, s, 5) * 4);
        if (hash(k, s, 7) < 0.92) g.r(x, 16 + s * 14 - high, wide, high, hex(["#c0344a", "#4a8dff", "#ffd23f", "#4fae8a", "#a86ad0", "#f4ead0", "#ff9f43"][Math.floor(hash(k, s, 9) * 7)])).r(x, 18 + s * 14 - high, wide, 1, hex("#fff2d0"));
        x += wide + (hash(k, s, 11) < 0.1 ? 3 : 0);
      }
    }
    g.r(120, 6, 46, 30, hex("#fff2d0")).r(122, 8, 20, 26, hex("#ffc890")).r(144, 8, 20, 26, hex("#ffb878")).e(140, 24, 6, 6, hex("#ffe6a0"));
    // the light comes in low, and there is something in it
    for (let y = 30; y < H; y++) for (let x = 60; x < 150; x++) if (Math.abs(x - (150 - (y - 30) * 1.4)) < 20 && (x + y) % 2 === 0) g.p(x, y, blend(g.at(x, y), hex("#ffe08a"), 0.3));
    for (let k = 0; k < 12; k++) g.p(70 + ((k * 17 + i * 3) % 70), 34 + ((k * 11 + i * 2) % 30), hex("#fff6d8"));
    put();
    stamp(c, p.look, 78, 66, { dir: 2, pose: "talk", step: 0 });
    if (who) stamp(c, lookOf(w, who), 134, 66, { dir: 2, pose: "idle", step: 0, flip: true });
    const t = new Pix(48, 16);
    t.r(0, 4, 48, 3, hex("#c9854f")).r(0, 4, 48, 1, hex("#ffc890")).r(4, 7, 3, 9, hex("#8a5230")).r(41, 7, 3, 9, hex("#8a5230")).r(14, 2, 9, 2, hex("#fff6dc")).r(23, 2, 9, 2, hex("#f4ead0")).r(22, 1, 1, 3, hex("#c8b48a")).r(35, 1, 6, 3, hex("#c0344a"));
    c.drawImage(t.canvas(), 84, 50);
  });
}

// ---- whose turn it is -----------------------------------------------------------------------------------------------------------------------------------------------
export function aksPic(w: World): string {
  const p = w.player,
    at = p.career.at;
  if (!at) return "";
  const [k, a = "", b = ""] = at.id.split(":"),
    q = p.gezi?.plan,
    who = q?.who ?? "";
  if (k === "salon") return salon(w, a);
  if (k === "ring") return ringPic(w, "kose");
  if (k === "sok") return a === "kapi" ? kapida(w) : pist(w, who);
  if (k === "kenar") return kitaplik(w, "");
  if (k !== "gez" || !q) return "";
  if (a === "cikis") return cikista(w, who, yazlik(q.m));
  if (a === "sofra") return sofra(w, who);
  if (a === "piknik") return cimende(w, who, Number(b));
  if (a === "sandal") return sandalda(w, who, Number(b));
  const once = b === "0";
  if (a === "sinema") return sinema(w, once, yazlik(q.m), FILMLER.find((f) => f[0] === q.id)?.[2] ?? "komedi", who);
  if (a === "tiyatro") return sahne(w, once, OYUNLAR.find((f) => f[0] === q.id)?.[2] ?? "komedi", who);
  if (a === "gulme") return mikrofon(w, q.id, once, who);
  return konser(w, q.id, who);
}
