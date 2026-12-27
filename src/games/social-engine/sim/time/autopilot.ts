import type { World } from "../../core/types.ts";
import { findPath, wayTo } from "../path.ts";
import { step } from "../engine.ts";
import { VEHICLES, fits, horn, onRails, rideOf, wrap } from "../street/wheels.ts";
import { tramCar, tramRuns } from "../street/tram.ts";
import { minuteOf } from "../../core/time.ts";
import { visible } from "../people/npc.ts";
import { probe, trafficNear } from "../street/body.ts";

/** Steer the player with ordinary movement input towards a point. Used by tests and the
 * QA hook; it presses the same "keys" a person would, so walls and doors still apply. */
export function steerTo(w: World, x: number, y: number, run = true): boolean {
  const p = w.player;
  const dx = x - p.x,
    dy = y - p.y;
  if (dx * dx + dy * dy < 0.09) {
    p.mx = p.my = 0;
    return true;
  }
  const path = wayTo(p.x, p.y, x, y);
  let tx = x,
    ty = y;
  if (path.length > 2) {
    tx = path[0];
    ty = path[1];
  }
  p.mx = tx - p.x;
  p.my = ty - p.y;
  p.run = run;
  return false;
}

export function walkTo(w: World, x: number, y: number, maxTicks = 1200): boolean {
  for (let i = 0; i < maxTicks; i++) {
    if (steerTo(w, x, y)) return true;
    step(w);
  }
  w.player.mx = w.player.my = 0;
  return false;
}

/** Whether a machine can go straight from one point to another. */
function clear(k: string, x0: number, y0: number, x1: number, y1: number): boolean {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.3);
  for (let i = 1; i <= n; i++) if (!fits(k, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n)) return false;
  return true;
}
/** The way last worked out for the wheel: found again a few times a second, not at every tick. */
let way: { x: number; y: number; tick: number; path: number[]; car?: object } = { x: 0, y: 0, tick: -1e9, path: [] };
/** Drive to a point with the same stick a person has: look a little way down the road, keep off the rails, ease off for
 * the corners and for whoever is in the way, let the tram by, stop. */
