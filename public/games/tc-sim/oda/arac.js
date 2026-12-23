/**
 * Cars and a scooter, built from a row of cross-sections like a ship's hull.
 * They are nobody's model: a small saloon, a bigger one and a long one, with
 * plain wheels and no badge. Metres, nose towards +x, standing at the origin.
 */
const pow = (v, n) => Math.sign(v) * Math.abs(v) ** n;
/** Skin over cross-sections [x, bottom, top, half width, squareness]; `lean` pulls the top inwards. */
export function govde(rows, { sides = 28, lean = 0, smooth = 3 } = {}) {
  const at = [];
  for (let i = 0; i < rows.length - 1; i++) {
    const a = rows[Math.max(0, i - 1)], b = rows[i], c = rows[i + 1], d = rows[Math.min(rows.length - 1, i + 2)];
    for (let k = 0; k < smooth; k++) { const t = k / smooth; at.push(b.map((_, q) => { const m0 = (c[q] - a[q]) / 2, m1 = (d[q] - b[q]) / 2, t2 = t * t, t3 = t2 * t; const v = (2 * t3 - 3 * t2 + 1) * b[q] + (t3 - 2 * t2 + t) * m0 * 0.6 + (-2 * t3 + 3 * t2) * c[q] + (t3 - t2) * m1 * 0.6; return v; })); }
  }
  at.push(rows[rows.length - 1]);
  const pos = [], idx = [], uv = [], n = at.length, s1 = sides + 1;
  at.forEach(([x, lo, hi, w, sq], i) => { const mid = (lo + hi) / 2, h = (hi - lo) / 2, e = 2 / sq; for (let k = 0; k <= sides; k++) { const t = (k / sides) * Math.PI * 2, y = pow(Math.sin(t), e), z = pow(Math.cos(t), e); pos.push(x, mid + h * y, w * z * (1 - lean * Math.max(0, (y + 1) / 2))); uv.push(i / (n - 1), k / sides); } });
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < sides; k++) { const p = i * s1 + k, q = p + s1; idx.push(p, p + 1, q, p + 1, q + 1, q); }
  const nor = new Array(pos.length).fill(0), V = (i) => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
  for (let i = 0; i < idx.length; i += 3) { const [a, b, c] = [V(idx[i]), V(idx[i + 1]), V(idx[i + 2])], u = b.map((v, q) => v - a[q]), w = c.map((v, q) => v - a[q]), m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (let j = 0; j < 3; j++) for (let q = 0; q < 3; q++) nor[idx[i + j] * 3 + q] += m[q]; }
  // the seam where the ring closes, and the outward side
  for (let i = 0; i < n; i++) for (let q = 0; q < 3; q++) { const a = i * s1 * 3 + q, b = (i * s1 + sides) * 3 + q, v = nor[a] + nor[b]; nor[a] = nor[b] = v; }
  let out = 0; const cy = at.reduce((v, r) => v + (r[1] + r[2]) / 2, 0) / n; for (let i = 0; i < pos.length; i += 3) out += (pos[i + 1] - cy) * nor[i + 1] + pos[i + 2] * nor[i + 2];
  if (out < 0) { for (let i = 0; i < nor.length; i++) nor[i] = -nor[i]; for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]]; }
  for (let i = 0; i < nor.length; i += 3) { const l = Math.hypot(nor[i], nor[i + 1], nor[i + 2]) || 1; nor[i] /= l; nor[i + 1] /= l; nor[i + 2] /= l; }
  return { pos, nor, uv, idx };
}
const YAN = [Math.PI / 2, 0, 0];
export function teker(b, x, z, r = 0.3, w = 0.19, kol = 10) {
  const s = Math.sign(z) || 1;
  b.at([x, r, z], [s > 0 ? Math.PI / 2 : -Math.PI / 2, 0, 0], () => {
    b.turn("kumas", 0x1a1b1d, [[r * 0.66, -w / 2], [r * 0.94, -w / 2], [r, -w / 2 + 0.03], [r, w / 2 - 0.03], [r * 0.94, w / 2], [r * 0.66, w / 2 - 0.012]], [0, 0, 0], { sides: 34 });
    b.turn("mat", 0x141517, [[0.001, w / 2 - 0.09], [r * 0.7, w / 2 - 0.09]], [0, 0, 0], { sides: 26 });
    b.turn("metal", 0xc9ced2, [[r * 0.6, w / 2 - 0.05], [r * 0.69, w / 2 - 0.01], [r * 0.69, w / 2 - 0.028]], [0, 0, 0], { sides: 34 });
    for (let i = 0; i < kol; i++) { const a = (i / kol) * Math.PI * 2; b.bar("metal", 0xc3c8cc, [[Math.cos(a) * r * 0.1, w / 2 - 0.028, Math.sin(a) * r * 0.1], [Math.cos(a) * r * 0.64, w / 2 - 0.035, Math.sin(a) * r * 0.64]], r * 0.052, { sides: 5 }); }
    b.turn("metal", 0xd6dadd, [[0.001, w / 2 - 0.012], [r * 0.15, w / 2 - 0.016], [r * 0.17, w / 2 - 0.04]], [0, 0, 0], { sides: 16 });
  });
}
/** kind: kucuk (small), orta (family saloon), uzun (long and low). */
export function araba(b, { kind = "orta", colour = 0xb8322a, plaka = "beyaz" } = {}) {
  const K = { kucuk: { L: 4.18, w: 0.83, belt: 0.9, roof: 1.47, hood: 0.86, trunk: 0.99, r: 0.29, front: 0.3 }, orta: { L: 4.44, w: 0.88, belt: 0.92, roof: 1.46, hood: 0.87, trunk: 1.02, r: 0.31, front: 0.32 }, uzun: { L: 4.78, w: 0.91, belt: 0.93, roof: 1.42, hood: 0.88, trunk: 1.0, r: 0.335, front: 0.34 } }[kind];
  const h = K.L / 2, ax = h - 0.84, bx = -h + 0.92, w = K.w, P = "boya" in b ? "boya" : "parlak";
  // body up to the belt line
  b.add(govde([[-h, 0.42, 0.72, w * 0.5, 3], [-h + 0.05, 0.31, K.trunk - 0.1, w * 0.86, 4], [-h + 0.28, 0.24, K.trunk, w * 0.965, 5], [bx + 0.1, 0.22, K.trunk - 0.005, w, 5.4], [-0.35, 0.2, K.belt + 0.05, w, 5.6], [0.45, 0.2, K.belt + 0.02, w, 5.6], [ax - 0.45, 0.21, K.hood + 0.055, w * 0.995, 5.2], [ax, 0.23, K.hood + 0.01, w * 0.98, 5], [h - 0.3, 0.24, K.hood - 0.05, w * 0.95, 5], [h - 0.1, 0.26, K.hood - 0.12, w * 0.87, 4.6], [h - 0.02, 0.32, K.hood - 0.22, w * 0.76, 4], [h, 0.42, 0.55, w * 0.5, 3]], { sides: 40, smooth: 4 }), P, colour, [0, 0, 0], { jitter: 0 });
  // glass house, then the roof skin over it
  const g0 = -h + 0.72, g1 = ax - 0.36, R = K.roof, cab = (lo, up, grow) => [[g0, lo, lo + 0.02, w * 0.72 + grow, 3.4], [g0 + 0.34, lo, up - 0.13, w * 0.8 + grow, 3.6], [g0 + 0.72, lo, up - 0.02, w * 0.83 + grow, 4], [-0.15, lo, up, w * 0.845 + grow, 4.2], [0.3, lo, up - 0.02, w * 0.84 + grow, 4], [g1 - 0.42, lo, up - 0.17, w * 0.82 + grow, 3.6], [g1, lo, lo + 0.02, w * 0.74 + grow, 3.4]];
  b.add(govde(cab(K.belt - 0.12, R - 0.012, 0), { sides: 36, lean: 0.2, smooth: 4 }), "camsi", 0x10181d, [0, 0, 0], { jitter: 0 });
  b.add(govde([[g0 + 0.5, R - 0.115, R - 0.045, w * 0.56, 3], [g0 + 0.74, R - 0.11, R - 0.004, w * 0.655, 4], [-0.15, R - 0.1, R + 0.014, w * 0.69, 4.4], [0.32, R - 0.11, R - 0.006, w * 0.675, 4], [0.56, R - 0.125, R - 0.055, w * 0.6, 3]], { sides: 32, smooth: 4 }), P, colour, [0, 0, 0], { jitter: 0 });
  for (const s of [1, -1]) {
    const z = (y) => s * w * (0.985 - Math.max(0, y - K.belt) * 0.46);
    // pillars, belt line, sill, door seams, handles, mirror
    b.bar(P, colour, [[g1 - 0.08, K.belt + 0.03, s * w * 0.765], [g1 - 0.4, R - 0.17, s * w * 0.655], [g1 - 0.62, R - 0.075, s * w * 0.62]], 0.03, { sides: 8 }); b.bar(P, colour, [[g0 + 0.1, K.trunk - 0.02, s * w * 0.73], [g0 + 0.36, R - 0.15, s * w * 0.65], [g0 + 0.62, R - 0.07, s * w * 0.62]], 0.05, { sides: 8 });
    b.bar("mat", 0x15181a, [[-0.18, K.belt, s * w * 0.86], [-0.2, R - 0.06, s * w * 0.7]], 0.028, { sides: 6 }); b.bar("metal", 0xaab0b4, [[g0 + 0.2, K.belt + 0.075, s * w * 0.9], [-0.2, K.belt + 0.06, s * w * 0.925], [g1 - 0.12, K.belt + 0.035, s * w * 0.89]], 0.009, { sides: 5 });
    b.bar("mat", 0x0f1112, [[bx + 0.42, 0.27, s * w * 0.985], [ax - 0.42, 0.27, s * w * 0.985]], 0.035, { sides: 6 });
    for (const x of [-0.19, ax - 0.62, bx + 0.5]) b.bar("mat", 0x101214, [[x, 0.36, s * w * 0.996], [x, 0.62, s * w * 1.002], [x + (x > 0 ? 0.03 : -0.01), K.belt - 0.01, s * w * 0.968]], 0.0045, { sides: 4 });
    for (const x of [-0.38, 0.36]) b.box("metal", 0xb9bec2, [0.17, 0.022, 0.03], [x, K.belt - 0.14, s * w * 1.0], { r: 0.01 });
    b.ball(P, colour, 0.1, [g1 - 0.3, K.belt + 0.1, s * (w + 0.09)], { scale: [0.62, 0.66, 1], w: 14, h: 10 }); b.bar("mat", 0x17191b, [[g1 - 0.28, K.belt + 0.04, s * w * 0.9], [g1 - 0.29, K.belt + 0.08, s * (w + 0.04)]], 0.018);
    // lamps
    b.ball("camlamba", 0xeef4fa, 0.16, [h - 0.16, K.hood - 0.185, s * w * 0.7], { scale: [0.95, 0.42, 1.05], rot: [0, s * 0.62, 0.06], w: 20, h: 14 }); b.ball("isik", 0xfff6e0, 0.04, [h - 0.055, K.hood - 0.19, s * w * 0.62], { w: 12, h: 10, scale: [0.7, 0.8, 1] });
    b.ball("camkirmizi", 0xc2161c, 0.15, [-h + 0.1, K.trunk - 0.17, s * w * 0.7], { scale: [0.6, 0.55, 1.2], rot: [0, -s * 0.35, 0] });
    b.ball("camlamba", 0xe9eef2, 0.055, [h - 0.045, 0.44, s * w * 0.56], { scale: [0.5, 0.7, 1] });
    for (const x of [ax, bx]) { b.at([x, K.r, s * (w - 0.11)], YAN, () => b.turn("mat", 0x08090a, [[0.001, -0.13], [K.r * 1.16, -0.13], [K.r * 1.16, 0.115], [0.001, 0.115]], [0, 0, 0], { sides: 30 })); teker(b, x, s * (w - 0.075), K.r, 0.2, kind === "uzun" ? 10 : kind === "orta" ? 7 : 5); }
    void z;
  }
  b.box("mat", 0x0d0f10, [0.06, 0.13, w * 0.86], [h - 0.045, 0.47, 0], { r: 0.03 }); for (const y of [0.5, 0.55]) b.box("metal", 0xb4babe, [0.02, 0.012, w * 0.78], [h - 0.02, y, 0], { r: 0.005 });
  b.box("mat", 0x121416, [0.05, 0.08, w * 1.05], [h - 0.045, 0.31, 0], { r: 0.025 }); b.box("mat", 0x15181a, [0.05, 0.12, w * 1.1], [-h + 0.03, 0.31, 0], { r: 0.03 });
  for (const [x, y] of [[h + 0.012, 0.36], [-h - 0.012, 0.56]]) { b.box("mat", plaka === "beyaz" ? 0xf6f6f2 : 0xe9c64a, [0.012, 0.1, 0.46], [x, y, 0], { r: 0.006, shade: 0 }); b.box("mat", 0x1f4fa0, [0.0125, 0.1, 0.045], [x + Math.sign(x) * 0.001, y, Math.sign(x) * 0.206], { r: 0.004, shade: 0 }); }
}
export function motosiklet(b, { colour = 0xb8322a } = {}) {
  const r = 0.26, fx = 0.62, bx = -0.62;
  for (const x of [fx, bx]) b.at([x, r, 0], YAN, () => { b.turn("kumas", 0x1b1c1e, [[r * 0.7, -0.055], [r * 0.93, -0.055], [r, -0.02], [r, 0.02], [r * 0.93, 0.055], [r * 0.7, 0.055]], [0, 0, 0], { sides: 32 }); b.turn("metal", 0xb7bcc0, [[0.05, -0.04], [r * 0.72, -0.04], [r * 0.72, 0.04], [0.05, 0.04]], [0, 0, 0], { sides: 26 }); });
  b.add(govde([[-0.95, 0.55, 0.62, 0.05, 2.6], [-0.75, 0.4, 0.7, 0.14, 3], [-0.4, 0.32, 0.72, 0.17, 3.4], [-0.1, 0.2, 0.6, 0.17, 3.4], [0.05, 0.18, 0.34, 0.2, 4], [0.34, 0.18, 0.34, 0.2, 4], [0.42, 0.2, 0.42, 0.18, 3]], { sides: 24, smooth: 4 }), "parlak", colour, [0, 0, 0], { jitter: 0 });
  b.at([0.44, 0.24, 0], [0, 0, 0.3], () => { b.box("parlak", colour, [0.1, 0.62, 0.36], [0, 0, 0], { r: 0.045 }); b.box("mat", 0x1d1f21, [0.03, 0.46, 0.28], [-0.05, 0.05, 0], { r: 0.012 }); });
  b.add(govde([[-0.84, 0.71, 0.75, 0.08, 3], [-0.6, 0.7, 0.82, 0.15, 3.2], [-0.2, 0.68, 0.78, 0.15, 3.2], [0.0, 0.66, 0.72, 0.09, 3]], { sides: 20, smooth: 4 }), "deri", 0x1f1a18, [0, 0, 0], { jitter: 0 });
  b.add(govde([[0.44, 0.44, 0.5, 0.05, 3], [0.56, 0.46, 0.56, 0.07, 3], [0.72, 0.42, 0.52, 0.07, 3], [0.88, 0.32, 0.38, 0.05, 3]], { sides: 16 }), "parlak", colour, [0, 0, 0], { jitter: 0 });
  for (const s of [-1, 1]) { b.bar("metal", 0xaeb4b8, [[fx, r, s * 0.075], [0.5, 0.62, s * 0.075]], 0.017); b.bar("mat", 0x1b1c1e, [[0.35, 0.98, s * 0.09], [0.3, 1.0, s * 0.3]], 0.019); b.bar("metal", 0xaeb4b8, [[0.33, 1.0, s * 0.2], [0.36, 1.16, s * 0.27]], 0.006); b.ball("parlak", 0x1c1e20, 0.06, [0.36, 1.19, s * 0.28], { scale: [0.3, 0.8, 1] }); }
  b.ball("parlak", colour, 0.14, [0.4, 0.94, 0], { scale: [0.8, 0.8, 1.1] }); b.ball("camlamba", 0xf6f8ff, 0.075, [0.5, 0.94, 0], { scale: [0.5, 1, 1.2] }); b.ball("camkirmizi", 0xc2161c, 0.06, [-0.93, 0.6, 0], { scale: [0.5, 0.7, 1.4] });
  b.bar("metal", 0xaeb4b8, [[-0.15, 0.2, 0.17], [-0.55, 0.24, 0.17], [-0.86, 0.34, 0.17]], 0.04); b.box("mat", 0x232527, [0.34, 0.2, 0.2], [-0.35, 0.18, 0], { r: 0.05 }); b.bar("metal", 0x8d9296, [[0.0, 0.2, 0.12], [-0.06, 0.0, 0.24]], 0.012);
}
