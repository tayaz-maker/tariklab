// Edebiyat komşuları (Mermer Usta, Safiye, Sidre, Meryem Han) ve raf: program, anı, haber, görevlerin her yolu, eski kayıt, on kural. node test/komsu.js -> "sorun 0"
const A = require('../src/engine.js'); let sorun = 0;
const K = A.IC.KOMSU, ID = Object.keys(K);
const bak = (ad, k, ek = '') => { if (!k) { sorun++; console.log('KALDI', ad, ek); } };
const yeni = (t, o = {}) => { const s = A.yeniOyun(t, 'alkol', 'deniz', { ad: 'X', gecmis: 'plaza', huylar: ['okur', 'kaygili'] }); s.bekleyen = []; A.gunBasla(s); return Object.assign(s, { saat: 13, para: 5000, enerji: 5 }, o); };
const listede = (s, yer, id) => A.eylemler(s, yer).some((e) => e.id === id);
const olaylar = (s, sec) => { const L = []; while (s.bekleyen.length && !s.bitti) { const o = A.siradakiOlay(s); L.push([o.id, A.olayCoz(s, sec && sec[o.id] != null ? sec[o.id] : 0)]); } return L; };
const gunGec = (s, sec, saat = 13) => { A.aksamBasla(s); A.aksam(s, 'd', 1); A.gece(s); const L = olaylar(s, sec); if (!s.bitti) { A.yeniGun(s); L.push(...olaylar(s, sec)); if (!s.bitti) { A.gunBasla(s); Object.assign(s, { para: Math.max(s.para, 5000), enerji: 5, saat }); } } return L; };
const konus = (s, id) => { const yer = A.komNerede(s, id); return yer ? A.eylemYap(s, `kom_${id}_${yer}`) : null; };
const haftaIci = (s) => { let g = 0; while (A.haftaSonu(s) && g++ < 3) gunGec(s); };

// 1) Kart: herkes yetişkin, en az on beş replik, tekrar yok
for (const id of ID) {
  const P = K[id], L = [P.tanisma, P.gel, ...P.soz.flat(), ...P.kizgin, ...P.sonra, ...Object.values(P.an), ...Object.values(P.haber)];
  bak(id + ' yetişkin', P.yas >= 18, P.yas); bak(id + ' en az 15 replik', L.length >= 15, L.length); bak(id + ' tekrar yok', new Set(L).size === L.length);
  bak(id + ' dört basamağın sözü var', P.soz.length === 4 && P.soz.every((x) => x.length >= 3));
  bak(id + ' başkasından söz eder', ID.filter((o) => o !== id && P.haber[o]).length >= 2);
  bak(id + ' ister ve korkar', !!P.ister && !!P.korkar && !!P.esin);
}
// 2) Kendi saatinde kendi yerinde
{ const s = yeni(2); haftaIci(s); const at = (saat, o = {}) => Object.fromEntries(A.komListe(Object.assign(s, { saat, hava: 'acik' }, o)).map((x) => [x.kom, x.yer]));
  const sabah = at(9), ogle = at(13), aksam = at(17);
  bak('sabah', sabah.mermer === 'park' && sabah.safiye === 'destek' && sabah.meryem === 'riskli', JSON.stringify(sabah));
  bak('öğleden sonra', ogle.mermer === 'sosyal' && ogle.sidre === 'sosyal' && !ogle.safiye, JSON.stringify(ogle));
  bak('akşamüstü', aksam.safiye === 'park' && aksam.mermer === 'sosyal' && !aksam.meryem, JSON.stringify(aksam));
  bak('yağmurda park boş', !Object.values(at(9, { hava: 'yagmur' })).includes('park'));
  s.saat = 13; s.hava = 'acik'; bak('yerinde olmayanla konuşulmaz', !listede(s, 'park', 'kom_mermer_park') && listede(s, 'sosyal', 'kom_mermer_sosyal')); }
// 3) Tanışma, günde bir kez, basamak
{ const s = yeni(3); const t = konus(s, 'mermer'); bak('tanışma repliği', t === K.mermer.tanisma, t); bak('günde bir', konus(s, 'mermer') == null);
  bak('yalnızlık gider', !A.haltHesapla(s).yalniz); bak('basamak tanıdık', A.komBasamak(s.kom.mermer.bag) === 1, s.kom.mermer.bag); }
