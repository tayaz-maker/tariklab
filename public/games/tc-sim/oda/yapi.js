/**
 * Modelling kit of the room: bevelled boxes, turned shapes and flat pictures
 * collected into a handful of meshes. Everything in the room is drawn in code;
 * no model file and no picture is downloaded.
 */
const TAU = Math.PI * 2;
export const seeded = (seed) => () => ((seed = (Math.imul(seed ^ (seed >>> 15), 1 | seed) + 0x6d2b79f5) | 0), ((seed ^ (seed >>> 14)) >>> 0) / 4294967296);

/** 24 corners that keep their face normal; the light rounds the edge between them. */
function bevelBox(w, h, d, r) {
  const x = w / 2, y = h / 2, z = d / 2, b = Math.min(r, x * 0.98, y * 0.98, z * 0.98);
  const pos = [], nor = [], uv = [], idx = [], at = {};
  const faces = [["x", 1], ["x", -1], ["y", 1], ["y", -1], ["z", 1], ["z", -1]];
  for (const [axis, s] of faces) for (const u of [-1, 1]) for (const v of [-1, 1]) {
    let p, n, t;
    if (axis === "x") { p = [s * x, u * (y - b), v * (z - b)]; n = [s, 0, 0]; t = [(v * s * -1 + 1) / 2, (u + 1) / 2]; at[`x${s},${s},${u},${v}`] = pos.length / 3; }
    else if (axis === "y") { p = [u * (x - b), s * y, v * (z - b)]; n = [0, s, 0]; t = [(u + 1) / 2, (1 - v * s) / 2]; at[`y${s},${u},${s},${v}`] = pos.length / 3; }
    else { p = [u * (x - b), v * (y - b), s * z]; n = [0, 0, s]; t = [(u * s + 1) / 2, (v + 1) / 2]; at[`z${s},${u},${v},${s}`] = pos.length / 3; }
    pos.push(...p); nor.push(...n); uv.push(...t);
  }
  const X = (s, u, v) => at[`x${s},${s},${u},${v}`], Y = (u, s, v) => at[`y${s},${u},${s},${v}`], Z = (u, v, s) => at[`z${s},${u},${v},${s}`];
  const P = (i) => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]], N = (i) => [nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]];
  const tri = (a, c, e) => {
    const [ax, ay, az] = P(a), [cx, cy, cz] = P(c), [ex, ey, ez] = P(e), m = [N(a), N(c), N(e)];
    const ux = cx - ax, uy = cy - ay, uz = cz - az, vx = ex - ax, vy = ey - ay, vz = ez - az;
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const out = m.reduce((q, k) => q + nx * k[0] + ny * k[1] + nz * k[2], 0);
    idx.push(...(out >= 0 ? [a, c, e] : [a, e, c]));
  };
  const quad = (a, c, e, g) => { tri(a, c, e); tri(c, g, e); };
  for (const s of [1, -1]) {
    quad(X(s, -1, -1), X(s, 1, -1), X(s, -1, 1), X(s, 1, 1));
    quad(Y(-1, s, -1), Y(1, s, -1), Y(-1, s, 1), Y(1, s, 1));
    quad(Z(-1, -1, s), Z(1, -1, s), Z(-1, 1, s), Z(1, 1, s));
    for (const t of [1, -1]) {
      quad(X(s, t, -1), X(s, t, 1), Y(s, t, -1), Y(s, t, 1));
      quad(X(s, -1, t), X(s, 1, t), Z(s, -1, t), Z(s, 1, t));
      quad(Y(-1, s, t), Y(1, s, t), Z(-1, s, t), Z(1, s, t));
      for (const v of [1, -1]) tri(X(s, t, v), Y(s, t, v), Z(s, t, v));
    }
  }
  return { pos, nor, uv, idx };
}
/** A turned shape: profile rows are [radius, height]; `from`/`to` cut a slice of the turn. */
function turned(rows0, sides, from = 0, to = TAU) {
  const profile = rows0[0][1] > rows0[rows0.length - 1][1] ? [...rows0].reverse() : rows0; // always read upwards, or the skin faces inwards
  const pos = [], nor = [], uv = [], idx = [], rows = profile.length;
  for (let i = 0; i < rows; i++) {
    const [r, y] = profile[i], a = profile[Math.max(0, i - 1)], b = profile[Math.min(rows - 1, i + 1)];
    let nr = b[1] - a[1], ny = a[0] - b[0];
    const l = Math.hypot(nr, ny) || 1;
    nr /= l; ny /= l;
    for (let k = 0; k <= sides; k++) {
      const t = from + ((to - from) * k) / sides, c = Math.cos(t), s = Math.sin(t);
      pos.push(r * c, y, r * s); nor.push(nr * c, ny, nr * s); uv.push(k / sides, i / (rows - 1));
    }
  }
  for (let i = 0; i < rows - 1; i++) for (let k = 0; k < sides; k++) {
    const p = i * (sides + 1) + k, q = p + sides + 1;
    idx.push(p, q, p + 1, p + 1, q, q + 1);
  }
  return { pos, nor, uv, idx };
}
function ball(r, w = 14, h = 9) {
  const pos = [], nor = [], uv = [], idx = [];
  for (let i = 0; i <= h; i++) for (let k = 0; k <= w; k++) {
    const a = (Math.PI * i) / h, t = (TAU * k) / w, n = [Math.sin(a) * Math.cos(t), Math.cos(a), Math.sin(a) * Math.sin(t)];
    pos.push(n[0] * r, n[1] * r, n[2] * r); nor.push(...n); uv.push(k / w, 1 - i / h);
  }
  for (let i = 0; i < h; i++) for (let k = 0; k < w; k++) { const p = i * (w + 1) + k, q = p + w + 1; idx.push(p, p + 1, q, p + 1, q + 1, q); }
  return { pos, nor, uv, idx };
}
/** A round bar along a list of points: pipes, legs, wires, frames of chairs. */
function bar(points, r, sides = 7) {
  const pos = [], nor = [], uv = [], idx = [], n = points.length;
  let ref = [0, 1, 0];
  for (let i = 0; i < n; i++) {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(n - 1, i + 1)];
    let d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const l = Math.hypot(...d) || 1;
    d = d.map((v) => v / l);
    if (Math.abs(d[0] * ref[0] + d[1] * ref[1] + d[2] * ref[2]) > 0.94) ref = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    let u = [d[1] * ref[2] - d[2] * ref[1], d[2] * ref[0] - d[0] * ref[2], d[0] * ref[1] - d[1] * ref[0]];
    const m = Math.hypot(...u) || 1;
    u = u.map((v) => v / m);
    const v = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
    for (let k = 0; k <= sides; k++) {
      const t = (TAU * k) / sides, c = Math.cos(t), s = Math.sin(t), q = [u[0] * c + v[0] * s, u[1] * c + v[1] * s, u[2] * c + v[2] * s];
      pos.push(points[i][0] + q[0] * r, points[i][1] + q[1] * r, points[i][2] + q[2] * r); nor.push(...q); uv.push(k / sides, i / (n - 1));
    }
  }
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < sides; k++) { const p = i * (sides + 1) + k, q = p + sides + 1; idx.push(p, p + 1, q, p + 1, q + 1, q); }
  return { pos, nor, uv, idx };
}
const sheet = (w, h) => ({ pos: [-w / 2, -h / 2, 0, w / 2, -h / 2, 0, -w / 2, h / 2, 0, w / 2, h / 2, 0], nor: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], uv: [0, 0, 1, 0, 0, 1, 1, 1], idx: [0, 1, 2, 1, 3, 2] });
/** Hanging cloth: folds along x, falling along y. */
function drape(w, h, folds, depth, gather = 0) {
  const nx = Math.max(8, folds * 6), ny = gather ? 10 : 2, pos = [], nor = [], uv = [], idx = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const u = i / nx, v = j / ny, a = u * folds * TAU, pull = gather ? 1 - gather * Math.sin(Math.PI * Math.min(1, v * 1.15)) ** 2 : 1;
    pos.push((u - 0.5) * w * pull, -v * h, Math.sin(a) * depth * (0.55 + 0.45 * v));
    const slope = (Math.cos(a) * depth * folds * TAU) / w, l = Math.hypot(slope, 1);
    nor.push(-slope / l, 0, 1 / l); uv.push(u, 1 - v);
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const p = j * (nx + 1) + i, q = p + nx + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); }
  return { pos, nor, uv, idx };
}

