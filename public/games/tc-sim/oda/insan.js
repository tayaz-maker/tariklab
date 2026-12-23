/**
 * The people of the room: sculpted figures with real joints, faces and hands.
 * A figure is told where to be and what to do; it walks there and does it.
 */
import { Yapi } from "./yapi.js";

export const TEN = [0xf0c8a4, 0xe2b48c, 0xd19f78, 0xb98260];
export const SAC = { siyah: 0x231b18, kahve: 0x4a2f22, kumral: 0x7a5636, kizil: 0x8c4324, gri: 0x9c9892, beyaz: 0xdeded8 };
/** Heights in metres; children keep big heads. */
const BOY = { bebek: [0.62, 1.5], cocuk: [1.02, 1.3], ergen: [1.44, 1.1], yetiskin: [1.62, 1], yasli: [1.55, 1] };
const LEG = 0.7;

/** A smooth closed form given by a function of direction; normals are measured on the form itself. */
function form(at, W, H, top = 0, bottom = () => Math.PI, light = 0) {
  const pos = [], nor = [], uv = [], idx = [], e = 0.004;
  const p = (a, t) => { const s = Math.sin(a); return at(s * Math.cos(t), Math.cos(a), s * Math.sin(t), t); };
  for (let i = 0; i <= H; i++) for (let j = 0; j <= W; j++) {
    const t = (j / W) * Math.PI * 2, end = bottom(t), from = typeof top === "function" ? top(t) : top, a = Math.max(0.0005, from + (end - from) * (i / H)), q = p(a, t), n = Math.min(Math.PI - 0.01, Math.max(0.01, a)), u = p(n + e, t), v = p(n, t + e), o = p(n, t);
    const ax = u[0] - o[0], ay = u[1] - o[1], az = u[2] - o[2], bx = v[0] - o[0], by = v[1] - o[1], bz = v[2] - o[2]; let nx = by * az - bz * ay, ny = bz * ax - bx * az, nz = bx * ay - by * ax; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; if (nx * o[0] + ny * o[1] + nz * o[2] < 0) { nx = -nx; ny = -ny; nz = -nz; }
    pos.push(...q); nor.push(nx, ny + light, nz); uv.push(0, 0);
  }
  for (let i = 0; i < H; i++) for (let j = 0; j < W; j++) { const a = i * (W + 1) + j, b = a + W + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  return { pos, nor, uv, idx };
}
const bell = (d, w) => Math.exp(-(d * d) / (2 * w * w)), ramp = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** The skull: brow, cheeks, jaw and a small nose in one skin. */
function yuz(woman, child, wide) {
  const jaw = child ? 0.13 : woman ? 0.25 : 0.15, nose = child ? 0.016 : woman ? 0.02 : 0.027, full = child ? 0.012 : 0.007;
  return (dx, dy, dz) => {
    const low = Math.max(0, -dy), rx = 0.121 * wide * (1 - jaw * low ** 1.4), x = dx * rx;
    let y = dy * (dy > 0 ? 0.142 : child ? 0.132 : 0.146), z = dz * (dz > 0 ? 0.124 : 0.134) * (1 - 0.1 * low ** 2);
    const front = Math.max(0, dz);
    z += front * (nose * bell(x, 0.0155) * bell(y + 0.024, 0.019) + nose * 0.45 * bell(x, 0.012) * bell(y - 0.008, 0.024) + 0.005 * bell(y - 0.05, 0.022) - 0.011 * (bell(x - 0.046, 0.02) + bell(x + 0.046, 0.02)) * bell(y - 0.012, 0.019) + full * (bell(x - 0.062, 0.03) + bell(x + 0.062, 0.03)) * bell(y + 0.04, 0.03) + (child ? 0.004 : 0.01) * bell(x, 0.03) * bell(y + 0.118, 0.022) + 0.004 * bell(x, 0.02) * bell(y + 0.066, 0.01));
    return [x, y, z];
  };
}

function build(T, material, look) {
  const skin = TEN[look.ten ?? 1], hair = SAC[look.sac] ?? look.sac ?? SAC.siyah, top = look.ust ?? 0x3f6277, low = look.alt ?? 0x37404d, shoe = look.ayak ?? 0x4a3227;
  const part = (draw) => { const b = new Yapi(T, 3); draw(b); const g = b.build(material); g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
  const J = {}, root = new T.Group(), J0 = { jitter: 0 };
  J.hips = new T.Group(); J.hips.position.y = LEG; root.add(J.hips);
  const woman = look.kadin, child = look.boy === "cocuk" || look.boy === "bebek", old = look.boy === "yasli", wide = look.genis ? 1.14 : 1, skirt = look.etek, outer = look.hirka ?? top, tint = (c, k) => { const f = (v) => Math.min(255, Math.max(0, Math.round(v * k))); return (f((c >> 16) & 255) << 16) | (f((c >> 8) & 255) << 8) | f(c & 255); };
  J.torso = part((b) => {
    const s = woman ? [[0.001, -0.03], [0.112, -0.03], [0.122, 0.01], [0.118, 0.07], [0.101, 0.18], [0.112, 0.27], [0.128, 0.345], [0.124, 0.41], [0.104, 0.455], [0.066, 0.487], [0.046, 0.5]] : [[0.001, -0.03], [0.114, -0.03], [0.12, 0.02], [0.118, 0.1], [0.122, 0.2], [0.136, 0.3], [0.146, 0.38], [0.14, 0.435], [0.112, 0.472], [0.068, 0.498], [0.048, 0.508]];
    const cut = [1.24 * wide, 1, 0.84 * wide];
    b.turn("kumas", top, s, [0, 0, 0], { sides: 32, scale: cut, shade: 0.14, ...J0 });
    b.turn("kumas", tint(top, 0.86), [[0.06, -0.034], [0.113, -0.034], [0.124, -0.026], [0.125, 0.0], [0.114, 0.01]], [0, 0, 0], { sides: 28, scale: cut, ...J0 });
    b.turn("ten", skin, [[0.05, 0.44], [0.041, 0.5], [0.04, 0.57]], [0, 0, 0.004], { sides: 18, ...J0 });
    if (look.yaka) b.turn("kumas", look.yaka, [[0.066, 0.478], [0.072, 0.505], [0.056, 0.532], [0.05, 0.53]], [0, 0, 0.002], { sides: 22, scale: [1.05, 1, 0.98], ...J0 }); else b.turn("kumas", tint(top, 0.84), [[0.062, 0.486], [0.062, 0.504], [0.05, 0.514], [0.046, 0.508]], [0, 0, 0.002], { sides: 22, ...J0 });
    if (look.hirka) { b.turn("kumas", look.hirka, s.slice(1, 10).map(([r, y]) => [r + 0.011, y]), [0, 0, 0], { sides: 30, from: 1.98, to: 7.44, scale: cut, shade: 0.12, ...J0 }); for (let i = 0; i < 4; i++) b.ball("sac", tint(look.hirka, 0.55), 0.0075, [0.062, 0.05 + i * 0.085, (woman ? [0.103, 0.09, 0.098, 0.113] : [0.107, 0.11, 0.117, 0.128])[i] * wide], { w: 8, h: 6, scale: [1, 1, 0.5], ...J0 }); }
    if (look.onluk) b.box("kumas", look.onluk, [0.2, 0.34, 0.02], [0, -0.12, 0.112], { r: 0.008, ...J0 });
    if (!skirt) b.turn("kumas", low, [[0.001, -0.09], [0.08, -0.084], [0.118, -0.045], [0.12, 0.01]], [0, 0, 0], { sides: 26, scale: [1.2 * wide, 1, 0.86 * wide], ...J0 });
  });
  J.hips.add(J.torso);
  if (skirt) {
    J.etek = part((b) => b.turn("kumas", skirt, [[0.196, -0.43], [0.2, -0.425], [0.172, -0.2], [0.134, -0.02], [0.12, 0.05]], [0, 0, 0], { sides: 30, scale: [1.12, 1, 0.92], shade: 0.18, ...J0 }));
    // Seated, the cloth lies over the lap and falls from the knees.
    J.kucak = part((b) => { b.box("kumas", skirt, [0.29, 0.13, 0.42], [0, -0.075, 0.15], { r: 0.055, ...J0 }); b.box("kumas", skirt, [0.3, 0.26, 0.07], [0, -0.29, 0.335], { r: 0.03, shade: 0.16, ...J0 }); });
    J.kucak.visible = false; J.hips.add(J.etek, J.kucak);
  }
  const face = yuz(woman, child, look.genis ? 1.05 : 1), lids = [];
  J.head = part((b) => {
    const C = [0, 0.142, 0], on = (x, y) => { const dy = Math.max(-1, Math.min(1, y / (y > 0 ? 0.142 : child ? 0.132 : 0.146))), dx = x / Math.max(0.02, face(1, dy, 0)[0]), dz = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy)); return face(dx, dy, dz)[2]; };
    b.add(form(face, 44, 34), "ten", skin, C, J0);
    { // Warmth on the cheeks, the nose and the ears, painted into the skin
      const q = b.parts.get("ten"), warm = new T.Color(D(skin)); for (let i = 0; i < q.pos.length; i += 3) { const [x, y, z] = [q.pos[i], q.pos[i + 1] - C[1], q.pos[i + 2]], k = z > 0 ? 0.62 * bell(Math.abs(x) - 0.066, 0.024) * bell(y + 0.034, 0.021) + 0.3 * bell(x, 0.014) * bell(y + 0.026, 0.014) : 0; for (const [n, c] of [[0, warm.r], [1, warm.g], [2, warm.b]]) q.col[i + n] += (c - q.col[i + n]) * k; } }
    const brow = look.kas ?? (old ? 0x8d8880 : hair), ey = child ? 0.004 : 0.012, ex = 0.046, er = child ? 0.0265 : woman ? 0.0245 : 0.0225;
    for (const x of [-1, 1]) {
      const ez = on(x * ex, ey) - er * 0.52, P = (dx, dy, dz) => [x * ex + dx, C[1] + ey + dy, ez + dz], look2 = -x * 0.0018;
      b.ball("goz", 0xfbf7f0, er, P(0, 0, 0), { w: 18, h: 14, scale: [1, 1.04, 0.86], ...J0 });
      b.ball("goz", look.goz ?? 0x4d2f1c, er * 0.7, P(look2, 0.0005, er * 0.5), { w: 16, h: 10, scale: [1, 1.05, 0.6], ...J0 });
      b.ball("goz", 0x120c0a, er * 0.42, P(look2, 0.0005, er * 0.74), { w: 12, h: 8, scale: [1, 1.05, 0.5], ...J0 });
      b.ball("isik", 0xffffff, er * 0.16, P(look2 + 0.0052, 0.0068, er * 0.87), { w: 8, h: 6, ...J0 });
      // Lids: the upper one rests low, the lower one only carries the eye.
      lids.push([x < 0 ? "R" : "L", P(0, 0, 0), (q) => { q.add(form((dx, dy, dz) => [dx * er * 1.1, dy * er * 1.14, dz * er * 0.98], 20, 8, 0, () => 1.12), "ten", tint(skin, 0.93), [0, 0, 0], { rot: [old ? 0.3 : woman || child ? 0.0 : 0.1, 0, 0], ...J0 });
      b.add(form((dx, dy, dz) => [dx * er * 1.08, dy * er * 1.12, dz * er * 0.95], 18, 6, 0, () => 0.9), "ten", tint(skin, 0.96), P(0, 0, 0), { rot: [Math.PI + 0.12, 0, 0], ...J0 });
      { const L = []; for (let i = 0; i <= 6; i++) { const u = -0.95 + i * 0.317; L.push([Math.sin(u) * er * 1.09, Math.cos(u) * er * 0.3 + er * (old ? 0.22 : woman || child ? 0.46 : 0.38), Math.cos(u) * er * 0.97]); } q.bar("sac", woman ? 0x1b1311 : tint(brow, 0.6), L, woman ? 0.0032 : 0.0018, { sides: 5 }); } }]);
      const by = ey + er + (woman ? 0.017 : 0.014), B = (look.ruh === "gergin" ? [[-0.022, -0.0065], [-0.008, -0.001], [0.01, 0.0035], [0.026, 0.001]] : look.ruh === "dusuk" ? [[-0.022, 0.006], [-0.008, 0.0045], [0.01, 0.0], [0.026, -0.0085]] : [[-0.022, 0.001], [-0.008, 0.0045], [0.01, 0.0035], [0.026, -0.0055]]).map(([u, w]) => { const bx = x * (ex + u), yy = by + w; return [bx, C[1] + yy, on(bx, yy) + 0.001]; }); b.bar("sac", brow, B, woman ? 0.0042 : 0.0062, { sides: 6 });
      b.ball("ten", skin, 0.031, [x * 0.12 * (look.genis ? 1.04 : 1), 0.135, -0.006], { w: 14, h: 10, scale: [0.42, 1, 0.72], ...J0 }); b.ball("ten", tint(skin, 0.82), 0.017, [x * 0.127 * (look.genis ? 1.04 : 1), 0.136, 0.004], { w: 10, h: 7, scale: [0.42, 1, 0.7], ...J0 });
      if (woman && !child) b.ball("isik", 0xe9c46a, 0.0052, [x * 0.122, 0.1, 0.006], { w: 8, h: 6, ...J0 });
    }
    { const egri = look.ruh === "gergin" ? 0.0004 : look.ruh === "dusuk" ? -0.0056 : 0.0062, my = look.ruh === "dusuk" ? -0.064 : -0.068, W = woman ? 0.022 : 0.026, M = [-1, -0.5, 0, 0.5, 1].map((u) => [u * W, C[1] + my + egri * u * u, on(u * W, my + egri * u * u) + 0.0004]); if (look.biyik || look.sakal) { const c = !look.biyik || look.biyik === true ? hair : look.biyik; for (const x of [-1, 1]) b.ball("sac", c, 0.022, [x * 0.016, C[1] - 0.052, on(0.016, -0.052) + 0.002], { w: 12, h: 8, scale: [1.25, 0.5, 0.5], rot: [0, x * 0.3, x * -0.22], ...J0 }); } b.bar("ten", woman ? 0xb8443f : 0x8f4a3e, M, woman ? 0.0044 : 0.0028, { sides: 6 }); if (woman) b.bar("ten", 0xc65a52, M.slice(1, 4).map(([x, y, z]) => [x, y - 0.0045, z]), 0.0036, { sides: 6 }); }
    const over = (k, extra = 0, groove = 0, sweep = 0) => (dx, dy, dz, t) => {
      // `sweep` lifts the front and combs it to one side; the grooves follow the comb.
      const q = face(dx, dy, Math.min(dz, 0.5)), comb = ramp(0.25, 0.8, dy) * ramp(-0.35, 0.55, dz), side = 0.62 + 0.55 * dx, g = 1 + groove * Math.sin(t * 15 + dx * 13 * comb + dy * 7) * (0.5 + comb), up = sweep * comb * side;
      return [q[0] * k * g + up * 0.25, q[1] * k + extra * Math.max(0, dy) + up * 0.7, dz * (dz > 0 ? 0.124 : 0.134) * k * g + up * 0.75 * Math.max(0, dz)];
    };
    const line = (front, back, side) => (t) => { const f = Math.max(0, Math.sin(t)), r = Math.max(0, -Math.sin(t)), c = Math.abs(Math.cos(t)); return Math.PI * (front * f ** 1.6 + back * r ** 1.2 + side * c ** 2.2) / Math.max(0.001, f ** 1.6 + r ** 1.2 + c ** 2.2); };
    const cap = (k, extra, groove, l, sweep = 0) => b.add(form(over(k, extra, groove, sweep), 96, 26, 0, (t) => l(t) - (sweep ? 0.2 * ramp(0.2, 1, Math.sin(t)) * Math.sin(Math.cos(t) * 2.2 + 0.4) : 0)), "sac", hair, C, J0);
    if (look.sakal) b.add(form((dx, dy, dz) => { const q = face(dx, dy, dz); return [q[0] * 1.045, q[1] * 1.045, q[2] * 1.028]; }, 60, 16, (t) => { const f = Math.max(0, Math.sin(t)), mouth = ramp(0.5, 0.24, Math.abs(Math.cos(t))) * f; return Math.PI * (0.52 + 0.095 * f ** 2 + 0.07 * mouth); }, () => Math.PI * 0.99), "sac", hair, C, J0);
    if (look.gozluk) { for (const x of [-1, 1]) { const p = []; for (let i = 0; i <= 18; i++) { const a = (i / 18) * Math.PI * 2; p.push([x * ex + Math.cos(a) * 0.032, C[1] + ey - 0.002 + Math.sin(a) * 0.028, on(x * ex, ey) + 0.016]); } b.bar("goz", 0x241d1a, p, 0.0032, { sides: 6 }); b.bar("goz", 0x241d1a, [[x * 0.078, C[1] + ey + 0.004, on(0.07, ey) + 0.012], [x * 0.122, C[1] + 0.012, 0.0]], 0.0028, { sides: 5 }); } b.bar("goz", 0x241d1a, [[-0.015, C[1] + ey + 0.004, on(0.012, ey) + 0.018], [0.015, C[1] + ey + 0.004, on(0.012, ey) + 0.018]], 0.0028, { sides: 5 }); }
    const style = look.sapka ? "sapkali" : look.tarz || "kisa";
    if (style === "kel") b.add(form(over(1.035, 0, 0.004), 50, 8, Math.PI * 0.4, (t) => Math.PI * (0.4 + 0.27 * ramp(0.3, -0.15, Math.sin(t)))), "sac", hair, C, J0);
    else if (style === "yemeni") { const c = look.ortu ?? 0xb5432f; b.add(form(over(1.1, 0.012), 44, 16, 0, line(0.34, 0.74, 0.66)), "kumas", c, C, J0); b.turn("kumas", c, [[0.1, -0.075], [0.136, -0.07], [0.14, -0.055], [0.116, -0.015], [0.104, 0.03], [0.1, 0.07]], [0, 0, -0.008], { sides: 32, scale: [1.02, 1, 0.94], ...J0 }); b.ball("kumas", tint(c, 0.92), 0.026, [0, -0.008, 0.108], { w: 14, h: 10, scale: [1.1, 0.8, 0.7], ...J0 }); for (const x of [-1, 1]) b.ball("kumas", c, 0.03, [x * 0.024, -0.046, 0.118], { w: 12, h: 10, scale: [0.6, 1.4, 0.4], rot: [0.2, 0, x * 0.35], ...J0 }); }
    else {
      if (style === "sapkali") cap(1.045, 0, 0.006, line(0.4, 0.66, 0.5));
      if (style === "kisa") { cap(1.075, 0.018, 0.013, line(0.35, 0.66, 0.5), 0.05); }
      if (style === "uzun" || style === "kut") { cap(1.085, 0.018, 0.011, line(0.36, 0.7, 0.62), 0.036); b.add(fall(style === "uzun" ? 0.34 : 0.19), "sac", hair, [0, 0.176, -0.004], { shade: 0.1, ...J0 }); }
      if (style === "topuz") { cap(1.07, 0.012, 0.012, line(0.35, 0.69, 0.56), 0.03); b.ball("sac", hair, 0.058, [0, 0.262, -0.112], { w: 18, h: 12, ...J0 }); b.turn("sac", tint(hair, 0.7), [[0.03, -0.01], [0.04, 0], [0.03, 0.01]], [0, 0.236, -0.082], { sides: 14, rot: [-0.9, 0, 0], ...J0 }); }
      if (style === "at") { cap(1.07, 0.012, 0.012, line(0.35, 0.69, 0.56), 0.03); b.bar("sac", hair, [[0, 0.226, -0.128], [0, 0.206, -0.196], [0, 0.11, -0.212], [0, 0.03, -0.188]], 0.034, { sides: 12 }); b.ball("sac", hair, 0.032, [0, 0.022, -0.186], { w: 12, h: 9, scale: [0.9, 1.5, 0.9], ...J0 }); }
      if (style === "kivircik") { cap(1.06, 0.01, 0, line(0.33, 0.66, 0.52)); for (let i = 0; i < 46; i++) { const h = 1 - (i + 0.5) / 46 * 1.12, a = i * 2.39996, w = Math.sqrt(Math.max(0, 1 - h * h)), fz = Math.sin(a) * w; if (fz > 0.35 && h < 0.52) continue; b.ball("sac", hair, 0.032 + ((i * 7) % 5) * 0.002, [Math.cos(a) * w * 0.128, C[1] + 0.012 + h * 0.148, fz * 0.134], { w: 10, h: 8, ...J0 }); } }
    }
    if (look.sapka) { b.turn("kumas", look.sapka, [[0.001, 0.112], [0.07, 0.104], [0.122, 0.072], [0.144, 0.022], [0.143, 0]], [0, 0.196, -0.006], { sides: 30, ...J0 }); b.box("kumas", tint(look.sapka, 0.85), [0.17, 0.012, 0.1], [0, 0.206, 0.155], { r: 0.006, rot: [0.14, 0, 0], ...J0 }); }
  });
  J.head.position.set(0, 0.535, 0); J.torso.add(J.head);
  for (const [k, at, draw] of lids) { const lid = part(draw); lid.position.set(...at); J["kapak" + k] = lid; J.head.add(lid); } // the upper lids move: people blink
  const limb = (r0, r1, l, c, end, m = "kumas") => part((b) => { b.turn(m, c, [[0.001, r0 * 0.94], [r0 * 0.5, r0 * 0.8], [r0 * 0.88, r0 * 0.42], [r0, 0], [r0 * 0.99, -l * 0.3], [r1 * 1.04, -l * 0.8], [r1, -l], [r1 * 0.7, -l - r1 * 0.62], [0.001, -l - r1 * 0.9]], [0, 0, 0], { sides: 20, ...J0 }); end?.(b); });
  for (const s of [-1, 1]) {
    const k = s < 0 ? "R" : "L", bareArm = look.kisaKol && !look.hirka;
    J["ust" + k] = limb(0.052, 0.0425, 0.24, outer); J["ust" + k].position.set(s * (woman ? 0.142 : 0.165) * wide, 0.418, 0);
    J["on" + k] = limb(0.0385, 0.03, 0.2, bareArm ? skin : outer, (b) => {
      if (!bareArm) b.turn("kumas", tint(outer, 0.84), [[0.012, -0.21], [0.031, -0.21], [0.0355, -0.204], [0.036, -0.184], [0.031, -0.174]], [0, 0, 0], { sides: 18, ...J0 });
      b.rod("ten", skin, 0.02, 0.05, [0, -0.236, 0], { sides: 12, ...J0 }); b.ball("ten", skin, 0.032, [0, -0.252, 0.004], { w: 16, h: 12, scale: [0.62, 1.05, 0.95], ...J0 });
      for (let i = 0; i < 4; i++) b.bar("ten", skin, [[0, -0.262, -0.017 + i * 0.0135], [-s * 0.003, -0.292 + Math.abs(i - 1.4) * 0.004, -0.017 + i * 0.014], [-s * 0.012, -0.306 + Math.abs(i - 1.4) * 0.006, -0.015 + i * 0.013]], 0.0075, { sides: 8 });
      b.bar("ten", skin, [[0, -0.24, 0.026], [-s * 0.006, -0.262, 0.042], [-s * 0.01, -0.278, 0.043]], 0.0082, { sides: 8 });
    }, bareArm ? "ten" : "kumas"); J["on" + k].position.y = -0.24;
    J["ust" + k].add(J["on" + k]); J.torso.add(J["ust" + k]);
    J["but" + k] = limb(0.072, 0.054, 0.33, skirt ? skirt : low); J["but" + k].position.set(s * 0.066 * wide, -0.02, 0);
    J["bal" + k] = limb(0.053, 0.04, 0.29, skirt ? skin : low, (b) => {
      if (!skirt) b.turn("kumas", tint(low, 0.86), [[0.041, -0.312], [0.046, -0.31], [0.046, -0.285], [0.042, -0.28]], [0, 0, 0], { sides: 18, ...J0 });
      b.rod("ten", skirt ? skin : 0x2b2a2e, 0.026, 0.06, [0, -0.35, 0], { sides: 12, ...J0 });
      b.add(form((x, y, z) => [x * (0.04 + 0.006 * z), y > 0 ? y * (0.05 - 0.022 * ramp(-0.2, 0.9, z)) : y * 0.018, z * 0.092 + 0.03], 24, 14), "deri", shoe, [0, -0.337, 0], J0); b.box("mat", tint(shoe, 0.45), [0.076, 0.012, 0.178], [0, -0.363, 0.03], { r: 0.006, ...J0 });
    }, skirt ? "ten" : "kumas"); J["bal" + k].position.y = -0.33;
    J["but" + k].add(J["bal" + k]); J.hips.add(J["but" + k]);
  }
  return { root, J, deri: ort(T, root, J, material) };
}
/** How each stuff of a figure takes the light: skin, cloth, hair, eyes, shoes. */
const SERTLIK = { ten: 0.58, kumas: 0.92, sac: 0.55, goz: 0.12, deri: 0.45, mat: 0.82, isik: 0.2 };
/**
 * Joins the parts of a figure into one skin that follows the joints: a person is
 * one thing to draw instead of fifty. The skirt and things in the hands stay
 * apart, they come and go. Every vertex belongs to one joint and keeps its own shine.
 */
