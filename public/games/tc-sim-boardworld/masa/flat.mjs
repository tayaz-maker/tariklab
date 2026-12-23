/**
 * The same table drawn flat on a 2D canvas, for devices without usable WebGL and for
 * players who prefer it. Same data and the same controls as table.mjs, so the page
 * never needs to know which one is on screen.
 */
import { freePart, placeLabels } from "./view.mjs";

const CITIES = { istanbul: () => import("./geo-istanbul.mjs"), ankara: () => import("./geo-ankara.mjs"), izmir: () => import("./geo-izmir.mjs") };
const NAMES = { deniz: [0, 46], ilce: [1.15, 26], kopru: [2.6, 38], su: [1.3, 24], simge: [4.2, 34], yesil: [4, 16], semt: [5, 12] };
const DAY = { sea: "#8fc3cb", shore: "#b7dbdc", quiet: "#cfd6c4", quietLine: "#b3bda9", land: ["#ece5cf", "#e6e2c9", "#efe2c8", "#e3e5cf"], line: "#a9a78f", green: ["#c3d9a4", "#a9c793", "#b4c7a5", "#cfcf9e"], main: "#d9a24e", street: "#ffffff", rail: "#6d6a63", river: "#8fc3cb", houses: "rgba(120,96,72,.20)", strip: "#7d8588" };
const NIGHT = { sea: "#12343f", shore: "#1c4a55", quiet: "#223a38", quietLine: "#31504c", land: ["#3a4740", "#38443f", "#3e463d", "#364640"], line: "#5d6b60", green: ["#2f4a37", "#294231", "#2b4334", "#3b4632"], main: "#c08a3e", street: "#68726a", rail: "#8a867c", river: "#1c4a55", houses: "rgba(255,206,130,.20)", strip: "#59646a" };

