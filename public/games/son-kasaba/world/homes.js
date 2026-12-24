// The houses of the village in three dimensions. Every plot is built four times over:
// the house people live in, what belongs to their life (washing, wood, a tea table),
// the shell when it is being built, and the ruin. The save decides which one stands.
import { COHORT_ORDER, HOUSES, chance } from "../village/plan.js";
import { homeShape } from "../village/homes.js";
import { MAT, blend } from "./kit.js";
import { heightAt } from "./land.js";
import { clamp } from "./vec.js";

/** Numbers of things in the table of states: places first, then the houses in four guises. */
export const HOME_IDS = 64;
export const GUISES = { house: 0, life: 128, shell: 256, ruin: 384 };
export const PLOTS = COHORT_ORDER.flatMap((kind) => HOUSES[kind]);
const INDEX = new Map(PLOTS.map((home, i) => [home, i]));
export const homeId = (home, guise) => HOME_IDS + INDEX.get(home) + GUISES[guise];
export const footOf = ({ x, y }) => [x, heightAt(x, y) + 0.12, -y];

/** Clay dulls with the years; whitewash is not the only thing people paint with. */
const TILE = (c, id) => blend(blend(c, "#8f6a4e", 0.42), id % 3 ? "#a2563c" : "#7d5443", 0.24);
const PAINT = ["#d8b472", "#b7cbd1", "#d9ad97", "#bccdb0", "#cf9576", "#e3cf97", "#c9bfd0"];
const wallOf = (s, id) => (chance(id, 301) < 0.44 ? PAINT[Math.floor(chance(id, 302) * PAINT.length)] : s.wall);
const WOOD = "#7a5638",
  DARK = "#4d3626",
  WHITE = "#f3ecdd";
