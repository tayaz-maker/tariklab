import { hash } from "../core/rng.ts";
import type { Prop } from "../world/map.ts";
import { PAL } from "./palette.ts";
import { type Ctx, px, py, poly, poly3, box, ellipse, rrect, line, shade, rgba, mix } from "./iso.ts";

// Street furniture, shop fittings and the ferry. Everything is a handful of boxes,
// ellipses and lines in the shared palette.
export const PRODUCE = [["#c5452f", "#d9562e"], ["#e6bd3f", "#7fae45"], ["#6a3d73", "#3f7f5c"], ["#e58a2e", "#d9562e"]];

function steam(c: Ctx, X: number, Y: number, t: number, n = 3): void {
  for (let i = 0; i < n; i++) {
    const k = ((t / 1600 + i / n) % 1 + 1) % 1;
    ellipse(c, X + Math.sin(k * 6 + i) * 2.5, Y - k * 16, 2 + k * 3, 2 + k * 3, `rgba(255,255,255,${0.32 * (1 - k)})`);
  }
}

// the time of year the trees show ([blossom, autumn, bare, snow]); set by the renderer before it draws
let SEASON: readonly number[] = [0, 0, 0, 0];
export const setSeason = (s: readonly number[]): void => void (SEASON = s);
const AUTUMN = ["#8a4a1c", "#b8611f", "#d08a2c", "#e3b347"];
const BLOOM = ["#c45a9a", "#d77bb1", "#e9a3cb", "#f3c4de"];
export function drawTree(c: Ctx, x: number, y: number, v: number, t: number): void {
  const [bloom, autumn, bare, snow] = SEASON,
    // the same trees as in the 3D view are Judas trees, pink in spring before their leaves
    judas = hash(x * 31 + y, 21) < 0.23,
    // each tree turns and drops its leaves in its own time
    turn = Math.max(0, Math.min(1, autumn * (0.75 + hash(v, 61) * 0.5))),
    leafy = Math.max(0, Math.min(1, 1 - bare * (1 + hash(v, 62) * 0.4))); // some trees bare sooner, every tree bare by midwinter
  const X = px(x + 0.5, y + 0.5),
    Y = py(x + 0.5, y + 0.5),
    k = 0.95 + hash(v, 9) * 0.3;
  // tree pit with a stone surround
  ellipse(c, X, Y, 14, 7, "#8a7f6c", "#6f6656");
  ellipse(c, X, Y, 10.5, 5.2, "#4a3b2c");
  // a plane tree: pale, mottled trunk that forks into three limbs
  const top = Y - 44 * k,
    lean = (hash(v, 8) - 0.5) * 6;
  c.lineCap = "round";
  const limb = (x0: number, y0: number, x1: number, y1: number, w0: number, col: string) => {
    c.strokeStyle = col;
    c.lineWidth = w0;
    c.beginPath();
    c.moveTo(x0, y0);
    c.quadraticCurveTo((x0 + x1) / 2 + lean * 0.3, (y0 + y1) / 2 - 3, x1, y1);
    c.stroke();
  };
  limb(X, Y, X + lean, top, 7.5, shade(PAL.trunk, -0.2));
  limb(X - 1.2, Y, X + lean - 1, top, 5, "#8c7a63");
  limb(X + lean, top + 8, X + lean - 20 * k, top - 20 * k, 3.6, "#7a6a55");
  limb(X + lean, top + 4, X + lean + 21 * k, top - 22 * k, 3.6, shade(PAL.trunk, -0.1));
  limb(X + lean, top + 2, X + lean + 2, top - 30 * k, 3.2, "#7a6a55");
  for (let i = 0; i < 6; i++) ellipse(c, X - 2 + hash(v, i, 1) * 3 + (lean * i) / 6, Y - 5 - i * 6.4 * k, 1.5, 2.3, "#cbbfa6");
  // foliage in three depths so the crown has volume: dark underside, body, sunlit top
  const cx = X + lean,
    cy = top - 26 * k;
  if (leafy < 0.98) {
    // bare twigs: what the crown hides in summer
    c.lineWidth = 1.1;
    c.strokeStyle = "#6c5c4a";
    c.beginPath();
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + hash(v, i, 70) * 0.6,
        r = (24 + hash(v, i, 71) * 18) * k,
        bx = cx + Math.cos(a) * r,
        by = cy + Math.sin(a) * r * 0.55 - 6 * k;
      c.moveTo(cx + Math.cos(a) * 6, cy + 4);
      c.quadraticCurveTo(cx + Math.cos(a) * r * 0.5, cy + Math.sin(a) * r * 0.3 - 8 * k, bx, by);
      c.moveTo(bx - Math.cos(a) * r * 0.3, by - Math.sin(a) * r * 0.16);
      c.lineTo(bx + Math.cos(a + 0.6) * 6, by - 5);
    }
    c.stroke();
    if (snow > 0.05)
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2 + hash(v, i, 70) * 0.6,
          r = (24 + hash(v, i, 71) * 18) * k * 0.7;
        ellipse(c, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.55 - 9 * k, 4, 1.2, `rgba(248,250,252,${0.85 * snow})`);
      }
  }
  const pink = judas && bloom > 0.05;
  const tint = (col: string, i: number): string => {
    if (pink) return mix(col, BLOOM[i], bloom * 0.85);
    return mix(col, AUTUMN[i], turn);
  };
  const layer = (n0: number, seed: number, spread: number, lift: number, r0: number, col0: string, hi0: string | null) => {
    // a Judas tree flowers on bare wood: in blossom it is all flower, whatever the leaves are doing
    const n = Math.round(n0 * (pink ? Math.max(leafy, bloom) : leafy));
    const li = (PAL.leaf as readonly string[]).indexOf(col0),
      col = tint(col0, Math.max(0, li)),
      hi = hi0 && tint(PAL.leaf[Math.min(3, li + 1)], Math.min(3, li + 1));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + hash(v, i, seed) * 0.9,
        d = spread * (0.45 + hash(v, i, seed + 1) * 0.55),
        r = r0 * (0.8 + hash(v, i, seed + 2) * 0.5) * k,
        s = Math.sin(t / 1500 + i * 1.7 + v * 3) * 1.5,
        bx = cx + Math.cos(a) * d * k + s,
        by = cy + Math.sin(a) * d * 0.55 * k - lift * k;
      ellipse(c, bx, by, r, r * 0.8, col);
      if (hi) ellipse(c, bx - r * 0.28, by - r * 0.3, r * 0.52, r * 0.36, rgba(hi, 0.6));
      if (snow > 0.05 && lift > 5) ellipse(c, bx - r * 0.1, by - r * 0.45, r * 0.7, r * 0.3, `rgba(248,250,252,${0.8 * snow})`);
    }
  };
  layer(7, 20, 36, -8, 15, PAL.leaf[0], null);
  layer(8, 30, 33, 2, 15, PAL.leaf[1], rgba(PAL.leaf[2], 0.55));
  layer(6, 40, 22, 12, 13, PAL.leaf[2], rgba(PAL.leaf[3], 0.6));
  // a few loose leaves at the edge so the outline is not a row of circles
  for (let i = 0; i < 12; i++) {
    const a = hash(v, i, 50) * Math.PI * 2,
      d = (38 + hash(v, i, 51) * 8) * k;
    if (hash(v, i, 52) > (pink ? Math.max(leafy, bloom) : leafy)) continue;
    ellipse(c, cx + Math.cos(a) * d + Math.sin(t / 900 + i) * 1.2, cy + Math.sin(a) * d * 0.55 - 2, 2.6, 1.7, tint(PAL.leaf[1 + (i % 3)], 1 + (i % 3)));
  }
  // snow in the tree pit
  if (snow > 0.05) ellipse(c, X, Y, 10.5, 5.2, `rgba(242,245,249,${0.9 * snow})`);
}

