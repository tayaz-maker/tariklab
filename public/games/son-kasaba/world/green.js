// Trees: a trunk, branches and balls of leaves. The shader fills the balls in spring,
// colours them in autumn and lets them go in winter.
import { HOUSES, MOSQUE, PLACES, PLANE_TREE, PROJECTS, SQUARE, chance, inField, streamX } from "../village/plan.js";
import { WOODS, nearWay } from "../village/nature.js";
import { heightAt, LETTERS } from "./land.js";

export const KINDS = { poplar: 0, tree: 1, pine: 2, plane: 3, bush: 4 };
const TAU = Math.PI * 2;

/** Balls of twenty faces, each face cut in four again and again. */
const BALLS = (() => {
  const t = (1 + Math.sqrt(5)) / 2,
    v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map((p) => p.map((x) => x / Math.hypot(1, t))),
    levels = [[[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]]],
    seen = new Map();
  const mid = (a, b) => {
    const key = a < b ? `${a},${b}` : `${b},${a}`;
    if (!seen.has(key)) {
      const m = [0, 1, 2].map((i) => (v[a][i] + v[b][i]) / 2),
        l = Math.hypot(...m);
      seen.set(key, v.push(m.map((x) => x / l)) - 1);
    }
    return seen.get(key);
  };
  for (let n = 0; n < 2; n++)
    levels.push(
      levels[n].flatMap(([a, b, c]) => {
        const [ab, bc, ca] = [mid(a, b), mid(b, c), mid(c, a)];
        return [[a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]];
      }),
    );
  return levels.map((faces) => {
    const at = new Map(),
      points = [];
    for (const f of faces) for (const k of f) if (!at.has(k)) at.set(k, points.push(v[k]) - 1);
    return { points, faces: faces.map((f) => f.map((k) => at.get(k))) };
  });
})();

