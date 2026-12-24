// Where everything in the village stands. World units are metres: x to the right,
// y away from the viewer, z up. Nothing here knows about the screen, the month or
// the save, and nothing is random between two visits: the same plot always holds
// the same house.

/** A steady number between 0 and 1 for a thing and a question about it. */
export const chance = (a, b = 0) => {
  let t = (Math.imul(a + 1, 374761393) ^ Math.imul(b + 1, 668265263)) >>> 0;
  t = Math.imul(t ^ (t >>> 13), 1274126177) >>> 0;
  return ((t ^ (t >>> 16)) >>> 0) / 4294967296;
};
const clamp01 = (t) => Math.max(0, Math.min(1, t));
const smooth = (t) => {
  const k = clamp01(t);
  return k * k * (3 - 2 * k);
};

/** A curve through the given points, sampled finely enough to draw. */
function curve(points, steps = 7) {
  const at = (i) => points[Math.max(0, Math.min(points.length - 1, i))];
  const out = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      out.push(
        [0, 1].map(
          (n) =>
            0.5 *
            (2 * p1[n] +
              (p2[n] - p0[n]) * t +
              (2 * p0[n] - 5 * p1[n] + 4 * p2[n] - p3[n]) * t * t +
              (3 * p1[n] - p0[n] - 3 * p2[n] + p3[n]) * t * t * t),
        ),
      );
    }
  }
  out.push(at(points.length - 1).slice());
  return out;
}

/* ---- water and ways ---- */
export const STREAM = curve([
  [112, 214],
  [92, 176],
  [80, 146],
  [68, 118],
  [57, 92],
  [47, 66],
  [41, 42],
  [37, 20],
  [35, 0],
  [31, -22],
  [24, -48],
  [14, -76],
]);
const bedAt = (y) => {
  for (let i = 1; i < STREAM.length; i++) {
    const [x1, y1] = STREAM[i - 1],
      [x2, y2] = STREAM[i];
    if (y <= y1 && y >= y2) return x1 + ((x2 - x1) * (y1 - y)) / (y1 - y2 || 1);
  }
  return y > STREAM[0][1] ? STREAM[0][0] : STREAM[STREAM.length - 1][0];
};
const BED = Array.from({ length: 302 }, (_, i) => bedAt(i - 80));
/** Where the stream runs at a given depth. */
export function streamX(y) {
  const t = Math.max(0, Math.min(300, y + 80)),
    i = Math.floor(t);
  return BED[i] + (BED[i + 1] - BED[i]) * (t - i);
}
export const ROADS = [
  {
    id: "main",
    width: 7.4,
    points: curve([
      [-260, -2],
      [-170, -7],
      [-96, -11],
      [-40, -9],
      [10, -7],
      [60, -8],
      [110, -12],
      [180, -8],
      [260, -2],
    ]),
  },
  {
    id: "street",
    width: 5,
    points: curve([
      [-9, -8],
      [-8, 6],
      [-3, 18],
      [0, 30],
    ]),
  },
  {
    id: "upper",
    width: 4.2,
    points: curve([
      [-3, 34],
      [-15, 46],
      [-23, 60],
      [-10, 73],
      [10, 82],
      [16, 97],
      [2, 110],
      [-14, 122],
      [-8, 140],
    ]),
  },
  {
    id: "farms",
    width: 4,
    points: curve([
      [-4, 31],
      [-24, 35],
      [-44, 44],
      [-62, 60],
      [-80, 78],
      [-104, 88],
    ]),
  },
  {
    id: "industry",
    width: 4.6,
    points: curve([
      [4, 31],
      [22, 35],
      [40, 38],
      [56, 41],
      [70, 52],
      [84, 58],
    ]),
  },
  {
    id: "school",
    width: 3.6,
    points: curve([
      [-23, 60],
      [-40, 68],
      [-54, 84],
      [-58, 102],
    ]),
  },
  {
    id: "hill",
    width: 3.4,
    points: curve([
      [10, 82],
      [26, 90],
      [36, 106],
      [30, 124],
    ]),
  },
];
export const SQUARE = { x: 0, y: 31, rx: 13.5, ry: 9.5 };

/* ---- the lie of the land ---- */
/** Height of the ground: a flat valley floor in front, the village climbs the slope. */
export function ground(x, y) {
  const slope = 45 * smooth((y - 16) / 158),
    bowl = 13 * smooth((Math.abs(x - 6) - 58) / 95) * smooth((y - 6) / 130),
    roll = (1.1 * Math.sin(x / 21 + y / 29) + 0.7 * Math.sin(x / 9.7 - y / 15)) * smooth((y - 20) / 60),
    off = x - streamX(y),
    bed = -2.1 * Math.exp(-((off / 5.2) ** 2)) - 1.6 * Math.exp(-((off / 15) ** 2)) * smooth((y - 10) / 80);
  return slope + bowl + roll + bed;
}

