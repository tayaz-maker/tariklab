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
    for (const x of [layout.tall.minX, layout.tall.maxX]) for (const z of [e.minZ, e.maxZ]) corners.push(new T.Vector3(x, BLOCK.height + 2, z));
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
      iso: { theta: Math.PI * 0.2, phi: 0.95, target: center },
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
    if (name === "residents" && world) world.residentMesh.visible = prefs.residents;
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
    const bg = night ? 0x0a1116 : 0xbcd3de;
    w.scene.background.setHex(bg);
    w.scene.fog.color.setHex(bg);
    w.hemi.color.setHex(night ? 0x3d5470 : 0xe8f4ff);
    w.hemi.groundColor.setHex(night ? 0x10140f : 0x667257);
    w.hemi.intensity = night ? 2.1 : 2.3;
    w.sun.color.setHex(night ? 0xb5c9e8 : 0xfff0d2);
    w.sun.intensity = night ? 1.5 : 2.6;
    w.sun.position.set(night ? -60 : 70, 110, night ? 50 : 60);
    w.glows.visible = night;
    w.pools.visible = night;
    w.mats.ground.color.setHex(night ? 0x18211b : 0x50584a);
    w.mats.grass.color.setHex(night ? 0x23382a : 0x5d8a55);
    w.mats.asphalt.color.setHex(night ? 0x1c2023 : 0x55595c);
    w.mats.path.color.setHex(night ? 0x5a5446 : 0xc9bfa6);
    paintWindows();
  }

  function buildWorld() {
    const T = THREE;
    const scene = new T.Scene();
    scene.background = new T.Color(0x0a1116);
    scene.fog = new T.Fog(0x0a1116, 160, 420);
    const camera = new T.PerspectiveCamera(40, 1, 0.5, 900);
    const hemi = new T.HemisphereLight(0x3d5470, 0x10140f, 1.25);
    scene.add(hemi);
    const sun = new T.DirectionalLight(0xb5c9e8, 0.9);
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.04;
    scene.add(sun);
    scene.add(sun.target);

    const lambert = (color, extra = {}) => new T.MeshLambertMaterial({ color, ...extra });
    const mats = {
      ground: lambert(0x18211b),
      grass: lambert(0x23382a),
      asphalt: lambert(0x23272a),
      path: lambert(0x5a5446),
      facade: lambert(0xe2d6bc),
      plinth: lambert(0x6c6458),
      balcony: lambert(0xcfc3a8),
      roof: lambert(0x5f645f),
      parapet: lambert(0xb9ae96),
      glass: new T.MeshLambertMaterial({ color: 0x9fc6d6, transparent: true, opacity: 0.28, depthWrite: false }),
      cabin: lambert(0xdedbd2, { emissive: new T.Color(0x3a3320), emissiveIntensity: 1 }),
      metal: lambert(0x7d8588),
      darkMetal: lambert(0x3b4143),
      tank: lambert(0xa7b4b8),
      brick: lambert(0x8a5a45),
      trunk: lambert(0x4a3527),
      crown: lambert(0xffffff, { flatShading: true }),
      car: lambert(0xffffff),
      carTop: lambert(0x1d2528),
      container: lambert(0x2f6b4a),
      bag: lambert(0x15181a, { flatShading: true }),
      pothole: lambert(0x0f1112),
      line: new T.MeshBasicMaterial({ color: 0xd9d3c0 }),
      tarp: lambert(0x2f6fb4),
      puddle: lambert(0x2c5a76, { emissive: new T.Color(0x0d2230), emissiveIntensity: 1 }),
      booth: lambert(0x7b8f84),
      boothWin: new T.MeshBasicMaterial({ color: 0xf2cf86 }),
      barrier: lambert(0xd9483b),
      ringBase: new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false }),
      window: new T.MeshBasicMaterial({ color: 0xffffff }),
      beam: new T.MeshBasicMaterial({ color: 0xf2cf86, transparent: true, opacity: 0.35, blending: T.AdditiveBlending, depthWrite: false }),
    };
    const geos = [];
    const geo = (g) => (geos.push(g), g);
    const box = (w, h, d) => geo(new T.BoxGeometry(w, h, d));
    const mesh = (g, m, x, y, z, { cast = true, receive = true, parent = scene } = {}) => {
      const o = new T.Mesh(g, m);
      o.position.set(x, y, z);
      o.castShadow = cast;
      o.receiveShadow = receive;
      parent.add(o);
      return o;
    };
    const dummy = new T.Object3D();
    const instanced = (g, m, items, { cast = true, receive = false, colors = null } = {}) => {
      const im = new T.InstancedMesh(g, m, Math.max(1, items.length));
      items.forEach((it, i) => {
        dummy.position.set(it[0], it[1], it[2]);
        dummy.rotation.set(it[4] || 0, it[3] || 0, 0);
        dummy.scale.set(it[5] || 1, it[6] || it[5] || 1, it[7] || it[5] || 1);
        dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
        if (colors) im.setColorAt(i, new T.Color(colors[i % colors.length]));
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
    const glowTexture = (() => {
      const c = document.createElement("canvas");
      c.width = c.height = 64;
      const g = c.getContext("2d");
      const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.25, "rgba(255,255,255,.55)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 64, 64);
      const tex = new T.CanvasTexture(c);
      tex.colorSpace = T.SRGBColorSpace;
      return tex;
    })();
    const points = (positions, colors, size, { opacity = 1, additive = true } = {}) => {
      const g = geo(new T.BufferGeometry());
      g.setAttribute("position", new T.BufferAttribute(new Float32Array(positions.flat()), 3));
      g.setAttribute("color", new T.BufferAttribute(new Float32Array(colors.flat()), 3));
      const m = new T.PointsMaterial({ size, map: glowTexture, vertexColors: true, transparent: true, opacity, depthWrite: false, blending: additive ? T.AdditiveBlending : undefined, sizeAttenuation: true });
      const p = new T.Points(g, m);
      p.frustumCulled = false;
      scene.add(p);
      return p;
    };

    const L = layout;
    const H = BLOCK.height;
    const W = BLOCK.width;
    const D = BLOCK.depth;
    const FH = BLOCK.floorHeight;
    const e = L.extent;
    const pickables = [];
    const pick = (obj, system) => {
      obj.userData.system = system;
      pickables.push(obj);
      return obj;
    };

    // Ground, courtyard, roads, paths
    mesh(geo(new T.PlaneGeometry(900, 900)), mats.ground, 0, -0.02, 0, { cast: false }).rotation.x = -Math.PI / 2;
    const courtW = L.halfW * 2;
    const grass = mesh(geo(new T.PlaneGeometry(courtW, BLOCK.court - 1)), mats.grass, 0, 0, 0, { cast: false });
    grass.rotation.x = -Math.PI / 2;
    const ringRoad = mesh(box(e.maxX - e.minX + 6, 0.04, 6), mats.asphalt, (e.maxX + e.minX) / 2, 0.01, e.maxZ + 1, { cast: false });
    ringRoad.receiveShadow = true;
    const path = mesh(box(courtW, 0.05, 2.6), mats.path, 0, 0.02, 0, { cast: false });
    path.receiveShadow = true;
    // walkways from each block door to the central path
    for (const b of L.blocks) {
      const dz = b.z > 0 ? -1 : 1;
      mesh(box(2.4, 0.05, BLOCK.court / 2 - 1.2), mats.path, b.x, 0.02, b.z + dz * (D / 2 + (BLOCK.court / 2 - 1.2) / 2), { cast: false });
    }

    // Blocks
    const blockGeo = box(W, H - FH, D);
    const plinthGeo = box(W + 0.2, FH, D + 0.2);
    const roofGeo = box(W + 0.6, 0.35, D + 0.6);
    const parapetGeo = box(W + 0.6, 1, 0.3);
    const parapetSideGeo = box(0.3, 1, D + 0.6);
    const canopyGeo = box(4, 0.25, 2.2);
    const shaftGeo = box(2.3, H + 2.4, 2.5);
    const cabinGeo = box(1.7, 2.5, 1.9);
    const tankGeo = geo(new T.CylinderGeometry(0.9, 0.9, 1.8, 12));
    const blockGroups = [];
    const cabins = [];
    for (const b of L.blocks) {
      const g = new T.Group();
      g.position.set(b.x, 0, b.z);
      g.rotation.y = b.rot;
      scene.add(g);
      pick(mesh(blockGeo, mats.facade, 0, FH + (H - FH) / 2, 0, { parent: g }), "bina");
      pick(mesh(plinthGeo, mats.plinth, 0, FH / 2, 0, { parent: g }), "bina");
      pick(mesh(roofGeo, mats.roof, 0, H + 0.17, 0, { parent: g }), "cati");
      mesh(parapetGeo, mats.parapet, 0, H + 0.8, D / 2 + 0.15, { parent: g });
      mesh(parapetGeo, mats.parapet, 0, H + 0.8, -D / 2 - 0.15, { parent: g });
      mesh(parapetSideGeo, mats.parapet, W / 2 + 0.15, H + 0.8, 0, { parent: g });
      mesh(parapetSideGeo, mats.parapet, -W / 2 - 0.15, H + 0.8, 0, { parent: g });
      mesh(canopyGeo, mats.balcony, 0, FH - 0.3, D / 2 + 1.1, { parent: g });
      pick(mesh(tankGeo, mats.tank, -5, H + 1.25, -2, { parent: g }), "cati").rotation.z = Math.PI / 2;
      pick(mesh(shaftGeo, mats.glass, W / 2 + 1.3, (H + 2.4) / 2, 0, { parent: g, cast: false }), "asansor");
      const cabin = pick(mesh(cabinGeo, mats.cabin, W / 2 + 1.3, 1.4, 0, { parent: g }), "asansor");
      cabins.push({ mesh: cabin, phase: b.index * 1.7 });
      blockGroups.push(g);
    }
    // Tarp over Blok A's roof when the roof is failing
    const tarp = mesh(box(7, 0.12, 5), mats.tarp, 0, H + 0.42, 1.5, { parent: blockGroups[0] });
    tarp.rotation.y = 0.12;

    // Balconies (front and back, every flat on floors 1..7) and windows (instanced)
    const balconies = [];
    const windows = [];
    for (const b of L.blocks) {
      const c = Math.cos(b.rot);
      const s = Math.sin(b.rot);
      const at = (lx, y, lz, face) => [b.x + lx * c + lz * s, y, b.z - lx * s + lz * c, b.rot + face];
      for (let floor = 0; floor < BLOCK.floors; floor += 1) {
        const y = floor * FH + 1.7;
        for (const [lz, face] of [[D / 2 + 0.03, 0], [-D / 2 - 0.03, Math.PI]]) {
          for (let slot = 0; slot < 6; slot += 1) {
            windows.push({ pos: at(windowX(slot), y, lz, face), block: b.index, floor, slot, front: face === 0 });
          }
          if (floor > 0) {
            for (const fx of [-4.8, 4.8]) balconies.push(at(fx, floor * FH + 0.2, lz + Math.sign(lz) * 0.75, face));
          }
        }
        for (const [lx, face] of [[W / 2 + 0.03, Math.PI / 2], [-W / 2 - 0.03, -Math.PI / 2]]) {
          for (const lz of [-2.5, 2.5]) windows.push({ pos: at(lx, y, lz, face), block: b.index, floor, slot: -1, front: false });
        }
      }
    }
    instanced(box(5.6, 0.22, 1.5), mats.balcony, balconies, { receive: true });
    const windowMesh = instanced(geo(new T.PlaneGeometry(1.35, 1.6)), mats.window, windows.map((w) => w.pos), { cast: false, colors: [0xffffff] });

    // Resident flats in Blok A: two lit window panes per resident, coloured by trust
    const flats = [];
    const residentMesh = new T.InstancedMesh(geo(new T.PlaneGeometry(1.45, 1.7)), new T.MeshBasicMaterial({ color: 0xffffff }), 32);
    residentMesh.count = 0;
    residentMesh.frustumCulled = false;
    scene.add(residentMesh);
    pickables.push(residentMesh);

    // Courtyard: planter, playground, trees, benches, lamps
    pick(mesh(geo(new T.CylinderGeometry(3, 3.2, 0.7, 20)), mats.parapet, 0, 0.35, 0), "temizlik");
    mesh(geo(new T.CylinderGeometry(2.7, 2.7, 0.2, 20)), mats.grass, 0, 0.72, 0, { cast: false });
    const playX = -L.halfW + 6;
    mesh(box(3, 2.2, 0.15), mats.barrier, playX, 1.1, -3.5);
    mesh(box(0.15, 2.6, 0.15), mats.metal, playX - 2.5, 1.3, 2.5);
    mesh(box(0.15, 2.6, 0.15), mats.metal, playX + 1.5, 1.3, 2.5);
    mesh(box(4.2, 0.15, 0.15), mats.metal, playX - 0.5, 2.6, 2.5);
    const slide = mesh(box(1, 0.15, 3.8), mats.tank, playX + 3.5, 1, -3.5);
    slide.rotation.x = 0.5;

    const treeSpots = [];
    for (let x = -L.halfW + 3; x <= L.halfW - 3; x += 6.5) {
      for (const z of [-6.6, 6.6]) {
        if (Math.abs(x) < 4.5 || Math.abs(x - (L.halfW - 3)) < 3 || Math.abs(x - playX) < 4.5) continue;
        treeSpots.push([x + (hash01(x * 3 + z) - 0.5) * 1.4, z + (hash01(x + z * 7) - 0.5) * 1.2]);
      }
    }
    // a line of trees along the west service strip and behind the rows
    for (let z = -26; z <= 26; z += 7) treeSpots.push([L.west - 6, z]);
    for (let x = e.minX + 6; x <= e.maxX - 4; x += 9) treeSpots.push([x, e.minZ - 2.5]);
    const trunkItems = treeSpots.map(([x, z], i) => [x, 1.1, z, 0, 0, 1, 0.9 + hash01(i) * 0.4, 1]);
    const crownItems = treeSpots.map(([x, z], i) => {
      const s = 0.85 + hash01(i * 13) * 0.6;
      return [x, 2.4 + s * 1.6, z, hash01(i) * 3, 0, s * 1.7, s * 1.9, s * 1.7];
    });
    const trunks = instanced(geo(new T.CylinderGeometry(0.22, 0.32, 2.2, 6)), mats.trunk, trunkItems);
    const crowns = instanced(geo(new T.IcosahedronGeometry(1, 0)), mats.crown, crownItems, { colors: [0x3f6b3c, 0x4f7d43, 0x365f3a, 0x5b8a4a, 0x46703f] });

    const benches = [];
    for (let x = -L.halfW + 6; x <= L.halfW - 6; x += 9) for (const z of [-2.4, 2.4]) if (Math.abs(x) > 5) benches.push([x, 0.3, z, 0, 0, 1]);
    instanced(box(2, 0.45, 0.6), mats.trunk, benches);

    const lamps = [];
    for (let x = -L.halfW + 4; x <= L.halfW - 2; x += 11) for (const z of [-3.6, 3.6]) lamps.push([x, 2.1, z]);
    lamps.push([L.east - 6, 2.1, 9], [L.east + 6, 2.1, 9], [L.east - 6, 2.1, -16], [L.east + 6, 2.1, -16], [L.west + 4, 2.1, -1]);
    instanced(geo(new T.CylinderGeometry(0.08, 0.12, 4.2, 6)), mats.darkMetal, lamps, { receive: false });
    const glowBase = lamps.map(() => [1, 0.78, 0.45]);
    const glows = points(lamps.map(([x, , z]) => [x, 4.35, z]), glowBase, 3.2);
    const pools = instanced(geo(new T.CylinderGeometry(3.2, 3.2, 0.02, 20)), new T.MeshBasicMaterial({ color: 0x4a3a1c, transparent: true, opacity: 0.55, blending: T.AdditiveBlending, depthWrite: false }), lamps.map(([x, , z]) => [x, 0.06, z]), { cast: false });

    // West service strip: boiler house + chimney (heating), transformer (electrics), tank (water)
    const wx = L.west;
    pick(mesh(box(8, 4.5, 6.5), mats.brick, wx, 2.25, -8), "isitma");
    pick(mesh(geo(new T.CylinderGeometry(0.55, 0.75, 10, 10)), mats.brick, wx - 1.5, 5, -8), "isitma");
    pick(mesh(box(2.4, 2.2, 1.6), mats.metal, wx, 1.1, 0.5), "elektrik");
    mesh(box(2.42, 0.25, 1.62), mats.barrier, wx, 1.6, 0.5, { cast: false });
    pick(mesh(geo(new T.CylinderGeometry(1.8, 1.8, 4.6, 16)), mats.tank, wx, 2.3, 8), "su");
    mesh(box(1.6, 1.2, 1.4), mats.darkMetal, wx + 2.6, 0.6, 8);
    mesh(box(0.25, 0.25, 6), mats.metal, wx + 2.6, 0.4, 4.8, { cast: false });
    const puddle = mesh(geo(new T.CylinderGeometry(1, 1, 0.03, 24)), mats.puddle, wx + 1.6, 0.04, 10.5, { cast: false });
    const sparks = points([[wx + 0.6, 2.3, 1.4], [wx - 0.5, 2.1, 1.4], [wx + 1.3, 1.5, 0.5]], [[1, 0.9, 0.5], [0.7, 0.85, 1], [1, 1, 0.8]], 1.4);

    // Cleaning: containers by the court's east end, litter that grows as cleaning slips
    const cx = L.halfW - 3;
    for (let i = 0; i < 3; i += 1) pick(mesh(box(1.6, 1.4, 1.2), mats.container, cx, 0.7, -7.6 + i * 1.6), "temizlik");
    const bagSpots = Array.from({ length: 14 }, (_, i) => [cx - 1.8 - hash01(i * 5) * 4, 0.35, -8 + hash01(i * 9) * 6, hash01(i) * 3, 0, 0.9 + hash01(i * 2) * 0.5]);
    const bags = instanced(geo(new T.DodecahedronGeometry(0.42, 0)), mats.bag, bagSpots);

    // East: car park (parking) with lines, cars, potholes; guarded entrance (security)
    const ex = L.east;
    const lot = mesh(box(22, 0.05, 26), mats.asphalt, ex, 0.02, -6, { cast: false });
    lot.receiveShadow = true;
    pick(lot, "otopark");
    const drive = mesh(box(14, 0.05, 7), mats.asphalt, ex - 4, 0.025, 12.5, { cast: false });
    drive.receiveShadow = true;
    const lines = [];
    for (let i = 0; i < 8; i += 1) for (const x of [ex - 7.5, ex + 7.5]) lines.push([x, 0.06, -17 + i * 3.2, 0, -Math.PI / 2, 1]);
    instanced(geo(new T.PlaneGeometry(5, 0.14)), mats.line, lines, { cast: false });
    const carSpots = [];
    const carCount = Math.min(14, 6 + L.count);
    for (let i = 0; i < carCount; i += 1) {
      const side = i % 2 ? 1 : -1;
      const row = Math.floor(i / 2);
      carSpots.push([ex + side * 7.5, 0.65, -15.4 + row * 3.2, 0, 0, 1]);
    }
    const carColors = [0xb23a32, 0xd8d6cf, 0x2d4f7a, 0x1c1f22, 0x8b8f86, 0x6b4b2e, 0xc9a43a];
    const carBodies = instanced(box(4.2, 0.9, 1.9), mats.car, carSpots, { colors: carColors, receive: true });
    instanced(box(2.2, 0.75, 1.7), mats.carTop, carSpots.map((c) => [c[0], 1.45, c[2], c[3], 0, 1]));
    pickables.push(carBodies);
    carBodies.userData.system = "otopark";
    const potSpots = Array.from({ length: 9 }, (_, i) => [ex - 4 + hash01(i * 3) * 8, 0.06, -16 + hash01(i * 11) * 20, 0, 0, 0.6 + hash01(i) * 0.6, 1, 0.6 + hash01(i) * 0.6]);
    const potholes = instanced(geo(new T.CylinderGeometry(1, 1, 0.03, 12)), mats.pothole, potSpots, { cast: false });

    const booth = pick(mesh(box(2.6, 2.7, 2.6), mats.booth, ex - 6, 1.35, 13.5), "guvenlik");
    const boothWindow = mesh(box(2.0, 0.9, 0.05), mats.boothWin, ex - 6, 1.9, 12.17, { cast: false });
    mesh(box(0.3, 1.1, 0.3), mats.darkMetal, ex - 4.2, 0.55, 11.2);
    const barrier = mesh(box(6, 0.18, 0.18), mats.barrier, ex - 1.2, 1.05, 11.2);
    barrier.geometry = geo(new T.BoxGeometry(6, 0.18, 0.18).translate(3, 0, 0));
    barrier.position.x = ex - 4.2;
    const cameraMasts = L.blocks.map((b) => [b.x + (b.rot ? 1 : -1) * (BLOCK.width / 2 - 0.4), FH + 0.6, b.z + (b.rot ? -1 : 1) * (D / 2 + 0.3)]);
    const camLeds = points(cameraMasts, cameraMasts.map(() => [1, 0.15, 0.1]), 1.1);
    const liftAlarm = points(L.blocks.map((b) => {
      const [x, , z] = toWorld(b, W / 2 + 1.3, 0, 0);
      return [x, H + 2.9, z];
    }), L.blocks.map(() => [1, 0.15, 0.1]), 2.6);

    // Heating smoke: a small recycled particle stream from the chimney
    const SMOKE = 16;
    const smokeSeed = Array.from({ length: SMOKE }, (_, i) => hash01(i * 17));
    const smokeGeo = geo(new T.BufferGeometry());
    smokeGeo.setAttribute("position", new T.BufferAttribute(new Float32Array(SMOKE * 3), 3));
    smokeGeo.setAttribute("color", new T.BufferAttribute(new Float32Array(SMOKE * 3).fill(0.55), 3));
    const smoke = new T.Points(smokeGeo, new T.PointsMaterial({ size: 3.2, map: glowTexture, vertexColors: true, transparent: true, opacity: 0.32, depthWrite: false, sizeAttenuation: true }));
    smoke.frustumCulled = false;
    scene.add(smoke);

    // Condition rings under each system + the focused-issue light beam
    const ringGeo = geo(new T.RingGeometry(2.7, 3.05, 40));
    const rings = {};
    const ringSpots = {
      cati: [L.blocks[0].x, H + 0.42, L.blocks[0].z, 2.1],
      asansor: [...toWorld(L.blocks[0], W / 2 + 1.3, 0.08, 0)].slice(0, 3).concat(0.9),
      su: [wx, 0.08, 8, 1.1],
      elektrik: [wx, 0.08, 0.5, 0.8],
      isitma: [wx, 0.08, -8, 1.8],
      temizlik: [cx, 0.08, -6, 1.2],
      guvenlik: [ex - 6, 0.08, 13.5, 1],
      otopark: [ex, 0.09, -6, 3.6],
    };
    for (const id of SYSTEM_IDS) {
      const [x, y, z, s] = ringSpots[id];
      const m = mats.ringBase.clone();
      const ring = mesh(ringGeo, m, x, id === "asansor" ? 0.08 : y, z, { cast: false, receive: false });
      ring.rotation.x = -Math.PI / 2;
      ring.scale.setScalar(s);
      ring.renderOrder = 2;
      rings[id] = ring;
    }
    const beam = mesh(geo(new T.CylinderGeometry(0.35, 0.35, 1, 10, 1, true)), mats.beam, 0, 0, 0, { cast: false, receive: false });
    beam.visible = false;

    let treeDensity = 1;
    function setTreeDensity(d) {
      treeDensity = d;
      const n = Math.max(1, Math.round(treeSpots.length * d));
      trunks.count = n;
      crowns.count = n;
    }

    return {
      scene, camera, hemi, sun, mats, geos, glowTexture, pickables, rings, beam,
      windows, windowMesh, residentMesh, flats, cabins, tarp, puddle, sparks, bags, potholes, barrier, booth, boothWindow,
      camLeds, liftAlarm, glows, glowBase, pools, smoke, smokeSeed, blockGroups, setTreeDensity,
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
    const litChance = Math.max(0.15, Math.min(0.75, 0.28 + heat / 200 + power / 400));
    const color = new T.Color();
    world.windows.forEach((w, i) => {
      const r = hash01(i * 3.7 + w.block * 101);
      if (night) {
        if (r < litChance) color.setHex([0xf2c46b, 0xf6d48e, 0xe8a952, 0xfbe0a4][i % 4]);
        else color.setHex(r > 0.93 ? 0x5f7fb0 : 0x18222a);
      } else {
        color.setHex(r < 0.5 ? 0x86a6b9 : r < 0.85 ? 0x9cbccc : 0x6f8c9c);
      }
      world.windowMesh.setColorAt(i, color);
    });
    world.windowMesh.instanceColor.needsUpdate = true;
  }

  function paintResidents() {
    if (!world || !state) return;
    const T = THREE;
    const flats = residentFlats(state.residents || []);
    const byId = new Map((state.residents || []).map((r) => [r.id, r]));
    const block = layout.blocks[0];
    const dummy = new T.Object3D();
    const color = new T.Color();
    world.flats = [];
    let i = 0;
    for (const flat of flats) {
      const resident = byId.get(flat.id);
      const trust = Number(resident?.trust ?? 50);
      color.setHex(trust >= 60 ? 0x6fd49a : trust >= 40 ? 0xf0b85a : 0xe2574a);
      for (let k = 0; k < 2; k += 1) {
        const [x, y, z] = toWorld(block, windowX(flat.flat * 3 + k * 2), flat.floor * BLOCK.floorHeight + 1.7, BLOCK.depth / 2 + 0.06);
        dummy.position.set(x, y, z);
        dummy.rotation.set(0, block.rot, 0);
        dummy.updateMatrix();
        world.residentMesh.setMatrixAt(i, dummy.matrix);
        world.residentMesh.setColorAt(i, color);
        world.flats[i] = resident;
        i += 1;
      }
    }
    world.residentMesh.count = i;
    world.residentMesh.instanceMatrix.needsUpdate = true;
    if (world.residentMesh.instanceColor) world.residentMesh.instanceColor.needsUpdate = true;
    world.residentMesh.computeBoundingSphere();
    world.residentMesh.visible = prefs.residents;
  }

  /** Applies the simulation state to the model: wear visuals, counts, colours. */
  function applyState() {
    if (!world || !state) return;
    const parts = Object.fromEntries((state.building?.parts || []).map((p) => [p.id, Math.round(p.condition)]));
    const c = (id) => parts[id] ?? 60;
    const building = Number(state.building?.condition ?? 70);
    const facade = new THREE.Color(0x8f877a).lerp(new THREE.Color(0xe6dbc2), Math.max(0, Math.min(1, (building - 20) / 70)));
    world.mats.facade.color.copy(facade);
    world.mats.parapet.color.copy(facade).multiplyScalar(0.86);
    world.mats.roof.color.setHex(conditionBand(c("cati")) === "bad" ? 0x5a4136 : conditionBand(c("cati")) === "fair" ? 0x5d5a52 : 0x5f655f);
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
      place(tag, [a[0], id === "cati" ? BLOCK.height + 1.2 : Math.max(0.4, a[1] - 2.4), a[2]], true);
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
    if (hit.object === world.residentMesh) {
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
    world.glowTexture.dispose();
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
      return { quality, prefs: { ...prefs }, webgl, ready: Boolean(world), calls: renderer?.info.render.calls ?? 0, triangles: renderer?.info.render.triangles ?? 0, fps: perf.fps, pins: pins.size };
    },
  };
  api.pickAt = (x, y) => {
    const hit = pickAt(x, y);
    return hit && { kind: hit.kind, system: hit.system, resident: hit.resident?.id };
  };
  el.estateMap = api; // reachable from the page for QA (document.querySelector(".estate-map").estateMap.debug())
  return api;
}
