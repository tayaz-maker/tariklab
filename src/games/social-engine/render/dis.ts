// What stands outside for a while only: for two weeks of a summer a wheel with eight buckets, a tent with a queue and twelve small cars on a floor of tin;
// for two months of a winter a man of snow, if somebody has built him. Drawn on the same grid as the rest of the street. It comes after the first screen
// (core/late.ts): none of it is there on the first morning.
import type { World } from "../core/types.ts";
import { DAY, hm, minuteOf } from "../core/time.ts";
import { isWinter } from "../core/season.ts";
import { isRaining } from "../sim/people/npc.ts";
import { ADAM, lunaGunu } from "../sim/play/su.ts";
import { wordWidth, write } from "./font.ts";
import type { Piece } from "./feast.ts";
import { c } from "./kit.ts";
import { OUT, Pix, dk, hex, lt } from "./pix.ts";
import type { Thing } from "./things.ts";

const kept = new Map<string, Thing>();
const make = (key: string, f: () => Omit<Thing, "cv">): Thing => {
  let t = kept.get(key);
  if (!t) {
    const m = f();
    kept.set(key, (t = { ...m, cv: m.g.canvas() }));
  }
  return t;
};
const RENK = ["#ff4fa3", "#4fe3e0", "#ffd23f", "#8d63ea", "#ff8a3a", "#7dffb0", "#ff4f5e", "#4a8dff"];
const KARE = 10,
  R = 35,
  MX = 43,
  MY = 41;
