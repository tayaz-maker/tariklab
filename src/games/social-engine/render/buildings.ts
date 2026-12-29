// The houses and shops of Daramcık. Seen from straight above and a little in front: a roof, and under it the front with
// its windows, one big sign and one plain door. Every house has a colour of its own, so a street is known at a glance.
import { hash, hashStr } from "../core/rng.ts";
import { FLOOR_INK, WALL_INK } from "../world/money/lease.ts";
import { HERE, BUILDINGS, REAR, SERVICES, isHome, isShopRoom, type Building } from "../world/district.ts";
import { kayitOf } from "../world/areas/index.ts";
import { ilceOf } from "../world/turkiye.ts";
import { SHOPS } from "../world/work/shops.ts";
import { dokuOf } from "./doku.ts";
import { LINE, wordWidth, write } from "./font.ts";
import { CLEAR, OUT, Pix, blend, css, dk, hex, lt, rgb, type Ink } from "./pix.ts";
import type { Resim } from "../world/plan.ts";
import { type Kutu, camlar, doluya, isiklar, snowed, strokes, tabelasiz, yanan } from "./resim.ts";

/** A cell of the map in picture pixels. */
export const CW = 20,
  CH = 15;

export type Style = {
  wall: string;
  trim: string;
  roof: "tile" | "flat";
  /** The roof's own colour. */
  top: string;
  sign?: [text: string, ground: string, ink: string];
  /** Stripes of the awning. */
  awning?: [string, string];
  /** What stands in the shop window. */
  goods?: "food" | "books" | "tea" | "bread" | "cloth" | "tools" | "drug" | "hair" | "stars" | "paper" | "home" | "makine" | "plain";
  shutter?: string;
  balcony?: boolean;
  chimney?: boolean;
  arch?: boolean;
  /** The front faces the street to the east: the sign stands on the roof and the awning leans over the pavement. */
  side?: boolean;
  /** What hangs before the window: newspaper while the room is empty or being fitted, a steel shutter after hours. */
  shut?: "gazete" | "demir";
  /** A landmark: the whole house is the picture of this name in the quarter's look (world/plan.ts: Resim), roof, front and all. */
  anit?: string;
};

export const STYLES: Record<string, Style> = {
  marti: { wall: "#f2a63a", trim: "#fff2d0", roof: "flat", top: "#a8688e", shutter: "#1f8f86", balcony: true, sign: ["MARTI APT", "#7a3b1f", "#ffe9a8"] },
  sahaf: { wall: "#3fae9f", trim: "#fff2d0", roof: "tile", top: "#3f6fc4", sign: ["SAHAF", "#15524c", "#ffe08a"], awning: ["#ffc93f", "#fff6df"], goods: "books" },
  bakkal: { wall: "#f4d98c", trim: "#ffffff", roof: "flat", top: "#4f9a6a", shutter: "#2f8f55", sign: ["BAKKAL", "#1f7a45", "#ffffff"], awning: ["#2f9f5a", "#fff6df"], goods: "food" },
  balik: { wall: "#7fc4ec", trim: "#ffffff", roof: "tile", top: "#2f6fd0", sign: ["BALIKÇI", "#174a9c", "#ffffff"], awning: ["#2f6fe0", "#ffffff"], goods: "plain" },
  lokanta: { wall: "#e8663f", trim: "#fff2d0", roof: "tile", top: "#b83a52", chimney: true, sign: ["LOKANTA", "#fff0c8", "#c22a2a"], awning: ["#d8322f", "#fff6df"], goods: "food" },
  fener: { wall: "#f29bb0", trim: "#fff2d0", roof: "tile", top: "#8a5ad0", shutter: "#6a3fb0", balcony: true, sign: ["TERZİ", "#43308a", "#ffe9a8"], awning: ["#8d63ea", "#fff6df"], goods: "cloth" },
  kose: { wall: "#8fa8e0", trim: "#f0f4ff", roof: "flat", top: "#6a6fae" },
  eczane: { wall: "#9fdc9a", trim: "#ffffff", roof: "flat", top: "#e4605e", sign: ["ECZANE", "#ffffff", "#e0202c"], awning: ["#e0303a", "#ffffff"], goods: "drug", side: true },
  cay: { wall: "#c9553a", trim: "#fff2d0", roof: "tile", top: "#d2492f", chimney: true, sign: ["ÇAY OCAĞI", "#4a1f16", "#ffd98a"], awning: ["#c62f24", "#fff6df"], goods: "tea", side: true },
  poyraz: { wall: "#f0dc6a", trim: "#ffffff", roof: "tile", top: "#5a9a3a", shutter: "#4a8a2a", sign: ["TURŞUCU", "#3f7a22", "#fff6c0"], awning: ["#5fae34", "#fff6df"], goods: "food", side: true },
  // Değirmenaltı, across the canal
  pavyon: { wall: "#7a2f7e", trim: "#ffcf5a", roof: "flat", top: "#4f2470", sign: ["PAVYON", "#2a0f3a", "#ff5fc0"], awning: ["#b8237a", "#3a1450"], goods: "stars" },
  kahve: { wall: "#e0b478", trim: "#fff2d0", roof: "tile", top: "#a85a34", chimney: true, sign: ["KIRAATHANE", "#5a3018", "#ffe0a0"], awning: ["#8a4a24", "#fff2d0"], goods: "tea" },
  berber: { wall: "#7fd0e4", trim: "#ffffff", roof: "flat", top: "#4a7fc0", shutter: "#2a5fa8", sign: ["BERBER", "#ffffff", "#d0202c"], awning: ["#e0303a", "#ffffff"], goods: "hair" },
  nalbur: { wall: "#f0c05a", trim: "#fff2d0", roof: "tile", top: "#c46a2a", sign: ["NALBUR", "#a8431a", "#fff0c8"], awning: ["#e07a2a", "#fff6df"], goods: "tools" },
  ruzgar: { wall: "#9ad8b0", trim: "#ffffff", roof: "flat", top: "#4f9a9a", shutter: "#2f7f6a", balcony: true, sign: ["GİYİM", "#d8246a", "#fff2d0"], awning: ["#ff5f9f", "#fff6df"], goods: "cloth" },
  tepe: { wall: "#f7b48a", trim: "#fff2d0", roof: "tile", top: "#d0506a", shutter: "#a83a5a", balcony: true, sign: ["MOBİLYA", "#1f6f8a", "#fff2d0"], awning: ["#2fa8b8", "#fff6df"], goods: "home" },
  karakol: { wall: "#dfe6f7", trim: "#ffffff", roof: "flat", top: "#3a5fb8", sign: ["POLİS", "#1f4fc0", "#ffffff"], goods: "plain" },
  cami: { wall: "#f4e6c0", trim: "#ffffff", roof: "flat", top: "#c9b98e", arch: true, sign: ["CAMİ", "#1f7a62", "#fff2d0"] },
  // Selvili, along Pazar Caddesi
  firin: { wall: "#f4c06a", trim: "#fff2d0", roof: "tile", top: "#b0522a", chimney: true, sign: ["HAS FIRIN", "#8a3a14", "#ffe9a8"], awning: ["#e0862a", "#fff6df"], goods: "bread" },
  hamam: { wall: "#e4cfa0", trim: "#fff6df", roof: "flat", top: "#b8a27a", arch: true, sign: ["HAMAM", "#7a4a24", "#ffe9b8"] },
  muhtar: { wall: "#f0eada", trim: "#ffffff", roof: "tile", top: "#3f7fb8", sign: ["MUHTAR", "#1f5a9c", "#ffffff"], goods: "paper" },
  lale: { wall: "#f58fa0", trim: "#fff2d0", roof: "flat", top: "#a84a7a", shutter: "#a8304f", balcony: true, sign: ["LALE APT", "#7a1f3f", "#ffd8e0"] },
  // the ground floors of these two are to let, and so is the pavilion on the square: frontOfShop() dresses them
  selvi: { wall: "#8fd08a", trim: "#ffffff", roof: "tile", top: "#2f8a6a", shutter: "#1f6f4a" },
  cinar: { wall: "#e8d070", trim: "#fff6df", roof: "flat", top: "#8a9a3a", balcony: true, shutter: "#6a7a2a" },
  kosk: { wall: "#fbe6c4", trim: "#ffffff", roof: "tile", top: "#2f8fb8", chimney: true },
  sokhane: { wall: "#33205c", trim: "#4fe3e0", roof: "flat", top: "#1f1440", sign: ["SOKHANE", "#0d0718", "#4fe3e0"], awning: ["#1f7fb8", "#1a0f33"], goods: "stars" },
  amhane: { wall: "#a83a5a", trim: "#ffd8c0", roof: "tile", top: "#6a1f3f", shutter: "#4a1230", sign: ["AMHANE", "#3a0d1e", "#ffb3c8"], awning: ["#e0476f", "#3a0d1e"] },
  han: { wall: "#c9a0e0", trim: "#f6eaff", roof: "flat", top: "#7a5ab0", sign: ["OTO GALERİ", "#43257a", "#ffe9a8"], awning: ["#7f4fd0", "#fff6df"], goods: "tools" },
};

