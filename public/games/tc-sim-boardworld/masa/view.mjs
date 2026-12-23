/** Camera limits and label placement of the table. Pure, so node tests can hold them. */
const HALF = Math.tan((15 * Math.PI) / 180);
export const NEAREST = 105;
/** Low, close look near the ground; almost overhead when the whole city is in view. */
export function tiltAt(distance) {
  const t = Math.min(1, Math.max(0, (distance - 120) / 760));
  return 0.80 + 0.36 * t * (2 - t);
}
/** Distance at which a w x h patch of table fills the free part of the screen. */
export function distanceFor(w, h, free, pad = 1) {
  const aspect = free.w / free.h;
  return Math.max((w * pad) / (2 * HALF * aspect), (h * pad * 0.86) / (2 * HALF));
}
export function clampView(view, { W, H }, free) {
  const far = distanceFor(W * 1.13, H * 1.22, free, 1), d = Math.min(Math.max(NEAREST, view.d), Math.max(NEAREST, far));
  const spare = 1 - Math.min(1, d / far), x = (W / 2) * Math.min(1, spare * 1.25), z = (H / 2) * Math.min(1, spare * 1.25);
  return { d, x: Math.min(x, Math.max(-x, view.x)), z: Math.min(z, Math.max(-z, view.z)) };
}
/**
 * The free part of the screen and its middle. In a low gap the middle sinks a little, because a district's
 * name plate stands above its pin: the two together are centred, and the plate is never cut off.
 */
export function freePart(box, sink = 16) {
  const w = Math.max(80, box.w - box.left - box.right), h = Math.max(80, box.h - box.top - box.bottom);
  return { x: (box.left + box.w - box.right) / 2, y: (box.top + box.h - box.bottom) / 2 + Math.max(0, Math.min(sink, (170 - h) * sink / 64)), w, h };
}
/** Greedy: heavier labels first, then those near the middle; no two may touch, and none may lie half under a button. */
export function placeLabels(rows, frame, { max = 14, covered = [] } = {}) {
  const taken = [...covered], out = new Set();
  const inside = rows.filter((r) => r.x - r.w / 2 >= frame.left && r.x + r.w / 2 <= frame.right && r.y - r.h >= frame.top && r.y <= frame.bottom);
  for (const row of inside.sort((a, b) => b.weight - a.weight || a.distance - b.distance)) {
    if (out.size >= max) break;
    const box = [row.x - row.w / 2 - 5, row.y - row.h - 3, row.x + row.w / 2 + 5, row.y + 3];
    if (taken.some((t) => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1])) continue;
    taken.push(box);
    out.add(row);
  }
  return out;
}
