// HANEDANIAN world generator. Pure and deterministic: one seed, one country.
// No DOM, clock, storage or game rules here.
//
// The first version hashed "x:y" strings and lost the last character's
// influence on the high bits, so every world came out as vertical stripes.
// This one hashes integers with full avalanche; scripts/hanedanian-world.test.mjs
// measures that both directions vary equally.

export const WORLD_VERSION = 2;
export const WORLD_W = 1080;
export const WORLD_H = 960;
export const CELL = 3;
export const GRID_W = WORLD_W / CELL;
export const GRID_H = WORLD_H / CELL;
export const IL_COUNT = 42;
export const SEA = 0;
export const LAKE = 255;

export function hashSeed(value) {
  let hash = 2166136261;
  for (const char of String(value)) hash = Math.imul(hash ^ char.codePointAt(0), 16777619);
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35);
  return (hash ^ (hash >>> 16)) >>> 0;
}

/** A small seeded stream (mulberry32). */
export function stream(seed) {
  let n = (typeof seed === "number" ? seed : hashSeed(seed)) >>> 0;
  return () => {
    n = (n + 0x6d2b79f5) >>> 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2(x, y, salt) {
  let h = Math.imul(x, 0x27d4eb2d) ^ Math.imul(y, 0x165667b1) ^ salt;
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

const GRAD = Array.from({ length: 16 }, (_, i) => [
  Math.cos((i / 16) * Math.PI * 2),
  Math.sin((i / 16) * Math.PI * 2),
]);

/** Gradient noise in about -1..1. */
function noise(x, y, salt) {
  const ix = Math.floor(x),
    iy = Math.floor(y),
    fx = x - ix,
    fy = y - iy;
  const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10),
    v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const dot = (cx, cy, dx, dy) => {
    const g = GRAD[hash2(cx, cy, salt) & 15];
    return g[0] * dx + g[1] * dy;
  };
  const a = dot(ix, iy, fx, fy),
    b = dot(ix + 1, iy, fx - 1, fy),
    c = dot(ix, iy + 1, fx, fy - 1),
    d = dot(ix + 1, iy + 1, fx - 1, fy - 1);
  return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 1.55;
}

function fbm(x, y, salt, octaves = 4) {
  let sum = 0,
    amp = 0.5,
    total = 0;
  for (let i = 0; i < octaves; i++) {
    sum += noise(x, y, (salt + i * 7919) | 0) * amp;
    total += amp;
    amp *= 0.5;
    x *= 2.03;
    y *= 2.03;
  }
  return sum / total;
}

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Binary heap over cell indexes with float keys. */
class Heap {
  constructor(size) {
    this.items = new Int32Array(size);
    this.keys = new Float32Array(size);
    this.n = 0;
  }
  push(item, key) {
    if (this.n >= this.items.length) {
      const items = new Int32Array(this.items.length * 2),
        keys = new Float32Array(this.keys.length * 2);
      items.set(this.items);
      keys.set(this.keys);
      this.items = items;
      this.keys = keys;
    }
    let i = this.n++;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.keys[p] <= key) break;
      this.items[i] = this.items[p];
      this.keys[i] = this.keys[p];
      i = p;
    }
    this.items[i] = item;
    this.keys[i] = key;
  }
  pop() {
    const top = this.items[0];
    this.topKey = this.keys[0];
    const item = this.items[--this.n],
      key = this.keys[this.n];
    let i = 0;
    for (;;) {
      let c = i * 2 + 1;
      if (c >= this.n) break;
      if (c + 1 < this.n && this.keys[c + 1] < this.keys[c]) c++;
      if (this.keys[c] >= key) break;
      this.items[i] = this.items[c];
      this.keys[i] = this.keys[c];
      i = c;
    }
    this.items[i] = item;
    this.keys[i] = key;
    return top;
  }
}

const DX = [1, 0, -1, 0, 1, 1, -1, -1];
const DY = [0, 1, 0, -1, 1, -1, 1, -1];

