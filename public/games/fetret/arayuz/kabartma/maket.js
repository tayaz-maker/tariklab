// FETRET kabartma haritası: şehir, kale, ordugâh ve asker maketleri. Hepsi kodla kurulan özgün küçük geometrilerdir
// (dosya, resim yok). Eksenler: x doğu, y güney, z yukarı; maketin tabanı z = 0, yarıçapı yaklaşık 1 birimdir.
//
// Köşe: konum (3 kayan), normal (3 kayan), renk (4 bayt). Rengin alfası: 0 kendi rengi; 128 güç rengi (çadır);
// 200 kendi renginde, 255 güç renginde rüzgârda dalgalanan kumaş (bayrağın kenarı ve gövdesi).

import { SEHIR_MODELLERI } from "./sehir.js";

const TAS = [206, 194, 168];
const TAS_KOYU = [170, 156, 130];
const SIVA = [238, 229, 208];
const KIREMIT = [214, 124, 82];
const KIREMIT2 = [196, 104, 70];
const KURSUN = [142, 156, 166];
const AHSAP = [122, 88, 54];
const YALDIZ = [226, 184, 80];
const BEZ = [240, 232, 214];
const TUG = [70, 44, 28];

/** Geometri yazıcısı. */
function yazici() {
  const k = [];
  const kose = (p, n, r, a) => k.push([...p, ...n, r[0], r[1], r[2], a]);
  const ucgen = (a, b, c, r, al = 0, n = null) => {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let m = n ?? [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const L = Math.hypot(...m) || 1;
    m = m.map((x) => x / L);
    for (const p of [a, b, c]) kose(p, m, r, al);
  };
  const dort = (a, b, c, d, r, al = 0, n = null) => {
    ucgen(a, b, c, r, al, n);
    ucgen(a, c, d, r, al, n);
  };
  const don = (x, y, cx, cy, a) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
  /** Kutu; cx, cy orta; a dönüş. */
  const kutu = (cx, cy, z, w, d, h, r, { a = 0, al = 0, ust = true } = {}) => {
    const p = [
      [-w / 2, -d / 2],
      [w / 2, -d / 2],
      [w / 2, d / 2],
      [-w / 2, d / 2],
    ].map(([x, y]) => don(x, y, cx, cy, a));
    for (let i = 0; i < 4; i++) {
      const [q, s] = [p[i], p[(i + 1) % 4]];
      const n = [s[1] - q[1], -(s[0] - q[0]), 0];
      dort([...q, z], [...s, z], [...s, z + h], [...q, z + h], r, al, n);
    }
    if (ust) dort([...p[0], z + h], [...p[1], z + h], [...p[2], z + h], [...p[3], z + h], r, al, [0, 0, 1]);
  };
  /** Beşik çatı: mahya uzun kenar boyunca. */
  const cati = (cx, cy, z, w, d, h, r, a = 0) => {
    const e = 1.12;
    const [W, D] = [(w * e) / 2, (d * e) / 2];
    const q = (x, y, zz) => [...don(x, y, cx, cy, a), zz];
    const [m0, m1] = [q(-W, 0, z + h), q(W, 0, z + h)];
    dort(q(-W, D, z), q(W, D, z), m1, m0, r, 0, [-Math.sin(a) * h * 2, Math.cos(a) * h * 2, D]);
    dort(q(W, -D, z), q(-W, -D, z), m0, m1, r, 0, [Math.sin(a) * h * 2, -Math.cos(a) * h * 2, D]);
    ucgen(q(-W, -D, z), q(-W, D, z), m0, SIVA, 0, [-Math.cos(a), -Math.sin(a), 0]);
    ucgen(q(W, D, z), q(W, -D, z), m1, SIVA, 0, [Math.cos(a), Math.sin(a), 0]);
  };
  /** Kesik koni (r1 = 0: koni); yumuşak normaller. */
  const boru = (cx, cy, z, r0, r1, h, r, { n = 10, al = 0, ust = true } = {}) => {
    const eg = (r0 - r1) / h;
    for (let i = 0; i < n; i++) {
      const [a, b] = [(i / n) * Math.PI * 2, ((i + 1) / n) * Math.PI * 2];
      const [ca, sa, cb, sb] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)];
      const [na, nb] = [
        [ca, sa, eg],
        [cb, sb, eg],
      ];
      const [p, q] = [
        [cx + ca * r0, cy + sa * r0, z],
        [cx + cb * r0, cy + sb * r0, z],
      ];
      const [s, t] = [
        [cx + cb * r1, cy + sb * r1, z + h],
        [cx + ca * r1, cy + sa * r1, z + h],
      ];
      const nr = (v) => v.map((x) => x / Math.hypot(...v));
      kose(p, nr(na), r, al);
      kose(q, nr(nb), r, al);
      kose(s, nr(nb), r, al);
      if (r1 > 0) {
        kose(p, nr(na), r, al);
        kose(s, nr(nb), r, al);
        kose(t, nr(na), r, al);
        if (ust) ucgen([cx, cy, z + h], t, s, r, al, [0, 0, 1]);
      }
    }
  };
  const kubbe = (cx, cy, z, R, r, { n = 10, kat = 3, basik = 0.86, al = 0 } = {}) => {
    for (let j = 0; j < kat; j++)
      for (let i = 0; i < n; i++) {
        const q = [
          [i, j],
          [i + 1, j],
          [i + 1, j + 1],
          [i, j + 1],
        ].map(([u, v]) => {
          const [a, b] = [(u / n) * Math.PI * 2, (v / kat) * (Math.PI / 2)];
          return [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)];
        });
        const p = q.map((v) => [cx + v[0] * R, cy + v[1] * R, z + v[2] * R * basik]);
        for (const [a, b, c] of j === kat - 1
          ? [[0, 1, 2]]
          : [
              [0, 1, 2],
              [0, 2, 3],
            ])
          for (const m of [a, b, c]) kose(p[m], q[m], r, al);
      }
  };
  const alem = (x, y, z, b = 0.1) => boru(x, y, z, 0.022, 0, b, YALDIZ, { n: 5 });
  const minare = (x, y, h, { r = 0.045 } = {}) => {
    kutu(x, y, 0, r * 3, r * 3, h * 0.2, TAS);
    boru(x, y, h * 0.2, r, r * 0.86, h * 0.52, SIVA, { n: 8 });
    boru(x, y, h * 0.7, r * 1.55, r * 1.55, h * 0.045, TAS, { n: 8 });
    boru(x, y, h * 0.74, r * 0.8, r * 0.75, h * 0.12, SIVA, { n: 8 });
    boru(x, y, h * 0.86, r * 1.05, 0, h * 0.2, KURSUN, { n: 8 });
    alem(x, y, h * 1.05, 0.06);
  };
  const ev = (x, y, a, b = 1, r = KIREMIT) => {
    const [w, d, h] = [0.24 * b, 0.17 * b, 0.12 * b];
    kutu(x, y, 0, w, d, h, SIVA, { a, ust: false });
    cati(x, y, h, w, d, 0.085 * b, r, a);
  };
  const kule = (x, y, r, h, { cati: ct = null, renk = TAS } = {}) => {
    boru(x, y, 0, r * 1.08, r, h, renk, { n: 9 });
    if (ct) boru(x, y, h, r * 1.18, 0, r * 1.9, ct, { n: 9 });
    else {
      boru(x, y, h, r * 1.16, r * 1.16, h * 0.08, renk, { n: 9 });
      for (let i = 0; i < 6; i++) kutu(x + Math.cos((i / 6) * 6.283) * r * 0.98, y + Math.sin((i / 6) * 6.283) * r * 0.98, h * 1.08, r * 0.42, r * 0.42, h * 0.1, renk, { a: (i / 6) * 6.283 });
    }
  };
  /** Sur parçası: iki nokta arası duvar ve dişleri. */
  const sur = (x0, y0, x1, y1, h, { kalin = 0.07, renk = TAS } = {}) => {
    const [L, a] = [Math.hypot(x1 - x0, y1 - y0), Math.atan2(y1 - y0, x1 - x0)];
    kutu((x0 + x1) / 2, (y0 + y1) / 2, 0, L, kalin, h, renk, { a });
    const n = Math.max(2, Math.round(L / 0.12));
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      kutu(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, h, (L / n) * 0.52, kalin, h * 0.2, renk, { a });
    }
  };
  /** Bayrak direği: kumaş güç renginde, x yönünde uzanır. */
  const bayrak = (x, y, h, en = 0.42, boy = 0.26) => {
    boru(x, y, 0, 0.016, 0.012, h, AHSAP, { n: 5 });
    alem(x, y, h, 0.07);
    // Kumaş: üç yatay şerit (krem kenar, güç renginde gövde, krem kenar); ucu ortaya doğru sivrilir. Tek yüzlüdür.
    const N = 7;
    const [z0, z1] = [h - boy, h - 0.015];
    const kat = [0, 0.13, 0.87, 1].map((q) => z0 + (z1 - z0) * q);
    const orta = (z0 + z1) / 2;
    const dar = (t) => 1 - 0.55 * Math.max(0, (t - 0.62) / 0.38);
    const zz = (z, t) => orta + (z - orta) * dar(t);
    for (let i = 0; i < N; i++) {
      const [t0, t1] = [i / N, (i + 1) / N];
      for (let k = 0; k < 3; k++)
        dort(
          [x + t0 * en, y, zz(kat[k], t0)],
          [x + t1 * en, y, zz(kat[k], t1)],
          [x + t1 * en, y, zz(kat[k + 1], t1)],
          [x + t0 * en, y, zz(kat[k + 1], t0)],
          k === 1 ? [255, 255, 255] : BEZ,
          k === 1 ? 255 : 200,
          [0, 0.9, 0.7],
        );
    }
  };
  const cadir = (x, y, r, h, renk, al = 0) => {
    boru(x, y, 0, r, r * 0.93, h * 0.42, renk, { n: 10, al, ust: false });
    boru(x, y, h * 0.42, r * 1.1, 0, h * 0.62, renk, { n: 10, al });
    alem(x, y, h * 1.02, 0.07);
  };
  return { k, kutu, cati, boru, kubbe, minare, ev, kule, sur, bayrak, cadir, alem, ucgen, dort };
}

