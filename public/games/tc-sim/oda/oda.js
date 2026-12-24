/**
 * The living room of TC SIM: one home, forty years of furniture.
 *
 * Presentation only. The page tells it what the game already shows (year, home,
 * things owned, who lives here, how much of the week is spent); it never reads or
 * writes the simulation. Everything is drawn in code. Without WebGL the page keeps
 * its still picture and every action stays in the lists.
 */
import { Yapi } from "./yapi.js";
import * as D from "./doku.js";
import * as E from "./esya.js";
import { DONEM } from "./donem.js";
import { createInsan, insanMalzemesi } from "./insan.js";
import { createManzara } from "./manzara.js";
import { havaOf, isikAt, mevsimOf } from "./isik.js";
import { MEKAN, mekanZemin } from "./mekan.js";
import { createSinema } from "./sinema.js";
import { dryRun, isWaiting, prepare } from "../../shared/three-hazirla.mjs";

export const THREE_URL = "/vendor/three/three-0.187.0-tcsim.min.mjs";
const W = 5.3, Z = 4.5, H = 6.2, TH = 0.16, EX = 6, EZ = 5.5, X = W / 2, Z0 = Z / 2, RY = Math.PI / 2;
const WIN = { z: -0.2, w: 1.86, h: 1.4, y: 0.9 }, DOOR = 1.92, WIN2 = 3.95;
const QUALITY = { low: { ratio: 1, shadow: 1024, samples: 0 }, medium: { ratio: 1.5, shadow: 1536, samples: 4 }, high: { ratio: 2, shadow: 2048, samples: 4 } };

/** Walkable spots and how they connect; a figure never crosses a piece of furniture. */
const SPOT = { kapi: [1.92, -1.5], a: [1.02, -1.2], tv: [0.2, -1.12], orta: [0.2, 0.25], on: [0.05, 1.42], arka: [-0.72, 1.98], sol: [-1.3, 1.9], koltuk: [-1.38, 0.78], s2: [-1.42, 0.42], s1: [-1.42, -0.2], s0: [-1.42, -0.82], ust: [-1.25, -1.18], sag: [2.38, -0.5] };
const LINK = [["kapi", "a"], ["a", "tv"], ["tv", "orta"], ["orta", "on"], ["on", "arka"], ["arka", "sol"], ["sol", "koltuk"], ["koltuk", "s2"], ["s2", "s1"], ["s1", "s0"], ["s0", "ust"], ["ust", "tv"], ["kapi", "sag"], ["a", "orta"], ["koltuk", "on"]];
export function yol(from, to, closed = []) {
  const seen = { [from]: null }, queue = [from];
  while (queue.length) { const at = queue.shift(); if (at === to) break; for (const [p, q] of LINK) if (!closed.includes(p) && !closed.includes(q)) for (const [m, n] of [[p, q], [q, p]]) if (m === at && !(n in seen)) { seen[n] = at; queue.push(n); } }
  const out = [];
  for (let at = to; at != null; at = seen[at]) out.unshift(at);
  return out;
}
/** Seats and standing places. `via` is the spot in front, `h` the height of a lying body. */
export const YER = {
  sofa0: { x: -X + 0.62, z: WIN.z - 0.62, face: RY, via: "s0" }, sofa1: { x: -X + 0.62, z: WIN.z, face: RY, via: "s1" }, sofa2: { x: -X + 0.62, z: WIN.z + 0.62, face: RY, via: "s2" },
  uzan: { x: -X + 0.66, z: WIN.z + 0.86, face: 0, h: 0.56, via: "s2" }, berjer: { x: -0.74, z: 1.33, face: 3.05, via: "koltuk", front: [-0.72, 0.82] },
  masa0: { x: 1.35, z: 0.1, face: 0, via: "orta", front: [0.86, -0.3] }, masa1: { x: 0.52, z: 0.74, face: RY, via: "orta" }, masa2: { x: 2.16, z: 0.72, face: -RY, via: "sag", front: [2.42, 0.2] },
  calis: { x: -X + 0.98, z: 1.6, face: -RY, via: "sol" }, tel: { x: 0.1, z: -1.42, face: 2.7, via: "tv" }, spor: { x: 0.12, z: 1.4, face: 0.7, via: "on" }, supur: { x: 0.22, z: 0.3, face: 0.4, via: "orta" },
  yatak: { x: -0.74, z: -0.75, face: RY, h: 0.58, via: "orta", front: [-0.36, -0.06] }, kenar: { x: -1.06, z: -0.4, face: 0.1, via: "koltuk", front: [-1.04, 0.12] },
  ranza: { x: -X + 0.5, z: WIN.z + 0.84, face: 0, h: 0.62, via: "s2" }, ranza0: { x: -X + 1.07, z: WIN.z - 0.44, face: RY, via: "s0" }, ranza1: { x: -X + 1.07, z: WIN.z + 0.5, face: RY, via: "s2" },
  yer0: { x: -0.18, z: 0.42, face: -0.9, via: "orta" }, yer1: { x: -0.3, z: -0.95, face: 0.5, via: "tv" }, kapi: { x: 1.92, z: -1.5, face: 0.3, via: "kapi" }, esik: { x: 1.92, z: -2.6, face: 0, via: "kapi" }, pencere: { x: -1.2, z: -1.2, face: -2.2, via: "ust" },
};
/** Homes without a sofa: the same wish finds the bed or the bunk instead. */
const BASKA = {
  studio: { sofa0: "kenar", sofa1: "kenar", sofa2: "kenar", berjer: "kenar", uzan: "yatak", closed: ["s0", "s1", "s2", "ust"] },
  cell: { sofa0: "ranza0", sofa1: "ranza1", sofa2: "ranza1", berjer: "ranza1", uzan: "ranza", calis: "masa1", tel: "kapi", yer0: "ranza0", yer1: "ranza0", closed: [] },
};
BASKA.barrack = BASKA.cell;
const FOV = 30, KADRAJ = { at: [-0.05, 0.98, -0.25], h: 3.5, w: 5.9, yon: 0, egim: 0.36 };
const calendarX = (home) => (home === "studio" ? 0.82 : home === "barrack" ? 1.36 : -0.42);
/** What the player does for a decision: a place, a pose, and who joins. */
const IS = {
  dinlen: ["uzan", "uzan", 6], ekran: ["sofa1", "ekran", 6], cay: ["masa0", "cay", 7, true], calis: ["calis", "yaz", 7], telefon: ["tel", "telefon", 5.5], temizlik: ["supur", "supur", 6], spor: ["spor", "spor", 5.5], cocuk: ["yer1", "yer", 6], hesap: ["masa1", "yaz", 6], gazete: ["berjer", "gazete", 6],
};