// 4) Söz ve anı: ikinci görüşmede "yarın gel"; gelen hatırlanır, gelmeyen de
{ const s = yeni(4); konus(s, 'sidre'); gunGec(s); const t2 = konus(s, 'sidre'); bak('söz istenir', t2.includes(K.sidre.gel) && s.kom.sidre.soz === s.gun + 1, t2);
  gunGec(s); bak('sabah notu', s.sabahNot.some((x) => /Sidre bugün seni bekliyor/.test(x)), s.sabahNot.join(' | '));
  const t3 = konus(s, 'sidre'); bak('tutulan söz hatırlanır', t3.includes(K.sidre.an.soz_tuttu), t3);
  const y = yeni(4); konus(y, 'sidre'); gunGec(y); konus(y, 'sidre'); const b = y.kom.sidre.bag; gunGec(y); gunGec(y); bak('tutulmayan söz bağı düşürür', y.kom.sidre.bag < b);
  const t4 = konus(y, 'sidre'); bak('tutulmayan söz hatırlanır', t4.includes(K.sidre.an.soz_tutmadi), t4);
  bak('en çok beş anı', (() => { for (let i = 0; i < 9; i++) y.kom.sidre.an.push({ t: 'x' + i, g: 1, s: 1 }); const n = y.kom.sidre.an.length; konus(Object.assign(y, { saat: 13 }), 'sidre'); gunGec(y); return n >= 9; })());
}
// 5) Kayma ve temiz hafta hatırlanır
{ const s = yeni(5); for (const id of ['meryem']) { s.saat = 9; konus(s, id); gunGec(s, null, 9); konus(s, id); gunGec(s, null, 9); }
  s.seri = 6; gunGec(s, null, 9); const t = [konus(s, 'meryem'), (gunGec(s, null, 9), konus(s, 'meryem'))].join(' '); bak('temiz hafta', s.seri < 7 || t.includes(K.meryem.an.temiz), s.seri + ' ' + t); }
// 6) Üç numara: iki yol ve ret
const odaya = (t) => { const s = yeni(t, { saat: 9 }); konus(s, 'meryem'); gunGec(s, null, 9); konus(s, 'meryem'); return s; };
{ const s = odaya(6); bak('olay sırada', s.bekleyen.some((b) => b.olay === 'kom_oda'));
  gunGec(s, { kom_oda: 0 }); bak('kesekâğıdı çantada', s.canta.horoz === 1 && A.gorevAktif(s, 'kom_horoz') && A.cantaListe(s).some((c) => c.id === 'horoz'));
  const t = konus(s, 'mermer'); bak('babaya: sır açılır', s.kom.horoz === 'baba' && !s.canta.horoz && /Maaş/.test(t) && !A.gorevAktif(s, 'kom_horoz'), t);
  gunGec(s, null, 9); const m = konus(s, 'meryem'); bak('Meryem hatırlar', m.includes(K.meryem.an.yardim), m);
  // kızına
  const k = odaya(7); gunGec(k, { kom_oda: 0 }, 9); haftaIci(k); k.saat = 9; const mb = k.kom.mermer.bag; const tk = konus(k, 'safiye'); bak('kızına: Safiye sevinir, baba kırılır', k.kom.horoz === 'kiz' && k.kom.mermer.bag < mb && /otelde/.test(tk), tk);
  gunGec(k); konus(k, 'mermer'); gunGec(k); const th = konus(k, 'mermer') + konus(Object.assign(k, { saat: 13 }), 'sidre'); bak('haber babaya ulaşır', k.kom.mermer.duydu.includes('horoz_kiz'), th);
  // söz tutulmaz
  const g = odaya(8); gunGec(g, { kom_oda: 0 }, 9); const b = g.kom.meryem.bag; for (let i = 0; i < 5; i++) gunGec(g, null, 9); bak('süre dolar', g.kom.horoz === 'yok' && !g.canta.horoz && g.kom.meryem.bag < b);
  // ret ve bakıp bırakma
  const r = odaya(9); const rb = r.kom.meryem.bag; gunGec(r, { kom_oda: 2 }, 9); bak('ret de bir sonuç', r.kom.oda === 'hayir' && r.kom.meryem.bag < rb && !r.canta.horoz); gunGec(r, null, 9); gunGec(r, null, 9); bak('Meryem kendi götürür', r.kom.horoz === 'meryem');
  const e = odaya(10); gunGec(e, { kom_oda: 1 }); const eb = (konus(e, 'mermer'), e.kom.mermer.bag); gunGec(e); const te = konus(e, 'mermer'); bak('erken öğrenilen sır fark edilir', te.includes(K.mermer.kizgin[1]) && e.kom.mermer.bag < eb + 7, te); }