/** Tekrarlanabilir küçük rastgele dizi. */
const rast = (t) => () => ((t = (Math.imul(t, 48271) % 2147483647) | 0), Math.abs(t) / 2147483647);

/** Evleri halka halka dizer; `bos(x, y)` dolu yerleri atlar. */
function mahalle(g, n, r0, r1, tohum, { bos = () => false, renkler = [KIREMIT, KIREMIT2], boy = 1 } = {}) {
  const r = rast(tohum);
  const yer = [];
  for (let i = 0, d = 0; i < n && d < n * 30; d++) {
    const [a, u] = [r() * 6.283, r0 + (r1 - r0) * Math.sqrt(r())];
    const [x, y] = [Math.cos(a) * u, Math.sin(a) * u];
    if (bos(x, y) || yer.some(([p, q]) => Math.hypot(p - x, q - y) < 0.27 * boy)) continue;
    yer.push([x, y]);
    g.ev(x, y, Math.round(r() * 4) * 0.785 + r() * 0.3, boy * (0.85 + r() * 0.35), renkler[(r() * renkler.length) | 0]);
    i++;
  }
}

const MODELLER = {
  ...SEHIR_MODELLERI,
  /** Payitaht: kubbeli ulu cami, iki minare, mahalle ve arkada iç kale. */
  payitaht(g) {
    g.kutu(0, 0, 0, 0.86, 0.66, 0.26, TAS);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) g.kubbe(-0.315 + i * 0.21, -0.21 + j * 0.21, 0.26, 0.1, KURSUN, { n: 8, kat: 2 });
    g.boru(0, 0, 0.26, 0.17, 0.17, 0.1, SIVA, { n: 12 });
    g.kubbe(0, 0, 0.36, 0.175, KURSUN, { n: 12, kat: 3 });
    g.alem(0, 0, 0.5, 0.1);
    g.minare(-0.5, 0.36, 0.98);
    g.minare(0.5, 0.36, 0.98);
    const k = [
      [-0.35, -0.98],
      [0.45, -1.0],
      [0.52, -0.62],
      [-0.42, -0.6],
    ];
    k.forEach((p, i) => {
      const q = k[(i + 1) % 4];
      g.sur(p[0], p[1], q[0], q[1], 0.2);
      g.kule(p[0], p[1], 0.085, 0.32);
    });
    g.kule(0.04, -0.82, 0.13, 0.5, { cati: KURSUN });
    mahalle(g, 17, 0.64, 1.28, 77, {
      boy: 1.28,
      bos: (x, y) => (Math.abs(x) < 0.62 && y > -0.42 && y < 0.5) || (x > -0.6 && x < 0.7 && y < -0.5),
    });
  },
  /** Şehir: tek kubbeli cami, bir minare, mahalle. */
  sehir(g) {
    g.kutu(0, 0, 0, 0.44, 0.44, 0.22, TAS);
    g.boru(0, 0, 0.22, 0.2, 0.2, 0.06, SIVA, { n: 10 });
    g.kubbe(0, 0, 0.28, 0.205, KURSUN, { n: 10, kat: 3 });
    g.alem(0, 0, 0.44, 0.09);
    g.minare(0.3, 0.2, 0.8);
    mahalle(g, 10, 0.46, 1.04, 31, { boy: 1.42, bos: (x, y) => Math.abs(x) < 0.46 && Math.abs(y) < 0.42 });
  },
  /** Kasaba: çatılı mescit ve birkaç ev. */
  kasaba(g) {
    g.kutu(0, 0, 0, 0.32, 0.26, 0.17, TAS, { ust: false });
    g.cati(0, 0, 0.17, 0.32, 0.26, 0.12, KURSUN);
    g.minare(0.24, 0.1, 0.56, { r: 0.036 });
    mahalle(g, 6, 0.42, 0.86, 9, { boy: 1.5, bos: (x, y) => Math.abs(x) < 0.4 && Math.abs(y) < 0.32 });
  },
  /** İstanbul: Ayasofya (1402'de minaresiz), kara surları, kuleler, sık mahalle. */
  istanbul(g) {
    g.kutu(0.42, 0.06, 0, 0.62, 0.56, 0.24, [214, 176, 142]);
    g.kutu(0.42, 0.06, 0.24, 0.4, 0.4, 0.12, [214, 176, 142]);
    g.kubbe(0.2, 0.06, 0.24, 0.17, KURSUN, { n: 10, kat: 2 });
    g.kubbe(0.64, 0.06, 0.24, 0.17, KURSUN, { n: 10, kat: 2 });
    g.kubbe(0.42, 0.06, 0.36, 0.22, KURSUN, { n: 14, kat: 3 });
    g.alem(0.42, 0.06, 0.54, 0.1);
    const s = [
      [-1.05, -0.72],
      [-1.12, -0.24],
      [-1.1, 0.26],
      [-0.96, 0.74],
      [-0.2, 0.92],
      [0.6, 0.78],
      [1.12, 0.3],
      [1.1, -0.28],
      [0.3, -0.66],
      [-0.4, -0.76],
    ];
    s.forEach((p, i) => {
      const q = s[(i + 1) % s.length];
      const kara = i < 3;
      g.sur(p[0], p[1], q[0], q[1], kara ? 0.26 : 0.16);
      g.kule(p[0], p[1], kara ? 0.085 : 0.06, kara ? 0.42 : 0.26);
      if (kara) {
        g.kule((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0.075, 0.4);
        g.sur(p[0] - 0.16, p[1], q[0] - 0.16, q[1], 0.13, { kalin: 0.05 });
      }
    });
    g.kule(-0.5, 0.42, 0.05, 0.34, { renk: SIVA, cati: KIREMIT });
    mahalle(g, 26, 0.1, 0.98, 1453, {
      renkler: [KIREMIT, KIREMIT2, [150, 90, 70]],
      boy: 0.92,
      bos: (x, y) => (x > 0 && x < 0.86 && y > -0.34 && y < 0.46) || y > 0.72 - Math.abs(x) * 0.1 || y < -0.52 || x < -0.88 || x > 0.95,
    });
    g.bayrak(0.06, -0.36, 0.82, 0.36, 0.22);
  },
  /** Hristiyan şehri: çan kuleli kilise, kahverengi çatılar. */
  kilise(g) {
    g.kutu(0, 0, 0, 0.44, 0.24, 0.24, SIVA, { ust: false });
    g.cati(0, 0, 0.24, 0.44, 0.24, 0.15, [128, 84, 62]);
    g.kutu(-0.27, 0, 0, 0.15, 0.15, 0.46, SIVA);
    g.boru(-0.27, 0, 0.46, 0.12, 0, 0.26, [110, 74, 58], { n: 4 });
    g.kubbe(0.12, 0, 0.3, 0.1, KURSUN, { n: 8, kat: 2 });
    mahalle(g, 9, 0.44, 1.0, 57, { boy: 1.4, renkler: [[142, 96, 66], [122, 82, 58], KIREMIT2], bos: (x, y) => Math.abs(x) < 0.5 && Math.abs(y) < 0.34 });
  },
  /** Kale: kayalık tepe, dört kule, burç. */
  kale(g) {
    g.boru(0, 0, 0, 0.66, 0.5, 0.2, TAS_KOYU, { n: 9 });
    const k = [
      [-0.3, -0.26],
      [0.32, -0.28],
      [0.3, 0.27],
      [-0.32, 0.26],
    ];
    const g2 = yazici();
    k.forEach((p, i) => {
      const q = k[(i + 1) % 4];
      g2.sur(p[0], p[1], q[0], q[1], 0.22);
      g2.kule(p[0], p[1], 0.09, 0.36);
    });
    g2.kutu(0.02, 0, 0, 0.22, 0.22, 0.46, TAS);
    g2.sur(-0.09, -0.11, 0.13, -0.11, 0.5, { kalin: 0.03 });
    for (const v of g2.k) g.k.push([v[0], v[1], v[2] + 0.2, ...v.slice(3)]);
  },
  /** Ordugâh: güç renginde otağ, bez çadırlar, tuğlar ve sancak. */
  otag(g) {
    g.cadir(0, 0, 0.4, 0.66, [255, 255, 255], 128);
    g.boru(0, 0, 0.2, 0.42, 0.42, 0.05, YALDIZ, { n: 12, ust: false });
    for (const [x, y, r] of [
      [-0.72, 0.18, 0.2],
      [0.7, 0.3, 0.2],
      [-0.5, -0.56, 0.18],
      [0.52, -0.5, 0.18],
      [0.02, 0.76, 0.18],
      [-0.42, 0.68, 0.16],
      [0.92, -0.14, 0.16],
    ])
      g.cadir(x, y, r, r * 1.6, BEZ);
    for (const x of [-0.42, 0.44]) {
      g.boru(x, 0.42, 0, 0.018, 0.014, 0.72, AHSAP, { n: 5 });
      g.boru(x, 0.42, 0.5, 0.075, 0.03, 0.2, TUG, { n: 6 });
      g.kubbe(x, 0.42, 0.72, 0.045, YALDIZ, { n: 6, kat: 2, basik: 1 });
    }
    g.bayrak(0.08, 0.52, 1.18, 0.6, 0.36);
  },
  /** Yürüyen kol: mızraklı askerler, önde sancak. x yönünde yürür. */
  asker(g) {
    const er = (x, y) => {
      g.boru(x, y, 0, 0.058, 0.05, 0.2, [255, 255, 255], { n: 6, al: 128 });
      g.kubbe(x, y, 0.2, 0.048, [214, 176, 142], { n: 6, kat: 2, basik: 1 });
      g.boru(x, y, 0.235, 0.05, 0, 0.12, SIVA, { n: 6 });
      g.boru(x + 0.055, y + 0.05, 0, 0.009, 0.009, 0.5, AHSAP, { n: 4 });
      g.boru(x + 0.055, y + 0.05, 0.5, 0.018, 0, 0.07, [200, 206, 212], { n: 4 });
    };
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) er(-0.62 + i * 0.22, -0.36 + j * 0.24);
    er(0.42, 0);
    g.bayrak(0.5, 0.02, 1.0, 0.52, 0.32);
  },
  /** Kuşatma: mancınık ve birkaç çadır. */
  mancinik(g) {
    g.kutu(0, 0, 0.05, 0.62, 0.3, 0.06, AHSAP);
    for (const y of [-0.13, 0.13]) {
      g.kutu(0.0, y, 0.1, 0.05, 0.05, 0.42, AHSAP);
      for (const x of [-0.24, 0.24]) g.boru(x, y * 1.3, 0.0, 0.075, 0.075, 0.03, TUG, { n: 8 });
    }
    const g2 = yazici();
    g2.kutu(0, 0, 0, 0.94, 0.045, 0.045, [140, 104, 66]);
    g2.kutu(0.42, 0, -0.12, 0.17, 0.17, 0.17, TAS_KOYU);
    const [c, s] = [Math.cos(0.55), Math.sin(0.55)];
    for (const v of g2.k) g.k.push([v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c + 0.5, v[3] * c + v[5] * s, v[4], -v[3] * s + v[5] * c, ...v.slice(6)]);
    g.cadir(-0.62, 0.42, 0.18, 0.3, BEZ);
    g.cadir(-0.6, -0.4, 0.18, 0.3, BEZ);
    g.bayrak(-0.36, 0.42, 0.8, 0.4, 0.25);
  },
  /** Bayrak: ili kimin tuttuğunu yakında gösterir. */
  bayrak(g) {
    g.boru(0, 0, 0, 0.07, 0.05, 0.05, TAS, { n: 7 });
    g.bayrak(0, 0, 1.25, 0.78, 0.46);
  },
};
export const MAKETLER = Object.freeze(Object.keys(MODELLER));

