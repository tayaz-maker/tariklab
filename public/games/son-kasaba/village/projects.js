// What signed investors leave in the valley, and the marks of money and power:
// billboards when the company owns the village, a walled villa when wealth is uneven.
import { PROJECTS, chance, ground } from "./plan.js";
import { css, hex, mix } from "./light.js";
import { PANE, darkPane } from "./brush.js";
import { box, slab, walls } from "./homes.js";
import { board, van } from "./places.js";

const SNOW = hex("#f4f7fb");
const lamplit = (b, dark, k) => css(mix(dark, PANE.lit, k * b.light.glow));

/** Terraces cut into the hill behind the village. Drawn before the houses. */
export function mineScar(b) {
  const { x, y, w, d } = PROJECTS.mine,
    tones = ["#c39a63", "#b1854f", "#a47646", "#8f643b"];
  for (let i = 0; i < 4; i++) {
    const k = 1 - i * 0.2,
      ring = Array.from({ length: 22 }, (_, j) => {
        const a = (j / 22) * 6.2832;
        return b.on(x + Math.cos(a) * (w / 2) * k * (0.92 + 0.16 * chance(j, 560 + i)), y + 2 - i * 1.5 + Math.sin(a) * (d / 2) * k, 0.3 - i * 1.1);
      });
    b.fill(ring, b.flat(mix(hex(tones[i]), SNOW, b.nature.snow * 0.45), y));
    b.line(ring, b.flat("#7a5532", y, 0.5), Math.max(0.6, b.size(y) * 0.2), true);
  }
  const s = b.size(y),
    [X, Y] = b.on(x + 9, y - 4, -2);
  // One yellow digger and its dust.
  const at = (u, v) => [X + u * s * 1.5, Y - v * s * 1.5],
    yellow = b.paint("#efb52c", [-0.3, -0.8, 0.3], y);
  b.fill([at(-1.6, 0), at(1.4, 0), at(1.4, 0.6), at(-1.6, 0.6)], b.paint("#34302c", [0, -1, 0], y));
  b.fill([at(-1.4, 0.6), at(1, 0.6), at(1, 1.9), at(-0.2, 1.9), at(-0.5, 1.3), at(-1.4, 1.3)], yellow);
  b.line([at(0.8, 1.5), at(2.6, 2.9), at(3.7, 1.2)], yellow, Math.max(1, s * 0.5));
  for (let i = 0; i < 6; i++) b.dot([X + s * (6 + i * 2.4), Y - s * (1 + i * 0.9)], s * (1.4 + i * 0.7), b.flat("#dcc7a1", y, 0.16));
}
/** A field of panels or greenhouses lies flat, so it is drawn with the ground. */
export function solarField(b) {
  const { x, y, turn, w, d } = PROJECTS.solar,
    site = b.site(x, y, turn);
  for (let row = 4; row >= 0; row--)
    for (let i = 0; i < 9; i++) {
      const u = -w / 2 + (i * w) / 9,
        v = -d / 2 + (row * d) / 5,
        at = (du, dv, up) => {
          const [wx, wy] = site.world(u + du, v + dv);
          return b.on(wx, wy, up);
        };
      b.fill([at(0, 0, 0.5), at(4, 0, 0.5), at(4, 2.6, 2.2), at(0, 2.6, 2.2)], b.paint(mix(hex("#2b4a7e"), SNOW, b.nature.snow * 0.5), [-0.2, -0.55, 0.8], y));
      if (site.s > 3.4) {
        b.line([at(2, 0, 0.5), at(2, 2.6, 2.2)], b.paint("#9fb4d0", [-0.2, -0.5, 0.8], y), Math.max(0.4, site.s * 0.06));
        b.line([at(0, 1.3, 1.35), at(4, 1.3, 1.35)], b.paint("#9fb4d0", [-0.2, -0.5, 0.8], y), Math.max(0.4, site.s * 0.05));
      }
      b.line([at(0, 2.6, 2.2), at(4, 2.6, 2.2)], b.paint("#dfe8f2", [-0.3, -0.4, 0.9], y), Math.max(0.6, site.s * 0.1));
    }
}
export function greenhouses(b) {
  const { x, y, turn, w, d } = PROJECTS.agriculture,
    site = b.site(x, y, turn);
  for (let i = 3; i >= 0; i--) {
    const v = -d / 2 + i * 5.4,
      shell = b.paint(mix(hex("#e6efe9"), SNOW, b.nature.snow * 0.5), [-0.3, -0.6, 0.7], y, 0.92),
      arc = (u, k = 1) => Array.from({ length: 9 }, (_, j) => {
        const a = Math.PI - (j / 8) * Math.PI,
          [wx, wy] = site.world(u, v + Math.cos(a) * 2.4 * k);
        return b.on(wx, wy, Math.sin(a) * 3 * k);
      });
    const a0 = arc(-w / 2),
      a1 = arc(w / 2);
    b.fill([...a0.slice(0, 5), ...a1.slice(0, 5).reverse()], b.paint("#c9ddd2", [0, 0.4, 0.8], y, 0.9));
    b.fill([...a0.slice(4), ...a1.slice(4).reverse()], shell);
    if (b.light.glow > 0.3) b.fill([...a0.slice(4), ...a1.slice(4).reverse()], `rgba(255,214,140,${(b.light.glow * 0.3).toFixed(2)})`);
    if (site.s > 2.6) for (let u = -w / 2; u <= w / 2 + 0.1; u += w / 8) b.line(arc(u).slice(3), b.paint("#9fb5a9", [-0.3, -0.6, 0.6], y, 0.8), Math.max(0.4, site.s * 0.07));
    b.fill(arc(site.sees("right") ? w / 2 : -w / 2), b.paint("#b4cdc0", site.sees("right") ? site.n.right : site.n.left, y));
  }
  // Two silos with the company's colours.
  const post = b.site(...site.world(-w / 2 - 1, 13), turn);
  for (const u of [0, 4.6]) {
    const { p } = post;
    b.fill([p(u - 2, 0, 0), p(u + 0.4, 0, 0), p(u + 0.4, 0, 11), p(u - 2, 0, 11)], b.paint("#e9ecec", [-0.7, -0.6, 0], y));
    b.fill([p(u + 0.4, 0, 0), p(u + 2, 0, 0), p(u + 2, 0, 11), p(u + 0.4, 0, 11)], b.paint("#e9ecec", [0.7, -0.6, 0], y));
    b.fill([p(u - 2, 0, 7), p(u + 2, 0, 7), p(u + 2, 0, 8.4), p(u - 2, 0, 8.4)], b.paint("#2f8f5b", [0, -1, 0], y));
    b.fill([p(u - 2.1, 0, 11), p(u + 2.1, 0, 11), p(u, 0, 13)], b.paint("#b7bfc0", [-0.3, -0.5, 0.7], y));
  }
}
const glassTower = (b, site, { w, d, h, floors, color, band, id }) =>
  walls(b, site, {
    w,
    d,
    h,
    color,
    eaves: 0,
    paint(face, side) {
      const step = h / floors,
        many = side === "front" ? Math.round(w / 2.6) : Math.max(2, Math.round(d / 2.6));
      for (let f = 0; f < floors; f++) {
        box(b, face, 0.3, f * step + step * 0.3, face.long - 0.3, f * step + step * 0.86, css(mix(b.tone(band, face.n, site.y), darkPane(b), 0.35)));
        for (let i = 0; i < many; i++) {
          const t = 0.3 + ((face.long - 0.6) * i) / many;
          if (b.light.glow > 0.3 && chance(i + f * 20, id) < 0.62) box(b, face, t + 0.12, f * step + step * 0.32, t + (face.long - 0.6) / many - 0.12, f * step + step * 0.84, lamplit(b, darkPane(b), 0.95));
          if (site.s > 3) b.line([face.q(t, f * step + step * 0.3), face.q(t, f * step + step * 0.86)], b.paint(color, face.n, site.y), Math.max(0.5, site.s * 0.12));
        }
      }
    },
  });
