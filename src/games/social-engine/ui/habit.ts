// The rooms where a habit is talked to. A kitchen after everybody has gone to bed, and across the table somebody with one's own outline and nobody's
// face; the same kitchen in the morning; a corridor where six people look at the floor; a room with two beds and a car park; a lamp in the back street
// with two men under it. What lies on the table is never more than a glass, a packet, a box or a lit telephone. Four frames of each, by the hands that
// draw the weddings (ui/scene.ts). It comes after the first screen (core/late.ts).
import type { Look, World } from "../core/types.ts";
import { hash } from "../core/rng.ts";
import { minuteOf, todOf } from "../core/time.ts";
import { faceLook } from "../render/folk.ts";
import { Pix, blend, hex } from "../render/pix.ts";
import { momentView } from "../sim/career.ts";
import { PH as H, PW as W, stamp } from "./scene.ts";
import { film, landing, ring } from "./nizam.ts";

/** Everything under a colour, as much as asked: how a room is put out. */
const dim = (g: Pix, to: string, by: number, keepIt?: (x: number, y: number) => boolean): void => {
  const ink = hex(to);
  for (let k = 0; k < g.d.length; k++) if (!keepIt?.(k % W, Math.floor(k / W))) g.d[k] = blend(g.d[k], ink, by);
};
/** Somebody made of one's own shadow: the outline is there, and two small lights where they look out of it. */
function shade(c: CanvasRenderingContext2D, look: Look, x: number, feet: number, pose: "sit" | "talk" | "idle" | "tea", i: number, flip: boolean, near = 0): void {
  const t = document.createElement("canvas");
  t.width = W;
  t.height = H;
  const q = t.getContext("2d")!;
  stamp(q, look, x, feet, { dir: 2, pose, step: i % 2, flip });
  q.globalCompositeOperation = "source-atop";
  q.fillStyle = i % 2 ? "#1a1040" : "#1e1348";
  q.fillRect(0, 0, W, H);
  // the edge of it moves a little, as smoke would
  c.globalAlpha = 0.35;
  c.drawImage(t, i % 2 ? 1 : -1, -1);
  c.globalAlpha = 0.94;
  c.drawImage(t, 0, 0);
  c.globalAlpha = 1;
  if (i !== 3) {
    c.fillStyle = near ? "#ffd23f" : "#ff8fc0";
    c.fillRect(x + (flip ? -3 : 1), feet - 24 + (pose === "sit" ? 5 : 0), 1, 1);
    c.fillRect(x + (flip ? -1 : 3), feet - 24 + (pose === "sit" ? 5 : 0), 1, 1);
  }
}
/** What is on the table: never more than what it is called in the street. */
function thing(g: Pix, key: string, x: number, y: number, i: number): void {
  if (key === "alkol") g.r(x - 6, y - 12, 4, 12, hex("#2f6f44")).r(x - 5, y - 15, 2, 3, hex("#2f6f44")).r(x - 6, y - 8, 4, 4, hex("#fff2d0")).r(x + 2, y - 5, 4, 5, hex("#bcd8ea")).r(x + 2, y - 3, 4, 3, hex("#e8a040"));
  else if (key === "sigara") {
    g.r(x - 6, y - 5, 6, 5, hex("#ffffff")).r(x - 6, y - 5, 6, 2, hex("#c0344a")).e(x + 5, y - 1, 4, 1.6, hex("#8a92a8")).r(x + 5, y - 3, 3, 1, hex("#fff6ea"));
    for (let k = 0; k < 5; k++) g.p(x + 8 + ((k + i) % 2), y - 5 - k * 2, hex("#c8c0d8"));
  } else if (key === "kumar") {
    g.r(x - 3, y - 2, 9, 2, hex("#1c1430")).r(x - 2, y - 3, 7, 1, hex(i % 2 ? "#7cf0c8" : "#9affdc"));
    for (let k = 0; k < 6; k++) g.p(x - 4 + k * 2, y - 5 - (k % 2) - (i % 2), blend(hex("#7cf0c8"), hex("#2a1a5e"), 0.45));
  } else if (key === "sakin" || key === "kapsul") g.r(x - 4, y - 5, 10, 5, hex("#ffffff")).r(x - 4, y - 5, 10, 1, hex("#d8e0ea")).r(x - 4, y - 3, 10, 1, hex(key === "sakin" ? "#3f9a58" : "#8a5ac0")).r(x + 6, y - 4, 2, 3, hex("#e8dcc0"));
  // for all the rest: a drawer that has been left open a hand's width
  else g.r(x - 9, y + 5, 18, 5, hex("#6a3c22")).r(x - 9, y + 4, 18, 2, hex("#1c1024")).r(x - 1, y + 7, 3, 1, hex("#ffd23f"));
}
/** A kitchen: tiles, a window over the sink, a clock that is too loud, a table and two chairs. */
function kitchen(g: Pix, i: number, hour: "gece" | "sabah" | "aksam", tod: number): void {
  const sky = hour === "gece" ? "#141036" : hour === "sabah" ? "#ffc78a" : "#5a3a8a";
  g.r(0, 0, W, H, hex("#c8d8d0")).r(0, 46, W, H - 46, hex("#b08a62"));
  for (let y = 26; y < 46; y += 5) for (let x = (y % 2) * 3; x < W; x += 9) g.r(x, y, 8, 4, hex("#e8f0ea")).r(x, y + 3, 8, 1, hex("#b8c8c0"));
  for (let x = 0; x < W; x += 13) g.r(x, 46, 1, H - 46, hex("#94704c"));
  // the window and what hangs in it
  g.r(66, 6, 44, 22, hex("#8a5a3a")).r(68, 8, 40, 18, hex(sky)).r(87, 8, 2, 18, hex("#8a5a3a")).r(68, 16, 40, 1, hex("#8a5a3a"));
  if (hour === "gece") {
    for (let k = 0; k < 9; k++) g.p(70 + ((k * 17) % 37), 9 + ((k * 7) % 14), hex("#cfc4ff"));
    g.e(99, 12, 3, 3, hex("#fff2d0")).r(70, 20, 10, 6, hex("#241a4a")).p(73, 22, hex("#ffd98a")).r(94, 19, 12, 7, hex("#241a4a")).p(98, 22, hex(i % 2 ? "#ffd98a" : "#5a4a7a"));
  } else g.e(78, 24, 6, 5, hex("#fff2a0"));
  g.r(64, 5, 6, 24, hex("#e07a6a")).r(106, 5, 6, 24, hex("#e07a6a")).r(64, 5, 48, 3, hex("#f09a8a"));
  // the sink, the tap that drips, the stove
  g.r(60, 38, 56, 9, hex("#8a92a8")).r(60, 37, 56, 2, hex("#c8d0e4")).r(82, 32, 2, 6, hex("#c8d0e4")).r(82, 31, 6, 2, hex("#c8d0e4"));
  if (i < 3) g.p(87, 34 + i * 2, hex("#9adcff"));
  g.r(122, 32, 22, 15, hex("#fff6ea")).r(122, 32, 22, 2, hex("#5a5470")).r(125, 37, 16, 8, hex("#3a3450")).r(126, 28, 9, 4, hex("#c04a20")).r(135, 29, 2, 1, hex("#c04a20"));
  // the clock on the wall says what time it is
  g.e(30, 17, 7, 7, hex("#5a3422")).e(30, 17, 6, 6, hex("#fff6ea"));
  const a = ((tod % 720) / 720) * Math.PI * 2,
    b = ((tod % 60) / 60) * Math.PI * 2;
  g.l(30, 17, Math.round(30 + Math.sin(a) * 3), Math.round(17 - Math.cos(a) * 3), hex("#2a1838")).l(30, 17, Math.round(30 + Math.sin(b) * 5), Math.round(17 - Math.cos(b) * 5), hex("#c0344a"));
  // the calendar beside the door
  g.r(150, 10, 16, 20, hex("#fff6ea")).r(150, 10, 16, 5, hex("#c0344a"));
}
function table(c: CanvasRenderingContext2D, key: string, i: number, calm = false): void {
  const t = new Pix(W, H);
  t.e(88, 62, 28, 5, hex("#6a4a34")).r(60, 50, 56, 5, hex("#c07a44")).r(60, 50, 56, 1, hex("#e0a064")).r(60, 54, 56, 1, hex("#8a5230")).r(64, 55, 3, 13, hex("#8a5230")).r(109, 55, 3, 13, hex("#8a5230"));
  if (calm) t.r(78, 45, 5, 5, hex("#c04a20")).r(77, 49, 7, 1, hex("#ffffff")).p(80 + (i % 2), 42 - (i % 2), hex("#ffffff")).e(96, 49, 5, 1.6, hex("#ffffff")).e(96, 48, 3, 1.4, hex("#e8a040"));
  else thing(t, key, 88, 50, i);
  c.drawImage(t.canvas(), 0, 0);
}
/** The two of them, at the table: one of them is oneself. */
function across(w: World, key: string, still: boolean): string {
  const p = w.player,
    tod = Math.floor(todOf(minuteOf(w)) / 10) * 10;
  return film(`ses|${key}|${still}|${tod}|${p.name}|${Object.values(p.look).join()}`, (g, c, i, _hop, put) => {
    kitchen(g, i, "gece", tod);
    // one lamp over the table, or none any more
    if (!still) g.r(87, 0, 2, 9, hex("#2a1838")).r(80, 9, 16, 4, hex("#d86a3a")).r(82, 13, 12, 1, hex("#fff2c0"));
    dim(g, "#170d3e", still ? 0.66 : 0.55, (x, y) => (still ? x > 70 && x < 108 && y > 8 && y < 26 : y > 13 && Math.abs(x - 88) < 10 + (y - 13) * 1.15 - ((x + y + i) % 2)));
    put();
    stamp(c, p.look, still ? 48 : 46, 67, { dir: 2, pose: "sit", step: 0 });
    shade(c, p.look, still ? 124 : 130, 67, i === 2 && !still ? "talk" : "sit", i, true, still ? 1 : 0);
    if (still) shadeOver(c);
    table(c, key, i);
  });
}
/** What the moon leaves of a kitchen. */
function shadeOver(c: CanvasRenderingContext2D): void {
  c.fillStyle = "rgba(23,13,62,.28)";
  c.fillRect(0, 0, W, H);
}
/** The same kitchen, with nobody in the other chair. */
function morning(w: World): string {
  const p = w.player;
  return film(`sabah|${p.name}|${Object.values(p.look).join()}`, (g, c, i, _hop, put) => {
    kitchen(g, i, "sabah", 500);
    for (let y = 28; y < H; y++) for (let x = 60 + (y - 28); x < 104 + (y - 28) * 1.5; x++) if (x < W && (x + y) % 2) g.p(x, y, blend(g.at(x, y), hex("#ffe6a0"), 0.35));
    for (let k = 0; k < 12; k++) g.r(152 + (k % 4) * 3, 17 + Math.floor(k / 4) * 4, 2, 2, hex(k < 7 ? "#3f9a58" : k === 7 ? "#c0344a" : "#d8ccb8"));
    g.r(124, 40, 12, 2, hex("#8a5230")).r(134, 26, 2, 16, hex("#8a5230")).r(124, 42, 2, 22, hex("#8a5230")).r(134, 42, 2, 22, hex("#8a5230"));
    put();
    stamp(c, p.look, 46, 67, { dir: 2, pose: i === 1 ? "tea" : "sit", step: 0 });
    table(c, "", i, true);
  });
}
/** Somebody who has come to ask: the lamp is on, and it is a real face across the table. */
function asked(w: World, look: Look, name: string): string {
  const p = w.player;
  return film(`soran|${name}|${p.name}|${Object.values(p.look).join()}`, (g, c, i, hop, put) => {
    kitchen(g, i, "gece", 1190);
    g.r(87, 0, 2, 9, hex("#2a1838")).r(80, 9, 16, 4, hex("#3f8f5a")).r(82, 13, 12, 1, hex("#fff2c0"));
    dim(g, "#2a1a5e", 0.22, (x, y) => y > 13 && Math.abs(x - 88) < 14 + (y - 13) * 1.5);
    put();
    stamp(c, p.look, 46, 67, { dir: 2, pose: "sit", step: 0 });
    stamp(c, look, 130, 67, { dir: 2, pose: i === 2 ? "talk" : "sit", step: hop(1), flip: true });
    table(c, "", i, true);
  });
}
const passer = (w: World, k: number): Look => {
  const h = (j: number, n: number): number => Math.floor(hash(w.seed, k, j) * n);
  // nobody's twin
  const mine = w.player.look,
    hair = h(2, 7);
  return { skin: h(1, 4), hair: hair === mine.hair ? (hair + 3) % 7 : hair, style: h(3, 6), top: h(4, 12), bottom: h(5, 4), build: h(6, 3), extra: 0 };
};
/** The third floor on the other shore: seven chairs along a wall, a number on a screen, a door that says less than it could. */
function corridor(w: World, open: boolean, look: Look): string {
  const p = w.player;
  return film(`koridor|${open}|${p.name}|${Object.values(p.look).join()}`, (g, c, i, hop, put) => {
    g.r(0, 0, W, H, hex("#e0e8ec")).r(0, 30, W, 18, hex("#a8c4cc")).r(0, 30, W, 1, hex("#88a4b0")).r(0, 48, W, H - 48, hex("#c8ccd4"));
    for (let x = 0; x < W; x += 16) for (let y = 48; y < H; y += 8) if ((x / 16 + y / 8) % 2) g.r(x, y, 16, 8, hex("#b8bec8"));
    for (const x of [30, 90]) g.r(x, 2, 26, 3, hex("#ffffff")).r(x, 5, 26, 1, hex("#c8d4dc"));
    g.r(60, 12, 16, 9, hex("#1c1430")).r(61, 13, 14, 7, hex("#3a1a2a"));
    // a number that has not changed for a while
    for (const [x, y] of [[64, 14], [64, 15], [64, 16], [64, 17], [64, 18], [68, 14], [69, 14], [70, 15], [69, 16], [68, 17], [68, 18], [69, 18], [70, 18]] as const) g.p(x, y, hex(i === 3 ? "#7a2a3a" : "#ff5a6a"));
    g.r(134, 8, 26, 41, hex("#8a9aa8")).r(136, 10, 22, 39, hex(open ? "#fff2c8" : "#6a8a9a")).r(139, 14, 16, 5, hex("#ffffff")).r(141, 16, 12, 1, hex("#5a6a7a"));
    if (!open) g.r(154, 30, 2, 3, hex("#ffd23f"));
    for (let k = 0; k < 7; k++) g.r(10 + k * 16, 52, 12, 3, hex("#3a7a9a")).r(10 + k * 16, 42, 12, 8, hex("#4a94b4")).r(11 + k * 16, 55, 2, 8, hex("#7a8290")).r(19 + k * 16, 55, 2, 8, hex("#7a8290"));
    put();
    for (let k = 0; k < 6; k++) stamp(c, passer(w, k + 70), 16 + k * 16, 62, { dir: 0, pose: "sit", step: 0 });
    stamp(c, p.look, 116, open ? 66 : 62, { dir: open ? 2 : 0, pose: open ? "idle" : "sit", step: hop(0) });
    if (open) stamp(c, look, 144, 60, { dir: 0, pose: i === 2 ? "talk" : "idle", step: 0 });
  });
}
/** Three weeks: a room with two beds and a view, a corridor at night, a garden with a spade in it. */
function ward(w: World, where: "oda" | "gece" | "bahce", look: Look, name: string): string {
  const p = w.player;
  return film(`yatis|${where}|${name}|${p.name}|${Object.values(p.look).join()}`, (g, c, i, hop, put) => {
    if (where === "bahce") {
      g.r(0, 0, W, 34, hex("#9adcf0")).r(0, 26, W, 12, hex("#c8b49a")).r(0, 34, W, H - 34, hex("#6aa84a"));
      for (let k = 0; k < 90; k++) g.p((k * 37) % W, 38 + ((k * 13) % 30), hex(k % 2 ? "#5a9440" : "#84c05c"));
      const tree = (x: number, r: number): void => void g.r(x - 1, 46 - r, 3, 12 + r, hex("#7a5230")).e(x, 40 - r, r, r * 0.9, hex("#3f8a44")).e(x - 1, 38 - r, r * 0.6, r * 0.5, hex("#6ab85a"));
      tree(18, 12);
      tree(40, 8);
      g.r(150, 40, 22, 3, hex("#a0683c")).r(152, 43, 2, 8, hex("#7a4a2c")).r(168, 43, 2, 8, hex("#7a4a2c")).r(150, 32, 22, 3, hex("#a0683c"));
      g.e(92, 60, 9, 3, hex("#4a3020")).e(92, 59, 7, 2, hex("#2c1a10")).e(108, 58, 8, 4, hex("#7a5230")).r(91, 40, 1, 18, hex("#7a5230")).e(91, 40, 3, 3, hex("#6ab85a"));
      put();
      stamp(c, look, 118, 66, { dir: 2, pose: i % 2 ? "sweep" : "work", step: i % 2, flip: true });
      stamp(c, p.look, 70, 66, { dir: 2, pose: "idle", step: hop(0) });
      return;
    }
    if (where === "gece") {
      g.r(0, 0, W, H, hex("#5a6a88")).r(0, 26, W, 20, hex("#4a5a78")).r(0, 46, W, H - 46, hex("#6a7490"));
      for (const x of [12, 58, 104, 150]) g.r(x, 10, 18, 36, hex("#3a4660")).r(x + 2, 12, 14, 34, hex("#46546e")).r(x + 13, 29, 2, 2, hex("#ffd23f"));
      g.r(76, 2, 24, 3, hex("#dce8ff"));
      dim(g, "#120a34", 0.42, (x, y) => Math.abs(x - 88) < 14 + y * 0.9);
      put();
      for (let k = 0; k < 4; k++) stamp(c, passer(w, k + 80), ((26 + k * 34 + i * 7) % (W - 16)) + 8, 62 + (k % 2) * 4, { dir: 2, pose: "walk", step: (i + k) % 2 });
      stamp(c, p.look, 14 + i * 7, 68, { dir: 2, pose: "walk", step: i % 2 });
      return;
    }
    g.r(0, 0, W, H, hex("#e8ece4")).r(0, 46, W, H - 46, hex("#a8b4bc")).r(0, 45, W, 1, hex("#8894a0"));
    // the window, and what there is to be seen from it
    g.r(68, 6, 44, 26, hex("#ffffff")).r(70, 8, 40, 22, hex("#9adcf0")).r(70, 21, 40, 9, hex("#8a8f9e"));
    for (const [x, col] of [[73, "#c0344a"], [85, "#3a7fb8"], [97, "#ffd23f"]] as const) g.r(x, 23, 9, 3, hex(col)).r(x + 2, 21, 5, 2, hex(col)).p(x + 1, 26, hex("#1c1430")).p(x + 7, 26, hex("#1c1430"));
    g.r(89, 8, 2, 22, hex("#ffffff"));
    for (const x of [8, 118]) {
      g.r(x, 46, 50, 8, hex("#ffffff")).r(x, 52, 50, 4, hex("#9ab4c4")).r(x, 40, 3, 24, hex("#8a92a8")).r(x + 47, 44, 3, 20, hex("#8a92a8")).r(x + 4, 42, 12, 5, hex("#dce8ff"));
      for (let k = 0; k < 6; k++) g.r(x + 18 + k * 5, 46, 2, 8, hex("#7ab0c8"));
    }
    // twenty-one small marks on the plaster
    for (let k = 0; k < 21; k++) g.r(150 + (k % 7) * 3, 14 + Math.floor(k / 7) * 6, 1, 4, hex("#a89c90"));
    g.r(64, 54, 12, 9, hex("#7a4a2c")).r(64, 54, 12, 1, hex("#a0683c")).r(68, 52, 4, 2, hex("#5a3422"));
    put();
    stamp(c, p.look, 44, 60, { dir: 2, pose: "sit", step: 0 });
    stamp(c, look, 130, 60, { dir: 2, pose: i === 1 ? "talk" : "sit", step: hop(1), flip: true });
  });
}
/** Two men under the only lamp of the back street. */
function lamp(w: World, look: Look): string {
  const p = w.player;
  return film(`hesap|${p.name}|${Object.values(p.look).join()}`, (g, c, i, hop, put) => {
    g.r(0, 0, W, H, hex("#5a4a6a")).r(0, 0, W, 46, hex("#6a4a5a")).r(0, 46, W, H - 46, hex("#5a5468"));
    for (let y = 2; y < 46; y += 6) for (let x = ((y / 6) % 2) * 6; x < W; x += 12) g.r(x, y, 11, 5, hex((x + y) % 5 ? "#7a5464" : "#70495a"));
    for (let x = 0; x < W; x += 22) for (let y = 46; y < H; y += 6) g.r(x + ((y / 6) % 2) * 11, y, 21, 5, hex("#665f76"));
    g.r(20, 16, 22, 30, hex("#3a2a3a")).r(22, 18, 18, 28, hex("#4a3444")).r(140, 10, 16, 14, hex("#2a1c3c"));
    g.r(100, 4, 2, 52, hex("#2a1c3c")).r(94, 4, 14, 3, hex("#2a1c3c")).e(96, 9, 4, 3, hex(i === 3 ? "#b89a5a" : "#fff2c0"));
    dim(g, "#120a34", 0.6, (x, y) => i !== 3 && y > 9 && Math.abs(x - 96) < 8 + (y - 9) * 0.95 - ((x + y + i) % 2));
    put();
    stamp(c, p.look, 62, 66, { dir: 2, pose: "idle", step: 0 });
    stamp(c, look, 108, 66, { dir: 2, pose: "talk", step: hop(1), flip: true });
    stamp(c, { ...look, build: 2, top: 1, hair: 3, extra: 1 }, 132, 64, { dir: 2, pose: "guard", step: hop(0), flip: true });
  });
}
/** The picture that goes with what has come up, if there is one. */
export function habitPic(w: World): string {
  const at = w.player.career.at,
    v = momentView(w);
  if (!at || !v) return "";
  const i = at.id.indexOf(":"),
    k = at.id.slice(0, i),
    a = at.id.slice(i + 1),
    n = w.npcs.find((q) => q.title === v.who.name),
    look = n ? faceLook(n.id, n.look) : v.who.look;
  if (k === "ses") return across(w, a, at.step === 1);
  if (k === "aksam") return across(w, a, false);
  if (k === "karar") return across(w, a, true);
  if (k === "sabah") return morning(w);
  if (k === "suphe" || k === "soran") return a === "anne" || a === "patron" ? "" : asked(w, look, v.who.name);
  if (k === "halka" || k === "yil") return ring(w, Math.min(8, w.player.story.hasan?.f.meets ?? 1));
  if (k === "poli") return at.what === "sabah" ? morning(w) : corridor(w, at.what === "oda", look);
  if (k === "yatis") return ward(w, at.what === "uc" ? "gece" : at.what === "bahce" || at.what === "ziyaret" ? "bahce" : "oda", look, v.who.name);
  if (k === "borc") return lamp(w, look);
  if (k === "komsu" && ["kravat", "korner", "kat", "ocak", "iyi", "kotu"].includes(at.what ?? "") && a !== "arif") return landing(w, look, v.who.name, [], todOf(minuteOf(w)) >= 1140);
  return "";
}
