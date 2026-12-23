/** Miniatures of the 3D table, built from primitives in code. No downloaded models or textures. */
const RAD = Math.PI / 180;
const rgb = (hex) => [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255].map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));

/** Collects triangles with a colour, a night-light strength and the tile they stand on. */
export class Builder {
  constructor() {
    this.position = []; this.normal = []; this.color = []; this.extra = [];
    this.at(0, 0, 0);
  }
  at(x, y, z, turn = 0, scale = 1, tile = 0) {
    this.o = [x, y, z]; this.c = Math.cos(turn * RAD) * scale; this.s = Math.sin(turn * RAD) * scale; this.k = scale; this.tile = tile;
    return this;
  }
  vertex(p, n, c, glow) {
    const { o, c: C, s: S, k } = this;
    this.position.push(o[0] + p[0] * C + p[2] * S, o[1] + p[1] * k, o[2] - p[0] * S + p[2] * C);
    this.normal.push((n[0] * C + n[2] * S) / k, n[1], (-n[0] * S + n[2] * C) / k);
    this.color.push(c[0], c[1], c[2]);
    this.extra.push(this.tile, glow);
  }
  tri(a, b, c, color, glow = 0, normals) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const l = Math.hypot(...n) || 1;
    n = n.map((x) => x / l);
    [a, b, c].forEach((p, i) => this.vertex(p, normals ? normals[i] : n, color, glow));
    return this;
  }
  quad(a, b, c, d, color, glow = 0, normals) {
    this.tri(a, b, c, color, glow, normals && [normals[0], normals[1], normals[2]]);
    return this.tri(a, c, d, color, glow, normals && [normals[0], normals[2], normals[3]]);
  }
  /** Box standing on y; `top` narrows the upper face. */
  box(x, y, z, w, h, d, hex, { glow = 0, top = 1, turn = 0, roof } = {}) {
    const c = rgb(hex), r = roof == null ? c : rgb(roof), a = turn * RAD, ca = Math.cos(a), sa = Math.sin(a);
    const p = (sx, sy, sz) => {
      const k = sy ? top : 1, px = (sx * w * k) / 2, pz = (sz * d * k) / 2;
      return [x + px * ca + pz * sa, y + sy * h, z - px * sa + pz * ca];
    };
    const A = p(-1, 0, 1), B = p(1, 0, 1), C = p(1, 0, -1), D = p(-1, 0, -1), E = p(-1, 1, 1), F = p(1, 1, 1), G = p(1, 1, -1), H = p(-1, 1, -1);
    this.quad(A, B, F, E, c, glow).quad(B, C, G, F, c, glow).quad(C, D, H, G, c, glow).quad(D, A, E, H, c, glow);
    return this.quad(E, F, G, H, r, glow * 0.3);
  }
  /** Truncated cone; r1 = 0 gives a spire. */
  cyl(x, y, z, r0, r1, h, hex, { glow = 0, seg = 14, cap = true } = {}) {
    const c = rgb(hex), slope = (r0 - r1) / h, l = Math.hypot(1, slope);
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * Math.PI * 2, b = ((i + 1) / seg) * Math.PI * 2;
      const P = (t, r, yy) => [x + Math.cos(t) * r, yy, z + Math.sin(t) * r];
      const N = (t) => [Math.cos(t) / l, slope / l, Math.sin(t) / l];
      this.quad(P(b, r0, y), P(a, r0, y), P(a, r1, y + h), P(b, r1, y + h), c, glow, [N(b), N(a), N(a), N(b)]);
      if (cap && r1 > 0) this.tri([x, y + h, z], P(b, r1, y + h), P(a, r1, y + h), c, glow * 0.3);
    }
    return this;
  }
  dome(x, y, z, r, hex, { glow = 0, seg = 14, rows = 5, squash = 1, from = 0, to = Math.PI * 2 } = {}) {
    const c = rgb(hex), P = (t, v) => [Math.cos(t) * Math.cos(v), Math.sin(v), Math.sin(t) * Math.cos(v)];
    for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) {
      const a = from + ((to - from) * i) / seg, b = from + ((to - from) * (i + 1)) / seg, v = (j / rows) * (Math.PI / 2), w = ((j + 1) / rows) * (Math.PI / 2);
      const n = [P(b, v), P(a, v), P(a, w), P(b, w)];
      this.quad(...n.map((q) => [x + q[0] * r, y + q[1] * r * squash, z + q[2] * r]), c, glow, n);
    }
    return this;
  }
  /** Gable or hip roof over a w x d rectangle. */
  roof(x, y, z, w, h, d, hex, { ridge = 1, turn = 0 } = {}) {
    const c = rgb(hex), a = turn * RAD, ca = Math.cos(a), sa = Math.sin(a), t = ([px, py, pz]) => [x + px * ca + pz * sa, y + py, z - px * sa + pz * ca];
    const W = w / 2, D = d / 2, R = W * ridge;
    const [A, B, C, E, F, G] = [[-W, 0, D], [W, 0, D], [W, 0, -D], [-W, 0, -D], [-R, h, 0], [R, h, 0]].map(t);
    return this.quad(A, B, G, F, c).quad(C, E, F, G, c).tri(B, C, G, c).tri(E, A, F, c);
  }
  minaret(x, z, h, r = 0.2, hex = 0xf3efe6, y = 0) {
    this.cyl(x, y, z, r * 1.25, r, h * 0.62, hex, { seg: 8, glow: 0.55, cap: false }).cyl(x, y + h * 0.6, z, r * 1.9, r * 1.9, h * 0.035, hex, { seg: 8, glow: 0.7 });
    return this.cyl(x, y + h * 0.63, z, r * 0.95, r * 0.85, h * 0.17, hex, { seg: 8, glow: 0.55, cap: false }).cyl(x, y + h * 0.8, z, r * 1.15, 0, h * 0.2, 0x4f6672, { seg: 8 });
  }
  geometry(T) {
    const g = new T.BufferGeometry(), set = (n, a, k) => g.setAttribute(n, new T.BufferAttribute(new Float32Array(a), k));
    set("position", this.position, 3); set("normal", this.normal, 3); set("color", this.color, 3); set("aExtra", this.extra, 2);
    return g;
  }
}

