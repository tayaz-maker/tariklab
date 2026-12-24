// The buildings of the game, what investors put up, and everything on the square, in
// three dimensions. Each has its number in the table of states: light, how much of it
// stands, wear. Boards are written on one sheet, in the reader's language.
import { MOSQUE, PLACES, PLANE_TREE, PROJECTS, SQUARE, chance, streamX } from "../village/plan.js";
import { LAMPS } from "../village/places.js";
import { storksHere } from "../village/voices.js";
import { MAT, blend } from "./kit.js";
import { heightAt } from "./land.js";
import { awning, dish, heater, logs, teaTable } from "./homes.js";
import { ambulance, digger, minibus, tractor, truck } from "./rides.js";
import { clamp } from "./vec.js";

const rad = Math.PI / 180;
/* ---- numbers in the table of states ---- */
let next = 1;
const take = (names) => Object.fromEntries(names.map((n) => [n, next++]));
export const PLACE_IDS = {
  ...take(["road", "mosque", "party", "flags", "villa", "stork", "props", "fountain"]),
  ...take(Object.keys(PLACES)),
  ...take(Object.keys(PLACES).map((id) => `${id}:open`)),
};
export const PROJECT_IDS = take(Object.keys(PROJECTS));
const BOARD_SPOTS = [
  [46, 1.5, -8],
  [-54, 0.5, 8],
  [-28, 62, 10],
  [32, 45, -8],
  [80, 1, -10],
  [-78, 1, 10],
];
const BOARD_IDS = BOARD_SPOTS.map(() => next++),
  LAMP_IDS = LAMPS.map(() => next++);
export const LAST_ID = next;

/* ---- the sheet of signs ---- */
/** name: metres wide, metres tall, board, ink. */
const SIGNS = {
  hall: [6.4, 0.95, "#7c2a22", "#fff6e4"],
  market: [8.4, 1.2, "#b23329", "#fff8ea"],
  fuel: [7.4, 0.66, "#b23329", "#ffffff"],
  pharmacy: [5.6, 0.85, "#1f7a4b", "#f3fff6"],
  clinic: [8.4, 0.9, "#1b7280", "#f2feff"],
  school: [7, 0.72, "#7a3229", "#fff4dd"],
  bus: [6.4, 1, "#194a7c", "#ffffff"],
  hotel: [1.15, 5.6, "#8f261f", "#ffe9c2"],
  workshop: [7, 0.95, "#2b4a5c", "#ffe7bd"],
  cafe: [6.6, 0.9, "#452717", "#ffd98f"],
  factory: [11, 1.3, "#d8c8a2", "#4a251a"],
  resort: [17, 2.5, "#f3eee2", "#a81f2a"],
  partner: [12, 1.9, "#28598a", "#ffffff"],
  logistics: [11, 1.4, "#d96d18", "#ffffff"],
  hospital: [13, 1.8, "#19659a", "#ffffff"],
  company0: [7.6, 2.6, "#132842", "#ffffff"],
  company1: [7.6, 2.6, "#f3ede0", "#132842"],
  company2: [7.6, 2.6, "#132842", "#ffd27a"],
  plate: [5.4, 2.7, "#1f61b6", "#ffffff"],
  forSale: [2.4, 0.9, "#f6e9bf", "#8d2a20"],
  flag: [2.7, 1.8, "#d5101c", "#ffffff"],
};
const CELLS = (() => {
  const W = 2048,
    H = 1024,
    row = 92,
    out = {};
  let x = 4,
    y = 4;
  for (const [id, [w, h]] of Object.entries(SIGNS)) {
    const tall = id === "hotel",
      ph = tall ? row * 4 + 12 : row,
      pw = Math.min(W - 8, Math.round((ph * w) / h));
    if (tall) {
      out[id] = { x: W - pw - 4, y: H - ph - 4, w: pw, h: ph };
      continue;
    }
    if (x + pw + 4 > W) {
      x = 4;
      y += row + 6;
    }
    out[id] = { x, y, w: pw, h: ph };
    x += pw + 6;
  }
  for (const c of Object.values(out)) Object.assign(c, { u0: c.x / W, u1: (c.x + c.w) / W, v1: c.y / H, v0: (c.y + c.h) / H });
  return out;
})();
export function paintSigns(words, size = 2048) {
  const c = Object.assign(document.createElement("canvas"), { width: size, height: size / 2 }),
    g = c.getContext("2d");
  g.scale(size / 2048, size / 2048);
  g.fillStyle = "#888";
  g.fillRect(0, 0, 2048, 1024);
  for (const [id, [, , board, ink]] of Object.entries(SIGNS)) {
    const { x, y, w, h } = CELLS[id];
    g.fillStyle = board;
    g.fillRect(x - 2, y - 2, w + 4, h + 4);
    g.textAlign = "center";
    g.textBaseline = "middle";
    if (id === "plate") {
      // The sign at the entrance: the name, and how many still live here.
      const [name = "", people = ""] = words.plate || [];
      g.strokeStyle = ink;
      g.lineWidth = 4;
      g.beginPath();
      g.roundRect(x + 5, y + 5, w - 10, h - 10, 8);
      g.stroke();
      g.fillStyle = ink;
      for (const [text, at, most, weight] of [[name, 0.38, 0.44, 800], [people, 0.75, 0.25, 700]]) {
        let px = h * most;
        do g.font = `${weight} ${px}px Overpass, "Arial Narrow", Arial, sans-serif`;
        while (g.measureText(text).width > w - 28 && (px -= 1) > 8);
        g.fillText(text, x + w / 2, y + h * at);
      }
      continue;
    }
    if (id === "flag") {
      g.fillStyle = ink;
      g.beginPath();
      g.arc(x + w * 0.36, y + h / 2, h * 0.25, 0, 6.2832);
      g.fill();
      g.fillStyle = board;
      g.beginPath();
      g.arc(x + w * 0.36 + h * 0.0625, y + h / 2, h * 0.2, 0, 6.2832);
      g.fill();
      g.fillStyle = ink;
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = Math.PI + (i * Math.PI) / 5,
          r = (i % 2 ? 0.382 : 1) * h * 0.125;
        g.lineTo(x + w * 0.36 + h * 0.335 + Math.cos(a) * r, y + h / 2 + Math.sin(a) * r);
      }
      g.fill();
      continue;
    }
    const company = /^company(\d)/.exec(id),
      text = company ? (words.company || [])[Number(company[1])] || "" : words[id] || "";
    g.fillStyle = ink;
    if (id === "hotel") {
      const letters = [...text].slice(0, 6);
      g.font = `900 ${Math.min(w * 0.92, (h * 0.94) / Math.max(1, letters.length))}px Overpass, Arial, sans-serif`;
      letters.forEach((l, i) => g.fillText(l, x + w / 2, y + h * (0.03 + ((i + 0.55) * 0.94) / letters.length)));
      continue;
    }
    // A thin line inside the edge, as a sign painter would leave it.
    g.strokeStyle = ink;
    g.globalAlpha = 0.5;
    g.lineWidth = 2;
    g.strokeRect(x + 5, y + 5, w - 10, h - 10);
    g.globalAlpha = 1;
    let px = h * (company ? 0.42 : 0.66);
    const font = () => (g.font = `800 ${px}px Overpass, "Arial Narrow", Arial, sans-serif`);
    font();
    while (g.measureText(text).width > w - 34 && px > 12) {
      px -= 2;
      font();
    }
    g.fillText(text, x + w / 2, y + h * 0.545);
  }
  return c;
}
export const board = (k, id, x, y, o) => k.sign(x - SIGNS[id][0] / 2, y, SIGNS[id][0], SIGNS[id][1], CELLS[id], o);

/* ---- parts ---- */
/** An arched opening on a wall: glass or a dark passage, with a ring of cut stone. */
function arch(k, x, w, h, { kind = 2, seed = 0, trim = "#d9c9a4", y = 0, deep = 0.1, frame = "#6b5138" } = {}) {
  const r = w / 2,
    base = h - r,
    o = { mat: MAT.glass, q: kind, seed },
    n = 9,
    at = (i) => {
      const a = Math.PI - (i / n) * Math.PI;
      return [x + r + Math.cos(a) * r, y + base + Math.sin(a) * r, 0.045];
    },
    uv = ([px, py]) => [0.04 + ((px - x) / w) * 0.92, 0.04 + ((py - y) / h) * 0.92];
  const pts = [[x, y, 0.045], [x + w, y, 0.045], [x + w, y + base, 0.045], [x, y + base, 0.045]];
  k.quad(...pts, frame, { ...o, uv: pts.map(uv) });
  for (let i = 0; i < n; i++) k.tri([x + r, y + base, 0.045], at(i + 1), at(i), frame, { ...o, uv: [uv([x + r, y + base]), uv(at(i + 1)), uv(at(i))] });
  if (!trim) return;
  for (let i = 0; i < n; i++) {
    const [a, b] = [at(i), at(i + 1)];
    k.bar([a[0], a[1], deep / 2], [b[0], b[1], deep / 2], 0.26, trim, { mat: MAT.stone });
  }
  for (const s of [x, x + w]) k.box(s, y, deep / 2, 0.26, base, 0.2, trim, { mat: MAT.stone, bare: "bd" });
}
const cornice = (k, w, d, y, color, thick = 0.24, out = 0.2) => k.box(0, y, 0, w + out * 2, thick, d + out * 2, color, { bare: "" });
const lampRow = (k, a, b, n, sag = 0.5, colors = ["#ffd98a"]) => {
  let last = a;
  for (let i = 1; i <= n; i++) {
    const t = i / n,
      p = [0, 1, 2].map((q) => a[q] + (b[q] - a[q]) * t);
    p[1] -= Math.sin(t * Math.PI) * sag;
    k.bar(last, p, 0.025, "#3a342d");
    if (i < n) k.box(p[0], p[1] - 0.2, p[2], 0.14, 0.18, 0.14, colors[i % colors.length], { mat: MAT.lamp, bare: "" });
    last = p;
  }
};
const flagPole = (k, x, z, y, tall) => {
  k.tube(x, y, z, 0.09, 0.05, tall, 7, "#e9e6de");
  k.dome(x, y + tall, z, 0.13, "#d9b04a", { n: 6, rings: 3, whole: true });
  const c = CELLS.flag,
    w = 2.7,
    h = 1.8,
    n = 6,
    top = y + tall - 0.15;
  for (let i = 0; i < n; i++) {
    const [a, b] = [i / n, (i + 1) / n],
      [u0, u1] = [c.u0 + (c.u1 - c.u0) * a, c.u0 + (c.u1 - c.u0) * b],
      wave = (t) => Math.sin(t * 5) * 0.16 * t;
    const q = [[x + 0.06 + w * a, top - h, z + wave(a)], [x + 0.06 + w * b, top - h, z + wave(b)], [x + 0.06 + w * b, top, z + wave(b)], [x + 0.06 + w * a, top, z + wave(a)]],
      uv = [[u0, c.v0], [u1, c.v0], [u1, c.v1], [u0, c.v1]];
    k.quad(...q, "#ffffff", { mat: MAT.sign, sway: 26 * b, uv });
    k.quad(q[1], q[0], q[3], q[2], "#ffffff", { mat: MAT.sign, sway: 26 * b, uv: [uv[1], uv[0], uv[3], uv[2]] });
  }
};
const crates = (k, x, z, colors) =>
  colors.forEach((c, i) => {
    const X = x + i * 0.92;
    k.box(X, 0, z, 0.82, 0.62, 0.7, "#8a6540", { mat: MAT.wood, q: 1 });
    k.box(X, 0.62, z, 0.7, 0.03, 0.58, "#4b3523", { bare: "d" });
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) k.dome(X - 0.24 + a * 0.24, 0.66, z - 0.2 + b * 0.2, 0.13, c, { n: 5, rings: 2 });
  });
