// The painters of the three games out in the open (sim/play/el7.ts): a carpet with a mill on it, a wing over a lake (or four small rotors in a hall), a sail in a
// gulf seen from above. What goes on is decided there; this only shows it, on the grid of the street. It comes after the first screen (core/late.ts).
import { hash } from "../../core/rng.ts";
import { blend, dk, hex, lt } from "../../render/pix.ts";
import { GOLF, KANAT, YELKEN, cember, cekis, esinti, kapali, ruzgar, saha, type Golf, type Kanat, type Yelken } from "../../sim/play/el7.ts";
import { pul } from "./el3.ts";
import { TEN, label, r, uzuv, type Ressam } from "./ressam.ts";

const KOYU = "#120a24";
let sac = "#4a2a1a", ust = "#ff4fa3", dron = false;
const SAC = ["#2a1c1a", "#4a2a1a", "#7a4a24", "#d8a848", "#8a2f1a", "#8a8a96", "#e8e4ee", "#5a2f7a"];
const biri: Ressam["kur"] = (w, o) => {
  sac = SAC[w.player.look.hair] ?? SAC[0];
  ust = ["#ff4fa3", "#4fe3e0", "#ffd23f", "#7dffb0"][w.player.look.top % 4];
  dron = o.ad === "Drone";
};

