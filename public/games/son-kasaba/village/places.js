// The thirteen buildings of the game, the mosque and the square. Each one is drawn from
// its own state: open or closed, and how worn it is (condition 0 to 100).
import { MOSQUE, PLACES, PLANE_TREE, SQUARE, chance, streamX } from "./plan.js";
import { css, hex, mix } from "./light.js";
import { PANE, darkPane } from "./brush.js";
import { awning, box, car, chimney, door, pane, roof, slab, smoke, tractor, walls } from "./homes.js";
import { bale, tree } from "./nature.js";
import { storksHere } from "./voices.js";

const SNOW = hex("#f4f7fb");
const GREY = hex("#9d968a");
const signFont = (px, weight = 800) => `${weight} ${px}px Overpass, "Arial Narrow", Arial, sans-serif`;

/** What wear does to a colour. */
const worn = (color, state) => mix(hex(color), GREY, state.open ? Math.max(0, 0.42 - state.condition / 150) : 0.38);
const glassOf = (state, b, i, id) => {
  // A worn-out building works at half strength: some rooms stay dark.
  if (state.open) return chance(i, id) < (state.condition < 22 ? 0.62 : b.light.glow > 0 && b.light.glow < 0.8 ? 0.4 : 0) ? "dark" : "lit";
  return state.condition < 25 && chance(i, id + 1) < 0.5 ? "hole" : state.condition < 40 ? "board" : "shut";
};
/** Words on a board at the front of a building. */
export function board(b, site, { text, v, up, wide, tall, color = "#1f4f86", ink = "#ffffff", u = 0, lit = true }) {
  const { p, s, y } = site,
    n = site.n.front,
    a = p(u - wide / 2, v, up),
    c = p(u + wide / 2, v, up),
    e = p(u - wide / 2, v, up + tall),
    glow = lit ? b.light.glow : 0;
  const body = mix(b.tone(color, n, y), hex(color), glow * 0.55);
  b.fill([a, c, p(u + wide / 2, v, up + tall), e], css(body));
  if (tall * s < 5) return;
  const { ctx } = b;
  ctx.save();
  ctx.transform((c[0] - a[0]) / wide, (c[1] - a[1]) / wide, 0, (a[1] - e[1]) / tall, e[0], e[1]);
  ctx.font = signFont(tall * 0.74);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = css(mix(b.tone(ink, n, y), hex(ink), glow * 0.7));
  ctx.fillText(text, wide / 2, tall * 0.56, wide * 0.92);
  ctx.restore();
}
function pole(b, x, y, tall, color = "#d9d6cd") {
  const p = b.on(x, y),
    s = b.size(y);
  b.line([p, [p[0], p[1] - tall * s]], b.paint(color, [-0.4, -0.8, 0], y), Math.max(0.8, s * 0.14));
  return [p[0], p[1] - tall * s, s];
}
/** The flag in front of the municipality and the school. */
export function flag(b, x, y, tall, sway = 0.2) {
  const [X, Y, s] = pole(b, x, y, tall),
    w = s * 2.7,
    h = s * 1.8,
    { ctx } = b;
  ctx.beginPath();
  ctx.moveTo(X, Y);
  ctx.quadraticCurveTo(X + w * 0.33, Y - h * sway, X + w * 0.62, Y + h * 0.04);
  ctx.quadraticCurveTo(X + w * 0.84, Y + h * (0.1 + sway * 0.7), X + w, Y + h * 0.04);
  ctx.lineTo(X + w, Y + h * 1.04);
  ctx.quadraticCurveTo(X + w * 0.84, Y + h * (1.1 + sway * 0.7), X + w * 0.62, Y + h * 1.04);
  ctx.quadraticCurveTo(X + w * 0.33, Y + h * (1 - sway), X, Y + h);
  ctx.closePath();
  const red = b.paint("#e30a17", [-0.4, -0.8, 0.1], y);
  ctx.fillStyle = red;
  ctx.fill();
  if (h > 5) {
    const white = b.paint("#ffffff", [-0.4, -0.8, 0.1], y),
      cx = X + w * 0.36,
      cy = Y + h * 0.5;
    b.dot([cx, cy], h * 0.27, white);
    b.dot([cx + h * 0.075, cy], h * 0.215, red);
    b.dot([cx + h * 0.36, cy], h * 0.1, white);
  }
}
/** Crates of fruit, barrels, sacks. */
function crates(b, site, u, v, colors, full = 1) {
  const { p, s, y } = site;
  colors.forEach((c, i) => {
    const x = u + i * 1.15,
      n = site.n.front;
    b.fill([p(x, v, 0.45), p(x + 1, v, 0.45), p(x + 1, v, 0.85), p(x, v, 0.85)], b.paint("#a87f52", n, y));
    b.fill([p(x, v, 0.85), p(x + 1, v, 0.85), p(x + 1, v + 0.7, 1.15), p(x, v + 0.7, 1.15)], b.paint("#7d5c3a", site.n.up, y));
    if (full > chance(i, 91)) for (let k = 0; k < 6; k++) b.dot(p(x + 0.18 + (k % 3) * 0.32, v + 0.15 + Math.floor(k / 3) * 0.32, 0.98 + Math.floor(k / 3) * 0.14), Math.max(0.6, s * 0.19), b.paint(c, [-0.3, -0.6, 0.6], y));
  });
}
const ruinedPlants = (b, site, w, d, state) => {
  if (state.open && state.condition > 35) return;
  const { nature: N } = b;
  if (N.snow > 0.6) return;
  const much = state.open ? 10 : 24;
  for (let i = 0; i < much; i++) {
    const [x, y] = site.world((chance(i, 190) - 0.5) * (w + 2), -d / 2 - 0.4 - chance(i, 191) * 2.4),
      p = b.on(x, y),
      up = site.s * (0.6 + chance(i, 192) * 1.1);
    b.line([p, [p[0] + up * 0.2, p[1] - up]], b.flat(mix(N.deep, hex("#8c8348"), 0.45), y, 0.9), Math.max(0.6, site.s * 0.12));
  }
};
/** Damp patches and fallen plaster, painted before the windows. */
const stains = (b, site, face, h, state, id) => {
  if (state.condition > 45 || site.s < 3) return;
  for (let i = 0; i < 4 - Math.floor(state.condition / 15); i++) {
    const t = chance(i, id + 3) * (face.long - 2),
      up = 0.4 + chance(i, id + 4) * (h - 2.2);
    b.fill([face.q(t, up), face.q(t + 1.5, up + 0.2), face.q(t + 1.8, up + 1), face.q(t + 0.5, up + 1.3)], b.paint("#9c8566", face.n, site.y, 0.34));
  }
};

