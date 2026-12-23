// Turns the generator's cell labels into smooth outlines the renderer can fill
// and stroke at any zoom. Neighbouring provinces share the very same arc, so
// there are no gaps or double borders. No DOM: Path2D is created by map.js.
import { CELL, GRID_W, GRID_H, SEA, LAKE, WORLD_W, WORLD_H, stream } from "./world.js";

const ISLET = 254;

/** Border arcs between different labels, cut at junctions. */
function traceArcs(cells) {
  const W = GRID_W,
    H = GRID_H,
    V = W + 1;
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? SEA : cells[y * W + x]);
  // Edge e = vertex*2 (going right) or vertex*2+1 (going down).
  const total = V * (H + 1) * 2,
    border = new Uint8Array(total);
  for (let y = 0; y <= H; y++)
    for (let x = 0; x <= W; x++) {
      const v = y * V + x;
      if (x < W && at(x, y - 1) !== at(x, y)) border[v * 2] = 1;
      if (y < H && at(x - 1, y) !== at(x, y)) border[v * 2 + 1] = 1;
    }
  const around = (v) => {
    const x = v % V,
      y = (v / V) | 0,
      out = [];
    if (x < W && border[v * 2]) out.push([v * 2, v + 1, 0]);
    if (y < H && border[v * 2 + 1]) out.push([v * 2 + 1, v + V, 1]);
    if (x > 0 && border[(v - 1) * 2]) out.push([(v - 1) * 2, v - 1, 2]);
    if (y > 0 && border[(v - V) * 2 + 1]) out.push([(v - V) * 2 + 1, v - V, 3]);
    return out;
  };
  const sides = (v, dir) => {
    const x = v % V,
      y = (v / V) | 0;
    // [label on the left hand, label on the right hand] while walking.
    if (dir === 0) return [at(x, y - 1), at(x, y)];
    if (dir === 1) return [at(x, y), at(x - 1, y)];
    if (dir === 2) return [at(x - 1, y), at(x - 1, y - 1)];
    return [at(x - 1, y - 1), at(x, y - 1)];
  };
  const used = new Uint8Array(total),
    arcs = [];
  const walk = (start, first, isNode) => {
    const [left, right] = sides(start, first[2]);
    const points = [start];
    let v = start,
      step = first;
    for (;;) {
      used[step[0]] = 1;
      v = step[1];
      points.push(v);
      if (v === start || isNode(v)) break;
      step = around(v).find((s) => !used[s[0]]);
      if (!step) break;
    }
    arcs.push({ left, right, points, closed: points[points.length - 1] === start && !isNode(start) });
  };
  const degree = new Uint8Array(V * (H + 1));
  for (let v = 0; v < degree.length; v++) {
    const x = v % V,
      y = (v / V) | 0;
    degree[v] =
      (x < W ? border[v * 2] : 0) + (y < H ? border[v * 2 + 1] : 0) + (x > 0 ? border[(v - 1) * 2] : 0) + (y > 0 ? border[(v - V) * 2 + 1] : 0);
  }
  const isNode = (v) => degree[v] > 2;
  for (let v = 0; v < degree.length; v++) if (degree[v] > 2) for (const s of around(v)) if (!used[s[0]]) walk(v, s, isNode);
  for (let v = 0; v < degree.length; v++) if (degree[v] === 2) for (const s of around(v)) if (!used[s[0]]) walk(v, s, isNode);
  return arcs;
}

function relax(points, closed, rounds) {
  let list = points;
  const n = list.length;
  if (n < 4) return list;
  for (let r = 0; r < rounds; r++) {
    const next = new Array(n);
    for (let i = 0; i < n; i++) {
      if (!closed && (i === 0 || i === n - 1)) {
        next[i] = list[i];
        continue;
      }
      // A closed ring repeats its first point at the end.
      const a = list[i === 0 ? n - 2 : i - 1],
        b = list[i],
        c = list[i === n - 1 ? 1 : i + 1];
      next[i] = [(a[0] + b[0] * 2 + c[0]) / 4, (a[1] + b[1] * 2 + c[1]) / 4];
    }
    list = next;
  }
  return list;
}

function thin(points, every) {
  const out = [];
  for (let i = 0; i < points.length - 1; i += every) out.push(points[i]);
  out.push(points[points.length - 1]);
  return out;
}

function smoothArc(arc, rounds = 5) {
  const V = GRID_W + 1;
  const points = arc.points.map((v) => [(v % V) * CELL, ((v / V) | 0) * CELL]);
  const soft = relax(points, arc.closed, rounds);
  return soft.length > 9 ? thin(soft, 2) : soft;
}

/** Closed rings of one label, walking with the label on the left. */
function ringsOf(label, arcs) {
  const starts = new Map(),
    rows = [];
  arcs.forEach((arc, index) => {
    if (arc.left === label) rows.push({ index, line: arc.line, from: arc.points[0], to: arc.points[arc.points.length - 1] });
    if (arc.right === label) rows.push({ index, line: [...arc.line].reverse(), from: arc.points[arc.points.length - 1], to: arc.points[0] });
  });
  for (const row of rows) {
    if (!starts.has(row.from)) starts.set(row.from, []);
    starts.get(row.from).push(row);
  }
  const rings = [];
  for (const row of rows) {
    if (row.used) continue;
    const ring = [];
    let current = row;
    while (current && !current.used) {
      current.used = true;
      for (let i = 0; i < current.line.length - 1; i++) ring.push(current.line[i]);
      if (current.to === row.from) break;
      current = (starts.get(current.to) || []).find((r) => !r.used);
    }
    if (ring.length > 2) rings.push(ring);
  }
  return rings;
}

