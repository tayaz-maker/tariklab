// Everything in the 3D world that does not move: the ground and the sea wall, the sea, every
// building with its painted façades and its roof, the furniture of the square and the rooms.
// The façades, the paving and most of the props are the same art the 2D renderer draws: the
// painters are asked for flat textures, or their solid shapes are captured as geometry.
import { hash, hashStr } from "../core/rng.ts";
import { BUILDINGS, CANAL, PROPS, T, TRAM_XS, W, H, isHome, tileAt, venueAt, type Building } from "../world/map.ts";
import { PAL } from "../render/palette.ts";
import { NULL_CTX, capture, setFlat, type Sink, shade } from "../render/iso.ts";
import { paintGround } from "../render/ground.ts";
import { AWNINGS, FLOORS, STYLES, WALLS, backdropStyle, drawAwning, faceTexture, heightOf, roofGeometry } from "../render/buildings.ts";
import { drawProp, drawRug } from "../render/props.ts";
import { BACKDROP, BOATS, BOLLARDS, DECOR } from "../render/renderer.ts";
import { Geo, MAT, PX_H, STRIDE, colour, type V3 } from "./geo.ts";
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
/** Pixels of ground texture per cell: as sharp as the GPU allows (up to 56), but within 4096 on light settings and software
 * GL. Since the map grew to 120 cells, a 4096 texture gave only 34 a cell, blurrier than the 48 it had before. */
const groundPx = (E: Engine): number => Math.min(56, Math.floor((E.lite || E.software ? 4096 : Math.min(8192, E.maxTex)) / Math.max(W, H)));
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

export type Block = { b: Building; shell: Item; glow: Item | null; lamps: number };
export type Tree = { x: number; y: number; item: Item };
export type City = { halos: Item; ground: Item; sea: Item; blocks: Block[]; rooms: Item; street: Item; signed: Item; landmarks: Item; trees: Tree[]; lamps: number[]; mesh: Mesh };

const isSea = (x: number, y: number): boolean => (x >= 0 && y >= 0 && x < W && y < H ? tileAt(x, y) === T.SEA : y >= 27 || (x >= CANAL[0] && x < CANAL[1]));

/** Whether the tree with this seed is a Judas tree (erguvan), pink in April. */
export const erguvan = (v: number): boolean => hash(v, 21) < 0.23;