const TALL = {
  hotel(b, site, words) {
    const { w, d, h } = PROJECTS.hotel,
      { p, n, y, s } = site;
    // The pool drinks from the village well.
    if (b.nature.snow < 0.6) {
      const pool = Array.from({ length: 20 }, (_, i) => b.on(...site.world(-4 + Math.cos((i / 20) * 6.2832) * 7.5, -d / 2 - 8 + Math.sin((i / 20) * 6.2832) * 3.4), 0.2));
      b.fill(pool, b.flat("#efe6d2", y));
      b.fill(pool.map(([X, Y]) => [X + (p(-4, -d / 2 - 8, 0)[0] - X) * 0.12, Y + (p(-4, -d / 2 - 8, 0)[1] - Y) * 0.14]), css(mix(b.tone("#35b6d6", n.up, y), hex("#6fe4ff"), b.light.glow * 0.5)));
      for (let i = 0; i < 6; i++) {
        const [X, Y] = b.on(...site.world(-13 + i * 3.4, -d / 2 - 13), 0);
        b.line([[X, Y], [X, Y - s * 2]], b.paint("#f4efe2", [0, -1, 0], y), Math.max(0.5, s * 0.1));
        b.fill([[X - s * 1.3, Y - s * 1.8], [X, Y - s * 2.8], [X + s * 1.3, Y - s * 1.8]], b.paint(i % 2 ? "#e8583f" : "#f6f0e0", [-0.3, -0.5, 0.7], y));
      }
    }
    glassTower(b, site, { w, d, h, floors: 6, color: "#f4f1ea", band: "#7fb3c6", id: 570 });
    slab(b, site, w, d, h, "#e6e2d8", 0.9);
    board(b, site, { text: words.resort, v: -d / 2 + 1, up: h + 1, wide: 17, tall: 2.6, color: "#f4f1ea", ink: "#b3202c" });
  },
  factory(b, site, words, village) {
    const { w, d, h } = PROJECTS.factory,
      { p, y, s } = site;
    for (const u of [-6, -1.5]) {
      b.fill([p(u - 0.8, 3, 0), p(u + 0.2, 3, 0), p(u + 0.2, 3, 21), p(u - 0.8, 3, 21)], b.paint("#d7dadb", [-0.7, -0.6, 0], y));
      b.fill([p(u + 0.2, 3, 0), p(u + 0.8, 3, 0), p(u + 0.8, 3, 21), p(u + 0.2, 3, 21)], b.paint("#d7dadb", [0.7, -0.6, 0], y));
      for (const up of [17, 19.4]) b.fill([p(u - 0.82, 3, up), p(u + 0.82, 3, up), p(u + 0.82, 3, up + 1.2), p(u - 0.82, 3, up + 1.2)], b.paint("#d4392c", [-0.1, -0.95, 0], y));
    }
    walls(b, site, {
      w,
      d,
      h,
      color: "#dfe6ea",
      eaves: 0,
      paint(face, side) {
        box(b, face, 0, h - 2, face.long, h - 1, b.paint("#2d6aa3", face.n, y));
        if (s > 3) for (let t = 1; t < face.long; t += 1) b.line([face.q(t, 0.2), face.q(t, h)], b.paint("#bfc9cf", face.n, y, 0.7), Math.max(0.4, s * 0.05));
        if (side === "front") for (const t of [2, 8, 14]) box(b, face, t, 0, t + 4, 4.4, lamplit(b, b.tone("#8797a1", face.n, y), 0.55));
      },
    });
    slab(b, site, w, d, h, "#cfd6da", 0.5);
    board(b, site, { text: words.partner, v: -d / 2 - 0.06, up: h - 4.4, wide: 12, tall: 1.9, color: "#2d6aa3" });
    void village;
    return [-6, -1.5].map((u, i) => ({ p: p(u, 3, 21.4), s: s * 1.6, id: 580 + i, always: true, tint: "#9a948d" }));
  },
  logistics(b, site, words) {
    const { w, d, h } = PROJECTS.logistics,
      { y } = site;
    walls(b, site, {
      w,
      d,
      h,
      color: "#f1f1ec",
      eaves: 0,
      paint(face, side) {
        box(b, face, 0, h - 1.9, face.long, h, b.paint("#ef7d22", face.n, y));
        if (side !== "front") return;
        for (let i = 0; i < 3; i++) box(b, face, 0.9 + i * 4.8, 0.5, 4.3 + i * 4.8, 3.2, lamplit(b, b.tone("#6b7479", face.n, y), i % 2 ? 0.75 : 0.1));
      },
    });
    slab(b, site, w, d, h, "#dcdcd6", 0.4);
    board(b, site, { text: words.logistics, v: -d / 2 - 0.06, up: h - 1.7, wide: 11, tall: 1.5, color: "#ef7d22" });
    const [x, yy] = site.world(1.5, -d / 2 - 2.2);
    truck(b, b.on(x, yy), b.size(yy), yy, "#2d6aa3", 1);
  },
  hospital(b, site, words) {
    const { w, d, h } = PROJECTS.hospital,
      { p, n, y } = site;
    glassTower(b, site, { w, d, h, floors: 4, color: "#fbfcfa", band: "#6fa9c9", id: 590 });
    slab(b, site, w, d, h, "#e2e6e6", 0.7);
    board(b, site, { text: words.hospital, v: -d / 2 - 0.1, up: h - 2.6, wide: 14, tall: 1.9, color: "#1d6fa5" });
    b.fill([p(-3, -d / 2 - 2.4, 3.2), p(3, -d / 2 - 2.4, 3.2), p(3, -d / 2 - 2.4, 3.7), p(-3, -d / 2 - 2.4, 3.7)], b.paint("#1d6fa5", n.front, y));
    const [x, yy] = site.world(w / 2 + 2, -d / 2 - 3);
    van(b, b.on(x, yy), b.size(yy), yy, "#fdfdf9", "#1d6fa5", -1);
  },
};
export const TALL_PROJECTS = Object.keys(TALL);
export function tallProject(b, id, words, village) {
  const at = PROJECTS[id];
  return TALL[id](b, b.site(at.x, at.y, at.turn), words, village) || null;
}
export function truck(b, [x, y], s, wy, color, way = 1) {
  const n = [-0.3, -0.9, 0.1],
    at = (u, v) => [x + u * s * way, y - v * s];
  b.fill([at(-4.6, 0.7), at(1.9, 0.7), at(1.9, 3.5), at(-4.6, 3.5)], b.paint("#f3f1ea", n, wy));
  b.fill([at(-4.6, 2.5), at(1.9, 2.5), at(1.9, 2.95), at(-4.6, 2.95)], b.paint(color, n, wy));
  b.fill([at(2.1, 0.7), at(4, 0.7), at(4, 1.7), at(3.5, 2.8), at(2.1, 2.8)], b.paint(color, n, wy));
  b.fill([at(2.7, 1.7), at(3.8, 1.7), at(3.42, 2.55), at(2.7, 2.55)], css(mix(darkPane(b), b.light.haze, 0.15)));
  for (const u of [-3.7, -2.7, 0.9, 3]) b.dot(at(u, 0.5), Math.max(0.7, s * 0.5), b.paint("#2b2a29", n, wy));
}

