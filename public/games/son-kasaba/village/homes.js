// Houses. A lived-in house has light, washing on the line and a smoking chimney; an
// empty one closes its shutters first, then loses its colour, then its roof.
import { chance, ground } from "./plan.js";
import { css, hex, mix } from "./light.js";
import { PANE, darkPane } from "./brush.js";
import { puffOf, tree } from "./nature.js";

const SNOW = hex("#f4f7fb");
const GREY = hex("#a39d92");

/* ---- parts every building uses ---- */
/** A wall seen from outside: q(t, up), t metres from its left end. */
export function wallOf(site, side, w, d) {
  if (side === "front") return { long: w, n: site.n.front, q: (t, up) => site.p(t - w / 2, -d / 2, up) };
  if (side === "right") return { long: d, n: site.n.right, q: (t, up) => site.p(w / 2, t - d / 2, up) };
  if (side === "left") return { long: d, n: site.n.left, q: (t, up) => site.p(-w / 2, d / 2 - t, up) };
  return { long: w, n: site.n.back, q: (t, up) => site.p(w / 2 - t, d / 2, up) };
}
export const box = (b, wall, t0, u0, t1, u1, fill) => b.fill([wall.q(t0, u0), wall.q(t1, u0), wall.q(t1, u1), wall.q(t0, u1)], fill);
/** The two or three sides the viewer sees, far ones first. */
export function walls(b, site, { w, d, h, color, plinth = "#a99c84", gable = 0, paint = null, eaves = 0.55 }) {
  const sides = ["back", "left", "right", "front"].filter((side) => side !== "back" && site.sees(side)),
    out = [];
  for (const side of sides) {
    const wall = wallOf(site, side, w, d),
      low = side === "front" ? [site.drop(-w / 2, -d / 2), site.drop(w / 2, -d / 2)] : side === "right" ? [site.drop(w / 2, -d / 2), site.drop(w / 2, d / 2)] : [site.drop(-w / 2, d / 2), site.drop(-w / 2, -d / 2)],
      peak = gable > 0 && side !== "front" ? [wall.q(wall.long / 2, h + gable)] : [];
    // A plinth of stone where the ground falls away.
    b.fill([wall.q(0, -Math.max(0, low[0]) - 0.25), wall.q(wall.long, -Math.max(0, low[1]) - 0.25), wall.q(wall.long, 0.35), wall.q(0, 0.35)], b.paint(plinth, wall.n, site.y));
    b.fill([wall.q(0, 0.3), wall.q(wall.long, 0.3), wall.q(wall.long, h), ...peak, wall.q(0, h)], b.paint(color, wall.n, site.y));
    if (paint) paint(wall, side);
    if (eaves > 0) box(b, wall, 0, h - eaves, wall.long, h, css(b.light.shade[0], b.light.shade[1] * 0.75));
    out.push([wall, side]);
  }
  // One quiet line where two walls meet.
  if (sides.length > 1) {
    const u = site.sees("right") ? w / 2 : -w / 2;
    b.line([site.p(u, -d / 2, 0.2), site.p(u, -d / 2, h)], css(b.light.shade[0], 0.22), Math.max(0.6, site.s * 0.07));
  }
  return out;
}
/** A tiled roof: hipped or with two gables. holes: 0 (whole) to 1. */
export function roof(b, site, { w, d, h, rise, color, over = 0.55, hip = true, tiles = true, holes = 0, seed = 0, snow = b.nature.snow }) {
  const W = w / 2 + over,
    D = d / 2 + over,
    R = hip ? Math.max(0.5, W - D * 0.82) : W,
    slope = rise / D,
    hipSlope = rise / Math.max(0.5, W - R),
    p = site.p,
    top = h + rise,
    eye = [b.lens.eye[0] - site.x, b.lens.eye[1] - site.y, b.lens.eye[2] - site.floor - h],
    faces = (n) => n[0] * eye[0] + n[1] * eye[1] + n[2] * eye[2] > 0,
    // Half-melted snow keeps to the ridge and leaves the eaves red.
    deep = snow > 0.8,
    own = deep ? mix(hex(color), SNOW, 0.95) : hex(color),
    shade = (n, more) => b.paint(own, n, site.y, 1, more),
    // How far up the slope a line can go at a distance u from the middle.
    reach = (u) => (hip ? Math.min(1, (W - Math.abs(u)) / Math.max(0.01, W - R)) : 1),
    spot = (u, m) => p(u, -D * (1 - m), h + rise * m);
  const back = site.tilt("back", slope);
  if (faces(back)) b.fill([p(-W, D, h), p(W, D, h), p(R, 0, top), p(-R, 0, top)], shade(back));
  for (const side of ["left", "right"]) {
    if (!hip) continue;
    const n = site.tilt(side, hipSlope),
      k = side === "left" ? -1 : 1;
    if (faces(n)) b.fill([p(k * W, -D, h), p(k * W, D, h), p(k * R, 0, top)], shade(n));
  }
  const front = site.tilt("front", slope);
  b.fill([p(-W, -D, h), p(W, -D, h), p(R, 0, top), p(-R, 0, top)], shade(front));
  const s = site.s;
  if (snow > 0.3 && !deep) {
    const low = [],
      steps = Math.max(4, Math.round((2 * W) / 1.6));
    for (let i = 0; i <= steps; i++) {
      const u = -W + (2 * W * i) / steps,
        m = Math.min(reach(u), 1 - snow * (0.82 + chance(seed + i, 71) * 0.5));
      low.push(spot(u, Math.max(0.04, m)));
    }
    b.fill([p(-R, 0, top), ...low, p(R, 0, top)], b.paint(SNOW, front, site.y));
    for (const side of ["left", "right"]) {
      const n = site.tilt(side, hipSlope),
        k = side === "left" ? -1 : 1,
        t = 1 - snow * 0.95;
      if (hip && faces(n)) b.fill([p(k * R, 0, top), p(k * (W - (W - R) * t), -D * (1 - t), h + rise * t), p(k * (W - (W - R) * t), D * (1 - t), h + rise * t)], b.paint(SNOW, n, site.y));
    }
  }
  if (tiles && s > 2.6 && snow < 0.3) {
    const line = b.paint(mix(own, [50, 20, 14], 0.42), front, site.y, 0.5),
      gap = s > 9 ? 0.72 : 1.15;
    for (let u = -W + gap; u < W - 0.2; u += gap) {
      const m = reach(u);
      if (m > 0.08) b.line([spot(u, 0), spot(u, m * 0.98)], line, Math.max(0.45, s * 0.05));
    }
    if (s > 5)
      for (const m of [0.3, 0.6]) {
        const half = hip ? W - m * (W - R) : W;
        b.line([spot(-half, m), spot(half, m)], line, Math.max(0.4, s * 0.045));
      }
  }
  // Missing tiles show the dark loft and its rafters.
  if (holes > 0) {
    const dark = b.paint("#3a2f2a", front, site.y),
      beam = b.paint("#8b7355", front, site.y),
      many = Math.ceil(holes * 5);
    for (let i = 0; i < many; i++) {
      const u = (chance(seed, 31 + i) - 0.5) * W * 1.1,
        m = 0.15 + chance(seed, 41 + i) * 0.45,
        half = (0.5 + chance(seed, 51 + i) * 1.1) * (0.6 + holes),
        tall = 0.14 + chance(seed, 61 + i) * 0.22;
      b.fill([spot(u - half, m), spot(u + half * 0.8, m - 0.05), spot(u + half, m + tall), spot(u - half * 0.3, m + tall * 1.2)], dark);
      if (s > 4) b.line([spot(u, m - 0.04), spot(u, m + tall * 1.1)], beam, Math.max(0.5, s * 0.1));
    }
  }
  const crest = b.paint(snow > 0.3 ? SNOW : mix(own, [255, 236, 214], 0.28), [0, -0.3, 0.95], site.y),
    thick = Math.max(0.7, s * 0.16);
  b.line([p(-R, 0, top), p(R, 0, top)], crest, thick);
  if (hip) {
    b.line([p(-W, -D, h), p(-R, 0, top)], crest, thick * 0.7);
    b.line([p(W, -D, h), p(R, 0, top)], crest, thick * 0.7);
  }
  b.line([p(-W, -D, h), p(W, -D, h)], css(b.light.shade[0], 0.34), Math.max(0.6, s * 0.1));
}
/** A window. state: "lit", "dark", "shut", "board", "hole". */
export function pane(b, site, wall, t, up, wide, tall, state, { frame = "#f7f1e2", shutters = null } = {}) {
  const s = site.s,
    y = site.y,
    paint = (c, a = 1) => b.paint(c, wall.n, y, a);
  if (wide * s < 1.1) return;
  const edge = s > 3 ? 0.13 : 0.06;
  if (s > 2.2 && state !== "hole") box(b, wall, t - edge, up - edge, t + wide + edge, up + tall + edge, paint(frame));
  if (state === "lit") {
    const g = Math.max(0.001, b.light.glow),
      calm = mix(mix(darkPane(b), hex("#dfe7e4"), 0.18), PANE.lit, g);
    box(b, wall, t, up, t + wide, up + tall, css(calm));
    if (g < 0.5 && s > 5) box(b, wall, t, up, t + wide * 0.32, up + tall, paint("#f3ede0", 0.8));
    if (g > 0.5 && s > 3) box(b, wall, t + wide * 0.18, up + tall * 0.3, t + wide * 0.82, up + tall * 0.86, css(PANE.hot, 0.55));
    if (s > 7) {
      b.line([wall.q(t + wide / 2, up), wall.q(t + wide / 2, up + tall)], paint(frame, 0.85), Math.max(0.6, s * 0.06));
      b.line([wall.q(t, up + tall * 0.62), wall.q(t + wide, up + tall * 0.62)], paint(frame, 0.85), Math.max(0.6, s * 0.06));
    }
    if (g > 0.3) b.glow(wall.q(t + wide / 2, up + tall / 2), s * (1.9 + wide), g * 0.62);
  } else if (state === "dark" || state === "hole") {
    box(b, wall, t, up, t + wide, up + tall, state === "hole" ? paint("#2b2624") : css(mix(darkPane(b), b.light.haze, 0.06).map((v) => v * (b.light.glow > 0.8 ? 0.45 : 0.85))));
  } else {
    // Closed shutters, later planks nailed across.
    box(b, wall, t, up, t + wide, up + tall, paint(state === "board" ? "#3a322c" : "#83745f"));
    if (state === "board") for (const k of [0.12, 0.45, 0.76]) b.fill([wall.q(t - 0.1, up + tall * k), wall.q(t + wide + 0.1, up + tall * (k + 0.07)), wall.q(t + wide + 0.1, up + tall * (k + 0.22)), wall.q(t - 0.1, up + tall * (k + 0.15))], paint("#9c8567"));
    else if (s > 4) b.line([wall.q(t + wide / 2, up), wall.q(t + wide / 2, up + tall)], paint("#5d5142"), Math.max(0.5, s * 0.08));
  }
  if (shutters && state !== "shut" && state !== "board" && s > 5) {
    box(b, wall, t - 0.52, up, t - 0.12, up + tall, paint(shutters));
    box(b, wall, t + wide + 0.12, up, t + wide + 0.52, up + tall, paint(shutters));
  }
}
export function door(b, site, wall, t, wide, tall, color, open = false) {
  box(b, wall, t - 0.12, 0, t + wide + 0.12, tall + 0.12, b.paint("#efe6d2", wall.n, site.y));
  box(b, wall, t, 0, t + wide, tall, open ? css(mix(hex("#4a3b2e"), PANE.lit, b.light.glow * 0.9)) : b.paint(color, wall.n, site.y));
  if (site.s > 6 && !open) b.dot(wall.q(t + wide * 0.78, tall * 0.46), Math.max(0.5, site.s * 0.06), b.paint("#e8d9a0", wall.n, site.y));
}
export function chimney(b, site, u, v, from, tall, { color = "#c9b99a", size = 0.72 } = {}) {
  const k = size / 2,
    { p, n, y } = site;
  if (site.sees("right")) b.fill([p(u + k, v - k, from), p(u + k, v + k, from), p(u + k, v + k, from + tall), p(u + k, v - k, from + tall)], b.paint(color, n.right, y));
  if (site.sees("left")) b.fill([p(u - k, v - k, from), p(u - k, v + k, from), p(u - k, v + k, from + tall), p(u - k, v - k, from + tall)], b.paint(color, n.left, y));
  b.fill([p(u - k, v - k, from), p(u + k, v - k, from), p(u + k, v - k, from + tall), p(u - k, v - k, from + tall)], b.paint(color, n.front, y));
  b.fill([p(u - k * 1.3, v - k * 1.3, from + tall), p(u + k * 1.3, v - k * 1.3, from + tall), p(u + k * 1.3, v - k * 1.3, from + tall + 0.2), p(u - k * 1.3, v - k * 1.3, from + tall + 0.2)], b.paint(b.nature.snow > 0.4 ? "#f1f3f6" : "#a08e74", n.front, y));
  return p(u, v, from + tall + 0.3);
}
/** Smoke for a still picture; the living picture lets it rise by itself. */
export function smoke(b, [x, y], s, seed, { tint = "#f1eee8", many = 7, big = 1 } = {}) {
  const img = puffOf(mix(b.tone(tint, [-0.3, -0.5, 0.5], 60), b.light.haze, 0.2)),
    { ctx } = b;
  for (let i = many; i > 0; i--) {
    const t = i / many,
      r = (0.42 + t * 1.5) * s * big,
      X = x + (t * t * 3.4 + Math.sin(i * 1.3 + seed) * 0.22) * s * big,
      Y = y - t * 5 * s * big;
    ctx.globalAlpha = 0.5 * (1 - t * 0.86);
    ctx.drawImage(img, X - r, Y - r, r * 2, r * 2);
  }
  ctx.globalAlpha = 1;
}

