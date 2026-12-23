/**
 * Furniture of the room. Every piece is measured in metres, stands at its own
 * origin on the floor and faces +z; the room turns it into place.
 * `m` colours come from the period palette in donem.js.
 */
const WOOD = { ceviz: 0x6b4228, kayin: 0xc39a66, mese: 0xb98a55, wenge: 0x3c2a22, beyaz: 0xf1eee6, maun: 0x7a3524, acik: 0xd8b98a, cam: 0xb77f48 };
export const wood = (name) => WOOD[name] ?? WOOD.ceviz;
const BRASS = 0xc9973f, STEEL = 0xb9bec2, CHAR = 0x23211f, CREAM = 0xf3ead8;

const legs = (b, w, d, h, r, c, mat = "ahsap", splay = 0) => {
  for (const x of [-1, 1]) for (const z of [-1, 1]) b.bar(mat, c, [[x * (w / 2 - r * 2) + x * splay, 0, z * (d / 2 - r * 2) + z * splay], [x * (w / 2 - r * 2), h, z * (d / 2 - r * 2)]], r);
};
/** Narrow-waisted tea glass on its saucer, with the spoon in it. */
export function cay(b, x, y, z, full = 1) {
  b.turn("cini", 0xf7f4ee, [[0.001, 0.004], [0.05, 0.006], [0.056, 0.014], [0.05, 0.013], [0.001, 0.01]], [x, y, z], { sides: 14 });
  const glass = [[0.019, 0.012], [0.024, 0.02], [0.026, 0.034], [0.0185, 0.056], [0.021, 0.076], [0.027, 0.094]];
  if (full) b.turn("cay", 0x9c2f0c, glass.map(([r, h]) => [r * 0.9, h]).slice(0, 5), [x, y, z], { sides: 12, shade: 0 });
  b.turn("cam", 0xffffff, glass, [x, y, z], { sides: 14 });
  b.bar("metal", STEEL, [[x + 0.012, y + 0.03, z], [x + 0.034, y + 0.12, z + 0.006]], 0.0022, { sides: 4 });
}
export function vazo(b, pos, colour, flowers = [0xc8332b, 0xe9b44c, 0xf2efe6]) {
  b.turn("cini", colour, [[0.001, 0], [0.036, 0], [0.052, 0.05], [0.036, 0.11], [0.022, 0.15], [0.032, 0.17]], pos, { sides: 14 });
  flowers.forEach((c, i) => {
    const a = i * 2.2 + 0.4, x = pos[0] + Math.cos(a) * 0.045, z = pos[2] + Math.sin(a) * 0.035, y = pos[1] + 0.27 + (i % 2) * 0.035;
    b.bar("mat", 0x5c7a45, [[pos[0], pos[1] + 0.14, pos[2]], [x, y, z]], 0.004, { sides: 4 });
    b.ball("mat", c, 0.027, [x, y, z], { w: 8, h: 6, scale: [1, 0.75, 1] });
  });
}
export function saksi(b, pos, kind = "sardunya", s = 1, pot = 0xb4603c) {
  const [x, y, z] = pos, r = b.random;
  if (kind === "teneke") b.rod("mat", pot, 0.062 * s, 0.12 * s, pos, { sides: 14 });
  else b.turn("mat", pot, [[0.001, 0], [0.05 * s, 0], [0.068 * s, 0.1 * s], [0.076 * s, 0.1 * s], [0.076 * s, 0.125 * s], [0.06 * s, 0.125 * s]], pos, { sides: 14 });
  const top = y + 0.115 * s;
  if (kind === "kaucuk") {
    b.bar("ahsap", 0x6d5138, [[x, top, z], [x + 0.03 * s, top + 0.45 * s, z], [x - 0.02 * s, top + 0.95 * s, z + 0.02]], 0.012 * s);
    for (let i = 0; i < 15; i++) {
      const h = 0.16 + (i / 15) * 0.86, a = i * 2.4, l = 0.13 + 0.04 * r();
      b.ball("yaprak", i % 3 ? 0x2f6b46 : 0x3c8055, 0.1 * s, [x + Math.cos(a) * l * s, top + h * s, z + Math.sin(a) * l * s], { w: 8, h: 5, scale: [1.15, 0.1, 0.5], rot: [0, -a, 0.55] });
    }
  } else if (kind === "deve") {
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4, l = 0.2 + 0.12 * r(), h = 0.28 + 0.4 * r();
      const tip = [x + Math.cos(a) * l * s, top + h * s, z + Math.sin(a) * l * s];
      b.bar("yaprak", 0x4c7f4d, [[x, top, z], [x + Math.cos(a) * l * 0.4 * s, top + h * 0.7 * s, z + Math.sin(a) * l * 0.4 * s], tip], 0.006 * s, { sides: 4 });
      b.ball("yaprak", i % 2 ? 0x3d7c4a : 0x569860, 0.12 * s, tip, { w: 9, h: 5, scale: [1.2, 0.08, 1], rot: [0.35 * Math.sin(a), -a, 0.4] });
    }
  } else {
    for (let i = 0; i < 16; i++) { const a = i * 2.4, l = 0.028 + 0.055 * r(); b.ball("yaprak", i % 2 ? 0x4f8c4a : 0x6aa35a, 0.036 * s, [x + Math.cos(a) * l * s, top + (0.02 + 0.09 * r()) * s, z + Math.sin(a) * l * s], { w: 6, h: 4, scale: [1, 0.5, 1] }); }
    for (let i = 0; i < 6; i++) { const a = i * 1.9, l = 0.05 * r() + 0.02; b.ball("mat", i % 3 ? 0xd2382f : 0xe8747c, 0.024 * s, [x + Math.cos(a) * l * s, top + (0.12 + 0.05 * r()) * s, z + Math.sin(a) * l * s], { w: 7, h: 5 }); }
  }
}