function tree(g: Geo, x: number, y: number, v: number): void {
  const k = 0.92 + hash(v, 3) * 0.3,
    bark = C("#7d7466"),
    twig = C("#5a5048"),
    lean = (hash(v, 4) - 0.5) * 0.18,
    cx = x + lean;
  g.mat = MAT.plain;
  // an iron grate set in the paving, a trunk that flares at the root, three boughs
  g.lathe(x, y, [[0, 0.4], [0.03, 0.4], [0.035, 0.36]], C("#4c4a47"), 14);
  g.lathe(x, y, [[0.03, 0.17], [0.12, 0.115], [0.5, 0.095], [1.1 * k, 0.085]], bark, 10);
  const fork: V3 = [x + lean * 0.3, y, 1.1 * k];
  g.tube([x, y, 1.0 * k], fork, 0.085, 0.08, bark, 8, false);
  const tips: V3[] = [];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + hash(v, i, 5) * 1.2,
      tip: V3 = [cx + Math.cos(a) * 0.5 * k, y + Math.sin(a) * 0.5 * k, (1.75 + hash(v, i, 6) * 0.3) * k];
    g.tube(fork, tip, 0.07, 0.035, bark, 7, false);
    tips.push(tip);
  }
  // the crown is a mass of clumps of leaf, each on a branch of its own: listed first, so that the
  // boughs can fork towards them (the branches show when the leaves are down)
  type Clump = { at: V3; r: number; i: number; from: V3 };
  const clumps: Clump[] = [{ at: [cx, y, 2.5 * k], r: 0.86 * k, i: 0, from: fork }];
  let n = 1;
  for (const tip of tips) {
    clumps.push({ at: [tip[0], tip[1], tip[2] + 0.25 * k], r: 0.6 * k, i: n++, from: tip });
    for (let i = 0; i < 4; i++) {
      const a = hash(v, n, 13) * Math.PI * 2,
        r = (0.35 + hash(v, n, 14) * 0.4) * k;
      clumps.push({ at: [tip[0] + Math.cos(a) * r, tip[1] + Math.sin(a) * r, tip[2] + (0.05 + hash(v, n, 15) * 0.75) * k], r: (0.3 + hash(v, n, 16) * 0.22) * k, i: n++, from: tip });
    }
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + hash(v, i, 17),
      at: V3 = [cx + Math.cos(a) * 0.95 * k, y + Math.sin(a) * 0.95 * k, (2.0 + hash(v, i, 18) * 0.5) * k];
    // each of these hangs off whichever bough ends nearest it
    let from = tips[0];
    for (const tip of tips) if (Math.hypot(tip[0] - at[0], tip[1] - at[1], tip[2] - at[2]) < Math.hypot(from[0] - at[0], from[1] - at[1], from[2] - at[2])) from = tip;
    clumps.push({ at, r: (0.34 + hash(v, i, 19) * 0.16) * k, i: n++, from });
  }
  for (const c of clumps) if (c.i > 0) g.tube(c.from, c.at, 0.03 * k, 0.016 * k, twig, 5, false);
  // from the end of every branch finer twigs reach for the light, each forking once more; they
  // are lost among the leaves all summer (the shader leaves them out) and stand bare in winter
  g.mat = MAT.twig;
  for (const c of clumps)
    for (let j = 0; j < 4; j++) {
      const a = hash(v, c.i, 40 + j) * Math.PI * 2,
        el = 0.2 + hash(v, c.i, 44 + j) * 1.15,
        out = c.r * (0.7 + hash(v, c.i, 48 + j) * 0.25),
        ox = (c.at[0] - cx) * 0.18,
        oy = (c.at[1] - y) * 0.18,
        end: V3 = [c.at[0] + Math.cos(a) * Math.cos(el) * out + ox, c.at[1] + Math.sin(a) * Math.cos(el) * out + oy, c.at[2] + Math.sin(el) * out * 0.85],
        mid: V3 = [c.at[0] + (end[0] - c.at[0]) * 0.55, c.at[1] + (end[1] - c.at[1]) * 0.55, c.at[2] + (end[2] - c.at[2]) * 0.55];
      g.tube(c.at, end, 0.013 * k, 0.004 * k, twig, 4, false);
      for (let q = 0; q < 2; q++) {
        const b = a + (q ? 0.9 : -0.8) + (hash(v, c.i, 52 + j * 2 + q) - 0.5) * 0.5,
          l = out * (0.32 + hash(v, c.i, 60 + j * 2 + q) * 0.18);
        g.tube(mid, [mid[0] + Math.cos(b) * l, mid[1] + Math.sin(b) * l, mid[2] + l * (0.5 + hash(v, c.i, 68 + j * 2 + q) * 0.5)], 0.007 * k, 0.003 * k, twig, 3, false);
      }
    }
  g.mat = MAT.leaf;
  const leaf0 = g.n;
  // every clump its own green, a little apart from its neighbours; light and shade are the sun's work
  const judas = erguvan(v),
    // it is April on the Bosphorus: one tree in four is a Judas tree in full flower
    lo = C(judas ? "#8a3a72" : "#31632b"),
    hi = C(judas ? (hash(v, 2) > 0.5 ? "#b9609c" : "#a94f8e") : hash(v, 2) > 0.5 ? "#55902f" : "#4a8433");
  const tone = (bh: number, i: number): V3 => {
    const u = Math.max(0, Math.min(1, 0.5 + ((bh / k - 2.4) / 1.4) * 0.5 + (hash(v, i, 12) - 0.5) * 0.3));
    return [lo[0] + (hi[0] - lo[0]) * u, lo[1] + (hi[1] - lo[1]) * u, lo[2] + (hi[2] - lo[2]) * u];
  };
  const spans: [number, number][] = [];
  for (const c of clumps) {
    const first = g.n;
    // (the great clump at the heart of the crown is drawn most finely)
    g.orb(c.at[0], c.at[1], c.at[2], c.r, c.r * (0.92 + hash(v, c.i, 11) * 0.16), c.r * 0.78, tone(c.at[2], c.i), c.r > 0.7 * k ? 20 : 16, c.r > 0.7 * k ? 12 : 10);
    // no clump is a ball: each swells and dips its own way
    g.lump(first, g.n, c.at[0], c.at[1], c.at[2], 0.085, hash(v, c.i, 13));
    spans.push([first, g.n]);
  }
  // where two clumps meet neither sees much sky: the creases between them are in shade, and it is
  // those dark seams that make a crown read as a deep mass of leaves and not as a painted ball
  clumps.forEach((c, ci) => {
    const [first, end] = spans[ci],
      near = clumps.filter((q, qi) => qi !== ci && Math.hypot(q.at[0] - c.at[0], q.at[1] - c.at[1], q.at[2] - c.at[2]) < (q.r + c.r) * 1.35);
    for (let i = first; i < end; i++) {
      const o = i * STRIDE,
        px = g.data[o],
        ph = g.data[o + 1],
        py = g.data[o + 2];
      let open = 1;
      for (const q of near) {
        // how far outside the neighbour this point lies, in the neighbour's own radii (it is flatter than it is wide)
        const d = Math.hypot(px - q.at[0], py - q.at[1], (ph - q.at[2]) / 0.78) / q.r,
          t = Math.max(0, Math.min(1, (d - 0.92) / 0.5));
        open = Math.min(open, t * t * (3 - 2 * t));
      }
      const f = 0.56 + 0.44 * open;
      g.data[o + 6] *= f;
      g.data[o + 7] *= f;
      g.data[o + 8] *= f;
    }
  });
  // sprays of leaves standing off the crown, so it has an edge and not an outline
  for (let i = 0; i < 64; i++) {
    const a = hash(v, i, 31) * Math.PI * 2,
      el = (hash(v, i, 32) - 0.25) * 1.5,
      R = (0.8 + hash(v, i, 33) * 0.22) * k,
      r = (0.11 + hash(v, i, 34) * 0.09) * k;
    g.orb(cx + Math.cos(a) * Math.cos(el) * R * 1.05, y + Math.sin(a) * Math.cos(el) * R * 1.05, 2.42 * k + Math.sin(el) * R * 0.86, r, r, r * 0.9, tone(2.42 * k + Math.sin(el) * R * 0.86, i + 60), 8, 5);
  }
  // one mass, lit from one side, darker in its depths
  g.volume(leaf0, cx, y, 2.35 * k, 1.12 * k, 1.0 * k, 0.5, 0.36);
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
  g.lathe(25, 18, [[0.32, 0.5], [0.4, 0.5], [0.44, 0.42], [0.5, 0.38], [1.25, 0.33], [1.3, 0.4], [1.36, 0.44], [1.4, 0.44], [1.42, 0.4]], stone, 40);
  // the basin is full: the square's fountain
  g.mat = MAT.water;
  const pool: V3 = [1, 1, 1];
  for (let i = 0; i < 40; i++) {
    const a0 = (i / 40) * Math.PI * 2,
      a1 = ((i + 1) / 40) * Math.PI * 2;
    g.tri([25, 18, 0.415], [25 + Math.cos(a1) * 1.33, 18 + Math.sin(a1) * 1.33, 0.415], [25 + Math.cos(a0) * 1.33, 18 + Math.sin(a0) * 1.33, 0.415], pool);
  }
  g.mat = MAT.plain;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    g.tube([25 + Math.cos(a) * 0.3, 18 + Math.sin(a) * 0.3, 0.9], [25 + Math.cos(a) * 0.4, 18 + Math.sin(a) * 0.4, 0.93], 0.03, 0.022, bronze, 6);
  }
  // a cormorant drying its wings, in bronze gone green
  g.mat = MAT.gloss;
  g.glow = 0.12;
  g.orb(25, 18, 1.78, 0.17, 0.17, 0.3, bronze, 16, 10);
  g.tube([25, 18, 1.98], [25.08, 18.08, 2.38], 0.07, 0.045, bronze, 10);
  g.orb(25.11, 18.11, 2.43, 0.075, 0.075, 0.065, bronze, 10, 7);
  g.tube([25.14, 18.14, 2.43], [25.28, 18.28, 2.4], 0.028, 0.008, bronze, 6);
  const deep: V3 = [bronze[0] * 0.8, bronze[1] * 0.8, bronze[2] * 0.8];
  for (const s of [-1, 1]) {
    const sh: V3 = [25 + s * 0.1, 18 - s * 0.1, 2.0],
      el: V3 = [25 + s * 0.45, 18 - s * 0.45, 2.22],
      tip: V3 = [25 + s * 0.8, 18 - s * 0.8, 2.02],
      // a point u of the way along the arm of the wing, shoulder to elbow to tip
      arm = (u: number): V3 => (u < 0.5 ? [sh[0] + (el[0] - sh[0]) * u * 2, sh[1] + (el[1] - sh[1]) * u * 2, sh[2] + (el[2] - sh[2]) * u * 2] : [el[0] + (tip[0] - el[0]) * (u * 2 - 1), el[1] + (tip[1] - el[1]) * (u * 2 - 1), el[2] + (tip[2] - el[2]) * (u * 2 - 1)]);
    g.tube(sh, el, 0.05, 0.035, bronze, 8);
    g.tube(el, tip, 0.035, 0.012, bronze, 8);
    // the flight feathers hang from the arm, each a blade lapping the next, longest at the elbow
    const N = 11;
    for (let i = 0; i < N; i++) {
      const u0 = i / N,
        u1 = (i + 1.25) / N,
        um = (u0 + u1) / 2,
        len = 0.26 + 0.2 * Math.sin(Math.PI * Math.min(1, um * 1.15)) - um * 0.06,
        A = arm(u0),
        B = arm(Math.min(1, u1)),
        // (each blade stands a hair off the last, so they lap and do not fight for the same place)
        off = (i % 2 ? 0.006 : -0.006) + 0.012,
        drop = (p: V3, k: number): V3 => [p[0] - 0.02 * k + off, p[1] - 0.02 * k + off, p[2] - len * k],
        M: V3 = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2],
        a1 = drop(A, 0.72),
        b1 = drop(B, 0.72),
        t = drop(M, 1),
        col = i % 2 ? bronze : deep;
      g.quad(A, B, b1, a1, col);
      g.tri(a1, b1, t, col);
    }
  }
  // the tail, a wedge of feathers behind
  g.tube([25 - 0.06, 18 - 0.06, 1.55], [25 - 0.2, 18 - 0.2, 1.42], 0.05, 0.015, bronze, 8);
  g.glow = 0;
  g.mat = MAT.plain;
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
        for (let i = 0; i < 5; i++) g.orb2(d.x + (hash(a, i, 1) - 0.5) * 0.2, d.y + (hash(a, i, 2) - 0.5) * 0.2, 0.3 + hash(a, i, 3) * 0.14, 0.1, 0.09, C(PAL.leaf[1 + (i % 3)]), 8, 5);
        if (d.k === "flowers") {
          // geraniums: heads of bloom standing clear of the leaves, each with a paler heart
          g.mat = MAT.plain;
          const bloom = ["#e0567a", "#f0c040", "#f4f1ea", "#b05ad0"][a % 4],
            heart = C(shade(bloom, 0.35));
          for (let i = 0; i < 8; i++) {
            const fx = d.x + (hash(a, i, 21) - 0.5) * 0.3,
              fy = d.y + (hash(a, i, 22) - 0.5) * 0.3,
              fh = 0.4 + hash(a, i, 23) * 0.1;
            g.orb(fx, fy, fh, 0.042, 0.042, 0.026, C(i % 4 === 3 ? ["#e0567a", "#f0c040", "#f4f1ea", "#b05ad0"][(a + 1) % 4] : bloom), 7, 4);
            g.orb(fx, fy, fh + 0.018, 0.016, 0.016, 0.012, heart, 5, 3);
          }
        }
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
  BOATS.forEach(([x, y, col], i) => rowboat(g, x, y, SEA_H - 0.04, x > 45 && y < 27 ? Math.PI / 2 + (i % 2 ? 0.12 : -0.1) : i % 2 ? 0.1 : -0.08, C(col)));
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
function relief(g: Geo, b: Building, st: { wall: string; trim: string }, which: "x" | "y", wins: { pts: number[]; shop: boolean; k: number }[], hpx: number, own: boolean, plain = false): void {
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
    const r = plain ? 0.5 : hash(seed, wn.k, 21);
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

/** Light hanging in the air: a soft disc that always faces the camera. */
export function halo(g: Geo, x: number, y: number, h: number, r: number, col: V3): void {
  const k = Math.SQRT1_2 * r,
    u = 0.3536 * r,
    up = 0.866 * r;
  g.mat = MAT.halo;
  g.quad([x - k + u, y + k + u, h - up], [x + k + u, y - k + u, h - up], [x + k - u, y - k - u, h + up], [x - k - u, y + k - u, h + up], col, [-1, -1, 1, 1]);
  g.mat = MAT.plain;
}
/** Light lying on the paving: an oval pool. */
export function spill(g: Geo, x: number, y: number, rx: number, ry: number, col: V3): void {
  g.mat = MAT.halo;
  g.quad([x - rx, y + ry, 0.025], [x + rx, y + ry, 0.025], [x + rx, y - ry, 0.025], [x - rx, y - ry, 0.025], col, [-1, -1, 1, 1]);
  g.mat = MAT.plain;
}

/** The mosque's dome and minaret, the flag over the police station, the pavyon's neon. */
function landmarks(g: Geo, lamps: number[]): void {
  const cami = BUILDINGS.find((b) => b.id === "cami"),
    karakol = BUILDINGS.find((b) => b.id === "karakol"),
    pavyon = BUILDINGS.find((b) => b.id === "pavyon"),
    hamam = BUILDINGS.find((b) => b.id === "hamam"),
    muhtar = BUILDINGS.find((b) => b.id === "muhtar");
  g.mat = MAT.plain;
  if (hamam) {
    // the bath-house: a big lead-grey dome over the hot room, two smaller ones over the warm rooms,
    // each pricked with the round glass "elephant's eyes" that let daylight down to the marble
    const top = heightOf(hamam) * BZ,
      lead = C("#9aa4a8"),
      stone = C("#d9cdb4"),
      glass = C("#e9f3ee");
    for (const [cx, cy, r] of [[hamam.x0 + 4.6, hamam.y0 + 3, 2.1], [hamam.x0 + 1.6, hamam.y0 + 2, 1.1], [hamam.x0 + 1.6, hamam.y0 + 4.4, 1.1]]) {
      g.lathe(cx, cy, [[top, r + 0.15], [top + 0.35, r + 0.15], [top + 0.38, r]], stone, 16);
      const dome: [number, number][] = [];
      for (let i = 0; i <= 9; i++) {
        const a = (i / 9) * (Math.PI / 2);
        dome.push([top + 0.38 + Math.sin(a) * r * 0.75, Math.cos(a) * r]);
      }
      g.lathe(cx, cy, dome, lead, 22);
      const ring = r > 1.5 ? [0.45, 0.85, 1.3] : [0.5];
      for (const rr of ring)
        for (let i = 0; i < Math.round(rr * 9); i++) {
          const a = (i / Math.round(rr * 9)) * Math.PI * 2,
            h = top + 0.38 + Math.sqrt(Math.max(0, 1 - (rr / r) ** 2)) * r * 0.75;
          g.orb(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, h + 0.02, 0.08, 0.08, 0.05, glass, 6, 3);
        }
      g.lathe(cx, cy, [[top + 0.38 + r * 0.75, 0.06], [top + 0.48 + r * 0.75, 0.03], [top + 0.5 + r * 0.75, 0]], C("#d9b24a"), 6);
    }
    // the stoke-hole chimney at the back
    g.lathe(hamam.x1 - 0.6, hamam.y0 + 0.6, [[top, 0.28], [top + 1.6, 0.24], [top + 1.7, 0.3]], C("#a5512f"), 8);
    lamps.push(hamam.x0 + 1.5, 1.5, hamam.y1 + 0.8, 0.7);
  }
  if (muhtar) {
    // the headman's office flies the flag over its door
    const top = heightOf(muhtar) * BZ,
      fx = muhtar.x1 - 0.5,
      fy = muhtar.y1 - 0.3;
    g.tube([fx, fy, top], [fx, fy, top + 2.4], 0.025, 0.018, C("#d9dcdf"), 6, false);
    for (let i = 0; i < 8; i++) {
      const k0 = i / 8,
        k1 = (i + 1) / 8,
        w0 = Math.sin(k0 * 5) * 0.08,
        w1 = Math.sin(k1 * 5) * 0.08;
      g.quad([fx - k0 * 1.1, fy + w0, top + 2.35], [fx - k1 * 1.1, fy + w1, top + 2.35], [fx - k1 * 1.1, fy + w1, top + 1.62], [fx - k0 * 1.1, fy + w0, top + 1.62], C("#d6262b"));
    }
    // the crescent and star in white, small and plain
    g.orb(fx - 0.38, fy + 0.02, top + 1.99, 0.16, 0.02, 0.16, C("#ffffff"), 12, 4);
    g.orb(fx - 0.33, fy + 0.035, top + 1.99, 0.13, 0.02, 0.13, C("#d6262b"), 12, 4);
    g.orb(fx - 0.6, fy + 0.03, top + 1.99, 0.06, 0.02, 0.06, C("#ffffff"), 5, 3);
  }
  {
    // floodlight masts at the corners of the five-a-side pitch
    for (const [mx, my] of [[106.2, 14.2], [117.8, 14.2], [106.2, 21.8], [117.8, 21.8]]) {
      g.tube([mx, my, 0], [mx, my, 3.4], 0.05, 0.035, C("#4a5458"), 6, false);
      g.box(mx - 0.28, my - 0.05, 3.3, mx + 0.28, my + 0.05, 3.55, C("#2e3437"));
      g.mat = MAT.glow;
      g.glow = 2.2;
      g.box(mx - 0.24, my + (my < 18 ? 0.05 : -0.07), 3.34, mx + 0.24, my + (my < 18 ? 0.07 : -0.05), 3.51, C("#f4f6ff"));
      g.glow = 0;
      g.mat = MAT.plain;
      lamps.push(mx, 3.3, my, 1);
    }
  }
  if (cami) {
    const top = heightOf(cami) * BZ,
      cx = (cami.x0 + cami.x1) / 2,
      cy = (cami.y0 + cami.y1) / 2 - 0.2,
      lead = C("#8f9aa0"),
      stone = C("#e8e0cc"),
      gold = C("#d9b24a");
    // an octagonal drum with a lead dome, and four half-domes at the corners
    g.lathe(cx, cy, [[top, 2.7], [top + 0.5, 2.7], [top + 0.55, 2.55]], stone, 8);
    const dome: [number, number][] = [];
    for (let i = 0; i <= 10; i++) {
      const a = (i / 10) * (Math.PI / 2);
      dome.push([top + 0.55 + Math.sin(a) * 2.1, Math.cos(a) * 2.55]);
    }
    g.lathe(cx, cy, dome, lead, 24);
    g.lathe(cx, cy, [[top + 2.65, 0.07], [top + 2.85, 0.1], [top + 2.95, 0.05], [top + 3.3, 0.02], [top + 3.32, 0]], gold, 8);
    for (const [dx, dy] of [[-3, -2.6], [3, -2.6], [-3, 2.5], [3, 2.5]]) {
      const small: [number, number][] = [];
      for (let i = 0; i <= 6; i++) {
        const a = (i / 6) * (Math.PI / 2);
        small.push([top + 0.1 + Math.sin(a) * 0.7, Math.cos(a) * 0.85]);
      }
      g.lathe(cx + dx, cy + dy, [[top, 0.9], [top + 0.1, 0.9]], stone, 12);
      g.lathe(cx + dx, cy + dy, small, lead, 14);
    }
    // the minaret: a slender shaft, one balcony, a lead spire
    const mx = cami.x1 - 0.7,
      my = cami.y1 - 0.7;
    g.lathe(mx, my, [[0, 0.62], [0.5, 0.62], [0.6, 0.48], [top + 0.6, 0.44], [top + 0.8, 0.38], [top + 4.6, 0.33], [top + 4.75, 0.52], [top + 4.85, 0.6], [top + 4.9, 0.6]], stone, 14);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      g.tube([mx + Math.cos(a) * 0.58, my + Math.sin(a) * 0.58, top + 4.9], [mx + Math.cos(a) * 0.58, my + Math.sin(a) * 0.58, top + 5.3], 0.012, 0.012, C("#6f7477"), 4, false);
    }
    g.lathe(mx, my, [[top + 5.3, 0.6], [top + 5.34, 0.6]], C("#6f7477"), 14);
    g.lathe(mx, my, [[top + 4.9, 0.3], [top + 6.2, 0.28], [top + 6.3, 0.36], [top + 7.9, 0.0]], stone, 14);
    g.lathe(mx, my, [[top + 6.3, 0.37], [top + 7.9, 0.01]], lead, 14);
    g.lathe(mx, my, [[top + 7.85, 0.03], [top + 8.3, 0.015], [top + 8.32, 0]], gold, 6);
    // a string of lights between the minaret and the dome on holy nights is not drawn; a lamp marks the court
    lamps.push(cx, 1.4, cami.y1 + 0.8, 0.9);
    // the ablution fountain in the court
    const fx = cami.x0 - 1.2,
      fy = cami.y1 - 1.5;
    g.lathe(fx, fy, [[0, 0.7], [0.5, 0.7], [0.55, 0.78], [0.6, 0.78], [0.6, 0.3], [1.5, 0.26], [1.55, 0.9], [1.62, 0.95], [1.9, 0.0]], stone, 8);
    g.lathe(fx, fy, [[1.62, 0.96], [1.9, 0.01]], lead, 8);
  }
  if (karakol) {
    const top = heightOf(karakol) * BZ,
      px0 = karakol.x1 - 0.5,
      py0 = karakol.y1 - 0.4;
    g.tube([px0, py0, top], [px0, py0, top + 2.6], 0.03, 0.02, C("#d9dcdf"), 6, false);
    g.orb(px0, py0, top + 2.63, 0.05, 0.05, 0.05, C("#d9b24a"), 6, 4);
    // the blue lamp over the door, and a patrol car at the kerb
    g.mat = MAT.glow;
    g.glow = 2.4;
    g.box((karakol.x0 + karakol.x1) / 2 - 0.12, karakol.y1, 1.7, (karakol.x0 + karakol.x1) / 2 + 0.12, karakol.y1 + 0.16, 1.92, C("#4f8cff"));
    g.glow = 0;
    g.mat = MAT.plain;
    lamps.push((karakol.x0 + karakol.x1) / 2, 1.6, karakol.y1 + 0.8, 0.8);
    patrolCar(g, karakol.x0 + 1.3, karakol.y1 + 2.2);
  }
  if (pavyon) {
    // neon: a star and a line of bulbs along the cornice, lit after dark
    const top = heightOf(pavyon) * BZ;
    g.mat = MAT.glow;
    g.glow = 2.8;
    for (let i = 0; i < 12; i++) g.orb(pavyon.x0 + 0.3 + i * 0.49, pavyon.y1 + 0.12, top - 0.28, 0.045, 0.045, 0.045, C(i % 2 ? "#ff5fa2" : "#ffd84a"), 5, 3);
    const sx = pavyon.x1 - 0.9,
      sh = top + 0.75;
    for (let i = 0; i < 5; i++) {
      const a0 = (i / 5) * Math.PI * 2 + Math.PI / 2,
        a1 = ((i + 2) / 5) * Math.PI * 2 + Math.PI / 2;
      g.tube([sx + Math.cos(a0) * 0.6, pavyon.y1 + 0.1, sh + Math.sin(a0) * 0.6], [sx + Math.cos(a1) * 0.6, pavyon.y1 + 0.1, sh + Math.sin(a1) * 0.6], 0.03, 0.03, C("#ff5fa2"), 5);
    }
    g.glow = 0;
    g.mat = MAT.plain;
    g.tube([sx, pavyon.y1 - 0.2, top], [sx, pavyon.y1 + 0.1, sh - 0.62], 0.02, 0.02, C("#2a1424"), 4, false);
    lamps.push(pavyon.x0 + 3, 1.4, pavyon.y1 + 0.9, 0.7);
  }
}

