// Everything in the 3D world that does not move: the ground and the sea wall, the sea, every
// building with its painted façades and its roof, the furniture of the square and the rooms.
// The façades, the paving and most of the props are the same art the 2D renderer draws: the
// painters are asked for flat textures, or their solid shapes are captured as geometry.
import { hash, hashStr } from "../core/rng.ts";
import { BUILDINGS, PROPS, T, W, H, tileAt, venueAt, type Building } from "../world/map.ts";
import { PAL } from "../render/palette.ts";
import { NULL_CTX, capture, setFlat, type Sink } from "../render/iso.ts";
import { paintGround } from "../render/ground.ts";
import { AWNINGS, FLOORS, STYLES, WALLS, backdropStyle, drawAwning, faceTexture, heightOf, roofGeometry } from "../render/buildings.ts";
import { drawProp, drawRug } from "../render/props.ts";
import { BACKDROP, BOATS, BOLLARDS, DECOR } from "../render/renderer.ts";
import { Geo, MAT, PX_H, colour, type V3 } from "./geo.ts";
import { car, prop3d, rowboat, scooter } from "./props3d.ts";
import type { Engine, Item, Mesh } from "./gl.ts";

/** Building heights are stretched in 3D so that a storey clears a person's head. */
export const BZ = 1.6 / PX_H;
/** Street furniture keeps close to its drawn size. */
export const PZ = 1.1 / PX_H;
export const SEA_H = -0.42;
/** The carriageway of Çarşı Sokağı lies a kerb's height below the pavements on either side. */
export const ROAD_DROP = 0.075;
const isRoad = (x: number, y: number): boolean => (y === 10 || y === 11) && tileAt(x, y) === T.COBBLE;
/** Height of the ground under a point: feet step down off the kerb over a hand's width. */
export function groundH(x: number, y: number): number {
  if (!isRoad(Math.floor(x), Math.floor(y))) return 0;
  const edge = Math.min(y - 10, 12 - y, isRoad(Math.floor(x) - 1, Math.floor(y)) ? 9 : x - Math.floor(x), isRoad(Math.floor(x) + 1, Math.floor(y)) ? 9 : Math.floor(x) + 1 - x);
  return -ROAD_DROP * Math.min(1, edge / 0.12);
}
const GROUND_PX = 64;
const C = (s: string): V3 => colour(s) ?? [1, 0, 1];

export function sinkFor(g: Geo, zs: number): Sink {
  return {
    box(x0, y0, x1, y1, z0, z1, col) {
      const c = colour(col);
      if (c) g.box(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1) * zs, Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1) * zs, c, 1, true);
    },
    poly(p, fill) {
      const c = colour(fill);
      if (!c || p.length < 9) return;
      const pts: V3[] = [];
      for (let i = 0; i < p.length; i += 3) pts.push([p[i], p[i + 1], p[i + 2] * zs]);
      g.poly(pts, c);
    },
  };
}

export type Block = { b: Building; shell: Item; lamps: number };
export type Tree = { x: number; y: number; item: Item };
export type City = { ground: Item; sea: Item; blocks: Block[]; rooms: Item; street: Item; signed: Item; trees: Tree[]; lamps: number[]; mesh: Mesh };

const isSea = (x: number, y: number): boolean => (x >= 0 && y >= 0 && x < W && y < H ? tileAt(x, y) === T.SEA : y >= 27 || x >= 45);