function flood(mask, value, start, out) {
  const stack = [start];
  out[start] = 1;
  const cells = [];
  while (stack.length) {
    const c = stack.pop();
    cells.push(c);
    const x = c % GRID_W,
      y = (c / GRID_W) | 0;
    for (let k = 0; k < 4; k++) {
      const nx = x + DX[k],
        ny = y + DY[k];
      if (nx < 0 || ny < 0 || nx >= GRID_W || ny >= GRID_H) continue;
      const n = ny * GRID_W + nx;
      if (!out[n] && mask[n] === value) {
        out[n] = 1;
        stack.push(n);
      }
    }
  }
  return cells;
}

const TERRAINS = ["ova", "orman", "dag", "bozkir", "kiyi"];

/** Place names fit the land they sit on. All invented or generic. */
const IL_NAMES = {
  ova: ["Yeşilova", "Akpınar", "Kırkgöz", "Uluçınar", "Derebağ", "Söğütlü", "Kavaklı", "Başakköy", "Yedisu", "Karasu", "Akdere", "Değirmenönü", "Çayırbağı", "Üçoluk", "Balpınar", "Gülderesi"],
  orman: ["Karaorman", "Sarıçam", "Ardıçlı", "Cevizdibi", "Meşelik", "Kızılağaç", "Tilkidere", "Geyikgeçidi", "Kurtboğazı", "Çamlıbel", "Palamut", "Ihlamur", "Domuzdere", "Sedirlik"],
  dag: ["Göktepe", "Boztepe", "Demirkapı", "Kartalkaya", "Dumanlı", "Taşköprü", "Balkaya", "Karabel", "Yıldızdağı", "Çatalkaya", "Buzluca", "Kemerkaya", "Sarpkale", "Ayıini"],
  bozkir: ["Bozyayla", "Atçayırı", "Turnagöl", "Sazlık", "Tozluyurt", "Keklikli", "Kumkale", "Gökçebel", "Alacayurt", "Kervanyolu", "Yelören", "Tuzluca", "Doğanbey", "Kızılyurt"],
  kiyi: ["Limanköy", "Martıburnu", "Yelkenkaya", "Kumbağ", "İncesahil", "Fenerli", "Balıklıova", "Denizkapı", "Akburun", "Midyeli", "Poyraz", "Sığlık", "Yunuslu", "Mercanköy"],
};

/**
 * Ten names that every country has. Eight belong to the province around a special place, and the place is called
 * after it: Sokkum, Sokkum Geçidi. The other two go to the widest plain and to the narrowest bay.
 */
const PLACE_NAMES = { yayla: "Domalan", damar: "Yaraklı", sedir: "Dalıyarak", ocak: "Götaltı", han: "Amcıklı", gecit: "Sokkum", kule: "Yarakaltı", divan: "Otuzbirler" };
const PLAIN_NAME = "Döllük",
  BAY_NAME = "Daramcık";

/** Nine places worth fighting for. Keys are resolved to text by the language layer. */
export const SPECIALS = {
  otag: { terrain: null },
  yayla: { terrain: ["bozkir", "ova"] },
  damar: { terrain: ["dag"] },
  sedir: { terrain: ["orman"] },
  ocak: { terrain: ["dag", "bozkir"] },
  han: { terrain: ["ova", "bozkir", "kiyi"] },
  gecit: { terrain: ["dag"] },
  kule: { terrain: ["dag", "orman", "kiyi"] },
  divan: { terrain: null },
};

const HOUSE_COUNT = 8;

