// Sky, mountains, the slope, fields, water, ways and trees.
import {
  FIELDS,
  MOSQUE,
  PLACES,
  PROJECTS,
  ROADS,
  SQUARE,
  STREAM,
  chance,
  ground,
  inField,
  streamX,
} from "./plan.js";
import { css, hex, mix } from "./light.js";

const wave = (x, seed) => {
  const i = Math.floor(x),
    t = x - i,
    k = t * t * (3 - 2 * t);
  return chance(i + 4000, seed) * (1 - k) + chance(i + 4001, seed) * k;
};
const ridge = (x, seed) =>
  wave(x, seed) * 0.52 + wave(x * 2.3, seed + 1) * 0.29 + wave(x * 5.3, seed + 2) * 0.13 + wave(x * 12, seed + 3) * 0.06;
/** Soft patches of light and dark grass: 0 to 1. */
const patch = (x, y) => {
  const cell = (sx, sy, seed) => {
    const i = Math.floor(sx),
      j = Math.floor(sy),
      u = sx - i,
      v = sy - j,
      a = u * u * (3 - 2 * u),
      b = v * v * (3 - 2 * v),
      at = (p, q) => chance((p + 900) * 1709 + q + 900, seed);
    return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
  };
  return cell(x / 17, y / 13, 71) * 0.62 + cell(x / 6.1, y / 5.2, 72) * 0.38;
};
const SNOW = hex("#f4f7fb");

/* ---- sky and mountains ---- */
export function sky(b, { crest }) {
  const { ctx, w, h, light: L } = b,
    g = ctx.createLinearGradient(0, 0, 0, crest * 1.04);
  g.addColorStop(0, css(L.sky[0]));
  g.addColorStop(0.55, css(L.sky[1]));
  g.addColorStop(1, css(L.sky[2]));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  if (L.stars)
    for (let i = 0; i < 90; i++) {
      const x = chance(i, 201) * w,
        y = chance(i, 202) ** 1.4 * crest * 0.92;
      b.dot([x, y], (0.4 + chance(i, 203) * 0.8) * Math.max(1, w / 1100), `rgba(238,243,255,${(0.35 + chance(i, 204) * 0.6).toFixed(2)})`);
    }
  if (L.disc) {
    const [tint, x, y, r] = L.disc,
      p = [x * w, y * crest],
      R = r * Math.max(w * 0.62, h * 0.7),
      c = hex(tint);
    b.glow(p, R * 7, 0.9, c.map(Math.round).join(","));
    b.dot(p, R, css(c));
    if (L.stars) b.dot([p[0] + R * 0.42, p[1] - R * 0.16], R * 0.94, css(mix(L.sky[0], L.sky[1], 0.35)));
  }
}
/** A soft white ball; clouds and smoke are made of many of them. */
const puffs = new Map();
export function puffOf(color) {
  const key = css(color);
  let c = puffs.get(key);
  if (!c) {
    c = Object.assign(document.createElement("canvas"), { width: 64, height: 64 });
    const g = c.getContext("2d"),
      ball = g.createRadialGradient(32, 32, 2, 32, 32, 32);
    for (const [t, a] of [[0, 1], [0.45, 0.86], [0.7, 0.42], [0.88, 0.1], [1, 0]]) ball.addColorStop(t, css(color, Math.max(0.0001, a * 0.9999)));
    g.fillStyle = ball;
    g.fillRect(0, 0, 64, 64);
    if (puffs.size > 60) puffs.clear();
    puffs.set(key, c);
  }
  return c;
}
/** Fair weather clouds with a flat foot; a closed sky in the rainy months. */
export function clouds(b, { crest, seed = b.month, ctx = b.ctx, loop = false }) {
  const { light: L, w: span } = b,
    wet = b.nature.wet,
    many = wet ? 9 : 5,
    unit = Math.max(b.w * 0.05, 30),
    body = puffOf(mix(L.sky[2], [255, 255, 255], wet ? 0.16 : b.hour === "night" ? 0.04 : 0.55)),
    under = puffOf(mix(mix(L.sky[1], L.sky[2], 0.4), L.shade[0], wet ? 0.24 : 0.1));
  for (let i = 0; i < many; i++) {
    const far = 0.45 + chance(i, 301 + seed) * 0.55,
      r = unit * (0.6 + chance(i, 300 + seed) * 0.7) * far * (wet ? 1.5 : 1),
      x = ((i + 0.15 + chance(i, 302 + seed) * 0.7) / many) * span,
      y = crest * (0.16 + chance(i, 303 + seed) * (wet ? 0.5 : 0.4)),
      n = 11,
      peak = 0.3 + chance(i, 305 + seed) * 0.4;
    ctx.globalAlpha = wet ? 0.66 : 0.74 * far;
    for (const [img, dy, k] of [
      [under, 0.2, 1],
      [body, 0, 1],
    ])
      for (let j = 0; j < n; j++) {
        const t = j / (n - 1),
          // The heap rises towards one side and thins out at both ends.
          high = Math.max(0.16, 1 - Math.abs(t - peak) * 1.9) * (0.75 + chance(i * 13 + j, 304 + seed) * 0.5),
          q = r * k * (0.34 + high * 0.72),
          X = x + (t - 0.5) * r * 4.2;
        // A strip that travels shows the same clouds in both halves.
        for (const shift of loop ? [-span, 0, span, span * 2] : [0]) ctx.drawImage(img, X - q + shift, y + dy * r - q * 1.15, q * 2, q * 1.5);
      }
  }
  ctx.globalAlpha = 1;
}
export function mountains(b, { crest, line }) {
  const { ctx, w, light: L, nature: N } = b,
    unit = Math.min(crest * 0.66, w * 0.15),
    step = Math.max(3, w / 320),
    // Mountains hang on the same places of the horizon in every format.
    place = (X) => ((X - w / 2) / (b.size(192) * 100)) * 1.7;
  const layers = [
    { tall: 1, base: 0.34, seed: 11, wide: 1.25, tint: "#7d90ad", air: 0.62, snow: 0.55 },
    { tall: 0.62, base: 0.2, seed: 23, wide: 2.1, tint: "#6f8390", air: 0.42, snow: 0.18 },
    { tall: 0.34, base: 0.1, seed: 37, wide: 3.4, tint: "#66805c", air: 0.26, snow: 0 },
  ];
  for (const { tall, base, seed, wide, tint, air, snow } of layers) {
    const height = (X) => unit * tall * (base + ridge(place(X) * wide + 50, seed) * 0.95),
      rock = mix(b.tone(tint, [-0.3, -0.7, 0.55], 0), L.haze, air + (N.wet ? 0.18 : 0)),
      top = [];
    for (let X = -step; X <= w + step; X += step) top.push([X, line(X) - height(X)]);
    const shape = [...top, [w + step, crest + unit], [-step, crest + unit]];
    b.fill(shape, css(rock));
    // Snow lies on the tops, all the way down in winter.
    const cover = Math.max(snow * (N.snow > 0 || N.full < 0.9 ? 1 : 0.62), N.snow * 1.25);
    if (cover > 0.05) {
      const white = mix(b.tone(SNOW, [-0.3, -0.7, 0.55], 0), L.haze, air * 0.8);
      ctx.save();
      ctx.beginPath();
      shape.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.clip();
      const lower = top.map(([X, y], i) => {
        const deep = unit * tall * cover * (0.32 + 0.4 * wave(i / 3.1, seed + 9) + (i % 2 ? 0.07 : 0));
        return [X, y + deep * (0.35 + ridge(place(X) * wide + 50, seed) * 1.15)];
      });
      b.fill([...top.map(([x, y]) => [x, y - 2]), ...lower.reverse()], css(white, 0.92));
      ctx.restore();
    }
    // The side away from the sun.
    ctx.save();
    ctx.beginPath();
    shape.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.clip();
    const dark = css(mix(rock, L.shade[0], 0.4), 0.3);
    for (let i = 2; i < top.length - 2; i++)
      if (top[i][1] < top[i - 1][1] && top[i][1] <= top[i + 1][1] && top[i][1] < top[i - 2][1])
        b.fill(
          [top[i], [top[i][0] + unit * tall * 0.62, top[i][1] + unit * tall * 1.1], [top[i][0] + unit * tall * 0.1, top[i][1] + unit * tall * 1.1], [top[i][0] - unit * tall * 0.05, top[i][1] + unit * tall * 0.4]],
          dark,
        );
    ctx.restore();
  }
}

