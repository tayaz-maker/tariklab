import { hash, hashStr } from "../core/rng.ts";
import type { Building } from "../world/map.ts";
import { PAL } from "./palette.ts";
import { type Ctx, GY, TS, px, py, poly, poly3, box, rrect, ellipse, line, shade, rgba } from "./iso.ts";

// Procedural İstanbul blocks seen from above and a little in front: the roof (a flat roof with
// its water tanks, solar heaters and aerials, or a hipped tile roof), and below it the street
// front: shop windows and doors, the enamel sign that lights up as neon after dark, windows and
// balconies floor by floor. A room the player walks into loses its roof and is seen in plan.
/** The ground floor's height in pixels; the floors above are FLOOR_H each. */
export const GH = 24;
export const FLOOR_H = 13;

export type Win = { pts: number[]; shop: boolean; k: number };
/** A sign that glows after dark: its rectangle in world pixels and the colour of its light. */
export type Neon = { x: number; y: number; w: number; h: number; col: string };
export type Sprite = { canvas: HTMLCanvasElement; ox: number; oy: number; w: number; h: number; wins: Win[]; neon: Neon[]; lit: HTMLCanvasElement | null };

type Sign = { from: number; to: number; text: string; bg: string; fg: string };
type FaceSpec = { ground: string; upper: string[]; sign?: Sign; mural?: boolean; cross?: number };
export type Style = {
  wall: string;
  trim: string;
  shop: string;
  roof: "flat" | "tile";
  shutter?: string;
  fy?: FaceSpec;
  fx?: FaceSpec;
  chimney?: boolean;
};

