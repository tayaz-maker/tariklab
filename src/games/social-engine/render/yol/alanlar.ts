// The view through the glass, then the hall on our side of it. Leave a clear bay
// in the middle for the name on the plane, even in the narrowest portrait view.
import { type Ctx, type Ink, type Sahne, Pix, isik, isilti, kelepce, mod, pic, saatinde } from "./kit.ts";

const yuvarla = Math.round;
const boy = (h: number, oran: number, az: number, cok: number): number => kelepce(yuvarla(h * oran), az, cok);

// The hills behind the field, seen past the hangars. At Esenboğa, long, pale
// strips of stubble follow the contours down to the edge of the apron.
function tepeler(g: Pix, kod: string): void {
  const { h, w } = g, ova = kod === "ESB", ege = kod === "ADB", pendik = kod === "SAW";
  const dag = ova ? boy(h, 0.43, 39, 67) : boy(h, 0.36, 28, 59);
  for (let x = 0; x < w; x++) {
    const a = x - w / 2, y = h - dag + yuvarla((ege ? 11 : 6) * Math.cos(a / 31) + 4 * Math.sin(a / 12) + 2 * Math.cos(a / 5));
    const on = h - yuvarla(dag * 0.72 + 5 * Math.sin(a / 32) - 3 * Math.cos(a / 19));
    g.r(x, y, 1, h, ova ? 0xb29bb0 : ege ? 0x939cc9 : 0x94acc5);
    g.r(x, on, 1, h, ova ? 0xdca96b : ege ? 0x538d99 : 0x558490);
    if (ova) {
      const n = on + yuvarla(5 + 3 * Math.sin(x / 13));
      g.r(x, on, 1, 2, 0xffd894).r(x, n, 1, 4, 0xf5c476).r(x, n + 5, 1, 1, 0x9c7667);
      if (mod(x + n * 2, 40) < 18) g.r(x, n, 1, 2, 0xfde29d);
    } else if (x % 4 === 0) g.e(x, on + 1, 4, 2 + mod(x, 3), ege ? 0x6fa27c : 0x42777d);
  }
  if (ova) {
    // Poplars and a lone red-roofed farm.
    const x = yuvarla(w * 0.69), y = h - yuvarla(dag * 0.64);
    g.r(x, y - 5, 16, 6, 0xffe0b9).r(x - 2, y - 6, 20, 2, 0xad594b).r(x + 1, y - 7, 14, 1, 0xd27451).r(x + 5, y - 3, 4, 4, 0x735472);
    for (const i of [-8, -4, 20]) g.r(x + i, y - 11, 1, 13, 0x68515e).e(x + i, y - 10, 2, i === -8 ? 5 : 8, 0x657252);
  } else if (pendik) {
    for (let x = -7; x < w; x += 9) {
      const y = h - 18 - mod(x * 5, 23);
      g.r(x, y, 8, 42, 0x938caa).r(x, y, 5, 40, 0xc7c1c3).r(x + 2, y - 2, 4, 2, 0x88869a);
      for (let i = y + 2; i < h; i += 4) g.r(x + 1, i, 3, 2, 0x647594);
    }
  }
}

function palmiye(g: Pix, x: number, uzun: number, yon: number): void {
  const y = g.h - uzun;
  for (let i = 0; i < uzun; i++) {
    const a = x + yuvarla(yon * 7 * (i / uzun) ** 2);
    g.r(a - 1, y + i, 4, 1, i % 5 ? 0x794d43 : 0x503d44).p(a - 1, y + i, 0xe09e5b);
  }
  for (const [u, v] of [[-8, -14], [5, -17], [-19, -6], [18, -8], [-16, 2], [15, 3], [-7, 9], [10, 9]]) {
    for (let i = 0; i <= 16; i++) {
      const t = i / 16, a = x + yuvarla(u * t), b = y + yuvarla((v + 4) * t - 26 * t * (1 - t));
      g.r(a, b, 2, i % 3 ? 4 : 2, v > 0 ? 0x175953 : 0x247e60).p(a, b, i % 3 ? 0x82bd67 : 0xc2df88);
    }
  }
  g.e(x + 1, y + 3, 3, 4, 0x775041).p(x, y + 2, 0xf5b848);
}

