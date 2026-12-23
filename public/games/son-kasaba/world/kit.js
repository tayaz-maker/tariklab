// The builder's box: walls, roofs, windows and the rest, put together out of flat pieces
// and packed into one mesh. Metres; x to the right, y up, z towards the viewer.

/** Attribute places shared by every solid thing (see glsl.js). */
export const PLACE = { aPos: 0, aNor: 1, aCol: 2, aUv: 3, aFx: 4, aObj: 5 };
/** What a surface is made of. The shader knows how each of them looks. */
export const MAT = {
  plain: 0,
  plaster: 1, // q: height of the wall in decimetres
  tile: 2,
  glass: 3, // q: kind of window
  wood: 4,
  stone: 5,
  brick: 6,
  metal: 7,
  sign: 8,
  concrete: 9,
  asphalt: 10,
  paving: 11,
  lamp: 12, // shines at night
  solar: 13,
  lead: 14,
  hedge: 15,
};
const known = new Map();
export function rgb(c) {
  if (typeof c !== "string") return c;
  let v = known.get(c);
  if (!v) {
    const n = parseInt(c.slice(1), 16);
    known.set(c, (v = [n >> 16, (n >> 8) & 255, n & 255]));
  }
  return v;
}
export const blend = (a, b, t) => {
  const [x, y] = [rgb(a), rgb(b)];
  return [0, 1, 2].map((i) => x[i] + (y[i] - x[i]) * t);
};
const TAU = Math.PI * 2;

export class Kit {
  constructor() {
    this.p = [];
    this.n = [];
    this.c = [];
    this.t = [];
    this.f = [];
    this.o = [];
    this.i = [];
    this.m = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
    this.kept = [];
    this.obj = 0;
    this.seed = 0;
  }
  /* ---- where we are ---- */
  /** Moves into a new frame: turned by `turn` radians around the vertical. */
  push(x = 0, y = 0, z = 0, turn = 0, tilt = 0) {
    this.kept.push(this.m);
    const [a, b, c, d, e, f, g, h, i, X, Y, Z] = this.m,
      s = Math.sin(turn),
      k = Math.cos(turn),
      st = Math.sin(tilt),
      ct = Math.cos(tilt);
    // Columns: own x, own y, own z.
    const col = (u, v, w) => [a * u + d * v + g * w, b * u + e * v + h * w, c * u + f * v + i * w];
    const cx = col(k, 0, -s),
      cy = col(s * st, ct, k * st),
      cz = col(s * ct, -st, k * ct);
    this.m = [...cx, ...cy, ...cz, X + a * x + d * y + g * z, Y + b * x + e * y + h * z, Z + c * x + f * y + i * z];
    return this;
  }
  pop() {
    this.m = this.kept.pop();
    return this;
  }
  at(x, y, z, turn, draw) {
    this.push(x, y, z, turn);
    draw(this);
    return this.pop();
  }
  point([x, y, z]) {
    const m = this.m;
    return [m[0] * x + m[3] * y + m[6] * z + m[9], m[1] * x + m[4] * y + m[7] * z + m[10], m[2] * x + m[5] * y + m[8] * z + m[11]];
  }

