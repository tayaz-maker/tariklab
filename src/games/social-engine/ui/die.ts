import { MOTION } from "../render/motion.ts";
// The die that decides. It tumbles in over the conversation, knocks on the table and comes to rest with a six up if the
// roll held and a one if it did not. Each frame is a real cube, turned and drawn pixel by pixel: for every pixel a ray
// is sent into it and asks which face it meets, and whether there is a pip there.
import { OUT, Pix, blend, dk, hex, lt, type Ink } from "../render/pix.ts";
import { word } from "../render/font.ts";

const N = 34, // the picture's side
  R = 9.2; // half the cube's edge
type M3 = number[];
const mul = (a: M3, b: M3): M3 => [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]));
const turn = (x: number, y: number, z: number): M3 => {
  const [a, b, c] = [x, y, z].map(Math.cos),
    [p, q, r] = [x, y, z].map(Math.sin);
  return mul(mul([1, 0, 0, 0, a, -p, 0, p, a], [b, 0, q, 0, 1, 0, -q, 0, b]), [c, -r, 0, r, c, 0, 0, 0, 1]);
};
const PIPS: Record<number, [number, number][]> = {
  1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};
const CREAM = hex("#fff6e2"),
  RED = hex("#d8283c"),
  PIP = hex("#2a1640");

/** The cube turned by `m`, lit from the upper left. The face up in its own frame (−y) carries `up`. */
function cube(m: M3, up: number): Pix {
  const g = new Pix(N, N),
    faces: [number, number, number][] = [[1, -1, up], [1, 1, 7 - up], [2, -1, up === 6 || up === 1 ? 2 : 6], [2, 1, up === 6 || up === 1 ? 5 : 1], [0, 1, 3], [0, -1, 4]];
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      // the ray in the cube's own frame: the turning undone
      const px = x + 0.5 - N / 2,
        py = y + 0.5 - N / 2,
        o = [0, 1, 2].map((i) => m[i] * px + m[3 + i] * py + m[6 + i] * -40),
        d = [m[6], m[7], m[8]];
      let near = -1e9,
        far = 1e9,
        axis = 0;
      for (let i = 0; i < 3; i++) {
        if (Math.abs(d[i]) < 1e-6) {
          if (Math.abs(o[i]) > R) far = -1e9;
          continue;
        }
        const a = (-R - o[i]) / d[i],
          b = (R - o[i]) / d[i];
        if (Math.min(a, b) > near) {
          near = Math.min(a, b);
          axis = i;
        }
        far = Math.min(far, Math.max(a, b));
      }
      if (near > far) continue;
      const hit = [0, 1, 2].map((i) => o[i] + d[i] * near),
        side = Math.sign(hit[axis]),
        value = faces.find((f) => f[0] === axis && f[1] === side)![2],
        [u, v] = axis === 0 ? [hit[2], hit[1]] : axis === 1 ? [hit[0], hit[2]] : [hit[0], hit[1]],
        n = [m[axis], m[3 + axis], m[6 + axis]].map((k) => k * side),
        lit = -0.45 * n[0] - 0.75 * n[1] - 0.5 * n[2];
      let k: Ink = lit > 0.62 ? CREAM : lit > 0.2 ? dk(CREAM, 0.8) : dk(CREAM, 1.9);
      if (Math.abs(u) > R - 1.1 || Math.abs(v) > R - 1.1) k = lit > 0.62 ? lt(k, 1) : blend(k, hex("#c8a878"), 0.4);
      const big = value === 1;
      for (const [a, b] of PIPS[value]) if ((u - a * 4.6) ** 2 + (v - b * 4.6) ** 2 < (big ? 8 : 3.6)) k = big ? RED : PIP;
      g.p(x, y, k);
    }
  return g.line(OUT);
}

const TUMBLE = 14;
const frames = new Map<number, HTMLCanvasElement[]>();
/** Every frame of a roll that ends with `up` on top, made the first time it is needed. */
function rollOf(up: number): HTMLCanvasElement[] {
  let f = frames.get(up);
  if (!f) {
    f = Array.from({ length: TUMBLE + 1 }, (_, i) => dieAt(up, 1 - i / TUMBLE).canvas());
    frames.set(up, f);
  }
  return f;
}
/** The die that will end with `up` on top, with this much of its tumble still to come (0: at rest). */
export function dieAt(up: number, togo: number): Pix {
  const left = togo ** 1.5; // it slows as it comes to rest
  // seen from above: the top face and two sides
  return cube(mul(turn(0.62, 0, 0), mul(turn(0, 0, left * 9.4), mul(turn(left * -7.8, 0, 0), turn(0, 0.62 + left * 3.1, 0)))), up);
}


/** Roll it in `box` (an empty element over the conversation). */
export function rollDie(box: HTMLElement, ok: boolean, verdict: () => void): void {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches,
    up = ok ? 6 : 1,
    all = rollOf(up),
    cv = document.createElement("canvas"),
    c = cv.getContext("2d")!,
    said = word(ok ? "TUTTU" : "OLMADI", hex(ok ? "#7dffb0" : "#ff8a96"), OUT).canvas(),
    tag = document.createElement("canvas");
  cv.width = cv.height = N;
  tag.width = said.width;
  tag.height = said.height;
  tag.getContext("2d")!.drawImage(said, 0, 0);
  tag.className = "verdict";
  tag.style.width = `${said.width * 3}px`;
  tag.style.height = `${said.height * 3}px`;
  box.innerHTML = "";
  box.append(cv, tag);
  box.hidden = false;
  box.className = `die ${ok ? "ok" : "no"}`;
  const show = (i: number) => {
    c.clearRect(0, 0, N, N);
    c.drawImage(all[i], 0, 0);
  };
  const land = () => {
    show(TUMBLE);
    cv.style.transform = "";
    box.classList.add("landed");
    verdict();
    box.dataset.t = String(window.setTimeout(() => (box.hidden = true), MOTION.verdict));
  };
  window.clearTimeout(Number(box.dataset.t));
  if (still) return land();
  const t0 = performance.now(),
    step = (now: number): void => {
      if (box.hidden || cv.parentElement !== box) return; // another roll has taken the table
      const k = Math.max(0, now - t0) / MOTION.die; // a frame may carry a time a hair older than the press that began the roll
      if (k >= 1 || matchMedia("(prefers-reduced-motion: reduce)").matches) return land();
      show(Math.min(TUMBLE, Math.floor(k * TUMBLE)));
      // in from the left, three knocks on the table, each lower than the last
      const hop = [[0, 0.27, 74], [0.27, 0.49, 40], [0.49, 0.66, 20], [0.66, 0.79, 9], [0.79, 1, 3]].find(([a, b]) => k >= a && k < b)!,
        u = (k - hop[0]) / (hop[1] - hop[0]);
      cv.style.transform = `translate(${Math.round((1 - k) ** 2 * -190)}px, ${Math.round(-4 * u * (1 - u) * hop[2])}px)`;
      requestAnimationFrame(step);
    };
  requestAnimationFrame(step);
}
