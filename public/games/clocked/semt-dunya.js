'use strict';

/* Yeni semtlerin sokakları. Akrep'in çizim düzeniyle aynı satırları kullanır (üst sıra 124, alt sıra 300),
   yalnız genişliği, renkleri ve dükkânları değişir. Sonuç kendi listelerinde durur; Semt içeri girince
   ortak listelere aktarır. Akrep'in dunyaKur() fonksiyonuna dokunulmaz. */
const SEMT_YER = SADE ? {} : {
  rakkas: {
    w: 960, kapali: true, durak: {x:46, y:200}, yol: 1, // Dakkabüs hattındaki yeri. Akrep 0, komşu durak 1 ya da -1, uzağı 2 ya da -2.
    blok: [[52,300],[344,600],[644,908]], gecit: [[8,52],[300,344],[600,644],[908,952]],
    renk: {gok:['#1a0f26','#22132c','#2b1831','#351d34','#402337','#4b2a39'], duvar:['#6b3f4a','#5a3f5e','#74503f','#4f4468','#6a4a3a','#5e3a55'],
      kaldirim:['#6a5560','#74606a','#5a4752'], yol:['#4c3b42','#54424a','#463740','#5a4850'], zemin:'#41323b', cizgi:'#a08a72', golge:'#1c121c', avlu:'#33232f'},
    // [x, en, boy, kapı, ad, tabela, tabela rengi, mal renkleri]. Adı olan yer girilir, olmayan sokağı doldurur.
    ust: [
      [84,112,92,62,'kumasci','KUMAŞ','a',['#c0394f','#2f8f8a','#e0a83a','#6a4aa0','#d8d4e8']],
      [200,90,78,45,null,'HALI','r',['#a33a3a','#c98a3a','#3a4a7a']],
      [294,100,98,50,'emanetci','EMANET','c',['#8a84a0','#c9a24a','#5a6a8a']],
      [398,80,76,40,null,'BAKIR','a',['#d07a3a','#e0a05a','#8a4a2a']],
      [482,114,90,34,'lokanta','LOKANTA','m',['#ffb45a','#d84a3a','#e8e4ff']],
      [600,76,80,38,null,'ŞEKER','p',['#ff8ab0','#ffe08a','#8ae0c0']],
      [680,100,96,50,'tarti','TARTI','g',['#8fd8a0','#c9c3d6']],
      [784,90,82,45,null,'FENER','a',['#ffcf5a','#ff7a5a','#7ad0ff']]],
    alt: [
      [58,88,null,'DÜĞME','p',['#ff8ab0','#5ad7ff','#ffcf7a']], [150,112,'sahaf','SAHAF','a',['#8a5a3a','#3a5a6a','#a34a4a','#c9b48a']],
      [350,92,null,'TERZİ','c',['#5a6a9a','#a35a6a','#d8d4e8']], [446,96,'ocak','ÇAY OCAĞI','r',['#a3402a','#ffb45a']], [546,50,null,null,null,null],
      [650,92,null,'AYNA','c',['#9ff2ff','#c9c3d6']], [746,96,null,'İPEK','m',['#e08ab0','#8ab0e0','#e0d08a']]],
    lamba: {col:'#ffb45a', ust:[70,196,390,478,600,776], alt:[96,322,470,622,742,890]},
    harf: {kumasci:['K','#ffc25a','Kumaşçı'], emanetci:['E','#5ad7ff','Emanetçi'], lokanta:['L','#ff7ac0','Lokanta'], tarti:['T','#6dff7a','Tartı Memuru'], sahaf:['S','#e9d8a6','Sahaf'], ocak:['Ç','#ff9d7a','Çay ocağı']},
    olay: [[250,166],[430,168],[640,164],[820,168],[320,250],[410,340],[690,342]],
    is: {yer:'kumasci', hedef:'Rıza’nın tezgâhında bugünün işi var', rehber:'Buranın işi Kumaşçı Rıza’nın tezgâhında.'}, yemek:'lokanta',
    susle: 'carsi'
  }
};