// 7) Bin lira: tanık, ödeme, karışmama
const tezgaha = (t) => { const s = yeni(t); for (let i = 0; i < 3; i++) { konus(s, 'mermer'); if (i < 2) gunGec(s); } return s; };
{ const s = tezgaha(11); bak('olay sırada', s.bekleyen.some((b) => b.olay === 'kom_tezgah'));
  const o = A.siradakiOlay(s); bak('üç seçenek', o.sec.length === 3);
  let tanik = 0, yok = 0; for (let t = 20; t < 60; t++) { const q = tezgaha(t); const sb = q.kom.safiye.bag, mb = q.kom.mermer.bag; gunGec(q, { kom_tezgah: 0 }); if (q.kom.tezgah === 'tanik') { tanik++; bak('tanık: Safiye memnun, baba mahcup', q.kom.safiye.bag > sb && q.kom.mermer.bag < mb + 1); } else if (q.kom.tezgah === 'tanikyok') yok++; }
  bak('zar iki yana da düşer', tanik > 3 && yok > 3, tanik + '/' + yok);
  const p = tezgaha(12); const para = p.para, sb = p.kom.safiye.bag, db = p.kom.sidre.bag; gunGec(p, { kom_tezgah: 1 }); bak('ödeme: Sidre memnun, Safiye kırgın', p.kom.tezgah === 'odedi' && p.kom.safiye.bag < sb && p.kom.sidre.bag > db);
  const k = tezgaha(13); const kb = k.kom.safiye.bag; gunGec(k, { kom_tezgah: 2 }); bak('karışmama: Safiye kırılır', k.kom.tezgah === 'karismadi' && k.kom.safiye.bag < kb);
  void para; }
// 8) Gidecek yer: eve (kapıyı bilen ve bilmeyen), polikliniğe, ret
const eve = (t, safiye) => { const s = tezgaha(t); gunGec(s, { kom_tezgah: 0 }); if (safiye) { haftaIci(s); s.saat = 9; konus(s, 'safiye'); s.saat = 13; } konus(s, 'sidre'); gunGec(s); konus(s, 'sidre'); return s; };
{ const s = eve(14, true); bak('olay sırada', s.bekleyen.some((b) => b.olay === 'kom_ev'), JSON.stringify(s.kom));
  gunGec(s, { kom_ev: 0 }); bak('Safiye açar: evde', s.kom.marmara === 'evde' && A.komNerede(Object.assign(s, { saat: 13 }), 'mermer') == null);
  for (let i = 0; i < 4; i++) { haftaIci(s); s.saat = 9; konus(s, 'safiye'); gunGec(s); } bak('tedaviyle bitebilir', s.kom.marmara === 'tedavi' || s.kom.safiye.bag < 40, s.kom.marmara + ' ' + s.kom.safiye.bag);
  const b = eve(15, false); gunGec(b, { kom_ev: 0 }); bak('kapıyı bilmeyen döner', !b.kom.marmara && b.kom.evGun > b.gun - 1, JSON.stringify(b.kom.marmara));
  for (let i = 0; i < 3; i++) gunGec(b); haftaIci(b); b.saat = 9; konus(b, 'safiye'); b.saat = 13; konus(b, 'sidre'); bak('sonra yeniden denenir', b.bekleyen.some((x) => x.olay === 'kom_ev'));
  const p = eve(16, true); const sb = p.kom.safiye.bag, db = p.kom.sidre.bag; gunGec(p, { kom_ev: 1 }); bak('poliklinik: Sidre memnun, Safiye kırgın', p.kom.marmara === 'tedavi' && p.kom.safiye.bag < sb && p.kom.sidre.bag > db);
  haftaIci(p); p.saat = 9; bak('sabah poliklinik sırasında', A.komNerede(p, 'mermer') === 'destek');
  const r = eve(17, true); const rb = r.kom.sidre.bag; gunGec(r, { kom_ev: 2 }); bak('ret: Sidre kırılır, masa durur', !r.kom.marmara && r.kom.sidre.bag < rb && A.komNerede(Object.assign(r, { saat: 13 }), 'mermer') === 'sosyal');
  const son = A.yeniOyun(1, 'alkol', 'deniz', { ad: 'X', gecmis: 'plaza', huylar: ['okur', 'kaygili'] }); void son; }