/** How a house is painted, and what one walks on inside it, in whichever quarter it stands. */
export const styleOf = (id: string): Style => HERE.look?.houses[id] ?? STYLES[id];
const floorOf = (id: string): [string, string] => HERE.look?.floors[id] ?? FLOORS[id] ?? ["#d89a5a", "#c4854a"];

/** The room under a house that can be let: empty, with the fitters in, open, or shut for the night. */
export type Front = { st: "bos" | "usta" | "acik" | "kapali"; kind?: string; name?: string };
/** The house as it looks with that behind its window. */
export function frontOfShop(id: string, f: Front): Style {
  const st = styleOf(id),
    t = SHOPS.find((q) => q.id === f.kind);
  if (!t || f.st === "bos") return { ...st, sign: ["DEVREN", "#fff2d0", "#c22a2a"], goods: "plain", shut: "gazete", awning: ["#b8a890", "#d8ccb8"] };
  return { ...st, sign: [f.name || t.board, ...t.ink], goods: t.goods, awning: t.awning, shut: f.st === "usta" ? "gazete" : f.st === "kapali" ? "demir" : undefined };
}

export type Lit = { x: number; y: number; w: number; h: number; shop: boolean; /** A window that is no plain rectangle: its glass lit up, and where that glass is. */ isik?: HTMLCanvasElement; parca?: Kutu[] };
export type House = {
  cv: HTMLCanvasElement;
  /** Where the picture's top left goes, in picture pixels of the whole map. */
  x: number;
  y: number;
  w: number;
  h: number;
  windows: Lit[];
  /** The sign's own light, to be laid over the night. */
  neon: HTMLCanvasElement | null;
  sign: { x: number; y: number; w: number; h: number; ink: string } | null;
  /** The top of the chimney. */
  smoke: [number, number] | null;
  door: [number, number] | null;
  /** How far the front rises above the building's south edge. */
  front: number;
  /** A landmark's own light: what the night leaves bright, and the floodlights on its stone. */
  parlak?: Resim["parlak"];
  projektor?: Resim["projektor"];
};

const STONE = hex("#8a7aa8");
function tiles(g: Pix, x: number, y: number, w: number, h: number, ink: Ink, seed: number): void {
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const row = Math.floor(j / 5),
        k = (i + (row % 2) * 3) % 6,
        e = j % 5;
      const tone = hash(Math.floor((i + (row % 2) * 3) / 6), row, seed);
      let q = tone > 0.8 ? lt(ink, 0.7) : tone < 0.18 ? dk(ink, 0.6) : ink;
      if (e === 4) q = dk(ink, 1.5);
      else if (k === 5) q = dk(ink, 0.9);
      else if (e === 0) q = lt(ink, 0.9);
      g.p(x + i, y + j, q);
    }
  g.r(x, y, w, 2, lt(ink, 2)).r(x, y + 2, w, 1, dk(ink, 1.5));
  g.r(x + w - 3, y + 3, 3, h - 3, dk(ink, 1.2));
}
function flat(g: Pix, x: number, y: number, w: number, h: number, ink: Ink, seed: number, bareRoof = false): void {
  g.r(x, y, w, h, lt(ink, 1.6)).r(x + 3, y + 3, w - 6, h - 5, dk(ink, 0.8)).r(x + 4, y + 5, w - 8, h - 8, ink).r(x + w - 2, y, 2, h, dk(ink, 0.6));
  for (let i = 0; i < (w * h) / 60; i++) {
    const X = x + 5 + Math.floor(hash(i, seed, 1) * (w - 12)),
      Y = y + 6 + Math.floor(hash(i, seed, 2) * Math.max(1, h - 11));
    g.r(X, Y, 2, 1, hash(i, seed, 3) > 0.5 ? lt(ink, 0.5) : dk(ink, 0.5));
  }
  // what people keep up there
  const put = [tank, cooler, panel, washing, dish, garden];
  const n = Math.max(1, Math.floor(w / 42));
  if (h > 24 && !bareRoof) for (let i = 0; i < n; i++) {
    const X = x + 8 + Math.floor((i + 0.15 + hash(i, seed, 4) * 0.4) * ((w - 14) / n));
    put[Math.floor(hash(i, seed, 5) * put.length)](g, X, y + 7 + Math.floor(hash(i, seed, 6) * Math.max(1, h - 28)));
  }
}
const steel = hex("#c3cce0");
const tank = (g: Pix, x: number, y: number): void => void g.r(x, y, 12, 9, steel).r(x, y, 12, 2, lt(steel, 2)).r(x + 9, y, 3, 9, dk(steel)).r(x, y + 9, 12, 2, dk(steel, 2)).r(x + 4, y + 4, 4, 1, hex("#3b7be0"));
const cooler = (g: Pix, x: number, y: number): void => void g.r(x, y, 13, 9, hex("#f0f0f6")).r(x + 11, y, 2, 9, dk(steel)).e(x + 5, y + 4.5, 3.4, 3.4, dk(steel, 2)).e(x + 5, y + 4.5, 1.6, 1.6, steel).r(x, y + 9, 13, 1, dk(steel, 2));
const panel = (g: Pix, x: number, y: number): void => {
  g.r(x, y, 20, 10, hex("#1f4fa8")).r(x, y, 20, 1, hex("#7fb8ff"));
  for (let i = 4; i < 20; i += 5) g.r(x + i, y + 1, 1, 9, hex("#7fb8ff"));
  g.r(x, y + 5, 20, 1, hex("#7fb8ff")).r(x, y + 10, 20, 1, OUT);
};
const washing = (g: Pix, x: number, y: number): void => {
  g.r(x, y, 1, 10, STONE).r(x + 24, y, 1, 10, STONE).r(x, y + 1, 25, 1, hex("#fff2d0"));
  [hex("#ff6f91"), hex("#ffffff"), hex("#ffc93f"), hex("#4fb8e8")].forEach((k, i) => g.r(x + 2 + i * 6, y + 2, 4, 6, k).r(x + 5 + i * 6, y + 2, 1, 6, dk(k)));
};
const dish = (g: Pix, x: number, y: number): void => void g.e(x + 4, y + 4, 4.4, 4.4, hex("#f4f4fa")).e(x + 5, y + 5, 3, 3, dk(steel)).r(x + 4, y + 8, 2, 4, dk(steel, 2)).p(x + 4, y + 4, hex("#e0303a"));
const garden = (g: Pix, x: number, y: number): void => {
  g.r(x, y + 3, 18, 7, hex("#8a5230")).r(x, y + 3, 18, 1, lt(hex("#8a5230")));
  for (let i = 0; i < 6; i++) g.e(x + 2 + i * 3, y + 3, 1.8, 2.4, i % 2 ? hex("#4fae55") : hex("#2f8f45")).p(x + 2 + i * 3, y + 2, i % 3 ? hex("#ff5f6d") : hex("#ffd23f"));
};

