// Ground footprints of the block models in render/wheels.ts, before the screen's vertical foreshortening.
import { minuteOf } from "../../core/time.ts";
import type { Npc, World } from "../../core/types.ts";
import { FIRST, HERE, T, isOpen, roomAt, tileAt } from "../../world/district.ts";
import { SHOWN } from "../../world/street/garage.ts";
import { gorusNow } from "../crime/gorus.ts";
import { olayDef } from "../people/olay.ts";
import { standingMopeds } from "./dama.ts";
import { meetNow } from "./garage.ts";
import { akis } from "./akis.ts";
import { busOnRoad } from "./otobus.ts";

export type Vehicle = { k: string; x: number; y: number; a: number; cond?: number; v?: number };
type Shape = { length: number; width: number; two: boolean };
// Half dimensions in tiles. One tile spans twenty blocks in either direction.
const scooter = { length: 16 / 20, width: 5.5 / 20, two: true },
  motor = { ...scooter, length: 18 / 20 },
  car = { length: 24 / 20, width: 11.5 / 20, two: false },
  van = { ...car, length: 27 / 20 },
  sizes: Record<string, Shape> = { scooter, motor, bisiklet: { ...scooter, width: 0.23 }, kareli: scooter, araba: car, taksi: car, ekip: car, panelvan: van, ambulans: van, itfaiye: van, fayton: car, elektrikli: car, otobus: { ...car, length: 3, width: 0.65 } };
const EPS = 1e-8;
type Box = Shape & { u: number; v: number; rx: number; ry: number };
/** Local axes and the enclosing rectangle. The precise test below still uses the original axes. */
function box(k: string, a: number): Box {
  const u = Math.cos(a), v = Math.sin(a), s = sizes[k] ?? car;
  return { ...s, u, v, rx: Math.abs(u) * s.length + Math.abs(v) * s.width, ry: Math.abs(v) * s.length + Math.abs(u) * s.width };
}

/** A parked vehicle must leave the whole track clear, even if it stops at an angle. */
export function blocksTracks(k: string, y: number, a: number): boolean {
  return (HERE.id === FIRST || !!HERE.hat) && Math.abs(y - 10.85) < 0.5 + box(k, a).ry;
}

/** Overlap on all four separating axes. Exactly touching leaves room to slide alongside. */
function depth(b: Box, q: Box, dx: number, dy: number): number {
  if (Math.abs(dx) > b.rx + q.rx || Math.abs(dy) > b.ry + q.ry) return 0;
  const cos = Math.abs(b.u * q.u + b.v * q.v), sin = Math.abs(b.u * q.v - b.v * q.u);
  return Math.min(
    b.length + cos * q.length + sin * q.width - Math.abs(dx * b.u + dy * b.v),
    b.width + sin * q.length + cos * q.width - Math.abs(dx * b.v - dy * b.u),
    q.length + cos * b.length + sin * b.width - Math.abs(dx * q.u + dy * q.v),
    q.width + sin * b.length + cos * b.width - Math.abs(dx * q.v - dy * q.u),
  );
}
export function touching(c: Vehicle, q: Vehicle, margin = 0): boolean {
  const b = box(c.k, c.a);
  b.length += margin;
  b.width += margin;
  const r = margin * (Math.abs(b.u) + Math.abs(b.v));
  b.rx += r;
  b.ry += r;
  return depth(b, box(q.k, q.a), q.x - c.x, q.y - c.y) > EPS;
}

/** Every obstructed cell in the enclosing rectangle, including one buried between the corners. */
function wall(b: Box, x: number, y: number): number {
  const r = 0.5 * (Math.abs(b.u) + Math.abs(b.v));
  let worst = 0;
  for (let j = Math.floor(y - b.ry); j < y + b.ry; j++) for (let i = Math.floor(x - b.rx); i < x + b.rx; i++) {
    const t = tileAt(i, j);
    if (isOpen(i, j) && roomAt(i, j) === 0 && t !== T.PIER && t !== T.FLOOR && (b.two || t === T.COBBLE || t === T.QUAY || t === T.BRIDGE || t === T.ALLEY)) continue;
    const dx = i + 0.5 - x, dy = j + 0.5 - y;
    worst = Math.max(worst, Math.min(b.rx + 0.5 - Math.abs(dx), b.ry + 0.5 - Math.abs(dy),
      b.length + r - Math.abs(dx * b.u + dy * b.v), b.width + r - Math.abs(dx * b.v - dy * b.u)));
  }
  return worst;
}