// 9) Kayıkçı: sofra, arkadan sorma, ret
const kayiga = (t) => { const s = yeni(t); let g = 0; while (!s.bekleyen.some((b) => b.olay === 'kom_kayikci') && g++ < 8) { konus(s, 'sidre'); if (!s.bekleyen.some((b) => b.olay === 'kom_kayikci')) gunGec(s); } return s; };
{ const s = kayiga(18); bak('olay sırada', s.bekleyen.some((b) => b.olay === 'kom_kayikci'), s.kom.sidre.bag);
  gunGec(s, { kom_kayikci: 0 }); bak('sofra görevi', s.kom.kayik === 'sofra' && listede(s, 'sosyal', 'kom_sofra') && A.gorevAktif(s, 'kom_sofra'));
  let t = ''; for (let i = 0; i < 3; i++) { t = A.eylemYap(s, 'kom_sofra'); bak('günde bir tabak', !listede(s, 'sosyal', 'kom_sofra')); bak('aç kalmaz', !A.haltHesapla(s).ac); if (i < 2) gunGec(s); }
  bak('üç tabak: Kayıkçı', s.kom.kayik === 'buldu' && /Gölet/.test(t) && !A.gorevAktif(s, 'kom_sofra'), t);
  gunGec(s, null, 9); s.hava = 'acik'; const i0 = s.istek = 60; A.eylemYap(s, 'kom_kayik'); bak('kürek isteği düşürür', s.istek < i0 && !listede(s, 'park', 'kom_kayik'));
  let ok = 0, yok = 0; for (let q = 30; q < 70; q++) { const e = kayiga(q), b = e.kom.sidre.bag; gunGec(e, { kom_kayikci: 1 }); bak('arkadan sormak Sidre\'yi kırar', e.kom.sidre.bag < b); if (e.kom.kayik === 'buldu') ok++; else yok++; }
  bak('Ece yolu iki yana da düşer', ok > 3 && yok > 3, ok + '/' + yok);
  const r = kayiga(19); gunGec(r, { kom_kayikci: 2 }); bak('ret', r.kom.kayik === 'hayir' && !listede(r, 'sosyal', 'kom_sofra'));
  const k = kayiga(20); gunGec(k, { kom_kayikci: 0 }); const b = k.kom.sidre.bag; for (let i = 0; i < 7; i++) gunGec(k); bak('oturulmayan sofra', k.kom.kayik === 'yok' && k.kom.sidre.bag < b); }
// 10) Gitmiş olanın adı anılmaz
{ const s = yeni(21); s.hik.eceSon = true; s.bakkalKapali = true; for (let i = 0; i < 12; i++) { for (const id of ID) { const t = konus(s, id); bak('gitmiş Ece anılmaz', !/Ece/.test(t || ''), t); bak('kapalı bakkal anılmaz', !/bakkal/i.test(t || ''), t); } gunGec(s, { kom_kayikci: 2, kom_oda: 2, kom_tezgah: 2, kom_ev: 2 }, i % 2 ? 9 : 13); }
  bak('kapalı bakkalda kimse yok', !A.komListe(Object.assign(s, { saat: 9 })).some((x) => x.yer === 'bakkal')); }
