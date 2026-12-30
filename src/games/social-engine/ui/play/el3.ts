// A green cloth under a lamp, a hoop at the edge of the market place, a road along the sea at one in the morning: how the first three of the games outside
// look (sim/play/el3.ts has their rules, ui/play/el.ts the page they stand on). It comes after the first screen (core/late.ts).
import { impactAlpha } from "../../render/motion.ts";
import { hash } from "../../core/rng.ts";
import type { Look } from "../../core/types.ts";
import { faceLook } from "../../render/folk.ts";
import { blend, dk, hex, lt, type Pix } from "../../render/pix.ts";
import { sight } from "../../render/wheels.ts";
import { BILARDO, CEPLER, POTA, YARIS, cekis, el_, nereye, type Basket, type Bilardo, type Yaris } from "../../sim/play/el3.ts";
import { rideOf } from "../../sim/street/wheels.ts";
import { TEN, label, r, uzuv, type Ressam } from "./ressam.ts";
import { stamp } from "../scene.ts";

type Ctx = CanvasRenderingContext2D;
/** A disc of whole pixels. */
export const pul = (c: Ctx, x: number, y: number, rad: number, ink: string): void => {
  const cx = Math.round(x),
    cy = Math.round(y),
    R = rad + 0.35,
    n = Math.floor(R);
  c.fillStyle = ink;
  for (let j = -n; j <= n; j++) {
    const w = Math.floor(Math.sqrt(R * R - j * j) + 0.15);
    c.fillRect(cx - w, cy + j, w * 2 + 1, 1);
  }
};
const halka = (c: Ctx, x: number, y: number, rad: number, ink: string): void => {
  c.fillStyle = ink;
  const n = Math.max(12, Math.round(rad * 5));
  for (let i = 0; i < n; i++) c.fillRect(Math.round(x + Math.cos((i / n) * 6.2832) * rad), Math.round(y + Math.sin((i / n) * 6.2832) * rad), 1, 1);
};

