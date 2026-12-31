/** The vocabulary of the atlas and a few small tools; carries no map data. */
import type { NeighborhoodId } from "@/game/types";

/** The four districts of the sheet of İstanbul, in the order in which shares are handed over. */
export const SEMT_SIRA = ["eyup", "tarlabasi", "kadikoy", "sultangazi"] as const satisfies readonly NeighborhoodId[];
export type Cizgi = Float32Array;
/** Red, green, blue, each 0–1. */
export type Renk = readonly [number, number, number];

export interface Kutu {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}
/** A place with the width of the view in map units, a box that must fit, or the whole city. */
export type Bakis = { x: number; z: number; yakin: number } | Kutu | "sehir";

export interface SehirDurum {
  /** Share of each quarter in the player's hands, 0–1, in the order of HOOD_IDS; every sheet begins with the same ones. */
  kontrol: readonly number[];
  /** The level that opens the city of a quarter, 0 where it is open; none given: all are open. */
  kilit?: readonly number[];
  benim: Renk;
  patron: readonly Renk[];
  /** The quarter in focus, counted from 1; 0: none. */
  secili: number;
}

export interface Pay {
  ust: number;
  alt: number;
  sol: number;
  sag: number;
  /** Pixels at the foot of the screen that lie under something solid: nothing is drawn there. */
  ortuk?: number;
}

/**
 * The whole city in a free space of `g` × `y` pixels: the four districts to their borders, on a wide low stage
 * a little tighter.
 */
export function sehirKutusu(g: number, y: number): Kutu {
  const t = Math.max(0, Math.min(1, (g / y - 1.5) / 1.6));
  return { x0: 294, x1: 550 - 20 * t, z0: 279 + 20 * t, z1: 531 - 10 * t };
}

/**
 * A share of a district as quarters: this many from the first on are the player's, and whether the next one is
 * fought over. `paylar`: the part each quarter has of its district, in order.
 */
export function paylas(paylar: readonly number[], kontrol: number) {
  let kalan = kontrol;
  let dolu = 0;
  while (dolu < paylar.length && kalan >= paylar[dolu]! - 0.004) kalan -= paylar[dolu++]!;
  return { dolu, cekisen: dolu < paylar.length && kalan > 0.004 };
}

type Halka = readonly number[];
/** What the painter draws; both sheets of the atlas come in this shape. */
export interface HaritaVeri {
  kara: readonly (readonly Halka[])[];
  ilce: readonly (readonly [ad: string, ton: number, parcalar: readonly (readonly Halka[])[], yazi: readonly number[]])[];
  orman: readonly Halka[];
  yol: readonly Halka[];
  kopru: readonly (readonly [string, number, number, number, number])[];
  vapur: readonly Halka[];
  semt: Readonly<Record<string, Halka>>;
  mahalle: Readonly<Record<string, readonly (readonly [ad: string, pay: number, halkalar: readonly Halka[], yer: readonly number[]])[]>>;
}
/** One sheet of the atlas: İstanbul, or the country. */
export interface Sayfa {
  ad: "istanbul" | "turkiye";
  veri: HaritaVeri;
  /** The quarters on it, in the order of HOOD_IDS. */
  semtler: readonly NeighborhoodId[];
  /** Where a place lies; undefined when it is on the other sheet. */
  yer(id: string): readonly [number, number] | undefined;
  /** The way of a job, `home>job`. */
  yolu(ad: string): Cizgi | null;
  semtKutusu(id: NeighborhoodId): Kutu;
  yolKutusu(ad: string): Kutu | null;
  /** All of it, in a free space of so many pixels. */
  hepsi(g: number, y: number): Kutu;
  /** Everything that is written on it. */
  yazilar(): readonly HamYazi[];
}
export interface HamYazi {
  id: string;
  tur: "oyun" | "sehir" | "ilce" | "mahalle" | "yer" | "deniz" | "kopru";
  ad: readonly [tr: string, en: string, pl: string];
  x: number;
  z: number;
  sira: number;
  aci?: number;
  boy?: number;
  kat?: number;
  yakin?: number;
  /** Not seen any more from here on. */
  uzak?: number;
  k?: number;
  /** The quarters a city has, counted like `k`. */
  semtler?: readonly number[];
  isaret?: string;
  parcalar?: readonly (readonly Halka[])[];
}

/** Delta-coded tenths to map units: [x0, y0, x1, y1, …]. */
export function coz(ham: readonly number[]): Cizgi {
  const out = new Float32Array(ham.length);
  let x = 0;
  let y = 0;
  for (let i = 0; i < ham.length; i += 2) {
    x += ham[i]!;
    y += ham[i + 1]!;
    out[i] = x / 10;
    out[i + 1] = y / 10;
  }
  return out;
}

export function uzunluk(p: Cizgi): Float32Array {
  const s = new Float32Array(p.length / 2);
  for (let i = 1; i < s.length; i++) s[i] = s[i - 1]! + Math.hypot(p[i * 2]! - p[i * 2 - 2]!, p[i * 2 + 1]! - p[i * 2 - 1]!);
  return s;
}

/** The point at running length `at`; writes x, y and the direction into `out`. */
export function nokta(p: Cizgi, s: Float32Array, at: number, out: Float32Array | number[]) {
  const n = s.length;
  let lo = 0;
  let hi = n - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (s[m]! <= at) lo = m;
    else hi = m;
  }
  const d = s[hi]! - s[lo]! || 1;
  const f = Math.max(0, Math.min(1, (at - s[lo]!) / d));
  const dx = p[hi * 2]! - p[lo * 2]!;
  const dy = p[hi * 2 + 1]! - p[lo * 2 + 1]!;
  out[0] = p[lo * 2]! + dx * f;
  out[1] = p[lo * 2 + 1]! + dy * f;
  out[2] = dx / d;
  out[3] = dy / d;
  return out;
}

export const kutusu = (p: ArrayLike<number>): Kutu => {
  const k = { x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity };
  for (let i = 0; i < p.length; i += 2) {
    k.x0 = Math.min(k.x0, p[i]!);
    k.x1 = Math.max(k.x1, p[i]!);
    k.z0 = Math.min(k.z0, p[i + 1]!);
    k.z1 = Math.max(k.z1, p[i + 1]!);
  }
  return k;
};

/** Whether a place lies inside a ring. */
export function icinde(p: ArrayLike<number>, x: number, z: number) {
  let ic = false;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    const zi = p[i + 1]!;
    const zj = p[j + 1]!;
    if (zi > z !== zj > z && x < ((p[j]! - p[i]!) * (z - zi)) / (zj - zi) + p[i]!) ic = !ic;
  }
  return ic;
}
