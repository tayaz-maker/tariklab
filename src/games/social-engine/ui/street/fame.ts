// The balcony, the matchbox and the paper, as they are looked at. What hangs on the line is a picture forty-four points wide, made of the thing it is
// a picture of and of the hour and the face it was taken with; nothing is loaded from anywhere. It comes after the first screen (core/late.ts).
import type { Fame, Look, World } from "../../core/types.ts";
import { DAY, clockText, dateText, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { tl } from "../../core/money.ts";
import { hash } from "../../core/rng.ts";
import { faceLook, portrait } from "../../render/folk.ts";
import { Pix, blend, dk, hex, lt } from "../../render/pix.ts";
import { BAKAN, TON } from "../../world/street/fame.ts";
import { ILAN, KOSE } from "../../world/street/paper.ts";
import { YAZ } from "../../world/family/match.ts";
import { hang, hangable, lineOf, liveWhy, goLive, lookers, pegs, remarkText, stepOf, takeDown, unOf } from "../../sim/street/fame.ts";
import { ADVERT, PRICE, columnWhy, issue, paperAct, readIt } from "../../sim/street/paper.ts";
import { join, joined, onCard, quit, show, strike, write } from "../../sim/family/match.ts";
import { momentView } from "../../sim/work/career.ts";
import { esc } from "../esc.ts";
import { icon } from "../icons.ts";
import { PH as H, PW as W, stamp } from "../scene.ts";
import { film, landing } from "../crime/nizam.ts";

const S = 44;
type Hung = Fame["as"][number];
const sky = (g: Pix, top: string, low: string, to = S): void => {
  for (let y = 0; y < to; y++) g.r(0, y, S, 1, blend(hex(top), hex(low), Math.min(1, Math.floor((y / to) * 6) / 5)));
};
const sea = (g: Pix, y: number, ink = "#2a6a8a", glint = "#9adcff"): void => {
  g.r(0, y, S, S - y, hex(ink));
  for (let k = 0; k < 9; k++) g.r((k * 17 + y) % 40, y + 2 + ((k * 5) % (S - y - 3)), 4, 1, hex(glint));
};
const room = (g: Pix, wall = "#c8a878", floor = "#8a5a3a"): void => void g.r(0, 0, S, S, hex(wall)).r(0, 31, S, 13, hex(floor)).r(0, 30, S, 1, dk(hex(floor)));
/** One's own face, as it was that day. */
function me(g: Pix, w: World, x: number, y: number, mood: "calm" | "glad" = "glad"): void {
  const f = portrait(faceLook(w.player.name, w.player.look), mood),
    ground = new Set<number>();
  // without the coloured ground a portrait stands on: what is seen along its edge above the shoulders
  for (let k = 0; k < 20; k++) for (const c of [f.at(0, k), f.at(1, k), f.at(k, 0), f.at(k, 1), f.at(k, 2), f.at(2, k)]) ground.add(c);
  for (let j = 0; j < f.h; j++) for (let i = 0; i < f.w; i++) if (!ground.has(f.at(i, j)) && x + i < S && y + j < S) g.p(x + i, y + j, f.at(i, j));
}
const DRAW: Record<string, (g: Pix, w: World, q: Hung, r: (j: number, n: number) => number) => void> = {
  cay: (g) => {
    room(g, "#7a4a6a", "#a86a3a");
    g.e(22, 36, 13, 4, hex("#e8f0ff")).e(22, 36, 9, 2, hex("#c0344a")).r(17, 14, 11, 20, hex("#bcd8ea")).r(18, 18, 9, 15, hex("#c04a20")).r(18, 18, 9, 2, hex("#e87a3a")).r(16, 21, 1, 5, hex("#7a4a6a")).r(28, 21, 1, 5, hex("#7a4a6a")).r(20, 15, 1, 16, hex("#ffffff")).l(31, 37, 38, 33, hex("#c8d0e4"));
    for (let k = 0; k < 4; k++) g.p(20 + (k % 2) * 2, 11 - k * 2, hex("#e8dcf0")).p(25 - (k % 2), 10 - k * 2, hex("#e8dcf0"));
  },
  batim: (g) => {
    sky(g, "#5a2a6a", "#ff9a5a", 28);
    g.e(22, 26, 9, 9, hex("#ffd98a")).e(22, 26, 6, 6, hex("#fff2d0"));
    sea(g, 28, "#6a3a6a", "#ffb87a");
    g.r(19, 29, 7, 1, hex("#fff2d0")).r(20, 32, 5, 1, hex("#ffd98a")).r(18, 36, 8, 1, hex("#ffd98a")).r(0, 40, 44, 4, hex("#2a1838")).r(6, 34, 2, 8, hex("#2a1838")).r(5, 33, 4, 1, hex("#2a1838"));
  },
  vapur: (g) => {
    sky(g, "#6ab0e0", "#d8f0ff", 27);
    sea(g, 27);
    g.r(3, 22, 30, 7, hex("#ffffff")).r(3, 27, 30, 3, hex("#2a4a7a")).r(8, 16, 18, 6, hex("#fff6ea")).r(14, 9, 5, 7, hex("#e8a040")).r(14, 9, 5, 2, hex("#2a1838"));
    for (let k = 0; k < 6; k++) g.r(9 + k * 3, 18, 2, 2, hex("#2a6a8a")).p(6 + k * 4, 25, hex("#2a4a7a"));
    // the one who got half of the simit
    g.r(33, 10, 5, 2, hex("#ffffff")).r(30, 8, 4, 1, hex("#ffffff")).r(37, 7, 4, 1, hex("#ffffff")).r(38, 10, 2, 1, hex("#ffb03a")).p(36, 10, hex("#130b1b"));
  },
  kedi: (g, _w, _q, r) => {
    room(g, "#5a4a8a", "#6a5a4a");
    const c = hex(["#e8903a", "#5a5470", "#fff2d0", "#3a3450", "#c8a878"][r(1, 5)]);
    g.e(22, 34, 11, 9, c).e(22, 21, 9, 8, c).r(14, 10, 4, 6, c).r(27, 10, 4, 6, c).r(15, 12, 2, 3, hex("#ff9ab0")).r(28, 12, 2, 3, hex("#ff9ab0")).r(17, 19, 3, 3, hex("#c8ff6a")).r(25, 19, 3, 3, hex("#c8ff6a")).r(18, 19, 1, 3, hex("#130b1b")).r(26, 19, 1, 3, hex("#130b1b")).r(21, 23, 3, 2, hex("#ff9ab0")).l(9, 22, 15, 23, hex("#fff6ea")).l(30, 23, 36, 22, hex("#fff6ea")).l(9, 26, 15, 25, hex("#fff6ea")).l(30, 25, 36, 26, hex("#fff6ea"));
    g.r(16, 29, 12, 1, dk(c)).e(35, 38, 6, 2, c);
  },
  tabak: (g, _w, _q, r) => {
    room(g, "#3a7a6a", "#c89a6a");
    g.e(22, 27, 17, 12, hex("#e8f0ff")).e(22, 27, 12, 8, hex("#ffffff")).e(18, 26, 7, 5, hex(["#c04a20", "#e8c05a", "#7a9a3a"][r(2, 3)])).e(27, 28, 6, 4, hex("#fff2a0")).r(25, 24, 3, 2, hex("#5fae58")).r(3, 16, 1, 20, hex("#c8d0e4")).r(2, 14, 3, 5, hex("#c8d0e4")).r(41, 14, 1, 22, hex("#c8d0e4"));
  },
  balik: (g) => {
    sky(g, "#6ab0e0", "#d8f0ff", 16);
    sea(g, 16);
    g.r(0, 32, 44, 12, hex("#8a8298")).r(10, 18, 24, 20, hex("#c0344a")).r(8, 16, 28, 4, hex("#e05a6a")).r(12, 38, 20, 2, hex("#8a2438"));
    for (let k = 0; k < 5; k++) g.e(13 + k * 5, 15 - (k % 2) * 3, 4, 2, hex("#c8d8ea")).r(16 + k * 5, 14 - (k % 2) * 3, 2, 3, hex("#8aa8c0")).p(11 + k * 5, 14 - (k % 2) * 3, hex("#130b1b"));
  },
  giysi: (g, w) => {
    room(g, "#c87a9a", "#7a3a5a");
    const c = hex(["#2f6fc0", "#c0344a", "#3f9a58", "#e8a040", "#6a4aa8", "#1c1430"][w.player.look.top % 6]);
    g.r(21, 4, 2, 4, hex("#c8d0e4")).l(12, 12, 22, 7, hex("#c8d0e4")).l(22, 7, 32, 12, hex("#c8d0e4")).r(12, 12, 20, 24, c).r(7, 13, 6, 18, dk(c)).r(31, 13, 6, 18, dk(c)).r(21, 12, 2, 24, dk(c, 2)).r(17, 12, 4, 6, lt(c)).r(24, 12, 4, 6, lt(c)).r(25, 22, 2, 2, hex("#ffd23f")).r(25, 28, 2, 2, hex("#ffd23f")).r(29, 34, 6, 5, hex("#ffffff")).r(30, 35, 4, 1, hex("#c0344a"));
  },
  sac: (g, w) => {
    room(g, "#9adcd0", "#3a8a7a");
    me(g, w, 9, 8);
    g.l(34, 30, 41, 22, hex("#c8d0e4")).l(34, 22, 41, 30, hex("#c8d0e4")).e(34, 33, 2, 2, hex("#c0344a")).e(41, 33, 2, 2, hex("#c0344a"));
  },
  ayna: (g, w) => {
    room(g, "#6a5a9a", "#4a3a6a");
    g.r(5, 3, 34, 36, hex("#c89a3a")).r(7, 5, 30, 32, hex("#9ac0d8"));
    me(g, w, 9, 9, "calm");
    g.l(9, 14, 16, 7, hex("#e8f6ff")).l(11, 15, 19, 7, hex("#e8f6ff"));
  },
  ev: (g, _w, _q, r) => {
    room(g, ["#8ac0a0", "#e0b080", "#9a9ad0"][r(3, 3)], "#8a5a3a");
    const c = hex(["#c0344a", "#2f6fc0", "#5fae58"][r(4, 3)]);
    g.r(6, 20, 32, 12, c).r(4, 23, 5, 12, dk(c)).r(35, 23, 5, 12, dk(c)).r(9, 27, 26, 6, lt(c)).r(21, 27, 1, 6, dk(c)).r(7, 35, 2, 3, hex("#4a2a1a")).r(35, 35, 2, 3, hex("#4a2a1a")).r(16, 5, 14, 10, hex("#8a5a3a")).r(17, 6, 12, 8, hex("#ffd98a")).e(23, 11, 3, 2, hex("#5fae58")).r(39, 6, 1, 26, hex("#4a3a2a")).r(36, 4, 7, 5, hex("#fff2a0"));
  },
  arac: (g, w) => {
    sky(g, "#2a1a5e", "#ff7a9a", 26);
    g.r(0, 26, 44, 18, hex("#3a3450")).r(0, 34, 44, 1, hex("#e8dcf0"));
    const c = hex(["#c0344a", "#2f6fc0", "#e8a040", "#ffffff", "#3f9a58"][(w.player.cars.find((x) => x.how === "own")?.col ?? 0) % 5]);
    g.r(4, 22, 36, 9, c).r(11, 14, 22, 9, c).r(13, 16, 8, 6, hex("#9adcff")).r(23, 16, 8, 6, hex("#9adcff")).e(12, 32, 4, 4, hex("#130b1b")).e(32, 32, 4, 4, hex("#130b1b")).e(12, 32, 2, 2, hex("#c8d0e4")).e(32, 32, 2, 2, hex("#c8d0e4")).r(38, 24, 3, 3, hex("#fff2a0")).r(4, 24, 2, 3, hex("#ff5a6a")).r(6, 28, 32, 1, dk(c));
  },
  para: (g) => {
    room(g, "#4a3a2a", "#8a5a3a");
    for (let k = 0; k < 6; k++) g.r(8 + (k % 2), 32 - k * 4, 28, 4, hex(k % 2 ? "#5fae58" : "#7ac070")).r(8 + (k % 2), 35 - k * 4, 28, 1, hex("#2f6f44"));
    g.r(19, 9, 6, 27, hex("#ffd98a")).e(22, 14, 4, 2, hex("#2f6f44"));
  },
  is: (g, w) => {
    room(g, "#8aa8c8", "#5a6a8a");
    g.r(5, 8, 34, 34, hex("#ffffff")).r(5, 8, 34, 6, hex("#2f6fc0")).r(20, 2, 4, 8, hex("#ffd23f"));
    me(g, w, 4, 14);
    g.r(5, 39, 34, 5, hex("#5a6a8a")).r(12, 41, 20, 1, hex("#ffffff"));
  },
  diploma: (g) => {
    room(g, "#7a3a4a", "#4a2030");
    g.r(5, 8, 34, 26, hex("#c89a3a")).r(7, 10, 30, 22, hex("#fff6e0")).r(13, 13, 18, 2, hex("#2a1838"));
    for (let k = 0; k < 4; k++) g.r(10, 18 + k * 2, 24 - (k % 2) * 5, 1, hex("#8a8298"));
    g.e(31, 28, 4, 4, hex("#c0344a")).e(31, 28, 2, 2, hex("#ff8a9a")).r(29, 31, 2, 5, hex("#c0344a")).r(32, 31, 2, 5, hex("#c0344a"));
  },
  dukkan: (g) => {
    g.r(0, 0, S, S, hex("#b08a62")).r(4, 4, 36, 7, hex("#c0344a")).r(8, 6, 28, 3, hex("#fff2d0")).r(6, 12, 32, 26, hex("#8a92a8")).r(0, 38, 44, 6, hex("#5a5470"));
    for (let y = 13; y < 30; y += 3) g.r(6, y, 32, 1, hex("#5a6278"));
    g.r(6, 30, 32, 8, hex("#2a1838")).r(9, 32, 8, 6, hex("#ffd98a")).r(20, 32, 6, 6, hex("#5fae58")).r(29, 32, 7, 6, hex("#e8a040"));
    for (let k = 0; k < 6; k++) g.r(4 + k * 6, 11, 6, 3, hex(k % 2 ? "#ffffff" : "#c0344a"));
  },
  dugun: (g) => {
    room(g, "#2a1a5e", "#8a4a6a");
    for (let k = 0; k < 7; k++) g.p(3 + k * 6, 4 + (k % 2) * 2, hex(["#ffd23f", "#ff5ab4", "#7cf0c8"][k % 3])).r(2 + k * 6, 7 + (k % 2) * 2, 2, 1, hex("#fff2a0"));
    for (let k = 0; k < 5; k++) {
      const x = 3 + k * 9,
        up = k % 2 ? 0 : 2;
      g.e(x + 3, 18 - up, 3, 3, hex(["#e8b088", "#c8906a", "#f0c8a0"][k % 3])).r(x, 21 - up, 6, 10, hex(["#ffffff", "#1c1430", "#c0344a", "#2f6fc0", "#e8a040"][k])).r(x, 31 - up, 2, 6, hex("#1c1430")).r(x + 4, 31 - up, 2, 6, hex("#1c1430")).l(x + 6, 22 - up, x + 9, 24 - (k % 2 ? 2 : 0), hex("#e8b088"));
    }
  },
  bebek: (g) => {
    room(g, "#ffd8e8", "#e8b8d0");
    for (const [x, f] of [[9, 0], [25, 1]] as const) g.r(x, 12, 8, 14, hex("#ffffff")).r(x, 12, 8, 3, hex("#7cc0f0")).e(x + (f ? 6 : 5), 27, 6, 4, hex("#ffffff")).r(x + 1, 17, 6, 1, hex("#ff9ab0")).r(x + 1, 20, 6, 1, hex("#ff9ab0"));
    g.e(22, 7, 3, 3, hex("#ff5a7a")).e(26, 7, 3, 3, hex("#ff5a7a")).e(24, 10, 3, 3, hex("#ff5a7a"));
  },
  kar: (g, _w, q) => {
    sky(g, "#2a2a5a", "#8a9ac8", 24);
    g.r(3, 10, 13, 16, hex("#7a4a5a")).r(2, 8, 15, 3, hex("#ffffff")).r(20, 6, 12, 20, hex("#5a5a8a")).r(19, 4, 14, 3, hex("#ffffff")).r(6, 14, 3, 4, hex("#ffd98a")).r(24, 11, 3, 4, hex("#ffd98a")).r(0, 26, 44, 18, hex("#e8f0ff"));
    for (let k = 0; k < 5; k++) g.e(8 + k * 6, 42 - k * 3, 2, 1, hex("#a8b8d8"));
    for (let k = 0; k < 26; k++) g.p((k * 13 + q.id * 7) % 44, (k * 19) % 42, hex("#ffffff"));
  },
  yagmur: (g, _w, q) => {
    g.r(0, 0, S, S, hex("#3a4a6a")).r(6, 14, 12, 30, hex("#2a3450")).r(24, 8, 14, 36, hex("#324060")).r(9, 20, 3, 4, hex("#ffd98a")).r(29, 14, 3, 4, hex("#ffd98a")).r(33, 24, 3, 4, hex("#ffd98a"));
    for (let k = 0; k < 24; k++) {
      const x = (k * 11 + q.id * 5) % 42,
        y = (k * 17) % 38;
      g.r(x, y, 1, 3 + (k % 3), hex("#9ac0e8")).p(x, y + 4, hex("#e8f6ff"));
    }
    g.r(0, 0, 44, 2, hex("#8a5a3a")).r(0, 42, 44, 2, hex("#8a5a3a")).r(0, 0, 2, 44, hex("#8a5a3a")).r(42, 0, 2, 44, hex("#8a5a3a")).r(21, 0, 2, 44, hex("#8a5a3a"));
  },
  bayram: (g) => {
    room(g, "#d8b890", "#9a6a4a");
    g.r(14, 0, 18, 26, hex("#8a4a2a")).r(16, 2, 14, 22, hex("#a85a34")).e(28, 14, 1, 1, hex("#ffd23f")).r(10, 27, 26, 5, hex("#c0344a"));
    for (let k = 0; k < 12; k++) g.r(2 + (k % 6) * 7, 33 + Math.floor(k / 6) * 5, 5, 3, hex(["#1c1430", "#6a3a2a", "#c0344a", "#2f6fc0", "#e8a040", "#5a5470"][(k * 5) % 6]));
  },
  saha: (g) => {
    g.r(0, 0, S, S, hex("#1c2a4a")).r(0, 22, S, 22, hex("#3f9a58")).r(0, 22, S, 1, hex("#ffffff")).r(7, 8, 30, 2, hex("#ffffff")).r(7, 8, 2, 15, hex("#ffffff")).r(35, 8, 2, 15, hex("#ffffff"));
    for (let k = 0; k < 7; k++) g.r(10 + k * 4, 10, 1, 12, hex("#8a9ac8")).r(9, 11 + k * 2, 26, 1, hex("#6a7aa8"));
    g.e(26, 32, 5, 5, hex("#ffffff")).r(24, 30, 3, 3, hex("#130b1b")).p(29, 34, hex("#130b1b")).p(23, 35, hex("#130b1b")).r(2, 2, 6, 3, hex("#fff2a0")).r(36, 2, 6, 3, hex("#fff2a0"));
  },
  kitap: (g) => {
    room(g, "#5a4a3a", "#8a6a4a");
    g.r(4, 14, 18, 22, hex("#fff6e0")).r(23, 14, 18, 22, hex("#fff6e0")).r(22, 13, 1, 24, hex("#c8a878")).r(3, 36, 39, 2, hex("#c0344a"));
    for (let k = 0; k < 7; k++) g.r(7, 17 + k * 2, 12 - (k % 3) * 2, 1, hex("#8a8298")).r(26, 17 + k * 2, 12 - ((k + 1) % 3) * 2, 1, hex("#8a8298"));
    g.r(26, 26, 12, 1, hex("#ff5a6a")).l(34, 9, 39, 3, hex("#ffd23f"));
  },
  temiz: (g) => {
    room(g, "#e8dcc0", "#c8a878");
    g.r(8, 6, 28, 32, hex("#ffffff")).r(8, 6, 28, 7, hex("#3f9a58"));
    for (let y = 0; y < 4; y++) for (let x = 0; x < 5; x++) {
      g.r(11 + x * 5, 16 + y * 5, 4, 4, hex("#e8f0ea"));
      if (y * 5 + x < 13) g.l(11 + x * 5, 16 + y * 5, 14 + x * 5, 19 + y * 5, hex("#c0344a")).l(14 + x * 5, 16 + y * 5, 11 + x * 5, 19 + y * 5, hex("#c0344a"));
    }
  },
  gece: (g, _w, _q, r) => {
    g.r(0, 0, S, S, hex("#140f2e"));
    for (let k = 0; k < 6; k++) g.r(k * 8, 14 + r(k + 5, 10), 7, 30, hex(k % 2 ? "#241a4a" : "#1c1540")).p(2 + k * 8, 30, hex("#ffd98a")).p(4 + k * 8, 34, hex("#ff8fc0"));
    g.r(8, 6, 28, 8, hex("#3a1040")).r(9, 7, 26, 1, hex("#ff5ab4")).r(9, 12, 26, 1, hex("#ff5ab4")).r(9, 7, 1, 6, hex("#ff5ab4")).r(34, 7, 1, 6, hex("#ff5ab4")).r(13, 9, 4, 2, hex("#7cf0c8")).r(19, 9, 6, 2, hex("#7cf0c8")).r(27, 9, 4, 2, hex("#7cf0c8"));
  },
  kavga: (g, w) => {
    room(g, "#8a3a3a", "#4a2030");
    me(g, w, 9, 8, "calm");
    g.e(17, 20, 3, 2, hex("#6a4aa8")).r(25, 28, 5, 2, hex("#fff2d0")).p(27, 28, hex("#c0344a"));
  },
};
/** What hangs there, drawn once and kept. */
const drawn = new Map<string, string>();
export function karePic(w: World, q: Hung): string {
  const key = `${q.id}:${q.k}:${q.m}:${w.seed}`;
  let u = drawn.get(key);
  if (!u) {
    const g = new Pix(S, S, hex("#2a1a5e"));
    DRAW[q.k]?.(g, w, q, (j, n) => Math.floor(hash(w.seed, q.m, j) * n));
    // a hint of the hour it was taken in
    const tod = todOf(q.m);
    if (tod < hm(6) || tod >= hm(20)) for (let k = 0; k < g.d.length; k++) if (g.d[k] >= 0) g.d[k] = blend(g.d[k], hex("#1a1050"), 0.22);
    drawn.set(key, (u = g.canvas().toDataURL()));
  }
  return u;
}

// ---- the telephone's two pages ------------------------------------------------------------------------------------------------------------------------------
type Head = (title: string, sub?: string, back?: string) => string;
type Act = (id: string, label: string, off?: string, cls?: string) => string;
const NUMS = new Intl.NumberFormat("tr-TR");
/** Which picture is being chosen, on the page of the balcony. */
export const balkon = { sec: "" };
const face = (w: World, id: string, look?: World["player"]["look"]): string => {
  const n = w.npcs.find((x) => x.id === id),
    l = look ?? n?.look ?? w.player.look,
    key = `yuz:${id}:${Object.values(l).join()}`;
  let u = drawn.get(key);
  if (!u) drawn.set(key, (u = portrait(faceLook(n?.title ?? id, l), "glad").canvas().toDataURL()));
  return `<img class="face" alt="" src="${u}" />`;
};
export function balkonPage(w: World, head: Head, act: Act): string {
  const m = minuteOf(w),
    n = lookers(w),
    step = BAKAN[stepOf(w.player.un?.bakan ?? 0)],
    line = lineOf(w),
    can = hangable(w),
    pick = can.find((q) => q.id === balkon.sec),
    full = (w.player.un?.f.asDay ?? -1) === dayOf(m) && (w.player.un?.f.asN ?? 0) >= 2,
    live = liveWhy(w);
  return `${head("Balkon", `${NUMS.format(n)} bakan`)}<div class="ph-body balkon">
    <p class="bk-step"><b>${esc(step[1])}</b> ${esc(step[2])}</p>
    ${pick ? `<div class="bk-new"><h4>${esc(pick.name)}</h4>${TON.map(([, label], i) => `<button data-ph="as:${pick.id}:${i}"><small>${esc(label)}</small>${esc(pick.soz[i])}</button>`).join("")}${act("sec:", "Vazgeç")}</div>`
      : `<div class="bk-new"><h4>${full ? "Bugünlük ip dolu" : "Bugün ne asacaksın?"}</h4><div class="bk-can">${full ? "" : can.slice(0, 6).map((q) => `<button data-ph="sec:${q.id}">${esc(q.name)}</button>`).join("")}</div></div>`}
    ${act("canli", "Canlı çık", live, "call")}
    <div class="bk-line">${line.length ? line.map((q) => {
      const p = pegs(q, m);
      return `<figure><i></i><i></i><img alt="" src="${karePic(w, q)}" /><figcaption><b>${NUMS.format(p)} mandal</b><small>${dayOf(q.m) === dayOf(m) ? clockText(q.m) : dateText(q.m, false)}${q.r ? (q.r === 1 ? " · reklam" : " · hediye geldi") : ""}</small></figcaption>${m - q.m > 25 ? q.y.map((y) => `<p>${face(w, y[0])}<span><b>${esc(w.npcs.find((x) => x.id === y[0])?.title ?? "")}</b> ${esc(remarkText(y))}</span></p>`).join("") : `<p class="ph-none">Rüzgâr daha yeni gördü.</p>`}<button class="bk-down" data-ph="indir:${q.id}" aria-label="Kareyi indir">${icon("kapat", 1)}</button></figure>`;
    }).join("") : `<p class="ph-none">İp boş. İki mandal, bir rüzgâr.</p>`}</div></div>`;
}
export function kibritPage(w: World, head: Head, act: Act): string {
  if (!joined(w)) return `${head("Kibrit", "bir çakımlık")}<div class="ph-body kibrit"><p class="kb-say">Üç satır, bir yüz, bir çöp. Yanarsa yanar.</p><p class="ph-none">Buradaki herkes yetişkin; herkes yazdığı kişi değil.${w.player.love.stage >= 3 ? " Evde biri var; kutunun sesi evde duyulur." : ""}</p>${act("kayit", "Kaydol", "", "call")}</div>`;
  const b = unOf(w).kibrit!,
    m = minuteOf(w),
    c = onCard(w);
  return `${head("Kibrit", `sen: ${b.ad}`)}<div class="ph-body kibrit">
    <div class="kb-kim">${[["Herkes", 0], ["Kadınlar", 1], ["Erkekler", 2]].map(([t, i]) => `<button data-ph="kim:${i}" class="${b.kim === i ? "on" : ""}" aria-pressed="${b.kim === i}">${t}</button>`).join("")}</div>
    ${c ? `<article class="kb-card">${face(w, `kb:${c.id}`, c.look)}<h3>${esc(c.ad)}, ${c.yas}</h3>${c.satir.map((t) => `<p>${esc(t)}</p>`).join("")}</article>
      ${b.soz.map(([i, t]) => `<div class="ph-bub me"><p>${esc(YAZ[i][0])}</p></div><div class="ph-bub them"><p>${esc(t)}</p></div>`).join("")}
      ${b.st === 0 ? `<div class="kb-two">${act("cak:0", "Kutuda kalsın")}${act("cak:1", "Çak", "", "call")}</div>` : b.st === 1 ? `<div class="kb-yaz">${YAZ.map(([label], i) => (b.soz.some(([j]) => j === i) ? "" : act(`yaz:${i}`, label, w.player.un?.had.yazdi === dayOf(m) ? "yarın" : "", "reply"))).join("")}</div>` : `<p class="kb-say">Çay bahçesi, ${dayOf(b.m) === dayOf(m) ? "bu akşam" : dayOf(b.m) - dayOf(m) === 1 ? "yarın akşam" : dateText(b.m, false)} yedi gibi. Orada kendiliğinden buluşursunuz; o saatte elin boş olsun.</p>`}`
      : `<p class="kb-say">Kutu boş. Yenisi ${b.next > m ? `${Math.max(1, Math.ceil((b.next - m) / DAY))} gün içinde` : "öğleye"} düşer.</p>`}
    ${act("sil", "Kibrit'i sil")}</div>`;
}
/** A button on either of the two. */
export function famePress(w: World, app: string, verb: string, a: string, b: string): { said: string; close?: boolean } | null {
  if (app === "balkon") {
    if (verb === "sec") {
      balkon.sec = a;
      return { said: "" };
    }
    if (verb === "as") {
      balkon.sec = "";
      return { said: hang(w, a, Number(b)) };
    }
    if (verb === "indir") return { said: takeDown(w, Number(a)) };
    if (verb === "canli") {
      const said = goLive(w);
      return { said, close: !said };
    }
  }
  if (app === "kibrit") {
    if (verb === "kayit") return { said: join(w) };
    if (verb === "sil") return { said: quit(w) };
    if (verb === "kim") return { said: show(w, Number(a)) };
    if (verb === "cak") return { said: strike(w, a === "1") };
    if (verb === "yaz") return { said: write(w, Number(a)) };
  }
  return null;
}

// ---- the paper ------------------------------------------------------------------------------------------------------------------------------------------------
/** What the last press on the page of the paper brought. */
export const posta = { said: "", yaz: false };
/** The present number as a sheet, or what is to be done to have it. */
export function paperPage(w: World): string {
  const un = unOf(w),
    q = un.posta,
    act = (id: string, label: string, off = ""): string => `<button class="wide" data-posta="${id}" ${off ? "disabled" : ""}>${esc(label)}${off ? `<small>${esc(off)}</small>` : ""}</button>`,
    n = issue(w);
  if (!n) return `<p>Daramcık Postası cumartesi sabahları çıkar: iki yaprak, bir editör, kendi kendine yazılmış üç mektup. İlk sayın bu cumartesi.</p>`;
  const said = posta.said ? `<p class="said" role="status">${esc(posta.said)}</p>` : "",
    foot = `<div class="menu">${act("abone", q.abone ? "Aboneliği bırak" : `Abone ol · haftada ${tl(PRICE)}`)}${ILAN.map(([id, label]) => act(`ilan:${id}`, `${label} · ${tl(ADVERT)}`, q.ilan ? "bu hafta verdin" : id === "dukkan" && !w.player.shop ? "dükkânın yok" : id === "elden" && !w.player.elden.items.length ? "satacak bir şeyin yok" : "")).join("")}</div>
      <h3>Köşe yazısı</h3><div class="menu">${KOSE.map((k) => act(`yaz:${k.id}`, k.ad, columnWhy(w))).join("")}</div>`;
  if (q.al !== q.n) return `${said}<div class="posta kapali"><h2>DARAMCIK POSTASI</h2><p>${q.n}. sayı · ${esc(n.gun)}</p></div><div class="menu">${act("al", `Bu haftanınkini getirt · ${tl(PRICE)}`)}</div>${foot}`;
  readIt(w);
  return `${said}<article class="posta"><header><small>${esc(n.hava)}</small><h2>DARAMCIK POSTASI</h2><small>${n.n}. sayı · ${esc(n.gun)} · ${tl(PRICE)}</small></header>
    <h3>${esc(n.bas)}</h3><p class="ilk">${esc(n.metin)}</p>${n.tashih ? `<p class="tashih">${esc(n.tashih)}</p>` : ""}
    <div class="iki">${n.ikinci.map((s) => `<section><h4>${esc(s.bas)}</h4><p>${esc(s.metin)}</p></section>`).join("")}</div>
    <section><h4>OKUR MEKTUBU</h4><p>${esc(n.mektup)}</p></section>${n.ilan ? `<p class="ilan">${esc(n.ilan)}</p>` : ""}
    <footer>${n.fal.map((f) => `<span>${esc(f)}</span>`).join("")}</footer></article>
    ${n.yanlis ? `<div class="menu">${act("duzelt", `"${n.yanlis}" kısmını düzelttir`)}</div>` : ""}${foot}`;
}
export function postaPress(w: World, id: string): void {
  posta.said = paperAct(w, id);
}

// ---- the rooms it is asked in ---------------------------------------------------------------------------------------------------------------------------------
/** The tea garden over the water: two at a table, a ferry going by behind them. */
function garden(w: World, look: Look, name: string, night: boolean): string {
  const p = w.player;
  return film(`bahce|${name}|${night}|${p.name}|${Object.values(p.look).join()}`, (g, c, i, hop, put) => {
    for (let y = 0; y < 26; y++) g.r(0, y, W, 1, blend(hex(night ? "#1a1040" : "#ff9a7a"), hex(night ? "#4a2a6a" : "#ffd8a0"), Math.floor(y / 5) / 5));
    g.r(0, 26, W, 12, hex(night ? "#1c2450" : "#4a7a9a")).r(0, 38, W, H - 38, hex(night ? "#5a4a5a" : "#b89a78")).r(0, 37, W, 1, hex("#2a1838"));
    for (let k = 0; k < 14; k++) g.r((k * 29 + i * 2) % 170, 28 + ((k * 5) % 8), 5, 1, hex(night ? "#8a7ad0" : "#d8f0ff"));
    const x = 18 + i * 3;
    g.r(x, 20, 34, 6, hex("#ffffff")).r(x + 5, 15, 22, 5, hex("#fff6ea")).r(x + 13, 10, 5, 5, hex("#e8a040")).r(x, 25, 34, 2, hex("#2a4a7a"));
    for (let k = 0; k < 6; k++) g.r(x + 7 + k * 3, 17, 2, 2, hex(night ? "#ffd98a" : "#2a6a8a"));
    // a plane tree, a string of lamps
    g.r(150, 4, 7, 40, hex("#6a4a34")).e(156, 4, 26, 11, hex(night ? "#2a4a3a" : "#5a8a4a")).e(140, 2, 12, 7, hex(night ? "#2a4a3a" : "#6a9a54"));
    for (let k = 0; k < 11; k++) g.r(8 + k * 13, 5 + ((k * (10 - k)) >> 3), 2, 2, hex((k + i) % 3 || !night ? "#ffe6a0" : "#ff9ad0"));
    // the table, two glasses, a saucer with two sugars
    g.r(72, 47, 32, 3, hex("#c0344a")).r(86, 50, 4, 14, hex("#5a3422")).r(80, 63, 16, 2, hex("#5a3422")).r(77, 41, 4, 6, hex("#bcd8ea")).r(77, 43, 4, 4, hex("#c04a20")).r(95, 41, 4, 6, hex("#bcd8ea")).r(95, 43, 4, 4, hex("#c04a20")).r(86, 45, 4, 2, hex("#ffffff"));
    if (hop(0)) g.p(78, 38, hex("#ffffff")).p(97, 37, hex("#ffffff"));
    else g.p(79, 37, hex("#ffffff")).p(96, 38, hex("#ffffff"));
    for (const k of [54, 118]) g.r(k - 6, 55, 12, 2, hex("#e8dcc0")).r(k - 6, 57, 2, 9, hex("#8a7a5a")).r(k + 4, 57, 2, 9, hex("#8a7a5a")).r(k < 80 ? k - 7 : k + 5, 42, 2, 14, hex("#e8dcc0"));
    put();
    stamp(c, p.look, 54, 66, { dir: 2, pose: i % 2 ? "sit" : "tea", step: i % 2, flip: false });
    stamp(c, look, 118, 66, { dir: 2, pose: i % 2 ? "tea" : "sit", step: (i + 1) % 2, flip: true });
  });
}
/** A telephone leaning on a salt cellar, and whoever is in front of it: the place goes by what is being shown. */
function live(w: World, id: string): string {
  const p = w.player,
    at: Record<string, [string, string, string]> = { yemek: ["#e8f0ea", "#b08a62", "tava"], vapur: ["#9ad0f0", "#8a5a3a", "marti"], sarki: ["#8a6aa8", "#5a3a5a", "nota"], soru: ["#c8b088", "#7a4a3a", "soru"], pazar: ["#ffd8a0", "#a89c90", "domates"], tamir: ["#9adcd0", "#c8d0d8", "musluk"] },
    [wall, floor, thing] = at[id] ?? at.soru;
  return film(`canli|${id}|${p.name}|${Object.values(p.look).join()}`, (g, c, i, hop, put) => {
    g.r(0, 0, W, 46, hex(wall)).r(0, 46, W, H - 46, hex(floor)).r(0, 45, W, 1, dk(hex(floor)));
    if (thing === "tava") g.r(96, 30, 44, 16, hex("#fff6ea")).r(96, 30, 44, 2, hex("#5a5470")).e(112, 28, 10, 3, hex("#3a3450")).r(120, 27, 12, 2, hex("#3a3450")).e(112, 27, 7, 2, hex(hop(0) ? "#e8c05a" : "#c04a20"));
    else if (thing === "marti") {
      g.r(0, 24, W, 14, hex("#2a6a8a")).r(0, 38, W, 2, hex("#ffffff")).r(0, 43, W, 2, hex("#ffffff"));
      for (let k = 0; k < 12; k++) g.r(k * 15 + 3, 38, 2, 8, hex("#ffffff"));
    } else if (thing === "nota") g.r(20, 8, 26, 18, hex("#5a3422")).r(22, 10, 22, 14, hex("#ffd98a"));
    else if (thing === "domates") {
      g.r(88, 34, 60, 14, hex("#8a5a3a")).r(84, 8, 68, 8, hex("#c0344a"));
      for (let k = 0; k < 10; k++) g.r(84 + k * 7, 16, 7, 3, hex(k % 2 ? "#ffffff" : "#c0344a")).e(94 + k * 5, 33 - (k % 2) * 3, 3, 3, hex("#e03a2a")).p(94 + k * 5, 30 - (k % 2) * 3, hex("#3f9a58"));
    } else if (thing === "musluk") {
      g.r(100, 32, 36, 6, hex("#ffffff")).r(114, 20, 4, 12, hex("#8a92a8")).r(114, 20, 10, 3, hex("#8a92a8"));
      for (let k = 0; k < 3; k++) g.r(122, 24 + ((k * 4 + i * 2) % 9), 1, 2, hex("#5ab0e0"));
    } else for (let k = 0; k < 5; k++) g.r(100 + k * 9, 14 + ((k * 7) % 12), 6, 2, hex("#fff2d0"));
    // the telephone on its table, its little light, and what rises out of it
    g.r(14, 50, 40, 3, hex("#8a5230")).r(18, 53, 3, 13, hex("#5a3422")).r(47, 53, 3, 13, hex("#5a3422")).r(26, 30, 14, 21, hex("#130b1b")).r(27, 31, 12, 18, hex("#3a2a7a")).r(41, 45, 5, 6, hex("#ffffff")).r(41, 45, 5, 1, hex("#c8d0e4")).p(33, 29, hex(i % 2 ? "#ff3a4a" : "#7a1a2a"));
    for (let k = 0; k < 6; k++) {
      const y = 28 - ((k * 9 + i * 5) % 26);
      g.r(22 + ((k * 13) % 24), y, 2, 4, hex(["#ffd23f", "#ff8fc0", "#7cf0c8"][k % 3])).r(22 + ((k * 13) % 24), y, 2, 1, hex("#ffffff"));
    }
    put();
    stamp(c, p.look, 78, 66, { dir: 2, pose: i % 2 ? "talk" : "idle", step: i % 2, flip: true });
    if (thing === "marti") {
      const q = new Pix(12, 8);
      q.r(2, 3, 7, 3, hex("#ffffff")).r(8, 2, 3, 3, hex("#ffffff")).r(11, 3, 1, 1, hex("#ffb03a")).p(9, 3, hex("#130b1b")).r(1, hop(0) ? 1 : 3, 5, 2, hex("#a8b0c8"));
      c.drawImage(q.canvas(), 72, 31);
    }
  });
}
/** What hangs there, large, in a hand; under it the pegs and what is being written. */
function screen(w: World): string {
  const q = lineOf(w)[0];
  if (!q) return "";
  const pic = new Pix(S, S, hex("#2a1a5e"));
  DRAW[q.k]?.(pic, w, q, (j, n) => Math.floor(hash(w.seed, q.m, j) * n));
  return film(`ekran|${q.id}|${q.m}|${w.seed}`, (g, c, i, _hop, put) => {
    g.r(0, 0, W, H, hex("#3a2a6a"));
    for (let k = 0; k < 16; k++) g.r((k * 37) % W, (k * 13) % H, 9, 7, hex(k % 3 ? "#46347a" : "#523f8a"));
    g.r(58, 3, 60, H - 3, hex("#130b1b")).r(60, 6, 56, H - 6, hex("#fff6ea"));
    for (let k = 0; k < 9; k++) {
      const y = 14 + ((k * 11 + i * 3) % (H - 14)),
        left = k % 2;
      g.r(left ? 6 : 124, y, 40 - ((k * 7) % 14), 6, hex(["#ff8fc0", "#7cf0c8", "#ffd23f"][k % 3])).r(left ? 8 : 126, y + 2, 26 - ((k * 5) % 11), 1, hex("#2a1838"));
    }
    g.r(66, 8, 2, 4, hex("#e8a040")).r(106, 8, 2, 4, hex("#e8a040")).r(60, 9, 56, 1, hex("#8a8298"));
    put();
    c.drawImage(pic.canvas(), 66, 11);
  });
}
/** Two in the street, one of whom has stopped. */
export function stopped(w: World, look: Look, name: string, night: boolean): string {
  const p = w.player;
  return film(`yol|${name}|${night}|${p.name}|${Object.values(p.look).join()}`, (g, c, i, hop, put) => {
    g.r(0, 0, W, 40, hex(night ? "#241a4a" : "#c88a6a")).r(0, 40, W, 6, hex(night ? "#5a4a6a" : "#c8bcae")).r(0, 46, W, H - 46, hex(night ? "#3a3450" : "#8a8298"));
    for (let k = 0; k < 5; k++) {
      g.r(k * 37, 4, 33, 36, hex(night ? ["#3a2a5a", "#2a3460", "#4a2a4a"][k % 3] : ["#e0b080", "#d89a8a", "#c8b088"][k % 3])).r(k * 37 + 4, 24, 12, 16, hex(night ? "#1c1430" : "#7a4a3a"));
      for (let j = 0; j < 3; j++) g.r(k * 37 + 5 + j * 9, 10, 6, 8, hex((k * 3 + j) % 4 === 1 ? "#ffd98a" : night ? "#1a1440" : "#9adcff"));
    }
    g.r(88, 8, 2, 38, hex("#130b1b")).r(84, 6, 10, 4, hex(night ? "#ffe6a0" : "#c8d0e4"));
    if (night) for (let y = 10; y < 62; y++) for (let x = 89 - (y >> 2); x < 89 + (y >> 2); x++) if ((x + y) % 2) g.p(x, y, blend(g.at(x, y), hex("#ffe6a0"), 0.3));
    // the car both of them wait for
    const x = 150 - i * 6;
    if (hop(1) || !night) g.r(x, 50, 26, 8, hex("#2f6fc0")).r(x + 5, 45, 14, 6, hex("#2f6fc0")).r(x + 7, 46, 10, 4, hex("#9adcff")).e(x + 6, 59, 3, 3, hex("#130b1b")).e(x + 20, 59, 3, 3, hex("#130b1b"));
    put();
    stamp(c, p.look, 74, 66, { dir: 2, pose: "idle", step: i % 2, flip: false });
    stamp(c, look, 102, 66, { dir: 2, pose: i % 2 ? "talk" : "idle", step: i % 2, flip: true });
  });
}
/** The room the present question is asked in. */
/** Three columns by five rows to a figure, for a meter. */
const row = (d: string, y: number): number => ({ "0": [7, 5, 5, 5, 7], "1": [2, 6, 2, 2, 7], "2": [7, 1, 7, 4, 7], "3": [7, 1, 7, 1, 7], "4": [5, 5, 7, 1, 1], "5": [7, 4, 7, 1, 7], "6": [7, 4, 7, 5, 7], "7": [7, 1, 1, 1, 1], "8": [7, 5, 7, 5, 7], "9": [7, 5, 7, 1, 7] })[d]?.[y] ?? 0;
/** From the back seat of a yellow car: the street coming towards one, a pair of eyes in a mirror, and a meter that does not blink. */
function cab(w: World, look: Look, name: string, night: boolean): string {
  const sum = (w.taksi?.ucret ?? 8.75).toFixed(2).replace(".", ""),
    skin = hex(["#f6d2b0", "#e2b088", "#b98058", "#80543a"][look.skin] ?? "#e2b088");
  return film(`taksi|${name}|${night}|${sum}`, (g, c, i, hop, put) => {
    // what there is to be seen through the windscreen: two rows of houses, and the street between them
    g.r(0, 0, W, 44, hex(night ? "#1a1244" : "#8fd0f0")).r(0, 24, W, 20, hex(night ? "#3a2f63" : "#8a86a0"));
    if (night) for (let k = 0; k < 14; k++) g.p((k * 37) % W, 5 + ((k * 11) % 12), hex("#cfc4ff"));
    for (const side of [0, 1]) for (let k = 0; k < 5; k++) {
      const near = ((k * 10 + i * 3) % 50) / 50,
        wide = 8 + near * near * 46,
        high = 7 + near * near * 34,
        x = side ? 92 + near * near * 72 : 84 - near * near * 72 - wide,
        ink = hex(["#c0506a", "#d8a048", "#4a94a8", "#8a5ac0", "#6aa05a"][(k + side * 2) % 5]);
      g.r(Math.round(x), Math.round(27 - high * 0.72), Math.round(wide), Math.round(high), night ? blend(ink, hex("#170d3e"), 0.55) : ink);
      for (let q = 0; q < 3; q++) g.r(Math.round(x + wide * (0.16 + q * 0.28)), Math.round(27 - high * 0.5), Math.max(1, Math.round(wide * 0.13)), Math.max(1, Math.round(high * 0.2)), hex(night ? ((q + k) % 3 ? "#ffd98a" : "#2a1f63") : "#dff6ff"));
    }
    for (let k = 0; k < 4; k++) {
      const near = ((k * 25 + i * 7) % 100) / 100;
      g.r(Math.round(88 - near * 1.5), Math.round(27 + near * near * 17), Math.round(1 + near * 3), Math.max(1, Math.round(near * 4)), hex(night ? "#c8bce8" : "#fff6ea"));
    }
    // the car round it: a roof, two pillars, a dashboard with a cloth on it
    g.r(0, 0, W, 5, hex("#3a2c40")).r(0, 5, W, 1, hex("#241a2c"));
    for (let y = 5; y < 44; y++) g.r(0, y, Math.max(3, 15 - Math.round(y * 0.26)), 1, hex("#3a2c40")).r(W - Math.max(3, 15 - Math.round(y * 0.26)), y, 16, 1, hex("#3a2c40"));
    g.r(0, 42, W, 28, hex("#2e2236")).r(0, 42, W, 2, hex("#57455f")).r(22, 43, 60, 2, hex("#8a4a5a"));
    for (let x = 22; x < 82; x += 3) g.p(x, 45, hex("#e0a064"));
    // the mirror, and whoever looks at one out of it
    g.r(86, 2, 3, 4, hex("#241a2c")).r(72, 5, 32, 8, hex("#1c1430")).r(73, 6, 30, 6, skin).r(73, 6, 30, 1, blend(skin, hex("#1c1430"), 0.4));
    if (i !== 3) g.r(80, 8, 4, 2, hex("#ffffff")).r(92, 8, 4, 2, hex("#ffffff")).r(81 + (i % 2), 8, 2, 2, hex("#2a1a1c")).r(93 + (i % 2), 8, 2, 2, hex("#2a1a1c"));
    else g.r(80, 9, 4, 1, hex("#5a3422")).r(92, 9, 4, 1, hex("#5a3422"));
    // a blue bead on a string
    const sway = [0, 1, 0, -1][i];
    g.l(87, 13, 87 + sway, 20, hex("#fff6ea")).e(87 + sway, 22, 2.4, 2.4, hex("#2f5fd0")).r(87 + sway, 22, 1, 1, hex("#ffffff"));
    // the meter
    g.r(76, 47, 30, 12, hex("#0c0716")).r(77, 48, 28, 10, hex("#1c1024")).r(76, 47, 30, 1, hex("#ffc21f"));
    [...sum].slice(-4).forEach((d, k, all) => {
      const x0 = 80 + (4 - all.length + k) * 6 + (k >= all.length - 2 ? 2 : 0);
      for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) if (row(d, y) & (4 >> x)) g.r(x0 + x, 51 + y, 1, 1, hex("#ff4a4a"));
    });
    g.p(92, 55, hex("#ff4a4a"));
    // the wheel, in two hands' reach
    for (let a = 0; a < 48; a++) g.p(Math.round(46 + Math.cos((a / 48) * Math.PI * 2) * 17), Math.round(56 + Math.sin((a / 48) * Math.PI * 2) * 9), hex("#120c1a"));
    put();
    stamp(c, look, 46, 77 - hop(0), { dir: 1, pose: "idle", step: 0 });
    // the backs of the two seats
    c.fillStyle = "#4a3a5e";
    for (const x of [26, 112]) c.fillRect(x, 58, 42, 12);
    c.fillStyle = "#5f4c78";
    for (const x of [26, 112]) c.fillRect(x, 58, 42, 2);
    c.fillStyle = "#4a3a5e";
    c.fillRect(124, 47, 18, 9);
    c.fillStyle = "#5f4c78";
    c.fillRect(124, 47, 18, 1);
  });
}
export function unPic(w: World): string {
  const at = w.player.career.at,
    v = momentView(w);
  if (!at || !v) return "";
  const [k, a] = at.id.split(":"),
    n = w.npcs.find((q) => q.title === v.who.name),
    look = n ? faceLook(n.id, n.look) : v.who.look,
    night = todOf(minuteOf(w)) >= hm(19) || todOf(minuteOf(w)) < hm(6);
  if (k === "canli") return live(w, a);
  if (k === "linc" || k === "goren") return screen(w);
  if (k === "kibrit" || k === "komsu" || k === "agiz" || k === "biliyor") return garden(w, look, v.who.name, night);
  if (k === "duydu") return stopped(w, look, v.who.name, night);
  if (k === "yakalandi") return "";
  if (k === "taksi") return cab(w, v.who.look, v.who.name, night);
  return landing(w, look, v.who.name, [], night);
}
