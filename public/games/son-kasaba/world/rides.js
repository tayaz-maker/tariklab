// Everything on wheels. Each one is built standing at 0, looking along x, metres.
import { MAT, blend } from "./kit.js";

const TYRE = "#1f1f22",
  GLASS = "#26303a",
  SEE = { mat: MAT.metal, q: 0 };
const wheel = (k, x, z, r = 0.36, wide = 0.24) => {
  k.push(x, r, z, 0, Math.PI / 2);
  k.tube(0, -wide / 2, 0, r, r, wide, 10, TYRE);
  k.tube(0, -wide / 2 - 0.01, 0, r * 0.5, r * 0.5, wide + 0.02, 8, "#b9bcbe");
  k.pop();
};
const wheels = (k, xs, z, r, wide) => {
  for (const x of xs) for (const s of [-1, 1]) wheel(k, x, s * z, r, wide);
};
/** A body whose outline runs along x and is pulled across z; `outline` counter-clockwise seen from +z. */
function body(k, outline, half, color, { inset = 0, o = {} } = {}) {
  const n = outline.length,
    mid = outline.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n], [0, 0]);
  const wide = (p) => half - inset * Math.max(0, (p[1] - 0.9) / 1.2);
  for (const s of [1, -1])
    for (let i = 0; i < n; i++) {
      const a = outline[i],
        b = outline[(i + 1) % n];
      if (s > 0) k.tri([a[0], a[1], wide(a)], [b[0], b[1], wide(b)], [mid[0], mid[1], half], color, o);
      else k.tri([b[0], b[1], -wide(b)], [a[0], a[1], -wide(a)], [mid[0], mid[1], -half], color, o);
    }
  for (let i = 0; i < n; i++) {
    const a = outline[i],
      b = outline[(i + 1) % n];
    k.quad([a[0], a[1], wide(a)], [a[0], a[1], -wide(a)], [b[0], b[1], -wide(b)], [b[0], b[1], wide(b)], color, o);
  }
}
const lamps = (k, x, y, z, back) => {
  for (const s of [-1, 1]) {
    k.box(x, y, s * z, 0.08, 0.17, 0.26, "#fff1cf", { mat: MAT.lamp, bare: "" });
    k.box(back, y + 0.05, s * z, 0.07, 0.16, 0.2, "#ff3b22", { mat: MAT.lamp, bare: "" });
  }
};
/** The small square car every village has three of. */
export function car(k, color = "#b9352c") {
  body(k, [[-1.95, 0.42], [1.95, 0.42], [2, 0.78], [1.9, 0.92], [1, 0.98], [-1.75, 1], [-2, 0.86]], 0.8, color, { o: SEE });
  body(k, [[-1.7, 0.98], [1.02, 0.96], [0.46, 1.44], [-1.05, 1.47]], 0.74, GLASS, { inset: 0.12, o: { mat: MAT.metal } });
  k.box(-0.32, 1.44, 0, 1.5, 0.07, 1.24, color, { bare: "d", ...SEE });
  for (const s of [-1, 1]) for (const x of [-0.98, -0.32, 0.42]) k.bar([x, 0.98, s * 0.78], [x + (x > 0 ? -0.1 : 0.06), 1.45, s * 0.65], 0.07, color);
  k.box(0, 0.4, 0, 4.05, 0.13, 1.66, "#3a3a3d");
  wheels(k, [-1.25, 1.25], 0.74, 0.31, 0.2);
  lamps(k, 1.98, 0.62, 0.58, -1.99);
}
/** The minibus that is the village's only way out. */
export function minibus(k, color = "#f4f1e8", band = "#2b67a0") {
  body(k, [[-2.8, 0.45], [2.75, 0.45], [2.8, 1.05], [2.45, 1.35], [1.95, 2.35], [-2.65, 2.4], [-2.82, 2]], 0.98, color, { o: SEE });
  for (const s of [-1, 1]) {
    k.box(-0.05, 1.02, s * 0.985, 5.5, 0.2, 0.03, band, { bare: "" });
    for (const x of [-2.05, -1.05, -0.05, 0.95]) k.box(x, 1.45, s * 0.985, 0.86, 0.68, 0.03, GLASS, { bare: "", ...SEE });
    k.tri([1.55, 1.45, s * 1.0], [2.3, 1.45, s * 1.0], [1.55, 2.13, s * 1.0], GLASS, SEE);
    k.tri([2.3, 1.45, s * 1.0], [1.55, 1.45, s * 1.0], [1.55, 2.13, s * 1.0], GLASS, SEE);
  }
  k.quad([2.44, 1.42, 0.84], [2.44, 1.42, -0.84], [2.02, 2.26, -0.84], [2.02, 2.26, 0.84], GLASS, SEE);
  k.box(-0.3, 2.38, 0, 3.4, 0.12, 1.3, "#c9c6bd");
  wheels(k, [-1.75, 1.75], 0.9, 0.38, 0.24);
  lamps(k, 2.78, 0.75, 0.7, -2.82);
}
export function ambulance(k) {
  minibus(k, "#fbfbf7", "#d2352b");
  k.box(1.1, 2.4, 0, 0.36, 0.2, 1.1, "#3f86e0", { mat: MAT.lamp });
}
export function tractor(k, color = "#b8322a") {
  k.box(0.75, 0.75, 0, 1.75, 0.62, 0.72, color, { bare: "", ...SEE });
  k.box(1.66, 0.8, 0, 0.1, 0.5, 0.62, "#2b2b2e", { bare: "" });
  k.box(-0.5, 0.62, 0, 1.1, 0.5, 0.85, "#34383b", { bare: "" });
  k.box(-0.55, 1.15, 0, 0.5, 0.4, 0.5, "#2a2a2d", { bare: "" });
  for (const s of [-1, 1]) {
    wheel(k, -0.75, s * 0.78, 0.78, 0.36);
    wheel(k, 1.25, s * 0.62, 0.42, 0.22);
    k.box(-0.75, 1.42, s * 0.8, 1.15, 0.08, 0.42, color, { bare: "" });
    for (const x of [-1.05, 0.05]) k.bar([x, 1.1, s * 0.56], [x, 2.3, s * 0.52], 0.06, "#4b4f52");
  }
  k.box(-0.5, 2.28, 0, 1.55, 0.08, 1.35, color, { bare: "" });
  k.tube(1, 1.35, 0.24, 0.05, 0.05, 0.85, 6, "#3b3b3e");
  k.bar([0.1, 1.3, 0], [-0.12, 1.62, 0], 0.05, "#2a2a2d");
  lamps(k, 1.72, 1.12, 0.26, -1.2);
}
const cab = (k, x, color, tall = 2.5) => {
  body(k, [[x - 0.85, 0.6], [x + 0.85, 0.6], [x + 0.9, 1.35], [x + 0.62, tall], [x - 0.85, tall]].map((p) => p), 1.05, color, { o: SEE });
  k.quad([x + 0.9, 1.42, 0.92], [x + 0.9, 1.42, -0.92], [x + 0.66, tall - 0.2, -0.92], [x + 0.66, tall - 0.2, 0.92], GLASS, SEE);
  for (const s of [-1, 1]) k.box(x + 0.08, 1.45, s * 1.055, 0.95, 0.72, 0.03, GLASS, { bare: "", ...SEE });
  lamps(k, x + 0.9, 0.82, 0.78, -40);
};
/** A delivery truck in the company's colours. */
export function truck(k, color = "#2b67a0") {
  cab(k, 3.1, color, 2.75);
  k.box(-1, 0.85, 0, 6, 2.6, 2.25, "#efede5", { bare: "", mat: MAT.metal });
  k.box(-1, 2.5, 0, 6.03, 0.5, 2.28, color, { bare: "ud" });
  k.box(-0.6, 0.55, 0, 7, 0.32, 1.2, "#2e3033", { bare: "" });
  wheels(k, [-3, -1.9, 3], 0.98, 0.46, 0.3);
  for (const s of [-1, 1]) k.box(-4.02, 0.95, s * 0.9, 0.07, 0.2, 0.2, "#ff3b22", { mat: MAT.lamp, bare: "" });
}
/** A household on its way: beds, a wardrobe, a carpet, a chair on top. */
export function mover(k, color = "#3e7c86") {
  cab(k, 2.6, color, 2.5);
  k.box(-0.95, 0.85, 0, 5, 0.16, 2.2, "#8b6a45", { bare: "", mat: MAT.wood });
  for (const s of [-1, 1]) k.box(-0.95, 1, s * 1.07, 5, 0.62, 0.08, "#a27a4e", { bare: "", mat: MAT.wood, q: 1 });
  k.box(-2.75, 1, -0.2, 0.95, 1.75, 1.5, "#7a4d30", { mat: MAT.wood });
  k.box(-1.5, 1, 0.25, 1.2, 1, 1.3, "#c3463a");
  k.box(-1.5, 2, 0.25, 1.35, 0.24, 1.45, "#efe9db");
  k.box(-1.45, 2.24, 0.2, 1.3, 0.22, 1.4, "#6f93b4");
  k.box(0.1, 1, -0.3, 1.1, 0.85, 1.2, "#d9b368");
  k.box(0.15, 1.85, -0.2, 0.75, 0.75, 0.7, "#e6e2d8");
  k.push(-0.4, 2.62, 0.5, 0.4, 0);
  k.tube(0, -0.1, 0, 0.17, 0.17, 0.05, 8, "#9c3b34");
  k.pop();
  k.push(0.2, 1.3, 0.75, 0, 0);
  k.bar([-1.6, 0.9, 0], [1, 0.75, 0], 0.32, "#a3392f");
  k.pop();
  // A chair, legs in the air.
  k.box(0.15, 2.62, -0.2, 0.42, 0.05, 0.42, "#b98a55", { bare: "" });
  for (const [x, z] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) k.box(0.15 + x, 2.66, -0.2 + z, 0.05, 0.42, 0.05, "#b98a55");
  k.bar([-3.4, 1.05, 1.1], [-1.5, 2.55, 0.9], 0.05, "#e9e4d4");
  k.box(-0.6, 0.55, 0, 6.2, 0.32, 1.1, "#2e3033", { bare: "" });
  wheels(k, [-2.4, 2.5], 0.95, 0.44, 0.3);
}
export function digger(k) {
  k.box(0, 0, 0, 3.2, 0.7, 2.4, "#2b2a29", { bare: "" });
  k.box(-0.35, 0.8, 0, 2.6, 1, 2.1, "#e6a91f", { bare: "" });
  k.box(0.55, 1.8, 0.45, 1.1, 1.25, 1, GLASS, { bare: "", ...SEE });
  k.box(0.55, 3.02, 0.45, 1.2, 0.1, 1.1, "#e6a91f", { bare: "" });
  k.bar([0.6, 1.5, -0.4], [3.2, 3.9, -0.4], 0.42, "#e6a91f");
  k.bar([3.2, 3.9, -0.4], [4.6, 1.4, -0.4], 0.32, "#e6a91f");
  k.box(4.5, 0.6, -0.4, 0.95, 0.85, 1.1, "#5b5a57", { bare: "u" });
}
export const RIDES = {
  car0: (k) => car(k, "#a8322a"),
  car1: (k) => car(k, "#e9e6dd"),
  car2: (k) => car(k, "#3a6a92"),
  car3: (k) => car(k, "#c9b98f"),
  car4: (k) => car(k, "#4f7547"),
  van: (k) => minibus(k),
  coach: (k) => minibus(k, "#f7f2e6", "#b9322a"),
  tractor: (k) => tractor(k),
  truck: (k) => truck(k),
  mover: (k) => mover(k),
};
export { blend };