/** The wheel, a tenth of the way from one bucket to the next at a time. */
const dolap = (f: number): Thing => make(`dolap${f}`, () => {
  const g = new Pix(87, 104),
    a0 = ((f / KARE) * Math.PI) / 4,
    at = (k: number, r: number): [number, number] => [Math.round(MX + Math.cos(a0 + (k * Math.PI) / 4) * r), Math.round(MY + Math.sin(a0 + (k * Math.PI) / 4) * r)];
  // two legs behind it, two before it
  g.l(MX - 1, MY, MX - 24, 100, c.iron).l(MX, MY, MX - 23, 100, lt(c.iron)).l(MX + 1, MY, MX + 24, 100, c.iron).l(MX + 2, MY, MX + 25, 100, dk(c.iron)).r(MX - 17, 80, 36, 2, c.iron).r(MX - 28, 99, 58, 4, c.woodD).r(MX - 28, 99, 58, 1, c.wood);
  for (let k = 0; k < 8; k++) {
    const [x, y] = at(k, R);
    g.l(MX, MY, x, y, hex("#d8d0f0"));
  }
  for (let k = 0; k < 96; k++) for (const [r, ink] of [[R, "#f4ecff"], [R - 1, "#a89ac8"], [R - 9, "#c8b8e8"]] as const) g.p(Math.round(MX + Math.cos((k * Math.PI) / 48) * r), Math.round(MY + Math.sin((k * Math.PI) / 48) * r), hex(ink));
  g.e(MX, MY, 5, 5, c.red).e(MX, MY, 2.4, 2.4, c.gold);
  // the buckets hang; they do not turn
  for (let k = 0; k < 8; k++) {
    const [x, y] = at(k, R),
      ink = hex(RENK[k]);
    g.r(x, y, 1, 3, OUT).r(x - 5, y + 3, 11, 2, lt(ink, 2)).r(x - 4, y + 5, 1, 3, c.iron).r(x + 4, y + 5, 1, 3, c.iron).r(x - 5, y + 8, 11, 5, ink).r(x - 5, y + 8, 11, 1, lt(ink, 2)).r(x - 5, y + 12, 11, 1, dk(ink, 1.6));
    // somebody in every second one
    if (k % 2) g.r(x - 2, y + 5, 3, 3, hex("#f0b98a")).r(x - 2, y + 4, 3, 1, hex("#3a2418"));
  }
  return { g: g.line(OUT), ox: -MX, oy: -100, sh: [0, 0, 30, 5] };
});
const ISIK: Piece["lights"][] = Array.from({ length: KARE }, (_, f) => Array.from({ length: 16 }, (_, k): [number, number, string] => {
  const a = ((f / KARE) * Math.PI) / 4 + (k * Math.PI) / 8;
  return [Math.round(MX + Math.cos(a) * (k % 2 ? R - 9 : R)), Math.round(MY + Math.sin(a) * (k % 2 ? R - 9 : R)), RENK[k % 8]];
}));
/** A tent with its name on it, a hatch and a cloud on a stick. */
const cadir = (): Thing => make("cadir", () => {
  const g = new Pix(66, 62),
    ad = "LUNAPARK";
  g.r(7, 26, 2, 33, c.woodD).r(57, 26, 2, 33, c.woodD).r(9, 28, 48, 31, hex("#5a2440")).r(9, 44, 48, 15, hex("#c0344a")).r(9, 44, 48, 2, c.gold);
  for (let k = 0; k < 12; k++) {
    const ink = k % 2 ? c.white : hex("#e8353f");
    for (let y = 0; y < 14; y++) g.r(Math.round(33 + (k - 6) * (2.6 + y * 0.19)), 12 + y, 6, 1, y < 2 ? lt(ink, 2) : ink);
    g.r(2 + k * 5 + (k > 5 ? 1 : 0), 26, 5, 4, ink).r(3 + k * 5 + (k > 5 ? 1 : 0), 30, 3, 1, dk(ink));
  }
  // bears of three sizes on the shelf, and the sweet stuff
  for (const [x, k, s] of [[14, "#c98a4a", 6], [24, "#ff8fc0", 5], [33, "#4fa8e8", 4]] as const) g.e(x, 41 - s / 2, s / 2 + 1, s / 2 + 1, hex(k)).e(x, 36 - s / 2, s / 2, s / 2, hex(k)).p(x - 1, 35 - Math.floor(s / 2), OUT).p(x + 1, 35 - Math.floor(s / 2), OUT);
  g.r(47, 36, 1, 8, c.cream).e(47, 34, 5, 4, hex("#ffb3dd")).e(45, 32, 3, 2, hex("#ffe0f2"));
  g.r(14, 50, 12, 6, c.white).r(16, 52, 8, 1, c.red).r(40, 50, 12, 6, c.white).r(42, 52, 8, 1, c.blue);
  const w = wordWidth(ad) + 8;
  g.r(33 - (w >> 1) - 1, 0, w + 2, 13, OUT).r(33 - (w >> 1), 1, w, 11, hex("#4a2a9a")).r(33 - (w >> 1), 1, w, 1, hex("#8d63ea"));
  write(g, 33 - (w >> 1) + 4, 2, ad, c.gold);
  return { g: g.line(OUT), ox: -33, oy: -58, sh: [0, 0, 27, 4] };
});
const CADIR: Piece["lights"] = [4, 14, 24, 34, 44, 54, 62].map((x, i): [number, number, string] => [x, 29, RENK[i % 5]]);
/** A floor of tin with a rail round it. */
const pist = (): Thing => make("pist", () => {
  const g = new Pix(104, 40);
  g.r(1, 1, 102, 38, c.woodD).r(3, 3, 98, 34, hex("#4a4480"));
  for (let k = 0; k < 26; k++) g.r(5 + ((k * 37) % 84), 5 + ((k * 13) % 30), 12, 1, hex(k % 2 ? "#5a5494" : "#3d3870"));
  for (let k = 0; k < 13; k++) g.r(1 + k * 8, 1, 4, 3, c.gold).r(5 + k * 8 > 99 ? 99 : 5 + k * 8, 1, 4, 3, OUT).r(1 + k * 8, 36, 4, 3, c.gold).r(5 + k * 8 > 99 ? 99 : 5 + k * 8, 36, 4, 3, OUT);
  return { g: g.line(OUT), ox: -52, oy: -36 };
});
const direk = (): Thing => make("pistdirek", () => {
  const g = new Pix(104, 34);
  for (const x of [2, 100]) g.r(x, 6, 2, 27, c.iron).r(x, 6, 1, 27, lt(c.iron, 1.6));
  for (let x = 2; x < 102; x++) {
    const y = 6 + Math.round(Math.sin(((x - 2) / 100) * Math.PI) * 5);
    g.p(x, y, c.dark);
    if (x % 9 === 5) g.r(x - 1, y + 1, 3, 3, hex("#fff0c8")).p(x - 1, y + 1, c.white);
  }
  return { g: g.line(OUT), ox: -52, oy: -32 };
});
const DIREK: Piece["lights"] = Array.from({ length: 11 }, (_, i): [number, number, string] => [5 + i * 9, 8 + Math.round(Math.sin(((3 + i * 9) / 100) * Math.PI) * 5), RENK[(i * 3) % 8]]);
const araba = (k: number, sol: boolean): Thing => make(`carp${k}${sol}`, () => {
  const g = new Pix(24, 24),
    ink = hex(RENK[k]);
  g.r(1, 13, 22, 9, hex("#5a5e80")).r(3, 11, 18, 9, ink).r(3, 11, 18, 2, lt(ink, 2)).r(3, 18, 18, 2, dk(ink, 1.6)).r(sol ? 3 : 18, 14, 3, 2, c.gold);
  // whoever drives, and the pole up to the wire
  g.r(10, 8, 6, 5, hex(["#4a3a92", "#e0443a", "#1fa39a", "#ffc93f"][k % 4])).r(10, 3, 6, 5, hex("#f0b98a")).r(10, 2, 6, 2, hex(["#3a2418", "#120c18", "#8a4a22"][k % 3])).p(sol ? 11 : 14, 5, OUT).r(sol ? 20 : 3, 0, 1, 12, c.iron);
  return { g: g.line(OUT), ox: -12, oy: -19 };
});
/** Three balls, a hat, a carrot; and from the second day on somebody's scarf. */
const adam = (gun: number, k: number): Thing => make(`adam${Math.min(2, gun)}${k}`, () => {
  const g = new Pix(34, 44),
    s = hex("#f8fbff"),
    d = hex("#c8d8f0"),
    in1 = [c.red, c.teal, c.gold, c.violet][k % 4],
    e = Math.min(2, gun); // he sinks a little every day
  g.e(17, 34, 11, 9, d).e(16, 33, 10, 8.4, s).e(17, 22 + e, 8, 7, d).e(16, 21 + e, 7.4, 6.4, s).e(17, 12 + e, 6.4, 6, d).e(16, 11.4 + e, 6, 5.6, s);
  g.r(10, 3 + e, 14, 3, c.dark).r(12, 0 + e, 10, 4, c.dark).r(12, 3 + e, 10, 1, in1).r(13, 10 + e, 2, 2, OUT).r(19, 10 + e, 2, 2, OUT).r(16, 12 + e, 6, 2, hex("#ff8a3a")).r(14, 15 + e, 6, 1, OUT);
  g.r(16, 20 + e, 2, 2, OUT).r(16, 25 + e, 2, 2, OUT).l(9, 21 + e, 1, 15 + e, c.woodD).l(2, 17 + e, 1, 13 + e, c.woodD).l(24, 21 + e, 32, 16 + e, c.woodD).l(30, 18 + e, 32, 20 + e, c.woodD);
  if (gun >= 1) g.r(10, 16 + e, 14, 3, in1).r(10, 16 + e, 14, 1, lt(in1, 2)).r(20, 18 + e, 4, 8, in1).r(20, 25 + e, 4, 1, dk(in1));
  return { g: g.line(OUT), ox: -17, oy: -40, sh: [0, 0, 13, 4] };
});