export function kanepe(b, { style, len = 2, colour, accent, frame = "ceviz", cloth = "kumas" }) {
  const w = len;
  if (style === "divan") {
    b.box("ahsap", wood(frame), [w, 0.2, 0.84], [0, 0.06, 0.02], { r: 0.02 });
    b.box(cloth, colour, [w - 0.02, 0.17, 0.82], [0, 0.25, 0.02], { r: 0.06 });
    // Lace hem along the front, as every divan had.
    b.sheet("dantel", 0xffffff, w - 0.04, 0.16, [0, 0.27, 0.436], { uv: [0, 0, 5, 1] });
    const n = Math.round(w / 0.62);
    for (let i = 0; i < n; i++) b.box(cloth, i % 2 ? accent : colour, [w / n - 0.03, 0.4, 0.17], [(i - (n - 1) / 2) * (w / n), 0.4, -0.3], { r: 0.07, rot: [-0.16, 0, 0] });
    b.box("orgu", 0xffffff, [0.62, 0.025, 0.84], [w * 0.28, 0.415, 0.03], { r: 0.012, shade: 0 });
    b.sheet("orgu", 0xffffff, 0.62, 0.22, [w * 0.28, 0.315, 0.452]);
  } else if (style === "klasik") {
    const c = wood(frame);
    b.box("ahsap", c, [w, 0.1, 0.8], [0, 0.17, 0], { r: 0.03 });
    for (const x of [-1, 1]) for (const z of [-1, 1]) b.turn("ahsap", c, [[0.02, 0], [0.034, 0.04], [0.024, 0.1], [0.045, 0.17]], [x * (w / 2 - 0.07), 0, z * 0.33], { sides: 10 });
    const n = len > 1.3 ? 3 : 1;
    for (let i = 0; i < n; i++) b.box(cloth, colour, [(w - 0.24) / n - 0.012, 0.19, 0.66], [(i - (n - 1) / 2) * ((w - 0.24) / n), 0.27, 0.04], { r: 0.065 });
    b.box(cloth, colour, [w - 0.2, 0.52, 0.15], [0, 0.42, -0.31], { r: 0.07, rot: [-0.1, 0, 0] });
    for (let i = 0; i < n; i++) b.ball("ahsap", c, 0.2, [(i - (n - 1) / 2) * ((w - 0.24) / n), 0.93, -0.36], { scale: [(w / n) * 2.1, 0.38, 0.2], w: 18, h: 8 });
    for (const x of [-1, 1]) {
      b.box(cloth, colour, [0.12, 0.3, 0.68], [x * (w / 2 - 0.06), 0.27, 0.02], { r: 0.05 });
      b.add({ ...shapeRoll(b) }, "ahsap", c, [x * (w / 2 - 0.06), 0.6, 0.03], { rot: [Math.PI / 2, 0, 0], scale: [1, 1, 1] });
    }
    if (n > 1) for (const x of [-0.62, 0.6]) b.box(cloth, accent, [0.34, 0.34, 0.11], [x, 0.47, -0.16], { r: 0.05, rot: [-0.3, x * 0.25, 0.08] });
  } else {
    const soft = style === "modern", low = soft ? 0.14 : 0.07, c = colour;
    if (soft) legs(b, w - 0.12, 0.7, 0.15, 0.014, wood("acik"), "ahsap", 0.02);
    b.box(cloth, c, [w, 0.2, 0.86], [0, low, 0], { r: soft ? 0.08 : 0.04 });
    const n = Math.max(1, Math.round((w - 0.4) / 0.72));
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * ((w - 0.36) / n);
      b.box(cloth, c, [(w - 0.36) / n - 0.014, 0.17, 0.66], [x, low + 0.19, 0.08], { r: 0.055 });
      b.box(cloth, c, [(w - 0.36) / n - 0.02, 0.4, 0.18], [x, low + 0.32, -0.26], { r: 0.075, rot: [-0.17, 0, 0] });
    }
    b.box(cloth, c, [w - 0.1, 0.5, 0.14], [0, low + 0.16, -0.36], { r: 0.05 });
    for (const x of [-1, 1]) b.box(cloth, c, [0.18, 0.4, 0.84], [x * (w / 2 - 0.09), low + 0.1, 0], { r: soft ? 0.08 : 0.05 });
    if (w > 1.3) for (const [x, k] of [[-w * 0.3, 0], [w * 0.29, 1]]) b.box(cloth, accent, [0.4, 0.38, 0.12], [x, low + 0.36, -0.1], { r: 0.055, rot: [-0.34, x * 0.2, k ? -0.12 : 0.1] });
  }
}
const shapeRoll = (b) => { b.roll ??= (() => { const pos = [], nor = [], uv = [], idx = [], n = 12, L = 0.68, r = 0.056; for (let i = 0; i <= 1; i++) for (let k = 0; k <= n; k++) { const t = (k / n) * Math.PI * 2; pos.push(Math.cos(t) * r, (i - 0.5) * L, Math.sin(t) * r); nor.push(Math.cos(t), 0, Math.sin(t)); uv.push(k / n, i); } for (let k = 0; k < n; k++) idx.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); for (const s of [0, 1]) { const c = pos.length / 3; pos.push(0, (s - 0.5) * L, 0); nor.push(0, s ? 1 : -1, 0); uv.push(0.5, 0.5); for (let k = 0; k <= n; k++) { const t = (k / n) * Math.PI * 2; pos.push(Math.cos(t) * r, (s - 0.5) * L, Math.sin(t) * r); nor.push(0, s ? 1 : -1, 0); uv.push(0, 0); } for (let k = 0; k < n; k++) idx.push(c, s ? c + k + 2 : c + k + 1, s ? c + k + 1 : c + k + 2); } return { pos, nor, uv, idx }; })(); return b.roll; };

export function sandalye(b, { frame = "ceviz", seat = 0xb5432f, style = "ahsap" }) {
  const c = wood(frame);
  if (style === "metal") {
    for (const x of [-0.18, 0.18]) b.bar("metal", STEEL, [[x, 0.01, 0.2], [x, 0.44, 0.19], [x, 0.45, -0.17], [x, 0.86, -0.23]], 0.011);
    for (const x of [-0.18, 0.18]) b.bar("metal", STEEL, [[x, 0.44, -0.16], [x, 0.01, -0.2]], 0.011);
    b.box("deri", seat, [0.4, 0.05, 0.4], [0, 0.44, 0.01], { r: 0.022 }); b.box("deri", seat, [0.4, 0.24, 0.04], [0, 0.62, -0.21], { r: 0.018, rot: [-0.14, 0, 0] });
    return;
  }
  for (const x of [-0.17, 0.17]) { b.bar("ahsap", c, [[x * 1.08, 0, 0.18], [x, 0.44, 0.17]], 0.016); b.bar("ahsap", c, [[x * 1.08, 0, -0.21], [x, 0.44, -0.18], [x * 0.96, 0.92, -0.25]], 0.016); }
  b.box("ahsap", c, [0.42, 0.035, 0.41], [0, 0.42, 0], { r: 0.012 }); b.box("kumas", seat, [0.38, 0.045, 0.37], [0, 0.45, 0.005], { r: 0.02 });
  for (const y of [0.62, 0.74, 0.85]) b.box("ahsap", c, [0.34, 0.05, 0.02], [0, y, -0.21 - (y - 0.44) * 0.13], { r: 0.008, rot: [-0.14, 0, 0] });
}
export function masa(b, { w = 1.15, d = 0.78, h = 0.75, frame = "ceviz", cover = "" }) {
  legs(b, w - 0.08, d - 0.08, h - 0.03, 0.024, wood(frame));
  b.box("ahsap", wood(frame), [w - 0.12, 0.07, d - 0.12], [0, h - 0.1, 0]); b.box("ahsap", wood(frame), [w, 0.035, d], [0, h - 0.035, 0], { r: 0.012 });
  if (cover) {
    b.sheet(cover, 0xffffff, w + 0.05, d + 0.05, [0, h + 0.004, 0], { rot: [-Math.PI / 2, 0, 0], uv: [0, 0, 3, 2] });
    for (const s of [-1, 1]) { b.sheet(cover, 0xf2f2f2, w + 0.05, 0.17, [0, h - 0.081, s * (d / 2 + 0.025)], { rot: [0, s < 0 ? Math.PI : 0, 0], uv: [0, 0, 3, 0.5] }); b.sheet(cover, 0xe8e8e8, d + 0.05, 0.17, [s * (w / 2 + 0.025), h - 0.081, 0], { rot: [0, (s * Math.PI) / 2, 0], uv: [0, 0, 2, 0.5] }); }
  }
}
export function sehpa(b, { style, frame }) {
  if (style === "yuvarlak") {
    b.rod("ahsap", wood(frame), 0.38, 0.03, [0, 0.36, 0], { sides: 30 });
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; b.bar("ahsap", wood(frame), [[Math.cos(a) * 0.33, 0, Math.sin(a) * 0.33], [Math.cos(a) * 0.22, 0.36, Math.sin(a) * 0.22]], 0.014); }
    return 0.392;
  }
  if (style === "cam") {
    for (const x of [-1, 1]) for (const z of [-1, 1]) b.turn("ahsap", wood(frame), [[0.018, 0], [0.03, 0.05], [0.018, 0.2], [0.032, 0.4]], [x * 0.42, 0, z * 0.22], { sides: 10 });
    b.box("ahsap", wood(frame), [0.96, 0.05, 0.56], [0, 0.37, 0], { r: 0.016 }); b.box("cam", 0xffffff, [0.98, 0.012, 0.58], [0, 0.422, 0], { r: 0.004 });
    return 0.436;
  }
  legs(b, 0.92, 0.52, 0.38, 0.019, wood(frame)); b.box("ahsap", wood(frame), [0.95, 0.04, 0.55], [0, 0.38, 0], { r: 0.012 });
  if (style === "raf") b.box("ahsap", wood(frame), [0.84, 0.02, 0.44], [0, 0.14, 0], { r: 0.006 });
  return 0.422;
}