function patrolCar(g: Geo, x: number, y: number): void {
  car(g, x, y, 0, C("#f4f6f8"));
  g.place(x, y, 0, 0);
  g.box(-1.06, -0.435, 0.34, 1.06, 0.435, 0.42, C("#1f3f7a"));
  g.box(-0.2, -0.3, 0.9, 0.2, 0.3, 0.93, C("#2a2c30"));
  g.mat = MAT.glow;
  g.glow = 1.8;
  g.box(-0.16, -0.28, 0.93, 0.16, -0.02, 0.99, C("#ff3b3b"));
  g.box(-0.16, 0.02, 0.93, 0.16, 0.28, 0.99, C("#3b7bff"));
  g.glow = 0;
  g.mat = MAT.plain;
  g.place(0, 0, 0);
}

/** Texels of façade (at one texel per 2D pixel) on the faces the camera sees. */
function faceArea(b: Building, st: { fy?: unknown; fx?: unknown }): number {
  return ((st.fy ? b.x1 - b.x0 : 0) + (st.fx ? b.y1 - b.y0 : 0)) * 32 * heightOf(b);
}
/**
 * How finely to paint façades. All of them share one memory budget, so a bigger map paints its far
 * blocks a little coarser instead of running the graphics card out of memory: the street's own
 * buildings come first (up to 3 texels per pixel), the backdrop gets what is left (1 to 2).
 */
