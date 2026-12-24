// Apartman — 3D estate map: camera, pins, settings and the night torch.
//
// A live three.js model of the estate the player manages: 2, 4 or 10 eight-storey
// blocks around a courtyard, and the eight building systems the simulation tracks.
// Each system's condition shows on the model itself (a leaking roof gets a tarp, a
// failing lift stops between floors, worn electrics make the lamps flicker...),
// open issues float as clickable pins over the part of the estate they concern, and
// Blok A's windows are the named residents' flats. The model and its shaders live
// in bina3d.js; this file owns everything the player touches.
//
// Performance: nothing renders unless something changed (camera, state, resize) or
// an animation is switched on; the loop sleeps while the map is off-screen, in a
// hidden tab or in plan mode. Quality, shadows, animation, a frame cap, labels and
// day/night are player options, saved locally; "Otomatik" picks a level from the
// device and steps down if the frame rate drops.
//
// Pure helpers (layout, anchors, quality, prefs) are exported for node tests; the
// three.js module is only imported in the browser, and any failure there (no
// WebGL, blocked module) falls back to the 2D site plan of plan2d.js.

import { izBakisi, kurSahne, yerNoktasi } from "./bina3d.js";
import { cepheYeni, izDegerleri } from "./izler.js";
import { hava, karma, takvim } from "./takvim.js";
import { blokAdlari } from "./isimler.js";
import { prepare } from "../shared/three-hazirla.mjs";

export const THREE_URL = "/vendor/three/three-0.187.0-apartman.min.mjs";
export const PREF_KEY = "tariklab.apartman.map";

export const BLOCK = { width: 18, depth: 11, floors: 8, floorHeight: 3, pitch: 26, court: 26 };
BLOCK.height = BLOCK.floors * BLOCK.floorHeight;

export const SYSTEM_IDS = ["cati", "asansor", "su", "elektrik", "isitma", "temizlik", "guvenlik", "otopark"];

export const DEFAULT_PREFS = Object.freeze({
  mode: "3d", // "3d" | "plan"
  quality: "auto", // "auto" | "low" | "medium" | "high"
  shadows: true,
  animate: true,
  fps: 60, // 30 | 60
  labels: true,
  residents: true,
  follow: true,
  autoRotate: false,
  time: "night", // "night" | "day"
});

const QUALITY = {
  low: { pixelRatio: 1, antialias: false, shadowSize: 0 },
  medium: { pixelRatio: 1.5, antialias: true, shadowSize: 1024 },
  high: { pixelRatio: 2, antialias: true, shadowSize: 2048 },
};
const QUALITY_ORDER = ["low", "medium", "high"];

export function readPrefs(storage, { reducedMotion = false } = {}) {
  let saved = {};
  try {
    saved = JSON.parse(storage?.getItem(PREF_KEY) || "{}") || {};
  } catch {
    saved = {};
  }
  const prefs = { ...DEFAULT_PREFS, animate: reducedMotion ? false : DEFAULT_PREFS.animate };
  if (["3d", "plan"].includes(saved.mode)) prefs.mode = saved.mode;
  if (saved.anyway === true) prefs.anyway = true;
  if (["auto", ...QUALITY_ORDER].includes(saved.quality)) prefs.quality = saved.quality;
  if ([30, 60].includes(saved.fps)) prefs.fps = saved.fps;
  if (["night", "day"].includes(saved.time)) prefs.time = saved.time;
  for (const key of ["shadows", "animate", "labels", "residents", "follow", "autoRotate"]) {
    if (typeof saved[key] === "boolean") prefs[key] = saved[key];
  }
  return prefs;
}

/** Without a graphics card one frame of the estate can take seconds: the plan comes first, 3D stays a press away. */
export function startMode(prefs, env = {}) {
  return env.software && !prefs.anyway ? "plan" : prefs.mode;
}

export function writePrefs(storage, prefs) {
  try {
    storage?.setItem(PREF_KEY, JSON.stringify(prefs));
    return true;
  } catch {
    return false;
  }
}

/** Device-based starting quality for "Otomatik". */
export function resolveQuality(pref, env = {}) {
  if (QUALITY_ORDER.includes(pref)) return pref;
  if (env.software) return "low"; // many cores do not make up for a missing graphics card
  const cores = env.cores || 4;
  const memory = env.memory || 4;
  if (env.mobile) return cores >= 8 && memory >= 6 ? "medium" : "low";
  if (cores >= 8 && memory >= 8) return "high";
  return cores <= 2 || memory <= 2 ? "low" : "medium";
}

export function lowerQuality(level) {
  const index = QUALITY_ORDER.indexOf(level);
  return index > 0 ? QUALITY_ORDER[index - 1] : "low";
}

/** How long a slow picture is put up with: a few seconds as a rule, none when the page itself hangs. */
export function patience(fps) {
  return fps < 8 ? 1 : 3;
}

export function qualitySettings(level, devicePixelRatio = 1) {
  const base = QUALITY[level] || QUALITY.medium;
  return { ...base, pixelRatio: Math.min(base.pixelRatio, Math.max(1, devicePixelRatio || 1)) };
}

export function conditionBand(condition) {
  const c = Number(condition) || 0;
  return c >= 60 ? "good" : c >= 45 ? "fair" : "bad";
}

export function conditionColor(condition) {
  return { good: 0x6fbf8a, fair: 0xe2b45c, bad: 0xd8644f }[conditionBand(condition)];
}

/**
 * Two facing rows of blocks across a courtyard (north row faces +z, south row -z),
 * a service strip to the west (boiler house, transformer, water tank) and the car
 * park with the guarded entrance to the east. Units are metres.
 */
export function estateLayout(blockCount = 2) {
  const n = Math.max(1, Math.min(12, Math.round(Number(blockCount) || 2)));
  const cols = Math.ceil(n / 2);
  const halfW = (cols * BLOCK.pitch) / 2;
  const rowZ = BLOCK.court / 2 + BLOCK.depth / 2;
  const blocks = [];
  for (let i = 0; i < n; i += 1) {
    const north = i % 2 === 0;
    const col = Math.floor(i / 2);
    const rowCount = north ? cols : Math.floor(n / 2);
    const x = (col - (rowCount - 1) / 2) * BLOCK.pitch;
    blocks.push({ id: String.fromCharCode(65 + i), index: i, x, z: north ? -rowZ : rowZ, rot: north ? 0 : Math.PI });
  }
  const a = blocks[0];
  const H = BLOCK.height;
  const west = -halfW - 9;
  const east = halfW + 12;
  const anchors = {
    cati: [a.x, H + 3.2, a.z],
    asansor: [a.x + BLOCK.width / 2 + 1.9, 14.5, a.z + 1.5],
    su: [west, 6.4, 8],
    elektrik: [west, 4, 0.5],
    isitma: [west - 1.5, 13, -8],
    temizlik: [halfW - 3, 3.4, -5.5],
    guvenlik: [east - 6, 5, 13.5],
    otopark: [east, 3.2, -6],
    court: [0, 3, 0],
  };
  // Footprint of what is actually built (service strip to car park, front of one
  // row to the back of the other); `tall` is the x-span that rises to roof height.
  const extent = { minX: west - 5, maxX: east + 11.5, minZ: -rowZ - BLOCK.depth / 2 - 1, maxZ: rowZ + BLOCK.depth / 2 + 1 };
  const tall = { minX: -halfW, maxX: halfW + 3 };
  return { count: n, cols, halfW, rowZ, blocks, anchors, extent, tall, west, east };
}

/** Block-local x of a front window: 3 windows per flat, 2 flats per floor. */
export function windowX(slot) {
  return [-7.2, -4.8, -2.4, 2.4, 4.8, 7.2][slot];
}

/** Where each named resident lives: Blok A, their floor, left or right flat. */
export function residentFlats(residents = []) {
  const taken = new Map();
  const flats = [];
  for (const resident of residents) {
    const floor = Math.max(0, Math.min(BLOCK.floors - 1, Math.round(Number(resident.floor) || 0)));
    const used = taken.get(floor) || 0;
    if (used >= 2) continue;
    taken.set(floor, used + 1);
    flats.push({ id: resident.id, block: 0, floor, flat: used });
  }
  return flats;
}

function toWorld(block, lx, y, lz) {
  const c = Math.cos(block.rot);
  const s = Math.sin(block.rot);
  return [block.x + lx * c + lz * s, y, block.z - lx * s + lz * c];
}

export function flatAnchor(flat, layout) {
  const block = layout.blocks[flat.block] || layout.blocks[0];
  const y = flat.floor * BLOCK.floorHeight + 1.6;
  return toWorld(block, windowX(flat.flat * 3 + 1), y, BLOCK.depth / 2 + 1.4);
}

/**
 * Pin positions for open issues: over the system they concern, else at the flat of
 * the first resident involved, else in the courtyard. Pins sharing a spot stack.
 */
export function issueAnchors(issues = [], residents = [], layout = estateLayout(2)) {
  const flats = new Map(residentFlats(residents).map((flat) => [flat.id, flat]));
  const stacks = new Map();
  return issues.map((issue) => {
    let key = issue.system && layout.anchors[issue.system] ? issue.system : null;
    let base = key ? layout.anchors[key] : null;
    if (!base) {
      const flat = (issue.parties || []).map((id) => flats.get(id)).find(Boolean);
      if (flat) {
        key = `flat:${flat.id}`;
        base = flatAnchor(flat, layout);
      }
    }
    if (!base) {
      key = "court";
      base = layout.anchors.court;
    }
    const depth = stacks.get(key) || 0;
    stacks.set(key, depth + 1);
    return { id: issue.id, issue, key, pos: [base[0], base[1] + depth * 2.6, base[2]] };
  });
}