/** One window, with its frame, sill and whatever hangs beside it. */
function pane(g: Pix, x: number, y: number, st: Style, box: boolean, rail: boolean): void {
  const tr = hex(st.trim);
  if (st.shutter) g.r(x - 3, y, 2, 9, hex(st.shutter)).r(x + 9, y, 2, 9, dk(hex(st.shutter), 0.7));
  g.r(x - 1, y - 1, 10, 11, tr).r(x, y, 8, 9, hex("#2f6fa8")).r(x, y, 8, 1, hex("#1f4a7a")).r(x + 1, y + 1, 2, 5, hex("#9fe4f8")).p(x + 3, y + 1, hex("#9fe4f8")).r(x + 4, y, 1, 9, tr).r(x - 1, y + 9, 10, 1, dk(tr));
  if (rail) {
    g.r(x - 4, y + 5, 16, 1, OUT);
    for (let i = -4; i < 12; i += 2) g.r(x + i, y + 6, 1, 4, OUT);
    g.r(x - 4, y + 10, 16, 1, dk(tr, 1.6));
  } else if (box) {
    g.r(x - 1, y + 7, 10, 2, hex("#4fae55"));
    for (let i = 0; i < 4; i++) g.r(x + i * 3 - 1, y + 6 + (i % 2), 1, 1, i % 2 ? hex("#ff5f8f") : hex("#ffd23f"));
    g.r(x - 1, y + 9, 10, 2, hex("#c9603a"));
  }
}

function goods(g: Pix, x: number, y: number, w: number, h: number, kind: Style["goods"], seed: number): void {
  g.r(x - 1, y - 1, w + 2, h + 2, hex("#fff2d0")).r(x, y, w, h, hex("#27457a")).r(x, y, w, 1, hex("#16294f"));
  const ink = [hex("#ff5f6d"), hex("#ffd23f"), hex("#5fd07a"), hex("#ff9a3c"), hex("#8d63ea"), hex("#4fe3e0")],
    floor = y + h - 1;
  for (let i = 0; i + 4 < w; i += 5) {
    const k = ink[Math.floor(hash(i, seed, 7) * ink.length)],
      X = x + 1 + i;
    if (kind === "books") for (let j = 0; j < 2; j++) g.r(X, floor - 3 - j * 5, 4, 4, ink[(i + j) % 6]).r(X + 1, floor - 3 - j * 5, 1, 4, dk(ink[(i + j) % 6]));
    else if (kind === "bread") g.r(X, floor - 2, 4, 3, hex("#e8a24a")).r(X, floor - 2, 4, 1, hex("#ffd98a")).r(X, floor - 7, 4, 3, hex("#c9762a"));
    else if (kind === "tea") g.r(X + 1, floor - 3, 2, 4, hex("#d8432a")).r(X + 1, floor - 4, 2, 1, hex("#fff2d0")).r(X, floor - 8, 4, 2, hex("#e8b04a"));
    else if (kind === "cloth") g.r(X, floor - 7, 4, 6, k).r(X + 1, floor - 8, 2, 1, hex("#eeb48a")).r(X + 3, floor - 7, 1, 6, dk(k));
    else if (kind === "tools") g.r(X + 1, floor - 7, 1, 7, hex("#b5713f")).r(X, floor - 8, 3, 2, steel);
    else if (kind === "drug") g.r(X, floor - 3, 4, 4, hex("#ffffff")).r(X + 1, floor - 2, 2, 1, hex("#2fbf5a")).r(X, floor - 8, 3, 3, k);
    else if (kind === "hair") g.r(X, floor - 8, 4, 6, steel).r(X + 1, floor - 7, 1, 4, hex("#ffffff"));
    else if (kind === "makine") {
      // a row of washing machines, a round window in each
      if (i % 10 === 0 && i + 9 < w) g.r(X - 1, floor - 8, 9, 9, hex("#f4f8ff")).r(X - 1, floor - 8, 9, 2, hex("#c8d4e8")).p(X, floor - 8, hex("#ff5f6d")).e(X + 3.5, floor - 2.5, 3, 3, hex("#8a98b4")).e(X + 3.5, floor - 2.5, 2, 2, hex("#5fc8f0")).p(X + 3, floor - 4, hex("#ffffff"));
    } else if (kind === "stars") g.p(X + 1, y + 3 + (i % 3), hex("#ffd23f")).p(X + 3, y + 7 - (i % 2), hex("#ff5fc0")).r(X, floor - 1, 4, 1, hex("#ff5fc0"));
    else if (kind === "home") {
      const q = (i / 5) % 3;
      if (q === 0) g.r(X, floor - 8, 4, 3, hex("#ffd98a")).r(X + 1, floor - 9, 2, 1, hex("#fff2d0")).r(X + 1, floor - 5, 1, 5, hex("#b5713f")).r(X, floor, 3, 1, hex("#7a4a24"));
      else if (q === 1) g.r(X, floor - 5, 4, 3, k).r(X, floor - 2, 4, 2, lt(k, 1)).r(X, floor, 1, 1, hex("#7a4a24")).r(X + 3, floor, 1, 1, hex("#7a4a24"));
      else g.r(X, floor - 3, 4, 1, hex("#e0a05a")).r(X, floor - 2, 1, 3, hex("#b5713f")).r(X + 3, floor - 2, 1, 3, hex("#b5713f")).r(X + 1, floor - 6, 2, 3, hex("#5fd07a"));
    } else if (kind === "paper") g.r(X, floor - 6, 4, 6, k).r(X + 1, floor - 5, 2, 1, hex("#ffffff")).r(X + 1, floor - 3, 2, 1, hex("#ffffff"));
    else g.r(X, floor - 2, 3, 3, k).p(X, floor - 2, lt(k, 2)).r(X + 1, floor - 5, 3, 3, ink[(i + 2) % 6]);
  }
  g.r(x + 1, y + 1, 2, h - 3, hex("#7fc8ee")).p(x + 3, y + 1, hex("#7fc8ee"));
}

