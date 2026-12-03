import { hash, hashStr } from "../core/rng.ts";
import type { Building } from "../world/map.ts";
import { PAL } from "./palette.ts";
import { type Ctx, NULL_CTX, capturing, px, py, poly, poly3, box, rrect, ellipse, line, shade, mix, rgba } from "./iso.ts";

// Procedural İstanbul apartment blocks: plaster façades, shop fronts with enamel signs,
// bay windows, iron balconies, flat roofs with water tanks or hipped tile roofs.
export const GH = 42; // ground-floor height in pixels
export const FH = 32; // upper-floor height
export const IH = 52; // interior wall height in the cut-away view

export type Win = { pts: number[]; shop: boolean; k: number };
export type Sprite = { canvas: HTMLCanvasElement; ox: number; oy: number; w: number; h: number; wins: Win[] };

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

export const heightOf = (b: Building): number => GH + (b.floors - 1) * FH + 6;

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

/** Set while a façade is painted flat, as a texture for the 3D renderer, instead of sheared into the isometric view. */
let flatFace = false;

/** One façade as a flat texture, with its window panes as rectangles in the same pixels. */
export function faceTexture(b: Building, st: Style, which: "x" | "y", rs: number): { canvas: HTMLCanvasElement; wins: Win[]; w: number; h: number } | null {
  if (!(which === "y" ? st.fy : st.fx)) return null;
  const w = (which === "y" ? b.x1 - b.x0 : b.y1 - b.y0) * 32,
    h = heightOf(b),
    canvas = document.createElement("canvas");
  canvas.width = Math.ceil(w * rs);
  canvas.height = Math.ceil(h * rs);
  const c = canvas.getContext("2d")!,
    wins: Win[] = [];
  c.setTransform(rs, 0, 0, rs, 0, 0);
  flatFace = true;
  try {
    paintFace(c, b, st, which, wins, hashStr(b.id) + (which === "x" ? 1 : 0));
  } finally {
    flatFace = false;
  }
  return { canvas, wins, w, h };
}
export function roofGeometry(b: Building, st: Style): void {
  paintRoof(NULL_CTX, b, st, hashStr(b.id));
}
export function bayGeometry(b: Building, st: Style): void {
  paintBays(NULL_CTX, b, st, "x", []);
  paintBays(NULL_CTX, b, st, "y", []);
}

