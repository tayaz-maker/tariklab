// Three more of the small games of the hand (sim/play/el.ts): two needles and a row that says plain or purl, a finder through which somebody goes by, a green
// table with a net across it. The same seed is the same row, the same passer-by and the same service, however the seconds are cut up; each knows how to play
// itself. Nothing here knows of a screen (ui/play/el6.ts draws them). It comes after the first screen (core/late.ts).
import { hash } from "../../core/rng.ts";
import type { Giris, Tezgah } from "./el.ts";

const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));

// ---- two needles ------------------------------------------------------------------------------------------------------------------------------------------------------
/** So many seconds; so many stitches are a full row; how wide a row is; what a dropped one costs. */
export const ILMEK = { sure: 18, tam: 44, en: 20, dus: 0.55 };
/** Borders, a line for each row: x is purl. Knitted right, they can be seen in what hangs from the needles. */
const DESEN = [
  ["..xx..xx..xx..xx..xx", "xx..xx..xx..xx..xx..", "..xx..xx..xx..xx..xx", "xx..xx..xx..xx..xx.."],
  ["x...x...x...x...x...", ".x.x.x.x.x.x.x.x.x.x", "..x...x...x...x...x.", ".x.x.x.x.x.x.x.x.x.x"],
  [".xx.xx..xx.xx..xx.xx", "xxxxxxx.xxxxxx.xxxxx", ".xxxxx...xxxx...xxx.", "..xxx.....xx.....x.."],
  ["xxx...xxx...xxx...xx", "x.x...x.x...x.x...x.", "xxx...xxx...xxx...xx", "....................".replace(/\./g, "x")],
];
export interface Ilmek {
  t: number; seed: number;
  /** Stitch by stitch: 0 plain, 1 purl. */
  sira: number[];
  n: number;
  /** What has become of each: 1 right, 0 dropped. */
  oldu: number[];
  /** Nothing goes in before this. */
  bekle: number;
  son: [number, number];
}
export const ilmek: Tezgah<Ilmek> = {
  ad: "İki şiş", en: 168, boy: 84,
  kural: "Şişin ucundaki ilmeğe bak: V ise düz, çizgi ise ters. Acele yok; yanlış ilmek kaçar, geri almak zaman ister.",
  tus: () => [{ ad: "Düz", keys: ["ArrowLeft", "KeyA", "KeyJ"] }, { ad: "Ters", keys: ["ArrowRight", "KeyD", "KeyL"] }],
  kur: (seed, zor) => {
    const d = DESEN[Math.min(DESEN.length - 1, Math.floor(hash(seed, 6101) * (1.4 + zor * 0.7)))],
      off = Math.floor(hash(seed, 6103) * 4);
    return { t: 0, seed, sira: d.flatMap((l) => [...l].map((_, i) => (l[(i + off) % l.length] === "x" ? 1 : 0))), n: 0, oldu: [], bekle: 0, son: [-9, 1] };
  },
  adim: (s, dt, g) => {
    s.t += dt;
    if (s.t < s.bekle || s.n >= s.sira.length) return;
    const i = g.vur[0] ? 0 : g.vur[1] ? 1 : -1;
    if (i < 0) return;
    const ok = i === s.sira[s.n];
    s.oldu.push(ok ? 1 : 0);
    s.n++;
    s.son = [s.t, ok ? 1 : 0];
    if (!ok) s.bekle = s.t + ILMEK.dus;
  },
  nokta: (_s, x) => (x < 84 ? 0 : 1),
  bitti: (s) => s.t >= ILMEK.sure || s.n >= s.sira.length,
  yol: (s) => clamp(Math.max(s.t / ILMEK.sure, s.n / s.sira.length)),
  puan: (s) => clamp((s.oldu.reduce((a, q) => a + q, 0) - s.oldu.filter((q) => !q).length * 0.8) / ILMEK.tam),
  kendi: (s) => ({ tut: [], vur: s.n < s.sira.length && s.t - s.son[0] > 0.3 && s.t >= s.bekle ? [s.sira[s.n] === 0, s.sira[s.n] === 1] : [] }),
};