function tree(g: Geo, x: number, y: number, v: number): void {
  const k = 0.92 + hash(v, 3) * 0.3,
    bark = C("#7d7466"),
    lean = (hash(v, 4) - 0.5) * 0.18;
  g.mat = MAT.plain;
  // an iron grate set in the paving, a trunk that flares at the root, three boughs
  g.lathe(x, y, [[0, 0.4], [0.03, 0.4], [0.035, 0.36]], C("#4c4a47"), 14);
  g.lathe(x, y, [[0.03, 0.17], [0.12, 0.115], [0.5, 0.095], [1.1 * k, 0.085]], bark, 10);
  const fork: V3 = [x + lean * 0.3, y, 1.1 * k];
  g.tube([x, y, 1.0 * k], fork, 0.085, 0.08, bark, 8, false);
  const tips: V3[] = [];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + hash(v, i, 5) * 1.2,
      tip: V3 = [x + Math.cos(a) * 0.5 * k + lean, y + Math.sin(a) * 0.5 * k, (1.75 + hash(v, i, 6) * 0.3) * k];
    g.tube(fork, tip, 0.07, 0.035, bark, 7, false);
    tips.push(tip);
  }
  g.mat = MAT.leaf;
  // leaves in the light on top, deep shade underneath: the crown reads as a volume
  const tone = (bh: number, i: number): V3 => {
    const u = Math.max(0, Math.min(1, (bh / k - 1.75) / 1.35 + (hash(v, i, 12) - 0.5) * 0.35)),
      lo = C("#2f6a36"),
      hi = C(hash(v, 2) > 0.5 ? "#86bd58" : "#74b04e");
    return [lo[0] + (hi[0] - lo[0]) * u, lo[1] + (hi[1] - lo[1]) * u, lo[2] + (hi[2] - lo[2]) * u];
  };
  const blob = (bx: number, by: number, bh: number, r: number, i: number) => g.orb(bx, by, bh, r, r * (0.92 + hash(v, i, 11) * 0.16), r * 0.78, tone(bh, i), 11, 7);
  blob(x + lean, y, 2.5 * k, 0.86 * k, 0);
  let n = 1;
  for (const tip of tips) {
    blob(tip[0], tip[1], tip[2] + 0.25 * k, 0.6 * k, n++);
    for (let i = 0; i < 4; i++) {
      const a = hash(v, n, 13) * Math.PI * 2,
        r = (0.35 + hash(v, n, 14) * 0.4) * k;
      blob(tip[0] + Math.cos(a) * r, tip[1] + Math.sin(a) * r, tip[2] + (0.05 + hash(v, n, 15) * 0.75) * k, (0.3 + hash(v, n, 16) * 0.22) * k, n++);
    }
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + hash(v, i, 17);
    blob(x + lean + Math.cos(a) * 0.95 * k, y + Math.sin(a) * 0.95 * k, (2.0 + hash(v, i, 18) * 0.5) * k, (0.34 + hash(v, i, 19) * 0.16) * k, n++);
  }
  // sprays of leaves standing off the crown, so it has an edge and not an outline
  for (let i = 0; i < 46; i++) {
    const a = hash(v, i, 31) * Math.PI * 2,
      el = (hash(v, i, 32) - 0.25) * 1.5,
      R = (0.8 + hash(v, i, 33) * 0.22) * k,
      r = (0.13 + hash(v, i, 34) * 0.1) * k;
    g.orb(x + lean + Math.cos(a) * Math.cos(el) * R * 1.05, y + Math.sin(a) * Math.cos(el) * R * 1.05, 2.42 * k + Math.sin(el) * R * 0.86, r, r, r * 0.9, tone(2.42 * k + Math.sin(el) * R * 0.86, i + 60), 6, 4);
  }
  g.mat = MAT.plain;
}

function lamp(g: Geo, x: number, y: number): void {
  const iron = C("#24403a");
  g.mat = MAT.plain;
  // a cast-iron post: stepped base, fluted shaft with a collar, a four-paned lantern under a cap
  g.lathe(x, y, [[0, 0.1], [0.05, 0.1], [0.07, 0.075], [0.2, 0.06], [0.24, 0.045], [0.3, 0.034], [1.0, 0.027], [1.03, 0.04], [1.06, 0.027], [1.82, 0.022], [1.86, 0.05], [1.9, 0.085], [1.92, 0.085]], iron, 10);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    g.tube([x + Math.cos(a) * 0.08, y + Math.sin(a) * 0.08, 1.92], [x + Math.cos(a) * 0.115, y + Math.sin(a) * 0.115, 2.17], 0.008, 0.008, iron, 4, false);
  }
  g.lathe(x, y, [[2.17, 0.14], [2.2, 0.135], [2.27, 0.05], [2.3, 0.02], [2.36, 0.012], [2.37, 0]], iron, 8);
  g.mat = MAT.glow;
  g.glow = 3.4;
  g.lathe(x, y, [[1.925, 0.07], [2.165, 0.105]], C("#ffe2a0"), 4);
  g.glow = 0;
  g.mat = MAT.plain;
}

function statue(g: Geo): void {
  const stone = C("#c2bbad"),
    dark = C("#a69f91"),
    bronze = C("#3f7a68");
  g.lathe(25, 18, [[0, 1.2], [0.14, 1.2], [0.16, 1.12], [0.17, 0.95], [0.3, 0.95], [0.32, 0.88]], dark, 28);
  g.lathe(25, 18, [[0.32, 0.5], [0.4, 0.5], [0.44, 0.42], [0.5, 0.38], [1.25, 0.33], [1.3, 0.4], [1.36, 0.44], [1.4, 0.44], [1.42, 0.4]], stone, 20);
  // a cormorant drying its wings
  g.orb(25, 18, 1.78, 0.17, 0.17, 0.3, bronze, 12, 8);
  g.tube([25, 18, 1.98], [25.08, 18.08, 2.38], 0.07, 0.045, bronze, 8);
  g.orb(25.11, 18.11, 2.43, 0.075, 0.075, 0.065, bronze, 8, 6);
  g.tube([25.14, 18.14, 2.43], [25.28, 18.28, 2.4], 0.028, 0.008, bronze, 6);
  for (const s of [-1, 1]) {
    const sh: V3 = [25 + s * 0.1, 18 - s * 0.1, 2.0],
      el: V3 = [25 + s * 0.45, 18 - s * 0.45, 2.22],
      tip: V3 = [25 + s * 0.8, 18 - s * 0.8, 2.02];
    g.tube(sh, el, 0.05, 0.035, bronze, 6);
    g.tube(el, tip, 0.035, 0.012, bronze, 6);
    for (let i = 0; i < 6; i++) {
      const u = i / 5,
        a: V3 = u < 0.5 ? [sh[0] + (el[0] - sh[0]) * u * 2, sh[1] + (el[1] - sh[1]) * u * 2, sh[2] + (el[2] - sh[2]) * u * 2] : [el[0] + (tip[0] - el[0]) * (u * 2 - 1), el[1] + (tip[1] - el[1]) * (u * 2 - 1), el[2] + (tip[2] - el[2]) * (u * 2 - 1)];
      g.tube(a, [a[0] - 0.02, a[1] - 0.02, a[2] - 0.42 + u * 0.14], 0.03, 0.006, bronze, 5);
    }
  }
  g.tube([25 - 0.06, 18 - 0.06, 1.55], [25 - 0.2, 18 - 0.2, 1.42], 0.05, 0.015, bronze, 6);
}

