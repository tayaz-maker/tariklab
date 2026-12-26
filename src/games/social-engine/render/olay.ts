// What the street gets up to by itself (sim/people/olay.ts), drawn on the same grid as the rest of it: whoever stands about, whoever lies there, a motorcycle on
// its side, a jet out of the ground, twenty balloons; whoever runs with a bag that is not theirs; what has come with a light on its roof. And the cart that
// is pulled from bin to bin (sim/work/ufak.ts). It comes after the first screen (core/late.ts).
import type { Look, World } from "../core/types.ts";
import { minuteOf } from "../core/time.ts";
import { isOpen } from "../world/district.ts";
import { olayDef } from "../sim/people/olay.ts";
import { matchLookOf } from "../sim/people/yuzsuz.ts";
import { DESTE_YER, desteVar, yuk } from "../sim/work/ufak.ts";
import type { Piece } from "./feast.ts";
import type { Pose } from "./folk.ts";
import { c } from "./kit.ts";
import { OUT, Pix, blend, dk, hex, lt } from "./pix.ts";
import { thing, type Thing } from "./things.ts";

const kept = new Map<string, Thing>();
const make = (key: string, f: () => Omit<Thing, "cv">): Thing => {
  let t = kept.get(key);
  if (!t) {
    const m = f();
    kept.set(key, (t = { ...m, cv: m.g.canvas() }));
  }
  return t;
};