/* ---- one drawing per building ---- */
/** A stork on its nest; [x, y] is the top of the chimney. */
function stork(b, [x, y], s, wy) {
  const n = [-0.35, -0.6, 0.7],
    at = (u, v) => [x + u * s, y - v * s],
    line = (points, color, wide) => b.line(points, b.paint(color, n, wy), Math.max(0.6, wide * s));
  b.fill([at(-2.1, 0.9), at(-1.5, -0.1), at(1.5, -0.1), at(2.1, 0.9), at(0.8, 1.15), at(-0.9, 1.15)], b.paint("#7a5a3a", n, wy));
  for (let i = 0; i < 7; i++) line([at(-2.3 + i * 0.66, 0.35 + (i % 3) * 0.28), at(-1.4 + i * 0.66, 0.9 - (i % 2) * 0.55)], i % 2 ? "#9a7650" : "#5f4429", 0.12);
  line([at(-0.1, 0.95), at(-0.1, 2.1)], "#d4502f", 0.13);
  line([at(0.3, 0.95), at(0.25, 2.1)], "#d4502f", 0.13);
  b.fill([at(-1.35, 2.35), at(-0.5, 2.95), at(0.5, 3), at(0.95, 2.5), at(0.4, 2.02), at(-0.6, 2)], b.paint("#fdfaf2", n, wy));
  b.fill([at(-1.75, 2.1), at(-0.35, 2.75), at(-0.1, 2.3), at(-0.7, 2)], b.paint("#2b2b30", n, wy));
  line([at(0.55, 2.7), at(0.85, 3.5), at(0.75, 4.1)], "#fdfaf2", 0.36);
  b.dot(at(0.82, 4.25), Math.max(0.8, s * 0.33), b.paint("#fdfaf2", n, wy));
  line([at(1, 4.22), at(2.25, 3.95)], "#d4502f", 0.17);
}
const DRAW = {
  hall(b, site, st, words) {
    const { w, d, h } = PLACES.hall;
    walls(b, site, {
      w,
      d,
      h,
      color: worn("#f1dfae", st),
      paint(face, side) {
        stains(b, site, face, h, st, 400);
        const many = side === "front" ? 5 : 3;
        box(b, face, 0, 3.75, face.long, 4.05, b.paint(worn("#fbf5e4", st), face.n, site.y));
        for (let i = 0; i < many; i++)
          for (const up of [1, 4.9]) {
            const t = ((i + 0.5) / many) * face.long - 0.62;
            if (side === "front" && i === 2 && up < 2) continue;
            pane(b, site, face, t, up, 1.24, 1.9, glassOf(st, b, i + (up > 2 ? 7 : 0), 400), { frame: "#fffaf0" });
          }
        if (side === "front") door(b, site, face, w / 2 - 1, 2, 2.9, "#7c3b2c", st.open);
      },
    });
    roof(b, site, { w, d, h, rise: 2.8, color: "#b94c34", holes: st.condition < 25 ? 0.4 : 0, seed: 401 });
    // The porch with its balcony, where speeches are made.
    const { p, n, y, s } = site,
      v = -d / 2 - 2;
    b.fill([p(-2.6, v, 3.3), p(2.6, v, 3.3), p(2.6, v, 3.65), p(-2.6, v, 3.65)], b.paint("#fbf5e4", n.front, y));
    b.fill([p(-2.6, v, 3.65), p(2.6, v, 3.65), p(2.6, -d / 2, 3.65), p(-2.6, -d / 2, 3.65)], b.paint(mix(hex("#e8dcc0"), SNOW, b.nature.snow), n.up, y));
    for (const u of [-2.4, 2.4]) b.line([p(u, v + 0.1, 0), p(u, v + 0.1, 3.3)], b.paint("#fffaf0", [-0.5, -0.8, 0], y), Math.max(1, s * 0.34));
    b.line([p(-2.6, v, 4.5), p(2.6, v, 4.5)], b.paint("#6b4b37", n.front, y), Math.max(0.6, s * 0.1));
    for (let u = -2.6; u <= 2.61; u += 0.52) b.line([p(u, v, 3.65), p(u, v, 4.5)], b.paint("#6b4b37", n.front, y), Math.max(0.4, s * 0.05));
    board(b, site, { text: words.hall, v: -d / 2 - 0.06, up: 6.95, wide: 6.6, tall: 0.95, color: st.open ? "#8d2f25" : "#7b6f64" });
    const [fx, fy] = site.world(-w / 2 - 1.4, -d / 2 - 1.6);
    flag(b, fx, fy, 9.4);
  },
  market(b, site, st, words, village) {
    const { w, d, h } = PLACES.market;
    walls(b, site, {
      w,
      d,
      h,
      color: worn("#f6ead0", st),
      eaves: 0,
      paint(face, side) {
        stains(b, site, face, h, st, 410);
        if (side !== "front") {
          pane(b, site, face, face.long / 2 - 0.6, 1.4, 1.2, 1.2, glassOf(st, b, 1, 410));
          return;
        }
        for (const t of [0.7, 5.9]) {
          box(b, face, t, 0.4, t + 3.6, 2.75, st.open ? css(mix(mix(darkPane(b), PANE.lit, 0.3), PANE.lit, b.light.glow * 0.8)) : b.paint("#8a8071", face.n, site.y));
          if (!st.open && site.s > 3) for (let u = 0.6; u < 2.7; u += 0.36) b.line([face.q(t, u), face.q(t + 3.6, u)], b.paint("#6b6255", face.n, site.y), Math.max(0.4, site.s * 0.05));
          if (st.open && site.s > 4) for (const up of [1.1, 1.8]) for (let i = 0; i < 7; i++) if (chance(i, 412 + t) < village.supply / 90) box(b, face, t + 0.2 + i * 0.48, up, t + 0.52 + i * 0.48, up + 0.46, b.paint(["#d4574a", "#e8b23c", "#4c8a78", "#5b8fb8"][i % 4], face.n, site.y));
          if (st.open && b.light.glow > 0.3) b.glow(face.q(t + 1.8, 1.4), site.s * 4.4, b.light.glow * 0.55);
        }
        door(b, site, face, 4.65, 1.05, 2.4, "#4c8a78", st.open);
      },
    });
    slab(b, site, w, d, h, st.open ? "#d9cdb8" : "#aaa294", 0.7);
    if (st.open) {
      awning(b, site, -w / 2 + 0.3, w / 2 - 0.3, d / 2, 3.05, "#3f8f6a", "#f8f2e2", 1.7);
      crates(b, site, -4.6, -d / 2 - 1.7, ["#e2622b", "#c8372b", "#7bab3f"], village.supply / 70);
      crates(b, site, 1.6, -d / 2 - 1.7, ["#eec23f", "#8e4a7a", "#e2622b"], village.supply / 70);
    }
    board(b, site, { text: words.market, v: -d / 2 - 0.3, up: 4.15, wide: 8.4, tall: 1.25, color: st.open ? "#c8372b" : "#83796c" });
    ruinedPlants(b, site, w, d, st);
  },
  fuel(b, site, st, words) {
    const { w, d } = PLACES.fuel,
      { p, n, y, s } = site,
      hut = { w: 7, d: 5, h: 3.2 };
    b.fill([[-w / 2 - 1, -d / 2 - 2], [w / 2 + 1, -d / 2 - 2], [w / 2 + 1, d / 2], [-w / 2 - 1, d / 2]].map(([u, v]) => { const [x, yy] = site.world(u, v); return b.on(x, yy, 0.06); }), b.flat(mix(hex(st.open ? "#b9b6ac" : "#a39a86"), SNOW, b.nature.snow * 0.6), y));
    const back = b.site(...site.world(1.5, 2.4), site.turn);
    walls(b, back, {
      ...hut,
      color: worn("#f4f0e4", st),
      paint(face, side) {
        if (side !== "front") return;
        pane(b, back, face, 0.7, 0.9, 3.2, 1.5, glassOf(st, b, 1, 420));
        door(b, back, face, 4.9, 1.2, 2.3, "#c8372b", st.open);
      },
    });
    slab(b, back, hut.w, hut.d, hut.h, "#dcd6c8", 0.5);
    // Two pumps under one roof.
    const top = 4.5;
    for (const u of [-5.4, 0.6]) b.line([p(u, -1.8, 0), p(u, -1.8, top)], b.paint("#e9e6dc", [-0.5, -0.8, 0], y), Math.max(1, s * 0.4));
    for (const u of [-3.7, -1.1]) {
      b.fill([p(u - 0.5, -2, 0), p(u + 0.5, -2, 0), p(u + 0.5, -2, 1.7), p(u - 0.5, -2, 1.7)], b.paint(worn(st.open ? "#c8372b" : "#9c8f80", st), n.front, y));
      b.fill([p(u - 0.32, -2.02, 1), p(u + 0.32, -2.02, 1), p(u + 0.32, -2.02, 1.5), p(u - 0.32, -2.02, 1.5)], st.open ? css(mix(hex("#dfe9ea"), PANE.hot, b.light.glow)) : b.paint("#5f574c", n.front, y));
    }
    const W = [-7, 2.2, -4.4, 0.6];
    b.fill([p(W[0], W[3], top + 0.8), p(W[1], W[3], top + 0.8), p(W[1], W[2], top + 0.8), p(W[0], W[2], top + 0.8)], b.paint(mix(hex("#eeeadf"), SNOW, b.nature.snow), n.up, y));
    if (site.sees("right")) b.fill([p(W[1], W[2], top), p(W[1], W[3], top), p(W[1], W[3], top + 0.8), p(W[1], W[2], top + 0.8)], b.paint("#f4f0e4", n.right, y));
    if (site.sees("left")) b.fill([p(W[0], W[3], top), p(W[0], W[2], top), p(W[0], W[2], top + 0.8), p(W[0], W[3], top + 0.8)], b.paint("#f4f0e4", n.left, y));
    b.fill([p(W[0], W[2], top), p(W[1], W[2], top), p(W[1], W[2], top + 0.8), p(W[0], W[2], top + 0.8)], b.paint("#f7f3e8", n.front, y));
    board(b, site, { text: words.fuel, u: -2.4, v: W[2] - 0.05, up: top + 0.1, wide: 7.4, tall: 0.62, color: st.open ? "#c8372b" : "#8d8374" });
    if (st.open && b.light.glow > 0.3) b.glow(p(-2.4, -2, top - 0.3), s * 7, b.light.glow * 0.6, "255,240,210");
    ruinedPlants(b, site, w * 0.6, d, st);
  },
  pharmacy(b, site, st, words) {
    const { w, d, h } = PLACES.pharmacy;
    walls(b, site, {
      w,
      d,
      h,
      color: worn("#e4efe6", st),
      paint(face, side) {
        stains(b, site, face, h, st, 430);
        const front = side === "front";
        if (front) {
          box(b, face, 0.6, 0.4, 5.4, 2.6, st.open ? css(mix(mix(darkPane(b), hex("#f4fbf4"), 0.35), hex("#eafff0"), b.light.glow * 0.8)) : b.paint("#8a8f86", face.n, site.y));
          door(b, site, face, 6.3, 1.3, 2.4, "#2f8f5b", st.open);
          if (st.open && b.light.glow > 0.3) b.glow(face.q(3, 1.5), site.s * 4.4, b.light.glow * 0.5, "210,255,225");
        }
        for (let i = 0; i < (front ? 3 : 2); i++) pane(b, site, face, ((i + 0.5) / (front ? 3 : 2)) * face.long - 0.55, 4.1, 1.1, 1.3, glassOf(st, b, i + 3, 430));
      },
    });
    roof(b, site, { w, d, h, rise: 2, color: "#b9553c", seed: 431, holes: st.condition < 25 ? 0.4 : 0 });
    board(b, site, { text: words.pharmacy, u: -0.4, v: -d / 2 - 0.06, up: 2.85, wide: 6.4, tall: 0.95, color: st.open ? "#2f8f5b" : "#7f857c" });
    // The green cross.
    const { p, n, y } = site,
      cross = st.open ? css(mix(b.tone("#27a35d", n.front, y), hex("#57f09a"), b.light.glow * 0.7)) : b.paint("#76806f", n.front, y),
      at = (u0, u1, a, c) => b.fill([p(u0, -d / 2 - 0.7, a), p(u1, -d / 2 - 0.7, a), p(u1, -d / 2 - 0.7, c), p(u0, -d / 2 - 0.7, c)], cross);
    at(w / 2 - 0.45, w / 2 + 0.05, 4, 5.8);
    at(w / 2 - 1.1, w / 2 + 0.7, 4.62, 5.18);
    if (st.open) b.glow(p(w / 2 - 0.2, -d / 2 - 0.7, 4.9), site.s * 2.6, b.light.glow * 0.6, "90,240,150");
  },
  clinic(b, site, st, words) {
    const { w, d, h } = PLACES.clinic;
    walls(b, site, {
      w,
      d,
      h,
      color: worn("#fbfaf4", st),
      paint(face, side) {
        stains(b, site, face, h, st, 440);
        box(b, face, 0, 0.35, face.long, 1.05, b.paint(worn("#5fb0b7", st), face.n, site.y));
        const many = side === "front" ? 5 : 2;
        for (let i = 0; i < many; i++) {
          const t = ((i + 0.5) / many) * face.long - 0.7;
          if (side === "front" && i === 2) door(b, site, face, t - 0.2, 1.8, 2.6, "#5fb0b7", st.open);
          else pane(b, site, face, t, 1.35, 1.4, 1.5, glassOf(st, b, i, 440));
        }
      },
    });
    roof(b, site, { w, d, h, rise: 1.9, color: "#a9695a", seed: 441, holes: st.condition < 25 ? 0.5 : 0 });
    board(b, site, { text: words.clinic, v: -d / 2 - 0.06, up: 3.2, wide: 9, tall: 0.95, color: st.open ? "#1f7f8c" : "#7f8482" });
    if (st.open) {
      const [x, y] = site.world(w / 2 + 3.4, -d / 2 - 1.6),
        q = b.on(x, y),
        s = b.size(y);
      van(b, q, s, y, "#fdfdf9", "#d5392d", -1);
    }
    ruinedPlants(b, site, w, d, st);
  },
  school(b, site, st, words) {
    const { w, d, h } = PLACES.school;
    // The yard.
    const yard = [[-w / 2, -d / 2 - 11.5], [w / 2, -d / 2 - 11.5], [w / 2, -d / 2], [-w / 2, -d / 2]].map(([u, v]) => b.on(...site.world(u, v), 0.06));
    b.fill(yard, b.flat(mix(hex(st.open ? "#c9b893" : "#a99f78"), SNOW, b.nature.snow * 0.75), site.y - 9));
    if (st.open && b.nature.snow < 0.5) {
      const ring = [];
      for (let i = 0; i < 24; i++) ring.push(b.on(...site.world(Math.cos((i / 24) * 6.2832) * 2.6 + 4, -d / 2 - 6 + Math.sin((i / 24) * 6.2832) * 2.6), 0.1));
      b.line(ring, b.flat("#fbf7ea", site.y - 10, 0.7), Math.max(0.6, site.s * 0.12), true);
    }
    walls(b, site, {
      w,
      d,
      h,
      color: worn("#f5cf6a", st),
      paint(face, side) {
        stains(b, site, face, h, st, 450);
        const many = side === "front" ? 8 : 3;
        box(b, face, 0, 3.6, face.long, 3.95, b.paint(worn("#8d3b30", st), face.n, site.y));
        box(b, face, 0, 0.3, face.long, 0.8, b.paint(worn("#8d3b30", st), face.n, site.y));
        for (let i = 0; i < many; i++)
          for (const up of [1.1, 4.5]) {
            const t = ((i + 0.5) / many) * face.long - 0.75;
            if (side === "front" && up < 2 && (i === 3 || i === 4)) continue;
            pane(b, site, face, t, up, 1.5, 1.75, glassOf(st, b, i + (up > 2 ? 10 : 0), 450), { frame: "#fffaf0" });
          }
        if (side === "front") door(b, site, face, w / 2 - 1.1, 2.2, 2.7, "#8d3b30", st.open);
      },
    });
    roof(b, site, { w, d, h, rise: 2.4, color: "#a94433", seed: 451, holes: st.condition < 25 ? 0.7 : st.condition < 35 ? 0.3 : 0 });
    board(b, site, { text: words.school, v: -d / 2 - 0.06, up: 2.85, wide: 7, tall: 0.7, color: st.open ? "#8d3b30" : "#7e746a" });
    const [fx, fy] = site.world(-w / 2 + 2, -d / 2 - 8);
    if (st.open) flag(b, fx, fy, 8, 0.12);
    ruinedPlants(b, site, w, d, st);
  },
  bus(b, site, st, words) {
    const { w, d } = PLACES.bus,
      { p, n, y, s } = site;
    b.fill([[-w / 2 - 1, -d / 2 - 3], [w / 2 + 1, -d / 2 - 3], [w / 2 + 1, d / 2], [-w / 2 - 1, d / 2]].map(([u, v]) => b.on(...site.world(u, v), 0.06)), b.flat(mix(hex(st.open ? "#b7b3a8" : "#a39a86"), SNOW, b.nature.snow * 0.6), y));
    const office = b.site(...site.world(4.4, 1), site.turn);
    walls(b, office, {
      w: 6.4,
      d: 5.4,
      h: 3.6,
      color: worn("#dfe8ee", st),
      paint(face, side) {
        if (side === "front") {
          pane(b, office, face, 0.6, 1, 2.6, 1.6, glassOf(st, b, 1, 460));
          door(b, office, face, 4, 1.3, 2.4, "#2d5f94", st.open);
        } else pane(b, office, face, 2, 1.2, 1.4, 1.3, glassOf(st, b, 2, 460));
      },
    });
    slab(b, office, 6.4, 5.4, 3.6, "#cfd6da", 0.5);
    // The platform roof.
    const top = 3.9;
    for (const u of [-7, -3.6, -0.2]) b.line([p(u, -1, 0), p(u, -1, top)], b.paint("#4a6d8d", [-0.5, -0.8, 0], y), Math.max(0.9, s * 0.26));
    b.fill([p(-7.8, 2.6, top + 1), p(0.8, 2.6, top + 1), p(0.8, -3.4, top), p(-7.8, -3.4, top)], b.paint(mix(worn("#2d6aa3", st), SNOW, b.nature.snow * 0.85), site.tilt("front", 0.17), y));
    b.fill([p(-7.8, -3.4, top - 0.35), p(0.8, -3.4, top - 0.35), p(0.8, -3.4, top), p(-7.8, -3.4, top)], b.paint(worn("#234f7c", st), n.front, y));
    board(b, site, { text: words.bus, u: -3.5, v: -3.45, up: top + 0.05, wide: 6, tall: 1.05, color: st.open ? "#1d4b7d" : "#7a7f80" });
    b.fill([p(-6.6, 0.4, 0.45), p(-1, 0.4, 0.45), p(-1, 0.4, 0.62), p(-6.6, 0.4, 0.62)], b.paint("#a87f52", n.front, y));
    if (st.open) {
      const [x, yy] = site.world(-3.6, -4.8);
      van(b, b.on(x, yy), b.size(yy), yy, "#f7f5ee", "#2d6aa3", 1);
      if (b.light.glow > 0.3) b.glow(p(-3.5, -1, 3), s * 6, b.light.glow * 0.5, "255,240,210");
    }
    ruinedPlants(b, site, w, d, st);
  },
  hotel(b, site, st, words, village) {
    const { w, d, h } = PLACES.hotel;
    walls(b, site, {
      w,
      d,
      h,
      color: worn("#efc4a6", st),
      paint(face, side) {
        stains(b, site, face, h, st, 470);
        const many = side === "front" ? 4 : 3;
        for (let floor = 0; floor < 3; floor++)
          for (let i = 0; i < many; i++) {
            const t = ((i + 0.5) / many) * face.long - 0.55,
              up = 1 + floor * 3.1;
            if (side === "front" && floor === 0 && i === 1) {
              door(b, site, face, t, 1.5, 2.4, "#6b3f2a", st.open);
              continue;
            }
            const busy = st.open && chance(i + floor * 5, 471) < 0.35 + village.tourism / 90;
            pane(b, site, face, t, up, 1.1, 1.6, st.open ? (busy ? "lit" : "dark") : glassOf(st, b, i + floor * 4, 470), { frame: "#fffaf0" });
          }
      },
    });
    const { p, n, y, s } = site;
    for (const up of [4, 7.1]) {
      b.fill([p(-w / 2 + 0.4, -d / 2 - 0.9, up - 0.28), p(w / 2 - 0.4, -d / 2 - 0.9, up - 0.28), p(w / 2 - 0.4, -d / 2 - 0.9, up - 0.1), p(-w / 2 + 0.4, -d / 2 - 0.9, up - 0.1)], b.paint("#fffaf0", n.front, y));
      b.line([p(-w / 2 + 0.4, -d / 2 - 0.9, up + 0.75), p(w / 2 - 0.4, -d / 2 - 0.9, up + 0.75)], b.paint("#6b3f2a", n.front, y), Math.max(0.5, s * 0.09));
      if (s > 4) for (let u = -w / 2 + 0.4; u < w / 2 - 0.3; u += 0.75) b.line([p(u, -d / 2 - 0.9, up - 0.1), p(u, -d / 2 - 0.9, up + 0.75)], b.paint("#6b3f2a", n.front, y), Math.max(0.4, s * 0.04));
    }
    roof(b, site, { w, d, h, rise: 2.4, color: "#b5533b", seed: 472, holes: st.condition < 25 ? 0.5 : 0 });
    // A tall sign on the corner.
    const u = w / 2 + 0.2,
      color = st.open ? "#a8322a" : "#7d746a";
    b.fill([p(u, -d / 2 - 0.3, 3.4), p(u + 1.2, -d / 2 - 0.3, 3.4), p(u + 1.2, -d / 2 - 0.3, 9), p(u, -d / 2 - 0.3, 9)], css(mix(b.tone(color, n.front, y), hex("#e8483a"), st.open ? b.light.glow * 0.6 : 0)));
    if (s > 4.4)
      [...words.hotel].slice(0, 5).forEach((letter, i, all) => {
        const q = p(u + 0.6, -d / 2 - 0.32, 8.4 - ((i + 0.5) * 5) / all.length + 0.3);
        b.ctx.font = signFont(s * Math.min(1.1, 4.4 / all.length));
        b.ctx.textAlign = "center";
        b.ctx.textBaseline = "middle";
        b.ctx.fillStyle = css(mix(b.tone("#ffffff", n.front, y), PANE.hot, st.open ? b.light.glow : 0));
        b.ctx.fillText(letter, q[0], q[1]);
      });
  },
  workshop(b, site, st, words, village) {
    const { w, d, h } = PLACES.workshop,
      { p, n, y, s } = site;
    walls(b, site, {
      w,
      d,
      h,
      color: worn("#b9a37f", st),
      gable: 2.2,
      paint(face, side) {
        stains(b, site, face, h, st, 480);
        if (side !== "front") {
          pane(b, site, face, face.long / 2 - 0.9, 2.2, 1.8, 1.1, glassOf(st, b, 5, 480));
          return;
        }
        if (s > 3) for (let t = 0.8; t < w; t += 0.8) b.line([face.q(t, 0.2), face.q(t, h)], b.paint("#94805f", face.n, y, 0.6), Math.max(0.4, s * 0.05));
        // The big sliding doors stand open when there is work.
        box(b, face, 1.4, 0, 6.6, 3.5, st.open ? css(mix(hex("#3b332c"), PANE.lit, 0.12 + b.light.glow * 0.75)) : b.paint("#776a58", face.n, y));
        if (st.open) {
          box(b, face, 0.5, 0, 1.5, 3.5, b.paint("#4c7b8f", face.n, y));
          box(b, face, 6.5, 0, 7.5, 3.5, b.paint("#4c7b8f", face.n, y));
          if (b.light.glow > 0.3) b.glow(face.q(4, 1.6), s * 5, b.light.glow * 0.7, "255,180,90");
          if (village.enterprise > 45 && s > 5) for (let i = 0; i < 9; i++) b.dot(face.q(3.4 + chance(i, 481) * 1.6, 0.8 + chance(i, 482) * 1.3), Math.max(0.6, s * 0.07), "#ffe08a");
        } else if (s > 3) b.line([face.q(4, 0), face.q(4, 3.5)], b.paint("#5b5043", face.n, y), Math.max(0.6, s * 0.1));
        pane(b, site, face, 8.8, 1.4, 2.6, 1.3, glassOf(st, b, 1, 480));
      },
    });
    roof(b, site, { w, d, h, rise: 2.2, color: st.open ? "#6f8794" : "#8d8578", hip: false, tiles: true, holes: st.condition < 25 ? 0.5 : 0, seed: 483 });
    board(b, site, { text: words.workshop, u: -0.6, v: -d / 2 - 0.06, up: 3.85, wide: 7, tall: 0.95, color: st.open ? "#33566b" : "#7c7468" });
    // Planks waiting outside.
    for (let i = 0; i < 4; i++) b.fill([p(w / 2 + 0.8, -2.6 + i * 0.1, 0.1 + i * 0.3), p(w / 2 + 4, -2.6 + i * 0.1, 0.1 + i * 0.3), p(w / 2 + 4, -2.6 + i * 0.1, 0.36 + i * 0.3), p(w / 2 + 0.8, -2.6 + i * 0.1, 0.36 + i * 0.3)], b.paint(i % 2 ? "#d2a468" : "#c0905a", n.front, y));
  },
  cafe(b, site, st, words, village) {
    const { w, d, h } = PLACES.cafe,
      { y, s } = site;
    let mouth = null;
    walls(b, site, {
      w,
      d,
      h,
      color: worn("#d9e3c8", st),
      paint(face, side) {
        stains(b, site, face, h, st, 490);
        const many = side === "front" ? 3 : 2;
        for (let i = 0; i < many; i++) {
          const t = ((i + 0.5) / many) * face.long - 1;
          if (side === "front" && i === 1) door(b, site, face, t + 0.2, 1.7, 2.7, "#7d4a2f", st.open);
          else pane(b, site, face, t, 0.9, 2, 1.8, glassOf(st, b, i, 490), { frame: "#7d4a2f" });
        }
      },
    });
    if (st.open) mouth = chimney(b, site, w * 0.24, 0.8, h + 0.9, 2.1, { color: "#8d8d88", size: 0.42 });
    roof(b, site, { w, d, h, rise: 2, color: "#bb5038", seed: 491, holes: st.condition < 25 ? 0.5 : 0 });
    board(b, site, { text: words.cafe, v: -d / 2 - 0.6, up: 3, wide: 7.6, tall: 0.95, color: st.open ? "#5f3a24" : "#7d7365", ink: "#ffe9b8" });
    if (st.open) {
      // Tables in the shade, more of them when people still come together.
      const many = b.nature.snow > 0.4 || b.nature.wet ? 1 : 2 + Math.round(village.social / 26);
      for (let i = 0; i < many; i++) {
        const [x, yy] = site.world(1.6 + (i % 3) * 3, -d / 2 - 2.4 - Math.floor(i / 3) * 2.5);
        table(b, x, yy);
      }
    }
    void y;
    void s;
    return mouth && { p: mouth, s: site.s, id: 490, always: true };
  },
  factory(b, site, st, words, village) {
    const { w, d, h } = PLACES.factory,
      { p, n, y, s } = site,
      brick = worn("#b4674d", st);
    // The old chimney is the landmark of the valley.
    const [cx, cy] = [-w / 2 + 3.4, d / 2 - 2.5],
      tall = 25;
    const stack = (r0, r1, a, c, color) => {
      b.fill([p(cx - r0, cy, a), p(cx + r0 * 0.16, cy, a), p(cx + r1 * 0.16, cy, c), p(cx - r1, cy, c)], b.paint(color, [-0.62, -0.72, 0], y));
      b.fill([p(cx + r0 * 0.16, cy, a), p(cx + r0, cy, a), p(cx + r1, cy, c), p(cx + r1 * 0.16, cy, c)], b.paint(color, [0.72, -0.6, 0], y));
    };
    stack(1.55, 0.95, 0, tall, "#b0664c");
    stack(1.12, 1.12, tall - 2.6, tall - 1.6, "#efe6d2");
    stack(1.15, 1.2, tall - 0.7, tall, "#8f4f3b");
    walls(b, site, {
      w,
      d,
      h,
      color: brick,
      eaves: 0.3,
      paint(face, side) {
        stains(b, site, face, h, st, 500);
        const many = side === "front" ? 7 : 4;
        if (s > 5) for (let up = 0.9; up < h; up += 0.75) b.line([face.q(0, up), face.q(face.long, up)], b.paint("#8f4f3b", face.n, y, 0.4), Math.max(0.4, s * 0.04));
        for (let i = 0; i < many; i++) {
          const t = ((i + 0.5) / many) * face.long - 1.1;
          if (side === "front" && i === 3) {
            box(b, face, t - 0.5, 0, t + 2.7, 4, st.open ? css(mix(hex("#342c27"), PANE.lit, 0.1 + b.light.glow * 0.7)) : b.paint("#5f5449", face.n, y));
            continue;
          }
          const state = st.open ? (chance(i, 501) < 0.25 + village.production / 85 ? "lit" : "dark") : chance(i, 502) < 0.6 ? "hole" : "board";
          pane(b, site, face, t, 1.7, 2.2, 3.2, state, { frame: "#d9c9a8" });
          if (s > 4 && state !== "board") {
            b.line([face.q(t + 1.1, 1.7), face.q(t + 1.1, 4.9)], b.paint("#5c5148", face.n, y), Math.max(0.5, s * 0.08));
            b.line([face.q(t, 3.3), face.q(t + 2.2, 3.3)], b.paint("#5c5148", face.n, y), Math.max(0.5, s * 0.08));
          }
        }
      },
    });
    // A saw-tooth roof with glass towards the light.
    const teeth = 5;
    for (let i = teeth - 1; i >= 0; i--) {
      const a = -w / 2 + (w * i) / teeth,
        c = -w / 2 + (w * (i + 1)) / teeth,
        up = h + 2.3;
      b.fill([p(a, d / 2, h), p(c, d / 2, h), p(c, d / 2, up)], b.paint(brick, n.front, y));
      const flat = b.paint(mix(worn("#8d8b86", st), SNOW, b.nature.snow * 0.9), [-0.42, -0.1, 0.9], y);
      b.fill([p(a, -d / 2, h), p(c, -d / 2, up), p(c, d / 2, up), p(a, d / 2, h)], flat);
      if (site.sees("right")) b.fill([p(c, -d / 2, h), p(c, d / 2, h), p(c, d / 2, up), p(c, -d / 2, up)], st.open ? css(mix(b.tone("#8fb2bd", n.right, y), PANE.lit, b.light.glow * 0.5)) : b.paint("#64706f", n.right, y));
      b.fill([p(a, -d / 2, h), p(c, -d / 2, h), p(c, -d / 2, up)], b.paint(brick, n.front, y));
      b.line([p(a, -d / 2, h), p(c, -d / 2, up), p(c, -d / 2, h)], css(b.light.shade[0], 0.28), Math.max(0.5, s * 0.07));
    }
    board(b, site, { text: words.factory, u: 0, v: -d / 2 - 0.06, up: 5.6, wide: 11, tall: 1.3, color: st.open ? "#e9dcc0" : "#a89984", ink: st.open ? "#5c2f22" : "#6d6154" });
    ruinedPlants(b, site, w, d, st);
    // A cold chimney finds a new tenant from March to August.
    if (!st.open && storksHere(b.month)) stork(b, p(cx, cy, tall), s, y);
    return st.open ? { p: p(cx, cy, tall + 0.4), s: s * 1.9, id: 500, always: true, tint: village.pollution > 45 ? "#8d8781" : "#d8d3cc" } : null;
  },
  farms(b, site, st, words) {
    const { w, d, h } = PLACES.farms,
      { p, n, y, s } = site;
    // The silo behind the barn.
    const silo = (u, v, r, tall) => {
      const top = tall;
      b.fill([p(u - r, v, 0), p(u + r * 0.2, v, 0), p(u + r * 0.2, v, top), p(u - r, v, top)], b.paint(worn("#dcdcd4", st), [-0.7, -0.6, 0], y));
      b.fill([p(u + r * 0.2, v, 0), p(u + r, v, 0), p(u + r, v, top), p(u + r * 0.2, v, top)], b.paint(worn("#dcdcd4", st), [0.7, -0.6, 0], y));
      b.fill([p(u - r * 1.05, v, top), p(u + r * 1.05, v, top), p(u, v, top + r * 0.95)], b.paint(worn("#a9b0ad", st), [-0.3, -0.5, 0.7], y));
      if (s > 3) for (let up = 1.4; up < top; up += 1.4) b.line([p(u - r, v, up), p(u + r, v, up)], b.paint("#a7a89f", n.front, y, 0.8), Math.max(0.4, s * 0.06));
    };
    silo(w / 2 + 2.6, 2.4, 1.9, 9);
    walls(b, site, {
      w,
      d,
      h,
      color: worn("#a8553c", st),
      gable: 3,
      paint(face, side) {
        if (s > 3) for (let t = 0.7; t < face.long; t += 0.7) b.line([face.q(t, 0.2), face.q(t, h)], b.paint("#87412d", face.n, y, 0.6), Math.max(0.4, s * 0.05));
        if (side === "front") {
          box(b, face, w / 2 - 2, 0, w / 2 + 2, 3.4, st.open ? css(mix(hex("#40322a"), PANE.lit, 0.1 + b.light.glow * 0.6)) : b.paint("#6d5a49", face.n, y));
          for (const [t0, t1] of [[w / 2 - 2, w / 2 + 2], [w / 2 + 2, w / 2 - 2]]) if (!st.open) b.line([face.q(t0, 0), face.q(t1, 3.4)], b.paint("#efe6d2", face.n, y), Math.max(0.8, s * 0.2));
          b.line([face.q(w / 2 - 2, 0), face.q(w / 2 - 2, 3.4), face.q(w / 2 + 2, 3.4), face.q(w / 2 + 2, 0)], b.paint("#f4ead6", face.n, y), Math.max(0.8, s * 0.2));
          for (const t of [1.5, w - 2.7]) pane(b, site, face, t, 1.5, 1.2, 1.2, glassOf(st, b, t, 510), { frame: "#f4ead6" });
        }
      },
    });
    roof(b, site, { w, d, h, rise: 3, color: "#8a5444", hip: false, seed: 511, holes: st.condition < 25 ? 0.6 : 0 });
    if (st.open) {
      const [x, yy] = site.world(-w / 2 - 3.4, -d / 2 - 1.6);
      tractor(b, b.on(x, yy), b.size(yy), yy, 1);
      for (let i = 0; i < 3; i++) bale(b, ...site.world(w / 2 + 1 + i * 2.1, -d / 2 - 2.4));
    }
    void words;
    ruinedPlants(b, site, w, d, st);
  },
  heritage(b, site, st) {
    const { w, d, h } = PLACES.heritage,
      { p, n, y, s } = site,
      stone = worn("#d3bd92", st);
    walls(b, site, {
      w,
      d,
      h,
      color: stone,
      eaves: 0,
      paint(face, side) {
        stains(b, site, face, h, st, 520);
        const paint = (c, a) => b.paint(c, face.n, y, a);
        // Courses of cut stone.
        if (s > 3)
          for (let up = 0.9, r = 0; up < h; up += 0.85, r++) {
            b.line([face.q(0, up), face.q(face.long, up)], paint("#a68f66", 0.55), Math.max(0.4, s * 0.05));
            if (s > 5) for (let t = r % 2 ? 0.9 : 1.7; t < face.long; t += 1.7) b.line([face.q(t, up - 0.85), face.q(t, up)], paint("#a68f66", 0.45), Math.max(0.4, s * 0.04));
          }
        const arch = (t, wide, tall, fill) => {
          const pts = [face.q(t, 0.2)];
          for (let i = 0; i <= 10; i++) {
            const k = Math.PI - (i / 10) * Math.PI;
            pts.push(face.q(t + wide / 2 + (Math.cos(k) * wide) / 2, tall - wide / 2 + Math.sin(k) * wide * 0.62));
          }
          pts.push(face.q(t + wide, 0.2));
          b.fill(pts, fill);
        };
        const inside = st.open ? css(mix(hex("#4d3f31"), PANE.lit, 0.08 + b.light.glow * 0.75)) : paint("#574a3b");
        if (side === "front") {
          box(b, face, w / 2 - 2.6, 0, w / 2 + 2.6, h + 1, paint(mix(stone, [255, 240, 205], 0.18)));
          arch(w / 2 - 1.5, 3, 4.6, inside);
          for (const t of [1, 4 - 0.4, w - 6 + 1.9, w - 2.6]) arch(t, 1.7, 3.1, inside);
          if (st.open && b.light.glow > 0.3) b.glow(face.q(w / 2, 2), s * 5, b.light.glow * 0.6);
        } else for (const t of [1.6, 5, 8.6]) arch(t, 1.9, 3.1, inside);
      },
    });
    b.fill([p(-w / 2, -d / 2, h), p(w / 2, -d / 2, h), p(w / 2, d / 2, h), p(-w / 2, d / 2, h)], b.paint(mix(stone, SNOW, b.nature.snow * 0.9), n.up, y));
    const dome = (u, v, r) => {
      const q = p(u, v, h),
        R = r * s,
        { ctx } = b;
      ctx.beginPath();
      ctx.ellipse(q[0], q[1], R, R * 0.92, 0, Math.PI, 0);
      ctx.ellipse(q[0], q[1], R, R * 0.2, 0, 0, Math.PI);
      ctx.fillStyle = b.paint(mix(hex("#9aa6a4"), SNOW, b.nature.snow * 0.85), [0.2, -0.7, 0.4], y);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(q[0] - R * 0.24, q[1] - R * 0.1, R * 0.62, R * 0.7, -0.2, Math.PI, 0);
      ctx.fillStyle = b.paint(mix(hex("#b6c1be"), SNOW, b.nature.snow * 0.85), [-0.6, -0.4, 0.7], y);
      ctx.fill();
      b.line([[q[0], q[1] - R * 0.9], [q[0], q[1] - R * 1.24]], b.paint("#d8b65a", [-0.5, -0.5, 0.5], y), Math.max(0.6, s * 0.12));
    };
    for (const u of [-5, 0, 5]) dome(u, 2.6, 2.1);
    for (const u of [-5.4, 5.4]) dome(u, -3.4, 1.7);
    if (st.condition < 45) {
      // Held up by poles until somebody pays the masons.
      const c = b.paint("#c9a86f", n.front, y),
        thick = Math.max(0.6, s * 0.11);
      for (let u = w / 2 - 6.4; u <= w / 2 + 0.6; u += 2.2) b.line([p(u, -d / 2 - 1.1, -0.4), p(u, -d / 2 - 1.1, h + 1.2)], c, thick);
      for (const up of [1.7, 3.6, 5.4]) b.line([p(w / 2 - 6.6, -d / 2 - 1.1, up), p(w / 2 + 0.7, -d / 2 - 1.1, up)], c, thick * 1.4);
    }
    ruinedPlants(b, site, w, d, st);
  },
};
/** A minibus, an ambulance, a delivery van. */
export function van(b, [x, y], s, wy, color, stripe, way = 1) {
  const n = [-0.3, -0.9, 0.1],
    at = (u, v) => [x + u * s * way, y - v * s];
  b.fill([at(-2.6, 0.4), at(2.7, 0.4), at(2.7, 1.2), at(2.1, 1.5), at(1.6, 2.5), at(-2.6, 2.5)], b.paint(color, n, wy));
  b.fill([at(-2.6, 1.02), at(2.7, 1.02), at(2.7, 1.24), at(-2.6, 1.24)], b.paint(stripe, n, wy));
  const glass = css(mix(mix(darkPane(b), b.light.haze, 0.12), PANE.lit, b.light.glow * 0.4));
  for (const u of [-2.3, -1.1, 0.1]) b.fill([at(u, 1.5), at(u + 0.98, 1.5), at(u + 0.98, 2.2), at(u, 2.2)], glass);
  b.fill([at(1.3, 1.5), at(1.95, 1.5), at(1.52, 2.28), at(1.3, 2.28)], glass);
  for (const u of [-1.6, 1.7]) {
    b.dot(at(u, 0.42), Math.max(0.7, s * 0.43), b.paint("#2b2a29", n, wy));
    b.dot(at(u, 0.42), Math.max(0.4, s * 0.19), b.paint("#b9b9b4", n, wy));
  }
}
function table(b, x, y) {
  const p = b.on(x, y),
    s = b.size(y),
    wood = (c) => b.paint(c, [-0.3, -0.8, 0.3], y);
  for (const k of [-1, 1]) {
    b.line([[p[0] + k * s * 0.95, p[1]], [p[0] + k * s * 0.95, p[1] - s * 0.62]], wood("#6f4a30"), Math.max(0.6, s * 0.16));
    b.line([[p[0] + k * s * 1.2, p[1] - s * 1.05], [p[0] + k * s * 1.2, p[1] - s * 0.5]], wood("#6f4a30"), Math.max(0.6, s * 0.12));
  }
  b.line([[p[0], p[1]], [p[0], p[1] - s * 0.78]], wood("#6f4a30"), Math.max(0.6, s * 0.14));
  b.fill([[p[0] - s * 0.72, p[1] - s * 0.92], [p[0] + s * 0.72, p[1] - s * 0.92], [p[0] + s * 0.6, p[1] - s * 0.72], [p[0] - s * 0.6, p[1] - s * 0.72]], wood("#c8372b"));
}

