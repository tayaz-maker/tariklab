// The last four of the small games of the hand (sim/play/el.ts): two arms in the water, two oars and a row of buoys, and the two machines that stand by the
// wall of the arcade, which are games within the game and are played for their own sake: a ferry that is the last one tonight, and a caterpillar in the
// dark that eats lamps. The same rules hold as for all of them; the machines keep a count as well (`sayi`), for the names on the glass. It comes after the
// first screen (core/late.ts).
import { hash } from "../../core/rng.ts";
import type { Tezgah } from "./el.ts";

const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));

// ---- two arms -------------------------------------------------------------------------------------------------------------------------------------------------
export const KULAC = { yol: 100, sure: 44, dar: 0.4, gec: 0.86 };
export interface Kulac {
  t: number; seed: number; zor: number; el: number;
  /** How far, how fast; which arm is next (0 left, 2 right), when the last one went in and how good it was. */
  x: number; v: number; kol: 0 | 2; son: number; nasil: number; seri: number;
  nefes: number;
  /** How often a wave was swallowed, and when; until when one only floats. */
  yuttu: number; yut: number; dur: number; aldi: number;
}
/** How high the water stands at one's mouth: below nought there is air. */
export const dalga = (s: Kulac, t = s.t): number => Math.sin(t * (1.5 + s.zor * 0.1) + (s.seed % 11)) * 0.7 + Math.sin(t * 2.63 + (s.seed % 7)) * (0.18 + s.zor * 0.05);
export const kulac: Tezgah<Kulac> = {
  ad: "Kulaç", en: 168, boy: 84,
  kural: "Sol, sağ, sol, sağ: acele etmeden, aynı arayla. Nefesin azalınca, dalga alçakken nefes al.",
  tus: () => [{ ad: "Sol kol", keys: ["ArrowLeft", "KeyA"] }, { ad: "Nefes", keys: ["Space", "ArrowUp", "KeyW"] }, { ad: "Sağ kol", keys: ["ArrowRight", "KeyD"] }],
  kur: (seed, zor, el) => ({ t: 0, seed, zor: clamp(zor, 0, 6), el: clamp(el, 0, 8), x: 0, v: 0, kol: 0, son: -1, nasil: 0, seri: 0, nefes: 1, yuttu: 0, yut: -9, dur: 0, aldi: -9 }),
  adim: (s, dt, g) => {
    if (kulac.bitti(s)) return;
    s.t += dt;
    s.v *= Math.exp(-0.95 * dt);
    s.nefes = clamp(s.nefes - (0.066 + s.zor * 0.005 - s.el * 0.002) * dt);
    if (s.t < s.dur) {
      s.x += s.v * dt * 0.3;
      return;
    }
    if (s.nefes <= 0) {
      // on one's back for a moment, the sky and nothing else
      s.dur = s.t + 2.4;
      s.nefes = 0.55;
      s.seri = 0;
      s.v *= 0.4;
      return;
    }
    if (g.vur[1] && s.t - s.aldi > 0.45) {
      s.aldi = s.t;
      if (dalga(s) < 0.12) s.nefes = clamp(s.nefes + 0.62);
      else {
        s.yuttu++;
        s.yut = s.t;
        s.nefes = clamp(s.nefes - 0.14, 0.02);
        s.v *= 0.45;
        s.seri = 0;
      }
    }
    for (const k of [0, 2] as const) if (g.vur[k] && s.t - s.son > 0.17) {
      const gap = s.t - s.son,
        right = k === s.kol,
        good = !right ? 0 : gap < KULAC.dar ? 0.32 : gap <= KULAC.gec ? 1 : 0.66;
      s.nasil = good;
      s.seri = good === 1 ? s.seri + 1 : 0;
      s.son = s.t;
      if (!right) s.v *= 0.72;
      else {
        s.v += good * (1.62 + s.el * 0.03 + Math.min(0.3, s.seri * 0.02));
        s.kol = k === 0 ? 2 : 0;
      }
      s.nefes = clamp(s.nefes - (good === 1 ? 0.008 : 0.028));
    }
    s.x += s.v * dt;
  },
  nokta: (_s, x) => (x < 56 ? 0 : x < 112 ? 1 : 2),
  bitti: (s) => s.x >= KULAC.yol || s.t >= KULAC.sure,
  yol: (s) => clamp(s.x / KULAC.yol),
  puan: (s) => clamp(s.x >= KULAC.yol ? 0.62 + Math.max(0, KULAC.sure - s.t) * 0.0215 - s.yuttu * 0.02 : (s.x / KULAC.yol) * 0.6),
  kendi: (s) => {
    if (s.t < s.dur) return { tut: [], vur: [] };
    const air = s.nefes < 0.5 && dalga(s) < 0 && s.t - s.aldi > 0.5,
      arm = s.t - s.son > 0.52;
    return { tut: [], vur: [arm && s.kol === 0, air, arm && s.kol === 2] };
  },
};