/* ---- the slope ---- */
/** The upper edge of the ground in a column of the canvas. */
export function crestLine(b) {
  const step = 12,
    line = [];
  for (let X = -step; X <= b.w + step * 2; X += step) {
    let best = b.h;
    for (let y = 120; y <= 212; y += 6) {
      const Y = b.on(b.lens.worldX(X, y), y)[1];
      if (Y < best) best = Y;
    }
    line.push(best);
  }
  return (X) => {
    const t = Math.max(0, Math.min(line.length - 1.001, X / step + 1)),
      i = Math.floor(t);
    return line[i] + (line[i + 1] - line[i]) * (t - i);
  };
}
const slopeOf = (x, y) => {
  const nx = ground(x - 1.5, y) - ground(x + 1.5, y),
    ny = ground(x, y - 1.5) - ground(x, y + 1.5),
    len = Math.hypot(nx, ny, 3);
  return [nx / len, ny / len, 3 / len];
};
export function* earth(b) {
  const { ctx, w, h, lens, nature: N } = b,
    stops = Math.max(12, Math.min(26, Math.round(w / 60)));
  for (let y = 212, n = 0; y > -64; y -= y > 60 ? 4 : 3, n++) {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    for (let i = 0; i <= stops; i++) {
      const x = lens.worldX((i / stops) * w, y),
        p = patch(x, y),
        base = mix(N.deep, N.lit, 0.18 + p * 0.82),
        white = N.snow > 0 ? Math.max(0, Math.min(1, N.snow * 1.5 - 0.5 + (patch(x + 40, y * 1.3) - 0.5) * 1.5 + y / 900)) : 0,
        // Slopes read better when their tilt is a little exaggerated.
        s = slopeOf(x, y);
      g.addColorStop(i / stops, css(b.tone(mix(base, SNOW, white), [s[0] * 1.6, s[1], s[2]], y)));
    }
    const top = [];
    for (let i = 0; i <= 48; i++) top.push(b.on(lens.worldX((i / 48) * w, y), y));
    ctx.beginPath();
    top.forEach(([X, Y], i) => (i ? ctx.lineTo(X, Y) : ctx.moveTo(X - 2, Y)));
    ctx.lineTo(w + 2, h + 2);
    ctx.lineTo(-2, h + 2);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    if (n % 12 === 11) yield;
  }
}
/** Tufts, flowers and stones between everything else. */
export function* tufts(b, { weeds = 0 }) {
  const { ctx, nature: N, lens } = b,
    many = Math.round(Math.min(1500, b.w * 1.15)),
    flower = ["#d8432f", "#f1d34e", "#fbf6ea", "#b27fc2"],
    c = b.month >= 0 ? N : N;
  ctx.lineCap = "round";
  for (let i = 0; i < many; i++) {
    const y = -44 + chance(i, 401) ** 1.35 * 232,
      s = lens.scale(y),
      x = lens.worldX(chance(i, 402) * b.w, y);
    if (nearWay(x, y, 1.2) || Math.abs(x - streamX(y)) < 4 || inField(x, y) || inSquare(x, y, 1)) continue;
    const p = b.on(x, y),
      tall = (0.5 + chance(i, 403) * (0.7 + weeds)) * s,
      warm = chance(i, 404),
      green = mix(c.deep, c.lit, warm);
    if (c.snow > 0.5) {
      if (warm > 0.6) b.line([p, [p[0] + tall * 0.2, p[1] - tall * 0.8]], b.flat("#8d8462", y, 0.7), Math.max(0.6, s * 0.09));
      continue;
    }
    const color = css(b.tone(mix(green, [40, 60, 20], 0.2 + 0.25 * (1 - warm)), [0, 0, 1], y), 0.75);
    b.line([[p[0] - tall * 0.28, p[1] - tall * 0.7], p, [p[0] + tall * 0.22, p[1] - tall]], color, Math.max(0.6, s * 0.1));
    if ((c.crop === "green" || c.crop === "lush" || c.crop === "turning") && chance(i, 405) < 0.3)
      b.dot([p[0] + tall * 0.22, p[1] - tall], Math.max(0.8, s * 0.2), b.flat(flower[Math.floor(chance(i, 406) * (c.crop === "lush" ? 2.6 : 4))], y));
    if (i % 200 === 199) yield;
  }
}
const inSquare = (x, y, room = 0) => Math.hypot((x - SQUARE.x) / (SQUARE.rx + room), (y - SQUARE.y) / (SQUARE.ry + room)) < 1;
// The road samples are fixed. Reject distant roads and points before measuring the exact distance.
const ROAD_BOUNDS = ROADS.map(({ points, width }) => {
  const xs = points.map(([x]) => x), ys = points.map(([, y]) => y);
  return { points, half: width / 2, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
});
export function nearWay(x, y, room = 0) {
  for (const { points, half, x0, x1, y0, y1 } of ROAD_BOUNDS) {
    const reach = half + room;
    if (x0 - x > reach || x - x1 > reach || y0 - y > reach || y - y1 > reach) continue;
    for (const [px, py] of points) {
      const dx = px - x, dy = py - y;
      if (Math.abs(dx) <= reach && Math.abs(dy) <= reach && Math.hypot(dx, dy) < reach) return true;
    }
  }
  return false;
}

/* ---- fields ---- */
const CROPS = {
  wheat: { snow: "#e8e6dc", sown: "#8a6b47", sprout: "#93ad55", green: "#86bb4d", lush: "#7fae45", turning: "#c3b84d", gold: "#e6b740", stubble: "#d9bd74", plough: "#8f6a45" },
  sunflower: { snow: "#e6e3d8", sown: "#7f6244", sprout: "#8b6c49", green: "#86984f", lush: "#6d9c3f", turning: "#6a9a3b", gold: "#8fa03a", stubble: "#a58f4a", plough: "#7d6040" },
  greens: { snow: "#e9e8e0", sown: "#866a49", sprout: "#7f8d4c", green: "#6fae4c", lush: "#569c42", turning: "#4f9440", gold: "#5b9643", stubble: "#6c9a4a", plough: "#7a8a48" },
};
const KINDS = ["wheat", "greens", "sunflower", "wheat", "greens"];
export function* fields(b, { tilled }) {
  const { ctx, nature: N, lens } = b;
  let index = 0;
  for (const f of FIELDS) {
    const a = (f.turn * Math.PI) / 180,
      side = Math.cos(a) < 0 ? -1 : 1,
      spot = (l, across) => [f.x + Math.cos(a) * l - Math.sin(a) * across * side, f.y + Math.sin(a) * l + Math.cos(a) * across * side];
    for (let i = f.strips - 1; i >= 0; i--) {
      const id = index * 10 + i,
        lies = chance(id, 501) > tilled,
        kind = KINDS[(i + index * 2) % KINDS.length],
        soil = lies ? mix(mix(N.deep, hex("#94865a"), 0.5), SNOW, N.snow * 0.8) : mix(hex(CROPS[kind][N.crop]), SNOW, Math.max(0, N.snow - 0.15) * 0.8),
        near = i * f.wide,
        far = (i + 1) * f.wide - 0.7,
        steps = 10,
        edge = (across) => Array.from({ length: steps + 1 }, (_, k) => b.on(...spot((k / steps) * f.length, across), 0.12)),
        [, y] = spot(f.length / 2, near),
        s = lens.scale(y),
        shape = [...edge(near), ...edge(far).reverse()];
      if (shape.every(([X]) => X < -20) || shape.every(([X]) => X > b.w + 20)) continue;
      b.fill(shape, b.flat(soil, y));
      // Furrows follow the strip.
      const rows = kind === "greens" ? 6 : 5,
        dark = b.flat(mix(soil, [60, 45, 20], lies ? 0.16 : 0.34), y, lies ? 0.35 : 0.6);
      if (!lies || N.snow < 0.5)
        for (let r = 1; r < rows; r++) b.line(edge(near + ((far - near) * r) / rows), dark, Math.max(0.5, s * 0.16));
      if (!lies) yield* growing(b, { kind, id, near, far, spot, length: f.length });
      else
        for (let k = 0; k < 16; k++) {
          const [x, yy] = spot(chance(k, 502 + id) * f.length, near + chance(k, 503 + id) * (far - near)),
            p = b.on(x, yy);
          b.line([p, [p[0] + s * 0.2, p[1] - s * (0.5 + chance(k, 504))]], b.flat(mix(N.deep, [110, 90, 50], 0.4), yy, 0.8), Math.max(0.6, s * 0.12));
        }
    }
    // A hedge or a wall of stones along the lower edge.
    const hedge = Array.from({ length: 13 }, (_, k) => spot((k / 12) * f.length, -0.6));
    for (const [i, [x, y]] of hedge.entries()) {
      const p = b.on(x, y),
        s = lens.scale(y);
      if (chance(i, 510 + index) < 0.55) bush(b, p, s * (0.7 + chance(i, 511) * 0.5), y, i + index * 20);
    }
    index++;
    ctx.lineCap = "butt";
    yield;
  }
}
function* growing(b, { kind, id, near, far, spot, length }) {
  const { nature: N, lens } = b,
    c = N.crop;
  const each = (every, draw) => {
    for (let l = every / 2; l < length; l += every)
      for (let across = near + 1; across < far - 0.4; across += every * 0.55) {
        const [x, y] = spot(l + chance(Math.round(l * 7 + across * 31), 520) * every * 0.6, across),
          p = b.on(x, y);
        if (p[0] > -8 && p[0] < b.w + 8 && p[1] < b.h + 12) draw(p, lens.scale(y), y);
      }
  };
  if (kind === "sunflower" && (c === "lush" || c === "turning" || c === "gold" || c === "stubble")) {
    const head = c === "gold" || c === "turning" ? "#f3c22e" : c === "stubble" ? "#8a6a2c" : "#7fae45";
    each(2.6, (p, s, y) => {
      b.line([p, [p[0], p[1] - s * 1.3]], b.flat("#5c7d33", y), Math.max(0.5, s * 0.14));
      b.dot([p[0], p[1] - s * 1.4], Math.max(0.8, s * 0.36), b.flat(head, y, 0.95));
    });
  } else if (kind === "wheat" && c === "stubble") {
    // Bales wait for the cart.
    for (let k = 0; k < 5; k++) {
      const [x, y] = spot(6 + chance(k, 530 + id) * (length - 12), near + 2 + chance(k, 531 + id) * (far - near - 4));
      bale(b, x, y);
    }
  } else if (kind === "wheat" && (c === "gold" || c === "turning")) {
    each(3.4, (p, s, y) => b.line([p, [p[0] + s * 0.16, p[1] - s * 0.9]], b.flat(c === "gold" ? "#f4d36a" : "#d3c55c", y, 0.8), Math.max(0.6, s * 0.16)));
  } else if (kind === "greens" && N.snow < 0.3 && c !== "sown" && c !== "plough") {
    each(3, (p, s, y) => b.dot([p[0], p[1] - s * 0.25], Math.max(0.7, s * 0.42), b.flat(c === "gold" || c === "stubble" ? "#77a645" : "#7fbd55", y, 0.8)));
  }
  yield;
}
export function bale(b, x, y) {
  const p = b.on(x, y),
    s = b.size(y);
  b.fill([[p[0] - s * 1, p[1]], [p[0] - s * 0.9, p[1] - s * 1.2], [p[0] + s * 0.9, p[1] - s * 1.2], [p[0] + s * 1, p[1]]], b.paint("#d8b358", [-0.2, -0.9, 0.2], y));
  b.fill([[p[0] - s * 0.9, p[1] - s * 1.2], [p[0] - s * 0.5, p[1] - s * 1.55], [p[0] + s * 1.2, p[1] - s * 1.55], [p[0] + s * 0.9, p[1] - s * 1.2]], b.paint("#ecca72", [0, 0, 1], y));
  b.fill([[p[0] + s * 1, p[1]], [p[0] + s * 0.9, p[1] - s * 1.2], [p[0] + s * 1.2, p[1] - s * 1.55], [p[0] + s * 1.3, p[1] - s * 0.35]], b.paint("#c49b46", [1, 0, 0], y));
}

/* ---- water ---- */
export function stream(b, { water, dirt, flood }) {
  const { ctx, light: L, nature: N, lens } = b,
    body = STREAM.filter(([, y]) => y < 206),
    full = flood ? 1.75 : 0.42 + (water / 100) * 0.95,
    wide = (x, y) => (4.4 + Math.sin(y / 9) * 0.6 + Math.max(0, -y) * 0.05) * full;
  const bank = hex(water < 30 ? "#b8a47c" : "#a4946c");
  b.fill(b.ribbon(body, (x, y) => 8.4 + Math.sin(y / 7) * 0.9 + (flood ? 5 : 0)), b.flat(mix(bank, SNOW, N.snow * 0.6), 40));
  // Stones along the water.
  for (let i = 0; i < 90; i++) {
    const [x, y] = body[Math.floor(chance(i, 601) * body.length)],
      p = b.on(x + (chance(i, 602) < 0.5 ? -1 : 1) * (2.6 + chance(i, 603) * 1.7), y + (chance(i, 604) - 0.5) * 6),
      s = lens.scale(y);
    b.dot(p, Math.max(0.6, s * (0.2 + chance(i, 605) * 0.32)), b.flat(mix(hex("#b9b3a2"), SNOW, N.snow * 0.7), y));
  }
  const clean = mix(hex("#3f8fae"), L.sky[1], 0.42),
    foul = hex("#76703f"),
    base = mix(clean, foul, Math.min(1, dirt * 1.25)),
    shape = b.ribbon(body, wide, 0.12),
    // Water takes its light from the sky.
    dim = Math.min(1, (L.amb[1] + L.sun[1] * 0.55) * 1.02);
  b.fill(shape, css(mix(base, L.haze, 0.08).map((v) => v * dim)));
  ctx.save();
  ctx.beginPath();
  shape.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.clip();
  ctx.lineCap = "round";
  const shine = mix(base, L.sky[2], 0.72).map((v) => v * Math.min(1, dim * 1.15));
  for (let i = 0; i < 70; i++) {
    const [x, y] = body[Math.floor(chance(i, 611) * (body.length - 1))],
      s = lens.scale(y),
      p = b.on(x + (chance(i, 612) - 0.5) * 3.4 * full, y + (chance(i, 613) - 0.5) * 7, 0.12),
      long = s * (0.8 + chance(i, 614) * 1.9);
    b.line([p, [p[0] - long * 0.35, p[1] + long * 0.3]], css(shine, 0.6), Math.max(0.6, s * 0.17));
  }
  if (dirt > 0.38)
    for (let i = 0; i < 60; i++) {
      const [x, y] = body[Math.floor(chance(i, 621) * (body.length - 1))],
        p = b.on(x + (chance(i, 622) - 0.5) * 4 * full, y + (chance(i, 623) - 0.5) * 7, 0.14);
      b.dot(p, Math.max(0.7, lens.scale(y) * (0.2 + chance(i, 624) * 0.45)), b.flat("#e9e3cd", y, 0.55 * dirt));
    }
  ctx.restore();
}

/* ---- ways ---- */
/** The main road never dips below this; the stream passes under it. */
const FLAT = -0.35;
export function ways(b, { road, lamps }) {
  const { nature: N, lens, ctx } = b,
    bad = Math.max(0, Math.min(1, (62 - road) / 45)),
    wetness = N.wet ? 0.3 : 0,
    white = N.snow * 0.72;
  const dust = mix(hex("#c9b48a"), hex("#8f7350"), wetness + bad * 0.3);
  // Lanes of the village first, the main road over them.
  for (const r of ROADS.slice(1)) {
    const y = r.points[Math.floor(r.points.length / 2)][1];
    b.fill(b.ribbon(r.points, r.width + 1.7), b.flat(mix(mix(dust, N.deep, 0.42), SNOW, white), y));
    b.fill(b.ribbon(r.points, r.width), b.flat(mix(dust, SNOW, white), y));
    for (const side of [-0.23, 0.23])
      b.fill(b.ribbon(r.points, r.width * 0.15, 0.07, r.width * side), b.flat(mix(mix(dust, [96, 76, 50], 0.5), SNOW, white * 0.5), y, 0.55));
  }
  square(b);
  const main = ROADS[0],
    over = streamX(-8),
    tar = mix(hex("#6d7072"), hex("#a48c67"), bad * 0.7);
  b.fill(b.ribbon(main.points, main.width + 3, 0.05, 0, FLAT), b.flat(mix(mix(dust, N.lit, 0.25), SNOW, white), -8));
  b.fill(b.ribbon(main.points, main.width, 0.08, 0, FLAT), b.flat(mix(tar, SNOW, white * 0.55), -8));
  const edge = b.flat("#eceadf", -8, 0.75 * (1 - bad) * (1 - white * 0.7));
  for (const side of [-0.44, 0.44]) b.fill(b.ribbon(main.points, 0.2, 0.1, main.width * side, FLAT), edge);
  for (let x = -250; x < 250; x += 8) {
    const lineAt = (u) => {
      const i = main.points.findIndex(([px]) => px >= u),
        [x2, y2] = main.points[Math.max(1, i)],
        [x1, y1] = main.points[Math.max(1, i) - 1];
      return [u, y1 + ((y2 - y1) * (u - x1)) / (x2 - x1 || 1)];
    };
    if (chance(x + 300, 640) < bad * 0.9) continue;
    b.fill(b.ribbon([lineAt(x), lineAt(x + 4)], 0.24, 0.1, 0, FLAT), b.flat("#f2efe2", -8, 0.85 * (1 - white * 0.8)));
  }
  // Holes, cracks and puddles tell how the road is.
  const holes = Math.round(bad * 46);
  for (let i = 0; i < holes; i++) {
    const r = ROADS[chance(i, 651) < 0.55 ? 0 : 1 + Math.floor(chance(i, 652) * 5)],
      [x, y] = r.points[Math.floor(chance(i, 653) * r.points.length)],
      px = x + (r === main ? (chance(i, 654) - 0.5) * 40 : 0),
      py = y + (chance(i, 655) - 0.5) * r.width * 0.7,
      size = 0.5 + chance(i, 656) * 1.2;
    b.fill(b.oval(px, py, size * 1.4, size, 0.1, 12), b.flat("#7b6a52", py, 0.5));
    b.fill(b.oval(px + 0.1, py - 0.15, size * 1.1, size * 0.72, 0.1, 12), N.wet ? css(mix(b.light.sky[1], hex("#6b5a43"), 0.3), 0.85) : b.flat("#5b4d3b", py, 0.7));
  }
  if (lamps > 0) ctx.lineCap = "butt";
  // The two sides of the bridge on the main road.
  for (const y of [-4.1, -12.4]) {
    const wall = [
      [over - 6.5, y],
      [over + 6.5, y],
    ];
    const low = wall.map(([x, yy]) => b.at(x, yy, y < -8 ? -1.6 : 0)),
      high = wall.map(([x, yy]) => b.at(x, yy, 1.05));
    b.fill([...low, ...high.reverse()], b.paint("#c2b69c", [0, -1, 0], y));
    b.fill([b.at(over - 6.5, y, 1.05), b.at(over + 6.5, y, 1.05), b.at(over + 6.5, y + 0.6, 1.05), b.at(over - 6.5, y + 0.6, 1.05)], b.paint(mix(hex("#d8cdb4"), SNOW, N.snow), [0, 0, 1], y));
    const s = lens.scale(y);
    if (s > 4)
      for (let x = over - 5.6; x < over + 6; x += 1.9) b.line([b.at(x, y, 0.1), b.at(x, y, 0.95)], b.paint("#9c907a", [0, -1, 0], y, 0.7), Math.max(0.5, s * 0.07));
  }
}
function square(b) {
  const { nature: N, lens } = b,
    white = N.snow * 0.6,
    stone = mix(hex("#d3c4a4"), SNOW, white),
    { x, y, rx, ry } = SQUARE,
    s = lens.scale(y);
  b.fill(b.oval(x, y, rx + 1, ry + 0.9), b.flat(mix(hex("#a5946f"), SNOW, white), y));
  b.fill(b.oval(x, y, rx, ry, 0.08), b.flat(stone, y));
  const joint = b.flat(mix(stone, [110, 92, 64], 0.5), y, 0.6);
  for (const k of [0.34, 0.56, 0.78]) b.line(b.oval(x, y, rx * k, ry * k, 0.1), joint, Math.max(0.5, s * 0.09), true);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * 6.2832;
    b.line([b.on(x + Math.cos(a) * rx * 0.34, y + Math.sin(a) * ry * 0.34, 0.1), b.on(x + Math.cos(a) * rx, y + Math.sin(a) * ry, 0.1)], joint, Math.max(0.4, s * 0.07));
  }
}
/** Low stone walls that hold the slope between the rows of houses. */
export function terraces(b) {
  const { nature: N, lens } = b;
  for (let row = 0; row < 11; row++) {
    const y0 = 62 + row * 11.5;
    for (let x = -74, i = 0; x < 86; x += 9, i++) {
      const id = row * 40 + i;
      if (chance(id, 701) < 0.42) continue;
      const y = y0 + (chance(id, 702) - 0.5) * 3,
        far = x + 6 + chance(id, 703) * 4;
      if (nearWay(x, y, 2) || nearWay(far, y, 2) || nearWay((x + far) / 2, y, 2)) continue;
      if (Math.abs(x - streamX(y)) < 9 || Math.abs(far - streamX(y)) < 9) continue;
      if ([...Object.values(PLACES), MOSQUE, PROJECTS.hotel].some((p) => Math.abs((x + far) / 2 - p.x) < p.w / 2 + 6 && Math.abs(y - p.y) < p.d / 2 + 5)) continue;
      const s = lens.scale(y),
        up = 0.9 + chance(id, 704) * 0.5,
        a = b.on(x, y),
        c = b.on(far, y);
      b.fill([a, [a[0], a[1] - up * s], [c[0], c[1] - up * s], c], b.paint("#a89b82", [0, -1, 0], y));
      b.line([[a[0], a[1] - up * s], [c[0], c[1] - up * s]], b.flat(mix(hex("#cdc2a6"), SNOW, N.snow), y), Math.max(0.8, s * 0.24));
      if (s > 3.4)
        for (let k = 1; k < 5; k++) {
          const t = k / 5;
          b.line([[a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t - up * s * (k % 2 ? 0.15 : 0.5)], [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t - up * s * (k % 2 ? 0.5 : 0.95)]], b.paint("#857962", [0, -1, 0], y, 0.8), Math.max(0.4, s * 0.06));
        }
    }
  }
}