export function facadeScales(E: { lite: boolean; software: boolean }): [number, number] {
  let own = 0,
    back = 0;
  for (const b of BUILDINGS) if (STYLES[b.id]) own += faceArea(b, STYLES[b.id]);
  for (const b of [...BACKDROP, ...BUILDINGS]) if (!STYLES[b.id]) back += faceArea(b, backdropStyle(hashStr(b.id), b.x1 - b.x0, b.y1 - b.y0, b.floors));
  // colour plus a half-size twin for the lit windows: 1.25 texels for each one painted
  const budget = (E.lite || E.software ? 12e6 : 30e6) / 1.25,
    ownRs = Math.max(1.5, Math.min(3, Math.sqrt((budget * 0.62) / Math.max(1, own)))),
    left = budget - own * ownRs * ownRs,
    backRs = Math.max(1, Math.min(2, Math.sqrt(Math.max(0, left) / Math.max(1, back))));
  return [Math.round(ownRs * 4) / 4, Math.round(backRs * 4) / 4];
}

export function buildCity(E: Engine): City {
  const g = new Geo(120000);
  const lamps: number[] = [];
  const GROUND_PX = groundPx(E);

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
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (tileAt(x, y) === T.SEA) continue;
      const h = isRoad(x, y) ? -ROAD_DROP : 0;
      // the colour is not shown (the texture is): it tells the shader what the ground is made of, so it can lay stones, setts, planks or grass
      const kind: V3 = [tileAt(x, y) / 10, 1, 1];
      g.quad([x, y + 1, h], [x + 1, y + 1, h], [x + 1, y, h], [x, y, h], kind, [x / W, (y + 1) / H, (x + 1) / W, y / H]);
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
  // the far bank carries on north and east of Değirmenaltı
  const east = W + 40;
  g.quad([48, 3, -0.004], [east, 3, -0.004], [east, far, -0.004], [48, far, -0.004], asphalt);
  g.quad([W, 24, -0.004], [east, 24, -0.004], [east, 3, -0.004], [W, 3, -0.004], asphalt);
  g.quad([W, 27, -0.004], [east, 27, -0.004], [east, 24, -0.004], [W, 24, -0.004], C(PAL.quay[0]));
  g.quad([W, 27, SEA_H - 0.5], [east, 27, SEA_H - 0.5], [east, 27, 0], [W, 27, 0], C(PAL.quayWall));
  // bridges: a parapet with a coping on each open side, and a lamp bracket at the ends
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (tileAt(x, y) !== T.BRIDGE) continue;
      const stone = C("#b5ad9c"),
        cope = C("#d2ccbf");
      for (const [ny, y0] of [[y - 1, y], [y + 1, y + 0.86]] as [number, number][])
        if (tileAt(x, ny) === T.SEA) {
          g.box(x, y0, 0, x + 1, y0 + 0.14, 0.42, stone);
          g.box(x - 0.01, y0 - 0.03, 0.42, x + 1.01, y0 + 0.17, 0.48, cope);
          for (const u of [0.25, 0.75]) g.box(x + u - 0.04, y0 + 0.14, 0.06, x + u + 0.04, y0 + 0.16, 0.36, C("#9a9282"));
        }
      // the pier the deck rests on, mid-canal
      if (x === CANAL[0] + 1) g.box(x + 0.3, y, SEA_H - 0.5, x + 0.7, y + 1, -0.02, C("#8f8777"));
    }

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
  // the tram's overhead wire, slung from bracket arms on the north side of the street, and a sign at every stop
  {
    const iron = C("#24403a"),
      wire = C("#1c1d1f");
    g.mat = MAT.plain;
    g.tube([8.2, 11, 2.79], [W - 0.2, 11, 2.79], 0.008, 0.008, wire, 4, false);
    for (const px of [10, 18.5, 26, 34, 41, 53, 61, 69, 77, 85.5, 93, 101, 109, 117]) {
      if (px >= W - 1) continue;
      g.lathe(px, 9.1, [[0, 0.07], [0.08, 0.05], [0.3, 0.035], [3.05, 0.026], [3.1, 0.04]], iron, 8);
      g.tube([px, 9.1, 2.98], [px, 11.05, 2.98], 0.014, 0.012, iron, 5, false);
      g.tube([px, 9.1, 2.6], [px, 10.2, 2.98], 0.01, 0.01, iron, 4, false);
      g.tube([px, 11, 2.98], [px, 11, 2.79], 0.008, 0.008, wire, 4, false);
    }
    for (const sx of TRAM_XS) {
      g.lathe(sx + 0.42, 9.12, [[0, 0.05], [0.06, 0.035], [1.85, 0.022]], iron, 7);
      g.box(sx + 0.42 - 0.17, 9.1, 1.6, sx + 0.42 + 0.17, 9.14, 1.94, C("#a5322b"));
      g.box(sx + 0.42 - 0.13, 9.141, 1.64, sx + 0.42 + 0.13, 9.146, 1.9, C("#efe6cf"));
      g.box(sx + 0.42 - 0.07, 9.147, 1.7, sx + 0.42 + 0.07, 9.15, 1.84, C("#a5322b"));
    }
  }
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
    // the walls have thickness where the roof was lifted off: a cut section, a dado rail, a skirting board
    const cut: V3 = [0.23, 0.2, 0.19],
      rail = C("#f1ede2"),
      skirt = C("#6e4a2c");
    g.box(b.x0 - 0.13, b.y0 - 0.13, hi - 0.02, b.x1, b.y0 + 0.03, hi, cut);
    g.box(b.x0 - 0.13, b.y0 - 0.13, hi - 0.02, b.x0 + 0.03, b.y1, hi, cut);
    g.box(b.x0 + 0.03, b.y0 + 0.03, band - 0.03, b.x1, b.y0 + 0.055, band + 0.03, rail);
    g.box(b.x0 + 0.03, b.y0 + 0.03, band - 0.03, b.x0 + 0.055, b.y1, band + 0.03, rail);
    g.box(b.x0 + 0.03, b.y0 + 0.03, 0.012, b.x1, b.y0 + 0.05, 0.12, skirt);
    g.box(b.x0 + 0.03, b.y0 + 0.03, 0.012, b.x0 + 0.05, b.y1, 0.12, skirt);
    // floorboards or tiles: a fine joint between them
    const joint: V3 = [0.42, 0.33, 0.24];
    for (let y = b.y0 + 1; y < b.y1; y++) g.box(b.x0, y - 0.004, 0.012, b.x1, y + 0.004, 0.014, joint);
    for (let x = b.x0 + 1; x < b.x1; x++) g.box(x - 0.004, b.y0, 0.012, x + 0.004, b.y1, 0.014, joint);
    // a pendant lamp over the middle of the room, and a shelf of books on the back wall
    const lx = b.x0 + (b.x1 - b.x0) * 0.3,
      ly = b.y0 + (b.y1 - b.y0) * 0.3;
    g.tube([lx, ly, hi + 0.3], [lx, ly, 2.28], 0.008, 0.008, C("#2a2622"), 4, false);
    g.lathe(lx, ly, [[2.1, 0.24], [2.18, 0.18], [2.27, 0.06], [2.3, 0.03]], C(isHome(b.id) ? "#d9a441" : "#3f7f5c"), 14);
    g.mat = MAT.glow;
    g.glow = 2.6;
    g.on = 1;
    g.orb(lx, ly, 2.12, 0.07, 0.07, 0.07, C("#ffe9b8"), 8, 5);
    g.on = 0;
    g.glow = 0;
    g.mat = MAT.plain;
    // the shelf takes whichever side of the window has room for it
    const winX = b.x0 + 0.8 + hash(Math.abs(hashStr(b.id)), 1) * Math.max(0.2, b.x1 - b.x0 - 2.6),
      roomL = winX - 0.3 - b.x0,
      roomR = b.x1 - (winX + 1.3),
      sx = roomR >= 1.6 ? winX + 1.35 + (roomR - 1.6) * 0.5 : roomL >= 1.7 ? b.x0 + 0.2 + (roomL - 1.7) * 0.5 : -99;
    if (sx > -50) {
      g.box(sx, b.y0 + 0.05, 1.42, sx + 1.4, b.y0 + 0.3, 1.46, C("#7a5638"));
      let u = sx + 0.06;
      for (let i = 0; u < sx + 1.3; i++) {
        const wdt = 0.05 + hash(i, hashStr(b.id), 2) * 0.05;
        if (hash(i, hashStr(b.id), 5) > 0.2) g.box(u, b.y0 + 0.07, 1.46, u + wdt, b.y0 + 0.27, 1.66 + hash(i, hashStr(b.id), 3) * 0.12, C(["#c5452f", "#3d7393", "#e6bd3f", "#3f7f5c", "#ece5d2", "#8f4d6e"][Math.floor(hash(i, hashStr(b.id), 4) * 6)]));
        u += wdt + 0.006;
      }
    }
    // each place is furnished for what it is
    const hv = Math.abs(hashStr(b.id)),
      picY = b.y0 + 0.7 + hash(hv, 2) * Math.max(0.2, b.y1 - b.y0 - 2.2),
      home = isHome(b.id),
      wx0 = b.x0 + 0.055,
      wy0 = b.y0 + 0.055,
      tin = ["#c5452f", "#3d7393", "#e6bd3f", "#3f7f5c", "#ece5d2", "#8f4d6e", "#d98a3a"];
    // a doormat just inside the door
    const din = b.door!.in;
    g.box(din[0] + 0.14, din[1] + 0.2, 0.014, din[0] + 0.86, din[1] + 0.8, 0.03, C(home ? "#8a6a4a" : "#5e2f2a"));
    g.box(din[0] + 0.2, din[1] + 0.26, 0.03, din[0] + 0.8, din[1] + 0.74, 0.034, C(home ? "#a5845c" : "#7a3c34"));
    if (!home) {
      // a high rail right along the back wall, loaded with the stock of the trade
      g.box(b.x0 + 0.06, wy0, 2.1, b.x1 - 0.05, wy0 + 0.2, 2.13, C("#6e4a2c"));
      for (let u = b.x0 + 0.5; u < b.x1 - 0.2; u += 0.75) g.box(u, wy0, 1.98, u + 0.03, wy0 + 0.17, 2.1, C("#5a3b22"));
      let u = b.x0 + 0.15;
      for (let k = 0; u < b.x1 - 0.25; k++) {
        const r = hash(hv, k, 21),
          wdt = 0.09 + hash(hv, k, 22) * 0.07;
        if (r > 0.12) {
          if (b.id === "lokanta" && k % 3 === 0) {
            // a copper pan hung by its handle
            g.lathe(u + 0.1, wy0 + 0.1, [[2.13, 0.085], [2.2, 0.095], [2.205, 0.088]], C("#b8693a"), 10);
            u += 0.12;
          } else if (b.id === "cay" && k % 2 === 0) g.lathe(u + wdt / 2, wy0 + 0.1, [[2.13, 0.03], [2.17, 0.024], [2.2, 0.034]], C("#d8dfe2"), 8);
          else g.box(u, wy0 + 0.03, 2.13, u + wdt, wy0 + 0.16, 2.2 + hash(hv, k, 23) * 0.12, C(tin[Math.floor(hash(hv, k, 24) * tin.length)]));
        }
        u += wdt + 0.035;
      }
    }
    // the side wall, clear of the picture: a menu board, shop shelves, or coat hooks and a clock at home
    const free = picY - b.y0 > b.y1 - (picY + 0.7) ? [b.y0 + 0.25, picY - 0.2] : [picY + 0.9, b.y1 - 0.25],
      span = free[1] - free[0];
    if (span > 0.9) {
      const a0 = free[0] + Math.max(0, span - 1.6) / 2,
        a1 = Math.min(free[1], a0 + 1.6);
      if (b.id === "lokanta" || b.id === "cay") {
        g.box(wx0, a0, 1.15, wx0 + 0.03, a1, 1.95, C("#6e4a2c"));
        g.box(wx0 + 0.03, a0 + 0.05, 1.2, wx0 + 0.036, a1 - 0.05, 1.9, C("#23302b"));
        for (let k = 0; k < 6; k++) g.box(wx0 + 0.036, a0 + 0.14, 1.8 - k * 0.1, wx0 + 0.039, a0 + 0.14 + (a1 - a0 - 0.28) * (0.5 + hash(hv, k, 31) * 0.5), 1.815 - k * 0.1, C(k === 0 ? "#f2d77a" : "#e8e6da"));
      } else if (!home) {
        for (let tier = 0; tier < 3; tier++) {
          const z = 0.95 + tier * 0.42;
          g.box(wx0, a0, z, wx0 + 0.24, a1, z + 0.03, C("#7a5638"));
          let v = a0 + 0.05;
          for (let k = 0; v < a1 - 0.12; k++) {
            const wdt = 0.08 + hash(hv, k, tier + 40) * 0.07;
            if (hash(hv, k, tier + 50) > 0.1) g.box(wx0 + 0.03, v, z + 0.03, wx0 + 0.2, v + wdt, z + 0.14 + hash(hv, k, tier + 60) * 0.16, C(tin[Math.floor(hash(hv, k, tier + 70) * tin.length)]));
            v += wdt + 0.025;
          }
        }
      } else {
        g.box(wx0, a0 + 0.1, 1.62, wx0 + 0.03, a0 + 0.9, 1.68, C("#6e4a2c"));
        for (let k = 0; k < 3; k++) {
          g.box(wx0 + 0.03, a0 + 0.2 + k * 0.28, 1.63, wx0 + 0.08, a0 + 0.23 + k * 0.28, 1.66, C("#2a2622"));
          if (hash(hv, k, 81) > 0.35) g.box(wx0 + 0.03, a0 + 0.13 + k * 0.28, 0.95 + hash(hv, k, 82) * 0.2, wx0 + 0.11, a0 + 0.3 + k * 0.28, 1.63, C(tin[Math.floor(hash(hv, k, 83) * tin.length)]), 0.9);
        }
        if (span > 1.4) {
          g.box(wx0, a0 + 1.12, 1.55, wx0 + 0.03, a0 + 1.4, 1.83, C("#2a2622"));
          g.box(wx0 + 0.03, a0 + 1.14, 1.57, wx0 + 0.034, a0 + 1.38, 1.81, C("#f3efe4"));
          g.box(wx0 + 0.034, a0 + 1.255, 1.69, wx0 + 0.037, a0 + 1.265, 1.78, C("#1a1a1e"));
          g.box(wx0 + 0.034, a0 + 1.26, 1.685, wx0 + 0.037, a0 + 1.33, 1.695, C("#1a1a1e"));
        }
      }
    }
    // what stands on the tables and counters
    for (const p of roomProps) {
      if (p.x < b.x0 || p.x >= b.x1 || p.y < b.y0 || p.y >= b.y1) continue;
      const cx = Math.floor(p.x) + 0.5,
        cy = Math.floor(p.y) + 0.5,
        pv = Math.abs(Math.floor(p.x) * 31 + Math.floor(p.y) * 17);
      if (p.k === "table" && b.id === "lokanta") {
        // a bread basket, a carafe and two glasses, salt and pepper
        g.lathe(cx - 0.02, cy + 0.2, [[0.54, 0.07], [0.59, 0.09]], C("#b98a55"), 9);
        g.orb(cx - 0.02, cy + 0.2, 0.6, 0.065, 0.065, 0.03, C("#e2b674"), 7, 4);
        g.lathe(cx + 0.02, cy - 0.22, [[0.54, 0.035], [0.62, 0.04], [0.66, 0.018], [0.7, 0.022]], C("#bcd6dc"), 8);
        for (const q of [-1, 1]) g.lathe(cx + q * 0.25, cy - 0.02 * q, [[0.54, 0.02], [0.6, 0.026]], C("#dfeef0"), 7);
        g.box(cx - 0.27, cy - 0.27, 0.54, cx - 0.23, cy - 0.23, 0.6, C("#f3efe4"));
        g.box(cx - 0.21, cy - 0.27, 0.54, cx - 0.17, cy - 0.23, 0.6, C("#3a3532"));
      } else if (p.k === "table" && home) {
        // a vase of flowers, or a book left open
        if (pv % 2) {
          g.lathe(cx + 0.18, cy - 0.18, [[0.54, 0.035], [0.6, 0.05], [0.66, 0.025]], C("#3d7393"), 8);
          for (let k = 0; k < 4; k++) g.orb(cx + 0.18 + Math.cos(k * 1.7) * 0.04, cy - 0.18 + Math.sin(k * 1.7) * 0.04, 0.72 + (k % 2) * 0.03, 0.03, 0.03, 0.03, C(["#e0563f", "#f2c94c", "#f4f1dc", "#d86a9a"][k]), 5, 3);
        } else {
          g.box(cx - 0.3, cy + 0.08, 0.54, cx - 0.08, cy + 0.26, 0.555, C("#f3efe4"));
          g.box(cx - 0.195, cy + 0.08, 0.54, cx - 0.185, cy + 0.26, 0.56, C("#8f4d6e"));
        }
      } else if (p.k === "counter" && b.id === "lokanta") {
        // the pass: a stack of plates, a pot with its lid, a tray of glasses
        const kind = pv % 3;
        if (kind === 0) for (let k = 0; k < 5; k++) g.lathe(cx - 0.2, cy + 0.15, [[0.75 + k * 0.014, 0.1], [0.76 + k * 0.014, 0.11]], C("#ffffff"), 10);
        else if (kind === 1) {
          g.lathe(cx + 0.15, cy - 0.1, [[0.75, 0.13], [0.9, 0.14], [0.91, 0.13]], C("#a9b0b4"), 12);
          g.lathe(cx + 0.15, cy - 0.1, [[0.91, 0.14], [0.93, 0.08], [0.95, 0.02]], C("#8e959a"), 12);
        } else {
          g.box(cx - 0.3, cy - 0.2, 0.75, cx + 0.3, cy + 0.2, 0.765, C("#b8693a"));
          for (let k = 0; k < 6; k++) g.lathe(cx - 0.2 + (k % 3) * 0.2, cy - 0.09 + Math.floor(k / 3) * 0.18, [[0.765, 0.022], [0.82, 0.028]], C("#dfeef0"), 6);
        }
      }
    }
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
    g.box(b.x0 + 0.065, py + 0.15, 1.3, b.x0 + 0.07, py + 0.55, 1.5, C(["#3f7f5c", "#2f4b6e", "#8f4d6e"][Math.floor(v / 4) % 3]));
  }
  const roomsCount = g.n - roomsFirst;

  // ---- the sea ----------------------------------------------------------------------------------
  const seaFirst = g.n;
  g.mat = MAT.water;
  // how near the shore each point of the water is: 1 at a wall, fading to 0 seven tiles out
  const PAD = 10,
    gw = W + PAD * 2 + 1,
    gh = H + PAD * 2 + 1,
    dist = new Float32Array(gw * gh).fill(99);
  const landAt = (x: number, y: number): boolean => !isSea(x, y);
  for (let iy = 0; iy < gh; iy++)
    for (let ix = 0; ix < gw; ix++) {
      const x = ix - PAD,
        y = iy - PAD;
      // a grid corner touches four tiles: it is on the shore if any of them is land
      if (landAt(x, y) || landAt(x - 1, y) || landAt(x, y - 1) || landAt(x - 1, y - 1)) dist[iy * gw + ix] = 0;
    }
  for (let pass = 0; pass < 2; pass++)
    for (let k = 0; k < gw * gh; k++) {
      const idx = pass ? gw * gh - 1 - k : k,
        ix = idx % gw,
        iy = Math.floor(idx / gw),
        s1 = pass ? 1 : -1;
      let d = dist[idx];
      if (ix + s1 >= 0 && ix + s1 < gw) d = Math.min(d, dist[idx + s1] + 1);
      if (iy + s1 >= 0 && iy + s1 < gh) d = Math.min(d, dist[idx + s1 * gw] + 1);
      if (ix + s1 >= 0 && ix + s1 < gw && iy + s1 >= 0 && iy + s1 < gh) d = Math.min(d, dist[idx + s1 * gw + s1] + 1.41);
      if (ix - s1 >= 0 && ix - s1 < gw && iy + s1 >= 0 && iy + s1 < gh) d = Math.min(d, dist[idx + s1 * gw - s1] + 1.41);
      dist[idx] = d;
    }
  const shore = (x: number, y: number): V3 => {
    const ix = Math.max(0, Math.min(gw - 1, x + PAD)),
      iy = Math.max(0, Math.min(gh - 1, y + PAD));
    return [Math.max(0, 1 - dist[iy * gw + ix] / 7), 0, 0];
  };
  const cell = (x0: number, y0: number, n: number) => g.quadC([x0, y0 + n, SEA_H], [x0 + n, y0 + n, SEA_H], [x0 + n, y0, SEA_H], [x0, y0, SEA_H], shore(x0, y0 + n), shore(x0 + n, y0 + n), shore(x0 + n, y0), shore(x0, y0));
  // fine where the shore is, coarse out at sea
  for (let y = -PAD; y < H + PAD; y++) for (let x = -PAD; x < W + PAD; x++) if (dist[(y + PAD) * gw + x + PAD] > 0 || dist[(y + 1 + PAD) * gw + x + 1 + PAD] > 0) cell(x, y, 1);
  for (let y = -50; y < H + 60; y += 10)
    for (let x = -50; x < W + 50; x += 10) if (x < -PAD || x >= W + PAD || y < -PAD || y >= H + PAD) cell(x, y, 10);
  const seaCount = g.n - seaFirst;
  g.mat = MAT.plain;

  // ---- buildings ----------------------------------------------------------------------------
  const blocks: Block[] = [];
  const [ownRs, backRs] = facadeScales(E);
  for (const b of [...BACKDROP, ...BUILDINGS]) {
    const own = STYLES[b.id],
      st = own ?? backdropStyle(hashStr(b.id), b.x1 - b.x0, b.y1 - b.y0, b.floors),
      rs = own ? ownRs : backRs,
      top = heightOf(b) * BZ,
      fy = faceTexture(b, st, "y", rs),
      fx = faceTexture(b, st, "x", rs);
    // both visible façades share one texture, side by side, with a twin for the lit windows
    const tw = Math.max(1, (fy?.canvas.width ?? 0) + (fx?.canvas.width ?? 0)),
      th = Math.max(1, fy?.canvas.height ?? fx?.canvas.height ?? 1);
    const tex = document.createElement("canvas"),
      emis = document.createElement("canvas");
    tex.width = tw;
    tex.height = th;
    // the lit windows are soft light, so their twin is painted at half the size
    emis.width = Math.max(1, Math.ceil(tw / 2));
    emis.height = Math.max(1, Math.ceil(th / 2));
    const tc = tex.getContext("2d")!,
      ec = emis.getContext("2d")!;
    tc.fillStyle = st.wall;
    tc.fillRect(0, 0, tw, th);
    ec.setTransform(emis.width / tw, 0, 0, emis.height / th, 0, 0);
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
        // a lit room seen through its window: brightest round the lamp, a curtain or a blind, the glazing bars dark against it
        const wx = [win.pts[0], win.pts[2], win.pts[4], win.pts[6]],
          wy = [win.pts[1], win.pts[3], win.pts[5], win.pts[7]],
          x0 = off + Math.min(...wx) * rs,
          x1 = off + Math.max(...wx) * rs,
          y0 = Math.min(...wy) * rs,
          y1 = Math.max(...wy) * rs,
          ww = x1 - x0,
          wh = y1 - y0,
          tone = win.shop ? "255,214,150" : ["255,200,128", "255,222,170", "255,186,104", "196,214,255", "255,206,150"][Math.floor(hash(win.k, 3) * 5)],
          lx = x0 + ww * (0.25 + hash(win.k, 4) * 0.5),
          ly = y0 + wh * (0.2 + hash(win.k, 5) * 0.3);
        const grad = ec.createRadialGradient(lx, ly, 1, lx, ly, Math.max(ww, wh) * 0.95);
        grad.addColorStop(0, `rgba(${tone},1)`);
        grad.addColorStop(0.5, `rgba(${tone},0.72)`);
        grad.addColorStop(1, `rgba(${tone},0.38)`);
        ec.fillStyle = grad;
        ec.fillRect(x0, y0, ww, wh);
        if (!win.shop) {
          const style = hash(win.k, 6);
          ec.fillStyle = "rgba(0,0,0,0.42)";
          if (style < 0.3) ec.fillRect(x0, y0, ww * 0.34, wh);
          else if (style < 0.5) {
            ec.fillRect(x0, y0, ww * 0.22, wh);
            ec.fillRect(x1 - ww * 0.22, y0, ww * 0.22, wh);
          } else if (style < 0.68) ec.fillRect(x0, y0, ww, wh * (0.25 + hash(win.k, 7) * 0.3));
          // furniture against the far wall, a head passing
          ec.fillStyle = "rgba(0,0,0,0.3)";
          ec.fillRect(x0, y1 - wh * 0.22, ww, wh * 0.22);
          if (style > 0.8) ec.fillRect(x0 + ww * 0.55, y1 - wh * 0.5, ww * 0.2, wh * 0.3);
          ec.fillStyle = "rgba(0,0,0,0.55)";
          ec.fillRect(x0 + ww / 2 - 0.6 * rs, y0, 1.2 * rs, wh);
          ec.fillRect(x0, y0 + wh * 0.42, ww, 1.1 * rs);
        } else {
          // goods on display stand dark against the light
          ec.fillStyle = "rgba(0,0,0,0.28)";
          for (let i = 0; i < 4; i++) ec.fillRect(x0 + ww * (0.08 + i * 0.23), y1 - wh * (0.2 + hash(win.k, i + 9) * 0.25), ww * 0.16, wh * 0.45);
        }
      }
      g.mat = MAT.wall;
      g.quad(a, e, [e[0], e[1], top], [a[0], a[1], top], white1, [off / tw, 1, (off + f.canvas.width) / tw, 0]);
      off += f.canvas.width;
      g.mat = MAT.plain;
      relief(g, b, st, which, f.wins, f.h, !!own, b.id === "cami" || b.id === "karakol");
    }
    g.mat = MAT.plain;
    // the two walls the camera never sees still stop the light
    g.quad([b.x1, b.y0, 0], [b.x0, b.y0, 0], [b.x0, b.y0, top], [b.x1, b.y0, top], wall);
    g.quad([b.x0, b.y0, 0], [b.x0, b.y1, 0], [b.x0, b.y1, top], [b.x0, b.y0, top], wall);
    if (st.roof === "flat" && b.id !== "cami" && b.id !== "hamam") roofClutter(g, b, top);
    if (b.id === "cami" || b.id === "hamam") {
      // a plain lead-grey terrace under the domes, with a low stone parapet
      g.quad([b.x0, b.y1, top], [b.x1, b.y1, top], [b.x1, b.y0, top], [b.x0, b.y0, top], C("#b9c0c2"));
      for (const [x0, y0, x1, y1] of [[b.x0, b.y1 - 0.16, b.x1, b.y1], [b.x1 - 0.16, b.y0, b.x1, b.y1], [b.x0, b.y0, b.x1, b.y0 + 0.16], [b.x0, b.y0, b.x0 + 0.16, b.y1]]) g.box(x0, y0, top - 0.02, x1, y1, top + 0.22, C(st.trim));
    }
    capture(sinkFor(g, BZ));
    try {
      g.mat = st.roof === "tile" ? MAT.tile : MAT.plain;
      if (b.id !== "cami" && b.id !== "hamam") roofGeometry(b, st);
      g.mat = MAT.plain;
      if (own) {
        for (const a of AWNINGS) if (a.bid === b.id) drawAwning(NULL_CTX, a);
      }
    } finally {
      capture(null);
    }
    const shellCount = g.n - first,
      glowFirst = g.n;
    if (own)
      for (const [f, which] of [[fy, "y"], [fx, "x"]] as const)
        for (const win of f?.wins ?? []) {
          if (!win.shop) continue;
          // a lit shop window throws its light on the pavement and hangs a glow in front of the glass
          const xs = [win.pts[0], win.pts[2], win.pts[4], win.pts[6]],
            u = (Math.min(...xs) + Math.max(...xs)) / 64,
            wx = which === "y" ? b.x0 + u : b.x1 + 0.9,
            wy = which === "y" ? b.y1 + 0.9 : b.y1 - u,
            warm: V3 = [0.5, 0.36, 0.17];
          spill(g, wx, wy, which === "y" ? 0.75 : 1.15, which === "y" ? 1.15 : 0.75, warm);
          halo(g, which === "y" ? wx : b.x1 + 0.12, which === "y" ? b.y1 + 0.12 : wy, 0.75, 0.8, [0.26, 0.19, 0.09]);
        }
    blocks.push({ b, shell: { mesh: null as unknown as Mesh, first, count: shellCount, tex: E.texture(tex), emis: E.texture(emis) }, glow: g.n > glowFirst ? { mesh: null as unknown as Mesh, first: glowFirst, count: g.n - glowFirst, add: true, shadow: false } : null, lamps: 0 });
  }

  // ---- landmarks of Değirmenaltı --------------------------------------------------------------
  const landmarksFirst = g.n;
  landmarks(g, lamps);
  const landmarksCount = g.n - landmarksFirst;

  // ---- halos: the air round every lamp ---------------------------------------------------------
  const halosFirst = g.n;
  for (let i = 0; i < lamps.length; i += 4) {
    const street = lamps[i + 3] >= 0.9;
    halo(g, lamps[i], lamps[i + 2], lamps[i + 1], street ? 1.25 : 0.42, street ? [0.42, 0.31, 0.15] : [0.3, 0.21, 0.1]);
    if (street) spill(g, lamps[i], lamps[i + 2], 2.3, 2.3, [0.16, 0.115, 0.05]);
  }
  const halosCount = g.n - halosFirst;

  const mesh = E.mesh();
  E.fill(mesh, g);
  for (const k of blocks) {
    k.shell.mesh = mesh;
    if (k.glow) k.glow.mesh = mesh;
  }
  return {
    mesh, blocks, lamps,
    halos: { mesh, first: halosFirst, count: halosCount, add: true, shadow: false },
    trees: treeRanges.map((r) => ({ x: r.x, y: r.y, item: { mesh, first: r.first, count: r.count } })),
    ground: { mesh, first: groundFirst, count: groundCount, tex: groundTex },
    sea: { mesh, first: seaFirst, count: seaCount, shadow: false },
    rooms: { mesh, first: roomsFirst, count: roomsCount },
    street: { mesh, first: streetFirst, count: streetCount },
    landmarks: { mesh, first: landmarksFirst, count: landmarksCount },
    signed: { mesh, first: signedFirst, count: signedCount, tex: E.texture(sheet) },
  };
}
