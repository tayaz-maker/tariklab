// Amhane ve bulaşan hastalıklar: olasılık, kuluçka, tahlil, tedavi, uçuğun dönüşü, Deniz, eski kayıt. node test/amhane.js -> "sorun 0"
const A = require('../src/engine.js'); let sorun = 0;
const bak = (ad, k, ek = '') => { if (!k) { sorun++; console.log('KALDI', ad, ek); } };
const yeni = (t, o = {}) => { const s = A.yeniOyun(t, 'alkol', 'deniz', { ad: 'X', gecmis: 'plaza', huylar: ['okur', 'kaygili'] }); s.bekleyen = []; A.gunBasla(s); return Object.assign(s, { saat: 14, para: 5000, enerji: 5 }, o); };
const listede = (s, yer, id) => A.eylemler(s, yer).some((e) => e.id === id);
const gunGec = (s) => { A.aksamBasla(s); A.aksam(s, 'd', 1); A.gece(s); while (s.bekleyen.length && !s.bitti) A.olayCoz(s, 0); if (!s.bitti) { A.yeniGun(s); while (s.bekleyen.length && !s.bitti) A.olayCoz(s, 0); if (!s.bitti) { A.gunBasla(s); s.para = 5000; s.saglik = 80; s.enerji = 5; s.saat = 14; } } };
// korunmak işe yarar
const oran = (kondom) => { let n = 0; for (let t = 1; t <= 3000; t++) { const s = yeni(t); if (kondom) s.canta.kondom = 1; A.eylemYap(s, 'amhane'); if (s.bulas) n++; } return n / 3000; };
const acik = oran(false), korunmus = oran(true);
bak('korunmasız', acik > 0.11 && acik < 0.17, acik); bak('korunmuş', korunmus < 0.04, korunmus);
{ const s = yeni(3); s.canta.kondom = 2; const p = s.para, m = s.mood; const t = A.eylemYap(s, 'amhane'); bak('para ve prezervatif gider', s.para < p && s.canta.kondom === 1 && s.mood > m, t); bak('yalnızlık gitmez', A.haltHesapla(s).yalniz); bak('hareketlerde adı yazmaz', !JSON.stringify(s.hareket || []).includes('Amhane')); bak('dönüş sahnesi', s.bekleyen.some((x) => x.olay === 'amhane_donus'));
  const c = yeni(4, { amhaneSay: 1 }); A.eylemYap(c, 'amhanecay'); bak('çay yalnızlığı giderir', !A.haltHesapla(c).yalniz); }
// her hastalık: kuluçka, belirti, tahlil, tedavi, son
for (const [k, D] of Object.entries(A.IC.DURUMLAR).filter(([, D]) => D.bulas)) {
  const s = yeni(11, { amhaneSay: 1 }); s.bulas = { k, gun: s.gun, gor: s.gun + 2 };
  gunGec(s); bak(k + ' ilk gün sessiz', !s.durumlar[k]);
  for (let i = 0; i < 4 && !s.durumlar[k]; i++) gunGec(s); bak(k + ' belirti', !!s.durumlar[k]);
  if (k !== 'ucuk') { const g = A.eylemYap(s, 'amhane'); bak(k + ' kapıdan dönülür', /doktora/.test(g || ''), g); }
  let g = 0; while (!listede(s, 'destek', 'hekim') && g++ < 6) gunGec(s);
  const t = A.eylemYap(s, 'hekim'); bak(k + ' hekim adını koyar', (t || '').includes(D.ad), t); bak(k + ' tedavi başlar', s.bulas && s.bulas.ted > s.gun);
  for (let i = 0; i < 12 && s.bulas && s.bulas.ted && !s.bitti; i++) gunGec(s);
  bak(k + ' geçer', !s.durumlar[k] && (k === 'ucuk' ? s.bulas && s.bulas.sakin : !s.bulas), JSON.stringify(s.bulas));
  if (k === 'ucuk') { s.mood = 30; s.bulas.sakin = s.gun; gunGec(s); if (!s.bulas.gor) { s.mood = 20; gunGec(s); } bak('uçuk geri gelir', s.bulas.gor > 0, JSON.stringify(s.bulas)); }
}
{ const s = yeni(21, { amhaneSay: 1 }); s.bulas = { k: 'klamidya', gun: s.gun - 5, gor: 0 }; let g = 0; while (!listede(s, 'destek', 'testmerkezi') && g++ < 4) gunGec(s); bak('sessiz olanı tahlil bulur', /Klamidya/.test(A.eylemYap(s, 'testmerkezi') || '')); }
// Deniz
{ let n = 0; for (let t = 1; t <= 200; t++) { const s = yeni(t, { amhaneSay: 1 }); s.bulas = { k: 'klamidya', gun: s.gun, gor: 0 }; A.eylemYap(s, 'partner', 1); if (s.denizBulas) n++; } bak('Deniz\'e bulaşabilir', n > 20 && n < 80, n);
  const s = yeni(5, { amhaneSay: 1 }); const b = s.kisiler.partner.bag; bak('anlatılabilir', listede(s, 'ev', 'amhanesoyle')); A.eylemYap(s, 'amhanesoyle'); bak('bedeli var', s.kisiler.partner.bag < b && !listede(s, 'ev', 'amhanesoyle')); const g = yeni(6, { amhaneSay: 1, partnerGitti: true }); bak('Deniz yoksa anlatılmaz', !listede(g, 'ev', 'amhanesoyle')); }
// sık giden kazanmaz: üst üste giden, hiç gitmeyenden daha mutsuz
{ let a = 0, y = 0; for (let t = 1; t <= 60; t++) for (const git of [1, 0]) { const s = yeni(t); for (let i = 0; i < 8 && !s.bitti; i++) { if (git && listede(s, 'riskli', 'amhane')) A.eylemYap(s, 'amhane'); gunGec(s); } if (git) a += s.mood; else y += s.mood; } bak('her gün gitmek iyi gelmez', a / 60 <= y / 60 + 1, `${(a / 60).toFixed(1)} / ${(y / 60).toFixed(1)}`); }
// eski kayıtta yeni alanlar yoktur
{ const s = JSON.parse(JSON.stringify(yeni(9))); for (const k of ['bulas', 'amhaneSay', 'amhaneGun']) delete s[k]; gunGec(s); bak('eski kayıt', !s.durumlar.ucuk && listede(s, 'riskli', 'amhane')); A.saglikVeri(s); }
console.log(`amhane: korunmasız ${acik.toFixed(3)}, korunmuş ${korunmus.toFixed(3)} · sorun ${sorun}`); process.exit(sorun ? 1 : 0);
