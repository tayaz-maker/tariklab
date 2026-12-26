import type { Cat, World } from "../../core/types.ts";
import { rnd, rint, pick } from "../../core/rng.ts";
import { TPM } from "../../core/time.ts";
import { CAT_NAPS, SPOTS, isOpen, isSheltered } from "../../world/district.ts";
import { findPath } from "../path.ts";
import { isRaining } from "./npc.ts";
import { homeCat } from "./pet.ts";

// The street cats: they nap, wander a little, shelter from rain and run to the feeder.
function send(c: Cat, x: number, y: number, act: string, until: number): boolean {
  const path = findPath(c.x, c.y, x, y);
  if (!path.length) return false;
  path.length -= 2;
  path.push(x, y);
  c.path = path;
  c.pi = 0;
  c.act = act;
  c.until = until;
  return true;
}

export function catMinute(w: World, c: Cat, i: number, m: number): void {
  if (c.pi < c.path.length) return;
  // the one that lives with somebody keeps the hours of a flat
  const kedi = w.player.mah?.kedi;
  if (kedi?.id === c.id && !kedi.emanet) return homeCat(w, c, m);
  if (w.feedUntil > m && c.act !== "eat") {
    const f = SPOTS.feed;
    const x = f.x - 0.9 + (i % 3) * 0.45,
      y = f.y - 0.5 + Math.floor(i / 3) * 0.6;
    if (isOpen(Math.floor(x), Math.floor(y)) && send(c, x, y, "eat", w.feedUntil)) return;
  }
  if (m < c.until) return;
  const rain = isRaining(w, m);
  if (rain || rnd(w) < 0.45) {
    const dry = rain ? CAT_NAPS.filter(([x, y]) => isSheltered(x, y)) : [],
      naps = dry.length ? dry : CAT_NAPS; // where there is no awning, a cat is wet like everybody else
    const [x, y] = pick(w, naps);
    const taken = w.cats.some((o) => o !== c && Math.abs(o.x - x) + Math.abs(o.y - y) < 0.6);
    if (!taken && send(c, x, y, "nap", m + rint(w, 40, 150))) return;
  }
  const x = Math.floor(c.hx) + rint(w, -5, 5),
    y = Math.floor(c.hy) + rint(w, -4, 4);
  if (isOpen(x, y) && send(c, x + 0.5, y + 0.5, "sit", m + rint(w, 4, 18))) return;
  c.until = m + 3;
}

export function catTick(c: Cat): void {
  if (c.pi >= c.path.length) return;
  const dx = c.path[c.pi] - c.x,
    dy = c.path[c.pi + 1] - c.y,
    d = Math.sqrt(dx * dx + dy * dy),
    step = (c.act === "eat" ? 3 : 1.7) / TPM;
  if (d <= step) {
    c.x = c.path[c.pi];
    c.y = c.path[c.pi + 1];
    c.pi += 2;
  } else {
    c.x += (dx / d) * step;
    c.y += (dy / d) * step;
    if (dx - dy > 0.01) c.fx = 1;
    else if (dx - dy < -0.01) c.fx = -1;
  }
}
