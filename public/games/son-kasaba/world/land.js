// The land under the village: the valley, the hill with the name on it, the mountains,
// water, road, square and fields. Everything stands on heightAt().
import { FIELDS, HOUSES, MOSQUE, PLACES, PLANE_TREE, PROJECTS, ROADS, SQUARE, STREAM, chance, ground, inField, mainRoad, streamX } from "../village/plan.js";
import { nearWay } from "../village/nature.js";
import { LAMPS } from "../village/places.js";
import { MAT } from "./kit.js";
import { clamp, ease } from "./vec.js";

/* ---- heights ---- */
const soft = (x, y, seed) => {
  const i = Math.floor(x),
    j = Math.floor(y),
    u = x - i,
    v = y - j,
    a = u * u * (3 - 2 * u),
    b = v * v * (3 - 2 * v),
    at = (p, q) => chance((p + 700) * 1493 + q + 700, seed);
  return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
};
const ridged = (x, y, seed) => {
  let sum = 0,
    k = 0.5;
  for (let i = 0; i < 5; i++) {
    const n = 1 - Math.abs(soft(x, y, seed + i) * 2 - 1);
    sum += n * n * k;
    x = x * 2.03 + 3.1;
    y = y * 2.03 + 1.7;
    k *= 0.5;
  }
  return sum;
};
/** The hill behind the upper quarter carries the name of the village. */
const HILL = { x: -58, y: 270, rx: 104, ry: 58, h: 44 };
export const LETTERS = { x0: -108, y0: 222, w: 104, d: 25 };
/** Height of the land in metres; y grows away from the viewer. */
export function heightAt(x, y) {
  let h = ground(x, Math.min(y, 230));
  if (y > 176) {
    const t = ease((y - 176) / 260);
    h += t * (8 + 24 * soft(x / 90, y / 90, 11) + 7 * soft(x / 31, y / 31, 12));
    const hx = (x - HILL.x) / HILL.rx,
      hy = (y - HILL.y) / HILL.ry,
      r = Math.sqrt(Math.min(1, Math.abs(hx) ** 3.4 + hy * hy));
    if (r < 1) h += HILL.h * Math.cos((r * Math.PI) / 2) ** 1.5 * (1 - 0.4 * t);
    if (y > 420) {
      const e = ease((y - 430) / 520);
      h += e * (6 + 148 * ridged(x / 300 + 4, y / 420, 21) * (0.55 + 0.75 * soft(x / 420 + 1.7, 3.3, 31)));
    }
  }
  const side = Math.abs(x - 6) - 150;
  if (side > 0) h += ease(side / 240) * (26 + 30 * soft(x / 80, y / 80, 14)) * ease((y + 60) / 90);
  if (y < -26) h -= ease((-26 - y) / 60) * 5;
  return h;
}
const normalAt = (x, y, e) => {
  const dx = heightAt(x + e, y) - heightAt(x - e, y),
    dy = heightAt(x, y + e) - heightAt(x, y - e),
    n = [-dx, 2 * e, dy],
    l = Math.hypot(...n);
  return n.map((v) => v / l);
};

