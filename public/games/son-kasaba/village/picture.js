// The whole picture, from the sky to the grass at the viewer's feet. The same function
// draws the opening, the living view, the look back and every frame of the film.
import { MOSQUE, PLACES, PLANE_TREE, PROJECTS, chance, streamX } from "./plan.js";
import { css, hex, mix } from "./light.js";
import { makeBrush } from "./brush.js";
import { clouds, crestLine, earth, fields, mountains, nearWay, pine, poplar, sky, stream, terraces, tree, tufts, ways, WOODS } from "./nature.js";
import { homeShape, house, smoke } from "./homes.js";
import { LAMPS, lamp, mosque, oldBridge, person, place, squareThings } from "./places.js";
import { TALL_PROJECTS, billboards, greenhouses, mineScar, solarField, tallProject, villa } from "./projects.js";

const GROW = { tree, poplar, pine };
/** Convex outline of points on the ground. */
function hull(points) {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]),
    turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]),
    half = (list) => {
      const out = [];
      for (const q of list) {
        while (out.length > 1 && turn(out[out.length - 2], out[out.length - 1], q) <= 0) out.pop();
        out.push(q);
      }
      out.pop();
      return out;
    };
  return [...half(p), ...half(p.reverse())];
}
/** All shadows in one shape, so that two of them never add up. */
function shadows(b, blocks, trunks) {
  const { ctx, light: L } = b,
    [dx, dy, dz] = L.dir,
    long = Math.min(1.9, 1 / Math.max(0.3, dz)),
    ux = -dx * long,
    uy = -dy * long;
  ctx.beginPath();
  const add = (points) => {
    const P = points.map(([x, y]) => b.on(x, y, 0.08));
    // Every outline runs the same way round, otherwise overlaps would cut holes.
    let area = 0;
    P.forEach((q, i) => {
      const r = P[(i + 1) % P.length];
      area += q[0] * r[1] - r[0] * q[1];
    });
    (area < 0 ? P.reverse() : P).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
  };
  for (const { x, y, turn, w, d, h } of blocks) {
    const a = (turn * Math.PI) / 180,
      base = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]);
    add(hull([...base, ...base.map(([px, py]) => [px + ux * h, py + uy * h])]));
  }
  for (const [x, y, r, h] of trunks)
    add(Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * 6.2832;
      return [x + ux * h * 0.62 + Math.cos(a) * r * 1.15, y + uy * h * 0.62 + Math.sin(a) * r * 0.95];
    }));
  ctx.fillStyle = css(L.shade[0], L.shade[1]);
  ctx.fill();
}
/** Where people stand in a still picture. */
const STANDS = [
  [-6, 25],
  [5, 24.5],
  [9.5, 31],
  [-9.5, 33],
  [3, 27.5],
  [-3.5, 22],
  [10.6, 26.4],
  [-11, 27.6],
  [-9, 8],
  [21, 1.6],
  [14.5, 1.2],
  [-33, 1.4],
  [-20, 33],
  [-29, 37],
  [30, 36.4],
  [-16, 48],
  [-22, 58],
  [3, 79],
  [14, 92],
  [-46, 72],
  [48, 40],
  [-52, 52],
  [24, 48],
  [63, 47],
];

/**
 * Paints `scene` (see album.js) into ctx, w by h points. Runs in steps, so that a slow
 * phone can breathe in between. Options: view, hour, words, still (smoke and people are
 * part of the picture), sky (false leaves the sky empty for moving clouds).
 * The last step returns what the living layer needs: where smoke rises, who stands in
 * front of whom, where each building is.
 */
