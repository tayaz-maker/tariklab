// Where the arrow towards the next goal stands while the goal is out of sight: at the edge of what the cards and the buttons
// leave free of the picture.

/** How far in from each side of the screen the free part begins. */
export type Free = { l: number; r: number; t: number; b: number };

/** The goal lies (dx, dy) away from the middle of a screen of W by H. null: it is in sight, or there is no room for an arrow. */
export function wayPoint(dx: number, dy: number, W: number, H: number, free: Free): { x: number; y: number } | null {
  // a line from the middle to the goal, cut where the free part ends. The middle itself always counts as free: with many cards
  // on a short screen the line would otherwise be cut behind it, and the arrow come out on the far side
  const x0 = Math.min(-24, free.l - W / 2),
    x1 = Math.max(24, W / 2 - free.r),
    y0 = Math.min(-24, free.t - H / 2),
    y1 = Math.max(24, H / 2 - free.b),
    bottom = H - free.b;
  if ((dx > x0 && dx < x1 && dy > y0 && dy < y1) || free.t > bottom) return null;
  const k = Math.min(1, dx > 0 ? x1 / dx : dx < 0 ? x0 / dx : 1, dy > 0 ? y1 / dy : dy < 0 ? y0 / dy : 1);
  // then up or down until it is clear of the cards above and of what is being said below
  return { x: W / 2 + dx * k, y: Math.max(free.t, Math.min(bottom, H / 2 + dy * k)) };
}
