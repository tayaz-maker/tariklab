// What is done with one's own hands, in real time: a flame that has to be kept where the pot wants it, three strings and what comes along them, a box of
// wires of which only one goes where it says. Every one of them is a handful of rules on a small grid: what is held down and what is struck goes in, a
// number from nought to one comes out, the same seed is the same evening however the seconds are cut up, and each of them knows how to play itself, which is
// how it is proved that it can be won. Nothing here knows of a screen (ui/play/el.ts draws them). It comes after the first screen (core/late.ts).
import { hash } from "../../core/rng.ts";
import { bilek, dans, demir, nisan } from "./el2.ts";
import { basket, bilardo, yaris } from "./el3.ts";
import { kulac, kurek, tirtil, vapur } from "./el4.ts";
import { masaj } from "./el5.ts";
import { ilmek, kare, raket } from "./el6.ts";
import { golf, kanat, yelken } from "./el7.ts";

const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
/** By button: held down just now; struck since the last slice. And, for the few that want to know, where a finger lies on the picture. */
export type Giris = { tut: boolean[]; vur: boolean[]; yer?: [number, number] | null };
export const elsiz = (): Giris => ({ tut: [], vur: [] });
export interface Tezgah<S> {
  /** What it is called, and what is to be done, in a sentence or two. */
  ad: string;
  kural: string;
  en: number;
  boy: number;
  /** What is on each button, and which keys do the same. */
  tus: (s: S) => { ad: string; keys: string[]; tut?: boolean }[];
  kur: (seed: number, zor: number, el: number) => S;
  adim: (s: S, dt: number, g: Giris) => void;
  /** Which button a finger at this place means; −1 for none. */
  nokta: (s: S, x: number, y: number) => number;
  bitti: (s: S) => boolean;
  /** How far along it is, from nought to one. */
  yol: (s: S) => number;
  puan: (s: S) => number;
  /** For what is pointed at: which button a mouse means when it is pressed on the picture, and how it is said to whoever has one. */
  fare?: { tus: number; kural: string };
  /** For whatever is counted for its own sake: the number itself. */
  sayi?: (s: S) => number;
  /** What somebody who knows would do now. */
  kendi: (s: S) => Giris;
}

