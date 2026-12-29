// The water and the two machines by the wall: how the last four of the games outside look (sim/play/el4.ts has their rules, ui/play/el.ts the page they stand on).
// The machines have a glass of their own, with lines across it, because that is what they were like. It comes after the first screen (core/late.ts).
import { hash } from "../../core/rng.ts";
import { blend, dk, hex, lt } from "../../render/pix.ts";
import { GELEN, KULAC, KUREK, TIRTIL, VAPUR, akis, aralik, asagi, dalga, yeri, type Kulac, type Kurek, type Tirtil, type Vapur } from "../../sim/play/el4.ts";
import { pul } from "./el3.ts";
import { TEN, label, r, uzuv, type Ressam } from "./ressam.ts";

type Ctx = CanvasRenderingContext2D;

// ---- two arms -------------------------------------------------------------------------------------------------------------------------------------------------
const SU = 40; // where the water stands when nothing moves
let deri = "#f0b88a",
  sac = "#3a2418";
const TENLER = ["#ffd9b8", "#f0b88a", "#c98a5a", "#8a5232"],
  SACLAR = ["#2a1a24", "#4a2a1a", "#8a5a2a", "#c8a04a", "#a03a2a", "#8a8aa0"];
export const kulacRessam: Ressam = {
  kur: (w) => {
    deri = TENLER[w.player.look.skin % TENLER.length];
    sac = SACLAR[w.player.look.hair % SACLAR.length];
  },
  arka: (g) => {
    for (let y = 0; y < 34; y++) g.r(0, y, 168, 1, blend(hex("#4fb8f0"), hex("#ffe6b8"), Math.floor(y / 4) / 9));
    g.e(134, 9, 6, 6, hex("#fff6d8"));
    // the other side, a long way off, and the tower at the end of the stones
    for (let i = 0, x = 0; x < 168; i++) {
      const wide = 9 + Math.floor(hash(i, 3) * 12),
        top = 26 - Math.floor(hash(i, 5) * 9);
      g.r(x, top, wide, 34 - top, blend(hex("#7a6ab8"), hex("#c8a8d8"), 0.35 + hash(i, 7) * 0.3));
      for (let q = x + 3; q < x + wide - 1; q += 5) g.r(q, top + 3, 2, 3, hex("#b8b4de")).r(q, top + 9, 2, 3, hex("#b8b4de"));
      x += wide;
    }
    g.r(58, 12, 8, 22, hex("#d9c9a4")).r(57, 10, 10, 3, hex("#a8845a")).r(61, 15, 2, 4, hex("#4a3a6a")).r(60, 6, 4, 4, hex("#c85a4a"));
    g.r(59, 13, 1, 21, hex("#fff2d0")).r(64, 13, 2, 21, hex("#b09884")).r(58, 22, 8, 3, hex("#c85a4a")).r(61, 7, 2, 2, hex("#fff2a0"));
    g.r(0, 34, 168, 50, hex("#1f7ac0"));
  },
  ciz: (c, s: Kulac, still) => {
    const t = still ? 0 : s.t,
      far = s.x * 3.4;
    // the sea in four bands, each going at its own pace, and rising where the wave is
    for (let i = 0; i < 4; i++) {
      const base = 34 + i * 11,
        ink = ["#2f9ae0", "#1f7ac8", "#1866b0", "#125090"][i];
      for (let x = 0; x < 168; x += 4) {
        const h = Math.sin((x + far * (0.4 + i * 0.25)) * 0.07 + t * (1.2 + i * 0.3) + i * 2) * (1.2 + i * 0.7);
        r(c, x, base + h, 4, 84 - base - h, ink);
        if (h < -0.6 - i * 0.4) r(c, x, base + h, 4, 1, i < 2 ? "#a8e4ff" : "#4fa8e0");
      }
    }
    // the buoy: it comes nearer
    const left = KULAC.yol - s.x,
      bx = 62 + left * 1.25;
    if (bx < 176) {
      const by = SU - 7 + Math.sin(t * 2.2) * 1.6,
        big = left < 30 ? 1 : 0;
      r(c, bx - 4 - big, by, 9 + big * 2, 9 + big, "#120a24");
      r(c, bx - 3 - big, by + 1, 7 + big * 2, 3, "#ff5a3a");
      r(c, bx - 3 - big, by + 4, 7 + big * 2, 2, "#ffffff");
      r(c, bx - 3 - big, by + 6, 7 + big * 2, 2 + big, "#ff5a3a");
      r(c, bx, by - 5, 1, 5, "#120a24");
      r(c, bx + 1, by - 5, 4, 3, TEN.sari);
    }
    // the swimmer: a head, a back, one arm over and one arm under
    const lift = Math.sin(t * 2) * 0.8,
      hx = 54,
      hy = SU + 1 + lift,
      since = Math.min(1, (s.t - s.son) / 0.42),
      over = s.kol === 0 ? 1 : -1, // the arm that has just gone in is the other one
      turn = Math.PI * (1 - since),
      breath = s.t - s.aldi < 0.4,
      back = s.t < s.dur;
    if (back) {
      // on one's back, looking at a cloud
      r(c, 34, hy + 1, 26, 5, "#120a24");
      r(c, 35, hy + 2, 24, 3, deri);
      r(c, 38, hy + 2, 9, 3, "#ff4fa3");
      r(c, 58, hy - 1, 8, 7, "#120a24");
      r(c, 59, hy, 6, 5, deri);
      r(c, 63, hy, 2, 5, sac);
    } else {
      uzuv(c, hx - 4, hy + 5, hx - 24, hy + 6 + Math.sin(t * 9) * 1.5, 3, deri); // legs that kick
      r(c, hx - 24, hy + 2, 21, 6, "#120a24");
      r(c, hx - 23, hy + 3, 19, 4, deri);
      r(c, hx - 20, hy + 3, 8, 4, "#ff4fa3");
      const ax = hx - 7 + Math.cos(turn) * 13,
        ay = hy + 1 - Math.sin(turn) * 15;
      uzuv(c, hx - 7, hy + 3, ax, ay, 5, "#120a24");
      uzuv(c, hx - 7, hy + 3, ax, ay, 3, over > 0 ? deri : "#e0a070");
      r(c, hx - 1, hy - 5 - (breath ? 2 : 0), 10, 9, "#120a24");
      r(c, hx, hy - 4 - (breath ? 2 : 0), 8, 7, deri);
      r(c, hx, hy - 4 - (breath ? 2 : 0), 8, 3, sac);
      r(c, hx + 5, hy - 1 - (breath ? 2 : 0), 1, 2, "#120a24");
      if (breath) r(c, hx + 6, hy, 2, 2, "#7a2440");
    }
    // what the arm throws up
    if (since < 0.6 && s.nasil > 0.5 && !still) for (let i = 0; i < 6; i++) r(c, hx + 6 + i * 2 + since * 9, hy - 2 - Math.sin((since + i * 0.07) * 4) * 7, 2, 2, "#e8f8ff");
    // the wave at one's mouth: the water in front stands as high as it is
    const w = dalga(s),
      high = SU + 6 - w * 8;
    c.globalAlpha = 0.62;
    for (let x = 0; x < 168; x += 4) {
      const y = high + Math.sin(x * 0.09 + t * 2.1) * 2.2;
      r(c, x, y, 4, 84 - y, w > 0.12 ? "#0f4a94" : "#1b6cb8");
    }
    c.globalAlpha = 1;
    for (let x = 0; x < 168; x += 4) r(c, x, high + Math.sin(x * 0.09 + t * 2.1) * 2.2, 4, 1, w > 0.12 ? "#d8f4ff" : "#7fd0ff");
    // breath on the left, and a sign over it when there is air to be had
    r(c, 6, 8, 48, 9, "#120a24");
    r(c, 7, 9, 46, 7, "#2a2350");
    r(c, 7, 9, 46 * s.nefes, 7, s.nefes < 0.35 ? TEN.pembe : s.nefes < 0.6 ? TEN.sari : TEN.yesil);
    // the beat: a ring that closes on the arm that is next
    const k = (s.t - s.son - KULAC.dar) / (KULAC.gec - KULAC.dar),
      nx = s.kol === 0 ? 28 : 140,
      on = k >= 0 && k <= 1;
    r(c, nx - 9, 66, 19, 15, "#120a24");
    r(c, nx - 8, 67, 17, 13, on ? "#7dffb0" : "#fff2d0");
    for (let i = 0; i < 5; i++) r(c, nx + (s.kol === 0 ? -5 + i : 5 - i), 73 - i, 1, 1 + i * 2, "#120a24");
    if (k < 0) {
      const u = Math.round((1 - (s.t - s.son) / KULAC.dar) * 9);
      c.strokeStyle = TEN.mavi;
      c.lineWidth = 1;
      c.strokeRect(nx - 9.5 - u, 65.5 - u * 0.6, 20 + u * 2, 16 + u * 1.2);
    }
  },
  yaz: (c, s: Kulac, k, px) => {
    label(c, "nefes", 7 * k, 26 * k, px * 0.86, TEN.krem);
    label(c, `${Math.max(0, Math.ceil(KULAC.yol - s.x))} m`, 142 * k, 26 * k, px, TEN.sari);
    if (s.t - s.yut < 1) label(c, "Tuzlu!", 66 * k, 30 * k, px * 1.2, "#ffffff");
  },
  say: (s: Kulac) =>
    s.t < s.dur ? "Sırtüstü yattın, soluğun geliyor." : s.nefes < 0.35 ? (dalga(s) < 0.12 ? "Şimdi nefes al!" : "Dalga geçsin…") : s.nasil === 0 && s.son > 0 ? "Öbür kol." : s.nasil === 0.32 ? "Acele etme." : s.seri > 3 ? "Suyun üstünde kayıyorsun." : "Sol, sağ, sol, sağ…",
};

