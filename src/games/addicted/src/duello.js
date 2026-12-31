/* ADDICTED — düello: "Diren" anı. Karanlık bir denizde küçük bir ışıksın; Ses'in sözlerinden kaç, nefes topla,
   üç nefes bir cevap eder. İstek dalgası yükselir, tepe yapar ve kendiliğinden geçer.
   Bu dosyanın ilk yarısı saf mantıktır (node'da da çalışır, araclar/duello.js dengeyi ölçer); çizim duello-ciz.js'te. */
(function () {
  'use strict';
  const kis = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
  const AW = 122, AH = 82, OR = 1.9, NEFES = 3;
  const zar = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const gen = (m) => { let w = 0; for (const c of m) w += c === ' ' ? 4 : 6; return w - 1; };
  const buyuk = (s) => String(s).toLocaleUpperCase('tr-TR').replace(/[^A-ZÇĞİÖŞÜ0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  // belirli aralıkla ateşler
  function her(D, ad, sure, dt) { const z = D.z; if (z[ad] == null) z[ad] = sure * 0.35; z[ad] -= dt; if (z[ad] <= 0) { z[ad] += sure; return true; } return false; }
  const kelime = (D) => { const m = D.kel[D.ki % D.kel.length]; D.ki++; return m; };
  const soz = (D, metin, x, y, vx, vy, ek) => { const q = Object.assign({ tip: 'soz', metin, w: gen(metin), h: 7, x, y, vx, vy, omur: 14, t: 0 }, ek); D.M.push(q); return q; };
  const tane = (D, x, y, vx, vy, r, ek) => { const q = Object.assign({ tip: 'tane', x, y, vx, vy, r, omur: 9, t: 0 }, ek); D.M.push(q); return q; };
  const kenar = (D) => { const k = (D.r() * 4) | 0; return k === 0 ? [D.r() * AW, -5] : k === 1 ? [D.r() * AW, AH + 5] : k === 2 ? [-5, D.r() * AH] : [AW + 5, D.r() * AH]; };
  const patla = (D, x, y, n, v, r, ek) => { const a0 = D.r() * TAU; for (let i = 0; i < n; i++) { const a = a0 + (i / n) * TAU; tane(D, x, y, Math.cos(a) * v, Math.sin(a) * v, r, Object.assign({ omur: 2.4 }, ek)); } };
  const yatay = (D, v, y0) => { const m = kelime(D), sol = D.r() < 0.5, w = gen(m); return soz(D, m, sol ? -w - 1 : AW + 1, y0 == null ? 3 + D.r() * (AH - 13) : y0, sol ? v : -v, 0); };

  /* ---------- bahanelerin saldırı desenleri: her biri kendi mantığıyla gelir ---------- */
  const DESEN = {
    // "Sadece bu akşam": sözler yağar, ara sıra tek boşluklu bir satır iner
    sadece(D, dt, y) {
      if (her(D, 'a', 0.86 / y, dt)) { const m = kelime(D); soz(D, m, D.r() * (AW - gen(m)), -8, 0, (25 + D.r() * 11) * y); }
      if (her(D, 'b', 5.6 / y, dt)) { const b = 10 + D.r() * (AW - 50), t = D.duz + ' ' + D.duz; for (let i = 0, x = 0; x < AW - 4; i++, x += 6) { const c = t[i % t.length]; if (c !== ' ' && (x + 5 < b || x > b + 30)) soz(D, c, x, -8, 0, 24 * y, { satir: 1 }); } }
    },
    // "Hak ettin": altın paketler peşinden gelir, yaklaşınca patlar
    hakettin(D, dt, y) {
      if (her(D, 'a', 1.35 / y, dt)) D.M.push({ tip: 'hediye', x: 8 + D.r() * (AW - 16), y: -6, vx: 0, vy: 21 * y, r: 4, omur: 2.5, t: 0 });
      if (her(D, 'b', 2.3 / y, dt)) yatay(D, 29 * y);
    },
    // "Berbat bir gündü": rüzgâr yön değiştirir, sağanağın içinde dar bir koridor kalır
    berbat(D, dt, y) {
      const z = D.z; if (z.yon == null) z.yon = D.r() < 0.5 ? -1 : 1; if (her(D, 'don', 3.6, dt)) z.yon *= -1;
      const k = AW / 2 + Math.sin(D.t * 0.8 + D.tohumF) * 40;
      if (her(D, 'a', 0.17 / y, dt)) { const x = D.r() * (AW + 40) - 20, vx = z.yon * 22, vy = 50 * y; if (Math.abs(x + (vx * AH * 0.5) / vy - k) > 11) tane(D, x, -4, vx, vy, 1.5, { gor: 'damla' }); }
      if (her(D, 'b', 1.9 / y, dt)) { const m = kelime(D); soz(D, m, z.yon > 0 ? -gen(m) : AW, 4 + D.r() * (AH - 15), z.yon * 40 * y, 0); }
    },
    // "Kontrol bende": sen dönünce o da döner
    kontrol(D, dt, y) {
      if (her(D, 'a', 1.45 / y, dt) && D.M.filter((q) => q.gor === 'takip').length < 5) { const [x, q] = kenar(D); tane(D, x, q, 0, 0, 3.1, { gor: 'takip', tak: 37 * y, omur: 4.6 }); }
      if (her(D, 'b', 2.6 / y, dt)) yatay(D, 27 * y);
    },
    // "Kimse seni anlamaz": çember daralır, tek çıkış
    anlamaz(D, dt, y) {
      if (her(D, 'a', 2.05 / y, dt)) { const x = kis(D.o.x + (D.r() - 0.5) * 22, 24, AW - 24), q = kis(D.o.y + (D.r() - 0.5) * 16, 20, AH - 20); D.M.push({ tip: 'halka', x, y: q, r: 62, dr: -21 * y, aci: D.r() * TAU, don: (D.r() < 0.5 ? -1 : 1) * 0.35, bos: 0.62, omur: 9, t: 0 }); }
    },
    // "Cuma": herkes dışarıda, şeritler iki yönlü akar
    cuma(D, dt, y) {
      const z = D.z; if (!z.s) z.s = Array.from({ length: 6 }, (_, i) => ({ yon: i % 2 ? 1 : -1, hiz: 25 + D.r() * 20, t: D.r() * 1.2, y: i * 16 - 8 }));
      for (const s of z.s) { s.y += 6.5 * y * dt; if (s.y > AH + 4) { s.y -= 96; s.t = 0.2; s.hiz = 25 + D.r() * 20; } s.t -= dt; if (s.t <= 0) { const m = kelime(D), w = gen(m), v = s.hiz * y; soz(D, m, s.yon > 0 ? -w : AW, s.y, s.yon * v, 6.5 * y, { serit: 1 }); s.t = (w + 34 + D.r() * 30) / v; } }
    },
    // "Paran da var": bozukluklar duvardan duvara seker
    paran(D, dt, y) {
      if (her(D, 'a', 1.3 / y, dt) && D.M.filter((q) => q.sek).length < 6) { const s = D.r() < 0.5; tane(D, s ? 2 : AW - 2, 6 + D.r() * 20, (s ? 1 : -1) * (26 + D.r() * 20) * y, 0, 3.2, { gor: 'para', sek: 1, yer: 95, omur: 6.4 }); }
      if (her(D, 'b', 2.5 / y, dt)) yatay(D, 30 * y);
    },
    // "Zaten mahvoldun": önce çatlak görünür, sonra kırık gelir
    mahvoldun(D, dt, y) {
      if (her(D, 'a', 0.74 / y, dt)) { const [x, q] = kenar(D), a = Math.atan2(D.o.y + (D.r() - 0.5) * 24 - q, D.o.x + (D.r() - 0.5) * 24 - x); D.M.push({ tip: 'catlak', x, y: q, a, omur: 0.68, t: 0, v: 135 * y }); }
      if (her(D, 'b', 2.8 / y, dt)) { const m = kelime(D); soz(D, m, D.r() * (AW - gen(m)), -8, 0, 24 * y); }
    },
    // "Yoksa uyuyamazsın": göz kapakları iner
    uyku(D, dt, y, dal) {
      const z = D.z; z.kt = (z.kt || 0) + dt; const kirp = z.kt % 4.2, dar = kirp > 3.2 && kirp < 3.95 ? 1 : 0;
      z.d = (z.d || 0) + (dar - (z.d || 0)) * Math.min(1, dt * 7);
      D.kapak = { c: AH / 2 + Math.sin(D.t * 0.95 + D.tohumF) * 17, a: (27 - 9 * dal * Math.min(1.1, y)) * (1 - 0.42 * z.d), uyari: kirp > 2.6 && kirp < 3.2 };
      if (her(D, 'a', 1.0 / y, dt)) soz(D, 'Z', AW, D.kapak.c + (D.r() - 0.5) * D.kapak.a * 1.6 - 3, -27 * y, 0, { gor: 'z' });
      if (her(D, 'b', 3.1 / y, dt)) { const m = kelime(D); soz(D, m, AW, D.kapak.c + (D.r() < 0.5 ? -1 : 1) * D.kapak.a * 0.55 - 3, -24 * y, 0); }
    },
    // "Kaan bekliyor": mesaj balonları yanında belirir ve saçılır
    kaan(D, dt, y) {
      if (her(D, 'a', 1.05 / y, dt)) { const a = D.r() * TAU, u = 14 + D.r() * 24; D.M.push({ tip: 'balon', x: kis(D.o.x + Math.cos(a) * u, 9, AW - 9), y: kis(D.o.y + Math.sin(a) * u, 8, AH - 8), omur: 0.95, t: 0, v: 33 * y, metin: ['GEL', 'HADİ', 'NERDESİN', 'KANKA', '?'][(D.r() * 5) | 0] }); }
      if (her(D, 'b', 3.0 / y, dt)) yatay(D, 28 * y);
    },
    // "Kimse bilmeyecek": sözler karanlıkta, ancak ışığın değince görünür
    kimse(D, dt, y) {
      D.karanlik = 1;
      if (her(D, 'a', 0.92 / y, dt)) { const m = kelime(D), [x, q] = kenar(D), w = gen(m), hx = D.o.x + (D.r() - 0.5) * 40 - w / 2, hy = D.o.y + (D.r() - 0.5) * 30 - 3, X = x < 0 ? -w : x > AW ? AW : x - w / 2, Y = q < 0 ? -8 : q > AH ? AH + 1 : q, L = Math.hypot(hx - X, hy - Y) || 1; soz(D, m, X, Y, ((hx - X) / L) * 25 * y, ((hy - Y) / L) * 25 * y); }
    },
    // "Hedefi tutturdun, kutla": nişan alır
    hedef(D, dt, y) {
      if (her(D, 'a', 0.86 / y, dt)) D.M.push({ tip: 'nisan', x: kis(D.o.x + D.o.vx * 0.32, 5, AW - 5), y: kis(D.o.y + D.o.vy * 0.32, 5, AH - 5), r: 11.5, omur: 1.02, t: 0, bekle: 0.76 });
      if (her(D, 'b', 2.7 / y, dt)) yatay(D, 28 * y);
    },
    // "Artık bir şey hissetmiyorsun": zemin kayar, dalgalı duvarlar geçer
    hissetme(D, dt, y) {
      D.kaygan = 1; const z = D.z;
      if (her(D, 'a', 2.25 / y, dt)) { z.n = (z.n || 0) + 1; if (z.n % 3 === 1) z.yon = z.yon === 1 ? -1 : 1; z.g = kis((z.g == null ? AH / 2 : z.g) + (D.r() - 0.5) * 48, 18, AH - 18); D.M.push({ tip: 'duvar', x: z.yon > 0 ? -4 : AW + 4, vx: z.yon * 31 * y, g: z.g, bos: 15, f: D.r() * 6, omur: 9, t: 0 }); }
    },
    /* sınav geceleri */
    ayna(D, dt, y) { // 14. gece: kendi izin peşinde
      const z = D.z; if (!D.iz) D.iz = []; z.i = (z.i || 0) + dt; if (z.i > 0.09) { z.i = 0; D.iz.push({ x: D.o.x, y: D.o.y, t: D.t }); while (D.iz.length && D.t - D.iz[0].t > 2.7) D.iz.shift(); }
      for (const q of D.iz) if (D.t - q.t > 1.05 && Math.hypot(q.x - D.o.x, q.y - D.o.y) < OR + 1.9) vur(D);
      if (her(D, 'b', 2.1 / y, dt)) yatay(D, 27 * y);
    },
    dost(D, dt, y) { // 21. gece: nefese benzeyen sıcak ışıklar
      if (her(D, 'a', 0.95 / y, dt) && D.M.filter((q) => q.gor === 'sahte').length < 8) { const [x, q] = kenar(D); tane(D, x, q, 0, 0, 3.2, { gor: 'sahte', tak: 17 * y, omur: 7 }); }
      if (her(D, 'b', 2.7 / y, dt)) yatay(D, 22 * y);
    },
    konfeti(D, dt, y) { // 7. gece: kutlama
      if (her(D, 'a', 0.21 / y, dt)) { const x = D.r() * AW, k = AW / 2 + Math.sin(D.t * 0.9) * 42; if (Math.abs(x - k) > 11) tane(D, x, -4, Math.sin(D.t * 3 + x) * 8, (30 + D.r() * 12) * y, 1.5, { gor: 'konfeti' }); }
      if (her(D, 'b', 2.6 / y, dt)) D.M.push({ tip: 'hediye', x: 8 + D.r() * (AW - 16), y: -6, vx: 0, vy: 21 * y, r: 4, omur: 2.5, t: 0 });
    },
  };
  // desenlerin birbirine denkliği (araclar/duello.js ile ölçülür)
  const DENK = { sadece: 0.86, hakettin: 1.16, berbat: 1.58, kontrol: 1.42, anlamaz: 1.2, cuma: 1.1, paran: 1.5, mahvoldun: 1.02, uyku: 0.88, kaan: 1.36, kimse: 1.24, hedef: 1.0, hissetme: 1.2, ayna: 1.3, dost: 1.3, konfeti: 1.3 };
  const FAZLAR = { 7: ['hakettin', 'sadece', 'konfeti'], 14: ['kontrol', 'ayna', 'anlamaz'], 21: ['kimse', 'dost', 'uyku'] };

  /* ---------- maddenin kendi izi: seyrek ama hareketi tanıdık ---------- */
  const TANE = {
    alkol(D, y) { tane(D, 6 + D.r() * (AW - 12), -4, (D.r() - 0.5) * 8, 14 * y, 2, { yer: 34 }); },
    esrar(D, y) { tane(D, 6 + D.r() * (AW - 12), AH + 4, 0, -17 * y, 2.2, { buyu: 0.55, sal: 10 }); },
    bonzai(D, y) { const [x, q] = kenar(D); tane(D, x, q, 0, 0, 2.1, { rast: 40 * y, omur: 5 }); },
    kokain(D, y) { const s = D.o.x > AW / 2; tane(D, s ? -3 : AW + 3, 5 + D.r() * (AH - 10), (s ? 1 : -1) * 78 * y, 0, 1.6); },
    eroin(D, y) { tane(D, 8 + D.r() * (AW - 16), -5, 0, 13 * y, 3.4, { cek: 13 }); },
    buz(D, y) { const s = D.o.x > AW / 2; tane(D, s ? -3 : AW + 3, 8 + D.r() * (AH - 16), (s ? 1 : -1) * 46 * y, 30 * y, 1.8, { zik: 0.34 }); },
    ekstazi(D, y) { const s = D.r() < 0.5; tane(D, s ? -4 : AW + 4, 14 + D.r() * (AH - 28), (s ? 1 : -1) * 31 * y, 0, 2.4, { dal: 15 }); },
    ketamin(D, y) { const a = D.r() * TAU, x = AW / 2, q = AH / 2; tane(D, x + Math.cos(a) * 70, q + Math.sin(a) * 55, 0, 0, 2.3, { sar: a, sr: 1, sv: 1.0 * y, omur: 6 }); },
    xanax(D, y) { soz(D, 'HH', 6 + D.r() * (AW - 24), -5, 0, 18 * y, { gor: 'bar', w: 13, h: 5 }); },
    lirika(D, y) { const s = D.r() < 0.5, q = 8 + D.r() * (AH - 32); for (const e of [0, 15]) tane(D, s ? -4 : AW + 4, q + e, (s ? 1 : -1) * 33 * y, 0, 2.1); },
    bahis(D, y) { const s = D.r() < 0.5; tane(D, s ? 2 : AW - 2, 8, (s ? 1 : -1) * 30 * y, 0, 2.8, { sek: 1, yer: 80, omur: 5 }); },
    porno(D, y) { const s = 8 + D.r() * (AW - 32); for (const e of [0, 15]) tane(D, s + e, AH + 4 + e * 0.6, 0, -27 * y, 2.4); }, // bitmeyen liste: aşağıdan yukarı, ikişer ikişer
  };

  /* ---------- kurulum ve adım ---------- */
  const DALGA_SURE = 9.5; // sonsuz gecede bir dalganın süresi
  function sozKur(D, metin) {
    D.duz = buyuk(metin || 'SADECE BU AKŞAM') || 'GEL'; D.kel = []; D.ki = 0;
    for (const w of D.duz.split(' ')) { const s = D.kel[D.kel.length - 1]; if (s && s.length + w.length < 9 && (s.length < 3 || w.length < 3)) D.kel[D.kel.length - 1] = s + ' ' + w; else D.kel.push(w.slice(0, 13)); }
  }
  // sonsuz: [{id, soz}, ...] verilirse dalgalar bitmez, can tükenince biter
  function kur(o) {
    o = o || {}; const halt = o.halt || {}, dost = o.dost || {}, tohum = o.tohum || 1 + Math.floor(Math.random() * 2e9), r = zar(tohum);
    const fz = FAZLAR[o.sinav] || [DESEN[o.bahane] ? o.bahane : 'sadece'], nt = Object.assign({ beden: 3, zihin: 3, irade: 3 }, o.nit);
    const D = {
      AW, AH, r, tohum, tohumF: (tohum % 628) / 100, t: 0, sure: o.sure || (fz.length > 1 ? 21 : 12), fazlar: fz.slice(), faz: 0, ara: 0, z: {}, M: [], N: [], olay: [], iz: null, kapak: null, karanlik: 0, kaygan: 0, kel: [], ki: 0, duz: '',
      yog: (0.88 + 0.6 * kis((o.zor == null ? 50 : o.zor) / 100, 0, 1)) * (0.8 + 0.2 * kis((o.gun == null ? 9 : o.gun) / 7, 0, 1)), halt, dost, sis: halt.yalniz ? 40 : 0, madde: o.madde, cevapVar: o.cevapVar || 0, sakin: !!o.sakin,
      o: { x: AW / 2, y: AH * 0.62, vx: 0, vy: 0, ht: 0.8 }, hizK: 1 + 0.018 * (nt.beden - 3), nefK: 1 - 0.022 * (nt.zihin - 3), korK: 0.05 * (nt.irade - 3),
      sonsuz: o.sonsuz || null, can: 4, sira: null, skor: 0, nefes: dost.grup ? 1 : 0, toplam: 0, cevap: 0, vurus: 0, kalkan: dost.sponsor ? 1 : 0, kalkanT: 0, sarildi: 0, halkaR: -1, hx: 0, hy: 0, guc: 0, nt: 1.1, bitti: false,
    };
    sozKur(D, o.soz); if (D.sonsuz) { D.sure = 1e9; D.sozler = [o.soz]; } return D;
  }
  function vur(D) {
    const o = D.o; if (o.ht > 0 || D.halkaR >= 0) return false;
    if (D.kalkan > 0) { D.kalkan--; D.kalkanT = 6.5; o.ht = 0.9; D.olay.push({ ad: 'kalkan', x: o.x, y: o.y }); return false; }
    D.vurus++; o.ht = 1.05 + D.korK; if (D.sonsuz && --D.can <= 0) { D.bitti = true; D.M.length = 0; D.N.length = 0; D.olay.push({ ad: 'bitti' }); return true; } D.olay.push({ ad: 'vurus', x: o.x, y: o.y });
    if (D.dost.partner && !D.sarildi && D.vurus >= 2) { D.sarildi = 1; D.vurus--; D.olay.push({ ad: 'partner', x: o.x, y: o.y }); }
    return true;
  }
  const hedefNefes = (D) => Math.max(2, D.sure / 2.6);
  const puan = (D) => 0.66 * kis(1 - (2.0 / D.sure) * D.vurus, 0, 1) + 0.34 * Math.min(1, D.toplam / hedefNefes(D));
  const carpan = (D) => Math.round((0.6 + 0.8 * puan(D)) * 100) / 100;

  // g: {x,y} yön (-1..1) ve/ya da {hx,hy} gidilecek nokta
  function adim(D, dt, g) {
    if (D.bitti) return; g = g || {};
    const o = D.o, V = 74 * D.hizK * (D.halt.yorgun ? 0.76 : 1);
    let ix = 0, iy = 0;
    if (g.x || g.y) { const L = Math.max(1, Math.hypot(g.x || 0, g.y || 0)); ix = ((g.x || 0) / L) * V; iy = ((g.y || 0) / L) * V; }
    else if (g.hx != null) { const dx = g.hx - o.x, dy = g.hy - o.y, L = Math.hypot(dx, dy), v = Math.min(V * 1.85, L * 15); if (L > 0.05) { ix = (dx / L) * v; iy = (dy / L) * v; } }
    const tut = D.kaygan ? 1 - Math.exp(-dt * 3.4) : 1 - Math.exp(-dt * 26);
    o.vx += (ix - o.vx) * tut; o.vy += (iy - o.vy) * tut;
    o.x = kis(o.x + o.vx * dt, 3, AW - 3); o.y = kis(o.y + o.vy * dt, 3, AH - 3);
    if (o.x <= 3 || o.x >= AW - 3) o.vx = 0; if (o.y <= 3 || o.y >= AH - 3) o.vy = 0;
    if (o.ht > 0) o.ht -= dt;
    if (D.ara > 0) { D.ara -= dt; return; }
    D.t += dt; if (D.sonsuz) { const w = Math.floor(D.t / DALGA_SURE); while (D.fazlar.length <= w) { if (!D.sira || !D.sira.length) { D.sira = D.sonsuz.slice(); for (let i = D.sira.length - 1; i > 0; i--) { const j = Math.floor(D.r() * (i + 1)); [D.sira[i], D.sira[j]] = [D.sira[j], D.sira[i]]; } } const b = D.sira.pop(); D.fazlar.push(b.id); (D.sozler = D.sozler || [null]).push(b.soz); } }
    const u = kis(D.t / D.sure, 0, 1), n = D.fazlar.length, f = D.sonsuz ? Math.floor(D.t / DALGA_SURE) : Math.min(n - 1, Math.floor(u * n));
    if (f !== D.faz) { D.faz = f; D.M.length = 0; D.z = {}; D.iz = null; D.kapak = null; D.karanlik = 0; D.kaygan = 0; D.ara = 1.15; o.ht = Math.max(o.ht, 1.6); if (D.sonsuz) sozKur(D, D.sozler[f]); D.olay.push({ ad: 'faz', n: f }); return; }
    const yu = D.sonsuz ? (D.t % DALGA_SURE) / DALGA_SURE : u * n - f, dal = Math.sin(Math.PI * kis(0.08 + yu * 0.88, 0, 1)); D.guc = dal;
    const y = D.yog * (0.74 + 0.36 * dal) * (D.halt.ofke ? 1.17 : 1) * (D.sakin ? 0.72 : 1) * (1 + (D.sonsuz ? 0.075 : 0.05) * f);
    if (D.t < D.sure - 0.5) { DESEN[D.fazlar[f]](D, dt, y * (DENK[D.fazlar[f]] || 1), dal); if (TANE[D.madde] && her(D, 'md', 2.1 / y, dt)) TANE[D.madde](D, y); }
    if (D.kalkanT > 0) { D.kalkanT -= dt; if (D.kalkanT <= 0 && D.dost.sponsor) { D.kalkan = 1; D.olay.push({ ad: 'kalkanGeldi' }); } }

    // cevap halkası: dokunduğu sözü dağıtır
    if (D.halkaR >= 0) { D.halkaR += dt * 165; if (D.halkaR > 150) D.halkaR = -1; }
    const kac = [];
    for (const q of D.M) {
      q.t += dt; q.omur -= dt; if (q.omur <= 0 && q.tip !== 'balon' && q.tip !== 'catlak' && q.tip !== 'hediye') continue;
      const dx = o.x - q.x, dy = o.y - q.y;
      if (q.tip === 'tane') {
        if (q.tak) { const L = Math.hypot(dx, dy) || 1, k = 1 - Math.exp(-dt * 2.3); q.vx += ((dx / L) * q.tak - q.vx) * k; q.vy += ((dy / L) * q.tak - q.vy) * k; }
        if (q.yer) q.vy += q.yer * dt;
        if (q.rast) { q.k = (q.k || 0) - dt; if (q.k <= 0) { q.k = 0.42; const a = Math.atan2(dy, dx) + (D.r() - 0.5) * 2.6; q.vx = Math.cos(a) * q.rast; q.vy = Math.sin(a) * q.rast; } }
        if (q.zik) { q.k = (q.k == null ? q.zik : q.k) - dt; if (q.k <= 0) { q.k = q.zik; q.vy *= -1; } }
        if (q.dal) q.vy = Math.cos(q.t * 3.4) * q.dal * 2;
        if (q.sal) q.vx = Math.sin(q.t * 1.8) * q.sal;
        if (q.buyu) q.r = Math.min(5, q.r + q.buyu * dt);
        if (q.cek) { const L = Math.hypot(dx, dy) || 1; if (L < 30 && L > 1) { o.x = kis(o.x - (dx / L) * q.cek * dt, 3, AW - 3); o.y = kis(o.y - (dy / L) * q.cek * dt, 3, AH - 3); } }
        if (q.sar != null) { q.sar += q.sv * dt; q.sr = Math.max(0.05, q.sr - dt * 0.19); q.x = AW / 2 + Math.cos(q.sar) * 70 * q.sr; q.y = AH / 2 + Math.sin(q.sar) * 55 * q.sr; }
        else { q.x += q.vx * dt; q.y += q.vy * dt; }
        if (q.sek) { if (q.y > AH - q.r) { q.y = AH - q.r; q.vy = -Math.max(58, Math.abs(q.vy) * 0.96); } if (q.x < q.r && q.vx < 0) q.vx *= -1; if (q.x > AW - q.r && q.vx > 0) q.vx *= -1; }
        else if (q.x < -14 || q.x > AW + 14 || q.y < -14 || q.y > AH + 14) continue;
        if (Math.hypot(o.x - q.x, o.y - q.y) < q.r * 0.86 + OR) { vur(D); if (q.gor === 'takip' || q.gor === 'sahte') continue; }
      } else if (q.tip === 'soz') {
        q.x += q.vx * dt; q.y += q.vy * dt; if (q.x + q.w < -16 || q.x > AW + 16 || q.y > AH + 10 || q.y < -16) continue;
        const nx = kis(o.x, q.x + 0.5, q.x + q.w - 0.5), ny = kis(o.y, q.y + 0.8, q.y + q.h - 0.8); if (Math.hypot(o.x - nx, o.y - ny) < OR - 0.3) vur(D);
      } else if (q.tip === 'hediye') {
        q.vx += (Math.sign(dx) * 24 - q.vx) * Math.min(1, dt * 2); q.x += q.vx * dt; q.y += q.vy * dt; const L = Math.hypot(dx, dy);
        if (q.omur <= 0 || L < 13 || q.y > AH - 7) { if (!q.k) { q.k = 0.32; q.omur = 9; } } // yanıp söner, sonra saçılır
        if (q.k) { q.vy *= 0.9; q.k -= dt; if (q.k <= 0) { patla(D, q.x, q.y, 6, 31 * Math.min(1.1, D.yog), 1.7, { gor: 'kivilcim', omur: 1.5 }); D.olay.push({ ad: 'pat', x: q.x, y: q.y }); continue; } }
        if (L < q.r + OR) vur(D);
      } else if (q.tip === 'halka') {
        q.r += q.dr * dt; q.aci += q.don * dt; if (q.r < 5) continue; const L = Math.hypot(dx, dy); let a = Math.abs(((Math.atan2(dy, dx) - q.aci + Math.PI * 3) % TAU) - Math.PI);
        if (Math.abs(L - q.r) < 2.1 && a > q.bos * (1 + 5 / Math.max(8, q.r))) vur(D);
      } else if (q.tip === 'balon') {
        if (q.omur <= 0) { patla(D, q.x, q.y, 6, q.v, 1.8, { gor: 'mesaj', omur: 1.9 }); D.olay.push({ ad: 'pat', x: q.x, y: q.y }); continue; }
      } else if (q.tip === 'catlak') {
        if (q.omur <= 0) { tane(D, q.x, q.y, Math.cos(q.a) * q.v, Math.sin(q.a) * q.v, 2, { gor: 'kirik', a: q.a, omur: 1.6 }); continue; }
      } else if (q.tip === 'nisan') {
        if (q.t > q.bekle) { if (!q.k) { q.k = 1; D.olay.push({ ad: 'pat', x: q.x, y: q.y }); } if (Math.hypot(dx, dy) < q.r + OR * 0.4) vur(D); }
      } else if (q.tip === 'duvar') {
        q.x += q.vx * dt; if (q.x < -12 || q.x > AW + 12) continue; const X = q.x + Math.sin(o.y * 0.13 + q.f + q.t * 2) * 4;
        if (Math.abs(o.x - X) < 2 && Math.abs(o.y - q.g) > q.bos - OR * 0.5) vur(D);
      }
      if (D.halkaR >= 0 && q.tip !== 'halka' && Math.hypot((q.w ? q.x + q.w / 2 : q.x) - D.hx, q.y - D.hy) < D.halkaR) { D.olay.push({ ad: 'kir', x: q.w ? q.x + q.w / 2 : q.x, y: q.y, q }); continue; }
      if (D.halkaR >= 0 && q.tip === 'halka') { D.olay.push({ ad: 'kir', x: q.x, y: q.y, q }); continue; }
      kac.push(q);
    }
    // desen içinde eklenenler (patlama parçaları) korunur
    D.M = kac.concat(D.M.filter((q) => q.t === 0 && !kac.includes(q)));
    if (D.kapak && Math.abs(o.y - D.kapak.c) > D.kapak.a - 0.8) vur(D);

    // nefesler
    D.nt -= dt; if (D.nt <= 0 && D.N.length < 2 && D.t < D.sure - 1.2) {
      D.nt = (D.halt.ac ? 2.7 : 1.7) * D.nefK * (0.85 + D.r() * 0.3); let x = 0, y2 = 0;
      for (let i = 0; i < 12; i++) { x = 9 + D.r() * (AW - 18); y2 = D.kapak ? D.kapak.c + (D.r() - 0.5) * D.kapak.a : 9 + D.r() * (AH - 18); const L = Math.hypot(x - o.x, y2 - o.y); if (L > 24 && L < 78) break; }
      D.N.push({ x, y: y2, omur: 5.2, t: 0 });
    }
    D.N = D.N.filter((q) => { q.t += dt; q.omur -= dt; if (D.kapak) q.y = kis(q.y, D.kapak.c - D.kapak.a + 5, D.kapak.c + D.kapak.a - 5); if (Math.hypot(q.x - o.x, q.y - o.y) < 6.2) { D.toplam++; D.nefes++; D.olay.push({ ad: 'nefes', x: q.x, y: q.y }); return false; } return q.omur > 0; });
    if (D.nefes >= NEFES) { D.nefes = 0; D.cevap++; D.halkaR = 0; D.hx = o.x; D.hy = o.y; o.ht = Math.max(o.ht, 0.9); if (!D.sonsuz) D.t = Math.min(D.sure - 0.2, D.t + D.sure * (D.cevapVar ? 0.1 : 0.06)); else if (D.cevap % 2 === 0 && D.can < 4) { D.can++; D.olay.push({ ad: 'can', x: o.x, y: o.y }); } D.olay.push({ ad: 'cevap', x: o.x, y: o.y }); }
    if (D.sonsuz) D.skor = Math.floor(D.t * 10) + D.toplam * 25 + D.cevap * 100;
    if (D.t >= D.sure) { D.bitti = true; D.M.length = 0; D.N.length = 0; D.olay.push({ ad: 'bitti' }); }
  }
  window.ADX_DUELLO = { AW, AH, NEFES, OR, DALGA_SURE, kur, adim, puan, carpan, DESEN, TANE, FAZLAR, gen, buyuk };
})();
