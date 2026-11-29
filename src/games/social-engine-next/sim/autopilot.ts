import type { World } from "../core/types.ts";
import { findPath } from "./path.ts";
import { step } from "./engine.ts";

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
  const path = findPath(p.x, p.y, x, y);
  let tx = x,
    ty = y;
  if (path.length > 2) {
    tx = path[0];
    ty = path[1];
  }
  p.mx = Math.abs(tx - p.x) < 0.08 ? 0 : tx - p.x;
  p.my = Math.abs(ty - p.y) < 0.08 ? 0 : ty - p.y;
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
