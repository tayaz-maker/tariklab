// Local traffic is a view of the street clock. Only the short delays for people, trams and one another
// live between frames. Neither the cars nor those delays belong to a life or use a random stream.
import { hash } from "../../core/rng.ts";
import { TPM, dateOf, hm, minuteOf, todOf } from "../../core/time.ts";
import type { World } from "../../core/types.ts";
import { HERE } from "../../world/district.ts";
import { kayitOf } from "../../world/areas/index.ts";
import { ilceOf } from "../../world/turkiye.ts";
import type { Serit } from "../../world/plan.ts";
import { probe, roadside, type Vehicle } from "./body.ts";
import { tramCar, tramRuns } from "./tram.ts";

type Lane = { left: number; span: number; y: number; r: number };
type Car = Vehicle & { v: number; id: number; col: number };
type Driver = { car: Car; lane: Lane; distance: number; stop: number; wait: number };
type Frame = { tick: number; place?: string; drivers: Driver[]; cars: Car[] };
const frames = new WeakMap<World, Frame>();
const home = { left: 80, span: 14, y: 11, r: 1 }, quay = { left: 24, span: 7, y: 22, r: 0.46 },
  market = { left: 100.5, span: 5.5, y: 11, r: 1 };
/** The lanes of the place one is in: Daramcık's own, or what the plan of the quarter says (world/plan.ts: `trafik`). */
const lanesOf = (w: World): Lane[] => (w.place ? (HERE.id === w.place && HERE.trafik ? HERE.trafik : []).map(([left, span, y, r]) => ({ left, span, y, r })) : [home, quay, market]);

/** The two lanes of a short run, joined by a semicircle at either end. Stop against the kerb halfway along. */
function pose(lane: Lane, s: number) {
  const { left, span, y, r } = lane, leg = span + Math.PI * r,
    east = s % (2 * leg) < leg, dir = east ? 1 : -1, d = s % leg;
  if (d < span) {
    const kerb = r < 1 ? 0 : 0.28 * Math.min(1, d / 2, (span - d) / 2) + 0.1 * Math.max(0, 1 - Math.abs(d - span / 2) / 2);
    return { x: left + (east ? d : span - d), y: y + dir * (r + kerb), a: east ? 0 : Math.PI };
  }
  const a = (east ? 0 : Math.PI) - (d - span) / r;
  return { x: left + (east ? span : 0) - r * Math.sin(a), y: y + r * Math.cos(a), a };
}

/** Where a lane cannot be driven for something that stands there for good; null when all of it is clear. For whoever writes a quarter (tests/semt-kurallari.ts). */
export function seritEngeli([left, span, y, r]: Serit, parked: Vehicle[]): [number, number] | null {
  const lane = { left, span, y, r }, leg = span + Math.PI * r;
  for (let s = 0; s < 2 * leg; s += 0.2) {
    const c = { ...pose(lane, s), k: r < 1 ? "scooter" : "araba" };
    if (probe(c, parked, false)(c.x, c.y)) return [Math.round(c.x * 10) / 10, Math.round(c.y * 10) / 10];
  }
  return null;
}

/** What goes round the island: the horses until the stables were shut in December of 2019, nothing for half a year, then the quiet cars. */
export function faytonDevri(m: number): "at" | "dur" | "elektrik" {
  const d = dateOf(m), no = d.y * 10000 + d.mo * 100 + d.d;
  return no < 20191220 ? "at" : no < 20200628 ? "dur" : "elektrik";
}
/** Nothing with an engine is let on to the island: carriages in the road, bicycles by the water. */
export const adaMi = (yer: string | undefined): boolean => !!yer && !!ilceOf(kayitOf(yer)?.ilce ?? "")?.ada;
function neyle(w: World, lane: Lane): string {
  if (!adaMi(w.place)) return lane.r < 1 ? "scooter" : "araba";
  const d = faytonDevri(minuteOf(w));
  return lane.r < 1 ? "bisiklet" : d === "at" ? "fayton" : d === "elektrik" ? "elektrikli" : "";
}
const HIZ: Record<string, number> = { fayton: 2.1, elektrikli: 2.8, bisiklet: 2.9 };

type Foot = { x: number; y: number };
function people(w: World): Foot[] {
  const p = w.player, out: Foot[] = [];
  if (p.on === null && !p.held) out.push(p);
  for (const n of w.npcs) if (!n.hidden && !n.rides && n.y > 7 && n.y < 24) out.push(n);
  if (p.house.yan) out.push(p.house.yan);
  if (p.house.sokak) out.push(...p.house.sokak);
  return out;
}
function occupied(c: Vehicle, foot: Foot[], extra = 0): boolean {
  const u = Math.cos(c.a), v = Math.sin(c.a), two = c.k === "scooter" || c.k === "bisiklet";
  for (const q of foot) {
    const dx = q.x - c.x, dy = q.y - c.y, along = dx * u + dy * v;
    if (along < (extra ? -0.25 : -1.5) || along > (two ? 1.1 : 1.5) + extra) continue;
    if (Math.abs(dx * v - dy * u) < (two ? 0.56 : 0.86)) return true;
  }
  return false;
}

