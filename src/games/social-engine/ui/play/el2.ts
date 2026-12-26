// The painters of four more small games (sim/play/el2.ts): a bar in a cellar, a floor whose tiles light up, two elbows on a table, a sheet of paper at the end
// of a strip of sand. What goes on is decided there; this only shows it, on the grid of the street. It comes after the first screen (core/late.ts).
import type { Look } from "../../core/types.ts";
import { hash } from "../../core/rng.ts";
import { blend, dk, hex, lt } from "../../render/pix.ts";
import { faceLook } from "../../render/folk.ts";
import { DEMIR, NISAN, PIST, halka, itis, salinim, solukta, type Bilek, type Dans, type Demir, type Nisan } from "../../sim/play/el2.ts";
import { TEN, bas, dirsek, label, r, uzuv, type Ressam } from "./ressam.ts";
import { stamp } from "../scene.ts";

type Ctx = CanvasRenderingContext2D;
const TENLER = ["#ffd9b8", "#f2bd92", "#d99a6c", "#b87448", "#8a5232"];
const ten = (L: Look): string => TENLER[Math.max(0, Math.min(4, L.skin))];
/** An arm with its dark edge and the light on it. */
function kolCiz(c: Ctx, a: [number, number], e: [number, number], h: [number, number], wide: number, ink: string): void {
  const koyu = `#${dk(hex(ink), 1.1).toString(16).padStart(6, "0")}`,
    acik = `#${lt(hex(ink), 1.1).toString(16).padStart(6, "0")}`;
  uzuv(c, a[0], a[1], e[0], e[1], wide + 2, "#130b1b");
  uzuv(c, e[0], e[1], h[0], h[1], wide + 1, "#130b1b");
  uzuv(c, a[0], a[1], e[0], e[1], wide, koyu);
  uzuv(c, e[0], e[1], h[0], h[1], wide - 1, koyu);
  uzuv(c, a[0] - 1, a[1] - 1, e[0] - 1, e[1] - 1, wide - 2, ink);
  uzuv(c, e[0] - 1, e[1] - 1, h[0] - 1, h[1] - 1, wide - 3, ink);
  uzuv(c, a[0] - 2, a[1] - 2, e[0] - 2, e[1] - 2, 1, acik);
}

