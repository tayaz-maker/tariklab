// What the land carries besides houses and trees: poles with their wires, dry stone walls,
// boulders, a fence along the road, and the sign at the entrance of the village. Small forms
// that give the valley its scale; they change with nothing but the light.
import { MOSQUE, PLACES, PROJECTS, chance, inField, mainRoad, streamX } from "../village/plan.js";
import { nearWay } from "../village/nature.js";
import { MAT, blend } from "./kit.js";
import { heightAt } from "./land.js";
import { board } from "./places.js";

const built = (x, y, room) => [...Object.values(PLACES), MOSQUE, ...Object.values(PROJECTS)].some((b) => Math.hypot(x - b.x, y - b.y) < Math.max(b.w, b.d) / 2 + room);

/* ---- wires over the land ---- */
function pole(k, x, y, turn, tall) {
  k.at(x, heightAt(x, y) - 0.4, -y, turn, () => {
    k.tube(0, 0, 0, 0.17, 0.11, tall + 0.4, 6, "#6f5a43", { mat: MAT.wood, q: 2 });
    for (const up of [tall - 0.35, tall - 1.15]) k.box(0, up, 0, up > tall - 1 ? 2.3 : 1.6, 0.14, 0.12, "#5d4a37", { bare: "" });
    for (const u of [-1.05, 0, 1.05]) k.tube(u, tall - 0.2, 0, 0.07, 0.05, 0.2, 5, "#d8d4c8");
  });
}
function line(k, points, tall) {
  const turnAt = points.map((_, i) => {
    const [ax, ay] = points[Math.max(0, i - 1)],
      [bx, by] = points[Math.min(points.length - 1, i + 1)];
    return Math.atan2(by - ay, bx - ax) + Math.PI / 2;
  });
  points.forEach(([x, y], i) => pole(k, x, y, turnAt[i], tall));
  for (let i = 1; i < points.length; i++)
    for (const u of [-1.05, 0, 1.05]) {
      const tip = (j) => {
          const [x, y] = points[j],
            a = turnAt[j];
          return [x + Math.cos(a) * u, heightAt(x, y) - 0.4 + tall + 0.05, -(y + Math.sin(a) * u)];
        },
        [a, b] = [tip(i - 1), tip(i)],
        cut = 7;
      let last = a;
      for (let q = 1; q <= cut; q++) {
        const t = q / cut,
          p = a.map((v, n) => v + (b[n] - v) * t);
        // A wire hangs; tight in winter, slack in August. This is an ordinary day.
        p[1] -= 4 * t * (1 - t) * 1.15;
        k.bar(last, p, 0.035, "#23262b");
        last = p;
      }
    }
}

