// Racon Manager · Avlu Semti maketi: geometri.
//
// The whole neighbourhood is drawn in code: no model files, no images, no real
// place. Avlu Semti is fictional and follows no real street plan. This module is
// pure arithmetic (no three.js, no DOM), so node tests can build and check it.
// Every vertex carries a small tag (surface kind, street, random, owner weight)
// that the scene shader turns into cobbles, roof tiles, lit windows, shutters
// and owner colours; changing the game state only changes shader uniforms.

export const SOKAKLAR = ["st_fevzi", "st_aksem", "st_carsamba", "st_macar", "st_draman", "st_fener"];
export const YOK = 6; // "no street" slot in the uniform arrays

/** Surface kinds understood by the scene shader. */
export const M = {
  DUZ: 0,
  ARNAVUT: 1,
  KALDIRIM: 2,
  AHSAP: 3,
  KIREMIT: 4,
  SIVA: 5,
  TOPRAK: 6,
  TUGLA: 7,
  PENCERE: 8,
  DUKKAN: 9,
  TENTE: 10,
  SAC: 11,
  PARMAK: 12,
  KAPI: 13,
  BAYRAK: 14,
  KURSUN: 15,
  TAHTA: 16,
  TAS: 17,
  YAPRAK: 18,
  PERDE: 19,
  ISIK: 20,
  KATMAN: 21,
  CAMASIR: 22,
};

/** Six street centres: flat radius and height (metres). */
export const MERKEZ = {
  st_fevzi: { x: -31, z: 1, r: 13, y: 3.4 },
  st_aksem: { x: -7, z: -25, r: 12, y: 6.6 },
  st_carsamba: { x: 30, z: -25, r: 14, y: 10.4 },
  st_macar: { x: 46, z: 3, r: 9, y: 7.2 },
  st_draman: { x: 11, z: 3, r: 11, y: 5.0 },
  st_fener: { x: -13, z: 28, r: 13, y: 1.25 },
};

export const SINIR = { x0: -63, x1: 63, z0: -45, z1: 45 };
export const SU_Y = 0;