export const STYLES: Record<string, Style> = {
  marti: {
    wall: "#dba54f", trim: "#f6eedb", shop: "#5a3f29", roof: "flat", shutter: "#3f7f78",
    fy: { ground: "rrrdrr", upper: ["wcwwcw", "wcwwcw", "bwwwwb"] },
    fx: { ground: "......", upper: ["......", ".w..w.", "wwwwww"], mural: true },
  },
  sahaf: {
    wall: "#5f8f8b", trim: "#f1e9d2", shop: "#23423d", roof: "tile",
    fy: { ground: "wdDww", upper: ["wwbww", "wwbww"], sign: { from: 2, to: 5, text: "SAHAF NURETTİN", bg: "#23423d", fg: "#f1e2b8" } },
    fx: { ground: "......", upper: ["w.ww.w", "w.ww.w"] },
  },
  bakkal: {
    wall: "#ebdcb6", trim: "#fbf5e6", shop: "#2f5d43", roof: "flat", shutter: "#2f5d43",
    fy: { ground: "dwwDww", upper: ["wbwwbw", "wwwwww"], sign: { from: 1, to: 6, text: "ÇARŞI BAKKALI", bg: "#2f5d43", fg: "#f6efd7" } },
    fx: { ground: "......", upper: ["w.ww.w", "w.ww.w"] },
  },
  balik: {
    wall: "#e2ebed", trim: "#ffffff", shop: "#274b6d", roof: "tile",
    fy: { ground: "oooo", upper: [], sign: { from: 0, to: 4, text: "KAPTAN'IN BALIKÇISI", bg: "#274b6d", fg: "#ffffff" } },
    fx: { ground: ".....", upper: [] },
  },
  lokanta: {
    wall: "#c96a4c", trim: "#f6ecd5", shop: "#6e2222", roof: "tile", chimney: true,
    fy: { ground: "dwwDwww", upper: ["wbwwwbw"], sign: { from: 1, to: 7, text: "RIHTIM LOKANTASI", bg: "#f3e8c9", fg: "#7a1f1f" } },
    fx: { ground: "......", upper: ["w.ww.w"] },
  },
  fener: {
    wall: "#d69c8e", trim: "#f8efe0", shop: "#2c3e5c", roof: "tile", shutter: "#7a4a52",
    fy: { ground: "wDdw", upper: ["wcwb", "wcww", "bwwb"], sign: { from: 0, to: 2, text: "TERZİ ARİF", bg: "#2c3e5c", fg: "#f3e6c4" } },
    fx: { ground: "r.rr.r", upper: ["w.ww.w", "w.ww.w", "wbwwbw"] },
  },
  kose: {
    wall: "#8fa3ac", trim: "#eef0ea", shop: "#3b4a52", roof: "flat",
    fy: { ground: "rrrrrr", upper: ["wwwwww", "wbwwbw", "wwwwww"] },
    fx: { ground: "......", upper: ["wwwwww", "wwwwww", "wwwwww"] },
  },
  eczane: {
    wall: "#a1b38d", trim: "#f7f4e8", shop: "#f4f1e6", roof: "flat",
    fy: { ground: "rrrrrr", upper: ["wwwwww", "wwwwww"] },
    fx: { ground: "wwDw", upper: ["wwww", "wbbw"], sign: { from: 0, to: 4, text: "DERMAN ECZANESİ", bg: "#f8f6ee", fg: "#b62828" }, cross: 3 },
  },
  cay: {
    wall: "#aa573d", trim: "#f3e4c6", shop: "#3a2a20", roof: "tile", chimney: true,
    fy: { ground: "rrrrrr", upper: ["wwwwww"] },
    fx: { ground: "dwwDww", upper: ["wbwwbw"], sign: { from: 1, to: 6, text: "KARABATAK ÇAY OCAĞI", bg: "#3a2a20", fg: "#f2dca3" } },
  },
  poyraz: {
    wall: "#e5cf89", trim: "#fbf6e3", shop: "#55752c", roof: "tile", shutter: "#55752c",
    fy: { ground: "r.rr.r", upper: ["wwwwww", "wbwwbw", "wwwwww"] },
    fx: { ground: "rrdDw", upper: ["wwcww", "wwcww", "bwwwb"], sign: { from: 3, to: 5, text: "TURŞUCU HİKMET", bg: "#55752c", fg: "#f6efd0" } },
  },
  // ---- Değirmenaltı ------------------------------------------------------------------
  pavyon: {
    wall: "#5a2f4a", trim: "#e8c35a", shop: "#2a1424", roof: "flat",
    fy: { ground: "wdDwww", upper: ["w.ww.w"], sign: { from: 0, to: 6, text: "★ YILDIZ PAVYON ★", bg: "#2a1424", fg: "#f6c94c" } },
    fx: { ground: "......", upper: ["......"] },
  },
  kahve: {
    wall: "#cdb38a", trim: "#f6efdc", shop: "#4a3524", roof: "tile", chimney: true,
    fy: { ground: "wwDww", upper: ["wbwbw", "wwwww"], sign: { from: 0, to: 5, text: "DEĞİRMEN KIRAATHANESİ", bg: "#4a3524", fg: "#f2dca3" } },
    fx: { ground: "......", upper: ["......", "......"] },
  },
  berber: {
    wall: "#9db7c4", trim: "#ffffff", shop: "#1f3f5c", roof: "flat", shutter: "#1f3f5c",
    fy: { ground: "wDdw", upper: ["wcww", "wbww"], sign: { from: 0, to: 3, text: "BERBER CEMİL", bg: "#ffffff", fg: "#b62828" } },
    fx: { ground: "r.rr.r", upper: ["w.ww.w", "w.ww.w"] },
  },
  nalbur: {
    wall: "#e0d2b0", trim: "#fbf6e6", shop: "#7a3b1f", roof: "tile",
    fy: { ground: "dwwDw", upper: ["wwbww"], sign: { from: 0, to: 5, text: "DEĞİRMEN NALBURİYE", bg: "#7a3b1f", fg: "#f6efd7" } },
    fx: { ground: "......", upper: ["......"] },
  },
  ruzgar: {
    wall: "#c7d0b8", trim: "#f7f4e8", shop: "#3f5a45", roof: "flat", shutter: "#3f5a45",
    fy: { ground: "rrdrr", upper: ["wcwcw", "wcwcw", "wbwbw", "wwwww"] },
    fx: { ground: "......", upper: ["......", "......", "w.ww.w", "w.ww.w"] },
  },
  tepe: {
    wall: "#e3b9a0", trim: "#fbf3e6", shop: "#7a4a52", roof: "tile", shutter: "#7a4a52",
    fy: { ground: "rdrrr", upper: ["wbwwb", "wwcww", "wwcww"] },
    fx: { ground: "r.rr.r", upper: ["w.ww.w", "w.ww.w", "wbwwbw"] },
  },
  karakol: {
    wall: "#e9e4d6", trim: "#ffffff", shop: "#1f3f7a", roof: "flat",
    fy: { ground: "rrDDrr", upper: ["wwwwww"], sign: { from: 1, to: 5, text: "POLİS MERKEZİ", bg: "#1f3f7a", fg: "#ffffff" } },
    fx: { ground: "r.r.r", upper: ["wwwww"] },
  },
  cami: {
    wall: "#e8e0cc", trim: "#fbf8ee", shop: "#5c7a6a", roof: "flat",
    fy: { ground: "r.rDDr.r", upper: ["w.wwww.w"], sign: { from: 2, to: 6, text: "DEĞİRMENALTI CAMİİ", bg: "#5c7a6a", fg: "#fbf8ee" } },
    fx: { ground: "r.r.r.r", upper: ["w.w.w.w"] },
  },
  // ---- Selvili ----------------------------------------------------------------------------
  firin: {
    wall: "#e7c98f", trim: "#fbf4e2", shop: "#6b3a1e", roof: "tile", chimney: true, shutter: "#6b3a1e",
    fy: { ground: "wwDw", upper: ["wbww", "wwww"], sign: { from: 0, to: 4, text: "HAS FIRIN", bg: "#6b3a1e", fg: "#f7e3b0" } },
    fx: { ground: "......", upper: ["......", "......"] },
  },
  hamam: {
    wall: "#d9cdb4", trim: "#f2ead8", shop: "#5d4b3a", roof: "flat",
    fy: { ground: "rDr.r.r", upper: [], sign: { from: 0, to: 4, text: "ÇİFTE HAMAM", bg: "#5d4b3a", fg: "#f2e2bd" } },
    fx: { ground: "r.rr.r", upper: [] },
  },
  muhtar: {
    wall: "#e6e2d4", trim: "#ffffff", shop: "#2b4a6b", roof: "flat",
    fy: { ground: "wwDw", upper: ["wwww"], sign: { from: 0, to: 4, text: "SELVİLİ MUHTARLIĞI", bg: "#2b4a6b", fg: "#ffffff" } },
    fx: { ground: "......", upper: ["......"] },
  },
  lale: {
    wall: "#e3a9a3", trim: "#fbf0ea", shop: "#7a3a46", roof: "flat", shutter: "#7a3a46",
    fy: { ground: "rrrdrr", upper: ["wcwwcw", "wcwwcw", "wbwwbw", "wwwwww"] },
    fx: { ground: "......", upper: ["......", "......", "w.ww.w", "w.ww.w"] },
  },
  selvi: {
    wall: "#9fb8a0", trim: "#f4f2e6", shop: "#2f4f3a", roof: "tile", shutter: "#2f4f3a",
    fy: { ground: "wDrdr", upper: ["wbwbw", "wwcww", "wwcww"], sign: { from: 0, to: 2, text: "KIRTASİYE", bg: "#f2c94c", fg: "#2f2a1f" } },
    fx: { ground: "......", upper: ["......", "w.ww.w", "w.ww.w"] },
  },
  cinar: {
    wall: "#d6c48f", trim: "#fbf6e3", shop: "#5a4a2a", roof: "flat",
    fy: { ground: "rrdrr", upper: ["wbwbw", "wwwww", "wcwcw"] },
    fx: { ground: "......", upper: ["......", "......", "......"] },
  },
  han: {
    wall: "#b9a58c", trim: "#efe6d4", shop: "#3e3328", roof: "flat",
    fy: { ground: "wwww", upper: ["wwww", "wwww", "wbbw", "wwww"], sign: { from: 0, to: 4, text: "YOKUŞ HAN", bg: "#3e3328", fg: "#efe2c0" } },
    fx: { ground: "rrrrrr", upper: ["wwwwww", "wwwwww", "wwwwww", "wwwwww"] },
  },
};