/** Collects shapes per material; `build` hands back one mesh for each. */
export class Yapi {
  constructor(T, seed = 5) {
    this.T = T; this.parts = new Map(); this.stack = [new T.Matrix4()]; this.random = seeded(seed);
    this.m = new T.Matrix4(); this.q = new T.Quaternion(); this.e = new T.Euler(); this.v = new T.Vector3(); this.s = new T.Vector3(); this.c = new T.Color(); this.n = new T.Matrix3();
  }
  get top() { return this.stack[this.stack.length - 1]; }
  /** Runs `draw` in a moved and turned frame. */
  at([x, y, z], turn, draw, scale = 1) {
    const [rx, ry, rz] = Array.isArray(turn) ? turn : [0, turn || 0, 0];
    const m = new this.T.Matrix4().compose(this.v.set(x, y, z), this.q.setFromEuler(this.e.set(rx, ry, rz)), this.s.setScalar(scale));
    this.stack.push(new this.T.Matrix4().multiplyMatrices(this.top, m));
    draw(this);
    this.stack.pop();
    return this;
  }
  add(shape, mat, colour, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], shade = 0, jitter = 0.018, uv = null } = {}) {
    if (!this.parts.has(mat)) this.parts.set(mat, { pos: [], nor: [], uv: [], col: [], idx: [] });
    const out = this.parts.get(mat), base = out.pos.length / 3, count = shape.pos.length / 3;
    const local = this.m.compose(this.v.set(...pos), this.q.setFromEuler(this.e.set(...rot)), this.s.set(...scale));
    const world = new this.T.Matrix4().multiplyMatrices(this.top, local), normal = this.n.getNormalMatrix(world), v = this.v, tint = this.c.set(colour);
    const wobble = 1 + (this.random() - 0.5) * 2 * jitter;
    let low = Infinity, high = -Infinity;
    if (shade) for (let i = 0; i < count; i++) { low = Math.min(low, shape.pos[i * 3 + 1]); high = Math.max(high, shape.pos[i * 3 + 1]); }
    for (let i = 0; i < count; i++) {
      v.fromArray(shape.pos, i * 3).applyMatrix4(world); out.pos.push(v.x, v.y, v.z);
      v.fromArray(shape.nor, i * 3).applyMatrix3(normal).normalize(); out.nor.push(v.x, v.y, v.z);
      const u0 = shape.uv[i * 2], v0 = shape.uv[i * 2 + 1];
      out.uv.push(...(uv ? [uv[0] + u0 * (uv[2] - uv[0]), uv[1] + v0 * (uv[3] - uv[1])] : [u0, v0]));
      const k = wobble * (shade ? 1 - shade * (1 - (shape.pos[i * 3 + 1] - low) / (high - low || 1)) : 1);
      out.col.push(tint.r * k, tint.g * k, tint.b * k);
    }
    const flip = world.determinant() < 0;
    for (let i = 0; i < shape.idx.length; i += 3) out.idx.push(base + shape.idx[i], base + shape.idx[i + (flip ? 2 : 1)], base + shape.idx[i + (flip ? 1 : 2)]);
    return this;
  }
  /** Box standing on `pos` (its bottom centre), as furniture is measured. */
  box(mat, colour, [w, h, d], [x, y, z], o = {}) { return this.add(bevelBox(w, h, d, o.r ?? 0.012), mat, colour, [x, y + h / 2, z], { shade: 0.07, ...o }); }
  turn(mat, colour, profile, pos, o = {}) { return this.add(turned(profile, o.sides || 16, o.from, o.to), mat, colour, pos, o); }
  rod(mat, colour, r, h, [x, y, z], o = {}) { return this.add(turned([[0, 0], [r, 0], [o.r2 ?? r, h], [0, h]].flatMap((p, i) => (i === 1 || i === 2 ? [p, p] : [p])), o.sides || 14), mat, colour, [x, y, z], o); }
  ball(mat, colour, r, pos, o = {}) { return this.add(ball(r, o.w, o.h), mat, colour, pos, o); }
  bar(mat, colour, points, r, o = {}) { return this.add(bar(points, r, o.sides), mat, colour, [0, 0, 0], { jitter: 0, ...o }); }
  sheet(mat, colour, w, h, pos, o = {}) { return this.add(sheet(w, h), mat, colour, pos, { jitter: 0, ...o }); }
  drape(mat, colour, w, h, pos, o = {}) { return this.add(drape(w, h, o.folds || 7, o.depth ?? 0.03, o.gather || 0), mat, colour, pos, { jitter: 0, ...o }); }
  build(materials, { cast = true, receive = true } = {}) {
    const { T } = this, group = new T.Group();
    for (const [mat, p] of this.parts) {
      const g = new T.BufferGeometry(), M = materials[mat];
      if (!M) throw new Error(`oda: no material "${mat}"`);
      g.setAttribute("position", new T.BufferAttribute(new Float32Array(p.pos), 3));
      g.setAttribute("normal", new T.BufferAttribute(new Float32Array(p.nor), 3));
      g.setAttribute("uv", new T.BufferAttribute(new Float32Array(p.uv), 2));
      g.setAttribute("color", new T.BufferAttribute(new Float32Array(p.col), 3));
      g.setIndex(p.pos.length / 3 > 65535 ? new T.BufferAttribute(new Uint32Array(p.idx), 1) : new T.BufferAttribute(new Uint16Array(p.idx), 1));
      const mesh = new T.Mesh(g, M);
      mesh.castShadow = cast && !M.userData.noCast; mesh.receiveShadow = receive && !M.userData.noReceive;
      if (M.userData.order) mesh.renderOrder = M.userData.order;
      mesh.name = mat;
      group.add(mesh);
    }
    return group;
  }
}
