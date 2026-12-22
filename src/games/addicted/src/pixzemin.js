/* ADDICTED — mahallenin sabit piksel katmanı: zemin dokuları, binalar, eşyalar. 1 karo = 16 piksel. */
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
    const bahce = (tx, ty) => tx <= 10 && ty <= 11 && !(tx >= 2 && tx <= 9 && ty >= 2 && ty <= 9);
    const AS = [C('#33313a'), C('#36343d'), C('#302e37')], ASk = C('#28262e'), ASa = C('#403e48'), AStamir = C('#3a3842');
    const KA = [C('#6a6470'), C('#6f6976'), C('#645e6c'), C('#736d7b')], KAg = C('#4d4857'), KAi = C('#7d7789');
    const PA = [C('#7c7585'), C('#817a8b'), C('#766f7f')], PAg = C('#5d5767'), PAi = C('#8e8798');
    const BE = [C('#4e4a58'), C('#524e5c'), C('#4b4755')], BEg = C('#403c49'), BEk = C('#45414f');
    const CI = [C('#3d6b39'), C('#42733d'), C('#386435'), C('#467a41')], CIi = C('#5c9452'), CIk = C('#2e5330');
    const SO = [C('#2a2730'), C('#2e2b34'), C('#26232c')], SOk = C('#1c1a22'), SOy = C('#3a3644');
    const SU = C('#21506a'), BI = C('#1a1620');
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const tx = x >> 4, ty = y >> 4, v = tip(tx, ty), n = R(x * 7.13 + y * 3.71);
      if (yolMu(v)) {
        let col = AS[Math.floor(lf(x, y, 6) * 3)];
        if (lf(x, y, 24, 5) < 0.08) col = AStamir;
        if (n < 0.05) col = ASk; else if (n > 0.965) col = ASa;
        put(x, y, col);
      } else if (v === G.KALDIRIM) {
        const band = y >> 2, off = (band & 1) * 4, bx = (x + off) >> 3;
        const grout = (y & 3) === 0 || ((x + off) & 7) === 0;
        let col = grout ? KAg : KA[Math.floor(R(bx * 13.3 + band * 7.7) * 4)];
        if (!grout && (y & 3) === 1 && ((x + off) & 7) <= 4) col = KAi;
        if (!grout && R(bx * 3.1 + band * 9.3) > 0.94) col = KAg;
        put(x, y, col);
      } else if (v === G.PATIKA || v === G.KAPI) {
        const band = y >> 3, off = (band & 1) * 4, bx = (x + off) >> 3;
        const grout = (y & 7) === 0 || ((x + off) & 7) === 0;
        let col = grout ? PAg : PA[Math.floor(R(bx * 11.1 + band * 5.3) * 3)];
        if (!grout && (y & 7) === 1) col = PAi;
        put(x, y, col);
      } else if (v === G.PARK || v === G.AGAC || ((v === G.CIM || v === G.ENGEL) && bahce(tx, ty))) {
        let col = CI[Math.floor(lf(x, y, 3) * 4)];
        if (n > 0.93) col = CIi; else if (n < 0.04) col = CIk;
        if (R(x * 3.3 + (y + 1) * 7.7) > 0.93) col = CIi;
        put(x, y, col);
      } else if (v === G.SOKAK) {
        let col = SO[Math.floor(lf(x, y, 5) * 3)];
        if (lf(x, y, 9, 3) < 0.15) col = SOk;
        if (n > 0.985) col = SOy;
        put(x, y, col);
      } else if (v === G.SU) put(x, y, SU);
      else if (v === G.BINA) put(x, y, BI);
      else {
        const lx = x & 15, ly = y & 15;
        let col = lx === 0 || ly === 0 ? BEg : BE[Math.floor(lf(x, y, 8) * 3)];
        if (lf(x, y, 7, 9) < 0.1) col = BEk;
        if (n < 0.03) col = BEg;
        put(x, y, col);
      }
    }
    g.putImageData(im, 0, 0);
    const r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const p = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
    // çiçekler ve çim öbekleri
    for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) {
      const v = zem[ty][tx];
      if (!(v === G.PARK || (v === G.CIM && bahce(tx, ty)))) continue;
      const a = R(tx * 9.1 + ty * 4.7);
      if (a > 0.72) { const fc = ['#f2d36b', '#f2a3c4', '#ece8f4', '#c9a0ff', '#ff9a6a'][Math.floor(a * 50) % 5]; for (let i = 0; i < 5; i++) { const fx = tx * 16 + 3 + Math.floor(R(i + tx * 3) * 10), fy = ty * 16 + 3 + Math.floor(R(i * 2 + ty) * 10); p(fx, fy, fc); p(fx, fy + 1, '#2e5330'); } }
      if (a < 0.25) for (let i = 0; i < 3; i++) { const fx = tx * 16 + 2 + Math.floor(R(i * 7 + tx) * 12), fy = ty * 16 + 4 + Math.floor(R(i * 5 + ty) * 10); p(fx, fy, '#5c9452'); p(fx + 1, fy - 1, '#5c9452'); p(fx + 2, fy, '#5c9452'); p(fx + 1, fy, '#2e5330'); }
    }
    // çatlak ve yama (asfalt)
    for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) {
      if (!yolMu(zem[ty][tx]) && zem[ty][tx] !== G.SOKAK) continue;
      const a = R(tx * 5.3 + ty * 8.9);
      if (a < 0.1) { let x = tx * 16 + 2 + Math.floor(a * 60) % 10, y = ty * 16 + 3; for (let i = 0; i < 10; i++) { p(x, y, '#222028'); x += R(i + tx) > 0.5 ? 1 : 0; y += 1; } }
    }
    // bordürler
    for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) {
      const v = zem[ty][tx]; if (yolMu(v) || v === G.BINA) continue;
      const x0 = tx * 16, y0 = ty * 16;
      if (yolMu(tip(tx, ty + 1))) { r(x0, y0 + 14, 16, 1, '#9b94a7'); r(x0, y0 + 15, 16, 1, '#5d576a'); r(x0, y0 + 16, 16, 1, '#211f27'); }
      if (yolMu(tip(tx, ty - 1))) { r(x0, y0, 16, 1, '#5d576a'); r(x0, y0 + 1, 16, 1, '#9b94a7'); }
      if (yolMu(tip(tx + 1, ty))) { r(x0 + 14, y0, 1, 16, '#9b94a7'); r(x0 + 15, y0, 1, 16, '#5d576a'); r(x0 + 16, y0, 1, 16, '#24222a'); }
      if (yolMu(tip(tx - 1, ty))) { r(x0, y0, 1, 16, '#5d576a'); r(x0 + 1, y0, 1, 16, '#9b94a7'); }
    }
    // yol çizgileri
    const kavsak = (tx) => (tx >= 11 && tx <= 14) || (tx >= 32 && tx <= 35);
    for (let x = 0; x < W; x++) { const tx = x >> 4; if (kavsak(tx) || zem[13][tx] === G.CIZGI) continue; if ((x % 14) < 8) { const c1 = R(x * 3.3) > 0.12 ? '#d9b44a' : '#a88c3c'; p(x, 223, c1); p(x, 224, c1); } if (R(x * 1.7) > 0.3) { p(x, 13 * 16 + 2, '#55535f'); p(x, 15 * 16 - 3, '#55535f'); } }
    for (const cx of [13, 34]) for (let y = 0; y < H; y++) { const ty = y >> 4; if (ty >= 12 && ty <= 15) continue; if (zem[ty][cx] === G.CIZGI) continue; if ((y % 14) < 8) { const c1 = R(y * 3.3 + cx) > 0.12 ? '#d9b44a' : '#a88c3c'; p(cx * 16 - 1, y, c1); p(cx * 16, y, c1); } if (R(y * 1.7 + cx) > 0.3) { p((cx - 1) * 16 + 2, y, '#55535f'); p((cx + 1) * 16 - 3, y, '#55535f'); } }
    // yaya geçitleri
    for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) {
      if (zem[ty][tx] !== G.CIZGI) continue; const x0 = tx * 16, y0 = ty * 16, yatay = ty === 13 || ty === 14;
      for (let k = 0; k < 4; k++) for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) { const px = yatay ? x0 + 2 + i : x0 + 1 + k * 4 + j, py = yatay ? y0 + 1 + k * 4 + j : y0 + 2 + i; const a = R(px * 5.1 + py * 2.3); p(px, py, a < 0.08 ? '#9a96a4' : a < 0.16 ? '#c4c0cc' : '#dedae6'); }
    }
    // rögarlar ve ızgaralar
    for (const [rx, ry] of M.ROGAR) { const cx = Math.round(rx * 16), cy = Math.round(ry * 16); for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const dd = x * x + y * y; if (dd <= 18) p(cx + x, cy + y, dd >= 13 ? '#4c4956' : (y + 4) % 3 === 0 ? '#3a3842' : '#1e1d24'); } }
    for (let x = 40; x < W; x += 96) { if (kavsak(x >> 4)) continue; r(x, 13 * 16 + 1, 5, 2, '#1c1b22'); p(x + 1, 13 * 16 + 1, '#4a4752'); p(x + 3, 13 * 16 + 1, '#4a4752'); r(x + 30, 15 * 16 - 3, 5, 2, '#1c1b22'); }
    // gölet
    { const gp = M.GOLET, x0 = gp.x * 16, y0 = gp.y * 16, w = gp.w * 16, h = gp.h * 16;
      for (let y = -3; y < h + 3; y++) for (let x = -3; x < w + 3; x++) {
        const ex = (x - w / 2 + 0.5) / (w / 2 + 2), ey = (y - h / 2 + 0.5) / (h / 2 + 2), dd = ex * ex + ey * ey;
        const ex2 = (x - w / 2 + 0.5) / (w / 2 - 1), ey2 = (y - h / 2 + 0.5) / (h / 2 - 1), d2 = ex2 * ex2 + ey2 * ey2;
        if (d2 <= 1) { const k = (y + 0.5) / h; let col = k < 0.2 ? '#2a6482' : k < 0.6 ? '#225670' : '#1b4760'; if (R(x * 3 + y * 7) > 0.97) col = '#4b88a8'; p(x0 + x, y0 + y, col); }
        else if (dd <= 1) { const a = R(Math.floor((x + 40) / 3) * 3.1 + Math.floor((y + 40) / 3) * 7.3); p(x0 + x, y0 + y, a < 0.33 ? '#8a8494' : a < 0.66 ? '#706a7a' : '#9a94a4'); }
      }
      for (const [lx, ly] of [[0.22, 0.35], [0.72, 0.62], [0.55, 0.22]]) { const cx = x0 + Math.round(w * lx), cy = y0 + Math.round(h * ly); for (let y = -2; y <= 2; y++) for (let x = -3; x <= 3; x++) if (x * x / 9 + y * y / 4 <= 1 && !(x === 0 && y < 0)) p(cx + x, cy + y, x < 0 ? '#3f7a45' : '#356a3c'); p(cx + 1, cy, '#f2a3c4'); }
    }
    // bina gölgeleri
    g.fillStyle = 'rgba(14,8,26,.34)';
    for (const b of M.TUM_BINALAR) { const x = b.x * 16, y = b.y * 16, w = b.w * 16, h = b.h * 16, o = 6; g.beginPath(); g.moveTo(x + w, y + 3); g.lineTo(x + w + o, y + 3 + o); g.lineTo(x + w + o, y + h + o); g.lineTo(x + o, y + h + o); g.lineTo(x, y + h); g.lineTo(x + w, y + h); g.closePath(); g.fill(); }
    // binalar
    M.PENCERELER = []; M.BACALAR = [];
    for (const b of M.TUM_BINALAR) binaPix(g, b, M);
    for (const e of M.ESYALAR) esyaPix(g, e, M);
    for (const a of M.PARKLI) { const s = P.aracSprite(a.tip, a.renk, a.yatay ? (a.dir > 0 ? 'sag' : 'sol') : (a.dir > 0 ? 'asagi' : 'yukari')); g.drawImage(s, Math.round(a.x / 2 - s.width / 2), Math.round(a.y / 2 - s.height / 2)); }
    return c;
  }

  function binaPix(g, b, M) {
    const r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const p = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
    const x0 = b.x * 16, y0 = b.y * 16, W = b.w * 16, H = b.h * 16;
    const F = b.cephe != null ? Math.round(b.cephe / 2) : 28, fy = y0 + H - F;
    const kapiX = b.kapi ? b.kapi[0] * 16 : null;
    const pencere = (x, y, w, h, tur, cer, cam) => {
      r(x - 1, y - 1, w + 2, h + 2, cer); r(x, y, w, h, cam);
      p(x, y, P.isk(cam, 0.35)); p(x + 1, y, P.isk(cam, 0.2)); p(x, y + 1, P.isk(cam, 0.2));
      for (let i = 0; i < Math.min(w, h) - 2; i++) p(x + w - 2 - i, y + 1 + i, P.isk(cam, 0.12));
      r(x - 1, y + h + 1, w + 2, 1, P.gol(cer, 0.2));
      M.PENCERELER.push({ x, y, w, h, tur, r: R(x * 7.1 + y * 3.3) });
    };
    const cati = (taban, desen) => {
      for (let y = y0; y < fy; y++) for (let x = x0; x < x0 + W; x++) {
        const a = R(x * 3.7 + y * 5.1); let col = taban;
        if (desen === 'karo' && ((x - x0) % 8 === 0 || (y - y0) % 8 === 0)) col = P.gol(taban, 0.1);
        if (a > 0.95) col = P.isk(taban, 0.08); else if (a < 0.04) col = P.gol(taban, 0.12);
        p(x, y, col);
      }
      r(x0, y0, W, 2, P.isk(taban, 0.18)); r(x0, y0, 2, fy - y0, P.isk(taban, 0.14));
      r(x0 + W - 2, y0, 2, fy - y0, P.gol(taban, 0.25)); r(x0, fy - 3, W, 1, P.gol(taban, 0.25));
      r(x0, fy - 2, W, 2, P.gol(taban, 0.5));
    };
    if (b.id === 'ev') {
      cati('#5b5462', 'karo');
      for (let i = 0; i < 3; i++) {
        const sx = x0 + 8 + i * 36, sy = y0 + 8;
        r(sx, sy, 26, 4, '#dcd8e0'); r(sx, sy + 3, 26, 1, '#a8a2b0'); r(sx, sy, 1, 4, '#bdb8c4'); r(sx + 25, sy, 1, 4, '#9a94a4');
        r(sx - 1, sy + 5, 28, 13, '#8a8496'); r(sx, sy + 6, 26, 11, '#1f3654');
        for (let k = 1; k < 4; k++) r(sx + k * 6.5, sy + 6, 1, 11, '#365a86');
        r(sx, sy + 11, 26, 1, '#2c4a70'); p(sx + 1, sy + 7, '#5f8ac0'); p(sx + 2, sy + 7, '#4f78a8'); p(sx + 1, sy + 8, '#4f78a8');
        r(sx + 2, sy + 18, 2, 3, '#6a6474'); r(sx + 22, sy + 18, 2, 3, '#6a6474');
      }
      for (const [ax, ay] of [[x0 + 96, y0 + 52], [x0 + 112, y0 + 70], [x0 + 18, y0 + 76]]) { for (let y = -3; y <= 3; y++) for (let x = -4; x <= 4; x++) if (x * x / 16 + y * y / 9 <= 1) p(ax + x, ay + y, x + y > 1 ? '#a8a4b4' : '#d6d2de'); p(ax + 1, ay, '#5a5664'); r(ax + 3, ay + 3, 1, 3, '#6a6676'); }
      r(x0 + 46, y0 + 48, 26, 20, '#6a6272'); r(x0 + 46, y0 + 48, 26, 1, '#7c7486'); r(x0 + 46, y0 + 62, 26, 6, '#4e4756'); r(x0 + 56, y0 + 62, 6, 6, '#2a2430'); p(x0 + 61, y0 + 65, '#c9a44a');
      r(x0 + 102, y0 + 34, 7, 7, '#4a3f48'); r(x0 + 103, y0 + 35, 5, 2, '#1e1820'); M.BACALAR.push([x0 + 105, y0 + 34]);
      // çamaşır ipi
      for (let i = 0; i <= 60; i++) p(x0 + 12 + i, y0 + 84 + Math.round(Math.sin(i / 60 * Math.PI) * 3), '#8b8594');
      ['#d24b4b', '#ece8de', '#4b7bd2', '#f0c419', '#ece8de', '#7ad3a0', '#c9508f'].forEach((cc, i) => { const cx = x0 + 15 + i * 8, cy = y0 + 85 + Math.round(Math.sin((i * 8 + 3) / 60 * Math.PI) * 3); r(cx, cy, 5, i % 2 ? 4 : 6, cc); r(cx, cy, 5, 1, P.isk(cc, 0.2)); r(cx + 4, cy, 1, i % 2 ? 4 : 6, P.gol(cc, 0.25)); });
      // cephe
      for (let y = fy; y < y0 + H; y++) for (let x = x0; x < x0 + W; x++) { const a = R(x * 1.3 + y * 7.9); p(x, y, a > 0.9 ? '#937b7d' : a < 0.08 ? '#7e6769' : '#8a7274'); }
      r(x0, fy, W, 2, '#a68e8c'); r(x0, fy + 2, W, 1, '#6c585b');
      const kolonlar = [8, 25, 42, 59, 76, 93, 110];
      for (const cx of kolonlar) { const x = x0 + cx; if (kapiX != null && Math.abs(x + 3 - (kapiX + 8)) < 9) continue; pencere(x, fy + 5, 7, 7, 'ev', '#e2d8d2', '#2b3651'); if (cx % 34 === 8) { r(x - 2, fy + 13, 11, 1, '#3b3238'); for (let k = 0; k < 6; k++) p(x - 2 + k * 2, fy + 14, '#3b3238'); p(x, fy + 12, '#4a8a4a'); p(x + 1, fy + 12, '#5aa05a'); } }
      for (const cx of kolonlar) { const x = x0 + cx; if (kapiX != null && Math.abs(x + 3 - (kapiX + 8)) < 11) continue; pencere(x, fy + 17, 7, 6, 'ev', '#e2d8d2', '#2b3651'); if (R(cx) > 0.55) { r(x + 9, fy + 18, 4, 3, '#d9d6de'); p(x + 10, fy + 19, '#8e8a96'); p(x + 11, fy + 19, '#8e8a96'); } }
      r(x0, y0 + H - 2, W, 2, '#5a4648');
      const kx = kapiX + 3;
      r(kx - 3, fy + 13, 16, 3, '#3b3238'); r(kx - 3, fy + 16, 16, 1, '#2a2228');
      r(kx, fy + 16, 10, F - 16, '#5c3b2a'); r(kx, fy + 16, 1, F - 16, '#6e4a36'); r(kx + 9, fy + 16, 1, F - 16, '#3e2619');
      r(kx + 2, fy + 17, 6, 3, '#7fa6c9'); M.PENCERELER.push({ x: kx + 2, y: fy + 17, w: 6, h: 3, tur: 'kapi', r: 0 });
      r(kx + 2, fy + 22, 2, 4, '#4a2e20'); r(kx + 6, fy + 22, 2, 4, '#4a2e20'); p(kx + 8, fy + 23, '#d4b04a');
      r(kx + 12, fy + 18, 4, 3, '#2350b0'); p(kx + 13, fy + 19, '#ffffff'); p(kx + 14, fy + 19, '#ffffff');
    } else if (b.id === 'is') {
      cati('#4b5162');
      for (let y = y0 + 3; y < fy - 3; y++) for (let x = x0 + 3; x < x0 + W - 3; x++) if (R(x * 9.1 + y * 2.7) > 0.9) p(x, y, R(x + y) > 0.5 ? '#555b6c' : '#41475a');
      for (let i = 0; i < 3; i++) {
        const ux = x0 + 10 + i * 42, uy = y0 + 12;
        r(ux, uy, 34, 22, '#9aa2b2'); r(ux, uy, 34, 1, '#b4bccc'); r(ux, uy + 17, 34, 5, '#727a8a'); r(ux + 33, uy, 1, 22, '#6a7282');
        for (const fx of [ux + 9, ux + 25]) { for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) if (x * x + y * y <= 25) p(fx + x, uy + 8 + y, x * x + y * y >= 19 ? '#5a6272' : '#2b303a'); r(fx - 4, uy + 8, 9, 1, '#8a92a2'); r(fx, uy + 4, 1, 9, '#8a92a2'); p(fx, uy + 8, '#c4ccd8'); }
      }
      { const hx = x0 + W - 46, hy = y0 + 40; for (let y = -20; y <= 20; y++) for (let x = -20; x <= 20; x++) { const dd = x * x + y * y; if (dd <= 400) p(hx + x, hy + y, dd >= 342 ? '#c9d2e2' : '#3d4352'); } r(hx - 5, hy - 6, 2, 13, '#c9d2e2'); r(hx + 4, hy - 6, 2, 13, '#c9d2e2'); r(hx - 3, hy - 1, 7, 2, '#c9d2e2'); }
      for (let i = 0; i < 6; i++) { const sx = x0 + 60 + i * 16, sy = y0 + 60; r(sx, sy, 13, 20, '#5a6272'); r(sx + 1, sy + 1, 11, 18, '#2e4a6a'); p(sx + 2, sy + 2, '#6a8ab0'); p(sx + 3, sy + 2, '#4e6e94'); r(sx + 1, sy + 10, 11, 1, '#5a6272'); }
      r(x0 + 22, y0 + 64, 1, 30, '#9aa2b2'); r(x0 + 20, y0 + 92, 5, 3, '#7a8292'); for (let k = 0; k < 4; k++) { p(x0 + 21, y0 + 70 + k * 6, '#9aa2b2'); p(x0 + 23, y0 + 70 + k * 6, '#9aa2b2'); } M.ANTEN = [x0 + 22, y0 + 63];
      for (let y = 0; y < 12; y++) for (let x = 0; x < 10; x++) { const dx = (x - 4.5) / 5, dy = (y - 6) / 6; if (dx * dx + dy * dy <= 1.1) p(x0 + 196 + x, y0 + 74 + y, x < 4 ? '#8a92a2' : '#6a7282'); }
      // cam cephe
      for (let y = fy; y < y0 + H; y++) {
        const k = (y - fy) / F;
        for (let x = x0; x < x0 + W; x++) {
          let col = P.kar('#44709a', '#26405d', k);
          const dg = ((x - x0) - (y - fy) * 0.8 + 400) % 60;
          if (dg < 5) col = P.isk(col, 0.2); else if (dg < 8) col = P.isk(col, 0.09);
          if ((x - x0) % 10 === 0) col = '#1a2a3e';
          p(x, y, col);
        }
      }
      r(x0, fy, W, 2, '#6a7688'); r(x0, fy + Math.floor(F / 2) - 1, W, 2, '#22324a'); r(x0, y0 + H - 2, W, 2, '#1e2a3c');
      for (let x = x0; x < x0 + W; x += 10) { if (kapiX != null && Math.abs(x + 5 - (kapiX + 8)) < 14) continue; M.PENCERELER.push({ x: x + 1, y: fy + 2, w: 9, h: Math.floor(F / 2) - 3, tur: 'ofis', r: R(x * 1.3) }); M.PENCERELER.push({ x: x + 1, y: fy + Math.floor(F / 2) + 1, w: 9, h: Math.floor(F / 2) - 3, tur: 'ofis', r: R(x * 2.7 + 1) }); }
      const kx = kapiX - 4;
      r(kx - 2, fy + 12, 28, 3, '#c4ccd8'); r(kx - 2, fy + 15, 28, 1, '#7a8494');
      r(kx, fy + 16, 24, F - 16, '#a9b4c6'); r(kx + 1, fy + 17, 10, F - 17, '#3e5a78'); r(kx + 13, fy + 17, 10, F - 17, '#3e5a78');
      for (let i = 0; i < 4; i++) { p(kx + 2 + i, fy + 18 + i, '#7fa2c4'); p(kx + 14 + i, fy + 18 + i, '#7fa2c4'); }
      r(kx + 11, fy + 17, 2, F - 17, '#8a96a8');
      M.PENCERELER.push({ x: kx + 1, y: fy + 17, w: 22, h: F - 18, tur: 'lobi', r: 0 });
    } else if (b.id === 'sosyal') {
      for (let y = y0; y < fy; y++) for (let x = x0; x < x0 + W; x++) {
        const row = (y - y0) >> 2, off = (row & 1) * 2, lx = (x - x0 + off) & 3, ly = (y - y0) & 3, tvar = R(Math.floor((x - x0 + off) / 4) * 3.3 + row * 7.1);
        let col = ly === 0 ? '#6a3024' : ly === 1 ? '#b65c43' : ly === 2 ? '#9a4934' : '#83402e';
        if (lx === 3) col = '#6f3426';
        if (tvar > 0.85 && ly > 0 && lx < 3) col = P.isk(col, 0.1); else if (tvar < 0.1 && ly > 0) col = P.gol(col, 0.15);
        p(x, y, col);
      }
      const sirt = y0 + Math.floor((fy - y0) / 2);
      r(x0, sirt - 1, W, 3, '#a4523c'); r(x0, sirt - 1, W, 1, '#c26a4e'); r(x0, sirt + 2, W, 1, '#5a281e');
      r(x0, fy - 2, W, 2, '#3e1a14');
      { const bx = x0 + W - 28, by = y0 + 14; for (let y = 0; y < 11; y++) for (let x = 0; x < 9; x++) p(bx + x, by + y, (y % 3 === 0 || (x + (Math.floor(y / 3) % 2) * 2) % 4 === 0) ? '#5a2e24' : '#8a4a3a'); r(bx + 1, by, 7, 2, '#1e1210'); M.BACALAR.push([bx + 4, by]); }
      for (let y = fy; y < y0 + H; y++) for (let x = x0; x < x0 + W; x++) p(x, y, (x - x0) % 4 === 0 ? '#77312f' : R(x + y * 3) > 0.92 ? '#93413d' : '#8b3b38');
      r(x0, fy, W, 2, '#ece0c6'); r(x0, fy + 2, W, 1, '#5a2424');
      // cumba
      { const cx = x0 + 6, cy = fy + 3, cw = 46, ch = 16; r(cx - 1, cy - 1, cw + 2, ch + 2, '#5a1f1f'); r(cx, cy, cw, ch, '#a04744'); r(cx, cy, cw, 1, '#b85652'); r(cx, cy + ch, cw, 2, '#3a1414');
        for (let i = 0; i < 3; i++) pencere(cx + 4 + i * 15, cy + 3, 9, 10, 'meyhane', '#efe3c8', '#3a2a32'); }
      for (const wx of [x0 + W - 46, x0 + W - 22]) { if (kapiX != null && Math.abs(wx + 4 - (kapiX + 8)) < 12) continue; r(wx - 4, fy + 5, 3, 12, '#3d6b56'); r(wx + 10, fy + 5, 3, 12, '#3d6b56'); for (let k = 0; k < 6; k++) { p(wx - 4, fy + 6 + k * 2, '#2e5444'); p(wx + 10, fy + 6 + k * 2, '#2e5444'); } pencere(wx, fy + 5, 9, 11, 'meyhane', '#efe3c8', '#3a2a32'); }
      const kx = kapiX + 3;
      r(kx - 1, fy + 14, 12, F - 14, '#efe3c8'); r(kx, fy + 15, 10, F - 15, '#3a2218'); r(kx + 2, fy + 16, 6, 5, '#e8b86a'); M.PENCERELER.push({ x: kx + 2, y: fy + 16, w: 6, h: 5, tur: 'meyhane', r: 0 }); r(kx + 4, fy + 16, 1, 5, '#3a2218'); p(kx + 8, fy + 23, '#d4b04a');
      // tente
      const tx = x0 + 60, tw = W - 60, ty = fy + 17;
      for (let x = 0; x < tw; x++) { const kir = Math.floor(x / 4) % 2 === 0; for (let y = 0; y < 7; y++) p(tx + x, ty + y, y === 0 ? (kir ? '#8e2420' : '#cfc6b6') : kir ? '#b8322e' : '#efe6d6'); if (x % 4 !== 3) p(tx + x, ty + 7, kir ? '#b8322e' : '#efe6d6'); }
      r(tx, ty + 8, tw, 1, '#2a1410');
      r(x0, y0 + H - 2, W, 2, '#4a2a24');
    } else if (b.id === 'destek') {
      cati('#76847e', 'karo');
      { const cx = x0 + W / 2, cy = y0 + 46; for (let y = -16; y <= 16; y++) for (let x = -16; x <= 16; x++) { const dd = x * x + y * y; if (dd <= 256) p(cx + x, cy + y, dd >= 225 ? '#e6f0ea' : x + y > 6 ? '#28866a' : '#2f9a78'); } r(cx - 3, cy - 11, 6, 22, '#f2f8f4'); r(cx - 11, cy - 3, 22, 6, '#f2f8f4'); r(cx + 2, cy - 11, 1, 22, '#c9d8d0'); }
      for (let i = 0; i < 5; i++) { const sx = x0 + 10 + i * 22, sy = y0 + 72; r(sx, sy, 18, 10, '#8a9a94'); r(sx + 1, sy + 1, 16, 8, '#1f3654'); r(sx + 1, sy + 5, 16, 1, '#365a86'); r(sx + 9, sy + 1, 1, 8, '#365a86'); p(sx + 2, sy + 2, '#5f8ac0'); }
      for (let y = fy; y < y0 + H; y++) for (let x = x0; x < x0 + W; x++) p(x, y, R(x * 2.1 + y * 5.3) > 0.93 ? '#d6dfdb' : '#ccd6d1');
      r(x0, fy, W, 2, '#e8f0ec'); r(x0, fy + 2, W, 1, '#9aa8a2'); r(x0, y0 + H - 5, W, 2, '#2f9a78'); r(x0, y0 + H - 2, W, 2, '#8a9893');
      for (let i = 0; i < 6; i++) pencere(x0 + 7 + i * 20, fy + 6, 10, 9, 'destek', '#9fb0aa', '#24484e');
      // kuzey giriş saçağı
      const kx = kapiX + 8;
      r(kx - 30, y0, 60, 7, '#e2ebe7'); r(kx - 30, y0, 60, 1, '#f6faf8'); r(kx - 30, y0 + 5, 60, 2, '#2f9a78'); r(kx - 30, y0 + 7, 60, 2, 'rgba(10,30,20,.35)');
      r(kx - 6, y0 + 1, 12, 3, '#173530'); r(kx - 5, y0 + 1, 10, 2, '#7ad0b0'); M.PENCERELER.push({ x: kx - 5, y: y0 + 1, w: 10, h: 2, tur: 'destekkapi', r: 0 });
    } else if (b.id === 'bakkal') {
      cati('#5d4f49');
      r(x0 + 12, y0 + 12, 20, 14, '#6e5e56'); r(x0 + 12, y0 + 12, 20, 1, '#86766c'); r(x0 + 12, y0 + 22, 20, 4, '#4e423c');
      r(x0 + 96, y0 + 14, 12, 9, '#cfcad6'); p(x0 + 99, y0 + 17, '#8e8a96'); p(x0 + 101, y0 + 17, '#8e8a96'); p(x0 + 103, y0 + 17, '#8e8a96');
      for (let x = 0; x < W - 8; x++) { const kir = Math.floor(x / 4) % 2 === 0; for (let y = 0; y < 6; y++) p(x0 + 4 + x, y0 - 6 + y, y === 0 ? (kir ? '#1f5a36' : '#cfcac0') : kir ? '#2f7a4a' : '#f0eee6'); if (x % 4 !== 3) p(x0 + 4 + x, y0, kir ? '#2f7a4a' : '#f0eee6'); }
      r(x0 + 4, y0 + 1, W - 8, 1, 'rgba(10,10,10,.35)');
      // tentenin altında kapı ve vitrin (kuzey cephe)
      { const kx = kapiX; r(kx + 2, y0 + 1, 12, 4, '#2a2018'); r(kx + 3, y0 + 2, 10, 2, '#6a5030'); M.PENCERELER.push({ x: kx + 3, y: y0 + 2, w: 10, h: 2, tur: 'kapi', r: 0 });
        for (const vx of [x0 + 14, x0 + 70]) { r(vx, y0 + 1, 22, 3, '#2a2018'); r(vx + 1, y0 + 2, 20, 1, '#5a4a30'); M.PENCERELER.push({ x: vx + 1, y: y0 + 2, w: 20, h: 1, tur: 'kapi', r: 0 }); }
        // ekmek kasası ve gazete standı
        r(kx - 14, y0 - 12, 10, 5, '#8a5a32'); r(kx - 14, y0 - 12, 10, 1, '#b07a44'); for (let i = 0; i < 4; i++) p(kx - 13 + i * 2, y0 - 11, '#e8c070');
        r(kx + 18, y0 - 13, 8, 6, '#3a3e4a'); r(kx + 19, y0 - 12, 6, 2, '#e8e4da'); r(kx + 19, y0 - 9, 6, 1, '#c0392b'); }
    } else {
      cati('#36313b');
      for (let i = 0; i < 10; i++) { const a = R(b.x * 9 + i), bx = x0 + 4 + Math.floor(a * (W - 12)), by = y0 + 6 + Math.floor(R(i * 3 + b.x) * (fy - y0 - 14)); r(bx, by, 2 + Math.floor(a * 4), 2, a > 0.5 ? '#46404c' : '#1c1920'); }
      r(x0 + 12, y0 + 22, 10, 7, '#6a4530'); r(x0 + 12, y0 + 22, 10, 1, '#8a5a3c'); r(x0 + 12, y0 + 27, 10, 2, '#4a2e20'); p(x0 + 15, y0 + 24, '#8a5a3c');
      r(x0 + 30, y0 + 120, 14, 9, '#2a2630'); r(x0 + 31, y0 + 121, 5, 3, '#121016'); r(x0 + 38, y0 + 124, 4, 4, '#121016');
      for (let y = fy; y < y0 + H; y++) for (let x = x0; x < x0 + W; x++) p(x, y, R(x * 3.1 + y * 1.7) > 0.9 ? '#554849' : '#4b4044');
      r(x0, fy, W, 2, '#5a4c50'); r(x0, fy + 2, W, 1, '#2a2226');
      for (let i = 0; i < 12; i++) p(x0 + 6 + i, fy + 4 + Math.floor(i / 2), '#352c31');
      for (let i = 0; i < 3; i++) { const wx = x0 + 5 + i * 20; r(wx, fy + 6, 11, 10, '#141016'); for (let k = 0; k < 11; k++) { p(wx + k, fy + 6 + Math.floor(k * 9 / 11), '#6a4a32'); p(wx + k, fy + 7 + Math.floor(k * 9 / 11), '#5a3e2a'); p(wx + 10 - k, fy + 6 + Math.floor(k * 9 / 11), '#6a4a32'); } M.PENCERELER.push({ x: wx + 1, y: fy + 7, w: 2, h: 2, tur: R(b.x + i) > 0.5 ? 'terk' : 'yok', r: R(i + b.x) }); }
      { const px = x0 + W / 2 - 3, py = fy + 4; r(px, py, 7, 9, '#e8e4da'); r(px + 1, py + 1, 5, 3, '#c0392b'); r(px + 1, py + 5, 5, 1, '#2a2226'); r(px + 1, py + 7, 3, 1, '#2a2226'); }
      const renk = ['#f07acb', '#7ad3f0', '#ffd36a', '#6fe0a0'];
      for (let i = 0; i < 4; i++) { const gx = x0 + 6 + Math.floor(R(b.x * 3 + i) * (W - 20)), gy = fy + F - 8 - (i % 2) * 3; for (let k = 0; k < 8; k++) p(gx + k, gy + ((k * 3 + i) % 4 < 2 ? 0 : 1), renk[i % 4]); }
      const sol = b.x < 42, wx = sol ? x0 + W - 6 : x0;
      for (let y = y0; y < y0 + H; y++) for (let x = wx; x < wx + 6; x++) p(x, y, ((y - y0) % 4 === 0 || (x - wx + ((y - y0) >> 2) % 2 * 3) % 6 === 0) ? '#2e272c' : '#3e353c');
      const yazi = sol ? 'KİMSE BİLMEZ' : 'ÇIK BURADAN';
      let yy = y0 + 18; for (const ch of yazi) { if (ch === ' ') { yy += 4; continue; } P.yaz(g, ch, wx + 1, yy, sol ? '#f07acb' : '#7ad3f0', true); yy += 7; }
    }
    g.fillStyle = 'rgba(10,6,16,.55)'; g.fillRect(x0, y0 + H, W, 1);
  }

  function esyaPix(g, e, M) {
    const r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const p = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
    const x = Math.round(e.x * 16), y = Math.round(e.y * 16), O = P.OUT;
    const golge = (cx, cy, rx, ry) => { g.fillStyle = 'rgba(10,6,20,.32)'; for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.5)) ** 2)); g.fillRect(cx - w, cy + j, w * 2 + 1, 1); } };
    switch (e.tip) {
      case 'bank': {
        golge(x + 1, y + 1, 9, 2);
        r(x - 7, y - 3, 1, 4, '#2a2228'); r(x + 6, y - 3, 1, 4, '#2a2228');
        r(x - 8, y - 5, 16, 1, O); r(x - 8, y - 4, 16, 2, '#9a6440'); r(x - 8, y - 4, 16, 1, '#b07850'); r(x - 8, y - 2, 16, 1, O);
        r(x - 8, y - 9, 16, 1, O); r(x - 8, y - 8, 16, 2, '#8a5636'); r(x - 8, y - 8, 16, 1, '#a06a44'); r(x - 8, y - 6, 16, 1, O);
        r(x - 9, y - 9, 1, 8, '#2a2a33'); r(x + 8, y - 9, 1, 8, '#2a2a33');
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
        r(x, y - 15, 1, 15, '#6a6a72'); p(x, y - 15, '#8a8a92');
        r(x - Math.floor(pw / 2), y - 24, pw, 9, '#e8eef8'); r(x - Math.floor(pw / 2) + 1, y - 23, pw - 2, 7, '#1f4fb0');
        P.yaz(g, yazi, x - Math.floor(pw / 2) + 3, y - 22, '#ffffff', true);
        break;
      }
      case 'gazete': { r(x - 4, y - 9, 8, 10, O); r(x - 3, y - 8, 6, 8, '#5a5a62'); r(x - 2, y - 7, 4, 2, '#e8e4da'); r(x - 2, y - 4, 4, 2, '#e8e4da'); p(x - 1, y - 7, '#2a2a33'); p(x - 1, y - 4, '#c0392b'); break; }
      case 'paspas': { r(x - 5, y - 1, 10, 3, '#5a3a30'); r(x - 5, y - 1, 10, 1, '#6e4a3c'); break; }
      case 'leke': { g.fillStyle = 'rgba(10,8,20,.3)'; const rx = Math.round((e.rx || 10) / 2), ry = Math.round((e.ry || 5) / 2); for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.5)) ** 2)); g.fillRect(x - w, y + j, w * 2 + 1, 1); } p(x - 1, y - 1, '#4a5a78'); break; }
      case 'ciceklik': { r(x - 8, y - 5, 16, 6, O); r(x - 7, y - 4, 14, 4, '#6e6878'); r(x - 7, y - 4, 14, 1, '#857e90'); for (let i = 0; i < 7; i++) { p(x - 6 + i * 2, y - 6, '#3a7a42'); p(x - 6 + i * 2, y - 7, ['#f2a3c4', '#f2d36b', '#c9a0ff', '#ff8a5b'][i % 4]); p(x - 5 + i * 2, y - 6, '#4e8a4c'); } break; }
    }
  }

  window.ADX_ZEMIN = { statikPix };
})();