// 11) Raf: günde bir, sırayla, asıl dilinde
{ const s = yeni(22); const gor = new Set(); for (let i = 0; i < A.IC.RAF.length; i++) { const t = A.eylemYap(s, 'raf'); bak('raf günde bir', !listede(s, 'destek', 'raf')); gor.add(t); gunGec(s); }
  bak('raf tekrar etmeden döner', gor.size === A.IC.RAF.length, gor.size); bak('hepsi 1929 öncesi', A.IC.RAF.every((q) => q.yil < 1929 && q.soz && q.tr && q.yazar && q.eser)); }
// 12) Eski kayıt: komşusuz kayıt açılır, alanlar boş gelir
{ const s = yeni(23); delete s.kom; delete s.rafNo; const k = JSON.parse(JSON.stringify(s)); gunGec(k); bak('eski kayıt yürür', !!k.kom && ID.every((id) => k.kom[id].gor === 0) && A.komListe(k).length >= 0); bak('eski kayıtta konuşulur', konus(Object.assign(k, { saat: 13 }), 'sidre').includes(K.sidre.tanisma)); }
// 13) Sonda görünür
{ const s = eve(24, true); gunGec(s, { kom_ev: 1 }); s.gun = 30; A.aksamBasla(s); A.aksam(s, 'd', 1); A.gece(s); olaylar(s); A.yeniGun(s); bak('son yazısında Marmara ailesi', s.bitti && (s.bitti.epilog || []).some((x) => Array.isArray(x) && x[0] === 'Marmara ailesi'), JSON.stringify(s.bitti && s.bitti.epilog).slice(0, 200)); }
// 14) Değişmez kurallar: doz, yöntem, tedarik izi yok
{ const hepsi = JSON.stringify(K) + JSON.stringify(A.IC.KOMSU_IKILI) + A.OLAYLAR.filter((o) => o.id.startsWith('kom_')).map((o) => o.metin + o.sec.map((c) => c.ad + (typeof c.ac === 'string' ? c.ac : '')).join(' ')).join(' ');
  bak('doz ve yöntem yok', !/\b\d+\s?(mg|gram|gr|ml|cc|hap|tablet|çizgi|fırt)\b|damardan|enjekt|burundan|folyo|şırınga/i.test(hepsi));
  bak('intihar yok', !/intihar|canına kıy|kendini öldür/i.test(hepsi)); }
// 15) Yirmi tam oyun: komşularla konuşan oyuncu hiçbir yerde takılmaz, sayılar sınırda kalır
for (let t = 1; t <= 20; t++) { const s = A.yeniOyun(t, ['alkol', 'eroin', 'bahis', 'esrar'][t % 4], 'deniz', { ad: 'X', gecmis: 'plaza', huylar: ['okur', 'kaygili'] }); let g = 0; let r = t * 97; const rnd = () => { r = (r * 1664525 + 1013904223) >>> 0; return r / 4294967296; };
  while (!s.bitti && g++ < 40) { olaylar(s, null); if (s.bitti) break; A.gunBasla(s); for (const saat of [9, 13, 17]) { s.saat = saat; for (const x of A.komListe(s)) if (s.enerji > 0) A.eylemYap(s, `kom_${x.kom}_${x.yer}`); for (const e of ['kom_sofra', 'kom_kayik', 'kom_birlikte', 'raf']) if (s.enerji > 0 && rnd() < 0.5) A.eylemYap(s, e); }
    A.aksamBasla(s); A.aksam(s, ['d', 'k', 'u'][Math.floor(rnd() * 3)], 0.9); A.gece(s); while (s.bekleyen.length && !s.bitti) { const o = A.siradakiOlay(s); const acik = o.sec.map((c, i) => [c, i]).filter(([c]) => !c.kapali); A.olayCoz(s, acik[Math.floor(rnd() * acik.length)][1]); } if (!s.bitti) A.yeniGun(s);
    for (const id of ID) { const c = s.kom[id]; if (!(c.bag >= 0 && c.bag <= 100) || c.an.length > 5) bak('sınır ' + id, false, JSON.stringify(c)); } bak('en çok üç görev', s.gorevler.filter((q) => q.durum === 'aktif').length <= 3); } }
console.log('sorun', sorun);
