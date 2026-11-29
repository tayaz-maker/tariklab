import { hash } from "../core/rng.ts";
import { BUILDINGS, T, W, H, tileAt } from "../world/map.ts";
import { PAL } from "./palette.ts";
import { type Ctx, HW, HH, px, py, poly, ellipse, rgba, shade } from "./iso.ts";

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

function tile(c: Ctx, x: number, y: number): void {
  const t = tileAt(x, y);
  if (t === T.SEA) return;
  const X = px(x, y),
    Y = py(x, y),
    h = hash(x, y, 7),
    vary = (base: string, amt = 0.03) => shade(base, (h - 0.5) * 2 * amt);
  const diamond = [X, Y - 0.4, X + HW + 0.6, Y + HH, X, Y + HH * 2 + 0.4, X - HW - 0.6, Y + HH];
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
      poly(c, diamond, shade(vary(PAL.brick[0], 0.035), edge ? -0.13 : 0));
      joints(c, x, y, PAL.brickJoint, 0.45, edge ? [0.5] : [1 / 3, 2 / 3], [0.25, 0.75], true);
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
      poly(c, diamond, vary(base, 0.022));
      joints(c, x, y, PAL.plazaJoint, fine ? 0.42 : 0.3, fine ? [1 / 3, 2 / 3] : [0.5], fine ? [1 / 3, 2 / 3] : [0.5]);
    }
  } else if (t === T.QUAY) {
    poly(c, diamond, vary(PAL.quay[0], 0.028));
    joints(c, x, y, PAL.quayJoint, 0.4, [0.5], [y % 2 ? 0.5 : 0.02]);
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
  } else poly(c, diamond, PAL.grass);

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
    c.moveTo(X, Y);
    c.lineTo(X + HW, Y + HH);
    c.strokeStyle = "#efe6cf";
    c.lineWidth = 2;
    c.stroke();
  }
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

/** Paint every ground tile that touches the given world-pixel rectangle. */
export function paintGround(c: Ctx, x0: number, y0: number, w: number, h: number): void {
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const X = px(x, y),
        Y = py(x, y);
      if (X + HW < x0 || X - HW > x0 + w || Y + HH * 2 + WALL < y0 || Y > y0 + h) continue;
      tile(c, x, y);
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
}