export function drawLamp(c: Ctx, x: number, y: number, on: number): void {
  const X = px(x, y),
    Y = py(x, y);
  ellipse(c, X, Y, 3.4, 1.7, "#1f2e2b");
  line(c, X, Y, X, Y - 54, "#243b36", 2.2);
  line(c, X, Y - 20, X, Y - 54, "#2f4a44", 1.4);
  line(c, X - 5, Y - 54, X + 5, Y - 54, "#243b36", 1.6);
  poly(c, [X - 4, Y - 55, X + 4, Y - 55, X + 3, Y - 65, X - 3, Y - 65], on > 0.2 ? PAL.lamp : "#e8e0c4", "#243b36", 0.8);
  poly(c, [X - 5, Y - 65, X + 5, Y - 65, X, Y - 70], "#243b36");
}

export function drawBollard(c: Ctx, x: number, y: number): void {
  const X = px(x, y),
    Y = py(x, y);
  rrect(c, X - 2.2, Y - 8, 4.4, 8.5, 1.2, "#34383d");
  ellipse(c, X, Y - 8, 3.3, 1.8, "#4a4f55");
}

/** Whether the Tuesday market is trading: its stalls carry goods only then. Set by the renderer each frame. */
let market = false;
export const setMarket = (on: boolean): void => {
  market = on;
};