// ---- a flame ------------------------------------------------------------------------------------------------------------------------------------------------
/** What a pot wants, in the order of any recipe: a word, how hot. */
const ISTER: [string, number][] = [["Isıt", 0.42], ["Kavur", 0.78], ["Çevir", 0.6], ["Kıs", 0.24], ["Kaynat", 0.86], ["Dinlendir", 0.16], ["Pişir", 0.5], ["Mühürle", 0.9], ["Demle", 0.3]];
export const ATES = { sure: 15, karis: 1.3 };
export interface Ates {
  t: number; isi: number; v: number; seed: number;
  /** What it wants, how hot, from when. */
  faz: [string, number, number][];
  /** How much either way still passes; how unsteady the hand is. */
  bant: number; titre: number;
  /** When to stir, and whether that was done: 0 waiting, 1 done, −1 let go by. */
  kasik: [number, number][];
  /** Seconds, weighed by how close it was; how long it has been far too hot. */
  iyi: number; say: number; yanik: number;
}
export const istek = (s: Ates, t = s.t): number => {
  const i = Math.max(0, s.faz.filter((f) => f[2] <= t).length - 1),
    was = s.faz[Math.max(0, i - 1)][1],
    [, to, from] = s.faz[i],
    k = clamp((t - from) / 1.3);
  return was + (to - was) * k * k * (3 - 2 * k) + Math.sin(t * 1.1 + s.seed % 7) * 0.02;
};
export const fazi = (s: Ates): string => s.faz.filter((f) => f[2] <= s.t).at(-1)![0];
/** The spoon that is asked for just now. */
export const kasikta = (s: Ates): number => s.kasik.findIndex(([m, ok]) => !ok && s.t >= m && s.t < m + ATES.karis);
const ates: Tezgah<Ates> = {
  ad: "Ocak başı", en: 168, boy: 78,
  kural: "Basılı tut, ateş açılır; bırak, kısılır. İbreyi yeşilde tut. Kaşık parlayınca karıştır.",
  tus: () => [{ ad: "Karıştır", keys: ["ArrowLeft", "KeyA", "KeyK"] }, { ad: "Ateş", keys: ["Space", "ArrowUp", "KeyW", "KeyE"], tut: true }],
  kur: (seed, zor, el) => {
    const r = (k: number): number => hash(seed, k, 31),
      n = Math.min(5, 2 + Math.ceil(zor * 0.6)),
      faz: Ates["faz"] = [["Isıt", 0.42, 0]];
    for (let i = 1; i < n; i++) {
      // never the same twice, and never a step too small to be one
      const l = ISTER.filter((q) => Math.abs(q[1] - faz[i - 1][1]) >= 0.18);
      const q = l[Math.floor(r(i) * l.length)];
      faz.push([q[0], q[1], (ATES.sure / n) * i + r(i + 20) * 0.8]);
    }
    return { t: 0, isi: 0.3, v: 0, seed, faz, bant: clamp(0.095 + el * 0.009 - zor * 0.008, 0.055, 0.14), titre: 0, kasik: [0, 1, 2].map((i) => [2.4 + i * 4.3 + r(i + 40) * 1.6, 0]), iyi: 0, say: 0, yanik: 0 };
  },
  adim: (s, dt, g) => {
    s.v += (g.tut[1] ? 2.5 : -2.1) * dt;
    s.v *= Math.exp(-3.4 * dt);
    if (s.titre) s.v += Math.sin(s.t * 5.1 + s.seed % 5) * s.titre * 3 * dt;
    s.isi = clamp(s.isi + s.v * dt);
    if (s.isi === 0 || s.isi === 1) s.v = 0;
    s.t += dt;
    const k = kasikta(s);
    if (g.vur[0]) {
      if (k >= 0) s.kasik[k][1] = 1;
      else s.say += 0.35; // stirred for nothing: it cools, and one has looked away
    }
    for (const q of s.kasik) if (!q[1] && s.t >= q[0] + ATES.karis) q[1] = -1;
    if (s.t < 1.4) return; // until it has caught
    const off = Math.abs(s.isi - istek(s)) - s.bant;
    s.say += dt;
    s.iyi += dt * (off <= 0 ? 1 : clamp(1 - off / 0.12) * 0.4);
    if (s.isi - istek(s) > s.bant + 0.12) s.yanik += dt;
  },
  nokta: (_s, x) => (x < 40 ? 0 : 1),
  bitti: (s) => s.t >= ATES.sure,
  yol: (s) => clamp(s.t / ATES.sure),
  puan: (s) => clamp(0.82 * (s.iyi / Math.max(1, s.say)) + 0.18 * (s.kasik.filter((q) => q[1] === 1).length / s.kasik.length) - Math.min(0.2, s.yanik * 0.03)),
  kendi: (s) => ({ tut: [false, s.isi + s.v * 0.24 < istek(s, s.t + 0.24)], vur: [kasikta(s) >= 0 && s.t > s.kasik[kasikta(s)][0] + 0.3] }),
};