type Araba = { k: string; x: number; y: number; a: number; col: number };
/** What there is on wheels: whoever has quarrelled over a scratch, whoever cannot start, whoever has just been married; and what has been called. */
export function olayAraclar(w: World): Araba[] {
  const o = w.olay,
    q = o && olayDef(o.id),
    out: Araba[] = [];
  if (!o || !q) return out;
  const e = q.esya ?? [];
  if (e.includes("iki")) out.push({ k: "araba", x: o.x - 1.5, y: o.y + 0.95, a: 0, col: 3 }, { k: "araba", x: o.x + 1.5, y: o.y + 1.02, a: Math.PI, col: 2 });
  if (e.includes("araba")) out.push({ k: "araba", x: o.x, y: o.y + 0.35, a: 0, col: 0 });
  if (e.includes("gelin") && o.st !== "son") out.push({ k: "araba", x: o.x + 0.9, y: o.y + 0.35, a: Math.PI, col: 4 });
  if (o.arac && o.until - minuteOf(w) >= 3) {
    const low = o.y < 13 ? 12.15 : o.y + 1.1,
      side = [3.3, -3.3, 4.6, -4.6].find((d) => [-1.2, 0, 1.2].every((u) => isOpen(Math.floor(o.x + d + u), Math.floor(low)))) ?? 3.3;
    out.push({ k: o.arac === "polis" ? "ekip" : o.arac, x: o.x + side, y: low, a: side > 0 ? Math.PI : 0, col: o.arac === "itfaiye" ? 2 : 0 });
  }
  return out;
}

/** The same standing cars, in the same order, as the street being drawn. */
function scenery(w: World, m: number): Vehicle[] {
  if (HERE.look) return HERE.look.araclar ?? [];
  const out: Vehicle[] = [];
  for (const q of standingMopeds(w)) if (q.var) out.push({ k: "kareli", x: q.x, y: q.y, a: q.a });
  if (w.olay) out.push(...olayAraclar(w));
  if (gorusNow(w, m)) out.push({ k: "panelvan", x: 27.9, y: 12.5, a: 0 });
  if (meetNow(m)) out.push(...SHOWN);
  return out;
}

/** A courier can wait, then continue down the same path. Leave an old overlap in the outward direction. */
export function courierWaits(w: World, n: Npc, x: number, y: number, a: number): boolean {
  const bike = { k: "scooter", x, y, a };
  const stops = (c: Vehicle): boolean => Math.abs(x - c.x) < 3 && Math.abs(y - c.y) < 3 && touching(bike, c)
    && (Math.hypot(x - c.x, y - c.y) < Math.hypot(n.x - c.x, n.y - c.y) || !touching({ k: bike.k, x: n.x, y: n.y, a: Math.atan2(n.fy, n.fx) }, c));
  const taxi = w.taksi;
  return w.player.cars.some((c) => !c.towed && stops(c)) || !!(taxi && (taxi.st !== "yolda" || minuteOf(w) >= taxi.m) && stops(taxi.c))
    || !!w.chase?.units.some((q) => q.k === "ekip" && stops(q));
}

/** A courier on their round is where the rider is now, not where the machine was last parked. */
function streetVehicles(w: World, c: Vehicle, reach: number): Vehicle[] {
  const list: Vehicle[] = [], m = minuteOf(w);
  const add = (q: Vehicle): void => {
    if (q !== c && Math.abs(q.x - c.x) <= reach && Math.abs(q.y - c.y) <= reach) list.push(q);
  };
  for (const q of w.player.cars) if (!q.towed) add(q);
  for (const q of w.street) {
    if (q.towed || q === c) continue;
    const n = q.from && q.how === "other" && w.npcs.find((r) => r.id === q.from);
    if (!n || !n.rides) add(q);
    else if (!n.hidden) add({ k: q.k, x: n.x, y: n.y, a: Math.atan2(n.fy, n.fx) });
  }
  const t = w.taksi;
  if (t && (t.st !== "yolda" || m >= t.m)) add(t.c);
  if (w.chase) for (const u of w.chase.units) if (u.k === "ekip") add(u);
  for (const q of scenery(w, m)) add(q);
  return list;
}