function maskRings(test) {
  const cells = new Uint8Array(GRID_W * GRID_H);
  for (let c = 0; c < cells.length; c++) cells[c] = test(c) ? 1 : 0;
  return traceArcs(cells)
    .filter((arc) => arc.points.length > 24)
    .map((arc) => smoothArc(arc, 9));
}

function riverPieces(rivers) {
  const pieces = [];
  for (const river of rivers) {
    let points = river.map((p) => [p.x, p.y]);
    points = relax(points, false, 6);
    const widths = river.map((p) => p.w);
    // Draw from mouth to spring in short overlapping runs that get thinner.
    for (let i = 0; i < points.length - 1; i += 8) {
      const line = points.slice(i, Math.min(points.length, i + 9));
      if (line.length < 2) break;
      const w = widths[Math.min(widths.length - 1, i + 4)];
      const taper = Math.min(1, (points.length - i) / 22);
      pieces.push({ line, width: Math.max(0.9, Math.min(5.2, w * 0.05)) * (0.35 + 0.65 * taper) });
    }
  }
  return pieces;
}

/** Scattered relief marks, kept away from towns so names stay readable. */
function scatter(world) {
  const random = stream(`${world.seed}:marks`),
    towns = world.ils,
    peaks = [],
    trees = [];
  const far = (list, x, y, r) => list.every((p) => (p.x - x) ** 2 + (p.y - y) ** 2 > r * r);
  const clearOfTowns = (x, y, r) => towns.every((t) => {
    const dy = y - t.y;
    // Names sit under the town: keep a wider lane there.
    return Math.abs(x - t.x) > (dy > 0 && dy < 40 ? 48 : r) || Math.abs(dy) > (dy > 0 ? 42 : r);
  });
  const order = [];
  for (let c = 0; c < world.label.length; c += 7) if (world.label[c] !== SEA && world.label[c] !== LAKE) order.push(c);
  order.sort((a, b) => world.height[b] - world.height[a]);
  for (const c of order) {
    const h = world.height[c];
    if (h < 0.4 || peaks.length > 150) break;
    const x = ((c % GRID_W) + 0.5) * CELL,
      y = (((c / GRID_W) | 0) + 0.5) * CELL,
      size = 9 + Math.min(1, (h - 0.4) * 2.4) * 11;
    if (world.shore[c] < 5 || !clearOfTowns(x, y, 26) || !far(peaks, x, y, size * 1.18)) continue;
    peaks.push({ x, y, size, lean: random() });
  }
  for (let tries = 0; tries < 5200 && trees.length < 420; tries++) {
    const c = Math.floor(random() * world.label.length),
      l = world.label[c];
    if (l === SEA || l === LAKE || world.shore[c] < 3) continue;
    const forest = world.ils[l - 1].terrain === "orman";
    if (random() > (forest ? 0.95 : world.moist[c] > 0.62 ? 0.16 : 0.02)) continue;
    const x = ((c % GRID_W) + 0.5) * CELL,
      y = (((c / GRID_W) | 0) + 0.5) * CELL;
    if (world.height[c] > 0.44 || !clearOfTowns(x, y, 24) || !far(trees, x, y, 8.5) || !far(peaks, x, y, 15)) continue;
    trees.push({ x, y, size: 4.4 + random() * 2.2, kind: random() < 0.6 ? 0 : 1 });
  }
  peaks.sort((a, b) => a.y - b.y);
  trees.sort((a, b) => a.y - b.y);
  return { peaks, trees };
}

export function buildGeometry(world) {
  const cells = new Uint8Array(world.label);
  for (let c = 0; c < cells.length; c++) if (world.islets[c]) cells[c] = ISLET;
  const arcs = traceArcs(cells);
  for (const arc of arcs) arc.line = smoothArc(arc);
  const rings = world.ils.map((il) => ringsOf(il.id + 1, arcs));
  const isLand = (l) => l !== SEA && l !== LAKE;
  const waves = [4.5, 9, 15].map((limit) => {
    // Distance to land: the generator stores distance to water, so grow from land here.
    return maskRings((c) => world.offshore[c] <= limit);
  });
  // The part of the sheet that holds the provinces: left, top, right, bottom.
  const box = [WORLD_W, WORLD_H, 0, 0];
  for (const [x, y] of rings.flat(2)) {
    box[0] = Math.min(box[0], x);
    box[1] = Math.min(box[1], y);
    box[2] = Math.max(box[2], x);
    box[3] = Math.max(box[3], y);
  }
  return {
    box,
    arcs: arcs.map((a) => ({ left: a.left, right: a.right, line: a.line, coast: isLand(a.left) !== isLand(a.right) })),
    rings,
    islets: ringsOf(ISLET, arcs),
    lakes: ringsOf(LAKE, arcs),
    waves,
    rivers: riverPieces(world.rivers),
    ...scatter(world),
    width: WORLD_W,
    height: WORLD_H,
  };
}