/** Draw one prop from the map. Returns nothing; sorting is the renderer's job. */
export function drawProp(c: Ctx, p: Prop, t: number, lit: number): void {
  const x = Math.floor(p.x),
    y = Math.floor(p.y),
    a = p.a ?? 0,
    X = px(x + 0.5, y + 0.5),
    Y = py(x + 0.5, y + 0.5);
  switch (p.k) {
    case "tree":
      return drawTree(c, x, y, a + 1, t);
    case "lamp":
      return drawLamp(c, p.x, p.y, lit);
    case "stool":
      // a low rush-seated stool, the kind every tea garden has
      for (const [lx, ly] of [[0.36, 0.36], [0.64, 0.36], [0.64, 0.64], [0.36, 0.64]]) line(c, px(x + lx, y + ly), py(x + lx, y + ly), px(x + lx + (lx - 0.5) * 0.12, y + ly + (ly - 0.5) * 0.12), py(x + lx, y + ly, 9), PAL.woodDark, 1.6);
      poly3(c, [x + 0.3, y + 0.3, 9, x + 0.7, y + 0.3, 9, x + 0.7, y + 0.7, 9, x + 0.3, y + 0.7, 9], "#dcb76a", "#8a6420", 0.8);
      poly3(c, [x + 0.3, y + 0.3, 9, x + 0.7, y + 0.7, 9], undefined, "rgba(138,100,32,0.6)", 0.6);
      poly3(c, [x + 0.7, y + 0.3, 9, x + 0.3, y + 0.7, 9], undefined, "rgba(138,100,32,0.6)", 0.6);
      return;
    case "ttable": {
      // small round table with a gingham cloth and two tulip glasses of tea
      line(c, X, Y, X, Y - 13, PAL.iron, 2.2);
      ellipse(c, X, Y, 5, 2.4, PAL.iron);
      ellipse(c, X, Y - 11.4, 12.5, 6.4, "#b9b2a3");
      ellipse(c, X, Y - 13, 12.5, 6.4, "#f6f1e4", "#b8b09c");
      c.save();
      c.beginPath();
      c.ellipse(X, Y - 13, 12, 6, 0, 0, Math.PI * 2);
      c.clip();
      c.strokeStyle = "rgba(190,58,40,0.55)";
      c.lineWidth = 1.5;
      c.beginPath();
      for (let i = -3; i <= 3; i++) {
        c.moveTo(X + i * 5 - 14, Y - 13 - 7);
        c.lineTo(X + i * 5 + 14, Y - 13 + 7);
        c.moveTo(X + i * 5 + 14, Y - 13 - 7);
        c.lineTo(X + i * 5 - 14, Y - 13 + 7);
      }
      c.stroke();
      c.restore();
      for (const [dx, dy] of [[-5, -1], [5, 1.6]]) {
        ellipse(c, X + dx, Y - 13 + dy, 3, 1.5, "#ffffff", "#c9c2b0");
        rrect(c, X + dx - 1.3, Y - 17.6 + dy, 2.6, 4, 0.9, "#a8321d");
        ellipse(c, X + dx, Y - 17.6 + dy, 1.3, 0.6, "#d9603a");
      }
      return;
    }
    case "table":
      box(c, x + 0.16, y + 0.16, x + 0.84, y + 0.84, 11, 14, "#f1e6cd");
      box(c, x + 0.44, y + 0.44, x + 0.56, y + 0.56, 0, 11, PAL.woodDark);
      ellipse(c, X - 5, Y - 15.5, 4, 2, "#ffffff", "#c9c2b0");
      ellipse(c, X + 6, Y - 13.5, 4, 2, "#ffffff", "#c9c2b0");
      return;
    case "counter": {
      const col = ["#5a3f29", "#2f5d43", "#b9bfc2"][a] ?? PAL.wood;
      box(c, x + 0.04, y + 0.04, x + 0.96, y + 0.96, 0, 15, col);
      poly3(c, [x, y, 16, x + 1, y, 16, x + 1, y + 1, 16, x, y + 1, 16], a === 2 ? "#d8dcde" : "#e7dcc4", "rgba(0,0,0,0.25)", 0.6);
      if (a === 2) {
        ["#c9722e", "#f4efe2", "#6f9a52"].forEach((col2, i) => i === (x % 3) && poly3(c, [x + 0.15, y + 0.2, 16.5, x + 0.85, y + 0.2, 16.5, x + 0.85, y + 0.8, 16.5, x + 0.15, y + 0.8, 16.5], col2, "#8d9194", 0.6));
        steam(c, X, Y - 18, t + x * 500, 2);
      } else if (a === 1 && x % 2) {
        box(c, x + 0.3, y + 0.25, x + 0.7, y + 0.6, 16, 23, "#3a3d42");
        rrect(c, X - 5, Y - 27, 8, 4, 1, "#9fd0c2");
      }
      return;
    }
    case "samovar":
      box(c, x + 0.04, y + 0.04, x + 0.96, y + 0.96, 0, 15, "#5a3f29");
      poly3(c, [x, y, 16, x + 1, y, 16, x + 1, y + 1, 16, x, y + 1, 16], "#e7dcc4", "rgba(0,0,0,0.25)", 0.6);
      rrect(c, X - 6, Y - 37, 12, 20, 3, "#c9973a", "#8a6420");
      ellipse(c, X, Y - 37, 6, 3, "#e0b55a", "#8a6420");
      rrect(c, X - 3.5, Y - 44, 7, 6, 2, "#f1ede2", "#b5351f");
      ellipse(c, X + 7, Y - 24, 1.6, 1.6, "#8a6420");
      steam(c, X, Y - 46, t);
      return;
    case "shelf": {
      box(c, x + 0.05, y + 0.1, x + 0.95, y + 0.9, 0, 36, "#8a6b48");
      const cols = [["#c5452f", "#e6bd3f", "#3d7393"], ["#3f7f5c", "#ece5d2", "#dc8c2e"], ["#8f4d6e", "#4f9ca5", "#e6bd3f"]][a % 3];
      // goods face whichever side has the aisle: +y for shelves on the back wall, +x otherwise
      const side = a < 4;
      for (let r = 0; r < 3; r++)
        for (let q = 0; q < 4; q++) {
          const u = 0.12 + q * 0.2,
            z = 5 + r * 11;
          if (side) poly3(c, [x + u, y + 0.9, z, x + u + 0.15, y + 0.9, z, x + u + 0.15, y + 0.9, z + 7, x + u, y + 0.9, z + 7], cols[(q + r) % 3]);
          else poly3(c, [x + 0.95, y + u, z, x + 0.95, y + u + 0.15, z, x + 0.95, y + u + 0.15, z + 7, x + 0.95, y + u, z + 7], shade(cols[(q + r) % 3], -0.12));
        }
      return;
    }
    case "fridge":
      box(c, x + 0.1, y + 0.1, x + 0.9, y + 0.9, 0, 40, "#eef1f2");
      poly3(c, [x + 0.16, y + 0.9, 5, x + 0.84, y + 0.9, 5, x + 0.84, y + 0.9, 36, x + 0.16, y + 0.9, 36], "#a9cbd6", "#8d9194", 0.6);
      for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) poly3(c, [x + 0.22 + q * 0.15, y + 0.9, 8 + r * 10, x + 0.32 + q * 0.15, y + 0.9, 8 + r * 10, x + 0.32 + q * 0.15, y + 0.9, 14 + r * 10, x + 0.22 + q * 0.15, y + 0.9, 14 + r * 10], ["#c5452f", "#e6bd3f", "#3f7f5c", "#f3f1eb"][(q + r) % 4]);
      return;
    case "kitchen":
      box(c, x + 0.04, y + 0.1, x + 0.96, y + 0.9, 0, 15, "#c9cdd0");
      poly3(c, [x + 0.04, y + 0.1, 15.5, x + 0.96, y + 0.1, 15.5, x + 0.96, y + 0.9, 15.5, x + 0.04, y + 0.9, 15.5], "#3a3d42");
      ellipse(c, X - 5, Y - 19, 6, 3.4, "#8d9194", "#5c6064");
      rrect(c, X - 11, Y - 25, 12, 6, 1.5, "#9aa0a4", "#5c6064");
      ellipse(c, X + 8, Y - 17.5, 5, 2.8, "#b5351f", "#7a2416");
      steam(c, X - 5, Y - 26, t + x * 700);
      return;
    case "bed":
      box(c, x + 0.02, y + 0.12, x + 0.98, y + 0.9, 0, 7, PAL.wood);
      box(c, x + 0.02, y + 0.14, x + 0.98, y + 0.88, 7, 11, a ? "#4f9ca5" : "#f4f1ea");
      if (!a) {
        box(c, x + 0.02, y + 0.1, x + 0.1, y + 0.9, 0, 22, PAL.woodDark);
        ellipse(c, px(x + 0.42, y + 0.5), py(x + 0.42, y + 0.5, 12), 9, 5.5, "#ffffff", "#d9d4c8");
      }
      return;
    case "sofa":
      box(c, x + 0.08, y, x + 0.9, y + 1, 0, 9, "#d9a441");
      box(c, x + 0.02, y, x + 0.3, y + 1, 9, 20, "#c8922f");
      if (!a) ellipse(c, px(x + 0.6, y + 0.4), py(x + 0.6, y + 0.4, 12), 7, 4.4, "#b5351f");
      return;
    case "wardrobe":
      box(c, x + 0.08, y + 0.08, x + 0.92, y + 0.7, 0, 44, "#7a5638");
      poly3(c, [x + 0.5, y + 0.7, 2, x + 0.5, y + 0.7, 42], undefined, "#4a3220", 1);
      return;
    case "stove":
      box(c, x + 0.04, y + 0.1, x + 0.96, y + 0.8, 0, 15, "#eae5d8");
      poly3(c, [x + 0.04, y + 0.1, 15.5, x + 0.96, y + 0.1, 15.5, x + 0.96, y + 0.8, 15.5, x + 0.04, y + 0.8, 15.5], "#4a4d52");
      rrect(c, X - 4, Y - 26, 9, 7, 2, "#c5452f", "#7a2416");
      return;
    case "crate": {
      const [c1, c2] = PRODUCE[a % 4];
      box(c, x + 0.08, y + 0.12, x + 0.92, y + 0.82, 0, 9, "#a8845a", "#6d5034");
      box(c, x + 0.14, y + 0.02, x + 0.86, y + 0.5, 9, 15, "#b08d62", "#6d5034");
      for (let i = 0; i < 7; i++) ellipse(c, px(x + 0.22 + (i % 4) * 0.19, y + 0.6 + (i > 3 ? 0.14 : 0)), py(x + 0.22 + (i % 4) * 0.19, y + 0.6 + (i > 3 ? 0.14 : 0), 10.5), 3.3, 2.6, i % 3 ? c1 : c2);
      for (let i = 0; i < 4; i++) ellipse(c, px(x + 0.26 + i * 0.17, y + 0.26), py(x + 0.26 + i * 0.17, y + 0.26, 16.5), 3.2, 2.5, i % 2 ? c2 : c1);
      return;
    }
    case "stall": {
      // a market stall: a trestle table under a striped canvas on four poles; goods only while the market trades
      const [s1, s2] = [["#c8372d", "#f4f1ea"], ["#2f6b9a", "#f4f1ea"], ["#3f7f5c", "#f1e6c8"]][a % 3];
      for (const [u, v] of [[0.08, 0.1], [0.92, 0.1], [0.92, 0.9], [0.08, 0.9]]) line(c, px(x + u, y + v), py(x + u, y + v), px(x + u, y + v), py(x + u, y + v, 40), "#7a6a55", 1.4);
      box(c, x + 0.1, y + 0.2, x + 0.9, y + 0.8, 11, 14, "#b08d62", "#6d5034");
      for (const [u, v] of [[0.14, 0.25], [0.86, 0.25], [0.86, 0.75], [0.14, 0.75]]) line(c, px(x + u, y + v), py(x + u, y + v), px(x + u, y + v), py(x + u, y + v, 11), "#6d5034", 1.2);
      if (market) {
        const [c1, c2] = PRODUCE[a % 4];
        for (let i = 0; i < 3; i++) {
          box(c, x + 0.14 + i * 0.25, y + 0.3, x + 0.34 + i * 0.25, y + 0.7, 14, 19, "#a8845a", "#6d5034");
          for (let k = 0; k < 4; k++) ellipse(c, px(x + 0.19 + i * 0.25 + (k % 2) * 0.1, y + 0.4 + (k > 1 ? 0.16 : 0)), py(x + 0.19 + i * 0.25 + (k % 2) * 0.1, y + 0.4 + (k > 1 ? 0.16 : 0), 20), 2.8, 2.2, (i + k) % 2 ? c1 : c2);
        }
      }
      for (let i = 0; i < 6; i++) {
        const u0 = x - 0.04 + i * 0.18,
          u1 = u0 + 0.18;
        poly3(c, [u0, y + 0.02, 44, u1, y + 0.02, 44, u1, y + 0.98, 39, u0, y + 0.98, 39], i % 2 ? s2 : s1, "rgba(40,30,20,0.25)", 0.5);
      }
      return;
    }
    case "goal": {
      // a five-a-side goal: white posts and bar, a net slung back
      const back = a ? -0.35 : 0.35,
        p0: [number, number] = [x + 0.5, y + 0.2],
        p1: [number, number] = [x + 0.5, y + 1.8];
      for (const [gx, gy] of [p0, p1]) {
        line(c, px(gx, gy), py(gx, gy), px(gx, gy), py(gx, gy, 26), "#f4f4f0", 2.4);
        line(c, px(gx, gy), py(gx, gy, 26), px(gx - back, gy), py(gx - back, gy), "rgba(230,230,225,0.7)", 1);
      }
      line(c, px(p0[0], p0[1]), py(p0[0], p0[1], 26), px(p1[0], p1[1]), py(p1[0], p1[1], 26), "#f4f4f0", 2.4);
      poly3(c, [p0[0], p0[1], 26, p1[0], p1[1], 26, p1[0] - back, p1[1], 0, p0[0] - back, p0[1], 0], "rgba(240,240,236,0.14)", "rgba(240,240,236,0.5)", 0.6);
      for (let i = 1; i < 6; i++) {
        const v = p0[1] + (i / 6) * (p1[1] - p0[1]);
        line(c, px(p0[0], v), py(p0[0], v, 26), px(p0[0] - back, v), py(p0[0] - back, v), "rgba(240,240,236,0.35)", 0.5);
      }
      return;
    }
    case "fence": {
      // pitch netting on steel posts
      for (const u of [0, 1]) line(c, px(x + u, y + 0.5), py(x + u, y + 0.5), px(x + u, y + 0.5), py(x + u, y + 0.5, 36), "#3c4a46", 1.6);
      poly3(c, [x, y + 0.5, 0, x + 1, y + 0.5, 0, x + 1, y + 0.5, 36, x, y + 0.5, 36], "rgba(46,92,70,0.16)", "rgba(46,92,70,0.6)", 0.6);
      for (let k = 1; k < 6; k++) line(c, px(x, y + 0.5), py(x, y + 0.5, k * 6), px(x + 1, y + 0.5), py(x + 1, y + 0.5, k * 6), "rgba(46,92,70,0.4)", 0.5);
      for (let k = 1; k < 5; k++) line(c, px(x + k / 5, y + 0.5), py(x + k / 5, y + 0.5), px(x + k / 5, y + 0.5), py(x + k / 5, y + 0.5, 36), "rgba(46,92,70,0.4)", 0.5);
      return;
    }
    case "oven": {
      // the baker's wood-fired oven: a brick body, a black iron mouth, the fire inside
      box(c, x + 0.04, y + 0.06, x + 0.96, y + 0.94, 0, 30, a ? "#9c4a2a" : "#a5512f", "#6b2f1b");
      box(c, x + 0.02, y + 0.04, x + 0.98, y + 0.96, 30, 34, "#c9b79a");
      for (let k = 1; k < 5; k++) line(c, px(x + 0.04, y + 0.94), py(x + 0.04, y + 0.94, k * 6), px(x + 0.96, y + 0.94), py(x + 0.96, y + 0.94, k * 6), "rgba(60,24,12,0.35)", 0.6);
      poly3(c, [x + 0.3, y + 0.95, 6, x + 0.7, y + 0.95, 6, x + 0.7, y + 0.95, 18, x + 0.3, y + 0.95, 18], "#1d1714", "#3a3a3a", 1);
      poly3(c, [x + 0.36, y + 0.951, 7, x + 0.64, y + 0.951, 7, x + 0.64, y + 0.951, 12, x + 0.36, y + 0.951, 12], rgba("#ff9a3a", 0.75 + 0.2 * Math.sin(t / 220 + a)));
      return;
    }
    case "books":
      box(c, x + 0.08, y + 0.2, x + 0.92, y + 0.8, 0, 12, "#6b4a35");
      for (let i = 0; i < 9; i++) {
        const u = x + 0.12 + i * 0.086;
        box(c, u, y + 0.3, u + 0.07, y + 0.72, 12, 17 + hash(x, i, 3) * 4, ["#c5452f", "#3d7393", "#e6bd3f", "#3f7f5c", "#ece5d2", "#8f4d6e"][Math.floor(hash(x, i, 4) * 6)]);
      }
      return;
    case "trays":
      box(c, x + 0.04, y + 0.1, x + 0.96, y + 0.86, 0, 9, "#8fa3ad");
      poly3(c, [x + 0.04, y + 0.1, 12, x + 0.96, y + 0.1, 12, x + 0.96, y + 0.86, 8, x + 0.04, y + 0.86, 8], "#eaf3f5", "#b9c7cc", 0.6);
      for (let i = 0; i < 6; i++) {
        const fxp = px(x + 0.2 + (i % 3) * 0.28, y + 0.3 + Math.floor(i / 3) * 0.32),
          fyp = py(x + 0.2 + (i % 3) * 0.28, y + 0.3 + Math.floor(i / 3) * 0.32, 10.5);
        ellipse(c, fxp, fyp, 6, 2, a === 1 ? "#d98f7a" : "#aebcc4", "#6f7f88");
        poly(c, [fxp - 6, fyp, fxp - 9, fyp - 2, fxp - 9, fyp + 2], "#8c9aa2");
      }
      return;
    case "cart":
      ellipse(c, px(x + 0.2, y + 0.9), py(x + 0.2, y + 0.9, 5), 4.5, 5, "#2a2a2c", "#8d9194");
      ellipse(c, px(x + 0.9, y + 0.9), py(x + 0.9, y + 0.9, 5), 4.5, 5, "#2a2a2c", "#8d9194");
      box(c, x + 0.08, y + 0.2, x + 0.94, y + 0.84, 6, 22, "#b5351f");
      box(c, x + 0.12, y + 0.24, x + 0.9, y + 0.8, 22, 34, "rgba(214,236,240,0.55)", "#f1ede2");
      for (let i = 0; i < 5; i++) ellipse(c, px(x + 0.25 + i * 0.13, y + 0.8), py(x + 0.25 + i * 0.13, y + 0.8, 27), 3, 3.4, "#b9763a", "#6b3f1c");
      box(c, x + 0.02, y + 0.16, x + 1, y + 0.88, 34, 36, "#f4efe2");
      return;
    case "statue": {
      if (a !== 3) return;
      const cx = px(25, 18),
        cy = py(25, 18);
      for (const [r, z, col] of [[40, 0, "#b9b2a3"], [34, 5, "#c8c1b1"], [20, 10, "#aaa293"]] as [number, number, string][]) {
        ellipse(c, cx, cy - z, r, r / 2, shade(col, -0.18));
        ellipse(c, cx, cy - z - 5, r, r / 2, col);
      }
      rrect(c, cx - 15, cy - 44, 30, 30, 3, "#a39b8c");
      ellipse(c, cx, cy - 44, 15, 7.5, "#b8b0a1");
      const bz = "#3f6b5c",
        by = cy - 50;
      // a cormorant drying its wings, in weathered bronze
      poly(c, [cx - 3, by, cx - 30, by - 20, cx - 26, by - 6, cx - 8, by + 4], shade(bz, -0.15));
      poly(c, [cx + 3, by, cx + 30, by - 20, cx + 26, by - 6, cx + 8, by + 4], bz);
      ellipse(c, cx, by - 4, 7, 14, bz);
      c.strokeStyle = bz;
      c.lineWidth = 4;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(cx, by - 14);
      c.quadraticCurveTo(cx + 5, by - 26, cx + 1, by - 32);
      c.stroke();
      ellipse(c, cx + 2, by - 33, 3.4, 3, bz);
      poly(c, [cx + 4, by - 34, cx + 12, by - 32, cx + 4, by - 31], "#8d7a3c");
      ellipse(c, cx - 2, by - 8, 2.4, 6, rgba("#9fd0b6", 0.5));
      return;
    }
    case "bench": {
      if (a) {
        box(c, x + 0.3, y + 0.06, x + 0.62, y + 0.94, 7, 9, "#8a5f3a", "#5a3f29");
        box(c, x + 0.22, y + 0.06, x + 0.3, y + 0.94, 9, 18, "#7a5234", "#5a3f29");
        for (const yy of [y + 0.1, y + 0.82]) box(c, x + 0.3, yy, x + 0.6, yy + 0.08, 0, 7, PAL.iron);
      } else {
        box(c, x + 0.06, y + 0.3, x + 0.94, y + 0.62, 7, 9, "#8a5f3a", "#5a3f29");
        box(c, x + 0.06, y + 0.22, x + 0.94, y + 0.3, 9, 18, "#7a5234", "#5a3f29");
        for (const xx of [x + 0.1, x + 0.82]) box(c, xx, y + 0.3, xx + 0.08, y + 0.6, 0, 7, PAL.iron);
      }
      return;
    }
    case "booth":
      box(c, x + 0.08, y + 0.08, x + 0.92, y + 0.92, 0, 40, "#efe6cf");
      poly3(c, [x + 0.2, y + 0.92, 16, x + 0.8, y + 0.92, 16, x + 0.8, y + 0.92, 32, x + 0.2, y + 0.92, 32], PAL.glass, "#3f7f78", 1);
      box(c, x - 0.02, y - 0.02, x + 1.02, y + 1.02, 40, 44, "#3f7f78");
      rrect(c, px(x + 0.5, y + 0.92) - 11, py(x + 0.5, y + 0.92, 12) - 3, 22, 7, 1, "#3f7f78");
      c.fillStyle = "#f6efdc";
      c.font = '700 5px "Trebuchet MS",sans-serif';
      c.textAlign = "center";
      c.fillText("JETON", px(x + 0.5, y + 0.92), py(x + 0.5, y + 0.92, 12) + 2.4);
      return;
    case "atm":
      // a free-standing cash machine booth, the kind every İstanbul square has
      box(c, x + 0.16, y + 0.2, x + 0.84, y + 0.8, 0, 44, "#e9edf2");
      box(c, x + 0.12, y + 0.16, x + 0.88, y + 0.84, 44, 50, "#1f4f8f");
      poly3(c, [x + 0.28, y + 0.8, 22, x + 0.72, y + 0.8, 22, x + 0.72, y + 0.8, 36, x + 0.28, y + 0.8, 36], lit > 0.2 ? "#bfe9ff" : "#7fb6d9", "#12325c", 1);
      poly3(c, [x + 0.3, y + 0.8, 12, x + 0.7, y + 0.8, 12, x + 0.7, y + 0.8, 19, x + 0.3, y + 0.8, 19], "#aab2bd", "#5b6470", 0.8);
      rrect(c, px(x + 0.5, y + 0.84) - 11, py(x + 0.5, y + 0.84, 47) - 3.2, 22, 6.4, 1, "#1f4f8f");
      c.fillStyle = "#ffffff";
      c.font = '700 5px "Trebuchet MS",sans-serif';
      c.textAlign = "center";
      c.fillText("ATM", px(x + 0.5, y + 0.84), py(x + 0.5, y + 0.84, 47) + 1.9);
      return;
    case "barrier": {
      for (const u of [0.12, 0.88]) box(c, x + u - 0.04, y + 0.46, x + u + 0.04, y + 0.54, 0, 20, "#d8d8d2");
      for (let i = 0; i < 6; i++) poly3(c, [x + 0.06 + i * 0.148, y + 0.5, 11, x + 0.06 + (i + 1) * 0.148, y + 0.5, 11, x + 0.06 + (i + 1) * 0.148, y + 0.5, 19, x + 0.06 + i * 0.148, y + 0.5, 19], i % 2 ? "#f4f1ea" : "#d2452c");
      ellipse(c, px(x + 0.12, y + 0.5), py(x + 0.12, y + 0.5, 23), 2.6, 2.6, lit > 0.2 ? "#ffb347" : "#e5a02a");
      return;
    }
    case "cathouse":
      box(c, x + 0.15, y + 0.2, x + 0.85, y + 0.8, 0, 12, "#c2a071", "#8a6b48");
      poly3(c, [x + 0.25, y + 0.8, 1, x + 0.75, y + 0.8, 1, x + 0.75, y + 0.8, 10, x + 0.25, y + 0.8, 10], "#5a4634");
      ellipse(c, px(x + 0.5, y + 0.95), py(x + 0.5, y + 0.95, 1), 5, 2.4, "#d9566e");
      ellipse(c, px(x + 0.1, y + 1.02), py(x + 0.1, y + 1.02), 4, 2, "#9fb7c2", "#6f7f88");
      return;
    case "planter":
      box(c, x + 0.1, y + 0.2, x + 0.9, y + 0.8, 0, 9, "#b9b2a3", "#8f8878");
      for (let i = 0; i < 9; i++) {
        const fxp = px(x + 0.18 + hash(x, i, 1) * 0.64, y + 0.3 + hash(x, i, 2) * 0.4),
          fyp = py(x + 0.18 + hash(x, i, 1) * 0.64, y + 0.3 + hash(x, i, 2) * 0.4, 11 + hash(x, i, 3) * 4);
        ellipse(c, fxp, fyp, 3.6, 3, i % 3 ? PAL.leaf[1 + (i % 2)] : ["#d9566e", "#f0c24b", "#f4efe2"][a % 3]);
      }
      return;
    case "bikes":
      for (const o of [0.25, 0.6]) {
        const bx = px(x + o, y + 0.5),
          by = py(x + o, y + 0.5);
        c.strokeStyle = "#2a2a2c";
        c.lineWidth = 1.2;
        for (const dx of [-7, 7]) {
          c.beginPath();
          c.ellipse(bx + dx, by - 6 - dx * 0.25, 5, 6, 0, 0, Math.PI * 2);
          c.stroke();
        }
        line(c, bx - 7, by - 4.2, bx + 1, by - 13, o < 0.4 ? "#c5452f" : "#3d7393", 1.6);
        line(c, bx + 1, by - 13, bx + 7, by - 7.8, o < 0.4 ? "#c5452f" : "#3d7393", 1.6);
        line(c, bx + 5, by - 16, bx + 9, by - 15, "#2a2a2c", 1.4);
      }
      return;
  }
}

