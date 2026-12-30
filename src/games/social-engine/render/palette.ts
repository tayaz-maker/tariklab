import type { Weather } from "../core/types.ts";

// The colours people are made of, and the colour of the light through the day. Everything is clear and warm by day;
// the night is violet, so that lamps, windows and neon carry it.
export const SKIN = ["#ffd9b0", "#f2bd8e", "#d99a68", "#b4754a", "#8a5236"];
export const HAIR = ["#2a2030", "#4a2f24", "#7a4a2a", "#b5522c", "#e0b050", "#a9a6b8", "#f0ecf4", "#7b7486"];
export const TOPS = [
  "#fff0d0", "#2f5fc0", "#3f9ad8", "#e2453a", "#ff9a2e", "#a5683c", "#a94fc0",
  "#2fa866", "#ffcf3a", "#6f78a0", "#ff6fa8", "#c02f4a", "#25b0ae", "#ffffff",
];
export const BOTTOMS = ["#33488a", "#6a4a3c", "#8088ac", "#352c4a", "#d0ae78", "#7f3f78"];
export const COATS = ["#c09050", "#8f96b8", "#e08a34", "#3f3a5c", "#f2ead8", "#2c2540"];

type Key = [minute: number, r: number, g: number, b: number];
const KEYS: Key[] = [
  [0, 82, 68, 164], [300, 88, 74, 168], [345, 158, 116, 178], [390, 255, 196, 168], [450, 255, 238, 218],
  [540, 255, 255, 255], [1000, 255, 255, 255], [1090, 255, 234, 200], [1155, 255, 196, 158], [1205, 204, 126, 172],
  [1260, 104, 82, 172], [1320, 82, 68, 164], [1440, 82, 68, 164],
];

export type Light = { r: number; g: number; b: number; dark: number; css: string };

/** The colour the whole scene is multiplied by, and how dark it is (0 day … 1 night). */
export function daylight(tod: number, weather: Weather, raining: boolean): Light {
  let i = 0;
  while (i < KEYS.length - 2 && tod >= KEYS[i + 1][0]) i++;
  const a = KEYS[i],
    b = KEYS[i + 1],
    u = Math.max(0, Math.min(1, (tod - a[0]) / (b[0] - a[0]))),
    t = u * u * (3 - 2 * u);
  let r = a[1] + (b[1] - a[1]) * t,
    g = a[2] + (b[2] - a[2]) * t,
    bl = a[3] + (b[3] - a[3]) * t;
  const dark = Math.max(0, Math.min(1, ((raining ? 255 : 208) - (r + g + bl) / 3) / 100 + (raining ? 0.24 : 0)));
  const k = raining ? [0.74, 0.81, 0.95] : weather.kind !== "clear" ? [0.95, 0.96, 0.99] : [1, 1, 1];
  r *= k[0];
  g *= k[1];
  bl *= k[2];
  return { r, g, b: bl, dark, css: `rgb(${Math.round(r)},${Math.round(g)},${Math.round(bl)})` };
}
