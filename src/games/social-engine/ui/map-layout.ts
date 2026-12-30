// Positions in backing pixels, shared by the picture and its hit test.
export type Bounds = { x: number; y: number; rx: number; ry: number };
export type Destination = { x: number; y: number; act?: boolean };
export type Hit = Bounds & { to: Destination };
export const overlaps = (a: Bounds, b: Bounds): boolean => Math.abs(a.x - b.x) < a.rx + b.rx && Math.abs(a.y - b.y) < a.ry + b.ry;

/** The nearest gap is either on the anchor's row or against an edge of an occupied rectangle.
 * Slide sideways only as far as needed. Keep the entire frame, including its border, on the map. */
export function fit(used: Bounds[], width: number, height: number, target: Bounds): Bounds | undefined {
  const rx = Math.ceil(target.rx), ry = Math.ceil(target.ry);
  if (2 * rx > width || 2 * ry > height) return;
  const x = Math.max(rx, Math.min(width - rx, Math.round(target.x))),
    y = Math.max(ry, Math.min(height - ry, Math.round(target.y)));
  const here = { x, y, rx, ry };
  if (!used.some((r) => overlaps(r, here))) return here;
  let best: Bounds | undefined, score = Infinity;
  const row = (v: number) => {
    const dy = Math.abs(v - y);
    if (dy >= score || v < ry || v + ry > height) return;
    let left = x, right = x;
    // A shift may put this box against a neighbour visited earlier.
    for (;;) {
      const a = left, b = right;
      for (const r of used) {
        if (Math.abs(v - r.y) >= ry + r.ry) continue;
        if (Math.abs(left - r.x) < rx + r.rx) left = Math.floor(r.x - r.rx - rx);
        if (Math.abs(right - r.x) < rx + r.rx) right = Math.ceil(r.x + r.rx + rx);
      }
      if (left === a && right === b) break;
    }
    for (const u of [left, right]) {
      const d = Math.hypot((u - x) * 1.35, dy);
      if (u >= rx && u + rx <= width && d < score) {
        best = { x: u, y: v, rx, ry };
        score = d;
      }
    }
  };
  row(y);
  for (const r of used) {
    row(Math.floor(r.y - r.ry - ry));
    row(Math.ceil(r.y + r.ry + ry));
  }
  return best;
}

const hits = new WeakMap<HTMLCanvasElement, Hit[]>();
export function beginMap(cv: HTMLCanvasElement): Hit[] {
  const l: Hit[] = [];
  hits.set(cv, l);
  return l;
}
export function mapHit(cv: HTMLCanvasElement, clientX: number, clientY: number): Destination | undefined {
  const r = cv.getBoundingClientRect(), x = ((clientX - r.left) * cv.width) / r.width, y = ((clientY - r.top) * cv.height) / r.height;
  return hits.get(cv)?.find((b) => Math.abs(b.x - x) < b.rx && Math.abs(b.y - y) < b.ry)?.to;
}