// White birch bark with short black scars. In winter keep the forked
// silhouettes and little shelves of snow where the branches meet.
function hus(g: Pix, x: number, uzun: number, kis: boolean): void {
  const y = g.h - uzun;
  for (let i = 0; i < uzun; i++) {
    const a = x + yuvarla(3 * Math.sin(i / 14));
    g.r(a - 1, y + i, 4, 1, 0x64546a).r(a, y + i, 2, 1, i % 9 ? 0xfff9da : 0x413849).p(a + i % 2, y + i, i % 7 ? 0xe0e3e9 : 0x53485b);
  }
  for (let k = 0; k < 6; k++) {
    const i = 4 + k * 6, a = x + yuvarla(3 * Math.sin(i / 14)), b = y + i;
    const d = k % 2 ? 1 : -1, u = a + (5 + k) * d, v = b - 12;
    g.l(a, b, u, v, 0x544861).l(u, v, u + d, v - 6, 0x716780).l(u, v, u + 5 * d, v - 4, 0x716780);
    if (kis) g.l(a, b - 1, u, v - 1, 0xe8faff).r(u - 1, v - 2, 4, 1, 0xffffff);
    else g.e(u, v, 8, 12, 0x467773).e(u - 2, v - 3, 6, 9, 0x73a862).e(u - 4, v - 7, 3, 4, 0xa1c557);
  }
}

// The tulip's shaft twists up into two petals underneath the glazed cab.
function lale(g: Pix, gece: boolean): void {
  const x = yuvarla(g.w / 2) - 3, y = Math.max(18, g.h - boy(g.h, 0.73, 63, 139));
  const r = boy(g.h, 0.115, 10, 17), boyun = y + 14;
  if (!gece) {
    g.r(x - 7, y - 3, 14, 5, 0x9199b4).r(x + 3, y - 10, 1, 10, 0x485878).r(x - 5, y - 7, 1, 7, 0x485878);
    g.r(x - r - 1, y, 2 * r + 3, 2, 0xf7fbff).r(x - r, y + 2, 2 * r + 1, 12, 0x334968);
    for (let i = -r + 2; i < r; i += 4) {
      g.r(x + i, y + 3, 3, 4, i < 0 ? 0x669bbb : 0x245276).r(x + i, y + 9, 2, 3, 0x589abb);
    }
    g.r(x - r - 1, y + 7, 2 * r + 3, 2, 0xe7eef9).r(x - r, y + 12, 2 * r + 1, 2, 0xffffff);
  } else {
    for (let i = -r + 2; i < r; i += 4) g.r(x + i, y + 4, 2, 2, i < 0 ? 0xffd396 : 0x90eeff);
    g.r(x - r, y + 12, 2 * r + 1, 1, 0x83ebfa);
  }
  for (let i = boyun; i < g.h; i++) {
    const t = (i - boyun) / (g.h - boyun), tac = Math.max(0, 1 - t * 2.6);
    const a = x - yuvarla(r * (0.38 + 0.62 * tac ** 2 + 0.31 * t ** 4));
    const b = x + yuvarla(r * (0.33 + 0.67 * tac + 0.6 * t ** 3 + Math.sin(tac * Math.PI) * 0.39));
    const ek = a + yuvarla((b - a) * (0.28 + tac * 0.47 + 0.13 * t));
    if (gece) {
      g.p(a + 1, i, 0x639dbc).p(ek, i, 0x7bbee8);
      if (tac > 0) g.p(b - 1, i, 0x427fbd);
    } else {
      g.r(a, i, b - a + 1, 1, 0x596984).r(a + 1, i, b - a - 2, 1, 0xd7e2f3);
      g.r(a + 1, i, ek - a, 1, 0xffffff).p(ek, i, 0x7891b2).p(b - 2, i, 0xa1b0c7);
      if (tac > 0) g.p(ek + 2, i, 0x7585a1);
    }
  }
  g.p(x + 3, y - 10, 0xff413f);
}

