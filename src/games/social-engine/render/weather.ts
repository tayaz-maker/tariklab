// The weather over the street. Positions are in picture pixels. None of the marks need the simulation's dice.
import { DOLU } from "../core/genelge.ts";
import { hash } from "../core/rng.ts";
import { T, inMap, tileAt } from "../world/district.ts";
import { CH, CW } from "./buildings.ts";
import { isSea } from "./ground.ts";

type Ctx = Pick<CanvasRenderingContext2D, "fillStyle" | "fillRect">;
type Sky = { ix: number; iy: number; aw: number; ah: number; t: number; still: boolean; raining: boolean; snowing: boolean; season: number[] };
type Roof = { x: number; y: number; w: number; h: number };

export function onGround(c: Ctx, sky: Sky, hailTime: number): void {
  const { ix, iy, aw, ah } = sky;
  // Stones lie in the same place even as the camera crosses the district.
  if (hailTime >= DOLU.den && hailTime < DOLU.yerde) {
    const lies = hailTime < DOLU.e ? Math.min(1, (hailTime - DOLU.den) / 9) : 1 - (hailTime - DOLU.e) / (DOLU.yerde - DOLU.e);
    for (let cy = Math.floor((iy - 1) / CH); cy <= (iy + ah) / CH; cy++) for (let cx = Math.floor((ix - 1) / CW); cx <= (ix + aw) / CW; cx++) {
      if (!inMap(cx, cy) || tileAt(cx, cy) === T.SOLID || tileAt(cx, cy) === T.FLOOR || isSea(cx, cy)) continue;
      for (let k = 0; k < 13; k++) if (hash(cx, cy, k + 90) < lies) {
        c.fillStyle = k % 3 ? "#f4faff" : "#bcd2ea";
        const size = k % 3 ? 2 : 1;
        c.fillRect(cx * CW - ix + Math.floor(hash(cx, cy, k) * CW), cy * CH - iy + Math.floor(hash(cx, cy, k + 20) * CH), size, size);
      }
    }
  }
  if (!sky.raining || sky.snowing) return;
  // Each impact opens into a short-lived ring, fixed to the ground underneath it.
  const slot = sky.still ? 0 : Math.floor(sky.t / 80);
  for (let i = 0; i < 44; ++i) {
    const age = (slot + i) % 6,
      born = slot - age,
      x = wrap(hash(i, born, 3) * aw - ix, aw),
      y = wrap(hash(i, born, 5) * ah - iy, ah),
      cx = Math.floor((ix + x) / CW), cy = Math.floor((iy + y) / CH);
    if (inMap(cx, cy) && (tileAt(cx, cy) === T.SOLID || tileAt(cx, cy) === T.FLOOR)) continue;
    c.fillStyle = isSea(cx, cy) ? "rgba(220,244,255,0.8)" : age < 3 ? "rgba(222,244,255,0.68)" : "rgba(197,225,255,0.32)";
    if (!age) c.fillRect(x, y - 1, 1, 2);
    else {
      c.fillRect(x - age, y, 2, 1);
      c.fillRect(x + age - 1, y, 2, 1);
      if (age < 4) c.fillRect(x - age + 1, y + 1, age * 2 - 1, 1);
    }
  }
}

const wrap = (v: number, n: number): number => Math.floor(v - Math.floor(v / n) * n);
const behind = (r: Roof | null, x: number, y: number): boolean => !!r && x >= r.x - 2 && x < r.x + r.w + 4 && y >= r.y - 8 && y < r.y + r.h + 2;
// Three depths, from small and slow to close and quick. Their starting points and individual speeds never change.
const drops = Array.from({ length: 240 }, (_, i) => ({ x: hash(i, 7, 1), y: hash(i, 7, 2), speed: hash(i, 7, 3) }));
const RAIN = ["rgba(152,190,255,0.36)", "rgba(174,221,255,0.62)", "rgba(226,247,255,0.82)"];
const SNOW = ["#aac9f5", "#e1f5ff", "#ffffff"];
const BLOOM = ["#ff78ab", "#ffb8d9", "#ffe0ef"];
const AUTUMN = ["#d7542a", "#ff9532", "#ffca55"];