function ort(T, root, J, material) {
  const joints = Object.values(J).filter((g) => g !== J.etek && g !== J.kucak), pos = [], nor = [], col = [], shine = [], skin = [], weight = [], idx = [];
  joints.forEach((joint, n) => {
    for (const mesh of [...joint.children]) {
      if (!mesh.isMesh) continue;
      const a = mesh.geometry.attributes, base = pos.length / 3, count = a.position.count, r = SERTLIK[mesh.name] ?? 0.8;
      for (let i = 0; i < count * 3; i++) { pos.push(a.position.array[i]); nor.push(a.normal.array[i]); col.push(a.color.array[i]); }
      for (let i = 0; i < count; i++) { shine.push(r); skin.push(n, 0, 0, 0); weight.push(1, 0, 0, 0); }
      for (const i of mesh.geometry.index.array) idx.push(base + i);
      mesh.geometry.dispose(); joint.remove(mesh);
    }
  });
  const g = new T.BufferGeometry(), put = (name, list, size) => g.setAttribute(name, new T.BufferAttribute(new Float32Array(list), size));
  put("position", pos, 3); put("normal", nor, 3); put("color", col, 3); put("shine", shine, 1); put("skinWeight", weight, 4); g.setAttribute("skinIndex", new T.BufferAttribute(new Uint16Array(skin), 4));
  g.setIndex(pos.length / 3 > 65535 ? new T.BufferAttribute(new Uint32Array(idx), 1) : new T.BufferAttribute(new Uint16Array(idx), 1));
  const body = new T.SkinnedMesh(g, material.insan), skeleton = new T.Skeleton(joints, joints.map(() => new T.Matrix4()));
  body.frustumCulled = false; body.castShadow = body.receiveShadow = true; root.add(body); body.bind(skeleton, new T.Matrix4());
  return body;
}
/** One material for all of them; the shine travels with the vertices. */
export function insanMalzemesi(T) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, side: T.DoubleSide });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute float shine; varying float vShine;").replace("#include <begin_vertex>", "#include <begin_vertex>\n vShine = shine;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vShine;").replace("#include <roughnessmap_fragment>", "float roughnessFactor = vShine;");
  };
  return m;
}
/** A cheek a little warmer than the skin around it. */
const D = (c) => { const m = (v, w, k) => Math.round(v + (w - v) * k); return (m((c >> 16) & 255, 226, 0.5) << 16) | (m((c >> 8) & 255, 128, 0.4) << 8) | m(c & 255, 108, 0.4); };
/** Hair falling behind the ears. */
function fall(l) {
  // A closed curtain of hair: the outside, a rounded front lock on each side and the inside against the neck.
  const pos = [], nor = [], uv = [], idx = [], N = 40, E = 5, H = 12, W = (N + E) * 2;
  const ring = (v, k) => {
    const out = k <= N, inner = k >= N + E && k <= 2 * N + E, u = out ? k / N : inner ? 1 - (k - N - E) / N : k < N + E ? 1 : 0, turn = out ? 0 : inner ? 1 : k < N + E ? (k - N) / E : 1 - (k - 2 * N - E) / E;
    const side = 2 * u - 1, edge = Math.abs(side) ** 4, t = Math.PI * (0.83 + 1.34 * u), wave = 1 + 0.022 * Math.sin(u * 46) * (turn < 0.5 ? 1 : 0), thick = (0.034 - 0.014 * edge) * (1 - 0.72 * v * v);
    const r = 0.138 * (0.84 + 0.16 * ramp(0, 0.34, v)) * (1 + 0.11 * Math.sin(v * 2.3)) * (1 - 0.13 * v * v) * (1 - edge * (0.1 + 0.16 * v)) * wave, bulge = Math.sin(turn * Math.PI) * thick * 0.42, a = t + (out || inner ? 0 : Math.sign(side) * bulge / r), q = r - thick * turn, tip = 0.05 * Math.sin(u * Math.PI);
    return [Math.cos(a) * q, 0.03 - v * (l + tip), Math.sin(a) * q * 1.02, a, turn, side];
  };
  for (let i = 0; i <= H; i++) for (let k = 0; k <= W; k++) {
    const [x, y, z, a, turn, side] = ring(i / H, k % W), out = Math.cos(turn * Math.PI), along = Math.sin(turn * Math.PI) * Math.sign(side);
    pos.push(x, y, z); nor.push(Math.cos(a) * out - Math.sin(a) * along, 0.12, Math.sin(a) * out + Math.cos(a) * along); uv.push(0, 0);
  }
  for (let i = 0; i < H; i++) for (let k = 0; k < W; k++) { const p = i * (W + 1) + k, q = p + W + 1; idx.push(p, p + 1, q, p + 1, q + 1, q); }
  return { pos, nor, uv, idx };
}

