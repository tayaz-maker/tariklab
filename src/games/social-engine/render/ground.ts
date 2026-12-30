// What people walk on: the pavement and the tram street, the square's warm stone, the tea garden's brick, the quay, the
// planks of the pier, grass, and the sea. It is painted cell by cell in whole pixels, a block of the map at a time.
import { kayitOf } from "../world/areas/index.ts";
import { ilceOf } from "../world/turkiye.ts";
import { sokakta } from "./doku.ts";
import { hash } from "../core/rng.ts";
import { BUILDINGS, CANAL, H, HERE, PROPS, T, TRAM_XS, W, inMap, tileAt } from "../world/district.ts";
import { CH, CW } from "./buildings.ts";
import { CLEAR, Pix, blend, dk, hex, lt, type Ink } from "./pix.ts";
import { word } from "./font.ts";

/** A painted block of ground is this many cells. */
export const BX = 12,
  BY = 16;

const K = {
  walk: ["#e8cda0", "#dfc292", "#f0d8ae"].map(hex),
  walkJ: hex("#b8956a"),
  road: hex("#6a5f94"),
  roadD: hex("#5a5082"),
  rail: hex("#d8dcf0"),
  kerb: hex("#fff2d0"),
  plaza: ["#ecc286", "#e4b474", "#f3cf98", "#deab6c"].map(hex),
  plazaJ: hex("#bf8a52"),
  rose: ["#3fb0a4", "#f7e6bc", "#e2694a"].map(hex),
  brick: ["#d8704a", "#cc6340", "#e27e56"].map(hex),
  brickJ: hex("#9a4430"),
  quay: ["#a4b8e4", "#98acdb", "#b1c4ec"].map(hex),
  quayJ: hex("#7488bd"),
  cope: hex("#e4ecfb"),
  plank: ["#cf9254", "#c4864a", "#d99e62"].map(hex),
  plankJ: hex("#8a5530"),
  alley: ["#8f80b4", "#8475aa", "#9a8cbe"].map(hex),
  alleyJ: hex("#5f5288"),
  grass: ["#5cc052", "#52b34a", "#68cc5c"].map(hex),
  turf: ["#3fae5a", "#4bbc64"].map(hex),
  bridge: ["#d8c6a0", "#ccb890"].map(hex),
  yard: ["#7fae68", "#76a560"].map(hex),
  snow: hex("#f2f9ff"),
  snowD: hex("#cfe0f8"),
  wall: hex("#6f7fb4"),
};
/** The colours of the ground a quarter may bring along, by name. */
export const TONES: ReadonlySet<string> = new Set(Object.keys(K));
type Tones = Record<string, Ink | Ink[]>;
const DARAMCIK: Tones = { ...K };
/** Daramcık's own stones, and what is laid into them; any other quarter brings its colours along and has no rose round a statue. */
let own = true;
export function groundOf(): void {
  own = !HERE.look;
  Object.assign(K, DARAMCIK, Object.fromEntries(Object.entries(HERE.look?.tones ?? {}).map(([k, v]) => [k, Array.isArray(v) ? v.map(hex) : hex(v)])));
}
let marketName: Pix | null = null;
/** "SELVİLİ PAZARI" twice the size of a sign, for the market's ground. */
function market(): Pix {
  if (marketName) return marketName;
  const s = word("SELVİLİ PAZARI", 1),
    g = new Pix(s.w * 2, s.h * 2);
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (s.at(x >> 1, y >> 1) !== CLEAR) g.p(x, y, 1);
  return (marketName = g);
}
const seaAt = (x: number, y: number): boolean => (inMap(x, y) ? tileAt(x, y) === T.SEA : (HERE.sea && y >= 27 && y < 90) || (x >= CANAL[0] && x < CANAL[1]));
export const isSea = seaAt;