const STONE = 0xe9e0cd, LEAD = 0x7d929b, SLATE = 0x4e6877, GLASS = 0x7fa6bd, TILE = 0xb9563c, GOLD = 0xd9a93f, WHITE = 0xf5f2ea;
function imperialMosque(b, { size = 5.4, wall = STONE, dome = LEAD, minarets = 4, tall = 8, big = 0.44 } = {}) {
  const s = size, h = s * 0.46;
  b.box(0, 0, 0, s * 1.06, 0.35, s * 1.5, 0xd8cfbb).box(0, 0.35, -s * 0.12, s, h, s, wall, { glow: 0.42 });
  b.box(0, 0.35, s * 0.62, s * 0.96, h * 0.55, s * 0.5, wall, { glow: 0.3, roof: dome });
  for (const [x, z] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) b.dome(x * s * 0.28, h + 0.35, -s * 0.12 + z * s * 0.28, s * 0.27, dome, { rows: 3, seg: 10, squash: 0.8, glow: 0.12 });
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.dome(x * s * 0.38, h + 0.3, -s * 0.12 + z * s * 0.38, s * 0.12, dome, { rows: 3, seg: 8, glow: 0.12 });
  b.cyl(0, h + 0.35, -s * 0.12, s * big * 0.72, s * big * 0.7, s * 0.15, wall, { seg: 16, glow: 0.7 }).dome(0, h + 0.35 + s * 0.15, -s * 0.12, s * big * 0.72, dome, { rows: 6, seg: 18, squash: 0.86, glow: 0.2 });
  b.cyl(0, h + 0.35 + s * 0.15 + s * big * 0.6, -s * 0.12, 0.07, 0.02, 0.9, GOLD, { seg: 6 });
  const spots = [[-0.56, -0.62, 1], [0.56, -0.62, 1], [-0.56, 0.4, 1], [0.56, 0.4, 1], [-0.52, 0.86, 0.78], [0.52, 0.86, 0.78]];
  for (const [x, z, k] of spots.slice(0, minarets)) b.minaret(x * s, z * s, tall * k, 0.2, wall, 0.2);
}
function towers(b, list) {
  for (const [x, z, w, h, hex, top = 1] of list) {
    b.box(x, 0, z, w, h, w * 0.9, hex, { glow: 0.62, top, roof: 0x5d6f78 });
    b.box(x, h, z, w * 0.42 * top, 0.45, w * 0.4 * top, 0x8b979c);
  }
}
function castle(b, r = 4.6, hill = 2.6) {
  b.cyl(0, 0, 0, r * 1.45, r * 0.95, hill, 0x8f9c66, { seg: 18 }).cyl(0, hill, 0, r * 0.95, r * 0.9, 0.25, 0xa8a578, { seg: 18 });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2, n = ((i + 1) / 9) * Math.PI * 2, R = r * 0.78, x = Math.cos(a) * R, z = Math.sin(a) * R, X = Math.cos(n) * R, Z = Math.sin(n) * R;
    b.box((x + X) / 2, hill + 0.2, (z + Z) / 2, Math.hypot(X - x, Z - z), 1.15, 0.4, 0xc9b591, { turn: -Math.atan2(Z - z, X - x) / RAD, glow: 0.4 });
    b.box(x, hill + 0.2, z, 0.85, 1.75, 0.85, 0xd3c09c, { glow: 0.5, turn: -a / RAD });
  }
  b.cyl(0, hill, 0, 0.09, 0.09, 4, 0xe8e8e8, { seg: 6 }).quad([0.08, hill + 3.9, 0], [0.08, hill + 2.9, 0], [1.7, hill + 2.95, 0.12], [1.7, hill + 3.85, 0.12], rgb(0xc5202b), 0.3).quad([1.7, hill + 3.85, 0.1], [1.7, hill + 2.95, 0.1], [0.08, hill + 2.9, -0.02], [0.08, hill + 3.9, -0.02], rgb(0xc5202b), 0.3);
}
function plane(b, x, z, turn = 0) {
  b.box(x, 0.22, z, 0.3, 0.3, 1.9, WHITE, { turn }).box(x, 0.3, z, 2, 0.07, 0.42, 0xd9dee0, { turn }).box(x, 0.45, z - 0.8, 0.08, 0.5, 0.3, 0xc5202b, { turn }).box(x, 0.42, z - 0.8, 0.8, 0.05, 0.22, 0xd9dee0, { turn });
}
/** Football ground: stands in club colours around a green pitch. w x d is the outer footprint. */
export function stadium(b, w, d, first, second) {
  const N = 28, W = w / 2, D = d / 2, h = Math.min(1.5, 0.5 + w * 0.2), a = rgb(first), c = rgb(second), wall = rgb(0xdfe2df), roof = rgb(0xf2f3f0);
  const P = (i, k, y) => { const t = (i / N) * Math.PI * 2, u = Math.cos(t), v = Math.sin(t), q = 1 / (Math.abs(u) ** 3.4 + Math.abs(v) ** 3.4) ** (1 / 3.4); return [u * q * W * k, y, v * q * D * k]; };
  for (let i = 0; i < N; i++) {
    const j = i + 1;
    b.quad(P(j, 1, 0), P(i, 1, 0), P(i, 1.03, h), P(j, 1.03, h), wall, 0.7).quad(P(j, 1.03, h), P(i, 1.03, h), P(i, 0.8, h * 1.12), P(j, 0.8, h * 1.12), roof, 0.5);
    b.quad(P(i, 0.62, 0.1), P(j, 0.62, 0.1), P(j, 0.97, h * 0.92), P(i, 0.97, h * 0.92), i % 4 < 2 ? a : c, 0.7);
    b.quad(P(i, 0.8, h * 1.12), P(i, 1.03, h), P(j, 1.03, h), P(j, 0.8, h * 1.12), roof, 0.5);
  }
  b.box(0, 0.02, 0, w * 0.64, 0.08, d * 0.6, 0x3f8f45, { glow: 0.9 }).box(0, 0.1, 0, 0.05, 0.012, d * 0.5, 0xf4f6f0, { glow: 0.9 });
  for (const s of [-1, 1]) b.box(s * w * 0.26, 0.1, 0, 0.04, 0.012, d * 0.5, 0xf4f6f0, { glow: 0.9 }).box(0, 0.1, s * d * 0.25, w * 0.52, 0.012, 0.04, 0xf4f6f0, { glow: 0.9 }).box(s * w * 0.21, 0.1, 0, 0.04, 0.012, d * 0.24, 0xf4f6f0, { glow: 0.9 });
}
/** Old city walls between two points: curtain, walk and square towers. */
export function rampart(b, pts, y) {
  let since = 1.2;
  for (let i = 1; i < pts.length; i++) {
    const [ax, az] = pts[i - 1], [bx, bz] = pts[i], l = Math.hypot(bx - ax, bz - az), turn = -Math.atan2(bz - az, bx - ax) / RAD;
    if (l < 0.05) continue;
    b.box((ax + bx) / 2, y, (az + bz) / 2, l + 0.12, 0.85, 0.34, 0xc3b08c, { turn, glow: 0.3 });
    for (let t = since; t < l; t += 1.9) { const k = t / l; b.box(ax + (bx - ax) * k, y, az + (bz - az) * k, 0.56, 1.35, 0.56, 0xcfbd98, { turn, glow: 0.4 }); since = t + 1.9 - l; }
    if (l < since) since -= l;
  }
}
export const LANDMARKS = {
  kizkulesi(b) {
    b.cyl(0, -1.2, 0, 2.7, 2.2, 1.9, 0x9c9a8c, { seg: 12 }).box(0.3, 0.7, 0, 2.5, 1.1, 1.8, WHITE, { glow: 0.6, roof: TILE }).box(-0.5, 0.7, 0, 1.05, 3.2, 1.05, WHITE, { glow: 0.7 });
    b.box(-0.5, 3.9, 0, 1.45, 0.22, 1.45, 0xd9d2c2).cyl(-0.5, 4.1, 0, 0.55, 0.52, 0.8, WHITE, { seg: 10, glow: 1 }).dome(-0.5, 4.9, 0, 0.6, SLATE, { rows: 3, seg: 10 }).cyl(-0.5, 5.4, 0, 0.05, 0.02, 1.4, 0xe0e0e0, { seg: 5 });
  },
  galata(b) {
    b.cyl(0, 0, 0, 1.75, 1.6, 0.5, 0xcdbfa4, { seg: 18 }).cyl(0, 0.5, 0, 1.4, 1.3, 5, 0xdccbab, { seg: 18, glow: 0.62 }).cyl(0, 5.5, 0, 1.62, 1.62, 0.3, 0xcdbfa4, { seg: 18 });
    b.cyl(0, 5.8, 0, 1.3, 1.25, 1.1, 0xdccbab, { seg: 18, glow: 0.95 }).cyl(0, 6.9, 0, 1.55, 0, 2.9, 0x55707e, { seg: 18 }).cyl(0, 9.6, 0, 0.06, 0.02, 1, GOLD, { seg: 5 });
  },
  ayasofya: (b) => imperialMosque(b, { size: 4, wall: 0xdaa58c, dome: 0x8b9aa0, minarets: 4, tall: 6, big: 0.5 }),
  sultanahmet: (b) => imperialMosque(b, { size: 4, wall: 0xe4e0d4, dome: 0x7b93a0, minarets: 6, tall: 6.8 }),
  suleymaniye: (b) => imperialMosque(b, { size: 4.1, wall: 0xe6dcc5, dome: 0x83949a, minarets: 4, tall: 6.8 }),
  camlicacami: (b) => imperialMosque(b, { size: 5.2, wall: 0xf4f1ea, dome: 0x9fb2ba, minarets: 6, tall: 8.4 }),
  kocatepe: (b) => imperialMosque(b, { size: 5, wall: 0xefe9dc, dome: 0x8fa0a6, minarets: 4, tall: 8.2 }),
  eyupcami: (b) => imperialMosque(b, { size: 3, wall: 0xefe6d2, dome: 0x8a999d, minarets: 2, tall: 5.2 }),
  yenicami: (b) => imperialMosque(b, { size: 2.8, wall: 0xe8dfcb, dome: 0x83949a, minarets: 2, tall: 5 }),
  fatihcami: (b) => imperialMosque(b, { size: 3.3, wall: 0xe8dfcb, dome: 0x83949a, minarets: 2, tall: 5.8 }),
  buyukcami: (b) => imperialMosque(b, { size: 3.8, wall: 0xf1ebdf, dome: 0x90a2a8, minarets: 4, tall: 6.6 }),
  tekcami: (b) => imperialMosque(b, { size: 2.7, wall: 0xe9decb, dome: 0x83949a, minarets: 1, tall: 5 }),
  yoros(b) {
    b.cyl(0, 0, 0, 2.6, 1.7, 0.9, 0x8f9c66, { seg: 14 });
    for (const [x, z] of [[-0.7, 0], [0.7, 0]]) b.cyl(x, 0.9, z, 0.5, 0.46, 2.1, 0xbfae8b, { seg: 9, glow: 0.4 });
    b.box(0, 0.9, 0, 1, 1.3, 0.3, 0xc9b996, { glow: 0.3 }).box(-1.5, 0.7, 0.4, 1.2, 0.8, 0.26, 0xc9b996, { turn: 24 }).box(1.5, 0.7, 0.4, 1.2, 0.7, 0.26, 0xc9b996, { turn: -24 });
  },
  istasyon(b) {
    b.box(0, 0, 0, 3.4, 1.05, 1.2, 0xe6d6b4, { glow: 0.55 }).roof(0, 1.05, 0, 3.6, 0.6, 1.4, 0x9c5a43, { ridge: 0.8 }).box(0, 0, 0.15, 0.95, 1.7, 1.3, 0xeadfc2, { glow: 0.7 }).roof(0, 1.7, 0.15, 1.05, 0.55, 1.4, 0x9c5a43, { ridge: 0.1 });
    b.box(0, 0.02, -1.15, 4.6, 0.05, 0.5, 0x6b6660).box(-0.6, 0.07, -1.15, 2.4, 0.42, 0.34, 0xf0f2f2, { glow: 0.8 }).box(-0.6, 0.2, -1.15, 2.44, 0.1, 0.36, 0xc5202b);
  },
  parasut(b) {
    for (const [x, z] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]]) b.box(x, 0, z, 0.16, 3.9, 0.16, 0xe6e1d4, { glow: 0.5 });
    for (const y of [1.2, 2.5]) b.box(0, y, 0, 1, 0.12, 1, 0xd9d2c0);
    b.box(0, 3.9, 0, 1.5, 0.16, 1.5, 0xd9d2c0).box(0, 4.06, 0, 1.1, 0.5, 1.1, 0xf1ece0, { glow: 0.9 }).cyl(0, 4.56, 0, 0.8, 0, 0.7, 0xb5432e, { seg: 8 });
  },
  topkapi(b) {
    b.box(0, 0, 0, 5, 0.16, 3.4, 0x8fa36c).box(0, 0.1, -1.35, 4.6, 0.75, 0.6, 0xe9dfc9, { glow: 0.45, roof: LEAD }).box(0, 0.1, 1.35, 4.6, 0.7, 0.6, 0xe9dfc9, { glow: 0.45, roof: LEAD });
    b.box(-2.1, 0.1, 0, 0.55, 0.85, 2.4, 0xe3d6ba, { glow: 0.45, roof: LEAD }).box(0.6, 0.1, 0, 0.5, 0.8, 2.4, 0xe3d6ba, { glow: 0.45, roof: LEAD });
    for (let i = 0; i < 8; i++) b.dome(-1.95 + i * 0.56, 0.84, 1.35, 0.24, LEAD, { rows: 2, seg: 8 }).cyl(-1.95 + i * 0.56, 0.86, 1.35, 0.05, 0.05, 0.5, 0xd9cfb8, { seg: 5 });
    b.dome(1.8, 0.85, -1.3, 0.36, LEAD, { rows: 3, seg: 10 }).box(0.2, 0.1, -0.7, 0.62, 2.7, 0.62, 0xefe7d4, { glow: 0.7 }).box(0.2, 2.8, -0.7, 0.5, 0.45, 0.5, 0xefe7d4, { glow: 1 }).cyl(0.2, 3.25, -0.7, 0.42, 0, 1.3, SLATE, { seg: 8 });
    for (const x of [-2.35, -1.55]) b.cyl(x, 0.1, 0, 0.3, 0.28, 1.3, 0xd8ccb2, { seg: 8, glow: 0.5 }).cyl(x, 1.4, 0, 0.36, 0, 0.9, SLATE, { seg: 8 });
  },
  kapalicarsi(b) {
    b.box(0, 0, 0, 3.7, 0.72, 2.7, 0xd9b48a, { glow: 0.5, roof: 0xa9694f });
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) b.dome(-1.5 + i * 0.6, 0.7, -0.98 + j * 0.65, 0.23, 0x8f9da1, { rows: 2, seg: 7 });
  },
  kemer(b) {
    b.box(0, 2.15, 0, 10.4, 0.36, 0.62, 0xcdbd9c, { glow: 0.3 }).box(0, 1.05, 0, 8.8, 0.2, 0.7, 0xc4b391);
    for (let i = 0; i <= 14; i++) b.box(-5.1 + i * (10.2 / 14), 0, 0, 0.27, i > 0 && i < 14 ? 2.2 : 1.2, 0.58, 0xc9b996, { glow: 0.3 });
    for (let i = 0; i < 14; i++) b.box(-4.74 + i * (10.2 / 14), 1.9, 0, 0.5, 0.26, 0.56, 0xc9b996).box(-4.74 + i * (10.2 / 14), 0.86, 0, 0.5, 0.2, 0.56, 0xbfae8b);
  },
  yedikule(b) {
    const n = 7, R = 1.75, at = (i) => { const a = (i / n) * Math.PI * 2 + 0.3; return [Math.cos(a) * R, Math.sin(a) * R]; };
    b.cyl(0, 0, 0, 1.7, 1.7, 0.08, 0x8fa36c, { seg: 18 });
    for (let i = 0; i < n; i++) {
      const [x, z] = at(i), [X, Z] = at(i + 1);
      b.cyl(x, 0, z, 0.46, 0.43, 2, 0xc3b291, { seg: 9, glow: 0.45 }).cyl(x, 2, z, 0.52, 0.52, 0.18, 0xb3a17f, { seg: 9 });
      b.box((x + X) / 2, 0, (z + Z) / 2, Math.hypot(X - x, Z - z), 1.15, 0.26, 0xc9b996, { turn: -Math.atan2(Z - z, X - x) / RAD, glow: 0.35 });
    }
  },
  dolmabahce(b) {
    b.box(0, 0, 0.75, 8.2, 0.14, 0.7, 0xe7e1d2).box(0, 0.1, -0.1, 7.2, 1.05, 1.05, 0xf3efe4, { glow: 0.6, roof: 0x8d9ca2 }).box(0, 0.1, -0.1, 1.9, 1.75, 1.5, 0xf6f2e8, { glow: 0.75 }).roof(0, 1.85, -0.1, 2, 0.45, 1.6, 0x7f9199, { ridge: 0.4 });
    for (let i = 0; i < 15; i++) if (Math.abs(i - 7) > 1) b.box(-3.4 + i * 0.486, 0.1, 0.46, 0.13, 1.08, 0.12, 0xffffff, { glow: 0.8 });
    for (const x of [-3.5, 3.5]) b.box(x, 0.1, -0.1, 0.7, 1.35, 1.2, 0xf6f2e8, { glow: 0.65, roof: 0x7f9199 });
    b.box(-4.6, 0, 0, 0.42, 2.3, 0.42, 0xf3efe4, { glow: 0.8 }).box(-4.6, 2.3, 0, 0.3, 0.6, 0.3, 0xf6f2e8, { glow: 1 }).cyl(-4.6, 2.9, 0, 0.2, 0, 0.55, GOLD, { seg: 6 });
  },
  ortakoy(b) {
    b.box(0, 0, 0.1, 2.6, 0.14, 2.5, 0xddd5c3).box(0, 0.14, 0, 1.4, 1.35, 1.4, 0xf1e8d6, { glow: 0.8 }).cyl(0, 1.49, 0, 0.66, 0.64, 0.2, 0xf1e8d6, { seg: 14, glow: 0.8 }).dome(0, 1.69, 0, 0.66, 0x90a0a5, { rows: 4, seg: 14, glow: 0.15 });
    for (const x of [-0.72, 0.72]) b.minaret(x, -0.75, 4.2, 0.13, 0xf6f0e2, 0.14);
  },
  taksim(b) {
    b.cyl(0, 0, 0, 1.55, 1.5, 0.1, 0xcfc8b8, { seg: 22 }).cyl(0, 0.1, 0, 0.62, 0.56, 0.2, 0xe5ddca, { seg: 14 }).box(0, 0.3, 0, 0.5, 1.05, 0.5, 0xd8b7a6, { glow: 0.6 }).box(0, 1.35, 0, 0.62, 0.14, 0.62, 0xe5ddca).cyl(0, 1.49, 0, 0.09, 0.05, 0.5, 0x5b5148, { seg: 6 });
    b.box(2.7, 0, -0.2, 1.1, 1.5, 2.5, 0xdfe4e4, { glow: 0.8, roof: 0x9aa5a8 }).dome(2.25, 0.35, -0.2, 0.5, 0xb8281f, { rows: 4, seg: 12, glow: 0.8 });
  },
  anadoluhisari(b) {
    b.box(0, 0, 0, 1.05, 2.5, 1.05, 0xc2b08d, { glow: 0.5 }).box(0, 2.5, 0, 1.18, 0.22, 1.18, 0xb09d7a);
    for (const [x, z] of [[-0.95, 0.75], [0.95, 0.75], [0, -1.05]]) b.cyl(x, 0, z, 0.34, 0.31, 1.35, 0xc9b996, { seg: 8, glow: 0.4 });
    b.box(0, 0, 0.8, 1.9, 0.75, 0.2, 0xc9b996, { glow: 0.3 });
  },
  selimiye(b) {
    for (const [x, z, w, d] of [[0, -1.15, 3.4, 0.5], [0, 1.15, 3.4, 0.5], [-1.55, 0, 0.5, 2.4], [1.55, 0, 0.5, 2.4]]) b.box(x, 0, z, w, 0.95, d, 0xe9d9ae, { glow: 0.55, roof: 0xa85f45 });
    for (const x of [-1.6, 1.6]) for (const z of [-1.2, 1.2]) b.box(x, 0, z, 0.56, 1.95, 0.56, 0xefe0b9, { glow: 0.7 }).cyl(x, 1.95, z, 0.36, 0, 0.75, 0x5c6b70, { seg: 6 });
  },
  beylerbeyi(b) {
    b.box(0, 0, 0.75, 3.6, 0.12, 0.6, 0xe7e1d2).box(0, 0.1, 0, 2.4, 1.05, 1.15, 0xf5f1e6, { glow: 0.65 }).roof(0, 1.15, 0, 2.6, 0.5, 1.3, 0x83949b, { ridge: 0.5 });
    for (const x of [-1.75, 1.75]) b.box(x, 0.1, 0.6, 0.42, 0.55, 0.42, 0xf5f1e6, { glow: 0.7 }).cyl(x, 0.65, 0.6, 0.34, 0, 0.6, 0x83949b, { seg: 8 });
  },
  /** Control tower and parked aircraft; the terminal itself is raised from its real outline. */
  terminal(b) {
    b.cyl(0, 0, -2.6, 0.42, 0.34, 3.1, 0xf0ede4, { seg: 10, glow: 0.4 }).cyl(0, 3.1, -2.6, 0.5, 0.82, 0.62, 0x7fa0ae, { seg: 10, glow: 1, cap: false }).cyl(0, 3.72, -2.6, 0.84, 0.7, 0.16, 0xe9e6dc, { seg: 10 });
    for (const [x, z, t] of [[-3.2, 3, 0], [0.2, 3.3, 0], [3.5, 3, 0]]) plane(b, x, z, t);
  },
  kulliye(b) {
    b.box(0, 0, 0.6, 9, 0.16, 6, 0xcfc7b3).box(0, 0.16, -0.4, 6.6, 1.75, 1.7, 0xe9e1cd, { glow: 0.55 }).box(0, 1.91, -0.4, 7, 0.22, 2.1, 0xb7a988).box(0, 0.16, 0.35, 2.4, 2.2, 1.7, 0xf0e9d8, { glow: 0.7, roof: 0xb7a988 });
    for (let i = 0; i < 12; i++) b.box(-3.1 + i * 0.564, 0.16, 0.6, 0.16, 1.75, 0.16, 0xf6f1e3, { glow: 0.7 });
    for (const x of [-3.9, 3.9]) b.box(x, 0.16, 0.7, 1.1, 1.2, 3.4, 0xe9e1cd, { glow: 0.5, roof: 0xb7a988 });
    b.box(-3.6, 0, 3.9, 0.9, 0.7, 0.9, 0xe9e1cd, { glow: 0.5 }).dome(-3.6, 0.7, 3.9, 0.5, LEAD, { rows: 3, seg: 10 }).minaret(-2.9, 4.2, 2.9, 0.1, 0xf6f1e3);
  },
  /** Fairground wheel of the big city parks. */
  donmedolap(b) {
    const R = 2, c = rgb(0xe9ecec);
    for (const z of [-0.28, 0.28]) for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2, n = ((i + 1) / 16) * Math.PI * 2, P = (t, r) => [Math.cos(t) * r, 2.5 + Math.sin(t) * r, z];
      b.quad(P(a, R - 0.07), P(a, R + 0.07), P(n, R + 0.07), P(n, R - 0.07), c, 1.4).quad(P(n, R - 0.07), P(n, R + 0.07), P(a, R + 0.07), P(a, R - 0.07), c, 1.4);
      if (i % 2 === 0) b.quad([0, 2.46, z], [0, 2.54, z], P(a + 0.02, R), P(a - 0.02, R), c, 1).quad(P(a - 0.02, R), P(a + 0.02, R), [0, 2.54, z], [0, 2.46, z], c, 1);
    }
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2; b.box(Math.cos(a) * R, 2.26 + Math.sin(a) * R, 0, 0.36, 0.38, 0.4, [0xc5302a, 0xe5a92c, 0x2f66a3, 0x2f8a5b][i % 4], { glow: 1.2 }); }
    for (const x of [-0.9, 0.9]) b.box(x * 0.62, 0, 0, 0.14, 2.6, 0.7, 0xb9c1c3, { top: 0.6 });
    b.box(0, 0, 0, 2.6, 0.14, 1.4, 0xcfc8b8);
  },
  /** Container port: gantry cranes over stacked boxes. */
  liman(b) {
    b.box(0, 0, 0, 7.6, 0.12, 2.8, 0xb9b8ae);
    const hues = [0xb5432e, 0x2f66a3, 0x3f7d5a, 0xd9a02c, 0x8a8f92];
    for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) b.box(-3.1 + i * 0.76, 0.12, -0.95 + j * 0.42, 0.68, 0.26 * (1 + ((i * 7 + j * 3) % 3)), 0.32, hues[(i * 3 + j) % 5]);
    for (const x of [-2.4, 0.2, 2.8]) {
      for (const [u, v] of [[-0.4, 0.2], [0.4, 0.2], [-0.4, 1.05], [0.4, 1.05]]) b.box(x + u, 0.1, v, 0.12, 2.2, 0.12, 0xc9472f, { glow: 0.5 });
      b.box(x, 2.3, 1.1, 0.34, 0.2, 3.6, 0xc9472f, { glow: 0.6 }).box(x, 2.5, 0.6, 0.12, 0.9, 0.12, 0xc9472f, { glow: 0.6 });
    }
  },
  fener(b) {
    b.cyl(0, 0, 0, 0.9, 0.8, 0.2, 0xb9b3a2, { seg: 12 }).cyl(0, 0.2, 0, 0.5, 0.36, 2.6, 0xf6f3ea, { seg: 12, glow: 0.7 }).cyl(0, 2.8, 0, 0.5, 0.5, 0.12, 0x4a565b, { seg: 12 }).cyl(0, 2.92, 0, 0.28, 0.28, 0.5, 0xffedb0, { seg: 10, glow: 3 }).cyl(0, 3.42, 0, 0.36, 0, 0.45, 0xb5302a, { seg: 10 });
  },
  agora(b) {
    b.box(0, 0, 0, 3.6, 0.12, 2.2, 0xb7a988);
    for (let i = 0; i < 7; i++) b.cyl(-1.5 + i * 0.5, 0.12, -0.8, 0.12, 0.1, 1.1 + ((i * 5) % 3) * 0.12, 0xe6dcc4, { seg: 8, glow: 0.5 });
    b.box(-0.75, 1.3, -0.8, 1.7, 0.16, 0.26, 0xe6dcc4).box(0.6, 0.12, 0.5, 1.6, 0.3, 0.3, 0xcdbf9f).box(-1, 0.12, 0.6, 0.3, 0.35, 0.9, 0xcdbf9f);
  },
  anit(b) {
    b.cyl(0, 0, 0, 1.3, 1.25, 0.12, 0xcfc8b8, { seg: 20 }).box(0, 0.12, 0, 0.8, 0.5, 0.8, 0xe5ddca).box(0, 0.62, 0, 0.42, 2, 0.42, 0xd9d2c0, { top: 0.6, glow: 0.6 }).cyl(0, 2.62, 0, 0.2, 0.05, 0.6, 0x5d6b52, { seg: 6 });
  },

  haydarpasa(b) {
    b.box(0, 0, 0, 7.2, 2.7, 1.7, 0xdfc79d, { glow: 0.5 }).roof(0, 2.7, 0, 7.4, 1.7, 1.9, 0x4c5b60, { ridge: 0.86 }).box(-2.9, 0, 1.9, 1.5, 2.6, 2.4, 0xdfc79d, { glow: 0.45 }).roof(-2.9, 2.6, 1.9, 1.6, 1.4, 2.5, 0x4c5b60, { ridge: 0.4 });
    for (const x of [-3.5, 3.5]) b.cyl(x, 0, -0.7, 0.75, 0.72, 3.5, 0xe6d1aa, { seg: 12, glow: 0.6 }).cyl(x, 3.5, -0.7, 0.92, 0, 2.2, 0x3f4e55, { seg: 12 });
  },
  camlica(b) {
    b.cyl(0, 0, 0, 2.6, 2.2, 0.7, 0xc9cfcb, { seg: 20 }).cyl(0, 0.7, 0, 0.9, 0.75, 9, 0xe9eeee, { seg: 14, glow: 0.4 });
    b.cyl(0, 9, 0, 0.8, 1.75, 1.7, 0xf2f5f5, { seg: 16, glow: 0.85, cap: false }).cyl(0, 10.7, 0, 1.75, 1.35, 2.7, 0xcfdde3, { seg: 16, glow: 0.95, cap: false }).cyl(0, 13.4, 0, 1.35, 0.6, 2, 0xf2f5f5, { seg: 16, glow: 0.7 }).cyl(0, 15.4, 0, 0.3, 0.06, 6, 0xd84b3c, { seg: 8, glow: 0.8 });
  },
  levent: (b) => towers(b, [[-3.4, 1, 2.6, 13.5, 0x86aabd], [0.4, -2.2, 2.3, 16.5, 0x9db8c4, 0.86], [3.4, 0.8, 2.5, 11.5, 0x6f96ab], [0.2, 2.6, 2, 9, 0xb7c7cb], [-3.2, -3, 2, 8, 0xa9bcc2]]),
  maslak: (b) => towers(b, [[-2.6, 0.6, 2.4, 11.5, 0x7ea2b5], [1.2, -1.8, 2.2, 14, 0x9ab5c1, 0.88], [3, 2, 2.1, 9.5, 0xb3c4c8], [-0.6, 3, 1.9, 7.5, 0x8eabb7]]),
  atasehirkule: (b) => towers(b, [[-3.2, 0, 2.4, 12, 0x88a9b9], [0.2, -2.4, 2.4, 15, 0xa3bcc6, 0.84], [3.4, 0.4, 2.3, 11, 0x7399ab], [0, 2.6, 2.1, 8.5, 0xb9c8ca]]),
  sogutozu: (b) => towers(b, [[-3, 0.6, 2.4, 11, 0x8fafbd], [0.4, -2, 2.3, 13.5, 0xa9c0c8, 0.86], [3.4, 1, 2.2, 9, 0x7a9eb0], [0.2, 2.8, 2, 7, 0xbccacb]]),
  folkart: (b) => towers(b, [[-1.6, 0, 2.3, 16, 0x9fbac5, 0.94], [1.8, 0.6, 2.3, 16, 0x9fbac5, 0.94], [-4.4, 2, 2, 9, 0x7fa1b2], [4.6, -1.6, 2.1, 10.5, 0xb5c6c9]]),
  rumelihisari(b) {
    for (const [x, z, r, h] of [[-2.6, -1.4, 0.95, 3.6], [2.4, -1.8, 1, 3.9], [0.2, 1.9, 0.9, 3.2]]) b.cyl(x, 0, z, r, r * 0.92, h, 0xb9a988, { seg: 12, glow: 0.5 }).cyl(x, h, z, r * 1.06, r * 1.06, 0.3, 0xa8987a, { seg: 12 });
    b.box(-0.1, 0, -1.6, 4.4, 1.6, 0.4, 0xc2b392, { turn: 4, glow: 0.35 }).box(-1.25, 0, 0.35, 3.5, 1.5, 0.4, 0xc2b392, { turn: -52, glow: 0.35 }).box(1.35, 0, 0.1, 3.9, 1.5, 0.4, 0xc2b392, { turn: 60, glow: 0.35 });
  },
  anitkabir(b) {
    b.box(0, 0, 0, 19, 0.5, 14, 0xd9cda9).box(0, 0.5, 5.2, 10, 0.05, 5.4, 0xc7b98f);
    b.box(0, 0.5, -2.6, 11.4, 0.5, 7.4, 0xe2d7b6).box(0, 1, -2.6, 10.2, 0.45, 6.4, 0xe8dec0).box(0, 1.45, -2.6, 7.2, 3.1, 3.6, 0xdccfa8, { glow: 0.6 });
    for (let i = 0; i < 9; i++) for (const z of [-5.1, -0.1]) b.box(-4.4 + i * 1.1, 1.45, z, 0.42, 3.1, 0.42, 0xefe5c8, { glow: 0.75 });
    for (let i = 1; i < 5; i++) for (const x of [-4.4, 4.4]) b.box(x, 1.45, -5.1 + i, 0.42, 3.1, 0.42, 0xefe5c8, { glow: 0.75 });
    b.box(0, 4.55, -2.6, 9.9, 0.62, 6, 0xe4d8b4, { glow: 0.45 }).box(0, 5.17, -2.6, 7.4, 0.75, 3.9, 0xd7c89e);
    for (const x of [-8.3, 8.3]) for (const z of [-5.6, 5.6]) b.box(x, 0.5, z, 1.7, 1.7, 1.7, 0xdccfa8, { glow: 0.4 }).roof(x, 2.2, z, 1.9, 0.9, 1.9, 0xb7a679, { ridge: 0 });
    b.cyl(6.6, 0.5, 4.6, 0.1, 0.08, 6.6, 0xf0f0f0, { seg: 6 }).quad([6.7, 7, 4.6], [6.7, 5.6, 4.6], [9.1, 5.7, 4.75], [9.1, 6.95, 4.75], rgb(0xc5202b), 0.35).quad([9.1, 6.95, 4.72], [9.1, 5.7, 4.72], [6.7, 5.6, 4.57], [6.7, 7, 4.57], rgb(0xc5202b), 0.35);
  },
  atakule(b) {
    b.box(0, 0, 0.6, 5, 1.7, 4, 0xd3d8d6, { glow: 0.55, roof: 0xb4bdbc }).cyl(0, 0, 0, 0.8, 0.62, 10.5, 0xe6e3da, { seg: 14, glow: 0.4 }).cyl(0, 10, 0, 0.7, 2.1, 1.3, 0xc9ced0, { seg: 18, glow: 0.8, cap: false });
    b.cyl(0, 11.3, 0, 2.1, 2.1, 0.8, 0x6d8fa1, { seg: 18, glow: 1 }).dome(0, 12.1, 0, 1.95, 0xb8c9cf, { rows: 4, seg: 18, squash: 0.75, glow: 0.4 }).cyl(0, 13.4, 0, 0.14, 0.04, 3, 0xe04a3c, { seg: 6, glow: 0.7 });
  },
  kale: (b) => castle(b, 5, 3.4), kadifekale: (b) => castle(b, 4.4, 3.2),
  meclis(b) {
    b.box(0, 0, 0, 11, 2.2, 3.2, 0xcfc3a6, { glow: 0.5, roof: 0xaaa088 }).box(0, 0, 0.4, 4.4, 3.2, 3.6, 0xd8ccb0, { glow: 0.55, roof: 0xb1a78d });
    for (let i = 0; i < 6; i++) b.box(-1.75 + i * 0.7, 0, 2.45, 0.3, 2.9, 0.3, 0xe7dcc2, { glow: 0.7 });
    b.box(-4.6, 0, -2.6, 2, 1.9, 4, 0xcfc3a6, { glow: 0.45 }).box(4.6, 0, -2.6, 2, 1.9, 4, 0xcfc3a6, { glow: 0.45 });
  },
  gar(b) {
    b.box(0, 0, 0, 8, 1.7, 1.9, 0xe0d3b2, { glow: 0.5 }).roof(0, 1.7, 0, 8.2, 0.9, 2.1, 0x9c5a43, { ridge: 0.8 }).box(0, 0, 0.5, 2.5, 2.8, 2.2, 0xe6dabb, { glow: 0.65, roof: 0xa9a08a });
    for (const z of [-1.9, -2.5]) b.box(0, 0.02, z, 15, 0.08, 0.16, 0x5d5d5d);
    b.box(-3, 0.1, -1.9, 4.6, 0.7, 0.55, 0xf0f2f2, { glow: 0.7 }).box(-3, 0.3, -1.9, 4.65, 0.16, 0.58, 0xc5202b);
  },
  saatkulesi(b) {
    b.cyl(0, 0, 0, 3, 3, 0.18, 0xd9cfb8, { seg: 24 }).cyl(0, 0.18, 0, 1.7, 1.6, 0.6, 0xe9dfc6, { seg: 8 }).cyl(0, 0.78, 0, 1.15, 1.05, 1.7, 0xf0e8d3, { seg: 8, glow: 0.7 });
    for (const [x, z] of [[-1.15, -1.15], [1.15, -1.15], [-1.15, 1.15], [1.15, 1.15]]) b.cyl(x, 0.6, z, 0.16, 0.16, 1.3, 0xf0e8d3, { seg: 8, glow: 0.7 }).dome(x, 1.9, z, 0.42, 0xd6c9a6, { rows: 3, seg: 8, glow: 0.4 });
    b.cyl(0, 2.48, 0, 1.3, 1.3, 0.22, 0xd9cfb8, { seg: 8 }).box(0, 2.7, 0, 1.25, 1.7, 1.25, 0xf0e8d3, { glow: 0.75 }).box(0, 4.4, 0, 1.5, 0.18, 1.5, 0xd9cfb8).box(0, 4.58, 0, 1.05, 1.15, 1.05, 0xf6f0e0, { glow: 1 });
    b.cyl(0, 5.73, 0, 0.62, 0.55, 0.65, 0xf0e8d3, { seg: 8, glow: 0.8 }).dome(0, 6.38, 0, 0.6, 0x7f8f7d, { rows: 4, seg: 10 }).cyl(0, 6.9, 0, 0.05, 0.02, 0.9, GOLD, { seg: 5 });
  },
  asansor(b) {
    b.box(0, 0, 0, 1.7, 6.4, 1.7, 0xb8694c, { glow: 0.55, roof: 0x9c573f }).box(0, 6.4, 0, 2.2, 0.35, 2.2, 0xe5dac2).box(2.5, 5.5, 0, 3.4, 0.35, 1.2, 0xe5dac2, { glow: 0.5 }).box(4.6, 0, 0, 1.6, 5.6, 2.8, 0x9aa071);
  },
  teleferik(b) {
    b.box(-4, 0, 0, 1.6, 1.5, 1.5, 0xe3dccb, { glow: 0.5, roof: TILE }).box(4, 0, 0, 1.3, 5, 1.3, 0xc9d0ce, { glow: 0.4 }).cyl(0, 0, 0, 0.18, 0.12, 4.2, 0x7d8a8c, { seg: 6 });
    b.quad([-4, 1.75, 0], [-4, 1.66, 0], [4, 5.2, 0], [4, 5.29, 0], rgb(0x3d474a)).quad([4, 5.29, 0.01], [4, 5.2, 0.01], [-4, 1.66, 0.01], [-4, 1.75, 0.01], rgb(0x3d474a)).box(1.4, 3.1, 0, 0.75, 0.7, 0.6, 0xd84b3c, { glow: 0.8 });
  },
};

