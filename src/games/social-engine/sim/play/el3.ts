// Three more of the small games of the hand (sim/play/el.ts), for a table with a green cloth, a hoop at the edge of the market place and a road at one in the
// morning. What is held and what is struck goes in, and here also where a finger is; a number from nought to one comes out, the same seed is the same
// evening however the seconds are cut up, and each of them can play itself. Those on the water and those in a cabinet are in sim/play/el4.ts. It comes after
// the first screen (core/late.ts).
import { hash } from "../../core/rng.ts";
import type { Tezgah } from "./el.ts";

const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));

// ---- a green cloth -----------------------------------------------------------------------------------------------------------------------------------------
/** The cloth inside its cushions, a ball, a hole, how many strokes there are for how many balls. */
export const BILARDO = { x0: 15, y0: 13, x1: 153, y1: 81, r: 3.1, cep: 7.2, atis: 8, top: 5, sure: 80, hiz: 250 };
export const CEPLER: [number, number][] = [[BILARDO.x0, BILARDO.y0], [84, BILARDO.y0 - 1.5], [BILARDO.x1, BILARDO.y0], [BILARDO.x0, BILARDO.y1], [84, BILARDO.y1 + 1.5], [BILARDO.x1, BILARDO.y1]];
export interface Bilardo {
  t: number; seed: number; el: number;
  /** The white one first: where it is, how fast it goes, whether it is still on the table. */
  top: { x: number; y: number; vx: number; vy: number; var: boolean }[];
  /** Which way the stick points; how long a button has turned it; how far it has been drawn back, and which way that is going. */
  aci: number; don: number; way: number; guc: number; yon: number; gerili: boolean;
  atis: number; dusen: number; beyaz: number;
  /** Still rolling; when the last one went down; what the last stroke came to. */
  yuruyor: boolean; son: number; buAtis: number;
  /** What is left over of a second between two of its small steps. */
  kal: number;
}
const YUVAR = 1 / 120;
const duruyor = (s: Bilardo): boolean => s.top.every((b) => !b.var || (b.vx === 0 && b.vy === 0));
/** Where the white one would touch the first thing in its way: the spot, and which ball it is (−1: a cushion). */
export function nereye(s: Bilardo, aci = s.aci): { x: number; y: number; k: number } {
  const [c] = s.top,
    dx = Math.cos(aci),
    dy = Math.sin(aci),
    { r } = BILARDO;
  let best = 1e9,
    k = -1;
  s.top.forEach((b, i) => {
    if (!i || !b.var) return;
    const ox = b.x - c.x,
      oy = b.y - c.y,
      along = ox * dx + oy * dy,
      off = Math.abs(ox * dy - oy * dx);
    if (along <= 0 || off >= 2 * r) return;
    const at = along - Math.sqrt(4 * r * r - off * off);
    if (at < best) {
      best = Math.max(0, at);
      k = i;
    }
  });
  const wall = Math.min(dx > 0 ? (BILARDO.x1 - r - c.x) / dx : dx < 0 ? (BILARDO.x0 + r - c.x) / dx : 1e9, dy > 0 ? (BILARDO.y1 - r - c.y) / dy : dy < 0 ? (BILARDO.y0 + r - c.y) / dy : 1e9);
  if (wall < best) {
    best = Math.max(0, wall);
    k = -1;
  }
  return { x: c.x + dx * best, y: c.y + dy * best, k };
}
/** Nothing else is in the way from here to there. */
const acik = (s: Bilardo, x0: number, y0: number, x1: number, y1: number, but: number[]): boolean => {
  const d = Math.hypot(x1 - x0, y1 - y0) || 1,
    dx = (x1 - x0) / d,
    dy = (y1 - y0) / d;
  return s.top.every((b, i) => {
    if (!b.var || but.includes(i)) return true;
    const along = (b.x - x0) * dx + (b.y - y0) * dy;
    return along < 0 || along > d || Math.abs((b.x - x0) * dy - (b.y - y0) * dx) >= 2 * BILARDO.r + 0.2;
  });
};
/** The stroke somebody who knows would play: which way, how hard. */
export function enIyi(s: Bilardo): { aci: number; guc: number } {
  const [c] = s.top,
    { r } = BILARDO;
  let best = { aci: s.aci, guc: 0.6 },
    top = -1e9;
  s.top.forEach((b, i) => {
    if (!i || !b.var) return;
    for (const [px, py] of CEPLER) {
      const d = Math.hypot(px - b.x, py - b.y) || 1,
        gx = b.x - ((px - b.x) / d) * 2 * r,
        gy = b.y - ((py - b.y) / d) * 2 * r,
        e = Math.hypot(gx - c.x, gy - c.y) || 1,
        cut = ((gx - c.x) * (px - b.x) + (gy - c.y) * (py - b.y)) / (e * d);
      if (gx < BILARDO.x0 + r - 0.5 || gx > BILARDO.x1 - r + 0.5 || gy < BILARDO.y0 + r - 0.5 || gy > BILARDO.y1 - r + 0.5) continue;
      const v = cut * 3 - (d + e) / 90 - (acik(s, c.x, c.y, gx, gy, [0, i]) ? 0 : 6) - (acik(s, b.x, b.y, px, py, [0, i]) ? 0 : 6) - (cut < 0.25 ? 5 : 0);
      if (v > top) {
        top = v;
        best = { aci: Math.atan2(gy - c.y, gx - c.x), guc: clamp(0.3 + (e * 0.5 + d / Math.max(0.35, cut)) / 260, 0.34, 0.95) };
      }
    }
  });
  return best;
}
const fark = (a: number, b: number): number => ((((a - b) % 6.28318531) + 9.42477796) % 6.28318531) - 3.14159265;
export const bilardo: Tezgah<Bilardo> = {
  ad: "Bilardo", en: 168, boy: 94,
  kural: "Parmağını örtüye koy, ıstaka oraya bakar; ya da oklarla çevir. Vur'u basılı tut, ıstaka gerilir; bırakınca vurur. Sekiz vuruş, beş top.",
  tus: () => [{ ad: "Çevir", keys: ["ArrowLeft", "KeyA"], tut: true }, { ad: "Vur", keys: ["Space", "ArrowUp", "KeyW", "KeyE"], tut: true }, { ad: "Çevir", keys: ["ArrowRight", "KeyD"], tut: true }],
  kur: (seed, zor, el) => {
    const top: Bilardo["top"] = [{ x: 46, y: 47, vx: 0, vy: 0, var: true }];
    // laid out as somebody has left them: the easier the evening, the nearer to a hole
    for (let i = 0, k = 0; top.length <= BILARDO.top && k < 400; k++) {
      const [px, py] = CEPLER[Math.floor(hash(seed, i, 71) * 6)],
        far = 13 + zor * 5 + hash(seed, k, 73) * (16 + zor * 5),
        a = Math.atan2(47 - py, 84 - px) + (hash(seed, k, 75) - 0.5) * (0.9 + zor * 0.12),
        x = clamp(px + Math.cos(a) * far, BILARDO.x0 + 6, BILARDO.x1 - 6),
        y = clamp(py + Math.sin(a) * far, BILARDO.y0 + 6, BILARDO.y1 - 6);
      if (top.some((b) => Math.hypot(b.x - x, b.y - y) < 11)) continue;
      top.push({ x, y, vx: 0, vy: 0, var: true });
      i++;
    }
    return { t: 0, seed, el: clamp(el, 0, 8), top, aci: 0, don: 0, way: 0, guc: 0, yon: 1, gerili: false, atis: BILARDO.atis, dusen: 0, beyaz: 0, yuruyor: false, son: -9, buAtis: 0, kal: 0 };
  },
  adim: (s, dt, g) => {
    if (bilardo.bitti(s)) return;
    s.t += dt;
    const { r } = BILARDO;
    if (s.yuruyor) {
      // always in the same small steps, however a machine cuts up its seconds: a ball comes to rest in the same place on every one of them
      for (s.kal += dt; s.yuruyor && s.kal > YUVAR - 1e-9; s.kal -= YUVAR) {
        const q = YUVAR;
        for (const b of s.top) {
          if (!b.var) continue;
          b.x += b.vx * q;
          b.y += b.vy * q;
          const v = Math.hypot(b.vx, b.vy),
            to = Math.max(0, v * Math.exp(-0.55 * q) - 15 * q);
          if (v > 0) {
            b.vx *= to / v;
            b.vy *= to / v;
          }
          if (Math.hypot(b.vx, b.vy) < 1.2) b.vx = b.vy = 0;
          const hole = CEPLER.some(([x, y], i) => Math.hypot(b.x - x, b.y - y) < BILARDO.cep - (i % 3 === 1 ? 0.7 : 0));
          if (hole) {
            b.var = false;
            b.vx = b.vy = 0;
            s.son = s.t;
            if (b === s.top[0]) s.beyaz++;
            else {
              s.dusen++;
              s.buAtis++;
            }
            continue;
          }
          if (b.x < BILARDO.x0 + r || b.x > BILARDO.x1 - r) {
            b.x = clamp(b.x, BILARDO.x0 + r, BILARDO.x1 - r);
            b.vx *= -0.82;
          }
          if (b.y < BILARDO.y0 + r || b.y > BILARDO.y1 - r) {
            b.y = clamp(b.y, BILARDO.y0 + r, BILARDO.y1 - r);
            b.vy *= -0.82;
          }
        }
        for (let i = 0; i < s.top.length; i++) for (let j = i + 1; j < s.top.length; j++) {
          const a = s.top[i],
            b = s.top[j];
          if (!a.var || !b.var) continue;
          const dx = b.x - a.x,
            dy = b.y - a.y,
            d = Math.hypot(dx, dy);
          if (d >= 2 * r || d === 0) continue;
          const nx = dx / d,
            ny = dy / d,
            in_ = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny,
            push = (2 * r - d) / 2;
          a.x -= nx * push;
          a.y -= ny * push;
          b.x += nx * push;
          b.y += ny * push;
          if (in_ <= 0) continue;
          const j_ = in_ * 0.98;
          a.vx -= j_ * nx;
          a.vy -= j_ * ny;
          b.vx += j_ * nx;
          b.vy += j_ * ny;
        }
        if (!duruyor(s)) continue;
        s.yuruyor = false;
        if (s.top[0].var) continue;
        // the white one is taken out and put back where there is room for it
        let [x, y] = [46, 47];
        for (let k = 0; k < 40 && s.top.some((b, i) => i && b.var && Math.hypot(b.x - x, b.y - y) < 2 * r + 1); k++) [x, y] = [46 + (hash(s.seed, k, 77) - 0.5) * 40, 47 + (hash(s.seed, k, 79) - 0.5) * 50];
        Object.assign(s.top[0], { x, y, vx: 0, vy: 0, var: true });
      }
      return;
    }
    // ---- the stick ----
    const way = (g.tut[2] ? 1 : 0) - (g.tut[0] ? 1 : 0);
    if (g.yer && !s.gerili && Math.hypot(g.yer[0] - s.top[0].x, g.yer[1] - s.top[0].y) > 5) s.aci = Math.atan2(g.yer[1] - s.top[0].y, g.yer[0] - s.top[0].x);
    s.don = way && way === s.way ? s.don + dt : 0;
    s.way = way;
    if (way) s.aci += way * Math.min(2.4, 0.22 + Math.max(0, s.don - 0.22) * 3.2) * dt;
    if (g.tut[1]) {
      s.gerili = true;
      s.guc += s.yon * dt * 0.95;
      if (s.guc >= 1 || s.guc <= 0) s.yon = s.guc >= 1 ? -1 : 1;
      s.guc = clamp(s.guc);
    } else if (s.gerili) {
      const v = 26 + s.guc * BILARDO.hiz;
      s.gerili = false;
      if (s.guc > 0.03) {
        Object.assign(s.top[0], { vx: Math.cos(s.aci) * v, vy: Math.sin(s.aci) * v });
        s.yuruyor = true;
        s.kal = 0;
        s.atis--;
        s.buAtis = 0;
      }
      s.guc = 0;
      s.yon = 1;
    }
  },
  nokta: () => -1, // a finger on the cloth points; it does not press
  fare: { tus: 1, kural: "Istaka fareyi izler. Örtüye basılı tut, ıstaka gerilir; bırakınca vurur. Klavyede: ← → çevirir, boşluk vurur. Sekiz vuruş, beş top." },
  bitti: (s) => s.t >= BILARDO.sure || (!s.yuruyor && (s.dusen >= BILARDO.top || s.atis <= 0)),
  yol: (s) => clamp(s.dusen / BILARDO.top),
  puan: (s) => clamp((s.dusen / BILARDO.top) * 0.88 + (s.dusen >= BILARDO.top ? 0.12 : 0) + Math.min(0.12, s.atis * 0.04) * (s.dusen >= BILARDO.top ? 1 : 0) - s.beyaz * 0.05),
  kendi: (s) => {
    if (s.yuruyor) return { tut: [], vur: [] };
    const want = enIyi(s),
      off = fark(want.aci, s.aci);
    if (s.gerili) return { tut: [false, s.guc < want.guc, false], vur: [] };
    if (Math.abs(off) > 0.006) return { tut: [off < 0, false, off > 0], vur: [] };
    return { tut: [false, true, false], vur: [] };
  },
};

