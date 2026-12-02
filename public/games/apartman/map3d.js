// Apartman — 3D estate map.
//
// A live three.js model of the estate the player manages: 2, 4 or 10 eight-storey
// blocks around a courtyard, and the eight building systems the simulation tracks
// (roof, lift, plumbing, electrics, heating, cleaning, security, parking). Each
// system's condition is visible on the model itself (a leaking roof gets a tarp,
// a failing lift stops between floors, worn electrics make the lamps flicker...),
// open issues float as clickable pins over the part of the estate they concern, and
// Blok A's windows are the named residents' flats, coloured by their trust.
//
// Performance: nothing renders unless something changed (camera, state, resize) or
// an animation is switched on; the loop sleeps while the map is off-screen, in a
// hidden tab or in plan mode. Windows, trees, cars, benches, lamps and litter are
// instanced. Quality (pixel ratio, antialiasing, shadow map), shadows, animation,
// a frame cap, labels and day/night are player options, saved locally; "Otomatik"
// picks a level from the device and steps down if the frame rate drops.
//
// Pure helpers (layout, anchors, quality, prefs) are exported for node tests; the
// three.js module is only imported in the browser, and any failure there (no
// WebGL, blocked module) falls back to the game's 2D SVG plan.

export const THREE_URL = "/vendor/three/three-0.187.0-apartman.min.mjs";
export const PREF_KEY = "tariklab.apartman.map";

export const BLOCK = { width: 18, depth: 11, floors: 8, floorHeight: 3, pitch: 26, court: 18 };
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
  low: { pixelRatio: 1, antialias: false, shadowSize: 0, trees: 0.55 },
  medium: { pixelRatio: 1.5, antialias: true, shadowSize: 1024, trees: 0.85 },
  high: { pixelRatio: 2, antialias: true, shadowSize: 2048, trees: 1 },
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
  if (["auto", ...QUALITY_ORDER].includes(saved.quality)) prefs.quality = saved.quality;
  if ([30, 60].includes(saved.fps)) prefs.fps = saved.fps;
  if (["night", "day"].includes(saved.time)) prefs.time = saved.time;
  for (const key of ["shadows", "animate", "labels", "residents", "follow", "autoRotate"]) {
    if (typeof saved[key] === "boolean") prefs[key] = saved[key];
  }
  return prefs;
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
    asansor: [a.x + BLOCK.width / 2 + 1.3, H + 4.2, a.z],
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

function deviceEnv() {
  const coarse = window.matchMedia?.("(pointer: coarse)").matches;
  return {
    cores: navigator.hardwareConcurrency || 4,
    memory: navigator.deviceMemory || (coarse ? 3 : 8),
    mobile: Boolean(coarse && Math.min(screen.width, screen.height) < 820),
  };
}

const esc = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

/**
 * @param {object} options
 * @param {(tr: string, en: string) => string} options.t  game's TR/EN text helper
 * @param {(value: string) => string} options.label        localizes data strings (part names, titles)
 * @param {(state: object) => string} options.plan         2D SVG plan markup (fallback / plan mode)
 * @param {(issueId: string) => void} options.onFocusIssue
 */