export type Awning = { bid: string; face: "x" | "y"; from: number; to: number; at: number; depth: number; z0: number; z1: number; c1: string; c2: string };
export const AWNINGS: Awning[] = [
  // Kept shallow on purpose: from this camera a deep awning would hide the whole shop front.
  { bid: "sahaf", face: "y", from: 18, to: 21, at: 9, depth: 0.42, z0: 31, z1: 25, c1: "#d9a441", c2: "#f6eed6" },
  { bid: "bakkal", face: "y", from: 22, to: 27, at: 9, depth: 0.42, z0: 31, z1: 25, c1: "#2f6b4a", c2: "#f6eed6" },
  { bid: "balik", face: "y", from: 27, to: 31, at: 8, depth: 0.42, z0: 31, z1: 25, c1: "#274b6d", c2: "#f4f6f6" },
  { bid: "lokanta", face: "y", from: 32, to: 38, at: 9, depth: 0.42, z0: 31, z1: 25, c1: "#8a2a2a", c2: "#f6eed6" },
  { bid: "fener", face: "y", from: 38, to: 40, at: 9, depth: 0.36, z0: 31, z1: 25, c1: "#2c3e5c", c2: "#f6eed6" },
  { bid: "cay", face: "x", from: 14, to: 19, at: 8, depth: 0.42, z0: 31, z1: 25, c1: "#b5351f", c2: "#f6eed6" },
  { bid: "poyraz", face: "x", from: 22, to: 24, at: 8, depth: 0.36, z0: 31, z1: 25, c1: "#55752c", c2: "#f6eed6" },
  { bid: "kahve", face: "y", from: 57, to: 62, at: 9, depth: 0.42, z0: 31, z1: 25, c1: "#6b4a2c", c2: "#f6eed6" },
  { bid: "berber", face: "y", from: 62, to: 64, at: 9, depth: 0.36, z0: 31, z1: 25, c1: "#b62828", c2: "#ffffff" },
  { bid: "nalbur", face: "y", from: 68, to: 73, at: 9, depth: 0.42, z0: 31, z1: 25, c1: "#7a3b1f", c2: "#f6eed6" },
  { bid: "pavyon", face: "y", from: 52, to: 54, at: 9, depth: 0.5, z0: 33, z1: 27, c1: "#7a1f4a", c2: "#2a1424" },
  { bid: "firin", face: "y", from: 85, to: 89, at: 9, depth: 0.42, z0: 31, z1: 25, c1: "#a8532a", c2: "#f6eed6" },
  { bid: "selvi", face: "y", from: 106, to: 108, at: 9, depth: 0.36, z0: 31, z1: 25, c1: "#d9a441", c2: "#f6eed6" },
  { bid: "han", face: "y", from: 116, to: 120, at: 9, depth: 0.42, z0: 31, z1: 25, c1: "#3e6b5a", c2: "#f6eed6" },
];

export function drawAwning(c: Ctx, a: Awning): void {
  const n = Math.round((a.to - a.from) * 4);
  for (let i = 0; i < n; i++) {
    const s0 = a.from + i / 4,
      s1 = a.from + (i + 1) / 4,
      col = i % 2 ? a.c2 : a.c1;
    if (a.face === "y") {
      poly3(c, [s0, a.at, a.z0, s1, a.at, a.z0, s1, a.at + a.depth, a.z1, s0, a.at + a.depth, a.z1], col);
      poly3(c, [s0, a.at + a.depth, a.z1, s1, a.at + a.depth, a.z1, s1, a.at + a.depth, a.z1 - 3, s0, a.at + a.depth, a.z1 - 3], shade(col, -0.15));
    } else {
      poly3(c, [a.at, s0, a.z0, a.at, s1, a.z0, a.at + a.depth, s1, a.z1, a.at + a.depth, s0, a.z1], shade(col, -0.08));
      poly3(c, [a.at + a.depth, s0, a.z1, a.at + a.depth, s1, a.z1, a.at + a.depth, s1, a.z1 - 3, a.at + a.depth, s0, a.z1 - 3], shade(col, -0.24));
    }
  }
}

/** How tall a block stands, in pixels. */
export const heightOf = (b: Building): number => GH + (b.floors - 1) * FLOOR_H + 5;

function fitText(c: Ctx, text: string, cx: number, cy: number, maxW: number, size: number, col: string): void {
  c.font = `700 ${size}px "Trebuchet MS","Segoe UI",Verdana,sans-serif`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  const w = c.measureText(text).width;
  c.save();
  c.translate(cx, cy);
  if (w > maxW) c.scale(maxW / w, 1);
  c.fillStyle = col;
  c.fillText(text, 0, 0.5);
  c.restore();
}

// snow lying on the roofs (0..1)
let ROOF_SNOW = 0;
export const setRoofSnow = (v: number): void => void (ROOF_SNOW = v);

/** A neon colour for a sign: its lettering, made brighter and more saturated. */
function neonOf(fg: string, bg: string): string {
  const [r, g, b] = [fg, bg].map((h) => parseInt(h.slice(1), 16)).map((n) => [(n >> 16) & 255, (n >> 8) & 255, n & 255])[0];
  // white or cream lettering reads as the board's own colour lit from inside
  const pale = r > 200 && g > 190 && b > 160;
  if (pale) {
    const n = parseInt(bg.slice(1), 16);
    const q = [(n >> 16) & 255, (n >> 8) & 255, n & 255],
      m = Math.max(...q, 1);
    return `#${q.map((v) => Math.round(110 + (v / m) * 145).toString(16).padStart(2, "0")).join("")}`;
  }
  const m = Math.max(r, g, b, 1);
  return `#${[r, g, b].map((v) => Math.round(90 + (v / m) * 165).toString(16).padStart(2, "0")).join("")}`;
}

