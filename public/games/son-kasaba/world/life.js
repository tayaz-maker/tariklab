// Everything that moves in the 3D village: people, sheep, traffic, birds, smoke.
import { PLACES, PLANE_TREE, PROJECTS, ROADS, SQUARE, chance, mainRoad } from "../village/plan.js";
import { homeShape } from "../village/homes.js";
import { seasonOf } from "../village/light.js";
import { draw, mesh, refill, use } from "./gl.js";
import { Kit, PLACE } from "./kit.js";
import { heightAt, ROAD_LEVEL } from "./land.js";
import { jutOf } from "./homes.js";
import { RIDES } from "./rides.js";
import { clamp } from "./vec.js";

const FOLK = 96,
  SHEEP = 34,
  PUFFS = 720,
  BIRDS = 11;
const pack = (hex) => parseInt(hex.slice(1), 16);
const DUST = ["#eadbbd", "#d8c4a0", "#f4e9d2"].map(pack),
  PAPER = ["#e8503a", "#ffc94d", "#2f8fd0", "#f4efe3", "#3fae6e", "#e98bb0"].map(pack);
const COATS = ["#9d2f26", "#2f5c86", "#4c6f3f", "#c08a2c", "#5c4a78", "#7a4a30", "#d6d0c2", "#33485c", "#8c3f56", "#3d3a38"].map(pack),
  HATS = ["#2f2a28", "#5c4a38", "#4a4a4c", "#6d5a44", "#3b4654", "#8a7a5c"].map(pack),
  SKIRTS = ["#5a2f3c", "#2f4a5c", "#4a4436", "#6b4a2c", "#3d5240", "#54406a"].map(pack);