// ---- a green cloth -----------------------------------------------------------------------------------------------------------------------------------------
const TOPLAR = ["#fff8e4", "#ffd23f", "#4a7af0", "#ff4f5e", "#a060e0", "#ff9238"];
export const bilardoRessam: Ressam = {
  arka: (g) => {
    const { x0, y0, x1, y1 } = BILARDO,
      wood = hex("#7a4430"),
      cloth = hex("#1f8a68");
    // the floor of the room, and the light that hangs over the table
    g.r(0, 0, 168, 94, hex("#2a1f4a"));
    for (let y = 0; y < 94; y += 6) for (let x = ((y / 6) % 2) * 8; x < 168; x += 16) g.r(x, y, 15, 5, hex("#30245a"));
    // the frame: three woods, and a pearl for every quarter
    g.r(3, 2, 162, 91, hex("#120a24")).r(4, 3, 160, 89, wood).r(4, 3, 160, 1, lt(wood, 1.6)).r(4, 91, 160, 1, dk(wood, 1.4));
    for (let i = 0; i < 60; i++) g.r(5 + Math.floor(hash(i, 3) * 140), i % 2 ? 4 + Math.floor(hash(i, 5) * 5) : 85 + Math.floor(hash(i, 5) * 6), 6 + Math.floor(hash(i, 7) * 14), 1, dk(wood, 0.45));
    for (const x of [32, 50, 67, 101, 118, 136]) g.r(x, 6, 2, 2, hex("#f4ead0")).r(x, 87, 2, 2, hex("#f4ead0"));
    for (const y of [30, 47, 64]) g.r(7, y, 2, 2, hex("#f4ead0")).r(159, y, 2, 2, hex("#f4ead0"));
    // cushions, and the cloth: lightest under the lamp, with a nap to it
    g.r(x0 - 4, y0 - 4, x1 - x0 + 8, y1 - y0 + 8, hex("#0e3f38")).r(x0 - 3, y0 - 3, x1 - x0 + 6, y1 - y0 + 6, hex("#166a54")).r(x0 - 3, y0 - 3, x1 - x0 + 6, 1, hex("#2fae86"));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = Math.hypot((x - 84) / 78, (y - 46) / 40),
        k = hash(x, y, 7);
      g.p(x, y, blend(lt(cloth, 0.55), dk(cloth, 0.7), Math.min(1, Math.round(d * 7) / 7) + (k < 0.12 ? 0.12 : k > 0.93 ? -0.1 : 0)));
    }
    g.p(46, 47, hex("#d8fff0")).p(45, 47, hex("#8ad8c0")).p(47, 47, hex("#8ad8c0")).p(46, 46, hex("#8ad8c0")).p(46, 48, hex("#8ad8c0"));
    for (const [x, y] of CEPLER) g.e(x, y, 6.6, 6.6, hex("#c98a3a")).e(x, y, 5.6, 5.6, hex("#0a0616")).e(x, y + 1, 3.4, 3, hex("#1a1230")).r(x - 2, Math.floor(y) - 6, 3, 1, hex("#ffe4a0"));
  },
  ciz: (c, s: Bilardo) => {
    const [w] = s.top;
    // where it would go, for whoever is standing over it
    if (!s.yuruyor && s.dusen < BILARDO.top && s.atis > 0) {
      const to = nereye(s),
        d = Math.hypot(to.x - w.x, to.y - w.y),
        dx = Math.cos(s.aci),
        dy = Math.sin(s.aci);
      c.fillStyle = "#eafff4";
      for (let i = 6; i < d; i += 4) c.fillRect(Math.round(w.x + dx * i), Math.round(w.y + dy * i), i % 8 < 4 ? 2 : 1, 1);
      halka(c, to.x, to.y, BILARDO.r, "#eafff4");
      if (to.k > 0) {
        const b = s.top[to.k],
          l = Math.hypot(b.x - to.x, b.y - to.y) || 1,
          long = 13 + s.el * 2.4;
        c.fillStyle = TEN.sari;
        for (let i = 5; i < long; i += 3) c.fillRect(Math.round(b.x + ((b.x - to.x) / l) * i), Math.round(b.y + ((b.y - to.y) / l) * i), 1, 1);
      }
    }
    for (const [i, b] of s.top.entries()) {
      if (!b.var) continue;
      pul(c, b.x + 1, b.y + 2, 3.2, "rgba(6,20,24,.5)");
      pul(c, b.x, b.y, 3.6, "#120a24");
      pul(c, b.x, b.y, 2.9, TOPLAR[i]);
      r(c, b.x - 2, b.y - 2, 2, 1, "#ffffff");
      if (i) r(c, b.x, b.y + 1, 2, 1, "rgba(18,10,36,.45)");
    }
    // the stick: drawn back as far as the arm is
    if (!s.yuruyor && s.dusen < BILARDO.top && s.atis > 0) {
      const dx = Math.cos(s.aci),
        dy = Math.sin(s.aci),
        off = 6 + s.guc * 17;
      uzuv(c, w.x - dx * off, w.y - dy * off, w.x - dx * (off + 62), w.y - dy * (off + 62), 4, "#120a24");
      uzuv(c, w.x - dx * (off + 1), w.y - dy * (off + 1), w.x - dx * (off + 40), w.y - dy * (off + 40), 2, "#e8b878");
      uzuv(c, w.x - dx * (off + 40), w.y - dy * (off + 40), w.x - dx * (off + 61), w.y - dy * (off + 61), 2, "#7a2a4a");
      uzuv(c, w.x - dx * (off + 1), w.y - dy * (off + 1), w.x - dx * (off + 3), w.y - dy * (off + 3), 2, "#6fd0ff");
    }
    // how hard: along the frame, where a hand would lie
    r(c, 58, 85, 52, 6, "#120a24");
    r(c, 59, 86, 50, 4, "#3a2450");
    r(c, 59, 86, 50 * s.guc, 4, s.guc > 0.86 ? TEN.pembe : s.guc > 0.45 ? TEN.sari : TEN.yesil);
    // what is left to strike with
    for (let i = 0; i < BILARDO.atis; i++) r(c, 12 + i * 5, 87, 3, 3, i < s.atis ? "#fff8e4" : "#4a2a24");
    // and what has gone down
    for (let i = 0; i < BILARDO.top; i++) {
      const down = s.top.findIndex((b, k) => k > 0 && !b.var && s.top.slice(1, k + 1).filter((q) => !q.var).length === i + 1);
      pul(c, 124 + i * 8, 88, 2.4, "#120a24");
      if (down > 0) pul(c, 124 + i * 8, 88, 1.9, TOPLAR[down]);
    }
  },
  yaz: () => undefined,
  say: (s: Bilardo) =>
    s.yuruyor ? (s.buAtis ? (s.buAtis > 1 ? "İkisi birden!" : "Düştü.") : s.beyaz && !s.top[0].var ? "Beyaz da gitti." : "Yuvarlanıyor…") : s.gerili ? "Bırakınca vurur." : `Kalan vuruş ${s.atis} · düşen ${s.dusen}/${BILARDO.top}`,
};