// ---- things ---------------------------------------------------------------------------------------------------------------------------------------------------------
/** On its side, one wheel still thinking about it. */
const motor = (f: number): Thing => make(`motor${f}`, () => {
  const g = new Pix(46, 22),
    red = hex("#e0443a");
  g.e(8, 13, 7, 5.4, c.dark).e(8, 13, 4.6, 3.4, c.steel).e(8, 13, 1.6, 1.4, c.dark).e(37, 12, 7, 5.4, c.dark).e(37, 12, 4.6, 3.4, c.steel).e(37, 12, 1.6, 1.4, c.dark);
  g.r(8 + (f ? -3 : 0), 12, f ? 6 : 1, f ? 1 : 5, c.dark).r(12, 8, 21, 8, red).r(12, 8, 21, 2, lt(red, 1.6)).r(12, 14, 21, 2, dk(red, 1.4)).r(15, 5, 12, 4, hex("#3a2b40")).r(17, 15, 12, 3, c.iron).r(32, 3, 2, 12, c.dark).r(30, 2, 7, 2, c.dark).r(34, 8, 3, 4, hex("#fff0b0"));
  g.r(4, 2, 11, 9, hex("#ff9a3c")).r(4, 2, 11, 2, hex("#ffc27a")).r(6, 5, 7, 3, c.white);
  return { g: g.line(OUT), ox: -22, oy: -16, sh: [0, 0, 20, 5] };
});
/** The box, upright, as if somebody had put it there. */
const kutu = (): Thing => make("pizza", () => {
  const g = new Pix(18, 8);
  g.r(1, 1, 16, 5, hex("#f0dcb8")).r(1, 1, 16, 1, c.white).r(1, 5, 16, 1, hex("#c8a878")).r(6, 2, 6, 2, c.red);
  return { g: g.line(OUT), ox: -9, oy: -6, sh: [0, 0, 7, 2] };
});
const sandalye = (): Thing => make("devrik", () => {
  const g = new Pix(24, 14);
  g.r(2, 8, 14, 3, c.wood).r(2, 8, 14, 1, lt(c.wood, 1.4)).r(14, 1, 2, 10, c.woodD).r(2, 3, 2, 7, c.woodD).r(16, 2, 6, 2, c.woodD).r(16, 7, 6, 2, c.woodD);
  return { g: g.line(OUT), ox: -12, oy: -10, sh: [0, 0, 10, 3] };
});
const bavul = (): Thing => make("bavul", () => {
  const g = new Pix(16, 19),
    b = hex("#7a4a8a");
  g.r(5, 0, 6, 1, c.iron).r(5, 0, 1, 5, c.iron).r(10, 0, 1, 5, c.iron).r(2, 4, 12, 12, b).r(2, 4, 12, 1, lt(b, 2)).r(13, 4, 1, 12, dk(b, 1.4)).r(4, 7, 8, 1, dk(b)).r(4, 11, 8, 1, dk(b)).r(6, 8, 4, 2, c.gold).p(3, 16, OUT).p(12, 16, OUT);
  return { g: g.line(OUT), ox: -8, oy: -17, sh: [0, 0, 6, 2] };
});
const torba = (): Thing => make("torba", () => {
  const g = new Pix(13, 14);
  g.l(4, 1, 3, 5, c.iron).l(8, 1, 9, 5, c.iron).r(4, 0, 5, 1, c.iron).r(2, 5, 9, 7, hex("#2fa866")).r(2, 5, 9, 1, hex("#8df0a0")).r(10, 5, 1, 7, hex("#1a6a44")).r(4, 7, 5, 3, c.white);
  return { g: g.line(OUT), ox: -6, oy: -12, sh: [0, 0, 5, 2] };
});
/** Grey, fluffy, and convinced that it can. */
const yavru = (f: number): Thing => make(`yavru${f}`, () => {
  const g = new Pix(13, 12),
    b = hex("#a8a4b8");
  g.e(6, 7, 4, 3, b).e(8.5, 4, 2.4, 2.4, lt(b, 1.2)).p(9, 3, OUT).r(11, 4, 2, 1, hex("#6a5a4a")).p(4, 6, dk(b, 1.6)).p(6, 8, dk(b, 1.6)).p(7, 5, dk(b, 1.6)).p(5, 10, hex("#c88a5a")).p(7, 10, hex("#c88a5a"));
  if (f) g.l(3, 6, 0, 3, b).l(3, 7, 1, 4, dk(b));
  return { g: g.line(OUT), ox: -6, oy: -10, sh: [0, 0, 4, 2] };
});
/** A tray on a folded stand: forty rings, sesame all over. */
const simit = (): Thing => make("simit", () => {
  const g = new Pix(30, 24),
    s = hex("#c8803a");
  g.l(8, 11, 21, 22, c.woodD).l(21, 11, 8, 22, c.woodD).l(9, 11, 22, 22, c.wood).r(2, 9, 26, 3, lt(c.wood, 1.4)).r(2, 11, 26, 1, c.woodD);
  for (const [x, y] of [[4, 6], [10, 6], [16, 6], [22, 6], [7, 3], [13, 3], [19, 3], [10, 0], [16, 0]]) g.e(x + 2, y + 1.6, 2.6, 1.8, s).p(x + 2, y + 1, dk(s, 2)).p(x + 1, y, hex("#ffe0a8")).p(x + 3, y + 2, hex("#ffe0a8"));
  return { g: g.line(OUT), ox: -15, oy: -21, sh: [0, 0, 12, 3] };
});
/** Out of a crack in the ground, as high as a bus. */
const fiskiye = (f: number): Thing => make(`fiskiye${f}`, () => {
  const g = new Pix(46, 62),
    w = hex("#cdf2ff"),
    b = hex("#7fd0ff");
  g.e(23, 57, 21, 4, hex("#4f9ad8")).e(23, 56.5, 18, 3, b);
  for (let y = 0; y < 50; y++) {
    const v = y / 50,
      wide = 2 + Math.round((1 - v) * 3 + Math.sin(y * 0.5 + f * 2.1) * 0.8);
    g.r(23 - (wide >> 1), 56 - y, wide, 1, y % 3 === f ? c.white : w);
  }
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2,
      u = ((i * 7 + f * 9) % 27) / 27,
      x = 23 + Math.cos(a) * u * 20,
      y = 8 + u * u * 46 - Math.sin(u * Math.PI) * 7;
    g.p(Math.round(x), Math.round(y), i % 2 ? w : b).p(Math.round(x), Math.round(y) + 1, b);
  }
  return { g, ox: -23, oy: -57 };
});
const RENK = ["#ff4fa3", "#4fe3e0", "#ffd23f", "#8d63ea", "#ff8a3a", "#7dffb0", "#ff4f5e", "#4a8dff"];
/** Twenty of them and one man under them. */
const balonlar = (n: number, f: number): Thing => make(`balonlar${n}${f}`, () => {
  const g = new Pix(54, 66);
  for (let i = 0; i < n; i++) {
    const a = i * 2.4,
      d = Math.sqrt(i + 0.4) * (n > 1 ? 5 : 0),
      x = Math.round(27 + Math.cos(a) * d + (n > 1 ? f : f * 2)),
      y = Math.round(20 + Math.sin(a) * d * 0.8 + (n > 1 ? 0 : -6));
    g.l(27, n > 1 ? 58 : 44, x, y + 5, hex("#d8d0f0"));
  }
  for (let i = n - 1; i >= 0; i--) {
    const a = i * 2.4,
      d = Math.sqrt(i + 0.4) * (n > 1 ? 5 : 0),
      x = Math.round(27 + Math.cos(a) * d + (n > 1 ? f : f * 2)),
      y = Math.round(20 + Math.sin(a) * d * 0.8 + (n > 1 ? 0 : -6)),
      ink = hex(RENK[(i * 3 + (n > 1 ? 0 : 6)) % 8]);
    g.e(x, y, 4.4, 5, OUT).e(x, y, 3.6, 4.2, ink).r(x - 2, y - 3, 2, 2, lt(ink, 3)).r(x + 1, y + 2, 2, 1, dk(ink, 1.4)).p(x, y + 5, dk(ink));
  }
  return { g, ox: -27, oy: n > 1 ? -76 : -64 };
});
/** Out of somebody's window: it is always further up than one thinks. */
const duman = (f: number): Thing => make(`duman${f}`, () => {
  const g = new Pix(56, 84);
  // the window it comes out of, and what is behind it
  g.r(17, 66, 14, 14, OUT).r(18, 67, 12, 12, hex(f % 6 < 3 ? "#ff8a3a" : "#ffb04a")).r(20, 72 - (f % 4), 3, 7 + (f % 4), hex("#ffe08a")).r(25, 70 + (f % 3), 3, 9 - (f % 3), hex("#ffe08a"));
  for (let i = 11; i >= 0; i--) {
    const u = ((i + f / 5) % 12) / 12,
      x = 23 + Math.sin(u * 5 + i * 0.9) * (2 + u * 7) + u * 9,
      y = 69 - u * 60,
      r = 4 + u * 9,
      ink = blend(hex("#2e2742"), hex("#8d86a6"), u);
    for (let q = -Math.ceil(r); q <= r; q++) for (let k = -Math.ceil(r); k <= r; k++) {
      const d = (k * k + q * q * 1.3) / (r * r);
      if (d > 1 || (d > 0.55 && (Math.round(x) + k + Math.round(y) + q) % 2) || (u > 0.7 && (k + q * 2 + i) % 3 === 0)) continue;
      g.p(Math.round(x + k), Math.round(y + q), q < -r * 0.3 ? lt(ink, 0.8) : ink);
    }
  }
  return { g, ox: -23, oy: -80 };
});
/** What is left on a head that nobody has touched. */
const kask = (): Thing => make("kask", () => {
  const g = new Pix(14, 12),
    r = hex("#ffd23f");
  g.r(3, 0, 8, 1, r).r(2, 1, 10, 2, r).r(1, 3, 12, 6, r).r(3, 1, 4, 1, lt(r, 2)).r(3, 5, 10, 3, OUT).r(4, 5, 4, 1, hex("#8fd0ff")).r(1, 9, 12, 1, dk(r, 1.6)).r(6, 0, 2, 3, c.red);
  return { g: g.line(OUT), ox: -7, oy: 0 };
});
/** A bonnet that somebody has opened in order to look at it. */
const kaput = (cat: boolean): Thing => make(`kaput${cat}`, () => {
  const g = new Pix(18, 20);
  g.r(3, 2, 12, 3, hex("#e0443a")).r(2, 5, 13, 6, dk(hex("#e0443a"), 0.8)).r(3, 2, 12, 1, lt(hex("#e0443a"), 2)).l(14, 10, 16, 17, c.steel);
  if (cat) g.e(8, 14, 3, 2.4, hex("#ff9a2e")).r(5, 10, 2, 2, hex("#ff9a2e")).r(9, 10, 2, 2, hex("#ff9a2e")).p(7, 13, OUT).p(9, 13, OUT);
  return { g: g.line(OUT), ox: -9, oy: -18 };
});
const kurdele = (): Thing => make("kurdele", () => {
  const g = new Pix(28, 13);
  g.l(1, 2, 13, 10, hex("#ff6fa8")).l(26, 2, 14, 10, hex("#ff6fa8")).e(13.5, 9.5, 3, 2.6, hex("#ffb3dd")).r(10, 7, 3, 3, hex("#ff6fa8")).r(15, 7, 3, 3, hex("#ff6fa8")).p(13, 9, c.white);
  return { g: g.line(OUT), ox: -14, oy: -13 };
});
const ip = (h: number): Thing => make(`ip${h}`, () => {
  const g = new Pix(5, h + 2);
  for (let y = 0; y < h; y++) g.p(2 + Math.round(Math.sin((y / h) * Math.PI) * -1.6), y, y % 4 < 2 ? hex("#fff2d0") : hex("#ff4fa3"));
  return { g: g.line(OUT), ox: -2, oy: -h };
});
/** Two wheels, two handles and a sack that was white once: as full as it is. */
const cek = (full: number, left: boolean): Thing => make(`cek${full}${left}`, () => {
  const g = new Pix(46, 48),
    s = hex("#dcd4e8"),
    top = 26 - full * 7,
    X = (x: number, w = 1): number => (left ? 45 - x - w + 1 : x);
  g.r(X(6, 24), 36, 24, 3, c.iron).r(X(28, 16), 31, 16, 2, c.steel).r(X(42, 3), 30, 3, 4, c.woodD);
  g.r(X(6, 24), top, 24, 37 - top, s).r(X(6, 24), top, 24, 2, lt(s, 1.6)).r(X(6, 3), top, 3, 37 - top, lt(s, 0.8)).r(X(27, 3), top, 3, 37 - top, dk(s, 1.2));
  for (let y = top + 5; y < 35; y += 6) g.r(X(8, 19), y, 19, 1, dk(s, 0.8));
  g.r(X(5, 26), 24, 26, 1, hex("#3b7be0")).r(X(5, 26), 30, 26, 1, hex("#3b7be0"));
  if (full) for (const [x, k] of [[8, "#c89a5a"], [13, "#4fa8e8"], [18, "#e8d8b8"], [23, "#7dcf9a"]] as const) g.r(X(x, 5), top - 3 - (x % 2), 5, 4, hex(k)).r(X(x, 5), top - 3 - (x % 2), 5, 1, lt(hex(k), 1.6));
  g.e(X(17), 41, 6, 6, c.dark).e(X(17), 41, 4, 4, c.steel).e(X(17), 41, 1.6, 1.6, c.dark);
  return { g: g.line(OUT), ox: left ? -28 : -17, oy: -45, sh: [0, 0, 15, 4] };
});