/* ---- the houses of the village ---- */
const WALLS = {
  retired: ["#f3e7cf", "#ead7b0", "#efe0c6", "#e4c79a"],
  families: ["#f5ecd9", "#efd9b0", "#d5e0de", "#efcdb6", "#dfe0bf"],
  young: ["#f1e4cc", "#d9dfe0", "#ecc7a8", "#e9d58f"],
  trades: ["#f3e3c0", "#e8c78e", "#dcd9c2"],
  farmers: ["#d8bf96", "#cdb084", "#e5d3ae", "#c9b491"],
  workers: ["#e3d5bd", "#dccbb0", "#e6dbc6"],
  newcomers: ["#e4e4dc", "#d8dfe2", "#ece5d4"],
  educated: ["#cbbfa8", "#efe7d8", "#d9cdb4"],
};
const TILES = ["#c3543a", "#b64b33", "#cb6243", "#ab4832", "#bf5c3e", "#c96a4a"];
const SHUTTERS = ["#3f6f8f", "#4f7f63", "#8a5a3c", "#2f5d7c", "#6b7f4e"];
/** What a house looks like never changes; only its life does. */
export function homeShape(home) {
  const { id, kind } = home,
    tall = { retired: 0.45, families: 0.62, young: 0.8, trades: 0.75, farmers: 0.2, workers: 0, newcomers: 0.3, educated: 0.6 }[kind];
  const two = chance(id, 11) < tall;
  return {
    two,
    h: two ? 5.5 + chance(id, 12) * 0.5 : 3.1 + chance(id, 12) * 0.4,
    rise: 1.9 + chance(id, 13) * 0.7,
    hip: chance(id, 14) < (kind === "farmers" || kind === "workers" ? 0.25 : 0.66),
    flat: kind === "young" ? chance(id, 15) < 0.4 : kind === "newcomers",
    wall: WALLS[kind][Math.floor(chance(id, 16) * WALLS[kind].length)],
    tile: TILES[Math.floor(chance(id, 17) * TILES.length)],
    shutter: SHUTTERS[Math.floor(chance(id, 18) * SHUTTERS.length)],
    timber: kind === "retired" && two && chance(id, 19) < 0.6,
    shop: kind === "trades" && two,
  };
}
/**
 * state.is: "lived", "new" (being built), "fresh" (just finished), "empty", "ruin".
 * state.months: how long it has been so. Returns the mouth of a smoking chimney, if any.
 */