/** Keep the timetable's longitudinal position. Ease sideways before the head of the bus reaches an
 * occupied bay and leave room until its tail has passed. No delay or change to a passenger's fare. */
export function busLane(w: World, x: number, y: number, speed: number, upper: boolean): number {
  const shape = sizes.otobus, ranges: [number, number, number][] = [];
  for (const q of streetVehicles(w, { k: "otobus", x, y, a: 0 }, 9)) {
    const b = box(q.k, q.a), gap = Math.abs(q.x - x) - b.rx - shape.length;
    if (gap >= 4) continue;
    // A driver approaching from behind must brake. Keep lateral clearance for a rider
    // already alongside, even as the bus slows below their speed and opens its doors.
    if (gap >= 0 && q.v && (!speed || (q.x < x && q.v * Math.cos(q.a) > speed))) continue;
    const t = 1 - Math.max(0, gap) / 4, blend = t * t * (3 - 2 * t),
      r = b.ry + shape.width + 0.04, lo = q.y - r, hi = q.y + r,
      start = Math.max(lo, Math.min(hi, y));
    ranges.push([start + (lo - start) * blend, start + (hi - start) * blend, lo]);
  }
  let north = y, south = y, room = true;
  ranges.sort((a, b) => a[0] - b[0]);
  for (const [lo, hi] of ranges) if (lo < south && south < hi) south = hi;
  for (let i = ranges.length - 1; i >= 0; i--) {
    const [lo, hi, edge] = ranges[i];
    if (lo < north && north < hi) {
      north = lo;
      // Choose the side with enough room at full overlap, before the first steering correction.
      if (edge < (upper ? 9.65 : 12)) room = false;
    }
  }
  return room ? north : south;
}

export function roadside(w: World, c: Vehicle, reach: number): Vehicle[] {
  const list = streetVehicles(w, c, reach), bus = busOnRoad(w);
  if (bus && Math.abs(bus.x - c.x) <= reach + 2 && Math.abs(bus.y - c.y) <= reach + 2) list.push(bus);
  return list;
}

export function trafficNear(w: World, c: Vehicle, reach = 4): Vehicle[] {
  const list = roadside(w, c, reach);
  for (const q of akis(w)) if (q !== c && Math.abs(q.x - c.x) <= reach && Math.abs(q.y - c.y) <= reach) list.push(q);
  return list;
}

/** One probe shared by all short steps of a move. An old save may begin embedded. In that case a move
 * may reduce an existing overlap, never go deeper or introduce an overlap with a different vehicle. */
export function probe(c: Vehicle, others: Vehicle[], escape = true) {
  const start = box(c.k, c.a), around = others.map((q) => ({ q, b: box(q.k, q.a) }));
  return (x: number, y: number, a = c.a): Vehicle | "wall" | null => {
    const b = a === c.a ? start : box(c.k, a),
      into = wall(b, x, y);
    if (into > EPS && (!escape || into > wall(start, c.x, c.y) + EPS)) return "wall";
    for (const { q, b: other } of around) {
      const d = depth(b, other, x - q.x, y - q.y);
      if (d <= EPS) continue;
      const was = escape ? depth(start, other, c.x - q.x, c.y - q.y) : 0;
      if (d > was + EPS || (d >= was - EPS && (x - q.x) ** 2 + (y - q.y) ** 2 < (c.x - q.x) ** 2 + (c.y - q.y) ** 2 - EPS)) return q;
    }
    return null;
  };
}

/** Sweep the corners too; a short turn between two clear bearings can still catch a bumper. */
export function canTurn(w: World, c: Vehicle, a: number): boolean {
  if (a === c.a) return true;
  const da = Math.atan2(Math.sin(a - c.a), Math.cos(a - c.a)), steps = Math.ceil(Math.abs(da) / 0.1),
    blocked = probe(c, trafficNear(w, c));
  for (let i = 1; i <= steps; i++) if (blocked(c.x, c.y, c.a + da * i / steps)) return false;
  return true;
}