/* ---- money and power ---- */
/** Where the company puts its billboards, in the order they appear. */
const SPOTS = [
  [46, 1.5],
  [-54, 0.5],
  [-28, 62],
  [32, 45],
  [80, 1],
  [-78, 1],
];
export function billboards(b, company, words) {
  const many = company < 18 ? 0 : Math.min(SPOTS.length, 1 + Math.floor((company - 18) / 9));
  return SPOTS.slice(0, many).map(([x, y], i) => [
    y,
    () => {
      const site = b.site(x, y, i % 2 ? -8 : 6),
        { p, s } = site,
        leg = b.paint("#5d6266", [-0.4, -0.8, 0], y);
      for (const u of [-2.2, 2.2]) b.line([p(u, 0, 0), p(u, 0, 3)], leg, Math.max(0.8, s * 0.2));
      board(b, site, { text: words.company[i % words.company.length], v: 0, up: 2.8, wide: 7.6, tall: 2.6, color: i % 2 ? "#f6f1e6" : "#152c4a", ink: i % 2 ? "#152c4a" : "#ffffff" });
    },
  ]);
}
/** The other side of inequality: a house that needs a wall. */
export function villa(b) {
  const x = 100,
    y = 40,
    site = b.site(x, y, -16),
    { p, n, s } = site;
  walls(b, site, {
    w: 17,
    d: 11,
    h: 7,
    color: "#fbf8f1",
    eaves: 0,
    paint(face) {
      for (const up of [0.8, 4.1]) box(b, face, 1, up, face.long - 1, up + 2.4, lamplit(b, mix(darkPane(b), b.light.sky[1], 0.2), 0.95));
    },
  });
  slab(b, site, 17, 11, 7, "#e9e4d8", 0.6);
  b.fill([p(-13, -11, 0), p(13, -11, 0), p(13, -11, 2.9), p(-13, -11, 2.9)], b.paint("#efe9dc", n.front, y));
  b.line([p(-13, -11, 3), p(13, -11, 3)], b.paint("#33373a", n.front, y), Math.max(0.7, s * 0.16));
  b.fill([p(-2, -11.1, 0), p(2, -11.1, 0), p(2, -11.1, 2.7), p(-2, -11.1, 2.7)], b.paint("#33373a", n.front, y));
  void ground;
}