/* ---- ways to go ---- */
const WAYS = ROADS.slice(1).map(({ points, width }) => {
  const at = [0];
  for (let i = 1; i < points.length; i++) at.push(at[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  return { points, width, at, long: at[at.length - 1] };
});
const along = ({ points, at, long }, d) => {
  const t = clamp(d, 0, long);
  let i = 1;
  while (i < at.length - 1 && at[i] < t) i++;
  const k = (t - at[i - 1]) / (at[i] - at[i - 1] || 1),
    [a, b] = [points[i - 1], points[i]];
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, b[0] - a[0], b[1] - a[1]];
};

/** A figure of a few boxes: the shader swings the legs and dyes coat and hat. */
function person() {
  const k = new Kit(),
    part = partsOf(k);
  part(1, () => k.box(-0.11, 0, 0, 0.17, 0.86, 0.2, "#33302f", { bare: "" }));
  part(2, () => k.box(0.11, 0, 0, 0.17, 0.86, 0.2, "#33302f", { bare: "" }));
  part(3, () => {
    k.tube(0, 0.72, 0, 0.27, 0.23, 0.76, 9, "#ffffff");
    k.tube(0, 1.48, 0, 0.23, 0.1, 0.08, 9, "#ffffff");
    for (const s of [-1, 1]) k.box(s * 0.29, 0.86, 0.02, 0.12, 0.6, 0.15, "#ffffff", { bare: "" });
  });
  part(0, () => {
    for (const s of [-1, 1]) k.box(s * 0.29, 0.76, 0.02, 0.1, 0.1, 0.12, "#c99b76", { bare: "" });
    k.dome(0, 1.7, 0, 0.15, "#c99b76", { n: 8, rings: 5, whole: true });
    k.box(0, 1.6, 0.13, 0.11, 0.035, 0.04, "#3a2a20", { bare: "" });
  });
  // A flat cap with its peak.
  part(4, () => {
    k.dome(0, 1.735, -0.02, 0.175, "#ffffff", { n: 9, rings: 3, tall: 0.7 });
    k.box(0, 1.73, 0.17, 0.2, 0.03, 0.12, "#ffffff", { bare: "" });
  });
  return k;
}
/** A long skirt, a cardigan and a scarf. */
function woman() {
  const k = new Kit(),
    part = partsOf(k);
  part(4, () => k.tube(0, 0.06, 0, 0.32, 0.2, 0.84, 10, "#ffffff"));
  part(3, () => {
    k.tube(0, 0.84, 0, 0.23, 0.2, 0.58, 9, "#ffffff");
    k.tube(0, 1.42, 0, 0.2, 0.09, 0.08, 9, "#ffffff");
    for (const s of [-1, 1]) k.box(s * 0.25, 0.84, 0.03, 0.11, 0.56, 0.14, "#ffffff", { bare: "" });
  });
  part(0, () => k.dome(0, 1.61, 0.02, 0.135, "#d3a581", { n: 8, rings: 5, whole: true }));
  part(5, () => {
    k.dome(0, 1.6, -0.03, 0.17, "#ffffff", { n: 9, rings: 5, whole: true });
    k.tube(0, 1.36, -0.03, 0.2, 0.13, 0.16, 9, "#ffffff", { cap: false });
  });
  return k;
}
/** Marks which part of a figure the next surfaces belong to; the shader reads it. */
const partsOf = (k) => (n, make) => {
  const at = k.p.length / 3;
  make();
  for (let i = at; i < k.p.length / 3; i++) k.c[i * 4 + 3] = ((n + 0.5) / 8) * 255;
};
function sheep() {
  const k = new Kit(),
    o = { shade: 0.5 / 8 };
  k.dome(0, 0.62, 0, 0.42, "#e9e2d2", { n: 8, rings: 5, whole: true, tall: 0.8, ...o });
  k.dome(0, 0.64, -0.34, 0.34, "#e1d9c8", { n: 7, rings: 5, whole: true, tall: 0.86, ...o });
  k.dome(0, 0.84, 0.46, 0.17, "#2f2a28", { n: 6, rings: 4, whole: true, ...o });
  const at = k.p.length / 3;
  for (const [x, z] of [[-0.18, 0.2], [0.18, 0.2], [-0.18, -0.4], [0.18, -0.4]]) k.box(x, 0, z, 0.09, 0.42, 0.09, "#2f2a28");
  for (let i = at; i < k.p.length / 3; i++) k.c[i * 4 + 3] = 16;
  return k;
}

export function createLife(gl) {
  const crowd = (kit, many) => {
    const { parts, index } = kit.parts(),
      keep = parts.filter((p) => [PLACE.aPos, PLACE.aNor, PLACE.aCol].includes(p.place)),
      at = new Float32Array(many * 4),
      looks = new Float32Array(many * 4);
    const m = mesh(gl, { parts: [...keep, { place: 3, data: at, size: 4, each: 1, name: "at", often: true }, { place: 4, data: looks, size: 4, each: 1, name: "looks", often: true }], index, copies: 0 });
    return { m, at, looks };
  };
  const men = crowd(person(), FOLK),
    women = crowd(woman(), FOLK),
    flock = crowd(sheep(), SHEEP),
    rides = Object.fromEntries(
      Object.entries(RIDES).map(([id, make]) => {
        const k = new Kit();
        make(k);
        return [id, mesh(gl, k.parts())];
      }),
    );
  const puff = { at: new Float32Array(PUFFS * 4), looks: new Float32Array(PUFFS * 4) };
  puff.m = mesh(gl, { parts: [{ place: 0, data: puff.at, size: 4, each: 1, name: "at", often: true }, { place: 1, data: puff.looks, size: 4, each: 1, name: "looks", often: true }], count: 6 });
  const wings = new Kit();
  for (let i = 0; i < BIRDS; i++) for (const s of [-1, 1]) wings.tri([0, 0, 0], [s, 0, 0.2], [0, 0, 0.5], "#26262b");
  const wingParts = wings.parts();
  Object.assign(wingParts.parts[0], { name: "p", often: true });
  const birds = { m: mesh(gl, wingParts), p: wingParts.parts[0].data, t: -1, wait: 5, go: 1, y: 60 };

  let scene = null,
    year = null,
    light = null,
    walkers = [],
    cars = [],
    next = 1,
    mouths = [],
    /** Work and joy at a building, a few seconds long. */
    bursts = [];
  const walker = (seed, anywhere) => {
    if (chance(seed, 1001) < 0.36) return { seed, ring: true, a: Math.random() * 6.28, r: 0.35 + Math.random() * 0.58, turn: (Math.random() < 0.5 ? -1 : 1) * (0.05 + Math.random() * 0.12), rest: Math.random() * 6 };
    const way = Math.floor(Math.random() * WAYS.length),
      back = Math.random() < 0.5;
    return { seed, way, d: anywhere ? Math.random() * WAYS[way].long : back ? WAYS[way].long : 0, go: back ? -1 : 1, speed: 1 + Math.random() * 0.6, side: (Math.random() - 0.5) * 0.66 };
  };
  const ride = (kind, go, x = -200 * go) => ({ kind, go, x, seed: Math.floor(Math.random() * 1000), speed: kind === "tractor" ? 5.5 : kind === "mover" ? 8.5 : 11 + Math.random() * 4 });
  /** Chimneys that smoke tonight. */
  function light_fires() {
    mouths = [];
    const cold = year.uSnow > 0.05 || year.uFull < 0.95 || light.uNight > 0.5;
    for (const { home, state } of scene.homes) {
      if (state.is !== "lived" && state.is !== "fresh") continue;
      if (chance(home.id, 23) > (cold ? 0.72 : 0.2)) continue;
      const s = homeShape(home),
        a = (home.turn * Math.PI) / 180,
        [u, y, v] = s.flat ? [home.w * 0.34, s.h + 2.05, home.d * 0.2] : [(home.id % 2 ? 1 : -1) * home.w * 0.2, s.h + s.rise + 1.5, 0.55 + jutOf(home).whole / 2];
      mouths.push({ x: home.x + Math.cos(a) * u + Math.sin(a) * v, y: heightAt(home.x, home.y) + y, z: -(home.y + Math.sin(a) * u - Math.cos(a) * v), big: 1, tone: 0.72, n: 5, id: home.id });
    }
    const stack = (box, u, v, up, big, tone, n) => {
      const a = (box.turn * Math.PI) / 180;
      mouths.push({ x: box.x + Math.cos(a) * u + Math.sin(a) * v, y: heightAt(box.x, box.y) + up, z: -(box.y + Math.sin(a) * u - Math.cos(a) * v), big, tone, n, id: 700 + mouths.length });
    };
    if (scene.places.cafe.open) stack(PLACES.cafe, PLACES.cafe.w * 0.24, 0.6, 7.6, 0.8, 0.75, 5);
    if (scene.places.factory.open) stack(PLACES.factory, -PLACES.factory.w / 2 + 3.4, -PLACES.factory.d / 2 + 2.6, 25.6, 3.4, scene.metrics.pollution > 45 ? 0.3 : 0.55, 13);
    if (scene.signed.includes("factory")) for (const u of [-6, -1.4]) stack(PROJECTS.factory, u, -3, 23.2, 2.9, 0.34, 12);
  }
  function people_out() {
    const calm = (year.uWet ? 0.4 : 1) * (light.uNight > 0.95 ? 0.35 : light.uNight > 0.5 ? 0.75 : 1),
      many = Math.min(FOLK - 14, Math.round((scene.population / 900) * (16 + scene.metrics.social / 2.6) * calm));
    walkers.length = Math.min(walkers.length, many);
    for (let i = walkers.length; i < many; i++) walkers.push(walker(i, true));
  }
  function step(dt, t) {
    if (!scene || !year || !light) return;
    /* people */
    for (const c of [men, women]) c.n = 0;
    const put = (x, y, yaw, gait, size, seed, up = 0) => {
      const c = chance(seed, 553) < 0.46 ? women : men;
      if (c.n >= FOLK) return;
      c.at.set([x, heightAt(x, y) + 0.06 + up, -y, yaw], c.n * 4);
      c.looks.set([COATS[seed % COATS.length], (c === women ? SKIRTS : HATS)[(seed * 7) % 6], gait, size], c.n * 4);
      c.n++;
    };
    walkers.forEach((p, i) => {
      const size = chance(p.seed, 551) < 0.18 ? 0.66 : 0.92 + 0.16 * chance(p.seed, 552);
      if (p.ring) {
        p.rest -= dt;
        if (p.rest < -8) p.rest = 2 + Math.random() * 8;
        const go = p.rest < 0;
        if (go) p.a += p.turn * dt;
        put(SQUARE.x + Math.cos(p.a) * SQUARE.rx * p.r, SQUARE.y - 1 + Math.sin(p.a) * SQUARE.ry * p.r, go ? Math.atan2(-Math.sin(p.a) * p.turn, -Math.cos(p.a) * p.turn) : p.seed, go ? 0.8 : 0, size, p.seed, 0.12);
        return;
      }
      const way = WAYS[p.way];
      p.d += p.go * p.speed * dt * 1.15;
      if (p.d < 0 || p.d > way.long) {
        walkers[i] = walker(p.seed, false);
        return;
      }
      const [x, y, dx, dy] = along(way, p.d);
      const l = Math.hypot(dx, dy) || 1,
        s = p.side * way.width;
      put(x - (dy / l) * s, y + (dx / l) * s, Math.atan2(dx * p.go, -dy * p.go), p.speed, size, p.seed);
    });
    // The crew at work: four people around the building.
    for (const b of bursts)
      if (b.mood === "work")
        for (let i = 0; i < 4; i++) {
          const [u, v] = [[-0.62, -0.7], [0.62, -0.66], [0.1, -0.78], [0.68, 0.1]][i],
            [c, s] = [Math.cos(b.turn), Math.sin(b.turn)],
            [x, y] = [b.x + c * u * b.w - s * v * b.d, b.y + s * u * b.w + c * v * b.d];
          put(x, y, Math.atan2(b.x - x, -(b.y - y)) + Math.sin(b.t * 3 + i * 2) * 0.3, 0.55, 1, i * 10 + 3);
        }
    // Two on the bench under the plane tree, some at the tea tables.
    if (!year.uWet && light.uNight < 0.95) {
      const sit = Math.min(12, Math.round(scene.metrics.social / 9));
      for (let i = 0; i < sit; i++) {
        const a = i * 1.7 + 3.4;
        if (i < 5) put(PLANE_TREE.x + Math.sin(a) * 2.3, PLANE_TREE.y - Math.cos(a) * 2.3, a, 0, 0.8, i * 13 + 5, 0.1);
        else if (scene.places.cafe.open) put(PLACES.cafe.x + 2.6 + ((i * 1.9) % 8) - 4, PLACES.cafe.y - 6.6 - (i % 2) * 2.4, i * 2.1, 0, 0.8, i * 17 + 3);
      }
    }
    for (const c of [men, women]) {
      c.m.copies = c.n;
      if (!c.n) continue;
      refill(gl, c.m, "at", c.at);
      refill(gl, c.m, "looks", c.looks);
    }
    /* sheep on the slope behind the barn */
    const herd = scene.places.farms.open && year.uSnow < 0.5 && light.uNight < 0.9 ? Math.round(SHEEP * clamp(0.3 + scene.metrics.agriculture / 100)) : 0;
    for (let i = 0; i < herd; i++) {
      const x = -112 + Math.sin(i * 2.4 + t * 0.006) * (3 + Math.sqrt(i) * 3.1) + Math.sin(t * 0.03) * 4,
        y = 146 + Math.cos(i * 2.4 + t * 0.005) * (2 + Math.sqrt(i) * 2.3);
      flock.at.set([x, heightAt(x, y), -y, i * 1.3 + Math.sin(t * 0.1 + i) * 0.6], i * 4);
      flock.looks.set([0, 0, 0, 0.85 + 0.4 * chance(i, 561)], i * 4);
    }
    flock.m.copies = herd;
    if (herd) {
      refill(gl, flock.m, "at", flock.at);
      refill(gl, flock.m, "looks", flock.looks);
    }
    /* traffic */
    next -= dt;
    if (next <= 0 && cars.length < 7) {
      const kinds = ["car0", "car1", "car2", "car3", "car4"];
      if (scene.places.bus.open) kinds.push("van", "van", "van");
      if (scene.places.farms.open) kinds.push("tractor", "tractor");
      if (scene.signed.length || scene.places.factory.open) kinds.push("truck", "truck");
      if (scene.metrics.tourism > 40) kinds.push("coach");
      cars.push(ride(kinds[Math.floor(Math.random() * kinds.length)], Math.random() < 0.5 ? -1 : 1));
      next = (3.5 + Math.random() * 8) * clamp(900 / Math.max(260, scene.population), 0.6, 2.6);
    }
    for (const c of cars) c.x += c.go * c.speed * dt;
    cars = cars.filter((c) => Math.abs(c.x) < 215);
    /* smoke */
    let m = 0;
    const wind = year.uWet ? 2.2 : 1.1;
    for (const { x, y, z, big, tone, n: many, id } of mouths)
      for (let i = 0; i < many && m < PUFFS; i++) {
        const k = (t / (5.5 + big) + i / many + id * 0.37) % 1,
          r = (0.32 + k * 1.75) * big ** 0.8;
        puff.at.set([x + (k * k * 5.2 + Math.sin(t * 0.7 + i + id) * 0.3 * k) * big * wind, y + k * 6.4 * big ** 0.8, z - k * 1.4 * big, r], m * 4);
        puff.looks.set([tone, 0.03 * (1 - k), Math.min(1, k * 6) * (1 - k) * (1 - k) * (big > 2 ? 0.7 : 0.5), (id * 0.13 + i * 0.29) % 1], m * 4);
        m++;
      }
    for (const b of bursts) {
      const age = (b.t += dt),
        [c, s] = [Math.cos(b.turn), Math.sin(b.turn)],
        at = (u, v) => [b.x + c * u - s * v, -(b.y + s * u + c * v)];
      const dust = b.mood === "word" ? 0 : b.mood === "quiet" ? 16 : b.mood === "work" ? 60 : 14;
      for (let i = 0; i < dust && m < PUFFS; i++) {
        const k = (age - chance(i, b.seed) * (b.mood === "work" ? 2.6 : 0.35)) / 1.9;
        if (k <= 0 || k >= 1) continue;
        // Along the walls, out and up.
        const a = chance(i, b.seed + 1) * 6.283,
          out = 1 + k * 0.34,
          [x, z] = at((Math.cos(a) * b.w * out) / 1.75, (Math.sin(a) * b.d * out) / 1.75);
        puff.at.set([x, b.up + 0.4 + k * (1.6 + 2.6 * chance(i, b.seed + 2)), z, (0.7 + 1.9 * k) * (0.8 + 0.5 * chance(i, b.seed + 3)) * b.big ** 0.7], m * 4);
        puff.looks.set([DUST[i % 3], -1, Math.min(1, k * 7) * (1 - k) * 1.15, chance(i, b.seed + 4)], m * 4);
        m++;
      }
      if (b.mood === "good")
        for (let i = 0; i < 64 && m < PUFFS; i++) {
          const wait = chance(i, b.seed + 5) * 0.5,
            t1 = age - wait;
          if (t1 <= 0 || t1 > 3.4) continue;
          // Thrown up from two corners of the roof; paper falls slower than it rises.
          const side = i % 2 ? 1 : -1,
            v = 7.5 + 5.5 * chance(i, b.seed + 6),
            rise = v * Math.min(t1, 0.9) - 5.2 * Math.min(t1, 0.9) ** 2,
            fall = Math.max(0, t1 - 0.9) * (2.1 + chance(i, b.seed + 7) * 1.4),
            drift = (chance(i, b.seed + 8) - 0.5) * 9 * b.big * Math.min(1, t1 * 0.7),
            [x, z] = at(side * b.w * 0.36 + drift, (chance(i, b.seed + 9) - 0.5) * b.d + drift * 0.4);
          puff.at.set([x + Math.sin(t1 * 5 + i) * 0.25, b.up + b.h * 0.8 + (rise - fall) * b.big ** 0.5, z, (0.2 + 0.1 * chance(i, 3)) * b.big], m * 4);
          puff.looks.set([PAPER[i % PAPER.length], -2, Math.min(1, (3.4 - t1) * 2.5), (chance(i, 11) + t1 * 0.6) % 1], m * 4);
          m++;
        }
    }
    bursts = bursts.filter((b) => b.t < 7);
    puff.m.copies = m;
    if (m) {
      refill(gl, puff.m, "at", puff.at);
      refill(gl, puff.m, "looks", puff.looks);
    }
    /* birds */
    birds.wait -= dt;
    if (birds.t < 0 && birds.wait <= 0 && !year.uWet && light.uNight < 0.95) Object.assign(birds, { t: 0, go: Math.random() < 0.5 ? -1 : 1, y: 52 + Math.random() * 34, z: -40 - Math.random() * 130 });
    if (birds.t >= 0) {
      birds.t += dt;
      const k = birds.t / 26;
      if (k > 1) Object.assign(birds, { t: -1, wait: 9 + Math.random() * 22 });
      for (let i = 0; i < BIRDS; i++) {
        const side = i % 2 ? 1 : -1,
          row = Math.ceil(i / 2),
          x = birds.go * (-190 + k * 380 - row * 2.3) + Math.sin(birds.t * 0.7 + i) * 0.7,
          y = birds.y + Math.sin(k * 6) * 7 + Math.sin(birds.t + i * 1.7) * 0.5,
          z = birds.z + side * row * 1.8,
          flap = Math.sin(birds.t * 9 + i) * 0.55;
        [[-1, 0], [1, 1]].forEach(([s, w]) => {
          const at = (i * 2 + w) * 4 * 3,
            f = birds.go;
          birds.p.set([x - 0.5 * f, y, z, x, y + flap, z + s * 1.25, x + 0.6 * f, y, z, x + 0.6 * f, y, z], at);
        });
      }
      refill(gl, birds.m, "p", birds.p);
    }
  }
  const placed = new Float32Array(16);
  return {
    setScene(value, { quick }) {
      scene = value;
      if (quick) cars = [];
      if (year && light) {
        light_fires();
        people_out();
      }
      if (quick && !cars.length) for (const x of [-60, 38, 96]) cars.push({ ...ride(["van", "car1", "tractor"][cars.length], cars.length % 2 ? -1 : 1), x });
    },
    setLight(l, y) {
      [light, year] = [l, y];
      if (scene) {
        light_fires();
        people_out();
      }
    },
    step,
    folk(prog, set) {
      use(gl, prog, set);
      for (const { m } of [men, women, flock]) if (m.copies) draw(gl, m);
    },
    vehicles(prog, set) {
      for (const c of cars) {
        const y = mainRoad(c.x) + (c.go > 0 ? -1.75 : 1.85),
          turn = Math.atan2(mainRoad(c.x + 1) - mainRoad(c.x - 1), 2) + (c.go > 0 ? 0 : Math.PI),
          [a, b] = [Math.cos(turn), Math.sin(turn)],
          up = Math.max(ROAD_LEVEL, heightAt(c.x, mainRoad(c.x)) + ROAD_LEVEL) + 0.03;
        placed.set([a, 0, -b, 0, 0, 1, 0, 0, b, 0, a, 0, c.x, up, -y, 1]);
        use(gl, prog, { uModel: placed });
        draw(gl, rides[c.kind]);
      }
      placed.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
      use(gl, prog, { uModel: placed });
      if (birds.t >= 0) {
        gl.disable(gl.CULL_FACE);
        draw(gl, birds.m);
        gl.enable(gl.CULL_FACE);
      }
      void set;
    },
    puffs(prog, set) {
      if (!puff.m.copies) return;
      use(gl, prog, set);
      draw(gl, puff.m);
    },
    burst({ x, y, w, d, h, turn }, mood, big = 1) {
      bursts = [...bursts.slice(-2), { x, y, w, d, h, turn: (turn * Math.PI) / 180, up: heightAt(x, y), mood, big, t: 0, seed: Math.floor(Math.random() * 900) }];
    },
    /** Removal trucks: they leave with those who go, or bring those who come. */
    movers(change) {
      const many = Math.min(3, 1 + Math.floor(Math.abs(change) / 14));
      cars = cars.slice(-2);
      for (let i = 0; i < many; i++) cars.push(ride("mover", change < 0 ? 1 : -1, change < 0 ? -14 - i * 15 : 96 + i * 15));
    },
    season: seasonOf,
    /** Puts everything that moves aside for a photograph and brings it back afterwards. */
    hold() {
      const kept = { scene, year, light, walkers, cars, next, mouths, bursts, birds: { ...birds } };
      walkers = [];
      bursts = [];
      cars = [];
      return () => {
        ({ scene, year, light, walkers, cars, next, mouths, bursts } = kept);
        Object.assign(birds, kept.birds);
      };
    },
    /** Trucks at fixed places on the road, for one picture. */
    park(change, turn) {
      const many = Math.min(3, Math.floor((Math.abs(change) + 9) / 12)),
        go = change < 0 ? 1 : -1;
      cars = Array.from({ length: many }, (_, i) => ({ ...ride("mover", go), x: go * (((turn * 23 + i * 21) % 90) - 45) }));
    },
  };
}