export const NEAR = { x0: -150, x1: 150, y0: -64, y1: 216 };
/** Triangles over a grid of points; `skip` leaves out what another mesh covers. */
function sheet(cols, rows, point, eps, skip = null) {
  const p = new Float32Array(cols * rows * 3),
    n = new Int8Array(cols * rows * 4),
    index = [];
  const plan = [];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const [x, y, down = 0] = point(i, j),
        k = j * cols + i,
        [nx, ny, nz] = normalAt(x, y, eps);
      p.set([x, heightAt(x, y) - down, -y], k * 3);
      n.set([nx * 127, ny * 127, nz * 127, 0], k * 4);
      plan.push([x, y]);
    }
  for (let j = 0; j < rows - 1; j++)
    for (let i = 0; i < cols - 1; i++) {
      const a = j * cols + i,
        b = a + 1,
        c = a + cols,
        d = c + 1;
      if (skip && [a, b, c, d].every((k) => skip(...plan[k]))) continue;
      index.push(a, b, d, a, d, c);
    }
  return { p, n, index: cols * rows > 65535 ? new Uint32Array(index) : new Uint16Array(index) };
}
export function nearLand(step = 1.6) {
  const cols = Math.round((NEAR.x1 - NEAR.x0) / step) + 1,
    rows = Math.round((NEAR.y1 - NEAR.y0) / step) + 1;
  return sheet(cols, rows, (i, j) => [NEAR.x0 + ((NEAR.x1 - NEAR.x0) * i) / (cols - 1), NEAR.y0 + ((NEAR.y1 - NEAR.y0) * j) / (rows - 1)], 0.9);
}
export function farLand(small = false) {
  const inside = (x, y, m = 0) => x > NEAR.x0 + m && x < NEAR.x1 - m && y > NEAR.y0 + m && y < NEAR.y1 - m,
    rows = small ? 98 : 146,
    cols = small ? 150 : 226;
  return sheet(
    cols,
    rows,
    (i, j) => {
      const t = j / (rows - 1),
        y = -330 + 1470 * t ** 1.2,
        // Fine in the middle, coarse at the sides: the valley goes on wherever the camera is turned.
        side = (i / (cols - 1)) * 2 - 1,
        wide = Math.max(820, 250 + (y + 120) * 0.86),
        x = 6 + Math.sign(side) * Math.abs(side) ** 1.6 * wide;
      return [x, y, inside(x, y, 1) ? 1.6 : 0];
    },
    4,
    (x, y) => inside(x, y, 14),
  );
}