/** Deterministic 0..1 hash, so lit windows don't reshuffle on every redraw. */
export function hash01(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

// ---------------------------------------------------------------------------
// Browser part

let THREE = null;
let loading = null;

function loadThree() {
  if (THREE) return Promise.resolve(THREE);
  if (!loading) {
    loading = import(THREE_URL)
      .then((mod) => (THREE = mod))
      .catch(() => null);
  }
  return loading;
}

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/** The browser draws without a graphics card (or with a blocked one). */
function softwareRenderer() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    const info = gl?.getExtension("WEBGL_debug_renderer_info");
    const name = String(gl?.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || "");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
  } catch {
    return false;
  }
}

function deviceEnv() {
  const coarse = window.matchMedia?.("(pointer: coarse)").matches;
  // Safari keeps the memory to itself; a three-times screen marks the phones that can carry the reflections.
  const apple = coarse && !navigator.deviceMemory && /iPhone|iPad|Macintosh/.test(navigator.userAgent) && window.devicePixelRatio >= 2;
  return {
    cores: apple ? 8 : navigator.hardwareConcurrency || 4,
    memory: navigator.deviceMemory || (apple ? 6 : coarse ? 3 : 8),
    mobile: Boolean(coarse && Math.min(screen.width, screen.height) < 820),
    software: softwareRenderer(),
  };
}

/** Signs are painted with the game's own typeface; wait for it, but not for long. */
function fontlar() {
  if (!document.fonts?.load) return Promise.resolve();
  const wait = new Promise((done) => setTimeout(done, 1500));
  return Promise.race([Promise.all([document.fonts.load('700 40px "Bodoni Moda"', "ŞIĞİ"), document.fonts.load('700 40px "Hanken Grotesk"', "ŞIĞİ")]).catch(() => null), wait]);
}

const esc = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

/**
 * @param {object} options
 * @param {(tr: string, en: string) => string} options.t  game's TR/EN text helper
 * @param {(value: string) => string} options.label        localizes data strings (part names, titles)
 * @param {(hooks: object) => object} options.plan         makes the 2D map (fallback / plan mode), once, when first needed
 * @param {(issueId: string) => void} options.onFocusIssue
 */