const YERI: [number, number, number, boolean, number][] = [[97.9, 22.1, 0, false, 0], [100.4, 21.7, 1, true, 2], [99.3, 22.9, 5, false, 5], [101.4, 22.8, 6, true, 3]];
let key = "",
  out: Piece[] = [];
/** Whatever of it is out just now. `t`: milliseconds, for what turns; standing still when nobody is on it. */
export function disarda(w: World, t: number): Piece[] {
  const m = minuteOf(w),
    luna = lunaGunu(m),
    kar = w.player.dis?.kar,
    snow = !!kar && isWinter(m);
  if (!luna && !snow) return [];
  const on = luna && m % DAY >= hm(18) && !isRaining(w, m),
    f = on ? Math.floor(t / 130) % KARE : 3,
    j = on ? Math.floor(t / 420) : 0,
    k = `${luna}${on}${f}${j % 8}${snow ? `${Math.floor((m - kar!.m) / DAY)}${kar!.k}` : ""}`;
  if (k === key) return out;
  key = k;
  out = [];
  if (luna) {
    out.push({ th: dolap(f), x: 90.7, y: 22.7, d: 22.7, lights: on ? ISIK[f] : [] }, { th: cadir(), x: 95.6, y: 20.75, d: 20.75, lights: on ? CADIR : [] }, { th: pist(), x: 100, y: 23.2, d: 18.6, lights: [] }, { th: direk(), x: 100, y: 21, d: 21, lights: on ? DIREK : [] });
    // they go round, more or less; whoever is hit was in the way
    YERI.forEach(([x, y, r, sol, s], i) => {
      const u = on ? [0, 0.28, 0.5, 0.28, 0, -0.28, -0.5, -0.28][(j + s) % 8] : 0;
      out.push({ th: araba(r, sol !== u < 0), x: x + u * (i % 2 ? -1 : 1), y: y + u * 0.3, d: y + u * 0.3, lights: [] });
    });
  }
  if (snow) out.push({ th: adam(Math.floor((m - kar!.m) / DAY), kar!.k), x: ADAM.x, y: ADAM.y, d: ADAM.y, lights: [] });
  return out;
}
