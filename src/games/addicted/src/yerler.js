/* ADDICTED — mekân sahneleri: olaylar, konuşmalar, gece ve sabah. Hepsi yan görünüş, ayak çizgisi v.alt'a oturur.
   Her mekân durağan katman + canlı ayrıntı + ışık olarak çizilir; telefonda orta kısım, geniş ekranda yanlar da görünür. */
(function () {
  'use strict';
  const PX = window.ADX_PIX, SH = window.ADX_SAHNE;
  if (!SH) return;
  const { kis, parla, katman, pencere, kisi, giysi, isiklandir, tuval, boya } = SH, R = PX.R, UST = 240, TAU = Math.PI * 2;
  const gece = (s) => s >= 19.5 || s < 6;

  /* ---------- kalabalık ---------- */
  const TEN = ['#f1c9a8', '#e3b08c', '#d39b78', '#c08a64', '#f5d6bc'], SAC = ['#1d1511', '#2a1b12', '#3b2419', '#6e3c22', '#8a8a92', '#9a5a2d'], TIP = ['kisa', 'daginik', 'uzun', 'topuz', 'kel', 'kivircik', 'bere'], UR = ['#5a6b8a', '#8a4a4a', '#3f6b5a', '#c9b48a', '#6b5a8a', '#2f3542', '#7d3c5a', '#d9d2c4', '#3a5a7a'], CR = [null, null, '#2b2b33', '#4a3a2a', '#2f3a4f', '#5a2e2e', '#3a4a3a'];
  const onb = {};
  function insan(i, ek) { const k = i + JSON.stringify(ek || 0); if (onb[k]) return onb[k]; const s = (L, n) => L[Math.floor(R(i * 13.7 + n) * L.length)]; return (onb[k] = Object.assign({ ten: s(TEN, 1), sac: s(SAC, 2), sacTip: s(TIP, 3), ust: s(UR, 4), ceket: s(CR, 5), alt: s(['#2a3042', '#1f1f26', '#3b3b44', '#4a4030'], 6), ayak: '#1a1622', aks: R(i * 3 + 7) > 0.8 ? ['gozluk'] : [], bere: s(UR, 8), seed: i * 1.37 }, ek)); }
  const MEMUR = { ten: '#e3b08c', sac: '#2a1b12', sacTip: 'kisa', ust: '#9fb4d0', ceket: '#22324e', alt: '#1a2236', ayak: '#111', aks: ['kravat'], kravat: '#12182a', seed: 3 }, MEMUR2 = { ten: '#c08a64', sac: '#1d1511', sacTip: 'kisa', ust: '#2b3240', ceket: '#2b3240', alt: '#1a1d26', ayak: '#111', aks: ['sakal'], kas: 'catik', seed: 5 };
  const SAGLIKCI = { ten: '#f1c9a8', sac: '#6e3c22', sacTip: 'topuz', ust: '#d8453a', ceket: '#d8453a', alt: '#22283a', ayak: '#111', aks: [], seed: 2.2 }, SAGLIKCI2 = { ten: '#d39b78', sac: '#1d1511', sacTip: 'kisa', ust: '#d8453a', ceket: '#d8453a', alt: '#22283a', ayak: '#111', aks: ['canta'], cantaRenk: '#f2f2f2', seed: 6.4 };
  const DOKTOR = { ten: '#f1c9a8', sac: '#2a1b12', sacTip: 'topuz', ust: '#cfe8e4', ceket: '#f6f6f2', alt: '#3a4a5a', ayak: '#e8e4da', aks: ['gozluk'], seed: 4.4 };
  const EVSAHIBI = { ten: '#e3b08c', sac: '#8a8a92', sacTip: 'kel', ust: '#c9b48a', ceket: '#5a3a2a', alt: '#3a3a44', ayak: '#2a2018', aks: ['biyik'], biyik: '#8a8a92', kas: 'catik', seed: 7.1 }, CEVDET = { ten: '#d39b78', sac: '#8a8a92', sacTip: 'kisa', ust: '#e8e4da', ceket: '#3a4a3a', alt: '#3a3a44', ayak: '#2a2018', aks: ['gozluk', 'kravat'], kravat: '#7a2a2a', seed: 5.3 };
  const BARIS = { ten: '#d39b78', sac: '#1d1511', sacTip: 'daginik', ust: '#4a6aa0', ceket: '#4a6aa0', alt: '#2a3042', ayak: '#e8e4da', aks: ['canta'], cantaRenk: '#c0392b', seed: 9.9 }, ZEYNEP = { ten: '#f1c9a8', sac: '#9a5a2d', sacTip: 'uzun', ust: '#f0e4d0', ceket: '#3f6b5a', alt: '#2d3b52', ayak: '#3a2a22', aks: ['atki'], seed: 8.2 };
  const ADAM = { ten: '#c08a64', sac: '#0f0b09', sacTip: 'kel', ust: '#2b2b33', ceket: '#1a1a20', alt: '#18181d', ayak: '#111', aks: ['sakal'], kas: 'catik', seed: 11.2 }, SARHOS = { ten: '#e3b08c', sac: '#2a1b12', sacTip: 'daginik', ust: '#8a4a4a', ceket: null, alt: '#2a3042', ayak: '#3a2a22', aks: ['sakal'], kas: 'catik', seed: 12.4 }, SARHOS2 = { ten: '#d39b78', sac: '#1d1511', sacTip: 'kisa', ust: '#3f6b5a', ceket: '#2b2b33', alt: '#1f1f26', ayak: '#1a1622', aks: ['biyik'], kas: 'catik', seed: 13.7 };
  const EK = { adam: ADAM, sarhos: SARHOS, sarhos2: SARHOS2, memur: MEMUR, memur2: MEMUR2, saglikci: SAGLIKCI, doktor: DOKTOR, evsahibi: EVSAHIBI, cevdet: CEVDET, baris: BARIS, zeynep: ZEYNEP };
  const kim = (id) => (!id ? null : EK[id] || giysi(id));

  /* ---------- ortak parçalar ---------- */
  function zemin(P, w, b0, h, a, c, cizgi) { for (let y = b0, i = 0; y < h; i++) { const kh = 5 + (i >> 1); P.r(0, y, w, kh, i % 2 ? a : c); P.r(0, y, w, 1, PX.isk(c, 0.14)); P.r(0, y + kh - 1, w, 1, cizgi); for (let x = (i * 41) % 57; x < w; x += 57) P.r(x, y, 1, kh, cizgi); y += kh; } }
  function karo(P, w, b0, h, a, c) { for (let y = b0, i = 0; y < h; i++) { const kh = 4 + i * 2; for (let x = -((i * 9) % 24) - 24, j = 0; x < w; x += 24, j++) P.r(x, y, 24, kh, (i + j) % 2 ? a : c); P.r(0, y, w, 1, PX.isk(a, 0.12)); y += kh; } }
  function floresan(P, x, y, w2, on) { P.r(x, y - 2, w2, 2, '#4a5260'); P.r(x + 1, y, w2 - 2, 2, on ? '#f4fcff' : '#5a6470'); }
  function saksi(P, x, y, r2) { P.kutu(x - 5, y - 9, 10, 9, r2 || '#b8603a'); for (let i = 0; i < 7; i++) { const a = -1.4 + i * 0.47; for (let j = 0; j < 14; j++) P.p(x + Math.sin(a) * j * 0.8, y - 9 - Math.cos(a) * j, i % 2 ? '#4f9a5a' : '#377344'); } }
  function sandalye(P, x, y, c, arka) { P.kutu(x - 6, y - 21, 12, 11, c); P.kutu(x - 7, y - 11, 14, 4, PX.gol(c, 0.15)); P.r(x - 6, y - 7, 2, 7, '#1a1420'); P.r(x + 4, y - 7, 2, 7, '#1a1420'); if (arka) P.r(x - 6, y - 21, 12, 1, PX.isk(c, 0.35)); }
  function neon(P, m, x, y, renk, t, titrek) { const on = !titrek || Math.sin(t * 13 + x) * Math.sin(t * 3.1) > -0.72, c = SH.yaziOrta ? null : null, w = PX.yaziGenislik(m); if (on) parla(P.g, x + w / 2, y + 3, w * 0.75 + 8, renk, 0.3, 14); PX.yaz(P.g, m, x, y + 1, PX.gol(renk, 0.65)); PX.yaz(P.g, m, x, y, on ? PX.isk(renk, 0.35) : PX.gol(renk, 0.5)); return on; }
  function konusma(P, x, y, t) { P.kutu(x - 8, y - 9, 17, 9, '#f4eeff', '#1a1024'); P.r(x - 3, y, 4, 2, '#f4eeff'); P.p(x - 2, y + 2, '#f4eeff'); for (let i = 0; i < 3; i++) P.r(x - 5 + i * 4, y - 5 - (Math.sin(t * 7 - i) > 0.5 ? 1 : 0), 2, 2, '#5a3fc0'); }
  // yan duran kurye motoru: arkada çanta, önde far
  function motor(P, x, y, renk) {
    for (const q of [-11, 12]) { P.daire(x + q, y - 4, 4, '#121018'); P.daire(x + q, y - 4, 2, '#4a4a58'); P.p(x + q, y - 4, '#c8ccd8'); }
    P.r(x - 14, y - 10, 13, 3, PX.gol(renk, 0.25)); P.r(x - 10, y - 8, 9, 4, renk); P.r(x - 2, y - 6, 9, 2, '#2a2833'); P.r(x + 6, y - 14, 4, 8, renk); P.r(x + 6, y - 14, 1, 8, PX.isk(renk, 0.3)); P.r(x + 9, y - 8, 3, 3, '#2a2833');
    P.r(x - 11, y - 13, 12, 3, '#1b1822'); P.r(x - 11, y - 13, 12, 1, '#3a3646'); P.r(x + 5, y - 19, 2, 6, '#9aa0b0'); P.r(x + 2, y - 20, 5, 2, '#24222c'); P.r(x + 9, y - 13, 3, 3, '#fff3c4');
    P.kutu(x - 21, y - 26, 15, 13, renk); P.r(x - 20, y - 25, 13, 1, PX.isk(renk, 0.35)); P.r(x - 20, y - 20, 13, 2, '#e8f06a'); P.r(x - 15, y - 13, 2, 2, '#1b1822');
  }
  // karşılıklı iki kişi; kişi yoksa yalnız sen
  function ikili(g, P, c, d, ara) {
    const a = ara || 19, { cx, b, t } = c, o = kim(d.kisi);
    if (!o) { kisi(g, giysi('sen'), cx, b + 2, d.kare || 'on0', false, t); return; }
    kisi(g, giysi('sen'), cx - a, b + 2, d.kare || 'yan0', false, t); kisi(g, o, cx + a, b + 2, d.kareO || 'yan0', true, t + 1);
    if (d.kisi2) kisi(g, kim(d.kisi2), cx + a + 19, b + 4, 'yan0', true, t + 2);
    if (!d.sus && Math.sin(t * 0.9) > -0.35) konusma(P, cx + a - 2, b - 33 - (o.sacTip === 'topuz' ? 3 : 0), t);
  }
  function siren(P, c, L, x, y) { const k = Math.sin(c.t * 9) > 0; L.push([x || c.cx - 60, y || c.b - 50, 90, k ? '#ff2f4a' : '#3a7aff', 0.35, 70, 0.34]); }
  function yagis(P, w, h, d, t, ust) {
    if (d.hava === 'yagmur') { P.g.fillStyle = 'rgba(160,178,240,.42)'; for (let i = 0; i < 60; i++) P.g.fillRect(((R(i) * w + t * 26) % w) | 0, ((R(i + 60) * h + t * 190) % h) | 0, 1, 4); }
    if (d.hava === 'kar') for (let i = 0; i < 60; i++) P.p((R(i) * w + Math.sin(t * 0.8 + i) * 7 + w) % w, (R(i + 60) * h + t * (13 + R(i) * 10)) % h, i % 3 ? '#e8ecff' : '#ffffff');
    if (d.hava === 'sis') { P.g.globalAlpha = 0.2; for (let i = 0; i < 6; i++) P.g.drawImage(SH.isik('#c8d0e0'), ((i * 90 + t * 6) % (w + 160)) - 120, h * 0.3 + i * 13, 170, 66); P.g.globalAlpha = 1; }
  }
  SH.yagis = yagis;

  /* ---------- mekânlar ---------- */
  const YER = {
    ev(g, P, c, d) {
      const { w, h, b, cx, t } = c, G = gece(d.saat), el = d.elektrik === 0;
      SH.odaCiz(g, P, w, h, b + 7, cx, t, d); SH.kanepe(P, cx, b + 7);
      if (d.duzen === 'kanepe') { kisi(g, giysi('sen'), cx - 14, b - 4, 'oturOn', false, t); if (d.kisi) kisi(g, kim(d.kisi), cx + 14, b - 4, 'oturOn', true, t + 1); if (d.kisi && !d.sus && Math.sin(t * 0.9) > -0.3) konusma(P, cx + 16, b - 35, t); }
      else if (d.duzen === 'yer') { SH.yat(g, giysi('sen'), cx, b + 4); if (d.kisi) kisi(g, kim(d.kisi), cx + 25, b + 3, 'yan0', true, t); if (d.kisi2) kisi(g, kim(d.kisi2), cx - 26, b + 3, 'yan0', false, t + 1); }
      else ikili(g, P, c, d);
      if (d.valiz) { P.kutu(cx + 36, b - 9, 15, 12, '#8a4a5a'); P.r(cx + 41, b - 11, 5, 2, '#3a1a24'); P.r(cx + 43, b - 5, 1, 3, '#e8c070'); }
      if (d.dolma) { P.kutu(cx + 7, b - 14, 9, 5, '#d8dce4'); P.r(cx + 8, b - 15, 7, 1, '#6a8a4a'); }
      const L = [[cx + 47, b - 51, 62, '#ffb866', 0.95, 60, 0.28], [cx - 39, b - 83, 36, G ? '#6a78d8' : '#cfe4ff', 0.7, 40, 0.16], [cx, b - 16, 56, null, 0.75, 42]];
      if (d.siren) siren(P, c, L, cx - 40, b - 80);
      isiklandir(g, w, h, G ? '9,5,30' : '24,16,44', G ? 0.6 : 0.12, el ? [[cx - 39, b - 83, 36, '#6a78d8', 0.7, 40, 0.16]] : L);
    },
    sabah(g, P, c, d) {
      const { w, h, b, cx, t } = c, kotu = d.dagik || d.ruya, B = b + 7; SH.odaCiz(g, P, w, h, B, cx, t, d); SH.kanepe(P, cx, B);
      if (kotu) { SH.yat(g, giysi('sen'), cx + 2, B - 17); P.r(cx - 5, B - 27, 27, 11, '#5a6a9a'); P.r(cx - 5, B - 27, 27, 1, '#7a8aba'); for (let i = 0; i < 4; i++) P.r(cx - 1 + i * 6, B - 26, 1, 9, '#4c5a88'); P.r(cx - 5, B - 16, 27, 3, '#46527e'); }
      else { kisi(g, giysi('sen'), cx - 39, B - 12, 'arka0', false, t); P.kutu(cx - 32, B - 27, 3, 4, '#f4f0e8'); P.p(cx - 31, B - 29 - (Math.sin(t * 3) > 0 ? 1 : 0), 'rgba(255,255,255,.5)'); }
      if (d.kedi) { const k = PX.hayvan('kedi', 'uyu', '#e8a04a', 'tekir'); g.drawImage(k, cx + 12, B - 27); }
      // rüya: uyanırken bile başında bekliyor
      if (d.ruya) { const x = cx + 26, y = B - 62 + Math.sin(t * 1.1) * 1.5, f = SH.fig(), cc = f.ciz({ t, renk: d.renk || [166, 120, 255], olcek: 0.32, poz: 'cagir', agiz: 0.15 + 0.12 * Math.sin(t * 4) }); for (const [dx, dy, r] of [[-19, 31, 1], [-15, 25, 2], [-10, 18, 3]]) P.daire(x + dx, y + dy, r, '#e6defa'); for (const [dx, dy, r] of [[-13, 2, 13], [13, 2, 13], [0, -7, 15], [0, 6, 14]]) P.daire(x + dx, y + dy, r, '#e6defa'); for (const [dx, dy, r] of [[-12, 2, 10], [12, 2, 10], [0, -6, 13], [0, 5, 12]]) P.daire(x + dx, y + dy, r, '#2a1c4a'); g.save(); g.beginPath(); g.rect(x - 22, y - 19, 44, 36); g.clip(); g.drawImage(cc, Math.round(x - f.w / 2), Math.round(y + 17 - f.h)); g.restore(); }
      const y = d.hava === 'acik' || !d.hava; if (y) for (let i = 0; i < 3; i++) { g.globalAlpha = (kotu ? 0.05 : 0.1) + 0.02 * Math.sin(t + i); g.fillStyle = '#ffe2a8'; for (let j = 0; j < 84; j++) g.fillRect(Math.round(cx - 54 + i * 13 + j * 0.8), B - 100 + j, 9, 1); g.globalAlpha = 1; }
      isiklandir(g, w, h, kotu ? '20,14,40' : '40,24,50', kotu ? 0.42 : 0.14, [[cx - 39, B - 90, 64, y ? '#ffd9a0' : '#c8d4ea', 0.9, 60, y ? 0.3 : 0.14], [cx - 6, B - 10, 70, y ? '#ffd9a0' : null, 0.6, 30, 0.12]]);
    },
    gece(g, P, c, d) {
      const { w, h, b, cx, t } = c, bx = cx - 62, by = b - 8, temiz = d.sonuc === 'd', hex = SH.aura(d.madde);
      const [a1, a2] = SH.gokRenk({ saat: 23, hava: d.hava }); P.gec(0, 0, w, Math.max(1, by), a1, a2);
      if (d.hava !== 'yagmur' && d.hava !== 'bulut') { for (let i = 0; i < 50; i++) if (Math.sin(t * (0.5 + R(i)) + i) > -0.5) P.p(R(i) * w, R(i + 70) * by * 0.7, i % 5 ? '#8a86c8' : '#fff8e0'); P.daire(cx + 84 < w - 8 ? cx + 84 : w - 14, 20, 7, '#fff0c8'); P.daire(cx + 87 < w - 8 ? cx + 87 : w - 11, 18, 6, a1); }
      if (SH.siluet) SH.siluet(P, w, by, '#0e0a22', '#6a5a7a');
      katman(g, 'gece', w, h, b, cx, (Q, W2, H2) => {
        const B2 = UST, X = Math.round(W2 / 2) - 62; Q.r(X, 0, 124, B2 - 8, '#4c3440'); for (let y = 0; y < B2 - 8; y += 4) for (let x = (y / 4) % 2 ? 2 : 6; x < 124; x += 8) Q.r(X + x, y, 5, 1, '#5a404c'); Q.r(X, 0, 2, B2 - 8, '#6a4e58'); Q.r(X + 122, 0, 2, B2 - 8, '#2c1c28');
        for (let y = B2 - 8 - 34; y > 0; y -= 30) Q.r(X - 2, y, 128, 2, '#7a5c62');
        Q.kutu(X + 50, B2 - 40, 24, 32, '#3a2430'); Q.r(X + 53, B2 - 36, 8, 28, '#5a8a9a'); Q.r(X + 63, B2 - 36, 8, 28, '#5a8a9a'); Q.r(X + 46, B2 - 8, 32, 3, '#6a5a66'); Q.r(X + 42, B2 - 5, 40, 3, '#5a4c58');
        Q.r(0, B2 - 8, X, 60, '#2a2438'); Q.r(X + 124, B2 - 8, W2, 60, '#2a2438'); Q.r(X, B2 - 8, 124, 6, '#33283a'); Q.r(X, B2 - 8, 124, 1, '#5a4452'); Q.r(X, B2 - 2, 124, 60, '#2a2438'); Q.kutu(X + 50, B2 - 40, 24, 32, '#3a2430'); Q.r(X + 53, B2 - 36, 8, 28, '#5a8a9a'); Q.r(X + 63, B2 - 36, 8, 28, '#5a8a9a'); Q.r(X + 46, B2 - 8, 32, 3, '#6a5a66'); Q.r(X + 42, B2 - 5, 40, 3, '#5a4c58'); for (let x = 0; x < W2; x += 18) Q.r(x, B2 - 8 + ((x / 18) % 2) * 4, 17, 1, '#363048'); Q.r(0, B2 + 14, W2, 2, '#4a4460'); Q.r(0, B2 + 16, W2, H2, '#191526');
        for (let x = 6; x < W2; x += 34) Q.r(x, B2 + 34, 16, 2, '#4a4252');
      });
      let sen = null; const kat2 = Math.floor((by - 38) / 30);
      for (let f = 0; f <= kat2; f++) for (let i = 0; i < 5; i++) { const x = bx + 9 + i * 23, y = by - 38 - 30 * f - 21 + (f === 0 ? 0 : 0); if (y < -16) continue; const bn = f === Math.min(1, kat2) && i === 1, n = f * 5 + i, acik = bn ? !(temiz && t > 2.6) : R(n * 7 + d.gun) > 0.62 && Math.sin(t * 0.13 + n * 2) > -0.6, ct = bn && !temiz ? PX.kar('#ffcf7a', hex, 0.55 + 0.45 * Math.sin(t * 6) * Math.sin(t * 1.7)) : ['#ffcf7a', '#ffe2a8', '#8fb8ff'][n % 3];
        P.kutu(x - 1, y - 1, 15, 17, acik ? ct : '#1a1428', '#2a1a26'); P.r(x + 6, y, 1, 15, '#2a1a26'); P.r(x, y + 6, 13, 1, '#2a1a26'); P.r(x - 2, y + 16, 17, 2, '#8a6c70'); if (acik && !bn && n % 4 === 1) { P.r(x + 3, y + 5, 4, 10, '#3a2430'); P.r(x + 4, y + 2, 3, 3, '#3a2430'); } if (bn) { sen = [x + 6, y + 8, acik, ct]; if (acik) { P.r(x + 3, y + 7, 5, 8, '#2a1a30'); P.r(x + 4, y + 3, 3, 4, '#2a1a30'); if (!temiz) { P.r(x + 8, y + 1, 4, 14, '#0c0616'); P.p(x + 9, y + 4, hex); P.p(x + 11, y + 4, hex); } } } }
      if (sen && sen[2]) parla(g, sen[0], sen[1], 26, sen[3], 0.42);
      neon(P, 'KARAMCIK APT.', cx - 37, b - 50, '#ffd79a', t);
      const lx = cx + 76; if (w > 190) { P.r(lx, b - 72, 2, 74, '#3a3448'); P.r(lx - 9, b - 73, 11, 2, '#3a3448'); P.r(lx - 11, b - 72, 6, 3, '#ffe2a8'); parla(g, lx - 8, b - 66, 40, '#ffcf8a', 0.3, 60); parla(g, lx - 8, b + 2, 36, '#ffcf8a', 0.34, 9); saksi(P, cx - 78, b - 6); }
      { const k = PX.hayvan('kedi', Math.sin(t * 0.3) > 0 ? 'otur' : 'uyu', '#3a3444', 'duz'); g.drawImage(k, cx + 30, b - 15); }
      if (temiz && t > 2.6 && sen) for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i * 0.34) % 1; g.globalAlpha = 1 - u; PX.yaz(g, 'Z', Math.round(sen[0] + 6 + u * 10 + Math.sin(u * 8) * 2), Math.round(sen[1] - 6 - u * 20), '#c8c0ff', i !== 1); g.globalAlpha = 1; }
      if (d.hava === 'yagmur') for (let i = 0; i < 8; i++) { const u = (t * 1.7 + R(i) * 3) % 1, x = R(i + 4) * w; g.globalAlpha = 1 - u; P.r(x - u * 5, b + 20 + (i % 4) * 5, u * 10, 1, '#8a96d0'); g.globalAlpha = 1; }
      yagis(P, w, h, d, t);
    },
    merdiven(g, P, c, d) {
      const { w, h, b, cx, t } = c, son = d.sonuk, on = son ? Math.sin(t * 23) * Math.sin(t * 2.3) > 0.86 : Math.sin(t * 19) * Math.sin(t * 1.7) > -0.93;
      katman(g, 'merdiven', w, h, b, cx, (Q, W2, H2) => {
        const B = UST, X = Math.round(W2 / 2); Q.gec(0, 0, W2, B - 20, '#54625c', '#76857a'); Q.r(0, B - 62, W2, 42, '#3f5c54'); Q.r(0, B - 63, W2, 2, '#2c423c'); Q.dither(0, B - 60, W2, 40, '#36504a', 0.3); Q.r(0, B - 21, W2, 2, '#24342f');
        for (let y = B - 19, i = 0; y < H2; y += 4 + i, i++) { Q.r(0, y, W2, 4 + i, i % 2 ? '#7c7a80' : '#86848a'); for (let x = (i * 13) % 9; x < W2; x += 9) Q.p(x + R(x + i) * 5, y + 1 + (R(x) * i) / 2, R(x * 3 + i) > 0.5 ? '#a8a4a8' : '#5a585e'); }
        for (let i = 0; i < 30; i++) { const x = X + 40 + i * 9, y = B - 19 - i * 7; Q.r(x, y, 9, B - 19 - y, i % 2 ? '#8a888e' : '#929096'); Q.r(x, y, 9, 2, '#b4b0b6'); Q.r(x, y + 2, 1, 5, '#5a585e'); }
        for (let i = 0; i < 30; i += 1) { const x = X + 44 + i * 9, y = B - 19 - i * 7; Q.r(x, y - 24, 1, 24, '#22282a'); Q.r(x - 4, y - 25, 9, 2, '#6a4030'); Q.r(x + 1, y - 29, 9, 2, '#6a4030'); }
        for (const x of [X - 62, X - 154, X - 246]) { Q.kutu(x - 2, B - 80, 34, 62, '#2a1a1a'); Q.r(x, B - 78, 30, 60, '#7a4c38'); Q.kutu(x + 4, B - 73, 22, 20, '#68402e', '#4a2c20'); Q.kutu(x + 4, B - 48, 22, 26, '#68402e', '#4a2c20'); Q.r(x + 25, B - 50, 2, 3, '#e8c070'); Q.p(x + 14, B - 64, '#e8e0d0'); Q.kutu(x + 9, B - 90, 12, 8, '#e8e0d0'); PX.yaz(Q.g, x === X - 62 ? '4' : '3', x + 13, B - 88, '#2a1a1a', true); }
        for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) { Q.kutu(X - 20 + i * 13, B - 58 + j * 9, 12, 8, '#8a929a'); Q.r(X - 17 + i * 13, B - 55 + j * 9, 6, 1, '#3a4248'); }
        Q.r(X, 0, 1, B - 112, '#2a302e');
      });
      P.r(cx - 4, b - 113, 9, 3, '#3a3a3a'); P.daire(cx, b - 108, 3, on ? '#fff4d0' : '#5a5648'); P.r(cx + 28, b - 48, 5, 7, '#d8d4c8'); P.r(cx + 30, b - 45, 1, 2, Math.sin(t * 4) > 0 ? '#ff5a4a' : '#7a2a2a');
      if (d.golge) { for (const [x, o] of [[cx + 30, 0], [cx + 48, 1.4]]) { g.globalAlpha = 0.9; kisi(g, { ten: '#0a0812', sac: '#0a0812', sacTip: 'kapson', kapson: '#0a0812', ust: '#0a0812', alt: '#0a0812', ayak: '#0a0812', aks: [], seed: o }, x, b + 2, 'yan0', true, 0.5); g.globalAlpha = 1; } kisi(g, giysi('sen'), cx - 24, b + 2, 'yan0', false, t); }
      else if (d.duzen === 'dus') { SH.yat(g, giysi('sen'), cx + 6, b + 4); kisi(g, insan(41, { sac: '#8a8a92', sacTip: 'topuz' }), cx - 46, b, 'yan0', false, t); }
      else ikili(g, P, c, d);
      if (d.ilan) { const [x, y] = b < 80 ? [cx - 58, b - 62] : [cx + 2, b - 78]; P.kutu(x, y, 21, 19, '#f6f0e0'); PX.yaz(g, 'KAYIP', x + 1, y + 2, '#c0392b', true); g.drawImage(PX.hayvan('kedi', 'otur', '#f4f0f0', 'duz'), x + 3, y + 7); } // alçak sahnede ilan kapıya asılır
      isiklandir(g, w, h, '6,8,18', on ? 0.42 : 0.86, [[cx, b - 104, 66, '#ffe6a8', on ? 0.9 : 0.05, 70, on ? 0.26 : 0], [cx, b - 8, 66, on ? '#ffe6a8' : null, on ? 0.8 : 0.28, 26, on ? 0.12 : 0], [cx + 30, b - 45, 9, '#ff5a4a', 0.4, 9, 0.3]]);
    },
    sokak(g, P, c, d) {
      const { w, h, b, cx, t } = c, G = gece(d.saat), [a1, a2] = SH.gokRenk(d);
      for (let j = 0; j < b; j++) if (j % 2 === 0) P.r(0, j, w, 2, PX.kar(a1, a2, Math.round((j / b) * 10) / 10));
      katman(g, 'sokak' + (G ? 1 : 0), w, h, b, cx, (Q, W2, H2) => {
        const B = UST - 16, X = Math.round(W2 / 2), bina = ['#6a4a52', '#5a5a72', '#7a6248', '#4e5e62', '#74505e'];
        for (let i = -4; i < 5; i++) { const x = X - 34 + i * 68, bh = 120 + Math.floor(R(i + 20) * 60), c0 = bina[(i + 10) % 5], cc = G ? PX.gol(c0, 0.42) : c0; Q.r(x, B - bh, 67, bh, cc); Q.r(x, B - bh, 67, 2, PX.isk(cc, 0.2)); Q.r(x + 66, B - bh, 1, bh, PX.gol(cc, 0.3)); for (let y = B - 62; y > B - bh + 8; y -= 25) for (let k = 0; k < 4; k++) { const on = G && R(i * 17 + y + k * 3) > 0.62; Q.kutu(x + 6 + k * 15, y, 10, 15, on ? '#ffcf7a' : G ? '#1c1a30' : '#8fb0c4', '#2a2030'); Q.r(x + 10 + k * 15, y + 1, 1, 13, '#2a2030'); if (k % 3 === 1) { Q.r(x + 3 + k * 15, y + 16, 16, 1, PX.isk(cc, 0.3)); Q.r(x + 3 + k * 15, y + 16, 16, 5, PX.gol(cc, 0.2)); } }
          if (i === 0) { Q.kutu(x + 24, B - 32, 20, 32, '#3a2430'); Q.r(x + 27, B - 28, 6, 28, G ? '#2a3a4a' : '#5a8a9a'); Q.r(x + 35, B - 28, 6, 28, G ? '#2a3a4a' : '#5a8a9a'); Q.r(x + 5, B - 22, 14, 9, '#e8dcc0'); Q.r(x + 7, B - 20, 9, 1, '#6a5a4a'); Q.r(x + 7, B - 17, 6, 1, '#6a5a4a'); } else { Q.kutu(x + 5, B - 36, 56, 36, '#3a3440'); for (let y = B - 34; y < B; y += 3) Q.r(x + 6, y, 54, 1, '#5a5462'); Q.r(x + 3, B - 42, 60, 6, PX.gol(['#8a2a3a', '#2a5a7a', '#3a6a3a', '#7a5a2a'][(i + 8) % 4], G ? 0.3 : 0)); } }
        Q.r(0, B, W2, 24, G ? '#3a3548' : '#7a7684'); for (let x = 0; x < W2; x += 14) Q.r(x, B, 1, 24, G ? '#2c2838' : '#68646f'); Q.r(0, B + 11, W2, 1, G ? '#2c2838' : '#68646f'); Q.r(0, B + 24, W2, 3, G ? '#5a546a' : '#a8a4b0'); Q.r(0, B + 27, W2, H2, G ? '#1a1728' : '#45434f'); for (let x = 4; x < W2; x += 40) Q.r(x, B + 50, 20, 2, G ? '#5a5464' : '#c8c4b8');
      });
      const B = b - 16; // dükkân cephesi (orta)
      if (d.dukkan === 'kebap') { P.kutu(cx - 30, B - 38, 60, 38, '#ffdf9a'); P.r(cx - 29, B - 16, 58, 16, '#c8dce4'); P.r(cx - 29, B - 16, 58, 1, '#ffffff'); const dn = Math.round(Math.sin(t * 2.4) * 2); for (let j = 0; j < 17; j++) { const hw = 6 - Math.abs(j - 5) * 0.32; P.r(cx + 12 - hw, B - 35 + j, hw * 2, 1, (j + dn) % 4 < 2 ? '#9a4a24' : '#b8642f'); } P.r(cx + 12, B - 38, 1, 24, '#d8d8e0'); P.r(cx + 21, B - 34, 3, 16, Math.sin(t * 17) > 0 ? '#ff7a3a' : '#ffab4a'); kisi(g, insan(30, { ust: '#f4f0e8', ceket: null, sacTip: 'kisa', aks: ['biyik'] }), cx - 12, B - 6, 'on0', false, t); P.r(cx - 29, B - 14, 40, 12, '#c8dce4'); P.r(cx - 33, B - 46, 66, 8, '#8a1f2a'); neon(P, 'DÖNER', cx - 15, B - 45, '#ffd34a', t, true); }
      else if (d.dukkan) { P.kutu(cx - 30, B - 38, 60, 38, '#1a1620'); for (let y = B - 36; y < B; y += 3) P.r(cx - 29, y, 58, 1, '#39343f'); P.r(cx - 33, B - 46, 66, 8, '#201a2a'); neon(P, d.dukkan, cx - PX.yaziGenislik(d.dukkan) / 2, B - 45, d.neon || '#ff5d7a', t, true); }
      const L = [];
      if (d.isik === 'polis') { const k = Math.sin(t * 9) > 0; P.kutu(cx - 66, b - 15, 46, 13, '#e8ecf4'); P.r(cx - 58, b - 23, 28, 9, '#1c2436'); P.r(cx - 56, b - 21, 11, 7, '#5a7a9a'); P.r(cx - 43, b - 21, 11, 7, '#5a7a9a'); P.r(cx - 65, b - 9, 44, 3, '#2a4aa0'); P.daire(cx - 56, b - 2, 4, '#15131c'); P.daire(cx - 31, b - 2, 4, '#15131c'); P.r(cx - 50, b - 26, 6, 3, k ? '#ff2f4a' : '#5a1420'); P.r(cx - 43, b - 26, 6, 3, k ? '#1c2a5a' : '#4a8aff'); siren(P, c, L, cx - 46, b - 26); L.push([cx - 46, b, 60, k ? '#ff2f4a' : '#3a7aff', 0.4, 14, 0.4]); }
      const lx = cx + 46; P.r(lx, b - 82, 2, 80, '#24202e'); P.r(lx - 12, b - 83, 14, 2, '#24202e'); P.r(lx - 14, b - 82, 7, 3, G ? '#ffe9b8' : '#8a8a8a');
      P.kutu(cx + 56, b - 14, 20, 12, '#2f5a44'); P.r(cx + 55, b - 16, 22, 3, '#3f7a5a');
      if (d.motor) { motor(P, cx - 28, b + 3, '#2f7f86'); parla(g, cx - 14, b - 8, 20, '#fff3c4', G ? 0.5 : 0.15); }
      if (d.kelepce) { SH.yat(g, giysi('sen'), cx - 4, b + 4); kisi(g, MEMUR2, cx + 14, b + 1, 'yan1', true, t); kisi(g, MEMUR, cx + 34, b + 2, 'yan0', true, t + 1); } else ikili(g, P, c, d);
      if (d.cuzdan) { P.kutu(cx + 9, b, 9, 6, '#7a4a2a'); P.p(cx + 13, b + 2, '#e8c070'); }
      if (d.hava === 'yagmur' || G) { g.globalAlpha = 0.35; for (let i = 0; i < 12; i++) { const x = cx - 70 + i * 13 + R(i) * 8; P.r(x, b + 16 + (i % 3) * 7, 7 + R(i + 3) * 9, 1, i % 2 ? '#ffcf8a' : d.neon || '#ff8ab0'); } g.globalAlpha = 1; }
      if (G) { L.push([lx - 10, b - 76, 58, '#ffcf8a', 0.85, 84, 0.24], [lx - 10, b + 2, 50, '#ffcf8a', 0.7, 14, 0.22], [cx, b - 14, 46, null, 0.6, 34]); if (d.dukkan) L.push([cx, B - 34, 56, d.dukkan === 'kebap' ? '#ffd34a' : d.neon || '#ff5d7a', 0.7, 40, 0.24]); isiklandir(g, w, h, '8,5,28', 0.56, L); } else if (L.length) isiklandir(g, w, h, '8,5,28', 0.2, L);
      yagis(P, w, h, d, t);
    },
    ofis(g, P, c, d) {
      const { w, h, b, cx, t } = c, G = gece(d.saat);
      katman(g, 'ofis', w, h, b, cx, (Q, W2, H2) => {
        const B = UST, X = Math.round(W2 / 2); Q.gec(0, 0, W2, B - 18, '#39435e', '#525e7c'); Q.r(0, B - 20, W2, 2, '#232a3e');
        for (let y = B - 18, i = 0; y < H2; y += 6 + i, i++) for (let x = -((i * 11) % 22); x < W2; x += 22) Q.r(x, y, 22, 6 + i, (Math.floor(x / 22) + i) % 2 ? '#4a4f66' : '#444960');
        for (let x = X - 226; x < W2; x += 56) floresan(Q, x + 8, B - 126, 40, true);
      });
      for (let i = -4; i <= 4; i++) { const x = cx - 22 + i * 48; if (x > -46 && x < w) pencere(P, x, b - 108, 42, 50, d, t + i); }
      const masa = (x, y, k) => { P.kutu(x - 20, y - 16, 40, 5, '#c8ccd8'); P.r(x - 18, y - 11, 3, 11, '#6a7086'); P.r(x + 15, y - 11, 3, 11, '#6a7086'); P.kutu(x - 9, y - 31, 19, 13, '#1a2030'); P.r(x - 7, y - 29, 15, 9, G && k % 2 ? '#10182a' : '#3a7ab0'); for (let j = 0; j < 3; j++) P.r(x - 6, y - 28 + j * 3, 4 + ((R(k * 5 + j) * 9) | 0), 1, '#a8e0ff'); P.r(x - 1, y - 18, 3, 2, '#1a2030'); P.kutu(x + 13, y - 20, 4, 4, '#e8e0d4'); };
      for (const [x, k] of [[-150, 1], [-104, 2], [104, 3], [150, 4], [196, 5], [-196, 6]]) if (cx + x > -30 && cx + x < w + 30) { if (!G || d.parti) kisi(g, insan(k + 50), cx + x, b - 22, d.parti ? 'on0' : 'oturOn', k % 2 === 0, t + k); masa(cx + x, b - 12, k); }
      if (w > 200) { P.kutu(cx + 56, b - 86, 40, 26, '#f2f4f8'); P.r(cx + 60, b - 80, 18, 1, '#c0392b'); P.r(cx + 60, b - 76, 24, 1, '#3a5aa0'); for (let i = 0; i < 6; i++) P.r(cx + 62 + i * 5, b - 64 - i * 2, 3, i * 2 + 2, '#4a9a6a'); saksi(P, cx - 70, b - 14); }
      if (d.duzen === 'mudur') { P.kutu(cx - 10, b - 17, 50, 6, '#6a4432'); P.r(cx - 9, b - 11, 48, 13, '#543426'); P.r(cx - 9, b - 11, 48, 1, '#7a5240'); kisi(g, giysi('is'), cx + 20, b - 12, 'on0', false, t); P.kutu(cx - 10, b - 17, 50, 6, '#6a4432'); P.r(cx - 9, b - 11, 48, 13, '#543426'); P.r(cx + 28, b - 21, 8, 4, '#f4f0e4'); P.kutu(cx - 4, b - 20, 9, 4, '#e8e4d8'); P.r(cx - 2, b - 21, 6, 1, d.zarf ? '#ff5d7a' : '#8a96b0'); kisi(g, giysi('sen'), cx - 26, b + 3, 'yan0', false, t); if (!d.sus && Math.sin(t) > -0.3) konusma(P, cx + 21, b - 46, t); }
      else if (d.duzen === 'masa') { kisi(g, giysi('sen'), cx, b - 9, 'oturOn', false, t); P.kutu(cx - 24, b - 13, 48, 5, '#d8dce8'); P.r(cx - 22, b - 8, 3, 11, '#6a7086'); P.r(cx + 19, b - 8, 3, 11, '#6a7086'); P.kutu(cx - 10, b - 21, 20, 9, '#2a3246'); parla(g, cx, b - 26, 18, '#6ac0ff', 0.4); const v = d.vurT && performance.now() < d.vurT ? 1 : 0; if (v) { parla(g, cx, b - 24, 34, '#9af0ff', 0.7); for (let i = 0; i < 5; i++) P.r(cx - 12 + i * 6, b - 30 - ((i * 7) % 11), 2, 2, i % 2 ? '#ffd36a' : '#9af0ff'); } P.kutu(cx + 14, b - 18, 4, 5, '#e8e0d4'); for (let i = 0; i < 6; i++) P.r(cx - 22 + v, b - 15 - i * 2, 9, 1, i % 2 ? '#f4f0e4' : '#cfc8b8'); if (Math.sin(t * 8) > 0) P.p(cx - 4 + ((t * 9) % 8), b - 24, '#c8f0ff'); }
      else ikili(g, P, c, d);
      if (d.parti) { for (let x = 0; x < w; x += 7) { const y = b - 116 + Math.sin((x / 60) * Math.PI) * 9; P.r(x, y, 2, 3, ['#ffd36a', '#ff5d9a', '#5ad0ff', '#8affcf'][((x / 7) | 0) % 4]); } for (let i = 0; i < 24; i++) P.r((R(i) * w + Math.sin(t + i) * 5) | 0, (b - 120 + ((R(i + 9) * 130 + t * 20) % 130)) | 0, Math.sin(t * 6 + i) > 0 ? 2 : 1, 1, ['#ffd36a', '#ff5d9a', '#5ad0ff'][i % 3]); isiklandir(g, w, h, '14,6,36', 0.5, [[cx - 60 + Math.sin(t) * 30, b - 40, 70, '#ff5d9a', 0.6, 60, 0.3], [cx + 60 + Math.cos(t * 0.8) * 30, b - 40, 70, '#5ad0ff', 0.6, 60, 0.3], [cx, b - 14, 50, null, 0.7, 40]]); }
      else isiklandir(g, w, h, G ? '6,8,30' : '20,24,50', G ? 0.52 : 0.1, [[cx, b - 20, 74, '#cfe8ff', 0.85, 60, 0.1], [cx + 30, b - 112, 70, '#e8f8ff', 0.6, 40, 0.1]]);
    },
    hastane(g, P, c, d) {
      const { w, h, b, cx, t } = c;
      katman(g, 'hastane', w, h, b, cx, (Q, W2, H2) => {
        const B = UST, X = Math.round(W2 / 2); Q.gec(0, 0, W2, B - 18, '#a8c0bc', '#d4e2dc'); Q.r(0, B - 58, W2, 4, '#5aa898'); Q.r(0, B - 52, W2, 1, '#5aa898'); Q.r(0, B - 20, W2, 2, '#6a8a84'); karo(Q, W2, B - 18, H2, '#c0ccc8', '#aebcb8');
        for (const x of [X + 78, X + 170, X - 210]) { Q.kutu(x, B - 86, 42, 68, '#e8f0ec'); Q.kutu(x + 14, B - 76, 14, 18, '#8fc0d0'); Q.r(x + 36, B - 50, 3, 6, '#8a9a94'); }
        for (let i = 0; i < 12; i++) { Q.r(X - 66 + i * 4, B - 104, 4, 84, i % 2 ? '#7ab8b4' : '#8ac8c2'); } Q.r(X - 68, B - 106, 54, 3, '#8a9a98');
        PX.yaz(Q.g, 'ACİL', X + 86, B - 100, '#c0392b'); Q.r(X + 80, B - 98, 3, 1, '#c0392b'); Q.r(X + 81, B - 99, 1, 3, '#c0392b');
      });
      const f = Math.sin(t * 21) * Math.sin(t * 1.9) > -0.9; for (const x of [cx - 60, cx + 10, cx + 84, cx - 150, cx + 160]) floresan(P, x, b - 116, 38, x === cx + 10 ? f : true);
      // yatak
      { const x = cx - 40; P.r(x - 14, b - 1, 4, 4, '#2a3238'); P.r(x + 34, b - 1, 4, 4, '#2a3238'); P.r(x - 14, b - 8, 52, 3, '#8a98a0'); P.kutu(x - 16, b - 16, 56, 9, '#f2f6f6'); P.kutu(x - 15, b - 20, 13, 6, '#ffffff'); const o = d.yatan === 'sen' ? giysi('sen') : kim(d.yatan); if (o) { SH.yat(g, o, x + 6, b - 14); P.r(x - 1, b - 23, 38, 9, '#6ab0c0'); P.r(x - 1, b - 23, 38, 1, '#8ad0dc'); for (let i = 0; i < 4; i++) P.r(x + 6 + i * 8, b - 22, 1, 8, '#5a9cae'); } P.r(x - 18, b - 28, 2, 28, '#8a98a0'); P.r(x - 24, b - 56, 1, 56, '#9aa8b0'); P.kutu(x - 28, b - 58, 9, 11, '#cfeaf4'); P.p(x - 24, b - 45 + ((t * 9) % 12), '#8fd0e8');
        P.kutu(x + 12, b - 66, 26, 18, '#1a2a2a'); for (let i = 0; i < 22; i++) { const u = (i / 22 + t * 0.6) % 1, y = u > 0.44 && u < 0.5 ? -6 : u > 0.5 && u < 0.54 ? 4 : 0; P.p(x + 14 + i, b - 57 + y * 0.8, '#5af0a0'); } parla(g, x + 25, b - 57, 20, '#5af0a0', 0.24); P.r(x + 24, b - 48, 2, 40, '#8a98a0'); }
      if (d.yatan !== 'sen') { kisi(g, giysi('sen'), cx + 22, b + 3, 'yan0', true, t); if (d.kisi) kisi(g, kim(d.kisi), cx + 44, b + 3, 'yan0', true, t + 1); } else { kisi(g, DOKTOR, cx + 22, b + 3, 'yan0', true, t); if (d.kisi) kisi(g, kim(d.kisi), cx + 44, b + 3, 'yan0', true, t + 1); }
      isiklandir(g, w, h, '10,22,40', gece(d.saat) ? 0.34 : 0.14, [[cx + 20, b - 108, 66, '#e8fff8', f ? 0.8 : 0.2, 60, f ? 0.12 : 0], [cx - 10, b - 14, 74, '#e8fff8', 0.8, 40, 0.06]]);
    },
    durak(g, P, c, d) {
      const { w, h, b, cx, t } = c, [a1, a2] = SH.gokRenk(d); for (let j = 0; j < b; j += 2) P.r(0, j, w, 2, PX.kar(a1, a2, Math.round((j / b) * 10) / 10));
      if (SH.siluet) SH.siluet(P, w, b - 40, gece(d.saat) ? '#141028' : '#6a7a9a', '#ffd890');
      katman(g, 'durak', w, h, b, cx, (Q, W2, H2) => {
        const B = UST, X = Math.round(W2 / 2); Q.r(0, B - 40, W2, 12, '#5a5a68'); Q.r(0, B - 41, W2, 1, '#8a8a98'); Q.r(0, B - 28, W2, 8, '#3a3a46'); Q.r(0, B - 20, W2, H2, '#a09ca4'); for (let x = 0; x < W2; x += 16) Q.r(x, B - 20, 1, 60, '#8a868e'); Q.r(0, B - 18, W2, 3, '#e8c03a'); for (let x = 0; x < W2; x += 6) Q.p(x, B - 17, '#a88a1a');
        for (let i = -3; i < 4; i++) { const x = X + i * 60; Q.r(x - 28, B - 90, 3, 72, '#6a727e'); Q.r(x - 25, B - 78, 54, 50, 'rgba(180,220,240,.25)'); Q.r(x - 25, B - 78, 54, 1, '#c8e4f0'); } Q.r(0, B - 94, W2, 6, '#4a525e'); Q.r(0, B - 94, W2, 1, '#8a929e');
      });
      { const x = cx + 20 + (d.gelen ? Math.sin(t * 0.3) * 4 : 0); P.kutu(x, b - 70, w, 48, '#d8d8de'); P.r(x + 1, b - 40, w, 4, '#c0392b'); for (let i = 0; i < 12; i++) { P.kutu(x + 6 + i * 26, b - 64, 22, 20, '#3a4a5a'); for (let k = 0; k < 3; k++) if (R(i * 3 + k) > 0.2) { P.r(x + 9 + i * 26 + k * 6, b - 56, 4, 11, '#1c2430'); P.r(x + 9 + i * 26 + k * 6, b - 60, 4, 4, TEN[(i + k) % 5]); } } P.daire(x + 20, b - 23, 5, '#1a1a22'); }
      P.kutu(cx - 62, b - 108, 78, 13, '#12141c'); { const m = 'SEFER GECİKMELİ · 34AS · SEFER GECİKMELİ ·', o = Math.floor(t * 12) % 246; g.save(); g.beginPath(); g.rect(cx - 60, b - 106, 74, 10); g.clip(); PX.yaz(g, m, cx + 14 - o, b - 105, '#ffb02a'); g.restore(); }
      for (let i = 0; i < 9; i++) { const x = cx - 66 + i * 15 + (i > 4 ? 8 : 0) + Math.round(R(i) * 5); if (Math.abs(x - cx) > 26 || !d.kisi) kisi(g, insan(i + 70), x, b - 5 + (i % 2) * 3, ['arka0', 'yan0', 'on0'][i % 3], i % 2 === 0, t + i); } if (w > 220) for (let i = 0; i < 8; i++) kisi(g, insan(i + 90), i < 4 ? cx - 90 - i * 17 : cx + 34 + i * 16, b - 4 + (i % 2) * 3, i % 2 ? 'arka0' : 'on0', false, t + i);
      ikili(g, P, c, d); yagis(P, w, h, d, t); if (gece(d.saat)) isiklandir(g, w, h, '8,6,28', 0.42, [[cx, b - 60, 90, '#e8f4ff', 0.8, 70, 0.1]]);
    },
    destek(g, P, c, d) {
      const { w, h, b, cx, t } = c;
      katman(g, 'destek', w, h, b, cx, (Q, W2, H2) => {
        const B = UST, X = Math.round(W2 / 2); Q.gec(0, 0, W2, B - 22, '#6a5e4a', '#94836a'); Q.r(0, B - 60, W2, 38, '#5c6e5a'); Q.r(0, B - 61, W2, 2, '#3a4a3a'); Q.r(0, B - 23, W2, 2, '#2f3a30'); zemin(Q, W2, B - 21, H2, '#8a6244', '#946a4a', '#5a3e2a');
        Q.kutu(X + 26, B - 100, 34, 30, '#f2ead6'); PX.yaz(Q.g, 'BUGÜN', X + 33, B - 95, '#c0392b', true); Q.r(X + 31, B - 86, 24, 1, '#6a5a4a'); Q.r(X + 31, B - 82, 18, 1, '#6a5a4a'); Q.r(X + 31, B - 78, 21, 1, '#6a5a4a');
        for (const x of [X - 130, X + 96, X + 152]) { Q.kutu(x, B - 96, 26, 34, '#e8dcc0'); Q.r(x + 4, B - 90, 18, 8, '#7aa0a8'); Q.r(x + 4, B - 78, 16, 1, '#6a5a4a'); Q.r(x + 4, B - 74, 12, 1, '#6a5a4a'); }
        Q.kutu(X + 60, B - 46, 40, 26, '#7a5236'); Q.kutu(X + 70, B - 66, 16, 20, '#c8a86a'); Q.r(X + 76, B - 71, 4, 5, '#a8884a'); Q.r(X + 66, B - 57, 4, 2, '#c8a86a'); for (let i = 0; i < 3; i++) { Q.r(X + 89 + i * 4, B - 50, 3, 4, '#c0502a'); }
      });
      pencere(P, cx - 58, b - 106, 40, 40, d, t); g.globalAlpha = 0.35; for (let i = 0; i < 5; i++) P.p(cx + 78 + Math.sin(t * 2 + i) * 2, b - 74 - ((t * 8 + i * 6) % 22), '#fff'); g.globalAlpha = 1;
      // çember
      const n = 9; const O = []; for (let i = 0; i < n; i++) { const a = Math.PI + (i / (n - 1)) * Math.PI, x = cx + Math.cos(a) * (w > 220 ? 84 : 54), y = b - 2 + Math.sin(a) * 15; O.push([x, y, i]); }
      O.sort((a, q) => a[1] - q[1]); for (const [x, y, i] of O) { sandalye(P, Math.round(x), Math.round(y), i % 2 ? '#8a4a3a' : '#3f6a78', true); if (i === 4 && d.bosSandalye) { P.kutu(x - 6, y - 21, 12, 11, '#d8703c'); continue; } const o = i === 4 ? giysi('sponsor') : i === 6 && d.kaan ? giysi('kaan') : insan(i + 10); kisi(g, o, x, y - 5, Math.abs(x - cx) > 46 ? 'oturYan' : 'oturOn', x > cx, t + i); }
      if (d.duzen === 'kursu') { kisi(g, giysi('sen'), cx, b + 7, 'arka0', false, t); if (Math.sin(t) > -0.2) konusma(P, cx + 12, b - 28, t); } else ikili(g, P, { ...c, b: b + 5 }, d, 14);
      isiklandir(g, w, h, '22,12,26', gece(d.saat) ? 0.42 : 0.16, [[cx, b - 60, 96, '#ffd9a0', 0.85, 80, 0.16]]);
    },
    galeri(g, P, c, d) {
      const { w, h, b, cx, t } = c;
      katman(g, 'galeri', w, h, b, cx, (Q, W2, H2) => {
        const B = UST, X = Math.round(W2 / 2); Q.gec(0, 0, W2, B - 18, '#8a8698', '#e8e4ec'); Q.r(0, B - 20, W2, 2, '#a8a4b0'); for (let y = B - 18, i = 0; y < H2; y += 6 + i, i++) Q.r(0, y, W2, 6 + i, i % 2 ? '#b0a8a4' : '#b8b0ac');
        for (let k = -3; k <= 3; k++) { const x = X + k * 58 - 20, pal = [['#f07acb', '#5a3fc0', '#ffd36a'], ['#3a7ab0', '#e8f0ff', '#12305a'], ['#ff8a5b', '#7d3c5a', '#ffe2a8'], ['#4a9a6a', '#1a3a3a', '#d8f0a8']][(k + 4) % 4]; Q.kutu(x, B - 92, 40, 46, '#f8f6f0', '#2a2430'); for (let j = 0; j < 40; j += 2) for (let i = 0; i < 34; i += 2) { const v = Math.sin(i * 0.3 + k) + Math.cos(j * 0.24 - i * 0.12 * k) + R(i * 7 + j + k * 90) * 0.5; Q.r(x + 3 + i, B - 89 + j, 2, 2, pal[v > 0.7 ? 0 : v > -0.4 ? 1 : 2]); } Q.r(x + 14, B - 42, 12, 4, '#ffffff'); Q.r(x + 17, B - 102, 6, 3, '#2a2430'); }
      });
      for (let i = 0; i < 9; i++) { const x = cx - 150 + i * 38; if (Math.abs(x - cx) > 38) { kisi(g, insan(i + 110, { ceket: ['#1f1f26', '#4a2a3a', '#2f3a4f'][i % 3] }), x, b - 6 + (i % 3) * 3, i % 2 ? 'arka0' : 'yan0', i % 4 < 2, t + i); if (i % 2 === 0) { P.r(x + 7, b - 22, 2, 4, '#f0d890'); } } }
      ikili(g, P, c, d); isiklandir(g, w, h, '20,10,40', 0.44, [-2, -1, 0, 1, 2].map((k) => [cx + k * 58, b - 74, 40, '#fff2d8', 0.95, 48, 0.12]).concat([[cx, b - 10, 60, '#fff2d8', 0.8, 34, 0.08]]));
    },
    meyhane(g, P, c, d) {
      const { w, h, b, cx, t } = c;
      katman(g, 'meyhane', w, h, b, cx, (Q, W2, H2) => {
        const B = UST, X = Math.round(W2 / 2); Q.gec(0, 0, W2, B - 20, '#2a1424', '#4a2434'); for (let y = 6; y < B - 60; y += 6) for (let x = (y / 6) % 2 ? 0 : 8; x < W2; x += 16) Q.r(x, y, 14, 4, R(x + y) > 0.6 ? '#5a2c38' : '#502834'); Q.r(0, B - 52, W2, 32, '#3a1e1a'); for (let x = 0; x < W2; x += 10) Q.r(x, B - 52, 1, 32, '#2a1410'); Q.r(0, B - 53, W2, 2, '#7a4a34'); zemin(Q, W2, B - 20, H2, '#4a2c22', '#523226', '#2a1812');
        for (let k = 0; k < 3; k++) { Q.r(X - 50, B - 100 + k * 16, 108, 2, '#8a5a3a'); for (let i = 0; i < 20; i++) { const bh = 6 + Math.floor(R(k * 20 + i) * 5); Q.r(X - 48 + i * 5.3, B - 100 + k * 16 - bh, 3, bh, ['#4a8a5a', '#c89a3a', '#8a3a3a', '#b8d0e0', '#3a5a8a'][Math.floor(R(k * 9 + i * 3) * 5)]); Q.p(X - 47 + i * 5.3, B - 101 + k * 16 - bh, '#e8d8b0'); } }
        for (const x of [X - 120, X - 176, X + 108, X + 164]) { Q.kutu(x, B - 26, 34, 4, '#8a5a3a'); Q.r(x + 15, B - 22, 4, 20, '#4a2c1e'); Q.kutu(x + 3, B - 46, 11, 19, '#5a3626'); Q.kutu(x + 20, B - 46, 11, 19, '#5a3626'); }
      });
      neon(P, 'MEYHANE', cx - 20, b - 122, '#ff5d9a', t, true); for (let x = 0; x < w; x += 9) { const y = b - 128 + Math.abs(Math.sin(x / 38)) * 9; P.r(x, y, 2, 2, Math.sin(t * 2 + x) > 0 ? '#ffe2a0' : '#b8802a'); parla(g, x, y, 6, '#ffcf7a', 0.2); }
      const sah = d.duzen === 'sahne'; if (!sah) { kisi(g, d.kisi === 'ece' ? giysi('ece') : insan(33, { aks: ['onluk'] }), cx + 20, b - 12, 'on0', false, t); P.kutu(cx - 4, b - 22, 66, 5, '#a86a42'); P.r(cx - 3, b - 17, 64, 20, '#6a3c26'); for (let i = 0; i < 6; i++) P.kutu(cx + i * 10, b - 14, 8, 14, '#7a4a30', '#4a2818'); P.r(cx + 40, b - 27, 3, 5, '#e8f0f4'); P.r(cx + 47, b - 26, 3, 4, '#e8f0f4'); const o = d.kisi && d.kisi !== 'ece' ? kim(d.kisi) : null; if (o) { kisi(g, giysi('sen'), cx - 40, b + 3, 'yan0', false, t); kisi(g, o, cx - 14, b + 3, 'yan0', true, t + 1); if (Math.sin(t) > -0.3) konusma(P, cx - 16, b - 32, t); } else { kisi(g, giysi('sen'), cx - 18, b + 3, 'yan0', false, t); if (d.kisi && Math.sin(t) > -0.3) konusma(P, cx + 18, b - 47, t); } }
      else { P.kutu(cx - 40, b - 6, 80, 10, '#6a3c26'); P.r(cx - 40, b - 6, 80, 1, '#c88a5a'); kisi(g, giysi('sen'), cx, b - 5, 'on0', false, t); P.kutu(cx - 9, b - 17, 13, 8, '#c47c3c', '#3a1f12'); P.r(cx + 3, b - 18, 12, 2, '#4a2c1e'); P.r(cx - 4, b - 14, 3, 3, '#2a1410'); P.r(cx + 14, b - 30, 1, 25, '#8a8a96'); P.r(cx + 12, b - 32, 4, 4, '#3a3a44'); for (let i = 0; i < 14; i++) { const x = cx - 98 + i * 15, zp = d.vurT && performance.now() < d.vurT ? 4 : 0; if (zp && i % 2) { P.r(x - 6, b + 1, 2, 9, '#0c0612'); P.r(x + 5, b + 1, 2, 9, '#0c0612'); } P.r(x - 5, b + 12 - zp + Math.sin(t * 2 + i) * 1.2, 11, 30, '#0c0612'); P.daire(x, b + 9 - zp + Math.sin(t * 2 + i) * 1.2, 4, '#0c0612'); } }
      isiklandir(g, w, h, '20,4,22', 0.56, sah ? [[cx, b - 40, 40, '#ffe9c0', 0.95, 90, 0.3], [cx, b - 2, 46, '#ffe9c0', 0.8, 16, 0.24], [cx - 50, b - 118, 50, '#ff5d9a', 0.5, 40, 0.2]] : [[cx + 10, b - 84, 74, '#ffb866', 0.85, 50, 0.2], [cx - 6, b - 14, 62, '#ffb866', 0.8, 36, 0.12], [cx, b - 118, 60, '#ff5d9a', 0.6, 40, 0.2]]);
    },
    bakkal(g, P, c, d) {
      const { w, h, b, cx, t } = c;
      if (d.kapali) { YER.sokak(g, P, c, { ...d, dukkan: 'BAKKAL', neon: '#8a8468', kisi: null }); const B = b - 16; P.kutu(cx - 17, B - 29, 34, 18, '#f6f2e6'); PX.yaz(g, 'DEVREN', cx - Math.round(PX.yaziGenislik('DEVREN', true) / 2), B - 26, '#c0392b', true); PX.yaz(g, 'KİRALIK', cx - Math.round(PX.yaziGenislik('KİRALIK', true) / 2), B - 18, '#2a2a3a', true); return; }
      katman(g, 'bakkal', w, h, b, cx, (Q, W2, H2) => {
        const B = UST, X = Math.round(W2 / 2); Q.gec(0, 0, W2, B - 18, '#7a6a4a', '#b09a6a'); karo(Q, W2, B - 18, H2, '#c8b898', '#a8987a'); Q.r(0, B - 20, W2, 2, '#5a4a34');
        for (let s = -3; s < 4; s++) { const x = X + s * 62 - 58; if (s === 1) continue; Q.kutu(x, B - 104, 58, 86, '#6a4a30'); for (let k = 0; k < 5; k++) { Q.r(x + 2, B - 88 + k * 16, 54, 2, '#9a7448'); for (let i = 0, q = x + 3; q < x + 53; i++) { const kw = 4 + Math.floor(R(s * 40 + k * 9 + i) * 4), kh = 6 + Math.floor(R(s * 11 + k * 5 + i * 3) * 7), cc = ['#c0392b', '#e8a83a', '#3a7ab0', '#4a9a5a', '#f0e8d8', '#8a4a9a', '#e07a3a'][Math.floor(R(s + k * 3 + i * 7) * 7)]; Q.r(q, B - 88 + k * 16 - kh, kw, kh, cc); Q.r(q, B - 88 + k * 16 - kh, 1, kh, PX.isk(cc, 0.3)); Q.r(q + 1, B - 85 + k * 16 - kh, kw - 2, 2, '#f8f4ea'); q += kw + 1; } } }
      });
      kisi(g, giysi('nuri'), cx + 24, b - 11, 'on0', false, t); P.kutu(cx - 2, b - 21, 56, 5, '#a87848'); P.r(cx - 1, b - 16, 54, 19, '#7a5230'); P.r(cx - 1, b - 16, 54, 1, '#c89a62'); P.kutu(cx + 38, b - 31, 13, 10, '#3a3a46'); P.r(cx + 40, b - 29, 9, 3, '#8af0a0'); if (d.defter) { P.kutu(cx + 6, b - 24, 15, 4, '#2a4a8a'); P.r(cx + 7, b - 25, 13, 1, '#f4f0e0'); } else { for (let i = 0; i < 3; i++) P.kutu(cx + 4 + i * 6, b - 25, 5, 4, '#d8a050', '#7a4a1a'); }
      kisi(g, giysi('sen'), cx - 22, b + 3, 'yan0', false, t); if (Math.sin(t) > -0.3) konusma(P, cx + 24, b - 45, t);
      P.r(cx, b - 122, 1, 10, '#3a2a1a'); P.daire(cx, b - 110, 3, '#fff2c0'); isiklandir(g, w, h, '24,14,24', gece(d.saat) ? 0.44 : 0.2, [[cx, b - 106, 80, '#ffe2a0', 0.9, 80, 0.2], [cx, b - 10, 74, '#ffe2a0', 0.8, 36, 0.1]]);
    },
    ayna(g, P, c, d) {
      const { w, h, b, cx, t } = c;
      katman(g, 'ayna', w, h, b, cx, (Q, W2, H2) => { const B = UST; for (let y = 0; y < H2; y += 9) for (let x = (Math.round(W2 / 2) % 11) - 11; x < W2; x += 11) { Q.r(x, y, 10, 8, R(x * 3 + y) > 0.85 ? '#9fc4c8' : '#a9ccd0'); Q.r(x, y, 10, 1, '#c4e0e2'); Q.r(x, y + 8, 11, 1, '#7a9a9e'); Q.r(x + 10, y, 1, 9, '#7a9a9e'); } });
      const mw = 74, mh = Math.min(94, b - 26), mx = cx - mw / 2, my = b - 20 - mh; P.kutu(mx - 4, my - 4, mw + 8, mh + 8, '#e8dcc4', '#5a4a3a'); P.gec(mx, my, mw, mh, d.iyi ? '#a8c8d8' : '#3a4458', d.iyi ? '#dcecf0' : '#5a6478');
      const o = giysi('sen'), s = PX.kisiSayfa(o), m = s.meta.on0, k = mh < 72 ? 2 : 3; g.save(); g.beginPath(); g.rect(mx, my, mw, mh); g.clip(); // kısa ekranda ayna alçalır: yansıma küçülür ki baş çerçevenin dışında kalmasın
      g.drawImage(s.c, m.i * PX.KW, 0, PX.KW, PX.KH, cx - PX.KW * k / 2, Math.max(my - 1, my + mh - Math.round(74 * k / 3)) + Math.round(Math.sin(t * 1.2)), PX.KW * k, PX.KH * k);
      if (!d.iyi) { g.globalAlpha = 0.45; const f = SH.fig(), cc = f.ciz({ t, renk: d.renk || [166, 120, 255], olcek: 0.3 * k, poz: 'fisilda', agiz: 0.2 + 0.2 * Math.sin(t * 5) }); g.drawImage(cc, mx + mw - (k < 3 ? 70 : 78), my + mh - f.h + (k < 3 ? 15 : 22)); g.globalAlpha = 1; } else parla(g, cx, my + 24, 40, '#fff2d0', 0.3);
      g.restore(); g.globalAlpha = 0.25; for (let j = 0; j < mh; j++) { P.r(mx + 6 + j * 0.3, my + mh - j, 7, 1, '#ffffff'); P.r(mx + 18 + j * 0.3, my + mh - j, 2, 1, '#ffffff'); } g.globalAlpha = 1; for (let i = 0; i < 5; i++) { const x = mx + 4 + i * 16; P.daire(x, my - 9, 2, '#fff8e0'); parla(g, x, my - 9, 12, '#ffe8b8', 0.3); }
      P.kutu(cx - 46, b - 13, 92, 9, '#f4f8f8', '#6a7a7e'); P.r(cx - 40, b - 4, 80, 40, '#dce8ea'); P.r(cx - 2, b - 22, 4, 9, '#b8c4cc'); P.r(cx - 2, b - 22, 10, 3, '#b8c4cc'); if (Math.sin(t * 2) > 0.4) P.p(cx + 6, b - 18 + ((t * 20) % 5), '#8fd0f0'); P.kutu(cx + 26, b - 21, 7, 8, '#ff9ac0'); P.r(cx + 28, b - 27, 1, 7, '#5ad0ff'); P.r(cx + 30, b - 26, 1, 6, '#ffd36a');
      isiklandir(g, w, h, '10,14,36', d.iyi ? 0.18 : 0.5, [[cx, my + 20, 80, '#fff2d0', 0.85, 74, 0.1]]);
    },
    dugun(g, P, c, d) {
      const { w, h, b, cx, t } = c; P.gec(0, 0, w, b, '#2a1238', '#6a2c58'); for (let x = 0; x < w; x += 22) { const k = Math.sin(x * 0.3) * 3; P.r(x, 0, 22, b - 20, x % 44 ? '#7a3466' : '#6a2c58'); P.r(x + 3 + k, 0, 2, b - 20, '#8f4478'); } P.r(0, b - 20, w, h, '#4a2838'); for (let i = 0; i < 9; i++) for (let j = 0; j < 14; j++) if ((i + j) % 2) P.r(cx - 98 + j * 14 - i * 2, b - 18 + i * 5, 14, 5, '#5c3446');
      for (let k = 0; k < 4; k++) for (let x = 0; x < w; x += 8) { const y = 8 + k * 12 + Math.sin((x + k * 30) / 34) * 7; P.r(x, y, 1, 1, Math.sin(t * 3 + x + k) > -0.2 ? '#fff0c0' : '#a8783a'); } neon(P, 'MUTLULUKLAR', cx - 32, Math.max(12, b - 112), '#ffd36a', t);
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = cx + s * (52 + i * 44), y = b - 6 + i * 2; kisi(g, insan(i + 130 + s * 5), x - 12, y - 6, 'oturYan', false, t + i); kisi(g, insan(i + 140 + s * 5), x + 12, y - 6, 'oturYan', true, t + i); P.r(x - 14, y - 12, 28, 4, '#f8f0ea'); P.r(x - 12, y - 8, 24, 10, '#e0d0cc'); P.daire(x, y - 15, 2, '#ff8ab0'); }
      const a = Math.sin(t * 2.4); kisi(g, { ten: '#f1c9a8', sac: '#3b2419', sacTip: 'topuz', ust: '#ffffff', ceket: '#ffffff', alt: '#ffffff', ayak: '#ffffff', aks: [], seed: 1 }, cx - 9 + a * 2, b - 4, 'yan0', false, t); P.r(cx - 15 + a * 2, b - 12, 13, 10, '#ffffff'); kisi(g, { ten: '#d39b78', sac: '#1d1511', sacTip: 'kisa', ust: '#ffffff', ceket: '#1a1a22', alt: '#1a1a22', ayak: '#111', aks: ['kravat'], kravat: '#111', seed: 2 }, cx + 8 + a * 2, b - 4, 'yan0', true, t); kisi(g, giysi('sen'), cx - 34, b + 6, 'yan0', false, t);
      for (let i = 0; i < 40; i++) P.r((R(i) * w + Math.sin(t + i) * 6) | 0, (R(i + 9) * b + t * 17) % b | 0, Math.sin(t * 5 + i) > 0 ? 2 : 1, 1, ['#ffd36a', '#ff5d9a', '#ffffff', '#8affcf'][i % 4]); isiklandir(g, w, h, '18,4,30', 0.36, [[cx, b - 40, 50, '#ffe2b0', 0.95, 90, 0.24], [cx - 70, b - 50, 60, '#ff7ab8', 0.5, 60, 0.18], [cx + 70, b - 50, 60, '#7ab8ff', 0.5, 60, 0.16]]);
    },
    mudurluk(g, P, c, d) {
      const { w, h, b, cx, t } = c;
      katman(g, 'mudurluk', w, h, b, cx, (Q, W2, H2) => { const B = UST, X = Math.round(W2 / 2); Q.gec(0, 0, W2, B - 18, '#8a8a80', '#bab8a8'); Q.r(0, B - 58, W2, 38, '#7a7e6a'); Q.r(0, B - 59, W2, 1, '#4a4e3e'); Q.r(0, B - 20, W2, 2, '#4a4a40'); karo(Q, W2, B - 18, H2, '#a8a498', '#989488'); for (const x of [X - 4, X + 74, X + 150, X - 200]) { Q.kutu(x, B - 88, 56, 48, '#4a4238'); Q.r(x + 3, B - 85, 50, 32, '#c8d8d4'); Q.r(x + 3, B - 53, 50, 4, '#e0d8c4'); Q.kutu(x - 2, B - 42, 60, 24, '#8a6a48'); } for (let i = 0; i < 7; i++) { const x = X - 150 + i * 16; if (x < X - 32) { Q.kutu(x, B - 30, 14, 5, '#3a5a8a'); Q.kutu(x, B - 44, 14, 11, '#3a5a8a'); Q.r(x + 6, B - 25, 2, 9, '#2a2a30'); } } });
      kisi(g, d.memur ? kim(d.memur) : MEMUR, cx + 25, b - 36, 'on0', false, t); P.r(cx - 1, b - 53, 50, 4, '#e0d8c4'); P.kutu(cx - 6, b - 42, 60, 25, '#8a6a48'); P.r(cx + 30, b - 57, 12, 4, '#f4f0e4'); P.kutu(cx - 58, b - 108, 46, 17, '#1a1a1e'); PX.yaz(g, 'SIRA', cx - 54, b - 104, '#a83a3a', true); PX.yaz(g, String(140 + (Math.floor(t / 4) % 60)), cx - 34, b - 104, '#ff4a4a'); parla(g, cx - 25, b - 100, 22, '#ff3a3a', 0.24);
      for (const [x, i] of [[cx - 60, 1], [cx - 92, 2], [cx - 124, 3]]) kisi(g, insan(i + 150), x, b - 9, 'oturOn', false, t + i); kisi(g, giysi('sen'), cx + 14, b + 4, 'arka0', false, t); floresan(P, cx - 20, b - 122, 46, Math.sin(t * 27) * Math.sin(t * 2.1) > -0.92); isiklandir(g, w, h, '20,22,34', 0.22, [[cx, b - 112, 90, '#f0f4e8', 0.8, 90, 0.08]]);
    },
    telefon(g, P, c, d) {
      const { w, h, b, cx, t } = c, B = b + 6, ph = Math.min(118, B - 6), pw = 66, x = cx - pw / 2, y = B - ph; P.gec(0, 0, w, B + 10, '#0b0820', '#26164a'); for (let i = 0; i < 16; i++) { const r = 8 + R(i) * 15; parla(g, R(i + 3) * w + Math.sin(t * 0.3 + i) * 5, R(i + 8) * B, r, ['#ffb866', '#8f7aff', '#ff7ab8', '#6ac8ff'][i % 4], 0.14 + 0.06 * Math.sin(t + i)); }
      const tit = d.arama && Math.sin(t * 5) > 0 ? Math.round(Math.sin(t * 60)) : 0, X = x + tit; P.kutu(X - 3, y - 3, pw + 6, ph + 14, '#15121c', '#05030a'); P.r(X, y, pw, ph + 8, '#f0ecf8'); parla(g, cx, y + ph * 0.45, 86, d.tip === 'borc' || d.tip === 'icra' ? '#ff5a6a' : d.tip === 'bahis' ? '#5af08a' : '#a8b8ff', 0.3); P.r(X, y, pw, 8, '#3a2f66'); PX.yaz(g, String(Math.floor(d.saat || 9)).padStart(2, '0') + ':' + (d.dk || '12'), X + 3, y + 2, '#ffffff', true); for (let i = 0; i < 3; i++) P.r(X + pw - 12 + i * 3, y + 5 - i, 2, 1 + i, '#fff'); P.r(X + pw / 2 - 6, y, 12, 3, '#05030a');
      const o = kim(d.kisi);
      if (d.arama && o) { P.gec(X, y + 8, pw, ph, '#2a2250', '#5a3f8a'); const s = PX.kisiSayfa(o), m = s.meta.on0; for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1; g.globalAlpha = 1 - u; const r = 18 + u * 18; for (let k = 0; k < 40; k++) P.p(cx + tit + Math.cos(k / 40 * TAU) * r, y + 38 + Math.sin(k / 40 * TAU) * r, '#c8b0ff'); g.globalAlpha = 1; } P.daire(cx + tit, y + 38, 18, '#1a1430'); g.save(); g.beginPath(); g.arc(cx + tit, y + 38, 17, 0, TAU); g.clip(); g.drawImage(s.c, m.i * PX.KW, 0, PX.KW, PX.KH, cx + tit - 18, y + 22, 36, 62); g.restore(); if (ph > 88) { P.daire(cx - 17 + tit, y + ph - 14, 7, '#ff4a5a'); P.r(cx - 20 + tit, y + ph - 15, 7, 2, '#fff'); P.daire(cx + 17 + tit, y + ph - 14, 7, '#3ad07a'); P.r(cx + 14 + tit, y + ph - 15, 7, 2, '#fff'); } }
      else {
        const T2 = { borc: ['BANKA', '#c0392b'], icra: ['E-DEVLET', '#c0392b'], bahis: ['500₺ BONUS', '#2f9a4a'], kargo: ['KARGO', '#e8a83a'], is: ['E-POSTA', '#3a5aa0'], aile: ['AİLE', '#4a9a5a'], ses: ['SESLİ', '#5a3fc0'] }[d.tip] || ['MESAJ', '#5a3fc0'];
        P.r(X, y + 8, pw, 12, T2[1]); PX.yaz(g, T2[0], Math.round(cx + tit - PX.yaziGenislik(T2[0]) / 2), y + 11, '#ffffff'); const n = Math.floor((ph - 26) / 17);
        if (d.tip === 'aile') { P.kutu(X + 6, y + 26, 54, 40, '#ffd8e4', '#c04a7a'); for (let i = 0; i < 6; i++) { const rx = X + 14 + (i % 3) * 18, ry = y + 34 + (i > 2 ? 24 : 0); P.daire(rx, ry, 4, '#e8486a'); P.daire(rx, ry, 2, '#ff8aa0'); P.r(rx - 5, ry + 3, 3, 1, '#3a8a4a'); } PX.yaz(g, 'HAYIRLI', X + 15, y + 41, '#8a1f4a', true); PX.yaz(g, 'CUMALAR', X + 15, y + 48, '#8a1f4a', true); }
        else if (d.tip === 'foto') { P.kutu(X + 6, y + 25, 54, 46, '#8fc0d8', '#2a2a3a'); P.r(X + 7, y + 52, 52, 18, '#5a9a5a'); P.daire(X + 50, y + 33, 4, '#ffe28a'); kisi(g, giysi('sen'), X + 24, y + 66, 'on0', false, t); kisi(g, giysi('kaan'), X + 42, y + 66, 'on0', false, t); }
        else if (d.tip === 'ses') { for (let i = 0; i < 26; i++) { const v = 2 + Math.abs(Math.sin(i * 1.3 + t * 3) * Math.sin(i * 0.4)) * 13; P.r(X + 7 + i * 2, y + 44 - v / 2, 1, v, i / 26 < (t * 0.2) % 1 ? '#5a3fc0' : '#b8a8e0'); } PX.yaz(g, '03:12', X + 24, y + 62, '#8a1f4a', true); }
        else for (let i = 0; i < n; i++) { const yy = y + 25 + i * 17, gor = t > 0.3 + i * 0.45, sag = i % 3 === 2; if (!gor) continue; P.kutu(X + (sag ? 18 : 4), yy, 44, 13, sag ? '#c8f0c8' : i === n - 1 && Math.sin(t * 6) > 0 ? PX.isk(T2[1], 0.55) : '#ffffff', '#b0a8c8'); P.r(X + (sag ? 22 : 8), yy + 3, 26 + R(i) * 10, 2, '#5a5470'); P.r(X + (sag ? 22 : 8), yy + 7, 14 + R(i + 5) * 16, 2, '#8a84a0'); if (!sag) P.r(X + 42, yy + 3, 3, 3, T2[1]); }
      }
      // tutan el
      for (let i = 0; i < 4; i++) { P.kutu(X + pw - 1, y + ph * 0.42 + i * 11, 9, 9, '#e3b08c', '#4a2c22'); } P.kutu(X - 9, y + ph * 0.52, 11, 24, '#e3b08c', '#4a2c22'); P.r(X + pw + 5, y + ph * 0.42, 14, 70, '#3a2c66'); P.r(X - 20, y + ph * 0.66, 13, 60, '#3a2c66');
    },
    bos(g, P, c, d) { // boş sandalye: gidenin ceketi
      const { w, h, b, cx, t } = c; P.gec(0, 0, w, b, '#0a0714', '#1c1428'); P.r(0, b - 14, w, h, '#120d1c'); for (let x = 0; x < w; x += 20) P.r(x, b - 14, 1, 60, '#0a0712'); g.globalAlpha = 0.13; for (let j = 0; j < b; j++) { const hw = 6 + j * 0.34; P.r(cx - hw, j, hw * 2, 1, '#cfd8ff'); } g.globalAlpha = 1; parla(g, cx, b + 2, 60, '#cfd8ff', 0.3, 12); sandalye(P, cx, b + 2, '#6a4a3a', true);
      if (d.esya === 'kaan') { P.kutu(cx - 8, b - 21, 16, 12, '#d8703c', '#4a2010'); P.r(cx - 1, b - 20, 1, 10, '#8a4020'); P.r(cx - 9, b - 17, 3, 11, '#b85a2c'); P.r(cx + 6, b - 17, 3, 11, '#b85a2c'); P.kutu(cx - 5, b - 13, 10, 4, '#24242a'); } for (let i = 0; i < 18; i++) P.p(cx + (R(i) - 0.5) * 60 + Math.sin(t * 0.4 + i) * 5, (R(i + 4) * b + t * 3) % b, 'rgba(220,226,255,.5)');
    },
    park(g, P, c, d) {
      const { w, h, b, cx, t } = c, G = gece(d.saat), [a1, a2] = SH.gokRenk(d); for (let j = 0; j < b; j += 2) P.r(0, j, w, 2, PX.kar(a1, a2, Math.round((j / b) * 10) / 10)); if (SH.siluet) SH.siluet(P, w, b - 34, G ? '#141028' : '#7a8ab0', '#ffd890');
      const y1 = G ? '#1c3a34' : '#4f8a4a', y2 = G ? '#244a3e' : '#62a058'; for (let x = 0; x < w; x += 3) { const q = 10 + Math.sin(x * 0.07) * 5 + R(x) * 4; P.r(x, b - 34 - q, 3, q + 12, G ? '#142a2a' : '#3f7444'); } P.r(0, b - 26, w, h, y1); for (let i = 0; i < 90; i++) P.r(R(i) * w, b - 25 + R(i + 5) * 60, 2, 1, y2); P.r(0, b - 6, w, 15, G ? '#4a4252' : '#c0ae90'); P.r(0, b - 6, w, 1, G ? '#5a5262' : '#d8c8a8');
      for (const [x, k] of [[cx - 58, 1], [cx + 66, 2], [cx - 130, 3], [cx + 140, 4]]) { const s = Math.sin(t * 0.8 + k) * 1.4; P.r(x - 3, b - 46, 6, 40, G ? '#2a1c20' : '#6a4a34'); for (const [dx, dy, r] of [[0, -62, 17], [-11, -52, 12], [12, -53, 12]]) { P.daire(x + dx + s, b + dy, r, G ? '#17352f' : '#3f8044'); P.daire(x + dx - 3 + s, b + dy - 3, r - 5, G ? '#1f463c' : '#59a052'); } }
      P.kutu(cx - 26, b - 17, 52, 6, '#8a5a38'); P.kutu(cx - 26, b - 9, 52, 4, '#8a5a38'); P.r(cx - 22, b - 5, 3, 7, '#2a2a30'); P.r(cx + 19, b - 5, 3, 7, '#2a2a30'); if (d.kisi) { kisi(g, giysi('sen'), cx - 11, b - 3, 'oturOn', false, t); kisi(g, kim(d.kisi), cx + 11, b - 3, 'oturOn', true, t + 1); if (Math.sin(t) > -0.3) konusma(P, cx + 13, b - 34, t); } else kisi(g, giysi('sen'), cx, b - 3, 'oturOn', false, t); yagis(P, w, h, d, t); if (G) isiklandir(g, w, h, '6,8,30', 0.5, [[cx, b - 30, 70, '#ffcf8a', 0.8, 60, 0.18]]);
    },
    cay(g, P, c, d) { // çay ocağı
      const { w, h, b, cx, t } = c;
      katman(g, 'cay', w, h, b, cx, (Q, W2, H2) => { const B = UST, X = Math.round(W2 / 2); Q.gec(0, 0, W2, B - 20, '#5a4632', '#8a6c48'); Q.r(0, B - 56, W2, 36, '#3f6a5c'); for (let x = 0; x < W2; x += 12) Q.r(x, B - 56, 1, 36, '#335648'); Q.r(0, B - 57, W2, 2, '#2a463c'); zemin(Q, W2, B - 20, H2, '#7a5238', '#84593d', '#523624'); for (const [x, y] of [[X + 30, 100], [X + 62, 92], [X - 150, 96], [X + 120, 98]]) { Q.kutu(x, B - y, 24, 18, '#d8c49a', '#3a2618'); Q.r(x + 3, B - y + 3, 18, 12, '#8aa0a8'); Q.r(x + 3, B - y + 10, 18, 5, '#4a6a5a'); } Q.kutu(X + 86, B - 48, 60, 28, '#6a4630'); Q.kutu(X + 96, B - 70, 18, 22, '#c8a86a'); Q.r(X + 102, B - 76, 6, 6, '#a8884a'); });
      pencere(P, cx - 58, b - 106, 46, 42, d, t); for (const s of [-1, 1]) sandalye(P, cx + s * 23, b + 2, '#a8643a', true); kisi(g, giysi('sen'), cx - 22, b - 5, 'oturYan', false, t); kisi(g, kim(d.kisi) || giysi('sponsor'), cx + 22, b - 5, 'oturYan', true, t + 1); P.kutu(cx - 13, b - 15, 26, 4, '#c84a3a'); for (let i = 0; i < 6; i++) P.r(cx - 12 + i * 4, b - 14, 2, 2, '#f4e8d8'); P.r(cx - 1, b - 11, 2, 12, '#4a2c1e'); for (const x of [cx - 7, cx + 5]) { P.r(x, b - 20, 3, 5, '#c0502a'); P.r(x, b - 20, 3, 1, '#f0d8c0'); P.r(x - 1, b - 15, 5, 1, '#f4f4f0'); g.globalAlpha = 0.5; for (let i = 0; i < 3; i++) P.p(x + 1 + Math.sin(t * 2 + i + x) * 1.4, b - 22 - ((t * 5 + i * 3) % 9), '#ffffff'); g.globalAlpha = 1; } if (Math.sin(t * 0.9) > -0.3) konusma(P, cx + 22, b - 37, t);
      if (w > 200) for (const [x, i] of [[cx - 84, 1], [cx + 72, 2]]) { kisi(g, insan(i + 160), x - 10, b - 6, 'oturYan', false, t + i); kisi(g, insan(i + 170), x + 10, b - 6, 'oturYan', true, t + i); P.kutu(x - 7, b - 15, 14, 4, '#8a5a38'); P.r(x - 1, b - 11, 2, 12, '#4a2c1e'); } isiklandir(g, w, h, '26,14,20', gece(d.saat) ? 0.44 : 0.16, [[cx, b - 60, 90, '#ffd9a0', 0.85, 74, 0.16]]);
    },
    ic(g, P, c, d) { // bağımlılık yer değiştirirken: biri söner, öbürü büyür
      const { w, h, b, cx, t } = c, hy = Math.round(b * 0.62), h1 = SH.aura(d.eski), h2 = SH.aura(d.madde), u = kis((t - 0.6) / 3.2, 0, 1); P.gec(0, 0, w, hy, '#06030f', '#2b1748'); if (SH.siluet) SH.siluet(P, w, hy, '#0c0618', '#8a6a5a'); SH.deniz(P, w, hy, b, t, 0.5, h2, 3);
      const f = SH.fig(), s1 = 0.86 - u * 0.5, s2 = 0.42 + u * 0.56; for (const [x, s, hx, er, md] of [[cx - 30, s1, h1, u * 0.7, d.eski], [cx + 26, s2, h2, 0.2 - u * 0.2, d.madde]]) { parla(g, x, b - 50 * s, 62 * s, hx, 0.36); const cc = f.ciz({ t: t + (md === d.eski ? 100 : 0), renk: SH.sesRenk(md), olcek: Math.min(s, (b - 6) / 100), poz: md === d.eski ? 'dur' : 'yuksel', agiz: md === d.eski ? 0 : 0.4, erime: er }); g.drawImage(cc, Math.round(x - f.w / 2), Math.round(b + 4 - f.h)); } SH.deniz(P, w, b - 4, h + 6, t + 4, 0.7, h2, 3);
    },
  };

  /* yatan kişi: yan çevrilmiş figür */
  SH.yat = function (g, o, x, y) { const s = PX.kisiSayfa(o), m = s.meta.yan0; g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(-Math.PI / 2); g.drawImage(s.c, m.i * PX.KW, 0, PX.KW, PX.KH, -9, -15, PX.KW, PX.KH); g.restore(); };
  SH.insan = insan; SH.kim = kim; SH.neon = neon; SH.konusma = konusma; SH.YER = YER;

  SH.SAHNE.yer = {
    ac(d) { d.st = 0; },
    ciz(g, P, v, t, dt, d) {
      if (d.sarsinti && t < 3.4 && !SH.azHareket()) { const k = Math.sin(Math.min(1, t / 3.4) * Math.PI) * 3; g.translate(Math.round(Math.sin(t * 51) * k), Math.round(Math.cos(t * 43) * k * 0.5)); }
      const c = { w: v.w, h: v.h, b: v.alt - 9, cx: v.cx, t, dt, dar: v.dar }; (YER[d.yer] || YER.ev)(g, P, c, d);
      if (d.istek > 60 && !d.aydinlik) { const a = (d.istek - 60) / 40; g.globalAlpha = a * 0.4; for (const x of [-46, v.w - 34]) g.drawImage(SH.isik('#12061e'), x + Math.sin(t * 0.6 + x) * 5, v.alt * 0.2, 84, v.alt); g.globalAlpha = 1; }
    },
  };
})();