function door(g: Pix, x: number, y: number, h: number, ink: Ink, st: Style, arch: boolean): void {
  const tr = hex(st.trim);
  g.r(x - 8, y - 1, 16, h + 1, tr);
  if (arch) g.e(x, y, 8, 6, tr).e(x, y + 1, 6, 5, ink);
  g.r(x - 6, y + 1, 12, h - 1, ink).r(x - 6, y + 1, 12, 1, dk(ink, 1.6)).r(x - 6, y + 2, 1, h - 2, lt(ink, 1.6)).r(x + 4, y + 2, 2, h - 2, dk(ink)).r(x - 4, y + 3, 8, 5, hex("#ffe9a0")).r(x, y + 3, 1, 5, ink).r(x + 3, y + h - 6, 1, 2, hex("#ffd23f"));
  g.r(x - 9, y + h - 1, 18, 1, dk(tr, 2));
}

/** The awning over a shop front: stripes with a scalloped edge. */
function stripes(g: Pix, x: number, y: number, w: number, a: string, b: string): void {
  const A = hex(a),
    B = hex(b);
  for (let i = 0; i < w; i++) {
    const q = Math.floor(i / 5) % 2 ? B : A,
      low = i % 5 === 0 || i % 5 === 4 ? 1 : 2;
    g.r(x + i, y, 1, 7, q).p(x + i, y, lt(q, 2)).p(x + i, y + 5, dk(q, 0.7)).r(x + i, y + 6, 1, low + 1, dk(q));
  }
  g.r(x, y - 1, w, 1, OUT);
}

/** The front doors a player can walk up to: cell, by building. */
export const DOORS: Record<string, [number, number]> = {};
export function doorsOf(): void {
  for (const id in DOORS) delete DOORS[id];
  for (const b of BUILDINGS) if (b.door) DOORS[b.id] = b.door.out;
  for (const [id, at] of [["sahaf", "pasaj"], ["eczane", "eczane"], ["pavyon", "gece"], ["kahve", "kahve"], ["karakol", "karakol"], ["cami", "ibadet"], ["hamam", "hamam"], ["muhtar", "muhtar"]]) {
    const s = SERVICES.find((q) => q.id === at);
    if (s && !DOORS[id]) DOORS[id] = [Math.floor(s.x), Math.floor(s.y)];
  }
}
doorsOf();

/** Where a building's one sign hangs on the map, in picture pixels: over the ground floor, or on the roof of a shop
 * whose door is round the side. */
export function signSpot(b: Building, st: Style): { x: number; y: number; w: number; h: number } | null {
  if (!st.sign) return null;
  const W = (b.x1 - b.x0) * CW,
    left = b.x0 * CW,
    foot = b.y1 * CH,
    w = Math.min(W - 4, wordWidth(st.sign[0]) + 10),
    h = LINE + 4,
    d = DOORS[b.id] ?? b.res;
  if (st.side) return { x: left + W - w - 6, y: b.y0 * CH + Math.round(((b.y1 - b.y0) * CH - frontOf(b, st)) * 0.34), w, h };
  // the plate of a block of flats hangs over its door; a shop's board in the middle of its front
  const flats = / APT$/.test(st.sign[0]) && !!d,
    at = b.id === "cami" ? left + 34 : flats ? Math.max(left + 3, Math.min(left + W - w - 4, d![0] * CW + CW / 2 - (w >> 1))) : left + ((W - w) >> 1);
  return { x: at, y: foot - 32, w, h };
}

const frontOf = (b: Building, st: Style): number => {
  const deep = (b.y1 - b.y0) * CH;
  if (st.side) return 22;
  let f = 33;
  for (let i = 1; i < Math.min(4, b.floors); i++) if (f + 16 <= deep - 16) f += 16;
  return f;
};

/** Newspaper over the glass, or slats of steel over glass and door alike; the way up to the flats stays free. */
function curtain(g: Pix, x: number, w: number, base: number, dx: number, up: number | null, how: "gazete" | "demir"): void {
  const free = (X: number): boolean => up !== null && Math.abs(X - up) < 10;
  for (let X = x; X < x + w; X++) {
    if (free(X)) continue;
    if (how === "demir") {
      for (let j = 0; j < 14; j++) g.p(X, base - 15 + j, [hex("#aab4cc"), hex("#d3dbea"), hex("#7c86a4")][j % 3]);
      if ((X - x) % 26 === 0) g.r(X, base - 15, 1, 14, hex("#5f6884"));
    } else if (Math.abs(X - dx) > 9)
      for (let j = 0; j < 12; j++) {
        const sheet = Math.floor((X - x) / 11);
        g.p(X, base - 14 + j, (X - x) % 11 === 10 ? hex("#b8a888") : j % 3 === 1 && hash(X >> 1, j, sheet) > 0.35 ? hex("#8d8474") : sheet % 2 ? hex("#efe6d0") : hex("#e2d6bc"));
      }
  }
  if (how === "demir") g.r(x, base - 2, w, 1, hex("#4a5270")).r(Math.round(dx) - 2, base - 5, 4, 2, hex("#ffc93f"));
}

/** A landmark, from its picture. */
function paintLandmark(b: Building, q: Resim, snow: number): House {
  const g = strokes(q, "ciz"),
    windows = camlar(q).flatMap((c): Lit[] => {
      const y = yanan(g, c);
      return y ? [{ ...c, shop: false, isik: y.g.canvas(), parca: y.parca }] : [];
    });
  snowed(g, snow, hashStr(b.id) % 997);
  g.line(OUT);
  return {
    cv: g.canvas(),
    x: Math.round(((b.x0 + b.x1) / 2) * CW - q.w / 2) + q.ox,
    y: b.y1 * CH - q.h + q.oy,
    w: q.w,
    h: q.h,
    windows,
    neon: q.gece ? strokes(q, "gece").canvas() : null,
    sign: null,
    smoke: null,
    door: null,
    front: q.h,
    parlak: [...(q.parlak ?? []).flatMap((k) => doluya(g, k)), ...isiklar(q)],
    projektor: q.projektor,
  };
}