/** What the boards say, in the reader's language. */
export function place(b, id, state, village, words) {
  const at = PLACES[id];
  return DRAW[id](b, b.site(at.x, at.y, at.turn), state, words, village) || null;
}

/* ---- things that belong to nobody ---- */
export function mosque(b) {
  const { x, y, turn, w, d, h } = MOSQUE,
    site = b.site(x, y, turn),
    { p, n, s } = site,
    stone = hex("#efe5cf"),
    lead = mix(hex("#8ea3a6"), SNOW, b.nature.snow * 0.85),
    { ctx } = b;
  // The minaret first: it stands behind the corner.
  const m = [w / 2 + 1.1, 0.6],
    shaft = (r, a, c, color) => {
      b.fill([p(m[0] - r, m[1], a), p(m[0] + r * 0.2, m[1], a), p(m[0] + r * 0.2, m[1], c), p(m[0] - r, m[1], c)], b.paint(color, [-0.65, -0.7, 0], y));
      b.fill([p(m[0] + r * 0.2, m[1], a), p(m[0] + r, m[1], a), p(m[0] + r, m[1], c), p(m[0] + r * 0.2, m[1], c)], b.paint(color, [0.75, -0.55, 0], y));
    };
  shaft(1.05, -0.5, 4, stone);
  shaft(0.72, 4, 15.4, stone);
  shaft(1.16, 13, 13.5, "#fbf5e6");
  shaft(1.16, 13.5, 14.1, "#e6dabd");
  b.fill([p(m[0] - 0.82, m[1], 15.4), p(m[0] + 0.82, m[1], 15.4), p(m[0], m[1], 20.4)], b.paint(lead, [-0.4, -0.6, 0.5], y));
  if (b.light.glow > 0.3) for (const k of [-0.9, 0, 0.9]) b.glow(p(m[0] + k, m[1], 14.2), s * 1.4, b.light.glow * 0.7);
  walls(b, site, {
    w,
    d,
    h,
    color: stone,
    paint(face, side) {
      const many = 3;
      for (let i = 0; i < many; i++) {
        const t = ((i + 0.5) / many) * face.long - 0.6;
        if (side === "front" && i === 1) door(b, site, face, t - 0.2, 1.6, 2.9, "#6b4a32");
        else pane(b, site, face, t, 1.6, 1.2, 2, b.light.glow > 0.3 ? "lit" : "dark");
      }
    },
  });
  b.fill([p(-w / 2 - 0.3, -d / 2 - 0.3, h), p(w / 2 + 0.3, -d / 2 - 0.3, h), p(w / 2 + 0.3, d / 2 + 0.3, h), p(-w / 2 - 0.3, d / 2 + 0.3, h)], b.paint(mix(stone, SNOW, b.nature.snow), n.up, y));
  const q = p(0, 0, h + 0.2),
    R = 4.7 * s;
  b.fill([p(-4.9, 0, h), p(4.9, 0, h), p(4.7, 0, h + 1.2), p(-4.7, 0, h + 1.2)], b.paint(stone, [-0.2, -0.95, 0], y));
  ctx.beginPath();
  ctx.ellipse(q[0], q[1] - s, R, R * 0.86, 0, Math.PI, 0);
  ctx.fillStyle = b.paint(lead, [0.3, -0.7, 0.3], y);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(q[0], q[1] - s, R, R * 0.86, 0, Math.PI, 0);
  ctx.clip();
  ctx.beginPath();
  ctx.ellipse(q[0] - R * 0.36, q[1] - s - R * 0.1, R * 0.82, R * 0.84, 0, 0, 6.2832);
  ctx.fillStyle = b.paint(lead, [-0.55, -0.55, 0.62], y);
  ctx.fill();
  ctx.restore();
  b.line([[q[0], q[1] - s - R * 0.84], [q[0], q[1] - s - R * 0.84 - s * 1.3]], b.paint("#d8b65a", [-0.5, -0.5, 0.5], y), Math.max(0.7, s * 0.16));
}
/** The plane tree the village is named after, the fountain, the bunting. */
export function squareThings(b, village) {
  const { nature: N, ctx } = b,
    list = [];
  list.push([
    PLANE_TREE.y,
    () => {
      const { x, y } = PLANE_TREE,
        s = b.size(y);
      b.fill(b.oval(x, y, 2.5, 2.1, 0.12, 18), b.flat("#a5946f", y));
      b.fill(b.oval(x, y, 2.1, 1.75, 0.14, 18), b.flat(mix(N.deep, SNOW, N.snow * 0.7), y));
      tree(b, x, y, 14.5, 3, { big: true });
      void s;
    },
  ]);
  list.push([
    SQUARE.y - 5,
    () => {
      const x = 7.6,
        y = SQUARE.y - 4.6,
        [X, Y] = b.on(x, y),
        s = b.size(y),
        stone = b.paint("#d6c6a2", [-0.2, -0.9, 0.1], y);
      b.fill([[X - s * 1.3, Y], [X - s * 1.3, Y - s * 2.4], [X, Y - s * 3.2], [X + s * 1.3, Y - s * 2.4], [X + s * 1.3, Y]], stone);
      b.fill([[X - s * 0.7, Y - s * 0.7], [X - s * 0.7, Y - s * 1.7], [X, Y - s * 2.3], [X + s * 0.7, Y - s * 1.7], [X + s * 0.7, Y - s * 0.7]], b.paint("#a89268", [-0.2, -0.9, 0.1], y));
      b.fill([[X - s * 1.7, Y + s * 0.3], [X - s * 1.7, Y - s * 0.5], [X + s * 1.7, Y - s * 0.5], [X + s * 1.7, Y + s * 0.3]], b.paint("#c4b48e", [-0.2, -0.95, 0.1], y));
      if (village.water > 18) {
        b.fill([[X - s * 1.5, Y - s * 0.3], [X + s * 1.5, Y - s * 0.3], [X + s * 1.3, Y - s * 0.5], [X - s * 1.3, Y - s * 0.5]], css(mix(hex("#6fb3c9"), b.light.sky[1], 0.4)));
        b.line([[X, Y - s * 1.5], [X, Y - s * 0.42]], css(mix(hex("#dff2f7"), b.light.sky[1], 0.2), 0.9), Math.max(0.6, s * (0.08 + village.water / 700)));
      }
    },
  ]);
  if (village.social > 46 || village.party)
    list.push([
      SQUARE.y - 7,
      () => {
        // Little flags from tree to tree.
        const from = b.on(-13, SQUARE.y - 4, 5.4),
          to = b.on(13, SQUARE.y - 3, 5.6),
          mid = b.on(PLANE_TREE.x, PLANE_TREE.y - 3, 6.4),
          s = b.size(SQUARE.y),
          tint = ["#d8432f", "#f3c93f", "#3f8fae", "#5f9c3d", "#f7f2e4"];
        for (const [a, c] of [[from, mid], [mid, to]])
          for (let i = 0; i < 9; i++) {
            const t = i / 9,
              u = (i + 1) / 9,
              at = (k) => [a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k + Math.sin(k * Math.PI) * s * 1.3];
            b.line([at(t), at(u)], b.paint("#7a6a55", [0, -1, 0], SQUARE.y, 0.8), Math.max(0.4, s * 0.05));
            const q = at((t + u) / 2);
            b.fill([[q[0] - s * 0.36, q[1]], [q[0] + s * 0.36, q[1]], [q[0], q[1] + s * 0.86]], b.paint(tint[i % 5], [-0.3, -0.8, 0.2], SQUARE.y));
            if (village.party && b.light.glow > 0.3) b.glow(at(t), s * 1.5, b.light.glow, ["255,190,90", "255,120,110", "140,210,255"][i % 3]);
          }
      },
    ]);
  void ctx;
  return list;
}
/** Street lamps; the poor ones stay dark. */
export const LAMPS = [
  [-12.4, 1.5],
  [-52, -1.2],
  [-26, 0],
  [27, 0],
  [-14, 38.5],
  [14, 38],
  [-26, 52],
  [-12, 69],
  [21, 88],
  [-32, 39],
  [-49, 52],
  [30, 41.5],
  [62, 46],
  [-34, 71],
  [9, 114],
  [-20, 118],
];
export function lamp(b, i, energy) {
  const [x, y] = LAMPS[i],
    lit = chance(i, 541) < 0.12 + energy / 78,
    [X, Y, s] = pole(b, x, y, 5.6, "#6d7277");
  b.line([[X, Y], [X + s * 1.1, Y - s * 0.12]], b.paint("#6d7277", [-0.4, -0.8, 0], y), Math.max(0.7, s * 0.11));
  b.dot([X + s * 1.15, Y + s * 0.06], Math.max(0.8, s * 0.24), lit && b.light.glow > 0.3 ? css(PANE.hot) : b.paint("#d5d8d6", [0, -0.6, 0.6], y));
  if (lit && b.light.glow > 0.5) {
    b.glow([X + s * 1.15, Y + s * 0.1], s * 4.6, b.light.glow * 0.85);
    b.glow([X + s * 1.15, Y + s * 5.6], s * 3.4, b.light.glow * 0.3);
  }
}
/** The old stone bridge on the way to the other bank. */
export function oldBridge(b) {
  const x = streamX(38.5),
    y = 38.4,
    site = b.site(x, y, 8, 1.6),
    { p, n, s } = site,
    stone = b.paint(mix(hex("#cdb88f"), SNOW, b.nature.snow * 0.3), n.front, y),
    top = (u) => 1.5 * (1 - (u / 7.4) ** 2);
  const deck = [];
  for (let i = 0; i <= 14; i++) {
    const u = -7.4 + (i / 14) * 14.8;
    deck.push([u, top(u)]);
  }
  b.fill([...deck.map(([u, up]) => p(u, -2.3, up)), ...deck.map(([u, up]) => p(u, 2.3, up)).reverse()], b.paint(mix(hex("#d9c8a2"), SNOW, b.nature.snow * 0.7), n.up, y));
  b.fill([...deck.map(([u, up]) => p(u, -2.4, up + 0.85)), p(7.4, -2.4, -2), p(-7.4, -2.4, -2)], stone);
  const hole = [];
  for (let i = 0; i <= 12; i++) {
    const k = Math.PI - (i / 12) * Math.PI;
    hole.push(p(Math.cos(k) * 3.5, -2.45, -2.4 + Math.sin(k) * 3.1));
  }
  b.fill(hole, b.paint("#5b6b62", n.front, y));
  if (s > 4)
    for (let i = 1; i < 12; i++) {
      const k = Math.PI - (i / 12) * Math.PI;
      b.line([p(Math.cos(k) * 3.5, -2.46, -2.4 + Math.sin(k) * 3.1), p(Math.cos(k) * 4.3, -2.46, -2.4 + Math.sin(k) * 3.8)], b.paint("#9c8659", n.front, y), Math.max(0.5, s * 0.07));
    }
  b.line(deck.map(([u, up]) => p(u, -2.4, up + 0.87)), b.paint(mix(hex("#e8dab7"), SNOW, b.nature.snow), n.up, y), Math.max(0.8, s * 0.22));
}