// ---- a bar -------------------------------------------------------------------------------------------------------------------------------------------------
let kaldiran: { rahat: HTMLCanvasElement; zor: HTMLCanvasElement; son: HTMLCanvasElement; ten: string } | null = null;
/** How high on the picture a bar at this height is. */
const demirY = (h: number): number => 78 - h * 62;
export const agirlik: Ressam = {
  kur: (w) => {
    const L = w.player.look;
    kaldiran = { rahat: bas(L, "calm"), zor: bas(L, "cross", 0), son: bas(L, "startled", 1, true), ten: ten(L) };
  },
  arka: (g) => {
    const wall = hex("#3d3468");
    g.r(0, 0, 168, 92, wall);
    // bricks somebody has painted over, twice
    for (let y = 0, k = 0; y < 92; y += 8, k++) {
      g.r(0, y, 168, 1, dk(wall, 0.5));
      for (let x = (k % 2) * 9 - 4; x < 168; x += 18) {
        g.r(x, y, 1, 8, dk(wall, 0.5));
        if (hash(x + 40, y, 3) < 0.14) g.r(x + 1, y + 1, 17, 7, lt(wall, 0.35));
      }
    }
    g.r(0, 0, 168, 5, hex("#241c48")).r(0, 5, 168, 1, hex("#120a24"));
    for (const x of [18, 60, 101, 143]) g.r(x, 0, 3, 6, hex("#5a5088"));
    // a lamp in a cage, and what it does to the wall
    for (let i = 0; i < 26; i++) g.r(84 - 14 - i, 8 + i * 2, 28 + i * 2, 2, blend(wall, hex("#ffe6a0"), 0.2 * (1 - i / 26)));
    g.r(79, 5, 10, 4, hex("#120a24")).r(80, 6, 8, 3, hex("#fff2c0"));
    // a poster of somebody who won something in oil and leather, a long time ago
    g.over(27, 22, 19, 26, (ink) => dk(ink, 0.9));
    g.r(25, 20, 19, 26, hex("#120a24")).r(26, 21, 17, 24, hex("#d8b88a")).e(34.5, 28, 3, 3.4, hex("#7a4630")).r(30, 32, 10, 8, hex("#7a4630")).r(31, 38, 8, 6, hex("#3a1a24")).r(26, 42, 17, 3, hex("#c8506a"));
    // a rack with whatever is not in use
    g.r(120, 48, 34, 2, hex("#8a92b0")).r(120, 62, 34, 2, hex("#8a92b0")).r(121, 44, 2, 32, hex("#5a6284")).r(151, 44, 2, 32, hex("#5a6284"));
    for (const [x, y, c] of [[125, 43, "#ff4fa3"], [133, 43, "#4fe3e0"], [141, 43, "#ffd23f"], [126, 57, "#7dffb0"], [137, 57, "#ff9f43"]] as const) g.r(x, y, 2, 5, hex(c)).r(x + 2, y + 2, 3, 1, hex("#c8c0e0")).r(x + 5, y, 2, 5, hex(c));
    // the two posts it goes up between
    for (const x of [6, 158]) g.r(x, 9, 4, 83, hex("#120a24")).r(x + 1, 9, 2, 83, hex("#6a6490"));
    for (let i = 0; i < 12; i++) g.p(7, 13 + i * 7, hex("#120a24")).p(159, 13 + i * 7, hex("#120a24"));
  },
  ciz: (c, s: Demir, still) => {
    const k = kaldiran!,
      up = s.yukari,
      y = Math.round(demirY(s.h)),
      ust: [number, number] = [demirY(1), demirY(DEMIR.ust)],
      alt: [number, number] = [demirY(DEMIR.alt), demirY(0) + 1],
      goal = up ? ust : alt,
      inn = y >= goal[0] - 1 && y <= goal[1] + 1,
      son = s.n >= DEMIR.tekrar;
    // where it has to turn: up here, and down there. The one that counts now is lit
    for (const q of [ust, alt]) {
      const on = q === goal && !son;
      c.globalAlpha = on ? (inn ? 0.5 : 0.28) : 0.1;
      r(c, 10, q[0], 148, q[1] - q[0] + 1, TEN.yesil);
      c.globalAlpha = 1;
      for (const x of [3, 157]) r(c, x, q[0], 8, q[1] - q[0] + 1, on ? (inn ? "#ffffff" : TEN.yesil) : "#3a7a68");
    }
    // eight of them, each as tall as it was good
    for (let i = 0; i < DEMIR.tekrar; i++) {
      const q = s.notlar[i],
        x = 48 + i * 9;
      r(c, x, 8, 7, 10, "#130b1b");
      if (q === undefined) r(c, x + 1, 9, 5, 8, "#2a2350");
      else {
        const high = Math.max(2, Math.round(q * 8));
        r(c, x + 1, 17 - high, 5, high, q >= 0.8 ? TEN.yesil : q >= 0.5 ? TEN.sari : TEN.pembe);
      }
    }
    // whoever lifts it
    const tired = s.n / DEMIR.tekrar,
      sw = still || !up ? 0 : Math.round(Math.sin(s.t * 31) * tired * 1.2),
      face = up && s.h > 0.45 ? (tired > 0.5 ? k.son : k.zor) : tired > 0.7 ? k.zor : k.rahat;
    for (const side of [-1, 1]) {
      const sh: [number, number] = [84 + side * 18, 87],
        ha: [number, number] = [84 + side * 27 + sw, y];
      kolCiz(c, sh, dirsek(sh[0], sh[1], ha[0], ha[1], 34, side), ha, 9, k.ten);
    }
    c.drawImage(face, 66 + sw, 56);
    if (tired > 0.3 && !still) for (let i = 0; i < 1 + tired * 4; i++) {
      const u = (s.t * 0.8 + i * 0.37) % 1;
      r(c, 72 + ((i * 11) % 24), 64 + u * 20, 1, 2, "#c8f4ff");
    }
    // the bar, bending a little under what hangs from it
    const plates = 1 + Math.min(3, Math.round(s.yuk / 2));
    r(c, 16, y - 2, 136, 5, "#130b1b");
    r(c, 16, y - 1, 136, 3, "#c0c8dc");
    r(c, 16, y - 1, 136, 1, "#ffffff");
    for (let i = 0; i < plates; i++) {
      const high = [30, 26, 20, 15][i],
        ink = ["#ff4fa3", "#ffd23f", "#4fe3e0", "#7dffb0"][i];
      for (const x of [34 - i * 6, 129 + i * 6]) {
        r(c, x - 1, y - high / 2 - 1, 7, high + 2, "#130b1b");
        r(c, x, y - high / 2, 5, high, ink);
        r(c, x, y - high / 2, 1, high, "#ffffff");
        r(c, x + 1, y - 2, 3, 4, "#130b1b");
      }
    }
    // two fists round it
    for (const side of [-1, 1]) {
      r(c, 84 + side * 27 + sw - 6, y - 5, 12, 10, "#130b1b");
      r(c, 84 + side * 27 + sw - 5, y - 4, 10, 8, k.ten);
      for (let i = 0; i < 3; i++) r(c, 84 + side * 27 + sw - 2 + i * 3, y - 3, 1, 6, "#8a5232");
    }
  },
  yaz: (c, s: Demir, k, px) => {
    if (s.n >= DEMIR.tekrar && !s.yukari) return;
    if (s.yukari) label(c, "bırak", 84 * k - px * 1.35, (demirY(DEMIR.ust) + 10) * k, px, s.h >= DEMIR.ust ? "#ffffff" : TEN.yesil);
    else label(c, "bas", 12 * k, (demirY(0) - 1) * k, px, s.h <= DEMIR.alt ? "#ffffff" : TEN.yesil);
  },
  say: (s: Demir) => (s.n >= DEMIR.tekrar ? "Sekiz. Yerine koy." : s.yukari ? (s.h >= DEMIR.ust ? "Bırak!" : `Kalkıyor… ${s.n + 1}/${DEMIR.tekrar}`) : s.n && s.h > DEMIR.alt ? "Yavaş, inerken de çalışır." : s.n ? "Bas!" : "Hazır mısın?"),
};