/** Modelin köşe dizisi (test ve kurulum için): [[x, y, z, nx, ny, nz, r, g, b, a], ...]; üçü bir üçgen. */
export function maketKoseleri(ad) {
  const g = yazici();
  MODELLER[ad](g);
  return g.k;
}

/** Maket tamponları; kur(liste): örnekleri türe göre yükler; ciz(): bağlı programla çizer. */
export function maketleriKur(gl, tampon) {
  const tur = {};
  const kurTur = (ad) => {
    const k = maketKoseleri(ad);
    const b = new DataView(new ArrayBuffer(k.length * 28));
    k.forEach((v, i) => {
      for (let j = 0; j < 6; j++) b.setFloat32(i * 28 + j * 4, v[j], true);
      for (let j = 0; j < 4; j++) b.setUint8(i * 28 + 24 + j, v[6 + j]);
    });
    const v = gl.createVertexArray();
    gl.bindVertexArray(v);
    tampon(b.buffer);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 28, 24);
    const o = tampon(new Float32Array(9), gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW);
    for (const i of [3, 4, 5]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, i === 5 ? 1 : 4, gl.FLOAT, false, 36, (i - 3) * 16);
      gl.vertexAttribDivisor(i, 1);
    }
    gl.bindVertexArray(null);
    return { v, n: k.length, o, sayi: 0 };
  };
  return {
    /** Nine floats per instance: position (2), angle, scale, colour (3), phase, height fraction. */
    kur(liste) {
      for (const t of Object.values(tur)) t.sayi = 0;
      const grup = {};
      for (const m of liste) (grup[m.tur] ??= []).push(m);
      for (const [ad, l] of Object.entries(grup)) {
        const t = (tur[ad] ??= kurTur(ad));
        const v = new Float32Array(l.length * 9);
        l.forEach((m, i) => v.set([m.x, m.y, m.don ?? 0, m.olcek, ...(m.renk ?? [1, 1, 1]), m.evre ?? 0, m.yukselme ?? 1], i * 9));
        gl.bindBuffer(gl.ARRAY_BUFFER, t.o);
        gl.bufferData(gl.ARRAY_BUFFER, v, gl.DYNAMIC_DRAW);
        t.sayi = l.length;
      }
    },
    ciz(liste, golge) {
      for (const t of Object.values(tur)) {
        if (!t.sayi || t === tur.duman) continue;
        gl.bindVertexArray(t.v);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, t.n, t.sayi);
      }
      // Draw translucent smoke last so it never hides an opaque model.
      const d = tur.duman;
      if (golge || !d?.sayi) return;
      gl.depthMask(false);
      gl.bindVertexArray(d.v);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, d.n, d.sayi);
      gl.depthMask(true);
    },
  };
}