/** The colour of one pixel of stone, wood or grass; (px,py) are pixels of the whole map. */
function dry(px: number, py: number, cx: number, cy: number, t: number, s: readonly number[]): Ink {
  const i = px - cx * CW,
    j = py - cy * CH;
  if (t === T.COBBLE) {
    if (cy === 9 || cy === 12) {
      // the pavements, ten pixels by seven a slab, with a kerb on the road's side
      if (cy === 9 && j >= 12) return j === 12 ? K.kerb : j === 13 ? dk(K.kerb, 1.2) : K.roadD;
      if (cy === 12 && j <= 2) return j === 2 ? K.kerb : j === 1 ? dk(K.kerb, 0.8) : K.roadD;
      const r = Math.floor(j / 7),
        o = (px + (r % 2) * 5) % 10;
      if (j % 7 === 6 || o === 9) return K.walkJ;
      const k = K.walk[Math.floor(hash(Math.floor((px + (r % 2) * 5) / 10), cy * 3 + r, 4) * 3)];
      return j % 7 === 0 || o === 0 ? lt(k, 0.6) : k;
    }
    // the street: dark setts, two rails, and a crossing at every stop
    const y = py - 10 * CH;
    for (const X of TRAM_XS) if (Math.abs(px - X * CW) < 26 && y > 2 && y < 27 && Math.floor((px - X * CW + 60) / 5) % 2) return blend(K.road, hex("#ffffff"), 0.72);
    if ((y === 8 || y === 21) && TRAM_XS.length) return K.rail;
    if ((y === 9 || y === 22) && TRAM_XS.length) return dk(K.roadD, 1.6);
    const r = Math.floor(y / 5),
      o = (px + (r % 2) * 4) % 8;
    if (y % 5 === 4 || o === 7) return K.roadD;
    return hash(Math.floor((px + (r % 2) * 4) / 8), r, 6) > 0.7 ? lt(K.road, 0.5) : K.road;
  }
  if (t === T.PLAZA) {
    if (own && cx >= 9 && cx < 16 && cy >= 13 && cy < 23) {
      // the tea garden's brick, with a border
      const e = (cx === 9 && i < 2) || (cx === 15 && i > 17) || (cy === 13 && j < 2) || (cy === 22 && j > 12);
      if (e) return K.kerb;
      const r = Math.floor(j / 5),
        o = (px + (r % 2) * 5) % 10;
      if (j % 5 === 4 || o === 9) return K.brickJ;
      const k = K.brick[Math.floor(hash(Math.floor((px + (r % 2) * 5) / 10), cy * 3 + r, 5) * 3)];
      return j % 5 === 0 ? lt(k, 0.5) : k;
    }
    // another quarter's own: pebbles in black and white round whatever stands in the middle of its square
    const mozaik = HERE.look?.mozaik;
    if (mozaik) {
      const mx = px - mozaik[0] * CW,
        my = (py - mozaik[1] * CH) / 0.75,
        r = Math.hypot(mx, my) / CW;
      if (r < mozaik[2]) {
        // rings through rings: six circles stand round the seventh
        const reach = mozaik[2] * 0.5;
        let edge = Math.abs(r - mozaik[2] + 0.16) < 0.16;
        const desen = mozaik[3] ?? "halka", a = Math.atan2(my, mx), ux = mx / CW, uy = my / CW;
        if (desen === "yildiz") {
          // two squares, one turned upon the other, and a smaller pair within
          const sq = (k: number): number => Math.min(Math.abs(Math.max(Math.abs(ux), Math.abs(uy)) - k), Math.abs(Math.max(Math.abs(ux + uy), Math.abs(ux - uy)) * Math.SQRT1_2 - k));
          edge ||= sq(mozaik[2] * 0.66) < 0.13 || sq(mozaik[2] * 0.36) < 0.11 || (r > mozaik[2] * 0.72 && Math.abs(Math.sin(a * 8)) < 0.1);
        } else if (desen === "isin") edge ||= Math.abs(r - mozaik[2] * 0.3) < 0.13 || (r > mozaik[2] * 0.3 && Math.abs(Math.sin(a * 6 + (r > mozaik[2] * 0.68 ? Math.PI / 2 : 0))) < 0.14) || Math.abs(r - mozaik[2] * 0.68) < 0.1;
        else if (desen === "dalga") edge ||= Math.abs(((uy * 1.6 + Math.sin(ux * 2.1) * 0.55 + 90) % 1.4) - 0.7) < 0.24;
        else if (desen === "kilim") edge ||= Math.abs(((Math.abs(ux) + Math.abs(uy) * 1.2) % 1.5) - 0.75) < 0.15 || (Math.abs(uy) < 0.1 && r > 0.8);
        else {
          edge ||= Math.abs(r - reach * 0.55) < 0.12;
          for (let q = 0; q < 6; q++) edge ||= Math.abs(Math.hypot(mx / CW - Math.cos(q * 1.0472) * reach, my / CW - Math.sin(q * 1.0472) * reach) - reach * 0.92) < 0.13;
        }
        const n = hash(px >> 1, py >> 1, 23);
        if (edge) return n > 0.7 ? hex("#5a5670") : hex("#4a465e");
        return n > 0.82 ? hex("#efe8e4") : n < 0.2 ? hex("#c4bac4") : hex("#dcd3d8");
      }
    }
    // a rose in stone round the statue
    const dx = px - 25 * CW,
      dy = (py - 18 * CH) / 0.75,
      d = Math.sqrt(dx * dx + dy * dy);
    if (own && cx < 45 && d < 92) {
      const ring = Math.floor(d / 11.5);
      if (d % 11.5 < 1.2) return K.plazaJ;
      const a = Math.floor(((Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2)) * 24);
      if (ring === 7) return K.rose[0];
      if (ring === 5) return a % 2 ? K.rose[2] : K.rose[1];
      if (ring === 3) return a % 3 ? K.rose[1] : K.rose[0];
      return hash(ring, a, 9) > 0.5 ? K.plaza[0] : K.plaza[2];
    }
    // Selvili's market ground: the lanes are laid in colour, and its name is set in the stone
    if (own && cx >= 86 && cx < 104 && cy >= 14 && cy < 22) {
      const u = px - 86 * CW,
        v = py - 14 * CH,
        W2 = 18 * CW,
        H2 = 8 * CH;
      if (u < 3 || v < 3 || u >= W2 - 3 || v >= H2 - 3) return K.rose[0];
      if (u < 6 || v < 6 || u >= W2 - 6 || v >= H2 - 6) return K.rose[1];
      const word = market();
      const wx = u - ((W2 - word.w) >> 1),
        wv = v - 53;
      if (word.at(wx, wv) >= 0) return K.rose[2];
      const lane = Math.floor(v / 15) % 4,
        o = (px + (lane % 2) * 10) % 20;
      if (v % 15 === 0 || o === 19) return K.plazaJ;
      const k2 = lane === 0 ? K.rose[1] : (Math.floor((px + (lane % 2) * 10) / 20) + lane) % 2 ? K.plaza[1] : K.plaza[2];
      return v % 15 === 1 ? lt(k2, 0.5) : k2;
    }
    // Amcıklı Yokuşu: setts and long steps, up from the quay to the street
    if (own && cx >= 118 && cy < 24) {
      const step = py % 10,
        o = (px + (Math.floor(py / 5) % 2) * 3) % 7;
      if (step === 9) return dk(K.plazaJ, 1);
      if (step === 8) return dk(K.alleyJ, 0.6);
      if (step === 0) return lt(K.quay[0], 1.4);
      return py % 5 === 4 || o === 6 ? K.alleyJ : K.alley[Math.floor(hash(Math.floor((px + (Math.floor(py / 5) % 2) * 3) / 7), Math.floor(py / 5), 45) * 3)];
    }
    const r = Math.floor(py / 7.5),
      wide = 20,
      o = (px + (r % 2) * 10) % wide,
      jj = Math.floor(py % 7.5);
    if (jj === 0 || o === wide - 1) return K.plazaJ;
    const n = hash(Math.floor((px + (r % 2) * 10) / wide), r, 8),
      k = K.plaza[Math.floor(n * 4)];
    if (n > 0.965) return K.rose[1];
    return jj === 1 || o === 0 ? lt(k, 0.55) : hash(px, py, 3) > 0.985 ? dk(k, 0.5) : k;
  }
  if (t === T.QUAY) {
    const south = cy === 26 && HERE.sea;
    if (south && j >= 10) return j === 14 ? dk(K.cope, 1.6) : j === 10 ? dk(K.cope, 1) : (px % 24 === 23 ? dk(K.cope, 1) : K.cope);
    if (cx === CANAL[0] - 1 && i >= 15) return i === 19 ? dk(K.cope, 1.6) : i === 15 ? dk(K.cope, 1) : (py % 24 === 23 ? dk(K.cope, 1) : K.cope);
    if (cx === CANAL[1] && i <= 4) return i === 0 ? dk(K.cope, 1.6) : i === 4 ? dk(K.cope, 1) : (py % 24 === 23 ? dk(K.cope, 1) : K.cope);
    const r = Math.floor(j / 7.5),
      o = (px + ((cy * 2 + r) % 2) * 12) % 24;
    if (j === 0 || j === 7 || o === 23) return K.quayJ;
    const k = K.quay[Math.floor(hash(Math.floor((px + ((cy * 2 + r) % 2) * 12) / 24), cy * 2 + r, 12) * 3)];
    return j === 1 || j === 8 || o === 0 ? lt(k, 0.6) : k;
  }
  if (own && t === T.PIER && cx > 48 && (px < 98 * CW + 3 || px >= 100 * CW - 3)) return px === 98 * CW || px === 100 * CW - 1 ? dk(K.plankJ) : K.cope;
  if (t === T.PIER && HERE.look?.tasIskele) {
    // cut stone, with a kerb on both sides and at its end
    if ((tileAt(cx - 1, cy) !== T.PIER && i < 4) || (tileAt(cx + 1, cy) !== T.PIER && i > 15)) return i === 0 || i === 19 ? dk(K.cope, 1.6) : py % 24 === 23 || i === 3 || i === 16 ? dk(K.cope, 1) : K.cope;
    const end = tileAt(cx, cy + 1) !== T.PIER;
    if (end && j >= 11) return j === 14 ? dk(K.cope, 1.6) : j === 11 ? dk(K.cope, 1) : px % 24 === 23 ? dk(K.cope, 1) : K.cope;
    const r = Math.floor(py / 8),
      o = (px + (r % 2) * 9) % 18;
    if (py % 8 === 7 || o === 17) return K.quayJ;
    const k = K.quay[Math.floor(hash(Math.floor((px + (r % 2) * 9) / 18), r, 12) * 3)];
    return py % 8 === 0 || o === 0 ? lt(k, 0.6) : k;
  }
  if (t === T.PIER) {
    if ((own ? cx === 23 : tileAt(cx - 1, cy) !== T.PIER) && i < 3) return i === 0 ? dk(K.plankJ) : K.cope;
    if ((own ? cx === 26 : tileAt(cx + 1, cy) !== T.PIER) && i > 16) return i === 19 ? dk(K.plankJ) : K.cope;
    const r = Math.floor(py / 5);
    if (py % 5 === 4) return K.plankJ;
    if ((px + r * 17) % 40 === 0) return K.plankJ;
    const k = K.plank[Math.floor(hash(Math.floor((px + r * 17) / 40), r, 13) * 3)];
    return py % 5 === 0 ? lt(k, 0.7) : k;
  }
  if (own && t === T.BRIDGE && cy >= 27) {
    // stones laid in the sea, long ago and by somebody in a hurry
    const r = Math.floor(py / 8),
      o = (px + (r % 2) * 7) % 14;
    if (px === 113 * CW || px === 115 * CW - 1) return dk(K.bridge[1], 2);
    if (py % 8 === 7 || o === 13) return dk(K.bridge[1], 1.5);
    const k = K.bridge[hash(Math.floor((px + (r % 2) * 7) / 14), r, 43) > 0.5 ? 0 : 1];
    return py % 8 === 0 || o === 0 ? lt(k, 0.7) : hash(px, py, 44) > 0.96 ? hex("#6f9a6a") : k;
  }
  if (t === T.BRIDGE) {
    const top = cy < 20 ? 10 : 25,
      end = cy < 20 ? 12 : 26,
      y = py - top * CH,
      h = (end - top) * CH;
    if (y < 4 || y >= h - 4) return y === 0 || y === h - 1 ? dk(K.bridge[1], 2) : px % 16 < 2 ? dk(K.bridge[1]) : K.cope;
    if (cy < 20 && (y === 8 || y === 21) && TRAM_XS.length) return K.rail;
    const k = K.bridge[(Math.floor(px / 10) + Math.floor(py / 8)) % 2];
    return px % 10 === 9 || py % 8 === 7 ? dk(k, 1.2) : k;
  }
  if (t === T.ALLEY) {
    const r = Math.floor(py / 5),
      o = (px + (r % 2) * 3) % 7;
    if (py % 5 === 4 || o === 6) return K.alleyJ;
    return K.alley[Math.floor(hash(Math.floor((px + (r % 2) * 3) / 7), r, 14) * 3)];
  }
  if (t === T.GRASS) {
    if (own && cx >= 106 && cx < 118) {
      // the pitch: mown stripes and white lines
      const k = K.turf[Math.floor(px / 30) % 2],
        x = px - 107 * CW,
        y = py - 15 * CH,
        w = 10 * CW,
        h = 6 * CH;
      if (x >= 0 && y >= 0 && x <= w && y <= h) {
        const c0 = Math.hypot(x - w / 2, (y - h / 2) / 0.75);
        if (x < 2 || y < 2 || x > w - 2 || y > h - 2 || Math.abs(x - w / 2) < 1 || Math.abs(c0 - 26) < 1.1) return hex("#f4fff4");
        if ((x < 34 || x > w - 34) && Math.abs(y - h / 2) < 24 && (Math.abs(Math.abs(y - h / 2) - 23) < 1 || Math.abs(x - 33) < 1 || Math.abs(x - w + 33) < 1)) return hex("#f4fff4");
      }
      return hash(px, py, 15) > 0.93 ? lt(k, 0.7) : k;
    }
    // the park: a path winds through the grass
    const path = Math.abs(py - (18.6 * CH + Math.sin(px / 46) * 20)) < 9 && own && cx >= 60 && cx < 71;
    if (path) {
      const k = hash(px >> 1, py >> 1, 16);
      return k > 0.85 ? hex("#f6deb0") : k < 0.12 ? hex("#c99a62") : hex("#e6c088");
    }
    const n = hash(px >> 2, py >> 1, 17),
      k = K.grass[Math.floor(hash(px >> 3, py >> 2, 18) * 3)],
      q = s[1] > 0.4 ? blend(k, hex("#c9b84a"), s[1] * 0.45) : k;
    if (n > 0.93) return dk(q, 0.7);
    if (n < 0.05) return lt(q, 0.8);
    const f = hash(px >> 1, py >> 1, 19);
    if (f > 0.993 && s[3] < 0.3 && s[1] < 0.5) return [hex("#ffffff"), hex("#ffd23f"), hex("#ff8fc0"), hex("#c79bff")][Math.floor(hash(px >> 1, py >> 1, 20) * 4)];
    return q;
  }
  // built-up land nobody walks on
  const k = K.yard[(((Math.floor(px / 14) + Math.floor(py / 14)) % 2) + 2) % 2];
  return hash(px >> 1, py >> 1, 21) > 0.94 ? dk(k, 0.7) : k;
}