/** Flat things that sit under everyone's feet. */
export function drawRug(c: Ctx, x: number, y: number): void {
  poly3(c, [x - 0.3, y - 0.4, 0.3, x + 2.3, y - 0.4, 0.3, x + 2.3, y + 1.6, 0.3, x - 0.3, y + 1.6, 0.3], "#a33b3b", "#f0c24b", 1.4);
  poly3(c, [x + 0.1, y, 0.4, x + 1.9, y, 0.4, x + 1.9, y + 1.2, 0.4, x + 0.1, y + 1.2, 0.4], "#c96a4c", "#f4ecd9", 0.8);
  poly3(c, [x + 1, y + 0.2, 0.5, x + 1.6, y + 0.6, 0.5, x + 1, y + 1, 0.5, x + 0.4, y + 0.6, 0.5], "#2f4b6e");
}

export const FERRY = { len: 12, wid: 3, berthX: 28.95, berthY: 30 };

/** The Daramcık ferry at hull origin (bx, by); its bow points west, towards the pier.
 * Returns the window polygons so the renderer can light them at night. */
export function drawFerry(c: Ctx, bx: number, by: number, t: number, moving: boolean, night: number): number[][] {
  const bob = Math.sin(t / 900) * 0.8,
    L = FERRY.len,
    Wd = FERRY.wid,
    z = (v: number) => v * 2 + bob,
    mid = by + Wd / 2;
  const wins: number[][] = [];
  if (moving)
    for (let i = 0; i < 6; i++) {
      const k = ((t / 1100 + i / 6) % 1 + 1) % 1,
        wx = bx + L + 0.5 + k * 7,
        wy = mid + Math.sin(i * 9) * 1.3;
      ellipse(c, px(wx, wy), py(wx, wy) + 12, 16 + k * 14, 6 + k * 4, `rgba(233,244,238,${0.4 * (1 - k)})`);
    }
  const hull = "#1b2433",
    red = "#a8382b",
    white = "#f3f0e6";
  const side = (z0: number, z1: number, col: string) => {
    // port side seen from the camera: bow wedge, long flank, stern
    poly3(c, [bx - 1.8, mid, z(z0), bx, by + Wd, z(z0), bx, by + Wd, z(z1), bx - 1.8, mid, z(z1)], shade(col, -0.08));
    poly3(c, [bx, by + Wd, z(z0), bx + L, by + Wd, z(z0), bx + L, by + Wd, z(z1), bx, by + Wd, z(z1)], col);
    poly3(c, [bx + L, by + Wd, z(z0), bx + L + 0.5, mid, z(z0), bx + L + 0.5, mid, z(z1), bx + L, by + Wd, z(z1)], shade(col, -0.18));
    poly3(c, [bx + L + 0.5, mid, z(z0), bx + L, by, z(z0), bx + L, by, z(z1), bx + L + 0.5, mid, z(z1)], shade(col, -0.3));
  };
  side(-2, 1.5, red);
  side(1.5, 11, hull);
  side(11, 13.5, white);
  const deck = (zz: number, inset: number, col: string, edge: string) =>
    poly3(c, [bx - 1.8 + inset * 2, mid, z(zz), bx + inset, by + inset, z(zz), bx + L - inset, by + inset, z(zz), bx + L + 0.5 - inset, mid, z(zz), bx + L - inset, by + Wd - inset, z(zz), bx + inset, by + Wd - inset, z(zz)], col, edge, 0.7);
  deck(13.5, 0, "#b9966a", "#7d5f3c");
  c.save();
  c.transform(1, 0.5, 0, 1, px(bx + 0.6, by + Wd), py(bx + 0.6, by + Wd, z(5)));
  c.fillStyle = white;
  c.font = '700 9px "Trebuchet MS",sans-serif';
  c.textAlign = "left";
  c.fillText("DARAMCIK", 0, 0);
  c.restore();
  const cabin = (x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, n: number, col = white) => {
    poly3(c, [bx + x0, by + y1, z(z0), bx + x1, by + y1, z(z0), bx + x1, by + y1, z(z1), bx + x0, by + y1, z(z1)], shade(col, -0.07), "rgba(60,60,50,0.35)", 0.5);
    poly3(c, [bx + x1, by + y1, z(z0), bx + x1, by + y0, z(z0), bx + x1, by + y0, z(z1), bx + x1, by + y1, z(z1)], shade(col, -0.2), "rgba(60,60,50,0.35)", 0.5);
    poly3(c, [bx + x0 - 0.12, by + y0 - 0.1, z(z1), bx + x1 + 0.12, by + y0 - 0.1, z(z1), bx + x1 + 0.12, by + y1 + 0.1, z(z1), bx + x0 - 0.12, by + y1 + 0.1, z(z1)], "#cfd3d1", "rgba(60,60,50,0.45)", 0.6);
    const span = (x1 - x0 - 0.4) / n;
    for (let i = 0; i < n; i++) {
      const u0 = bx + x0 + 0.2 + i * span + span * 0.14,
        u1 = u0 + span * 0.72;
      const pts = [u0, by + y1, z(z0 + (z1 - z0) * 0.32), u1, by + y1, z(z0 + (z1 - z0) * 0.32), u1, by + y1, z(z1 - 3.5), u0, by + y1, z(z1 - 3.5)];
      poly3(c, pts, night > 0.3 ? "#f7d892" : "#22384c", "rgba(20,30,40,0.6)", 0.5);
      const flat: number[] = [];
      for (let q = 0; q < 12; q += 3) flat.push(px(pts[q], pts[q + 1]), py(pts[q], pts[q + 1], pts[q + 2]));
      wins.push(flat);
    }
    // end windows on the stern face
    poly3(c, [bx + x1, by + y0 + 0.3, z(z0 + (z1 - z0) * 0.32), bx + x1, by + y1 - 0.3, z(z0 + (z1 - z0) * 0.32), bx + x1, by + y1 - 0.3, z(z1 - 3.5), bx + x1, by + y0 + 0.3, z(z1 - 3.5)], night > 0.3 ? "#e9c77f" : "#263a4b");
  };
  const railing = (zz: number, inset: number, x0: number, x1: number) => {
    c.strokeStyle = white;
    c.lineWidth = 0.8;
    c.beginPath();
    for (const zr of [zz + 5, zz + 2.6]) {
      c.moveTo(px(bx + x0, by + Wd - inset), py(bx + x0, by + Wd - inset, z(zr)));
      c.lineTo(px(bx + x1, by + Wd - inset), py(bx + x1, by + Wd - inset, z(zr)));
    }
    for (let u = x0; u <= x1 + 0.01; u += 0.55) {
      c.moveTo(px(bx + u, by + Wd - inset), py(bx + u, by + Wd - inset, z(zz)));
      c.lineTo(px(bx + u, by + Wd - inset), py(bx + u, by + Wd - inset, z(zz + 5)));
    }
    c.stroke();
  };
  cabin(0.9, 0.22, 11.1, 2.78, 13.5, 29, 14);
  poly3(c, [bx + 0.5, by + 0.15, z(29), bx + 11.5, by + 0.15, z(29), bx + 11.5, by + 2.85, z(29), bx + 0.5, by + 2.85, z(29)], "#c7a676", "#7d5f3c", 0.7);
  poly3(c, [bx + 0.5, by + 2.85, z(27.6), bx + 11.5, by + 2.85, z(27.6), bx + 11.5, by + 2.85, z(29), bx + 0.5, by + 2.85, z(29)], white);
  cabin(3, 0.5, 8.4, 2.5, 29, 42, 8);
  cabin(1.1, 0.6, 2.8, 2.4, 29, 45, 2, "#f8f5ec");
  // wheelhouse glass band on its forward face is hidden from here; give the roof an edge instead
  for (const u of [3.6, 5.2]) {
    const X = px(bx + u, by + 1.2),
      Y = py(bx + u, by + 1.2, z(42));
    rrect(c, X - 7, Y - 4, 14, 5, 2.4, "#f8f5ec", "#b9b5a6");
  }
  // funnel
  const fxp = px(bx + 7, mid),
    fyp = py(bx + 7, mid, z(42));
  ellipse(c, fxp, fyp, 9, 4.4, "#b8862e");
  rrect(c, fxp - 9, fyp - 34, 18, 34, 1.5, "#dba843");
  c.fillStyle = "rgba(0,0,0,0.14)";
  c.fillRect(fxp + 3, fyp - 34, 6, 34);
  c.fillStyle = white;
  c.fillRect(fxp - 9, fyp - 22, 18, 4);
  rrect(c, fxp - 9, fyp - 35, 18, 8, 1.5, hull);
  ellipse(c, fxp, fyp - 35, 9, 4.4, "#2a3547", "#111823");
  ellipse(c, fxp, fyp - 35, 5.5, 2.6, "#0c1017");
  for (let i = 0; i < 5; i++) {
    const k = ((t / 3000 + i / 5) % 1 + 1) % 1;
    ellipse(c, fxp + k * 36 + Math.sin(i * 7 + k * 5) * 4, fyp - 40 - k * 40, 6 + k * 13, 5 + k * 10, `rgba(214,216,220,${(moving ? 0.55 : 0.28) * (1 - k)})`);
  }
  railing(29, 0.15, 8.4, 11.4);
  railing(13.5, 0.05, 0.2, 1);
  railing(13.5, 0.05, 11, 11.9);
  for (const u of [9, 10.2, 11.2]) ellipse(c, px(bx + u, by + Wd - 0.15), py(bx + u, by + Wd - 0.15, z(31.5)), 2.8, 2.8, "#e5772e", white);
  // passengers on the open stern deck
  for (let i = 0; i < 4; i++) {
    const X = px(bx + 8.9 + i * 0.6, by + 1 + (i % 2) * 0.9),
      Y = py(bx + 8.9 + i * 0.6, by + 1 + (i % 2) * 0.9, z(29));
    rrect(c, X - 2.6, Y - 12, 5.2, 9, 2, ["#c5452f", "#3d7393", "#e6bd3f", "#3f7f5c"][i]);
    ellipse(c, X, Y - 14.5, 2.9, 3, ["#e5ba90", "#d09d70", "#f2d2ae", "#b27b52"][i]);
  }
  line(c, px(bx + 1.9, mid), py(bx + 1.9, mid, z(44)), px(bx + 1.9, mid), py(bx + 1.9, mid, z(62)), "#3a3d42", 1.3);
  line(c, px(bx + 1.5, mid), py(bx + 1.5, mid, z(57)), px(bx + 2.3, mid), py(bx + 2.3, mid, z(57)), "#3a3d42", 1);
  return wins;
}