/* ---- the painted map of bare ground, contact shade and lamp light ---- */
export const groundBox = [NEAR.x0, -NEAR.y1, 1 / (NEAR.x1 - NEAR.x0), 1 / (NEAR.y1 - NEAR.y0)];
export const lettersBox = [LETTERS.x0, -(LETTERS.y0 + LETTERS.d), 1 / LETTERS.w, 1 / LETTERS.d];
export function paintGround(size) {
  const c = Object.assign(document.createElement("canvas"), { width: size, height: size }),
    g = c.getContext("2d"),
    kx = size / (NEAR.x1 - NEAR.x0),
    ky = size / (NEAR.y1 - NEAR.y0);
  g.fillStyle = "#000";
  g.fillRect(0, 0, size, size);
  g.globalCompositeOperation = "lighter";
  g.setTransform(kx, 0, 0, -ky, -NEAR.x0 * kx, NEAR.y1 * ky);
  const red = (a) => `rgba(255,0,0,${a})`,
    line = (points, wide, a, shift = 0) => {
      g.beginPath();
      points.forEach(([x, y], i) => {
        const q = points[Math.max(0, i - 1)],
          r = points[Math.min(points.length - 1, i + 1)],
          l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1,
          X = x - ((r[1] - q[1]) / l) * shift,
          Y = y + ((r[0] - q[0]) / l) * shift;
        if (i) g.lineTo(X, Y);
        else g.moveTo(X, Y);
      });
      g.strokeStyle = red(a);
      g.lineWidth = wide;
      g.lineCap = g.lineJoin = "round";
      g.stroke();
    };
  const ball = (color) => {
    const s = Object.assign(document.createElement("canvas"), { width: 64, height: 64 }),
      q = s.getContext("2d"),
      f = q.createRadialGradient(32, 32, 0, 32, 32, 32);
    for (const [t, a] of [[0, 1], [0.35, 0.82], [0.62, 0.4], [0.84, 0.1], [1, 0]]) f.addColorStop(t, `rgba(${color},${a})`);
    q.fillStyle = f;
    q.fillRect(0, 0, 64, 64);
    return s;
  };
  const dirt = ball("255,0,0"),
    shade = ball("0,255,0"),
    lamp = ball("0,0,255");
  const blot = (img, x, y, w, d, turn, a) => {
    g.save();
    g.globalAlpha = a;
    g.translate(x, y);
    g.rotate((turn * Math.PI) / 180);
    g.drawImage(img, -w / 2, -d / 2, w, d);
    g.restore();
  };
  // Tracks: two worn lines and grass between them.
  for (const { id, points, width } of ROADS) {
    if (id === "main") {
      line(points, width + 3.4, 0.34);
      line(points, width + 1.6, 0.4);
      continue;
    }
    line(points, width + 1.4, 0.24);
    line(points, width, 0.3);
    line(points, 1.25, 0.42, width * 0.23);
    line(points, 1.25, 0.42, -width * 0.23);
  }
  line(STREAM, 15, 0.22);
  line(STREAM, 11.5, 0.34);
  // Houses: a yard, a path to the nearest track, the shade at their feet.
  const near = (x, y) => {
    let best = [99, x, y];
    for (const { points } of ROADS) for (const [px, py] of points) if (Math.hypot(px - x, py - y) < best[0]) best = [Math.hypot(px - x, py - y), px, py];
    return best;
  };
  const front = ({ x, y, turn, d }, out) => {
    const a = (turn * Math.PI) / 180;
    return [x + Math.sin(a) * (d / 2 + out), y - Math.cos(a) * (d / 2 + out)];
  };
  for (const list of Object.values(HOUSES))
    for (const home of list) {
      const [fx, fy] = front(home, 2.2),
        [far, rx, ry] = near(fx, fy);
      blot(dirt, fx, fy, home.w + 6, 8.5, home.turn, 0.62);
      if (far < 26) line([[fx, fy], [(fx + rx) / 2 + (chance(home.id, 301) - 0.5) * 3, (fy + ry) / 2], [rx, ry]], 1.3, 0.4);
      blot(shade, home.x, home.y, home.w * 1.62, home.d * 1.66, home.turn, 0.95);
    }
  for (const [id, box] of Object.entries({ ...PLACES, mosque: MOSQUE })) {
    const [fx, fy] = front(box, 4);
    blot(dirt, fx, fy, box.w + 10, 14, box.turn, id === "farms" ? 0.95 : 0.7);
    blot(shade, box.x, box.y, box.w * 1.5, box.d * 1.55, box.turn, 1);
    if (!["farms", "factory", "heritage"].includes(id)) blot(lamp, ...front(box, 1.6), box.w * 1.1, 8, box.turn, 0.42);
  }
  for (const id of ["hotel", "factory", "hospital", "logistics"]) blot(shade, PROJECTS[id].x, PROJECTS[id].y, PROJECTS[id].w * 1.3, PROJECTS[id].d * 1.4, PROJECTS[id].turn, 0.25);
  blot(dirt, PLANE_TREE.x, PLANE_TREE.y, 9, 9, 0, 0.6);
  blot(shade, PLANE_TREE.x, PLANE_TREE.y, 12, 12, 0, 0.6);
  blot(dirt, SQUARE.x, SQUARE.y, SQUARE.rx * 2.5, SQUARE.ry * 2.6, 0, 0.6);
  for (const [x, y] of LAMPS) blot(lamp, x + 0.9, y - 0.3, 17, 17, 0, 0.92);
  // Tilled strips with their furrows.
  for (const f of FIELDS) {
    const a = (f.turn * Math.PI) / 180,
      s = Math.cos(a) < 0 ? -1 : 1,
      at = (u, v) => [f.x + Math.cos(a) * u - Math.sin(a) * v * s, f.y + Math.sin(a) * u + Math.cos(a) * v * s],
      W = f.wide * f.strips;
    g.beginPath();
    [at(0, 0), at(f.length, 0), at(f.length, W), at(0, W)].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.fillStyle = red(0.5);
    g.fill();
    for (let v = 0.5; v < W; v += 0.95) line([at(0.4, v), at(f.length - 0.4, v)], 0.42, 0.3);
  }
  return c;
}
/** The name, white on black; the shader turns it into stones. */
export function paintLetters(name) {
  const c = Object.assign(document.createElement("canvas"), { width: 1024, height: 256 }),
    g = c.getContext("2d");
  g.fillStyle = "#000";
  g.fillRect(0, 0, 1024, 256);
  g.fillStyle = "#fff";
  g.textAlign = "center";
  g.textBaseline = "middle";
  let size = 236;
  const set = () => {
    g.font = `800 ${size}px Overpass, "Arial Narrow", Arial, sans-serif`;
    if ("letterSpacing" in g) g.letterSpacing = `${Math.round(size * 0.05)}px`;
  };
  set();
  while (g.measureText(name).width > 980 && size > 60) {
    size -= 6;
    set();
  }
  g.fillText(name, 512, 138);
  return c;
}