// ---- who is there -------------------------------------------------------------------------------------------------------------------------------------------------------
export type Ayakta = { id: string; look: Look; x: number; y: number; fx: number; fy: number; pose: Pose; step: number; low: number };
/** For the last minutes of it whoever had to be taken has been taken. */
const goturuldu = (w: World): boolean => !!w.olay && w.olay.st === "son" && w.olay.arac === "ambulans" && w.olay.until - minuteOf(w) < 5;
export function olaydakiler(w: World, t: number): { ayakta: Ayakta[]; yatan: { look: Look; x: number; y: number } | null } {
  const o = w.olay,
    q = o && olayDef(o.id),
    out: Ayakta[] = [];
  let yatan: { look: Look; x: number; y: number } | null = null;
  if (!o || !q) return { ayakta: out, yatan };
  const gone = goturuldu(w);
  q.sahne.forEach((k, i) => {
    const look = matchLookOf(k.f),
      x = o.x + k.x,
      y = o.y + k.y;
    if (gone && i === 0) return;
    // whoever was caught was caught a street away
    if (o.yaka && k.f === "nebahat") return;
    // it is over when the bag is back: whoever stalked has gone, the rest go on standing there
    if (o.st === "son" && k.f === "gri") return;
    if (k.p === "yer") return void (yatan = { look, x, y });
    const pose: Pose = k.p === "otur" ? "sit" : k.p === "konus" ? "talk" : k.p === "tel" ? "phone" : k.p === "tut" ? "carry" : "idle";
    out.push({ id: `olay:${i}`, look, x, y, fx: k.d ?? 1, fy: 0, pose, step: Math.floor(t / (k.p === "konus" ? 300 : 620) + i) % 2, low: k.p === "otur" ? 8 : 0 });
  });
  if (o.kx !== undefined && !o.kacti && o.st !== "son") {
    const run = o.st === "kac",
      a = o.a ?? 0;
    out.push({ id: "olay:kac", look: matchLookOf("kapkacci"), x: o.kx, y: o.ky!, fx: Math.cos(a), fy: Math.sin(a), pose: run ? "walk" : "hurt", step: run ? Math.floor(t / 80) % 4 : Math.floor(t / 300) % 2, low: 0 });
  }
  return { ayakta: out, yatan };
}