/** A moored rowing boat, bobbing. */
export function drawBoat(c: Ctx, x: number, y: number, col: string, t: number): void {
  const X = px(x, y),
    Y = py(x, y) + 12 + Math.sin(t / 700 + x) * 1;
  c.save();
  c.translate(X, Y);
  c.rotate(-0.46 + Math.sin(t / 1300 + y) * 0.03);
  ellipse(c, 0, 2.5, 21, 6.5, "rgba(8,30,44,0.3)");
  c.beginPath();
  c.moveTo(-20, -1);
  c.quadraticCurveTo(-10, 7, 4, 7);
  c.quadraticCurveTo(16, 6, 21, -1);
  c.quadraticCurveTo(10, -7.5, -6, -7);
  c.quadraticCurveTo(-16, -6, -20, -1);
  c.fillStyle = col;
  c.fill();
  c.strokeStyle = "#f4f1ea";
  c.lineWidth = 1.3;
  c.stroke();
  c.beginPath();
  c.moveTo(-15, -1);
  c.quadraticCurveTo(-8, 4, 3, 4);
  c.quadraticCurveTo(12, 3.5, 16, -1);
  c.quadraticCurveTo(8, -5, -5, -4.6);
  c.quadraticCurveTo(-12, -4, -15, -1);
  c.fillStyle = shade(col, -0.32);
  c.fill();
  c.fillStyle = "#b9966a";
  c.fillRect(-7, -4.4, 2.6, 8);
  c.fillRect(4, -4.2, 2.6, 7.6);
  c.restore();
}