// ---- a finder ----------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Three frames of film, so many seconds; the frame in the middle of the glass. */
export const KARE = { film: 3, sure: 18, x0: 58, x1: 110, y0: 20, y1: 60 };
export interface Kare {
  t: number; seed: number; zor: number;
  film: number;
  /** Who goes by: where it starts and ends, when, how long it takes; which of the four it is. */
  gecen: { t: number; sure: number; yon: 1 | -1; y: number; ne: number }[];
  /** What each frame was worth, and when it was taken. */
  cek: [number, number][];
}
/** Where whoever goes by is at a time, or null. It dawdles in the middle; that is the moment. */
export const gecis = (s: Kare, t = s.t): { x: number; y: number; ne: number; yon: 1 | -1 } | null => {
  const g = s.gecen.find((q) => t >= q.t && t < q.t + q.sure);
  if (!g) return null;
  const k = (t - g.t) / g.sure,
    e = k + Math.sin(k * Math.PI * 2) * 0.09;
  return { x: g.yon > 0 ? -14 + e * 196 : 182 - e * 196, y: g.y + Math.sin(k * 9 + s.seed % 5) * 3, ne: g.ne, yon: g.yon };
};
/** The ring that is turned by itself: 0 is sharp, 1 is not. It comes round several times while somebody goes by, once of them when they are in the middle. */
const cevir = (zor: number): number => 2.9 + zor * 0.1;
export const netlik = (s: Pick<Kare, "seed" | "zor">, t: number): number => Math.abs(Math.sin(t * cevir(s.zor) + (s.seed % 11)));
/** When it is sharp the next time. */
const keskin = (seed: number, zor: number, from: number): number => (Math.ceil((from * cevir(zor) + (seed % 11)) / Math.PI) * Math.PI - (seed % 11)) / cevir(zor);
/** What a frame taken now would be worth. */
export const kareDeger = (s: Kare, t = s.t): number => {
  const g = gecis(s, t);
  if (!g) return 0.06;
  const mid = 1 - clamp(Math.abs(g.x - (KARE.x0 + KARE.x1) / 2) / 34);
  return clamp(0.08 + 0.52 * mid + 0.4 * mid * (1 - netlik(s, t)));
};
export const kare: Tezgah<Kare> = {
  ad: "Üç kare", en: 168, boy: 88,
  kural: "Geçen ortadaki çerçeveye girsin, halka da daralsın; o an bas. Üç karen var, en iyisi kalır.",
  tus: () => [{ ad: "Bas", keys: ["Space", "KeyE", "Enter", "ArrowUp"] }],
  kur: (seed, zor) => {
    const gecen: Kare["gecen"] = [];
    let end = 0.1;
    for (let i = 0; i < 4; i++) {
      const sure = 3.2 - zor * 0.09 - hash(seed, i, 6113) * 0.3,
        mid = sure * (0.47 + hash(seed, i, 6111) * 0.06),
        t = keskin(seed, zor, end + 0.35 + mid) - mid;
      gecen.push({ t, sure, yon: hash(seed, i, 6115) < 0.5 ? 1 : -1, y: 34 + hash(seed, i, 6117) * 14, ne: Math.floor(hash(seed, i, 6119) * 4) });
      end = t + sure;
    }
    return { t: 0, seed, zor, film: KARE.film, cek: [], gecen };
  },
  adim: (s, dt, g) => {
    if (g.vur[0] && s.film > 0 && s.t - (s.cek.at(-1)?.[1] ?? -9) > 0.35) {
      s.cek.push([kareDeger(s), s.t]);
      s.film--;
    }
    s.t += dt;
  },
  nokta: () => 0,
  bitti: (s) => s.t >= KARE.sure || (!s.film && s.t - s.cek.at(-1)![1] > 0.9),
  yol: (s) => clamp(s.t / KARE.sure),
  puan: (s) => clamp(Math.max(0, ...s.cek.map((q) => q[0])) * 0.72 + (s.cek.reduce((a, q) => a + q[0], 0) / KARE.film) * 0.34),
  kendi: (s) => {
    // now, unless it is about to be better
    const now = kareDeger(s),
      later = Math.max(...[1, 2, 3, 4, 6, 9, 14].map((i) => kareDeger(s, s.t + i / 60)));
    return { tut: [], vur: [now > 0.7 && later <= now + 0.004] };
  },
};