// ---- what stands there -------------------------------------------------------------------------------------------------------------------------------------------------
type Araba = { k: string; x: number; y: number; a: number; col: number };
/** What there is on wheels: whoever has quarrelled over a scratch, whoever cannot start, whoever has just been married; and what has been called. */
export function olayAraclar(w: World): Araba[] {
  const o = w.olay,
    q = o && olayDef(o.id),
    out: Araba[] = [];
  if (!o || !q) return out;
  const e = q.esya ?? [];
  if (e.includes("iki")) out.push({ k: "araba", x: o.x - 1.5, y: o.y + 0.95, a: 0, col: 3 }, { k: "araba", x: o.x + 1.5, y: o.y + 1.02, a: Math.PI, col: 2 });
  if (e.includes("araba")) out.push({ k: "araba", x: o.x, y: o.y + 0.35, a: 0, col: 0 });
  if (e.includes("gelin") && o.st !== "son") out.push({ k: "araba", x: o.x + 0.9, y: o.y + 0.35, a: Math.PI, col: 4 });
  if (o.arac && o.until - minuteOf(w) >= 3) {
    const low = o.y < 13 ? 12.15 : o.y + 1.1,
      side = [3.3, -3.3, 4.6, -4.6].find((d) => [-1.2, 0, 1.2].every((u) => isOpen(Math.floor(o.x + d + u), Math.floor(low)))) ?? 3.3;
    out.push({ k: o.arac === "polis" ? "ekip" : o.arac, x: o.x + side, y: low, a: side > 0 ? Math.PI : 0, col: o.arac === "itfaiye" ? 2 : 0 });
  }
  return out;
}
let lastKey = "",
  lastOut: Piece[] = [];
