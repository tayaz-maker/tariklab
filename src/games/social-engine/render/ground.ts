import { hash } from "../core/rng.ts";
import { BUILDINGS, PROPS, SPOTS, T, W, H, tileAt } from "../world/map.ts";
import { PAL } from "./palette.ts";
import { type Ctx, HW, HH, px, py, poly, ellipse, rgba, shade, isFlat } from "./iso.ts";

const WALL = 15;
const solid = (t: number): boolean => t === T.SOLID || t === T.FLOOR;
const inGarden = (x: number, y: number): boolean => x >= 9 && x < 16 && y >= 13 && y < 23;

function joints(c: Ctx, x: number, y: number, col: string, alpha: number, alongX: number[], alongY: number[], stagger = false): void {
  c.beginPath();
  for (const v of alongX) {
    c.moveTo(px(x, y + v), py(x, y + v));
    c.lineTo(px(x + 1, y + v), py(x + 1, y + v));
  }
  for (const u of alongY) {
    if (!stagger) {
      c.moveTo(px(x + u, y), py(x + u, y));
      c.lineTo(px(x + u, y + 1), py(x + u, y + 1));
      continue;
    }
    // running bond: short joints that shift by half a stone on every other course
    const rows = alongX.length + 1;
    for (let r = 0; r < rows; r++) {
      const uu = (u + (r % 2) * 0.25) % 1;
      c.moveTo(px(x + uu, y + r / rows), py(x + uu, y + r / rows));
      c.lineTo(px(x + uu, y + (r + 1) / rows), py(x + uu, y + (r + 1) / rows));
    }
  }
  c.strokeStyle = rgba(col, alpha);
  c.lineWidth = 0.7;
  c.stroke();
}

const land = (t: number): boolean => t !== T.SEA && !solid(t);

/** Lay a tile as n × m separate stones, each a shade of its own, so a pavement reads as
 * laid stone and not as a flat colour. */
function slabs(c: Ctx, x: number, y: number, n: number, m: number, base: string, amt: number, seed: number): void {
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++) {
      const u0 = i / n,
        u1 = (i + 1) / n,
        v0 = j / m,
        v1 = (j + 1) / m,
        h = hash(x * n + i, y * m + j, seed);
      // one stone in fourteen was replaced at some point and never quite matched
      const tone = h > 0.93 ? -amt * 2.2 : h < 0.06 ? amt * 1.8 : (h - 0.5) * 2 * amt;
      poly(c, [px(x + u0, y + v0), py(x + u0, y + v0) - 0.3, px(x + u1, y + v0) + 0.5, py(x + u1, y + v0), px(x + u1, y + v1), py(x + u1, y + v1) + 0.3, px(x + u0, y + v1) - 0.5, py(x + u0, y + v1)], shade(base, tone));
    }
}

/** Marks of use: a faint stain, a hairline crack, a few fallen leaves. */
function wear(c: Ctx, x: number, y: number, leaves: boolean): void {
  const h = hash(x, y, 61);
  if (h < 0.12) {
    const u = 0.25 + hash(x, y, 62) * 0.5,
      v = 0.25 + hash(x, y, 63) * 0.5;
    ellipse(c, px(x + u, y + v), py(x + u, y + v), 9 + hash(x, y, 64) * 9, 4 + hash(x, y, 65) * 4, "rgba(70,58,40,0.07)");
  } else if (h > 0.955) {
    const u = hash(x, y, 66) * 0.6,
      v = hash(x, y, 67) * 0.6;
    c.beginPath();
    c.moveTo(px(x + u, y + v), py(x + u, y + v));
    c.lineTo(px(x + u + 0.14, y + v + 0.1), py(x + u + 0.14, y + v + 0.1));
    c.lineTo(px(x + u + 0.2, y + v + 0.3), py(x + u + 0.2, y + v + 0.3));
    c.lineTo(px(x + u + 0.36, y + v + 0.34), py(x + u + 0.36, y + v + 0.34));
    c.strokeStyle = "rgba(60,50,38,0.2)";
    c.lineWidth = 0.5;
    c.stroke();
  }
  if (leaves)
    for (let i = 0; i < 5; i++) {
      const u = hash(x, y, 70 + i),
        v = hash(x, y, 80 + i);
      c.save();
      c.translate(px(x + u, y + v), py(x + u, y + v));
      c.rotate(hash(x, y, 90 + i) * 3.1);
      ellipse(c, 0, 0, 2.1, 0.9, ["#7a9a3f", "#a8a23c", "#c98f3a", "#6f8f3a", "#b77a34"][i]);
      c.restore();
    }
}
const TREES: [number, number][] = PROPS.filter((p) => p.k === "tree").map((p) => [Math.floor(p.x), Math.floor(p.y)]);
const underTree = (x: number, y: number): boolean => TREES.some(([tx, ty]) => Math.abs(tx - x) <= 1 && Math.abs(ty - y) <= 1 && (tx !== x || ty !== y) && hash(x, y, tx) > 0.35);