// ---- two oars --------------------------------------------------------------------------------------------------------------------------------------------------
export const kurekRessam: Ressam = {
  arka: (g) => {
    for (let y = 0; y < 96; y++) g.r(0, y, 168, 1, blend(hex("#2a86d0"), hex("#1a5ea8"), Math.abs(y - 40) / 60));
  },
  ciz: (c, s: Kurek, still) => {
    const cam = s.x - 44,
      t = still ? 0 : s.t;
    // small waves, each in its own place on the water
    for (let i = 0; i < 46; i++) {
      const x = ((((hash(i, 3) * 230 - cam) % 230) + 230) % 230) - 24,
        y = hash(i, 5) * 96 + Math.sin(t * 1.4 + i) * 1.4,
        w = 5 + Math.floor(hash(i, 7) * 9);
      r(c, x, y, w, 1, i % 3 ? "#5ab4f0" : "#a8e0ff");
      r(c, x + 2, y + 1, w - 3, 1, "#1a5ea8");
    }
    // the gates
    s.kapi.forEach(([gx, gy, how], i) => {
      const x = gx - cam;
      if (x < -20 || x > 190) return;
      const half = aralik(s) / 2,
        next = !how && s.kapi.findIndex((q) => !q[2]) === i;
      if (next) for (let y = -half + 5; y < half - 4; y += 5) r(c, x, gy + y, 1, 3, TEN.sari);
      for (const d of [-1, 1]) {
        const y = gy + d * half + Math.sin(t * 2.4 + i + d) * 0.8;
        r(c, x - 3, y + 3, 9, 1, "#1a4a8a");
        pul(c, x, y, 4.4, "#120a24");
        pul(c, x, y, 3.4, how > 0 ? "#3fd08a" : how < 0 ? "#8a8aa0" : "#ff5a3a");
        r(c, x - 3, y, 7, 1, "#ffffff");
        r(c, x - 1, y - 2, 1, 1, "#ffffff");
      }
    });
    // the wake
    for (let i = 1; i < 7; i++) {
      c.globalAlpha = Math.max(0, 0.6 - i * 0.09) * Math.min(1, s.v / 9);
      for (const d of [-1, 1]) r(c, 44 - Math.cos(s.a) * (9 + i * 4) - Math.sin(s.a) * d * i * 1.1, s.y - Math.sin(s.a) * (9 + i * 4) + Math.cos(s.a) * d * i * 1.1, 2, 1, "#e8f8ff");
    }
    c.globalAlpha = 1;
    // the boat from above, turned pixel by pixel so that it stays one
    const cos = Math.cos(s.a),
      sin = Math.sin(s.a);
    for (let y = -16; y <= 16; y++) for (let x = -16; x <= 16; x++) {
      const u = x * cos + y * sin,
        v = -x * sin + y * cos,
        wide = u > 0 ? 5.6 * Math.sqrt(Math.max(0, 1 - (u / 14) ** 2)) : u > -11 ? 5.2 : 0;
      if (Math.abs(v) > wide + 0.9 || u > 14.4 || u < -11.6) continue;
      const rim = Math.abs(v) > wide - 1 || u < -10.2 || u > 12.4,
        bank = (u > -7 && u < -4) || (u > 3 && u < 6);
      r(c, 44 + x, s.y + y, 1, 1, Math.abs(v) > wide || u > 13.6 || u < -11 ? "#120a24" : rim ? "#fff2d0" : bank ? "#c98a5a" : "#7a4430");
    }
    // whoever rows, and whoever only looks
    pul(c, 44 - cos * 1, s.y - sin * 1, 3.2, "#120a24");
    pul(c, 44 - cos * 1, s.y - sin * 1, 2.3, "#ff4fa3");
    pul(c, 44 - cos * 1.6, s.y - sin * 1.6, 1.4, sac);
    for (const k of [0, 1] as const) {
      const d = k === 0 ? -1 : 1, // the left hand is towards the top while the bow points right
        since = Math.min(1, (s.t - s.cek[k]) / 0.36),
        swing = since < 1 ? 0.75 - since * 1.5 : -0.2,
        ox = 44 + -sin * d * 5,
        oy = s.y + cos * d * 5,
        a = s.a + d * (Math.PI / 2) - d * swing,
        ex = ox + Math.cos(a) * 14,
        ey = oy + Math.sin(a) * 14;
      uzuv(c, ox, oy, ex, ey, 3, "#120a24");
      uzuv(c, ox, oy, ex, ey, 1, "#ffe0a8");
      r(c, ex - 2, ey - 1, 5, 3, "#120a24");
      r(c, ex - 1, ey, 3, 1, "#ffe0a8");
      if (since < 1 && !still) halkaSu(c, ex, ey, 2 + since * 5);
    }
    // how many it has been through
    for (let i = 0; i < KUREK.kapi; i++) {
      r(c, 5 + i * 8, 5, 7, 7, "#120a24");
      r(c, 6 + i * 8, 6, 5, 5, s.kapi[i][2] > 0 ? TEN.yesil : s.kapi[i][2] < 0 ? "#5a5e80" : "#fff2d0");
    }
  },
  yaz: () => undefined,
  say: (s: Kurek) => {
    const i = s.kapi.findIndex((q) => !q[2]),
      q = s.kapi[i];
    return !q ? "Bitti; sandal kendi kendine kayıyor." : i && s.kapi[i - 1][2] < 0 && s.x - s.kapi[i - 1][0] < 26 ? "Dışından geçtin. Sırada bir tane daha var." : q[1] - s.y > 12 ? "Burun aşağı: sol kürek." : s.y - q[1] > 12 ? "Burun yukarı: sağ kürek." : "Böyle iyi.";
  },
};
const halkaSu = (c: Ctx, x: number, y: number, rad: number): void => {
  c.fillStyle = "#d8f4ff";
  for (let i = 0; i < 12; i++) c.fillRect(Math.round(x + Math.cos(i * 0.524) * rad), Math.round(y + Math.sin(i * 0.524) * rad * 0.7), 1, 1);
};