/** The street front: the +y face, from the pavement up to the eaves. Draws in world pixels. */
function paintFront(c: Ctx, b: Building, st: Style, wins: Win[], neon: Neon[], lit: Ctx, seed: number): void {
  const fs = st.fy,
    X0 = px(b.x0),
    base = py(0, b.y1),
    Ht = heightOf(b),
    n = b.x1 - b.x0;
  const R = (x: number, z: number, w: number, h: number, col: string) => {
    c.fillStyle = col;
    c.fillRect(x, base - z - h, w, h);
  };
  // plaster, a plinth, a cornice under the eaves and a string course over the shops
  R(X0, 0, n * TS, Ht, st.wall);
  R(X0, 0, n * TS, 3, shade(st.wall, -0.35));
  R(X0, Ht - 3, n * TS, 3, shade(st.trim, -0.08));
  R(X0, Ht - 4, n * TS, 1, "rgba(0,0,0,0.25)");
  R(X0, GH, n * TS, 2, st.trim);
  // plaster is never one flat colour
  for (let i = 0; i < n * 9; i++) {
    const gx = X0 + hash(seed, i, 1) * n * TS,
      gz = hash(seed, i, 2) * Ht,
      v = hash(seed, i, 3);
    R(gx, gz, 1 + v * 2, 1, v > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(10,8,14,0.08)");
  }
  if (!fs) return;
  const ground = fs.ground,
    cw = TS;
  for (let i = 0; i < n; i++) {
    const code = ground[i] ?? ".",
      u = X0 + i * cw;
    if (code === "r" || code === "o") {
      // a shop window, or the fishmonger's open counter
      R(u + 3, 3, cw - 6, GH - 7, st.shop);
      R(u + 5, 5, cw - 10, GH - 11, code === "o" ? "#c9d6dc" : PAL.glass);
      if (code === "o") for (let k = 0; k < 5; k++) R(u + 7 + k * 5.5, 7, 4, 2, ["#9fb6c2", "#c9a45c", "#8fa6b8", "#d9d4c8", "#a9b9c4"][k]);
      else R(u + 5, GH - 8, cw - 10, 2, rgba(PAL.glassHi, 0.5));
      wins.push({ pts: [u + 5, base - (GH - 6), u + cw - 5, base - (GH - 6), u + cw - 5, base - 5, u + 5, base - 5], shop: true, k: i });
    } else if (code === "d" || code === "D") {
      // a street door: panelled wood for the flats, glass for a shop
      R(u + 11, 0, cw - 22, GH - 4, shade(st.trim, -0.15));
      R(u + 13, 0, cw - 26, GH - 6, code === "D" ? PAL.glass : shade(st.shop, -0.1));
      if (code === "D") {
        R(u + 13, GH - 9, cw - 26, 2, rgba(PAL.glassHi, 0.5));
        wins.push({ pts: [u + 13, base - (GH - 6), u + cw - 13, base - (GH - 6), u + cw - 13, base, u + 13, base], shop: true, k: 100 + i });
      } else {
        R(u + cw / 2 - 0.5, 0, 1, GH - 6, "rgba(0,0,0,0.3)");
        R(u + cw / 2 + 3, 9, 1.5, 1.5, "#d9b44a");
      }
    } else if (code === "w") {
      R(u + 9, 8, cw - 18, 11, st.trim);
      R(u + 10, 9, cw - 20, 9, PAL.glass);
      wins.push({ pts: [u + 10, base - 18, u + cw - 10, base - 18, u + cw - 10, base - 9, u + 10, base - 9], shop: false, k: 200 + i });
      if (st.shutter) {
        R(u + 6, 8, 3, 11, st.shutter);
        R(u + cw - 9, 8, 3, 11, st.shutter);
      }
    }
  }
  // the floors above: windows, balconies and the closed bays called cumba
  fs.upper.forEach((row, f) => {
    const z0 = GH + 2 + f * FLOOR_H;
    for (let i = 0; i < n; i++) {
      const code = row[i] ?? ".",
        u = X0 + i * cw;
      if (code === ".") continue;
      const bay = code === "c";
      if (bay) R(u + 6, z0, cw - 12, FLOOR_H - 1, shade(st.wall, 0.08));
      R(u + 11, z0 + 2, cw - 22, FLOOR_H - 5, st.trim);
      R(u + 12, z0 + 3, cw - 24, FLOOR_H - 7, PAL.glass);
      R(u + 12, z0 + FLOOR_H - 6, cw - 24, 1, rgba(PAL.glassHi, 0.45));
      if (hash(seed, i, f + 40) > 0.6) R(u + 12, z0 + 3, cw - 24, 3, rgba(hash(seed, i, f + 41) > 0.5 ? "#f4ead2" : "#dfe9ee", 0.55));
      wins.push({ pts: [u + 12, base - (z0 + FLOOR_H - 4), u + cw - 12, base - (z0 + FLOOR_H - 4), u + cw - 12, base - (z0 + 3), u + 12, base - (z0 + 3)], shop: false, k: 300 + f * 50 + i });
      if (st.shutter && !bay) {
        R(u + 8, z0 + 2, 3, FLOOR_H - 5, st.shutter);
        R(u + cw - 11, z0 + 2, 3, FLOOR_H - 5, st.shutter);
      }
      if (code === "b") {
        // an iron balcony: a slab and railings, a pot of geraniums now and then
        R(u + 6, z0, cw - 12, 2, shade(st.trim, -0.2));
        for (let k = 0; k <= 7; k++) R(u + 7 + k * ((cw - 15) / 7), z0 + 2, 1, 4, PAL.iron);
        R(u + 6, z0 + 6, cw - 12, 1, PAL.iron);
        if (hash(seed, i, f + 60) > 0.5) {
          R(u + 9, z0 + 2, 3, 2, "#a8603c");
          R(u + 8.5, z0 + 4, 4, 2, PAL.leaf[2]);
          R(u + 10, z0 + 5, 1.5, 1.5, "#d9566e");
        }
      }
    }
  });
  // the enamel sign over the shops: a painted board by day, lit tubes after dark
  if (fs.sign) {
    const s = fs.sign,
      a = X0 + s.from * cw + 2,
      w = (s.to - s.from) * cw - 4,
      z = GH + 6,
      h = 10;
    R(a - 1, z - 1, w + 2, h + 2, shade(s.bg, -0.4));
    R(a, z, w, h, s.bg);
    fitText(c, s.text, a + w / 2, base - z - h / 2, w - 6, 8, s.fg);
    const col = neonOf(s.fg, s.bg);
    neon.push({ x: a, y: base - z - h, w, h, col });
    lit.save();
    lit.shadowColor = col;
    lit.shadowBlur = 8;
    lit.strokeStyle = col;
    lit.lineWidth = 1.5;
    lit.strokeRect(a + 0.5, base - z - h + 0.5, w - 1, h - 1);
    fitText(lit, s.text, a + w / 2, base - z - h / 2, w - 6, 8, "#ffffff");
    lit.globalCompositeOperation = "source-atop";
    lit.fillStyle = col;
    lit.globalAlpha = 0.55;
    lit.fillRect(a, base - z - h, w, h);
    lit.restore();
  }
  // the green cross of a chemist's, lit day and night
  if (fs.cross !== undefined) {
    const cx = X0 + n * cw - 10,
      cz = GH + 10;
    for (const g of [c, lit]) {
      g.fillStyle = "#3ddc84";
      g.fillRect(cx - 1.5, base - cz - 5, 3, 10);
      g.fillRect(cx - 5, base - cz - 1.5, 10, 3);
    }
    neon.push({ x: cx - 5, y: base - cz - 5, w: 10, h: 10, col: "#3ddc84" });
    wins.push({ pts: [cx - 1.5, base - cz - 5, cx + 1.5, base - cz - 5, cx + 1.5, base - cz + 5, cx - 1.5, base - cz + 5], shop: true, k: 900 });
  }
}

/** A sign for a shop that faces along the street rather than towards the camera: a board on the roof, lit at night. */
function paintRoofSign(c: Ctx, b: Building, s: { text: string; bg: string; fg: string }, neon: Neon[], lit: Ctx, cross: boolean): void {
  const Ht = heightOf(b),
    w = Math.min((b.x1 - b.x0) * TS - 10, 18 + s.text.length * 5.2),
    x = px(b.x1) - w - 4,
    yb = py(0, b.y0 + (b.y1 - b.y0) * 0.55) - Ht,
    h = 11;
  for (const lx of [x + 4, x + w - 5]) {
    c.fillStyle = PAL.iron;
    c.fillRect(lx, yb - 6, 1.5, 7);
  }
  c.fillStyle = shade(s.bg, -0.45);
  c.fillRect(x - 1, yb - 6 - h - 1, w + 2, h + 2);
  c.fillStyle = s.bg;
  c.fillRect(x, yb - 6 - h, w, h);
  fitText(c, s.text, x + w / 2, yb - 6 - h / 2, w - 6, 7, s.fg);
  const col = neonOf(s.fg, s.bg);
  neon.push({ x, y: yb - 6 - h, w, h, col });
  lit.save();
  lit.shadowColor = col;
  lit.shadowBlur = 7;
  lit.strokeStyle = col;
  lit.strokeRect(x + 0.5, yb - 6 - h + 0.5, w - 1, h - 1);
  fitText(lit, s.text, x + w / 2, yb - 6 - h / 2, w - 6, 7, "#ffffff");
  lit.globalCompositeOperation = "source-atop";
  lit.globalAlpha = 0.55;
  lit.fillStyle = col;
  lit.fillRect(x, yb - 6 - h, w, h);
  lit.restore();
  if (cross) {
    // the chemist's green cross beside the board, lit day and night
    const cx = x - 9,
      cy = yb - 6 - h / 2;
    for (const g of [c, lit]) {
      g.fillStyle = "#3ddc84";
      g.fillRect(cx - 1.5, cy - 5, 3, 10);
      g.fillRect(cx - 5, cy - 1.5, 10, 3);
    }
    neon.push({ x: cx - 5, y: cy - 5, w: 10, h: 10, col: "#3ddc84" });
  }
}

/** Where a tiled roof's chimney stands, and how high its top is: for the smoke. */
export function chimneyTop(b: Building): [number, number, number] | null {
  const st = STYLES[b.id];
  if (!st?.chimney || st.roof !== "tile") return null;
  const rise = 9 + Math.min(10, (b.y1 - b.y0) * 1.6);
  return [b.x0 + (b.x1 - b.x0) * 0.72, (b.y0 + b.y1) / 2 - 0.2, heightOf(b) + rise + 12];
}

/** The roof, seen from above: hipped tiles, or a flat roof with what every İstanbul roof collects. */
function paintRoof(c: Ctx, b: Building, st: Style, seed: number): void {
  const z = heightOf(b),
    { x0, y0, x1, y1 } = b,
    snow = ROOF_SNOW;
  if (st.roof === "tile") {
    // hipped: two long slopes to a ridge along x, two short hips at the ends
    const rise = 9 + Math.min(10, (y1 - y0) * 1.6),
      e = 0.12,
      ym = (y0 + y1) / 2,
      inset = Math.min((x1 - x0) * 0.3, (y1 - y0) * 0.5);
    const tile = st.wall === "#aa573d" ? "#8f3f2c" : PAL.roofTile;
    poly3(c, [x0 - e, y0 - e, z, x1 + e, y0 - e, z, x1 - inset, ym, z + rise, x0 + inset, ym, z + rise], shade(tile, -0.28)); // the back slope
    poly3(c, [x0 - e, y0 - e, z, x0 + inset, ym, z + rise, x0 - e, y1 + e, z], shade(tile, -0.12));
    poly3(c, [x1 + e, y0 - e, z, x1 + e, y1 + e, z, x1 - inset, ym, z + rise], shade(tile, -0.18));
    poly3(c, [x0 - e, y1 + e, z, x0 + inset, ym, z + rise, x1 - inset, ym, z + rise, x1 + e, y1 + e, z], tile); // the front slope, in the light
    // courses of tiles on the front slope, each a shade of its own
    const rows = 7;
    for (let r = 0; r < rows; r++) {
      const k0 = r / rows,
        k1 = (r + 1) / rows,
        yy0 = y1 + e + (ym - y1 - e) * k0,
        yy1 = y1 + e + (ym - y1 - e) * k1,
        zz0 = z + rise * k0,
        zz1 = z + rise * k1,
        xa0 = x0 - e + (x0 + inset - x0 + e) * k0,
        xb0 = x1 + e - (x1 + e - x1 + inset) * k0,
        xa1 = x0 - e + (x0 + inset - x0 + e) * k1,
        xb1 = x1 + e - (x1 + e - x1 + inset) * k1;
      poly3(c, [xa0, yy0, zz0, xb0, yy0, zz0, xb1, yy1, zz1, xa1, yy1, zz1], shade(tile, (hash(seed, r, 3) - 0.5) * 0.12 + (r % 2 ? 0.03 : -0.02)));
      poly3(c, [xa1, yy1, zz1 - 0.6, xb1, yy1, zz1 - 0.6], undefined, "rgba(40,10,6,0.35)", 0.8);
      for (let q = xa0 + 0.25; q < xb0; q += 0.25) poly3(c, [q, yy0, zz0, q + (k1 - k0) * 0.1, yy1, zz1], undefined, "rgba(40,10,6,0.18)", 0.5);
    }
    poly3(c, [x0 + inset, ym, z + rise, x1 - inset, ym, z + rise], undefined, shade(tile, 0.25), 1.6);
    if (st.chimney) {
      const cx = x0 + (x1 - x0) * 0.72,
        cy = ym - 0.2;
      box(c, cx - 0.18, cy - 0.15, cx + 0.18, cy + 0.15, z + rise - 4, z + rise + 10, shade(st.wall, -0.1));
      box(c, cx - 0.22, cy - 0.19, cx + 0.22, cy + 0.19, z + rise + 10, z + rise + 12, shade(st.trim, -0.2));
    }
    if (snow > 0.02) {
      poly3(c, [x0 - e, y1 + e, z, x0 + inset, ym, z + rise, x1 - inset, ym, z + rise, x1 + e, y1 + e, z], `rgba(240,244,250,${0.82 * snow})`);
      poly3(c, [x0 - e, y0 - e, z, x1 + e, y0 - e, z, x1 - inset, ym, z + rise, x0 + inset, ym, z + rise], `rgba(200,210,226,${0.7 * snow})`);
    }
    return;
  }
  // flat roof: a parapet round a tarred membrane, and the clutter of a lived-in roof
  const membrane = ["#4a4350", "#3f4450", "#454a4a", "#4c4440", "#3e3a48"][Math.floor(hash(seed, 31) * 5)];
  const i = 0.16;
  poly3(c, [x0, y0, z, x1, y0, z, x1, y1, z, x0, y1, z], shade(st.trim, -0.32));
  poly3(c, [x0 + i, y0 + i, z, x1 - i, y0 + i, z, x1 - i, y1 - i, z, x0 + i, y1 - i, z], membrane);
  poly3(c, [x0 + i, y0 + i, z, x1 - i, y0 + i, z, x1 - i, y0 + i + 0.18, z, x0 + i, y0 + i + 0.18, z], "rgba(0,0,0,0.28)");
  for (let u = x0 + 1.3; u < x1 - i; u += 1.3) poly3(c, [u, y0 + i, z, u, y1 - i, z], undefined, "rgba(0,0,0,0.18)", 0.7);
  const W0 = x1 - x0,
    D0 = y1 - y0,
    at = (k: number, a: number, b2: number) => [x0 + 0.6 + hash(seed, k, a) * (W0 - 1.6), y0 + 0.6 + hash(seed, k, b2) * (D0 - 1.6)];
  // a water tank on legs, a solar heater with its tank, an air-conditioner or two, an aerial, a dish
  {
    const [tx, ty] = at(1, 2, 3);
    box(c, tx, ty, tx + 0.7, ty + 0.5, z, z + 4, "#55585e");
    box(c, tx + 0.05, ty + 0.05, tx + 0.65, ty + 0.45, z + 4, z + 13, ["#e6e2d6", "#5b7f9a", "#c9c2b0"][Math.floor(hash(seed, 4) * 3)]);
  }
  if (hash(seed, 5) > 0.3) {
    const [sx, sy] = at(2, 6, 7);
    poly3(c, [sx, sy, z + 2, sx + 1.2, sy, z + 2, sx + 1.2, sy + 0.7, z + 8, sx, sy + 0.7, z + 8], "#1d3550", "#9aa7b4", 0.6);
    for (let k = 1; k < 4; k++) poly3(c, [sx + k * 0.3, sy, z + 2, sx + k * 0.3, sy + 0.7, z + 8], undefined, "#7c8b99", 0.5);
    box(c, sx + 0.1, sy - 0.32, sx + 1.1, sy - 0.02, z + 8, z + 13, "#e9e7e0");
  }
  for (let k = 0; k < 1 + Math.floor(hash(seed, 8) * 2); k++) {
    const [ax, ay] = at(3 + k, 9, 10);
    box(c, ax, ay, ax + 0.45, ay + 0.3, z, z + 5, "#c7cbd0");
    ellipse(c, px(ax + 0.22), py(0, ay + 0.3, z + 2.5), 1.6, 1.6, "#6b7178");
  }
  {
    const [ax, ay] = at(6, 11, 12);
    line(c, px(ax), py(0, ay, z), px(ax), py(0, ay, z + 22), PAL.iron, 1);
    for (let k = 0; k < 3; k++) line(c, px(ax) - 6 + k, py(0, ay, z + 14 + k * 3), px(ax) + 6 - k, py(0, ay, z + 14 + k * 3), PAL.iron, 0.8);
  }
  if (hash(seed, 13) > 0.5) {
    const [dx, dy] = at(7, 14, 15);
    ellipse(c, px(dx), py(0, dy, z + 6), 4.5, 3.6, "#d9dcde", "#8a9096");
  }
  if (snow > 0.02) poly3(c, [x0 + i, y0 + i, z + 0.5, x1 - i, y0 + i, z + 0.5, x1 - i, y1 - i, z + 0.5, x0 + i, y1 - i, z + 0.5], `rgba(238,242,248,${0.8 * snow})`);
}

/** Small boards that stick out from the wall so a shop can be read from along the street, each with a bracket lamp. */
function paintHangs(c: Ctx, b: Building, wins: Win[], neon: Neon[], lit: Ctx): void {
  for (const h of HANGS[b.id] ?? []) {
    if (h.face !== "y") continue;
    const z0 = GH + 6,
      z1 = GH + 15,
      X = px(h.at),
      Y = py(0, b.y1) + 5;
    line(c, X, Y - z1 - 2, X, Y - z0 + 2, PAL.iron, 1);
    const w = Math.max(18, h.text.length * 4.6);
    for (const g of [c]) {
      g.fillStyle = shade(h.bg, -0.4);
      g.fillRect(X - w / 2 - 1, Y - z1 - 1, w + 2, z1 - z0 + 2);
      g.fillStyle = h.bg;
      g.fillRect(X - w / 2, Y - z1, w, z1 - z0);
    }
    fitText(c, h.text, X, Y - (z0 + z1) / 2, w - 3, 6, h.fg);
    const col = neonOf(h.fg, h.bg);
    neon.push({ x: X - w / 2, y: Y - z1, w, h: z1 - z0, col });
    lit.save();
    lit.shadowColor = col;
    lit.shadowBlur = 5;
    lit.strokeStyle = col;
    lit.strokeRect(X - w / 2 + 0.5, Y - z1 + 0.5, w - 1, z1 - z0 - 1);
    fitText(lit, h.text, X, Y - (z0 + z1) / 2, w - 3, 6, "#ffffff");
    lit.restore();
    wins.push({ pts: [X - 1.5, Y - z0 + 1, X + 1.5, Y - z0 + 1, X + 1.5, Y - z0 + 4, X - 1.5, Y - z0 + 4], shop: true, k: 950 });
  }
}

export function paintBuilding(b: Building, st: Style, rs: number, haze = 0): Sprite {
  const Ht = heightOf(b),
    ox = px(b.x0) - 8,
    oy = py(0, b.y0) - Ht - 34,
    w = px(b.x1) + 8 - ox,
    h = py(0, b.y1) + 12 - oy;
  const make = () => {
    const k = document.createElement("canvas");
    k.width = Math.ceil(w * rs);
    k.height = Math.ceil(h * rs);
    const g = k.getContext("2d")!;
    g.setTransform(rs, 0, 0, rs, -ox * rs, -oy * rs);
    return [k, g] as const;
  };
  const [canvas, c] = make(),
    [litCanvas, lit] = make();
  const wins: Win[] = [],
    neon: Neon[] = [],
    seed = hashStr(b.id);
  paintFront(c, b, st, wins, neon, lit, seed);
  paintRoof(c, b, st, seed);
  const side = st.fx?.sign;
  if (side && !st.fy?.sign) paintRoofSign(c, b, side, neon, lit, st.fx?.cross !== undefined);
  paintHangs(c, b, wins, neon, lit);
  // soot and damp rising from the street, sun on the top
  c.globalCompositeOperation = "source-atop";
  const age = c.createLinearGradient(0, py(0, b.y1) - Ht, 0, py(0, b.y1));
  age.addColorStop(0, "rgba(255,238,205,0.05)");
  age.addColorStop(0.6, "rgba(20,14,24,0)");
  age.addColorStop(1, "rgba(20,14,24,0.3)");
  c.fillStyle = age;
  c.fillRect(ox, py(0, b.y1) - Ht, w, Ht);
  if (haze) {
    c.fillStyle = `rgba(40,44,70,${haze})`;
    c.fillRect(ox, oy, w, h);
  }
  c.globalCompositeOperation = "source-over";
  return { canvas, ox, oy, w, h, wins, neon, lit: neon.length ? litCanvas : null };
}

type Hang = { face: "x" | "y"; at: number; text: string; bg: string; fg: string };
const HANGS: Record<string, Hang[]> = {
  sahaf: [{ face: "y", at: 18.05, text: "KİTAP", bg: "#23423d", fg: "#f1e2b8" }, { face: "y", at: 16.6, text: "PASAJ", bg: "#7a5a1e", fg: "#fff3cf" }, { face: "y", at: 20.6, text: "BANKA", bg: "#1f4f8f", fg: "#ffffff" }],
  bakkal: [{ face: "y", at: 21.95, text: "BAKKAL", bg: "#2f5d43", fg: "#f6efd7" }],
  balik: [{ face: "y", at: 30.9, text: "BALIK", bg: "#274b6d", fg: "#ffffff" }],
  lokanta: [{ face: "y", at: 31.95, text: "LOKANTA", bg: "#7a1f1f", fg: "#f3e8c9" }],
  fener: [{ face: "y", at: 40.95, text: "TERZİ", bg: "#2c3e5c", fg: "#f3e6c4" }],
  cay: [{ face: "x", at: 13.95, text: "ÇAY", bg: "#3a2a20", fg: "#f2dca3" }],
  poyraz: [{ face: "x", at: 21.9, text: "TURŞU", bg: "#55752c", fg: "#f6efd0" }],
};

/** A plain block for the city beyond the playable slice. */
export function backdropStyle(seed: number, w: number, d: number, floors: number): Style {
  const walls = ["#d2b98f", "#c59a7e", "#a9b8b2", "#d0a08c", "#c2bb98", "#9fb0bb", "#dcc89a", "#b9a7b4", "#c8cfc0"];
  const row = (n: number, f: number) => Array.from({ length: n }, (_, i) => (hash(seed, i, f) > 0.8 ? "b" : hash(seed, i, f + 50) > 0.92 ? "." : "w")).join("");
  const upper = (n: number) => Array.from({ length: floors - 1 }, (_, f) => row(n, f));
  return {
    wall: walls[Math.floor(hash(seed, 3) * walls.length)], trim: "#ece6d6", shop: "#4a4f55", roof: hash(seed, 4) > 0.42 ? "tile" : "flat",
    shutter: hash(seed, 6) > 0.5 ? ["#3f7f78", "#7a4a52", "#55752c", "#2f4b6e"][Math.floor(hash(seed, 7) * 4)] : undefined,
    fy: { ground: "r".repeat(w), upper: upper(w) },
    fx: { ground: "r".repeat(d), upper: upper(d) },
  };
}

// ---- rooms in plan ------------------------------------------------------------------------
export const FLOORS: Record<string, [string, string]> = {
  cay: ["#e9dfc8", "#3d3a36"],
  bakkal: ["#cfcabb", "#bdb7a6"],
  lokanta: ["#d9b08a", "#f0e2c4"],
  marti: ["#b98a5a", "#a97b4d"],
  fener: ["#c9a877", "#b99666"],
  poyraz: ["#a8825c", "#98724e"],
  firin: ["#c99e6e", "#b88c5c"],
  lale: ["#cfae86", "#bf9e76"],
};
export const WALLS: Record<string, [string, string]> = {
  cay: ["#e8d6ae", "#7a4a34"],
  bakkal: ["#eee6d2", "#8fa98f"],
  lokanta: ["#f2efe6", "#3d7393"],
  marti: ["#d9cdb6", "#b8a98c"],
  fener: ["#dfe6ea", "#8fb0c4"],
  poyraz: ["#e6dcc0", "#8fa98f"],
  firin: ["#f1e4c6", "#a8532a"],
  lale: ["#f2e6e2", "#c98d86"],
};

/** Signs that used to hang on the walls, now on boards and plates inside the room where they can be read from above. */
const ROOM_SIGNS: Record<string, { x: number; y: number; w: number; lines: [string, string][]; bg: string; z: number }[]> = {
  cay: [{ x: 3.8, y: 13.3, w: 1.5, lines: [["DEMLİ", "#7a1f1f"], ["ÇAY", "#7a1f1f"]], bg: "#f1e2b8", z: 4 }],
  lokanta: [{ x: 36.6, y: 3.35, w: 1.9, lines: [["GÜNÜN YEMEĞİ", "#f6efdc"], ["Kuru fasulye · Pilav", "#f0c24b"], ["Mercimek çorbası", "#f6efdc"]], bg: "#2a2f33", z: 4 }],
  bakkal: [
    { x: 25.1, y: 6.2, w: 1.6, lines: [["TAZE YUMURTA", "#2f5d43"]], bg: "#f6efdc", z: 16 },
    { x: 22.3, y: 7.4, w: 2.2, lines: [["Bugün peşin,", "#7a1f1f"], ["yarın veresiye", "#7a1f1f"]], bg: "#f6efdc", z: 16 },
  ],
};

/** A room seen from above once its roof has lifted: the floor, the walls drawn as a thick line with the door left open, the windows in them. */
export function drawInterior(c: Ctx, b: Building): void {
  const [f0, f1] = FLOORS[b.id],
    [w0, w1] = WALLS[b.id];
  const st = STYLES[b.id];
  const home = !["cay", "lokanta", "bakkal", "firin"].includes(b.id);
  for (let y = b.y0; y < b.y1; y++)
    for (let x = b.x0; x < b.x1; x++) {
      if (home) {
        // a flat: wooden boards
        poly(c, [px(x), py(0, y), px(x + 1), py(0, y), px(x + 1), py(0, y + 1), px(x), py(0, y + 1)], shade(f0, (hash(x, y, 9) - 0.5) * 0.08));
        for (let k = 1; k < 4; k++) line(c, px(x), py(0, y + k / 4), px(x + 1), py(0, y + k / 4), "rgba(60,36,20,0.25)", 0.7);
        line(c, px(x + (y % 2 ? 0.5 : 0.25)), py(0, y), px(x + (y % 2 ? 0.5 : 0.25)), py(0, y + 0.5), "rgba(60,36,20,0.2)", 0.6);
      } else
        for (let j = 0; j < 2; j++)
          for (let i = 0; i < 2; i++) {
            const u = x + i / 2,
              v = y + j / 2;
            poly(c, [px(u), py(0, v), px(u + 0.5), py(0, v), px(u + 0.5), py(0, v + 0.5), px(u), py(0, v + 0.5)], (i + j) % 2 ? f0 : f1);
          }
    }
  // the walls: a thick band on every side, open at the door, with windows where the street front has them
  const T0 = 0.14,
    wall = shade(w1, -0.25),
    d = b.door!;
  const band = (ax: number, ay: number, bx: number, by: number) => poly(c, [px(ax), py(0, ay), px(bx), py(0, ay), px(bx), py(0, by), px(ax), py(0, by)], wall, "rgba(10,8,14,0.6)", 0.8);
  const gaps = (a: number, e: number, door: number | null): [number, number][] => (door !== null && door >= a && door < e ? [[a, door + 0.1], [door + 0.9, e]] : [[a, e]]);
  band(b.x0, b.y0, b.x1, b.y0 + T0);
  for (const [a, e] of gaps(b.x0, b.x1, d.out[1] === b.y1 ? d.out[0] : null)) band(a, b.y1 - T0, e, b.y1);
  band(b.x0, b.y0, b.x0 + T0, b.y1);
  for (const [a, e] of gaps(b.y0, b.y1, d.out[0] === b.x1 ? d.out[1] : null)) band(b.x1 - T0, a, b.x1, e);
  // windows in the street wall
  const g = st?.fy?.ground ?? "";
  for (let i = 0; i < b.x1 - b.x0; i++)
    if ("rwo".includes(g[i] ?? ".")) poly(c, [px(b.x0 + i + 0.2), py(0, b.y1 - T0 + 0.03), px(b.x0 + i + 0.8), py(0, b.y1 - T0 + 0.03), px(b.x0 + i + 0.8), py(0, b.y1 - 0.03), px(b.x0 + i + 0.2), py(0, b.y1 - 0.03)], "#9fd3e6");
  // a skirting of the wall colour inside, so the room reads as painted
  poly(c, [px(b.x0 + T0), py(0, b.y0 + T0), px(b.x1 - T0), py(0, b.y0 + T0), px(b.x1 - T0), py(0, b.y0 + T0 + 0.08), px(b.x0 + T0), py(0, b.y0 + T0 + 0.08)], w0);
  // the door: a threshold and the leaf swung open
  const [dx, dy] = d.out[1] === b.y1 ? [d.out[0], b.y1] : [b.x1, d.out[1]];
  if (d.out[1] === b.y1) {
    poly(c, [px(dx + 0.1), py(0, dy - T0), px(dx + 0.9), py(0, dy - T0), px(dx + 0.9), py(0, dy), px(dx + 0.1), py(0, dy)], "#8a6b48");
    line(c, px(dx + 0.1), py(0, dy - T0), px(dx + 0.1), py(0, dy - 0.75), PAL.woodDark, 2);
  } else {
    poly(c, [px(dx - T0), py(0, dy + 0.1), px(dx), py(0, dy + 0.1), px(dx), py(0, dy + 0.9), px(dx - T0), py(0, dy + 0.9)], "#8a6b48");
    line(c, px(dx - T0), py(0, dy + 0.1), px(dx - 0.8), py(0, dy + 0.1), PAL.woodDark, 2);
  }
}

/** The boards and plates inside a room. Drawn with the room's furniture. */
export function drawRoomSigns(c: Ctx, id: string): void {
  for (const s of ROOM_SIGNS[id] ?? []) {
    const lines = s.lines,
      hgt = 5 + lines.length * 6.5,
      X = px(s.x),
      Y = py(0, s.y);
    if (s.z < 10) for (const lx of [X + 3, X + s.w * TS - 4]) line(c, lx, Y, lx, Y - s.z - 2, PAL.woodDark, 1.6);
    rrect(c, X - 1, Y - s.z - hgt - 1, s.w * TS + 2, hgt + 2, 1.5, shade(s.bg, -0.45));
    rrect(c, X, Y - s.z - hgt, s.w * TS, hgt, 1, s.bg);
    lines.forEach(([text, col], i) => fitText(c, text, X + (s.w * TS) / 2, Y - s.z - hgt + 6 + i * 6.5, s.w * TS - 5, 5.4, col));
  }
}

/** A thin line of the depth a tile is seen at: what the renderer offsets a ground-level ellipse by. */
export const GROUND_Y = GY;