/** Suspension bridge or a plain flat one, between two shore points. */
export function bridge(b, kind, ax, az, bx, bz, level) {
  const length = Math.hypot(bx - ax, bz - az), turn = -Math.atan2(bz - az, bx - ax) / RAD;
  b.at((ax + bx) / 2, level, (az + bz) / 2, turn);
  if (kind === "flat") {
    b.box(0, -0.7, 0, length + 1.4, 0.5, 1.7, 0xb8b4a6, { glow: 0.25, roof: 0xe3ddcd });
    for (let x = -length / 2 + 1; x < length / 2; x += 2.2) b.box(x, -5.4, 0, 0.5, 4.8, 1.2, 0x9a978b);
    return;
  }
  const deck = 1.2, tower = kind === "kopru3" ? 13 : 9.5, half = length / 2, tx = half * 0.72, hex = kind === "kopru3" ? 0xdfe5e6 : 0xb9c4c8;
  b.box(0, deck - 0.5, 0, length + 3, 0.45, 2, 0x6d777b, { glow: 0.35, roof: 0xd9d5c8 });
  for (const s of [-1, 1]) for (const z of [-0.95, 0.95]) b.box(s * tx, -5.4, z, 0.55, tower + 5.4, 0.42, hex, { top: 0.8, glow: 1.6 });
  for (const s of [-1, 1]) b.box(s * tx, tower - 0.7, 0, 0.42, 0.42, 2.1, hex, { glow: 1.6 }).box(s * tx, deck + 2.2, 0, 0.34, 0.34, 2.1, hex, { glow: 1.4 });
  const line = (x0, y0, x1, y1, z) => {
    const c = rgb(0xe9edee), t = 0.09;
    for (const f of [1, -1]) {
      const q = [[x0, y0 + t, z], [x0, y0 - t, z], [x1, y1 - t, z], [x1, y1 + t, z]];
      if (f < 0) q.reverse();
      b.quad(...q, c, 2.4);
    }
  };
  for (const z of [-0.98, 0.98]) {
    const n = 22, Y = (x) => deck + 0.35 + (tower - deck - 0.5) * (x / tx) ** 2;
    for (let i = 0; i < n; i++) { const a = -tx + (2 * tx * i) / n, c = -tx + (2 * tx * (i + 1)) / n; line(a, Y(a), c, Y(c), z); if (i % 2) line(a, deck, a + 0.02, Y(a), z); }
    for (const s of [-1, 1]) line(s * tx, tower - 0.2, s * (half + 1.4), deck, z);
  }
}