// ---- a hoop ------------------------------------------------------------------------------------------------------------------------------------------------
let sahada: { ben: Look; o: Look } | null = null;
export const potaRessam: Ressam = {
  kur: (w, o) => {
    sahada = { ben: w.player.look, o: o.karsi ? faceLook(o.karsi.id, o.karsi.look) : w.npcs[1].look };
  },
  arka: (g) => {
    // the end of an afternoon over the market place, with washing on a line and a fence along it
    for (let y = 0; y < 62; y++) g.r(0, y, 168, 1, blend(hex("#4a3a9a"), hex("#ff9a7a"), Math.min(1, Math.floor(y / 6) / 9)));
    for (let i = 0, x = 0; x < 168; i++) {
      const wide = 18 + Math.floor(hash(i, 3) * 16),
        top = 20 + Math.floor(hash(i, 5) * 22),
        wall = [hex("#5a3a8a"), hex("#6a4494"), hex("#4e3480")][i % 3];
      g.r(x, top, wide, 62 - top, wall).r(x, top, wide, 1, lt(wall, 0.8));
      for (let y = top + 5; y < 56; y += 8) for (let k = 4; k < wide - 4; k += 7) g.r(x + k, y, 3, 4, hash(i * 31 + k, y) < 0.36 ? hex("#ffd98a") : dk(wall, 0.8));
      x += wide;
    }
    g.r(0, 62, 168, 8, hex("#3a2a6a")).r(18, 34, 76, 1, hex("#b8a8d8")).r(18, 34, 1, 12, hex("#8a7ac0")).r(93, 34, 1, 12, hex("#8a7ac0"));
    for (const [x, c] of [[24, "#ff6fae"], [33, "#fff2d0"], [44, "#4fe3e0"], [72, "#ffd23f"], [82, "#fff2d0"]] as const) g.r(x, 35, 6, 7, hex(c)).r(x, 35, 6, 1, dk(hex(c), 0.6));
    // the fence, the ground, the line one stands behind
    for (let x = 0; x < 168; x += 14) g.r(x, 44, 1, 26, hex("#8a7ac0"));
    for (let y = 46; y < 70; y += 4) for (let x = 0; x < 168; x++) if ((x + (y / 4) * 2) % 4 === 0) g.p(x, y, hex("#7a6ab4")).p(x + 1, y + 2, hex("#7a6ab4"));
    g.r(0, 70, 168, 22, hex("#6a5a86")).r(0, 70, 168, 1, hex("#9a8ab8"));
    for (let i = 0; i < 90; i++) g.p(Math.floor(hash(i, 11) * 168), 72 + Math.floor(hash(i, 13) * 20), hex(i % 3 ? "#5e4e7a" : "#7a6a98"));
    g.r(26, 81, 128, 1, hex("#fff2d0")).r(98, 74, 1, 14, hex("#d8c8f0"));
    // The post's shadow stretches across the court in the late light.
    g.over(138, 85, 24, 2, (ink) => dk(ink, 1));
    // the pole and the board, seen from the side
    g.r(156, 12, 4, 72, hex("#120a24")).r(157, 12, 2, 72, hex("#c0c8dc")).r(148, 20, 9, 3, hex("#120a24")).r(148, 21, 9, 1, hex("#c0c8dc")).r(154, 82, 8, 4, hex("#120a24")).r(155, 83, 6, 2, hex("#8a92b0"));
    g.r(POTA.tahta - 1, 11, 4, 28, hex("#120a24")).r(POTA.tahta, 12, 2, 26, hex("#fff2d0")).r(POTA.tahta, 24, 2, 8, hex("#ff5c7a"));
  },
  ciz: (c, s: Basket, still) => {
    const q = sahada!,
      feet = POTA.yer + 1,
      up = s.gerili ? 1 : 0,
      hand = el_(s);
    // whoever stands in front, with a hand up
    if (hand) {
      const jump = Math.max(0, hand - 15) * 0.62,
        x = s.x + 14,
        top = POTA.yer - 15 - hand;
      r(c, x - 5, POTA.yer + 3, 11, 1, "rgba(18,10,36,.4)");
      stamp(c, q.o, x, feet - jump, { dir: 2, pose: "guard", flip: true });
      uzuv(c, x - 1, feet - jump - 15, x - 2, top + 2, 5, "#120a24");
      uzuv(c, x - 1, feet - jump - 15, x - 2, top + 2, 3, "#f0b88a");
      r(c, x - 5, top - 1, 6, 5, "#120a24");
      r(c, x - 4, top, 4, 3, "#f0b88a");
    }
    stamp(c, q.ben, s.x - 2, feet - (s.top && s.top.t < 0.25 && !still ? 3 : 0), { dir: 2, pose: "idle" });
    // both arms go up with it
    if (up || (s.top && s.top.t < 0.3)) {
      const hx = s.x + 3 - s.guc * 3,
        hy = POTA.yer - 20 + s.guc * 4;
      for (const d of [0, 3]) {
        uzuv(c, s.x - 3 + d, feet - 15, hx - 1 + d, hy + 3, 3, "#120a24");
        uzuv(c, s.x - 3 + d, feet - 15, hx - 1 + d, hy + 3, 1, "#f0b88a");
      }
    }
    // the ball: in the hands, or on its way
    const b = s.top;
    if (b || s.n < POTA.atis) {
      const x = b ? b.x : s.x + 3 - s.guc * 3,
        y = b ? b.y : POTA.yer - 22 + (up ? s.guc * 4 : 9),
        turn = Math.floor((b ? b.t : 0) * 9) % 2;
      r(c, x - 3, POTA.yer + 3, 7, 1, "rgba(18,10,36,.4)");
      pul(c, x, y, 3.8, "#120a24");
      pul(c, x, y, 3, "#ff8a3a");
      if (turn) r(c, x, y - 3, 1, 7, "#8a3a1a");
      else r(c, x - 3, y, 7, 1, "#8a3a1a");
      r(c, x - 2, y - 2, 1, 1, "#ffd8a0");
    }
    // the ring and its net, which moves when something has gone through it
    const since = s.t - s.son[0],
      sway = !still && (s.top?.say || (s.son[1] && since < 0.5)) ? Math.round(Math.sin(s.t * 26) * 1.6) : 0;
    c.fillStyle = "#f4ecff";
    for (let i = 0; i < 5; i++) for (let y = 0; y < 9; y++) if ((y + i) % 2 === 0) c.fillRect(Math.round(POTA.x0 + 1 + i * 2.4 + (y / 9) * (2 - i) * 1 + sway * (y / 9)), POTA.y + 1 + y, 1, 1);
    r(c, POTA.x0 - 1, POTA.y - 1, POTA.x1 - POTA.x0 + 3, 3, "#120a24");
    r(c, POTA.x0, POTA.y, POTA.x1 - POTA.x0 + 1, 1, "#ff5a3a");
    // how far the arm is drawn, and how far it should be
    const h = 62,
      want = cekis(s.x),
      near = 0.045 + s.el * 0.002,
      ok = s.gerili && Math.abs(s.guc - want) <= near;
    r(c, 5, 9, 11, h + 4, "#120a24");
    r(c, 6, 10, 9, h + 2, "#fff2d0");
    r(c, 7, 11, 7, h, "#2a2350");
    if (!s.top) r(c, 7, 11 + h * (1 - want - near), 7, h * near * 2, ok ? "#7dffb0" : "#3fae7a");
    const y = 11 + h * (1 - s.guc);
    r(c, 3, y - 2, 15, 5, "#120a24");
    r(c, 4, y - 1, 13, 3, ok ? "#ffffff" : "#ff4fa3");
    for (let i = 0; i < POTA.atis; i++) r(c, 24 + i * 6, 5, 4, 4, i < s.n ? "#3a2a5a" : "#ff8a3a");
  },
  yaz: (c, s: Basket, k, px) => {
    if (s.son[1] && s.t - s.son[0] < 0.8) label(c, s.son[1] === 2 ? "Fileden!" : "Girdi!", 96 * k, 22 * k, px * 1.25, TEN.sari);
  },
  say: (s: Basket) => (s.top ? (s.top.say ? "Girdi." : "Havada…") : s.gerili ? "Yeşilde bırak." : `Atış ${Math.min(POTA.atis, s.n + 1)}/${POTA.atis} · giren ${s.giren}`),
};