const TAU = Math.PI * 2;
export const kis = (v, a, b) => Math.max(a, Math.min(b, v));
export const karis = (a, b, t) => a + (b - a) * t;
const yumusak = (a, b, x) => {
  const t = kis((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

export function zar(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hash2 = (x, z) => {
  let h = Math.imul((Math.round(x * 13.7) + 4096) | 0, 374761393) ^ Math.imul((Math.round(z * 17.3) + 4096) | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/* ---------------------------------------------------------------- terrain */

const EK_NOKTA = [
  [-52, -36, 9, 9.6],
  [-28, -40, 8, 8.4],
  [8, -42, 8, 9.2],
  [56, -40, 9, 12.4],
  [59, -14, 6, 9.6],
  [50, 24, 9, 2.6],
  [28, 26, 8, 1.8],
  [8, 26, 7, 1.7],
  [-52, 8, 8, 3.0],
  [-54, -12, 8, 6.0],
  [28, 0, 7, 5.8],
  [-9, -4, 6, 4.9],
];

/** Shoreline: everything with z greater than this is water. */
export function kiyi(x) {
  const sol = yumusak(-30, -52, x);
  return 38.2 + Math.sin(x * 0.09) * 0.7 - sol * 15 - yumusak(24, 60, x) * 1.6;
}

export function yukselti(x, z) {
  let tw = 0;
  let ty = 0;
  const ekle = (cx, cz, r, y) => {
    const d = Math.max(0, Math.hypot(x - cx, z - cz) - r * 0.62);
    const w = 1 / (d * d * d * 0.012 + d * d * 0.05 + 0.02);
    tw += w;
    ty += w * y;
  };
  for (const id of SOKAKLAR) {
    const m = MERKEZ[id];
    ekle(m.x, m.z, m.r, m.y);
  }
  for (const [cx, cz, r, y] of EK_NOKTA) ekle(cx, cz, r, y);
  const h = ty / tw;
  const k = kiyi(x);
  return z > k - 5 ? karis(h, 1.15, yumusak(k - 5, k - 1.5, z)) : h;
}

/** Which street a point belongs to, and how far it is from the border. */
export function bolge(x, z) {
  let a = 1e9;
  let b = 1e9;
  let kim = 0;
  const hepsi = [];
  SOKAKLAR.forEach((id, i) => {
    const m = MERKEZ[id];
    const yon = Math.sin(x * 0.17 + z * 0.11) * 1.1 + Math.cos(z * 0.21 - x * 0.07) * 1.1;
    const d = Math.hypot(x - m.x, (z - m.z) * 1.12) - m.r * 0.55 + yon * 0.4;
    hepsi.push(d);
    if (d < a) {
      b = a;
      a = d;
      kim = i;
    } else if (d < b) b = d;
  });
  return { i: kim, sinir: b - a, uzak: hepsi.map((d) => d - a) };
}

/* ------------------------------------------------------------------ roads */

function katmul(pts, adim = 1.6) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const n = Math.max(2, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / adim));
    for (let k = 0; k < n; k += 1) {
      const t = k / n;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a, b, c, d) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1].slice());
  return out;
}

/** Drivable streets (half width) and footpaths. */
export const YOLLAR = [
  { ad: "ana", w: 2.7, kaldirim: 1.3, p: katmul([[-63, 12], [-50, 9], [-39, 9.5], [-26, 11], [-20, 3], [-19, -8], [-14, -16], [-4, -17.6], [8, -17.2], [19, -14], [30, -12.6], [36, -8], [36.5, 0]]) },
  { ad: "yokus", w: 2.4, kaldirim: 1.1, p: katmul([[36.5, 0], [35, 8], [28, 12.5], [16, 13], [4, 13.5], [-1, 18], [-3, 23]]) },
  { ad: "rihtim", w: 2.5, kaldirim: 1.2, p: katmul([[48, 29], [36, 28.5], [22, 24.5], [10, 23], [-3, 23], [-16, 23.4], [-27, 21], [-33, 15], [-34.5, 10]]) },
  { ad: "bakir", w: 1.7, kaldirim: 0.7, p: katmul([[-14, -16], [-13, -25], [-9, -33], [-3, -39], [0, -45]]) },
  { ad: "bakir2", w: 1.6, kaldirim: 0.7, p: katmul([[8, -17.2], [6, -26], [2, -34], [-3, -39]]) },
  { ad: "kandil", w: 1.9, kaldirim: 0.9, p: katmul([[30, -12.6], [44, -15], [52, -22], [55, -34], [54, -45]]) },
  { ad: "arka", w: 2.0, kaldirim: 0.9, p: katmul([[-19, -8], [-30, -14], [-42, -17], [-52, -22], [-63, -24]]) },
];

/** Stepped street: from the upper terrace down to the quay road. */
export const MERDIVEN = { x: 46.5, z0: 7, z1: 25, w: 4.2, basamak: 22 };

export const ARABA_YOLU = (() => {
  const ana = YOLLAR[0].p.slice(8);
  const yok = YOLLAR[1].p;
  const rih = YOLLAR[2].p;
  const kes = rih.findIndex((p) => Math.hypot(p[0] + 3, p[1] - 23) < 1.2);
  const son = rih.slice(kes);
  const kapat = katmul([rih[rih.length - 1], [-35.5, 9.8], [-31, 10.4]]);
  const bas = ana.findIndex((p) => p[0] > -30);
  return [...ana.slice(bas), ...yok.slice(1), ...son.slice(1), ...kapat.slice(1)];
})();

/** Distance to the nearest road edge and the road's own height there. */
function yolBilgi(x, z) {
  let best = 1e9;
  let bx = 0;
  let bz = 0;
  for (const y of YOLLAR) {
    const p = y.p;
    for (let i = 0; i < p.length - 1; i += 1) {
      const ax = p[i][0];
      const az = p[i][1];
      const dx = p[i + 1][0] - ax;
      const dz = p[i + 1][1] - az;
      const t = kis(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1);
      const qx = ax + dx * t;
      const qz = az + dz * t;
      const d = Math.hypot(x - qx, z - qz) - y.w - y.kaldirim;
      if (d < best) {
        best = d;
        bx = qx;
        bz = qz;
      }
    }
  }
  return { d: best, x: bx, z: bz };
}
export const yolUzakligi = (x, z) => yolBilgi(x, z).d;

/** Ground height as built: the terrain, levelled along the roads. */
export function zemin(x, z) {
  const h = yukselti(x, z);
  const b = yolBilgi(x, z);
  if (b.d >= 4) return h;
  return karis(yukselti(b.x, b.z), h, yumusak(0.2, 4, b.d));
}

/* -------------------------------------------------------------- mesh maker */

const RENK = new Map();
function rgb(c) {
  if (Array.isArray(c)) return c;
  let v = RENK.get(c);
  if (!v) {
    v = [(c >> 16) & 255, (c >> 8) & 255, c & 255];
    RENK.set(c, v);
  }
  return v;
}
export const koyu = (c, k) => rgb(c).map((v) => kis(v * k, 0, 255));
export const kat = (a, b, t) => {
  const x = rgb(a);
  const y = rgb(b);
  return x.map((v, i) => karis(v, y[i], t));
};

export class Kit {
  constructor() {
    this.p = [];
    this.n = [];
    this.c = [];
    this.u = [];
    this.b = [];
    this.s = [];
    this.i = [];
    this.isik = []; // {x,y,z,r,g,b,guc,yaricap,sokak}
    this.hale = []; // glow sprites {x,y,z,boy,renk,sokak,tur}
    this.tabela = []; // sign quads for the text atlas
    this.duman = []; // chimneys
    this.d = { x: 0, y: 0, z: 0, c: 1, s: 0 };
    this.yigin = [];
    this.sokak = YOK;
  }
  /** Local frame: position and yaw (radians). */
  gir(x, y, z, ry = 0) {
    this.yigin.push(this.d);
    const u = this.d;
    const c = Math.cos(ry);
    const s = Math.sin(ry);
    this.d = {
      x: u.x + x * u.c + z * u.s,
      y: u.y + y,
      z: u.z - x * u.s + z * u.c,
      c: u.c * c - u.s * s,
      s: u.s * c + u.c * s,
    };
    return this;
  }
  cik() {
    this.d = this.yigin.pop();
    return this;
  }
  dunya(x, y, z) {
    const d = this.d;
    return [d.x + x * d.c + z * d.s, d.y + y, d.z - x * d.s + z * d.c];
  }
  nokta(v, nx, ny, nz, col, u, w, mat, rnd, own, sway, k) {
    const d = this.d;
    this.p.push(d.x + v[0] * d.c + v[2] * d.s, d.y + v[1], d.z - v[0] * d.s + v[2] * d.c);
    this.n.push(nx * d.c + nz * d.s, ny, -nx * d.s + nz * d.c);
    this.c.push(kis(col[0] * k, 0, 255), kis(col[1] * k, 0, 255), kis(col[2] * k, 0, 255));
    this.u.push(u, w);
    this.b.push(mat, this.sokak, rnd, own);
    this.s.push(sway);
  }
  /** Quad a,b,c,d counter-clockwise from the outside. */
  dort(a, b, c, d, col, o = {}) {
    const ux = b[0] - a[0];
    const uy = b[1] - a[1];
    const uz = b[2] - a[2];
    const vx = d[0] - a[0];
    const vy = d[1] - a[1];
    const vz = d[2] - a[2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l;
    ny /= l;
    nz /= l;
    const N = o.nor || [[nx, ny, nz], [nx, ny, nz], [nx, ny, nz], [nx, ny, nz]];
    const lu = Math.hypot(ux, uy, uz);
    const lv = Math.hypot(vx, vy, vz);
    const uv = o.uv || [[0, 0], [lu, 0], [lu, lv], [0, lv]];
    const g = o.g || [1, 1, 1, 1];
    const C = rgb(col);
    const m = o.m || 0;
    const r = o.r == null ? 128 : o.r;
    const w = o.own || 0;
    const sw = o.sw || [0, 0, 0, 0];
    const base = this.p.length / 3;
    [a, b, c, d].forEach((v, k) => this.nokta(v, N[k][0], N[k][1], N[k][2], C, uv[k][0], uv[k][1], m, r, w, sw[k], g[k]));
    this.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  uc(a, b, c, col, o = {}) {
    const ux = b[0] - a[0];
    const uy = b[1] - a[1];
    const uz = b[2] - a[2];
    const vx = c[0] - a[0];
    const vy = c[1] - a[1];
    const vz = c[2] - a[2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l;
    ny /= l;
    nz /= l;
    const C = rgb(col);
    const uv = o.uv || [[0, 0], [Math.hypot(ux, uy, uz), 0], [0, Math.hypot(vx, vy, vz)]];
    const g = o.g || [1, 1, 1];
    const sw = o.sw || [0, 0, 0];
    const base = this.p.length / 3;
    [a, b, c].forEach((v, k) => this.nokta(v, nx, ny, nz, C, uv[k][0], uv[k][1], o.m || 0, o.r == null ? 128 : o.r, o.own || 0, sw[k], g[k]));
    this.i.push(base, base + 1, base + 2);
  }
  /** Vertical wall from (ax,az) to (bx,bz), outside on the left-hand side of +y. */
  duvar(ax, az, bx, bz, y0, y1, col, o = {}) {
    const L = Math.hypot(bx - ax, bz - az);
    const nu = Math.max(1, Math.round(L / 4));
    const nv = Math.max(1, Math.round((y1 - y0) / 3.2));
    const alt = o.alt == null ? 0.72 : o.alt;
    const golge = (y) => karis(alt, 1, kis((y - (o.zemin == null ? y0 : o.zemin)) / 4.5, 0, 1));
    for (let i = 0; i < nu; i += 1) {
      const u0 = i / nu;
      const u1 = (i + 1) / nu;
      for (let j = 0; j < nv; j += 1) {
        const v0 = karis(y0, y1, j / nv);
        const v1 = karis(y0, y1, (j + 1) / nv);
        this.dort(
          [karis(ax, bx, u0), v0, karis(az, bz, u0)],
          [karis(ax, bx, u1), v0, karis(az, bz, u1)],
          [karis(ax, bx, u1), v1, karis(az, bz, u1)],
          [karis(ax, bx, u0), v1, karis(az, bz, u0)],
          col,
          { ...o, uv: [[L * u0, v0], [L * u1, v0], [L * u1, v1], [L * u0, v1]], g: [golge(v0), golge(v0), golge(v1), golge(v1)] },
        );
      }
    }
  }
  /** Box centred on x,z with its base at y. */
  kutu(x, y, z, w, h, d, col, o = {}) {
    const a = x - w / 2;
    const b = x + w / 2;
    const e = z - d / 2;
    const f = z + d / 2;
    const u = { ...o, alt: o.alt == null ? 0.82 : o.alt };
    this.duvar(a, f, b, f, y, y + h, col, u);
    this.duvar(b, f, b, e, y, y + h, col, u);
    this.duvar(b, e, a, e, y, y + h, col, u);
    this.duvar(a, e, a, f, y, y + h, col, u);
    if (!o.tavansiz) this.dort([a, y + h, f], [b, y + h, f], [b, y + h, e], [a, y + h, e], o.tavan || col, { ...o, m: o.tm == null ? o.m : o.tm, g: null });
    if (o.taban) this.dort([a, y, e], [b, y, e], [b, y, f], [a, y, f], koyu(col, 0.5), { ...o, g: null });
  }
  /** Facade helper: u along the wall, y up, o outwards. */
  cephe(ax, az, bx, bz) {
    const L = Math.hypot(bx - ax, bz - az) || 1;
    const dx = (bx - ax) / L;
    const dz = (bz - az) / L;
    const nx = -dz;
    const nz = dx;
    const pt = (u, y, o = 0) => [ax + dx * u + nx * o, y, az + dz * u + nz * o];
    const self = this;
    return {
      L,
      pt,
      nx,
      nz,
      dort(u0, y0, u1, y1, o, col, opt = {}) {
        self.dort(pt(u0, y0, o), pt(u1, y0, o), pt(u1, y1, o), pt(u0, y1, o), col, { uv: opt.birim ? [[0, 0], [1, 0], [1, 1], [0, 1]] : null, ...opt });
      },
      kutu(u0, y0, u1, y1, o0, o1, col, opt = {}) {
        const c = koyu(col, 0.8);
        self.dort(pt(u0, y0, o1), pt(u1, y0, o1), pt(u1, y1, o1), pt(u0, y1, o1), col, opt);
        self.dort(pt(u1, y0, o1), pt(u1, y0, o0), pt(u1, y1, o0), pt(u1, y1, o1), c, opt);
        self.dort(pt(u0, y0, o0), pt(u0, y0, o1), pt(u0, y1, o1), pt(u0, y1, o0), c, opt);
        self.dort(pt(u0, y1, o1), pt(u1, y1, o1), pt(u1, y1, o0), pt(u0, y1, o0), koyu(col, 1.08), { ...opt, m: opt.tm == null ? opt.m : opt.tm });
        self.dort(pt(u0, y0, o0), pt(u1, y0, o0), pt(u1, y0, o1), pt(u0, y0, o1), koyu(col, 0.5), opt);
      },
    };
  }
  /** Cylinder or cone; `duz` keeps flat facets. */
  boru(x, y, z, r0, r1, h, seg, col, o = {}) {
    const ny = (r0 - r1) / (h || 1);
    for (let k = 0; k < seg; k += 1) {
      const a = (k / seg) * TAU + (o.faz || 0);
      const b = ((k + 1) / seg) * TAU + (o.faz || 0);
      const A = [Math.cos(a), -Math.sin(a)];
      const B = [Math.cos(b), -Math.sin(b)];
      const n = (q) => {
        const l = Math.hypot(1, ny);
        return [q[0] / l, ny / l, q[1] / l];
      };
      const m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
      const nor = o.duz ? [n(m), n(m), n(m), n(m)] : [n(A), n(B), n(B), n(A)];
      this.dort(
        [x + A[0] * r0, y, z + A[1] * r0],
        [x + B[0] * r0, y, z + B[1] * r0],
        [x + B[0] * r1, y + h, z + B[1] * r1],
        [x + A[0] * r1, y + h, z + A[1] * r1],
        col,
        { ...o, nor, g: o.g || [0.86, 0.86, 1, 1], uv: [[(k / seg) * r0 * TAU, y], [((k + 1) / seg) * r0 * TAU, y], [((k + 1) / seg) * r0 * TAU, y + h], [(k / seg) * r0 * TAU, y + h]] },
      );
      if (o.kapak && r1 > 0.001) this.uc([x, y + h, z], [x + A[0] * r1, y + h, z + A[1] * r1], [x + B[0] * r1, y + h, z + B[1] * r1], o.kapak === true ? col : o.kapak, { m: o.km || 0 });
    }
  }
  kubbe(x, y, z, r, col, o = {}) {
    const seg = o.seg || 16;
    const kat_ = o.kat || 6;
    const bas = o.bas || 0.92;
    for (let j = 0; j < kat_; j += 1) {
      const p0 = (j / kat_) * (Math.PI / 2);
      const p1 = ((j + 1) / kat_) * (Math.PI / 2);
      for (let k = 0; k < seg; k += 1) {
        const a = (k / seg) * TAU;
        const b = ((k + 1) / seg) * TAU;
        const v = (p, t) => [Math.cos(p) * Math.cos(t), Math.sin(p), -Math.cos(p) * Math.sin(t)];
        const P = (q) => [x + q[0] * r, y + q[1] * r * bas, z + q[2] * r];
        const q0 = v(p0, a);
        const q1 = v(p0, b);
        const q2 = v(p1, b);
        const q3 = v(p1, a);
        const g = karis(0.8, 1.05, j / kat_);
        this.dort(P(q0), P(q1), P(q2), P(q3), col, { m: M.KURSUN, nor: [q0, q1, q2, q3], g: [g, g, g + 0.04, g + 0.04], uv: [[k, j], [k + 1, j], [k + 1, j + 1], [k, j + 1]], r: o.r });
      }
    }
    if (o.alem) {
      this.boru(x, y + r * bas - 0.1, z, 0.12, 0.05, 0.9, 5, 0xc9a24a);
      this.kutu(x, y + r * bas + 0.72, z, 0.34, 0.34, 0.1, 0xd9b45a);
    }
  }
  /** Leafy blob: low-poly sphere with jitter. */
  topak(x, y, z, r, col, rn, o = {}) {
    const seg = o.seg || 7;
    const satir = o.satir || 5;
    const pts = [];
    for (let j = 0; j <= satir; j += 1) {
      const p = (j / satir) * Math.PI;
      const row = [];
      for (let k = 0; k < seg; k += 1) {
        const t = ((k + (j % 2) * 0.5) / seg) * TAU;
        const rr = r * (0.84 + rn() * 0.32);
        row.push([x + Math.sin(p) * Math.cos(t) * rr, y + Math.cos(p) * rr * (o.bas || 0.86), z - Math.sin(p) * Math.sin(t) * rr]);
      }
      pts.push(row);
    }
    const sw = o.sw == null ? 0.5 : o.sw;
    for (let j = 0; j < satir; j += 1)
      for (let k = 0; k < seg; k += 1) {
        const k1 = (k + 1) % seg;
        const a = pts[j][k];
        const b = pts[j][k1];
        const c = pts[j + 1][k1];
        const d = pts[j + 1][k];
        const f = karis(1.16, 0.62, j / satir) * (0.92 + rn() * 0.16);
        const g = [f, f, f * 0.9];
        const w = [sw, sw, sw];
        if (j > 0) this.uc(a, d, b, col, { m: M.YAPRAK, g, sw: w });
        if (j < satir - 1 || j === 0) this.uc(b, d, c, col, { m: M.YAPRAK, g, sw: w });
      }
  }
}

/* ------------------------------------------------------------------ parts */

const SIVALAR = [0xcbb08e, 0xbd9676, 0xb08f7c, 0xc9b790, 0xa0a48e, 0x97a5a4, 0xba8b70, 0xd2c3a2, 0xa58874, 0x8b958c, 0xc7a27e];
const AHSAPLAR = [0x6b4a37, 0x7b5742, 0x5b5148, 0x8a5e45, 0x4d5a57, 0x7c6750, 0x693f35, 0x6d6a58];
const KIREMITLER = [0x9c5340, 0x8b4838, 0xa65e46, 0x7f4537];

function pencere(k, f, u, y, w, h, rn, o = {}) {
  f.kutu(u - w / 2 - 0.1, y - 0.16, u + w / 2 + 0.1, y - 0.02, 0, 0.2, o.pervaz || 0xbfb4a0);
  f.dort(u - w / 2, y, u + w / 2, y + h, 0.06, o.cerceve || 0xe9dfcb, { m: M.PENCERE, r: Math.floor(rn() * 250), birim: true });
}
function kapi(k, f, u, y, w, h, col) {
  f.kutu(u - w / 2 - 0.12, y, u + w / 2 + 0.12, y + h + 0.14, 0, 0.1, 0x6f655a);
  f.dort(u - w / 2, y, u + w / 2, y + h, 0.12, col, { m: M.KAPI, birim: true });
}
function camasir(k, a, b, y, rn) {
  const n = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.85));
  const renk = [0xe8e2d4, 0xb9584a, 0x6d8ea0, 0xd9c27a, 0xe8e2d4, 0x7f9a78, 0xcfc6b6];
  for (let i = 1; i < n; i += 1) {
    if (rn() < 0.22) continue;
    const t = i / n;
    const x = karis(a[0], b[0], t);
    const z = karis(a[1], b[1], t);
    const dx = ((b[0] - a[0]) / n) * 0.38;
    const dz = ((b[1] - a[1]) / n) * 0.38;
    const h = 0.55 + rn() * 0.55;
    const yy = y - Math.sin(t * Math.PI) * 0.28;
    k.dort([x - dx, yy - h, z - dz], [x + dx, yy - h, z + dz], [x + dx, yy, z + dz], [x - dx, yy, z - dz], renk[Math.floor(rn() * renk.length)], { m: M.CAMASIR, sw: [1, 1, 0, 0], uv: [[0, 0], [1, 0], [1, 1], [0, 1]] });
  }
}
function anten(k, x, y, z, rn) {
  const h = 1.6 + rn() * 1.2;
  k.kutu(x, y, z, 0.06, h, 0.06, 0x3a3a3a);
  k.gir(x, y + h - 0.2, z, rn() * 3);
  k.kutu(0, 0, 0, 1.5, 0.05, 0.05, 0x3a3a3a);
  for (let i = -2; i <= 2; i += 1) k.kutu(i * 0.32, 0, 0, 0.04, 0.05, 0.7 - Math.abs(i) * 0.08, 0x3a3a3a);
  k.cik();
}
function baca(k, x, y, z, h, rn, tuter = 0.5) {
  k.kutu(x, y, z, 0.55, h, 0.55, 0x8d6b58, { m: M.TUGLA });
  k.kutu(x, y + h, z, 0.72, 0.14, 0.72, 0x6f5546);
  if (rn() < tuter) k.duman.push([...k.dunya(x, y + h + 0.3, z), k.sokak]);
}

/** Hip roof over a w x d box, eaves at y. */
function kirma(k, w, d, y, h, tas, col, o = {}) {
  const a = w / 2 + tas;
  const b = d / 2 + tas;
  const e = 0.16;
  const uzun = w >= d;
  const m = Math.abs(a - b);
  const R0 = uzun ? [-m, y + h, 0] : [0, y + h, -m];
  const R1 = uzun ? [m, y + h, 0] : [0, y + h, m];
  const A = [-a, y, b];
  const B = [a, y, b];
  const C = [a, y, -b];
  const D = [-a, y, -b];
  const op = { m: M.KIREMIT, g: [0.86, 0.86, 1.06, 1.06], r: o.r };
  const egik = (p, q, r1, r0) => {
    const L = Math.hypot(q[0] - p[0], q[2] - p[2]);
    const orta = [(p[0] + q[0]) / 2, 0, (p[2] + q[2]) / 2];
    const s = Math.hypot(orta[0] - (r0[0] + r1[0]) / 2, h, orta[2] - (r0[2] + r1[2]) / 2);
    const dx = (q[0] - p[0]) / L;
    const dz = (q[2] - p[2]) / L;
    const u = (v) => (v[0] - p[0]) * dx + (v[2] - p[2]) * dz;
    k.dort(p, q, r1, r0, col, { ...op, uv: [[0, 0], [L, 0], [u(r1), s], [u(r0), s]] });
  };
  if (uzun) {
    egik(A, B, R1, R0);
    egik(C, D, R0, R1);
    k.uc(B, C, R1, col, { m: M.KIREMIT, uv: [[0, 0], [2 * b, 0], [b, h * 1.3]], g: [0.84, 0.84, 1.02] });
    k.uc(D, A, R0, col, { m: M.KIREMIT, uv: [[0, 0], [2 * b, 0], [b, h * 1.3]], g: [0.84, 0.84, 1.02] });
  } else {
    egik(B, C, R0, R1);
    egik(D, A, R1, R0);
    k.uc(A, B, R1, col, { m: M.KIREMIT, uv: [[0, 0], [2 * a, 0], [a, h * 1.3]], g: [0.84, 0.84, 1.02] });
    k.uc(C, D, R0, col, { m: M.KIREMIT, uv: [[0, 0], [2 * a, 0], [a, h * 1.3]], g: [0.84, 0.84, 1.02] });
  }
  const sac = koyu(col, 0.55);
  k.duvar(-a, b, a, b, y - e, y, sac);
  k.duvar(a, b, a, -b, y - e, y, sac);
  k.duvar(a, -b, -a, -b, y - e, y, sac);
  k.duvar(-a, -b, -a, b, y - e, y, sac);
  k.dort([-a, y - e, -b], [a, y - e, -b], [a, y - e, b], [-a, y - e, b], 0x3b322b);
}

function besik(k, w, d, y, h, tas, col, duvarRengi, dm) {
  const a = w / 2 + tas;
  const b = d / 2 + tas * 0.5;
  const s = Math.hypot(a, h);
  const op = { m: M.KIREMIT, g: [0.86, 0.86, 1.06, 1.06] };
  k.dort([-a, y, -b], [-a, y, b], [0, y + h, b], [0, y + h, -b], col, { ...op, uv: [[0, 0], [2 * b, 0], [2 * b, s], [0, s]] });
  k.dort([a, y, b], [a, y, -b], [0, y + h, -b], [0, y + h, b], col, { ...op, uv: [[0, 0], [2 * b, 0], [2 * b, s], [0, s]] });
  const hh = (h * w) / 2 / a;
  k.uc([-w / 2, y, d / 2], [w / 2, y, d / 2], [0, y + hh, d / 2], duvarRengi, { m: dm || 0 });
  k.uc([w / 2, y, -d / 2], [-w / 2, y, -d / 2], [0, y + hh, -d / 2], duvarRengi, { m: dm || 0 });
}

const TABELA_FON = [0x1f4038, 0x5b1f1c, 0x23324a, 0x2c241d, 0x6b4a1f];

/** Shop front on facade f between u0 and u1. */
function dukkan(k, f, u0, u1, y, h, yazi, rn, o = {}) {
  const w = u1 - u0;
  f.kutu(u0, y, u1, y + h + 0.05, 0, 0.1, o.cerceve || 0x5a4a3c);
  f.kutu(u0, y + h - 0.56, u1, y + h + 0.36, 0, 0.3, 0x33291f);
  f.dort(u0 + 0.12, y + 0.08, u1 - 0.12, y + h - 0.58, 0.13, 0xf2c98a, { m: M.DUKKAN, r: Math.floor(rn() * 250), uv: [[0, 0], [w, 0], [w, 1], [0, 1]] });
  k.tabela.push({
    q: [f.pt(u0 + 0.06, y + h - 0.5, 0.34), f.pt(u1 - 0.06, y + h - 0.5, 0.34), f.pt(u1 - 0.06, y + h + 0.32, 0.46), f.pt(u0 + 0.06, y + h + 0.32, 0.46)].map((v) => k.dunya(...v)),
    yazi,
    fon: o.fon == null ? TABELA_FON[Math.floor(rn() * TABELA_FON.length)] : o.fon,
    neon: o.neon || 0,
    sokak: k.sokak,
    kimlik: o.kimlik || "",
  });
  if (o.tente !== false) {
    const ty = y + h - 0.62;
    const c = 1.05;
    const A = f.pt(u0, ty - 0.5, c);
    const B = f.pt(u1, ty - 0.5, c);
    const C = f.pt(u1, ty, 0.3);
    const D = f.pt(u0, ty, 0.3);
    k.dort(A, B, C, D, 0xe7dcc4, { m: M.TENTE, own: 255, uv: [[0, 0], [w, 0], [w, 1], [0, 1]], g: [0.95, 0.95, 1.05, 1.05] });
    k.dort(D, C, B, A, 0x8d8371, { m: M.TENTE, own: 200, uv: [[0, 1], [w, 1], [w, 0], [0, 0]], g: [0.5, 0.5, 0.6, 0.6] });
    const A2 = f.pt(u0, ty - 0.76, c);
    const B2 = f.pt(u1, ty - 0.76, c);
    k.dort(A2, B2, B, A, 0xe7dcc4, { m: M.TENTE, own: 255, uv: [[0, -0.3], [w, -0.3], [w, 0], [0, 0]], sw: [0.35, 0.35, 0, 0] });
  }
  const o1 = k.dunya(...f.pt((u0 + u1) / 2, y + h * 0.45, 1.3));
  k.isik.push({ x: o1[0], y: o1[1], z: o1[2], renk: [1, 0.72, 0.4], guc: 0.95, r: 6.5, sokak: k.sokak });
}

/** 1960s-70s flat-roofed apartment block. */
function apartman(k, w, d, katS, rn, o = {}) {
  const renk = o.renk || SIVALAR[Math.floor(rn() * SIVALAR.length)];
  const g = 3.5;
  const kh = 2.95;
  const H = g + katS * kh;
  const alt = -4;
  k.duvar(-w / 2, d / 2, w / 2, d / 2, alt, 0, 0x7a7066, { m: M.TAS });
  k.duvar(w / 2, d / 2, w / 2, -d / 2, alt, 0, 0x7a7066, { m: M.TAS });
  k.duvar(w / 2, -d / 2, -w / 2, -d / 2, alt, 0, 0x7a7066, { m: M.TAS });
  k.duvar(-w / 2, -d / 2, -w / 2, d / 2, alt, 0, 0x7a7066, { m: M.TAS });
  const op = { m: M.SIVA, r: Math.floor(rn() * 250) };
  const cepheler = [
    [-w / 2, d / 2, w / 2, d / 2],
    [w / 2, d / 2, w / 2, -d / 2],
    [w / 2, -d / 2, -w / 2, -d / 2],
    [-w / 2, -d / 2, -w / 2, d / 2],
  ];
  const serit = koyu(renk, 0.72);
  cepheler.forEach((c, ci) => {
    k.duvar(c[0], c[1], c[2], c[3], 0, H, renk, op);
    const f = k.cephe(...c);
    const n = Math.max(1, Math.floor((f.L - 0.8) / 2.5));
    const bosluk = f.L / n;
    for (let kt = 0; kt < katS; kt += 1) {
      const y = g + kt * kh + 0.85;
      if (ci === 0) f.kutu(0, g + kt * kh - 0.12, f.L, g + kt * kh + 0.1, 0, 0.12, serit);
      for (let i = 0; i < n; i += 1) {
        const u = bosluk * (i + 0.5);
        const balkon = ci === 0 && (i + (o.faz || 0)) % 3 === 1 && bosluk > 1.9;
        if (balkon) {
          const yy = g + kt * kh;
          f.kutu(u - 1.15, yy - 0.1, u + 1.15, yy + 0.08, 0, 1.15, 0xa99c88);
          f.dort(u - 0.95, yy + 0.1, u - 0.1, yy + 2.15, 0.07, 0xd9cdb6, { m: M.KAPI, birim: true });
          f.dort(u + 0.1, yy + 0.75, u + 0.95, yy + 2.15, 0.07, 0xe9dfcb, { m: M.PENCERE, r: Math.floor(rn() * 250), birim: true });
          const pc = rn() < 0.5 ? serit : 0x57605c;
          f.dort(u - 1.15, yy + 0.08, u + 1.15, yy + 0.95, 1.13, pc, { m: M.PARMAK });
          k.dort(f.pt(u - 1.15, yy + 0.08, 0), f.pt(u - 1.15, yy + 0.08, 1.13), f.pt(u - 1.15, yy + 0.95, 1.13), f.pt(u - 1.15, yy + 0.95, 0), pc, { m: M.PARMAK });
          k.dort(f.pt(u + 1.15, yy + 0.08, 1.13), f.pt(u + 1.15, yy + 0.08, 0), f.pt(u + 1.15, yy + 0.95, 0), f.pt(u + 1.15, yy + 0.95, 1.13), pc, { m: M.PARMAK });
          if (rn() < 0.55) {
            const a = f.pt(u - 1.05, 0, 1.25);
            const b = f.pt(u + 1.05, 0, 1.25);
            camasir(k, [a[0], a[2]], [b[0], b[2]], yy + 0.98, rn);
          }
        } else if (rn() < 0.94) pencere(k, f, u, y, 1.15, 1.35, rn);
      }
    }
    if (ci === 0) {
      const dk = o.dukkanlar || [];
      if (dk.length) {
        const pay = f.L / dk.length;
        dk.forEach((s, i) => dukkan(k, f, pay * i + 0.25, pay * (i + 1) - 0.25, 0, 3.05, s.yazi, rn, s));
      } else {
        kapi(k, f, f.L / 2, 0, 1.2, 2.2, 0x4a3527);
        for (let i = 0; i < n; i += 1) {
          const u = bosluk * (i + 0.5);
          if (Math.abs(u - f.L / 2) > 1.3) pencere(k, f, u, 1.1, 1.0, 1.2, rn);
        }
      }
    } else if (rn() < 0.7) for (let i = 0; i < n; i += 1) if (rn() < 0.6) pencere(k, f, bosluk * (i + 0.5), 1.2, 1.0, 1.1, rn);
  });
  // roof
  const pr = koyu(renk, 0.86);
  k.dort([-w / 2, H, d / 2], [w / 2, H, d / 2], [w / 2, H, -d / 2], [-w / 2, H, -d / 2], 0x6d655c, { m: M.SIVA, r: 20 });
  for (const c of cepheler) {
    const f = k.cephe(...c);
    f.kutu(0, H - 0.05, f.L, H + 0.6, -0.22, 0.06, pr);
  }
  if (rn() < 0.85) {
    const x = (rn() - 0.5) * (w - 3);
    k.kutu(x, H, -d * 0.2, 2.2, 1.9, 2, koyu(renk, 0.8), { m: M.SIVA });
    k.kutu(x, H + 1.9, -d * 0.2, 2.5, 0.12, 2.3, 0x5d564e);
  }
  if (rn() < 0.7) {
    const x = (rn() - 0.5) * (w - 2);
    k.boru(x, H + 0.35, d * 0.18, 0.55, 0.55, 1.1, 8, 0x8e8a80, { kapak: 0x7a766d });
    k.kutu(x, H, d * 0.18, 0.9, 0.35, 0.9, 0x4e4944);
  }
  baca(k, w * 0.3, H, -d * 0.32, 1.5, rn, 0.45);
  anten(k, -w * 0.32, H, d * 0.1, rn);
  if (rn() < 0.6) anten(k, w * 0.1, H, d * 0.3, rn);
  if (rn() < 0.4) camasir(k, [-w * 0.38, d * 0.3], [w * 0.1, d * 0.36], H + 1.7, rn);
  return H;
}

/** Old timber house with a jettied bay and a hip roof. */
function ahsapEv(k, w, d, katS, rn, o = {}) {
  const renk = o.renk || AHSAPLAR[Math.floor(rn() * AHSAPLAR.length)];
  const beyaz = 0xd8cdb8;
  const g = 2.7;
  const kh = 2.75;
  k.kutu(0, -4, 0, w, 4 + g, d, 0x948a7d, { m: M.TAS, zemin: 0, alt: 0.74 });
  const f0 = k.cephe(-w / 2, d / 2, w / 2, d / 2);
  if (o.dukkanlar) dukkan(k, f0, 0.35, w - 0.35, 0, 2.6, o.dukkanlar[0].yazi, rn, o.dukkanlar[0]);
  else {
    kapi(k, f0, w * 0.3, 0.3, 1.1, 2.05, kat(renk, 0x2a1d16, 0.45));
    f0.kutu(w * 0.3 - 0.8, 0, w * 0.3 + 0.8, 0.3, 0, 0.8, 0x8a8074, { m: M.TAS });
    pencere(k, f0, w * 0.72, 1.0, 0.85, 1.15, rn);
  }
  const cik = o.cumba == null ? 0.75 : o.cumba;
  const wu = w + 0.3;
  const du = d + cik;
  const H = g + katS * kh;
  k.gir(0, 0, cik / 2);
  k.kutu(0, g, 0, wu, katS * kh, du, renk, { m: M.AHSAP, alt: 0.9, taban: true, r: Math.floor(rn() * 250) });
  const kenar = kat(renk, beyaz, 0.62);
  const cepheler = [
    [-wu / 2, du / 2, wu / 2, du / 2],
    [wu / 2, du / 2, wu / 2, -du / 2],
    [wu / 2, -du / 2, -wu / 2, -du / 2],
    [-wu / 2, -du / 2, -wu / 2, du / 2],
  ];
  cepheler.forEach((c, ci) => {
    const f = k.cephe(...c);
    const n = Math.max(2, Math.floor((f.L - 0.4) / 1.35));
    const b = f.L / n;
    for (let kt = 0; kt < katS; kt += 1) {
      const y = g + kt * kh;
      f.kutu(0, y - 0.1, f.L, y + 0.1, 0, 0.09, kenar);
      if (ci === 2 && rn() < 0.4) continue;
      for (let i = 0; i < n; i += 1) if (ci !== 2 || rn() < 0.6) pencere(k, f, b * (i + 0.5), y + 0.68, 0.74, 1.5, rn, { cerceve: beyaz, pervaz: kenar });
    }
    f.kutu(-0.02, g, 0.14, H, 0, 0.07, kenar);
    f.kutu(f.L - 0.14, g, f.L + 0.02, H, 0, 0.07, kenar);
  });
  kirma(k, wu, du, H, 1.55 + rn() * 0.4, 0.75, KIREMITLER[Math.floor(rn() * KIREMITLER.length)], { r: Math.floor(rn() * 250) });
  k.cik();
  const p = w * 0.36;
  for (const x of [-p, 0, p]) {
    k.dort([x - 0.08, g - 0.9, d / 2 + 0.02], [x + 0.08, g - 0.9, d / 2 + 0.02], [x + 0.08, g, d / 2 + cik], [x - 0.08, g, d / 2 + cik], koyu(renk, 0.75));
  }
  baca(k, w * 0.22, H + 0.6, -d * 0.12, 1.7, rn, 0.7);
  return H + 1.6;
}

function kucukEv(k, w, d, rn, o = {}) {
  const renk = o.renk || SIVALAR[Math.floor(rn() * SIVALAR.length)];
  const h = o.h || 3.3;
  k.kutu(0, -4, 0, w, 4 + h, d, renk, { m: o.m || M.SIVA, zemin: 0, r: Math.floor(rn() * 250) });
  const f = k.cephe(-w / 2, d / 2, w / 2, d / 2);
  if (o.dukkanlar) dukkan(k, f, 0.3, w - 0.3, 0, 2.95, o.dukkanlar[0].yazi, rn, o.dukkanlar[0]);
  else {
    kapi(k, f, w * 0.26, 0, 1.0, 2.1, AHSAPLAR[Math.floor(rn() * AHSAPLAR.length)]);
    for (let u = w * 0.58; u < w - 0.6; u += 1.7) pencere(k, f, u, 1.0, 0.95, 1.2, rn);
  }
  for (const c of [[w / 2, d / 2, w / 2, -d / 2], [-w / 2, -d / 2, -w / 2, d / 2]]) {
    const g = k.cephe(...c);
    if (rn() < 0.8) pencere(k, g, g.L * 0.5, 1.0, 0.95, 1.2, rn);
  }
  if (o.besik) besik(k, w, d, h, 1.7, 0.45, KIREMITLER[Math.floor(rn() * 4)], renk, o.m || M.SIVA);
  else kirma(k, w, d, h, 1.35, 0.5, KIREMITLER[Math.floor(rn() * 4)]);
  baca(k, w * 0.25, h + 0.3, -d * 0.15, 1.6, rn, 0.6);
}

function depo(k, w, d, h, rn, yazi, o = {}) {
  const renk = o.renk || 0x8a5f4b;
  k.kutu(0, -3, 0, w, 3 + h, d, renk, { m: M.TUGLA, zemin: 0 });
  const f = k.cephe(-w / 2, d / 2, w / 2, d / 2);
  f.kutu(w * 0.5 - 1.7, 0, w * 0.5 + 1.7, 2.9, 0, 0.1, 0x4b4038);
  f.dort(w * 0.5 - 1.5, 0, w * 0.5 + 1.5, 2.7, 0.13, 0x59685f, { m: M.SAC });
  for (const u of [w * 0.14, w * 0.86]) pencere(k, f, u, 1.9, 1.1, 0.9, rn, { cerceve: 0x9a8f7e });
  for (const c of [[w / 2, d / 2, w / 2, -d / 2], [-w / 2, -d / 2, -w / 2, d / 2]]) {
    const g = k.cephe(...c);
    for (let u = 1.5; u < g.L - 1; u += 2.6) pencere(k, g, u, 2.2, 1.1, 0.8, rn, { cerceve: 0x9a8f7e });
  }
  besik(k, w, d, h, 1.8, 0.4, 0x6d6156, renk, M.TUGLA);
  if (yazi)
    k.tabela.push({
      q: [f.pt(w * 0.5 - 2.1, 3.05, 0.14), f.pt(w * 0.5 + 2.1, 3.05, 0.14), f.pt(w * 0.5 + 2.1, 3.75, 0.14), f.pt(w * 0.5 - 2.1, 3.75, 0.14)].map((v) => k.dunya(...v)),
      yazi,
      fon: 0x2c241d,
      neon: 0,
      sokak: k.sokak,
      kimlik: o.kimlik || "",
    });
}

function fener(k, x, z, y, o = {}) {
  const h = o.h || 3.9;
  k.kutu(x, y, z, 0.34, 0.5, 0.34, 0x2e2f2d);
  k.boru(x, y + 0.5, z, 0.09, 0.06, h - 0.5, 6, 0x353735);
  k.kutu(x, y + h - 0.35, z, 0.9, 0.06, 0.06, 0x353735);
  k.kutu(x, y + h, z, 0.36, 0.5, 0.36, 0xffd9a0, { m: M.ISIK, r: 40 });
  k.boru(x, y + h + 0.5, z, 0.32, 0.03, 0.26, 6, 0x2e2f2d);
  const p = k.dunya(x, y + h + 0.2, z);
  k.isik.push({ x: p[0], y: p[1], z: p[2], renk: [1, 0.68, 0.36], guc: 1.55, r: 11, sokak: k.sokak });
  k.hale.push({ x: p[0], y: p[1], z: p[2], boy: 3.4, renk: [1, 0.72, 0.4], sokak: k.sokak, tur: 0 });
}

function cinar(k, x, z, y, r, h, rn, col = 0x5d6b3a) {
  k.boru(x, y - 0.5, z, 0.5 * (r / 3), 0.28 * (r / 3), h * 0.62, 7, 0x6a5847, { duz: true });
  for (let i = 0; i < 4; i += 1) {
    const a = rn() * TAU;
    const q = 0.35 + rn() * 0.45;
    k.gir(x, y + h * 0.42, z, a);
    k.dort([0, 0, -0.1], [r * q, h * 0.2, -0.06], [r * q, h * 0.2 + 0.18, 0.06], [0, 0.35, 0.1], 0x6a5847);
    k.cik();
  }
  const buyuk = r > 3;
  k.topak(x, y + h * 0.78, z, r * (buyuk ? 0.62 : 0.78), col, rn, buyuk ? { seg: 10, satir: 7 } : {});
  const n = buyuk ? 11 : 5;
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * TAU * (buyuk ? 2 : 1) + rn() * 0.6;
    const q = r * (buyuk ? (i % 2 ? 0.68 : 0.42) : 0.55);
    k.topak(x + Math.cos(a) * q, y + h * ((buyuk && i % 2 === 0 ? 0.84 : 0.62) + rn() * 0.14), z + Math.sin(a) * q, r * ((buyuk ? 0.26 : 0.42) + rn() * (buyuk ? 0.12 : 0.18)), kat(col, 0x8a8a44, rn() * 0.5), rn);
  }
}
function selvi(k, x, z, y, h, rn) {
  k.boru(x, y - 0.4, z, 0.14, 0.12, 1, 5, 0x5a4a3c);
  k.topak(x, y + h * 0.5, z, h * 0.2, 0x37482f, rn, { bas: 2.6, sw: 0.35 });
}
function saksi(k, x, z, y, rn) {
  k.boru(x, y, z, 0.2, 0.25, 0.42, 6, [0xa65a3a, 0x3e6a78, 0xb7a14e][Math.floor(rn() * 3)], { duz: true });
  k.topak(x, y + 0.62, z, 0.3, [0x5f7a3c, 0x4c6a3a, 0x9a4a50][Math.floor(rn() * 3)], rn, { sw: 0.2 });
}
function masa(k, x, z, y, rn) {
  k.boru(x, y, z, 0.07, 0.05, 0.72, 5, 0x3d3129);
  k.boru(x, y + 0.72, z, 0.52, 0.52, 0.06, 9, 0x9b7a52, { kapak: 0xb08a5e });
  for (let i = 0; i < 3; i += 1) {
    const a = (i / 3) * TAU + rn() * 0.7;
    k.gir(x + Math.cos(a) * 0.95, y, z + Math.sin(a) * 0.95, -a + Math.PI / 2);
    k.kutu(0, 0.42, 0, 0.42, 0.06, 0.42, 0x8a6a45);
    k.kutu(-0.17, 0, -0.17, 0.05, 0.42, 0.05, 0x5a4632);
    k.kutu(0.17, 0, -0.17, 0.05, 0.42, 0.05, 0x5a4632);
    k.kutu(-0.17, 0, 0.17, 0.05, 0.42, 0.05, 0x5a4632);
    k.kutu(0.17, 0, 0.17, 0.05, 0.42, 0.05, 0x5a4632);
    k.cik();
  }
}
function sandik(k, x, z, y, b, ry, rn) {
  k.gir(x, y, z, ry);
  k.kutu(0, 0, 0, b, b * 0.78, b, [0x9b7850, 0x86663f, 0xa98458][Math.floor(rn() * 3)], { m: M.TAHTA });
  k.cik();
}
function fici(k, x, z, y, col) {
  k.boru(x, y, z, 0.36, 0.4, 0.48, 9, col);
  k.boru(x, y + 0.48, z, 0.4, 0.36, 0.48, 9, col, { kapak: koyu(col, 0.8) });
}
/** Pennant line in the owner's colour between two world points. */
function flama(k, a, b, sarkma, n) {
  for (let i = 0; i < n; i += 1) {
    const t0 = (i + 0.08) / n;
    const t1 = (i + 0.92) / n;
    const y = (t) => karis(a[1], b[1], t) - Math.sin(t * Math.PI) * sarkma;
    const P = (t, dy) => [karis(a[0], b[0], t), y(t) - dy, karis(a[2], b[2], t)];
    const m = P((t0 + t1) / 2, 0.72);
    k.uc(P(t0, 0), m, P(t1, 0), 0xd9cbb0, { m: M.BAYRAK, own: i % 2 ? 255 : 90, sw: [0, 0.9, 0] });
  }
}
function lambaDizisi(k, a, b, sarkma, n, renk = 0xffd28a) {
  for (let i = 0; i <= n; i += 1) {
    const t = i / n;
    const x = karis(a[0], b[0], t);
    const y = karis(a[1], b[1], t) - Math.sin(t * Math.PI) * sarkma;
    const z = karis(a[2], b[2], t);
    k.kutu(x, y - 0.12, z, 0.16, 0.2, 0.16, renk, { m: M.ISIK, r: 10 });
    if (i % 2 === 0) k.hale.push({ x, y, z, boy: 0.9, renk: [1, 0.78, 0.45], sokak: k.sokak, tur: 0 });
  }
}
function tel(k, a, b, sark, col = 0x1d1d1d) {
  const n = 7;
  for (let i = 0; i < n; i += 1) {
    const P = (t, d) => [karis(a[0], b[0], t), karis(a[1], b[1], t) - Math.sin(t * Math.PI) * sark + d, karis(a[2], b[2], t)];
    k.dort(P(i / n, -0.025), P((i + 1) / n, -0.025), P((i + 1) / n, 0.025), P(i / n, 0.025), col);
    k.dort(P((i + 1) / n, -0.025), P(i / n, -0.025), P(i / n, 0.025), P((i + 1) / n, 0.025), col);
  }
}

/* ---------------------------------------------------------------- builders */

function araziKur(k) {
  const s = 1.5;
  const nx = Math.round((SINIR.x1 - SINIR.x0) / s);
  const nz = Math.round((SINIR.z1 - SINIR.z0) / s);
  const Y = [];
  for (let j = 0; j <= nz; j += 1) {
    const row = [];
    for (let i = 0; i <= nx; i += 1) {
      const x = SINIR.x0 + i * s;
      const z = SINIR.z0 + j * s;
      const su = z > kiyi(x);
      const yu = yolUzakligi(x, z);
      row.push({ x, z, su, yu, y: su ? Math.max(-3, -0.25 - (z - kiyi(x)) * 0.55) : zemin(x, z) - (yu < 0.4 ? 0.2 : 0) });
    }
    Y.push(row);
  }
  const base = k.p.length / 3;
  const N = nx + 1;
  for (let j = 0; j <= nz; j += 1)
    for (let i = 0; i <= nx; i += 1) {
      const q = Y[j][i];
      const l = Y[j][Math.max(0, i - 1)].y;
      const r = Y[j][Math.min(nx, i + 1)].y;
      const u = Y[Math.max(0, j - 1)][i].y;
      const d = Y[Math.min(nz, j + 1)][i].y;
      const n = [l - r, 2 * s, u - d];
      const L = Math.hypot(...n);
      const b = bolge(q.x, q.z);
      const cim = kis((q.yu - 1.2) / 5, 0, 1);
      const c = kat(kat(0x8f8571, 0x857a64, hash2(q.x, q.z)), 0x76804f, cim * 0.7 * (0.55 + hash2(q.z, q.x) * 0.45));
      k.sokak = b.i;
      k.nokta([q.x, q.y, q.z], n[0] / L, n[1] / L, n[2] / L, c, q.x, q.z, M.TOPRAK, Math.round(kis(b.sinir * 24, 0, 255)), 70, 0, 1);
    }
  for (let j = 0; j < nz; j += 1)
    for (let i = 0; i < nx; i += 1) {
      const q = [Y[j][i], Y[j][i + 1], Y[j + 1][i], Y[j + 1][i + 1]];
      if (q.every((v) => v.su && v.y < -2.6)) continue;
      const a = base + j * N + i;
      k.i.push(a, a + N, a + 1, a + 1, a + N, a + N + 1);
    }
  return Y;
}

/** Cut edge of the model: soil layers down to the wooden base. */
function kenarKur(k) {
  k.sokak = YOK;
  const alt = -3.6;
  const s = 1.5;
  const yuz = (ax, az, bx, bz) => {
    const L = Math.hypot(bx - ax, bz - az);
    const n = Math.round(L / s);
    for (let i = 0; i < n; i += 1) {
      const t0 = i / n;
      const t1 = (i + 1) / n;
      const x0 = karis(ax, bx, t0);
      const z0 = karis(az, bz, t0);
      const x1 = karis(ax, bx, t1);
      const z1 = karis(az, bz, t1);
      const y0 = z0 > kiyi(x0) ? SU_Y - 0.12 : zemin(x0, z0);
      const y1 = z1 > kiyi(x1) ? SU_Y - 0.12 : zemin(x1, z1);
      const su = z0 > kiyi(x0) || z1 > kiyi(x1);
      k.dort([x0, alt, z0], [x1, alt, z1], [x1, y1, z1], [x0, y0, z0], su ? 0x1d4650 : 0x6b5440, { m: su ? M.DUZ : M.KATMAN, uv: [[L * t0, alt], [L * t1, alt], [L * t1, y1], [L * t0, y0]], g: su ? [0.35, 0.35, 0.95, 0.95] : [0.55, 0.55, 1, 1] });
    }
  };
  const { x0, x1, z0, z1 } = SINIR;
  yuz(x0, z1, x1, z1);
  yuz(x1, z1, x1, z0);
  yuz(x1, z0, x0, z0);
  yuz(x0, z0, x0, z1);
  // wooden plinth
  const t = 1.7;
  const c = 0x4a3324;
  k.kutu(0, alt - 2.1, 0, x1 - x0 + t * 2, 2.1, z1 - z0 + t * 2, c, { m: M.TAHTA, alt: 0.6 });
  k.kutu(0, alt - 2.5, 0, x1 - x0 + t * 3, 0.5, z1 - z0 + t * 3, koyu(c, 0.75), { m: M.TAHTA, alt: 0.8 });
}

/** True when a point lies on the carriageway of another road. */
function yolUstu(x, z, haric) {
  for (const y of YOLLAR) {
    if (y === haric) continue;
    const p = y.p;
    for (let i = 0; i < p.length - 1; i += 1) {
      const dx = p[i + 1][0] - p[i][0];
      const dz = p[i + 1][1] - p[i][1];
      const t = kis(((x - p[i][0]) * dx + (z - p[i][1]) * dz) / (dx * dx + dz * dz || 1), 0, 1);
      if (Math.hypot(x - p[i][0] - dx * t, z - p[i][1] - dz * t) < y.w + 0.25) return true;
    }
  }
  return false;
}

function yolKur(k, yol, Y) {
  const kot = YOLLAR.indexOf(yol) * 0.006;
  const p = yol.p;
  const n = p.length;
  const yan = p.map((q, i) => {
    const a = p[Math.max(0, i - 1)];
    const b = p[Math.min(n - 1, i + 1)];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
  });
  let s = 0;
  const yy = p.map((q) => Y(q[0], q[1]));
  for (let i = 0; i < n - 1; i += 1) {
    const L = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]);
    const P = (j, o, dy) => [p[j][0] + yan[j][0] * o, yy[j] + dy + kot, p[j][1] + yan[j][1] * o];
    k.sokak = bolge(p[i][0], p[i][1]).i;
    const w = yol.w;
    const e = yol.w + yol.kaldirim;
    k.dort(P(i, w, 0.06), P(i + 1, w, 0.06), P(i + 1, -w, 0.06), P(i, -w, 0.06), 0x6e6860, { m: M.ARNAVUT, own: 70, uv: [[s, w], [s + L, w], [s + L, -w], [s, -w]] });
    for (const t of [1, -1]) {
      const om = P(i, (w + yol.kaldirim * 0.6) * t, 0);
      const on = P(i + 1, (w + yol.kaldirim * 0.6) * t, 0);
      if (yolUstu(om[0], om[2], yol) || yolUstu(on[0], on[2], yol)) continue;
      const A = P(i, w * t, 0.2);
      const B = P(i + 1, w * t, 0.2);
      const C = P(i + 1, e * t, 0.2);
      const D = P(i, e * t, 0.2);
      const o = { m: M.KALDIRIM, own: 110, uv: [[s, 0], [s + L, 0], [s + L, yol.kaldirim], [s, yol.kaldirim]] };
      if (t > 0) k.dort(D, C, B, A, 0x9a9184, { ...o, uv: [o.uv[3], o.uv[2], o.uv[1], o.uv[0]] });
      else k.dort(A, B, C, D, 0x9a9184, o);
      const A0 = P(i, w * t, 0.02);
      const B0 = P(i + 1, w * t, 0.02);
      if (t > 0) k.dort(B0, A0, A, B, 0xb3a999, { own: 200, m: M.DUZ });
      else k.dort(A0, B0, B, A, 0xb3a999, { own: 200, m: M.DUZ });
      const C0 = P(i + 1, e * t, -0.5);
      const D0 = P(i, e * t, -0.5);
      if (t > 0) k.dort(D0, C0, C, D, 0x857c70);
      else k.dort(C0, D0, D, C, 0x857c70);
    }
    s += L;
  }
}

