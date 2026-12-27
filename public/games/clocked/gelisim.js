'use strict';

/* Gelişim: beceri, kıdem, çanta, ev ve üç taraf. Hepsi semtlerde kazanılır.
   Akrep'in kendi hesabı (depo, bakkal, tahsilat) yalnız evine eşya koyan ya da bir tarafa yazılan için değişir;
   semte hiç gitmeyen oyuncunun ayı eskisiyle bire bir aynıdır. */
const ONERI_GELISIM = {
  esik:[2,5,9,14,20], // Beceri puanı → basamak. Aynı işte on vardiya en üst basamağa çıkarır.
  el:.035, kol:.08, dil:.06, ayak:.08, // Bir basamağın etkisi: işte zaman, kesinti, konuşma bedeli, yol.
  // Kol en üstte kesintinin %40'ını siler: aç çalışmak yine erzaktan pahalıdır (ölçüm: test/semt-ay.py).
  kidem:[4,9,15], prim:[.25,.5,1], adlar:['Çırak','Kalfa','Usta'], // Aynı işte geçen gün ve vardiya başına prim.
  goz:6,
  ev:{soba:['Soba',5,'hurda'], kilit:['Kapı kilidi',4,'tamirhane'], radyo:['Lambalı radyo',3,'gazete'], yatak:['Şilte',6,'kumasci']},
  kilit:3, // Evinde yakalanan borçludan Vadeci bu kadar az alır. Kalan borç faiziyle durur.
  rehin:.6, geri:.75, vade:7,
  aidat:2, kapiGun:24, kapiBekle:5, fon:8, harc:.9, taban:.7, oda:1.25,
  toz:{itibar:2, odul:3}
};
const Gelisim = (() => {
  if (SADE) return;
  const a = ONERI_GELISIM;
  const BECERI = {kol:['Kol','aç ve yorgunken semt işlerinde daha az kesilirsin'], el:['El','semt işlerinde elin acele etmez, zaman ağırlaşır'],
    dil:['Dil','konuşarak ödediğin bedel azalır'], ayak:['Ayak','yaya ve bisiklet yolu kısalır']};
  const ISLER = {tezgah:['rakkas','Tezgâh',['dil',2]], hat:['zemberek','Hat',['el',2]], hal:['kumsaati','Hal',['kol',2]], katip:['yelkovan','Kâtip',['dil',1,'el',1]]};
  const TARAF = {oda:['Esnaf Odası','kumasci','riza'], sendika:['Hat Sendikası','lokal',null], idare:['Vakit İdaresi','idare',null]};
  const d = () => G.gelisim ??= {xp:{kol:0,el:0,dil:0,ayak:0}, ev:{}, taraf:{uye:null,gun:0,eski:[],kapi:null}, rehin:null,
    son:{paket:G.ist.paket,cal:G.ist.calinan}, hediye:[], yol:{gun:0,n:0}, soba:0};
  const canta = () => Semt.durum().esya;
  const esyaAdi = id => (a.ev[id] || ONERI_SEMT.esya[id] || [id])[0];

  /* ---------- beceri ---------- */
  const basamak = ad => a.esik.filter(e => (G.gelisim?.xp[ad] || 0) >= e).length;
  function xp(ad, n = 1) {
    const g = d(), once = basamak(ad); g.xp[ad] += n;
    if (basamak(ad) > once) bildir(BECERI[ad][0] + ' ' + basamak(ad) + '. basamak: ' + BECERI[ad][1] + '.' + (Object.keys(BECERI).reduce((n, k) => n + basamak(k), 0) === 1 ? ' Hepsi telefonda: İşler, sonra Hüner.' : ''), 'iyi');
  }
  const el = dt => dt * (1 - a.el * basamak('el'));
  const carpan = c => 1 - (1 - c) * (1 - a.kol * basamak('kol'));
  const bedel = h => h * (1 - a.dil * basamak('dil'));
  const yol = (nasil, dk) => nasil === 'otobus' ? dk : Math.round(dk * (1 - a.ayak * basamak('ayak')));
  function yuru(nasil) { const g = d().yol; if (nasil === 'otobus') return; if (g.gun !== G.gun) Object.assign(g, {gun:G.gun, n:0}); if (g.n++ < 2) xp('ayak'); }

  /* ---------- kıdem ---------- */
  const kez = id => G.semtler?.[id]?.kez || 0;
  function kidem(id) { let k = a.kidem.filter(n => kez(id) >= n).length; if (!k && Object.keys(ISLER).some(i => i !== id && kez(i) >= a.kidem[2])) k = 1; return k; }
  // Vardiya bitince, gün sayısı artmış hâliyle çağrılır. Primi öder, beceriyi yazar, terfi varsa sözünü verir.
  function vardiya(id, ks) {
    const k = kidem(id), [semt,, kazanim] = ISLER[id];
    for (let i = 0; i < kazanim.length; i += 2) xp(kazanim[i], kazanim[i + 1]);
    if (k) { al(a.prim[k - 1]); ks.push(a.adlar[k - 1].toLocaleLowerCase('tr') + ' primi +' + fmt(a.prim[k - 1])); }
    const yeni = a.kidem.indexOf(kez(id)); if (yeni < 0) return null;
    return yeni ? ICERIK[semt].meslek.terfi[yeni - 1] : 'Dördüncü gün. Artık çıraksın: adını soran olursa söyleyecek biri var.';
  }

  /* ---------- taraflar ---------- */
  const uye = t => G.gelisim?.taraf.uye === t;
  const perf = p => uye('sendika') ? Math.max(p, a.taban) : p;
  const satis = h => h * (uye('oda') ? a.oda : 1);
  const sofra = ek => uye('oda') ? 0 : ek;
  const bilet = () => uye('idare') ? 0 : enf(ONERI_SEMT.bilet);
  function yaz(t) {
    const g = d().taraf, s = Semt.durum(); if (g.uye === t) return;
    if (g.uye) { g.eski.push(g.uye); G.itibar = Math.max(0, G.itibar - 1); bildir(TARAF[g.uye][0] + ' defterinden silindin. İtibar −1.', 'kotu'); }
    g.uye = t; g.gun = G.gun;
    if (t !== 'sendika') s.iz = s.iz.filter(x => x !== 'z_sendika');
  }
  // Sendika kaydını lokal kendi izine yazar; iki kayıt burada eşitlenir.
  function esitle() { if (G.semtler?.iz.includes('z_sendika') && !uye('sendika')) yaz('sendika'); }
  const kapiAcik = t => uye(t) && !G.gelisim.taraf.kapi && G.gun >= a.kapiGun && G.gun - G.gelisim.taraf.gun >= a.kapiBekle;
  const kapiNotu = t => G.gun < a.kapiGun ? a.kapiGun + '. günden sonra' : G.gun - G.gelisim.taraf.gun < a.kapiBekle ? 'üyeliğin ' + a.kapiBekle + ' günü doldurmadı' : 0;
  function kapi(t) {
    if (!kapiAcik(t)) return 'Defter kapalı.';
    G.gelisim.taraf.kapi = t;
    if (t === 'idare') return 'Memur indirimi işlendi. Köprü harcınız yüzde on eksik. Gişede adınızı söylemeyin, kıskanırlar.';
    al(a.fon);
    return t === 'oda' ? 'Sandık ayda bir açılır, bu ay sana açıldı. On dört dükkânın payı. Sayma, ayıp olur.' : 'Grev fonu. Greve çıkmadık ama fon çıktı. Al, sırayla alıyoruz.';
  }
  const uyelik = (t, alt) => {
    const g = G.gelisim?.taraf, kapali = g?.eski.includes(t) ? 'defterden silindin' : 0;
    return [...(uye(t) ? [] : [{id:'g_' + t, t:TARAF[t][0] + '’na yazıl', h:enf(a.aidat), alt:alt + (g?.uye && !kapali ? ' · ' + TARAF[g.uye][0] + ' seni siler' : ''), kapali}]),
      ...(uye(t) && !g.kapi ? [{id:'g_kapi', t:{oda:'Oda sandığından pay iste', sendika:'Grev fonundan pay iste', idare:'Köprü harcında memur indirimi'}[t],
        alt:t === 'idare' ? 'harç −%' + Math.round(100 - a.harc * 100) : '+' + fmt(a.fon) + ' · bir kere', kapali:kapiNotu(t)}] : [])];
  };

  /* ---------- çanta ve ev ---------- */
  function tak(id) {
    const c = canta(); if (c.includes(id)) return true;
    if (c.length >= a.goz) { bildir('Çantan dolu: ' + a.goz + ' göz. ' + esyaAdi(id) + ' yerde kaldı.', 'kotu'); return false; }
    c.push(id); return true;
  }
  const cikar = id => { const s = Semt.durum(); s.esya = s.esya.filter(x => x !== id); };
  const evde = ad => !!G.gelisim?.ev[ad] && !G.evsiz;
  const EV_SOZ = {soba:'Haftada bir, yorgun kalktığın sabahı ısıtıp geçirir.', kilit:'Vadeci kapıda beklerken sabrından yer.', radyo:'Sabahları seni kimin sorduğunu söyler.', yatak:'Kısa uyku artık yormaz.'};
  function esyaSat(id) {
    const [ad, fiyat] = a.ev[id], g = G.gelisim, durum = g?.ev[id] ? 'evde var' : canta().includes(id) ? 'çantanda' : g?.rehin?.id === id ? 'rehinde' : 0;
    return {id:'g_' + id, t:ad + ' al', h:enf(fiyat), alt:'eve götürünce kurulur · ' + EV_SOZ[id].toLocaleLowerCase('tr').replace(/\.$/, ''), kapali:durum || (canta().length >= a.goz ? 'çantan dolu' : 0)};
  }
  function esyaAl(id) {
    const [ad, fiyat] = a.ev[id]; if (d().ev[id] || canta().includes(id) || canta().length >= a.goz) return 'Bir tane yeter.';
    ver(enf(fiyat), 'Ev eşyası'); if (G.bitti) return null; tak(id);
    return {soba:'Borusu eğri ama çeker. Sırtında taşı, otobüste kucağına al.', kilit:'Üç anahtar veriyorum. Üçüncüsü kaybettiğin için.', radyo:'Tek kanal çeker. O da ne isterse onu söyler.', yatak:'İçine ne doldurduğumu sorma. Yumuşak, o kadar.'}[id];
  }
  // Eve giren, çantasındaki ev eşyasını kurar.
  function eve() {
    if (!G.semtler) return;
    for (const id of Object.keys(a.ev)) if (canta().includes(id)) { cikar(id); d().ev[id] = G.gun; bildir(a.ev[id][0] + ' eve kuruldu. ' + EV_SOZ[id], 'iyi'); }
  }
  const tahsil = () => DENGE.COLLECT_FORCE - (evde('kilit') && sahne === 'ic_ev' ? a.kilit : 0);
  function sabah() {
    const g = d(), paket = G.ist.paket - g.son.paket;
    if (paket >= 5) { xp('ayak'); xp('kol'); } if (G.ist.calinan > g.son.cal) xp('el');
    g.son = {paket:G.ist.paket, cal:G.ist.calinan}; esitle();
    if (evde('soba') && G.yorgun && g.soba !== haftaNo()) { g.soba = haftaNo(); G.yorgun = false; bildir('Soba sabaha kadar yandı. Yorgunluğun odada kalmadı.', 'iyi'); }
    if (g.rehin && G.gun > g.rehin.gun) { bildir('Rehin vadesi doldu. ' + esyaAdi(g.rehin.id) + ' artık Emanetçi’nin rafında.', 'kotu'); g.rehin = null; }
  }
  function ilan() {
    if (!evde('radyo')) return '';
    const l = []; for (const id of Semt.liste()) for (const k of ICERIK[id].kisiler) if (Semt.siradaki(k)) l.push(k.ad + ' (' + ICERIK[id].ad + ')');
    return 'Radyo · ' + (l.length ? 'Bugün seni soranlar: ' + l.slice(0, 3).join(', ') + '.' : 'Bugün seni soran yok. Hava raporu: yağmur.');
  }

  /* ---------- hediye, kanıt, rehin ---------- */
  const HEDIYE = ['cark', 'kumas'];
  function hediye(y) {
    const id = y.kim && !G.gelisim?.hediye.includes(y.kim) && HEDIYE.find(x => canta().includes(x));
    return id ? [{id:'g_hediye', t:esyaAdi(id) + ' hediye et', alt:'güven +1'}] : [];
  }
  function hediyeVer(y) {
    const id = HEDIYE.find(x => canta().includes(x)), s = Semt.durum(); if (!id || d().hediye.includes(y.kim)) return 'Bir kere yeter.';
    cikar(id); d().hediye.push(y.kim); s.guven[y.kim] = clamp((s.guven[y.kim] || 0) + 1, -3, 8); xp('dil');
    return ['Bunu bana mı getirdin? Fişini kesmeyeyim o zaman.', 'Eli boş gelmemişsin. Ben de seni boş çevirmem.', 'Koy şuraya. Bakınca seni hatırlarım, borcunu değil.'][d().hediye.length % 3];
  }
  const rehinlik = () => Object.keys(a.ev).find(id => canta().includes(id));

  // Bir yerin var olan işlerine yenilerini ekler. Sahibi olmadığı seçeneği eskisine bırakır.
  function ekle(yer, sc, yap) {
    const eski = Semt.hizmet[yer] || {sc:() => [], yap:() => null};
    Semt.hizmet[yer] = {sc:() => [...eski.sc(), ...sc()], async yap(id) { const r = await yap(id); return r !== undefined ? r : eski.yap(id); }};
  }
  const uyeOl = t => { if (uye(t) || G.gelisim?.taraf.eski.includes(t)) return 'Defter belli.'; ver(enf(a.aidat), TARAF[t][0]); if (G.bitti) return null; yaz(t); return true; };
  for (const [id, [, , yer]] of Object.entries(a.ev)) ekle(yer, () => [esyaSat(id)], c => c === 'g_' + id ? esyaAl(id) : undefined);
  ekle('kumasci', () => uyelik('oda', 'çarşıda sattığın %25 fazla eder, lokanta bakkal fiyatına'), c => {
    if (c === 'g_kapi') return kapi('oda');
    if (c === 'g_oda') return uyeOl('oda') === true ? 'Yazdım. Artık çarşı sana müşteri gibi değil, komşu gibi fiyat söyler. İkisi de pahalı ama biri güler.' : 'Defter belli.';
  });
  ekle('idare', () => uyelik('idare', 'Dakkabüs pasosu, aranma −1'), c => {
    if (c === 'g_kapi') return kapi('idare');
    if (c === 'g_idare') { if (uyeOl('idare') !== true) return 'Kaydınız belli.'; G.aranma = Math.max(0, G.aranma - 1); return 'Sicil numaranız verildi. Paso da burada. Mahallenize söylemeyin, selamı keserler.'; }
  });
  {
    const eski = Semt.hizmet.lokal; // Lokal aidatı kendi alır. Buradan yalnız silinen geri yazılmaz ve fon eklenir.
    Semt.hizmet.lokal = {
      sc: () => [...eski.sc().map(o => o.id === 'uye' && G.gelisim?.taraf.eski.includes('sendika') ? {...o, kapali:'defterden silindin'} : o), ...uyelik('sendika', '').filter(x => x.id === 'g_kapi')],
      async yap(c) { if (c === 'g_kapi') return kapi('sendika'); const r = await eski.yap(c); esitle(); return r; }
    };
  }
  ekle('gazete', () => canta().includes('toz') ? [{id:'g_toz', t:'Kavanozdaki tozu haberciye ver', alt:'+' + a.toz.itibar + ' itibar · +1 aranma'}] : [], c => {
    if (c !== 'g_toz') return; if (!canta().includes('toz')) return 'Kavanoz nerede?';
    cikar('toz'); G.itibar = Math.min(DENGE.REP_CAP, G.itibar + a.toz.itibar); G.aranma += 1; Semt.durum().iz.push('toz_haber');
    return 'Yarın manşet: “Kazanda ne kaynıyor?” İmzasız çıkacak. Sen yine de arkana bak.';
  });
  ekle('karakol', () => canta().includes('toz') ? [{id:'g_ihbar', t:'Kavanozdaki tozu teslim et', alt:'+' + fmt(a.toz.odul) + ' · Cemile duyar'}] : [], c => {
    if (c !== 'g_ihbar') return; if (!canta().includes('toz')) return 'Delil nerede?';
    const s = Semt.durum(); cikar('toz'); al(a.toz.odul); s.guven.cemile = clamp((s.guven.cemile || 0) - 2, -3, 8); s.iz.push('toz_ihbar');
    return 'Delil teslim alındı, tutanak tutuldu, kavanoz kayboldu. Ödülünüz bu. Aşçıya selam söyleyin.';
  });
  ekle('emanetci', () => {
    const g = G.gelisim, id = rehinlik(), l = [];
    if (id && !g?.rehin) l.push({id:'g_rehin', t:esyaAdi(id) + ' rehin bırak', alt:'+' + fmt(enf(a.ev[id][1]) * a.rehin) + ' · ' + a.vade + ' günde geri al'});
    if (g?.rehin) l.push({id:'g_geri', t:esyaAdi(g.rehin.id) + ' rehinden al', h:g.rehin.m, alt:'son gün ' + g.rehin.gun, kapali:canta().length >= a.goz ? 'çantan dolu' : 0});
    return l;
  }, c => {
    const g = d();
    if (c === 'g_rehin') { const id = rehinlik(); if (!id || g.rehin) return 'Rafta yer yok.'; const f = enf(a.ev[id][1]); cikar(id); g.rehin = {id, m:f * a.geri, gun:G.gun + a.vade}; al(f * a.rehin, undefined, undefined, false); return 'Fişini kaybetme. Baban da öyle demişti, “kaybetmem” diye.'; }
    if (c === 'g_geri') { if (!g.rehin || canta().length >= a.goz) return 'Önce çantanı boşalt.'; const r = g.rehin; ver(r.m, 'Rehin'); if (G.bitti) return null; g.rehin = null; tak(r.id); return 'Tozunu aldım, faizini de. İkisi de üstünde durmasın.'; }
  });

  /* ---------- telefon ve dekont ---------- */
  const ozet = () => Object.keys(BECERI).map(k => BECERI[k][0] + ' ' + basamak(k)).join(' · ');
  const kidemler = () => Object.keys(ISLER).filter(kez).map(id => ISLER[id][1] + ': ' + (kidem(id) ? a.adlar[kidem(id) - 1].toLocaleLowerCase('tr') : 'yeni') + ', ' + kez(id) + ' gün');
  // Kendi sayfası: dört çubuk, altı göz, dört ev eşyası, kıdem ve taraf. Göze dokununca ne işe yaradığı yazar.
  const ESYA_SOZ = {cark:'Emanetçi alır. Hikâyesi olan birine hediye de edilir.', kumas:'Kumaşçı Rıza alır. Hediye de edilir.',
    toz:'Kanıt. Meydanda Gazete’ye ya da Karakol’a gider, ikisine birden değil.', kutu:'Üç gün dursun, Sıdıka’ya geri ver.'};
  Dakka.bagla('isler', api => {
    if (!G.semtler || G.ebediye || G.kule) return;
    api.git('huner', 'Hüner · ' + ozet() + ' · çanta ' + canta().length + '/' + a.goz);
  });
  Dakka.bagla('huner', api => {
    if (!G.semtler || G.ebediye || G.kule) return api.yazi('Hüner', 'Semtlere gidince dolar.');
    const g = d(), kok = document.createElement('div'); kok.id = 'huner';
    const e = (ust, tip, sinif, s) => { const x = document.createElement(tip); if (sinif) x.className = sinif; if (s) x.textContent = s; ust.append(x); return x; };
    const bilgi = document.createElement('p'); bilgi.id = 'hunerNot'; bilgi.setAttribute('role', 'status');
    const yaz2 = s => { bilgi.textContent = s; };
    const dugme = (ust, sinif, ad, s) => { const b = e(ust, 'button', sinif); b.type = 'button'; b.onclick = () => { for (const x of kok.querySelectorAll('.secili')) x.classList.remove('secili'); b.classList.add('secili'); yaz2(ad + ' · ' + s); }; return b; };
    e(kok, 'h3', '', 'Beceriler');
    const bec = e(kok, 'div', 'beceriler');
    for (const [k, [ad, s]] of Object.entries(BECERI)) {
      const n = basamak(k), son = a.esik[n], b = dugme(bec, 'beceri', ad + ' ' + n + '/5', s.charAt(0).toLocaleUpperCase('tr') + s.slice(1) + '.' + (son ? ' Sonraki basamağa ' + (son - g.xp[k]) + ' puan.' : ' En üst basamak.'));
      e(b, 'span', '', ad); const c = e(b, 'i', 'cubuk'); for (let i = 0; i < 5; i++) e(c, 'i', i < n ? 'dolu' : ''); e(b, 'b', '', String(n)); b.setAttribute('aria-label', ad + ', 5 üzerinden ' + n);
    }
    e(kok, 'h3', '', 'Çanta ' + canta().length + '/' + a.goz);
    const gozler = e(kok, 'div', 'gozler');
    for (let i = 0; i < a.goz; i++) { const id = canta()[i]; if (id) e(dugme(gozler, 'goz', esyaAdi(id), a.ev[id] ? 'Eve götürünce kurulur. ' + EV_SOZ[id] : ESYA_SOZ[id] || 'Dursun.'), 'span', '', esyaAdi(id)); else e(gozler, 'div', 'goz bos', 'boş'); }
    e(kok, 'h3', '', 'Ev');
    const ev = e(kok, 'div', 'gozler ev');
    for (const [id, [ad, fiyat, yer]] of Object.entries(a.ev)) {
      const var2 = !!g.ev[id], satan = {hurda:'Zemberek’te Hurdalık', tamirhane:'Zemberek’te Tamirhane', gazete:'Yelkovan’da Meydan Gazetesi', kumasci:'Rakkas’ta Kumaşçı Rıza'}[yer];
      e(dugme(ev, 'goz' + (var2 ? '' : ' yok'), ad, EV_SOZ[id] + (var2 ? (G.evsiz ? ' Evsizken işlemez.' : ' Evde kurulu.') : ' ' + satan + ' satar, ' + fmt(enf(fiyat)) + '.')), 'span', '', ad + (var2 ? ' ✓' : ''));
    }
    kok.append(bilgi); yaz2('Bir kutuya dokun, ne işe yaradığını yazsın.');
    api.ekle(kok);
    api.yazi('Kıdem', kidemler().length ? kidemler().join(' · ') + '. ' + a.kidem.join(', ') + '. günlerde çırak, kalfa, usta.' : 'Semtlerde çalışınca yazılır. ' + a.kidem.join(', ') + '. günlerde çırak, kalfa, usta.');
    api.yazi('Taraf', g.taraf.uye ? TARAF[g.taraf.uye][0] + ' · ' + g.taraf.gun + '. günden beri.' + (g.taraf.kapi ? '' : G.gun < a.kapiGun ? ' Ayın ' + a.kapiGun + '. gününden sonra kapısını çal.' : ' Son hafta: kapısını çal.') : 'Hiçbirine yazılmadın. Esnaf Odası, Hat Sendikası, Vakit İdaresi: yalnız biri.');
    if (g.rehin) api.yazi('Rehin', esyaAdi(g.rehin.id) + ' Emanetçi’de. ' + fmt(g.rehin.m) + ' ile geri alınır, son gün ' + g.rehin.gun + '.');
  });

  /* ---------- yan sonlar ---------- */
  // Otuzuncu gece. Bir tarafın kapısını açan onunla, açmayan usta kendi işiyle kapatır ayı.
  const YAN = {
    oda:['Çarşının adamı', ['riza', 'On dört dükkân bu ay senin adına kepenk açtı. Defterde “borçlu” yazmıyor, “komşu” yazıyor.'], 'Bizi çarşıda soruyorlarmış. Borç için değil, çay için. Alışamadım.'],
    sendika:['Hattın sözü', ['suna', 'Bant yarın yarım saat geç başlayacak. Sebebini soranlara senin adını verdik. Kızma, kalabalığız.'], 'Yarım saat geç başlayacaklarmış. Otuz günde ilk defa biri zamanı bizim için durdurdu.'],
    idare:['İçerideki imza', ['lutfi', 'Sicil temiz, paso süresiz. Mahallenizden gelen dilekçeler artık sizin masanızda bekleyecek. Hayırlı olsun mu diyelim?'], 'Paso cebinde, adın listede. Nuri selamı kısa kesti bugün. Sen de fark ettin.'],
    usta:['Elin işi tanıdı', ['ben', 'Aynı işte on beş gün. Artık saat sormuyorum, elim biliyor. Usta dediler, dönüp arkama baktım.'], 'Usta olmuşsun. Babam da ustaydı. O saat tamir ederdi, sen saat yetiştiriyorsun.']
  };
  const yanSon = () => G.gelisim?.taraf.kapi || (Object.keys(ISLER).some(i => kez(i) >= a.kidem[2]) ? 'usta' : null);
  async function aySonu() { const s = YAN[yanSon()]; if (!s) return; await de2(...s[1]); await de2('elif', s[2]); }
  function fis(s) {
    const g = G.gelisim; if (!g || !G.semtler?.gorulen.length) return; // Sokağından hiç çıkmayanın dekontu eskisiyle aynı kalır.
    const l = [Object.keys(BECERI).some(basamak) ? ozet() : '', ...kidemler().filter(x => !x.includes('yeni')), g.taraf.uye ? TARAF[g.taraf.uye][0] : ''].filter(Boolean);
    if (G.aySonu && yanSon()) l.push('“' + YAN[yanSon()][0] + '”');
    if (l.length) s.splice(s.length - 1, 0, ['Hüner', l.join(' · ')]);
  }
  return {basamak, xp, el, carpan, bedel, yol, yuru, kidem, vardiya, uye, perf, satis, sofra, bilet, tak, evde, eve, tahsil, sabah, ilan, hediye, hediyeVer, fis, esitle, yanSon, aySonu};
})();