function shuffle(list, random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function landMask(seed, attempt) {
  const salt = hashSeed(`${seed}:land:${attempt}`) | 0,
    random = stream(`${seed}:coast:${attempt}`);
  // Gulfs bite in from the sea, capes push out: every country gets its own outline.
  const bites = Array.from({ length: 7 }, (_, i) => {
    const angle = random() * Math.PI * 2,
      reach = 0.7 + random() * 0.3;
    return {
      x: 0.5 + Math.cos(angle) * reach * 0.5,
      y: 0.5 + Math.sin(angle) * reach * 0.5,
      r: 0.07 + random() * 0.09,
      force: i < 4 ? -0.55 - random() * 0.4 : 0.25 + random() * 0.25,
    };
  });
  const value = (u, v) => {
    const nx = Math.abs(u - 0.5) / 0.46,
      ny = Math.abs(v - 0.5) / 0.46;
    let out = 1 - Math.pow(nx ** 2.4 + ny ** 2.4, 1 / 2.4);
    const px = u * GRID_W,
      py = v * GRID_H;
    out += fbm(px / 70, py / 70, salt, 5) * 0.5;
    for (const b of bites) {
      const d = ((u - b.x) ** 2 + (v - b.y) ** 2) / (b.r * b.r);
      if (d < 6) out += Math.exp(-d) * b.force;
    }
    return out;
  };
  // First pass on a coarse grid finds the mainland's frame; the second pass
  // centres it and stretches it to fill the sheet.
  const step = 6,
    cw = Math.ceil(GRID_W / step),
    ch = Math.ceil(GRID_H / step),
    values = new Float32Array(cw * ch);
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) values[y * cw + x] = value(((x + 0.5) * step) / GRID_W, ((y + 0.5) * step) / GRID_H);
  // Sea level is set by share, so every country is about the same size.
  const LEVEL = clamp([...values].sort((a, b) => a - b)[Math.floor(values.length * 0.47)], 0.02, 0.32);
  const rough = values.map((v) => (v > LEVEL ? 1 : 0));
  let frame = null,
    most = 0;
  const seen = new Uint8Array(cw * ch);
  for (let c = 0; c < rough.length; c++) {
    if (!rough[c] || seen[c]) continue;
    const stack = [c],
      box = [1e9, 1e9, -1, -1];
    seen[c] = 1;
    let n = 0;
    while (stack.length) {
      const k = stack.pop(),
        x = k % cw,
        y = (k / cw) | 0;
      n++;
      box[0] = Math.min(box[0], x);
      box[1] = Math.min(box[1], y);
      box[2] = Math.max(box[2], x);
      box[3] = Math.max(box[3], y);
      for (let d = 0; d < 4; d++) {
        const nx = x + DX[d],
          ny = y + DY[d];
        if (nx < 0 || ny < 0 || nx >= cw || ny >= ch) continue;
        const o = ny * cw + nx;
        if (rough[o] && !seen[o]) {
          seen[o] = 1;
          stack.push(o);
        }
      }
    }
    if (n > most) {
      most = n;
      frame = box;
    }
  }
  if (!frame) return null;
  const u0 = (frame[0] * step) / GRID_W,
    v0 = (frame[1] * step) / GRID_H,
    u1 = ((frame[2] + 1) * step) / GRID_W,
    v1 = ((frame[3] + 1) * step) / GRID_H;
  const scaleU = clamp((u1 - u0) / 0.9, 0.7, 1.12),
    scaleV = clamp((v1 - v0) / 0.88, 0.7, 1.12),
    midU = (u0 + u1) / 2,
    midV = (v0 + v1) / 2;
  const base = new Float32Array(GRID_W * GRID_H),
    land = new Uint8Array(GRID_W * GRID_H);
  for (let y = 0; y < GRID_H; y++)
    for (let x = 0; x < GRID_W; x++) {
      let out = value(midU + ((x + 0.5) / GRID_W - 0.5) * scaleU, midV + ((y + 0.5) / GRID_H - 0.5) * scaleV);
      const edge = Math.min(x, y, GRID_W - 1 - x, GRID_H - 1 - y);
      if (edge < 12) out -= (12 - edge) * 0.06;
      base[y * GRID_W + x] = out;
      land[y * GRID_W + x] = out > LEVEL ? 1 : 0;
    }
  return { base, land };
}

/** Keep one mainland, a few islets for scenery, and real lakes; drop specks. */
function tidyLand(land, base) {
  const size = land.length,
    seen = new Uint8Array(size),
    islets = new Uint8Array(size),
    lakes = new Uint8Array(size);
  let main = [];
  const parts = [];
  for (let c = 0; c < size; c++)
    if (land[c] && !seen[c]) {
      const cells = flood(land, 1, c, seen);
      parts.push(cells);
      if (cells.length > main.length) main = cells;
    }
  for (const cells of parts) {
    if (cells === main) continue;
    const keep = cells.length >= 34 && cells.length <= 700;
    for (const c of cells) {
      land[c] = 0;
      if (keep) islets[c] = 1;
    }
  }
  const water = new Uint8Array(size);
  for (let c = 0; c < size; c++) water[c] = land[c] ? 0 : 1;
  const sea = new Uint8Array(size);
  flood(water, 1, 0, sea);
  const wet = new Uint8Array(size);
  for (let c = 0; c < size; c++)
    if (water[c] && !sea[c] && !wet[c]) {
      const cells = flood(water, 1, c, wet);
      const lake = cells.length >= 70;
      for (const k of cells) {
        if (lake) lakes[k] = 1;
        else {
          land[k] = 1;
          base[k] = 0.16;
        }
      }
    }
  return { islets, lakes, mainland: main.length };
}