/* ---- water, road, square ---- */
/** Cuts a curve into equal steps and tells which way it runs. */
export function steps(points, step) {
  const out = [];
  let left = 0,
    run = 0;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1],
      [bx, by] = points[i],
      l = Math.hypot(bx - ax, by - ay);
    if (!l) continue;
    for (let d = left; d < l; d += step) out.push([ax + ((bx - ax) * d) / l, ay + ((by - ay) * d) / l, (bx - ax) / l, (by - ay) / l, run + d]);
    left = (left - l) % step;
    if (left < 0) left += step;
    run += l;
  }
  return out;
}
export const waterLevel = (y) => ground(streamX(y), y) + 1.25;
export function water() {
  const p = [],
    t = [],
    index = [],
    path = steps([[118, 236], ...STREAM, [STREAM.at(-1)[0] - 4, -330]], 2.2);
  let level = 1e9;
  path.forEach(([x, y, dx, dy, run], i) => {
    level = Math.min(level, heightAt(streamX(y), y) + 1.25);
    for (const [k, s] of [[0, -1], [1, 0], [2, 1]]) {
      const half = 4.1 * s;
      p.push(x - dy * half, level, -(y + dx * half));
      t.push(s, run);
      void k;
    }
    if (i) {
      const a = (i - 1) * 3;
      for (const k of [0, 1]) index.push(a + k, a + k + 3, a + k + 4, a + k, a + k + 4, a + k + 1);
    }
  });
  return { p: new Float32Array(p), t: new Float32Array(t), index: new Uint16Array(index) };
}
export const ROAD_LEVEL = 0.2;
export function pavings(kit, id) {
  // The road through the valley, with the bridge under it.
  kit.obj = id;
  const road = ROADS[0],
    path = steps([[-790, 26], [-330, 4], ...road.points, [330, 4], [790, 30]], 4),
    half = road.width / 2;
  for (let i = 1; i < path.length; i++) {
    const [ax, ay, adx, ady, ar] = path[i - 1],
      [bx, by, bdx, bdy, br] = path[i],
      lay = (x, y, dx, dy, v) => {
        const X = x - dy * v,
          Y = y + dx * v;
        return [X, Math.max(ROAD_LEVEL, heightAt(x, y) + ROAD_LEVEL + clamp((Math.abs(x) - 150) / 120) * 0.8), -Y];
      };
    for (const [l, r] of [[-half, 0], [0, half]]) kit.quad(lay(ax, ay, adx, ady, l), lay(bx, by, bdx, bdy, l), lay(bx, by, bdx, bdy, r), lay(ax, ay, adx, ady, r), "#6b6a69", { mat: MAT.asphalt, uv: [[l, ar], [l, br], [r, br], [r, ar]] });
    for (const s of [-1, 1]) {
      const e = half * s,
        o = (half + 0.7) * s,
        q = [lay(ax, ay, adx, ady, e), lay(bx, by, bdx, bdy, e), lay(bx, by, bdx, bdy, o), lay(ax, ay, adx, ady, o)];
      q[2][1] -= 0.36;
      q[3][1] -= 0.36;
      kit.quad(...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), "#8b7d66");
    }
  }
}
export function bridge(kit) {
  const x = streamX(-8),
    y = mainRoad(x);
  kit.at(x, 0, -y, 0, (k) => {
    for (const s of [-1, 1]) {
      k.box(0, -0.75, s * 4.05, 21, 1, 0.5, "#b8b2a4", { mat: MAT.concrete, bare: "" });
      k.box(0, 0.25, s * 4.05, 21, 0.78, 0.26, "#cfc9bb", { mat: MAT.concrete, bare: "d" });
      for (const u of [-10.6, 10.6]) k.box(u, -1, s * 4.05, 0.9, 2.5, 0.8, "#c4bdad", { mat: MAT.concrete });
    }
    for (const u of [-9.4, 9.4]) k.box(u, -5, 0, 1.4, 4.6, 8.6, "#9d968a", { mat: MAT.concrete });
  });
}
export function square(kit) {
  const rings = 9,
    n = 56,
    at = (j, i) => {
      const a = (i / n) * Math.PI * 2,
        r = j / rings,
        x = SQUARE.x + Math.cos(a) * SQUARE.rx * r,
        y = SQUARE.y + Math.sin(a) * SQUARE.ry * r;
      return [x, heightAt(x, y) + 0.16, -y];
    };
  for (let j = 0; j < rings; j++)
    for (let i = 0; i < n; i++) {
      const u = (k) => (k / n) * 78,
        v = (k) => (k / rings) * 11.4;
      kit.quad(at(j, i), at(j + 1, i), at(j + 1, i + 1), at(j, i + 1), "#b9a98a", { mat: MAT.paving, uv: [[u(i), v(j)], [u(i), v(j + 1)], [u(i + 1), v(j + 1)], [u(i + 1), v(j)]], normals: [[0, 1, 0], [0, 1, 0], [0, 1, 0], [0, 1, 0]] });
    }
  for (let i = 0; i < n; i++) {
    const a = at(rings, i),
      b = at(rings, i + 1);
    kit.bar([a[0], a[1] + 0.03, a[2]], [b[0], b[1] + 0.03, b[2]], 0.36, "#d3c6aa", { mat: MAT.stone });
  }
}