/** A row of windows on the wall we stand in front of. */
const row = (k, long, n, y, w, h, o = {}) => {
  for (let i = 0; i < n; i++) if (!o.skip?.includes(i)) k.window((long * (i + 0.5)) / n - w / 2, y, w, h, { ...o, seed: (o.seed || 0) + i * 29 });
};
/** Slabs of yard that follow no slope. */
const yard = (k, x0, x1, z0, z1, y, color, mat = MAT.concrete) => {
  const [x, z, w, d] = [(x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0];
  // A retaining wall of field stone with a lip, and the level ground on it.
  k.box(x, y - 3.4, z, w - 0.16, 3.3, d - 0.16, "#ad9c7f", { mat: MAT.stone, bare: "ud" });
  k.box(x, y - 0.16, z, w, 0.16, d, color, { mat, bare: "d" });
};

/* ---- the thirteen ---- */
const DRAW = {
  hall(k, { w, d, h }) {
    const wall = "#ecd9a8",
      white = "#f6efdf";
    k.walls(w, d, h, wall, { foot: 0.7 });
    for (const side of ["front", "right", "left", "back"])
      k.face(w, d, side, (_, long) => {
        const n = side === "front" ? 5 : 3;
        for (let i = 0; i <= n; i++) k.box((long * i) / n, 0.7, 0.05, 0.42, h - 0.7, 0.16, white, { bare: "bd" });
        row(k, long, n, 1.35, 1.2, 2, { seed: 5 + side.length, frame: white, sill: white, skip: side === "front" ? [2] : [] });
        row(k, long, n, 5.1, 1.2, 2.05, { seed: 45 + side.length, frame: white, sill: white });
        k.box(long / 2, 4.15, 0.07, long + 0.3, 0.32, 0.2, white, { bare: "b" });
      });
    cornice(k, w, d, h - 0.6, white, 0.42, 0.32);
    k.roof(w, d, h + 0.2, 2.6, "#97523a", { over: 0.75 });
    // The portico, the balcony for speeches, and a clock that is right twice a day.
    const z = d / 2;
    k.box(0, -0.6, z + 1.4, 7.4, 1.3, 2.9, "#cbbd9f", { mat: MAT.stone });
    for (let s = 0; s < 3; s++) k.box(0, -0.9, z + 3 + s * 0.42, 5 + s * 0.7, 1.35 - s * 0.36, 0.44, "#d5c8ab", { mat: MAT.stone });
    for (const x of [-2.9, -1.35, 1.35, 2.9]) {
      k.tube(x, 0.7, z + 2.25, 0.26, 0.21, 3.3, 10, white);
      k.box(x, 3.9, z + 2.25, 0.62, 0.22, 0.62, white, { bare: "" });
    }
    k.box(0, 4.1, z + 1.3, 6.9, 0.36, 2.6, white, { bare: "" });
    for (let x = -3.2; x <= 3.21; x += 0.4) k.tube(x, 4.46, z + 2.45, 0.07, 0.05, 0.68, 5, white, { cap: false });
    k.box(0, 5.12, z + 2.45, 6.8, 0.14, 0.24, white, { bare: "" });
    k.face(w, d, "front", () => k.at(0, 0.7, 0, 0, () => k.door(w / 2 - 1, 2, 2.8, "#6a2f23", { step: false })));
    k.tri([-3.3, h + 0.2, z + 0.35], [3.3, h + 0.2, z + 0.35], [0, h + 2, z + 0.35], wall, { mat: MAT.plaster, q: 255 });
    k.bar([-3.5, h + 0.18, z + 0.42], [0, h + 2.1, z + 0.42], 0.26, white);
    k.bar([3.5, h + 0.18, z + 0.42], [0, h + 2.1, z + 0.42], 0.26, white);
    k.push(0, h + 0.86, z + 0.4, 0, Math.PI / 2);
    k.tube(0, 0, 0, 0.56, 0.56, 0.1, 16, "#5b4a35");
    k.tube(0, 0.06, 0, 0.47, 0.47, 0.06, 16, "#fff3cf", { mat: MAT.lamp });
    k.pop();
    k.bar([0, h + 0.86, z + 0.55], [0.02, h + 1.2, z + 0.55], 0.05, "#2b221a");
    k.bar([0, h + 0.86, z + 0.55], [0.25, h + 0.78, z + 0.55], 0.05, "#2b221a");
    board(k, "hall", 0, 4.36, { z: z + 2.66 });
    k.obj = PLACE_IDS.flags;
    flagPole(k, -w / 2 - 2, z + 1.8, -0.8, 10.5);
  },
  market(k, { w, d, h }) {
    k.walls(w, d, h, "#ece1c9");
    k.face(w, d, "front", () => {
      k.window(0.5, 0.45, 3.9, 2.35, { kind: 200, seed: 3, frame: "#2f6a52" });
      k.window(w - 4.4, 0.45, 3.9, 2.35, { kind: 200, seed: 8, frame: "#2f6a52" });
      k.door(w / 2 - 0.55, 1.1, 2.35, "#2f6a52");
    });
    for (const side of ["left", "right"]) k.face(w, d, side, (_, l) => row(k, l, 2, 1.4, 1.2, 1.2, { seed: 20 }));
    k.slab(w, d, h, "#cfc6b4", { lip: 0.5 });
    for (const x of [-2.6, 1.9]) k.box(x, h + 0.42, -1.4, 1.1, 0.8, 0.9, "#c7cac9", { mat: MAT.metal });
    board(k, "market", 0, h - 0.6, { z: d / 2 + 0.42 });
  },
  "market:open"(k, { w, d }) {
    k.push(0, 0, d / 2, 0);
    awning(k, -w / 2 + 0.2, w / 2 - 0.2, 3.55, "#2f7d5c", "#f3ecdc", 1.9, 0.72);
    k.pop();
    k.at(-4.9, 0, d / 2 + 1.35, 0, () => crates(k, 0, 0, ["#d9581f", "#b52d22", "#6f9d35", "#e2b431"]));
    k.at(1.7, 0, d / 2 + 1.35, 0, () => crates(k, 0, 0, ["#e2b431", "#7a3f68", "#d9581f", "#7fa742"]));
    for (let i = 0; i < 3; i++) k.tube(-w / 2 - 0.7, 0, d / 2 - 1 - i * 0.9, 0.36, 0.36, 0.8, 9, "#c9b48a");
  },
  fuel(k, { w, d }) {
    yard(k, -w / 2 - 1.5, w / 2 + 1.5, -d / 2, d / 2 + 2.4, 0.14, "#a9a59b");
    k.at(3.2, 0.1, -1.6, 0, () => {
      k.walls(7, 5, 3.2, "#f0ebde");
      k.face(7, 5, "front", () => {
        k.window(0.5, 0.7, 3.6, 1.9, { kind: 200, seed: 4, frame: "#b23329" });
        k.door(4.9, 1.3, 2.3, "#b23329", { step: false });
      });
      k.slab(7, 5, 3.2, "#dfd9cc", { lip: 0.4 });
    });
    for (const x of [-6.6, -0.6]) k.tube(x, 0, 2, 0.24, 0.24, 4.7, 9, "#eceae3");
    k.box(-3.6, 4.7, 2, 9.6, 0.86, 5, "#f3f0e7", { bare: "" });
    for (const s of [-1, 1]) k.box(-3.6, 4.98, 2 + s * 2.52, 9.64, 0.26, 0.05, "#b23329", { bare: "" });
    for (const x of [-8.43, 1.23]) k.box(x, 4.98, 2, 0.05, 0.26, 5.04, "#b23329", { bare: "" });
    for (const x of [-5, -2.2]) {
      k.box(x, 0, 2, 1.6, 0.24, 1.1, "#d8d3c6");
      k.box(x, 0.24, 2, 0.8, 1.6, 0.55, "#b23329", { bare: "" });
      k.box(x, 1.12, 2.3, 0.56, 0.5, 0.04, "#fdf5dc", { mat: MAT.lamp, bare: "" });
      k.bar([x + 0.42, 1.3, 2.1], [x + 0.6, 0.5, 2.3], 0.05, "#222");
    }
    for (const [x, z] of [[-5.6, 1], [-1.6, 1], [-5.6, 3.1], [-1.6, 3.1]]) k.box(x, 4.66, z, 0.9, 0.05, 0.34, "#fff4d8", { mat: MAT.lamp, bare: "" });
    board(k, "fuel", -3.6, 4.79, { z: 4.62, deep: 0 });
    k.at(-w / 2 - 0.4, 0, 5.6, 0.12, () => {
      k.box(0, 0, 0, 0.3, 4.6, 0.3, "#e9e6dd");
      k.box(0, 3, 0, 1.5, 2.2, 0.26, "#b23329", { bare: "" });
      for (let i = 0; i < 3; i++) k.box(0, 3.24 + i * 0.56, 0.15, 1.1, 0.34, 0.03, "#ffe9b0", { mat: MAT.lamp, bare: "" });
    });
  },
  pharmacy(k, { w, d, h }) {
    k.walls(w, d, h, "#d9e6da");
    k.face(w, d, "front", () => {
      k.window(0.5, 0.45, 4.9, 2.2, { kind: 200, seed: 2, frame: "#e9f2ea" });
      k.door(6.3, 1.3, 2.35, "#1f7a4b");
      row(k, w, 3, 4.1, 1.15, 1.4, { seed: 17, shutter: "#4d7f66" });
      k.box(w / 2, 3.3, 0.06, w + 0.1, 0.18, 0.14, "#f4f7f2", { bare: "b" });
    });
    for (const side of ["left", "right"]) k.face(w, d, side, (_, l) => row(k, l, 2, 4.1, 1.1, 1.4, { seed: 31 }));
    k.roof(w, d, h, 2, "#96543d");
    k.chimney(w * 0.24, h + 0.9, -0.4, 1.9);
    board(k, "pharmacy", -0.6, 2.75, { z: d / 2 + 0.22 });
    k.at(w / 2 + 0.75, 3.6, d / 2 + 0.2, 0, () => {
      k.box(-0.4, 0.75, 0, 0.8, 0.08, 0.08, "#7b8684", { bare: "" });
      k.box(0, 0, 0, 0.5, 1.6, 0.24, "#37e07f", { mat: MAT.lamp, bare: "" });
      k.box(0, 0.55, 0.01, 1.6, 0.5, 0.24, "#37e07f", { mat: MAT.lamp, bare: "" });
    });
  },
  clinic(k, { w, d, h }) {
    k.walls(w, d, h, "#f3f2ea");
    for (const side of ["front", "right", "left", "back"])
      k.face(w, d, side, (_, l) => {
        k.box(l / 2, 0.35, 0.02, l, 0.82, 0.05, "#4f9aa3", { bare: "bd", mat: MAT.plaster, q: 255 });
        row(k, l, side === "front" ? 5 : 2, 1.45, 1.55, 1.6, { seed: 9 + side.length, skip: side === "front" ? [2] : [] });
      });
    k.face(w, d, "front", () => k.door(w / 2 - 1, 2, 2.5, "#4f9aa3"));
    k.box(0, 2.95, d / 2 + 0.9, 3.8, 0.2, 1.8, "#e9ece8", { bare: "" });
    for (const x of [-1.7, 1.7]) k.box(x, -0.6, d / 2 + 1.6, 0.14, 3.6, 0.14, "#8fa3a6");
    k.roof(w, d, h, 1.9, "#8d5745");
    board(k, "clinic", 0, 3.35, { z: d / 2 + 0.24 });
    k.chimney(-w * 0.28, h + 0.8, 0.4, 1.6);
  },
  "clinic:open"(k, box) {
    const x = box.w / 2 + 1.4,
      z = box.d / 2 + 2.6;
    k.at(x, lowAt(box, x, z), z, Math.PI, () => ambulance(k));
  },
  school(k, { w, d, h }) {
    const wall = "#e8bd55",
      band = "#7f3a2c",
      white = "#f6eedb";
    k.walls(w, d, h, wall);
    for (const side of ["front", "right", "left", "back"])
      k.face(w, d, side, (_, l) => {
        const n = side === "front" || side === "back" ? 8 : 3;
        row(k, l, n, 1.2, 1.55, 1.75, { seed: 3 + side.length, frame: white, sill: white, skip: side === "front" ? [3, 4] : [] });
        row(k, l, n, 4.75, 1.55, 1.85, { seed: 63 + side.length, frame: white, sill: white });
        k.box(l / 2, 3.75, 0.05, l + 0.12, 0.3, 0.12, band, { bare: "b" });
        k.box(l / 2, 0.35, 0.03, l + 0.1, 0.5, 0.08, band, { bare: "bd" });
      });
    cornice(k, w, d, h - 0.42, white, 0.26, 0.2);
    k.roof(w, d, h, 2.5, "#8f4d38", { over: 0.7 });
    const z = d / 2;
    k.box(0, -0.8, z + 1.1, 5.4, 1, 2.4, "#cbbd9f", { mat: MAT.stone });
    for (const x of [-2.3, 2.3]) k.box(x, 0.2, z + 1.9, 0.46, 3.1, 0.46, white);
    k.box(0, 3.3, z + 1.1, 5.6, 0.3, 2.5, white, { bare: "" });
    k.face(w, d, "front", () => k.at(0, 0.2, 0, 0, () => k.door(w / 2 - 1.2, 2.4, 2.6, band, { step: false })));
    board(k, "school", 0, 3.62, { z: z + 2.42 });
    // The yard: a wall, a gate, a hoop, lines for a game.
    const box = PLACES.school,
      y = lowAt(box, 0, z + 7);
    yard(k, -w / 2, w / 2, z + 1.6, z + 12.4, y + 0.25, "#bfae8c");
    // A low wall with a railing keeps ball and children in; the gate stands open.
    for (const [x0, z0, x1, z1] of [[-w / 2, z + 12.2, -2.2, z + 12.2], [2.2, z + 12.2, w / 2, z + 12.2], [-w / 2 + 0.2, z + 4.4, -w / 2 + 0.2, z + 12.2], [w / 2 - 0.2, z + 4.4, w / 2 - 0.2, z + 12.2]]) {
      const long = Math.hypot(x1 - x0, z1 - z0);
      k.at((x0 + x1) / 2, y + 0.25, (z0 + z1) / 2, Math.atan2(-(z1 - z0), x1 - x0), () => {
        k.box(0, 0, 0, long, 0.55, 0.32, "#c3b392", { mat: MAT.stone, bare: "d" });
        k.box(0, 1.16, 0, long, 0.07, 0.07, "#3f6f66", { bare: "" });
        const n = Math.max(2, Math.round(long / 1.7));
        for (let i = 0; i <= n; i++) k.box(-long / 2 + 0.05 + ((long - 0.1) * i) / n, 0.55, 0, 0.07, 0.64, 0.07, "#3f6f66", { bare: "ud" });
      });
    }
    for (const s of [-1, 1]) k.box(s * 2.2, y + 0.25, z + 12.2, 0.5, 1.7, 0.5, "#e8bd55", { bare: "d" });
    k.at(0, y + 0.27, z + 7, 0, () => {
      const c = "#efe6d0",
        t = 0.09;
      k.box(0, 0, 0, w - 3, 0.02, t, c);
      for (const [x, zz, a, b] of [[0, -4.6, w - 3, t], [0, 4.6, w - 3, t], [-(w - 3) / 2, 0, t, 9.2], [(w - 3) / 2, 0, t, 9.2]]) k.box(x, 0, zz, a, 0.02, b, c);
      for (let i = 0; i < 20; i++) {
        const [a, b] = [(i / 20) * 6.2832, ((i + 1) / 20) * 6.2832];
        k.bar([Math.cos(a) * 2, 0.01, Math.sin(a) * 2], [Math.cos(b) * 2, 0.01, Math.sin(b) * 2], t, c);
      }
      for (const s of [-1, 1]) {
        k.box((s * (w - 2.4)) / 2, 0, 0, 0.14, 3.1, 0.14, "#5a6a72");
        k.box((s * (w - 3.2)) / 2, 2.5, 0, 0.08, 0.95, 1.5, "#f4f0e4", { bare: "" });
      }
    });
    k.obj = PLACE_IDS["school:open"];
    flagPole(k, -w / 2 + 1.6, z + 3.2, y + 0.2, 8.6);
  },
  bus(k, { w, d }) {
    yard(k, -w / 2 - 1.5, w / 2 + 1.5, -d / 2, d / 2 + 3.4, 0.14, "#a7a49b");
    k.at(4.6, 0.12, -0.8, 0, () => {
      k.walls(6.6, 5.4, 3.7, "#dbe4ea");
      k.face(6.6, 5.4, "front", () => {
        k.window(0.5, 0.8, 3, 1.9, { kind: 2, seed: 7, frame: "#194a7c" });
        k.door(4.3, 1.4, 2.4, "#194a7c", { step: false });
      });
      k.slab(6.6, 5.4, 3.7, "#c9d0d5", { lip: 0.45 });
      dish(k, 1.9, 4.9, 0.8, 0.5);
    });
    // A roof on steel legs, benches, a clock.
    for (const x of [-7.2, -3.6, 0]) {
      k.tube(x, 0.1, 0.2, 0.13, 0.13, 4, 8, "#3f5f7c");
      k.bar([x, 3.2, 0.2], [x, 4.05, 2.6], 0.12, "#3f5f7c");
      k.bar([x, 3.2, 0.2], [x, 4.4, -2], 0.12, "#3f5f7c");
    }
    k.quad([-8, 4.05, 3.3], [0.9, 4.05, 3.3], [0.9, 4.72, -2.7], [-8, 4.72, -2.7], "#2b5f92", { mat: MAT.metal });
    k.quad([0.9, 3.93, 3.3], [-8, 3.93, 3.3], [-8, 4.6, -2.7], [0.9, 4.6, -2.7], "#c9d2d8", { shade: 0.7 });
    k.box(-3.55, 3.9, 3.32, 8.95, 0.34, 0.12, "#1f4c78", { bare: "" });
    for (const x of [-5.4, -1.8]) {
      k.box(x, 0.55, 0.1, 2.8, 0.09, 0.5, "#9d7446", { mat: MAT.wood, q: 1, bare: "" });
      for (const s of [-1.2, 1.2]) k.box(x + s, 0.1, 0.1, 0.1, 0.45, 0.4, "#4a5a66");
    }
    for (const x of [-5.6, -1.6]) k.box(x, 4.02, 0.6, 1.2, 0.06, 0.24, "#fff2d2", { mat: MAT.lamp, bare: "" });
    board(k, "bus", -3.55, 4.32, { z: 3.4 });
  },
  "bus:open"(k) {
    k.at(-3.6, 0.14, 5, 0, () => minibus(k));
    for (const [x, z, c] of [[-4.6, 1.1, "#7a4b2e"], [-4.1, 1.2, "#a33a30"], [-0.7, 1, "#345d7e"]]) k.box(x, 0.12, z, 0.46, 0.62, 0.3, c, { bare: "" });
  },
  hotel(k, { w, d, h }) {
    const wall = "#dfa988",
      white = "#f7efe2";
    k.walls(w, d, h, wall);
    for (const side of ["front", "right", "left", "back"])
      k.face(w, d, side, (_, l) => {
        const n = side === "front" ? 4 : 3;
        for (let f = 0; f < 3; f++) row(k, l, n, 0.9 + f * 3.15, 1.15, f && side === "front" ? 2 : 1.7, { seed: 7 + f * 40 + side.length, frame: white, sill: white, skip: side === "front" && !f ? [1] : [] });
        for (const y of [3.35, 6.5]) k.box(l / 2, y, 0.05, l + 0.1, 0.2, 0.12, white, { bare: "b" });
      });
    k.face(w, d, "front", () => {
      k.door(w * 0.375 - 0.8, 1.6, 2.5, "#5f3a26");
      k.box(w * 0.375, 2.75, 0.8, 3, 0.16, 1.6, "#8f261f", { bare: "" });
    });
    for (const y of [3.55, 6.7])
      for (const x of [-w * 0.375, -w * 0.125, w * 0.125, w * 0.375]) {
        k.box(x, y, d / 2 + 0.5, 2.1, 0.16, 1, white, { bare: "" });
        k.box(x, y + 0.92, d / 2 + 0.96, 2.1, 0.08, 0.08, "#4a3a30", { bare: "" });
        for (let i = 0; i < 9; i++) k.box(x - 1 + i * 0.25, y + 0.16, d / 2 + 0.96, 0.045, 0.78, 0.045, "#4a3a30", { bare: "ud" });
      }
    cornice(k, w, d, h - 0.54, white, 0.36, 0.28);
    k.roof(w, d, h, 2.4, "#93533d");
    k.chimney(-w * 0.24, h + 1, -0.6, 2.1);
    k.at(w / 2 + 0.72, 3.5, d / 2 + 0.1, 0, () => {
      for (const y of [0.6, 4.9]) k.box(-0.4, y, 0, 0.8, 0.1, 0.1, "#4b4b4b", { bare: "" });
      board(k, "hotel", 0, 0, { z: 0.14, deep: 0.28, edge: "#5b1a16" });
    });
  },
  workshop(k, { w, d, h }) {
    k.walls(w, d, h, "#a98f69", { mat: MAT.wood });
    for (const side of ["left", "right"]) k.gable(w, d, h, 2.3, side, "#a98f69", MAT.wood);
    k.roof(w, d, h, 2.3, "#5d7684", { hip: 0, mat: MAT.metal, over: 0.8 });
    k.face(w, d, "front", () => {
      k.window(1.4, 0.05, 5.2, 3.5, { kind: 2, seed: 1, frame: "#4a3a2c", sill: null });
      k.window(8.8, 1.3, 2.9, 1.5, { kind: 1, seed: 6, frame: "#e2d4b4" });
      for (const x of [0.2, 6.75]) {
        k.box(x + 0.62, 0.05, 0.14, 1.3, 3.7, 0.12, "#3f6b80", { mat: MAT.wood, bare: "" });
        k.bar([x + 0.05, 0.3, 0.22], [x + 1.2, 3.4, 0.22], 0.13, "#2f5264");
      }
      k.box(4, 3.72, 0.12, 8, 0.16, 0.18, "#2f3a40", { bare: "" });
    });
    for (const side of ["left", "right"]) k.face(w, d, side, (_, l) => k.window(l / 2 - 1.1, 2, 2.2, 1.3, { kind: 1, seed: 12, frame: "#e2d4b4" }));
    k.chimney(w * 0.3, h + 0.9, -1.2, 2.4, { size: 0.5, color: "#8f8a80" });
    board(k, "workshop", -0.9, 4.02, { z: d / 2 + 0.3 });
  },
  "workshop:open"(k, box) {
    const { w, d } = box;
    k.at(w / 2 + 2.4, lowAt(box, w / 2 + 2.4, 0.6), 0.6, 0, () => {
      for (let r = 0; r < 4; r++) for (let i = 0; i < 5 - (r > 2 ? 2 : 0); i++) k.box(-1 + i * 0.5, r * 0.24, 0, 0.42, 0.18, 4.6, r % 2 ? "#cb9b5c" : "#b98a4e", { mat: MAT.wood, q: 1, bare: "" });
    });
    for (const [x, z, a] of [[2.9, 1.7, 0.4], [3.9, 2.3, -0.5], [4.9, 1.6, 0.9]])
      k.at(x, lowAt(box, x, d / 2 + z), d / 2 + z, a, () => {
        k.box(0, 0.42, 0, 0.5, 0.06, 0.5, "#c08d50", { bare: "" });
        k.box(0, 0.48, -0.23, 0.5, 0.55, 0.05, "#c08d50", { bare: "" });
        for (const [p, q] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) k.box(p, 0, q, 0.06, 0.42, 0.06, "#8f6637");
      });
  },
  cafe(k, { w, d, h }) {
    const wall = "#c9d6b6",
      wood = "#5d3a25";
    k.walls(w, d, h, wall);
    k.face(w, d, "front", () => {
      k.window(0.7, 0.8, 2.6, 2.1, { kind: 1, seed: 2, frame: wood, sill: wood });
      k.window(w - 3.3, 0.8, 2.6, 2.1, { kind: 1, seed: 9, frame: wood, sill: wood });
      k.door(w / 2 - 0.9, 1.8, 2.6, wood);
    });
    for (const side of ["left", "right"]) k.face(w, d, side, (_, l) => row(k, l, 2, 0.95, 1.7, 1.8, { kind: 1, seed: 30, frame: wood, sill: wood }));
    k.roof(w, d, h, 2, "#96523a", { over: 0.7 });
    k.tube(w * 0.24, h + 0.6, 0.6, 0.2, 0.2, 2.6, 8, "#6f726f");
    k.tube(w * 0.24, h + 3.2, 0.6, 0.34, 0.05, 0.24, 8, "#5b5e5b");
    board(k, "cafe", 0, 2.92, { z: d / 2 + 5.36, edge: "#3a2418" });
    // The vine over the terrace.
    const z = d / 2;
    for (const x of [-w / 2 + 0.2, 0, w / 2 - 0.2]) k.box(x, -1, z + 5.2, 0.16, 3.9, 0.16, wood, { mat: MAT.wood });
    for (let i = 0; i <= 6; i++) k.box(-w / 2 + 0.2 + (i * (w - 0.4)) / 6, 2.86, z + 2.7, 0.09, 0.11, 5.4, wood, { bare: "" });
    k.box(0, 2.76, z + 5.2, w + 0.2, 0.14, 0.14, wood, { bare: "" });
  },
  "cafe:open"(k, box) {
    const z = box.d / 2;
    for (let i = 0; i < 6; i++) {
      const x = -3.6 + (i % 3) * 3.5,
        zz = z + 1.9 + Math.floor(i / 3) * 2.6;
      k.at(x, lowAt(box, x, zz), zz, chance(i, 501), () => teaTable(k, 0, 0, 0, i % 2 ? "#a92f27" : "#2f6d8c"));
    }
    lampRow(k, [-box.w / 2 + 0.2, 2.8, z + 5.2], [box.w / 2 - 0.2, 2.8, z + 5.2], 11, 0.28);
    lampRow(k, [-box.w / 2 + 0.2, 3, z + 0.4], [0, 2.8, z + 5.2], 7, 0.3);
    lampRow(k, [box.w / 2 - 0.2, 3, z + 0.4], [0, 2.8, z + 5.2], 7, 0.3);
  },
  factory(k, { w, d, h }) {
    const brick = "#a65a42",
      stone = "#d3c19c";
    k.walls(w, d, h, brick, { mat: MAT.brick, foot: 0.9 });
    for (const side of ["front", "right", "left", "back"])
      k.face(w, d, side, (_, l) => {
        const n = side === "front" || side === "back" ? 7 : 4;
        for (let i = 0; i <= n; i++) k.box((l * i) / n, 0.9, 0.08, 0.5, h - 0.9, 0.24, blend(brick, "#5a2b1e", 0.14), { mat: MAT.brick, bare: "bd" });
        for (let i = 0; i < n; i++) {
          const x = (l * (i + 0.5)) / n;
          if (side === "front" && i === 3) {
            k.window(x - 1.3, 0.1, 2.6, 4, { kind: 2, seed: 5, frame: "#5a4636", sill: null });
            continue;
          }
          arch(k, x - 1, 2, 3.7, { kind: 1, seed: i * 19 + side.length, y: 1.5, trim: stone, frame: "#d9ccb0" });
        }
        k.box(l / 2, h - 0.34, 0.1, l + 0.4, 0.34, 0.3, stone, { bare: "b" });
      });
    // Teeth of glass that look for the northern light.
    const n = 5,
      up = 2.4;
    for (let i = 0; i < n; i++) {
      const a = -w / 2 + (w * i) / n,
        b = -w / 2 + (w * (i + 1)) / n,
        D = d / 2;
      k.quad([a, h, D], [b, h + up, D], [b, h + up, -D], [a, h, -D], "#7d7e7c", { mat: MAT.metal });
      k.quad([b, h, D], [b, h, -D], [b, h + up, -D], [b, h + up, D], "#cfd5cf", { mat: MAT.glass, q: 8, seed: i * 7 + 3, uv: [[0, 0], [1, 0], [1, 1], [0, 1]] });
      k.tri([a, h, D], [b, h, D], [b, h + up, D], brick, { mat: MAT.brick });
      k.tri([b, h, -D], [a, h, -D], [b, h + up, -D], brick, { mat: MAT.brick });
      k.bar([a, h + 0.05, D], [b, h + up + 0.05, D], 0.2, stone);
    }
    board(k, "factory", 0, 5.55, { z: d / 2 + 0.3 });
    // The chimney is the landmark of the valley.
    const [cx, cz] = [-w / 2 + 3.4, -d / 2 + 2.6];
    k.box(cx, -2, cz, 3.6, 5.4, 3.6, "#93503a", { mat: MAT.brick });
    k.tube(cx, 3.2, cz, 1.5, 0.92, 21.6, 14, "#a4573f", { mat: MAT.brick });
    for (const [y, r] of [[14, 1.24], [20.2, 1.1], [23.9, 1.1]]) k.tube(cx, y, cz, r, r, 0.5, 14, stone, { cap: true });
    k.tube(cx, 24.4, cz, 1.06, 1.16, 0.5, 14, "#7d3f2d");
    k.tube(w / 2 + 3, -1.4, -2, 0.2, 0.2, 7.4, 6, "#6b6f70");
    for (const [x, z] of [[1.7, -3.3], [4.3, -3.3], [1.7, -0.7], [4.3, -0.7]]) k.bar([w / 2 + x, -1.4, z], [w / 2 + 3 + (x - 3) * 0.7, 6, -2 + (z + 2) * 0.7], 0.18, "#6b6f70");
    k.tube(w / 2 + 3, 6, -2, 2, 2, 2.6, 14, "#8c8f8d", { mat: MAT.metal });
    k.tube(w / 2 + 3, 8.6, -2, 2.15, 0.1, 1, 14, "#7a3a2c");
    k.obj = PLACE_IDS.stork;
    k.at(cx, 24.9, cz, 0.5, stork);
  },
  farms(k, box) {
    const { w, d, h } = box,
      red = "#913a28",
      white = "#efe5d0";
    k.walls(w, d, h, red, { mat: MAT.wood });
    for (const side of ["left", "right"]) k.gable(w, d, h, 3.1, side, red, MAT.wood);
    k.roof(w, d, h, 3.1, "#6d4436", { hip: 0, over: 0.8, mat: MAT.metal });
    k.face(w, d, "front", () => {
      k.window(w / 2 - 2, 0.02, 4, 3.4, { kind: 2, seed: 4, frame: "#3b2a20", sill: null });
      for (const s of [-1, 1]) {
        const x = w / 2 + s * 3.15;
        k.box(x, 0.02, 0.12, 2, 3.5, 0.1, red, { mat: MAT.wood, bare: "" });
        k.bar([x - 0.95, 0.1, 0.2], [x + 0.95, 3.45, 0.2], 0.16, white);
        k.bar([x + 0.95, 0.1, 0.2], [x - 0.95, 3.45, 0.2], 0.16, white);
      }
      for (const x of [w / 2 - 2.1, w / 2 + 2.1]) k.box(x, 0, 0.1, 0.18, 3.6, 0.16, white, { bare: "bd" });
      k.box(w / 2, 3.5, 0.1, 4.4, 0.2, 0.16, white, { bare: "b" });
    });
    k.at(w / 2 + 3, -2, -2, 0, () => {
      k.tube(0, 0, 0, 1.95, 1.95, 11.4, 14, "#cfd1cb", { mat: MAT.metal });
      k.dome(0, 11.4, 0, 1.98, "#a9afad", { n: 14, rings: 4, tall: 0.6, mat: MAT.lead });
      for (let y = 2; y < 11; y += 2.2) k.tube(0, y, 0, 2, 2, 0.12, 14, "#9a9d98", { cap: false });
    });
    for (let i = 0; i < 9; i++) {
      const a = -w / 2 - 9 + i * 1.7;
      k.at(a, lowAt(box, a, d / 2 + 6.4), d / 2 + 6.4, 0, () => {
        k.box(0, -0.4, 0, 0.14, 1.6, 0.14, "#8d6c48");
        k.box(0.85, 0.35, 0, 1.7, 0.1, 0.07, "#a5835b", { bare: "" });
        k.box(0.85, 0.8, 0, 1.7, 0.1, 0.07, "#a5835b", { bare: "" });
      });
    }
  },
  "farms:open"(k, box) {
    const { w, d } = box;
    k.at(-w / 2 - 3.6, lowAt(box, -w / 2 - 3.6, d / 2 + 2), d / 2 + 2, 0.5, () => tractor(k));
    for (let i = 0; i < 5; i++) {
      const x = w / 2 + 0.6 + (i % 3) * 1.6,
        z = d / 2 + 2.4 + Math.floor(i / 3) * 1.4;
      k.push(x, lowAt(box, x, z) + 0.66, z, 0, Math.PI / 2);
      k.tube(0, -0.6, 0, 0.66, 0.66, 1.2, 12, "#c9a552", { flat: false });
      k.pop();
    }
    logs(k, -w / 2 - 1.4, -1, 2, 1.1);
  },
  heritage(k, { w, d, h }) {
    const stone = "#c9b083",
      cut = "#dccaa2";
    k.walls(w, d, h, stone, { mat: MAT.stone, plinth: "#a8946e", foot: 0.5 });
    k.face(w, d, "front", () => {
      for (const x of [0.7, 3.2, w - 5, w - 2.5]) arch(k, x, 1.8, 3.2, { seed: 11 + Math.round(x), trim: cut });
    });
    for (const side of ["left", "right"]) k.face(w, d, side, (_, l) => { for (let i = 0; i < 4; i++) arch(k, 0.8 + (i * (l - 1.2)) / 4, 1.8, 3.1, { seed: 50 + i, trim: cut }); });
    k.box(0, h, 0, w + 0.3, 0.34, d + 0.3, cut, { mat: MAT.stone, bare: "" });
    // The gate stands higher than the wall and has seen every century since the seventeenth.
    k.box(0, -1.4, d / 2 + 0.35, 5.6, h + 3, 0.9, cut, { mat: MAT.stone });
    k.at(0, 0, d / 2 + 0.8, 0, () => {
      arch(k, -1.6, 3.2, 4.8, { seed: 3, trim: "#b99b68", deep: 0.16 });
      for (const s of [-1, 1]) arch(k, s * 2.3 - 0.32, 0.64, 1.9, { seed: 90 + s, trim: null, y: 0.9 });
      k.box(0, 5.45, 0.06, 4.4, 0.34, 0.12, "#b99b68", { bare: "" });
    });
    for (const x of [-5.4, 0, 5.4])
      for (const z of [-3.6, 2.4]) {
        if (!x && z > 0) continue;
        k.tube(x, h + 0.3, z, 2.25, 2.15, 0.5, 14, cut, { mat: MAT.stone, cap: false });
        k.dome(x, h + 0.8, z, 2.1, "#7f8f90", { n: 16, rings: 6, tall: 0.86, mat: MAT.lead });
        k.tube(x, h + 2.56, z, 0.07, 0.02, 0.62, 5, "#d8b04c");
      }
    for (const x of [-7, 7]) k.tube(x, h + 0.3, 5.6, 0.34, 0.3, 1.5, 7, cut, { mat: MAT.stone });
  },
};
/** Height of the yard at a spot, measured from the floor of the building. */
const floorOf = ({ x, y }) => heightAt(x, y) + 0.12;
function lowAt(box, x, z) {
  const a = box.turn * rad;
  return heightAt(box.x + Math.cos(a) * x + Math.sin(a) * z, box.y + Math.sin(a) * x - Math.cos(a) * z) - floorOf(box);
}
/** Somebody has lived on the cold chimney since March. */
function stork(k) {
  k.tube(0, 0, 0, 1.15, 1.5, 0.7, 11, "#6d5033", { mat: MAT.hedge });
  k.tube(0, 0.7, 0, 1.3, 0.2, 0.12, 11, "#4d3824");
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * 6.2832;
    k.bar([Math.cos(a) * 0.9, 0.2 + (i % 3) * 0.2, Math.sin(a) * 0.9], [Math.cos(a + 0.5) * 1.75, 0.5 + (i % 4) * 0.16, Math.sin(a + 0.5) * 1.75], 0.07, i % 2 ? "#8d6d48" : "#5b422a");
  }
  for (const z of [-0.12, 0.12]) k.bar([0, 0.7, z], [0.02, 1.75, z], 0.07, "#c8482a");
  k.push(0, 2.02, 0, 0, 0);
  k.dome(0, 0, 0, 0.5, "#f6f2e8", { n: 9, rings: 6, whole: true, tall: 0.74 });
  k.dome(-0.42, -0.06, 0, 0.38, "#1f1f24", { n: 8, rings: 5, whole: true, tall: 0.55 });
  k.bar([0.36, 0.16, 0], [0.62, 0.95, 0], 0.17, "#f6f2e8");
  k.dome(0.66, 1.03, 0, 0.18, "#f6f2e8", { n: 7, rings: 5, whole: true });
  k.bar([0.78, 1.02, 0], [1.5, 0.86, 0], 0.08, "#c8482a");
  k.pop();
}
const TOWER = (k, w, d, h, floors, wall, seed, pane = 2.6) => {
  k.walls(w, d, h, wall, { mat: MAT.concrete, plinth: "#b9b6ae", foot: 0.3 });
  const step = h / floors;
  for (const side of ["front", "right", "left", "back"])
    k.face(w, d, side, (_, l) => {
      const n = Math.max(2, Math.round(l / pane));
      for (let f = 0; f < floors; f++)
        for (let i = 0; i < n; i++) {
          const x = 0.35 + ((l - 0.7) * i) / n,
            ww = (l - 0.7) / n;
          k.quad([x + 0.08, f * step + step * 0.26, 0.04], [x + ww - 0.08, f * step + step * 0.26, 0.04], [x + ww - 0.08, f * step + step * 0.88, 0.04], [x + 0.08, f * step + step * 0.88, 0.04], "#dfe6e8", { mat: MAT.glass, q: 2, seed: seed + f * 17 + i * 5 + side.length, uv: [[0, 0], [1, 0], [1, 1], [0, 1]] });
        }
      for (let f = 1; f <= floors; f++) k.box(l / 2, f * step - 0.12, 0.14, l + 0.2, 0.2, 0.3, wall, { bare: "b" });
    });
};
const BUILT = {
  hotel(k, { w, d, h }) {
    TOWER(k, w, d, h, 6, "#efeae0", 11);
    k.slab(w, d, h, "#e2dccf", { over: 0.6, lip: 0.7 });
    k.box(8, h + 0.4, -2, 6, 2.6, 5, "#e6e1d6", { mat: MAT.concrete });
    board(k, "resort", -1.5, h + 1.1, { z: d / 2 - 0.4, deep: 0.4 });
    for (const x of [-8, -1.5, 5]) k.box(x, h + 0.4, d / 2 - 0.8, 0.2, 1, 0.2, "#777");
    const y = lowAt(PROJECTS.hotel, -3, d / 2 + 8) + 0.5;
    yard(k, -15, 11, d / 2 + 1, d / 2 + 14, y, "#d9cfba", MAT.stone);
    k.box(-3, y + 0.01, d / 2 + 7, 15, 0.03, 6, "#1f9fc4", { mat: MAT.solar, bare: "d" });
    k.quad([-10.5, y + 0.06, d / 2 + 10], [4.5, y + 0.06, d / 2 + 10], [4.5, y + 0.06, d / 2 + 4], [-10.5, y + 0.06, d / 2 + 4], "#39c4e6", { mat: MAT.lead });
    for (let i = 0; i < 7; i++)
      k.at(-13 + i * 3.4, y, d / 2 + 12.4, 0, () => {
        k.box(0, 0, 0, 0.09, 2.3, 0.09, "#efe9dc");
        k.tube(0, 2, 0, 1.4, 0.08, 0.72, 8, i % 2 ? "#cf4a35" : "#f3ecdc", { flat: true });
        k.box(1, 0.3, 0, 0.6, 0.08, 1.7, "#f6f2e8", { bare: "" });
      });
    k.box(0, 0, d / 2 + 1.6, 9, 0.24, 3.2, "#c9bfa9", { mat: MAT.stone });
    k.box(0, 3.6, d / 2 + 1.7, 9, 0.35, 3.2, "#8f261f", { bare: "" });
    for (const x of [-4, 4]) k.tube(x, 0, d / 2 + 3, 0.22, 0.22, 3.6, 9, "#f3eee4");
  },
  factory(k, { w, d, h }) {
    k.walls(w, d, h, "#d5dde1", { mat: MAT.metal, plinth: "#b5b5af" });
    k.slab(w, d, h, "#c3cbd0", { lip: 0.6 });
    for (const side of ["front", "right", "left", "back"]) k.face(w, d, side, (_, l) => k.box(l / 2, h - 2.2, 0.05, l + 0.06, 1, 0.08, "#28598a", { bare: "b" }));
    k.face(w, d, "front", () => {
      for (const x of [1.6, 8, 14.4]) k.window(x, 0.05, 4.4, 4.4, { kind: 2, seed: Math.round(x), frame: "#6f7f88", sill: null });
    });
    board(k, "partner", 0, h - 4.8, { z: d / 2 + 0.24 });
    for (const x of [-6, -1.4]) {
      k.tube(x, h, -3, 0.85, 0.75, 12.5, 12, "#d3d7d8", { mat: MAT.metal });
      for (const y of [8.6, 10.9]) k.tube(x, h + y, -3, 0.82, 0.8, 1.1, 12, "#c23326", { cap: false });
    }
    for (const x of [4, 7, 10]) k.box(x, h + 0.4, -1, 1.7, 1.3, 1.7, "#aab3b8", { mat: MAT.metal });
  },
  solar(k, { w, d }) {
    const box = PROJECTS.solar;
    for (let r = 0; r < 5; r++)
      for (let i = 0; i < 9; i++) {
        const x = -w / 2 + ((i + 0.5) * w) / 9,
          z = d / 2 - ((r + 0.5) * d) / 5;
        k.at(x, lowAt(box, x, z), z, 0, () => {
          k.quad([-2, 0.55, 1.15], [2, 0.55, 1.15], [2, 2.25, -1.15], [-2, 2.25, -1.15], "#1b2d58", { mat: MAT.solar });
          k.quad([2, 0.47, 1.15], [-2, 0.47, 1.15], [-2, 2.17, -1.15], [2, 2.17, -1.15], "#9aa3a8", { shade: 0.5 });
          for (const s of [-1.4, 1.4]) k.box(s, -0.6, -0.3, 0.12, 2.1, 0.12, "#a8adb0");
        });
      }
    k.at(w / 2 + 2.4, lowAt(box, w / 2 + 2.4, 0), 0, 0, () => k.box(0, 0, 0, 2.6, 2.4, 3.4, "#dcdfdc", { mat: MAT.metal }));
  },
  logistics(k, { w, d, h }) {
    k.walls(w, d, h, "#ebebe4", { mat: MAT.metal });
    for (const side of ["front", "right", "left", "back"]) k.face(w, d, side, (_, l) => k.box(l / 2, h - 1.9, 0.05, l + 0.06, 1.9, 0.08, "#d96d18", { bare: "b" }));
    k.face(w, d, "front", () => { for (let i = 0; i < 3; i++) k.window(0.8 + i * 4.8, 0.05, 3.6, 3.3, { kind: 2, seed: i * 5 + 1, frame: "#5a6368", sill: null }); });
    k.slab(w, d, h, "#d2d2cb", { lip: 0.4 });
    board(k, "logistics", 0, h - 1.65, { z: d / 2 + 0.22 });
    k.at(1.5, 0.1, d / 2 + 2.6, 0, () => truck(k, "#d96d18"));
  },
  hospital(k, { w, d, h }) {
    TOWER(k, w, d, h, 4, "#f5f7f4", 70);
    k.slab(w, d, h, "#dfe4e2", { over: 0.5, lip: 0.6 });
    board(k, "hospital", 0, h + 0.5, { z: d / 2 + 0.2, deep: 0.3 });
    k.box(0, 3.3, d / 2 + 2, 7, 0.4, 4, "#19659a", { bare: "" });
    for (const x of [-3, 3]) k.tube(x, -1.4, d / 2 + 3.6, 0.2, 0.2, 4.7, 9, "#f3f3ee");
    k.at(w / 2 + 2.4, lowAt(PROJECTS.hospital, w / 2 + 2.4, d / 2 + 2), d / 2 + 2, Math.PI, () => ambulance(k));
    k.box(-5, h + 0.42, -1.5, 3, 1.4, 3, "#cfd6d6", { mat: MAT.metal });
  },
  mine(k, { w, d }) {
    const box = PROJECTS.mine;
    for (let i = 0; i < 5; i++) {
      const s = 1 - i * 0.17,
        n = 30,
        at = (j, q, up) => {
          const a = (j / n) * 6.2832,
            r = 0.92 + 0.12 * chance(j % n, 600 + i);
          const x = Math.sin(a) * (w / 2) * s * r * q,
            z = Math.cos(a) * (d / 2) * s * r * q;
          return [x, lowAt(box, 0, 0) + 6 - i * 2.1 + up + (z / d) * -4, z];
        };
      const tone = ["#b98f5b", "#a87a49", "#97683c", "#875a33", "#77502d"][i];
      for (let j = 0; j < n; j++) {
        k.quad(at(j, 1, 0), at(j + 1, 1, 0), at(j + 1, 0.86, 0), at(j, 0.86, 0), tone, { mat: MAT.stone });
        k.quad(at(j + 1, 0.86, 0), at(j, 0.86, 0), at(j, 0.84, -2.1), at(j + 1, 0.84, -2.1), blend(tone, "#3b2616", 0.25), { mat: MAT.stone });
      }
    }
    k.at(9, lowAt(box, 0, 0) - 2, 1, -0.5, () => digger(k));
    k.at(-12, lowAt(box, 0, 0) + 3.4, 6, 0.7, () => truck(k, "#c9971f"));
  },
  agriculture(k, { w, d }) {
    const box = PROJECTS.agriculture;
    for (let i = 0; i < 4; i++) {
      const z = d / 2 - 1.8 - i * 5.4,
        n = 9,
        arc = (j) => {
          const a = Math.PI * (j / n);
          return [Math.sin(a) * 3.1, Math.cos(a) * 2.45];
        };
      k.at(0, lowAt(box, 0, z) - 0.1, z, 0, () => {
        for (let j = 0; j < n; j++) {
          const [y0, z0] = arc(j),
            [y1, z1] = arc(j + 1);
          k.quad([-w / 2, y0, z0], [w / 2, y0, z0], [w / 2, y1, z1], [-w / 2, y1, z1], "#dfeae4", { mat: MAT.glass, q: 13, seed: i * 3 + j, uv: [[0, 0], [1, 0], [1, 1], [0, 1]] });
        }
        for (const s of [-1, 1])
          for (let j = 0; j < n; j++) {
            const [y0, z0] = arc(j),
              [y1, z1] = arc(j + 1),
              x = (s * w) / 2;
            k.tri([x, 0, 0], ...(s > 0 ? [[x, y1, z1], [x, y0, z0]] : [[x, y0, z0], [x, y1, z1]]), "#c5d6cc");
          }
      });
    }
    k.at(-w / 2 - 4, lowAt(box, -w / 2 - 4, -4), -4, 0, () => {
      for (const x of [0, 4.8]) {
        k.tube(x, 0, 0, 2, 2, 11, 14, "#e2e5e4", { mat: MAT.metal });
        k.tube(x, 7, 0, 2.03, 2.03, 1.4, 14, "#1f7a4b", { cap: false });
        k.tube(x, 11, 0, 2.1, 0.1, 1.6, 14, "#aeb6b6");
      }
    });
  },
};
function mosque(k, { w, d, h }) {
  const stone = "#e4d8bd",
    lead = "#7f9296",
    gold = "#d8b04c";
  k.walls(w, d, h, stone, { mat: MAT.stone, plinth: "#b8a888", foot: 0.5 });
  for (const side of ["front", "right", "left", "back"])
    k.face(w, d, side, (_, l) => {
      for (let i = 0; i < 3; i++) if (side !== "front" || i !== 1) arch(k, (l * (i + 0.5)) / 3 - 0.6, 1.2, 2.3, { seed: i * 9 + side.length, y: 1, trim: "#f1e7cf" });
      for (let i = 0; i < 3; i++) arch(k, (l * (i + 0.5)) / 3 - 0.45, 0.9, 1.3, { seed: i * 13 + side.length + 60, y: 4.2, trim: null });
    });
  k.box(0, h, 0, w + 0.5, 0.36, d + 0.5, "#efe5cd", { mat: MAT.stone, bare: "" });
  k.tube(0, h + 0.36, 0, 4.9, 4.75, 1.25, 20, stone, { mat: MAT.stone, cap: false });
  k.dome(0, h + 1.55, 0, 4.7, lead, { n: 24, rings: 9, tall: 0.88, mat: MAT.lead });
  k.tube(0, h + 5.6, 0, 0.13, 0.04, 1.5, 6, gold);
  k.dome(0, h + 6, 0, 0.2, gold, { n: 7, rings: 4, whole: true });
  // Three small domes over the porch.
  const z = d / 2 + 1.7;
  for (const x of [-3.7, 0, 3.7]) {
    k.box(x, 3.7, z, 3.7, 0.3, 3.4, "#efe5cd", { bare: "" });
    k.dome(x, 4, z, 1.55, lead, { n: 14, rings: 5, tall: 0.8, mat: MAT.lead });
  }
  for (const x of [-5.4, -1.85, 1.85, 5.4]) k.tube(x, -1.6, z + 1.4, 0.2, 0.18, 5.4, 9, "#f1e9d6");
  k.box(0, -1.6, z, 11.4, 1.7, 3.5, "#c6b898", { mat: MAT.stone });
  k.face(w, d, "front", () => arch(k, w / 2 - 0.9, 1.8, 3, { seed: 7, trim: "#f1e7cf" }));
  k.at(w / 2 + 1.5, 0, 1.4, 0, () => {
    k.box(0, -1.5, 0, 2.3, 5.6, 2.3, stone, { mat: MAT.stone });
    k.tube(0, 4.1, 0, 1.1, 0.78, 1, 12, stone, { mat: MAT.stone, cap: false });
    k.tube(0, 5.1, 0, 0.78, 0.7, 10.4, 12, stone, { mat: MAT.stone, cap: false });
    k.tube(0, 14.6, 0, 0.72, 1.3, 0.7, 12, "#efe5cd", { cap: false });
    k.tube(0, 15.3, 0, 1.32, 1.32, 0.85, 12, "#efe5cd");
    for (let i = 0; i < 6; i++) k.box(Math.sin(i) * 1.2, 16.2, Math.cos(i) * 1.2, 0.14, 0.16, 0.14, "#ffe2a0", { mat: MAT.lamp, bare: "" });
    k.tube(0, 16, 0, 0.62, 0.6, 3, 12, stone, { mat: MAT.stone, cap: false });
    k.tube(0, 19, 0, 0.85, 0.04, 4.4, 12, lead, { mat: MAT.lead });
    k.tube(0, 23.3, 0, 0.07, 0.03, 0.9, 5, gold);
  });
}
/** The arched bridge the farmers' carts went over. */
function oldBridge(k) {
  const x = streamX(38.5),
    y = 38.4,
    long = 15.4,
    n = 14,
    base = Math.max(heightAt(x - 7.4, y), heightAt(x + 7.4, y)) - 0.1,
    top = (u) => 1.55 * (1 - (u / (long / 2)) ** 2);
  k.at(x, base, -y, 0.14, () => {
    for (let i = 0; i < n; i++) {
      const [a, b] = [-long / 2 + (long * i) / n, -long / 2 + (long * (i + 1)) / n],
        W = 2.3;
      k.quad([a, top(a), W], [b, top(b), W], [b, top(b), -W], [a, top(a), -W], "#bda984", { mat: MAT.paving });
      for (const s of [1, -1]) {
        const arcY = (u) => (Math.abs(u) < 3.7 ? -3.2 + Math.sqrt(3.7 ** 2 - u * u) * 0.98 : -5),
          f = (u, v) => [u, v, s * (W + 0.22)],
          q = [f(a, arcY(a)), f(b, arcY(b)), f(b, top(b) + 0.75), f(a, top(a) + 0.75)];
        k.quad(...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), "#c9b78f", { mat: MAT.stone, uv: q.map((p) => [p[0], p[1]]) });
        const r = [[a, top(a) + 0.75, s * (W + 0.22)], [b, top(b) + 0.75, s * (W + 0.22)], [b, top(b) + 0.75, s * (W - 0.14)], [a, top(a) + 0.75, s * (W - 0.14)]];
        k.quad(...(s > 0 ? r : [r[1], r[0], r[3], r[2]]), "#dccca6", { mat: MAT.stone });
        const i2 = [[b, top(b), s * (W - 0.14)], [a, top(a), s * (W - 0.14)], [a, top(a) + 0.75, s * (W - 0.14)], [b, top(b) + 0.75, s * (W - 0.14)]];
        k.quad(...(s > 0 ? i2 : [i2[1], i2[0], i2[3], i2[2]]), "#b7a57e", { mat: MAT.stone });
      }
      const [A, B] = [Math.max(-3.7, a), Math.min(3.7, b)];
      if (B > A) {
        const yy = (u) => -3.2 + Math.sqrt(Math.max(0, 3.7 ** 2 - u * u)) * 0.98;
        k.quad([B, yy(B), 2.5], [A, yy(A), 2.5], [A, yy(A), -2.5], [B, yy(B), -2.5], "#7d6f55", { mat: MAT.stone, shade: 0.55 });
      }
    }
  });
}
function squareThings(k) {
  const on = (x, y, turn, draw) => k.at(x, heightAt(x, y) + 0.16, -y, turn, draw);
  // A bench around the plane tree.
  on(PLANE_TREE.x, PLANE_TREE.y, 0, () => {
    for (let i = 0; i < 10; i++) {
      const [a, b] = [(i / 10) * 6.2832, ((i + 1) / 10) * 6.2832];
      k.quad([Math.sin(a) * 2.5, 0.5, Math.cos(a) * 2.5], [Math.sin(b) * 2.5, 0.5, Math.cos(b) * 2.5], [Math.sin(b) * 1.8, 0.5, Math.cos(b) * 1.8], [Math.sin(a) * 1.8, 0.5, Math.cos(a) * 1.8], "#9a7044", { mat: MAT.wood, q: 1 });
      k.quad([Math.sin(a) * 2.5, -0.5, Math.cos(a) * 2.5], [Math.sin(b) * 2.5, -0.5, Math.cos(b) * 2.5], [Math.sin(b) * 2.5, 0.5, Math.cos(b) * 2.5], [Math.sin(a) * 2.5, 0.5, Math.cos(a) * 2.5], "#7b5836", { mat: MAT.wood });
    }
  });
  for (const [x, y, t] of [[-10.4, 27.4, 0.5], [10.8, 33, -1.2], [-4, 23.6, 0], [4, 38.4, 3.1]])
    on(x, y, t, () => {
      k.box(0, 0.42, 0, 2, 0.08, 0.5, "#a27a49", { mat: MAT.wood, q: 1, bare: "" });
      k.box(0, 0.6, -0.27, 2, 0.4, 0.06, "#a27a49", { mat: MAT.wood, q: 1, bare: "" });
      for (const s of [-0.85, 0.85]) k.box(s, 0, 0, 0.08, 0.95, 0.5, "#3b4246");
    });
  k.obj = PLACE_IDS.fountain;
  on(3.6, 30.4, 0, () => {
    const stone = "#d3c19b";
    k.tube(0, -0.3, 0, 2.3, 2.3, 0.85, 8, stone, { mat: MAT.stone, flat: true });
    k.tube(0, 0.56, 0, 2.05, 2.05, 0.02, 8, "#3f7f93", { mat: MAT.lead });
    k.tube(0, 0.5, 0, 0.42, 0.34, 1.5, 8, stone, { mat: MAT.stone, flat: true });
    k.tube(0, 1.95, 0, 0.5, 1.05, 0.34, 10, stone, { mat: MAT.stone });
    k.dome(0, 2.3, 0, 0.44, stone, { n: 8, rings: 4 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832;
      k.bar([Math.sin(a) * 1, 2.2, Math.cos(a) * 1], [Math.sin(a) * 1.45, 0.6, Math.cos(a) * 1.45], 0.05, "#cfe6ee", { sway: 6 });
    }
  });
  k.obj = PLACE_IDS.party;
  const pole = [[-12.6, 25], [12.8, 26.4], [11.6, 37.6], [-13, 36.4]];
  for (const [x, y] of pole) on(x, y, 0, () => k.box(0, -0.4, 0, 0.12, 5.6, 0.12, "#6d6459"));
  const TINT = ["#d2402c", "#efc236", "#3a88a8", "#5a9639", "#f3ecdc"];
  for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2]]) {
    const [a, b] = [pole[i], pole[j]].map(([x, y]) => [x, heightAt(x, y) + 5.3, -y]),
      n = 18;
    let last = a;
    for (let t = 1; t <= n; t++) {
      const p = [0, 1, 2].map((q) => a[q] + ((b[q] - a[q]) * t) / n);
      p[1] -= Math.sin((t / n) * Math.PI) * 1.2;
      k.bar(last, p, 0.03, "#4a4238");
      const m = [0, 1, 2].map((q) => (p[q] + last[q]) / 2),
        dx = (p[0] - last[0]) * 0.36,
        dz = (p[2] - last[2]) * 0.36,
        c = TINT[(t + i * 2) % 5];
      k.tri([m[0] - dx, m[1], m[2] - dz], [m[0], m[1] - 0.74, m[2]], [m[0] + dx, m[1], m[2] + dz], c, { sway: 24 });
      k.tri([m[0] + dx, m[1], m[2] + dz], [m[0], m[1] - 0.74, m[2]], [m[0] - dx, m[1], m[2] - dz], c, { sway: 24 });
      if (t % 2) k.box(p[0], p[1] - 0.16, p[2], 0.14, 0.16, 0.14, ["#ffd98a", "#ff8f5a", "#8fd0ff"][t % 3], { mat: MAT.lamp, bare: "" });
      last = p;
    }
  }
}
/** Two things that come with money: a villa behind a wall, and the company's opinion. */
function villa(k) {
  k.walls(17, 11, 7, "#f4f0e6", { mat: MAT.concrete });
  for (const side of ["front", "right", "left"])
    k.face(17, 11, side, (_, l) => {
      for (const y of [0.4, 3.9]) k.window(0.9, y, l - 1.8, 2.7, { kind: 2, seed: 4 + y, frame: "#2f3438", sill: null });
    });
  k.box(0, 3.3, 0.8, 18.4, 0.3, 13, "#e8e2d5", { bare: "" });
  k.slab(17, 11, 7, "#e3ddcf", { over: 0.9, lip: 0.2 });
  for (const [x, z, w, d] of [[0, 14, 30, 0.4], [-15, 3, 0.4, 22], [15, 3, 0.4, 22]]) k.box(x, -2.4, z, w, 5, d, "#e6dfd0", { mat: MAT.concrete });
  k.box(0, -2.4, 14.2, 4.4, 4.8, 0.2, "#25292c", { mat: MAT.wood, q: 1 });
  k.box(-6, 0.02, 10, 9, 0.05, 4.4, "#2fb2d4", { mat: MAT.lead });
}
const VILLA = { x: 100, y: 40, turn: -16 };