export function paintHouse(b: Building, st: Style, snow = 0, benim = false): House {
  const own = st.anit ? HERE.look?.resimler?.[st.anit] : undefined;
  if (own) return paintLandmark(b, benim ? tabelasiz(own) : own, snow);
  const W = (b.x1 - b.x0) * CW,
    D = (b.y1 - b.y0) * CH,
    lift = b.floors >= 4 ? 14 : b.floors >= 3 ? 8 : 4,
    front = frontOf(b, st),
    pad = 14, // room for awnings and signs that reach past the walls
    g = new Pix(W + pad * 2, D + lift + 12),
    n = new Pix(W + pad * 2, D + lift + 12),
    x0 = pad,
    y0 = 2,
    base = y0 + lift + D, // the foot of the front
    ft = base - front, // the top of the front
    seed = hashStr(b.id) % 997,
    wall = hex(st.wall),
    trim = hex(st.trim),
    windows: Lit[] = [];
  // ---- the roof ----
  if (st.roof === "tile") tiles(g, x0, y0, W, ft - y0, hex(st.top), seed);
  else flat(g, x0, y0, W, ft - y0, hex(st.top), seed, st.arch);
  let smoke: [number, number] | null = null;
  if (st.chimney) {
    const cx = x0 + W - 26,
      cy = y0 + 8;
    g.r(cx, cy, 9, 14, hex("#b5583f")).r(cx, cy, 9, 3, hex("#f0dcc0")).r(cx + 7, cy + 3, 2, 11, dk(hex("#b5583f"))).r(cx + 2, cy + 1, 5, 1, OUT).r(cx - 1, cy + 14, 11, 1, OUT);
    smoke = [cx + 4, cy];
  }
  if (st.arch) {
    // a dome or two sits on the flat roof
    const lead = hex("#7fa8b8"),
      many = b.id === "hamam",
      r = many ? 15 : 26;
    for (const u of many ? [0.25, 0.62] : [0.5]) {
      const cx = x0 + Math.round(W * u),
        cy = y0 + (many ? 22 : 34);
      g.e(cx, cy + 3, r + 2, r * 0.8 + 2, dk(hex(st.top), 1.4)).e(cx, cy, r, r * 0.86, lead).e(cx - 3, cy - 3, r * 0.72, r * 0.6, lt(lead, 1.1)).e(cx - r * 0.3, cy - r * 0.34, r * 0.3, r * 0.22, lt(lead, 2.4));
      for (let a = 0; a < 5; a++) g.l(cx, cy - Math.round(r * 0.8), cx - Math.round(r * 0.8) + Math.round(a * r * 0.4), cy + Math.round(r * 0.55), dk(lead, 0.7));
      g.r(cx - 1, cy - Math.round(r * 0.86) - 5, 2, 6, hex("#ffd23f")).p(cx - 2, cy - Math.round(r * 0.86) - 5, hex("#ffd23f")).p(cx + 1, cy - Math.round(r * 0.86) - 6, hex("#ffd23f"));
    }
    if (!many) {
      // the minaret, at the corner
      const mx = x0 + W - 18;
      g.r(mx, y0 + 4, 9, ft - y0 + 10, hex("#fbf0d4")).r(mx + 6, y0 + 4, 3, ft - y0 + 10, dk(hex("#fbf0d4"))).r(mx - 2, y0 + 22, 13, 4, hex("#e6d3a8")).r(mx - 2, y0 + 25, 13, 1, dk(hex("#e6d3a8"), 1.6));
      for (let j = 0; j < 9; j++) g.r(mx + 4 - (j >> 1), y0 - 2 + j, 1 + (j >> 1) * 2, 1, lead);
    }
  }
  // ---- the front ----
  g.r(x0, ft, W, front, wall);
  for (let i = 0; i < (W * front) / 34; i++) {
    const X = x0 + 2 + Math.floor(hash(i, seed, 11) * (W - 5)),
      Y = ft + 4 + Math.floor(hash(i, seed, 12) * (front - 6));
    g.r(X, Y, 3, 1, hash(i, seed, 13) > 0.5 ? lt(wall, 0.7) : dk(wall, 0.45));
  }
  g.r(x0, ft, 2, front, lt(wall, 1.4)).r(x0 + W - 3, ft, 3, front, dk(wall)).r(x0 - 1, ft - 2, W + 2, 3, trim).r(x0 - 1, ft + 1, W + 2, 1, dk(wall, 1.6)).r(x0 - 1, ft - 3, W + 2, 1, OUT);
  const cellX = (tile: number): number => x0 + (tile - b.x0) * CW + CW / 2,
    d = DOORS[b.id],
    frontDoor = !st.side && d ? cellX(d[0]) : !st.side && b.res ? cellX(b.res[0]) : null;
  let sign: House["sign"] = null;
  const board = (legs: number): void => {
    const at = signSpot(b, st);
    if (!at || !st.sign) return;
    const [words, bg, fg] = st.sign;
    let text = words;
    while (wordWidth(text) + 8 > at.w) text = text.slice(0, -1); // no longer than the front is wide
    const X = at.x - (b.x0 * CW - pad),
      Y = at.y - (b.y0 * CH - lift - y0),
      { w, h } = at,
      G2 = hex(bg),
      F = hex(fg);
    if (legs) g.r(X + 5, Y + h, 2, legs, OUT).r(X + w - 7, Y + h, 2, legs, OUT);
    g.r(X - 1, Y - 1, w + 2, h + 2, OUT).r(X, Y, w, h, G2).r(X, Y, w, 1, lt(G2, 2)).r(X, Y + h - 1, w, 1, dk(G2, 1.4)).r(X + 1, Y + 1, w - 2, 1, lt(G2, 0.6));
    write(g, X + 5, Y + 2, text, F);
    // The white letters stay white, but the tube and the light it casts pick up the shop's colour.
    const glow = blend(F, 0xffffff, 0.35),
      tube = F === 0xffffff ? rgb((G2 >> 16) * 2 + 25, ((G2 >> 8) & 255) * 2 + 54, (G2 & 255) * 2 + 49) : F;
    n.r(X, Y, w, 1, tube).r(X, Y + h - 1, w, 1, tube).r(X, Y, 1, h, tube).r(X + w - 1, Y, 1, h, tube);
    n.r(X + 2, Y, 4, 1, glow).r(X + w - 6, Y + h - 1, 4, 1, glow);
    n.r(X + 1, Y + 1, w - 2, h - 2, dk(G2, 0.5));
    write(n, X + 5, Y + 2, text, glow);
    sign = { x: X, y: Y, w, h, ink: css(tube) };
  };
  const row = (Y: number, k: number): void => {
    const many = Math.max(2, Math.round(W / 24)),
      gap = W / many;
    for (let i = 0; i < many; i++) {
      const X = Math.round(x0 + gap * (i + 0.5)) - 4;
      pane(g, X, Y, st, hash(i, k, seed) > 0.62, !!st.balcony && k === 0 && (i + seed) % 2 === 0);
      windows.push({ x: X, y: Y, w: 8, h: 9, shop: false });
    }
  };
  if (st.side) {
    row(ft + 6, 1);
    // the shop faces the street: its awning leans over the pavement, and the sign stands on the roof
    if (st.awning) {
      const a = hex(st.awning[0]),
        q = hex(st.awning[1]),
        top = y0 + lift + 4,
        bottom = base - 2,
        dy = d ? y0 + lift + (d[1] - b.y0) * CH : -99;
      for (let y = top; y < bottom; y++) {
        const open = y >= dy - 1 && y < dy + CH + 1;
        const s = Math.floor((y - top) / 5) % 2 ? q : a,
          w = open ? 5 : 10;
        g.r(x0 + W, y, w, 1, s).p(x0 + W, y, lt(s, 1.6)).p(x0 + W + w - 1, y, dk(s, 1.6)).p(x0 + W + w - 2, y, dk(s, 0.7));
      }
      g.r(x0 + W, dy - 1, 5, 1, OUT).r(x0 + W, dy + CH, 5, 1, OUT);
    }
    board(5);
  } else {
    const upper = Math.floor((front - 33) / 16);
    for (let k = 0; k < upper; k++) row(ft + 6 + k * 16, k);
    board(0);
    const dx = frontDoor ?? x0 + W / 2;
    // the shop window, either side of the door
    if (st.goods) {
      for (const [a, e] of [[x0 + 6, dx - 13], [dx + 12, x0 + W - 7]]) {
        const w = Math.round(e - a);
        if (w < 12) continue;
        goods(g, Math.round(a), base - 14, w, 11, st.goods, seed);
        windows.push({ x: Math.round(a), y: base - 14, w, h: 11, shop: true });
      }
    } else {
      const many = Math.max(1, Math.round(W / 34));
      for (let i = 0; i < many; i++) {
        const X = Math.round(x0 + (W / many) * (i + 0.5)) - 4;
        if (Math.abs(X + 4 - dx) < 17) continue;
        pane(g, X, base - 14, st, false, false);
        windows.push({ x: X, y: base - 14, w: 8, h: 9, shop: b.id === "karakol" });
      }
    }
    // the way up to the flats, beside the shop's own door
    const up = isShopRoom(b.id) && b.res ? cellX(b.res[0]) : null;
    if (up !== null) door(g, up, base - 17, 17, dk(hex(st.top), 0.5), { ...st, awning: undefined }, false);
    if (b.id !== "balik") door(g, dx, base - 17, 17, dk(hex(st.awning?.[0] ?? st.shutter ?? st.top), 0.6), st, !!st.arch);
    if (st.shut) curtain(g, x0 + 5, W - 11, base, dx, up, st.shut);
    if (st.awning) stripes(g, x0 + 3, base - 19, W - 6, st.awning[0], st.awning[1]);
    if (b.id === "berber") for (let j = 0; j < 14; j++) g.r(x0 + W - 5, base - 16 + j, 3, 1, [hex("#e0303a"), hex("#ffffff"), hex("#3b7be0"), hex("#ffffff")][(j >> 1) % 4]);
    if (b.id === "pavyon") for (let i = 0; i < W - 4; i += 5) n.r(x0 + 2 + i, ft + 3, 2, 2, i % 10 ? hex("#ff5fc0") : hex("#4fe3e0"));
    if (b.id === "karakol") {
      g.r(dx - 12, base - 13, 3, 4, hex("#3b7be0")).r(dx + 9, base - 13, 3, 4, hex("#e0303a"));
      n.r(dx - 12, base - 13, 3, 4, hex("#7fb8ff")).r(dx + 9, base - 13, 3, 4, hex("#ff7f8a"));
    }
  }
  g.r(x0, base - 2, W, 2, dk(wall, 1.8));
  if (snow > 0.35) {
    // snow lies on the roof and along every ledge, thicker towards the top
    const white = hex("#f4fbff"), shade = hex("#d8e6fa");
    for (let y = y0; y < ft - 3; y++) for (let x = x0; x < x0 + W; x++) {
      const drift = hash(x >> 3, y >> 2, seed) * 0.6 + hash(x >> 1, y >> 1, seed) * 0.4,
        cover = snow * (0.98 - 0.35 * ((y - y0) / (ft - y0)));
      if (drift < cover) g.p(x, y, drift < cover - 0.13 ? white : shade);
    }
    g.r(x0 - 1, ft - 2, W + 2, 2, white);
    for (let x = x0 + 2; x < x0 + W - 2; x += 3) {
      const ice = snow * hash(x, ft, seed);
      if (ice > 0.56) g.r(x, ft, 2, 1, shade).r(x, ft, 1, Math.floor(ice * 4), white);
    }
    if (st.awning && !st.side) g.r(x0 + 3, base - 19, W - 6, 2, white);
  }
  g.line(OUT);
  const X = b.x0 * CW - pad,
    Y = b.y0 * CH - lift - y0,
    s = sign as House["sign"];
  return {
    cv: g.canvas(),
    x: X,
    y: Y,
    w: g.w,
    h: g.h,
    windows,
    neon: s || b.id === "pavyon" ? n.canvas() : null,
    sign: s,
    smoke,
    door: d ? [d[0], d[1]] : null,
    front,
  };
}

