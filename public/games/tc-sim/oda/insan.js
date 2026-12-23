/**
 * The people of the room: small wooden-toy figures with real joints.
 * A figure is told where to be and what to do; it walks there and does it.
 */
import { Yapi } from "./yapi.js";

export const TEN = [0xf0c8a4, 0xe2b48c, 0xd19f78, 0xb98260];
export const SAC = { siyah: 0x231b18, kahve: 0x4a2f22, kumral: 0x7a5636, kizil: 0x8c4324, gri: 0x9c9892, beyaz: 0xdeded8 };
/** Heights in metres; children keep big heads. */
const BOY = { bebek: [0.62, 1.5], cocuk: [1.02, 1.3], ergen: [1.44, 1.1], yetiskin: [1.62, 1], yasli: [1.55, 1] };
const LEG = 0.7, TORSO = 0.5;

function build(T, material, look) {
  const skin = TEN[look.ten ?? 1], hair = SAC[look.sac] ?? look.sac ?? SAC.siyah, top = look.ust ?? 0x3f6277, low = look.alt ?? 0x37404d, shoe = look.ayak ?? 0x4a3227;
  const part = (draw) => { const b = new Yapi(T, 3); draw(b); const g = b.build({ ten: material }); g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
  const J = {}, root = new T.Group();
  J.hips = new T.Group(); J.hips.position.y = LEG; root.add(J.hips);
  const woman = look.kadin, wide = look.genis ? 1.16 : 1, skirt = look.etek;
  J.torso = part((b) => {
    const s = woman ? [[0.001, -0.02], [0.118, -0.02], [0.128, 0.05], [0.105, 0.2], [0.125, 0.33], [0.12, 0.43], [0.075, 0.49], [0.04, 0.505]] : [[0.001, -0.02], [0.115, -0.02], [0.122, 0.06], [0.122, 0.2], [0.142, 0.35], [0.138, 0.44], [0.08, 0.495], [0.042, 0.51]];
    b.turn("ten", top, s, [0, 0, 0], { sides: 18, scale: [1.22 * wide, 1, 0.8 * wide], shade: 0.12, jitter: 0 });
    b.rod("ten", skin, 0.04, 0.07, [0, 0.49, 0], { jitter: 0 });
    if (look.yaka) b.turn("ten", look.yaka, [[0.07, 0.47], [0.078, 0.49], [0.052, 0.515]], [0, 0, 0], { sides: 14, scale: [1.1, 1, 0.9], jitter: 0 });
    if (look.hirka) b.turn("ten", look.hirka, s.slice(1, 7).map(([r, y]) => [r + 0.011, y]), [0, 0, 0], { sides: 18, from: 2.02, to: 7.4, scale: [1.22 * wide, 1, 0.8 * wide], shade: 0.12, jitter: 0 });
    if (look.onluk) b.box("ten", look.onluk, [0.2, 0.34, 0.02], [0, -0.12, 0.112], { r: 0.008, jitter: 0 });
    if (!skirt) b.turn("ten", low, [[0.001, -0.075], [0.09, -0.07], [0.125, -0.03], [0.122, 0.03]], [0, 0, 0], { sides: 16, scale: [1.2 * wide, 1, 0.82 * wide], jitter: 0 });
  });
  J.hips.add(J.torso);
  if (skirt) {
    J.etek = part((b) => b.turn("ten", skirt, [[0.2, -0.42], [0.175, -0.2], [0.135, 0.0], [0.125, 0.05]], [0, 0, 0], { sides: 18, scale: [1.12, 1, 0.92], shade: 0.18, jitter: 0 }));
    // Seated, the cloth lies over the lap and falls from the knees.
    J.kucak = part((b) => { b.box("ten", skirt, [0.29, 0.13, 0.42], [0, -0.075, 0.15], { r: 0.055, jitter: 0 }); b.box("ten", skirt, [0.3, 0.26, 0.07], [0, -0.29, 0.335], { r: 0.03, jitter: 0, shade: 0.16 }); });
    J.kucak.visible = false; J.hips.add(J.etek, J.kucak);
  }
  J.head = part((b) => {
    b.ball("ten", skin, 0.135, [0, 0.13, 0], { w: 20, h: 14, scale: [0.96, 1.06, 0.98], jitter: 0 });
    b.ball("ten", skin, 0.022, [0, 0.115, 0.134], { w: 8, h: 6, jitter: 0 });
    for (const x of [-1, 1]) {
      b.ball("ten", 0x1f1916, 0.0135, [x * 0.047, 0.142, 0.122], { w: 8, h: 6, scale: [1, 1.25, 0.6], jitter: 0 });
      b.box("ten", look.kas ?? hair, [0.044, 0.009, 0.012], [x * 0.048, 0.168, 0.119], { r: 0.003, rot: [0, x * 0.3, x * -0.03], jitter: 0, shade: 0 });
      b.ball("ten", skin, 0.03, [x * 0.13, 0.125, 0], { w: 8, h: 6, scale: [0.45, 1, 0.8], jitter: 0 });
      if (look.yanak !== false) b.ball("ten", 0xe39a86, 0.02, [x * 0.074, 0.1, 0.104], { w: 7, h: 5, scale: [1, 0.7, 0.3], jitter: 0 });
    }
    if (look.biyik) b.ball("ten", look.biyik === true ? hair : look.biyik, 0.034, [0, 0.092, 0.127], { w: 10, h: 6, scale: [1.35, 0.42, 0.42], jitter: 0 });
    else b.bar("ten", 0x9c4a3e, [[-0.026, 0.083, 0.119], [-0.012, 0.0745, 0.1245], [0.012, 0.0745, 0.1245], [0.026, 0.083, 0.119]], 0.0042, { sides: 5 });
    if (look.sakal) b.ball("ten", hair, 0.115, [0, 0.075, 0.026], { w: 16, h: 9, scale: [1, 0.72, 0.98], jitter: 0 });
    if (look.gozluk) for (const x of [-1, 1]) { const p = []; for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; p.push([x * 0.05 + Math.cos(a) * 0.031, 0.142 + Math.sin(a) * 0.028, 0.139]); } b.bar("ten", 0x241d1a, p, 0.0038, { sides: 5 }); }
    const cap = (k = 1, back = 0) => b.add(hood(1.09 * k, back), "ten", hair, [0, 0.135, -0.004], { jitter: 0 });
    const style = look.tarz || "kisa";
    if (style === "kel") { for (const x of [-1, 1]) b.ball("ten", hair, 0.06, [x * 0.108, 0.12, -0.035], { w: 10, h: 7, scale: [0.5, 0.95, 1.1], jitter: 0 }); b.ball("ten", hair, 0.09, [0, 0.1, -0.075], { w: 12, h: 7, scale: [1.2, 0.72, 0.8], jitter: 0 }); }
    else if (style === "yemeni") { const c = look.ortu ?? 0xb5432f; b.add(hood(1.13, 1), "ten", c, [0, 0.13, -0.004], { jitter: 0 }); b.turn("ten", c, [[0.15, -0.075], [0.125, 0.0], [0.105, 0.055]], [0, 0, -0.01], { sides: 16, jitter: 0 }); }
    else {
      cap();
      if (style === "kisa") b.ball("ten", hair, 0.06, [0.03, 0.235, 0.07], { w: 10, h: 6, scale: [1.6, 0.6, 0.8], jitter: 0 });
      if (style === "uzun" || style === "kut") { const l = style === "uzun" ? 0.3 : 0.15; b.add(fall(l), "ten", hair, [0, 0.16, 0], { jitter: 0, shade: 0.1 }); b.ball("ten", hair, 0.07, [-0.035, 0.225, 0.075], { w: 10, h: 6, scale: [1.5, 0.55, 0.8], rot: [0, 0, 0.3], jitter: 0 }); }
      if (style === "topuz") { b.ball("ten", hair, 0.062, [0, 0.235, -0.105], { w: 12, h: 8, jitter: 0 }); b.ball("ten", hair, 0.06, [0.02, 0.228, 0.07], { w: 10, h: 6, scale: [1.7, 0.5, 0.8], jitter: 0 }); }
      if (style === "at") { b.bar("ten", hair, [[0, 0.21, -0.12], [0, 0.17, -0.2], [0, 0.02, -0.19]], 0.032, { sides: 9 }); b.ball("ten", hair, 0.06, [0.02, 0.228, 0.07], { w: 10, h: 6, scale: [1.7, 0.5, 0.8], jitter: 0 }); }
      if (style === "kivircik") for (let i = 0; i < 22; i++) { const a = i * 2.4, h = 0.16 + ((i * 7) % 10) * 0.012, r = 0.125 * Math.sqrt(Math.max(0.1, 1 - ((h - 0.13) / 0.15) ** 2)); b.ball("ten", hair, 0.043, [Math.cos(a) * r, h, Math.sin(a) * r - 0.025], { w: 7, h: 5, jitter: 0.06 }); }
    }
    if (look.sapka) { b.turn("ten", look.sapka, [[0.001, 0.115], [0.09, 0.1], [0.135, 0.03], [0.137, 0]], [0, 0.2, -0.01], { sides: 18, jitter: 0 }); b.box("ten", look.sapka, [0.17, 0.014, 0.09], [0, 0.198, 0.15], { r: 0.006, rot: [0.12, 0, 0], jitter: 0 }); }
  });
  J.head.position.set(0, 0.535, 0); J.torso.add(J.head);
  const limb = (r0, r1, l, c, end) => part((b) => { b.turn("ten", c, [[0.001, 0.012], [r0 * 0.8, 0.008], [r0, -0.02], [r1, -l + 0.01], [r1 * 0.75, -l - 0.008], [0.001, -l - 0.01]], [0, 0, 0], { sides: 12, jitter: 0 }); end?.(b); });
  for (const s of [-1, 1]) {
    const k = s < 0 ? "R" : "L", sleeve = look.kisaKol ? skin : top;
    J["ust" + k] = limb(0.043, 0.036, 0.24, look.hirka ?? top); J["ust" + k].position.set(s * (woman ? 0.148 : 0.168) * wide, 0.43, 0);
    J["on" + k] = limb(0.036, 0.029, 0.21, look.hirka ?? sleeve, (b) => b.ball("ten", skin, 0.036, [0, -0.235, 0.004], { w: 10, h: 7, scale: [0.85, 1.1, 0.95], jitter: 0 })); J["on" + k].position.y = -0.24;
    J["ust" + k].add(J["on" + k]); J.torso.add(J["ust" + k]);
    const bare = skirt ? skin : low;
    J["but" + k] = limb(0.066, 0.052, 0.33, skirt ? skirt : low); J["but" + k].position.set(s * 0.068 * wide, -0.01, 0);
    J["bal" + k] = limb(0.05, 0.036, 0.31, bare, (b) => b.box("ten", shoe, [0.078, 0.06, 0.17], [0, -0.362, 0.035], { r: 0.026, jitter: 0 })); J["bal" + k].position.y = -0.33;
    J["but" + k].add(J["bal" + k]); J.hips.add(J["but" + k]);
  }
  return { root, J };
}
/** Half ball that follows the skull, open towards the face. */
function hood(k, back) {
  const pos = [], nor = [], uv = [], idx = [], W = 20, H = 9, r = 0.135 * k;
  for (let i = 0; i <= H; i++) for (let j = 0; j <= W; j++) {
    const t = (j / W) * Math.PI * 2, front = Math.max(0, Math.sin(t)), low = Math.PI * (0.62 + 0.06 * back) - front * (0.27 + back * 0.02) * Math.PI, a = (i / H) * low;
    const n = [Math.sin(a) * Math.cos(t), Math.cos(a), Math.sin(a) * Math.sin(t)];
    pos.push(n[0] * r * 0.985, n[1] * r * 1.06, n[2] * r); nor.push(...n); uv.push(0, 0);
  }
  for (let i = 0; i < H; i++) for (let j = 0; j < W; j++) { const p = i * (W + 1) + j, q = p + W + 1; idx.push(p, p + 1, q, p + 1, q + 1, q); }
  return { pos, nor, uv, idx };
}
/** Hair falling behind the ears. */
function fall(l) {
  const pos = [], nor = [], uv = [], idx = [], W = 14, H = 5;
  for (let i = 0; i <= H; i++) for (let j = 0; j <= W; j++) {
    const t = Math.PI * (0.94 + 1.12 * (j / W)), v = i / H, r = 0.145 * (1 + 0.1 * Math.sin(v * 2.2)) * (1 - 0.12 * v * v);
    pos.push(Math.cos(t) * r, 0.03 - v * l, Math.sin(t) * r * 0.98); nor.push(Math.cos(t), 0.1, Math.sin(t)); uv.push(0, 0);
  }
  for (let i = 0; i < H; i++) for (let j = 0; j < W; j++) { const p = i * (W + 1) + j, q = p + W + 1; idx.push(p, p + 1, q, p + 1, q + 1, q, p, q, p + 1, p + 1, q, q + 1); }
  return { pos, nor, uv, idx };
}

/** Joint angles of a pose; `y` is the height of the hips. */
const SEAT = { butL: -1.5, butR: -1.5, balL: 1.5, balR: 1.5 };
export const DURUS = {
  ayakta: { y: LEG, ustL: [0.04, 0, 0.1], ustR: [0.04, 0, -0.1], onL: -0.12, onR: -0.12 },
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
  const { root, J } = build(T, material, look), [tall, big] = BOY[look.boy || "yetiskin"], scale = (tall / 1.62) * (look.olcek || 1);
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
    if (talk > 0) { talk -= dt; J.head.rotation.x += Math.sin(t * 9) * 0.05; J.ustL.rotation.x -= 0.25 + Math.sin(t * 3.1) * 0.12; }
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
    dispose() { root.traverse((o) => o.geometry?.dispose()); },
  };
}