// ---- a floor -----------------------------------------------------------------------------------------------------------------------------------------------
const TAS = [TEN.pembe, TEN.mavi, TEN.sari, TEN.yesil],
  TW = 34,
  TH = 22;
let pistte: { ben: HTMLCanvasElement[]; yan: HTMLCanvasElement[] } | null = null;
const tasYeri = (d: number): [number, number] => [PIST.orta[0] + PIST.yon[d][0] * PIST.ara[0], PIST.orta[1] + PIST.yon[d][1] * PIST.ara[1]];
/** Which way a tile is, drawn on it: nobody has to tell them by the colour. */
function ok(c: Ctx, d: number, x: number, y: number, ink: string): void {
  for (let i = 0; i < 5; i++) {
    if (d === 0) r(c, x - i, y - 4 + i, i * 2 + 1, 1, ink);
    else if (d === 2) r(c, x - i, y + 4 - i, i * 2 + 1, 1, ink);
    else if (d === 1) r(c, x + 4 - i, y - i, 1, i * 2 + 1, ink);
    else r(c, x - 4 + i, y - i, 1, i * 2 + 1, ink);
  }
  if (d % 2) r(c, x + (d === 1 ? -4 : 1), y - 1, 4, 3, ink);
  else r(c, x - 1, y + (d === 2 ? -4 : 1), 3, 4, ink);
}
export const pistRessam: Ressam = {
  kur: (w) => {
    const make = (L: Look, o: Parameters<typeof stamp>[4]): HTMLCanvasElement => {
        const q = document.createElement("canvas");
        q.width = q.height = 44;
        stamp(q.getContext("2d")!, L, 22, 40, o);
        return q;
      },
      L = w.player.look,
      // the young of the street are down here as well
      l = w.npcs.filter((n) => n.age < 36 && n.age >= 18 && n.hidden !== "away").sort((a, b) => hash(w.seed, w.tick, a.look.top + a.age) - hash(w.seed, w.tick, b.look.top + b.age)).slice(0, 4);
    pistte = {
      ben: [make(L, { dir: 0, pose: "idle" }), make(L, { dir: 1, pose: "talk" }), make(L, { dir: 2, pose: "walk", step: 0 }), make(L, { dir: 0, pose: "talk" }), make(L, { dir: 2, pose: "walk", step: 0, flip: true })],
      yan: l.flatMap((n, i) => [make(faceLook(n.id, n.look), { dir: 0, pose: "talk", flip: i % 2 > 0 }), make(faceLook(n.id, n.look), { dir: 0, pose: "idle", flip: i % 2 > 0 })]),
    };
  },
  arka: (g) => {
    g.r(0, 0, 168, 94, hex("#120c30"));
    for (let y = 0; y < 94; y += 12) for (let x = 0; x < 168; x += 12) g.r(x, y, 11, 11, (x / 12 + y / 12) % 2 ? hex("#1c1446") : hex("#22195a")).r(x, y, 6, 1, hex("#302966"));
    // where the lamps fall
    for (const [x, c] of [[10, "#ff2e88"], [84, "#7a5cff"], [158, "#2fd6e6"]] as const)
      for (let y = 0; y < 94; y++) {
        const wide = 6 + y * 0.22;
        for (let k = -Math.floor(wide); k <= wide; k++) {
          const q = g.at(x + k, y);
          if (q !== -1) g.p(x + k, y, blend(q, hex(c), 0.2 * (1 - Math.abs(k) / wide)));
        }
      }
  },
  ciz: (c, s: Dans, still) => {
    const p = pistte!,
      beat = Math.floor(s.t / s.vurus),
      // whoever is about, at the four corners, on the beat; more of them the better it goes
      many = Math.min(p.yan.length / 2, 1 + Math.floor(s.seri / 5));
    for (let i = 0; i < many; i++) c.drawImage(p.yan[i * 2 + (still ? 0 : (beat + i) % 2)], [4, 120, 4, 120][i] - 1, [-6, -6, 52, 52][i] - (!still && (beat + i) % 2 ? 1 : 0));
    // the tiles
    for (let d = 0; d < 4; d++) {
      const [x, y] = tasYeri(d),
        next = s.adimlar.find((q) => !q[2] && q[1] === d && q[0] - s.t < 1.5),
        just = s.son[0] === d ? s.t - s.son[1] : 9,
        near = next ? Math.max(0, 1 - (next[0] - s.t) / 1.5) : 0;
      r(c, x - TW / 2 - 1, y - TH / 2 - 1, TW + 2, TH + 2, "#0a0620");
      c.globalAlpha = 0.3 + near * 0.5;
      r(c, x - TW / 2, y - TH / 2, TW, TH, TAS[d]);
      c.globalAlpha = 1;
      if (just < 0.22) {
        c.globalAlpha = 1 - just / 0.22;
        r(c, x - TW / 2, y - TH / 2, TW, TH, s.son[2] ? "#ffffff" : "#5a4a86");
        c.globalAlpha = 1;
      }
      ok(c, d, x, y, near > 0.45 || just < 0.1 ? "#120a34" : "#fff2d0");
      // a frame for each step that comes, closing in on its tile
      for (const q of s.adimlar) {
        const left = q[0] - s.t;
        if (q[2] || q[1] !== d || left > 1.15 || left < -PIST.ol) continue;
        const far = Math.max(0, left) * 17;
        c.strokeStyle = Math.abs(left) <= PIST.tam ? "#ffffff" : TAS[d];
        c.globalAlpha = Math.min(1, 1.25 - left);
        c.lineWidth = Math.abs(left) <= PIST.tam ? 3 : 2;
        c.strokeRect(Math.round(x - TW / 2 - far) - 0.5, Math.round(y - TH / 2 - far * 0.7) - 0.5, Math.round(TW + far * 2) + 1, Math.round(TH + far * 1.4) + 1);
        c.globalAlpha = 1;
      }
    }
    // and in the middle, whoever it is all about
    const [d, at, how] = s.son,
      since = s.t - at,
      out = d >= 0 && since < 0.3 && !still ? Math.sin((since / 0.3) * Math.PI) * 9 : 0,
      dx = d >= 0 ? PIST.yon[d][0] * out : 0,
      dy = d >= 0 ? PIST.yon[d][1] * out * 0.6 : 0;
    r(c, 77, 62, 14, 2, "rgba(6,2,20,.55)");
    c.drawImage(p.ben[d >= 0 && since < 0.42 && how ? d + 1 : 0], Math.round(62 + dx), Math.round(23 + dy - (!still && beat % 2 ? 1 : 0)));
  },
  yaz: () => undefined,
  say: (s: Dans) => `Üst üste ${s.seri} · Tam yerinde ${s.adimlar.filter((q) => q[2] === 2).length}`,
};