/** Joint angles of a pose; `y` is the height of the hips. */
const SEAT = { butL: -1.5, butR: -1.5, balL: 1.5, balR: 1.5 };
export const DURUS = {
  ayakta: { y: LEG, ustL: [0.08, 0, 0.13], ustR: [-0.06, 0, -0.15], onL: -0.26, onR: -0.44, butL: [0, 0, 0.055], butR: [-0.05, 0, -0.06], balR: 0.1 },
  anlat: { y: LEG, ustL: [-0.28, 0, 0.16], ustR: [0.06, 0, -0.14], onL: [-1.35, 0, 0.3], onR: -0.3, butL: [-0.06, 0, 0.06], butR: [0, 0, -0.055], balL: 0.12, torso: 0.03 },
  bel: { y: LEG, ustL: [0.1, 0, 0.14], ustR: [0.35, 0, -0.72], onL: -0.24, onR: [-0.35, 0, 1.75], butL: [0, 0, 0.06], butR: [0, 0, -0.06] },
  kavus: { y: LEG, ustL: [-0.42, 0, 0.1], ustR: [-0.36, 0, -0.1], onL: [-1.5, 0, -1.02], onR: [-1.42, 0, 1.02], butL: [0, 0, 0.055], butR: [-0.05, 0, -0.06], balR: 0.1 },
  otur: { ...SEAT, y: 0.5, ustL: [-0.5, 0, 0.12], ustR: [-0.5, 0, -0.12], onL: -0.75, onR: -0.75, torso: -0.05 },
  cay: { ...SEAT, y: 0.5, ustL: [-0.5, 0, 0.12], ustR: [-0.75, 0, -0.05], onL: -0.75, onR: -1.55, torso: 0.02, prop: "cay" },
  gazete: { ...SEAT, y: 0.5, ustL: [-0.95, 0, -0.02], ustR: [-0.95, 0, 0.02], onL: -0.85, onR: -0.85, torso: -0.08, head: 0.18, prop: "gazete" },
  orgu: { ...SEAT, y: 0.5, ustL: [-0.55, 0, -0.1], ustR: [-0.55, 0, 0.1], onL: -1.15, onR: -1.15, head: 0.32, prop: "orgu" },
  yaz: { ...SEAT, y: 0.47, ustL: [-0.8, 0, 0.02], ustR: [-0.8, 0, -0.02], onL: -0.8, onR: -0.8, torso: 0.14, head: 0.2 },
  telefon: { y: LEG, ustL: [0.04, 0, 0.1], ustR: [-0.5, 0, -0.35], onL: -0.15, onR: -2.25, head: 0.06, prop: "ahize" },
  ekran: { ...SEAT, y: 0.5, ustL: [-0.55, 0, -0.05], ustR: [-0.55, 0, 0.05], onL: -1.25, onR: -1.25, head: 0.42, torso: 0.06, prop: "telefon" },
  uzan: { y: LEG, lie: 1, ustL: [-0.2, 0, 0.2], ustR: [-0.6, 0, -0.1], onL: -0.4, onR: -1.4, butL: -0.25, butR: -0.05, balL: 0.5, balR: 0.12, head: 0.25 },
  spor: { y: LEG, ustL: [0, 0, 1.4], ustR: [0, 0, -1.4], onL: -0.1, onR: -0.1, butL: 0, butR: 0 },
  supur: { y: LEG, ustL: [-0.75, 0, -0.25], ustR: [-0.55, 0, 0.1], onL: -0.55, onR: -0.75, torso: 0.16, head: 0.22, prop: "supurge" },
  yer: { y: 0.13, butL: [-1.45, 0.5, 0], butR: [-1.45, -0.5, 0], balL: 1.7, balR: 1.7, ustL: [-0.7, 0, 0.1], ustR: [-0.7, 0, -0.1], onL: -0.5, onR: -0.5, torso: 0.16, head: 0.2 },
  selam: { y: LEG, ustL: [0.04, 0, 0.1], ustR: [-2.7, 0, -0.35], onL: -0.12, onR: -0.35 },
};
const KEYS = ["torso", "head", "ustL", "ustR", "onL", "onR", "butL", "butR", "balL", "balR"];
const v3 = (a) => (Array.isArray(a) ? a : [a || 0, 0, 0]);