class Grower {
  constructor() {
    Object.assign(this, { p: [], n: [], b: [], i: [] });
  }
  /**
   * One mass of leaves: a ball pushed out into lobes, as branches push a crown out from inside.
   * form(q) may reshape the ball first (q: direction, returns shares of the three radii).
   */
  crown([x, y, z], [rx, ry, rz], seed, { w = 1, fine = 1, lobes = 9, deep = 0.3, heart = null, form = null } = {}) {
    const at = this.p.length / 3,
      { points, faces } = BALLS[fine],
      middle = heart || [x, y - ry * 0.35, z],
      way = Array.from({ length: lobes }, (_, i) => {
        // Spread evenly over the ball, then shaken; none of them hangs straight down.
        const up = 1 - ((i + 0.5) / lobes) * 1.62,
          a = i * 2.39996 + chance(seed + i, 405) * 0.9,
          r = Math.sqrt(Math.max(0, 1 - up * up));
        return { d: [Math.sin(a) * r, up, Math.cos(a) * r], c: 0.2 + 0.24 * chance(seed + i, 406), k: 0.72 + 0.5 * chance(seed + i, 407) };
      }),
      P = points.map((q, j) => {
        let out = 0;
        for (const { d, c, k } of way) {
          const off = (1 - (q[0] * d[0] + q[1] * d[1] + q[2] * d[2])) / c;
          if (off < 1) out = Math.max(out, Math.sqrt(1 - off * off) * k);
        }
        const r = 1 - deep + out * deep * 1.3 + (chance(seed * 53 + j, 401) - 0.5) * 0.07,
          [fx, fy, fz] = form ? form(q) : [1, 1, 1];
        return [x + q[0] * rx * r * fx, y + q[1] * ry * (fine ? r : 1) * fy, z + q[2] * rz * r * fz];
      }),
      N = P.map(() => [0, 0, 0]);
    for (const [a, b, c] of faces) {
      const [A, B, C] = [P[a], P[b], P[c]],
        u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]],
        v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]],
        n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      for (const k of [a, b, c]) for (let i = 0; i < 3; i++) N[k][i] += n[i];
    }
    P.forEach((q, k) => {
      // The light falls on the lobes, and a little on the crown as one body.
      const l = Math.hypot(...N[k]) || 1,
        out = [q[0] - middle[0], q[1] - middle[1], q[2] - middle[2]],
        o = Math.hypot(...out) || 1,
        n = N[k].map((value, i) => (value / l) * 0.86 + (out[i] / o) * 0.24),
        m = Math.hypot(...n) || 1;
      this.p.push(...q);
      this.n.push(...n.map((value) => (value / m) * 127), 0);
      this.b.push(x, y, z, w);
    });
    for (const f of faces) this.i.push(...f.map((k) => at + k));
  }
  stick([x0, y0, z0], [x1, y1, z1], r0, r1, n = 5) {
    const at = this.p.length / 3,
      d = [x1 - x0, y1 - y0, z1 - z0],
      l = Math.hypot(...d),
      u = d.map((v) => v / l),
      s = Math.abs(u[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0],
      c = [u[1] * s[2] - u[2] * s[1], u[2] * s[0] - u[0] * s[2], u[0] * s[1] - u[1] * s[0]],
      cl = Math.hypot(...c),
      a = c.map((v) => v / cl),
      b = [u[1] * a[2] - u[2] * a[1], u[2] * a[0] - u[0] * a[2], u[0] * a[1] - u[1] * a[0]];
    for (const [px, py, pz, r] of [[x0, y0, z0, r0], [x1, y1, z1, r1]])
      for (let i = 0; i < n; i++) {
        const t = (i / n) * TAU,
          q = [0, 1, 2].map((k) => a[k] * Math.cos(t) + b[k] * Math.sin(t));
        this.p.push(px + q[0] * r, py + q[1] * r, pz + q[2] * r);
        this.n.push(...q.map((v) => v * 127), 0);
        this.b.push(0, 0, 0, 0);
      }
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      this.i.push(at + i, at + j, at + n + j, at + i, at + n + j, at + n + i);
    }
  }
  /** One storey of a pine: its rim hangs in points. */
  cone(y, r, h, seed, n = 12) {
    const at = this.p.length / 3;
    this.p.push(0, y + h, 0);
    this.n.push(0, 127, 0, 0);
    this.b.push(0, y + h * 0.4, 0, 3);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + (chance(seed + i, 402) - 0.5) * 0.3,
        tip = i % 2 === 0,
        k = r * (tip ? 1.12 : 0.74) * (0.88 + 0.24 * chance(seed + i, 403));
      this.p.push(Math.sin(a) * k, y - (tip ? 0.045 : -0.012), Math.cos(a) * k);
      this.n.push(Math.sin(a) * (tip ? 104 : 70), tip ? 60 : 100, Math.cos(a) * (tip ? 104 : 70), 0);
      this.b.push(0, y + h * 0.4, 0, 3);
    }
    for (let i = 0; i < n; i++) this.i.push(at, at + 1 + i, at + 1 + ((i + 1) % n));
    // Seen from below it is closed as well.
    for (let i = 1; i < n - 1; i++) this.i.push(at + 1, at + 1 + i + 1, at + 1 + i);
  }
  done() {
    return {
      parts: [
        { place: 0, data: new Float32Array(this.p), size: 3 },
        { place: 1, data: new Int8Array(this.n), size: 4, norm: true },
        { place: 2, data: new Float32Array(this.b), size: 4 },
      ],
      index: new Uint16Array(this.i),
    };
  }
}
/** A flame: narrow at the foot, widest in the lower half, drawn out to a point. */
const flame = (q) => {
  const t = (q[1] + 1) / 2,
    r = 0.42 + 1.05 * Math.sin(Math.PI * Math.min(1, t * 0.72 + 0.2)) ** 1.4 * (1 - 0.72 * t ** 2.6);
  return [r, 1, r];
};
/** Flat below, as a crown is where the cattle reach. */
const domed = (q) => [1, q[1] < 0 ? 0.62 : 1.06, 1];
const drawn = (make) => (near) => {
  const g = new Grower();
  make(g, near);
  return g.done();
};
/** One of each kind, one metre tall, drawn twice: with its branches for close by, plainer for the hills. */
export const TREES = [
  drawn((g, near) => {
    g.stick([0, -0.04, 0], [0, 0.9, 0], 0.016, 0.004, near ? 5 : 3);
    if (near)
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
          y = 0.14 + i * 0.082;
        g.stick([0, y, 0], [Math.sin(a) * 0.07, y + 0.13, Math.cos(a) * 0.07], 0.006, 0.002, 3);
      }
    g.crown([0, 0.55, 0], [0.105, 0.47, 0.105], 3, { fine: near ? 2 : 1, lobes: near ? 34 : 14, deep: 0.55, heart: [0, 0.4, 0], form: flame });
  }),
  drawn((g, near) => {
    g.stick([0, -0.06, 0], [0.012, 0.42, 0], 0.044, 0.026, near ? 6 : 3);
    if (near) {
      for (const [x, y, z] of [[-0.26, 0.68, 0.1], [0.27, 0.7, 0.12], [0.05, 0.66, -0.28], [-0.05, 0.62, 0.27], [0.03, 0.88, 0]]) g.stick([0.01, 0.34, 0], [x, y, z], 0.02, 0.004, 4);
      g.crown([0.02, 0.66, 0], [0.34, 0.31, 0.34], 21, { w: 2, fine: 2, lobes: 13, deep: 0.4, heart: [0, 0.48, 0], form: domed });
      g.crown([-0.23, 0.53, 0.13], [0.17, 0.14, 0.17], 22, { w: 2, fine: 1, lobes: 6, deep: 0.3, heart: [0, 0.48, 0] });
    } else g.crown([0, 0.66, 0], [0.35, 0.31, 0.35], 23, { w: 2, fine: 1, lobes: 9, deep: 0.34, heart: [0, 0.48, 0], form: domed });
  }),
  drawn((g, near) => {
    g.stick([0, -0.05, 0], [0, 0.9, 0], 0.024, 0.006, near ? 5 : 3);
    const many = near ? 6 : 3;
    for (let i = 0; i < many; i++) {
      const t = i / (many - 1);
      g.cone(0.12 + t * 0.62, 0.235 - t * 0.165, near ? 0.26 : 0.36 - t * 0.1, i * 17 + 3, near ? 12 : 7);
    }
  }),
  drawn((g) => {
    g.stick([0, -0.05, 0], [0.01, 0.26, 0.01], 0.056, 0.042, 9);
    [[0, 0.76, 0, 0.27, 14], [-0.27, 0.6, 0.1, 0.23, 12], [0.27, 0.62, 0.08, 0.24, 12], [0.06, 0.58, -0.27, 0.22, 11], [-0.03, 0.54, 0.29, 0.2, 11], [0.2, 0.52, 0.27, 0.15, 8], [-0.24, 0.5, -0.2, 0.16, 8]].forEach(([x, y, z, r, lobes], i) => {
      g.stick([0.01, 0.24, 0.01], [x * 0.9, y * 0.95, z * 0.9], 0.026, 0.006, 5);
      g.crown([x, y, z], [r, r * 0.82, r], i + 41, { fine: 2, lobes, deep: 0.38, heart: [0, 0.46, 0], form: domed });
    });
  }),
  drawn((g, near) => {
    g.crown([0, 0.34, 0], [0.56, 0.5, 0.52], 61, { fine: 1, lobes: 8, deep: 0.36, heart: [0, 0.05, 0] });
    if (near) g.crown([0.45, 0.22, 0.14], [0.34, 0.32, 0.34], 62, { fine: 1, lobes: 6, deep: 0.32, heart: [0, 0.05, 0] });
  }),
];

