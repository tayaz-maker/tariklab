// Four more of the small games of the hand (sim/play/el.ts), for a body and an evening out: a bar that goes up and has to come down again in the same time, a
// floor whose tiles light up one after another, an arm on a table with another arm against it, a ring of paper twenty-five paces away. The same rules
// hold as for the others: what is held and what is struck goes in, a number from nought to one comes out, the same seed is the same evening, and each of
// them can play itself. It comes after the first screen (core/late.ts).
import { hash } from "../../core/rng.ts";
import type { Tezgah } from "./el.ts";

const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));

// ---- a bar -------------------------------------------------------------------------------------------------------------------------------------------------
/** How many times it is lifted; where the top and the bottom of it are. */
export const DEMIR = { tekrar: 8, ust: 0.84, alt: 0.16, sure: 40 };
export interface Demir {
  t: number; seed: number;
  /** Where the bar is, and how fast it went last. */
  h: number; v: number;
  /** On the way up, or on the way down. */
  yukari: boolean;
  /** How strong this arm is and how heavy the iron: it goes slower every time. */
  guc: number; yuk: number;
  /** Which one it is; how each of them went. */
  n: number; notlar: number[];
  /** How far this one has been up; how long it has been held there; when it turned. */
  tepe: number; durdu: number; don: number;
  bas: boolean;
}
/** How fast it goes up now, and how fast it comes down when it is let go. */
export const demirHiz = (s: Demir): [number, number] => {
  const r = (k: number): number => hash(s.seed, s.n * 7 + k, 43);
  return [(1.28 - s.yuk * 0.07 + s.guc * 0.05) * (1 - s.n * 0.045) * (0.94 + r(1) * 0.12), (1.02 + s.yuk * 0.045 + s.n * 0.02) * (0.94 + r(2) * 0.12)];
};
/** How good a turn at this height is: full marks in the middle of the mark, something at its edge, little outside it; the heavier, the less is let pass. */
const donus = (off: number, yuk: number): number => {
  const q = off - (0.075 - yuk * 0.008);
  return q <= 0 ? 1 : q <= 0.09 ? 1 - q * 3.6 : clamp(0.676 - (q - 0.09) * 2.8);
};
export const demir: Tezgah<Demir> = {
  ad: "Demir", en: 168, boy: 92,
  kural: "Basılı tut, demir kalkar. Tepedeki yeşilde bırak; aşağıdaki yeşile inince yeniden bas. Sekiz tekrar.",
  tus: () => [{ ad: "Kaldır", keys: ["Space", "ArrowUp", "KeyW", "KeyE"], tut: true }],
  kur: (seed, zor, el) => ({ t: 0, seed, h: 0.08, v: 0, yukari: false, guc: clamp(el, 0, 6), yuk: clamp(zor, 0, 6), n: 0, notlar: [], tepe: 0, durdu: 0, don: 0, bas: false }),
  adim: (s, dt, g) => {
    s.t += dt;
    const on = !!g.tut[0],
      [up, down] = demirHiz(s);
    if (on && !s.bas) {
      // pressed: the next one begins. Too high up, and it has only been half let down
      if (s.yukari === false && s.n < DEMIR.tekrar) {
        s.yukari = true;
        s.don = s.n && s.h > 0.02 ? donus(Math.abs(s.h - DEMIR.alt * 0.62), s.yuk) : 1;
        s.tepe = s.h;
        s.durdu = 0;
      }
    } else if (!on && s.bas && s.yukari) {
      // let go: that was one of them, and it is as good as its two turns
      s.yukari = false;
      s.notlar.push(clamp(donus(Math.abs(Math.min(1, s.tepe) - (DEMIR.ust + 0.08)), s.yuk) * 0.62 + s.don * 0.38 - Math.max(0, s.durdu - 0.35) * 0.5));
      s.n++;
    }
    s.bas = on;
    const want = on && s.yukari ? up : -down;
    s.v += (want - s.v) * Math.min(1, dt * 11);
    s.h = clamp(s.h + s.v * dt);
    if (s.yukari) {
      s.tepe = Math.max(s.tepe, s.h);
      if (s.h >= 0.985) s.durdu += dt; // held out at the top it only tires
    }
    if (s.h <= 0 || s.h >= 1) s.v = 0;
  },
  nokta: () => 0,
  bitti: (s) => s.t >= DEMIR.sure || (s.n >= DEMIR.tekrar && s.h <= DEMIR.alt),
  yol: (s) => clamp(s.n / DEMIR.tekrar),
  puan: (s) => clamp(s.notlar.reduce((a, b) => a + b, 0) / DEMIR.tekrar),
  kendi: (s) => {
    const [up] = demirHiz(s);
    if (s.n >= DEMIR.tekrar) return { tut: [false], vur: [] };
    if (s.yukari) return { tut: [s.h + up * 0.03 < DEMIR.ust + 0.08], vur: [] };
    return { tut: [s.h <= DEMIR.alt * 0.62 + 0.05], vur: [] };
  },
};

