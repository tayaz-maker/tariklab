/* ADDICTED — düellonun çizimi: gece denizi, ışığı avucunda tutan Ses, dalgalı arena. Mantık duello.js'te. */
(function () {
  'use strict';
  const PX = window.ADX_PIX, SH = window.ADX_SAHNE, DL = window.ADX_DUELLO;
  if (!SH || !DL) return;
  const { AW, AH } = DL, R = PX.R, kis = SH.kis, TAU = Math.PI * 2;
  const ak = SH.tuval(AW, AH), aq = ak.getContext('2d'), AB = SH.boya(aq), mk = SH.tuval(AW, AH), mq = mk.getContext('2d');
  let buyukFig = null; const figur = () => buyukFig || (buyukFig = SH.SesFig(178, 206));
  // yazı baloncukları: her söz bir kez çizilir
  const yaziOnb = new Map();
  function yaziSp(m, renk, golge) { const a = m + renk + (golge || ''); let c = yaziOnb.get(a); if (!c) { if (yaziOnb.size > 260) yaziOnb.clear(); c = SH.tuval(PX.yaziGenislik(m) + 3, 13); const q = c.getContext('2d'); if (golge) for (const [x, y] of [[0, 3], [2, 3], [1, 2], [1, 4], [2, 4]]) PX.yaz(q, m, x, y, golge); PX.yaz(q, m, 1, 3, renk); yaziOnb.set(a, c); } return c; }
  function satirla(m, n) { const L = []; let s = ''; for (const w of m.split(' ')) { if (s && s.length + 1 + w.length > n) { L.push(s); s = w; } else s = s ? s + ' ' + w : w; } if (s) L.push(s); return L; }
  function yaziOrta(g, m, cx, y, renk, golge, n) { const L = satirla(m, n || 19); L.forEach((s, i) => { const c = yaziSp(s, renk, golge || '#05020c'); g.drawImage(c, Math.round(cx - c.width / 2), Math.round(y - 3 + i * 11)); }); return L.length; }
  SH.yaziOrta = yaziOrta; SH.satirla = satirla;

  const YILDIZ = Array.from({ length: 70 }, (_, i) => [R(i * 3 + 1), R(i * 5 + 2), R(i * 7 + 3)]);
  // uzaktaki şehir: kubbe, minare, gökdelen
  function siluet(P, w, y, renk, isik) { P.g.drawImage(SH.doku(['silüet', w, renk, isik].join('|'), w, 28, (q) => siluetCiz(SH.boya(q), w, 26, renk, isik)), 0, Math.round(y) - 26); }
  function siluetCiz(P, w, y, renk, isik) {
    for (let x = 0, i = 0; x < w; i++) { const bw = 5 + Math.floor(R(i + 3) * 9), bh = 3 + Math.floor(R(i * 3 + 1) * 11) + (R(i * 9) > 0.86 ? 9 : 0); P.r(x, y - bh, bw, bh + 1, renk); for (let j = 2; j < bh; j += 3) for (let k = 1; k < bw - 1; k += 2) if (R(i * 31 + j * 7 + k) > 0.66) P.p(x + k, y - bh + j, isik); x += bw; }
    for (const [o, b] of [[0.17, 1], [0.79, 0.8]]) { const x = Math.round(w * o); for (let j = 0; j < 9 * b; j++) { const hw = Math.round(Math.sqrt(Math.max(0, 81 * b * b - (9 * b - j) ** 2)) * 1.05); P.r(x - hw, y - 13 + j, hw * 2 + 1, 1, renk); } P.r(x - 9, y - 6, 19, 7, renk); P.r(x, y - 16, 1, 4, renk); for (const d of [-13, 13]) { P.r(x + d, y - 21, 2, 22, renk); P.p(x + d, y - 22, renk); P.r(x + d - 1, y - 15, 4, 1, renk); } }
  }
  SH.siluet = siluet;
  const goge = (P, w, h, hy, ay) => { P.gec(0, 0, w, hy, '#06030f', '#2b1748'); P.dither(0, hy - 16, w, 16, '#4a2466', 0.24); };
  function gokDuragan(d, hy) { return SH.duragan('duelGok' + hy, d.w, d.h, (P, w, h) => { goge(P, w, h, hy); siluet(P, w, hy, '#0c0618', '#8a6a5a'); P.gec(0, hy, w, h - hy, '#160b2c', '#05020e'); }); }
  function deniz(P, w, y0, y1, t, guc, renk, kat, koyu) {
    const g = P.g;
    for (let k = 0; k < kat; k++) {
      const o = kat === 1 ? 0 : k / (kat - 1), y = y0 + (y1 - y0) * o * o, A = (0.7 + guc * 4.6) * (0.35 + o * 0.9), c = PX.kar(koyu || '#1c0f38', '#090416', o), tp = PX.kar(renk, '#2a1650', 0.42 + 0.3 * (1 - o)), hz = 0.55 + o * 0.7, fr = 0.052 - o * 0.022, yon = k % 2 ? 1 : -1, son = Math.ceil(y1 + 14), kop = guc > 0.45, TP = [], KP = [];
      // aynı yükseklikteki sütunlar tek dikdörtgende birleşir
      let bx = 0, bY = null; g.fillStyle = c;
      for (let x = 0; x <= w; x++) { const q = x < w ? Math.sin(x * fr + t * hz * yon + k * 2.1) + 0.5 * Math.sin(x * fr * 2.3 - t * hz * 1.4 + k) : 0, Y = x < w ? Math.round(y - q * A) : NaN; if (Y !== bY) { if (bY !== null) g.fillRect(bx, bY, x - bx, Math.max(1, son - bY)); bx = x; bY = Y; } if (x < w && (q > 0.35 || (x + k) % 3 === 0)) (q > 1.02 && kop ? KP : TP).push(x, Y); }
      for (const [L, r] of [[TP, tp], [KP, '#e9dcff']]) { g.fillStyle = r; for (let i = 0; i < L.length;) { let n = 1; while (L[i + n * 2] === L[i] + n && L[i + n * 2 + 1] === L[i + 1]) n++; g.fillRect(L[i], L[i + 1], n, 1); i += n * 2; } }
    }
  }
  SH.deniz = deniz;

  /* ---------- mermi görünüşleri ---------- */
  const TANE_CIZ = {
    alkol(P, q) { P.r(q.x - 1, q.y - 2, 2, 1, '#ffe2a8'); P.r(q.x - 2, q.y - 1, 4, 3, '#ffb347'); P.p(q.x - 1, q.y, '#fff2d0'); P.r(q.x - 1, q.y + 2, 2, 1, '#c87a20'); },
    esrar(P, q, t) { const r = Math.round(q.r); P.daire(q.x, q.y, r, '#4f7a3a'); P.daire(q.x - 1, q.y - 1, Math.max(1, r - 1), '#86b45a'); P.p(q.x - 1, q.y - r + 1, '#d6f0a8'); },
    bonzai(P, q, t) { P.daire(q.x, q.y, 2, Math.sin(t * 30 + q.x) > 0 ? '#c4f53a' : '#7a9a10'); for (let i = 0; i < 4; i++) P.p(q.x + Math.sin(t * 20 + i * 1.6) * 4, q.y + Math.cos(t * 23 + i * 1.6) * 4, '#eaff9a'); },
    kokain(P, q) { const s = Math.sign(q.vx); P.r(q.x - (s > 0 ? 9 : 0), q.y, 9, 1, '#8a96c8'); P.r(q.x - (s > 0 ? 5 : 0), q.y, 5, 1, '#dfe8ff'); P.r(q.x - 1, q.y - 1, 3, 3, '#ffffff'); },
    eroin(P, q, t) { P.daire(q.x, q.y, 4, '#4a1c0c'); P.daire(q.x, q.y, 2, '#a84a1c'); P.p(q.x - 1, q.y - 1, '#ffc890'); for (let i = 0; i < 6; i++) { const a = i * 1.05 - t * 2, L = 8 - ((t * 12 + i * 2) % 5); P.p(q.x + Math.cos(a) * L, q.y + Math.sin(a) * L, '#c86a34'); } },
    buz(P, q) { P.r(q.x - 1, q.y - 3, 2, 6, '#5fe3ff'); P.r(q.x - 3, q.y - 1, 6, 2, '#5fe3ff'); P.r(q.x - 1, q.y - 1, 2, 2, '#ffffff'); P.p(q.x + 2, q.y + 2, '#b8f4ff'); P.p(q.x - 3, q.y - 3, '#b8f4ff'); },
    ekstazi(P, q, t) { const b = Math.sin(t * 9) > 0 ? '#ff74d4' : '#ff9ae4'; P.r(q.x - 3, q.y - 2, 3, 2, b); P.r(q.x + 1, q.y - 2, 3, 2, b); P.r(q.x - 3, q.y, 7, 1, b); P.r(q.x - 2, q.y + 1, 5, 1, b); P.r(q.x - 1, q.y + 2, 3, 1, b); P.p(q.x, q.y + 3, b); P.p(q.x - 2, q.y - 2, '#fff'); },
    ketamin(P, q, t) { P.daire(q.x, q.y, 3, '#3a3f9a'); P.daire(q.x, q.y, 2, '#8a94ff'); P.daire(q.x, q.y, 1, '#12102a'); P.p(q.x + Math.cos(t * 6) * 5, q.y + Math.sin(t * 6) * 5, '#c8ccff'); },
    lirika(P, q, t) { P.r(q.x - 3, q.y - 1, 3, 3, '#ffdd55'); P.r(q.x, q.y - 1, 3, 3, '#f4f0e0'); P.r(q.x - 3, q.y - 2, 6, 1, '#7a5a10'); P.r(q.x - 3, q.y + 2, 6, 1, '#7a5a10'); P.p(q.x - 2, q.y - 1, '#fff6c0'); },
    bahis(P, q, t) { const y = Math.abs(Math.sin(t * 5 + q.t)) * 3; P.daire(q.x, q.y, 3, '#1c6a3c'); P.r(q.x - Math.round(y), q.y - 2, Math.round(y) * 2 + 1, 5, '#62f08e'); P.p(q.x, q.y, '#f4fff4'); },
    porno(P, q) { P.r(q.x - 3, q.y - 4, 7, 8, '#5a2444'); P.r(q.x - 3, q.y - 4, 7, 1, '#ff6f8f'); P.r(q.x - 1, q.y - 2, 1, 5, '#ffd6de'); P.r(q.x, q.y - 1, 1, 3, '#ffd6de'); P.p(q.x + 1, q.y, '#ffd6de'); },
  };
  const GOR = {
    damla(P, q) { P.r(q.x, q.y - 3, 1, 3, '#5a6ab4'); P.r(q.x - 0.5, q.y, 2, 2, '#b8c8ff'); },
    takip(P, q, t, h) { P.daire(q.x, q.y, 4, PX.gol(h, 0.6)); P.daire(q.x, q.y, 3, PX.gol(h, 0.25)); const a = Math.atan2(q.vy, q.vx); P.daire(q.x, q.y, 2, '#f4ecff'); P.r(q.x + Math.cos(a) * 1.6, q.y + Math.sin(a) * 1.6, 1, 1, '#12061e'); P.r(q.x + Math.cos(a) * 1.6 - 1, q.y + Math.sin(a) * 1.6, 1, 1, '#12061e'); if (q.omur < 0.8 && Math.sin(t * 24) > 0) P.daire(q.x, q.y, 3, '#12061e'); },
    para(P, q, t) { const w = Math.abs(Math.cos(t * 6 + q.x * 0.05)) * 3; P.daire(q.x, q.y, 3, '#7a5210'); P.r(q.x - Math.round(w), q.y - 3, Math.round(w) * 2 + 1, 7, '#ffd34a'); P.r(q.x - Math.round(w * 0.4), q.y - 2, 1, 4, '#fff4c0'); },
    kivilcim(P, q, t) { P.r(q.x - 1, q.y - 1, 3, 3, Math.sin(t * 40 + q.x) > 0 ? '#ffd34a' : '#ff8a3a'); P.p(q.x, q.y, '#fff8e0'); },
    mesaj(P, q) { P.r(q.x - 2, q.y - 1, 4, 3, '#4ade80'); P.p(q.x - 1, q.y, '#0c3a1c'); P.p(q.x + 1, q.y, '#0c3a1c'); },
    kirik(P, q, t, h) { const c = Math.cos(q.a), s = Math.sin(q.a); for (let i = -7; i <= 3; i++) P.r(q.x + c * i, q.y + s * i, i > 0 ? 1 : 2, i > -3 ? 2 : 1, i > -1 ? '#ffffff' : i > -4 ? '#cfe0ff' : '#6a78b8'); },
    konfeti(P, q, t) { P.r(q.x - 1, q.y - 1, Math.sin(t * 9 + q.x) > 0 ? 3 : 1, 2, ['#ff5d9a', '#ffd36a', '#5ad0ff', '#8affcf'][Math.abs(Math.round(q.vy * 7)) % 4]); },
    sahte(P, q, t) { const p = Math.sin(t * 3 + q.x * 0.1); P.daire(q.x, q.y, 4, '#7a3a24'); P.daire(q.x, q.y, 3, '#ff9a6a'); P.daire(q.x, q.y, 2, '#ffd8b0'); if (p > 0.2) { P.p(q.x - 1, q.y - 0, '#3a1010'); P.p(q.x + 1, q.y - 0, '#3a1010'); } },
  };

  /* ---------- parça efektleri ---------- */
  function sac(d, x, y, n, renkler, v, omur) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = v * (0.35 + Math.random() * 0.8); d.fx.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, o: (omur || 0.6) * (0.6 + Math.random() * 0.6), r: renkler[(Math.random() * renkler.length) | 0], g: 60 }); } }
  function olaylariIsle(d, D, hex) {
    for (const e of D.olay) {
      if (e.ad === 'vurus') { sac(d, e.x, e.y, 16, ['#ff3a5e', '#ff8a9a', '#fff0f0'], 62); SH.sars(6); SH.flas('#ff1f4a', 0.3, 0.2); d.gulT = 0.9; d.vurT = 0.5; }
      if (e.ad === 'nefes') { sac(d, e.x, e.y, 10, ['#8ff6ff', '#e6feff', '#5ad0ff'], 34); d.nefT = 0.5; }
      if (e.ad === 'cevap') { sac(d, e.x, e.y, 34, ['#ffe9a0', '#ffd34a', '#fff8e8'], 96, 0.9); SH.sars(4); SH.flas('#fff2c0', 0.4, 0.4); d.korkT = 1.3; d.cevT = 1.7; d.cevM = d.cevaplar[(d.cevN = (d.cevN || 0) + 1) % d.cevaplar.length]; }
      if (e.ad === 'kir') { const w = e.q.w || 6; for (let i = 0; i < Math.min(12, 3 + w / 4); i++) sac(d, e.x + (Math.random() - 0.5) * w, e.y + 3, 1, [hex, '#fff2c8', PX.gol(hex, 0.3)], 40, 0.7); }
      if (e.ad === 'kalkan') { sac(d, e.x, e.y, 14, ['#ffcf7a', '#ff9a4a', '#fff2d0'], 50); d.balT = 1.4; d.balM = 'HASAN ABİ'; d.balR = '#ffcf7a'; SH.sars(2); }
      if (e.ad === 'partner') { d.balT = 1.8; d.balM = 'DENİZ ELİNİ TUTTU'; d.balR = '#ff9ac8'; sac(d, e.x, e.y, 14, ['#ff9ac8', '#ffd0e4'], 36, 0.9); }
      if (e.ad === 'can') { d.balT = 1.4; d.balM = '+1 CAN'; d.balR = '#7af0b0'; sac(d, e.x, e.y, 12, ['#7af0b0', '#d8ffe8'], 40, 0.8); }
      if (e.ad === 'pat') sac(d, e.x, e.y, 5, ['#fff2d0', hex], 30, 0.4);
      if (e.ad === 'faz') { d.fazT = 1.5; d.fazM = D.sonsuz ? (e.n + 1) + '. DALGA' : e.n === D.fazlar.length - 1 ? 'SON DALGA' : 'İKİNCİ DALGA'; d.gulT = 1.4; SH.sars(5); }
      if (d.olayFn) d.olayFn(e, D);
    }
    D.olay.length = 0;
  }

  function arena(d, D, t, hex, gp) {
    const g = aq, P = AB, o = D.o, guc = D.guc; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.drawImage(SH.duragan('duelArena', AW, AH, (Q) => { Q.gec(0, 0, AW, AH, '#0b0620', '#170c34'); }), 0, 0);
    for (let k = 0; k < 5; k++) for (let x = 0; x < AW; x += 2) { const y = 12 + k * 16 + Math.sin(x * 0.06 + t * (0.7 + guc) + k) * (2 + guc * 5); P.p(x, y, k % 2 ? '#24154a' : '#1e1140'); }
    if (D.kapak) {
      const { c, a, uyari } = D.kapak, k1 = uyari && Math.sin(t * 26) > 0 ? '#c03a5a' : '#5a2a44';
      for (let x = 0; x < AW; x++) { const e = Math.sin((x / AW) * Math.PI) * 4 - 2, u = Math.round(c - a - 1 - e * 0.4), l = Math.round(c + a + 1 + e * 0.4); P.r(x, 0, 1, Math.max(0, u), '#1d0c1c'); P.r(x, u - 3, 1, 3, k1); P.p(x, u, '#e09ab0'); P.r(x, l, 1, AH - l, '#1d0c1c'); P.r(x, l + 1, 1, 3, k1); P.p(x, l, '#e09ab0'); if (x % 7 === 3) for (let j = 0; j < 5; j++) { P.p(x + Math.round((x - AW / 2) * 0.012 * j), u - 3 - j, '#07030c'); P.p(x + Math.round((x - AW / 2) * 0.012 * j), l + 4 + j, '#07030c'); } }
    }
    for (const q of D.M) {
      if (q.tip === 'nisan') { const v = q.t / q.bekle; if (v < 1) { const r = Math.round(q.r + (1 - v) * 9), c = Math.sin(t * (10 + v * 26)) > 0 ? '#ff3a5e' : '#8a1f3a'; for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU + t; if (i % 4 !== 3) P.p(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r, c); } P.r(q.x - 3, q.y, 7, 1, c); P.r(q.x, q.y - 3, 1, 7, c); } else { P.daire(q.x, q.y, Math.round(q.r), '#ff6a4a'); P.daire(q.x, q.y, Math.round(q.r * 0.72), '#ffd08a'); P.daire(q.x, q.y, Math.round(q.r * 0.4), '#fff8e8'); } }
      if (q.tip === 'catlak') { const v = 1 - q.omur / 0.68; for (let i = 0; i < 150 * Math.min(1, v * 2.2); i += 2) { const x = q.x + Math.cos(q.a) * i + Math.sin(i * 0.9) * 1.2, y = q.y + Math.sin(q.a) * i + Math.cos(i * 1.1) * 1.2; P.p(x, y, v > 0.6 && Math.sin(t * 40) > 0 ? '#ffffff' : '#7a86c8'); } }
      if (q.tip === 'balon') { const v = 1 - q.omur / 0.95, r = 4 + v * 3, w = Math.round(PX.yaziGenislik(q.metin) * 0.5 + 4), sl = v > 0.65 ? Math.round((Math.random() - 0.5) * 2) : 0; P.r(q.x - w + sl, q.y - r, w * 2, r * 2, v > 0.65 ? '#7af0a4' : '#2f9a5a'); P.r(q.x - w + 1 + sl, q.y - r + 1, w * 2 - 2, r * 2 - 2, v > 0.65 ? '#4ade80' : '#1f6a3e'); P.r(q.x - w + 2 + sl, q.y + r, 3, 2, '#2f9a5a'); PX.yaz(g, q.metin, Math.round(q.x - PX.yaziGenislik(q.metin) / 2 + sl), Math.round(q.y - 3), '#f0fff4'); }
    }
    if (D.iz) { for (const q of D.iz) { const yas = D.t - q.t; if (yas > 0.7) { const a = kis((yas - 0.7) / 0.35, 0, 1), s = yas > 2.4 ? 1 : 2; P.daire(q.x, q.y, s, a < 1 ? '#3a1a5a' : '#0c0418'); if (a >= 1) { P.p(q.x - s, q.y, hex); P.p(q.x + s, q.y - 1, PX.gol(hex, 0.4)); } } } const b = D.iz.find((q) => D.t - q.t < 1.12); if (b && D.t > 1.1) { P.daire(b.x, b.y, 3, '#05020a'); P.p(b.x - 1, b.y - 1, '#fff'); P.p(b.x + 1, b.y - 1, '#fff'); SH.parla(g, b.x, b.y, 10, hex, 0.4); } }
    // nefesler
    for (const q of D.N) { if (q.omur < 1.3 && Math.sin(t * 22) > 0.2) continue; const yy = q.y + Math.sin(t * 2.6 + q.x) * 1.2, r = 3 + (Math.sin(t * 3.2 + q.x) > 0 ? 1 : 0); SH.parla(g, q.x, yy, 13, '#6fe8ff', 0.6); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; P.p(q.x + Math.cos(a) * r, yy + Math.sin(a) * r, '#c8fbff'); } P.p(q.x - 1, yy - 1, '#ffffff'); P.p(q.x, yy, '#8ff6ff'); }
    // sözler ve parçacıklar
    const acik = PX.isk(hex, 0.42);
    for (const q of D.M) {
      if (q.tip === 'soz') { if (q.gor === 'bar') { P.kutu(q.x, q.y, q.w, q.h, '#cfe8f2', '#5a7a8c'); P.r(q.x + 4, q.y + 1, 1, q.h - 2, '#8fb4c4'); P.r(q.x + 8, q.y + 1, 1, q.h - 2, '#8fb4c4'); } else { const c = yaziSp(q.metin, q.gor === 'z' ? '#c8c0ff' : acik, '#1c0a30'); g.drawImage(c, Math.round(q.x) - 1, Math.round(q.y) - 3); } }
      else if (q.tip === 'tane') (GOR[q.gor] || TANE_CIZ[D.madde] || GOR.kivilcim)(P, q, t, hex);
      else if (q.tip === 'hediye') { const s = q.k ? Math.round((Math.random() - 0.5) * 2) : 0, w = Math.round(Math.sin(t * 4 + q.y) * 1); P.kutu(q.x - 4 + s, q.y - 3 + w, 9, 8, q.k && Math.sin(t * 40) > 0 ? '#ffffff' : '#ffc83a', '#7a4a10'); P.r(q.x + s, q.y - 3 + w, 1, 8, '#ff5d7a'); P.r(q.x - 4 + s, q.y + w, 9, 1, '#ff5d7a'); P.r(q.x - 2 + s, q.y - 5 + w, 2, 2, '#ff5d7a'); P.r(q.x + 1 + s, q.y - 5 + w, 2, 2, '#ff5d7a'); }
      else if (q.tip === 'halka') { const n = Math.max(20, Math.round(q.r * 3.4)), b = q.bos * (1 + 5 / Math.max(8, q.r)); for (let i = 0; i < n; i++) { const a = (i / n) * TAU, f = Math.abs(((a - q.aci + Math.PI * 7) % TAU) - Math.PI); if (f < b) continue; const x = q.x + Math.cos(a) * q.r, y = q.y + Math.sin(a) * q.r; P.r(x - 1, y - 1, 2, 2, f < b + 0.14 ? '#ffffff' : i % 5 < 3 ? acik : PX.gol(hex, 0.45)); } }
      else if (q.tip === 'duvar') for (let y = 0; y < AH; y++) if (Math.abs(y - q.g) > q.bos) { const x = q.x + Math.sin(y * 0.13 + q.f + q.t * 2) * 4; P.r(x - 2, y, 4, 1, y % 4 === 0 ? '#e8f0ff' : '#8fa4d8'); P.p(x - Math.sign(q.vx) * 4, y, '#3a4678'); }
    }
    // ışık (sen)
    const gor = o.ht <= 0 || Math.sin(t * 38) > -0.2, bb = 1 + D.nefes * 0.22 + (d.nefT > 0 ? d.nefT * 0.6 : 0);
    d.kuyruk = d.kuyruk || []; if (!d.kT || t - d.kT > 0.03) { d.kT = t; d.kuyruk.push([o.x, o.y]); if (d.kuyruk.length > 9) d.kuyruk.shift(); }
    d.kuyruk.forEach(([x, y], i) => { g.globalAlpha = (i / 9) * 0.4; P.r(x - 1, y - 1, 2, 2, '#ffd08a'); }); g.globalAlpha = 1;
    if (gor) { SH.parla(g, o.x, o.y, 22 * bb, '#ffb866', 0.62); SH.parla(g, o.x, o.y, 9 * bb, '#fff0c8', 0.85); const x = Math.round(o.x), y = Math.round(o.y); P.r(x - 1, y - 2, 3, 5, '#fff6dc'); P.r(x - 2, y - 1, 5, 3, '#fff6dc'); P.p(x, y - 3 - (Math.sin(t * 17) > 0 ? 1 : 0), '#ffd890'); P.r(x - 1, y - 1, 3, 3, '#ffffff'); }
    if (D.kalkan > 0) for (let i = 0; i < 3; i++) { const a = t * 2.6 + i * 2.094; P.r(o.x + Math.cos(a) * 9 - 1, o.y + Math.sin(a) * 9 - 1, 2, 2, '#ffcf7a'); P.p(o.x + Math.cos(a - 0.24) * 9, o.y + Math.sin(a - 0.24) * 9, '#a8642a'); }
    // karanlık: yalnızsan ya da sözler gizliyse
    const kr = D.karanlik ? [25, 0.985] : D.sis ? [36, 0.8] : null;
    if (kr) { mq.globalCompositeOperation = 'source-over'; mq.globalAlpha = 1; mq.clearRect(0, 0, AW, AH); mq.fillStyle = `rgba(4,1,12,${kr[1]})`; mq.fillRect(0, 0, AW, AH); mq.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 2; i++) mq.drawImage(SH.isik('#ffffff'), o.x - kr[0] * 1.5, o.y - kr[0] * 1.5, kr[0] * 3, kr[0] * 3); for (const q of D.N) mq.drawImage(SH.isik('#ffffff'), q.x - 9, q.y - 9, 18, 18); g.drawImage(mk, 0, 0); if (D.karanlik) for (const q of D.M) if (q.tip === 'soz' && Math.sin(t * 1.3 + q.w) > -0.4) { const x = q.x + q.w / 2, y = q.y + 3; P.p(x - 2, y, '#6a4aa0'); P.p(x + 2, y, '#6a4aa0'); } }
    if (D.halkaR >= 0) { const n = 90; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, w = Math.sin(i * 0.7 + t * 9) * 1.6; for (const [k, c] of [[0, '#fff8e0'], [-3, '#ffd34a'], [-6, '#a8701c']]) P.p(D.hx + Math.cos(a) * (D.halkaR + k + w), D.hy + Math.sin(a) * (D.halkaR + k + w), c); } SH.parla(g, D.hx, D.hy, D.halkaR + 12, '#ffd34a', 0.35); }
    for (const q of d.fx) { g.globalAlpha = kis(q.o * 3, 0, 1); P.r(q.x, q.y, q.o > 0.35 ? 2 : 1, q.o > 0.35 ? 2 : 1, q.r); } g.globalAlpha = 1;
    if (d.vurT > 0) { g.globalAlpha = d.vurT * 0.5; g.fillStyle = '#ff1f4a'; g.fillRect(0, 0, AW, 2); g.fillRect(0, AH - 2, AW, 2); g.fillRect(0, 0, 2, AH); g.fillRect(AW - 2, 0, 2, AH); g.globalAlpha = 1; }
  }
  const NOT_RENK = (c) => (c >= 1.2 ? '#7af0b0' : c >= 0.95 ? '#ffd36a' : '#ff7a94');

  SH.SAHNE.duello = {
    ac(d) { d.fx = []; d.gulT = d.korkT = d.vurT = d.nefT = d.cevT = d.balT = d.fazT = 0; d.erime = 0; d.w = 0; d.sonT = 0; d.girT = 0; },
    // yerleşim: arayüz parmağı arenaya çevirirken de kullanır
    yer(v) { const ust = Math.max(46, Math.min(v.alt - 20 - AH, v.dar ? Math.round(v.h * 0.53) : 999)); return { x: v.cx - AW / 2, y: ust }; },
    ciz(g, P, v, t, dt, d) {
      const D = d.D, w = v.w, h = v.h, yr = this.yer(v), ax = yr.x, ay = yr.y, hex = d.hex, hy = ay + 34; d.w = w; d.h = h;
      if (!D.bitti && d.basladi && !d.dur) { let kalan = Math.min(dt, 0.05); const gg = d.girdi ? d.girdi(D) : {}; while (kalan > 0) { const a = Math.min(kalan, 1 / 60); DL.adim(D, a, gg); kalan -= a; } }
      olaylariIsle(d, D, hex);
      for (const k of ['gulT', 'korkT', 'vurT', 'nefT', 'cevT', 'balT', 'fazT']) if (d[k] > 0) d[k] -= dt;
      d.fx = d.fx.filter((q) => { q.o -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.96; q.vy = q.vy * 0.96 + q.g * dt * 0.4; return q.o > 0; });
      if (D.bitti) d.sonT += dt; const iyi = D.bitti && !D.sonsuz && (d.atla ? 0.25 : DL.puan(D)) >= 0.42, son = kis(d.sonT / 1.2, 0, 1);
      d.gz = (d.gz == null ? 0.2 : d.gz) + (((D.bitti ? (iyi ? 0 : 0.75) : d.basladi ? D.guc : 0.25)) - (d.gz == null ? 0.2 : d.gz)) * Math.min(1, dt * 2.2);
      const guc = d.gz;
      g.drawImage(gokDuragan(d, hy), 0, 0);
      for (const [a, b, c] of YILDIZ) { if (Math.sin(t * (0.6 + c) + a * 40) > -0.3) P.p(a * w, b * hy * 0.8, c > 0.8 ? '#fff8e0' : '#6a5a9a'); }
      if (iyi) { g.globalAlpha = son * 0.85; for (let j = 0; j < 40; j++) { g.globalAlpha = son * 0.8 * (j / 40) ** 1.5; P.r(0, hy - 40 + j, w, 1, PX.kar('#7a3a78', '#ffb27a', j / 40)); } g.globalAlpha = 1; siluet(P, w, hy, '#1c0e2a', '#ffcf8a'); SH.parla(g, v.cx, hy, 90, '#ffc88a', 0.55 * son, 46); }
      // Ses: denizden yükselir, arenayı avuçlar
      const F = figur(), tab = ay + AH + 9, mx = kis((tab - 9) / 97, 0.7, 1.5), s = mx * (1 - Math.min(0.14, D.cevap * 0.03)) * (0.96 + guc * 0.05), kr = d.korkT > 0 ? Math.min(1, d.korkT) : 0;
      d.erime += ((iyi ? son * 1.25 : kr * 0.34) - d.erime) * Math.min(1, dt * 6);
      const basY = ay - 6, sx = v.cx + Math.sin(t * 0.6) * 2;
      SH.parla(g, sx, basY - 18, 92, hex, (0.32 + guc * 0.22) * (iyi ? 1 - son : 1)); SH.parla(g, sx, hy, w * 0.6, hex, 0.14 + guc * 0.1, 20);
      const el = iyi && son > 0.2 ? SH.POZ.yuksel : [[-(AW / 2 + 5) / s, (AH * 0.6 + 9) / s], [(AW / 2 + 5) / s, (AH * 0.6 + 9) / s], [7, 5]];
      const konus = d.basladi && !D.bitti ? 0.16 + 0.34 * Math.abs(Math.sin(t * 6.3) * Math.sin(t * 2.7)) : 0.12;
      const c = F.ciz({ t, renk: d.renk, olcek: s, eller: el, gul: d.gulT > 0, agiz: d.gulT > 0 ? 0.65 + 0.35 * Math.sin(t * 24) : kr > 0 ? 0.05 : konus, kirp: (t * 0.31) % 2.9 < 0.09 ? 1 : kr * 0.7, bak: [kis((D.o.x - AW / 2) / 40, -1, 1), 0.9], egil: Math.sin(t * 0.5) * 2 + kr * Math.sin(t * 30) * 2, kizgin: 0.2 + guc * 0.6 + kr, erime: d.erime, titre: kr * 1.4, basY: kr * 3 });
      deniz(P, w, hy, ay + AH * 0.7, t, guc * 0.6, hex, 3);
      g.drawImage(c, Math.round(sx - F.w / 2), Math.round(tab - F.h));
      if (d.sinav === 7 && !iyi) { const X = Math.round(sx - F.w / 2 + F.bas.x), Y = Math.round(tab - F.h + F.bas.y); for (let j = 0; j < 20; j++) { const hw = (j * 0.42) | 0; P.r(X - hw, Y - 34 + j, hw * 2 + 1, 1, ((j >> 1) % 3 === 0) ? '#ffd36a' : ((j >> 1) % 3 === 1) ? '#ff5d9a' : '#5ad0ff'); } P.daire(X, Y - 35, 2, '#fff2c8'); }
      deniz(P, w, ay + AH - 16, ay + AH + 3, t + 5, guc, hex, 2, '#150a2c');
      // arena
      arena(d, D, t, hex); const nb = 0.5 + 0.5 * Math.sin(t * (3 + guc * 7)), kc = D.bitti ? (iyi ? '#ffd890' : '#7a2440') : PX.kar(PX.gol(hex, 0.35), hex, nb);
      const by = Math.round(Math.sin(t * 1.3) * guc * 1.2); d.by = by;
      P.r(ax - 3, ay - 3 + by, AW + 6, AH + 6, PX.OUT); P.r(ax - 2, ay - 2 + by, AW + 4, AH + 4, kc); P.r(ax - 1, ay - 1 + by, AW + 2, AH + 2, '#0a0418'); g.drawImage(ak, ax, ay + by);
      if (D.bitti) { g.globalAlpha = son * (iyi ? 0.9 : 0.82); if (iyi) { P.r(ax, ay + by, AW, AH, '#2a1a4a'); SH.parla(g, v.cx, ay + AH * 0.55, 74 * son + 8, '#ffcf8a', 0.95 * son); } else P.r(ax, ay + by, AW, AH, '#05020c'); g.globalAlpha = 1; if (iyi) { const y = ay + AH * 0.5 + by; P.r(v.cx - 2, y - 3, 5, 7, '#fff6dc'); P.r(v.cx - 3, y - 1, 7, 3, '#fff6dc'); } }
      // parmaklar çerçeveye biner
      if (!iyi || son < 0.3) for (const yn of [-1, 1]) for (let i = 0; i < 4; i++) { const X = yn < 0 ? ax - 4 : ax + AW - 3, Y = Math.round(ay + AH * 0.36 + i * 5 + by + Math.sin(t * 2 + i) * 0.6 - kr * 3); P.r(X - 1, Y - 1, 9, 5, PX.gol(hex, 0.35)); P.r(X, Y, 7, 3, '#0f0620'); P.p(yn < 0 ? X + 6 : X, Y + 1, hex); }
      deniz(P, w, ay + AH + 5, h + 6, t + 9, guc * 0.8, hex, 4, '#170b30');
      if (d.hava === 'yagmur') for (let i = 0; i < 46; i++) { const x = (R(i) * w + t * 22) % w, y = (R(i + 60) * h + t * 170) % h; g.fillStyle = 'rgba(150,165,230,.4)'; g.fillRect(x | 0, y | 0, 1, 4); }
      // alt şerit: nefes, istek eğrisi, çarpan
      const HY = ay + AH + 6; P.r(ax - 3, HY - 1, AW + 6, 12, 'rgba(6,2,16,.78)');
      for (let i = 0; i < DL.NEFES; i++) { const X = ax + 4 + i * 9, dolu = i < D.nefes; P.daire(X, HY + 4, 3, dolu ? '#6fe8ff' : '#2a1c4a'); P.daire(X, HY + 4, 2, dolu ? '#e6feff' : '#120a26'); if (dolu) SH.parla(g, X, HY + 4, 8, '#6fe8ff', 0.5); }
      if (D.sonsuz) { const u = (D.t % DL.DALGA_SURE) / DL.DALGA_SURE, m = `${D.faz + 1}. DALGA`; for (let i = 0; i < 4; i++) { const X = ax + 33 + i * 6; P.r(X, HY + 3, 4, 5, i < D.can ? '#ffcf8a' : '#241640'); if (i < D.can) { P.r(X + 1, HY + 1 + (Math.sin(t * 9 + i) > 0 ? 1 : 0), 2, 3, '#fff2d0'); } } PX.yaz(g, m, ax + 60, HY + 2, '#c8b0f0', true); P.r(ax + 60, HY + 9, 30, 1, '#241640'); P.r(ax + 60, HY + 9, Math.round(30 * u), 1, hex); const s2 = String(D.skor); PX.yaz(g, s2, ax + AW - PX.yaziGenislik(s2) - 1, HY + 1, '#ffd36a'); }
      else { const X = ax + 32, W2 = 56, n = D.fazlar.length, u = kis(D.t / D.sure, 0, 1); for (let i = 0; i <= W2; i++) { const f = i / W2, q = (f * n) % 1, y = Math.sin(Math.PI * kis(0.08 + (f === 1 ? 1 : q) * 0.88, 0, 1)) * 7, gec = f <= u; P.r(X + i, HY + 9 - y, 1, Math.max(1, y), gec ? PX.gol(hex, 0.2) : '#241640'); P.p(X + i, HY + 9 - y, gec ? '#fff2e0' : '#5a4488'); } const y = Math.sin(Math.PI * kis(0.08 + ((u * n) % 1) * 0.88, 0, 1)) * 7; P.r(X + u * W2 - 1, HY + 7 - y, 3, 3, '#ffffff'); }
      if (d.basladi && !D.sonsuz) { const m = d.atla ? 0.8 : DL.carpan(D), s2 = 'X' + m.toFixed(2); PX.yaz(g, s2, ax + AW - PX.yaziGenislik(s2) - 1, HY + 1, NOT_RENK(m)); }
      // sözlü katman
      const mt = ay + by;
      if (d.fazT > 0) { P.r(ax, mt + 30, AW, 21, 'rgba(8,2,20,.85)'); yaziOrta(g, d.fazM, v.cx, mt + 37, '#ffffff', '#5a1a4a'); }
      if (d.cevT > 0) { const n = Math.min(34, Math.floor((w - 10) / 6)), L = satirla(d.cevM, n); g.globalAlpha = Math.min(0.55, d.cevT); P.r(0, mt - 21 - L.length * 11, w, L.length * 11 + 3, '#0a0414'); g.globalAlpha = Math.min(1, d.cevT * 1.6); yaziOrta(g, d.cevM, v.cx, mt - 18 - L.length * 11, '#ffe9a0', '#4a2a08', n); g.globalAlpha = 1; } // cevap Ses'in yüzüne çarpar, arena boş kalır
      if (d.balT > 0) { g.globalAlpha = Math.min(1, d.balT * 2); yaziOrta(g, d.balM, v.cx, mt - 13, d.balR); g.globalAlpha = 1; }
      if (!d.basladi) { g.globalAlpha = 0.62; P.r(ax, mt, AW, AH, '#07031a'); g.globalAlpha = 1; const L = d.yardim || []; L.forEach((s2, i) => { if (t > 0.25 + i * 0.35) yaziOrta(g, s2, v.cx, mt + 10 + i * 14, ['#ffcf8a', '#d8c4ff', '#8ff6ff'][i % 3]); }); if (Math.sin(t * 5) > -0.45) yaziOrta(g, d.baslaYazi, v.cx, mt + AH - 15, '#ffffff'); }
    },
  };
})();