/* ---- stones ---- */
const ROCK = ["#8d877b", "#7d786e", "#9a9080", "#86806f"];
/** A boulder: a box somebody has knocked the corners off. */
function rock(k, x, y, r, seed) {
  const n = 7,
    rings = [[0.72, -0.35], [1, 0.12], [0.82, 0.55], [0.34, 0.86]],
    turn = chance(seed, 611) * 6.28,
    [sx, sz] = [0.75 + chance(seed, 612) * 0.6, 0.7 + chance(seed, 613) * 0.5],
    at = (j, i) => {
      const a = (i / n) * 6.2832 + chance(seed + j * 7 + (i % n), 614) * 0.5,
        q = rings[j][0] * (0.78 + 0.44 * chance(seed + j * 13 + (i % n), 615));
      return [Math.cos(a) * q * r * sx, rings[j][1] * r * (0.85 + 0.3 * chance(seed + j + (i % n) * 3, 616)), Math.sin(a) * q * r * sz];
    },
    color = blend(ROCK[seed % 4], "#6f7257", chance(seed, 617) * 0.35);
  k.at(x, heightAt(x, y), -y, turn, () => {
    for (let j = 0; j < rings.length - 1; j++)
      for (let i = 0; i < n; i++) {
        const [a, b, c, d] = [at(j, i), at(j, i + 1), at(j + 1, i + 1), at(j + 1, i)];
        k.tri(b, a, d, color, { shade: 0.82 + 0.18 * j });
        k.tri(b, d, c, color, { shade: 0.86 + 0.14 * j });
      }
    const top = [0, r * 0.98, 0];
    for (let i = 0; i < n; i++) k.tri(at(3, i + 1), at(3, i), top, blend(color, "#b9b29c", 0.25));
  });
}
/** A dry stone wall that follows the ground and has lost a stone here and there. */
function drystone(k, points, seed, { tall = 0.82, thick = 0.52, gap = null } = {}) {
  let n = 0;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1],
      [bx, by] = points[i],
      l = Math.hypot(bx - ax, by - ay),
      cut = Math.max(1, Math.round(l / 1.9)),
      turn = Math.atan2(by - ay, bx - ax);
    for (let q = 0; q < cut; q++, n++) {
      const t = (q + 0.5) / cut,
        x = ax + (bx - ax) * t,
        y = ay + (by - ay) * t,
        c = chance(seed + n, 621);
      if (c < 0.05 || (gap && Math.hypot(x - gap[0], y - gap[1]) < 2.6)) continue;
      const up = tall * (0.78 + 0.34 * chance(seed + n, 622));
      k.at(x, heightAt(x, y) - 0.45, -y, turn + (c - 0.5) * 0.05, () => {
        k.box(0, 0, (chance(seed + n, 623) - 0.5) * 0.1, l / cut + 0.1, up + 0.45, thick, "#a3977f", { mat: MAT.stone, bare: "d", seed: n % 200 });
        if (c > 0.6) k.box((c - 0.8) * 2, up + 0.42, 0, 0.6, 0.2, thick * 0.8, "#b0a48c", { mat: MAT.stone, bare: "d" });
      });
    }
  }
}
function fence(k, x0, x1, off) {
  let last = null;
  for (let x = x0; x <= x1; x += 2.7) {
    const y = mainRoad(x) + off;
    if (Math.abs(x - streamX(y)) < 9) {
      last = null;
      continue;
    }
    const at = [x, heightAt(x, y), -y];
    k.box(at[0], at[1] - 0.3, at[2], 0.15, 1.5 + (chance(Math.round(x * 3), 631) - 0.5) * 0.2, 0.15, "#8b7355", { mat: MAT.wood, bare: "d" });
    if (last) for (const up of [0.5, 0.95]) k.bar([last[0], last[1] + up, last[2]], [at[0], at[1] + up, at[2]], 0.085, "#94795a", { mat: MAT.wood });
    last = at;
  }
}

export function buildLand(k) {
  k.obj = 0;
  // Power comes over the shoulder of the hill and down to the village.
  line(k, [[138, -14], [134, 26], [129, 64], [126, 104], [128, 144], [136, 186]], 8.6);
  line(k, [[-152, -11], [-116, -10.5], [-80, -10], [-44, -9.6]].map(([x, y]) => [x, mainRoad(x) + y + 3.4]), 7.6);
  fence(k, -34, 28, -6.4);
  // The orchard has a wall round it and a gap for the cart.
  drystone(k, [[51, -17.5], [80, -19.5], [112, -21]], 11, { gap: [66, -18.5] });
  drystone(k, [[51, -17.5], [51.5, -34], [52, -52]], 71);
  drystone(k, [[112, -21], [113, -37], [112, -53]], 131);
  // Walls between the pastures on both slopes.
  drystone(k, [[-120, 118], [-104, 126], [-88, 131]], 211);
  drystone(k, [[104, 96], [118, 92], [134, 94]], 251);
  // Boulders where the slope is steep, by the water, and one in the meadow the children climb on.
  rock(k, 22, -26, 1.7, 3);
  rock(k, 24.6, -24.6, 0.9, 8);
  for (let i = 0, made = 0; i < 420 && made < 74; i++) {
    const high = i % 3 !== 0,
      x = high ? -140 + chance(i, 641) * 290 : streamX(-58 + chance(i, 642) * 240) + (i % 2 ? 1 : -1) * (5.6 + chance(i, 643) * 3),
      y = high ? 150 + chance(i, 644) * 66 : -58 + chance(i, 642) * 240;
    if (nearWay(x, y, 2) || inField(x, y, 2) || built(x, y, 5) || Math.abs(y + 8) < 7 || Math.abs(y - 38.4) < 5) continue;
    if (high && Math.abs(x - streamX(Math.min(y, 214))) < 7) continue;
    rock(k, x, y, (high ? 0.7 : 0.35) + chance(i, 645) ** 2 * (high ? 2.1 : 0.9), i + 20);
    made++;
  }
  // The sign at the entrance, turned a little towards those who arrive.
  const [sx, sy] = [-24, mainRoad(-24) - 7.6];
  k.at(sx, heightAt(sx, sy), -sy, 0.12, () => {
    for (const s of [-1.9, 1.9]) k.tube(s, -0.4, 0, 0.09, 0.09, 4.9, 7, "#c9cfd4");
    board(k, "plate", 0, 1.75, { z: 0.16, deep: 0.1, edge: "#c9cfd4" });
  });
}
