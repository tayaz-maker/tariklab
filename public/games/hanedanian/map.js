import { isArmyVisible } from './engine.js';
import { TERRAINS, POIS, RESOURCES } from './data.js';
import { REGION_NAMES, regionOf } from './campaign.js';
import { incomingThreats, regionPresence, tradeLinks, relationMarks } from './mapintel.js';
import {settlementWork} from './outcome-moment.js';

export const MAP_LAYERS = ['borders', 'regions', 'threats', 'range', 'trade', 'discovery', 'relations', 'resources'];
const DEFAULT_LAYERS = { borders: true, regions: true, threats: true, range: true, trade: true, discovery: true, relations: true, resources: true };
const THREAT = '#e0654a';

// World coordinates are tile edges; a settlement sits at (x + .5, y + .5).
// The map never mutates campaign state. A gesture updates the camera only.
const TILE = 56;
const MAX_ZOOM = 2.6;
const TAU = Math.PI * 2;
const atlasRandom = (i, salt) => { let h = Math.imul(i ^ salt, 0x45d9f3b); h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// Terrain atlases are painted by time-sliced jobs: each slice runs at most
// ATLAS_SLICE_MS before handing the main thread back, so a zoom-mode change
// never blocks input while a large (up to 3724px) bitmap is built.
const ATLAS_SLICE_MS = 8;
const ATLAS_MODES = ['near', 'region', 'world'];
// Canvas commands are rasterized when the task that recorded them ends, not
// when JS returns. Raster-heavy steps yield ATLAS_FLUSH to end the slice so a
// single task never carries a whole-bitmap flush; full-bitmap fills are drawn
// in ATLAS_BANDS horizontal bands on integer rows (pixel-identical result).
const ATLAS_FLUSH = Symbol('atlas-flush');
const ATLAS_BANDS = 8;
const ATLAS_SCATTER_FLUSH = 1024;
function* atlasBands(g, width, height, paint) {
  for (let band = 0; band < ATLAS_BANDS; band++) {
    const top = Math.round(band * height / ATLAS_BANDS), bottom = Math.round((band + 1) * height / ATLAS_BANDS);
    g.save();
    g.beginPath();
    g.rect(0, top, width, bottom - top);
    g.clip();
    paint();
    g.restore();
    yield ATLAS_FLUSH;
  }
}
const atlasQueue = [];
let atlasChannel = null;
function deferTask(fn) {
  if (typeof MessageChannel !== 'function') {
    setTimeout(fn, 0);
    return;
  }
  if (!atlasChannel) {
    atlasChannel = new MessageChannel();
    atlasChannel.port1.onmessage = () => atlasQueue.shift()?.();
    // Node imports this module in tests; an open port must not keep it alive.
    atlasChannel.port1.unref?.();
    atlasChannel.port2.unref?.();
  }
  atlasQueue.push(fn);
  atlasChannel.port2.postMessage(0);
}
const COLORS = {
  paper: '#191f1a', ink: '#2a2218', muted: '#6a5c48', player: '#1e3d32',
  plain: '#81754b', forest: '#203e30', mountain: '#74746a', ore: '#745945',
  valley: '#3e6251', road: '#a08050', pass: '#6a655c', arid: '#8b734e',
  steppe: '#696747', water: '#3d6468', waterLight: '#8aa8a0', stone: '#4a4c48',
  walnut: '#4a3728', brass: '#b08a4a', oxblood: '#7a3228', ivory: '#f3ead4',
};
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const sameTile = (a, b) => a?.x === b?.x && a?.y === b?.y;
const pointDistance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const variation = (x, y) => ((Math.imul(x + 31, 73856093) ^ Math.imul(y + 17, 19349663)) >>> 0) / 4294967295;
const variation2 = (x, y, salt) => ((Math.imul(x + 11 + salt, 83492791) ^ Math.imul(y + 23, 2971215073)) >>> 0) / 4294967295;

export function worldAtScreen(point, view) {
  const scale = TILE * view.zoom;
  return { x: view.center.x + (point.x - view.width / 2) / scale, y: view.center.y + (point.y - view.height / 2) / scale };
}

export function zoomAtPoint(view, zoom, point) {
  const anchor = worldAtScreen(point, view);
  return { zoom, center: { x: anchor.x - (point.x - view.width / 2) / (TILE * zoom), y: anchor.y - (point.y - view.height / 2) / (TILE * zoom) } };
}

export function visibleTileBounds(view, size, buffer = 1) {
  const left = worldAtScreen({ x: 0, y: 0 }, view);
  const right = worldAtScreen({ x: view.width, y: view.height }, view);
  return { minX: clamp(Math.floor(left.x) - buffer, 0, size - 1), minY: clamp(Math.floor(left.y) - buffer, 0, size - 1), maxX: clamp(Math.floor(right.x) + buffer, 0, size - 1), maxY: clamp(Math.floor(right.y) + buffer, 0, size - 1) };
}

function path(ctx, points, close = false) {
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  if (close) ctx.closePath();
}

// Only real road neighbours are joined. A west/north-only endpoint is not an
// isolated road; the old forward-only test added a misleading second stub.
// Avoid diagonal shortcuts across the inside of an existing right-angle bend.
export function roadSegments(world) {
  const road = (x, y) => x >= 0 && y >= 0 && x < world.size && y < world.size && ['road', 'pass'].includes(world.tiles[y * world.size + x]?.terrain);
  const segments = [];
  for (const tile of world.tiles) {
    if (tile.terrain !== 'road' && tile.terrain !== 'pass') continue;
    const { x, y } = tile;
    let neighbours = 0;
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      if (!road(x + dx, y + dy)) continue;
      neighbours++;
      if (dy < 0 || (dy === 0 && dx < 0)) continue;
      if (dx && dy && (road(x + dx, y) || road(x, y + dy))) continue;
      segments.push([x + .5, y + .5, x + dx + .5, y + dy + .5]);
    }
    if (!neighbours) segments.push([x + .34, y + .58, x + .66, y + .42]);
  }
  return segments;
}

// Pure visual intersections: crossings do not invent blocked rivers or costs.
export function riverCrossings(segments, river) {
  const crossings = [];
  for (const [ax, ay, bx, by] of segments) for (let i = 1; i < river.length; i++) {
    const a = river[i - 1], b = river[i];
    if (b.y - a.y > 3) continue;
    const cx = a.x + .5, cy = a.y + .5, dx = b.x - a.x, dy = b.y - a.y;
    const rx = bx - ax, ry = by - ay, det = rx * dy - ry * dx;
    if (Math.abs(det) < .001) continue;
    const t = ((cx - ax) * dy - (cy - ay) * dx) / det;
    const u = ((cx - ax) * ry - (cy - ay) * rx) / det;
    if (t < 0 || t > 1 || u < 0 || u > 1) continue;
    const x = ax + t * rx, y = ay + t * ry;
    if (!crossings.some((p) => Math.hypot(p.x - x, p.y - y) < .2)) crossings.push({ x, y, angle: Math.atan2(ry, rx) });
  }
  return crossings;
}

// Chain unit border edges into polylines, then round the stair corners with
// two passes of Chaikin corner cutting so territory reads as a natural line.
function smoothBorderPaths(segs) {
  const byKey = new Map();
  segs.forEach((seg, i) => seg.keys.forEach((k) => { let l = byKey.get(k); if (!l) byKey.set(k, (l = [])); l.push(i); }));
  const used = new Uint8Array(segs.length), paths = [];
  const farPoint = (seg, key) => (seg.keys[0] === key ? [seg.pts[2], seg.pts[3]] : [seg.pts[0], seg.pts[1]]);
  const otherKey = (seg, key) => (seg.keys[0] === key ? seg.keys[1] : seg.keys[0]);
  const extend = (key, out) => {
    for (;;) {
      const next = (byKey.get(key) || []).find((j) => !used[j]);
      if (next === undefined) return key;
      used[next] = 1;
      out.push(...farPoint(segs[next], key));
      key = otherKey(segs[next], key);
    }
  };
  for (let i = 0; i < segs.length; i++) {
    if (used[i]) continue;
    used[i] = 1;
    const seg = segs[i];
    const fwd = [seg.pts[0], seg.pts[1], seg.pts[2], seg.pts[3]];
    const endKey = extend(seg.keys[1], fwd);
    const back = [];
    const startKey = extend(seg.keys[0], back);
    const pts = [];
    for (let j = back.length - 2; j >= 0; j -= 2) pts.push(back[j], back[j + 1]);
    pts.push(...fwd);
    paths.push(chaikin(pts, startKey === endKey && pts.length > 6, 2));
  }
  return paths;
}
function chaikin(pts, closed, passes) {
  let p = pts;
  for (let pass = 0; pass < passes; pass++) {
    const n = p.length / 2, out = [];
    if (n < 3) return p;
    if (!closed) out.push(p[0], p[1]);
    const last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const j = (i + 1) % n, ax = p[i * 2], ay = p[i * 2 + 1], bx = p[j * 2], by = p[j * 2 + 1];
      out.push(ax * .75 + bx * .25, ay * .75 + by * .25, ax * .25 + bx * .75, ay * .25 + by * .75);
    }
    if (closed) out.push(out[0], out[1]); else out.push(p[p.length - 2], p[p.length - 1]);
    p = out;
  }
  return p;
}