const rail = (k, x0, x1, y, z, color = WOOD, tall = 0.95) => {
  k.box((x0 + x1) / 2, y + tall - 0.08, z, x1 - x0, 0.09, 0.1, color, { bare: "" });
  const n = Math.max(2, Math.round((x1 - x0) / 0.34));
  for (let i = 0; i <= n; i++) k.box(x0 + ((x1 - x0) * i) / n, y, z, 0.06, tall - 0.06, 0.06, color, { bare: "ud" });
};
/** Water warmed by the sun, on every second roof between Edirne and Kars. */
export function heater(k, x, y, z, turn = 0) {
  k.push(x, y, z, turn);
  k.quad([-0.9, 0.1, 0.7], [0.9, 0.1, 0.7], [0.9, 1.05, -0.5], [-0.9, 1.05, -0.5], "#1d2c4b", { mat: MAT.solar });
  k.box(-0.95, 0, 0.1, 0.05, 0.6, 1.2, "#b9bec2");
  k.box(0.95, 0, 0.1, 0.05, 0.6, 1.2, "#b9bec2");
  k.push(-0.95, 1.32, -0.62, Math.PI / 2, 0);
  k.pop();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 6.2832,
      b = ((i + 1) / 8) * 6.2832,
      r = 0.29,
      p = (q, u) => [u, 1.32 + Math.sin(q) * r, -0.62 + Math.cos(q) * r];
    k.quad(p(a, -0.95), p(a, 0.95), p(b, 0.95), p(b, -0.95), "#e8ebec", { mat: MAT.metal, q: 0 });
  }
  k.pop();
}
export function dish(k, x, y, z, turn) {
  k.push(x, y, z, turn, -0.5);
  k.tube(0, -0.6, 0, 0.04, 0.04, 0.7, 4, "#8d9195", { cap: false });
  k.push(0, 0.16, 0.05, 0, Math.PI / 2);
  k.tube(0, 0, 0, 0.12, 0.46, 0.14, 10, "#dfe2e2", { cap: false });
  k.tube(0, 0.13, 0, 0.46, 0.02, 0.005, 10, "#c9cdce", { cap: false });
  k.pop();
  k.pop();
}
/** A striped cloth over a shop window. */
export function awning(k, x0, x1, y, one, two, deep = 1.5, drop = 0.62) {
  const n = Math.max(3, Math.round((x1 - x0) / 0.62)),
    w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const a = x0 + i * w,
      b = a + w,
      c = i % 2 ? two : one;
    k.quad([a, y - drop, deep], [b, y - drop, deep], [b, y, 0.05], [a, y, 0.05], c, { sway: 0 });
    k.quad([a, y - drop - 0.24, deep], [b, y - drop - 0.24, deep], [b, y - drop, deep], [a, y - drop, deep], blend(c, "#000000", 0.08), { sway: 10 });
    k.quad([b, y - drop - 0.01, deep], [a, y - drop - 0.01, deep], [a, y - 0.03, 0.05], [b, y - 0.03, 0.05], blend(c, "#1c1410", 0.45));
  }
  for (const x of [x0, x1]) k.bar([x, y - drop, deep], [x, y - 0.75, 0.05], 0.05, "#6a6259");
}
export function washing(k, x0, z0, x1, z1, seed) {
  const tall = 2,
    CLOTH = ["#f4f1ea", "#d9543f", "#4f86b0", "#f2c14b", "#e9e4da", "#6d9a63", "#b8c9d6", "#e7a9a0"];
  for (const [x, z] of [[x0, z0], [x1, z1]]) k.box(x, -0.6, z, 0.09, tall + 0.7, 0.09, "#83796b");
  k.bar([x0, tall, z0], [x1, tall, z1], 0.03, "#d8d2c4");
  const l = Math.hypot(x1 - x0, z1 - z0),
    n = Math.floor(l / 0.72);
  for (let i = 0; i < n; i++) {
    if (chance(seed + i, 311) < 0.16) continue;
    const t0 = (i + 0.12) / n,
      t1 = (i + 0.88) / n,
      long = 0.55 + chance(seed + i, 312) * 0.65,
      at = (t, y) => [x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t];
    const c = CLOTH[Math.floor(chance(seed + i, 313) * CLOTH.length)];
    k.quad(at(t0, tall - long), at(t1, tall - long), at(t1, tall - 0.02), at(t0, tall - 0.02), c, { sway: 34 });
    k.quad(at(t1, tall - long), at(t0, tall - long), at(t0, tall - 0.02), at(t1, tall - 0.02), c, { sway: 34 });
  }
}
export function logs(k, x, z, wide, high) {
  // The pile is one body of bark; only the sawn ends are cut one by one.
  k.box(x, 0, z, wide, high - 0.02, 0.9, "#6f4f35", { mat: MAT.wood, q: 1, bare: "d" });
  for (let r = 0, y = 0.13; y < high; r++, y += 0.21)
    for (let i = 0; i < wide / 0.24 - (r % 2); i++) {
      const X = x - wide / 2 + 0.12 + i * 0.24 + (r % 2) * 0.12,
        c = blend("#b98d5c", "#dcb889", chance(i + r * 9, 314)),
        at = (q) => [X + Math.cos(q * 1.2566) * 0.112, y + Math.sin(q * 1.2566) * 0.112, z + 0.47];
      for (const q of [1, 2, 3]) k.tri(at(0), at(q), at(q + 1), c);
    }
}
/** A small table with two or more people's worth of stools. */
export function teaTable(k, x, z, y = 0, color = "#b8322a") {
  k.box(x, y + 0.72, z, 0.95, 0.06, 0.95, color, { bare: "" });
  k.box(x, y, z, 0.1, 0.72, 0.1, "#5b3f2b");
  for (const [dx, dz] of [[-0.9, 0], [0.9, 0], [0, 0.9], [0, -0.9]]) {
    k.box(x + dx, y + 0.42, z + dz, 0.42, 0.06, 0.42, "#c39a63", { bare: "" });
    k.box(x + dx, y, z + dz, 0.3, 0.42, 0.3, "#6e4c33");
  }
  for (const [dx, dz] of [[-0.24, 0.1], [0.2, -0.16]]) k.tube(x + dx, y + 0.78, z + dz, 0.05, 0.06, 0.13, 5, "#c0491f", { cap: true });
}

/**
 * The upper floor steps out over the street, as it has done here for three hundred years:
 * all of it, or a bay in the middle. Returns how far the front of the upper floor stands out.
 */