function tile(c: Ctx, x: number, y: number): void {
  const t = tileAt(x, y);
  if (t === T.SEA) return;
  const X = px(x, y),
    Y = py(x, y),
    h = hash(x, y, 7),
    vary = (base: string, amt = 0.03) => shade(base, (h - 0.5) * 2 * amt);
  // painted straight down for the 3D ground, a tile is simply its square
  const diamond = isFlat() ? [px(x, y) - 0.5, py(x, y) - 0.5, px(x + 1, y) + 0.5, py(x + 1, y) - 0.5, px(x + 1, y + 1) + 0.5, py(x + 1, y + 1) + 0.5, px(x, y + 1) - 0.5, py(x, y + 1) + 0.5] : [X, Y - 0.4, X + HW + 0.6, Y + HH, X, Y + HH * 2 + 0.4, X - HW - 0.6, Y + HH];
  if (solid(t)) {
    // dark under a building, plain asphalt in the back lanes between blocks
    const inside = BUILDINGS.some((b) => x >= b.x0 && x < b.x1 && y >= b.y0 && y < b.y1);
    poly(c, diamond, inside ? "#8d8478" : vary("#a39a8b", 0.03));
    if (!inside) joints(c, x, y, "#5b5348", 0.3, [0.5], [0.5], true); // back yards: plain concrete flags
    if (inside) {
      // the rest of a house seen in section: plain masonry with a mason's hatch
      c.beginPath();
      for (const u of [0.25, 0.75]) {
        c.moveTo(px(x + u, y), py(x + u, y));
        c.lineTo(px(x, y + u), py(x, y + u));
        c.moveTo(px(x + 1, y + u), py(x + 1, y + u));
        c.lineTo(px(x + u, y + 1), py(x + u, y + 1));
      }
      c.strokeStyle = "rgba(60,52,44,0.22)";
      c.lineWidth = 0.7;
      c.stroke();
    }
    return;
  }
  if (t === T.COBBLE || t === T.ALLEY) {
    // granite setts in running bond, a little paler where feet have worn the middle of the street
    const worn = t === T.COBBLE && (y === 10 || y === 11) ? 0.045 : 0;
    poly(c, diamond, shade(vary(t === T.ALLEY ? PAL.alley[0] : PAL.cobble[0]), worn));
    joints(c, x, y, PAL.cobbleJoint, 0.5, [0.25, 0.5, 0.75], [0.25, 0.75], true);
    for (let i = 0; i < 2; i++) {
      const u = Math.floor(hash(x, y, 20 + i) * 2) / 2 + (Math.floor(hash(x, y, 30 + i) * 4) % 2) * 0.25,
        v = Math.floor(hash(x, y, 40 + i) * 4) / 4;
      if (u > 0.5) continue;
      poly(c, [px(x + u, y + v), py(x + u, y + v), px(x + u + 0.5, y + v), py(x + u + 0.5, y + v), px(x + u + 0.5, y + v + 0.25), py(x + u + 0.5, y + v + 0.25), px(x + u, y + v + 0.25), py(x + u, y + v + 0.25)], i ? "rgba(255,255,255,0.055)" : "rgba(30,24,18,0.06)");
    }
    if (t === T.COBBLE && hash(x, y, 3) > 0.985) ellipse(c, X, Y + HH, 9, 4.5, "#4b4a48", "#35342f");
  } else if (t === T.PLAZA) {
    if (inGarden(x, y)) {
      const edge = x === 9 || x === 15 || y === 13 || y === 22;
      poly(c, diamond, shade(PAL.brick[0], edge ? -0.13 : 0));
      if (edge) slabs(c, x, y, 4, 2, shade(PAL.brick[0], -0.13), 0.04, 14);
      else slabs(c, x, y, 2, 3, PAL.brick[0], 0.05, 15);
      joints(c, x, y, PAL.brickJoint, 0.45, edge ? [0.5] : [1 / 3, 2 / 3], [0.25, 0.75], true);
      wear(c, x, y, underTree(x, y));
    } else {
      // limestone square: a rose of two stones around the statue, darker bands every six
      // tiles and a border course where the square meets the street and the quay
      const dx = x + 0.5 - 25,
        dy = y + 0.5 - 18,
        ring = Math.sqrt(dx * dx + dy * dy);
      const border = [tileAt(x, y - 1), tileAt(x, y + 1), tileAt(x - 1, y), tileAt(x + 1, y)].some((n) => n === T.COBBLE || n === T.QUAY || solid(n));
      let base = "#d9cba9",
        fine = false;
      if (ring < 1.9) base = "#e7ddc4";
      else if (ring < 3.4) base = Math.floor((Math.atan2(dy, dx) + Math.PI) / (Math.PI / 6)) % 2 ? "#c7b28b" : "#e2d5b6";
      else if (border) {
        base = "#b9a888";
        fine = true;
      } else if (x % 6 === 1 || y % 6 === 0) {
        base = "#c6b48f";
        fine = true;
      }
      poly(c, diamond, base);
      if (fine) slabs(c, x, y, 3, 3, base, 0.035, 11);
      else slabs(c, x, y, 2, 2, vary(base, 0.012), 0.026, 12);
      joints(c, x, y, PAL.plazaJoint, fine ? 0.42 : 0.34, fine ? [1 / 3, 2 / 3] : [0.5], fine ? [1 / 3, 2 / 3] : [0.5]);
      wear(c, x, y, underTree(x, y));
    }
  } else if (t === T.QUAY) {
    poly(c, diamond, PAL.quay[0]);
    slabs(c, x, y, 1, 2, vary(PAL.quay[0], 0.012), 0.03, 13);
    joints(c, x, y, PAL.quayJoint, 0.4, [0.5], [y % 2 ? 0.5 : 0.02]);
    wear(c, x, y, underTree(x, y));
    // a fish stencilled on the flags marks each place the council lets people cast a line
    for (const id in SPOTS) {
      const sp = SPOTS[id];
      if (sp.t !== "fish" || Math.floor(sp.x) !== x || Math.floor(sp.y) !== y) continue;
      const ux = sp.x - sp.fx * 0.42,
        uy = sp.y - sp.fy * 0.42;
      c.save();
      c.translate(px(ux, uy), py(ux, uy));
      c.rotate(sp.fy ? 0.4636 : -0.4636);
      c.fillStyle = "rgba(38,84,104,0.5)";
      c.beginPath();
      c.ellipse(0, 0, 6.5, 2.5, 0, 0, Math.PI * 2);
      c.moveTo(5.5, 0);
      c.lineTo(10, -2.8);
      c.lineTo(10, 2.8);
      c.closePath();
      c.fill();
      c.fillStyle = "rgba(240,236,220,0.8)";
      c.fillRect(-4.2, -0.9, 1, 1);
      c.restore();
    }
    // pale coping stones along the water's edge
    if (tileAt(x, y + 1) === T.SEA) poly(c, [px(x, y + 0.74), py(x, y + 0.74), px(x + 1, y + 0.74), py(x + 1, y + 0.74), px(x + 1, y + 1), py(x + 1, y + 1), px(x, y + 1), py(x, y + 1)], "#d3ccbd", "rgba(90,84,70,0.45)", 0.6);
    if (tileAt(x + 1, y) === T.SEA) poly(c, [px(x + 0.74, y), py(x + 0.74, y), px(x + 1, y), py(x + 1, y), px(x + 1, y + 1), py(x + 1, y + 1), px(x + 0.74, y + 1), py(x + 0.74, y + 1)], "#cbc4b4", "rgba(90,84,70,0.45)", 0.6);
  } else if (t === T.PIER) {
    poly(c, diamond, vary(PAL.pier[0], 0.05));
    joints(c, x, y, PAL.pierJoint, 0.6, [0.2, 0.4, 0.6, 0.8], []);
    if (!land(tileAt(x - 1, y)) || !land(tileAt(x + 1, y))) {
      const u = land(tileAt(x - 1, y)) ? 0.86 : 0;
      poly(c, [px(x + u, y), py(x + u, y), px(x + u + 0.14, y), py(x + u + 0.14, y), px(x + u + 0.14, y + 1), py(x + u + 0.14, y + 1), px(x + u, y + 1), py(x + u, y + 1)], PAL.pierJoint);
    }
  } else if (t === T.BRIDGE) {
    // a stone bridge: dressed deck slabs between two low parapets
    poly(c, diamond, vary("#c4bcab", 0.035));
    joints(c, x, y, "#8f8777", 0.45, [0.5], [0.5], true);
    for (const [v0, v1, col] of [[0, 0.16, "#a9a190"], [0.84, 1, "#b5ad9c"]] as [number, number, string][])
      if (tileAt(x, y + (v0 ? 1 : -1)) === T.SEA) poly(c, [px(x, y + v0), py(x, y + v0), px(x + 1, y + v0), py(x + 1, y + v0), px(x + 1, y + v1), py(x + 1, y + v1), px(x, y + v1), py(x, y + v1)], col, "rgba(70,64,54,0.5)", 0.8);
  } else {
    // park lawn: mown in two tones, with a few daisies and a gravel edge where it meets paving
    poly(c, diamond, vary((x + y) % 2 ? "#7fae62" : "#77a65b", 0.04));
    for (let i = 0; i < 4; i++) {
      const u = hash(x, y, i + 20),
        v = hash(x, y, i + 30);
      if (hash(x, y, i + 40) > 0.55) ellipse(c, px(x + u, y + v), py(x + u, y + v), 1.2, 0.8, i % 2 ? "#f4f1e4" : "#f0d35a");
      else ellipse(c, px(x + u, y + v), py(x + u, y + v), 3.2, 1.4, "rgba(60,110,50,0.35)");
    }
  }

  // a soft shadow where the pavement meets a façade
  for (const [nx, ny, ax, ay, bx, by, ox, oy] of [
    [x, y - 1, x, y, x + 1, y, 0, 1],
    [x - 1, y, x, y, x, y + 1, 1, 0],
  ] as number[][]) {
    if (!solid(tileAt(nx, ny))) continue;
    for (let k = 0; k < 3; k++) {
      const d = 0.12 * (k + 1);
      poly(c, [px(ax, ay), py(ax, ay), px(bx, by), py(bx, by), px(bx + ox * d, by + oy * d), py(bx + ox * d, by + oy * d), px(ax + ox * d, ay + oy * d), py(ax + ox * d, ay + oy * d)], "rgba(30,24,20,0.10)");
    }
  }
  // kerb line between the cobbled street and the square
  if (t === T.PLAZA && tileAt(x, y - 1) === T.COBBLE) {
    c.beginPath();
    c.moveTo(px(x, y), py(x, y));
    c.lineTo(px(x + 1, y), py(x + 1, y));
    c.strokeStyle = "#efe6cf";
    c.lineWidth = 2;
    c.stroke();
  }
  if (isFlat()) return; // the 3D ground builds its own walls
  // seawall and pier sides
  const wood = t === T.PIER;
  const face = wood ? PAL.pierJoint : PAL.quayWall;
  if (tileAt(x, y + 1) === T.SEA) {
    poly(c, [X - HW, Y + HH, X, Y + HH * 2, X, Y + HH * 2 + WALL, X - HW, Y + HH + WALL], face);
    poly(c, [X - HW, Y + HH + WALL - 4, X, Y + HH * 2 + WALL - 4, X, Y + HH * 2 + WALL, X - HW, Y + HH + WALL], "rgba(20,50,45,0.5)");
    poly(c, [X - HW, Y + HH, X, Y + HH * 2, X, Y + HH * 2 + 3, X - HW, Y + HH + 3], wood ? PAL.pier[1] : shade(PAL.quay[1], 0.12));
  }
  if (tileAt(x + 1, y) === T.SEA) {
    poly(c, [X, Y + HH * 2, X + HW, Y + HH, X + HW, Y + HH + WALL, X, Y + HH * 2 + WALL], shade(face, -0.18));
    poly(c, [X, Y + HH * 2 + WALL - 4, X + HW, Y + HH + WALL - 4, X + HW, Y + HH + WALL, X, Y + HH * 2 + WALL], "rgba(15,40,40,0.5)");
    poly(c, [X, Y + HH * 2, X + HW, Y + HH, X + HW, Y + HH + 3, X, Y + HH * 2 + 3], wood ? PAL.pier[0] : PAL.quay[2]);
  }
}

