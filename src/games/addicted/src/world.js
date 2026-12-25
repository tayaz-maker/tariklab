/* ADDICTED — yürünebilir mahalle. Oyun mantığı engine.js'te; burası dünya, ışık, trafik, yayalar, hayvanlar ve etkileşim. */
(function () {
  'use strict';
  const PX = window.ADX_PIX, ZM = window.ADX_ZEMIN, MV = window.ADX_MEVSIM;
  const aracBoy = (tip, dik) => (PX.ARAC_BOY[tip] || PX.ARAC_BOY.sedan)[dik ? 3 : 0] * 2;
  const T = 32, MW = 48, MH = 30, SC = 2;
  const G = { CIM: 0, YOL: 1, KALDIRIM: 2, BINA: 3, KAPI: 4, PARK: 5, SU: 6, SOKAK: 7, AGAC: 8, CIZGI: 9, PATIKA: 10, ENGEL: 11 };
  const GECER = new Set([G.CIM, G.YOL, G.KALDIRIM, G.KAPI, G.PARK, G.SOKAK, G.CIZGI, G.PATIKA]);
  const map = [];
  for (let y = 0; y < MH; y++) map.push(new Array(MW).fill(G.CIM));
  const set = (x, y, v) => { if (x >= 0 && y >= 0 && x < MW && y < MH) map[y][x] = v; };
  const rect = (x, y, w, h, v) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) set(i, j, v); };

  // ---- yollar ----
  rect(0, 13, MW, 2, G.YOL); rect(0, 12, MW, 1, G.KALDIRIM); rect(0, 15, MW, 1, G.KALDIRIM);
  rect(12, 0, 2, MH, G.YOL); rect(11, 0, 1, MH, G.KALDIRIM); rect(14, 0, 1, MH, G.KALDIRIM);
  rect(33, 0, 2, MH, G.YOL); rect(32, 0, 1, MH, G.KALDIRIM); rect(35, 0, 1, MH, G.KALDIRIM);
  rect(0, 13, MW, 2, G.YOL);
  for (const [x, y] of [[24, 13], [24, 14], [40, 13], [40, 14], [11, 13], [11, 14], [14, 13], [14, 14], [32, 13], [32, 14], [35, 13], [35, 14], [12, 12], [13, 12], [12, 15], [13, 15], [33, 12], [34, 12], [33, 15], [34, 15], [12, 6], [13, 6], [12, 21], [13, 21], [33, 6], [34, 6], [33, 21], [34, 21]]) set(x, y, G.CIZGI);

  // ---- binalar ----
  const BINALAR = [
    { id: 'ev', ad: 'EV', alt: 'Karamcık Apartmanı, 3. kat', x: 2, y: 2, w: 8, h: 8, kapi: [6, 9], isik: '#ffd79a', F: 44 },
    { id: 'is', ad: 'OFİS', alt: 'Plaza', x: 16, y: 1, w: 15, h: 9, kapi: [23, 9], isik: '#9fd8ff', F: 54 },
    { id: 'sosyal', ad: 'MEYHANE · KAFE', alt: 'Sosyal', x: 37, y: 2, w: 9, h: 8, kapi: [41, 9], isik: '#ffb0d8', F: 44 },
    { id: 'destek', ad: 'DESTEK MERKEZİ', alt: 'AMATEM · AA/NA · Aile hekimi', x: 2, y: 18, w: 8, h: 8, kapi: [6, 18], isik: '#b9ffe0', ustKapi: true, F: 34 },
    { id: 'bakkal', ad: 'BAKKAL', alt: 'Nuri amca', x: 2, y: 27, w: 8, h: 3, kapi: [6, 27], isik: '#ffe2a0', ustKapi: true, F: 0 },
  ];
  const RISKLI_BLOK = [{ x: 36, y: 17, w: 4, h: 12 }, { x: 44, y: 17, w: 4, h: 12 }];
  const TUM_BINALAR = [...BINALAR, ...RISKLI_BLOK.map((r) => ({ id: 'terk', ...r, F: 34 }))];
  for (const b of TUM_BINALAR) rect(b.x, b.y, b.w, b.h, G.BINA);
  for (const b of BINALAR) set(b.kapi[0], b.kapi[1], G.KAPI);
  for (let y = 10; y <= 11; y++) { set(6, y, G.PATIKA); set(23, y, G.PATIKA); set(41, y, G.PATIKA); }
  for (let y = 16; y <= 17; y++) for (let x = 5; x <= 7; x++) set(x, y, G.PATIKA);
  for (let x = 0; x <= 10; x++) set(x, 26, G.PATIKA);
  // ---- park ----
  rect(15, 17, 17, 12, G.PARK); rect(15, 16, 17, 1, G.PATIKA);
  for (let x = 16; x <= 30; x++) set(x, 22, G.PATIKA);
  for (let y = 17; y <= 28; y++) set(23, y, G.PATIKA);
  const GOLET = { x: 25, y: 24, w: 4, h: 3 };
  rect(GOLET.x, GOLET.y, GOLET.w, GOLET.h, G.SU);
  const AGACLAR = [[16, 18, 'cinar'], [18, 19, 'yuvarlak'], [20, 17, 'cicek'], [17, 25, 'cinar'], [19, 27, 'yuvarlak'], [21, 25, 'cicek'], [27, 18, 'cinar'], [29, 19, 'yuvarlak'], [30, 17, 'servi'], [29, 27, 'cinar'], [16, 28, 'servi'], [31, 23, 'servi'], [21, 20, 'yuvarlak'],
    [0, 6, 'servi'], [10, 3, 'yuvarlak'], [15, 5, 'servi'], [31, 5, 'servi'], [10, 21, 'servi'], [36, 3, 'servi'], [10, 29, 'servi']];
  for (const [x, y] of AGACLAR) set(x, y, G.AGAC);
  // ---- arka sokak ----
  rect(40, 16, 4, 13, G.SOKAK);
  // ---- engeller (eşyalar, park etmiş araçlar) ----
  for (const [x, y] of [[28, 11], [29, 11], [30, 11], [37, 10], [45, 10], [40, 19], [43, 23], [40, 24], [30, 27], [1, 19], [1, 20], [1, 22], [1, 23], [47, 4], [47, 5], [47, 7], [47, 8]]) set(x, y, G.ENGEL);

  const KAPILAR = [
    { yer: 'ev', x: 6, y: 9, ad: 'Eve gir' }, { yer: 'is', x: 23, y: 9, ad: 'Ofise gir' }, { yer: 'sosyal', x: 41, y: 9, ad: 'Meyhaneye gir' },
    { yer: 'destek', x: 6, y: 18, ad: 'Destek merkezine gir' }, { yer: 'park', x: 23, y: 22, ad: 'Parkta otur' }, { yer: 'riskli', x: 41, y: 26, ad: 'Arka sokağın dibine git' },
    { yer: 'bakkal', x: 6, y: 27, ad: 'Bakkala gir' },
  ];
  const YER_BILGI = { ev: ['🏠', 'Ev', 'Karamcık Apartmanı, 3. kat · Deniz'], is: ['🏢', 'Ofis', 'Plaza, 7. kat · iş'], sosyal: ['🍻', 'Meyhane · Kafe', 'Kaan genelde burada'], destek: ['✚', 'Destek Merkezi', 'AMATEM · AA/NA · aile hekimi'], park: ['🌳', 'Park', 'Banklar, gölet, nefes'], riskli: ['⚠', 'Arka sokak', 'Cemo burada takılır'], bakkal: ['🛒', 'Bakkal', 'Nuri amca · veresiye · iddaa'] };

  // ---- lambalar ----
  const LAMBALAR = [];
  const lambaEkle = (x, y, lx, ly, tip, bozuk) => { const v = map[Math.floor(y)] && map[Math.floor(y)][Math.floor(x)]; if (v === G.YOL || v === G.CIZGI || v === G.BINA) return; LAMBALAR.push({ x: x * T, y: y * T, lx: lx * T, ly: ly * T, tip, bozuk, seed: x * 3 + y }); };
  // hepsi bordürde durur: kapıların, tabelaların ve konuşulan kişilerin önüne direk gelmez
  for (const x of [2.4, 9.4, 17.4, 27, 37.4, 45.6]) lambaEkle(x, 12.92, x, 13.5, 'sokak');
  for (const x of [2.4, 19.4, 28.4, 45.6]) lambaEkle(x, 15.95, x, 15.2, 'sokak');
  for (const y of [3, 9, 19.5, 25.5]) { lambaEkle(11.84, y, 12.5, y, 'sokak'); lambaEkle(35.16, y, 34.5, y, 'sokak'); }
  for (const [x, y] of [[17.6, 21.7], [29.6, 21.7], [22.4, 25.6], [24.6, 19.4], [9.3, 17.6]]) lambaEkle(x, y, x, y + 0.1, 'park');
  lambaEkle(40.25, 20.5, 40.8, 20.5, 'sokak', true); lambaEkle(43.75, 25.4, 43.2, 25.4, 'sokak');

  // ---- sabit eşyalar ----
  const ESYALAR = [
    { tip: 'deck', x: 37, y: 10, w: 9, h: 1.9 },
    // her kapının önünde aynı işaret: GİRİŞ paspası
    { tip: 'paspas', x: 6.5, y: 10, renk: '#a34a4a' }, { tip: 'paspas', x: 23.5, y: 10, renk: '#2f62a0' }, { tip: 'paspas', x: 41.5, y: 10, renk: '#9a3f7a' }, { tip: 'paspas', x: 6.5, y: 17.12, renk: '#1f8a64' }, { tip: 'paspas', x: 6.5, y: 26.1, renk: '#a8742c' },
    { tip: 'masa', x: 38, y: 10.85 }, { tip: 'masa', x: 45, y: 10.85 },
    { tip: 'durak', x: 28, y: 11.05, w: 3 },
    { tip: 'ciceklik', x: 18.2, y: 10.6 }, { tip: 'ciceklik', x: 27.4, y: 10.6 },
    { tip: 'saksi', x: 5.1, y: 10.3 }, { tip: 'saksi', x: 7.9, y: 10.3 }, { tip: 'saksi', x: 40.1, y: 10.3 }, { tip: 'saksi', x: 42.9, y: 10.3 },
    { tip: 'bank', x: 18.6, y: 21.8 }, { tip: 'bank', x: 21.2, y: 21.8 }, { tip: 'bank', x: 26.2, y: 21.8 }, { tip: 'bank', x: 28.5, y: 21.8 }, { tip: 'bank', x: 2.2, y: 17.3 }, { tip: 'bank', x: 21.6, y: 26.6 },
    { tip: 'cop', x: 20.6, y: 12.35 }, { tip: 'cop', x: 8.6, y: 16.2 }, { tip: 'cop', x: 25.4, y: 16.2 }, { tip: 'cop', x: 24.6, y: 23.4 },
    { tip: 'konteyner', x: 40.5, y: 19.8 }, { tip: 'konteyner', x: 43.5, y: 23.8 },
    { tip: 'torba', x: 41.3, y: 19.6 }, { tip: 'torba', x: 43.2, y: 24.5 }, { tip: 'karton', x: 40.7, y: 27.6, a: -0.3 },
    { tip: 'varil', x: 40.6, y: 24.9 },
    { tip: 'kasa', x: 2.7, y: 26.9, renk: '#e8742a' }, { tip: 'kasa', x: 3.7, y: 26.9, renk: '#d23a3a' }, { tip: 'kasa', x: 4.7, y: 26.9, renk: '#8ac23a' }, { tip: 'gazete', x: 9.7, y: 26.9 },
    { tip: 'bisiklet', x: 9, y: 11.4 }, { tip: 'cali', x: 0.8, y: 10.4 }, { tip: 'cali', x: 9.9, y: 10.6 }, { tip: 'cali', x: 0.7, y: 2.4 }, { tip: 'cali', x: 36.5, y: 10.4 },
    { tip: 'kiosk', x: 30.5, y: 27.9 },
    { tip: 'tabela', x: 1.6, y: 11.95, yazi: 'ÇINAR CD.' }, { tip: 'tabela', x: 46, y: 18.9, yazi: 'ÇIKMAZ SK.', duvar: true },
  ];
  const PARKLI = [{ tip: 'sedan', renk: '#6a2a2a', x: 1 * T, y: 20 * T, yatay: false, dir: 1 }, { tip: 'eski', renk: '#c9b48a', x: 1 * T, y: 23.3 * T, yatay: false, dir: -1 }, { tip: 'sedan', renk: '#3a4a6a', x: 47 * T, y: 4.8 * T, yatay: false, dir: 1 }, { tip: 'taksi', x: 47 * T, y: 8.2 * T, yatay: false, dir: -1 }];
  const ROGAR = [[20.5, 13.6], [38.5, 14.4], [12.6, 24], [33.6, 4], [5, 14.3]];

  // zemin: ağaç ve engel altındaki gerçek zemin
  const zemin = map.map((row, y) => row.map((v, x) => {
    const parkta = x >= 15 && x <= 31 && y >= 17 && y <= 28, sokakta = x >= 40 && x <= 43 && y >= 16 && y <= 28;
    if (v === G.AGAC) return parkta ? G.PARK : G.CIM;
    if (v === G.ENGEL) return sokakta ? G.SOKAK : parkta ? G.PARK : G.CIM;
    return v;
  }));
  const gecer = (tx, ty) => tx >= 0 && ty >= 0 && tx < MW && ty < MH && GECER.has(map[ty][tx]);

  /* ---------- statik katman ---------- */
  let statik = null, gunK = null, karK = null;
  const M = { map, zemin, MW, MH, T, G, SC, TUM_BINALAR, ESYALAR, PARKLI, ROGAR, GOLET, PENCERELER: [], BACALAR: [], ANTEN: null };
  // PAY: haritanın dışına taşan çevre (karo). Kapıların ve tabelaların panellerin altında kalmaması için kamera kenarda da oyuncuyu ortalar.
  const PAYX = 9, PAYY = 5; let cevre = null, cevreG = null, cevreK = null;
  function statikCiz() { statik = ZM.statikPix(M); cevre = ZM.cevrePix(M, PAYX, PAYY); }

  /* ---------- tabelalar ---------- */
  // tabelalar (sanat pikseli koordinatı)
  const TABELALAR = [
    { yer: 'ev', x: 96, y: 106, ikon: 'ev', yazi: 'KARAMCIK APT.', renk: '#ffd79a' },
    { yer: 'is', x: 376, y: 96, ikon: 'plaza', yazi: 'PLAZA · OFİS', renk: '#9fd8ff' },
    { yer: 'sosyal', x: 664, y: 106, ikon: 'kadeh', yazi: 'MEYHANE · KAFE', renk: '#ff8fd0', titrek: true },
    { yer: 'destek', x: 96, y: 311, ikon: 'arti', yazi: 'DESTEK MERKEZİ', renk: '#8affcf' },
    { yer: 'bakkal', x: 104, y: 457, ikon: 'sepet', yazi: 'BAKKAL', renk: '#ffe6a0' },
    { x: 54, y: 457, yazi: 'İDDAA', renk: '#7ef0a0', titrek: true },
    { x: 736, y: 285, yazi: 'AMHANE', renk: '#ff8a9a', titrek: true },
  ];
  const tekelTabela = { x: 608, y: 285, ikon: 'sise', yazi: 'TEKEL', renk: '#ffd36a', titrek: true };
  const parkTabela = { yer: 'park', x: 376, y: 256, ikon: 'agac', yazi: 'PARK', renk: '#d9ffc0', boya: true };

  /* ---------- kıyafetler ---------- */
  const TEN = ['#f1c9a8', '#e3b08c', '#d39b78', '#c08a64', '#a8734f', '#f5d6bc'];
  const SACR = ['#1d1511', '#2a1b12', '#3b2419', '#6e3c22', '#8a8a92', '#c9c4cc', '#9a5a2d', '#0f0b09'];
  const USTR = ['#5a6b8a', '#8a4a4a', '#3f6b5a', '#c9b48a', '#6b5a8a', '#2f3542', '#9a7b4f', '#4a5a6a', '#7d3c5a', '#d9d2c4', '#a65a3a', '#3a5a7a'];
  const CEKR = [null, null, null, '#2b2b33', '#4a3a2a', '#2f3a4f', '#5a2e2e', '#3a4a3a', '#6a5a4a', '#1f2a3a'];
  const ALTR = ['#2a3042', '#1f1f26', '#3b3b44', '#4a4030', '#2d3b52', '#3a2a2a'];
  const AYKR = ['#1a1622', '#e8e4da', '#3a2a22', '#2a2a33', '#7a2a2a'];
  const SACTIP = ['kisa', 'kisa', 'daginik', 'uzun', 'topuz', 'kel', 'kivircik', 'bere', 'uzun', 'kisa'];
  let tohum = 1;
  const rnd = () => { tohum = (tohum * 16807) % 2147483647; return (tohum - 1) / 2147483646; };
  const sec = (a) => a[Math.floor(rnd() * a.length)];
  function kiyafet(ek) {
    const sacTip = sec(SACTIP), yasli = rnd() < 0.12;
    const o = { ten: sec(TEN), sac: yasli ? sec(['#8a8a92', '#c9c4cc', '#dcdce2']) : sec(SACR), sacTip: yasli && rnd() < 0.6 ? 'kel' : sacTip, ust: sec(USTR), ceket: sec(CEKR), alt: sec(ALTR), ayak: sec(AYKR), aks: [], seed: rnd() * 10, bere: sec(['#2b2b33', '#7a2a2a', '#2f4a6a', '#c9a44a']) };
    if (yasli) { o.kambur = true; if (rnd() < 0.5) o.aks.push('baston'); if (rnd() < 0.4) o.aks.push('biyik'); }
    if (rnd() < 0.22) o.aks.push('canta'); if (rnd() < 0.14) o.aks.push('poset'); if (rnd() < 0.1) o.aks.push('kulaklik'); if (rnd() < 0.12) o.aks.push('gozluk'); if (rnd() < 0.12) o.aks.push('sakal');
    if (rnd() < 0.1) o.desen = 'serit'; if (rnd() < 0.1) o.aks.push('atki');
    o.cantaRenk = sec(['#3a3f55', '#5a3a2a', '#2a4a3a', '#7a2a3a']);
    for (const k of ['ust', 'ceket', 'alt', 'cantaRenk', 'bere']) if (o[k]) o[k] = PX.kar(o[k], '#77727f', 0.42);
    return Object.assign(o, ek || {});
  }

  /* ---------- karakterler ---------- */
  const oyuncu = { x: 6.5 * T, y: 10.5 * T, yx: 1, bak: 'on', adim: 0, yol: [], hedefCb: null, hiz: 140, hareket: false };
  const OYUNCU_O = { ten: '#e3b08c', sac: '#2a1b12', sacTip: 'daginik', ust: '#c9b0ff', ceket: '#3a2c66', alt: '#252a3a', ayak: '#e8e4da', aks: [], olcek: 1.12, seed: 1.3 };
  // geçmişe göre kılık; sağlık düşünce yüz solar, çok düşünce omuzlar çöker
  const TEMEL_O = { ...OYUNCU_O }, KILIK = {
    kurye: { sacTip: 'kisa', ust: '#23222c', ceket: '#2f7f86', alt: '#1f1f28', ayak: '#2a2a33', aks: ['canta'], cantaRenk: '#2f7f86', desen: 'yanserit', seritRenk: '#e8f06a' },
    mezun: { ust: '#7d8fb0', ceket: null, alt: '#3a4a6a', aks: ['gozluk'] },
    muzisyen: { sacTip: 'uzun', ust: '#d8d0c4', ceket: '#241c28', alt: '#1d1b26', ayak: '#3a2a22', aks: ['atki'], atki: '#9a2f3a' },
    mahalle: { sacTip: 'kisa', ust: '#e8e4da', ceket: '#3b3f52', alt: '#3b3f52', ayak: '#f2f2f2', desen: 'yanserit', seritRenk: '#c9b0ff' },
  };
  const kilik = (g, sg) => {
    const o = { ...TEMEL_O, aks: [], ...(KILIK[g] || {}) }, d = sg == null ? 0 : sg < 22 ? 2 : sg < 42 ? 1 : 0;
    if (d) { o.ten = PX.kar(o.ten, '#a9a79a', d * 0.24); o.yorgun = true; } if (d > 1) o.kambur = true;
    return o;
  };
  let gorK = ''; const gorunus = (g, sg) => { const o = kilik(g, sg), k = JSON.stringify(o); if (k === gorK) return; gorK = k; for (const q of Object.keys(OYUNCU_O)) delete OYUNCU_O[q]; Object.assign(OYUNCU_O, o); };
  const izler = [];
  const NPC_TANIM = {
    kaan: { ad: 'Kaan', rol: 'eski kafa arkadaşı', renk: '#ff8a5b', o: { ten: '#d39b78', sac: '#1d1511', sacTip: 'bere', bere: '#24242a', ust: '#3a3a40', ceket: '#d8703c', alt: '#2a2f3d', ayak: '#e8e4da', aks: ['sigara', 'sakal'], olcek: 1.12, seed: 2.1 } },
    emre: { ad: 'Emre', rol: 'iş arkadaşı', renk: '#7aa2ff', o: { ten: '#e3b08c', sac: '#2a1b12', sacTip: 'kisa', ust: '#a9c2ea', alt: '#2b3550', ayak: '#3a2a22', aks: ['kravat', 'gozluk', 'telefon'], kravat: '#5a3fc0', olcek: 1.1, seed: 3.4 } },
    is: { ad: 'Selin Hanım', rol: 'müdürün', renk: '#7ad3f0', o: { ten: '#f1cab0', sac: '#6e3c22', sacTip: 'topuz', ust: '#f2efe8', ceket: '#2b3550', alt: '#22283a', ayak: '#1a1a22', aks: ['kahve'], kas: 'catik', olcek: 1.1, seed: 4.2 } },
    sponsor: { ad: 'Hasan abi', rol: 'sponsorun', renk: '#6fe0a0', o: { ten: '#d8a98a', sac: '#cfcfd6', sacTip: 'kel', ust: '#d9cdb4', ceket: '#3f6b52', alt: '#3a3a44', ayak: '#2a2018', aks: ['biyik', 'tespih'], biyik: '#b8b8c0', kambur: true, olcek: 1.1, seed: 5.6 } },
    satici: { ad: 'Cemo', rol: 'torbacı', renk: '#ff5d7a', o: { ten: '#c9926e', sac: '#0f0b09', sacTip: 'kapson', kapson: '#1d1d22', ust: '#1d1d22', alt: '#18181d', ayak: '#f2f2f2', desen: 'yanserit', seritRenk: '#ff5d7a', cep: true, aks: ['sakal'], kas: 'catik', olcek: 1.12, seed: 6.1 } },
    ece: { ad: 'Ece', rol: 'barmen', renk: '#ffa94d', o: { ten: '#efc3a4', sac: '#9c2a44', sacTip: 'daginik', ust: '#1d1d22', ceket: '#1d1d22', alt: '#22222a', ayak: '#1a1a20', aks: ['onluk', 'sigara'], olcek: 1.06, seed: 8.8 } },
    // edebiyat komşuları (engine.js, "Edebiyat komşuları")
    k_mermer: { ad: 'Mermer Usta', rol: 'eski memur', renk: '#d9b77a', o: { ten: '#d8a98a', sac: '#8a8a92', sacTip: 'daginik', ust: '#d9d2c4', ceket: '#4a4438', alt: '#3a3a44', ayak: '#2a2018', aks: ['kravat', 'biyik'], kravat: '#5a2e2e', biyik: '#8a8a92', kambur: true, olcek: 1.08, seed: 21.3 } },
    k_safiye: { ad: 'Safiye', rol: 'Mermer Usta\'nın kızı', renk: '#b9d4ff', o: { ten: '#f1c9a8', sac: '#3b2419', sacTip: 'topuz', ust: '#d9d2c4', ceket: '#6b7a8a', alt: '#2d3b52', ayak: '#3a2a22', aks: ['tote'], toteRenk: '#c9b48a', olcek: 1.02, seed: 22.7 } },
    k_sidre: { ad: 'Sidre', rol: 'meyhanenin sahibi', renk: '#ffd15c', o: { ten: '#c08a64', sac: '#2a1b12', sacTip: 'topuz', ust: '#7d3c5a', ceket: '#3a2a3a', alt: '#2a2230', ayak: '#1a1622', aks: ['onluk'], olcek: 1.1, seed: 23.9 } },
    k_meryem: { ad: 'Meryem Han', rol: 'kat görevlisi', renk: '#9fe0c8', o: { ten: '#d39b78', sac: '#1d1511', sacTip: 'topuz', ust: '#9db0c8', ceket: null, alt: '#3b3b44', ayak: '#e8e4da', aks: ['onluk'], olcek: 1.06, seed: 24.4 } },
    partner: { ad: 'Deniz', rol: 'sevgilin', renk: '#f07acb', o: { ten: '#e8b796', sac: '#3b2419', sacTip: 'uzun', ust: '#f2d9e6', ceket: '#c9508f', alt: '#2d3b52', ayak: '#efe7dc', aks: ['tote'], toteRenk: '#e8d9b5', olcek: 1.08, seed: 7.7 } },
  };
  let npcler = [];
  const FIGURAN_SOZ = {
    guvenlik: ['"Kartını okut abi."', '"Asansör yine arızalı, merdiven."', '"Bu saatte kimse çıkmaz buradan, mesai bitmedi."'],
    simitci: ['"Taze simit, sıcak sıcak!"', '"Simit de zamlandı abi, kusura bakma."', '"Poğaça bitti, susamlı kaldı."'],
    garson: ['"Bir çay mı, bir kahve mi?"', '"Arka masa boş abi, geç."', '"Hesap ayrı mı olacak?"'],
    sig1: ['"Çakmağın var mı?"', '"Bıraktım ya, bu son paket."', '"Toplantı uzadı, kafa gitti."'],
    sig2: ['"Patron yine çıldırdı."', '"Maaş yatmış mı, baktın mı?"', '"Bir nefes alalım bari."'],
    ates1: ['"Isın biraz kardeşim."', '"Gece uzun, ateş kısa."'], ates2: ['"Bu soğukta kimse sormaz bizi."', '"Otur, otur."'],
    dayi1: ['"Şah! Hikmet, uyan!"', '"Gel evlat, bir el atalım."', '"Bizim zamanımızda gençler satranç oynardı. Şimdi telefon."'], dayi2: ['"Remzi hile yapıyor, bilesin."', '"Fil çapraz gider evlat, sen ne yapıyorsun?"'],
    genel: ['"Hayırdır?"', '"Kolay gelsin."', '"Buyur?"'],
  };
  // figüranlar: mahallenin sabit insanları
  const FIGURAN = [
    { id: 'guvenlik', ad: 'Güvenlik', x: 21.7, y: 10.45, bak: 'on', aktif: (d) => !d.hs && d.saat < 20 && d.faz === 'gun', o: { ten: '#c08a64', sac: '#1d1511', sacTip: 'kisa', ust: '#e8eef8', ceket: '#1f2533', alt: '#1a1d26', ayak: '#111', aks: ['kravat'], kravat: '#1a1d26', seed: 8 } },
    { id: 'sig1', ad: 'Ofisten biri', x: 16, y: 11.1, bak: 'yan', yx: 1, aktif: (d) => !d.hs && d.saat >= 9 && d.saat < 17 && d.faz === 'gun', o: { ten: '#f1c9a8', sac: '#2a1b12', sacTip: 'uzun', ust: '#e8e4da', ceket: '#5a3a4a', alt: '#22283a', ayak: '#1a1a22', aks: ['sigara'], seed: 9 } },
    { id: 'sig2', ad: 'Ofisten biri', x: 16.9, y: 11.15, bak: 'yan', yx: -1, aktif: (d) => !d.hs && d.saat >= 9 && d.saat < 17 && d.faz === 'gun', o: { ten: '#e3b08c', sac: '#3b2419', sacTip: 'kisa', ust: '#9db0c8', alt: '#2b3550', ayak: '#3a2a22', aks: ['sigara', 'yaka'], seed: 10 } },
    { id: 'simitci', ad: 'Simitçi', x: 16.35, y: 15.5, bak: 'on', aktif: (d) => d.saat < 15 && (d.faz === 'gun' || d.faz === 'sabah'), o: { ten: '#c08a64', sac: '#8a8a92', sacTip: 'kel', ust: '#e8e4da', ceket: '#5a4a3a', alt: '#3b3b44', ayak: '#2a2018', aks: ['biyik', 'onluk'], seed: 11 } },
    { id: 'bakkal', ad: 'Bakkal Nuri amca', x: 8.7, y: 26.65, bak: 'on', otur: true, aktif: (d) => d.saat < 22 && !d.bakkalKapali, o: { ten: '#d39b78', sac: '#c9c4cc', sacTip: 'kel', ust: '#c9b48a', ceket: '#6a5a4a', alt: '#3a3a44', ayak: '#2a2018', aks: ['biyik', 'tespih'], biyik: '#c9c4cc', kambur: true, seed: 12 } },
    { id: 'dayi1', ad: 'Remzi dayı', x: 19.55, y: 23.35, bak: 'yan', yx: 1, otur: true, aktif: (d) => d.saat >= 9 && d.saat < 18 && d.hava !== 'yagmur' && d.hava !== 'kar', o: { ten: '#d8a98a', sac: '#d6d2da', sacTip: 'kel', ust: '#7a6a52', ceket: '#4a4438', alt: '#3a3a44', ayak: '#2a2018', aks: ['biyik', 'gozluk'], biyik: '#d6d2da', kambur: true, seed: 13 } },
    { id: 'dayi2', ad: 'Hikmet bey', x: 21.0, y: 23.35, bak: 'yan', yx: -1, otur: true, aktif: (d) => d.saat >= 9 && d.saat < 18 && d.hava !== 'yagmur' && d.hava !== 'kar', o: { ten: '#e3b08c', sac: '#b8b4bc', sacTip: 'kisa', ust: '#c9c4b0', ceket: '#5a3a2a', alt: '#2a2f3d', ayak: '#1a1a20', aks: ['kravat'], kravat: '#7a2a2a', kambur: true, seed: 14 } },
    { id: 'garson', ad: 'Garson', x: 44, y: 11.7, bak: 'yan', gezer: [43.4, 45.4], aktif: (d) => d.saat >= 11 || d.faz === 'aksam' || d.faz === 'gece', o: { ten: '#e3b08c', sac: '#1d1511', sacTip: 'kisa', ust: '#f2efe8', ceket: '#1a1a1f', alt: '#1a1a1f', ayak: '#111', aks: ['tepsi', 'onluk', 'biyik'], seed: 13 } },
    { id: 'ates1', ad: '', x: 39.95, y: 25.35, bak: 'yan', yx: 1, aktif: (d) => d.saat >= 18 || d.faz !== 'gun' && d.faz !== 'sabah', o: { ten: '#a8734f', sac: '#1d1511', sacTip: 'bere', bere: '#3a3a30', ust: '#3a3a30', ceket: '#4a3a2a', alt: '#2a2a22', ayak: '#2a2018', aks: ['sakal'], kambur: true, seed: 14 } },
    { id: 'ates2', ad: '', x: 41.3, y: 25.5, bak: 'yan', yx: -1, aktif: (d) => d.saat >= 18 || d.faz !== 'gun' && d.faz !== 'sabah', o: { ten: '#c08a64', sac: '#2a1b12', sacTip: 'kapson', kapson: '#3a3f55', ust: '#3a3f55', alt: '#222', ayak: '#555', cep: true, seed: 15 } },
  ];
  for (const f of FIGURAN) { f.px = f.x * T; f.py = f.y * T; f.alfa = 0; f.adim = 0; f.yon = 1; f.o.aks = f.o.aks || []; }
  // oturma yerleri
  const KOLTUK = [];
  const koltuk = (x, y, bak, yx, yer) => KOLTUK.push({ x: x * T, y: y * T, bak, yx, yer, o: kiyafet(), alfa: 0, dolu: false, seed: KOLTUK.length });
  for (const bx of [18.6, 21.2, 26.2, 28.9, 21.6]) { const by = bx === 21.6 ? 26.6 : 21.8; koltuk(bx - 0.45, by - 0.02, 'on', 1, 'park'); koltuk(bx + 0.45, by - 0.02, 'on', 1, 'park'); }
  for (const [tx, ty] of [[38, 10.85], [45, 10.85]]) { koltuk(tx - 0.42, ty + 0.05, 'yan', 1, 'teras'); koltuk(tx + 0.42, ty + 0.05, 'yan', -1, 'teras'); koltuk(tx, ty - 0.3, 'on', 1, 'teras'); }
  koltuk(28.6, 11.68, 'on', 1, 'durak'); koltuk(29.6, 11.68, 'on', 1, 'durak');
  // yayalar
  const HSERIT = [12.6, 12.82, 15.36, 15.7], VSERIT = [11.32, 11.7, 14.3, 14.68, 32.32, 32.7, 35.3, 35.68];
  const yayalar = [];
  function yayaYeni(i) {
    const yatay = rnd() < 0.62;
    const y = { yatay, dir: rnd() < 0.5 ? -1 : 1, hiz: 24 + rnd() * 16, o: kiyafet(), adim: rnd() * 6, bekle: 0, alfa: 1, sira: i, seed: rnd() * 10 };
    if (yatay) { y.sabit = sec(HSERIT) * T; y.pos = rnd() * MW * T; } else { y.sabit = sec(VSERIT) * T; y.pos = rnd() * MH * T; }
    if (y.o.kambur) y.hiz *= 0.6;
    return y;
  }
  // yola inmeden önce bakar: geçitte duran ya da yaklaşan araç varsa kaldırımda bekler
  const YOL_Y = [[13 * T, 15 * T]], YOL_X = [[12 * T, 14 * T], [33 * T, 35 * T]];
  function yolBekle(y, adim) {
    for (const [a, b] of y.yatay ? YOL_X : YOL_Y) {
      const kenar = y.dir > 0 ? a - 5 : b + 5;
      if ((y.pos - kenar) * y.dir > 0 || (y.pos + y.dir * adim - kenar) * y.dir <= 0) continue;
      return araclar.some((c) => { if (c.yatay === y.yatay || c.bos > 0 || c.x == null || c.sabit < a || c.sabit > b) return false; const L = aracBoy(c.tip, !c.yatay) / 2, d = (y.sabit - c.pos) * c.dir; return d > -(L + 18) && d < L + 24 + Math.max(30, c.hiz) * 1.7; });
    }
    return false;
  }
  // araçlar
  const SERIT = [{ yatay: true, sabit: 13.5 * T, dir: -1 }, { yatay: true, sabit: 14.5 * T, dir: 1 }, { yatay: false, sabit: 12.5 * T, dir: 1 }, { yatay: false, sabit: 13.5 * T, dir: -1 }, { yatay: false, sabit: 33.5 * T, dir: 1 }, { yatay: false, sabit: 34.5 * T, dir: -1 }];
  const ARABA_RENK = ['#4a5a7a', '#7a2a2a', '#d9d6de', '#2a2a30', '#3a6a5a', '#8a8a92', '#5a3a6a', '#b85a2a', '#2f4f7f'];
  const araclar = [];
  function aracTip() { const r = rnd(); return r < 0.5 ? 'sedan' : r < 0.72 ? 'taksi' : r < 0.82 ? 'minibus' : r < 0.9 ? 'eski' : 'motor'; }
  function aracYeni(s, pos, tip) { return { ...s, pos, tip: tip || aracTip(), renk: sec(ARABA_RENK), kutu: sec(['#e8483b', '#f0c419', '#2a9d8f']), hiz: 60, max: 70 + rnd() * 40, durdu: false, durT: 0 }; }
  // hayvanlar
  const kediler = [
    { x: 3.6 * T, y: 10.7 * T, ev: { x: 3.6 * T, y: 10.7 * T }, renk: '#d9822b', desen: 'tekir', durum: 'uyu', t: 14, yx: 1, adim: 0, seed: 1 },
    { x: 45.6 * T, y: 11.6 * T, ev: { x: 45 * T, y: 11.5 * T }, renk: '#1d1b22', renk2: '#0d0c10', durum: 'otur', t: 6, yx: -1, adim: 0, seed: 2 },
    { x: 42.6 * T, y: 18 * T, ev: { x: 42 * T, y: 19 * T }, renk: '#e9e4da', desen: 'alaca', durum: 'yuru', t: 3, yx: 1, adim: 0, seed: 3 },
    { x: 24.4 * T, y: 16.5 * T, ev: { x: 24 * T, y: 16.5 * T }, renk: '#8a8a92', desen: 'tekir', durum: 'otur', t: 8, yx: 1, adim: 0, seed: 4 },
  ];
  const kopek = { x: 9.5 * T, y: 16.8 * T, ev: { x: 9.5 * T, y: 16.8 * T }, durum: 'uyu', t: 25, yx: -1, adim: 0 };
  const guvercinler = [];
  for (let i = 0; i < 11; i++) { const x = (20 + rnd() * 6) * T, y = (22.15 + rnd() * 0.7) * T; guvercinler.push({ x, y, ev: { x, y }, h: 0, ucuyor: false, durum: 'yer', yx: rnd() < 0.5 ? -1 : 1, gagala: true, seed: rnd() * 10, renk: sec(['#8b93a6', '#7a8296', '#9ca3b4', '#6f7488', '#c9ccd6']), t: rnd() * 3 }); }
  const martilar = [];
  let martiT = 6;
  const ordekler = [{ a: 0, h: 0.32, erkek: true }, { a: 2.4, h: 0.27, erkek: false }];
  // parçacıklar
  const par = [];
  const parEkle = (p) => { if (par.length < 320) par.push(p); };
  const bulutlar = [{ x: 0, y: 6 * T, r: 260 }, { x: 700, y: 20 * T, r: 320 }, { x: 1300, y: 10 * T, r: 220 }];

  function ortamKur() {
    yayalar.length = 0; for (let i = 0; i < 10; i++) yayalar.push(yayaYeni(i));
    araclar.length = 0;
    araclar.push(aracYeni(SERIT[0], 8 * T), aracYeni(SERIT[0], 30 * T, 'otobus'), aracYeni(SERIT[1], 4 * T), aracYeni(SERIT[1], 26 * T, 'motor'), aracYeni(SERIT[1], 40 * T));
    araclar.push(aracYeni(SERIT[2], 5 * T), aracYeni(SERIT[3], 20 * T), aracYeni(SERIT[4], 12 * T), aracYeni(SERIT[5], 25 * T, 'motor'));
    araclar[1].renk = '#2a7d9c';
  }

  /* ---------- yol bulma (BFS) ---------- */
  // Otomatik yürüyüş tetik kapılarının önünden geçmemeye çalışır (hedef orası değilse)
  function yolBulKacin(sx, sy, hx, hy) {
    const duz = yolBul(sx, sy, hx, hy);
    if (!duz) return duz;
    const kac = [];
    for (const k of KAPILAR) { if (!['sosyal', 'riskli', 'bakkal'].includes(k.yer)) continue; const p = kapiDurak(k), r = BOLGE_R[k.yer] + 8;
      const ici = (x, y) => Math.hypot(x - p.x, y - p.y) < r;
      if (ici((hx + 0.5) * T, (hy + 0.5) * T) || ici((sx + 0.5) * T, (sy + 0.5) * T)) continue; kac.push(ici); }
    if (!kac.length || !duz.some(([x, y]) => kac.some((f) => f(x, y)))) return duz;
    const alt = yolBul(sx, sy, hx, hy, (x, y) => kac.some((f) => f((x + 0.5) * T, (y + 0.5) * T)));
    return alt && alt.length <= duz.length * 1.7 + 6 ? alt : duz;
  }
  function yolBul(sx, sy, hx, hy, engel) {
    if (!gecer(hx, hy)) {
      let best = null, bd = 1e9;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (gecer(hx + dx, hy + dy)) { const dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; best = [hx + dx, hy + dy]; } }
      if (!best) return null; [hx, hy] = best;
    }
    if (!gecer(sx, sy)) { for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) if (gecer(sx + dx, sy + dy)) { sx += dx; sy += dy; break; } }
    const k = (x, y) => y * MW + x, onceki = new Map([[k(sx, sy), -1]]), q = [[sx, sy]];
    let qi = 0;
    while (qi < q.length) {
      const [x, y] = q[qi++];
      if (x === hx && y === hy) break;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (!gecer(nx, ny) || onceki.has(k(nx, ny)) || (engel && engel(nx, ny))) continue;
        onceki.set(k(nx, ny), k(x, y)); q.push([nx, ny]);
      }
    }
    if (!onceki.has(k(hx, hy))) return null;
    const yol = []; let c = k(hx, hy);
    while (c !== -1 && c !== k(sx, sy)) { yol.push([(c % MW + 0.5) * T, (Math.floor(c / MW) + 0.5) * T]); c = onceki.get(c); }
    return yol.reverse();
  }

  /* ---------- durum, giriş ---------- */
  const Q = { seviye: 2, az: false, yuksek: false, gren: true, ton: true, golge: true, isik: true, tabelaParla: true, karakter: true };
  const W = { Q, durum: { faz: 'gun', saat: 8, hava: 'acik', istek: 30, alkol: false, hs: false }, kilit: false, cb: {}, tus: {}, yakin: null, joy: null };
  let cv, g, kam = { x: 0, y: 0, z: 1.4 }, son = 0, yagmur = [], fis = [], sinema = false;
  const dokunmatik = typeof matchMedia !== 'undefined' && matchMedia('(pointer:coarse)').matches;
  W.init = function (canvas, cb) {
    cv = canvas; g = cv.getContext('2d'); W.cb = cb || {};
    statikCiz(); ortamKur();
    for (let i = 0; i < 520; i++) yagmur.push({ x: Math.random(), y: Math.random(), v: 0.7 + Math.random() * 0.6 });
    window.addEventListener('keydown', (e) => {
      if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
      W.tus[e.key.toLowerCase()] = true;
      if ((e.key === 'e' || e.key === 'E' || e.key === 'Enter') && !W.kilit && W.yakin) { e.preventDefault(); W.etkiles(); }
    });
    window.addEventListener('keyup', (e) => { W.tus[e.key.toLowerCase()] = false; });
    window.addEventListener('blur', () => (W.tus = {}));
    let tekT = 0;
    cv.addEventListener('wheel', (e) => { if (W.kilit || sinema || e.ctrlKey) return; e.preventDefault(); const n = performance.now(); if (n - tekT < 140 || !e.deltaY) return; tekT = n; W.yaklas(e.deltaY < 0 ? 1 : -1); }, { passive: false });
    cv.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary) { oyuncu.yol = []; oyuncu.hedefCb = null; return; } // ikinci parmak: sayfa büyütülüyor, yürüme emri değil
      if (W.kilit || sinema) return;
      const r = cv.getBoundingClientRect();
      const wx = (e.clientX - r.left) / kam.z + kam.x, wy = (e.clientY - r.top) / kam.z + kam.y;
      const kd = kediler.find((k) => Math.hypot(k.x - wx, k.y - 5 - wy) < 16);
      if (kd) { kd.durum = kd.durum === 'uyu' ? 'otur' : kd.durum; kd.t = 5; kd.yx = oyuncu.x < kd.x ? -1 : 1; W.balon(kd, ['Miyav.', 'Mrrr...', 'Miyaaav!', '(Sırnaşıyor.)'][Math.floor(Math.random() * 4)], 2200); W.cb.dokun && W.cb.dokun('kedi'); return; }
      if (Math.hypot(kopek.x - wx, kopek.y - 10 - wy) < 18) { W.balon(kopek, kopek.durum === 'uyu' ? '(Bir gözünü açıp kapattı.)' : 'Hav!', 2200); W.cb.dokun && W.cb.dokun('kopek'); return; }
      const fg = FIGURAN.find((f) => f.alfa > 0.5 && Math.hypot(f.px - wx, f.py - 20 - wy) < 22);
      if (fg && !npcler.some((n) => Math.hypot(n.x - wx, n.y - 20 - wy) < 18)) {
        if (fg.id === 'bakkal') return W.git('bakkal', () => W.cb.kapi && W.cb.kapi('bakkal'));
        const L = FIGURAN_SOZ[fg.id] || FIGURAN_SOZ.genel; W.balon(fg, L[Math.floor(Math.random() * L.length)], 3200); W.cb.dokun && W.cb.dokun('figuran'); return;
      }
      const n = npcler.find((n) => Math.hypot(n.x - wx, n.y - 20 - wy) < 24);
      if (n) return W.gitNokta(n.x, n.y + 18, () => W.cb.npc && W.cb.npc(n.id));
      const tx = Math.floor(wx / T), ty = Math.floor(wy / T);
      const kap = KAPILAR.find((k) => Math.abs(k.x - tx) <= (k.yer === 'park' || k.yer === 'riskli' ? 2 : 1) && Math.abs(k.y - ty) <= (k.yer === 'park' || k.yer === 'riskli' ? 2 : 1));
      const bina = BINALAR.find((b) => tx >= b.x && tx < b.x + b.w && ty >= b.y - (b.ustKapi ? 1 : 0) && ty < b.y + b.h);
      if (kap || bina) { const yer = kap ? kap.yer : bina.id; return W.git(yer, () => W.cb.kapi && W.cb.kapi(yer)); }
      W.gitNokta(wx, wy, null);
    });
    requestAnimationFrame(kare);
  };
  W.alkolTabela = (v) => { W.durum.alkol = v; };
  W.guncelle = (d) => { Object.assign(W.durum, d); if (d.gecmis) gorunus(d.gecmis, d.saglik); };
  W.kilik = kilik; W.gorunus = gorunus;
  W.sinema = (v) => { sinema = !!v; };
  // yakınlık: 0 = ekrana göre kendi ayarı; her adım tam piksele oturur
  W.gidilen = 0; W.yuruyor = () => oyuncu.hareket;
  W.zum = 0; W.yaklas = (y) => { const e = W.zum; W.zum = y === 0 ? 0 : Math.max(-2, Math.min(4, W.zum + y)); if (W.zum !== e && W.cb.zum) W.cb.zum(W.zum); };
  function olcek(cw, ch, dpr) {
    const a = dpr >= 2 ? 1 / dpr : dpr > 1 ? 1 / dpr : 1, dar = cw < 600, kat = (v, f) => f(v / a + (f === Math.floor ? 1e-6 : -1e-6)) * a;
    const dogal = Math.max(2, kat(Math.min(cw / ((dar ? 9 : 26) * 16), ch / (15 * 16)), Math.floor));
    return Math.max(kat(Math.max(cw / (MW * 16), ch / (MH * 16)), Math.ceil), Math.min(8, Math.max(1.5, dogal + (sinema ? 0 : W.zum) * Math.max(a, 0.5))));
  }
  W.npcAyarla = (L) => {
    npcler = L.map((n) => {
      const e = npcler.find((x) => x.id === n.id), D = NPC_TANIM[n.id];
      const o = Object.assign({}, D.o);
      if (n.id === 'kaan' && n.ayik) o.aks = ['kahve', 'sakal'];
      const yx = (n.x + 0.5) * T, yy = (n.y + 0.5) * T, ayni = e && Math.hypot(e.ev.x - yx, e.ev.y - yy) < 3 * T; // günün başka saatinde başka yerde olan, oraya yürümez; orada görünür
      return { id: n.id, ad: n.ad || D.ad, rol: n.rol || D.rol, renk: n.renk || D.renk, bag: n.bag, o, x: ayni ? e.x : yx, y: ayni ? e.y : yy, ev: { x: (n.x + 0.5) * T, y: (n.y + 0.5) * T }, adim: 0, hedef: null, bekle: Math.random() * 3, not: n.not, bak: 'on', yx: 1, selam: 0, yakindi: false };
    });
  };
  W.gitNokta = (wx, wy, cb) => {
    wx = Math.max(4, Math.min(MW * T - 4, wx)); wy = Math.max(4, Math.min(MH * T - 4, wy));
    const p = yolBulKacin(Math.floor(oyuncu.x / T), Math.floor(oyuncu.y / T), Math.floor(wx / T), Math.floor(wy / T));
    if (!p) return false;
    oyuncu.yol = p; oyuncu.hedefCb = cb; return true;
  };
  const ustKapi = (yer) => { const b = BINALAR.find((x) => x.id === yer); return !!(b && b.ustKapi); };
  const kapiDurak = (k) => ({ x: (k.x + 0.5) * T, y: (k.y + (ustKapi(k.yer) ? -0.5 : k.yer === 'park' || k.yer === 'riskli' ? 0.5 : 1.5)) * T });
  W.git = (yer, cb) => { const k = KAPILAR.find((x) => x.yer === yer); if (!k) return false; const hy = ustKapi(k.yer) ? k.y - 1 : k.yer === 'park' || k.yer === 'riskli' ? k.y : k.y + 1; const ok = W.gitNokta((k.x + 0.5) * T, (hy + 0.5) * T, cb); if (ok && !oyuncu.yol.length && cb) cb(); return ok; };
  W.isinlan = (yer) => { const k = KAPILAR.find((x) => x.yer === yer); if (!k) return; const p = kapiDurak(k); oyuncu.x = p.x; oyuncu.y = p.y; oyuncu.yol = []; izler.length = 0; };
  W.etkiles = () => { const y = W.yakin; if (!y) return; oyuncu.yol = []; if (y.tip === 'kapi') W.cb.kapi && W.cb.kapi(y.yer); else W.cb.npc && W.cb.npc(y.id); };
  W.ekranKonum = (wx, wy) => { const r = cv.getBoundingClientRect(); return { x: r.left + (wx - kam.x) * kam.z, y: r.top + (wy - kam.y) * kam.z }; };
  W.oyuncuEkran = () => W.ekranKonum(oyuncu.x, oyuncu.y - 40);
  // denetim için: bir mekânın tabelası ekranda nerede, yoldaki araçlar nerede (dünya birimi)
  W.tabelaEkran = (yer) => { const tb = [...TABELALAR, parkTabela].find((q) => q.yer === yer); if (!tb) return null; const c = tabelaTuval(tb, false), a = W.ekranKonum(tb.x * 2 - c.width, tb.y * 2 - c.height); return { x: a.x, y: a.y, w: c.width * 2 * kam.z, h: c.height * 2 * kam.z }; };
  W.yayalar = () => yayalar.filter((y) => y.alfa > 0.5 && y.x != null).map((y) => ({ x: y.x, y: y.y, yatay: y.yatay }));
  W.sar = (sn, dt, f) => { for (let q = 0; q < sn; q += dt) { npcGuncelle(dt); aracGuncelle(dt); if (f) f(); } }; // sokağı çizmeden ileri sarar
  W.trafik = () => araclar.map((a, id) => ({ a, id })).filter(({ a }) => a.x != null && !(a.bos > 0)).map(({ a, id }) => { const b = PX.ARAC_BOY[a.tip] || PX.ARAC_BOY.sedan; return { id, x: a.x, y: a.y, w: (a.yatay ? b[0] : b[2]) * 2, h: a.yatay ? 20 : b[3] * 2, yatay: a.yatay, tip: a.tip }; });
  // ayakucunda durur: tabelayı ve yüzleri örtmez; önceki fısıltının üstüne binmez
  W.fisilti = (metin) => { let y = oyuncu.y + 50 + Math.random() * 14; while (fis.some((f) => Math.abs(f.y - y) < 24)) y += 26; fis.push({ t: metin, x: oyuncu.x + (Math.random() * 120 - 60), y, b: performance.now() }); };

  /* ---------- zaman / ışık ---------- */
  const isikSaat = () => MV.ton(W.durum, sinema);
  const karanlik = () => isikSaat().k;
  const gecePct = () => Math.max(0, Math.min(1, (karanlik() - 0.22) * 2.2));

  /* ---------- güncelleme ---------- */
  function hareket(dt) {
    if (W.kilit || sinema) { oyuncu.hareket = false; return; }
    const HZ = oyuncu.hiz * (W.durum.skuter ? 1.6 : 1), x0 = oyuncu.x, y0 = oyuncu.y;
    let dx = 0, dy = 0;
    const k = W.tus;
    if (k.arrowleft || k.a) dx -= 1; if (k.arrowright || k.d) dx += 1; if (k.arrowup || k.w) dy -= 1; if (k.arrowdown || k.s) dy += 1;
    if (W.joy && Math.hypot(W.joy.x, W.joy.y) > 0.18) { dx = W.joy.x; dy = W.joy.y; }
    let hx = 0, hy = 0, hareketli = false;
    if (dx || dy) {
      oyuncu.yol = []; oyuncu.hedefCb = null;
      const l = Math.max(1, Math.hypot(dx, dy)); dx /= l; dy /= l;
      const nx = oyuncu.x + dx * HZ * dt, ny = oyuncu.y + dy * HZ * dt;
      if (gecer(Math.floor(nx / T), Math.floor(oyuncu.y / T))) oyuncu.x = nx;
      if (gecer(Math.floor(oyuncu.x / T), Math.floor(ny / T))) oyuncu.y = ny;
      hx = dx; hy = dy; hareketli = true;
    } else if (oyuncu.yol.length) {
      const [tx, ty] = oyuncu.yol[0];
      const ddx = tx - oyuncu.x, ddy = ty - oyuncu.y, dd = Math.hypot(ddx, ddy), st = HZ * (oyuncu.yol.length > 8 ? 2.1 : 1.3) * dt;
      if (dd <= st) { oyuncu.x = tx; oyuncu.y = ty; oyuncu.yol.shift(); if (!oyuncu.yol.length && oyuncu.hedefCb) { const cb = oyuncu.hedefCb; oyuncu.hedefCb = null; setTimeout(cb, 60); } }
      else { oyuncu.x += (ddx / dd) * st; oyuncu.y += (ddy / dd) * st; }
      hx = ddx; hy = ddy; hareketli = true;
    }
    oyuncu.hareket = hareketli;
    if (hareketli && !W.durum.skuter) W.gidilen += Math.hypot(oyuncu.x - x0, oyuncu.y - y0) / T; // akıllı saatin adımı: yürünen kare
    if (hareketli) {
      if (Math.abs(hx) > Math.abs(hy) * 0.8) { oyuncu.bak = 'yan'; oyuncu.yx = Math.sign(hx) || oyuncu.yx; } else oyuncu.bak = hy > 0 ? 'on' : 'arka';
      oyuncu.adim += dt * 11; izler.push({ x: oyuncu.x, y: oyuncu.y }); if (izler.length > 140) izler.shift();
    }
  }
  const bakis = (o, dx, dy) => { if (Math.abs(dx) > Math.abs(dy) * 0.8) { o.bak = 'yan'; o.yx = Math.sign(dx) || 1; } else o.bak = dy > 0 ? 'on' : 'arka'; };
  function npcGuncelle(dt) {
    for (const n of npcler) {
      const pd = Math.hypot(n.x - oyuncu.x, n.y - oyuncu.y);
      if (pd < 95) { if (!n.yakindi) { n.yakindi = true; if (['partner', 'kaan', 'sponsor'].includes(n.id)) n.selam = 1.6; } bakis(n, oyuncu.x - n.x, oyuncu.y - n.y); n.hareket = false; n.selam = Math.max(0, n.selam - dt); continue; }
      if (pd > 140) n.yakindi = false;
      n.selam = 0;
      if (n.bekle > 0) { n.bekle -= dt; n.hareket = false; continue; }
      if (!n.hedef) { const a = Math.random() * 7; n.hedef = { x: n.ev.x + Math.cos(a) * 16, y: n.ev.y + Math.sin(a) * 8 }; }
      const dx = n.hedef.x - n.x, dy = n.hedef.y - n.y, dd = Math.hypot(dx, dy);
      if (dd < 2 || !gecer(Math.floor(n.hedef.x / T), Math.floor(n.hedef.y / T))) { n.hedef = null; n.bekle = 1.5 + Math.random() * 3.5; n.hareket = false; continue; }
      n.x += (dx / dd) * 26 * dt; n.y += (dy / dd) * 26 * dt; n.adim += dt * 8; n.hareket = true; bakis(n, dx, dy);
    }
    for (const f of FIGURAN) {
      const on = f.aktif(W.durum);
      f.alfa = Math.max(0, Math.min(1, f.alfa + (on ? dt : -dt) * 1.5));
      if (f.gezer && f.alfa > 0) {
        if (f.bekle > 0) { f.bekle -= dt; f.hareket = false; }
        else { f.px += f.yon * 22 * dt; f.adim += dt * 8; f.hareket = true; f.yx = f.yon; if (f.px < f.gezer[0] * T || f.px > f.gezer[1] * T) { f.yon *= -1; f.bekle = 2 + Math.random() * 3; } if (Math.random() < dt * 0.3) f.bekle = 1.5 + Math.random() * 2; }
      }
    }
    const d = W.durum, s = d.saat || 8, gece = karanlik() > 0.45;
    for (const k of KOLTUK) {
      let ihtimal = 0;
      if (k.yer === 'park') ihtimal = gece ? 0.08 : s < 18 ? 0.35 : 0.2;
      if (k.yer === 'teras') ihtimal = gece || s >= 18 ? 0.85 : s >= 12 ? 0.35 : 0;
      if (k.yer === 'durak') ihtimal = gece ? 0.1 : 0.4;
      if (d.faz === 'gece' || d.faz === 'olay') ihtimal *= k.yer === 'teras' ? 1 : 0.3;
      const hedef = PX.R(k.seed * 13.7 + Math.floor((d.gun || 1) * 3 + s / 3)) < ihtimal;
      k.alfa = Math.max(0, Math.min(1, k.alfa + (hedef ? dt : -dt) * 1.2));
    }
    // yayalar
    const yogun = Math.round((gece ? 4 : s < 10 || (s >= 17 && s < 20) ? 10 : 7) * (Q.az ? 0.6 : 1));
    for (const y of yayalar) {
      const gorunur = y.sira < yogun;
      y.alfa = Math.max(0, Math.min(1, y.alfa + (gorunur ? dt : -dt) * 0.8));
      if (y.bekle > 0) { y.bekle -= dt; y.hareket = false; continue; }
      if (yolBekle(y, y.hiz * dt)) { y.bekle = 0.25; y.hareket = false; continue; }
      y.pos += y.dir * y.hiz * dt; y.adim += dt * (y.hiz / 4); y.hareket = true;
      const yolda = (y.yatay ? YOL_X : YOL_Y).some(([a, b]) => y.pos > a - 8 && y.pos < b + 8);
      if (!yolda && Math.random() < dt * 0.05) { y.bekle = 1.5 + Math.random() * 3; if (!y.o.aks.includes('telefon') && Math.random() < 0.5) { y.o.aks.push('telefon'); y.telT = y.bekle + 4; } }
      if (y.telT != null) { y.telT -= dt; if (y.telT < 0) { y.o.aks = y.o.aks.filter((a) => a !== 'telefon'); y.telT = null; } }
      const boy = (y.yatay ? MW : MH) * T;
      if (y.pos < -30 || y.pos > boy + 30) { const yeni = yayaYeni(y.sira); Object.assign(y, yeni, { pos: y.dir > 0 ? -25 : boy + 25, dir: y.dir, yatay: y.yatay, sabit: y.sabit, alfa: y.alfa }); }
      // köşede dön
      const yx = y.yatay ? y.pos : y.sabit, yy = y.yatay ? y.sabit : y.pos;
      if (y.donT > 0) y.donT -= dt;
      else if (y.yatay) { const kol = VSERIT.find((v) => Math.abs(v * T - yx) < 2); if (kol != null) { y.donT = 1.5; if (Math.random() < 0.25) { y.yatay = false; y.sabit = kol * T; y.pos = yy; y.dir = Math.random() < 0.5 ? -1 : 1; y.donT = 3; } } }
      else { const sat = HSERIT.find((v) => Math.abs(v * T - yy) < 2); if (sat != null) { y.donT = 1.5; if (Math.random() < 0.3) { y.yatay = true; y.sabit = sat * T; y.pos = yx; y.dir = Math.random() < 0.5 ? -1 : 1; y.donT = 3; } } }
      y.x = y.yatay ? y.pos : y.sabit; y.y = y.yatay ? y.sabit : y.pos;
      y.bak = y.yatay ? 'yan' : y.dir > 0 ? 'on' : 'arka'; y.yx = y.yatay ? y.dir : 1;
    }
  }
  const KAVSAK = [12, 33].map((x) => ({ x0: x * T, x1: (x + 2) * T, y0: 13 * T, y1: 15 * T, yon: null, bos: 0 }));
  // ön tamponun kavşağa uzaklığı; yaklaşmıyorsa ya da kavşağı bitirdiyse null
  function kavsakUzak(a, K) {
    if (a.bos > 0 || a.x == null || (!a.yatay && !(a.sabit > K.x0 && a.sabit < K.x1))) return null;
    const L = aracBoy(a.tip, !a.yatay), u = ((a.yatay ? (a.dir > 0 ? K.x0 : K.x1) : a.dir > 0 ? K.y0 : K.y1) - (a.pos + (a.dir * L) / 2)) * a.dir; return u > 112 || u < -(L + 2 * T) ? null : u;
  }
  const donulmez = (a, u) => u <= 30 + a.hiz * 0.3; // durma çizgisini geçti ya da artık duramaz: önünden yaya geçse bile kavşak onundur
  function aracGuncelle(dt) {
    for (const K of KAVSAK) {
      const L = araclar.map((a) => [a, kavsakUzak(a, K)]).filter((q) => q[1] != null), ic = L.filter(([a, u]) => donulmez(a, u));
      if (ic.length) { K.bos = 0; if (K.yon == null || !ic.some(([a]) => a.yatay === K.yon)) K.yon = ic[0][0].yatay; } else { K.bos += dt; if (K.bos > 0.6) K.yon = null; }
      if (K.yon == null) { const s = L.filter(([a, u]) => u < 60 || a.hiz > 12).sort((p, q) => (q[0].sira || 0) - (p[0].sira || 0) || p[1] - q[1])[0]; if (s) { K.yon = s[0].yatay; K.bos = 0; } } // en çok bekleyen önce geçer
    }
    const gece = karanlik() > 0.45, s = W.durum.saat || 8;
    const insanlar = [oyuncu, ...yayalar.filter((y) => y.alfa > 0.3)];
    for (const a of araclar) {
      const boy = (a.yatay ? MW : MH) * T, L = aracBoy(a.tip, !a.yatay);
      let hedef = a.max;
      for (const b of araclar) { if (b === a || b.yatay !== a.yatay || b.sabit !== a.sabit) continue; const d = (b.pos - a.pos) * a.dir; const min = (L + aracBoy(b.tip, !b.yatay)) / 2 + 10; if (d > 0 && d < min + 40) hedef = Math.min(hedef, Math.max(0, (d - min) * 2.2)); }
      for (const p of insanlar) { const along = a.yatay ? p.x : p.y, perp = a.yatay ? p.y : p.x; const gecen = p.hareket && p.yatay === !a.yatay, u = (a.sabit - perp) * (p.dir || 1); /* şeride doğru yürüyen yaya */ if (gecen ? u < -15 || u > 36 : Math.abs(u) > 15) continue; const d = (along - a.pos) * a.dir; if (d > 0 && d < L / 2 + 44 + a.hiz * 0.4) hedef = Math.min(hedef, Math.max(0, (d - L / 2 - 14) * 2)); }
      let bekler = false; for (const K of KAVSAK) { const u = kavsakUzak(a, K); if (u == null || K.yon == null || K.yon === a.yatay || donulmez(a, u)) continue; hedef = Math.min(hedef, Math.max(0, (u - 44) * 1.8)); bekler = true; }
      a.sira = bekler ? (a.sira || 0) + dt : 0;
      if (a.tip === 'otobus' && a.yatay && a.dir < 0 && !gece) { const dur = 29.6 * T, d = (dur - a.pos) * a.dir; if (!a.durdu && d > -6 && d < 90) { hedef = Math.min(hedef, Math.max(0, d * 1.6)); if (Math.abs(d) < 8 && a.hiz < 6) { a.durT += dt; if (a.durT > 4) { a.durdu = true; a.durT = 0; } } } }
      a.hiz += (hedef - a.hiz) * Math.min(1, dt * (hedef < a.hiz ? 4 : 1.4));
      a.pos += a.dir * a.hiz * dt;
      if (a.pos > boy + 70 || a.pos < -70) {
        a.pos = a.dir > 0 ? -60 : boy + 60; a.durdu = false;
        if (a.tip !== 'otobus') { a.tip = gece && rnd() < 0.18 ? 'polis' : rnd() < 0.03 ? 'ambulans' : aracTip(); a.renk = sec(ARABA_RENK); a.max = 70 + rnd() * 40; if (a.tip === 'polis') a.max = 90; }
        if (gece && rnd() < 0.3) a.bos = (a.bos || 0) + 3; // gece trafiği seyrek
      }
      if (a.bos > 0) { a.bos -= dt; }
      a.x = a.yatay ? a.pos : a.sabit; a.y = a.yatay ? a.sabit : a.pos;
      void s;
    }
  }
  function hayvanGuncelle(dt, t) {
    for (const k of kediler) {
      k.t -= dt;
      const pd = Math.hypot(k.x - oyuncu.x, k.y - oyuncu.y);
      if (k.durum !== 'uyu' && pd < 50) { k.yx = oyuncu.x < k.x ? -1 : 1; if (k.durum === 'yuru') { k.durum = 'otur'; k.t = 3; } if (!k.miyav && Math.random() < 0.006) { k.miyav = true; W.balon(k, 'Miyav?', 1800); } }
      if (pd > 120) k.miyav = false;
      if (k.durum === 'yuru' && k.hedef) {
        const dx = k.hedef.x - k.x, dy = k.hedef.y - k.y, dd = Math.hypot(dx, dy);
        if (dd < 2) { k.durum = 'otur'; k.t = 3 + Math.random() * 5; k.hedef = null; }
        else { k.x += (dx / dd) * 20 * dt; k.y += (dy / dd) * 20 * dt; k.adim += dt * 10; if (Math.abs(dx) > 0.5) k.yx = Math.sign(dx); }
      }
      if (k.t < 0) {
        const r = Math.random();
        if (r < 0.35) { k.durum = 'uyu'; k.t = 12 + Math.random() * 18; }
        else if (r < 0.65) { k.durum = 'otur'; k.t = 4 + Math.random() * 6; }
        else { const a = Math.random() * 7, hx = k.ev.x + Math.cos(a) * 60, hy = k.ev.y + Math.sin(a) * 22; if (gecer(Math.floor(hx / T), Math.floor(hy / T))) { k.durum = 'yuru'; k.hedef = { x: hx, y: hy }; k.t = 12; } else k.t = 1; }
      }
    }
    // köpek
    kopek.t -= dt;
    if (kopek.durum === 'yuru' && kopek.hedef) { const dx = kopek.hedef.x - kopek.x, dy = kopek.hedef.y - kopek.y, dd = Math.hypot(dx, dy); if (dd < 2) { kopek.durum = 'otur'; kopek.t = 4; kopek.hedef = null; } else { kopek.x += (dx / dd) * 24 * dt; kopek.y += (dy / dd) * 24 * dt; kopek.adim += dt * 9; kopek.yx = Math.sign(dx) || kopek.yx; } }
    if (kopek.t < 0) { if (kopek.durum === 'uyu' && Math.random() < 0.5) { const hx = kopek.ev.x + (Math.random() * 2 - 1) * 40, hy = kopek.ev.y + (Math.random() * 2 - 1) * 12; kopek.durum = 'yuru'; kopek.hedef = { x: hx, y: hy }; kopek.t = 10; } else { kopek.durum = 'uyu'; kopek.t = 20 + Math.random() * 30; } }
    // güvercinler
    const tehlike = [oyuncu, ...yayalar.filter((y) => y.alfa > 0.5), kopek];
    for (const p of guvercinler) {
      if (p.durum === 'yer') {
        p.t -= dt; if (p.t < 0) { p.t = 1 + Math.random() * 3; p.x += (Math.random() * 2 - 1) * 6; p.yx = Math.random() < 0.5 ? -1 : 1; p.gagala = Math.random() < 0.7; }
        const k = tehlike.find((q) => Math.hypot(q.x - p.x, q.y - p.y) < 52);
        if (k) { p.durum = 'kac'; p.ucuyor = true; const a = Math.atan2(p.y - k.y, p.x - k.x) + (Math.random() - 0.5); p.vx = Math.cos(a) * 110; p.vy = Math.sin(a) * 60 - 30; p.yx = Math.sign(p.vx) || 1; p.t = 3 + Math.random() * 3; }
      } else if (p.durum === 'kac') {
        p.x += p.vx * dt; p.y += p.vy * dt; p.h = Math.min(70, p.h + 70 * dt); p.t -= dt;
        if (p.t < 0) { p.durum = 'don'; p.hed = { x: p.ev.x + (Math.random() * 2 - 1) * 20, y: p.ev.y + (Math.random() * 2 - 1) * 6 }; }
      } else {
        const dx = p.hed.x - p.x, dy = p.hed.y - p.y, dd = Math.hypot(dx, dy);
        if (dd < 3) { p.durum = 'yer'; p.ucuyor = false; p.h = 0; p.t = 2; }
        else { const v = Math.min(100, dd * 1.5 + 20); p.x += (dx / dd) * v * dt; p.y += (dy / dd) * v * dt; p.h = Math.max(0, Math.min(p.h, dd * 0.5)); p.yx = Math.sign(dx) || p.yx; }
      }
    }
    // martılar
    martiT -= dt;
    if (martiT < 0) { martiT = 14 + Math.random() * 22; const n = 1 + Math.floor(Math.random() * 3), sag = Math.random() < 0.5, y0 = (3 + Math.random() * 22) * T; for (let i = 0; i < n; i++) martilar.push({ x: sag ? -80 - i * 40 : MW * T + 80 + i * 40, y: y0 + i * 18, vx: (sag ? 1 : -1) * (85 + Math.random() * 30), vy: (Math.random() - 0.5) * 10, h: 90 + Math.random() * 40, yx: sag ? 1 : -1, ucuyor: true, seed: Math.random() * 10 }); }
    for (let i = martilar.length - 1; i >= 0; i--) { const m = martilar[i]; m.x += m.vx * dt; m.y += m.vy * dt; if (m.x < -200 || m.x > MW * T + 200) martilar.splice(i, 1); }
    // ördekler
    for (const o of ordekler) { o.a += dt * o.h; }
    void t;
  }
  function parcacikGuncelle(dt, t) {
    const kr = karanlik(), d = W.durum, s = d.saat || 8;
    const yay = (x, y, tip, ek) => parEkle(Object.assign({ x, y, vx: 0, vy: 0, t: 0, max: 2, tip, r: 2 }, ek));
    // bacalar
    for (const [bx, by] of M.BACALAR.map(([x, y]) => [x * 2, y * 2])) if (Math.random() < dt * 2.2) yay(bx + Math.random() * 4, by, 'duman', { vx: 8 + Math.random() * 4, vy: -12 - Math.random() * 6, max: 3.5, r: 3 });
    // rögar buharı
    if (kr > 0.25 || d.faz === 'sabah' || d.hava === 'yagmur') for (const [rx, ry] of [ROGAR[0], ROGAR[1]]) if (Math.random() < dt * 3) yay(rx * T + (Math.random() - 0.5) * 8, ry * T, 'buhar', { vx: 4, vy: -14 - Math.random() * 8, max: 2.6, r: 4 });
    // ateş varili
    if (kr > 0.4) { if (Math.random() < dt * 12) yay(40.6 * T + (Math.random() - 0.5) * 8, 24.9 * T - 18, 'kivilcim', { vx: (Math.random() - 0.5) * 12, vy: -30 - Math.random() * 30, max: 1 + Math.random() }); if (Math.random() < dt * 3) yay(40.6 * T, 24.9 * T - 22, 'duman', { vx: 6, vy: -16, max: 3, r: 4 }); }
    // sigara içenler
    for (const f of FIGURAN) if (f.alfa > 0.5 && f.o.aks.includes('sigara') && Math.random() < dt * 0.9) yay(f.px + (f.yx || 1) * 9, f.py - 30, 'sigdum', { vx: 3, vy: -9, max: 2.2, r: 1.5 });
    for (const n of npcler) if (n.o.aks.includes('sigara') && Math.random() < dt * 0.8) yay(n.x + 10, n.y - 33, 'sigdum', { vx: 3, vy: -9, max: 2.2, r: 1.5 });
    // meyhane müziği
    if ((s >= 17 || kr > 0.45) && Math.random() < dt * 0.9) yay(41.5 * T + (Math.random() - 0.5) * 30, 9.6 * T, 'not', { vx: (Math.random() - 0.5) * 10, vy: -18, max: 2.6, ch: Math.random() < 0.5 ? '♪' : '♫' });
    // yapraklar
    if (Math.random() < dt * 0.9) { const a = AGACLAR[Math.floor(Math.random() * AGACLAR.length)]; yay((a[0] + 0.5) * T, (a[1] + 0.2) * T - 14, 'yaprak', { vx: 10 + Math.random() * 10, vy: 10 + Math.random() * 6, max: 3.5, rot: Math.random() * 6, renk: Math.random() < 0.5 ? '#c98a3a' : '#7aa04a' }); }
    // gölet halkası
    if (Math.random() < dt * 0.7) yay((GOLET.x + 0.6 + Math.random() * (GOLET.w - 1.2)) * T, (GOLET.y + 0.6 + Math.random() * (GOLET.h - 1.2)) * T, 'halka', { max: 1.6 });
    // yağmur sıçraması
    if (d.hava === 'yagmur' && cv) { const vw = cv.clientWidth / kam.z, vh = cv.clientHeight / kam.z; for (let i = 0; i < 4; i++) yay(kam.x + Math.random() * vw, kam.y + Math.random() * vh, 'damla', { max: 0.45 }); }
    // ses gölgesinin izi
    for (let i = par.length - 1; i >= 0; i--) { const p = par[i]; p.t += dt; if (p.t > p.max) { par.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; if (p.tip === 'yaprak') { p.rot += dt * 3; p.vx += Math.sin(t * 2 + p.rot) * 6 * dt; } if (p.tip === 'kivilcim') p.vy += 10 * dt; }
    for (const b of bulutlar) { b.x += dt * 9; if (b.x - b.r > MW * T) b.x = -b.r; }
  }
  const BOLGE_R = { sosyal: 120, riskli: 130, bakkal: 90, park: 130, destek: 90 };
  W.BOLGE_R = BOLGE_R;
  function yakinBul() {
    let en = null, ed = 1e9;
    for (const k of KAPILAR) {
      const p = kapiDurak(k), r = k.yer === 'park' || k.yer === 'riskli' ? 56 : 30, d = Math.hypot(p.x - oyuncu.x, p.y - oyuncu.y);
      if (d < r && d < ed) { ed = d; en = { tip: 'kapi', yer: k.yer, ad: (W.durum.yerAd && W.durum.yerAd[k.yer]) || k.ad, alt: (W.durum.yerAlt && W.durum.yerAlt[k.yer]) || YER_BILGI[k.yer][2], x: p.x, y: p.y }; }
    }
    for (const n of npcler) { const d = Math.hypot(n.x - oyuncu.x, n.y - oyuncu.y); if (d < 42 && d < ed) { ed = d; en = { tip: 'npc', id: n.id, ad: `${n.ad} ile konuş`, alt: n.rol, x: n.x, y: n.y - 30 }; } }
    // tetik bölgeleri: kapı önünden geçmek de bir şey yapar
    let bz = null;
    for (const k of KAPILAR) { if (!BOLGE_R[k.yer]) continue; const p = kapiDurak(k); if (Math.hypot(p.x - oyuncu.x, p.y - oyuncu.y) < BOLGE_R[k.yer]) { bz = k.yer; break; } }
    if (bz !== W.bolge) { W.bolge = bz; if (bz && W.cb.bolge) W.cb.bolge(bz); }
    const onceki = W.yakin && (W.yakin.yer || W.yakin.id), simdi = en && (en.yer || en.id);
    W.yakin = en;
    if (onceki !== simdi && W.cb.yakin) W.cb.yakin(en);
  }

  /* ================= PİKSEL ÇİZİM HATTI =================
     Dünya mantığı 'dünya birimi' (1 karo = 32) ile çalışır; çizim 'sanat pikseli' (1 karo = 16) ile yapılır.
     Düşük çözünürlüklü tampon tam sayı ölçekle, yumuşatmasız büyütülür; kamera alt piksel kaydırılır. */
  const A = 0.5;
  const P2 = (v) => Math.round(v * A);
  let lo = null, lc = null, lm = null, lx = null, vinyet = null;
  const perf = { s: 0, n: 0 };
  let isikSp = null; const renkSp = {};
  function isikSprite() {
    if (isikSp) return isikSp;
    const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d');
    const gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,.8)'); gr.addColorStop(0.75, 'rgba(255,255,255,.25)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    q.fillStyle = gr; q.fillRect(0, 0, 64, 64); isikSp = c; return c;
  }
  function renkSprite(rgb) {
    if (renkSp[rgb]) return renkSp[rgb];
    const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d');
    const gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.45, `rgba(${rgb},.45)`); gr.addColorStop(1, `rgba(${rgb},0)`);
    q.fillStyle = gr; q.fillRect(0, 0, 64, 64); renkSp[rgb] = c; return c;
  }
  // --- piksel ikonlar (tabelalar için) ---
  const IKON = {
    ev: ['0001000', '0011100', '0111110', '1111111', '0100010', '0101010', '0111110'],
    top: ['0011100', '0110110', '1101011', '1011101', '1101011', '0110110', '0011100'],
    plaza: ['0111110', '0101010', '0111110', '0101010', '0111110', '0101010', '0111110'],
    kadeh: ['1111111', '1000001', '0111110', '0011100', '0001000', '0001000', '0111110'],
    arti: ['0011100', '0011100', '1111111', '1111111', '1111111', '0011100', '0011100'],
    sepet: ['1000000', '1111111', '0111110', '0111110', '0011110', '0000000', '0100100'],
    agac: ['0011100', '0111110', '1111111', '1111111', '0111110', '0001000', '0001000'],
    sise: ['0001000', '0001000', '0011100', '0011100', '0011100', '0011100', '0011100'],
  };
  const tabelaOnb = new Map();
  function tabelaTuval(tb, yanik) {
    const k = tb.yazi + '|' + yanik + '|' + (tb.en || '') + tb.renk;
    if (tabelaOnb.has(k)) return tabelaOnb.get(k);
    const ust = /[İÖÜĞ]/.test(tb.yazi) ? 2 : 0, tw = PX.yaziGenislik(tb.yazi, false), iw = tb.ikon ? 10 : 0, w = Math.max(tb.en || 0, tw + iw + 8), h = tb.boy || 13 + ust, bas = tb.en ? Math.round((w - tw) / 2) : 4 + iw;
    const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d');
    const renk = tb.renk, sonuk = PX.kar(renk, '#3a3048', 0.55);
    q.fillStyle = PX.OUT; q.fillRect(0, 0, w, h);
    q.fillStyle = tb.boya ? '#3a2a22' : '#140d22'; q.fillRect(1, 1, w - 2, h - 2);
    q.fillStyle = yanik ? renk : sonuk; q.fillRect(1, 1, w - 2, 1); q.fillRect(1, h - 2, w - 2, 1); q.fillRect(1, 1, 1, h - 2); q.fillRect(w - 2, 1, 1, h - 2);
    const yazR = tb.boya ? renk : yanik ? renk : PX.kar(renk, '#9a90b0', 0.35);
    if (tb.ikon) { const ik = IKON[tb.ikon]; q.fillStyle = yazR; for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) if (ik[y][x] === '1') q.fillRect(4 + x, 3 + ust + y, 1, 1); }
    PX.yaz(q, tb.yazi, bas, tb.boy ? h - 9 : 3 + ust, yazR, false);
    tabelaOnb.set(k, c); return c;
  }
  function tabelaCiz(tb, gp, t) {
    let yanik = gp > 0.15 && !tb.boya;
    if (yanik && tb.titrek && Math.sin(t * 23 + Math.sin(t * 1.3) * 9) > 0.93) yanik = false;
    let c = tabelaTuval(tb, yanik); const x = Math.round(tb.x - c.width / 2), y = Math.round(tb.y - c.height / 2);
    // istek yüksekken tabela kısa bir an başka bir şey yazar
    const av = sinema || tb.boya ? null : MV.ayart(tb, W.durum.istek, t); if (av) { c = tabelaTuval({ yazi: av, renk: W.durum.aura || '#ff5dc8', en: c.width, boy: c.height }, true); yanik = true; gp = Math.max(gp, 0.7); }
    if (tb.direk) { lc.fillStyle = '#3a2a22'; lc.fillRect(x + 3, y + c.height, 1, 6); lc.fillRect(x + c.width - 4, y + c.height, 1, 6); }
    lc.drawImage(c, x, y);
    if (yanik && gp > 0.12 && !tb.direk) MV.yansima(lc, tb.x, tb.y + 34, c.width - 6, av ? W.durum.aura || '#ff5dc8' : tb.renk, gp, t, W.durum.hava === 'yagmur');
    if (yanik) { lc.globalCompositeOperation = 'lighter'; lc.globalAlpha = 0.3 * gp; for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) lc.drawImage(c, x + dx, y + dy); lc.globalAlpha = 1; lc.globalCompositeOperation = 'source-over'; }
  }
  // --- piksel elips (gölge / halka) ---
  function elips(cx, cy, rx, ry, renk, sadeceHat) {
    lc.fillStyle = renk;
    for (let j = -ry; j <= ry; j++) {
      const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + 0.35)) ** 2)));
      if (!sadeceHat || j === -ry || j === ry) lc.fillRect(cx - w, cy + j, w * 2 + 1, 1);
      else { lc.fillRect(cx - w, cy + j, 1, 1); lc.fillRect(cx + w, cy + j, 1, 1); }
    }
  }
  // --- karakter ---
  const kirpma = (seed, t) => ((t * 0.5 + seed * 1.7) % 4.3) < 0.12;
  // konuşulabilen kişi ve oyuncu renkli konturla ayrılır; yayalar sönük giyinir
  const konturOnb = new Map(), KONTUR8 = [[-1, -1], [1, -1], [-1, 1], [1, 1], [-1, 0], [1, 0], [0, -1], [0, 1]];
  function kontur(sayfa, renk) {
    let m = konturOnb.get(sayfa.c); if (!m) konturOnb.set(sayfa.c, (m = {})); if (m[renk]) return m[renk];
    const c = document.createElement('canvas'); c.width = sayfa.c.width; c.height = sayfa.c.height; const q = c.getContext('2d');
    q.drawImage(sayfa.c, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = renk; q.fillRect(0, 0, c.width, c.height); return (m[renk] = c);
  }
  const cizilen = [];
  function kisiCiz(o, wx, wy, kare, sol, alfa, t, vurgu, tekrar) {
    const s = PX.kisiSayfa(o), m = s.meta[kare] || s.meta.on0;
    const x = P2(wx), y = P2(wy);
    if (!tekrar) { cizilen.push({ o, wx, wy, kare, sol, alfa, vurgu, x, y }); elips(x, y, 6, 2, 'rgba(8,4,18,.38)'); }
    if (alfa != null && alfa < 1) lc.globalAlpha = alfa;
    const KW = PX.KW, KH = PX.KH;
    if (vurgu) { const k = kontur(s, vurgu); if (sol) { lc.save(); lc.translate(x, 0); lc.scale(-1, 1); } const bx = sol ? -9 : x - 9; for (const [dx, dy] of KONTUR8) lc.drawImage(k, m.i * KW, 0, KW, KH, bx + dx, y - 29 + dy, KW, KH); if (sol) lc.restore(); }
    if (sol) { lc.save(); lc.translate(x, 0); lc.scale(-1, 1); lc.drawImage(s.c, m.i * KW, 0, KW, KH, -9, y - 29, KW, KH); lc.restore(); }
    else lc.drawImage(s.c, m.i * KW, 0, KW, KH, x - 9, y - 29, KW, KH);
    if (m.goz && m.goz.length && kirpma(o.seed || 0, t)) { lc.fillStyle = o.ten; for (const [gx, gy] of m.goz) lc.fillRect(sol ? x + 8 - gx : x - 9 + gx, y - 29 + gy, 1, 1); }
    lc.globalAlpha = 1;
    return m;
  }
  // kiralık skuter: yandan tabla ve gidon, önden direk ve far, arkadan yalnız gidonun uçları görünür
  function skuterCiz(x, y, bak, sol) {
    const r = (dx, dy, w, h, c) => { lc.fillStyle = c; lc.fillRect(sol ? x - dx - w : x + dx, y + dy, w, h); };
    if (bak === 'yan') { r(-7, -2, 14, 3, PX.OUT); r(-6, -2, 11, 1, '#6fe0a0'); r(-6, -1, 11, 1, '#2f8f6a'); r(-8, -1, 3, 3, PX.OUT); r(-7, 0, 1, 1, '#8a8a99'); r(5, -1, 3, 3, PX.OUT); r(6, 0, 1, 1, '#8a8a99'); r(5, -14, 3, 13, PX.OUT); r(6, -13, 1, 12, '#c9c4d8'); r(3, -15, 5, 2, PX.OUT); r(4, -15, 2, 1, '#6fe0a0'); return; }
    if (bak === 'arka') { r(-6, -14, 12, 2, PX.OUT); r(-6, -14, 2, 1, '#6fe0a0'); r(4, -14, 2, 1, '#6fe0a0'); r(-2, -2, 4, 4, PX.OUT); r(-1, -1, 2, 1, '#ff5d7a'); return; }
    r(-3, -2, 6, 2, PX.OUT); r(-2, -2, 4, 1, '#6fe0a0'); r(-1, -13, 2, 12, PX.OUT); r(-1, -12, 1, 11, '#c9c4d8'); r(-6, -14, 12, 2, PX.OUT); r(-6, -14, 2, 1, '#6fe0a0'); r(4, -14, 2, 1, '#6fe0a0'); r(-1, -11, 2, 2, '#ffe9a0'); r(-1, -1, 2, 3, PX.OUT);
  }
  const yuruKare = (bak, adim, hareketli) => (bak === 'on' ? 'on' : bak === 'arka' ? 'arka' : 'yan') + (hareketli ? Math.floor(adim * 0.9) % 4 : 0);
  // --- lamba ---
  function lambaCiz(L, t, gp) {
    const x = P2(L.x), y = P2(L.y);
    lc.fillStyle = 'rgba(8,4,18,.3)'; lc.fillRect(x - 1, y, 4, 1);
    if (L.tip === 'park') {
      lc.fillStyle = '#24232b'; lc.fillRect(x, y - 16, 1, 16); lc.fillStyle = '#3d3c47'; lc.fillRect(x - 1, y - 16, 1, 16); lc.fillRect(x - 2, y - 2, 4, 2);
      lc.fillStyle = PX.OUT; lc.fillRect(x - 3, y - 22, 5, 6); lc.fillStyle = gp > 0.1 ? '#ffe6b0' : '#6a6878'; lc.fillRect(x - 2, y - 21, 3, 4);
      lc.fillStyle = '#2b2a33'; lc.fillRect(x - 3, y - 23, 5, 1); lc.fillRect(x - 1, y - 24, 1, 1);
      L.on = gp > 0.1; return;
    }
    const on = gp > 0.1 && !(L.bozuk && Math.sin(t * 17 + Math.sin(t * 3) * 4) > 0.3);
    lc.fillStyle = '#24232b'; lc.fillRect(x, y - 24, 1, 24); lc.fillStyle = '#3d3c47'; lc.fillRect(x - 1, y - 24, 1, 24); lc.fillRect(x - 2, y - 2, 4, 2);
    const yx = Math.sign(L.lx - L.x), yy = Math.sign(L.ly - L.y);
    const hx = x + yx * 3, hy = y - 25 + (yy < 0 ? -1 : 0);
    lc.fillStyle = '#2b2a33'; if (yx) lc.fillRect(Math.min(x, hx), y - 25, Math.abs(hx - x) + 1, 1);
    lc.fillStyle = PX.OUT; lc.fillRect(hx - 2, hy - 1, 5, 3); lc.fillStyle = '#4a4856'; lc.fillRect(hx - 1, hy - 1, 3, 1);
    lc.fillStyle = on ? '#fff0c8' : '#6a6878'; lc.fillRect(hx - 1, hy + 1, 3, 1);
    L.on = on; L.hx = hx; L.hy = hy + 1;
  }
  // polis ve ambulans tepe lambası sırayla yanar
  function polisCakar(a, t) { if (a.tip !== 'polis' && a.tip !== 'ambulans') return; const o = a.sx + Math.floor(a.sp.width / 2) - (a.tip === 'ambulans' && a.yatay ? 3 : 0), yan = Math.floor(t * 6) % 2, y = a.sy + (a.yatay || a.tip === 'ambulans' ? 1 : 8); lc.fillStyle = yan ? '#ff2b4a' : '#3a7bff'; lc.fillRect(yan ? o : o - 4, y, 4, 2); }
  function simitTezgahi(x, y, a) {
    lc.globalAlpha = a;
    elips(x, y + 1, 8, 2, 'rgba(8,4,18,.3)');
    lc.fillStyle = PX.OUT; lc.fillRect(x - 8, y - 14, 16, 13);
    lc.fillStyle = '#b8322e'; lc.fillRect(x - 7, y - 7, 14, 5); lc.fillStyle = '#d24a3e'; lc.fillRect(x - 7, y - 7, 14, 1);
    lc.fillStyle = '#9ec2dc'; lc.fillRect(x - 7, y - 13, 14, 6); lc.fillStyle = '#c8e0f0'; lc.fillRect(x - 7, y - 13, 14, 1);
    lc.fillStyle = '#c98a4a'; for (let i = 0; i < 4; i++) { lc.fillRect(x - 6 + i * 3, y - 11, 2, 1); lc.fillRect(x - 6 + i * 3, y - 9, 2, 1); lc.fillRect(x - 6 + i * 3, y - 10, 1, 1); lc.fillRect(x - 5 + i * 3, y - 10, 1, 1); }
    lc.fillStyle = '#1a1a1f'; lc.fillRect(x - 6, y - 2, 3, 3); lc.fillRect(x + 3, y - 2, 3, 3);
    lc.globalAlpha = 1;
  }
  // peşindeki Ses: akşam sahnesindeki dumanın küçüğü
  let golgeF = null;
  function sesCiz(x, y, a, t) {
    const SH = window.ADX_SAHNE; if (!SH) return; if (!golgeF) golgeF = SH.SesFig(66, 74);
    const c = golgeF.ciz({ t, renk: W.durum.sesRenk || [166, 120, 255], olcek: 0.34 + a * 0.16, poz: a > 0.6 ? 'cagir' : 'dur', agiz: 0.08, kirp: (t * 0.31) % 2.7 < 0.09 ? 1 : 0, bak: [Math.sign(oyuncu.x * A - x) * 0.6, 0.2], egil: Math.sin(t * 0.7) * 3 });
    elips(x, y + 1, 9, 3, 'rgba(8,3,18,.5)'); lc.globalAlpha = Math.min(1, 0.5 + a * 0.6); lc.drawImage(c, x - 33, y + 3 - 74); lc.globalAlpha = 1;
  }
  function vinyetCiz(cw, ch, guc) {
    if (!vinyet || vinyet.width !== cw || vinyet.height !== ch) {
      vinyet = document.createElement('canvas'); vinyet.width = cw; vinyet.height = ch; const q = vinyet.getContext('2d');
      const gr = q.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * 0.38, cw / 2, ch / 2, Math.max(cw, ch) * 0.78); gr.addColorStop(0, 'rgba(5,2,12,0)'); gr.addColorStop(1, 'rgba(5,2,12,.55)');
      q.fillStyle = gr; q.fillRect(0, 0, cw, ch);
    }
    g.globalAlpha = guc; g.drawImage(vinyet, 0, 0); g.globalAlpha = 1;
  }
  // --- ekran uzayı plakaları (piksel çerçeveli) ---
  const plakalar = [];
  function kutu(x, y, w, h, zemin, kenar, kalin) {
    const k = kalin || 2;
    g.fillStyle = kenar; g.fillRect(x + k, y, w - 2 * k, h); g.fillRect(x, y + k, w, h - 2 * k);
    g.fillStyle = zemin; g.fillRect(x + k, y + k, w - 2 * k, h - 2 * k);
  }
  function plaka(sx, sy, ad, rol, renk, opt) {
    opt = opt || {};
    g.save(); g.textBaseline = 'alphabetic';
    const fAd = `800 ${opt.kucuk ? 11 : 12.5}px system-ui`, fRol = `${opt.italik ? 'italic ' : ''}600 10.5px system-ui`;
    g.font = fAd; const wa = g.measureText(ad).width;
    g.font = fRol; const wr = rol ? g.measureText(rol).width : 0;
    const ipucu = opt.ipucu ? (dokunmatik ? 'DOKUN · KONUŞ' : 'E · KONUŞ') : null;
    g.font = '800 9.5px system-ui'; const wi = ipucu ? g.measureText(ipucu).width + 12 : 0;
    const barH = opt.bag != null && rol ? 8 : 0;
    const w = Math.ceil(Math.max(wa, wr, wi, barH ? 70 : 0) + 22 + (opt.not ? 14 : 0)), h = (rol ? 32 : 21) + barH + (ipucu ? 17 : 0);
    let x = Math.round(sx - w / 2), y = Math.round(sy - h - 8);
    for (const p of plakalar) if (x < p.x + p.w && x + w > p.x && y < p.y + p.h && y + h > p.y) y = p.y - h - 3;
    plakalar.push({ x, y, w, h });
    g.globalAlpha = opt.alfa == null ? 1 : opt.alfa;
    kutu(x, y, w, h, opt.soluk ? 'rgba(18,12,30,.82)' : 'rgba(14,9,26,.94)', opt.soluk ? '#4a4068' : renk, 2);
    g.fillStyle = renk; g.fillRect(x + 2, y + 2, 4, h - 4);
    g.fillStyle = opt.soluk ? '#4a4068' : renk; g.fillRect(sx - 3, y + h, 6, 2); g.fillRect(sx - 1, y + h + 2, 2, 2);
    g.font = fAd; g.fillStyle = opt.soluk ? '#d4cbe8' : '#ffffff'; g.fillText(ad, x + 11, y + 15);
    if (rol) { g.font = fRol; g.fillStyle = renk; g.fillText(rol, x + 11, y + 27); }
    if (opt.not) { const p = 0.6 + 0.4 * Math.sin(performance.now() / 160); g.fillStyle = `rgba(240,122,203,${p})`; g.fillRect(x + w - 14, y + 6, 8, 8); g.fillStyle = '#140d26'; g.fillRect(x + w - 12, y + 8, 4, 1); g.fillRect(x + w - 12, y + 10, 4, 1); }
    if (barH) { const by = y + 33, bw = w - 44; g.font = '700 8.5px system-ui'; g.fillStyle = '#a89cc8'; g.fillText('BAĞ', x + 11, by + 5); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 32, by, bw, 4); g.fillStyle = renk; g.fillRect(x + 32, by, Math.max(2, Math.round(bw * Math.max(0, Math.min(1, opt.bag / 100)))), 4); for (let i = 1; i < 5; i++) { g.fillStyle = 'rgba(14,9,26,.9)'; g.fillRect(x + 32 + Math.round(bw * i / 5), by, 1, 4); } }
    if (ipucu) { g.font = '800 9.5px system-ui'; const iw = g.measureText(ipucu).width + 12; g.fillStyle = renk; g.fillRect(x + 11, y + h - 16, iw, 12); g.fillStyle = '#140d26'; g.fillText(ipucu, x + 17, y + h - 7); }
    g.restore();
  }

  /* ---------- ana döngü ---------- */
  function kare(now) {
    requestAnimationFrame(kare);
    if (!cv || document.hidden || W.durdu) { son = now; return; }
    const dt = Math.min(0.05, (now - (son || now)) / 1000); son = now;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cw = cv.clientWidth, ch = cv.clientHeight;
    if (!cw || !ch) return;
    if (cv.width !== Math.round(cw * dpr) || cv.height !== Math.round(ch * dpr)) { cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); }
    const t = now / 1000;
    perf.s += dt; perf.n++;
    if (perf.s > 3) { const f = perf.n / perf.s; if (f < 38 && Q.seviye > 0) { Q.seviye--; if (Q.seviye === 0) Q.az = true; } perf.s = 0; perf.n = 0; }
    hareket(dt); npcGuncelle(dt); aracGuncelle(dt); hayvanGuncelle(dt, t); parcacikGuncelle(dt, t); yakinBul();
    // ---- ölçek ve kamera ----
    const Z = olcek(cw, ch, dpr);
    kam.z = Z * A;
    const vw = cw / kam.z, vh = ch / kam.z;
    let hx, hy;
    if (sinema) { hx = (0.5 + 0.5 * Math.sin(t * 0.035)) * (MW * T - vw); hy = 13.2 * T - vh / 2 + Math.sin(t * 0.05) * 60; }
    // kısa telefonda (adres çubuğu açıkken) kişi biraz aşağıda durur ki binanın tabelası üstteki kutuların altında kalmasın
    else { hx = oyuncu.x - vw / 2; hy = oyuncu.y - vh / 2 - (cw < 640 && cw < ch ? Math.max(0, Math.min(38, (700 - ch) * 0.2)) / kam.z : 0); }
    { const px = sinema ? 0 : PAYX * T, py = sinema ? 0 : PAYY * T; hx = Math.max(-px, Math.min(MW * T - vw + px, hx)); hy = Math.max(-py, Math.min(MH * T - vh + py, hy)); }
    const yum = sinema ? 0.8 : 6;
    kam.x += (hx - kam.x) * Math.min(1, dt * yum); kam.y += (hy - kam.y) * Math.min(1, dt * yum);
    if (kam.ilk == null || Math.hypot(hx - kam.x, hy - kam.y) > 1400) { kam.x = hx; kam.y = hy; kam.ilk = 1; }
    const aw = Math.ceil(cw / Z) + 2, ah = Math.ceil(ch / Z) + 2;
    if (!lo || lo.width !== aw || lo.height !== ah) { lo = document.createElement('canvas'); lo.width = aw; lo.height = ah; lc = lo.getContext('2d'); lc.imageSmoothingEnabled = false; }
    const ax = kam.x * A, ay = kam.y * A, ix = Math.floor(ax), iy = Math.floor(ay), fx = ax - ix, fy = ay - iy;
    const d = W.durum, ton = isikSaat(), kr = ton.k, gp = gecePct(), kar = d.hava === 'kar';
    const ruzgar = d.hava === 'yagmur' ? 2 : 1;
    const ek = (wx, wy, m) => { const x = wx * A, y = wy * A; return x > ix - m && x < ix + aw + m && y > iy - m && y < iy + ah + m; };

    // ---- zemin ----
    lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalAlpha = 1; lc.globalCompositeOperation = 'source-over';
    lc.fillStyle = '#0a0812'; lc.fillRect(0, 0, aw, ah);
    lc.setTransform(1, 0, 0, 1, -ix, -iy);
    if (ix < 0 || iy < 0 || ix + aw > statik.width || iy + ah > statik.height) {
      const ox = PAYX * 16, oy = PAYY * 16, sx = Math.max(0, ix + ox), sy = Math.max(0, iy + oy), ex = Math.min(cevre.width, ix + ox + aw), ey = Math.min(cevre.height, iy + oy + ah);
      if (ex > sx && ey > sy) { const cc = (k, al) => { lc.globalAlpha = al; lc.drawImage(k, sx, sy, ex - sx, ey - sy, sx - ox, sy - oy, ex - sx, ey - sy); lc.globalAlpha = 1; }; if (kar) cc(cevreK || (cevreK = MV.karCevre(cevreG || (cevreG = MV.gunduzKatman(cevre)))), 1); else { cc(cevre, 1); if (ton.gunduz > 0.02) cc(cevreG || (cevreG = MV.gunduzKatman(cevre)), ton.gunduz); } }
    }
    { const sx = Math.max(0, ix), sy = Math.max(0, iy), ex = Math.min(statik.width, ix + aw), ey = Math.min(statik.height, iy + ah); if (ex > sx && ey > sy) {
        const zc = (k, al) => { lc.globalAlpha = al; lc.drawImage(k, sx, sy, ex - sx, ey - sy, sx, sy, ex - sx, ey - sy); lc.globalAlpha = 1; };
        if (kar) { if (!karK) karK = MV.karKatman(gunK || (gunK = MV.gunduzKatman(statik)), M); zc(karK, 1); }
        else { zc(statik, 1); if (ton.gunduz > 0.02) zc(gunK || (gunK = MV.gunduzKatman(statik)), ton.gunduz); }
      } }
    if (d.hava !== 'yagmur' && d.hava !== 'sis' && d.hava !== 'bulut') MV.golgeler(lc, TUM_BINALAR, AGACLAR, ton);
    if (d.hava === 'yagmur') MV.suCiz(lc, M, ek, gp, t);
    // karda ayak izlerin
    if (kar && !sinema) for (let i = Math.max(0, izler.length - 170); i < izler.length; i += 5) { const z = izler[i]; lc.fillStyle = 'rgba(96,112,160,.55)'; lc.fillRect(P2(z.x) + (i % 10 ? 1 : -2), P2(z.y) + (i % 10 ? 1 : 0), 2, 1); }
    if (d.hava === 'yagmur') { lc.fillStyle = 'rgba(20,30,60,.14)'; lc.fillRect(ix, iy, aw, ah); }
    // bulut gölgeleri
    if (kr < 0.35 && d.hava !== 'sis' && d.hava !== 'yagmur') { const al = d.hava === 'bulut' ? 0.16 : 0.09; for (const b of bulutlar) { const bx = P2(b.x), by = P2(b.y), br = P2(b.r); lc.globalAlpha = al; lc.drawImage(renkSprite('10,8,30'), bx - br, by - br, br * 2, br * 2); } lc.globalAlpha = 1; }
    // gölet parıltısı ve ördekler
    { const cx = (GOLET.x + GOLET.w / 2) * 16, cy = (GOLET.y + GOLET.h / 2) * 16;
      for (let i = 0; i < 6; i++) { const px = Math.round(cx - 24 + ((t * 6 + i * 11) % 48)), py = Math.round(cy - 14 + i * 5); if (Math.abs(px - cx) / 30 + Math.abs(py - cy) / 22 < 1) { lc.fillStyle = i % 2 ? '#7fb8d0' : '#5a9ab8'; lc.fillRect(px, py, 2 + (i % 2), 1); } }
      for (const o of ordekler) { const x = Math.round(cx + Math.cos(o.a) * 20), y = Math.round(cy + Math.sin(o.a) * 11); const sp = PX.hayvan('ordek', 'yuz', null, o.erkek ? 'erkek' : 'disi'), sag = -Math.sin(o.a) > 0; lc.fillStyle = 'rgba(190,225,245,.35)'; lc.fillRect(x - 5, y + 1, 10, 1); if (sag) lc.drawImage(sp, x - 5, y - 6); else { lc.save(); lc.translate(x, 0); lc.scale(-1, 1); lc.drawImage(sp, -5, y - 6); lc.restore(); } } }
    // istek çağrısı (arka sokak)
    const rp = { x: 42 * T, y: 26 * T }, pul = 0.5 + 0.5 * Math.sin(t * (1.5 + d.istek / 30)), ra = Math.max(0, (d.istek - 25) / 110) * (0.6 + 0.4 * pul);
    if (ra > 0 && !sinema) { const r = P2(110 + d.istek); lc.globalAlpha = Math.min(1, ra * 0.8); lc.drawImage(renkSprite('255,110,40'), P2(rp.x) - r, P2(rp.y) - r, r * 2, r * 2); lc.globalAlpha = 1; }
    // kapı işaretleri
    if (!sinema) for (const k of KAPILAR) {
      const p = kapiDurak(k), on = W.yakin && W.yakin.yer === k.yer, buyuk = k.yer === 'park' || k.yer === 'riskli';
      const x = P2(p.x), y = P2(p.y) + 2, rx = (buyuk ? 10 : 7) + (on ? 1 : 0), ry = Math.round(rx * 0.45);
      if (on) elips(x, y, rx, ry, `rgba(240,122,203,${0.65 + 0.35 * Math.sin(t * 6)})`, true);
      else { lc.fillStyle = 'rgba(201,176,255,.45)'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + t * 0.6; lc.fillRect(Math.round(x + Math.cos(a) * rx), Math.round(y + Math.sin(a) * ry), 1, 1); } }
    }
    // yürüme yolu
    if (oyuncu.yol.length && !sinema) {
      lc.fillStyle = 'rgba(201,176,255,.55)';
      for (let i = 1; i < oyuncu.yol.length; i += 2) { const [px, py] = oyuncu.yol[i]; lc.fillRect(P2(px), P2(py) + 3, 1, 1); }
      const [ex, ey] = oyuncu.yol[oyuncu.yol.length - 1]; elips(P2(ex), P2(ey) + 3, 5 + Math.round(Math.sin(t * 8)), 2, 'rgba(201,176,255,.85)', true);
    }
    // ayak halkaları
    if (!sinema) elips(P2(oyuncu.x), P2(oyuncu.y) + 1, 8, 3, 'rgba(201,176,255,.8)', true);
    for (const n of npcler) elips(P2(n.x), P2(n.y) + 1, 8, 3, n.renk + 'dd', true);
    // gölgeler: martı ve güvercin
    for (const m of martilar) if (ek(m.x, m.y, 20)) elips(P2(m.x) + 6, P2(m.y) + 3, 4, 1, 'rgba(8,4,18,.22)');
    for (const p of guvercinler) if (p.h > 2 && ek(p.x, p.y, 10)) elips(P2(p.x) + 2, P2(p.y) + 1, 2, 1, 'rgba(8,4,18,.22)');

    // ---- y sıralı nesneler ----
    const L = []; cizilen.length = 0;
    for (const [x, y, tip] of AGACLAR) {
      const px = (x + 0.5) * T, py = (y + 0.8) * T; if (!ek(px, py, 40)) continue;
      L.push({ y: py, f: () => {
        const bx = P2(px), by = P2(py), sp0 = PX.agac(tip, x * 7 + y), sp = kar ? MV.karAgac(sp0) : sp0, sal = Math.round(Math.sin(t * 1.1 + x * 0.7) * ruzgar * 0.7);
        elips(bx + 3, by, Math.round(sp.width * 0.34), 3, 'rgba(8,4,18,.32)');
        lc.fillStyle = PX.OUT; lc.fillRect(bx - 2, by - 8, 5, 9); lc.fillStyle = '#5a3e2a'; lc.fillRect(bx - 1, by - 8, 3, 8); lc.fillStyle = '#6e4e36'; lc.fillRect(bx - 1, by - 8, 1, 8); lc.fillStyle = '#3e2a1c'; lc.fillRect(bx + 1, by - 8, 1, 8);
        const ort = !sinema && onemli.some((n) => n.y < py && Math.abs(n.x - px) < sp.width * 0.9 && py - n.y < (sp.height + 6) * 2); if (ort) lc.globalAlpha = 0.45;
        lc.drawImage(sp, bx - Math.floor(sp.width / 2) + sal, by - 6 - sp0.dip); lc.globalAlpha = 1;
      } });
    }
    for (const lp of LAMBALAR) if (ek(lp.x, lp.y, 30)) L.push({ y: lp.y, f: () => lambaCiz(lp, t, gp) });
    for (const a of araclar) if (ek(a.x, a.y, 60) && !(a.bos > 0)) L.push({ y: a.y + (a.yatay ? 13 : aracBoy(a.tip, true) / 2 - 2), f: () => {
      const sp = PX.aracSprite(a.tip, a.renk, a.yatay ? (a.dir > 0 ? 'sag' : 'sol') : (a.dir > 0 ? 'asagi' : 'yukari')), x = P2(a.x) - Math.floor(sp.width / 2), y = a.yatay ? P2(a.y) + 7 - sp.height : P2(a.y) - Math.floor(sp.height / 2);
      lc.fillStyle = 'rgba(8,4,18,.34)'; if (a.yatay) { lc.fillRect(x + 1, y + sp.height - 2, sp.width, 3); lc.fillRect(x + 3, y + sp.height + 1, sp.width - 5, 1); } else { lc.fillRect(x + 1, y + 4, sp.width + 1, sp.height - 3); }
      lc.drawImage(sp, x, y); a.sx = x; a.sy = y; a.sp = sp;
    } });
    const onemli = sinema ? [] : [oyuncu, ...npcler], orter = (x, y, gen, boy) => onemli.some((n) => Math.abs(n.x - x) < gen && y > n.y && y - n.y < boy);
    for (const y of yayalar) if (y.alfa > 0.02 && ek(y.x, y.y, 24)) L.push({ y: y.y, f: () => kisiCiz(y.o, y.x, y.y, yuruKare(y.bak, y.adim, y.hareket), y.bak === 'yan' && y.yx < 0, y.alfa * (orter(y.x, y.y, 24, 54) ? 0.35 : 1), t) });
    for (const k of KOLTUK) if (k.alfa > 0.02 && ek(k.x, k.y, 24)) L.push({ y: k.y + 1, f: () => kisiCiz(k.o, k.x, k.y, k.bak === 'on' ? 'oturOn' : k.bak === 'arka' ? 'oturArka' : 'oturYan', k.bak === 'yan' && k.yx < 0, k.alfa, t) });
    for (const f of FIGURAN) if (f.alfa > 0.02 && ek(f.px, f.py, 24)) L.push({ y: f.py, f: () => { if (f.id === 'simitci') simitTezgahi(P2(f.px) - 13, P2(f.py) + 1, f.alfa); kisiCiz(f.o, f.px, f.py, f.otur ? (f.bak === 'yan' ? 'oturYan' : 'oturOn') : yuruKare(f.bak, f.adim, !!f.hareket), f.bak === 'yan' && (f.yx || 1) < 0, f.alfa, t); } });
    for (const n of npcler) L.push({ y: n.y, f: () => { const kr2 = n.selam > 0 ? (Math.floor(t * 6) % 2 ? 'salla1' : 'salla0') : yuruKare(n.bak, n.adim, n.hareket); n.m = kisiCiz(n.o, n.x, n.y, kr2, n.bak === 'yan' && n.yx < 0 && !(n.selam > 0), 1, t, n.renk); } });
    if (!sinema) L.push({ y: oyuncu.y, f: () => {
      const sk = W.durum.skuter, sol = oyuncu.bak === 'yan' && oyuncu.yx < 0; if (sk && oyuncu.bak === 'arka') skuterCiz(P2(oyuncu.x), P2(oyuncu.y), 'arka', false);
      oyuncu.m = kisiCiz(OYUNCU_O, oyuncu.x, oyuncu.y - (sk ? 4 : 0), yuruKare(oyuncu.bak, oyuncu.adim, oyuncu.hareket && !sk), sol, 1, t, '#f4ecff'); if (sk && oyuncu.bak !== 'arka') skuterCiz(P2(oyuncu.x), P2(oyuncu.y), oyuncu.bak, sol); } });
    for (const k of kediler) if (ek(k.x, k.y, 16)) L.push({ y: k.y, f: () => { const kr2 = k.durum === 'uyu' ? 'uyu' : k.durum === 'otur' ? 'otur' : Math.floor(k.adim * 0.6) % 2 ? 'yuru1' : 'yuru0'; const sp = PX.hayvan('kedi', kr2, k.renk, k.desen || ''); const x = P2(k.x), y = P2(k.y); elips(x, y, 5, 1, 'rgba(8,4,18,.3)'); if (k.yx < 0) { lc.save(); lc.translate(x, 0); lc.scale(-1, 1); lc.drawImage(sp, -Math.floor(sp.width / 2), y - sp.height + 1); lc.restore(); } else lc.drawImage(sp, x - Math.floor(sp.width / 2), y - sp.height + 1); } });
    if (ek(kopek.x, kopek.y, 20)) L.push({ y: kopek.y, f: () => { const kr2 = kopek.durum === 'uyu' ? 'uyu' : kopek.durum === 'yuru' && Math.floor(kopek.adim * 0.6) % 2 ? 'yuru1' : 'yuru0'; const sp = PX.hayvan('kopek', kr2); const x = P2(kopek.x), y = P2(kopek.y); elips(x, y, 9, 2, 'rgba(8,4,18,.3)'); if (kopek.yx < 0) { lc.save(); lc.translate(x, 0); lc.scale(-1, 1); lc.drawImage(sp, -Math.floor(sp.width / 2), y - sp.height + 1); lc.restore(); } else lc.drawImage(sp, x - Math.floor(sp.width / 2), y - sp.height + 1); } });
    for (const p of guvercinler) if (p.h < 2 && ek(p.x, p.y, 10)) L.push({ y: p.y, f: () => { const sp = PX.hayvan('guvercin', p.gagala && Math.sin(t * 7 + p.seed) > 0.3 ? 'gagala' : 'dur', p.renk); const x = P2(p.x), y = P2(p.y); if (p.yx < 0) { lc.save(); lc.translate(x, 0); lc.scale(-1, 1); lc.drawImage(sp, -4, y - 7); lc.restore(); } else lc.drawImage(sp, x - 4, y - 7); } });
    L.push({ y: parkTabela.y * 2 + 8, f: () => tabelaCiz(Object.assign(parkTabela, { direk: true }), 0, t) });
    const sa = d.istek < 60 ? 0 : (d.istek - 46) / 60;
    let sesPoz = null;
    if (sa > 0 && izler.length > 30 && d.faz === 'gun' && !sinema) { const iz = izler[Math.max(0, izler.length - 44)]; sesPoz = { x: iz.x, y: iz.y, a: Math.min(0.88, sa) }; L.push({ y: iz.y, f: () => sesCiz(P2(iz.x), P2(iz.y), sesPoz.a, t) }); }
    L.sort((a, b) => a.y - b.y); for (const o of L) o.f();
    // uçan kuşlar
    for (const p of guvercinler) if (p.h >= 2 && ek(p.x, p.y, 20)) { const sp = PX.hayvan('guvercin', Math.floor(t * 12 + p.seed) % 2 ? 'uc0' : 'uc1', p.renk); const x = P2(p.x), y = P2(p.y - p.h); if (p.yx < 0) { lc.save(); lc.translate(x, 0); lc.scale(-1, 1); lc.drawImage(sp, -4, y - 4); lc.restore(); } else lc.drawImage(sp, x - 4, y - 4); }
    for (const m of martilar) if (ek(m.x, m.y - m.h, 30)) { const sp = PX.hayvan('marti', Math.floor(t * 5 + m.seed) % 2 ? 'uc0' : 'uc1'); const x = P2(m.x), y = P2(m.y - m.h); if (m.yx < 0) { lc.save(); lc.translate(x, 0); lc.scale(-1, 1); lc.drawImage(sp, -8, y - 4); lc.restore(); } else lc.drawImage(sp, x - 8, y - 4); }
    // parçacıklar
    for (const p of par) {
      const k = p.t / p.max, x = P2(p.x), y = P2(p.y);
      if (p.tip === 'duman' || p.tip === 'buhar' || p.tip === 'sigdum') { const r = Math.round((p.r + k * (p.tip === 'sigdum' ? 5 : 12)) * A); lc.fillStyle = p.tip === 'buhar' ? `rgba(225,225,240,${0.26 * (1 - k)})` : p.tip === 'sigdum' ? `rgba(220,220,230,${0.34 * (1 - k)})` : `rgba(150,145,165,${0.38 * (1 - k)})`; lc.fillRect(x - r, y - r + 1, r * 2 + 1, Math.max(1, r * 2 - 1)); lc.fillRect(x - r + 1, y - r, Math.max(1, r * 2 - 1), r * 2 + 1); }
      else if (p.tip === 'yaprak') { lc.fillStyle = p.renk; lc.globalAlpha = 1 - k * k; lc.fillRect(x, y, Math.sin(p.rot) > 0 ? 2 : 1, 1); lc.globalAlpha = 1; }
      else if (p.tip === 'halka') { const r = 1 + Math.round(k * 5); lc.globalAlpha = 0.45 * (1 - k); elips(x, y, r, Math.max(1, Math.round(r / 2)), '#bfe0f0', true); lc.globalAlpha = 1; }
      else if (p.tip === 'damla') { lc.fillStyle = `rgba(200,215,255,${0.55 * (1 - k)})`; const r = 1 + Math.round(k * 2); lc.fillRect(x - r, y, 1, 1); lc.fillRect(x + r, y, 1, 1); if (k < 0.3) lc.fillRect(x, y - 1, 1, 1); }
    }

    // ---- karanlık + ışık haritası (sanat çözünürlüğünde) ----
    lc.setTransform(1, 0, 0, 1, 0, 0);
    if (kr > 0.02) {
      const isiklar = [];
      const ekle = (x, y, r, a, renk, ga, aci) => { if (ek(x, y, r * A)) isiklar.push({ x, y, r, a, renk, ga, aci }); };
      if (gp > 0.05) {
        for (const lp of LAMBALAR) if (lp.on !== false) ekle(lp.tip === 'park' ? lp.x : lp.lx, lp.tip === 'park' ? lp.y : lp.ly, lp.tip === 'park' ? 80 : 110, 0.95 * gp, '255,186,112', 0.22 * gp);
        for (const b of BINALAR) ekle((b.kapi[0] + 0.5) * T, (b.kapi[1] + (b.ustKapi ? 0 : 1)) * T, 64, 0.85 * gp, b.id === 'sosyal' ? '255,120,190' : b.id === 'destek' ? '120,255,200' : b.id === 'is' ? '150,200,255' : b.id === 'bakkal' ? '255,226,150' : '255,200,140', 0.25 * gp);
        for (const tb of TABELALAR) if (!tb.boya) ekle(tb.x * 2, tb.y * 2 + 16, 86, 0.6 * gp, tb.renk === '#ff8fd0' ? '255,110,200' : tb.renk === '#8affcf' ? '110,255,200' : tb.renk === '#9fd8ff' ? '140,200,255' : tb.renk === '#7ef0a0' ? '110,240,150' : '255,210,150', 0.3 * gp);
        if (d.alkol) ekle(tekelTabela.x * 2, tekelTabela.y * 2 + 10, 70, 0.6 * gp, '255,210,100', 0.3 * gp);
        ekle(41 * T, 10.9 * T, 120, 0.6 * gp, '255,176,110', 0.16 * gp);
        { const fl = 0.78 + 0.22 * Math.sin(t * 13) * Math.sin(t * 7.3); ekle(40.6 * T, 24.9 * T - 14, 100, 0.95 * fl * gp, '255,130,50', 0.42 * fl * gp); }
        for (const a of araclar) { if (a.bos > 0) continue; const ang = a.yatay ? (a.dir > 0 ? 0 : Math.PI) : (a.dir > 0 ? Math.PI / 2 : -Math.PI / 2); const Lb = aracBoy(a.tip, !a.yatay) / 2; ekle(a.x + Math.cos(ang) * Lb, a.y + Math.sin(ang) * Lb, 120, 0.9 * gp, '255,240,200', 0.12 * gp, ang); if (a.tip === 'polis' || a.tip === 'ambulans') ekle(a.x, a.y, 80, 0.45 * gp, Math.floor(t * 6) % 2 ? '255,40,70' : '60,120,255', 0.6 * gp); }
        for (const y of yayalar) if (y.alfa > 0.5 && y.o.aks.includes('telefon')) ekle(y.x + 6, y.y - 22, 24, 0.5 * gp, '160,200,255', 0.3 * gp);
        for (const p of M.PENCERELER) if ((p.tur === 'meyhane' || p.tur === 'lobi' || p.tur === 'reklam' || p.tur === 'kiosk' || p.tur === 'destekkapi') && ek(p.x * 2, p.y * 2, 30)) ekle(p.x * 2 + p.w, p.y * 2 + p.h + 10, 40, 0.5 * gp, p.tur === 'meyhane' ? '255,170,90' : p.tur === 'destekkapi' ? '120,255,200' : '200,220,255', 0.2 * gp);
        for (const n of npcler) ekle(n.x, n.y - 18, 52, 0.45 * gp, null, 0);
        if (!sinema) ekle(oyuncu.x, oyuncu.y - 16, 80, 0.55 * gp, '201,176,255', 0.1 * gp);
        if (M.ANTEN && Math.sin(t * 3) > 0.6) ekle(M.ANTEN[0] * 2, M.ANTEN[1] * 2, 18, 0.5, '255,40,40', 0.7);
      }
      if (ra > 0 && !sinema) ekle(rp.x, rp.y, 120 + d.istek, Math.min(1, ra * 1.4), '255,120,50', ra * 0.5);
      if (!lm || lm.width !== aw || lm.height !== ah) { lm = document.createElement('canvas'); lm.width = aw; lm.height = ah; lx = lm.getContext('2d'); }
      lx.globalCompositeOperation = 'source-over'; lx.globalAlpha = 1; lx.clearRect(0, 0, aw, ah);
      lx.fillStyle = `rgba(${ton.tint},${kr})`; lx.fillRect(0, 0, aw, ah);
      if (isiklar.length) {
        lx.globalCompositeOperation = 'destination-out';
        const sp = isikSprite();
        for (const Lt of isiklar) {
          const sx = Lt.x * A - ix, sy = Lt.y * A - iy, r = Lt.r * A;
          lx.globalAlpha = Math.min(1, Lt.a);
          if (Lt.aci != null) { lx.save(); lx.translate(sx, sy); lx.rotate(Lt.aci); lx.drawImage(sp, -r * 0.15, -r * 0.42, r * 1.7, r * 0.84); lx.restore(); }
          else lx.drawImage(sp, sx - r, sy - r, r * 2, r * 2);
        }
        lx.globalCompositeOperation = 'lighter';
        for (const Lt of isiklar) {
          if (!Lt.renk || !Lt.ga) continue;
          const sx = Lt.x * A - ix, sy = Lt.y * A - iy, r = Lt.r * A * (Lt.aci != null ? 0.6 : 0.85);
          lx.globalAlpha = Math.min(1, Lt.ga);
          if (Lt.aci != null) { lx.save(); lx.translate(sx, sy); lx.rotate(Lt.aci); lx.drawImage(renkSprite(Lt.renk), -r * 0.1, -r * 0.4, r * 1.6, r * 0.8); lx.restore(); }
          else lx.drawImage(renkSprite(Lt.renk), sx - r, sy - r, r * 2, r * 2);
        }
        lx.globalAlpha = 1; lx.globalCompositeOperation = 'source-over';
      }
      lc.drawImage(lm, 0, 0);
    }

    // ---- karanlık sonrası parlayanlar ----
    lc.setTransform(1, 0, 0, 1, -ix, -iy);
    if (gp > 0.05) {
      for (const p of M.PENCERELER) {
        if (!ek(p.x * 2, p.y * 2, 20)) continue;
        let yan = false, renk = '#ffd59a';
        if (p.tur === 'ev') { yan = p.r < 0.62; if (p.r < 0.14) renk = Math.sin(t * 9 + p.r * 50) > 0 ? '#9ab8ff' : '#7a98e8'; else if (p.r > 0.5) renk = '#ffc27a'; }
        else if (p.tur === 'ofis') { yan = p.r < ((d.saat || 8) >= 17 || kr > 0.5 ? 0.3 : 0.7); renk = p.r < 0.12 ? '#bfe0ff' : '#e2f0ff'; }
        else if (p.tur === 'meyhane' || p.tur === 'kapi') { yan = true; renk = '#ffb468'; }
        else if (p.tur === 'lobi' || p.tur === 'reklam' || p.tur === 'kiosk') { yan = true; renk = p.tur === 'reklam' ? '#fff4d8' : p.tur === 'kiosk' ? '#ffc070' : '#d8ecff'; }
        else if (p.tur === 'destek' || p.tur === 'destekkapi') { yan = p.r < 0.55 || p.tur === 'destekkapi'; renk = '#c8ffe6'; }
        else if (p.tur === 'terk') { yan = Math.sin(t * 5 + p.r * 30) > -0.3; renk = '#ff9a40'; }
        if (!yan) continue;
        lc.globalAlpha = gp * (p.tur === 'terk' ? 0.55 : 0.95); lc.fillStyle = renk; lc.fillRect(p.x, p.y, p.w, p.h);
        lc.fillStyle = PX.isk(renk, 0.4); lc.fillRect(p.x, p.y, p.w, 1);
        if (p.tur === 'ev' && p.r > 0.3 && p.r < 0.42 && p.w >= 6) { const sx = p.x + Math.floor((t * 2 + p.r * 100) % (p.w + 4)) - 2; lc.fillStyle = 'rgba(40,24,36,.9)'; for (let j = 0; j < p.h; j++) { const w = j < 3 ? 1 : 2; if (sx - w + 1 >= p.x && sx + w <= p.x + p.w) lc.fillRect(sx - w + 1, p.y + 2 + j, w * 2 - 1 + (j < 3 ? 1 : 0), 1); } }
      }
      lc.globalAlpha = 1;
      // ışıklı kapının ya da vitrinin önünde duran kişi ışığın önünde kalır
      for (const k of cizilen) {
        if (!M.PENCERELER.some((p) => (p.tur === 'kapi' || p.tur === 'lobi' || p.tur === 'meyhane' || p.tur === 'destekkapi') && p.h > 4 && p.x < k.x + 8 && p.x + p.w > k.x - 8 && p.y < k.y && p.y + p.h > k.y - 29)) continue;
        kisiCiz(k.o, k.wx, k.wy, k.kare, k.sol, k.alfa, t, k.vurgu, true);
        lc.globalAlpha = Math.min(0.4, kr * 0.5) * (k.alfa == null ? 1 : k.alfa); const sh = PX.kisiSayfa(k.o), m = sh.meta[k.kare] || sh.meta.on0, kg = kontur(sh, '#1a1238');
        if (k.sol) { lc.save(); lc.translate(k.x, 0); lc.scale(-1, 1); lc.drawImage(kg, m.i * PX.KW, 0, PX.KW, PX.KH, -9, k.y - 29, PX.KW, PX.KH); lc.restore(); } else lc.drawImage(kg, m.i * PX.KW, 0, PX.KW, PX.KH, k.x - 9, k.y - 29, PX.KW, PX.KH);
        lc.globalAlpha = 1;
      }
      // teras ampulleri
      { const ip = [[37.1, 9.9], [39.3, 10.2], [41.5, 9.8], [43.7, 10.2], [45.9, 9.9]].map(([x, y]) => [x * 16, y * 16 - 29]);
        for (let i = 0; i < ip.length - 1; i++) { const [x1, y1] = ip[i], [x2, y2] = ip[i + 1]; for (let s = 0; s <= 1; s += 1 / 34) { const x = Math.round(x1 + (x2 - x1) * s), y = Math.round(y1 + (y2 - y1) * s + Math.sin(s * Math.PI) * 4); lc.fillStyle = 'rgba(30,20,20,.9)'; lc.fillRect(x, y, 1, 1); if (Math.round(s * 34) % 4 === 2) { const pp = 0.7 + 0.3 * Math.sin(t * 3 + i * 5 + s * 20); lc.fillStyle = `rgba(255,${200 + (i % 3) * 18},${120 + (i % 2) * 60},${gp * pp})`; lc.fillRect(x, y + 1, 1, 2); } } } }
      // ateş
      { const x = Math.round(40.6 * 16), y = Math.round(24.9 * 16) - 10; for (let i = 0; i < 6; i++) { const h = 3 + Math.round((Math.sin(t * 11 + i * 2) + 1) * 2) + (i % 3); lc.fillStyle = i % 2 ? `rgba(255,200,80,${0.9 * gp})` : `rgba(255,120,40,${0.9 * gp})`; lc.fillRect(x - 3 + i, y - h, 1, h); } lc.fillStyle = `rgba(255,240,180,${gp})`; lc.fillRect(x - 1, y - 2, 2, 2); }
      // araç ışıkları
      for (const a of araclar) { if (a.bos > 0 || !a.sp || !ek(a.x, a.y, 40)) continue;
        for (const [px, py] of a.sp.on) { lc.fillStyle = `rgba(255,248,220,${gp})`; lc.fillRect(a.sx + px - 1, a.sy + py, 3, 2); lc.fillStyle = `rgba(255,240,190,${gp * 0.35})`; lc.fillRect(a.sx + px - 2, a.sy + py - 1, 5, 4); }
        for (const [px, py] of a.sp.arka) { lc.fillStyle = `rgba(255,40,50,${gp * (a.hiz < 10 ? 1 : 0.75)})`; lc.fillRect(a.sx + px - 1, a.sy + py, 3, 2); }
        polisCakar(a, t);
      }
      // telefon ekranları
      for (const y of yayalar) if (y.alfa > 0.5 && y.o.aks.includes('telefon') && ek(y.x, y.y, 12)) { lc.fillStyle = `rgba(190,225,255,${gp})`; lc.fillRect(P2(y.x) + 3, P2(y.y) - 11, 1, 2); }
    } else if (gp <= 0.05) {
      // gündüz: polis çakarı yine de yansın
      for (const a of araclar) if (a.sp && !(a.bos > 0)) polisCakar(a, t);
    }
    for (const p of par) { const k = p.t / p.max, x = P2(p.x), y = P2(p.y); if (p.tip === 'not') { lc.fillStyle = `rgba(255,150,215,${(1 - k) * 0.95})`; const nx = x + Math.round(Math.sin(p.t * 3) * 2); lc.fillRect(nx, y - 3, 1, 4); lc.fillRect(nx - 2, y, 2, 2); if (p.ch === '♫') { lc.fillRect(nx + 3, y - 3, 1, 4); lc.fillRect(nx + 1, y, 2, 2); lc.fillRect(nx, y - 3, 4, 1); } else lc.fillRect(nx + 1, y - 3, 1, 1); } else if (p.tip === 'kivilcim') { lc.fillStyle = `rgba(255,${170 - k * 80},60,${(1 - k) * Math.max(0.35, gp)})`; lc.fillRect(x, y, 1, 1); } }
    // istek yükseldikçe dünya renksizleşir; ışıklı davetler, arka sokak ve Ses renkli kalır
    if (d.istek > 62 && !sinema) {
      lc.globalCompositeOperation = 'saturation'; lc.globalAlpha = Math.min(0.55, (d.istek - 62) / 60); lc.fillStyle = 'rgb(128,128,128)'; lc.fillRect(ix, iy, aw, ah); lc.globalAlpha = 1; lc.globalCompositeOperation = 'source-over';
      if (ra > 0 && ek(rp.x, rp.y, 200)) { const r = P2(90 + d.istek); lc.globalCompositeOperation = 'lighter'; lc.globalAlpha = Math.min(0.5, ra * 0.6); lc.drawImage(renkSprite('255,110,40'), P2(rp.x) - r, P2(rp.y) - r, r * 2, r * 2); lc.globalAlpha = 1; lc.globalCompositeOperation = 'source-over'; }
    }
    for (const tb of TABELALAR) if (ek(tb.x * 2, tb.y * 2, 60)) tabelaCiz(tb, gp, t);
    if (d.alkol && ek(tekelTabela.x * 2, tekelTabela.y * 2, 40)) tabelaCiz(tekelTabela, gp, t);
    if (sesPoz && golgeF) { const x = P2(sesPoz.x) - 33 + golgeF.bas.x, y = P2(sesPoz.y) + 3 - 74 + golgeF.bas.y, r = renkSprite((W.durum.sesRenk || [166, 120, 255]).join(',')); lc.globalCompositeOperation = 'lighter'; lc.globalAlpha = sesPoz.a * (0.5 + 0.2 * Math.sin(t * 5)); lc.drawImage(r, x - 13, y - 13, 26, 26); lc.globalAlpha = 1; lc.globalCompositeOperation = 'source-over'; lc.fillStyle = '#fff0d8'; if (kr > 0.3) { lc.fillRect(Math.round(x) - 2, Math.round(y) - 1, 1, 2); lc.fillRect(Math.round(x) + 2, Math.round(y) - 1, 1, 2); } }
    // pencerelerden bakan gözler
    if (d.istek > 64 && !sinema) for (const p of M.PENCERELER) if ((p.tur === 'ev' || p.tur === 'ofis' || p.tur === 'terk') && MV.gozVar(p, d.istek, t) && ek(p.x * 2, p.y * 2, 16)) { lc.fillStyle = '#0a0516'; lc.fillRect(p.x, p.y, p.w, p.h); if ((t * 0.9 + p.r * 9) % 2.2 > 0.14) { lc.fillStyle = d.aura || '#ff9ae0'; const mx = p.x + Math.floor(p.w / 2), my = p.y + Math.floor(p.h / 2) - 1; lc.fillRect(mx - 2, my, 1, 2); lc.fillRect(mx + 1, my, 1, 2); } }
    MV.ampuller(lc, ek, gp, t);
    if (gp > 0.05) for (const lp of LAMBALAR) if (lp.on && lp.hx != null && ek(lp.x, lp.y, 30)) { lc.fillStyle = `rgba(255,245,210,${gp})`; lc.fillRect(lp.hx - 1, lp.hy, 3, 1); }
    if (M.ANTEN && Math.sin(t * 3) > 0.6) { lc.fillStyle = '#ff3030'; lc.fillRect(M.ANTEN[0], M.ANTEN[1], 1, 1); }
    // yağmur yansımaları
    if (d.hava === 'yagmur' && gp > 0.1) { lc.globalCompositeOperation = 'lighter'; for (const lp of LAMBALAR) if (lp.on && ek(lp.lx, lp.ly, 30)) { const x = P2(lp.lx), y = P2(lp.ly); for (let j = 0; j < 14; j++) { lc.fillStyle = `rgba(255,200,130,${0.22 * gp * (1 - j / 14)})`; lc.fillRect(x - 1 + Math.round(Math.sin(t * 3 + j + lp.seed)), y + j, 2, 1); } } lc.globalCompositeOperation = 'source-over'; }

    // ---- sanat çözünürlüğünde efektler ----
    lc.setTransform(1, 0, 0, 1, 0, 0);
    if (d.hava === 'yagmur') { const n = Math.min(yagmur.length, Math.round((aw * ah) / 330)); for (let i = 0; i < n; i++) { const r = yagmur[i], yk = i % 3 === 0; r.y += r.v * dt * (yk ? 1.9 : 1.4); r.x -= r.v * dt * 0.2; if (r.y > 1) { r.y = -0.03; r.x = Math.random() * 1.2; } const x = Math.round(r.x * aw), y = Math.round(r.y * ah); lc.fillStyle = yk ? 'rgba(214,226,255,.55)' : 'rgba(168,186,240,.34)'; lc.fillRect(x, y, 1, yk ? 3 : 2); lc.fillRect(x - 1, y + (yk ? 3 : 2), 1, yk ? 3 : 2); } }
    if (kar) { const n = Math.min(yagmur.length, Math.round((aw * ah) / 260)); for (let i = 0; i < n; i++) { const r = yagmur[i]; r.y += r.v * dt * 0.13; r.x += Math.sin(t * 0.9 + i) * dt * 0.018 - dt * 0.012; if (r.y > 1) { r.y = -0.02; r.x = Math.random(); } if (r.x < 0) r.x += 1; const x = Math.round((((r.x * aw - ix * 0.35) % aw) + aw) % aw), y = Math.round((((r.y * ah - iy * 0.35) % ah) + ah) % ah); lc.fillStyle = i % 4 ? 'rgba(236,242,255,.75)' : '#ffffff'; lc.fillRect(x, y, i % 9 === 0 ? 2 : 1, i % 9 === 0 ? 2 : 1); } }
    if (d.hava === 'sis') { for (let i = 0; i < 4; i++) { const x = ((t * (5 + i * 2) + i * 140) % (aw + 300)) - 150, y = ah * (0.15 + i * 0.22); lc.globalAlpha = 0.16; lc.drawImage(renkSprite('200,190,230'), x - 110, y - 70, 220, 140); } lc.globalAlpha = 1; }
    if (Q.ton) { lc.globalCompositeOperation = 'soft-light'; lc.fillStyle = ton.grade; lc.fillRect(0, 0, aw, ah); lc.globalCompositeOperation = 'source-over'; }

    // ---- ekrana büyüt ----
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
    const zd = Z * dpr;
    g.fillStyle = '#0a0812'; g.fillRect(0, 0, cv.width, cv.height);
    g.drawImage(lo, 0, 0, aw, ah, -Math.round(fx * zd), -Math.round(fy * zd), aw * zd, ah * zd);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    vinyetCiz(cw, ch, Math.min(1, 0.1 + 0.8 * Math.min(1, kr * 1.5) + Math.max(0, d.istek - 60) / 110));

    // ---- ekran üstü: plakalar, oklar, balonlar ----
    plakalar.length = 0; const govde = W.govde = [];
    const ekr = (wx, wy) => ({ x: (wx - kam.x) * kam.z, y: (wy - kam.y) * kam.z });
    const basY = (m, wy) => (m ? wy - (29 - m.bas) * 2 : wy - 54);
    if (!sinema) {
      const hedefler = W.hedefYerler.map((yer) => { const k = KAPILAR.find((x) => x.yer === yer); if (!k) return null; const p = kapiDurak(k); return { x: p.x, y: p.y - (ustKapi(k.yer) ? 30 : 56), renk: '#ffd36a', ikon: '!' }; }).filter(Boolean);
      for (const n of npcler) if (n.not) hedefler.push({ x: n.x, y: n.y - 60, renk: '#f07acb', ikon: n.ad[0], npc: true });
      for (const h of hedefler) {
        const p = ekr(h.x, h.y), m = 26;
        const ic2 = p.x > m && p.x < cw - m && p.y > m + 40 && p.y < ch - m - 60;
        if (ic2) { if (h.npc) continue; const by = Math.round(p.y + Math.sin(t * 4) * 3); kutu(p.x - 9, by - 11, 18, 22, h.renk, '#140d26', 2); g.fillStyle = '#140d26'; g.fillRect(p.x - 1, by - 7, 3, 9); g.fillRect(p.x - 1, by + 4, 3, 3); continue; }
        const cx = cw / 2, cy = ch / 2, dx = p.x - cx, dy = p.y - cy, sc = Math.min((cw / 2 - m) / Math.abs(dx || 1), (ch / 2 - m - 50) / Math.abs(dy || 1));
        const ox = Math.round(cx + dx * sc), oy = Math.round(cy + dy * sc), ang = Math.atan2(dy, dx);
        kutu(ox - 12, oy - 12, 24, 24, h.renk, '#140d26', 2);
        g.fillStyle = h.renk; const ux = Math.round(ox + Math.cos(ang) * 17), uy = Math.round(oy + Math.sin(ang) * 17); g.fillRect(ux - 3, uy - 3, 6, 6); g.fillStyle = '#140d26'; g.fillRect(ux - 1, uy - 1, 2, 2);
        g.fillStyle = '#140d26'; g.font = `900 ${h.npc ? 12 : 15}px system-ui`; g.textAlign = 'center'; g.fillText(h.ikon, ox, oy + (h.npc ? 4 : 6)); g.textAlign = 'left';
      }
      { const s = ekr(oyuncu.x, basY(oyuncu.m, oyuncu.y)); const p = 0.75 + 0.25 * Math.sin(t * 3); g.save(); g.globalAlpha = 1; kutu(Math.round(s.x) - 16, Math.round(s.y) - 24, 32, 15, 'rgba(14,9,26,.9)', '#c9b0ff', 2); g.font = '900 9.5px system-ui'; g.textAlign = 'center'; g.fillStyle = '#efe6ff'; g.fillText('SEN', s.x, s.y - 13); g.fillStyle = `rgba(201,176,255,${p})`; g.fillRect(Math.round(s.x) - 3, Math.round(s.y) - 8, 6, 2); g.fillRect(Math.round(s.x) - 1, Math.round(s.y) - 6, 2, 2); g.restore(); plakalar.push({ x: s.x - 17, y: s.y - 25, w: 34, h: 26 }); govde.push({ kim: oyuncu, x: s.x - 22, y: s.y - 2, w: 44, h: 29 * Z }); }
      for (const n of npcler) { const s = ekr(n.x, basY(n.m, n.y)); if (s.x < -80 || s.x > cw + 80 || s.y < -40 || s.y > ch + 100) continue; govde.push({ kim: n, x: s.x - 20, y: s.y - 2, w: 40, h: 29 * Z }); const yak = W.yakin && W.yakin.id === n.id; plaka(s.x, s.y, n.ad, n.rol, n.renk, { not: n.not, ipucu: yak, bag: yak && n.id !== 'satici' ? n.bag : null }); }
      if (sesPoz && sesPoz.a > 0.2) { const s = ekr(sesPoz.x, sesPoz.y - 60); plaka(s.x, s.y, 'Ses', 'içindeki istek', '#a678ff', { italik: true, alfa: Math.min(1, sesPoz.a * 1.3), kucuk: true }); }
      for (const f of FIGURAN) if (f.ad && f.alfa > 0.5 && Math.hypot(f.px - oyuncu.x, f.py - oyuncu.y) < 105) { const s = ekr(f.px, f.py - 58); plaka(s.x, s.y, f.ad, null, '#9a8fc0', { soluk: true, kucuk: true }); }
    }
    // konuşma balonları
    for (let i = balonlar.length - 1; i >= 0; i--) {
      const b = balonlar[i], yas = now - b.b; if (yas > b.s) { balonlar.splice(i, 1); continue; }
      const kim = typeof b.id === 'object' ? b.id : npcler.find((n) => n.id === b.id); if (!kim) continue;
      const kx = kim.x != null ? kim.x : kim.px, ky = kim.y != null ? kim.y : kim.py;
      const onemli = typeof b.id !== 'object', al = yas < 200 ? yas / 200 : yas > b.s - 400 ? (b.s - yas) / 400 : 1;
      const hay = kim === kopek || kediler.includes(kim);
      const s = ekr(kx, ky - (hay ? 24 : onemli ? 120 : 62));
      g.save(); g.globalAlpha = al; g.font = '600 13px system-ui';
      const maxW = cw < 560 ? 136 : 240; // dar ekranda balon oyuncunun yanına sığsın
       const satir = []; let s0 = ''; for (const w of b.t.split(' ')) { if (g.measureText(s0 + ' ' + w).width > maxW && s0) { satir.push(s0); s0 = w; } else s0 = s0 ? s0 + ' ' + w : w; } satir.push(s0);
      const gw = Math.ceil(Math.max(...satir.map((x) => g.measureText(x).width)) + 22), gh = satir.length * 16 + 14;
      let bx = Math.round(Math.max(6, Math.min(cw - gw - 6, s.x - gw / 2))), by = Math.round(s.y - gh - 6);
      for (const p of plakalar) if (bx < p.x + p.w && bx + gw > p.x && by < p.y + p.h && by + gh > p.y) by = p.y - gh - 6;
      for (const p of govde) if (kim !== p.kim && bx < p.x + p.w && bx + gw > p.x && by < p.y + p.h && by + gh > p.y) { const sola = p.x - gw - 6, saga = p.x + p.w + 6, solOlur = sola >= 6, sagOlur = saga + gw <= cw - 6; if (solOlur && (!sagOlur || s.x < p.x + p.w / 2)) bx = Math.round(sola); else if (sagOlur) bx = Math.round(saga); else by = Math.round(p.y + p.h + 8); }
      b.k = { x: bx, y: by, w: gw, h: gh };
      const zem = onemli ? '#fbf8ff' : 'rgba(24,18,40,.95)', ken = onemli ? (kim.renk || '#c9b0ff') : '#5a4a88';
      kutu(bx, by, gw, gh, zem, onemli ? '#140d26' : ken, 2);
      if (onemli) { g.fillStyle = ken; g.fillRect(bx + 2, by + 2, gw - 4, 3); }
      const tx = Math.max(bx + 10, Math.min(bx + gw - 12, Math.round(s.x)));
      g.fillStyle = onemli ? '#140d26' : ken; g.fillRect(tx - 4, by + gh, 8, 2); g.fillRect(tx - 2, by + gh + 2, 4, 2); g.fillRect(tx, by + gh + 4, 2, 2);
      g.fillStyle = zem; g.fillRect(tx - 2, by + gh - 2, 4, 2);
      g.fillStyle = onemli ? '#1a0f33' : '#e6defa'; satir.forEach((x, j) => g.fillText(x, bx + 11, by + 21 + j * 16));
      g.restore();
    }
    // fısıltılar
    fis = fis.filter((f) => now - f.b < 5000);
    for (const f of fis) { const a = (now - f.b) / 5000, al = a < 0.2 ? a / 0.2 : a > 0.75 ? (1 - a) / 0.25 : 1; const s = ekr(f.x, f.y); if (s.x < -40 || s.x > cw + 40 || s.y < 30 || s.y > ch - 30) continue; g.font = 'italic 700 15px system-ui'; g.textAlign = 'center'; const fw = g.measureText(f.t).width / 2; s.x = Math.max(fw + 14, Math.min(cw - fw - 14, s.x)); g.fillStyle = `rgba(14,6,30,${al * 0.62})`; g.fillRect(Math.round(s.x - fw - 8), Math.round(s.y - a * 20 - 15), Math.round(fw * 2 + 16), 21); g.fillStyle = `rgba(236,224,255,${al * 0.95})`; g.fillText(f.t, s.x, s.y - a * 20); g.textAlign = 'left'; }
    // teras sohbeti
    terasT -= dt;
    if (terasT < 0) { terasT = 7 + Math.random() * 9; if (!sinema && Math.hypot(41 * T - oyuncu.x, 11 * T - oyuncu.y) < 360) { const dolu = KOLTUK.filter((k) => k.yer === 'teras' && k.alfa > 0.8); if (dolu.length) { const k = dolu[Math.floor(Math.random() * dolu.length)]; W.balon(k, ['Şerefe!', 'Bir duble daha!', 'Garson bey, hesap!', 'Abi bu şarkıyı aç ya.', 'Yarın iş var, son kadeh.', 'Eskiden ne güzeldi buralar.'][Math.floor(Math.random() * 6)], 2800); } } }
  }
  let terasT = 5;

  W.harita = () => ({ MW, MH, T, map, BINALAR, RISKLI_BLOK, KAPILAR, statik, yol: oyuncu.yol.slice(), oyuncu: { x: oyuncu.x, y: oyuncu.y, bak: oyuncu.bak, yx: oyuncu.yx }, npcler: npcler.map((n) => ({ id: n.id, ad: n.ad, x: n.x, y: n.y, renk: n.renk, not: n.not })), kapilar: KAPILAR.map((k) => Object.assign({ yer: k.yer }, kapiDurak(k))), gece: gecePct() });
  W.resim = (gunduz) => (gunduz ? gunK || (gunK = MV.gunduzKatman(statik)) : statik);
  W.KIRP = { ev: [20, 20, 152, 148], is: [244, 6, 264, 162], sosyal: [580, 20, 168, 180], destek: [20, 252, 152, 172], park: [236, 252, 280, 216], riskli: [556, 248, 212, 232] };
  W.gitDunya = (wx, wy) => W.gitNokta(wx, wy, null);
  const balonlar = [];
  W.balonKutu = () => balonlar.map((b) => b.k).filter(Boolean);
  W.balon = (id, metin, sure) => { const i = balonlar.findIndex((b) => b.id === id); if (i >= 0) balonlar.splice(i, 1); balonlar.push({ id, t: metin, b: performance.now(), s: sure || 4200 }); };
  W.yayaBalon = (metin) => {
    const yakin = [...yayalar.filter((y) => y.alfa > 0.8), ...KOLTUK.filter((k) => k.alfa > 0.8)].filter((y) => Math.hypot(y.x - oyuncu.x, y.y - oyuncu.y) < 260);
    if (!yakin.length) return false;
    W.balon(yakin[Math.floor(Math.random() * yakin.length)], metin, 4500); return true;
  };
  // ---- piksel portreler (telefon, olaylar, kişiler) ve Ses figürü ----
  const ANNE_O = { ten: '#e6b494', sac: '#a59aa6', sacTip: 'topuz', ust: '#8c4f63', ceket: '#5b3a4c', alt: '#3a3040', ayak: '#2a2018', aks: ['atki', 'gozluk'], atki: '#d8b25a', seed: 8.3 };
  const portreOnb = new Map();
  W.portre = (id, c, fon, renk) => {
    const o = id === 'aile' ? ANNE_O : id === 'sen' ? OYUNCU_O : id === 'nuri' ? (FIGURAN.find((f) => f.id === 'bakkal') || {}).o : NPC_TANIM[id] ? NPC_TANIM[id].o : null;
    if (!o) return null;
    const sup = c && !c.biliyor ? c.suphe || 0 : 0, bag = c ? (c.bag == null ? 50 : c.bag) : 50;
    const ifade = (sup > 60 ? 2 : sup > 30 ? 1 : 0) + (bag >= 70 ? 10 : bag < 30 ? 20 : 0) + (c && c.biliyor ? 100 : 0);
    const k = id + '|' + ifade + '|' + (id === 'sen' ? gorK : (o.aks || []).join(',')); if (portreOnb.has(k)) return portreOnb.get(k);
    const sh = PX.kisiSayfa(o), m = sh.meta.on0, KW = PX.KW, N = 24;
    const cv = document.createElement('canvas'); cv.width = N; cv.height = N; const g = cv.getContext('2d');
    const zemin = fon || '#2a2140', rr = renk || '#c9b0ff';
    const a = PX.kar('#140d26', zemin, bag < 30 ? 0.35 : 0.6), b = PX.kar(a, rr, bag >= 70 ? 0.28 : 0.14);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { g.fillStyle = (y > 13 ? (PX.bayer(x, y) < (y - 13) / 9) : false) ? a : (PX.bayer(x, y) < 0.5 - Math.hypot(x - 12, y - 10) / 28 ? b : a); g.fillRect(x, y, 1, 1); }
    const sy = Math.max(0, m.bas - 3), ox = 3, oy = 1;
    g.drawImage(sh.c, m.i * KW, sy, KW, N, ox, oy, KW, N);
    const goz = (m.goz || []).map(([gx, gy]) => [ox + gx, oy + gy - sy]);
    if (sup > 30 && goz.length === 2) { g.fillStyle = PX.gol(o.sac, 0.25); const [[x1, y1], [x2, y2]] = goz; g.fillRect(x1 - 1, y1 - 2, 1, 1); g.fillRect(x1, y1 - (sup > 60 ? 1 : 2), 1, 1); g.fillRect(x2 + 1, y2 - 2, 1, 1); g.fillRect(x2, y2 - (sup > 60 ? 1 : 2), 1, 1); }
    if (bag >= 70 && goz.length) { g.fillStyle = PX.kar(o.ten, '#ff6fa0', 0.45); for (const [gx, gy] of goz) g.fillRect(gx + (gx < 12 ? -1 : 1), gy + 1, 1, 1); }
    if (bag < 30 && goz.length) { g.fillStyle = PX.gol(o.ten, 0.3); for (const [gx, gy] of goz) g.fillRect(gx, gy + 1, 1, 1); }
    const url = cv.toDataURL(); portreOnb.set(k, url); return url;
  };
  let sesUrl = null;
  W.sesFigur = () => {
    if (sesUrl) return sesUrl;
    const o = { ten: '#07040e', sac: '#07040e', sacTip: 'daginik', ust: '#07040e', ceket: '#0b0716', alt: '#07040e', ayak: '#07040e', aks: [], kambur: true, seed: 9 };
    const sh = PX.kisiSayfa(o), m = sh.meta.on0, KW = PX.KW, KH = PX.KH, P = 3;
    const cv = document.createElement('canvas'); cv.width = KW + P * 2; cv.height = KH + P; const g = cv.getContext('2d');
    g.drawImage(sh.c, m.i * KW, 0, KW, KH, P, P, KW, KH);
    const id = g.getImageData(0, 0, cv.width, cv.height), dd = id.data, W0 = cv.width, H0 = cv.height;
    const dolu = (x, y) => x >= 0 && y >= 0 && x < W0 && y < H0 && dd[(y * W0 + x) * 4 + 3] > 0;
    const kenar = [];
    for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) if (!dolu(x, y) && (dolu(x - 1, y) || dolu(x + 1, y) || dolu(x, y - 1) || dolu(x, y + 1)) && PX.bayer(x, y) < 0.55) kenar.push([x, y]);
    for (let i = 0; i < dd.length; i += 4) if (dd[i + 3] > 0) { dd[i] = 7; dd[i + 1] = 4; dd[i + 2] = 14; dd[i + 3] = 255; }
    g.putImageData(id, 0, 0);
    g.fillStyle = 'rgba(240,122,203,.45)'; for (const [x, y] of kenar) g.fillRect(x, y, 1, 1);
    g.fillStyle = '#ff7ad6'; for (const [gx, gy] of m.goz || []) { g.fillRect(P + gx - 1, P + gy, 2, 1); }
    sesUrl = cv.toDataURL(); return sesUrl;
  };
  W.kiyafet = (id) => (id === 'aile' ? ANNE_O : id === 'sen' ? OYUNCU_O : id === 'nuri' ? (FIGURAN.find((f) => f.id === 'bakkal') || {}).o : NPC_TANIM[id] ? NPC_TANIM[id].o : null);
  W.figuranBalon = (id, metin) => { const f = FIGURAN.find((x) => x.id === id && x.alfa > 0.8); if (!f || Math.hypot(f.px - oyuncu.x, f.py - oyuncu.y) > 240) return false; W.balon(f, metin, 5200); return true; };
  W.yakinNPC = (r) => npcler.filter((n) => Math.hypot(n.x - oyuncu.x, n.y - oyuncu.y) < (r || 160)).map((n) => n.id);
  W.hedefYerler = [];
  W.T = T; W.KAPILAR = KAPILAR; W.BINALAR = BINALAR;
  window.WORLD = W;
})();
