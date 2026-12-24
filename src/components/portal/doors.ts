/**
 * Every game stands behind a door of its own. The doors are built in code and photographed in
 * scripts/kapak-studyo (Blender); this file says where in the photograph a door opens, and how.
 */

/** swing: leaves turn on their hinges. slide: leaves run into the wall. draw: hangings gather at the sides. */
export type DoorKind = "swing" | "single" | "slide" | "shutter" | "draw" | "eye" | "unfold";

export type Door = {
  kind: DoorKind;
  /** Opening as fractions of the square photograph. */
  left: number;
  top: number;
  width: number;
  height: number;
  /** What falls out when it opens. */
  light: string;
  /** Outline of an opening that is not a rectangle, in percent of the opening. */
  outline?: ReadonlyArray<readonly [number, number]>;
};

/** Metres of wall in one photograph, and how many of them lie below the threshold (studyo.py: FIELD, FLOOR). */
const FIELD = 4.4;
const FLOOR = 0.6;

function opening(width: number, height: number, foot = 0) {
  return {
    left: 0.5 - width / 2 / FIELD,
    top: 1 - (FLOOR + height) / FIELD,
    width: width / FIELD,
    height: (height - foot) / FIELD,
  };
}

/** The pointed arch of the council door: two circles that meet over the middle. */
function pointedArch(width: number, height: number, spring: number, steps = 14) {
  const half = width / 2;
  const rise = height - spring;
  const radius = (half * half + rise * rise) / (2 * half);
  const left: Array<[number, number]> = [[0, height]];
  for (let i = 0; i <= steps; i++) {
    const angle = (Math.asin(rise / radius) * i) / steps;
    left.push([radius - radius * Math.cos(angle), rise - radius * Math.sin(angle)]);
  }
  const right = left.slice(0, -1).map(([x, y]) => [width - x, y] as [number, number]);
  return [...left, ...right.reverse()].map(([x, y]) => [(x / width) * 100, (y / height) * 100] as const);
}

function circle(steps = 40) {
  return Array.from({ length: steps }, (_, i) => {
    const angle = (2 * Math.PI * i) / steps;
    return [50 + 50 * Math.cos(angle), 50 + 50 * Math.sin(angle)] as const;
  });
}

const PORTHOLE = 0.36;

export const DOORS: Record<string, Door> = {
  "cete-savaslari": { kind: "shutter", light: "#ff4a3d", ...opening(2.06, 2.86) },
  hanedanian: { kind: "draw", light: "#ff9b3d", ...opening(1.92, 2.46) },
  racon: { kind: "swing", light: "#ffb45c", ...opening(1.84, 2.62, 0.045) },
  fetret: { kind: "swing", light: "#ffb65a", ...opening(1.96, 2.98, 0.1), outline: pointedArch(1.96, 2.88, 1.76) },
  "social-engine": { kind: "slide", light: "#ffe6c0", ...opening(1.72, 2.72) },
  "tc-sim": { kind: "single", light: "#ffd08a", ...opening(1.3, 2.62, 0.014) },
  "tc-sim-boardworld": { kind: "unfold", light: "#59e0ff", ...opening(2, 2.8) },
  apartman: { kind: "slide", light: "#ffd79a", ...opening(1.96, 2.72) },
  addicted: {
    kind: "eye",
    light: "#ff4fb4",
    left: 0.5 - PORTHOLE / FIELD,
    top: 1 - (FLOOR + 1.76 + PORTHOLE) / FIELD,
    width: (2 * PORTHOLE) / FIELD,
    height: (2 * PORTHOLE) / FIELD,
    outline: circle(),
  },
  "son-kasaba": { kind: "swing", light: "#ffc07a", ...opening(2, 2.42) },
};

/** Two sizes of each photograph: one for the cards, one for the moment a door fills the screen. */
export const doorPhoto = (slug: string, size: 640 | 1440) => `/brand/kapi/${slug}-${size}.webp`;

const percent = (value: number) => `${(value * 100).toFixed(3)}%`;

/** The opening and its light as custom properties, for portal.css. */
export function doorStyle(door: Door): Record<string, string> {
  return {
    "--gap-left": percent(door.left),
    "--gap-top": percent(door.top),
    "--gap-width": percent(door.width),
    "--gap-height": percent(door.height),
    "--gap-light": door.light,
    ...(door.outline ? { "--gap-shape": `polygon(${door.outline.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(", ")})` } : {}),
  };
}

/** A leaf shows its own part of the photograph; x and width are fractions of the opening. */
export function leafStyle(door: Door, photo: string, x: number, width: number) {
  const w = door.width * width;
  const left = door.left + door.width * x;
  return {
    left: percent(x),
    width: percent(width),
    backgroundImage: `url(${photo})`,
    backgroundSize: `${percent(1 / w)} ${percent(1 / door.height)}`,
    backgroundPosition: `${percent(left / (1 - w))} ${percent(door.top / (1 - door.height))}`,
  };
}

/** How many leaves a door has and which part of the opening each covers. */
export const LEAVES: Record<DoorKind, ReadonlyArray<readonly [number, number]>> = {
  swing: [[0, 0.5], [0.5, 0.5]],
  slide: [[0, 0.5], [0.5, 0.5]],
  draw: [[0, 0.5], [0.5, 0.5]],
  unfold: [[0, 0.5], [0.5, 0.5]],
  single: [[0, 1]],
  shutter: [[0, 1]],
  eye: [],
};