/**
 * Paint every ground tile that touches the given world-pixel rectangle. `season` ([blossom, autumn, bare, snow], from
 * core/season.ts) lays the time of year over it in the 2D view; the 3D ground has its own in the shader.
 */
export function paintGround(c: Ctx, x0: number, y0: number, w: number, h: number, season?: readonly number[]): void {
  const shown: [number, number][] = [];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const X = px(x, y),
        Y = py(x, y);
      if (X + HW < x0 || X - HW > x0 + w || Y + HH * 2 + WALL < y0 || Y > y0 + h) continue;
      tile(c, x, y);
      shown.push([x, y]);
    }
  pitchMarkings(c);
  if (season && !isFlat()) for (const [x, y] of shown) seasonTile(c, x, y, season);
}

const LEAF_FALL = ["#c8862a", "#a9541c", "#d9a441", "#8e5a2b", "#b96d22"];
/** The time of year on one tile: turf that yellows and fades, fallen leaves, and snow that lies where nobody treads. */
function seasonTile(c: Ctx, x: number, y: number, s: readonly number[]): void {
  const t = tileAt(x, y);
  if (t === T.SEA || solid(t)) return;
  const [, autumn, bare, snow] = s,
    d = [px(x, y), py(x, y) - 0.4, px(x + 1, y) + 0.6, py(x + 1, y), px(x + 1, y + 1), py(x + 1, y + 1) + 0.4, px(x, y + 1) - 0.6, py(x, y + 1)];
  if (t === T.GRASS) {
    // the turf yellows in October and goes a tired straw colour in winter
    if (autumn > 0.05) poly(c, d, `rgba(196,160,64,${0.32 * autumn})`);
    if (bare > 0.05) poly(c, d, `rgba(168,156,120,${0.36 * bare * (1 - autumn * 0.5)})`);
  }
  // fallen leaves: thickest under the trees and on the grass, swept off the busy street
  const fallen = Math.max(autumn, bare * 0.7) * (1 - 0.6 * snow);
  if (fallen > 0.05) {
    const near = underTree(x, y) || TREES.some(([tx, ty]) => Math.abs(tx - x) <= 1 && Math.abs(ty - y) <= 1);
    const n = Math.round(fallen * (near ? 9 : t === T.GRASS ? 4 : t === T.COBBLE ? 0.6 : 1.5));
    for (let i = 0; i < n; i++) {
      const u = hash(x, y, 300 + i),
        v = hash(x, y, 400 + i),
        X = px(x + u, y + v),
        Y = py(x + u, y + v);
      ellipse(c, X, Y, 1.9, 1.1, LEAF_FALL[Math.floor(hash(x, y, 500 + i) * LEAF_FALL.length)]);
    }
  }
  if (snow > 0.02) {
    // snow lies thick on the grass and the quiet corners, thinner and grey where the street is trodden
    const trodden = t === T.COBBLE || t === T.BRIDGE || t === T.PIER ? 0.55 : t === T.QUAY || t === T.PLAZA ? 0.78 : 0.95;
    poly(c, d, `rgba(240,244,248,${(snow * trodden * (0.86 + hash(x, y, 600) * 0.14)).toFixed(3)})`);
    if (trodden < 0.9)
      for (let i = 0; i < 3; i++) {
        // slush and footprints
        const u = 0.15 + hash(x, y, 610 + i) * 0.7,
          v = 0.15 + hash(x, y, 620 + i) * 0.7;
        ellipse(c, px(x + u, y + v), py(x + u, y + v), 3.2, 1.4, `rgba(120,124,130,${0.18 * snow})`);
      }
    else if (hash(x, y, 630) > 0.7) ellipse(c, px(x + 0.5, y + 0.5), py(x + 0.5, y + 0.5), 5, 2.2, `rgba(255,255,255,${0.5 * snow})`);
  }
}

