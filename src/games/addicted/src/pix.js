/* ADDICTED — piksel sanatı üreticisi. Her şey koddan üretilir: karakter sayfaları, araçlar, hayvanlar, ağaçlar, piksel font.
   Işık sol üstten; gölgeler soğuk mora, ışıklar sıcak sarıya kayar. Dış hat otomatik. */
(function () {
  'use strict';
  const R = (a) => { const x = Math.sin(a * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
  const kis = (v) => Math.max(0, Math.min(255, Math.round(v)));
  const rgb = (h) => { const n = parseInt(h.slice(1, 7), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const hex = (r, g, b) => '#' + ((1 << 24) | (kis(r) << 16) | (kis(g) << 8) | kis(b)).toString(16).slice(1);
  const kar = (a, b, t) => { const A = rgb(a), B = rgb(b); return hex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); };
  const gol = (c, k) => kar(c, '#1c1034', k == null ? 0.32 : k);
  const isk = (c, k) => kar(c, '#fff2d0', k == null ? 0.2 : k);
  const OUT = '#130b1b';
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16);
  const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];

  /* ---------- ızgara ---------- */
  function Iz(w, h) { this.w = w; this.h = h; this.c = new Array(w * h).fill(null); }
  Iz.prototype.n = function (x, y, c) { x = Math.round(x); y = Math.round(y); if (c && x >= 0 && y >= 0 && x < this.w && y < this.h) this.c[y * this.w + x] = c; };
  Iz.prototype.r = function (x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.n(x + i, y + j, c); };
  Iz.prototype.al = function (x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? null : this.c[y * this.w + x]; };
  Iz.prototype.hat = function (c, sekiz) {
    const ek = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.c[y * this.w + x]) continue;
      let v = this.al(x - 1, y) || this.al(x + 1, y) || this.al(x, y - 1) || this.al(x, y + 1);
      if (!v && sekiz) v = this.al(x - 1, y - 1) || this.al(x + 1, y - 1) || this.al(x - 1, y + 1) || this.al(x + 1, y + 1);
      if (v) ek.push(y * this.w + x);
    }
    for (const i of ek) this.c[i] = c;
  };
  Iz.prototype.yaz = function (g, ox, oy) {
    const im = g.getImageData(ox, oy, this.w, this.h), d = im.data;
    for (let i = 0; i < this.c.length; i++) { const c = this.c[i]; if (!c) continue; const [r, gg, b] = rgb(c); d[i * 4] = r; d[i * 4 + 1] = gg; d[i * 4 + 2] = b; d[i * 4 + 3] = 255; }
    g.putImageData(im, ox, oy);
  };
  Iz.prototype.tuval = function () { const c = document.createElement('canvas'); c.width = this.w; c.height = this.h; this.yaz(c.getContext('2d'), 0, 0); return c; };

  /* ================= KARAKTERLER ================= */
  const KAFA = ['..######..', '.########.', '##########', '##########', '##########', '##########', '##########', '##########', '.########.', '..######..'];
  const ic = (x, y) => y >= 0 && y < 10 && x >= 0 && x < 10 && KAFA[y][x] === '#';
  // saç kuralları: (hx, hy) -> rol (b: taban, g: gölge, i: ışık, B/Bg/Bi: bere, K/Kg: kapşon) ya da null
  function sacRol(stil, yon, x, y) {
    const iy = ic(x, y);
    if (stil === 'kapson') {
      const d = Math.hypot(x - 4.5, y - 4.5), halka = !iy && d <= 6.2 && y <= 11 && y >= -1;
      if (yon === 'arka') { if (iy || halka) return (x === 4 || x === 5) && y >= 1 ? 'Kg' : x >= 8 ? 'Kg' : 'K'; return null; }
      if (yon === 'yan') { if ((iy && (x <= 5 || y <= 1)) || (halka && x <= 7)) return x >= 7 ? 'Kg' : 'K'; if (iy && x === 6 && y >= 2) return 'Kg'; return null; }
      if (halka) return x >= 8 || y >= 9 ? 'Kg' : 'K';
      if (iy && y <= 1) return 'K';
      if (iy && y === 2) return 'Kg';
      return null;
    }
    if (stil === 'bere') {
      if (y === -2 && x >= 3 && x <= 6) return 'B';
      if (y === -1 && x >= 1 && x <= 8) return x >= 7 ? 'Bg' : 'B';
      if (iy && y <= 1) return x >= 8 ? 'Bg' : 'B';
      if (y === 2 && x >= -1 && x <= 10 && (yon !== 'yan' || x <= 9)) return 'Bi';
      if (yon === 'arka') return iy && y <= 7 ? (x >= 8 ? 'g' : 'b') : null;
      if (yon === 'yan') return iy && x <= 3 && y <= 6 ? 'b' : null;
      return (y === 3 || y === 4) && (x === 0 || x === 9) ? 'g' : null;
    }
    if (stil === 'kel') {
      if (yon === 'arka') return iy && y >= 4 && y <= 7 ? (x >= 8 ? 'g' : 'b') : null;
      if (yon === 'yan') return iy && x >= 1 && x <= 3 && y >= 4 && y <= 7 ? 'b' : null;
      return (x === 0 || x === 9) && y >= 3 && y <= 6 ? 'g' : null;
    }
    // ortak taban
    const tepe = y === -1 && x >= 2 && x <= 7;
    if (yon === 'arka') {
      let v = null;
      if (tepe || (iy && y <= 7)) v = x >= 8 || y === 7 ? 'g' : y <= 0 && x <= 4 ? 'i' : 'b';
      if (stil === 'uzun' && !v && x >= 0 && x <= 9 && y >= 8 && y <= 13 && !(y === 13 && x % 2)) v = x >= 8 ? 'g' : 'b';
      if (stil === 'topuz' && y >= -3 && y <= -2 && x >= 3 && x <= 6 && !(y === -3 && (x === 3 || x === 6))) v = 'b';
      if (stil === 'daginik' && ((y === -2 && x % 2 === 0 && x >= 2 && x <= 8) || (y === -3 && x === 4))) v = 'b';
      if (stil === 'kivircik' && ((y === -2 && x % 3 !== 0 && x >= 1 && x <= 8) || ((x === -1 || x === 10) && y >= 1 && y <= 6 && y % 2))) v = 'b';
      return v;
    }
    if (yon === 'yan') {
      let v = null;
      if (y === -1 && x >= 1 && x <= 7) v = x <= 3 ? 'i' : 'b';
      else if (iy && y <= 2) v = y === 0 && x <= 4 ? 'i' : 'b';
      else if (iy && x <= 3 && y <= 7) v = x === 0 ? 'g' : 'b';
      else if (y === 3 && iy && x >= 4 && x <= 8) v = 'g';
      if (stil === 'uzun' && !v && x >= -1 && x <= 3 && y >= 3 && y <= 13) v = x === -1 ? 'g' : 'b';
      if (stil === 'topuz' && y >= -2 && y <= -1 && x >= 0 && x <= 2 && !(y === -2 && x === 0)) v = 'b';
      if (stil === 'daginik' && ((y === -2 && (x === 1 || x === 3 || x === 5)) || (x === -1 && (y === 1 || y === 3)))) v = 'b';
      if (stil === 'kivircik' && ((y === -2 && (x === 1 || x === 3 || x === 5)) || (x === -1 && y >= 0 && y <= 6 && y % 2 === 0))) v = 'b';
      return v;
    }
    // ön
    let v = null;
    if (tepe) v = x <= 3 ? 'i' : 'b';
    else if (iy && y <= 2) v = x >= 8 ? 'g' : y === 0 && x <= 4 ? 'i' : 'b';
    else if (y === 3 && iy) {
      if (stil === 'uzun') v = x === 4 || x === 5 ? null : 'g';
      else if (stil === 'kivircik') v = x % 2 ? 'b' : 'i';
      else v = x === 3 || x === 6 ? null : 'g';
    } else if ((x === 0 || x === 9) && y >= 3 && y <= 5) v = 'g';
    if (stil === 'uzun' && !v && (x === -1 || x === 0 || x === 9 || x === 10) && y >= 3 && y <= 13 && !(y === 13 && (x === -1 || x === 10))) v = x === -1 || x === 10 ? 'g' : 'b';
    if (stil === 'topuz' && y >= -3 && y <= -2 && x >= 3 && x <= 6 && !(y === -3 && (x === 3 || x === 6))) v = x <= 4 ? 'i' : y === -2 ? 'g' : 'b';
    if (stil === 'daginik') { if ((y === -2 && (x === 2 || x === 4 || x === 6 || x === 8)) || (y === -3 && x === 4)) v = 'b'; if (y === 4 && (x === 1 || x === 8)) v = 'g'; }
    if (stil === 'kivircik') { if ((y === -2 && x % 3 !== 0 && x >= 1 && x <= 8) || (y === -1 && x >= 0 && x <= 9) || ((x === -1 || x === 10) && y >= 1 && y <= 5)) v = v || 'b'; }
    return v;
  }

  const KARELER = ['on0', 'on1', 'on2', 'on3', 'arka0', 'arka1', 'arka2', 'arka3', 'yan0', 'yan1', 'yan2', 'yan3', 'oturOn', 'oturYan', 'oturArka', 'salla0', 'salla1'];
  const KW = 18, KH = 31;
  const sayfaOnbellek = new Map();
  function kisiSayfa(o) {
    const anahtar = JSON.stringify([o.ten, o.sac, o.sacTip, o.ust, o.ceket, o.alt, o.ayak, o.aks, o.kapson, o.bere, o.kravat, o.desen, o.seritRenk, o.cep, o.kambur, o.yelek, o.biyik, o.cantaRenk, o.toteRenk, o.atki, o.yorgun]);
    if (sayfaOnbellek.has(anahtar)) return sayfaOnbellek.get(anahtar);
    const c = document.createElement('canvas'); c.width = KW * KARELER.length; c.height = KH;
    const g = c.getContext('2d'); const meta = {};
    KARELER.forEach((ad, i) => { const r = kisiKare(o, ad); r.iz.yaz(g, i * KW, 0); meta[ad] = { i, el: r.el, goz: r.goz, bas: r.bas }; });
    const s = { c, meta };
    sayfaOnbellek.set(anahtar, s);
    return s;
  }
  function kisiKare(o, ad) {
    const G = new Iz(KW, KH), n = (x, y, c) => G.n(x + 1, y + 1, c);
    const ak = o.aks || [], has = (k) => ak.includes(k);
    const yon = ad.startsWith('on') ? 'on' : ad.startsWith('arka') ? 'arka' : ad.startsWith('yan') ? 'yan' : ad === 'oturOn' ? 'on' : ad === 'oturYan' ? 'yan' : ad === 'oturArka' ? 'arka' : 'on';
    const otur = ad.startsWith('otur'), salla = ad.startsWith('salla');
    const k = otur || salla ? 0 : +ad.slice(-1);
    const adimli = k === 1 || k === 3;
    const bob = otur ? 4 : adimli ? 1 : 0;
    const ten = o.ten, tenG = gol(ten, 0.3), tenI = isk(ten, 0.15);
    const sac = o.sac || '#2a1b12', sacG = gol(sac, 0.38), sacI = isk(sac, 0.28);
    const ust = o.ust, ustG = gol(ust, 0.3), ustI = isk(ust, 0.18);
    const govde = o.ceket || ust, govdeG = gol(govde, 0.32), govdeI = isk(govde, 0.18);
    const kol = o.yelek ? ust : govde, kolG = gol(kol, 0.32), kolI = isk(kol, 0.16);
    const alt = o.alt || '#2a3042', altG = gol(alt, 0.3), altK = gol(alt, 0.5);
    const ayk = o.ayak || '#1a1622', aykI = isk(ayk, 0.25);
    const bere = o.bere || '#2b2b33', kap = o.kapson || govde;
    const ty = 15 + bob, hy0 = 4 + bob + (o.kambur ? 1 : 0), hx0 = 3 + (o.kambur && yon === 'yan' ? 1 : 0);
    const res = { el: null, goz: [], bas: hy0 - 2 };
    // ---- bacaklar ----
    if (!otur) {
      if (yon !== 'yan') {
        const solK = k === 1 ? 1 : 0, sagK = k === 3 ? 1 : 0;
        for (let y = 22 + bob; y <= 26 - solK; y++) { n(5, y, alt); n(6, y, altG); }
        for (let y = 22 + bob; y <= 26 - sagK; y++) { n(9, y, alt); n(10, y, altG); }
        const ayakkabi = (x0, kalk) => { n(x0, 27 - kalk, ayk); n(x0 + 1, 27 - kalk, aykI); n(x0 + 2, 27 - kalk, ayk); n(x0, 28 - kalk, ayk); n(x0 + 1, 28 - kalk, ayk); n(x0 + 2, 28 - kalk, ayk); };
        ayakkabi(4, solK); ayakkabi(9, sagK);
      } else if (!adimli) {
        for (let y = 22 + bob; y <= 26; y++) { n(6, y, altK); n(7, y, alt); n(8, y, altG); }
        n(6, 27, ayk); n(7, 27, aykI); n(8, 27, ayk); n(9, 27, ayk); n(6, 28, ayk); n(7, 28, ayk); n(8, 28, ayk); n(9, 28, ayk); n(10, 28, ayk);
      } else {
        const arka = [[6, 7], [5, 6], [5, 6], [4, 5], [4, 5]], on = [[7, 8], [8, 9], [8, 9], [9, 10], [9, 10]];
        for (let i = 0; i < 5; i++) { const y = 22 + i; if (y < 22 + bob) continue; n(arka[i][0], y, altK); n(arka[i][1], y, altK); }
        n(3, 27, ayk); n(4, 27, ayk); n(5, 27, ayk); n(3, 28, ayk); n(4, 28, ayk); n(5, 28, ayk); n(6, 28, ayk);
        for (let i = 0; i < 5; i++) { const y = 22 + i; if (y < 22 + bob) continue; n(on[i][0], y, alt); n(on[i][1], y, altG); }
        n(9, 27, ayk); n(10, 27, aykI); n(11, 27, ayk); n(9, 28, ayk); n(10, 28, ayk); n(11, 28, ayk); n(12, 28, ayk);
      }
    } else if (yon === 'on') {
      for (let x = 4; x <= 11; x++) n(x, 26, x >= 10 ? altG : alt);
      n(5, 27, alt); n(6, 27, altG); n(9, 27, alt); n(10, 27, altG);
      n(4, 28, ayk); n(5, 28, aykI); n(6, 28, ayk); n(9, 28, ayk); n(10, 28, aykI); n(11, 28, ayk);
    } else if (yon === 'yan') {
      for (let x = 7; x <= 12; x++) { n(x, 24, alt); n(x, 25, altG); }
      n(11, 26, alt); n(12, 26, altG); n(11, 27, alt); n(12, 27, altG); n(11, 28, ayk); n(12, 28, aykI); n(13, 28, ayk);
    }
    // ---- sırt çantası (önden/yandan arkada) ----
    const cr = o.cantaRenk || '#3a3f55';
    if (has('canta') && yon === 'yan') { for (let y = ty + 1; y <= ty + 5; y++) { n(3, y, gol(cr, 0.2)); n(4, y, cr); } n(4, ty + 1, isk(cr, 0.2)); }
    // ---- gövde ----
    const govdeX = yon === 'yan' ? [5, 10] : [4, 11];
    for (let y = ty; y <= ty + 6; y++) for (let x = govdeX[0]; x <= govdeX[1]; x++) {
      if (y === ty && (x === govdeX[0] || x === govdeX[1])) continue;
      let c = govde, a = govdeG, l = govdeI;
      if (o.ceket && yon === 'on' && (x === 7 || x === 8) && y < ty + 6) { c = ust; a = ustG; l = ustI; }
      if (o.ceket && yon === 'yan' && x === 9 && y > ty && y < ty + 6) { c = ust; a = ustG; l = ustI; }
      let r = c;
      if (x === govdeX[1] || y === ty + 6) r = a; else if (x === govdeX[0] && y <= ty + 3) r = l; else if (y === ty && x <= 6) r = l;
      n(x, y, r);
    }
    if (!o.ceket && yon !== 'arka') { for (let x = govdeX[0]; x <= govdeX[1]; x++) n(x, ty + 6, gol(alt, 0.45)); if (yon === 'on') n(7, ty + 6, '#c9a44a'); }
    if (o.desen === 'serit' && yon !== 'arka') for (const y of [ty + 2, ty + 4]) for (let x = govdeX[0]; x <= govdeX[1]; x++) if (!(o.ceket && (x === 7 || x === 8))) n(x, y, kar(G.al(x + 1, y + 1) || govde, '#ffffff', 0.3));
    if (o.desen === 'yanserit') { const sr = o.seritRenk || '#ff5d7a'; for (let y = ty + 1; y <= ty + 5; y++) { if (yon !== 'yan') { n(govdeX[0], y, sr); n(govdeX[1], y, gol(sr, 0.25)); } else n(5, y, sr); } }
    if (yon === 'on') {
      if (has('kravat')) { const kv = o.kravat || '#6b45d6'; n(7, ty, kv); n(8, ty, gol(kv, 0.3)); for (let y = ty + 1; y <= ty + 4; y++) { n(7, y, kv); n(8, y, gol(kv, 0.3)); } n(7, ty + 5, gol(kv, 0.3)); }
      if (has('yaka')) { n(6, ty, '#eef2f8'); n(9, ty, '#d8dee8'); }
      if (has('onluk')) for (let y = ty + 3; y <= ty + 6; y++) for (let x = 5; x <= 10; x++) n(x, y, x === 10 || y === ty + 6 ? '#cfc8bb' : '#efe9de');
      if (has('canta')) { const st = gol(cr, 0.35); for (let y = ty; y <= ty + 3; y++) { n(5, y, st); n(10, y, st); } }
      if (has('atki')) { const at = o.atki || '#b8443a'; for (let x = 5; x <= 10; x++) n(x, ty, x >= 9 ? gol(at, 0.25) : at); n(9, ty + 1, at); n(9, ty + 2, gol(at, 0.25)); }
    }
    if (yon === 'yan') {
      if (has('kravat')) { const kv = o.kravat || '#6b45d6'; for (let y = ty + 1; y <= ty + 4; y++) n(10, y, kv); }
      if (has('onluk')) for (let y = ty + 3; y <= ty + 6; y++) { n(9, y, '#efe9de'); n(10, y, '#cfc8bb'); }
      if (has('atki')) { const at = o.atki || '#b8443a'; for (let x = 6; x <= 10; x++) n(x, ty, at); n(10, ty + 1, at); }
    }
    if (yon === 'arka') {
      if (has('canta')) { for (let y = ty + 1; y <= ty + 5; y++) for (let x = 5; x <= 10; x++) n(x, y, x === 10 || y === ty + 5 ? gol(cr, 0.3) : y === ty + 1 ? isk(cr, 0.2) : cr); n(7, ty + 3, gol(cr, 0.45)); n(8, ty + 3, gol(cr, 0.45)); }
      if (o.sacTip === 'kapson') for (let x = 5; x <= 10; x++) n(x, ty, gol(kap, 0.2));
    }
    // ---- kollar ----
    const elRenk = (x, y, ana) => n(x, y, ana ? ten : tenG);
    if (yon !== 'yan') {
      const solU = k === 1 ? -1 : k === 3 ? 1 : 0, sagU = -solU;
      const kolC = (x0, uz, sol, elVar) => { for (let y = ty + 1; y < ty + 1 + uz; y++) { n(x0, y, sol ? kolI : kol); n(x0 + 1, y, sol ? kol : kolG); } if (elVar) { elRenk(x0, ty + 1 + uz, true); elRenk(x0 + 1, ty + 1 + uz, sol); } return [x0, ty + 1 + uz]; };
      if (otur) { kolC(1, 4, true, true); res.el = kolC(13, 4, false, true); }
      else {
        kolC(1, o.cep ? 4 : 5 + solU, true, !o.cep);
        if (salla) { const sx = ad === 'salla1' ? 14 : 13; for (let y = ty - 3; y <= ty + 1; y++) { n(sx, y, kol); n(sx + 1, y, kolG); } n(sx, ty - 4, ten); n(sx + 1, ty - 4, tenG); n(sx, ty - 5, ten); res.el = [sx, ty - 5]; }
        else if (has('tepsi')) { for (let y = ty - 1; y <= ty + 2; y++) { n(13, y, kol); n(14, y, kolG); } n(13, ty - 2, ten); n(14, ty - 2, tenG); for (let x = 10; x <= 16; x++) n(x, ty - 3, x === 16 ? '#8a8578' : '#c9c4b8'); n(11, ty - 4, '#c2412f'); n(11, ty - 5, '#e8b098'); n(14, ty - 4, '#c2412f'); n(14, ty - 5, '#e8b098'); res.el = null; }
        else res.el = kolC(13, o.cep ? 4 : 5 + sagU, false, !o.cep);
      }
      if (yon === 'arka' && res.el) res.el = null;
    } else {
      let kp;
      if (otur) kp = [[7, ty + 1], [7, ty + 2], [8, ty + 3], [8, ty + 4]];
      else if (k === 1) kp = [[7, ty + 1], [7, ty + 2], [6, ty + 3], [6, ty + 4], [5, ty + 5]];
      else if (k === 3) kp = [[7, ty + 1], [7, ty + 2], [8, ty + 3], [8, ty + 4], [9, ty + 5]];
      else kp = [[7, ty + 1], [7, ty + 2], [7, ty + 3], [7, ty + 4], [7, ty + 5]];
      if (o.cep) kp = kp.slice(0, 4);
      for (const [x, y] of kp) { n(x - 1, y, gol(govde, 0.5)); n(x, y, kol); n(x + 1, y, kolG); }
      const son = kp[kp.length - 1];
      if (!o.cep) { n(son[0], son[1] + 1, ten); n(son[0] + 1, son[1] + 1, tenG); res.el = [son[0] + 1, son[1] + 1]; }
    }
    // ---- boyun ve kafa ----
    n(7, hy0 + 10, tenG); n(8, hy0 + 10, tenG);
    if (o.sacTip === 'uzun' && yon === 'on') for (let y = 3; y <= 9; y++) for (let x = 0; x <= 9; x++) if (!ic(x, y) && x >= 0 && x <= 9) n(hx0 + x, hy0 + y, sacG);
    for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) {
      if (!ic(x, y)) continue;
      let c = ten;
      if (x === 9 || y === 9 || (x === 8 && y >= 7)) c = tenG; else if (x === 1 && y >= 2 && y <= 4) c = tenI;
      n(hx0 + x, hy0 + y, c);
    }
    const yuzG = kar(ten, '#2a1a3a', 0.18);
    // yüz
    if (yon === 'on') {
      const gz = '#1a1020'; n(hx0 + 3, hy0 + 5, gz); n(hx0 + 3, hy0 + 6, gz); n(hx0 + 6, hy0 + 5, gz); n(hx0 + 6, hy0 + 6, gz);
      res.goz = [[hx0 + 3 + 1, hy0 + 5 + 1], [hx0 + 6 + 1, hy0 + 5 + 1]];
      n(hx0 + 2, hy0 + 7, kar(ten, '#ff6a7a', o.yorgun ? 0.08 : 0.3)); n(hx0 + 7, hy0 + 7, kar(ten, '#ff6a7a', o.yorgun ? 0.08 : 0.3));
      if (o.yorgun) { const gm = kar(ten, '#4a2a62', 0.42); n(hx0 + 3, hy0 + 7, gm); n(hx0 + 6, hy0 + 7, gm); } // gözaltı morluğu
      n(hx0 + 4, hy0 + 8, kar(ten, '#6a2a2a', 0.3)); n(hx0 + 5, hy0 + 8, kar(ten, '#6a2a2a', 0.3));
      if (o.kas) { const kc = gol(sac, 0.2); if (o.kas === 'catik') { n(hx0 + 2, hy0 + 3, kc); n(hx0 + 3, hy0 + 4, kc); n(hx0 + 7, hy0 + 3, kc); n(hx0 + 6, hy0 + 4, kc); } else { n(hx0 + 2, hy0 + 4, kc); n(hx0 + 3, hy0 + 4, kc); n(hx0 + 6, hy0 + 4, kc); n(hx0 + 7, hy0 + 4, kc); } }
    } else if (yon === 'yan') {
      const gz = '#1a1020'; n(hx0 + 7, hy0 + 5, gz); n(hx0 + 7, hy0 + 6, gz); res.goz = [[hx0 + 7 + 1, hy0 + 5 + 1]];
      n(hx0 + 4, hy0 + 5, tenG); n(hx0 + 4, hy0 + 6, tenG);
      n(hx0 + 10, hy0 + 6, ten); n(hx0 + 8, hy0 + 8, kar(ten, '#6a2a2a', 0.3));
      n(hx0 + 7, hy0 + 7, kar(ten, '#ff6a7a', 0.3));
      if (o.kas) n(hx0 + 7, hy0 + 4, gol(sac, 0.2));
    }
    if (has('sakal') && yon !== 'arka') { const sk = kar(ten, sac, 0.26), sk2 = kar(ten, sac, 0.38); for (let y = 8; y <= 9; y++) for (let x = 1; x <= 8; x++) if (ic(x, y) && (yon === 'on' || x >= 5) && !(y === 8 && (x === 4 || x === 5) && yon === 'on')) n(hx0 + x, hy0 + y, y === 9 ? sk2 : sk); if (yon === 'on') { n(hx0 + 1, hy0 + 7, sk); n(hx0 + 8, hy0 + 7, sk); } }
    if (has('biyik') && yon !== 'arka') { const bc = o.biyik || sac; if (yon === 'on') for (let x = 3; x <= 6; x++) n(hx0 + x, hy0 + 7, bc); else { n(hx0 + 8, hy0 + 7, bc); n(hx0 + 9, hy0 + 7, bc); } }
    if (o.sacTip === 'kel') { n(hx0 + 3, hy0 + 1, tenI); n(hx0 + 4, hy0 + 1, isk(ten, 0.35)); }
    // saç
    const rolRenk = { b: sac, g: sacG, i: sacI, B: bere, Bg: gol(bere, 0.3), Bi: isk(bere, 0.22), K: kap, Kg: gol(kap, 0.35) };
    for (let y = -4; y <= 13; y++) for (let x = -2; x <= 11; x++) { const r = sacRol(o.sacTip || 'kisa', yon, x, y); if (r) n(hx0 + x, hy0 + y, rolRenk[r]); }
    if (o.sacTip === 'kapson' && yon === 'on') for (let x = 2; x <= 7; x++) if (G.al(hx0 + x + 1, hy0 + 3 + 1) === ten || G.al(hx0 + x + 1, hy0 + 3 + 1) === tenI) n(hx0 + x, hy0 + 3, yuzG);
    if (has('gozluk') && yon !== 'arka') { const fr = '#18141e', cam = '#a9d4f0'; if (yon === 'on') { n(hx0 + 2, hy0 + 5, fr); n(hx0 + 3, hy0 + 5, cam); n(hx0 + 4, hy0 + 5, fr); n(hx0 + 5, hy0 + 5, fr); n(hx0 + 6, hy0 + 5, cam); n(hx0 + 7, hy0 + 5, fr); } else { n(hx0 + 5, hy0 + 5, fr); n(hx0 + 6, hy0 + 5, fr); n(hx0 + 7, hy0 + 5, cam); n(hx0 + 8, hy0 + 5, fr); } }
    if (has('kulaklik')) { const kk = '#24222c'; for (let x = 1; x <= 8; x++) n(hx0 + x, hy0 - 2, kk); if (yon === 'on' || yon === 'arka') { n(hx0 - 1, hy0 + 4, kk); n(hx0 - 1, hy0 + 5, kk); n(hx0 + 10, hy0 + 4, kk); n(hx0 + 10, hy0 + 5, kk); } else { n(hx0 + 4, hy0 + 4, kk); n(hx0 + 4, hy0 + 5, kk); n(hx0 + 5, hy0 + 4, kk); n(hx0 + 5, hy0 + 5, kk); } }
    // tote
    if (has('tote') && yon !== 'arka') { const tr = o.toteRenk || '#e8d9b5'; if (yon === 'on') { for (let y = ty; y <= ty + 2; y++) n(12, y, gol(tr, 0.4)); for (let y = ty + 3; y <= ty + 6; y++) { n(13, y, tr); n(14, y, y === ty + 6 ? gol(tr, 0.2) : tr); n(15, y, gol(tr, 0.2)); } } else { for (let y = ty + 3; y <= ty + 6; y++) { n(4, y, tr); n(5, y, gol(tr, 0.2)); } } }
    // el eşyaları
    const e = res.el;
    if (e && yon !== 'arka') {
      const [ex, ey] = e; const sag = 1;
      if (has('sigara')) { n(ex + sag, ey, '#f2efe8'); n(ex + sag + 1, ey, '#ff7a2a'); }
      if (has('telefon')) { n(ex - 1, ey - 1, '#121016'); n(ex - 1, ey, '#121016'); n(ex - 1, ey - 2, '#9fd2ff'); }
      if (has('kahve')) { n(ex + 1, ey - 1, '#f2ede4'); n(ex + 2, ey - 1, '#d8d2c6'); n(ex + 1, ey, '#f2ede4'); n(ex + 2, ey, '#d8d2c6'); n(ex + 1, ey - 2, '#6a3a1e'); }
      if (has('poset')) { for (let y = ey + 1; y <= ey + 3; y++) { n(ex, y, '#f4f2ec'); n(ex + 1, y, '#f4f2ec'); n(ex + 2, y, '#d6d2c8'); } n(ex, ey + 2, '#c0392b'); n(ex + 1, ey + 2, '#c0392b'); }
      if (has('tespih')) { n(ex, ey + 1, '#8a1f2b'); n(ex + 1, ey + 2, '#a8283a'); n(ex, ey + 3, '#8a1f2b'); }
      if (has('tablet')) { n(ex - 1, ey - 2, '#22252e'); n(ex, ey - 2, '#22252e'); n(ex - 1, ey - 1, '#3a4a6a'); n(ex, ey - 1, '#22252e'); }
    }
    if (has('baston') && !otur) { const bx = yon === 'yan' ? 11 : 15; for (let y = ty + 5; y <= 28; y++) n(bx, y, y === ty + 5 ? '#7a5234' : '#5a3a24'); }
    G.hat(OUT);
    return { iz: G, el: res.el ? [res.el[0] + 1, res.el[1] + 1] : null, goz: res.goz, bas: res.bas + 1 };
  }

  /* ================= ARAÇLAR ================= */
  /* Araçlar insanlarla aynı açıdan görünür: yandan giderken yan yüzü ve tavanı, bize gelirken önü, uzaklaşırken arkası.
     ARAC_BOY: [boy, yan yükseklik, ön genişlik, ön yükseklik] sanat pikseli. */
  const ARAC_BOY = { sedan: [27, 15, 16, 25], taksi: [27, 17, 16, 27], polis: [27, 17, 16, 27], eski: [26, 15, 16, 25], minibus: [33, 19, 17, 29], ambulans: [33, 20, 17, 30], otobus: [58, 23, 19, 40], motor: [19, 23, 11, 25] };
  const ARAC_RENK = { taksi: '#f2bd18', polis: '#eef1f6', ambulans: '#f4f6fa', minibus: '#ecd9a4' };
  const aracOnbellek = new Map();
  function aracYan(tip, renk) {
    const [L, H] = ARAC_BOY[tip] || ARAC_BOY.sedan, G = new Iz(L + 2, H + 2), n = (x, y, c) => G.n(x + 1, y + 1, c), r = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) n(x + i, y + j, c); };
    const teker = (cx, cy, b) => { for (let y = -b; y <= b; y++) for (let x = -b; x <= b; x++) { const dd = x * x + y * y; if (dd <= b * b + 1) n(cx + x, cy + y, dd <= 1 ? '#c9ccd6' : dd <= (b - 1) * (b - 1) ? '#4a4a55' : '#17171d'); } };
    const cam = '#26405e', camI = '#7fb0d8', isikOn = [], isikArka = [];
    if (tip === 'motor') {
      const kutu = renk || '#e8483b'; teker(4, H - 4, 3); teker(14, H - 4, 3);
      r(4, H - 7, 10, 2, '#3a3a46'); r(6, H - 9, 6, 2, '#d8dae2'); r(12, H - 11, 2, 5, '#8a8c98'); r(12, H - 12, 3, 1, '#23232c'); // gövde, gidon
      r(7, H - 17, 5, 8, '#2f3a55'); r(7, H - 17, 1, 8, '#445274'); r(11, H - 15, 3, 2, '#2f3a55'); r(9, H - 10, 4, 2, '#23293a'); r(11, H - 8, 2, 4, '#23293a'); // sürücü
      r(7, H - 23, 6, 6, '#f0f1f5'); r(7, H - 23, 6, 1, '#ffffff'); r(10, H - 21, 3, 2, '#2a3a52'); // kask
      r(0, H - 18, 7, 9, kutu); r(0, H - 18, 7, 1, isk(kutu, 0.4)); r(6, H - 17, 1, 8, gol(kutu, 0.3)); r(1, H - 14, 4, 2, '#fff4e0'); // yemek kutusu
      isikOn.push([L - 1, H - 9]); isikArka.push([1, H - 8]);
    } else {
      const gv = ARAC_RENK[tip] || renk || '#4a5a7a', gI = isk(gv, 0.35), gG = gol(gv, 0.3), gK = gol(gv, 0.5);
      const kutuTip = tip === 'minibus' || tip === 'ambulans' || tip === 'otobus', ust = tip === 'taksi' || tip === 'polis' || tip === 'ambulans' ? 2 : 0, tb = H - 3;
      if (tip === 'otobus') {
        r(0, 1, L, tb - 1, gv); r(1, 0, L - 2, 3, '#f2f5f8'); r(1, 0, L - 2, 1, '#ffffff'); r(0, 3, L, 1, gI);
        r(2, 5, L - 4, 7, cam); for (let x = 2; x < L - 3; x += 8) { r(x + 6, 5, 2, 7, gG); r(x + 1, 6, 1, 3, camI); r(x + 2, 6, 1, 2, camI); }
        for (const x of [14, 38]) { r(x, 5, 8, tb - 6, gK); r(x + 1, 6, 3, tb - 8, camI); r(x + 4, 6, 3, tb - 8, '#5f94c0'); } // kapılar
        r(0, 13, L, 2, '#f2f5f8'); r(0, tb - 1, L, 1, gK); r(L - 8, 3, 7, 2, '#ffb03a'); teker(9, H - 4, 3); teker(L - 10, H - 4, 3);
      } else if (kutuTip) {
        r(0, ust + 1, L - 2, tb - ust - 1, gv); r(L - 2, ust + 6, 2, tb - ust - 6, gv); r(1, ust, L - 5, 2, gI); r(1, ust, L - 5, 1, '#ffffff');
        if (tip === 'minibus') { r(2, ust + 4, L - 6, 5, cam); for (const x of [8, 15, 22]) r(x, ust + 4, 2, 5, gG); for (const x of [3, 10, 17, 24]) { n(x, ust + 5, camI); n(x + 1, ust + 5, camI); n(x, ust + 6, camI); } r(0, ust + 10, L, 2, '#c8483c'); }
        else { r(L - 10, ust + 4, 8, 5, cam); n(L - 8, ust + 5, camI); n(L - 7, ust + 5, camI); r(0, ust + 10, L, 2, '#d8302f'); r(6, ust + 4, 2, 5, '#d8302f'); r(4, ust + 5, 6, 2, '#d8302f'); r(15, ust + 4, 5, 4, '#ffffff'); n(17, ust + 5, '#2350b0'); r(18, 0, 4, 2, '#3a7bff'); r(14, 0, 4, 2, '#ff2b4a'); }
        r(0, tb - 1, L, 1, gK); teker(7, H - 4, 3); teker(L - 8, H - 4, 3);
      } else {
        const ka = tip === 'eski'; // kasa: tavan, cam kuşağı, omuz çizgisi, kapılar
        r(ka ? 6 : 7, ust, 11, 1, gI); r(ka ? 5 : 6, ust + 1, 13, 2, gv); r(ka ? 5 : 6, ust + 1, 13, 1, gI);
        for (let y = 0; y < 4; y++) { const sol = (ka ? 5 : 6) - Math.floor(y / 2), sag = (ka ? 19 : 19) + Math.floor(y * 0.8); for (let x = sol; x < sag; x++) n(x, ust + 3 + y, x === sol || x === sag - 1 || x === 12 ? gG : cam); }
        for (const x of [ka ? 7 : 8, 14]) { n(x, ust + 3, camI); n(x + 1, ust + 3, camI); n(x, ust + 4, camI); }
        r(0, ust + 7, L, tb - ust - 7, gv); r(1, ust + 6, 4, 1, gI); r(21, ust + 6, L - 23, 1, gI); r(0, ust + 7, L, 1, gI); r(0, tb - 2, L, 2, gG); r(12, ust + 8, 1, 4, gG); n(10, ust + 8, gK); n(18, ust + 8, gK);
        r(0, tb - 1, L, 1, '#23232c'); if (ka) { r(0, tb - 1, 3, 1, '#c8c8d0'); r(L - 3, tb - 1, 3, 1, '#c8c8d0'); }
        if (tip === 'taksi') { r(9, 0, 7, 2, '#1c1c22'); r(10, 0, 5, 1, '#fff3a0'); for (let x = 0; x < L; x += 2) { n(x, ust + 9, '#1c1c22'); n(x + 1, ust + 10, '#1c1c22'); } }
        if (tip === 'polis') { r(9, 0, 4, 2, '#3a7bff'); r(13, 0, 4, 2, '#ff2b4a'); r(0, ust + 9, L, 2, '#2350b0'); }
        teker(6, H - 4, 3); teker(L - 7, H - 4, 3);
      }
      const ly = kutuTip ? tb - 5 : ust + 8; r(L - 2, ly, 2, 2, '#fff6d0'); r(0, ly, 2, 2, '#d8303a'); isikOn.push([L, ly + 1]); isikArka.push([1, ly + 1]);
    }
    G.hat(OUT); const c = G.tuval(); c.on = isikOn; c.arka = isikArka; return c;
  }
  function aracDik(tip, renk, on) {
    const [, , W, H] = ARAC_BOY[tip] || ARAC_BOY.sedan, G = new Iz(W + 2, H + 2), n = (x, y, c) => G.n(x + 1, y + 1, c), r = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) n(x + i, y + j, c); };
    const cam = '#26405e', camI = '#7fb0d8'; let isik = [];
    if (tip === 'motor') {
      const kutu = renk || '#e8483b', o = Math.floor(W / 2);
      r(o - 1, H - 7, 3, 7, '#17171d'); r(o, H - 6, 1, 5, '#4a4a55'); r(o - 3, H - 11, 7, 4, on ? '#d8dae2' : '#3a3a46'); r(0, H - 13, W, 1, '#23232c');
      r(o - 3, H - 19, 7, 8, '#2f3a55'); r(o - 3, H - 19, 1, 8, '#445274');
      if (on) { r(o - 3, 0, 7, 7, '#f0f1f5'); r(o - 2, 2, 5, 3, '#2a3a52'); n(o - 1, 2, camI); isik = [[o + 1, H - 9]]; r(o - 1, H - 10, 3, 2, '#fff6d0'); }
      else { r(o - 3, 0, 7, 6, '#f0f1f5'); r(o - 4, H - 19, 9, 10, kutu); r(o - 4, H - 19, 9, 1, isk(kutu, 0.4)); r(o - 2, H - 15, 5, 3, '#fff4e0'); isik = [[o + 1, H - 8]]; r(o - 1, H - 9, 3, 1, '#d8303a'); }
    } else {
      const gv = ARAC_RENK[tip] || renk || '#4a5a7a', gI = isk(gv, 0.35), gG = gol(gv, 0.3), gK = gol(gv, 0.5), kutuTip = tip === 'minibus' || tip === 'ambulans' || tip === 'otobus', ust = tip === 'taksi' || tip === 'polis' || tip === 'ambulans' ? 2 : 0;
      r(0, H - 4, 4, 4, '#17171d'); r(W - 4, H - 4, 4, 4, '#17171d'); // tekerler
      const tabanY = H - 3;
      if (kutuTip) { // uzun tavan, dik burun
        const yuz = tip === 'otobus' ? 15 : 13, ty = tabanY - yuz; r(0, ust, W, tabanY - ust, gv); r(1, ust, W - 2, ty - ust, tip === 'otobus' ? '#f2f5f8' : gI); r(0, ust, 1, ty - ust, gG); r(W - 1, ust, 1, ty - ust, gG);
        if (tip === 'otobus') { for (const y of [6, 15]) { r(5, y, W - 10, 5, '#c3ccd8'); r(6, y + 1, W - 12, 3, '#9aa6b6'); } } else for (let y = ust + 3; y < ty - 1; y += 4) r(3, y, W - 6, 1, gG);
        r(0, ty, W, 1, gK); r(1, ty + 2, W - 2, 6, cam); for (let i = 0; i < 4; i++) { n(3 + i, ty + 6 - i, camI); n(4 + i, ty + 6 - i, camI); }
        if (tip === 'otobus') r(3, ty + 1, W - 6, 2, on ? '#ffb03a' : gK); if (tip === 'minibus') r(0, tabanY - 5, W, 1, '#c8483c'); if (tip === 'ambulans') { r(0, tabanY - 5, W, 1, '#d8302f'); const o = Math.floor(W / 2), cy = ust + 6; r(o - 3, cy - 1, 7, 3, '#d8302f'); r(o - 1, cy - 3, 3, 7, '#d8302f'); r(o - 4, 0, 4, 2, '#ff2b4a'); r(o + 1, 0, 4, 2, '#3a7bff'); }
      } else { // bagaj ya da kaput, cam, tavan, cam, burun
        r(1, ust, W - 2, tabanY - ust, gv); r(0, ust + 3, W, tabanY - ust - 3, gv); r(1, ust, W - 2, 1, gI);
        r(2, ust + 3, W - 4, 2, cam); r(2, ust + 5, W - 4, 7, gI); r(2, ust + 11, W - 4, 1, gG); r(1, ust + 5, 1, 7, gG); r(W - 2, ust + 5, 1, 7, gG);
        r(1, ust + 12, W - 2, 4, cam); r(0, ust + 12, 1, 4, gG); r(W - 1, ust + 12, 1, 4, gG); for (let i = 0; i < 3; i++) { n(3 + i, ust + 15 - i, camI); n(4 + i, ust + 15 - i, camI); }
        r(0, ust + 16, W, 1, gI); r(1, ust + 17, W - 2, 2, on ? isk(gv, 0.18) : gv);
        const o = Math.floor(W / 2); if (tip === 'taksi') { r(o - 4, ust + 6, 8, 4, '#1c1c22'); r(o - 3, ust + 7, 6, 2, '#fff3a0'); } if (tip === 'polis') { r(o - 4, ust + 7, 4, 2, '#ff2b4a'); r(o, ust + 7, 4, 2, '#3a7bff'); r(0, ust + 19, W, 1, '#2350b0'); }
      }
      r(0, tabanY - 1, W, 1, gK); r(4, tabanY - 1, W - 8, 2, '#23232c');
      if (on) { r(1, tabanY - 4, 3, 2, '#fff6d0'); r(W - 4, tabanY - 4, 3, 2, '#fff6d0'); r(5, tabanY - 4, W - 10, 2, '#23232c'); } else { r(0, tabanY - 4, 3, 2, '#d8303a'); r(W - 3, tabanY - 4, 3, 2, '#d8303a'); r(5, tabanY - 3, W - 10, 2, '#f4f6fa'); }
      isik = [[2, tabanY - 2], [W - 2, tabanY - 2]];
    }
    G.hat(OUT); const c = G.tuval(); c.on = on ? isik : []; c.arka = on ? [] : isik; return c;
  }
  function aracSprite(tip, renk, yon) {
    const k = tip + '|' + renk + '|' + yon;
    if (aracOnbellek.has(k)) return aracOnbellek.get(k);
    let c;
    if (yon === 'asagi' || yon === 'yukari') c = aracDik(tip, renk, yon === 'asagi');
    else {
      c = aracYan(tip, renk);
      if (yon === 'sol') { const t = c; c = document.createElement('canvas'); c.width = t.width; c.height = t.height; const g = c.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(t, 0, 0); const cev = (L) => L.map(([x, y]) => [t.width - 1 - x, y]); c.on = cev(t.on); c.arka = cev(t.arka); }
    }
    aracOnbellek.set(k, c);
    return c;
  }

  /* ================= HAYVANLAR ================= */
  const hayvanOnbellek = new Map();
  function hayvan(tur, kare, renk, desen) {
    const k = [tur, kare, renk, desen].join('|');
    if (hayvanOnbellek.has(k)) return hayvanOnbellek.get(k);
    let G;
    if (tur === 'kedi') {
      G = new Iz(15, 12); const n = (x, y, c) => G.n(x + 1, y + 1, c);
      const c = renk, cg = gol(c, 0.35), ci = isk(c, 0.2), alaca = desen === 'alaca', tekir = desen === 'tekir';
      if (kare === 'uyu') {
        for (let y = 4; y <= 8; y++) for (let x = 1; x <= 10; x++) { const d = ((x - 5.5) / 5) ** 2 + ((y - 6.3) / 2.6) ** 2; if (d <= 1) n(x, y, y >= 8 || x >= 10 ? cg : y === 4 ? ci : c); }
        for (let x = 1; x <= 7; x++) n(x, 8, cg); n(1, 7, cg);
        n(8, 3, c); n(10, 3, c); n(9, 4, c); n(8, 5, cg); n(9, 5, cg); n(10, 5, cg);
        if (tekir) { n(4, 5, cg); n(6, 5, cg); }
        if (alaca) { n(3, 6, '#f3efe8'); n(4, 6, '#f3efe8'); n(6, 5, '#d07a2a'); }
      } else if (kare === 'otur') {
        for (let y = 4; y <= 9; y++) for (let x = 3; x <= 7; x++) { if ((y === 4 && (x === 3 || x === 7))) continue; n(x, y, x === 7 || y === 9 ? cg : x === 3 ? ci : c); }
        for (let y = 0; y <= 4; y++) for (let x = 5; x <= 9; x++) { if ((y === 0 && x !== 5 && x !== 9) || (y === 4 && (x === 5 || x === 9))) continue; n(x, y, x === 9 ? cg : c); }
        n(6, 2, '#9fe060'); n(8, 2, '#9fe060'); n(7, 3, '#e88a9a');
        for (let x = 0; x <= 4; x++) n(x, 9, cg); n(0, 8, cg);
        if (tekir) { n(4, 5, cg); n(4, 7, cg); n(6, 6, cg); }
        if (alaca) { n(4, 6, '#f3efe8'); n(5, 7, '#f3efe8'); n(5, 6, '#f3efe8'); n(4, 5, '#d07a2a'); }
      } else {
        const a = kare === 'yuru1';
        for (let y = 3; y <= 6; y++) for (let x = 2; x <= 9; x++) { if ((y === 3 || y === 6) && (x === 2 || x === 9)) continue; n(x, y, y === 6 ? cg : y === 3 ? ci : c); }
        for (let y = 1; y <= 4; y++) for (let x = 9; x <= 12; x++) { if (y === 1 && (x === 10 || x === 11)) continue; n(x, y, x === 12 ? cg : c); }
        n(9, 0, c); n(12, 0, c); n(11, 2, '#9fe060'); n(12, 3, '#e88a9a');
        const bacak = a ? [2, 5, 7, 9] : [3, 4, 8, 9];
        for (const x of bacak) { n(x, 7, cg); n(x, 8, cg); }
        n(1, 3, cg); n(0, 2, cg); n(0, 1, cg);
        if (tekir) { n(4, 3, cg); n(6, 3, cg); n(8, 3, cg); n(4, 4, cg); n(6, 4, cg); }
        if (alaca) { n(4, 5, '#f3efe8'); n(5, 5, '#f3efe8'); n(5, 4, '#f3efe8'); n(7, 3, '#d07a2a'); n(8, 3, '#d07a2a'); }
      }
      G.hat(OUT);
    } else if (tur === 'kopek') {
      G = new Iz(22, 14); const n = (x, y, c) => G.n(x + 1, y + 1, c);
      const c = '#c9a46a', cg = '#9c7a48', ci = '#e2c48e';
      if (kare === 'uyu') {
        for (let y = 6; y <= 10; y++) for (let x = 1; x <= 15; x++) { const d = ((x - 8) / 7.5) ** 2 + ((y - 8.4) / 2.8) ** 2; if (d <= 1) n(x, y, y >= 10 ? cg : y === 6 ? ci : c); }
        for (let y = 6; y <= 10; y++) for (let x = 14; x <= 19; x++) { const d = ((x - 16.5) / 3) ** 2 + ((y - 8.5) / 2.4) ** 2; if (d <= 1) n(x, y, y >= 10 ? cg : c); }
        n(15, 6, cg); n(16, 6, cg); n(15, 7, cg); n(14, 5, '#ffd400'); n(18, 8, '#2a1a14'); n(19, 9, '#2a1a14');
      } else {
        const a = kare === 'yuru1';
        for (let y = 4; y <= 8; y++) for (let x = 3; x <= 14; x++) { if ((y === 4 || y === 8) && (x === 3 || x === 14)) continue; n(x, y, y >= 8 ? cg : y === 4 ? ci : c); }
        for (let y = 1; y <= 6; y++) for (let x = 14; x <= 18; x++) { if ((y === 1 && (x === 14 || x === 18)) || (y === 6 && x === 14)) continue; n(x, y, x === 18 && y >= 4 ? cg : c); }
        n(19, 4, '#2a1a14'); n(19, 5, cg); n(17, 3, '#1a1020'); n(15, 1, cg); n(15, 2, cg); n(14, 2, cg); n(16, 0, '#ffd400');
        const bacak = a ? [4, 7, 11, 13] : [5, 6, 12, 13];
        for (const x of bacak) for (let y = 9; y <= 11; y++) n(x, y, cg);
        n(2, 4, cg); n(1, 3, cg); n(1, 2, cg); n(0, 1, cg);
      }
      G.hat(OUT);
    } else if (tur === 'guvercin') {
      G = new Iz(9, 7); const n = (x, y, c) => G.n(x + 1, y + 1, c);
      const c = renk || '#8b93a6', cg = gol(c, 0.3);
      if (kare === 'uc0' || kare === 'uc1') {
        const up = kare === 'uc0';
        for (let x = 1; x <= 5; x++) n(x, 3, c); n(6, 2, c); n(6, 3, '#5f8f7a'); n(7, 3, '#e2a04a');
        for (let x = 2; x <= 4; x++) n(x, up ? 1 : 5, cg); n(3, up ? 0 : 5, cg); n(3, up ? 2 : 4, cg);
      } else {
        const gag = kare === 'gagala';
        for (let y = 2; y <= 4; y++) for (let x = 1; x <= 5; x++) { if (y === 2 && x === 1) continue; n(x, y, y === 4 ? cg : c); }
        n(2, 3, cg); n(3, 3, cg);
        if (gag) { n(6, 4, '#5f8f7a'); n(7, 4, c); n(7, 5, '#e2a04a'); } else { n(5, 1, '#5f8f7a'); n(6, 1, c); n(6, 0, c); n(7, 1, '#e2a04a'); }
        n(3, 5, '#d0706a'); n(4, 5, '#d0706a');
      }
      G.hat(OUT);
    } else if (tur === 'marti') {
      G = new Iz(16, 8); const n = (x, y, c) => G.n(x + 1, y + 1, c);
      const up = kare === 'uc0';
      for (let x = 3; x <= 10; x++) n(x, 4, '#f4f4f6'); for (let x = 4; x <= 9; x++) n(x, 5, '#dcdce2');
      n(11, 3, '#f4f4f6'); n(11, 4, '#f4f4f6'); n(12, 3, '#f2b33a'); n(10, 3, '#f4f4f6'); n(11, 2, '#f4f4f6'); n(11, 3, '#1a1020');
      n(2, 4, '#a9b0bd'); n(1, 5, '#a9b0bd');
      if (up) { for (let i = 0; i < 4; i++) { n(5 + i, 3 - i, '#a9b0bd'); n(6 + i, 3 - i, '#c9ced8'); } n(9, 0, '#3a3a44'); n(10, 0, '#3a3a44'); }
      else { for (let i = 0; i < 3; i++) { n(5 + i, 6 + (i > 1 ? 0 : i), '#a9b0bd'); } for (let x = 5; x <= 10; x++) n(x, 3, '#c9ced8'); n(1, 3, '#a9b0bd'); n(14, 3, '#a9b0bd'); for (let x = 0; x <= 4; x++) n(x, 3, '#c9ced8'); for (let x = 11; x <= 14; x++) n(x, 4, '#a9b0bd'); }
      G.hat(OUT);
    } else if (tur === 'ordek') {
      G = new Iz(10, 7); const n = (x, y, c) => G.n(x + 1, y + 1, c);
      const erk = desen === 'erkek';
      for (let y = 3; y <= 4; y++) for (let x = 0; x <= 5; x++) n(x, y, y === 4 ? '#5a4030' : '#8a6a48');
      n(1, 2, '#7a5a3a'); n(0, 2, '#7a5a3a');
      for (let y = 0; y <= 2; y++) for (let x = 5; x <= 6; x++) n(x, y, erk ? '#2a7a4a' : '#8a6a48');
      n(7, 1, '#e8a33a'); n(6, 1, '#1a1020'); if (erk) n(5, 3, '#f2f2f2');
      G.hat(OUT);
    }
    const c = G.tuval(); hayvanOnbellek.set(k, c); return c;
  }

  /* ================= AĞAÇLAR ================= */
  const agacOnbellek = new Map();
  function agac(tip, tohum) {
    const k = tip + '|' + tohum;
    if (agacOnbellek.has(k)) return agacOnbellek.get(k);
    const boy = { cinar: [46, 44], yuvarlak: [32, 30], cicek: [32, 30], servi: [16, 42] }[tip] || [32, 30];
    const [w, h] = boy, G = new Iz(w, h);
    const pal = tip === 'servi' ? ['#13301d', '#1b4128', '#245234', '#2f6640'] : tip === 'cicek' ? ['#24502c', '#2f6338', '#3c7a44', '#4f9454'] : ['#1f4826', '#2a5c31', '#386f3b', '#4c8a48', '#64a35a'];
    const lekeler = [];
    const rr = (i) => R(tohum * 13.7 + i * 3.1);
    if (tip === 'servi') { for (let i = 0; i < 6; i++) lekeler.push([w / 2 + (rr(i) - 0.5) * 3, 6 + i * 5.4, 6.2 - Math.abs(i - 2.6) * 0.5]); }
    else {
      const cx = w / 2, cy = h * 0.46, Rr = w * 0.36;
      lekeler.push([cx, cy, Rr]);
      const n = tip === 'cinar' ? 9 : 6;
      for (let i = 0; i < n; i++) { const a = rr(i) * Math.PI * 2, d = Rr * (0.45 + rr(i + 9) * 0.4); lekeler.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.85, Rr * (0.42 + rr(i + 20) * 0.25)]); }
    }
    const merkez = lekeler[0];
    for (let y = 0; y < h - 2; y++) for (let x = 0; x < w; x++) {
      let f = -1, bl = null;
      for (const L of lekeler) { const d = Math.hypot(x + 0.5 - L[0], (y + 0.5 - L[1]) * (tip === 'servi' ? 0.55 : 1)); const v = 1 - d / L[2]; if (v > f) { f = v; bl = L; } }
      if (f <= 0) continue;
      const dx = (x - bl[0]) / bl[2], dy = (y - bl[1]) / bl[2];
      let v = 0.55 - dx * 0.35 - dy * 0.5 + (R(x * 7.7 + y * 3.3 + tohum) - 0.5) * 0.35 - (1 - f) * 0.15;
      const gx = (x - merkez[0]) / w, gy = (y - merkez[1]) / h; v -= (gx * 0.25 + gy * 0.6);
      v = Math.max(0, Math.min(0.999, v));
      const idx = Math.min(pal.length - 1, Math.floor(v * pal.length + bayer(x, y) - 0.5 + 0.5));
      G.n(x, y, pal[Math.max(0, idx)]);
      if (tip === 'cicek' && v > 0.55 && R(x * 3.7 + y * 9.1 + tohum) > 0.82) G.n(x, y, R(x + y) > 0.5 ? '#f6b8d0' : '#f28ab0');
    }
    G.hat(tip === 'servi' ? '#0b1d12' : '#10241a');
    const c = G.tuval(); c.dip = h - 1; while (c.dip > 0 && !G.c.slice(c.dip * w, c.dip * w + w).some(Boolean)) c.dip--; // tacın en alt satırı: gövde buna değer
    agacOnbellek.set(k, c); return c;
  }

  /* ================= PİKSEL FONT ================= */
  const F5 = {
    A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'], B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
    C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'], D: ['11100', '10010', '10001', '10001', '10001', '10010', '11100'],
    E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'], F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
    G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'], H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
    I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'], J: ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
    K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'], L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
    M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'], N: ['10001', '10001', '11001', '10101', '10011', '10001', '10001'],
    O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'], P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
    R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'], S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
    T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'], U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
    V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'], Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
    Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'], '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
    '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'], '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
    '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'], '3': ['01110', '10001', '00001', '00110', '00001', '10001', '01110'],
    '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'], '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
    '7': ['11111', '00001', '00010', '00100', '00100', '01000', '01000'], '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
    '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'], W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
    X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'], Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
    '?': ['01110', '10001', '00001', '00110', '00100', '00000', '00100'], '!': ['010', '010', '010', '010', '010', '000', '010'], "'": ['01', '01', '10', '00', '00', '00', '00'],
    ',': ['00', '00', '00', '00', '00', '01', '10'], '-': ['0000', '0000', '0000', '1111', '0000', '0000', '0000'], '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
    ':': ['00', '11', '11', '00', '11', '11', '00'], '%': ['11001', '11001', '00010', '00100', '01000', '10011', '10011'], '₺': ['01000', '01010', '01100', '11010', '01100', '01001', '01110'],
    '/': ['00001', '00001', '00010', '00100', '01000', '10000', '10000'], '=': ['00000', '00000', '11111', '00000', '11111', '00000', '00000'], '"': ['101', '101', '000', '000', '000', '000', '000'], '(': ['01', '10', '10', '10', '10', '10', '01'], ')': ['10', '01', '01', '01', '01', '01', '10'],
    '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'], '·': ['00000', '00000', '00000', '01100', '01100', '00000', '00000'], ' ': ['000', '000', '000', '000', '000', '000', '000'],
  };
  const F3 = {
    B: ['110', '101', '110', '101', '110'], F: ['111', '100', '110', '100', '100'], G: ['011', '100', '101', '101', '011'], H: ['101', '101', '111', '101', '101'],
    J: ['001', '001', '001', '101', '010'], O: ['010', '101', '101', '101', '010'], Q: ['010', '101', '101', '110', '011'], V: ['101', '101', '101', '101', '010'],
    W: ['101', '101', '111', '111', '101'], X: ['101', '101', '010', '101', '101'], '0': ['111', '101', '101', '101', '111'], '1': ['010', '110', '010', '010', '111'],
    '2': ['110', '001', '010', '100', '111'], '3': ['110', '001', '010', '001', '110'], '4': ['101', '101', '111', '001', '001'], '5': ['111', '100', '110', '001', '110'],
    '6': ['011', '100', '111', '101', '111'], '7': ['111', '001', '010', '010', '010'], '8': ['111', '101', '111', '101', '111'], '9': ['111', '101', '111', '001', '110'],
    A: ['010', '101', '111', '101', '101'], C: ['011', '100', '100', '100', '011'], D: ['110', '101', '101', '101', '110'], E: ['111', '100', '110', '100', '111'],
    I: ['111', '010', '010', '010', '111'], K: ['101', '101', '110', '101', '101'], L: ['100', '100', '100', '100', '111'], M: ['101', '111', '111', '101', '101'],
    N: ['110', '101', '101', '101', '101'], P: ['110', '101', '110', '100', '100'], R: ['110', '101', '110', '101', '101'], S: ['011', '100', '010', '001', '110'],
    T: ['111', '010', '010', '010', '010'], U: ['101', '101', '101', '101', '111'], Y: ['101', '101', '010', '010', '010'], Z: ['111', '001', '010', '100', '111'],
    'Ü': ['101', '000', '101', '101', '111'], '.': ['0', '0', '0', '0', '1'], ' ': ['00', '00', '00', '00', '00'], '-': ['00', '00', '11', '00', '00'], ':': ['0', '1', '0', '1', '0'], '%': ['101', '001', '010', '100', '101'], '!': ['1', '1', '1', '0', '1'], '?': ['110', '001', '010', '000', '010'], '+': ['000', '010', '111', '010', '000'], ',': ['00', '00', '00', '01', '10'], '/': ['001', '001', '010', '100', '100'], '4': ['101', '101', '111', '001', '001'], '1': ['010', '110', '010', '010', '111'],
  };
  const TR = { 'Ç': ['C', 'alt'], 'Ş': ['S', 'alt'], 'İ': ['I', 'ust'], 'Ö': ['O', 'iki'], 'Ü': ['U', 'iki'], 'Ğ': ['G', 'ust'], 'Â': ['A', 'sapka'], 'Î': ['I', 'sapka'], 'Û': ['U', 'sapka'] };
  function yaziGenislik(metin, kucuk) { let w = 0; for (const ch of metin) { const b = TR[ch] ? TR[ch][0] : ch; const gl = (kucuk ? F3 : F5)[b] || (kucuk ? F3 : F5)[' ']; w += gl[0].length + 1; } return Math.max(0, w - 1); }
  // nokta nokta yazar; renk ya da fonksiyon (x,y)->renk
  function yaz(g, metin, x, y, renk, kucuk) {
    const F = kucuk ? F3 : F5, H = kucuk ? 5 : 7;
    let cx = x;
    for (const ch of metin) {
      const tr = TR[ch], b = tr && !(kucuk && F3[ch]) ? tr[0] : ch, gl = F[b] || F[' ']; // küçük yazının kendi Ü'sü var
      g.fillStyle = renk;
      for (let j = 0; j < H; j++) for (let i = 0; i < gl[j].length; i++) if (gl[j][i] === '1') g.fillRect(cx + i, y + j, 1, 1);
      const w = gl[0].length, orta = cx + Math.floor(w / 2);
      if (tr && !(kucuk && ch === 'Ü')) {
        if (tr[1] === 'ust') g.fillRect(orta, y - 2, 1, 1);
        if (tr[1] === 'sapka') { g.fillRect(orta, y - 3, 1, 1); g.fillRect(orta - 1, y - 2, 1, 1); g.fillRect(orta + 1, y - 2, 1, 1); }
        if (tr[1] === 'iki') { g.fillRect(cx + 1, y - 2, 1, 1); g.fillRect(cx + w - 2, y - 2, 1, 1); }
        if (tr[1] === 'alt') { g.fillRect(orta, y + H, 1, 1); g.fillRect(orta - 1, y + H + 1, 1, 1); }
      }
      cx += w + 1;
    }
    return cx - x - 1;
  }

  window.ADX_PIX = { R, kar, gol, isk, rgb, hex, bayer, OUT, Iz, kisiSayfa, KARELER, KW, KH, aracSprite, ARAC_BOY, hayvan, agac, yaz, yaziGenislik };
})();