export function jutOf(home) {
  const { two, flat, shop } = homeShape(home),
    c = chance(home.id, 345);
  if (!two || flat) return { whole: 0, bay: 0 };
  if (c < (shop ? 0.55 : 0.36)) return { whole: 0.85, bay: 0 };
  return { whole: 0, bay: !shop && c < 0.6 ? 0.95 : 0 };
}
const UPPER = 3.12;
function windows(k, home, s, { whole, bay }) {
  const { id, w, d } = home,
    floors = s.two ? [1.0, 3.85] : [1.0];
  for (const side of ["front", "right", "left", "back"])
    floors.forEach((up, floor) => {
      const D = floor ? d + whole : d,
        put = () =>
          k.face(w, D, side, (_, long) => {
            const many = side === "front" ? Math.max(2, Math.round(w / 3)) : 2,
              gap = long / many;
            if (s.shop && side === "front" && !floor) {
              k.window(0.55, 0.5, w - 2.75, 2.05, { kind: 200, seed: id + 3, frame: s.shutter, sill: "#d9ccb1", jamb: true });
              k.door(w - 1.75, 1.1, 2.2, s.shutter);
              return;
            }
            for (let i = 0; i < many; i++) {
              const x = gap * (i + 0.5),
                seed = id * 7 + i * 31 + floor * 57 + side.length * 13;
              if (floor && side === "front" && bay && Math.abs(x - w / 2) < w * 0.24 + 0.7) continue;
              if (side === "front" && !floor && i === Math.floor(many / 2)) k.door(x - 0.55, 1.1, 2.15, s.shutter, { lamp: chance(id, 321) < 0.6 });
              else if (side === "back" && chance(seed, 322) < 0.5) continue;
              else k.window(x - 0.56, up, 1.12, 1.4, { seed, shutter: side === "front" || chance(id, 323) < 0.4 ? s.shutter : null, jamb: side === "front" });
            }
          });
      if (floor) k.at(0, 0, whole / 2, 0, put);
      else put();
    });
}
/** Slanting beams from the wall to the edge of what stands out over it. */
const braces = (k, x0, x1, z, out, n) => {
  for (let i = 0; i < n; i++) {
    const x = x0 + ((x1 - x0) * i) / (n - 1);
    k.bar([x, UPPER - 1.02, z + 0.04], [x, UPPER - 0.06, z + out - 0.12], 0.15, WOOD, { mat: MAT.wood });
  }
  k.box((x0 + x1) / 2, UPPER - 0.17, z + out / 2, x1 - x0 + 0.24, 0.17, out, DARK, { mat: MAT.wood, bare: "" });
};
const TRIM = ["#ffffff", "#efe3c8", "#e9ded0"];
function lived(k, home) {
  const { id, w, d: ground, kind } = home,
    shape = homeShape(home),
    s = { ...shape, tile: TILE(shape.tile, id), wall: wallOf(shape, id) },
    jut = jutOf(home),
    d = ground + jut.whole,
    trim = TRIM[id % 3];
  if (jut.whole) {
    k.walls(w, ground, UPPER, s.wall, { deep: 3.4 });
    braces(k, -w / 2 + 0.12, w / 2 - 0.12, ground / 2, jut.whole, Math.max(3, Math.round(w / 2.6)));
  } else k.walls(w, ground, s.h, s.wall, { deep: 3.4 });
  windows(k, home, s, jut);
  // Everything above stands on the upper floor, which may lean out a little to the front.
  k.push(0, 0, jut.whole / 2, 0);
  if (jut.whole) k.walls(w, d, s.h, s.wall, { from: UPPER });
  if (!s.flat && !s.hip) for (const side of ["right", "left"]) k.gable(w, d, s.h, s.rise, side, s.wall);
  if (s.two)
    for (const side of ["front", "right", "left"]) k.face(w, d, side, (_, long) => k.box(long / 2, UPPER, 0.05, long + 0.12, 0.16, 0.12, trim, { bare: "b" }));
  if (s.timber)
    for (const side of ["front", "right", "left"])
      k.face(w, d, side, (_, long) => {
        for (const y of [3.28, 5.35]) k.box(long / 2, y, 0.05, long, 0.17, 0.1, WOOD, { mat: MAT.wood, bare: "b" });
        for (let i = 0; i <= 4; i++) k.box(0.09 + ((long - 0.18) * i) / 4, 3.28, 0.05, 0.17, 2.1, 0.1, WOOD, { mat: MAT.wood, bare: "bd" });
      });
  if (jut.bay) {
    // The bay: three sides of windows over the door, with a little roof of its own.
    const half = w * 0.24,
      z = d / 2,
      top = s.h - 0.34,
      out = jut.bay;
    braces(k, -half + 0.1, half - 0.1, z, out, 3);
    k.at(0, 0, z + out / 2 - 0.02, 0, () => {
      k.walls(half * 2, out, top, s.timber ? s.wall : blend(s.wall, trim, 0.4), { from: UPPER, sides: ["front", "right", "left"] });
      k.face(half * 2, out, "front", (_, long) => {
        for (const x of [0.32, 0.68]) k.window(long * x - 0.46, 3.85, 0.92, 1.36, { seed: id * 9 + x * 50, jamb: true });
        k.box(long / 2, UPPER, 0.05, long + 0.12, 0.16, 0.12, trim, { bare: "b" });
      });
      for (const side of ["left", "right"]) k.face(half * 2, out, side, (_, long) => k.window(long / 2 - 0.24, 3.85, 0.48, 1.36, { seed: id * 11 + side.length, kind: 2 }));
    });
    const e = half + 0.28;
    k.quad([-e, top - 0.02, z + out + 0.3], [e, top - 0.02, z + out + 0.3], [e, top + 0.42, z], [-e, top + 0.42, z], s.tile, { mat: MAT.tile, uv: [[-e, 0], [e, 0], [e, out + 0.4], [-e, out + 0.4]] });
    k.quad([-e, top - 0.12, z + out + 0.3], [e, top - 0.12, z + out + 0.3], [e, top - 0.02, z + out + 0.3], [-e, top - 0.02, z + out + 0.3], blend(s.tile, "#2a1c16", 0.4));
    k.quad([e, top - 0.12, z + out + 0.3], [-e, top - 0.12, z + out + 0.3], [-e, top + 0.3, z], [e, top + 0.3, z], DARK, { shade: 0.6 });
    for (const q of [-1, 1]) k.tri([q * e, top - 0.12, z + out + 0.3], q > 0 ? [q * e, top - 0.12, z] : [q * e, top + 0.42, z], q > 0 ? [q * e, top + 0.42, z] : [q * e, top - 0.12, z], s.wall);
  }
  if (s.flat) {
    k.slab(w, d, s.h, "#cdc4b3");
    // The iron stands ready for the next floor, for when the son comes back.
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const [X, Z] = [x * (w / 2 - 0.4), z * (d / 2 - 0.4)];
      k.box(X, s.h + 0.42, Z, 0.34, 0.75, 0.34, "#a9a294", { mat: MAT.concrete });
      for (const [u, v] of [[-0.09, -0.09], [0.09, 0.09], [0.09, -0.09]]) k.bar([X + u, s.h + 1.1, Z + v], [X + u * 1.6, s.h + 1.75 + chance(id + u, 331) * 0.3, Z + v * 1.5], 0.035, "#7d4a30");
    }
    k.tube(w * 0.22, s.h + 0.42, -d * 0.16, 0.52, 0.52, 1.15, 9, "#3f6b95");
    heater(k, -w * 0.18, s.h + 0.42, d * 0.12);
    k.chimney(w * 0.34, s.h + 0.42, d * 0.2, 1);
    if (chance(id, 332) < 0.6) dish(k, -w * 0.36, s.h + 1.3, d * 0.32, 0.6);
  } else {
    k.roof(w, d, s.h, s.rise, s.tile, { hip: s.hip ? 1 : 0, over: 0.62 });
    const at = (id % 2 ? 1 : -1) * w * 0.2;
    k.chimney(at, s.h + s.rise * 0.46, 0.55, s.rise * 0.54 + 0.85);
    const slope = Math.atan2(s.rise, d / 2 + 0.6);
    if (chance(id, 21) < 0.34) {
      k.push(-at * 1.1, s.h + s.rise * 0.42, d * 0.26, 0, slope * 0.2);
      heater(k, 0, 0, 0);
      k.pop();
    }
    if (chance(id, 22) < 0.42) dish(k, -w * 0.36, s.h + 0.85, d * 0.44, 0.5);
  }
  k.pop();
  // A balcony for the evenings, or a porch with posts.
  if (s.two && !s.shop && !jut.whole && !jut.bay && chance(id, 341) < 0.72) {
    const half = w * (0.2 + chance(id, 342) * 0.14),
      z = d / 2,
      deep = 1.35;
    k.box(0, 3.1, z + deep / 2, half * 2, 0.2, deep, s.timber ? WOOD : "#d8cdb6", { mat: s.timber ? MAT.wood : MAT.concrete, bare: "" });
    rail(k, -half, half, 3.3, z + deep - 0.06, s.timber ? WOOD : "#5c544b");
    for (const x of [-half + 0.08, half - 0.08]) {
      k.at(x, 0, z + deep / 2, Math.PI / 2, (q) => rail(q, -deep / 2 + 0.05, deep / 2 - 0.05, 3.3, 0, s.timber ? WOOD : "#5c544b"));
      if (chance(id, 343) < 0.6) k.box(x, -1.5, z + deep - 0.12, 0.17, 4.6, 0.17, s.timber ? WOOD : "#cfc4ad", { bare: "ud" });
    }
  } else if (!s.two && !s.flat && chance(id, 344) < 0.55) {
    const z = d / 2,
      deep = 2;
    k.quad([-w / 2 - 0.3, 2.35, z + deep], [w / 2 + 0.3, 2.35, z + deep], [w / 2 + 0.3, s.h - 0.05, z - 0.1], [-w / 2 - 0.3, s.h - 0.05, z - 0.1], s.tile, { mat: MAT.tile });
    k.quad([w / 2 + 0.3, 2.27, z + deep], [-w / 2 - 0.3, 2.27, z + deep], [-w / 2 - 0.3, s.h - 0.13, z - 0.1], [w / 2 + 0.3, s.h - 0.13, z - 0.1], "#8a6b4c", { shade: 0.7 });
    const n = Math.max(3, Math.round(w / 2.6));
    for (let i = 0; i < n; i++) k.box(-w / 2 + (w * i) / (n - 1), -1.2, z + deep - 0.2, 0.16, 3.55, 0.16, WOOD, { mat: MAT.wood, bare: "ud" });
    k.box(0, -1.1, z + deep / 2, w, 1.16, deep, "#b7a88b", { mat: MAT.stone, bare: "d" });
  }
  if (kind === "farmers") {
    // A stable leans on the house.
    k.at(w / 2 + 2.1, 0, -0.5 - jut.whole / 2, 0, (q) => {
      q.walls(4, d * 0.8, 2.3, "#b59b72", { mat: MAT.stone, sides: ["front", "right", "back"], deep: 2.8 });
      q.quad([-2.1, 2.95, d * 0.4 + 0.3], [2.35, 2.2, d * 0.4 + 0.3], [2.35, 2.2, -d * 0.4 - 0.3], [-2.1, 2.95, -d * 0.4 - 0.3], "#9a5a41", { mat: MAT.tile });
      q.face(4, d * 0.8, "front", () => q.door(1.2, 1.5, 1.9, "#5e4630", { step: false }));
    });
  }
}
/** What tells you that somebody is home. */
function life(k, home) {
  const s = homeShape(home),
    { id, w, d, kind } = home,
    z = d / 2;
  const low = (x, zz) => {
    // The yard follows the ground, not the floor of the house.
    const a = (home.turn * Math.PI) / 180,
      X = home.x + Math.cos(a) * x + Math.sin(a) * zz,
      Y = home.y + Math.sin(a) * x - Math.cos(a) * zz;
    return heightAt(X, Y) - (heightAt(home.x, home.y) + 0.12);
  };
  const yard = (x, zz, draw) => k.at(x, low(x, zz), zz, 0, draw);
  if (s.shop) awning(k.push(0, 0, z, 0), -w / 2 + 0.4, w / 2 - 2, 3.0, id % 2 ? "#c94a35" : "#f1e8d6", id % 2 ? "#f1e8d6" : "#3f7f6d");
  if (s.shop) k.pop();
  if (chance(id, 351) < 0.4) yard(-w / 2 - 1.6, z + 1.4, (q) => washing(q, -1.6, 0, 2.6, 0.6, id));
  if (chance(id, 352) < 0.42) yard(w / 2 + (kind === "farmers" ? 5.4 : 1.1), 0.4, (q) => q.at(0, 0, 0, Math.PI / 2, (r) => logs(r, 0, 0, 2.4, 1.2)));
  if (chance(id, 353) < 0.4) yard(-w * 0.24, z + 2.6, (q) => teaTable(q, 0, 0, 0, id % 3 ? "#d9d2c0" : "#b8322a"));
  if (chance(id, 354) < 0.66) {
    // Geraniums in oil tins under the window.
    for (let i = 0; i < 4; i++) {
      const x = -w / 2 + 0.6 + i * 0.6;
      yard(x, z + 0.55, (q) => {
        q.box(0, 0, 0, 0.28, 0.34, 0.28, ["#c7b24c", "#b9bfc0", "#4d7ea3"][i % 3]);
        q.dome(0, 0.36, 0, 0.24, i % 2 ? "#c8322b" : "#d8657f", { n: 5, rings: 2, mat: MAT.hedge });
      });
    }
  }
  if (kind !== "trades" && chance(id, 355) < 0.5) {
    // A garden behind a low wall.
    const X = w / 2 + 1.2,
      Z = z + 4.6,
      wall = (x0, z0, x1, z1) => {
        const l = Math.hypot(x1 - x0, z1 - z0),
          n = Math.ceil(l / 2);
        for (let i = 0; i < n; i++) {
          const t = (i + 0.5) / n,
            x = x0 + (x1 - x0) * t,
            zz = z0 + (z1 - z0) * t;
          k.at(x, low(x, zz) - 0.5, zz, Math.atan2(-(z1 - z0), x1 - x0), (q) => q.box(0, 0, 0, l / n + 0.05, 1.25, 0.34, "#b3a283", { mat: MAT.stone }));
        }
      };
    wall(-X, Z, -1.2, Z);
    wall(1.2, Z, X, Z);
    wall(-X, z - 1, -X, Z);
    for (let r = 0; r < 3; r++)
      for (let i = 0; i < 5; i++) yard(-w / 2 + 0.2 + i * 0.6, z + 2.4 + r * 0.7, (q) => q.tube(0, 0, 0, 0.25, 0.06, 0.24, 5, r === 1 ? "#7d9c46" : "#527d3b", { mat: MAT.hedge }));
  }
}
/** Bare floors, a scaffold, a heap of sand. */
function shell(k, home) {
  const s = homeShape(home),
    { w, d, id } = home,
    top = s.two ? 5.8 : 3.2;
  for (let y = 0; y < top; y += 2.9) {
    k.box(0, y - 0.1, 0, w + 0.3, 0.26, d + 0.3, "#b9b3a6", { mat: MAT.concrete, bare: "" });
    for (const x of [-1, 0, 1]) for (const z of [-1, 1]) k.box(x * (w / 2 - 0.2), y, z * (d / 2 - 0.2), 0.36, 2.9, 0.36, "#aaa497", { mat: MAT.concrete, bare: "ud" });
  }
  k.box(0, top - 0.02, 0, w + 0.5, 0.28, d + 0.5, "#c2bcae", { mat: MAT.concrete, bare: "" });
  for (const side of ["back", "left", "right"]) k.face(w - 0.4, d - 0.4, side, (_, long) => k.quad([0, 0, 0], [long, 0, 0], [long, 1.5 + chance(id, 361) * 1.4, 0], [0, 2.6, 0], "#b4573c", { mat: MAT.brick }));
  for (let i = 0; i <= 4; i++) k.bar([-w / 2 - 0.3 + ((w + 0.6) * i) / 4, -1.2, d / 2 + 1], [-w / 2 - 0.3 + ((w + 0.6) * i) / 4, top + 1.1, d / 2 + 1], 0.09, "#c9a56b");
  for (const y of [1.8, 3.9, 5.8]) if (y < top + 1) k.box(0, y, d / 2 + 0.75, w + 0.8, 0.07, 0.62, "#c29b61", { mat: MAT.wood, bare: "" });
  k.tube(w / 2 + 2.2, -0.9, d / 2 + 0.6, 1.7, 0.1, 1.7, 11, "#d9c08d", { cap: false });
  k.box(-w / 2 - 1.9, -0.6, d / 2 + 0.3, 1.5, 1.25, 1, "#b1553b", { mat: MAT.brick });
}
/** Walls that have given up, a few rafters, stones in the grass. */
function ruin(k, home) {
  const s = homeShape(home),
    { w, d, id } = home,
    wall = blend(wallOf(s, id), "#8f8574", 0.62),
    h = s.h;
  for (const side of ["front", "right", "back", "left"])
    k.face(w, d, side, (_, long) => {
      const n = 6,
        up = (i) => h * (0.34 + 0.62 * chance(id * 3 + i + side.length * 17, 371)) * (side === "back" ? 1.05 : 1);
      for (let i = 0; i < n; i++) {
        const a = (long * i) / n,
          b = (long * (i + 1)) / n,
          gap = side === "front" && i === 2;
        if (gap) continue;
        const hole = side !== "back" && (i === 1 || i === 4),
          o = { mat: MAT.plaster, q: 255 };
        const piece = (y0, y1a, y1b) => {
          k.quad([a, y0, 0], [b, y0, 0], [b, y1b, 0], [a, y1a, 0], wall, { ...o, uv: [[a, y0], [b, y0], [b, y1b], [a, y1a]] });
          k.quad([b, y0, -0.45], [a, y0, -0.45], [a, y1a, -0.45], [b, y1b, -0.45], wall, { ...o, shade: 0.6, uv: [[b, y0], [a, y0], [a, y1a], [b, y1b]] });
          k.quad([a, y1a, 0], [b, y1b, 0], [b, y1b, -0.45], [a, y1a, -0.45], "#a58d6d", { mat: MAT.stone });
        };
        piece(-2.6, hole ? 1 : up(i), hole ? 1 : up(i + 1));
        if (hole && up(i) > 2.6) {
          piece(2.4, up(i), up(i + 1));
          k.quad([a, 1, -0.02], [b, 1, -0.02], [b, 1, -0.45], [a, 1, -0.45], "#8f7c62", { mat: MAT.stone });
        }
      }
    });
  for (let i = 0; i < 4; i++) {
    const x = -w / 2 + (w * (i + 0.5)) / 4;
    if (chance(id + i, 372) < 0.75) k.bar([x, h * 0.86, d / 2 - 0.3], [x + (chance(id + i, 373) - 0.5) * 2, h + s.rise * (0.2 + chance(id + i, 374) * 0.7), -d * 0.1], 0.2, DARK, { mat: MAT.wood });
  }
  for (let i = 0; i < 16; i++) {
    const a = chance(id + i, 381) * 6.28,
      r = chance(id + i, 382) * 0.9,
      z = Math.sin(a) * r * (d / 2 + 1.6) + 0.8,
      q = 0.25 + chance(id + i, 383) * 0.5;
    k.push(Math.cos(a) * r * (w / 2 + 1), -0.35 - Math.max(0, z - d / 2) * 0.28, z, a, 0.3);
    k.box(0, 0, 0, q * 1.4, q, q, i % 3 ? "#a08a6b" : "#9b4f38", { mat: i % 3 ? MAT.stone : MAT.brick, bare: "" });
    k.pop();
  }
  for (let i = 0; i < 9; i++) k.dome((chance(id + i, 391) - 0.5) * w * 1.3, -0.4, (chance(id + i, 392) - 0.3) * d, 0.5 + chance(id + i, 393) * 0.7, "#5f7a3e", { n: 6, rings: 3, tall: 0.8, mat: MAT.hedge });
  void WHITE;
}
/** All plots in all guises, one mesh. Stops after every plot, so that the page can go on in between. */
export function* homesOneByOne(kit) {
  for (const home of PLOTS) {
    for (const [guise, draw] of [["house", lived], ["life", life], ["shell", shell], ["ruin", ruin]]) {
      kit.obj = homeId(home, guise);
      kit.seed = home.id % 251;
      const [x, y, z] = footOf(home);
      kit.at(x, y, z, (home.turn * Math.PI) / 180, (k) => draw(k, home));
    }
    yield;
  }
}
export function buildHomes(kit) {
  const steps = homesOneByOne(kit);
  while (!steps.next().done);
}
/** From the life of a house to what the shader needs: [light, how much of it stands, wear]. */
export function homeStates({ is, months }) {
  const on = (lit, wear) => ({ house: [lit, 1, wear], life: [lit, lit > 0 ? 1 : 0, 0], shell: [0, 0, 0], ruin: [0, 0, 0.9] });
  if (is === "lived" || is === "fresh") return on(1, 0);
  if (is === "new") return { ...on(0, 0), house: [0, 0, 0], shell: [0, 1, 0] };
  if (is === "ruin" || months > 20) return { ...on(0, 0), house: [0, 0, 1], ruin: [0, 1, 0.92] };
  return on(0, clamp(0.16 + months * 0.042, 0, 0.92));
}