/** Chamfer distance (in cells) from every cell to the nearest cell where source is set. */
function distanceField(source) {
  const d = new Float32Array(source.length).fill(1e6);
  for (let i = 0; i < d.length; i++) if (source[i]) d[i] = 0;
  const pass = (y0, y1, ys, x0, x1, xs, offsets) => {
    for (let y = y0; y !== y1; y += ys)
      for (let x = x0; x !== x1; x += xs) {
        const i = y * GRID_W + x;
        let best = d[i];
        for (const [ox, oy, w] of offsets) {
          const nx = x + ox,
            ny = y + oy;
          if (nx < 0 || ny < 0 || nx >= GRID_W || ny >= GRID_H) continue;
          const value = d[ny * GRID_W + nx] + w;
          if (value < best) best = value;
        }
        d[i] = best;
      }
  };
  pass(0, GRID_H, 1, 0, GRID_W, 1, [[-1, 0, 1], [0, -1, 1], [-1, -1, 1.414], [1, -1, 1.414]]);
  pass(GRID_H - 1, -1, -1, GRID_W - 1, -1, -1, [[1, 0, 1], [0, 1, 1], [1, 1, 1.414], [-1, 1, 1.414]]);
  return d;
}

/** Water runs downhill to the sea: priority flood, then flow accumulation. */
function drain(land, height, lakes) {
  const size = land.length,
    parent = new Int32Array(size).fill(-1),
    done = new Uint8Array(size),
    heap = new Heap(4096),
    order = [];
  for (let c = 0; c < size; c++) {
    if (land[c]) continue;
    done[c] = 1;
    const x = c % GRID_W,
      y = (c / GRID_W) | 0;
    let shore = false;
    for (let k = 0; k < 4; k++) {
      const nx = x + DX[k],
        ny = y + DY[k];
      if (nx >= 0 && ny >= 0 && nx < GRID_W && ny < GRID_H && land[ny * GRID_W + nx]) shore = true;
    }
    if (shore && !lakes[c]) heap.push(c, 0);
    else if (shore) heap.push(c, 0.05);
  }
  while (heap.n) {
    const c = heap.pop(),
      level = heap.topKey,
      x = c % GRID_W,
      y = (c / GRID_W) | 0;
    if (land[c]) order.push(c);
    for (let k = 0; k < 8; k++) {
      const nx = x + DX[k],
        ny = y + DY[k];
      if (nx < 0 || ny < 0 || nx >= GRID_W || ny >= GRID_H) continue;
      const n = ny * GRID_W + nx;
      if (done[n]) continue;
      done[n] = 1;
      parent[n] = c;
      const wobble = hash2(nx, ny, 977) & 255;
      heap.push(n, Math.max(level + 0.0003 + wobble * 0.000012, height[n] + wobble / 5200) + (k > 3 ? 0.0004 : 0));
    }
  }
  const flow = new Float32Array(size);
  for (let i = order.length - 1; i >= 0; i--) {
    const c = order[i];
    flow[c] += 0.35 + height[c] * 1.6;
    if (parent[c] >= 0) flow[parent[c]] += flow[c];
  }
  return { parent, flow, order };
}

function traceRivers(land, parent, flow, order) {
  const threshold = 620,
    used = new Uint8Array(land.length),
    rivers = [];
  const children = new Map();
  for (const c of order)
    if (flow[c] > threshold && parent[c] >= 0) {
      if (!children.has(parent[c])) children.set(parent[c], []);
      children.get(parent[c]).push(c);
    }
  const mouths = order.filter((c) => flow[c] > threshold && !land[parent[c]]);
  const heads = mouths.map((c) => ({ cell: c, from: parent[c] }));
  while (heads.length) {
    const { cell, from } = heads.pop();
    const line = [from];
    let c = cell;
    while (c !== undefined && !used[c]) {
      used[c] = 1;
      line.push(c);
      const next = (children.get(c) || []).filter((n) => !used[n]).sort((a, b) => flow[b] - flow[a]);
      for (const side of next.slice(1)) heads.push({ cell: side, from: c });
      c = next[0];
    }
    if (line.length > 14)
      rivers.push(line.map((n) => ({ x: ((n % GRID_W) + 0.5) * CELL, y: (((n / GRID_W) | 0) + 0.5) * CELL, w: Math.sqrt(flow[n]) })));
  }
  return rivers;
}