function decor(g: Geo, lamps: number[]): void {
  for (const d of DECOR) {
    const a = d.a ?? 0;
    g.mat = MAT.plain;
    if (d.k === "pot" || d.k === "flowers") {
      g.lathe(d.x, d.y, [[0, 0.09], [0.2, 0.135], [0.235, 0.15], [0.25, 0.14], [0.25, 0.11]], C("#b0623c"), 12);
      if (d.k === "pot" && a % 3 === 2) {
        g.drum(d.x, d.y, 0.24, 0.75, 0.025, 0.02, C(PAL.trunk), 5, false);
        g.mat = MAT.leaf;
        for (let i = 0; i < 4; i++) g.orb2(d.x + (hash(a, i, 1) - 0.5) * 0.25, d.y + (hash(a, i, 2) - 0.5) * 0.25, 0.8 + hash(a, i, 3) * 0.22, 0.17, 0.14, C("#7d9460"), 6, 4);
      } else {
        g.mat = MAT.leaf;
        for (let i = 0; i < 5; i++) g.orb2(d.x + (hash(a, i, 1) - 0.5) * 0.2, d.y + (hash(a, i, 2) - 0.5) * 0.2, 0.3 + hash(a, i, 3) * 0.14, 0.1, 0.09, C(d.k === "flowers" ? ["#e0567a", "#f0c040", "#f4f1ea", "#b05ad0"][(a + i) % 4] : PAL.leaf[1 + (i % 3)]), 5, 3);
      }
    } else if (d.k === "bin") {
      g.drum(d.x, d.y, 0, 0.42, 0.12, 0.14, C("#3f7f5c"), 8);
      g.drum(d.x, d.y, 0.42, 0.46, 0.15, 0.15, C("#2f5f45"), 8);
    } else if (d.k === "board") {
      g.box(d.x - 0.16, d.y - 0.03, 0, d.x + 0.16, d.y + 0.03, 0.62, C("#2b2622"), 0.9);
      g.box(d.x - 0.13, d.y + 0.03, 0.14, d.x + 0.13, d.y + 0.035, 0.56, C("#f2e7c8"));
    } else if (d.k === "bunting") {
      // a line of pennants sagging between two points above the street
      const n = Math.round(a * 2.2);
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          x = d.x + a * u,
          hgt = 2.55 - Math.sin(u * Math.PI) * 0.38;
        if (i < n) {
          const u2 = (i + 1) / n;
          g.limb([x, d.y, hgt], [d.x + a * u2, d.y, 2.55 - Math.sin(u2 * Math.PI) * 0.38], 0.006, 0.006, C("#2a2622"));
        }
        if (i > 0 && i < n) g.tri([x - 0.09, d.y, hgt], [x + 0.09, d.y, hgt], [x, d.y, hgt - 0.24], C(["#c8372d", "#e6a93a", "#3ba6a0", "#f4f1ea", "#2f4f7f"][i % 5]));
      }
    } else if (d.k === "scooter") scooter(g, d.x, d.y, a % 2 ? Math.PI / 2 : 0.15, C(["#c8372d", "#2f5f8a", "#e9e4d6"][Math.floor(a / 2) % 3]));
    else if (d.k === "car") car(g, d.x, d.y, 0, C(["#c8372d", "#2f5f8a", "#e9e4d6", "#3b3b3f", "#d8a528", "#5d7f58"][Math.floor(a / 2) % 6]));
  }
  g.mat = MAT.plain;
  for (const [x, y] of BOLLARDS) {
    g.lathe(x, y, [[0, 0.09], [0.04, 0.09], [0.06, 0.06], [0.26, 0.05], [0.28, 0.085], [0.33, 0.085], [0.35, 0.05]], C("#2e2d31"), 10);
  }
  BOATS.forEach(([x, y, col], i) => rowboat(g, x, y, SEA_H - 0.04, x > 45 ? Math.PI / 2 + (i % 2 ? 0.12 : -0.1) : i % 2 ? 0.1 : -0.08, C(col)));
  // bulbs strung over the tea garden: lit after dark
  for (const [ax, ay, az, bx, by, bz] of [[8.05, 14.2, 44, 11.5, 15.5, 66], [11.5, 15.5, 66, 14.5, 19.5, 66], [14.5, 19.5, 66, 9.2, 21.6, 50], [11.5, 15.5, 66, 15.4, 13.4, 52]]) {
    for (let i = 0; i <= 12; i++) {
      const u = i / 12,
        x = ax + (bx - ax) * u,
        y = ay + (by - ay) * u,
        hgt = (az + (bz - az) * u - Math.sin(u * Math.PI) * 7) * PZ * 1.25;
      if (i < 12) {
        const u2 = (i + 1) / 12;
        g.mat = MAT.plain;
        g.limb([x, y, hgt], [ax + (bx - ax) * u2, ay + (by - ay) * u2, (az + (bz - az) * u2 - Math.sin(u2 * Math.PI) * 7) * PZ * 1.25], 0.006, 0.006, C("#2a2622"));
      }
      if (i > 0 && i < 12) {
        g.mat = MAT.glow;
        g.glow = 2.6;
        g.orb2(x, y, hgt - 0.05, 0.035, 0.045, C(["#ffe08a", "#ffb86a", "#fff2c2"][i % 3]), 5, 3);
        g.glow = 0;
        if (i % 6 === 3) lamps.push(x, hgt, y, 0.3);
      }
    }
  }
  g.mat = MAT.plain;
}

