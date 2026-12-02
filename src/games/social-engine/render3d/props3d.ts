// Street and room furniture modelled by hand for the 3D view. Anything not modelled here falls
// back to the shapes captured from the 2D drawing.
import { hash } from "../core/rng.ts";
import type { Prop } from "../world/map.ts";
import { PRODUCE } from "../render/props.ts";
import { Geo, MAT, colour, type V3 } from "./geo.ts";

const C = (s: string): V3 => colour(s) ?? [1, 0, 1];
const IRON = C("#2a3a36"),
  WOOD = C("#8a5f3a"),
  WOOD_D = C("#6e4a2c");

/** A text label painted into the shared sign sheet: returns its uv rectangle. */
export type Signs = (text: string, bg: string, fg: string) => [number, number, number, number];

function wheel(g: Geo, x: number, y: number, h: number, r: number, along: "x" | "y", tyre: V3, spokes = 8): void {
  const at = (a: number, rr: number): V3 => (along === "x" ? [x + Math.cos(a) * rr, y, h + Math.sin(a) * rr] : [x, y + Math.cos(a) * rr, h + Math.sin(a) * rr]);
  const n = 14;
  for (let i = 0; i < n; i++) g.tube(at((i / n) * 6.2832, r), at(((i + 1) / n) * 6.2832, r), r * 0.11, r * 0.11, tyre, 5, false);
  for (let i = 0; i < spokes; i++) g.tube(at(0, 0), at((i / spokes) * 6.2832, r), r * 0.025, r * 0.025, C("#9aa0a4"), 3, false);
  g.orb(x, y, h, r * 0.14, r * 0.14, r * 0.14, C("#6b7074"), 6, 4);
}

function bush(g: Geo, x: number, y: number, h: number, r: number, v: number, flowers: string[] | null): void {
  g.mat = MAT.leaf;
  const greens = ["#4f8f43", "#63a34c", "#3f7a3c"];
  for (let i = 0; i < 6; i++) g.orb(x + (hash(v, i, 1) - 0.5) * r * 1.4, y + (hash(v, i, 2) - 0.5) * r * 1.4, h + hash(v, i, 3) * r * 0.5, r * 0.6, r * 0.6, r * 0.5, C(greens[i % 3]), 8, 5);
  g.mat = MAT.plain;
  if (flowers) for (let i = 0; i < 9; i++) g.orb(x + (hash(v, i, 4) - 0.5) * r * 1.9, y + (hash(v, i, 5) - 0.5) * r * 1.9, h + r * 0.42 + hash(v, i, 6) * r * 0.3, r * 0.14, r * 0.14, r * 0.1, C(flowers[i % flowers.length]), 6, 4);
}

/** The goods on a market stall, laid out while the Tuesday market trades (drawn with the moving things). */
export function stallGoods(g: Geo, p: Prop): void {
  const x = Math.floor(p.x),
    y = Math.floor(p.y),
    [c1, c2] = PRODUCE[(p.a ?? 0) % 4].map(C);
  for (let i = 0; i < 3; i++) {
    g.box(x + 0.13 + i * 0.25, y + 0.28, 0.76, x + 0.35 + i * 0.25, y + 0.72, 0.9, C("#a8845a"));
    for (let k = 0; k < 6; k++) g.orb(x + 0.17 + i * 0.25 + (k % 3) * 0.07, y + 0.36 + Math.floor(k / 3) * 0.2, 0.93, 0.045, 0.045, 0.04, (i + k) % 2 ? c1 : c2, 7, 4);
  }
}