/* --------------------------------------------------------------- placement */

function koseler(x, z, w, d, ry, pay) {
  const c = Math.cos(ry);
  const s = Math.sin(ry);
  return [
    [-w / 2 - pay, -d / 2 - pay],
    [w / 2 + pay, -d / 2 - pay],
    [w / 2 + pay, d / 2 + pay],
    [-w / 2 - pay, d / 2 + pay],
  ].map(([a, b]) => [x + a * c + b * s, z - a * s + b * c]);
}
/** Separating-axis overlap test for two convex quads. */
export function kesisir(A, B) {
  for (const P of [A, B])
    for (let i = 0; i < 4; i += 1) {
      const a = P[i];
      const b = P[(i + 1) % 4];
      const nx = b[1] - a[1];
      const nz = a[0] - b[0];
      let a0 = 1e9;
      let a1 = -1e9;
      let b0 = 1e9;
      let b1 = -1e9;
      for (const q of A) {
        const v = q[0] * nx + q[1] * nz;
        a0 = Math.min(a0, v);
        a1 = Math.max(a1, v);
      }
      for (const q of B) {
        const v = q[0] * nx + q[1] * nz;
        b0 = Math.min(b0, v);
        b1 = Math.max(b1, v);
      }
      if (a1 <= b0 || b1 <= a0) return false;
    }
  return true;
}