// ---- two elbows on a table ------------------------------------------------------------------------------------------------------------------------------------
type Yuzler = { rahat: HTMLCanvasElement; zor: HTMLCanvasElement; nefes: HTMLCanvasElement; ten: string };
let masada: { ben: Yuzler; o: Yuzler; ad: string } | null = null;
const yuzler = (L: Look): Yuzler => ({ rahat: bas(L, "calm"), zor: bas(L, "cross"), nefes: bas(L, "startled", 1), ten: ten(L) });
export const bilekRessam: Ressam = {
  kur: (w, o) => {
    masada = { ben: yuzler(w.player.look), o: yuzler(o.karsi ? faceLook(o.karsi.id, o.karsi.look) : w.npcs[0].look), ad: o.karsi?.ad ?? o.ad };
  },
  arka: (g) => {
    const wall = hex("#4a3566");
    g.r(0, 0, 168, 88, wall);
    for (let y = 0; y < 60; y += 2) for (let x = (y / 2) % 2; x < 168; x += 6) g.p(x, y, dk(wall, 0.4));
    g.r(0, 34, 168, 2, hex("#7a4a3a")).r(0, 36, 168, 30, hex("#5a3444"));
    for (let x = 6; x < 168; x += 14) g.r(x, 36, 1, 30, hex("#42263a"));
    // a stove with its pipe, a frame, a clock that is five minutes slow
    g.r(80, 0, 5, 14, hex("#120a24")).r(81, 0, 3, 14, hex("#5a6284")).r(73, 14, 19, 18, hex("#120a24")).r(74, 15, 17, 16, hex("#3a3e60")).r(77, 21, 11, 7, hex("#120a24")).r(78, 22, 9, 5, hex("#ff8a3a")).r(80, 23, 4, 3, hex("#ffe08a"));
    g.over(52, 8, 14, 17, (ink) => dk(ink, 0.9)).e(112, 15, 7, 7, dk(wall, 0.9));
    g.r(50, 6, 14, 17, hex("#c98a5a")).r(52, 8, 10, 13, hex("#e8d8b8")).r(54, 14, 6, 3, hex("#8a5232"));
    g.e(110, 13, 7, 7, hex("#c98a5a")).e(110, 13, 5.4, 5.4, hex("#fff2d0")).r(110, 9, 1, 5, hex("#120a24")).r(110, 13, 4, 1, hex("#120a24"));
  },
  ciz: (c, s: Bilek, still) => {
    const q = masada!,
      k = solukta(s),
      push = itis(s) * 5,
      breath = k >= 0 && !s.oldu.includes(k),
      hard = s.t > 1,
      j = still ? 0 : Math.round(Math.sin(s.t * 27) * (hard ? push : 0) * 1.3);
    // he breathes: his whole side of it says so
    if (breath) {
      r(c, 118, 6, 48, 52, "#ffe08a");
      r(c, 120, 8, 44, 48, "#8a5a2a");
      for (let i = 0; i < 3; i++) r(c, 108 - i * 6 - ((s.t * 20) % 6), 36 + i * 2, 5, 3, "#fff2d0");
    }
    c.drawImage(s.guc < 0.35 ? q.ben.nefes : hard ? q.ben.zor : q.ben.rahat, 6, 24);
    c.save();
    c.translate(162, 24);
    c.scale(-1, 1);
    c.drawImage(breath ? q.o.nefes : hard ? q.o.zor : q.o.rahat, 0, 0);
    c.restore();
    // the table, and the two hollows in it
    r(c, 0, 60, 168, 28, "#130b1b");
    r(c, 0, 61, 168, 26, "#8a5236");
    r(c, 0, 61, 168, 2, "#c98a5a");
    for (let i = 0; i < 26; i++) r(c, Math.floor(hash(i, 5) * 160), 65 + Math.floor(hash(i, 7) * 20), 5 + Math.floor(hash(i, 9) * 16), 1, "#6a3a28");
    r(c, 44, 78, 18, 4, "#5a2f24");
    r(c, 106, 78, 18, 4, "#5a2f24");
    // where a hand has to go down, on either side
    r(c, 28, 74, 14, 10, "#130b1b");
    r(c, 29, 75, 12, 8, s.a < -0.6 ? TEN.pembe : "#5a2440");
    r(c, 126, 74, 14, 10, "#130b1b");
    r(c, 127, 75, 12, 8, s.a > 0.6 ? TEN.yesil : "#2a5a4a");
    // two forearms and what is between them
    const hx = 84 + s.a * 40 + j,
      hy = 40 + Math.abs(s.a) ** 1.7 * 32;
    kolCiz(c, [24, 62], [53, 78], [hx - 5, hy + 3], 11, q.ben.ten);
    kolCiz(c, [144, 62], [115, 78], [hx + 5, hy + 3], 11, q.o.ten);
    r(c, hx - 9, hy - 8, 18, 15, "#130b1b");
    r(c, hx - 8, hy - 7, 9, 13, q.ben.ten);
    r(c, hx, hy - 7, 8, 13, q.o.ten);
    for (let i = 0; i < 3; i++) {
      r(c, hx - 1, hy - 5 + i * 4, 6, 2, q.ben.ten);
      r(c, hx - 1, hy - 3 + i * 4, 6, 1, "#8a5232");
      r(c, hx - 7, hy - 4 + i * 4, 4, 1, "#8a5232");
    }
    const since = s.t - s.son[0];
    if (since < 0.35) for (let i = 0; i < 7; i++) {
      const u = 10 + since * 50,
        a = i * 0.9 + 0.3;
      r(c, hx + Math.cos(a) * u, hy + Math.sin(a) * u * 0.7, 3, 3, s.son[1] ? "#ffffff" : "#5a4a86");
    }
    // what is left in one's own arm
    r(c, 5, 5, 38, 8, "#130b1b");
    r(c, 6, 6, 36, 6, "#2a2350");
    r(c, 6, 6, 36 * s.guc, 6, s.guc < 0.3 ? TEN.pembe : TEN.yesil);
    for (let i = 1; i < 4; i++) r(c, 6 + i * 9, 6, 1, 6, "#130b1b");
  },
  yaz: (c, s: Bilek, k, px) => {
    label(c, "kolun", 6 * k, 21 * k, px * 0.86, TEN.krem);
    const l = solukta(s);
    if (l >= 0 && !s.oldu.includes(l)) label(c, "şimdi!", 84 * k - px * 1.5, 34 * k, px * 1.3, "#ffffff");
  },
  say: (s: Bilek) => {
    const k = solukta(s);
    return s.t < 1 ? "Eller birbirini arıyor…" : k >= 0 && !s.oldu.includes(k) ? "Soluk aldı: yüklen!" : s.guc < 0.25 ? "Kolun yanıyor; biraz bırak." : s.a > 0.45 ? "Gidiyor, gidiyor…" : s.a < -0.45 ? "Eli ağır geliyor. Diren." : `${masada?.ad ?? "Karşındaki"} yükleniyor.`;
  },
};