export class StrategyMap {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    // A PixiJS-backed overlay (map-pixi.js) passes its own alpha:true 2D
    // context here so vector overlays composite over a WebGL terrain canvas
    // stacked underneath; every other caller keeps today's opaque canvas.
    this.ctx = options.context || canvas.getContext('2d', { alpha: false });
    if (!this.ctx) throw new Error('Bu tarayıcı harita çizimini desteklemiyor.');
    this.options = options;
    this.width = 1;
    this.height = 1;
    this.zoom = 1;
    this.center = { x: 24.5, y: 24.5 };
    this.selected = null;
    this.hover = null;
    this.state = null;
    this.pointers = new Map();
    this.gesture = null;
    this.frame = null;
    this.lastRenderMs = 0;
    this.drawnTiles = 0;
    this.terrainCaches = new Map();
    this.atlasJobs = new Map();
    this.atlasPending = false;
    this.atlasPreview = null;
    this.terrainCacheWorld = null;
    this.layers = { ...DEFAULT_LAYERS };
    this.guide = null;
    this.threats = [];
    this.presence = [];
    this.territoryKey = null;
    this.territoryGrid = null;
    this.listeners = [];
    this.disposed = false;
    canvas.style.touchAction = 'none';
    canvas.style.userSelect = 'none';
    canvas.style.cursor = 'grab';
    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'application');
    canvas.setAttribute('aria-roledescription', 'Etkileşimli strateji haritası');
    this.updateAccessibleLabel();
    this.listen(canvas, 'pointerdown', (e) => this.pointerDown(e));
    this.listen(canvas, 'pointermove', (e) => this.pointerMove(e));
    this.listen(canvas, 'pointerup', (e) => this.pointerEnd(e, false));
    this.listen(canvas, 'pointercancel', (e) => this.pointerEnd(e, true));
    this.listen(canvas, 'lostpointercapture', (e) => this.pointerEnd(e, true));
    this.listen(canvas, 'pointerleave', () => { if (!this.pointers.size) this.setHover(null); });
    this.listen(canvas, 'wheel', (e) => this.wheel(e), { passive: false });
    this.listen(canvas, 'keydown', (e) => this.keyDown(e));
    this.listen(canvas, 'contextmenu', (e) => e.preventDefault());
    this.listen(window, 'blur', () => this.cancelGesture());
    this.listen(document, 'visibilitychange', () => { if (document.hidden) this.cancelGesture(); else this.invalidate(); });
    if (typeof ResizeObserver !== 'undefined') {
      this.observer = new ResizeObserver(() => this.resize());
      this.observer.observe(canvas);
    }
    this.listen(window, 'resize', () => this.resize());
    this.resize();
  }

  listen(target, event, handler, options) {
    target.addEventListener(event, handler, options);
    this.listeners.push(() => target.removeEventListener(event, handler, options));
  }

  get minZoom() { return Math.min(0.55, Math.max(0.065, Math.min(this.width, this.height) / ((this.state?.world.size || 49) * TILE + 80))); }
  get mode() { return this.zoom <= Math.max(.28, this.minZoom * 1.12) ? 'world' : this.zoom < 0.76 ? 'region' : 'near'; }

  getView() {
    return { width: this.width, height: this.height, zoom: this.zoom, mode: this.mode, center: { ...this.center }, selected: this.selected ? { ...this.selected } : null, drawnTiles: this.drawnTiles, lastRenderMs: this.lastRenderMs };
  }

  setState(state) {
    const first = !this.state;
    const changedWorld = !this.state || this.state.world !== state.world;
    this.state = state;
    this.settlements = new Map((state.settlements || []).map((s) => [`${s.x},${s.y}`, s]));
    this.factions = new Map((state.factions || []).map((f) => [f.id, f]));
    this.capitalIds = new Set();
    const capitalOwners = new Set();
    for (const town of state.settlements || []) if (!capitalOwners.has(town.ownerId)) { capitalOwners.add(town.ownerId); this.capitalIds.add(town.id); }
    this.cachedTradeLinks = new Map();
    this.cachedRelations = relationMarks(state);
    // Visibility is simulation-dependent, so calculate once per state update,
    // never scan all watchtowers for every army on every pan/pinch frame.
    this.visibleArmies = (state.armies || []).filter((army) => isArmyVisible(state, army));
    this.threats = incomingThreats(state);
    this.presence = regionPresence(state);
    if (changedWorld) {
      this.transportSegments = roadSegments(state.world);
      this.minimapTerrain = null;
      this.resetTerrainCaches();
      // The generator's river valley is several tiles wide. Draw its centerline,
      // not a mesh connecting every fertile tile (which would suggest many rivers).
      this.riverPoints = [];
      for (let y = 0; y < state.world.size; y++) {
        let start = -1, bestStart = -1, bestLength = 1;
        for (let x = 0; x <= state.world.size; x++) {
          if (this.tile(x, y)?.terrain === 'valley') { if (start < 0) start = x; }
          else if (start >= 0) {
            if (x - start > bestLength) { bestStart = start; bestLength = x - start; }
            start = -1;
          }
        }
        if (bestStart >= 0) this.riverPoints.push({ x: bestStart + (bestLength - 1) / 2, y });
      }
      this.transportCrossings = riverCrossings(this.transportSegments, this.riverPoints);
    }
    if (first) {
      const home = state.settlements.find((s) => s.ownerId === state.playerId);
      if (home) this.center = { x: home.x + .5, y: home.y + .5 };
    }
    if (this.selected && !this.tile(this.selected.x, this.selected.y)) this.selected = null;
    this.clampView();
    this.updateAccessibleLabel();
    this.invalidate();
  }

  tile(x, y) {
    const world = this.state?.world;
    if (!world || x < 0 || y < 0 || x >= world.size || y >= world.size) return null;
    return world.tiles[y * world.size + x] || null;
  }

  landscapeTerrain(tile) {
    if (!tile) return 'plain';
    if (tile.terrain !== 'road') return tile.terrain;
    const counts = {};
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]]) {
      const n = this.tile(tile.x + dx, tile.y + dy);
      if (!n || n.terrain === 'road') continue;
      counts[n.terrain] = (counts[n.terrain] || 0) + 1;
    }
    let best = 'plain', n = 0;
    for (const [k, v] of Object.entries(counts)) if (v > n) { best = k; n = v; }
    return best;
  }

  isCapital(settlement) {
    if (this.capitalIds) return this.capitalIds.has(settlement.id);
    const own = (this.state?.settlements || []).filter((s) => s.ownerId === settlement.ownerId);
    return own[0]?.id === settlement.id;
  }

  ensureGrain() {
    if (this.grainPattern) return this.grainPattern;
    const surface = document.createElement('canvas');
    surface.width = 48;
    surface.height = 48;
    const g = surface.getContext('2d');
    g.fillStyle = 'rgba(42,34,24,0.045)';
    for (let i = 0; i < 220; i++) {
      const x = (i * 13) % 48, y = (i * 29) % 48;
      g.fillRect(x, y, i % 5 === 0 ? 2 : 1, 1);
    }
    g.strokeStyle = 'rgba(240,226,190,0.04)';
    g.beginPath();
    g.moveTo(0, 48);
    g.lineTo(48, 0);
    g.stroke();
    this.grainPattern = this.ctx.createPattern(surface, 'repeat');
    return this.grainPattern;
  }

  cachePpt(mode = this.mode) {
    // Each mode's terrain bitmap is cached once per world/mode and then
    // drawImage-scaled to the live TILE*zoom on-screen size (see render()).
    // 'near' used to cache at 40px/tile while zoom can reach MAX_ZOOM=2.6
    // (TILE*MAX_ZOOM ~= 146px/tile on screen) — a ~3.6x upscale of the
    // cached bitmap, which read as soft/blurry terrain at close zoom.
    // Raising the near/region caches keeps the same whole-world single
    // cache strategy (no viewport windowing, no extra redraw triggers)
    // while cutting that upscale to under 2x; canvas stays well inside
    // browser size limits for a 49x49 world (49*76 = 3724px).
    return mode === 'world' ? 16 : mode === 'region' ? 32 : 76;
  }

  collectClusters(pred) {
    const size = this.state.world.size;
    const seen = new Uint8Array(size * size);
    const clusters = [];
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i0 = y * size + x;
      if (seen[i0] || !pred(this.tile(x, y))) continue;
      const cells = [];
      const stack = [x, y];
      seen[i0] = 1;
      while (stack.length) {
        const cy = stack.pop(), cx = stack.pop();
        cells.push([cx, cy]);
        for (const [dx, dy] of dirs) {
          const nx = cx + dx, ny = cy + dy, i = ny * size + nx;
          if (nx < 0 || ny < 0 || nx >= size || ny >= size || seen[i]) continue;
          if (!pred(this.tile(nx, ny))) continue;
          seen[i] = 1;
          stack.push(nx, ny);
        }
      }
      clusters.push(cells);
    }
    return clusters;
  }

  resetTerrainCaches() {
    this.terrainCaches = new Map();
    this.atlasJobs = new Map();
    this.atlasPreview = null;
    this.terrainCacheWorld = null;
  }

  // Returns a bitmap to draw immediately. The atlas for the current mode is
  // painted by time-sliced background jobs (see runAtlasSlice); until it is
  // ready the nearest finished atlas, or a soft per-tile material preview, is
  // drawn instead. Painting it synchronously here blocked the main thread for
  // ~1s on every zoom-mode change.
  ensureTerrainCache() {
    if (!this.state) return null;
    const world = this.state.world;
    if (this.terrainCacheWorld !== world) {
      this.resetTerrainCaches();
      this.terrainCacheWorld = world;
    }
    const ready = this.terrainCaches.get(this.mode);
    if (ready) return ready;
    this.queueAtlas(this.mode);
    for (const mode of ATLAS_MODES) {
      const cache = this.terrainCaches.get(mode);
      if (cache) return cache;
    }
    return this.ensureAtlasPreview();
  }

  ensureAtlasPreview() {
    if (this.atlasPreview) return this.atlasPreview;
    const size = this.state.world.size;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const g = canvas.getContext('2d');
    if (!g) return null;
    const image = g.createImageData(size, size);
    this.state.world.tiles.forEach((tile, i) => {
      const hex = COLORS[this.landscapeTerrain(tile)] || COLORS.plain;
      for (let j = 0; j < 3; j++) image.data[i * 4 + j] = parseInt(hex.slice(1 + j * 2, 3 + j * 2), 16);
      image.data[i * 4 + 3] = 255;
    });
    g.putImageData(image, 0, 0);
    this.atlasPreview = canvas;
    return canvas;
  }

  queueAtlas(mode) {
    if (!this.terrainCaches.has(mode) && !this.atlasJobs.has(mode)) this.atlasJobs.set(mode, this.atlasJob(mode));
    this.pumpAtlas();
  }

  pumpAtlas() {
    if (this.atlasPending || this.disposed || !this.atlasJobs.size) return;
    this.atlasPending = true;
    deferTask(() => {
      this.atlasPending = false;
      this.runAtlasSlice();
    });
  }

  runAtlasSlice() {
    if (this.disposed || !this.state || this.terrainCacheWorld !== this.state.world) return;
    const mode = this.atlasJobs.has(this.mode) ? this.mode : this.atlasJobs.keys().next().value;
    const job = this.atlasJobs.get(mode);
    if (!job) return;
    const deadline = performance.now() + ATLAS_SLICE_MS;
    let step;
    do step = job.next(); while (!step.done && step.value !== ATLAS_FLUSH && performance.now() < deadline);
    if (step.done) {
      this.atlasJobs.delete(mode);
      const improvesView = mode === this.mode || !this.terrainCaches.has(this.mode);
      this.terrainCaches.set(mode, step.value);
      if (improvesView) this.invalidate();
      // Prepare the remaining zoom levels in the background so a later zoom
      // swaps to a finished atlas instead of starting from the preview.
      const next = ATLAS_MODES.find((m) => !this.terrainCaches.has(m) && !this.atlasJobs.has(m));
      if (next) this.atlasJobs.set(next, this.atlasJob(next));
    }
    this.pumpAtlas();
  }

  *atlasJob(mode) {
    const size = this.state.world.size;
    const ppt = this.cachePpt(mode);
    const canvas = document.createElement('canvas');
    canvas.width = size * ppt;
    canvas.height = size * ppt;
    const g = canvas.getContext('2d');
    g.fillStyle = COLORS.paper;
    yield* atlasBands(g, canvas.width, canvas.height, () => g.fillRect(0, 0, canvas.width, canvas.height));
    yield* this.atlasSteps(g, ppt, mode);
    return canvas;
  }

  // A continuous, shaded material field replaces cell stamps. Simulation tiles
  // remain authoritative; interpolation is visual only and never consumes RNG.
  paintContinuousAtlas(g, ppt, mode) {
    const steps = this.atlasSteps(g, ppt, mode);
    while (!steps.next().done);
  }

  // Same drawing, in the same order, as a single synchronous pass; each yield
  // is only a point where the scheduler may hand the main thread back.
  *atlasSteps(g, ppt, mode) {
    const size = this.state.world.size;
    const materials = this.state.world.tiles.map(t => this.landscapeTerrain(t));
    const rgb = Object.fromEntries(Object.entries(COLORS).filter(([,v]) => /^#[0-9a-f]{6}$/i.test(v)).map(([k,v]) => [k,[1,3,5].map(i => parseInt(v.slice(i,i+2),16))]));
    const height = {plain:.12,forest:.25,mountain:1,ore:.8,pass:.58,steppe:.2,arid:.22,valley:0};
    // Per-tile colour/height tables and allocation-free sampling: identical
    // arithmetic to the original per-call array version, ~2.3M calls cheaper.
    const tileCount = size * size;
    const mr = new Float64Array(tileCount), mg = new Float64Array(tileCount), mb = new Float64Array(tileCount), mh = new Float64Array(tileCount);
    for (let i = 0; i < tileCount; i++) {
      const col = rgb[materials[i]] || rgb.plain;
      mr[i] = col[0]; mg[i] = col[1]; mb[i] = col[2];
      mh[i] = height[materials[i]] || 0;
    }
    let sr = 0, sg = 0, sb = 0, sh = 0;
    const sample = (x,y) => {
      x = clamp(x,0,size-1); y = clamp(y,0,size-1);
      const ix=Math.floor(x), iy=Math.floor(y), fx=x-ix, fy=y-iy;
      const u=fx*fx*(3-2*fx), v=fy*fy*(3-2*fy);
      const ix1=Math.min(size-1,ix+1), iy1=Math.min(size-1,iy+1);
      const a=iy*size+ix, b=iy*size+ix1, c=iy1*size+ix, d=iy1*size+ix1;
      const w0=(1-u)*(1-v), w1=u*(1-v), w2=(1-u)*v, w3=u*v;
      sr=0; sr+=mr[a]*w0; sr+=mr[b]*w1; sr+=mr[c]*w2; sr+=mr[d]*w3;
      sg=0; sg+=mg[a]*w0; sg+=mg[b]*w1; sg+=mg[c]*w2; sg+=mg[d]*w3;
      sb=0; sb+=mb[a]*w0; sb+=mb[b]*w1; sb+=mb[c]*w2; sb+=mb[d]*w3;
      sh=0; sh+=mh[a]*w0; sh+=mh[b]*w1; sh+=mh[c]*w2; sh+=mh[d]*w3;
    };
    const sampleHeight = (x,y) => {
      x = clamp(x,0,size-1); y = clamp(y,0,size-1);
      const ix=Math.floor(x), iy=Math.floor(y), fx=x-ix, fy=y-iy;
      const u=fx*fx*(3-2*fx), v=fy*fy*(3-2*fy);
      const ix1=Math.min(size-1,ix+1), iy1=Math.min(size-1,iy+1);
      let h=0;
      h+=mh[iy*size+ix]*((1-u)*(1-v)); h+=mh[iy*size+ix1]*(u*(1-v)); h+=mh[iy1*size+ix]*((1-u)*v); h+=mh[iy1*size+ix1]*(u*v);
      return h;
    };
    yield;
    // Material plate is capped independently of close detail; the near pass
    // adds crisp vector landforms rather than magnifying the far bitmap.
    const res = mode==='world'?10:mode==='region'?14:18;
    const plate=document.createElement('canvas');plate.width=plate.height=size*res;
    const pg=plate.getContext('2d'), image=pg.createImageData(plate.width,plate.height);
    for(let py=0;py<plate.height;py++) {
      for(let px=0;px<plate.width;px++) {
        const x=px/res-.5,y=py/res-.5;
        const wx=x+.19*Math.sin(y*2.9+x*.7)+.09*Math.sin(y*7.1);
        const wy=y+.18*Math.sin(x*2.1-y*.4)+.07*Math.cos(x*6.7);
        sample(wx,wy);
        const cr=sr, cg=sg, cb=sb, ch=sh;
        // Kuzey Işığı Rölyefi: one northwest rake. Shadow length is height;
        // the southeast face darkens, the northwest face takes the lamp.
        const litFace = sampleHeight(wx - 0.55, wy - 0.62);
        const shadowFace = sampleHeight(wx + 0.28, wy + 0.32);
        const rake = litFace - shadowFace;
        const folds=Math.sin(wx*9+Math.sin(wy*4)*2)*Math.sin(wy*7+wx*2);
        const shade=.94 - rake * 1.35 + folds*(.02+ch*.06);
        const i=(py*plate.width+px)*4;
        image.data[i]=clamp(cr*shade,0,255);
        image.data[i+1]=clamp(cg*shade,0,255);
        image.data[i+2]=clamp(cb*shade,0,255);
        image.data[i+3]=255;
      }
      yield;
    }
    pg.putImageData(image,0,0);
    yield* atlasBands(g, size*ppt, size*ppt, () => g.drawImage(plate,0,0,size*ppt,size*ppt));
    yield* this.paintCanopyMasses(g, ppt, mode);
    yield* this.paintFieldFurrows(g, ppt, mode);
    // Contour engraving gives valleys and foothills a geographical silhouette.
    if(mode!=='world') {
      g.lineWidth=Math.max(.45,ppt*.008);g.strokeStyle='rgba(211,190,135,.16)';
      const step=.36;
      for(const level of [.16,.24,.34,.46,.6,.76]){
        g.beginPath();
        for(let y=0;y<size-step;y+=step){
          for(let x=0;x<size-step;x+=step){
            const pts=[[x,y],[x+step,y],[x+step,y+step],[x,y+step]];
            const hs=pts.map(([a,b])=>sampleHeight(a-.5,b-.5));const cross=[];
            for(let k=0;k<4;k++){const n=(k+1)%4;if((hs[k]<level)===(hs[n]<level))continue;const t=(level-hs[k])/(hs[n]-hs[k]);cross.push([(pts[k][0]+(pts[n][0]-pts[k][0])*t)*ppt,(pts[k][1]+(pts[n][1]-pts[k][1])*t)*ppt]);}
            if(cross.length>=2){g.moveTo(...cross[0]);g.lineTo(...cross[1]);}
          }
          yield;
        }
        g.stroke();
        yield ATLAS_FLUSH;
      }
    }
    // Scatter is world-space, not one symbol per tile. Every mark is checked
    // against the authoritative underlying biome.
    const count = size*size*(mode==='world'?3:mode==='region'?8:22);
    for(let i=0;i<count;i++) {
      if(i%128===127) yield i%ATLAS_SCATTER_FLUSH===ATLAS_SCATTER_FLUSH-1 ? ATLAS_FLUSH : undefined;
      const x=atlasRandom(i,7171)*size, y=atlasRandom(i,113113)*size;
      const ix=Math.floor(x),iy=Math.floor(y),kind=materials[iy*size+ix];
      const px=x*ppt,py=y*ppt, r=atlasRandom(i,4949);
      if(kind==='forest') {
        if (mode !== 'near' || r < 0.93) continue;
        const nw = iy > 0 && ix > 0 ? materials[(iy - 1) * size + (ix - 1)] : null;
        if (nw === 'forest') continue;
        const h=ppt*(.045+r*.06), w=h*.5;
        g.strokeStyle='rgba(186,176,120,.35)';
        g.lineWidth=Math.max(.4, ppt*.012);
        g.beginPath(); g.moveTo(px, py); g.lineTo(px - w, py - h); g.stroke();
      } else if(kind==='plain' && mode!=='world' && r>.91) {
        const angle=Math.sin(x*.7+y*.21)*.6, w=ppt*(.28+r*.32),h=w*.38;
        g.save();g.translate(px,py);g.rotate(angle);
        g.fillStyle=r>.9?'rgba(181,155,90,.24)':'rgba(35,51,30,.18)';
        g.beginPath();g.moveTo(-w,-h);g.lineTo(w*.8,-h*.7);g.lineTo(w,h);g.lineTo(-w*.7,h*.8);g.closePath();g.fill();
        g.strokeStyle='rgba(206,178,113,.23)';g.lineWidth=.6;
        for(let k=-2;k<=2;k++){g.beginPath();g.moveTo(-w*.65,k*h/3);g.lineTo(w*.65,k*h/3);g.stroke();}g.restore();
      }
    }
    yield;
    // Trace the long axis of each mountain belt, never the cell adjacency mesh.
    const rock=k=>k==='mountain'||k==='ore'||k==='pass';
    const chains=[];
    for(let y=0;y<size;y++) {
      for(let x=0;x<size;x++){
        if(!rock(materials[y*size+x]))continue;
        const first=x;while(x+1<size&&rock(materials[y*size+x+1]))x++;
        const center=(first+x+1)/2;
        let chain=chains.find(c=>c.at(-1).y===y-1&&Math.abs(c.at(-1).x-center)<3);
        if(!chain){chain=[];chains.push(chain);}
        chain.push({x:center+.18*Math.sin(y*.71),y,width:x-first+1});
      }
    }
    g.lineCap='round';g.lineJoin='round';
    for(const chain of chains){
      if(chain.length<3)continue;
      const trace=(offset=0)=>{g.beginPath();g.moveTo((chain[0].x+offset)*ppt,(chain[0].y+.5)*ppt);for(let i=1;i<chain.length;i++){const a=chain[i-1],b=chain[i];g.quadraticCurveTo((a.x+offset)*ppt,(a.y+.5)*ppt,((a.x+b.x)/2+offset)*ppt,((a.y+b.y)/2+.5)*ppt);}};
      for(const [width,color,offset]of [[1.1,'rgba(14,26,22,.2)',.22],[.65,'rgba(20,31,26,.3)',.16],[.22,'rgba(178,166,120,.32)',-.09],[.035,'rgba(215,203,159,.65)',-.16]]){trace(offset);g.strokeStyle=color;g.lineWidth=Math.max(.65,ppt*width);g.stroke();}
      for(let i=1;i<chain.length-1;i++){
        const c=chain[i],cx=c.x*ppt,cy=(c.y+.5)*ppt;
        for(const sign of [-1,1]){
          const length=ppt*Math.min(c.width*.42,.65+atlasRandom(i,23)*1.1),dy=ppt*(.35+atlasRandom(i,41)*.6);
          g.beginPath();g.moveTo(cx,cy);g.bezierCurveTo(cx+sign*length*.3,cy+dy*.2,cx+sign*length*.65,cy+dy*.35,cx+sign*length,cy+dy);
          g.strokeStyle=sign<0?'rgba(199,184,135,.45)':'rgba(20,33,27,.4)';g.lineWidth=Math.max(.5,ppt*(mode==='world'?.035:.055));g.stroke();
        }
      }
      yield ATLAS_FLUSH;
    }
    // Water and tracks sit above the landform engravings. They are static:
    // baked once per zoom, never retraced during a drag or a diplomacy tick.
    yield* this.paintRiverBed(g, ppt, mode);
    yield* this.paintTransport(g, ppt, mode);
    yield* this.paintSiteGround(g, ppt, mode);
    // Low warm light integrates materials without hiding the map's information.
    const wash=g.createLinearGradient(0,0,size*ppt*.42,size*ppt*.42);
    wash.addColorStop(0,'rgba(230,188,101,.16)');wash.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=wash;
    yield* atlasBands(g, size*ppt, size*ppt, () => g.fillRect(0,0,size*ppt,size*ppt));
    const dusk=g.createLinearGradient(size*ppt,size*ppt,size*ppt*.4,size*ppt*.4);
    dusk.addColorStop(0,'rgba(4,12,14,.28)');dusk.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=dusk;
    yield* atlasBands(g, size*ppt, size*ppt, () => g.fillRect(0,0,size*ppt,size*ppt));
  }

  // Forest is one canopy mass per connected stand, with a southeast shadow
  // under the northwest lamp. Not one tree stamp per tile.
  *paintCanopyMasses(g, ppt, mode) {
    const clusters = this.collectClusters((t) => t?.terrain === 'forest');
    for (const cells of clusters) {
      if (cells.length < 2) continue;
      let sx = 0, sy = 0, minX = 99, minY = 99, maxX = 0, maxY = 0;
      for (const [x, y] of cells) {
        sx += x; sy += y;
        if (x < minX) minX = x; if (y < minY) minY = y;
        if (x > maxX) maxX = x; if (y > maxY) maxY = y;
      }
      const n = cells.length;
      const cx = (sx / n + .5) * ppt, cy = (sy / n + .5) * ppt;
      const rx = Math.max(ppt * .85, (maxX - minX + 1.4) * ppt * .48);
      const ry = Math.max(ppt * .62, (maxY - minY + 1.2) * ppt * .4);
      g.fillStyle = 'rgba(6,10,8,.42)';
      g.beginPath(); g.ellipse(cx + ppt * .22, cy + ppt * .28, rx, ry * .7, -.18, 0, TAU); g.fill();
      g.fillStyle = mode === 'world' ? 'rgba(24,52,38,.78)' : 'rgba(20,46,34,.7)';
      g.beginPath(); g.ellipse(cx - ppt * .05, cy - ppt * .08, rx * .9, ry * .64, -.12, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(176,168,112,.32)';
      g.lineWidth = Math.max(.5, ppt * .035);
      g.beginPath();
      g.ellipse(cx - ppt * .08, cy - ppt * .12, rx * .62, ry * .36, -.45, Math.PI * 1.15, Math.PI * 1.9);
      g.stroke();
      yield ATLAS_FLUSH;
    }
  }

  *paintFieldFurrows(g, ppt, mode) {
    if (mode === 'world') return;
    const clusters = this.collectClusters((t) => t && (t.terrain === 'plain' || t.terrain === 'steppe'));
    g.strokeStyle = 'rgba(92,74,36,.28)';
    g.lineWidth = Math.max(.35, ppt * .011);
    g.lineCap = 'round';
    let drawn = 0;
    for (const cells of clusters) {
      if (cells.length < 8 || drawn > 36) continue;
      let minX = 99, minY = 99, maxX = 0, maxY = 0;
      for (const [x, y] of cells) {
        if (x < minX) minX = x; if (y < minY) minY = y;
        if (x > maxX) maxX = x; if (y > maxY) maxY = y;
      }
      const lines = Math.min(5, Math.max(1, Math.floor((maxY - minY + 1) / 2) || 1));
      for (let i = 0; i < lines; i++) {
        const y = (minY + 0.6 + i * ((maxY - minY) / lines)) * ppt;
        const drift = (variation(minX, i + 3) - .5) * ppt * .8;
        g.beginPath();
        g.moveTo(minX * ppt, y);
        g.quadraticCurveTo(((minX + maxX) / 2) * ppt, y + drift, (maxX + 1) * ppt, y + drift * .3);
        g.stroke();
        drawn++;
      }
      yield ATLAS_FLUSH;
    }
  }

  // Carved valley: dark bed, water, northwest lip. Gameplay centerline is unchanged.
  *paintRiverBed(g, ppt, mode) {
    const pts = this.riverPoints;
    if (!pts || pts.length < 2) return;
    const stroke = (width, color, dx, dy) => {
      g.strokeStyle = color;
      g.lineWidth = Math.max(1, ppt * width);
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.beginPath();
      let open = false;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        if (b.y - a.y > 3) { g.stroke(); g.beginPath(); open = false; continue; }
        const ax = (a.x + .5) * ppt + dx, ay = (a.y + .5) * ppt + dy;
        const bx = (b.x + .5) * ppt + dx, by = (b.y + .5) * ppt + dy;
        const wobble = (variation(Math.round(a.x), a.y) - .5) * ppt * .16;
        if (!open) { g.moveTo(ax, ay); open = true; }
        g.bezierCurveTo(ax + wobble, (ay + by) / 2, bx - wobble, (ay + by) / 2, bx, by);
      }
      g.stroke();
    };
    stroke(.62, 'rgba(6,10,12,.55)', ppt * .12, ppt * .14);
    stroke(.4, '#547166', -ppt * .035, -ppt * .03);
    stroke(.3, '#1c3336', 0, 0);
    stroke(.22, COLORS.water, 0, 0);
    stroke(.095, '#5d8783', -ppt * .025, -ppt * .03);
    stroke(.07, 'rgba(154,176,164,.7)', -ppt * .05, -ppt * .06);
    yield ATLAS_FLUSH;
    if (mode !== 'near') return;
    for (let i = 1; i < pts.length; i += 2) {
      const p = pts[i];
      const x = (p.x + .5) * ppt, y = (p.y + .5) * ppt;
      g.lineWidth = ppt * .012; g.strokeStyle = 'rgba(204,222,191,.38)';
      path(g, [[x - ppt * .075, y], [x - ppt * .03, y - ppt * .055], [x + ppt * .025, y - ppt * .07]]); g.stroke();
      g.strokeStyle = 'rgba(145,158,103,.62)';
      for (const side of [-1, 1]) for (let reed = 0; reed < 3; reed++) {
        const rx = x + side * ppt * (.22 + reed * .035), ry = y + reed * ppt * .08;
        path(g, [[rx, ry], [rx - ppt * .025, ry - ppt * .09]]); g.stroke();
      }
    }
    yield ATLAS_FLUSH;
  }

  *paintTransport(g, ppt, mode) {
    const segments = this.transportSegments || roadSegments(this.state.world);
    g.lineCap = 'round'; g.lineJoin = 'round'; g.setLineDash([]);
    for (const [width, color, offset] of [[.22, 'rgba(10,16,12,.5)', .055], [.15, '#625239', 0], [.085, '#bc9d65', 0], [.022, '#e0c893', -.025]]) {
      g.beginPath();
      for (const [ax, ay, bx, by] of segments) {
        const bend = (variation(Math.floor(ax), Math.floor(ay)) - .5) * .12;
        g.moveTo((ax + offset) * ppt, (ay + offset) * ppt);
        g.quadraticCurveTo(((ax + bx) / 2 + bend + offset) * ppt, ((ay + by) / 2 - bend * .4 + offset) * ppt, (bx + offset) * ppt, (by + offset) * ppt);
      }
      g.lineWidth = Math.max(.5, width * ppt); g.strokeStyle = color; g.stroke();
      yield ATLAS_FLUSH;
    }
    for (const bridge of this.transportCrossings || []) {
      g.save(); g.translate(bridge.x * ppt, bridge.y * ppt); g.rotate(bridge.angle);
      g.fillStyle = '#252e28'; g.fillRect(-ppt * .3, -ppt * .065, ppt * .63, ppt * .23);
      g.fillStyle = '#c3b38b'; g.fillRect(-ppt * .31, -ppt * .1, ppt * .62, ppt * .15);
      g.strokeStyle = '#eee0ba'; g.lineWidth = Math.max(.6, ppt * .018);
      path(g, [[-ppt * .31, -ppt * .1], [ppt * .31, -ppt * .1]]); g.stroke();
      if (mode === 'near') {
        g.strokeStyle = '#766a50'; g.lineWidth = ppt * .012;
        for (let k = -3; k <= 3; k++) { path(g, [[k * ppt * .08, -ppt * .075], [k * ppt * .08, ppt * .035]]); g.stroke(); }
      }
      g.restore();
    }
    yield ATLAS_FLUSH;
  }

  *paintSiteGround(g, ppt, mode) {
    if (mode === 'world') return;
    let count = 0;
    for (const tile of this.state.world.tiles) {
      if (!tile.poi) continue;
      const type = tile.poi.type, x = (tile.x + .5) * ppt, y = (tile.y + .5) * ppt;
      g.save(); g.translate(x, y);
      if (type === 'quarry' || type === 'iron') {
        // Benches cut into the southeast face; the northwest rim catches light.
        for (let bench = 0; bench < 3; bench++) {
          g.strokeStyle = bench % 2 ? '#c0b59a' : '#343b32'; g.lineWidth = ppt * .035;
          g.beginPath(); g.ellipse(ppt * .08, ppt * .1, ppt * (.46 - bench * .09), ppt * (.27 - bench * .055), -.2, .15, Math.PI * 1.87); g.stroke();
        }
      } else if (type === 'pasture') {
        g.fillStyle = 'rgba(156,161,99,.3)';
        path(g, [[-ppt * .5, 0], [-ppt * .15, -ppt * .24], [ppt * .5, ppt * .08], [ppt * .1, ppt * .4]], true); g.fill();
        g.strokeStyle = '#60734b'; g.lineWidth = ppt * .018;
        for (let f = 0; f < 3; f++) { path(g, [[-ppt * .4, f * ppt * .07], [ppt * .25, ppt * (.22 + f * .04)]]); g.stroke(); }
      } else if (type === 'caravanserai' || type === 'watchtower' || type === 'ruins') {
        g.fillStyle = 'rgba(160,143,94,.3)';
        g.beginPath(); g.ellipse(0, ppt * .12, ppt * .48, ppt * .27, -.15, 0, TAU); g.fill();
      }
      g.restore();
      if (++count % 16 === 0) yield ATLAS_FLUSH;
    }
  }

  tileToScreen(x, y) {
    return { x: this.width / 2 + (x + .5 - this.center.x) * TILE * this.zoom, y: this.height / 2 + (y + .5 - this.center.y) * TILE * this.zoom };
  }

  screenToTile(x, y) {
    const p = worldAtScreen({ x, y }, this.getView());
    return this.tile(Math.floor(p.x), Math.floor(p.y));
  }

  select(x, y, { notify = true, focus = false } = {}) {
    const tile = x == null || y == null ? null : this.tile(Math.floor(x), Math.floor(y));
    this.selected = tile ? { x: tile.x, y: tile.y } : null;
    if (focus && tile) this.focus(tile.x, tile.y);
    this.updateAccessibleLabel();
    this.invalidate();
    if (notify) this.options.onSelect?.(tile);
    return tile;
  }

  focus(x, y) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    this.center = { x: x + .5, y: y + .5 };
    this.clampView();
    this.invalidate();
  }

  setZoom(level) {
    const levels = { near: 1.22, region: .52, world: this.minZoom };
    const next = typeof level === 'string' ? levels[level] : level;
    if (!Number.isFinite(next)) return;
    this.zoom = clamp(next, this.minZoom, MAX_ZOOM);
    if (level === 'world' && this.state) this.center = { x: this.state.world.size / 2, y: this.state.world.size / 2 };
    this.clampView();
    this.invalidate();
  }

  zoomBy(factor, point = { x: this.width / 2, y: this.height / 2 }) {
    if (!Number.isFinite(factor) || factor <= 0) return;
    const next = zoomAtPoint(this.getView(), clamp(this.zoom * factor, this.minZoom, MAX_ZOOM), point);
    this.zoom = next.zoom;
    this.center = next.center;
    this.clampView();
    this.invalidate();
  }

  clampView() {
    const size = this.state?.world.size || 49;
    this.zoom = clamp(this.zoom, this.minZoom, MAX_ZOOM);
    for (const [key, pixels] of [['x', this.width], ['y', this.height]]) {
      const half = pixels / (2 * TILE * this.zoom);
      // At world view center the complete map; at close view allow a modest margin.
      this.center[key] = half >= size / 2 ? size / 2 : clamp(this.center[key], half - .8, size - half + .8);
    }
  }

  resize() {
    if (this.disposed) return;
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;
    this.width = rect.width;
    this.height = rect.height;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.round(this.width * this.dpr);
    const height = Math.round(this.height * this.dpr);
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    this.clampView();
    this.invalidate();
  }

  localPoint(event) {
    const rect = this.canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  inMinimap(p) {
    const r = this.minimapRect;
    return r && p.x >= r.x && p.x <= r.x + r.size && p.y >= r.y && p.y <= r.y + r.size;
  }

  minimapFocus(p) {
    const r = this.minimapRect;
    if (!r || !this.state) return;
    this.center = { x: clamp((p.x - r.x) / r.size, 0, 1) * this.state.world.size, y: clamp((p.y - r.y) / r.size, 0, 1) * this.state.world.size };
    this.clampView();
    this.invalidate();
  }

  pointerDown(event) {
    if (event.button !== 0 && event.pointerType !== 'touch') return;
    event.preventDefault();
    const p = this.localPoint(event);
    this.canvas.focus({ preventScroll: true });
    try { this.canvas.setPointerCapture(event.pointerId); } catch { /* Detached canvas. */ }
    this.pointers.set(event.pointerId, p);
    this.setHover(null);
    if (this.pointers.size === 1) {
      this.gesture = { start: p, previous: p, center: { ...this.center }, moved: false, blocked: false, minimap: this.inMinimap(p) };
      if (this.gesture.minimap) this.minimapFocus(p);
    } else {
      this.gesture.blocked = true;
      this.gesture.moved = true;
      this.gesture.minimap = false;
      this.beginPinch();
    }
    this.canvas.style.cursor = 'grabbing';
  }

  beginPinch() {
    const [a, b] = [...this.pointers.values()];
    if (!a || !b) return;
    const middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    this.pinch = { distance: Math.max(1, pointDistance(a, b)), zoom: this.zoom, anchor: worldAtScreen(middle, this.getView()) };
  }

  pointerMove(event) {
    const p = this.localPoint(event);
    if (!this.pointers.has(event.pointerId)) {
      if (event.pointerType !== 'touch' && !this.pointers.size) this.setHover(this.inMinimap(p) ? null : this.screenToTile(p.x, p.y), p);
      return;
    }
    event.preventDefault();
    this.pointers.set(event.pointerId, p);
    if (this.pointers.size >= 2) {
      const [a, b] = [...this.pointers.values()];
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      if (!this.pinch) this.beginPinch();
      this.zoom = clamp(this.pinch.zoom * pointDistance(a, b) / this.pinch.distance, this.minZoom, MAX_ZOOM);
      this.center = { x: this.pinch.anchor.x - (mid.x - this.width / 2) / (TILE * this.zoom), y: this.pinch.anchor.y - (mid.y - this.height / 2) / (TILE * this.zoom) };
    } else if (this.gesture) {
      if (this.gesture.minimap) { this.minimapFocus(p); return; }
      if (pointDistance(p, this.gesture.start) > 6) this.gesture.moved = true;
      if (!this.gesture.moved) return;
      this.center = { x: this.gesture.center.x - (p.x - this.gesture.start.x) / (TILE * this.zoom), y: this.gesture.center.y - (p.y - this.gesture.start.y) / (TILE * this.zoom) };
    }
    this.clampView();
    this.invalidate();
  }

  pointerEnd(event, cancelled) {
    if (!this.pointers.has(event.pointerId)) return;
    const point = this.localPoint(event);
    const shouldSelect = !cancelled && this.pointers.size === 1 && this.gesture && !this.gesture.moved && !this.gesture.blocked && !this.gesture.minimap && pointDistance(point, this.gesture.start) <= 6;
    this.pointers.delete(event.pointerId);
    try { if (this.canvas.hasPointerCapture(event.pointerId)) this.canvas.releasePointerCapture(event.pointerId); } catch { /* Capture already released. */ }
    if (this.pointers.size === 1) {
      const remaining = [...this.pointers.values()][0];
      this.gesture = { start: remaining, previous: remaining, center: { ...this.center }, moved: false, blocked: true, minimap: false };
      this.pinch = null;
    } else if (this.pointers.size >= 2) this.beginPinch();
    else {
      this.gesture = null;
      this.pinch = null;
      this.canvas.style.cursor = 'grab';
    }
    if (shouldSelect) {
      const tile = this.screenToTile(point.x, point.y);
      this.select(tile?.x ?? null, tile?.y ?? null);
    }
  }

  cancelGesture() {
    const ids = [...this.pointers.keys()];
    this.pointers.clear();
    this.gesture = null;
    this.pinch = null;
    for (const id of ids) { try { this.canvas.releasePointerCapture(id); } catch { /* Nothing captured. */ } }
    this.canvas.style.cursor = 'grab';
  }

  wheel(event) {
    event.preventDefault();
    const multiplier = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? this.height : 1;
    this.zoomBy(Math.exp(-clamp(event.deltaY * multiplier, -200, 200) * .0022), this.localPoint(event));
  }

  keyDown(event) {
    const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (arrows[event.key]) {
      event.preventDefault();
      const [dx, dy] = arrows[event.key];
      const current = this.selected || { x: Math.floor(this.center.x), y: Math.floor(this.center.y) };
      const size = this.state?.world.size || 49;
      const x = clamp(current.x + dx * (event.shiftKey ? 5 : 1), 0, size - 1);
      const y = clamp(current.y + dy * (event.shiftKey ? 5 : 1), 0, size - 1);
      this.select(x, y);
      const p = this.tileToScreen(x, y);
      if (p.x < 44 || p.x > this.width - 44 || p.y < 44 || p.y > this.height - 44) this.focus(x, y);
    } else if (event.key === 'Escape') { event.preventDefault(); this.select(null, null); }
    else if (event.key === '+' || event.key === '=' || event.key === 'PageUp') { event.preventDefault(); this.zoomBy(1.3); }
    else if (event.key === '-' || event.key === '_' || event.key === 'PageDown') { event.preventDefault(); this.zoomBy(1 / 1.3); }
    else if (event.key === 'Home') {
      event.preventDefault();
      const home = this.state?.settlements.find((s) => s.ownerId === this.state.playerId);
      if (home) this.select(home.x, home.y, { focus: true });
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.select(this.selected?.x ?? Math.floor(this.center.x), this.selected?.y ?? Math.floor(this.center.y));
    }
  }

  setHover(tile, point) {
    if (sameTile(this.hover, tile)) return;
    this.hover = tile ? { x: tile.x, y: tile.y } : null;
    this.options.onHover?.(tile, point || null);
    this.invalidate();
  }

  updateAccessibleLabel() {
    const tile = this.selected && this.tile(this.selected.x, this.selected.y);
    const settlement = tile && this.settlements?.get(`${tile.x},${tile.y}`);
    const current = tile ? `Seçili: ${settlement?.name || POIS[tile.poi?.type]?.label || TERRAINS[tile.terrain]?.label || 'Arazi'}, ${tile.x}, ${tile.y}. ` : '';
    this.canvas.setAttribute('aria-label', `HANEDANIAN haritası. ${current}Ok tuşlarıyla karo seçin; artı ve eksi ile yakınlaşın; Home ile başkente dönün; Escape ile seçimi kaldırın.`);
  }

  invalidate() {
    if (this.frame !== null || this.disposed || document.hidden) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = null;
      if (!this.disposed) this.draw();
    });
  }

  // Overridable so a PixiJS-backed subclass (map-pixi.js) can leave the
  // canvas transparent instead of opaque-filling it -- a WebGL terrain
  // canvas is stacked underneath and must show through.
  clearCanvas(ctx) {
    ctx.setTransform(this.dpr || 1, 0, 0, this.dpr || 1, 0, 0);
    ctx.fillStyle = COLORS.paper;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  // Overridable so a PixiJS-backed subclass can render the same cached
  // terrain bitmap as a GPU sprite instead of a 2D drawImage blit. `cache`
  // is whatever ensureTerrainCache() returned (a finished atlas, an
  // in-progress one, or the coarse per-tile preview) -- same bitmap either
  // renderer would draw, just a different destination.
  paintTerrainLayer(ctx, cache, ox, oy, scale) {
    if (!cache) return;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = this.mode === 'near' ? 'high' : 'medium';
    ctx.drawImage(cache, ox, oy, this.state.world.size * scale, this.state.world.size * scale);
  }

  draw() {
    const started = performance.now();
    const ctx = this.ctx;
    this.clearCanvas(ctx);
    if (!this.state) return;
    this.drawnTiles = 0;
    const scale = TILE * this.zoom;
    const ox = this.width / 2 - this.center.x * scale;
    const oy = this.height / 2 - this.center.y * scale;
    const bounds = visibleTileBounds(this.getView(), this.state.world.size);
    ctx.save();
    ctx.beginPath();
    ctx.rect(ox, oy, this.state.world.size * scale, this.state.world.size * scale);
    ctx.clip();
    const cache = this.ensureTerrainCache();
    this.paintTerrainLayer(ctx, cache, ox, oy, scale);
    const drawingAtlas = cache && cache === this.atlasPreview;
    this.drawnTiles = (bounds.maxX - bounds.minX + 1) * (bounds.maxY - bounds.minY + 1);
    const grain = this.ensureGrain();
    if (grain) {
      ctx.save();
      ctx.globalAlpha = .16;
      ctx.fillStyle = grain;
      ctx.fillRect(ox, oy, this.state.world.size * scale, this.state.world.size * scale);
      ctx.restore();
    }
    this.drawConnections(bounds, ox, oy, scale);
    const layers = this.layers || DEFAULT_LAYERS;
    if (layers.borders) this.drawOverlay(bounds, ox, oy, scale);
    else if (this.mode !== 'near') this.drawInfluence(scale);
    if (drawingAtlas) this.drawAtlasNotice();
    if (layers.regions) this.drawRegionGrid(ox, oy, scale);
    if (layers.range && this.guide) this.drawGuideArea(bounds, ox, oy, scale);
    this.drawHighlights(scale);
    for (let y = bounds.minY; y <= bounds.maxY; y++) for (let x = bounds.minX; x <= bounds.maxX; x++) {
      const tile = this.tile(x, y);
      if (tile?.poi && !this.settlements.has(`${x},${y}`)) this.drawPoi(tile, scale);
    }
    this.drawZoomLabels(bounds, scale);
    if (layers.regions) this.drawRegionLabels(ox, oy, scale);
    this.drawSettlements(scale);
    if (layers.discovery && this.mode !== 'world') this.drawIntelBadges(scale);
    if (layers.relations && this.mode !== 'near') this.drawRelations(scale);
    if (layers.trade) this.drawTrade(scale);
    if (layers.resources && this.mode === 'near') this.drawResourceBias(scale);
    if (layers.range && this.guide) this.drawGuideRoute(scale);
    this.drawArmies(scale);
    if (layers.threats) this.drawThreats(scale);
    this.drawMarkers(scale);
    ctx.restore();
    ctx.strokeStyle = '#c4b896';
    ctx.lineWidth = 1;
    ctx.strokeRect(ox, oy, this.state.world.size * scale, this.state.world.size * scale);
    this.drawCompass();
    this.drawScale(scale);
    this.drawMinimap();
    this.lastRenderMs = Math.round((performance.now() - started) * 100) / 100;
    this.canvas.dataset.drawnTiles = String(this.drawnTiles);
    this.canvas.dataset.renderMs = String(this.lastRenderMs);
    this.canvas.dataset.mapMode = this.mode;
    this.canvas.dataset.atlas = this.terrainCaches.has(this.mode) ? 'ready' : 'building';
    this.canvas.dataset.zoom = this.zoom.toFixed(3);
    this.canvas.dataset.center = `${this.center.x.toFixed(3)},${this.center.y.toFixed(3)}`;
    this.options.onViewChange?.(this.getView());
  }

  drawConnections(bounds, ox, oy, scale) {
    // Finished atlases already contain transport. The first soft preview gets
    // one inexpensive line per visible segment until that atlas is ready.
    if (this.terrainCaches?.size) return;
    const ctx = this.ctx;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash([]);
    ctx.strokeStyle = COLORS.road; ctx.lineWidth = Math.max(1, scale * .09);
    ctx.beginPath();
    for (const [ax, ay, bx, by] of this.transportSegments || []) {
      if (Math.max(ax, bx) < bounds.minX || Math.min(ax, bx) > bounds.maxX + 1 || Math.max(ay, by) < bounds.minY || Math.min(ay, by) > bounds.maxY + 1) continue;
      ctx.moveTo(ox + ax * scale, oy + ay * scale); ctx.lineTo(ox + bx * scale, oy + by * scale);
    }
    ctx.stroke();
    ctx.strokeStyle = COLORS.waterLight; ctx.lineWidth = Math.max(1, scale * .1);
    ctx.beginPath();
    for (let i = 1; i < (this.riverPoints?.length || 0); i++) {
      const a = this.riverPoints[i - 1], b = this.riverPoints[i];
      if (b.y - a.y > 3) continue;
      ctx.moveTo(ox + (a.x + .5) * scale, oy + (a.y + .5) * scale);
      ctx.lineTo(ox + (b.x + .5) * scale, oy + (b.y + .5) * scale);
    }
    ctx.stroke();
  }

  // Light overlay: ownership borders, the selected settlement's area and
  // zoom-dependent labels. It is plain vector drawing over the finished terrain
  // bitmap. Territory is recomputed only when settlements change, and nothing
  // here touches, invalidates or rebuilds a terrain atlas.
  setOverlay(on) {
    this.setLayers({ borders: !!on });
  }

  get overlayOn() { return (this.layers || DEFAULT_LAYERS).borders; }
  set overlayOn(on) { this.layers = { ...(this.layers || DEFAULT_LAYERS), borders: !!on }; }

  /** Turn map layers on or off; unknown keys are ignored. Never touches the atlas. */
  setLayers(update = {}) {
    const next = { ...(this.layers || DEFAULT_LAYERS) };
    for (const key of MAP_LAYERS) if (key in update) next[key] = !!update[key];
    this.layers = next;
    this.invalidate();
  }

  /**
   * The decision guide for the selected tile: expansion range and valid sites
   * around the acting settlement, claim range, and the route to the target.
   */
  setGuide(guide) {
    this.guide = guide || null;
    this.invalidate();
  }

  regionEdges() {
    const size = this.state.world.size, edges = [];
    for (let i = 1; i < size; i++) if (regionOf(this.state, { x: i, y: 0 }) !== regionOf(this.state, { x: i - 1, y: 0 })) edges.push(i);
    return edges;
  }

  drawRegionGrid(ox, oy, scale) {
    const ctx = this.ctx, size = this.state.world.size, span = size * scale;
    const selectedRegion = this.selected ? regionOf(this.state, this.selected) : -1;
    ctx.save();
    ctx.setLineDash([scale > 30 ? 10 : 6, scale > 30 ? 8 : 5]);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = 'rgba(243,234,212,.42)';
    ctx.beginPath();
    for (const e of this.regionEdges()) {
      ctx.moveTo(ox + e * scale, oy); ctx.lineTo(ox + e * scale, oy + span);
      ctx.moveTo(ox, oy + e * scale); ctx.lineTo(ox + span, oy + e * scale);
    }
    ctx.stroke();
    if (selectedRegion >= 0) {
      // Outline the region the selected tile belongs to, so its campaign role is legible.
      const edges = [0, ...this.regionEdges(), size];
      const col = selectedRegion % 3, row = Math.floor(selectedRegion / 3);
      ctx.setLineDash([]);
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(227,192,110,.75)';
      ctx.strokeRect(ox + edges[col] * scale + 1, oy + edges[row] * scale + 1, (edges[col + 1] - edges[col]) * scale - 2, (edges[row + 1] - edges[row]) * scale - 2);
    }
    ctx.restore();
  }

  drawRegionLabels(ox, oy, scale) {
    if (this.mode === 'near' || this.width < 300) return;
    const ctx = this.ctx, size = this.state.world.size;
    const edges = [0, ...this.regionEdges(), size];
    ctx.save();
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    REGION_NAMES.forEach((name, id) => {
      const col = id % 3, row = Math.floor(id / 3);
      // Keep labels clear of the map toolbar along the top edge of the canvas.
      const x = Math.max(8, ox + edges[col] * scale + 6), y = Math.max(row === 0 ? 62 : 8, oy + edges[row] * scale + 6);
      if (x > this.width || y > this.height || x + 60 < 0 || y + 30 < 0) return;
      const presence = this.presence[id];
      const title = name.toLocaleUpperCase('tr');
      const sub = presence && (presence.towns || presence.points)
        ? `${presence.towns ? `${presence.towns} yurt` : ''}${presence.towns && presence.points ? ' · ' : ''}${presence.points ? `${presence.points} nokta` : ''}${presence.developed ? ' · gelişmiş' : ''}`
        : '';
      ctx.font = '700 10px ui-sans-serif, system-ui, sans-serif';
      const w = Math.max(ctx.measureText(title).width, sub ? ctx.measureText(sub).width : 0) + 10;
      ctx.fillStyle = 'rgba(17,28,23,.72)';
      ctx.fillRect(x, y, w, sub ? 29 : 16);
      if (presence?.developed) { ctx.fillStyle = '#e3c06e'; ctx.fillRect(x, y, 2, sub ? 29 : 16); }
      ctx.fillStyle = 'rgba(243,234,212,.9)';
      ctx.fillText(title, x + 5, y + 3);
      if (sub) {
        ctx.font = '600 10px ui-sans-serif, system-ui, sans-serif';
        ctx.fillStyle = presence.developed ? '#e3c06e' : '#c8d3b4';
        ctx.fillText(sub, x + 5, y + 16);
      }
    });
    ctx.restore();
  }

  drawGuideArea(bounds, ox, oy, scale) {
    const guide = this.guide, ctx = this.ctx, size = this.state.world.size;
    if (!guide?.from) return;
    ctx.save();
    if (guide.sites) {
      // Solid fill at world/region zoom (a gap would read as a grid); tile gaps only up close.
      const gap = this.mode === 'near' ? 1 : 0;
      ctx.fillStyle = this.mode === 'near' ? 'rgba(159,190,120,.2)' : 'rgba(159,190,120,.16)';
      for (let y = bounds.minY; y <= bounds.maxY; y++) for (let x = bounds.minX; x <= bounds.maxX; x++)
        if (guide.sites[y * size + x]) ctx.fillRect(ox + x * scale + gap, oy + y * scale + gap, scale - gap * 2, scale - gap * 2);
    }
    const c = this.tileToScreen(guide.from.x, guide.from.y);
    const ring = (radius, color, dash, width) => {
      ctx.setLineDash(dash); ctx.lineWidth = width; ctx.strokeStyle = color;
      ctx.beginPath(); ctx.arc(c.x, c.y, radius * scale, 0, TAU); ctx.stroke();
    };
    if (guide.range) { ring(guide.range, 'rgba(17,28,23,.5)', [], 4); ring(guide.range, '#9fbe78', [8, 6], 2); }
    if (guide.claimRange) ring(guide.claimRange, 'rgba(227,192,110,.8)', [2, 5], 1.6);
    ctx.restore();
  }

  drawGuideRoute(scale) {
    const guide = this.guide, ctx = this.ctx;
    if (!guide?.from || !guide.target || !guide.route) return;
    const a = this.tileToScreen(guide.from.x, guide.from.y), b = this.tileToScreen(guide.target.x, guide.target.y);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.setLineDash([]); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(17,28,23,.55)';
    path(ctx, [[a.x, a.y], [b.x, b.y]]); ctx.stroke();
    const route = guide.logistics?.tiles;
    ctx.lineWidth = 2.2;
    if (route?.length > 1) {
      // Travel uses a straight sampled corridor, not a pathfinder. Project the
      // observed tiles onto that corridor rather than inventing a zigzag path.
      const dx = guide.target.x-guide.from.x, dy = guide.target.y-guide.from.y;
      const denominator = dx*dx+dy*dy || 1;
      const project = tile => {
        const t = clamp(((tile.x-guide.from.x)*dx+(tile.y-guide.from.y)*dy)/denominator,0,1);
        return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
      };
      for (let i = 1; i < route.length; i++) {
        const from = route[i - 1], to = route[i];
        const start = project(from), end = project(to);
        const observed = from.visible && to.visible;
        ctx.setLineDash(observed ? [] : [3, 6]);
        ctx.strokeStyle = observed ? '#f3ead4' : '#b3ae95';
        path(ctx,[[start.x,start.y],[end.x,end.y]]); ctx.stroke();
      }
    } else {
      ctx.setLineDash([7, 5]); ctx.strokeStyle = '#f3ead4';
      path(ctx, [[a.x, a.y], [b.x, b.y]]); ctx.stroke();
    }
    ctx.setLineDash([]); ctx.strokeStyle = '#f3ead4'; ctx.lineWidth = 1.8;
    const r = clamp(scale * .45, 8, 30);
    for (const side of [-1,1]) {
      path(ctx,[[b.x+side*r,b.y-6],[b.x+side*r,b.y+6]]); ctx.stroke();
      path(ctx,[[b.x-6,b.y+side*r],[b.x+6,b.y+side*r]]); ctx.stroke();
    }
    ctx.restore();
    if (this.mode !== 'world' && this.width > 430)
      this.label(`Gözcü ${guide.route.label}`, (a.x + b.x) / 2, (a.y + b.y) / 2 - 4, false, 150);
  }

  drawTrade(scale) {
    const origin = this.state.settlements.find((t) => t.ownerId === this.state.playerId && (this.guide?.from ? t.x === this.guide.from.x && t.y === this.guide.from.y : true))
      || this.state.settlements.find((t) => t.ownerId === this.state.playerId);
    if (!origin) return;
    const ctx = this.ctx;
    this.cachedTradeLinks ||= new Map();
    if (!this.cachedTradeLinks.has(origin.id)) this.cachedTradeLinks.set(origin.id, tradeLinks(this.state, origin));
    for (const link of this.cachedTradeLinks.get(origin.id)) {
      const a = this.tileToScreen(origin.x, origin.y);
      const b = this.tileToScreen(link.x, link.y);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(17,28,23,.45)'; ctx.lineWidth = Math.max(3, Math.min(5, scale * 0.08));
      path(ctx, [[a.x, a.y], [b.x, b.y]]); ctx.stroke();
      ctx.setLineDash([2, 6]); ctx.strokeStyle = '#e0b15a'; ctx.lineWidth = Math.max(1.2, Math.min(2.2, scale * 0.04));
      path(ctx, [[a.x, a.y], [b.x, b.y]]); ctx.stroke();
      ctx.restore();
      if (this.mode === 'near' && this.width > 430)
        this.label(`${Math.round(link.minutes)} dk`, (a.x + b.x) / 2, (a.y + b.y) / 2 - 8, false, 72);
    }
  }

  drawRelations(scale) {
    const ctx = this.ctx;
    for (const mark of this.cachedRelations || relationMarks(this.state)) {
      const p = this.tileToScreen(mark.x, mark.y);
      if (p.x < -20 || p.y < -20 || p.x > this.width + 20 || p.y > this.height + 20) continue;
      const color = mark.vasal ? '#9fbe78' : mark.truce ? '#e0b15a' : mark.score < 0 ? '#e0654a' : '#f3ead4';
      ctx.save();
      ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(10, scale * 0.55), 0, TAU);
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
      if (this.mode === 'world' && this.width > 430 && (mark.vasal || mark.truce || mark.score !== 0))
        this.label(`${mark.vasal ? 'bağlı' : mark.truce ? 'ateşkes' : mark.score > 0 ? `+${mark.score}` : String(mark.score)}`, p.x, p.y - Math.max(10, scale * 0.55) - 10, true, 88);
    }
  }

  drawResourceBias(scale) {
    if (!this.selected || this.width <= 430) return;
    const tile = this.tile(this.selected.x, this.selected.y);
    const terrain = TERRAINS[tile?.terrain];
    if (!terrain) return;
    const p = this.tileToScreen(this.selected.x, this.selected.y);
    const keys = Object.keys(RESOURCES);
    const ctx = this.ctx;
    keys.forEach((key, i) => {
      const h = Math.max(2, terrain.rates[i] * Math.min(18, scale * 0.22));
      const x = p.x - 10 + i * 7;
      ctx.fillStyle = '#1c2a22';
      ctx.fillRect(x, p.y + 8, 4, 16);
      ctx.fillStyle = '#e7c56a';
      ctx.fillRect(x, p.y + 24 - h, 4, h);
    });
  }

  drawIntelBadges(scale) {
    const ctx = this.ctx, intel = this.state.intel || {};
    for (const town of this.state.settlements) {
      if (town.ownerId === this.state.playerId) continue;
      const p = this.tileToScreen(town.x, town.y);
      if (p.x < -30 || p.y < -30 || p.x > this.width + 30 || p.y > this.height + 30) continue;
      const known = intel[`${town.x},${town.y}`];
      const fresh = known && this.state.time - known.time <= 360;
      const r = clamp(scale * .34, 5, 22);
      const x = p.x + r + 3, y = p.y - r - 1;
      ctx.save();
      ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU);
      ctx.fillStyle = fresh ? '#9fbe78' : known ? '#d6a24a' : '#5c5c4c';
      ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#f3ead4'; ctx.stroke();
      ctx.fillStyle = '#111c17'; ctx.font = '800 9px ui-sans-serif, system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(fresh ? '✓' : known ? '~' : '?', x, y + .5);
      ctx.restore();
    }
  }

  drawThreats(scale) {
    const ctx = this.ctx;
    const minutes = (m) => (m >= 60 ? `${Math.floor(m / 60)} sa ${Math.round(m % 60)} dk` : `${Math.max(1, Math.ceil(m))} dk`);
    // Your own campaigns: where each is going and when it arrives.
    for (const army of this.visibleArmies || []) {
      if (army.ownerId !== this.state.playerId) continue;
      const to = this.tileToScreen(army.to.x, army.to.y);
      if (to.x < -40 || to.y < -40 || to.x > this.width + 40 || to.y > this.height + 40) continue;
      ctx.save();
      ctx.strokeStyle = this.factionColor(army.ownerId); ctx.lineWidth = 2; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.arc(to.x, to.y, Math.max(7, scale * .38), 0, TAU); ctx.stroke();
      ctx.restore();
      if (this.mode !== 'world') {
        const mission = army.returning ? 'Dönüş' : army.rebind ? 'Bağlantı kuryesi' : ({ scout: 'Keşif', expand: 'Kafile', attack: 'Sefer', trade: 'Kervan', claim: 'Bağlama' }[army.mission] || 'Sefer');
        this.label(`${mission} · ${minutes(army.arriveAt - this.state.time)}`, to.x, to.y + Math.max(7, scale * .38) + 14, true, 140);
      }
    }
    // Hostile campaigns you can see coming at your towns and points.
    for (const threat of this.threats || []) {
      const from = this.tileToScreen(threat.position.x, threat.position.y);
      const to = this.tileToScreen(threat.target.x, threat.target.y);
      const r = Math.max(12, scale * .72);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(17,28,23,.6)'; ctx.lineWidth = 5; path(ctx, [[from.x, from.y], [to.x, to.y]]); ctx.stroke();
      ctx.strokeStyle = THREAT; ctx.lineWidth = 2.4; path(ctx, [[from.x, from.y], [to.x, to.y]]); ctx.stroke();
      ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(to.x, to.y, r, 0, TAU); ctx.stroke();
      ctx.restore();
      const text = `⚠ ${threat.mission === 'claim' ? 'Bağlama' : 'Saldırı'} · ${minutes(threat.minutes)}`;
      const ctx2 = this.ctx;
      ctx2.save();
      ctx2.font = '800 11px ui-sans-serif, system-ui, sans-serif';
      const w = ctx2.measureText(text).width + 12;
      ctx2.fillStyle = THREAT; ctx2.fillRect(to.x - w / 2, to.y - r - 22, w, 17);
      ctx2.fillStyle = '#fff5ea'; ctx2.textAlign = 'center'; ctx2.textBaseline = 'middle';
      ctx2.fillText(text, to.x, to.y - r - 13.5);
      ctx2.restore();
    }
  }

  territory() {
    const settlements = this.state.settlements || [], size = this.state.world.size;
    const key = `${size}|${settlements.map((t) => `${t.id}:${t.ownerId}:${t.x}:${t.y}:${this.isCapital(t) ? 1 : 0}`).join('|')}`;
    if (this.territoryKey === key) return this.territoryGrid;
    const grid = new Int16Array(size * size).fill(-1), best = new Float32Array(size * size).fill(Infinity);
    settlements.forEach((town, index) => {
      const r = this.isCapital(town) ? 2.5 : 2;
      for (let y = Math.max(0, Math.floor(town.y - r)); y <= Math.min(size - 1, Math.ceil(town.y + r)); y++)
        for (let x = Math.max(0, Math.floor(town.x - r)); x <= Math.min(size - 1, Math.ceil(town.x + r)); x++) {
          const d = Math.hypot(x - town.x, y - town.y), i = y * size + x;
          if (d <= r && d < best[i]) { best[i] = d; grid[i] = index; }
        }
    });
    this.territoryKey = key;
    this.territoryGrid = grid;
    return grid;
  }

  // While the detailed terrain atlas is still painting, the coarse preview is
  // shown; say so instead of leaving a blurred map unexplained.
  drawAtlasNotice() {
    const ctx = this.ctx, text = 'Harita ayrıntıları çiziliyor…';
    ctx.save();
    ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif';
    const w = ctx.measureText(text).width + 24, x = this.width / 2 - w / 2, y = 18;
    ctx.fillStyle = 'rgba(16,24,20,.82)'; ctx.fillRect(x, y, w, 26);
    ctx.strokeStyle = 'rgba(196,184,150,.5)'; ctx.lineWidth = 1; ctx.strokeRect(x + .5, y + .5, w - 1, 25);
    ctx.fillStyle = '#efe6cf'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, this.width / 2, y + 13);
    ctx.restore();
  }

  drawOverlay(bounds, ox, oy, scale) {
    const ctx = this.ctx, size = this.state.world.size, settlements = this.state.settlements || [];
    const grid = this.territory();
    const indexAt = (x, y) => (x < 0 || y < 0 || x >= size || y >= size ? -1 : grid[y * size + x]);
    const ownerAt = (x, y) => settlements[indexAt(x, y)]?.ownerId ?? null;
    const selectedIndex = this.selected ? indexAt(this.selected.x, this.selected.y) : -1;
    const borders = new Map(), area = [];
    const inset = Math.min(2.5, scale * .06);
    const push = (map, owner, ...line) => { let list = map.get(owner); if (!list) map.set(owner, (list = [])); list.push(...line); };
    for (let y = bounds.minY - 1; y <= bounds.maxY; y++) for (let x = bounds.minX - 1; x <= bounds.maxX; x++) {
      const a = ownerAt(x, y), ia = indexAt(x, y);
      for (const [dx, dy] of [[1, 0], [0, 1]]) {
        const b = ownerAt(x + dx, y + dy), ib = indexAt(x + dx, y + dy);
        const ex = ox + (x + 1) * scale, ey = oy + (y + 1) * scale;
        const line = (shift) => dx ? [ex + shift, oy + y * scale, ex + shift, ey] : [ox + x * scale, ey + shift, ex, ey + shift];
        // Grid keys of the edge's two corners, so segments can be chained later.
        const keys = dx ? [`${x + 1},${y}`, `${x + 1},${y + 1}`] : [`${x},${y + 1}`, `${x + 1},${y + 1}`];
        if (a !== b) {
          if (a) push(borders, a, { keys, pts: line(-inset) });
          if (b) push(borders, b, { keys, pts: line(inset) });
        }
        if (selectedIndex >= 0 && (ia === selectedIndex) !== (ib === selectedIndex)) area.push(...line(0));
      }
    }
    ctx.save();
    // Soft territory wash so owned land reads as an area, not only a stair line.
    ctx.globalAlpha = .1;
    for (let y = bounds.minY; y <= bounds.maxY; y++) for (let x = bounds.minX; x <= bounds.maxX; x++) {
      const owner = ownerAt(x, y);
      if (!owner) continue;
      ctx.fillStyle = this.factionColor(owner);
      ctx.fillRect(ox + x * scale, oy + y * scale, scale + .5, scale + .5);
    }
    ctx.globalAlpha = 1;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash([]);
    const width = clamp(scale * .05, 1.2, 2.6);
    const stroke = (list) => { ctx.beginPath(); for (let i = 0; i < list.length; i += 4) { ctx.moveTo(list[i], list[i + 1]); ctx.lineTo(list[i + 2], list[i + 3]); } ctx.stroke(); };
    const strokePaths = (paths) => {
      ctx.beginPath();
      for (const pts of paths) { ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); }
      ctx.stroke();
    };
    for (const [owner, segs] of borders) {
      const paths = smoothBorderPaths(segs);
      ctx.strokeStyle = 'rgba(8,12,10,.45)'; ctx.lineWidth = width + 3; strokePaths(paths);
      ctx.strokeStyle = 'rgba(243,234,212,.55)'; ctx.lineWidth = width + 1.4; strokePaths(paths);
      ctx.strokeStyle = this.factionColor(owner); ctx.lineWidth = width; strokePaths(paths);
    }
    if (area.length) {
      ctx.lineWidth = Math.max(1.6, width * .8);
      ctx.strokeStyle = COLORS.ivory; ctx.setLineDash([6, 4]); stroke(area);
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  drawZoomLabels(bounds, scale) {
    const ctx = this.ctx;
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    if (this.mode === 'near') {
      ctx.font = '600 10px ui-sans-serif, system-ui, sans-serif';
      for (let y = bounds.minY; y <= bounds.maxY; y++) for (let x = bounds.minX; x <= bounds.maxX; x++) {
        const tile = this.tile(x, y);
        if (!tile?.poi || this.settlements.has(`${x},${y}`)) continue;
        const active = sameTile(this.selected, tile) || sameTile(this.hover, tile);
        if (!active && (this.width <= 430 || scale < 68)) continue;
        const text = POIS[tile.poi.type]?.label;
        if (!text) continue;
        const p = this.tileToScreen(x, y), ly = p.y + clamp(scale * .29, 3.5, 18) + 16;
        const w = Math.min(ctx.measureText(text).width, 120) + 10;
        ctx.fillStyle = 'rgba(25,31,26,.72)'; ctx.fillRect(p.x - w / 2, ly - 8, w, 15);
        ctx.fillStyle = COLORS.ivory; ctx.fillText(text, p.x, ly, 120);
      }
    }
    ctx.restore();
  }

  factionColor(id) { return this.factions.get(id)?.color || (id === this.state.playerId ? COLORS.player : '#946350'); }

  drawInfluence(scale) {
    const ctx = this.ctx;
    for (const settlement of this.state.settlements) {
      const p = this.tileToScreen(settlement.x, settlement.y);
      const radius = scale * (this.isCapital(settlement) ? 2.5 : 2.0);
      if (p.x + radius < 0 || p.y + radius < 0 || p.x - radius > this.width || p.y - radius > this.height) continue;
      ctx.save();
      ctx.globalAlpha = .08;
      ctx.fillStyle = this.factionColor(settlement.ownerId);
      ctx.beginPath(); ctx.arc(p.x, p.y, radius, 0, TAU); ctx.fill();
      ctx.globalAlpha = .42;
      ctx.strokeStyle = ctx.fillStyle;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 5]);
      ctx.beginPath(); ctx.arc(p.x, p.y, radius, 0, TAU); ctx.stroke();
      ctx.restore();
    }
  }

  drawHighlights(scale) {
    const ctx = this.ctx;
    for (const [tile, selected] of [[this.hover, false], [this.selected, true]]) {
      if (!tile) continue;
      const p = this.tileToScreen(tile.x, tile.y);
      const size = Math.max(12, scale - 2);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.fillStyle = selected ? 'rgba(240,220,160,.34)' : 'rgba(240,226,196,.14)';
      ctx.beginPath();
      ctx.ellipse(size * .06, size * .1, size * .42, size * .26, 0, 0, TAU);
      ctx.fill();
      if (selected) {
        const c = Math.max(4, Math.min(10, size * .2));
        const h = size * .46;
        ctx.strokeStyle = COLORS.oxblood; ctx.lineWidth = 2.2;
        for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          const cx = sx * h, cy = sy * h * .72;
          ctx.beginPath(); ctx.moveTo(cx - sx * c, cy); ctx.lineTo(cx, cy); ctx.lineTo(cx, cy - sy * c); ctx.stroke();
        }
      }
      ctx.restore();
    }
  }

  // Original miniature architecture, cached independently of ownership. The
  // same northwest lamp as the relief lights roofs and left faces; flags,
  // diplomacy and selection remain live overlays. No state or RNG is touched.
  objectGlyph(type, detail, tier = 1, fortified = false, market = false) {
    this.objectGlyphs ||= new Map();
    const key = `${type}:${detail}:${tier}:${fortified}:${market}`;
    if (this.objectGlyphs.has(key)) return this.objectGlyphs.get(key);
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 128;
    const g = canvas.getContext('2d');
    if (!g) return null;
    g.translate(64, 82); g.scale(1.7, 1.7);
    g.lineJoin = 'round'; g.lineCap = 'round';
    const fill = (points, color) => { g.fillStyle = color; path(g, points, true); g.fill(); };
    const line = (points, color, width = .7) => { g.strokeStyle = color; g.lineWidth = width; path(g, points); g.stroke(); };
    const slab = (x, y, w, d, h, roof = '#c8bc92') => {
      fill([[x-w,y-h],[x,y-d-h],[x+w,y-h],[x,y+d-h]],roof);
      fill([[x-w,y-h],[x,y+d-h],[x,y+d],[x-w,y]],'#b1a78a');
      fill([[x,y+d-h],[x+w,y-h],[x+w,y],[x,y+d]],'#686f5c');
      line([[x-w,y-h],[x,y-d-h],[x+w,y-h]],'#ead9ae');
    };
    const roof = (x, y, w, h, color = '#a26443') => {
      slab(x, y, w, w*.46, h, '#a89d7c');
      fill([[x-w-1,y-h],[x,y-h-w*.65],[x+w+1,y-h],[x,y-h+w*.45]],color);
      line([[x-w-1,y-h],[x,y-h-w*.65]],'#d2a777');
      if (detail) line([[x,y-h-w*.65],[x,y-h+w*.45]],'#6c4935');
    };
    const tower = (x, y, w, h) => {
      slab(x,y,w,w*.48,h,'#d3c5a0');
      for (const dx of [-w,0,w]) slab(x+dx*.75,y-h*.03,w*.19,w*.14,h+1,'#dccdaa');
      if (detail) {
        line([[x-w*.45,y-h*.65],[x-w*.45,y-h*.39]],'#514e3c',1);
        line([[x+w*.45,y-h*.5],[x+w*.45,y-h*.28]],'#383e31',1);
      }
    };
    g.fillStyle = 'rgba(8,14,11,.48)';
    g.beginPath(); g.ellipse(7,11,type === 'capital' ? 28 : 23,9,-.15,0,TAU); g.fill();
    if (type === 'capital' || type === 'settlement') {
      const capital = type === 'capital';
      fill([[-29,3],[-6,-11],[29,4],[9,23]],'#8a825c');
      line([[-27,3],[-6,-9],[27,4]],'#c4b382');
      roof(-15,-1,7,7); roof(15,1,6,8);
      if (tier >= 2) { roof(-20,7,5,6,'#8e5840'); roof(18,11,5,6,'#8e5840'); }
      if (market) {
        fill([[-14,12],[-4,7],[4,11],[-6,17]],'#c5ae73');
        for (let i=0;i<3;i++) { g.fillStyle=i%2?'#b08348':'#e1cc91'; g.fillRect(-12+i*3,9,3,4); }
      }
      slab(0,3,capital?12:10,6,capital?18:13,'#d8c69a');
      roof(-2,-4,capital?11:9,capital?19:14,capital?COLORS.oxblood:'#956043');
      if (capital || tier >= 3) tower(7,-4,5,29);
      if (fortified) {
        // A visibly closed enceinte, with a southern gate and corner bastions.
        slab(-11,11,13,5,8,'#bfb79a'); slab(13,10,12,5,8,'#bfb79a');
        tower(-24,5,4,16); tower(24,6,4,16); tower(-2,18,5,15);
        fill([[-4,20],[-4,13],[-2,10],[0,13],[0,20]],'#353d30');
        if (detail) for (let k=-18;k<=18;k+=5) line([[k,11-Math.abs(k)*.19],[k,8-Math.abs(k)*.19]],'#e4d6b1',1.4);
      } else {
        line([[-24,12],[-3,23],[24,11]],'#c6b581',1.2);
        fill([[-3,15],[-3,10],[0,8],[3,10],[3,17]],'#4a4b37');
      }
      if (detail && tier >= 2) {
        for (const x of [-7,-2,3]) line([[x,-12],[x,-9]],'#edcd89',1.1);
        slab(-22,13,4,2,4,'#d2bd86');
      }
    } else if (type === 'watchtower') {
      fill([[-20,12],[-8,-1],[11,-4],[22,10],[0,19]],'#77785f');
      slab(0,9,9,5,5,'#bdb496');
      tower(0,6,6,29);
      fill([[-5,-24],[0,-31],[7,-24],[1,-20]],'#9a6747');
      if (detail) { line([[-13,13],[-5,8]],'#d5c08c',2); line([[-9,12],[-4,9]],'#645b42'); }
    } else if (type === 'caravanserai') {
      // Open central courtyard distinguishes a han from a military keep.
      slab(0,8,24,12,4,'#d0bf93');
      slab(-9,-1,13,5,9,'#b19568'); slab(11,0,12,5,9,'#b19568');
      slab(-14,9,8,4,9,'#c8b188'); slab(14,10,8,4,9,'#c8b188');
      fill([[-9,7],[0,2],[10,7],[1,12]],'#716f4d');
      slab(0,18,7,4,13,'#ddc7a1');
      fill([[-3,21],[-3,15],[0,12],[3,15],[3,21]],'#343d30');
      if (detail) {
        g.fillStyle='#6e684b'; g.beginPath(); g.ellipse(0,7,3,1.6,0,0,TAU); g.fill();
        line([[-20,18],[-10,22]],'#77563b',1.5);
        for (const x of [-18,-11,12,18]) line([[x,-4],[x,-1]],'#554d35',1.4);
      }
    } else if (type === 'ruins') {
      fill([[-24,10],[0,-4],[24,8],[1,21]],'#83836a');
      slab(-14,7,6,3,18,'#b9b492'); slab(8,4,6,3,11,'#b9b492');
      fill([[-20,-11],[-18,-16],[-14,-12],[-10,-15],[-8,-11],[-14,-8]],'#d1c6a3');
      line([[-13,-7],[-13,-3],[-16,0],[-14,6]],'#666850',1);
      slab(0,13,7,4,3,'#aca58a'); slab(18,13,4,2,4,'#c3b698');
      if (detail) { slab(-8,17,3,2,2); line([[6,13],[11,15],[16,12]],'#536b49',1.5); }
    } else if (type === 'quarry') {
      fill([[-24,5],[-12,-7],[16,-8],[26,4],[16,19],[-10,18]],'#dad0ad');
      fill([[-14,5],[-4,-2],[15,-2],[18,6],[10,13],[-8,13]],'#777d6a');
      fill([[-10,6],[0,1],[11,3],[6,9],[-6,11]],'#454f42');
      line([[-22,5],[-9,-3],[15,-4]],'#f2e5c1',2);
      line([[-17,10],[-6,0],[14,1]],'#b6b395',1.7);
      slab(15,15,5,3,5,'#d2c8ac'); slab(-17,13,4,2,4,'#e0d7ba');
      if (detail) { line([[17,-10],[17,4],[7,4]],'#715b3e',1.3); line([[12,-8],[22,-8]],'#af9060',1.3); }
    } else if (type === 'iron') {
      fill([[-24,12],[-18,-7],[-2,-17],[16,-6],[25,14],[0,20]],'#765c47');
      fill([[-24,12],[-18,-7],[-2,-17],[-5,7]],'#aa9472');
      fill([[-10,14],[-9,-1],[0,-8],[10,-1],[12,14]],'#27382f');
      line([[-10,13],[-9,-1],[0,-8],[10,-1],[12,13]],'#c8ae7e',2.3);
      line([[-6,9],[-16,20]],'#c8ae7e',1.1); line([[5,9],[-2,23]],'#c8ae7e',1.1);
      slab(13,15,5,3,4,'#a8815f');
      if (detail) for (let k=0;k<3;k++) line([[-8-k*3,13+k*3],[3-k*2,14+k*3]],'#676851',1.5);
    } else if (type === 'pasture') {
      fill([[-24,4],[-3,-8],[25,8],[2,21]],'#9aa570');
      line([[-22,5],[1,18],[23,7]],'#d4c08f',1.2);
      for (const [x,y] of [[-20,5],[-9,11],[2,17],[13,12],[23,7]]) line([[x,y+2],[x,y-3]],'#786b49',1.2);
      roof(-9,-2,8,8,'#978057');
      if (detail) for (const [x,y] of [[4,5],[11,9],[-3,10]]) { g.fillStyle='#e5dec2'; g.beginPath(); g.ellipse(x,y,2.2,1.3,-.3,0,TAU); g.fill(); }
    } else if (type === 'forest') {
      for (const [x,y,h] of [[-12,5,21],[10,6,26],[0,14,29]]) {
        line([[x,y],[x,y-h*.8]],'#8b7550',2);
        for (let tier=0;tier<3;tier++) {
          const top=y-h+tier*h*.24, w=5+tier*3;
          fill([[x-w,top+h*.44],[x,top],[x+w,top+h*.44]],'#254936');
          line([[x-w,top+h*.44],[x,top]],'#899d66',1);
        }
      }
    } else if (type === 'pass') {
      fill([[-27,14],[-16,-19],[-5,2],[-9,16]],'#96977f');
      fill([[-16,-19],[-7,-5],[-5,2],[-9,16]],'#485848');
      fill([[5,15],[11,-16],[27,14]],'#7c806a');
      line([[-25,13],[-16,-19],[-10,-5]],'#d1c59e',1.1);
      line([[-5,18],[-1,8],[2,-3],[6,-10]],'#d3bb80',2.2);
      if (detail) { slab(-3,11,2,1,4,'#d5c49c'); slab(5,5,2,1,4,'#d5c49c'); }
    }
    this.objectGlyphs.set(key, canvas);
    return canvas;
  }

  drawObjectGlyph(type, p, r, detail, tier, fortified, market) {
    const glyph = this.objectGlyph(type, detail, tier, fortified, market);
    if (!glyph) return;
    const factor = r / 34;
    // Terrain requests high-quality resampling of a large bitmap. Applying
    // that setting to every tiny overlay sprite makes near-map panning costly
    // on software Canvas renderers without adding readable detail.
    const quality = this.ctx.imageSmoothingQuality;
    this.ctx.imageSmoothingQuality = 'low';
    this.ctx.drawImage(glyph, p.x - 64 * factor, p.y - 82 * factor, 128 * factor, 128 * factor);
    this.ctx.imageSmoothingQuality = quality;
  }

  drawPoi(tile, scale) {
    const ctx = this.ctx, poi = tile.poi, type = poi.type;
    const p = this.tileToScreen(tile.x, tile.y);
    const active = sameTile(this.hover, tile) || sameTile(this.selected, tile);
    if (this.mode === 'world' && !poi.ownerId && !active && !['caravanserai', 'watchtower', 'ruins'].includes(type)) return;
    const r = clamp(scale * .29, 3.5, 18);
    if (this.mode === 'world') {
      ctx.save(); ctx.translate(p.x,p.y);
      ctx.fillStyle = '#d2c298'; ctx.strokeStyle = '#243b2f'; ctx.lineWidth = 1;
      ctx.beginPath();
      if (type === 'watchtower') path(ctx,[[-3,3],[-2,-4],[0,-7],[3,-4],[4,3]],true);
      else if (type === 'caravanserai') { ctx.rect(-4,-3,8,6); }
      else path(ctx,[[0,-4],[4,0],[0,4],[-4,0]],true);
      ctx.fill(); ctx.stroke(); ctx.restore();
    } else this.drawObjectGlyph(type,p,r,this.mode === 'near' && this.width > 430);
    if (poi.ownerId) {
      ctx.save(); ctx.strokeStyle = this.factionColor(poi.ownerId); ctx.lineWidth = active ? 2.2 : 1.4;
      ctx.beginPath(); ctx.ellipse(p.x,p.y+r*.67,r*1.35,r*.48,0,.15,Math.PI-.15); ctx.stroke();
      ctx.fillStyle = this.factionColor(poi.ownerId);
      path(ctx,[[p.x+r*.8,p.y-r*.65],[p.x+r*1.48,p.y-r*.4],[p.x+r*.8,p.y-r*.15]],true); ctx.fill(); ctx.restore();
    }
    // One label pass owns POI names; selected objects are never double-labelled.
  }

  drawSettlements(scale) {
    const ctx = this.ctx, labels = [], compact = this.width <= 430;
    const sorted = [...this.state.settlements].sort((a,b) => Number(a.ownerId === this.state.playerId) - Number(b.ownerId === this.state.playerId));
    for (const settlement of sorted) {
      const p = this.tileToScreen(settlement.x,settlement.y);
      if (p.x < -90 || p.y < -90 || p.x > this.width+90 || p.y > this.height+90) continue;
      const own = settlement.ownerId === this.state.playerId, active = sameTile(this.selected,settlement) || sameTile(this.hover,settlement);
      const capital = this.isCapital(settlement), color = this.factionColor(settlement.ownerId);
      const fortified = (settlement.buildings?.wall || 0) >= 2;
      const tier = Math.min(3,Math.max(1,Math.ceil((settlement.buildings?.hall || 1)/2)));
      const r = clamp(scale * (capital ? .44 : .36),capital ? 6 : 5,capital ? 29 : 24);
      if (this.mode === 'world') {
        ctx.save(); ctx.translate(p.x,p.y); ctx.fillStyle = '#e5d4a9'; ctx.strokeStyle = '#26372b'; ctx.lineWidth = 1.2;
        path(ctx,capital?[[-r,3],[-r,-r*.5],[-r*.5,-r],[0,-r*.4],[r*.5,-r],[r,-r*.5],[r,3]]:[[-r,2],[-r,-r*.45],[0,-r],[r,-r*.45],[r,2]],true);
        ctx.fill(); ctx.stroke(); ctx.fillStyle=color; ctx.fillRect(-r*.4,-r*.2,r*.8,r*.65); ctx.restore();
      } else this.drawObjectGlyph(capital?'capital':'settlement',p,r,this.mode === 'near' && !compact,tier,fortified,(settlement.buildings?.market || 0)>0);
      ctx.save();
      const fy = p.y-r*(this.mode === 'world'?1.25:1.75), fx=p.x+r*.47;
      ctx.strokeStyle='#d7c69b'; ctx.lineWidth=1;
      path(ctx,[[fx,fy+r*.58],[fx,fy-r*.35]]); ctx.stroke();
      ctx.fillStyle=color; path(ctx,[[fx,fy-r*.35],[fx+r*.7,fy-r*.12],[fx,fy+r*.14]],true); ctx.fill();
      if (own || active) { ctx.strokeStyle=active?COLORS.ivory:color; ctx.lineWidth=active?2:1.5; ctx.beginPath(); ctx.ellipse(p.x,p.y+r*.78,r*1.4,r*.45,0,.15,Math.PI-.15); ctx.stroke(); }
      ctx.restore();
      const work=settlementWork(this.state,settlement);
      if (work && this.mode!=='world') {
        // Workshop plinth: actual first queued job progress, not a new bonus.
        const w=Math.max(20,r*2), y=p.y-r*1.32;
        ctx.save();ctx.fillStyle='#26372b';ctx.fillRect(p.x-w/2-1,y-1,w+2,5);
        ctx.fillStyle='#877a57';ctx.fillRect(p.x-w/2,y,w,3);
        ctx.fillStyle='#f0d290';ctx.fillRect(p.x-w/2,y,w*work.progress,3);
        ctx.restore();
      }
      if (compact && !own && !active && this.mode !== 'near') continue;
      if (this.mode === 'world' && !own && !active && !capital) continue;
      const labelY=p.y+r*1.12+13, maxWidth=compact?104:this.mode === 'near'?150:112;
      const collision=labels.some(l=>Math.abs(l.x-p.x)<maxWidth && Math.abs(l.y-labelY)<23);
      if (!collision || own || active) {
        this.label(capital?`★ ${settlement.name || 'Yerleşim'}`:settlement.name || 'Yerleşim',p.x,labelY,own,maxWidth);
        labels.push({x:p.x,y:labelY});
      }
    }
  }

  label(text, x, y, own = false, maxWidth = 150) {
    const ctx = this.ctx;
    ctx.font = `${own ? '700' : '600'} 11px ui-sans-serif, system-ui, sans-serif`;
    const width = Math.min(ctx.measureText(text).width, maxWidth) + 12;
    ctx.fillStyle = own ? 'rgba(243,234,212,.95)' : 'rgba(236,226,196,.88)';
    ctx.fillRect(x - width / 2, y - 11, width, 17);
    if (own) { ctx.fillStyle = COLORS.player; ctx.fillRect(x - width / 2, y - 11, 2, 17); }
    ctx.fillStyle = own ? '#1e3d32' : '#3a3228';
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillText(text, x, y + 1, maxWidth);
  }

  drawArmies(scale) {
    const ctx = this.ctx;
    for (const army of this.visibleArmies || []) {
      if (!army.from || !army.to) continue;
      const from = this.tileToScreen(army.from.x, army.from.y);
      const to = this.tileToScreen(army.to.x, army.to.y);
      const progress = clamp((this.state.time - army.departAt) / Math.max(1, army.arriveAt - army.departAt), 0, 1);
      const p = { x: from.x + (to.x - from.x) * progress, y: from.y + (to.y - from.y) * progress };
      const color = this.factionColor(army.ownerId);
      if (army.ownerId === this.state.playerId) {
        ctx.save(); ctx.strokeStyle = color; ctx.globalAlpha = .55; ctx.lineWidth = 1.5; ctx.setLineDash([5, 5]);
        path(ctx, [[from.x, from.y], [to.x, to.y]]); ctx.stroke(); ctx.restore();
      }
      if (p.x < -14 || p.y < -14 || p.x > this.width + 14 || p.y > this.height + 14) continue;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.atan2(to.y - from.y, to.x - from.x));
      ctx.fillStyle = color; ctx.strokeStyle = '#fff5dc'; ctx.lineWidth = 1.7;
      path(ctx, [[8, 0], [-5, -5], [-2, 0], [-5, 5]], true); ctx.fill(); ctx.stroke(); ctx.restore();
      if (scale >= 40 && army.ownerId === this.state.playerId && !(this.layers || DEFAULT_LAYERS).threats) {
        const mission = army.returning ? 'Dönüş' : army.rebind ? 'Bağlantı kuryesi' : ({ scout: 'Keşif', expand: 'Yerleşim', settle: 'Yerleşim', attack: 'Sefer', raid: 'Akın', trade: 'Ticaret', claim: 'Bağlama', reinforce: 'Takviye' }[army.mission] || 'Sefer');
        this.label(`${mission} · ${Math.max(0, Math.ceil(army.arriveAt - this.state.time))} dk`, p.x, p.y - 15, false, 110);
      }
    }
  }

  drawMarkers(scale) {
    const markers = this.state.settings?.markers;
    if (!Array.isArray(markers)) return;
    const ctx = this.ctx;
    for (const marker of markers.slice(0, 24)) {
      if (!marker || !Number.isInteger(marker.x) || !Number.isInteger(marker.y) || !this.tile(marker.x, marker.y)) continue;
      const p = this.tileToScreen(marker.x, marker.y);
      if (p.x < -20 || p.y < -20 || p.x > this.width + 20 || p.y > this.height + 20) continue;
      const offset = clamp(scale * .32, 3, 24);
      ctx.save(); ctx.translate(p.x + offset, p.y - offset);
      ctx.fillStyle = '#8b4430'; ctx.strokeStyle = '#fbf3df'; ctx.lineWidth = 1.5;
      path(ctx, [[-4, -7], [5, -7], [5, 6], [.5, 3], [-4, 6]], true);
      ctx.fill(); ctx.stroke(); ctx.restore();
    }
  }

  drawCompass() {
    const ctx = this.ctx;
    const x = this.width - 30, y = 76;
    if (this.height < 230) return;
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#5a4a32'; ctx.strokeStyle = 'rgba(90,74,50,.5)'; ctx.lineWidth = .8;
    path(ctx, [[0, -12], [-4, 4], [0, 1], [4, 4]], true); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, 18, 0, TAU); ctx.stroke();
    ctx.font = '600 9px ui-sans-serif, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('K', 0, -23);
    ctx.restore();
  }

  drawScale(scale) {
    const ctx = this.ctx;
    const tiles = scale > 65 ? 1 : scale > 28 ? 2 : scale > 12 ? 5 : 10;
    const width = scale * tiles;
    const x = 19, y = this.height - 24;
    if (this.height < 120) return;
    ctx.fillStyle = 'rgba(243,234,212,.9)'; ctx.fillRect(x - 7, y - 21, Math.max(width + 14, 76), 38);
    ctx.strokeStyle = '#6a5c48'; ctx.lineWidth = 1.2;
    path(ctx, [[x, y - 4], [x, y], [x + width, y], [x + width, y - 4]]); ctx.stroke();
    ctx.fillStyle = '#3a3228'; ctx.font = '500 10px ui-sans-serif, system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.fillText(`${tiles} karo`, x, y - 8);
    if (this.width > 480) {
      ctx.fillStyle = '#6a5c48'; ctx.textAlign = 'left';
      ctx.fillText(`${Math.floor(this.center.x)} : ${Math.floor(this.center.y)}`, x + width + 24, y - 1);
    }
  }

  drawMinimap() {
    this.minimapRect = null;
    if (this.width < 760 || this.height < 400 || this.mode === 'world') return;
    const size = 116, x = this.width - size - 18, y = this.height - size - 18;
    const ctx = this.ctx, worldSize = this.state.world.size;
    if (!this.minimapTerrain) {
      const surface = document.createElement('canvas');
      surface.width = worldSize; surface.height = worldSize;
      const mini = surface.getContext('2d');
      for (const tile of this.state.world.tiles) {
        const hex = COLORS[tile.terrain] || COLORS.plain;
        const lift = { mountain: 38, ore: 22, pass: 12, forest: -8, plain: 0, steppe: -6, arid: -10, valley: -22, road: 6 }[tile.terrain] || 0;
        const n = (i) => clamp(parseInt(hex.slice(i, i + 2), 16) + lift, 0, 255);
        mini.fillStyle = `rgb(${n(1)},${n(3)},${n(5)})`;
        mini.fillRect(tile.x, tile.y, 1, 1);
      }
      this.minimapTerrain = surface;
    }
    ctx.fillStyle = 'rgba(243,234,212,.94)'; ctx.fillRect(x - 6, y - 23, size + 12, size + 29);
    ctx.strokeStyle = '#c4b896'; ctx.lineWidth = 1; ctx.strokeRect(x - 6, y - 23, size + 12, size + 29);
    ctx.fillStyle = '#5a4a32'; ctx.font = '600 9px ui-sans-serif, system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.fillText('DÜNYA · GİTMEK İÇİN TIKLA', x, y - 9);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(this.minimapTerrain, x, y, size, size); ctx.imageSmoothingEnabled = true;
    for (const settlement of this.state.settlements) {
      ctx.fillStyle = this.factionColor(settlement.ownerId);
      ctx.fillRect(x + (settlement.x + .5) / worldSize * size - 2, y + (settlement.y + .5) / worldSize * size - 2, 4, 4);
    }
    const a = worldAtScreen({ x: 0, y: 0 }, this.getView()), b = worldAtScreen({ x: this.width, y: this.height }, this.getView());
    ctx.strokeStyle = '#f3ead4'; ctx.lineWidth = 3;
    const vx = x + clamp(a.x, 0, worldSize) / worldSize * size, vy = y + clamp(a.y, 0, worldSize) / worldSize * size;
    const vw = (clamp(b.x, 0, worldSize) - clamp(a.x, 0, worldSize)) / worldSize * size, vh = (clamp(b.y, 0, worldSize) - clamp(a.y, 0, worldSize)) / worldSize * size;
    ctx.strokeRect(vx, vy, vw, vh); ctx.strokeStyle = '#1e3d32'; ctx.lineWidth = 1; ctx.strokeRect(vx, vy, vw, vh);
    this.minimapRect = { x, y, size };
  }

  destroy() {
    this.disposed = true;
    if (this.frame !== null) cancelAnimationFrame(this.frame);
    this.frame = null;
    this.cancelGesture();
    this.observer?.disconnect();
    this.listeners.forEach((remove) => remove());
    this.listeners.length = 0;
    this.resetTerrainCaches();
    this.minimapTerrain = null;
    this.objectGlyphs?.clear();
  }
}

export function createMap(canvas, options) { return new StrategyMap(canvas, options); }