/** What lies round the foot of a landmark, which does not fill its plot as a house does: the square it stands on, or a garden. */
function plot(cx: number, cy: number): number {
  const b = HERE.look && BUILDINGS.find((q) => cx >= q.x0 && cx < q.x1 && cy >= q.y0 && cy < q.y1 && HERE.look!.houses[q.id]?.anit);
  if (!b) return T.SOLID;
  const front = tileAt((b.x0 + b.x1) >> 1, b.y1);
  return front === T.PLAZA || front === T.QUAY ? T.PLAZA : T.GRASS;
}

/** Past both ends of the map, and in the two cells before them, a street or a quay goes on as it was. */
function onward(cx: number, cy: number): number {
  const t = cy >= 0 && cy < H ? tileAt(cx < 2 ? 2 : W - 3, cy) : T.SOLID;
  return t === T.COBBLE || t === T.QUAY || ((t === T.PLAZA || t === T.GRASS) && (cy === 13 || cy > 19)) ? t : T.SOLID;
}

/** Paint the block whose first cell is (gx·BX, gy·BY). */
export function paintBlock(gx: number, gy: number, s: readonly number[]): HTMLCanvasElement {
  const g = new Pix(BX * CW, BY * CH),
    ox = gx * BX * CW,
    oy = gy * BY * CH,
    snow = s[3];
  for (let v = 0; v < BY; v++)
    for (let u = 0; u < BX; u++) {
      const cx = gx * BX + u,
        cy = gy * BY + v;
      if (seaAt(cx, cy)) continue;
      const here = inMap(cx, cy) ? tileAt(cx, cy) : T.SOLID,
        t = here === T.SOLID && HERE.look ? (sokakta(cx, cy) ? T.COBBLE : cx < 2 || cx >= W - 2 ? onward(cx, cy) : plot(cx, cy)) : here,
        road = t === T.COBBLE && (cy === 10 || cy === 11);
      const patch = hash(cx, cy, 106);
      for (let j = 0; j < CH; j++)
        for (let i = 0; i < CW; i++) {
          const px = ox + u * CW + i,
            py = oy + v * CH + j;
          let k = dry(px, py, cx, cy, t, s);
          if (snow > 0.05 && t !== T.FLOOR) {
            // The tram clears the rails and a little of the paving shows through in the busy square.
            const y = py - 10 * CH,
              track = road && (y === 8 || y === 9 || y === 21 || y === 22),
              rose = t === T.PLAZA && K.rose.includes(k),
              lies = hash(px >> 3, py >> 2, 22) * 0.55 + hash(px >> 1, py >> 1, 23) * 0.45;
            // Two tyre ruts and broken ridges of ploughed snow, not a white road with a random scatter of holes.
            const rut = road && j > 3 && j < 9;
            if (!track && lies < snow * (road ? rut ? 0.17 : j < 2 || j > 12 ? 0.82 : 0.53 : rose ? 0.5 : 0.93)) k = hash(px >> 1, py, 24) > 0.88 ? K.snowD : K.snow;
            else if (road || rose) k = blend(k, K.snowD, snow * (rose ? 0.42 : 0.25));
          }
          g.p(u * CW + i, v * CH + j, k);
        }
      // Grates sit against the kerb. A few repairs and scraps are set once in the pavement.
      if (snow > 0.55 || !inMap(cx, cy)) continue;
      const x = u * CW + 10, y = v * CH + 7;
      if (road && (cx + cy * 4) % 11 === 2 && !TRAM_XS.some((stop) => Math.abs(stop - cx) < 2)) {
        const edge = y + (cy === 10 ? -4 : 4);
        g.r(x - 6, edge - 2, 12, 5, K.roadD).r(x - 5, edge - 2, 10, 1, lt(K.road));
        for (let n = -4; n < 5; n += 2) g.r(x + n, edge - 1, 1, 3, dk(K.roadD, 2));
      } else if (t === T.COBBLE && !road && patch < 0.058) {
        g.l(x - 4, y - 3, x, y, K.walkJ).l(x, y, x - 1, y + 2, K.walkJ).l(x, y, x + 4, y - 2, K.walkJ);
      } else if ((t === T.QUAY || t === T.ALLEY) && patch < 0.06) {
        g.r(x - 1, y + 3, 4, 1, K.quayJ).r(x - 1, y + 2, 3, 1, 0xf7e5bf).p(x + 2, y + 2, 0xa65a37);
      }
    }
  // fallen petals and leaves lie round the trees
  const litter = s[0] > 0.3 ? ["#ff8fc0", "#ffd0e4", "#ff6fae"] : s[1] > 0.3 ? ["#e8862a", "#ffc03f", "#c9502a"] : null;
  if (litter && snow < 0.3)
    for (let p = 0; p < PROPS.length; p++) {
      const q = PROPS[p];
      if (q.k !== "tree") continue;
      const X = q.x * CW + 10 - ox,
        Y = q.y * CH + 12 - oy;
      if (X < -40 || Y < -30 || X > g.w + 40 || Y > g.h + 30) continue;
      for (let i = 0; i < 34; i++) {
        const a = hash(i, p, 30) * 6.283,
          r = 8 + hash(i, p, 31) * 26,
          x = Math.round(X + Math.cos(a) * r),
          y = Math.round(Y + Math.sin(a) * r * 0.62);
        if (g.at(x, y) < 0) continue;
        const ink = hex(litter[i % 3]);
        g.r(x, y, 2, 1, ink);
        if (i % 4 === 0) g.r(x + 1, y - 1, 2, 1, lt(ink, 0.8)).p(x - 1, y + 1, dk(ink, 0.8));
      }
    }
  // a ring of earth where each tree stands
  for (const q of PROPS) {
    if (q.k !== "tree") continue;
    const X = q.x * CW + 10 - ox,
      Y = q.y * CH + 11 - oy;
    if (X < -14 || Y < -10 || X > g.w + 14 || Y > g.h + 10 || (q.y >= 13 && q.x >= 60 && q.x < 71)) continue;
    g.e(X, Y, 11, 6.5, snow > 0.5 ? K.snowD : hex("#a8693c")).e(X, Y, 9, 5, snow > 0.5 ? K.snow : hex("#7d4a2c"));
  }
  return g.canvas();
}

