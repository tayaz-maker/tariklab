/**
 * The 3D game table of TC SIM: Boardworld.
 *
 * Presentation only: it is given what the page already shows (city, place, clock,
 * weather) and reports taps on districts. It never reads or writes the simulation.
 * Real district outlines (geo-*.mjs) become board pieces; buildings, landmarks,
 * ferries and traffic are drawn in code. Nothing here is needed to play: without
 * WebGL the page keeps its flat map.
 */
import { lightAt, leavesOf } from "./light.mjs";
import { Builder, LANDMARKS, bridge, ferry, rampart, smallMosque, stadium, PAWN } from "./models.mjs";
import { patch, GROUND, GREENS, HOUSES, ROOFS, MODELS, LEAVES, STREETS, FRAME, FELT, WATER_VERTEX, WATER_FRAGMENT, NOISE } from "./shaders.mjs";
import { clampView, distanceFor, freePart, placeLabels, tiltAt } from "./view.mjs";
import { dryRun, isWaiting, prepare } from "../../shared/three-hazirla.mjs";

export const THREE_URL = "/vendor/three/three-0.187.0-boardworld.min.mjs";
const CITIES = {
  istanbul: () => import("./geo-istanbul.mjs"),
  ankara: () => import("./geo-ankara.mjs"),
  izmir: () => import("./geo-izmir.mjs"),
};
const PLATE = { istanbul: "İSTANBUL", ankara: "ANKARA", izmir: "İZMİR" };
const TOP = 5, LOW = 2.3, FLOOR = -6.5;
const QUALITY = {
  low: { ratio: 1, shadow: 0, bake: 1024, cars: 18, detail: 0.6 },
  medium: { ratio: 1.6, shadow: 1024, bake: 1536, cars: 34, detail: 1 },
  high: { ratio: 2, shadow: 2048, bake: 2048, cars: 56, detail: 1 },
};
const GROUND_TINT = { commerce: 0xc9c9a2, services: 0xbccaa4, residential: 0xaecb97, industry: 0xc6c1a6, heritage: 0xd3c39a, culture: 0xcfc0a4 };
const WALLS = [
  [0xf3e7d0, 0xead2b0, 0xe9c7a8, 0xe3e6dc, 0xf0dcc8, 0xe7b99a, 0xdde4e6],
  [0xefe6d6, 0xe3dac8, 0xdce2e2, 0xe8cdb6, 0xf2ebdd, 0xd5c9b5],
  [0xa9c0c9, 0x93afbb, 0xbccbce, 0x86a4b3],
  [0xc9ccc6, 0xb9b5a8, 0xd4c8b0],
  [0xece3cf],
  [0xd9765a, 0xe6b35e, 0x7fa3b3, 0xede3d0, 0xc98f7c],
  [0x9bb8c4, 0x7f9fb0, 0xb7c7cb, 0x8aa9ba, 0xc3cfd0],
];
/** Half width and height above the ground of each line: street, main road, railway, river, runway. */
const LINES = [[0.6, 0.05], [1.02, 0.075], [0.34, 0.065], [0.5, 0.035], [0.78, 0.08]];
const GREENERY = [0x9cbf74, 0x6f9a58, 0x7f9c70, 0xa9ab74];
/** Names by kind: how near the table must be, and how much they weigh against each other. */
const NAMES = { deniz: [1e9, 46], ilce: [560, 26], kopru: [330, 38], su: [520, 24], simge: [235, 34], yesil: [250, 16], semt: [205, 12] };
const CLAY = [0xa8583f, 0xb5674b, 0x96503c, 0xbd7654, 0xa36a50], FLAT = [0xb9b4a6, 0xc7c2b4, 0xa9a79c, 0xcfcabd, 0xae6b50];
const random = (seed) => () => ((seed = (Math.imul(seed ^ (seed >>> 15), 1 | seed) + 0x6d2b79f5) | 0), ((seed ^ (seed >>> 14)) >>> 0) / 4294967296);
const decode = (ring) => {
  const out = [];
  let x = 0, y = 0;
  for (let i = 0; i < ring.length; i += 2) out.push([(x += ring[i]) / 10, (y += ring[i + 1]) / 10]);
  return out;
};
const inside = (ring, x, y) => {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
};

