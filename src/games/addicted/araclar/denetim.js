const A = require('../src/engine.js');
const sorun = new Map(); const ekle = (k, x) => { if (!sorun.has(k)) sorun.set(k, x); };
const kontrol = (s, t, nere) => { if (typeof t !== 'string') return; const D = A.IC.MADDELER[s.madde].dil; let x = t.replace(/\{\{[^}]*\}\}/g, '').replace(/\{(\w+)\}/g, (m, k) => (k === 'ad' || k === 'M' || k === 'seri' || D[k] != null ? '' : m)); if (/undefined|NaN|\[object|\{\w+\}/.test(x)) ekle(nere.split(' ').slice(0, 2).join(' ') + ':' + x.replace(/[0-9]+/g, '#').slice(0, 70), t.slice(0, 220)); };
const gk = Object.keys(A.GECMISLER), hk = Object.keys(A.HUYLAR), hd = A.HAYAT.map((h) => h.id).concat([null]);
for (const md of Object.keys(A.IC.MADDELER)) for (let t = 1; t <= 40; t++) {
  let bs = t * 7 + md.length * 13; const r = () => { bs = (bs * 1664525 + 1013904223) >>> 0; return bs / 4294967296; };
  const s = A.yeniOyun(t, md, hd[t % hd.length], { ad: 'X', gecmis: gk[t % 5], huylar: [hk[t % 5], hk[5 + (t >> 1) % 5]] });
  if (!s.isVar && s.hedefHayat === 'terfi') ekle('terfi_issiz', s.gecmis);
  let g = 0;
  const olay = () => { const o = A.siradakiOlay(s); kontrol(s, o.metin, 'olay ' + o.id); o.sec.forEach((c) => { kontrol(s, c.ad, 'sec ' + o.id); kontrol(s, c.ac, 'ac ' + o.id); }); const acik = o.sec.map((c, i) => [c, i]).filter(([c]) => !c.kapali); if (!acik.length) ekle('secenekyok ' + o.id, ''); const tt = A.olayCoz(s, acik.length ? acik[Math.floor(r() * acik.length)][1] : 0); kontrol(s, tt, 'coz ' + o.id); };
  while (!s.bitti && g++ < 80) {
    while (s.bekleyen.length && !s.bitti) olay(); if (s.bitti) break;
    s.sabahNot.forEach((x) => kontrol(s, x, 'sabah'));
    const ns = A.niyetSecenekleri(s); if (ns.length) A.niyetUygula(s, ns[Math.floor(r() * ns.length)].id);
    A.gunBasla(s);
    for (const y of ['bakkal', 'online']) for (const u of A.urunler(s, y)) if (!u.alinamaz && r() < 0.15) A.satinAl(s, u.id);
    for (const c of A.cantaListe(s)) if (c.kullanilir && r() < 0.5) kontrol(s, A.esyaKullan(s, c.id), 'urun ' + c.id);
    while (s.puan > 0) { const L = A.yetenekListe(s).filter((y) => y.acik && !y.var); if (!L.length) break; A.yetenekAl(s, L[Math.floor(r() * L.length)].id); }
    let k = 0; while (s.enerji > 0 && k++ < 20) { const y = ['ev', 'is', 'sosyal', 'destek', 'park', 'riskli', 'bakkal', 'tel'][Math.floor(r() * 8)]; const L = A.eylemler(s, y); if (!L.length) continue; const e = L[Math.floor(r() * L.length)]; kontrol(s, typeof e.ac === 'function' ? e.ac(s) : e.ac, 'eac ' + e.id); kontrol(s, A.eylemYap(s, e.id, 0.6 + r() * 0.7), 'eylem ' + e.id); }
    for (const m of s.gelen) { kontrol(s, m.metin, 'mesaj ' + m.id); if (m.cevap == null) { const op = A.mesajSecenek(s, m); const i = op.findIndex((x) => !x.kapali); kontrol(s, A.mesajCevapla(s, m.no, Math.max(0, i)), 'cevap ' + m.id); } }
    A.aksamBasla(s); A.aksam(s, ['d', 'k', 'u'][Math.floor(r() * 3)], 0.9); A.gece(s);
    s.log.slice(-12).forEach((l) => kontrol(s, l.t, 'log'));
    for (const [kk, v] of Object.entries(s.nit)) if (!(v.lv >= 1 && v.lv <= 10) || !Number.isFinite(v.xp)) ekle('nit ' + kk, JSON.stringify(v));
    for (const c of Object.values(s.kisiler)) if (!(c.bag >= 0 && c.bag <= 100) || !(c.suphe >= 0 && c.suphe <= 100)) ekle('kisi ' + c.id, c.bag + '/' + c.suphe);
    for (const [kk, v] of Object.entries(s.canta)) if (v < 0) ekle('canta ' + kk, v);
    if (s.partnerGitti && s.hik.ihanet) ekle('ihanet_partneryok', s.gun);
    if (s.bakkalKapali && s.borc.nuri > 0) ekle('kapali_borc', s.borc.nuri);
    if (!Number.isFinite(s.para) || !Number.isInteger(s.istek)) ekle('sayi', s.para + ' ' + s.istek);
    while (s.bekleyen.length && !s.bitti) olay(); if (s.bitti) break;
    A.yeniGun(s);
  }
  if (s.bitti) { (s.bitti.metin || []).forEach((x) => kontrol(s, x, 'son ' + s.bitti.id)); (s.bitti.epilog || []).forEach((x) => kontrol(s, Array.isArray(x) ? x[1] : x, 'epilog')); }
}
// v15: her olayın, konuşmanın ve sonun çizilmiş bir sahnesi olmalı
{ const oku = (f) => require('fs').readFileSync(require('path').join(__dirname, '..', 'src', f), 'utf8'), ui = oku('ui.js'), yer = oku('yerler.js'), son = oku('sonlar.js');
  const kes = (m, bas, bit) => { const i = m.indexOf(bas); return i < 0 ? '' : m.slice(i, m.indexOf(bit, i)); };
  const OS = kes(ui, 'const OLAY_SAHNE = {', '\n  };'), KS = kes(ui, 'const KONUSMA_SAHNE = {', '};'), var_ = (blok, k) => new RegExp('[{,\\s]' + k + ':').test(blok);
  for (const o of A.OLAYLAR) if (o.id !== 'madde_kaymasi' && !var_(OS, o.id)) ekle('sahnesiz olay ' + o.id, 'ui.js OLAY_SAHNE');
  for (const e of A.EYLEMLER) if (e.mini === 'diyalog' && !var_(KS, e.kisi)) ekle('sahnesiz konuşma ' + e.kisi, 'ui.js KONUSMA_SAHNE');
  for (const m of (OS + KS).matchAll(/yer: '(\w+)'/g)) if (!new RegExp('\\n    ' + m[1] + '\\(g, P, c, d\\)').test(yer)) ekle('çizilmemiş mekân ' + m[1], 'yerler.js');
  for (const id of Object.keys(A.SON_METIN)) if (!new RegExp('\\n    ' + id + '\\(g, P, c, d\\)').test(son)) ekle('tablosuz son ' + id, 'sonlar.js');
  // seçim ekranları: her bağımlılığın yüzü, her hedefin ve geçmişin sahnesi
  const YZ = kes(oku('secim.js'), 'const YUZ = {', '\n  };'), HS = kes(ui, 'const HEDEF_SAHNE = {', '};\n'), GS = kes(ui, 'const GECMIS_SAHNE = {', '};\n');
  for (const id of Object.keys(A.IC.MADDELER)) if (!var_(YZ, id)) ekle('yüzsüz bağımlılık ' + id, 'secim.js YUZ');
  for (const h of A.HAYAT) if (!var_(HS, h.id)) ekle('sahnesiz hedef ' + h.id, 'ui.js HEDEF_SAHNE');
  for (const id of Object.keys(A.GECMISLER)) if (!var_(GS, id)) ekle('sahnesiz geçmiş ' + id, 'ui.js GECMIS_SAHNE');
  for (const m of (HS + GS).matchAll(/yer: '(\w+)'/g)) if (!new RegExp('\\n    ' + m[1] + '\\(g, P, c, d\\)').test(yer)) ekle('çizilmemiş mekân ' + m[1], 'yerler.js'); }
console.log('sorun', sorun.size); for (const [k, v] of sorun) console.log('-', k, '=>', v);