export async function createFlat({ host, labels, still = false, onSelect = () => {}, onView = () => {} }) {
  const canvas = document.createElement("canvas");
  canvas.className = "masa-canvas masa-flat";
  canvas.setAttribute("aria-hidden", "true");
  host.prepend(canvas);
  const g = canvas.getContext("2d");
  const box = { w: 1, h: 1, top: 0, right: 0, bottom: 0, left: 0 }, view = { x: 500, y: 360, z: 1 }, goal = { ...view };
  const cities = new Map();
  let shown = null, state = null, wanted = null, raf = 0, dead = false, paused = false, plates = [], named = [], tongue = "", hop = null, last = 0, hover = null;

  const decode = (flat) => { const out = []; let x = 0, y = 0; for (let i = 0; i < flat.length; i += 2) out.push([(x += flat[i]) / 10, (y += flat[i + 1]) / 10]); return out; };
  const trace = (path, pts, close) => { pts.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y))); if (close) path.closePath(); };
  const area = (polys) => { const path = new Path2D(); for (const rings of polys) for (const ring of rings) trace(path, decode(ring), true); return path; };
  async function open(id) {
    const d = (await CITIES[id]()).default, lines = [new Path2D(), new Path2D(), new Path2D(), new Path2D()], greens = [[], [], [], []], houses = new Path2D(), strips = new Path2D(), lakes = new Path2D();
    for (const [code, , flat] of d.roads) trace(lines[code], decode(flat));
    for (const [code, , rings] of d.parks) greens[code].push(rings);
    for (const [, rings] of d.lakes) for (const ring of rings) trace(lakes, decode(ring), true);
    for (const [ax, ay, bx, by] of [...d.runways, ...d.spans.map((s) => s.slice(1))]) { strips.moveTo(ax, ay); strips.lineTo(bx, by); }
    for (let i = 0; i < d.built.length; i += 8) {
      const x = d.built[i] / 10, y = d.built[i + 1] / 10, w = d.built[i + 2] / 20, h = d.built[i + 3] / 20, a = d.built[i + 5] / 50, c = Math.cos(a), s = Math.sin(a);
      [[-w, -h], [w, -h], [w, h], [-w, h]].forEach(([u, v], k) => { const X = x + u * c - v * s, Y = y + u * s + v * c; if (k) houses.lineTo(X, Y); else houses.moveTo(X, Y); });
      houses.closePath();
    }
    return {
      id, W: d.size[0], H: d.size[1], lines, houses, strips, lakes, greens: greens.map(area), context: area(d.context.flatMap((c) => c.p)),
      tiles: Object.entries(d.tiles).map(([key, t], i) => ({ id: key, name: t.n, at: t.c, path: area(t.p), hue: i % 4 })),
      ferry: d.ferry.map((flat) => { const p = new Path2D(); for (let i = 0; i < flat.length; i += 2) { const at = [flat[i] / 10, flat[i + 1] / 10]; if (i) p.lineTo(...at); else p.moveTo(...at); } return p; }),
      names: [...d.context.map((c) => ["ilce", c.n, ...c.c, 0]), ...d.labels].map(([kind, text, x, y]) => ({ kind, text, at: [x, y] })),
    };
  }

  // ---- View ----
  const free = () => freePart(box);
  const least = () => { const f = free(); return shown ? Math.min(f.w / shown.W, f.h / shown.H) : 1; };
  function limit() {
    if (!shown) return;
    const f = free();
    goal.z = Math.min(9, Math.max(least(), goal.z));
    const hw = f.w / goal.z / 2, hh = f.h / goal.z / 2;
    goal.x = hw * 2 >= shown.W ? shown.W / 2 : Math.min(shown.W - hw * 0.4, Math.max(hw * 0.4, goal.x));
    goal.y = hh * 2 >= shown.H ? shown.H / 2 : Math.min(shown.H - hh * 0.4, Math.max(hh * 0.4, goal.y));
  }
  /** A comfortable reading size for one district and its neighbours, whatever the shape of the gap. */
  const reach = () => { const f = free(); return Math.max(least() * 1.6, Math.min(4.2, Math.sqrt(f.w * f.h) / 115)); };
  const toScreen = (x, y) => { const f = free(); return [f.x + (x - view.x) * view.z, f.y + (y - view.y) * view.z]; };
  const toMap = (px, py) => { const f = free(); return [view.x + (px - f.x) / view.z, view.y + (py - f.y) / view.z]; };
  function focus(id) {
    const t = shown?.tiles.find((k) => k.id === id);
    if (!t) return;
    [goal.x, goal.y] = t.at;
    if (goal.z < reach() * 0.6 || goal.z > reach() * 2.4) goal.z = reach();
    limit(); wake();
  }
  function frameIds(ids) {
    const pts = ids.map((id) => shown?.tiles.find((t) => t.id === id)?.at).filter(Boolean);
    if (pts.length < 2) return focus(ids.at(-1));
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), f = free();
    goal.x = (Math.min(...xs) + Math.max(...xs)) / 2; goal.y = (Math.min(...ys) + Math.max(...ys)) / 2;
    goal.z = Math.min(reach() * 1.2, f.w / (Math.max(...xs) - Math.min(...xs) + 70), f.h / (Math.max(...ys) - Math.min(...ys) + 60));
    limit(); wake();
  }

  // ---- Drawing ----
  function draw() {
    if (!shown || box.w < 2) return;
    const k = Math.min(2, devicePixelRatio || 1), f = free(), hour = (state.minute || 0) / 60, dark = hour < 6 || hour >= 20, c = dark ? NIGHT : DAY, z = view.z;
    if (canvas.width !== Math.round(box.w * k) || canvas.height !== Math.round(box.h * k)) { canvas.width = Math.round(box.w * k); canvas.height = Math.round(box.h * k); }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = "#0b2a26"; g.fillRect(0, 0, canvas.width, canvas.height);
    g.setTransform(z * k, 0, 0, z * k, (f.x - view.x * z) * k, (f.y - view.y * z) * k);
    g.fillStyle = "#4a2b1a"; g.fillRect(-16, -16, shown.W + 32, shown.H + 32);
    g.strokeStyle = "#c9b896"; g.lineWidth = 0.9; g.strokeRect(-9, -9, shown.W + 18, shown.H + 18);
    g.save(); g.beginPath(); g.rect(0, 0, shown.W, shown.H); g.clip();
    g.fillStyle = c.sea; g.fillRect(0, 0, shown.W, shown.H);
    g.lineJoin = g.lineCap = "round";
    g.strokeStyle = c.shore; g.lineWidth = 5; g.stroke(shown.context); for (const t of shown.tiles) g.stroke(t.path);
    g.fillStyle = c.quiet; g.fill(shown.context, "evenodd"); g.strokeStyle = c.quietLine; g.lineWidth = 0.7; g.stroke(shown.context);
    for (const t of shown.tiles) {
      g.fillStyle = t.id === state.selected || t.id === hover ? (dark ? "#55655a" : "#fbf4de") : c.land[t.hue]; g.fill(t.path, "evenodd");
    }
    shown.greens.forEach((p, i) => { g.fillStyle = c.green[i]; g.fill(p, "evenodd"); });
    g.fillStyle = c.river; g.fill(shown.lakes, "evenodd");
    if (z > 1.6) { g.fillStyle = c.houses; g.fill(shown.houses); }
    // Lines keep their weight on screen: never thicker than on the whole-city view.
    const thin = (w, px) => Math.min(w, px / z), dash = 7 / z;
    const line = (path, colour, w) => { g.strokeStyle = colour; g.lineWidth = w; g.stroke(path); };
    line(shown.lines[3], c.river, thin(1, 4)); if (z > 1.1) line(shown.lines[0], c.street, thin(0.95, 3.2)); line(shown.lines[2], c.rail, thin(0.45, 1.6)); line(shown.lines[1], c.main, thin(1.5, 4.6));
    line(shown.strips, c.strip, thin(1.7, 5.4));
    g.setLineDash([dash, dash]); for (const p of shown.ferry) line(p, dark ? "#6fa9b6" : "#3f7f92", thin(0.45, 1.3)); g.setLineDash([]);
    for (const t of shown.tiles) line(t.path, c.line, thin(0.6, 1.4));
    const here = shown.tiles.find((t) => t.id === state.here), chosen = shown.tiles.find((t) => t.id === state.selected);
    if (chosen && chosen !== here) line(chosen.path, dark ? "#fffdf4" : "#0f4ea3", thin(2, 3.6));
    if (here) line(here.path, dark ? "#ffb347" : "#d9372c", thin(2, 3.6));
    const path = (state.route || []).map((id) => shown.tiles.find((t) => t.id === id)?.at).filter(Boolean);
    if (path.length > 1) {
      g.setLineDash([0.1, 11 / z]); g.strokeStyle = "#b8231f"; g.lineWidth = 6 / z; g.beginPath(); g.moveTo(...path[0]);
      for (let i = 1; i < path.length; i++) { const [a, b] = [path[i - 1], path[i]]; g.quadraticCurveTo((a[0] + b[0]) / 2 - (b[1] - a[1]) * 0.16, (a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.16, ...b); }
      g.stroke(); g.setLineDash([]);
    }
    const token = hop ? hop.at : here?.at;
    if (token) { const r = 11 / z; g.fillStyle = "rgba(0,0,0,.28)"; g.beginPath(); g.arc(token[0], token[1] + r * 0.25, r, 0, 7); g.fill(); g.fillStyle = "#b8231f"; g.strokeStyle = "#fffdf4"; g.lineWidth = 2 / z; g.beginPath(); g.arc(token[0], token[1], r * 0.82, 0, 7); g.fill(); g.stroke(); }
    g.restore();
    place(f);
  }
  function place(f) {
    const rows = [], covered = [...(box.covered || [])], pin = shown.tiles.find((t) => t.id === state.here);
    if (pin) { const [x, y] = toScreen(...pin.at); covered.push([x - 11, y - 9, x + 11, y + 12]); }
    for (const l of plates) { if (!l.w) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; } const [x, y] = toScreen(...l.t.at), here = l.t.id === state.here; rows.push({ l, x, y: y - (here ? 15 : 0) + (here ? 0 : l.h / 2), w: l.w, h: l.h, weight: l.weight, distance: Math.hypot(x - f.x, y - f.y) }); }
    for (const l of named) {
      if (view.z < NAMES[l.n.kind][0]) { if (l.on) { l.on = false; l.el.classList.remove("is-on"); } continue; }
      if (!l.w) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }
      const [x, y] = toScreen(...l.n.at);
      rows.push({ l, x, y: y + l.h / 2, w: l.w, h: l.h, weight: NAMES[l.n.kind][1], distance: Math.hypot(x - f.x, y - f.y) });
    }
    const on = placeLabels(rows, { left: box.left + 4, top: box.top + 2, right: box.w - box.right - 4, bottom: box.h - box.bottom - 4 }, { max: 34, covered });
    for (const row of rows) {
      const show = on.has(row);
      if (show !== row.l.on) { row.l.on = show; row.l.el.classList.toggle("is-on", show); }
      if (show) row.l.el.style.transform = `translate3d(${row.x.toFixed(1)}px,${row.y.toFixed(1)}px,0)`;
      if (row.l.t) row.l.screen = show ? [row.x - row.w / 2, row.y - row.h, row.x + row.w / 2, row.y + 3] : null;
    }
  }
  function step(now) {
    raf = 0;
    if (dead || paused) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016), ease = still ? 1 : 1 - Math.exp(-dt * 9);
    last = now;
    for (const k of ["x", "y", "z"]) view[k] += (goal[k] - view[k]) * ease;
    if (hop) {
      hop.t += dt / 0.5;
      const a = hop.pts[hop.leg], b = hop.pts[hop.leg + 1], t = Math.min(1, hop.t), s = t * t * (3 - 2 * t);
      hop.at = [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];
      if (t >= 1) { hop.leg++; hop.t = 0; if (hop.leg >= hop.pts.length - 1) { const { done } = hop; hop = null; done(); } }
    }
    draw();
    onView({ city: shown?.id, z: view.z });
    if (hop || Math.abs(goal.x - view.x) + Math.abs(goal.y - view.y) > 0.05 || Math.abs(goal.z - view.z) > 0.002 * goal.z) raf = requestAnimationFrame(step);
  }
  const wake = () => { if (!raf && !dead && !paused) raf = requestAnimationFrame(step); };

  async function setState(next) {
    const before = state;
    state = { minute: 600, ...next };
    wanted = state.city;
    let c = cities.get(state.city);
    if (!c) { c = await open(state.city); if (dead) return; cities.set(state.city, c); }
    if (wanted !== c.id) return;
    if (shown !== c) {
      shown = c; tongue = ""; labels.replaceChildren();
      plates = c.tiles.map((t) => { const el = document.createElement("div"); el.className = "plaka"; el.innerHTML = "<i></i><b></b><span></span>"; el.children[1].textContent = t.name; labels.append(el); return { t, el, w: 0, on: false }; });
      named = c.names.map((n) => { const el = document.createElement("div"); el.className = `yer yer-${n.kind}`; labels.append(el); return { n, el, w: 0, on: false }; });
      goal.z = reach(); focus(state.selected || state.here || c.tiles[0].id); Object.assign(view, goal);
    } else if (before && (before.selected !== state.selected) && !hop) frameIds((state.route || []).length > 1 ? state.route : [state.selected]);
    const language = state.language || "tr";
    if (tongue !== language) { tongue = language; const k = Math.max(0, ["tr", "en", "pl"].indexOf(language)); for (const l of named) { l.el.textContent = Array.isArray(l.n.text) ? l.n.text[k] : l.n.text; l.w = 0; } }
    for (const l of plates) {
      const here = l.t.id === state.here, chosen = l.t.id === state.selected, marks = (state.marks || []).filter((m) => m.district === l.t.id);
      l.el.className = `plaka${here ? " is-here" : ""}${chosen ? " is-selected" : ""}`;
      l.el.children[0].innerHTML = here ? state.portrait || "" : ""; l.el.children[2].innerHTML = marks.map((m) => m.icon).join("");
      l.weight = (here ? 100 : 0) + (chosen ? 90 : 0) + marks.length * 40 + 50; l.w = 0; l.on = false;
    }
    wake();
  }
  function travel(path) {
    const pts = path.map((id) => shown?.tiles.find((t) => t.id === id)?.at).filter(Boolean);
    if (pts.length < 2 || still) return Promise.resolve();
    return new Promise((done) => { hop = { pts, leg: 0, t: 0, at: pts[0], done }; wake(); });
  }
  function zoom(factor, px, py) {
    const f = free(), a = toMap(px ?? f.x, py ?? f.y), was = goal.z;
    goal.z *= factor; limit();
    const k = 1 - was / goal.z;
    goal.x += (a[0] - goal.x) * k; goal.y += (a[1] - goal.y) * k; limit(); wake();
  }
  function resize() {
    const r = host.getBoundingClientRect();
    box.w = Math.max(1, Math.round(r.width)); box.h = Math.max(1, Math.round(r.height));
    limit(); Object.assign(view, goal); wake();
  }

  // ---- Hands ----
  const pointers = new Map();
  let grip = null;
  const local = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const probe = document.createElement("canvas").getContext("2d");
  const tileAt = (px, py) => {
    for (const l of plates) if (l.screen && px >= l.screen[0] && px <= l.screen[2] && py >= l.screen[1] && py <= l.screen[3]) return l.t;
    const [x, y] = toMap(px, py);
    return shown?.tiles.find((t) => probe.isPointInPath(t.path, x, y, "evenodd")) || null;
  };
  const mid = () => { const p = [...pointers.values()]; return [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length]; };
  const span = () => { const p = [...pointers.values()]; return p.length < 2 ? 0 : Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); };
  const regrip = (moved = 0) => { const m = mid(); grip = { m, at: toMap(...m), span: span(), z: view.z, moved }; };
  const down = (e) => { if (e.button > 0) return; canvas.setPointerCapture?.(e.pointerId); pointers.set(e.pointerId, local(e)); Object.assign(goal, view); regrip(grip?.moved || 0); };
  const move = (e) => {
    const p = local(e);
    if (!pointers.has(e.pointerId)) { if (e.pointerType === "mouse") { const id = tileAt(...p)?.id || null; if (id !== hover) { hover = id; canvas.style.cursor = id ? "pointer" : "grab"; wake(); } } return; }
    pointers.set(e.pointerId, p);
    const m = mid(), f = free();
    grip.moved = Math.max(grip.moved, Math.hypot(m[0] - grip.m[0], m[1] - grip.m[1]) + Math.abs(span() - grip.span));
    if (grip.moved < 7) return;
    if (grip.span && span()) goal.z = (grip.z * span()) / grip.span;
    goal.z = Math.min(9, Math.max(least(), goal.z));
    goal.x = grip.at[0] - (m[0] - f.x) / goal.z; goal.y = grip.at[1] - (m[1] - f.y) / goal.z;
    limit(); Object.assign(view, goal); wake();
  };
  const up = (e) => {
    if (!pointers.delete(e.pointerId)) return;
    if (pointers.size) return regrip(grip.moved);
    const tap = grip && grip.moved < 7 && e.type === "pointerup";
    grip = null;
    if (tap) { const t = tileAt(...local(e)); if (t) onSelect(t.id); }
  };
  const wheel = (e) => { e.preventDefault(); zoom(Math.exp(-e.deltaY * (e.ctrlKey ? 0.012 : 0.0016)), ...local(e)); };
  const leave = () => { if (hover) { hover = null; wake(); } };
  for (const [type, run, options] of [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up], ["pointerleave", leave], ["wheel", wheel, { passive: false }]]) canvas.addEventListener(type, run, options);
  const watcher = new ResizeObserver(resize);
  watcher.observe(host);
  resize();
  return {
    setState, focus, travel, zoom,
    fit: () => { if (shown) { goal.z = 0; limit(); wake(); } },
    look: (x, y, z) => { Object.assign(goal, { x, y, z }); Object.assign(view, goal); wake(); },
    insets: (next) => { if (["top", "right", "bottom", "left"].some((k) => Math.abs(box[k] - next[k]) > 1) || String(box.covered) !== String(next.covered)) { Object.assign(box, next); limit(); wake(); } },
    pause: (on) => { if (paused === on) return; paused = on; if (on) { cancelAnimationFrame(raf); raf = 0; } else wake(); },
    render: () => { Object.assign(view, goal); draw(); },
    info: () => ({ city: shown?.id, level: "flat", view: { ...view } }),
    locate: (id) => { const t = shown?.tiles.find((k) => k.id === id); return t ? toScreen(...t.at) : null; },
    destroy() { dead = true; cancelAnimationFrame(raf); watcher.disconnect(); labels.replaceChildren(); canvas.remove(); },
  };
}