/* ---- trees ---- */
const puff = (b, x, y, r, list, fill) => {
  const { ctx } = b;
  ctx.beginPath();
  for (const [dx, dy, k] of list) {
    ctx.moveTo(x + dx * r + k * r, y + dy * r);
    ctx.arc(x + dx * r, y + dy * r, k * r, 0, 6.2832);
  }
  ctx.fillStyle = fill;
  ctx.fill();
};
const CROWN = [
  [-0.55, 0.1, 0.52],
  [0.52, 0.14, 0.5],
  [-0.24, -0.4, 0.56],
  [0.3, -0.36, 0.54],
  [0, 0.12, 0.62],
  [0, -0.72, 0.42],
];
const LIGHTER = [
  [-0.5, -0.06, 0.36],
  [-0.24, -0.52, 0.4],
  [0.12, -0.72, 0.3],
  [-0.02, -0.1, 0.36],
];
const branches = (b, x, y, r, trunk, y3, seed) => {
  const { ctx } = b,
    c = b.paint(mix(hex("#7a6248"), SNOW, b.nature.snow * 0.25), [-0.4, -0.8, 0.2], y3);
  ctx.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    const a = -1.5708 + (i - 3) * 0.33 + (chance(seed + i, 802) - 0.5) * 0.2,
      from = trunk * (0.75 + (i % 3) * 0.1);
    b.line([[x, y - from], [x + Math.cos(a) * r * 0.62, y - from + Math.sin(a) * r * 0.8], [x + Math.cos(a - 0.2) * r * 1.02, y - from + Math.sin(a - 0.1) * r * 1.3]], c, Math.max(0.6, r * 0.075));
  }
  ctx.lineCap = "butt";
};
/** A round tree: fruit trees near the houses, walnuts by the stream. */
export function tree(b, wx, wy, tall, seed, { fruit = false, dead = false, big = false } = {}) {
  const { nature: N } = b,
    s = b.size(wy),
    [x, y] = b.on(wx, wy),
    r = tall * 0.4 * s,
    trunk = tall * 0.38 * s,
    bark = b.paint("#77604a", [-0.5, -0.8, 0.1], wy);
  b.fill([[x - r * 0.13, y], [x - r * 0.08, y - trunk], [x + r * 0.08, y - trunk], [x + r * 0.14, y]], bark);
  const full = dead ? 0 : N.full;
  if (full < 0.95) branches(b, x, y, r, trunk, wy, seed);
  const bloom = fruit && !dead ? N.bloom : 0;
  if (full > 0.05 || bloom > 0.1) {
    const own = mix(N.leafTone, hex(N.crop === "plough" ? ["#c8552b", "#e0a93a", "#a9b04a"][seed % 3] : "#4f8a3a"), N.crop === "plough" ? 0.6 : chance(seed, 803) * 0.34),
      leaf = bloom > 0.3 ? mix(hex(seed % 2 ? "#f3c6cf" : "#fbeef0"), own, 0.12) : own,
      cy = y - trunk - r * 0.62,
      a = full > 0.7 || bloom > 0.5 ? 1 : 0.5 + full * 0.5,
      k = big ? 1.12 : 1;
    puff(b, x + r * 0.05, cy + r * 0.12, r * k, CROWN, b.paint(mix(leaf, [36, 66, 44], 0.24), [0.4, -0.55, 0.12], wy, a));
    puff(b, x - r * 0.06, cy - r * 0.04, r * 0.92 * k, CROWN, b.paint(leaf, [-0.3, -0.7, 0.35], wy, a));
    puff(b, x - r * 0.12, cy - r * 0.08, r * 0.9 * k, LIGHTER, b.paint(mix(leaf, [255, 246, 190], 0.2), [-0.5, -0.4, 0.75], wy, a * 0.9));
  }
  if (N.snow > 0.4 && full < 0.1)
    for (let i = 0; i < 4; i++) b.dot([x + (i - 1.5) * r * 0.34, y - trunk - r * (0.5 + 0.42 * (i % 2))], r * 0.12, b.paint(SNOW, [0, 0, 1], wy, 0.8));
}
/** Poplars stand in rows along water and roads. */
export function poplar(b, wx, wy, tall, seed, { dead = false } = {}) {
  const { ctx, nature: N } = b,
    s = b.size(wy),
    [x, y] = b.on(wx, wy),
    H = tall * s,
    W = tall * 0.115 * s,
    bark = b.paint("#a59a82", [-0.5, -0.8, 0.1], wy),
    full = dead ? 0 : N.full;
  b.fill([[x - W * 0.16, y], [x - W * 0.05, y - H * 0.96], [x + W * 0.05, y - H * 0.96], [x + W * 0.18, y]], bark);
  if (full < 0.9)
    for (let i = 0; i < 9; i++) {
      const t = 0.2 + i * 0.085,
        side = i % 2 ? 1 : -1;
      b.line([[x, y - H * t], [x + side * W * (0.95 - t * 0.55), y - H * (t + 0.13)]], bark, Math.max(0.5, W * 0.09));
    }
  if (full > 0.05) {
    const leaf = mix(N.leafTone, hex(N.crop === "plough" ? "#e6b53c" : "#6d9f48"), 0.4),
      a = full > 0.7 ? 1 : 0.45 + full * 0.5,
      body = (dx, k, fill) => {
        ctx.beginPath();
        ctx.moveTo(x + dx, y - H);
        ctx.bezierCurveTo(x + dx + W * 0.7 * k, y - H * 0.84, x + dx + W * 1.15 * k, y - H * 0.4, x + dx + W * 0.34 * k, y - H * 0.13);
        ctx.quadraticCurveTo(x + dx, y - H * 0.08, x + dx - W * 0.34 * k, y - H * 0.13);
        ctx.bezierCurveTo(x + dx - W * 1.15 * k, y - H * 0.4, x + dx - W * 0.7 * k, y - H * 0.84, x + dx, y - H);
        ctx.fillStyle = fill;
        ctx.fill();
      };
    body(W * 0.1, 1, b.paint(mix(leaf, [34, 64, 44], 0.26), [0.45, -0.5, 0.12], wy, a));
    body(-W * 0.16, 0.74, b.paint(leaf, [-0.5, -0.7, 0.2], wy, a));
    body(-W * 0.34, 0.36, b.paint(mix(leaf, [255, 246, 190], 0.24), [-0.7, -0.4, 0.5], wy, a * 0.85));
  }
}
export function pine(b, wx, wy, tall, seed) {
  const s = b.size(wy),
    [x, y] = b.on(wx, wy),
    H = tall * s,
    W = tall * 0.24 * s,
    own = mix(hex("#4b6f4d"), hex("#6d8a4e"), chance(seed, 811) * 0.6),
    white = b.nature.snow;
  b.fill([[x - W * 0.1, y], [x - W * 0.08, y - H * 0.25], [x + W * 0.08, y - H * 0.25], [x + W * 0.1, y]], b.paint("#6d5a45", [-0.4, -0.8, 0], wy));
  for (let i = 0; i < 4; i++) {
    const low = y - H * (0.14 + i * 0.2),
      half = W * (1 - i * 0.2),
      top = low - H * 0.36;
    b.fill([[x - half, low], [x, top], [x + half, low], [x, low + H * 0.03]], b.paint(mix(own, [20, 40, 40], 0.24), [0.4, -0.6, 0.1], wy));
    b.fill([[x - half, low], [x, top], [x + half * 0.12, low + H * 0.02]], b.paint(own, [-0.6, -0.6, 0.4], wy));
    if (white > 0.3) b.fill([[x - half * 0.72, low - H * 0.05], [x, top], [x + half * 0.46, low - H * 0.09], [x, low - H * 0.12]], b.paint(SNOW, [-0.4, -0.4, 0.8], wy, white * 0.9));
  }
}
export function bush(b, [x, y], r, wy, seed) {
  const { nature: N } = b,
    leaf = mix(mix(N.leafTone, hex("#5f8c3f"), 0.5), SNOW, N.snow * 0.55);
  puff(b, x, y - r * 0.35, r, [[-0.5, 0, 0.5], [0.45, 0.02, 0.48], [0, -0.2, 0.6]], b.paint(mix(leaf, [30, 48, 36], 0.34), [0.3, -0.7, 0], wy));
  puff(b, x - r * 0.12, y - r * 0.46, r * 0.8, [[-0.45, 0, 0.42], [0.32, 0.06, 0.36], [-0.04, -0.2, 0.46]], b.paint(mix(leaf, N.lit, chance(seed, 820) * 0.3), [-0.5, -0.5, 0.6], wy));
}