function paintFace(c: Ctx, b: Building, st: Style, which: "x" | "y", wins: Win[], seed: number): void {
  const fs = which === "y" ? st.fy : st.fx;
  if (!fs) return;
  const n = which === "y" ? b.x1 - b.x0 : b.y1 - b.y0,
    Wd = n * 32,
    Ht = heightOf(b),
    dir = which === "y" ? 1 : -1;
  const ox = flatFace ? 0 : which === "y" ? px(b.x0, b.y1) : px(b.x1, b.y1),
    oy = flatFace ? Ht : which === "y" ? py(b.x0, b.y1) : py(b.x1, b.y1),
    shear = flatFace ? 0 : dir * 0.5;
  // lit by a real sun in 3D, the two faces start from the same paint
  const wall = which === "y" || flatFace ? st.wall : shade(st.wall, -0.15),
    trim = which === "y" || flatFace ? st.trim : shade(st.trim, -0.12);
  const R = (u: number, v: number, w: number, h: number, fill: string) => {
    c.fillStyle = fill;
    c.fillRect(u, -(v + h), w, h);
  };
  const lit = (u: number, v: number, w: number, h: number, shop: boolean, k: number) => {
    const P = (uu: number, vv: number) => [ox + uu, oy + shear * uu - vv];
    wins.push({ pts: [...P(u, v), ...P(u + w, v), ...P(u + w, v + h), ...P(u, v + h)], shop, k });
  };
  const glass = (u: number, v: number, w: number, h: number) => {
    R(u, v, w, h, PAL.glass);
    if (flatFace) {
      // in 3D the pane mirrors the real sky (the shader's work); what is painted here is its depth:
      // set back in the wall, it lies in the shade of its lintel and of one jamb
      const top = Math.min(3.4, h * 0.2),
        side = Math.min(2.4, w * 0.17);
      let g = c.createLinearGradient(0, -(v + h), 0, -(v + h) + top);
      g.addColorStop(0, "rgba(6,11,18,0.62)");
      g.addColorStop(1, "rgba(6,11,18,0)");
      c.fillStyle = g;
      c.fillRect(u, -(v + h), w, top);
      g = c.createLinearGradient(u, 0, u + side, 0);
      g.addColorStop(0, "rgba(6,11,18,0.5)");
      g.addColorStop(1, "rgba(6,11,18,0)");
      c.fillStyle = g;
      c.fillRect(u, -(v + h), side, h);
      return;
    }
    c.fillStyle = rgba(PAL.glassHi, 0.35);
    c.beginPath();
    c.moveTo(u, -(v + h));
    c.lineTo(u + w * 0.55, -(v + h));
    c.lineTo(u, -(v + h * 0.35));
    c.fill();
  };
  /** Net curtains drawn back to the sides of a window, in soft folds (3D façades only). */
  const curtains = (u: number, v: number, w: number, h: number, tint: string) => {
    for (const side of [0, 1]) {
      const cw = w * 0.27;
      for (let q = 0; q < 4; q++) {
        const x0 = side ? u + w - cw + (q * cw) / 4 : u + (q * cw) / 4;
        R(x0, v, cw / 4 + 0.05, h, rgba(tint, q % 2 ? 0.5 : 0.36));
      }
      // gathered at the waist by a tie-back
      R(side ? u + w - cw : u, v + h * 0.42, cw, 0.7, rgba(shade(tint, -0.3), 0.55));
    }
  };
  c.save();
  c.transform(1, shear, 0, 1, ox, oy);
  const g = c.createLinearGradient(0, -Ht, 0, 0);
  g.addColorStop(0, shade(wall, 0.07));
  g.addColorStop(1, shade(wall, -0.08));
  c.fillStyle = g;
  c.fillRect(0, -Ht, Wd, Ht);
  // weathering: fine speckle and a few rain streaks
  for (let i = 0; i < n * 14; i++) {
    const u = hash(seed, i, 1) * Wd,
      v = hash(seed, i, 2) * Ht;
    R(u, v, 1 + hash(seed, i, 3) * 2, 0.8, hash(seed, i, 4) > 0.5 ? "rgba(255,255,255,0.10)" : "rgba(40,30,20,0.08)");
  }
  for (let i = 0; i < n; i++) if (hash(seed, i, 9) > 0.55) R(hash(seed, i, 8) * Wd, GH, 1.2, (Ht - GH) * hash(seed, i, 7), "rgba(40,30,20,0.06)");
  R(0, 0, Wd, 4, shade(wall, -0.32));
  for (let f = 1; f < b.floors; f++) R(0, GH + (f - 1) * FH - 2, Wd, 3, trim);
  R(0, Ht - 7, Wd, 7, trim);
  R(0, Ht - 8, Wd, 1, "rgba(0,0,0,0.18)");
  if (st.roof === "tile") R(0, Ht - 12, Wd, 4, "rgba(20,14,10,0.14)"); // under the eaves
  for (let v = 6; v < Ht - 10; v += 9) {
    // dressed corner stones
    R(0, v, v % 18 < 9 ? 4 : 2.6, 4.5, rgba(trim, 0.55));
    R(Wd - (v % 18 < 9 ? 4 : 2.6), v, v % 18 < 9 ? 4 : 2.6, 4.5, rgba(trim, 0.55));
  }
  if (which === "y") {
    R(Wd - 7.5, 3, 1.8, Ht - 10, "#5d6368");
    R(Wd - 8.2, Ht - 12, 3.2, 2, "#4a4f54");
  }

  for (let i = 0; i < n; i++) {
    const u = which === "y" ? i * 32 : (n - 1 - i) * 32,
      code = fs.ground[i] ?? ".",
      k = i;
    if (code === "r") {
      R(u + 9, 15, 14, 16, trim);
      glass(u + 10, 16, 12, 14);
      c.strokeStyle = PAL.iron;
      c.lineWidth = 0.7;
      c.beginPath();
      for (let q = 0; q <= 3; q++) {
        c.moveTo(u + 10 + q * 4, -30);
        c.lineTo(u + 10 + q * 4, -16);
      }
      c.moveTo(u + 10, -23);
      c.lineTo(u + 22, -23);
      c.stroke();
      R(u + 8, 13, 16, 2, shade(trim, -0.15));
      lit(u + 10, 16, 12, 14, false, k);
    } else if (code === "d") {
      R(u + 7, 2, 18, 3, shade(PAL.quay[0], -0.1));
      R(u + 8, 4, 16, 34, trim);
      R(u + 9, 4, 14, 26, st.shop === "#f4f1e6" ? "#6b4a35" : mix(st.shop, "#5a3f29", 0.4));
      R(u + 11, 7, 4, 20, "rgba(0,0,0,0.16)");
      R(u + 17, 7, 4, 20, "rgba(0,0,0,0.16)");
      glass(u + 9, 31, 14, 6);
      R(u + 20, 16, 1.5, 3, PAL.accent);
      lit(u + 9, 31, 14, 6, false, 100 + k);
    } else if (code === "D") {
      R(u + 6, 2, 20, 2, shade(PAL.quay[0], -0.1));
      R(u + 7, 4, 18, 32, st.shop);
      glass(u + 9, 6, 14, 28);
      R(u + 15.5, 6, 1, 28, st.shop);
      R(u + 13, 18, 1.2, 5, PAL.accent);
      lit(u + 9, 6, 14, 28, true, k);
    } else if (code === "w") {
      R(u + 1, 4, 30, 9, st.shop);
      R(u + 3, 6, 26, 5, shade(st.shop, 0.12));
      R(u + 1, 13, 30, 23, st.shop);
      glass(u + 3, 14, 26, 20);
      for (let q = 0; q < 4; q++) R(u + 5 + q * 6, 15, 4, 3 + hash(seed, i, q) * 5, mix(["#c8442f", "#e6bd3f", "#3f7f5c", "#ece5d2"][q], PAL.glass, 0.35));
      lit(u + 3, 14, 26, 20, true, k);
    } else if (code === "o") {
      R(u, 4, 32, 34, "#262d33");
      R(u + 2, 22, 28, 1.5, "#4c5a63");
      R(u + 2, 30, 28, 1.5, "#4c5a63");
      for (let q = 0; q < 5; q++) R(u + 4 + q * 5, 23.5, 3, 4, ["#c9d6da", "#8fb4c2", "#e2c58f"][q % 3]);
      lit(u, 4, 32, 34, true, k);
    }
    fs.upper.forEach((row, f) => {
      const vb = GH + f * FH,
        cu = row[i] ?? "w",
        kk = (f + 1) * 20 + i;
      if (cu === "w") {
        R(u + 7.5, vb + 26.5, 17, 2.2, trim); // lintel
        R(u + 8, vb + 6, 16, 21, trim);
        glass(u + 9, vb + 7, 14, 19);
        R(u + 9, vb + 24.4, 14, 1.6, "rgba(10,16,24,0.38)"); // the reveal throws a shadow on the glass
        R(u + 15.5, vb + 7, 1, 19, trim);
        R(u + 9, vb + 18, 14, 1, trim);
        R(u + 7, vb + 4, 18, 2, shade(trim, -0.18));
        R(u + 7, vb + 3.2, 18, 0.9, "rgba(0,0,0,0.16)");
        const cur = hash(seed, kk, 5);
        if (flatFace && cur > 0.3 && cur <= 0.58) curtains(u + 9, vb + 7, 14, 19, cur > 0.45 ? "#f4ead2" : "#e3ebef");
        else if (cur > 0.45) R(u + 9, vb + 19, 14, 7, rgba(cur > 0.75 ? "#f4ead2" : "#dfe9ee", 0.55));
        if (st.shutter && hash(seed, kk, 6) > 0.35) {
          R(u + 4.5, vb + 6, 3.5, 21, st.shutter);
          R(u + 24, vb + 6, 3.5, 21, st.shutter);
        }
        if (hash(seed, kk, 11) > 0.72) {
          R(u + 8, vb + 2, 16, 3, "#7a5638");
          for (let q = 0; q < 4; q++) ellipse(c, u + 10 + q * 4, -(vb + 6), 2, 1.6, ["#d9566e", "#f0c24b", "#e87f3a", "#d9566e"][q]);
        }
        if (hash(seed, kk, 12) > 0.86) {
          R(u + 22, vb + 1, 8, 6, "#d8dadb");
          ellipse(c, u + 26, -(vb + 4), 2.2, 2.2, "#9aa0a3");
        }
        lit(u + 9, vb + 7, 14, 19, false, kk);
      } else if (cu === "b") {
        R(u + 9, vb + 3, 14, 25, trim);
        glass(u + 10, vb + 4, 12, 23);
        R(u + 15.5, vb + 4, 1, 23, trim);
        R(u + 1, vb - 4, 30, 4, "rgba(20,16,12,0.16)"); // shade under the balcony slab
        lit(u + 10, vb + 4, 12, 23, false, kk);
      }
    });
  }
  if (fs.mural) {
    // an original mural: evening sun, a wave, a watching cat and two gulls
    const m0 = 18,
      m1 = GH + FH * 2 - 6;
    R(10, m0, Wd - 20, m1 - m0, "#2c6d7b");
    ellipse(c, Wd * 0.68, -(m1 - 26), 20, 20, "#f0a23c");
    c.fillStyle = "#17485a";
    c.beginPath();
    c.moveTo(10, -(m0 + 26));
    for (let u = 10; u <= Wd - 10; u += 6) c.lineTo(u, -(m0 + 26 + Math.sin(u / 11) * 6));
    c.lineTo(Wd - 10, -m0);
    c.lineTo(10, -m0);
    c.fill();
    c.fillStyle = "#131a22";
    ellipse(c, Wd * 0.3, -(m0 + 44), 13, 18, "#131a22");
    ellipse(c, Wd * 0.3, -(m0 + 68), 9, 8, "#131a22");
    poly(c, [Wd * 0.3 - 8, -(m0 + 72), Wd * 0.3 - 6, -(m0 + 82), Wd * 0.3 - 1, -(m0 + 74)], "#131a22");
    poly(c, [Wd * 0.3 + 8, -(m0 + 72), Wd * 0.3 + 6, -(m0 + 82), Wd * 0.3 + 1, -(m0 + 74)], "#131a22");
    ellipse(c, Wd * 0.3 - 3, -(m0 + 68), 1.3, 1.8, "#f0c24b");
    ellipse(c, Wd * 0.3 + 3, -(m0 + 68), 1.3, 1.8, "#f0c24b");
    c.strokeStyle = "#f4ecd9";
    c.lineWidth = 1.6;
    for (const [gx, gy] of [[Wd * 0.52, m1 - 14], [Wd * 0.82, m1 - 46]]) {
      c.beginPath();
      c.moveTo(gx - 8, -(gy + 2));
      c.quadraticCurveTo(gx - 4, -(gy + 7), gx, -gy);
      c.quadraticCurveTo(gx + 4, -(gy + 7), gx + 8, -(gy + 2));
      c.stroke();
    }
  }
  if (fs.sign) {
    const s = fs.sign,
      a = which === "y" ? s.from * 32 : (n - s.to) * 32,
      w = (s.to - s.from) * 32;
    R(a + 2, GH - 9, w - 4, 11, shade(s.bg, -0.25));
    R(a + 3, GH - 8, w - 6, 9, s.bg);
    fitText(c, s.text, a + w / 2, -(GH - 3.5), w - 14, 7.5, s.fg);
  }
  if (fs.cross !== undefined) {
    const u = (which === "y" ? fs.cross : n - 1 - fs.cross) * 32 + 16;
    R(u - 7, GH + 6, 14, 14, "#f8f6ee");
    R(u - 2, GH + 8, 4, 10, "#2f9d58");
    R(u - 5, GH + 11, 10, 4, "#2f9d58");
    lit(u - 7, GH + 6, 14, 14, true, 900);
  }
  c.restore();
}