class Plan {
  constructor(k) {
    this.k = k;
    this.dolu = [];
    this.binalar = [];
  }
  /** Reserve ground without building on it. */
  ayir(x, z, w, d, ry = 0) {
    this.dolu.push(koseler(x, z, w, d, ry, 0));
  }
  uygun(x, z, w, d, ry, pay = 0.3) {
    const q = koseler(x, z, w, d, ry, pay);
    for (const v of q) if (v[0] < SINIR.x0 + 0.5 || v[0] > SINIR.x1 - 0.5 || v[1] < SINIR.z0 + 0.5 || v[1] > kiyi(v[0]) - 2 || v[1] > SINIR.z1 - 1) return false;
    const c = Math.cos(ry);
    const s = Math.sin(ry);
    for (let i = 0; i <= 4; i += 1)
      for (let j = 0; j <= 4; j += 1) {
        const a = (i / 4 - 0.5) * w;
        const b = (j / 4 - 0.5) * d;
        if (yolUzakligi(x + a * c + b * s, z - a * s + b * c) < 0.1) return false;
      }
    return !this.dolu.some((o) => kesisir(q, o));
  }
  /** Run a builder in a local frame standing on the ground. */
  kur(x, z, w, d, ry, fn, o = {}) {
    const k = this.k;
    const y = o.y == null ? zemin(x, z) + (o.dy || 0) : o.y;
    if (!o.serbest) this.dolu.push(koseler(x, z, w, d, ry, 0.1));
    k.sokak = o.sokak == null ? bolge(x, z).i : o.sokak;
    k.gir(x, y, z, ry);
    const h = fn(k, y);
    k.cik();
    this.binalar.push({ x, z, w, d, ry, y, h: typeof h === "number" ? h : 5, sokak: k.sokak });
    return y;
  }
}