// ---- a sheet of paper -------------------------------------------------------------------------------------------------------------------------------------------
const KX = 84,
  KY = 45;
export const poligonRessam: Ressam = {
  arka: (g) => {
    // a covered lane: a ceiling that runs away, two walls, sand at the end of it
    for (let y = 0; y < 92; y++) for (let x = 0; x < 168; x++) {
      const dx = Math.abs(x - 84) / 84,
        dy = Math.abs(y - 42) / (y < 42 ? 42 : 50),
        wall = dx > dy,
        far = Math.max(dx, dy);
      g.p(x, y, blend(hex("#120a24"), wall ? hex("#4a4470") : y < 42 ? hex("#342c5c") : hex("#5a4a4e"), 0.25 + far * 0.75));
    }
    for (const k of [0.34, 0.5, 0.7, 0.95]) for (let y = 0; y < 92; y++) for (const x of [Math.round(84 - 84 * k), Math.round(84 + 84 * k)]) if (Math.abs(y - 42) / (y < 42 ? 42 : 50) < k) g.p(x, y, hex("#2a2350"));
    // lamps
    for (const [y, wide] of [[3, 30], [11, 20], [16, 13]] as const) g.r(84 - wide, y, wide * 2, 2, hex("#fff2c0")).r(84 - wide, y + 2, wide * 2, 1, hex("#8a7ac0"));
    // the paper, on its wire
    g.over(123, 11, 2, 74, (ink) => dk(ink, 1.4)).over(48, 83, 75, 2, (ink) => dk(ink, 1.4));
    g.r(48, 7, 1, 3, hex("#c0c8dc")).r(119, 7, 1, 3, hex("#c0c8dc")).r(46, 9, 77, 74, hex("#120a24")).r(47, 10, 75, 72, hex("#f4ead0")).r(47, 80, 75, 2, hex("#c8b890"));
    for (let i = 10; i >= 1; i--) g.e(KX + 0.5, KY + 0.5, i * 3 + 0.6, i * 3 + 0.6, i % 2 ? hex(i <= 5 ? "#fff2d0" : "#2a1f63") : hex(i <= 4 ? "#ff4fa3" : "#4a3a92"));
    g.e(KX + 0.5, KY + 0.5, 3.4, 3.4, hex("#ffd23f"));
  },
  ciz: (c, s: Nisan, still) => {
    for (const [i, [x, y]] of s.iz.entries()) {
      r(c, KX + x - 1, KY + y - 1, 4, 4, "#120a24");
      r(c, KX + x, KY + y, 2, 2, i === s.iz.length - 1 && s.t - s.son < 0.9 ? "#ffffff" : "#6a6490");
    }
    if (s.iz.length >= NISAN.atis) return;
    // the sight: two posts and a dot, with the breath as a ring round it
    const x = KX + s.x,
      y = KY + s.y,
      wide = Math.min(26, 6 + salinim(s) * 0.62),
      held = s.nefes > 0,
      bad = s.nefes > 2.5,
      ink = bad ? TEN.pembe : held ? TEN.yesil : TEN.mavi;
    c.lineWidth = 3;
    c.strokeStyle = "#120a24";
    c.strokeRect(Math.round(x - wide) + 0.5, Math.round(y - wide) + 0.5, Math.round(wide * 2), Math.round(wide * 2));
    c.lineWidth = 1;
    c.strokeStyle = ink;
    c.strokeRect(Math.round(x - wide) + 0.5, Math.round(y - wide) + 0.5, Math.round(wide * 2), Math.round(wide * 2));
    for (const [dx, dy, w, h] of [[-9, 0, 6, 1], [4, 0, 6, 1], [0, -9, 1, 6], [0, 4, 1, 6]] as const) {
      r(c, x + dx - 1, y + dy - 1, w + 2, h + 2, "#120a24");
      r(c, x + dx, y + dy, w, h, ink);
    }
    r(c, x - 1, y - 1, 3, 3, "#120a24");
    r(c, x, y, 1, 1, "#ffffff");
    if (!still && s.t - s.son < 0.09) {
      c.globalAlpha = 0.35;
      r(c, 0, 0, 168, 92, "#fff2c0");
      c.globalAlpha = 1;
    }
    // what is left in the chest
    r(c, 7, 24, 9, 46, "#120a24");
    r(c, 8, 25, 7, 44, "#2a2350");
    r(c, 8, 69 - 44 * s.ciger, 7, 44 * s.ciger, s.ciger < 0.3 ? TEN.pembe : ink);
    // how many are left
    for (let i = 0; i < NISAN.atis; i++) {
      r(c, 152, 26 + i * 7, 9, 5, "#120a24");
      r(c, 153, 27 + i * 7, 7, 3, i < NISAN.atis - s.iz.length ? "#ffd23f" : "#3a3260");
    }
  },
  yaz: (c, s: Nisan, k, px) => {
    label(c, "nefes", 4 * k, 80 * k, px * 0.86, TEN.krem);
    const last = s.iz.at(-1);
    if (last && s.t - s.son < 1) label(c, String(halka(last)), Math.min(150, KX + last[0] + 6) * k, (KY + last[1] - 4) * k, px * 1.6, halka(last) >= 9 ? TEN.sari : "#ffffff");
  },
  say: (s: Nisan) => (s.iz.length >= NISAN.atis ? `Kâğıt geliyor… ${s.iz.reduce((a, q) => a + halka(q), 0)}` : s.nefes > 2.5 ? "Çok tuttun, el titriyor." : `${s.iz.length}/${NISAN.atis}${s.iz.length ? ` · ${s.iz.map((q) => halka(q)).join(" · ")}` : ""}`),
};