// ---- the glass of a machine ---------------------------------------------------------------------------------------------------------------------------------------
const cam_ = (c: Ctx, h: number): void => {
  c.globalAlpha = 0.13;
  for (let y = 0; y < h; y += 2) r(c, 0, y, 168, 1, "#000010");
  c.globalAlpha = 0.09;
  for (let i = 0; i < 22; i++) r(c, 10 + i, 4 + i, 26 - i, 1, "#ffffff");
  c.globalAlpha = 1;
};
export const vapurRessam: Ressam = {
  arka: (g) => {
    // the strait at night: two shores with their windows lit, and black water between them
    for (let x = 0; x < 168; x++) g.r(x, 0, 1, 108, blend(hex("#0b1645"), hex("#1679a1"), (Math.abs(84 - x) / 84) ** 3));
    for (let i = 0; i < 90; i++) g.r(Math.floor(hash(i, 3) * 160), Math.floor(hash(i, 5) * 106), 2 + Math.floor(hash(i, 7) * 8), 1, hex("#1b356a"));
    for (const d of [1, -1]) {
      const edge = (u: number, width: number) => d > 0 ? u : 168 - u - width;
      g.r(edge(0, 11), 0, 11, 108, hex("#241849")).r(edge(9, 1), 0, 1, 108, hex("#837ec3"));
      for (let y = 0; y < 108; y += 18) {
        const ink = hex((d === 1 ? y : y + 18) % 36 ? "#ff9977" : "#61f3ff");
        g.r(edge(0, 8), y + 1, 8, 14, hex("#463679")).r(edge(1, 2), y + 1, 2, 14, hex("#7053a3"));
        for (let j = 3; j < 14; j += 4) g.r(edge(5, 2), y + j, 2, 2, hash(y, j, d) < 0.35 ? hex("#211536") : hex("#ffd98a"));
        g.r(edge(9, 7), y + 10, 7, 4, hex("#211536")).r(edge(10, 5), y + 10, 5, 2, hex("#98658d")).r(edge(13, 2), y + 10, 2, 1, ink);
        for (let i = 0; i < 9; i++) {
          const w = 1 + Math.floor(hash(i, y) * 6), x = 12 + Math.floor(hash(y, i) * 8) + i;
          g.r(edge(x, w), y + 1 + i * 2, w, 1, blend(hex("#192862"), ink, 0.12 + hash(i, y, d) * 0.44));
        }
      }
    }
  },
  ciz: (c, s: Vapur, still) => {
    const t = still ? 0 : s.t,
      flow = (t * akis(s)) % 24;
    for (let i = 0; i < 12; i++) r(c, 18 + ((i * 53) % 128), ((i * 31 + flow * 1) % 108), 9, 1, "#1c3a8a");
    for (const [at, x, k, how] of s.gelen) {
      if (how === 1 || how === 2 || s.t < at) continue;
      const y = asagi(s, at),
        [w, h] = GELEN[k],
        x0 = x - w / 2,
        y0 = y - h / 2;
      if (k === 0) {
        // a tanker, bow down
        r(c, x0 + 3, y0 - 1, w - 6, h + 2, "#050818");
        r(c, x0, y0 + 3, w, h - 12, "#050818");
        r(c, x0 + 1, y0 + 3, w - 2, h - 12, "#8a2a3a");
        r(c, x0 + 4, y0 + h - 10, w - 8, 8, "#8a2a3a");
        r(c, x0 + 3, y0 + 6, w - 6, h - 18, "#c05a4a");
        for (let i = 0; i < 3; i++) r(c, x0 + 5, y0 + 16 + i * 7, w - 10, 4, "#7a2434");
        r(c, x0 + 4, y0 + 1, w - 8, 10, "#050818");
        r(c, x0 + 5, y0 + 2, w - 10, 8, "#fff2d0");
        for (let i = 0; i < 4; i++) r(c, x0 + 6 + i * 3, y0 + 7, 2, 2, "#4a3a92");
        r(c, x - 1, y0 + h - 4, 2, 2, "#ff5c7a");
      } else if (k === 1) {
        r(c, x0, y0, w, h, "#050818");
        r(c, x0 + 1, y0 + 1, w - 2, h - 2, "#5a5e80");
        for (let i = 0; i < 3; i++) {
          r(c, x0 + 3 + i * 9, y0 + 4, 7, 10, "#050818");
          r(c, x0 + 4 + i * 9, y0 + 5, 5, 8, ["#c98a5a", "#4fae8a", "#d8a040"][i]);
        }
      } else if (k === 3) {
        pul(c, x, y, 4, "#050818");
        pul(c, x, y, 3, "#ff5a3a");
        r(c, x - 3, y, 7, 1, "#ffffff");
      } else if (k === 4) {
        pul(c, x, y, 4.2, "#050818");
        pul(c, x, y, 3.2, "#e0a040");
        pul(c, x, y, 1.2, "#0c1a4a");
        r(c, x - 2, y - 3, 2, 1, "#fff2c0");
      } else {
        // somebody who has missed it, and waves
        const up = Math.floor(t * 5 + x) % 2;
        r(c, x - 6, y, 13, 5, "#050818");
        r(c, x - 5, y + 1, 11, 3, "#c98a5a");
        r(c, x - 2, y - 6, 5, 7, "#050818");
        r(c, x - 1, y - 2, 3, 3, ["#ff4fa3", "#4fe3e0", "#ffd23f", "#7dffb0"][Math.floor(x) % 4]);
        r(c, x - 1, y - 5, 3, 3, "#ffd9b8");
        r(c, x + 3, y - 5 - up * 3, 1, 5, "#ffd9b8");
      }
    }
    // the ferry itself, from above: white, two rows of benches, a yellow funnel
    const hit = s.t - s.vurdu < 1.4,
      { y } = VAPUR,
      x = s.x,
      tilt = Math.max(-2, Math.min(2, Math.round(s.v / 40)));
    // The bow stays visible on impact. The rubbing strip turns coral until steering recovers.
    {
      for (const side of [-1, 1]) for (let j = 0; j < 8; j++) {
        const dx = 9 + Math.floor(j / 2) + Math.round(Math.sin(t * 4 + j));
        r(c, x + side * dx - 1, y + j * 2 - 3, 3, 2, j < 3 ? "#addcef" : "#3d8dc8");
      }
      r(c, x - 5 + tilt, y - 11, 11, 5, "#050818");
      r(c, x - 3 + tilt, y - 13, 7, 4, "#050818");
      r(c, x - 8, y - 9, 17, 21, "#050818");
      r(c, x - 2 + tilt, y - 12, 5, 5, "#ffffff");
      r(c, x - 4 + tilt, y - 10, 9, 4, "#ffffff");
      r(c, x - 7, y - 8, 15, 19, hit ? "#ff7357" : "#eef7ff");
      r(c, x - 5 + tilt, y - 8, 11, 3, "#254373");
      for (const u of [-4, -1, 2]) r(c, x + u + tilt, y - 8, 2, 1, "#68e3f3");
      r(c, x - 7, y - 6, 1, 3, "#fa315a");
      r(c, x + 7, y - 6, 1, 3, "#17c785");
      for (let i = 0; i < 4; i++) {
        r(c, x - 5, y - 4 + i * 4, 3, 2, "#884530");
        r(c, x + 3, y - 4 + i * 4, 3, 2, "#884530");
      }
      r(c, x - 2, y - 1, 5, 6, "#050818");
      r(c, x - 1, y, 3, 4, "#ffc93f");
      r(c, x - 1, y, 3, 1, "#ff5a3a");
      for (let i = 0; i < 4 && !still; i++) {
        const u = (s.t * 1.6 + i / 4) % 1;
        c.globalAlpha = 0.5 * (1 - u);
        pul(c, x + Math.sin(i * 2 + s.t) * 2, y + 4 + u * 14, 1.5 + u * 2, "#c8c0e8");
      }
      c.globalAlpha = 1;
      for (let i = 0; i < 3; i++) r(c, x - 6 + i * 5, y + 13 + ((Math.floor(t * 8) + i) % 2), 3, 1, "#a8d8ff");
    }
    for (let i = 0; i < VAPUR.can; i++) {
      r(c, 14 + i * 9, 4, 8, 7, "#050818");
      r(c, 15 + i * 9, 5, 6, 3, i < s.can ? "#ff4fa3" : "#3a3260");
      r(c, 16 + i * 9, 8, 4, 2, i < s.can ? "#ff4fa3" : "#3a3260");
    }
    cam_(c, 108);
  },
  yaz: (c, s: Vapur, k, px) => {
    label(c, `${s.yolcu}`, 140 * k, 11 * k, px * 1.35, TEN.sari);
    if (s.seri >= 5 && s.t - s.aldi < 0.5) label(c, `${s.seri} kişi üst üste`, 52 * k, 26 * k, px, TEN.yesil);
  },
  say: (s: Vapur) => (s.can <= 0 ? "Motor sustu. Yolcular alkışladı, nedense." : s.t - s.vurdu < 1.2 ? "Bir gürültü, bir sarsıntı, bir özür." : `Yolcu ${s.yolcu} · ${Math.max(0, Math.ceil(VAPUR.sure - s.t))} sn`),
};
export const tirtilRessam: Ressam = {
  arka: (g) => {
    g.r(0, 0, 168, 96, hex("#100a30"));
    for (let y = 0; y < TIRTIL.boy; y++) for (let x = 0; x < TIRTIL.en; x++) {
      if ((x + y) % 2) g.r(x * 8, y * 8, 8, 8, hex("#150e3c"));
      g.p(x * 8 + 4, y * 8 + 4, hex("#2a2060"));
    }
  },
  ciz: (c, s: Tirtil, still) => {
    const t = still ? 0 : s.t,
      [lx, ly] = yeri(s.lamba),
      px = lx * 8 + 4,
      py = ly * 8 + 4;
    // the lamp, and as much of the dark as it lights
    for (const [rad, a] of [[17, 0.1], [12, 0.13], [7, 0.2]] as const) {
      c.globalAlpha = a * (0.85 + Math.sin(t * 5) * 0.15);
      pul(c, px, py, rad, "#ffd98a");
    }
    c.globalAlpha = 1;
    r(c, px - 3, py - 3, 7, 6, "#050818");
    r(c, px - 2, py - 2, 5, 4, "#ffe08a");
    r(c, px - 1, py - 1, 2, 2, "#ffffff");
    r(c, px - 1, py + 3, 3, 2, "#8a7ac0");
    // from the tail on, so that the head lies on top
    const n = s.boy.length;
    for (let i = n - 1; i >= 0; i--) {
      const [x, y] = yeri(s.boy[i]),
        cx = x * 8 + 4,
        cy = y * 8 + 4 + (still ? 0 : Math.round(Math.sin(t * 9 - i * 0.9) * 0.6)),
        glow = s.t - s.yedi < 0.6 && Math.abs((s.t - s.yedi) * 22 - i) < 1.6;
      pul(c, cx, cy, i ? 4 : 4.6, "#050818");
      pul(c, cx, cy, i ? 3 : 3.7, s.oldu ? "#8a8aa0" : glow ? "#fff6b0" : i % 2 ? "#3fd08a" : "#7dffb0");
      if (i % 3 === 1 && i) r(c, cx - 1, cy - 1, 2, 2, glow ? "#ffffff" : "#2a9a6a");
    }
    const [hx, hy] = yeri(s.boy[0]),
      cx = hx * 8 + 4,
      cy = hy * 8 + 4,
      [dx, dy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][s.yon];
    for (const d of [-1, 1]) {
      r(c, cx + dx * 2 + dy * d * 2, cy + dy * 2 + dx * d * 2, 1, 1, "#050818");
      r(c, cx + dx * 5 + dy * d * 2, cy + dy * 5 + dx * d * 2, 1, 1, "#ffd23f");
      r(c, cx + dx * 4 + dy * d * 1, cy + dy * 4 + dx * d * 1, 1, 1, "#7dffb0");
    }
    cam_(c, 96);
  },
  yaz: (c, s: Tirtil, k, px) => {
    label(c, `${s.n}`, 150 * k, 11 * k, px * 1.35, TEN.sari);
    if (s.oldu) label(c, "Kendini ısırdı.", 48 * k, 50 * k, px * 1.3, "#ffffff");
  },
  say: (s: Tirtil) => (s.oldu ? "Gece uzundu; tırtıl daha da uzun." : `Lamba ${s.n} · ${Math.max(0, Math.ceil(TIRTIL.sure - s.t))} sn`),
};
export const MAKINE = { koyu: dk(hex("#2a1f63"), 1), acik: lt(hex("#2a1f63"), 1) };