/* ---------------------------------------------------------- the six streets */

const S = (id) => SOKAKLAR.indexOf(id);

function meydan(k, x, z, w, d, ry, y, col, own = 96, m = M.KALDIRIM) {
  k.gir(x, y, z, ry);
  const n = Math.max(2, Math.round(w / 2));
  const t = Math.max(2, Math.round(d / 2));
  for (let i = 0; i < n; i += 1)
    for (let j = 0; j < t; j += 1) {
      const x0 = -w / 2 + (w * i) / n;
      const x1 = -w / 2 + (w * (i + 1)) / n;
      const z0 = -d / 2 + (d * j) / t;
      const z1 = -d / 2 + (d * (j + 1)) / t;
      k.dort([x0, 0.12, z1], [x1, 0.12, z1], [x1, 0.12, z0], [x0, 0.12, z0], col, { m, own, uv: [[x0, z1], [x1, z1], [x1, z0], [x0, z0]] });
    }
  k.duvar(-w / 2, d / 2, w / 2, d / 2, -1.4, 0.12, 0x8a8175, { m: M.TAS });
  k.duvar(w / 2, d / 2, w / 2, -d / 2, -1.4, 0.12, 0x8a8175, { m: M.TAS });
  k.duvar(w / 2, -d / 2, -w / 2, -d / 2, -1.4, 0.12, 0x8a8175, { m: M.TAS });
  k.duvar(-w / 2, -d / 2, -w / 2, d / 2, -1.4, 0.12, 0x8a8175, { m: M.TAS });
  k.cik();
}

function kirikAvlu(P, rn, N) {
  const k = P.k;
  k.sokak = S("st_fevzi");
  const y = 3.4;
  meydan(k, -33, 0, 19, 13, 0, y, 0xa3988a);
  P.ayir(-33, 0, 19, 13);
  // the big plane tree and the tables under it
  cinar(k, -34.5, 0.4, y + 0.1, 4.3, 9.6, rn, 0x66703a);
  k.boru(-34.5, y + 0.12, 0.4, 1.35, 1.3, 0.42, 10, 0x8c8376, { kapak: 0x6a5a45, m: M.TAS });
  for (const [x, z] of [[-39.2, -2.8], [-36.8, -4.2], [-38.4, 2.4], [-30.6, -3.6]]) masa(k, x, z, y + 0.12, rn);
  N.kahveMasa = [[-39.2, -2.8], [-36.8, -4.2], [-38.4, 2.4], [-30.6, -3.6]].map(([x, z]) => [x, y + 0.12, z]);
  // the coffee house
  P.kur(-36.5, -10.4, 13, 7, 0, (q) => {
    const h = apartman(q, 13, 7, 2, rn, { renk: 0xb98c62, faz: 1, dukkanlar: [{ yazi: "KIRAATHANE", kimlik: "kahve", neon: 1, fon: 0x4a1f16 }, { yazi: "BÜFE", fon: 0x23324a }] });
    return h;
  }, { y: y });
  N.kahve = [-39.8, y, -5.4];
  // grocer on the right of the courtyard
  P.kur(-25.6, -10.2, 6.6, 6.6, 0, (q) => ahsapEv(q, 6.6, 6.6, 1, rn, { renk: 0x7b5742, cumba: 0.6, dukkanlar: [{ yazi: "BAKKAL KEMAL", kimlik: "hedef", fon: 0x1f4038 }] }), { y: y });
  // broken arch: the courtyard's name
  k.gir(-43.4, y, 1.2, Math.PI / 2);
  for (const x of [-2.3, 2.3]) k.kutu(x, -1, 0, 1.1, x > 0 ? 4.6 : 5.6, 1.1, 0x9c9282, { m: M.TAS });
  for (let i = 0; i < 5; i += 1) {
    const a = Math.PI - i * 0.36;
    k.gir(Math.cos(a) * 2.3, 4.4 + Math.sin(a) * 1.5, 0, 0);
    k.kutu(0, -0.3, 0, 0.9, 0.7, 1.0, 0xa69b8a, { m: M.TAS });
    k.cik();
  }
  k.cik();
  sandik(k, -42.2, 3.2, y, 0.7, 0.4, rn);
  for (const [x, z, b, r] of [[-41.6, 3.9, 0.55, 0.9], [-44.6, 4.6, 0.8, 0.2], [-42.9, 4.9, 0.5, 1.2]]) {
    k.gir(x, y - 0.1, z, r);
    k.kutu(0, 0, 0, b, b * 0.7, b * 0.8, 0x9c9282, { m: M.TAS });
    k.cik();
  }
  // fountain
  k.boru(-27.4, y + 0.12, 2.2, 1.5, 1.4, 0.5, 8, 0xa79c8c, { kapak: 0x49707a, m: M.TAS });
  k.kutu(-27.4, y + 0.12, 2.2, 0.7, 2.3, 0.7, 0xb0a595, { m: M.TAS });
  k.kubbe(-27.4, y + 2.42, 2.2, 0.52, 0x7f8a8c, { seg: 8, kat: 3, alem: true });
  // lamps, pennants, flower pots
  for (const [x, z] of [[-44.2, -5], [-24.6, -3.6], [-24.9, 5.4], [-41.2, 5.8]]) fener(k, x, z, y + 0.1);
  flama(k, [-43.1, y + 6.9, -6.25], [-24.6, y + 4.5, -3.6], 0.9, 18);
  flama(k, [-41.2, y + 4.4, 5.8], [-24.9, y + 4.4, 5.4], 1.0, 16);
  lambaDizisi(k, [-41.5, y + 3.9, -5.6], [-31, y + 3.9, -5.6], 0.5, 12);
  for (const x of [-42.4, -29.6, -28.9]) saksi(k, x, -6.1, y + 0.12, rn);
  // night club further up the back road
  P.kur(-49.5, -11.6, 9, 7.4, 0.12, (q) => apartman(q, 9, 7.4, 1, rn, { renk: 0x6f4a50, faz: 2, dukkanlar: [{ yazi: "PAVYON", kimlik: "e103", neon: 2, fon: 0x2a0f1c }] }));
  N.e103 = [-49, 6, -7.4];
  N.kose = [-23.6, y + 0.1, 7.2];
  N.araba = [-43.2, y, 7.6, 0.1];
}

function bakirEsik(P, rn, N) {
  const k = P.k;
  k.sokak = S("st_aksem");
  P.kur(-3.4, -23.4, 10, 6.6, 0.02, (q) => apartman(q, 10, 6.6, 3, rn, { renk: 0xc7a27e, dukkanlar: [{ yazi: "BERBER NECATİ", kimlik: "e101", fon: 0xe9e2d2 }, { yazi: "BAKIRCI", kimlik: "hedef", fon: 0x5a2f16 }] }));
  const y = zemin(-3.4, -19.6);
  N.e101 = [-6, y, -19];
  // barber pole
  k.gir(-8.75, y, -19.75, 0);
  k.boru(0, 1.2, 0, 0.16, 0.16, 1.3, 10, 0xe8e2d4, { m: M.PERDE, uv: null });
  k.boru(0, 2.5, 0, 0.2, 0.12, 0.2, 10, 0xc9a24a, { kapak: true });
  k.boru(0, 1.0, 0, 0.12, 0.2, 0.2, 10, 0xc9a24a);
  k.cik();
  // copper on show
  for (const [x, s] of [[0.2, 0.5], [1.0, 0.36], [1.7, 0.44]]) k.boru(x, y + 0.02, -19.3, s, s * 0.72, s * 0.8, 9, 0xc8783a, { kapak: 0x8a4a20 });
  P.kur(-3.6, -31.2, 7.4, 6, 0.06, (q) => ahsapEv(q, 7.4, 6, 2, rn, { renk: 0x8a5e45 }));
  P.kur(-19.4, -22.8, 7, 7, 0.05, (q) => apartman(q, 7, 7, 3, rn, { renk: 0x97a5a4, dukkanlar: [{ yazi: "SARRAF", kimlik: "e105", fon: 0x2c241d }] }));
  N.e105 = [-19.4, zemin(-19.4, -18.6), -18.4];
  P.kur(12.6, -23.4, 6.6, 6.4, -0.05, (q) => ahsapEv(q, 6.6, 6.4, 2, rn, { renk: 0x5b5148, dukkanlar: [{ yazi: "TERZİ AYLA", kimlik: "k_ayla", fon: 0x5b1f1c }] }));
  const a = [-15.6, zemin(-15.6, -20) + 6, -20];
  const b = [-8.6, zemin(-8.6, -20.4) + 6.4, -20.4];
  flama(k, a, b, 0.6, 8);
  camasir(k, [-16, -26.5], [-7.4, -27.5], zemin(-12, -27) + 6.6, rn);
  camasir(k, [1.6, -28], [9.6, -27], zemin(6, -28) + 6.4, rn);
  flama(k, [1.6, y + 6.2, -20.2], [9.3, y + 6, -20.4], 0.6, 8);
  for (const [x, z] of [[-16.9, -13.2], [3.2, -13.9], [-10.7, -29.6], [4.9, -31.5]]) fener(k, x, z, zemin(x, z) + 0.1);
}

function minare(k, x, z, y, h) {
  k.kutu(x, y - 1, z, 1.5, 3.6, 1.5, 0xb9b09f, { m: M.TAS });
  k.boru(x, y + 2.6, z, 0.72, 0.62, h * 0.62, 12, 0xc6bdac, { m: M.TAS });
  const s = y + 2.6 + h * 0.62;
  k.boru(x, s - 0.7, z, 0.62, 1.12, 0.7, 12, 0xb4ab9a);
  k.boru(x, s, z, 1.12, 1.12, 0.55, 12, 0xc6bdac, { kapak: 0x9a9284, m: M.PARMAK });
  k.boru(x, s, z, 0.5, 0.46, h * 0.16, 12, 0xc6bdac, { m: M.TAS });
  k.boru(x, s + h * 0.16, z, 0.62, 0.04, h * 0.22, 12, 0x66757a, { m: M.KURSUN });
  k.boru(x, s + h * 0.38 - 0.1, z, 0.07, 0.03, 0.8, 5, 0xd9b45a);
  return [x, s + 0.8, z];
}

