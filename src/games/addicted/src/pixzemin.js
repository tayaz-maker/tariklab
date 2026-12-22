/* ADDICTED — mahallenin sabit piksel katmanı: zemin, binalar, eşyalar. 1 karo = 16 piksel.
   Okunurluk kuralı: her yüzeyin tek bir tonu var. Yol koyu, kaldırım açık ve sakin, bahçe yeşil, çatılar renkli; duvar hiçbir zemine benzemez. */
(function () {
  'use strict';
  const P = window.ADX_PIX, R = P.R, TS = 16;
  const lf = (x, y, s, k) => R(Math.floor(x / s) * 17.13 + Math.floor(y / s) * 31.71 + (k || 0));

  function statikPix(M) {
    const { MW, MH, G } = M, zem = M.zemin, W = MW * TS, H = MH * TS;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    const im = g.createImageData(W, H), d = im.data;
    const C = P.rgb;
    const put = (x, y, col) => { const i = (y * W + x) * 4; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255; };
    const tip = (tx, ty) => (tx < 0 || ty < 0 || tx >= MW || ty >= MH) ? -1 : zem[ty][tx];
    const yolMu = (v) => v === G.YOL || v === G.CIZGI;
    // blokların kimliği: üç köşe bahçeli, plaza önü taş, yanlarda otopark cebi
    const otopark = (tx, ty) => (tx <= 1 && ty >= 18 && ty <= 24) || (tx >= 46 && ty >= 3 && ty <= 9);
    const bahce = (tx, ty) => !otopark(tx, ty) && ((tx <= 10 && (ty <= 11 || ty >= 16)) || (tx >= 36 && ty <= 11));
    const plaza = (tx, ty) => tx >= 15 && tx <= 31 && ty <= 11;
    const AS = [C('#35333d'), C('#37353f'), C('#33313b')], ASa = C('#3d3b46');
    const KA = [C('#8b8591'), C('#8f8995'), C('#87818d')], KAg = C('#7b7582');
    const PA = [C('#a4937f'), C('#a99884'), C('#9f8e7a')], PAg = C('#897a68');
    const TA = [C('#5d6a86'), C('#64718d')], TAg = C('#525e79');
    const BE = [C('#565161'), C('#595464')], BEg = C('#4b4656');
    const CI = [C('#3f7038'), C('#43763c')], CIi = C('#55893f'), CIk = C('#376432');
    const SO = [C('#2b2731'), C('#2e2a34')], SOk = C('#211d28');
    const BI = C('#1a1620');
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const tx = x >> 4, ty = y >> 4, v = tip(tx, ty), n = R(x * 7.13 + y * 3.71);
      if (yolMu(v) || (v === G.CIM && otopark(tx, ty)) || (v === G.ENGEL && otopark(tx, ty))) {
        put(x, y, n > 0.992 ? ASa : AS[Math.floor(lf(x, y, 12) * 3)]);
      } else if (v === G.KALDIRIM) {
        put(x, y, (x & 7) === 0 || (y & 7) === 0 ? KAg : KA[Math.floor(R((x >> 3) * 13.3 + (y >> 3) * 7.7) * 3)]);
      } else if (v === G.PATIKA || v === G.KAPI) {
        const off = ((y >> 3) & 1) * 8;
        put(x, y, (y & 7) === 0 || ((x + off) & 15) === 0 ? PAg : PA[Math.floor(R(((x + off) >> 4) * 11.1 + (y >> 3) * 5.3) * 3)]);
      } else if (v === G.PARK || v === G.SU || v === G.AGAC || ((v === G.CIM || v === G.ENGEL) && bahce(tx, ty))) {
        let col = CI[lf(x, y, 16) > 0.5 ? 1 : 0];
        if (lf(x, y, 5, 2) > 0.86) col = CI[1]; if (n > 0.985) col = CIi; else if (n < 0.012) col = CIk;
        put(x, y, col);
      } else if (v === G.SOKAK) {
        put(x, y, lf(x, y, 9, 3) < 0.07 ? SOk : SO[lf(x, y, 11) > 0.5 ? 1 : 0]);
      } else if (v === G.BINA) put(x, y, BI);
      else if (plaza(tx, ty)) put(x, y, (x & 15) === 0 || (y & 15) === 0 ? TAg : TA[(tx + ty) & 1]);
      else put(x, y, (x & 15) === 0 || (y & 15) === 0 ? BEg : BE[(tx + ty) & 1]);
    }
    g.putImageData(im, 0, 0);
    const r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const p = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
    // çiçekler ve çim öbekleri: seyrek
    for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) {
      const v = zem[ty][tx];
      if (!(v === G.PARK || (v === G.CIM && bahce(tx, ty)))) continue;
      const a = R(tx * 9.1 + ty * 4.7);
      if (a > 0.87) { const fc = ['#f2d36b', '#f2a3c4', '#ece8f4', '#c9a0ff', '#ff9a6a'][Math.floor(a * 50) % 5]; for (let i = 0; i < 4; i++) { const fx = tx * 16 + 3 + Math.floor(R(i + tx * 3) * 10), fy = ty * 16 + 3 + Math.floor(R(i * 2 + ty) * 10); p(fx, fy, fc); p(fx, fy + 1, '#2e5330'); } }
      if (a < 0.2) for (let i = 0; i < 2; i++) { const fx = tx * 16 + 2 + Math.floor(R(i * 7 + tx) * 12), fy = ty * 16 + 4 + Math.floor(R(i * 5 + ty) * 10); p(fx, fy, '#5f9850'); p(fx + 1, fy - 1, '#5f9850'); p(fx + 2, fy, '#5f9850'); p(fx + 1, fy, '#2e5330'); }
    }
    // otopark çizgileri
    for (const [ox, y0, y1] of [[0, 18, 25], [46, 3, 10]]) { for (let ty = y0; ty <= y1; ty += (y1 - y0) / 2) r(ox * 16 + 1, Math.round(ty * 16), 30, 1, '#cfcad8'); r(ox ? ox * 16 : 31, y0 * 16, 1, (y1 - y0) * 16, '#8f8a9a'); }
    // bordürler
    for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) {
      const v = zem[ty][tx]; if (yolMu(v) || v === G.BINA) continue;
      const x0 = tx * 16, y0 = ty * 16, BA = '#c9c3cf', BK = '#5a5465';
      if (yolMu(tip(tx, ty + 1))) { r(x0, y0 + 13, 16, 2, BA); r(x0, y0 + 15, 16, 1, BK); r(x0, y0 + 16, 16, 1, '#211f27'); }
      if (yolMu(tip(tx, ty - 1))) { r(x0, y0, 16, 1, BK); r(x0, y0 + 1, 16, 2, BA); }
      if (yolMu(tip(tx + 1, ty))) { r(x0 + 13, y0, 2, 16, BA); r(x0 + 15, y0, 1, 16, BK); r(x0 + 16, y0, 1, 16, '#24222a'); }
      if (yolMu(tip(tx - 1, ty))) { r(x0, y0, 1, 16, BK); r(x0 + 1, y0, 2, 16, BA); }
    }
    // yol çizgileri
    const kavsak = (tx) => (tx >= 11 && tx <= 14) || (tx >= 32 && tx <= 35);
    for (let x = 0; x < W; x++) { const tx = x >> 4; if (kavsak(tx) || zem[13][tx] === G.CIZGI) continue; if ((x % 16) < 9) { p(x, 223, '#d9b44a'); p(x, 224, '#d9b44a'); } }
    for (const cx of [13, 34]) for (let y = 0; y < H; y++) { const ty = y >> 4; if (ty >= 12 && ty <= 15) continue; if (zem[ty][cx] === G.CIZGI) continue; if ((y % 16) < 9) { p(cx * 16 - 1, y, '#d9b44a'); p(cx * 16, y, '#d9b44a'); } }
    // yaya geçitleri
    for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) {
      if (zem[ty][tx] !== G.CIZGI) continue; const x0 = tx * 16, y0 = ty * 16, yatay = ty === 13 || ty === 14;
      for (let k = 0; k < 4; k++) if (yatay) r(x0 + 2, y0 + 1 + k * 4, 12, 2, '#dedae6'); else r(x0 + 1 + k * 4, y0 + 2, 2, 12, '#dedae6');
    }
    // rögarlar
    for (const [rx, ry] of M.ROGAR) { const cx = Math.round(rx * 16), cy = Math.round(ry * 16); for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const dd = x * x + y * y; if (dd <= 18) p(cx + x, cy + y, dd >= 13 ? '#4c4956' : (y + 4) % 3 === 0 ? '#3a3842' : '#26242d'); } }
    // gölet
    { const gp = M.GOLET, x0 = gp.x * 16, y0 = gp.y * 16, w = gp.w * 16, h = gp.h * 16;
      for (let y = -3; y < h + 3; y++) for (let x = -3; x < w + 3; x++) {
        const ex = (x - w / 2 + 0.5) / (w / 2 + 2), ey = (y - h / 2 + 0.5) / (h / 2 + 2), dd = ex * ex + ey * ey;
        const ex2 = (x - w / 2 + 0.5) / (w / 2 - 1), ey2 = (y - h / 2 + 0.5) / (h / 2 - 1), d2 = ex2 * ex2 + ey2 * ey2;
        if (d2 <= 1) { const k = (y + 0.5) / h; let col = k < 0.2 ? '#2a6482' : k < 0.6 ? '#225670' : '#1b4760'; if (R(x * 3 + y * 7) > 0.985) col = '#4b88a8'; p(x0 + x, y0 + y, col); }
        else if (dd <= 1) { const a = R(Math.floor((x + 40) / 3) * 3.1 + Math.floor((y + 40) / 3) * 7.3); p(x0 + x, y0 + y, a < 0.33 ? '#a39dac' : a < 0.66 ? '#8d8796' : '#b1abba'); }
      }
      for (const [lx, ly] of [[0.22, 0.35], [0.72, 0.62], [0.55, 0.22]]) { const cx = x0 + Math.round(w * lx), cy = y0 + Math.round(h * ly); for (let y = -2; y <= 2; y++) for (let x = -3; x <= 3; x++) if (x * x / 9 + y * y / 4 <= 1 && !(x === 0 && y < 0)) p(cx + x, cy + y, x < 0 ? '#3f7a45' : '#356a3c'); p(cx + 1, cy, '#f2a3c4'); }
    }
    // bina gölgeleri: yapı yerden kopar
    for (const b of M.TUM_BINALAR) { const x = b.x * 16, y = b.y * 16, w = b.w * 16, h = b.h * 16; for (let o = 1; o <= 9; o++) { g.fillStyle = `rgba(12,7,24,${o < 7 ? 0.1 : 0.07})`; g.fillRect(x + o, y + h, w, o); g.fillRect(x + w, y + 5 + o, o, h - 5); } }
    // binalar
    M.PENCERELER = []; M.BACALAR = [];
    for (const b of M.TUM_BINALAR) binaPix(g, b, M);
    for (const e of M.ESYALAR) esyaPix(g, e, M);
    for (const a of M.PARKLI) { const s = P.aracSprite(a.tip, a.renk, a.yatay ? (a.dir > 0 ? 'sag' : 'sol') : (a.dir > 0 ? 'asagi' : 'yukari')); g.drawImage(s, Math.round(a.x / 2 - s.width / 2), Math.round(a.y / 2 - s.height / 2)); }
    return c;
  }

  /* Haritanın dışı: aynı sokaklar sürer, sönük çatılar arka plan olarak kalır, uca doğru kararır. Oyunda bir işlevi yoktur. */
  function cevrePix(M, px, py) {
    const W = (M.MW + 2 * px) * 16, H = (M.MH + 2 * py) * 16, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round((x + px) * 16), Math.round((y + py) * 16), Math.round(w * 16), Math.round(h * 16)); }, s = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect((x + px * 16) | 0, (y + py * 16) | 0, w, h); };
    const X0 = -px, X1 = M.MW + px, Y0 = -py, Y1 = M.MH + py;
    r(X0, Y0, X1 - X0, Y1 - Y0, '#3d6a38');
    for (let i = 0; i < 420; i++) { const x = Math.floor(R(i * 3.1) * W) - px * 16, y = Math.floor(R(i * 7.7) * H) - py * 16; s(x, y, 2, 1, '#4d8040'); }
    const yol = (x, y, w, h) => { r(x, y, w, h, '#8b8591'); const yatay = w > h; for (let k = 0; k < (yatay ? w : h) * 2; k++) { if (yatay) { s(x * 16 + k * 8, y * 16, 1, h * 16, '#7b7582'); } else s(x * 16, y * 16 + k * 8, w * 16, 1, '#7b7582'); } for (let k = 0; k < 8; k++) { if (yatay) s(x * 16, y * 16 + k * 8, w * 16, 1, '#7b7582'); else s(x * 16 + k * 8, y * 16, 1, h * 16, '#7b7582'); } if (yatay) { r(x, y + 1, w, 2, '#35333d'); s(x * 16, (y + 1) * 16 - 2, w * 16, 2, '#c9c3cf'); s(x * 16, (y + 3) * 16, w * 16, 2, '#c9c3cf'); for (let k = 0; k < w; k++) s((x + k) * 16, (y + 2) * 16 - 1, 9, 2, '#d9b44a'); } else { r(x + 1, y, 2, h, '#35333d'); s((x + 1) * 16 - 2, y * 16, 2, h * 16, '#c9c3cf'); s((x + 3) * 16, y * 16, 2, h * 16, '#c9c3cf'); for (let k = 0; k < h; k++) s((x + 2) * 16 - 1, (y + k) * 16, 2, 9, '#d9b44a'); } };
    yol(X0, 12, px, 4); yol(M.MW, 12, px, 4); for (const x of [11, 32]) { yol(x, Y0, 4, py); yol(x, M.MH, 4, py); }
    // komşu çatılar
    const cati = (x, y, w, h, F, t, k, cam) => { s(x * 16 - 1, y * 16 - 1, w * 16 + 2, h * 16 + 2, P.OUT); s(x * 16, y * 16, w * 16, h * 16 - F, k); s(x * 16 + 4, y * 16 + 4, w * 16 - 8, h * 16 - F - 8, t); s(x * 16 + 4, y * 16 + 4, w * 16 - 8, 2, P.gol(t, 0.4));
      s(x * 16, (y + h) * 16 - F, w * 16, F, P.kar(t, '#c9b8a8', 0.35)); for (let a = 7; a < w * 16 - 12; a += 18) for (let b = 5; b < F - 8; b += 13) { s(x * 16 + a - 1, (y + h) * 16 - F + b - 1, 11, 9, '#cfc6bf'); s(x * 16 + a, (y + h) * 16 - F + b, 9, 7, cam || '#2c3a50'); }
      s(x * 16 + 12, y * 16 + 14, 18, 12, P.OUT); s(x * 16 + 13, y * 16 + 15, 16, 10, k); s(x * 16 + w * 16 - 34, y * 16 + 16, 20, 9, P.OUT); s(x * 16 + w * 16 - 33, y * 16 + 17, 18, 7, '#24405f'); };
    const T1 = ['#6f6258', '#998a7c'], T2 = ['#5c6470', '#8791a0'], T3 = ['#74584e', '#a08072'], T4 = ['#5f6a5c', '#8c9a86'];
    cati(-8, 1, 7, 9, 38, ...T2); cati(-8, 17, 7, 6, 30, ...T1); cati(-8, 24, 7, 6, 30, ...T3); cati(49, 1, 7, 9, 38, ...T4); cati(49, 17, 7, 6, 30, ...T3); cati(49, 24, 7, 6, 30, ...T2);
    cati(-8, -5, 7, 4.6, 26, ...T3); cati(1, -5, 9, 4.4, 26, ...T1); cati(16, -5, 7, 4.2, 26, ...T4); cati(24, -5, 7, 4.2, 26, ...T3); cati(36.5, -5, 10, 4.4, 26, ...T2); cati(49, -5, 7, 4.6, 26, ...T1);
    cati(-8, 31, 7, 4, 0, ...T2); cati(1, 31, 9, 4, 0, ...T4); cati(16, 31, 7, 4, 0, ...T1); cati(24, 31, 7, 4, 0, ...T2); cati(36.5, 31, 10, 4, 0, ...T3); cati(49, 31, 7, 4, 0, ...T4);
    // haritanın kenarından dışa doğru yumuşak kararma: arka planda kalsın, keskin çizgi olmasın
    const kenar = (x0, y0, x1, y1, a, b, w, h) => { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, 'rgba(10,6,22,0)'); q.addColorStop(0.22, 'rgba(10,6,22,.3)'); q.addColorStop(0.6, 'rgba(10,6,22,.62)'); q.addColorStop(1, 'rgba(10,6,22,.97)'); g.fillStyle = q; g.fillRect(a, b, w, h); };
    const PX2 = px * 16, PY2 = py * 16;
    kenar(PX2, 0, 0, 0, 0, 0, PX2, H); kenar(W - PX2, 0, W, 0, W - PX2, 0, PX2, H); kenar(0, PY2, 0, 0, 0, 0, W, PY2); kenar(0, H - PY2, 0, H, 0, H - PY2, W, PY2);
    return c;
  }

  function binaPix(g, b, M) {
    const r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const p = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
    const O = P.OUT, x0 = b.x * 16, y0 = b.y * 16, W = b.w * 16, H = b.h * 16, F = b.F || 0, fy = y0 + H - F;
    const kx = b.kapi ? b.kapi[0] * 16 + 8 : 0; // kapının ortası
    const pencere = (x, y, w, h, tur, cer, cam) => {
      r(x - 1, y - 1, w + 2, h + 2, cer); r(x, y, w, h, cam);
      for (let i = 0; i < Math.min(w, h) - 1; i++) p(x + w - 2 - i, y + i, P.isk(cam, 0.24));
      p(x, y, P.isk(cam, 0.4)); p(x + 1, y, P.isk(cam, 0.24)); p(x, y + 1, P.isk(cam, 0.24));
      r(x - 1, y + h + 1, w + 2, 1, P.gol(cer, 0.35));
      M.PENCERELER.push({ x, y, w, h, tur, r: R(x * 7.1 + y * 3.3) });
    };
    // düz çatı: kalın açık parapet, içe düşen gölge, sakin karo
    const cati = (taban, kenar, karo) => {
      const h = fy - y0, ix = x0 + 4, iy = y0 + 4, iw = W - 8, ih = h - 8;
      r(x0, y0, W, h, kenar); r(x0, y0, W, 1, P.isk(kenar, 0.45)); r(x0, y0, 1, h, P.isk(kenar, 0.3)); r(x0 + W - 1, y0, 1, h, P.gol(kenar, 0.3));
      r(ix, iy, iw, ih, taban);
      if (karo) { const cz = P.gol(taban, 0.09); for (let x = ix + karo; x < ix + iw; x += karo) r(x, iy, 1, ih, cz); for (let y = iy + karo; y < iy + ih; y += karo) r(ix, y, iw, 1, cz); }
      r(ix, iy, iw, 2, P.gol(taban, 0.42)); r(ix, iy, 2, ih, P.gol(taban, 0.3)); r(ix, iy + ih, iw, 1, P.isk(kenar, 0.35));
      r(x0, fy - 2, W, 2, P.gol(kenar, 0.45));
    };
    // giriş: aydınlık kapı ve kapıya kadar basamak
    const giris = (w, h, cer, kanat, cam, tur) => {
      const x = kx - (w >> 1), y = y0 + H - h;
      r(x - 3, y - 3, w + 6, h + 3, O); r(x - 2, y - 2, w + 4, h + 2, cer); r(x - 2, y - 2, w + 4, 1, P.isk(cer, 0.4));
      r(x, y, w, h, kanat); r(kx - 1, y, 1, h, P.gol(kanat, 0.45));
      const cw = (w >> 1) - 3; for (const cx of [x + 1, kx + 1]) { r(cx, y + 2, cw, h - 9, cam); p(cx, y + 2, P.isk(cam, 0.5)); r(cx, y + h - 6, cw, 3, P.gol(kanat, 0.2)); M.PENCERELER.push({ x: cx, y: y + 2, w: cw, h: h - 9, tur, r: 0 }); }
      p(kx - 2, y + (h >> 1) + 2, '#f0d070'); p(kx, y + (h >> 1) + 2, '#f0d070');
    };
    // dış hat: bina bir bütün olarak okunur
    r(x0 - 1, y0 - 1, W + 2, H + 2, O);

    if (b.id === 'ev') {
      cati('#ad8763', '#d9b68d', 10);
      for (let i = 0; i < 3; i++) { // güneş enerjisi
        const sx = x0 + 11 + i * 38, sy = y0 + 10;
        r(sx - 1, sy + 16, 30, 3, 'rgba(20,10,20,.3)'); r(sx - 1, sy - 1, 28, 19, O); r(sx, sy, 26, 5, '#e6e2ea'); r(sx, sy, 26, 1, '#ffffff'); r(sx, sy + 4, 26, 1, '#a8a2b0');
        r(sx, sy + 6, 26, 11, '#22406a'); for (let k = 1; k < 4; k++) r(sx + Math.round(k * 6.5), sy + 6, 1, 11, '#4a78b0'); r(sx, sy + 11, 26, 1, '#35609a'); r(sx + 1, sy + 7, 4, 1, '#8ab4e8');
      }
      { const mx = x0 + 52, my = y0 + 38; r(mx + 2, my + 22, 28, 4, 'rgba(20,10,20,.3)'); r(mx - 1, my - 1, 30, 25, O); r(mx, my, 28, 14, '#c9a27c'); r(mx, my, 28, 1, '#e8c8a4'); r(mx, my + 14, 28, 9, '#8f6d54'); r(mx + 10, my + 15, 8, 8, '#3a2a28'); p(mx + 16, my + 19, '#f0d070'); } // merdiven kulesi
      for (const [ax, ay] of [[x0 + 100, y0 + 48], [x0 + 112, y0 + 60]]) { r(ax + 3, ay + 3, 1, 5, '#5a5664'); for (let y = -4; y <= 4; y++) for (let x = -5; x <= 5; x++) { const dd = x * x / 25 + y * y / 16; if (dd <= 1) p(ax + x, ay + y, dd > 0.72 ? O : x + y > 1 ? '#b4b0c0' : '#eeeaf4'); } p(ax + 1, ay, '#c0392b'); }
      { const bx = x0 + 88, by = y0 + 36; r(bx, by, 8, 9, O); r(bx + 1, by + 1, 6, 7, '#8a4a3a'); r(bx + 2, by + 1, 4, 2, '#1e1210'); M.BACALAR.push([bx + 4, by]); }
      for (let i = 0; i <= 36; i++) p(x0 + 9 + i, y0 + 44 + Math.round(Math.sin(i / 36 * Math.PI) * 2), '#5a4a44'); // çamaşır ipi
      ['#d24b4b', '#ece8de', '#4b7bd2', '#f0c419'].forEach((cc, i) => { const cx = x0 + 12 + i * 8; r(cx, y0 + 46, 6, 7 + (i % 2) * 2, O); r(cx + 1, y0 + 46, 4, 6 + (i % 2) * 2, cc); });
      // cephe: üç kat
      r(x0, fy, W, F, '#bd7f69'); r(x0, fy, W, 3, '#ecd2bb'); r(x0, fy + 3, W, 1, '#8f5a4a');
      r(x0, fy + 29, W, 15, '#a56a57'); r(x0, fy + 28, W, 1, '#e0bfa6'); r(x0, y0 + H - 2, W, 2, '#6e4436'); r(x0, fy, 2, F, '#cf9680'); r(x0 + W - 2, fy, 2, F, '#8f5a4a');
      for (const cx of [8, 26, 44, 68, 90, 108]) { if (cx !== 68) pencere(x0 + cx, fy + 18, 10, 8, 'ev', '#f4ece2', '#2c3a58'); pencere(x0 + cx, fy + 6, 10, 8, 'ev', '#f4ece2', '#2c3a58'); }
      for (const [cx, cy] of [[26, 6], [90, 6], [44, 18], [108, 18]]) { const x = x0 + cx - 3, y = fy + cy + 5; r(x, y, 16, 5, O); for (let k = 0; k < 14; k++) p(x + 1 + k, y + 1, '#f4ece2'); for (let k = 0; k < 7; k++) r(x + 1 + k * 2, y + 2, 1, 2, '#d8c8bc'); for (let k = 0; k < 4; k++) { p(x + 2 + k * 4, y - 1, '#4f9a4a'); p(x + 3 + k * 4, y - 1, k % 2 ? '#ff7a9a' : '#ffd36a'); } }
      for (const cx of [8, 26, 90, 108]) pencere(x0 + cx, fy + 33, 10, 6, 'ev', '#e8d8c8', '#2c3a58');
      r(kx - 17, fy + 18, 34, 3, O); r(kx - 16, fy + 18, 32, 2, '#c0493f'); r(kx - 16, fy + 18, 32, 1, '#e06a58');
      giris(14, 20, '#f4e4cc', '#6a3f2a', '#ffdf9c', 'kapi');
      r(kx + 11, fy + 31, 4, 6, O); r(kx + 12, fy + 32, 2, 4, '#dfe6f0'); // zil paneli
    } else if (b.id === 'is') {
      cati('#4d6288', '#93a9cc', 16);
      for (let i = 0; i < 3; i++) {
        const ux = x0 + 14 + i * 42, uy = y0 + 13;
        r(ux + 2, uy + 23, 34, 4, 'rgba(10,8,24,.3)'); r(ux - 1, uy - 1, 36, 25, O); r(ux, uy, 34, 18, '#b9c2d2'); r(ux, uy, 34, 1, '#e2e8f2'); r(ux, uy + 18, 34, 5, '#7a849a');
        for (const fx of [ux + 9, ux + 25]) { for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) { const dd = x * x + y * y; if (dd <= 25) p(fx + x, uy + 9 + y, dd >= 18 ? '#5a6272' : '#2b303a'); } r(fx - 4, uy + 9, 9, 1, '#9aa4b4'); r(fx, uy + 5, 1, 9, '#9aa4b4'); p(fx, uy + 9, '#e2e8f2'); }
      }
      { const hx = x0 + W - 42, hy = y0 + 34; for (let y = -23; y <= 23; y++) for (let x = -23; x <= 23; x++) { const dd = x * x + y * y; if (dd <= 529) p(hx + x, hy + y, dd >= 500 ? O : dd >= 430 ? '#f0d060' : '#3a4a68'); } r(hx - 7, hy - 9, 4, 18, '#f4f6fa'); r(hx + 4, hy - 9, 4, 18, '#f4f6fa'); r(hx - 4, hy - 2, 9, 4, '#f4f6fa'); }
      for (let i = 0; i < 5; i++) { const sx = x0 + 46 + i * 20, sy = y0 + 48; r(sx - 1, sy - 1, 17, 15, O); r(sx, sy, 15, 13, '#cfd8e6'); r(sx + 1, sy + 1, 13, 11, '#3f77ad'); r(sx + 1, sy + 6, 13, 1, '#cfd8e6'); r(sx + 2, sy + 2, 4, 1, '#a8d4f4'); }
      r(x0 + 22, y0 + 44, 2, 28, O); r(x0 + 22, y0 + 44, 1, 27, '#cfd8e6'); r(x0 + 18, y0 + 71, 10, 4, O); r(x0 + 19, y0 + 72, 8, 2, '#8a94a8'); for (let k = 0; k < 3; k++) r(x0 + 19, y0 + 48 + k * 6, 7, 1, '#cfd8e6'); M.ANTEN = [x0 + 22, y0 + 43];
      // cam cephe: katlar yatay, girişte aydınlık lobi
      for (let y = fy; y < y0 + H; y++) { const k = (y - fy) / F; for (let x = x0; x < x0 + W; x++) { let col = P.kar('#4f8cc4', '#2b5684', k); const dg = ((x - x0) - (y - fy) * 0.9 + 480) % 80; if (dg < 7) col = P.isk(col, 0.26); else if (dg < 11) col = P.isk(col, 0.12); p(x, y, col); } }
      for (let x = x0; x <= x0 + W - 2; x += 14) r(x, fy, 1, F - 20, '#1f3f66');
      for (const ky of [0, 16, 32]) { r(x0, fy + ky, W, 2, '#dbe6f2'); r(x0, fy + ky + 2, W, 1, '#1f3f66'); }
      r(x0, fy + 35, W, F - 35, '#2a4a70'); for (let x = x0 + 4; x < x0 + W - 6; x += 18) { if (Math.abs(x + 8 - kx) < 30) continue; r(x, fy + 37, 14, 14, '#7fb4dc'); r(x, fy + 37, 14, 1, '#cfe8fa'); r(x + 2, fy + 39, 2, 8, '#a8d4f0'); M.PENCERELER.push({ x, y: fy + 37, w: 14, h: 14, tur: 'lobi', r: 0 }); }
      r(x0, y0 + H - 3, W, 3, '#6a7890'); r(x0, y0 + H - 3, W, 1, '#aab8d0');
      for (let x = x0 + 1; x < x0 + W - 12; x += 14) { M.PENCERELER.push({ x, y: fy + 4, w: 13, h: 11, tur: 'ofis', r: R(x * 1.3) }); M.PENCERELER.push({ x, y: fy + 20, w: 13, h: 11, tur: 'ofis', r: R(x * 2.7 + 1) }); }
      r(kx - 27, fy + 28, 54, 6, O); r(kx - 26, fy + 29, 52, 4, '#eef3f9'); r(kx - 26, fy + 32, 52, 1, '#9fb0c8');
      giris(26, 19, '#dfe8f2', '#5d7fa6', '#cfeaff', 'lobi');
    } else if (b.id === 'sosyal') {
      for (let y = y0; y < fy; y++) for (let x = x0; x < x0 + W; x++) { // kiremit
        const row = (y - y0) >> 2, off = (row & 1) * 3, lx = (x - x0 + off) % 6, ly = (y - y0) & 3;
        p(x, y, ly === 3 ? '#8a3a28' : lx === 5 ? '#9c4430' : ly === 0 ? '#c9694a' : '#b45540');
      }
      { const s = y0 + Math.floor((fy - y0) / 2) - 6; r(x0, s, W, 4, '#d98058'); r(x0, s, W, 1, '#f0a878'); r(x0, s + 4, W, 1, '#6a2c20'); }
      r(x0, y0, W, 2, '#e08a62'); r(x0, y0, 2, fy - y0, '#d07450'); r(x0 + W - 2, y0, 2, fy - y0, '#83382a'); r(x0, fy - 3, W, 3, '#4e1f18');
      { const bx = x0 + W - 30, by = y0 + 10; r(bx - 1, by - 1, 14, 17, O); for (let y = 0; y < 15; y++) for (let x = 0; x < 12; x++) p(bx + x, by + y, y % 4 === 3 || (x + (Math.floor(y / 4) % 2) * 3) % 6 === 5 ? '#5a2e24' : '#a05a44'); r(bx + 2, by, 8, 3, '#1e1210'); M.BACALAR.push([bx + 6, by]); }
      r(x0, fy, W, F, '#8f2f30'); for (let x = x0 + 5; x < x0 + W; x += 6) r(x, fy, 1, F, '#7c2728'); r(x0, fy, W, 3, '#f4e6c8'); r(x0, fy + 3, W, 1, '#5a1f1f'); r(x0, fy + 20, W, 1, '#f4e6c8'); r(x0, y0 + H - 3, W, 3, '#4a2018');
      for (const cx of [8, 28, 48, 88, 108, 128]) { const x = x0 + cx - (cx > 100 ? 2 : 0); r(x - 3, fy + 6, 3, 12, '#3f7a5c'); r(x + 9, fy + 6, 3, 12, '#3f7a5c'); pencere(x, fy + 7, 9, 10, 'meyhane', '#f4e6c8', '#4a3038'); }
      for (const [vx, vw] of [[x0 + 5, 50], [x0 + 89, 50]]) { // vitrin ve tente
        r(vx - 1, fy + 27, vw + 2, 15, O); r(vx, fy + 28, vw, 13, '#f4e6c8'); for (let k = 0; k < 4; k++) { const w = Math.floor(vw / 4) - 2, x = vx + 1 + k * Math.floor(vw / 4); r(x, fy + 29, w, 11, '#8a5a34'); r(x, fy + 29, w, 2, '#c98a4a'); M.PENCERELER.push({ x, y: fy + 29, w, h: 11, tur: 'meyhane', r: 0 }); }
        r(vx - 3, fy + 21, vw + 6, 8, O); for (let x = 0; x < vw + 4; x++) { const kir = Math.floor(x / 5) % 2 === 0; for (let y = 0; y < 6; y++) p(vx - 2 + x, fy + 22 + y, y === 0 ? (kir ? '#e85a4e' : '#ffffff') : kir ? '#cc3a34' : '#f4ece0'); }
      }
      for (const lx of [kx - 13, kx + 12]) { r(lx - 1, fy + 23, 3, 6, O); r(lx, fy + 24, 1, 4, '#ffd36a'); M.PENCERELER.push({ x: lx, y: fy + 24, w: 1, h: 4, tur: 'meyhane', r: 0 }); }
      giris(14, 21, '#f4e6c8', '#4a2a1c', '#ffc46a', 'meyhane');
    } else if (b.id === 'destek') {
      cati('#93b9aa', '#eaf5ef', 16);
      { const cx = x0 + W / 2, cy = y0 + 57; for (let y = -17; y <= 17; y++) for (let x = -17; x <= 17; x++) { const dd = x * x + y * y; if (dd <= 289) p(cx + x, cy + y, dd >= 256 ? O : dd >= 210 ? '#ffffff' : '#1f9a70'); } r(cx - 4, cy - 11, 8, 22, '#ffffff'); r(cx - 11, cy - 4, 22, 8, '#ffffff'); }
      for (let i = 0; i < 4; i++) { const sx = x0 + 12 + i * 27, sy = y0 + 78; r(sx - 1, sy - 1, 24, 11, O); r(sx, sy, 22, 9, '#22406a'); r(sx, sy + 4, 22, 1, '#4a78b0'); r(sx + 11, sy, 1, 9, '#4a78b0'); r(sx + 1, sy + 1, 4, 1, '#8ab4e8'); }
      r(x0, fy, W, F, '#dce6e1'); r(x0, fy, W, 3, '#ffffff'); r(x0, fy + 3, W, 1, '#8fa59c'); r(x0, fy + 6, W, 4, '#1f9a70'); r(x0, y0 + H - 3, W, 3, '#7f948b');
      for (let i = 0; i < 6; i++) pencere(x0 + 7 + i * 20, fy + 15, 12, 10, 'destek', '#ffffff', '#2a5560');
      // kuzey girişi: beyaz saçak, yeşil şerit, aydınlık kapı ağzı
      r(kx - 29, y0 - 2, 58, 13, O); r(kx - 28, y0 - 1, 56, 11, '#ffffff'); r(kx - 28, y0 + 6, 56, 3, '#1f9a70'); r(kx - 28, y0 + 9, 56, 1, '#157a58'); r(kx - 28, y0 + 11, 56, 3, 'rgba(10,30,20,.35)');
      r(kx - 11, y0 - 2, 22, 5, O); r(kx - 10, y0 - 1, 20, 3, '#9ff0d0'); M.PENCERELER.push({ x: kx - 10, y: y0 - 1, w: 20, h: 3, tur: 'destekkapi', r: 0 });
    } else if (b.id === 'bakkal') {
      cati('#bb914e', '#e6c88c', 12);
      r(x0 + 104, y0 + 27, 16, 13, O); r(x0 + 105, y0 + 28, 14, 11, '#dfe3ea'); for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) if (x * x + y * y <= 16) p(x0 + 111 + x, y0 + 33 + y, x * x + y * y >= 11 ? '#8a92a0' : '#3a4250');
      // kuzey girişi: yeşil beyaz tente, ortada açık kapı
      r(x0 + 1, y0 - 1, W - 2, 14, O); for (let x = 0; x < W - 4; x++) { const kir = Math.floor(x / 6) % 2 === 0; for (let y = 0; y < 12; y++) p(x0 + 2 + x, y0 + y, y === 0 ? (kir ? '#4aa868' : '#ffffff') : y > 9 ? (kir ? '#1f6a3c' : '#cfcabc') : kir ? '#2f8a4e' : '#f4f1e8'); }
      r(x0 + 2, y0 + 13, W - 4, 2, 'rgba(10,10,10,.3)');
      r(kx - 11, y0 - 1, 22, 6, O); r(kx - 10, y0, 20, 4, '#ffd98a'); M.PENCERELER.push({ x: kx - 10, y: y0, w: 20, h: 4, tur: 'kapi', r: 0 });
    } else {
      // terk edilmiş depo: paslı oluklu sac, delikler, tahta çakılı pencereler
      for (let y = y0; y < fy; y++) for (let x = x0; x < x0 + W; x++) { const o = (x - x0) % 6, pas = lf(x, y, 13, b.x) * 0.55 + lf(x + (y >> 2), y, 5, b.x + 3) * 0.45 > 0.6; p(x, y, o === 0 ? (pas ? '#4e3228' : '#3c3a40') : o === 1 ? (pas ? '#8a5a40' : '#6a666c') : pas ? '#74493a' : '#56525a'); }
      r(x0, y0, W, 2, '#7a767e'); r(x0, y0, 1, fy - y0, '#6e6a72'); r(x0 + W - 1, y0, 1, fy - y0, '#2a272e'); r(x0, fy - 3, W, 3, '#262229');
      for (const [hx, hy, hw, hh] of b.x < 42 ? [[10, 30, 20, 16], [28, 104, 24, 18]] : [[32, 44, 20, 18], [12, 118, 22, 15]]) { r(x0 + hx, y0 + hy, hw, hh, O); r(x0 + hx + 1, y0 + hy + 1, hw - 2, hh - 2, '#141018'); for (let k = 3; k < hw - 2; k += 6) r(x0 + hx + k, y0 + hy + 1, 1, hh - 2, '#4a3426'); r(x0 + hx + 1, y0 + hy + Math.floor(hh / 2), hw - 2, 1, '#5a4030'); }
      r(x0, fy, W, F, '#6a5148'); for (let y = fy; y < y0 + H - 3; y += 4) { r(x0, y + 3, W, 1, '#523e38'); for (let x = x0 + ((y - fy) % 8 ? 5 : 0); x < x0 + W; x += 10) r(x, y, 1, 3, '#523e38'); } r(x0, fy, W, 2, '#85695c'); r(x0, y0 + H - 2, W, 2, '#352826');
      for (let i = 0; i < 3; i++) { const wx = x0 + 6 + i * 20; r(wx - 1, fy + 8, 14, 15, O); r(wx, fy + 9, 12, 13, '#1a141c'); r(wx - 1, fy + 11, 14, 3, '#9a7048'); r(wx - 1, fy + 16, 14, 3, '#84603c'); p(wx, fy + 12, '#3a2a1c'); p(wx + 11, fy + 12, '#3a2a1c'); p(wx, fy + 17, '#3a2a1c'); p(wx + 11, fy + 17, '#3a2a1c'); M.PENCERELER.push({ x: wx + 1, y: fy + 14, w: 10, h: 2, tur: R(b.x + i) > 0.5 ? 'terk' : 'yok', r: R(i + b.x) }); }
      const renk = ['#f07acb', '#7ad3f0', '#ffd36a']; for (let i = 0; i < 3; i++) { const gx = x0 + 6 + i * 20; for (let k = 0; k < 11; k++) { p(gx + k, y0 + H - 7 + ((k * 3 + i) % 4 < 2 ? 0 : 1), renk[(i + (b.x < 42 ? 0 : 1)) % 3]); } }
      const sol = b.x < 42, wx = sol ? x0 + W - 7 : x0;
      r(wx, y0, 7, H, '#3a3038'); r(sol ? wx : wx + 6, y0, 1, H, O);
      const yazi = sol ? 'KİMSE BİLMEZ' : 'ÇIK BURADAN';
      let yy = y0 + 40; for (const ch of yazi) { if (ch === ' ') { yy += 5; continue; } P.yaz(g, ch, wx + 2, yy, sol ? '#f07acb' : '#7ad3f0', true); yy += 8; }
    }
  }

  function esyaPix(g, e, M) {
    const r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const p = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
    const x = Math.round(e.x * 16), y = Math.round(e.y * 16), O = P.OUT;
    const golge = (cx, cy, rx, ry) => { g.fillStyle = 'rgba(10,6,20,.32)'; for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.5)) ** 2)); g.fillRect(cx - w, cy + j, w * 2 + 1, 1); } };
    switch (e.tip) {
      case 'bank': {
        golge(x + 1, y + 1, 15, 2);
        for (const bx of [x - 11, x + 10]) r(bx, y - 3, 1, 4, '#2a2228');
        r(x - 14, y - 5, 28, 4, O); r(x - 13, y - 4, 26, 2, '#a86c44'); r(x - 13, y - 4, 26, 1, '#c98a5c');
        r(x - 14, y - 10, 28, 4, O); r(x - 13, y - 9, 26, 2, '#96603c'); r(x - 13, y - 9, 26, 1, '#b57a50');
        break;
      }
      case 'cop': { golge(x, y + 1, 4, 1); r(x - 3, y - 8, 7, 9, O); r(x - 2, y - 7, 5, 7, '#3d6a5a'); r(x - 2, y - 7, 1, 7, '#4e8270'); r(x + 2, y - 7, 1, 7, '#2b4f42'); r(x - 3, y - 9, 7, 2, '#2b4f42'); r(x - 2, y - 9, 5, 1, '#4e8270'); break; }
      case 'konteyner': { golge(x + 1, y + 1, 10, 2); r(x - 9, y - 12, 18, 13, O); r(x - 8, y - 11, 16, 10, '#2f5a3a'); r(x - 8, y - 11, 16, 1, '#3f7a4e'); r(x - 8, y - 4, 16, 3, '#244630'); r(x - 9, y - 14, 18, 3, '#244630'); r(x - 8, y - 14, 16, 1, '#3f7a4e'); r(x - 4, y - 9, 6, 3, '#e8e4da'); p(x - 3, y - 8, '#c0392b'); r(x - 8, y, 2, 2, '#121016'); r(x + 6, y, 2, 2, '#121016'); r(x - 12, y - 3, 3, 3, '#1a1a1f'); p(x - 11, y - 3, '#3a3a44'); break; }
      case 'saksi': { r(x - 3, y - 4, 6, 5, O); r(x - 2, y - 3, 4, 4, '#a0553a'); r(x - 2, y - 3, 4, 1, '#c06a48'); for (let j = -4; j <= 0; j++) for (let i = -3; i <= 3; i++) if (i * i / 9 + j * j / 5 <= 1) p(x + i, y - 6 + j, i < 0 && j < -1 ? '#5aa05a' : '#3a7a42'); p(x - 1, y - 9, '#f2a3c4'); break; }
      case 'cali': { for (let j = -5; j <= 4; j++) for (let i = -7; i <= 7; i++) { const dd = i * i / 49 + j * j / 25; if (dd <= 1) { const v = 0.5 - i * 0.04 - j * 0.08 + (R(i * 3 + j * 7 + x) - 0.5) * 0.4; const cs = ['#24482a', '#2f5e34', '#3c7440', '#4e8a4c']; p(x + i, y - 5 + j, cs[Math.max(0, Math.min(3, Math.floor(v * 4 + P.bayer(i + 8, j + 8) - 0.5)))]); } else if (dd <= 1.25) p(x + i, y - 5 + j, '#10241a'); } break; }
      case 'masa': {
        golge(x + 1, y + 2, 8, 2);
        for (const [cx, cy] of [[-9, 0], [9, 0], [0, -8]]) { r(x + cx - 2, y + cy - 3, 5, 5, O); r(x + cx - 1, y + cy - 2, 3, 3, '#7a4e30'); p(x + cx - 1, y + cy - 2, '#9a6440'); }
        for (let j = -4; j <= 3; j++) for (let i = -7; i <= 7; i++) { const dd = i * i / 49 + j * j / 16; if (dd <= 1) p(x + i, y - 3 + j, dd > 0.78 ? O : j === 0 ? '#b8322e' : (i + j) % 4 === 0 ? '#d8cfc0' : '#efe8dc'); }
        p(x - 3, y - 5, '#c9e6f0'); p(x - 3, y - 4, '#9ec8d8'); p(x + 3, y - 5, '#c9e6f0'); p(x + 3, y - 4, '#9ec8d8'); r(x - 1, y - 4, 2, 2, '#d07a3a');
        break;
      }
      case 'deck': { const w = Math.round(e.w * 16), h = Math.round(e.h * 16); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p(x + i, y + j, j % 3 === 0 ? '#3e2a1e' : ((i + (Math.floor(j / 3) % 2) * 7) % 14 === 0) ? '#46301f' : R(i * 3 + j) > 0.9 ? '#644632' : '#5a3f2c'); break; }
      case 'durak': {
        const w = Math.round(e.w * 16);
        r(x + 2, y + 13, w, 3, 'rgba(10,6,20,.3)');
        r(x, y, 1, 13, '#2b3344'); r(x + w - 1, y, 1, 13, '#2b3344');
        for (let j = 1; j < 9; j++) for (let i = 1; i < w - 1; i++) p(x + i, y + j, (i - j * 0.6) % 14 < 2 ? '#a9c8de' : '#6d889c');
        r(x - 1, y - 2, w + 2, 3, '#4a5468'); r(x - 1, y - 2, w + 2, 1, '#e04a3a'); r(x - 1, y + 1, w + 2, 1, O);
        r(x + 6, y + 9, w - 18, 2, '#9a6440'); r(x + 6, y + 9, w - 18, 1, '#b07850'); r(x + 7, y + 11, 1, 2, '#2a2228'); r(x + w - 14, y + 11, 1, 2, '#2a2228');
        r(x + w - 10, y + 2, 8, 7, '#f0e6c8'); r(x + w - 9, y + 3, 6, 2, '#c0392b'); r(x + w - 9, y + 6, 4, 1, '#2b3344'); M.PENCERELER.push({ x: x + w - 10, y: y + 2, w: 8, h: 7, tur: 'reklam', r: 0 });
        break;
      }
      case 'kiosk': { golge(x + 1, y + 1, 9, 2); r(x - 8, y - 13, 16, 14, O); r(x - 7, y - 12, 14, 12, '#6a4630'); r(x - 7, y - 12, 1, 12, '#82583c'); r(x - 6, y - 8, 12, 5, '#2a1c14'); r(x - 5, y - 7, 10, 3, '#e8b86a'); r(x - 7, y - 3, 14, 1, '#c9a44a'); for (let i = 0; i < 16; i++) { r(x - 8 + i, y - 17, 1, 4, Math.floor(i / 2) % 2 ? '#efe6d6' : '#b8322e'); } r(x - 8, y - 17, 16, 1, '#8e2420'); M.PENCERELER.push({ x: x - 5, y: y - 7, w: 10, h: 3, tur: 'kiosk', r: 0 }); break; }
      case 'kasa': { const cc = e.renk || '#e8742a'; r(x - 5, y - 4, 10, 5, O); r(x - 4, y - 3, 8, 3, '#9a7448'); r(x - 4, y - 2, 8, 1, '#7a5a34'); for (let i = 0; i < 4; i++) { p(x - 4 + i * 2, y - 5, cc); p(x - 3 + i * 2, y - 5, P.gol(cc, 0.2)); p(x - 3 + i * 2, y - 6, cc); } break; }
      case 'bisiklet': { for (const cx of [x - 6, x + 6]) for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const dd = i * i + j * j; if (dd >= 6 && dd <= 10) p(cx + i, y - 4 + j, '#1a1a20'); } for (let i = 0; i <= 6; i++) { p(x - 6 + i, y - 4 - Math.floor(i / 2), '#c0392b'); p(x + i, y - 7 + Math.floor(i / 2), '#c0392b'); } r(x - 1, y - 8, 4, 1, '#2a2a33'); r(x + 5, y - 9, 2, 1, '#2a2a33'); break; }
      case 'karton': { r(x - 5, y - 4, 10, 6, O); r(x - 4, y - 3, 8, 4, '#9a7a52'); r(x - 4, y - 3, 8, 1, '#b8946a'); r(x - 4, y - 1, 8, 1, '#7a5a3a'); break; }
      case 'torba': { for (let j = -3; j <= 3; j++) for (let i = -4; i <= 4; i++) { const dd = i * i / 16 + j * j / 9; if (dd <= 1) p(x + i, y - 3 + j, dd > 0.75 ? O : i < -1 && j < 0 ? '#3a3a44' : '#1c1c22'); } p(x, y - 7, '#2a2a33'); break; }
      case 'varil': { golge(x, y + 1, 5, 1); r(x - 4, y - 10, 9, 11, O); r(x - 3, y - 9, 7, 9, '#6a4530'); r(x - 3, y - 9, 1, 9, '#8a5a3c'); r(x + 3, y - 9, 1, 9, '#4a2e20'); r(x - 3, y - 6, 7, 1, '#4a2e20'); r(x - 3, y - 3, 7, 1, '#4a2e20'); r(x - 3, y - 10, 7, 2, '#1a1010'); break; }
      case 'tabela': {
        const yazi = e.yazi, tw = P.yaziGenislik(yazi, true), pw = tw + 6;
        if (!e.duvar) { r(x, y - 15, 1, 15, '#6a6a72'); p(x, y - 15, '#8a8a92'); }
        r(x - Math.floor(pw / 2), y - 24, pw, 9, '#e8eef8'); r(x - Math.floor(pw / 2) + 1, y - 23, pw - 2, 7, '#1f4fb0');
        P.yaz(g, yazi, x - Math.floor(pw / 2) + 3, y - 22, '#ffffff', true);
        break;
      }
      case 'gazete': { r(x - 4, y - 9, 8, 10, O); r(x - 3, y - 8, 6, 8, '#5a5a62'); r(x - 2, y - 7, 4, 2, '#e8e4da'); r(x - 2, y - 4, 4, 2, '#e8e4da'); p(x - 1, y - 7, '#2a2a33'); p(x - 1, y - 4, '#c0392b'); break; }
      case 'paspas': { r(x - 14, y, 28, 12, O); r(x - 13, y + 1, 26, 10, e.renk || '#7a3b46'); r(x - 13, y + 1, 26, 1, P.isk(e.renk || '#7a3b46', 0.35)); P.yaz(g, 'GİRİŞ', x - 10, y + 4, '#fff6e0', true); break; }
      case 'leke': { g.fillStyle = 'rgba(10,8,20,.3)'; const rx = Math.round((e.rx || 10) / 2), ry = Math.round((e.ry || 5) / 2); for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.5)) ** 2)); g.fillRect(x - w, y + j, w * 2 + 1, 1); } p(x - 1, y - 1, '#4a5a78'); break; }
      case 'ciceklik': { r(x - 8, y - 5, 16, 6, O); r(x - 7, y - 4, 14, 4, '#6e6878'); r(x - 7, y - 4, 14, 1, '#857e90'); for (let i = 0; i < 7; i++) { p(x - 6 + i * 2, y - 6, '#3a7a42'); p(x - 6 + i * 2, y - 7, ['#f2a3c4', '#f2d36b', '#c9a0ff', '#ff8a5b'][i % 4]); p(x - 5 + i * 2, y - 6, '#4e8a4c'); } break; }
    }
  }

  window.ADX_ZEMIN = { cevrePix, statikPix };
})();