// ---- a hoop ------------------------------------------------------------------------------------------------------------------------------------------------
/** The ring from side to side, how high it hangs, the board behind it; how many throws. */
export const POTA = { atis: 10, sure: 42, y: 34, x0: 131, x1: 143, tahta: 146, r: 3, yer: 80 };
export interface Basket {
  t: number; seed: number; zor: number; el: number;
  /** From how far; how far the arm has been drawn, and which way that goes. */
  x: number; guc: number; yon: number; gerili: boolean;
  /** The ball in the air. */
  top: { x: number; y: number; vx: number; vy: number; dokundu: boolean; say: boolean; t: number } | null;
  n: number; giren: number; temiz: number; son: [number, number]; ara: number;
}
const CEKIM = 150;
/** How fast it leaves the hand at this much of a pull. */
const atisHizi = (guc: number): number => 96 + guc * 72;
const ACI = 1.12;
/** A hand in the way: how high it is held just now, or nought. Whoever it belongs to jumps. */
export const el_ = (s: Basket, t = s.t): number => (s.zor < 2 ? 0 : 14 + Math.max(0, Math.sin(t * (1.5 + s.zor * 0.24) + (s.seed % 5))) * 17);
const yerler = (s: { seed: number; zor: number }, n: number): number => [92, 78, 62, 46, 32][clamp(Math.floor(n / 2) + (hash(s.seed, n, 81) < 0.3 + s.zor * 0.05 ? 1 : 0), 0, 4)];
/** Where a ball thrown like this comes down through the height of the ring. */
const iner = (x: number, guc: number): number => {
  const v = atisHizi(guc),
    vx = Math.cos(ACI) * v,
    vy = -Math.sin(ACI) * v,
    h = POTA.y - (POTA.yer - 22),
    q = vy * vy + 2 * CEKIM * h;
  return q < 0 ? -1 : x + vx * ((-vy + Math.sqrt(q)) / CEKIM);
};
/** How far to draw from here. */
export const cekis = (x: number): number => {
  let a = 0,
    b = 1;
  for (let i = 0; i < 24; i++) {
    const m = (a + b) / 2;
    if (iner(x, m) < (POTA.x0 + POTA.x1) / 2) a = m;
    else b = m;
  }
  return (a + b) / 2;
};
export const basket: Tezgah<Basket> = {
  ad: "Pota", en: 168, boy: 92,
  kural: "Basılı tut, kol gerilir; çizgi yeşilken bırak. Her iki atışta bir adım geri. On atış.",
  tus: () => [{ ad: "At", keys: ["Space", "ArrowUp", "KeyW", "KeyE"], tut: true }],
  kur: (seed, zor, el) => ({ t: 0, seed, zor: clamp(zor, 0, 6), el: clamp(el, 0, 8), x: yerler({ seed, zor }, 0), guc: 0, yon: 1, gerili: false, top: null, n: 0, giren: 0, temiz: 0, son: [-9, 0], ara: 0 }),
  adim: (s, dt, g) => {
    if (basket.bitti(s)) return;
    s.t += dt;
    const b = s.top;
    if (b) {
      const was = b.y;
      b.t += dt;
      b.vy += CEKIM * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      // the hand of whoever stands in front
      const hand = el_(s);
      if (hand && b.vy < 0 && b.x > s.x + 7 && b.x < s.x + 14 && b.y > POTA.yer - 15 - hand) Object.assign(b, { vx: -b.vx * 0.3, vy: 10, dokundu: true });
      if (b.x > POTA.tahta - POTA.r && b.y > 14 && b.y < 38 && b.vx > 0) Object.assign(b, { x: POTA.tahta - POTA.r, vx: -b.vx * 0.5, dokundu: true });
      for (const x of [POTA.x0, POTA.x1]) {
        const dx = b.x - x,
          dy = b.y - POTA.y,
          d = Math.hypot(dx, dy);
        if (d < POTA.r && d > 0) {
          const nx = dx / d,
            ny = dy / d,
            v = b.vx * nx + b.vy * ny;
          b.x = x + nx * POTA.r;
          b.y = POTA.y + ny * POTA.r;
          // off the back of it a ball rolls forward again, and does not lie down on it
          if (v < 0) Object.assign(b, { vx: b.vx - 1.55 * v * nx - (x === POTA.x1 ? 3 : 0), vy: b.vy - 1.55 * v * ny, dokundu: true });
        }
      }
      if (!b.say && was <= POTA.y && b.y > POTA.y && b.x > POTA.x0 && b.x < POTA.x1) {
        b.say = true;
        s.giren++;
        if (!b.dokundu) s.temiz++;
        b.vx *= 0.25;
      }
      if (b.y > POTA.yer - POTA.r || b.x > 172 || b.x < -6 || b.t > 4) {
        s.son = [s.t, b.say ? (b.dokundu ? 1 : 2) : 0];
        s.top = null;
        s.n++;
        s.ara = 0.32;
        if (s.n < POTA.atis) s.x = yerler(s, s.n);
      }
      return;
    }
    s.ara = Math.max(0, s.ara - dt);
    if (g.tut[0] && s.ara <= 0) {
      s.gerili = true;
      s.guc += s.yon * dt * (0.6 + s.zor * 0.045);
      if (s.guc >= 1 || s.guc <= 0) s.yon = s.guc >= 1 ? -1 : 1;
      s.guc = clamp(s.guc);
    } else if (s.gerili) {
      s.gerili = false;
      // a practised arm forgives itself a little
      const want = cekis(s.x),
        off = s.guc - want,
        q = want + Math.sign(off) * Math.max(0, Math.abs(off) - 0.01 - s.el * 0.0035),
        v = atisHizi(q);
      s.top = { x: s.x, y: POTA.yer - 22, vx: Math.cos(ACI) * v, vy: -Math.sin(ACI) * v, dokundu: false, say: false, t: 0 };
      s.guc = 0;
      s.yon = 1;
    }
  },
  nokta: () => 0,
  bitti: (s) => s.t >= POTA.sure || (s.n >= POTA.atis && s.t - s.son[0] > 0.7),
  yol: (s) => clamp(s.n / POTA.atis),
  puan: (s) => clamp(s.giren / POTA.atis + Math.min(0.08, s.temiz * 0.02)),
  kendi: (s) => {
    const want = cekis(s.x);
    if (s.top || s.ara > 0) return { tut: [false], vur: [] };
    if (!s.gerili) {
      // not into a hand that is up when the arm will be ready
      const h = el_(s, s.t + want / (0.6 + s.zor * 0.045) + 0.16);
      return { tut: [!h || h < 19 || s.t > POTA.sure - 8], vur: [] };
    }
    return { tut: [s.guc < want - 0.006], vur: [] };
  },
};