/**
 * All that has a number, one mesh. What belongs to the land itself is in props.js. Stops after every building, so that
 * the page can go on in between.
 */
export function* placesOneByOne(kit) {
  const stand = (box, id, draw) => {
    kit.obj = id;
    kit.seed = id * 7;
    kit.at(box.x, floorOf(box), -box.y, (box.turn || 0) * rad, () => draw(kit, box));
  };
  for (const [id, box] of Object.entries(PLACES)) {
    stand(box, PLACE_IDS[id], DRAW[id]);
    if (DRAW[`${id}:open`]) stand(box, PLACE_IDS[`${id}:open`], DRAW[`${id}:open`]);
    yield;
  }
  for (const [id, box] of Object.entries(PROJECTS)) {
    stand(box, PROJECT_IDS[id], BUILT[id]);
    yield;
  }
  stand(MOSQUE, PLACE_IDS.mosque, mosque);
  stand(VILLA, PLACE_IDS.villa, villa);
  yield;
  kit.obj = 0;
  oldBridge(kit);
  squareThings(kit);
  LAMPS.forEach(([x, y], i) => {
    kit.obj = LAMP_IDS[i];
    kit.at(x, heightAt(x, y) - 0.2, -y, 0, (k) => {
      k.tube(0, 0, 0, 0.15, 0.08, 5.7, 7, "#33393d");
      k.tube(0, 0, 0, 0.26, 0.2, 0.7, 7, "#2b3034");
      k.bar([0, 5.55, 0], [1.05, 5.75, 0], 0.09, "#33393d");
      k.tube(1.05, 5.48, 0, 0.32, 0.12, 0.26, 8, "#2b3034");
      k.box(1.05, 5.34, 0, 0.3, 0.15, 0.3, "#ffd08a", { mat: MAT.lamp, bare: "" });
    });
  });
  BOARD_SPOTS.forEach(([x, y, turn], i) => {
    kit.obj = BOARD_IDS[i];
    kit.at(x, heightAt(x, y) - 0.3, -y, turn * rad, (k) => {
      for (const s of [-2.4, 2.4]) k.box(s, 0, 0, 0.26, 3.6, 0.26, "#4d5357");
      board(k, `company${i % 3}`, 0, 3.2, { z: 0.2, deep: 0.3, edge: "#30363a" });
      for (const s of [-2, 0, 2]) {
        k.bar([s, 5.95, 0.1], [s, 6.2, 0.9], 0.05, "#30363a");
        k.box(s, 6.08, 0.95, 0.4, 0.1, 0.2, "#fff0cc", { mat: MAT.lamp, bare: "" });
      }
    });
  });
}
export function buildPlaces(kit) {
  const steps = placesOneByOne(kit);
  while (!steps.next().done);
}
/** What the save says about each of them. */
export const placeStates = {
  feet(put) {
    const box = (id, b) => put(id, [b.x, floorOf(b), -b.y]);
    for (const [id, b] of Object.entries(PLACES)) {
      box(PLACE_IDS[id], b);
      box(PLACE_IDS[`${id}:open`], b);
    }
    for (const [id, b] of Object.entries(PROJECTS)) box(PROJECT_IDS[id], b);
    box(PLACE_IDS.villa, VILLA);
    BOARD_SPOTS.forEach(([x, y], i) => put(BOARD_IDS[i], [x, heightAt(x, y), -y]));
    put(PLACE_IDS.party, [0, heightAt(0, 31), -31]);
    const f = PLACES.factory,
      a = f.turn * rad,
      [cx, cz] = [-f.w / 2 + 3.4, -f.d / 2 + 2.6];
    put(PLACE_IDS.stork, [f.x + Math.cos(a) * cx + Math.sin(a) * cz, floorOf(f) + 24.9, -(f.y + Math.sin(a) * cx - Math.cos(a) * cz)]);
    for (const id of ["road", "mosque", "flags", "fountain", "props"]) put(PLACE_IDS[id], [0, 0, 0]);
  },
  each(scene, put) {
    const m = scene.metrics,
      power = 0.4 + m.energy / 100;
    for (const id of Object.keys(PLACES)) {
      const { open, condition } = scene.places[id],
        wear = clamp(open ? 0.72 - condition / 92 : 0.92 - condition / 160);
      let lit = open ? clamp((condition < 22 ? 0.4 : 0.82) * power + 0.1) : 0;
      if (id === "hotel" && open) lit = clamp(0.24 + m.tourism / 95);
      if (id === "factory" && open) lit = clamp(0.3 + m.production / 90);
      put(PLACE_IDS[id], [lit, 1, wear]);
      put(PLACE_IDS[`${id}:open`], [lit, open ? 1 : 0, 0]);
    }
    for (const id of Object.keys(PROJECTS)) put(PROJECT_IDS[id], [0.78, scene.signed.includes(id) ? 1 : 0, 0]);
    put(PLACE_IDS.road, [0, 1, clamp(1.05 - m.road / 78)]);
    put(PLACE_IDS.mosque, [0.9, 1, 0]);
    put(PLACE_IDS.flags, [1, 1, 0]);
    put(PLACE_IDS.fountain, [1, 1, clamp(0.5 - m.water / 120)]);
    put(PLACE_IDS.party, [scene.party ? 1 : 0.55, m.social > 46 || scene.party ? 1 : 0, 0]);
    put(PLACE_IDS.villa, [0.9, m.inequality > 58 ? 1 : 0, 0]);
    put(PLACE_IDS.stork, [0, !scene.places.factory.open && storksHere(scene.month) ? 1 : 0, 0]);
    const many = m.company < 18 ? 0 : Math.min(BOARD_IDS.length, 1 + Math.floor((m.company - 18) / 9));
    BOARD_IDS.forEach((id, i) => put(id, [1, i < many ? 1 : 0, 0]));
    LAMP_IDS.forEach((id, i) => put(id, [chance(i, 541) < 0.12 + m.energy / 78 ? 1 : 0, 1, 0]));
  },
};
export { SQUARE, heater };