// Both the street and the light layer draw the same broken reflection. The six frames fit in a small atlas
// of separate canvases. Limit its size as players can change the widths of their own signs.
const strips = new Map<string, HTMLCanvasElement>();
export function reflection(width: number, length: number, ink: string, beat: number): HTMLCanvasElement {
  const w = Math.round(width),
    phase = Math.abs(beat % 6),
    key = `${w}/${length}/${ink}/${phase}`;
  const found = strips.get(key);
  if (found) return found;
  const cv = document.createElement("canvas");
  cv.width = w + 8;
  cv.height = length;
  const c = cv.getContext("2d")!;
  c.fillStyle = ink;
  for (let j = 0; j < length; j += 2) {
    const u = j / length, n = hash(j, phase, length),
      span = Math.max(2, Math.round(w * (1 - u * 0.55) * (0.5 + n * 0.5))),
      x = Math.round((cv.width - span) / 2 + (n - 0.5) * 5);
    c.globalAlpha = 1 - u;
    if (span < 6 || n < 0.35) c.fillRect(x, j, span, 1);
    else {
      const gap = Math.floor(span * (0.2 + 0.5 * hash(phase, j, 2)));
      c.fillRect(x, j, gap, 1);
      c.fillRect(x + gap + 2, j, span - gap - 2, 1);
    }
  }
  if (strips.size >= 128) strips.delete(strips.keys().next().value!);
  strips.set(key, cv);
  return cv;
}

export function falling(c: Ctx, sky: Sky, roof: Roof | null): void {
  const { ix, iy, aw, ah, raining, snowing, season } = sky,
    t = sky.still ? 0 : sky.t;
  if (!raining && season[0] <= 0.5 && season[1] <= 0.5) return;
  const ink = snowing ? SNOW : raining ? RAIN : season[0] > 0.5 ? BLOOM : AUTUMN,
    n = raining ? Math.min(drops.length, Math.max(70, Math.round(aw * ah / (snowing ? 460 : 640)))) : 18;
  for (let depth = 0; depth < 3; ++depth) {
    c.fillStyle = ink[depth];
    for (let i = depth; i < n; i += 3) {
      const d = drops[i];
      if (raining && !snowing) {
        const fall = t * (0.16 + depth * 0.08 + d.speed * 0.07),
          x = wrap(d.x * (aw + 4) - fall * 0.45 - ix, aw + 4),
          y = wrap(d.y * (ah + 8) + fall - iy, ah + 8) - 8;
        if (!behind(roof, x, y)) for (let k = 0; k < 2 + depth; k++) c.fillRect(x - k, y + k * 2, 1, 2);
        continue;
      }
      const sway = Math.sin(t / (snowing ? 1100 : 750) + i),
        x = wrap(d.x * aw + sway * (6 + depth * 3) + t / (snowing ? 220 : 40) - ix, aw),
        y = wrap(d.y * ah + (t / 1000) * (8 + d.speed * 8 + depth * (snowing ? 10 : 3)) - iy, ah);
      if (behind(roof, x, y)) continue;
      if (!snowing) {
        // A petal turns edge-on. The heavier autumn leaves have a stem.
        c.fillRect(x, y, 2, 1);
        if (Math.abs(sway) > 0.35) c.fillRect(x + (sway > 0 ? 1 : -1), y - 1, 2, 1);
        if (ink === AUTUMN) c.fillRect(x + (sway > 0 ? -1 : 2), y + 1, 1, 1);
      } else if (depth === 2 && d.speed > 0.6) {
        c.fillRect(x - 1, y, 3, 1);
        c.fillRect(x, y - 1, 1, 3);
      } else c.fillRect(x, y, depth ? 2 : 1, depth ? 2 : 1);
    }
  }
}