function ciftKandil(P, rn, N) {
  const k = P.k;
  k.sokak = S("st_carsamba");
  const y = 10.4;
  meydan(k, 30, -26, 22, 16, 0, y, 0xaaa091);
  P.ayir(30, -26, 22, 16);
  // small neighbourhood mosque with two minarets
  const cx = 30;
  const cz = -30.6;
  const Y = y + 0.12;
  k.gir(cx, Y, cz, 0);
  k.kutu(0, 0, 0, 9.6, 5.2, 9, 0xc3b9a7, { m: M.TAS, zemin: 0, alt: 0.8 });
  k.kutu(0, 5.2, 0, 8.4, 1.1, 8, 0xb6ac9a, { m: M.TAS });
  k.boru(0, 6.3, 0, 3.9, 3.9, 1.0, 16, 0xbfb5a3, { m: M.TAS });
  k.kubbe(0, 7.3, 0, 3.95, 0x7c898e, { alem: true, bas: 0.86 });
  for (const [x, z] of [[-3.7, 3.4], [3.7, 3.4], [-3.7, -3.4], [3.7, -3.4]]) k.kubbe(x, 6.3, z, 0.9, 0x7c898e, { seg: 8, kat: 3 });
  const f = k.cephe(-4.8, 4.5, 4.8, 4.5);
  for (const u of [1.3, 3.0, 6.6, 8.3]) f.dort(u - 0.5, 1.4, u + 0.5, 3.7, 0.05, 0xe9dfcb, { m: M.PENCERE, r: 20, birim: true });
  f.dort(4.0, 0, 5.6, 3.0, 0.06, 0x5a4028, { m: M.KAPI, birim: true });
  for (const c of [[4.8, 4.5, 4.8, -4.5], [-4.8, -4.5, -4.8, 4.5]]) {
    const g = k.cephe(...c);
    for (const u of [1.8, 4.5, 7.2]) g.dort(u - 0.5, 1.4, u + 0.5, 3.7, 0.05, 0xe9dfcb, { m: M.PENCERE, r: 26, birim: true });
  }
  // portico
  for (const x of [-4.2, -1.4, 1.4, 4.2]) k.boru(x, 0, 7.1, 0.2, 0.18, 2.9, 8, 0xd2c9b8);
  k.kutu(0, 2.9, 5.9, 9.4, 0.4, 2.9, 0xb6ac9a, { m: M.TAS });
  for (const x of [-2.8, 0, 2.8]) k.kubbe(x, 3.3, 5.9, 1.25, 0x7c898e, { seg: 10, kat: 3 });
  const m1 = minare(k, -6.1, 1.6, 0, 13.5);
  const m2 = minare(k, 6.1, 1.6, 0, 13.5);
  lambaDizisi(k, m1, m2, 1.5, 18, 0xffe0a0);
  lambaDizisi(k, [m1[0], m1[1] - 1.2, m1[2]], [m2[0], m2[1] - 1.2, m2[2]], 1.7, 14, 0xffe0a0);
  k.cik();
  k.isik.push({ x: cx, y: Y + 3.4, z: cz + 8.6, renk: [1, 0.78, 0.46], guc: 1.1, r: 10, sokak: k.sokak });
  selvi(k, 21.4, -31.8, Y, 6.4, rn);
  selvi(k, 38.7, -32.4, Y, 7, rn);
  selvi(k, 40.1, -29.2, Y, 5.4, rn);
  cinar(k, 21.8, -23.4, Y, 2.3, 5.4, rn, 0x5e7040);
  // market stalls
  const tz = -19.9;
  [[23.2, 0xc7503a], [26.2, 0x3e7a5e], [29.2, 0xd6a23c], [32.2, 0x3f6f94], [35.2, 0xb8567a]].forEach(([x, c], i) => {
    k.gir(x, Y, tz + (i % 2) * 0.4, (i - 2) * 0.03);
    for (const [a, b] of [[-1.1, -0.8], [1.1, -0.8], [-1.1, 0.8], [1.1, 0.8]]) k.kutu(a, 0, b, 0.07, 2.2, 0.07, 0x5a4632);
    k.dort([-1.35, 1.95, 1.15], [1.35, 1.95, 1.15], [1.35, 2.5, 0], [-1.35, 2.5, 0], c, { m: M.TENTE, uv: [[0, 0], [2.7, 0], [2.7, 1], [0, 1]] });
    k.dort([1.35, 1.95, -1.15], [-1.35, 1.95, -1.15], [-1.35, 2.5, 0], [1.35, 2.5, 0], c, { m: M.TENTE, uv: [[0, 0], [2.7, 0], [2.7, 1], [0, 1]] });
    k.kutu(0, 0, 0.1, 2.1, 0.8, 1.1, 0x8a6a45, { m: M.TAHTA });
    const mal = [0xd98a2b, 0x7fa04a, 0xc0432f, 0xe2c04a, 0x8a4a7a][i];
    for (let q = 0; q < 6; q += 1) k.topak(-0.8 + (q % 3) * 0.8, 0.92, q < 3 ? -0.12 : 0.36, 0.26, mal, rn, { sw: 0 });
    k.cik();
  });
  N.pazar = [29.2, Y, -18.4];
  P.kur(14.8 + 6.2, -19.4 + 1.2, 0.1, 0.1, 0, () => 0, { serbest: true });
  // tea house by the market (Kahve ve okey) and the target shop
  P.kur(45, -20.8 - 4.8, 7, 6.2, -0.35, (q) => kucukEv(q, 7, 6.2, rn, { h: 3.5, renk: 0xc9b790, dukkanlar: [{ yazi: "KAHVE · OKEY", kimlik: "e102", fon: 0x1f4038 }] }), { y: zemin(45, -25.6) });
  N.e102 = [43.6, zemin(43.6, -21.4), -21.4];
  for (const [x, z] of [[20.2, -17.2], [38.8, -18.6], [24.8, -22.4], [36, -22.4]]) fener(k, x, z, z < -18.4 && x > 20 && x < 40 ? Y : zemin(x, z) + 0.1);
  flama(k, [20.2, Y + 4.1, -17.4], [38.8, Y + 4.1, -18.6], 1.1, 18);
  // open-air cinema
  P.kur(45.5, -37.2, 11, 8.6, 0, (q) => {
    q.kutu(0, -2, -3.9, 8.6, 7.6, 0.4, 0x8b7d6c, { m: M.SIVA });
    q.dort([-3.9, 1.0, -3.66], [3.9, 1.0, -3.66], [3.9, 5.2, -3.66], [-3.9, 5.2, -3.66], 0xf2eee2, { m: M.PERDE, r: 200, uv: [[0, 0], [1, 0], [1, 1], [0, 1]] });
    for (let i = 0; i < 4; i += 1) for (let j = 0; j < 8; j += 1) q.kutu(-3.5 + j, 0, -0.6 + i * 1.15, 0.5, 0.5, 0.45, [0x7a2f28, 0x2f4a5a][(i + j) % 2]);
    q.kutu(0, 0, 4.1, 11, 1.5, 0.24, 0x9b8f7d, { m: M.SIVA });
    q.kutu(-5.4, 0, 0, 0.24, 1.5, 8.2, 0x9b8f7d, { m: M.SIVA });
    q.kutu(5.4, 0, 0, 0.24, 1.5, 8.2, 0x9b8f7d, { m: M.SIVA });
    q.isik.push({ x: q.d.x, y: q.d.y + 3, z: q.d.z - 1.5, renk: [0.62, 0.74, 1], guc: 1.2, r: 9, sokak: q.sokak });
  });
  P.kur(17.6, -19.9 - 1.6, 5.8, 6, 0.03, (q) => apartman(q, 5.8, 6, 2, rn, { renk: 0xd2c3a2, dukkanlar: [{ yazi: "KUYUMCU", kimlik: "hedef", fon: 0x23324a }] }));
}

function kulMerdiven(P, rn, N) {
  const k = P.k;
  k.sokak = S("st_macar");
  const y = 7.2;
  meydan(k, 46.6, 0.6, 15, 12, 0, y, 0x8f887e);
  P.ayir(46.6, 0.6, 15, 12.4);
  // rival clubhouse: the target of this street
  P.kur(46.6, -9.2, 9.4, 6.4, 0, (q) => apartman(q, 9.4, 6.4, 2, rn, { renk: 0x8b8a86, faz: 1, dukkanlar: [{ yazi: "LOKAL", kimlik: "hedef", neon: 3, fon: 0x1d1a18 }, { yazi: "TOMBALA", fon: 0x5b1f1c, kimlik: "tombala" }] }), { y });
  N.lokal = [44, y, -5.4];
  // hamam with its chimney
  P.kur(57.4, -2.4, 9, 9, 0, (q) => {
    q.kutu(0, -3, 0, 9, 6.6, 9, 0xa99d8b, { m: M.TAS, zemin: 0 });
    q.kubbe(-1.2, 3.6, 0.4, 2.7, 0x7f8a8c, { alem: true, seg: 14 });
    q.kubbe(2.7, 3.6, 2.4, 1.3, 0x7f8a8c, { seg: 9, kat: 4 });
    q.kubbe(2.7, 3.6, -1.4, 1.3, 0x7f8a8c, { seg: 9, kat: 4 });
    for (let i = 0; i < 9; i += 1) {
      const a = (i / 9) * TAU;
      q.kutu(-1.2 + Math.cos(a) * 1.5, 5.5, 0.4 + Math.sin(a) * 1.5, 0.26, 0.26, 0.26, 0xffe2ae, { m: M.ISIK, r: 60 });
    }
    q.boru(-3.6, 0, -3.4, 0.7, 0.5, 9.5, 9, 0x8d6b58, { m: M.TUGLA });
    q.duman.push([...q.dunya(-3.6, 9.8, -3.4), q.sokak], [...q.dunya(-3.6, 9.8, -3.4), q.sokak]);
    const f = q.cephe(-4.5, 4.5, 4.5, 4.5);
    kapi(q, f, 4.5, 0, 1.6, 2.6, 0x4a3527);
    q.tabela.push({ q: [f.pt(2.6, 2.9, 0.12), f.pt(6.4, 2.9, 0.12), f.pt(6.4, 3.5, 0.12), f.pt(2.6, 3.5, 0.12)].map((v) => q.dunya(...v)), yazi: "HAMAM", fon: 0xb7ad9c, neon: 0, sokak: q.sokak, kimlik: "hamam" });
    return 6;
  }, { y: 7.4 });
  // the ash stairs
  const m = MERDIVEN;
  const yb = zemin(m.x, m.z1 + 1.4);
  for (let i = 0; i < m.basamak; i += 1) {
    const t0 = i / m.basamak;
    const h0 = karis(y + 0.12, yb + 0.05, (i + 1) / m.basamak);
    const z0 = karis(m.z0, m.z1, t0);
    const dz = (m.z1 - m.z0) / m.basamak;
    const h1 = karis(y + 0.12, yb + 0.05, i / m.basamak);
    k.dort([m.x - m.w / 2, h0, z0 + dz], [m.x + m.w / 2, h0, z0 + dz], [m.x + m.w / 2, h0, z0], [m.x - m.w / 2, h0, z0], 0x9a9289, { m: M.KALDIRIM, own: 60 });
    k.dort([m.x - m.w / 2, h0, z0], [m.x + m.w / 2, h0, z0], [m.x + m.w / 2, h1, z0], [m.x - m.w / 2, h1, z0], 0x6d665f, { own: 150 });
    if (i % 5 === 2) {
      saksi(k, m.x - m.w / 2 + 0.3, z0 + 0.4, h0, rn);
      if (i % 2) saksi(k, m.x + m.w / 2 - 0.3, z0 + 0.4, h0, rn);
    }
  }
  for (const t of [-1, 1]) {
    const x = m.x + t * (m.w / 2 + 0.2);
    for (let i = 0; i < 6; i += 1) {
      const z0 = karis(m.z0, m.z1, i / 6);
      const z1 = karis(m.z0, m.z1, (i + 1) / 6);
      const h0 = karis(y, yb, i / 6);
      const h1 = karis(y, yb, (i + 1) / 6);
      k.dort([x - 0.18, h0 + 0.8, z0], [x - 0.18, h1 + 0.8, z1], [x + 0.18, h1 + 0.8, z1], [x + 0.18, h0 + 0.8, z0], 0x8f877b);
      k.dort([x + 0.18, h1 - 3, z1], [x + 0.18, h0 - 3, z0], [x + 0.18, h0 + 0.8, z0], [x + 0.18, h1 + 0.8, z1], 0x7d766c, { m: M.TAS });
      k.dort([x - 0.18, h0 - 3, z0], [x - 0.18, h1 - 3, z1], [x - 0.18, h1 + 0.8, z1], [x - 0.18, h0 + 0.8, z0], 0x7d766c, { m: M.TAS });
    }
  }
  P.ayir(m.x, (m.z0 + m.z1) / 2, m.w + 1.4, m.z1 - m.z0 + 2);
  for (const z of [9.5, 16.5, 23.5]) fener(k, m.x + (z === 16.5 ? 1 : -1) * (m.w / 2 + 0.75), z, karis(y, yb, (z - m.z0) / (m.z1 - m.z0)), { h: 3.4 });
  // burnt house
  P.kur(40.2, 13.4, 5.8, 5.6, -0.12, (q) => {
    const c = 0x2f2a27;
    q.kutu(0, -3, 0, 5.8, 4.2, 5.6, 0x5f574e, { m: M.TAS, zemin: 0 });
    const h = [3.8, 2.1, 4.6, 3.0];
    [[-2.9, 2.8, 2.9, 2.8], [2.9, 2.8, 2.9, -2.8], [2.9, -2.8, -2.9, -2.8], [-2.9, -2.8, -2.9, 2.8]].forEach((w, i) => {
      const f = q.cephe(...w);
      for (let u = 0; u < f.L; u += 0.95) f.kutu(u, 1.2, Math.min(f.L, u + 0.86), 1.2 + h[i] * (0.55 + rn() * 0.45), -0.12, 0.04, koyu(c, 0.8 + rn() * 0.5), { m: M.AHSAP });
    });
    for (let i = 0; i < 5; i += 1) q.kutu(-2.2 + i * 1.1, 1.2, (rn() - 0.5) * 3, 0.16, 2.4 + rn() * 1.6, 0.16, c);
    q.duman.push([...q.dunya(0.4, 3.2, 0), q.sokak]);
    return 5;
  });
  // coal yard
  P.kur(56.2, 17.4, 8, 6, 0, (q) => {
    depo(q, 5, 4.4, 3.2, rn, "KÖMÜR", { renk: 0x6d5a4e });
    for (const [x, z, r] of [[3.1, 1.6, 1.3], [3.4, -0.6, 1.0], [2.3, 3.0, 0.8]]) q.topak(x, 0.1, z, r, 0x26231f, rn, { bas: 0.7, sw: 0 });
    return 5;
  });
  for (const [x, z] of [[40.2, 5.2], [52.9, 5.4], [40.4, -4.4]]) fener(k, x, z, y + 0.1);
  flama(k, [40.2, y + 4.3, 5.2], [52.9, y + 4.3, 5.4], 0.9, 13);
  fici(k, 52.4, -4.4, y + 0.12, 0x5d5148);
  fici(k, 53.3, -4.7, y + 0.12, 0x6b3a2a);
  sandik(k, 52.8, -3.4, y + 0.12, 0.8, 0.3, rn);
}

