// Three more of the small games of the hand (sim/play/el.ts), out in the open: a ball on a carpet with walls and a mill, a wing that is let up and let down
// through rings, a sail that cannot go where the wind comes from. The same seed is the same afternoon however the seconds are cut up, and each of them can play
// itself. They come after the first screen (core/late.ts).
import { hash } from "../../core/rng.ts";
import type { Tezgah } from "./el.ts";

const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
const fark = (a: number, b: number): number => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const ADIM = 1 / 120;

// ---- a carpet with a hole at the end ---------------------------------------------------------------------------------------------------------------------------
export const GOLF = { x0: 9, y0: 13, x1: 159, y1: 85, r: 2.2, delik: 4.8, tur: 3, vurus: 4, sure: 80, hiz: 190 };
type Kutu = [x0: number, y0: number, x1: number, y1: number];
export interface Golf {
  t: number; seed: number; zor: number; el: number;
  tur: number; x: number; y: number; vx: number; vy: number;
  aci: number; don: number; way: number; guc: number; yon: number; gerili: boolean;
  yuruyor: boolean; kal: number;
  /** Strokes on this one; what each has come to, 0 for one that was given up. */
  vurus: number; puan: number[];
  /** When the last one went in. */
  girdi: number;
  plan?: { k: string; aci: number; guc: number };
}
/** The one that is being played: the tee, the hole, what stands between them, and the opening of the mill. */
export function saha(s: Pick<Golf, "seed" | "zor">, tur: number): { bas: [number, number]; delik: [number, number]; duvar: Kutu[]; kapi: Kutu | null } {
  const h = (k: number): number => hash(s.seed, tur * 9 + k, 211), tip = tur === 2 && s.zor >= 2 ? 3 : Math.floor(h(1) * (s.zor >= 1 ? 3 : 2)), yan = h(2) < 0.5, duvar: Kutu[] = [];
  let kapi: Kutu | null = null;
  if (tip === 0) duvar.push([76, 34 + h(3) * 10, 88, 52 + h(4) * 10]);
  if (tip === 1) duvar.push(yan ? [80, GOLF.y0, 87, 50 + h(3) * 8] : [80, 40 - h(3) * 8, 87, GOLF.y1]);
  if (tip === 2) duvar.push([58, GOLF.y0, 64, 52], [102, 46, 108, GOLF.y1]);
  if (tip === 3) {
    duvar.push([78, GOLF.y0, 92, 41], [78, 57, 92, GOLF.y1]);
    kapi = [78, 41, 92, 57];
  }
  return { bas: [22, 30 + h(5) * 38], delik: [140 + h(6) * 8, 26 + h(7) * 46], duvar, kapi };
}
/** The sails of the mill leave the way open for a second and a half, and shut it for one. */
export const kapali = (s: Pick<Golf, "seed" | "zor">, t: number): boolean => (((t + (s.seed % 7) * 0.31) % 2.5) + 2.5) % 2.5 > 1.5;
type Top = { x: number; y: number; vx: number; vy: number };
/** A hundred-and-twentieth of a second of a rolling ball; true when it has gone in. */
function yuvarla(s: Golf, a: ReturnType<typeof saha>, b: Top, t: number): boolean {
  const { r } = GOLF, icinde = (x: number, y: number): boolean => x < GOLF.x0 + r || x > GOLF.x1 - r || y < GOLF.y0 + r || y > GOLF.y1 - r
    || a.duvar.some((q) => x > q[0] - r && x < q[2] + r && y > q[1] - r && y < q[3] + r) || (!!a.kapi && kapali(s, t) && x > a.kapi[0] - r && x < a.kapi[0] + 3 && y > a.kapi[1] && y < a.kapi[3]);
  const nx = b.x + b.vx * ADIM, ny = b.y + b.vy * ADIM;
  if (icinde(nx, b.y)) b.vx *= -0.74;
  else b.x = nx;
  if (icinde(b.x, ny)) b.vy *= -0.74;
  else b.y = ny;
  const v = Math.hypot(b.vx, b.vy), to = Math.max(0, v * Math.exp(-0.8 * ADIM) - 16 * ADIM);
  if (v > 0) {
    b.vx *= to / v;
    b.vy *= to / v;
  }
  if (to < 1.4) b.vx = b.vy = 0;
  return Math.hypot(b.x - a.delik[0], b.y - a.delik[1]) < GOLF.delik && v < 105;
}
const vur = (aci: number, guc: number): [number, number] => [Math.cos(aci) * (14 + guc * GOLF.hiz), Math.sin(aci) * (14 + guc * GOLF.hiz)];
/** Where a stroke would leave it: nought in the hole, otherwise how far off, and further for a wall in between. */
function dene(s: Golf, aci: number, guc: number, t0: number): number {
  const a = saha(s, s.tur), [vx, vy] = vur(aci, guc), b = { x: s.x, y: s.y, vx, vy };
  let t = t0;
  for (let i = 0; i < 900 && (b.vx || b.vy); i++, t += ADIM) if (yuvarla(s, a, b, t)) return 0;
  let yol = Math.hypot(b.x - a.delik[0], b.y - a.delik[1]);
  for (let k = 1; k < 12; k++) {
    const x = b.x + ((a.delik[0] - b.x) * k) / 12, y = b.y + ((a.delik[1] - b.y) * k) / 12;
    if ([...a.duvar, ...(a.kapi ? [a.kapi] : [])].some((q) => x > q[0] - 2 && x < q[2] + 2 && y > q[1] - 2 && y < q[3] + 2)) yol += 9;
  }
  return 4 + yol;
}
function enIyi(s: Golf): { aci: number; guc: number } {
  let best = { aci: 0, guc: 0.5 }, en = 1e9;
  const bak = (aci: number, guc: number): void => {
    const v = dene(s, aci, guc, s.t + 1);
    if (v < en) [en, best] = [v, { aci, guc }];
  };
  for (let i = 0; i < 90 && en; i++) for (const g of [0.2, 0.34, 0.48, 0.62, 0.78, 0.95]) bak((i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.07, g);
  if (en) for (let i = -6; i <= 6; i++) for (let k = -3; k <= 3; k++) bak(best.aci + i * 0.006, clamp(best.guc + k * 0.02, 0.05, 1));
  return best;
}
const kur = (s: Golf): void => {
  const [x, y] = saha(s, s.tur).bas;
  Object.assign(s, { x, y, vx: 0, vy: 0, vurus: 0, yuruyor: false, aci: 0, guc: 0, yon: 1, gerili: false });
};
export const golf: Tezgah<Golf> = {
  ad: "Mini golf", en: 168, boy: 98,
  kural: "Parmağını halıya koy, sopa oraya bakar; ya da oklarla çevir. Vur'u basılı tut, güç dolar; bırakınca vurur. Üç delik, her birine dört vuruş.",
  tus: () => [{ ad: "Çevir", keys: ["ArrowLeft", "KeyA"], tut: true }, { ad: "Vur", keys: ["Space", "ArrowUp", "KeyW", "KeyE"], tut: true }, { ad: "Çevir", keys: ["ArrowRight", "KeyD"], tut: true }],
  kur: (seed, zor, el) => {
    const s: Golf = { t: 0, seed, zor: clamp(zor, 0, 5), el: clamp(el, 0, 8), tur: 0, x: 0, y: 0, vx: 0, vy: 0, aci: 0, don: 0, way: 0, guc: 0, yon: 1, gerili: false, yuruyor: false, kal: 0, vurus: 0, puan: [], girdi: -9 };
    kur(s);
    return s;
  },
  adim: (s, dt, g) => {
    if (golf.bitti(s)) return;
    const was = s.t;
    s.t += dt;
    if (s.yuruyor) {
      const a = saha(s, s.tur);
      let t = was - s.kal;
      for (s.kal += dt; s.kal > ADIM - 1e-9; s.kal -= ADIM) {
        t += ADIM;
        const in_ = yuvarla(s, a, s, t);
        if (!in_ && (s.vx || s.vy)) continue;
        s.yuruyor = false;
        if (in_) s.girdi = s.t;
        if (in_ || s.vurus >= GOLF.vurus) {
          s.puan.push(in_ ? [1, 0.86, 0.62, 0.42][s.vurus - 1] : 0);
          s.tur++;
          if (s.tur < GOLF.tur) kur(s);
        }
        break;
      }
      return;
    }
    const way = (g.tut[2] ? 1 : 0) - (g.tut[0] ? 1 : 0);
    if (g.yer && !s.gerili && Math.hypot(g.yer[0] - s.x, g.yer[1] - s.y) > 5) s.aci = Math.atan2(g.yer[1] - s.y, g.yer[0] - s.x);
    s.don = way && way === s.way ? s.don + dt : 0;
    s.way = way;
    if (way) s.aci += way * Math.min(2.4, 0.22 + Math.max(0, s.don - 0.22) * 3.2) * dt;
    if (g.tut[1]) {
      s.gerili = true;
      s.guc += s.yon * dt * (0.9 - s.el * 0.02);
      if (s.guc >= 1 || s.guc <= 0) s.yon = s.guc >= 1 ? -1 : 1;
      s.guc = clamp(s.guc);
    } else if (s.gerili) {
      s.gerili = false;
      if (s.guc > 0.03) {
        [s.vx, s.vy] = vur(s.aci, s.guc);
        s.yuruyor = true;
        s.kal = 0;
        s.vurus++;
      }
      s.guc = 0;
      s.yon = 1;
    }
  },
  nokta: () => -1,
  fare: { tus: 1, kural: "Sopa fareyi izler. Halıya basılı tut, güç dolar; bırakınca vurur. Klavyede: ← → çevirir, boşluk vurur. Üç delik, her birine dört vuruş." },
  bitti: (s) => s.t >= GOLF.sure || s.tur >= GOLF.tur,
  yol: (s) => clamp(s.tur / GOLF.tur),
  puan: (s) => clamp(s.puan.reduce((a, b) => a + b, 0) / GOLF.tur),
  kendi: (s) => {
    if (s.yuruyor) return { tut: [], vur: [] };
    const k = `${s.tur}:${s.vurus}`;
    if (s.plan?.k !== k) s.plan = { k, ...enIyi(s) };
    const { aci, guc } = s.plan, off = fark(aci, s.aci);
    if (s.gerili) return { tut: [false, s.guc < guc, false], vur: [] };
    if (Math.abs(off) > 0.006) return { tut: [off < 0, false, off > 0], vur: [] };
    // before a mill one waits for the moment it will be open
    return { tut: [false, s.tur !== 2 || s.zor < 2 || s.t > GOLF.sure - 12 || dene(s, aci, guc, s.t + guc / (0.9 - s.el * 0.02)) < 26, false], vur: [] };
  },
};

// ---- a wing -----------------------------------------------------------------------------------------------------------------------------------------------------------
export const KANAT = { halka: 9, ara: 62, bas: 78, hiz: 30, ust: 9, alt: 86, sure: 40 };
export interface Kanat {
  t: number; seed: number; zor: number; el: number;
  x: number; y: number; v: number;
  /** Rings: how far, how high, 0 to come, 1 through, −1 past. */
  halka: [number, number, number][];
  /** How often it has touched the ground or the roof; when last. */
  degdi: number; son: number;
}
export const cember = (s: Pick<Kanat, "zor">): number => 9.4 - s.zor * 0.85;
/** What the air does by itself. */
export const esinti = (s: Pick<Kanat, "t" | "seed" | "zor">): number => Math.sin(s.t * 1.7 + (s.seed % 9)) * (6 + s.zor * 7);
export const kanat: Tezgah<Kanat> = {
  ad: "Kanat", en: 168, boy: 98,
  kural: "Basılı tut, yükselirsin; bırak, süzülerek inersin. Halkaların içinden geç, yere ve tavana değme.",
  tus: () => [{ ad: "Yüksel", keys: ["Space", "ArrowUp", "KeyW", "KeyE"], tut: true }],
  kur: (seed, zor, el) => {
    const z = clamp(zor, 0, 5), halka: Kanat["halka"] = [];
    for (let i = 0, y = 48; i < KANAT.halka; i++) {
      const to = 30 + hash(seed, i, 221) * 34;
      y = clamp(to, y - 24 - z * 2, y + 24 + z * 2);
      halka.push([KANAT.bas + i * KANAT.ara, y, 0]);
    }
    return { t: 0, seed, zor: z, el: clamp(el, 0, 8), x: 0, y: 48, v: 0, halka, degdi: 0, son: -9 };
  },
  adim: (s, dt, g) => {
    if (kanat.bitti(s)) return;
    s.t += dt;
    const was = s.x;
    s.x += KANAT.hiz * dt;
    s.v += ((g.tut[0] ? -128 : 104) + esinti(s)) * dt;
    s.v *= Math.exp(-1.5 * dt);
    s.y += s.v * dt;
    if (s.y < KANAT.ust || s.y > KANAT.alt) {
      s.y = clamp(s.y, KANAT.ust, KANAT.alt);
      s.v = 0;
      if (s.t - s.son > 1.2) s.degdi++;
      s.son = s.t;
    }
    for (const q of s.halka) if (!q[2] && was < q[0] && s.x >= q[0]) q[2] = Math.abs(s.y - q[1]) < cember(s) ? 1 : -1;
  },
  nokta: () => 0,
  bitti: (s) => s.t >= KANAT.sure || s.halka.every((q) => q[2]),
  yol: (s) => clamp(s.x / s.halka.at(-1)![0]),
  puan: (s) => {
    const n = s.halka.filter((q) => q[2] === 1).length;
    return clamp((n / KANAT.halka) * 0.9 + (n >= KANAT.halka - 1 ? 0.1 : 0) - s.degdi * 0.05);
  },
  kendi: (s) => {
    const next = s.halka.find((q) => !q[2]);
    if (!next) return { tut: [], vur: [] };
    // where it would be in a moment as things stand, against the line to the next ring
    const eta = Math.max(0.25, (next[0] - s.x) / KANAT.hiz), yol = s.y + (next[1] - s.y) * clamp(0.75 / eta);
    return { tut: [s.y + s.v * 0.42 > yol], vur: [] };
  },
};

// ---- a sail -----------------------------------------------------------------------------------------------------------------------------------------------------------------
export const YELKEN = { samandira: 5, sure: 75, yakin: 10, x0: 8, y0: 10, x1: 160, y1: 90, olu: 0.7 };
export interface Yelken {
  t: number; seed: number; zor: number; el: number;
  x: number; y: number; a: number; v: number;
  samandira: [number, number][]; n: number; son: number;
  /** Which side of the wind it is being worked up on (for whoever plays it itself). */
  yan: number;
}
/** Where the wind comes from, as a way on the picture; it shifts a little. */
export const ruzgar = (s: Pick<Yelken, "t" | "seed" | "zor">): number => -Math.PI / 2 + Math.sin(s.t * 0.21 + (s.seed % 11)) * (0.1 + s.zor * 0.05);
/** How well a sail draws at this angle to the wind: nothing into it, best across it. */
export const cekis = (aci: number): number => {
  const d = Math.abs(aci);
  return d < YELKEN.olu - 0.12 ? 0 : d < YELKEN.olu ? ((d - YELKEN.olu + 0.12) / 0.12) * 0.62 : d < 1.9 ? 0.62 + 0.38 * Math.sin(((d - YELKEN.olu) / (1.9 - YELKEN.olu)) * (Math.PI / 2)) : 1 - (d - 1.9) * 0.18;
};
export const yelken: Tezgah<Yelken> = {
  ad: "Yelken", en: 168, boy: 100,
  kural: "Oklarla dümen kır. Rüzgârın geldiği yöne gidilmez: yelken pırpır eder, tekne durur. Oraya zikzakla çıkılır. Yanan şamandıralara sırayla uğra.",
  tus: () => [{ ad: "Sola", keys: ["ArrowLeft", "KeyA"], tut: true }, { ad: "Sağa", keys: ["ArrowRight", "KeyD"], tut: true }],
  kur: (seed, zor, el) => {
    const l: [number, number][] = [];
    let [x, y] = [84, 80];
    for (let i = 0, k = 0; l.length < YELKEN.samandira; k++) {
      const nx = 22 + hash(seed, k, 231) * 124, ny = i % 2 ? 58 + hash(seed, k, 233) * 22 : 20 + hash(seed, k, 233) * 24, d = Math.hypot(nx - x, ny - y);
      // every other one lies upwind, where nobody can point at it and go
      if (k < 400 && (i % 2 ? d < 40 || d > 92 : y - ny < 22 || Math.abs(nx - x) > (y - ny) * 0.55)) continue;
      l.push([nx, ny]);
      [x, y] = [nx, ny];
      i++;
    }
    return { t: 0, seed, zor: clamp(zor, 0, 5), el: clamp(el, 0, 8), x: 84, y: 80, a: -Math.PI / 2, v: 0, samandira: l, n: 0, son: -9, yan: 0 };
  },
  adim: (s, dt, g) => {
    if (yelken.bitti(s)) return;
    s.t += dt;
    const dum = (g.tut[1] ? 1 : 0) - (g.tut[0] ? 1 : 0);
    s.a = Math.atan2(Math.sin(s.a + dum * 1.9 * dt), Math.cos(s.a + dum * 1.9 * dt));
    const to = cekis(fark(s.a, ruzgar(s))) * (21 + s.el * 0.4);
    s.v += (to - s.v) * (1 - Math.exp(-1.5 * dt));
    s.x += Math.cos(s.a) * s.v * dt;
    s.y += Math.sin(s.a) * s.v * dt;
    if (s.x < YELKEN.x0 || s.x > YELKEN.x1 || s.y < YELKEN.y0 || s.y > YELKEN.y1) {
      s.x = clamp(s.x, YELKEN.x0, YELKEN.x1);
      s.y = clamp(s.y, YELKEN.y0, YELKEN.y1);
      s.v *= Math.exp(-1.2 * dt);
    }
    const q = s.samandira[s.n];
    if (Math.hypot(s.x - q[0], s.y - q[1]) < YELKEN.yakin) {
      s.n++;
      s.son = s.t;
    }
  },
  nokta: (_s, x) => (x < 84 ? 0 : 1),
  bitti: (s) => s.t >= YELKEN.sure || s.n >= YELKEN.samandira,
  yol: (s) => clamp(s.n / YELKEN.samandira),
  puan: (s) => clamp((s.n / YELKEN.samandira) * 0.88 + (s.n >= YELKEN.samandira ? 0.04 + clamp((YELKEN.sure - s.t) / 40) * 0.08 : 0)),
  kendi: (s) => {
    const q = s.samandira[s.n];
    if (!q) return { tut: [], vur: [] };
    const yon = Math.atan2(q[1] - s.y, q[0] - s.x), r = ruzgar(s), d = fark(yon, r), dar = YELKEN.olu + 0.1;
    let to = yon;
    if (Math.abs(d) < dar) {
      // it lies upwind: on one side as long as there is water, then on the other
      if (!s.yan) s.yan = d >= 0 ? 1 : -1;
      if ((s.yan > 0 && (s.x > YELKEN.x1 - 9 || d < -0.5)) || (s.yan < 0 && (s.x < YELKEN.x0 + 9 || d > 0.5))) s.yan = -s.yan;
      to = r + s.yan * dar;
    } else s.yan = 0;
    const off = fark(to, s.a);
    return { tut: Math.abs(off) < 0.05 ? [] : [off < 0, off > 0], vur: [] };
  },
};