export async function createOda({ host, three, still = false, quality = "auto", force = false, onLost = () => {}, onFrame = () => {}, onSade = () => {}, sade = 0 }) {
  const T = three || (await import(THREE_URL));
  const canvas = document.createElement("canvas");
  canvas.className = "oda-canvas"; canvas.setAttribute("aria-hidden", "true");
  const coarse = matchMedia("(pointer: coarse)").matches;
  const renderer = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "default", failIfMajorPerformanceCaveat: !force });
  host.prepend(canvas);
  const level = quality === "auto" ? (coarse || (navigator.hardwareConcurrency || 4) < 4 ? "medium" : "high") : quality;
  let ratioCap = QUALITY[level].ratio;
  const sinema = createSinema(T, renderer, { samples: QUALITY[level].samples }); renderer.info.autoReset = false;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(FOV, 1, 0.6, 60);
  const sun = new T.DirectionalLight(0xffffff, 4), fill = new T.DirectionalLight(0xdfe9ff, 0.8), sky = new T.HemisphereLight(0xffffff, 0x9b7b5e, 0.4), lamp = new T.PointLight(0xffc37a, 0, 7.5, 1.6), tube = new T.PointLight(0x9dbcff, 0, 3.2, 1.8), stove = new T.PointLight(0xff7a2e, 0, 2.6, 1.7), avize = new T.SpotLight(0xffc98a, 0, 9, 1.12, 0.85, 1.5);
  for (const [l, s, r] of [[sun, QUALITY[level].shadow, 3]]) { l.castShadow = true; l.shadow.mapSize.set(s, s); l.shadow.radius = r; l.shadow.bias = -0.0005; l.shadow.normalBias = 0.028; Object.assign(l.shadow.camera, { left: -5.4, right: 5.4, top: 5.4, bottom: -5.4, near: 1, far: 24 }); }
  avize.castShadow = true; avize.shadow.mapSize.set(QUALITY[level].shadow, QUALITY[level].shadow); avize.shadow.radius = 3; avize.shadow.bias = -0.0008; avize.shadow.normalBias = 0.03; avize.shadow.camera.near = 0.3; avize.shadow.camera.far = 6; avize.position.set(1.0, 2.86, 0.62); avize.target.position.set(0.75, 0, 0.4); fill.position.set(4.5, 8.5, 6.5); fill.target.position.set(0, 0.4, 0); sun.target.position.set(0.5, 0.2, -0.5);
  scene.add(sun, sun.target, fill, fill.target, sky, lamp, tube, stove, avize, avize.target);
  { // A soft studio around the model: light plaster above, warm wood below, one bright window.
    const studio = new T.Scene(), g = new T.SphereGeometry(10, 24, 16), P = g.attributes.position, c = new Float32Array(P.count * 3);
    for (let i = 0; i < P.count; i++) { const y = P.getY(i) / 10, k = Math.max(0, y) * 0.75 + 0.42, side = Math.max(0, -P.getX(i) / 10 - 0.45) * 1.6; c[i * 3] = k * 1.04 + side; c[i * 3 + 1] = k + side * 0.95; c[i * 3 + 2] = k * (y > 0 ? 1 : 0.82) + side * 0.8; }
    g.setAttribute("color", new T.BufferAttribute(c, 3)); studio.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
    const pm = new T.PMREMGenerator(renderer), yay = () => pm.fromScene(studio, 0.04);
    await prepare(renderer, () => yay().dispose());
    scene.environment = yay().texture; pm.dispose(); g.dispose();
  }

  // ---- surfaces, kept between rebuilds ----
  const textures = new Map();
  const tex = (key, make, repeat = null) => {
    if (textures.has(key)) return textures.get(key);
    const t = new T.CanvasTexture(make()); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...repeat); }
    textures.set(key, t); return t;
  };
  const std = (o) => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0, ...o });
  const quiet = (m, order, receive = true) => { m.userData.noCast = true; m.userData.noReceive = !receive; m.userData.order = order; return m; };
  const ORT = { double: { side: T.DoubleSide } };
  const M = {
    mat: std(), ahsap: std({ roughness: 0.5 }), kumas: std({ roughness: 0.96, ...ORT.double }), deri: std({ roughness: 0.45 }), cini: std({ roughness: 0.18 }), emaye: std({ roughness: 0.32 }), parlak: std({ roughness: 0.28 }),
    camsi: std({ roughness: 0.07, metalness: 0.25 }), camlamba: std({ roughness: 0.08, metalness: 0.25 }), camkirmizi: std({ roughness: 0.1, emissive: 0x5a0408, emissiveIntensity: 0.7 }), metal: std({ roughness: 0.3, metalness: 0.75 }), bakir: std({ roughness: 0.28, metalness: 0.7 }), yaprak: std({ roughness: 0.55, ...ORT.double }), ten: std({ roughness: 0.58 }),
    cam: quiet(new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, roughness: 0.06, depthWrite: false }), 4), camkapak: quiet(new T.MeshStandardMaterial({ color: 0xdfeaf0, transparent: true, opacity: 0.12, roughness: 0.04, depthWrite: false }), 4), cay: std({ roughness: 0.12, transparent: true, opacity: 0.92 }),
    isik: new T.MeshBasicMaterial({ vertexColors: true }), kor: new T.MeshBasicMaterial({ vertexColors: true }), ekran: new T.MeshBasicMaterial({ toneMapped: false }), telefonekran: new T.MeshBasicMaterial({ color: 0x7fb2d9 }), bilgisayar: new T.MeshBasicMaterial({ color: 0x4c86b8 }),
    abajur: std({ ...ORT.double, roughness: 0.9, emissive: 0xffc987, emissiveIntensity: 0.05 }), ayna: new T.MeshStandardMaterial({ color: 0xe8f0f2, metalness: 0.9, roughness: 0.08 }),
    dantel: quiet(std({ map: tex("dantel", () => D.dantel(), [1, 1]), transparent: true, ...ORT.double, depthWrite: false, roughness: 0.95 }), 3), orgu: std({ map: tex("orgu", yunOrgu, [1, 1]), ...ORT.double }),
    kitap: std({ map: tex("kitap", () => D.kitaplar(4)) }), tabak: std({ map: tex("tabak", ciniTabak), transparent: true, alphaTest: 0.4, roughness: 0.2 }), muSambaKare: std({ map: tex("kare", () => D.muSambaKare(0xb8322a, 0xf6f0e2), [1, 1]), roughness: 0.35 }), fayans: std({ map: tex("fayans", fayans, [1, 1]), roughness: 0.2 }), haber: std({ map: tex("haber", gazeteKagidi), ...ORT.double }), cerceve0: std({ map: tex("aile2", () => D.tablo("aile", 2)) }),
  };
  { const t = tex("tul", () => D.tul(), [2, 1]); M.tul = quiet(new T.MeshStandardMaterial({ map: t, transparent: true, ...ORT.double, depthWrite: false, roughness: 1, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.25 }), 3); }
  const insanM = { insan: insanMalzemesi(T), ten: M.ten, deri: M.deri, mat: M.mat, isik: M.isik, kumas: std({ roughness: 0.92 }), sac: std({ roughness: 0.55, ...ORT.double }), goz: std({ roughness: 0.12 }) };
  const windy = { value: 1 }, clock = { value: 0 };
  M.vitrin = new T.MeshStandardMaterial({ color: 0xffffff, map: tex("vitrin", vitrinCami), roughness: 0.25, emissive: 0xffd9a0, emissiveMap: tex("vitrin", vitrinCami), emissiveIntensity: 0.12 }); M.yanan = std({ roughness: 0.3, emissive: 0xffb45c, emissiveIntensity: 0 });
  M.perde = std({ roughness: 0.96, ...ORT.double });
  // The curtains share the breeze of the window: still at the rail, loose at the hem.
  for (const [m, reach] of [[M.tul, 0.05], [M.perde, 0.014]]) m.onBeforeCompile = (sh) => {
    sh.uniforms.uWind = windy; sh.uniforms.uTime = clock;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform float uWind, uTime;").replace("#include <begin_vertex>", `#include <begin_vertex>
      { float low = clamp((2.42 - position.y) / 2.1, 0.0, 1.0), w = sin(uTime * 0.9 + position.z * 2.1) * 0.6 + sin(uTime * 1.7 + position.z * 5.3) * 0.4; transformed.x += low * low * uWind * ${reach.toFixed(3)} * (0.55 + w); }`);
  };
  const manzara = createManzara(T);
  manzara.mesh.scale.set(3.5, 2.3, 1); manzara.mesh.position.set(-X - 0.8, WIN.y + 0.36, WIN.z - 0.24); manzara.mesh.rotation.y = RY;

  // Sunlight that hangs in the air: thin sheets from the window along the sun, and a little dust.
  const huzme = (() => {
    const N = 14, pos = [], at = [], idx = [];
    for (let i = 0; i < N; i++) for (const [t, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { pos.push(-X, WIN.y + y * WIN.h, WIN.z - WIN.w / 2 + 0.06 + ((i + 0.5) / N) * (WIN.w - 0.12)); at.push(t, y, i / N); }
    for (let i = 0; i < N; i++) { const k = i * 4; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("at", new T.BufferAttribute(new Float32Array(at), 3)); g.setIndex(idx);
    const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { dir: { value: [1, -0.5, 0] }, tone: { value: new T.Color(1, 1, 1) }, guc: { value: 0 }, time: clock },
      vertexShader: "attribute vec3 at; uniform vec3 dir; varying vec3 vAt; varying vec3 vP; void main() { vAt = at; vec3 p = position + dir * at.x * 4.4; vP = p; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }",
      fragmentShader: "uniform vec3 tone; uniform float guc, time; varying vec3 vAt; varying vec3 vP; void main() { float e = smoothstep(0.0, 0.12, vAt.y) * smoothstep(1.0, 0.88, vAt.y), l = pow(max(0.0, 1.0 - vAt.x), 1.35) * smoothstep(0.0, 0.05, vAt.x), n = 0.72 + 0.28 * sin(vP.x * 2.1 + vP.y * 3.7 + time * 0.12 + vAt.z * 5.0) * sin(vP.z * 2.9 - time * 0.09); gl_FragColor = vec4(tone * guc * e * l * n * step(0.0, vP.y), 1.0); }" }));
    m.frustumCulled = false; m.renderOrder = 6; return m;
  })();
  const toz = (() => {
    const n = 90, pos = new Float32Array(n * 3), k = new Float32Array(n); for (let i = 0; i < n; i++) { pos[i * 3] = -X + ((i * 0.6180339) % 1) * 4.2; pos[i * 3 + 1] = 0.25 + ((i * 0.7548776) % 1) * 2; pos[i * 3 + 2] = -1.5 + ((i * 0.5698402) % 1) * 3.4; k[i] = (i * 0.381966) % 1; }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("k", new T.BufferAttribute(k, 1));
    const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { time: clock, guc: { value: 0 }, px: { value: 1 }, tone: { value: new T.Color(1, 1, 1) } },
      vertexShader: "attribute float k; uniform float time, px; varying float a; void main() { vec3 p = position; p.x += sin(time * 0.11 + k * 40.0) * 0.22; p.y += sin(time * 0.07 + k * 71.0) * 0.25; p.z += cos(time * 0.09 + k * 23.0) * 0.22; a = 0.35 + 0.65 * abs(sin(time * 0.35 + k * 60.0)); vec4 q = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * q; gl_PointSize = px * (1.2 + k * 1.6); }",
      fragmentShader: "uniform float guc; uniform vec3 tone; varying float a; void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(tone * guc * a * smoothstep(0.5, 0.1, d), 1.0); }" }));
    m.frustumCulled = false; m.renderOrder = 7; return m;
  })();
  scene.add(huzme, toz);

  let room = null, roomKey = "", roomSet = false, saklanan = new Map(), moving = {}, desc = null, buildKey = "", light = isikAt(0), gunNow = 0, gunGoal = 0, sweep = null, people = new Map(), props = null, busy = null, lampAt = [0, 1.4, 0], tvAt = null, anchorsAt = {}, dead = false, paused = false, raf = 0, last = 0, awake = 0, sadelik = 0, frameMs = 0, tur = 0, yaw = 0, yawGoal = 0, tilt = 0, tiltGoal = 0, zoom = null, focus = { x: 0, y: 0, k: 0 }, pay = { l: 0, t: 0, r: 0, b: 0 }, mid = [0.5, 0.5], gok = null, wander = 14, box = { w: 1, h: 1 };
  const v = new T.Vector3();

  const golge = (key, boxes, w, h) => { if (textures.has(key)) return textures.get(key); const s = D.golge(boxes, w, h), q = new T.DataTexture(s.data, s.w, s.h); q.magFilter = q.minFilter = T.LinearFilter; q.channel = 1; q.needsUpdate = true; textures.set(key, q); return q; };
  const plane = (w, h) => { const g = new T.PlaneGeometry(w, h); g.setAttribute("uv1", g.attributes.uv.clone()); return g; };

  /** A floor or wall that runs on past the furniture, so the picture never ends at an edge; texture and corner shade keep the scale of the room. */
  const genis = (w, h, ew, eh, up) => { const q = new T.PlaneGeometry(w + ew, h + eh), P = q.attributes.position, uv = q.attributes.uv, u1 = new Float32Array(P.count * 2); for (let i = 0; i < P.count; i++) { P.setX(i, P.getX(i) + ew / 2); P.setY(i, P.getY(i) + (up ? eh / 2 : -eh / 2)); const a = P.getX(i) / w + 0.5, c = P.getY(i) / h + 0.5; uv.setXY(i, a, c); u1[i * 2] = a; u1[i * 2 + 1] = c; } q.setAttribute("uv1", new T.BufferAttribute(u1, 2)); return q; };
  const tavanM = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  function shell(g, b, p, d) {
    const cell = d.home === "cell" || d.home === "barrack";
    const f = (x, z, w, dd, s) => [(x + X) / W, 1 - (z + Z0) / Z, w / 2 / W, dd / 2 / Z, s];
    const seats = d.set ? [] : cell ? [f(-X + 0.5, WIN.z, 0.9, 2, 0.55)] : [f(-X + 0.5, WIN.z, 0.9, 2.1, 0.55), f(-0.8, -Z0 + 0.3, 1.2, 0.45, 0.5), f(0.6, -Z0 + 0.2, 1.1, 0.4, 0.55), f(-X + 0.34, 1.6, 0.6, 1.05, 0.45), f(1.35, 0.72, 0.95, 0.6, 0.28), f(-0.74, 1.33, 0.6, 0.6, 0.4)];
    const floorKind = cell ? "beton" : p.floor, tone = p.floorTone;
    const floorM = new T.MeshStandardMaterial({ map: tex(`zemin|${floorKind}|${tone}`, () => (mekanZemin[floorKind] ? mekanZemin[floorKind](tone) : cell ? D.duvar("duz", 0x9a988f, 0x9a988f, 3) : D.parquet(tone, { pattern: p.floor === "balik" ? "balik" : "duz", seed: 5 })), [W / 2.6, Z / 2.6]), roughness: p.floor === "balik" ? 0.4 : 0.58, aoMap: golge(`fg|${cell}|${Boolean(d.set)}`, [f(-X, 0, 0, Z, 0.5), f(0, -Z0, W, 0, 0.5), ...seats], 96, 80), aoMapIntensity: 1 });
    const floor = new T.Mesh(genis(W, Z, EX, EZ, false), floorM); floor.rotation.x = -RY; floor.receiveShadow = true; g.add(floor);
    const wall = cell ? (d.home === "cell" ? 0xb9c0b4 : 0xc3bf9f) : d.wall ?? p.wall, wall2 = cell ? (d.home === "cell" ? 0x7f8d84 : 0x8d9067) : p.wall2, paper = cell ? "yagli" : p.paper;
    const paint = (rx, ry) => tex(`duvar|${paper}|${wall}|${rx.toFixed(2)}`, () => D.duvar(paper === "cizgili" ? "cizgili" : "duz", wall, wall2), [rx, ry]);
    const backM = new T.MeshStandardMaterial({ map: paint(W / 1.6, H / 1.6), roughness: 0.94, aoMap: golge(`bg|${cell}|${Boolean(d.set)}`, [[0, 0.5, 0, 0.5, 0.42], [0.5, 0, 0.5, 0, 0.42], ...(cell || d.set ? [] : [[(-0.8 + X) / W, 0.16, 0.1, 0.16, 0.36], [(0.6 + X) / W, 0.34, 0.1, 0.34, 0.42], [(DOOR + X) / W, 0.38, 0.09, 0.38, 0.22]])], 96, 48) });
    if (d.set?.acik) { // Open air: the road runs on and the city stands at the end of the side street
      const road = new T.Mesh(plane(40, 40), new T.MeshStandardMaterial({ map: tex("yol", () => mekanZemin.asfalt(), [16, 16]), roughness: 0.95 })); road.rotation.x = -RY; road.position.set(0, -0.004, 6); road.receiveShadow = true; g.add(road);
      const view = manzara.mesh.clone(); view.position.set(-13, 3.4, -3); view.scale.set(17, 9.4, 1); g.add(view); floor.visible = false; return true;
    }
    const back = new T.Mesh(genis(W, H, EX, 0, true), backM); back.position.set(0, H / 2, -Z0); back.receiveShadow = true; g.add(back);
    // The left wall has a real hole: the sun comes in through the window.
    const s = new T.Shape(), q = new T.Path(), a = -WIN.z - WIN.w / 2;
    s.moveTo(-Z0 - EZ, 0); s.lineTo(Z0, 0); s.lineTo(Z0, H); s.lineTo(-Z0 - EZ, H); s.closePath();
    q.moveTo(a, WIN.y); q.lineTo(a, WIN.y + WIN.h); q.lineTo(a + WIN.w, WIN.y + WIN.h); q.lineTo(a + WIN.w, WIN.y); q.closePath(); s.holes.push(q);
    { const o = new T.Path(), k = -WIN2 - WIN.w / 2; o.moveTo(k, WIN.y); o.lineTo(k, WIN.y + WIN.h); o.lineTo(k + WIN.w, WIN.y + WIN.h); o.lineTo(k + WIN.w, WIN.y); o.closePath(); s.holes.push(o); }
    const lg = new T.ShapeGeometry(s), uv = lg.attributes.uv, u1 = new Float32Array(uv.count * 2);
    for (let i = 0; i < uv.count; i++) { u1[i * 2] = (uv.getX(i) + Z0) / Z; u1[i * 2 + 1] = uv.getY(i) / H; }
    lg.setAttribute("uv1", new T.BufferAttribute(u1, 2));
    const left = new T.Mesh(lg, new T.MeshStandardMaterial({ map: paint(1 / 1.6, 1 / 1.6), roughness: 0.94, aoMap: golge("lg", [[1, 0.5, 0, 0.5, 0.42], [0.5, 0, 0.5, 0, 0.42], [0.55, 0.12, 0.22, 0.14, 0.42]], 96, 48) }));
    left.rotation.y = RY; left.position.x = -X; left.receiveShadow = true; g.add(left);
    // Walls have a thickness for the light: the sun reaches the room through the windows only.
    const flat = (size, pos, c = 0xf4efe6) => b.box("mat", c, size, pos, { r: 0.004, shade: 0, jitter: 0 }), xw = -X - TH / 2 - 0.004, wa = Z0 + WIN.z - WIN.w / 2, wb = WIN2 - WIN.w / 2 - (WIN.z + WIN.w / 2), zb = WIN.z + WIN.w / 2 + wb / 2, we = Z0 + EZ - WIN2 - WIN.w / 2, ze = Z0 + EZ - we / 2, L0 = Z + EZ, zc = EZ / 2;
    flat([W + EX + TH * 2, H, TH], [EX / 2 - TH, 0, -Z0 - TH / 2 - 0.004]); flat([TH, WIN.y, L0], [xw, 0, zc]); flat([TH, H - WIN.y - WIN.h, L0], [xw, WIN.y + WIN.h, zc]);
    for (const [w, z] of [[wa, -Z0 + wa / 2], [wb, zb], [we, ze]]) flat([TH, WIN.h, w], [xw, WIN.y, z]);
    if (!cell) { flat([W + EX, 0.1, 0.022], [EX / 2, 0, -Z0 + 0.011], 0xf4f0e6); flat([0.022, 0.1, L0], [-X + 0.011, 0, zc], 0xf4f0e6); }
    { const top = new T.Mesh(new T.PlaneGeometry(W + EX + 1, L0 + 1), tavanM); top.rotation.x = RY; top.position.set(EX / 2 - 0.5, H, zc); top.castShadow = true; g.add(top); const wing = manzara.mesh.clone(); wing.position.z = WIN2 - 0.2; g.add(wing); }
    if (paper === "yagli") {
      const oil = 1.12, band = D.mix(wall2, 0x000000, 0.28), L = (w, h, z, y) => b.sheet("emaye", wall2, w, h, [-X + 0.006, y, z], { rot: [0, RY, 0] });
      b.sheet("emaye", wall2, W + EX, oil, [EX / 2, oil / 2, -Z0 + 0.006]); flat([W + EX, 0.02, 0.012], [EX / 2, oil - 0.01, -Z0 + 0.01], band);
      for (const [w, z] of [[wa, -Z0 + wa / 2], [wb, zb], [we, ze]]) { L(w, oil, z, oil / 2); flat([0.012, 0.02, w], [-X + 0.01, oil - 0.01, z], band); }
      for (const z of [WIN.z, WIN2]) L(WIN.w, WIN.y, z, WIN.y / 2);
    }
    return cell;
  }
  function pencere(b, p, d, cell) {
    b.at([-X, WIN.y, WIN.z], RY, () => {
      const { w, h } = WIN, c = 0xf4f1ea;
      for (const x of [-w / 2 + 0.03, 0, w / 2 - 0.03]) b.box("emaye", c, [0.06, h, 0.07], [x, 0, -0.05], { r: 0.01, shade: 0 });
      for (const y of [0, h - 0.06]) b.box("emaye", c, [w, 0.06, 0.07], [0, y, -0.05], { r: 0.01, shade: 0 });
      b.box("emaye", c, [w, 0.03, 0.05], [0, h * 0.68, -0.05], { r: 0.008, shade: 0 }); b.box("cini", 0xf2ede2, [w + 0.14, 0.035, 0.24], [0, -0.035, 0.05], { r: 0.01, shade: 0 });
      if (cell) { if (d.home === "cell") for (let i = -4; i <= 4; i++) b.bar("metal", 0x4b4f50, [[i * 0.2, 0, 0.0], [i * 0.2, h, 0.0]], 0.014); return; }
      b.bar("ahsap", E.wood(p.frame), [[-w / 2 - 0.32, h + 0.14, 0.13], [w / 2 + 0.32, h + 0.14, 0.13]], 0.02);
      for (const s of [-1, 1]) { b.ball("ahsap", E.wood(p.frame), 0.034, [s * (w / 2 + 0.34), h + 0.14, 0.13]); b.drape("perde", d.curtain ?? p.curtain, 0.48, h + 0.98, [s * (w / 2 + 0.1), h + 0.13, 0.14], { folds: 5, depth: 0.045, gather: 0.42 }); if (d.donem !== "20") b.drape("tul", 0xffffff, w * 0.42, h + 0.12, [s * (w * 0.27), h + 0.12, 0.09], { folds: 9, depth: 0.018 }); }
      E.saksi(b, [-0.5, 0, 0.06], d.donem === "80" ? "teneke" : "sardunya", 1, d.donem === "80" ? 0xd9b23c : 0xb4603c); E.saksi(b, [0.42, 0, 0.06], "sardunya", 0.9);
    });
  }
  const frameOf = (g, b, key, make, w, h, pos, turn, wood) => { M[key] ??= new T.MeshStandardMaterial({ roughness: 0.6 }); M[key].map = make(); M[key].needsUpdate = true; b.at(pos, turn, () => { b.box("ahsap", E.wood(wood), [w + 0.05, h + 0.05, 0.022], [0, -h / 2 - 0.025, 0.011], { r: 0.006 }); b.sheet(key, 0xffffff, w, h, [0, 0, 0.0235]); }); };

  /** The home stays in memory while a story plays somewhere else; the third room out is thrown away. */
  function sakla() {
    scene.remove(room); const cam = manzara.mesh.parent === room; manzara.mesh.removeFromParent();
    if (!roomSet && !desc.set) { at(room); return; } // the same home with new furniture
    saklanan.set(roomKey, { room, moving, lampAt, tvAt, anchorsAt, stove: stove.position.clone(), cam, ev: !roomSet });
    for (const [k, o] of saklanan) { if (saklanan.size <= 2) break; if (o.ev && [...saklanan.values()].filter((x) => x.ev).length === 1) continue; saklanan.delete(k); at(o.room); }
  }
  const at = (group) => group.traverse((o) => { if (o.isMesh) o.geometry.dispose(); });
  function kur(d) {
    if (room) sakla();
    const eski = saklanan.get(buildKey);
    if (eski) { saklanan.delete(buildKey); ({ room, moving, lampAt, tvAt, anchorsAt } = eski); stove.position.copy(eski.stove); if (eski.cam) room.add(manzara.mesh); scene.add(room); return; }
    const p = { ...DONEM[d.donem] }, g = (room = new T.Group()), b = new Yapi(T, 11), has = new Set(d.owned || []), rich = d.lifestyle || 0;
    moving = {};
    if (d.set) return kurMekan(g, b, p, d);
    const cell = shell(g, b, p, d);
    pencere(b, p, d, cell); g.add(manzara.mesh);
    anchorsAt = { takvim: [calendarX(d.home), 1.62, -Z0], pencere: [-X, 1.75, WIN.z], kapi: [DOOR, 1.25, -Z0 + 0.1] };
    const table = (y, w = 1.15) => { // whatever lies on the table: the week's paper, tea, bills
      E.cay(b, 0.2, y, 0.17); if (w > 1) E.cay(b, -0.28, y, -0.14);
      b.turn("cini", 0xf4efe6, [[0.001, 0], [0.055, 0], [0.08, 0.045], [0.076, 0.045], [0.048, 0.01]], [0.02, y, -0.06]); for (let i = 0; i < 6; i++) b.ball("mat", [0xc8332b, 0xe58a2b, 0x7f9a3c][i % 3], 0.032, [0.02 + Math.cos(i * 1.2) * 0.038, y + 0.04 + (i > 4 ? 0.028 : 0), -0.06 + Math.sin(i * 1.2) * 0.038], { w: 10, h: 7 });
      E.zarflar(b, [-0.24, y, 0.16], 1 + (d.bills || 0), d.icra); b.box("deri", 0x5a3826, [0.11, 0.02, 0.085], [0.36, y, -0.14], { r: 0.008, rot: [0, 0.5, 0] });
      if (d.year >= 1997) E.telefon(b, d.year >= 2009 ? "20" : "00", [0.38, y, 0.06]);
    };
    if (cell) {
      b.at([-X + 0.5, 0, WIN.z], RY, () => E.ranza(b, d.home === "cell" ? { colour: 0x77736a, frame: 0x58605c } : {}));
      if (d.home === "barrack") for (const x of [-0.7, 0.35]) b.at([x, 0, -Z0 + 0.24], 0, () => E.dolapMetal(b, {}));
      else { b.at([-0.9, 0, -Z0 + 0.3], 0, () => { b.box("mat", 0x8a8f8a, [0.9, 0.05, 0.42], [0, 0.72, 0], { r: 0.008 }); for (const x of [-0.4, 0.4]) b.box("mat", 0x7d827d, [0.05, 0.72, 0.4], [x, 0, 0], { r: 0.006 }); E.kitapYigini(b, [-0.25, 0.77, 0], 3); E.cay(b, 0.16, 0.77, 0.05); }); }
      b.at([1.35, 0, 0.72], 0, () => { E.masa(b, { frame: "mese" }); E.cay(b, 0.2, 0.752, 0.1); for (const [x, z, r] of [[0, -0.62, 0.05], [-0.83, 0.02, RY]]) b.at([x, 0, z], r, () => E.sandalye(b, { frame: "mese", style: "metal", seat: 0x5d6b62 })); });
      if (d.home === "barrack") b.at([2.2, 0, 1.5], 0.4, () => E.valiz(b, 0x55614a));
    } else {
      const small = d.home === "studio", shared = d.home === "shared";
      if (shared) { p.sofa = p.sofa === "klasik" || p.sofa === "divan" ? p.sofa : "kose"; p.cabinet = "raflik"; }
      if (d.home === "own" || rich >= 2) { p.cloth = d.donem === "10" ? 0x4f6b73 : p.cloth; }
      if (rich >= 3) { p.accent = 0xc9a24e; }
      if (small) b.at([-X + 1.08, 0, WIN.z - 0.55], 0, () => E.yatak(b, { colour: p.cloth === 0xe9e1d2 ? 0x8fa184 : p.cloth, accent: p.accent, frame: p.frame, double: d.couple }));
      else b.at([-X + 0.55, 0, WIN.z], RY, () => E.kanepe(b, { style: p.sofa, len: 2.1, colour: shared ? 0x7a6f5c : p.cloth, accent: p.accent, frame: p.frame }));
      if (p.heat === "soba") { b.at([-X + 0.56, 0, -Z0 + 0.56], 0.35, () => E.soba(b)); b.at([-X + 0.22, 0, -Z0 + 1.02], 0, () => E.komurluk(b), 0.8); stove.position.set(-X + 0.85, 0.6, -Z0 + 1.05); }
      else { b.at([-X + 0.02, 0, WIN.z], RY, () => E.petek(b, 1.5)); if (!small) b.at([-X + 0.32, 0, -Z0 + 0.34], 0, () => E.saksi(b, [0, 0, 0], d.donem === "20" ? "deve" : "kaucuk", 1.3, 0x8c5a3c)); stove.intensity = 0; }
      if ((d.donem === "00" || d.donem === "10" || d.donem === "20") && (rich >= 1 || d.home === "own")) b.at([DOOR - 0.02, 2.24, -Z0], 0, () => E.klima(b));
      // Television wall
      if (!shared || has.has("entertainment")) { let tv; b.at([small ? 0.2 : -0.8, 0, -Z0 + 0.36], 0, () => { tv = E.televizyon(b, { era: p.tv, frame: p.frame, own: has.has("entertainment") || rich >= 2 }); }); tvAt = [small ? 0.2 : -0.8, tv.screen[1], -Z0 + 0.36 + tv.screen[2]]; tube.position.set(tvAt[0], tvAt[1], tvAt[2] + 0.55); }
      else { tvAt = null; b.at([-0.95, 0, -Z0 + 0.18], 0, () => E.tuglaRaf(b)); b.at([-0.1, 0, -Z0 + 0.08], 0, () => E.baglama(b)); }
      let cab;
      b.at([small ? -1.98 : 0.6, 0, -Z0 + (small ? 0.28 : 0.23)], 0, () => { if (small) { E.mutfak(b, { frame: p.frame, era: d.donem }); cab = { shelf: 1.9 }; } else cab = p.cabinet === "vitrin" ? E.vitrin(b, { era: d.donem, frame: p.frame }) : E.raflik(b, { frame: p.frame, books: d.diploma ? 4 : 3 }); });
      if (small) b.at([-1.08, 0, -Z0 + 0.29], 0, () => E.buzdolabi(b, {}));
      anchorsAt.dolap = small ? [-1.08, 1.2, -Z0 + 0.6] : [0.6, cab.shelf - 0.15, -Z0 + 0.25];
      // Door, coat, slippers, shopping
      b.at([DOOR, 0, -Z0 + 0.05], 0, () => E.kapiKasasi(b, { frame: p.frame })); b.at([1.31, 0, -Z0], 0, () => E.askilik(b, { frame: p.frame, coat: d.coat ?? 0x3c4a5c, bag: d.studying ? "okul" : d.job ? "is" : "" }));
      const leaf = new Yapi(T, 7); E.kapiKanadi(leaf, { frame: p.frame }); moving.kapi = leaf.build(M); moving.kapi.position.set(DOOR - 0.44, 0, -Z0 + 0.05); g.add(moving.kapi);
      b.at([DOOR + 0.06, 0, -Z0 + 0.66], 0.2, () => E.terlik(b, p.slippers)); if (d.home !== "studio") b.at([DOOR - 0.24, 0, -Z0 + 0.56], -0.15, () => E.terlik(b, 0xb5432f)); b.at([2.42, 0, -Z0 + 0.36], 0, () => E.file(b)); anchorsAt.carsi = [2.42, 0.42, -Z0 + 0.36];
      // Table and chairs
      b.at([1.35, 0, 0.72], 0, () => { E.masa(b, { frame: p.tableFrame, cover: p.table }); table(p.table ? 0.758 : 0.752); for (const [x, z, r] of [[0, -0.62, 0.05], [-0.83, 0.02, RY + 0.08], ...(small ? [] : [[0.81, 0, -RY - 0.12]])]) b.at([x, 0, z], r, () => E.sandalye(b, { frame: p.tableFrame, style: p.chair[0], seat: shared && x < 0 ? 0x2f6f86 : p.chair[1] })); });
      anchorsAt.masa = [1.1, 0.86, 0.9];
      // Desk
      b.at([-X + 0.33, 0, 1.6], RY, () => E.calismaMasasi(b, { frame: p.frame, era: d.donem, computer: has.has("computer") ? (d.year < 2004 ? "kasa" : "dizustu") : "" })); b.at([-X + 0.96, 0, 1.6], -RY + 0.12, () => E.sandalye(b, { frame: p.tableFrame, style: p.chair[0], seat: p.chair[1] })); anchorsAt.calisma = [-X + 0.3, 0.95, 1.6];
      let head; b.at([-X + 0.36, 0, small ? 2.0 : 0.96], 0.6, () => { if (!small) head = E.lambader(b, { era: d.donem, shade: p.lampShade }); }); lampAt = small ? [-X + 0.55, 1.12, 1.28] : [-X + 0.36 + head[0] * 0.8, head[1], 0.96 + head[2]];
      if (!small && !shared) b.at([-0.74, 0, 1.33], 3.05, () => E.berjer(b, { style: p.sofa, colour: p.armchair, frame: p.frame }));
      if (shared) { b.at([-0.78, 0, 1.36], 0.5, () => E.camasirlik(b)); b.at([0.98, 0, 2.02], 0.06, () => E.bisiklet(b), has.has("bike") ? 1 : 0.001); }
      else if (has.has("bike")) b.at([d.baby ? 1.78 : 1.2, 0, 2.03], 0.05, () => E.bisiklet(b));
      if (p.coffee && !small) b.at([-0.85, 0, WIN.z], RY, () => { const y = E.sehpa(b, { style: p.coffee, frame: p.frame }); E.cay(b, -0.14, y, 0.05); E.cay(b, 0.15, y, -0.07); });
      if (d.baby) b.at(small ? [0.95, 0, 1.96] : shared ? [2.28, 0, 1.9] : [0.5, 0, 1.98], 0.08, () => E.besik(b)); if (d.kids) b.at([-0.28, 0, 0.5], 0.4, () => E.oyuncak(b));
      if (d.donem === "20" && (rich >= 1 || has.has("appliance"))) { const r = new Yapi(T, 2); E.robot(r); moving.robot = r.build(M); moving.robot.position.set(0.3, 0, 1.7); g.add(moving.robot); }
      if (d.boxes) b.at([1.9, 0, 1.75], -0.3, () => E.koliler(b));
      if (has.has("appliance") && !small) b.at([0.72, (cab.shelf || 1.9) - 0.03, -Z0 + 0.24], 0.12, () => { b.box("mat", 0xc89f6b, [0.4, 0.27, 0.3], [0, 0, 0], { r: 0.008 }); b.box("mat", 0x2b5f8a, [0.402, 0.12, 0.004], [0, 0.07, 0.15], { r: 0.001 }); b.box("mat", 0xe6d3ad, [0.05, 0.004, 0.302], [0, 0.27, 0], { r: 0.001 }); }); // the box of the new mixer stays on top of the cabinet
      // Rug
      const rug = `hali|${d.donem}`; M.rug ??= new T.MeshStandardMaterial({ roughness: 1 }); M.rug.map = tex(rug, () => (p.rug === "kilim" ? D.kilim(p.rugTones) : p.rug === "hali" ? D.hali(p.rugTones) : D.duzHali(...p.rugTones))); M.rug.needsUpdate = true;
      const rx = small ? 0.2 : -0.52, rz = small ? 0.35 : WIN.z + 0.05; b.box("kumas", p.rugTones[0], [2.36, 0.014, 1.76], [rx, 0.001, rz], { r: 0.004, shade: 0 }); b.sheet("rug", 0xffffff, 2.36, 1.76, [rx, 0.0165, rz], { rot: [-RY, 0, 0] });
      // Walls: what a family hangs up
      const w0 = p.frame;
      if (d.donem === "80") { M.geyik ??= new T.MeshStandardMaterial({ roughness: 1, map: tex("geyik", () => D.tablo("geyik")) }); if (!small) b.sheet("geyik", 0xffffff, 1.14, 0.78, [-1.24, 1.92, -Z0 + 0.012]); }
      else if (shared) { for (let i = 0; i < 2; i++) { const k = `poster${i}`; M[k] ??= new T.MeshStandardMaterial({ roughness: 0.8, map: tex(k, () => D.tablo("poster", i + 1)) }); b.sheet(k, 0xffffff, 0.44, 0.6, [-1.62 + i * 0.56, 1.7 + i * 0.05, -Z0 + 0.01], { rot: [0, 0, i ? -0.03 : 0.02] }); } }
      else frameOf(g, b, "resim", () => tex(d.donem === "20" ? "soyut" : "gemi", () => D.tablo(d.donem === "20" ? "soyut" : "gemi")), 0.66, 0.48, [small ? 0.12 : -1.1, 1.88, -Z0], 0, w0);
      if (!small) { frameOf(g, b, "aile0", () => tex("aile2", () => D.tablo("aile", 2)), 0.24, 0.31, [-X, 1.74, 1.24], RY, w0); frameOf(g, b, "aile1", () => tex(`aile${d.married ? 0 : 1}`, () => D.tablo("aile", d.married ? 0 : 1)), 0.28, 0.22, [-X, 1.66, 1.58], RY, w0); }
      anchorsAt.foto = [-X, 1.78, 1.4];
      if (d.diploma) frameOf(g, b, "diploma", () => tex("diploma", diplomaKagidi), 0.3, 0.22, [-X, 1.32, 1.86], RY, w0);
      let face; b.at([-X, 1.56, small ? 1.25 : 2.0], RY, () => { face = E.saat(b, { era: d.donem, frame: p.frame }); }); moving.saat = hands(face); moving.saat.position.set(-X + face.at[2] + 0.006, 1.56 + face.at[1], small ? 1.25 : 2.0); moving.saat.rotation.y = RY; g.add(moving.saat);
      if (d.year < 1996 || (d.home === "family" && d.year < 2006)) { b.at([0.18, 0, -Z0 + 0.22], 0, () => { b.box("ahsap", E.wood(p.frame), [0.3, 0.03, 0.26], [-0.3, 0.7, 0], { r: 0.006 }); for (const x of [-0.42, -0.18]) b.bar("ahsap", E.wood(p.frame), [[x, 0, 0.09], [x, 0.7, 0.08]], 0.012); E.telefon(b, d.donem === "80" ? "80" : "90", [-0.3, 0.73, 0]); }); }
      anchorsAt.telefon = d.year < 1996 ? [-0.12, 0.92, -Z0 + 0.25] : [1.72, 0.84, 0.8];
    }
    // The tear-off calendar, the same leaf the page shows
    M.takvim ??= new T.MeshStandardMaterial({ roughness: 0.9 });
    b.at([calendarX(d.home), 1.84, -Z0], 0, () => { b.box("mat", 0x8f1015, [0.35, 0.47, 0.014], [0, -0.415, 0.007], { r: 0.005 }); b.sheet("takvim", 0xffffff, 0.31, 0.405, [0, -0.2, 0.022]); });
    if (d.cat) { const c = new Yapi(T, 4); E.kedi(c, d.cat); moving.kedi = c.build(M); moving.kedi.position.set(d.donem === "80" ? -X + 1.12 : -1.9, d.donem === "80" ? 0 : WIN.y, d.donem === "80" ? -Z0 + 0.98 : WIN.z + 0.02); if (d.donem !== "80") { moving.kedi.position.set(-X + 0.06, WIN.y, WIN.z - 0.02); moving.kedi.rotation.y = RY; } else moving.kedi.rotation.y = 0.9; moving.kedi.scale.setScalar(0.92); g.add(moving.kedi); }
    g.add(b.build(M)); scene.add(g);
  }
  /** One of the other places: its own walls, its own props, two people who talk. */
  function kurMekan(g, b, p, d) {
    const set = d.set, own = { ...p, ...set.renk };
    shell(g, b, own, d);
    if (!set.acik) { pencere(b, own, { ...d, home: "set" }, true); g.add(manzara.mesh); }
    set.kur(b, {
      levha: d.levha || "", arac: d.arac || null,
      kagit: (key, make) => { const name = `m-${key}`; M[name] ??= new T.MeshStandardMaterial({ roughness: 0.8, map: tex(name, make) }); return name; },
      zemin: (key, make, w, z, x, y, zz, rep) => { const m = new T.Mesh(plane(w, z), new T.MeshStandardMaterial({ map: tex(`z-${key}`, make, rep), roughness: 0.92 })); m.rotation.x = -RY; m.position.set(x, y + 0.002, zz); m.receiveShadow = true; g.add(m); },
    });
    lampAt = set.acik ? [-0.2, 0.72, -1.62] : [0.4, 2.0, 0.4]; tvAt = null; stove.intensity = 0; anchorsAt = { orta: [set.bak[0], set.bak[1], set.bak[2]] };
    g.add(b.build(M)); scene.add(g);
  }
  function hands({ r }) {
    const g = new T.Group(), dark = M.parlak, b = new Yapi(T, 1), c = new Yapi(T, 1);
    b.box("parlak", 0x1f1b19, [0.008, r * 0.86, 0.004], [0, -0.01, 0.003], { r: 0.002, shade: 0 }); c.box("parlak", 0x1f1b19, [0.011, r * 0.58, 0.004], [0, -0.01, 0], { r: 0.002, shade: 0 });
    g.userData.long = b.build({ parlak: dark }); g.userData.short = c.build({ parlak: dark }); g.add(g.userData.long, g.userData.short);
    return g;
  }
  // Things people hold
  function hold() {
    const one = (draw) => () => { const b = new Yapi(T, 9); draw(b); return b.build(M); };
    return { make: {
      cay: one((b) => b.at([0, -0.285, 0.05], [2.3, 0, 0], () => E.cay(b, 0, 0, 0))), ahize: one((b) => { b.bar("parlak", desc?.year >= 2008 ? 0x17181b : 0xe5e0d4, [[0, -0.24, 0.02], [0, -0.2, 0.05], [0, -0.32, 0.05]], 0.016); }),
      telefon: one((b) => { b.box("parlak", 0x17181b, [0.075, 0.14, 0.012], [0, 0.12, 0.27], { r: 0.008, rot: [-0.7, 0, 0] }); b.sheet("telefonekran", 0xffffff, 0.064, 0.125, [0, 0.195, 0.264], { rot: [Math.PI - 0.7, 0, 0] }); }),
      gazete: one((b) => { for (const s of [-1, 1]) b.sheet("haber", 0xffffff, 0.27, 0.36, [s * 0.125, 0.3, 0.36], { rot: [-0.25, s * 0.32, 0], uv: s < 0 ? [0, 0, 0.5, 1] : [0.5, 0, 1, 1] }); }),
      orgu: one((b) => { b.box("orgu", 0xffffff, [0.2, 0.18, 0.016], [0, 0.02, 0.27], { r: 0.006, rot: [-0.5, 0, 0] }); for (const s of [-1, 1]) b.bar("metal", 0xd6dadd, [[s * 0.02, 0.17, 0.27], [s * 0.15, 0.24, 0.24]], 0.0036, { sides: 5 }); b.ball("kumas", 0xc8332b, 0.045, [0.2, -0.02, 0.2]); }),
      supurge: one((b) => { b.bar("ahsap", 0xc39a66, [[0.06, 0.32, 0.22], [0.02, -0.5, 0.52]], 0.012); b.box("kumas", 0xd9b36a, [0.24, 0.16, 0.06], [0.02, -0.66, 0.54], { r: 0.02, rot: [-0.3, 0, 0], shade: 0.2 }); }),
    } };
  }

  // ---- people ----
  const taken = () => new Set([...people.values()].map((p) => p.at));
  const place = (key) => BASKA[desc?.home]?.[key] || key;
  function seat(p, want, pose, snap) {
    const mark = desc?.set?.[want] || (typeof want === "string" ? null : want), key = mark ? "ozel" : place(want), s = mark || YER[key]; if (!s) return;
    pose = pose || s.pose || "ayakta";
    p.at = key; p.pose = pose;
    if (snap || still) { p.fig.place(s.x, s.z, s.face, s.h || 0); p.fig.set(pose, true); return; }
    const route = yol(p.spot || "kapi", s.via, BASKA[desc?.home]?.closed).map((k) => SPOT[k]); if (s.front) route.push(s.front);
    p.spot = s.via;
    p.fig.set("ayakta"); p.fig.walk(p.away ? route : [...(p.front ? [p.front] : []), ...route, [s.x, s.z]], () => { p.fig.settle(s.x, s.z, s.face, s.h || 0); p.fig.set(pose); });
    p.front = s.front || null;
  }
  function insanlar(list, snap) {
    const keep = new Set(list.map((x) => x.id));
    for (const [id, p] of people) if (!keep.has(id) || JSON.stringify(list.find((x) => x.id === id).look) !== p.key) { p.fig.root.removeFromParent(); p.fig.dispose(); people.delete(id); }
    props ??= hold();
    for (const x of list) {
      let p = people.get(x.id);
      if (!p) { p = { id: x.id, key: JSON.stringify(x.look), fig: createInsan(T, insanM, x.look, props), at: "", pose: "", spot: typeof x.at === "string" ? YER[place(x.at)]?.via : undefined }; people.set(x.id, p); scene.add(p.fig.root); seat(p, x.at, x.pose, true); }
      else if (snap || ((JSON.stringify(p.home) !== JSON.stringify(x.at) || p.homePose !== x.pose) && busy?.id !== x.id)) { p.fig.root.visible = true; seat(p, x.at, x.pose, snap); }
      p.home = x.at; p.homePose = x.pose;
    }
  }
  /** Plays a decision; resolves when the figure is back at its place. */
  function play(kind, id = "sen") {
    const p = people.get(id); if (!p || still || dead) return Promise.resolve();
    const mine = (busy = { id, kind }); awake = performance.now(); wake();
    const over = () => mine !== busy || dead, after = (s) => new Promise((r) => { mine.timer = clock.value + s; mine.next = r; });
    const home = () => { if (over()) return; busy = null; seat(p, p.home, p.homePose); };
    if (kind === "disari") {
      seat(p, "kapi", "ayakta");
      return new Promise((r) => { mine.arrive = r; }).then(() => { if (over()) return; moving.open = 1; return after(0.45); }).then(() => { if (over()) return; p.fig.walk([[DOOR, -Z0 - 0.35]], () => { p.fig.root.visible = false; moving.open = 0; }); return after(3.4); })
        .then(() => { p.fig.root.visible = true; if (over()) { return; } moving.open = 1; p.fig.walk([[DOOR, -1.5]], () => { moving.open = 0; home(); }); return after(1); });
    }
    const [at, pose, sec, others] = IS[kind] || IS.ekran;
    seat(p, at, pose);
    if (others) for (const q of people.values()) if (q !== p && q.fig.look.boy !== "bebek" && q.fig.look.boy !== "cocuk") { const free = ["masa1", "masa2"].find((k) => !taken().has(k)); if (free) { seat(q, free, "cay"); q.guest = clock.value + sec + 4; } }
    return after(sec + 2.5).then(home);
  }

  // ---- portraits: the same people, sitting for a picture ----
  const atolyeler = {};
  /** `look.tam` asks for the whole figure instead of the face. Resolves to the address of the finished picture. */
  async function yuz(look) {
    if (dead) return "";
    const tam = Boolean(look.tam), [w, h] = tam ? [420, 640] : [208, 224]; let atolye = atolyeler[tam ? "boy" : "yuz"];
    if (!atolye) {
      const s = new T.Scene(), cam = new T.PerspectiveCamera(17, w / h, 0.3, 12), key = new T.DirectionalLight(0xffe2bd, 3.1), rim = new T.DirectionalLight(0xffb866, 5.2), cool = new T.DirectionalLight(0x86b4e6, 1.1), soft = new T.HemisphereLight(0xdfeaff, 0x6a5040, 0.62);
      key.position.set(-1.5, 1.6, 2.2); rim.position.set(2.0, 1.3, -1.7); cool.position.set(2.4, 0.2, 1.4); s.add(key, rim, cool, soft); s.environment = scene.environment; s.environmentIntensity = 0.3; s.background = new T.Color(0x3a5160);
      const film = createSinema(T, renderer, { samples: 4 }), out = new T.WebGLRenderTarget(w, h, { depthBuffer: false }); film.size(w, h);
      Object.assign(film.U.pos, { value: 1.16 }); film.U.bloom.value = 0.22; film.U.vig.value = 0.42; film.U.grain.value = 0; film.U.focus.value = [0.5, 0.5, 0.2, 0.2];
      if (tam) { // the whole figure stands on a pool of light
        s.background = new T.Color(0x141c21); film.U.vig.value = 0.2; film.U.pos.value = 1.05;
        const g = new T.CircleGeometry(0.9, 48), n = g.attributes.position.count, c = new Float32Array(n * 3), A = new T.Color(0x6a5c4a), B = s.background; for (let i = 0; i < n; i++) { const q = i ? B : A; c.set([q.r, q.g, q.b], i * 3); } g.setAttribute("color", new T.BufferAttribute(c, 3)); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true })); m.rotation.x = -RY; m.position.y = -0.002; s.add(m);
        const g2 = new T.CircleGeometry(0.3, 40), c2 = new Float32Array(g2.attributes.position.count * 4).fill(0); c2[3] = 0.62; g2.setAttribute("color", new T.BufferAttribute(c2, 4)); const m2 = new T.Mesh(g2, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false })); m2.rotation.x = -RY; m2.scale.set(1.15, 0.7, 1); m2.position.y = 0.001; s.add(m2);
      }
      atolye = atolyeler[tam ? "boy" : "yuz"] = { s, cam, film, out, w, h };
    }
    const { s, cam, film, out } = atolye, f = createInsan(T, insanM, look, {}), k = f.scale;
    f.place(0, 0, tam ? -0.42 : -0.32, 0); f.set(tam && look.boy !== "bebek" && look.boy !== "cocuk" ? "bel" : "ayakta", true); s.add(f.root); f.root.updateMatrixWorld(true); f.headAt(v);
    const big = look.boy === "bebek" ? 1.5 : look.boy === "cocuk" ? 1.3 : look.boy === "ergen" ? 1.1 : 1, y = v.y - (0.34 - 0.15 * big) * k, d = 1.52 * k * big; cam.position.set(0.02, y + 0.04, d); cam.lookAt(0, y - 0.035 * k * big, 0); if (tam) { cam.position.set(0, 1.02 * k, 6.35 * k); cam.lookAt(0, 0.79 * k, 0); } cam.updateMatrixWorld();
    const cek = () => { const shadow = renderer.shadowMap.needsUpdate; renderer.shadowMap.needsUpdate = false; film.draw(s, cam, out); renderer.setRenderTarget(null); renderer.shadowMap.needsUpdate = shadow; };
    const px = new Uint8Array(atolye.w * atolye.h * 4), tamam = await prepare(renderer, cek, { root: s, covered: true, cancelled: () => dead });
    // The picture is read when the graphics card has it ready; asking at once would hold the page.
    if (tamam) { cek(); await renderer.readRenderTargetPixelsAsync(out, 0, 0, atolye.w, atolye.h, px); }
    s.remove(f.root); f.dispose(); if (!tamam || dead) return "";
    const c = document.createElement("canvas"); c.width = atolye.w; c.height = atolye.h; const g = c.getContext("2d"), im = g.createImageData(atolye.w, atolye.h), row = atolye.w * 4; for (let i = 0; i < atolye.h; i++) im.data.set(px.subarray((atolye.h - 1 - i) * row, (atolye.h - i) * row), i * row); g.putImageData(im, 0, 0);
    const dosya = await new Promise((done) => c.toBlob(done, "image/webp", 0.9));
    return dosya ? URL.createObjectURL(dosya) : "";
  }

  // ---- light and frame ----
  function applyLight(g) {
    light = isikAt(g, { grey: desc?.weather === "acik" ? 0 : desc?.weather === "bulut" ? 0.55 : 0.8, winter: mevsimOf(desc?.month || 1) === "kis" ? 1 : 0 });
    sun.color.set(light.sun); sun.intensity = light.si * (desc?.set?.acik ? 0.66 : 1); sun.position.set(...light.at); sky.color.set(light.sky); sky.groundColor.set(light.up); sky.intensity = light.ki; scene.environmentIntensity = light.en;
    const disari = Boolean(desc?.set?.acik); avize.intensity = disari ? light.night * 46 : light.avize; // outside the same light is the street lamp
    avize.position.set(...(disari ? [1.9, 3.3, 1.5] : [1.0, 2.86, 0.62])); avize.target.position.set(...(disari ? [0.1, 0.8, -1.15] : [0.75, 0, 0.4])); avize.target.updateMatrixWorld(); scene.background = (gok ??= new T.Color()).copy(manzara.U.uLow.value).multiplyScalar(0.9 - light.night * 0.84); fill.intensity = light.fi * (desc?.set?.acik ? 1.6 : 1); avize.color.set(light.avizeRenk); lamp.intensity = light.lamp * (disari ? 0.6 : 1); lamp.position.set(...lampAt); M.abajur.emissiveIntensity = 0.06 + light.lamp * 0.16; M.vitrin.emissiveIntensity = 0.12 + light.night * 1.15; M.yanan.emissiveIntensity = light.night * 0.95; manzara.light(light);
    { const clear = desc?.weather === "acik" ? 1 : 0.12, ic = desc && !desc.set?.acik ? 1 : 0, [x, y, z] = light.at, q = sun.target.position, l = Math.hypot(q.x - x, q.y - y, q.z - z); huzme.material.uniforms.dir.value = [(q.x - x) / l, (q.y - y) / l, (q.z - z) / l]; huzme.material.uniforms.tone.value.set(light.sun); huzme.material.uniforms.guc.value = light.si * 0.0028 * clear * ic * (1 - light.night); toz.material.uniforms.tone.value.set(light.sun); toz.material.uniforms.guc.value = (0.1 + light.si * 0.03 * clear) * ic * (1 - light.night * 0.6); huzme.visible = toz.visible = ic > 0; } M.tul.emissiveIntensity = 0.26 * (1 - light.night * 0.9);
    shadowsDirty = true;
  }
  let shadowsDirty = true;
  renderer.shadowMap.autoUpdate = false;
  function aim() {
    // A lens at the height of a standing person's raised arm, looking across the room to the window corner.
    // `pay` is what the page lays over the picture; the room is framed in what stays free.
    const vw = Math.max(80, box.w - pay.l - pay.r), vh = Math.max(80, box.h - pay.t - pay.b), a = vw / vh, wide = Math.min(1, a / 1.15), k = zoom ? zoom.k : 0, half = Math.tan((FOV * Math.PI) / 360), need = Math.max(KADRAJ.h, (KADRAJ.w - (1 - wide) * 1.5) / a) * (box.h / vh), ox = (pay.l - pay.r) / 2 + focus.x * box.w * 0.5, oy = (pay.t - pay.b) / 2 + focus.y * box.h * 0.5, dist = (need / 2 / half) * (1 - 0.5 * k);
    const dir = Math.PI / 4 + KADRAJ.yon + yaw, e = KADRAJ.egim + tilt + 0.02 * k, near = Math.min(1, k * 1.05), to = (from, i) => from + (zoom ? (zoom.at[i] - from) * near : 0), cx = to(KADRAJ.at[0], 0), cy = to(KADRAJ.at[1], 1), cz = to(KADRAJ.at[2], 2);
    camera.position.set(cx + Math.sin(dir) * Math.cos(e) * dist, cy + Math.sin(e) * dist, cz + Math.cos(dir) * Math.cos(e) * dist); camera.lookAt(cx, cy, cz);
    camera.setViewOffset(box.w, box.h, -ox, -oy, box.w, box.h); mid = [0.5 + ox / box.w, 0.5 + oy / box.h]; camera.updateMatrixWorld();
  }
  /** Moves the room on by `dt` seconds without drawing it. */
  function tick(dt) {
    clock.value += dt;
    const t = clock.value, ease = still ? 1 : 1 - Math.exp(-dt * 3.2);
    if (sweep) { sweep.t += dt / sweep.len; const q = Math.min(1, sweep.t), turns = 3; gunNow = q < 1 ? 0.5 - 0.5 * Math.cos(q * turns * Math.PI * 2) * (1 - q * 0.0) : gunGoal; applyLight(q < 1 ? gunNow * 0.94 : gunGoal); if (q >= 1) { gunNow = gunGoal; const { done } = sweep; sweep = null; done(); } }
    else if (Math.abs(gunGoal - gunNow) > 0.0008) { gunNow += (gunGoal - gunNow) * (still ? 1 : 1 - Math.exp(-dt * 1.7)); applyLight(gunNow); }
    yaw += (yawGoal - yaw) * ease; tilt += (tiltGoal - tilt) * ease; if (zoom) { zoom.k += (zoom.goal - zoom.k) * ease; if (!zoom.goal && zoom.k < 0.004) zoom = null; }
    // The people and the small things that never stand still
    for (const p of people.values()) { p.fig.step(dt); if (p.guest && t > p.guest && !p.fig.walking) { p.guest = 0; seat(p, p.home, p.homePose); } }
    if (busy) { const p = people.get(busy.id); if (busy.arrive && p && !p.fig.walking) { const f = busy.arrive; busy.arrive = null; f(); } if (busy.timer && t > busy.timer) { const f = busy.next; busy.timer = 0; f?.(); } }
    if (!still && !desc.set && !desc.bak && (wander -= dt) < 0) { wander = 16 + Math.random() * 18; const idle = [...people.values()].filter((p) => p.id !== "sen" && !p.guest && !p.fig.walking && !["bebek"].includes(p.fig.look.boy)); const p = idle[Math.floor(Math.random() * idle.length)], used = taken(); const cell = desc.home === "cell" || desc.home === "barrack", free = (cell ? [["ranza0", "otur"], ["masa1", "cay"], ["masa2", "otur"], ["pencere", "ayakta"]] : [["berjer", "gazete"], ["sofa0", "orgu"], ["sofa2", "ekran"], ["masa2", "cay"], ["masa1", "cay"], ["pencere", "ayakta"]]).filter(([k]) => !used.has(place(k)) && !(k === "berjer" && !desc.armchair) && !(k === "masa2" && desc.home === "studio")); if (p && free.length) { const [k, pose] = free[Math.floor(Math.random() * free.length)]; seat(p, k, pose); p.guest = t + 14 + Math.random() * 14; } }
    if (moving.kapi) moving.kapi.rotation.y += ((moving.open ? 1.35 : 0) - moving.kapi.rotation.y) * (1 - Math.exp(-dt * 6));
    if (moving.saat) { const spin = sweep ? sweep.t * 6 * Math.PI * 2 : 0, h = 9 + gunNow * 12; moving.saat.userData.short.rotation.z = -(h / 12) * Math.PI * 2 - spin; moving.saat.userData.long.rotation.z = -((h * 60 + t) % 60) / 60 * Math.PI * 2 - spin * 12; }
    if (moving.robot) { const a = t * 0.11; moving.robot.position.set(0.42 + Math.sin(a) * 0.34, 0, 1.72 + Math.sin(a * 2.3) * 0.2); moving.robot.rotation.y = a * 3; }
    if (moving.kedi) moving.kedi.children.forEach((c) => { c.rotation.z = Math.sin(t * 0.9) * 0.02; });
    if (tvAt) { const on = desc.tv !== false; M.ekran.color.setScalar(on ? 0.94 + 0.06 * Math.sin(t * 11) * Math.sin(t * 3.7) : 0.06); tube.intensity = on ? (0.25 + light.night * 1.5) * (0.85 + 0.15 * Math.sin(t * 7.3) * Math.sin(t * 2.9)) : 0; } else tube.intensity = 0;
    const cold = desc.donem === "80" && !desc.set && !["cell", "barrack"].includes(desc.home) && (mevsimOf(desc.month) === "kis" || desc.month >= 11 || desc.month === 3); M.kor.color.setHex(cold ? 0xffffff : 0x2a1a14); stove.intensity = cold ? 1.5 + Math.sin(t * 9) * 0.18 + Math.sin(t * 5.3) * 0.2 : 0;
    manzara.U.uTime.value = t + 20; windy.value = desc.weather === "acik" ? 1 : 1.7;
  }
  function paint() {
    aim();
    renderer.info.reset();
    tur += 1; if (shadowsDirty || (!still && (sadelik < 3 || tur % 3 === 0))) { renderer.shadowMap.needsUpdate = true; shadowsDirty = false; }
    const u = sinema.U, k = light.night; u.time.value = clock.value; u.pos.value = 1.22 - k * 0.04; u.bloom.value = 0.36 + k * 0.34; u.grain.value = 0.022; u.vig.value = 0.5 + k * 0.22;
    { const vw = Math.max(80, box.w - pay.l - pay.r) / box.w, vh = Math.max(80, box.h - pay.t - pay.b) / box.h; u.focus.value = [mid[0], 1 - mid[1], 1.18 / Math.max(vw, 0.3), 1.12 / Math.max(vh, 0.3)]; }
    sinema.draw(scene, camera);
    onFrame();
  }
  // A picture with new shaders is prepared while the last one stays on the page (or the still one, before the first).
  let hazir = false, gorundu = false, hazirlik = 0, ilk;
  const ilkKare = new Promise((done) => { ilk = done; });
  async function hazirla() {
    if (!room || box.w < 4) return;
    if (hazir) { dryRun(renderer, paint, scene); shadowsDirty = true; if (!isWaiting(renderer)) return; }
    const no = ++hazirlik; hazir = false;
    if (!(await prepare(renderer, paint, { root: scene, covered: !gorundu, cancelled: () => dead || no !== hazirlik }))) return;
    hazir = gorundu = shadowsDirty = true; frames = Math.min(frames, -4); awake = performance.now(); ilk(); wake();
  }
  function draw(dt) { if (!room || box.w < 4 || !hazir) return; const t0 = performance.now(); tick(dt); paint(); frameMs += (performance.now() - t0 - frameMs) * 0.1; }
  function step(now) {
    raf = 0;
    if (dead || paused) return;
    const lively = sweep || busy || now - awake < 1600 || Math.abs(yawGoal - yaw) > 0.002 || (zoom && Math.abs(zoom.goal - zoom.k) > 0.01), gap = now - last;
    if (!lively && coarse && now - awake > 90000) return; // a phone left alone rests until the next touch
    if (!lively && gap < 31) { raf = requestAnimationFrame(step); return; }
    const dt = Math.min(0.06, Math.max(0.001, gap / 1000 || 0.016)); last = now;
    draw(dt); measure(gap / 1000, lively); if (dead) return;
    raf = requestAnimationFrame(step);
  }
  // A device that cannot keep up is asked for less, one step at a time: fewer dots, a lighter lens,
  // no lamp shadow. If that is not enough either, the page takes the still picture.
  let frames = -8, since = 0, slow = 0; // the first pictures only warm up
  function sadelestir() {
    sadelik += 1;
    if (sadelik === 1) ratioCap = Math.min(ratioCap, 1.15);
    else if (sadelik === 2) sinema.hafif(true);
    else if (sadelik === 3) { ratioCap = Math.min(ratioCap, 0.85); avize.castShadow = false; }
    else { if (force) sadelik = 3; else onLost("slow"); return; }
    resize(); hazirla(); since = 0; frames = -4; onSade(sadelik);
  }
  function measure(gap, lively) {
    if (quality !== "auto" || still || !lively || gap > 1.5) return;
    if (++frames <= 0) return;
    since += gap; if (frames < 24 && since < 1.2) return;
    const average = since / frames; frames = 0; since = 0; slow = average > 0.12 ? 2 : average > 1 / 28 ? slow + 1 : Math.max(0, slow - 1);
    if (slow >= 2) { slow = 0; sadelestir(); }
  }
  const wake = () => { if (still) { draw(0.016); return; } if (!raf && !dead && !paused) { last = performance.now(); raf = requestAnimationFrame(step); } };
  function resize() {
    const r = host.getBoundingClientRect(); box.w = Math.max(1, Math.round(r.width)); box.h = Math.max(1, Math.round(r.height));
    renderer.setPixelRatio(Math.min(ratioCap, devicePixelRatio || 1)); renderer.setSize(box.w, box.h, false); sinema.size(canvas.width, canvas.height); toz.material.uniforms.px.value = renderer.getPixelRatio() * Math.max(1, box.h / 520); camera.aspect = box.w / box.h; camera.updateProjectionMatrix(); shadowsDirty = true; awake = performance.now(); if (!hazirlik) hazirla(); wake();
  }

  /** Everything the page knows, in one description. Rebuilds only when the furniture changes. */
  function setState(d) {
    const first = !desc, moved = first || desc.home !== d.home; desc = { ...d, set: MEKAN[d.home] || null, weather: d.weather || havaOf(d.year, d.month, d.week, d.city), donem: d.donem };
    manzara.set({ city: desc.city, donem: desc.donem, season: mevsimOf(desc.month), weather: desc.weather });
    const key = JSON.stringify([desc.donem, desc.home, desc.levha, desc.arac, desc.owned, desc.lifestyle, desc.bills, desc.icra, desc.diploma, desc.studying, Boolean(desc.job), desc.baby, desc.kids, desc.married, desc.boxes, desc.couple, desc.cat, desc.year < 1996, desc.year < 2004, desc.year < 2006, desc.year >= 2008]);
    const leaf = tex(`yaprak|${desc.leaf.day}|${desc.leaf.month}`, () => D.takvim(desc.leaf.day, desc.leaf.month));
    const yeni = key !== buildKey;
    if (yeni) { buildKey = key; kur(desc); roomKey = key; roomSet = Boolean(desc.set); shadowsDirty = true; }
    if (M.takvim) { M.takvim.map = leaf; M.takvim.needsUpdate = true; }
    const show = desc.home === "cell" || desc.home === "barrack" ? "haber" : desc.show || "mac"; M.ekran.map = tex(`ekran|${show}|${DONEM[desc.donem].tv}`, () => D.ekran(show, DONEM[desc.donem].tv)); M.ekran.needsUpdate = true;
    const aimAt = desc.bak || desc.set?.bak;
    if (moved || desc.bak) busy = null;
    if (!busy) moving.open = desc.kapiAcik ? 1 : 0;
    if (aimAt) { const [x, y, z, k] = aimAt; zoom = { at: [x, y, z], goal: k, held: true, k: moved || still ? k : zoom?.k || 0 }; } else if (zoom?.held) zoom = moved ? null : { ...zoom, goal: 0, held: false };
    insanlar(desc.people, moved);
    gunGoal = Math.min(1, Math.max(0, desc.gun || 0)); if (first || still) { gunNow = gunGoal; } applyLight(gunNow);
    if (yeni) hazirla();
    awake = performance.now(); wake();
  }

  // ---- a hand on the model ----
  let grip = null;
  const down = (e) => { if (e.button > 0) return; grip = { x: e.clientX, y: e.clientY, yaw: yawGoal, tilt: tiltGoal, moved: 0 }; canvas.setPointerCapture?.(e.pointerId); };
  const move = (e) => { if (!grip) { if (e.pointerType === "mouse" && !still) { const r = canvas.getBoundingClientRect(); yawGoal = ((e.clientX - r.left) / r.width - 0.5) * 0.16; tiltGoal = ((e.clientY - r.top) / r.height - 0.5) * -0.05; awake = performance.now(); wake(); } return; } const dx = e.clientX - grip.x, dy = e.clientY - grip.y; grip.moved = Math.max(grip.moved, Math.hypot(dx, dy)); if (grip.moved < 6) return; yawGoal = Math.min(0.5, Math.max(-0.5, grip.yaw - dx * 0.0042)); tiltGoal = Math.min(0.24, Math.max(-0.2, grip.tilt + dy * 0.0026)); awake = performance.now(); wake(); };
  const up = () => { if (grip?.moved >= 6) { yawGoal *= 0.4; tiltGoal *= 0.4; awake = performance.now(); wake(); } grip = null; };
  const lost = (e) => { e.preventDefault(); onLost("context"); };
  canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up); canvas.addEventListener("webglcontextlost", lost);
  const watcher = new ResizeObserver(resize); watcher.observe(host);
  const visibility = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else wake(); };
  document.addEventListener("visibilitychange", visibility);
  resize();
  for (let i = 0; i < Math.min(3, sade); i++) sadelestir(); // this device already said how much it can carry

  const screen = (at) => { v.set(...at).project(camera); return [((v.x + 1) / 2) * box.w, ((1 - v.y) / 2) * box.h]; };
  return {
    setState, play, canvas, yuz,
    /** Resolves when the first picture can be drawn without holding the page. */
    ilkKare,
    /** The week runs through the room: three soft days and the hands of the clock. */
    hafta(sec = 2.4) { if (still || dead || paused) return Promise.resolve(); return new Promise((done) => { sweep = { t: 0, len: sec, done }; awake = performance.now(); wake(); }); },
    anchors: () => Object.fromEntries(Object.entries(anchorsAt).map(([k, at]) => [k, screen(at)])),
    headOf(id) { const p = people.get(id); if (!p || !p.fig.root.visible) return null; p.fig.headAt(v); v.project(camera); return [((v.x + 1) / 2) * box.w, ((1 - v.y) / 2) * box.h]; },
    say(id, sec) { people.get(id)?.fig.say(sec); awake = performance.now(); wake(); },
    look(key) { if (key && anchorsAt[key]) zoom = { at: anchorsAt[key], goal: 1, k: zoom?.k || 0 }; else if (zoom) zoom.goal = 0; awake = performance.now(); wake(); },
    shift(x, y) { focus = { x, y }; awake = performance.now(); wake(); },
    /** Space taken by the page around the picture, in pixels: left, top, right, bottom. */
    pay(l, t, r, b) { pay = { l, t, r, b }; awake = performance.now(); wake(); },
    pause(on) { if (paused === on) return; paused = on; if (on) { cancelAnimationFrame(raf); raf = 0; } else { awake = performance.now(); wake(); } },
    render: (dt = 0.016) => draw(dt), tick: (dt) => room && tick(dt), resize, turn(y, e = 0) { yaw = yawGoal = y; tilt = tiltGoal = e; },
    info: () => ({ level, ratio: ratioCap, people: people.size, triangles: renderer.info.render.triangles, calls: renderer.info.render.calls, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, programs: renderer.info.programs?.length ?? 0, frame: Math.round(frameMs * 10) / 10, sade: sadelik, gun: gunNow, weather: desc?.weather, donem: desc?.donem }),
    destroy() { if (dead) return; dead = true; if (room) { scene.remove(room); at(room); } for (const o of saklanan.values()) at(o.room); cancelAnimationFrame(raf); watcher.disconnect(); document.removeEventListener("visibilitychange", visibility); for (const p of people.values()) p.fig.dispose(); for (const t of textures.values()) t.dispose(); manzara.dispose(); sinema.dispose(); for (const a of Object.values(atolyeler)) { a.film.dispose(); a.out.dispose(); a.s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); } huzme.geometry.dispose(); toz.geometry.dispose(); scene.environment?.dispose(); for (const m of [...Object.values(M), ...Object.values(insanM), huzme.material, toz.material, tavanM]) m.dispose?.(); for (const n of ["pointerdown", "pointermove", "pointerup", "pointercancel"]) canvas.removeEventListener(n, { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up }[n]); canvas.removeEventListener("webglcontextlost", lost); renderer.dispose(); renderer.forceContextLoss(); canvas.remove(); },
  };
}

const yunOrgu = () => D.canvas(256, 256, (g, w) => { const c = ["#c8332b", "#e9b44c", "#2f6f86", "#f2efe6", "#5c7a45", "#8a3b5c"], s = w / 4; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = "#2a211d"; g.fillRect(x * s, y * s, s, s); for (let k = 0; k < 4; k++) { const q = 4 + k * 7; g.fillStyle = c[(x * 3 + y * 5 + k) % c.length]; g.fillRect(x * s + q, y * s + q, s - q * 2, s - q * 2); } } });
const vitrinCami = () => D.canvas(512, 256, (g, w, h) => {
  const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, "#fbe8bd"); q.addColorStop(1, "#a07b52"); g.fillStyle = q; g.fillRect(0, 0, w, h);
  const c = ["#b5432f", "#2f6f86", "#e9b44c", "#5c7a45", "#f2efe6", "#8a3b5c", "#d97b3a"];
  for (let y = 0; y < 3; y++) { const taban = 80 + y * 78; g.fillStyle = "rgba(60,34,20,.22)"; g.fillRect(0, taban - 66, w, 12);
    for (let i = 0; i < 21; i++) { const k = Math.floor((i + y * 2) / 4), tur = (k * 3 + y) % 4, x = 12 + i * 24, renk = c[(k * 3 + y * 2) % 7]; if ((i * 7 + y * 5) % 19 === 4) continue; g.fillStyle = renk;
      if (tur === 0) { g.fillRect(x, taban - 44, 20, 44); g.fillStyle = "rgba(255,255,255,.72)"; g.fillRect(x + 3, taban - 30, 14, 13); }
      else if (tur === 1) { g.beginPath(); g.roundRect(x + 3, taban - 36, 14, 36, 4); g.fill(); g.fillRect(x + 7, taban - 54, 6, 20); g.fillStyle = "#f7f2e6"; g.fillRect(x + 3, taban - 24, 14, 11); }
      else if (tur === 2) { g.beginPath(); g.roundRect(x + 1, taban - 27, 18, 27, 3); g.fill(); g.fillStyle = "#d9dcdc"; g.fillRect(x + 1, taban - 29, 18, 4); g.fillStyle = "rgba(255,255,255,.75)"; g.fillRect(x + 1, taban - 19, 18, 7); }
      else { g.beginPath(); g.roundRect(x, taban - 38, 21, 38, 8); g.fill(); g.fillStyle = "rgba(255,255,255,.75)"; g.beginPath(); g.arc(x + 10.5, taban - 18, 6, 0, 7); g.fill(); } }
    g.fillStyle = "#5a3a28"; g.fillRect(0, taban, w, 8); g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(0, taban, w, 2); }
  g.fillStyle = "rgba(255,255,255,.1)"; g.beginPath(); g.moveTo(60, 0); g.lineTo(150, 0); g.lineTo(40, h); g.lineTo(-50, h); g.fill();
});
const ciniTabak = () => D.canvas(128, 128, (g) => { g.fillStyle = "#f7f3ea"; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.strokeStyle = "#1f5d8c"; g.lineWidth = 7; g.beginPath(); g.arc(64, 64, 54, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { const a = i * 0.785; g.fillStyle = i % 2 ? "#b8322a" : "#1f6f78"; g.beginPath(); g.ellipse(64 + Math.cos(a) * 28, 64 + Math.sin(a) * 28, 15, 7, a, 0, 7); g.fill(); } g.fillStyle = "#1f5d8c"; g.beginPath(); g.arc(64, 64, 11, 0, 7); g.fill(); });
const fayans = () => D.canvas(128, 128, (g) => { g.fillStyle = "#e9e4d8"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#f8f5ec"; for (const [x, y] of [[2, 2], [66, 2], [2, 66], [66, 66]]) g.fillRect(x, y, 60, 60); });
const gazeteKagidi = () => D.canvas(256, 192, (g, w, h) => { g.fillStyle = "#ece7da"; g.fillRect(0, 0, w, h); g.fillStyle = "#b81d1d"; g.fillRect(12, 10, 104, 20); g.fillRect(140, 10, 104, 9); g.fillStyle = "#2b2724"; for (const x of [12, 140]) { g.fillRect(x, 38, 104, 8); g.fillRect(x, 50, 78, 8); for (let i = 0; i < 15; i++) { g.fillStyle = "rgba(43,39,36,.5)"; g.fillRect(x, 70 + i * 8, 48, 3); if (i > 6) g.fillRect(x + 56, 70 + i * 8, 48, 3); } g.fillStyle = "#8f9aa0"; g.fillRect(x + 56, 68, 48, 50); g.fillStyle = "#2b2724"; } });
const diplomaKagidi = () => D.canvas(192, 144, (g, w, h) => { g.fillStyle = "#f8f4e6"; g.fillRect(0, 0, w, h); g.strokeStyle = "#b08b3e"; g.lineWidth = 5; g.strokeRect(9, 9, w - 18, h - 18); g.fillStyle = "#2b2724"; g.fillRect(56, 32, 80, 9); for (let i = 0; i < 4; i++) { g.fillStyle = "rgba(43,39,36,.45)"; g.fillRect(40, 56 + i * 12, 112, 4); } g.fillStyle = "#c8161d"; g.beginPath(); g.arc(150, 112, 12, 0, 7); g.fill(); });