// ---- water -------------------------------------------------------------------------------------
// A short chop on the strait, long swells on the gulf, a slow green lake
// and a silt-coloured river. Only the frame on screen needs to exist.
export const WAVE = 160;
const WATER = {
  istanbul: [0x1663ae, 0x154985, 0x298ad0, 0x80e7ff, 14, 2],
  izmir: [0x168daa, 0x146e97, 0x22b5bd, 0xb0fff2, 29, 1],
  ankara: [0x377f84, 0x24596a, 0x52a296, 0xb6e4bc, 9, 0],
  varsova: [0x496e94, 0x2c527c, 0x638fa6, 0xbcd4db, 24, -1],
};
export function waterOf(id: string): keyof typeof WATER {
  const il = ilceOf(kayitOf(id)?.ilce ?? "")?.il;
  return il === "varsova" || il === "ankara" || il === "izmir" ? il : "istanbul";
}

export function ripples(place: keyof typeof WATER, frame: number): Pix {
  const [base, deep, crest, foam, length, flow] = WATER[place],
    g = new Pix(WAVE, WAVE, base);
  for (let i = 0; i < 300; i++) {
    const phase = (frame + Math.floor(hash(i, 1, 21) * 8)) % 8,
      // Crests drift with the current and die away before starting again.
      size = Math.min(phase, 8 - phase),
      span = Math.round((length + 8) * (0.26 + hash(i, 3, 16)) * size / 4),
      x = Math.floor(hash(i, 3, 40) * WAVE) + phase * flow,
      y = Math.floor(hash(i, 2, 40) * WAVE),
      light = i % 3 === 1;
    for (let j = 0; j < span; j++) {
      const u = (x + j + WAVE) % WAVE, v = (y + (j < span / 4 || j > span * 0.8 ? 1 : 0)) % WAVE;
      g.p(u, v, light ? crest : deep);
      if (!light && j > 3 && j < span - 4) g.p(u, (v + 1) % WAVE, deep);
      if (light && size > 1 && j > span / 3 && j < span * 0.55) g.p(u, v, foam);
    }
    if (!flow && !(i % 19) && size) {
      const r = size * 2;
      g.r(x - r, y + 2, r, 1, crest).r(x - 3, y + 3, 6, 1, crest).r(x + 1, y + 1, r, 1, foam);
    }
  }
  return g;
}

const water = new Map<string, HTMLCanvasElement>();
export function sea(frame: number): HTMLCanvasElement {
  const place = waterOf(HERE.id), key = place + (frame % 8);
  let cv = water.get(key);
  if (!cv) water.set(key, (cv = ripples(place, frame % 8).canvas()));
  return cv;
}

/** The face of the quay wall above the water, `len` cells of it along the south shore. */
export function quayWall(): HTMLCanvasElement {
  if (!wallCv) {
    const g = new Pix(48, 11);
    for (let y = 0; y < 11; y++)
      for (let x = 0; x < 48; x++) {
        const r = Math.floor(y / 4),
          o = (x + (r % 2) * 8) % 16;
        g.p(x, y, y % 4 === 3 || o === 15 ? dk(K.wall, 1.4) : y > 7 ? blend(K.wall, hex("#2f7f6a"), 0.45) : r === 0 ? lt(K.wall, 0.4) : K.wall);
      }
    wallCv = g.canvas();
  }
  return wallCv;
}
let wallCv: HTMLCanvasElement | null = null;
export const spanX: [number, number] = [-40, W + 40];
export const spanY: [number, number] = [-24, H];