export function createEstateMap({ t, label = (v) => v, plan, onFocusIssue }) {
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
  let quality = resolveQuality(prefs.quality, env);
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
    <div class="estate-legend" aria-hidden="true"></div>
    <div class="estate-settings" hidden></div>
    <p class="estate-status" aria-live="polite"></p>`;
  const stage = el.querySelector(".estate-stage");
  let canvas = el.querySelector(".estate-canvas");
  const labelsEl = el.querySelector(".estate-labels");
  const tip = el.querySelector(".estate-tip");
  const planEl = el.querySelector(".estate-plan");
  const toolbar = el.querySelector(".estate-toolbar");
  const legend = el.querySelector(".estate-legend");
  const settings = el.querySelector(".estate-settings");
  const status = el.querySelector(".estate-status");
  const loadingEl = el.querySelector(".estate-loading");

  let state = null;
  let focusId = null;
  let openIssues = [];
  let layout = null;
  let layoutCount = 0;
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
  const savePrefs = () => writePrefs(storage, prefs);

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
  function fitView(theta, phi, target) {
    if (!world || !stage.clientWidth || !stage.clientHeight) return { radius: fitRadius(), target };
    const T = THREE;
    const e = layout.extent;
    const corners = [];
    for (const x of [e.minX, e.maxX]) for (const z of [e.minZ, e.maxZ]) corners.push(new T.Vector3(x, 0, z));
    for (const x of [layout.tall.minX, layout.tall.maxX]) for (const z of [e.minZ, e.maxZ]) corners.push(new T.Vector3(x, BLOCK.height + 4, z));
    const cam = world.camera;
    const aspect = stage.clientWidth / stage.clientHeight;
    cam.aspect = aspect;
    cam.updateProjectionMatrix();
    // Portrait phones: let the far ends of the service strip / car park crop a little
    // rather than shrinking the blocks to a sliver.
    const xLimit = aspect < 0.9 ? 1.18 : 0.96;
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
        const ok = !b.behind && b.x0 >= -xLimit && b.x1 <= xLimit && b.y0 >= -0.96 && b.y1 <= 0.9;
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
      const cy = ((b.y0 + b.y1) / 2 - 0.03) * half;
      const m = cam.matrixWorld.elements;
      tg = [tg[0] + m[0] * cx + m[4] * cy, tg[1] + m[1] * cx + m[5] * cy, tg[2] + m[2] * cx + m[6] * cy];
      radius = search(tg);
    }
    return { radius, target: tg };
  }
  let lastPreset = "iso";
  let userMoved = false;
  function preset(name, instant = false) {
    lastPreset = name;
    userMoved = false;
    const e = layout?.extent || { minX: 0, maxX: 0, minZ: 0, maxZ: 0 };
    const center = [(e.minX + e.maxX) / 2, 2, (e.minZ + e.maxZ) / 2];
    const presets = {
      iso: { theta: Math.PI * 0.34, phi: 0.9, target: center },
      top: { theta: 0, phi: 0.1, target: [center[0], 0, center[2]] },
      court: { theta: Math.PI * 0.5, phi: 1.28, target: [0, 6, 0], radius: 44 },
    };
    const p = presets[name] || presets.iso;
    const fitted = fitView(p.theta, p.phi, p.target);
    if (!p.radius) Object.assign(p, fitted);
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
    const sp = Math.sin(rig.phi);
    camera.position.set(
      rig.target[0] + rig.radius * sp * Math.sin(rig.theta),
      rig.target[1] + rig.radius * Math.cos(rig.phi),
      rig.target[2] + rig.radius * sp * Math.cos(rig.theta),
    );
    camera.lookAt(rig.target[0], rig.target[1], rig.target[2]);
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
      ${is3d ? `<button type="button" data-cam="iso" title="${esc(t("İzometrik görünüm", "Isometric view"))}">${esc(t("İzometrik", "Isometric"))}</button>
      <button type="button" data-cam="top" title="${esc(t("Kuş bakışı", "Top-down"))}">${esc(t("Kuş bakışı", "Top-down"))}</button>
      <button type="button" data-cam="court" title="${esc(t("Avludan bakış", "Courtyard view"))}">${esc(t("Avlu", "Court"))}</button>` : ""}
      <button type="button" data-act="mode" aria-pressed="${!is3d}" ${webgl ? "" : "disabled"}>${esc(is3d ? t("2D plan", "2D plan") : t("3D", "3D"))}</button>
      <button type="button" data-act="expand" aria-pressed="${el.classList.contains("is-expanded")}" title="${esc(t("Haritayı büyüt", "Expand map"))}" aria-label="${esc(t("Haritayı büyüt", "Expand map"))}">⤢</button>
      <button type="button" data-act="settings" aria-expanded="${!settings.hidden}" title="${esc(t("Harita ayarları", "Map settings"))}" aria-label="${esc(t("Harita ayarları", "Map settings"))}">⚙</button>`;
    legend.innerHTML = is3d
      ? `<span><i class="dot good"></i>${esc(t("iyi", "good"))}</span><span><i class="dot fair"></i>${esc(t("yıpranıyor", "wearing"))}</span><span><i class="dot bad"></i>${esc(t("kritik", "critical"))}</span>${prefs.residents ? `<span><i class="dot res"></i>${esc(t("A blok: sakin daireleri", "Block A: resident flats"))}</span>` : ""}`
      : "";
    const autoName = { low: t("Düşük", "Low"), medium: t("Orta", "Medium"), high: t("Yüksek", "High") }[quality];
    const lowShadows = quality === "low";
    settings.innerHTML = `
      <div class="estate-settings__head"><strong>${esc(t("Harita ayarları", "Map settings"))}</strong><button type="button" data-act="settings" aria-label="${esc(t("Kapat", "Close"))}">×</button></div>
      <div class="estate-row"><span>${esc(t("Görünüm", "View"))}</span>${segmented("mode", prefs.mode, [["3d", "3D"], ["plan", t("2D plan", "2D plan")]])}</div>
      <div class="estate-row"><span>${esc(t("Kalite", "Quality"))}</span>${segmented("quality", prefs.quality, [["auto", `${t("Otomatik", "Auto")}${prefs.quality === "auto" ? ` · ${autoName}` : ""}`], ["low", t("Düşük", "Low")], ["medium", t("Orta", "Medium")], ["high", t("Yüksek", "High")]])}</div>
      <div class="estate-row"><span>${esc(t("Saat", "Time"))}</span>${segmented("time", prefs.time, [["night", t("Gece", "Night")], ["day", t("Gündüz", "Day")]])}</div>
      <div class="estate-row"><span>${esc(t("Kare sınırı", "Frame cap"))}</span>${segmented("fps", prefs.fps, [[30, "30 fps"], [60, "60 fps"]])}</div>
      <div class="estate-checks">
        ${toggle("shadows", lowShadows ? t("Gölgeler (düşük kalitede kapalı)", "Shadows (off on low quality)") : t("Gölgeler", "Shadows"), lowShadows ? "disabled" : "")}
        ${toggle("animate", t("Animasyon (asansör, duman, lambalar)", "Animation (lift, smoke, lamps)"))}
        ${toggle("labels", t("Sistem etiketleri ve durum halkaları", "System labels and condition rings"))}
        ${toggle("residents", t("Sakin pencereleri (güvene göre renk)", "Resident windows (coloured by trust)"))}
        ${toggle("follow", t("Seçilen meseleye kamerayla git", "Move the camera to the selected issue"))}
        ${toggle("autoRotate", t("Yavaşça döndür", "Slowly rotate"))}
      </div>
      <p class="estate-perf" data-perf></p>
      <p class="estate-hint">${esc(t("Sürükle: döndür · Sağ tık / iki parmak: kaydır · Tekerlek / sıkıştır: yakınlaş · Ok tuşları, + / −, 0: sıfırla", "Drag: rotate · Right-drag / two fingers: pan · Wheel / pinch: zoom · Arrow keys, + / −, 0: reset"))}</p>`;
    loadingEl.textContent = world ? "" : t("3D harita yükleniyor…", "Loading the 3D map…");
    canvas.setAttribute("aria-label", t("Sitenin 3D haritası. Ok tuşlarıyla döndür, artı ve eksiyle yakınlaş.", "3D map of the estate. Arrow keys rotate, plus and minus zoom."));
    updatePerfText();
  }
  function updatePerfText() {
    const node = settings.querySelector("[data-perf]");
    if (!node) return;
    if (!renderer || prefs.mode !== "3d") {
      node.textContent = webgl ? "" : t("Bu tarayıcıda WebGL yok; 2D plan gösteriliyor.", "WebGL is unavailable in this browser; showing the 2D plan.");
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
      preset(button.dataset.cam);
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
      settings.hidden = !settings.hidden;
      renderChrome();
      if (!settings.hidden) settings.querySelector("button, input")?.focus();
    } else if (button.dataset.act === "expand") {
      setExpanded(!el.classList.contains("is-expanded"));
    } else if (button.dataset.act === "mode") {
      setPref("mode", prefs.mode === "3d" ? "plan" : "3d");
    }
  }
  function setExpanded(on) {
    el.classList.toggle("is-expanded", on);
    document.body.classList.toggle("estate-map-open", on);
    renderChrome();
    resize();
    if (on) canvas.focus({ preventScroll: true });
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && el.classList.contains("is-expanded") && el.isConnected) {
      setExpanded(false);
    }
  });

  function setPref(name, value) {
    prefs[name] = value;
    savePrefs();
    if (name === "quality") {
      perf.slowFor = 0;
      applyQuality(resolveQuality(value, env));
    }
    if (name === "mode") applyMode();
    if (name === "time" && world) applyTime();
    if (name === "shadows" && world) applyShadows();
    if (name === "residents" && world) world.residentMesh.visible = world.residentPick.visible = prefs.residents;
    if (name === "labels") syncLabels();
    renderChrome();
    invalidate();
  }

  // ------------------------------------------------------------- 3D world
  function makeRenderer() {
    const q = qualitySettings(quality, window.devicePixelRatio);
    const next = canvas.cloneNode(false);
    if (renderer) {
      renderer.dispose();
      renderer.forceContextLoss?.();
      canvas.replaceWith(next);
      canvas = next;
      bindCanvas();
    }
    renderer = new THREE.WebGLRenderer({ canvas, antialias: q.antialias, powerPreference: quality === "low" ? "low-power" : "high-performance" });
    renderer.setPixelRatio(q.pixelRatio);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.info.autoReset = true;
    canvas.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      say(t("Grafik bağlamı kayboldu; tarayıcı geri getirince harita yeniden çizilecek.", "Graphics context lost; the map redraws when the browser restores it."));
    });
    canvas.addEventListener("webglcontextrestored", () => invalidate());
  }

  function applyQuality(level) {
    const before = quality;
    quality = level;
    if (!world) return;
    const q = qualitySettings(quality, window.devicePixelRatio);
    if (qualitySettings(before).antialias !== q.antialias) makeRenderer();
    renderer.setPixelRatio(q.pixelRatio);
    world.sun.shadow.map?.dispose();
    world.sun.shadow.map = null;
    world.sun.shadow.mapSize.set(q.shadowSize || 512, q.shadowSize || 512);
    world.setTreeDensity(q.trees);
    applyShadows();
    resize();
  }

  function applyShadows() {
    const on = prefs.shadows && quality !== "low";
    if (renderer.shadowMap.enabled === on) return;
    renderer.shadowMap.enabled = on;
    world.sun.castShadow = on;
    world.scene.traverse((obj) => {
      if (obj.material) (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach((m) => (m.needsUpdate = true));
    });
  }

  function applyTime() {
    const night = prefs.time === "night";
    const w = world;
    w.scene.background = night ? w.sky.night : w.sky.day;
    w.scene.fog.color.setHex(night ? 0x121f31 : 0xc7d9e4);
    w.hemi.color.setHex(night ? 0x6583b8 : 0xdcebff);
    w.hemi.groundColor.setHex(night ? 0x22231f : 0x8f8669);
    w.hemi.intensity = night ? 1.9 : 1.75;
    w.sun.color.setHex(night ? 0xa9c2f2 : 0xffe2b3);
    w.sun.intensity = night ? 1.7 : 3.3;
    // Light rakes across the default view so shadows fall over the court and car park.
    w.sun.position.set(night ? 95 : -70, night ? 120 : 88, night ? 30 : 92);
    renderer.toneMappingExposure = night ? 1.3 : 1.05;
    for (const obj of w.nightOnly) obj.visible = night;
    w.mats.city.emissiveIntensity = night ? 1 : 0;
    w.mats.city.color.setHex(night ? 0x5d6677 : 0xffffff);
    w.mats.cityRoof.color.setHex(night ? 0x596273 : 0xd9d6ce);
    w.mats.cityPad.color.setHex(night ? 0x4a5059 : 0x85868a);
    w.mats.door.emissiveIntensity = night ? 1 : 0.12;
    w.mats.water.emissiveIntensity = night ? 0.5 : 0.1;
    w.mats.lampHead.color.setHex(night ? 0xffd9a0 : 0x8f9698);
    w.mats.stairWin.color.setHex(night ? 0xcfa860 : 0x7f9db3);
    paintWindows();
  }

  function buildWorld() {
    const T = THREE;
    const scene = new T.Scene();
    scene.fog = new T.Fog(0x121f31, 190, 620);
    // A long lens flattens the perspective: the estate reads like an architect's model.
    const camera = new T.PerspectiveCamera(30, 1, 1, 1500);
    const hemi = new T.HemisphereLight(0x6583b8, 0x22231f, 1.25);
    scene.add(hemi);
    const sun = new T.DirectionalLight(0xa9c2f2, 1.5);
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.05;
    sun.shadow.radius = 2.5;
    scene.add(sun);
    scene.add(sun.target);

    // ---- procedural textures (drawn once on small canvases; no image downloads)
    const textures = [];
    let seed = 11;
    const rnd = () => hash01((seed += 1));
    const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const tex = (w, h, draw, repeat = null) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      draw(c.getContext("2d"), w, h);
      const texture = new T.CanvasTexture(c);
      texture.colorSpace = T.SRGBColorSpace;
      if (repeat) {
        texture.wrapS = texture.wrapT = T.RepeatWrapping;
        texture.repeat.set(repeat[0], repeat[1]);
        texture.anisotropy = aniso;
      }
      textures.push(texture);
      return texture;
    };
    const tiled = (base, rx, ry) => {
      const texture = base.clone();
      texture.repeat.set(rx, ry);
      texture.needsUpdate = true;
      textures.push(texture);
      return texture;
    };
    const speckle = (g, w, h, count, alpha, size = 2) => {
      for (let i = 0; i < count; i += 1) {
        g.fillStyle = rnd() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
        g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * size, 1 + rnd() * size);
      }
    };
    const glowTexture = tex(64, 64, (g) => {
      const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.25, "rgba(255,255,255,.55)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 64, 64);
    });
    // One storey (3 m) by 6 m of rendered wall: slab line, rain streaks, grain.
    const facadeTex = tex(256, 128, (g, w, h) => {
      g.fillStyle = "#f4f0e7";
      g.fillRect(0, 0, w, h);
      speckle(g, w, h, 1500, 0.035);
      for (let i = 0; i < 16; i += 1) {
        const grad = g.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, "rgba(70,58,44,0.13)");
        grad.addColorStop(1, "rgba(70,58,44,0)");
        g.fillStyle = grad;
        g.fillRect(rnd() * w, 0, 3 + rnd() * 10, h * (0.35 + rnd() * 0.65));
      }
      g.fillStyle = "rgba(0,0,0,0.2)";
      g.fillRect(0, h - 5, w, 5);
      g.fillStyle = "rgba(255,255,255,0.4)";
      g.fillRect(0, h - 8, w, 3);
    }, [1, 1]);
    // Glass with drawn curtains and a dark mullion; tinted per window (lit, dark, TV blue).
    const windowTex = tex(64, 80, (g, w, h) => {
      const grad = g.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "#ffffff");
      grad.addColorStop(1, "#d8d8d8");
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);
      g.fillStyle = "rgba(0,0,0,0.26)";
      g.fillRect(w * 0.3, 0, w * 0.4, h);
      g.fillStyle = "rgba(0,0,0,0.07)";
      for (const x of [4, 9, 14, 48, 53, 58]) g.fillRect(x, 0, 2, h);
      g.fillStyle = "#26292c";
      g.fillRect(w / 2 - 2, 0, 4, h);
      g.fillRect(0, h * 0.28, w, 3);
    });
    const roofTex = tex(128, 128, (g, w, h) => {
      g.fillStyle = "#b9583c";
      g.fillRect(0, 0, w, h);
      for (let row = 0; row < 8; row += 1) {
        for (let col = -1; col < 11; col += 1) {
          const shade = Math.round((rnd() - 0.5) * 34);
          g.fillStyle = `rgb(${185 + shade},${88 + shade * 0.6},${60 + shade * 0.5})`;
          g.fillRect(col * 12.8 + (row % 2) * 6.4, row * 16, 11.6, 16);
        }
        g.fillStyle = "rgba(40,14,8,0.45)";
        g.fillRect(0, row * 16 + 13, w, 3);
        g.fillStyle = "rgba(255,200,170,0.18)";
        g.fillRect(0, row * 16, w, 2);
      }
    }, [1, 1]);
    const paveTex = tex(128, 128, (g, w, h) => {
      g.fillStyle = "#b9b1a0";
      g.fillRect(0, 0, w, h);
      for (let y = 0; y < 4; y += 1) for (let x = 0; x < 4; x += 1) {
        const v = Math.round((rnd() - 0.5) * 22);
        g.fillStyle = `rgb(${185 + v},${177 + v},${160 + v})`;
        g.fillRect(x * 32 + 1, y * 32 + 1, 30, 30);
      }
      speckle(g, w, h, 500, 0.04);
    }, [1, 1]);
    const pathTex = tex(64, 64, (g, w, h) => {
      g.fillStyle = "#a9705a";
      g.fillRect(0, 0, w, h);
      for (let y = 0; y < 8; y += 1) for (let x = -1; x < 4; x += 1) {
        const v = Math.round((rnd() - 0.5) * 30);
        g.fillStyle = `rgb(${176 + v},${118 + v * 0.7},${96 + v * 0.6})`;
        g.fillRect(x * 16 + (y % 2) * 8 + 0.5, y * 8 + 0.5, 15, 7);
      }
    }, [1, 1]);
    const grassTex = tex(128, 128, (g, w, h) => {
      g.fillStyle = "#4c7a3f";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "rgba(255,255,220,0.06)";
      g.fillRect(0, 0, w / 2, h); // mowing stripes
      for (let i = 0; i < 2600; i += 1) {
        g.fillStyle = ["rgba(30,70,28,.35)", "rgba(110,160,70,.3)", "rgba(70,120,50,.35)"][i % 3];
        g.fillRect(rnd() * w, rnd() * h, 1, 1 + rnd() * 3);
      }
    }, [1, 1]);
    const asphaltTex = tex(128, 128, (g, w, h) => {
      g.fillStyle = "#3f4245";
      g.fillRect(0, 0, w, h);
      speckle(g, w, h, 2200, 0.06, 1);
      g.strokeStyle = "rgba(0,0,0,0.28)";
      for (let i = 0; i < 4; i += 1) {
        g.beginPath();
        let x = rnd() * w;
        let y = rnd() * h;
        g.moveTo(x, y);
        for (let k = 0; k < 5; k += 1) g.lineTo((x += (rnd() - 0.5) * 30), (y += (rnd() - 0.5) * 30));
        g.stroke();
      }
    }, [1, 1]);
    const roadTex = tex(128, 64, (g, w, h) => {
      g.fillStyle = "#34373a";
      g.fillRect(0, 0, w, h);
      speckle(g, w, h, 900, 0.05, 1);
      g.fillStyle = "#cfc9b4";
      g.fillRect(14, h / 2 - 1.5, 54, 3);
      g.fillStyle = "#8f8d84";
      g.fillRect(0, 0, w, 3);
      g.fillRect(0, h - 3, w, 3);
    }, [1, 1]);
    const earthTex = tex(128, 128, (g, w, h) => {
      g.fillStyle = "#484b4f";
      g.fillRect(0, 0, w, h);
      speckle(g, w, h, 1800, 0.04);
    }, [160, 160]);
    const brickTex = tex(128, 64, (g, w, h) => {
      g.fillStyle = "#6d4a3c";
      g.fillRect(0, 0, w, h);
      for (let y = 0; y < 8; y += 1) for (let x = -1; x < 8; x += 1) {
        const v = Math.round((rnd() - 0.5) * 36);
        g.fillStyle = `rgb(${150 + v},${86 + v * 0.6},${66 + v * 0.5})`;
        g.fillRect(x * 16 + (y % 2) * 8 + 1, y * 8 + 1, 14, 6);
      }
    }, [3, 2.4]);
    // The surrounding city is drawn as quiet massing blocks, the way an architect's
    // model shows context: floor lines by day, a scatter of lit windows by night.
    const cityCells = Array.from({ length: 160 }, () => rnd());
    const cityDraw = (lit) => (g, w, h) => {
      g.fillStyle = lit ? "#000" : "#e9e6df";
      g.fillRect(0, 0, w, h);
      if (!lit) {
        g.fillStyle = "rgba(40,48,58,0.16)";
        for (let row = 0; row < 8; row += 1) g.fillRect(0, row * 16 + 5, w, 6);
        g.fillStyle = "rgba(255,255,255,0.35)";
        for (let col = 0; col < 10; col += 1) g.fillRect(col * 12.8 + 10, 0, 2.8, h);
        return;
      }
      cityCells.forEach((r, i) => {
        if (r > 0.2) return;
        g.fillStyle = r < 0.02 ? "#4c6a9c" : r < 0.12 ? "#b98a48" : "#8f6430";
        g.fillRect((i % 20) * 6.4 + 1.5, Math.floor(i / 20) * 16 + 6, 3.6, 4.5);
      });
    };
    const cityTex = tex(128, 128, cityDraw(false));
    const cityLitTex = tex(128, 128, cityDraw(true));
    const aoTex = tex(128, 128, (g, w, h) => {
      g.shadowColor = "rgba(0,0,0,1)";
      g.shadowBlur = 15;
      g.fillStyle = "rgba(0,0,0,0.9)";
      g.fillRect(17, 17, w - 34, h - 34);
    });
    const stripeTex = tex(64, 8, (g, w, h) => {
      for (let i = 0; i < 8; i += 1) {
        g.fillStyle = i % 2 ? "#f1ede2" : "#cf3b30";
        g.fillRect(i * 8, 0, 8, h);
      }
    });
    const signTex = tex(512, 64, (g, w, h) => {
      g.fillStyle = "#1f3a33";
      g.fillRect(0, 0, w, h);
      g.strokeStyle = "#d9c88f";
      g.lineWidth = 3;
      g.strokeRect(5, 5, w - 10, h - 10);
      g.fillStyle = "#efe2b4";
      g.font = "700 30px Georgia, 'Times New Roman', serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("DARAMCIK  APARTMANI", w / 2, h / 2 + 2);
    });
    const skyTex = (top, mid, low) =>
      tex(4, 256, (g, w, h) => {
        const grad = g.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, top);
        grad.addColorStop(0.42, mid);
        grad.addColorStop(0.62, low);
        grad.addColorStop(1, low);
        g.fillStyle = grad;
        g.fillRect(0, 0, w, h);
      });
    const sky = { night: skyTex("#04070f", "#0b1626", "#152438"), day: skyTex("#4f8cc6", "#9cc3e0", "#cfe0ea") };
    scene.background = sky.night;

    const lambert = (color, extra = {}) => new T.MeshLambertMaterial({ color, ...extra });
    const basic = (color, extra = {}) => new T.MeshBasicMaterial({ color, ...extra });
    const L = layout;
    const H = BLOCK.height;
    const W = BLOCK.width;
    const D = BLOCK.depth;
    const FH = BLOCK.floorHeight;
    const e = L.extent;
    const mats = {
      earth: lambert(0xffffff, { map: earthTex }),
      plate: lambert(0xffffff, { map: tiled(paveTex, (e.maxX - e.minX + 6) / 6, (e.maxZ - e.minZ + 7) / 6) }),
      grass: lambert(0xffffff, { map: tiled(grassTex, (L.halfW * 2) / 5, (BLOCK.court - 1) / 5) }),
      path: lambert(0xffffff, { map: tiled(pathTex, 1, 1) }),
      asphalt: lambert(0xffffff, { map: tiled(asphaltTex, 4, 5) }),
      road: lambert(0xffffff, { map: tiled(roadTex, (e.maxX - e.minX + 260) / 9, 1) }),
      facade: lambert(0xffffff, { map: tiled(facadeTex, W / 6, BLOCK.floors) }),
      facadeSide: lambert(0xffffff, { map: tiled(facadeTex, D / 6, BLOCK.floors) }),
      concrete: lambert(0xb8b4aa),
      darkConcrete: lambert(0x77746c),
      plinth: lambert(0x7b746a),
      slab: lambert(0xe6e0d2),
      panel: lambert(0xffffff),
      strip: lambert(0xffffff),
      frame: lambert(0xf3f1ea),
      roof: lambert(0xffffff, { map: roofTex }),
      glass: new T.MeshLambertMaterial({ color: 0xa9cfdc, transparent: true, opacity: 0.3, depthWrite: false }),
      cabin: lambert(0xe6e2d6, { emissive: new T.Color(0x6a5a30), emissiveIntensity: 1 }),
      metal: lambert(0x848c8f),
      darkMetal: lambert(0x33393b),
      tank: lambert(0xb4c0c4),
      brick: lambert(0xffffff, { map: brickTex }),
      wood: lambert(0x7a5638),
      trunk: lambert(0x4d382a),
      crown: lambert(0xffffff, { flatShading: true }),
      car: lambert(0xffffff),
      carGlass: lambert(0x1a2227),
      tyre: lambert(0x141516),
      container: lambert(0x2f6b4a),
      bag: lambert(0x17191b, { flatShading: true }),
      pothole: lambert(0x121314),
      line: basic(0xd9d3c0),
      tarp: lambert(0x2f6fb4),
      puddle: lambert(0x315f7a, { emissive: new T.Color(0x0d2230), emissiveIntensity: 1 }),
      water: lambert(0x3d7f9c, { emissive: new T.Color(0x1d5a78), emissiveIntensity: 0.5 }),
      booth: lambert(0xdcd6c6),
      boothWin: basic(0xf2cf86),
      barrier: lambert(0xffffff, { map: stripeTex }),
      door: lambert(0x39312a, { emissive: new T.Color(0xf0b860), emissiveIntensity: 1 }),
      stairWin: basic(0xcfa860),
      lampHead: basic(0xffd9a0),
      city: lambert(0xffffff, { map: cityTex, emissive: new T.Color(0xffffff), emissiveMap: cityLitTex, emissiveIntensity: 1 }),
      cityRoof: lambert(0xd9d6ce),
      cityPad: lambert(0x85868a),
      sign: basic(0xffffff, { map: signTex }),
      cloth: lambert(0xffffff),
      skin: lambert(0xd9a988),
      ringBase: basic(0xffffff, { transparent: true, opacity: 0.6, depthWrite: false }),
      window: basic(0xffffff, { map: windowTex }),
      halo: basic(0xffb45e, { map: glowTexture, transparent: true, opacity: 0.2, blending: T.AdditiveBlending, depthWrite: false }),
      pool: basic(0xffa955, { map: glowTexture, transparent: true, opacity: 0.38, blending: T.AdditiveBlending, depthWrite: false }),
      ao: basic(0xffffff, { map: aoTex, transparent: true, opacity: 0.62, depthWrite: false }),
      pickProxy: basic(0xffffff, { colorWrite: false, depthWrite: false }),
      beam: basic(0xf2cf86, { transparent: true, opacity: 0.35, blending: T.AdditiveBlending, depthWrite: false }),
    };
    const geos = [];
    const geo = (g) => (geos.push(g), g);
    const box = (w, h, d) => geo(new T.BoxGeometry(w, h, d));
    const unitBox = box(1, 1, 1);
    const mesh = (g, m, x, y, z, { cast = true, receive = true, parent = scene } = {}) => {
      const o = new T.Mesh(g, m);
      o.position.set(x, y, z);
      o.castShadow = cast;
      o.receiveShadow = receive;
      parent.add(o);
      return o;
    };
    const flat = (w, d, m, x, y, z) => {
      const o = mesh(geo(new T.PlaneGeometry(w, d)), m, x, y, z, { cast: false });
      o.rotation.x = -Math.PI / 2;
      return o;
    };
    const dummy = new T.Object3D();
    dummy.rotation.order = "YXZ"; // tilt first, then turn with the block
    const tint = new T.Color();
    // items: [x, y, z, yaw, tilt, sx, sy, sz]
    const instanced = (g, m, items, { cast = true, receive = false, colors = null, capacity = 0 } = {}) => {
      const im = new T.InstancedMesh(g, m, Math.max(1, items.length, capacity));
      items.forEach((it, i) => {
        dummy.position.set(it[0], it[1], it[2]);
        dummy.rotation.set(it[4] || 0, it[3] || 0, 0);
        dummy.scale.set(it[5] || 1, it[6] || it[5] || 1, it[7] || it[5] || 1);
        dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
        if (colors) im.setColorAt(i, tint.set(colors[i % colors.length]));
      });
      im.count = items.length;
      im.castShadow = cast;
      im.receiveShadow = receive;
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.computeBoundingSphere();
      scene.add(im);
      return im;
    };
    const points = (positions, colors, size, { opacity = 1, attenuate = true, fog = true, map = glowTexture } = {}) => {
      const g = geo(new T.BufferGeometry());
      g.setAttribute("position", new T.BufferAttribute(new Float32Array(positions.flat()), 3));
      g.setAttribute("color", new T.BufferAttribute(new Float32Array(colors.flat()), 3));
      const m = new T.PointsMaterial({ size, map, vertexColors: true, transparent: true, opacity, depthWrite: false, blending: T.AdditiveBlending, sizeAttenuation: attenuate, fog });
      const p = new T.Points(g, m);
      p.frustumCulled = false;
      scene.add(p);
      return p;
    };
    const pickables = [];
    const pick = (obj, system) => {
      obj.userData.system = system;
      pickables.push(obj);
      return obj;
    };
    const nightOnly = [];
    /** A block-local spot as an instancing item in world space. */
    const on = (b, lx, y, lz, face = 0, tilt = 0, sx = 1, sy = sx, sz = sx) => {
      const [x, , z] = toWorld(b, lx, 0, lz);
      return [x, y, z, b.rot + face, tilt, sx, sy, sz];
    };

    // ---- ground: the city floor, the estate's paved plate, lawn, paths, roads
    flat(1600, 1600, mats.earth, 0, -0.06, 0);
    const plateW = e.maxX - e.minX + 5.5;
    const plateD = e.maxZ - e.minZ + 6.5;
    flat(plateW, plateD, mats.plate, (e.minX - 4 + e.maxX + 1.5) / 2, 0, (e.minZ - 5 + e.maxZ + 1.5) / 2);
    const courtW = L.halfW * 2;
    flat(courtW, BLOCK.court - 1, mats.grass, 0, 0.02, 0);
    instanced(box(courtW + 0.4, 0.16, 0.22), mats.concrete, [[0, 0.08, (BLOCK.court - 1) / 2], [0, 0.08, -(BLOCK.court - 1) / 2]], { receive: true });
    mats.path.map.repeat.set(courtW / 2, 1.3);
    flat(courtW, 2.6, mats.path, 0, 0.04, 0);
    const walkTex = tiled(pathTex, 1.2, (BLOCK.court / 2 - 1.2) / 2);
    const walk = lambert(0xffffff, { map: walkTex });
    for (const b of L.blocks) {
      const dz = b.z > 0 ? -1 : 1;
      flat(2.4, BLOCK.court / 2 - 1.2, walk, b.x, 0.04, b.z + dz * (D / 2 + (BLOCK.court / 2 - 1.2) / 2));
    }
    const roadZ = e.maxZ + 6;
    flat(e.maxX - e.minX + 260, 7.5, mats.road, (e.maxX + e.minX) / 2, 0.0, roadZ);

    // ---- blocks: rendered walls, plinth, eaves, tiled hip roof, stair core, lift
    const bodyTints = [0xf3e7d0, 0xeedcc6, 0xe6e6d8, 0xf1dfc8, 0xe9dccb];
    const accents = [0xb5644a, 0xc79f4c, 0x4f8087, 0x8b9a5c, 0x7e7098, 0xa9705c, 0x5d7f9c, 0xb08a3e, 0x6f8f6a, 0x9c5f6a];
    const blockItems = (y, sx = 1, sy = 1, sz = 1) => L.blocks.map((b) => on(b, 0, y, 0, 0, 0, sx, sy, sz));
    const bodies = instanced(box(W, H, D), [mats.facadeSide, mats.facadeSide, mats.concrete, mats.concrete, mats.facade, mats.facade], blockItems(H / 2), { receive: true, colors: L.blocks.map((b) => bodyTints[b.index % bodyTints.length]) });
    pick(bodies, "bina");
    instanced(box(W + 0.3, 0.9, D + 0.3), mats.plinth, blockItems(0.45), { receive: true });
    instanced(box(W + 1.5, 0.26, D + 1.5), mats.slab, blockItems(H + 0.13));
    instanced(geo(new T.PlaneGeometry(W + 6, D + 6)), mats.ao, L.blocks.map((b) => [b.x, 0.07, b.z, 0, -Math.PI / 2]), { cast: false }).renderOrder = 1;
    const roofH = 2.7;
    const roofGeo = (() => {
      const a = (W + 1.5) / 2;
      const b = (D + 1.5) / 2;
      const r = a - b;
      const P = { fl: [-a, 0, b], fr: [a, 0, b], bl: [-a, 0, -b], br: [a, 0, -b], rl: [-r, roofH, 0], rr: [r, roofH, 0] };
      const tris = [
        [P.fl, P.fr, P.rr], [P.fl, P.rr, P.rl],
        [P.br, P.bl, P.rl], [P.br, P.rl, P.rr],
        [P.fr, P.br, P.rr],
        [P.bl, P.fl, P.rl],
      ];
      const pos = [];
      const uv = [];
      tris.forEach((tri, i) => {
        for (const p of tri) {
          pos.push(...p);
          uv.push((i < 4 ? p[0] : p[2]) / 3.2, (p[1] / roofH) * 2.4);
        }
      });
      const g = geo(new T.BufferGeometry());
      g.setAttribute("position", new T.BufferAttribute(new Float32Array(pos), 3));
      g.setAttribute("uv", new T.BufferAttribute(new Float32Array(uv), 2));
      g.computeVertexNormals();
      return g;
    })();
    pick(instanced(roofGeo, mats.roof, blockItems(H + 0.26), { receive: true }), "cati");
    const slope = Math.atan(roofH / ((D + 1.5) / 2));
    const roofY = (lz) => H + 0.26 + roofH * (1 - Math.abs(lz) / ((D + 1.5) / 2));
    const A = L.blocks[0];
    const tarp = mesh(box(6.4, 0.1, 3.6), mats.tarp, ...toWorld(A, 2.6, roofY(3.4) + 0.12, 3.4));
    tarp.rotation.order = "YXZ";
    tarp.rotation.set(slope, A.rot + 0.06, 0);

    const chimneys = [];
    const solar = [];
    const solarTanks = [];
    const strips = [];
    const stairWins = [];
    const doors = [];
    const canopies = [];
    const steps = [];
    const bushes = [];
    const posts = [];
    const machineRooms = [];
    const shafts = [];
    const cabins = [];
    for (const b of L.blocks) {
      for (const lx of [-5.5, 5.2]) chimneys.push(on(b, lx, roofY(1.6) + 0.5, -1.6, 0, 0, 0.9, 2.2, 0.9));
      for (const lx of [-6.4, -3.6, 0.2]) {
        if (hash01(b.index * 31 + lx) < 0.25) continue;
        solar.push(on(b, lx, roofY(3.3) + 0.22, 3.3, 0, slope + 0.25));
        solarTanks.push(on(b, lx, roofY(2.5) + 0.42, 2.5));
      }
      strips.push(on(b, 0, (H + 0.2) / 2, D / 2 + 0.1));
      for (let floor = 1; floor < BLOCK.floors; floor += 1) stairWins.push(on(b, 0, floor * FH + 1.15, D / 2 + 0.27));
      doors.push(on(b, 0, 1.25, D / 2 + 0.27));
      canopies.push(on(b, 0, 2.75, D / 2 + 1.1));
      steps.push(on(b, 0, 0.12, D / 2 + 0.9));
      for (const lx of [-8, -6.2, -4.3, -2.6, 2.6, 4.3, 6.2, 8]) {
        const s = 0.7 + hash01(lx * 7 + b.index) * 0.35;
        bushes.push(on(b, lx, 0.5 * s, D / 2 + 1.05, 0, 0, s * 1.1, s * 0.8, s * 0.9));
      }
      const sx = W / 2 + 1.3;
      shafts.push(on(b, sx, (H + 1.6) / 2, 0));
      machineRooms.push(on(b, sx, H + 2.1, 0));
      for (const [px, pz] of [[-1.15, -1.25], [1.15, -1.25], [-1.15, 1.25], [1.15, 1.25]]) posts.push(on(b, sx + px, (H + 1.6) / 2, pz));
      const [cx0, , cz0] = toWorld(b, sx, 0, 0);
      const cabin = pick(mesh(box(1.7, 2.4, 1.9), mats.cabin, cx0, 1.4, cz0), "asansor");
      cabin.rotation.y = b.rot;
      cabins.push({ mesh: cabin, phase: b.index * 1.7 });
    }
    const accentOf = (b, k = 1) => tint.set(accents[b.index % accents.length]).multiplyScalar(k).getHex();
    instanced(box(0.9, 1, 0.9), mats.brick, chimneys);
    instanced(box(1.5, 0.07, 1.9), lambert(0x1c2b3d, { emissive: new T.Color(0x0a1420), emissiveIntensity: 1 }), solar);
    const solarTankGeo = geo(new T.CylinderGeometry(0.28, 0.28, 1.5, 10));
    solarTankGeo.rotateZ(Math.PI / 2);
    instanced(solarTankGeo, mats.tank, solarTanks);
    instanced(box(2.3, H + 0.2, 0.34), mats.strip, strips, { receive: true, colors: L.blocks.map((b) => accentOf(b, 0.92)) });
    instanced(geo(new T.PlaneGeometry(1.1, 1.3)), mats.stairWin, stairWins, { cast: false });
    instanced(geo(new T.PlaneGeometry(1.7, 2.3)), mats.door, doors, { cast: false });
    instanced(box(3.4, 0.2, 2), mats.slab, canopies);
    instanced(box(3, 0.24, 1.6), mats.concrete, steps, { receive: true });
    const blob = geo(new T.IcosahedronGeometry(1, 1));
    instanced(blob, mats.crown, bushes, { colors: [0x3c6a3a, 0x4a7a40, 0x35603a, 0x557f44] });
    pick(instanced(box(2.3, H + 1.6, 2.5), mats.glass, shafts, { cast: false }), "asansor");
    pick(instanced(box(2.7, 1.2, 2.9), mats.darkConcrete, machineRooms), "asansor");
    instanced(box(0.14, H + 1.6, 0.14), mats.darkMetal, posts);

    // Windows (frame, glass, sill), balconies with coloured fronts, and the clutter of
    // lived-in flats: air conditioners, satellite dishes, washing lines.
    const windows = [];
    const frames = [];
    const sills = [];
    const slabs = [];
    const fronts = [];
    const frontColors = [];
    const sides = [];
    const acs = [];
    const dishes = [];
    const laundry = [];
    for (const b of L.blocks) {
      const accent = accentOf(b);
      for (let floor = 0; floor < BLOCK.floors; floor += 1) {
        const y = floor * FH + 1.7;
        for (const [sign, face] of [[1, 0], [-1, Math.PI]]) {
          const wall = sign * (D / 2);
          for (let slot = 0; slot < 6; slot += 1) {
            const lx = windowX(slot);
            windows.push({ pos: on(b, lx, y, wall + sign * 0.09, face), block: b.index, floor, slot, front: face === 0 });
            frames.push(on(b, lx, y, wall + sign * 0.02, face));
            sills.push(on(b, lx, y - 0.92, wall + sign * 0.12, face));
          }
          for (const fx of [-4.8, 4.8]) {
            const key = b.index * 977 + floor * 53 + fx * 7 + sign * 3;
            if (floor > 0) {
              slabs.push(on(b, fx, floor * FH, wall + sign * 0.75, face));
              fronts.push(on(b, fx, floor * FH + 0.55, wall + sign * 1.46, face));
              frontColors.push(hash01(key) < 0.12 ? 0xd8d2c4 : accent);
              for (const ex of [-2.76, 2.76]) sides.push(on(b, fx + ex, floor * FH + 0.55, wall + sign * 0.75, face));
              if (hash01(key + 1) < 0.24) dishes.push(on(b, fx + (hash01(key + 2) < 0.5 ? -2.3 : 2.3), floor * FH + 1.35, wall + sign * 1.5, face, 1.15));
              if (hash01(key + 3) < 0.26) {
                for (let k = 0; k < 4; k += 1) laundry.push(on(b, fx - 1.2 + k * 0.75 + hash01(key + k) * 0.2, floor * FH + 1.95, wall + sign * 1.3, face, 0, 1, 0.75 + hash01(key + k * 5) * 0.5, 1));
              }
            }
            if (hash01(key + 9) < 0.34) acs.push(on(b, Math.sign(fx) * 8.42, floor * FH + 0.75, wall + sign * 0.2, face));
          }
        }
        for (const [sign, face] of [[1, Math.PI / 2], [-1, -Math.PI / 2]]) {
          for (const lz of [-2.9, 2.9]) {
            const lx = sign * (W / 2);
            windows.push({ pos: on(b, lx + sign * 0.09, y, lz, face), block: b.index, floor, slot: -1, front: false });
            frames.push(on(b, lx + sign * 0.02, y, lz, face));
            sills.push(on(b, lx + sign * 0.12, y - 0.92, lz, face));
          }
        }
      }
    }
    instanced(box(1.52, 1.78, 0.1), mats.frame, frames, { cast: false, receive: true });
    instanced(box(1.66, 0.09, 0.2), mats.slab, sills, { cast: false });
    const windowMesh = instanced(geo(new T.PlaneGeometry(1.3, 1.56)), mats.window, windows.map((w) => w.pos), { cast: false, colors: [0xffffff] });
    const haloMesh = instanced(geo(new T.PlaneGeometry(3.6, 3.9)), mats.halo, [], { cast: false, capacity: windows.length });
    haloMesh.frustumCulled = false;
    haloMesh.renderOrder = 3;
    nightOnly.push(haloMesh);
    instanced(box(5.6, 0.18, 1.5), mats.slab, slabs, { receive: true });
    instanced(box(5.6, 1, 0.09), mats.panel, fronts, { receive: true, colors: frontColors });
    instanced(box(0.09, 1, 1.5), mats.slab, sides);
    instanced(box(0.9, 0.58, 0.36), mats.frame, acs);
    instanced(geo(new T.CylinderGeometry(0.42, 0.42, 0.05, 12)), mats.tank, dishes, { cast: false });
    instanced(box(0.55, 0.62, 0.03), mats.cloth, laundry, { cast: false, colors: [0xe9e4d8, 0xc94f45, 0x3f6fa8, 0xe0b84c, 0xf0f0f0, 0x6aa377, 0xd98aa0, 0x2f3d57] });

    // Named residents' flats in Blok A: a trust-coloured rail on the balcony, plus an
    // unseen pick target covering the flat's front so it is easy to hit.
    const residentMesh = new T.InstancedMesh(box(5.6, 0.2, 0.14), basic(0xffffff), 32);
    residentMesh.count = 0;
    residentMesh.frustumCulled = false;
    scene.add(residentMesh);
    const residentPick = new T.InstancedMesh(geo(new T.PlaneGeometry(5.8, 2.8)), mats.pickProxy, 32);
    residentPick.count = 0;
    residentPick.frustumCulled = false;
    scene.add(residentPick);
    pickables.push(residentPick);

    // ---- courtyard: ornamental pool, kamelya, playground, benches, lamps, trees
    pick(mesh(geo(new T.CylinderGeometry(3, 3.25, 0.62, 28)), mats.concrete, 0, 0.31, 0), "temizlik");
    mesh(geo(new T.CylinderGeometry(2.65, 2.65, 0.1, 28)), mats.water, 0, 0.6, 0, { cast: false });
    mesh(geo(new T.CylinderGeometry(0.22, 0.34, 1.5, 10)), mats.concrete, 0, 1.1, 0);
    mesh(geo(new T.CylinderGeometry(0.95, 0.3, 0.3, 14)), mats.concrete, 0, 1.95, 0);
    const lampXs = [];
    for (let x = -L.halfW + 4; x <= L.halfW - 2; x += 11) lampXs.push(x);
    const kx = (lampXs.find((x) => x > 3) ?? 8) + 5.5;
    const kz = 5.5;
    mesh(geo(new T.CylinderGeometry(2.5, 2.6, 0.18, 6)), mats.wood, kx, 0.1, kz, { cast: false });
    mesh(geo(new T.CylinderGeometry(0.15, 3.1, 1.3, 6)), mats.roof, kx, 3.25, kz);
    instanced(box(0.16, 2.6, 0.16), mats.wood, Array.from({ length: 6 }, (_, i) => [kx + Math.cos((i / 6) * Math.PI * 2) * 2.3, 1.3, kz + Math.sin((i / 6) * Math.PI * 2) * 2.3]));
    mesh(geo(new T.CylinderGeometry(0.8, 0.8, 0.08, 10)), mats.wood, kx, 0.85, kz);

    const playX = -L.halfW + 6;
    flat(8.5, 6, lambert(0xcdb98a), playX + 0.4, 0.035, 5);
    const frameItems = [];
    for (const dx of [-2.2, 1.4]) for (const dz of [-0.7, 0.7]) frameItems.push([playX + dx, 1.3, 4.6 + dz, 0, dz > 0 ? -0.26 : 0.26, 1]);
    instanced(box(0.12, 2.75, 0.12), mats.metal, frameItems);
    mesh(box(3.9, 0.12, 0.12), mats.metal, playX - 0.4, 2.62, 4.6);
    instanced(box(0.5, 0.06, 0.22), lambert(0xd2473b), [[playX - 1.2, 0.75, 4.6], [playX + 0.4, 0.75, 4.6]]);
    instanced(box(0.03, 1.85, 0.03), mats.darkMetal, [-1.42, -0.98, 0.18, 0.62].map((dx) => [playX + dx, 1.68, 4.6]), { cast: false });
    mesh(box(1.4, 1.9, 1.4), lambert(0xe0b84c), playX + 3.2, 0.95, 6.6);
    const slide = mesh(box(0.9, 0.1, 3.6), lambert(0x3f8fc0), playX + 3.2, 1.0, 4.2);
    slide.rotation.x = -0.52;

    const treeSpots = [];
    for (let x = -L.halfW + 3; x <= L.halfW - 3; x += 6.5) {
      for (const z of [-6.6, 6.6]) {
        if (Math.abs(x) < 4.5 || Math.abs(x - (L.halfW - 3)) < 3) continue;
        if (z > 0 && (Math.abs(x - playX) < 5.5 || Math.abs(x - kx) < 4)) continue;
        treeSpots.push([x + (hash01(x * 3 + z) - 0.5) * 1.4, z + (hash01(x + z * 7) - 0.5) * 1.2, 0]);
      }
    }
    for (let z = e.minZ; z <= e.maxZ; z += 5) treeSpots.push([e.minX - 2.2, z, 1]);
    for (let x = e.minX + 4; x <= e.maxX - 2; x += 6) treeSpots.push([x, e.minZ - 3.2, 1]);
    const trunkItems = [];
    const crownItems = [];
    treeSpots.forEach(([x, z, kind], i) => {
      const s = 0.85 + hash01(i * 13) * 0.55;
      if (kind === 1) {
        // cypress / poplar along the walls
        trunkItems.push([x, 0.8, z, 0, 0, 0.8, 0.75, 0.8]);
        crownItems.push([x, 3.2 * s, z, 0, 0, 1.15 * s, 2.6 * s, 1.15 * s], [x, 5.6 * s, z, 1, 0, 0.9 * s, 2.3 * s, 0.9 * s], [x, 7.6 * s, z, 2, 0, 0.55 * s, 1.7 * s, 0.55 * s]);
      } else {
        trunkItems.push([x, 1.3, z, 0, 0, 1, 1.2, 1]);
        const r = hash01(i * 7) * 6;
        crownItems.push(
          [x, 3.6 * s, z, r, 0, 2.0 * s, 1.7 * s, 2.0 * s],
          [x + Math.cos(r) * 1.1 * s, 3.1 * s, z + Math.sin(r) * 1.1 * s, r + 1, 0, 1.4 * s, 1.2 * s, 1.4 * s],
          [x - Math.cos(r) * 0.9 * s, 4.4 * s, z - Math.sin(r) * 0.9 * s, r + 2, 0, 1.3 * s, 1.15 * s, 1.3 * s],
        );
      }
    });
    const trunks = instanced(geo(new T.CylinderGeometry(0.2, 0.32, 2.2, 6)), mats.trunk, trunkItems);
    const crownColors = [];
    treeSpots.forEach(([, , kind], i) => {
      const palette = kind === 1 ? [0x2c5136, 0x315a3a, 0x284a33] : [0x3f6f3a, 0x4f8043, 0x396338, 0x5d8c48, 0x487540];
      for (let k = 0; k < 3; k += 1) crownColors.push(tint.set(palette[(i + k) % palette.length]).multiplyScalar(0.9 + k * 0.1).getHex());
    });
    const crowns = instanced(blob, mats.crown, crownItems, { colors: crownColors });

    const benchSeats = [];
    const benchBacks = [];
    for (let x = -L.halfW + 9.5; x <= L.halfW - 6; x += 11) {
      for (const z of [-1.9, 1.9]) {
        if (Math.abs(x) < 5) continue;
        benchSeats.push([x, 0.45, z]);
        benchBacks.push([x, 0.85, z + Math.sign(z) * 0.27, 0, Math.sign(z) * 0.2]);
      }
    }
    instanced(box(1.9, 0.1, 0.55), mats.wood, benchSeats);
    instanced(box(1.9, 0.5, 0.08), mats.wood, benchBacks);

    const ex = L.east;
    const wx = L.west;
    const lamps = [];
    for (const x of lampXs) for (const z of [-3.6, 3.6]) lamps.push([x, 2.2, z]);
    lamps.push([ex - 10.2, 2.2, 6], [ex + 10.2, 2.2, 6], [ex - 10.2, 2.2, -18], [ex + 10.2, 2.2, -18], [ex, 2.2, -19.6], [wx + 4.6, 2.2, -1.5], [wx + 4.6, 2.2, 12]);
    for (let x = e.minX; x <= e.maxX + 30; x += 22) lamps.push([x, 2.2, roadZ - 4.4]);
    instanced(geo(new T.CylinderGeometry(0.07, 0.11, 4.4, 6)), mats.darkMetal, lamps);
    instanced(box(0.7, 0.14, 0.34), mats.lampHead, lamps.map(([x, , z]) => [x, 4.42, z]), { cast: false });
    const glowBase = lamps.map(() => [1, 0.8, 0.5]);
    const glows = points(lamps.map(([x, , z]) => [x, 4.38, z]), glowBase, 4.2);
    const pools = instanced(geo(new T.PlaneGeometry(13, 13)), mats.pool, lamps.map(([x, , z]) => [x, 0.09, z, 0, -Math.PI / 2]), { cast: false });
    pools.renderOrder = 2;
    nightOnly.push(glows, pools);

    // ---- west service strip: boiler house (heating), transformer (electrics), water tower
    pick(mesh(box(8, 4.2, 6.5), mats.brick, wx, 2.1, -8), "isitma");
    mesh(box(8.9, 0.3, 7.4), mats.slab, wx, 4.35, -8);
    mesh(box(0.1, 2.3, 1.5), mats.darkMetal, wx + 4.03, 1.15, -8.6, { cast: false });
    mesh(box(0.06, 0.9, 1.6), mats.stairWin, wx + 4.03, 2.6, -6.4, { cast: false });
    pick(mesh(geo(new T.CylinderGeometry(0.5, 0.72, 10, 12)), mats.brick, wx - 1.5, 5, -8), "isitma");
    mesh(geo(new T.CylinderGeometry(0.62, 0.62, 0.35, 12)), mats.darkConcrete, wx - 1.5, 9.7, -8);
    mesh(box(3.6, 0.2, 2.8), mats.concrete, wx, 0.1, 0.5, { cast: false });
    pick(mesh(box(2.4, 2.1, 1.6), lambert(0x6d8076), wx, 1.25, 0.5), "elektrik");
    mesh(box(2.6, 0.12, 1.8), mats.darkMetal, wx, 2.36, 0.5);
    mesh(box(0.03, 0.62, 0.62), lambert(0xe9c021), wx + 1.21, 1.45, 0.5, { cast: false });
    instanced(box(0.1, 1.5, 0.1), mats.metal, [[-2, -1.2], [2, -1.2], [-2, 2.2], [2, 2.2], [0, -1.2], [0, 2.2]].map(([dx, dz]) => [wx + dx, 0.75, 0.5 + dz - 0.5]));
    pick(mesh(geo(new T.CylinderGeometry(1.9, 1.9, 3.1, 20)), mats.tank, wx, 5.3, 8), "su");
    mesh(geo(new T.CylinderGeometry(0.15, 2.05, 0.8, 20)), mats.metal, wx, 7.25, 8);
    instanced(box(0.22, 3.8, 0.22), mats.metal, [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]].map(([dx, dz]) => [wx + dx, 1.9, 8 + dz]));
    mesh(box(0.2, 3.8, 0.2), mats.darkMetal, wx, 1.9, 8);
    mesh(box(1.6, 1.1, 1.4), mats.darkMetal, wx + 2.8, 0.55, 8);
    mesh(box(0.22, 0.22, 6.2), mats.metal, wx + 2.8, 0.3, 4.6, { cast: false });
    const puddle = mesh(geo(new T.CylinderGeometry(1, 1, 0.03, 24)), mats.puddle, wx + 1.6, 0.05, 10.8, { cast: false });
    const sparks = points([[wx + 0.6, 2.5, 1.4], [wx - 0.5, 2.3, 1.4], [wx + 1.3, 1.7, 0.5]], [[1, 0.9, 0.5], [0.7, 0.85, 1], [1, 1, 0.8]], 1.6);

    // ---- cleaning: wheeled containers on a pad; litter grows as cleaning slips
    const cx = L.halfW - 3;
    flat(3, 6, mats.asphalt, cx, 0.035, -6);
    for (let i = 0; i < 3; i += 1) {
      pick(mesh(box(1.5, 1.15, 1.1), mats.container, cx, 0.72, -7.6 + i * 1.6), "temizlik");
      mesh(box(1.62, 0.12, 1.2), mats.darkMetal, cx, 1.36, -7.6 + i * 1.6);
    }
    const bagSpots = Array.from({ length: 14 }, (_, i) => [cx - 1.8 - hash01(i * 5) * 4, 0.35, -8 + hash01(i * 9) * 6, hash01(i) * 3, 0, 0.9 + hash01(i * 2) * 0.5]);
    const bags = instanced(geo(new T.DodecahedronGeometry(0.42, 0)), mats.bag, bagSpots);

    // ---- east: car park (parking) and the guarded gate (security)
    const lot = flat(22, 26, mats.asphalt, ex, 0.03, -6);
    pick(lot, "otopark");
    flat(7.8, e.maxZ + 3 - 7, mats.asphalt, ex - 1.2, 0.03, (e.maxZ + 3 + 7) / 2);
    instanced(unitBox, mats.concrete, [[ex, 0.09, -19.1, 0, 0, 22.4, 0.18, 0.22], [ex - 11.1, 0.09, -6, 0, 0, 0.22, 0.18, 26], [ex + 11.1, 0.09, -6, 0, 0, 0.22, 0.18, 26]], { receive: true });
    const lines = [];
    for (let i = 0; i < 8; i += 1) for (const x of [ex - 7.5, ex + 7.5]) lines.push([x, 0.06, -17 + i * 3.2, 0, -Math.PI / 2, 1]);
    instanced(geo(new T.PlaneGeometry(5, 0.14)), mats.line, lines, { cast: false });
    const carSpots = [];
    const carCount = Math.min(14, 6 + L.count);
    for (let i = 0; i < carCount; i += 1) carSpots.push([ex + (i % 2 ? 1 : -1) * 7.5, -15.4 + Math.floor(i / 2) * 3.2]);
    const carColors = [0xa8362f, 0xd8d6cf, 0x2d4f7a, 0x1f2326, 0x8b8f86, 0x6b4b2e, 0xc9a43a, 0x3d6b58];
    const carBodies = instanced(box(4.2, 0.72, 1.82), mats.car, carSpots.map(([x, z]) => [x, 0.7, z]), { colors: carColors, receive: true });
    instanced(box(2.3, 0.6, 1.62), mats.carGlass, carSpots.map(([x, z], i) => [x + (i % 2 ? -0.25 : 0.25), 1.34, z]));
    instanced(box(2.36, 0.08, 1.66), mats.car, carSpots.map(([x, z], i) => [x + (i % 2 ? -0.25 : 0.25), 1.66, z]), { colors: carColors });
    const tyreGeo = geo(new T.CylinderGeometry(0.34, 0.34, 0.24, 12));
    tyreGeo.rotateX(Math.PI / 2);
    instanced(tyreGeo, mats.tyre, carSpots.flatMap(([x, z]) => [[-1.35, -0.86], [1.35, -0.86], [-1.35, 0.86], [1.35, 0.86]].map(([dx, dz]) => [x + dx, 0.34, z + dz])), { cast: false });
    pick(carBodies, "otopark");
    const potSpots = Array.from({ length: 9 }, (_, i) => [ex - 4 + hash01(i * 3) * 8, 0.06, -16 + hash01(i * 11) * 20, 0, 0, 0.6 + hash01(i) * 0.6, 1, 0.6 + hash01(i) * 0.6]);
    const potholes = instanced(geo(new T.CylinderGeometry(1, 1, 0.03, 12)), mats.pothole, potSpots, { cast: false });

    const booth = pick(mesh(box(2.6, 2.5, 2.6), mats.booth, ex - 6.6, 1.25, 13.5), "guvenlik");
    mesh(box(3.5, 0.16, 3.5), mats.darkMetal, ex - 6.6, 2.58, 13.5);
    const boothWindow = mesh(box(2.0, 0.95, 0.05), mats.boothWin, ex - 6.6, 1.75, 12.17, { cast: false });
    mesh(box(0.05, 0.95, 2.0), mats.boothWin, ex - 5.27, 1.75, 13.5, { cast: false });
    mesh(box(0.34, 1.15, 0.34), mats.darkMetal, ex - 4.9, 0.58, 11.2);
    const barrier = mesh(geo(new T.BoxGeometry(6.6, 0.16, 0.16).translate(3.3, 0, 0)), mats.barrier, ex - 4.9, 1.08, 11.2);

    // Estate wall, gate arch with the estate's name, and the street outside.
    const wallN = e.minZ - 5;
    const wallS = e.maxZ + 1.5;
    const wallW = e.minX - 4;
    const wallE = e.maxX + 1.5;
    const gateL = ex - 5.6;
    const gateR = ex + 3.2;
    instanced(unitBox, mats.booth, [
      [(wallW + wallE) / 2, 0.75, wallN, 0, 0, wallE - wallW, 1.5, 0.3],
      [wallW, 0.75, (wallN + wallS) / 2, 0, 0, 0.3, 1.5, wallS - wallN],
      [wallE, 0.75, (wallN + wallS) / 2, 0, 0, 0.3, 1.5, wallS - wallN],
      [(wallW + gateL) / 2, 0.75, wallS, 0, 0, gateL - wallW, 1.5, 0.3],
      [(gateR + wallE) / 2, 0.75, wallS, 0, 0, wallE - gateR, 1.5, 0.3],
      [gateL, 2.5, wallS, 0, 0, 0.8, 5, 0.8],
      [gateR, 2.5, wallS, 0, 0, 0.8, 5, 0.8],
    ], { receive: true });
    mesh(box(gateR - gateL + 1.4, 1.1, 0.5), [mats.booth, mats.booth, mats.booth, mats.booth, mats.sign, mats.sign], (gateL + gateR) / 2, 5.2, wallS);
    const camLeds = points(L.blocks.map((b) => toWorld(b, 1.4, 2.5, D / 2 + 2.1)), L.blocks.map(() => [1, 0.15, 0.1]), 1.2);
    const liftAlarm = points(L.blocks.map((b) => toWorld(b, W / 2 + 1.3, H + 3.1, 0)), L.blocks.map(() => [1, 0.15, 0.1]), 3);

    // ---- the neighbourhood: low-detail blocks fading into the haze, so the estate
    // sits in a city instead of floating in a void
    const hoods = [];
    const hoodColors = [];
    const pads = [];
    const mz = (wallN + wallS) / 2;
    const PITCH = 46;
    const plot = (x, z, w, d) => {
      pads.push([x, -0.02, z, 0, -Math.PI / 2, w, d, 1]);
      const two = w > 30 && rnd() < 0.55;
      for (let k = 0; k < (two ? 2 : 1); k += 1) {
        const bw = two ? w / 2 - 5 : Math.min(w - 8, 16 + rnd() * 12);
        const bd = Math.min(d - 8, 13 + rnd() * 9);
        const h = 6 + Math.floor(rnd() * 4) * 3 + (rnd() < 0.12 ? 6 : 0);
        hoods.push([x + (two ? (k ? 1 : -1) * w * 0.25 : (rnd() - 0.5) * 4), h / 2 - 0.05, z + (rnd() - 0.5) * 3, 0, 0, bw, h, bd]);
        hoodColors.push([0xc9c8c2, 0xbfc1c1, 0xcfcac0, 0xb8bcc0, 0xc6c2ba][Math.floor(rnd() * 5)]);
      }
    };
    const northEdge = wallN - 8;
    const southEdge = roadZ + 3.75 + 3;
    const cols = [];
    for (let x = wallW - 8 - 19; x > wallW - 300; x -= PITCH) cols.push(x);
    for (let x = wallE + 8 + 19; x < wallE + 300; x += PITCH) cols.push(x);
    for (const x of cols) plot(x, mz, 38, wallS - wallN - 4);
    const span = wallE + 8 - (wallW - 8);
    const fit = Math.max(1, Math.round(span / PITCH));
    const allCols = [...cols, ...Array.from({ length: fit }, (_, k) => wallW - 8 + (span / fit) * (k + 0.5))];
    for (const x of allCols) {
      const w = cols.includes(x) ? 38 : span / fit - 8;
      for (let k = 0; k < 6; k += 1) {
        plot(x, northEdge - 19 - k * PITCH, w, 38);
        plot(x, southEdge + 19 + k * PITCH, w, 38);
      }
    }
    instanced(geo(new T.PlaneGeometry(1, 1)), mats.cityPad, pads, { cast: false, receive: true });
    instanced(unitBox, [mats.city, mats.city, mats.cityRoof, mats.cityRoof, mats.city, mats.city], hoods, { cast: false, colors: hoodColors });
    const starDirs = Array.from({ length: 260 }, () => {
      const a = rnd() * Math.PI * 2;
      const y = 0.06 + rnd() * 0.9;
      const r = Math.sqrt(1 - y * y);
      return [Math.cos(a) * r * 1100, y * 1100, Math.sin(a) * r * 1100];
    });
    const stars = points(starDirs, starDirs.map(() => { const v = 0.45 + rnd() * 0.55; return [v, v, v * (0.85 + rnd() * 0.3)]; }), 2.2, { attenuate: false, fog: false });
    const moon = points([[-560, 520, 760]], [[0.95, 0.97, 1]], 46, { attenuate: false, fog: false });
    nightOnly.push(stars, moon);

    // ---- people: a few neighbours strolling the path, and the guard at the gate
    const walkers = [
      { z: 0.6, a: -L.halfW + 4, b: -4.5, speed: 0.06, phase: 0.1, shirt: 0xb5483f },
      { z: -0.7, a: 4.5, b: L.halfW - 4, speed: 0.045, phase: 0.7, shirt: 0x3f6b9c },
      { z: 0.2, a: 4.5, b: L.halfW - 6, speed: 0.07, phase: 1.3, shirt: 0xd9c27a },
      { z: -0.4, a: -L.halfW + 6, b: -5, speed: 0.05, phase: 1.8, shirt: 0x5c8a64 },
    ];
    const still = [[ex - 4.6, 12.6, 0x27364a], [kx + 0.9, kz + 0.2, 0x8a5a7a], [kx - 0.8, kz - 0.5, 0xc7c2b6]];
    const peopleCount = walkers.length + still.length;
    const bodyMesh = instanced(box(0.46, 1.25, 0.3), mats.cloth, Array.from({ length: peopleCount }, () => [0, 0, 0]), { colors: [...walkers.map((w) => w.shirt), ...still.map((s) => s[2])] });
    const headMesh = instanced(geo(new T.IcosahedronGeometry(0.19, 1)), mats.skin, Array.from({ length: peopleCount }, () => [0, 0, 0]), { cast: false });
    bodyMesh.frustumCulled = false;
    headMesh.frustumCulled = false;
    const posePeople = (time) => {
      const put = (i, x, z, yaw, bob) => {
        dummy.scale.set(1, 1, 1);
        dummy.rotation.set(0, yaw, 0);
        dummy.position.set(x, 0.66 + bob, z);
        dummy.updateMatrix();
        bodyMesh.setMatrixAt(i, dummy.matrix);
        dummy.position.set(x, 1.5 + bob, z);
        dummy.updateMatrix();
        headMesh.setMatrixAt(i, dummy.matrix);
      };
      walkers.forEach((w, i) => {
        const u = (time * w.speed + w.phase) % 2;
        const k = u < 1 ? u : 2 - u;
        put(i, w.a + (w.b - w.a) * k, w.z, u < 1 ? Math.PI / 2 : -Math.PI / 2, Math.abs(Math.sin(time * 5 + i)) * 0.05);
      });
      still.forEach(([x, z], i) => put(walkers.length + i, x, z, i, 0));
      bodyMesh.instanceMatrix.needsUpdate = true;
      headMesh.instanceMatrix.needsUpdate = true;
    };
    posePeople(0);

    // ---- chimney smoke, condition rings, the focused-issue beam
    const SMOKE = 18;
    const smokeSeed = Array.from({ length: SMOKE }, (_, i) => hash01(i * 17));
    const smokeGeo = geo(new T.BufferGeometry());
    smokeGeo.setAttribute("position", new T.BufferAttribute(new Float32Array(SMOKE * 3), 3));
    smokeGeo.setAttribute("color", new T.BufferAttribute(new Float32Array(SMOKE * 3).fill(0.55), 3));
    const smoke = new T.Points(smokeGeo, new T.PointsMaterial({ size: 3.6, map: glowTexture, vertexColors: true, transparent: true, opacity: 0.34, depthWrite: false, sizeAttenuation: true }));
    smoke.frustumCulled = false;
    scene.add(smoke);

    const ringGeo = geo(new T.RingGeometry(2.7, 3.05, 48));
    const rings = {};
    const ringSpots = {
      cati: [A.x, H + roofH + 0.7, A.z, 2.3],
      asansor: [...toWorld(A, W / 2 + 1.3, 0.1, 0), 0.9],
      su: [wx, 0.1, 8, 1.15],
      elektrik: [wx, 0.24, 0.5, 0.85],
      isitma: [wx, 0.1, -8, 2],
      temizlik: [cx, 0.1, -6, 1.25],
      guvenlik: [ex - 6.6, 0.1, 13.5, 1.05],
      otopark: [ex, 0.1, -6, 3.7],
    };
    for (const id of SYSTEM_IDS) {
      const [x, y, z, s] = ringSpots[id];
      const ring = mesh(ringGeo, mats.ringBase.clone(), x, y, z, { cast: false, receive: false });
      ring.rotation.x = -Math.PI / 2;
      ring.scale.setScalar(s);
      ring.renderOrder = 4;
      rings[id] = ring;
    }
    const beam = mesh(geo(new T.CylinderGeometry(0.35, 0.35, 1, 10, 1, true)), mats.beam, 0, 0, 0, { cast: false, receive: false });
    beam.visible = false;

    let treeDensity = 1;
    function setTreeDensity(d) {
      treeDensity = d;
      const n = Math.max(1, Math.round(treeSpots.length * d));
      trunks.count = n;
      crowns.count = n * 3;
    }

    return {
      scene, camera, hemi, sun, mats, geos, textures, sky, nightOnly, dummy, pickables, rings, beam,
      windows, windowMesh, haloMesh, residentMesh, residentPick, flats: [], cabins, tarp, puddle, sparks, bags, potholes, barrier, booth, boothWindow,
      camLeds, liftAlarm, glows, glowBase, pools, smoke, smokeSeed, posePeople, setTreeDensity,
      get treeDensity() { return treeDensity; },
    };
  }

  function paintWindows() {
    if (!world || !state) return;
    const T = THREE;
    const night = prefs.time === "night";
    const parts = Object.fromEntries((state.building?.parts || []).map((p) => [p.id, p.condition]));
    const heat = parts.isitma ?? 60;
    const power = parts.elektrik ?? 60;
    const litChance = Math.max(0.15, Math.min(0.72, 0.26 + heat / 200 + power / 400));
    const color = new T.Color();
    const d = world.dummy;
    let halos = 0;
    world.windows.forEach((w, i) => {
      const r = hash01(i * 3.7 + w.block * 101);
      if (night) {
        if (r < litChance) {
          color.setHex([0xffc56a, 0xffd690, 0xf2a850, 0xffe2a8, 0xf7b96a][i % 5]);
          if (hash01(i * 9.1) < 0.6) {
            const yaw = w.pos[3];
            d.scale.set(1, 1, 1);
            d.rotation.set(0, yaw, 0);
            d.position.set(w.pos[0] + Math.sin(yaw) * 0.3, w.pos[1], w.pos[2] + Math.cos(yaw) * 0.3);
            d.updateMatrix();
            world.haloMesh.setMatrixAt(halos, d.matrix);
            halos += 1;
          }
        } else color.setHex(r > 0.94 ? 0x6f93cc : r > 0.8 ? 0x27323d : 0x161d25);
      } else {
        color.setHex(r < 0.45 ? 0x7c9db5 : r < 0.8 ? 0x93b4c8 : 0x5d7a8f);
      }
      world.windowMesh.setColorAt(i, color);
    });
    world.windowMesh.instanceColor.needsUpdate = true;
    world.haloMesh.count = halos;
    world.haloMesh.instanceMatrix.needsUpdate = true;
  }

  function paintResidents() {
    if (!world || !state) return;
    const T = THREE;
    const flats = residentFlats(state.residents || []);
    const byId = new Map((state.residents || []).map((r) => [r.id, r]));
    const block = layout.blocks[0];
    const d = world.dummy;
    const color = new T.Color();
    world.flats = [];
    let i = 0;
    for (const flat of flats) {
      const resident = byId.get(flat.id);
      const trust = Number(resident?.trust ?? 50);
      color.setHex(trust >= 60 ? 0x62d394 : trust >= 40 ? 0xf2b755 : 0xea5a4c);
      const lx = flat.flat === 0 ? -4.8 : 4.8;
      const base = flat.floor * BLOCK.floorHeight;
      const out = flat.floor > 0 ? 1.5 : 0.14;
      d.scale.set(1, 1, 1);
      d.rotation.set(0, block.rot, 0);
      d.position.set(...toWorld(block, lx, base + (flat.floor > 0 ? 1.12 : 0.62), BLOCK.depth / 2 + out));
      d.updateMatrix();
      world.residentMesh.setMatrixAt(i, d.matrix);
      world.residentMesh.setColorAt(i, color);
      d.position.set(...toWorld(block, lx, base + 1.5, BLOCK.depth / 2 + out + 0.12));
      d.updateMatrix();
      world.residentPick.setMatrixAt(i, d.matrix);
      world.flats[i] = resident;
      i += 1;
    }
    for (const im of [world.residentMesh, world.residentPick]) {
      im.count = i;
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
    }
    if (world.residentMesh.instanceColor) world.residentMesh.instanceColor.needsUpdate = true;
    world.residentMesh.visible = prefs.residents;
    world.residentPick.visible = prefs.residents;
  }

  /** Applies the simulation state to the model: wear visuals, counts, colours. */
  function applyState() {
    if (!world || !state) return;
    const parts = Object.fromEntries((state.building?.parts || []).map((p) => [p.id, Math.round(p.condition)]));
    const c = (id) => parts[id] ?? 60;
    const building = Number(state.building?.condition ?? 70);
    // A worn building greys and darkens; each block keeps its own paint through instance colours.
    const facade = new THREE.Color(0x8d857a).lerp(new THREE.Color(0xffffff), Math.max(0, Math.min(1, (building - 20) / 65)));
    world.mats.facade.color.copy(facade);
    world.mats.facadeSide.color.copy(facade);
    world.mats.panel.color.copy(facade);
    world.mats.roof.color.setHex(conditionBand(c("cati")) === "bad" ? 0x8c7468 : conditionBand(c("cati")) === "fair" ? 0xcdb6a8 : 0xffffff);
    world.tarp.visible = c("cati") < 45;
    world.puddle.visible = c("su") < 55;
    world.puddle.scale.setScalar(1 + Math.max(0, 55 - c("su")) / 9);
    world.sparks.visible = c("elektrik") < 45;
    world.bags.count = Math.max(0, Math.min(14, Math.round((72 - c("temizlik")) / 3.5)));
    world.potholes.count = Math.max(0, Math.min(9, Math.round((70 - c("otopark")) / 5)));
    world.mats.line.color.setHex(c("otopark") < 45 ? 0x6d6a60 : 0xd9d3c0);
    world.mats.container.color.setHex(c("temizlik") < 45 ? 0x4d5a3c : 0x2f6b4a);
    const secure = c("guvenlik") >= 45;
    world.barrier.rotation.z = secure ? 0 : 1.15;
    world.mats.boothWin.color.setHex(secure ? 0xf2cf86 : 0x20282a);
    world.camLeds.visible = secure;
    world.liftAlarm.visible = c("asansor") < 45;
    for (const id of SYSTEM_IDS) world.rings[id].material.color.setHex(conditionColor(c(id)));
    syncRingVisibility();
    paintWindows();
    paintResidents();
    syncPins();
    syncLabels();
  }
  function syncRingVisibility() {
    if (!world) return;
    for (const id of SYSTEM_IDS) world.rings[id].visible = prefs.labels;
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
        tag.className = "estate-tag";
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
      tag.hidden = !prefs.labels || prefs.mode !== "3d";
    }
    syncRingVisibility();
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
        button.className = "estate-pin";
        button.addEventListener("click", (event) => {
          event.stopPropagation();
          onFocusIssue?.(anchor.id);
        });
        labelsEl.appendChild(button);
        pin = { el: button };
        pins.set(anchor.id, pin);
      }
      pin.pos = anchor.pos;
      const sev = Math.max(1, Math.min(4, anchor.issue.severity || 1));
      const title = label(anchor.issue.title || anchor.issue.type || "");
      const key = `${sev}|${title}`;
      if (pin.el._key !== key) {
        pin.el._key = key;
        pin.el.innerHTML = `<span class="estate-pin__sev">${sev}</span><span class="estate-pin__title">${esc(title)}</span>`;
        pin.el.setAttribute("aria-label", `${title} · ${t("gecikme riski", "delay risk")} ${sev}/4`);
        pin.el._w = 0;
      }
      pin.el.dataset.sev = String(sev);
      pin.el.classList.toggle("is-focus", anchor.id === focusId);
      pin.el.hidden = prefs.mode !== "3d";
    }
    for (const [id, pin] of pins) {
      if (!seen.has(id)) {
        pin.el.remove();
        pins.delete(id);
      }
    }
    const focused = anchors.find((a) => a.id === focusId);
    if (world) {
      world.beam.visible = Boolean(focused);
      if (focused) {
        world.beam.scale.set(1, focused.pos[1], 1);
        world.beam.position.set(focused.pos[0], focused.pos[1] / 2, focused.pos[2]);
      }
    }
    return focused;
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
    const place = (node, pos, avoid = false) => {
      if (node.hidden) return;
      v.set(pos[0], pos[1], pos[2]).project(world.camera);
      let off = v.z > 1 || v.x < -1.2 || v.x > 1.2 || v.y < -1.2 || v.y > 1.2;
      const x = Math.round((v.x * 0.5 + 0.5) * w);
      const y = Math.round((-v.y * 0.5 + 0.5) * h);
      if (!off) {
        node._w ||= node.offsetWidth || 80;
        node._h ||= node.offsetHeight || 22;
        const box = [x - node._w / 2, y - node._h, x + node._w / 2, y];
        if (avoid && placed.some((p) => box[0] < p[2] + 2 && box[2] > p[0] - 2 && box[1] < p[3] + 2 && box[3] > p[1] - 2)) off = true;
        else placed.push(box);
      }
      node.classList.toggle("is-off", off);
      if (off) return;
      const key = x * 10000 + y;
      if (node._xy !== key) {
        node._xy = key;
        node.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
      }
      const z = String(1000 - Math.round(v.z * 900) + (node.classList.contains("is-focus") ? 500 : 0));
      if (node._z !== z) {
        node._z = z;
        node.style.zIndex = z;
      }
    };
    const ordered = [...pins.values()].sort((a, b) => (b.el.classList.contains("is-focus") ? 1 : 0) - (a.el.classList.contains("is-focus") ? 1 : 0));
    for (const pin of ordered) place(pin.el, pin.pos, false);
    for (const [id, tag] of tags) {
      const a = layout.anchors[id];
      place(tag, [a[0], id === "cati" ? BLOCK.height + 4.4 : Math.max(0.4, a[1] - 2.4), a[2]], true);
    }
  }

  // ------------------------------------------------------------- picking
  let pointer = null;
  let hoverQueued = false;
  function pickAt(clientX, clientY) {
    if (!world) return null;
    const T = THREE;
    const rect = canvas.getBoundingClientRect();
    const ndc = new T.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    const ray = new T.Raycaster();
    ray.setFromCamera(ndc, world.camera);
    const list = world.pickables.filter((o) => o.visible);
    const hit = ray.intersectObjects(list, false)[0];
    if (!hit) return null;
    if (hit.object === world.residentPick) {
      const resident = world.flats[hit.instanceId];
      return resident ? { kind: "resident", resident, point: hit.point } : null;
    }
    const system = hit.object.userData.system;
    return system ? { kind: "system", system, point: hit.point } : null;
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
      if (issue) onFocusIssue?.(issue.id);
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
    else if (k === "0") preset("iso");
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
    return !destroyed && visible && !document.hidden && el.isConnected && prefs.mode === "3d" && world && stage.clientWidth > 0;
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
    const minGap = 1000 / prefs.fps - 2;
    if (continuous && lastFrame && now - lastFrame < minGap) {
      schedule();
      return;
    }
    const dt = Math.min(0.1, lastFrame ? (now - lastFrame) / 1000 : 0.016);
    lastFrame = now;
    if (prefs.autoRotate && !drag) rig.goal.theta += dt * 0.07;
    const moving = stepRig(dt);
    if (prefs.animate) {
      clock += dt;
      animate(clock);
    }
    applyCamera();
    renderer.render(world.scene, world.camera);
    placeLabels();
    measure(now, continuous || moving);
    if (moving || continuous) schedule();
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
      const floor = prefs.fps === 30 ? 22 : 38;
      if (prefs.quality === "auto" && quality !== "low" && perf.fps < floor) {
        perf.slowFor += 1;
        if (perf.slowFor >= 3) {
          perf.slowFor = 0;
          applyQuality(lowerQuality(quality));
          renderChrome();
          say(t("Akıcılık için harita kalitesi düşürüldü.", "Map quality lowered to keep it smooth."));
        }
      } else perf.slowFor = 0;
    }
  }
  function animate(time) {
    const w = world;
    const parts = Object.fromEntries((state?.building?.parts || []).map((p) => [p.id, p.condition]));
    const lift = parts.asansor ?? 60;
    const top = BLOCK.height - 3;
    w.cabins.forEach((cabin) => {
      cabin.mesh.position.y = lift < 45 ? 1.4 + 3 * BLOCK.floorHeight + 1.4 : 1.4 + (Math.sin(time * 0.35 + cabin.phase) * 0.5 + 0.5) * top;
    });
    const blink = Math.sin(time * 6) > 0;
    w.liftAlarm.material.opacity = blink ? 1 : 0.15;
    w.sparks.material.opacity = hash01(Math.floor(time * 14)) > 0.6 ? 1 : 0.05;
    // Worn electrics: some lamps flicker; ok electrics: steady glow
    const power = parts.elektrik ?? 60;
    const col = w.glows.geometry.attributes.color;
    for (let i = 0; i < w.glowBase.length; i += 1) {
      const flicker = power < 50 && hash01(i * 7) < (50 - power) / 35 ? (hash01(Math.floor(time * 9) + i * 31) > 0.45 ? 1 : 0.12) : 1;
      col.setXYZ(i, w.glowBase[i][0] * flicker, w.glowBase[i][1] * flicker, w.glowBase[i][2] * flicker);
    }
    col.needsUpdate = true;
    // Chimney smoke: dark and thin when heating is failing
    const heat = parts.isitma ?? 60;
    const pos = w.smoke.geometry.attributes.position;
    const scol = w.smoke.geometry.attributes.color;
    const shade = heat < 45 ? 0.22 : 0.6;
    const live = heat < 30 ? 5 : 16;
    const [sx, , sz] = [layout.west - 1.5, 0, -8];
    for (let i = 0; i < w.smokeSeed.length; i += 1) {
      const life = (time * 0.18 + w.smokeSeed[i]) % 1;
      const on = i < live;
      pos.setXYZ(i, sx + Math.sin(life * 5 + i) * 0.8 + life * 4, on ? 10.4 + life * 11 : -50, sz + Math.cos(life * 3 + i) * 0.6);
      const fade = on ? shade * (1 - life * 0.75) : 0;
      scol.setXYZ(i, fade, fade, fade);
    }
    pos.needsUpdate = true;
    scol.needsUpdate = true;
    w.posePeople(time);
    if (w.beam.visible) w.beam.material.opacity = 0.22 + Math.sin(time * 3) * 0.1;
  }

  // ------------------------------------------------------------- sizing / visibility
  const resizeObserver = new ResizeObserver(() => resize());
  resizeObserver.observe(stage);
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
    if (!is3d && state && plan) planEl.innerHTML = plan(state);
    if (is3d) ensureWorld();
    for (const pin of pins.values()) pin.el.hidden = !is3d;
    for (const tag of tags.values()) tag.hidden = !is3d || !prefs.labels;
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
      makeRenderer();
      layout ||= estateLayout(state?.site?.blocks || 2);
      layoutCount = layout.count;
      world = buildWorld();
      applyQuality(quality);
      applyShadows();
      applyTime();
      configureShadowCamera();
      preset("iso", true);
      applyState();
      resize();
    } catch (error) {
      console.warn("[apartman] 3D map unavailable", error);
      world = null;
      webgl = false;
      applyMode();
    }
    renderChrome();
    invalidate();
  }
  function configureShadowCamera() {
    const e = layout.extent;
    const cam = world.sun.shadow.camera;
    const span = Math.max(e.maxX - e.minX, e.maxZ - e.minZ) / 2 + 12;
    cam.left = -span;
    cam.right = span;
    cam.top = span;
    cam.bottom = -span;
    cam.near = 1;
    cam.far = 400;
    cam.updateProjectionMatrix();
    world.sun.target.position.set((e.minX + e.maxX) / 2, 0, (e.minZ + e.maxZ) / 2);
  }
  function disposeWorld() {
    if (!world) return;
    world.scene.traverse((obj) => {
      if (obj.material) (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach((m) => m.dispose());
      if (obj.isInstancedMesh) obj.dispose();
    });
    world.geos.forEach((g) => g.dispose());
    world.textures.forEach((texture) => texture.dispose());
    world = null;
    for (const tag of tags.values()) tag.remove();
    tags.clear();
    for (const pin of pins.values()) pin.el.remove();
    pins.clear();
  }

  function followFocus(instant = false) {
    const focused = issueAnchors(openIssues, state?.residents || [], layout).find((a) => a.id === focusId);
    if (!focused) return;
    rig.goal.target = [focused.pos[0], Math.min(focused.pos[1] * 0.6, BLOCK.height * 0.6), focused.pos[2]];
    userMoved = true;
    clampGoal();
    if (instant) rig.target = [...rig.goal.target];
    invalidate();
  }

  // ------------------------------------------------------------- public API
  const api = {
    el,
    /** Called after every game redraw with the current state. */
    update(next, { focus = null, open = [] } = {}) {
      if (destroyed) return;
      state = next;
      openIssues = open;
      const lang = t("tr", "en");
      if (lang !== langKey) {
        langKey = lang;
        for (const tag of tags.values()) tag._text = "";
        for (const pin of pins.values()) pin.el._key = "";
      }
      const count = Math.max(1, Number(next?.site?.blocks) || 2);
      if (world && count !== layoutCount) {
        // A different estate (new game or another save slot): rebuild the model.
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
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      document.body.classList.remove("estate-map-open");
      disposeWorld();
      renderer?.dispose();
      renderer = null;
      el.remove();
    },
    /** For QA: renderer stats and current settings. */
    debug() {
      return { quality, prefs: { ...prefs }, webgl, ready: Boolean(world), calls: renderer?.info.render.calls ?? 0, triangles: renderer?.info.render.triangles ?? 0, fps: perf.fps, pins: pins.size, shadows: Boolean(renderer?.shadowMap.enabled && world?.sun.castShadow && world.sun.shadow.map) };
    },
  };
  api.pickAt = (x, y) => {
    const hit = pickAt(x, y);
    return hit && { kind: hit.kind, system: hit.system, resident: hit.resident?.id };
  };
  el.estateMap = api; // reachable from the page for QA (document.querySelector(".estate-map").estateMap.debug())
  return api;
}
