/* ADDICTED — iç mekânlar: ev, meyhane, destek merkezi, bakkal.
   Piksel oda 192×112; eşyalar dokunulabilir noktadır (her biri bir ya da birkaç eyleme bağlı). */
(function () {
  'use strict';
  const PX = window.ADX_PIX;
  const W = 192, H = 112;
  const R = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  function boya(g) {
    const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
    const p = (x, y, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, 1, 1); };
    const kutu = (x, y, w, h, c, kenar) => { r(x, y, w, h, kenar || PX.OUT); r(x + 1, y + 1, w - 2, h - 2, c); r(x + 1, y + 1, w - 2, 1, PX.isk(c, 0.22)); r(x + 1, y + h - 2, w - 2, 1, PX.gol(c, 0.25)); };
    const dither = (x, y, w, h, a, b, oran) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p(x + i, y + j, PX.bayer(x + i, y + j) < oran ? b : a); };
    return { r, p, kutu, dither };
  }
  // gökyüzü rengi: saat ve hava
  function gok(d) {
    const s = d.saat || 8;
    if (d.hava === 'yagmur') return s >= 19 || s < 6 ? ['#15142e', '#1c1a3a'] : ['#5a6478', '#6a7488'];
    if (s >= 20 || s < 6) return ['#0e0c2a', '#1a1840'];
    if (s >= 17) return ['#e0805a', '#f0b070'];
    return ['#7ec4ee', '#b4e0f8'];
  }
  function pencere(g, B, x, y, w, h, d, t) {
    const [a, b] = gok(d);
    B.r(x - 2, y - 2, w + 4, h + 4, '#e8e0d4'); B.r(x - 1, y - 1, w + 2, h + 2, PX.OUT);
    for (let j = 0; j < h; j++) B.r(x, y + j, w, 1, PX.kar(a, b, j / h));
    const gece = (d.saat || 8) >= 20 || (d.saat || 8) < 6;
    if (gece) for (let i = 0; i < 7; i++) if (Math.sin(t * 2 + i * 3) > -0.4) B.p(x + 2 + R(i) * (w - 4), y + 2 + R(i + 9) * (h * 0.6), '#fff8d0');
    // karşı binalar silueti
    for (let i = 0; i < w; i += 5) { const bh = 4 + Math.floor(R(i + x) * (h * 0.45)); B.r(x + i, y + h - bh, 5, bh, gece ? '#1a1430' : '#5a5a7a'); if (gece && R(i * 3) > 0.5) B.p(x + i + 2, y + h - bh + 2, '#ffd070'); }
    if (d.hava === 'kar') for (let i = 0; i < 12; i++) B.p(x + ((i * 7 + Math.sin(t + i) * 2 + 40) % w), y + ((i * 9 + t * 8) % h), '#f0f4ff');
    if (d.hava === 'yagmur') for (let i = 0; i < 10; i++) { const rx = x + ((i * 7 + t * 40) % w), ry = y + ((i * 13 + t * 90) % h); B.p(rx, ry, '#c0d0ff'); B.p(rx, ry + 1, '#8090c0'); }
    B.r(x + w / 2 - 0.5, y, 1, h, '#e8e0d4'); B.r(x, y + h / 2 - 0.5, w, 1, '#e8e0d4');
  }
  function zeminTahta(B, y0, c1, c2) { for (let y = y0; y < H; y += 5) { B.r(0, y, W, 5, (y / 5) % 2 ? c1 : PX.kar(c1, c2, 0.3)); B.r(0, y + 4, W, 1, PX.gol(c1, 0.3)); for (let x = ((y / 5) % 3) * 17; x < W; x += 41) B.r(x, y, 1, 4, PX.gol(c1, 0.35)); } }
  function zeminKaro(B, y0, c1, c2) { for (let y = y0; y < H; y += 8) for (let x = 0; x < W; x += 8) B.r(x, y, 8, 8, ((x + y) / 8) % 2 ? c1 : c2); }
  function duvar(B, h, c, desen) { B.r(0, 0, W, h, c); if (desen === 'cizgi') for (let x = 0; x < W; x += 8) B.r(x, 0, 1, h, PX.gol(c, 0.08)); if (desen === 'nokta') for (let y = 3; y < h; y += 6) for (let x = (y % 12 ? 0 : 3); x < W; x += 6) B.p(x, y, PX.isk(c, 0.1)); B.r(0, h, W, 2, PX.gol(c, 0.4)); B.r(0, h + 2, W, 1, PX.OUT); }
  function lamba(B, x, y, renk, t) { B.r(x, 0, 1, y, '#2a2030'); B.r(x - 3, y, 7, 3, renk); B.r(x - 2, y + 3, 5, 1, PX.isk(renk, 0.5)); }
  function isik(g, x, y, rad, renk, a) { const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, renk.replace(')', `,${a})`).replace('rgb', 'rgba')); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }

  // kişi çiz (oturan ya da ayakta)
  function kisi(g, o, x, y, kare, sol, t) {
    if (!o) return;
    const s = PX.kisiSayfa(o), m = s.meta[kare] || s.meta.on0, KW = PX.KW, KH = PX.KH;
    g.fillStyle = 'rgba(8,4,18,.35)'; g.fillRect(x - 6, y - 1, 12, 2);
    if (sol) { g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(s.c, m.i * KW, 0, KW, KH, -9, y - 29, KW, KH); g.restore(); }
    else g.drawImage(s.c, m.i * KW, 0, KW, KH, x - 9, y - 29, KW, KH);
    if (m.goz && ((t * 0.5 + (o.seed || 0) * 1.7) % 4.3) < 0.12) { g.fillStyle = o.ten; for (const [gx, gy] of m.goz) g.fillRect(sol ? x + 8 - gx : x - 9 + gx, y - 29 + gy, 1, 1); }
  }
  function buhar(B, x, y, t) { for (let i = 0; i < 3; i++) { const f = (t * 0.8 + i / 3) % 1; B.p(x + Math.sin(f * 6 + i) * 1.5, y - f * 8, `rgba(255,255,255,${0.5 * (1 - f)})`); } }

  /* ---------- Odalar ---------- */
  const ODALAR = {
    ev: {
      ad: 'Ev · 3. kat',
      nok: [
        { id: 'yatak', ad: 'Yatak', e: ['dinlen'], x: 4, y: 46, w: 50, h: 40 },
        { id: 'kanepe', ad: 'Kanepe', e: ['partner'], x: 70, y: 60, w: 52, h: 26 },
        { id: 'sehpa', ad: 'Telefon', e: ['aileara'], x: 84, y: 86, w: 28, h: 12 },
        { id: 'mutfak', ad: 'Mutfak', e: ['yemekyap', 'yemek'], x: 136, y: 30, w: 54, h: 34 },
        { id: 'masa', ad: 'Masa ve laptop', e: ['gunluk', 'sat'], x: 124, y: 68, w: 36, h: 22 },
        { id: 'raf', ad: 'Kitap rafı', e: ['oku'], x: 148, y: 6, w: 22, h: 20 },
        { id: 'gitar', ad: 'Gitar', e: ['gitar'], x: 58, y: 60, w: 12, h: 34 },
        { id: 'cop', ad: 'Çöp kovası', e: ['izsil'], x: 164, y: 92, w: 12, h: 14 },
      ],
      ciz(g, B, d, t) {
        duvar(B, 58, '#4a3c5e', 'cizgi'); zeminTahta(B, 61, '#6e4c36', '#82593e');
        pencere(g, B, 80, 10, 34, 30, d, t);
        B.r(76, 8, 4, 36, '#8a3a5a'); B.r(114, 8, 4, 36, '#8a3a5a'); B.r(76, 6, 42, 2, '#3a2a20');
        B.kutu(124, 14, 14, 12, '#d8c8a8'); B.r(126, 16, 10, 8, '#7aa0c0'); B.r(128, 19, 3, 5, '#e8b796'); B.r(132, 19, 3, 5, '#e3b08c');
        // raf + kitaplar
        B.r(148, 24, 22, 2, '#5a3a24'); const kit = ['#c0392b', '#2f7a4a', '#d8a040', '#3a5aa0', '#8a4a9a', '#e8e0d4'];
        for (let i = 0; i < 8; i++) B.r(149 + i * 2.6, 13 + (i % 3), 2, 11 - (i % 3), kit[i % kit.length]);
        if (d.kitap) B.r(166, 12, 3, 12, '#4a8ad0');
        // yatak
        B.kutu(4, 40, 50, 18, '#5a3a24'); B.kutu(6, 54, 46, 30, '#d8d0e0'); B.r(7, 64, 44, 19, '#5a4ac0'); B.r(7, 64, 44, 1, '#7a6ae0'); B.kutu(9, 56, 16, 8, '#f2eee8');
        if (d.dagik) { B.r(20, 70, 14, 6, '#4a3aa0'); B.r(38, 66, 8, 3, '#d8d0e0'); }
        B.kutu(56, 50, 10, 10, '#6a4a32'); B.r(59, 44, 4, 6, '#e8d8a0'); B.r(58, 42, 6, 3, '#f0c070');
        // gitar
        if (d.gitar) { B.r(63, 62, 2, 16, '#5a3a24'); B.kutu(59, 76, 10, 14, '#c07a3a'); B.r(62, 80, 4, 4, '#3a2410'); B.r(62, 59, 4, 4, '#3a2410'); }
        // kanepe
        B.kutu(70, 60, 52, 12, '#8a3a4a'); B.kutu(70, 70, 52, 14, '#a04a5a'); B.kutu(68, 64, 6, 20, '#7a2a3a'); B.kutu(118, 64, 6, 20, '#7a2a3a');
        B.kutu(84, 88, 28, 8, '#5a3a24'); B.r(86, 86, 6, 2, '#1a1a22'); B.r(87, 86, 4, 1, d.telNot ? '#f07acb' : '#3a6ab0');
        B.kutu(100, 84, 5, 4, '#e8e0d4'); buhar(B, 102, 83, t);
        // mutfak
        B.kutu(136, 42, 54, 20, '#cfc6b8'); B.r(137, 42, 52, 3, '#8a8478'); B.kutu(150, 36, 16, 8, '#3a3a44'); B.r(153, 34, 10, 3, '#5a5a66');
        if (d.ocak) { buhar(B, 158, 33, t); B.p(154, 43, '#ff7a3a'); B.p(161, 43, '#ff9a4a'); }
        B.kutu(172, 18, 18, 44, '#e8ecf0'); B.r(174, 38, 1, 6, '#8a8a90'); B.r(173, 36, 16, 1, '#b0b4bc');
        B.r(140, 28, 6, 8, '#d8a040'); B.r(140, 26, 6, 2, '#a07020');
        // masa
        B.kutu(124, 72, 36, 6, '#6a4a32'); B.r(127, 78, 3, 12, '#5a3a24'); B.r(154, 78, 3, 12, '#5a3a24');
        if (d.laptop) { B.kutu(130, 64, 16, 9, '#2a2a34'); B.r(132, 66, 12, 5, d.gece ? '#6a8ad0' : '#4a5a80'); }
        if (d.defter) B.r(148, 69, 7, 4, '#c0392b');
        // çöp
        B.kutu(164, 92, 12, 14, '#4a5058'); B.r(165, 91, 10, 2, '#5a6068'); if (d.izVar) { B.r(167, 90, 3, 2, '#d8d0e0'); B.p(171, 89, '#ffb468'); }
        // halı
        B.dither(76, 98, 44, 12, '#5a4a7a', '#6a5a8a', 0.4);
      },
      kisiler(d) { const L = []; if (d.partner) L.push({ id: 'partner', x: 104, y: 80, kare: 'oturOn' }); return L; },
      isiklar: (d) => [[60, 44, 30, '#ffd890', d.gece ? 0.55 : 0.15], [97, 25, 40, d.gece ? '#6070c0' : '#c0e0ff', d.gece ? 0.12 : 0.35]],
      oyuncu: [40, 104],
    },
    sosyal: {
      ad: 'Meyhane · Kafe',
      nok: [
        { id: 'tezgah', ad: 'Bar tezgâhı', e: ['ece', 'bar'], x: 4, y: 40, w: 70, h: 30 },
        { id: 'masa1', ad: 'Köşe masa', e: ['kaan', 'kaanode', 'sponsor'], x: 84, y: 62, w: 40, h: 26 },
        { id: 'sahne', ad: 'Küçük sahne', e: ['calgig', 'sahne'], x: 132, y: 30, w: 56, h: 34 },
        { id: 'bilardo', ad: 'Bilardo masası', e: ['bilardo'], x: 130, y: 74, w: 58, h: 30 },
        { id: 'vitrin', ad: 'Hediyelik', e: ['hediye'], x: 80, y: 10, w: 28, h: 24 },
      ],
      ciz(g, B, d, t) {
        duvar(B, 52, '#3a2228', 'nokta'); zeminKaro(B, 55, '#3a2a24', '#4a362c');
        // tuğla doku
        for (let y = 4; y < 50; y += 5) for (let x = (y % 10 ? 0 : 6); x < 74; x += 12) B.r(x, y, 11, 4, '#5a3028');
        // raf ve şişeler
        B.r(6, 16, 64, 2, '#2a1810'); B.r(6, 30, 64, 2, '#2a1810');
        const sise = ['#2f7a4a', '#c08a3a', '#e8e0d4', '#7a2a3a', '#3a5aa0'];
        for (let i = 0; i < 14; i++) { const c = sise[i % 5]; B.r(8 + i * 4.4, 8 + (i % 2), 3, 8 - (i % 2), c); B.p(9 + i * 4.4, 6 + (i % 2), c); B.r(8 + i * 4.4, 22, 3, 8, sise[(i + 2) % 5]); }
        // tezgâh
        B.kutu(2, 52, 74, 14, '#5a3220'); B.r(3, 52, 72, 3, '#8a5a34'); for (let i = 0; i < 4; i++) B.kutu(10 + i * 16, 68, 7, 4, '#2a1810');
        B.r(20, 49, 3, 4, '#e8e0d4'); B.r(44, 49, 3, 4, '#c08a3a');
        // neon
        const yan = Math.sin(t * 23 + Math.sin(t) * 9) < 0.9;
        g.font = '7px monospace'; B.r(82, 38, 44, 10, '#140a14'); if (yan) { B.r(84, 41, 40, 4, 'rgba(255,110,200,.25)'); }
        PX.yaz(g, 'MEYHANE', 89, 41, yan ? '#ff8fd0' : '#6a3a5a', true);
        // vitrin (hediyelik)
        B.kutu(82, 10, 24, 20, '#2a1818'); B.r(84, 12, 20, 16, '#4a2a3a'); B.r(87, 16, 6, 6, '#c9508f'); B.r(96, 18, 5, 4, '#d8b25a');
        // masa ve sandalyeler
        B.kutu(86, 72, 36, 8, '#6a3a24'); B.r(90, 80, 3, 8, '#4a2818'); B.r(115, 80, 3, 8, '#4a2818');
        B.r(96, 68, 3, 5, '#e8e0d4'); B.r(104, 69, 4, 4, '#c08a3a'); B.r(110, 70, 2, 3, '#e8e0d4');
        // sahne
        B.kutu(132, 52, 56, 10, '#3a2a2a'); B.r(133, 52, 54, 2, '#6a4a4a'); B.r(158, 34, 1, 18, '#8a8a90'); B.kutu(156, 30, 5, 5, '#2a2a30');
        B.kutu(176, 38, 10, 14, '#1a1a1e'); B.r(178, 41, 6, 6, '#3a3a40');
        // bilardo
        B.kutu(132, 78, 54, 24, '#4a2818'); B.r(135, 81, 48, 18, '#1e6a3a'); B.dither(135, 81, 48, 18, '#1e6a3a', '#247a44', 0.2);
        for (const [cx, cy] of [[135, 81], [182, 81], [135, 98], [182, 98], [158, 81], [158, 98]]) B.p(cx, cy, '#0a0a0a');
        B.p(150, 88, '#f2f2f2'); B.p(164, 90, '#d03030'); B.p(166, 88, '#f0c030'); B.p(168, 91, '#2050c0'); B.r(140, 92, 12, 1, '#c8a070');
        lamba(B, 159, 70, '#f0d090', t);
      },
      on(g, B, d, t) { if (!d.ece) return; B.kutu(2, 52, 74, 14, '#5a3220'); B.r(3, 52, 72, 3, '#8a5a34'); B.r(20, 49, 3, 4, '#e8e0d4'); B.r(44, 49, 3, 4, '#c08a3a'); },
      kisiler(d) { const L = []; if (d.ece) L.push({ id: 'ece', x: 34, y: 58, kare: 'on0' }); if (d.kaan) L.push({ id: 'kaan', x: 92, y: 86, kare: 'oturYan' }); if (d.sponsor) L.push({ id: 'sponsor', x: 116, y: 86, kare: 'oturYan', sol: true }); return L; },
      isiklar: (d) => [[159, 76, 30, '#f0d090', 0.45], [104, 43, 24, '#ff6ec8', 0.35], [40, 40, 40, '#ffb060', 0.3]],
      oyuncu: [70, 104],
    },
    destek: {
      ad: 'Destek Merkezi',
      nok: [
        { id: 'cember', ad: 'Sandalye çemberi', e: ['grup', 'gonullu'], x: 50, y: 58, w: 72, h: 44 },
        { id: 'terapi', ad: 'Terapi odası', e: ['terapi'], x: 4, y: 14, w: 26, h: 44 },
        { id: 'hekim', ad: 'Aile hekimi', e: ['hekim'], x: 36, y: 14, w: 26, h: 44 },
        { id: 'amatem', ad: 'AMATEM masası', e: ['amatem'], x: 140, y: 20, w: 48, h: 42 },
        { id: 'pano', ad: '115 YEDAM panosu', e: ['yedam'], x: 76, y: 8, w: 30, h: 26 },
        { id: 'minder', ad: 'Nefes minderleri', e: ['nefesatolye'], x: 130, y: 76, w: 58, h: 28 },
      ],
      ciz(g, B, d, t) {
        duvar(B, 56, '#cfe0da', 'cizgi'); zeminKaro(B, 59, '#a8b8b2', '#b4c4be');
        B.r(0, 50, W, 6, '#2f9a78');
        // kapılar
        for (const [x, ad, c] of [[6, 'TERAPİ', '#6a8ab0'], [38, 'HEKİM', '#c04848']]) { B.kutu(x, 18, 22, 38, '#e8ecee'); B.r(x + 3, 21, 16, 34, PX.kar('#8aa0a8', c, 0.2)); B.p(x + 16, 38, '#2a2a30'); PX.yaz(g, ad, x + 11 - ad.length * 2, 12, '#2a4a44', true); }
        B.r(44, 24, 6, 2, '#e04848'); B.r(46, 22, 2, 6, '#e04848');
        // pano
        B.kutu(76, 8, 30, 26, '#c8a878'); B.r(79, 11, 24, 20, '#f2ecd8'); PX.yaz(g, '115', 82, 13, '#2f9a78', true); B.r(80, 20, 22, 1, '#8a8a8a'); B.r(80, 23, 18, 1, '#8a8a8a'); B.r(80, 26, 20, 1, '#8a8a8a'); B.r(97, 12, 4, 4, '#f07acb');
        pencere(g, B, 112, 10, 22, 26, d, t);
        // AMATEM masası
        B.kutu(140, 40, 48, 10, '#e8ecee'); B.r(141, 40, 46, 2, '#2f9a78'); B.kutu(150, 30, 12, 10, '#3a3a44'); B.r(152, 32, 8, 6, '#6ac0a0'); B.r(170, 34, 10, 6, '#f2ecd8'); PX.yaz(g, 'AMATEM', 144, 22, '#2a4a44', true);
        // çay semaveri
        B.kutu(112, 44, 10, 12, '#c0c4c8'); B.r(115, 41, 4, 3, '#8a8a90'); buhar(B, 117, 40, t); B.r(124, 50, 4, 4, '#e8e0d4'); B.r(124, 50, 4, 1, '#c04a20');
        // sandalye çemberi
        const cx = 86, cy = 80;
        for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, x = cx + Math.cos(a) * 30, y = cy + Math.sin(a) * 15; B.kutu(x - 4, y - 4, 8, 7, i % 2 ? '#e05a4a' : '#3a7ac0'); B.r(x - 3, y + 3, 1, 3, '#2a2a30'); B.r(x + 2, y + 3, 1, 3, '#2a2a30'); }
        // minderler
        for (let i = 0; i < 4; i++) B.kutu(134 + i * 13, 86 + (i % 2) * 6, 11, 6, ['#8a6ac0', '#6ac0a0', '#e0a050', '#c06a8a'][i]);
        lamba(B, 68, 40, '#e8f8f0', t);
      },
      kisiler(d) { const L = []; if (d.sponsor) L.push({ id: 'sponsor', x: 116, y: 80, kare: 'oturYan', sol: true }); if (d.kaanAyik) L.push({ id: 'kaan', x: 56, y: 80, kare: 'oturYan' }); if (d.grup) { L.push({ id: 'g1', x: 72, y: 70, kare: 'oturOn' }); L.push({ id: 'g2', x: 100, y: 70, kare: 'oturOn' }); } return L; },
      isiklar: (d) => [[68, 46, 46, '#e8f8f0', 0.25]],
      oyuncu: [24, 104],
    },
    bakkal: {
      ad: 'Bakkal',
      nok: [
        { id: 'kasa', ad: 'Kasa ve Nuri amca', e: ['nuri', 'veresiye'], x: 120, y: 44, w: 66, h: 36 },
        { id: 'raflar', ad: 'Raflar', e: ['@raf'], x: 4, y: 10, w: 70, h: 54 },
        { id: 'dolap', ad: 'İçecek dolabı', e: ['bakkalyemek'], x: 80, y: 10, w: 28, h: 46 },
        { id: 'iddaa', ad: 'İddaa ve kazı kazan', e: ['iddaa', 'kazikazan'], x: 116, y: 8, w: 30, h: 30 },
      ],
      ciz(g, B, d, t) {
        duvar(B, 58, d.kapali ? '#d8d8dc' : '#e8dcc0', 'cizgi'); zeminKaro(B, 61, d.kapali ? '#c8c8cc' : '#8a7a68', d.kapali ? '#d4d4d8' : '#968672');
        const urun = ['#c0392b', '#f0c030', '#2f7a4a', '#3a5aa0', '#e8e0d4', '#d87a30', '#8a4a9a'];
        for (let rf = 0; rf < 4; rf++) { B.r(4, 22 + rf * 12, 70, 2, d.kapali ? '#9a9aa0' : '#6a4a32'); for (let i = 0; i < 13; i++) if (R(i * 7 + rf) > (d.kapali ? 0.05 : 0.15)) B.r(6 + i * 5.2, 14 + rf * 12, 4, 8 - Math.floor(R(i + rf * 3) * 3), urun[(i + rf * 2) % urun.length]); }
        // içecek dolabı
        B.kutu(80, 10, 28, 46, d.kapali ? '#f0f0f4' : '#c0392b'); B.r(83, 14, 22, 38, '#bfe6ff'); for (let i = 0; i < 9; i++) B.r(85 + (i % 3) * 7, 16 + Math.floor(i / 3) * 12, 4, 9, ['#e8e0d4', '#2f7a4a', '#f0c030'][i % 3]);
        if (!d.kapali) { // ekmek kasası
          B.kutu(84, 60, 22, 10, '#a06a3a'); for (let i = 0; i < 5; i++) B.r(86 + i * 4, 58, 3, 3, '#e8c070'); }
        // iddaa
        if (!d.kapali) { B.kutu(116, 8, 30, 22, '#1a6a3a'); PX.yaz(g, 'İDDAA', 119, 12, '#7ef0a0', true); B.r(119, 20, 24, 7, '#0a2a1a'); B.r(121, 22, 6, 3, '#f0c030'); B.r(129, 22, 12, 1, '#7ef0a0'); B.r(129, 24, 9, 1, '#7ef0a0'); B.kutu(150, 14, 14, 12, '#f0c030'); B.r(152, 16, 10, 8, '#c0392b'); }
        else { B.kutu(116, 8, 50, 16, '#ff8a20'); PX.yaz(g, 'İNDİRİM', 120, 12, '#ffffff', true); }
        // tezgâh
        B.kutu(118, 56, 70, 14, d.kapali ? '#b8b8c0' : '#7a5a3a'); B.r(119, 56, 68, 3, d.kapali ? '#d8d8e0' : '#a07a50');
        if (!d.kapali) { B.kutu(124, 48, 16, 9, '#3a3a40'); B.r(126, 50, 12, 4, '#7ef0a0'); B.r(146, 52, 12, 4, '#c0392b'); B.r(146, 52, 12, 1, '#e04a3a'); B.kutu(166, 50, 8, 7, '#e8e0d4'); buhar(B, 170, 48, t); }
        else { B.kutu(130, 48, 18, 9, '#2a2a34'); B.r(132, 50, 14, 5, '#3aa0e0'); }
        if (!d.kapali) { B.r(176, 20, 10, 2, '#5a3a24'); for (let i = 0; i < 4; i++) B.r(177 + i * 2.2, 12, 1, 8, '#8a6a4a'); }
        lamba(B, 96, 4, d.kapali ? '#e8f4ff' : '#ffe2a0', t);
      },
      kisiler(d) { return d.kapali ? [{ id: 'kasiyer', x: 156, y: 62, kare: 'on0' }] : [{ id: 'nuri', x: 156, y: 62, kare: 'on0' }]; },
      on(g, B, d, t) { B.kutu(118, 60, 70, 12, d.kapali ? '#b8b8c0' : '#7a5a3a'); B.r(119, 60, 68, 2, d.kapali ? '#d8d8e0' : '#a07a50'); if (!d.kapali) { B.kutu(124, 52, 16, 9, '#3a3a40'); B.r(126, 54, 12, 4, '#7ef0a0'); B.kutu(166, 54, 8, 7, '#e8e0d4'); buhar(B, 170, 52, t); } else { B.kutu(130, 52, 18, 9, '#2a2a34'); B.r(132, 54, 14, 5, '#3aa0e0'); } },
      isiklar: (d) => [[96, 10, 60, d.kapali ? '#e8f4ff' : '#ffe2a0', d.kapali ? 0.2 : 0.35]],
      oyuncu: [60, 104],
    },
  };
  const FIGUR = {
    g1: { ten: '#c9926e', sac: '#2a1b12', sacTip: 'kisa', ust: '#5a6a8a', alt: '#2a2f3d', ayak: '#1a1a20', aks: [], kambur: true, seed: 21 },
    g2: { ten: '#e8b796', sac: '#6e3c22', sacTip: 'uzun', ust: '#8a5a6a', alt: '#2a2f3d', ayak: '#1a1a20', aks: [], seed: 22 },
    kasiyer: { ten: '#e3b08c', sac: '#1a1010', sacTip: 'kisa', ust: '#ff8a20', alt: '#22222a', ayak: '#1a1a20', aks: ['telefon'], seed: 23 },
  };

  const IC = {
    var: (yer) => !!ODALAR[yer],
    ad: (yer) => ODALAR[yer].ad,
    noktalar: (yer) => ODALAR[yer].nok,
    // hangi nokta: oda koordinatı
    bul(yer, x, y) { const L = ODALAR[yer].nok; for (let i = L.length - 1; i >= 0; i--) { const n = L[i]; if (x >= n.x && x < n.x + n.w && y >= n.y && y < n.y + n.h) return n; } return null; },
    ciz(cv, yer, d, t, vurgu) {
      const O = ODALAR[yer]; if (!O) return;
      if (cv.width !== W) { cv.width = W; cv.height = H; }
      const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; const B = boya(g);
      g.clearRect(0, 0, W, H); O.ciz(g, B, d, t);
      // kişiler (y'ye göre)
      const kisi0 = O.kisiler(d).concat([{ id: 'sen', x: O.oyuncu[0], y: O.oyuncu[1], kare: 'arka0' }]);
      kisi0.sort((a, b) => a.y - b.y).forEach((k) => kisi(g, FIGUR[k.id] || (window.WORLD && window.WORLD.kiyafet(k.id)), k.x, k.y, k.kare, k.sol, t));
      if (O.on) O.on(g, B, d, t);
      // ışık: gece karartma + sıcak lambalar
      const gece = d.gece ? 0.42 : 0.06;
      g.fillStyle = `rgba(14,8,40,${gece})`; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'lighter';
      for (const [x, y, rad, renk, a] of O.isiklar(d)) { const c = PX.rgb ? PX.rgb(renk) : null; const rgb = c ? `rgb(${c[0]},${c[1]},${c[2]})` : 'rgb(255,220,150)'; isik(g, x, y, rad, rgb, a * (0.9 + 0.1 * Math.sin(t * 3 + x))); }
      g.globalCompositeOperation = 'source-over';
      // dokunulabilir noktalar
      for (const n of O.nok) {
        const uygun = d.uygun.has(n.id);
        if (!uygun && vurgu !== n.id) continue;
        const nab = 0.5 + 0.5 * Math.sin(t * 4 + n.x);
        g.fillStyle = vurgu === n.id ? 'rgba(255,211,106,.95)' : `rgba(201,176,255,${0.35 + 0.35 * nab})`;
        const k = 3, x0 = n.x, y0 = n.y, x1 = n.x + n.w - 1, y1 = n.y + n.h - 1;
        g.fillRect(x0, y0, k, 1); g.fillRect(x0, y0, 1, k); g.fillRect(x1 - k + 1, y0, k, 1); g.fillRect(x1, y0, 1, k);
        g.fillRect(x0, y1, k, 1); g.fillRect(x0, y1 - k + 1, 1, k); g.fillRect(x1 - k + 1, y1, k, 1); g.fillRect(x1, y1 - k + 1, 1, k);
        if (uygun && !n.e[0].startsWith('@')) { g.fillStyle = '#ffd36a'; g.fillRect(n.x + n.w - 5, n.y + 2, 3, 3); g.fillStyle = PX.OUT; g.fillRect(n.x + n.w - 4, n.y + 3, 1, 1); }
      }
    },
  };
  window.ADX_IC = IC;
})();