// ---- three strings --------------------------------------------------------------------------------------------------------------------------------------------
export const TEL = { x: 34, hiz: 58, yy: [19, 39, 59], tam: 0.11, ol: 0.23 };
export interface Tel {
  t: number; sure: number;
  /** When, on which string, and what became of it: 0 still coming, 2 to the point, 1 near enough, −1 gone by. */
  nota: [number, number, number][];
  /** Struck when there was nothing; how many in a row; the most there were. */
  bos: number; seri: number; enSeri: number;
  /** When each of them was last struck, and how. */
  son: [number, number][];
}
const tel: Tezgah<Tel> = {
  ad: "Üç tel", en: 168, boy: 78,
  kural: "Boncuk çizgiye gelince o tele vur. Üç tel, üç düğme; sırayı ezberleme, dinle.",
  tus: () => [{ ad: "Üst tel", keys: ["ArrowUp", "KeyA", "Digit1", "KeyJ"] }, { ad: "Orta tel", keys: ["ArrowRight", "KeyS", "Digit2", "KeyK", "Space"] }, { ad: "Alt tel", keys: ["ArrowDown", "KeyD", "Digit3", "KeyL"] }],
  kur: (seed, zor, el) => {
    // two turns of phrase and a third that is heard once: that is how a tune is made
    const beat = [0.8, 0.72, 0.65, 0.58, 0.53, 0.49][Math.max(0, Math.min(5, Math.round(zor)))],
      phrase = (k: number): [number, number][] => {
        const out: [number, number][] = [];
        let l = Math.floor(hash(seed, k, 1) * 3);
        for (let i = 0; i < 4; i++) {
          // a breath in it, now and then, and never two
          if (i && out.length === i && hash(seed, k, 10 + i) < 0.14) continue;
          l = clamp(l + Math.floor(hash(seed, k, 20 + i) * 3) - 1, 0, 2);
          out.push([i, l]);
          if (zor >= 2 && hash(seed, k, 30 + i) < 0.12 + zor * 0.05) out.push([i + 0.5, clamp(l + (hash(seed, k, 40 + i) < 0.5 ? 1 : -1), 0, 2)]);
        }
        return out;
      },
      own = [phrase(1), phrase(2), phrase(3)],
      nota: Tel["nota"] = [],
      long = 14.5 + el; // `el`: how much longer than an evening at home
    for (let bar = 0, m = 2.4; ; bar++, m += beat * 4) {
      if (m + beat * 4 > long + 1) break;
      for (const [i, l] of own[[0, 0, 1, 0, 0, 0, 1, 2][bar % 8]]) nota.push([m + i * beat, l, 0]);
    }
    return { t: 0, sure: (nota.at(-1)?.[0] ?? 10) + 0.9, nota, bos: 0, seri: 0, enSeri: 0, son: [[-9, 0], [-9, 0], [-9, 0]] };
  },
  adim: (s, dt, g) => {
    s.t += dt;
    for (let l = 0; l < 3; l++) {
      if (!g.vur[l]) continue;
      let best = -1;
      s.nota.forEach((q, i) => {
        if (!q[2] && q[1] === l && Math.abs(q[0] - s.t) <= TEL.ol && (best < 0 || Math.abs(q[0] - s.t) < Math.abs(s.nota[best][0] - s.t))) best = i;
      });
      if (best < 0) {
        s.bos++;
        s.seri = 0;
        s.son[l] = [s.t, 0];
        continue;
      }
      s.nota[best][2] = Math.abs(s.nota[best][0] - s.t) <= TEL.tam ? 2 : 1;
      s.enSeri = Math.max(s.enSeri, ++s.seri);
      s.son[l] = [s.t, s.nota[best][2]];
    }
    for (const q of s.nota) if (!q[2] && s.t > q[0] + TEL.ol) {
      q[2] = -1;
      s.seri = 0;
    }
  },
  nokta: (_s, _x, y) => (y < 29 ? 0 : y < 49 ? 1 : 2),
  bitti: (s) => s.t >= s.sure,
  yol: (s) => clamp(s.t / s.sure),
  puan: (s) => clamp(s.nota.reduce((a, q) => a + (q[2] === 2 ? 1 : q[2] === 1 ? 0.62 : 0), 0) / Math.max(1, s.nota.length) - s.bos * 0.03),
  kendi: (s) => ({ tut: [], vur: [0, 1, 2].map((l) => s.nota.some((q) => !q[2] && q[1] === l && s.t >= q[0] - 0.02)) }),
};