// ---- a floor -----------------------------------------------------------------------------------------------------------------------------------------------
/** The four tiles: up, right, down, left; how near a step has to be. */
export const PIST = { yon: [[0, -1], [1, 0], [0, 1], [-1, 0]] as [number, number][], tam: 0.12, ol: 0.25, orta: [84, 47] as [number, number], ara: [44, 27] as [number, number] };
export interface Dans {
  t: number; sure: number; vurus: number;
  /** When, on which tile, and what became of it: 0 to come, 2 on the beat, 1 near enough, −1 missed. */
  adimlar: [number, number, number][];
  bos: number; seri: number; enSeri: number;
  /** The last tile stepped on, when, how. */
  son: [number, number, number];
}
export const dans: Tezgah<Dans> = {
  ad: "Pist", en: 168, boy: 94,
  kural: "Yanan taşa, çerçevesi taşa oturduğu anda bas. Sıradaki taş önceden soluk yanar.",
  tus: () => [{ ad: "Yukarı", keys: ["ArrowUp", "KeyW", "KeyJ"] }, { ad: "Sağ", keys: ["ArrowRight", "KeyD"] }, { ad: "Aşağı", keys: ["ArrowDown", "KeyS", "Space"] }, { ad: "Sol", keys: ["ArrowLeft", "KeyA"] }],
  kur: (seed, zor, el) => {
    const beat = [0.78, 0.7, 0.63, 0.57, 0.52, 0.48][clamp(Math.round(zor), 0, 5)],
      /** Eight counts of it: a figure that comes round again, the way a chorus does. */
      figure = (k: number): [number, number][] => {
        const out: [number, number][] = [];
        let d = Math.floor(hash(seed, k, 51) * 4);
        for (let i = 0; i < 8; i++) {
          if (i % 4 === 3 && hash(seed, k, 60 + i) < 0.4) continue; // a count to breathe on
          // round, across, or once more on the same one
          const q = hash(seed, k, 70 + i);
          d = (d + (q < 0.36 ? 1 : q < 0.7 ? 3 : q < 0.92 ? 2 : 0)) % 4;
          out.push([i, d]);
          if (zor >= 3 && hash(seed, k, 80 + i) < 0.07 * zor) out.push([i + 0.5, (d + 1 + Math.floor(hash(seed, k, 90 + i) * 3)) % 4]);
        }
        return out;
      },
      own = [figure(1), figure(2), figure(3)],
      adimlar: Dans["adimlar"] = [],
      long = 15 + el;
    for (let k = 0, m = 2.2; m + beat * 8 <= long + 3.2; k++, m += beat * 8) for (const [i, d] of own[[0, 1, 0, 2][k % 4]]) adimlar.push([m + i * beat, d, 0]);
    // no tile is left out of a whole song
    for (let d = 0; d < 4; d++) if (!adimlar.some((q) => q[1] === d)) {
      const often = [0, 1, 2, 3].sort((a, b) => adimlar.filter((q) => q[1] === b).length - adimlar.filter((q) => q[1] === a).length)[0];
      adimlar.filter((q) => q[1] === often)[1][1] = d;
    }
    return { t: 0, sure: (adimlar.at(-1)?.[0] ?? 12) + 0.9, vurus: beat, adimlar, bos: 0, seri: 0, enSeri: 0, son: [-1, -9, 0] };
  },
  adim: (s, dt, g) => {
    s.t += dt;
    for (let d = 0; d < 4; d++) {
      if (!g.vur[d]) continue;
      let best = -1;
      s.adimlar.forEach((q, i) => {
        if (!q[2] && q[1] === d && Math.abs(q[0] - s.t) <= PIST.ol && (best < 0 || Math.abs(q[0] - s.t) < Math.abs(s.adimlar[best][0] - s.t))) best = i;
      });
      if (best < 0) {
        s.bos++;
        s.seri = 0;
        s.son = [d, s.t, 0];
        continue;
      }
      s.adimlar[best][2] = Math.abs(s.adimlar[best][0] - s.t) <= PIST.tam ? 2 : 1;
      s.enSeri = Math.max(s.enSeri, ++s.seri);
      s.son = [d, s.t, s.adimlar[best][2]];
    }
    for (const q of s.adimlar) if (!q[2] && s.t > q[0] + PIST.ol) {
      q[2] = -1;
      s.seri = 0;
    }
  },
  nokta: (_s, x, y) => {
    const dx = (x - PIST.orta[0]) / PIST.ara[0],
      dy = (y - PIST.orta[1]) / PIST.ara[1];
    return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0;
  },
  bitti: (s) => s.t >= s.sure,
  yol: (s) => clamp(s.t / s.sure),
  puan: (s) => clamp(s.adimlar.reduce((a, q) => a + (q[2] === 2 ? 1 : q[2] === 1 ? 0.62 : 0), 0) / Math.max(1, s.adimlar.length) - s.bos * 0.025),
  kendi: (s) => ({ tut: [], vur: [0, 1, 2, 3].map((d) => s.adimlar.some((q) => !q[2] && q[1] === d && s.t >= q[0] - 0.02)) }),
};