export function createEstateMap({ t, label = (v) => v, plan, onFocusIssue, onResident, pinFace, demo: firstDemo = null }) {
  let demo = firstDemo; // menu backdrop: { hava?, view? } hides the pins and holds the sky still
  let held = false;
  const storage = (() => {
    try {
      return window.localStorage;
    } catch {
      return null;
    }
  })();
  const reducedMotion = Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  const prefs = readPrefs(storage, { reducedMotion });
  const env = deviceEnv();
  prefs.mode = startMode(prefs, env);
  // "Automatic" starts from what this device managed last time.
  const OGRENILEN = `${PREF_KEY}.oto`;
  const ogren = (deger) => { try { storage?.setItem(OGRENILEN, deger); } catch { /* private mode */ } };
  let kisik = false; // the last step down: fewer pixels, half the frames
  const otomatik = () => { let bilinen = null; try { bilinen = storage?.getItem(OGRENILEN); } catch { /* private mode */ } kisik = env.software || bilinen === "kisik"; const ilk = resolveQuality("auto", env); return kisik ? "low" : QUALITY_ORDER.includes(bilinen) && QUALITY_ORDER.indexOf(bilinen) < QUALITY_ORDER.indexOf(ilk) ? bilinen : ilk; };
  const kaliteSec = (pref) => { if (pref === "auto") return otomatik(); kisik = false; return resolveQuality(pref, env); };
  let quality = kaliteSec(prefs.quality);
  let webgl = supportsWebGL();

  const el = document.createElement("div");
  el.className = "estate-map";
  el.innerHTML = `
    <div class="estate-stage">
      <canvas class="estate-canvas" tabindex="0"></canvas>
      <div class="estate-labels"></div>
      <div class="estate-tip" hidden></div>
      <p class="estate-loading"></p>
    </div>
    <div class="estate-plan" hidden></div>
    <div class="estate-toolbar" role="toolbar"></div>
    <div class="estate-settings" hidden></div>
    <p class="estate-status" aria-live="polite"></p>`;
  const stage = el.querySelector(".estate-stage");
  let canvas = el.querySelector(".estate-canvas");
  const labelsEl = el.querySelector(".estate-labels");
  const tip = el.querySelector(".estate-tip");
  const planEl = el.querySelector(".estate-plan");
  let planView = null; // made the first time somebody looks at it
  const toolbar = el.querySelector(".estate-toolbar");
  const settings = el.querySelector(".estate-settings");
  const status = el.querySelector(".estate-status");
  const loadingEl = el.querySelector(".estate-loading");

  let state = null;
  let focusId = null;
  let openIssues = [];
  let layout = null;
  let layoutCount = 0;
  let worldName = "";
  let touring = false;
  let world = null; // three.js scene graph, built lazily
  let renderer = null;
  let raf = 0;
  let visible = true;
  let destroyed = false;
  let lastFrame = 0;
  let clock = 0;
  let langKey = "";
  let statusTimer = 0;
  const perf = { frames: 0, since: 0, fps: 0, slowFor: 0 };

  const say = (message) => {
    status.textContent = message;
    clearTimeout(statusTimer);
    if (message) statusTimer = setTimeout(() => (status.textContent = ""), 4200);
  };
  // What a missing graphics card decided is not the player's choice; the next visit looks again.
  const savePrefs = () => writePrefs(storage, env.software && !prefs.anyway ? { ...prefs, mode: "3d" } : prefs);

  // ---------------------------------------------------------------- camera rig
  const rig = {
    theta: Math.PI * 0.22,
    phi: 0.92,
    radius: 80,
    target: [0, 4, 0],
    goal: { theta: Math.PI * 0.22, phi: 0.92, radius: 80, target: [0, 4, 0] },
    minR: 16,
    maxR: 220,
  };
  function fitRadius() {
    if (!layout) return 80;
    const w = layout.extent.maxX - layout.extent.minX;
    const d = layout.extent.maxZ - layout.extent.minZ;
    const aspect = stage.clientWidth / Math.max(1, stage.clientHeight) || 1.3;
    // Fit the estate's footprint, seen at ~50° from above, into a 40° vertical FOV.
    return Math.max(70, Math.max(w / Math.max(0.75, Math.min(aspect, 1.8)), d * 1.15) * 1.35);
  }
  /**
   * Smallest camera distance at which the whole estate (its footprint up to roof
   * height) fits the current viewport from the given angles, by binary search on
   * the projected corners. Falls back to a footprint estimate before the scene exists.
   */
  function fitView(theta, phi, target, box = null) {
    if (!world || !stage.clientWidth || !stage.clientHeight) return { radius: fitRadius(), target };
    const T = THREE;
    const e = layout.extent;
    const corners = [];
    if (box) for (const x of [box[0], box[3]]) for (const y of [box[1], box[4]]) for (const z of [box[2], box[5]]) corners.push(new T.Vector3(x, y, z));
    else for (const x of [e.minX, e.maxX]) for (const z of [e.minZ, e.maxZ]) corners.push(new T.Vector3(x, 0, z));
    if (!box) for (const x of [layout.tall.minX, layout.tall.maxX]) for (const z of [e.minZ, e.maxZ]) corners.push(new T.Vector3(x, BLOCK.height + 4, z));
    const cam = world.camera;
    const aspect = stage.clientWidth / stage.clientHeight;
    cam.aspect = aspect;
    cam.updateProjectionMatrix();
    // Portrait phones: let the far ends of the service strip / car park crop a little
    // rather than shrinking the blocks to a sliver.
    // Room at the top for the strip that sits over the picture.
    const roof = box && !demo && !touring ? Math.max(0.6, 1 - (stage.clientWidth < 620 ? 100 : 170) / stage.clientHeight) : 0.9;
    // The night round keeps its panel at the bottom of the picture.
    const yatik = stage.clientHeight < 480 && stage.clientWidth > stage.clientHeight;
    const floor = touring && !yatik ? -1 + (2 * ((document.querySelector(".tur-panel, .tur-sahne")?.offsetHeight || (stage.clientWidth < 700 ? 246 : 130)) + 18)) / stage.clientHeight : -0.96;
    const kay = touring && yatik ? 0.45 : 0;
    const xLimit = kay ? 0.62 : box ? 1 : aspect < 0.9 ? 1.18 : 0.96;
    const v = new T.Vector3();
    const look = (r, tg) => {
      const sp = Math.sin(phi);
      cam.position.set(tg[0] + r * sp * Math.sin(theta), tg[1] + r * Math.cos(phi), tg[2] + r * sp * Math.cos(theta));
      cam.lookAt(tg[0], tg[1], tg[2]);
      cam.updateMatrixWorld();
    };
    const bounds = () => {
      const b = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity, behind: false };
      for (const c of corners) {
        v.copy(c).project(cam);
        if (v.z >= 1) b.behind = true;
        b.x0 = Math.min(b.x0, v.x);
        b.x1 = Math.max(b.x1, v.x);
        b.y0 = Math.min(b.y0, v.y);
        b.y1 = Math.max(b.y1, v.y);
      }
      return b;
    };
    const search = (tg) => {
      let lo = 15;
      let hi = 900;
      for (let i = 0; i < 18; i += 1) {
        const mid = (lo + hi) / 2;
        look(mid, tg);
        const b = bounds();
        const ok = !b.behind && b.x0 >= -xLimit && b.x1 <= xLimit && b.y0 >= floor && b.y1 <= roof;
        if (ok) hi = mid;
        else lo = mid;
      }
      return hi;
    };
    let tg = [...target];
    let radius = search(tg);
    // Re-centre: shift the target so the estate sits in the middle of the frame,
    // then fit again from there.
    for (let pass = 0; pass < 2; pass += 1) {
      look(radius, tg);
      const b = bounds();
      const half = radius * Math.tan(((cam.fov * Math.PI) / 180) / 2);
      const cx = ((b.x0 + b.x1) / 2) * half * aspect;
      const cy = ((b.y0 + b.y1) / 2 - (roof + floor) / 2) * half;
      const m = cam.matrixWorld.elements;
      tg = [tg[0] + m[0] * cx + m[4] * cy, tg[1] + m[1] * cx + m[5] * cy, tg[2] + m[2] * cx + m[6] * cy];
      radius = search(tg);
    }
    if (kay) {
      // Held sideways, the panel takes the right half: the building moves to the left one.
      look(radius, tg);
      const m = cam.matrixWorld.elements;
      const cx = kay * radius * Math.tan(((cam.fov * Math.PI) / 180) / 2) * aspect;
      tg = [tg[0] + m[0] * cx, tg[1] + m[1] * cx, tg[2] + m[2] * cx];
    }
    return { radius, target: tg };
  }
  let lastPreset = "bina";
  let showTimer = 0;
  let userMoved = false;
  function preset(name, instant = false) {
    lastPreset = name;
    userMoved = false;
    const e = layout?.extent || { minX: 0, maxX: 0, minZ: 0, maxZ: 0 };
    const center = [(e.minX + e.maxX) / 2, 2, (e.minZ + e.maxZ) / 2];
    const a = layout?.blocks?.[0] || { x: 0, z: 0 };
    const tall = stage.clientHeight > stage.clientWidth;
    const front = a.z + BLOCK.depth / 2;
    const wide = stage.clientWidth / Math.max(1, stage.clientHeight);
    const presets = {
      iso: { theta: Math.PI * 0.25, phi: 1.2, target: center, close: tall ? 0.74 : 0.86 },
      // Blok A from across the court, name on the gable, neighbours in their windows.
      bina: { theta: Math.PI * 0.205, phi: 1.36, target: [a.x + 2, 11, front], box: [a.x - BLOCK.width / 2 - 1, 0, a.z - 4, a.x + BLOCK.width / 2 + (wide > 1.25 ? 7 : 2.6), BLOCK.height + 5, front + (wide > 1.25 ? 9 : 4)] },
      // Night round: court, car park and the front of Blok A, close enough to hear.
      tur: { theta: Math.PI * 0.25, phi: 1.17, target: [a.x + 6, 8, a.z + 8], box: [a.x - BLOCK.width / 2, 0, a.z - 4, wide > 1.1 ? e.maxX - 4 : a.x + BLOCK.width / 2 + 10, BLOCK.height, wide > 1.1 ? 12 : 4] },
      top: { theta: 0, phi: 0.1, target: [center[0], 0, center[2]] },
      court: { theta: Math.PI * 0.5, phi: 1.28, target: [0, 6, 0], radius: 44 },
    };
    const p = presets[name] || presets.bina;
    const fitted = fitView(p.theta, p.phi, p.target, p.box);
    if (!p.radius) Object.assign(p, fitted, { radius: fitted.radius * (p.close || 1) });
    world?.kesit(name === "bina" ? 9.5 : null);
    rig.maxR = Math.max(140, fitted.radius * 1.8);
    Object.assign(rig.goal, { theta: p.theta, phi: p.phi, radius: p.radius, target: [...p.target] });
    if (instant) Object.assign(rig, { theta: p.theta, phi: p.phi, radius: p.radius, target: [...p.target] });
    invalidate();
  }
  function clampGoal() {
    rig.goal.phi = Math.max(0.08, Math.min(1.42, rig.goal.phi));
    rig.goal.radius = Math.max(rig.minR, Math.min(rig.maxR, rig.goal.radius));
    if (layout) {
      const e = layout.extent;
      rig.goal.target[0] = Math.max(e.minX - 10, Math.min(e.maxX + 10, rig.goal.target[0]));
      rig.goal.target[2] = Math.max(e.minZ - 10, Math.min(e.maxZ + 10, rig.goal.target[2]));
      rig.goal.target[1] = Math.max(-20, Math.min(BLOCK.height + 20, rig.goal.target[1]));
    }
  }
  /** Eases the camera toward its goal; returns true while still moving. */
  function stepRig(dt) {
    const k = 1 - Math.pow(0.0008, dt);
    let moving = false;
    const ease = (from, to) => {
      const next = from + (to - from) * k;
      if (Math.abs(to - next) > 1e-4) moving = true;
      return Math.abs(to - next) > 1e-4 ? next : to;
    };
    rig.theta = ease(rig.theta, rig.goal.theta);
    rig.phi = ease(rig.phi, rig.goal.phi);
    rig.radius = ease(rig.radius, rig.goal.radius);
    for (let i = 0; i < 3; i += 1) rig.target[i] = ease(rig.target[i], rig.goal.target[i]);
    return moving;
  }
  function applyCamera() {
    const { camera } = world;
    // A hand-held breath, only while the picture is alive anyway.
    const theta = rig.theta + (prefs.animate && !drag ? Math.sin(clock * 0.13) * 0.022 : 0);
    const sp = Math.sin(rig.phi);
    camera.position.set(
      rig.target[0] + rig.radius * sp * Math.sin(theta),
      Math.max(1.4, rig.target[1] + rig.radius * Math.cos(rig.phi)),
      rig.target[2] + rig.radius * sp * Math.cos(theta),
    );
    camera.lookAt(rig.target[0], rig.target[1], rig.target[2]);
    world.U.uMerkez.value.set(rig.target[0], 0, rig.target[2]);
  }
  function pan(dx, dy) {
    const scale = rig.radius / Math.max(200, stage.clientHeight) * 1.1;
    const c = Math.cos(rig.theta);
    const s = Math.sin(rig.theta);
    rig.goal.target[0] += (-dx * c - dy * s) * scale;
    rig.goal.target[2] += (dx * s - dy * c) * scale;
    clampGoal();
  }

  // ------------------------------------------------------------- UI chrome
  function segmented(name, value, options) {
    return `<div class="estate-seg" role="group" data-pref="${name}">${options
      .map(([v, text]) => `<button type="button" data-value="${v}" aria-pressed="${String(v) === String(value)}">${esc(text)}</button>`)
      .join("")}</div>`;
  }
  function toggle(name, text, extra = "") {
    return `<label class="estate-check"><input type="checkbox" data-pref="${name}" ${prefs[name] ? "checked" : ""} ${extra}> <span>${esc(text)}</span></label>`;
  }
  function renderChrome() {
    const is3d = prefs.mode === "3d" && webgl;
    toolbar.innerHTML = `
      ${is3d ? `<button type="button" data-cam="iso" title="${esc(t("Bütün site", "The whole estate"))}">${esc(t("Site", "Estate"))}</button>
      <button type="button" data-cam="bina" title="${esc(t("A bloğun önü", "Front of block A"))}">${esc(t("Bina", "Building"))}</button>
      <button type="button" data-cam="top" title="${esc(t("Kuş bakışı", "Top-down"))}">${esc(t("Kuş bakışı", "Top-down"))}</button>
      <button type="button" data-cam="court" title="${esc(t("Avludan bakış", "Courtyard view"))}">${esc(t("Avlu", "Court"))}</button>` : `<button type="button" data-cam="iso" title="${esc(t("Bütün site", "The whole estate"))}">${esc(t("Site", "Estate"))}</button>
      <button type="button" data-cam="bina" title="${esc(t("A bloğun önü", "Front of block A"))}">${esc(t("Bina", "Building"))}</button>
      <button type="button" data-zoom="-1" title="${esc(t("Uzaklaş", "Zoom out"))}" aria-label="${esc(t("Uzaklaş", "Zoom out"))}">−</button>
      <button type="button" data-zoom="1" title="${esc(t("Yakınlaş", "Zoom in"))}" aria-label="${esc(t("Yakınlaş", "Zoom in"))}">+</button>`}
      <button type="button" data-act="mode" aria-pressed="${!is3d}" ${webgl ? "" : "disabled"}>${esc(is3d ? t("2D plan", "2D plan") : t("3D", "3D"))}</button>
      <button type="button" data-act="expand" aria-pressed="${el.classList.contains("is-expanded")}" title="${esc(t("Haritayı büyüt", "Expand map"))}" aria-label="${esc(t("Haritayı büyüt", "Expand map"))}">⤢</button>
      <button type="button" data-act="settings" aria-expanded="${!settings.hidden}" title="${esc(t("Harita ayarları", "Map settings"))}" aria-label="${esc(t("Harita ayarları", "Map settings"))}">⚙</button>`;
    const autoName = { low: t("Düşük", "Low"), medium: t("Orta", "Medium"), high: t("Yüksek", "High") }[quality];
    const lowShadows = quality === "low";
    settings.innerHTML = `
      <div class="estate-settings__head"><strong>${esc(t("Harita ayarları", "Map settings"))}</strong><button type="button" data-act="settings" aria-label="${esc(t("Kapat", "Close"))}">✕</button></div>
      <div class="estate-row"><span>${esc(t("Görünüm", "View"))}</span>${segmented("mode", prefs.mode, [["3d", "3D"], ["plan", t("2D plan", "2D plan")]])}</div>
      <div class="estate-row"><span>${esc(t("Kalite", "Quality"))}</span>${segmented("quality", prefs.quality, [["auto", `${t("Otomatik", "Auto")}${prefs.quality === "auto" ? ` · ${autoName}` : ""}`], ["low", t("Düşük", "Low")], ["medium", t("Orta", "Medium")], ["high", t("Yüksek", "High")]])}</div>
      <div class="estate-row"><span>${esc(t("Saat", "Time"))}</span>${segmented("time", prefs.time, [["night", t("Gece", "Night")], ["day", t("Gündüz", "Day")]])}</div>
      <div class="estate-row"><span>${esc(t("Kare sınırı", "Frame cap"))}</span>${segmented("fps", prefs.fps, [[30, "30 fps"], [60, "60 fps"]])}</div>
      <div class="estate-checks">
        ${toggle("shadows", lowShadows ? t("Gölgeler (düşük kalitede kapalı)", "Shadows (off on low quality)") : t("Gölgeler", "Shadows"), lowShadows ? "disabled" : "")}
        ${toggle("animate", t("Animasyon (asansör, duman, lambalar)", "Animation (lift, smoke, lamps)"))}
        ${toggle("labels", t("Sistem etiketleri", "System labels"))}
        ${toggle("residents", t("Sakin pencereleri (güvene göre renk)", "Resident windows (coloured by trust)"))}
        ${toggle("follow", t("Seçilen meseleye kamerayla git", "Move the camera to the selected issue"))}
        ${toggle("autoRotate", t("Yavaşça döndür", "Slowly rotate"))}
      </div>
      <p class="estate-perf" data-perf></p>
      <p class="estate-hint">${esc(!is3d ? t("Sürükle: kaydır · Tekerlek / sıkıştır: yakınlaş · Ok tuşları, + / −, 0: sıfırla", "Drag: move · Wheel / pinch: zoom · Arrow keys, + / −, 0: reset") : t("Sürükle: döndür · Sağ tık / iki parmak: kaydır · Tekerlek / sıkıştır: yakınlaş · Ok tuşları, + / −, 0: sıfırla", "Drag: rotate · Right-drag / two fingers: pan · Wheel / pinch: zoom · Arrow keys, + / −, 0: reset"))}</p>`;
    loadingEl.textContent = world && (ready || world.acildi) ? "" : t("3D harita yükleniyor…", "Loading the 3D map…");
    canvas.setAttribute("aria-label", t("Sitenin 3D haritası. Ok tuşlarıyla döndür, artı ve eksiyle yakınlaş.", "3D map of the estate. Arrow keys rotate, plus and minus zoom."));
    updatePerfText();
  }
  function updatePerfText() {
    const node = settings.querySelector("[data-perf]");
    if (!node) return;
    if (!renderer || prefs.mode !== "3d") {
      node.textContent = !webgl ? t("Bu tarayıcıda WebGL yok; 2D plan gösteriliyor.", "WebGL is unavailable in this browser; showing the 2D plan.")
        : env.software ? t("Ekran kartı kullanılamıyor; 2D plan açıldı. 3D seçersen yavaş çalışabilir.", "No graphics card is available, so the 2D plan is shown. You can choose 3D, but it may be slow.") : "";
      return;
    }
    const info = renderer.info.render;
    const fps = perf.fps ? `${Math.round(perf.fps)} fps · ` : "";
    node.textContent = `${t("Performans", "Performance")}: ${fps}${info.calls} ${t("çizim çağrısı", "draw calls")} · ${Math.round(info.triangles / 1000)}k ${t("üçgen", "triangles")}`;
  }

  toolbar.addEventListener("click", onChromeClick);
  settings.addEventListener("click", onChromeClick);
  settings.addEventListener("change", (event) => {
    const input = event.target.closest("input[data-pref]");
    if (!input) return;
    setPref(input.dataset.pref, input.checked);
  });
  function onChromeClick(event) {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.cam) {
      if (el.dataset.mode === "plan") planView?.bak(button.dataset.cam);
      else preset(button.dataset.cam);
      return;
    }
    if (button.dataset.zoom) {
      planView?.yakinlas(Number(button.dataset.zoom));
      return;
    }
    const seg = button.closest("[data-pref]");
    if (seg && button.dataset.value != null) {
      const name = seg.dataset.pref;
      const value = name === "fps" ? Number(button.dataset.value) : button.dataset.value;
      setPref(name, value);
      return;
    }
    if (button.dataset.act === "settings") {
      openSettings(settings.hidden);
      if (!settings.hidden) settings.querySelector("button, input")?.focus();
    } else if (button.dataset.act === "expand") {
      setExpanded(!el.classList.contains("is-expanded"));
    } else if (button.dataset.act === "mode") {
      setPref("mode", prefs.mode === "3d" ? "plan" : "3d");
    }
  }
  /** The panel has to rise above the rest of the page, so the page is told as well. */
  function openSettings(on) {
    if (settings.hidden === !on) return;
    settings.hidden = !on;
    document.body.classList.toggle("estate-settings-open", on);
    renderChrome();
  }
  function setExpanded(on) {
    el.classList.toggle("is-expanded", on);
    document.body.classList.toggle("estate-map-open", on);
    renderChrome();
    if (!planEl.hidden) drawPlan();
    resize();
    if (on) (planEl.hidden ? canvas : planView?.el)?.focus({ preventScroll: true });
  }
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !el.isConnected) return;
    if (!settings.hidden) openSettings(false);
    else if (el.classList.contains("is-expanded")) setExpanded(false);
  });

  function setPref(name, value) {
    prefs[name] = value;
    if (name === "mode" && env.software) prefs.anyway = value === "3d";
    savePrefs();
    if (name === "quality") {
      perf.slowFor = 0;
      if (value === "auto") ogren("");
      applyQuality(kaliteSec(value));
    }
    if (name === "mode") applyMode();
    if (name === "time" && world) applyTime();
    if (name === "shadows" && world) applyShadows();
    if (name === "residents" && world) applyState();
    if (name === "labels") syncLabels();
    if (["labels", "time"].includes(name) && !planEl.hidden) drawPlan();
    renderChrome();
    invalidate();
  }

  // ------------------------------------------------------------- 3D world
  function makeRenderer() {
    const q = qualitySettings(quality, window.devicePixelRatio);
    if (renderer) {
      const next = canvas.cloneNode(false);
      renderer.dispose();
      renderer.forceContextLoss?.();
      canvas.replaceWith(next);
      canvas = next;
      bindCanvas();
    }
    seen = false;
    renderer = new THREE.WebGLRenderer({ canvas, antialias: q.antialias, powerPreference: quality === "low" ? "low-power" : "high-performance" });
    renderer.setPixelRatio(q.pixelRatio * (kisik ? 0.72 : 1));
    canvas.addEventListener("webglcontextlost", (event) => {
      if (event.target !== canvas || destroyed) return; // an old canvas we let go of ourselves
      event.preventDefault();
      say(t("Grafik bağlamı kayboldu; tarayıcı geri getirince harita yeniden çizilecek.", "Graphics context lost; the map redraws when the browser restores it."));
    });
    canvas.addEventListener("webglcontextrestored", () => { seen = false; if (world) getReady(); });
  }

  const level3d = () => (quality === "low" ? 0 : quality === "medium" ? 1 : 2);
  function applyQuality(level) {
    const before = quality;
    quality = level;
    if (!world) return;
    keepPicture();
    const q = qualitySettings(quality, window.devicePixelRatio);
    if (qualitySettings(before).antialias !== q.antialias) makeRenderer();
    renderer.setPixelRatio(q.pixelRatio * (kisik ? 0.72 : 1));
    world.kalite(level3d());
    applyShadows();
    resize();
    if (world.acildi) getReady();
  }
  // The shaders of a new scene, or of another quality, are compiled in the background. Until they are done nothing is
  // drawn: the last picture stays, and the page answers.
  let ready = false;
  let seen = false;
  let turn = 0;
  let still = null;
  // Another quality empties the canvas, or needs a new one. Until it has its own picture, the last one stands in.
  function keepPicture() {
    if (still || !ready) return;
    world.ciz(renderer);
    still = document.createElement("canvas");
    Object.assign(still, { className: "estate-canvas", width: canvas.width, height: canvas.height });
    still.setAttribute("aria-hidden", "true");
    still.style.cssText = "position: absolute; inset: 0; pointer-events: none;";
    still.getContext("2d").drawImage(canvas, 0, 0);
    canvas.before(still);
  }
  async function getReady() {
    const mine = ++turn;
    const scene = world;
    ready = false;
    if (still || !seen) canvas.style.opacity = "0";
    const done = await prepare(renderer, () => scene.ciz(renderer), { root: scene.scene, covered: true, cancelled: () => destroyed || mine !== turn || world !== scene });
    if (!done) return;
    scene.tazele();
    scene.ciz(renderer);
    ready = seen = true;
    canvas.style.opacity = "";
    still?.remove();
    still = null;
    lastFrame = 0;
    loadingEl.textContent = "";
    invalidate();
  }
  function applyShadows() {
    world.golge(prefs.shadows && quality !== "low");
  }

  /** The hour follows the evenings already spent; the sky follows the save's own weather. */
  function applyTime() {
    if (!world || !state) return;
    const a = state.apt;
    const spent = a ? 1 - a.aksam / Math.max(1, a.aksamMax) : 0.5;
    const saat = prefs.time === "day" ? "gunduz" : spent >= 0.99 ? "derin" : spent > 0.01 ? "gece" : "aksam";
    const seed = state.meta?.seed || 1;
    world.ortam({ saat, hava: demo?.hava || hava(seed, state.week || 1), mevsim: takvim(state.week || 1).mevsim });
  }

  /** Lights, televisions and silhouettes of the sixteen named flats. */
  function flatLights() {
    const seed = state.meta?.seed || 1;
    const spent = state.apt ? state.apt.aksamMax - state.apt.aksam : 1;
    const power = state.building?.parts?.find((p) => p.id === "elektrik")?.condition ?? 60;
    const flats = Array.from({ length: 16 }, (_, i) => {
      const z = karma(seed, (state.week || 1) * 41 + spent * 7 + i * 13);
      return [z < 0.62 ? 0.9 : 0, 0.5, z > 0.8 ? 1 : 0, z < 0.3 ? 1 : 0];
    });
    for (const flat of residentFlats(state.residents || [])) {
      const r = state.residents.find((x) => x.id === flat.id);
      const i = flat.floor * 2 + flat.flat;
      const z = karma(seed, (state.week || 1) * 97 + spent * 11 + i * 3);
      const evde = z < (spent > 1 ? 0.62 : 0.84);
      // A friendlier flat burns a warmer lamp.
      flats[i] = [evde ? 0.95 + (power > 50 ? 0.15 : -0.1) : 0, prefs.residents ? Math.max(0, Math.min(1, ((r?.trust ?? 50) - 25) / 50)) : 0.5, z > 0.35 && z < 0.8 ? 1 : 0, evde && z < 0.6 ? 1 : 0];
    }
    if (state.apt) { flats[0][0] = spent < 3 ? 1.1 : 0; flats[1][0] = spent < 2 ? 1 : 0; }
    return flats;
  }

  /** Applies the simulation state to the model. */
  function applyState() {
    if (!world || !state) return;
    const kondisyon = Number(state.building?.condition ?? 70);
    // A new scene opens with everything already standing; later marks rise in front of you.
    world.izler(state.apt ? izDegerleri(state) : new Array(16).fill(0), !world.acildi || !prefs.animate);
    world.acildi = true;
    world.durum({
      parts: Object.fromEntries((state.building?.parts || []).map((p) => [p.id, Math.round(p.condition)])),
      bina: cepheYeni(state) ? Math.max(kondisyon, 82) : kondisyon,
      daireler: flatLights(),
      sira: SYSTEM_IDS,
    });
    applyTime();
    syncPins();
    syncLabels();
  }

  // ------------------------------------------------------------- DOM labels
  const tags = new Map(); // system id -> element
  const pins = new Map(); // issue id -> { el, pos }
  function syncLabels() {
    if (!state) return;
    const parts = state.building?.parts || [];
    for (const id of SYSTEM_IDS) {
      const part = parts.find((p) => p.id === id);
      if (!part) continue;
      let tag = tags.get(id);
      if (!tag) {
        tag = document.createElement("span");
        tag.className = "estate-tag is-off";
        tag.dataset.system = id;
        labelsEl.appendChild(tag);
        tags.set(id, tag);
      }
      const value = Math.round(part.condition);
      const text = `${label(part.name)} ${value}`;
      if (tag._text !== text) {
        tag._text = text;
        // name and number in separate text nodes so translation layers match the name alone
        tag.innerHTML = `<i class="dot ${conditionBand(value)}"></i><span>${esc(label(part.name))}</span> <b>${value}</b>`;
        tag._w = 0;
      }
      // Healthy systems keep quiet; the ones that need somebody speak up.
      tag.hidden = !prefs.labels || prefs.mode !== "3d" || touring || conditionBand(value) === "good" || (stage.clientWidth < 620 && conditionBand(value) !== "bad");
    }
  }
  function syncPins() {
    const anchors = issueAnchors(openIssues, state?.residents || [], layout);
    const seen = new Set();
    for (const anchor of anchors) {
      seen.add(anchor.id);
      let pin = pins.get(anchor.id);
      if (!pin) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "estate-pin is-off"; // until the first frame puts it somewhere
        button.addEventListener("click", (event) => {
          event.stopPropagation();
          onFocusIssue?.(anchor.id);
        });
        labelsEl.appendChild(button);
        pin = { el: button };
        pins.set(anchor.id, pin);
      }
      pin.pos = anchor.pos;
      const sev = Math.max(1, Math.min(5, anchor.issue.severity || 1));
      const title = label(anchor.issue.title || anchor.issue.type || "", anchor.issue);
      const key = `${sev}|${title}`;
      if (pin.el._key !== key) {
        pin.el._key = key;
        pin.el.innerHTML = `${pinFace ? `<span class="estate-pin__yuz">${pinFace(anchor.issue)}</span>` : ""}<span class="estate-pin__sev">${sev}</span><span class="estate-pin__title">${esc(title)}</span>`;
        pin.el.setAttribute("aria-label", `${title} · ${t("gecikme riski", "delay risk")} ${sev}/5`);
        pin.el._w = 0;
      }
      pin.el.dataset.sev = String(sev);
      pin.el.classList.toggle("is-focus", anchor.id === focusId);
      pin.el.hidden = prefs.mode !== "3d" || touring || Boolean(demo);
    }
    for (const [id, pin] of pins) {
      if (!seen.has(id)) {
        pin.el.remove();
        pins.delete(id);
      }
    }
    const focused = anchors.find((a) => a.id === focusId);
    return focused;
  }
  const echoes = [];
  // Lit windows somebody may call out from; the site's overlay hangs its bubbles here.
  const pencereler = [[1, 2], [4, 3], [0, 5], [3, 5], [5, 6]].map(([slot, kat]) => {
    const node = document.createElement("i");
    node.className = "estate-pencere";
    node.hidden = true;
    node.setAttribute("aria-hidden", "true");
    labelsEl.appendChild(node);
    return { node, slot, kat };
  });
  /** Height of the strip that lies over the top of the picture. */
  let ustSerit = 0;
  function torch(x, y) {
    if (!world || !touring) return;
    const dpr = renderer.getPixelRatio();
    world.fener(true, x * dpr, (stage.clientHeight - y) * dpr, Math.max(150, Math.min(stage.clientWidth, stage.clientHeight) * 0.38) * dpr);
    invalidate();
  }
  /** What lies over the picture and must not hide a pin: the map's buttons, the page's own, the figures, the news card. */
  let engel = [];
  let engelAni = 0;
  function engelleriOlc() {
    const simdi = performance.now();
    if (simdi - engelAni < 240) return engel;
    engelAni = simdi;
    const s = stage.getBoundingClientRect();
    engel = [toolbar, ...document.querySelectorAll(".apt > .topbar .topbar__tools, .kunye .plaka, .kunye .tarih, .kunye .gosterge, .cl-pulse:not(.is-out), .iz-haber")].map((e) => e.getBoundingClientRect())
      .filter((r) => r.width > 4 && r.right > s.left && r.left < s.right && r.bottom > s.top && r.top < s.bottom)
      .map((r) => [r.left - s.left - 5, r.top - s.top - 5, r.right - s.left + 5, r.bottom - s.top + 5]);
    return engel;
  }
  const projector = { v: null };
  function placeLabels() {
    if (!world) return;
    const T = THREE;
    projector.v ||= new T.Vector3();
    const v = projector.v;
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    // Pins first (they are the actionable layer), then system tags; a tag whose box
    // would overlap something already placed is hidden for this frame.
    const placed = [];
    const ust = (el.classList.contains("is-expanded") ? 0 : ustSerit) + 54;
    const engeller = engelleriOlc();
    const place = (node, pos, avoid = false, tut = false) => {
      if (node.hidden) return;
      v.set(pos[0], pos[1], pos[2]).project(world.camera);
      const sinir = tut ? 1.9 : 1.2;
      let off = v.z > 1 || v.x < -sinir || v.x > sinir || v.y < -sinir || v.y > sinir;
      let x = Math.round((v.x * 0.5 + 0.5) * w);
      let y = Math.round((-v.y * 0.5 + 0.5) * h);
      // A pin just out of view waits at the edge, clear of the strip along the top.
      if (tut) {
        x = Math.min(w - 40, Math.max(32, x));
        y = Math.min(h - 12, Math.max(ust, y));
        // Two matters at one door: the second pin steps aside instead of hiding the first.
        const en = node.offsetWidth || 44;
        const boy = node.offsetHeight || 44;
        const dar = Math.min(en, 48); // the title may run under a button, the face may not
        const altinda = (a, b) => engeller.find((p) => a - dar / 2 < p[2] && a + dar / 2 > p[0] && b - boy < p[3] && b > p[1]);
        const carpar = (a, b) => altinda(a, b) || placed.some((p) => a - en / 2 < p[2] - 7 && a + en / 2 > p[0] + 7 && b - boy < p[3] - 7 && b > p[1] + 7);
        for (let k = 0; k < 3; k += 1) { const o = altinda(x, y); if (!o) break; if (o[1] - 2 >= ust) y = Math.floor(o[1] - 2); else x = Math.ceil(o[2] + dar / 2 + 2); }
        if (carpar(x, y)) for (const [dx, dy] of [[0, -1], [1, 0], [-1, 0], [0, 1], [1, -1], [-1, -1], [1, 1], [-1, 1]]) {
          const a = x + dx * en * 0.96;
          const b = y + dy * boy * 0.96;
          if (a >= 32 && a <= w - 40 && b >= ust && b <= h - 12 && !carpar(a, b)) { x = Math.round(a); y = Math.round(b); break; }
        }
      }
      else if (!off) { const yari = (node._w ||= node.offsetWidth || 80) / 2; x = Math.round(Math.min(w - yari - 6, Math.max(yari + 6, x))); }
      if (!off) {
        node._w ||= node.offsetWidth || 80;
        node._h ||= node.offsetHeight || 22;
        const box = [x - node._w / 2, y - node._h, x + node._w / 2, y];
        if (avoid && engeller.some((p) => box[0] < p[2] && box[2] > p[0] && box[1] < p[3] && box[3] > p[1])) off = true;
        else if (avoid && placed.some((p) => box[0] < p[2] + 2 && box[2] > p[0] - 2 && box[1] < p[3] + 2 && box[3] > p[1] - 2)) off = true;
        else placed.push(box);
      }
      node.classList.toggle("is-off", off);
      if (off) return;
      const key = x * 10000 + y;
      if (node._xy !== key) {
        node._xy = key;
        node.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
      }
      const z = String(100 - Math.round(v.z * 90) + (node.classList.contains("is-focus") ? 50 : 0));
      if (node._z !== z) {
        node._z = z;
        node.style.zIndex = z;
      }
    };
    const ordered = [...pins.values()].sort((a, b) => (b.el.classList.contains("is-focus") ? 1 : 0) - (a.el.classList.contains("is-focus") ? 1 : 0));
    if (echoes.length) placeEchoes(v, w, h);
    for (const pin of ordered) place(pin.el, pin.pos, false, true);
    for (const { node, slot, kat } of pencereler) {
      const a = layout.blocks[0];
      v.set(a.x + windowX(slot), kat * BLOCK.floorHeight + 2.4, a.z + BLOCK.depth / 2).project(world.camera);
      const x = (v.x * 0.5 + 0.5) * w;
      const y = (-v.y * 0.5 + 0.5) * h;
      const on = !touring && !demo && prefs.mode === "3d" && v.z < 1 && x > 90 && x < w - 90 && y > ustSerit + 60 && y < h - 70 && world.camera.position.z > a.z + BLOCK.depth / 2
        && ![...placed, ...engeller].some((p) => x - 112 < p[2] && x + 112 > p[0] && y - 66 < p[3] && y > p[1]); // a voice never covers a face
      if (node.hidden === on) node.hidden = !on;
      if (on) node.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    }
    for (const [id, tag] of tags) {
      const a = layout.anchors[id];
      place(tag, [a[0], id === "cati" ? BLOCK.height + 4.4 : Math.max(0.4, a[1] - 2.4), a[2]], true);
    }
  }

  /** Night sounds stay whole and readable: inside the stage, above the panel, never on top of each other. */
  function placeEchoes(v, w, h) {
    const SATIR = 38;
    // On a phone held sideways the panel is at the right, not underneath.
    const yatik = h < 480 && w > h;
    const panel = document.querySelector(".tur-panel, .tur-sahne")?.getBoundingClientRect();
    const alt = yatik ? h - 14 : panel ? panel.top - stage.getBoundingClientRect().top - 8 : h - 150;
    const sag = yatik ? w - Math.min(400, w * 0.47) - 14 : w;
    const list = echoes.map(({ el: node, pos }) => {
      v.set(pos[0], pos[1], pos[2]).project(world.camera);
      const yari = (node.offsetWidth || 90) / 2;
      return { node, yari, x: Math.min(sag - yari - 4, Math.max(yari + 4, (v.x * 0.5 + 0.5) * w)), y: Math.min(alt, Math.max(46, (-v.y * 0.5 + 0.5) * h)) };
    }).sort((a, b) => a.y - b.y);
    const yan = (a, b) => Math.abs(a.x - b.x) < a.yari + b.yari - 10;
    for (let i = 0; i < list.length; i += 1) for (let j = 0; j < i; j += 1) if (yan(list[i], list[j])) list[i].y = Math.max(list[i].y, list[j].y + SATIR);
    // Whatever was pushed under the panel climbs back, taking the others along.
    for (let i = list.length - 1; i >= 0; i -= 1) {
      list[i].y = Math.min(list[i].y, alt);
      for (let j = i + 1; j < list.length; j += 1) if (yan(list[i], list[j])) list[i].y = Math.min(list[i].y, list[j].y - SATIR);
    }
    for (const { node, x, y } of list) {
      node.classList.remove("is-off");
      node.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -100%)`;
    }
  }

  // ------------------------------------------------------------- picking
  let pointer = null;
  let hoverQueued = false;
  const PICK = { cati: [8, 4, 5], asansor: [2, 14, 2], su: [2.4, 5, 2.4], elektrik: [2.4, 2.6, 2.4], isitma: [4, 6, 4], temizlik: [2.6, 2, 3.4], guvenlik: [2.6, 3, 2.6], otopark: [7, 1.4, 11] };
  function pickBoxes() {
    const list = [];
    const a = layout.blocks[0];
    const front = a.z + BLOCK.depth / 2;
    for (const flat of residentFlats(state?.residents || [])) {
      const x = a.x + (flat.flat ? 4.8 : -4.8);
      const y = flat.floor * BLOCK.floorHeight + 1.5;
      list.push({ kind: "resident", resident: state.residents.find((r) => r.id === flat.id), c: [x, y, front + 0.7], h: [3.6, 1.4, 1.1] });
    }
    for (const id of SYSTEM_IDS) {
      const [x, y, z] = layout.anchors[id];
      const h = PICK[id];
      list.push({ kind: "system", system: id, c: id === "asansor" ? [x, BLOCK.height / 2, z] : id === "cati" ? [x, BLOCK.height + 2, z] : [x, Math.min(y, h[1]), z], h });
    }
    return list;
  }
  function pickAt(clientX, clientY) {
    if (!world || !state) return null;
    const rect = canvas.getBoundingClientRect();
    const p = new THREE.Vector3(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1, 0.5).unproject(world.camera);
    const o = world.camera.position;
    const len = Math.hypot(p.x - o.x, p.y - o.y, p.z - o.z);
    const ro = [o.x, o.y, o.z];
    const rd = [(p.x - o.x) / len, (p.y - o.y) / len, (p.z - o.z) / len];
    const slab = (c, h) => {
      let near = 0;
      let far = Infinity;
      for (let i = 0; i < 3; i += 1) {
        const inv = 1 / (rd[i] || 1e-9);
        const a = (c[i] - h[i] - ro[i]) * inv;
        const b = (c[i] + h[i] - ro[i]) * inv;
        near = Math.max(near, Math.min(a, b));
        far = Math.min(far, Math.max(a, b));
      }
      return near <= far ? near : Infinity;
    };
    // Other blocks hide what is behind them.
    const wall = Math.min(...layout.blocks.slice(1).map((b) => slab([b.x, BLOCK.height / 2, b.z], [BLOCK.width / 2, BLOCK.height / 2, BLOCK.depth / 2])), Infinity);
    let best = null;
    for (const box of pickBoxes()) {
      const d = slab(box.c, box.h);
      if (d < wall && (!best || d < best.d)) best = { ...box, d, point: { x: ro[0] + rd[0] * d, y: ro[1] + rd[1] * d, z: ro[2] + rd[2] * d } };
    }
    return best;
  }
  function describe(target) {
    if (!target || !state) return "";
    if (target.kind === "resident") {
      const r = target.resident;
      const late = r.pays === false ? ` · ${t("aidat gecikmiş", "dues late")}` : "";
      const owner = r.owner ? t("malik", "owner") : t("kiracı", "tenant");
      return `<strong>${esc(r.name)}</strong><br>${t("A blok", "Block A")} · ${r.floor === 0 ? t("zemin kat", "ground floor") : t(`${r.floor}. kat`, `floor ${r.floor}`)} · ${esc(owner)}<br>${t("güven", "trust")} ${Math.round(r.trust ?? 0)}${late}`;
    }
    if (target.system === "bina") {
      return `<strong>${t("Bina", "Building")}</strong><br>${t("genel durum", "overall condition")} ${Math.round(state.building?.condition ?? 0)}/100`;
    }
    const part = (state.building?.parts || []).find((p) => p.id === target.system);
    const issues = openIssues.filter((i) => i.system === target.system);
    const value = Math.round(part?.condition ?? 0);
    return `<strong>${esc(label(part?.name || target.system))}</strong> · <span class="tip-${conditionBand(value)}">${value}/100</span><br>${
      issues.length
        ? t(`${issues.length} açık mesele — tıkla, masaya al`, issues.length === 1 ? "1 open issue — click to put on the desk" : `${issues.length} open issues — click to put on the desk`)
        : t("açık mesele yok", "no open issue")
    }`;
  }
  function showTip(target, clientX, clientY) {
    const html = describe(target);
    if (!html) {
      tip.hidden = true;
      canvas.style.cursor = "";
      return;
    }
    const rect = stage.getBoundingClientRect();
    tip.innerHTML = html;
    tip.hidden = false;
    const x = Math.min(rect.width - 220, Math.max(8, clientX - rect.left + 14));
    const y = Math.max(8, clientY - rect.top - 12 - tip.offsetHeight);
    tip.style.transform = `translate(${x}px, ${y}px)`;
    canvas.style.cursor = "pointer";
  }
  function activate(target) {
    if (!target) return;
    if (target.kind === "resident") {
      const issue = openIssues.find((i) => (i.parties || []).includes(target.resident.id));
      if (onResident) onResident(target.resident.id);
      else if (issue) onFocusIssue?.(issue.id);
      else say(`${target.resident.name}: ${t("açık meselesi yok", "no open issue")}`);
      return;
    }
    const issues = openIssues.filter((i) => i.system === target.system).sort((a, b) => (b.severity || 1) - (a.severity || 1));
    if (issues[0]) onFocusIssue?.(issues[0].id);
    else if (target.system !== "bina") {
      const part = (state.building?.parts || []).find((p) => p.id === target.system);
      say(`${label(part?.name || target.system)}: ${t("açık mesele yok", "no open issue")} · ${Math.round(part?.condition ?? 0)}/100`);
    }
  }

  // ------------------------------------------------------------- input
  const touches = new Map();
  let drag = null;
  function bindCanvas() {
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", () => {
      if (!drag) {
        tip.hidden = true;
        canvas.style.cursor = "";
      }
    });
    canvas.addEventListener("wheel", onWheel, { passive: false });
    canvas.addEventListener("contextmenu", (event) => event.preventDefault());
    canvas.addEventListener("keydown", onKey);
    canvas.addEventListener("dblclick", (event) => {
      const target = pickAt(event.clientX, event.clientY);
      if (target?.point) {
        rig.goal.target = [target.point.x, Math.min(target.point.y, BLOCK.height), target.point.z];
        rig.goal.radius = Math.max(rig.minR, rig.goal.radius * 0.6);
        userMoved = true;
        clampGoal();
        invalidate();
      }
    });
  }
  function onDown(event) {
    canvas.setPointerCapture?.(event.pointerId);
    touches.set(event.pointerId, { x: event.clientX, y: event.clientY });
    drag = {
      x: event.clientX,
      y: event.clientY,
      moved: 0,
      panMode: event.button === 2 || event.shiftKey || touches.size > 1,
      pinch: touches.size === 2 ? pinchInfo() : null,
    };
    tip.hidden = true;
  }
  function pinchInfo() {
    const [a, b] = [...touches.values()];
    return { dist: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
  }
  function onMove(event) {
    if (touring) {
      const rect = stage.getBoundingClientRect();
      torch(event.clientX - rect.left, event.clientY - rect.top);
    }
    if (touches.has(event.pointerId)) touches.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (!drag) {
      if (event.pointerType === "mouse") {
        pointer = { x: event.clientX, y: event.clientY };
        if (!hoverQueued) {
          hoverQueued = true;
          requestAnimationFrame(() => {
            hoverQueued = false;
            if (pointer && !drag) showTip(pickAt(pointer.x, pointer.y), pointer.x, pointer.y);
          });
        }
      }
      return;
    }
    if (touches.size >= 2) {
      const now = pinchInfo();
      const prev = drag.pinch || now;
    userMoved = true;
      if (prev.dist > 0) rig.goal.radius *= prev.dist / Math.max(1, now.dist);
      pan(now.mx - prev.mx, now.my - prev.my);
      drag.pinch = now;
      drag.moved += 10;
      clampGoal();
      invalidate();
      return;
    }
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    drag.x = event.clientX;
    drag.y = event.clientY;
    drag.moved += Math.abs(dx) + Math.abs(dy);
    userMoved = true;
    if (drag.panMode) pan(dx, dy);
    else {
      rig.goal.theta -= dx * 0.006;
      rig.goal.phi -= dy * 0.005;
    }
    clampGoal();
    invalidate();
  }
  function onUp(event) {
    touches.delete(event.pointerId);
    if (!drag) return;
    const click = drag.moved < 6 && touches.size === 0;
    if (touches.size === 1) {
      const [rest] = [...touches.values()];
      drag = { x: rest.x, y: rest.y, moved: drag.moved, panMode: false, pinch: null };
      return;
    }
    drag = null;
    if (click && event.button !== 2) activate(pickAt(event.clientX, event.clientY));
  }
  function onWheel(event) {
    event.preventDefault();
    const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
    userMoved = true;
    rig.goal.radius *= Math.exp(delta * 0.0012);
    clampGoal();
    invalidate();
  }
  function onKey(event) {
    const k = event.key;
    let used = true;
    if (k === "ArrowLeft") rig.goal.theta += 0.12;
    else if (k === "ArrowRight") rig.goal.theta -= 0.12;
    else if (k === "ArrowUp") rig.goal.phi -= 0.08;
    else if (k === "ArrowDown") rig.goal.phi += 0.08;
    else if (k === "+" || k === "=") rig.goal.radius *= 0.85;
    else if (k === "-" || k === "_") rig.goal.radius *= 1.18;
    else if (k === "0") preset("bina");
    else used = false;
    if (used) {
      if (k !== "0") userMoved = true;
      event.preventDefault();
      clampGoal();
      invalidate();
    }
  }
  bindCanvas();

  // ------------------------------------------------------------- loop
  function running() {
    return !destroyed && visible && !held && !document.hidden && el.isConnected && prefs.mode === "3d" && world && ready && stage.clientWidth > 0;
  }
  function invalidate() {
    schedule();
  }
  function schedule() {
    if (!raf && running()) raf = requestAnimationFrame(frame);
  }
  function frame(now) {
    raf = 0;
    if (!running()) return;
    const continuous = prefs.animate || prefs.autoRotate;
    const minGap = 1000 / (kisik ? 30 : prefs.fps) - 2;
    if (continuous && lastFrame && now - lastFrame < minGap) {
      schedule();
      return;
    }
    const dt = Math.min(0.1, lastFrame ? (now - lastFrame) / 1000 : 0.016);
    lastFrame = now;
    if ((prefs.autoRotate || demo?.spin) && !drag && prefs.animate) rig.goal.theta += dt * (demo?.spin || 0.07);
    const moving = stepRig(dt);
    if (prefs.animate) clock += dt;
    const living = world.adim(dt, prefs.animate);
    applyCamera();
    world.ciz(renderer);
    placeLabels();
    measure(now, continuous || moving);
    if (moving || continuous || living) schedule();
    else lastFrame = 0;
  }
  function measure(now, continuous) {
    if (!continuous) {
      perf.since = 0;
      perf.frames = 0;
      return;
    }
    if (!perf.since) {
      perf.since = now;
      perf.frames = 0;
      return;
    }
    perf.frames += 1;
    const span = now - perf.since;
    if (span >= 1000) {
      perf.fps = (perf.frames * 1000) / span;
      perf.since = now;
      perf.frames = 0;
      if (!settings.hidden) updatePerfText();
      const floor = quality === "low" ? 24 : prefs.fps === 30 ? 22 : 38;
      if (prefs.quality === "auto" && !kisik && perf.fps < floor) {
        perf.slowFor += 1;
        if (perf.slowFor >= patience(perf.fps)) {
          perf.slowFor = 0;
          if (quality === "low") kisik = true;
          ogren(kisik ? "kisik" : lowerQuality(quality));
          applyQuality(lowerQuality(quality));
          renderChrome();
          say(t("Akıcılık için harita kalitesi düşürüldü.", "Map quality lowered to keep it smooth."));
        }
      } else perf.slowFor = 0;
    }
  }
  // ------------------------------------------------------------- sizing / visibility
  const resizeObserver = new ResizeObserver(() => resize());
  resizeObserver.observe(stage);
  // A still picture has to be told when a news card comes or goes.
  let kartVar = false;
  const kartBak = setInterval(() => { const v = Boolean(document.querySelector(".cl-pulse:not(.is-out)")); if (v !== kartVar) { kartVar = v; engelAni = 0; invalidate(); if (!planEl.hidden) planView?.engel(); } }, 600);
  const io = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    if (visible) invalidate();
  });
  io.observe(stage);
  const onVisibility = () => {
    lastFrame = 0;
    invalidate();
  };
  document.addEventListener("visibilitychange", onVisibility);
  function resize() {
    if (!renderer || !world) return;
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h) return;
    const changed = Math.abs((world.camera.aspect || 0) - w / h) > 0.01 || renderer.domElement.width !== Math.round(w * renderer.getPixelRatio());
    renderer.setSize(w, h, false);
    world.boyut(h * renderer.getPixelRatio());
    world.camera.aspect = w / h;
    world.camera.updateProjectionMatrix();
    // Until the player moves the camera, keep the chosen view framed (first layout,
    // a phone tab becoming visible, the expanded view, rotation).
    if (changed && !userMoved) preset(lastPreset);
    invalidate();
  }

  function applyMode() {
    const is3d = prefs.mode === "3d" && webgl;
    stage.hidden = !is3d;
    planEl.hidden = is3d;
    el.dataset.mode = is3d ? "3d" : "plan";
    if (!is3d) drawPlan();
    if (is3d) ensureWorld();
    for (const pin of pins.values()) pin.el.hidden = !is3d;
    for (const tag of tags.values()) tag.hidden = !is3d || !prefs.labels;
  }

  function drawPlan() {
    if (!state || !plan || demo) return;
    if (!planView) {
      planView = plan({
        yuz: (issue) => pinFace?.(issue) || "",
        onSistem: (id) => activate({ kind: "system", system: id }),
        onMesele: (id) => onFocusIssue?.(id),
        engeller: () => [toolbar, ...document.querySelectorAll(".cl-pulse:not(.is-out), .iz-haber")],
        // A phone on its side keeps the figures at the foot of the picture.
        altlik: () => {
          const g = el.classList.contains("is-expanded") ? null : document.querySelector(".gostergeler")?.getBoundingClientRect();
          const p = planEl.getBoundingClientRect();
          return g && g.top > p.top + p.height / 2 && g.top < p.bottom && g.left < p.right ? p.bottom - g.top : 0;
        },
        sakin: reducedMotion,
      });
      planEl.append(planView.el);
    }
    planView.guncelle(state, { acik: openIssues, odak: focusId, ust: el.classList.contains("is-expanded") ? 0 : ustSerit, etiketli: prefs.labels, saat: prefs.time, takip: prefs.follow });
  }

  let building = false;
  async function ensureWorld() {
    if (world || building || !webgl) return;
    building = true;
    renderChrome();
    const mod = await loadThree();
    building = false;
    if (destroyed) return;
    if (!mod) {
      webgl = false;
      say(t("3D harita yüklenemedi; 2D plan gösteriliyor.", "The 3D map could not load; showing the 2D plan."));
      applyMode();
      renderChrome();
      return;
    }
    try {
      await fontlar();
      if (destroyed) return;
      if (!renderer) makeRenderer();
      layout ||= estateLayout(state?.site?.blocks || 2);
      layoutCount = layout.count;
      worldName = state?.apt?.bina || "";
      world = kurSahne(THREE, layout, { BLOCK, adlar: blokAdlari(worldName || "Daramcık", layout.count), kalite: level3d() });
      applyQuality(quality);
      applyShadows();
      preset(demo?.view || "bina", true);
      applyState();
      resize();
      // Arrive from across the street.
      if (!reducedMotion) { rig.radius = rig.goal.radius * 1.5; rig.phi = Math.min(1.36, rig.goal.phi + 0.14); rig.theta = rig.goal.theta + 0.42; }
      getReady();
    } catch (error) {
      console.warn("[apartman] 3D map unavailable", error);
      world = null;
      webgl = false;
      applyMode();
    }
    renderChrome();
    invalidate();
  }
  function disposeWorld() {
    if (!world) return;
    world.dispose();
    world = null;
    for (const tag of tags.values()) tag.remove();
    tags.clear();
    for (const pin of pins.values()) pin.el.remove();
    pins.clear();
  }

  /** Shows the selected matter: Blok A's own are already in view, the yard needs the wider shot. */
  function followFocus() {
    const focused = issueAnchors(openIssues, state?.residents || [], layout).find((a) => a.id === focusId);
    if (!focused || !world || userMoved || touring) return;
    const yard = ["su", "elektrik", "isitma", "temizlik", "guvenlik", "otopark"].includes(focused.key);
    const wanted = yard ? "iso" : "bina";
    if (wanted !== lastPreset) preset(wanted);
  }

  // ------------------------------------------------------------- public API
  const api = {
    el,
    /** Called after every game redraw with the current state. */
    update(next, { focus = null, open = [], top = 0 } = {}) {
      if (destroyed) return;
      ustSerit = Math.max(0, top);
      state = next;
      openIssues = open;
      const lang = t("tr", "en");
      if (lang !== langKey) {
        langKey = lang;
        for (const tag of tags.values()) tag._text = "";
        for (const pin of pins.values()) pin.el._key = "";
      }
      const count = Math.max(1, Number(next?.site?.blocks) || 2);
      if (world && (count !== layoutCount || (next?.apt?.bina || "") !== worldName)) {
        // A different estate or another name over the door: rebuild the model.
        disposeWorld();
        layout = estateLayout(count);
        layoutCount = count;
        ensureWorld();
      }
      layout ||= estateLayout(count);
      const focusChanged = focus !== focusId;
      focusId = focus;
      renderChrome();
      applyMode();
      if (world) {
        applyState();
        if (focusChanged && prefs.follow && focusId) followFocus();
        resize();
      }
      invalidate();
    },
    /** Backdrop mode for the menu; null hands the map back to the game. */
    backdrop(next) {
      if (!next && !demo) return;
      if (next && demo && next.view === demo.view) return;
      demo = next;
      el.classList.toggle("is-demo", Boolean(next));
      if (next?.view) lastPreset = next.view;
      if (world) {
        applyTime();
        preset(next?.view || "bina");
        syncPins();
      }
    },
    /** Something opaque is in front: keep the last frame and stop drawing. */
    hold(on) {
      held = Boolean(on);
      if (!held) {
        lastFrame = 0;
        invalidate();
      }
    },
    /** Stair light: highest lit landing, -1 dark. */
    stairs(floor) {
      world?.merdiven(floor);
      invalidate();
    },
    view(name) {
      if (world) preset(name);
    },
    /** Moves in on something a decision has put up; `stay` keeps the camera there. */
    show(id, stay = false) {
      if (!planEl.hidden && !touring && !demo) return planView?.goster(id, stay) ?? false;
      const g = layout && izBakisi(id, layout, BLOCK);
      if (!g || !world || touring || demo || prefs.mode !== "3d") return false;
      clearTimeout(showTimer);
      userMoved = false;
      lastPreset = `iz:${id}`;
      world.kesit(9.5);
      const wide = stage.clientWidth / Math.max(1, stage.clientHeight);
      Object.assign(rig.goal, { theta: g.theta, phi: g.phi, radius: g.uzak * (wide < 1 ? 1 / Math.max(0.55, wide) : 1), target: [...g.hedef] });
      if (reducedMotion) Object.assign(rig, { theta: g.theta, phi: g.phi, radius: rig.goal.radius, target: [...g.hedef] });
      invalidate();
      if (!stay) showTimer = setTimeout(() => { if (lastPreset === `iz:${id}` && !userMoved && !touring && world) preset("bina"); }, 7600);
      return true;
    },
    /** Night round: the estate goes dark, a torch follows the pointer and sounds can be tapped. */
    tour(sounds, onPick) {
      const on = Boolean(sounds);
      if (on !== touring) {
        touring = on;
        openSettings(false);
        el.classList.toggle("is-tour", on);
        preset(on ? "tur" : "bina");
      }
      for (const node of labelsEl.querySelectorAll(".estate-ses")) node.remove();
      echoes.length = 0;
      if (on) {
        for (const x of sounds) {
          const node = document.createElement("button");
          node.type = "button";
          node.className = `estate-ses is-off${x.done ? " is-done" : ""}`;
          node.disabled = Boolean(x.done || x.locked);
          node.dataset.ses = x.id;
          node.innerHTML = `<span>${esc(x.text)}</span>`;
          node.setAttribute("aria-label", `${x.text} · ${x.place}`);
          node.addEventListener("click", () => onPick(x.id));
          labelsEl.appendChild(node);
          echoes.push({ el: node, pos: layout ? yerNoktasi(x.yer, layout, BLOCK) : [0, 0, 0] });
        }
        torch(stage.clientWidth * 0.5, stage.clientHeight * 0.42);
      } else world?.fener(false);
      syncPins();
      syncLabels();
      invalidate();
    },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      clearTimeout(showTimer);
      clearInterval(kartBak);
      resizeObserver.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      document.body.classList.remove("estate-map-open", "estate-settings-open");
      disposeWorld();
      planView?.destroy();
      renderer?.dispose();
      renderer = null;
      el.remove();
    },
    /** For QA: renderer stats and current settings. */
    debug() {
      return { quality, prefs: { ...prefs }, webgl, ready: Boolean(world) && ready, calls: renderer?.info.render.calls ?? 0, triangles: renderer?.info.render.triangles ?? 0, fps: perf.fps, pins: pins.size, shadows: Boolean(world?.U.uGolge.value), saat: world ? world.U.uNight.value : null, touring };
    },
  };
  api.pickAt = (x, y) => {
    const hit = pickAt(x, y);
    return hit && { kind: hit.kind, system: hit.system, resident: hit.resident?.id };
  };
  el.estateMap = api; // reachable from the page for QA (document.querySelector(".estate-map").estateMap.debug())
  return api;
}