// ---- two oars --------------------------------------------------------------------------------------------------------------------------------------------------
export const KUREK = { kapi: 7, ara: 74, sure: 52, orta: 48 };
export interface Kurek {
  t: number; seed: number; zor: number; el: number;
  x: number; y: number;
  /** Which way the bow points, how it turns, how fast it goes. */
  a: number; w: number; v: number;
  /** When each of the two was last pulled. */
  cek: [number, number];
  /** Between which two buoys: how far along, how far across; 0 to come, 1 through, −1 past. */
  kapi: [number, number, number][];
}
export const aralik = (s: Kurek): number => 32 - s.zor * 2.5;
/** What the water does by itself. */
export const akinti = (s: Kurek): number => Math.sin(s.t * 0.45 + (s.seed % 8)) * (1 + s.zor * 1.7);
export const kurek: Tezgah<Kurek> = {
  ad: "Kürek", en: 168, boy: 96,
  kural: "Sol kürek burnu sağa çevirir, sağ kürek sola; ikisi birden düz götürür. Şamandıraların arasından geç.",
  tus: () => [{ ad: "Sol kürek", keys: ["ArrowLeft", "KeyA"] }, { ad: "Sağ kürek", keys: ["ArrowRight", "KeyD"] }],
  kur: (seed, zor, el) => {
    const kapi: Kurek["kapi"] = [];
    for (let i = 0, y = KUREK.orta; i < KUREK.kapi; i++) {
      y = clamp(y + (hash(seed, i, 111) - 0.5) * (34 + zor * 8), 24, 72);
      kapi.push([70 + i * KUREK.ara, y, 0]);
    }
    return { t: 0, seed, zor: clamp(zor, 0, 6), el: clamp(el, 0, 8), x: 0, y: KUREK.orta, a: 0, w: 0, v: 0, cek: [-9, -9], kapi };
  },
  adim: (s, dt, g) => {
    if (kurek.bitti(s)) return;
    s.t += dt;
    for (const k of [0, 1] as const) if (g.vur[k] && s.t - s.cek[k] > 0.3) {
      s.cek[k] = s.t;
      s.v += 5.2 + s.el * 0.1;
      s.w += (k === 0 ? 1 : -1) * (1.28 - s.el * 0.02);
    }
    s.v *= Math.exp(-0.62 * dt);
    s.w *= Math.exp(-2.7 * dt);
    s.a = clamp(s.a + s.w * dt, -1.35, 1.35);
    const was = s.x;
    s.x += Math.cos(s.a) * s.v * dt;
    s.y += (Math.sin(s.a) * s.v + akinti(s)) * dt;
    if (s.y < 9 || s.y > 87) {
      s.y = clamp(s.y, 9, 87);
      s.v *= 0.6;
      s.a *= 0.5;
    }
    for (const q of s.kapi) if (!q[2] && was < q[0] && s.x >= q[0]) q[2] = Math.abs(s.y - q[1]) < aralik(s) / 2 - 2 ? 1 : -1;
  },
  nokta: (_s, x) => (x < 84 ? 0 : 1),
  bitti: (s) => s.t >= KUREK.sure || s.kapi.every((q) => q[2]),
  yol: (s) => clamp(s.x / s.kapi.at(-1)![0]),
  puan: (s) => {
    const in_ = s.kapi.filter((q) => q[2] === 1).length;
    return clamp((in_ / KUREK.kapi) * 0.9 + (in_ === KUREK.kapi ? 0.1 : 0));
  },
  kendi: (s) => {
    const next = s.kapi.find((q) => !q[2]);
    if (!next) return { tut: [], vur: [] };
    // where the water will have put one by then; and no haste before a gate that lies across
    const dx = next[0] - s.x,
      dy = next[1] - s.y,
      eta = dx / Math.max(6, s.v),
      want = clamp(Math.atan2(dy - akinti({ ...s, t: s.t + Math.min(eta, 2) * 0.5 }) * Math.min(eta, 2), Math.max(8, dx)), -1.1, 1.1),
      off = want - s.a - s.w * 0.36,
      free = (k: 0 | 1): boolean => s.t - s.cek[k] > 0.42;
    if (Math.abs(off) < 0.13) return { tut: [], vur: free(0) && free(1) && (s.v < 10 || Math.abs(dy) < 0.2 * Math.max(1, dx)) ? [true, true] : [] };
    return { tut: [], vur: off > 0 ? [free(0), false] : [false, free(1)] };
  },
};

