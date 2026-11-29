import type { Weather } from "../core/types.ts";

// One deliberate palette: sun-washed İstanbul plaster, terracotta roofs, deep strait
// water, and warm lamplight against a blue night.
export const PAL = {
  seaDeep: "#0f3f55",
  seaMid: "#176478",
  seaLight: "#2c8c97",
  foam: "#e9f4ee",
  cobble: ["#8f867a", "#99907f", "#857c70"],
  cobbleJoint: "#6e665b",
  alley: ["#7b766c", "#847e73", "#746f65"],
  plaza: ["#d2c3a3", "#dbcdae", "#c8b998"],
  plazaJoint: "#ab9c7c",
  brick: ["#bf8a69", "#c79473", "#b47f5f"],
  brickJoint: "#96684c",
  quay: ["#b9b2a3", "#c3bcad", "#aea797"],
  quayJoint: "#8f8878",
  quayWall: "#8c8474",
  pier: ["#a07a52", "#ab855b", "#936f49"],
  pierJoint: "#6d5034",
  asphalt: "#55565c",
  under: "#3b3936",
  grass: "#6f9a52",
  leaf: ["#3f6f37", "#57893f", "#76a64c", "#98c05c"],
  trunk: "#6b513b",
  roofTile: "#b6553b",
  roofFlat: "#8d8882",
  trim: "#f4ecd9",
  glass: "#33485a",
  glassHi: "#6f8ea3",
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
