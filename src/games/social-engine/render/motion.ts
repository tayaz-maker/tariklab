// Presentation time in real milliseconds. None of these change the simulation clock.
export const MOTION = {
  press: 160, settle: 320, notice: 2560,
  walk: 360, run: 240, skid: 400, door: 240,
  pay: 720, collect: 880, number: 1600, heart: 1120, cloud: 1440,
  level: 1440, die: 640, verdict: 1600, speech: 16,
  toast: 3200, morning: 4160, open: 800, sleep: 1120, wake: 640, farewell: 2560, pause: 640,
} as const;

/** A stride advances with ground covered, including between simulation ticks.
 * Two pixels per drawing keep the supporting foot planted for four drawings.
 * This is local to a camera. A cut to another street starts with both feet down. */
export function footfall() {
  const last = new Map<string, { x: number; y: number; distance: number; at: number }>();
  return (id: string, x: number, y: number, t: number): number => {
    const from = last.get(id);
    let distance = 4;
    if (from && t >= from.at && t - from.at < 400) {
      const gap = Math.hypot(x - from.x, y - from.y);
      if (gap < 1.5) distance = (from.distance + gap * 20) % 16;
    }
    last.set(id, { x, y, distance, at: t });
    return Math.floor(distance / 2) / 2;
  };
}

/** A single, continuous recovery instead of a character blinking out of sight. */
export const impactAlpha = (left: number, still: boolean): number =>
  left > 0 ? still ? 0.86 : 1 - 0.32 * Math.min(1, left / 0.9) : 1;

/** No need to keep a whole career's sales until the next conversation. */
export function trimNumbers(lines: { born: number }[], now: number): void {
  while (lines.length && (lines.length > 13 || now - lines[0].born > MOTION.number)) lines.shift();
}