export function driveTo(w: World, x: number, y: number, streetWorld = w): boolean {
  const p = w.player,
    c = rideOf(w);
  if (!c) return true;
  delete p.brake;
  const d = Math.hypot(x - p.x, y - p.y),
    two = VEHICLES[c.k].two;
  if (d < 1.35) {
    p.mx = p.my = 0;
    return Math.abs(c.v) < 0.5;
  }
  if (way.car !== c || way.x !== x || way.y !== y || w.tick - way.tick > 6 || w.tick < way.tick) way = { car: c, x, y, tick: w.tick, path: findPath(p.x, p.y, x, y, two ? null : (cx, cy) => !fits(c.k, cx + 0.5, cy + 0.5)) };
  const path = way.path;
  if (!path.length) {
    p.mx = p.my = 0;
    return true;
  }
  // the cell nearest to the machine
  let near = 0,
    nd = 99;
  for (let i = 0; i < path.length; i += 2) {
    const q = Math.hypot(path[i] - p.x, path[i + 1] - p.y);
    if (q < nd) {
      nd = q;
      near = i;
    }
  }
  // aim at the furthest of the next few cells that can be driven to in a straight line
  let look = Math.min(path.length - 2, near + 2 * (2 + Math.round(c.v * 0.35)));
  while (look > near + 2 && !clear(c.k, c.x, c.y, path[look], path[look + 1])) look -= 2;
  let tx = path[look],
    ty = path[look + 1],
    ease = 1;
  // the south side of the street is clear of the rails: keep to it while nothing stands there
  const lane = two ? 11.85 : 11.95,
    street = c.y > 9.3 && c.y < 12.7,
    ux = Math.cos(c.a),
    uy = Math.sin(c.a),
    on = Math.sign(tx - c.x) || 1,
    // A cab has its own controls, but sees the same parked cars and moving traffic as the player.
    nearby = trafficNear(streetWorld, c, 17),
    obstruction = probe({ k: c.k, x: c.x, y: c.y, a: 0 }, nearby, false),
    /** Nothing stands on this line for as far as it takes to stop. */
    free = (q: number): boolean => {
      for (let s = 0; s <= Math.max(4, 1.8 + (c.v * c.v) / 10); s += 0.5) if (obstruction(c.x + on * s, q)) return false;
      // A swerving front wheel can still clip a parked scooter between two otherwise clear lines.
      const forward = two ? 1.5 : 1.8, turn = Math.atan2(q - c.y, on * forward);
      if (Math.abs(q - c.y) > 0.35 && c.v > 3) for (let i = 1; i <= 3; i++) {
        if (obstruction(c.x + on * i * forward / 3, c.y + (q - c.y) * i / 3, turn)) return false;
      }
      return true;
    };
  if (street && ((ty > 10 && ty < 12.7) || (Math.abs(c.x - x) > 3 && y >= 9 && y < 13))) {
    // When the usual line is occupied, keep a clear kerb before crossing oncoming traffic.
    const open = (two && c.y > lane ? [lane, 11.8, 12.35, 11, 10.65, 9.9] : [lane, 11.8, 11, 10.65, 9.9, 12.35]).find(free);
    if (open !== undefined) {
      ty = open;
      if (Math.abs(tx - c.x) > 1.5) tx = c.x + on * (two ? 1.5 : 1.8);
    }
  }
  // The walking path cuts diagonally across a parked bike. Enter the street beside it
  // before turning down the lane, leaving space for the rear wheel to clear the corner.
  if (two && !street && y >= 9 && y < 13) {
    const across = Math.sign(lane - c.y);
    for (const q of nearby) {
      if (q.v || (q.y - c.y) * across < 0 || Math.abs(q.y - c.y) > 3 || (q.x - c.x) * on <= 0 || Math.abs(q.x - c.x) > 2) continue;
      const beside = q.x - on * 1.6;
      if (obstruction(beside, q.y, Math.PI / 2)) continue;
      tx = beside;
      ty = q.y + across;
      break;
    }
  }
  // somebody in the road: off the pedal, and a word from the horn
  for (const n of w.npcs) {
    if (!visible(n) || n.rides) continue;
    const along = (n.x - c.x) * ux + (n.y - c.y) * uy,
      side = Math.abs((n.x - c.x) * uy - (n.y - c.y) * ux);
    if (along < 0 || along > 1.4 + c.v * 0.55 || side > VEHICLES[c.k].r + 0.4) continue;
    ease = Math.min(ease, along < 1.6 ? 0.2 : 0.42);
    if (along < 3) horn(w);
  }
  const m = minuteOf(w);
  if (street && tramRuns(m)) {
    const at = m + (w.tick % 20) / 20,
      t = tramCar(at),
      gap = t.x - c.x,
      speed = tramCar(at + 0.5).x - t.x,
      over = speed * 2 - ux * c.v,
      eta = gap * over < 0 ? (Math.abs(gap) - 3.6) / Math.max(0.5, Math.abs(over)) : 99,
      rails = onRails(c.k, c.y),
      kerbs = two ? [lane, 11.72, 9.6] : [lane, 9.6],
      // the one that is reached soonest: the nearer, unless the machine is pointing away from it
      far = (q: number): number => Math.abs(q - c.y) + ((q - c.y) * uy < -0.2 ? 1.4 : 0),
      nearest = (ok: (q: number) => boolean): number | undefined => kerbs.filter(ok).sort((a, b) => far(a) - far(b))[0];
    if (Math.abs(gap) < (rails ? 4.2 : 5) || eta < (c.v > 5 ? 2.5 : 5.5)) {
      if (rails) {
        // on them, and it is coming: off at once, to whichever side is there
        const here = nearest((q) => !obstruction(c.x, q) && !obstruction(c.x + on * 1.2, q));
        if (here !== undefined) {
          ty = here;
          tx = c.x + on * 0.7;
          if (c.v < 1.6) ease = Math.max(ease, 0.8);
        }
      } else {
        // beside them: off the street if that is the way, along one's own kerb while it lasts, and no crossing in front of it
        const north = c.y < 10.8,
          own = nearest((q) => q < 10.8 === north && free(q)),
          turn = ty < 10.8 !== north && Math.abs(tx - c.x) < 1.6 + (c.v * c.v) / 10;
        if (north ? ty > 9.9 : ty < 11.6) {
          if (own !== undefined && !turn) ty = own;
          else if (nearest((q) => !obstruction(c.x, q)) !== undefined) {
            ty = c.y;
            tx = c.x + on;
            ease = 0;
          }
        }
      }
    }
    // a place ahead that is only as wide as the tram, like the bridge: would the two be in it at once? The timetable is known
    const kerbAt = (q: number): boolean => kerbs.some((y1) => !obstruction(q, y1));
    let a = 0;
    while (a < 14 && kerbAt(c.x + on * a)) a += 0.5;
    if (a > 0 && a < 1.8 + (c.v * c.v) / 6) {
      let b = a;
      while (b < a + 14 && !kerbAt(c.x + on * b)) b += 0.5;
      const v = Math.max(3.6, c.v);
      for (let s = 0; s <= (b + 1) / v + 0.6; s += 0.2)
        if (Math.abs(tramCar(at + s).x - (c.x + on * Math.max(a, Math.min(b + 1, s * v)))) < 4.6) {
          if (!rails) {
            ease = 0;
            ty = c.y;
          }
          break;
        }
    }
  }
  const want = Math.atan2(ty - c.y, tx === c.x && ty === c.y ? 1 : tx - c.x),
    bend = Math.abs(wrap(want - c.a));
  ease = Math.min(ease, bend > 1.1 ? 0.34 : bend > 0.5 ? 0.62 : 1, Math.max(0.24, (d - 0.8) / (c.v * 0.75 + 0.6)));
  // A U-turn sweeps the rails even when both its ends are on the same pavement.
  if (bend > 1.5 && street && tramRuns(m) && !onRails(c.k, c.y) && Math.abs(tramCar(m + (w.tick % 20) / 20).x - c.x) < 6) ease = 0;
  p.mx = Math.cos(want) * ease;
  p.my = Math.sin(want) * ease;
  if (!ease && c.v > 0 && w.taksi?.c !== c) p.brake = true;
  if (ease && w.taksi?.c !== c) {
    const blocked = probe(c, nearby),
      ahead = (by: number) => blocked(c.x + ux * by, c.y + uy * by);
    // Brake for obstacles in the nose's path, even when the intended line is clear after the turn.
    if (c.v > 2.5) {
      for (let s = 0.25; s <= 0.5 + c.v * c.v / 20; s += 0.5) if (ahead(s)) {
        p.brake = true;
        break;
      }
    } else if (c.v < 1.8 && (ahead(0.36) || (c.v < 0 && ahead(0.9))) && !ahead(-0.02)) p.brake = true;
  }
  return false;
}