function apron(g: Pix, kod: string, kis: boolean, gece: boolean): Pix {
  const { w, h } = g;
  if (!gece) {
    if (kod !== "WAW") tepeler(g, kod);
    else {
      for (let x = 0; x < w; x += 5) {
        const y = h - 14 - mod(x, 13);
        g.e(x, y, 7, 9, kis ? 0xa1abc8 : 0x517d70).r(x, y, 6, h, kis ? 0xc0c4da : 0x557366);
        if (kis) g.e(x, y - 8, 5, 2, 0xfffbff);
      }
    }
  }
  if (kod === "IST") lale(g, gece);
  const yuk = kod === "SAW" ? 24 : kod === "WAW" ? 28 : 15;
  for (let x = 0; x < w; x++) {
    const a = mod(x - yuvarla(w / 2) + 44, 88) - 44;
    const kemer = kod === "IST" || kod === "SAW", y = h - yuk - (kemer ? yuvarla(10 * (1 - (a / 44) ** 2)) : 0);
    if (!gece) {
      g.r(x, y, 1, h - y, 0x73849c).r(x, y, 1, 4, x % 4 ? 0xd6dee9 : 0xbccfe4).p(x, y, 0xf9fdfd);
      g.r(x, y + 5, 1, 9, x % 6 ? 0x397399 : 0xc9dce3).r(x, y + 8, 1, 2, 0x649bb4);
      if (kod === "WAW" || kod === "SAW") g.r(x, y + 15, 1, 2, 0xcd584a);
    } else {
      g.r(x, y, 1, h - y, -1);
      if (x % 6 && x % 19 < 13) g.r(x, y + 6, 1, 3, x % 31 < 11 ? 0xf7be7d : 0x75bddf);
    }
  }
  if (kod === "ADB") {
    for (const [t, b, d] of [[0.22, 0.38, -1], [0.76, 0.56, 1], [0.86, 0.39, -1]]) {
      palmiye(g, yuvarla(w * t), boy(h, b, 34, 91), d);
    }
  }
  if (kod === "WAW") {
    for (const [t, b] of [[0.18, 0.53], [0.26, 0.36], [0.7, 0.4], [0.78, 0.56], [0.88, 0.38]]) {
      hus(g, yuvarla(w * t), boy(h, b, 37, 96), kis);
    }
    if (kis) for (let x = -6; x < w; x += 13) g.e(x, h, 18, 4 + mod(x, 4), 0xeaf4ff);
  }
  // On the lamp pass the trees mask out any lit panes behind them.
  if (gece && (kod === "WAW" || kod === "ADB")) g.over(0, 0, w, h, c => c === 0xf7be7d || c === 0x75bddf ? c : -1);
  return g;
}

/** Outside the terminal, from the sky down to the first metre of tarmac. */
export function ufuk(c: Ctx, q: Sahne, kod: string, alt: number): void {
  const w = q.W, h = Math.max(1, alt - 26), kis = kod === "WAW" && (q.kis || q.kar);
  const key = `uc:ufuk:${kod}:${w}:${h}:${kis}`, dark = isik(q).dark;
  c.drawImage(saatinde(pic(key, () => apron(new Pix(w, h), kod, kis, false)), q, 0.12), 0, 0);
  c.save();
  const opaklik = c.globalAlpha;
  if (dark > 0.05) {
    c.globalAlpha *= dark;
    c.drawImage(pic(key + ":isik", () => apron(new Pix(w, h), kod, kis, true)), 0, 0);
    if (kod === "IST") {
      const y = Math.max(18, h - boy(h, 0.73, 63, 139));
      isilti(c, yuvarla(w / 2), y - 10, 6, "#ff3737", 0.64 + 0.35 * Math.sin(q.s * 4));
      isilti(c, yuvarla(w / 2), y + 14, 22, "#699aff", 0.54);
    }
  }
  c.globalAlpha = opaklik;
  if (kis) {
    c.globalAlpha *= 0.8;
    c.fillStyle = "#fffaff";
    for (let i = 0; i < w / 5; i++) {
      const x = Math.floor(mod(i * 61 + q.s * 4 + 5 * Math.sin(q.s * 0.7 + i), w));
      const y = Math.floor(mod(i * 37 + q.s * (7 + i % 6), h));
      c.fillRect(x, y, i % 7 ? 1 : 2, 1);
    }
  } else if (kod === "ADB" && !q.bulut && !q.yagmur) {
    isilti(c, w / 2, h - 28, 64, "#ffc377", 1 - dark);
  }
  c.restore();
}