/** The rest of it. `t`: milliseconds, for what drips, sways and spins. */
export function olayEsya(w: World, t: number): Piece[] {
  const o = w.olay,
    q = o && olayDef(o.id);
  if (!o || !q) return [];
  const f3 = Math.floor(t / 110) % 3,
    f6 = Math.floor(t / 160) % 60,
    sway = Math.round(Math.sin(t / 900) * 1.3),
    slow = Math.floor(t / 420) % 2,
    key = `${o.id}${o.x}${o.m}${o.st}${f3}${f6}${sway}${slow}`;
  if (key === lastKey) return lastOut;
  lastKey = key;
  const out: Piece[] = [],
    put = (th: Thing, x: number, y: number, d = y): void => void out.push({ th, x: o.x + x, y: o.y + y, d: o.y + d, lights: [] });
  for (const e of q.esya ?? []) {
    if (e === "motor") put(motor(o.st === "var" && slow ? 1 : 0), -1.7, 0.45);
    else if (e === "kutu") put(kutu(), 0.9, 0.75);
    else if (e === "sandalye") put(sandalye(), 0.8, 0.45);
    else if (e === "bavul") put(bavul(), 0.75, 0.15);
    else if (e === "torba") put(torba(), 0.6, 0.2);
    else if (e === "simit") put(simit(), 0.95, 0.3);
    else if (e === "yavru") put(yavru(slow), 0, 0.1);
    else if (e === "su" && o.st !== "son") put(fiskiye(f3), 0, 0);
    else if (e === "balon") put(balonlar(1, sway), 0.55, 0.15, 0.1);
    else if (e === "balonlar" && o.st !== "son") put(balonlar(20, sway), 0.35, 0.05, -0.1);
    else if (e === "duman" && o.st !== "son") put(duman(f6), 0.4, -2.1, -0.9);
    else if (e === "araba") put(kaput(o.st !== "son"), 1.05, 0.28, 0.62);
    else if (e === "gelin" && o.st !== "son") put(kurdele(), -0.05, 0.28, 0.62);
    else if (e === "ip" && o.st !== "son") put(ip(18), -1.35, 0.1);
  }
  if (o.id === "kurye" && !goturuldu(w)) put(kask(), 0, -1.42, 0.03);
  if (o.id === "inme") put(thing("bench"), 0.05, -0.12, -0.2);
  return (lastOut = out);
}

