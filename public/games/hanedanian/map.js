// The country map: a plain, readable political map on two canvases.
// The lower one holds land, borders, towns and names and is redrawn only when
// the camera or the realm changes; the upper one holds what moves. The map
// knows nothing about rules: app.js hands it a view of owners and marks.
import { GRID_W, GRID_H, WORLD_W, WORLD_H, CELL, SEA, LAKE, hashSeed } from "./world.js";
import { buildGeometry } from "./geometry.js";
import { tamgaPath } from "./tamga.js";

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const mix = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function shade(hex, amount) {
  const rgb = hexToRgb(hex).map((v) => Math.round(amount < 0 ? v * (1 + amount) : v + (255 - v) * amount));
  return `rgb(${rgb.join(",")})`;
}
const alpha = (hex, a) => `rgba(${hexToRgb(hex).join(",")},${a})`;

const INK = "#1c150f";
const SEA_DEEP = [31, 66, 80],
  SEA_NEAR = [84, 138, 145];

function lineTo(path, points, close) {
  path.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) path.lineTo(points[i][0], points[i][1]);
  if (close) path.closePath();
}

/** Bilinear sample of a grid field at world coordinates. */
function field(values, x, y) {
  const gx = clamp(x / CELL - 0.5, 0, GRID_W - 1.001),
    gy = clamp(y / CELL - 0.5, 0, GRID_H - 1.001),
    ix = gx | 0,
    iy = gy | 0,
    fx = gx - ix,
    fy = gy - iy,
    c = iy * GRID_W + ix;
  return mix(mix(values[c], values[c + 1], fx), mix(values[c + GRID_W], values[c + GRID_W + 1], fx), fy);
}