/** Depth on a façade: sills, hoods and jambs round each window, balconies, air conditioners, a cornice. */
function relief(g: Geo, b: Building, st: { wall: string; trim: string }, which: "x" | "y", wins: { pts: number[]; shop: boolean; k: number }[], hpx: number, own: boolean): void {
  const seed = hashStr(b.id) + (which === "x" ? 7 : 0),
    trim = C(st.trim),
    len = which === "y" ? b.x1 - b.x0 : b.y1 - b.y0,
    top = hpx * BZ;
  // a box given along the wall (u0..u1), up the wall (h0..h1) and out from it (0..d)
  const out = (u0: number, u1: number, h0: number, h1: number, d0: number, d1: number, col: V3, taper = 1) => {
    if (which === "y") g.box(b.x0 + u0, b.y1 + d0, h0, b.x0 + u1, b.y1 + d1, h1, col, taper);
    else g.box(b.x1 + d0, b.y1 - u1, h0, b.x1 + d1, b.y1 - u0, h1, col, taper);
  };
  const at = (u: number, d: number, h: number): V3 => (which === "y" ? [b.x0 + u, b.y1 + d, h] : [b.x1 + d, b.y1 - u, h]);
  out(-0.05, len + 0.05, top - 0.16, top - 0.04, 0, 0.1, trim);
  out(-0.08, len + 0.08, top - 0.04, top + 0.02, 0, 0.15, trim);
  out(0, len, 0, 0.16, 0, 0.035, C("#8d8678"));
  for (const wn of wins) {
    if (wn.shop) continue;
    const xs = [wn.pts[0], wn.pts[2], wn.pts[4], wn.pts[6]],
      ys = [wn.pts[1], wn.pts[3], wn.pts[5], wn.pts[7]],
      u0 = Math.min(...xs) / 32,
      u1 = Math.max(...xs) / 32,
      h1 = (hpx - Math.min(...ys)) * BZ,
      h0 = (hpx - Math.max(...ys)) * BZ;
    if (u1 - u0 < 0.12 || h1 - h0 < 0.2 || u0 < 0 || u1 > len) continue;
    out(u0 - 0.06, u1 + 0.06, h0 - 0.07, h0 - 0.02, 0, 0.075, trim);
    out(u0 - 0.05, u1 + 0.05, h1 + 0.02, h1 + 0.075, 0, 0.055, trim);
    out(u0 - 0.045, u0 - 0.005, h0 - 0.02, h1 + 0.02, 0, 0.03, trim);
    out(u1 + 0.005, u1 + 0.045, h0 - 0.02, h1 + 0.02, 0, 0.03, trim);
    const r = hash(seed, wn.k, 21);
    if (h0 > 1.4 && r < (own ? 0.2 : 0.12)) {
      // a shallow balcony on brackets, an iron rail, sometimes washing or a pot
      const iron = C("#2b2f33");
      out(u0 - 0.14, u1 + 0.14, h0 - 0.13, h0 - 0.07, 0, 0.34, C("#b9b2a3"));
      for (const u of [u0 - 0.08, u1 + 0.08]) g.tube(at(u, 0.02, h0 - 0.3), at(u, 0.28, h0 - 0.13), 0.02, 0.02, C("#8d8678"), 4, false);
      const n = Math.max(3, Math.round((u1 - u0 + 0.28) / 0.07));
      for (let i = 0; i <= n; i++) {
        const u = u0 - 0.14 + ((u1 - u0 + 0.28) * i) / n;
        g.tube(at(u, 0.32, h0 - 0.07), at(u, 0.32, h0 + 0.36), 0.007, 0.007, iron, 3, false);
      }
      g.tube(at(u0 - 0.14, 0.32, h0 + 0.36), at(u1 + 0.14, 0.32, h0 + 0.36), 0.013, 0.013, iron, 4, false);
      for (const u of [u0 - 0.14, u1 + 0.14]) g.tube(at(u, 0, h0 + 0.36), at(u, 0.32, h0 + 0.36), 0.013, 0.013, iron, 4, false);
      if (r < 0.09) {
        const p = at(u0 + 0.02, 0.22, h0 - 0.07);
        g.lathe(p[0], p[1], [[p[2], 0.05], [p[2] + 0.1, 0.07]], C("#b0623c"), 8);
        g.mat = MAT.leaf;
        g.orb(p[0], p[1], p[2] + 0.2, 0.1, 0.1, 0.12, C("#5f9a4a"), 7, 5);
        g.mat = MAT.plain;
      }
    } else if (h0 > 1.2 && r > 0.86) {
      // an air conditioner's outdoor unit on its bracket
      out(u1 - 0.3, u1 + 0.02, h0 - 0.36, h0 - 0.1, 0.03, 0.2, C("#dcdcd6"));
      out(u1 - 0.26, u1 - 0.06, h0 - 0.32, h0 - 0.14, 0.2, 0.205, C("#7f8588"));
    } else if (h0 > 1.2 && r > 0.8 && r < 0.84) {
      // washing on a line under the sill
      const cols = ["#f4f1ea", "#c8372d", "#3d7393", "#e6bd3f"];
      g.tube(at(u0 - 0.05, 0.16, h0 - 0.12), at(u1 + 0.05, 0.16, h0 - 0.12), 0.004, 0.004, C("#2a2622"), 3, false);
      for (let i = 0; i < 3; i++) {
        const u = u0 + ((u1 - u0) * (i + 0.2)) / 3;
        g.quad(at(u, 0.16, h0 - 0.12), at(u + (u1 - u0) / 4, 0.16, h0 - 0.12), at(u + (u1 - u0) / 4, 0.17, h0 - 0.36 - hash(seed, i, 3) * 0.1), at(u, 0.17, h0 - 0.36 - hash(seed, i, 3) * 0.1), C(cols[Math.floor(hash(seed, wn.k, i) * 4)]));
      }
    }
  }
  // a rainwater pipe down one end of the wall
  g.tube(at(0.06, 0.04, 0.05), at(0.06, 0.04, top - 0.2), 0.022, 0.022, C("#6f7477"), 5, false);
}

