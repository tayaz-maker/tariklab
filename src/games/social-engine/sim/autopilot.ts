import type { World } from "../core/types.ts";
import { findPath, wayTo } from "./path.ts";
import { step } from "./engine.ts";
import { KINDS, fits, horn, onRails, rideOf, wrap } from "./wheels.ts";
import { tramCar, tramRuns } from "./tram.ts";
import { minuteOf } from "../core/time.ts";
import { visible } from "./npc.ts";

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
let way: { x: number; y: number; tick: number; path: number[] } = { x: 0, y: 0, tick: -1e9, path: [] };
/** Drive to a point with the same stick a person has: look a little way down the road, keep off the rails, ease off for
 * the corners and for whoever is in the way, let the tram by, stop. */
export function driveTo(w: World, x: number, y: number): boolean {
  const p = w.player,
    c = rideOf(w);
  if (!c) return true;
  const d = Math.hypot(x - p.x, y - p.y),
    two = KINDS[c.k].two;
  if (d < 1.35) {
    p.mx = p.my = 0;
    return c.v < 0.5;
  }
  if (way.x !== x || way.y !== y || w.tick - way.tick > 6 || w.tick < way.tick) way = { x, y, tick: w.tick, path: findPath(p.x, p.y, x, y, two ? null : (cx, cy) => !fits(c.k, cx + 0.5, cy + 0.5)) };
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
  const tx = path[look];
  let ty = path[look + 1],
    ease = 1;
  // the south side of the street is clear of the rails: keep to it while nothing stands there
  const lane = two ? 11.85 : 12,
    street = c.y > 9.3 && c.y < 12.7,
    ux = Math.cos(c.a),
    uy = Math.sin(c.a),
    on = Math.sign(tx - c.x) || 1,
    /** Nothing stands on this line for as far as it takes to stop. */
    free = (q: number): boolean => {
      for (let s = 0.7; s <= 1.8 + (c.v * c.v) / 10; s += 0.6) if (!fits(c.k, c.x + on * s, q)) return false;
      return true;
    };
  if (street && ty > 10 && ty < 12.7 && free(lane) && clear(c.k, c.x, c.y, tx, lane)) ty = lane;
  // somebody in the road: off the pedal, and a word from the horn
  for (const n of w.npcs) {
    if (!visible(n) || n.rides) continue;
    const along = (n.x - c.x) * ux + (n.y - c.y) * uy,
      side = Math.abs((n.x - c.x) * uy - (n.y - c.y) * ux);
    if (along < 0 || along > 1.4 + c.v * 0.55 || side > KINDS[c.k].r + 0.4) continue;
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
      eta = gap * over < 0 ? (Math.abs(gap) - 3.6) / Math.max(0.5, Math.abs(over)) : 99;
    // over to whichever kerb is free just ahead; if neither is (the bridge), stand still where one is and let it cross first
    const side = (two ? [lane, 11.72, 9.6] : [lane, 9.6]).find(free);
    if (side !== undefined) {
      if (Math.abs(gap) < 3.8 || eta < 3.2) ty = side;
    } else if (!onRails(c.k, c.y)) {
      // the timetable is known: would the two be on the bridge at once?
      for (let s = 0; s <= 3.6; s += 0.2)
        if (Math.abs(tramCar(at + s).x - (c.x + on * Math.min(13, s * Math.max(3.4, c.v)))) < 4.2) {
          ease = 0;
          ty = c.y;
        }
    }
  }
  const want = Math.atan2(ty - c.y, tx === c.x && ty === c.y ? 1 : tx - c.x),
    bend = Math.abs(wrap(want - c.a));
  ease = Math.min(ease, bend > 1.1 ? 0.34 : bend > 0.5 ? 0.62 : 1, Math.max(0.24, (d - 0.8) / (c.v * 0.75 + 0.6)));
  p.mx = Math.cos(want) * ease;
  p.my = Math.sin(want) * ease;
  return false;
}