// ---- a carpet ------------------------------------------------------------------------------------------------------------------------------------------------
export const golfRessam: Ressam = {
  kur: biri,
  arka: (g) => {
    const { x0, y0, x1, y1 } = GOLF, hali = hex("#2fae6a"), tugla = hex("#d0603a");
    g.r(0, 0, 168, 98, hex("#2a4a3a"));
    for (let i = 0; i < 130; i++) g.r(Math.floor(hash(i, 3) * 168), Math.floor(hash(i, 5) * 98), 1, 2, hex(i % 3 ? "#356048" : "#4a8a5a"));
    for (const [x, y] of [[3, 3], [162, 5], [4, 91], [161, 92], [84, 3]]) g.e(x, y, 3, 2.4, hex("#3f8a4a")).p(x, y - 1, hex("#ff8fc0")).p(x + 1, y, hex("#ffd23f"));
    g.r(x0 - 5, y0 - 5, x1 - x0 + 11, y1 - y0 + 11, hex(KOYU)).r(x0 - 4, y0 - 4, x1 - x0 + 9, y1 - y0 + 9, tugla);
    for (let x = x0 - 4; x < x1 + 5; x += 7) for (const y of [y0 - 4, y1 + 1]) g.r(x, y, 1, 4, dk(tugla, 1)).r(x, y, 6, 1, lt(tugla, 1.2));
    for (let y = y0; y < y1; y += 7) for (const x of [x0 - 4, x1 + 1]) g.r(x, y, 4, 1, dk(tugla, 1));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = hash(x, y, 9);
      g.p(x, y, blend(Math.floor((x - x0) / 15) % 2 ? hali : lt(hali, 0.35), dk(hali, 0.8), (y - y0 < 3 ? 0.5 : 0) + (k < 0.1 ? 0.22 : 0)));
    }
  },
  ciz: (c, s: Golf, still) => {
    const tur = Math.min(GOLF.tur - 1, s.tur), a = saha(s, tur), [hx, hy] = a.delik, t = still ? 0 : s.t;
    pul(c, hx, hy, GOLF.delik + 1, "#1d7a48");
    pul(c, hx, hy + 0.5, GOLF.delik - 0.4, "#0a0616");
    for (const [x0, y0, x1, y1] of a.duvar) {
      r(c, x0 + 1, y0 + 2, x1 - x0 + 1, y1 - y0, "rgba(6,20,24,.35)");
      r(c, x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2, KOYU);
      r(c, x0, y0, x1 - x0, y1 - y0, "#d0603a");
      r(c, x0, y0, x1 - x0, 2, "#ffa070");
      for (let y = y0 + 5; y < y1; y += 5) r(c, x0, y, x1 - x0, 1, "#9a3f2a");
    }
    pul(c, a.bas[0], a.bas[1], 3.4, "#1d7a48");
    // the ball, and where it would go
    if (s.tur < GOLF.tur) {
      if (!s.yuruyor) {
        const dx = Math.cos(s.aci), dy = Math.sin(s.aci), yol = 26 + s.el * 5;
        c.fillStyle = "#eafff4";
        for (let i = 6; i < yol; i += 4) c.fillRect(Math.round(s.x + dx * i), Math.round(s.y + dy * i), i % 8 < 4 ? 2 : 1, 1);
        const geri = 5 + s.guc * 15;
        uzuv(c, s.x - dx * geri - dy * 4, s.y - dy * geri + dx * 4, s.x - dx * geri + dy * 4, s.y - dy * geri - dx * 4, 4, KOYU);
        uzuv(c, s.x - dx * geri - dy * 3, s.y - dy * geri + dx * 3, s.x - dx * geri + dy * 3, s.y - dy * geri - dx * 3, 2, "#d8dcec");
        uzuv(c, s.x - dx * (geri + 2), s.y - dy * (geri + 2), s.x - dx * (geri + 30), s.y - dy * (geri + 30), 3, KOYU);
        uzuv(c, s.x - dx * (geri + 2), s.y - dy * (geri + 2), s.x - dx * (geri + 29), s.y - dy * (geri + 29), 1, ust);
      }
      pul(c, s.x + 1, s.y + 1.4, GOLF.r, "rgba(6,20,24,.5)");
      pul(c, s.x, s.y, GOLF.r + 0.9, KOYU);
      pul(c, s.x, s.y, GOLF.r, "#ffffff");
    }
    // the mill: a house over the opening, and four sails that go round
    if (a.kapi) {
      const [x0, y0, x1, y1] = a.kapi, mx = (x0 + x1) / 2, shut = kapali(s, s.t);
      if (shut) {
        r(c, x0 - 1, y0, 4, y1 - y0, KOYU);
        r(c, x0, y0 + 1, 2, y1 - y0 - 2, TEN.pembe);
      }
      r(c, x0 + 2, y0 - 13, x1 - x0 - 4, 13, KOYU);
      r(c, x0 + 3, y0 - 12, x1 - x0 - 6, 12, "#fff2d0");
      r(c, x0 + 2, y0 - 16, x1 - x0 - 4, 4, "#5a3fd0");
      const d = (t * 0.63) % (Math.PI / 2);
      for (let k = 0; k < 4; k++) {
        const u = d + (k * Math.PI) / 2;
        uzuv(c, mx, y0 - 8, mx + Math.cos(u) * 15, y0 - 8 + Math.sin(u) * 15, 3, KOYU);
        uzuv(c, mx, y0 - 8, mx + Math.cos(u) * 14, y0 - 8 + Math.sin(u) * 14, 1, shut ? "#ff8a9a" : TEN.sari);
      }
      pul(c, mx, y0 - 8, 2, KOYU);
    }
    // the flag; it is lifted out when somebody comes near
    if (Math.hypot(s.x - hx, s.y - hy) > 13) {
      r(c, hx, hy - 17, 1, 17, "#ffffff");
      const dal = Math.sin(t * 5) > 0 ? 1 : 0;
      r(c, hx + 1, hy - 17, 9, 5, KOYU);
      r(c, hx + 1, hy - 16 + dal, 7, 3, TEN.pembe);
    }
    if (s.t - s.girdi < 0.9) for (let i = 0; i < 9; i++) r(c, hx + Math.cos(i * 0.7) * (s.t - s.girdi) * 22, hy + Math.sin(i * 0.7) * (s.t - s.girdi) * 16, 2, 2, [TEN.sari, TEN.pembe, TEN.mavi][i % 3]);
    r(c, 58, 90, 52, 6, KOYU);
    r(c, 59, 91, 50, 4, "#2a2350");
    r(c, 59, 91, 50 * s.guc, 4, s.guc > 0.8 ? TEN.pembe : s.guc > 0.45 ? TEN.sari : TEN.yesil);
  },
  yaz: (c, s: Golf, k, px) => {
    label(c, `${Math.min(GOLF.tur, s.tur + 1)}. delik`, 12 * k, 11 * k, px, TEN.krem);
    label(c, `vuruş ${s.vurus}/${GOLF.vurus}`, 120 * k, 11 * k, px, TEN.sari);
    if (s.t - s.girdi < 0.9) label(c, ["", "Tek vuruş!", "Girdi!", "Girdi.", "Sonunda."][Math.round(s.puan.at(-1) === 1 ? 1 : s.puan.at(-1) === 0.86 ? 2 : s.puan.at(-1) === 0.62 ? 3 : 4)], 62 * k, 46 * k, px * 1.4, "#ffffff");
  },
  say: (s: Golf) => (s.yuruyor ? "Yuvarlanıyor…" : s.gerili ? "Bırakınca vurur." : s.tur === 2 && s.zor >= 2 ? "Değirmen açılınca." : s.vurus ? "Bir daha bak." : "Bayrağa bak, gücünü ayarla."),
};