function start(w: World, roads: Vehicle[], foot: Foot[]): Frame {
  const frame: Frame = { tick: w.tick, place: w.place, cars: [], drivers: [] };
  for (const [i, lane] of lanesOf(w).entries()) {
    const leg = lane.span + Math.PI * lane.r, k = neyle(w, lane),
      phase = (w.tick / TPM * 3 + lane.span * hash(w.seed, lane.left) + (i === 2 ? leg : 0)) % (2 * leg);
    if (!k) continue;
    // A location is also checked when opening an old life with a driver already on the road.
    for (let by = 0; by < 2 * leg; by += 2) {
      const distance = phase + by, car = { ...pose(lane, distance), k, id: -80 - i, col: Math.floor(hash(w.seed, i, 7) * 6), v: 0 };
      if (occupied(car, foot) || probe(car, [...roads, ...frame.cars], false)(car.x, car.y)) continue;
      // nobody begins in the middle of a turn over the rails with the tram almost there
      if (tramRuns(minuteOf(w)) && Math.abs(car.y - 10.85) < 1.3 && Math.abs(tramCar(minuteOf(w) + (w.tick % TPM) / TPM).x - car.x) < 9) continue;
      const stop = lane.span / 2 + Math.ceil((distance - lane.span / 2) / leg) * leg;
      frame.drivers.push({ car, lane, distance, stop, wait: 0 });
      frame.cars.push(car);
      break;
    }
  }
  return frame;
}

/** Wait before turning across the tracks, including for a tram about to leave its stop. */
function crossing(d: Driver, at: number): boolean {
  const { lane, car, distance } = d, leg = lane.span + Math.PI * lane.r, remaining = lane.span - distance % leg;
  if (lane.y > 13 || remaining < 0 || remaining > 3.3) return false;
  const x = lane.left + (distance % (2 * leg) < leg ? lane.span : 0);
  for (let t = 0; t <= (remaining + Math.PI * lane.r) / 2.6 + 0.8; t += 0.5)
    if (Math.abs(tramCar(at + t).x - x) < 5.5 && Math.abs(car.x - x) > 1) return true;
  return false;
}

function advance(w: World, d: Driver, cars: Car[], roads: Vehicle[], foot: Foot[], tick: number): void {
  const { lane, car } = d;
  if (d.wait > tick) return;
  const at = minuteOf(w) + (w.tick % TPM + tick - w.tick) / TPM;
  const others = roads.filter((q) => Math.abs(q.x - car.x) < 8 && Math.abs(q.y - car.y) < 5);
  for (const q of cars) if (q !== car) others.push(q);
  const blocked = probe(car, others),
    clear = (by: number): boolean => {
      const p = pose(lane, d.distance + by);
      return !blocked(p.x, p.y, p.a);
    };
  const toStop = d.stop - d.distance, braking = car.v * car.v / 14;
  const wait = occupied(car, foot, 0.5 + braking) || (tramRuns(at) && crossing(d, at)) || !clear(0.45 + braking);
  car.v = wait ? Math.max(0, car.v - 0.4) : Math.min(HIZ[car.k] ?? 3.6, car.v + 0.22, Math.sqrt(14 * toStop));
  const by = Math.min(toStop, car.v / TPM);
  if (!by || !clear(by)) {
    car.v = 0;
    return;
  }
  d.distance += by;
  Object.assign(car, pose(lane, d.distance));
  if (by === toStop) {
    car.v = 0;
    d.wait = tick + TPM * (1 + Math.floor(3 * hash(w.seed, car.id, tick)));
    d.stop += lane.span + Math.PI * lane.r;
  }
}

/** One list for drawing, collision, and all the intermediate probes of the same turn. */
export function akis(w: World): Car[] {
  if ((w.place && !(HERE.id === w.place && HERE.trafik)) || todOf(minuteOf(w)) < hm(6)) return [];
  let frame = frames.get(w);
  if (frame?.tick === w.tick && frame.place === w.place) return frame.cars;
  const roads = roadside(w, { k: "araba", x: 60, y: 11, a: 0 }, 64), foot = people(w);
  if (!frame || frame.place !== w.place || w.tick < frame.tick || w.tick - frame.tick > 2 * TPM) {
    frame = start(w, roads, foot);
    frames.set(w, frame);
  }
  while (frame.tick < w.tick) {
    frame.tick++;
    for (const d of frame.drivers) advance(w, d, frame.cars, roads, foot, frame.tick);
  }
  return frame.cars;
}