// ---- a machine by the wall: the last ferry -----------------------------------------------------------------------------------------------------------------------
export const VAPUR = { sure: 75, y: 88, can: 3, hedef: 40 };
/** What comes down the water: how wide and how long it is. 0 a tanker, 1 a barge, 2 somebody in a rowing boat who has missed it, 3 a buoy, 4 a sack of simit. */
export const GELEN: [number, number][] = [[24, 46], [30, 18], [10, 9], [7, 7], [8, 7]];
export interface Vapur {
  t: number; seed: number; zor: number;
  x: number; v: number;
  /** When it comes, where, what; 0 to come, 1 taken or hit, 2 gone by. */
  gelen: [number, number, number, number][];
  yolcu: number; can: number; vurdu: number; aldi: number; seri: number;
}
export const akis = (s: Vapur, t = s.t): number => 34 + s.zor * 2 + t * 0.62;
/** How far down something is that came into sight then. */
export const asagi = (s: Vapur, at: number): number => {
  const u = s.t - at;
  return -26 + (34 + s.zor * 2 + at * 0.62) * u;
};
const vapur: Tezgah<Vapur> = {
  ad: "Son Vapur", en: 168, boy: 108,
  kural: "Vapur sağa sola gider. Sandaldaki yolcuyu al, tankerden kaç. Üç canın var; bu son vapur.",
  tus: () => [{ ad: "Sol", keys: ["ArrowLeft", "KeyA"], tut: true }, { ad: "Sağ", keys: ["ArrowRight", "KeyD"], tut: true }],
  kur: (seed, zor) => {
    const gelen: Vapur["gelen"] = [];
    for (let t = 0.6, i = 0; t < VAPUR.sure - 3; i++) {
      const k = hash(seed, i, 121),
        big = k < 0.26 ? 0 : k < 0.44 ? 1 : k < 0.52 ? 3 : 2,
        [w] = GELEN[big],
        x = 18 + w / 2 + hash(seed, i, 123) * (132 - w);
      gelen.push([t, x, big === 2 && hash(seed, i, 125) < 0.12 ? 4 : big, 0]);
      // beside something large there is always somebody who wants to come along
      if (big < 2 && hash(seed, i, 127) < 0.75) gelen.push([t + 0.25, x < 84 ? x + w / 2 + 16 + hash(seed, i, 129) * 30 : x - w / 2 - 16 - hash(seed, i, 129) * 30, 2, 0]);
      t += (big < 2 ? 1.32 : 0.86) - Math.min(0.42, t * 0.0062) - zor * 0.02;
    }
    return { t: 0, seed, zor: clamp(zor, 0, 6), x: 84, v: 0, gelen, yolcu: 0, can: VAPUR.can, vurdu: -9, aldi: -9, seri: 0 };
  },
  adim: (s, dt, g) => {
    if (vapur.bitti(s)) return;
    s.t += dt;
    const way = (g.tut[1] ? 1 : 0) - (g.tut[0] ? 1 : 0);
    s.v += (way * 92 - s.v) * Math.min(1, dt * 6.5);
    s.x = clamp(s.x + s.v * dt, 22, 146);
    for (const q of s.gelen) {
      if (q[3] || s.t < q[0]) continue;
      const y = asagi(s, q[0]),
        [w, h] = GELEN[q[2]];
      if (y > 122 + h) q[3] = 2;
      if (Math.abs(q[1] - s.x) > w / 2 + 7 || Math.abs(y - VAPUR.y) > h / 2 + 11) continue;
      if (q[2] === 2 || q[2] === 4) {
        q[3] = 1;
        s.aldi = s.t;
        s.seri++;
        s.yolcu += q[2] === 4 ? 3 : 1;
      } else if (s.t - s.vurdu > 1.4) {
        q[3] = q[2] === 3 ? 1 : q[3];
        s.can--;
        s.vurdu = s.t;
        s.seri = 0;
      }
    }
  },
  nokta: (s, x) => (x < s.x ? 0 : 1),
  bitti: (s) => s.can <= 0 || s.t >= VAPUR.sure,
  yol: (s) => clamp(s.t / VAPUR.sure),
  puan: (s) => clamp(s.yolcu / VAPUR.hedef),
  sayi: (s) => s.yolcu,
  kendi: (s) => {
    // the place across that is safest, and among those the one with somebody waving in it
    const near = s.gelen.filter((q) => !q[3] && s.t >= q[0] && asagi(s, q[0]) < VAPUR.y + 30);
    let best = s.x,
      top = -1e9;
    for (let x = 24; x <= 144; x += 6) {
      let v = -Math.abs(x - s.x) * 0.05 - Math.abs(x - 84) * 0.01;
      for (const q of near) {
        const [w, h] = GELEN[q[2]],
          y = asagi(s, q[0]),
          left = (VAPUR.y - 11 - h / 2 - y) / akis(s, q[0]), // seconds until it is here
          good = q[2] === 2 || q[2] === 4;
        if (y > VAPUR.y + 12 + h / 2) continue;
        if (good) v += Math.abs(q[1] - x) < 7 && Math.abs(x - s.x) / 84 < Math.max(0.05, left + 0.3) ? 3 - Math.max(0, left) * 0.5 : 0;
        else {
          if (Math.abs(q[1] - x) < w / 2 + 12) v -= 30 - Math.min(20, Math.max(0, left) * 9);
          // nor across its bow on the way there
          if (left < 0.9 && Math.min(x, s.x) - 9 < q[1] + w / 2 && Math.max(x, s.x) + 9 > q[1] - w / 2 && Math.sign(q[1] - s.x) === Math.sign(x - s.x) && Math.abs(q[1] - s.x) > w / 2 + 7) v -= 24;
        }
      }
      if (v > top) {
        top = v;
        best = x;
      }
    }
    const off = best - s.x - s.v * 0.09;
    return { tut: [off < -2.5, off > 2.5], vur: [] };
  },
};