export function* paintVillage(ctx, { w, h, view, hour, scene, words, still = true, withSky = true }) {
  const b = makeBrush(ctx, { w, h, view, hour, month: scene.month }),
    m = scene.metrics,
    dirt = Math.max(0, (m.pollution - 22) / 70),
    village = { ...m, party: scene.party },
    has = (id) => scene.signed.includes(id),
    line = crestLine(b),
    crest = Math.max(...Array.from({ length: 24 }, (_, i) => line((i / 23) * w)));
  ctx.lineJoin = "round";
  if (withSky) {
    sky(b, { crest });
    clouds(b, { crest });
  } else ctx.clearRect(0, 0, w, h);
  mountains(b, { crest, line });
  yield;
  yield* earth(b);
  yield* fields(b, { tilled: scene.places.farms.open ? 0.12 + (m.agriculture / 100) * 0.95 : 0.12 });
  if (has("mine")) mineScar(b);
  if (has("solar")) solarField(b);
  stream(b, { water: m.water, dirt, flood: scene.flood });
  ways(b, { road: m.road, lamps: m.energy });
  terraces(b);
  yield;

  // Everything that stands up, far things first.
  const things = [],
    boxes = [],
    blocks = [],
    trunks = [],
    mouths = [],
    dead = dirt > 0.62;
  const put = (y, draw, cover = null) => things.push([y, draw, cover]);
  for (const [kind, x, y, tall, seed] of WOODS) {
    const X = b.on(x, y)[0],
      reach = tall * b.size(y);
    if (X < -reach * 2 || X > w + reach * 2) continue;
    const near = Math.abs(x - streamX(y)) < 11;
    put(y, () => GROW[kind](b, x, y, tall, seed, { dead: dead && near && seed % 3 !== 0 }));
    trunks.push([x, y, kind === "poplar" ? tall * 0.13 : tall * (kind === "pine" ? 0.2 : 0.36), tall]);
  }
  for (const { home, state } of scene.homes) {
    const shape = homeShape(home),
      high = state.is === "ruin" ? shape.h : shape.h + (shape.flat ? 0.6 : shape.rise);
    blocks.push({ ...home, h: high * 0.86 });
    put(
      home.y,
      () => {
        const mouth = house(b, home, state, { still, words });
        if (mouth) mouths.push(mouth);
      },
      { x: home.x, y: home.y, w: home.w + 1, h: high },
    );
  }
  for (const [id, at] of Object.entries(PLACES)) {
    const state = scene.places[id];
    blocks.push({ ...at, h: id === "fuel" || id === "bus" ? 3.6 : at.h + 1.4 });
    put(
      at.y,
      () => {
        const mouth = place(b, id, state, village, words);
        if (!mouth) return;
        mouths.push(mouth);
        if (still) smoke(b, mouth.p, mouth.s, mouth.id, { tint: mouth.tint, many: mouth.tint ? 9 : 6, big: mouth.tint ? 1.15 : 1 });
      },
      { x: at.x, y: at.y, w: at.w + 1, h: at.h + 2.4 },
    );
  }
  for (const id of TALL_PROJECTS)
    if (has(id)) {
      const at = PROJECTS[id];
      blocks.push(at);
      put(
        at.y,
        () => {
          for (const mouth of [tallProject(b, id, words, village)].flat().filter(Boolean)) {
            mouths.push(mouth);
            if (still) smoke(b, mouth.p, mouth.s, mouth.id, { tint: mouth.tint, many: 9, big: 1.15 });
          }
        },
        { x: at.x, y: at.y, w: at.w, h: at.h },
      );
    }
  if (has("agriculture")) put(PROJECTS.agriculture.y - 6, () => greenhouses(b));
  if (m.inequality > 58) {
    blocks.push({ x: 100, y: 40, turn: -16, w: 17, d: 11, h: 7 });
    put(40, () => villa(b));
  }
  blocks.push({ ...MOSQUE, h: MOSQUE.h + 3 });
  put(MOSQUE.y, () => mosque(b), { x: MOSQUE.x, y: MOSQUE.y, w: MOSQUE.w, h: 12 });
  trunks.push([PLANE_TREE.x, PLANE_TREE.y, 5.6, 13]);
  for (const [y, draw] of squareThings(b, village)) put(y, draw);
  for (const [y, draw] of billboards(b, m.company, words)) put(y, draw);
  LAMPS.forEach(([, y], i) => put(y, () => lamp(b, i, m.energy)));
  put(38.4, () => oldBridge(b));
  if (still) {
    const out = Math.min(STANDS.length, Math.round((scene.population / 900) * (4 + m.social / 6) * (b.nature.wet ? 0.35 : b.hour === "night" ? 0.25 : 1)));
    for (let i = 0; i < out; i++) {
      const [x, y] = STANDS[i];
      put(y, () => person(b, b.on(x + (chance(i, 940 + scene.month) - 0.5) * 3, y + (chance(i, 941 + scene.month) - 0.5) * 1.6), b.size(y), i * 7 + scene.month, y, i));
    }
  }
  shadows(b, blocks, trunks);
  yield* tufts(b, { weeds: Math.max(0, 1 - scene.population / 700) });
  things.sort((p, q) => q[0] - p[0]);
  for (let i = 0; i < things.length; i++) {
    const [, draw, cover] = things[i];
    draw();
    if (cover) boxes.push(coverOf(b, cover));
    if (i % 24 === 23) yield;
  }
  foreground(b, scene);
  if (m.pollution > 44) haze(b, (m.pollution - 44) / 56, crest);
  if (b.nature.wet && still) rain(b);
  if (withSky) grade(b);
  return { brush: b, crest, mouths, boxes };
}
const coverOf = (b, { x, y, w, h }) => {
  const [X, Y] = b.on(x, y),
    s = b.size(y);
  return { y, x0: X - (w / 2) * s, x1: X + (w / 2) * s, y0: Y - h * s, y1: Y + 2 * s };
};
/** Tall grass and flowers close to the viewer. */
function foreground(b, scene) {
  const { ctx, w, h, nature: N, light: L } = b,
    unit = Math.max(h * 0.02, w * 0.007),
    many = Math.round(w / (unit * 0.6)),
    dark = mix(b.tone(mix(N.deep, [30, 50, 24], 0.35), [0, -0.4, 0.8], -20), L.shade[0], 0.12);
  if (N.snow > 0.5) return;
  ctx.lineCap = "round";
  for (let i = 0; i < many; i++) {
    const x = (i / many) * w + (chance(i, 951) - 0.5) * unit,
      tall = unit * (0.5 + chance(i, 952) * 1.5) * (1 + Math.max(0, 1 - scene.population / 650));
    if (nearWay(b.lens.worldX(x, -29), -29, 1)) continue;
    b.line([[x, h + 2], [x + (chance(i, 953) - 0.45) * tall * 0.6, h - tall]], css(mix(dark, N.lit, chance(i, 954) * 0.24), 0.95), Math.max(1, unit * 0.13));
    if (N.crop === "lush" || N.crop === "green" || N.crop === "turning")
      if (chance(i, 955) < 0.09) {
        const p = [x + (chance(i, 953) - 0.45) * tall * 0.6, h - tall];
        b.dot(p, unit * 0.27, b.paint(["#dd3d2a", "#dd3d2a", "#f4d24c", "#fbf7ec"][Math.floor(chance(i, 956) * 4)], [-0.2, -0.6, 0.6], -20));
        b.dot(p, unit * 0.09, b.paint("#3a2b22", [0, -1, 0], -20));
      }
  }
  ctx.lineCap = "butt";
}
function haze(b, k, crest) {
  const { ctx, w, h } = b,
    g = ctx.createLinearGradient(0, crest * 0.7, 0, h * 0.86),
    c = mix(hex("#9a8f78"), b.light.haze, 0.35);
  g.addColorStop(0, css(c, 0));
  g.addColorStop(0.35, css(c, 0.42 * k));
  g.addColorStop(1, css(c, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}
export function rain(b, seed = b.month) {
  const { ctx, w, h } = b,
    long = h * 0.045,
    c = css(mix(b.light.sky[2], [255, 255, 255], 0.4), 0.34);
  ctx.beginPath();
  for (let i = 0; i < 150; i++) {
    const x = chance(i, 961 + seed) * w * 1.1,
      y = chance(i, 962 + seed) * h;
    ctx.moveTo(x, y);
    ctx.lineTo(x - long * 0.22, y + long * (0.6 + chance(i, 963) * 0.6));
  }
  ctx.strokeStyle = c;
  ctx.lineWidth = Math.max(0.7, w / 1300);
  ctx.stroke();
}
export function grade(b) {
  const { ctx, w, h, hour } = b,
    g = ctx.createRadialGradient(w * 0.46, h * 0.52, Math.min(w, h) * 0.42, w * 0.5, h * 0.54, Math.hypot(w, h) * 0.6),
    c = hour === "night" ? "4,8,24" : hour === "dusk" ? "24,14,44" : "40,34,30";
  g.addColorStop(0, `rgba(${c},0)`);
  g.addColorStop(1, `rgba(${c},${hour === "noon" || hour === "morning" ? 0.14 : 0.3})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}
/** Runs all steps at once. */
export function paintNow(ctx, options) {
  const steps = paintVillage(ctx, options);
  for (;;) {
    const { done, value } = steps.next();
    if (done) return value;
  }
}
/** The best frame for a canvas: wide ones see the fields, tall ones look down on the roofs. */
export function viewFor(w, h, { skyShare = null, half = null } = {}) {
  const shape = w / h;
  return {
    x: shape > 2 ? 4 : 1,
    half: half ?? Math.max(60, Math.min(116, 40 + shape * 26)),
    front: shape > 2 ? -38 : -32,
    crest: skyShare ?? (shape > 2.4 ? 0.31 : 0.27),
  };
}