function dilsizCati(P, rn, N) {
  const k = P.k;
  k.sokak = S("st_draman");
  P.kur(11.2, 7.0, 7, 6, 0, (q) => ahsapEv(q, 7, 6, 2, rn, { renk: 0x4d5a57, dukkanlar: [{ yazi: "ESKİCİ", kimlik: "hedef", fon: 0x2c241d }] }));
  P.kur(3.2, 6.6, 6.4, 6, 0.04, (q) => ahsapEv(q, 6.4, 6, 2, rn, { renk: 0x7b5742 }));
  P.kur(19.6, 6.0, 6.8, 6.2, -0.06, (q) => ahsapEv(q, 6.8, 6.2, 2, rn, { renk: 0x693f35 }));
  // the courtyard house you can buy
  P.kur(10.4, -3.8, 10.4, 7, 0, (q) => {
    const h = ahsapEv(q, 10.4, 7, 2, rn, { renk: 0x6d6a58, cumba: 0.9 });
    return h;
  });
  N.e204 = [10.4, zemin(10.4, 1.4), 1.4];
  P.kur(22.6, -4.6, 6.4, 6, 0.1, (q) => ahsapEv(q, 6.4, 6, 1, rn, { renk: 0x7c6750 }));
  P.kur(27.8, 4.4, 5.4, 5.6, -0.2, (q) => ahsapEv(q, 5.4, 5.6, 2, rn, { renk: 0x5b5148 }));
  camasir(k, [6.2, 2.4], [15, 2], zemin(10, 2.2) + 3.6, rn);
  camasir(k, [16, 3], [23, 1], zemin(19, 2) + 3.4, rn);
  cinar(k, 16.6, -0.6, zemin(16.6, -0.6), 2.2, 5.2, rn, 0x6f7a40);
  cinar(k, 4.2, 0.4, zemin(4.2, 0.4), 1.9, 4.6, rn, 0x7d6a34);
  for (const [x, z] of [[-0.2, 10.4], [15.4, 10.2], [24, 9.6], [7.4, 16.4]]) fener(k, x, z, zemin(x, z) + 0.12);
  flama(k, [15.4, zemin(15.4, 10.2) + 4.2, 10.2], [7.4, zemin(7.4, 16.4) + 4.2, 16.4], 0.6, 9);
  kedi(k, 12.4, zemin(11.2, 7) + 9.75, 9.4, 0.7, 0x2c2622);
  kedi(k, 4.4, zemin(3.2, 6.6) + 9.72, 8.9, -0.5, 0xb87a3c);
  kedi(k, 8.0, zemin(8, 1.4) + 0.05, 1.6, 1.9, 0xd8cfc0);
}

function sonKepenk(P, rn, N) {
  const k = P.k;
  k.sokak = S("st_fener");
  const y = 1.25;
  // quay
  const n = 34;
  for (let i = 0; i < n; i += 1) {
    const x0 = karis(-40, 40, i / n);
    const x1 = karis(-40, 40, (i + 1) / n);
    const z0 = kiyi(x0) - 0.15;
    const z1 = kiyi(x1) - 0.15;
    k.sokak = bolge((x0 + x1) / 2, z0 - 3).i;
    k.dort([x0, y + 0.1, z0], [x1, y + 0.1, z1], [x1, y + 0.1, z1 - 4.2], [x0, y + 0.1, z0 - 4.2], 0x968d80, { m: M.KALDIRIM, own: 96, uv: [[x0, z0], [x1, z1], [x1, z1 - 4.2], [x0, z0 - 4.2]] });
    k.dort([x0, -1.6, z0], [x1, -1.6, z1], [x1, y + 0.1, z1], [x0, y + 0.1, z0], 0x7a7267, { m: M.TAS, own: 90 });
    if (i % 4 === 1) k.boru(x0, y + 0.1, z0 - 0.5, 0.2, 0.26, 0.55, 7, 0x2d2c2a, { kapak: true });
  }
  k.sokak = S("st_fener");
  // tavern on the quay: the target
  P.kur(-15.6, 28.9, 9.6, 5.6, 0, (q) => ahsapEv(q, 9.6, 5.6, 1, rn, { renk: 0x4a6470, cumba: 0.5, dukkanlar: [{ yazi: "SON KEPENK MEYHANESİ", kimlik: "hedef", fon: 0x1d2f3a, neon: 4 }] }), { y });
  for (const [x, z] of [[-19.6, 34], [-16.6, 34.6], [-13.4, 34.1]]) masa(k, x, z, y + 0.1, rn);
  lambaDizisi(k, [-21, y + 3.4, 33.4], [-10.6, y + 3.4, 33.4], 0.5, 12);
  k.kutu(-21, y, 33.4, 0.1, 3.5, 0.1, 0x4a3a2c);
  k.kutu(-10.6, y, 33.4, 0.1, 3.5, 0.1, 0x4a3a2c);
  // small chapel with a bell tower
  P.kur(-27.2, 29.4, 5.6, 7.4, 0.1, (q) => {
    q.kutu(0, -2, 0, 5.4, 5.8, 7, 0xb9ad98, { m: M.TAS, zemin: 0 });
    besik(q, 5.4, 7, 3.8, 2.1, 0.3, 0x7f4537, 0xb9ad98, M.TAS);
    const f = q.cephe(-2.7, 3.5, 2.7, 3.5);
    kapi(q, f, 2.7, 0, 1.2, 2.2, 0x4a3527);
    f.dort(2.2, 2.9, 3.2, 3.9, 0.05, 0xe9dfcb, { m: M.PENCERE, r: 80, birim: true });
    q.kutu(-3.6, -2, 2.4, 2.1, 9.2, 2.1, 0xb3a792, { m: M.TAS, zemin: 0 });
    for (const [a, b] of [[-4.45, 1.55], [-2.75, 1.55], [-4.45, 3.25], [-2.75, 3.25]]) q.kutu(a, 7.2, b, 0.34, 1.7, 0.34, 0xb3a792);
    q.kutu(-3.6, 8.9, 2.4, 2.3, 0.2, 2.3, 0xa39882);
    q.boru(-3.6, 9.1, 2.4, 1.5, 0.05, 1.7, 4, 0x7f4537, { m: M.KIREMIT, faz: Math.PI / 4, duz: true });
    q.boru(-3.6, 7.6, 2.4, 0.42, 0.2, 0.6, 9, 0xb98a3a);
    return 8;
  }, { y });
  // warehouses and the casino
  P.kur(-2.6, 29.4, 9, 6.6, 0, (q) => depo(q, 9, 6.6, 4.2, rn, "DEPO", { kimlik: "e104" }), { y });
  N.e104 = [-2.6, y, 33.6];
  P.kur(12.6, 30.2, 12.4, 6.8, 0, (q) => {
    const h = apartman(q, 12.4, 6.8, 1, rn, { renk: 0x7d4a44, dukkanlar: [{ yazi: "GAZİNO", kimlik: "e106", neon: 2, fon: 0x2a0f1c }] });
    lambaDizisi(q, [-6, 6.9, 3.5], [6, 6.9, 3.5], 0, 22, 0xffc87a);
    return h;
  }, { y });
  N.e106 = [12.6, y, 34.4];
  P.kur(26.4, 32.4, 7, 5, -0.05, (q) => depo(q, 7, 5, 3.4, rn, "BALIK HALİ", { renk: 0x6a7c80 }), { y: zemin(26.4, 32.4) });
  P.kur(37.2, 32.6, 5.8, 4.8, 0.05, (q) => kucukEv(q, 5.8, 4.8, rn, { h: 2.9, besik: true, m: M.AHSAP, renk: 0x5b6b70 }), { y: zemin(37.2, 32.6) });
  // pier
  const px = -6.4;
  const pz0 = kiyi(px) - 0.4;
  for (let i = 0; i < 16; i += 1) k.kutu(px, y - 0.18, pz0 + i * 0.42, 2.6, 0.12, 0.36, [0x7d6648, 0x86704f, 0x735d41][i % 3], { m: M.TAHTA });
  for (let i = 0; i < 4; i += 1) for (const s of [-1.15, 1.15]) k.kutu(px + s, -2.2, pz0 + 0.6 + i * 1.8, 0.24, 3.7, 0.24, 0x4c3c2b);
  N.iskele = [px, y - 0.06, pz0 + 6.2];
  fener(k, px + 1.0, pz0 + 6.2, y - 0.1, { h: 3 });
  for (const [x, z, b] of [[1.6, 34.6, 0.9], [2.6, 34.9, 0.8], [2.1, 34.7, 0.7], [3.4, 34.2, 0.95], [5.0, 35.2, 0.8]]) sandik(k, x, z, b === 0.7 ? y + 0.8 : y + 0.1, b, rn() * 1.2, rn);
  for (const [x, z] of [[6.4, 34.9], [7.2, 35.3], [22, 35.2]]) fici(k, x, z, y + 0.1, [0x5d5148, 0x6b3a2a, 0x3d5560][Math.floor(rn() * 3)]);
  for (const x of [-34, -23.2, -9, 5.8, 20.6, 32.4]) fener(k, x, kiyi(x) - 1.5, y + 0.1);
  for (const x of [-28, -12, 6, 22]) fener(k, x, 26, zemin(x, 26) + 0.1);
  flama(k, [-23.2, y + 4.1, kiyi(-23.2) - 1.5], [-9, y + 4.1, kiyi(-9) - 1.5], 1.1, 15);
  for (const [x, z, r, c, b] of [[-10.6, 41.4, 0.4, 0x2f5a68, 1.1], [-2.4, 40.8, -0.3, 0xa04a34, 1], [-22, 40.4, 1.3, 0xd2c3a2, 0.95], [16.4, 41, 1.7, 0x3f6b52, 1.15], [-46, 33, 0.7, 0x7a3a30, 1], [27, 41.6, -1.2, 0x44606e, 0.9]]) kayik(k, x, z, r, c, b);
  // fishing net on poles
  for (const [x, z] of [[30.6, 35.2], [34.4, 35]]) k.kutu(x, 1.2, z, 0.1, 2, 0.1, 0x4a3a2c);
  k.dort([30.6, 1.7, 35.2], [34.4, 1.7, 35], [34.4, 3.1, 35], [30.6, 3.1, 35.2], 0x8a7a5a, { m: M.PARMAK, sw: [0.5, 0.5, 0, 0] });
}

function kayik(k, x, z, ry, col, boy = 1) {
  k.gir(x, 0.02, z, ry);
  const sw = [1, 1, 1, 1];
  const o = { m: M.TAHTA, sw };
  const L = 1.9 * boy;
  const w = 0.72 * boy;
  const yan = (t) => {
    const A = [t * w * 0.7, -0.2, -L * 0.8];
    const B = [t * w * 0.7, -0.2, L * 0.55];
    const C = [t * w, 0.42, L * 0.6];
    const D = [t * w, 0.42, -L * 0.9];
    const E = [0, -0.1, L];
    const F = [0, 0.6, L * 1.2];
    if (t > 0) {
      k.dort(B, A, D, C, col, o);
      k.dort(E, B, C, F, col, o);
    } else {
      k.dort(A, B, C, D, col, o);
      k.dort(B, E, F, C, col, o);
    }
  };
  yan(1);
  yan(-1);
  k.dort([-w * 0.7, -0.2, -L * 0.8], [w * 0.7, -0.2, -L * 0.8], [w, 0.42, -L * 0.9], [-w, 0.42, -L * 0.9], koyu(col, 0.8), o);
  k.dort([-w * 0.8, 0.06, L * 0.6], [w * 0.8, 0.06, L * 0.6], [w * 0.8, 0.06, -L * 0.82], [-w * 0.8, 0.06, -L * 0.82], 0x6a5238, o);
  k.uc([-w * 0.8, 0.06, L * 0.6], [0, 0.1, L * 1.05], [w * 0.8, 0.06, L * 0.6], 0x6a5238, { sw: [1, 1, 1] });
  for (const q of [-0.5, 0.25]) k.kutu(0, 0.22, L * q, w * 1.7, 0.07, 0.28, 0x8a6a45, o);
  k.cik();
}
function kedi(k, x, y, z, ry, col) {
  k.gir(x, y, z, ry);
  k.kutu(0, 0.1, 0, 0.2, 0.24, 0.5, col);
  k.kutu(0, 0.26, 0.3, 0.22, 0.2, 0.2, col);
  k.kutu(-0.07, 0.46, 0.3, 0.06, 0.08, 0.05, koyu(col, 0.8));
  k.kutu(0.07, 0.46, 0.3, 0.06, 0.08, 0.05, koyu(col, 0.8));
  k.kutu(0, 0.24, -0.34, 0.06, 0.42, 0.06, col, { sw: [0.3, 0.3, 1, 1] });
  k.cik();
}

/** The vacant lot where the kids play football. */
function arsa(P, rn, N) {
  const k = P.k;
  const x = 14.5;
  const z = 18.7;
  k.sokak = bolge(x, z).i;
  const y = zemin(x, z) + 0.06;
  k.gir(x, y, z, 0.03);
  for (let i = 0; i < 6; i += 1) k.dort([-6 + i * 2, 0.03, 2.1], [-4 + i * 2, 0.03, 2.1], [-4 + i * 2, 0.03, -2.1], [-6 + i * 2, 0.03, -2.1], 0xa18a63, { m: M.SIVA, own: 0, r: 40 });
  for (const t of [-5.7, 5.7]) {
    for (const q of [-1, 1]) k.kutu(t, 0, q, 0.1, 1.1, 0.1, 0xe8e2d4);
    k.kutu(t, 1.05, 0, 0.1, 0.1, 2.1, 0xe8e2d4);
  }
  for (let i = 0; i < 9; i += 1) k.kutu(-5.6 + i * 1.4, -0.2, -2.7, 0.09, 1.15, 0.09, 0x6a5847);
  for (const h of [0.35, 0.7]) k.kutu(0, h, -2.7, 11.4, 0.06, 0.05, 0x6a5847);
  k.cik();
  N.arsa = [x, y, z];
}

