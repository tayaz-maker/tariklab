import type { Weather } from "../core/types.ts";

// One deliberate palette: a dark neon city. The ground is night-blue stone and slate, so that
// lamplight, lit windows and the neon over the shop doors carry the picture; plaster, awnings,
// clothes and fruit keep their own warm colours against it.
export const PAL = {
  seaDeep: "#07172b",
  seaMid: "#0d2744",
  seaLight: "#1b4a6b",
  foam: "#bfe9f2",
  cobble: ["#3b3647", "#403b4d", "#37323f"],
  cobbleJoint: "#24202c",
  alley: ["#34303d", "#383443", "#302c38"],
  /** the square: field, inner rose, rose and banding, border course */
  plaza: ["#4b4659", "#524c60", "#47425a", "#4e4960"],
  plazaJoint: "#2b2735",
  brick: ["#6b3d3e", "#743f40", "#613638"],
  brickJoint: "#3e2226",
  quay: ["#4a5160", "#525a6a", "#434a58"],
  quayJoint: "#2c313c",
  quayWall: "#2d3340",
  coping: "#6c7586",
  pier: ["#5e4636", "#664c3a", "#553f30"],
  pierJoint: "#33261d",
  yard: "#2b2835",
  bridge: "#535a68",
  grass: "#24503f",
  grass2: "#204a3a",
  kerb: "#8b84a6",
  asphalt: "#2b2835",
  under: "#3b3936",
  leaf: ["#3f6f37", "#57893f", "#76a64c", "#98c05c"],
  trunk: "#6b513b",
  roofTile: "#a3473a",
  roofFlat: "#8d8882",
  trim: "#f4ecd9",
  glass: "#1f2f45",
  glassHi: "#6fa3c8",
  lamp: "#ffd58a",
  wood: "#7a5638",
  woodDark: "#5a3f29",
  iron: "#2f3238",
  ink: "#111a2b",
  paper: "#f6efdc",
  accent: "#f0b445",
  tea: "#b5351f",
} as const;

export const SKIN = ["#f2d2ae", "#e5ba90", "#d09d70", "#b27b52", "#8b5b3a"];
export const HAIR = ["#1d1b1c", "#3b2b20", "#5e3f29", "#84472a", "#b38f55", "#9d9c98", "#e6e3dc"];
export const TOPS = [
  "#ece5d2", "#2f4b6e", "#3d7393", "#c5452f", "#dc8c2e", "#6d513c", "#8f4d6e",
  "#3f7f5c", "#e6bd3f", "#5c616e", "#d77092", "#a43f3f", "#4f9ca5", "#f3f1eb",
];
export const BOTTOMS = ["#2c3549", "#4b4139", "#6d7079", "#202025", "#a59476", "#5c3b50"];
export const COATS = ["#8a7a5c", "#8e9096", "#d99a4a", "#2b2a2c", "#f1eee6", "#1c1c1f"];

type Key = [number, number, number, number];
const KEYS: Key[] = [
  [0, 66, 82, 142], [300, 68, 84, 144], [345, 124, 112, 152], [390, 238, 188, 162], [450, 255, 238, 216],
  [540, 255, 255, 255], [960, 255, 255, 255], [1080, 255, 228, 184], [1170, 240, 154, 124], [1215, 152, 112, 152],
  [1260, 84, 92, 150], [1320, 66, 82, 142], [1440, 66, 82, 142],
];

export type Light = { r: number; g: number; b: number; dark: number; css: string };

/** The colour the whole scene is multiplied by, and how dark it is (0 day … 1 night). */
export function daylight(tod: number, weather: Weather, raining: boolean): Light {
  let i = 0;
  while (i < KEYS.length - 2 && tod >= KEYS[i + 1][0]) i++;
  const a = KEYS[i],
    b = KEYS[i + 1],
    t = Math.max(0, Math.min(1, (tod - a[0]) / (b[0] - a[0])));
  let r = a[1] + (b[1] - a[1]) * t,
    g = a[2] + (b[2] - a[2]) * t,
    bl = a[3] + (b[3] - a[3]) * t;
  const dark = Math.max(0, Math.min(1, (205 - (r + g + bl) / 3) / 105));
  const k = raining ? [0.74, 0.8, 0.88] : weather.kind !== "clear" ? [0.9, 0.92, 0.96] : [1, 1, 1];
  r *= k[0];
  g *= k[1];
  bl *= k[2];
  return { r, g, b: bl, dark, css: `rgb(${Math.round(r)},${Math.round(g)},${Math.round(bl)})` };
}