/* ---- the thirteen buildings of the game ---- */
/** turn: degrees the front is turned away from the viewer; w, d, h: footprint and wall height. */
export const PLACES = {
  fuel: { x: -41, y: 6, turn: 4, w: 15, d: 9, h: 4.4 },
  bus: { x: 17, y: 4.5, turn: -3, w: 16, d: 7, h: 4.2 },
  cafe: { x: -20, y: 28, turn: 16, w: 10.5, d: 8, h: 4.2 },
  market: { x: 21, y: 29, turn: -13, w: 11, d: 8, h: 4.4 },
  hall: { x: 5, y: 50, turn: -2, w: 13, d: 9, h: 8 },
  pharmacy: { x: -38, y: 32, turn: 13, w: 9, d: 7.5, h: 6.4 },
  clinic: { x: -56, y: 45, turn: 12, w: 14, d: 8, h: 4.6 },
  school: { x: -39, y: 83, turn: 10, w: 20, d: 9, h: 7.4 },
  heritage: { x: 26, y: 57, turn: -8, w: 16, d: 13, h: 5.4 },
  hotel: { x: 37, y: 88, turn: -14, w: 11, d: 9, h: 10 },
  workshop: { x: 57, y: 31, turn: -9, w: 13, d: 9, h: 5 },
  factory: { x: 70, y: 72, turn: -11, w: 25, d: 15, h: 7.5 },
  farms: { x: -68, y: 98, turn: 14, w: 13, d: 9, h: 4.6 },
};
/** What a signed investor builds, and where. */
export const PROJECTS = {
  hotel: { x: 62, y: 128, turn: -10, w: 30, d: 12, h: 19 },
  factory: { x: 92, y: 80, turn: -11, w: 24, d: 14, h: 10 },
  solar: { x: -86, y: 128, turn: 8, w: 40, d: 26, h: 2 },
  logistics: { x: -23.5, y: 4.5, turn: 3, w: 15, d: 8, h: 5.6 },
  hospital: { x: -70, y: 64, turn: 12, w: 20, d: 11, h: 14 },
  mine: { x: 22, y: 182, turn: 0, w: 66, d: 26, h: 0 },
  agriculture: { x: -72, y: 22, turn: 6, w: 34, d: 20, h: 5 },
};
/** The little mosque of the upper quarter. It stands whatever happens to the budget. */
export const MOSQUE = { x: -4, y: 101, turn: 4, w: 11, d: 11, h: 6.4 };
export const PLANE_TREE = { x: -8.5, y: 36.5 };

/* ---- fields ---- */
/** Long strips on both sides of the valley: corner, direction (degrees), length, width of a strip, strips. */
export const FIELDS = [
  { x: -74, y: 9, turn: 172, length: 78, wide: 8.5, strips: 5 },
  { x: -98, y: 58, turn: 168, length: 66, wide: 9, strips: 5 },
  { x: -88, y: 108, turn: 164, length: 58, wide: 9, strips: 4 },
  { x: 76, y: 8, turn: 8, length: 88, wide: 9, strips: 5 },
  { x: 108, y: 96, turn: 12, length: 52, wide: 10, strips: 4 },
  { x: -20, y: -62, turn: 176, length: 120, wide: 9, strips: 4 },
];