/** The name boards of the blocks behind the street, by the house they hang on: ground and letters. */
const BOARD: Record<string, [string, string]> = {
  otuzbirler: ["#1f4fc0", "#fff2d0"], gotalti: ["#4a1f16", "#ffd98a"], domalan: ["#5a3018", "#ffe0a0"], daliyarak: ["#174a9c", "#9fe4f8"],
  dolluk: ["#1f7a45", "#fff6c0"], yarakli: ["#8a1f2f", "#ffe9a8"], yarakalti: ["#43257a", "#ffd8e0"],
};
const NAMED: Record<string, Style["sign"]> = Object.fromEntries(Object.entries(REAR).map(([id, r]) => [r.at, [`${r.name.split(" ")[0].toLocaleUpperCase("tr")} APT`, ...BOARD[id]]]));
/** A house of the city beyond: nobody's in particular, unless it is one of those with a name. */
export const beyond = (b: Building, seed: number): Style => ({ ...strangerStyle(seed), sign: HERE.look ? undefined : NAMED[b.id] });
function strangerStyle(seed: number): Style {
  const d = dokuOf();
  if (d) {
    const top = d.tops[(seed >>> 3) % d.tops.length], duz = seed % 10 < d.duz;
    return { wall: d.walls[seed % d.walls.length], trim: d.trim, roof: duz ? "flat" : "tile", top: duz ? "#8d8a92" : top, shutter: (seed >>> 6) % 3 ? undefined : top };
  }
  const walls = ["#e8b48a", "#9fc4e8", "#f0d48a", "#c8a8e0", "#a8d8b0", "#f0a8a8"],
    tops = ["#c4523f", "#7a5ab0", "#3f7fb8", "#a8688e", "#4f9a7a", "#b86a34"];
  return { wall: walls[seed % walls.length], trim: "#fff2d0", roof: seed % 3 ? "tile" : "flat", top: tops[(seed >>> 3) % tops.length], shutter: seed & 1 ? tops[(seed >>> 5) % tops.length] : undefined };
}