// ---- a wing ---------------------------------------------------------------------------------------------------------------------------------------------------
export const kanatRessam: Ressam = {
  kur: biri,
  arka: (g) => {
    if (dron) {
      g.r(0, 0, 168, 98, hex("#1c1638"));
      for (let x = 0; x < 168; x += 24) g.r(x, 0, 2, 98, hex("#2a2350")).r(x, 6, 24, 1, hex("#3a2f6a"));
      for (let i = 0; i < 40; i++) g.p(Math.floor(hash(i, 3) * 168), 70 + Math.floor(hash(i, 5) * 14), hex(i % 2 ? "#6a4fb0" : "#4a3a80"));
      return;
    }
    for (let y = 0; y < 98; y++) g.r(0, y, 168, 1, blend(hex("#4aa8e8"), hex("#ffe0b0"), Math.min(1, y / 90)));
    for (const [x, y] of [[4, 11], [80, 25], [148, 40]]) {
      g.e(x + 11, y, 10, 3, hex("#e8f2fc")).e(x + 18, y - 2, 7, 4, hex("#fcf6e8")).e(x + 25, y, 8, 3, hex("#fcf6e8"));
      g.r(x, y + 1, 35, 2, hex("#d6e8f7")).r(x + 8, y + 4, 20, 1, hex("#c5deef"));
    }
    g.e(136, 18, 8, 8, hex("#fff2a0")).e(136, 18, 6, 6, hex("#ffffff"));
    // A distant ridge and the lake remain behind the moving shore.
    for (let x = 0; x < 168; x += 2) {
      const y = 58 - Math.round(Math.sin(x * 0.031) * 8 + Math.sin(x * 0.083) * 3);
      g.r(x, y, 2, 74 - y, hex("#8a9ad0")).r(x, y + 4, 2, 70 - y, hex("#778dc0"));
    }
    g.r(0, 70, 168, 20, hex("#267d9d")).r(0, 72, 168, 11, hex("#49add1"));
    for (let i = 0; i < 24; i++) g.r((i * 37) % 166, 71 + (i * 5) % 15, 3 + i % 6, 1, hex("#8bdcea"));
    for (let j = 0; j < 5; j++) g.r(130 - j, 71 + j * 3, 9 + j * 2, 1, hex("#fff1b4"));
  },
  ciz: (c, s: Kanat, still) => {
    const cam = s.x - 42, t = still ? 0 : s.t, R = cember(s);
    if (!dron) {
      const far = still ? 0 : cam * 0.22;
      for (let x = 0; x < 168; x += 2) {
        const y = Math.round(65 - Math.sin((x + far) * 0.064) * 4);
        r(c, x, y, 2, 70 - y, "#509078");
      }
      for (let x = -(far % 74); x < 168; x += 74) {
        for (const u of [0, 4, 33, 62]) r(c, x + u, 61 + u % 5, 2, 9 - u % 5, "#346465");
        for (const u of [9, 16, 25]) {
          const y = 66 - u % 4;
          r(c, x + u, y, 6, 70 - y, "#ffe3ad");
          r(c, x + u - 1, y - 2, 8, 2, "#b65743");
          r(c, x + u + 2, y + 1, 2, 2, "#546684");
        }
      }
      r(c, 0, 87, 168, 11, "#3f7a4a");
      for (let x = -((still ? 0 : cam) % 13); x < 168; x += 13) r(c, x, 86, 7, 2, "#6ab080");
      const w = esinti(s);
      c.globalAlpha = 0.5;
      for (let i = 0; i < 7; i++) r(c, (((hash(i, 3) * 190 - t * 46) % 190) + 190) % 190 - 12, 14 + hash(i, 5) * 60 + w * 0.3, 9, 1, "#ffffff");
      c.globalAlpha = 1;
    } else {
      r(c, 0, 88, 168, 10, "#0f0a24");
      for (let x = -(cam % 20); x < 168; x += 20) r(c, x, 90, 12, 1, "#4a3a80");
      for (let x = -((cam * 0.4) % 46); x < 168; x += 46) for (let i = 0; i < 4; i++) pul(c, x + i * 9, 80 + (i % 2) * 2, 3.4, ["#3a2f6a", "#4a3a80"][i % 2]);
    }
    // the rings: birds going round where the air rises, or gates with lamps on them
    const next = s.halka.findIndex((q) => !q[2]);
    s.halka.forEach(([hx, hy, how], i) => {
      const x = hx - cam;
      if (x < -20 || x > 188) return;
      const ink = how > 0 ? TEN.yesil : how < 0 ? "#8a8aa0" : i === next ? TEN.sari : "#ffffff";
      if (dron) {
        for (const d of [-1, 1]) {
          r(c, x - 2, hy + d * R - 1, 6, 3, KOYU);
          r(c, x - 1, hy + d * R, 4, 1, ink);
        }
        r(c, x - 2, hy - R, 1, R * 2, KOYU);
        r(c, x - 1, hy - R, 2, R * 2, ink);
        for (let y = -R + 3; y < R; y += 6) r(c, x - 1, hy + y, 2, 2, how ? ink : TEN.mavi);
        r(c, x, hy + R, 1, 88 - hy - R, "#4a3a80");
        return;
      }
      for (let k = 0; k < 14; k++) {
        const u = (k / 14) * Math.PI * 2;
        if (k % 2) r(c, x + Math.cos(u) * 5, hy + Math.sin(u) * R, 2, 2, ink);
      }
      for (let k = 0; k < 3; k++) {
        const u = t * 1.3 + k * 2.1 + i, bx = x + Math.cos(u) * 9, by = hy + Math.sin(u) * (R - 4), kn = Math.sin(t * 8 + k) > 0 ? 0 : 1;
        r(c, bx - 2, by - kn, 2, 1, "#2a2440");
        r(c, bx + 1, by - kn, 2, 1, "#2a2440");
        r(c, bx, by, 1, 1, "#2a2440");
      }
    });
    const x = 42, y = Math.round(s.y), yat = Math.max(-2, Math.min(2, Math.round(s.v / 16)));
    if (dron) {
      r(c, x - 8, y - 3, 17, 7, KOYU);
      r(c, x - 7, y - 2 + (yat > 0 ? 1 : 0), 5, 3, "#c8cce0");
      r(c, x + 3, y - 2 - (yat > 0 ? 1 : 0), 5, 3, "#c8cce0");
      r(c, x - 3, y - 2, 7, 5, ust);
      r(c, x + 2, y, 2, 2, "#ffffff");
      const p = 6 + Math.round(Math.sin(t * 9));
      r(c, x - 5 - p / 2, y - 5, p, 1, "#e8f8ff");
      r(c, x + 6 - p / 2, y - 5, p, 1, "#e8f8ff");
    } else {
      // the wing leans the way it goes; whoever hangs under it does not
      for (let i = -13; i <= 13; i++) {
        const up = y - 17 + Math.round((i * i) / 34) + Math.round((i * yat) / 9);
        r(c, x + i, up - 1, 1, 6, KOYU);
        r(c, x + i, up, 1, 4, Math.floor((i + 13) / 5) % 2 ? "#ffffff" : ust);
      }
      for (const i of [-12, -5, 5, 12]) uzuv(c, x + i, y - 13 + Math.round((i * i) / 34), x + Math.sign(i) * 2, y - 2, 1, "rgba(18,10,36,.6)");
      r(c, x - 3, y - 3, 7, 11, KOYU);
      r(c, x - 1, y - 2, 4, 3, "#f2bd92");
      r(c, x - 2, y - 3, 5, 2, sac);
      r(c, x - 2, y + 1, 5, 4, "#4fe3e0");
      r(c, x - 1, y + 5, 5, 2, "#2a3a6a");
    }
    if (!still && s.t - s.son < 0.5) pul(c, x, y + (s.y > 48 ? 9 : -9), 5 + (s.t - s.son) * 8, "rgba(255,255,255,.5)");
  },
  yaz: (c, s: Kanat, k, px) => {
    label(c, `${s.halka.filter((q) => q[2] === 1).length}/${KANAT.halka}`, 146 * k, 13 * k, px, TEN.sari);
  },
  say: (s: Kanat) => (s.t - s.son < 0.8 ? (s.y > 48 ? "Yere değdin." : "Tavana değdin.") : s.t < 2 ? "Basılı tut: yukarı. Bırak: aşağı." : s.halka.filter((q) => q[2]).at(-1)?.[2] === -1 ? "Kaçtı, sıradakine bak." : "Güzel gidiyor."),
};