/** Painted ground: relief light, dry and green land, shallow water. grain: the grit of the paper. */
function paintBase(world, scale, grain = 1) {
  const w = Math.round(WORLD_W * scale),
    h = Math.round(WORLD_H * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d"),
    image = ctx.createImageData(w, h),
    out = image.data;
  const { height, moist, offshore, label, islets } = world;
  const wet = [150, 166, 104],
    dry = [208, 187, 134],
    high = [176, 160, 138],
    peak = [214, 205, 190];
  const salt = hashSeed(world.seed) | 0;
  let i = 0;
  for (let py = 0; py < h; py++) {
    const y = (py + 0.5) / scale;
    for (let px = 0; px < w; px++, i += 4) {
      const x = (px + 0.5) / scale;
      const cell = Math.min(GRID_H - 1, (y / CELL) | 0) * GRID_W + Math.min(GRID_W - 1, (x / CELL) | 0),
        l = label[cell];
      let r, g, b;
      const n = ((Math.imul(px * 374761393 + py * 668265263, 1274126177) ^ salt) >>> 24) / 255 - 0.5;
      const off = field(offshore, x, y);
      if (off > 0.9 && (l === SEA || l === LAKE) && !islets[cell]) {
        // The painted sheet ends in plain deep water, so its edge never shows.
        const rim = clamp(Math.min(x, y, WORLD_W - x, WORLD_H - y) / 34, 0, 1);
        const t = mix(1, Math.pow(clamp(off / 30, 0, 1), 0.55), rim);
        const swell = l === LAKE ? 0 : Math.sin(x * 0.05 + y * 0.11 + Math.sin(x * 0.021) * 3) * 1.6 * rim;
        r = mix(SEA_NEAR[0], SEA_DEEP[0], t) + swell;
        g = mix(SEA_NEAR[1], SEA_DEEP[1], t) + swell;
        b = mix(SEA_NEAR[2], SEA_DEEP[2], t) + swell;
      } else {
        const e = field(height, x, y),
          ex = field(height, x + 4, y) - field(height, x - 4, y),
          ey = field(height, x, y + 4) - field(height, x, y - 4),
          m = clamp((field(moist, x, y) - 0.28) / 0.44, 0, 1);
        const light = clamp(1 - (ex * 0.72 + ey * 0.95) * -2.1, 0.62, 1.34);
        const rise = clamp((e - 0.34) / 0.26, 0, 1),
          top = clamp((e - 0.62) / 0.24, 0, 1);
        r = mix(mix(mix(dry[0], wet[0], m), high[0], rise), peak[0], top) * light;
        g = mix(mix(mix(dry[1], wet[1], m), high[1], rise), peak[1], top) * light;
        b = mix(mix(mix(dry[2], wet[2], m), high[2], rise), peak[2], top) * light;
      }
      const grit = (off > 0.9 ? 1.2 : 5) * grain;
      out[i] = r + n * grit;
      out[i + 1] = g + n * grit;
      out[i + 2] = b + n * grit;
      out[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

/** How long a colour needs to cross a province, and how votes travel: spread over the first figure, each on the road for the second. */
export const CHANGE_MS = 460;
export const VOTE_SPREAD_MS = 560;
export const VOTE_FLIGHT_MS = 460;

export class CountryMap {
  constructor(canvas, { onSelect = () => {}, onHover = () => {}, onMove = () => {} } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: false });
    this.over = document.createElement("canvas");
    this.over.className = "map-live";
    this.over.setAttribute("aria-hidden", "true");
    canvas.after(this.over);
    this.live = this.over.getContext("2d");
    this.onSelect = onSelect;
    this.onHover = onHover;
    this.onMove = onMove;
    this.camera = { x: WORLD_W / 2, y: WORLD_H / 2, scale: 1 };
    this.view = null;
    this.world = null;
    this.selected = null;
    this.hover = null;
    this.next = null; // the view that waits for the marching hosts
    this.change = null; // provinces that are changing colour
    this.ballot = null; // votes on their way to the tent
    this.marches = [];
    this.insets = { top: 0, right: 0, bottom: 0, left: 0 };
    this.pointers = new Map();
    this.motion = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
    this.dirty = true;
    this.lastLive = 0;
    this.abort = new AbortController();
    this.bind();
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(canvas.parentElement);
    this.frame = this.frame.bind(this);
    this.raf = requestAnimationFrame(this.frame);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.abort.abort();
    this.observer.disconnect();
    this.over.remove();
  }

  setWorld(world) {
    if (this.world === world) return;
    this.world = world;
    this.geo = buildGeometry(world);
    const g = this.geo;
    this.paths = {
      il: g.rings.map((rings) => {
        const path = new Path2D();
        for (const ring of rings) lineTo(path, ring, true);
        return path;
      }),
      islets: new Path2D(),
      lakes: new Path2D(),
      coast: new Path2D(),
      inner: g.arcs.filter((a) => !a.coast).map((a) => {
        const path = new Path2D();
        lineTo(path, a.line, false);
        return { left: a.left - 1, right: a.right - 1, path };
      }),
      shore: g.arcs.filter((a) => a.coast).map((a) => {
        const path = new Path2D();
        lineTo(path, a.line, false);
        const l = a.left > 0 && a.left < 200 ? a.left - 1 : a.right - 1;
        return { il: l, path };
      }),
      waves: g.waves.map((lines) => {
        const path = new Path2D();
        for (const line of lines) lineTo(path, line, false);
        return path;
      }),
      rivers: g.rivers.map((r) => {
        const path = new Path2D();
        lineTo(path, r.line, false);
        return { path, width: r.width };
      }),
    };
    for (const ring of g.islets) lineTo(this.paths.islets, ring, true);
    for (const ring of g.lakes) lineTo(this.paths.lakes, ring, true);
    for (const s of this.paths.shore) this.paths.coast.addPath(s.path);
    const memory = navigator.deviceMemory || 8;
    this.base = paintBase(world, memory <= 2 ? 0.8 : 1.15);
    this.clouds = Array.from({ length: 4 }, (_, i) => ({
      x: ((hashSeed(`${world.seed}c${i}`) % 1000) / 1000) * WORLD_W,
      y: ((hashSeed(`${world.seed}d${i}`) % 1000) / 1000) * WORLD_H,
      r: 110 + (hashSeed(`${world.seed}e${i}`) % 90),
      v: 5 + (hashSeed(`${world.seed}f${i}`) % 5),
    }));
    this.invalidate();
  }

  /**
   * view = { ils: [{ owner, fort, capital, special, unrest, building }], houses: { id: { name, color, tamga, player } },
   *          arrows: [{ from, to, color, mine }], targets: Set|null, targetTone, player }
   * wait: milliseconds the old borders still stand, because hosts are on the road.
   * by: Map(province → the province its new lord came from); the colour enters from that side.
   */
  setView(view, { wait = 0, by = null } = {}) {
    const old = this.next?.view || this.view;
    this.endChange();
    const moved = old ? view.ils.flatMap((il, id) => (old.ils[id] && old.ils[id].owner !== il.owner ? [id] : [])) : [];
    if (moved.length && this.w && !this.motion.matches && !document.hidden) {
      this.next = { view, moved, by, at: performance.now() + wait };
      return;
    }
    this.show(view);
  }
  show(view) {
    this.next = null;
    this.view = view;
    this.realms = this.buildRealms(view);
    this.invalidate();
  }

  /**
   * The new country is painted once, on a sheet behind the screen. What moves is
   * only a window onto that finished picture, growing over each province: a frame
   * costs a few small copies, not a new map.
   */
  startChange(now) {
    const { view, moved, by } = this.next,
      before = this.view;
    if (this.dirty) this.drawStatic();
    const done = document.createElement("canvas");
    done.width = this.canvas.width;
    done.height = this.canvas.height;
    this.show(view);
    this.dirty = false;
    this.drawStatic(done.getContext("2d", { alpha: false }));
    const items = moved.map((id, i) => ({ id, ...this.entry(id, by?.get(id)), color: this.ownerColor(view.ils[id].owner), start: now + Math.min(i, 6) * 55, k: 0 }));
    this.change = { before, items, done };
  }
  /** Where the new colour enters a province, and how far it has to go. */
  entry(id, from) {
    const il = this.world.ils[id],
      gate = this.world.ils[from];
    let x = il.x,
      y = il.y;
    if (gate) {
      const inside = (u) => this.live.isPointInPath(this.paths.il[id], gate.x + (il.x - gate.x) * u, gate.y + (il.y - gate.y) * u);
      this.live.setTransform(1, 0, 0, 1, 0, 0);
      let u = 0;
      while (u < 1 && !inside(u)) u += 0.04;
      x = gate.x + (il.x - gate.x) * Math.min(1, u);
      y = gate.y + (il.y - gate.y) * Math.min(1, u);
    }
    const box = [Infinity, Infinity, -Infinity, -Infinity];
    let reach = 0;
    for (const [px, py] of this.geo.rings[id].flat()) {
      reach = Math.max(reach, Math.hypot(px - x, py - y));
      box[0] = Math.min(box[0], px);
      box[1] = Math.min(box[1], py);
      box[2] = Math.max(box[2], px);
      box[3] = Math.max(box[3], py);
    }
    return { x, y, reach: reach + 6, town: Math.hypot(il.x - x, il.y - y), box };
  }
  stepChange(now) {
    const { ctx, change } = this;
    let open = 0;
    for (const item of change.items) {
      const k = clamp((now - item.start) / CHANGE_MS, 0, 1);
      item.k = k;
      if (k < 1) open++;
      if (k <= 0) continue;
      const a = this.toScreen(item.box[0], item.box[1]),
        b = this.toScreen(item.box[2], item.box[3]),
        x = Math.max(0, Math.floor(a.x * this.dpr)),
        y = Math.max(0, Math.floor(a.y * this.dpr)),
        w = Math.min(this.canvas.width, Math.ceil(b.x * this.dpr)) - x,
        h = Math.min(this.canvas.height, Math.ceil(b.y * this.dpr)) - y;
      if (w <= 0 || h <= 0) continue;
      ctx.save();
      this.transform(ctx);
      ctx.clip(this.paths.il[item.id]);
      ctx.beginPath();
      ctx.arc(item.x, item.y, item.reach * k * (2 - k), 0, TAU);
      ctx.clip();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(change.done, x, y, w, h, x, y, w, h);
      ctx.restore();
    }
    if (open) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(change.done, 0, 0);
    this.change = null;
  }
  /** Jumps to the end: the last borders stand, whatever was still moving. */
  endChange() {
    if (this.next) this.show(this.next.view);
    if (this.change) {
      this.change = null;
      this.invalidate();
    }
  }
  /** Ends every scene at once; called when the player does anything. */
  finish() {
    this.endChange();
    this.marches.length = 0;
    this.ballot = null;
    this.lastLive = 0;
  }

  buildRealms(view) {
    const realms = new Map();
    view.ils.forEach((il, id) => {
      if (!il.owner) return;
      if (!realms.has(il.owner)) realms.set(il.owner, { id: il.owner, ils: [], fill: new Path2D(), edge: new Path2D() });
      const realm = realms.get(il.owner);
      realm.ils.push(id);
      realm.fill.addPath(this.paths.il[id]);
    });
    this.frontier = new Path2D();
    this.fences = new Path2D();
    for (const arc of this.paths.inner) {
      const a = view.ils[arc.left]?.owner || null,
        b = view.ils[arc.right]?.owner || null;
      if (a === b) this.fences.addPath(arc.path);
      else {
        this.frontier.addPath(arc.path);
        if (a) realms.get(a).edge.addPath(arc.path);
        if (b) realms.get(b).edge.addPath(arc.path);
      }
    }
    for (const s of this.paths.shore) {
      const owner = view.ils[s.il]?.owner;
      if (owner) realms.get(owner).edge.addPath(s.path);
    }
    for (const realm of realms.values()) realm.label = this.realmLabel(realm);
    return realms;
  }

  /** Where a realm's name goes: the largest joined block, along its long side. */
  realmLabel(realm) {
    const left = new Set(realm.ils);
    let block = [];
    while (left.size) {
      const start = left.values().next().value,
        part = [],
        queue = [start];
      left.delete(start);
      while (queue.length) {
        const id = queue.shift();
        part.push(id);
        for (const n of this.world.ils[id].neighbors) if (left.delete(n)) queue.push(n);
      }
      if (part.length > block.length) block = part;
    }
    const points = block.map((id) => this.world.ils[id]);
    const x = points.reduce((n, p) => n + p.x, 0) / points.length,
      y = points.reduce((n, p) => n + p.y, 0) / points.length;
    let xx = 0,
      yy = 0,
      xy = 0;
    for (const p of points) {
      xx += (p.x - x) ** 2;
      yy += (p.y - y) ** 2;
      xy += (p.x - x) * (p.y - y);
    }
    let angle = points.length > 1 ? 0.5 * Math.atan2(2 * xy, xx - yy) : 0;
    angle = clamp(angle, -0.6, 0.6);
    const reach = Math.sqrt(Math.max(xx, yy) / points.length) * 2 + 110;
    return { x, y, angle, reach, count: block.length };
  }

  resize() {
    const box = this.canvas.parentElement.getBoundingClientRect();
    const w = Math.max(1, Math.round(box.width)),
      h = Math.max(1, Math.round(box.height)),
      dpr = Math.min(window.devicePixelRatio || 1, w * h > 1600000 ? 1.5 : 2);
    if (w === this.w && h === this.h && dpr === this.dpr) return;
    const first = !this.w || this.w < 4;
    this.w = w;
    this.h = h;
    this.dpr = dpr;
    for (const c of [this.canvas, this.over]) {
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      c.style.width = `${w}px`;
      c.style.height = `${h}px`;
    }
    if (first && this.pendingFocus !== undefined) this.home(this.pendingFocus);
    this.settle();
    this.invalidate();
  }

  /** Pixels the interface covers on each side, so "centre" means the free part. */
  setInsets({ top = 0, right = 0, bottom = 0, left = 0 } = {}) {
    this.insets = { top, right, bottom, left };
  }

  fitScale() {
    const { left, right } = this.insets;
    return Math.min(Math.max(120, this.w - left - right) / (WORLD_W * 0.98), this.h / (WORLD_H * 0.98));
  }

  settle() {
    const c = this.camera,
      min = Math.min(this.fitScale() * 0.96, 0.9);
    c.scale = clamp(c.scale, min, 3.4);
    const i = this.insets,
      vw = this.w / c.scale / 2,
      vh = this.h / c.scale / 2,
      margin = 90;
    // Covered edges get extra room, so every coast can be pulled into the open.
    const hold = (value, half, size, before, after) => {
      const low = half - margin - before / c.scale,
        high = size - half + margin + after / c.scale;
      return low > high ? (low + high) / 2 : clamp(value, low, high);
    };
    c.x = hold(c.x, vw, WORLD_W, i.left, i.right);
    c.y = hold(c.y, vh, WORLD_H, i.top, i.bottom);
  }

  invalidate() {
    this.dirty = true;
  }

  home(id) {
    if (!this.w || !this.world) {
      this.pendingFocus = id;
      return;
    }
    const wide = this.w > 760;
    this.camera.scale = wide ? Math.max(this.fitScale(), 0.72) : Math.max(this.fitScale() * 1.75, 0.62);
    this.centreOn(id);
    this.keepLand();
  }

  /** The first view shows no open sea on one side while land is cut off on the other. */
  keepLand() {
    const c = this.camera,
      i = this.insets,
      [left, top, right, bottom] = this.geo.box,
      room = 22 / c.scale;
    const hold = (value, low, high, size, before, after) => {
      const from = low - room + (size / 2 - before) / c.scale,
        to = high + room - (size / 2 - after) / c.scale;
      return from > to ? (from + to) / 2 : clamp(value, from, to);
    };
    c.x = hold(c.x, left, right, this.w, i.left, i.right);
    c.y = hold(c.y, top, bottom, this.h, i.top, i.bottom);
    this.settle();
    this.invalidate();
  }

  centreOn(id) {
    const il = this.world.ils[id],
      i = this.insets;
    this.camera.x = il.x + (i.right - i.left) / 2 / this.camera.scale;
    this.camera.y = il.y + (i.bottom - i.top) / 2 / this.camera.scale;
    this.settle();
    this.invalidate();
    this.onMove();
  }

  /** Whether these provinces lie in the open, clear of the panels around the map. */
  sees(ids) {
    const i = this.insets;
    return ids.every((id) => {
      const p = this.toScreen(this.world.ils[id].x, this.world.ils[id].y);
      return p.x > i.left + 34 && p.x < this.w - i.right - 34 && p.y > i.top + 48 && p.y < this.h - i.bottom - 34;
    });
  }

  /** Glide to a province; jumps when motion is reduced. */
  focus(id, { zoom } = {}) {
    if (!this.world || !this.w) return this.home(id);
    const from = { ...this.camera };
    if (zoom) this.camera.scale = Math.max(this.camera.scale, zoom);
    this.centreOn(id);
    if (this.motion.matches) return;
    const to = { ...this.camera };
    this.camera = from;
    this.glide = { from, to, start: performance.now(), time: 420 };
  }

  showAll({ glide = true } = {}) {
    const from = { ...this.camera };
    const scale = this.fitScale();
    this.camera = { x: WORLD_W / 2 + (this.insets.right - this.insets.left) / 2 / scale, y: WORLD_H / 2, scale };
    this.settle();
    const to = { ...this.camera };
    this.glide = null;
    if (glide && !this.motion.matches) {
      this.camera = from;
      this.glide = { from, to, start: performance.now(), time: 380 };
    }
    this.invalidate();
  }

  zoomBy(factor, point = { x: this.w / 2, y: this.h / 2 }) {
    this.glide = null;
    const before = this.toWorld(point.x, point.y);
    this.camera.scale *= factor;
    this.settle();
    const after = this.toWorld(point.x, point.y);
    this.camera.x += before.x - after.x;
    this.camera.y += before.y - after.y;
    this.settle();
    this.invalidate();
    this.onMove();
  }

  toWorld(x, y) {
    const c = this.camera;
    return { x: c.x + (x - this.w / 2) / c.scale, y: c.y + (y - this.h / 2) / c.scale };
  }
  toScreen(x, y) {
    const c = this.camera;
    return { x: (x - c.x) * c.scale + this.w / 2, y: (y - c.y) * c.scale + this.h / 2 };
  }

  pick(x, y) {
    if (!this.world) return null;
    const p = this.toWorld(x, y);
    // A town icon wins over the ground beside it: small provinces stay tappable.
    let best = null,
      near = Math.max(15, 13 * this.camera.scale);
    this.world.ils.forEach((il) => {
      const s = this.toScreen(il.x, il.y),
        d = Math.hypot(s.x - x, s.y - y);
      if (d < near) {
        near = d;
        best = il.id;
      }
    });
    if (best !== null) return best;
    const cx = Math.floor(p.x / CELL),
      cy = Math.floor(p.y / CELL);
    if (cx < 0 || cy < 0 || cx >= GRID_W || cy >= GRID_H) return null;
    const l = this.world.label[cy * GRID_W + cx];
    return l === SEA || l === LAKE ? null : l - 1;
  }

  select(id) {
    this.selected = id;
    this.canvas.dataset.selected = id === null || id === undefined ? "" : String(id);
  }

  bind() {
    const el = this.canvas,
      options = { signal: this.abort.signal };
    const local = (event) => {
      const box = el.getBoundingClientRect();
      return { x: event.clientX - box.left, y: event.clientY - box.top };
    };
    el.addEventListener("pointerdown", (event) => {
      if (event.button > 0) return;
      try { el.setPointerCapture(event.pointerId); } catch { /* A synthetic pointer has nothing to capture. */ }
      this.glide = null;
      this.pointers.set(event.pointerId, { ...local(event), start: local(event), slop: event.pointerType === "mouse" ? 5 : 12, moved: false });
      if (this.pointers.size === 2) {
        const [a, b] = [...this.pointers.values()];
        this.pinch = { distance: Math.hypot(a.x - b.x, a.y - b.y) };
        for (const p of this.pointers.values()) p.moved = true;
      }
    }, options);
    el.addEventListener("pointermove", (event) => {
      const here = local(event),
        p = this.pointers.get(event.pointerId);
      if (!p) {
        if (event.pointerType === "mouse") this.setHover(this.pick(here.x, here.y), here);
        return;
      }
      // A finger trembles: only a real move away from the first touch drags the map.
      if (!p.moved && Math.hypot(here.x - p.start.x, here.y - p.start.y) < p.slop) return;
      const dx = p.moved ? here.x - p.x : 0,
        dy = p.moved ? here.y - p.y : 0;
      p.moved = true;
      p.x = here.x;
      p.y = here.y;
      if (this.pointers.size === 2) {
        const [a, b] = [...this.pointers.values()],
          distance = Math.hypot(a.x - b.x, a.y - b.y),
          middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        if (this.pinch?.distance > 8 && distance > 8) this.zoomBy(distance / this.pinch.distance, middle);
        this.pinch = { distance };
        return;
      }
      el.classList.add("dragging");
      this.camera.x -= dx / this.camera.scale;
      this.camera.y -= dy / this.camera.scale;
      this.settle();
      this.invalidate();
      this.onMove();
    }, options);
    const end = (event) => {
      const p = this.pointers.get(event.pointerId);
      this.pointers.delete(event.pointerId);
      if (this.pointers.size < 2) this.pinch = null;
      el.classList.remove("dragging");
      if (event.type === "pointerup" && p && !p.moved) this.onSelect(this.pick(p.x, p.y));
    };
    el.addEventListener("pointerup", end, options);
    el.addEventListener("pointercancel", end, options);
    el.addEventListener("pointerleave", () => this.setHover(null), options);
    el.addEventListener("wheel", (event) => {
      event.preventDefault();
      this.zoomBy(Math.exp(-clamp(event.deltaY, -120, 120) * 0.0022), local(event));
    }, { ...options, passive: false });
    el.addEventListener("keydown", (event) => this.key(event), options);
  }

  /** Arrow keys walk from province to province, so the map works without a mouse. */
  key(event) {
    const step = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[event.key];
    if (step) {
      event.preventDefault();
      const from = this.world.ils[this.selected ?? this.view?.home ?? 0];
      let best = null,
        score = Infinity;
      for (const il of this.world.ils) {
        if (il === from) continue;
        const dx = il.x - from.x,
          dy = il.y - from.y,
          along = dx * step[0] + dy * step[1],
          side = Math.abs(dx * step[1]) + Math.abs(dy * step[0]);
        if (along <= 4 || side > along * 1.6) continue;
        const value = along + side * 1.7;
        if (value < score) {
          score = value;
          best = il.id;
        }
      }
      if (best !== null) {
        this.onSelect(best);
        this.focus(best);
      }
    } else if (event.key === "+" || event.key === "=") this.zoomBy(1.25);
    else if (event.key === "-") this.zoomBy(0.8);
    else if (event.key === "Home" && this.view) this.focus(this.view.home);
    else if (event.key === "Escape") this.onSelect(null);
  }

  setHover(id, point) {
    if (id !== this.hover) this.hover = id;
    this.canvas.style.cursor = id === null || id === undefined ? "grab" : "pointer";
    this.onHover(id, point);
  }

  /** A host walks from one province to another. */
  march(from, to, color, time) {
    if (!this.motion.matches && !document.hidden) this.marches.push({ from, to, color, start: performance.now(), time });
  }
  /** Every province that votes sends a token to the Golden Tent, the nearest first; the count over the tent rises with them. */
  vote(tokens, { need, wait = 0 }) {
    const tent = this.world.ils[this.world.centre],
      far = (id) => Math.hypot(this.world.ils[id].x - tent.x, this.world.ils[id].y - tent.y),
      row = tokens.map((token) => ({ ...token, far: far(token.from) })).sort((a, b) => a.far - b.far),
      start = performance.now() + wait;
    row.forEach((token, i) => (token.start = start + (i / Math.max(1, row.length)) * VOTE_SPREAD_MS));
    this.ballot = { row, need, start };
  }

  frame(now) {
    this.raf = requestAnimationFrame(this.frame);
    if (!this.world || !this.view || !this.w || document.hidden) return;
    if (this.glide) {
      const t = clamp((now - this.glide.start) / this.glide.time, 0, 1),
        e = 1 - Math.pow(1 - t, 3),
        { from, to } = this.glide;
      this.camera = { x: mix(from.x, to.x, e), y: mix(from.y, to.y, e), scale: mix(from.scale, to.scale, e) };
      this.dirty = true;
      if (t >= 1) this.glide = null;
      this.onMove();
    }
    if (this.next && now >= this.next.at && !this.glide) this.startChange(now);
    if (this.dirty) {
      this.dirty = false;
      this.change = null;
      this.drawStatic();
      this.lastLive = 0;
    }
    if (this.change) {
      this.stepChange(now);
      this.lastLive = 0;
    }
    if (now - this.lastLive > (this.marches.length || this.ballot || this.targetsPulse() ? 12 : 40)) {
      this.lastLive = now;
      this.drawLive(now);
    }
  }

  targetsPulse() {
    return !!this.view.targets?.size;
  }

  transform(ctx) {
    const c = this.camera,
      s = c.scale * this.dpr;
    ctx.setTransform(s, 0, 0, s, this.w * this.dpr * 0.5 - c.x * s, this.h * this.dpr * 0.5 - c.y * s);
  }

  ownerColor(id) {
    return id ? this.view.houses[id]?.color || "#777777" : null;
  }

  drawStatic(ctx = this.ctx) {
    const started = performance.now(),
      { camera, dpr, paths, view } = this,
      px = 1 / camera.scale;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    this.drawGround(ctx);

    // Land without a lord stays the colour of the land; every house is one flat, clear colour.
    for (const realm of this.realms.values()) {
      ctx.fillStyle = alpha(this.ownerColor(realm.id), 0.66);
      ctx.fill(realm.fill, "nonzero");
    }

    this.drawRelief(ctx);

    ctx.strokeStyle = "rgba(28,21,15,.42)";
    ctx.lineWidth = Math.max(0.9, px * 1.05);
    ctx.setLineDash([4.5, 3.2]);
    ctx.stroke(this.fences);
    ctx.setLineDash([]);

    // A band of the house colour inside each realm's edge, then one dark line.
    for (const realm of this.realms.values()) {
      const color = this.ownerColor(realm.id);
      ctx.save();
      ctx.clip(realm.fill);
      ctx.strokeStyle = alpha(color, 0.5);
      ctx.lineWidth = 17;
      ctx.stroke(realm.edge);
      ctx.strokeStyle = shade(color, -0.18);
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = 6;
      ctx.stroke(realm.edge);
      if (view.houses[realm.id]?.player) {
        ctx.globalAlpha = 1;
        ctx.strokeStyle = "#ffe9b0";
        ctx.lineWidth = 3.4;
        ctx.stroke(realm.edge);
      }
      ctx.restore();
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.3, px * 1.5);
    ctx.stroke(this.frontier);
    ctx.lineWidth = Math.max(1.1, px * 1.35);
    ctx.stroke(paths.coast);
    ctx.fillStyle = "rgba(190,178,132,1)";
    ctx.fill(paths.islets);
    ctx.stroke(paths.islets);
    ctx.stroke(paths.lakes);

    this.drawTowns(ctx);
    this.canvas.dataset.renderMs = String(Math.round(performance.now() - started));
    this.canvas.dataset.drawnTiles = String(view.ils.length);
    this.canvas.dataset.zoom = camera.scale.toFixed(3);
    this.canvas.dataset.center = `${camera.x.toFixed(1)},${camera.y.toFixed(1)}`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /**
   * A sheet of its own with the whole land on it, for pictures that leave the game.
   * It borrows the lines of this map; nothing drawn on it touches the screen.
   */
  sheet(w, h, dpr = 1) {
    const canvas = document.createElement("canvas"),
      still = Object.create(this),
      [left, top, right, bottom] = this.geo.box,
      room = 14,
      scale = Math.min(w / (right - left + room * 2), h / (bottom - top + room * 2));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext("2d", { alpha: false });
    // Without the grit equal ground stays equal, which keeps a film small.
    Object.assign(still, { canvas, w, h, dpr, camera: { x: (left + right) / 2, y: (top + bottom) / 2, scale }, base: paintBase(this.world, scale * dpr, 0) });
    // What never changes from year to year is painted once and laid down again.
    for (const part of ["drawGround", "drawRelief"]) {
      const layer = document.createElement("canvas"),
        pen = layer.getContext("2d");
      layer.width = canvas.width;
      layer.height = canvas.height;
      still.transform(pen);
      pen.lineJoin = pen.lineCap = "round";
      this[part].call(still, pen);
      still[part] = (to) => {
        to.setTransform(1, 0, 0, 1, 0, 0);
        to.drawImage(layer, 0, 0);
        still.transform(to);
      };
    }
    still.show = (view) => {
      still.view = view;
      still.realms = still.buildRealms(view);
      still.drawStatic(ctx);
    };
    /** Lights provinces up on a picture that has this sheet at the given height. */
    still.light = (to, ids, y) => {
      still.transform(to);
      to.translate(0, y / dpr / scale);
      to.fillStyle = "rgba(255,247,220,.55)";
      to.strokeStyle = "#fffaf0";
      to.lineWidth = 4;
      to.lineJoin = "round";
      for (const id of ids) {
        to.fill(this.paths.il[id]);
        to.stroke(this.paths.il[id]);
      }
    };
    return still;
  }

  /** Sea and bare land. */
  drawGround(ctx) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = `rgb(${SEA_DEEP.join(",")})`;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    this.transform(ctx);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(this.base, 0, 0, WORLD_W, WORLD_H);
    // Wave lines hug the coast and fade outwards.
    this.paths.waves.forEach((path, i) => {
      ctx.strokeStyle = `rgba(214,236,232,${[0.3, 0.17, 0.09][i]})`;
      ctx.lineWidth = 1.1 / this.camera.scale;
      ctx.stroke(path);
    });
  }

  /** Rivers, mountains and trees in the tone of the ground: texture, not decoration. */
  drawRelief(ctx) {
    const { peaks, trees } = this.geo;
    for (const river of this.paths.rivers) {
      ctx.strokeStyle = "rgba(52,96,112,.75)";
      ctx.lineWidth = river.width;
      ctx.stroke(river.path);
    }
    ctx.lineWidth = 1;
    for (const p of peaks) {
      const s = p.size,
        tip = p.x + (p.lean - 0.5) * s * 0.3;
      ctx.beginPath();
      ctx.moveTo(p.x - s * 0.86, p.y + s * 0.44);
      ctx.lineTo(tip, p.y - s * 0.62);
      ctx.lineTo(p.x + s * 0.86, p.y + s * 0.44);
      ctx.closePath();
      ctx.fillStyle = "rgba(236,226,204,.5)";
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(tip, p.y - s * 0.62);
      ctx.lineTo(p.x + s * 0.86, p.y + s * 0.44);
      ctx.lineTo(p.x + s * 0.16, p.y + s * 0.44);
      ctx.lineTo(tip + s * 0.12, p.y - s * 0.12);
      ctx.closePath();
      ctx.fillStyle = "rgba(52,40,30,.46)";
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(p.x - s * 0.86, p.y + s * 0.44);
      ctx.lineTo(tip, p.y - s * 0.62);
      ctx.lineTo(p.x + s * 0.86, p.y + s * 0.44);
      ctx.strokeStyle = "rgba(40,30,22,.55)";
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(34,58,38,.58)";
    ctx.beginPath();
    for (const t of trees) {
      if (t.kind === 0) {
        ctx.moveTo(t.x - t.size * 0.55, t.y + t.size * 0.6);
        ctx.lineTo(t.x, t.y - t.size);
        ctx.lineTo(t.x + t.size * 0.55, t.y + t.size * 0.6);
        ctx.closePath();
      } else {
        ctx.moveTo(t.x + t.size * 0.55, t.y);
        ctx.arc(t.x, t.y, t.size * 0.55, 0, TAU);
      }
    }
    ctx.fill();
  }

  townSize() {
    return clamp(27 * this.camera.scale, 15, 46);
  }

  drawTowns(ctx) {
    const { view, camera, dpr } = this,
      size = this.townSize();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    // Realm names lie under the towns once the camera is far out.
    if (camera.scale < 0.98)
      for (const realm of this.realms.values()) {
        const l = realm.label,
          name = (view.houses[realm.id]?.name || "").toLocaleUpperCase("tr"),
          p = this.toScreen(l.x, l.y);
        if (l.count < 3 || !name) continue;
        const target = l.reach * camera.scale;
        let font = clamp(target / (name.length * 0.92), 11, 40);
        ctx.save();
        ctx.translate(p.x, p.y - size * 0.9);
        ctx.rotate(l.angle);
        ctx.font = `800 ${font}px Alegreya, Georgia, serif`;
        if ("letterSpacing" in ctx) ctx.letterSpacing = `${font * 0.16}px`;
        ctx.fillStyle = "rgba(255,247,224,.4)";
        ctx.fillText(name, 0, 0);
        ctx.restore();
        if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
      }
    for (const il of this.world.ils) {
      const v = view.ils[il.id],
        p = this.toScreen(il.x, il.y);
      if (p.x < -60 || p.y < -60 || p.x > this.w + 60 || p.y > this.h + 60) continue;
      this.drawTown(ctx, p.x, p.y, size, il, v);
      this.drawName(ctx, il.id);
    }
  }

  drawName(ctx, id) {
    const il = this.world.ils[id],
      v = this.view.ils[id],
      { scale } = this.camera,
      strong = v.capital || il.special === "otag";
    if (!strong && scale <= (this.w > 900 ? 0.5 : 0.56)) return;
    const p = this.toScreen(il.x, il.y),
      font = clamp(12.4 * Math.sqrt(scale / 0.8), 10.5, 17),
      y = p.y + this.townSize() * 0.62 + font;
    ctx.font = `${strong ? 800 : 700} ${font}px "Alegreya Sans", "Segoe UI", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.lineWidth = 3.4;
    ctx.lineJoin = "round";
    ctx.strokeStyle = "rgba(250,241,218,.86)";
    ctx.strokeText(v.name, p.x, y);
    ctx.fillStyle = INK;
    ctx.fillText(v.name, p.x, y);
  }

  drawTown(ctx, x, y, size, il, v) {
    const color = this.ownerColor(v.owner),
      s = size / 30;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.lineJoin = "round";
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = INK;
    ctx.fillStyle = "rgba(20,14,8,.28)";
    ctx.beginPath();
    ctx.ellipse(1, 11, v.capital ? 20 : 16, 5, 0, 0, TAU);
    ctx.fill();
    if (il.special === "otag") this.tent(ctx, color);
    else if (!v.owner) this.yurts(ctx, v.fort);
    else this.castle(ctx, color, v);
    ctx.restore();
  }

  /** Free provinces are camps of felt tents. */
  yurts(ctx, fort) {
    const yurt = (x, y, r) => {
      ctx.beginPath();
      ctx.moveTo(x - r, y + r * 0.62);
      ctx.lineTo(x - r, y);
      ctx.quadraticCurveTo(x - r * 0.7, y - r * 0.95, x, y - r);
      ctx.quadraticCurveTo(x + r * 0.7, y - r * 0.95, x + r, y);
      ctx.lineTo(x + r, y + r * 0.62);
      ctx.closePath();
      ctx.fillStyle = "#efe3c4";
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - r, y);
      ctx.lineTo(x + r, y);
      ctx.strokeStyle = "#9a5a3c";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.fillStyle = "#5b3b28";
      ctx.fillRect(x - r * 0.2, y + r * 0.08, r * 0.4, r * 0.54);
    };
    yurt(-7.5, 2, 6.6);
    yurt(8.5, 1, 6);
    yurt(0.5, 6, 8);
    if (fort > 0) {
      ctx.beginPath();
      ctx.moveTo(-17, 12.4);
      for (let i = 0; i <= 8; i++) ctx.lineTo(-17 + i * 4.25, i % 2 ? 8.6 : 12.4);
      ctx.strokeStyle = "#5b3b28";
      ctx.stroke();
      ctx.strokeStyle = INK;
    }
  }

  tent(ctx, color) {
    ctx.beginPath();
    ctx.moveTo(-20, 12);
    ctx.quadraticCurveTo(-9, 2, 0, -20);
    ctx.quadraticCurveTo(9, 2, 20, 12);
    ctx.closePath();
    ctx.fillStyle = "#e9b93c";
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-9, 12);
    ctx.quadraticCurveTo(-3.4, 2, 0, -20);
    ctx.quadraticCurveTo(3.4, 2, 9, 12);
    ctx.closePath();
    ctx.fillStyle = color || "#b5402f";
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-3.6, 12);
    ctx.quadraticCurveTo(-1, 4, 0, -1);
    ctx.quadraticCurveTo(1, 4, 3.6, 12);
    ctx.closePath();
    ctx.fillStyle = "#2a1a10";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -22, 2.6, 0, TAU);
    ctx.fillStyle = "#fff0b8";
    ctx.fill();
    ctx.stroke();
  }

  castle(ctx, color, v) {
    const wall = "#e6d9bb",
      dark = "#b9a57f",
      roof = shade(color, -0.12);
    const tower = (x, base, w, h, pointed) => {
      ctx.fillStyle = wall;
      ctx.beginPath();
      ctx.rect(x - w / 2, base - h, w, h);
      ctx.fill();
      ctx.fillStyle = dark;
      ctx.fillRect(x + w * 0.1, base - h, w * 0.4, h);
      ctx.beginPath();
      ctx.rect(x - w / 2, base - h, w, h);
      ctx.stroke();
      ctx.beginPath();
      if (pointed) {
        ctx.moveTo(x - w * 0.72, base - h);
        ctx.lineTo(x, base - h - w * 1.05);
        ctx.lineTo(x + w * 0.72, base - h);
      } else {
        ctx.moveTo(x - w * 0.66, base - h);
        ctx.quadraticCurveTo(x - w * 0.6, base - h - w * 0.7, x, base - h - w * 0.86);
        ctx.quadraticCurveTo(x + w * 0.6, base - h - w * 0.7, x + w * 0.66, base - h);
      }
      ctx.closePath();
      ctx.fillStyle = roof;
      ctx.fill();
      ctx.stroke();
    };
    const big = v.capital;
    if (big) tower(0, 6, 10, 17, false);
    ctx.fillStyle = wall;
    ctx.beginPath();
    ctx.rect(big ? -15 : -11, 1, big ? 30 : 22, 10);
    ctx.fill();
    ctx.stroke();
    // Battlements grow with the fort level.
    ctx.fillStyle = wall;
    const teeth = big ? 7 : 5,
      left = big ? -15 : -11,
      width = big ? 30 : 22;
    for (let i = 0; i < teeth; i++) {
      ctx.beginPath();
      ctx.rect(left + (i * width) / teeth + 0.6, -1.8, width / teeth - 1.8, 3.4);
      ctx.fill();
      ctx.stroke();
    }
    const h = 11 + v.fort * 2.4;
    tower(left, 11, 7.4, h, true);
    if (v.fort > 0 || big) tower(-left, 11, 7.4, h, true);
    if (v.fort > 1) tower(left / 2, 11, 5.6, h - 5, true);
    if (v.fort > 2) tower(-left / 2, 11, 5.6, h - 5, true);
    ctx.fillStyle = "#3a2618";
    ctx.beginPath();
    ctx.moveTo(-2.6, 11);
    ctx.lineTo(-2.6, 7);
    ctx.arc(0, 7, 2.6, Math.PI, 0);
    ctx.lineTo(2.6, 11);
    ctx.fill();
  }

  /** Everything that moves: banners, smoke, marching hosts, cloud shadows, selection. */
  drawLive(now) {
    const { live: ctx, dpr, view, camera, world } = this,
      still = this.motion.matches,
      t = still ? 0 : now / 1000,
      size = this.townSize();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.over.width, this.over.height);
    this.transform(ctx);
    if (!still)
      for (const c of this.clouds) {
        const x = ((c.x + t * c.v) % (WORLD_W + 500)) - 250,
          y = c.y + Math.sin(t * 0.05 + c.r) * 14;
        for (const [ox, oy, r] of [[0, 0, 1], [0.8, 0.18, 0.72], [-0.7, 0.22, 0.66]]) {
          const g = ctx.createRadialGradient(x + ox * c.r, y + oy * c.r, 0, x + ox * c.r, y + oy * c.r, c.r * r);
          g.addColorStop(0, "rgba(12,20,24,.13)");
          g.addColorStop(1, "rgba(12,20,24,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x + ox * c.r, y + oy * c.r, c.r * r, 0, TAU);
          ctx.fill();
        }
      }
    // Valid targets glow while an order is being given.
    if (view.targets?.size) {
      const beat = 0.5 + 0.5 * Math.sin(t * 4.2);
      ctx.fillStyle = "rgba(9,14,12,.42)";
      for (const il of world.ils) if (!view.targets.has(il.id)) ctx.fill(this.paths.il[il.id]);
      ctx.lineWidth = 3 / camera.scale + 1;
      ctx.strokeStyle = `rgba(255,232,160,${0.55 + beat * 0.45})`;
      for (const id of view.targets) ctx.stroke(this.paths.il[id]);
    }
    if (this.hover !== null && this.hover !== undefined && this.hover !== this.selected) {
      ctx.fillStyle = "rgba(255,250,230,.12)";
      ctx.fill(this.paths.il[this.hover]);
    }
    if (this.selected !== null && this.selected !== undefined) {
      const path = this.paths.il[this.selected];
      ctx.fillStyle = "rgba(255,248,222,.16)";
      ctx.fill(path);
      ctx.strokeStyle = "#1b120a";
      ctx.lineWidth = 5.4 / camera.scale + 1;
      ctx.stroke(path);
      ctx.strokeStyle = "#fff1c0";
      ctx.lineWidth = 2.6 / camera.scale + 0.6;
      ctx.stroke(path);
    }
    // The bright front of a colour that is taking a province.
    if (this.change)
      for (const item of this.change.items) {
        if (item.k <= 0 || item.k >= 1) continue;
        ctx.save();
        ctx.clip(this.paths.il[item.id]);
        ctx.strokeStyle = `rgba(255,246,214,${0.85 * (1 - item.k)})`;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(item.x, item.y, item.reach * item.k * (2 - item.k), 0, TAU);
        ctx.stroke();
        ctx.restore();
      }
    // What the neighbours plan next shows only after this year's borders stand.
    else if (!this.next) for (const a of view.arrows || []) this.drawArrow(ctx, a, t);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // The bright outline must not run over the names beside it.
    const chosen = world.ils[this.selected];
    if (chosen) {
      const p = this.toScreen(chosen.x, chosen.y);
      for (const id of chosen.neighbors) this.drawName(ctx, id);
      this.drawTown(ctx, p.x, p.y, size, chosen, view.ils[chosen.id]);
      this.drawName(ctx, chosen.id);
    }
    // The flag of a town falls when the new colour reaches it, not before.
    const unmoved = new Set((this.change?.items || []).filter((item) => item.reach * item.k * (2 - item.k) <= item.town).map((item) => item.id));
    for (const il of world.ils) {
      const v = unmoved.has(il.id) ? this.change.before.ils[il.id] : view.ils[il.id],
        p = this.toScreen(il.x, il.y);
      if (p.x < -50 || p.y < -50 || p.x > this.w + 50 || p.y > this.h + 50) continue;
      if (v.owner) this.drawBanner(ctx, p.x, p.y, size, v, t + il.id * 1.7);
      if (v.unrest) this.drawUnrest(ctx, p.x, p.y, size, t + il.id);
      if (v.badge) this.drawBadge(ctx, p.x, p.y, size, v.badge);
    }
    if (view.tags) for (const [id, tag] of view.tags) {
      const p = this.toScreen(world.ils[id].x, world.ils[id].y);
      this.drawTag(ctx, p.x, p.y - size * 1.05, tag);
    }
    for (const m of [...this.marches]) {
      const k = clamp((now - m.start) / m.time, 0, 1);
      this.drawMarch(ctx, m, k, t);
      if (k >= 1 && !this.next) this.marches.splice(this.marches.indexOf(m), 1);
    }
    if (this.ballot) this.drawBallot(ctx, now, size);
  }

  drawBallot(ctx, now, size) {
    const { row, need, start } = this.ballot,
      tent = this.world.ils[this.world.centre],
      e = this.toScreen(tent.x, tent.y),
      r = clamp(size * 0.24, 5, 8.5);
    let sum = 0,
      last = start;
    if (now < start) return;
    for (const token of row) {
      const k = clamp((now - token.start) / VOTE_FLIGHT_MS, 0, 1);
      if (k >= 1) {
        sum += token.n;
        last = Math.max(last, token.start + VOTE_FLIGHT_MS);
        continue;
      }
      if (k <= 0) continue;
      const il = this.world.ils[token.from],
        a = this.toScreen(il.x, il.y),
        u = k * k * (3 - 2 * k),
        lift = Math.min(90, Math.hypot(e.x - a.x, e.y - a.y) * 0.34);
      ctx.beginPath();
      ctx.arc(a.x + (e.x - a.x) * u, a.y + (e.y - a.y) * u - Math.sin(u * Math.PI) * lift, r * (token.n > 1 ? 1.35 : 1), 0, TAU);
      ctx.fillStyle = token.color;
      ctx.fill();
      ctx.strokeStyle = "#fff3d6";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    // The tent answers each arrival with a ring.
    const since = (now - last) / 260;
    if (sum && since < 1) {
      ctx.beginPath();
      ctx.arc(e.x, e.y, size * (0.5 + since * 0.7), 0, TAU);
      ctx.strokeStyle = `rgba(255,232,160,${0.8 * (1 - since)})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    this.drawTag(ctx, e.x, e.y - size * 1.25, { text: `${sum} / ${need}`, tone: sum >= need ? "good" : "plain" });
    if (now > start + VOTE_SPREAD_MS + VOTE_FLIGHT_MS + 1500) this.ballot = null;
  }

  drawBanner(ctx, x, y, size, v, t) {
    const house = view_house(this.view, v.owner),
      s = (size / 30) * (v.capital ? 1.2 : 0.92),
      px = x + size * (v.capital ? 0 : 0.36),
      top = y - size * (v.capital ? 1.06 : 0.84);
    ctx.save();
    ctx.translate(px, top);
    ctx.scale(s, s);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 16);
    ctx.lineTo(0, -9);
    ctx.stroke();
    const wave = (k) => Math.sin(t * 3.1 + k * 1.9) * 1.1 * k;
    ctx.beginPath();
    ctx.moveTo(0, -9);
    for (let i = 1; i <= 5; i++) ctx.lineTo(i * 3.7, -9 + wave(i / 5));
    ctx.lineTo(14.6, -2.6 + wave(0.9));
    ctx.lineTo(18.5, 3.6 + wave(1));
    for (let i = 4; i >= 0; i--) ctx.lineTo(i * 3.7, 3.6 + wave(i / 5));
    ctx.closePath();
    ctx.fillStyle = house.color;
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.stroke();
    if (s > 0.62) {
      ctx.translate(2.2, -8.2 + wave(0.4));
      ctx.scale(0.45, 0.45);
      ctx.strokeStyle = "#fff3d6";
      ctx.lineWidth = 3;
      ctx.lineJoin = "round";
      ctx.stroke(tamgaPath(house.tamga));
    }
    ctx.restore();
  }

  drawUnrest(ctx, x, y, size, t) {
    // Smoke over a restless town.
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.35 + i / 3) % 1;
      ctx.fillStyle = `rgba(44,32,26,${0.42 * (1 - k)})`;
      ctx.beginPath();
      ctx.arc(x - size * 0.34 + Math.sin(k * 5 + i) * 3, y - size * 0.3 - k * size * 0.9, size * (0.1 + k * 0.16), 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = "#e0602f";
    ctx.beginPath();
    ctx.arc(x - size * 0.34, y - size * 0.22, size * 0.09 + Math.sin(t * 9) * 0.6, 0, TAU);
    ctx.fill();
  }

  /** A small round sign beside the town: special place, threat, building work. */
  drawBadge(ctx, x, y, size, badge) {
    const r = clamp(size * 0.3, 7.5, 12),
      bx = x - size * 0.62,
      by = y - size * 0.36;
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, TAU);
    ctx.fillStyle = badge.fill || "#f3e4bd";
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.save();
    ctx.translate(bx - r * 0.68, by - r * 0.68);
    ctx.scale((r * 1.36) / 24, (r * 1.36) / 24);
    ctx.strokeStyle = badge.ink || INK;
    ctx.lineWidth = 2.8;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke(badge.path);
    ctx.restore();
  }

  /** The number that matters for the order being given: a chance, a mood. */
  drawTag(ctx, x, y, { text, tone }) {
    ctx.font = '800 15px "Alegreya Sans", "Segoe UI", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const w = ctx.measureText(text).width + 16,
      h = 23;
    ctx.beginPath();
    // Phones from before 2022 have no rounded boxes on a canvas; a plain one reads as well.
    if (ctx.roundRect) ctx.roundRect(x - w / 2, y - h / 2, w, h, 6);
    else ctx.rect(x - w / 2, y - h / 2, w, h);
    ctx.fillStyle = { good: "#3f6a2a", warn: "#9a6a12", bad: "#8f2b22" }[tone] || "#2c3b32";
    ctx.fill();
    ctx.strokeStyle = "#fff1c8";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = "#fff6de";
    ctx.fillText(text, x, y + 1);
    ctx.textBaseline = "alphabetic";
  }

  curve(from, to) {
    const a = this.world.ils[from],
      b = this.world.ils[to],
      dx = b.x - a.x,
      dy = b.y - a.y,
      d = Math.hypot(dx, dy) || 1,
      bend = Math.min(26, d * 0.16);
    const sx = a.x + (dx / d) * 20,
      sy = a.y + (dy / d) * 20,
      ex = b.x - (dx / d) * 21,
      ey = b.y - (dy / d) * 21;
    return { sx, sy, ex, ey, cx: (sx + ex) / 2 - (dy / d) * bend, cy: (sy + ey) / 2 + (dx / d) * bend };
  }

  /** What a neighbour means to do next year, drawn before it happens. */
  drawArrow(ctx, a, t) {
    const c = this.curve(a.from, a.to),
      angle = Math.atan2(c.ey - c.cy, c.ex - c.cx),
      width = a.mine ? 8 : 5;
    ctx.lineCap = "butt";
    ctx.beginPath();
    ctx.moveTo(c.sx, c.sy);
    ctx.quadraticCurveTo(c.cx, c.cy, c.ex, c.ey);
    ctx.strokeStyle = "rgba(24,14,8,.8)";
    ctx.lineWidth = width + 3;
    ctx.stroke();
    ctx.strokeStyle = a.color;
    ctx.lineWidth = width;
    ctx.stroke();
    ctx.setLineDash([9, 9]);
    ctx.lineDashOffset = -t * 16;
    ctx.strokeStyle = "rgba(255,244,214,.75)";
    ctx.lineWidth = width * 0.34;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.save();
    ctx.translate(c.ex, c.ey);
    ctx.rotate(angle);
    const h = width * 1.75;
    ctx.beginPath();
    ctx.moveTo(h * 0.95, 0);
    ctx.lineTo(-h * 0.5, -h);
    ctx.lineTo(-h * 0.15, 0);
    ctx.lineTo(-h * 0.5, h);
    ctx.closePath();
    ctx.fillStyle = a.color;
    ctx.fill();
    ctx.strokeStyle = "rgba(24,14,8,.9)";
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();
    ctx.lineCap = "round";
  }

  drawMarch(ctx, m, k, t) {
    const c = this.curve(m.from, m.to),
      e = k * k * (3 - 2 * k);
    const at = (u) => {
      const x = (1 - u) ** 2 * c.sx + 2 * (1 - u) * u * c.cx + u * u * c.ex,
        y = (1 - u) ** 2 * c.sy + 2 * (1 - u) * u * c.cy + u * u * c.ey;
      return this.toScreen(x, y);
    };
    const r = clamp(5 * this.camera.scale, 3, 6.4);
    for (let i = 0; i < 9; i++) {
      const u = clamp(e * 1.18 - i * 0.032, 0, 1),
        p = at(u),
        side = ((i % 3) - 1) * r * 1.5;
      ctx.beginPath();
      ctx.arc(p.x + side, p.y + (i % 2) * r + Math.abs(Math.sin(t * 11 + i)) * -2, r * 0.82, 0, TAU);
      ctx.fillStyle = m.color;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }
  }
}

function view_house(view, id) {
  return view.houses[id] || { color: "#777777", tamga: "ocak" };
}