/* ---- people ---- */
const COATS = ["#b9402f", "#3d6d94", "#5a7f4a", "#d6a23a", "#6d5a8a", "#8a5a3c", "#e2ded2", "#40566b"];
export function person(b, [x, y], s, seed, wy, step = 0) {
  const n = [-0.3, -0.85, 0.2],
    k = s * (chance(seed, 551) < 0.18 ? 0.72 : 1),
    coat = b.paint(COATS[seed % COATS.length], n, wy),
    leg = b.paint("#4a4540", n, wy),
    swing = Math.sin(step) * 0.22;
  b.line([[x, y - k * 0.85], [x - k * (0.16 + swing), y]], leg, Math.max(0.7, k * 0.2));
  b.line([[x, y - k * 0.85], [x + k * (0.16 + swing), y]], leg, Math.max(0.7, k * 0.2));
  b.fill([[x - k * 0.34, y - k * 0.7], [x - k * 0.27, y - k * 1.5], [x + k * 0.27, y - k * 1.5], [x + k * 0.36, y - k * 0.7]], coat);
  b.dot([x, y - k * 1.78], Math.max(0.8, k * 0.27), b.paint("#e3b78f", n, wy));
  if (seed % 3 === 0) b.dot([x, y - k * 1.86], Math.max(0.8, k * 0.29), b.paint(["#f0ece2", "#a84d5c", "#3c3733"][seed % 3 === 0 ? (seed / 3) % 3 | 0 : 2], n, wy, 0.92));
  else b.fill([[x - k * 0.28, y - k * 1.82], [x - k * 0.2, y - k * 2.08], [x + k * 0.2, y - k * 2.08], [x + k * 0.28, y - k * 1.82]], b.paint(seed % 2 ? "#3c3733" : "#6b5a48", n, wy));
}
export { car, smoke };