// The terminal roof is close enough to catch the light coming up from inside.
function kemerler(g: Pix, derin: number, yan: number): void {
  const orta = yuvarla(g.w / 2), aciklik = Math.max(1, orta - yan);
  for (let x = 0; x < g.w; x++) {
    const t = mod(x - orta + aciklik, 2 * aciklik) / aciklik - 1;
    const y = yuvarla(derin * (0.26 + 0.68 * (1 - Math.sqrt(1 - t * t))));
    g.r(x, 0, 1, y, 0xdfe7f4).r(x, y, 1, 8, 0xa7b6d2).r(x, y + 1, 1, 4, 0xffffff);
    g.r(x, yuvarla(y * 0.51), 1, 2, 0xc0cce2);
    if (x % 5 === 0) g.p(x, y + 5, 0xfff4bf);
  }
  for (const x of [yan, g.w - yan]) {
    for (const d of [-1, 1]) {
      for (let k = 0; k < 5; k++) g.l(x + k - 2, derin, x + 38 * d + k, 0, k === 0 ? 0xb9c4da : 0xffffff);
      g.e(x + d * 14, derin * 0.32, 6, 3, 0x8593b3).e(x + d * 14, derin * 0.32, 5, 2, 0xffffed);
    }
  }
}

function celik(g: Pix, derin: number): void {
  const orta = yuvarla(g.w / 2);
  const egim = (x: number): number => 4 + yuvarla((derin - 6) * 0.54 * ((x - orta) / orta) ** 2);
  for (let x = 0; x < g.w; x++) {
    const y = egim(x);
    g.r(x, 0, 1, y, x % 8 ? 0x68859e : 0x889eaf).r(x, y, 1, 4, 0x3e5368).p(x, y + 1, 0xb7cfda);
    g.r(x, y + 14, 1, 5, 0x263754).r(x, y + 14, 1, 2, 0x93afc6).p(x, y + 18, 0xba6353);
  }
  for (let x = -8; x < g.w; x += 20) {
    const y = egim(x + 10) + 14;
    for (let i = -1; i < 2; i++) {
      const col = i === 1 ? 0x445973 : 0xe1eced;
      g.l(x + i, egim(x) + 3, x + 10 + i, y, col).l(x + 10 + i, y, x + 20 + i, egim(x + 20) + 3, col);
    }
    g.r(x + 8, y - 1, 5, 3, 0x50647e).p(x + 10, y, 0xf5fcff);
  }
}

function izmir(g: Pix, derin: number): void {
  const h = yuvarla(derin * 0.67);
  // Crossing ribs and the diamond-shaped skylights between them.
  g.r(0, 0, g.w, h, 0xa6dcf0);
  for (let x = -h * 2; x < g.w; x += 28) {
    for (let i = 0; i < 6; i++) {
      const r = i < 2 ? 0x536990 : i === 5 ? 0x879ab7 : 0xf4faff;
      g.l(x + i, 0, x + h + i, h, r).l(x + h + i, 0, x + i, h, r);
    }
  }
  g.r(0, h, g.w, 6, 0x465874).r(0, h, g.w, 3, 0xeaf7fc).r(0, h + 6, g.w, 1, 0x95ccdc);
  for (let x = yuvarla(g.w / 2) % 66; x < g.w; x += 66) {
    g.r(x, h + 5, 1, 9, 0x435275).e(x, h + 14, 7, 3, 0x46697d).e(x, h + 15, 6, 2, 0xfff6cc);
  }
}