function karakol(P, rn, N) {
  const k = P.k;
  P.kur(-9.4, 0.2, 10, 6.8, 0, (q) => {
    q.kutu(0, -3, 0, 10, 9.6, 6.8, 0xa9a693, { m: M.SIVA, zemin: 0 });
    const f = q.cephe(-5, 3.4, 5, 3.4);
    for (const y of [1.1, 4.3]) for (const u of [1.2, 3.0, 7.0, 8.8]) pencere(q, f, u, y, 1.0, 1.4, rn);
    pencere(q, f, 5, 4.3, 1.4, 1.5, rn);
    kapi(q, f, 5, 0.3, 1.7, 2.3, 0x2b3c4c);
    f.kutu(3.6, 0, 6.4, 0.3, 0, 1.2, 0x8a8175, { m: M.TAS });
    f.kutu(3.5, 2.95, 6.5, 3.12, 0, 1.3, 0x7d7a6b);
    for (const c of [[5, 3.4, 5, -3.4], [-5, -3.4, -5, 3.4]]) {
      const g = q.cephe(...c);
      for (const y of [1.1, 4.3]) for (const u of [1.6, 3.4, 5.2]) pencere(q, g, u, y, 0.95, 1.3, rn);
    }
    f.kutu(-0.1, 3.2, 10.1, 3.4, 0, 0.12, 0x7d7a6b);
    q.kutu(0, 6.6, 0, 10.4, 0.45, 7.2, 0x8b8877);
    q.tabela.push({ q: [f.pt(2.9, 3.45, 0.16), f.pt(7.1, 3.45, 0.16), f.pt(7.1, 4.1, 0.16), f.pt(2.9, 4.1, 0.16)].map((v) => q.dunya(...v)), yazi: "KARAKOL", fon: 0x1d3a5c, neon: 0, sokak: YOK, kimlik: "karakol" });
    q.kutu(4.3, 2.5, 4.75, 0.3, 0.42, 0.3, 0x6ab0ff, { m: M.ISIK, r: 5 });
    const w = q.dunya(4.3, 2.8, 4.8);
    q.hale.push({ x: w[0], y: w[1], z: w[2], boy: 2.8, renk: [0.35, 0.62, 1], sokak: YOK, tur: 1 });
    q.isik.push({ x: w[0], y: w[1], z: w[2] + 0.6, renk: [0.32, 0.55, 1], guc: 1.3, r: 7, sokak: YOK });
    q.boru(-4.2, 7, 2.8, 0.05, 0.04, 4.2, 5, 0xc9c6b8);
    return 7;
  }, { sokak: YOK });
  const y = zemin(-9.4, 6);
  N.karakol = [-9.4, y, 5.2];
  P.ayir(-9.4, 7.2, 10, 6);
  k.sokak = YOK;
  meydan(k, -9.4, 6.4, 10, 5, 0, y - 0.02, 0x908a7e, 0);
}

/** Outline of every street's territory on dry land, as short segments. */
export function sinirCizgileri(adim = 1.25) {
  const nx = Math.round((SINIR.x1 - SINIR.x0) / adim);
  const nz = Math.round((SINIR.z1 - SINIR.z0) / adim);
  const ust = [];
  for (let j = 0; j <= nz; j += 1)
    for (let i = 0; i <= nx; i += 1) {
      const x = SINIR.x0 + i * adim;
      const z = SINIR.z0 + j * adim;
      const d = [];
      const b = bolge(x, z);
      const kenar = Math.min(x - SINIR.x0, SINIR.x1 - x, z - SINIR.z0, kiyi(x) - z) - 1.1;
      for (let q = 0; q < 6; q += 1) d.push(Math.min(q === b.i ? b.sinir : -b.uzak[q], kenar));
      ust.push(d);
    }
  const cizgi = [];
  const N = nx + 1;
  for (let q = 0; q < 6; q += 1)
    for (let j = 0; j < nz; j += 1)
      for (let i = 0; i < nx; i += 1) {
        const k = [ust[j * N + i][q], ust[j * N + i + 1][q], ust[(j + 1) * N + i + 1][q], ust[(j + 1) * N + i][q]].map((v) => v - 0.45);
        const yer = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
        const kes = [];
        for (let e = 0; e < 4; e += 1) {
          const f = (e + 1) % 4;
          if (k[e] > 0 === k[f] > 0) continue;
          const t = k[e] / (k[e] - k[f]);
          kes.push([SINIR.x0 + (yer[e][0] + (yer[f][0] - yer[e][0]) * t) * adim, SINIR.z0 + (yer[e][1] + (yer[f][1] - yer[e][1]) * t) * adim]);
        }
        for (let e = 0; e + 1 < kes.length; e += 2) cizgi.push({ q, a: kes[e], b: kes[e + 1] });
      }
  return cizgi;
}

/* ------------------------------------------------------------------ assembly */

/** Scene marks for close-up shots: where the door is and which way it faces. */
export const HEDEF = {
  st_fevzi: { x: -25.6, z: -6.3, ry: 0 },
  st_aksem: { x: -0.9, z: -19.7, ry: 0 },
  st_carsamba: { x: 12.4, z: -19.9, ry: 0 },
  st_macar: { x: 44.3, z: -5.7, ry: 0 },
  st_draman: { x: 11.2, z: 10.3, ry: 0 },
  st_fener: { x: -15.6, z: 32, ry: 0 },
};

export function mahalleKur() {
  const k = new Kit();
  const rn = zar(1977);
  const N = {};
  araziKur(k);
  kenarKur(k);
  for (const y of YOLLAR) yolKur(k, y, (x, z) => yukselti(x, z));
  const P = new Plan(k);
  // keep the camera's line to every target door clear
  P.ayir(-3, -9.6, 13, 8);
  P.ayir(19.4, -7.6, 12, 5);
  P.ayir(14.4, 18.5, 14, 5);
  P.ayir(-31, 5.4, 16, 3);
  kirikAvlu(P, rn, N);
  bakirEsik(P, rn, N);
  ciftKandil(P, rn, N);
  kulMerdiven(P, rn, N);
  dilsizCati(P, rn, N);
  sonKepenk(P, rn, N);
  karakol(P, rn, N);
  arsa(P, rn, N);

  // ordinary houses along every road
  const DUKKAN_ADI = ["FIRIN", "MANAV", "KASAP", "BAKKAL", "ECZANE", "TERZİ", "TUHAFİYE", "NALBUR", "KUNDURACI", "LOKANTA", "FOTOĞRAF", "SAATÇİ", "KIRTASİYE", "TAMİRHANE", "OTEL", "TÜTÜNCÜ", "TURŞUCU", "MUHALLEBİCİ", "KASET · PLAK", "EMLAK"];
  let ad = 0;
  const ev = (x, z, ry, w, d, st) => {
    const h = MERKEZ[SOKAKLAR[st]].y;
    P.kur(x, z, w, d, ry, (q) => {
      const r = rn();
      const dk = r < 0.42 ? [{ yazi: DUKKAN_ADI[(ad += 1) % DUKKAN_ADI.length] }] : null;
      if (st === 4 || (st === 1 && rn() < 0.35)) return ahsapEv(q, w, d, z > 14 ? 1 : 1 + Math.floor(rn() * 1.7), rn, { dukkanlar: dk });
      if (st === 5 || (st === 3 && z > 12) || z > 15) return rn() < 0.5 ? ahsapEv(q, w, d, 1, rn, { dukkanlar: dk }) : (kucukEv(q, w, d, rn, { dukkanlar: dk }), 5);
      const en = st === 1 ? 3 : st === 0 || st === 3 ? 2 : 2;
      return apartman(q, w, d, Math.max(1, Math.min(3, en - (rn() < 0.45 ? 1 : 0))), rn, { faz: Math.floor(rn() * 3), dukkanlar: dk });
    });
    return h;
  };
  for (const yol of YOLLAR) {
    const p = yol.p;
    for (const yan of [1, -1]) {
      let i = 1;
      while (i < p.length - 1) {
        const a = p[i - 1];
        const b = p[i + 1];
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const nx = (-(b[1] - a[1]) / L) * yan;
        const nz = ((b[0] - a[0]) / L) * yan;
        const st = bolge(p[i][0] + nx * 5, p[i][1] + nz * 5).i;
        const w = (st === 1 ? 5.4 : 6) + rn() * 2.4;
        const d = 5.2 + rn() * 1.3;
        const o = yol.w + yol.kaldirim + 0.25 + d / 2;
        const x = p[i][0] + nx * o;
        const z = p[i][1] + nz * o;
        const ry = Math.atan2(-nx, -nz);
        if (P.uygun(x, z, w, d, ry)) {
          ev(x, z, ry, w, d, bolge(x, z).i);
          i += Math.max(1, Math.round((w * 0.85) / 1.6));
        } else i += 1;
      }
    }
  }
  // second rows and gardens
  for (let t = 0; t < 1600; t += 1) {
    const x = karis(SINIR.x0 + 4, SINIR.x1 - 4, rn());
    const z = karis(SINIR.z0 + 4, 30, rn());
    const w = 5.2 + rn() * 2.4;
    const d = 5.2 + rn() * 1.4;
    const ry = (rn() - 0.5) * 0.3;
    if (P.uygun(x, z, w, d, ry, z > 8 ? 1.3 : 0.8)) ev(x, z, ry, w, d, bolge(x, z).i);
  }
  for (let t = 0; t < 700; t += 1) {
    const x = karis(SINIR.x0 + 2, SINIR.x1 - 2, rn());
    const z = karis(SINIR.z0 + 2, 36, rn());
    const r = 1.1 + rn() * 1.1;
    if (z < kiyi(x) - 4 && P.uygun(x, z, r * 1.5, r * 1.5, 0, 0.3)) {
      k.sokak = bolge(x, z).i;
      const y = zemin(x, z);
      if (rn() < 0.16) selvi(k, x, z, y, 3.6 + rn() * 2.4, rn);
      else cinar(k, x, z, y, r, 2.8 + r * 1.5, rn, [0x5d6b3a, 0x6f7a40, 0x7d6a34, 0x55673f][Math.floor(rn() * 4)]);
      P.ayir(x, z, r * 1.3, r * 1.3);
    }
  }
  // street lamps and poles with sagging wires along the main road
  for (const [yol, adim] of [[YOLLAR[0], 7], [YOLLAR[1], 7], [YOLLAR[5], 6], [YOLLAR[6], 7], [YOLLAR[2], 8]]) {
    let onceki = null;
    yol.p.forEach((q, i) => {
      if (i % adim !== 3 || i >= yol.p.length - 1) return;
      const b = yol.p[i + 1];
      const L = Math.hypot(b[0] - q[0], b[1] - q[1]) || 1;
      const t = i % (adim * 2) === 3 ? 1 : -1;
      const x = q[0] - ((b[1] - q[1]) / L) * (yol.w + 0.5) * t;
      const z = q[1] + ((b[0] - q[0]) / L) * (yol.w + 0.5) * t;
      k.sokak = bolge(x, z).i;
      const y = zemin(x, z);
      if (Math.abs(x) < 61 && Math.abs(z) < 43) fener(k, x, z, y + 0.18);
      const u = [x, y + 4.4, z];
      if (onceki && Math.hypot(u[0] - onceki[0], u[2] - onceki[2]) < 16) tel(k, onceki, u, 0.5);
      onceki = u;
    });
  }
  return bitir(k, P, N);
}

/** Pack the arrays and bake the light of every lamp and shop window. */
function bitir(k, P, N) {
  const n = k.p.length / 3;
  const pos = new Float32Array(k.p);
  const nor = new Int8Array(n * 4);
  const renk = new Uint8Array(n * 4);
  const uv = new Float32Array(k.u);
  const bilgi = new Uint8Array(n * 4);
  const fen = new Uint8Array(n * 4);
  // ambient occlusion on the ground next to buildings
  const kutular = P.binalar.map((b) => ({ ...b, c: Math.cos(b.ry), s: Math.sin(b.ry), R: Math.hypot(b.w, b.d) / 2 + 2.6 }));
  // coarse grid of lights
  const G = 8;
  const hucre = new Map();
  for (const l of k.isik) {
    const r = l.r;
    for (let i = Math.floor((l.x - r) / G); i <= Math.floor((l.x + r) / G); i += 1)
      for (let j = Math.floor((l.z - r) / G); j <= Math.floor((l.z + r) / G); j += 1) {
        const a = `${i},${j}`;
        if (!hucre.has(a)) hucre.set(a, []);
        hucre.get(a).push(l);
      }
  }
  for (let i = 0; i < n; i += 1) {
    const x = pos[i * 3];
    const y = pos[i * 3 + 1];
    const z = pos[i * 3 + 2];
    const nx = k.n[i * 3];
    const ny = k.n[i * 3 + 1];
    const nz = k.n[i * 3 + 2];
    nor[i * 4] = Math.round(nx * 127);
    nor[i * 4 + 1] = Math.round(ny * 127);
    nor[i * 4 + 2] = Math.round(nz * 127);
    const mat = k.b[i * 4];
    let ao = 1;
    if (ny > 0.7 && (mat === M.TOPRAK || mat === M.KALDIRIM || mat === M.ARNAVUT)) {
      for (const b of kutular) {
        const dx = x - b.x;
        const dz = z - b.z;
        if (Math.abs(dx) > b.R || Math.abs(dz) > b.R) continue;
        const a = Math.abs(dx * b.c - dz * b.s) - b.w / 2;
        const e = Math.abs(dx * b.s + dz * b.c) - b.d / 2;
        const d = Math.max(a, e) < 0 ? Math.max(a, e) : Math.hypot(Math.max(0, a), Math.max(0, e));
        if (y < b.y + 1.5) ao *= 1 - 0.42 * Math.exp(-Math.max(0, d) / 0.9);
      }
    }
    renk[i * 4] = k.c[i * 3] * ao;
    renk[i * 4 + 1] = k.c[i * 3 + 1] * ao;
    renk[i * 4 + 2] = k.c[i * 3 + 2] * ao;
    renk[i * 4 + 3] = 255;
    for (let q = 0; q < 4; q += 1) bilgi[i * 4 + q] = k.b[i * 4 + q];
    let r = 0;
    let g = 0;
    let bl = 0;
    const L = hucre.get(`${Math.floor(x / G)},${Math.floor(z / G)}`);
    if (L)
      for (const l of L) {
        const dx = l.x - x;
        const dy = l.y - y;
        const dz = l.z - z;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > l.r * l.r) continue;
        const d = Math.sqrt(d2) || 1;
        const lam = Math.max(0, (dx * nx + dy * ny + dz * nz) / d) * 0.82 + 0.18;
        const at = 1 - d / l.r;
        const v = l.guc * lam * at * at * (1 / (0.5 + d2 * 0.035));
        r += l.renk[0] * v;
        g += l.renk[1] * v;
        bl += l.renk[2] * v;
      }
    fen[i * 4] = Math.round(255 * Math.min(1, r / 2.4));
    fen[i * 4 + 1] = Math.round(255 * Math.min(1, g / 2.4));
    fen[i * 4 + 2] = Math.round(255 * Math.min(1, bl / 2.4));
    fen[i * 4 + 3] = Math.round(255 * kis(k.s[i], 0, 1));
  }
  const idx = n > 65535 ? new Uint32Array(k.i) : new Uint16Array(k.i);
  return { pos, nor, renk, uv, bilgi, fener: fen, idx, isik: k.isik, hale: k.hale, tabela: k.tabela, duman: k.duman, nokta: N, bina: P.binalar, sayi: { kose: n, ucgen: k.i.length / 3, bina: P.binalar.length } };
}