/** The five-a-side pitch in Selvili: mown stripes and white lines, painted over the turf. */
const PITCH = { x0: 106.5, y0: 14.75, x1: 117.5, y1: 21.25 };
function pitchMarkings(c: Ctx): void {
  const { x0, y0, x1, y1 } = PITCH,
    q = (pts: [number, number][], fill: string) => poly(c, pts.flatMap(([x, y]) => [px(x, y), py(x, y)]), fill);
  // stripes across the pitch, every other one a shade lighter
  for (let i = 0; i < 12; i++) if (i % 2 === 0) q([[106 + i, 14], [107 + i, 14], [107 + i, 22], [106 + i, 22]], "rgba(255,255,255,0.06)");
  const white = "rgba(246,246,240,0.82)",
    t = 0.07;
  const band = (ax: number, ay: number, bx: number, by: number) => {
    const dx = bx - ax,
      dy = by - ay,
      l = Math.hypot(dx, dy) || 1,
      nx = (-dy / l) * t,
      ny = (dx / l) * t;
    q([[ax + nx, ay + ny], [bx + nx, by + ny], [bx - nx, by - ny], [ax - nx, ay - ny]], white);
  };
  band(x0, y0, x1, y0);
  band(x1, y0, x1, y1);
  band(x1, y1, x0, y1);
  band(x0, y1, x0, y0);
  const mx = (x0 + x1) / 2,
    my = (y0 + y1) / 2;
  band(mx, y0, mx, y1);
  // the centre circle and spot
  for (let i = 0; i < 28; i++) {
    const a0 = (i / 28) * Math.PI * 2,
      a1 = ((i + 1) / 28) * Math.PI * 2;
    band(mx + Math.cos(a0) * 1.3, my + Math.sin(a0) * 1.3, mx + Math.cos(a1) * 1.3, my + Math.sin(a1) * 1.3);
  }
  q([[mx - 0.12, my - 0.12], [mx + 0.12, my - 0.12], [mx + 0.12, my + 0.12], [mx - 0.12, my + 0.12]], white);
  // the goal areas: a box in front of each goal
  for (const [gx, s] of [[x0, 1], [x1, -1]] as [number, number][]) {
    band(gx, my - 1.9, gx + s * 1.7, my - 1.9);
    band(gx + s * 1.7, my - 1.9, gx + s * 1.7, my + 1.9);
    band(gx + s * 1.7, my + 1.9, gx, my + 1.9);
    const sx = gx + s * 2.6;
    q([[sx - 0.1, my - 0.1], [sx + 0.1, my - 0.1], [sx + 0.1, my + 0.1], [sx - 0.1, my + 0.1]], white);
  }
}