// ---- an arm on a table --------------------------------------------------------------------------------------------------------------------------------------
export const BILEK = { sure: 24 };
export interface Bilek {
  t: number; seed: number; zor: number; el: number;
  /** Where the two hands are: −1 one's own on the table, 1 the other's. */
  a: number;
  /** What is left in the arm, from nought to one. */
  guc: number;
  /** When he takes a breath, and for how long; which of those has been used. */
  soluk: [number, number][]; oldu: number[];
  /** The last push: when, and whether it was at the right moment. */
  son: [number, number];
  bos: number;
  /** How early in his breath each push has come, all together: a push at the end of one moves little. */
  erken: number;
}
/** The breath he is taking just now. */
export const solukta = (s: Bilek): number => s.soluk.findIndex(([m, d]) => s.t >= m && s.t < m + d);
/** How hard he pushes: a wave that gathers before every breath. */
export const itis = (s: Bilek): number => {
  if (solukta(s) >= 0) return 0.02;
  const next = s.soluk.find((q) => q[0] > s.t),
    k = next ? clamp(1 - (next[0] - s.t) / 2.2) : 0.6;
  return (0.07 + s.zor * 0.0112) * (0.55 + 0.75 * k);
};
export const bilek: Tezgah<Bilek> = {
  ad: "Bilek", en: 168, boy: 88,
  kural: "Basılı tut, direnirsin; kolun yorulur. O soluk alınca, yüzü parladığı an Yüklen.",
  tus: () => [{ ad: "Diren", keys: ["Space", "ArrowLeft", "KeyA"], tut: true }, { ad: "Yüklen", keys: ["ArrowRight", "ArrowUp", "KeyD", "KeyE", "KeyK"] }],
  kur: (seed, zor, el) => {
    const r = (k: number): number => hash(seed, k, 47),
      soluk: Bilek["soluk"] = [];
    for (let m = 2.6 + r(1), i = 0; m < BILEK.sure - 1; i++) {
      const long = 0.8 - zor * 0.045 + r(i * 3 + 2) * 0.14;
      soluk.push([m, long]);
      m += long + 1.7 + r(i * 3 + 3) * 1.5;
    }
    return { t: 0, seed, zor: clamp(zor, 0, 6), el: clamp(el, 0, 8), a: 0, guc: 1, soluk, oldu: [], son: [-9, 0], bos: 0, erken: 0 };
  },
  adim: (s, dt, g) => {
    if (bilek.bitti(s)) return;
    s.t += dt;
    if (s.t < 1) return; // the hands are being put together
    const k = solukta(s),
      hold = !!g.tut[0] && s.guc > 0.02;
    s.guc = clamp(s.guc + (hold ? -0.145 : 0.12) * dt);
    s.a -= itis(s) * (hold ? 0.16 : 1) * (1 - s.el * 0.035) * dt * 1.5;
    if (g.vur[1]) {
      const good = k >= 0 && !s.oldu.includes(k);
      if (good) {
        const u = clamp(1 - Math.max(0, (s.t - s.soluk[k][0]) / s.soluk[k][1] - 0.3));
        s.oldu.push(k);
        s.erken += u;
        s.a += (0.4 + s.el * 0.014) * (0.55 + 0.45 * s.guc) * (0.78 + 0.22 * u);
      } else {
        s.a -= 0.05;
        s.guc = clamp(s.guc - 0.13);
        s.bos++;
      }
      s.son = [s.t, good ? 1 : 0];
    }
    s.a = clamp(s.a, -1, 1);
  },
  nokta: (_s, x) => (x < 84 ? 0 : 1),
  bitti: (s) => Math.abs(s.a) >= 1 || s.t >= BILEK.sure,
  yol: (s) => clamp(s.t / BILEK.sure),
  puan: (s) => (s.a >= 1 ? clamp(0.8 + 0.2 * (s.erken / Math.max(1, s.oldu.length)) - s.bos * 0.01, 0.8) : clamp((s.a + 1) / 2) * 0.78),
  kendi: (s) => {
    const k = solukta(s);
    return { tut: [k < 0 && itis(s) > 0.07 && s.guc > 0.45], vur: [false, k >= 0 && !s.oldu.includes(k) && s.t > s.soluk[k][0] + 0.2] };
  },
};

