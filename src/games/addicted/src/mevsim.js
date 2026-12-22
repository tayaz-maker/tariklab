/* ADDICTED — mahallenin saati ve havası: gündüz paleti, kar örtüsü, gölge yönü, su birikintileri, sokak süsleri
   ve istek yükseldikçe sana seslenmeye başlayan tabelalar. */
(function () {
  'use strict';
  const PX = window.ADX_PIX, R = PX.R;
  const kis = (v, a, b) => Math.max(a, Math.min(b, v));
  const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  /* ---------- saat → ışık: [saat, karanlık, gölge rengi, ışık rengi, ışık gücü] ---------- */
  const ANAHTAR = [
    [0, 0.74, [6, 5, 26], [60, 90, 230], 0.15], [5.5, 0.6, [20, 12, 48], [110, 90, 220], 0.15], [7, 0.24, [70, 34, 78], [255, 150, 130], 0.24], [8.5, 0.05, [60, 40, 70], [255, 200, 140], 0.24], [11, 0, [20, 18, 45], [255, 240, 205], 0.18],
    [15, 0, [40, 24, 45], [255, 232, 180], 0.2], [16.5, 0.1, [64, 28, 48], [255, 176, 96], 0.3], [18, 0.32, [66, 22, 62], [255, 112, 108], 0.24], [19.5, 0.54, [26, 14, 58], [150, 96, 230], 0.18], [21.5, 0.7, [9, 7, 34], [70, 90, 230], 0.16], [24, 0.74, [6, 5, 26], [60, 90, 230], 0.15],
  ];
  const saatOf = (d, sinema) => (sinema ? 22 : d.faz === 'sabah' ? 7.7 : d.faz === 'aksam' ? Math.max(20, d.saat >= 20 ? d.saat : 20) : d.faz === 'gece' || d.faz === 'olay' || d.faz === 'son' ? 23 : d.saat || 8);
  function ton(d, sinema) {
    const s = kis(saatOf(d, sinema), 0, 24); let i = 0; while (i < ANAHTAR.length - 2 && ANAHTAR[i + 1][0] <= s) i++;
    const a = ANAHTAR[i], b = ANAHTAR[i + 1], u = (s - a[0]) / (b[0] - a[0]), l = (x, y) => x + (y - x) * u, l3 = (x, y) => x.map((v, k) => Math.round(l(v, y[k])));
    let k = l(a[1], b[1]), tint = l3(a[2], b[2]), isik = l3(a[3], b[3]), g = l(a[4], b[4]);
    const kapali = d.hava === 'yagmur' ? 1 : d.hava === 'sis' ? 0.8 : d.hava === 'bulut' ? 0.55 : d.hava === 'kar' ? 0.4 : 0;
    const k0 = k, gun = kis(1 - (k0 - 0.1) / 0.36, 0, 1); // 1: güneş tepede, 0: gece
    k = kis(k + kapali * 0.08, 0, 0.77); if (kapali) { isik = isik.map((v, j) => Math.round(v + ([150, 165, 200][j] - v) * kapali * 0.75)); g *= 1 - kapali * 0.25; tint = tint.map((v, j) => Math.round(v + ([58, 66, 92][j] - v) * kapali * gun * 0.8)); }
    return { s, k, tint: tint.join(','), grade: `rgba(${isik.join(',')},${g.toFixed(3)})`, gunduz: gun * (1 - kapali * 0.08) };
  }

  /* ---------- gündüz paleti: gece için boyanan zemin, güneşte yeniden renklenir ---------- */
  function gunduzKatman(st) {
    const c = tuval(st.width, st.height), q = c.getContext('2d'); q.drawImage(st, 0, 0); const im = q.getImageData(0, 0, c.width, c.height), a = im.data;
    for (let i = 0; i < a.length; i += 4) {
      let r = a[i], g = a[i + 1], b = a[i + 2]; const l = (r * 0.3 + g * 0.59 + b * 0.11) / 255; if (l < 0.02) continue;
      const kn = kis((l - 0.05) / 0.12, 0, 1), k = 1 + ((Math.pow(l, 0.75) * 1.02) / l - 1) * kn; r = r * k * (1 + 0.05 * kn) + 5 * kn; g = g * k * (1 + 0.03 * kn) + 2 * kn; b = b * k * (1 - 0.1 * kn);
      const m = r * 0.3 + g * 0.59 + b * 0.11, fark = Math.max(r, g, b) - Math.min(r, g, b); if (fark < 46) { const u = 0.78 * kn * (1 - kis((fark - 26) / 20, 0, 1)); r += (m * 1.035 - r) * u; g += (m * 1.005 - g) * u; b += (m * 0.95 - b) * u; } /* taş ve asfalt güneşte mor değil açık gri */ const dy = 1 - 0.05 * kn; a[i] = kis(m + (r - m) * dy, 0, 255); a[i + 1] = kis(m + (g - m) * dy, 0, 255); a[i + 2] = kis(m + (b - m) * dy, 0, 255);
    }
    q.putImageData(im, 0, 0); return c;
  }
  /* kar: yatay yüzeyler beyazlar, yollar iz iz açık kalır, cepheler kuru */
  function karKatman(gd, M) {
    const c = tuval(gd.width, gd.height), q = c.getContext('2d'); q.drawImage(gd, 0, 0); const im = q.getImageData(0, 0, c.width, c.height), a = im.data, W = c.width, H = c.height, G = M.G;
    const gur = (x, y) => { const u = x / 11, v = y / 9, i = Math.floor(u), j = Math.floor(v), fx = u - i, fy = v - j, n = (p, r2) => R(p * 7.13 + r2 * 31.7), s = (z) => z * z * (3 - 2 * z); return (n(i, j) * (1 - s(fx)) + n(i + 1, j) * s(fx)) * (1 - s(fy)) + (n(i, j + 1) * (1 - s(fx)) + n(i + 1, j + 1) * s(fx)) * s(fy); };
    // yazılı ve üstü örtülü eşyalar kar tutmaz (tam kendi pikselleri kadar)
    const temizAlan = []; for (const e of M.ESYALAR) { const X = Math.round(e.x * 16), Y = Math.round(e.y * 16); if (e.tip === 'tabela') { const w = PX.yaziGenislik(e.yazi, true) + 6; temizAlan.push([X - Math.floor(w / 2), Y - 24, w, 9]); } else if (e.tip === 'paspas') temizAlan.push([X - 14, Y, 28, 12]); else if (e.tip === 'bank') temizAlan.push([X - 14, Y - 10, 28, 4], [X - 14, Y - 5, 28, 4]); else if (e.tip === 'durak') temizAlan.push([X - 1, Y, 50, 13]); }
    const yazili = (x, y) => temizAlan.some(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h);
    const cati = (x, y) => { for (const b of M.TUM_BINALAR) { const X = b.x * 16, Y = b.y * 16, w = b.w * 16, h = b.h * 16, cp = b.F || 0; if (x >= X && x < X + w && y >= Y && y < Y + h) { if (b.ustKapi && y - Y < 14 && Math.abs(x - X - w / 2 - 8) < 62) return 0; return y > Y + h - cp - 3 ? 0 : 0.86; } } return null; };
    for (let ty = 0; ty < H / 16; ty++) for (let tx = 0; tx < W / 16; tx++) {
      const z = (M.zemin[ty] || [])[tx]; let s = z === G.CIM || z === G.PARK || z === G.AGAC ? 0.92 : z === G.PATIKA ? 0.5 : z === G.KALDIRIM || z === G.KAPI ? 0.56 : z === G.YOL || z === G.CIZGI ? 0.2 : z === G.SOKAK ? 0.46 : z === G.SU ? 0.42 : 0.5;
      for (let y = ty * 16; y < ty * 16 + 16 && y < H; y++) for (let x = tx * 16; x < tx * 16 + 16 && x < W; x++) {
        let k = s; if (z === G.SU) { const q = M.GOLET, ex = (x - q.x * 16 - q.w * 8) / (q.w * 8 + 2), ey = (y - q.y * 16 - q.h * 8) / (q.h * 8 + 2); if (ex * ex + ey * ey > 1) k = 0.92; } if (z === G.BINA) { const c2 = cati(x, y); if (!c2) continue; k = c2; }
        if (yazili(x, y)) continue; const v = k + (gur(x, y) - 0.5) * 0.7; if (v < PX.bayer(x, y) * 0.16 + 0.42) continue;
        const i = (y * W + x) * 4, u = 0.8 + 0.1 * R(x * 3 + y * 7), l = (a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11) / 255, g = 205 + 44 * Math.min(1, l * 1.8);
        a[i] = a[i] * (1 - u) + g * u; a[i + 1] = a[i + 1] * (1 - u) + (g + 5) * u; a[i + 2] = Math.min(255, a[i + 2] * (1 - u) + (g + 12) * u);
      }
    }
    q.putImageData(im, 0, 0); return c;
  }

  // çevrenin karı: çatı ve toprak beyazlar, yol ve pencere koyu kalır
  function karCevre(gd) {
    const c = tuval(gd.width, gd.height), q = c.getContext('2d'); q.drawImage(gd, 0, 0); const im = q.getImageData(0, 0, c.width, c.height), a = im.data, W = c.width;
    const n = (p, r2) => R(p * 7.13 + r2 * 31.7), sm = (z) => z * z * (3 - 2 * z), gur = (x, y) => { const u = x / 11, v = y / 9, i = Math.floor(u), j = Math.floor(v), fx = sm(u - i), fy = sm(v - j); return (n(i, j) * (1 - fx) + n(i + 1, j) * fx) * (1 - fy) + (n(i, j + 1) * (1 - fx) + n(i + 1, j + 1) * fx) * fy; };
    for (let i = 0; i < a.length; i += 4) {
      const p = i >> 2, x = p % W, y = (p / W) | 0, l = (a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11) / 255, yesil = a[i + 1] > a[i] + 8; if (l < 0.04) continue;
      const v = (yesil ? 0.95 : l > 0.36 ? 0.7 : 0.16) + (gur(x, y) - 0.5) * 0.7; if (v < PX.bayer(x, y) * 0.16 + 0.42) continue;
      const u = 0.84, b = 215 * Math.min(1, 0.25 + l * 1.7); a[i] += (b - a[i]) * u; a[i + 1] += (b + 4 - a[i + 1]) * u; a[i + 2] += (Math.min(255, b + 12) - a[i + 2]) * u;
    }
    q.putImageData(im, 0, 0); return c;
  }

  // kar tutmuş ağaç: tepesi ve ışık alan yanı beyaz
  const karAg = new WeakMap();
  function karAgac(sp) {
    if (karAg.has(sp)) return karAg.get(sp); const w = sp.width, h = sp.height, c = tuval(w, h), q = c.getContext('2d'); q.drawImage(sp, 0, 0); const im = q.getImageData(0, 0, w, h), a = im.data, dolu = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 0, ic = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!dolu(x, y) || !dolu(x, y - 1) || !dolu(x - 1, y) || !dolu(x + 1, y)) continue; let ust = 0; while (ust < 14 && dolu(x, y - ust - 1)) ust++; const v = 1 - ust / 13 + (R(Math.floor(x / 3) * 5 + Math.floor(y / 2) * 17) - 0.5) * 0.7 - (x / w) * 0.28 + (y < h * 0.45 ? 0.12 : -0.1); if (v > 0.42) ic.push([(y * w + x) * 4, v]); }
    for (const [i, v] of ic) { const g = v > 0.72 ? 250 : 224; a[i] = a[i] * 0.12 + g * 0.86; a[i + 1] = a[i + 1] * 0.12 + (g + 3) * 0.88; a[i + 2] = Math.min(255, a[i + 2] * 0.12 + (g + 8) * 0.9); }
    q.putImageData(im, 0, 0); karAg.set(sp, c); return c;
  }

  /* ---------- güneş gölgesi: sabah sağa, öğle kısa, akşamüstü sola uzar ---------- */
  function golgeler(lc, BL, T2, gun) {
    if (gun.gunduz < 0.15) return; const dx = Math.round((13 - gun.s) * 2.5), dy = 5, al = 0.24 * gun.gunduz; lc.fillStyle = `rgba(26,18,58,${al.toFixed(3)})`;
    for (const b of BL) { const X = b.x * 16, Y = b.y * 16, W = b.w * 16, H = b.h * 16; for (let j = 0; j < dy; j++) lc.fillRect(X + Math.round((dx * (j + 1)) / dy), Y + H + j, W, 1); if (dx > 0) for (let i = 0; i < dx; i++) lc.fillRect(X + W + i, Y + 8 + Math.round(i * 0.4), 1, H - 8 - Math.round(i * 0.4)); else for (let i = 0; i < -dx; i++) lc.fillRect(X - 1 - i, Y + 8 + Math.round(i * 0.4), 1, H - 8 - Math.round(i * 0.4)); }
    // ağaç gölgesi gövdeden başlar, güneşin tersine uzar; ayrı bir leke gibi durmaz
    for (const [x, y, tip] of T2) { const X = x * 16 + 8, Y = y * 16 + 13, r = tip === 'cinar' ? 12 : tip === 'servi' ? 5 : 9, uz = dx * (tip === 'servi' ? 1.3 : 1), cx = X + uz * 0.5, ry = tip === 'servi' ? 2 : 3; for (let j = -ry; j <= ry; j++) { const w = Math.round((r + Math.abs(uz) * 0.5) * Math.sqrt(1 - (j / (ry + 0.6)) ** 2)); lc.fillRect(Math.round(cx - w), Y + j, w * 2, 1); } }
  }

  /* ---------- su birikintileri ---------- */
  let gol = null;
  function birikinti(M) {
    if (gol) return gol; gol = []; for (let i = 0; i < 400 && gol.length < 54; i++) { const x = R(i * 3 + 1) * M.MW, y = R(i * 5 + 2) * M.MH, z = M.zemin[Math.floor(y)][Math.floor(x)]; if (z !== M.G.YOL && z !== M.G.KALDIRIM && z !== M.G.SOKAK && z !== M.G.PATIKA) continue; gol.push([Math.round(x * 16), Math.round(y * 16), 5 + Math.round(R(i) * 9), 2 + Math.round(R(i + 9) * 2), R(i * 11)]); } return gol;
  }
  function suCiz(lc, M, ek, gp, t) {
    for (const [x, y, rx, ry, s] of birikinti(M)) { if (!ek(x * 2, y * 2, 24)) continue; for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + 0.4)) ** 2)) + Math.sin(j * 2 + s * 9)); lc.fillStyle = gp > 0.4 ? 'rgba(46,52,104,.62)' : 'rgba(126,150,196,.5)'; lc.fillRect(x - w, y + j, w * 2, 1); } lc.fillStyle = gp > 0.4 ? 'rgba(140,140,220,.5)' : 'rgba(220,234,255,.75)'; lc.fillRect(x - rx + 3, y - ry + 1, Math.round(rx * 0.7), 1); const u = (t * 1.5 + s * 5) % 1, r = 1 + u * rx * 0.6; lc.globalAlpha = 1 - u; lc.fillRect(Math.round(x + 2 - r), y, 1, 1); lc.fillRect(Math.round(x + 2 + r), y, 1, 1); lc.fillRect(Math.round(x + 2 - r * 0.6), Math.round(y - r * 0.3), 1, 1); lc.fillRect(Math.round(x + 2 + r * 0.6), Math.round(y + r * 0.3), 1, 1); lc.globalAlpha = 1; }
  }
  // ıslak zeminde tabela yansıması
  function yansima(lc, x, y, w, renk, gp, t, islak) {
    const [r, g, b] = PX.rgb(renk), n = islak ? 26 : 13, a = gp * (islak ? 0.42 : 0.14); lc.globalCompositeOperation = 'lighter';
    for (let j = 0; j < n; j++) { const k = Math.round(Math.sin(t * 2.4 + j * 0.8) * (islak ? 1.6 : 0.6)); lc.fillStyle = `rgba(${r},${g},${b},${(a * (1 - j / n) * (j % 3 === 2 ? 0.35 : 1)).toFixed(3)})`; lc.fillRect(Math.round(x - w / 2) + k + (j % 5), Math.round(y) + j, w - (j % 4) * 3, 1); } lc.globalCompositeOperation = 'source-over';
  }

  /* ---------- sokağa gerili ampuller ---------- */
  const TEL = []; for (const x0 of [11.3, 32.3]) for (const y of [3.4, 8.8, 17.6, 24.2]) TEL.push([x0 * 16, y * 16, (x0 + 3.4) * 16, y * 16, 6]);
  const RENK = ['#ff6a7a', '#ffd36a', '#7af0b0', '#7ac8ff', '#ff9ae0'];
  function ampuller(lc, ek, gp, t) { if (gp < 0.12) return; TEL.forEach(([x1, y1, x2, y2, sr], n) => { if (!ek(x1 * 2, y1 * 2, 70) && !ek(x2 * 2, y2 * 2, 70)) return; const L = Math.hypot(x2 - x1, y2 - y1), m = Math.round(L); for (let i = 0; i <= m; i++) { const u = i / m, x = Math.round(x1 + (x2 - x1) * u), y = Math.round(y1 + (y2 - y1) * u + Math.sin(u * Math.PI) * sr); lc.fillStyle = 'rgba(18,12,30,.8)'; lc.fillRect(x, y, 1, 1); if (i % 6 === 3) { const k = (i / 6 + n) | 0, on = 0.55 + 0.45 * Math.sin(t * 2 + k * 2.1 + n); lc.globalAlpha = gp * (0.45 + 0.55 * on); lc.fillStyle = RENK[k % 5]; lc.fillRect(x, y + 1, 2, 2); lc.globalAlpha = gp * 0.22 * on; lc.fillRect(x - 1, y, 4, 4); lc.globalAlpha = 1; } } }); }

  /* ---------- ayartma: istek yükselince tabelalar sana seslenir ---------- */
  const AYART = ['GEL', 'HADİ', 'BİR TANE', 'SON KEZ', 'BU AKŞAM', 'HAK ETTİN', 'ÖZLEDİN', 'KİM BİLECEK?', 'BIRAKAMAZSIN'];
  function ayart(tb, istek, t) {
    if (istek < 58) return null; const p = (istek - 58) / 42, u = t * 0.5 + tb.x * 0.371, k = Math.floor(u), f = u - k, r = R(k * 13.7 + tb.x);
    if (r > 0.16 + p * 0.5 || f > 0.42 + p * 0.45) return null; if (f < 0.05 || Math.sin(t * 43 + tb.x) > 0.93) return ' ';
    const L = AYART.filter((m) => m.length <= tb.yazi.length + 3); return L.length ? L[Math.floor(R(k * 3.1 + tb.x) * L.length)] : null;
  }
  // karanlık pencerede bir an görünen gözler
  const gozVar = (p, istek, t) => istek > 64 && p.w >= 4 && R(Math.floor(t / 3.4 + p.r * 11) * 7.7 + p.r * 131) > 1 - (istek - 60) / 520;

  window.ADX_MEVSIM = { karCevre, ton, gunduzKatman, karKatman, karAgac, golgeler, suCiz, yansima, ampuller, ayart, gozVar, AYART };
})();
