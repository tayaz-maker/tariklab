// The closed house as it is looked at while something is asked (sim/play/kayip.ts): seven washing machines and a light in the last; a table with two
// microphones on one side of a line and whoever has rung on the other, wherever that is; the third lamp, which is on and says nothing; and a lady in
// a coat, who has come in through a washing machine. It comes after the first screen (core/late.ts).
import type { Career, Look, World } from "../../core/types.ts";
import { hash } from "../../core/rng.ts";
import { faceLook } from "../../render/folk.ts";
import { Pix, hex } from "../../render/pix.ts";
import { momentView } from "../../sim/work/career.ts";
import { film } from "../crime/nizam.ts";
import { PH as H, PW as W, stamp } from "../scene.ts";

const sig = (l: Look): string => Object.values(l).join(),
  OUT = hex("#130b1b");
/** One machine; `on`: there is no washing in it, but a room. */
function makine(g: Pix, x: number, y: number, on: boolean, i: number): void {
  g.r(x - 1, y - 1, 23, 34, OUT).r(x, y, 21, 32, hex("#dfe6f4")).r(x, y, 21, 6, hex("#b4c0d8")).r(x + 2, y + 2, 7, 2, hex("#5a6a8a")).p(x + 16, y + 3, hex(on ? "#ff3b4a" : "#7a86a0")).r(x, y + 30, 21, 2, hex("#98a4bc"));
  g.e(x + 10, y + 18, 8.6, 8.6, OUT).e(x + 10, y + 18, 7.6, 7.6, hex("#8a98b4"));
  if (on) g.e(x + 10, y + 18, 6.4, 6.4, hex("#ffb84a")).e(x + 10, y + 19, 4.6, 4.4, hex(i % 2 ? "#ffe9a8" : "#fff2c8")).r(x + 9, y + 16, 1, 5, hex("#c8622a")).r(x + 8, y + 15, 3, 2, hex("#5a2a3a"));
  else g.e(x + 10, y + 18, 6.4, 6.4, hex("#24325a")).l(x + 6, y + 15, x + 9, y + 13, hex("#8fb8e8"));
}
function camasirhane(g: Pix, i: number, acik: boolean): void {
  g.r(0, 0, W, H, hex("#1c2348")).r(0, 0, W, 9, hex("#141a38"));
  for (let y = 9; y < 48; y += 7) for (let x = (y % 2) * 5; x < W; x += 11) g.r(x, y, 10, 6, hex(hash(x, y, 3) > 0.8 ? "#2c3666" : "#262f5c"));
  for (let y = 48; y < H; y += 5) for (let x = 0; x < W; x += 10) g.r(x, y, 10, 5, hex(((x / 10 + (y - 48) / 5) | 0) % 2 ? "#3a4478" : "#465290"));
  for (let k = 0; k < 7; k++) makine(g, 3 + k * 24.6 | 0, 17, k === 6, i);
  // what comes out of the seventh falls across the tiles
  g.over(116, 50, 58, 18, (c, x, y) => (Math.abs(x - 156 + (y - 50) * 0.9) < 9 + (y - 50) * 0.8 ? hex((x + y) % 2 ? "#8a6a5a" : "#a8805a") : c));
  if (acik) g.e(147, 35, 4, 9, OUT).e(147, 35, 3, 8, hex("#8a98b4"));
  g.r(70, 3, 37, 3, hex("#4a5488"));
}
/** The table on the left: the lamp over it, the two microphones, a lead that runs off to wherever somebody is ringing from. */
function masa(g: Pix, i: number, yanik: number): void {
  g.r(0, 0, 92, H, hex("#3a2350")).r(0, 0, 92, 2, hex("#5a3a78"));
  for (let y = 6; y < 44; y += 8) for (let x = (y % 16 ? 4 : 0); x < 92; x += 8) g.p(x, y, hex("#4c3068"));
  g.r(0, 44, 92, 26, hex("#2a1838")).r(0, 44, 92, 1, hex("#6a4488"));
  g.r(30, 4, 33, 9, OUT).r(31, 5, 31, 7, hex(i % 4 === 3 ? "#d82c3c" : "#ff3b4a")).r(35, 7, 3, 3, hex("#ffe0d8")).r(40, 7, 3, 3, hex("#ffe0d8")).r(45, 7, 3, 3, hex("#ffe0d8")).r(50, 7, 6, 3, hex("#ffe0d8"));
  for (let k = 0; k < 3; k++) g.r(68 + k * 7, 22, 5, 4, OUT).r(69 + k * 7, 23, 3, 2, hex(k === yanik && i % 2 ? "#7dffb0" : k === yanik ? "#3fae7a" : "#4a3a5a"));
}
/** The wheel and what is behind it, over whoever holds it. */
const direksiyon = (g: Pix): void =>
  void g.r(95, 52, 78, 18, hex("#2a2234")).r(95, 52, 78, 1, hex("#5a4a68")).r(148, 55, 20, 6, hex("#0f2a24")).r(150, 57, 4, 2, hex("#7dffb0")).r(156, 57, 3, 2, hex("#7dffb0")).e(128, 55, 13, 6, OUT).e(128, 55, 11, 4.4, hex("#4a3a58")).e(128, 55, 8, 2.6, hex("#2a2234")).r(125, 54, 6, 3, hex("#5a4a68"));