export function televizyon(b, { era, frame, own = false }) {
  const face = (w, h, y, z, bulge = 0) => b.sheet("ekran", 0xffffff, w, h, [0, y, z], { rot: [-bulge, 0, 0] });
  if (era === "80") {
    legs(b, 0.74, 0.4, 0.4, 0.016, wood(frame), "ahsap", 0.03);
    b.box("ahsap", wood(frame), [0.86, 0.56, 0.44], [0, 0.4, 0], { r: 0.03 });
    b.box("parlak", 0x201b18, [0.62, 0.45, 0.02], [-0.085, 0.455, 0.22], { r: 0.04 }); face(0.53, 0.37, 0.68, 0.234);
    b.box("mat", 0xd9cfb9, [0.15, 0.45, 0.012], [0.325, 0.455, 0.22], { r: 0.006 });
    for (const y of [0.83, 0.75]) b.rod("metal", BRASS, 0.026, 0.02, [0.325, y, 0.23], { rot: [Math.PI / 2, 0, 0], sides: 12 });
    for (let i = 0; i < 5; i++) b.box("mat", 0x6a5642, [0.1, 0.008, 0.008], [0.325, 0.5 + i * 0.032, 0.232], { r: 0.002 });
    b.sheet("dantel", 0xffffff, 0.62, 0.42, [0, 0.965, 0.02], { rot: [-Math.PI / 2, 0, 0], uv: [0, 0, 2, 1.4] }); b.sheet("dantel", 0xffffff, 0.62, 0.13, [0, 0.9, 0.227], { uv: [0, 0, 2, 0.45] });
    vazo(b, [-0.2, 0.965, 0], 0x2f6f86);
    b.bar("metal", STEEL, [[0.2, 0.97, -0.05], [0.05, 1.42, -0.12]], 0.004, { sides: 4 }); b.bar("metal", STEEL, [[0.2, 0.97, -0.05], [0.4, 1.38, -0.12]], 0.004, { sides: 4 }); b.rod("parlak", CHAR, 0.045, 0.03, [0.2, 0.965, -0.05]);
    return { top: 0.965, screen: [0, 0.68, 0.24] };
  }
  if (era === "90" || era === "00") {
    const silver = era === "00", c = silver ? 0xb7bcc0 : 0x26262a;
    b.box("ahsap", wood(frame), [0.98, 0.05, 0.48], [0, 0.05, 0]); b.box("ahsap", wood(frame), [0.98, 0.035, 0.48], [0, 0.42, 0]);
    for (const x of [-0.47, 0.47]) b.box("ahsap", wood(frame), [0.035, 0.36, 0.46], [x, 0.08, 0]);
    b.box("parlak", 0x2b2b2e, [0.44, 0.09, 0.3], [-0.16, 0.1, 0.05]); b.box("isik", 0x4ff08a, [0.05, 0.014, 0.004], [-0.06, 0.135, 0.202], { r: 0.001 });
    for (let i = 0; i < 6; i++) b.box("mat", [0xc8332b, 0x24303c, 0xe5dcc8, 0x3e5f82, 0xd9a13a, 0x24303c][i], [0.03, 0.19, 0.1], [0.18 + i * 0.034, 0.1, 0.06], { r: 0.003 });
    b.box("parlak", c, [0.78, 0.6, 0.3], [0, 0.455, 0.06], { r: 0.035 }); b.box("parlak", c, [0.56, 0.44, 0.24], [0, 0.52, -0.16], { r: 0.07 });
    b.box("parlak", 0x141416, [0.66, 0.5, 0.012], [0, 0.52, 0.206], { r: 0.02 }); face(0.6, 0.44, 0.77, 0.216);
    if (!silver) { b.sheet("dantel", 0xffffff, 0.5, 0.26, [0, 1.058, 0.06], { rot: [-Math.PI / 2, 0, 0], uv: [0, 0, 2, 1] }); b.sheet("dantel", 0xffffff, 0.5, 0.1, [0, 1.006, 0.213], { uv: [0, 0, 2, 0.4] }); }
    return { top: 1.056, screen: [0, 0.77, 0.22] };
  }
  const big = own ? 1.42 : 1.08, tall = big * 0.57;
  b.box("ahsap", wood(frame), [1.62, 0.34, 0.4], [0, 0.1, 0], { r: 0.014 }); legs(b, 1.5, 0.34, 0.1, 0.014, 0x2b2622);
  for (const x of [-0.54, 0, 0.54]) b.box("ahsap", wood(frame), [0.515, 0.29, 0.016], [x, 0.125, 0.202], { r: 0.006, shade: 0.03 });
  b.box("parlak", 0x18181a, [0.34, 0.02, 0.2], [0, 0.442, 0]); b.box("parlak", 0x18181a, [0.06, 0.08, 0.04], [0, 0.45, -0.02]);
  b.box("parlak", 0x121214, [big, tall, 0.035], [0, 0.5, 0], { r: 0.01 }); face(big - 0.03, tall - 0.03, 0.5 + tall / 2, 0.0195);
  return { top: 0.44, screen: [0, 0.5 + tall / 2, 0.02] };
}

export function soba(b) {
  b.box("metal", 0x8d8f90, [0.78, 0.012, 0.62], [0, 0, 0.04], { r: 0.004 });
  for (const x of [-0.2, 0.2]) for (const z of [-0.14, 0.14]) b.rod("parlak", 0x3a2a22, 0.022, 0.14, [x, 0.01, z]);
  b.box("emaye", 0x6f3a24, [0.52, 0.62, 0.4], [0, 0.14, 0], { r: 0.05 }); b.box("parlak", 0x2a2420, [0.56, 0.035, 0.44], [0, 0.76, 0], { r: 0.014 });
  b.box("parlak", 0x3a2a22, [0.3, 0.2, 0.02], [0, 0.44, 0.2], { r: 0.012 });
  for (let i = 0; i < 4; i++) b.box("kor", 0xff7a2a, [0.2, 0.014, 0.006], [0, 0.475 + i * 0.034, 0.211], { r: 0.002 });
  b.box("parlak", 0x3a2a22, [0.3, 0.13, 0.02], [0, 0.22, 0.2], { r: 0.012 }); b.bar("metal", STEEL, [[0.11, 0.54, 0.212], [0.11, 0.54, 0.24], [0.17, 0.54, 0.24]], 0.007);
  b.bar("metal", 0x9a9b98, [[0, 0.78, -0.08], [0, 1.95, -0.08], [0, 2.1, -0.12], [0, 2.14, -0.3], [0, 2.14, -0.62]], 0.062, { sides: 14 });
  for (const y of [1.1, 1.62]) b.rod("metal", 0x86888a, 0.067, 0.03, [0, y, -0.08]);
  // The copper jug keeps the washing water warm.
  b.turn("bakir", 0xb8693c, [[0.001, 0], [0.085, 0], [0.105, 0.07], [0.075, 0.15], [0.045, 0.19], [0.055, 0.21], [0.001, 0.22]], [-0.12, 0.795, 0.06], { sides: 18 });
  b.bar("bakir", 0xa65a31, [[-0.12, 0.97, 0.06], [-0.21, 0.98, 0.06], [-0.24, 0.9, 0.06], [-0.21, 0.84, 0.06]], 0.009); b.bar("bakir", 0xa65a31, [[-0.03, 0.87, 0.08], [0.03, 0.92, 0.12], [0.05, 0.98, 0.14]], 0.011);
}
export function komurluk(b) {
  b.turn("emaye", 0x3e4a52, [[0.001, 0], [0.12, 0], [0.16, 0.26], [0.168, 0.26], [0.168, 0.275], [0.15, 0.275]], [0, 0, 0], { sides: 18 });
  for (let i = 0; i < 9; i++) b.box("parlak", 0x1b1a1a, [0.09, 0.07, 0.08], [Math.cos(i * 2.4) * 0.08, 0.2 + (i % 3) * 0.035, Math.sin(i * 2.4) * 0.08], { r: 0.02, rot: [i, i * 2, i] });
}
export function petek(b, w = 1.1) {
  b.box("emaye", 0xf4f1ea, [w, 0.56, 0.045], [0, 0.14, 0.05], { r: 0.012 });
  for (let i = 0; i < Math.round(w / 0.07); i++) b.box("emaye", 0xece8df, [0.034, 0.5, 0.03], [-w / 2 + 0.05 + i * 0.07, 0.17, 0.08], { r: 0.012 });
  b.bar("metal", 0xdedad0, [[w / 2 - 0.03, 0.2, 0.05], [w / 2 + 0.05, 0.2, 0.05], [w / 2 + 0.05, 0, 0.05]], 0.012);
}
export function klima(b) {
  b.box("parlak", 0xf6f5f1, [0.86, 0.28, 0.2], [0, 0, 0.1], { r: 0.03 }); b.box("mat", 0xb8b8b4, [0.76, 0.02, 0.03], [0, 0.02, 0.19], { r: 0.004 }); b.box("isik", 0x74e08c, [0.02, 0.01, 0.004], [0.34, 0.1, 0.202], { r: 0.001 });
}

