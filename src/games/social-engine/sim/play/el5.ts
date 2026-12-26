// The last of the small games of the hand (sim/play/el.ts): two hands on a chest, thirty times. What it asks for is what a first-aid course asks for (100 to 120
// a minute, five to six centimetres, and all the way up again in between), and nothing else in the game teaches anything as useful. It comes after the
// first screen (core/late.ts).
import type { Tezgah } from "./el.ts";

const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
/** Thirty of them; how long that may take; the beat; how far down is five to six centimetres (1 is seven and a half); and how far up counts as let go. */
export const MASAJ = { adet: 30, sure: 21, vurus: 60 / 110, bant: [0.63, 0.83] as [number, number], bos: 0.13 };
export interface Masaj {
  t: number;
  /** How far the chest is down, from nought to one; whether the hands were on it a moment ago. */
  d: number; tut: boolean;
  /** Where the green begins and ends for whoever does it. */
  bant: [number, number];
  /** Every push: when it began, how deep it went, how far up the chest was before it, and what it was worth. */
  basi: [number, number, number, number][];
  /** What the push that has just ended was: 2 good, 1 near enough, 0 not; and why, in a word. */
  son: [number, string, number];
}
const ARALIK = MASAJ.vurus;
/** What one push is worth: how deep, how soon after the last one, and whether the chest had come up. */
export function degeri(s: Masaj, i: number): number {
  const [at, deep, up] = s.basi[i],
    gap = i ? at - s.basi[i - 1][0] : ARALIK,
    dep = clamp(1 - Math.max(0, s.bant[0] - deep, deep - s.bant[1]) / 0.2),
    beat = clamp(1 - Math.max(0, Math.abs(gap - ARALIK) - 0.075) / 0.2),
    free = clamp(1 - Math.max(0, up - MASAJ.bos) / 0.3);
  return 0.45 * dep + 0.35 * beat + 0.2 * free;
}
const sozu = (s: Masaj, i: number): string => {
  const [at, deep, up] = s.basi[i],
    gap = i ? at - s.basi[i - 1][0] : ARALIK;
  return deep < s.bant[0] - 0.04 ? "Daha derin" : up > MASAJ.bos + 0.08 ? "Bırak, kalksın" : gap > ARALIK + 0.12 ? "Hızlan" : gap < ARALIK - 0.12 ? "Yavaşla" : deep > s.bant[1] + 0.03 ? "O kadar uzun tutma" : "Böyle, devam";
};
export const masaj: Tezgah<Masaj> = {
  ad: "Kalp masajı", en: 168, boy: 88,
  kural: "Bas, yeşile inince bırak; göğüs kalksın, yine bas. Çizgi ortaya her geldiğinde bir kere: dakikada yüz on.",
  tus: () => [{ ad: "Bas", keys: ["Space", "ArrowDown", "KeyS", "KeyE", "KeyK"], tut: true }],
  kur: (_seed, _zor, el) => ({ t: 0, d: 0, tut: false, bant: [MASAJ.bant[0] - el * 0.012, MASAJ.bant[1] + el * 0.008], basi: [], son: [0, "", -9] }),
  adim: (s, dt, g) => {
    const on = !!g.tut[0] || !!g.vur[0];
    if (on && !s.tut && s.basi.length < MASAJ.adet) s.basi.push([s.t, 0, s.d, 0]);
    // the further down it is, the harder it pushes back; it comes up by itself
    s.d = on ? s.d + (0.87 - s.d) * (1 - Math.exp(-9 * dt)) : s.d * Math.exp(-14 * dt);
    const q = s.basi.at(-1);
    if (q && on) q[1] = Math.max(q[1], s.d);
    if (q && !on && s.tut) {
      const i = s.basi.length - 1,
        v = degeri(s, i);
      q[3] = v;
      s.son = [v > 0.84 ? 2 : v > 0.55 ? 1 : 0, sozu(s, i), s.t];
    }
    s.tut = on;
    s.t += dt;
  },
  nokta: () => 0,
  bitti: (s) => s.t >= MASAJ.sure || (s.basi.length >= MASAJ.adet && !s.tut && s.d < 0.2),
  yol: (s) => clamp(Math.max(s.basi.length / MASAJ.adet, s.t / MASAJ.sure)),
  puan: (s) => clamp(s.basi.reduce((a, q) => a + q[3], 0) / MASAJ.adet),
  kendi: (s) => {
    const last = s.basi.at(-1)?.[0] ?? -9;
    return { tut: [s.tut ? s.t - last < 0.24 : s.t - last >= ARALIK - 0.004], vur: [] };
  },
};