// ---- rooms --------------------------------------------------------------------------------------
/** Read when a room or prop is baked. Its district is part of the sprite key. */
export const roomCity = (): string => ilceOf(kayitOf(HERE.id)?.ilce ?? "")?.il ?? "istanbul";
export const FLOORS: Record<string, [string, string]> = {
  selvi: ["#b9b1aa", "#aaa19a"], cinar: ["#b9b1aa", "#aaa19a"], kosk: ["#b9b1aa", "#aaa19a"], // standing empty
  cay: ["#e8c48a", "#8a4a34"],
  bakkal: ["#d8e0ea", "#a8b8cc"],
  lokanta: ["#ffe9c0", "#e88a5a"],
  marti: ["#d89a5a", "#c4854a"],
  fener: ["#e0b070", "#cc9a5c"],
  poyraz: ["#c48a54", "#b07a48"],
  firin: ["#f0c890", "#d8a464"],
  lale: ["#e8bc84", "#d4a66e"],
};
export const WALLS: Record<string, [string, string]> = {
  selvi: ["#d6cec2", "#8f867c"], cinar: ["#d6cec2", "#8f867c"], kosk: ["#d6cec2", "#8f867c"],
  cay: ["#f0d08a", "#a8432a"],
  bakkal: ["#fff2d0", "#4fae6a"],
  lokanta: ["#fff6e4", "#d8433a"],
  marti: ["#f7dca0", "#c9743a"],
  fener: ["#cfe6fa", "#5a8fd0"],
  poyraz: ["#e6f0b0", "#7aa83a"],
  firin: ["#ffe4a8", "#c9602a"],
  lale: ["#ffd8dc", "#d0607a"],
};
/** In another quarter a room has the colours of its own house: the trim on the wall, the roof's for its line. */
const wallsOf = (id: string): [string, string] => (HERE.look ? [styleOf(id).trim, styleOf(id).top] : WALLS[id]);
const PLANKED = new Set(["marti", "fener", "poyraz", "lale"]);
/** The inside of a shop by its trade: the two colours of the floor, the wall and its line, and whether the floor is of boards. */
const SHOP_LOOK: Record<string, { f: [string, string]; w: [string, string]; boards?: 1 }> = {
  bufe: { f: ["#fff0c4", "#f2b84a"], w: ["#fff2d0", "#e0303a"] },
  bakkal: { f: ["#dfe8ee", "#a9c4b4"], w: ["#fff6df", "#2f9f5a"] },
  kafe: { f: ["#a8683c", "#94582f"], w: ["#f0d2a0", "#5a3018"], boards: 1 },
  lokanta: { f: ["#ffeccc", "#e8845a"], w: ["#fff6e4", "#d8322f"] },
  kirtasiye: { f: ["#e0b070", "#cc9a5c"], w: ["#e8dcff", "#6a4ac0"], boards: 1 },
  tamir: { f: ["#c4c0c8", "#a8a4b0"], w: ["#ffd9a0", "#e07a2a"] },
  internet: { f: ["#3a4478", "#2f3866"], w: ["#5a68b0", "#4fe3e0"] },
  ders: { f: ["#c48a54", "#b07a48"], w: ["#d4f0dc", "#1f7a62"], boards: 1 },
};
/** How thick a wall is from above, and how far the floor runs on behind the furniture that stands against the north one. */
const WALL = 7,
  REACH = 12;
/** Where the room's picture goes from the corner of its first cell. */
export const ROOM = { x: -(WALL + 1), y: -(REACH + WALL + 1) };
/** How many picture pixels a room takes, walls and all. */
export const roomSize = (b: Building): [number, number] => [(b.x1 - b.x0) * CW + WALL * 2 + 2, (b.y1 - b.y0) * CH + REACH + WALL * 2 + 2];
/** The windows in a room's north wall: how far along it each begins. Daylight falls through them on to the floor. */
export const roomWindows = (b: Building): number[] => {
  const W = (b.x1 - b.x0) * CW;
  if (b.gizli) return [];
  return (W > 90 ? [0.16, 0.74] : [0.6]).map((u) => Math.round(W * u) - 9);
};
/** Words set into the floor, as old shops had them at the threshold: which room, the cell they are centred on, the ink. */
const MOSAIC: Record<string, [number, number, string, string]> = {
  cay: [3, 3, "DEMLİ ÇAY", "#a8432a"],
};