function pickSites(land, cost, random) {
  const cells = [];
  for (let c = 0; c < land.length; c++) if (land[c]) cells.push(c);
  const xy = (c) => [c % GRID_W, (c / GRID_W) | 0];
  let sites = [cells[Math.floor(random() * cells.length)]];
  while (sites.length < IL_COUNT) {
    let best = -1,
      far = -1;
    for (let i = 0; i < 26; i++) {
      const c = cells[Math.floor(random() * cells.length)],
        [x, y] = xy(c);
      let near = 1e9;
      for (const s of sites) {
        const [sx, sy] = xy(s);
        near = Math.min(near, (sx - x) ** 2 + (sy - y) ** 2);
      }
      if (near > far) {
        far = near;
        best = c;
      }
    }
    sites.push(best);
  }
  // Even out the areas with a cheap nearest-site pass on every third cell,
  // then grow the real borders once.
  const sample = cells.filter((c) => c % 3 === 0);
  for (let round = 0; round < 5; round++) {
    const sx = new Float64Array(IL_COUNT),
      sy = new Float64Array(IL_COUNT),
      n = new Int32Array(IL_COUNT);
    const pos = sites.map(xy);
    for (const c of sample) {
      const x = c % GRID_W,
        y = (c / GRID_W) | 0;
      let best = 0,
        near = 1e9;
      for (let i = 0; i < IL_COUNT; i++) {
        const d = (pos[i][0] - x) ** 2 + (pos[i][1] - y) ** 2;
        if (d < near) {
          near = d;
          best = i;
        }
      }
      sx[best] += x;
      sy[best] += y;
      n[best]++;
    }
    sites = sites.map((s, i) => {
      if (!n[i]) return s;
      const c = Math.round(sy[i] / n[i]) * GRID_W + Math.round(sx[i] / n[i]);
      return land[c] ? c : s;
    });
  }
  return { sites, label: grow(land, cost, sites) };
}

/** Provinces grow from their towns; ridges and rivers slow them, so borders settle there. */
function grow(land, cost, sites) {
  const label = new Uint8Array(land.length),
    dist = new Float32Array(land.length).fill(1e9),
    heap = new Heap(8192);
  sites.forEach((c, i) => {
    dist[c] = 0;
    label[c] = i + 1;
    heap.push(c, 0);
  });
  while (heap.n) {
    const c = heap.pop(),
      key = heap.topKey;
    if (key > dist[c] + 1e-4) continue;
    const x = c % GRID_W,
      y = (c / GRID_W) | 0;
    for (let k = 0; k < 8; k++) {
      const nx = x + DX[k],
        ny = y + DY[k];
      if (nx < 0 || ny < 0 || nx >= GRID_W || ny >= GRID_H) continue;
      const n = ny * GRID_W + nx;
      if (!land[n]) continue;
      if (k > 3 && (!land[y * GRID_W + nx] || !land[ny * GRID_W + x])) continue;
      const next = dist[c] + cost[n] * (k > 3 ? 1.414 : 1);
      if (next < dist[n] - 1e-4) {
        dist[n] = next;
        label[n] = label[c];
        heap.push(n, next);
      }
    }
  }
  return label;
}

/** Remove one-cell spurs and diagonal touches so outlines are clean rings. */
function cleanLabels(label, land) {
  for (let round = 0; round < 3; round++) {
    const copy = label.slice();
    for (let y = 1; y < GRID_H - 1; y++)
      for (let x = 1; x < GRID_W - 1; x++) {
        const c = y * GRID_W + x;
        if (!land[c]) continue;
        const count = new Map();
        let same = 0;
        for (let k = 0; k < 8; k++) {
          const l = copy[(y + DY[k]) * GRID_W + x + DX[k]];
          if (l === SEA || l === LAKE) continue;
          count.set(l, (count.get(l) || 0) + 1);
          if (l === copy[c]) same++;
        }
        if (same >= 3) continue;
        let best = copy[c],
          most = same;
        for (const [l, n] of count)
          if (n > most) {
            most = n;
            best = l;
          }
        label[c] = best;
      }
  }
}