// ---- a box of wires -------------------------------------------------------------------------------------------------------------------------------------------
export const KABLO = { sure: 34, tur: 4, x0: 22, x1: 146 };
export interface Kablo {
  t: number; seed: number; zor: number;
  tur: number;
  /** How many there are; which two change places, one after another; where the lit one begins and where it comes out. */
  n: number; takas: number[]; bas: number; son: number;
  /** When this one was opened; what has been tried; a moment to see that it was the one. */
  m: number; yanlis: number[]; oldu: number;
  puan: number[];
}
export const kabloY = (n: number, i: number): number => Math.round(112 / 2 + (i - (n - 1) / 2) * (n <= 4 ? 24 : 21));
function kutu(s: Kablo): void {
  const r = (k: number): number => hash(s.seed, s.tur * 50 + k, 37),
    swaps = 3 + s.tur + Math.round(s.zor * 0.6);
  s.n = Math.min(5, 3 + (s.tur > 0 ? 1 : 0) + (s.zor >= 2 && s.tur > 1 ? 1 : 0));
  s.takas = [];
  for (let i = 0; i < swaps; i++) {
    let a = Math.floor(r(i) * (s.n - 1));
    if (a === s.takas.at(-1)) a = (a + 1) % (s.n - 1); // there and back again is no knot
    s.takas.push(a);
  }
  s.bas = Math.floor(r(90) * s.n);
  s.son = s.takas.reduce((at, a) => (at === a ? a + 1 : at === a + 1 ? a : at), s.bas);
  s.m = s.t;
  s.yanlis = [];
  s.oldu = 0;
}
/** Where the wire that begins at `i` lies after each of the changes. */
export const yolu = (s: Kablo, i: number): number[] => s.takas.reduce((l, a) => [...l, l.at(-1) === a ? a + 1 : l.at(-1) === a + 1 ? a : l.at(-1)!], [i]);
const kablo: Tezgah<Kablo> = {
  ad: "Kablo kutusu", en: 168, boy: 112,
  kural: "Yanan kablo sağda hangi uca çıkıyor? Gözünle takip et, o uca dokun. Dört kutu var.",
  tus: (s) => Array.from({ length: s.n }, (_, i) => ({ ad: String(i + 1), keys: [`Digit${i + 1}`, `Numpad${i + 1}`] })),
  kur: (seed, zor) => {
    const s: Kablo = { t: 0, seed, zor, tur: 0, n: 3, takas: [], bas: 0, son: 0, m: 0, yanlis: [], oldu: 0, puan: [] };
    kutu(s);
    return s;
  },
  adim: (s, dt, g) => {
    s.t += dt;
    if (s.oldu) {
      if (s.t - s.oldu < 0.7) return;
      if (++s.tur < KABLO.tur) kutu(s);
      return;
    }
    const i = g.vur.findIndex((q, k) => q && k < s.n && !s.yanlis.includes(k));
    if (i < 0 || s.tur >= KABLO.tur) return;
    if (i !== s.son) return void s.yanlis.push(i);
    s.oldu = s.t;
    s.puan.push(s.yanlis.length ? [0, 0.3, 0.12][s.yanlis.length] ?? 0 : 0.7 + 0.3 * clamp(1 - (s.t - s.m - 3) / 6));
  },
  nokta: (s, x, y) => {
    if (x < 90) return -1;
    const i = Array.from({ length: s.n }, (_, k) => k).findIndex((k) => Math.abs(y - kabloY(s.n, k)) <= 11);
    return i;
  },
  bitti: (s) => s.tur >= KABLO.tur || s.t >= KABLO.sure,
  yol: (s) => clamp(s.t / KABLO.sure),
  puan: (s) => clamp(s.puan.reduce((a, b) => a + b, 0) / KABLO.tur),
  kendi: (s) => ({ tut: [], vur: Array.from({ length: s.n }, (_, i) => !s.oldu && i === s.son && s.t - s.m > 1.5) }),
};

/** All of them. Those out of doors come in parcels of their own (core/late.ts) and are taken out when somebody plays. */
export const TEZGAH = {
  ates, tel, kablo, demir, dans, bilek, nisan,
  get bilardo() { return bilardo; }, get basket() { return basket; }, get yaris() { return yaris; }, get kulac() { return kulac; }, get kurek() { return kurek; }, get vapur() { return vapur; }, get tirtil() { return tirtil; }, get masaj() { return masaj; }, get ilmek() { return ilmek; }, get kare() { return kare; }, get golf() { return golf; }, get kanat() { return kanat; }, get yelken() { return yelken; }, get raket() { return raket; },
};
export type OyunId = keyof typeof TEZGAH;
/** One of them from beginning to end, played by whoever `kim` is: for the tests, and for nobody else. */
export function oyna(id: OyunId, seed: number, zor: number, el: number, kim: (s: never) => Giris, dt = 1 / 60): number {
  const g = TEZGAH[id] as unknown as Tezgah<object>,
    s = g.kur(seed, zor, el);
  for (let i = 0; i < 90 / dt && !g.bitti(s); i++) g.adim(s, dt, kim(s as never));
  return g.puan(s);
}