// ---- decoration that nobody bumps into ----------------------------------------------------
export type Decor = { k: string; x: number; y: number; a?: number };
const FLAGS = ["#c8442f", "#f0b445", "#3fa7a0", "#f6efdc", "#2f4b6e"];

export function drawDecor(c: Ctx, d: Decor, t: number): void {
  const X = px(d.x, d.y),
    Y = py(d.x, d.y),
    a = d.a ?? 0;
  if (d.k === "pot") {
    poly(c, [X - 4.4, Y - 8, X + 4.4, Y - 8, X + 3.2, Y, X - 3.2, Y], "#b0623c", "#7a3f24", 0.6);
    ellipse(c, X, Y - 8, 4.4, 2, "#c4744a", "#7a3f24");
    if (a % 3 === 2) {
      // a little olive tree
      line(c, X, Y - 8, X, Y - 22, PAL.trunk, 1.4);
      for (const [dx, dy, r] of [[-4, -24, 5], [3, -26, 5.5], [0, -30, 5], [5, -21, 4]]) ellipse(c, X + dx, Y + dy, r, r * 0.8, "#7d9460");
    } else {
      for (let i = 0; i < 6; i++) ellipse(c, X + (hash(a, i, 1) - 0.5) * 10, Y - 11 - hash(a, i, 2) * 7, 3.6, 3, PAL.leaf[1 + (i % 3)]);
      if (a % 3 === 0) for (let i = 0; i < 4; i++) ellipse(c, X + (hash(a, i, 3) - 0.5) * 9, Y - 14 - hash(a, i, 4) * 5, 1.7, 1.5, ["#e0546c", "#f0c24b", "#f4efe2"][a % 3 | 0] ?? "#e0546c");
    }
  } else if (d.k === "scooter" || d.k === "car") {
    // parked along a wall: drawn side-on, sheared onto the street's own axis
    const dir = a % 2 ? -1 : 1,
      col = ["#c8372d", "#2f5f8a", "#e9e4d6", "#3b3b3f", "#d8a528", "#5d7f58"][Math.floor(a / 2) % 6];
    c.save();
    c.translate(X, Y);
    c.transform(1, dir * 0.5, 0, 1, 0, 0);
    if (d.k === "scooter") {
      ellipse(c, 0, 1, 15, 3, "rgba(20,20,30,0.2)");
      for (const wx of [-9, 9]) {
        ellipse(c, wx, -4, 4.2, 4.2, "#1d1c1f", "#0d0c0e");
        ellipse(c, wx, -4, 1.6, 1.6, "#9a9aa0");
      }
      rrect(c, -8, -12, 15, 6.5, 2.5, col, shade(col, -0.45));
      rrect(c, -7, -15.5, 9.5, 3.6, 1.6, "#2a2422", "#141110");
      poly(c, [6, -6, 9.5, -6, 11.5, -17, 9.5, -17], shade(col, -0.12), shade(col, -0.45), 0.6);
      line(c, 8.2, -18.5, 13, -19.5, "#2a2422", 1.4);
      rrect(c, -13.5, -17, 6.5, 6, 1, "#3a3532", "#1c1917");
    } else {
      ellipse(c, 0, 2, 34, 5, "rgba(20,20,30,0.22)");
      rrect(c, -30, -15, 60, 12, 4, col, shade(col, -0.45));
      poly(c, [-19, -15, -13, -25, 12, -25, 20, -15], shade(col, -0.06), shade(col, -0.45), 0.7);
      poly(c, [-16, -15.5, -11.5, -23, -1, -23, -1, -15.5], "#9fc2d4", "#3d5560", 0.5);
      poly(c, [1, -15.5, 1, -23, 10.5, -23, 16.5, -15.5], "#9fc2d4", "#3d5560", 0.5);
      for (const wx of [-19, 19]) {
        ellipse(c, wx, -3, 5.6, 5.6, "#1d1c1f", "#0d0c0e");
        ellipse(c, wx, -3, 2.4, 2.4, "#a9a9ae");
      }
      rrect(c, 27, -11, 3, 3, 1, "#ffe9a8");
      rrect(c, -30, -11, 2.4, 3, 1, "#c73a2c");
      line(c, -30, -8, 30, -8, shade(col, -0.25), 0.7);
    }
    c.restore();
  } else if (d.k === "bin") {
    rrect(c, X - 4.6, Y - 13, 9.2, 13.5, 1.6, "#3f6f5a", "#274a3b");
    ellipse(c, X, Y - 13, 4.6, 2.1, "#4f8068", "#274a3b");
    c.fillStyle = "rgba(255,255,255,0.25)";
    c.fillRect(X - 3, Y - 8, 6, 1.2);
  } else if (d.k === "board") {
    poly(c, [X - 6, Y, X - 4.5, Y - 17, X + 4.5, Y - 17, X + 6, Y], "#2c2f33", "#7a5638", 1.4);
    c.fillStyle = "#f6efdc";
    c.font = '700 4px "Trebuchet MS",sans-serif';
    c.textAlign = "center";
    c.fillText(a ? "ÇAY" : "MENÜ", X, Y - 12);
    c.fillStyle = "#f0c24b";
    c.fillRect(X - 3.5, Y - 9.5, 7, 0.8);
    c.fillRect(X - 3.5, Y - 7, 5, 0.8);
    c.fillRect(X - 3.5, Y - 4.5, 6, 0.8);
  } else if (d.k === "flowers") {
    rrect(c, X - 4.4, Y - 9, 8.8, 9.5, 1.4, ["#4f7ea0", "#b9bfc2", "#3f7f5c"][a % 3], "rgba(0,0,0,0.3)");
    for (let i = 0; i < 9; i++) {
      const fx = X + (hash(a, i, 5) - 0.5) * 12,
        fy = Y - 12 - hash(a, i, 6) * 9;
      line(c, X + (fx - X) * 0.3, Y - 8, fx, fy, "#4f8a45", 0.8);
      ellipse(c, fx, fy, 2.6, 2.3, [["#e0546c", "#f29bb0"], ["#f0c24b", "#f6e27a"], ["#b784c9", "#f4efe2"]][a % 3][i % 2]);
    }
  } else if (d.k === "bunting") {
    // a string of pennants between (x, y) and (x + a, y), sagging in the middle
    const n = 11;
    c.strokeStyle = "rgba(40,36,30,0.7)";
    c.lineWidth = 0.6;
    c.beginPath();
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        gx = d.x + a * u,
        gz = 63 - Math.sin(u * Math.PI) * 7;
      if (i) c.lineTo(px(gx, d.y), py(gx, d.y, gz));
      else c.moveTo(px(gx, d.y), py(gx, d.y, gz));
    }
    c.stroke();
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n,
        gx = d.x + a * u,
        gz = 63 - Math.sin(u * Math.PI) * 7,
        fx = px(gx, d.y),
        fy = py(gx, d.y, gz),
        sway = Math.sin(t / 380 + i * 1.7 + d.x) * 1.4;
      poly(c, [fx - 3.2, fy, fx + 3.2, fy, fx + sway, fy + 7], FLAGS[(i + Math.floor(d.x)) % FLAGS.length], "rgba(0,0,0,0.18)", 0.4);
    }
  }
}

