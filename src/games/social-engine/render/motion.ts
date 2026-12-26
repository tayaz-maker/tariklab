// Presentation time in real milliseconds. None of these change the simulation clock.
export const MOTION = {
  press: 160, settle: 320, notice: 2560,
  walk: 360, run: 240, skid: 400, door: 240,
  pay: 720, collect: 880, number: 1600, heart: 1120, cloud: 1440,
  level: 1440, die: 640, verdict: 1600, speech: 16,
  toast: 3200, morning: 4160, open: 800, sleep: 1120, wake: 640, farewell: 2560, pause: 640,
} as const;

/** No need to keep a whole career's sales until the next conversation. */
export function trimNumbers(lines: { born: number }[], now: number): void {
  while (lines.length && (lines.length > 13 || now - lines[0].born > MOTION.number)) lines.shift();
}