function alcak(g: Pix, derin: number, ahsap: boolean): void {
  const h = ahsap ? yuvarla(derin * 0.78) : derin;
  g.r(0, 0, g.w, h, ahsap ? 0x754139 : 0xb88c6f);
  for (let x = -h; x < g.w; x += 5) {
    g.l(x, 0, x + h / 2, h, ahsap ? 0xe29c67 : 0xecc392).l(x + 1, 0, x + 1 + h / 2, h, ahsap ? 0x9f6040 : 0xfad6a1);
  }
  if (ahsap) {
    for (let x = -40; x < g.w; x += 50) {
      for (let i = 0; i < 50; i++) {
        const dy = 9 - Math.floor(Math.abs(i - 25) / 3);
        g.r(x + i, h, 1, dy + 5, i < 25 ? 0xb8bbc0 : 0x898b9b).p(x + i, h + dy + 5, 0x4d566e);
      }
      g.r(x + 17, h - 3, 16, 2, 0xffe6a2).r(x, 0, 4, h, 0xd5d2c7);
    }
    g.r(0, h, g.w, 2, 0xe3e5e9);
  } else {
    for (let x = 6; x < g.w; x += 46) g.r(x, h - 8, 32, 3, 0xe9f8ff).r(x, h - 6, 32, 1, 0xffffff).r(x - 6, 0, 3, h, 0xf5f5fc);
    g.r(0, h, g.w, 16, 0x305a74).r(0, h, g.w, 4, 0xf6f2ef).r(0, h + 6, g.w, 5, 0x568caa).r(0, h + 13, g.w, 3, 0xc4daeb);
    for (let x = 0; x < g.w; x += 23) g.r(x, h + 4, 2, 9, 0xe4eaf0);
  }
}

function cerceve(w: number, h: number, kod: string, derin: number): Pix {
  const g = new Pix(w, h), yan = Math.min(51, Math.max(5, Math.floor(w / 2) - 117));
  const kolon: Ink = kod === "SAW" || kod === "ADB" ? 0x4d6680 : kod === "WAW" ? 0x9da2b0 : 0xe2e7ed;
  for (const x of [yan, w - yan]) {
    const d = x === yan ? 1 : -1;
    g.r(x - 4, 0, 8, h, 0x465673).r(x - 3, 0, 5, h, kolon).r(x - 2, 0, 1, h, 0xedf6fa);
    for (let i = derin + 24; i < h; i += 45) g.r(x - 4, i, 8, 3, 0x738198).r(x - 2, i, 4, 1, 0xbac8d1);
    if (kod === "SAW" || kod === "WAW") {
      for (let k = -3; k <= 3; k++) g.l(x + k, h - 48, x + d * 22 + k, 0, k === -3 ? 0x42526f : k === -1 ? 0xe1eff3 : kolon);
      if (kod === "WAW") g.r(x - 4, h - 42, 8, 5, 0xdc5637);
    }
  }
  if (kod === "IST") kemerler(g, derin, yan);
  else if (kod === "SAW") celik(g, derin);
  else if (kod === "ADB") izmir(g, derin);
  else alcak(g, derin, kod === "WAW");
  return g;
}

/** The near face of the windows, after the plane has come to a stop. */
export function cati(c: Ctx, q: Sahne, kod: string, alt: number): void {
  const derin = boy(alt - 26, 0.235, 14, 62), w = q.W, l = isik(q);
  if (kod === "IST" && !q.bulut && !q.yagmur && l.dark < 0.7) {
    const yer = alt - 54;
    c.save();
    c.globalAlpha *= 0.16 * (1 - l.dark);
    c.drawImage(pic(`uc:suzme:${w}:${yer}`, () => {
      const g = new Pix(w, Math.max(1, yer));
      for (let y = 0; y < yer; y++) {
        const x = yuvarla(w * 0.25 + y * 0.34);
        g.r(x, y, 9 + Math.floor(y / 10), 1, 0xfff9d8).r(x + 32, y, 3, 1, 0xfffff8);
        g.r(x + yuvarla(w * 0.47), y, 8, 1, 0xfffee1);
      }
      return g;
    }), 0, 0);
    c.restore();
  }
  const cam = pic(`uc:cati:${kod}:${w}:${alt}`, () => cerceve(w, alt, kod, derin));
  c.drawImage(saatinde(cam, q, 0.68), 0, 0);
  if (kod === "ADB") {
    for (let x = yuvarla(w / 2) % 66; x < w; x += 66) isilti(c, x, yuvarla(derin * 0.67) + 15, 15, "#ffdda0", 0.5 + l.dark * 0.5);
  } else if (kod === "WAW") {
    for (let x = -15; x < w; x += 50) isilti(c, x, yuvarla(derin * 0.78) - 2, 19, "#ffab5a", 0.6 + l.dark * 0.4);
  }
}