/** What collects on a flat İstanbul roof: a solar water heater, a dish, a tank, a stair head. */
function roofClutter(g: Geo, b: Building, top: number): void {
  const v = hashStr(b.id),
    w = b.x1 - b.x0,
    d = b.y1 - b.y0;
  if (w < 2 || d < 2) return;
  g.mat = MAT.plain;
  const px0 = b.x0 + 0.6 + hash(v, 1) * (w - 2.2),
    py0 = b.y0 + 0.6 + hash(v, 2) * (d - 2.2);
  // solar heater: a tilted panel with its drum above
  g.quad([px0, py0 + 0.9, top + 0.08], [px0 + 0.8, py0 + 0.9, top + 0.08], [px0 + 0.8, py0 + 0.2, top + 0.55], [px0, py0 + 0.2, top + 0.55], C("#1d2f4a"));
  g.box(px0 - 0.02, py0 + 0.18, top, px0 + 0.02, py0 + 0.22, top + 0.6, C("#8d9194"));
  g.box(px0 + 0.78, py0 + 0.18, top, px0 + 0.82, py0 + 0.22, top + 0.6, C("#8d9194"));
  g.tube([px0 - 0.05, py0 + 0.14, top + 0.66], [px0 + 0.85, py0 + 0.14, top + 0.66], 0.13, 0.13, C("#d9dcdf"), 10);
  if (hash(v, 3) > 0.35) {
    const sx = b.x0 + 0.5 + hash(v, 4) * (w - 1),
      sy = b.y1 - 0.45;
    g.tube([sx, sy, top], [sx, sy, top + 0.45], 0.02, 0.02, C("#8d9194"), 5, false);
    g.lathe(sx, sy + 0.05, [[top + 0.4, 0.02], [top + 0.44, 0.2], [top + 0.5, 0.27]], C("#e3e3de"), 12);
  }
  if (hash(v, 5) > 0.5 && w > 3 && d > 3) {
    const tx = b.x0 + 0.5 + hash(v, 6) * (w - 2),
      ty = b.y0 + 0.4;
    g.box(tx, ty, top, tx + 1.0, ty + 1.2, top + 1.05, C("#cfc7b6"));
    g.box(tx - 0.05, ty - 0.05, top + 1.05, tx + 1.05, ty + 1.25, top + 1.12, C("#8d8678"));
    g.box(tx + 0.3, ty + 1.2, top, tx + 0.7, ty + 1.21, top + 0.85, C("#4a5a52"));
  }
}

