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
  /** A triangle through three game-space points (x, y, h). */
  tri(a: V3, b: V3, c: V3, col: V3, ua = this.glow, va = this.on, ub = this.glow, vb = this.on, uc = this.glow, vc = this.on): void {
    this.grow(3);
    const A = this.w(a),
      B = this.w(b),
      C = this.w(c);
    const e1x = B[0] - A[0],
      e1y = B[1] - A[1],
      e1z = B[2] - A[2],
      e2x = C[0] - A[0],
      e2y = C[1] - A[1],
      e2z = C[2] - A[2];
    let nx = e1y * e2z - e1z * e2y,
      ny = e1z * e2x - e1x * e2z,
      nz = e1x * e2y - e1y * e2x;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l;
    ny /= l;
    nz /= l;
    this.put(A, nx, ny, nz, col, ua, va);
    this.put(B, nx, ny, nz, col, ub, vb);
    this.put(C, nx, ny, nz, col, uc, vc);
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
    const e1x = B[0] - A[0],
      e1y = B[1] - A[1],
      e1z = B[2] - A[2],
      e2x = C[0] - A[0],
      e2y = C[1] - A[1],
      e2z = C[2] - A[2],
      gx = e1y * e2z - e1z * e2y,
      gy = e1z * e2x - e1x * e2z,
      gz = e1x * e2y - e1y * e2x;
    const unit = (n: V3): V3 => {
      const l = Math.hypot(n[0], n[1], n[2]) || 1;
      return [n[0] / l, n[1] / l, n[2] / l];
    };
    const ua = unit(NA),
      ub = unit(NB),
      uc = unit(NC),
      against = gx * (ua[0] + ub[0] + uc[0]) + gy * (ua[1] + ub[1] + uc[1]) + gz * (ua[2] + ub[2] + uc[2]) < 0;
    this.put(A, ua[0], ua[1], ua[2], col, this.glow, this.on);
    if (against) {
      this.put(C, uc[0], uc[1], uc[2], col, this.glow, this.on);
      this.put(B, ub[0], ub[1], ub[2], col, this.glow, this.on);
    } else {
      this.put(B, ub[0], ub[1], ub[2], col, this.glow, this.on);
      this.put(C, uc[0], uc[1], uc[2], col, this.glow, this.on);
    }
  }
  private quadN(a: V3, b: V3, c: V3, d: V3, na: V3, nb: V3, nc: V3, nd: V3, col: V3): void {
    this.triN(a, b, c, na, nb, nc, col);
    this.triN(a, c, d, na, nc, nd, col);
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
    const at = (i: number, j: number): [V3, V3] => {
      const p = (j / rings) * Math.PI - Math.PI / 2,
        a = (i / sides) * Math.PI * 2,
        cx = Math.cos(a) * Math.cos(p),
        cy = Math.sin(a) * Math.cos(p),
        ch = Math.sin(p);
      return [[x + cx * rx, y + cy * ry, h + ch * rh], [cx / rx, cy / ry, ch / rh]];
    };
    for (let j = 0; j < rings; j++)
      for (let i = 0; i < sides; i++) {
        const [p0, n0] = at(i, j),
          [p1, n1] = at(i + 1, j),
          [p2, n2] = at(i + 1, j + 1),
          [p3, n3] = at(i, j + 1);
        if (j > 0) this.triN(p0, p1, p2, n0, n1, n2, col);
        if (j < rings - 1) this.triN(p0, p2, p3, n0, n2, n3, col);
      }
  }
  /** A smooth round bar from one point to another, closed with a dome at each end. */
  tube(a: V3, b: V3, ra: number, rb: number, col: V3, sides = 8, domes = true): void {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      dh = b[2] - a[2],
      l = Math.hypot(dx, dy, dh) || 1e-6,
      ax: V3 = [dx / l, dy / l, dh / l];
    let u: V3 = Math.abs(ax[2]) > 0.95 ? [1, 0, 0] : [ax[1], -ax[0], 0];
    const ul = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v: V3 = [ax[1] * u[2] - ax[2] * u[1], ax[2] * u[0] - ax[0] * u[2], ax[0] * u[1] - ax[1] * u[0]];
    const dir = (i: number): V3 => {
      const t = (i / sides) * Math.PI * 2,
        c = Math.cos(t),
        s = Math.sin(t);
      return [u[0] * c + v[0] * s, u[1] * c + v[1] * s, u[2] * c + v[2] * s];
    };
    const ringAt = (p: V3, r: number, i: number, push: number, k: number): [V3, V3] => {
      const d = dir(i);
      return [[p[0] + d[0] * r * k + ax[0] * push, p[1] + d[1] * r * k + ax[1] * push, p[2] + d[2] * r * k + ax[2] * push], [d[0] * k + ax[0] * (push > 0 ? 1 : push < 0 ? -1 : 0) * Math.sqrt(Math.max(0, 1 - k * k)), d[1] * k + ax[1] * (push > 0 ? 1 : push < 0 ? -1 : 0) * Math.sqrt(Math.max(0, 1 - k * k)), d[2] * k + ax[2] * (push > 0 ? 1 : push < 0 ? -1 : 0) * Math.sqrt(Math.max(0, 1 - k * k))]];
    };
    // rings along the bar: dome, body, dome
    const rows: [V3, number, number, number][] = domes
      ? [[a, ra, -ra, 0.02], [a, ra, -ra * 0.7, 0.7], [a, ra, 0, 1], [b, rb, 0, 1], [b, rb, rb * 0.7, 0.7], [b, rb, rb, 0.02]]
      : [[a, ra, 0, 1], [b, rb, 0, 1]];
    for (let j = 0; j < rows.length - 1; j++)
      for (let i = 0; i < sides; i++) {
        const [p0, n0] = ringAt(rows[j][0], rows[j][1], i, rows[j][2], rows[j][3]),
          [p1, n1] = ringAt(rows[j][0], rows[j][1], i + 1, rows[j][2], rows[j][3]),
          [p2, n2] = ringAt(rows[j + 1][0], rows[j + 1][1], i + 1, rows[j + 1][2], rows[j + 1][3]),
          [p3, n3] = ringAt(rows[j + 1][0], rows[j + 1][1], i, rows[j + 1][2], rows[j + 1][3]);
        this.quadN(p0, p1, p2, p3, n0, n1, n2, n3, col);
      }
  }
  /** A smooth shape turned on a lathe: `profile` is a list of [height, radius] from bottom to top. */
  lathe(x: number, y: number, profile: [number, number][], col: V3, sides = 12, sy = 1): void {
    for (let j = 0; j < profile.length - 1; j++) {
      const [h0, r0] = profile[j],
        [h1, r1] = profile[j + 1],
        // the surface leans up where it narrows with height, whichever way the profile is listed
        slope = ((r0 - r1) / (Math.abs(h1 - h0) + 1e-5)) * (h1 < h0 ? -1 : 1);
      for (let i = 0; i < sides; i++) {
        const a0 = (i / sides) * Math.PI * 2,
          a1 = ((i + 1) / sides) * Math.PI * 2,
          c0 = Math.cos(a0),
          s0 = Math.sin(a0),
          c1 = Math.cos(a1),
          s1 = Math.sin(a1);
        const n0: V3 = [c0, s0, slope],
          n1: V3 = [c1, s1, slope];
        this.quadN([x + c0 * r0, y + s0 * r0 * sy, h0], [x + c1 * r0, y + s1 * r0 * sy, h0], [x + c1 * r1, y + s1 * r1 * sy, h1], [x + c0 * r1, y + s0 * r1 * sy, h1], n0, n1, n1, n0, col);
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