/* ---- houses ---- */
export const COHORT_ORDER = [
  "young",
  "retired",
  "families",
  "trades",
  "farmers",
  "workers",
  "newcomers",
  "educated",
];
/** People behind one lit window. */
export const HOUSEHOLD = 12;
/** Quarter centres and how many plots each kind of household can ever fill. */
const QUARTERS = {
  trades: { at: [[-28, 19], [30, 17], [-30, 48], [12, 68]], plots: 10 },
  newcomers: { at: [[-60, 22]], plots: 4 },
  workers: { at: [[74, 50], [58, 54], [84, 100]], plots: 11 },
  farmers: { at: [[-80, 88], [-86, 70], [-70, 114]], plots: 13 },
  educated: { at: [[42, 72], [46, 104]], plots: 5 },
  retired: { at: [[4, 82], [-8, 74], [14, 104], [-10, 118]], plots: 25 },
  families: { at: [[-36, 100], [-30, 118], [-46, 128]], plots: 30 },
  young: { at: [[34, 118], [24, 134], [46, 130]], plots: 15 },
};
const nearRoad = (x, y) => {
  let best = 99;
  for (const road of ROADS)
    for (const [px, py] of road.points)
      best = Math.min(best, Math.hypot(px - x, py - y) - road.width / 2);
  return best;
};
const inBox = (x, y, box, room) => {
  const a = (box.turn * Math.PI) / 180,
    dx = x - box.x,
    dy = y - box.y,
    u = dx * Math.cos(a) + dy * Math.sin(a),
    v = dy * Math.cos(a) - dx * Math.sin(a);
  return Math.abs(u) < box.w / 2 + room && Math.abs(v) < box.d / 2 + room;
};
/** Is this spot in one of the long fields? */
export function inField(x, y, room = 0) {
  return FIELDS.some((f) => {
    const a = (f.turn * Math.PI) / 180,
      side = Math.cos(a) < 0 ? -1 : 1,
      dx = x - f.x,
      dy = y - f.y,
      along = dx * Math.cos(a) + dy * Math.sin(a),
      across = (dy * Math.cos(a) - dx * Math.sin(a)) * side;
    return along > -room && along < f.length + room && across > -room && across < f.wide * f.strips + room;
  });
}
function free(x, y) {
  if (nearRoad(x, y) < 4.4) return false;
  if (Math.abs(x - streamX(y)) < 9) return false;
  if (Math.hypot((x - SQUARE.x) / (SQUARE.rx + 5), (y - SQUARE.y) / (SQUARE.ry + 6)) < 1) return false;
  if (inField(x, y, 4)) return false;
  // The square is seen from the road.
  if (Math.abs(x + 1) < 15 && y > 6 && y < 30) return false;
  for (const box of Object.values(PLACES)) {
    if (inBox(x, y, box, 5.4)) return false;
    // Nothing stands between the viewer and a building of the game.
    if (Math.abs(x - box.x) < box.w / 2 + 4 && y < box.y && y > box.y - 17) return false;
  }
  // The yard in front of the school and the factory stays open.
  if (inBox(x, y, { ...PLACES.school, y: PLACES.school.y - 11, d: 8 }, 3)) return false;
  if (inBox(x, y, { ...PLACES.factory, y: PLACES.factory.y - 13, d: 8 }, 2)) return false;
  if (inBox(x, y, MOSQUE, 5.6)) return false;
  for (const id of ["hotel", "factory", "hospital"])
    if (inBox(x, y, PROJECTS[id], 4.5)) return false;
  return true;
}
function plots() {
  const all = [];
  let row = 0;
  for (let y = 15; y <= 180; y += 11.5, row++)
    for (let x = -92 + (row % 2) * 5.4, col = 0; x <= 98; x += 10.8, col++) {
      const id = row * 40 + col,
        px = x + (chance(id, 1) - 0.5) * 3,
        py = y + (chance(id, 2) - 0.5) * 3.6;
      if (free(px, py)) all.push({ id, x: px, y: py });
    }
  return all;
}

/**
 * Houses by kind of household, the ones nearest to the square first. The last ones in
 * a list are the first to go dark, and new homes are added behind them: a village
 * shrinks towards its middle and grows at its edges.
 */
export const HOUSES = (() => {
  const wishes = [],
    taken = new Set(),
    out = Object.fromEntries(COHORT_ORDER.map((kind) => [kind, []]));
  for (const p of plots())
    for (const [kind, { at }] of Object.entries(QUARTERS))
      wishes.push({ p, kind, far: Math.min(...at.map(([x, y]) => Math.hypot(p.x - x, (p.y - y) * 0.9))) });
  for (const { p, kind } of wishes.sort((a, b) => a.far - b.far)) {
    if (taken.has(p.id) || out[kind].length >= QUARTERS[kind].plots) continue;
    taken.add(p.id);
    out[kind].push({
      ...p,
      kind,
      turn: (chance(p.id, 3) - 0.5) * 44 - p.x * 0.12,
      w: 7.8 + chance(p.id, 4) * 2.2,
      d: 7 + chance(p.id, 5) * 1.4,
    });
  }
  for (const list of Object.values(out)) list.sort((a, b) => Math.hypot(a.x, a.y - 40) - Math.hypot(b.x, b.y - 40));
  return out;
})();
export const PLOTS = plots().length;

/** The middle of the road through the valley, for any x. */
export const mainRoad = (() => {
  const { points } = ROADS[0];
  return (x) => {
    const i = Math.max(1, points.findIndex(([px]) => px >= x)),
      [x1, y1] = points[i - 1],
      [x2, y2] = points[i];
    return y1 + ((y2 - y1) * (x - x1)) / (x2 - x1 || 1);
  };
})();