/** A room with its roof off, seen straight from above: the floor from wall to wall, the tops of the walls, the doorway. */
export function paintRoom(b: Building, kind = "", look: { wall?: string; floor?: string } = {}): Pix {
  const W = (b.x1 - b.x0) * CW,
    D = (b.y1 - b.y0) * CH + REACH,
    [gw, gh] = roomSize(b),
    g = new Pix(gw, gh),
    own = isShopRoom(b.id) ? SHOP_LOOK[kind] : null, // an empty one is as the last shop left it
    laid = FLOOR_INK[look.floor ?? ""],
    papered = WALL_INK[look.wall ?? ""],
    [f0, f1] = (own?.f ?? (laid ? [laid[1], laid[2]] : floorOf(b.id))).map(hex),
    [w0, w1] = (own?.w ?? (papered ? [papered[1], papered[2]] : wallsOf(b.id))).map(hex),
    x0 = WALL + 1,
    y0 = WALL + 1,
    city = roomCity(), warsaw = city === "varsova",
    flat = isHome(b.id), cafe = warsaw && b.id.endsWith(".kahve"),
    bar = warsaw && /\.(bar|votka)$/.test(b.id),
    parquet = flat && warsaw && !laid && !b.id.endsWith(".mdm"), boards = own ? own.boards : laid ? laid[3] : PLANKED.has(b.id) || !!HERE.look?.houses[b.id]?.balcony,
    seed = hashStr(b.id);
  for (let j = 0; j < D; j++)
    for (let x = 0; x < W; x++) {
      const y = j - REACH + 60; // so that the boards and tiles keep to the cells
      let k: Ink;
      if (parquet) {
        // Oak herringbone with bookmatched grain in the old Warsaw flats.
        const u = Math.floor((x + y) / 5), v = Math.floor((y - x) / 5);
        const cross = (u - v) & 4, j = (cross ? x + y : y - x) + 400;
        k = blend(f1, f0, 0.2 + hash(cross ? u : v, x >> 4, seed) * 0.6);
        if (j % 5 === 0) k = dk(k, 0.9);
        else if (j % 5 === 1) k = lt(k, 0.6);
      } else if (boards) {
        const r = Math.floor(y / 5),
          e = y % 5;
        k = hash(Math.floor((x + r * 13) / 26), r, warsaw ? seed : 3) > 0.5 ? f0 : f1;
        if (e === 4 || (x + r * 13) % 26 === 25) k = dk(f1, 1.1);
        else if (e === 0) k = lt(k, 0.6);
      } else {
        const u = Math.floor(x / 10),
          v = Math.floor(y / 10);
        k = (u + v) % 2 ? f0 : f1;
        if (!laid && (cafe || bar)) {
          k = blend(f0, f1, (u + v) % 2 ? 0.4 : 0.7);
          if ((u + v) % 2 && Math.abs(x % 10 - 4) + Math.abs(y % 10 - 4) < 2) k = blend(k, hex(cafe ? "#d2c4a0" : "#dc5a81"), 0.36);
        }
        if (x % 10 === 9 || y % 10 === 9) k = dk(k, 0.6);
        else if (x % 10 === 0 || y % 10 === 0) k = lt(k, 0.5);
      }
      g.p(x0 + x, y0 + j, k);
    }
  const word = MOSAIC[b.id];
  if (word) {
    const [cx, cy, text, ink] = word,
      w = wordWidth(text),
      X = x0 + Math.round((cx + 0.5) * CW - w / 2),
      Y = y0 + REACH + cy * CH + 1;
    g.r(X - 4, Y - 2, w + 8, LINE + 4, hex(ink)).r(X - 3, Y - 1, w + 6, LINE + 2, lt(f0, 1.2));
    write(g, X, Y, text, hex(ink));
  }
  // the walls from above: their tops lit from the north-west, their paint showing as a line at the foot
  const top = lt(w0, 0.4);
  g.r(1, 1, W + WALL * 2, WALL, top).r(1, y0 + D, W + WALL * 2, WALL, top).r(1, 1, WALL, D + WALL * 2, top).r(x0 + W, 1, WALL, D + WALL * 2, top);
  g.r(1, 1, W + WALL * 2, 1, lt(top, 2)).r(1, 1, 1, D + WALL * 2, lt(top, 2)).r(1, y0 + D + WALL - 1, W + WALL * 2, 1, dk(top, 1.4)).r(x0 + W + WALL - 1, 1, 1, D + WALL * 2, dk(top, 1.4));
  for (let x = 6; x < W + WALL * 2; x += 9) g.p(1 + x, 4, dk(top, 0.7)).p(1 + x + 4, y0 + D + 3, dk(top, 0.7));
  for (let y = 6; y < D + WALL * 2; y += 9) g.p(4, 1 + y, dk(top, 0.7)).p(x0 + W + 3, 1 + y, dk(top, 0.7));
  g.r(x0, y0 - 2, W, 2, w1).r(x0 - 2, y0 - 2, 2, D + 4, w1).r(x0 + W, y0 - 2, 2, D + 4, dk(w1)).r(x0, y0 + D, W, 2, dk(w1));
  // windows are slots of glass in the wall's thickness
  for (const u of roomWindows(b)) {
    const X = x0 + u;
    g.r(X - 1, 1, 20, WALL, hex("#ffffff")).r(X, 2, 18, WALL - 2, hex("#8fdcf8")).r(X, 2, 7, 2, hex("#e4fbff")).r(X + 8, 2, 2, WALL - 2, hex("#ffffff")).r(X - 1, WALL, 20, 1, dk(hex("#ffffff"), 1.4));
  }
  if (warsaw && (flat || cafe || bar)) {
    const mid = x0 + (W >> 1);
    if (flat) {
      // A cast iron radiator and a fern in the gap between bed and stove.
      g.r(mid - 16, 8, 27, 10, hex("#644554")).r(mid - 15, 8, 25, 8, hex("#b0a09a"));
      for (let x = mid - 15; x <= mid + 9; x += 3) g.r(x, 8, 2, 7, hex("#eeeada")).p(x, 8, hex("#ffffff"));
      g.r(mid + 13, 10, 6, 5, hex("#b05c3c")).r(mid + 12, 10, 8, 2, hex("#ef9a61"));
      for (let i = -2; i <= 2; i++) g.l(mid + 16, 10, mid + 16 + i * 2, 4 + Math.abs(i) * 2, i > 0 ? hex("#2c7752") : hex("#70ae69"));
    } else {
      // Light from a brass shade on the floor. Both the shade and its pool stay under the furniture.
      const x = x0 + W - 22, y = cafe ? 35 : 31, glow = hex(cafe ? "#ffc56a" : "#fc5988");
      g.over(x - 32, y - 28, 64, 56, (ink, u, v) => blend(ink, glow, Math.max(0, 0.45 - Math.hypot(u - x, v - y) / 60)));
      g.r(x, 8, 1, 11, OUT).r(x - 3, 17, 7, 3, dk(glow)).r(x - 5, 20, 11, 3, glow).r(x - 4, 23, 9, 1, hex("#fff2bc"));
    }
  }
  // the doorway, with a worn sill
  const d = b.door!,
    sill = hex("#c98f52");
  if (d.out[1] === b.y1) {
    const X = x0 + (d.out[0] - b.x0) * CW;
    g.r(X, y0 + D, CW, WALL, sill).r(X, y0 + D, CW, 1, lt(sill, 1.4)).r(X, y0 + D + 4, CW, 1, dk(sill)).r(X - 1, y0 + D - 1, 1, WALL + 1, OUT).r(X + CW, y0 + D - 1, 1, WALL + 1, OUT);
  } else {
    const Y = y0 + REACH + (d.out[1] - b.y0) * CH;
    g.r(x0 + W, Y, WALL, CH, sill).r(x0 + W, Y, 1, CH, lt(sill, 1.4)).r(x0 + W + 4, Y, 1, CH, dk(sill)).r(x0 + W - 1, Y - 1, WALL + 1, 1, OUT).r(x0 + W - 1, Y + CH, WALL + 1, 1, OUT);
  }
  // the walls' shade on the floor: the light comes from the north-west
  g.over(x0, y0, W, 4, (k) => dk(k, 0.9)).over(x0, y0 + 4, W, 2, (k) => dk(k, 0.4)).over(x0, y0 + 4, 3, D - 4, (k) => dk(k, 0.8));
  return g.line(OUT);
}

/** Boards and plates in a room: the cell and the offset their middle hangs at, how near they stand, and the words. */
export type Board = { x: number; y: number; d: number; text: (day: number) => string; bg: string; fg: string };
const DISH = ["MERCİMEK", "EZOGELİN", "İŞKEMBE", "KURU", "NOHUT", "TAVUK", "BALIK"];
export const BOARDS: Record<string, Board[]> = {
  cay: [{ x: 3, y: -1.05, d: 8, text: () => "KARABATAK", bg: "#7a2438", fg: "#ffe9a8" }],
  bakkal: [
    { x: 3, y: -1.05, d: 8, text: () => "ÇARŞI BAKKALI", bg: "#1f6a44", fg: "#fff2d0" },
    { x: 5, y: 3.72, d: 3 * CH + 14, text: () => "PEŞİN", bg: "#241640", fg: "#fff2d0" },
  ],
  lokanta: [
    { x: 3.5, y: -1.05, d: 8, text: () => "RIHTIM LOKANTASI", bg: "#a32a2a", fg: "#fff2d0" },
    // the day's soup is chalked up afresh every morning
    { x: 1.5, y: 2.72, d: 2 * CH + 14, text: (day) => DISH[((day % 7) + 7) % 7], bg: "#1d3a34", fg: "#e8fff2" },
  ],
  firin: [
    { x: 2, y: -1.05, d: 8, text: () => "HAS FIRIN", bg: "#a8562a", fg: "#fff2d0" },
    { x: 2, y: 3.72, d: 3 * CH + 14, text: () => "SICAK", bg: "#241640", fg: "#ffd27a" },
  ],
};
export function plate(text: string, bg: string, fg: string): Pix {
  const w = wordWidth(text) + 8,
    g = new Pix(w + 2, LINE + 5),
    k = hex(bg);
  g.r(1, 1, w, LINE + 3, k).r(1, 1, w, 1, lt(k, 2)).r(1, LINE + 3, w, 1, dk(k, 1.6)).p(2, 2, hex("#ffc93f")).p(w - 1, 2, hex("#ffc93f"));
  write(g, 5, 2, text, hex(fg));
  return g.line(OUT);
}

/** The mat before a door: the word everyone looks for. */
export function mat(text: string, ink = "#3a1f6a"): Pix {
  const w = wordWidth(text) + 8,
    g = new Pix(w + 2, LINE + 4),
    m = hex("#ffc93f");
  g.r(1, 1, w, LINE + 2, m).r(1, 1, w, 1, lt(m, 2)).r(1, LINE + 2, w, 1, dk(m)).r(2, 2, w - 2, LINE, lt(m, 0.5));
  write(g, 5, 2, text, hex(ink));
  return g.line(OUT);
}
export const clear = CLEAR;