export function buildCity(E: Engine): City {
  const g = new Geo(120000);
  const lamps: number[] = [];

  // ---- the ground: paving painted straight down, then laid tile by tile -------------------------
  const gc = document.createElement("canvas");
  gc.width = W * GROUND_PX;
  gc.height = H * GROUND_PX;
  const ctx = gc.getContext("2d")!;
  ctx.fillStyle = PAL.asphalt;
  ctx.fillRect(0, 0, gc.width, gc.height);
  setFlat(GROUND_PX);
  try {
    paintGround(ctx, 0, 0, gc.width, gc.height);
  } finally {
    setFlat(0);
  }
  // shade gathers where walls meet the ground
  ctx.save();
  ctx.shadowColor = "rgba(22,24,44,0.55)";
  ctx.shadowBlur = GROUND_PX * 0.55;
  ctx.fillStyle = "rgba(22,24,44,0.5)";
  for (const b of BUILDINGS) ctx.fillRect(b.x0 * GROUND_PX, b.y0 * GROUND_PX, (b.x1 - b.x0) * GROUND_PX, (b.y1 - b.y0) * GROUND_PX);
  ctx.restore();
  const groundTex = E.texture(gc);
  const groundFirst = g.n;
  g.mat = MAT.ground;
  const white: V3 = [1, 1, 1];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (tileAt(x, y) === T.SEA) continue;
      const h = isRoad(x, y) ? -ROAD_DROP : 0;
      g.quad([x, y + 1, h], [x + 1, y + 1, h], [x + 1, y, h], [x, y, h], white, [x / W, (y + 1) / H, (x + 1) / W, y / H]);
    }
  const groundCount = g.n - groundFirst;

  // ---- everything plain that stands in the street --------------------------------------------
  const streetFirst = g.n;
  g.mat = MAT.plain;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const t = tileAt(x, y);
      if (t === T.SEA) continue;
      const wall = t === T.PIER ? C("#6f5236") : C(PAL.quayWall);
      if (isSea(x, y + 1)) g.quad([x, y + 1, SEA_H - 0.5], [x + 1, y + 1, SEA_H - 0.5], [x + 1, y + 1, 0], [x, y + 1, 0], wall);
      if (isSea(x + 1, y)) g.quad([x + 1, y + 1, SEA_H - 0.5], [x + 1, y, SEA_H - 0.5], [x + 1, y, 0], [x + 1, y + 1, 0], wall);
      if (isSea(x - 1, y)) g.quad([x, y, SEA_H - 0.5], [x, y + 1, SEA_H - 0.5], [x, y + 1, 0], [x, y, 0], wall);
    }
  // the city beyond the playable slice
  const far = -40,
    asphalt = C(PAL.asphalt);
  g.quad([far, 3, -0.004], [45, 3, -0.004], [45, far, -0.004], [far, far, -0.004], asphalt);
  g.quad([far, 24, -0.004], [0, 24, -0.004], [0, 3, -0.004], [far, 3, -0.004], asphalt);
  g.quad([far, 27, -0.004], [0, 27, -0.004], [0, 24, -0.004], [far, 24, -0.004], C(PAL.quay[0]));
  g.quad([far, 27, SEA_H - 0.5], [0, 27, SEA_H - 0.5], [0, 27, 0], [far, 27, 0], C(PAL.quayWall));
  g.quad([45, 3, SEA_H - 0.5], [45, far, SEA_H - 0.5], [45, far, 0], [45, 3, 0], C(PAL.quayWall));

  // kerbstones: a pale granite face wherever the pavement meets the carriageway
  const kerb = C("#b9b3a6"),
    lip = C("#d2ccbf");
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (!isRoad(x, y)) continue;
      const side = (ax: number, ay: number, bx: number, by: number, nx: number, ny: number) => {
        g.quad([ax, ay, -ROAD_DROP], [bx, by, -ROAD_DROP], [bx, by, 0], [ax, ay, 0], kerb);
        // the top of the stone, a finger wide, set into the pavement
        g.quad([ax, ay, 0.002], [bx, by, 0.002], [bx - nx * 0.09, by - ny * 0.09, 0.002], [ax - nx * 0.09, ay - ny * 0.09, 0.002], lip);
      };
      if (!isRoad(x, y - 1) && tileAt(x, y - 1) !== T.SEA) side(x + 1, y, x, y, 0, 1);
      if (!isRoad(x, y + 1) && tileAt(x, y + 1) !== T.SEA) side(x, y + 1, x + 1, y + 1, 0, -1);
      if (!isRoad(x - 1, y) && tileAt(x - 1, y) !== T.SEA) side(x, y, x, y + 1, 1, 0);
      if (!isRoad(x + 1, y) && tileAt(x + 1, y) !== T.SEA) side(x + 1, y + 1, x + 1, y, -1, 0);
    }
  const street = sinkFor(g, PZ);
  let statueDone = false;
  const signed: typeof PROPS = [];
  const sheet = document.createElement("canvas");
  sheet.width = 512;
  sheet.height = 512;
  const sc = sheet.getContext("2d")!;
  let slot = 0;
  const sign = (text: string, bg: string, fg: string): [number, number, number, number] => {
    const row = slot++,
      y0 = row * 64;
    sc.fillStyle = bg;
    sc.fillRect(0, y0, 256, 64);
    sc.fillStyle = fg;
    sc.font = '700 44px "Trebuchet MS","Segoe UI",sans-serif';
    sc.textAlign = "center";
    sc.textBaseline = "middle";
    sc.fillText(text, 128, y0 + 34, 236);
    return [0, (y0 + 64) / 512, 0.5, y0 / 512];
  };
  const treeAt: [number, number][] = [];
  const roomProps: typeof PROPS = [];
  for (const p of PROPS) {
    const cx = Math.floor(p.x),
      cy = Math.floor(p.y);
    if (venueAt(cx, cy)) {
      roomProps.push(p);
      continue;
    }
    if (p.k === "tree") treeAt.push([cx + 0.5, cy + 0.5]);
    else if (p.k === "lamp") {
      lamp(g, p.x, p.y);
      lamps.push(p.x, 2.05, p.y, 1);
    } else if (p.k === "statue") {
      if (!statueDone) statue(g);
      statueDone = true;
    } else if (p.k === "booth" || p.k === "atm") signed.push(p);
    else if (!prop3d(g, p, sign, lamps)) {
      capture(street);
      try {
        drawProp(NULL_CTX, p, 0, 0);
      } finally {
        capture(null);
      }
    }
  }
  decor(g, lamps);
  const streetCount = g.n - streetFirst;
  // things that carry lettering share one painted sheet
  const signedFirst = g.n;
  for (const p of signed) prop3d(g, p, sign, lamps);
  const signedCount = g.n - signedFirst;
  // each tree is its own item, so one that hides the player can thin out
  const treeRanges = treeAt.map(([x, y]) => {
    const first = g.n;
    tree(g, x, y, Math.floor(x) * 31 + Math.floor(y));
    return { x, y, first, count: g.n - first };
  });

  // ---- rooms: floors, the two far walls and the furniture, seen when a roof is lifted ------------
  const roomsFirst = g.n;
  for (const b of BUILDINGS) {
    if (!b.venue) continue;
    const [f0, f1] = FLOORS[b.id],
      [w0, w1] = WALLS[b.id],
      hi = 2.35,
      band = 0.85;
    for (let y = b.y0; y < b.y1; y++) for (let x = b.x0; x < b.x1; x++) g.quad([x, y + 1, 0.012], [x + 1, y + 1, 0.012], [x + 1, y, 0.012], [x, y, 0.012], C((x + y) % 2 ? f0 : f1));
    g.quad([b.x0, b.y0 + 0.03, band], [b.x1, b.y0 + 0.03, band], [b.x1, b.y0 + 0.03, hi], [b.x0, b.y0 + 0.03, hi], C(w0));
    g.quad([b.x0, b.y0 + 0.03, 0], [b.x1, b.y0 + 0.03, 0], [b.x1, b.y0 + 0.03, band], [b.x0, b.y0 + 0.03, band], C(w1));
    g.quad([b.x0 + 0.03, b.y1, band], [b.x0 + 0.03, b.y0, band], [b.x0 + 0.03, b.y0, hi], [b.x0 + 0.03, b.y1, hi], C(w0));
    g.quad([b.x0 + 0.03, b.y1, 0], [b.x0 + 0.03, b.y0, 0], [b.x0 + 0.03, b.y0, band], [b.x0 + 0.03, b.y1, band], C(w1));
  }
  capture(street);
  try {
    for (const p of roomProps) if (p.k !== "rug" && !prop3d(g, p, sign, [])) drawProp(NULL_CTX, p, 0, 0);
    capture(sinkFor(g, 0.06));
    for (const p of roomProps) if (p.k === "rug") drawRug(NULL_CTX, p.x, p.y);
  } finally {
    capture(null);
  }
  // something on the walls: a window with its curtain, a framed picture, a clock
  for (const b of BUILDINGS) {
    if (!b.venue) continue;
    const v = Math.abs(hashStr(b.id)),
      wx = b.x0 + 0.8 + hash(v, 1) * Math.max(0.2, b.x1 - b.x0 - 2.6),
      frame = C("#f1ede2");
    g.box(wx - 0.05, b.y0 + 0.03, 1.0, wx + 1.05, b.y0 + 0.07, 1.95, frame);
    g.mat = MAT.glow;
    g.glow = 0.55;
    g.on = 1;
    g.box(wx, b.y0 + 0.07, 1.05, wx + 1.0, b.y0 + 0.075, 1.9, C("#a9cfe0"));
    g.on = 0;
    g.glow = 0;
    g.mat = MAT.plain;
    g.box(wx + 0.48, b.y0 + 0.07, 1.05, wx + 0.52, b.y0 + 0.085, 1.9, frame);
    g.box(wx, b.y0 + 0.07, 1.46, wx + 1.0, b.y0 + 0.085, 1.5, frame);
    g.box(wx - 0.12, b.y0 + 0.07, 1.0, wx + 0.1, b.y0 + 0.1, 2.0, C(["#b5351f", "#3d7393", "#e6bd3f", "#3f7f5c"][v % 4]));
    g.box(wx - 0.15, b.y0 + 0.07, 2.0, wx + 1.15, b.y0 + 0.11, 2.05, C("#6e4a2c"));
    const py = b.y0 + 0.7 + hash(v, 2) * Math.max(0.2, b.y1 - b.y0 - 2.2);
    g.box(b.x0 + 0.03, py, 1.25, b.x0 + 0.06, py + 0.7, 1.8, C("#6e4a2c"));
    g.box(b.x0 + 0.06, py + 0.05, 1.3, b.x0 + 0.065, py + 0.65, 1.75, C(["#d8c9a0", "#9fb7c2", "#d9a08a"][v % 3]));
    g.box(b.x0 + 0.065, py + 0.15, 1.3, b.x0 + 0.07, py + 0.55, 1.5, C(["#3f7f5c", "#2f4b6e", "#8f4d6e"][(v >> 2) % 3]));
  }
  const roomsCount = g.n - roomsFirst;

  // ---- the sea ----------------------------------------------------------------------------------
  const seaFirst = g.n;
  g.mat = MAT.water;
  const shore = (x: number, y: number): number => {
    // 1 at the sea wall, 0 a few tiles out
    const d = Math.max(Math.min(y - 27, x < 45 ? 99 : 0, 99), 0) < 99 && x < 45 ? y - 27 : Math.min(Math.max(y - 27, 0), Math.max(x - 45, 0));
    return Math.max(0, 1 - Math.max(0, x < 45 ? y - 27 : y < 27 ? x - 45 : d) / 7);
  };
  for (let y = -44; y < 96; y += 4)
    for (let x = -44; x < 96; x += 4) {
      const q = (xx: number, yy: number): V3 => [xx, yy, SEA_H];
      const corners: [number, number][] = [[x, y + 4], [x + 4, y + 4], [x + 4, y], [x, y]];
      const cols = corners.map(([xx, yy]): V3 => [shore(xx, yy), 0, 0]);
      g.tri(q(...corners[0]), q(...corners[1]), q(...corners[2]), cols[0]);
      g.tri(q(...corners[0]), q(...corners[2]), q(...corners[3]), cols[3]);
    }
  const seaCount = g.n - seaFirst;
  g.mat = MAT.plain;

  // ---- buildings ----------------------------------------------------------------------------
  const blocks: Block[] = [];
  for (const b of [...BACKDROP, ...BUILDINGS]) {
    const own = STYLES[b.id],
      st = own ?? backdropStyle(hashStr(b.id), b.x1 - b.x0, b.y1 - b.y0, b.floors),
      rs = own ? 2 : 1,
      top = heightOf(b) * BZ,
      fy = faceTexture(b, st, "y", rs),
      fx = faceTexture(b, st, "x", rs);
    // both visible façades share one texture, side by side, with a twin for the lit windows
    const tw = Math.max(1, (fy?.canvas.width ?? 0) + (fx?.canvas.width ?? 0)),
      th = Math.max(1, fy?.canvas.height ?? fx?.canvas.height ?? 1);
    const tex = document.createElement("canvas"),
      emis = document.createElement("canvas");
    tex.width = emis.width = tw;
    tex.height = emis.height = th;
    const tc = tex.getContext("2d")!,
      ec = emis.getContext("2d")!;
    tc.fillStyle = st.wall;
    tc.fillRect(0, 0, tw, th);
    ec.fillStyle = "#000";
    ec.fillRect(0, 0, tw, th);
    let off = 0;
    const first = g.n,
      wall = C(st.wall),
      white1: V3 = [1, 1, 1];
    for (const [f, which] of [[fy, "y"], [fx, "x"]] as const) {
      g.mat = MAT.plain;
      const a: V3 = which === "y" ? [b.x0, b.y1, 0] : [b.x1, b.y1, 0],
        e: V3 = which === "y" ? [b.x1, b.y1, 0] : [b.x1, b.y0, 0];
      if (!f) {
        g.quad(a, e, [e[0], e[1], top], [a[0], a[1], top], wall);
        continue;
      }
      tc.drawImage(f.canvas, off, 0);
      for (const win of f.wins) {
        // most homes have a light on in the evening; shop windows always do
        if (!win.shop && hash(hashStr(b.id), win.k, 9) > 0.62) continue;
        ec.fillStyle = win.shop ? "#ffd9a0" : ["#ffcf8a", "#ffe2b0", "#ffc070", "#d8e6ff"][Math.floor(hash(win.k, 3) * 4)];
        ec.beginPath();
        for (let i = 0; i < win.pts.length; i += 2) ec.lineTo(off + win.pts[i] * rs, win.pts[i + 1] * rs);
        ec.fill();
      }
      g.mat = MAT.wall;
      g.quad(a, e, [e[0], e[1], top], [a[0], a[1], top], white1, [off / tw, 1, (off + f.canvas.width) / tw, 0]);
      off += f.canvas.width;
      g.mat = MAT.plain;
      relief(g, b, st, which, f.wins, f.h, !!own);
    }
    g.mat = MAT.plain;
    // the two walls the camera never sees still stop the light
    g.quad([b.x1, b.y0, 0], [b.x0, b.y0, 0], [b.x0, b.y0, top], [b.x1, b.y0, top], wall);
    g.quad([b.x0, b.y0, 0], [b.x0, b.y1, 0], [b.x0, b.y1, top], [b.x0, b.y0, top], wall);
    if (st.roof === "flat") roofClutter(g, b, top);
    capture(sinkFor(g, BZ));
    try {
      g.mat = st.roof === "tile" ? MAT.tile : MAT.plain;
      roofGeometry(b, st);
      g.mat = MAT.plain;
      if (own) {
        for (const a of AWNINGS) if (a.bid === b.id) drawAwning(NULL_CTX, a);
      }
    } finally {
      capture(null);
    }
    blocks.push({ b, shell: { mesh: null as unknown as Mesh, first, count: g.n - first, tex: E.texture(tex), emis: E.texture(emis) }, lamps: 0 });
  }

  const mesh = E.mesh();
  E.fill(mesh, g);
  for (const k of blocks) k.shell.mesh = mesh;
  return {
    mesh, blocks, lamps,
    trees: treeRanges.map((r) => ({ x: r.x, y: r.y, item: { mesh, first: r.first, count: r.count } })),
    ground: { mesh, first: groundFirst, count: groundCount, tex: groundTex },
    sea: { mesh, first: seaFirst, count: seaCount, shadow: false },
    rooms: { mesh, first: roomsFirst, count: roomsCount },
    street: { mesh, first: streetFirst, count: streetCount },
    signed: { mesh, first: signedFirst, count: signedCount, tex: E.texture(sheet) },
  };
}