/**
 * Where every tree stands, by kind: near ones in the village and in front of it, far ones on the
 * hills. Each list is [x, y, z, height] and [turn, kind, tall, full] a tree. The far ones are
 * shuffled, so that a weak card may leave out the last of them and the woods only grow thinner;
 * `cast` tells how many of them, from the front, stand where shadows are thrown.
 */
export function forest() {
  const near = Object.values(KINDS).map(() => []),
    far = Object.values(KINDS).map(() => []),
    put = (kind, x, y, tall, seed, squeeze = 1, full = 1, sink = 0.1) => {
      const close = y < 172 && Math.abs(x) < (y < 0 ? 150 : 118);
      (close ? near : far)[kind].push([x, heightAt(x, y) - sink, -y, tall, chance(seed, 411) * TAU, kind, squeeze * (0.9 + 0.2 * chance(seed, 412)), full, seed]);
    },    named = (x, y) => x > LETTERS.x0 - 3 && x < LETTERS.x0 + LETTERS.w + 3 && y > LETTERS.y0 - 5 && y < LETTERS.y0 + LETTERS.d + 3,
    boxes = [...Object.values(PLACES), MOSQUE, ...["hotel", "factory", "hospital", "solar", "mine", "agriculture", "logistics"].map((id) => PROJECTS[id])],
    built = (x, y, room) => boxes.some((b) => Math.hypot(x - b.x, y - b.y) < Math.max(b.w, b.d) / 2 + room);
  for (const [kind, x, y, tall, seed] of WOODS) if (!named(x, y)) put(KINDS[kind], x, y, tall * (kind === "poplar" ? 1.18 : kind === "tree" ? 1.05 : 1.1), seed + x);
  put(KINDS.plane, PLANE_TREE.x, PLANE_TREE.y, 16.5, 3);
  // Fruit trees in the yards.
  for (const list of Object.values(HOUSES))
    for (const home of list)
      for (let i = 0; i < 2; i++) {
        if (chance(home.id * 3 + i, 421) > 0.62) continue;
        const a = (home.turn * Math.PI) / 180,
          u = (i ? 1 : -1) * (home.w / 2 + 1.9 + chance(home.id + i, 422)),
          v = 1.5 + (chance(home.id + i, 423) - 0.3) * 6,
          x = home.x + Math.cos(a) * u - Math.sin(a) * v,
          y = home.y + Math.sin(a) * u + Math.cos(a) * v;
        if (nearWay(x, y, 1) || Math.abs(x - streamX(y)) < 6 || built(x, y, 1.5)) continue;
        put(KINDS.tree, x, y, 4 + chance(home.id + i, 424) * 2, home.id * 5 + i);
      }
  // Woods on the hills, thick in the hollows.
  for (let i = 0; i < 2600; i++) {
    const y = 184 + chance(i, 431) ** 1.3 * 300,
      wide = 170 + (y - 180) * 0.9,
      x = 6 + (chance(i, 432) * 2 - 1) * wide,
      thick = Math.sin(x * 0.021 + 1.3) * Math.cos(y * 0.019 + x * 0.007) + Math.sin(x * 0.006 - y * 0.011) * 0.6;
    if (named(x, y) || thick < 0.16 - (y > 260 ? 0.12 : 0) || Math.abs(x - streamX(Math.min(y, 214))) < 9 || inField(x, y, 4) || built(x, y, 7)) continue;
    put(chance(i, 433) < 0.86 ? KINDS.pine : KINDS.tree, x, y, 8 + chance(i, 434) * 7, i);
  }
  for (let i = 0; i < 420; i++) {
    const side = i % 2 ? 1 : -1,
      x = 6 + side * (128 + chance(i, 441) * 190),
      y = -10 + chance(i, 442) * 210;
    if (inField(x, y, 4) || nearWay(x, y, 3) || built(x, y, 6) || Math.sin(x * 0.05) * Math.cos(y * 0.045) < -0.1) continue;
    put(chance(i, 443) < 0.45 ? KINDS.pine : KINDS.tree, x, y, 6 + chance(i, 444) * 6, i + 900);
  }
  // Willow scrub by the water, bushes at the edges of things.
  for (let y = -60, i = 0; y < 206; y += 2.6, i++)
    for (const side of [-1, 1]) {
      const x = streamX(y) + side * (5.4 + chance(i * 2 + side, 451) * 2.6);
      if (chance(i * 2 + side, 452) < 0.5 || nearWay(x, y, 1) || Math.abs(y + 8) < 7 || Math.abs(y - 38.4) < 4.5) continue;
      put(KINDS.bush, x, y, 1.1 + chance(i * 2 + side, 453) * 1.5, i * 2 + side, 1, 1, 0.3);
    }
  for (let i = 0; i < 620; i++) {
    // In clumps, as birds and goats leave them.
    const nest = Math.floor(i / 5),
      x = -140 + chance(nest, 461) * 280 + (chance(i, 465) - 0.5) * 11,
      y = -52 + chance(nest, 462) * 240 + (chance(i, 466) - 0.5) * 7;
    if (nearWay(x, y, 1.6) || inField(x, y, 0.5) || built(x, y, 2) || Math.abs(x - streamX(y)) < 7 || Math.hypot((x - SQUARE.x) / SQUARE.rx, (y - SQUARE.y) / SQUARE.ry) < 1.25 || (Math.abs(x) < 100 && y > 8 && y < 30 && chance(i, 463) < 0.7)) continue;
    let home = false;
    for (const list of Object.values(HOUSES)) for (const h of list) if (Math.hypot(h.x - x, h.y - y) < 6.6) home = true;
    if (!home) put(KINDS.bush, x, y, 0.5 + chance(i, 464) ** 2 * 1.9, i + 2000, 1, 1, 0.2);
  }
  // An orchard in the meadow before the bridge, in rows, as a cooperative would plant it.
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 4; j++) {
      const x = 58 + i * 8.6 + (j % 2) * 1.4 + (chance(i * 9 + j, 471) - 0.5) * 1.2,
        y = -24 - j * 7.4 - i * 0.5 + (chance(i * 9 + j, 472) - 0.5) * 1.2;
      put(KINDS.tree, x, y, 3.7 + chance(i * 9 + j, 473) * 1.1, 3000 + i * 9 + j);
    }
  const pack = (list) => ({
    at: new Float32Array(list.flatMap((t) => t.slice(0, 4))),
    looks: new Float32Array(list.flatMap((t) => t.slice(4, 8))),
    many: list.length,
  });
  return near.map((list, kind) => {
    const low = far[kind].filter((t) => -t[2] < 232),
      high = far[kind].filter((t) => -t[2] >= 232),
      mixed = (l) => l.sort((a, b) => chance(a[8], 481) - chance(b[8], 481));
    return { near: pack(list), low: pack(mixed(low)), high: pack(mixed(high)) };
  });
}