// ---- a road at one in the morning -----------------------------------------------------------------------------------------------------------------------------
export const YARIS = { boy: 2300, seritler: [50, 68, 86], araba: 34, sure: 60, yesil: [0.74, 0.92] as [number, number] };
export interface Yaris {
  t: number; seed: number; zor: number; el: number;
  /** How far, how fast, in which gear, how high the needle is; which lane, and how near its middle. */
  x: number; v: number; vites: number; devir: number; serit: number; y: number;
  /** What stands on the road: how far along, on which lane, what it is; whether it has been hit. */
  engel: [number, number, number, boolean][];
  /** How far the other one has come; when a gear was last changed and how well; how often something was hit. */
  rakip: number; rv: number; son: [number, number]; carpti: number; vurdu: number; tam: number;
}
/** As fast as each gear goes, and how hard it pulls at its best. */
const VITES = [0, 44, 72, 102, 134, 168],
  CEKER = [0, 62, 46, 33, 25, 19];
/** How well an engine pulls with its needle here: best just before the end of the green, not at all against the end of the glass. */
const tork = (d: number): number => (d <= 0.86 ? Math.max(0.26, 1 - ((0.86 - d) / 0.66) ** 2) : clamp(1 - ((d - 0.86) / 0.13) ** 2));
export const yaris: Tezgah<Yaris> = {
  ad: "Sahil yolu", en: 168, boy: 114,
  kural: "İbre yeşile gelince vites at. Önüne çıkanın yanından geç: yukarı ya da aşağı şerit.",
  tus: () => [{ ad: "Yukarı", keys: ["ArrowUp", "KeyW"] }, { ad: "Vites", keys: ["Space", "ArrowRight", "KeyD", "KeyE"] }, { ad: "Aşağı", keys: ["ArrowDown", "KeyS"] }],
  kur: (seed, zor, el) => {
    const engel: Yaris["engel"] = [];
    for (let x = 250, i = 0; x < YARIS.boy - 120; i++) {
      const l = Math.floor(hash(seed, i, 91) * 3);
      engel.push([x, l, Math.floor(hash(seed, i, 93) * 4), false]);
      // later on two of the three lanes at once: there is one way through, and it has to be seen
      if (hash(seed, i, 97) < 0.06 + zor * 0.09) engel.push([x + 4, (l + 1 + Math.floor(hash(seed, i, 99) * 2)) % 3, Math.floor(hash(seed, i, 101) * 4), false]);
      x += 118 + hash(seed, i, 95) * 84 - zor * 7;
    }
    return { t: 0, seed, zor: clamp(zor, 0, 6), el: clamp(el, 0, 8), x: 0, v: 3, vites: 1, devir: 0, serit: 1, y: YARIS.seritler[1], engel, rakip: 0, rv: 0, son: [-9, 0], carpti: -9, vurdu: 0, tam: 0 };
  },
  adim: (s, dt, g) => {
    if (yaris.bitti(s)) return;
    s.t += dt;
    if (s.t < 1.2) return; // two hands go down, and up
    if (g.vur[0]) s.serit = Math.max(0, s.serit - 1);
    if (g.vur[2]) s.serit = Math.min(2, s.serit + 1);
    s.y += (YARIS.seritler[s.serit] - s.y) * Math.min(1, dt * (9 + s.el * 0.3));
    s.devir = s.v / VITES[s.vites];
    if (g.vur[1] && s.vites < 5 && s.t - s.son[0] > 0.3) {
      const [a, b] = YARIS.yesil,
        good = s.devir >= a && s.devir <= b ? 1 : s.devir > b ? 0.5 : clamp(s.devir / a) * 0.5;
      s.vites++;
      s.son = [s.t, good];
      if (good === 1) s.tam++;
    }
    // too slow for this gear: it goes down by itself, and takes its time over it
    while (s.vites > 1 && s.v / VITES[s.vites] < 0.3) s.vites--;
    s.devir = clamp(s.v / VITES[s.vites]);
    // while a gear is being changed nothing pulls: a blink of it when it was done in the green
    const idle = s.t - s.son[0] < 0.62 - s.son[1] * 0.54;
    s.v = Math.max(3, s.v + (idle ? -16 : s.devir > 0.965 ? -9 : CEKER[s.vites] * (1 + s.el * 0.012) * tork(s.devir)) * dt);
    s.x += s.v * dt;
    for (const e of s.engel) if (!e[3] && Math.abs(e[0] - s.x) < 11 && Math.abs(YARIS.seritler[e[1]] - s.y) < 10) {
      e[3] = true;
      s.v *= 0.5;
      s.carpti = s.t;
      s.vurdu++;
    }
    // the other one knows this road
    const top = 124 + Math.min(4, s.zor) * 7 + Math.sin(s.t * 0.7 + (s.seed % 9)) * 5;
    s.rv += Math.min(24 + s.zor * 2, (top - s.rv) * 1.2) * dt;
    s.rakip += s.rv * dt;
  },
  nokta: (s, x, y) => (y > 95 || (x > 60 && x < 108) ? 1 : y < s.y - 6 ? 0 : 2),
  bitti: (s) => s.t >= YARIS.sure || s.x >= YARIS.boy || s.rakip >= YARIS.boy + 90,
  yol: (s) => clamp(s.x / YARIS.boy),
  puan: (s) => {
    const lead = s.x - s.rakip;
    return clamp((lead >= 0 ? 0.62 + Math.min(0.38, lead / 520) : 0.58 + Math.max(-0.58, lead / 420)) - s.vurdu * 0.02);
  },
  kendi: (s) => {
    const next = s.engel.filter((e) => !e[3] && e[0] > s.x - 11 && e[0] < s.x + 26 + s.v * 0.42),
      bad = (l: number): boolean => next.some((e) => e[1] === l),
      to = [s.serit, 1, 0, 2].find((l) => !bad(l)) ?? s.serit;
    return { tut: [], vur: [to < s.serit, s.vites < 5 && s.devir >= YARIS.yesil[1] - 0.06, to > s.serit] };
  },
};
