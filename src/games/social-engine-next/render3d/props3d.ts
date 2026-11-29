// Street and room furniture modelled by hand for the 3D view. Anything not modelled here falls
// back to the shapes captured from the 2D drawing.
import { hash } from "../core/rng.ts";
import type { Prop } from "../world/map.ts";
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
  }
  return false;
}
