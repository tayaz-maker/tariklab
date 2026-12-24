/**
 * The ten doors of the hall at the top of the home page, as they stand in its two photographs.
 * Computed from the cameras of scripts/kapak-studyo/salon.py ("genis" for wide windows, "dik" for phones held upright).
 */
const LEFT = ["fetret", "cete-savaslari", "tc-sim", "son-kasaba", "addicted"];
const RIGHT = ["racon", "apartman", "social-engine", "hanedanian", "tc-sim-boardworld"];

/** salon.py: how far back the camera stands, lens over sensor, shift; a photograph measures across or down, by its longer side. */
type Camera = { back: number; across: number; down: number; shift: number };
const WIDE: Camera = { back: 4.6, across: 26 / 36, down: (26 / 36) * (2240 / 1260), shift: -0.045 * (2240 / 1260) };
const TALL: Camera = { back: 5.4, across: (24 / 36) * (1920 / 1080), down: 24 / 36, shift: -0.02 };
/** The height of the eye; the doors' plane, size and distances. */
const EYE = 1.75;
const PLANE = 3.44;
const FIRST = 2.3;
const STEP = 4;
const WIDTH = 2.24;
const HEIGHT = 3.3;

/** On a phone a door seen from the side is a strip. The first three on each wall reach as far as a finger needs. */
const REACH = [[0, 9.2], [9.2, 21.8], [21.8, 30]] as const;

/** A point of the hall in percent of the photograph. */
function project(camera: Camera, x: number, y: number, z: number): [number, number] {
  const far = y + camera.back;
  return [(0.5 + (camera.across * x) / far) * 100, (0.5 - ((camera.down * (z - EYE)) / far - camera.shift)) * 100];
}

function outline(camera: Camera, sign: number, y: number) {
  const points: Array<[number, number]> = [project(camera, sign * PLANE, y - WIDTH / 2, 0)];
  for (let k = 0; k <= 12; k++) {
    const angle = Math.PI - (Math.PI * k) / 12;
    points.push(project(camera, sign * PLANE, y + (WIDTH / 2) * Math.cos(angle), HEIGHT - WIDTH / 2 + (WIDTH / 2) * Math.sin(angle)));
  }
  points.push(project(camera, sign * PLANE, y + WIDTH / 2, 0));
  return points;
}

function bounds(points: Array<[number, number]>) {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, v]) => v);
  return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
}

const box = ({ left, right, top, bottom }: ReturnType<typeof bounds>) => ({
  left: `${left.toFixed(2)}%`,
  top: `${top.toFixed(2)}%`,
  width: `${(right - left).toFixed(2)}%`,
  height: `${(bottom - top).toFixed(2)}%`,
});

export const HALL_DOORS = [LEFT, RIGHT].flatMap((side, s) =>
  side.map((slug, i) => {
    const sign = s === 0 ? -1 : 1;
    const y = FIRST + STEP * i;
    const points = outline(WIDE, sign, y);
    const edge = bounds(points);
    const inside = points.map(([x, v]) => `${(((x - edge.left) / (edge.right - edge.left)) * 100).toFixed(1)}% ${(((v - edge.top) / (edge.bottom - edge.top)) * 100).toFixed(1)}%`);
    const reach = REACH[i];
    return {
      slug,
      box: box(edge),
      shape: `polygon(${inside.join(", ")})`,
      tall: reach ? box({ ...bounds(outline(TALL, sign, y)), left: sign < 0 ? reach[0] : 100 - reach[1], right: sign < 0 ? reach[1] : 100 - reach[0] }) : null,
    };
  }),
);