export function house(b, home, state, { still = true, blackout = false, words = {} } = {}) {
  const site = b.site(home.x, home.y, home.turn),
    k = homeShape(home),
    { id, w, d } = home,
    { h, rise } = k,
    s = site.s;
  if (state.is === "new") return building(b, site, home, k);
  const lived = state.is === "lived" || state.is === "fresh",
    old = state.is === "ruin" ? 30 : lived ? 0 : state.months,
    fade = lived ? 0 : Math.min(0.62, 0.2 + old * 0.028),
    wall = mix(hex(k.wall), GREY, fade),
    tile = mix(hex(k.tile), hex("#8c7f72"), fade * 0.9),
    glass = (i) => {
      if (lived) return b.light.glow > 0.8 || b.light.glow === 0 || chance(id, 70 + i) < 0.6 ? (blackout ? "dark" : "lit") : "dark";
      return old >= 9 ? (chance(id, 70 + i) < 0.55 ? "hole" : "board") : old >= 4 ? "board" : "shut";
    };
  if (!lived) weeds(b, site, w, d, id, Math.min(1, old / 10));
  walls(b, site, {
    w,
    d,
    h,
    color: wall,
    gable: k.hip || k.flat ? 0 : rise,
    paint(face, side) {
      const paint = (c, a) => b.paint(c, face.n, site.y, a),
        floors = k.two ? [0.95, 3.75] : [0.95];
      if (k.shop && side === "front") {
        // A shop below the flat.
        box(b, face, 0.6, 0.35, w - 2.2, 2.5, lived ? css(mix(darkPane(b), PANE.lit, 0.25 + b.light.glow * 0.6)) : paint("#6f665a"));
        if (!lived && s > 4) for (let u = 0.7; u < 2.5; u += 0.35) b.line([face.q(0.6, u), face.q(w - 2.2, u)], paint("#544c42"), Math.max(0.4, s * 0.05));
        if (lived) awning(b, site, -w / 2 + 0.4, w / 2 - 2, d / 2, 2.75, ["#d9563c", "#f4ead6"][id % 2 ? 0 : 1], ["#f4ead6", "#4c8a78"][id % 2 ? 0 : 1]);
      }
      if (k.timber && s > 3) {
        const beam = paint(mix(hex("#6b4a32"), GREY, fade), 0.9),
          thick = Math.max(0.6, s * 0.12);
        for (const up of [2.9, 5.2]) b.line([face.q(0, up), face.q(face.long, up)], beam, thick);
        for (let t = 0; t <= face.long + 0.01; t += face.long / 4) b.line([face.q(t, 2.9), face.q(t, 5.4)], beam, thick * 0.8);
      }
      floors.forEach((up, floor) => {
        const many = side === "front" ? Math.max(2, Math.round(w / 3)) : 2,
          skip = side === "front" && floor === 0 ? Math.floor(many / 2) : -1;
        if (k.shop && side === "front" && floor === 0) return door(b, site, face, w - 1.7, 1.05, 2.1, lived ? k.shutter : "#6d6152");
        for (let i = 0; i < many; i++) {
          const t = ((i + 0.5) / many) * face.long - 0.55;
          if (i === skip) door(b, site, face, t, 1.1, 2.15, lived ? k.shutter : "#74695a", !lived && old > 12);
          else pane(b, site, face, t, up, 1.1, 1.35, glass(i + floor * 4 + (side === "front" ? 0 : 9)), { shutters: lived && side === "front" ? k.shutter : null });
        }
      });
      if (old > 5 && s > 3) {
        // Plaster falls off in patches.
        for (let i = 0; i < 3; i++) {
          const t = chance(id, 90 + i) * (face.long - 1.5),
            up = chance(id, 95 + i) * (h - 1.6) + 0.3;
          b.fill([face.q(t, up), face.q(t + 1.1, up + 0.1), face.q(t + 1.4, up + 0.8), face.q(t + 0.4, up + 1)], paint("#a08567", 0.7));
        }
      }
    },
  });
  let mouth = null;
  if (k.flat) {
    slab(b, site, w, d, h, lived ? "#d6cbb7" : "#a79f92");
    if (lived && s > 3) {
      heater(b, site, w * 0.12, -0.6, h + 0.35, 0.9);
      dish(b, site, -w * 0.3, -d * 0.2, h + 0.4);
    }
    if (lived) mouth = chimney(b, site, w * 0.32, d * 0.2, h + 0.2, 1.2);
  } else {
    if (lived) mouth = chimney(b, site, (id % 2 ? 1 : -1) * w * 0.2, 0.5, h + rise * 0.55, rise * 0.45 + 0.95);
    else if (old < 20) chimney(b, site, (id % 2 ? 1 : -1) * w * 0.2, 0.5, h + rise * 0.55, rise * 0.45 + 0.6, { color: "#a99e8a" });
    if (old < 26) roof(b, site, { w, d, h, rise, color: css6(tile), hip: k.hip, holes: old >= 6 ? Math.min(1, (old - 4) / 12) : 0, seed: id });
    else rafters(b, site, w, d, h, rise);
    if (lived && s > 3) {
      if (chance(id, 21) < 0.3) heater(b, site, w * 0.16, -d * 0.24, h + rise * 0.5, 0.9);
      if (chance(id, 22) < 0.42) dish(b, site, -w * 0.32, -d * 0.4, h + 0.4);
    }
  }
  if (lived) belongings(b, site, home, k);
  if (state.is === "empty" && old < 7 && s > 4) forSale(b, site, w, words.forSale || "SATILIK");
  const cold = b.nature.snow > 0.05 || b.nature.full < 0.95 || b.hour === "morning" || b.hour === "dusk";
  if (!mouth || blackout || !(cold ? chance(id, 23) < 0.85 : chance(id, 23) < 0.18)) return null;
  if (still) smoke(b, mouth, s, id);
  return { p: mouth, s, id };
}
const css6 = (c) => `#${c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("")}`;
export function slab(b, site, w, d, h, color, edge = 0.55) {
  const { p, n, y } = site,
    W = w / 2 + 0.25,
    D = d / 2 + 0.25,
    top = mix(hex(color), SNOW, b.nature.snow * 0.9);
  b.fill([p(-W, -D, h + edge), p(W, -D, h + edge), p(W, D, h + edge), p(-W, D, h + edge)], b.paint(mix(top, [120, 112, 100], 0.12), n.up, y));
  for (const side of ["left", "right", "front"]) {
    if (!site.sees(side)) continue;
    const [a, c] = side === "front" ? [[-W, -D], [W, -D]] : side === "right" ? [[W, -D], [W, D]] : [[-W, D], [-W, -D]];
    b.fill([p(...a, h - 0.05), p(...c, h - 0.05), p(...c, h + edge), p(...a, h + edge)], b.paint(top, n[side], y));
  }
}
function rafters(b, site, w, d, h, rise) {
  const c = b.paint("#6f5b48", [-0.4, -0.6, 0.4], site.y),
    thick = Math.max(0.6, site.s * 0.14);
  b.fill([site.p(-w / 2, -d / 2, h), site.p(w / 2, -d / 2, h), site.p(w / 2, d / 2, h), site.p(-w / 2, d / 2, h)], b.paint("#4a4038", [0, 0, 1], site.y));
  for (let u = -w / 2 + 0.6; u < w / 2; u += 1.5) if (chance(Math.round(u * 10) + 200, 33) < 0.72) b.line([site.p(u, -d / 2, h), site.p(u + 0.1, 0, h + rise * 0.86)], c, thick);
  b.line([site.p(-w * 0.42, 0, h + rise * 0.86), site.p(w * 0.18, 0, h + rise * 0.8)], c, thick);
}
/** Solar water heater: the sign of a lived-in roof all over Anatolia. */
function heater(b, site, u, v, up, k) {
  const { p, y, s } = site;
  b.fill([p(u - 0.95 * k, v - 0.7, up - 0.1), p(u + 0.95 * k, v - 0.7, up - 0.1), p(u + 0.95 * k, v + 0.5, up + 0.95), p(u - 0.95 * k, v + 0.5, up + 0.95)], b.paint("#33507a", [-0.2, -0.6, 0.7], y));
  b.line([p(u - 1 * k, v + 0.6, up + 1.15), p(u + 1 * k, v + 0.6, up + 1.15)], b.paint("#eef0ee", [-0.4, -0.5, 0.6], y), Math.max(1, s * 0.42));
}
function dish(b, site, u, v, up) {
  const [x, y] = site.p(u, v, up),
    r = Math.max(1, site.s * 0.46),
    { ctx } = b;
  b.line([[x, y + r * 1.1], [x, y]], b.paint("#8d8d88", [0, -1, 0], site.y), Math.max(0.6, r * 0.2));
  ctx.beginPath();
  ctx.ellipse(x, y - r * 0.1, r * 0.78, r, 0.5, 0, 6.2832);
  ctx.fillStyle = b.paint("#f1f1ec", [-0.5, -0.6, 0.4], site.y);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + r * 0.12, y - r * 0.04, r * 0.5, r * 0.72, 0.5, 0, 6.2832);
  ctx.fillStyle = b.paint("#c9ccc9", [0.4, -0.6, 0.2], site.y);
  ctx.fill();
}
/** Striped cloth over a shop window: from u0 to u1 at the front wall. */
export function awning(b, site, u0, u1, v, up, one, two, deep = 1.5) {
  const { p, y, s } = site,
    many = Math.max(3, Math.round((u1 - u0) / 0.9)),
    n = site.tilt("front", 0.5);
  for (let i = 0; i < many; i++) {
    const a = u0 + ((u1 - u0) * i) / many,
      c = u0 + ((u1 - u0) * (i + 1)) / many;
    b.fill([p(a, -v, up + 0.3), p(c, -v, up + 0.3), p(c, -v - deep, up - 0.45), p(a, -v - deep, up - 0.45)], b.paint(i % 2 ? two : one, n, y));
  }
  b.line([p(u0, -v - deep, up - 0.47), p(u1, -v - deep, up - 0.47)], css(b.light.shade[0], 0.35), Math.max(0.6, s * 0.09));
}
function weeds(b, site, w, d, id, much) {
  const { nature: N } = b;
  if (N.snow > 0.6) return;
  const c = mix(N.deep, hex("#8c8348"), 0.45);
  for (let i = 0; i < 6 + much * 16; i++) {
    const [x, y] = site.world((chance(id, 120 + i) - 0.5) * (w + 3), -d / 2 - 0.3 - chance(id, 150 + i) * 2.2),
      p = b.on(x, y),
      up = site.s * (0.6 + chance(id, 180 + i) * (0.8 + much));
    b.line([p, [p[0] + up * 0.22, p[1] - up]], b.flat(c, y, 0.9), Math.max(0.6, site.s * 0.12));
  }
}
function forSale(b, site, w, text) {
  const [x, y] = site.world(-w * 0.34, -5.6),
    p = b.on(x, y),
    s = site.s,
    { ctx } = b;
  b.line([p, [p[0], p[1] - s * 1.7]], b.paint("#7d6a54", [-0.3, -0.9, 0], y), Math.max(0.7, s * 0.12));
  b.fill([[p[0] - s * 1.05, p[1] - s * 2.4], [p[0] + s * 1.05, p[1] - s * 2.4], [p[0] + s * 1.05, p[1] - s * 1.45], [p[0] - s * 1.05, p[1] - s * 1.45]], b.paint("#fbf7ec", [-0.3, -0.9, 0.1], y));
  b.fill([[p[0] - s * 1.05, p[1] - s * 1.62], [p[0] + s * 1.05, p[1] - s * 1.62], [p[0] + s * 1.05, p[1] - s * 1.45], [p[0] - s * 1.05, p[1] - s * 1.45]], b.paint("#c8402f", [-0.3, -0.9, 0.1], y));
  if (s > 11) {
    ctx.fillStyle = b.paint("#c8402f", [-0.3, -0.9, 0.1], y);
    ctx.font = `800 ${s * 0.5}px Overpass, Arial, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, p[0], p[1] - s * 2, s * 1.9);
  } else b.line([[p[0] - s * 0.7, p[1] - s * 2], [p[0] + s * 0.7, p[1] - s * 2]], b.paint("#c8402f", [-0.3, -0.9, 0.1], y), Math.max(0.8, s * 0.2));
}
/** Washing, cars, wood for the winter: people live here. */
function belongings(b, site, home, k) {
  const { id, kind, w, d } = home,
    s = site.s,
    N = b.nature;
  if (s < 2.4) return;
  const away = (u, v) => {
    const [x, y] = site.world(u, v);
    return [x, y, b.on(x, y)];
  };
  if (chance(id, 24) < 0.5 && kind !== "trades") {
    const side = site.sees("right") ? -1 : 1,
      [x, y] = site.world(side * (w / 2 + 2.6), 0.4);
    if (Math.abs(ground(x, y) - site.floor) < 3) tree(b, x, y, 3.6 + chance(id, 25) * 1.8, id, { fruit: true });
  }
  if (!N.wet && N.snow < 0.3 && chance(id, 26) < 0.42) {
    // The washing line.
    const [, y1, p1] = away(w / 2 + 0.8, -d / 2 - 1),
      [, , p2] = away(w / 2 + 4.4, -d / 2 - 1.4),
      up = s * 1.6,
      post = b.paint("#7d6a54", [-0.3, -0.9, 0], y1);
    b.line([p1, [p1[0], p1[1] - up]], post, Math.max(0.6, s * 0.1));
    b.line([p2, [p2[0], p2[1] - up]], post, Math.max(0.6, s * 0.1));
    b.line([[p1[0], p1[1] - up], [p2[0], p2[1] - up]], post, Math.max(0.4, s * 0.04));
    const cloth = ["#f7f5ee", "#d4574a", "#5b8fb8", "#f0c75a", "#f7f5ee", "#7aa66b"];
    for (let i = 0; i < 4; i++) {
      const t = 0.1 + i * 0.22,
        x = p1[0] + (p2[0] - p1[0]) * t,
        yy = p1[1] - up + (p2[1] - p1[1]) * t,
        wide = s * 0.62,
        tall = s * (0.6 + chance(id, 130 + i) * 0.5);
      b.fill([[x, yy], [x + wide, yy], [x + wide * 0.96, yy + tall], [x + wide * 0.04, yy + tall]], b.paint(cloth[(id + i) % 6], [-0.3, -0.8, 0.3], y1));
    }
  } else if (chance(id, 27) < 0.4 && kind !== "farmers") {
    const [, y, p] = away(-w / 2 - 2.4, -d / 2 - 1.6);
    car(b, p, s, ["#f2f0ea", "#c23b2e", "#3d6d94", "#d9d3c2", "#6f8f5a"][id % 5], y, id % 2 ? 1 : -1);
  }
  if (kind === "farmers" && chance(id, 28) < 0.55) {
    const [, y, p] = away(-w / 2 - 3, -d / 2 - 2);
    tractor(b, p, s, y, id % 2 ? 1 : -1);
  }
  if ((N.full < 0.95 || N.snow > 0) && chance(id, 29) < 0.6) {
    // Firewood along the side.
    const u = site.sees("right") ? w / 2 + 0.5 : -w / 2 - 0.5;
    for (let r = 0; r < 3; r++)
      for (let i = 0; i < 5; i++) b.dot(site.p(u, -d / 2 + 1 + i * 0.62, 0.3 + r * 0.44), Math.max(0.6, s * 0.23), b.paint((i + r) % 2 ? "#c79a63" : "#a97b4a", [-0.2, -0.9, 0.2], site.y));
  }
  if (k.two && s > 4 && chance(id, 30) < 0.5 && !k.shop && site.sees("front")) {
    // A balcony with flowers.
    const { p, n, y } = site,
      u0 = -w * 0.3,
      u1 = w * 0.16,
      v = -d / 2;
    b.fill([p(u0, v - 1.1, 2.95), p(u1, v - 1.1, 2.95), p(u1, v - 1.1, 3.12), p(u0, v - 1.1, 3.12)], b.paint("#e6dcc6", n.front, y));
    for (let u = u0; u <= u1 + 0.01; u += (u1 - u0) / 7) b.line([p(u, v - 1.1, 3.1), p(u, v - 1.1, 3.95)], b.paint("#5b4a3c", n.front, y), Math.max(0.4, s * 0.05));
    b.line([p(u0, v - 1.1, 3.95), p(u1, v - 1.1, 3.95)], b.paint("#5b4a3c", n.front, y), Math.max(0.5, s * 0.08));
    if (N.snow < 0.3 && N.full > 0.5) for (let i = 0; i < 5; i++) b.dot(p(u0 + ((u1 - u0) * (i + 0.5)) / 5, v - 1.15, 3.95), Math.max(0.6, s * 0.17), b.paint(["#d8432f", "#e98aa0", "#f3d24f"][i % 3], [-0.3, -0.7, 0.5], y));
  }
}
export function car(b, [x, y], s, color, wy, way = 1) {
  const n = [-0.3, -0.9, 0.1],
    at = (u, v) => [x + u * s * way, y - v * s];
  b.fill([at(-1.9, 0.35), at(1.9, 0.35), at(1.9, 0.95), at(1.1, 1.02), at(0.6, 1.5), at(-1, 1.5), at(-1.45, 1.02), at(-1.9, 0.95)], b.paint(color, n, wy));
  b.fill([at(-0.86, 1.05), at(-0.72, 1.4), at(0.5, 1.4), at(0.86, 1.05)], css(mix(darkPane(b), b.light.haze, 0.15)));
  for (const u of [-1.15, 1.15]) b.dot(at(u, 0.36), Math.max(0.6, s * 0.36), b.paint("#2d2b2a", n, wy));
}
export function tractor(b, [x, y], s, wy, way = 1) {
  const n = [-0.3, -0.9, 0.1],
    at = (u, v) => [x + u * s * way, y - v * s];
  b.fill([at(-0.4, 0.7), at(1.9, 0.7), at(1.9, 1.45), at(-0.4, 1.55)], b.paint("#c93a2a", n, wy));
  b.fill([at(-1.5, 0.8), at(-0.2, 0.8), at(-0.2, 1.5), at(-1.5, 1.5)], b.paint("#a92f22", n, wy));
  b.line([at(-1.35, 1.4), at(-1.25, 2.7), at(-0.1, 2.7), at(-0.1, 1.4)], b.paint("#3b3734", n, wy), Math.max(0.6, s * 0.12));
  b.fill([at(-1.5, 2.65), at(0.1, 2.65), at(0.1, 2.85), at(-1.5, 2.85)], b.paint("#c93a2a", n, wy));
  b.line([at(1.2, 1.4), at(1.2, 2.2)], b.paint("#3b3734", n, wy), Math.max(0.5, s * 0.1));
  b.dot(at(-0.95, 0.82), Math.max(0.8, s * 0.82), b.paint("#2d2b2a", n, wy));
  b.dot(at(-0.95, 0.82), Math.max(0.5, s * 0.36), b.paint("#e6b43c", n, wy));
  b.dot(at(1.45, 0.46), Math.max(0.6, s * 0.46), b.paint("#2d2b2a", n, wy));
}
/** A family's whole house on one truck. */
export function mover(b, [x, y], s, wy, way) {
  const n = [-0.3, -0.9, 0.1],
    at = (u, v) => [x + u * s * way, y - v * s],
    block = (u0, v0, u1, v1, c) => b.fill([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], b.paint(c, n, wy));
  block(-4.4, 0.75, 1.9, 1.5, "#4c7b8f");
  block(-4, 1.5, -2.3, 3.1, "#b98a56");
  block(-2.2, 1.5, -0.9, 2.5, "#d4574a");
  block(-0.8, 1.5, 0.4, 2.9, "#e8e2d2");
  block(0.5, 1.5, 1.6, 2.2, "#8a5a3c");
  block(-3.7, 3.1, -1.2, 3.45, "#efe8da");
  b.line([at(-2.1, 2.5), at(-2.1, 3.6), at(-1, 3.6), at(-1, 2.5)], b.paint("#6f4a30", n, wy), Math.max(0.6, s * 0.14));
  b.line([at(-4.3, 1.6), at(-1.6, 3.9), at(1.7, 1.6)], b.paint("#efe6d2", n, wy, 0.8), Math.max(0.5, s * 0.07));
  b.fill([at(2.1, 0.7), at(4, 0.7), at(4, 1.7), at(3.5, 2.8), at(2.1, 2.8)], b.paint("#4c7b8f", n, wy));
  b.fill([at(2.7, 1.7), at(3.8, 1.7), at(3.42, 2.55), at(2.7, 2.55)], css(mix(hex("#3d4c5c"), b.light.haze, 0.2)));
  for (const u of [-3.6, 0.9, 3]) b.dot(at(u, 0.5), Math.max(0.7, s * 0.5), b.paint("#2b2a29", n, wy));
}
/** Bricks and scaffolding: somebody stays and builds. */
function building(b, site, home, k) {
  const { w, d, id } = home,
    { h } = k,
    s = site.s;
  walls(b, site, {
    w,
    d,
    h: h * 0.86,
    color: "#c97a55",
    eaves: 0,
    paint(face, side) {
      if (s > 3) for (let up = 0.7; up < h * 0.86; up += 0.55) b.line([face.q(0, up), face.q(face.long, up)], b.paint("#e2b394", face.n, site.y, 0.7), Math.max(0.4, s * 0.05));
      for (let i = 0; i < 2; i++) for (const up of k.two ? [0.9, 3.4] : [0.9]) box(b, face, ((i + 0.5) / 2) * face.long - 0.6, up, ((i + 0.5) / 2) * face.long + 0.6, up + 1.3, b.paint("#4c3a30", face.n, site.y));
      void side;
    },
  });
  b.fill([site.p(-w / 2, -d / 2, h * 0.86), site.p(w / 2, -d / 2, h * 0.86), site.p(w / 2, d / 2, h * 0.86), site.p(-w / 2, d / 2, h * 0.86)], b.paint("#b9a68c", [0, 0, 1], site.y));
  const pole = b.paint("#d3b27a", [-0.3, -0.9, 0.1], site.y),
    thick = Math.max(0.6, s * 0.1);
  for (let u = -w / 2 - 0.4; u <= w / 2 + 0.5; u += (w + 0.8) / 4) b.line([site.p(u, -d / 2 - 0.9, -site.drop(u, -d / 2 - 0.9)), site.p(u, -d / 2 - 0.9, h + 0.9)], pole, thick);
  for (const up of [1.9, 3.8]) if (up < h + 0.6) b.line([site.p(-w / 2 - 0.4, -d / 2 - 0.9, up), site.p(w / 2 + 0.4, -d / 2 - 0.9, up)], pole, thick * 1.5);
  const [x, y] = site.world(w / 2 + 2, -d / 2 - 1.2),
    p = b.on(x, y);
  b.fill([[p[0] - s * 1.4, p[1]], [p[0], p[1] - s * 1.1], [p[0] + s * 1.5, p[1]]], b.paint("#d9bf8c", [-0.4, -0.6, 0.5], y));
  void id;
  return null;
}