export function prop3d(g: Geo, p: Prop, sign: Signs, lamps: number[]): boolean {
  const x = Math.floor(p.x),
    y = Math.floor(p.y),
    a = p.a ?? 0,
    cx = x + 0.5,
    cy = y + 0.5;
  g.mat = MAT.plain;
  switch (p.k) {
    case "bench": {
      g.place(cx, cy, 0, a ? -Math.PI / 2 : 0);
      for (const sx of [-0.4, 0.4]) {
        // cast-iron ends: two legs, an arm, a back stay
        g.tube([sx, 0.17, 0], [sx, 0.13, 0.34], 0.022, 0.02, IRON, 5);
        g.tube([sx, -0.17, 0], [sx, -0.12, 0.34], 0.022, 0.02, IRON, 5);
        g.tube([sx, -0.12, 0.34], [sx, -0.2, 0.82], 0.02, 0.016, IRON, 5);
        g.tube([sx, 0.15, 0.34], [sx, 0.15, 0.52], 0.016, 0.016, IRON, 5);
        g.tube([sx, 0.17, 0.53], [sx, -0.15, 0.55], 0.02, 0.02, IRON, 5);
      }
      for (let i = 0; i < 4; i++) g.box(-0.46, -0.13 + i * 0.08, 0.34, 0.46, -0.07 + i * 0.08, 0.37, i % 2 ? WOOD : C("#946840"));
      for (let i = 0; i < 3; i++) {
        const h0 = 0.48 + i * 0.12,
          ly = -0.145 - i * 0.02;
        g.box(-0.46, ly - 0.015, h0, 0.46, ly + 0.015, h0 + 0.09, i % 2 ? C("#946840") : WOOD);
      }
      g.place(0, 0, 0);
      return true;
    }
    case "stool": {
      for (const [lx, ly] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.tube([cx + lx * 0.15, cy + ly * 0.15, 0], [cx + lx * 0.12, cy + ly * 0.12, 0.3], 0.018, 0.016, WOOD_D, 5, false);
      g.box(cx - 0.17, cy - 0.17, 0.29, cx + 0.17, cy + 0.17, 0.33, C("#dcb76a"));
      for (const s of [-1, 1]) g.tube([cx - 0.13, cy + s * 0.13, 0.15], [cx + 0.13, cy + s * 0.13, 0.15], 0.01, 0.01, WOOD_D, 4, false);
      return true;
    }
    case "ttable": {
      g.lathe(cx, cy, [[0, 0.17], [0.02, 0.17], [0.04, 0.03], [0.5, 0.025], [0.52, 0.06]], IRON, 10);
      g.lathe(cx, cy, [[0.4, 0.4], [0.52, 0.415], [0.545, 0.41]], C("#f6f1e4"), 18);
      // a gingham cloth: red checks worked into the top
      for (let i = -2; i <= 2; i++) {
        g.box(cx + i * 0.14 - 0.02, cy - 0.34, 0.5455, cx + i * 0.14 + 0.02, cy + 0.34, 0.5465, C("#d98a7a"));
        g.box(cx - 0.34, cy + i * 0.14 - 0.02, 0.546, cx + 0.34, cy + i * 0.14 + 0.02, 0.547, C("#d98a7a"));
      }
      for (const [dx, dy] of [[-0.16, -0.05], [0.15, 0.1]]) {
        g.lathe(cx + dx, cy + dy, [[0.547, 0.06], [0.555, 0.065]], C("#ffffff"), 10);
        g.lathe(cx + dx, cy + dy, [[0.555, 0.02], [0.575, 0.026], [0.595, 0.018], [0.63, 0.027]], C("#b33a1e"), 8);
      }
      return true;
    }
    case "table": {
      g.lathe(cx, cy, [[0, 0.16], [0.03, 0.16], [0.05, 0.04], [0.5, 0.035]], WOOD_D, 8);
      g.box(cx - 0.36, cy - 0.36, 0.5, cx + 0.36, cy + 0.36, 0.54, C("#f1e6cd"));
      g.box(cx - 0.37, cy - 0.37, 0.4, cx + 0.37, cy + 0.37, 0.5, C("#e7dcc2"), 0.97);
      for (const [dx, dy] of [[-0.14, -0.1], [0.16, 0.08]]) g.lathe(cx + dx, cy + dy, [[0.54, 0.05], [0.55, 0.1], [0.556, 0.1]], C("#ffffff"), 12);
      return true;
    }
    case "cart": {
      // the simit seller's barrow: spoked wheels, a red body, a glazed case under a striped roof
      const red = C("#b5351f"),
        cream = C("#f4efe2");
      for (const wx of [x + 0.22, x + 0.8]) wheel(g, wx, y + 0.9, 0.19, 0.19, "x", C("#2a2a2c"));
      g.box(x + 0.08, y + 0.2, 0.2, x + 0.94, y + 0.84, 0.66, red);
      g.box(x + 0.06, y + 0.18, 0.64, x + 0.96, y + 0.86, 0.69, cream);
      g.box(x + 0.1, y + 0.845, 0.3, x + 0.92, y + 0.85, 0.56, C("#d8b25a"));
      for (const [px0, py0] of [[0.1, 0.22], [0.92, 0.22], [0.92, 0.82], [0.1, 0.82]]) g.tube([x + px0, y + py0, 0.69], [x + px0, y + py0, 1.28], 0.014, 0.014, cream, 5, false);
      // rings of simit stacked on pegs
      for (let i = 0; i < 5; i++)
        for (let k = 0; k < 4; k++) {
          const sx = x + 0.22 + i * 0.145,
            sy = y + 0.38 + (i % 2) * 0.24;
          g.lathe(sx, sy, [[0.69 + k * 0.035, 0.035], [0.7 + k * 0.035, 0.062], [0.72 + k * 0.035, 0.062], [0.73 + k * 0.035, 0.035]], C(k % 2 ? "#b9763a" : "#a8672e"), 8);
        }
      for (let i = 0; i < 6; i++) g.box(x + 0.02 + i * 0.165, y + 0.14, 1.28 + 0.0, x + 0.02 + (i + 1) * 0.165, y + 0.9, 1.33, i % 2 ? cream : red, 1);
      g.box(x + 0.0, y + 0.12, 1.25, x + 1.02, y + 0.92, 1.28, cream);
      g.tube([x + 0.96, y + 0.3, 0.6], [x + 1.18, y + 0.3, 0.72], 0.014, 0.014, IRON, 5);
      g.tube([x + 0.96, y + 0.74, 0.6], [x + 1.18, y + 0.74, 0.72], 0.014, 0.014, IRON, 5);
      g.tube([x + 1.18, y + 0.3, 0.72], [x + 1.18, y + 0.74, 0.72], 0.016, 0.016, IRON, 5);
      return true;
    }
    case "booth": {
      const body = C("#efe6cf"),
        teal = C("#3f7f78");
      g.box(x + 0.08, y + 0.08, 0, x + 0.92, y + 0.92, 0.2, teal);
      g.box(x + 0.1, y + 0.1, 0.2, x + 0.9, y + 0.9, 1.72, body);
      for (const [px0, py0] of [[0.09, 0.09], [0.91, 0.09], [0.91, 0.91], [0.09, 0.91]]) g.box(x + px0 - 0.03, y + py0 - 0.03, 0.2, x + px0 + 0.03, y + py0 + 0.03, 1.72, teal);
      // the hatch: glass above a little counter
      g.mat = MAT.glow;
      g.glow = 1.3;
      g.box(x + 0.22, y + 0.9, 0.92, x + 0.78, y + 0.915, 1.42, C("#ffe1a6"));
      g.glow = 0;
      g.mat = MAT.plain;
      g.box(x + 0.2, y + 0.9, 0.88, x + 0.8, y + 1.02, 0.92, C("#d9cfb4"));
      for (const wx of [0.2, 0.49, 0.78]) g.box(x + wx - 0.012, y + 0.9, 0.92, x + wx + 0.012, y + 0.925, 1.42, teal);
      g.box(x + 0.2, y + 0.9, 1.42, x + 0.8, y + 0.925, 1.45, teal);
      g.mat = MAT.ground;
      g.quad([x + 0.2, y + 0.922, 1.47], [x + 0.8, y + 0.922, 1.47], [x + 0.8, y + 0.922, 1.67], [x + 0.2, y + 0.922, 1.67], [1, 1, 1], sign("JETON", "#3f7f78", "#f6efdc"));
      g.mat = MAT.plain;
      g.box(x - 0.04, y - 0.04, 1.72, x + 1.04, y + 1.1, 1.79, teal);
      g.box(x + 0.02, y + 0.02, 1.79, x + 0.98, y + 1.0, 1.95, C("#356c66"), 0.45);
      lamps.push(x + 0.5, 1.2, y + 1.2, 0.35);
      return true;
    }
    case "atm": {
      const body = C("#e9edf2"),
        blue = C("#1f4f8f");
      g.box(x + 0.16, y + 0.2, 0, x + 0.84, y + 0.8, 0.12, C("#5b6470"));
      g.box(x + 0.16, y + 0.2, 0.12, x + 0.84, y + 0.8, 1.55, body);
      g.box(x + 0.12, y + 0.16, 1.55, x + 0.88, y + 0.9, 1.8, blue);
      g.mat = MAT.ground;
      g.quad([x + 0.18, y + 0.902, 1.58], [x + 0.82, y + 0.902, 1.58], [x + 0.82, y + 0.902, 1.77], [x + 0.18, y + 0.902, 1.77], [1, 1, 1], sign("ATM", "#1f4f8f", "#ffffff"));
      g.mat = MAT.glow;
      g.glow = 1.6;
      g.on = 1;
      g.box(x + 0.3, y + 0.8, 1.02, x + 0.7, y + 0.812, 1.38, C("#8fd0f2"));
      g.on = 0;
      g.glow = 0;
      g.mat = MAT.plain;
      g.box(x + 0.27, y + 0.8, 0.99, x + 0.73, y + 0.808, 1.41, C("#12325c"));
      // the keypad shelf, tilted towards the customer
      g.quad([x + 0.3, y + 0.8, 0.9], [x + 0.7, y + 0.8, 0.9], [x + 0.7, y + 0.92, 0.82], [x + 0.3, y + 0.92, 0.82], C("#aab2bd"));
      g.box(x + 0.3, y + 0.8, 0.74, x + 0.7, y + 0.92, 0.82, C("#c9d0d8"));
      g.box(x + 0.36, y + 0.8, 0.52, x + 0.64, y + 0.81, 0.58, C("#2a2f38"));
      lamps.push(x + 0.5, 1.3, y + 1.2, 0.4);
      return true;
    }
    case "barrier": {
      for (const u of [0.12, 0.88]) {
        g.box(x + u - 0.035, y + 0.465, 0, x + u + 0.035, y + 0.535, 0.72, C("#d8d8d2"));
        g.box(x + u - 0.12, y + 0.44, 0, x + u + 0.12, y + 0.56, 0.05, C("#8f8f8a"));
      }
      for (let i = 0; i < 6; i++) g.box(x + 0.06 + i * 0.148, y + 0.48, 0.4, x + 0.06 + (i + 1) * 0.148, y + 0.52, 0.66, C(i % 2 ? "#f4f1ea" : "#c8372d"));
      g.mat = MAT.glow;
      g.glow = 2.2;
      g.orb(x + 0.12, y + 0.5, 0.78, 0.06, 0.06, 0.06, C("#ffb347"), 8, 5);
      g.glow = 0;
      g.mat = MAT.plain;
      return true;
    }
    case "cathouse": {
      const w0 = x + 0.15,
        w1 = x + 0.85,
        d0 = y + 0.2,
        d1 = y + 0.8,
        wall = C("#c2a071");
      g.box(w0, d0, 0, w1, d1, 0.36, wall);
      g.box(w0 + 0.22, d1 - 0.002, 0.02, w1 - 0.22, d1 + 0.004, 0.28, C("#3a2c20"));
      const ridge = 0.6,
        roof = C("#8a4a36"),
        mx = (w0 + w1) / 2;
      g.quad([w0 - 0.06, d1 + 0.06, 0.33], [mx, d1 + 0.06, ridge], [mx, d0 - 0.06, ridge], [w0 - 0.06, d0 - 0.06, 0.33], roof);
      g.quad([mx, d1 + 0.06, ridge], [w1 + 0.06, d1 + 0.06, 0.33], [w1 + 0.06, d0 - 0.06, 0.33], [mx, d0 - 0.06, ridge], C("#9a5640"));
      g.tri([w0, d1, 0.36], [w1, d1, 0.36], [mx, d1, ridge - 0.03], wall);
      g.tri([w0, d0, 0.36], [mx, d0, ridge - 0.03], [w1, d0, 0.36], wall);
      g.lathe(x + 0.5, y + 0.97, [[0, 0.07], [0.04, 0.09], [0.04, 0.07], [0.025, 0.06]], C("#d9566e"), 10);
      g.lathe(x + 0.14, y + 1.0, [[0, 0.06], [0.035, 0.08], [0.035, 0.06], [0.025, 0.05]], C("#9fb7c2"), 10);
      return true;
    }
    case "planter": {
      g.box(x + 0.1, y + 0.2, 0, x + 0.9, y + 0.8, 0.3, C("#b9b2a3"), 1.06);
      g.box(x + 0.07, y + 0.17, 0.3, x + 0.93, y + 0.83, 0.34, C("#a39c8c"));
      g.box(x + 0.12, y + 0.22, 0.34, x + 0.88, y + 0.78, 0.35, C("#4a3a2c"));
      bush(g, x + 0.33, y + 0.5, 0.42, 0.2, x * 7 + a, [["#d9566e", "#f0c24b", "#f4efe2"][a % 3]]);
      bush(g, x + 0.67, y + 0.5, 0.42, 0.2, x * 11 + a, [["#d9566e", "#f0c24b", "#f4efe2"][(a + 1) % 3]]);
      return true;
    }
    case "bikes": {
      for (const [o, col] of [[0.25, "#c5452f"], [0.62, "#3d7393"]] as [number, string][]) {
        const by = y + 0.5,
          bx = x + o,
          frame = C(col),
          dk = C("#2a2a2c");
        // parked across the tile, leaning a little
        g.place(bx, by, 0, Math.PI / 2 + 0.1);
        wheel(g, -0.3, 0, 0.2, 0.2, "x", dk, 10);
        wheel(g, 0.3, 0, 0.2, 0.2, "x", dk, 10);
        g.tube([-0.3, 0, 0.2], [-0.08, 0, 0.5], 0.014, 0.014, frame, 5);
        g.tube([-0.08, 0, 0.5], [0.22, 0, 0.52], 0.014, 0.014, frame, 5);
        g.tube([0.02, 0, 0.2], [-0.08, 0, 0.5], 0.014, 0.014, frame, 5);
        g.tube([0.02, 0, 0.2], [0.22, 0, 0.52], 0.014, 0.014, frame, 5);
        g.tube([-0.3, 0, 0.2], [0.02, 0, 0.2], 0.012, 0.012, frame, 5);
        g.tube([0.3, 0, 0.2], [0.2, 0, 0.6], 0.013, 0.013, dk, 5);
        g.tube([0.2, -0.13, 0.6], [0.2, 0.13, 0.6], 0.012, 0.012, dk, 5);
        g.tube([-0.08, 0, 0.5], [-0.1, 0, 0.58], 0.01, 0.01, dk, 4);
        g.orb(-0.11, 0, 0.6, 0.07, 0.035, 0.02, dk, 8, 4);
        g.place(0, 0, 0);
      }
      // the rack they are locked to
      for (const o of [0.1, 0.44, 0.8]) {
        g.tube([x + o, y + 0.5, 0], [x + o, y + 0.5, 0.42], 0.016, 0.016, C("#8d9194"), 5);
        g.tube([x + o, y + 0.5, 0.42], [x + o + 0.1, y + 0.5, 0.42], 0.016, 0.016, C("#8d9194"), 5);
      }
      return true;
    }
    case "counter":
    case "samovar": {
      const col = p.k === "samovar" ? C("#5a3f29") : C(["#5a3f29", "#2f5d43", "#b9bfc2"][a] ?? "#8a6b48"),
        topc = C(a === 2 && p.k === "counter" ? "#d8dcde" : "#e7dcc4");
      g.box(x + 0.04, y + 0.04, 0, x + 0.96, y + 0.96, 0.08, C("#2a2622"));
      g.box(x + 0.03, y + 0.03, 0.08, x + 0.97, y + 0.97, 0.7, col);
      // panelled front
      g.box(x + 0.12, y + 0.97, 0.16, x + 0.88, y + 0.985, 0.62, [col[0] * 1.18, col[1] * 1.18, col[2] * 1.18]);
      g.box(x - 0.01, y - 0.01, 0.7, x + 1.01, y + 1.01, 0.75, topc);
      if (p.k === "samovar") {
        const brass = C("#c9973a");
        g.lathe(cx, cy, [[0.75, 0.13], [0.78, 0.15], [0.8, 0.1], [0.84, 0.16], [1.2, 0.2], [1.3, 0.16], [1.33, 0.1], [1.36, 0.1]], brass, 14);
        g.lathe(cx, cy, [[1.36, 0.08], [1.42, 0.11], [1.52, 0.1], [1.55, 0.05], [1.58, 0.02]], C("#f1ede2"), 12);
        g.tube([cx, cy + 0.19, 0.95], [cx, cy + 0.3, 0.92], 0.018, 0.014, brass, 5);
        for (const s2 of [-1, 1]) g.tube([cx + s2 * 0.19, cy, 1.15], [cx + s2 * 0.27, cy, 1.05], 0.016, 0.016, C("#3a2a20"), 5);
        for (let i = 0; i < 4; i++) g.lathe(x + 0.18 + i * 0.07, y + 0.82, [[0.75, 0.02], [0.79, 0.026], [0.83, 0.02]], C("#b33a1e"), 6);
      } else if (a === 2) {
        const dish = C(["#c9722e", "#f4efe2", "#6f9a52"][x % 3]);
        g.lathe(cx, cy, [[0.75, 0.2], [0.77, 0.3], [0.8, 0.32], [0.8, 0.28]], C("#f4f1ea"), 14);
        g.orb(cx, cy, 0.8, 0.24, 0.24, 0.06, dish, 10, 5);
      } else if (a === 1 && x % 2) {
        g.box(x + 0.3, y + 0.3, 0.75, x + 0.7, y + 0.62, 0.98, C("#3a3d42"));
        g.quad([x + 0.33, y + 0.62, 0.92], [x + 0.67, y + 0.62, 0.92], [x + 0.67, y + 0.52, 1.08], [x + 0.33, y + 0.52, 1.08], C("#9fd0c2"));
      } else if ((x + y) % 2) {
        for (let i = 0; i < 3; i++) g.lathe(x + 0.3 + i * 0.2, y + 0.5, [[0.75, 0.045], [0.76, 0.05], [0.8, 0.02], [0.84, 0.03]], C("#f4f1ea"), 8);
      }
      return true;
    }
    case "shelf": {
      const side = a < 4,
        cols = [["#c5452f", "#e6bd3f", "#3d7393"], ["#3f7f5c", "#ece5d2", "#dc8c2e"], ["#8f4d6e", "#4f9ca5", "#e6bd3f"]][a % 3],
        wood = C("#8a6b48");
      g.box(x + 0.05, y + 0.1, 0, x + 0.95, y + 0.9, 0.06, WOOD_D);
      // back, sides and four boards; the goods stand on the boards
      if (side) g.box(x + 0.05, y + 0.1, 0.06, x + 0.95, y + 0.16, 1.7, wood);
      else g.box(x + 0.05, y + 0.1, 0.06, x + 0.11, y + 0.9, 1.7, wood);
      for (let r = 0; r < 4; r++) {
        const h = 0.2 + r * 0.42;
        g.box(x + 0.05, y + 0.1, h, x + 0.95, y + 0.9, h + 0.035, [wood[0] * 1.1, wood[1] * 1.1, wood[2] * 1.1]);
        if (r === 3) break;
        for (let q = 0; q < 5; q++) {
          const u = 0.12 + q * 0.165,
            col = C(cols[(q + r) % 3]),
            hh = 0.2 + hash(x, y, q + r * 7) * 0.14;
          if (hash(x, q, r) > 0.82) continue;
          if (side) {
            if ((q + r) % 2) g.lathe(x + u + 0.06, y + 0.72, [[h + 0.035, 0.055], [h + 0.035 + hh * 0.7, 0.055], [h + 0.035 + hh, 0.025]], col, 8);
            else g.box(x + u, y + 0.6, h + 0.035, x + u + 0.12, y + 0.84, h + 0.035 + hh, col);
          } else if ((q + r) % 2) g.lathe(x + 0.74, y + u + 0.06, [[h + 0.035, 0.055], [h + 0.035 + hh * 0.7, 0.055], [h + 0.035 + hh, 0.025]], col, 8);
          else g.box(x + 0.6, y + u, h + 0.035, x + 0.86, y + u + 0.12, h + 0.035 + hh, col);
        }
      }
      for (const u of [0.05, 0.92]) {
        if (side) g.box(x + u, y + 0.1, 0.06, x + u + 0.03, y + 0.9, 1.7, wood);
        else g.box(x + 0.05, y + u * 0.86 + 0.1, 0.06, x + 0.95, y + u * 0.86 + 0.13, 1.7, wood);
      }
      return true;
    }
    case "fridge": {
      g.box(x + 0.1, y + 0.1, 0, x + 0.9, y + 0.9, 1.8, C("#eef1f2"));
      g.box(x + 0.1, y + 0.1, 1.8, x + 0.9, y + 0.92, 1.95, C("#c5452f"));
      g.mat = MAT.glow;
      g.glow = 0.9;
      g.on = 1;
      g.box(x + 0.16, y + 0.9, 0.2, x + 0.84, y + 0.905, 1.72, C("#cfe9f0"));
      g.on = 0;
      g.glow = 0;
      g.mat = MAT.plain;
      for (let r = 0; r < 4; r++) {
        g.box(x + 0.16, y + 0.9, 0.2 + r * 0.38, x + 0.84, y + 0.915, 0.215 + r * 0.38, C("#8d9194"));
        for (let q = 0; q < 5; q++) g.lathe(x + 0.24 + q * 0.13, y + 0.93, [[0.215 + r * 0.38, 0.04], [0.4 + r * 0.38, 0.04], [0.47 + r * 0.38, 0.015]], C(["#c5452f", "#e6bd3f", "#3f7f5c", "#3d7393", "#dc8c2e"][(q + r) % 5]), 6);
      }
      g.box(x + 0.82, y + 0.9, 0.2, x + 0.86, y + 0.94, 1.72, C("#b9bfc2"));
      return true;
    }
    case "kitchen":
    case "stove": {
      const steel = C(p.k === "kitchen" ? "#c9cdd0" : "#eae5d8");
      g.box(x + 0.04, y + 0.1, 0, x + 0.96, y + 0.9, 0.72, steel);
      g.box(x + 0.03, y + 0.09, 0.72, x + 0.97, y + 0.91, 0.75, C("#3a3d42"));
      g.box(x + 0.14, y + 0.9, 0.14, x + 0.86, y + 0.91, 0.56, C("#2a2c30"));
      g.tube([x + 0.2, y + 0.93, 0.62], [x + 0.8, y + 0.93, 0.62], 0.012, 0.012, C("#8d9194"), 5);
      for (const [dx, dy] of [[0.3, 0.32], [0.7, 0.32], [0.3, 0.68], [0.7, 0.68]]) g.lathe(x + dx, y + dy, [[0.75, 0.11], [0.76, 0.11], [0.765, 0.07]], C("#1d1c1f"), 10);
      g.lathe(x + 0.3, y + 0.32, [[0.765, 0.12], [0.93, 0.13], [0.94, 0.14], [0.95, 0.13]], C("#8d9194"), 12);
      g.tube([x + 0.3, y + 0.45, 0.9], [x + 0.3, y + 0.62, 0.92], 0.014, 0.014, C("#2a2c30"), 5);
      g.lathe(x + 0.7, y + 0.68, [[0.765, 0.1], [0.83, 0.11], [0.84, 0.09]], C(p.k === "kitchen" ? "#b5351f" : "#c5452f"), 12);
      return true;
    }
    case "bed": {
      g.box(x + 0.02, y + 0.12, 0.1, x + 0.98, y + 0.9, 0.26, WOOD);
      for (const [dx, dy] of [[0.05, 0.15], [0.95, 0.15], [0.95, 0.87], [0.05, 0.87]]) g.box(x + dx - 0.03, y + dy - 0.03, 0, x + dx + 0.03, y + dy + 0.03, 0.1, WOOD_D);
      g.box(x + 0.02, y + 0.14, 0.26, x + 0.98, y + 0.88, 0.4, C("#f4f1ea"), 0.97);
      if (a) g.box(x - 0.02, y + 0.13, 0.3, x + 1.0, y + 0.89, 0.43, C("#4f9ca5"), 0.96);
      else {
        g.box(x + 0.02, y + 0.1, 0, x + 0.09, y + 0.9, 0.8, WOOD_D);
        g.orb(x + 0.32, y + 0.5, 0.43, 0.17, 0.28, 0.06, C("#ffffff"), 10, 5);
      }
      return true;
    }
    case "sofa": {
      const fab = C("#d9a441"),
        dk = C("#c8922f");
      g.box(x + 0.08, y + 0.02, 0.06, x + 0.9, y + 0.98, 0.3, dk);
      for (const u of [0.02, 0.5]) g.box(x + 0.3, y + u + 0.02, 0.3, x + 0.9, y + u + 0.46, 0.42, fab, 0.94);
      g.box(x + 0.04, y, 0.06, x + 0.3, y + 1, 0.82, dk, 0.92);
      if (!a) g.orb(x + 0.5, y + 0.3, 0.5, 0.14, 0.16, 0.12, C("#b5351f"), 8, 5);
      for (const [dx, dy] of [[0.12, 0.06], [0.86, 0.06], [0.86, 0.94], [0.12, 0.94]]) g.box(x + dx - 0.03, y + dy - 0.03, 0, x + dx + 0.03, y + dy + 0.03, 0.06, WOOD_D);
      return true;
    }
    case "wardrobe": {
      const w = C("#7a5638");
      g.box(x + 0.08, y + 0.08, 0.06, x + 0.92, y + 0.7, 1.95, w);
      g.box(x + 0.05, y + 0.05, 1.95, x + 0.95, y + 0.74, 2.02, WOOD_D);
      g.box(x + 0.1, y + 0.1, 0, x + 0.9, y + 0.68, 0.06, WOOD_D);
      for (const u of [0.12, 0.52]) g.box(x + u, y + 0.7, 0.14, x + u + 0.36, y + 0.712, 1.86, [w[0] * 1.15, w[1] * 1.15, w[2] * 1.15]);
      for (const u of [0.44, 0.56]) g.orb(x + u, y + 0.73, 1.0, 0.02, 0.02, 0.02, C("#c9973a"), 6, 4);
      return true;
    }
    case "crate": {
      const [c1, c2] = PRODUCE[a % 4],
        slat = C("#a8845a"),
        slat2 = C("#b08d62");
      // two slatted crates, the back one propped up so the fruit faces the street
      const crate = (x0: number, y0: number, x1: number, y1: number, h0: number, h1: number, col: V3) => {
        g.box(x0, y0, h0, x1, y1, h0 + 0.02, col);
        for (let i = 0; i < 3; i++) {
          const h = h0 + 0.03 + i * (h1 - h0 - 0.03) * 0.36;
          g.box(x0, y1 - 0.02, h, x1, y1, h + (h1 - h0) * 0.24, col);
          g.box(x0, y0, h, x1, y0 + 0.02, h + (h1 - h0) * 0.24, col);
          g.box(x0, y0, h, x0 + 0.02, y1, h + (h1 - h0) * 0.24, col);
          g.box(x1 - 0.02, y0, h, x1, y1, h + (h1 - h0) * 0.24, col);
        }
        for (const [px0, py0] of [[x0, y0], [x1 - 0.03, y0], [x1 - 0.03, y1 - 0.03], [x0, y1 - 0.03]]) g.box(px0, py0, h0, px0 + 0.03, py0 + 0.03, h1, [col[0] * 0.8, col[1] * 0.8, col[2] * 0.8]);
      };
      crate(x + 0.08, y + 0.46, x + 0.92, y + 0.86, 0, 0.3, slat);
      crate(x + 0.12, y + 0.02, x + 0.88, y + 0.44, 0.22, 0.52, slat2);
      g.box(x + 0.14, y + 0.04, 0, x + 0.86, y + 0.42, 0.22, C("#8a6b48"));
      for (let i = 0; i < 15; i++) g.orb(x + 0.17 + (i % 5) * 0.165 + hash(x, i, 1) * 0.03, y + 0.54 + Math.floor(i / 5) * 0.12, 0.29 + hash(x, i, 2) * 0.03, 0.068, 0.068, 0.062, C(i % 3 ? c1 : c2), 7, 5);
      for (let i = 0; i < 12; i++) g.orb(x + 0.2 + (i % 4) * 0.19 + hash(y, i, 1) * 0.03, y + 0.1 + Math.floor(i / 4) * 0.12, 0.51 + hash(y, i, 2) * 0.03, 0.068, 0.068, 0.062, C(i % 2 ? c2 : c1), 7, 5);
      // the price on a card
      g.box(x + 0.44, y + 0.86, 0.18, x + 0.6, y + 0.87, 0.34, C("#f6efdc"));
      return true;
    }
    case "books": {
      g.box(x + 0.08, y + 0.2, 0.45, x + 0.92, y + 0.8, 0.5, C("#6b4a35"));
      for (const [dx, dy] of [[0.12, 0.24], [0.88, 0.24], [0.88, 0.76], [0.12, 0.76]]) g.box(x + dx - 0.025, y + dy - 0.025, 0, x + dx + 0.025, y + dy + 0.025, 0.45, C("#4a3220"));
      const cols = ["#c5452f", "#3d7393", "#e6bd3f", "#3f7f5c", "#ece5d2", "#8f4d6e"];
      let u = x + 0.11;
      for (let i = 0; u < x + 0.86; i++) {
        const wdt = 0.035 + hash(x, i, 2) * 0.035;
        g.box(u, y + 0.3, 0.5, u + wdt, y + 0.52, 0.72 + hash(x, i, 3) * 0.1, C(cols[Math.floor(hash(x, i, 4) * 6)]));
        u += wdt + 0.004;
      }
      // a few laid flat in front, covers up
      for (let i = 0; i < 4; i++) g.box(x + 0.14 + i * 0.19, y + 0.57, 0.5, x + 0.29 + i * 0.19, y + 0.77, 0.52 + hash(x, i, 6) * 0.05, C(cols[(i + x) % 6]));
      return true;
    }
    case "stall": {
      // a market stall: trestle table, four poles, a striped canvas with a fall at the front; goods on the traders' three
      const [s1, s2] = [["#c8372d", "#f4f1ea"], ["#2f6b9a", "#f4f1ea"], ["#3f7f5c", "#f1e6c8"]][a % 3].map(C),
        pole = C("#8a7a63");
      for (const [u, v] of [[0.06, 0.08], [0.94, 0.08], [0.94, 0.92], [0.06, 0.92]]) g.tube([x + u, y + v, 0], [x + u, y + v, 1.86], 0.022, 0.02, pole, 5, false);
      for (const [u, v] of [[0.14, 0.24], [0.86, 0.24], [0.86, 0.76], [0.14, 0.76]]) g.tube([x + u, y + v, 0], [x + u, y + v, 0.7], 0.025, 0.025, WOOD_D, 5, false);
      g.box(x + 0.08, y + 0.18, 0.7, x + 0.92, y + 0.82, 0.76, C("#b08d62"));
      // the canvas: stripes running front to back, sloping to the aisle, with a short valance
      for (let i = 0; i < 6; i++) {
        const u0 = x - 0.05 + i * 0.183,
          u1 = u0 + 0.183,
          col = i % 2 ? s2 : s1;
        g.quad([u0, y + 1.02, 1.78], [u1, y + 1.02, 1.78], [u1, y - 0.02, 1.98], [u0, y - 0.02, 1.98], col);
        g.quad([u0, y + 1.02, 1.62], [u1, y + 1.02, 1.62], [u1, y + 1.02, 1.78], [u0, y + 1.02, 1.78], col);
      }
      return true;
    }
    case "goal": {
      // a five-a-side goal: white posts and bar a little over two metres apart, the net slung back
      const back = a ? -0.42 : 0.42,
        white = C("#f4f4f0"),
        net = C("#e6e6e0"),
        gx = x + 0.5;
      for (const gy of [y + 0.2, y + 1.8]) {
        g.tube([gx, gy, 0], [gx, gy, 1.12], 0.035, 0.035, white, 6, false);
        g.tube([gx, gy, 1.12], [gx - back, gy, 0.05], 0.008, 0.008, net, 4, false);
        g.tube([gx - back, gy, 0.02], [gx, gy, 0.02], 0.008, 0.008, net, 4, false);
      }
      g.tube([gx, y + 0.2, 1.12], [gx, y + 1.8, 1.12], 0.035, 0.035, white, 6, false);
      for (let i = 1; i < 8; i++) {
        const v = y + 0.2 + (i / 8) * 1.6;
        g.tube([gx, v, 1.12], [gx - back, v, 0.04], 0.005, 0.005, net, 3, false);
      }
      for (let k = 1; k < 4; k++) g.tube([gx - back * (k / 4), y + 0.2, 1.12 * (1 - k / 4)], [gx - back * (k / 4), y + 1.8, 1.12 * (1 - k / 4)], 0.005, 0.005, net, 3, false);
      return true;
    }
    case "fence": {
      // pitch netting on steel posts along the touchline
      const post = C("#3c4a46"),
        mesh = C("#4d7a62");
      for (const u of [0, 1]) g.tube([x + u, y + 0.5, 0], [x + u, y + 0.5, 1.8], 0.03, 0.03, post, 6, false);
      g.tube([x, y + 0.5, 1.8], [x + 1, y + 0.5, 1.8], 0.02, 0.02, post, 5, false);
      for (let k = 1; k < 9; k++) g.tube([x, y + 0.5, k * 0.2], [x + 1, y + 0.5, k * 0.2], 0.004, 0.004, mesh, 3, false);
      for (let k = 1; k < 5; k++) g.tube([x + k / 5, y + 0.5, 0], [x + k / 5, y + 0.5, 1.8], 0.004, 0.004, mesh, 3, false);
      return true;
    }
    case "oven": {
      // the baker's wood-fired oven: a brick body, a black iron mouth and the fire glowing inside
      g.box(x + 0.04, y + 0.06, 0, x + 0.96, y + 0.94, 1.1, C(a ? "#9c4a2a" : "#a5512f"));
      g.box(x + 0.02, y + 0.04, 1.1, x + 0.98, y + 0.96, 1.2, C("#c9b79a"));
      for (let k = 1; k < 6; k++) g.box(x + 0.04, y + 0.94, k * 0.18, x + 0.96, y + 0.945, k * 0.18 + 0.015, C("#7a3420"));
      g.box(x + 0.28, y + 0.94, 0.2, x + 0.72, y + 0.955, 0.66, C("#1d1714"));
      g.mat = MAT.glow;
      g.glow = 2.4;
      g.on = 1;
      g.box(x + 0.34, y + 0.956, 0.24, x + 0.66, y + 0.96, 0.44, C("#ff8a2a"));
      g.glow = 0;
      g.on = 0;
      g.mat = MAT.plain;
      lamps.push(x + 0.5, 0.4, y + 1.1, 0.35);
      return true;
    }
    case "trays": {
      g.box(x + 0.04, y + 0.1, 0, x + 0.96, y + 0.86, 0.5, C("#8fa3ad"));
      // crushed ice on a tilted bed, the catch laid out in rows
      g.quad([x + 0.04, y + 0.86, 0.5], [x + 0.96, y + 0.86, 0.5], [x + 0.96, y + 0.1, 0.72], [x + 0.04, y + 0.1, 0.72], C("#eaf3f5"));
      g.box(x + 0.04, y + 0.1, 0.5, x + 0.96, y + 0.13, 0.74, C("#7d919b"));
      for (let i = 0; i < 9; i++) {
        const fx0 = x + 0.2 + (i % 3) * 0.28,
          fy0 = y + 0.24 + Math.floor(i / 3) * 0.21,
          h = 0.71 - (fy0 - y - 0.1) * 0.29,
          col = C(a === 1 ? "#d98f7a" : "#aebcc4");
        g.orb(fx0, fy0, h, 0.11, 0.035, 0.025, col, 8, 4);
        g.tri([fx0 - 0.1, fy0, h], [fx0 - 0.17, fy0 - 0.04, h], [fx0 - 0.17, fy0 + 0.04, h], [col[0] * 0.8, col[1] * 0.8, col[2] * 0.8]);
      }
      return true;
    }
  }
  return false;
}

export function scooter(g: Geo, x: number, y: number, angle: number, col: V3): void {
  const dk = C("#1d1c1f"),
    chrome = C("#b9bfc2");
  g.mat = MAT.plain;
  g.place(x, y, 0, angle);
  wheel(g, -0.36, 0, 0.15, 0.15, "x", dk, 6);
  wheel(g, 0.38, 0, 0.15, 0.15, "x", dk, 6);
  // floorboard, the swelling tail over the engine (enamel that takes the sky), a long seat
  g.mat = MAT.gloss;
  g.glow = 0;
  g.on = 0;
  g.box(-0.2, -0.09, 0.12, 0.22, 0.09, 0.18, col);
  g.orb(-0.3, 0, 0.3, 0.26, 0.11, 0.14, col, 12, 7);
  g.mat = MAT.plain;
  g.orb(-0.26, 0, 0.45, 0.22, 0.085, 0.04, C("#2a2422"), 10, 4);
  // leg shield rising to the handlebars, headlamp, mirrors
  g.mat = MAT.gloss;
  g.quad([0.2, -0.13, 0.14], [0.2, 0.13, 0.14], [0.36, 0.1, 0.62], [0.36, -0.1, 0.62], col);
  g.orb(0.36, 0, 0.7, 0.07, 0.09, 0.06, col, 10, 6);
  g.glow = 0.7;
  g.tube([0.38, 0, 0.15], [0.33, 0, 0.72], 0.022, 0.02, chrome, 6);
  g.glow = 0;
  g.mat = MAT.plain;
  g.tube([0.33, -0.2, 0.74], [0.33, 0.2, 0.74], 0.014, 0.014, dk, 5);
  g.mat = MAT.glow;
  g.glow = 0.8;
  g.orb(0.42, 0, 0.68, 0.025, 0.045, 0.04, C("#fff2c2"), 6, 4);
  g.glow = 0;
  g.mat = MAT.plain;
  for (const s of [-1, 1]) {
    g.tube([0.33, s * 0.16, 0.74], [0.3, s * 0.2, 0.86], 0.006, 0.006, chrome, 4);
    g.orb(0.3, s * 0.2, 0.88, 0.012, 0.035, 0.028, chrome, 6, 4);
  }
  g.mat = MAT.gloss;
  g.orb(0.38, 0, 0.27, 0.17, 0.05, 0.05, col, 8, 4);
  g.mat = MAT.plain;
  g.tube([-0.05, 0.1, 0.12], [-0.02, 0.17, 0.0], 0.01, 0.01, chrome, 4);
  g.place(0, 0, 0);
}

export function car(g: Geo, x: number, y: number, angle: number, col: V3): void {
  const dk = C("#1d1c1f"),
    glass = C("#22323f"),
    chrome = C("#c9cfd2"),
    sill: V3 = [col[0] * 0.85, col[1] * 0.85, col[2] * 0.85];
  g.mat = MAT.plain;
  g.place(x, y, 0, angle);
  for (const wx of [-0.62, 0.62]) for (const wy of [-0.4, 0.4]) {
    g.orb(wx, wy, 0.16, 0.16, 0.07, 0.16, dk, 12, 6);
    g.orb(wx, wy + Math.sign(wy) * 0.05, 0.16, 0.09, 0.03, 0.09, chrome, 8, 4);
  }
  // a boxy saloon of the eighties in lacquer that takes the sky: sill, body, a bonnet and a boot
  // with a little crown to them, a glasshouse that leans in, bumpers
  g.mat = MAT.gloss;
  g.glow = 0;
  g.on = 0;
  g.box(-1.02, -0.42, 0.12, 1.02, 0.42, 0.3, sill);
  g.box(-1.05, -0.43, 0.28, 1.05, 0.43, 0.55, col, 0.97);
  g.arch(-1.04, -0.56, -0.42, 0.42, 0.55, 0.022, col, 6);
  g.arch(0.4, 1.04, -0.42, 0.42, 0.55, 0.022, col, 6);
  g.arch(-0.47, 0.34, -0.33, 0.33, 0.875, 0.028, col, 6);
  for (const s of [-1, 1]) g.box(-0.02, s * 0.36 - 0.02, 0.56, 0.02, s * 0.36 + 0.02, 0.88, col);
  g.glow = 1;
  g.box(-0.58, -0.4, 0.56, 0.42, 0.4, 0.88, glass, 0.8);
  g.glow = 0.7;
  g.box(-1.1, -0.44, 0.2, -1.03, 0.44, 0.28, chrome);
  g.box(1.03, -0.44, 0.2, 1.1, 0.44, 0.28, chrome);
  g.glow = 0;
  g.mat = MAT.plain;
  for (const s of [-1, 1]) {
    g.box(-1.08, s * 0.3 - 0.08, 0.36, -1.05, s * 0.3 + 0.08, 0.46, C("#c8372d"));
    g.mat = MAT.glow;
    g.glow = 0.5;
    g.box(1.05, s * 0.3 - 0.09, 0.36, 1.07, s * 0.3 + 0.09, 0.47, C("#fff6d8"));
    g.glow = 0;
    g.mat = MAT.plain;
    g.orb(0.4, s * 0.47, 0.6, 0.04, 0.03, 0.03, dk, 6, 4);
  }
  g.box(1.05, -0.16, 0.36, 1.065, 0.16, 0.46, dk);
  g.place(0, 0, 0);
}

/** A clinker rowing boat riding at its mooring. */
export function rowboat(g: Geo, x: number, y: number, h: number, angle: number, col: V3): void {
  const inside = C("#8a6b48"),
    dark: V3 = [col[0] * 0.7, col[1] * 0.7, col[2] * 0.7];
  g.mat = MAT.plain;
  g.place(x, y, h, angle);
  const N = 10,
    L = 0.78;
  const half = (u: number): number => 0.27 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.6)), 0.6) * (u > 0 ? 1 : 0.85 + 0.15 * (1 + u));
  const sheer = (u: number): number => 0.24 + 0.08 * u * u;
  for (let i = 0; i < N; i++) {
    const u0 = -1 + (2 * i) / N,
      u1 = -1 + (2 * (i + 1)) / N,
      w0 = half(u0),
      w1 = half(u1),
      x0 = u0 * L,
      x1 = u1 * L;
    for (const s of [-1, 1]) {
      // side planks from keel to gunwale, the inside face, and the rail on top
      g.quad([x0, s * w0 * 0.35, 0], [x1, s * w1 * 0.35, 0], [x1, s * w1, sheer(u1)], [x0, s * w0, sheer(u0)], s > 0 ? col : dark);
      g.quad([x0, s * w0 * 0.9, sheer(u0) - 0.01], [x1, s * w1 * 0.9, sheer(u1) - 0.01], [x1, s * w1 * 0.3, 0.06], [x0, s * w0 * 0.3, 0.06], inside);
      g.quad([x0, s * w0 * 0.9, sheer(u0)], [x1, s * w1 * 0.9, sheer(u1)], [x1, s * w1 * 1.04, sheer(u1) + 0.012], [x0, s * w0 * 1.04, sheer(u0) + 0.012], C("#f1ede2"));
    }
    g.quad([x0, -w0 * 0.3, 0.06], [x1, -w1 * 0.3, 0.06], [x1, w1 * 0.3, 0.06], [x0, w0 * 0.3, 0.06], C("#6e5438"));
  }
  for (const u of [-0.45, 0.05, 0.5]) g.box(u * L - 0.05, -half(u) * 0.86, 0.16, u * L + 0.05, half(u) * 0.86, 0.185, C("#a8845a"));
  for (const s of [-1, 1]) {
    g.tube([0.05, s * 0.1, 0.2], [-0.5, s * 0.62, 0.3], 0.012, 0.012, C("#b08d62"), 5);
    g.box(-0.62, s * 0.6 - 0.03, 0.29, -0.48, s * 0.6 + 0.03, 0.31, C("#b08d62"));
  }
  g.place(0, 0, 0);
}