/* Yüz ve yürüyüş renkleri (karakter() tarifi). Yeni semtler kendi dosyalarında bu üç listeye ekler:
   SEMT_YER.<semt>, SEMT_SPR.<kişi ya da yer>, SEMT_SUS.<susle>. O dosyalar semt.js'ten önce yüklenir. */
const SEMT_SPR = SADE ? {} : {
  sidika:{ten:'#dba784', sac:'#b9b2c8', ust:'#2f5a6a', alt:'#3a3550', uzun:1, mercek:1}, riza:{ten:'#c98d62', sac:'#1d1822', ust:'#8a2f3f', alt:'#2c2a4c', yelek:'#c98a3a', biyik:1},
  cemile:{ten:'#d9a37c', sac:'#3a2418', ust:'#e8e4ff', alt:'#5a3a5e', esarp:'#c0394f', etek:1},
  sahaf:{ten:'#e2b08c', sac:'#d8d4e8', ust:'#5a4a3a', alt:'#2c2a3c', sakal:1, mercek:1}, tarti:{ten:'#cf9468', sac:'#2a2430', ust:'#3a5a6a', alt:'#24304a', sapka:'#2a4a5a', kravat:'#8fd8a0'},
  ocak:{ten:'#a86f4c', sac:'#120e18', ust:'#d8d4e8', alt:'#2c2a4c', yelek:'#5a2f2a'}, sofor:{ten:'#c98d62', sac:'#3a2a22', ust:'#2f4a8a', alt:'#1f2440', biyik:1, sapka:'#1f2f5a'}, carsi:{ten:'#d9a37c', sac:'#4a3222', ust:'#7a5a3a', alt:'#30303f'}
};
const SEMT_SUS = {};