// ---- a ring of paper --------------------------------------------------------------------------------------------------------------------------------------
export const NISAN = { atis: 6, sure: 36, r: 30 };
export interface Nisan {
  t: number; seed: number; zor: number; el: number;
  /** Where the sight is, from the middle of the paper. */
  x: number; y: number;
  /** How long the breath has been held; what is left of it. */
  nefes: number; ciger: number;
  /** Where each of them went; when the last one did; how far the hand is still thrown up. */
  iz: [number, number][]; son: number; tep: number;
}
/** How far the hand wanders: less and less while the breath is held, and more again once it has been held too long. */
export const salinim = (s: Nisan): number => (17 + s.zor * 1.7 - s.el * 0.9) * (s.nefes > 0 ? (s.nefes < 2.5 ? 0.66 - s.nefes * 0.16 : 0.26 + (s.nefes - 2.5) * 0.7) : 1 + (1 - s.ciger) * 0.4);
const isabet = ([x, y]: [number, number]): number => {
  const d = Math.hypot(x, y);
  return d <= 3 ? 1 : d <= NISAN.r ? 1 - ((d - 3) / (NISAN.r - 3)) ** 0.72 * 0.94 : 0;
};
export const nisan: Tezgah<Nisan> = {
  ad: "Poligon", en: 168, boy: 92,
  kural: "Nefesini tutunca el durur; çok tutarsan daha beter titrer. Artı ortadayken tetiğe dokun. Altı atış.",
  tus: () => [{ ad: "Nefesini tut", keys: ["Space", "ArrowLeft", "KeyA"], tut: true }, { ad: "Tetik", keys: ["ArrowRight", "ArrowUp", "KeyD", "KeyE", "KeyK"] }],
  kur: (seed, zor, el) => ({ t: 0, seed, zor: clamp(zor, 0, 6), el: clamp(el, 0, 8), x: 0, y: 0, nefes: 0, ciger: 1, iz: [], son: -9, tep: 0 }),
  adim: (s, dt, g) => {
    if (nisan.bitti(s)) return;
    s.t += dt;
    const hold = !!g.tut[0] && s.ciger > 0;
    s.nefes = hold ? s.nefes + dt : 0;
    s.ciger = clamp(s.ciger + (hold ? -0.27 : 0.42) * dt);
    const q = hash(s.seed, 3, 53) * 6.28,
      wide = salinim(s),
      tx = (Math.sin(s.t * 1.9 + q) * 0.72 + Math.sin(s.t * 4.63 + q * 2) * 0.34) * wide,
      ty = (Math.sin(s.t * 2.71 + q * 3) * 0.66 + Math.cos(s.t * 5.57 + q) * 0.3) * wide - s.tep;
    s.x += (tx - s.x) * Math.min(1, dt * 7);
    s.y += (ty - s.y) * Math.min(1, dt * 7);
    s.tep = Math.max(0, s.tep - dt * 26);
    if (g.vur[1] && s.t > 0.8 && s.t - s.son > 0.75 && s.iz.length < NISAN.atis) {
      s.iz.push([Math.round(s.x * 10) / 10, Math.round(s.y * 10) / 10]);
      s.son = s.t;
      s.tep = 15 - s.el * 0.8;
    }
  },
  nokta: (_s, x) => (x < 60 ? 0 : 1),
  bitti: (s) => s.t >= NISAN.sure || (s.iz.length >= NISAN.atis && s.t - s.son > 0.9),
  yol: (s) => clamp(s.iz.length / NISAN.atis),
  puan: (s) => clamp(s.iz.reduce((a, q) => a + isabet(q), 0) / NISAN.atis),
  kendi: (s) => {
    // whoever knows waits for it, as long as there is time to wait
    const left = (NISAN.sure - s.t) / Math.max(1, NISAN.atis - s.iz.length);
    return { tut: [s.t - s.son > 0.4 && (s.nefes > 0 ? s.nefes < 2.75 : s.ciger > 0.7)], vur: [false, s.t - s.son > 1.1 && s.nefes > 0.6 && Math.hypot(s.x, s.y) < (left > 3.1 ? 2.95 : left > 2.4 ? 4 : 7)] };
  },
};
/** What the paper says: ten in the middle. */
export const halka = (q: [number, number]): number => {
  const d = Math.hypot(q[0], q[1]);
  return d > NISAN.r ? 0 : Math.max(1, 10 - Math.floor(d / 3));
};