/** Bay windows stand proud of the façade, so they are drawn as real boxes after the faces. */
function paintBays(c: Ctx, b: Building, st: Style, which: "x" | "y", wins: Win[]): void {
  const fs = which === "y" ? st.fy : st.fx;
  if (!fs) return;
  fs.upper.forEach((row, f) => {
    for (let i = 0; i < row.length; i++) {
      if (row[i] === "b") {
        const z0 = GH + f * FH,
          d = 0.26,
          k = hashStr(b.id) + f * 31 + i * 7;
        // slab, then an iron railing on the two open sides, then whatever lives on the balcony
        const [ax, ay, bx2, by2] = which === "y" ? [b.x0 + i + 0.05, b.y1, b.x0 + i + 0.95, b.y1 + d] : [b.x1, b.y0 + i + 0.05, b.x1 + d, b.y0 + i + 0.95];
        box(c, ax, ay, bx2, by2, z0 - 1, z0 + 2, shade(st.trim, -0.12));
        if (hash(k, 1) > 0.45) {
          const [qx, qy] = which === "y" ? [ax + 0.2, by2 - 0.1] : [bx2 - 0.1, ay + 0.25];
          ellipse(c, px(qx, qy), py(qx, qy, z0 + 5), 3.4, 3, PAL.leaf[1 + Math.floor(hash(k, 2) * 2)]);
          ellipse(c, px(qx, qy), py(qx, qy, z0 + 3), 2.2, 1.4, "#a8603c");
        }
        if (hash(k, 3) > 0.62) {
          const [qx, qy] = which === "y" ? [ax + 0.62, by2 - 0.04] : [bx2 - 0.04, ay + 0.6];
          for (let q = 0; q < 3; q++) rrect(c, px(qx, qy) - 6 + q * 4.4, py(qx, qy, z0 + 11), 3.6, 6 + hash(k, 5 + q) * 3, 0.6, ["#d9566e", "#3d7393", "#f1ede2", "#e6bd3f"][Math.floor(hash(k, 9 + q) * 4)]);
        }
        c.strokeStyle = PAL.iron;
        c.lineWidth = 0.75;
        c.beginPath();
        const rail = (x0r: number, y0r: number, x1r: number, y1r: number) => {
          for (const zz of [z0 + 12, z0 + 7]) {
            c.moveTo(px(x0r, y0r), py(x0r, y0r, zz));
            c.lineTo(px(x1r, y1r), py(x1r, y1r, zz));
          }
          for (let q = 0; q <= 8; q++) {
            const xx = x0r + ((x1r - x0r) * q) / 8,
              yy = y0r + ((y1r - y0r) * q) / 8;
            c.moveTo(px(xx, yy), py(xx, yy, z0 + 2));
            c.lineTo(px(xx, yy), py(xx, yy, z0 + 12));
          }
        };
        if (which === "y") {
          rail(ax, by2, bx2, by2);
          rail(bx2, by2, bx2, ay);
        } else {
          rail(bx2, ay, bx2, by2);
          rail(bx2, by2, ax, by2);
        }
        c.stroke();
        continue;
      }
      if (row[i] !== "c") continue;
      const z0 = GH + f * FH - 1,
        z1 = z0 + FH - 1,
        d = 0.42,
        col = shade(st.wall, 0.05);
      let ox: number, oy: number, dir: number;
      if (which === "y") {
        const x = b.x0 + i;
        if (f === 0 || fs.upper[f - 1][i] !== "c") poly3(c, [x + 0.08, b.y1, z0 - 6, x + 0.92, b.y1, z0 - 6, x + 0.92, b.y1 + d, z0, x + 0.08, b.y1 + d, z0], shade(st.wall, -0.35));
        box(c, x + 0.08, b.y1, x + 0.92, b.y1 + d, z0, z1, col);
        ox = px(x + 0.08, b.y1 + d);
        oy = py(x + 0.08, b.y1 + d);
        dir = 1;
      } else {
        const y = b.y0 + i;
        if (f === 0 || fs.upper[f - 1][i] !== "c") poly3(c, [b.x1, y + 0.08, z0 - 6, b.x1, y + 0.92, z0 - 6, b.x1 + d, y + 0.92, z0, b.x1 + d, y + 0.08, z0], shade(st.wall, -0.4));
        box(c, b.x1, y + 0.08, b.x1 + d, y + 0.92, z0, z1, col);
        ox = px(b.x1 + d, y + 0.92);
        oy = py(b.x1 + d, y + 0.92);
        dir = -1;
      }
      c.save();
      c.transform(1, dir * 0.5, 0, 1, ox, oy);
      c.fillStyle = st.trim;
      c.fillRect(4, -(z0 + 27), 19, 21);
      c.fillStyle = PAL.glass;
      c.fillRect(5, -(z0 + 26), 17, 19);
      c.fillStyle = st.trim;
      c.fillRect(10.5, -(z0 + 26), 1, 19);
      c.fillRect(16, -(z0 + 26), 1, 19);
      c.restore();
      const P = (u: number, v: number) => [ox + u, oy + dir * 0.5 * u - v];
      wins.push({ pts: [...P(5, z0 + 7), ...P(22, z0 + 7), ...P(22, z0 + 26), ...P(5, z0 + 26)], shop: false, k: 500 + f * 20 + i });
    }
  });
}