function on(g: Pix): void {
  g.r(8, 50, 78, 3, hex("#b8743e")).r(8, 50, 78, 1, hex("#e0a05a")).r(8, 53, 78, 15, hex("#7a4526")).r(8, 53, 78, 1, hex("#4a2a16"));
  for (const x of [30, 62]) g.r(x, 43, 1, 8, hex("#c8c8e0")).r(x - 1, 38, 3, 6, hex("#2a2a44")).r(x - 1, 40, 3, 1, hex("#c8c8e0")).r(x - 2, 50, 5, 1, hex("#8a8aa8"));
  g.r(44, 46, 6, 4, hex("#d8432a")).r(45, 45, 4, 1, hex("#ffffff")).r(76, 47, 5, 3, hex("#fff6df"));
}
const YER: Record<string, "cam" | "sokak" | "araba" | "koridor" | "iskele"> = {
  garson: "koridor", sofor: "araba", hemsire: "koridor", ogrenci: "cam", bekci: "sokak", ask: "sokak", fal: "cam", tir: "araba", ses: "cam", kapici: "koridor", ikiz: "cam", ruya: "iskele", saatci: "cam", sair: "cam", cocuk: "cam", ses2: "cam",
};
/** Where whoever has rung is standing: drawn to the right of the line. */
function karsi(g: Pix, yer: string, i: number): void {
  const X = 94;
  g.r(X, 0, W - X, H, hex("#141a3c"));
  const yildiz = (c = "#fff2c8"): void => { for (let k = 0; k < 9; k++) g.p(X + 4 + Math.floor(hash(k, 1, 5) * 74), 3 + Math.floor(hash(k, 2, 5) * 22), hex((k + i) % 5 ? c : "#8a92c8")); };
  if (yer === "cam") {
    g.r(X, 0, W - X, H, hex("#4a3a5e")).r(X, 48, W - X, 22, hex("#6a4a3a")).r(X, 48, W - X, 1, hex("#a87a52"));
    g.r(140, 7, 28, 28, OUT).r(142, 9, 24, 24, hex("#1a2452")).e(159, 15, 3.4, 3.4, hex("#fff2c8")).r(142, 25, 7, 8, hex("#2c3670")).r(151, 22, 8, 11, hex("#343e7c")).p(153, 25, hex("#ffd23f")).p(156, 28, hex("#ffd23f")).r(153, 9, 1, 24, hex("#e8dcc8")).r(142, 20, 24, 1, hex("#e8dcc8"));
    g.r(102, 30, 2, 20, hex("#c8a878")).r(97, 22, 12, 9, hex(i % 5 ? "#ffd98a" : "#ffe4a8")).r(98, 49, 10, 2, hex("#8a6a4a"));
  } else if (yer === "sokak") {
    yildiz();
    g.r(X, 26, 22, 26, hex("#2a3068")).r(118, 18, 26, 34, hex("#323a78")).r(146, 24, 30, 28, hex("#2a3068"));
    for (const [x, y] of [[99, 32], [107, 40], [123, 24], [133, 32], [151, 30], [163, 38]]) g.r(x, y, 4, 5, hex((x + i) % 3 ? "#ffd23f" : "#4a5298"));
    g.r(X, 52, W - X, 18, hex("#3c4274")).r(X, 52, W - X, 1, hex("#6a72b0")).r(164, 14, 2, 40, hex("#8a92c0")).r(156, 13, 10, 2, hex("#8a92c0")).r(155, 15, 5, 3, hex("#fff0a0"));
    g.over(142, 18, 32, 36, (c, x, y) => (Math.abs(x - 157) < (y - 14) * 0.36 && (x + y) % 2 ? hex("#8a86a0") : c));
  } else if (yer === "araba") {
    yildiz();
    g.r(X, 30, W - X, 22, hex("#232a58"));
    for (let k = 0; k < 4; k++) g.r(X + ((k * 23 + i * 6) % 82), 38, 9, 1, hex("#ffd23f"));
    g.r(X, 50, W - X, 20, hex("#2a2234")).r(X, 50, W - X, 2, hex("#5a4a68")).r(X, 0, 3, 52, hex("#1a1424")).r(173, 0, 3, 52, hex("#1a1424")).r(132, 4, 13, 5, hex("#3a4478")).r(137, 0, 2, 4, OUT);
  } else if (yer === "koridor") {
    g.r(X, 0, W - X, H, hex("#5a8a8a")).r(X, 28, W - X, 1, hex("#c8e8dc")).r(X, 29, W - X, 21, hex("#4a7478")).r(X, 50, W - X, 20, hex("#8aa8a8")).r(X, 50, W - X, 1, hex("#dcf4e8"));
    for (const x of [98, 144]) g.r(x, 12, 20, 38, OUT).r(x + 1, 13, 18, 37, hex("#c8d8c8")).r(x + 15, 32, 2, 3, hex("#8a7a4a")).r(x + 6, 17, 7, 7, hex("#ffe9a8"));
    g.r(122, 3, 18, 3, hex(i % 7 ? "#f4fff4" : "#a8c8c0"));
    for (let x = X; x < W; x += 14) g.r(x, 60, 7, 1, hex("#a8c4c0"));
  } else {
    // the pier of a dream: chairs, and no sea
    g.r(X, 0, W - X, 38, hex("#6a4a9a")).r(X, 20, W - X, 18, hex("#a86aa8")).r(X, 32, W - X, 6, hex("#f09ab0")).e(158, 14, 5, 5, hex("#fff2d0"));
    g.r(X, 38, W - X, 32, hex("#c89a7a"));
    for (let x = X; x < W; x += 9) g.r(x, 38, 1, 32, hex("#a87a5e"));
    for (const [x, y] of [[100, 40], [112, 43], [146, 41], [160, 45]]) g.r(x, y, 7, 2, hex("#5a3a6a")).r(x, y - 7, 1, 8, hex("#5a3a6a")).r(x, y + 2, 1, 5, hex("#5a3a6a")).r(x + 6, y + 2, 1, 5, hex("#5a3a6a"));
  }
  // the line between the two of them
  for (let y = 0; y < H; y++) g.r(91 + Math.round(Math.sin((y + i * 3) / 3) * 1.4), y, 3, 1, OUT).p(92 + Math.round(Math.sin((y + i * 3) / 3) * 1.4), y, hex("#ff5fc0"));
}
const bank = (): HTMLCanvasElement => new Pix(W, H).r(111, 46, 34, 4, hex("#a8683c")).r(111, 46, 34, 1, hex("#d89a5a")).r(111, 52, 34, 3, hex("#a8683c")).r(111, 57, 34, 4, hex("#8a4f2a")).r(114, 60, 2, 6, OUT).r(140, 60, 2, 6, OUT).canvas();
export function kulupPic(w: World): string {
  const at = w.player.career.at as NonNullable<Career["at"]>,
    v = momentView(w),
    me = w.player.look,
    ev = (id: string): Look => {
      const n = w.npcs.find((q) => q.id === id);
      return n ? faceLook(n.id, n.look) : me;
    },
    nevra = ev("kad.nevra"),
    vecdi = ev("kad.vecdi"),
    o = at.id === "kapi" ? ev("kad.zubeyde") : at.id === "son" ? ev("kad.huriye") : v?.who.look ?? me;
  return film(`kulup|${at.id}|${at.what ?? ""}|${sig(me)}|${sig(o)}`, (g, c, i, hop, put) => {
    if (at.id === "kapi") {
      camasirhane(g, i, true);
      put();
      stamp(c, o, 128, 63 - hop(1), { dir: 0, pose: "carry", step: 0 });
      stamp(c, me, 88, 65 - hop(0), { dir: 2, pose: "idle", step: 0 });
    } else if (at.id === "arayan") {
      masa(g, i, 0);
      karsi(g, YER[at.what ?? ""] ?? "cam", i);
      put();
      stamp(c, nevra, 18, 53, { dir: 0, pose: "sit", step: 0 });
      stamp(c, me, 47, 53 - hop(0), { dir: 0, pose: "talk", step: i % 2 });
      const yer = YER[at.what ?? ""],
        oturan = yer === "iskele" || yer === "araba" || at.what === "ask";
      if (at.what === "ask") c.drawImage(bank(), 0, 0);
      if (at.what === "ikiz") stamp(c, o, 144, 65 - hop(0), { dir: 0, pose: "phone", step: (i + 1) % 2, flip: true });
      stamp(c, o, at.what === "ikiz" ? 116 : at.what === "ask" ? 128 : 126, (yer === "araba" ? 60 : 65) - (oturan ? 0 : hop(1)), { dir: 0, pose: oturan ? "sit" : "phone", step: i % 2 });
      const t = new Pix(W, H);
      if (yer === "araba") direksiyon(t);
      on(t);
      c.drawImage(t.canvas(), 0, 0);
    } else if (at.id === "sessiz") {
      masa(g, i, 2);
      // nobody at the other end: a line that hardly moves, and a pencil
      g.r(92, 0, W - 92, H, hex("#120d24"));
      for (let x = 94; x < W; x++) {
        const ink = 0.6 + (Math.floor(at.what === "2" ? 5 : 2) * (hash(x >> 2, i, 9) > 0.86 ? 1 : 0));
        g.r(x, 34 - Math.round(ink), 1, 1 + Math.round(ink * 2), hex((x + i * 9) % 60 < 8 ? "#c8ffe0" : "#3fae7a"));
      }
      g.r(122, 44, 26, 15, hex("#e8dcc0")).r(122, 44, 26, 1, hex("#ffffff")).r(134, 44, 1, 15, hex("#b8a888"));
      for (let y = 47; y < 58; y += 3) g.r(124, y, 8, 1, hex("#8a6a9a")).r(137, y, 3 + ((y * 7 + i) % 6), 1, hex("#8a6a9a"));
      g.l(144, 52, 152, 40, hex("#ffd23f")).p(144, 52, OUT);
      put();
      stamp(c, nevra, 18, 53, { dir: 0, pose: "sit", step: 0 });
      stamp(c, me, 47, 53, { dir: 0, pose: "idle", step: 0 });
      stamp(c, vecdi, 74, 53, { dir: 0, pose: "sit", step: 0 });
      const t = new Pix(W, H);
      on(t);
      c.drawImage(t.canvas(), 0, 0);
    } else {
      masa(g, i, -1);
      g.r(92, 0, W - 92, H, hex("#3a2350")).r(92, 0, W - 92, 2, hex("#5a3a78")).r(92, 44, W - 92, 26, hex("#2a1838")).r(92, 44, W - 92, 1, hex("#6a4488"));
      // the back of the seventh machine, open
      g.e(142, 34, 25, 25, OUT).e(142, 34, 23, 23, hex("#8a98b4")).e(142, 34, 19, 19, OUT).e(142, 34, 18, 18, hex("#2f5fae"));
      for (let k = 0; k < 6; k++) g.r(131 + k * 4, 22 + ((k * 7 + i) % 9), 1, 5, hex("#8fdcf8"));
      put();
      stamp(c, nevra, 18, 53, { dir: 2, pose: "sit", step: 0 });
      stamp(c, me, 47, 53 - hop(0), { dir: 2, pose: "idle", step: 0 });
      stamp(c, vecdi, 74, 53, { dir: 2, pose: "sit", step: 0 });
      stamp(c, o, 142, 60 - hop(1), { dir: 2, pose: "carry", step: 0, flip: true });
      const t = new Pix(W, H);
      on(t);
      c.drawImage(t.canvas(), 0, 0);
    }
  });
}