/* ---- fields ---- */
/** Rows of plants: each a low ridge the shader lets grow. Kinds: 0 grain, 1 greens, 2 sunflowers. */
export function crops(small = false) {
  const p = [],
    f = [],
    index = [],
    KINDS = [0, 1, 2, 0, 1, 0, 2, 1];
  FIELDS.forEach((field, n) => {
    const a = (field.turn * Math.PI) / 180,
      s = Math.cos(a) < 0 ? -1 : 1,
      at = (u, v) => [field.x + Math.cos(a) * u - Math.sin(a) * v * s, field.y + Math.sin(a) * u + Math.cos(a) * v * s];
    for (let strip = 0; strip < field.strips; strip++) {
      const kind = KINDS[(strip + n * 3) % KINDS.length],
        gap = kind === 0 ? 0.62 : kind === 1 ? 1.15 : 1.05,
        cut = Math.round(field.length / 3.2);
      for (let v = strip * field.wide + 0.7; v < (strip + 1) * field.wide - 0.5; v += gap)
        for (let i = 0; i < cut; i++) {
          const [u0, u1] = [(i / cut) * field.length + 0.4, ((i + 1) / cut) * field.length + 0.4],
            seed = Math.floor(chance(n * 97 + strip * 31 + i, Math.round(v * 10)) * 255),
            k = p.length / 3;
          for (const [u, w, top] of [[u0, -0.34, 0], [u0, 0, 1], [u0, 0.34, 0], [u1, -0.34, 0], [u1, 0, 1], [u1, 0.34, 0]]) {
            const [x, y] = at(Math.min(u, field.length - 0.3), v + w);
            p.push(x, heightAt(x, y) + 0.02, -y);
            f.push(kind, top, seed, w < 0 ? 0 : w > 0 ? 2 : 1);
          }
          index.push(k, k + 3, k + 4, k, k + 4, k + 1, k + 1, k + 4, k + 5, k + 1, k + 5, k + 2);
        }
    }
  });
  // Tufts of grass in the meadows, thicker towards the viewer.
  for (let i = 0; i < 9000; i += small ? 4 : 1) {
    const near = i < 5200,
      x = -146 + chance(i, 701) * 292,
      y = near ? -62 + chance(i, 702) * 50 : -6 + chance(i, 703) * 200;
    if (inField(x, y, 0.6) || nearWay(x, y, 0.8) || Math.abs(x - streamX(y)) < 6 || Math.hypot((x - SQUARE.x) / SQUARE.rx, (y - SQUARE.y) / SQUARE.ry) < 1.2 || (Math.abs(x) < 90 && y > 6 && chance(i, 704) < 0.6)) continue;
    const seed = Math.floor(chance(i, 707) * 255),
      h = heightAt(x, y) - 0.03;
    for (let b = 0; b < 4; b++) {
      const a = chance(i * 4 + b, 705) * 6.28,
        [c, s] = [Math.cos(a), Math.sin(a)],
        lean = 0.12 + chance(i * 4 + b, 706) * 0.3,
        k = p.length / 3;
      p.push(x + c * 0.1 - s * 0.09, h, -(y + s * 0.1 + c * 0.09), x + c * 0.1 + s * 0.09, h, -(y + s * 0.1 - c * 0.09), x + c * lean, h, -(y + s * lean));
      f.push(3, 0, seed, 0, 3, 0, seed, 2, 3, 1, seed, 1);
      index.push(k, k + 1, k + 2);
    }
  }
  const size = p.length / 3;
  return { p: new Float32Array(p), f: new Uint8Array(f), index: size > 65535 ? new Uint32Array(index) : new Uint16Array(index) };
}
export { clamp };