// snow lying on the roofs in the 2D view (0..1); the 3D view lays its own in the shader
let ROOF_SNOW = 0;
export const setRoofSnow = (v: number): void => void (ROOF_SNOW = v);

function paintRoof(c: Ctx, b: Building, st: Style, seed: number): void {
  const snow = capturing() ? 0 : ROOF_SNOW;
  const z = heightOf(b),
    { x0, y0, x1, y1 } = b;
  if (st.roof === "tile") {
    // hipped roof: four slopes meeting on a ridge that runs along the longer side
    const e = 0.18,
      w = x1 - x0,
      d = y1 - y0,
      rise = Math.min(w, d) * 5 + 8,
      alongX = w >= d,
      inset = Math.min(w, d) / 2,
      zr = z + rise,
      t = [PAL.roofTile, "#a94f39", "#c1633f", "#9d4a38", "#b85d45"][Math.floor(hash(seed, 33) * 5)];
    type P2 = [number, number];
    const A: P2 = alongX ? [x0 + inset, (y0 + y1) / 2] : [(x0 + x1) / 2, y0 + inset],
      B: P2 = alongX ? [x1 - inset, (y0 + y1) / 2] : [(x0 + x1) / 2, y1 - inset];
    const E0: P2 = [x0 - e, y0 - e],
      E1: P2 = [x1 + e, y0 - e],
      E2: P2 = [x1 + e, y1 + e],
      E3: P2 = [x0 - e, y1 + e];
    const slope = (p: P2, q: P2, r: P2, s: P2 | null, col: string) =>
      poly3(c, [p[0], p[1], z, q[0], q[1], z, r[0], r[1], zr, ...(s ? [s[0], s[1], zr] : [])], col, shade(col, -0.25), 0.5);
    // Pantiles laid course by course: every course its own weathered shade, a shadow line under
    // each, and the joints between tiles staggered from one course to the next.
    const courses = (p: P2, q: P2, r: P2, s: P2, col: string) => {
      const at = (f: number, u: number): [number, number] => {
        const ax = p[0] + (r[0] - p[0]) * f,
          ay = p[1] + (r[1] - p[1]) * f,
          bx = q[0] + (s[0] - q[0]) * f,
          by = q[1] + (s[1] - q[1]) * f,
          x = ax + (bx - ax) * u,
          y = ay + (by - ay) * u;
        return [px(x, y), py(x, y, z + rise * f)];
      };
      const N = Math.max(8, Math.round(rise / 3.2)),
        len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      for (let k = 0; k < N; k++) {
        const f0 = k / N,
          f1 = (k + 1) / N,
          v = hash(seed, k, 61 + (p[0] > q[0] ? 1 : 0));
        c.beginPath();
        for (const [f, u] of [[f0, 0], [f0, 1], [f1, 1], [f1, 0]]) c.lineTo(...at(f, u));
        c.closePath();
        c.fillStyle = shade(col, (v - 0.5) * 0.12 - (k % 2 ? 0.015 : 0));
        c.fill();
      }
      c.beginPath();
      for (let k = 1; k < N; k++) {
        c.moveTo(...at(k / N, 0));
        c.lineTo(...at(k / N, 1));
      }
      c.strokeStyle = "rgba(60,20,10,0.3)";
      c.lineWidth = 0.55;
      c.stroke();
      c.beginPath();
      const M = Math.max(4, Math.round(len * 5));
      for (let k = 0; k < N; k++)
        for (let j = 1; j < M; j++) {
          const u = (j + (k % 2) * 0.5) / M;
          if (u >= 1) continue;
          // the slope narrows towards a hip: skip joints that would fall outside it
          c.moveTo(...at(k / N, u));
          c.lineTo(...at((k + 1) / N, u));
        }
      c.strokeStyle = "rgba(60,20,10,0.11)";
      c.lineWidth = 0.5;
      c.stroke();
      // a few slipped or replaced tiles and a streak of moss
      for (let i = 0; i < 7; i++) {
        const f = hash(seed, i, 71) * 0.85,
          u = 0.08 + hash(seed, i, 72) * 0.8,
          [X, Y] = at(f, u),
          [X2, Y2] = at(f + 0.07, u + 0.04);
        c.fillStyle = i % 3 ? "rgba(70,25,12,0.16)" : "rgba(86,104,60,0.2)";
        c.beginPath();
        c.ellipse((X + X2) / 2, (Y + Y2) / 2, 3 + hash(seed, i, 73) * 4, 1.6 + hash(seed, i, 74) * 2, 0.4, 0, Math.PI * 2);
        c.fill();
      }
    };
    const back = shade(t, 0.1),
      left = shade(t, 0.03),
      right = shade(t, -0.17);
    if (alongX) {
      slope(E0, E1, B, A, back);
      slope(E0, E3, A, null, left);
      slope(E1, E2, B, null, right);
      slope(E3, E2, B, A, t);
      courses(E3, E2, A, B, t);
      courses(E2, E1, B, B, right);
    } else {
      slope(E0, E1, A, null, back);
      slope(E0, E3, B, A, left);
      slope(E1, E2, B, A, right);
      slope(E3, E2, B, null, t);
      courses(E3, E2, B, B, t);
      courses(E2, E1, B, A, right);
    }
    if (snow > 0.05) {
      // snow on every slope, thinning where the slope is steep enough to shed it at the eaves
      const white = `rgba(242,246,250,${(0.88 * snow).toFixed(3)})`,
        lay = (p: P2, q: P2, r: P2, s2: P2 | null) => poly3(c, [p[0], p[1], z + 1.5, q[0], q[1], z + 1.5, r[0], r[1], zr, ...(s2 ? [s2[0], s2[1], zr] : [])], white);
      if (alongX) {
        lay(E0, E1, B, A);
        lay(E0, E3, A, null);
        lay(E1, E2, B, null);
        lay(E3, E2, B, A);
      } else {
        lay(E0, E1, A, null);
        lay(E0, E3, B, A);
        lay(E1, E2, B, A);
        lay(E3, E2, B, null);
      }
    }
    line(c, px(A[0], A[1]), py(A[0], A[1], zr), px(B[0], B[1]), py(B[0], B[1], zr), shade(t, 0.25), 1.8);
    for (const [p, q] of [[E2, B], [E3, alongX ? A : B]] as [P2, P2][]) line(c, px(p[0], p[1]), py(p[0], p[1], z), px(q[0], q[1]), py(q[0], q[1], zr), shade(t, 0.2), 1.3);
    if (w >= 5 && alongX) {
      // a roof light on the front slope
      const sx0 = x0 + w * 0.42,
        sy0 = y1 - d * 0.16,
        sy1 = y1 - d * 0.3;
      const zAt = (yy: number) => z + (rise * (y1 + e - yy)) / (d / 2 + e);
      poly3(c, [sx0, sy0, zAt(sy0), sx0 + 0.9, sy0, zAt(sy0), sx0 + 0.9, sy1, zAt(sy1), sx0, sy1, zAt(sy1)], "#3d5a70", "#e9e4d6", 1);
    }
    if (st.chimney || hash(seed, 34) > 0.5) {
      box(c, x1 - 1.5, y0 + 1.1, x1 - 0.9, y0 + 1.7, z + rise * 0.35, z + rise + 9, "#9a8f84");
      box(c, x1 - 1.56, y0 + 1.04, x1 - 0.84, y0 + 1.76, z + rise + 9, z + rise + 11, "#6f665d");
    }
    return;
  }
  // flat roof: parapet, membrane, and the clutter every İstanbul roof collects
  const membrane = ["#9d6f5a", "#8f8a84", "#86908a", "#a68f72", "#94675a"][Math.floor(hash(seed, 31) * 5)];
  const i = 0.17;
  if (capturing()) {
    // in 3D the parapet is four low walls around the membrane, not a lid over it
    const pc = shade(st.trim, -0.08);
    box(c, x0, y0, x1, y0 + i, z - 3, z + 2, pc);
    box(c, x0, y1 - i, x1, y1, z - 3, z + 2, pc);
    box(c, x0, y0, x0 + i, y1, z - 3, z + 2, pc);
    box(c, x1 - i, y0, x1, y1, z - 3, z + 2, pc);
  } else poly3(c, [x0, y0, z, x1, y0, z, x1, y1, z, x0, y1, z], shade(st.trim, -0.08));
  poly3(c, [x0 + i, y0 + i, z - 3, x1 - i, y0 + i, z - 3, x1 - i, y1 - i, z - 3, x0 + i, y1 - i, z - 3], membrane);
  poly3(c, [x0 + i, y0 + i, z - 3, x1 - i, y0 + i, z - 3, x1 - i, y0 + i + 0.22, z - 3, x0 + i, y0 + i + 0.22, z - 3], "rgba(20,16,12,0.2)");
  poly3(c, [x0 + i, y0 + i, z - 3, x0 + i + 0.22, y0 + i, z - 3, x0 + i + 0.22, y1 - i, z - 3, x0 + i, y1 - i, z - 3], "rgba(20,16,12,0.14)");
  c.beginPath();
  for (let u = x0 + 1.3; u < x1 - i; u += 1.3) {
    c.moveTo(px(u, y0 + i), py(u, y0 + i, z - 3));
    c.lineTo(px(u, y1 - i), py(u, y1 - i, z - 3));
  }
  c.strokeStyle = "rgba(30,24,18,0.1)";
  c.lineWidth = 0.7;
  c.stroke();
  for (let k = 0, m = Math.round((x1 - x0) * (y1 - y0) * 22); k < m; k++) {
    const gx = x0 + i + hash(seed, k, 81) * (x1 - x0 - 2 * i),
      gy = y0 + i + hash(seed, k, 82) * (y1 - y0 - 2 * i),
      v = hash(seed, k, 83);
    c.fillStyle = v > 0.55 ? "rgba(255,250,240,0.1)" : "rgba(20,14,10,0.11)";
    c.fillRect(px(gx, gy), py(gx, gy, z - 3), 1 + v * 1.4, 0.8 + v);
  }
  for (let k = 0; k < 4; k++) {
    // where rain water stands and dries
    const gx = x0 + 0.9 + hash(seed, k, 84) * (x1 - x0 - 1.8),
      gy = y0 + 0.9 + hash(seed, k, 85) * (y1 - y0 - 1.8);
    ellipse(c, px(gx, gy), py(gx, gy, z - 3), 12 + hash(seed, k, 86) * 16, 5 + hash(seed, k, 87) * 7, "rgba(30,26,22,0.07)", "rgba(240,236,226,0.1)");
  }
  for (let k = 0; k < 5; k++) ellipse(c, px(x0 + 0.8 + hash(seed, k, 41) * (x1 - x0 - 1.6), y0 + 0.8 + hash(seed, k, 42) * (y1 - y0 - 1.6)), py(x0 + 0.8 + hash(seed, k, 41) * (x1 - x0 - 1.6), y0 + 0.8 + hash(seed, k, 42) * (y1 - y0 - 1.6), z - 3), 9 + hash(seed, k, 43) * 9, 4 + hash(seed, k, 44) * 4, "rgba(30,24,18,0.05)");
  if (snow > 0.05) poly3(c, [x0 + i, y0 + i, z - 3, x1 - i, y0 + i, z - 3, x1 - i, y1 - i, z - 3, x0 + i, y1 - i, z - 3], `rgba(240,244,248,${(0.9 * snow).toFixed(3)})`);
  // place things on a coarse grid so nothing overlaps
  const cells: [number, number][] = [];
  for (let gy = y0 + 0.5; gy + 1.5 <= y1 - 0.3; gy += 1.7) for (let gx = x0 + 0.5; gx + 1.5 <= x1 - 0.3; gx += 1.7) cells.push([gx, gy]);
  const picked = cells
    .map((cell, k) => [hash(seed, k, 51), cell] as const)
    .sort((p, q) => p[0] - q[0])
    .slice(0, Math.max(3, Math.min(9, Math.round(cells.length * 0.55))))
    .map((p, k) => [p[1][0], p[1][1], k === 0 ? 1 : Math.floor(hash(seed, k, 52) * 8)] as [number, number, number])
    .sort((p, q) => p[0] + p[1] - q[0] - q[1]);
  for (const [x, y, kind] of picked) {
    const zb = z - 3;
    if (kind === 0) {
      // solar water heater: tilted collector and its tank
      poly3(c, [x + 0.1, y + 1.1, zb + 1, x + 1.2, y + 1.1, zb + 1, x + 1.2, y + 0.3, zb + 11, x + 0.1, y + 0.3, zb + 11], "#2f4f6a", "#c9d2d6", 0.8);
      box(c, x + 0.15, y + 0.05, x + 1.15, y + 0.32, zb + 11, zb + 16, "#dfe3e5");
    } else if (kind === 1) {
      // stair house with a door and its own little roof
      box(c, x, y, x + 1.4, y + 1.2, zb, zb + 17, shade(st.wall, 0.02));
      poly3(c, [x + 0.45, y + 1.2, zb, x + 0.95, y + 1.2, zb, x + 0.95, y + 1.2, zb + 12, x + 0.45, y + 1.2, zb + 12], "#5a4634");
      box(c, x - 0.08, y - 0.08, x + 1.48, y + 1.28, zb + 17, zb + 19, shade(PAL.roofTile, -0.05));
    } else if (kind === 2) {
      line(c, px(x + 0.6, y + 0.6), py(x + 0.6, y + 0.6, zb), px(x + 0.6, y + 0.6), py(x + 0.6, y + 0.6, zb + 12), "#4a4d52", 1);
      ellipse(c, px(x + 0.6, y + 0.6) + 2, py(x + 0.6, y + 0.6, zb + 12), 5.4, 5.4, "#dcdfe0", "#8d9194");
      ellipse(c, px(x + 0.6, y + 0.6) + 3, py(x + 0.6, y + 0.6, zb + 12.6), 1.2, 1.2, "#6b6f73");
    } else if (kind === 3) {
      box(c, x + 0.4, y + 0.4, x + 0.8, y + 0.8, zb, zb + 13, "#9a8f84");
      box(c, x + 0.34, y + 0.34, x + 0.86, y + 0.86, zb + 13, zb + 15, "#6f665d");
    } else if (kind === 4) {
      box(c, x + 0.2, y + 0.3, x + 1, y + 0.8, zb, zb + 8, "#d5d8d9");
      ellipse(c, px(x + 0.6, y + 0.8), py(x + 0.6, y + 0.8, zb + 4), 4, 3.2, "#8f9599", "#6b7074");
    } else if (kind === 5) {
      // water tank on a stand
      for (const [lx, ly] of [[0.3, 0.3], [0.9, 0.3], [0.9, 0.9], [0.3, 0.9]]) line(c, px(x + lx, y + ly), py(x + lx, y + ly, zb), px(x + lx, y + ly), py(x + lx, y + ly, zb + 7), "#5c6064", 1.2);
      const tx = px(x + 0.6, y + 0.6),
        ty = py(x + 0.6, y + 0.6, zb + 7);
      rrect(c, tx - 9, ty - 13, 18, 14, 2, "#3f78a8");
      ellipse(c, tx, ty - 13, 9, 4.2, "#5b93c0", "#2f5d86");
      ellipse(c, tx, ty + 1, 9, 4.2, "#356a96");
    } else if (kind === 6) {
      // washing line
      const [ax, ay, bx2, by2] = [x + 0.1, y + 0.7, x + 1.5, y + 0.7];
      for (const [lx, ly] of [[ax, ay], [bx2, by2]]) line(c, px(lx, ly), py(lx, ly, zb), px(lx, ly), py(lx, ly, zb + 15), "#6b6f73", 1.2);
      line(c, px(ax, ay), py(ax, ay, zb + 15), px(bx2, by2), py(bx2, by2, zb + 15), "#e8e4d8", 0.7);
      for (let q = 0; q < 5; q++) {
        const u = ax + 0.15 + q * 0.26;
        rrect(c, px(u, ay) - 2.6, py(u, ay, zb + 15), 5.6, 7 + hash(seed, q, 61) * 4, 0.6, ["#f1ede2", "#d9566e", "#3d7393", "#e6bd3f", "#8fd6b8"][Math.floor(hash(seed, q, 62) * 5)]);
      }
    } else {
      // a corner of roof garden: pots and a chair
      for (let q = 0; q < 3; q++) {
        const u = x + 0.25 + q * 0.4,
          v = y + 0.3 + hash(seed, q, 71) * 0.6;
        ellipse(c, px(u, v), py(u, v, zb + 2), 3.2, 2, "#a8603c");
        ellipse(c, px(u, v), py(u, v, zb + 6), 4.4, 3.8, PAL.leaf[1 + (q % 3)]);
      }
      box(c, x + 0.9, y + 0.9, x + 1.2, y + 1.2, zb, zb + 5, "#e9e4d6");
    }
  }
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

/** Small boards that stick out from the wall so a shop can be read from along the street,
 * each with a bracket lamp that the renderer lights while the shop is open. */
function paintHangs(c: Ctx, b: Building, wins: Win[]): void {
  for (const h of HANGS[b.id] ?? []) {
    const d = 0.62,
      z0 = 47,
      z1 = 58;
    const [ax, ay, ex, ey] = h.face === "y" ? [h.at, b.y1, h.at, b.y1 + d] : [b.x1, h.at, b.x1 + d, h.at];
    line(c, px(ax, ay), py(ax, ay, z1 + 2), px(ex, ey), py(ex, ey, z1 + 2), PAL.iron, 1.4);
    line(c, px(ax, ay), py(ax, ay, z1 - 5), px((ax + ex) / 2, (ay + ey) / 2), py((ax + ex) / 2, (ay + ey) / 2, z1 + 2), PAL.iron, 0.9);
    // the board hangs in the plane that faces along the street
    const dir = h.face === "y" ? -1 : 1,
      ox = h.face === "y" ? px(ex, ey) : px(ax, ay),
      oy = h.face === "y" ? py(ex, ey) : py(ax, ay),
      wpx = d * 32;
    c.save();
    c.transform(1, dir * 0.5, 0, 1, ox, oy);
    c.fillStyle = shade(h.bg, -0.3);
    c.fillRect(1, -z1 - 1, wpx - 2, z1 - z0 + 2);
    c.fillStyle = h.bg;
    c.fillRect(2, -z1, wpx - 4, z1 - z0);
    fitText(c, h.text, wpx / 2, -(z0 + z1) / 2, wpx - 6, 5.2, h.fg);
    c.restore();
    const lx = px(ex, ey),
      ly = py(ex, ey, z0 - 4);
    rrect(c, lx - 2.2, ly - 3, 4.4, 5.5, 1.2, "#f3e7bd", PAL.iron);
    wins.push({ pts: [lx - 2.2, ly - 3, lx + 2.2, ly - 3, lx + 2.2, ly + 2.5, lx - 2.2, ly + 2.5], shop: true, k: 950 });
  }
}

export function paintBuilding(b: Building, st: Style, rs: number, haze = 0): Sprite {
  const Ht = heightOf(b) + (st.roof === "tile" ? 70 : 30);
  const ox = px(b.x0, b.y1) - 24,
    oy = py(b.x0, b.y0) - Ht,
    w = px(b.x1, b.y0) + 24 - ox,
    h = py(b.x1, b.y1) + 8 - oy;
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(w * rs);
  canvas.height = Math.ceil(h * rs);
  const c = canvas.getContext("2d")!;
  c.setTransform(rs, 0, 0, rs, -ox * rs, -oy * rs);
  const wins: Win[] = [],
    seed = hashStr(b.id);
  paintFace(c, b, st, "x", wins, seed + 1);
  paintFace(c, b, st, "y", wins, seed);
  // crisp near corner
  line(c, px(b.x1, b.y1), py(b.x1, b.y1), px(b.x1, b.y1), py(b.x1, b.y1, heightOf(b)), "rgba(255,255,255,0.18)", 1);
  paintBays(c, b, st, "x", wins);
  paintBays(c, b, st, "y", wins);
  paintHangs(c, b, wins);
  paintRoof(c, b, st, seed);
  // Weathering, painted only where the building already is: soot and damp rising from the
  // street, sun bleaching the top, and a grain so that plaster is not a flat fill.
  c.globalCompositeOperation = "source-atop";
  const age = c.createLinearGradient(0, oy, 0, oy + h);
  age.addColorStop(0, "rgba(255,238,205,0.09)");
  age.addColorStop(0.45, "rgba(255,238,205,0)");
  age.addColorStop(0.72, "rgba(40,28,22,0.05)");
  age.addColorStop(1, "rgba(40,28,22,0.24)");
  c.fillStyle = age;
  c.fillRect(ox, oy, w, h);
  for (let i = 0, n = Math.floor((w * h) / 70); i < n; i++) {
    const gx = ox + hash(seed, i, 1) * w,
      gy = oy + hash(seed, i, 2) * h,
      v = hash(seed, i, 3);
    c.fillStyle = v > 0.5 ? "rgba(255,255,255,0.045)" : "rgba(20,14,10,0.05)";
    c.fillRect(gx, gy, 0.9 + v * 1.6, 0.9 + (1 - v) * 1.6);
  }
  // rain streaks under a few sills and cornices
  for (let i = 0; i < 9; i++) {
    const gx = ox + 20 + hash(seed, i, 7) * (w - 40),
      gy = oy + h * (0.25 + hash(seed, i, 8) * 0.4),
      len = 14 + hash(seed, i, 9) * 30;
    const streak = c.createLinearGradient(0, gy, 0, gy + len);
    streak.addColorStop(0, "rgba(50,40,34,0.11)");
    streak.addColorStop(1, "rgba(50,40,34,0)");
    c.fillStyle = streak;
    c.fillRect(gx, gy, 1.6 + hash(seed, i, 10) * 2.4, len);
  }
  c.globalCompositeOperation = "source-over";
  if (haze) {
    c.globalCompositeOperation = "source-atop";
    c.fillStyle = `rgba(150,172,190,${haze})`;
    c.fillRect(ox, oy, w, h);
  }
  return { canvas, ox, oy, w, h, wins };
}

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

// ---- cut-away interiors ---------------------------------------------------------------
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

export function drawInterior(c: Ctx, b: Building): void {
  const [f0, f1] = FLOORS[b.id],
    [w0, w1] = WALLS[b.id];
  for (let y = b.y0; y < b.y1; y++)
    for (let x = b.x0; x < b.x1; x++) {
      const X = px(x, y),
        Y = py(x, y);
      poly(c, [X, Y, X + 32, Y + 16, X, Y + 32, X - 32, Y + 16], (x + y) % 2 ? f0 : f1, "rgba(0,0,0,0.08)", 0.5);
    }
  const n = b.x1 - b.x0,
    m = b.y1 - b.y0;
  // wall along the far y edge (faces the camera's left) and the far x edge (faces right)
  const faces: [number, number, number, number, string][] = [
    [px(b.x0, b.y0), py(b.x0, b.y0), 1, n * 32, w0],
    [px(b.x0, b.y1), py(b.x0, b.y1), -1, m * 32, shade(w0, -0.1)],
  ];
  faces.forEach(([ox, oy, dir, Wd, col], fi) => {
    c.save();
    c.transform(1, dir * 0.5, 0, 1, ox, oy);
    c.fillStyle = col;
    c.fillRect(0, -IH, Wd, IH);
    c.fillStyle = fi ? shade(w1, -0.1) : w1;
    c.fillRect(0, -17, Wd, 17);
    c.fillStyle = "rgba(0,0,0,0.25)";
    c.fillRect(0, -18, Wd, 1);
    c.fillStyle = shade(col, -0.3);
    c.fillRect(0, -IH - 3, Wd, 3);
    const frame = (u: number, v: number, w: number, h: number, fill: string) => {
      c.fillStyle = "#6b4a35";
      c.fillRect(u - 1.5, -(v + h) - 1.5, w + 3, h + 3);
      c.fillStyle = fill;
      c.fillRect(u, -(v + h), w, h);
    };
    if (b.id === "cay") {
      if (fi === 0) {
        frame(40, 26, 30, 20, "#9cc3cf"); // a window onto the back garden
        c.fillStyle = "#f6f1e2";
        c.fillRect(54.5, -46, 1, 20);
        frame(110, 28, 22, 16, "#d9c9a3");
        c.fillStyle = "#274b6d";
        c.fillRect(113, -38, 16, 5);
        c.fillStyle = "#f4f6f6";
        c.fillRect(116, -42, 8, 4);
        ellipse(c, 160, -38, 6, 6, "#f6f1e2", "#3a2a20");
        line(c, 160, -38, 160, -42, "#3a2a20", 1);
        line(c, 160, -38, 163, -37, "#3a2a20", 1);
      } else {
        for (const v of [26, 36]) {
          c.fillStyle = "#6b4a35";
          c.fillRect(70, -v, 70, 2);
          for (let q = 0; q < 9; q++) rrect(c, 73 + q * 7.4, -v - 6, 4, 6, 1, q % 3 ? "rgba(230,240,240,0.85)" : "#c0392b");
        }
        frame(18, 26, 26, 18, "#f1e2b8");
        fitText(c, "DEMLİ", 31, -37.5, 22, 6, "#7a1f1f");
        fitText(c, "ÇAY", 31, -31, 22, 6, "#7a1f1f");
      }
    } else if (b.id === "lokanta") {
      if (fi === 0) {
        for (let q = 0; q < 14; q++) for (let r = 0; r < 3; r++) if ((q + r) % 2) {
          c.fillStyle = "rgba(61,115,147,0.16)";
          c.fillRect(q * 8, -30 - r * 8, 8, 8);
        }
        frame(122, 24, 44, 22, "#2a2f33");
        fitText(c, "GÜNÜN YEMEĞİ", 144, -41, 40, 5, "#f6efdc");
        fitText(c, "Kuru fasulye · Pilav", 144, -34, 40, 4.6, "#f0c24b");
        fitText(c, "Mercimek çorbası", 144, -28, 40, 4.6, "#f6efdc");
        frame(186, 28, 22, 16, "#9cc3cf");
      } else {
        frame(30, 26, 20, 16, "#d9c9a3");
        ellipse(c, 40, -34, 6, 4, "#3d7393");
        frame(70, 28, 16, 20, "#f1e2b8");
        frame(110, 26, 24, 15, "#c96a4c");
      }
    } else if (b.id === "bakkal") {
      if (fi === 0) {
        frame(150, 30, 26, 14, "#f6efdc");
        fitText(c, "TAZE YUMURTA", 163, -37, 23, 4.4, "#2f5d43");
      } else {
        frame(60, 30, 30, 14, "#f6efdc");
        fitText(c, "Bugün peşin,", 75, -40, 26, 4.2, "#7a1f1f");
        fitText(c, "yarın veresiye", 75, -34.5, 26, 4.2, "#7a1f1f");
      }
    } else if (fi === 0) {
      frame(110, 24, 34, 22, "#a9cbd6");
      c.fillStyle = "#f6f1e2";
      c.fillRect(126.5, -46, 1, 22);
      c.fillStyle = "rgba(232,193,112,0.75)";
      c.fillRect(108, -47, 8, 24);
      c.fillRect(138, -47, 8, 24);
    } else {
      frame(96, 20, 44, 26, "#7a5638");
      for (let r = 0; r < 3; r++) for (let q = 0; q < 9; q++) {
        c.fillStyle = ["#c5452f", "#3d7393", "#e6bd3f", "#3f7f5c", "#ece5d2"][(q * 3 + r) % 5];
        c.fillRect(98 + q * 4.5, -44 + r * 8.6, 3.4, 7);
      }
      frame(34, 26, 22, 16, "#f0a23c");
      ellipse(c, 45, -34, 5, 5, "#f6efdc");
    }
    c.restore();
  });
  // the near walls are cut down to a low kerb so the room reads as a room
  const kerb = shade(w0, -0.35);
  const d = b.door!;
  const gap = (a: number, bb: number, door: number): [number, number][] => (door >= a && door < bb ? [[a, door], [door + 1, bb]] : [[a, bb]]);
  for (const [a, e] of gap(b.x0, b.x1, d.out[1] === b.y1 ? d.out[0] : -9)) box(c, a, b.y1 - 0.06, e, b.y1 + 0.06, 0, 5, kerb);
  for (const [a, e] of gap(b.y0, b.y1, d.out[0] === b.x1 ? d.out[1] : -9)) box(c, b.x1 - 0.06, a, b.x1 + 0.06, e, 0, 5, kerb);
}