// ---- a sail ------------------------------------------------------------------------------------------------------------------------------------------------------
export const yelkenRessam: Ressam = {
  kur: biri,
  arka: (g) => {
    for (let y = 0; y < 100; y++) g.r(0, y, 168, 1, blend(hex("#2f93d8"), hex("#1a5ea8"), Math.abs(y - 44) / 70));
    // the shore along the foot of it, and the school's own pontoon
    for (let x = 0; x < 168; x++) g.r(x, 95 - Math.floor(Math.sin(x * 0.07) * 1.6), 1, 6, hex("#e8c890")).p(x, 94 - Math.floor(Math.sin(x * 0.07) * 1.6), hex("#fff2d0"));
    g.r(78, 88, 13, 12, hex(KOYU)).r(79, 89, 11, 11, hex("#c98a5a"));
    for (let y = 91; y < 100; y += 3) g.r(79, y, 11, 1, hex("#8a5a3a"));
  },
  ciz: (c, s: Yelken, still) => {
    const t = still ? 0 : s.t, w = ruzgar(s), wx = -Math.cos(w), wy = -Math.sin(w);
    // the wind can be seen on the water
    for (let i = 0; i < 40; i++) {
      const x = (((hash(i, 3) * 168 + wx * t * 13) % 168) + 168) % 168, y = (((hash(i, 5) * 92 + wy * t * 13) % 92) + 92) % 92;
      r(c, x, y, i % 3 ? 5 : 8, 1, i % 4 ? "#5ab4f0" : "#a8e0ff");
    }
    s.samandira.forEach(([x, y], i) => {
      const by = y + Math.sin(t * 2 + i) * 0.7, on = i === s.n;
      if (on) for (let k = 0; k < 12; k++) if ((k + Math.floor(t * 5)) % 3) r(c, x + Math.cos(k * 0.524) * YELKEN.yakin, by + Math.sin(k * 0.524) * YELKEN.yakin, 1, 1, TEN.sari);
      pul(c, x, by, 4, KOYU);
      pul(c, x, by, 3, i < s.n ? "#3fd08a" : on ? "#ff5a3a" : "#d8a0a0");
      r(c, x - 2, by - 1, 5, 1, "#ffffff");
    });
    const cos = Math.cos(s.a), sin = Math.sin(s.a), d = Math.atan2(Math.sin(s.a - w), Math.cos(s.a - w)), dolu = cekis(d);
    for (let i = 1; i < 7; i++) {
      c.globalAlpha = Math.max(0, 0.6 - i * 0.09) * Math.min(1, s.v / 12);
      for (const q of [-1, 1]) r(c, s.x - cos * (8 + i * 3) - sin * q * i, s.y - sin * (8 + i * 3) + cos * q * i, 2, 1, "#e8f8ff");
    }
    c.globalAlpha = 1;
    for (let y = -13; y <= 13; y++) for (let x = -13; x <= 13; x++) {
      const u = x * cos + y * sin, v = -x * sin + y * cos, wide = u > 0 ? 4.4 * Math.sqrt(Math.max(0, 1 - (u / 11) ** 2)) : u > -8.5 ? 4 : 0;
      if (Math.abs(v) > wide + 0.9 || u > 11.4 || u < -9) continue;
      r(c, s.x + x, s.y + y, 1, 1, Math.abs(v) > wide || u > 10.8 || u < -8.4 ? KOYU : Math.abs(v) > wide - 1 ? "#ffffff" : "#c98a5a");
    }
    pul(c, s.x - cos * 4, s.y - sin * 4, 2.6, KOYU);
    pul(c, s.x - cos * 4, s.y - sin * 4, 1.8, sac);
    // the sail swings out to the side the wind goes to; in the eye of it, it only flaps
    const yan = d > 0 ? 1 : -1, ac = dolu ? yan * (0.28 + Math.max(0, Math.abs(d) - 0.7) * 0.55) : Math.sin(t * 17) * 0.3, mx = s.x + cos * 4, my = s.y + sin * 4, bx = -Math.cos(s.a + ac), by = -Math.sin(s.a + ac);
    for (let i = 0; i <= 13; i++) {
      const bel = dolu ? Math.sin((i / 13) * Math.PI) * 2.6 * yan : Math.sin(i + t * 20);
      r(c, mx + bx * i + by * bel - 1, my + by * i - bx * bel - 1, 3, 3, KOYU);
    }
    for (let i = 0; i <= 13; i++) {
      const bel = dolu ? Math.sin((i / 13) * Math.PI) * 2.6 * yan : Math.sin(i + t * 20);
      r(c, mx + bx * i + by * bel, my + by * i - bx * bel, 2, 1, i % 5 === 2 ? ust : "#ffffff");
    }
    // where it comes from
    r(c, 2, 2, 21, 21, KOYU);
    r(c, 3, 3, 19, 19, "#1a2a5a");
    uzuv(c, 12 - wx * 7, 12 - wy * 7, 12 + wx * 6, 12 + wy * 6, 1, TEN.mavi);
    for (const q of [-1, 1]) uzuv(c, 12 + wx * 6, 12 + wy * 6, 12 + wx * 2 - wy * 4 * q, 12 + wy * 2 + wx * 4 * q, 1, TEN.mavi);
  },
  yaz: (c, s: Yelken, k, px) => {
    label(c, "rüzgâr", 25 * k, 15 * k, px * 0.86, TEN.krem);
    label(c, `${s.n}/${YELKEN.samandira}`, 146 * k, 13 * k, px, TEN.sari);
  },
  say: (s: Yelken) => (!cekis(Math.atan2(Math.sin(s.a - ruzgar(s)), Math.cos(s.a - ruzgar(s)))) ? "Yelken pırpır ediyor: rüzgârın gözündesin, dümen kır." : s.t - s.son < 1.2 ? "Bu tamam, sıradaki yanıyor." : "Yelken dolu."),
};