// ---- a green table --------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Seen from above, lying along the picture: whoever plays stands at the left. First to five, or so many seconds. */
export const RAKET = { sayi: 5, sure: 46, x0: 16, x1: 152, y0: 10, y1: 74, kol: 9, hiz: 146 };
export interface Raket {
  t: number; seed: number; zor: number; el: number;
  /** How far down each bat is; how long one's own has been going one way (a touch moves it a little, a held key quickly). */
  ben: number; o: number; bas: number;
  /** `gec`: it has gone past the bat it was meant for. */
  top: { x: number; y: number; vx: number; vy: number; gec?: boolean } | null;
  /** Whose service it is: 1 the player's. Not before this. */
  servis: number; bekle: number;
  sayi: [number, number];
  /** How often it has come over the net this time, and in all. */
  ralli: number; uzun: number;
  n: number;
  son: [number, string];
}
const orta = (RAKET.y0 + RAKET.y1) / 2;
const servisAt = (s: Raket): void => {
  const mine = s.servis === 1,
    v = 76 + s.zor * 8,
    h = hash(s.seed, s.n, 6131) - 0.5;
  s.top = mine ? { x: RAKET.x0 + 4, y: s.ben, vx: v, vy: h * 40 } : { x: RAKET.x1 - 4, y: s.o, vx: -v, vy: h * 58 };
  s.ralli = 0;
};
const say = (s: Raket, mine: boolean, why: string): void => {
  s.sayi[mine ? 0 : 1]++;
  s.top = null;
  s.uzun = Math.max(s.uzun, s.ralli);
  s.n++;
  s.servis = s.n % 4 < 2 ? 1 : 0;
  s.bekle = s.t + 0.9;
  s.son = [s.t, why];
};
export const raket: Tezgah<Raket> = {
  ad: "Yeşil masa", en: 168, boy: 84,
  kural: "Raketin solda. Parmağını ya da okları yukarı aşağı götür, top gelince orada ol. Raketin kenarıyla vurursan top köşeye gider. Beşe gelen alır.",
  tus: () => [{ ad: "Yukarı", keys: ["ArrowUp", "KeyW"], tut: true }, { ad: "Aşağı", keys: ["ArrowDown", "KeyS"], tut: true }],
  kur: (seed, zor, el) => ({ t: 0, seed, zor: clamp(zor, 0, 8), el: clamp(el, 0, 8), ben: orta, o: orta, bas: 0, top: null, servis: 1, bekle: 0.8, sayi: [0, 0], ralli: 0, uzun: 0, n: 0, son: [-9, ""] }),
  adim: (s, dt, g) => {
    s.t += dt;
    const reach = 92 * dt,
      lo = RAKET.y0 + 3,
      hi = RAKET.y1 - 3;
    const way = (g.tut[1] ? 1 : 0) - (g.tut[0] ? 1 : 0);
    s.bas = way && Math.sign(s.bas) === way ? s.bas + way * dt : way * dt;
    if (g.yer) s.ben += clamp(g.yer[1] - s.ben, -reach * 1.5, reach * 1.5);
    else s.ben += way * Math.min(128, 42 + Math.abs(s.bas) * 400) * dt;
    s.ben = clamp(s.ben, lo, hi);
    const b = s.top;
    // the other one goes to where it will be, as fast as they are; and in between back to the middle
    const goal = b && b.vx > 0 ? b.y + b.vy * ((RAKET.x1 - 4 - b.x) / b.vx) : orta,
      fold = goal < lo ? lo * 2 - goal : goal > hi ? hi * 2 - goal : goal,
      // nobody reads a ball quite right, and the less so the longer it goes on
      eye = b && b.vx > 0 ? (hash(s.seed, s.n * 41 + s.ralli, 6137) - 0.5) * (36 - s.zor * 3 + Math.min(10, s.ralli)) : 0,
      legs = (13 + s.zor * 4) * dt;
    s.o = clamp(s.o + clamp(fold + eye - s.o, -legs, legs), lo, hi);
    if (!b) {
      if (s.t >= s.bekle && s.sayi[0] < RAKET.sayi && s.sayi[1] < RAKET.sayi) servisAt(s);
      return;
    }
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.y < lo || b.y > hi) {
      b.y = clamp(b.y, lo, hi);
      b.vy = -b.vy;
    }
    const kol = RAKET.kol + s.el * 0.35 + Math.max(0, 3 - s.zor);
    if (b.gec) {
      if (b.x < RAKET.x0 - 8) say(s, false, "Kaçtı");
      else if (b.x > RAKET.x1 + 8) say(s, true, s.ralli > 5 ? "Uzun sayı" : "Sayı");
    } else if (b.vx < 0 && b.x <= RAKET.x0 + 3) {
      const off = b.y - s.ben;
      if (Math.abs(off) > kol) return void (b.gec = true);
      s.ralli++;
      b.x = RAKET.x0 + 3;
      b.vx = Math.min(RAKET.hiz + s.zor * 6, -b.vx * 1.045 + 2);
      b.vy = clamp(off * 9.5 + b.vy * 0.25, -96, 96);
      s.son = [s.t, Math.abs(off) > kol * 0.62 ? "Köşeye" : ""];
    } else if (b.vx > 0 && b.x >= RAKET.x1 - 3) {
      const off = b.y - s.o;
      if (Math.abs(off) > RAKET.kol) return void (b.gec = true);
      b.x = RAKET.x1 - 3;
      b.vx = -Math.min(RAKET.hiz + s.zor * 6, b.vx * 1.03);
      // back to where one is not standing
      const to = lo + hash(s.seed, s.n * 97 + s.ralli, 6133) * (hi - lo),
        far = Math.abs(to - s.ben) < 10 + s.zor ? to + (to >= s.ben ? 1 : -1) * (11 + s.zor) : to;
      b.vy = clamp(((clamp(far, lo, hi) - b.y) * -b.vx) / (RAKET.x1 - RAKET.x0 - 6), -84, 84);
    }
  },
  nokta: (s, _x, y) => (y < s.ben ? 0 : 1),
  fare: { tus: 1, kural: "Raketin solda; fareyi yukarı aşağı götür, tıklamak gerekmez. Kenarıyla vurursan top köşeye gider. Beşe gelen alır." },
  bitti: (s) => s.t >= RAKET.sure || ((s.sayi[0] >= RAKET.sayi || s.sayi[1] >= RAKET.sayi) && s.t >= s.bekle),
  yol: (s) => clamp(Math.max(s.t / RAKET.sure, Math.max(...s.sayi) / RAKET.sayi)),
  puan: (s) => clamp(0.5 + (s.sayi[0] - s.sayi[1]) * 0.12),
  kendi: (s) => {
    const b = s.top,
      goal = b && b.vx < 0 ? b.y + b.vy * ((RAKET.x0 + 3 - b.x) / b.vx) : orta,
      lo = RAKET.y0 + 3,
      hi = RAKET.y1 - 3,
      fold = goal < lo ? lo * 2 - goal : goal > hi ? hi * 2 - goal : goal,
      // not the middle of the bat but its edge, away from where the other one stands
      want = b && b.vx < 0 ? fold - (s.o > orta ? -1 : 1) * RAKET.kol * 0.7 : fold;
    return { tut: [want < s.ben - 1.2, want > s.ben + 1.2], vur: [] } as Giris;
  },
};
