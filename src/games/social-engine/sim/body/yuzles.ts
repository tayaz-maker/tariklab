// To have it out with the voice, on foot and in real time. A pavement at night, five strides wide; what it has to say comes along it towards one and has
// to be let by. A lit window is a breath. Whatever was true of the day comes as well, in gold, and is worth the most. It swells, is at its highest in
// the middle, and goes down by itself, as it does. All of it hangs on the seed and on where one stands: the same evening is the same street, there is
// always a way through, and nothing here knows of a screen (ui/body/yuzles.ts draws it). It comes after the first screen (core/late.ts).
import { hash } from "../../core/rng.ts";

export const SOKAK = { en: 168, boy: 78, seritler: 5, ben: 26, sure: 16 };
/** The middle of a stride of the pavement. */
export const serit = (l: number): number => 11 + l * 14;
export type Gelen = { k: "soz" | "nefes" | "dogru"; x: number; l: number; w: number; t: string; al?: 1; gec?: 1 };
export type Yuz = {
  t: number; y: number; hedef: number; sersem: number;
  /** What is on its way; how many times something has come; which stride was free the last time, and how far back what came then still reaches. */
  gelen: Gelen[]; sira: number; bos: number; son: number[];
  carpan: number; nefes: number; dogru: number;
  /** How much of all that shone there was to be had, a truth counting twice. */
  vardi: number;
  /** What it says, word by word; what is true today; how fast it all comes; how slowly one steps; whether one hardly sees it coming. */
  laf: string[]; gercek: string[]; hiz: number; agir: number; los: boolean; seed: number; bitti: boolean;
};
export type Kur = { seed: number; laf: string; gercek: string[]; istek: number; ac?: boolean; kizgin?: boolean; yalniz?: boolean; yorgun?: boolean };
export function yuzBasla(o: Kur): Yuz {
  return {
    t: 0, y: serit(2), hedef: 2, sersem: 0, gelen: [], sira: 0, bos: 2, son: [0, 0, 0, 0, 0], carpan: 0, nefes: 0, dogru: 0, vardi: 0,
    laf: o.laf.replace(/[^\p{L}\p{N}' ]/gu, " ").split(/\s+/).filter((q) => q.length > 1), gercek: o.gercek.slice(0, 4),
    hiz: 44 + o.istek * 0.26 + (o.kizgin ? 7 : 0), agir: (o.yorgun ? 0.74 : 1) * (o.ac ? 0.88 : 1), los: !!o.yalniz, seed: o.seed, bitti: false,
  };
}
/** How fast all of it comes just now: it swells and goes down again. */
const akis = (s: Yuz, t: number): number => s.hiz * (0.86 + 0.3 * Math.sin(Math.PI * Math.min(1, t / SOKAK.sure)));
/** How long until the next of them. They keep their distance from each other, so a loud evening has more of them and not a denser wall. */
const ara = (s: Yuz, t: number): number => (84 - 18 * Math.sin(Math.PI * Math.min(1, t / SOKAK.sure))) / s.hiz;
const ADIM = 92,
  BEN = 5;
/** Whether somebody standing in the free stride of the last can be in this one before the next arrives, once what is in between has gone by. */
function varilir(s: Yuz, l: number): boolean {
  const v = akis(s, s.t),
    step = Math.sign(l - s.bos),
    room = ara(s, s.t) * v - 2 * BEN - Math.abs(l - s.bos) * (serit(1) - serit(0)) * (v / (ADIM * s.agir)) - 0.24 * v;
  for (let k = s.bos + step; k !== l + step; k += step) if (s.son[k] > room) return false;
  return true;
}
/** What comes next. One stride is always left free, and it can always be walked to; now and then a lit window in it. */
function gel(s: Yuz): void {
  const r = (k: number): number => hash(s.seed, s.sira, k),
    near = [0, 1, 2, 3, 4].filter((l) => l !== s.bos && Math.abs(l - s.bos) <= 2 && varilir(s, l));
  if (near.length && r(1) >= 0.16) s.bos = near[Math.floor(r(2) * near.length)];
  const n = 1 + (r(3) < 0.6 + s.t / 60 ? 1 : 0) + (r(4) < 0.3 ? 1 : 0),
    list = [0, 1, 2, 3, 4].filter((l) => l !== s.bos).sort((a, b) => r(10 + a) - r(10 + b)).slice(0, n);
  s.son = [0, 0, 0, 0, 0];
  for (const l of list) {
    const t = s.laf[(s.sira + l) % Math.max(1, s.laf.length)] ?? "gel",
      late = r(20 + l) * 9,
      w = Math.min(58, 8 + t.length * 5.4);
    s.gelen.push({ k: "soz", x: SOKAK.en + 4 + late, l, w, t });
    s.son[l] = late + w;
  }
  // what is true comes at the third, the sixth, the ninth and the twelfth; in between, more often than not, a window
  const g = s.sira % 3 === 2 ? s.gercek[Math.floor(s.sira / 3)] : undefined;
  if (g) s.gelen.push({ k: "dogru", x: SOKAK.en + 22, l: s.bos, w: 12, t: g });
  else if (r(5) < 0.62) s.gelen.push({ k: "nefes", x: SOKAK.en + 12 + r(6) * 14, l: s.bos, w: 9, t: "" });
  s.sira++;
}
/** A slice of a second. `yon`: a step up or down that has just been asked for. */
export function yuzAdim(s: Yuz, dt: number, yon = 0): void {
  if (s.bitti) return;
  s.t += dt;
  if (yon) s.hedef = Math.max(0, Math.min(SOKAK.seritler - 1, s.hedef + yon));
  const to = serit(s.hedef),
    by = ADIM * s.agir * (s.sersem > 0 ? 0.55 : 1) * dt;
  s.y += Math.max(-by, Math.min(by, to - s.y));
  s.sersem = Math.max(0, s.sersem - dt);
  if (s.t < SOKAK.sure - 2.6 && s.t >= sonraki(s)) gel(s);
  const v = akis(s, s.t);
  for (const q of s.gelen) {
    q.x -= v * dt;
    if (q.al || q.x > SOKAK.ben + BEN || q.x + q.w < SOKAK.ben - BEN) continue;
    if (q.k !== "soz" && !q.gec) {
      q.gec = 1;
      s.vardi += q.k === "dogru" ? 2 : 1;
    }
    if (Math.abs(s.y - serit(q.l)) > (q.k === "soz" ? 7.5 : 9)) continue;
    if (q.k === "soz") {
      if (s.sersem > 0) continue;
      s.carpan++;
      s.sersem = 0.9;
    } else if (q.k === "nefes") s.nefes++;
    else s.dogru++;
    q.al = 1;
  }
  s.gelen = s.gelen.filter((q) => q.x + q.w > -6 && !(q.al && q.k !== "soz"));
  if (s.t >= SOKAK.sure) s.bitti = true;
}
/** When the next of them is due: worked out from how many there have been, so that it is the same however the seconds are cut up. */
function sonraki(s: Yuz): number {
  let t = 0.5;
  for (let i = 0; i < s.sira; i++) t += ara(s, t);
  return t;
}
/** From nought to one: what the street makes of it. */
export const puan = (s: Yuz): number => Math.max(0, Math.min(1, 0.45 + (0.55 * (s.nefes + s.dogru * 2)) / Math.max(4, s.vardi) - s.carpan * 0.15));
/** What it does to a chance that was there before. */
export const pay = (p: number): number => (p - 0.5) * 0.9;