/** Glass cabinet: the good cups, the figurines and the photo album live here. */
export function vitrin(b, { era, frame }) {
  const c = wood(frame), w = 1.12, h = era === "80" ? 1.62 : 1.92, d = 0.4, glass = era !== "80" ? 0.86 : 0.78;
  b.box("ahsap", c, [w, 0.08, d], [0, 0, 0]);
  b.box("ahsap", c, [w, glass - 0.08, d - 0.02], [0, 0.08, 0]);
  for (const x of [-1, 1]) b.box("ahsap", c, [0.035, h - glass, d - 0.04], [x * (w / 2 - 0.018), glass, 0]);
  b.box("ahsap", c, [w + 0.05, 0.05, d + 0.04], [0, h, 0], { r: 0.014 }); b.box("ahsap", 0x4a3022, [w - 0.05, h - glass, 0.012], [0, glass, -d / 2 + 0.03]);
  const rows = [glass + 0.012, glass + (h - glass) * 0.36, glass + (h - glass) * 0.68];
  rows.forEach((y, k) => {
    if (k) b.box("cam", 0xffffff, [w - 0.08, 0.01, d - 0.08], [0, y - 0.01, 0], { r: 0.002 });
    if (k === 0) { for (let i = 0; i < 3; i++) { b.turn("cini", 0xf4efe6, [[0.001, 0], [0.05, 0.004], [0.06, 0.014], [0.001, 0.01]], [-0.4 + i * 0.14, y, 0.05]); b.turn("cini", i % 2 ? 0x2e5d86 : 0xb33a30, [[0.018, 0.012], [0.032, 0.02], [0.038, 0.06], [0.036, 0.06]], [-0.4 + i * 0.14, y, 0.05]); } vazo(b, [0.4, y, 0.02], 0xb33a30, [0xf2efe6, 0xe9b44c]); }
    if (k === 1) { b.sheet("tabak", 0xffffff, 0.24, 0.24, [-0.33, y + 0.13, -0.08], { rot: [-0.14, 0, 0] }); b.sheet("tabak", 0xffffff, 0.24, 0.24, [0.33, y + 0.13, -0.08], { rot: [-0.14, 0, 0] }); b.ball("cini", 0xf7f3ea, 0.03, [-0.02, y + 0.12, 0.04]); b.turn("cini", 0xf7f3ea, [[0.05, 0], [0.03, 0.06], [0.018, 0.1]], [-0.02, y, 0.04]); }
    if (k === 2) for (let i = 0; i < 4; i++) { const x = -0.33 + i * 0.13; b.turn("cam", 0xffffff, [[0.024, 0], [0.004, 0.012], [0.004, 0.06], [0.028, 0.08], [0.026, 0.12]], [x, y, 0.02], { sides: 12 }); }
  });
  for (const x of [-1, 1]) {
    b.box("ahsap", c, [w / 2 - 0.02, glass - 0.13, 0.016], [x * w * 0.25, 0.1, d / 2 - 0.004], { r: 0.008 }); b.box("ahsap", wood(frame), [w / 2 - 0.13, glass - 0.26, 0.012], [x * w * 0.25, 0.165, d / 2 + 0.006], { r: 0.006, shade: 0.12 });
    b.ball("metal", BRASS, 0.012, [x * 0.035, glass * 0.55, d / 2 + 0.018], { w: 8, h: 6 });
    for (const [px, py, pw, ph] of [[x * (w / 2 - 0.05), glass, 0.03, h - glass], [x * 0.016, glass, 0.03, h - glass]]) b.box("ahsap", c, [pw, ph, 0.018], [px, py, d / 2 - 0.012], { r: 0.005 });
    b.sheet("camkapak", 0xffffff, w / 2 - 0.06, h - glass - 0.02, [x * w * 0.25, glass + (h - glass) / 2, d / 2 - 0.008]);
  }
  return { shelf: h + 0.05 };
}
/** Open shelves of newer flats. */
export function raflik(b, { frame, books = 3 }) {
  const c = wood(frame);
  for (const x of [-0.45, 0.45]) b.box("ahsap", c, [0.03, 1.84, 0.3], [x, 0, 0], { r: 0.008 });
  for (let i = 0; i < 6; i++) b.box("ahsap", c, [0.9, 0.025, 0.3], [0, 0.05 + i * 0.355, 0], { r: 0.006 });
  for (let i = 0; i < 5; i++) {
    const y = 0.075 + i * 0.355;
    if (i < books) { b.sheet("kitap", 0xffffff, 0.56, 0.25, [i % 2 ? 0.13 : -0.13, y + 0.125, 0.08], { uv: [0.05 + i * 0.1, 0, 0.55 + i * 0.1, 1] }); b.box("mat", 0x4a3b31, [0.55, 0.23, 0.16], [i % 2 ? 0.13 : -0.13, y, -0.01]); }
    if (i === 3) { saksi(b, [-0.24, y, 0.02], "sardunya", 0.85, 0xe9e2d5); b.sheet("cerceve0", 0xffffff, 0.2, 0.15, [0.2, y + 0.09, 0.05], { rot: [-0.12, 0, 0] }); }
    if (i === 4) { b.box("mat", 0xd3a24a, [0.18, 0.16, 0.16], [0.24, y, 0], { r: 0.02 }); b.box("mat", 0x8f2d2a, [0.22, 0.045, 0.16], [-0.2, y, 0.02]); b.box("mat", 0x2e4a62, [0.19, 0.04, 0.15], [-0.2, y + 0.045, 0.02], { rot: [0, 0.2, 0] }); }
  }
  return { shelf: 1.88 };
}
export function calismaMasasi(b, { frame, era, computer }) {
  const c = wood(frame), w = 1.06, d = 0.56, h = 0.74;
  b.box("ahsap", c, [w, 0.03, d], [0, h - 0.03, 0], { r: 0.008 }); b.box("ahsap", c, [0.36, h - 0.06, d - 0.06], [w / 2 - 0.2, 0.03, 0]); b.box("ahsap", c, [0.03, h - 0.03, d - 0.04], [-w / 2 + 0.03, 0, 0]);
  for (let i = 0; i < 3; i++) { b.box("ahsap", c, [0.33, 0.19, 0.014], [w / 2 - 0.2, 0.07 + i * 0.21, d / 2 - 0.028], { r: 0.006 }); b.rod("metal", STEEL, 0.012, 0.012, [w / 2 - 0.2, 0.165 + i * 0.21, d / 2 - 0.02], { rot: [Math.PI / 2, 0, 0], sides: 8 }); }
  // Reading lamp
  b.rod("parlak", 0xa9322a, 0.06, 0.018, [-0.4, h, -0.14]); b.bar("metal", STEEL, [[-0.4, h + 0.015, -0.14], [-0.44, h + 0.26, -0.16], [-0.3, h + 0.4, -0.08]], 0.007);
  b.turn("parlak", 0xa9322a, [[0.07, 0], [0.03, 0.08], [0.02, 0.09]], [-0.29, h + 0.33, -0.07], { rot: [0.3, 0, -0.5] });
  const stack = [[0x8f2d2a, 0.2, 0.035], [0x2e4a62, 0.19, 0.03], [0xc89b3c, 0.17, 0.028], [0x41593f, 0.18, 0.032]];
  let y = h;
  stack.forEach(([col, l, t], i) => { b.box("mat", col, [l, t, 0.14], [0.38, y, -0.12], { r: 0.004, rot: [0, (i % 2 ? 1 : -1) * 0.12, 0] }); y += t; });
  if (computer === "kasa") {
    b.box("mat", 0xd9d2c0, [0.36, 0.34, 0.34], [0, h + 0.05, -0.08], { r: 0.03 }); b.box("mat", 0xd0c8b5, [0.2, 0.05, 0.2], [0, h, -0.08]); b.sheet("bilgisayar", 0xffffff, 0.28, 0.22, [0, h + 0.235, 0.094]); b.box("mat", 0xd9d2c0, [0.42, 0.022, 0.15], [0, h, 0.18], { r: 0.008 });
  } else if (computer === "dizustu") {
    b.box("parlak", 0x9ea3a8, [0.35, 0.016, 0.24], [0, h, 0.06], { r: 0.006 }); b.at([0, h + 0.016, -0.055], [-0.32, 0, 0], () => { b.box("parlak", 0x9ea3a8, [0.35, 0.23, 0.01], [0, 0, 0], { r: 0.005 }); b.sheet("bilgisayar", 0xffffff, 0.32, 0.2, [0, 0.116, 0.006]); });
  } else { b.box("mat", 0xfbf8ef, [0.21, 0.006, 0.29], [-0.04, h, 0.06], { r: 0.002, rot: [0, 0.14, 0] }); b.box("mat", 0xfbf8ef, [0.21, 0.006, 0.29], [0.02, h + 0.006, 0.07], { r: 0.002, rot: [0, -0.1, 0] }); b.bar("mat", 0xd9a13a, [[0.12, h + 0.014, 0.14], [0.2, h + 0.014, 0.02]], 0.0045, { sides: 6 }); }
  return h;
}
export function lambader(b, { era, shade = 0xf6dfae }) {
  if (era === "20" || era === "10") {
    b.rod("parlak", CHAR, 0.13, 0.02, [0, 0, 0], { sides: 22 }); b.bar("parlak", CHAR, [[0, 0.02, 0], [0, 1.5, 0], [0.06, 1.64, 0.02], [0.2, 1.68, 0.07]], 0.009);
    b.turn("abajur", shade, [[0.13, 0], [0.1, 0.16], [0.05, 0.2]], [0.22, 1.47, 0.08], { sides: 22, shade: 0 });
    return [0.22, 1.5, 0.08];
  }
  b.turn("ahsap", WOOD.ceviz, [[0.001, 0], [0.14, 0], [0.13, 0.03], [0.03, 0.05], [0.022, 0.3], [0.034, 0.5], [0.02, 0.7], [0.02, 1.35]], [0, 0, 0], { sides: 16 });
  b.turn("abajur", shade, [[0.23, 0], [0.13, 0.27]], [0, 1.33, 0], { sides: 26, shade: 0 });
  return [0, 1.42, 0];
}
/** The door, its coats and the slippers waiting in front of it. The leaf is separate so it can swing. */
export function kapiKasasi(b, { frame }) {
  const c = wood(frame);
  for (const x of [-0.49, 0.49]) b.box("ahsap", c, [0.09, 2.12, 0.14], [x, 0, 0], { r: 0.01 });
  b.box("ahsap", c, [1.07, 0.09, 0.14], [0, 2.08, 0], { r: 0.01 });
}
export function kapiKanadi(b, { frame }) {
  const c = wood(frame);
  b.box("ahsap", c, [0.88, 2.05, 0.045], [0.44, 0.01, 0], { r: 0.008 });
  for (const [y, h] of [[0.16, 0.66], [0.96, 0.92]]) for (const x of [0.24, 0.64]) b.box("ahsap", c, [0.3, h, 0.016], [x, y, 0.024], { r: 0.012, shade: 0.12 });
  b.rod("metal", BRASS, 0.024, 0.02, [0.8, 1.0, 0.02], { rot: [Math.PI / 2, 0, 0] }); b.bar("metal", BRASS, [[0.8, 1.0, 0.03], [0.8, 1.0, 0.06], [0.7, 0.995, 0.06]], 0.009);
}
export function askilik(b, { frame, coat = 0x3c4a5c, bag = "" }) {
  b.box("ahsap", wood(frame), [0.34, 0.08, 0.025], [0, 1.6, 0.012], { r: 0.008 });
  for (const x of [-0.1, 0.1]) b.bar("metal", BRASS, [[x, 1.64, 0.02], [x, 1.63, 0.07], [x, 1.67, 0.09]], 0.007);
  b.box("kumas", coat, [0.3, 0.76, 0.1], [-0.04, 0.86, 0.07], { r: 0.05, shade: 0.18 });
  for (const s of [-1, 1]) b.box("kumas", coat, [0.09, 0.5, 0.085], [-0.04 + s * 0.17, 0.95, 0.075], { r: 0.04, rot: [0, 0, s * 0.09] });
  b.box("kumas", 0xb5382c, [0.07, 0.56, 0.04], [-0.1, 1.04, 0.13], { r: 0.018, shade: 0.1 });
  if (bag === "okul") { b.box("kumas", 0x2f5f8f, [0.27, 0.34, 0.15], [0.06, 1.12, 0.17], { r: 0.055 }); b.box("kumas", 0x3a72a8, [0.2, 0.14, 0.05], [0.06, 1.15, 0.255], { r: 0.022 }); }
  else if (bag === "is") { b.box("deri", 0x5a3826, [0.32, 0.23, 0.08], [0.05, 1.24, 0.17], { r: 0.02 }); b.bar("deri", 0x4a2d1e, [[-0.05, 1.46, 0.17], [0.02, 1.6, 0.11], [0.1, 1.6, 0.11], [0.15, 1.46, 0.17]], 0.008); }
}
export function terlik(b, colour) {
  for (const x of [-0.055, 0.055]) { b.box("mat", 0xcaa678, [0.08, 0.018, 0.23], [x, 0, 0], { r: 0.008 }); b.box("kumas", colour, [0.086, 0.045, 0.1], [x, 0.012, 0.055], { r: 0.022 }); }
}
export function telefon(b, era, pos) {
  b.at(pos, 0.35, () => {
    if (era === "80") { b.box("parlak", 0xb8b0a0, [0.2, 0.07, 0.2], [0, 0, 0], { r: 0.024 }); b.rod("parlak", 0xeee8da, 0.058, 0.016, [0, 0.072, 0.03]); for (let i = 0; i < 9; i++) { const a = i * 0.62; b.rod("parlak", 0x3b3833, 0.009, 0.004, [Math.cos(a) * 0.04, 0.088, 0.03 + Math.sin(a) * 0.04], { sides: 8 }); } b.bar("parlak", 0xb8b0a0, [[-0.11, 0.1, -0.06], [-0.07, 0.125, -0.06], [0.07, 0.125, -0.06], [0.11, 0.1, -0.06]], 0.02, { sides: 9 }); }
    else if (era === "90") { b.box("parlak", 0xe5e0d4, [0.17, 0.05, 0.21], [0, 0, 0], { r: 0.016 }); b.box("parlak", 0xdcd6c8, [0.05, 0.04, 0.21], [-0.05, 0.05, 0], { r: 0.018 }); for (let i = 0; i < 12; i++) b.box("mat", 0x77736a, [0.016, 0.006, 0.014], [0.015 + (i % 3) * 0.024, 0.05, -0.02 + Math.floor(i / 3) * 0.024], { r: 0.003 }); }
    else if (era === "00") { b.box("parlak", 0x2d3b52, [0.048, 0.02, 0.115], [0, 0, 0], { r: 0.009 }); b.sheet("telefonekran", 0xffffff, 0.032, 0.03, [0, 0.0206, -0.026], { rot: [-Math.PI / 2, 0, 0] }); }
    else { b.box("parlak", 0x17181b, [0.078, 0.01, 0.16], [0, 0, 0], { r: 0.004 }); b.sheet("telefonekran", 0xffffff, 0.07, 0.148, [0, 0.0106, 0], { rot: [-Math.PI / 2, 0, 0] }); }
  });
}
export function besik(b) {
  for (const x of [-0.42, 0.42]) { b.box("ahsap", WOOD.beyaz, [0.03, 0.72, 0.5], [x, 0.08, 0], { r: 0.012 }); b.bar("ahsap", WOOD.beyaz, [[x, 0.05, -0.3], [x, 0.02, 0], [x, 0.05, 0.3]], 0.016); }
  for (const z of [-0.24, 0.24]) { for (const y of [0.24, 0.72]) b.box("ahsap", WOOD.beyaz, [0.84, 0.03, 0.022], [0, y, z], { r: 0.006 }); for (let i = 0; i < 9; i++) b.rod("ahsap", WOOD.beyaz, 0.008, 0.46, [-0.36 + i * 0.09, 0.26, z], { sides: 6 }); }
  b.box("kumas", 0xf6f1e6, [0.8, 0.1, 0.44], [0, 0.26, 0], { r: 0.04 }); b.box("kumas", 0x9ec3cf, [0.5, 0.06, 0.4], [0.1, 0.34, 0], { r: 0.028 });
}
export function bisiklet(b, c = 0xb5382c) {
  const ring = (x) => { const p = []; for (let i = 0; i <= 26; i++) { const a = (i / 26) * Math.PI * 2; p.push([x + Math.cos(a) * 0.31, 0.32 + Math.sin(a) * 0.31, 0]); } b.bar("mat", 0x1f1e1d, p, 0.014, { sides: 6 }); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; b.bar("metal", STEEL, [[x, 0.32, 0], [x + Math.cos(a) * 0.3, 0.32 + Math.sin(a) * 0.3, 0]], 0.0018, { sides: 3 }); } };
  ring(-0.5); ring(0.5);
  for (const p of [[[-0.5, 0.32, 0], [-0.1, 0.3, 0]], [[-0.1, 0.3, 0], [0.36, 0.72, 0]], [[-0.1, 0.3, 0], [-0.22, 0.78, 0]], [[-0.22, 0.72, 0], [0.36, 0.74, 0]], [[-0.5, 0.32, 0], [-0.21, 0.7, 0]], [[0.5, 0.32, 0], [0.34, 0.86, 0]]]) b.bar("parlak", c, p, 0.014);
  b.box("deri", 0x2b2018, [0.22, 0.04, 0.1], [-0.23, 0.79, 0], { r: 0.018 }); b.bar("metal", STEEL, [[0.34, 0.86, 0], [0.33, 0.93, 0], [0.33, 0.95, -0.2]], 0.01); b.bar("metal", STEEL, [[0.33, 0.93, 0], [0.33, 0.95, 0.2]], 0.01);
}
export function berjer(b, { style, colour, frame = "ceviz" }) {
  if (style === "divan" || style === "klasik") {
    const c = wood(frame);
    for (const x of [-1, 1]) for (const z of [-1, 1]) b.bar("ahsap", c, [[x * 0.31, 0, z * 0.29], [x * 0.29, 0.24, z * 0.27]], 0.02);
    b.box("ahsap", c, [0.68, 0.07, 0.66], [0, 0.2, 0], { r: 0.02 }); b.box("kumas", colour, [0.5, 0.17, 0.56], [0, 0.26, 0.04], { r: 0.06 }); b.box("kumas", colour, [0.56, 0.62, 0.15], [0, 0.36, -0.24], { r: 0.07, rot: [-0.16, 0, 0] });
    for (const x of [-1, 1]) { b.box("ahsap", c, [0.06, 0.045, 0.56], [x * 0.31, 0.55, 0.03], { r: 0.02 }); b.bar("ahsap", c, [[x * 0.31, 0.24, 0.26], [x * 0.31, 0.56, 0.26]], 0.018); }
    b.sheet("dantel", 0xffffff, 0.36, 0.3, [0, 0.985, -0.268], { rot: [-1.45, 0, 0], uv: [0, 0, 1, 1] }); b.sheet("dantel", 0xffffff, 0.36, 0.2, [0, 0.885, -0.208], { rot: [-0.16, 0, 0], uv: [0, 0, 1, 0.7] });
    return 0.43;
  }
  const y = style === "modern" ? 0.16 : 0.08;
  if (style === "modern") legs(b, 0.66, 0.6, 0.17, 0.014, wood("acik"), "ahsap", 0.02);
  b.box("kumas", colour, [0.8, 0.18, 0.76], [0, y, 0], { r: 0.06 }); b.box("kumas", colour, [0.5, 0.15, 0.58], [0, y + 0.17, 0.06], { r: 0.055 }); b.box("kumas", colour, [0.68, 0.56, 0.17], [0, y + 0.17, -0.28], { r: 0.08, rot: [-0.14, 0, 0] });
  for (const x of [-1, 1]) b.box("kumas", colour, [0.15, 0.38, 0.72], [x * 0.325, y + 0.08, 0], { r: 0.06 });
  return y + 0.32;
}
export function yatak(b, { colour, accent, frame = "acik", double = false }) {
  const w = double ? 1.46 : 1.0, l = 2.04;
  b.box("ahsap", wood(frame), [l, 0.24, w], [0, 0.08, 0], { r: 0.02 }); b.box("ahsap", wood(frame), [0.05, 0.82, w + 0.04], [-l / 2, 0.04, 0], { r: 0.018 });
  b.box("kumas", 0xf4efe4, [l - 0.06, 0.2, w - 0.04], [0.01, 0.3, 0], { r: 0.06 }); b.box("kumas", colour, [l * 0.64, 0.085, w + 0.03], [0.34, 0.455, 0], { r: 0.04 }); b.box("kumas", accent, [0.3, 0.03, w + 0.05], [0.72, 0.53, 0], { r: 0.014 });
  for (const z of double ? [-0.34, 0.34] : [0]) b.box("kumas", 0xfbf8f0, [0.36, 0.13, 0.56], [-0.74, 0.48, z], { r: 0.06, rot: [0, 0, 0.16] });
}
/** Two beds above each other: barracks and cell. */
export function ranza(b, { colour = 0x55614a, frame = 0x5d6b62 }) {
  for (const x of [-0.98, 0.98]) for (const z of [-0.42, 0.42]) b.bar("emaye", frame, [[x, 0, z], [x, 1.72, z]], 0.022);
  for (const y of [0.42, 1.24]) {
    b.box("emaye", frame, [1.98, 0.05, 0.86], [0, y - 0.05, 0], { r: 0.01 }); b.box("kumas", 0xe9e4d6, [1.92, 0.13, 0.8], [0, y, 0], { r: 0.045 }); b.box("kumas", colour, [1.3, 0.05, 0.83], [0.3, y + 0.105, 0], { r: 0.022 }); b.box("kumas", 0xf4efe4, [0.34, 0.1, 0.5], [-0.72, y + 0.12, 0], { r: 0.045 });
    for (const x of [-0.98, 0.98]) b.bar("emaye", frame, [[x, y + 0.36, -0.42], [x, y + 0.36, 0.42]], 0.014);
  }
  for (const y of [0.3, 0.62, 0.94]) b.bar("emaye", frame, [[0.98, y, 0.42], [0.98, y, 0.16]], 0.012);
}
export function dolapMetal(b, { colour = 0x6d7a68, n = 2 }) {
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.47; b.box("emaye", colour, [0.46, 1.78, 0.42], [x, 0, 0], { r: 0.012 }); for (let k = 0; k < 4; k++) b.box("parlak", 0x2c302b, [0.2, 0.012, 0.004], [x, 1.5 + k * 0.036, 0.211], { r: 0.001 }); b.box("metal", STEEL, [0.02, 0.08, 0.016], [x + 0.17, 0.92, 0.215], { r: 0.004 }); }
}
/** One-wall kitchen of a studio. */
export function mutfak(b, { frame, era }) {
  const c = era === "20" ? 0x7d9279 : wood(frame);
  b.box("ahsap", 0x2b2724, [1.12, 0.08, 0.5], [0, 0, -0.01], { r: 0.004 }); b.box("ahsap", c, [1.12, 0.78, 0.54], [0, 0.08, 0], { r: 0.008 }); b.box("cini", 0xece6da, [1.16, 0.04, 0.58], [0, 0.86, 0.01], { r: 0.008 });
  for (const x of [-0.28, 0.28]) { b.box("ahsap", c, [0.53, 0.7, 0.018], [x, 0.12, 0.272], { r: 0.008, shade: 0.03 }); b.bar("metal", STEEL, [[x - 0.09, 0.76, 0.3], [x + 0.09, 0.76, 0.3]], 0.006); }
  b.box("metal", 0xc7ccd0, [0.42, 0.012, 0.36], [-0.28, 0.897, 0.02], { r: 0.004 }); b.box("parlak", 0x6c7276, [0.36, 0.008, 0.3], [-0.28, 0.905, 0.02], { r: 0.03 }); b.bar("metal", STEEL, [[-0.28, 0.9, -0.17], [-0.28, 1.16, -0.17], [-0.28, 1.18, -0.1], [-0.28, 1.12, -0.03]], 0.011);
  b.box("parlak", 0x1d1d1f, [0.46, 0.012, 0.42], [0.27, 0.9, 0.02], { r: 0.004 }); for (const [x, z] of [[0.16, -0.08], [0.38, -0.08], [0.16, 0.12], [0.38, 0.12]]) b.turn("metal", 0x3a3a3c, [[0.04, 0.004], [0.055, 0.01], [0.055, 0.014], [0.04, 0.014]], [x, 0.908, z], { sides: 14 });
  caydanlik(b, [0.16, 0.92, -0.08]);
  b.box("ahsap", c, [1.12, 0.52, 0.32], [0, 1.46, -0.11], { r: 0.008 }); for (const x of [-0.28, 0.28]) b.box("ahsap", c, [0.53, 0.48, 0.016], [x, 1.48, 0.056], { r: 0.008, shade: 0.03 });
  b.sheet("fayans", 0xffffff, 1.12, 0.54, [0, 1.17, -0.262], { uv: [0, 0, 4, 2] });
}
/** The double teapot, small one on top. */
export function caydanlik(b, [x, y, z], s = 1) {
  b.at([x, y, z], 0.5, () => {
    b.turn("metal", 0xd6dadd, [[0.001, 0], [0.085, 0], [0.095, 0.05], [0.07, 0.11], [0.05, 0.12]], [0, 0, 0], { sides: 18 }); b.turn("metal", 0xd6dadd, [[0.05, 0.12], [0.06, 0.15], [0.045, 0.2], [0.02, 0.215], [0.001, 0.22]], [0, 0, 0], { sides: 16 }); b.ball("parlak", CHAR, 0.012, [0, 0.23, 0], { w: 8, h: 6 });
    b.bar("metal", 0xc9ced2, [[0.07, 0.05, 0], [0.13, 0.09, 0], [0.145, 0.12, 0]], 0.011); b.bar("parlak", CHAR, [[-0.08, 0.09, 0], [-0.14, 0.09, 0], [-0.13, 0.03, 0]], 0.009); b.bar("parlak", CHAR, [[-0.05, 0.19, 0], [-0.1, 0.185, 0], [-0.09, 0.145, 0]], 0.007);
  }, s);
}
export function buzdolabi(b, { colour = 0xf3f0e8, tall = 1.5 }) {
  b.box("parlak", colour, [0.6, tall, 0.56], [0, 0.03, 0], { r: 0.035 }); b.box("parlak", 0xbfbab0, [0.58, 0.012, 0.02], [0, tall * 0.7, 0.275], { r: 0.003 }); b.bar("metal", STEEL, [[0.24, tall * 0.42, 0.3], [0.24, tall * 0.64, 0.3]], 0.011); b.bar("metal", STEEL, [[0.24, tall * 0.76, 0.3], [0.24, tall * 0.9, 0.3]], 0.011);
  for (const [x, y, c] of [[-0.12, 0.82, 0xc8332b], [0.03, 0.88, 0xe9b44c], [-0.02, 0.76, 0x2f6f86]]) b.box("mat", c, [0.05, 0.05, 0.01], [x, y * (tall / 1.5), 0.283], { r: 0.012 });
  b.box("mat", 0xfdfcf8, [0.13, 0.17, 0.004], [-0.13, tall * 0.44, 0.283], { r: 0.001, rot: [0, 0, 0.05] });
}
/** Wall clock; the hands are separate so a week can run through them. */
export function saat(b, { era, frame }) {
  if (era === "80" || era === "90") {
    b.box("ahsap", wood(frame), [0.3, 0.62, 0.09], [0, -0.4, 0.045], { r: 0.02 }); b.ball("ahsap", wood(frame), 0.11, [0, 0.235, 0.045], { scale: [1.3, 0.5, 0.4] }); b.box("cam", 0xffffff, [0.2, 0.24, 0.01], [0, -0.35, 0.094], { r: 0.002 });
    b.rod("metal", BRASS, 0.112, 0.014, [0, 0.09, 0.088], { rot: [Math.PI / 2, 0, 0], sides: 26 }); b.rod("cini", 0xfaf6ec, 0.098, 0.018, [0, 0.09, 0.088], { rot: [Math.PI / 2, 0, 0], sides: 26 });
  } else { b.rod("parlak", era === "00" ? 0x3c2a22 : 0x26262a, 0.17, 0.03, [0, 0.09, 0.0], { rot: [Math.PI / 2, 0, 0], sides: 30 }); b.rod("cini", 0xfaf8f2, 0.152, 0.034, [0, 0.09, 0.0], { rot: [Math.PI / 2, 0, 0], sides: 30 }); }
  const r = era === "80" || era === "90" ? 0.08 : 0.128, z = era === "80" || era === "90" ? 0.108 : 0.036;
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; b.box("mat", 0x2a2522, [0.006, i % 3 ? 0.012 : 0.022, 0.003], [Math.sin(a) * r, 0.09 + Math.cos(a) * r - 0.008, z], { r: 0.001, rot: [0, 0, -a], shade: 0 }); }
  return { at: [0, 0.09, z + 0.004], r };
}
export function berber(b) { /* mirror by the door */ b.box("ahsap", 0xa9793f, [0.42, 0.66, 0.025], [0, 0, 0.012], { r: 0.012 }); b.sheet("ayna", 0xffffff, 0.35, 0.59, [0, 0.33, 0.0265]); }
export function camasirlik(b) {
  for (const s of [-1, 1]) { b.bar("metal", 0xe3e6e8, [[-0.5, 0, s * 0.24], [-0.5, 0.95, -s * 0.12]], 0.009); b.bar("metal", 0xe3e6e8, [[0.5, 0, s * 0.24], [0.5, 0.95, -s * 0.12]], 0.009); }
  for (let i = 0; i < 6; i++) b.bar("metal", 0xe3e6e8, [[-0.52, 0.93 - Math.abs(i - 2.5) * 0.012, (i - 2.5) * 0.085], [0.52, 0.93 - Math.abs(i - 2.5) * 0.012, (i - 2.5) * 0.085]], 0.004, { sides: 5 });
  for (const [x, z, c, h] of [[-0.3, -0.21, 0xf2efe6, 0.42], [0.06, -0.12, 0x3f6277, 0.36], [0.3, 0.04, 0xc8332b, 0.4], [-0.16, 0.13, 0xe9b44c, 0.3], [0.2, 0.21, 0xf2efe6, 0.44]]) b.box("kumas", c, [0.3, h, 0.018], [x, 0.93 - h, z], { r: 0.007, shade: 0.1 });
}
export function koliler(b) { for (const [x, y, z, w, h, d, r] of [[0, 0, 0, 0.5, 0.36, 0.38, 0.1], [0.04, 0.36, 0, 0.4, 0.28, 0.32, -0.12], [0.44, 0, 0.1, 0.36, 0.3, 0.34, 0.4]]) { b.box("mat", 0xb98a58, [w, h, d], [x, y, z], { r: 0.008, rot: [0, r, 0] }); b.box("mat", 0xd9c39a, [w * 0.98, 0.004, 0.06], [x, y + h, z], { r: 0.001, rot: [0, r, 0] }); } }
export function valiz(b, c = 0x7a3524) { b.box("deri", c, [0.56, 0.4, 0.2], [0, 0.02, 0], { r: 0.035 }); for (const x of [-0.17, 0.17]) b.box("deri", 0x3a2418, [0.045, 0.41, 0.206], [x, 0.018, 0], { r: 0.01 }); b.bar("deri", 0x3a2418, [[-0.08, 0.42, 0], [-0.06, 0.48, 0], [0.06, 0.48, 0], [0.08, 0.42, 0]], 0.012); }
/** String bag with the week's shopping. */
export function file(b) { b.ball("kumas", 0xc8452b, 0.17, [0, 0.16, 0], { scale: [1, 0.9, 0.72] }); for (const [x, y, z, c, r] of [[-0.07, 0.27, 0.03, 0xe58a2b, 0.05], [0.05, 0.28, 0.02, 0xc8332b, 0.045], [0, 0.3, -0.04, 0x7f9a3c, 0.05]]) b.ball("mat", c, r, [x, y, z], { w: 10, h: 7 }); b.bar("mat", 0xcaa678, [[0.1, 0.2, -0.05], [0.13, 0.46, -0.07]], 0.028, { sides: 9 }); b.bar("kumas", 0xa93a24, [[-0.12, 0.26, 0], [-0.05, 0.44, 0], [0.06, 0.44, 0], [0.13, 0.26, 0]], 0.007); }
export function kitapYigini(b, pos, n = 4) { let y = pos[1]; const c = [0x8f2d2a, 0x2e4a62, 0xc89b3c, 0x41593f, 0x53426b]; for (let i = 0; i < n; i++) { const t = 0.026 + (i % 2) * 0.01; b.box("mat", c[i % 5], [0.19 - (i % 3) * 0.012, t, 0.135], [pos[0], y, pos[2]], { r: 0.003, rot: [0, (i % 2 ? 1 : -1) * 0.14, 0] }); y += t; } }
export function zarflar(b, pos, n, red) { for (let i = 0; i < Math.min(5, n); i++) { const r = (i * 0.37) % 0.6 - 0.3; b.box("mat", 0xfaf7ee, [0.2, 0.004, 0.1], [pos[0] + (i % 2) * 0.03, pos[1] + i * 0.0046, pos[2] + (i % 3) * 0.02], { r: 0.001, rot: [0, r, 0] }); if (red || i % 2) b.box("mat", red ? 0xc8161d : 0x3f6f9c, [0.05, 0.0015, 0.03], [pos[0] + (i % 2) * 0.03 + 0.05, pos[1] + i * 0.0046 + 0.004, pos[2] + (i % 3) * 0.02 - 0.02], { r: 0.0005, rot: [0, r, 0] }); } }
export function oyuncak(b) { b.box("mat", 0xc8332b, [0.1, 0.1, 0.1], [0, 0, 0], { r: 0.012 }); b.box("mat", 0x2f6f86, [0.1, 0.1, 0.1], [0.13, 0, 0.04], { r: 0.012, rot: [0, 0.5, 0] }); b.box("mat", 0xe9b44c, [0.1, 0.1, 0.1], [0.05, 0.1, 0.01], { r: 0.012, rot: [0, 0.2, 0] }); b.box("mat", 0x3f8a5a, [0.2, 0.06, 0.09], [-0.24, 0.03, 0.12], { r: 0.02 }); b.box("mat", 0xf2efe6, [0.1, 0.05, 0.08], [-0.24, 0.09, 0.12], { r: 0.016 }); for (const x of [-0.31, -0.17]) for (const z of [0.075, 0.165]) b.rod("mat", 0x1f1e1d, 0.026, 0.02, [x, 0.03, z], { rot: [Math.PI / 2, 0, 0], sides: 10 }); b.ball("mat", 0xf2efe6, 0.07, [0.32, 0.07, 0.2], { w: 12, h: 8 }); }
export function robot(b) { b.rod("parlak", 0xf4f3ef, 0.17, 0.075, [0, 0.012, 0], { sides: 26 }); b.rod("parlak", 0x26262a, 0.05, 0.02, [0, 0.085, 0.03], { sides: 16 }); b.box("isik", 0x7fe0ff, [0.03, 0.004, 0.01], [0, 0.089, -0.09], { r: 0.001 }); }
export function kedi(b, c = 0xd9914a) {
  b.ball("kumas", c, 0.13, [0, 0.1, -0.02], { scale: [0.8, 0.78, 1.32] }); b.ball("kumas", c, 0.075, [0, 0.2, 0.15], { w: 12, h: 9 });
  for (const x of [-1, 1]) { b.turn("kumas", c, [[0.028, 0], [0.001, 0.055]], [x * 0.042, 0.245, 0.145], { sides: 6 }); b.ball("parlak", 0x26201c, 0.009, [x * 0.027, 0.21, 0.218], { w: 6, h: 5 }); b.box("kumas", 0xf3ead8, [0.04, 0.035, 0.09], [x * 0.045, 0, 0.13], { r: 0.016 }); }
  b.ball("mat", 0xd98a86, 0.009, [0, 0.192, 0.226], { w: 6, h: 4 }); b.ball("kumas", 0xf3ead8, 0.035, [0, 0.18, 0.2], { w: 8, h: 6, scale: [1, 0.7, 0.6] });
}
/** Long-necked lute leaning on the wall of a student flat. */
export function baglama(b) {
  b.at([0, 0.02, 0.1], [-0.2, 0, 0.09], () => {
    b.ball("ahsap", 0x8a4a2a, 0.15, [0, 0.21, -0.03], { w: 16, h: 12, scale: [0.95, 1.35, 0.85] }); b.ball("ahsap", 0xd9b27a, 0.146, [0, 0.21, 0.008], { w: 16, h: 12, scale: [0.95, 1.35, 0.5] }); b.box("ahsap", 0x3c2a22, [0.034, 0.78, 0.028], [0, 0.38, 0.045], { r: 0.008 });
    b.box("ahsap", 0x3c2a22, [0.05, 0.16, 0.03], [0, 1.14, 0.035], { r: 0.008, rot: [-0.2, 0, 0] }); for (let i = 0; i < 6; i++) b.rod("ahsap", 0xd9cdb4, 0.006, 0.05, [i % 2 ? 0.045 : -0.045, 1.17 + Math.floor(i / 2) * 0.035, 0.03], { rot: [0, 0, 1.57], sides: 6 }); for (const x of [-0.007, 0, 0.007]) b.bar("metal", STEEL, [[x, 0.1, 0.09], [x, 1.16, 0.064]], 0.0012, { sides: 3 });
  });
}
/** Bricks and boards: the first shelf of everyone who moved out. */
export function tuglaRaf(b) {
  for (const y of [0, 0.36]) for (const x of [-0.42, 0.42]) for (const k of [0, 0.085, 0.17, 0.255]) b.box("mat", k % 0.17 < 0.01 ? 0xb4603c : 0xa95534, [0.2, 0.08, 0.24], [x, y + k + (y ? 0.03 : 0), 0], { r: 0.008 });
  for (const y of [0.345, 0.735]) b.box("ahsap", 0xc39a66, [1.2, 0.028, 0.3], [0, y, 0], { r: 0.006 });
  kitapYigini(b, [-0.12, 0.373, 0], 4); kitapYigini(b, [0.14, 0.373, 0.01], 3); b.box("mat", 0x2b2b2e, [0.34, 0.12, 0.16], [0.28, 0.763, 0], { r: 0.02 }); for (const x of [0.19, 0.37]) b.rod("parlak", 0x55585c, 0.042, 0.01, [x, 0.823, 0.08], { rot: [Math.PI / 2, 0, 0], sides: 14 }); saksi(b, [-0.38, 0.763, 0], "sardunya", 0.9, 0x2f6f86); kitapYigini(b, [-0.05, 0.763, 0], 2);
}
