/**
 * The ten doors of the hall at the top of the home page, as they stand in its wide photograph.
 * Computed from the camera of scripts/kapak-studyo/salon.py (kind "genis").
 */
const LEFT = ["fetret", "cete-savaslari", "tc-sim", "son-kasaba", "addicted"];
const RIGHT = ["racon", "apartman", "social-engine", "hanedanian", "tc-sim-boardworld"];

/** salon.py: camera height and place, lens over sensor, shift; the doors' plane, size and distances. */
const EYE = 1.75;
const BACK = 4.6;
const LENS = 26 / 36;
const SHIFT = -0.045;
const RATIO = 2240 / 1260;
const PLANE = 3.44;
const FIRST = 2.3;
const STEP = 4;
const WIDTH = 2.24;
const HEIGHT = 3.3;

/** A point of the hall in percent of the photograph. */
function project(x: number, y: number, z: number): [number, number] {
  const far = y + BACK;
  return [(0.5 + (LENS * x) / far) * 100, (0.5 - ((LENS * (z - EYE)) / far - SHIFT) * RATIO) * 100];
}

export const HALL_DOORS = [LEFT, RIGHT].flatMap((side, s) =>
  side.map((slug, i) => {
    const sign = s === 0 ? -1 : 1;
    const y = FIRST + STEP * i;
    const points: Array<[number, number]> = [];
    points.push(project(sign * PLANE, y - WIDTH / 2, 0));
    for (let k = 0; k <= 12; k++) {
      const angle = Math.PI - (Math.PI * k) / 12;
      points.push(project(sign * PLANE, y + (WIDTH / 2) * Math.cos(angle), HEIGHT - WIDTH / 2 + (WIDTH / 2) * Math.sin(angle)));
    }
    points.push(project(sign * PLANE, y + WIDTH / 2, 0));
    const xs = points.map(([x]) => x);
    const ys = points.map(([, v]) => v);
    const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const inside = points.map(([x, v]) => `${(((x - left) / (right - left)) * 100).toFixed(1)}% ${(((v - top) / (bottom - top)) * 100).toFixed(1)}%`);
    return {
      slug,
      box: { left: `${left.toFixed(2)}%`, top: `${top.toFixed(2)}%`, width: `${(right - left).toFixed(2)}%`, height: `${(bottom - top).toFixed(2)}%` },
      shape: `polygon(${inside.join(", ")})`,
    };
  }),
);
