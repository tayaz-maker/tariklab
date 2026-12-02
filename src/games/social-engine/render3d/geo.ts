// Geometry for the 3D renderer. Game space is (x, y) on the ground in tiles and h upwards in
// tiles; one vertex is 12 floats: position, normal, colour, uv, material.

export const STRIDE = 12;
/** Heights in the 2D art are pixels; this many of them make one tile of height in 3D. */
export const PX_H = 39.19;

/**
 * `twig` is the fine branching of a tree: hidden while the tree is in leaf, bare against the sky in winter.
 * `gloss` is enamel and glass: it mirrors the sky and flashes in the sun. For it, `Geo.glow` says how
 * much of a mirror the surface is (0 painted metal … 1 window glass) and `Geo.on` how brightly it is
 * lit from within after dark.
 */
export const MAT = { plain: 0, tile: 1, water: 2, glow: 3, ground: 4, wall: 5, leaf: 6, halo: 7, cloth: 8, skin: 9, twig: 10, gloss: 11 } as const;

const hexCache = new Map<string, [number, number, number] | null>();
/** "#rrggbb" or "rgb(a)(…)" to linear-ish 0–1 components; null for anything too transparent to be a surface. */
export function colour(s: unknown): [number, number, number] | null {
  if (typeof s !== "string") return null;
  let v = hexCache.get(s);
  if (v !== undefined) return v;
  if (s[0] === "#") {
    const n = parseInt(s.length === 4 ? s.slice(1).replace(/./g, "$&$&") : s.slice(1, 7), 16);
    v = [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  } else {
    const m = /rgba?\(([^)]+)\)/.exec(s);
    const p = m ? m[1].split(",").map(Number) : null;
    v = p && (p.length < 4 || p[3] >= 0.6) ? [p[0] / 255, p[1] / 255, p[2] / 255] : null;
  }
  hexCache.set(s, v);
  return v;
}

export type V3 = [number, number, number];