/** Before it is light, in front of a shutter: a bundle with a string round it, for as long as nobody has taken it. */
const deste = (): Thing => make("deste", () => {
  const g = new Pix(24, 15),
    p = hex("#e8e4f0");
  g.r(2, 6, 20, 7, p).r(2, 6, 20, 1, c.white).r(2, 9, 20, 1, dk(p, 1.2)).r(2, 11, 20, 1, dk(p, 1.2)).r(3, 2, 18, 5, lt(p, 0.6)).r(5, 3, 9, 1, c.dark).r(5, 5, 6, 1, dk(p, 2)).r(16, 3, 4, 3, dk(p, 1.6)).r(12, 1, 2, 12, c.clay).r(2, 8, 20, 1, c.clay);
  return { g: g.line(OUT), ox: -12, oy: -13, sh: [0, 0, 10, 2] };
});
export function sabahki(w: World): Piece[] {
  return desteVar(w, minuteOf(w)) ? [{ th: deste(), x: DESTE_YER.x, y: DESTE_YER.y - 0.25, d: DESTE_YER.y - 0.25, lights: [] }] : [];
}

// ---- pulled along --------------------------------------------------------------------------------------------------------------------------------------------------------
let arka: [number, number] | null = null;
/** The cart follows whoever has it by the handles, an arm's length behind. */
export function cekcek(w: World, x: number, y: number): Piece | null {
  const q = w.player.sok?.cek;
  if (!q) {
    arka = null;
    return null;
  }
  const far = 1.05;
  if (!arka || Math.hypot(arka[0] - x, arka[1] - y) > 3) arka = [x - (w.player.fx || 1) * far, y - w.player.fy * far * 0.6];
  const dx = arka[0] - x,
    dy = arka[1] - y,
    d = Math.hypot(dx, dy) || 1;
  if (d > far) arka = [x + (dx / d) * far, y + (dy / d) * far];
  else if (d < 0.7) arka = [x + (dx / d) * 0.7, y + (dy / d) * 0.7];
  const kg = yuk(w);
  return { th: cek(kg < 2 ? 0 : kg < 22 ? 1 : kg < 50 ? 2 : 3, arka[0] > x), x: arka[0], y: arka[1], d: arka[1], lights: [] };
}