function semtDunyasi(id) {
  const t = SEMT_YER[id], r = t.renk, w = t.w, T1 = MAP.t1, B1 = 208, T2 = 300, eski = seed;
  seed = 101 + id.length * 7;
  const cv = mk(w, 430), c = cv.getContext('2d'), p = (x, y, a, b, col) => { c.fillStyle = col; c.fillRect(x, y, a, b); };
  const o = {map:{w, h:430, t1:T1, b1:B1, t2:T2, b2:380}, blok:t.blok, gecit:t.gecit, cv, su:[], pencereler:[], tabelalar:[], isiklar:[], buharlar:[], direkler:[], ampul:[], yer:{}};
  for (let y = 0; y < 130; y++) p(0, y, w, 1, r.gok[Math.min(5, y / 21 | 0)]);

  const kaldirim = (y, h) => { p(0, y, w, h, r.kaldirim[2]); for (let x = 0; x < w; x += 12) for (let j = 0; j < h; j += 7) p(x + (j / 7 % 2 ? 6 : 0), y + j, 11, 6, r.kaldirim[sr() < .5 ? 0 : 1]); p(0, y, w, 1, r.golge); };
  const yol = (y, h) => { p(0, y, w, h, r.zemin); for (let j = 0; j < h; j += 9) for (let x = (j / 9 % 2) * 9 - 9; x < w; x += 18) { p(x, y + j, 17, 8, r.yol[sri(0, 3)]); if (sr() < .1) p(x + sri(2, 9), y + j + 3, 5, 1, r.golge); } p(0, y, w, 2, r.cizgi); p(0, y + 2, w, 1, r.golge); p(0, y + h - 2, w, 2, r.cizgi); p(0, y + h - 3, w, 1, r.golge); };
  p(0, 120, w, 310, r.zemin);
  kaldirim(T1, 14); yol(138, 56); kaldirim(194, 14);
  for (const [a, b] of t.gecit) { p(a, 206, b - a, 96, r.zemin); for (let j = 206; j < 302; j += 6) for (let x = a; x < b; x += 9) p(x + (j % 12 ? 4 : 0), j, 8, 5, r.yol[sri(0, 3)]); }
  kaldirim(T2, 14); yol(314, 52); kaldirim(366, 14);
  if (!t.kapali) for (let i = 0; i < 28; i++) { const y = i % 2 ? sri(146, 186) : sri(320, 358), x = sri(20, w - 60), e = sri(14, 40); for (let k = -2; k <= 2; k++) { const ww = e * (1 - k * k * .16) | 0; p(x + (e - ww) / 2, y + k, ww, 1, '#272150'); } o.su.push({x, y, w:e}); }

  /* Dükkân cephesi. Akrep'inkinin kısa hâli: duvar, pencere, vitrin, kapı, tabela. */
  function cephe(x, e, taban, h, renk, kapi, ad, tabela, tr, mal) {
    const y = taban - h, d = shade(renk, -.3), l = shade(renk, .12), v = NEON[tr || 'a'], kx = x + (kapi ?? e >> 1);
    p(x, y, e, h, renk);
    for (let j = y + 3; j < taban; j += 4) for (let i = x + (j / 4 % 2 | 0) * 4; i < x + e; i += 8) if (sr() < .5) p(i, j, sri(3, 6), 1, sr() < .5 ? d : l);
    p(x, y, 2, h, l); p(x + e - 3, y, 3, h, d); p(x - 1, y - 3, e + 2, 4, d); p(x - 1, y - 3, e + 2, 1, l);
    for (let j = y + 8; j < taban - 56; j += 21) for (let i = x + 11; i < x + e - 16; i += 22) {
      p(i - 1, j - 2, 12, 16, d); p(i + 1, j - 4, 8, 2, d); p(i, j, 10, 13, '#1a1026'); p(i - 2, j + 14, 14, 2, l);
      o.pencereler.push({x:i, y:j, on:sr() < .6, col:['#ffb45a','#ffcf7a','#ff9a5a'][sri(0, 2)], f:sr() * 100});
    }
    p(x + 3, taban - 32, e - 6, 32, '#1c1220'); p(x + 5, taban - 27, e - 10, 23, shade(v, -.62));
    if (mal) { for (let i = x + 8; i < x + e - 10; i += 5) for (let j = 0; j < 3; j++) p(i, taban - 25 + j * 7, 4, 5, mal[sri(0, mal.length - 1)]); for (let j = 0; j < 3; j++) p(x + 6, taban - 20 + j * 7, e - 12, 1, '#140c18'); }
    else for (let j = 0; j < 24; j += 3) { p(x + 5, taban - 27 + j, e - 10, 2, '#6a5a66'); p(x + 5, taban - 25 + j, e - 10, 1, '#4c3f4a'); }
    const iki = shade(renk, .45);
    for (let i = 0; i < e - 6; i++) p(x + 3 + i, taban - 37, 1, 6 + (i % 10 < 5 ? 1 : 0), i % 10 < 5 ? shade(v, -.25) : iki);
    p(x + 3, taban - 38, e - 6, 1, '#140c18');
    if (tabela) o.isiklar.push({x:x + e / 2, y:taban - 6, r:54, col:v, a:.5});
    p(kx - 9, taban - 25, 18, 25, '#140c18'); p(kx - 7, taban - 23, 14, 23, shade(renk, -.12)); p(kx - 7, taban - 23, 14, 1, l); p(kx - 5, taban - 20, 4, 7, '#241624'); p(kx + 1, taban - 20, 4, 7, '#241624'); p(kx + 4, taban - 10, 1, 2, NEON.a); p(kx - 9, taban - 1, 18, 2, r.cizgi);
    if (ad) { o.yer[ad] = {x:kx, y:taban + 6}; o.isiklar.push({x:kx, y:taban - 12, r:28, col:'#ffcf7a', a:.5}); }
    if (tabela) { const k = ptextW(tabela, 2) < e - 8 ? 2 : 1, tw = ptextW(tabela, k); o.tabelalar.push({s:tabela, r:tr, k, x:Math.round(x + (e - tw) / 2), y:taban - 56, w:tw, tb:taban, col:v, f:sr() * 50}); }
  }

  if (t.susle === 'carsi') {
    /* Tonoz: tuğla kemerler, arada tepe pencereleri */
    for (let y = 0; y < 34; y += 4) for (let x = (y / 4 % 2) * 4; x < w; x += 8) p(x, y, 7, 3, sr() < .5 ? '#3a2130' : '#33202e');
    for (let x = 0; x < w; x += 96) {
      for (let i = 0; i < 96; i++) { const u = (i - 48) / 48, y = 6 + 26 * u * u | 0; p(x + i, y, 1, 4, '#6e4a44'); p(x + i, y + 4, 1, 1, '#1c121c'); p(x + i, y + 1, 1, 1, '#8f6656'); }
      p(x + 44, 12, 9, 12, '#0f1c3c'); p(x + 45, 13, 7, 10, '#2f5a86'); p(x + 48, 13, 1, 10, '#0f1c3c'); p(x + 45, 17, 7, 1, '#0f1c3c');
    }
  }
  for (const [x, e, h, k, ad, s, tr, mal] of t.ust) cephe(x, e, T1, h, r.duvar[sri(0, 5)], k, ad, s, tr, mal);
  for (const [a, b] of t.blok) { p(a, B1, b - a, 30, r.avlu); p(a, B1, b - a, 2, r.cizgi); p(a, 210, 2, 28, shade(r.avlu, .15)); p(b - 2, 210, 2, 28, r.golge); }
  for (const [x, e, ad, s, tr, mal] of t.alt) cephe(x, e, T2, 64, r.duvar[sri(0, 5)], null, ad, s, tr, mal);

  if (t.susle === 'carsi') {
    /* Çarşının iki ucundaki taş kapı */
    for (const [x, ic] of [[0, 1], [w - 82, 0]]) {
      p(x, 26, 82, 98, '#5f4540'); for (let y = 28; y < 124; y += 6) for (let i = x + (y / 6 % 2 | 0) * 6; i < x + 82; i += 12) p(i, y, 11, 5, sr() < .5 ? '#6d504a' : '#664b45');
      for (let i = -26; i <= 26; i++) { const b = Math.sqrt(26 * 26 - i * i) | 0; p(x + 41 + i, 74 - b, 1, 50 + b, '#0c0a1e'); p(x + 41 + i, 72 - b, 1, 3, '#a8876a'); }
      for (let i = 0; i < 10; i++) { const b = sri(12, 40); p(x + 16 + i * 5, 124 - b, 5, b, '#1f1852'); for (let j = 4; j < b; j += 6) if (sr() < .5) p(x + 17 + i * 5 + sri(0, 2), 124 - b + j, 1, 2, '#ffbf67'); }
      p(x + 12, 34, 58, 11, '#1c121c'); o.isiklar.push({x:x + 41, y:96, r:50, col:'#5a7ad0', a:.5});
      if (ic) o.tabelalar.push({s:'RAKKAS ÇARŞISI', r:'a', k:1, x:x + 15, y:37, w:ptextW('RAKKAS ÇARŞISI'), tb:124, col:NEON.a, f:9});
    }
    /* Asılı halılar: dükkân aralarında duvardan sarkar */
    for (const [x, y, col, d2] of [[203,86,'#a33a3a','#e0b04a'],[262,84,'#2f5a7a','#d8d4e8'],[402,88,'#8a4a2a','#ffcf7a'],[846,84,'#6a3a7a','#e0a05a'],[788,86,'#2f7a5a','#e0d08a']]) {
      p(x, y, 22, 30, '#140c18'); p(x + 1, y, 20, 29, col); p(x + 3, y + 3, 16, 23, shade(col, -.25)); p(x + 5, y + 5, 12, 19, col);
      for (let i = 0; i < 4; i++) { p(x + 10 - i, y + 9 + i, 2 + i * 2, 1, d2); p(x + 7 + i, y + 13 + i, 8 - i * 2, 1, d2); } for (let i = 0; i < 20; i += 2) p(x + 1 + i, y + 29, 1, 3, d2);
    }
    /* Orta sıranın arkasındaki sergi tezgâhları */
    for (const [a, b] of t.blok) for (let x = a + 8; x < b - 34; x += 44) {
      const tip = sri(0, 3), col = ['#a33a3a','#2f7a6a','#8a5a2a','#5a4a8a'][sri(0, 3)];
      p(x, 214, 34, 12, '#5a3f2e'); p(x, 214, 34, 2, '#8a6446'); p(x + 1, 226, 2, 5, '#3a281e'); p(x + 31, 226, 2, 5, '#3a281e');
      if (tip === 0) for (let i = 0; i < 5; i++) { p(x + 2 + i * 6, 208, 5, 8, ['#c0394f','#2f8f8a','#e0a83a','#6a4aa0','#d8d4e8'][i]); p(x + 2 + i * 6, 208, 5, 1, '#fff2d0'); }
      else if (tip === 1) for (let i = 0; i < 4; i++) { p(x + 3 + i * 8, 209, 6, 6, '#c0703a'); p(x + 4 + i * 8, 208, 4, 1, '#ffb87a'); p(x + 4 + i * 8, 210, 1, 3, '#ffd0a0'); }
      else if (tip === 2) for (let i = 0; i < 6; i++) { p(x + 2 + i * 5, 211, 4, 4, ['#ffcf5a','#ff7a5a','#a35a2a','#7ae08a','#c04a4a','#e8e4ff'][i]); p(x + 3 + i * 5, 210, 2, 1, '#fff2d0'); }
      else { p(x + 2, 207, 30, 8, col); p(x + 2, 207, 30, 1, shade(col, .4)); for (let i = 0; i < 7; i++) p(x + 4 + i * 4, 210, 2, 2, '#ffe0a0'); }
    }
    /* Yolun üstünden geçen ampul telleri. Işıkları burada, telleri her karede çizilir. */
    for (let x = 88; x < w - 60; x += 118) for (let i = 1; i < 6; i++) { const u = i / 6, bx = x + u * 60 | 0, by = 124 + u * 74 + Math.sin(u * 3.14) * 12 | 0; o.ampul.push([bx, by, i]); if (i % 2) o.isiklar.push({x:bx, y:by + 14, r:34, col:'#ffb45a', a:.42}); }
    for (const [x, y] of [[486 + 60, 96], [494, 244]]) o.buharlar.push({x, y});
  }
  SEMT_SUS[t.susle]?.(o, {t, w, p, sr, sri, cephe});
  for (let x = 0; x < w;) { const e = sri(70, 130); p(x, 380, e, 50, [r.avlu, shade(r.avlu, -.2), shade(r.avlu, .08)][sri(0, 2)]); p(x, 380, e, 3, shade(r.avlu, .25)); p(x, 383, e, 1, r.golge); for (let i = 0; i < 4; i++) { const a = x + sri(6, e - 16), b = sri(390, 410); p(a, b, 10, 7, shade(r.avlu, .1)); p(a, b, 10, 2, shade(r.avlu, .3)); } x += e; }
  p(0, B1, 8, 92, r.golge); p(w - 8, B1, 8, 92, r.golge);
  for (const x of t.lamba.ust) { o.direkler.push({x, y:193}); o.isiklar.push({x:x + 7, y:176, r:60, col:t.lamba.col, a:.6, lamba:1}); }
  for (const x of t.lamba.alt) { o.direkler.push({x, y:365}); o.isiklar.push({x:x + 7, y:348, r:58, col:t.lamba.col, a:.6, lamba:1}); }
  for (const s of o.tabelalar) o.pencereler = o.pencereler.filter(q => !(q.x + 11 > s.x - 5 && q.x < s.x + s.w + 5 && q.y + 14 > s.y - 7 && q.y < s.y + 5 * s.k + 7));
  seed = eski;
  return o;
}