  /* ---- pieces ---- */
  vertex(P, N, color, u, v, shade, fx) {
    this.p.push(P[0], P[1], P[2]);
    this.n.push(N[0], N[1], N[2]);
    this.c.push(color[0], color[1], color[2], shade * 255);
    this.t.push(u, v);
    this.f.push(fx[0], fx[1], fx[2], fx[3]);
    this.o.push(this.obj);
  }
  /**
   * Four corners, counter-clockwise seen from outside. shade: one number or one per corner.
   * uv: [u, v] per corner; without it metres along the first and the last edge.
   */
  quad(a, b, c, d, color, { mat = 0, q = 0, seed = this.seed, sway = 0, shade = 1, uv = null, normals = null } = {}) {
    const [A, B, C, D] = [a, b, c, d].map((x) => this.point(x)),
      e1 = [B[0] - A[0], B[1] - A[1], B[2] - A[2]],
      e2 = [D[0] - A[0], D[1] - A[1], D[2] - A[2]],
      e3 = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
    // The longer diagonal decides the normal, so a corner that falls together does no harm.
    const f1 = Math.hypot(...e1) > 1e-6 ? e1 : e3,
      f2 = Math.hypot(...e2) > 1e-6 ? e2 : e3;
    let n = [f1[1] * f2[2] - f1[2] * f2[1], f1[2] * f2[0] - f1[0] * f2[2], f1[0] * f2[1] - f1[1] * f2[0]];
    const l = Math.hypot(...n) || 1;
    n = [n[0] / l, n[1] / l, n[2] / l];
    const w = Math.hypot(...e1),
      h = Math.hypot(...e2),
      map = uv || [[0, 0], [w, 0], [w, h], [0, h]],
      s = Array.isArray(shade) ? shade : [shade, shade, shade, shade],
      col = rgb(color),
      fx = [mat, q, seed & 255, sway],
      at = this.p.length / 3;
    [A, B, C, D].forEach((P, i) => this.vertex(P, normals ? this.turned(normals[i]) : n, col, map[i][0], map[i][1], s[i], fx));
    this.i.push(at, at + 1, at + 2, at, at + 2, at + 3);
    return this;
  }
  turned([x, y, z]) {
    const m = this.m;
    return [m[0] * x + m[3] * y + m[6] * z, m[1] * x + m[4] * y + m[7] * z, m[2] * x + m[5] * y + m[8] * z];
  }
  tri(a, b, c, color, o = {}) {
    const uv = o.uv ? [o.uv[0], o.uv[1], o.uv[2], o.uv[2]] : null,
      shade = Array.isArray(o.shade) ? [o.shade[0], o.shade[1], o.shade[2], o.shade[2]] : o.shade;
    return this.quad(a, b, c, c, color, { ...o, uv, shade });
  }
  /** A box standing on y, x and z in its middle. bare: sides to leave out ("d" down, "u" up, "f", "b", "l", "r"). */
  box(x, y, z, w, h, d, color, { bare = "d", low = 1, top = null, ...o } = {}) {
    const [x0, x1, y0, y1, z0, z1] = [x - w / 2, x + w / 2, y, y + h, z - d / 2, z + d / 2],
      s = { ...o, shade: [low, low, 1, 1] };
    if (!bare.includes("f")) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], color, s);
    if (!bare.includes("r")) this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], color, s);
    if (!bare.includes("b")) this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], color, s);
    if (!bare.includes("l")) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], color, s);
    if (!bare.includes("u")) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], top || color, o);
    if (!bare.includes("d")) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], color, { ...o, shade: 0.55 });
    return this;
  }
  /** A round post, chimney, silo or cone. */
  tube(x, y, z, r0, r1, h, n, color, { low = 1, cap = true, flat = false, from = 0, to = TAU, ...o } = {}) {
    const k = (r0 - r1) / (h || 1),
      len = Math.hypot(1, k),
      at = (i, r, up) => {
        const a = from + ((to - from) * i) / n;
        return [x + Math.sin(a) * r, y + up, z + Math.cos(a) * r];
      },
      nor = (i) => {
        const a = from + ((to - from) * i) / n;
        return [Math.sin(a) / len, k / len, Math.cos(a) / len];
      },
      turn = ((r0 + r1) / 2) * (to - from);
    for (let i = 0; i < n; i++) {
      this.quad(at(i, r0, 0), at(i + 1, r0, 0), at(i + 1, r1, h), at(i, r1, h), color, {
        ...o,
        shade: [low, low, 1, 1],
        normals: flat ? null : [nor(i), nor(i + 1), nor(i + 1), nor(i)],
        uv: [[(turn * i) / n, 0], [(turn * (i + 1)) / n, 0], [(turn * (i + 1)) / n, h], [(turn * i) / n, h]],
      });
      if (cap && r1 > 0.02) this.tri([x, y + h, z], at(i, r1, h), at(i + 1, r1, h), color, o);
    }
    return this;
  }
  /** Half a ball or more: domes, tree tops, heads. `tall` squeezes it. */
  dome(x, y, z, r, color, { n = 12, rings = 5, tall = 1, whole = false, ...o } = {}) {
    const from = whole ? -Math.PI / 2 : 0,
      at = (i, j) => {
        const a = (TAU * i) / n,
          b = from + ((Math.PI / 2 - from) * j) / rings;
        return [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)];
      },
      put = (q) => [x + q[0] * r, y + q[1] * r * tall, z + q[2] * r],
      nor = (q) => {
        const v = [q[0], q[1] / tall, q[2]],
          l = Math.hypot(...v);
        return [v[0] / l, v[1] / l, v[2] / l];
      };
    for (let j = 0; j < rings; j++)
      for (let i = 0; i < n; i++) {
        const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
        this.quad(put(q[0]), put(q[1]), put(q[2]), put(q[3]), color, { ...o, normals: q.map(nor) });
      }
    return this;
  }
  /** A stick from one point to another. */
  bar(a, b, thick, color, o = {}) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      l = Math.hypot(...d) || 1,
      u = d.map((v) => v / l),
      side = Math.abs(u[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0],
      p = [u[1] * side[2] - u[2] * side[1], u[2] * side[0] - u[0] * side[2], u[0] * side[1] - u[1] * side[0]],
      pl = Math.hypot(...p),
      P = p.map((v) => (v / pl) * thick * 0.5),
      Q = [u[1] * P[2] - u[2] * P[1], u[2] * P[0] - u[0] * P[2], u[0] * P[1] - u[1] * P[0]],
      c = (e, s, t) => [e[0] + P[0] * s + Q[0] * t, e[1] + P[1] * s + Q[1] * t, e[2] + P[2] * s + Q[2] * t];
    const ring = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let i = 0; i < 4; i++) {
      const [s, t] = ring[i],
        [S, T] = ring[(i + 1) % 4];
      this.quad(c(a, s, t), c(a, S, T), c(b, S, T), c(b, s, t), color, o);
    }
    return this.quad(c(b, -1, -1), c(b, 1, -1), c(b, 1, 1), c(b, -1, 1), color, o);
  }

  /* ---- walls and what is in them ---- */
  /** Steps in front of one side of a building of w by d: x along the wall, y up, z out of it. */
  face(w, d, side, draw) {
    const q = Math.PI / 2;
    if (side === "front") this.push(-w / 2, 0, d / 2, 0);
    else if (side === "right") this.push(w / 2, 0, d / 2, q);
    else if (side === "left") this.push(-w / 2, 0, -d / 2, -q);
    else this.push(w / 2, 0, -d / 2, Math.PI);
    draw(this, side === "front" || side === "back" ? w : d);
    return this.pop();
  }
  /** Four walls with stone under them where the ground falls away; `from`: an upper floor, no stone. */
  walls(w, d, h, color, { mat = MAT.plaster, deep = 3, plinth = "#9b8d77", foot = 0.35, sides = ["front", "right", "back", "left"], from = null } = {}) {
    for (const side of sides)
      this.face(w, d, side, (_, long) => {
        const o = { mat, q: Math.min(255, h * 10) };
        if (from !== null) {
          this.quad([0, from, 0], [long, from, 0], [long, h, 0], [0, h, 0], color, { ...o, uv: [[0, from], [long, from], [long, h], [0, h]] });
          return;
        }
        this.quad([0, foot, 0], [long, foot, 0], [long, h, 0], [0, h, 0], color, { ...o, uv: [[0, foot], [long, foot], [long, h], [0, h]] });
        this.quad([-0.06, -deep, 0.07], [long + 0.06, -deep, 0.07], [long + 0.06, foot, 0.07], [-0.06, foot, 0.07], plinth, { mat: MAT.stone, shade: [0.6, 0.6, 1, 1], uv: [[0, -deep], [long, -deep], [long, foot], [0, foot]] });
        this.quad([-0.06, foot, 0.07], [long + 0.06, foot, 0.07], [long, foot, 0], [0, foot, 0], plinth, { mat: MAT.stone });
      });
    return this;
  }
  /** Fills the triangle under a gable roof on one side. */
  gable(w, d, h, rise, side, color, mat = MAT.plaster) {
    return this.face(w, d, side, (_, long) => this.tri([0, h, 0], [long, h, 0], [long / 2, h + rise, 0], color, { mat, q: 255, uv: [[0, h], [long, h], [long / 2, h + rise]] }));
  }
  /**
   * A window: glass a hand deep, a sill, shutters if there are any.
   * kind: 0 two wings with a small light above, 1 many small panes, 2 a shop, 3 an office.
   */
  window(x, y, w, h, { kind = 0, seed = 0, frame = "#f4efe3", sill = "#e6dcc8", shutter = null, open = true, jamb = false } = {}) {
    this.quad([x, y, 0.03], [x + w, y, 0.03], [x + w, y + h, 0.03], [x, y + h, 0.03], frame, { mat: MAT.glass, q: kind, seed, uv: [[0, 0], [1, 0], [1, 1], [0, 1]] });
    // The reveal: four thin sides that catch the light and throw a line of shade.
    const o = { mat: MAT.plain };
    if (sill) this.box(x + w / 2, y - 0.13, 0.12, w + 0.24, 0.12, 0.24, sill, { ...o, bare: "b" });
    this.box(x + w / 2, y + h, 0.08, w + 0.16, 0.1, 0.16, sill || frame, { ...o, bare: "b" });
    // Jambs stand out of the wall, so that the glass lies back in its own shade.
    if (jamb) for (const s of [x - 0.05, x + w + 0.05]) this.box(s, y, 0.075, 0.1, h, 0.15, sill || frame, { ...o, bare: "bdu" });
    if (shutter)
      for (const side of [-1, 1]) {
        const sw = w * 0.46;
        if (open) this.box(side < 0 ? x - sw / 2 - 0.05 : x + w + sw / 2 + 0.05, y, 0.06, sw, h, 0.07, shutter, { mat: MAT.wood, q: 1, bare: "bd" });
      }
    return this;
  }
  door(x, w, h, color, { frame = "#efe6d2", step = true, lamp = false } = {}) {
    this.quad([x, 0, 0.05], [x + w, 0, 0.05], [x + w, h, 0.05], [x, h, 0.05], color, { mat: MAT.wood, q: 2, uv: [[0, 0], [w, 0], [w, h], [0, h]] });
    for (const s of [x - 0.08, x + w + 0.08]) this.box(s, 0, 0.06, 0.16, h + 0.14, 0.14, frame, { bare: "bd" });
    this.box(x + w / 2, h, 0.06, w + 0.32, 0.16, 0.16, frame, { bare: "b" });
    if (step) this.box(x + w / 2, -0.9, 0.55, w + 0.7, 1, 1.1, "#b9ad97", { mat: MAT.stone, bare: "bd" });
    if (lamp) this.box(x + w / 2, h + 0.42, 0.16, 0.2, 0.24, 0.2, "#ffd58a", { mat: MAT.lamp, bare: "b" });
    return this;
  }
  /** A board with a line of text; `cell` is its place on the sheet of signs. */
  sign(x, y, w, h, cell, { z = 0.12, color = "#ffffff", deep = 0.12, edge = "#5a5147" } = {}) {
    if (deep) this.box(x + w / 2, y, z - deep / 2 - 0.005, w + 0.08, h + 0.06, deep, edge, { bare: "" });
    return this.quad([x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z], color, { mat: MAT.sign, uv: [[cell.u0, cell.v0], [cell.u1, cell.v0], [cell.u1, cell.v1], [cell.u0, cell.v1]] });
  }

  /* ---- roofs ---- */
  /** Tiles over w by d, eaves at h. hip 0: two gables; 1: four slopes. */
  roof(w, d, h, rise, color, { over = 0.6, hip = 1, mat = MAT.tile, thick = 0.16, soffit = "#c9b89a", ridge = null } = {}) {
    const W = w / 2 + over,
      D = d / 2 + over,
      R = hip ? Math.max(0.4, W - D * 0.86 * hip) : W,
      H = h + rise,
      drop = (rise / D) * over * 0.5,
      e = h - drop,
      len = Math.hypot(D, H - e),
      hipLen = Math.hypot(W - R, H - e);
    const front = (s) => {
      const f = (x, y, z) => [s * x, y, s * z];
      this.quad(f(-W, e, D), f(W, e, D), f(R, H, 0), f(-R, H, 0), color, { mat, uv: [[-W, 0], [W, 0], [R, len], [-R, len]] });
      if (hip) this.tri(f(W, e, D), f(W, e, -D), f(R, H, 0), color, { mat, uv: [[-D, 0], [D, 0], [0, hipLen]] });
    };
    front(1);
    front(-1);
    // The edge of the roof and the shade below it.
    const lip = (a, b) => this.quad([a[0], e - thick, a[1]], [b[0], e - thick, b[1]], [b[0], e, b[1]], [a[0], e, a[1]], blend(color, "#2a1c16", 0.35), { shade: 0.9 });
    lip([-W, D], [W, D]);
    lip([W, -D], [-W, -D]);
    if (hip) {
      lip([W, D], [W, -D]);
      lip([-W, -D], [-W, D]);
    } else
      for (const s of [1, -1]) {
        const g = (z, y) => [s * W, y, s * z];
        this.quad(g(D, e - thick), g(0, H - thick), g(0, H), g(D, e), soffit);
        this.quad(g(0, H - thick), g(-D, e - thick), g(-D, e), g(0, H), soffit);
      }
    this.quad([-W, e - thick, -D], [W, e - thick, -D], [W, e - thick, D], [-W, e - thick, D], soffit, { shade: 0.5 });
    // Ridge tiles.
    const cap = ridge || blend(color, "#ffd9b8", 0.22);
    this.bar([-R, H + 0.02, 0], [R, H + 0.02, 0], 0.26, cap);
    if (hip) for (const sx of [-1, 1]) for (const sz of [-1, 1]) this.bar([sx * W, e + 0.02, sz * D], [sx * R, H + 0.02, 0], 0.2, cap);
    return this;
  }
  /** A flat concrete roof with its edge. */
  slab(w, d, h, color, { over = 0.35, thick = 0.42, lip = 0.28 } = {}) {
    this.box(0, h, 0, w + over * 2, thick, d + over * 2, color, { mat: MAT.concrete, bare: "" });
    if (lip) {
      const [W, D] = [w / 2 + over - 0.1, d / 2 + over - 0.1];
      for (const s of [-1, 1]) {
        this.box(0, h + thick, s * D, w + over * 2, lip, 0.2, color, { mat: MAT.concrete });
        this.box(s * W, h + thick, 0, 0.2, lip, d + over * 2 - 0.4, color, { mat: MAT.concrete });
      }
    }
    return this;
  }
  chimney(x, y, z, tall, { size = 0.7, color = "#cbbba0" } = {}) {
    this.box(x, y, z, size, tall, size, color, { mat: MAT.brick, bare: "d" });
    this.box(x, y + tall, z, size + 0.26, 0.16, size + 0.26, "#8d8272", { bare: "" });
    for (const s of [-0.18, 0.18]) this.tube(x + s * size * 1.2, y + tall + 0.16, z, 0.13, 0.1, 0.34, 6, "#b5624a", { cap: true });
    return this;
  }
  get size() {
    return this.p.length / 3;
  }
  /** Ready for the card. */
  parts() {
    return {
      parts: [
        { place: PLACE.aPos, data: new Float32Array(this.p), size: 3 },
        { place: PLACE.aNor, data: new Int8Array(pack4(this.n, 127)), size: 4, norm: true },
        { place: PLACE.aCol, data: new Uint8Array(this.c.map((v) => Math.max(0, Math.min(255, Math.round(v))))), size: 4, norm: true },
        { place: PLACE.aUv, data: new Float32Array(this.t), size: 2 },
        { place: PLACE.aFx, data: new Uint8Array(this.f), size: 4 },
        { place: PLACE.aObj, data: new Uint16Array(this.o), size: 1 },
      ],
      index: this.size > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i),
    };
  }
}
/** Threes to fours: the card likes them better. */
function pack4(list, k) {
  const out = new Array((list.length / 3) * 4).fill(0);
  for (let i = 0, j = 0; i < list.length; i += 3, j += 4) for (let q = 0; q < 3; q++) out[j + q] = Math.round(list[i + q] * k);
  return out;
}