export class Geo {
  data: Float32Array;
  n = 0;
  mat: number = MAT.plain;
  /** Extra value carried in uv.x for plain geometry (glow strength). */
  glow = 0;
  /** 1 for glowing geometry that shines by day as well as by night. */
  on = 0;
  /** Optional transform applied to every vertex: rotation about the vertical axis, then translation. */
  private tx = 0;
  private ty = 0;
  private th = 0;
  private cs = 1;
  private sn = 0;
  private sc = 1;
  constructor(cap = 4096) {
    this.data = new Float32Array(cap * STRIDE);
  }
  reset(): void {
    this.n = 0;
    this.mat = MAT.plain;
    this.glow = 0;
    this.on = 0;
    this.place(0, 0, 0, 0, 1);
  }
  /** Put what follows at (x, y, h), turned by `angle` about the vertical and scaled. */
  place(x: number, y: number, h: number, angle = 0, scale = 1): void {
    this.tx = x;
    this.ty = y;
    this.th = h;
    this.cs = Math.cos(angle);
    this.sn = Math.sin(angle);
    this.sc = scale;
  }
  private grow(extra: number): void {
    if ((this.n + extra) * STRIDE <= this.data.length) return;
    const next = new Float32Array(Math.max(this.data.length * 2, (this.n + extra) * STRIDE));
    next.set(this.data.subarray(0, this.n * STRIDE));
    this.data = next;
  }
  private w(p: V3): V3 {
    const x = p[0] * this.sc,
      y = p[1] * this.sc;
    return [this.tx + x * this.cs - y * this.sn, this.th + p[2] * this.sc, this.ty + x * this.sn + y * this.cs];
  }
  private put(p: V3, nx: number, ny: number, nz: number, c: V3, u: number, v: number): void {
    const d = this.data,
      o = this.n++ * STRIDE;
    d[o] = p[0];
    d[o + 1] = p[1];
    d[o + 2] = p[2];
    d[o + 3] = nx;
    d[o + 4] = ny;
    d[o + 5] = nz;
    d[o + 6] = c[0];
    d[o + 7] = c[1];
    d[o + 8] = c[2];
    d[o + 9] = u;
    d[o + 10] = v;
    d[o + 11] = this.mat;
  }
  /**
   * Make one rounded mass of everything drawn since vertex `from`, centred on (x, y, h): a crown of
   * leaves, not a heap of separate balls. Normals are pulled towards the outside of the whole
   * volume by `k` (0–1), so the mass has one light side and one dark side while each clump keeps
   * some shading of its own; and colours are darkened by up to `shade` towards the middle, where
   * the clumps shut out the sky from one another.
   */
  volume(from: number, x: number, y: number, h: number, rx: number, rh: number, k: number, shade = 0): void {
    const c = this.w([x, y, h]),
      d = this.data;
    for (let i = from; i < this.n; i++) {
      const o = i * STRIDE,
        vx = (d[o] - c[0]) / rx,
        vy = (d[o + 1] - c[1]) / rh,
        vz = (d[o + 2] - c[2]) / rx,
        vl = Math.hypot(vx, vy, vz) || 1;
      let nx = d[o + 3] * (1 - k) + (vx / vl) * k,
        ny = d[o + 4] * (1 - k) + (vy / vl) * k,
        nz = d[o + 5] * (1 - k) + (vz / vl) * k;
      const nl = Math.hypot(nx, ny, nz);
      if (nl < 1e-3) {
        // a face looking straight at the middle of the mass: the two pulls cancel, so take the outward one
        nx = vx / vl;
        ny = vy / vl;
        nz = vz / vl;
      } else {
        nx /= nl;
        ny /= nl;
        nz /= nl;
      }
      d[o + 3] = nx;
      d[o + 4] = ny;
      d[o + 5] = nz;
      if (shade > 0) {
        // deep in the crown, and on the underside of it, less of the sky is seen
        const t = Math.max(0, Math.min(1, (vl - 0.45) / 0.5)),
          open = t * t * (3 - 2 * t),
          under = Math.max(0, -vy / vl),
          f = 1 - shade * (1 - open) - shade * 0.45 * under * open;
        d[o + 6] *= f;
        d[o + 7] *= f;
        d[o + 8] *= f;
      }
    }
  }
  /**
   * Corners `from`..`to` are pushed in and out along their line from (x, y, h), by a slow wave over
   * the direction they lie in: a ball becomes a lump, no two alike. Corners that shared a place
   * still share it, since the push depends on the direction alone.
   */
  lump(from: number, to: number, x: number, y: number, h: number, amount: number, seed: number): void {
    const c = this.w([x, y, h]),
      d = this.data,
      p = seed * 6.283;
    for (let i = from; i < to; i++) {
      const o = i * STRIDE,
        vx = d[o] - c[0],
        vy = d[o + 1] - c[1],
        vz = d[o + 2] - c[2],
        vl = Math.hypot(vx, vy, vz);
      if (vl < 1e-6) continue;
      const ux = vx / vl,
        uy = vy / vl,
        uz = vz / vl,
        f = 1 + amount * (Math.sin(ux * 4.3 + p) * Math.sin(uz * 3.7 + p * 1.7) + 0.7 * Math.sin(uy * 5.1 + p * 2.3) * Math.sin((ux + uz) * 3.1 + p * 0.6) + 0.45 * Math.sin(ux * 8.9 - uz * 7.3 + uy * 6.1 + p * 3.1));
      d[o] = c[0] + vx * f;
      d[o + 1] = c[1] + vy * f;
      d[o + 2] = c[2] + vz * f;
    }
  }
  /** A triangle through three game-space points (x, y, h). */
  tri(a: V3, b: V3, c: V3, col: V3, ua = this.glow, va = this.on, ub = this.glow, vb = this.on, uc = this.glow, vc = this.on): void {
    this.grow(3);
    // (written out in plain numbers: no little arrays are made on the way)
    const sc = this.sc,
      cs = this.cs,
      sn = this.sn,
      Ax = this.tx + (a[0] * cs - a[1] * sn) * sc,
      Ay = this.th + a[2] * sc,
      Az = this.ty + (a[0] * sn + a[1] * cs) * sc,
      Bx = this.tx + (b[0] * cs - b[1] * sn) * sc,
      By = this.th + b[2] * sc,
      Bz = this.ty + (b[0] * sn + b[1] * cs) * sc,
      Cx = this.tx + (c[0] * cs - c[1] * sn) * sc,
      Cy = this.th + c[2] * sc,
      Cz = this.ty + (c[0] * sn + c[1] * cs) * sc,
      e1x = Bx - Ax,
      e1y = By - Ay,
      e1z = Bz - Az,
      e2x = Cx - Ax,
      e2y = Cy - Ay,
      e2z = Cz - Az;
    let nx = e1y * e2z - e1z * e2y,
      ny = e1z * e2x - e1x * e2z,
      nz = e1x * e2y - e1y * e2x;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l;
    ny /= l;
    nz /= l;
    const d = this.data,
      m = this.mat,
      r = col[0],
      g = col[1],
      bl = col[2];
    let o = this.n * STRIDE;
    d[o] = Ax;
    d[o + 1] = Ay;
    d[o + 2] = Az;
    d[o + 3] = nx;
    d[o + 4] = ny;
    d[o + 5] = nz;
    d[o + 6] = r;
    d[o + 7] = g;
    d[o + 8] = bl;
    d[o + 9] = ua;
    d[o + 10] = va;
    d[o + 11] = m;
    o += STRIDE;
    d[o] = Bx;
    d[o + 1] = By;
    d[o + 2] = Bz;
    d[o + 3] = nx;
    d[o + 4] = ny;
    d[o + 5] = nz;
    d[o + 6] = r;
    d[o + 7] = g;
    d[o + 8] = bl;
    d[o + 9] = ub;
    d[o + 10] = vb;
    d[o + 11] = m;
    o += STRIDE;
    d[o] = Cx;
    d[o + 1] = Cy;
    d[o + 2] = Cz;
    d[o + 3] = nx;
    d[o + 4] = ny;
    d[o + 5] = nz;
    d[o + 6] = r;
    d[o + 7] = g;
    d[o + 8] = bl;
    d[o + 9] = uc;
    d[o + 10] = vc;
    d[o + 11] = m;
    this.n += 3;
  }
  quad(a: V3, b: V3, c: V3, d: V3, col: V3, uv?: [number, number, number, number]): void {
    if (uv) {
      // uv = [u0, v0, u1, v1]: a → (u0, v0), b → (u1, v0), c → (u1, v1), d → (u0, v1)
      this.tri(a, b, c, col, uv[0], uv[1], uv[2], uv[1], uv[2], uv[3]);
      this.tri(a, c, d, col, uv[0], uv[1], uv[2], uv[3], uv[0], uv[3]);
    } else {
      this.tri(a, b, c, col);
      this.tri(a, c, d, col);
    }
  }
  /** A convex polygon as a fan. */
  poly(p: V3[], col: V3): void {
    for (let i = 1; i + 1 < p.length; i++) this.tri(p[0], p[i], p[i + 1], col);
  }
  /** An axis-aligned box; `top`/`bottom` scale the footprint at each end for a taper. */
  box(x0: number, y0: number, h0: number, x1: number, y1: number, h1: number, col: V3, taper = 1, floor = false): void {
    const cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2,
      a0 = x0,
      b0 = y0,
      a1 = x1,
      b1 = y1,
      A0 = cx + (x0 - cx) * taper,
      B0 = cy + (y0 - cy) * taper,
      A1 = cx + (x1 - cx) * taper,
      B1 = cy + (y1 - cy) * taper;
    this.quad([a0, b1, h0], [a1, b1, h0], [A1, B1, h1], [A0, B1, h1], col); // +y
    this.quad([a1, b1, h0], [a1, b0, h0], [A1, B0, h1], [A1, B1, h1], col); // +x
    this.quad([a1, b0, h0], [a0, b0, h0], [A0, B0, h1], [A1, B0, h1], col); // -y
    this.quad([a0, b0, h0], [a0, b1, h0], [A0, B1, h1], [A0, B0, h1], col); // -x
    this.quad([A0, B1, h1], [A1, B1, h1], [A1, B0, h1], [A0, B0, h1], col); // top
    if (floor) this.quad([a0, b0, h0], [a1, b0, h0], [a1, b1, h0], [a0, b1, h0], col);
  }
  /** A smooth ball given like `ball`. */
  orb2(x: number, y: number, h: number, rx: number, rh: number, col: V3, _s = 0, _r = 0): void {
    this.orb(x, y, h, rx, rx, rh, col, 9, 6);
  }
  /** A flat quad with its own colour at each corner (used for the sea: depth is painted in). */
  quadC(a: V3, b: V3, c: V3, d: V3, ca: V3, cb: V3, cc: V3, cd: V3): void {
    this.grow(6);
    const n = this.wn([0, 0, 1]);
    for (const [p, col] of [[a, ca], [b, cb], [c, cc], [a, ca], [c, cc], [d, cd]] as [V3, V3][]) this.put(this.w(p), n[0], n[1], n[2], col, 0, 0);
  }
  /** An upright prism with `sides` faces: a pole, a trunk, a drum. */
  drum(x: number, y: number, h0: number, h1: number, r0: number, r1: number, col: V3, sides = 8, cap = true): void {
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2,
        b = ((i + 1) / sides) * Math.PI * 2,
        ca = Math.cos(a),
        sa = Math.sin(a),
        cb = Math.cos(b),
        sb = Math.sin(b);
      this.quad([x + ca * r0, y + sa * r0, h0], [x + cb * r0, y + sb * r0, h0], [x + cb * r1, y + sb * r1, h1], [x + ca * r1, y + sa * r1, h1], col);
      if (cap && r1 > 0.001) this.tri([x, y, h1], [x + ca * r1, y + sa * r1, h1], [x + cb * r1, y + sb * r1, h1], col);
    }
  }
  /** A faceted ball: enough sides to read as round, few enough to stay crisp. */
  ball(x: number, y: number, h: number, rx: number, rh: number, col: V3, sides = 8, rings = 5): void {
    for (let j = 0; j < rings; j++) {
      const p0 = (j / rings) * Math.PI - Math.PI / 2,
        p1 = ((j + 1) / rings) * Math.PI - Math.PI / 2,
        r0 = Math.cos(p0) * rx,
        r1 = Math.cos(p1) * rx,
        z0 = h + Math.sin(p0) * rh,
        z1 = h + Math.sin(p1) * rh;
      for (let i = 0; i < sides; i++) {
        const a = (i / sides) * Math.PI * 2,
          b = ((i + 1) / sides) * Math.PI * 2;
        const q0: V3 = [x + Math.cos(a) * r0, y + Math.sin(a) * r0, z0],
          q1: V3 = [x + Math.cos(b) * r0, y + Math.sin(b) * r0, z0],
          q2: V3 = [x + Math.cos(b) * r1, y + Math.sin(b) * r1, z1],
          q3: V3 = [x + Math.cos(a) * r1, y + Math.sin(a) * r1, z1];
        if (j > 0) this.tri(q0, q1, q2, col);
        if (j < rings - 1) this.tri(q0, q2, q3, col);
      }
    }
  }
  /** A limb from one point to another: a four-sided bar of the given thickness. */
  limb(a: V3, b: V3, ra: number, rb: number, col: V3): void {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      dh = b[2] - a[2],
      l = Math.hypot(dx, dy, dh) || 1;
    // two axes across the limb
    const uh = 0;
    let ux = dy,
      uy = -dx;
    let ul = Math.hypot(ux, uy);
    if (ul < 1e-4) {
      ux = 1;
      uy = 0;
      ul = 1;
    }
    ux /= ul;
    uy /= ul;
    const vx = (dy * uh - dh * uy) / l,
      vy = (dh * ux - dx * uh) / l,
      vh = (dx * uy - dy * ux) / l;
    const ring = (p: V3, r: number): V3[] => [
      [p[0] + (ux + vx) * r, p[1] + (uy + vy) * r, p[2] + (uh + vh) * r],
      [p[0] + (ux - vx) * r, p[1] + (uy - vy) * r, p[2] + (uh - vh) * r],
      [p[0] - (ux + vx) * r, p[1] - (uy + vy) * r, p[2] - (uh + vh) * r],
      [p[0] - (ux - vx) * r, p[1] - (uy - vy) * r, p[2] - (uh - vh) * r],
    ];
    const A = ring(a, ra),
      B = ring(b, rb);
    for (let i = 0; i < 4; i++) this.quad(A[i], A[(i + 1) % 4], B[(i + 1) % 4], B[i], col);
    this.quad(B[0], B[1], B[2], B[3], col);
    this.quad(A[3], A[2], A[1], A[0], col);
  }
  // ---- smooth-shaded shapes: normals follow the surface, so curves read as curves ---------------
  private wn(n: V3): V3 {
    return [n[0] * this.cs - n[1] * this.sn, n[2], n[0] * this.sn + n[1] * this.cs];
  }
  /**
   * A triangle with a normal at each corner (game space, need not be unit length).
   *
   * The triangle is wound the way its normals point. The shader turns the normal of a back face
   * round, so that thin shells are lit on both sides; a solid wound against its own normals would
   * be lit inside out (as every smooth shape here was, until this was put right).
   */
  triN(a: V3, b: V3, c: V3, na: V3, nb: V3, nc: V3, col: V3): void {
    this.grow(3);
    const A = this.w(a),
      B = this.w(b),
      C = this.w(c),
      NA = this.wn(na),
      NB = this.wn(nb),
      NC = this.wn(nc);
    // (plain numbers, no little arrays: this runs a hundred thousand times a frame for the people in the street)
    let l = Math.hypot(NA[0], NA[1], NA[2]) || 1;
    const ax = NA[0] / l,
      ay = NA[1] / l,
      az = NA[2] / l;
    l = Math.hypot(NB[0], NB[1], NB[2]) || 1;
    const bx = NB[0] / l,
      by = NB[1] / l,
      bz = NB[2] / l;
    l = Math.hypot(NC[0], NC[1], NC[2]) || 1;
    const cx = NC[0] / l,
      cy = NC[1] / l,
      cz = NC[2] / l;
    const e1x = B[0] - A[0],
      e1y = B[1] - A[1],
      e1z = B[2] - A[2],
      e2x = C[0] - A[0],
      e2y = C[1] - A[1],
      e2z = C[2] - A[2],
      against = (e1y * e2z - e1z * e2y) * (ax + bx + cx) + (e1z * e2x - e1x * e2z) * (ay + by + cy) + (e1x * e2y - e1y * e2x) * (az + bz + cz) < 0;
    this.put(A, ax, ay, az, col, this.glow, this.on);
    if (against) {
      this.put(C, cx, cy, cz, col, this.glow, this.on);
      this.put(B, bx, by, bz, col, this.glow, this.on);
    } else {
      this.put(B, bx, by, bz, col, this.glow, this.on);
      this.put(C, cx, cy, cz, col, this.glow, this.on);
    }
  }
  private quadN(a: V3, b: V3, c: V3, d: V3, na: V3, nb: V3, nc: V3, nd: V3, col: V3): void {
    this.triN(a, b, c, na, nb, nc, col);
    this.triN(a, c, d, na, nc, nd, col);
  }

  // ---- a scratch grid for round shapes ---------------------------------------------------------
  // A round shape is laid out as a grid of corners, each worked out once (its place and its normal,
  // already in world space), and then stitched into triangles. The people in the street are a
  // hundred thousand triangles a frame: nothing here makes a little array or takes a sine twice.
  private grid = new Float64Array(6 * 512);
  private ring = new Float64Array(2 * 66);
  /** Room for `count` corners; returns the grid. */
  private corners(count: number): Float64Array {
    if (this.grid.length < count * 6) this.grid = new Float64Array(count * 12);
    return this.grid;
  }
  /** The cosine and sine of each step round a circle of `sides`, the first repeated at the end. */
  private circle(sides: number): Float64Array {
    if (this.ring.length < (sides + 1) * 2) this.ring = new Float64Array((sides + 1) * 4);
    const r = this.ring;
    for (let i = 0; i <= sides; i++) {
      const a = (i / sides) * Math.PI * 2;
      r[i * 2] = Math.cos(a);
      r[i * 2 + 1] = Math.sin(a);
    }
    return r;
  }
  /** Corner `k` of the grid: a game-space place (x, y, h) and a normal (need not be unit length). */
  private corner(k: number, x: number, y: number, h: number, nx: number, ny: number, nh: number): void {
    const g = this.grid,
      o = k * 6,
      X = x * this.sc,
      Y = y * this.sc,
      wx = nx * this.cs - ny * this.sn,
      wz = nx * this.sn + ny * this.cs,
      l = Math.hypot(wx, nh, wz) || 1;
    g[o] = this.tx + X * this.cs - Y * this.sn;
    g[o + 1] = this.th + h * this.sc;
    g[o + 2] = this.ty + X * this.sn + Y * this.cs;
    g[o + 3] = wx / l;
    g[o + 4] = nh / l;
    g[o + 5] = wz / l;
  }
  /** A triangle between three corners of the grid, wound the way their normals point (see `triN`). */
  private stitch(a: number, b: number, c: number, col: V3): void {
    const g = this.grid;
    a *= 6;
    b *= 6;
    c *= 6;
    const e1x = g[b] - g[a],
      e1y = g[b + 1] - g[a + 1],
      e1z = g[b + 2] - g[a + 2],
      e2x = g[c] - g[a],
      e2y = g[c + 1] - g[a + 1],
      e2z = g[c + 2] - g[a + 2];
    if ((e1y * e2z - e1z * e2y) * (g[a + 3] + g[b + 3] + g[c + 3]) + (e1z * e2x - e1x * e2z) * (g[a + 4] + g[b + 4] + g[c + 4]) + (e1x * e2y - e1y * e2x) * (g[a + 5] + g[b + 5] + g[c + 5]) < 0) {
      const t = b;
      b = c;
      c = t;
    }
    const d = this.data,
      m = this.mat,
      u = this.glow,
      v = this.on,
      r = col[0],
      gr = col[1],
      bl = col[2];
    let o = this.n * STRIDE;
    for (let q = 0; q < 3; q++) {
      const s = q === 0 ? a : q === 1 ? b : c;
      d[o] = g[s];
      d[o + 1] = g[s + 1];
      d[o + 2] = g[s + 2];
      d[o + 3] = g[s + 3];
      d[o + 4] = g[s + 4];
      d[o + 5] = g[s + 5];
      d[o + 6] = r;
      d[o + 7] = gr;
      d[o + 8] = bl;
      d[o + 9] = u;
      d[o + 10] = v;
      d[o + 11] = m;
      o += STRIDE;
    }
    this.n += 3;
  }
  /**
   * A barrel vault over the rectangle x0..x1 by y0..y1: level along x, arched across y, standing
   * `rise` above `h` at its crown. Smooth, so that light slides over it: the roof of a tram, the
   * bonnet of a car.
   */
  arch(x0: number, x1: number, y0: number, y1: number, h: number, rise: number, col: V3, segs = 8): void {
    const at = (i: number): [number, number, V3] => {
      const a = (Math.PI * i) / segs;
      // across the vault the surface runs (dy, dh) = (y1 - y0, rise·π·cos a) per unit of the way; the normal stands square to that
      return [y0 + ((y1 - y0) * i) / segs, h + rise * Math.sin(a), [0, -rise * Math.PI * Math.cos(a), y1 - y0]];
    };
    for (let i = 0; i < segs; i++) {
      const [ya, ha, na] = at(i),
        [yb, hb, nb] = at(i + 1);
      this.quadN([x0, ya, ha], [x1, ya, ha], [x1, yb, hb], [x0, yb, hb], na, na, nb, nb, col);
    }
  }
  /** A smooth ellipsoid with its own radius along each axis. */
  orb(x: number, y: number, h: number, rx: number, ry: number, rh: number, col: V3, sides = 12, rings = 8): void {
    const W = sides + 1,
      c = this.circle(sides);
    this.corners(W * (rings + 1));
    for (let j = 0; j <= rings; j++) {
      const p = (j / rings) * Math.PI - Math.PI / 2,
        cp = Math.cos(p),
        ch = Math.sin(p);
      for (let i = 0; i <= sides; i++) {
        const cx = c[i * 2] * cp,
          cy = c[i * 2 + 1] * cp;
        this.corner(j * W + i, x + cx * rx, y + cy * ry, h + ch * rh, cx / rx, cy / ry, ch / rh);
      }
    }
    this.grow(sides * (rings - 1) * 6);
    for (let j = 0; j < rings; j++)
      for (let i = 0; i < sides; i++) {
        const k = j * W + i;
        if (j > 0) this.stitch(k, k + 1, k + W + 1, col);
        if (j < rings - 1) this.stitch(k, k + W + 1, k + W, col);
      }
  }
  /** A smooth round bar from one point to another, closed with a dome at each end. */
  tube(a: V3, b: V3, ra: number, rb: number, col: V3, sides = 8, domes = true): void {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      dh = b[2] - a[2],
      l = Math.hypot(dx, dy, dh) || 1e-6,
      ax = dx / l,
      ay = dy / l,
      ah = dh / l;
    // two directions square to the bar and to each other
    let ux = Math.abs(ah) > 0.95 ? 1 : ay,
      uy = Math.abs(ah) > 0.95 ? 0 : -ax;
    const uh = 0,
      ul = Math.hypot(ux, uy);
    ux /= ul;
    uy /= ul;
    const vx = ay * uh - ah * uy,
      vy = ah * ux - ax * uh,
      vh = ax * uy - ay * ux,
      W = sides + 1,
      c = this.circle(sides),
      rows = domes ? 6 : 2;
    this.corners(W * rows);
    for (let j = 0; j < rows; j++) {
      // rings along the bar: dome, body, dome
      const atB = domes ? j > 2 : j > 0,
        r = atB ? rb : ra,
        push = domes ? [-ra, -ra * 0.7, 0, 0, rb * 0.7, rb][j] : 0,
        k = domes ? [0.02, 0.7, 1, 1, 0.7, 0.02][j] : 1,
        lean = (push > 0 ? 1 : push < 0 ? -1 : 0) * Math.sqrt(Math.max(0, 1 - k * k)),
        px = (atB ? b[0] : a[0]) + ax * push,
        py = (atB ? b[1] : a[1]) + ay * push,
        ph = (atB ? b[2] : a[2]) + ah * push;
      for (let i = 0; i <= sides; i++) {
        const ct = c[i * 2],
          st = c[i * 2 + 1],
          ddx = ux * ct + vx * st,
          ddy = uy * ct + vy * st,
          ddh = uh * ct + vh * st;
        this.corner(j * W + i, px + ddx * r * k, py + ddy * r * k, ph + ddh * r * k, ddx * k + ax * lean, ddy * k + ay * lean, ddh * k + ah * lean);
      }
    }
    this.grow(sides * (rows - 1) * 6);
    for (let j = 0; j < rows - 1; j++)
      for (let i = 0; i < sides; i++) {
        const q = j * W + i;
        this.stitch(q, q + 1, q + W + 1, col);
        this.stitch(q, q + W + 1, q + W, col);
      }
  }
  /** A smooth shape turned on a lathe: `profile` is a list of [height, radius] from bottom to top. */
  lathe(x: number, y: number, profile: [number, number][], col: V3, sides = 12, sy = 1): void {
    const W = sides + 1,
      c = this.circle(sides);
    this.corners(W * 2);
    for (let j = 0; j < profile.length - 1; j++) {
      const h0 = profile[j][0],
        r0 = profile[j][1],
        h1 = profile[j + 1][0],
        r1 = profile[j + 1][1],
        // the surface leans up where it narrows with height, whichever way the profile is listed
        slope = ((r0 - r1) / (Math.abs(h1 - h0) + 1e-5)) * (h1 < h0 ? -1 : 1);
      for (let i = 0; i <= sides; i++) {
        const ct = c[i * 2],
          st = c[i * 2 + 1];
        this.corner(i, x + ct * r0, y + st * r0 * sy, h0, ct, st, slope);
        this.corner(W + i, x + ct * r1, y + st * r1 * sy, h1, ct, st, slope);
      }
      this.grow(sides * 6);
      for (let i = 0; i < sides; i++) {
        this.stitch(i, i + 1, W + i + 1, col);
        this.stitch(i, W + i + 1, W + i, col);
      }
    }
    const [ht, rt] = profile[profile.length - 1];
    if (rt > 0.002)
      for (let i = 0; i < sides; i++) {
        const a0 = (i / sides) * Math.PI * 2,
          a1 = ((i + 1) / sides) * Math.PI * 2;
        this.tri([x, y, ht], [x + Math.cos(a0) * rt, y + Math.sin(a0) * rt * sy, ht], [x + Math.cos(a1) * rt, y + Math.sin(a1) * rt * sy, ht], col);
      }
  }
}