function describe(label, height, moist, sites) {
  const size = label.length,
    info = Array.from({ length: IL_COUNT }, (_, i) => ({
      id: i,
      cells: 0,
      height: 0,
      moist: 0,
      coast: 0,
      sx: 0,
      sy: 0,
      touch: new Map(),
    }));
  const edge = new Uint8Array(size);
  for (let y = 0; y < GRID_H; y++)
    for (let x = 0; x < GRID_W; x++) {
      const c = y * GRID_W + x,
        l = label[c];
      if (l === SEA || l === LAKE) {
        edge[c] = 1;
        continue;
      }
      const il = info[l - 1];
      il.cells++;
      il.height += height[c];
      il.moist += moist[c];
      il.sx += x;
      il.sy += y;
      for (let k = 0; k < 4; k++) {
        const nx = x + DX[k],
          ny = y + DY[k];
        if (nx < 0 || ny < 0 || nx >= GRID_W || ny >= GRID_H) continue;
        const o = label[ny * GRID_W + nx];
        if (o === l) continue;
        edge[c] = 1;
        if (o === SEA) il.coast++;
        else if (o !== LAKE) il.touch.set(o - 1, (il.touch.get(o - 1) || 0) + 1);
      }
    }
  const inner = distanceField(edge);
  // The town sits well inside its province, near the middle.
  for (const il of info) {
    const mx = il.sx / il.cells,
      my = il.sy / il.cells;
    il.score = -1e9;
    il.cell = sites[il.id];
    il.mx = mx;
    il.my = my;
  }
  for (let c = 0; c < size; c++) {
    const l = label[c];
    if (l === SEA || l === LAKE) continue;
    const il = info[l - 1],
      x = c % GRID_W,
      y = (c / GRID_W) | 0;
    const score = Math.min(inner[c], 13) - Math.hypot(x - il.mx, y - il.my) * 0.34;
    if (score > il.score) {
      il.score = score;
      il.cell = c;
    }
  }
  return info;
}

function graphDistances(neighbors, from) {
  const d = new Array(neighbors.length).fill(-1);
  d[from] = 0;
  const queue = [from];
  while (queue.length) {
    const a = queue.shift();
    for (const b of neighbors[a])
      if (d[b] < 0) {
        d[b] = d[a] + 1;
        queue.push(b);
      }
  }
  return d;
}