// ---- and the one beside it: a caterpillar in the dark ----------------------------------------------------------------------------------------------------------------
export const TIRTIL = { en: 21, boy: 12, kare: 8, sure: 80, hedef: 30 };
const GIT: [number, number][] = [[0, -1], [1, 0], [0, 1], [-1, 0]];
export interface Tirtil {
  t: number; seed: number; zor: number;
  /** From the head on, as numbers of the field; which way, and which way next. */
  boy: number[]; yon: number; sira: number[];
  lamba: number; n: number; uzat: number;
  /** Until the next step; when a lamp was last eaten; bitten. */
  ara: number; yedi: number; oldu: boolean;
}
const hucre = (x: number, y: number): number => ((y + TIRTIL.boy) % TIRTIL.boy) * TIRTIL.en + ((x + TIRTIL.en) % TIRTIL.en);
export const yeri = (c: number): [number, number] => [c % TIRTIL.en, Math.floor(c / TIRTIL.en)];
const komsu = (c: number, d: number): number => {
  const [x, y] = yeri(c);
  return hucre(x + GIT[d][0], y + GIT[d][1]);
};
const yeniLamba = (s: Tirtil): number => {
  for (let k = 0; k < 60; k++) {
    const c = Math.floor(hash(s.seed, s.n * 61 + k, 131) * TIRTIL.en * TIRTIL.boy);
    if (!s.boy.includes(c)) return c;
  }
  return Math.max(0, Array.from({ length: TIRTIL.en * TIRTIL.boy }, (_, i) => i).find((c) => !s.boy.includes(c)) ?? 0);
};
export const tirtilHiz = (s: Tirtil): number => 5.4 + Math.min(3.8, s.n * 0.16) + s.zor * 0.12;
const tirtil: Tezgah<Tirtil> = {
  ad: "Tırtılın Işığı", en: 168, boy: 96,
  kural: "Lambaları ye, uza, kendini ısırma. Ekranın bir ucundan çıkan öbür ucundan girer.",
  tus: () => [{ ad: "Yukarı", keys: ["ArrowUp", "KeyW"] }, { ad: "Sağ", keys: ["ArrowRight", "KeyD"] }, { ad: "Aşağı", keys: ["ArrowDown", "KeyS"] }, { ad: "Sol", keys: ["ArrowLeft", "KeyA"] }],
  kur: (seed, zor) => {
    const s: Tirtil = { t: 0, seed, zor: clamp(zor, 0, 6), boy: [hucre(6, 6), hucre(5, 6), hucre(4, 6), hucre(3, 6)], yon: 1, sira: [], lamba: 0, n: 0, uzat: 0, ara: 0.6, yedi: -9, oldu: false };
    s.lamba = yeniLamba(s);
    return s;
  },
  adim: (s, dt, g) => {
    if (tirtil.bitti(s)) return;
    s.t += dt;
    g.vur.forEach((on, d) => {
      // two turns can be thought ahead; nobody turns round on the spot
      const last = s.sira.at(-1) ?? s.yon;
      if (on && d < 4 && d !== last && d !== (last + 2) % 4 && s.sira.length < 2) s.sira.push(d);
    });
    s.ara -= dt;
    if (s.ara > 0) return;
    s.ara += 1 / tirtilHiz(s);
    s.yon = s.sira.shift() ?? s.yon;
    const to = komsu(s.boy[0], s.yon);
    if (s.boy.slice(0, s.uzat ? undefined : -1).includes(to)) {
      s.oldu = true;
      return;
    }
    s.boy.unshift(to);
    if (s.uzat) s.uzat--;
    else s.boy.pop();
    if (to === s.lamba) {
      s.n++;
      s.uzat += 2;
      s.yedi = s.t;
      s.lamba = yeniLamba(s);
    }
  },
  // a finger says where to: whichever way is the longer one from the head
  nokta: (s, x, y) => {
    const [hx, hy] = yeri(s.boy[0]),
      dx = x - (hx + 0.5) * TIRTIL.kare,
      dy = y - (hy + 0.5) * TIRTIL.kare,
      flat = s.yon % 2 === 1;
    return flat ? (dy < 0 ? 0 : 2) : dx > 0 ? 1 : 3;
  },
  bitti: (s) => s.oldu || s.t >= TIRTIL.sure,
  yol: (s) => clamp(s.t / TIRTIL.sure),
  puan: (s) => clamp(s.n / TIRTIL.hedef),
  sayi: (s) => s.n,
  kendi: (s) => {
    if (s.sira.length) return { tut: [], vur: [] };
    // the shortest way to the lamp that is not through itself, or, failing that, wherever there is most room
    const wall = new Set(s.boy.slice(0, s.uzat ? undefined : -1)),
      from = new Map<number, number>(),
      todo: number[] = [];
    for (let d = 0; d < 4; d++) {
      if (d === (s.yon + 2) % 4) continue;
      const c = komsu(s.boy[0], d);
      if (!wall.has(c) && !from.has(c)) {
        from.set(c, d);
        todo.push(c);
      }
    }
    for (let i = 0; i < todo.length && !from.has(s.lamba); i++) for (let d = 0; d < 4; d++) {
      const c = komsu(todo[i], d);
      if (!wall.has(c) && !from.has(c)) {
        from.set(c, from.get(todo[i])!);
        todo.push(c);
      }
    }
    const room = (d: number): number => {
        const seen = new Set<number>([komsu(s.boy[0], d)]),
          l = [...seen];
        if (wall.has(l[0])) return -1;
        for (let i = 0; i < l.length && l.length < 90; i++) for (let k = 0; k < 4; k++) {
          const c = komsu(l[i], k);
          if (!wall.has(c) && !seen.has(c)) {
            seen.add(c);
            l.push(c);
          }
        }
        return l.length;
      },
      want = from.get(s.lamba),
      d = want !== undefined && room(want) > Math.min(80, s.boy.length) ? want : [0, 1, 2, 3].filter((q) => q !== (s.yon + 2) % 4).sort((a, b) => room(b) - room(a))[0];
    return { tut: [], vur: [0, 1, 2, 3].map((q) => q === d && d !== s.yon) };
  },
};
export { vapur, tirtil };