/** Everything that grows on its own: [kind, x, y, height, seed]. */
export const WOODS = (() => {
  const out = [];
  // Rows of poplars along the main road and the water.
  for (let x = -128, i = 0; x < 150; x += 6.4, i++) if (chance(i, 851) < 0.5 && Math.abs(x - streamX(-1)) > 6 && (x < -56 || x > 74)) out.push(["poplar", x + chance(i, 852) * 2, -1.5 + chance(i, 853), 11 + chance(i, 854) * 5, i]);
  for (let y = 16, i = 0; y < 180; y += 7.5, i++)
    for (const side of [-1, 1]) {
      const id = i * 2 + (side > 0 ? 1 : 0),
        x = streamX(y) + side * (6.6 + chance(id, 861) * 2.4);
      if (chance(id, 862) < 0.72 && !nearWay(x, y, 1.6) && !Object.values(PLACES).some((p) => Math.abs(p.x - x) < p.w / 2 + 2.5 && Math.abs(p.y - y) < p.d / 2 + 3)) out.push([chance(id, 863) < 0.7 ? "poplar" : "tree", x, y, (chance(id, 863) < 0.7 ? 10 : 6) + chance(id, 864) * 4.5, id]);
    }
  // The wood on the hill.
  for (let i = 0; i < 210; i++) {
    const x = -190 + chance(i, 871) * 390,
      y = 176 + chance(i, 872) * 34 - Math.max(0, Math.abs(x) - 86) * 0.42;
    if (Math.abs(x - streamX(y)) < 8 || inField(x, y, 4)) continue;
    if (Math.abs(x) < 84 && y < 187) continue;
    out.push([chance(i, 873) < 0.8 ? "pine" : "tree", x, y, 7 + chance(i, 874) * 6, i]);
  }
  // Single trees in the meadows.
  for (let i = 0; i < 90; i++) {
    const x = -140 + chance(i, 881) * 290,
      y = -40 + chance(i, 882) * 190;
    if (Math.abs(x) < 78 && y > -2) continue;
    if (nearWay(x, y, 3) || inField(x, y, 2) || Math.abs(x - streamX(y)) < 8 || (y < -14 && Math.abs(x) < 70)) continue;
    out.push(["tree", x, y, 5 + chance(i, 883) * 4, i]);
  }
  return out;
})();
