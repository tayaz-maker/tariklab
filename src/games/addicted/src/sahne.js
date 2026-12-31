/* ADDICTED — sahne motoru: tam ekran piksel sahneler (akşam odası, sabah, olaylar, sonlar, açılış).
   Tuval düşük çözünürlükte çizilir, tam katla büyütülür. Pencere (#ov) altta durur; sahne V.alt çizgisine göre yerleşir. */
(function () {
  'use strict';
  const PX = window.ADX_PIX, IC = window.ADX_IC;
  const kis = (v, a, b) => Math.max(a, Math.min(b, v));
  const R = PX.R;
  const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
  const dokuOnb = new Map();
  function doku(ad, w, h, f) { let c = dokuOnb.get(ad); if (!c) { if (dokuOnb.size > 90) dokuOnb.clear(); c = tuval(w, h); f(c.getContext('2d')); dokuOnb.set(ad, c); } return c; }
  function boya(g) {
    const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
    const p = (x, y, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, 1, 1); };
    const kutu = (x, y, w, h, c, k) => { r(x, y, w, h, k || PX.OUT); r(x + 1, y + 1, w - 2, h - 2, c); r(x + 1, y + 1, w - 2, 1, PX.isk(c, 0.22)); r(x + 1, y + h - 2, w - 2, 1, PX.gol(c, 0.25)); };
    const gec = (x, y, w, h, a, b) => { x |= 0; y |= 0; w |= 0; h |= 0; if (w * h > 900) { const X = x & 7, Y = y & 7; g.drawImage(doku(['g', w, h, a, b, X, Y].join('|'), w + X, h + Y, (q) => gecCiz(boya(q).r, q, X, Y, w, h, a, b)), X, Y, w, h, x, y, w, h); return; } gecCiz(r, g, x, y, w, h, a, b); };
    const gecCiz = (r, g, x, y, w, h, a, b) => { for (let j = 0; j < h; j++) { const o = j / Math.max(1, h - 1), f = o * 8, i0 = Math.floor(f), kl = f - i0, c1 = PX.kar(a, b, i0 / 8), c2 = PX.kar(a, b, Math.min(1, (i0 + 1) / 8)); r(x, y + j, w, 1, c1); if (kl > 0.12) { g.fillStyle = c2; for (let i = 0; i < w; i++) if (PX.bayer(x + i, y + j) < kl) g.fillRect(x + i, y + j, 1, 1); } } };
    const dither = (x, y, w, h, c, o) => { x |= 0; y |= 0; w |= 0; h |= 0; if (w * h > 900) { const X = x & 7, Y = y & 7; g.drawImage(doku(['d', w, h, c, o, X, Y].join('|'), w + X, h + Y, (q) => { q.fillStyle = c; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (PX.bayer(X + i, Y + j) < o) q.fillRect(X + i, Y + j, 1, 1); }), X, Y, w, h, x, y, w, h); return; } g.fillStyle = c; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (PX.bayer(x + i, y + j) < o) g.fillRect((x + i) | 0, (y + j) | 0, 1, 1); };
    const daire = (cx, cy, rd, c) => { g.fillStyle = c; for (let j = -rd; j <= rd; j++) { const w = Math.round(Math.sqrt(Math.max(0, rd * rd + rd * 0.6 - j * j))); g.fillRect(Math.round(cx - w), Math.round(cy + j), w * 2 + 1, 1); } };
    return { g, r, p, kutu, gec, dither, daire };
  }
  const isikOnb = {};
  function isikSp(renk) {
    if (isikOnb[renk]) return isikOnb[renk];
    const c = tuval(64, 64), q = c.getContext('2d'), [a, b, d] = PX.rgb(renk), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, `rgba(${a},${b},${d},1)`); gr.addColorStop(0.45, `rgba(${a},${b},${d},.42)`); gr.addColorStop(1, `rgba(${a},${b},${d},0)`);
    q.fillStyle = gr; q.fillRect(0, 0, 64, 64); return (isikOnb[renk] = c);
  }
  // toplamalı parıltı
  function parla(g, x, y, r, renk, a, ry) { if (a <= 0) return; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, a); g.drawImage(isikSp(renk), x - r, y - (ry || r), r * 2, (ry || r) * 2); g.restore(); }

  /* ================= SES: yaşayan duman figürü ================= */
  const NB = 64, GR = new Float32Array(NB * NB);
  (function () {
    const kafes = (n, s) => { const L = []; for (let i = 0; i < n * n; i++) L.push(R(i * 1.7 + s)); return (x, y) => { const X = x * n / NB, Y = y * n / NB, i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v), a = (q, w) => L[((w % n + n) % n) * n + ((q % n + n) % n)]; return (a(i, j) * (1 - su) + a(i + 1, j) * su) * (1 - sv) + (a(i, j + 1) * (1 - su) + a(i + 1, j + 1) * su) * sv; }; };
    const k1 = kafes(8, 3), k2 = kafes(16, 91);
    for (let y = 0; y < NB; y++) for (let x = 0; x < NB; x++) GR[y * NB + x] = k1(x, y) * 0.65 + k2(x, y) * 0.35;
  })();
  const nz = (x, y) => GR[((y & 63) << 6) | (x & 63)];
  const u32 = (r, g, b, a) => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
  const POZ = {
    // sol el, sağ el, [dirsek dışa, dirsek yukarı]
    dur: [[-22, 30], [22, 30], [7, -4]], kucak: [[-31, 40], [31, 40], [15, 13]], uzan: [[-24, 36], [29, 44], [11, 6]], omuz: [[-26, 37], [26, 37], [9, 2]], dusun: [[-20, 32], [8, 70], [9, -10]],
    yuksel: [[-36, 86], [36, 86], [6, -8]], fisilda: [[-18, 32], [14, 76], [12, -8]], cagir: [[-20, 34], [27, 74], [8, -10]], tut: [[-40, 8], [40, 8], [8, 12]],
  };
  function SesFig(w, h, hiz) { // hiz 1: kollar beklemeden yerinde (kart kareleri birbirinden bağımsız çizilir)
    const c = tuval(w, h), q = c.getContext('2d'), im = q.createImageData(w, h), px = new Uint32Array(im.data.buffer), w2 = (w >> 1) + 2, h2 = (h >> 1) + 2, F = new Float32Array(w2 * h2);
    let son = -1; const el = POZ.dur.slice(0, 2).map((a) => a.slice()), dk = POZ.dur[2].slice(); const bas = { x: w / 2, y: 20 };
    function kemik(x1, y1, x2, y2, r1, r2) {
      x1 /= 2; y1 /= 2; x2 /= 2; y2 /= 2; r1 /= 2; r2 /= 2; // alan yarı çözünürlükte tutulur
      const m = Math.max(r1, r2) + 3.5, ax = Math.max(0, Math.floor(Math.min(x1, x2) - m)), bx = Math.min(w2 - 1, Math.ceil(Math.max(x1, x2) + m)), ay = Math.max(0, Math.floor(Math.min(y1, y2) - m)), by = Math.min(h2 - 1, Math.ceil(Math.max(y1, y2) + m));
      const dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy || 1, dr = r2 - r1;
      for (let y = ay; y <= by; y++) { const py = (y - y1) * dy; for (let x = ax, i = y * w2 + ax; x <= bx; x++, i++) {
        let o = ((x - x1) * dx + py) / L; o = o < 0 ? 0 : o > 1 ? 1 : o; const ex = x - x1 - dx * o, ey = y - y1 - dy * o, d = (Math.sqrt(ex * ex + ey * ey) - r1 - dr * o) * 2, f = F[i], a = f > d ? f - d : d - f, mn = f < d ? f : d;
        if (a < 5) { const e = (5 - a) / 5; F[i] = mn - e * e * 1.25; } else F[i] = mn;
      } }
    }
    // o: t, renk, olcek, poz, eller, agiz, bak, kirp, erime, kizgin, egil
    function ciz(o) {
      const t = o.t; if (Math.abs(t - son) < 0.058 && son >= 0) return c; son = t;
      const s = o.olcek || 1, cx = w / 2, ty = h - 1, sal = Math.sin(t * 0.9) * 2 + (o.titre ? Math.sin(t * 40) * o.titre : 0), nf = Math.sin(t * 1.7), eg = o.egil || 0;
      F.fill(99);
      const X = (x) => cx + x * s, Y = (y) => ty - y * s;
      const k = (x1, y1, x2, y2, r1, r2) => kemik(X(x1), Y(y1), X(x2), Y(y2), r1 * s, r2 * s);
      const ox = sal * 0.6 + eg * 0.4, oy = 62 + nf * 0.8, hx = sal * 0.8 + eg, hy = 81 + nf * 0.6 + (o.basY || 0);
      k(0, 2, sal * 0.3, 32, 18, 12); k(sal * 0.3, 32, ox, 58 + nf * 0.6, 12, 11.5); k(ox - 11, oy - 2, ox + 11, oy - 2, 6, 6); k(ox, 58, hx, 74, 11, 7.5); k(hx, hy - 4, hx, hy + 3, 8.6, 9.6);
      // sönmüş mum: başından ince ince tüter
      { const u = o.tut == null ? 1 : o.tut, a1 = Math.sin(t * 1.5) * 2.4, a2 = Math.sin(t * 1.9 + 1.1) * 4.6, a3 = Math.sin(t * 2.3 + 2.3) * 7; k(hx, hy + 7, hx + a1 + 1, hy + 7 + 9 * u, 7, 4.4); k(hx + a1 + 1, hy + 7 + 9 * u, hx + a2 - 1, hy + 7 + 18 * u, 4.4, 2.5); k(hx + a2 - 1, hy + 7 + 18 * u, hx + a3, hy + 7 + 28 * u, 2.5, 0.9); k(hx - 4, hy + 6, hx - 7 + a1, hy + 7 + 11 * u, 3.4, 0.8); k(hx + 5, hy + 5, hx + 8 + a2 * 0.5, hy + 7 + 13 * u, 3.2, 0.7); }
      const hd = o.eller || POZ[o.poz] || POZ.dur, hk = hd[2] || [7, -4]; for (let j = 0; j < 2; j++) dk[j] += (hk[j] - dk[j]) * (hiz || 0.22);
      for (let i = 0; i < 2; i++) { const kv = Math.sin(t * 1.1 + i * 3); k(i ? 8 : -8, 0, (i ? 17 : -17) + kv * 2, 13 + kv, 5, 1.6); }
      for (let i = 0; i < 2; i++) {
        for (let j = 0; j < 2; j++) el[i][j] += (hd[i][j] - el[i][j]) * (hiz || 0.22);
        const yn = i ? 1 : -1, ex = el[i][0] + ox * 0.5, ey = el[i][1] + Math.sin(t * 1.3 + i * 2) * 1.2, sx = ox + yn * 15, dx = (sx + ex) / 2 + yn * dk[0], dy = (oy + ey) / 2 + dk[1];
        k(sx, oy, dx, dy, 5.2, 4); k(dx, dy, ex, ey, 4, 3);
        const ay = ey > oy + 6 ? 1 : -1;
        for (let f = -1; f <= 1; f++) k(ex, ey, ex + f * 3 + yn * 1.2, ey + ay * (6.5 - Math.abs(f)) + Math.sin(t * 3 + f + i) * 0.6, 1.7, 0.7);
      }
      const [ar, ag, ab] = o.renk, kenar = u32(ar, ag, ab, 255), kenar2 = u32(ar * 0.55, ag * 0.5, ab * 0.6, 255), koyu = u32(11, 5, 22, 255), koyu2 = u32(24, 12, 46, 255), ic1 = u32(18 + ar * 0.2, 9 + ag * 0.16, 34 + ab * 0.18, 255), duman = u32(ar * 0.6, ag * 0.55, ab * 0.7, 120);
      const t1 = (t * 9) | 0, t2 = (t * 21) | 0, er = o.erime || 0, taban = 20 * s;
      for (let y = 0; y < h; y++) {
        const yy = (ty - y) / (100 * s), A = 3.2 + 8 * Math.max(0, 0.5 - yy), alt = ty - y < taban ? (ty - y) / taban : 1, s0 = (y >> 1) * w2, s1 = y & 1 ? s0 + w2 : s0;
        for (let x = 0; x < w; x++) {
          const i = y * w + x, q = x >> 1, q1 = x & 1 ? q + 1 : q; let f = (F[s0 + q] + F[s0 + q1] + F[s1 + q] + F[s1 + q1]) * 0.25; px[i] = 0; if (f > 8) continue;
          const n = nz(x, y + t1), n2 = nz(x * 2 + 11, y * 2 + t2); f += (n - 0.5) * A + (n2 - 0.5) * 2.4 + er * 16 * (n2 - 0.15);
          if (alt < 1 && PX.bayer(x, y) > alt * 1.15) continue;
          if (f < 0) px[i] = f > -1.35 ? (n > 0.42 ? kenar : kenar2) : f > -2.7 && PX.bayer(x, y) < 0.5 ? kenar2 : n2 > 0.72 ? ic1 : n2 > 0.56 ? koyu2 : koyu;
          else if (f < 3.6 && PX.bayer(x, y) < (1 - f / 3.6) * 0.75 * n) px[i] = duman;
        }
      }
      // yüz
      const gx = X(hx), gy = Y(hy) + 1, bk = o.bak || [0, 0], ac = Math.max(0, 1 - (o.kirp || 0)), kz = o.kizgin || 0;
      bas.x = gx; bas.y = gy;
      const nk = (x, y, v) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < w && y < h) px[y * w + x] = v; };
      // gözler: iki uzun kor; bakışı içindeki parlak nokta gezdirir
      const korA = u32(255, 240, 208, 255), korB = u32(Math.min(255, ar * 0.7 + 90), Math.min(255, ag * 0.7 + 62), Math.min(255, ab * 0.7 + 50), 255), korC = u32(ar * 0.62, ag * 0.42, ab * 0.5, 255);
      if (er < 0.75) for (const yn of [-1, 1]) {
        const ex = gx + yn * 4.1 * s, gw = (1.75 - kz * 0.25) * s, gh = Math.max(0.35, (3.7 - kz * 0.7) * s * ac);
        for (let j = -Math.ceil(gh) - 1; j <= Math.ceil(gh) + 1; j++) {
          const v = j / gh, dr = gw * (v < 0 ? 1 + v * 0.62 : 1 - v * 0.18), kay = -yn * v * (0.5 + kz * 1.5) * s; // yukarı doğru sivrilir, öfkede içe eğilir
          for (let i = -Math.ceil(gw) - 2; i <= Math.ceil(gw) + 2; i++) { const u = (i - kay) / Math.max(0.5, dr), d = u * u + v * v; if (d < 1) { const ix = (i - kay - bk[0] * 0.75 * s) / Math.max(0.5, dr * 0.72), iy = (j - bk[1] * 1.1 * s) / (gh * 0.55); nk(ex + i, gy + j, ix * ix + iy * iy < 1 ? korA : korB); } else if (d < 1.95) nk(ex + i, gy + j, korC); }
        }
      }
      // ağız: dumanda açılan yarık; konuşunca içi kor gibi yanar
      const ag2 = kis(o.agiz || 0, 0, 1), mw = (4.6 + ag2 * 1.4) * s, my = gy + 6.6 * s;
      if (er < 0.7) for (let i = -Math.round(mw); i <= Math.round(mw); i++) {
        const u = i / mw, kv = 1 - u * u, ust = my - u * u * (1.6 + (o.gul ? 1.6 : 0.4)) * s + Math.sin(i * 1.7) * 0.35 * s, by = 1 + kv * 4.6 * ag2 * s;
        for (let j = 0; j < by; j++) { const o2 = j / Math.max(1, by); nk(gx + i, ust + j, ag2 < 0.1 ? (nz((i + 40) * 3, t1) > 0.36 ? korB : korC) : o2 < 0.3 || Math.abs(u) > 0.78 ? korC : o2 < 0.68 ? korB : korA); }
      }
      q.putImageData(im, 0, 0); return c;
    }
    return { c, w, h, ciz, bas };
  }

  /* ================= MOTOR ================= */
  let cv, g, B, W = 160, H = 120, K = 3, raf = 0, son = 0, t0 = 0, acik = null, veri = {}, sars = 0, sarsY = 0, flas = null, alt = 0, altH = 0, perde = 0, perdeH = 0, gecisCb = null;
  const V = { w: 160, h: 120, cx: 80, ust: 0, alt: 80, dar: false };
  const SAHNE = {};
  const stat = new Map(); // durağan katman önbelleği
  function duragan(ad, w, h, f) { const a = `${ad}|${w}|${h}`; let c = stat.get(a); if (!c) { if (stat.size > 14) stat.clear(); c = tuval(w, h); f(boya(c.getContext('2d')), w, h); stat.set(a, c); } return c; }
  // duragan katmanı sahnenin ortasına göre basar; orta kaydıysa (yatay telefon) katman iki kat geniş çizilir
  const UST = 240; // duragan katmanda taban çizgisinin üstündeki yükseklik
  function katman(g2, ad, w, h, b, cx, f) { if (cx === Math.round(w / 2)) g2.drawImage(duragan(ad, w, UST + h, f), 0, b - UST); else g2.drawImage(duragan(ad, w * 2, UST + h, f), cx - w, b - UST); }
  const azHareket = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  function olcek() {
    const w = window.innerWidth, h = window.innerHeight;
    K = w < h ? kis(Math.floor(w / 128), 2, 5) : kis(Math.floor(h / 200), 2, 6);
    W = Math.ceil(w / K); H = Math.ceil(h / K);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; cv.style.width = W * K + 'px'; cv.style.height = H * K + 'px'; g = cv.getContext('2d'); g.imageSmoothingEnabled = false; B = boya(g); }
    V.w = W; V.h = H; V.cx = Math.round(W / 2); V.gen = W; V.dar = W < 200; V.k = K;
  }
  let cxS = 0, cxH = 0; // yatay telefonda pencere sağda durur; sahnenin ortası boş kalan alana kayar
  function altCizgi() {
    const m = document.querySelector('#ov.on.sah .modal'); let y = window.innerHeight; cxH = W / 2;
    if (m) { const r = m.getBoundingClientRect(); if (r.left + r.width / 2 > window.innerWidth * 0.6) cxH = r.left / 2 / K; else y = r.top + 3; } altH = kis(y / K, H * 0.24, H);
  }
  function kare(now) {
    if (!acik) { raf = 0; return; }
    raf = requestAnimationFrame(kare);
    if (document.hidden) { son = now; return; }
    const dt = Math.min(0.05, (now - (son || now)) / 1000); son = now; const t = (now - t0) / 1000;
    olcek(); altCizgi(); alt += (altH - alt) * Math.min(1, dt * 7); if (Math.abs(alt - altH) < 0.6) alt = altH; V.alt = Math.round(alt); cxS += (cxH - cxS) * Math.min(1, dt * 7); if (Math.abs(cxS - cxH) < 0.6) cxS = cxH; V.cx = Math.round(cxS); V.gen = Math.min(W, 2 * Math.min(V.cx, W - V.cx)); // pencere yandayken yazıya kalan genişlik
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    if (sars > 0.2 && !azHareket()) { g.translate(Math.round((Math.random() * 2 - 1) * sars), Math.round((Math.random() * 2 - 1) * sars)); sars *= Math.pow(0.02, dt); } else sars = 0;
    // çizim hatası oyunu kilitlemesin: hata bir kez bildirilir, sahne kapanır, pencere çalışmaya devam eder
    try { SAHNE[acik.ad].ciz(g, B, V, t, dt, veri); } catch (e) { setTimeout(() => { throw e; }, 0); SH.kapat(); const ov = document.getElementById('ov'); if (ov) ov.classList.remove('sah'); return; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    if (flas) { flas.a -= dt / flas.s; if (flas.a <= 0) flas = null; else { g.globalAlpha = flas.a; g.fillStyle = flas.renk; g.fillRect(0, 0, W, H); g.globalAlpha = 1; } }
    if (perde !== perdeH) { perde += Math.sign(perdeH - perde) * dt * 3.4; if (Math.abs(perde - perdeH) < 0.06) perde = perdeH; }
    if (perde > 0) { g.fillStyle = '#05020c'; if (perde >= 1) g.fillRect(0, 0, W, H); else for (let y = 0; y < H; y += 1) for (let x = (y & 1); x < W; x += 1) if (PX.bayer(x, y) < perde) g.fillRect(x, y, 1, 1); }
    if (perde === perdeH && gecisCb) { const f = gecisCb; gecisCb = null; f(); }
  }
  const SH = {
    SAHNE, V, SesFig, boya, tuval, doku, parla, duragan, katman, POZ, kis,
    kur() { cv = document.getElementById('sahne'); if (cv) olcek(); },
    // sahneyi aç ya da verisini tazele; aynı sahne açıksa kesinti olmaz
    ac(ad, v) {
      if (!cv) SH.kur(); if (!cv || !SAHNE[ad]) return false;
      const yeni = !acik || acik.ad !== ad || (v && v.anahtar !== veri.anahtar);
      veri = yeni ? { ...(v || {}) } : Object.assign(veri, v || {});
      if (yeni) { const ilk = !acik; acik = { ad }; t0 = performance.now(); if (SAHNE[ad].ac) SAHNE[ad].ac(veri, V); if (ilk) { olcek(); altCizgi(); alt = altH; cxS = cxH; } perde = 1; perdeH = 0; gecisCb = null; }
      document.body.classList.add('sahneli'); if (window.WORLD) window.WORLD.durdu = true;
      if (!raf) { son = 0; raf = requestAnimationFrame(kare); }
      requestAnimationFrame(altCizgi); return true;
    },
    veri(v) { Object.assign(veri, v); return veri; },
    acikMi: (ad) => !!acik && (!ad || acik.ad === ad),
    kapat() { if (!acik) return; acik = null; document.body.classList.remove('sahneli'); if (window.WORLD) window.WORLD.durdu = false; if (g) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); } },
    sars(n) { sars = Math.max(sars, n); },
    flas(renk, s, a) { if (!azHareket() || (a || 0.6) < 0.35) flas = { renk, s: s || 0.4, a: a || 0.6 }; },
    karart(cb) { if (!acik) return cb && cb(); perdeH = 1; gecisCb = () => { perdeH = 0; cb && cb(); }; },
    ekrandan(x, y) { return [x / K, y / K]; },
    kat: () => K, azHareket,
    // bir sahneyi verilen tuvale tek kare çizer (son kartı, küçük resim)
    resim(ad, w, h, v, t) { const c = tuval(w, h), q = c.getContext('2d'); q.imageSmoothingEnabled = false; const vv = { w, h, cx: Math.round(w / 2), ust: 0, alt: h, dar: w < 200, k: 1 }; if (SAHNE[ad].ac) SAHNE[ad].ac(v || {}, vv); SAHNE[ad].ciz(q, boya(q), vv, t == null ? 6 : t, 0.016, v || {}); return c; },
  };

  /* ================= ortak parçalar ================= */
  const AURA = { alkol: '#ffb347', esrar: '#a8d870', bonzai: '#c4f53a', kokain: '#dfe8ff', eroin: '#e0804a', buz: '#5fe3ff', ekstazi: '#ff74d4', ketamin: '#8a94ff', xanax: '#a9d8ea', lirika: '#ffdd55', bahis: '#62f08e', porno: '#ff6f8f' };
  SH.aura = (md) => AURA[md] || '#a678ff';
  // Ses'in rengi: menekşe öz + maddenin tonu
  SH.sesRenk = (md) => PX.rgb(PX.kar('#a678ff', AURA[md] || '#a678ff', 0.55));
  function kisi(g2, o, x, y, kare2, sol, t) {
    if (!o) return; x = Math.round(x); y = Math.round(y);
    const s = PX.kisiSayfa(o), m = s.meta[kare2] || s.meta.on0, KW = PX.KW, KH = PX.KH;
    if (sol) { g2.save(); g2.translate(x, 0); g2.scale(-1, 1); g2.drawImage(s.c, m.i * KW, 0, KW, KH, -9, y - 29, KW, KH); g2.restore(); } else g2.drawImage(s.c, m.i * KW, 0, KW, KH, x - 9, y - 29, KW, KH);
    if (m.goz && (((t || 0) * 0.5 + (o.seed || 0) * 1.7) % 4.3) < 0.12) { g2.fillStyle = o.ten; for (const [gx, gy] of m.goz) g2.fillRect(sol ? x + 8 - gx : x - 9 + gx, y - 29 + gy, 1, 1); }
  }
  SH.kisi = kisi; SH.isik = isikSp;
  const giysi = (id) => (window.WORLD && window.WORLD.kiyafet ? window.WORLD.kiyafet(id) : null);
  SH.giysi = giysi;
  // gökyüzü + şehir penceresi
  function gokRenk(d) {
    const s = d.saat == null ? 21 : d.saat, kapali = d.hava === 'yagmur' || d.hava === 'bulut' || d.hava === 'sis';
    if (s >= 20 || s < 6) return kapali ? ['#12101f', '#241f38'] : ['#0b0a24', '#2a2356'];
    if (s >= 17) return kapali ? ['#4a4260', '#8a6a78'] : ['#5a3a78', '#f29a62'];
    if (s < 10) return kapali ? ['#5f6b80', '#8d96a6'] : ['#6ea8dc', '#ffd9b0'];
    return kapali ? ['#66738a', '#98a2b4'] : ['#5fb0ea', '#bfe6fa'];
  }
  SH.gokRenk = gokRenk;
  function pencere(P, x, y, w, h, d, t) {
    const [a, b] = gokRenk(d), s = d.saat == null ? 21 : d.saat, gece = s >= 20 || s < 6;
    P.r(x - 3, y - 3, w + 6, h + 6, '#2a1c30'); P.r(x - 2, y - 2, w + 4, h + 4, '#6a5470');
    for (let j = 0; j < h; j++) P.r(x, y + j, w, 1, PX.kar(a, b, Math.round((j / h) * 8) / 8));
    if (gece && d.hava !== 'yagmur' && d.hava !== 'bulut') { for (let i = 0; i < 12; i++) if (Math.sin(t * 1.7 + i * 3) > -0.5) P.p(x + 1 + R(i) * (w - 3), y + 1 + R(i + 9) * h * 0.5, i % 4 ? '#c9c4ff' : '#fff8d0'); P.daire(x + w - 9, y + 8, 3, '#fff2c8'); P.daire(x + w - 7, y + 7, 2, PX.kar(a, b, 0.1)); }
    for (let i = 0; i < w; i += 6) { const bh = 6 + Math.floor(R(i + 5) * h * 0.42); P.r(x + i, y + h - bh, 6, bh, gece ? '#120c26' : '#54506e'); for (let j = 2; j < bh - 1; j += 3) for (let k = 1; k < 5; k += 2) if (R(i * 7 + j * 3 + k) > (gece ? 0.5 : 0.9) && Math.sin(t * 0.4 + i + j * 2 + k) > -0.86) P.p(x + i + k, y + h - bh + j, R(i + j + k) > 0.8 ? '#8fb8ff' : '#ffcf7a'); }
    if (d.hava === 'yagmur') for (let i = 0; i < 16; i++) { const rx = x + ((i * 7.3 + t * 9) % w), ry = y + ((i * 13 + t * 70) % (h - 2)); P.p(rx, ry, '#aebcf0'); P.p(rx, ry + 1, '#7a88c4'); }
    if (d.hava === 'kar') for (let i = 0; i < 16; i++) P.p(x + ((i * 9 + Math.sin(t + i) * 3 + 60) % w), y + ((i * 11 + t * 11) % h), '#f4f6ff');
    P.r(x + (w >> 1), y, 1, h, '#6a5470'); P.r(x, y + Math.round(h * 0.4), w, 1, '#6a5470'); P.r(x - 4, y + h + 3, w + 8, 2, '#8a7490');
  }
  SH.pencere = pencere;
  // ışık haritası: karanlık + delikler + renkli parıltı
  let lm, lq;
  function isiklandir(g2, w, h, tint, a, L) {
    if (!lm || lm.width !== w || lm.height !== h) { lm = tuval(w, h); lq = lm.getContext('2d'); }
    lq.globalCompositeOperation = 'source-over'; lq.globalAlpha = 1; lq.clearRect(0, 0, w, h); lq.fillStyle = `rgba(${tint},${a})`; lq.fillRect(0, 0, w, h);
    lq.globalCompositeOperation = 'destination-out'; for (const [x, y, r, , gc, ry] of L) { lq.globalAlpha = Math.min(1, gc); lq.drawImage(isikSp('#ffffff'), x - r, y - (ry || r), r * 2, (ry || r) * 2); }
    g2.drawImage(lm, 0, 0); g2.save(); g2.globalCompositeOperation = 'lighter'; for (const [x, y, r, renk, , ry, p] of L) if (renk && p) { g2.globalAlpha = Math.min(1, p); g2.drawImage(isikSp(renk), x - r, y - (ry || r), r * 2, (ry || r) * 2); } g2.restore();
  }
  SH.isiklandir = isiklandir;

  /* ================= gecenin etkisi: birkaç saniye açılır, sonra bedeli kalır ================= */
  let kp, kq, izT, izQ;
  const kopyala = (c, w, h) => { if (!kp || kp.width !== w || kp.height !== h) { kp = tuval(w, h); kq = kp.getContext('2d'); kq.imageSmoothingEnabled = false; } kq.globalAlpha = 1; kq.globalCompositeOperation = 'copy'; kq.drawImage(c, 0, 0); kq.globalCompositeOperation = 'source-over'; return kp; };
  const satirKay = (g2, c, w, h, f, n) => { for (let y = 0; y < h; y += n) { const k = Math.round(f(y)); if (k) { g2.drawImage(c, 0, y, w, n, k, y, w, n); g2.drawImage(c, k > 0 ? 0 : w - 1, y, 1, n, k > 0 ? 0 : w + k, y, Math.abs(k), n); } } };
  const renkle = (g2, w, h, r, a, ks) => { g2.save(); g2.globalCompositeOperation = ks || 'source-over'; g2.globalAlpha = a; g2.fillStyle = r; g2.fillRect(0, 0, w, h); g2.restore(); };
  const ETKI = {
    alkol(g2, w, h, t, a) { let c = kopyala(g2.canvas, w, h); satirKay(g2, c, w, h, (y) => Math.sin(y * 0.035 + t * 1.3) * 5 * a, 2); c = kopyala(g2.canvas, w, h); g2.globalAlpha = 0.34 * a; g2.drawImage(c, Math.round(Math.sin(t * 0.9) * 7 * a), Math.round(Math.cos(t * 0.7) * 2)); g2.globalAlpha = 1; renkle(g2, w, h, '#ffb347', 0.1 * a); },
    esrar(g2, w, h, t, a) { if (!izT || izT.width !== w || izT.height !== h) { izT = tuval(w, h); izQ = izT.getContext('2d'); izQ.drawImage(g2.canvas, 0, 0); } g2.globalAlpha = 0.62 * a; g2.drawImage(izT, 0, 0); g2.globalAlpha = 1; izQ.globalCompositeOperation = 'copy'; izQ.drawImage(g2.canvas, 0, 0); const c = kopyala(g2.canvas, w, h); satirKay(g2, c, w, h, (y) => Math.sin(y * 0.02 + t * 0.6) * 3 * a, 3); renkle(g2, w, h, '#86b45a', 0.14 * a); for (let i = 0; i < 7; i++) { g2.globalAlpha = 0.16 * a; g2.drawImage(isikSp('#c8e0a8'), ((i * 53 + t * 7) % (w + 90)) - 70, h * 0.2 + i * 12 + Math.sin(t * 0.5 + i) * 7, 90, 44); } g2.globalAlpha = 1; },
    bonzai(g2, w, h, t, a) { const c = kopyala(g2.canvas, w, h), k = Math.floor(t * 9); for (let i = 0; i < 9; i++) if (R(k * 3 + i) > 0.45) { const y = (R(k + i * 7) * h) | 0, n = 3 + ((R(k + i) * 13) | 0), dx = Math.round((R(k * 5 + i) - 0.5) * 34 * a); g2.drawImage(c, 0, y, w, n, dx, y, w, n); } renkle(g2, w, h, R(k) > 0.72 ? '#c4f53a' : '#1a2a00', (R(k) > 0.72 ? 0.2 : 0.26) * a); },
    kokain(g2, w, h, t, a) { const c = kopyala(g2.canvas, w, h), n = Math.max(0, Math.sin(t * 9)) ** 6 * 0.05 * a; g2.drawImage(c, -w * n, -h * n, w * (1 + 2 * n), h * (1 + 2 * n)); renkle(g2, w, h, '#ffffff', 0.34 * a, 'overlay'); renkle(g2, w, h, '#9ab8ff', 0.12 * a); for (let i = 0; i < 12; i++) if (R(Math.floor(t * 14) + i * 9) > 0.6) { g2.fillStyle = '#ffffff'; g2.fillRect(R(Math.floor(t * 14) + i) * w, R(i + Math.floor(t * 14) * 3) * h, 1 + R(i) * 14, 1); } },
    eroin(g2, w, h, t, a) { const c = kopyala(g2.canvas, w, h); for (let x = 0; x < w; x += 2) { const k = Math.round((Math.sin(x * 0.11 + t * 0.4) + Math.sin(x * 0.037) + 2) * 4 * a); g2.drawImage(c, x, 0, 2, h, x, k, 2, h); } renkle(g2, w, h, '#7a2c0c', 0.3 * a); for (let i = 0; i < 3; i++) { g2.globalAlpha = 0.5 * a; g2.drawImage(isikSp('#0a0204'), -w * 0.4, -h * 0.55 + i * 6, w * 1.8, h * 0.8); g2.drawImage(isikSp('#0a0204'), -w * 0.4, h * 0.72, w * 1.8, h * 0.8); } g2.globalAlpha = 1; },
    buz(g2, w, h, t, a) { const c = kopyala(g2.canvas, w, h), k = Math.floor(t * 16); for (let i = 0; i < 14; i++) if (R(k + i * 11) > 0.5) { const y = (R(k * 7 + i) * h) | 0; g2.drawImage(c, 0, y, w, 2, Math.round((R(k + i * 3) - 0.5) * 16 * a), y, w, 2); } g2.save(); g2.globalCompositeOperation = 'lighter'; g2.globalAlpha = 0.2 * a; g2.drawImage(c, 2, 0); g2.restore(); renkle(g2, w, h, '#3ac8ff', 0.17 * a); for (let y = 0; y < h; y += 3) { g2.fillStyle = `rgba(0,10,30,${0.2 * a})`; g2.fillRect(0, y, w, 1); } },
    ekstazi(g2, w, h, t, a) { const c = kopyala(g2.canvas, w, h); satirKay(g2, c, w, h, (y) => Math.sin(y * 0.09 + t * 2.6) * 2.4 * a, 2); ['#ff4ac0', '#5a8aff', '#ffd34a', '#7affc0'].forEach((r, i) => parla(g2, w / 2 + Math.cos(t * 0.8 + i * 1.6) * w * 0.4, h * 0.3 + Math.sin(t * 1.1 + i * 2) * h * 0.2, w * 0.36, r, 0.4 * a)); for (let i = 0; i < 26; i++) if (Math.sin(t * 6 + i * 2.1) > 0.4) { g2.fillStyle = ['#fff', '#ff9ae4', '#9ad0ff'][i % 3]; g2.fillRect((R(i) * w) | 0, ((R(i + 5) * h + t * 8) % h) | 0, 1, 1); } },
    ketamin(g2, w, h, t, a) { const c = kopyala(g2.canvas, w, h); renkle(g2, w, h, '#0c0a2a', 0.8 * a); for (let i = 0; i < 5; i++) { const k = (1 - i * 0.17 + Math.sin(t * 0.8) * 0.02) * (1 - 0.12 * a) + (1 - a) * i * 0.17, x = w / 2 - (w * k) / 2 + Math.sin(t * 0.7 + i * 0.6) * i * 4 * a, y = h * 0.34 - h * 0.34 * k + Math.cos(t * 0.6 + i * 0.6) * i * 3 * a; g2.globalAlpha = 1 - i * 0.1; g2.drawImage(c, x, y, w * k, h * k); g2.globalAlpha = 1; } renkle(g2, w, h, '#4a4ae0', 0.2 * a); },
    xanax(g2, w, h, t, a) { const c = kopyala(g2.canvas, w, h), k = 1 + Math.round(2 * a), u = tuval(w / k, h / k), q = u.getContext('2d'); q.drawImage(c, 0, 0, u.width, u.height); g2.save(); g2.imageSmoothingEnabled = true; g2.globalAlpha = 0.75 * a; g2.drawImage(u, 0, 0, w, h); g2.restore(); renkle(g2, w, h, '#8aa8b4', 0.5 * a, 'saturation'); renkle(g2, w, h, '#a9d8ea', 0.1 * a); const kap = Math.max(0, Math.sin(t * 0.9)) ** 5 * h * 0.3 * a; g2.fillStyle = '#05030a'; g2.fillRect(0, 0, w, kap); },
    lirika(g2, w, h, t, a) { const c = kopyala(g2.canvas, w, h); g2.save(); g2.translate(w / 2, h * 0.4); g2.rotate(Math.sin(t * 0.8) * 0.055 * a); g2.translate(-w / 2, -h * 0.4); g2.drawImage(c, 0, 0); g2.globalAlpha = 0.36 * a; g2.drawImage(c, 0, Math.round(-6 * a + Math.sin(t) * 2)); g2.restore(); renkle(g2, w, h, '#ffdd55', 0.13 * a); },
    porno(g2, w, h, t, a) { const c = kopyala(g2.canvas, w, h), k = Math.round((t * 26 * a) % h); g2.drawImage(c, 0, -k); g2.drawImage(c, 0, h - k); renkle(g2, w, h, '#12040c', 0.42 * a); parla(g2, w / 2, h * 1.02, w * 0.75, '#7aa0ff', 0.5 * a); for (let i = 0; i < 12; i++) { const kw = Math.round(w / 3 - 8), kh = 26, x = 5 + (i % 3) * Math.round(w / 3), y = (((Math.floor(i / 3) * 34 - t * (30 + (i % 3) * 9)) % (h + 40)) + h + 40) % (h + 40) - 30; g2.globalAlpha = 0.42 * a; g2.fillStyle = i % 4 ? '#3a1830' : '#5a2444'; g2.fillRect(x, y | 0, kw, kh); g2.fillStyle = '#ff6f8f'; g2.fillRect(x, (y | 0) + kh - 2, Math.round(kw * R(i * 5)), 2); g2.globalAlpha = 0.7 * a; g2.fillStyle = '#ffd6de'; const ox = x + (kw >> 1) - 2, oy = (y | 0) + 9; for (let j = 0; j < 4; j++) g2.fillRect(ox + j, oy + j, 1, 7 - j * 2); } g2.globalAlpha = 1; },
    bahis(g2, w, h, t, a) { renkle(g2, w, h, '#02140a', 0.5 * a); for (let i = 0; i < 26; i++) { const y = (R(i) * h + t * (22 + R(i + 4) * 40)) % (h + 10) - 8, art = R(i + Math.floor(t / 2)) > 0.72; g2.globalAlpha = 0.75 * a; PX.yaz(g2, art ? '+' + (1 + ((R(i * 3) * 9) | 0)) + '00' : '-' + (1 + ((R(i * 7) * 9) | 0)) + '00', (R(i + 9) * w - 8) | 0, y | 0, art ? '#62f08e' : '#ff4a6a', i % 3 > 0); } g2.globalAlpha = 1; },
  };
  SH.ETKI = ETKI;
  // zarf: açılır, tutar, söner; ardından renk çekilir
  function etki(g2, w, h, t, madde, guc) { const a = kis(t / 1.1, 0, 1) * (t < 4.2 ? 1 : Math.max(0.22, 1 - (t - 4.2) / 2.6)) * (guc == null ? 1 : guc); if (azHareket()) { renkle(g2, w, h, AURA[madde] || '#a678ff', 0.16 * a); return; } (ETKI[madde] || ETKI.alkol)(g2, w, h, t, a); const b = kis((t - 4.4) / 2.4, 0, 1) * 0.72; if (b > 0) { renkle(g2, w, h, '#4a4658', b, 'saturation'); renkle(g2, w, h, '#06030e', b * 0.42); } }
  SH.etki = etki;

  /* ================= SAHNE: akşam odası ================= */
  function odaDuragan(P, w, h) {
    const b = UST, cx = Math.round(w / 2);
    P.gec(0, 0, w, b - 30, '#2c1f42', '#4a3560');
    for (let x = cx % 12; x < w; x += 12) { P.r(x, 0, 1, b - 30, '#3b2a52'); P.r(x + 6, 0, 1, b - 30, '#51406a'); }
    for (let y = 8; y < b - 50; y += 14) for (let x = (cx % 12) + ((y / 14) % 2 ? 3 : 9); x < w; x += 12) { P.p(x, y, '#6a5288'); P.p(x - 1, y + 1, '#59447a'); P.p(x + 1, y + 1, '#59447a'); P.p(x, y + 2, '#59447a'); }
    P.r(0, b - 48, w, 18, '#3a2640'); P.r(0, b - 48, w, 1, '#7a5a78'); P.r(0, b - 47, w, 1, '#241730'); for (let x = cx % 16; x < w; x += 16) { P.r(x, b - 44, 12, 11, '#443050'); P.r(x, b - 44, 12, 1, '#2a1a34'); P.r(x + 11, b - 44, 1, 11, '#5a4264'); }
    P.r(0, b - 30, w, 2, '#1a1022');
    for (let y = b - 28, i = 0; y < h; y += 5 + (i >> 1), i++) { const kh = 5 + (i >> 1); const u = Math.min(1, i / 16), kr = (c) => PX.kar(c, '#120a1a', u * 0.72); P.r(0, y, w, kh, kr(i % 2 ? '#5a3a34' : '#603f37')); P.r(0, y + kh - 1, w, 1, kr('#44292a')); if (i < 9) P.r(0, y, w, 1, kr('#6e4a40')); for (let x = (i * 67) % 131; x < w; x += 131) { P.r(x, y, 1, kh, kr('#44292a')); P.p(x + 2, y + (kh >> 1), kr('#2e1b1e')); } }
    // halı
    for (let j = 0; j < 26; j++) { const hw = 60 + j * 0.7; P.r(cx - hw, b - 14 + j, hw * 2, 1, j === 0 || j === 25 ? '#c98a5a' : j % 5 === 2 ? '#8a3a58' : '#6a2c50'); } for (let i = -6; i <= 6; i++) { P.p(cx + i * 9, b - 9, '#e8b070'); P.p(cx + i * 9, b + 6, '#e8b070'); }
    // kitaplık (geniş ekran)
    { const x = cx - 142; P.kutu(x, b - 104, 40, 78, '#4a2f2c'); const kit = ['#c0392b', '#2f7a5a', '#d8a040', '#3a5aa0', '#8a4a9a', '#d8d0c4', '#b85a3a']; for (let k = 0; k < 4; k++) { P.r(x + 3, b - 101 + k * 18, 34, 15, '#20131c'); for (let i = 0, q = x + 4; q < x + 33; i++) { const kw = 2 + Math.floor(R(k * 11 + i) * 3), kh = 8 + Math.floor(R(k * 5 + i * 3) * 6); if (R(k * 3 + i * 7) > 0.12) { P.r(q, b - 86 + k * 18 - kh, kw, kh, kit[(i + k * 3) % 7]); P.r(q, b - 86 + k * 18 - kh, 1, kh, PX.isk(kit[(i + k * 3) % 7], 0.25)); } q += kw + 1; } } }
    // kapı (geniş ekran)
    { const x = cx + 104; P.kutu(x - 3, b - 98, 38, 70, '#2a1a26'); P.r(x, b - 95, 32, 67, '#6a4436'); P.kutu(x + 4, b - 90, 24, 24, '#5a382c', '#4a2c24'); P.kutu(x + 4, b - 61, 24, 28, '#5a382c', '#4a2c24'); P.r(x + 27, b - 62, 2, 3, '#e8c070'); }
    // mutfak geçişi (çok geniş ekran)
    { const x = cx + 158; P.kutu(x, b - 100, 34, 72, '#c4ccd4'); P.r(x + 1, b - 72, 32, 1, '#7a828c'); P.r(x + 4, b - 84, 1, 9, '#6a727c'); P.r(x + 4, b - 66, 1, 12, '#6a727c'); P.r(x + 18, b - 92, 9, 8, '#e8d8a0'); P.r(x + 10, b - 90, 6, 5, '#f07acb'); }
    { const x = cx - 206; P.kutu(x, b - 60, 46, 32, '#3a2430'); P.kutu(x + 3, b - 88, 40, 27, '#12101c'); P.r(x + 6, b - 85, 34, 21, '#1c1a30'); }
    // avize kablosu yok; üstte korniş
    P.r(0, 0, w, 3, '#1a1026');
  }
  SH.odaCiz = (...a) => odaCiz(...a); SH.kanepe = (...a) => kanepe(...a);
  const TAKVIM = { d: '#6fe0a0', k: '#ffb547', u: '#ff6a8a' };
  let sesAks = null, toz = [];
  const fig = () => sesAks || (sesAks = SesFig(118, 156));
  SH.fig = fig;
  function odaCiz(g2, P, w, h, b, cx, t, d) {
    katman(g2, 'oda', w, h, b, cx, odaDuragan);
    // pencere ve perdeler
    const px0 = cx - 58; pencere(P, px0, b - 112, 38, 44, d, t);
    const ps = Math.round(Math.sin(t * 0.7) * 1.2); for (const [x, y2] of [[px0 - 9, 1], [px0 + 37, -1]]) for (let j = 0; j < 56; j++) { const s2 = Math.round(Math.sin(j * 0.16 + t * 0.8) * 0.8 + (ps * y2 * j) / 56); P.r(x + s2, b - 120 + j, 10, 1, j % 9 < 1 ? '#6a2a58' : '#86386c'); P.r(x + s2 + 3, b - 120 + j, 1, 1, '#a04c84'); P.r(x + s2 + 7, b - 120 + j, 1, 1, '#642450'); }
    P.r(px0 - 13, b - 123, 64, 2, '#c08a4a');
    // duvar takvimi: her gece bir kare
    { const x = cx + 14, y = b - 112; P.kutu(x, y, 25, 28, '#efe8da', '#2a1a2a'); P.r(x + 1, y + 1, 23, 6, '#c0392b'); PX.yaz(g2, 'AY', x + 9, y + 1, '#fff2e0', true); const G = d.geceler || []; for (let i = 0; i < 30; i++) { const gx = x + 3 + (i % 6) * 3.4, gy = y + 9 + Math.floor(i / 6) * 3.6; P.r(gx, gy, 2, 2, G[i] ? TAKVIM[G[i]] || '#cfc4b4' : i === G.length ? '#7a5ad0' : '#cfc4b4'); } }
    // çerçeve: gittiyse yüzü dönük
    { const x = cx + 72, y = b - 92; P.kutu(x, y, 20, 17, '#c89a58'); P.r(x + 2, y + 2, 16, 13, d.partnerGitti ? '#5a4430' : '#8fb4c8'); if (!d.partnerGitti) { P.r(x + 5, y + 6, 3, 3, '#e8b796'); P.r(x + 4, y + 9, 5, 6, '#3a5a8a'); P.r(x + 11, y + 6, 3, 3, '#f1c9a8'); P.r(x + 10, y + 5, 5, 2, '#6e3c22'); P.r(x + 10, y + 9, 5, 6, '#c05a7a'); } else P.r(x + 9, y + 1, 1, 3, '#2a1a2a'); }
    // gitar, bitki
    if (d.gitar) { const x = cx - 90, y = b - 26; P.r(x + 4, y - 36, 2, 24, '#4a2c1e'); P.r(x + 3, y - 40, 4, 5, '#2a1812'); P.kutu(x, y - 17, 10, 17, '#c47c3c', '#3a1f12'); P.r(x + 1, y - 10, 8, 2, '#a86430'); P.r(x + 3, y - 12, 4, 4, '#2a1410'); }
    { const x = cx + 48 + (w > 220 ? 44 : 0), y = b - 25, sag = d.mood == null || d.mood >= 35; if (w > 220) { P.kutu(x - 5, y - 9, 10, 9, '#b8603a'); for (let i = 0; i < 6; i++) { const a = -1.5 + i * 0.6 + Math.sin(t * 0.8 + i) * 0.05, L = sag ? 15 : 9; for (let j = 0; j < L; j++) P.p(x + Math.sin(a) * j * 0.8, y - 9 - Math.cos(a) * j * (sag ? 1 : 0.5) + (sag ? 0 : j * j * 0.05), sag ? (i % 2 ? '#4f9a5a' : '#3a7a4a') : '#8a7a44'); } } }
    // televizyon sızıntısı (geniş)
    if (w > 380) { const x = cx - 200; for (let j = 0; j < 21; j++) P.r(x, b - 85 + j, 34, 1, PX.kar('#1c2a5a', '#6a8ad8', 0.5 + 0.5 * Math.sin(t * 5 + j * 0.4) * R((t * 3) | 0))); }
    // lambader
    { const x = cx + 47; P.r(x, b - 66, 1, 50, '#d0a868'); P.r(x + 1, b - 66, 1, 50, '#7a5a3a'); P.r(x - 5, b - 17, 12, 2, '#5a4030'); for (let j = 0; j < 13; j++) { const hw = 6 + j * 0.42; P.r(x - hw + 1, b - 79 + j, hw * 2, 1, j === 12 ? '#ffe9b0' : PX.kar('#e8a85a', '#ffd890', j / 13)); } }
    // yan sehpa + telefon
    { const x = cx - 57, y = b - 22; P.kutu(x, y, 18, 4, '#7a4e38'); P.r(x + 2, y + 4, 2, 12, '#4a2c22'); P.r(x + 14, y + 4, 2, 12, '#4a2c22'); P.r(x + 4, y - 2, 6, 2, '#16141e'); P.r(x + 5, y - 2, 4, 1, d.telNot && Math.sin(t * 5) > 0 ? '#ff9ad8' : '#4a78c0'); P.kutu(x + 12, y - 4, 4, 4, '#e8e0d4'); }
    if (d.dagik) { P.r(cx + 38, b - 9, 9, 5, '#d8b070'); P.r(cx + 38, b - 9, 9, 1, '#f0d090'); P.r(cx - 40, b - 5, 6, 2, '#8a96a8'); P.r(cx - 72, b - 4, 7, 4, '#c8c0d0'); P.r(cx - 70, b - 5, 3, 1, '#e0dae8'); }
  }
  function kanepe(P, cx, b) {
    P.kutu(cx - 35, b - 36, 70, 18, '#7c3450'); P.r(cx - 1, b - 35, 1, 16, '#5a2238'); for (const x of [-22, 22]) { P.p(cx + x, b - 28, '#5a2238'); P.p(cx + x, b - 27, '#a85074'); }
    P.kutu(cx - 35, b - 21, 70, 12, '#94425f'); P.r(cx, b - 20, 1, 10, '#6a2a42'); P.kutu(cx - 41, b - 30, 9, 23, '#6c2c46'); P.kutu(cx + 32, b - 30, 9, 23, '#6c2c46'); P.r(cx - 34, b - 9, 4, 3, '#2a1620'); P.r(cx + 30, b - 9, 4, 3, '#2a1620');
  }
  function sesDurum(d, t) {
    const konus = d.konusT && performance.now() < d.konusT; // konuşurken ağız açılır
    const guc = kis((d.istek == null ? 50 : d.istek) / 100, 0, 1);
    return { konus, guc, agiz: konus ? 0.25 + 0.6 * Math.abs(Math.sin(t * 13) * Math.sin(t * 5.3 + 1)) : d.gul ? 0.35 : 0.06, kirp: (t * 0.37) % 3.1 < 0.09 ? 1 : 0 };
  }
  SH.sesDurum = sesDurum;
  // sınav gecelerinin kılığı: 7 kutlama, 14 ayna, 21 eski dost
  function kilik(P, d, x, y, s, t) {
    if (d.sinav === 7) { for (let j = 0; j < 14 * s; j++) { const hw = (j * 0.42) | 0; P.r(x - hw, y - 25 * s + j, hw * 2 + 1, 1, (j >> 1) % 3 === 0 ? '#ffd36a' : (j >> 1) % 3 === 1 ? '#ff5d9a' : '#5ad0ff'); } P.daire(x, y - 26 * s, 2, '#fff2c8'); }
    if (d.sinav === 14) { P.r(x - 9 * s, y - 10 * s, 18 * s, 1, '#e8e0ff'); }
  }
  SAHNE.aksam = {
    ac() { toz = Array.from({ length: 26 }, (_, i) => ({ x: R(i) * 200 - 100, y: R(i + 40) * 120, v: 2 + R(i + 9) * 4, f: R(i + 77) * 6 })); },
    ciz(g2, P, v, t, dt, d) {
      const b = v.alt, cx = v.cx, w = v.w, h = v.h, D = sesDurum(d, t), renk = d.renk || [166, 120, 255], hex = PX.hex(...renk);
      const sn = d.sonuc, iyiS = sn === 'd', kotuS = !!sn && !iyiS; // gecenin sonucu gösterilirken
      odaCiz(g2, P, w, h, b, cx, t, d);
      // Ses: istek arttıkça büyür, kanepenin arkasında yükselir; iyi cevap küçültür
      d._s = d._s == null ? 0.6 + D.guc * 0.5 : d._s + ((d.sinav === 21 ? 0.62 : 0.55 + D.guc * 0.52 - (d.q || 0) * 0.045) - d._s) * Math.min(1, dt * 1.6);
      if (d.tep > 0) d.tep = Math.max(0, d.tep - dt * 0.75); const tep = d.tep || 0, tepK = tep > 0 && !d.tepIyi; // verdiğin cevaba tepkisi
      const s = kis(iyiS ? d._s * (1 - (d.erime || 0) * 0.25) : d._s + (tepK ? tep * 0.09 : -tep * 0.1), 0.45, Math.min(1.12, (b - 25) / 99)), f = fig(), dost = d.sinav === 21;
      if (iyiS) d.erime = Math.min(1.25, (d.erime || 0) + dt * 0.7); if (kotuS) d._s = Math.min(1.12, d._s + dt * 0.09);
      const poz = kotuS ? 'kucak' : d.poz || (D.konus ? 'uzan' : D.guc > 0.72 ? 'kucak' : D.guc < 0.35 ? 'dur' : 'omuz');
      const c = f.ciz({ t, renk, olcek: s, poz: dost ? 'uzan' : poz, agiz: iyiS ? 0 : kotuS ? 0.3 + 0.2 * Math.sin(t * 3) : tepK ? 0.45 + 0.35 * Math.sin(t * 22) : tep > 0.2 ? 0.02 : D.agiz, gul: kotuS || tepK, titre: tep > 0 && d.tepIyi ? tep * 2 : 0, kirp: D.kirp, bak: [Math.sin(t * 0.4) * 0.4, 0.8], egil: dost ? -4 : Math.sin(t * 0.5) * 3, kizgin: kis((d.q || 0) * 0.3 + (d.tepIyi ? tep * 0.8 : 0), 0, 1), erime: (d.erime || 0) + (d.tepIyi ? tep * 0.42 : 0) });
      const sx = Math.round(dost ? cx + 21 : cx + Math.sin(t * 0.35) * 2), sy = Math.round(b - (dost ? 9 : 20));
      parla(g2, sx, sy - 52 * s, 70 * s + 14, hex, (0.2 + D.guc * 0.22 + (D.konus ? 0.06 * Math.sin(t * 13) : 0)) * (iyiS ? Math.max(0, 1 - d.erime) : 1));
      if (!dost && !(iyiS && d.erime >= 1.2)) g2.drawImage(c, sx - f.w / 2, sy - f.h);
      if (!dost && !sn) kilik(P, d, sx - f.w / 2 + f.bas.x, sy - f.h + f.bas.y, s, t);
      kanepe(P, cx, b);
      if (dost && !(iyiS && d.erime >= 1.2)) g2.drawImage(c, sx - f.w / 2, sy - f.h);
      kisi(g2, giysi('sen'), cx - (dost ? 12 : 0), b - 11, 'oturOn', false, t);
      // Deniz yanında (biliyorsa)
      if (d.partnerYanda && !dost) kisi(g2, giysi('partner'), cx - 20, b - 11, 'oturOn', false, t + 1.3);
      if (iyiS && d.kedi) g2.drawImage(PX.hayvan('kedi', 'uyu', '#e8a04a', 'tekir'), cx + 12, b - 24);
      const kr = d.saat != null && d.saat >= 6 && d.saat < 17 ? 0.12 : iyiS ? 0.66 - Math.min(1, d.erime) * 0.2 : 0.66, titr = D.guc > 0.7 && Math.sin(t * 31) * Math.sin(t * 7) > 0.72 ? 0.45 : 1;
      isiklandir(g2, w, h, '9,5,30', kr, [[cx + 47, b - 58, 62, '#ffb866', 0.95 * titr, 60, 0.3 * titr], [cx + 47, b - 8, 46, '#ffb866', 0.6 * titr, 16, 0.14 * titr], [cx - 39, b - 90, 34, '#6a78d8', 0.6, 36, 0.16], [cx, b - 26, 40, null, 0.55, 34], [sx, sy - 58 * s, 46, hex, 0.55, 58, 0.12 + 0.1 * D.guc], [cx - 50, b - 24, 12, '#6aa0ff', 0.5, 10, 0.25]]);
      for (const o of toz) { o.y -= o.v * dt; if (o.y < 0) o.y = 120; const x = cx + 44 + o.x * 0.6 + Math.sin(t * 0.6 + o.f) * 5, y = b - o.y; g2.fillStyle = `rgba(255,220,160,${0.28 * Math.abs(Math.sin(t * 0.7 + o.f))})`; g2.fillRect(x | 0, y | 0, 1, 1); }
      if (d.sinav === 7) for (let i = 0; i < 30; i++) { const y = (R(i) * 160 + t * (14 + R(i + 5) * 12)) % 160, x = cx + (R(i + 20) - 0.5) * Math.min(w, 220) + Math.sin(t * 2 + i) * 4; if (b - 150 + y < b - 4) P.r(x, b - 150 + y, Math.sin(t * 6 + i) > 0 ? 2 : 1, 1, ['#ffd36a', '#ff5d9a', '#5ad0ff', '#8affcf'][i % 4]); }
      if (kotuS) etki(g2, w, h, t, d.icilen || d.madde, d.sonuc === 'k' ? 0.62 : 1); if (kotuS && d.karisim) etki(g2, w, h, t, d.karisim, 0.6);
      // istek sisi: yükseldikçe kenarlardan içeri
      if (!iyiS && D.guc > 0.35) { const a = (D.guc - 0.35) * 0.9; for (let i = 0; i < 5; i++) { const y = b - 20 - i * 26 + Math.sin(t * 0.7 + i) * 6; g2.globalAlpha = a * 0.5; g2.drawImage(isikSp('#1a0a34'), -34 + Math.sin(t * 0.5 + i * 2) * 8, y - 30, 76, 60); g2.drawImage(isikSp('#1a0a34'), w - 42 + Math.cos(t * 0.45 + i * 2) * 8, y - 30, 76, 60); } g2.globalAlpha = 1; }
    },
  };

  window.ADX_SAHNE = SH;
})();