export function createInsan(T, material, look, props = {}) {
  const { root, J, deri } = build(T, material, look), [tall, big] = BOY[look.boy || "yetiskin"], scale = (tall / 1.62) * (look.olcek || 1);
  root.scale.setScalar(scale); J.head.scale.setScalar(big);
  const now = Object.fromEntries(KEYS.map((k) => [k, [0, 0, 0]])), seed = String(look.ad || "a").charCodeAt(0) * 0.7 + (look.ad || "a").length;
  let y = LEG, lie = 0, pose = DURUS.ayakta, name = "ayakta", way = [], done = null, turn = 0, goal = 0, phase = 0, t = seed, held = null, speed = 1.15, talk = 0, base = 0;
  const hold = (p) => { if (held === p) return; held = p; for (const [k, m] of Object.entries(own)) m.visible = k === p; };
  const own = {};
  const give = (key, at, make) => { const m = make(); m.visible = false; (at === "R" ? J.onR : at === "body" ? J.torso : J.onL).add(m); own[key] = m; };
  if (props.make) for (const [key, at] of [["cay", "R"], ["gazete", "body"], ["orgu", "body"], ["ahize", "R"], ["telefon", "body"], ["supurge", "body"]]) { const make = props.make[key]; if (make) give(key, at, make); }
  function set(next, snap = false) {
    name = DURUS[next] ? next : "ayakta"; pose = DURUS[name]; hold(pose.prop || null);
    if (snap) step(9, true);
  }
  function step(dt, snap = false) {
    t += dt;
    const k = snap ? 1 : 1 - Math.exp(-dt * 8), walking = way.length > 0;
    let want = pose;
    if (walking) {
      const [x, z] = way[0], dx = x - root.position.x, dz = z - root.position.z, l = Math.hypot(dx, dz), go = speed * dt * (0.75 + scale * 0.35);
      goal = Math.atan2(dx, dz); phase += dt * 8.2;
      if (l <= go) { root.position.x = x; root.position.z = z; way.shift(); if (!way.length) { const f = done; done = null; f?.(); } }
      else { root.position.x += (dx / l) * go; root.position.z += (dz / l) * go; }
      const s = Math.sin(phase) * 0.55; want = { y: LEG + Math.abs(Math.cos(phase)) * 0.018, butL: s, butR: -s, balL: Math.max(0, -s) * 1.1 + 0.08, balR: Math.max(0, s) * 1.1 + 0.08, ustL: [-s * 0.8, 0, 0.1], ustR: [s * 0.8, 0, -0.1], onL: -0.35, onR: -0.35, torso: 0.05 };
      root.position.y += (0 - root.position.y) * k; hold(null);
    }
    let d = goal - turn; d = Math.atan2(Math.sin(d), Math.cos(d)); turn += d * (snap ? 1 : 1 - Math.exp(-dt * 7));
    for (const key of KEYS) { const w = v3(want[key]), n = now[key]; for (let i = 0; i < 3; i++) n[i] += (w[i] - n[i]) * k; J[key].rotation.set(n[0], n[1], n[2]); }
    y += (want.y - y) * k; lie += ((want.lie || 0) - lie) * k;
    // Small signs of life on top of the pose.
    const br = Math.sin(t * 1.7) * 0.012; J.torso.rotation.x += br; J.head.rotation.x -= br * 0.6;
    { const c = (t * 0.27 + seed * 0.37) % 1, q = snap ? 0 : Math.max(0, 1 - Math.abs(c - 0.5) / 0.026) + ((Math.floor(t * 0.27 + seed) % 3) ? 0 : Math.max(0, 1 - Math.abs(c - 0.585) / 0.026)), w = Math.min(1, q * 1.6) * 1.18 + (look.ruh === "dusuk" ? 0.2 : 0); J.kapakL.rotation.x = J.kapakR.rotation.x = w; }
    { const stand = !walking && !lie && want.y === LEG && name !== "spor", w = stand ? Math.sin(t * 0.38 + seed) : 0; J.hips.rotation.z = w * 0.022; J.torso.rotation.z -= w * 0.034; J.butL.rotation.z -= w * 0.022; J.butR.rotation.z -= w * 0.022; J.torso.rotation.y += stand ? Math.sin(t * 0.23 + seed) * 0.05 : 0; }
    if (!walking) {
      J.head.rotation.y += Math.sin(t * 0.43 + seed) * 0.16 * (name === "yaz" || name === "gazete" ? 0.35 : 1);
      if (name === "cay") { const sip = Math.max(0, Math.sin(t * 0.7 + seed)) ** 6; J.ustR.rotation.x -= sip * 0.55; J.onR.rotation.x -= sip * 0.6; J.head.rotation.x -= sip * 0.12; }
      if (name === "orgu") { J.onL.rotation.z += Math.sin(t * 6) * 0.08; J.onR.rotation.z -= Math.sin(t * 6 + 1) * 0.08; }
      if (name === "yaz") { J.onR.rotation.y += Math.sin(t * 5) * 0.09; J.onL.rotation.x += Math.sin(t * 7.3) * 0.03; }
      if (name === "supur") { const q = Math.sin(t * 2.6); J.torso.rotation.y += q * 0.3; J.ustL.rotation.x += q * 0.16; J.ustR.rotation.x -= q * 0.16; }
      if (name === "spor") { const q = 0.5 - 0.5 * Math.cos(t * 5.4); for (const [s, u, b] of [[1, J.ustL, J.butL], [-1, J.ustR, J.butR]]) { u.rotation.z = s * (0.35 + q * 2.2); b.rotation.z = s * q * 0.3; } root.position.y = base + q * 0.05; }
      else root.position.y += (base - root.position.y) * k;
      if (name === "selam") J.onR.rotation.z = Math.sin(t * 7) * 0.4;
      if (name === "yer") J.ustR.rotation.x += Math.sin(t * 2.3) * 0.2;
    }
    if (talk > 0) { talk -= dt; J.head.rotation.x += Math.sin(t * 9) * 0.05; J.ustL.rotation.x -= 0.25 + Math.sin(t * 3.1) * 0.12; if (name === "anlat" || name === "ayakta" || name === "bel") { J.onL.rotation.x -= 0.35 + Math.sin(t * 4.3) * 0.22; J.onL.rotation.z += Math.sin(t * 2.7) * 0.16; J.head.rotation.z += Math.sin(t * 2.1) * 0.04; } }
    if (J.etek) { const lap = y < 0.6 && lie < 0.5; J.etek.visible = !lap; J.kucak.visible = lap; }
    J.hips.position.y = y; root.rotation.set(0, turn, 0);
    if (lie > 0.01) { root.rotateX(-lie * Math.PI / 2); }
  }
  set("ayakta", true);
  return {
    root, look, get pose() { return name; }, get walking() { return way.length > 0; }, scale,
    place(x, z, face = 0, h = 0) { base = h; root.position.set(x, h, z); turn = goal = face; way = []; done = null; },
    settle(x, z, face, h = 0) { base = h; root.position.x = x; root.position.z = z; goal = face; },
    face(a) { goal = a; }, set, step,
    walk(points, then) { way = points.map((p) => [...p]); done = then; if (!way.length) { done = null; then?.(); } },
    say(sec = 3) { talk = sec; }, headAt(v) { return J.head.getWorldPosition(v).add({ x: 0, y: 0.34 * scale, z: 0 }); },
    dispose() { root.traverse((o) => o.geometry?.dispose()); deri.skeleton.dispose(); },
  };
}