function build(seed, attempt) {
  const mask = landMask(seed, attempt);
  if (!mask) return null;
  const { base, land } = mask,
    tidy = tidyLand(land, base);
  if (tidy.mainland < GRID_W * GRID_H * 0.43) return null;
  const size = GRID_W * GRID_H,
    salt = hashSeed(`${seed}:relief:${attempt}`) | 0,
    random = stream(`${seed}:places:${attempt}`);
  const water = new Uint8Array(size);
  for (let c = 0; c < size; c++) water[c] = land[c] ? 0 : 1;
  const shore = distanceField(water);
  // How far out at sea a cell lies; the map draws its shallows and wave lines from it.
  const dry = new Uint8Array(size);
  for (let c = 0; c < size; c++) dry[c] = land[c] || tidy.islets[c] ? 1 : 0;
  const offshore = distanceField(dry);
  const height = new Float32Array(size),
    moist = new Float32Array(size);
  for (let y = 0; y < GRID_H; y++)
    for (let x = 0; x < GRID_W; x++) {
      const c = y * GRID_W + x;
      const wx = x + fbm(x / 40, y / 40, salt + 11, 3) * 16,
        wy = y + fbm(x / 40, y / 40, salt + 23, 3) * 16;
      const belt = smooth(0.02, 0.42, fbm(wx / 118, wy / 118, salt + 31, 2) + 0.12);
      const ridge = 1 - Math.abs(noise(wx / 46, wy / 46, salt + 41));
      const fine = 1 - Math.abs(noise(wx / 17, wy / 17, salt + 43));
      let h = 0.16 + fbm(wx / 55, wy / 55, salt + 47, 4) * 0.16;
      h += belt * (ridge * ridge * 0.62 + fine * 0.16);
      h *= smooth(0, 26, shore[c]) * 0.86 + 0.14;
      height[c] = land[c] ? clamp(h, 0.02, 1) : 0;
      moist[c] = clamp(0.5 + fbm(x / 74, y / 74, salt + 59, 3) * 0.75 + (shore[c] < 20 ? 0.06 : -0.03), 0, 1);
    }
  const { parent, flow, order } = drain(land, height, tidy.lakes);
  const rivers = traceRivers(land, parent, flow, order);
  const cost = new Float32Array(size);
  for (let c = 0; c < size; c++) {
    const ridgeCost = height[c] > 0.42 ? (height[c] - 0.42) * 9 : 0;
    cost[c] = 1 + ridgeCost + (flow[c] > 900 ? 2.4 : 0) + noise((c % GRID_W) / 9, ((c / GRID_W) | 0) / 9, salt + 71) * 0.4;
  }
  const { sites, label } = pickSites(land, cost, random);
  cleanLabels(label, land);
  for (let c = 0; c < size; c++) if (tidy.lakes[c]) label[c] = LAKE;
  const info = describe(label, height, moist, sites);
  if (info.some((il) => il.cells < 260)) return null;

  const neighbors = info.map((il) => [...il.touch].filter(([, n]) => n >= 5).map(([id]) => id).sort((a, b) => a - b));
  neighbors.forEach((list, id) => {
    for (const other of list) if (!neighbors[other].includes(id)) neighbors[other].push(id);
  });
  if (graphDistances(neighbors, 0).some((d) => d < 0)) return null;

  // Terrain by rank, not by absolute height: every country has some of each.
  const mean = info.map((il) => ({ id: il.id, h: il.height / il.cells, m: il.moist / il.cells, coast: il.coast / Math.sqrt(il.cells) }));
  const terrain = new Array(IL_COUNT).fill("ova");
  const byHeight = [...mean].sort((a, b) => b.h - a.h);
  byHeight.slice(0, 9).forEach((il) => (terrain[il.id] = "dag"));
  const rest = byHeight.slice(9);
  const coastal = rest.filter((il) => il.coast > 1.15).sort((a, b) => b.coast - a.coast).slice(0, 9);
  coastal.forEach((il) => (terrain[il.id] = "kiyi"));
  const inland = rest.filter((il) => terrain[il.id] === "ova").sort((a, b) => b.m - a.m);
  const third = Math.round(inland.length / 3);
  inland.slice(0, third).forEach((il) => (terrain[il.id] = "orman"));
  inland.slice(-third).forEach((il) => (terrain[il.id] = "bozkir"));

  const pools = Object.fromEntries(TERRAINS.map((t) => [t, shuffle(IL_NAMES[t], random)]));
  const spare = shuffle(Object.values(IL_NAMES).flat(), random);
  const taken = new Set(["Yazhisar"]);
  const nameFor = (t) => {
    while (pools[t].length) {
      const name = pools[t].pop();
      if (!taken.has(name)) return taken.add(name), name;
    }
    const name = spare.find((n) => !taken.has(n));
    taken.add(name);
    return name;
  };

  const at = (il) => ({ x: ((il.cell % GRID_W) + 0.5) * CELL, y: (((il.cell / GRID_W) | 0) + 0.5) * CELL });
  // The Golden Tent stands in the most central province.
  const centre = [...info].sort((a, b) => {
    const pa = at(a),
      pb = at(b);
    return Math.hypot(pa.x - WORLD_W / 2, pa.y - WORLD_H / 2) - Math.hypot(pb.x - WORLD_W / 2, pb.y - WORLD_H / 2);
  })[0].id;

  // Eight capitals as far from each other and from the tent as the graph allows.
  const fromCentre = graphDistances(neighbors, centre);
  let capitals = [];
  const pool = info.map((il) => il.id).filter((id) => fromCentre[id] >= 2 && neighbors[id].length >= 3);
  const placed = pool.length ? [pool[Math.floor(random() * pool.length)]] : [];
  while (placed.length < HOUSE_COUNT && placed.length) {
    let best = -1,
      far = -1;
    for (const id of pool) {
      if (placed.includes(id)) continue;
      const a = at(info[id]);
      let near = 1e9;
      for (const p of placed) {
        const b = at(info[p]);
        near = Math.min(near, Math.hypot(a.x - b.x, a.y - b.y));
      }
      near *= 0.92 + random() * 0.16;
      if (near > far) {
        far = near;
        best = id;
      }
    }
    if (best < 0) break;
    placed.push(best);
  }
  capitals = placed;
  if (capitals.length < HOUSE_COUNT) return null;
  for (const a of capitals) for (const b of capitals) if (a !== b && neighbors[a].includes(b)) return null;

  // Each house also starts with one bordering province of its own.
  const owned = new Set([centre, ...capitals]);
  const second = capitals.map((id) => {
    const options = neighbors[id].filter((n) => !owned.has(n)).sort((a, b) => fromCentre[b] - fromCentre[a] || a - b);
    if (!options.length) return -1;
    owned.add(options[0]);
    return options[0];
  });
  if (second.includes(-1)) return null;
  // The player's seat: the capital with the most free land around it.
  const room = capitals.map((id, i) => new Set([...neighbors[id], ...neighbors[second[i]]].filter((n) => !owned.has(n))).size + (fromCentre[id] > 2 ? 0.5 : 0));
  const seat = room.indexOf(Math.max(...room));
  if (room[seat] < 3) return null;
  capitals.unshift(...capitals.splice(seat, 1));
  second.unshift(...second.splice(seat, 1));

  const special = new Array(IL_COUNT).fill(null);
  special[centre] = "otag";
  const free = shuffle(info.map((il) => il.id).filter((id) => !owned.has(id)), random);
  for (const [key, rule] of Object.entries(SPECIALS)) {
    if (key === "otag") continue;
    const index = free.findIndex((id) => !special[id] && (!rule.terrain || rule.terrain.includes(terrain[id])));
    const id = index >= 0 ? free.splice(index, 1)[0] : free.shift();
    if (id === undefined) return null;
    special[id] = key;
  }

  const ils = info.map((il) => ({
    id: il.id,
    name: il.id === centre ? "Altın Otağ" : il.id === capitals[0] ? "Yazhisar" : nameFor(terrain[il.id]),
    ...at(il),
    terrain: terrain[il.id],
    coast: il.coast > 6,
    special: special[il.id],
    neighbors: neighbors[il.id],
    area: il.cells,
  }));
  // Names are written over at the end: the dice above fall as they always did, so running games keep their country.
  for (const il of ils) if (PLACE_NAMES[il.special]) il.name = PLACE_NAMES[il.special];
  const plain = (il) => il.id !== centre && !capitals.includes(il.id) && !il.special,
    widest = ils.filter((il) => il.terrain === "ova" && plain(il)).sort((a, b) => b.area - a.area || a.id - b.id)[0],
    narrowest = ils.filter((il) => il.terrain === "kiyi" && plain(il)).sort((a, b) => a.area - b.area || a.id - b.id)[0];
  if (widest) widest.name = PLAIN_NAME;
  if (narrowest) narrowest.name = BAY_NAME;
  return { seed, version: WORLD_VERSION, attempt, ils, capitals, second, centre, label, height, moist, shore, offshore, islets: tidy.islets, rivers };
}

const cache = new Map();

export function generateWorld(seed = "TL-YAZHISAR") {
  seed = String(seed).slice(0, 48) || "TL";
  if (cache.has(seed)) return cache.get(seed);
  let world = null;
  for (let attempt = 0; attempt < 60 && !world; attempt++) world = build(seed, attempt);
  if (!world) throw new Error(`No playable country for seed ${seed}`);
  if (cache.size > 3) cache.delete(cache.keys().next().value);
  cache.set(seed, world);
  return world;
}

/** Shortest number of provinces between two provinces. */
const reach = new WeakMap();
/** Steps from one province to every other, worked out once per world. */
export function hopsFrom(world, from) {
  if (!reach.has(world)) reach.set(world, []);
  const known = reach.get(world);
  known[from] ||= graphDistances(world.ils.map((il) => il.neighbors), from);
  return known[from];
}