export async function createTable({ host, labels, three, force = false, quality = "auto", still = false, onSelect = () => {}, onView = () => {}, onLost = () => {} }) {
  const T = three || (await import(THREE_URL));
  const canvas = document.createElement("canvas");
  canvas.className = "masa-canvas";
  canvas.setAttribute("aria-hidden", "true");
  const coarse = matchMedia("(pointer: coarse)").matches;
  // A software renderer would crawl; the flat map is the better table there.
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance", failIfMajorPerformanceCaveat: !force });
  host.prepend(canvas);
  let level = quality === "auto" ? (coarse || (navigator.hardwareConcurrency || 4) < 4 ? "medium" : "high") : quality;
  let ratioCap = QUALITY[level].ratio;
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = QUALITY[level].shadow > 0;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new T.Scene(), camera = new T.PerspectiveCamera(30, 1, 8, 5200);
  const DARK = new T.Color(0x0a2622);
  scene.background = DARK;
  scene.fog = new T.Fog(DARK, 900, 2600);
  const sun = new T.DirectionalLight(0xffffff, 3), sky = new T.HemisphereLight(0xffffff, 0x445544, 1.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(QUALITY[level].shadow || 1024, QUALITY[level].shadow || 1024);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.35;
  scene.add(sun, sun.target, sky);

  const blank = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
  blank.needsUpdate = true;
  const U = {
    uBake: { value: blank }, uSize: { value: new T.Vector2(1000, 736) }, uTime: { value: 0 }, uNight: { value: 0 }, uLit: { value: 0 },
    uCloud: { value: 0 }, uWind: { value: 1 }, uHere: { value: 0 }, uSel: { value: 0 }, uHover: { value: 0 }, uPulse: { value: 0 },
    uLift: { value: new Float32Array(20) }, uDeep: { value: new T.Color() }, uShallow: { value: new T.Color() }, uSkyTint: { value: new T.Color() },
    uSunTint: { value: new T.Color() }, uSunDir: { value: new T.Vector3(0, 1, 0) },
  };
  const lambert = (options, part) => patch(new T.MeshLambertMaterial(options), U, part);
  const M = {
    ground: lambert({ vertexColors: true }, GROUND), greens: lambert({ vertexColors: true }, GREENS), houses: lambert({}, HOUSES), roofs: lambert({}, ROOFS),
    models: lambert({ vertexColors: true }, MODELS), leaves: lambert({}, LEAVES), streets: lambert({ color: 0x8d9290 }, STREETS),
    frame: lambert({}, FRAME), felt: lambert({ color: 0x1a5a4d }, FELT),
    water: new T.ShaderMaterial({ uniforms: U, vertexShader: WATER_VERTEX, fragmentShader: WATER_FRAGMENT }),
    pawn: new T.MeshPhongMaterial({ color: 0xc3281f, shininess: 110, specular: 0x8a6a60 }), gold: new T.MeshPhongMaterial({ color: 0xe0a63a, shininess: 90, specular: 0xffe0a0 }),
    dots: new T.MeshBasicMaterial({ color: 0xfff3d0, transparent: true, opacity: 0.95 }),
  };
  M.greens.polygonOffset = true; M.greens.polygonOffsetFactor = -1; M.greens.polygonOffsetUnits = -1;
  M.streets.polygonOffset = true; M.streets.polygonOffsetFactor = -2; M.streets.polygonOffsetUnits = -2;

  // ---- Fixed furniture: felt, pawn, route dots, weather ----
  const felt = new T.Mesh(new T.PlaneGeometry(6400, 6400), M.felt);
  felt.rotation.x = -Math.PI / 2; felt.position.y = FLOOR - 1.4; felt.receiveShadow = true;
  scene.add(felt);
  const pawn = new T.Object3D();
  const body = new T.Mesh(new T.LatheGeometry(PAWN.map(([x, y]) => new T.Vector2(x, y)), 28), M.pawn);
  const collar = new T.Mesh(new T.CylinderGeometry(1.46, 1.46, 0.34, 28), M.gold), foot = new T.Mesh(new T.CylinderGeometry(2.66, 2.66, 0.3, 28), M.gold);
  collar.position.y = 5.15; foot.position.y = 0.42;
  pawn.add(body, collar, foot);
  pawn.traverse((o) => { o.castShadow = true; });
  pawn.visible = false;
  scene.add(pawn);
  const DOTS = 44, dots = new T.InstancedMesh(new T.IcosahedronGeometry(0.72, 1), M.dots, DOTS);
  dots.frustumCulled = false; dots.count = 0;
  scene.add(dots);
  const rain = makeRain();
  scene.add(rain);

  const view = { x: 0, z: 0, d: 420 }, goal = { ...view }, box = { w: 1, h: 1, top: 0, right: 0, bottom: 0, left: 0 };
  let city = null, state = null, wanted = null, paused = false, dead = false, hop = null, raf = 0, last = 0, dirty = true, shadowKey = "", route = [];
  let named = [], tongue = "", hover = 0, slow = 0, frames = 0, since = 0, light = lightAt(600), shown = null, listLabels = [];
  const cities = new Map(), m4 = new T.Matrix4(), quat = new T.Quaternion(), euler = new T.Euler(), v3 = new T.Vector3(), s3 = new T.Vector3(), tint = new T.Color();

  function makeRain() {
    const n = 900, at = new Float32Array(n * 6), g = new T.BufferGeometry(), r = random(7);
    for (let i = 0; i < n; i++) { const x = r() - 0.5, y = r(), z = r() - 0.5; at.set([x, y, z, x, y, z], i * 6); }
    const end = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) end[i * 2 + 1] = 1;
    g.setAttribute("position", new T.BufferAttribute(at, 3)); g.setAttribute("aEnd", new T.BufferAttribute(end, 1));
    const mesh = new T.LineSegments(g, new T.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { uTime: U.uTime, uSpan: { value: 200 }, uAt: { value: new T.Vector3() }, uNight: U.uNight },
      vertexShader: "attribute float aEnd;uniform float uTime,uSpan;uniform vec3 uAt;varying float vFade;void main(){vec3 p=position;float fall=fract(p.y-uTime*(.85+.25*fract(p.x*91.)));vec3 w=uAt+vec3(p.x*uSpan*1.7,fall*uSpan*.62+aEnd*uSpan*.022,p.z*uSpan*1.3);w.x+=(fall+aEnd*.035)*uSpan*.05;vFade=smoothstep(0.,.12,fall)*(1.-smoothstep(.75,1.,fall));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}",
      fragmentShader: "varying float vFade;uniform float uNight;void main(){gl_FragColor=vec4(vec3(.82,.90,.96)*(1.-uNight*.45),vFade*.34);}",
    }));
    mesh.frustumCulled = false; mesh.visible = false;
    return mesh;
  }

  // ---- One city = one tray ----
  function slabs(items, W, H, bevelSegments) {
    const parts = [];
    for (const { polys, tile, color, top } of items) for (const rings of polys) {
      const shape = outline(rings, W, H);
      const bevel = tile ? 0.42 : 0.24, depth = top + 1.4 - bevel;
      const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments, curveSegments: 1 });
      parts.push({ p: g.getAttribute("position").array, n: g.getAttribute("normal").array, tile, color, lift: top - depth - bevel });
      g.dispose();
    }
    const count = parts.reduce((s, q) => s + q.p.length / 3, 0);
    const position = new Float32Array(count * 3), normal = new Float32Array(count * 3), colour = new Float32Array(count * 3), tiles = new Float32Array(count);
    let k = 0;
    for (const q of parts) {
      tint.setHex(q.color);
      for (let i = 0; i < q.p.length; i += 3, k++) {
        // The outline is drawn in x/y and stood up; lay it on the table.
        position.set([q.p[i], q.p[i + 2] + q.lift, -q.p[i + 1]], k * 3);
        normal.set([q.n[i], q.n[i + 2], -q.n[i + 1]], k * 3);
        colour.set([tint.r, tint.g, tint.b], k * 3);
        tiles[k] = q.tile;
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(position, 3)); g.setAttribute("normal", new T.BufferAttribute(normal, 3));
    g.setAttribute("color", new T.BufferAttribute(colour, 3)); g.setAttribute("aTile", new T.BufferAttribute(tiles, 1));
    return g;
  }
  /** Red: contact shade. Green: how built-up (night glow). Blue: nearness of a shore. */
  function bakeGround(data, W, H) {
    const w = QUALITY[level].bake, h = Math.round((w * H) / W), k = w / W, c = document.createElement("canvas");
    c.width = w; c.height = h;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = "lighter";
    const spot = (r, colour, alpha) => {
      const s = document.createElement("canvas"); s.width = s.height = r * 2;
      const q = s.getContext("2d"), f = q.createRadialGradient(r, r, 0, r, r, r);
      f.addColorStop(0, `rgba(${colour},${alpha})`); f.addColorStop(0.45, `rgba(${colour},${alpha * 0.62})`); f.addColorStop(1, `rgba(${colour},0)`);
      q.fillStyle = f; q.fillRect(0, 0, r * 2, r * 2);
      return s;
    };
    const shade = spot(32, "255,0,0", 0.85), glow = spot(48, "0,255,0", 0.17), b = data.built;
    for (let i = 0; i < b.length; i += 8) {
      const x = (b[i] / 10) * k, y = (b[i + 1] / 10) * k, r = (Math.max(b[i + 2], b[i + 3]) / 10 + 1.7) * k * 0.86;
      g.drawImage(shade, x - r, y - r, r * 2, r * 2);
      const R = (b[i + 7] ? 10 + b[i + 4] / 14 : 7) * k;
      if (b[i + 7] || i % 24 === 0) g.drawImage(glow, x - R, y - R, R * 2, R * 2);
    }
    // The shore ramp is blurred here by hand: a canvas shadow breaks into blocks in the narrow straits.
    const mask = document.createElement("canvas"); mask.width = w; mask.height = h;
    const m = mask.getContext("2d", { willReadFrequently: true });
    m.beginPath();
    for (const { p } of [...Object.values(data.tiles), ...data.context]) for (const rings of p) for (const ring of rings) {
      decode(ring).forEach(([x, y], i) => (i ? m.lineTo(x * k, y * k) : m.moveTo(x * k, y * k)));
      m.closePath();
    }
    m.fill("evenodd");
    const from = m.getImageData(0, 0, w, h).data, n = w * h;
    let field = new Float32Array(n), next = new Float32Array(n);
    for (let i = 0; i < n; i++) field[i] = from[i * 4 + 3];
    const r = Math.max(2, Math.round(3.1 * k)), size = r * 2 + 1;
    for (let pass = 0; pass < 3; pass++) {
      for (let y = 0; y < h; y++) {
        const row = y * w;
        let sum = field[row] * (r + 1);
        for (let x = 0; x < r; x++) sum += field[row + x];
        for (let x = 0; x < w; x++) { sum += field[row + Math.min(w - 1, x + r)]; next[row + x] = sum / size; sum -= field[row + Math.max(0, x - r)]; }
      }
      for (let x = 0; x < w; x++) {
        let sum = next[x] * (r + 1);
        for (let y = 0; y < r; y++) sum += next[y * w + x];
        for (let y = 0; y < h; y++) { sum += next[Math.min(h - 1, y + r) * w + x]; field[y * w + x] = sum / size; sum -= next[Math.max(0, y - r) * w + x]; }
      }
    }
    const image = g.getImageData(0, 0, w, h), out = image.data;
    for (let i = 0; i < n; i++) out[i * 4 + 2] = field[i];
    g.putImageData(image, 0, 0);
    const t = new T.CanvasTexture(c);
    t.flipY = false; t.colorSpace = T.NoColorSpace; t.anisotropy = 4;
    return t;
  }
  function ribbons(pieces) {
    const pos = [], nor = [], til = [], road = [], idx = [];
    for (const [code, tile, pts] of pieces) {
      const [half, above] = LINES[code], y = (tile ? TOP : LOW) + above;
      let run = 0;
      pts.forEach((p, i) => {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l;
        if (i) run += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
        const base = pos.length / 3;
        for (const s of [-1, 1]) { pos.push(p[0] + nx * half * s, y, p[1] + nz * half * s); nor.push(0, 1, 0); til.push(tile); road.push(s, run, code); }
        if (i) idx.push(base - 2, base - 1, base, base, base - 1, base + 1);
      });
    }
    const g = new T.BufferGeometry(), set = (n, a, k) => g.setAttribute(n, new T.BufferAttribute(new Float32Array(a), k));
    set("position", pos, 3); set("normal", nor, 3); set("aTile", til, 1); set("aRoad", road, 3);
    g.setIndex(idx);
    return g;
  }
  const outline = (rings, W, H) => {
    const pts = rings.map(decode), shape = new T.Shape(pts[0].map(([x, y]) => new T.Vector2(x - W / 2, H / 2 - y)));
    for (const hole of pts.slice(1)) shape.holes.push(new T.Path(hole.map(([x, y]) => new T.Vector2(x - W / 2, H / 2 - y))));
    return shape;
  };
  /** Parks, woods, cemeteries and reed beds lie on the ground as thin coloured cloth. */
  function greens(parks, W, H) {
    const pos = [], nor = [], col = [], til = [], idx = [];
    for (const [code, tile, rings] of parks) {
      const g = new T.ShapeGeometry(outline(rings, W, H)), p = g.getAttribute("position").array, base = pos.length / 3, y = (tile ? TOP : LOW) + 0.02;
      tint.setHex(GREENERY[code]);
      for (let i = 0; i < p.length; i += 3) { pos.push(p[i], y, -p[i + 1]); nor.push(0, 1, 0); col.push(tint.r, tint.g, tint.b); til.push(tile, code); }
      for (const i of g.index.array) idx.push(base + i);
      g.dispose();
    }
    const g = new T.BufferGeometry(), set = (n, a, k) => g.setAttribute(n, new T.BufferAttribute(new Float32Array(a), k));
    set("position", pos, 3); set("normal", nor, 3); set("color", col, 3); set("aGreen", til, 2);
    g.setIndex(idx);
    return g;
  }
  /** Inland water, just below its own banks. */
  function sheets(lakes, W, H) {
    const pos = [], idx = [];
    for (const [high, rings] of lakes) {
      const g = new T.ShapeGeometry(outline(rings, W, H)), p = g.getAttribute("position").array, base = pos.length / 3;
      for (let i = 0; i < p.length; i += 3) pos.push(p[i], high ? TOP - 0.75 : LOW - 0.45, -p[i + 1]);
      for (const i of g.index.array) idx.push(base + i);
      g.dispose();
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(new Float32Array(pos), 3));
    g.setIndex(idx);
    return g;
  }
  /** Raises a real floor plan, such as an airport terminal, into the models mesh. */
  function hall(models, rings, tile, W, H, height) {
    const base = tile ? TOP : LOW, wall = [0.62, 0.68, 0.69], roof = [0.74, 0.77, 0.76];
    models.at(0, base, 0, 0, 1, tile);
    for (const ring of rings.map(decode)) {
      const pts = ring.map(([x, y]) => [x - W / 2, y - H / 2]), area = pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
      if (area < 0) pts.reverse();
      pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; models.quad([q[0], 0, q[1]], [p[0], 0, p[1]], [p[0], height, p[1]], [q[0], height, q[1]], wall, 0.8); });
    }
    const g = new T.ShapeGeometry(outline(rings, W, H)), p = g.getAttribute("position").array, i = g.index.array, at = (k) => [p[k * 3], height, -p[k * 3 + 1]];
    for (let k = 0; k < i.length; k += 3) models.tri(at(i[k]), at(i[k + 1]), at(i[k + 2]), roof, 0.2);
    g.dispose();
  }
  function instanced(geometry, material, rows, { shadow = true } = {}) {
    const g = geometry.clone(), mesh = new T.InstancedMesh(g, material, Math.max(1, rows.length)), info = new Float32Array(rows.length * 4 || 4), roof = new Float32Array(rows.length * 3 || 3);
    mesh.count = rows.length;
    rows.forEach((r, i) => {
      quat.setFromEuler(euler.set(0, r.turn, 0));
      mesh.setMatrixAt(i, m4.compose(v3.set(r.x, r.y, r.z), quat, s3.set(r.w, r.h, r.d)));
      mesh.setColorAt(i, tint.setHex(r.color));
      info.set([r.tile, r.kind || 0, r.seed || 0, 0], i * 4);
      if (r.roof != null) { tint.setHex(r.roof); roof.set([tint.r, tint.g, tint.b], i * 3); }
    });
    g.setAttribute("aInfo", new T.InstancedBufferAttribute(info, 4));
    g.setAttribute("aRoof", new T.InstancedBufferAttribute(roof, 3));
    mesh.castShadow = shadow; mesh.receiveShadow = true; mesh.frustumCulled = false;
    return mesh;
  }
  async function buildCity(id) {
    const data = (await CITIES[id]()).default, [W, H] = data.size, group = new T.Object3D(), r = random(id.length * 97 + 11), pick = (list) => list[Math.floor(r() * list.length)];
    const ids = Object.keys(data.tiles), bake = bakeGround(data, W, H), X = (x) => x - W / 2, Z = (y) => y - H / 2;
    const add = (mesh, cast, receive) => { mesh.castShadow = cast; mesh.receiveShadow = receive; mesh.frustumCulled = false; group.add(mesh); return mesh; };
    add(new T.Mesh(slabs(ids.map((k, i) => ({ polys: data.tiles[k].p, tile: i + 1, color: GROUND_TINT[data.tiles[k].t], top: TOP })), W, H, 2), M.ground), true, true);
    add(new T.Mesh(slabs(data.context.map((c, i) => ({ polys: c.p, tile: 0, color: [0x8fa58c, 0x99ab90, 0x889f8b][i % 3], top: LOW })), W, H, 1), M.ground), false, true);
    const water = new T.Mesh(new T.PlaneGeometry(W + 6, H + 6), M.water);
    water.rotation.x = -Math.PI / 2; water.frustumCulled = false; group.add(water);
    const track = (flat) => decode(flat).map(([x, y]) => [X(x), Z(y)]);
    add(new T.Mesh(greens(data.parks, W, H), M.greens), false, true);
    if (data.lakes.length) add(new T.Mesh(sheets(data.lakes, W, H), M.water), false, false);
    add(new T.Mesh(ribbons([...data.roads.map(([code, tile, flat]) => [code, tile, track(flat)]), ...data.runways.map(([ax, ay, bx, by, tile]) => [4, tile, [[X(ax), Z(ay)], [X(bx), Z(by)]]])]), M.streets), false, true);

    // Frame of the tray.
    const plank = (w, h, radius) => {
      const s = new T.Shape(), x = -w / 2, y = -h / 2;
      s.moveTo(x + radius, y); s.lineTo(x + w - radius, y); s.quadraticCurveTo(x + w, y, x + w, y + radius); s.lineTo(x + w, y + h - radius); s.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
      s.lineTo(x + radius, y + h); s.quadraticCurveTo(x, y + h, x, y + h - radius); s.lineTo(x, y + radius); s.quadraticCurveTo(x, y, x + radius, y);
      return s;
    };
    const rim = plank(W + 60, H + 60, 20);
    rim.holes.push(plank(W + 3, H + 3, 3));
    const frame = new T.ExtrudeGeometry(rim, { depth: 11, bevelEnabled: true, bevelThickness: 1.4, bevelSize: 1.4, bevelOffset: -1.4, bevelSegments: 3, curveSegments: 8 });
    frame.rotateX(-Math.PI / 2); frame.translate(0, FLOOR, 0);
    add(new T.Mesh(frame, M.frame), true, true);
    const sign = document.createElement("canvas"); sign.width = 768; sign.height = 128;
    const q = sign.getContext("2d"); q.fillStyle = "#c79a4b"; q.fillRect(0, 0, 768, 128); q.strokeStyle = "#5b3d17"; q.lineWidth = 5; q.strokeRect(12, 12, 744, 104);
    q.fillStyle = "#3a240c"; q.font = "700 condensed 80px Boardworld,'Arial Narrow',sans-serif"; q.textAlign = "center"; q.textBaseline = "middle"; q.letterSpacing = "18px"; q.fillText(PLATE[id], 392, 70);
    const signTexture = new T.CanvasTexture(sign); signTexture.colorSpace = T.SRGBColorSpace; signTexture.anisotropy = 8;
    const plate = new T.Mesh(new T.BoxGeometry(132, 0.8, 22), new T.MeshPhongMaterial({ map: signTexture, shininess: 60, specular: 0x7a6030 }));
    plate.position.set(0, FLOOR + 12.7, H / 2 + 16.4); add(plate, false, true);

    // Buildings.
    const bodies = [], hips = [], gables = [], mosques = [], b = data.built;
    for (let i = 0; i < b.length; i += 8) {
      const kind = b[i + 6], tile = b[i + 7], w = b[i + 2] / 10, d = b[i + 3] / 10, h = b[i + 4] / 10, base = { x: X(b[i] / 10), z: Z(b[i + 1] / 10), turn: -b[i + 5] / 50, tile, kind: kind === 6 ? 2 : kind, seed: r() };
      if (!tile && r() > QUALITY[level].detail) continue;
      const y = (tile ? TOP : LOW) - 0.04;
      if (kind === 4) { mosques.push({ ...base, y, w: 1.05, h: 1.05, d: 1.05, color: 0xffffff }); continue; }
      if (kind === 6) {
        const glass = pick(WALLS[6]);
        bodies.push({ ...base, y, w, h: h * 0.86, d, color: glass, roof: 0x5d6f78 }, { ...base, y: y + h * 0.86, w: w * 0.74, h: h * 0.14, d: d * 0.74, color: glass, roof: 0x7b8a90 });
        continue;
      }
      const pitched = kind === 0 || kind === 5 || (kind === 1 && r() < 0.42), quiet = !tile;
      const wall = quiet ? [0xb4bda9, 0xaab5a4, 0xbdc0ad][Math.floor(r() * 3)] : pick(WALLS[kind]), clay = quiet ? 0xa07a66 : pick(CLAY);
      bodies.push({ ...base, y, w, h, d, color: wall, roof: pitched || kind === 3 ? clay : quiet ? 0xa5ab9b : pick(FLAT) });
      if (pitched) hips.push({ ...base, y: y + h, w: w * 1.16, d: d * 1.18, h: kind === 5 ? 1.05 : 0.72 + w * 0.14, color: clay });
      else if (kind === 3) gables.push({ ...base, y: y + h, w: w * 1.06, d: d * 1.08, h: 0.8, color: [0x8f9a9c, 0xa9a396, 0x7f8c92][Math.floor(r() * 3)] });
      else if (tile && kind) bodies.push({ ...base, y: y + h, w: w * 0.36, h: 0.42, d: d * 0.4, kind: 3, color: 0xc9c4b6, roof: 0xb0ac9f });
    }
    const cube = new T.BoxGeometry(1, 1, 1); cube.translate(0, 0.5, 0);
    const solid = (draw) => { const k = new Builder(); draw(k); return k.geometry(T); };
    group.add(instanced(cube, M.houses, bodies));
    group.add(instanced(solid((k) => k.roof(0, 0, 0, 1, 1, 1, 0xffffff, { ridge: 0.34 })), M.roofs, hips));
    group.add(instanced(solid((k) => k.roof(0, 0, 0, 1, 1, 1, 0xffffff)), M.roofs, gables));
    // Mosques keep their own colours, so each is written into the models mesh.
    const models = new Builder();
    for (const k of mosques) { models.at(k.x, k.y, k.z, (k.turn * 180) / Math.PI, 1.02, k.tile); smallMosque(models); }
    for (const [name, x, y, turn, tile] of data.marks) { models.at(X(x), tile > 0 ? TOP : tile < 0 ? 0 : LOW, Z(y), turn, 1, Math.max(0, tile)); LANDMARKS[name]?.(models); }
    for (const [x, y, turn, w, d, tile, first, second] of data.stadiums) { models.at(X(x), tile ? TOP : LOW, Z(y), turn, 1, tile); stadium(models, w, d, first, second); }
    for (const [tile, rings] of data.halls) hall(models, rings, tile, W, H, 0.95);
    for (const [tile, flat] of data.walls) {
      const pts = [];
      for (let i = 0; i < flat.length; i += 2) pts.push([X(flat[i] / 10), Z(flat[i + 1] / 10)]);
      models.at(0, 0, 0, 0, 1, tile); rampart(models, pts, tile ? TOP : LOW);
    }
    for (const [kind, ax, ay, bx, by] of data.spans) bridge(models, kind, X(ax), Z(ay), X(bx), Z(by), TOP + 0.5);
    add(new T.Mesh(models.geometry(T), M.models), true, true);

    // Trees.
    const round = [], tall = [], t = data.trees;
    for (let i = 0; i < t.length; i += 5) {
      const k = t[i + 2] / 10, tile = Math.max(0, t[i + 3]), slim = t[i + 4] === 1;
      (slim ? tall : round).push({ x: X(t[i] / 10), z: Z(t[i + 1] / 10), y: (t[i + 3] > 0 ? TOP : LOW) + (slim ? 0 : 0.62 * k), w: (slim ? 0.72 : 1.12) * k, h: (slim ? 2.9 : 1.3) * k, d: (slim ? 0.72 : 1.12) * k, turn: r() * 6, tile, color: 0xffffff, shade: Math.floor(r() * 3) });
    }
    const cone = new T.CylinderGeometry(0.06, 0.62, 1, 7); cone.translate(0, 0.5, 0);
    const crowns = [instanced(new T.IcosahedronGeometry(1, level === "high" ? 1 : 0), M.leaves, round), instanced(cone, M.leaves, tall)];
    group.add(...crowns);

    // Traffic.
    const lanes = data.lanes.map(([flat, own]) => {
      const pts = track(flat).map((p, i) => [...p, own[i]]);
      const at = [0];
      for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      return { pts, at, length: at.at(-1) };
    }).filter((l) => l.length > 20);
    const cars = instanced(solid((k) => k.box(0, 0, 0, 1, 0.5, 0.52, 0xffffff).box(-0.06, 0.5, 0, 0.56, 0.36, 0.46, 0xffffff)), new T.MeshLambertMaterial({}), Array.from({ length: lanes.length ? QUALITY[level].cars : 0 }, () => ({ x: 0, y: -50, z: 0, w: 1, h: 1, d: 1, turn: 0, tile: 0, color: pick([0xf4f4f0, 0xc5302a, 0xf0b41c, 0x2f66a3, 0x30383c, 0xf4f4f0, 0xf0b41c]) })), { shadow: false });
    const total = lanes.reduce((s, l) => s + l.length, 0);
    const drivers = Array.from({ length: cars.count }, () => { let k = r() * total; const lane = lanes.find((l) => (k -= l.length) <= 0) || lanes[0]; return { lane, at: r() * lane.length, way: r() < 0.5 ? 1 : -1, speed: 3.2 + r() * 2.6 }; });
    group.add(cars);
    const boats = data.ferry.map((flat, i) => {
      const pts = [];
      for (let k = 0; k < flat.length; k += 2) pts.push(new T.Vector3(X(flat[k] / 10), 0.25, Z(flat[k + 1] / 10)));
      const path = new T.CatmullRomCurve3(pts), mesh = new T.Mesh(solid(ferry), M.models);
      mesh.scale.setScalar(0.66);
      const wake = new T.Mesh(new T.PlaneGeometry(9, 1), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: U.uTime, uNight: U.uNight }, vertexShader: "varying vec2 vUv;void main(){vUv=uv;vec3 p=position;p.y*=.7+(1.-uv.x)*3.4;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}", fragmentShader: `varying vec2 vUv;uniform float uTime,uNight;${NOISE}void main(){float e=abs(vUv.y-.5)*2.;float a=smoothstep(0.,1.,vUv.x)*(smoothstep(.55,.95,e)*(1.-smoothstep(.95,1.,e))+.5*(1.-e)*bwNoise(vec2(vUv.x*9.+uTime*2.,vUv.y*5.)));gl_FragColor=vec4(vec3(.92,.97,.96)*(1.-uNight*.6),a*.55);}` }));
      wake.rotation.x = -Math.PI / 2; wake.position.set(-6.6, 0.02, 0);
      mesh.add(wake); group.add(mesh);
      return { mesh, wake, path, length: path.getLength(), at: (i * 0.37) % 1, way: i % 2 ? 1 : -1, rest: 0 };
    });
    // Gulls over open water.
    const gulls = data.ferry.length ? instanced(solid((k) => { const w = [0.96, 0.96, 0.93]; k.tri([0, 0, 0.22], [1, 0.16, -0.1], [0, 0, -0.2], w).tri([0, 0, -0.2], [1, 0.16, -0.1], [0, 0, 0.22], w).tri([0, 0, -0.2], [-1, 0.16, -0.1], [0, 0, 0.22], w).tri([0, 0, 0.22], [-1, 0.16, -0.1], [0, 0, -0.2], w); }), new T.MeshLambertMaterial({ emissive: 0x555555 }), Array.from({ length: 14 }, () => ({ x: 0, y: -50, z: 0, w: 1, h: 1, d: 1, turn: 0, tile: 0, color: 0xffffff })), { shadow: false }) : null;
    if (gulls) group.add(gulls);
    const flock = boats.flatMap((o, i) => Array.from({ length: 3 }, (_, k) => ({ path: o.path, at: (i * 0.21 + k * 0.33) % 1, r: 5 + r() * 9, speed: 0.35 + r() * 0.35, phase: r() * 6 }))).slice(0, 14);
    const outlines = ids.map((k, i) => {
      const polys = data.tiles[k].p.map((rings) => rings.map(decode)), all = polys.flatMap((p) => p[0]);
      return { id: k, tile: i + 1, name: data.tiles[k].n, center: [X(data.tiles[k].c[0]), Z(data.tiles[k].c[1])], polys, box: [Math.min(...all.map((p) => p[0])), Math.min(...all.map((p) => p[1])), Math.max(...all.map((p) => p[0])), Math.max(...all.map((p) => p[1]))] };
    });
    const names = [...data.context.map((c) => ["ilce", c.n, ...c.c, 0]), ...data.labels].map(([kind, text, x, y, tile]) => ({ kind, text, tile, at: [X(x), Z(y)], reach: NAMES[kind][0], weight: NAMES[kind][1] }));
    return { id, W, H, group, bake, names, crowns, round, tall, cars, drivers, boats, gulls, flock, outlines, byId: new Map(outlines.map((o) => [o.id, o])), month: -1 };
  }
  function dressTrees(c, month) {
    if (c.month === month) return;
    c.month = month;
    const leaf = leavesOf(month);
    c.crowns.forEach((mesh, k) => { [c.round, c.tall][k].forEach((t, i) => mesh.setColorAt(i, tint.setHex(k ? 0x3f6246 : leaf[t.shade]))); if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; });
  }

  // ---- Camera ----
  const free = () => freePart(box, 26);
  function aim() {
    const f = free(), tilt = tiltAt(view.d);
    camera.setViewOffset(box.w, box.h, box.w / 2 - f.x, box.h / 2 - f.y, box.w, box.h);
    camera.position.set(view.x, Math.sin(tilt) * view.d + TOP, view.z + Math.cos(tilt) * view.d);
    camera.lookAt(view.x, TOP, view.z);
    camera.updateMatrixWorld();
    scene.fog.near = view.d * 1.9; scene.fog.far = view.d * 1.9 + 1500;
  }
  function toGround(px, py) {
    const o = v3.set((px / box.w) * 2 - 1, 1 - (py / box.h) * 2, 0.5).unproject(camera).sub(camera.position).normalize(), k = (TOP - camera.position.y) / o.y;
    return k > 0 ? [camera.position.x + o.x * k, camera.position.z + o.z * k] : null;
  }
  const toScreen = (x, y, z) => { v3.set(x, y, z).project(camera); return [((v3.x + 1) / 2) * box.w, ((1 - v3.y) / 2) * box.h, v3.z]; };
  function limit() { if (shown) Object.assign(goal, clampView(goal, shown, free())); }
  function frameIds(list, pad = 1.35) {
    if (!shown) return;
    const pts = list.map((k) => shown.byId.get(k)?.center).filter(Boolean);
    if (!pts.length) return;
    const xs = pts.map((p) => p[0]), zs = pts.map((p) => p[1]);
    goal.x = (Math.min(...xs) + Math.max(...xs)) / 2; goal.z = (Math.min(...zs) + Math.max(...zs)) / 2;
    goal.d = distanceFor(Math.max(...xs) - Math.min(...xs) + 90, Math.max(...zs) - Math.min(...zs) + 84, free(), pad);
    limit(); wake();
  }

  // ---- State ----
  function applyLight(minute, weather) {
    light = lightAt(minute, weather);
    sun.color.setHex(light.sunColor); sun.intensity = light.sun; sky.color.setHex(light.sky); sky.groundColor.setHex(light.ground); sky.intensity = light.ambient;
    U.uNight.value = light.night; U.uLit.value = light.lit; U.uCloud.value = light.cloud; U.uWind.value = 0.7 + light.wind * 0.3;
    U.uDeep.value.setHex(light.deep); U.uShallow.value.setHex(light.shallow); U.uSkyTint.value.setHex(light.sky); U.uSunTint.value.setHex(light.sunColor);
    U.uSunDir.value.set(...light.direction).normalize();
    rain.visible = light.rain > 0;
    scene.background.setHex(light.night > 0.5 ? 0x061a18 : 0x0a2622); scene.fog.color.copy(scene.background);
    shadowKey = "";
  }
  let clockNow = null, clockGoal = null;
  // New shaders are compiled in the background. Until they are done the last picture stays, or the still one.
  let ready = false, seen = false, turn = 0;
  const picture = () => { if (renderer.shadowMap.enabled) renderer.shadowMap.needsUpdate = true; renderer.render(scene, camera); };
  async function getReady() {
    if (ready) { dryRun(renderer, picture, scene); if (!isWaiting(renderer)) return; }
    const mine = ++turn; ready = false;
    if (!(await prepare(renderer, picture, { root: scene, covered: !seen, cancelled: () => dead || mine !== turn }))) return;
    ready = seen = true; draw.key = null; last = performance.now(); wake();
  }
  async function setState(next) {
    const before = state;
    state = { month: 8, weather: "Açık", minute: 600, ...next };
    wanted = state.city;
    let c = cities.get(state.city);
    if (!c) {
      c = await buildCity(state.city);
      if (dead) return;
      cities.set(state.city, c);
    }
    if (wanted !== c.id) return;
    const moved = shown !== c;
    if (moved) {
      if (shown) scene.remove(shown.group);
      shown = c; city = c.id;
      scene.add(c.group);
      U.uBake.value = c.bake; U.uSize.value.set(c.W, c.H);
      U.uLift.value.fill(0);
      labels.replaceChildren();
      listLabels = c.outlines.map((o) => {
        const el = document.createElement("div");
        el.className = "plaka"; el.hidden = true;
        el.innerHTML = "<i></i><b></b><span></span>";
        el.children[1].textContent = o.name;
        labels.append(el);
        return { o, el, w: 0, on: false };
      });
      named = c.names.map((n) => {
        const el = document.createElement("div");
        el.className = `yer yer-${n.kind}`;
        labels.append(el);
        return { n, el, w: 0, on: false, near: false };
      });
      tongue = "";
      const home = c.byId.get(state.selected) || c.byId.get(state.here) || c.outlines[0];
      goal.x = home.center[0]; goal.z = home.center[1]; goal.d = reach();
      limit();
      Object.assign(view, goal);
      view.d *= still ? 1 : 1.35;
    }
    dressTrees(c, state.month);
    const target = (Number(state.day) || 0) * 1440 + state.minute;
    if (clockNow == null || still || target < clockNow || !before) clockNow = target;
    clockGoal = target;
    applyLight(clockNow, state.weather);
    U.uHere.value = c.byId.get(state.here)?.tile || 0;
    U.uSel.value = state.selected === state.here ? 0 : c.byId.get(state.selected)?.tile || 0;
    const here = c.byId.get(state.here);
    pawn.visible = Boolean(here);
    if (here && !hop) pawn.position.set(here.center[0], TOP, here.center[1]);
    if (before && (before.selected !== state.selected || before.city !== state.city) && !hop) {
      if ((state.route || []).length > 1) frameIds(state.route, 1);
      else focus(state.selected);
    }
    drawRoute();
    writeLabels();
    if (moved) await getReady();
    wake();
  }
  function drawRoute() {
    route = [];
    const path = (state?.route || []).map((k) => shown?.byId.get(k)?.center).filter(Boolean);
    if (path.length > 1) for (let i = 1; i < path.length; i++) {
      const [a, b] = [path[i - 1], path[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(3, Math.round(l / 5.4));
      for (let k = 0; k < n && route.length < DOTS; k++) route.push([a, b, k / n, Math.min(17, 5 + l * 0.12)]);
    }
    dots.count = route.length;
  }
  /** A comfortable reading distance for one district and its neighbours. */
  const reach = () => { const f = free(); return Math.min(330, Math.max(215, distanceFor(f.w < 560 ? 96 : 190, 128, f, 1))); };
  /** Eases toward a district; keeps the player's zoom unless it is far off. */
  function focus(id, zoom) {
    const o = shown?.byId.get(id);
    if (!o) return;
    const near = reach();
    goal.x = o.center[0]; goal.z = o.center[1] + 4;
    goal.d = zoom || (goal.d > near * 1.75 || goal.d < near * 0.5 ? near : goal.d);
    limit(); wake();
  }
  /** Moves the pawn like a hand would: one hop per leg. */
  function travel(path) {
    const pts = path.map((k) => shown?.byId.get(k)?.center).filter(Boolean);
    if (pts.length < 2 || still) return Promise.resolve();
    return new Promise((done) => { hop = { pts, leg: 0, t: 0, done }; wake(); });
  }
  function writeNames() {
    const language = state.language || "tr";
    if (tongue === language) return;
    tongue = language;
    const k = Math.max(0, ["tr", "en", "pl"].indexOf(language));
    for (const l of named) { l.el.textContent = Array.isArray(l.n.text) ? l.n.text[k] : l.n.text; l.w = 0; }
  }
  function writeLabels() {
    writeNames();
    for (const l of listLabels) {
      const marks = (state.marks || []).filter((m) => m.district === l.o.id), key = `${l.o.id === state.here}|${l.o.id === state.selected}|${marks.map((m) => m.icon).join()}|${state.portrait ? 1 : 0}`;
      if (l.key === key) continue;
      l.key = key;
      l.el.className = `plaka${l.o.id === state.here ? " is-here" : ""}${l.o.id === state.selected ? " is-selected" : ""}`;
      l.el.children[0].innerHTML = l.o.id === state.here ? state.portrait || "" : "";
      l.el.children[2].innerHTML = marks.map((m) => m.icon).join("");
      l.weight = (l.o.id === state.here ? 100 : 0) + (l.o.id === state.selected ? 90 : 0) + marks.length * 40;
      l.el.hidden = false; l.w = 0; l.on = false;
    }
  }
  function moveLabels() {
    const f = free();
    for (const l of listLabels) if (!l.w) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }
    for (const l of named) {
      l.near = view.d <= l.n.reach;
      if (!l.near && l.on) { l.on = false; l.el.classList.remove("is-on"); }
      if (l.near && !l.w) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }
    }
    const covered = [...(box.covered || [])];
    const rows = listLabels.map((l) => {
      const lift = U.uLift.value[l.o.tile], here = l.o.id === state?.here, [x, y] = toScreen(l.o.center[0], TOP + lift + (here ? 10.5 : 2.2), l.o.center[1]);
      // No other name is written across the pawn.
      if (here) { const foot = toScreen(l.o.center[0], TOP + lift, l.o.center[1])[1], half = (foot - y) * 0.36; covered.push([x - half, y + 4, x + half, foot + 4]); }
      return { l, x, y, w: l.w, h: l.h, weight: l.weight || 0, distance: Math.hypot(x - f.x, y - f.y) };
    });
    for (const l of named) {
      if (!l.near) continue;
      const [x, y] = toScreen(l.n.at[0], (l.n.kind === "deniz" || l.n.kind === "su" ? 0.4 : l.n.kind === "simge" ? TOP + 0.4 : l.n.tile ? TOP : LOW) + (U.uLift.value[l.n.tile] || 0), l.n.at[1]);
      const drop = l.n.kind === "simge" || l.n.kind === "kopru" ? l.h + 7 : l.h / 2;
      rows.push({ l, x, y: y + drop, w: l.w, h: l.h, weight: l.n.weight, distance: Math.hypot(x - f.x, y - f.y), quiet: true });
    }
    const visible = placeLabels(rows, { left: box.left + 4, top: box.top + 2, right: box.w - box.right - 4, bottom: box.h - box.bottom - 4 }, { max: coarse ? 16 : 34, covered });
    for (const row of rows) {
      const on = visible.has(row), { el } = row.l;
      if (on !== row.l.on) { row.l.on = on; el.classList.toggle("is-on", on); }
      el.style.transform = `translate3d(${row.x.toFixed(1)}px,${row.y.toFixed(1)}px,0)`;
      if (row.quiet) continue;
      row.l.screen = on ? [row.x - row.w / 2, row.y - row.h, row.x + row.w / 2, row.y + 4] : null;
    }
  }

  // ---- Frame ----
  function step(now) {
    raf = 0;
    if (dead || paused) return;
    const moving = Math.abs(goal.x - view.x) + Math.abs(goal.z - view.z) + Math.abs(goal.d - view.d) * 0.5 > 0.08 || hop || dirty || pointers.size || (clockGoal ?? 0) !== clockNow;
    // A hand on the table gets every frame; otherwise it breathes at 30, slower when left
    // alone, and on a phone it rests after a minute until the next touch or move.
    const alone = now - awake;
    if (!moving && coarse && alone > 60000) return;
    if (!moving && !still && now - last < (alone > 12000 ? 66 : 31)) { raf = requestAnimationFrame(step); return; }
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000 || 0.016));
    // A device that needs a fifth of a second for a picture is better served by the flat map.
    if (!force && !still) { heavy = last && now - last > 200 ? heavy + 1 : Math.max(0, heavy - 0.5); if (heavy >= 6) return onLost(); }
    last = now;
    draw(dt, moving);
    measure(dt, moving);
    if (!still) raf = requestAnimationFrame(step);
  }
  let awake = 0, heavy = 0;
  const wake = () => { dirty = true; awake = performance.now(); if (!raf && !dead && !paused) raf = requestAnimationFrame(step); };
  function draw(dt, moving = true) {
    if (!shown || box.w < 2 || !ready) return;
    const ease = still ? 1 : 1 - Math.exp(-dt * 5.2);
    view.x += (goal.x - view.x) * ease; view.z += (goal.z - view.z) * ease; view.d += (goal.d - view.d) * ease;
    U.uTime.value += still ? 0 : dt;
    U.uPulse.value = still ? 0.5 : 0.5 + 0.5 * Math.sin(U.uTime.value * 2.4);
    if (clockNow !== clockGoal) {
      const gap = clockGoal - clockNow;
      clockNow = gap < 2 ? clockGoal : clockNow + Math.max(2, gap * (1 - Math.exp(-dt * 3.4)));
      applyLight(clockNow, state.weather);
    }
    for (const o of shown.outlines) {
      const want = o.tile === U.uSel.value && state.selected !== state.here ? 1.7 : o.tile === U.uHover.value ? 0.7 : 0, lift = U.uLift.value;
      lift[o.tile] += (want - lift[o.tile]) * (still ? 1 : 1 - Math.exp(-dt * 11));
    }
    animate(dt);
    aim();
    const key = `${Math.round(view.x / 6)}|${Math.round(view.z / 6)}|${Math.round(Math.log(view.d) * 14)}|${hop ? now2() : ""}|${shadowKey}`;
    if (renderer.shadowMap.enabled && key !== draw.key) { draw.key = key; shadowKey ||= "s"; castFrom(); renderer.shadowMap.needsUpdate = true; }
    renderer.render(scene, camera);
    moveLabels();
    dirty = false;
    if (moving) onView({ city, d: view.d });
  }
  const now2 = () => Math.floor(U.uTime.value * 12);
  function castFrom() {
    const reach = Math.min(560, Math.max(70, view.d * 0.46)), c = sun.shadow.camera, dir = U.uSunDir.value;
    sun.target.position.set(view.x, TOP, view.z - reach * 0.18);
    sun.position.copy(sun.target.position).addScaledVector(dir, 900);
    c.left = -reach * 1.25; c.right = reach * 1.25; c.top = reach; c.bottom = -reach; c.near = 200; c.far = 1500;
    c.updateProjectionMatrix(); sun.target.updateMatrixWorld();
    sun.shadow.normalBias = 0.2 + reach / 700;
  }
  const deckAt = (tile) => (tile > 0 ? TOP + U.uLift.value[tile] : tile < 0 ? TOP + 1.66 : LOW);
  function animate(dt) {
    const time = U.uTime.value, c = shown;
    if (c.cars.count) {
      c.drivers.forEach((d, i) => {
        d.at += d.way * d.speed * dt;
        if (d.at < 0 || d.at > d.lane.length) { d.way *= -1; d.at = Math.max(0, Math.min(d.lane.length, d.at)); }
        const { at, pts } = d.lane;
        let k = 1;
        while (k < at.length - 1 && at[k] < d.at) k++;
        const a = pts[k - 1], b = pts[k], t = (d.at - at[k - 1]) / (at[k] - at[k - 1] || 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, side = 0.52 * d.way;
        const y = deckAt(a[2]) + (deckAt(b[2]) - deckAt(a[2])) * t;
        quat.setFromEuler(euler.set(0, -Math.atan2(b[1] - a[1], b[0] - a[0]) + (d.way < 0 ? Math.PI : 0), 0));
        c.cars.setMatrixAt(i, m4.compose(v3.set(a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) / l) * side, y + 0.08, a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) / l) * side), quat, s3.set(1.15, 1.1, 1.15)));
      });
      c.cars.instanceMatrix.needsUpdate = true;
      c.cars.material.emissive.setHex(0xffc27a); c.cars.material.emissiveIntensity = light.night * 0.55;
    }
    for (const o of c.boats) {
      if (o.rest > 0) o.rest -= dt;
      else { o.at += (o.way * dt * 5.4) / o.length; if (o.at <= 0 || o.at >= 1) { o.way *= -1; o.at = Math.max(0, Math.min(1, o.at)); o.rest = 5; } }
      const p = o.path.getPointAt(o.at), q = o.path.getTangentAt(o.at);
      o.mesh.position.set(p.x, 0.3 + Math.sin(time * 1.4 + o.length) * 0.09, p.z);
      o.mesh.rotation.set(Math.sin(time * 1.1 + o.length) * 0.03 * light.wind, -Math.atan2(q.z * o.way, q.x * o.way), 0);
      o.wake.visible = o.rest <= 0;
    }
    if (c.gulls) {
      c.gulls.visible = light.night < 0.6 && !light.rain;
      c.flock.forEach((g, i) => {
        const p = g.path.getPointAt(g.at), a = time * g.speed + g.phase, flap = Math.sin(time * 7 + g.phase * 3);
        quat.setFromEuler(euler.set(0, -a, 0.25));
        c.gulls.setMatrixAt(i, m4.compose(v3.set(p.x + Math.cos(a) * g.r, 13 + Math.sin(a * 1.7) * 2, p.z + Math.sin(a) * g.r), quat, s3.set(0.85, 1.6 * flap, 0.85)));
      });
      c.gulls.instanceMatrix.needsUpdate = true;
    }
    if (route.length) {
      const flow = (time * 0.35) % 1;
      route.forEach(([a, b, t0, high], i) => {
        const t = t0 + flow / Math.max(3, route.length), k = Math.min(1, t), y = TOP + 1.4 + 4 * high * k * (1 - k) + (U.uLift.value[U.uSel.value] || 0) * k;
        dots.setMatrixAt(i, m4.compose(v3.set(a[0] + (b[0] - a[0]) * k, y, a[1] + (b[1] - a[1]) * k), quat.identity(), s3.setScalar((view.d / 330) ** 0.7)));
      });
      dots.instanceMatrix.needsUpdate = true;
    }
    if (rain.visible) { rain.material.uniforms.uSpan.value = Math.min(620, view.d * 0.72); rain.material.uniforms.uAt.value.set(view.x, 0, view.z); }
    if (hop) {
      hop.t += dt / 0.52;
      const a = hop.pts[hop.leg], b = hop.pts[hop.leg + 1], t = Math.min(1, hop.t), k = t * t * (3 - 2 * t), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      pawn.position.set(a[0] + (b[0] - a[0]) * k, TOP + 4 * Math.min(16, 6 + l * 0.11) * t * (1 - t), a[1] + (b[1] - a[1]) * k);
      goal.x = pawn.position.x; goal.z = pawn.position.z + 4;
      if (t >= 1) { hop.leg++; hop.t = 0; if (hop.leg >= hop.pts.length - 1) { const { done } = hop; hop = null; dirty = true; done(); } }
    }
    pawn.scale.setScalar(Math.min(1.5, Math.max(0.9, (view.d / 330) ** 0.55)));
  }
  /** Steps quality down when the device cannot keep up. */
  function measure(dt, moving) {
    if (quality !== "auto" || still || !moving) return;
    frames++; since += dt;
    if (frames < 45) return;
    const average = since / frames;
    frames = 0; since = 0;
    slow = average > 1 / 34 ? slow + 1 : Math.max(0, slow - 1);
    if (slow < 2) return;
    slow = 0;
    if (ratioCap > 1.05) ratioCap = Math.max(1, ratioCap - 0.4);
    else if (renderer.shadowMap.enabled) { renderer.shadowMap.enabled = false; sun.castShadow = false; scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; }); getReady(); }
    resize();
  }
  function resize() {
    const r = host.getBoundingClientRect();
    box.w = Math.max(1, Math.round(r.width)); box.h = Math.max(1, Math.round(r.height));
    renderer.setPixelRatio(Math.min(ratioCap, devicePixelRatio || 1));
    renderer.setSize(box.w, box.h, false);
    camera.aspect = box.w / box.h; camera.fov = box.w < box.h ? 34 : 30; camera.updateProjectionMatrix();
    limit(); wake();
  }

  // ---- Hands on the table ----
  const pointers = new Map();
  let grip = null;
  const local = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const tileAt = (px, py) => {
    for (const l of listLabels) if (l.screen && px >= l.screen[0] && px <= l.screen[2] && py >= l.screen[1] && py <= l.screen[3]) return l.o;
    const g = toGround(px, py);
    if (!g || !shown) return null;
    const x = g[0] + shown.W / 2, y = g[1] + shown.H / 2;
    return shown.outlines.find((o) => x >= o.box[0] && x <= o.box[2] && y >= o.box[1] && y <= o.box[3] && o.polys.some((p) => inside(p[0], x, y) && !p.slice(1).some((hole) => inside(hole, x, y)))) || null;
  };
  const middle = () => { const p = [...pointers.values()]; return [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length]; };
  const spread = () => { const p = [...pointers.values()]; return p.length < 2 ? 0 : Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); };
  function regrip(moved = 0) { const m = middle(); grip = { m, ground: toGround(...m), spread: spread(), d: view.d, moved }; }
  function down(e) {
    if (e.button > 0) return;
    canvas.setPointerCapture?.(e.pointerId);
    pointers.set(e.pointerId, local(e));
    Object.assign(goal, view);
    regrip(grip?.moved || 0);
    wake();
  }
  function move(e) {
    const p = local(e);
    if (!pointers.has(e.pointerId)) {
      if (e.pointerType === "mouse") { const o = tileAt(...p), tile = o?.tile || 0; if (tile !== hover) { hover = tile; U.uHover.value = tile; canvas.style.cursor = tile ? "pointer" : "grab"; wake(); } }
      return;
    }
    pointers.set(e.pointerId, p);
    const m = middle();
    grip.moved = Math.max(grip.moved, Math.hypot(m[0] - grip.m[0], m[1] - grip.m[1]) + Math.abs(spread() - grip.spread));
    if (grip.moved < 7) return;
    canvas.style.cursor = "grabbing";
    if (grip.spread && spread()) { view.d = goal.d = (grip.d * grip.spread) / spread(); limit(); view.d = goal.d; aim(); }
    const now = toGround(...m);
    if (now && grip.ground) { goal.x = view.x += grip.ground[0] - now[0]; goal.z = view.z += grip.ground[1] - now[1]; limit(); view.x = goal.x; view.z = goal.z; }
    wake();
  }
  function up(e) {
    if (!pointers.delete(e.pointerId)) return;
    if (pointers.size) return regrip(grip.moved);
    const tap = grip && grip.moved < 7 && e.type === "pointerup";
    grip = null;
    canvas.style.cursor = "grab";
    if (tap) { const o = tileAt(...local(e)); if (o) onSelect(o.id); }
    wake();
  }
  function zoom(factor, px, py) {
    const f = free(), at = [px ?? f.x, py ?? f.y];
    aim();
    const a = toGround(...at), before = view.d, was = goal.d;
    goal.d = was / factor; limit();
    if (a) { const k = 1 - goal.d / was; goal.x += (a[0] - goal.x) * k; goal.z += (a[1] - goal.z) * k; limit(); }
    view.d = before; wake();
  }
  const wheel = (e) => { e.preventDefault(); zoom(Math.exp(-e.deltaY * (e.ctrlKey ? 0.012 : 0.0016)), ...local(e)); };
  const lost = (e) => { e.preventDefault(); onLost(); };
  const leave = () => { if (hover) { hover = 0; U.uHover.value = 0; wake(); } };
  canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("pointerleave", leave); canvas.addEventListener("wheel", wheel, { passive: false }); canvas.addEventListener("webglcontextlost", lost);
  const watcher = new ResizeObserver(resize);
  watcher.observe(host);
  const visibility = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else { last = performance.now(); wake(); } };
  document.addEventListener("visibilitychange", visibility);
  resize();

  return {
    setState, focus, travel, zoom,
    fit: () => { if (shown) { goal.x = goal.z = 0; goal.d = 9999; limit(); wake(); } },
    look: (x, z, d) => { Object.assign(goal, { x, z, d }); Object.assign(view, goal); wake(); },
    insets: (next) => { if (["top", "right", "bottom", "left"].some((k) => Math.abs(box[k] - next[k]) > 1) || String(box.covered) !== String(next.covered)) { Object.assign(box, next); limit(); wake(); } },
    pause: (on) => { if (paused === on) return; paused = on; if (on) { cancelAnimationFrame(raf); raf = 0; } else { last = performance.now(); wake(); } },
    render: (dt = 0) => draw(dt),
    info: () => ({ city, level, ratio: ratioCap, shadows: renderer.shadowMap.enabled, view: { ...view }, triangles: renderer.info.render.triangles, calls: renderer.info.render.calls }),
    locate: (id) => { const o = shown?.byId.get(id); return o ? toScreen(o.center[0], TOP, o.center[1]) : null; },
    destroy() {
      dead = true; cancelAnimationFrame(raf); watcher.disconnect(); document.removeEventListener("visibilitychange", visibility);
      labels.replaceChildren(); renderer.dispose(); canvas.remove();
    },
  };
}