/** A city ferry: two decks, one funnel. Bow points to +x. */
export function ferry(b) {
  const hull = rgb(0xf4f1e8), dark = rgb(0x1f2c33);
  const ring = (y, k, w) => [[-3.1 * k, y, w], [2.0 * k, y, w], [3.4 * k, y, 0], [2.0 * k, y, -w], [-3.1 * k, y, -w]];
  const low = ring(-0.25, 0.92, 0.72), mid = ring(0.18, 0.97, 0.86), top = ring(0.62, 1, 0.92);
  for (let i = 0; i < 5; i++) { const j = (i + 1) % 5; b.quad(low[i], low[j], mid[j], mid[i], dark).quad(mid[i], mid[j], top[j], top[i], hull, 0.2); }
  b.quad(top[0], top[1], top[3], top[4], rgb(0xcaa978)).tri(top[1], top[2], top[3], rgb(0xcaa978));
  b.box(-0.35, 0.62, 0, 4.4, 0.62, 1.42, 0xf7f5ee, { glow: 1.5 }).box(-0.5, 1.24, 0, 3.4, 0.55, 1.2, 0xf7f5ee, { glow: 1.5, roof: 0xe7e2d4 }).box(1, 1.79, 0, 0.8, 0.42, 0.9, 0xf7f5ee, { glow: 1.2 });
  b.cyl(-0.8, 1.79, 0, 0.32, 0.3, 0.55, 0xe5a92c, { seg: 10 }).cyl(-0.8, 2.34, 0, 0.31, 0.29, 0.3, 0x1f2c33, { seg: 10 });
}
/** Neighbourhood mosque used many times; kept small. */
export function smallMosque(b) {
  b.box(0, 0, 0, 2.3, 1.15, 2.3, 0xece3cf, { glow: 0.45, roof: 0x93a2a5 }).cyl(0, 1.15, 0, 0.95, 0.93, 0.28, 0xece3cf, { seg: 10, glow: 0.7 }).dome(0, 1.43, 0, 0.95, 0x8195a0, { rows: 4, seg: 12, glow: 0.15 }).minaret(1.35, 1.1, 5, 0.17, 0xf3efe4);
}
/** The player's piece, turned like a wooden pawn. Radius/height pairs for a lathe. */
export const PAWN = [[0, 0], [2.5, 0], [2.62, 0.35], [2.4, 0.8], [1.9, 1.05], [1.75, 1.5], [1.2, 2.3], [0.88, 3.6], [0.8, 4.7], [1.35, 5.0], [1.42, 5.3], [0.95, 5.55], [1.15, 5.95], [1.55, 6.6], [1.62, 7.25], [1.36, 7.95], [0.82, 8.4], [0, 8.55]];