/** The city beyond the playable slice: flat ground under the backdrop blocks. */
export function paintFarGround(c: Ctx): void {
  const far = -26;
  poly(c, [px(far, far), py(far, far), px(45, far), py(45, far), px(45, 3), py(45, 3), px(0, 3), py(0, 3), px(0, 24), py(0, 24), px(far, 24), py(far, 24)], PAL.asphalt);
  // the quay carries on to the west, with its seawall
  poly(c, [px(far, 24), py(far, 24), px(0, 24), py(0, 24), px(0, 27), py(0, 27), px(far, 27), py(far, 27)], PAL.quay[0]);
  poly(c, [px(far, 27), py(far, 27), px(0, 27), py(0, 27), px(0, 27), py(0, 27) + WALL, px(far, 27), py(far, 27) + WALL], PAL.quayWall);
  poly(c, [px(45, far), py(45, far), px(45, 3), py(45, 3), px(45, 3), py(45, 3) + WALL, px(45, far), py(45, far) + WALL], shade(PAL.quayWall, -0.18));
  // the far bank: the same city carries on beyond Değirmenaltı, and its quay runs east
  const east = W + 24;
  poly(c, [px(48, far), py(48, far), px(east, far), py(east, far), px(east, 24), py(east, 24), px(W, 24), py(W, 24), px(W, 3), py(W, 3), px(48, 3), py(48, 3)], PAL.asphalt);
  poly(c, [px(W, 24), py(W, 24), px(east, 24), py(east, 24), px(east, 27), py(east, 27), px(W, 27), py(W, 27)], PAL.quay[0]);
  poly(c, [px(W, 27), py(W, 27), px(east, 27), py(east, 27), px(east, 27), py(east, 27) + WALL, px(W, 27), py(W, 27) + WALL], PAL.quayWall);
}