// ---- a road at one in the morning -----------------------------------------------------------------------------------------------------------------------------
let yolda: { ben: [string, number, string]; o: [string, number] } | null = null;
const kasa = (c: Ctx, k: string, col: number, x: number, y: number, mod = "", shake = 0): void => {
  const v = sight(k, col, 0, false, mod);
  c.drawImage(v.all, Math.round(x + v.ox), Math.round(y + v.oy + shake));
};
export const yarisRessam: Ressam = {
  kur: (w) => {
    const c = rideOf(w) ?? w.player.cars.filter((q) => q.how !== "rent" && !q.towed).sort((a, b) => Math.hypot(a.x - w.player.x, a.y - w.player.y) - Math.hypot(b.x - w.player.x, b.y - w.player.y))[0];
    yolda = { ben: [c?.k ?? "araba", c?.col ?? 1, (c?.mod ?? []).filter((q) => ["jant", "cam", "ses", "yay"].includes(q)).map((q) => q[0]).join("")], o: ["araba", ((c?.col ?? 1) + 2 + (w.seed % 3)) % 6] };
  },
  arka: (g) => {
    // The road catches the same light as the other games. Only the seams, markings and lamps travel.
    g.r(0, 0, 168, 13, hex("#4a3a7a")).r(0, 13, 168, 1, hex("#8a7ac0")).r(0, 14, 168, 77, hex("#2c2450"));
    g.r(0, 14, 168, 2, hex("#221943")).r(0, 91, 168, 1, hex("#c98a5a")).r(0, 92, 168, 3, hex("#7a5a6a")).r(0, 95, 168, 19, hex("#120a34"));
  },
  ciz: (c, s: Yaris, still) => {
    const x0 = s.x,
      at = (x: number): number => YARIS.araba + (x - x0),
      q = yolda!;
    // a pavement with lamps, the road, a wall, the sea
    for (let i = -1; i < 12; i++) r(c, i * 16 - (x0 % 16), 0, 1, 13, "#3a2c66");
    for (let i = 0; i < 30; i++) {
      const x = (((hash(i, 3) * 220 - x0) % 220) + 220) % 220;
      r(c, x - 20, 16 + hash(i, 5) * 72, 5 + hash(i, 7) * 9, 1, "#342b5e");
    }
    // the other one's lane has a line of its own
    r(c, 0, 34, 168, 1, "#ffd23f");
    r(c, 0, 36, 168, 1, "#ffd23f");
    for (const y of [54, 72]) for (let i = -1; i < 9; i++) r(c, i * 24 - (x0 % 24), y, 12, 1, "#d8c8f0");
    // the lamps: a pool of light under each
    for (let i = -1; i < 3; i++) {
      const x = i * 92 - (x0 % 92) + 30;
      c.globalAlpha = 0.16;
      for (const [w, h] of [[52, 44], [36, 30], [20, 17]] as const) pulOval(c, x, 24, w / 2, h / 2, "#ffe08a");
      c.globalAlpha = 1;
      r(c, x - 1, 0, 3, 12, "#120a24");
      r(c, x, 0, 1, 11, "#8a92b0");
      r(c, x - 4, 10, 9, 4, "#120a24");
      r(c, x - 3, 11, 7, 2, "#fff2c0");
    }
    // the end of it: two flags and somebody's jacket
    const end = at(YARIS.boy);
    if (end < 190) for (let y = 15; y < 91; y += 4) for (let i = 0; i < 2; i++) r(c, end + i * 4, y, 4, 4, ((y - 15) / 4 + i) % 2 ? "#ffffff" : "#120a24");
    // what stands on it
    for (const [x, l, k, hit] of s.engel) {
      const px = at(x),
        y = YARIS.seritler[l];
      if (px < -16 || px > 184) continue;
      if (hit) {
        r(c, px - 5, y + 2, 4, 2, "#8a7ac0");
        r(c, px + 3, y - 3, 3, 2, "#8a7ac0");
        continue;
      }
      r(c, px - 5, y + 4, 12, 2, "rgba(10,4,24,.5)");
      if (k === 0) {
        // a cone
        r(c, px - 5, y + 2, 11, 3, "#120a24");
        r(c, px - 4, y + 3, 9, 1, "#ff8a3a");
        r(c, px - 3, y - 6, 7, 9, "#120a24");
        r(c, px - 2, y - 3, 5, 5, "#ff8a3a");
        r(c, px - 1, y - 5, 3, 3, "#ff8a3a");
        r(c, px - 2, y - 1, 5, 1, "#ffffff");
      } else if (k === 1) {
        // a barrel somebody has rolled there
        r(c, px - 5, y - 6, 11, 12, "#120a24");
        r(c, px - 4, y - 5, 9, 10, "#4a7af0");
        r(c, px - 4, y - 5, 9, 2, "#8ab0ff");
        r(c, px - 4, y, 9, 1, "#22408a");
      } else if (k === 2) {
        // a cat, sitting, that has all the time in the world
        r(c, px - 4, y - 5, 9, 10, "#120a24");
        r(c, px - 3, y - 4, 7, 8, "#ffb35a");
        r(c, px - 3, y - 6, 2, 3, "#ffb35a");
        r(c, px + 2, y - 6, 2, 3, "#ffb35a");
        r(c, px - 2, y - 2, 1, 1, "#120a24");
        r(c, px + 2, y - 2, 1, 1, "#120a24");
        r(c, px - 3, y + 1, 7, 1, "#c8742a");
      } else {
        // a crate
        r(c, px - 6, y - 5, 13, 11, "#120a24");
        r(c, px - 5, y - 4, 11, 9, "#c98a5a");
        r(c, px - 5, y - 1, 11, 1, "#7a4a2a");
        r(c, px, y - 4, 1, 9, "#7a4a2a");
      }
    }
    // the two of them
    const ro = YARIS.araba + (s.rakip - s.x) * 0.55,
      go = s.t > 1.2 && !still ? Math.round(Math.sin(s.t * 40) * 0.6) : 0;
    if (ro > -24 && ro < 192) kasa(c, q.o[0], q.o[1], ro, 31, "", go);
    else {
      const left = ro <= -24;
      r(c, left ? 3 : 157, 20, 9, 9, "#120a24");
      for (let i = 0; i < 4; i++) r(c, left ? 4 + i : 164 - i, 24 - i, 1, 1 + i * 2, TEN.pembe);
    }
    c.globalAlpha = 0.2;
    for (let i = 0; i < 26; i++) r(c, YARIS.araba + 14 + i * 2, s.y - 3 - i * 0.28, 2, 7 + i * 0.56, "#fff2c0");
    c.globalAlpha = 1;
    c.globalAlpha = impactAlpha(0.9 - (s.t - s.carpti), still);
    kasa(c, q.ben[0], q.ben[1], YARIS.araba, s.y + 3, q.ben[2], -go);
    c.globalAlpha = 1;
    if (s.v > 90 && !still) for (let i = 0; i < 5; i++) r(c, (((i * 47 - s.x * 1.8) % 190) + 190) % 190 - 10, 44 + i * 10, 10 + s.v * 0.06, 1, "rgba(255,242,208,.35)");
    // the clock with the needle
    const [a, b] = YARIS.yesil,
      wide = 104,
      gx = 40;
    r(c, 0, 95, 168, 19, "#120a34");
    r(c, gx - 2, 98, wide + 4, 10, "#120a24");
    r(c, gx - 1, 99, wide + 2, 8, "#3a2a5a");
    for (let i = 0; i < wide; i += 4) r(c, gx + i, 100, 3, 6, i / wide > b ? "#7a2440" : i / wide >= a ? "#3fae7a" : "#4a3a8a");
    const lit = s.devir >= a && s.devir <= b;
    if (lit) r(c, gx + wide * a, 100, wide * (b - a), 6, "#7dffb0");
    r(c, gx + wide * s.devir - 2, 97, 5, 12, "#120a24");
    r(c, gx + wide * s.devir - 1, 98, 3, 10, s.devir > b ? "#ff5c7a" : lit ? "#ffffff" : TEN.sari);
  },
  yaz: (c, s: Yaris, k, px) => {
    label(c, `${s.vites}.`, 14 * k, 107 * k, px * 1.7, s.t - s.son[0] < 0.4 && s.son[1] === 1 ? TEN.yesil : "#ffffff");
    label(c, `${Math.round(s.v * 0.62)}`, 148 * k, 107 * k, px * 1.1, TEN.krem);
    if (s.t < 1.2) label(c, s.t < 0.6 ? "Hazır…" : "Dikkat…", 70 * k, 62 * k, px * 1.7, TEN.sari);
  },
  say: (s: Yaris) => {
    const lead = Math.round((s.x - s.rakip) / 24);
    return s.t < 1.2 ? "Eller havada; inince." : s.devir >= YARIS.yesil[0] && s.vites < 5 ? "Şimdi vites!" : s.t - s.carpti < 0.8 ? "Bir şeye çarptın." : lead > 0 ? `${lead} araba öndesin.` : lead < 0 ? `${-lead} araba geridesin.` : "Yan yanasınız.";
  },
};
function pulOval(c: Ctx, x: number, y: number, rx: number, ry: number, ink: string): void {
  c.fillStyle = ink;
  for (let j = -Math.ceil(ry); j <= ry; j++) {
    const w = rx * Math.sqrt(Math.max(0, 1 - (j / ry) ** 2));
    c.fillRect(Math.round(x - w), Math.round(y + j), Math.round(w * 2), 1);
  }
}
export type Zemin = Pix;