export function drawPigeon(c: Ctx, X: number, Y: number, dir: number, mode: number, t: number, id: number): void {
  // mode 0 walking, 1 pecking, 2 flying
  c.save();
  c.translate(X, Y);
  c.scale(dir < 0 ? -1 : 1, 1);
  const col = id % 3 === 0 ? "#8a8f98" : id % 3 === 1 ? "#6f7682" : "#a7a9ad";
  if (mode === 2) {
    const flap = Math.sin(t / 55 + id) * 5;
    poly(c, [-1, -3, -8, -6 - flap, -3, -1.5], shade(col, -0.15));
    poly(c, [1, -3, 8, -6 - flap, 3, -1.5], shade(col, 0.1));
    ellipse(c, 0, -2, 4, 2.2, col);
    ellipse(c, 3.6, -3.2, 1.7, 1.6, "#565c68");
  } else {
    const peck = mode === 1 ? Math.max(0, Math.sin(t / 120 + id * 2)) * 2.6 : 0;
    line(c, -0.6, 0, -0.6, -1.6, "#c9624a", 0.7);
    line(c, 1, 0, 1, -1.6, "#c9624a", 0.7);
    ellipse(c, 0, -3.2, 4, 2.5, col);
    poly(c, [-3.4, -3.6, -7, -2.2, -3.2, -1.8], shade(col, -0.22));
    ellipse(c, 3.3, -5.2 + peck, 1.8, 1.7, "#565c68");
    ellipse(c, 2.6, -3.9 + peck * 0.5, 1.5, 1.2, "#5f8f7a");
    poly(c, [4.8, -5.2 + peck, 6.6, -4.6 + peck, 4.8, -4.4 + peck], "#d9a441");
  }
  c.restore();
}
