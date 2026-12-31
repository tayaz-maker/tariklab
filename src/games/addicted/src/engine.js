/* ADDICTED — oyun motoru (saf mantık, DOM yok). Tarayıcıda window.ADX, Node'da module.exports. */
(function (root) {
  'use strict';

  const IC = typeof module !== 'undefined' && module.exports ? require('./icerik.js') : root.ADX_ICERIK;
  const MAX_GUN = 30;
  const mp = (s) => IC.MADDELER[s.madde || 'alkol'].p;
  const mdil = (s) => IC.MADDELER[s.madde || 'alkol'].dil;
  const MP = (m) => IC.MADDELER[m].p;
  const madAd = (m) => IC.MADDELER[m].ad;
  // Türkçe ek: 'a' yönelme, 'dan' ayrılma, 'dı' geçmiş (ses uyumu, sertleşme, istisnalar)
  const DAVRANIS = (m) => IC.MADDELER[m].sinif === 'davranis';
  const EK_ISTISNA = { alkol: { a: 'alkole', dan: 'alkolden', dı: 'alkoldü' }, bahis: { a: 'bahse', dan: 'bahisten', dı: 'bahisti' } };
  function ek(w, tur) {
    const lw = w.toLocaleLowerCase('tr'), ist = EK_ISTISNA[lw];
    if (ist) return w[0] + ist[tur].slice(1);
    const sesli = 'aeıioöuü'; let sv = 'a'; for (let i = lw.length - 1; i >= 0; i--) if (sesli.includes(lw[i])) { sv = lw[i]; break; }
    const son = lw[lw.length - 1], sonSesli = sesli.includes(son), sert = 'fstkçşhpx'.includes(son), ince = 'eiöü'.includes(sv);
    const ap = /^(xanax|lirika)$/.test(lw) ? "'" : '';
    if (tur === 'a') return w + ap + (sonSesli ? 'y' : '') + (ince ? 'e' : 'a');
    if (tur === 'dan') return w + ap + (sert ? 't' : 'd') + (ince ? 'e' : 'a') + 'n';
    return w + ap + (sonSesli ? 'y' : '') + (sert ? 't' : 'd') + ({ a: 'ı', ı: 'ı', o: 'u', u: 'u', e: 'i', i: 'i', ö: 'ü', ü: 'ü' }[sv] || 'ı');
  }
  const tolM = (s, m) => (m === s.madde ? s.tolerans : s.tolM[m] || 0);
  function tolEkle(s, m, v) { if (m === s.madde) d(s, 'tolerans', v); else s.tolM[m] = Math.max(0, Math.min(100, (s.tolM[m] || 0) + v)); }
  function bagEkle(s, m, v) { s.bag[m] = Math.max(0, Math.min(100, (s.bag[m] || 0) + v)); }
  const stokVar = (s, m) => (m === s.madde ? s.stok : s.yanStok[m] || 0);
  function stokDus(s, m) { if (m === s.madde) d(s, 'stok', -1); else s.yanStok[m] = Math.max(0, (s.yanStok[m] || 0) - 1); }
  const yasal = (M) => !!(IC.MADDELER[M] && IC.MADDELER[M].yasal);
  const enf = (s) => s.enf || 1;
  // Para: içeride 1 birim 10 lira. Sayılar büyütülmedi ki eski kayıtlar bozulmasın; ekranda 2026 fiyatlarının ölçeği yazar.
  const TL = (n) => { const v = Math.round(n || 0) * 10; return (v < 0 ? '−' : '') + String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + '₺'; };
  const yasadisiStok = (s) => (!yasal(s.madde) && s.stok > 0) || Object.entries(s.yanStok).some(([k, v]) => !yasal(k) && v > 0);
  // Cemo yoksa köşede artık Sami durur
  const SAMI = { nun: 'nin', dan: 'den', ya: 'ye', yla: 'yle', yu: 'yi', da: 'de' };
  const yerine = (s, t) => (s.cemoYok ? String(t).replace(/Cemo(?:'(nun|dan|ya|yla|yu|da))?/g, (a, e) => 'Sami' + (e ? "'" + SAMI[e] : '')) : t);
  function coz(s, str, m) {
    const M = IC.MADDELER[m || s.madde], D = M.dil;
    const f = (x) => String(x).replace(/\{(\w+)\}/g, (a, k) => (k === 'M' ? M.ad : k === 'seri' ? s.seri : GUN_JETON[k] ? gunJeton(s, k) : D[k] != null ? yerine(s, Array.isArray(D[k]) ? sec(s, D[k]) : D[k]) : a));
    return f(f(str));
  }
  const GUNLER = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
  // gün adı bugüne denk gelirse başka söylenir: perşembe günü "Perşembe gel" değil "Bu akşam gel"
  const GUN_JETON = { prs: [3, 'perşembe', 'bu akşam'], Prs: [3, 'Perşembe', 'Bu akşam'], cum: [4, 'cuma', 'bu akşam'], Cum: [4, 'Cuma', 'Bu akşam'], CumH: [4, 'Cuma', 'Haftaya cuma'], CumaK: [4, 'Cumaya', 'Haftaya cumaya'], Pzr: [6, 'Pazar', 'Bugün'] };
  const gunJeton = (s, k) => GUN_JETON[k][dow(s) === GUN_JETON[k][0] ? 2 : 1];
  const isGunu = (g) => (g - 1) % 7 < 5; // ofis, poliklinik ve daireler hafta içi açık
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const r1 = (v) => Math.round(v);

  /* ---------- RNG (tohumlu, kayda yazılır) ---------- */
  function rnd(s) {
    let t = (s.rng = (s.rng + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const sec = (s, arr) => arr[Math.floor(rnd(s) * arr.length)];
  // sık gelen satırlar sırayla döner: hepsi görülmeden aynısı gelmez
  function degis(s, k, L) { const o = (s.sonSatir = s.sonSatir || {}); o[k] = o[k] == null ? Math.floor(rnd(s) * L.length) : (o[k] + 1) % L.length; return L[o[k] % L.length]; }

  /* ---------- Değer değiştirme + gün özeti ---------- */
  const SINIR = { para: [-99999, 999999], saglik: [0, 100], istek: [5, 100], mood: [0, 100], tolerans: [0, 100], perf: [0, 100], stok: [0, 99] };
  // Beden tavanı: son 7 gecenin kullanımı ve teşhisler toparlanmayı sınırlar (temiz hafta = 100)
  function saglikTavan(s) {
    const son = (s.geceler || []).slice(-7), mad = (s.gecelerMadde || []).slice(-7);
    let yuk = 0;
    son.forEach((x, i) => { if (x === 'u') yuk += 3; else if (x === 'k') yuk += 1.5; if (x !== 'd' && (mad[i] || '').includes('+')) yuk += 1; });
    return Math.round(clamp(100 - yuk - 2 * Math.min(4, Object.keys(s.durumlar || {}).length), 60, 100));
  }
  function d(s, k, v) {
    if (!v) return 0;
    if (s.nit && (k === 'saglik' || k === 'istek')) { v = Math.round(rpgD(s, k, v)); if (!v) return 0; }
    let [a, b] = SINIR[k];
    if (k === 'saglik' && v > 0) b = Math.max(s.saglik, saglikTavan(s));
    const once = s[k];
    s[k] = clamp(s[k] + v, a, b);
    const fark = s[k] - once;
    s.ozet[k] = (s.ozet[k] || 0) + fark;
    if (k === 'para' && fark) hareketYaz(s, fark);
    return fark;
  }
  // bankadaki "Son hareketler": her para değişimi kendi adıyla yazılır; adı veren işlem s._et'i kısa süre doldurur
  function hareketYaz(s, v) { const L = (s.hareket = s.hareket || []); L.push({ g: s.gun, v, t: s._et || (v > 0 ? 'Gelen para' : 'Kart harcaması') }); if (L.length > 24) L.shift(); }
  function etiketli(s, ad, f) { s._et = ad; try { return f(); } finally { delete s._et; } }
  function dc(s, cid, k, v) {
    const c = s.kisiler[cid];
    if (!v || !c) return 0;
    if (k === 'suphe' && c.biliyor) return 0;
    if (s.nit) { v = Math.round(rpgDc(s, cid, k, v)); if (!v) return 0; }
    const once = c[k];
    c[k] = clamp(c[k] + v, 0, 100);
    if (k === 'bag' && v <= -4 && (s.faz === 'gun' || s.faz === 'sabah') && cid !== 'kaan') s.gunOfke = true;
    const key = cid + '.' + k;
    s.ozet[key] = (s.ozet[key] || 0) + (c[k] - once);
    return c[k] - once;
  }
  const log = (s, metin, tur) => { s.log.push({ g: s.gun, t: metin, tur: tur || 'n' }); if (s.log.length > 160) s.log.shift(); };

  /* ---------- Kişiler ---------- */
  function kisilerYeni() {
    return {
      partner: { id: 'partner', ad: 'Deniz', rol: 'Partner', bag: 55, suphe: 22, biliyor: false, yalan: 0, gor: 7 },
      aile: { id: 'aile', ad: 'Annen', rol: 'Aile', bag: 55, suphe: 12, biliyor: false, yalan: 0, gor: 3 },
      kaan: { id: 'kaan', ad: 'Kaan', rol: 'Eski arkadaş', bag: 65, suphe: 0, biliyor: true, yalan: 0, gor: 0 },
      is: { id: 'is', ad: 'Selin Hanım', rol: 'Müdür', bag: 50, suphe: 8, biliyor: false, yalan: 0, gor: 0 },
      emre: { id: 'emre', ad: 'Emre', rol: 'İş arkadaşı', bag: 50, suphe: 0, biliyor: false, yalan: 0, gor: 0 },
      sponsor: { id: 'sponsor', ad: 'Hasan abi', rol: 'Sponsor', bag: 45, suphe: 0, biliyor: true, yalan: 0, gor: 0 },
      satici: { id: 'satici', ad: 'Cemo', rol: 'Torbacı', bag: 40, suphe: 0, biliyor: true, yalan: 0, gor: 0 },
    };
  }
  const gizlenenler = (s) => ['partner', 'aile', 'is'].filter((k) => !(k === 'partner' && s.partnerGitti) && !(k === 'is' && !s.isVar)).map((k) => s.kisiler[k]);
  const maxSuphe = (s) => Math.max(0, ...gizlenenler(s).filter((c) => !c.biliyor).map((c) => c.suphe));
  /* ---------- HALT: aç, öfkeli, yalnız, yorgun ---------- */
  const SOSYAL_EYLEM = ['partner', 'aileara', 'kaan', 'grup', 'sponsor', 'yedam', 'bar', 'emre'];
  function haltHesapla(s) {
    const sos = SOSYAL_EYLEM.some((x) => s.bugun.includes(x)) || s.sosyalTemas;
    return {
      ac: !s.bugun.includes('yemek'),
      ofke: !!s.gunOfke || s.mood < 28,
      yalniz: !sos,
      yorgun: !s.bugun.includes('dinlen') && (s.niyet === 'paragunu' || s.enerjiMax <= 2 || s.yoksunluk >= 0.6 || s.bugun.includes('mesai') || s.hangover || s.durumlar.uyku != null),
    };
  }
  const bilenSayisi = (s) => gizlenenler(s).filter((c) => c.biliyor).length;
  const toplamYalan = (s) => gizlenenler(s).reduce((a, c) => a + c.yalan, 0);

  /* ---------- Ses: bahaneler ---------- */
  const BAHANELER = [
    { id: 'sadece', soz: 'Sadece bu akşam. Yarın bırakırsın.', cevap: 'Her "sadece bu akşam" bir öncekinin tekrarıydı.', w: () => 1 },
    { id: 'hakettin', soz: 'Bugün çok çalıştın. Hak ettin.', cevap: 'Yorgunluk ödül değil, dinlenme ister.', w: (s) => (s.bugun.filter((a) => a === 'calis' || a === 'mesai').length >= 2 ? 3 : 0) },
    { id: 'berbat', soz: 'Gün zaten berbattı. Bari gece kurtarsın.', cevap: 'Kötü bir gün, kötü bir geceyi hak etmez.', w: (s) => (s.mood < 40 ? 3 : 0) },
    { id: 'kontrol', soz: 'Bak, günlerdir dayanıyorsun. Kontrol sende. Bir tane bir şey yapmaz.', cevap: 'Kontrol bende olduğu için bir tane bile almıyorum.', w: (s) => (s.seri >= 3 ? 4 : 0) },
    { id: 'anlamaz', soz: 'Deniz seni anlamıyor zaten.', cevap: 'Anlamıyorsa anlatırım. Kaçarak değil.', baska: (s) => (s.partnerGitti ? { soz: 'Deniz de gitti işte. Kimin için dayanıyorsun?', cevap: 'Kendim için. İlk kez kendim için.' } : null), w: (s) => (s.kisiler.partner.bag < 40 ? 3 : 0) },
    { id: 'cuma', soz: 'Hafta sonu geldi. Herkes bir şey yapıyor.', cevap: 'Herkes benim yerime sabah uyanmıyor.', w: (s) => ([4, 5].includes(dow(s)) ? 3 : 0) },
    { id: 'paran', soz: 'Cebinde para var. Neyi bekliyorsun?', cevap: 'Param var çünkü harcamadım. Böyle kalsın.', w: (s) => (s.para > 1800 ? 2 : 0) },
    { id: 'mahvoldun', soz: 'Zaten mahvoldun. Ne fark eder?', cevap: 'Fark eder. Her gece yeniden başlayabilirim.', w: (s) => (s.saglik < 40 || s.sonKayma === s.gun ? 4 : 0) },
    { id: 'uyku', soz: 'Böyle uyuyamazsın. Biraz rahatla, sabah işin var.', cevap: 'Uykusuzluk geçer. Bu da geçecek.', baska: (s) => (!s.isVar || dow(s) === 4 || dow(s) === 5 ? { soz: 'Böyle uyuyamazsın. Biraz rahatla, yarın toparlanırsın.' } : null), w: (s) => (s.yoksunluk > 0.15 ? 4 : 0) },
    { id: 'kaan', soz: 'Kaan bekliyor. Ayıp olur.', cevap: 'Kaan\'ı seviyorum ama onun gecesi benim gecem değil.', w: (s) => (!s.kaanOldu && !s.kaanAyik && !s.ikramci && (s.bugun.includes('kaan') || s.kaanSoz) ? 5 : 0) },
    { id: 'kimse', soz: 'Kimse bilmiyor. Kimse bilmeyecek.', cevap: 'Ben biliyorum. Bu yeter.', w: (s) => (bilenSayisi(s) === 0 && maxSuphe(s) < 35 ? 2 : 0) },
    { id: 'hedef', soz: 'O hedef zaten hayal. Kimi kandırıyorsun?', cevap: 'Hayal değil; her gün bir adım.', w: (s) => (s.hedefHayat ? 1.5 : 0) },
    { id: 'hissetme', soz: 'Bunu hissetmek zorunda değilsin.', cevap: 'Hissedebilirim. Hissetmek beni öldürmez.', w: (s) => (s.istek > 60 ? 2 : 1) },
  ];
  const bahane = (id, s) => { const b = BAHANELER.find((x) => x.id === id), y = b && s && b.baska && b.baska(s); return y ? Object.assign({}, b, y) : b; };
  // Ses düellosu: her bahaneye üç cevap. g = "güçlü" (yalnız bugün gerçekten doğruysa işler; kendine yalan geri teper),
  // o = "orta" (her zaman biraz işler), t = "tuzak" (pazarlık gibi durur, Ses'i besler).
  const bugunYapti = (s, ...ids) => ids.some((x) => s.bugun.includes(x));
  const SES_CEVAP = {
    sadece: {
      g: ['"Dün de \'sadece bu akşam\' demiştin."', (s) => !!s.dunKullandi, '…Dün başkaydı.', 'Dün mü? Dün temizdin. Bir gece hak ettin işte.'],
      o: ['"Yarın diye bir şey yok. Bu gece var."', 'Güzel laf. Saat ikide de söyleyebilecek misin?'],
      t: ['"Tamam, ama gerçekten son."', 'Tabii. Son. Her zamanki gibi.'],
    },
    hakettin: {
      g: ['"Bugünün ödülü cebimde: kazandığım para."', (s) => bugunYapti(s, 'calis', 'mesai', 'isara', 'kurye', 'calgig'), '…Para harcanmak içindir.', 'Ne parası? Bugün tek kuruş kazanmadın.'],
      o: ['"Hak etmek başka, istemek başka."', 'Kelime oyunu. Canın çekiyor, biliyorsun.'],
      t: ['"Küçük bir ödül, o kadar."', 'Küçük. Tabii. Küçükten başlarız.'],
    },
    berbat: {
      g: ['"Berbat günü biriyle konuşarak atlattım."', (s) => !haltHesapla(s).yalniz, '…Onlar gider. Ben kalırım.', 'Kiminle? Bugün kimseyi görmedin.'],
      o: ['"Kötü gün geçer. Sabah yenisi gelir."', 'Sabaha kadar çok var.'],
      t: ['"Haklısın, bugün gerçekten çok kötüydü."', 'Değil mi? Gel, düzeltelim.'],
    },
    kontrol: {
      g: ['"Kontrol bende, çünkü tek başıma değilim."', (s) => !!s.sponsor || bilenSayisi(s) > 0, '…Onlar her gece yanında olmayacak.', 'Tek başınasın. Ne yaşadığını kimse bilmiyor bile.'],
      o: ['"Kontrol bende. O yüzden hayır."', 'Ne kadar da eminsin.'],
      t: ['"Gerçekten bir tane olursa…"', 'Bir tane. Söz. İkimizin arasında.'],
    },
    anlamaz: {
      g: ['"Anlıyor. Çünkü ona anlattım."', (s) => s.kisiler.partner.biliyor && !s.partnerGitti, '…Bakalım ne kadar dayanır.', (s) => (s.partnerGitti ? 'Deniz gitti. Anlatacak kimse kalmadı.' : 'Anlattın mı ki? Hiçbir şey bilmiyor.')],
      o: ['"Anlamıyorsa konuşurum. Seninle değil, onunla."', 'Konuş. Ben beklerim.'],
      t: ['"Belki de gerçekten anlamıyordur."', 'Bir ben anlıyorum seni.'],
    },
    anlamazYok: {
      g: ['"Bugün birinin yüzüne bakıp konuştum. Yalnız değilim."', (s) => !haltHesapla(s).yalniz, '…Onlar da gider.', 'Kiminle? Bugün kimsenin yüzünü görmedin.'],
      o: ['"Dönsün diye değil, döndüğümde ben burada olayım diye."', 'Süslü laf. Yatak hâlâ yarı boş.'],
      t: ['"Kimse için, galiba."', 'Aynen. O zaman kimse de kızmaz.'],
    },
    cuma: {
      g: ['"Ben de bir şey yaptım: bugün kendime ait bir şey."', (s) => bugunYapti(s, 'kos', 'yuruyus', 'gitar', 'satranc', 'bilardo', 'sahne', 'calgig', 'gonullu', 'oku', 'yemekyap', 'gunluk', 'guvercin', 'nefesatolye'), '…Çok eğlenceli olmalı.', 'Ne yaptın? Hiçbir şey. Herkes dışarıda, sen buradasın.'],
      o: ['"Herkesin hafta sonu benimki değil."', 'Yalnızlık böyle konuşur.'],
      t: ['"Hafta sonu bir kere olur."', 'Aynen. Kaçırma.'],
    },
    paran: {
      g: ['"Param var, çünkü günlerdir sana vermiyorum."', (s) => s.seri >= 2, '…Biriktir bakalım.', 'Günlerdir mi? Dün gece neyle aldın peki?'],
      o: ['"Para beklemez. Ben beklerim."', 'Bekle. Ben de beklerim.'],
      t: ['"Az bir şey harcasam anlaşılmaz."', 'Kimse hesap sormaz. Hadi.'],
    },
    mahvoldun: {
      g: ['"Mahvolmuş biri bugün çalışmazdı."', (s) => s.isGitti || bugunYapti(s, 'calis', 'isara', 'kurye', 'calgig', 'gonullu'), '…Yarın da kalkabilecek misin?', 'Çalışmadın ki. Bütün gün neredeydin?'],
      o: ['"Fark eder. Her gece yeniden başlanır."', 'Kaç kere başlayacaksın?'],
      t: ['"Belki de haklısın."', 'Haklıyım. Bırak kendini.'],
    },
    uyku: {
      g: ['"Bedenimi bugün yordum. Uyurum."', (s) => bugunYapti(s, 'kos', 'yuruyus', 'dinlen', 'nefesatolye', 'amatem'), '…Saat üçte görüşürüz.', 'Yordun mu? Bütün gün oturdun. Uyku nereden gelecek?'],
      o: ['"Uykusuzluk geçer."', 'Geçmiyor ama. Biliyorsun.'],
      t: ['"Sadece uyumak için. İlaç niyetine."', 'İlaç. Güzel dedin.'],
    },
    kaan: {
      g: ['"Kaan\'a \'bu gece yokum\' dedim bile."', (s) => !s.kaanSoz, '…Arkadaşlık böyle mi olur?', 'Demedin. Söz verdin. Sözünden mi döneceksin?'],
      o: ['"Kaan büyük adam, idare eder."', 'Bekliyor ama. Masada yerin boş.'],
      t: ['"Uğrar çıkarım. Bir şey kullanmam."', 'Uğra. Sadece uğra.'],
    },
    kimse: {
      g: [(s) => (s.sponsor ? '"Hasan abi biliyor. Yarın yüzüne bakacağım."' : '"Bilen biri olacak. Yakında anlatacağım."'), (s) => !!s.sponsor, '…O da bir gün bıkar.', 'Yakında. Hep yakında. Şimdilik bir tek ben biliyorum.'],
      o: ['"Bilmemeleri beni temize çıkarmıyor."', 'Ne ahlaklısın bu gece.'],
      t: ['"Doğru… kimse anlamaz."', 'Kimse. İkimizin sırrı.'],
    },
    hedef: {
      g: ['"Hayal değil. Şu an yolundayım."', (s) => { const h = hayat(s); return !!(h && h.ok(s)); }, '…Şimdilik.', 'Yolunda mı? Rakamlara bak. Olmuyor.'],
      o: ['"Hayal olsun. Benim hayalim."', 'Hayalle karın doymaz.'],
      t: ['"Belki fazla hayalperestim."', 'Nihayet dürüstsün.'],
    },
    hissetme: {
      g: ['"Hissediyorum ve hâlâ ayaktayım."', (s) => s.mood >= 40, '…Ne kadar sürer bu?', 'Ayakta mısın? Aynaya bak.'],
      o: ['"Duygu geçer. Sen de geçersin."', 'Ben geçmem. Ben beklerim.'],
      t: ['"Bir süre hissetmesem fena olmazdı."', 'Ben de onu diyorum.'],
    },
    sinav7: {
      g: ['"Bu haftayı tek başıma geçirmedim. Kutlamayı da onlarla yaparım."', (s) => !!s.sponsor || bilenSayisi(s) > 0, '…Onlar seni tanımıyor. Ben tanıyorum.', 'Kimle? Kimse bilmiyor ki neyi kutlayacaksın.'],
      o: ['"Yedi günü bir geceye satmam."', 'Yedi gün. Ne büyük servet.'],
      t: ['"Bir kutlama… sonra sekizden devam."', 'Aynen öyle. Yarın sekiz.'],
    },
    sinav14: {
      g: ['"Bu gece aç değilim, yalnız değilim, yorgun değilim. Seni dinlemek zorunda değilim."', (s) => !Object.values(haltHesapla(s)).some(Boolean), '…Hazırlıklı gelmişsin.', 'Öyle mi? Kendine bir bak: bu hâlde mi söylüyorsun bunu?'],
      o: ['"İki hafta kanıt değil, başlangıç."', 'Başlangıç. Daha ne kadar başlayacaksın?'],
      t: ['"Belki gerçekten o kadar da kötü değilimdir."', 'Değilsin. Hiç olmadın.'],
    },
    sinav21: {
      g: ['"Üç haftada sana verecek cevaplarım birikti."', (s) => Object.values(s.ses).filter((x) => x.cevap).length >= 3, '…Ezber.', 'Kaç cevabın var ki? Say bakalım.'],
      o: ['"Vedalaşmaya gerek yok. Kapı kapalı."', 'Kapılar açılır.'],
      t: ['"Bir kere… veda niyetine."', 'Veda. Ne güzel söyledin.'],
    },
  };
  const sesAnahtar = (s) => (s.sinav && s.sinav.aktif && SES_CEVAP['sinav' + s.sinav.n] ? 'sinav' + s.sinav.n : s.bugunBahane === 'anlamaz' && s.partnerGitti ? 'anlamazYok' : s.bugunBahane);
  function sesYeni() {
    const o = {};
    BAHANELER.forEach((b) => (o[b.id] = { guc: 10, cevap: false, yenik: 0, galip: 0 }));
    return o;
  }
  // Mahallede yürümek: tetik kapılarının önünden geçmek isteği oynatır (yer başına günde bir kez)
  function bolgeGecis(s, yer) {
    if (s.faz !== 'gun') return null;
    s.bolgeGun = s.bolgeGun || {};
    if (s.bolgeGun[yer] === s.gun) return null;
    const md = s.madde, kimyasal = md !== 'alkol' && !DAVRANIS(md), b = (s.bag[md] || 0);
    const sid = Math.min(3, Math.round(b / 30));
    let r = null;
    if (yer === 'sosyal') {
      const v = (md === 'alkol' ? 4 : 2) + sid;
      r = { ikon: '🍺', istek: v, metin: md === 'alkol' ? 'Meyhanenin önünden geçtin. Kapı aralık, rakı kokusu sokağa taşıyor.' : 'Meyhanenin önünden geçtin. İçeride kahkahalar, Kaan\'ın sesi.', ses: 'Sadece bir uğra…' };
    } else if (yer === 'riskli') {
      const v = (kimyasal ? 5 : 2) + sid;
      r = { ikon: '⚠', istek: v, metin: kimyasal ? 'Arka sokaktan geçtin. Köşedeki adam seni tanıdı, başıyla selam verdi.' : 'Arka sokaktan geçtin. Duvar dibinde boş şişeler, bir de kupon yığını.', ses: 'Buraya kadar gelmişken…' };
    } else if (yer === 'bakkal') {
      if (md === 'alkol') r = { ikon: '🛒', istek: 2 + sid, metin: 'Bakkalın vitrininde soğuk biralar dizili.', ses: 'Bir tane alsan kim anlar?' };
      else if (md === 'bahis') r = { ikon: '🛒', istek: 3 + sid, metin: 'Bakkalın camında bu akşamın maçları asılı. Oranlar fena değil.', ses: 'Bu oran bir daha gelmez.' };
      else return null;
    } else if (yer === 'park') {
      r = { ikon: '🌳', istek: -3, metin: 'Parkın içinden geçtin. Gölet, ağaçlar, birkaç dakika sessizlik.', ses: '' }; d(s, 'mood', 1);
    } else if (yer === 'destek') {
      if (s.seri < 1 && !s.atlas.destek) return null;
      r = { ikon: '💗', istek: -2, metin: 'Destek Merkezi\'nin önünden geçtin. Kapıdaki afiş: "Bugün de buradayız."', ses: '' };
    }
    if (!r) return null;
    s.bolgeGun[yer] = s.gun;
    if (s.skuter === s.gun && r.istek > 0) { r.istek = Math.ceil(r.istek / 2); r.metin = r.metin.replace(/geçtin\./, 'skuterle hızla geçtin.'); }
    // arka sokak ve meyhane sağlam iradeyle daha az çeker
    if (r.istek > 0) r.istek = Math.max(1, r.istek - Math.max(0, att(s, 'irade') - 4));
    d(s, 'istek', r.istek);
    return r;
  }
  function enGucluBahane(s, cevapsiz) {
    // sınav günü: destek önce bu gecenin bahanesine cevap öğretir
    if (cevapsiz && s.sinav && SINAV[s.sinav.n] && s.ses[SINAV[s.sinav.n].bahane] && !s.ses[SINAV[s.sinav.n].bahane].cevap) return SINAV[s.sinav.n].bahane;
    let best = null;
    for (const b of BAHANELER) {
      const x = s.ses[b.id];
      if (cevapsiz && x.cevap) continue;
      if (b.id === 'kaan' && (s.kaanOldu || s.kaanAyik)) continue;
      if (!best || x.guc > s.ses[best].guc) best = b.id;
    }
    return best;
  }
  // Sınav geceleri: temiz serinin dönüm noktalarında Ses'in en güçlü hamlesi
  const SINAV = {
    7: { taban: 70, bahane: 'hakettin', ad: 'Birinci hafta', soz: 'Bir hafta oldu. Yedi gün! Bunu kutlamayacak mısın? Bir tane, sadece kutlamak için.' },
    14: { taban: 66, bahane: 'kontrol', ad: 'Pembe bulut', soz: 'İki haftadır tertemizsin. Demek ki bağımlı değilmişsin. Herkes gibi arada bir yapabilirsin artık.' },
    21: { taban: 62, bahane: 'kontrol', ad: 'Üçüncü hafta', soz: 'Üç hafta. İyileştin, bitti. Artık bana ihtiyacın yok; o yüzden bir kere görüşsek ne olur?' },
  };
  // [metin, koşul]: gidenler, ölenler ve bitmiş işler tetik olarak dönmez; yokluklarının kendisi tetik olur
  const TETIK = [['Radyoda o şarkı çaldı.'], ['Rüyanda kullandın. Uyandığında ağzında tadı vardı.', (s) => !DAVRANIS(s.madde)], ['Rüyanda kupon tuttu. Uyandığında elin telefondaydı.', (s) => s.madde === 'bahis'], ['Rüyanda bir ekran sonsuza kadar aşağı aktı. Uyandığında elin yastığın altında telefonu arıyordu.', (s) => s.madde === 'porno'], ['Otobüste biri o kokuyu sürmüştü.'],
    ['Kaan bir hikâye paylaştı: eski ekip, eski masa.', (s) => !s.kaanOldu && !s.kaanAyik], ['Kaan\'ın numarası hâlâ rehberde. Silemedin.', (s) => s.kaanOldu],
    ['Bankadan maaş bildirimi: para orada, duruyor.', (s) => s.isVar && dow(s) === 5], ['Selin Hanım sabah sabah sert bir e-posta attı.', (s) => s.isVar && !haftaSonu(s)], ['Bir iş başvurusu daha: "Değerlendirmemiz olumsuz sonuçlanmıştır."', (s) => !s.isVar && !s.muzisyen && !s.kuryeci && !haftaSonu(s)],
    ['Deniz\'le küçük bir tartışma.', (s) => !s.partnerGitti], ['Yatağın öbür yarısı soğuktu.', (s) => s.partnerGitti]];
  const SABAH_SES = {
    kullanici: ['Günaydın. Akşamı düşün, gün daha kolay geçer.', 'Bugün de idare ederiz. Her zamanki gibi.', 'Kimse bir şey fark etmedi. Aferin.'],
    yoksun: ['Bu ağrı geçmeyecek. Ben geçiririm.', 'Neden kendine bunu yapıyorsun?', 'Bir gece. Sadece bir gece ve bu biter.'],
    temiz: ['Hâlâ buradayım.', 'Sessiz olduğumu sanma.', 'Bu iyi hâlin ne kadar sürer sence?'],
    kayma: ['Gördün mü? Yine geldin.', 'Boşuna uğraşıyorsun.', 'Dün gece güzeldi, değil mi?'],
  };

  /* ---------- Rütbeler (bağımlı türleri) ---------- */
  const RUTBELER = [
    { id: 'kronik', ad: 'Kronik', yol: 'dusus', ac: 'Tolerans tavanda, beden pes etmek üzere. Artık keyif için değil, ayakta kalmak için kullanıyorsun.', etki: 'Sağlık kaybı %30 artar', mod: { saglikHasar: 1.3 } },
    { id: 'coklu', ad: 'Çoklu Kullanıcı', yol: 'dusus', ac: 'Birden fazla maddeye bağımlısın. Biri yetmeyince öteki, biri bitince öteki. Her biri ötekinin riskini büyütüyor.', etki: 'İstek artışı +2', mod: { istekTick: 2 } },
    { id: 'cozulen', ad: 'Çözülen', yol: 'dusus', ac: 'Maske kayıyor: iş, beden ya da yakınların bir şeylerin ters gittiğini görüyor.', etki: 'Enerji −1 (bazı günler)', mod: { enerjiSans: -0.5 } },
    { id: 'yuksek', ad: 'Yüksek İşlevli', yol: 'maske', ac: 'Dışarıdan kusursuz: iş parlak, hesap dolu, kimse bilmiyor. İçeride tolerans sessizce büyüyor.', etki: 'Gelir +%20, şüphe artışı −%20, tolerans artışı +%25', mod: { gelir: 0.2, suphe: 0.8, tolerans: 1.25 } },
    { id: 'islevsel', ad: 'İşlevsel Bağımlı', yol: 'maske', ac: 'Her gece kullanıyorsun ama sabah işe gidiyor, faturaları ödüyorsun. Düzen tutuyor. Şimdilik.', etki: 'Gelir +%10', mod: { gelir: 0.1 } },
    { id: 'gizli', ad: 'Gizli Kullanıcı', yol: 'maske', ac: 'Sık kullanıyorsun ve iyi saklıyorsun. Ama iş performansın ya da düzenin henüz bunu taşımıyor.', etki: 'Şüphe artışı −%15', mod: { suphe: 0.85 } },
    { id: 'aliskanlik', ad: 'Alışkanlık', yol: 'maske', ac: 'Haftanın yarısı. Henüz "sorun" demiyorsun ama takvimin buna göre şekilleniyor.', etki: 'Etki yok', mod: {} },
    { id: 'haftasonu', ad: 'Hafta Sonu Kullanıcısı', yol: 'maske', ac: 'Arada bir. Kendine "ben bağımlı değilim" demek için en rahat yer.', etki: 'İstek artışı −1', mod: { istekTick: -1 } },
    { id: 'kayan', ad: 'Sürçen', yol: 'ayik', ac: 'Uzun bir direnişten sonra kaydın. Bu son değil; iyileşme düz bir çizgi değildir.', etki: 'İstek artışı +3', mod: { istekTick: 3 } },
    { id: 'farkinda', ad: 'Farkında', yol: 'ayik', ac: 'Bir şeyin değişmesi gerektiğini biliyorsun ve ilk geceleri deniyorsun.', etki: 'Etki yok', mod: {} },
    { id: 'direnen', ad: 'Direnen', yol: 'ayik', ac: 'Yoksunluğun en sert günlerini geçtin. Ses hâlâ konuşuyor ama daha az ikna edici.', etki: 'İstek artışı −1', mod: { istekTick: -1 } },
    { id: 'ayik', ad: 'Ayık', yol: 'ayik', ac: 'On günü aştın. Sabahlar netleşiyor, insanlar sana farklı bakıyor.', etki: 'İstek artışı −2, enerji +1 şansı', mod: { istekTick: -2, enerjiSans: 0.5 } },
    { id: 'kurtulus', ad: 'Kurtuluşta', yol: 'ayik', ac: 'Üç hafta. Ses artık bir fısıltı. Craving hiç sıfırlanmaz; ama artık onu sen yönetiyorsun.', etki: 'İstek artışı −2, enerji +1', mod: { istekTick: -2, enerjiSans: 1 } },
  ];
  const rutbe = (id) => RUTBELER.find((r) => r.id === id);

  function rutbeHesapla(s) {
    const son7 = s.geceler.slice(-7);
    const kul = son7.filter((x) => x === 'u' || x === 'k').length;
    const son3 = s.geceler.slice(-3);
    const son3Kul = son3.some((x) => x === 'u' || x === 'k');
    if (s.seri >= 1 && !son3Kul) {
      if (s.seri >= 20) return 'kurtulus';
      if (s.seri >= 10) return 'ayik';
      if (s.seri >= 4) return 'direnen';
      return 'farkinda';
    }
    if (s.sonKayma && s.gun - s.sonKayma <= 3 && s.kaymaOncesiSeri >= 4) return 'kayan';
    if (s.geceler.length === 0) return 'aliskanlik';
    if (s.tolerans >= 80 && s.saglik < 35) return 'kronik';
    if (Object.values(s.bag).filter((v) => v >= 40).length >= 2 && kul >= 3) return 'coklu';
    const ms = maxSuphe(s);
    if (ms >= 75 || s.perf < 35 || s.saglik < 25 || !s.isVar) return 'cozulen';
    if (kul >= 5) {
      const kimseBilmiyor = bilenSayisi(s) === 0;
      if (s.perf >= 75 && ms < 40 && kimseBilmiyor && s.para >= 1500 && s.islevselGun >= 5) return 'yuksek';
      if (s.perf >= 60 && ms < 55) return 'islevsel';
      return 'gizli';
    }
    if (kul >= 3) return 'aliskanlik';
    if (s.seri === 0 || son3Kul) return 'haftasonu';
    return 'farkinda';
  }
  function modlar(s) {
    const m = { istekTick: 0, gelir: 0, suphe: 1, tolerans: 1, saglikHasar: 1, enerjiSans: 0 };
    const r = rutbe(s.rutbe);
    if (r) for (const k in r.mod) m[k] = k === 'suphe' || k === 'tolerans' || k === 'saglikHasar' ? m[k] * r.mod[k] : m[k] + r.mod[k];
    m.istekTick += s.kalici.istekTick;
    m.gelir += s.kalici.gelir;
    m.enerjiSans += s.kalici.enerji;
    if (s.atlas.destek >= 5) m.istekTick -= 1;
    if (s.atlas.is >= 5) m.gelir += 0.05;
    if (s.nit) m.gelir += 0.04 * (att(s, 'zihin') - 3) + (perk(s, 'odak') ? 0.1 : 0);
    return m;
  }

  /* ---------- Atlas (yer ustalığı) ---------- */
  const ATLAS = {
    ev: { ad: 'Ev', ac: 'Dinlen +3 sağlık daha', esik: 5 },
    is: { ad: 'İş', ac: 'Gelir +%5', esik: 5 },
    sosyal: { ad: 'Sosyal', ac: 'İlişkiler daha yavaş zayıflar', esik: 5 },
    destek: { ad: 'Destek', ac: 'İstek artışı −1', esik: 5 },
    riskli: { ad: 'Riskli', ac: 'Stok %20 ucuz', esik: 4 },
    park: { ad: 'Park', ac: 'Düelloda sözler seyrekleşir', esik: 5 },
  };

  /* ---------- Yerler ve eylemler ---------- */
  const YERLER = [
    { id: 'ev', ad: 'Ev', alt: 'Güvenli alan', x: 22, y: 26 },
    { id: 'is', ad: 'İş', alt: 'Ofis', x: 55, y: 18 },
    { id: 'sosyal', ad: 'Sosyal', alt: 'İnsanlar', x: 85, y: 30 },
    { id: 'destek', ad: 'Destek', alt: 'Grup ve terapi', x: 18, y: 68 },
    { id: 'riskli', ad: 'Riskli', alt: 'Eski çevre', x: 52, y: 78 },
    { id: 'park', ad: 'Park', alt: 'Nefes alanı', x: 82, y: 72 },
  ];
  const haftaSonu = (s) => dow(s) >= 5;
  const dow = (s) => (s.gun - 1) % 7;

  function perfCarpan(s) { return 0.55 + s.perf / 155; }

  const sofraGunu = (s) => { const g = gorevAktif(s, 'pazar_yemek'); return !!g && g.gun === s.gun; };
  // satılabilen eşyalar: telefondaki Elden uygulaması ve "Bir şey sat" aynı listeyi kullanır
  const ESYA = {
    saat: { ad: 'Babandan kalan saat', ikon: '⌚', fiyat: 500, ac: 'Camı çizik, hâlâ çalışıyor. Çekmecede duruyor.', satis: 'Babandan kalan saati sattın. Çekmecede yuvarlak bir boşluk kaldı.' },
    gitar: { ad: 'Akustik gitar', ikon: '🎸', fiyat: 700, ac: 'Satarsan evde ve sahnede çalamazsın.', satis: 'Gitarı sattın. Yıllardır çalmıyordun zaten, diyorsun kendine.' },
    laptop: { ad: 'Laptop', ikon: '💻', fiyat: 1400, ac: (s) => (s.isVar ? 'İş için lazım: performans −10.' : 'Fotoğraflar içinde.'), satis: (s) => (s.isVar ? 'Laptopu sattın. İş için lazımdı (performans −10).' : 'Laptopu sattın. İçindeki fotoğrafların yarısı başka yerde yok.') },
    bilezik: { ad: 'Annenin ince bileziği', ikon: '💍', fiyat: 2700, ac: 'Sana "zor günde" diye vermişti. Fark ederse sorar.', satis: 'Annenin düğününden kalan ince bileziği kuyumcuya bıraktın. Sana "zor günde" diye vermişti.' },
  };
  const EYLEMLER = [
    { id: 'dinlen', yer: 'ev', ad: 'Dinlen', ac: 'Sağlık ve mood toparlanır.', mini: null,
      f(s) { d(s, 'saglik', 6 + (s.atlas.ev >= 5 ? 3 : 0)); d(s, 'mood', 4); return degis(s, 'dinlen', ['Perdeleri kapattın, biraz uyudun.', 'Telefonu başka odaya bıraktın. Kırk dakika tavan, sonra uyku.', 'Battaniyenin altında hiçbir şey yapmadın. Bazen iş bu.']); } },
    { id: 'izsil', yer: 'ev', ad: 'İzleri sil', ac: (s) => `Koku, çöp, mesaj geçmişi. ${D(s, 'Deniz ve annenin', 'Annenin')} şüphesi düşer. Maske enerji ister.`, mini: null, kosul: (s) => s.dunKullandi || s.stok > 0,
      f(s) { dc(s, 'partner', 'suphe', -9); dc(s, 'aile', 'suphe', -4); d(s, 'mood', -2); return degis(s, 'izsil', ['Pencereleri açtın, çöpü indirdin, mesajları sildin.', 'Yastık kılıfını değiştirdin, mesajları sildin, aynada gülümsemeni prova ettin.']); } },
    { id: 'yemek', yer: 'ev', ad: 'Düzgün bir yemek ye', ac: 'Yaklaşık 250₺. Aç kalmak kaymanın dört nedeninden biri ([[HALT]]).', mini: null,
      f(s) { const yf = r1(25 * enf(s)); d(s, 'para', -yf); const ist = s.dunMaddeler.some((x) => IC.MADDELER[x].sinif === 'uyarici'); d(s, 'saglik', ist ? 1 : 3); d(s, 'mood', 2); return ist ? `İştahın hiç yoktu; tabağın yarısını zorla yedin. −${TL(yf)}` : `${degis(s, 'yemek', ['Sıcak bir çorba, biraz pilav. Midene bir şey girdi.', 'İki yumurta, zeytin, taze ekmek. Basit, sıcak, yeter.', 'Dolapta ne varsa tavaya. Şaşırtıcı derecede iyi oldu.', 'Makarna, üstüne yoğurt. Tabağı sıyırdın.'])} −${TL(yf)}`; } },
    { id: 'sat', yer: 'ev', ad: 'Bir şey sat', ac: 'Para lazım. Neyi satacağın önemli.', mini: null, kosul: (s) => s.esyalar.length > 0,
      f(s) { const e = s.esyalar.includes(s.satSec) ? s.satSec : s.esyalar[0], E = ESYA[e]; delete s.satSec; s.esyalar = s.esyalar.filter((x) => x !== e);
        d(s, 'para', E.fiyat); d(s, 'mood', -6); if (e === 'laptop' && s.isVar) d(s, 'perf', -10); if (e === 'bilezik') { d(s, 'mood', -6); s.bilezikSatildi = s.gun; } s.satilanlar.push(e); return `${typeof E.satis === 'function' ? E.satis(s) : E.satis} +${TL(E.fiyat)}`; } },
    { id: 'gitar', yer: 'ev', ad: 'Gitar çal', ac: 'Eski parmak alışkanlıkları geri gelir. Mood yükselir, istek düşer.', mini: null, kosul: (s) => s.esyalar.includes('gitar'),
      f(s) { s.gitarPratik++; d(s, 'mood', 6); d(s, 'istek', -5); return sec(s, ['Tozlu gitarı akort ettin. Parmakların acıdı, ama bir şarkı çıktı.', 'Eski bir şarkıyı baştan sona çaldın. Ses bir süre sustu.', 'Yeni bir şey yazmaya çalıştın; iki satır, ama senin.']) + ` (pratik ${s.gitarPratik})`; } },
    { id: 'aileara', yer: 'ev', ad: 'Annenle konuş', ac: (s) => (sofraGunu(s) ? 'Bugün sofrası hazır, söz verdin: uğra, ye, otur.' : 'Aile bağı güçlenir. Kullandıysan sesin seni ele verebilir.'), mini: 'diyalog', kisi: 'aile',
      f(s, m) { dc(s, 'aile', 'bag', r1(7 * m)); d(s, 'mood', 3); if (s.dunKullandi) dc(s, 'aile', 'suphe', 4); return sofraGunu(s) ? 'Kalktın, annene gittin.' : degis(s, 'aileara', ['Annenle uzun uzun telefonda konuştun.', 'Annen komşuları, pazar fiyatlarını, dizisini anlattı. Sen dinledin; kafan dinlendi.', 'Annen eski bir bayramı anlattı: babanın seni omzunda gezdirdiği bayramı. İkiniz de biraz sustunuz.']); } },
    { id: 'calis', yer: 'is', ad: 'Çalış', ac: 'Gelir, performansa bağlı. Hafta içi işe gitmezsen performans düşer.', mini: 'tempo', kosul: (s) => s.isVar && !haftaSonu(s),
      f(s, m) { const g = r1(205 * (s.maas || 1) * (s.niyet === 'paragunu' ? 1.15 : 1) * m * perfCarpan(s) * (1 + modlar(s).gelir) * (s.hangover && !s.hizli ? 0.8 : 1) * (s.hizli ? 1.12 : 1)); s.hakedis += g; d(s, 'perf', (m >= 1 ? 4 : m >= 0.85 ? 1 : -2) + (s.hizli ? 2 : 0)); if (s.hangover) { d(s, 'perf', -3); dc(s, 'is', 'suphe', 6); } s.isGitti = true; return `Mesai bitti. Hakediş +${TL(g)} (${gunJeton(s, 'cum')} yatar)${s.hangover ? '. Ağır bir sabahtı' : m < 0.85 ? '. Aklın başka yerdeydi; işler biraz aksadı' : m >= 1 ? '. İyi bir mesaiydi' : ''}.`; } },
    { id: 'mesai', yer: 'is', ad: 'Fazla mesai', ac: 'Daha çok para, sağlık ve mood bedeli.', mini: 'tempo', kosul: (s) => s.isVar && !haftaSonu(s),
      f(s, m) { const g = r1(290 * (s.maas || 1) * (s.niyet === 'paragunu' ? 1.15 : 1) * m * perfCarpan(s) * (1 + modlar(s).gelir) * (s.hangover ? 0.8 : 1)); s.hakedis += g; d(s, 'saglik', -5); d(s, 'mood', -4); d(s, 'perf', 2); if (s.hangover) dc(s, 'is', 'suphe', 4); s.isGitti = true; return `Geç saate kadar kaldın. Hakediş +${TL(g)}.`; } },
    { id: 'emre', yer: 'is', ad: 'Emre\'yle öğle arası', ac: 'İş arkadaşın. Hafta sonları eğlenmeyi sever.', mini: null, kosul: (s) => s.isVar && !haftaSonu(s),
      f(s) { d(s, 'mood', 4); dc(s, 'emre', 'bag', 4); s.isGitti = true;
        if ((s.madde === 'kokain' || s.madde === 'alkol') && rnd(s) < 0.4) { d(s, 'istek', 8); return s.madde === 'kokain' ? (s.olayTek.ofis_parti ? 'Emre göz kırptı: "Geçen partiyi unutmadın, değil mi? Yine olur." Kalbin hızlandı.' : `Emre fısıldadı: "${gunJeton(s, 'Cum')} ofis partisi var, [[beyaz]] da olacak." Kalbin hızlandı.`) : 'Emre: "İş çıkışı iki bira?" Ağzın sulandı.'; }
        return 'Döner yiyip ofis dedikodusu yaptınız. Sıradan, iyi bir yarım saat.'; } },
    { id: 'toparla', yer: 'is', ad: 'Ortalığı toparla', ac: 'İşteki şüpheyi ve aksayan işleri düzeltir.', mini: null, kosul: (s) => s.isVar && !haftaSonu(s) && (s.kisiler.is.suphe > 15 || s.perf < 70),
      f(s) { dc(s, 'is', 'suphe', -14); d(s, 'perf', 6); dc(s, 'is', 'bag', 3); s.isGitti = true; return 'Geciken raporları bitirdin, Selin Hanım\'a görünür oldun.'; } },
    { id: 'isara', yer: 'is', ad: 'Günlük iş bul', ac: 'Sabit işin yok. Girişteki panodan ufak işler, biraz para.', mini: 'tempo', kosul: (s) => !s.isVar,
      f(s, m) { const g = r1(110 * m); d(s, 'para', g); d(s, 'mood', -2); return `${degis(s, 'isara', ['Bir taşınmaya el attın: dördüncü kat, asansör yok.', 'Bir kafede bulaşık yıkadın. Ellerin buruş buruş oldu.', 'Bir depoda koli dizdin. Kimse adını sormadı.', 'Metro çıkışında broşür dağıttın. Kimse almadı, herkes gülümsedi.'])} +${TL(g)}`; } },
    { id: 'partner', yer: 'ev', ad: 'Deniz\'le vakit geçir', ac: 'Partner bağı ve mood. Deniz seni yakından görür.', mini: 'diyalog', kisi: 'partner', kosul: (s) => !s.partnerGitti,
      f(s, m) { dc(s, 'partner', 'bag', r1(8 * m)); d(s, 'mood', 5); d(s, 'istek', -2); if (s.hangover) dc(s, 'partner', 'suphe', 5); else if (m >= 1) dc(s, 'partner', 'suphe', -4); if (s.kisiler.partner.biliyor && s.seri >= 1) d(s, 'istek', -4); return s.saat < 12 ? degis(s, 'dSabah', ['Deniz\'le uzun bir kahvaltı yaptınız.', 'Deniz omlet yaptı, sen çayı demledin. Radyo açıktı.', 'Kahvaltıyı yatakta yaptınız. Kırıntılar, gazete, kedi.']) : s.saat < 17 ? degis(s, 'dGun', ['Deniz\'le mutfakta oturdunuz; çay soğudu, laf bitmedi.', 'Deniz yeni tablosunu gösterdi. Ne gördüğünü sordu; uzun uzun baktın.', 'Birlikte pazara çıktınız. Domates seçmesini izledin.']) : degis(s, 'dAksam', ['Deniz\'le akşam yemeği yaptınız.', 'Deniz müziği açtı, bulaşığı birlikte yıkadınız.']); } },
    { id: 'sponsor', yer: 'sosyal', ad: 'Hasan abiyle çay iç', ac: 'Sponsorun. 11 yıldır temiz. Dinler, yargılamaz.', mini: null, kosul: (s) => s.sponsor,
      f(s) { d(s, 'istek', -9); d(s, 'mood', 3); dc(s, 'sponsor', 'bag', 5); const b = enGucluBahane(s, true); let t = 'Hasan abi çayını karıştırdı: "Sadece bugün. Yarını düşünme."'; if (b) { s.ses[b].cevap = true; t += ` "${bahane(b, s).soz}" sözüne onun cevabını öğrendin.`; } return t; } },
    { id: 'bar', yer: 'sosyal', ad: 'Bara / meyhaneye git', ac: 'Kalabalık, müzik, insanlar. Alkol her yerde.', mini: null,
      f(s) { d(s, 'mood', 6); const hes = r1(25 * enf(s)); d(s, 'para', -hes); const a = s.madde === 'alkol' || (s.bag.alkol || 0) >= 40; d(s, 'istek', a ? 14 : 7); if (a && !s.kaanSoz) { s.kaanSoz = true; if (s.kaanOldu || s.kaanAyik) { s.ikramci = 'Masadakiler'; s.kaanMadde = 'alkol'; } } if (!s.kaanMadde) s.kaanMadde = 'alkol'; return a ? `Bardaklar, kahkahalar. Elin kendiliğinden bardağa gitti; daha akşam olmadan. −${TL(hes)}` : `${degis(s, 'bar', ['Kalabalığa karıştın. İçki her yerdeydi; sen sodayı tuttun.', 'Köşede oturdun, maden suyu söyledin. Garson iki kez "emin misin?" der gibi baktı.', 'Müzik iyiydi, masalar doluydu. Sen dişini sıkıp bardağındaki limona baktın.'])} −${TL(hes)}`; } },
    { id: 'hediye', yer: 'sosyal', ad: 'Hediye al', ac: '1.200₺. Kafenin yanındaki dükkândan annene bir şey.', mini: null, kosul: (s) => { const g = gorevAktif(s, 'anne_dogum'); return g && !g.veri.hediye && s.para >= 120; },
      f(s) { d(s, 'para', -120); gorevAktif(s, 'anne_dogum').veri.hediye = true; return 'Annene yumuşak, mor bir şal aldın. Paketletirken içinde tuhaf bir sıcaklık.'; } },
    { id: 'kaanode', yer: 'sosyal', enerji: 0, ad: 'Kaan\'a borcunu öde', ac: 'Kaan\'a olan borcunu kapat. Telefondan havale de olur.', mini: null, kosul: (s) => s.borc.kaan > 0 && s.para >= s.borc.kaan && !s.kaanOldu,
      f(s) { const b = s.borc.kaan; d(s, 'para', -b); s.borc.kaan = 0; dc(s, 'kaan', 'bag', 6); return `Kaan\'a ${TL(b)} verdin. "Eyvallah kanka. Herkes ödemez."`; } },
    { id: 'sahne', yer: 'sosyal', ad: 'Açık mikrofona çık', ac: 'Cumartesi akşamüstü. Altı pratikten sonra, ayıkken.', mini: 'tempo', kosul: (s) => dow(s) === 5 && s.gitarPratik >= 6 && s.esyalar.includes('gitar') && !s.sahneBasari,
      f(s, m) {
        const g = gorevAktif(s, 'sahne_cumartesi');
        if (s.gunKullanim || s.hangover) { d(s, 'mood', -10); if (g) gorevBitir(s, g, false, ''); return 'Sahnede ellerin titredi, akorlar kaydı. Birkaç kişi güldü. Ses: "Söylemiştim."'; }
        if (m >= 0.95) { s.sahneBasari = true; d(s, 'mood', 15); d(s, 'istek', -10); dc(s, 'partner', 'bag', 6); if (g) gorevBitir(s, g, true, ''); return 'Üç şarkı çaldın. Sonuncusunda salon sustu; sonra alkış. Yıllardır ilk kez kendini sevdin.'; }
        d(s, 'mood', 4); return 'Fena değildi. Bir akor kaçtı ama kimse umursamadı. Gelecek cumartesi yine var.'; } },
    { id: 'kaan', yer: 'sosyal', ad: 'Kaan\'la buluş', ac: 'Eski dostun. Mood yükselir ama istek de.', mini: 'diyalog', kisi: 'kaan', kosul: (s) => !s.kaanOldu,
      f(s, m) { dc(s, 'kaan', 'bag', r1(9 * m)); d(s, 'mood', 8); d(s, 'istek', s.kaanAyik ? -4 : 14); if (s.kaanAyik) return degis(s, 'kaanT', [s.dunKullandi ? 'Kaan yüzüne baktı, bir şey sormadı. Çayını önüne itti: "İç şunu."' : 'Kaan\'la sahilde çay içtiniz. İkiniz de temizsiniz; garip, güzel bir sessizlik.', 'Kaan simidi ikiye böldü: "Günleri sayıyor musun hâlâ?" Sayıyordun. O da.', 'Vapura binip geri döndünüz, hiçbir yere inmeden. Kaan: "Böyle de oluyormuş lan."']); return degis(s, 'kaanK', ['Kaan\'la eski günlerden konuştunuz. Ses dikkat kesildi.', 'Kaan iki çay söyledi, birini içmedi. Eli hep cebindeydi. Ses o cebe baktı.', 'Kaan yeni bir iş anlattı; geçen ay da başka bir iş anlatmıştı. Güldünüz. Kalkarken koluna girdi: "Bi ara yine yapalım."']); } },
    { id: 'grup', yer: 'destek', ad: 'Grup toplantısı ([[AA]]/[[NA]])', ac: 'İstek düşer, Ses\'in en güçlü bahanesine cevap öğrenirsin. Biri seni görebilir.', mini: null,
      f(s, m, cik) {
        d(s, 'istek', -10); d(s, 'mood', 2); s.haftaDestek++;
        const b = enGucluBahane(s, true); let t = 'Bir çemberde oturdun, dinledin.';
        if (!s.sponsor) { s.sponsor = true; t += ' Çıkışta Hasan abi numarasını verdi: "Gece üçte bile ara. Ben senin [[sponsor]]unum artık."'; }
        if (b) { s.ses[b].cevap = true; s.ses[b].guc = Math.max(4, s.ses[b].guc - 6); t += ` "${bahane(b, s).soz}" sözüne cevabın var artık.`; }
        if (rnd(s) < 0.15) { const c = sec(s, gizlenenler(s).filter((x) => !x.biliyor)); if (c) { dc(s, c.id, 'suphe', 14); t += ` Çıkarken ${c.id === 'is' ? 'iş yerinden biri' : c.ad === 'Annen' ? 'annenin bir tanıdığı' : 'Deniz\'in bir arkadaşı'} seni gördü.`; } }
        return t; } },
    { id: 'terapi', yer: 'destek', ad: 'Terapi seansı', ac: '2.500₺. Güçlü istek düşüşü, mood, bir bahaneye cevap.', mini: null, kosul: (s) => s.para >= 250,
      f(s) { d(s, 'para', -250); d(s, 'istek', -13); d(s, 'mood', 6); s.haftaDestek++; s.terapiSay++; if (s.durumlar.depresyon) s.durumlar.depresyon.bilinen = true; const b = enGucluBahane(s, true); let t = 'Terapistinle bir saat konuştun.'; if (b) { s.ses[b].cevap = true; s.ses[b].guc = Math.max(4, s.ses[b].guc - 8); t += ` "${bahane(b, s).soz}" — artık buna ne diyeceğini biliyorsun.`; } return t; } },
    { id: 'yedam', yer: 'destek', ad: '115 YEDAM\'ı ara', ac: 'Yeşilay\'ın ücretsiz danışma hattı. Bir uzmanla konuşursun. (Sağlık Bakanlığı\'nın hattı: ALO 191, 7/24.)', mini: null,
      f(s) { d(s, 'istek', -6); d(s, 'mood', 3); s.yedamSay = (s.yedamSay || 0) + 1; let t = s.yedamSay === 1 ? 'Telefondaki psikolog acele etmeden dinledi, sana en yakın merkezden randevu ayarladı.' : degis(s, 'yedam', ['Hattaki psikolog önce adını sordu, sonra bugünü. Kimse sana bugünü sormamıştı.', 'On beş dakika konuştun. Karşıdaki ses hiç acele etmedi.', 'Bu sefer daha az açıkladın, daha çok anlattın. Psikolog: "Aramanız iyi oldu."']); if (rnd(s) < 0.35) { const b = enGucluBahane(s, true); if (b) { s.ses[b].cevap = true; t += ` "${bahane(b, s).soz}" için bir cümle verdi.`; } } return t; } },
    { id: 'hekim', yer: 'destek', ad: 'Aile hekimine git', ac: 'Ücretsiz muayene. Bedeninde neler olup bittiğini öğrenirsin.', mini: null, kosul: (s) => !haftaSonu(s) && (s.gun - s.sonHekim >= 5 || bulasSikayet(s)),
      f(s) { s.sonHekim = s.gun; d(s, 'saglik', 3); const bl = bulasTahlil(s), L = Object.keys(s.durumlar).filter((k) => !IC.DURUMLAR[k].bulas); L.forEach((k) => (s.durumlar[k].bilinen = true));
        if (!L.length && bl) return bl;
        if (!L.length) return degis(s, 'tahlil', ['Tahliller temiz çıktı. Doktor "Şimdilik" dedi, "şimdilik".', 'Tansiyon, kan, akciğer: temiz. Doktor gözünün içine baktı: "Böyle kalsın."']);
        let kontrolGun = s.gun + 5; while (!isGunu(kontrolGun)) kontrolGun++;
        if (!gorevAktif(s, 'hekim_kontrol') && !s.gorevler.some((g) => g.id === 'hekim_kontrol' && g.bas === s.gun)) gorevEkle(s, 'hekim_kontrol', kontrolGun);
        return `Doktor tahlillere baktı: ${L.map((k) => IC.DURUMLAR[k].ad).join(', ')}. ${mdil(s).hekimSoru ? mdil(s).hekimSoru : DAVRANIS(s.madde) ? '"Sizi bu kadar yoran bir şey var mı? Borç, kumar, uykusuzluk?"' : '"Bunlar kendiliğinden olmaz. Kullandığınız bir şey var mı?"'} AMATEM\'e sevk yazdı, ${GUNLER[(kontrolGun - 1) % 7].toLocaleLowerCase('tr')} günü kontrole çağırdı.${bl ? ' ' + bl : ''}`; } },
    { id: 'amatem', yer: 'destek', ad: '[[AMATEM]]\'e başvur', ac: (s) => (mdil(s).poliAc ? mdil(s).poliAc : DAVRANIS(s.madde) ? 'Kumar bağımlılığı polikliniği: psikiyatrist, terapi ve borç planı. Bütün günü alır: güne bununla başlamalısın. 5 gün yoksunluk çok hafifler. 10 günde bir.' : 'Tıbbi destekli arınma ([[detoks]]). Bütün günü alır: güne bununla başlamalısın. 5 gün yoksunluk çok hafifler. 10 günde bir.'), mini: null,
      kosul: (s) => !haftaSonu(s) && s.bugun.length === 0 && s.gun - s.sonAmatem >= 10,
      f(s) {
        s.detoks = 5; s.sonAmatem = s.gun; s.haftaDestek++; if (s.ds) s.ds.tedavi = true;
        d(s, 'istek', -12); d(s, 'mood', 2);
        let t = mdil(s).poli ? mdil(s).poli : DAVRANIS(s.madde) ? 'Polikliniğe gittin. Doktor dinledi, haftalık terapi planı yaptı, borçların için sosyal hizmet uzmanına yönlendirdi. "Kumar da bir bağımlılık. Utanılacak bir şey değil."' : 'Polikliniğe gittin. Doktor dinledi, ilaç planı yaptı, bir sonraki randevuyu verdi. "Bu bir hastalık. Utanılacak bir şey değil. İsterseniz yatış sırasına da yazayım; üç hafta kadar sürer."';
        if (!yasal(s.madde) && !s.ds && !s.yasaNot) { s.yasaNot = true; t += ' Kapıda durup sordun: "Başıma iş açılır mı?" Hemşire başını salladı: "Soruşturma başlamadan kendisi tedaviye gelene ceza verilmez. Yasada yazıyor."'; }
        if (s.isVar && !haftaSonu(s)) { if (s.kisiler.is.biliyor) { s.isGitti = true; t += ' İşe sağlık raporu gönderdin.'; } else t += ' İşe gidemedin.'; }
        if (rnd(s) < 0.1) { const c = sec(s, gizlenenler(s).filter((x) => !x.biliyor)); if (c) { dc(s, c.id, 'suphe', 12); t += ' Bekleme salonunda tanıdık bir yüz vardı.'; } }
        s.enerji = 0;
        return t; } },
    { id: 'teslimat', yer: 'riskli', ad: 'Paketi bırak', ac: 'Cemo\'nun paketi. 15.000₺ ve hesabın sıfırlanır. Yakalanırsan her şey biter.', mini: null, kosul: (s) => !!gorevAktif(s, 'cemo_kurye'),
      f(s) {
        const g = gorevAktif(s, 'cemo_kurye');
        if (rnd(s) < (s.ds ? 0.35 : 0.22)) { gorevBitir(s, g, false, ''); s.bitti = sonHesapla(s, 'cezaevi'); s.faz = 'son'; return 'Köşeyi dönerken iki sivil kolundan tuttu. "Narkotik. Paketi yere bırak." Sonrası hep aynı soruların sorulduğu bir oda.'; }
        d(s, 'para', 1500); s.borc.satici = 0; s.borcGun.satici = 0; d(s, 'mood', -6); dc(s, 'satici', 'bag', 10); gorevBitir(s, g, true, '');
        return 'Paketi çöp konteynerinin arkasına bıraktın. Telefonuna bir mesaj: "Tamam." Cebinde 15.000₺, midende bir taş.'; } },
    { id: 'stok', yer: 'riskli', ad: '{stokEylem}', ac: '{stokAc}', mini: null, kosul: (s) => !DAVRANIS(s.madde) && s.para >= stokFiyat(s),
      f(s) { const f = stokFiyat(s); d(s, 'para', -f); d(s, 'stok', 3); d(s, 'istek', 10); dc(s, 'partner', 'suphe', r1(3 * mp(s).gor)); return `{stokAl} −${TL(f)}`; } },
    { id: 'sokak', yer: 'riskli', ad: 'Eski sokakta dolaş', ac: 'Hiçbir şey almadan yürü. İstek fırlar ama dayanırsan ses zayıflar.', mini: 'dalga',
      f(s, m) { d(s, 'istek', 12); if (m >= 1) { const b = enGucluBahane(s); s.ses[b].guc = Math.max(4, s.ses[b].guc - 5); d(s, 'mood', 4); return 'Eski köşeden geçtin ve durmadın. Ses bir an sustu.'; } d(s, 'mood', -4); return 'Eski köşede uzun süre durdun. Zor bir yürüyüştü.'; } },
    { id: 'kos', yer: 'park', ad: 'Koş', ac: 'Sağlık, mood ve güçlü bir istek düşüşü. Bronşit varsa yapamazsın.', mini: null, kosul: (s) => !s.durumlar.akciger && s.saglik >= 35,
      f(s) { d(s, 'saglik', 4); d(s, 'mood', 7); d(s, 'istek', -6); return degis(s, 'kos', ['Sahil boyunca koştun. Ciğerlerin yandı, kafan boşaldı.', 'İlk on dakika işkence, sonra bir ritim. Dönüşte yüzün yandı, kafan sustu.', 'Bir köpek iki yüz metre seninle koştu, sonra sıkıldı. Sen devam ettin.']); } },
    { id: 'yuruyus', yer: 'park', ad: 'Yürüyüş', ac: 'Mood ve sağlık, istek biraz düşer.', mini: null,
      f(s) { const y = s.hava === 'yagmur'; d(s, 'mood', y ? 4 : 8); d(s, 'saglik', 3); d(s, 'istek', -2); return y ? 'Yağmurda ıslana ıslana yürüdün. Yine de iyi geldi.' : s.hava === 'kar' ? 'Karda yürüdün. Ayak sesinden başka ses yoktu; içindeki bile sustu.' : degis(s, 'yuru', ['Ağaçların arasında uzun bir yürüyüş.', 'Göletin etrafında üç tur. Üçüncüde omuzların indi.', 'Yürüdün, yürüdün. Telefon cebinde iki kez titredi, bakmadın.']); } },
    { id: 'dalga', yer: 'park', ad: 'Dalgayı izle', ac: 'İsteği bastırmadan izleme egzersizi. Başarı = büyük düşüş.', mini: 'dalga',
      f(s, m) { const v = r1(12 * m); d(s, 'istek', -v); d(s, 'mood', 2); return `${degis(s, 'dalga', ['Bir bankta oturup isteğin yükselip inişini izledin.', 'Nefesini saydın. İstek yükseldi, tepede durdu, sonra kendi kendine alçaldı.', 'Gölete baktın. İstek geldi, kapıyı çaldı. Açmadın, gitti.'])} İstek −${v}`; } },
  ];
  const eylem = (id) => EYLEMLER.find((e) => e.id === id);
  function stokFiyat(s) { return r1(300 * mp(s).fiyat * enf(s) * (1 + s.tolerans / 200) * (s.atlas.riskli >= 4 ? 0.8 : 1) * (s.nit ? fiyatK(s) : 1)); }
  function geceFiyat(s, tur, m) { const M = m || s.madde, tl = tolM(s, M); return r1(MP(M).fiyat * enf(s) * fiyatEngel(s, M) * (s.nit ? fiyatK(s) : 1) * (tur === 'u' ? 140 * (1 + tl / 80) : 80 * (1 + tl / 100))); }
  function fiyatEngel(s, M) { let k = 1; if (s.niyet === 'kart') k *= 1.35; if (s.paraKilit >= s.gun) k *= 1.35; if (M === 'bahis' && s.bahisEngel) k *= 1.5; if (M === 'bahis' && s.niyet === 'uygulama') k *= 1.4; return k; }
  function aksamMaddeleri(s) {
    const L = [];
    const ekle = (id, kaynak) => { if (!L.find((x) => x.id === id)) L.push({ id, ad: madAd(id), kaynak, ana: id === s.madde, fiyatK: kaynak === 'satin' ? geceFiyat(s, 'k', id) : 0, fiyatU: kaynak === 'satin' ? geceFiyat(s, 'u', id) : 0 }); };
    if (s.kaanSoz && s.kaanMadde) ekle(s.kaanMadde, 'kaan');
    ekle(s.madde, s.stok > 0 ? 'stok' : 'satin');
    for (const [id, n] of Object.entries(s.yanStok)) if (n > 0) ekle(id, 'stok');
    ekle('alkol', stokVar(s, 'alkol') > 0 ? 'stok' : 'satin');
    return L;
  }

  const uygun = (s, e) => !s.bugun.includes(e.id) && (!e.kosul || e.kosul(s));
  function eylemler(s, yer) { return EYLEMLER.filter((e) => e.yer === yer && uygun(s, e)); }

  function eylemYap(s, id, m) {
    const e = eylem(id);
    if (s.faz !== 'gun' || !e || (s.enerji < 1 && e.enerji !== 0)) return null;
    if (!uygun(s, e)) return null;
    m = clamp(m == null ? 0.8 : m, 0.55, 1.4);
    if (e.enerji !== 0) { s.enerji--; s.atlas[e.yer] = (s.atlas[e.yer] || 0) + 1; }
    s.bugun.push(id);
    if (id === 'partner') s.haftaPartner++;
    const t0 = etiketli(s, /\{/.test(e.ad) ? 'ATM, nakit çekim' : e.ad.replace(/\[\[|\]\]/g, ''), () => e.f(s, m));
    for (const [k, v] of e.xp || XP_EYLEM[id] || []) xpVer(s, k, v);
    const gk = gorevEylem(s, id, m);
    const t = gk ? t0 + ' ' + gk : t0;
    log(s, t, 'eylem');
    if (e.enerji !== 0) { s.saat = Math.min(19, s.saat + 2 + Math.floor(rnd(s) * 2)); s.sonMesaj = mesajUret(s, 0.4); }
    return t;
  }

  /* ---------- Haftalık hedefler ---------- */
  const HEDEFLER = [
    { id: 'diren4', ad: 'Bu hafta en az 4 gece diren', yol: 'ayik', ok: (s) => s.haftaDiren >= 4, ilerleme: (s) => `${s.haftaDiren}/4` },
    { id: 'destek2', ad: 'Destek\'e 2 kez git', yol: 'ayik', ok: (s) => s.haftaDestek >= 2, ilerleme: (s) => `${s.haftaDestek}/2` },
    { id: 'para', ad: 'Haftayı 18.000₺ üstünde kapat', yol: 'maske', ok: (s) => s.para >= 1800, ilerleme: (s) => `${TL(s.para)}` },
    { id: 'suphe', ad: 'Kimsenin şüphesi 60\'ı geçmesin', yol: 'maske', ok: (s) => s.haftaMaxSuphe < 60, ilerleme: (s) => `en yüksek ${r1(s.haftaMaxSuphe)}` },
    { id: 'perf', ad: 'İş performansını 70+ tut', yol: 'maske', kosul: (s) => s.isVar, ok: (s) => s.perf >= 70, ilerleme: (s) => `${r1(s.perf)}` },
    { id: 'partner3', ad: 'Deniz\'le 3 kez vakit geçir', yol: 'ortak', kosul: (s) => !s.partnerGitti, ok: (s) => s.haftaPartner >= 3, ilerleme: (s) => `${s.haftaPartner}/3` },
  ];
  const ODULLER = [
    { ad: 'İstek artışı kalıcı −1', f: (s) => (s.kalici.istekTick -= 1) },
    { ad: 'Gelir kalıcı +%5', f: (s) => (s.kalici.gelir += 0.05) },
    { ad: 'Enerji +1 şansı (kalıcı)', f: (s) => (s.kalici.enerji += 0.25) },
  ];
  function hedefSec(s) {
    const son = s.geceler.slice(-7);
    const kul = son.filter((x) => x !== 'd').length;
    const yol = s.geceler.length === 0 ? (rnd(s) < 0.5 ? 'ayik' : 'maske') : kul >= 4 ? 'maske' : 'ayik';
    const havuz = HEDEFLER.filter((h) => (h.yol === yol || h.yol === 'ortak') && h.id !== (s.hedef && s.hedef.id) && (!h.kosul || h.kosul(s)));
    const h = sec(s, havuz);
    s.hedef = { id: h.id };
    s.haftaDiren = 0; s.haftaDestek = 0; s.haftaPartner = 0; s.haftaMaxSuphe = maxSuphe(s);
  }
  const hedef = (s) => HEDEFLER.find((h) => h.id === s.hedef.id);

  /* ---------- Olaylar ---------- */
  // Her olay: kosul(s) -> ağırlık (0 = yok), secenekler: [{ad, ac, f(s) -> metin, kosul?}]
  function itiraf(s, cid) {
    const c = s.kisiler[cid];
    c.biliyor = true; c.suphe = 0;
    const temiz = s.seri >= 2;
    const oz = s._ozurAni; s._ozurAni = true;
    dc(s, cid, 'bag', temiz ? 6 : -10);
    s._ozurAni = oz;
    s.itiraflar++; xpVer(s, 'irade', 3); xpVer(s, 'karizma', 2);
    return temiz ? `${c.ad} sustu, sonra sana sarıldı. "Yanındayım."` : `${c.ad} uzun süre konuşmadı. "Peki ne yapacaksın?"`;
  }
  function yalan(s, cid, miktar) {
    const c = s.kisiler[cid];
    c.yalan++; dc(s, cid, 'suphe', -miktar); xpVer(s, 'maske', 3);
    return `${c.ad} sana inanmış gibi yaptı.`;
  }
  // Biri hayatından çıkınca ona bağlı her şey de kapanır: görev, borç, emanet kart, yarım kalan mesaj ve sıradaki olay
  const KIME_AIT = { partner: /^(partner_soru|ultimatom|ayrilik|cekmece|tutarsizlik|deniz_|ece_ekran)/, kaan: /^kaan_/, is: /^(is_cagri|selin_eller|terfi|ofis_parti|isten_cikis|arazam|kripto|metrobus)$/, nuri: /^nuri_/ };
  function ayrildi(s, kim) {
    if (kim === 'partner') { s.partnerGitti = true; s.kisiler.partner.bag = 0; s.kisiler.partner.suphe = 0; s.ultimatomGun = 0; if (s.kilitKim === 'partner') { s.paraKilit = 0; s.kilitKim = null; } if (s.hik) s.hik.ihanet = false; }
    if (kim === 'kaan') { s.kaanOldu = true; s.kaanMadde = null; s.kaanSoz = false; s.borc.kaan = 0; }
    if (kim === 'is') { s.isVar = false; s.isCikis = true; s.raporBekliyor = false; s.haciz = false; }
    if (kim === 'nuri') { s.bakkalKapali = true; s.borc.nuri = 0; if (s.hik) s.hik.nuri = 8; }
    const ona = kim === 'is' ? ['is', 'emre'] : [kim];
    s.gorevler = s.gorevler.filter((g) => g.durum !== 'aktif' || !ona.includes(GOREV[g.id].kim));
    for (const m of s.gelen) if (m.cevap == null && ona.includes(m.kim)) m.cevap = false;
    s.bekleyen = s.bekleyen.filter((b) => !(b.ifsa === kim || (b.olay && KIME_AIT[kim].test(b.olay))));
    if (s.hedef && s.hedef.id && hedef(s).kosul && !hedef(s).kosul(s)) hedefSec(s);
  }
  function cemoGider(s) {
    s.cemoYok = true; s.borc.satici = 0; s.borcGun.satici = 0; s.cemoUyari = 0;
    Object.assign(s.kisiler.satici, { ad: 'Sami', bag: 5 });
    s.gorevler = s.gorevler.filter((g) => g.durum !== 'aktif' || g.id !== 'cemo_kurye');
    s.bekleyen = s.bekleyen.filter((b) => !/^cemo_(teklif|eleman|cocuk|tahsilat)$/.test(b.olay || ''));
  }
  // Deniz varken / yokken
  const D = (s, varsa, yoksa) => (s.partnerGitti ? yoksa : varsa);
  const OLAYLAR = [
    { id: 'partner_soru', baslik: 'Deniz soruyor', metin: '"Son zamanlarda bir tuhafsın. Gözlerin, telefonun, geceleri… Bir şey mi var?"',
      kosul: (s) => (s.partnerGitti ? 0 : 1) * ((s) => (!s.kisiler.partner.biliyor && s.kisiler.partner.suphe >= 40 ? 3 : 0))(s),
      sec: [
        { ad: 'Dürüst ol', ac: 'Deniz bilir. Maske onun için düşer.', f: (s) => itiraf(s, 'partner') },
        { ad: 'Yalan söyle', ac: '"İş yoğun, uykusuzum." Şüphe düşer, yalan birikir.', f: (s) => yalan(s, 'partner', 22) },
        { ad: 'Gözlerine bakıp ikna et', ac: 'İnandırırsan şüphe büyük düşer; inandıramazsan her şey daha kötü.', kontrol: ['maske', 6], f: (s, ok) => { if (ok) { yalan(s, 'partner', 34); dc(s, 'partner', 'bag', 3); return 'Elini tuttun, gözlerinin içine baktın, yorgunluğunu anlattın. Deniz başını omzuna koydu: "Tamam. Özür dilerim, kuruntu yaptım."'; } s.kisiler.partner.yalan++; dc(s, 'partner', 'suphe', 12); dc(s, 'partner', 'bag', -6); return 'Cümlenin ortasında gözlerin kaçtı. Deniz elini çekti: "Bana rol yapma."'; } },
        { ad: 'Konuyu değiştir', ac: 'Şüphe biraz artar, bağ zayıflar.', f: (s) => { dc(s, 'partner', 'suphe', 6); dc(s, 'partner', 'bag', -4); return 'Deniz konuşmayı bıraktı ama bakışı değişmedi.'; } },
      ] },
    { id: 'aile_ziyaret', baslik: 'Annen kapıda', metin: 'Annen habersiz geldi. Elinde dolma, gözü odanın içinde.',
      kosul: (s) => (!s.kisiler.aile.biliyor && s.kisiler.aile.suphe >= 35 ? 2 : 0),
      sec: [
        { ad: 'İçeri al, anlat', ac: 'Annen bilir.', f: (s) => itiraf(s, 'aile') },
        { ad: 'İçeri al, rol yap', ac: 'Şüphe düşer, bir yalan daha.', f: (s) => { d(s, 'mood', -3); return yalan(s, 'aile', 18); } },
        { ad: 'Kapıyı açma', ac: 'Bağ ciddi zarar görür.', f: (s) => { dc(s, 'aile', 'bag', -12); dc(s, 'aile', 'suphe', 8); d(s, 'mood', -5); return 'Zil üç kez çaldı. Sonra merdivenlerden inen ayak sesleri.'; } },
      ] },
    { id: 'is_cagri', baslik: 'Selin Hanım\'ın odası', metin: '"Kapıyı kapatır mısın? Son haftalarda seni pek iyi görmüyorum."',
      kosul: (s) => (s.isVar && !s.kisiler.is.biliyor && dow(s) < 4 && (s.kisiler.is.suphe >= 45 || s.perf < 45) ? 3 : 0),
      sec: [
        { ad: 'Durumu anlat, destek iste', ac: 'İşyeri bilir. Temizsen anlayış görürsün.', f: (s) => { const t = itiraf(s, 'is'); if (s.seri >= 2) { d(s, 'perf', 5); } else { d(s, 'perf', -5); } return t; } },
        { ad: 'Ailevi sorun de', ac: 'Şüphe düşer, yalan birikir. Performansın düşükse ihtar alırsın.', f: (s) => { const t = yalan(s, 'is', 20); if (s.perf < 55) { s.ihtar++; return t + ` Yine de ${s.ihtar === 1 ? 'sözlü uyarı' : 'yazılı ihtar'} aldın.`; } return t; } },
        { ad: 'Rakamlarla konuş', ac: 'Son işlerini savun. İkna olursa ihtar yok.', kontrol: ['karizma', 6], f: (s, ok) => { if (ok) { dc(s, 'is', 'suphe', -15); dc(s, 'is', 'bag', 4); d(s, 'perf', 3); return 'Dosyayı açtın, son üç projenin sonuçlarını gösterdin. Selin Hanım gözlüğünü çıkardı: "Tamam. Ama gözüm üstünde."'; } d(s, 'perf', -4); dc(s, 'is', 'suphe', 8); s.ihtar++; return `Rakamlar senin tarafında değildi. "Bunlar bahane," dedi Selin Hanım. Dosyana ${s.ihtar}. ihtar girdi.`; } },
        { ad: 'Sessiz kal', ac: 'Performans ve bağ düşer, ihtar alırsın.', f: (s) => { d(s, 'perf', -6); dc(s, 'is', 'suphe', 6); dc(s, 'is', 'bag', -5); s.ihtar++; return `"Peki. Toparlanmanı bekliyorum." Dosyana ${s.ihtar === 1 ? 'sözlü uyarı' : s.ihtar + '. ihtar'} işlendi.`; } },
      ] },
    { id: 'kaan_davet', baslik: 'Kaan arıyor', metin: '"[[Kanka]], ne zamandır yoksun. Yarın akşam bizde toplanıyoruz: eski ekip, eski kafa. Gelirsin değil mi?"',
      kosul: (s) => (s.kisiler.kaan.bag >= 45 && !s.kaanAyik && !s.kaanOldu ? 2 : 0),
      sec: [
        { ad: 'Giderim', ac: 'Mood ve Kaan bağı artar, istek fırlar. Yarın akşam Kaan ikram eder.', f: (s) => { s.sozVar = s.gun + 1; d(s, 'mood', 6); dc(s, 'kaan', 'bag', 8); d(s, 'istek', 18); return 'Söz verdin. Ses ellerini ovuşturdu.'; } },
        { ad: 'Bu sefer olmaz', ac: 'Kaan kırılır.', f: (s) => { dc(s, 'kaan', 'bag', -10); d(s, 'mood', -3); return '"Sen bilirsin abi." Telefon kapandı.'; } },
        { ad: 'Kaan\'ı yürüyüşe çağır', ac: 'Kaan nadiren kabul eder. Ederse ikiniz için de iyi.', f: (s) => { if (rnd(s) < 0.35) { dc(s, 'kaan', 'bag', 6); d(s, 'istek', -6); d(s, 'mood', 5); return 'Kaan şaşırdı ama geldi. Sahilde sessizce yürüdünüz.'; } dc(s, 'kaan', 'bag', -4); return 'Kaan güldü. "Sen iyice yaşlandın."'; } },
      ] },
    { id: 'saglik', baslik: 'Göğsünde sıkışma', metin: 'Merdivende durmak zorunda kaldın. Kalbin kulaklarında atıyor.',
      kosul: (s) => (s.saglik <= 35 ? 4 : 0),
      sec: [
        { ad: 'Doktora git', ac: '2.000₺, sağlık toparlanır, teşhis konur.', f: (s) => { d(s, 'para', -200); d(s, 'saglik', 15); d(s, 'istek', -4); Object.values(s.durumlar).forEach((x) => (x.bilinen = true)); return 'Doktor tahlil istedi, uzun uzun baktı. "Kendinize iyi bakmanız lazım."'; } },
        { ad: 'Geçer', ac: 'Sağlık düşer.', f: (s) => { d(s, 'saglik', -7); return 'Bir süre oturdun. Geçti. Şimdilik.'; } },
      ] },
    { id: 'borc', baslik: 'Kart ekstresi', metin: 'Hesap eksiye düştü. Telefonuna peş peşe bankadan mesaj geliyor.',
      kosul: (s) => (s.para < 0 ? 5 : 0),
      sec: [
        { ad: 'Kaan\'dan borç al', ac: '+6.000₺, Kaan\'a borçlanırsın.', kosul: (s) => !s.kaanOldu, f: (s) => { d(s, 'para', 600); s.borc.kaan += 600; s.borcGun.kaan = s.gun; dc(s, 'kaan', 'bag', 5); d(s, 'istek', 8); return 'Kaan hemen gönderdi. "Ne zaman istersen." Bu cümle ağır geldi.'; } },
        { ad: 'Annenden iste', ac: '+8.000₺, annen meraklanır.', kosul: (s) => s.kisiler.aile.bag >= 30, f: (s) => { d(s, 'para', 800); dc(s, 'aile', 'suphe', 14); return 'Annen soru sormadan gönderdi. Ama sesi bir tuhaftı.'; } },
        { ad: 'Bir şey sat', ac: 'Evde ne kaldıysa. Mood düşer.', kosul: (s) => s.esyalar.length > 0, f: (s) => eylem('sat').f(s) },
        { ad: 'Telefonu ters çevir', ac: 'Borç durur, faiz işler. Mood düşer, istek artar.', f: (s) => { d(s, 'mood', -4); d(s, 'istek', 4); return 'Ekranı masaya kapattın. Titreşim masadan bileğine geçti. Rakam yerinde duruyor.'; } },
      ] },
    { id: 'tutarsizlik', baslik: 'Hikâyeler tutmuyor', metin: 'Deniz ve annen telefonda konuşmuş. Geçen akşam nerede olduğunu ikisi farklı biliyor.',
      kosul: (s) => (!s.partnerGitti && !s.kisiler.partner.biliyor && !s.kisiler.aile.biliyor && s.kisiler.partner.yalan + s.kisiler.aile.yalan >= 3 ? 4 : 0),
      sec: [
        { ad: 'Yeni bir yalan kur', ac: 'Tutarsa ikisi de susar. Tutmazsa…', f: (s) => { s.kisiler.partner.yalan++; s.kisiler.aile.yalan++; if (rnd(s) < 0.55) { dc(s, 'partner', 'suphe', -10); dc(s, 'aile', 'suphe', -10); return 'Hikâyeyi birleştirdin. Kimse üstelemedi.'; } dc(s, 'partner', 'suphe', 28); dc(s, 'aile', 'suphe', 28); return 'Yalan diğerinin üstüne çöktü. İkisi de sana bakıyor.'; } },
        { ad: 'İkisine de anlat', ac: 'İkisi de bilir.', f: (s) => { itiraf(s, 'partner'); itiraf(s, 'aile'); d(s, 'istek', -5); return 'Mutfakta üçünüz. Uzun, zor bir akşam. Ama ilk kez yalan yok.'; } },
        { ad: 'Telefonları kapat', ac: 'Şüphe ikisinde de artar.', f: (s) => { dc(s, 'partner', 'suphe', 15); dc(s, 'aile', 'suphe', 15); d(s, 'mood', -5); return 'Ekran karardı. Sorun karanlıkta büyüdü.'; } },
      ] },
    { id: 'kaan_hastane', baslik: 'Kaan hastanede', metin: 'Bir arkadaş aradı: Kaan gece fenalaşmış. Şimdi acilde.',
      kosul: (s) => (s.gun >= 9 && !s.kaanHastane && !s.kaanAyik && !s.kaanOldu && s.kisiler.kaan.bag >= 30 ? 3 : 0), tekSefer: true,
      sec: [
        { ad: 'Yanına git', ac: 'Mood düşer, istek de. Bir an aynada kendini görürsün.', f: (s) => { s.kaanHastane = true; d(s, 'mood', -8); d(s, 'istek', -14); dc(s, 'kaan', 'bag', 12); const b = enGucluBahane(s); s.ses[b].guc = Math.max(4, s.ses[b].guc - 6); return 'Kaan solgun bir yüzle gülümsedi. "Bana bakma öyle." Bakmadan duramadın.'; } },
        { ad: 'Gitme', ac: 'Bağ kopar, mood düşer.', f: (s) => { s.kaanHastane = true; dc(s, 'kaan', 'bag', -15); d(s, 'mood', -6); return 'Telefonu yüzüstü çevirdin. Ses: "Sen onun gibi değilsin."'; } },
      ] },
    { id: 'terfi', baslik: 'Yeni proje', metin: 'Selin Hanım büyük bir müşteriyi sana vermek istiyor. Geç saatler, çok baskı.',
      kosul: (s) => (s.isVar && dow(s) < 4 && s.perf >= (s.hedefHayat === 'terfi' ? 72 : 78) && s.gun >= 8 && !s.terfi ? (s.hedefHayat === 'terfi' ? 6 : 2) : 0), tekSefer: true,
      sec: [
        { ad: 'Kabul et', ac: '+6.000₺, performans, ama sağlık ve mood bedeli.', f: (s) => { s.terfi = true; s.terfiKabul = true; d(s, 'para', 600); d(s, 'perf', 6); d(s, 'saglik', -5); d(s, 'mood', -4); dc(s, 'is', 'bag', 10); return 'Tebrikler. Ses de tebrik etti: "Bunu kutlamamız lazım."'; } },
        { ad: 'Şimdi değil', ac: 'Bir şey olmaz.', f: (s) => { s.terfi = true; return '"Anlıyorum. Bir dahakine."'; } },
      ] },
    { id: 'cekmece', baslik: 'Çekmece', metin: 'Deniz çekmecede bir şey buldu: sakladığın {mal}. Elinde tutuyor, sana bakıyor.',
      kosul: (s) => (s.partnerGitti ? 0 : 1) * ((s) => ((s.stok > 0 || Object.values(s.yanStok).some((v) => v > 0)) && !s.kisiler.partner.biliyor ? 1.5 : 0))(s),
      sec: [
        { ad: 'Gerçeği söyle', ac: 'Deniz bilir. Sakladıklarını atarsın.', f: (s) => { d(s, 'stok', -s.stok); s.yanStok = {}; return itiraf(s, 'partner'); } },
        { ad: (s) => (s.kaanOldu ? '"Benim değil, eskiden kalma"' : '"Kaan\'ın, emanet"'), ac: 'Büyük yalan, şüphe yine de artar.', f: (s) => { s.kisiler.partner.yalan += 2; dc(s, 'partner', 'suphe', 12); return 'Deniz poşeti yerine koydu. Yüzünde inanmayan bir ifade.'; } },
        { ad: 'Çek al ve çık', ac: 'Bağ ve şüphe ağır darbe alır.', f: (s) => { dc(s, 'partner', 'bag', -15); dc(s, 'partner', 'suphe', 25); return 'Kapıyı arkandan çarptın. Merdivende ellerin titriyordu.'; } },
      ] },
    { id: 'destek_davet', baslik: 'Birlikte gidelim', metin: 'Deniz: "Grup toplantılarına ben de gelebilir miyim? Yalnız gitme."',
      kosul: (s) => (s.partnerGitti ? 0 : 1) * ((s) => (s.kisiler.partner.biliyor && s.seri >= 1 && s.kisiler.partner.bag >= 45 ? 2 : 0))(s),
      sec: [
        { ad: 'Gel', ac: 'İstek düşer, bağ güçlenir, bir bahaneye cevap.', f: (s) => { d(s, 'istek', -10); dc(s, 'partner', 'bag', 8); const b = enGucluBahane(s, true); if (b) s.ses[b].cevap = true; return 'Deniz elini tuttu, çember biraz daha genişledi.'; } },
        { ad: 'Henüz değil', ac: 'Biraz kırılır.', f: (s) => { dc(s, 'partner', 'bag', -3); return '"Tamam. Hazır olduğunda."'; } },
      ] },
    { id: 'ayna', baslik: 'Ayna', metin: 'Sabah aynada farklı biri var. Gözlerin daha net, yüzünde renk.',
      kosul: (s) => (s.seri >= 5 && s.seri % 5 === 0 ? 4 : 0),
      sec: [{ ad: 'Gülümse', ac: 'Mood ve sağlık.', f: (s) => { d(s, 'mood', 10); d(s, 'saglik', 4); return 'Küçük bir şey. Ama senin.'; } }] },
    { id: 'kayma_sonrasi', baslik: 'Ağır sabah', metin: 'Dün gece kaydın. Günlerin emeği bir gecede mi gitti?',
      kosul: (s) => (s.sonKayma === s.gun && s.kaymaOncesiSeri >= 3 ? 6 : 0),
      sec: [
        { ad: 'Kendini suçla', ac: 'Mood çöker, Ses güçlenir.', f: (s) => { d(s, 'mood', -10); s.ses.mahvoldun.guc += 6; return 'Ses: "Söylemiştim."'; } },
        { ad: (s) => (s.sponsor && !gizlenenler(s).some((c) => c.biliyor) ? 'Hasan abiyi ara' : 'Birine anlat'), ac: 'Bilen biri varsa istek düşer.', f: (s) => { const b = gizlenenler(s).find((c) => c.biliyor); if (b) { dc(s, b.id, 'bag', 4); d(s, 'istek', -10); return `${b.ad}: "Bir gece her şeyi silmez. Devam."`; } if (s.sponsor) { dc(s, 'sponsor', 'bag', 4); d(s, 'istek', -8); return 'Hasan abiyi aradın. "Kaydın, söyledin. Şimdi bir çay koy," dedi. "Sonra bugünü yaşa."'; } d(s, 'istek', -3); return 'Anlatacak kimse yoktu. Kendine yazdın.'; } },
        { ad: 'Kaldığın yerden devam', ac: 'Öğrendiklerin duruyor.', f: (s) => { d(s, 'istek', -6); d(s, 'mood', 2); return 'Sayacın sıfırlandı. Ama cevapların hâlâ seninle.'; } },
      ] },
    { id: 'fotograf', baslik: 'Eski fotoğraf', metin: 'Telefon "3 yıl önce bugün" diye bir fotoğraf açtı. Daha genç, daha temiz bir yüz.',
      kosul: (s) => (s.partnerGitti ? 0 : 1) * (() => 1)(s),
      sec: [
        { ad: 'Uzun uzun bak', ac: 'Mood düşer, istek biraz artar.', f: (s) => { d(s, 'mood', -4); d(s, 'istek', 4); return 'O adam nerede kaldı?'; } },
        { ad: 'Deniz\'e göster', ac: 'Bağ güçlenir.', f: (s) => { dc(s, 'partner', 'bag', 5); d(s, 'mood', 3); return 'Deniz güldü. "Saçların ne olmuş öyle."'; } },
      ] },
    { id: 'kira', baslik: 'Ev sahibi', metin: 'Ev sahibi aradı: "Kontrat doluyor evladım, yan daire iki katına gitti. Piyasa böyle."',
      kosul: (s) => (s.gun >= 12 && !s.kiraZam ? 1.5 : 0), tekSefer: true,
      sec: [
        { ad: 'Kabul et', ac: 'Kiranın haftalık payı +1.500₺.', f: (s) => { s.kiraZam = true; s.kira += 150; return 'Kontratı imzaladın.'; } },
        { ad: 'Yasal sınırı hatırlat, pazarlık et', ac: 'Kira en çok 12 aylık TÜFE ortalaması kadar artar. Mood bedeli, yarı zam.', f: (s) => { s.kiraZam = true; s.kira += 75; d(s, 'mood', -4); return 'Ev sahibi önce sustu, sonra "oğlum hukuk mu okudun?" dedi. Yarısında anlaştınız. Yorucu bir telefon.'; } },
      ] },
  ];
  OLAYLAR.push(
    { id: 'asiri_doz', baslik: 'Aşırı doz', metin: 'Birkaç gecelik aradan sonra eskisi kadar aldın. Ama beden artık alışkın değildi; ara verince tolerans düşer. Nefesin yavaşladı, sonrası karanlık. Gözlerini ambulansta açtın.',
      kosul: () => 0,
      sec: [{ ad: 'Hastanede uyan', ac: 'Ara verince tolerans düşer; eski miktar artık fazla gelir. Sağlık ağır darbe alır, yakınların öğrenir.', f: (s) => {
        d(s, 'saglik', -32); d(s, 'mood', -10); Object.values(s.durumlar).forEach((x) => (x.bilinen = true));
        ['partner', 'aile'].forEach((k) => { const c = s.kisiler[k]; if (!c.biliyor) { c.biliyor = true; c.suphe = 0; dc(s, k, 'bag', -6); } });
        return D(s, 'Deniz ve annen', 'Annen') + ' başucundaydı. Kimse bağırmadı. Doktor tek bir cümle söyledi: "Bu sefer şanslıydınız."'; } }] },
    { id: 'karisim_acil', baslik: 'Acil servis', metin: '', kosul: () => 0,
      sec: [{ ad: 'Hastanede uyan', ac: 'Sağlık ağır darbe alır, yakınların öğrenir.', f: (s) => {
        d(s, 'saglik', -22); d(s, 'mood', -10); if (s.acilTur === 'kalp') s.kalpAcil = true; Object.values(s.durumlar).forEach((x) => (x.bilinen = true));
        ['partner', 'aile'].forEach((k) => { const c = s.kisiler[k]; if (!c.biliyor) { c.biliyor = true; c.suphe = 0; dc(s, k, 'bag', -6); } });
        return s.acilTur === 'kalp' ? 'Kardiyolog monitöre baktı: "Uyarıcılar kalbi zorlar; karışınca daha da. Kalbiniz bunu kaç kez daha kaldırır bilmiyorum."' : 'Doktor: "Birlikte aldığınız şeyler solunumunuzu baskılamış. Biri ambulansı zamanında aramış."'; } }] },
    { id: 'alkol_nobet', baslik: 'Nöbet', metin: 'Sabaha karşı titreme durmadı, sonra her şey karardı. Gözünü açtığında Deniz telefonda 112 ile konuşuyordu.', kosul: () => 0,
      sec: [{ ad: 'Acilde uyan', ac: 'Uzun süreli ağır içicilikte ani bırakma tıbbi gözetim ister.', f: (s) => {
        d(s, 'saglik', -16); d(s, 'mood', -8);
        const c = s.kisiler.partner; if (!c.biliyor && !s.partnerGitti) { c.biliyor = true; c.suphe = 0; dc(s, 'partner', 'bag', -4); }
        return 'Doktor: "Bu kadar uzun süre ağır içtikten sonra birden kesmek tehlikelidir. Bırakmak istiyorsanız bunu tıbbi destekle yapın; AMATEM\'e başvurun."'; } }] },
    { id: 'madde_kaymasi', baslik: 'Bağımlılık kayması', metin: '', kosul: () => 0,
      sec: [
        { ad: 'Fark etmeden kabullen', ac: 'Asıl madden değişir. Eski bağımlılık da gitmez.', f: (s) => maddeDegis(s, s.kaymaYeni, false) },
        { ad: 'Fark et ve birine söyle', ac: 'Asıl madden yine değişir; ama adını koymak işe yarar.', f: (s) => maddeDegis(s, s.kaymaYeni, true) },
      ] },
    { id: 'polis', tekSefer: true, baslik: 'Çevirme', metin: 'Gece eve dönerken sivil bir araç yanında durdu. "Kimlik kontrolü. Üstünü bir arayalım."',
      kosul: (s) => (s.gun >= 5 && (yasadisiStok(s) || s.dunMaddeler.some((x) => !yasal(x))) ? 0.45 : 0),
      sec: [
        { ad: 'Sakin kal, işbirliği yap', ac: 'Üstünde bir şey varsa bedeli olur.', f: (s) => {
          if (yasadisiStok(s)) { if (!yasal(s.madde)) d(s, 'stok', -s.stok); for (const k of Object.keys(s.yanStok)) if (!yasal(k)) s.yanStok[k] = 0; d(s, 'para', -600); d(s, 'mood', -12); dc(s, 'is', 'suphe', 15); dc(s, 'aile', 'suphe', 35);
            s.ds = { bas: s.gun, sonTest: s.gun, tedavi: false, uyari: false };
            return 'Karakolda uzun bir gece ve avukat parası. Savcılık 5 yıl süreyle kamu davasının açılmasını erteledi ve [[denetimli serbestlik]] verdi: tedaviye gideceksin, habersiz idrar testine çağrılacaksın. Bu sürede kullanırsan dava açılır. Sabah annen aradı: "Gece neredeydin?"'; }
          d(s, 'mood', -4); return 'Üstünden bir şey çıkmadı. "Geç." Ellerin hâlâ titriyor.'; } },
        { ad: 'Sakin konuş, sokağın dilinden', ac: 'Polis seni tanımıyor; sen sokağı tanıyorsun.', kontrol: ['sokak', 6], f: (s, ok) => { if (ok) { d(s, 'mood', -2); return '"Abi işten dönüyorum, yorgunum." Sesin sakin, ellerin cebinde değil. Memur fenerini indirdi: "Hadi geç." Köşeyi dönünce dizlerin boşaldı.'; } return OLAYLAR.find((x) => x.id === 'polis').sec[0].f(s); } },
        { ad: 'Koş', ac: 'Kötü fikir.', f: (s) => { d(s, 'saglik', -8); d(s, 'mood', -8); dc(s, 'is', 'suphe', 10); if (!yasal(s.madde)) d(s, 'stok', -s.stok); for (const k of Object.keys(s.yanStok)) if (!yasal(k)) s.yanStok[k] = 0; return 'İki sokak sonra yakalandın. Dizin kanıyor, gece uzun.'; } },
      ] },
    { id: 'alkol_dusme', baslik: 'Merdiven', metin: 'Gece eve çıkarken merdivende sendeledin. Komşu kapıyı araladı.',
      kosul: (s) => (s.madde === 'alkol' && s.hangover && s.tolerans > 45 ? 1.2 : 0),
      sec: [
        { ad: '"İyiyim, ayağım takıldı."', ac: 'Komşu konuşur.', f: (s) => { d(s, 'saglik', -6); dc(s, 'partner', 'suphe', 6); s.kisiler.partner.yalan += s.kisiler.partner.biliyor ? 0 : 1; return 'Komşu kapıyı kapattı. ' + D(s, 'Ertesi gün Deniz\'e "seninki dün gece…" diye başladı.', 'Ertesi gün bütün apartman biliyordu.'); } },
        { ad: 'Kalk, sessizce çık', ac: 'Dizin morarır.', f: (s) => { d(s, 'saglik', -6); d(s, 'mood', -4); return 'Dizin mosmor. Sabah "masaya çarptım" diyeceksin.'; } },
      ] },
  );
  function maddeDegis(s, yeni, fark) {
    const eski = s.madde;
    if (!yeni || yeni === eski) return '';
    s.tolM[eski] = s.tolerans; s.tolerans = s.tolM[yeni] || 0; delete s.tolM[yeni];
    s.yanStok[eski] = (s.yanStok[eski] || 0) + s.stok; s.stok = s.yanStok[yeni] || 0; delete s.yanStok[yeni];
    s.madde = yeni;
    s.anaAra = s.dunMaddeler.includes(yeni) ? 0 : Math.max(1, s.gun - (s.sonKul[yeni] || s.gun));
    s.degisimler.push({ gun: s.gun, eski, yeni });
    if (fark) { d(s, 'istek', -5); d(s, 'mood', -2); const b = enGucluBahane(s, true); if (b) s.ses[b].cevap = true; return `${ek(madAd(eski), 'dan')} kaçarken ${ek(madAd(yeni), 'a')} yakalandın. Bunu yüksek sesle söylemek bir şeyleri değiştirdi: en azından artık adı var.`; }
    return `Artık asıl derdin ${madAd(yeni)}. ${madAd(eski)} da hâlâ orada, sırada bekliyor.`;
  }
  OLAYLAR.push(
    { id: 'ultimatom', baslik: 'Ya o ya ben', metin: 'Deniz valizi yatağın üstüne koydu ama açmadı. "Bir hafta. Bir hafta temiz kalırsan buradayım. Kalmazsan gidiyorum. Bu bir tehdit değil, kendimi koruyorum."',
      kosul: (s) => (!s.partnerGitti && !s.ultimatomVerildi && s.kisiler.partner.biliyor && s.kisiler.partner.bag < 50 && s.geceler.slice(-7).filter((x) => x !== 'd').length >= 4 ? 5 : 0),
      sec: [
        { ad: '"Söz veriyorum."', ac: 'Bir hafta içinde en az 4 gece temiz kalmalısın.', f: (s) => { s.ultimatomVerildi = true; s.ultimatomGun = s.gun + 7; dc(s, 'partner', 'bag', 3); return 'Deniz başını salladı. Valiz yatağın üstünde kaldı.'; } },
        { ad: '"Elimde değil."', ac: 'Dürüst ama ağır.', f: (s) => { s.ultimatomVerildi = true; s.ultimatomGun = s.gun + 7; d(s, 'mood', -6); return '"Biliyorum. O yüzden yardım al diyorum." Valiz yatağın üstünde kaldı.'; } },
      ] },
    { id: 'ayrilik', baslik: 'Deniz gitti', metin: 'Bir hafta doldu. Deniz eşyalarını sessizce topladı. Kapıda durdu: "Seni seviyorum. Ama seni izlerken kendimi kaybediyorum."', kosul: () => 0,
      sec: [{ ad: 'Kapının kapanışını dinle', ac: 'Kiranın tamamı sana kalır. Mood çöker.', f: (s) => { ayrildi(s, 'partner'); s.kira += 250; d(s, 'mood', -18); d(s, 'istek', 10); return 'Ev birden çok büyük ve çok sessiz. Ses fısıldadı: "Artık kimse sormayacak."'; } }] },
    { id: 'isten_cikis', baslik: 'Fesih', metin: 'İnsan kaynaklarından bir zarf. Selin Hanım göz teması kurmadan konuşuyor: "Üç uyarıdan sonra elimden bir şey gelmiyor."', kosul: () => 0,
      sec: [{ ad: 'Masanı topla', ac: 'İşini kaybedersin. Hakedişin ödenir.', f: (s) => { ayrildi(s, 'is'); d(s, 'para', s.hakedis); s.hakedis = 0; d(s, 'mood', -15); return 'Bir karton kutu: kupa, şarj aleti, Deniz\'le bir fotoğraf. Otobüste kutuyu kucağında tuttun.'; } }] },
    { id: 'kaan_alacak', baslik: 'Kaan parasını istiyor', metin: '"Kanka, o altı bin lazım. Ben de sıkıştım biliyorsun."',
      kosul: (s) => (s.borc.kaan > 0 && s.gun - (s.borcGun.kaan || s.gun) >= 6 && !s.kaanOldu ? 3 : 0),
      sec: [
        { ad: 'Öde', ac: 'Bütün borcu kapat.', kosul: (s) => s.para >= s.borc.kaan, f: (s) => { d(s, 'para', -s.borc.kaan); s.borc.kaan = 0; dc(s, 'kaan', 'bag', 4); return 'Kaan parayı saymadı. "Tamam," dedi.'; } },
        { ad: 'Biraz daha zaman', ac: 'Kaan kırılır.', f: (s) => { s.borcGun.kaan = s.gun; dc(s, 'kaan', 'bag', -8); return 'Kaan: "Hep böyle zaten."'; } },
        { ad: 'Yarısını yolla', ac: 'Yarısı gider, yarısı kalır. Bir kez.', kosul: (s) => !s.kaanYarim && s.para >= r1(s.borc.kaan / 2), f: (s) => { const y = r1(s.borc.kaan / 2); d(s, 'para', -y); s.borc.kaan -= y; s.borcGun.kaan = s.gun; s.kaanYarim = true; dc(s, 'kaan', 'bag', 1); return `Kaan sayıyı gördü: ${TL(y)}. Teşekkür etmedi, kızmadı da. "Öbür yarısı duruyor."`; } },
      ] },
    { id: 'cemo_tahsilat', baslik: 'Cemo kapıda', metin: 'Gece yarısı kapı çaldı. Cemo, yanında tanımadığın biri. "Borcun ne oldu? Faizi işliyor."',
      kosul: (s) => (s.borc.satici > 0 && s.gun - (s.borcGun.satici || s.gun) >= 5 ? 6 : 0),
      sec: [
        { ad: 'Öde', ac: 'Bütün borcu kapat.', kosul: (s) => s.para >= s.borc.satici, f: (s) => { d(s, 'para', -s.borc.satici); s.borc.satici = 0; s.borcGun.satici = 0; return 'Cemo parayı saydı. "Bir dahaki sefere peşin."'; } },
        { ad: (s) => `"${gunJeton(s, 'CumaK')} kadar."`, ac: 'Borç büyür, tehdit gelir.', f: (s) => { s.borc.satici = r1(s.borc.satici * 1.25); s.borcGun.satici = s.gun; s.cemoUyari = (s.cemoUyari || 0) + 1; d(s, 'mood', -10); if (!s.partnerGitti && !s.kisiler.partner.biliyor) dc(s, 'partner', 'suphe', 18);
          if (s.cemoUyari >= 2) { d(s, 'saglik', -14); return 'Merdiven boşluğunda sıkıştırdılar. Burnun kanıyor, kaburgaların sızlıyor. "Cumaya kadar dedik."'; }
          return `Cemo kapıyı tuttu: "${gunJeton(s, 'CumH')}. Yoksa kapını değil, kafanı çalarım." ` + D(s, 'Deniz yatak odasından her şeyi duydu.', 'Karşı dairenin ışığı yandı, sonra söndü.'); } },
      ] },
    { id: 'kaan_grup', baslik: 'Kaan geldi', metin: 'Bu akşamki toplantıda kapı açıldı. Kaan, kapüşonu başında, en arka sandalyeye oturdu. Göz göze geldiniz.', tekSefer: true,
      kosul: (s) => (s.kaanDavetSay >= 2 && s.seri >= 5 && !s.kaanAyik && !s.kaanOldu ? 6 : 0),
      sec: [{ ad: 'Yanına otur', ac: 'Kaan da bırakmaya çalışacak.', f: (s) => { s.kaanAyik = true; s.kaanAyikGun = s.gun; dc(s, 'kaan', 'bag', 15); d(s, 'istek', -8); d(s, 'mood', 8); return 'Toplantıdan sonra Kaan: "Sen yapabildiysen…" Cümlenin gerisini getiremedi. Gerek de yoktu.'; } }] },
    { id: 'kaan_olum', baslik: 'Kaan', metin: 'Sabah bir arkadaş aradı. Kaan dün gece evinde bulunmuş. Ambulans geç kalmış.', tekSefer: true,
      kosul: (s) => (s.kaanHastane && !s.kaanAyik && !s.kaanOldu && s.gun >= 18 ? 0.7 : 0),
      sec: [
        { ad: 'Cenazeye git', ac: 'Yas ağırdır. Ses bundan yararlanmaya çalışacak.', f: (s) => { ayrildi(s, 'kaan'); d(s, 'mood', -20); d(s, 'istek', 8); s.ses.mahvoldun.guc += 4; return 'Kaan\'ın annesi seni tanıdı, elini tuttu: "Sen kendine iyi bak oğlum." O cümle günlerce kulağından gitmedi.'; } },
        { ad: 'Gidemezsin', ac: 'Daha da ağır.', f: (s) => { ayrildi(s, 'kaan'); d(s, 'mood', -24); d(s, 'istek', 12); s.ses.mahvoldun.guc += 6; return 'Telefonu kapattın. Ses: "Sen onun gibi değilsin." Bu kez sesi kendi sesine benziyordu.'; } },
      ] },
    { id: 'idrar_testi', baslik: 'Denetimli serbestlik: test', metin: 'Denetimli serbestlik müdürlüğünden mesaj: "Yarın saat 10:00\'da idrar testi için müdürlükte bulununuz."',
      kosul: (s) => (s.ds && !s.dava && isGunu(s.gun + 1) && s.gun - s.ds.sonTest >= 5 ? 8 : 0),
      sec: [
        { ad: 'Teste git', ac: 'Son günlerde yasa dışı bir şey kullandıysan pozitif çıkar.', f: (s) => { s.ds.sonTest = s.gun;
          const izSuresi = (m) => (m === 'esrar' ? 7 : 3);
          const poz = Object.entries(s.sonKul).some(([m, g]) => !yasal(m) && g != null && s.gun - g <= izSuresi(m));
          if (poz) return davaAc(s, 'Test pozitif çıktı.');
          d(s, 'mood', 4); return 'Test temiz çıktı. Memur dosyaya bir imza attı. Bir hafta daha.'; } },
        { ad: 'Gitme', ac: 'Yükümlülük ihlali: dava açılır.', f: (s) => { s.ds.sonTest = s.gun; return davaAc(s, 'Teste gitmedin; yükümlülük ihlali.'); } },
      ] },
    { id: 'ds_tedavi', baslik: 'Tedavi yükümlülüğü', metin: 'Denetimli serbestlik görevlisi aradı: "Tedavi merkezine henüz başvurmamışsınız. Bu bir yükümlülük."', tekSefer: true,
      kosul: (s) => (s.ds && !s.dava && !s.ds.tedavi && !haftaSonu(s) && s.gun - s.ds.bas >= 7 ? 6 : 0),
      sec: [{ ad: '"Bu hafta gideceğim."', ac: 'AMATEM\'e başvurmazsan ihlal sayılabilir.', f: (s) => { s.ds.uyari = true; return 'Görevli not aldı. "Takip edeceğiz."'; } }] },
    { id: 'bilezik_fark', baslik: 'Bilezik', metin: 'Annen yemekte birden sordu: "O bileziği takıyor musun hiç? Görmedim bir süredir."', tekSefer: true,
      kosul: (s) => (s.bilezikSatildi && s.gun - s.bilezikSatildi >= 3 && !s.kisiler.aile.biliyor ? 4 : 0),
      sec: [
        { ad: 'Gerçeği söyle', ac: 'Annen bilir.', f: (s) => { dc(s, 'aile', 'bag', -8); return itiraf(s, 'aile'); } },
        { ad: '"Kasada duruyor anne."', ac: 'Büyük yalan.', f: (s) => yalan(s, 'aile', 5) },
      ] },
    { id: 'ofis_parti', baslik: 'Ofis partisi', metin: 'Cuma akşamı ofiste kutlama. Emre seni kenara çekti: "Tuvalette bir şeyler var, gel."', tekSefer: true,
      kosul: (s) => (s.isVar && dow(s) === 4 && s.kisiler.emre.bag >= 50 && s.gun >= 5 ? 2.5 : 0),
      sec: [
        { ad: 'Git', ac: 'O gece kullanırsın (kokain). Temiz gece sayacın sıfırlanır.', f: (s) => { olayKullanim(s, 'kokain'); d(s, 'istek', 6); dc(s, 'emre', 'bag', 5); return 'Tuvalet kapısı kilitlendi. Emre gülümsedi: "Herkes yapıyor, rahat ol." Eve dönerken çeneni sıktığını fark ettin; kalbin hâlâ partideydi.'; } },
        { ad: 'Erken çık', ac: 'Emre bozulur; sen evdesin.', f: (s) => { dc(s, 'emre', 'bag', -6); d(s, 'istek', -2); return 'Ceketini aldın. Emre arkandan: "Sen de sıkıcı oldun ha."'; } },
      ] },
  );
  OLAYLAR.push(
    { id: 'cemo_teklif', baslik: 'Cemo\'nun teklifi', metin: 'Cemo seni arka sokakta durdurdu, sesini alçalttı: "Bir paketi bir yerden bir yere bırakacaksın. On beş bin. {hesapSifir} Kimse bir şey anlamaz."', tekSefer: true,
      kosul: (s) => (!s.cemoYok && (!yasal(s.madde) || s.borc.satici > 0) && s.gun >= 6 && s.gun <= 26 ? (s.borc.satici > 0 ? 4 : 1.2) : 0),
      sec: [
        { ad: '"Tamam."', ac: 'Görev başlar: 2 gün içinde arka sokakta paketi bırak. [[Kurye]]lik TCK 188: ticaret; yakalanırsan uzun yıllar hapis.', f: (s) => { gorevEkle(s, 'cemo_kurye', s.gun + 2); d(s, 'istek', 4); return 'Cemo sırıttı: "Akıllı adamsın." Ses de sırıttı.'; } },
        { ad: '"Ben o işlere girmem."', ac: 'Cemo bozulur.', f: (s) => { dc(s, 'satici', 'bag', -8); return s.borc.satici > 0 ? 'Cemo omuz silkti: "Sen bilirsin. Ama hesap hesap."' : 'Cemo omuz silkti: "Sen bilirsin. Yerimi biliyorsun."'; } },
      ] },
  );
  function davaAc(s, neden) {
    s.dava = true; d(s, 'mood', -16); dc(s, 'is', 'suphe', 20);
    const c = s.kisiler.aile; if (!c.biliyor) { c.biliyor = true; c.suphe = 0; dc(s, 'aile', 'bag', -8); }
    return `${neden} Savcılık kamu davasını açtı. Artık yeniden erteleme yok; duruşma tarihi tebliğ edildi. Annen avukat arıyor.`;
  }
  // İfşa: şüphe 100'e ulaşınca zorunlu
  const IFSA = {
    partner: { baslik: 'Deniz biliyor', metin: 'Deniz telefonundaki mesajları gördü. Her şeyi.' },
    aile: { baslik: 'Annen biliyor', metin: 'Annen kuzeninden duymuş. Ağlayarak aradı.' },
    is: { baslik: 'İşte ifşa', metin: 'Bir iş arkadaşın Selin Hanım\'a gitmiş. Kapı kapalı, masada bir dosya.' },
  };
  function ifsaCoz(s, cid, secim) {
    s._ozurAni = true; try { return ifsaCoz0(s, cid, secim); } finally { s._ozurAni = false; }
  }
  function ifsaCoz0(s, cid, secim) {
    const c = s.kisiler[cid];
    c.biliyor = true; c.suphe = 0;
    let t;
    if (secim === 0) { dc(s, cid, 'bag', -14); t = 'Özür diledin. Bir şey kırıldı ama tamamen değil.'; }
    else { dc(s, cid, 'bag', -26); d(s, 'mood', -5); t = 'Kendini savundun. Kapı kapandı.'; }
    if (cid === 'is') {
      if (s.perf < 55 || secim === 1) { ayrildi(s, 'is'); t += ' İşten çıkarıldın.'; }
      else { s.perf = Math.min(s.perf, 55); t += ' Son uyarı aldın. Bir hata daha yok.'; }
    }
    s.ifsalar++;
    return t;
  }


  /* ---------- Telefon: mesajlar ---------- */
  // kim: partner/aile/kaan/is/x ; metin: string|fn ; cev: [{ad, f(s)->metin, kosul?}] ; yoksay(s)->metin
  const MESAJLAR = [
    { id: 'p_aksam', kim: 'partner', w: (s) => (s.partnerGitti ? 0 : 1) * (() => 2)(s), metin: ['Akşam ne yapıyoruz? Ben makarna yaparım 🍝', 'Ocakta mercimek var. Akşam evde misin?', 'Akşam film mi, dizi mi? Bu sefer sen seç 🍿', 'Bugün atölyeden erken çıkıyorum. Birlikte yiyelim mi?', 'Fırından sıcak ekmek aldım, yarısını yolda yedim 😅 Akşam?', 'Akşama dolma deniyorum. Cesursan gel 😅'],
      cev: [
        { ad: 'Evde yiyelim, gelirim', f: (s) => { dc(s, 'partner', 'bag', 3); d(s, 'istek', -2); return degis(s, 'pa1', ['Deniz: "Şarap da alayım mı?" … "Yok, gerek yok."', 'Deniz: "Sofrayı kuruyorum o zaman ❤️"', 'Deniz: "Geç kalırsan hepsini ben yerim."']); } },
        { ad: 'İşim var, geç kalırım', f: (s) => { dc(s, 'partner', 'bag', -2); dc(s, 'partner', 'suphe', 3); return degis(s, 'pa2', ['Deniz: "Yine mi?"', 'Deniz: "Tamam. Tabağını dolaba koyarım."', 'Deniz gördü. Yazmadı.']); } },
        { ad: 'Sen bilirsin', f: (s) => { dc(s, 'partner', 'bag', -1); return degis(s, 'pa3', ['Deniz: "Tamam."', 'Deniz: "Hep ben biliyorum zaten."']); } },
      ], yoksay: (s) => { dc(s, 'partner', 'bag', -2); return 'Deniz\'in mesajı cevapsız kaldı.'; } },
    { id: 'p_nerede', kim: 'partner', w: (s) => (s.partnerGitti ? 0 : 1) * ((s) => (s.saat >= 13 && !s.kisiler.partner.biliyor && (s.hangover || s.kisiler.partner.suphe > 30) ? 7 : 0))(s), metin: ['Neredesin? Sabahtan beri telefonuna bakmıyorsun.', 'İki kere aradım, açmadın. İyi misin?', 'Neredesin sen? Merak ettim.'],
      cev: [
        { ad: (s) => (s.isVar && !haftaSonu(s) ? '"Toplantıdaydım"' : '"Telefon sessizdeydi"'), f: (s) => { s.kisiler.partner.yalan++; dc(s, 'partner', 'suphe', -5); return 'Deniz: "Peki 👍" Yalan listene bir satır daha.'; } },
        { ad: '"Kötü bir gün, akşam anlatırım"', f: (s) => { dc(s, 'partner', 'bag', 2); dc(s, 'partner', 'suphe', 2); return 'Deniz: "Bekliyorum."'; } },
      ], yoksay: (s) => { dc(s, 'partner', 'suphe', 6); return 'Deniz üç kez aradı. Açmadın.'; } },
    { id: 'p_yanindayim', kim: 'partner', w: (s) => (s.partnerGitti ? 0 : 1) * ((s) => (s.kisiler.partner.biliyor && s.seri >= 1 ? 3 : 0))(s), metin: ['Bugün nasıl gidiyor? Yanındayım ❤️', 'Seni düşünüyorum. Akşama kadar dayan, sonra beraberiz ❤️', 'Dün gece uyuyabildin mi? Bugün nasılsın?'],
      cev: [
        { ad: 'Zor ama iyiyim', f: (s) => { d(s, 'istek', -5); dc(s, 'partner', 'bag', 3); return 'Deniz: "Akşam sarılmaca var."'; } },
        { ad: 'Sorma', f: (s) => { dc(s, 'partner', 'bag', -2); return 'Deniz: "…Tamam."'; } },
      ] },
    { id: 'p_kedi', kim: 'partner', w: (s) => (s.partnerGitti ? 0 : 1) * (() => 1)(s), metin: ['📷 Pamuk yine çamaşır sepetinde uyuyor 😂', '📷 Pamuk tuvalimin üstünden yürümüş. Resmen imza atmış 🐾', '📷 Pamuk senin kazağının üstünde. Kalkmıyor 😹', '📷 Pamuk kapıda seni bekliyor. Ben de bekliyorum galiba 🙂'],
      cev: [{ ad: '😂❤️', f: (s) => { d(s, 'mood', 3); dc(s, 'partner', 'bag', 2); return degis(s, 'pk', ['Küçük bir an. İyi geldi.', 'Ekrana gülümsediğini sonra fark ettin.', 'Bir an için her şey normaldi.']); } }] },
    { id: 'a_yemek', kim: 'aile', w: (s) => (dow(s) >= 3 && s.gun - (s.mesajSon.a_yemek || -9) >= 5 && !gorevAktif(s, 'pazar_yemek') ? 2.4 : 0),
      metin: (s) => (dow(s) === 6 ? ['Bugün yemeğe gel oğlum, kuru fasulye yaptım.', 'Sofrayı kurdum, bir tabak fazla koydum. Gelir misin?'] : ['Pazar yemeğe gel oğlum, kuru fasulye yapacağım.', 'Pazar teyzenler de geliyor. Sen de gel, yüzünü görelim.', 'Pazar mantı açacağım. Gelirsen çok açarım.']),
      cev: [
        { ad: 'Gelirim anne', f: (s) => { dc(s, 'aile', 'bag', 3); d(s, 'mood', 2); const g = s.gun + 6 - dow(s); const soz = g <= MAX_GUN && gorevEkle(s, 'pazar_yemek', g); return 'Annen: "Oh, ne güzel. Sofrayı ona göre kurarım 😊"' + (soz ? ` (Söz verdin: ${dow(s) === 6 ? 'bugün' : 'pazar'}, evden annene uğra.)` : ''); } },
        { ad: 'Bu hafta olmaz', f: (s) => { dc(s, 'aile', 'bag', -3); return 'Annen: "Hep böyle zaten."'; } },
      ], yoksay: (s) => { dc(s, 'aile', 'bag', -1); return 'Annenin mesajı okunmadı.'; } },
    { id: 'a_para', kim: 'aile', w: (s) => (s.para < 500 && s.kisiler.aile.bag >= 30 ? 3 : 0), metin: ['Paran var mı? Bir şey lazımsa söyle, utanma.', 'Emekli maaşım yattı oğlum. Sana da biraz atayım mı?', 'Faturaları ödeyebildin mi? Anneden saklanmaz böyle şeyler.'],
      cev: [
        { ad: 'Biraz sıkışığım', f: (s) => { d(s, 'para', 300); dc(s, 'aile', 'suphe', 6); return degis(s, 'aPara', ['Annen 3.000₺ gönderdi. "Neye harcıyorsun bu kadar?"', 'Annen 3.000₺ gönderdi. Açıklamaya "harçlık" yazmış.', 'Annen 3.000₺ gönderdi. Bir şey soracaktı, sormadı.']); } },
        { ad: 'Yok anne, iyiyim', f: (s) => { dc(s, 'aile', 'bag', 1); return 'Annen: "Peki, aklında olsun."'; } },
      ] },
    { id: 'a_saglik', kim: 'aile', w: (s) => (s.saglik < 45 ? 2 : 0), metin: ['Son konuştuğumuzda sesin hiç iyi gelmiyordu. Bir doktora görün.', 'Yüzün aklımdan çıkmıyor, çok solgundun. Bir doktora görün oğlum.'],
      cev: [
        { ad: 'Görünürüm', f: (s) => { dc(s, 'aile', 'bag', 2); return 'Annen: "Söz mü?"'; } },
        { ad: 'Abartma anne', f: (s) => { dc(s, 'aile', 'bag', -2); dc(s, 'aile', 'suphe', 3); return 'Annen bir süre yazmadı.'; } },
      ] },
    { id: 'k_aksam', kim: 'kaan', w: (s) => (s.kisiler.kaan.bag >= 35 && !s.kaanAyik && !s.kaanOldu ? 2.5 : 0), metin: ['Akşam? {kaanTeklif} 😏', 'Kanka naber. Bu akşam {kaanTeklif}', 'Lan nerdesin? {kaanTeklif}'],
      cev: [
        { ad: 'Olur', f: (s) => { s.kaanSoz = true; d(s, 'istek', 10); dc(s, 'kaan', 'bag', 4); return 'Kaan: "İşte bu 🔥" Ses gülümsedi.'; } },
        { ad: 'Bu akşam olmaz', f: (s) => { dc(s, 'kaan', 'bag', -4); return 'Kaan: "Sıkıcısın abi."'; } },
        { ad: 'Yürüyüşe çıkalım mı?', f: (s) => { if (rnd(s) < 0.3) { dc(s, 'kaan', 'bag', 4); d(s, 'istek', -4); return 'Kaan: "…Tamam, ama sen ısmarlıyorsun çayı."'; } dc(s, 'kaan', 'bag', -2); return 'Kaan: "Hahaha. İyi espri."'; } },
      ], yoksay: (s) => { dc(s, 'kaan', 'bag', -1); return 'Kaan\'ın mesajına bakmadın.'; } },
    { id: 'k_mal', kim: 'kaan', w: (s) => (s.kisiler.kaan.bag >= 35 && !s.kaanHastane && !s.kaanAyik && !s.kaanOldu ? 1.5 : 0), metin: '{kaanMal}',
      cev: [
        { ad: (s) => (s.madde === 'porno' ? 'Beni de ekle' : (s.kaanMadde || s.madde) === 'bahis' ? 'Beni de yaz' : 'Bana da ayır'), f: (s) => { if (s.madde === 'porno') { d(s, 'istek', 8); bagEkle(s, 'porno', 2); dc(s, 'kaan', 'bag', 3); return 'Eklendin. On dakikada yüz kırk bildirim; hiçbiri bir insan değildi.'; } s.kaanSoz = true; d(s, 'istek', 8); dc(s, 'kaan', 'bag', 3); return (s.kaanMadde || s.madde) === 'bahis' ? 'Kaan: "Yazdım bile 😎"' : 'Kaan: "Ayırdım bile 😎"'; } },
        { ad: 'Ben yokum bu ara', f: (s) => { dc(s, 'kaan', 'bag', -3); d(s, 'istek', -2); return 'Kaan: "Sen kaybedersin [[moruk]]."'; } },
      ] },
    { id: 'k_foto', kim: 'kaan', w: (s) => (s.kisiler.kaan.bag >= 30 && !s.kaanAyik && !s.kaanOldu ? 1.2 : 0), metin: ['📷 Hatırladın mı bu geceyi? Efsaneydik 😂', '📷 Lan şu fotoya bak, saçına ne yapmışız senin 😂', '📷 Sahilde sabahladığımız gece. Hatırladın mı?', '📷 Bak Serkan da var bu fotoda. Adam evlendi lan 😅', '📷 Kadıköy vapuru, sabah altı. Hatırlıyor musun o sabahı?'],
      cev: [
        { ad: 'Efsaneydi', f: (s) => { d(s, 'istek', 6); d(s, 'mood', 3); dc(s, 'kaan', 'bag', 3); return degis(s, 'kf', ['Fotoğrafa uzun uzun baktın.', 'Fotoğrafı büyüttün. Gözlerin o gece de kan çanağıymış.']); } },
        { ad: 'Silsene şunu', f: (s) => { dc(s, 'kaan', 'bag', -3); d(s, 'istek', -2); return 'Kaan: "Alındım."'; } },
      ] },
    { id: 'k_ozur', kim: 'kaan', w: (s) => (s.kaanHastane && !s.kaanOzur ? 4 : 0), metin: 'Abi kusura bakma, herkesi korkuttum. Bir an gerçekten gidiyorum sandım.',
      cev: [
        { ad: 'İyileş. Buradayım.', f: (s) => { s.kaanOzur = true; dc(s, 'kaan', 'bag', 5); d(s, 'istek', -5); return 'Kaan: "Sen de kendine dikkat et."'; } },
        { ad: 'Biraz kendine gel', f: (s) => { s.kaanOzur = true; dc(s, 'kaan', 'bag', -3); return 'Kaan çevrimdışı oldu.'; } },
      ], yoksay: (s) => { s.kaanOzur = true; dc(s, 'kaan', 'bag', -3); return 'Kaan\'ın mesajı "görüldü"de kaldı.'; } },
    { id: 'i_rapor', kim: 'is', w: (s) => (s.isVar && !haftaSonu(s) && s.saat < 15 && !s.raporBekliyor ? 1.6 : 0), metin: ['Rapor bugün mesai bitimine kadar lazım.', 'Müşteri dosyasını bugün bekliyorum. Akşama kalmasın.', 'Bugünkü sunumun son hâli sende mi? Mesai bitmeden göreyim.'],
      cev: [
        { ad: 'Yetişir', f: (s) => { s.raporBekliyor = true; d(s, 'perf', 2); return 'Söz verdin. Bugün işe uğramazsan bedeli olur.'; } },
        { ad: 'Yarına kalabilir mi?', f: (s) => { d(s, 'perf', -3); dc(s, 'is', 'bag', -2); return 'Selin Hanım: "Son kez."'; } },
      ], yoksay: (s) => { d(s, 'perf', -3); dc(s, 'is', 'suphe', 3); return 'Selin Hanım\'ın mesajı cevapsız kaldı.'; } },
    { id: 'i_neredeydin', kim: 'is', w: (s) => (s.isVar && s.hangover && !haftaSonu(s) && s.saat >= 11 && !s.kisiler.is.biliyor ? 3 : 0), metin: 'Sabahki toplantıda yoktun?',
      cev: [
        { ad: '"Doktordaydım"', f: (s) => { s.kisiler.is.yalan++; dc(s, 'is', 'suphe', -4); return 'Selin Hanım: "Geçmiş olsun."'; } },
        { ad: '"Uyuyakaldım, kusura bakmayın"', f: (s) => { dc(s, 'is', 'suphe', 3); dc(s, 'is', 'bag', -2); return 'Selin Hanım: "Tekrarlanmasın."'; } },
      ], yoksay: (s) => { dc(s, 'is', 'suphe', 6); return 'Selin Hanım cevap bekliyor.'; } },
    { id: 'i_tebrik', kim: 'is', w: (s) => (s.isVar && s.perf >= 80 ? 1.5 : 0), metin: 'Bu haftaki işin çok iyiydi 👏',
      cev: [{ ad: 'Teşekkürler!', f: (s) => { d(s, 'mood', 5); dc(s, 'is', 'bag', 3); return 'Gün biraz aydınlandı.'; } }] },
    { id: 'x_satici', kim: 'x', adF: (s) => mdil(s).saticiAd, w: (s) => (s.seri < 5 && s.tolerans > 40 ? 1.3 : 0.3), metin: '{satici}',
      cev: [
        { ad: 'Engelle', f: (s) => { d(s, 'istek', -3); return 'Numarayı engelledin. Ses: "Ne gerek vardı?"'; } },
        { ad: 'Ne kadar?', kosul: (s) => s.para >= r1(180 * mp(s).fiyat), f: (s) => { const f = r1(180 * mp(s).fiyat); d(s, 'para', -f); d(s, 'stok', 2); d(s, 'istek', 9); dc(s, 'partner', 'suphe', 3); return s.madde === 'porno' ? `İki gecelik üyelik, ${TL(f)}. Bir dokunuş sürdü.` : `İki gecelik {mal}, ${TL(f)}. Çok kolay oldu.`; } },
      ] },
    { id: 'h_sabah', kim: 'sponsor', w: (s) => (s.sponsor ? 2 : 0), metin: (s) => (s.saat < 12 ? ['Günaydın. Bugün de sadece bugün. Bir şey olursa ara.', 'Günaydın evlat. Önce kahvaltı et, dünyayı sonra kurtarırsın.', 'Kalktın mı? Bugünün işi bugün: akşama kadar ayık kal, yeter.'] : ['Nasıl gidiyor? Sadece bugün. Bir şey olursa ara.', 'Öğleden sonraları zordur. Elini meşgul et, beni de ara.', 'Aç mısın, öfkeli misin, yalnız mısın, yorgun musun? Bir bak kendine.']),
      cev: [
        { ad: '"Sağ ol abi."', f: (s) => { d(s, 'istek', -3); dc(s, 'sponsor', 'bag', 2); return 'Hasan abi: "Gördüm. Akşam sandalyen duruyor."'; } },
        { ad: '"Dün kaydım abi."', kosul: (s) => s.dunKullandi, f: (s) => { d(s, 'istek', -6); d(s, 'mood', 2); dc(s, 'sponsor', 'bag', 4); return 'Hasan abi: "Söylediğin iyi. Bugün yeni gün. Akşam toplantıya gel."'; } },
      ] },
    { id: 'k_ayik', kim: 'kaan', w: (s) => (s.kaanAyik && s.gun - (s.kaanAyikGun || 0) >= 2 ? 2 : 0), metin: (s) => { const g = Math.max(2, s.gun - (s.kaanAyikGun == null ? s.gun - 4 : s.kaanAyikGun)); return `${s.seri >= 2 ? `${s.seri} gün oldu mu senin? ` : ''}Ben ${g} gündür temizim lan. ${g < 8 ? 'Ellerim titriyor' : 'Geceler hâlâ zor'} ama ${g} gün.`; },
      cev: [{ ad: '"Helal. Akşam toplantıda görüşürüz."', f: (s) => { d(s, 'istek', -4); dc(s, 'kaan', 'bag', 3); return 'Kaan: "Görüşürüz kanka."'; } }] },
    { id: 'e_bira', kim: 'emre', w: (s) => (s.isVar && !haftaSonu(s) ? 1 : 0), metin: ['İş çıkışı iki bira? 🍺', 'Çıkışta bir yere uğrayalım mı? Günün yorgunluğu 🍻'],
      cev: [
        { ad: '"Olur."', f: (s) => { s.kaanSoz = true; s.ikramci = 'Emre'; s.kaanMadde = 'alkol'; d(s, 'istek', 6); dc(s, 'emre', 'bag', 3); return 'Emre: "Süper, 7\'de aşağıda."'; } },
        { ad: '"Bu akşam olmaz."', f: (s) => { dc(s, 'emre', 'bag', -2); return 'Emre: "Kaçak 😄"'; } },
      ] },
    { id: 'x_grup', kim: 'x', ad: 'Grup koordinatörü', w: (s) => (s.atlas.destek >= 1 ? 0.9 : 0), metin: ['Merhaba, {prs} 19:00\'da yine bekleriz. Gelmesen de buradayız.', 'Merhaba, {prs} grubumuz var. Çay bizden; konuşmak şart değil.', 'Bu haftanın konusu "tetikleyiciler". {Prs} 19:00, her zamanki salon.', 'Merhaba, geçen hafta üç yeni kişi geldi. Sandalye çok, sen de gel.'],
      cev: [{ ad: 'Geleceğim', f: (s) => { d(s, 'istek', -3); return 'Küçük bir söz. Ama söz.'; } }] },
  ];
  const ertele = (s, olay) => (s.ertelenen = s.ertelenen || []).push({ olay, gun: s.gun + 1 });
  const mesajTpl = (id) => MESAJLAR.find((m) => m.id === id);
  const mesajMetni = (s, m) => { const t = typeof m.metin === 'function' ? m.metin(s) : m.metin; return Array.isArray(t) ? degis(s, m.id, t) : t; };
  function mesajUret(s, sans) {
    if (s.sessizGun === s.gun) return null;
    if (rnd(s) >= sans) return null;
    if (s.gelen.filter((m) => m.cevap == null).length >= 2) return null;
    const aday = []; let top = 0;
    for (const m of MESAJLAR) {
      if (s.mesajBugun.includes(m.id)) continue;
      if (s.mesajSon[m.id] && s.gun - s.mesajSon[m.id] < 2) continue;
      if ((m.kim === 'kaan' && s.kaanOldu) || (m.kim === 'partner' && s.partnerGitti) || ((m.kim === 'is' || m.kim === 'emre') && !s.isVar)) continue;
      const w = m.w(s); if (w > 0) { aday.push([m, w]); top += w; }
    }
    if (!top) return null;
    let x = rnd(s) * top;
    for (const [m, w] of aday) {
      x -= w;
      if (x <= 0) {
        const msg = { no: ++s.mesajNo, mid: m.id, kim: m.kim, ad: m.kim === 'x' ? (m.adF ? m.adF(s) : m.ad || 'Bilinmeyen numara') : s.kisiler[m.kim].ad, metin: coz(s, mesajMetni(s, m), m.kim === 'kaan' ? s.kaanMadde || s.madde : s.madde), gun: s.gun, saat: s.saat, cevap: null };
        s.gelen.push(msg); s.mesajBugun.push(m.id); s.mesajSon[m.id] = s.gun;
        if (s.gelen.length > 40) s.gelen.shift();
        return msg;
      }
    }
    return null;
  }
  const cevAd = (s, c) => (typeof c.ad === 'function' ? c.ad(s) : c.ad);
  function mesajSecenek(s, msg) { return mesajTpl(msg.mid).cev.map((c) => ({ ad: cevAd(s, c), kapali: c.kosul ? !c.kosul(s) : false })); }
  function mesajCevapla(s, no, i) {
    const msg = s.gelen.find((m) => m.no === no);
    if (!msg || msg.cevap != null) return null;
    const c = mesajTpl(msg.mid).cev[i];
    if (!c || (c.kosul && !c.kosul(s))) return null;
    msg.cevap = cevAd(s, c);
    if (['partner', 'aile', 'kaan', 'sponsor', 'emre'].includes(msg.kim)) s.sosyalTemas = true;
    const t = etiketli(s, msg.ad, () => c.f(s));
    msg.sonuc = t;
    log(s, t.startsWith(msg.ad) ? t : `${msg.ad}: ${t}`, 'olay');
    return t;
  }
  function cevapsizlar(s) {
    const out = [];
    for (const m of s.gelen) if (m.cevap == null) {
      const tp = mesajTpl(m.mid);
      m.cevap = false;
      if (tp.yoksay) { const t = tp.yoksay(s); m.sonuc = t; out.push(t); log(s, t, 'kotu'); }
    }
    return out;
  }

  /* ---------- Hayat hedefleri ---------- */
  const HAYAT = [
    { id: 'deniz', ad: 'Deniz\'le bir gelecek', ac: 'Ay sonunda Deniz hâlâ yanında olsun; aranız sağlam (bağ 75+) ve ona söylediğin yalanlar ikiyi geçmesin.', ilerleme: (s) => (s.partnerGitti ? 'Deniz gitti' : `bağ ${r1(s.kisiler.partner.bag)}/75 · yalan ${s.kisiler.partner.yalan}/2`), ok: (s) => !s.partnerGitti && s.kisiler.partner.bag >= 75 && s.kisiler.partner.yalan <= 2 },
    { id: 'terfi', ad: 'Terfi', ac: 'Selin Hanım\'ın büyük projesini kabul et; ay sonunda performansın 80+ olsun ve hiç ihtar almamış ol.', ilerleme: (s) => `proje ${s.terfiKabul ? '✓' : '—'} · performans ${r1(s.perf)}/80 · ihtar ${s.ihtar}`, ok: (s) => s.isVar && s.terfiKabul && s.perf >= 80 && s.ihtar === 0 },
    { id: 'birikim', ad: 'Annenin ameliyatı', ac: 'Annenin diz ameliyatının özel hastane farkı için ay sonuna kadar, borçların düşüldükten sonra 45.000₺ biriktir.', ilerleme: (s) => `${TL(s.para - s.borc.kaan - s.borc.satici)} / 45.000₺`, ok: (s) => s.para - s.borc.kaan - s.borc.satici >= 4500 },
    { id: 'kaan', ad: 'Kaan\'ı kurtarmak', ac: 'Kaan\'ı gruba getir. Onu ikna edebilmek için önce senin temiz kalman gerek (iki davet, 5+ temiz gece).', ilerleme: (s) => (s.kaanOldu ? 'Kaan\'ı kaybettin' : s.kaanAyik ? 'Kaan grupta ✓' : `davet ${s.kaanDavetSay}/2 · temiz ${s.seri}/5`), ok: (s) => s.kaanAyik && !s.kaanOldu },
    { id: 'sahne', ad: 'Yeniden sahne', ac: 'Gitarını satma; en az 6 kez çalış ve bir cumartesi meyhanedeki açık mikrofona ayık çık.', ilerleme: (s) => (s.sahneBasari ? 'Sahneye çıktın ✓' : !s.esyalar.includes('gitar') ? 'Gitar satıldı' : `pratik ${s.gitarPratik}/6`), ok: (s) => s.sahneBasari },
    { id: 'temiz', ad: 'Bir ay temiz', ac: 'Ayın sonunu en az 21 gece üst üste temiz bitir.', ilerleme: (s) => `${s.seri}/21 gece`, ok: (s) => s.seri >= 21 },
  ];
  const hayat = (s) => HAYAT.find((h) => h.id === s.hedefHayat);

  /* ---------- Görevler ---------- */
  const GOREV = {
    anne_dogum: { ad: 'Annenin doğum günü', ac: 'O güne kadar kafeden hediye al; o gün annenle konuş.', kim: 'aile', yer: 'ev' },
    deniz_sergi: { ad: 'Deniz\'in karma sergisi', ac: 'O gün Deniz\'le vakit geçir ve önceki gece temiz kal.', kim: 'partner', yer: 'ev' },
    emre_sunum: { ad: 'Emre\'yle sunum', ac: 'O gün ofiste çalış ve tempoda iyi ol (×1.0 ya da üstü).', kim: 'emre', yer: 'is' },
    kaan_borc: { ad: 'Kaan\'a borç', ac: 'Kaan\'a olan 6.000₺\'yi öde: telefonda Banka\'dan ya da meyhanede elden.', kim: 'kaan', yer: 'sosyal' },
    cemo_kurye: { ad: 'Cemo\'nun paketi', ac: 'Arka sokakta paketi bırak: 15.000₺ ve hesabın sıfırlanır. Yakalanırsan TCK 188: uzun yıllar hapis.', kim: 'satici', yer: 'riskli' },
    pazar_yemek: { ad: 'Annene pazar yemeği', ac: 'Söz verdin: pazar günü evden "Annenle konuş" ile annene uğra.', kim: 'aile', yer: 'ev' },
    hekim_kontrol: { ad: 'Kontrol randevusu', ac: 'Aile hekimine kontrole git.', kim: null, yer: 'destek' },
    sponsor_toplanti: { ad: 'Hasan abinin ödevi', ac: 'Bu hafta 3 grup toplantısına git.', kim: 'sponsor', yer: 'destek' },
    sahne_cumartesi: { ad: 'Açık mikrofon', ac: 'Cumartesi meyhanede açık mikrofona ayık çık.', kim: null, yer: 'sosyal' },
  };
  const gorevAktif = (s, id) => s.gorevler.find((g) => g.id === id && g.durum === 'aktif');
  function gorevEkle(s, id, gun, veri) {
    if (gorevAktif(s, id) || s.gorevler.filter((g) => g.durum === 'aktif').length >= 3) return null;
    const g = { id, bas: s.gun, gun, durum: 'aktif', veri: veri || {} };
    s.gorevler.push(g);
    log(s, `Yeni görev: ${GOREV[id].ad} (${gun}. gün)`, 'rutbe');
    return g;
  }
  function gorevBitir(s, g, ok, metin) { g.durum = ok ? 'tamam' : 'kacti'; log(s, `${ok ? 'Görev tamam' : 'Görev kaçtı'}: ${GOREV[g.id].ad}. ${metin || ''}`, ok ? 'iyi' : 'kotu'); return metin; }
  function gorevEylem(s, id, m) {
    let ek = '';
    const an = gorevAktif(s, 'anne_dogum');
    if (an && id === 'aileara' && s.gun === an.gun) { if (an.veri.hediye) { dc(s, 'aile', 'bag', 15); d(s, 'mood', 6); ek = gorevBitir(s, an, true, 'Annen hediyeyi açınca sesi titredi: "Hatırladın mı oğlum?"'); } else { dc(s, 'aile', 'bag', 3); ek = gorevBitir(s, an, false, 'Aradın ama eli boş. "Olsun oğlum, sesini duydum ya."'); } }
    const py = gorevAktif(s, 'pazar_yemek');
    if (py && id === 'aileara' && s.gun === py.gun) { dc(s, 'aile', 'bag', 6); d(s, 'mood', 5); d(s, 'saglik', 2); s.sosyalTemas = true; if (!s.bugun.includes('yemek')) s.bugun.push('yemek'); ek += (ek ? ' ' : '') + gorevBitir(s, py, true, 'Sofra doluydu. Tabağın iki kez doldu; kimse bir şey sormadı.'); }
    const ds = gorevAktif(s, 'deniz_sergi');
    if (ds && id === 'partner' && s.gun === ds.gun) { if (!s.dunKullandi && !s.gunKullanim) { dc(s, 'partner', 'bag', 12); d(s, 'mood', 6); ek = gorevBitir(s, ds, true, 'Sergide Deniz seni herkese tanıttı. Gözleri parlıyordu.'); } else { dc(s, 'partner', 'suphe', 18); dc(s, 'partner', 'bag', -6); ek = gorevBitir(s, ds, false, 'Sergide gözlerin kaçtı. Deniz fark etti; dönüşte tek kelime konuşmadı.'); } }
    const es = gorevAktif(s, 'emre_sunum');
    if (es && (id === 'calis' || id === 'mesai') && s.gun === es.gun) { if (m >= 1) { d(s, 'perf', 8); s.hakedis += 400; dc(s, 'emre', 'bag', 6); ek = gorevBitir(s, es, true, 'Sunum tıkır tıkır gitti; Selin Hanım ilk kez gülümsedi. Prim +4.000₺.'); } else { d(s, 'perf', -6); dc(s, 'emre', 'bag', -6); ek = gorevBitir(s, es, false, 'Sunumda takıldın. Emre toparlamaya çalıştı, olmadı.'); } }
    const hk = gorevAktif(s, 'hekim_kontrol');
    if (hk && id === 'hekim') { d(s, 'saglik', 6); ek = gorevBitir(s, hk, true, 'Kontrol yapıldı; doktor değerleri not etti.'); }
    const sp = gorevAktif(s, 'sponsor_toplanti');
    if (sp && id === 'grup') { sp.veri.say = (sp.veri.say || 0) + 1; if (sp.veri.say >= 3) { s.kalici.istekTick -= 1; dc(s, 'sponsor', 'bag', 8); ek = gorevBitir(s, sp, true, 'Hasan abi: "Üç toplantı. Bak, yapabiliyorsun." (istek artışı kalıcı −1)'); } }
    return ek;
  }
  function gorevGece(s, satirlar) {
    for (const g of s.gorevler) {
      if (g.durum !== 'aktif') continue;
      if (g.id === 'kaan_borc' && s.borc.kaan <= 0) { gorevBitir(s, g, true, 'Kaan\'a borcun kalmadı.'); continue; }
      if (s.gun < g.gun) continue;
      const P = { anne_dogum: () => { dc(s, 'aile', 'bag', -12); d(s, 'mood', -5); return 'Annenin doğum gününü unuttun. Gece kısa bir mesaj: "Önemli değil."'; },
        pazar_yemek: () => { dc(s, 'aile', 'bag', -6); d(s, 'mood', -2); return 'Annen iki tabak koymuş. Biri soğudu.'; },
        deniz_sergi: () => { dc(s, 'partner', 'bag', -10); return 'Karma serginin açılışına gitmedin. Masada bir davetiye, buruşmuş.'; },
        emre_sunum: () => { d(s, 'perf', -6); dc(s, 'emre', 'bag', -6); return 'Sunuma girmedin; Emre tek başına kaldı.'; },
        kaan_borc: () => { dc(s, 'kaan', 'bag', -8); return 'Kaan\'a borcunu ödemedin. "Sen de mi?"'; },
        cemo_kurye: () => { s.borc.satici += 500; if (!s.borcGun.satici) s.borcGun.satici = s.gun; return 'Cemo\'nun paketini bırakmadın. "Söz verdin, bozdun. Hesabına beş bin ekledim."'; },
        hekim_kontrol: () => 'Kontrol randevusunu kaçırdın.',
        sponsor_toplanti: () => { dc(s, 'sponsor', 'bag', -5); return 'Hasan abinin ödevini yapmadın. "Sandalyen boş kaldı. Ben yine oradayım."'; },
        sahne_cumartesi: () => 'Açık mikrofon geçti gitti.', kom_horoz: () => komKacti(s, 'horoz'), kom_sofra: () => komKacti(s, 'sofra') };
      // günü belli olanlar o gece kapanır; borç, paket ve kontrol bir gün daha bekler
      if (s.gun > g.gun || !['kaan_borc', 'cemo_kurye', 'hekim_kontrol'].includes(g.id)) satirlar.push(gorevBitir(s, g, false, P[g.id]()));
    }
    // yeni görevler
    const say = s.gorevler.filter((g) => g.durum === 'aktif').length;
    const var_ = (id) => s.gorevler.some((g) => g.id === id);
    if (s.borc.kaan > 0 && !gorevAktif(s, 'kaan_borc') && !s.kaanOldu) gorevEkle(s, 'kaan_borc', s.gun + 6);
    if (say < 3 && rnd(s) < 0.45) {
      const ad = [];
      if (!var_('anne_dogum') && s.gun >= 3 && s.gun <= 22) ad.push(['anne_dogum', 4, `Annen: "${GUNLER[(s.gun + 3) % 7]} doğum günüm, unutma ha!"`]);
      if (!var_('deniz_sergi') && !s.partnerGitti && s.gun >= 4 && s.gun <= 24) ad.push(['deniz_sergi', 3, 'Deniz: "Karma sergiye iki resmim girdi! İlk kez duvarda asılı duracaklar. Gelirsin değil mi?"']);
      if (!var_('emre_sunum') && s.isVar && s.gun >= 3 && s.gun <= 26) { const gg = s.gun + 1 + (dow({ gun: s.gun + 1 }) >= 5 ? 7 - dow({ gun: s.gun + 1 }) : 0); ad.push(['emre_sunum', gg - s.gun, 'Emre: "Abi müşteri sunumu bize kaldı, beraber girelim."']); }
      if (s.sponsor && !gorevAktif(s, 'sponsor_toplanti') && dow(s) === 6) ad.push(['sponsor_toplanti', 7, 'Hasan abi: "Bu hafta üç toplantı. Ödevin bu."']);
      if (ad.length) { const [id, k, soz] = sec(s, ad); if (gorevEkle(s, id, id === 'emre_sunum' ? s.gun + k : s.gun + k)) satirlar.push(`Yeni görev · ${GOREV[id].ad}: ${soz}`); }
    }
    if (s.hedefHayat === 'sahne' && s.gitarPratik >= 6 && !s.sahneBasari && dow(s) === 4 && !gorevAktif(s, 'sahne_cumartesi')) { if (gorevEkle(s, 'sahne_cumartesi', s.gun + 1)) satirlar.push('Yeni görev · Açık mikrofon: Meyhanenin kapısında afiş: "Cumartesi açık mikrofon."'); }
  }

  /* ---------- Yeni oyun ---------- */
  function yeniOyun(tohum, madde, hedefHayat, ops) {
    const s = {
      madde: IC.MADDELER[madde] ? madde : 'alkol', sesQ: 0,
      bag: {}, tolM: {}, yanStok: {}, sonKul: {},
      kumul: {}, durumlar: {}, acGun: 0, yemekSeri: 0, uykusuzGece: 0, dusukMoodGun: 0, terapiSay: 0, halt: null, haltSay: 0, gunOfke: false, sosyalTemas: false, gunKullanim: false, sabahKullandi: false, sabahKul: 0, sonHekim: -99,
      hakedis: 0, borc: { kaan: 0, satici: 0 }, borcGun: {}, esyalar: ['saat', 'gitar', 'laptop', 'bilezik'], satilanlar: [], bilezikSatildi: 0,
      hedefHayat: hedefHayat || null, gorevler: [], gitarPratik: 0, sahneBasari: false, terfiKabul: false,
      sponsor: false, ihtar: 0, ds: null, dava: false, partnerGitti: false, ultimatomGun: 0, ultimatomVerildi: false, kaanAyik: false, kaanOldu: false, kaanDavetSay: 0, tarihce: [], kalpAcil: false, anaAra: 0, dunMaddeler: [], gecelerMadde: [], degisimler: [], karisimSay: 0, kaanMadde: null, detoks: 0, sonAmatem: -99,
      v: 2, rng: (tohum == null ? Date.now() : tohum) >>> 0, gun: 1, faz: 'sabah',
      para: 1200, saglik: 62, istek: 40, mood: 46, tolerans: 35, perf: 70, stok: 0,
      enerji: 0, enerjiMax: 0, seri: 0, geceler: [], kayma: 0, sonKayma: 0, kaymaOncesiSeri: 0,
      isVar: true, hangover: false, yoksunluk: 0, dunKullandi: true, kira: 600,
      kisiler: kisilerYeni(), kom: komYeni(), ses: sesYeni(), bugunBahane: null, bugun: [], isGitti: false,
      hedef: null, haftaDiren: 0, haftaDestek: 0, haftaPartner: 0, haftaMaxSuphe: 0,
      kalici: { istekTick: 0, gelir: 0, enerji: 0 },
      atlas: { ev: 0, is: 0, sosyal: 0, destek: 0, riskli: 0, park: 0 },
      rutbe: 'aliskanlik', gorulenRutbe: ['aliskanlik'], islevselGun: 0,
      log: [], olaySon: {}, olayTek: {}, bekleyen: [], bitti: null, ozet: {},
      itiraflar: 0, ifsalar: 0, toplamKul: 0, toplamDiren: 0, sabahNot: [], sesSabah: '',
      kaanHastane: false, terfi: false, kiraZam: false,
      gelen: [], mesajNo: 0, mesajBugun: [], mesajSon: {}, saat: 8, hava: 'acik', kaanSoz: false, ikramci: null, raporBekliyor: false, kaanOzur: false,
    };
    s.ilkMadde = s.madde;
    s.bag[s.madde] = 62;
    if (s.madde !== 'alkol') { s.bag.alkol = 12; s.tolM.alkol = 15; }
    s.dunMaddeler = [s.madde]; s.sonKul[s.madde] = 0;
    karakterKur(s, ops);
    hedefSec(s);
    sabah(s);
    return s;
  }

  /* ---------- Fazlar ---------- */
  function sabah(s) {
    rpgHazirla(s);
    s.ozet = {};
    s.bugun = []; s.isGitti = false; s.sabahNot = []; s.saat = 8; s.mesajBugun = []; s.kaanSoz = false; s.ikramci = null;
    s.gunOfke = false; s.sosyalTemas = false; s.gunKullanim = false; s.sabahKullandi = false;
    const hv = rnd(s); s.hava = hv < 0.55 ? 'acik' : hv < 0.75 ? 'bulut' : hv < 0.81 ? 'kar' : hv < 0.92 ? 'yagmur' : 'sis';
    if (s.hava === 'yagmur') { d(s, 'mood', -2); s.sabahNot.push(degis(s, 'yagmur', ['Yağmur yağıyor. Şehir gri.', 'Yağmur gece başlamış, durmaya niyeti yok.', 'Yağmur camı tıkırdatıyor. Dışarısı ıslak ve suratsız.'])); }
    if (s.hava === 'kar') { d(s, 'mood', 1); s.sabahNot.push(degis(s, 'kar', ['Kar yağmış. Şehir bir süreliğine sustu.', 'Balkon demirinde iki parmak kar. Kedi izleri merdivene kadar inmiş.'])); }
    if (s.hava === 'sis') s.sabahNot.push(degis(s, 'sis', ['Sis var. Her şey biraz uzak.', 'Sis çökmüş. Karşı apartman yok olmuş.']));
    komSabah(s);
    const m = modlar(s);
    if (s.detoks > 0) s.detoks--;
    // Kaan bugün ne kullanıyor (o da çoklu kullanıcı)
    { const r = rnd(s), diger = ['esrar', 'bonzai', 'kokain', 'buz', 'ekstazi', 'ketamin'].filter((x) => x !== s.madde); s.kaanMadde = s.kaanAyik || s.kaanOldu ? null : r < 0.55 && !DAVRANIS(s.madde) ? s.madde : r < 0.8 ? 'alkol' : sec(s, diger); }
    s.sozGecesi = s.sozVar === s.gun && !!s.kaanMadde; s.sozVar = null;
    if (s.sozGecesi) { s.kaanSoz = true; s.sabahNot.push('Bu akşam Kaan\'a sözün var: eski ekip, eski masa.'); }
    // yoksunluk: maddenin kendi takvimi (yoks), ana maddeden uzak kalınan geceler ve bağımlılık düzeyi
    const ys = IC.MADDELER[s.madde].yoks[s.anaAra - 1] || 0;
    const anaBag = clamp((s.bag[s.madde] || 0) / 60, 0.3, 1.4);
    const ikame = s.dunMaddeler.length > 0 && !s.dunMaddeler.includes(s.madde);
    const ikameF = ikame ? (s.dunMaddeler.some((x) => IC.ayniAile(x, s.madde)) ? 0.55 : 0.8) : 1;
    s.yoksunluk = ys * (0.5 + s.tolerans / 100) * mp(s).yok * anaBag * ikameF * (s.detoks > 0 ? 0.35 : 1);
    if (s.yoksunluk > 0) {
      d(s, 'saglik', -r1(4 * s.yoksunluk)); d(s, 'mood', -r1(9 * s.yoksunluk)); d(s, 'istek', r1(12 * s.yoksunluk));
      const ysg = mdil(s).ysg, gi = Math.min(s.anaAra, ysg.length) - 1;
      s.sabahNot.push((s.detoks > 0 ? '[[Detoks]] sayesinde hafif geçiyor. ' : '') + `Yoksunluk · ${s.anaAra}. gün: ${ysg[Math.max(0, gi)]}` + (ikame ? ` (${madAd(s.dunMaddeler[0])} biraz bastırdı, ama yetmedi)` : ''));
    }
    // ikincil bağımlılıkların yoksunluğu
    for (const [m, b] of Object.entries(s.bag)) {
      if (m === s.madde || b < 40 || s.dunMaddeler.includes(m)) continue;
      const ara = s.gun - 1 - (s.sonKul[m] || -99);
      if (ara >= 1 && ara <= 3) { d(s, 'istek', 4); d(s, 'mood', -3); s.sabahNot.push(coz(s, `İkinci derdin de konuşuyor: ${madAd(m)} yoksunluğu. {yoksun}`, m)); }
    }
    // dün gece kullanılan maddelerin sabah etkileri
    s.hizli = false; let enerjiEk = 0;
    const dun = s.dunMaddeler;
    if (dun.includes('esrar') && rnd(s) < 0.3) { enerjiEk -= 1; s.sabahNot.push('[[Uyuşukluk]]: yataktan kalkmak bir saat sürdü. (enerji −1)'); }
    if (dun.includes('kokain')) { d(s, 'mood', -7); s.sabahNot.push('Kokainin ertesi günü: dün geceki güç yok, burnun sızlıyor, her ses tırmalıyor. (mood −7)'); }
    yeniSabahEtkileri(s, dun, (v) => (enerjiEk += v));
    if (dun.includes('buz')) { enerjiEk += 1; d(s, 'saglik', -3); s.sabahNot.push('Metamfetamin: uyumadın ama ayaktasın. (enerji +1, sağlık −3)'); if (rnd(s) < 0.25) { d(s, 'mood', -6); s.sabahNot.push('Paranoya: herkes biliyormuş gibi bakıyor. Perdeleri kapattın.'); } }
    // alkol yoksunluğunda nöbet riski (uzun süreli ağır içicilikte)
    const alkAra = s.gun - 1 - (s.sonKul.alkol == null ? -99 : s.sonKul.alkol);
    if ((s.bag.alkol || 0) >= 55 && tolM(s, 'alkol') >= 55 && !dun.includes('alkol') && alkAra >= 1 && alkAra <= 3 && s.detoks <= 0 && rnd(s) < 0.1 + (tolM(s, 'alkol') - 55) / 150) s.bekleyen.push({ olay: 'alkol_nobet' });
    for (const bm of ['xanax', 'lirika']) { const ba = s.gun - 1 - (s.sonKul[bm] == null ? -99 : s.sonKul[bm]); if ((s.bag[bm] || 0) >= 55 && tolM(s, bm) >= 50 && !dun.includes(bm) && ba >= 1 && ba <= 3 && s.detoks <= 0 && rnd(s) < 0.08 + (tolM(s, bm) - 50) / 160) { s.bekleyen.push({ olay: 'benzo_nobet', m: bm }); break; } }
    { const nr = nobetRiski(s); if (nr && dun.includes(nr) && !(s.nobetUyari && s.gun - s.nobetUyari < 8)) { s.nobetUyari = s.gun; s.sabahNot.push(`Bedenin ${ek(madAd(nr), 'a')} alışmış. Birden kesersen nöbet geçirebilirsin; AMATEM'e başvurup öyle bırakırsan bu risk kontrol altında olur.`); } }
    // istek artışı
    const ikincil = Object.entries(s.bag).reduce((a, [k, v]) => a + (k !== s.madde ? Math.max(0, v - 30) / 12 : 0), 0);
    const tick = Math.max(4, r1(8 + s.tolerans / 16 - Math.min(s.seri, 20) * 0.1 + m.istekTick + mp(s).tick + ikincil));
    d(s, 'istek', tick);
    if (s.seri >= 8 && s.seri <= 22 && rnd(s) < 0.15) { d(s, 'istek', 15); d(s, 'mood', -8); s.sabahNot.push('İkinci dalga: sebepsiz bir huzursuzluk, eski açlık geri döndü. (istek +15)'); }
    if (rnd(s) < 0.32) { const tt = sec(s, TETIK.filter((x) => !x[1] || x[1](s)))[0]; const v = 7 + Math.floor(rnd(s) * 7); d(s, 'istek', v); s.sabahNot.push(`${tt} (istek +${v})`); }
    // mood (sıfırdan değil, taşınarak)
    const bagOrt = (s.kisiler.partner.bag + s.kisiler.aile.bag) / 2;
    if (s.durumlar.dis) { d(s, 'mood', -1); if (!s.kisiler.partner.biliyor && !s.partnerGitti) dc(s, 'partner', 'suphe', 1); }
    const hedefMood = (s.durumlar.depresyon ? 54 : 62) - s.istek * 0.35 + (s.saglik - 50) * 0.3 + (bagOrt - 50) * 0.2 + (s.para < 0 ? -10 : 0);
    s.mood = clamp(r1(s.mood * 0.55 + hedefMood * 0.45), 0, 100);
    // enerji
    let e = 3 + (s.mood >= 55 ? 1 : 0) + (s.saglik >= 65 ? 1 : 0);
    if (s.yoksunluk >= 0.6) e -= 1;
    if (s.hangover) {
      const ag = s.dunMaddeler.find((x) => x !== 'buz') || s.dunMaddeler[0];
      if (s.dunMaddeler.length > 1 || ag !== 'buz') { e -= 1; s.sabahNot.push(coz(s, '{hang}', ag) + (s.dunMaddeler.length > 1 ? ' Karışımın ertesi günü her zamankinden ağır.' : '')); }
    }
    e += enerjiEk;
    if (s.mood < 25) e -= 1;
    if (s.durumlar.uyku && rnd(s) < 0.35) { e -= 1; s.sabahNot.push('Uyku bozukluğu: gece yine tavana baktın. (enerji −1)'); }
    const sans = m.enerjiSans;
    if (sans > 0 && rnd(s) < sans) e += 1;
    if (sans < 0 && rnd(s) < -sans) e -= 1;
    s.enerji = s.enerjiMax = clamp(e, 2, 5);
    if (!s.isVar && dow(s) === 0) s.sabahNot.push(s.isCikis ? 'Pazartesi. Alarm çalmadı; gidecek bir ofis yok.' : s.kuryeci ? 'Pazartesi. Sipariş yağacak bir gün.' : s.muzisyen ? 'Pazartesi. Meyhane bugün boş; gitar da dinleniyor, sen de.' : s.gecmis === 'mahalle' ? 'Pazartesi. Sanayide kepenkler erken açılır, erken giden iş bulur.' : 'Pazartesi. Herkes işe gidiyor; sen ilanlara bakıyorsun.');
    if (s.ds && !s.dava) s.sabahNot.push('[[Denetimli serbestlik]] sürüyor: test her an gelebilir.');
    if (dow(s) === 5 && (s.gun < 8 || s.isVar)) s.sabahNot.push(s.gun < 8 ? `Hafta sonu: ${s.isVar ? 'ofis, ' : ''}poliklinik ve aile hekimi kapalı.` : 'Cumartesi. Ofis kapalı.');
    // Ses
    // sınav gecesi: 7., 14. ve 21. temiz gecenin sabahı haber verilir; gün hazırlık günüdür
    s.sinav = null;
    { const n = s.seri + 1; if (SINAV[n] && !(s.sinavlar || []).some((x) => x.n === n && s.gun - x.gun < 6)) { s.sinav = { n }; s.sabahNot.push(`Sınav gecesi: bu akşam ${n}. temiz gecen olacak ve Ses en güçlü kozuyla gelecek. Gün içinde hazırlan: grup ya da terapi bu gecenin bahanesine cevap öğretir; karnını doyur, yalnız kalma.`); } }
    const tur = s.sonKayma === s.gun && s.kaymaOncesiSeri >= 3 ? 'kayma' : s.yoksunluk > 0.15 ? 'yoksun' : s.seri >= 3 ? 'temiz' : 'kullanici';
    s.sesSabah = sec(s, SABAH_SES[tur]);
    niyetHazirla(s);
    s.faz = 'sabah';
    // sabah olayları (gece biriktirildi) bekleyen'de kalır
  }
  // Birden kesmenin nöbet riski taşıdığı madde (uzun süreli, ağır kullanım; tıbbi destek yoksa)
  function nobetRiski(s) {
    if (s.detoks > 0) return null;
    if ((s.bag.alkol || 0) >= 55 && tolM(s, 'alkol') >= 55) return 'alkol';
    return ['xanax', 'lirika'].find((m) => (s.bag[m] || 0) >= 55 && tolM(s, m) >= 50) || null;
  }
  function sabahSecenek(s) {
    if (s.faz !== 'sabah' || s.sabahKullandi || s.yoksunluk < 0.55 || (s.bag[s.madde] || 0) < 45) return null;
    const kay = s.stok > 0 ? 'stok' : 'satin';
    return { madde: s.madde, ad: madAd(s.madde), kaynak: kay, fiyat: kay === 'satin' ? geceFiyat(s, 'k') : 0 };
  }
  function sabahKullan(s) {
    const o = sabahSecenek(s); if (!o) return null;
    const t = [];
    if (s.seri >= 3) { s.kayma++; s.sonKayma = s.gun; s.kaymaOncesiSeri = s.seri; }
    s.seri = 0; s.sabahKul++; s.sabahKullandi = true; s.gunKullanim = true;
    if (o.kaynak === 'stok') d(s, 'stok', -1);
    else if (!yasal(s.madde) && s.para < o.fiyat) { s.borc.satici += r1(o.fiyat * 1.3); if (!s.borcGun.satici) s.borcGun.satici = s.gun; t.push(yerine(s, 'Cemo\'dan [[veresiye]].')); }
    else d(s, 'para', -o.fiyat);
    d(s, 'istek', -14); d(s, 'saglik', r1(4 * s.yoksunluk)); d(s, 'mood', 4);
    s.enerji = Math.min(5, s.enerji + 1); s.enerjiMax = Math.min(5, s.enerjiMax + 1);
    bagEkle(s, s.madde, 4 * IC.MADDELER[s.madde].bagim); d(s, 'tolerans', 1.4); s.kumul[s.madde] = (s.kumul[s.madde] || 0) + 0.5;
    s.sonKul[s.madde] = s.gun; s.anaAra = 0; s.yoksunluk = 0;
    if (s.madde === 'kokain') s.hizli = true; // etki o anda: hızlısın, bedeli akşama
    if (s.isVar && !haftaSonu(s) && !s.kisiler.is.biliyor) dc(s, 'is', 'suphe', 6);
    if (!s.partnerGitti && !s.kisiler.partner.biliyor) dc(s, 'partner', 'suphe', r1(4 * MP(s.madde).gor));
    t.unshift(mdil(s).sabahK);
    t.push(mdil(s).sabahUyari ? mdil(s).sabahUyari : s.madde === 'bahis' ? 'Güne kuponla başlamak, kumar bağımlılığının en net işaretlerinden biri.' : 'Güne kullanarak başlamak, bağımlılığın en net işaretlerinden biri.');
    const metin = t.join(' ');
    log(s, metin, 'kotu');
    return metin;
  }
  function gunBasla(s) { if (s.faz !== 'sabah') return null; s.faz = 'gun'; return mesajUret(s, 0.6); }

  function aksamBasla(s) {
    if (s.faz !== 'gun') return null;
    s.faz = 'aksam'; s.saat = 20; s.sesQ = 0; s.sesTur = 0;
    s.cevapsizNot = cevapsizlar(s);
    s.halt = haltHesapla(s);
    s.haltSay = Object.values(s.halt).filter(Boolean).length;
    if (s.haltSay) d(s, 'istek', (s.niyet === 'plan' || perk(s, 'kendiniGozle') ? 1 : 2) * s.haltSay);
    if (s.niyet === 'sessiz') d(s, 'istek', -4);
    if (s.niyet === 'kart') d(s, 'istek', -5);
    if (s.paraKilit >= s.gun) d(s, 'istek', -4);
    if (s.kovala) d(s, 'istek', 4 * Math.min(3, s.kovala));
    if (s.halt.ac) { s.acGun++; s.yemekSeri = 0; } else { s.acGun = 0; s.yemekSeri++; }
    // bahane seç (ağırlık × güç)
    let top = 0; const ag = [];
    for (const b of BAHANELER) { if (!s.ses[b.id]) s.ses[b.id] = { guc: 10, cevap: false, yenik: 0, galip: 0 }; const w = b.w(s) * (s.ses[b.id].guc / 10); ag.push([b.id, w]); top += w; }
    let x = rnd(s) * top, id = ag[0][0];
    for (const [k, w] of ag) { x -= w; if (x <= 0) { id = k; break; } }
    // hafta sonu akşamı: şehir dışarıda
    s.aksamTetik = null;
    if ([4, 5].includes(dow(s)) && s.seri >= 2) { const v = 5 + Math.min(6, Math.round((s.bag[s.madde] || 0) / 12)); d(s, 'istek', v); s.aksamTetik = { ad: dow(s) === 4 ? 'Cuma akşamı' : 'Cumartesi gecesi', v }; }
    // sınav gecesi: bahane sabit, istek en az tabana çıkar
    if (s.sinav && SINAV[s.sinav.n] && s.seri + 1 === s.sinav.n) {
      const X = SINAV[s.sinav.n]; id = X.bahane;
      const once = s.istek; s.istek = clamp(Math.max(s.istek + 10, X.taban - Math.min(8, 2 * (att(s, 'irade') - 3))), 5, 100); s.ozet.istek = (s.ozet.istek || 0) + (s.istek - once);
      s.sinav.ek = s.istek - once; s.sinav.aktif = true;
    } else if (s.sinav) s.sinav = null;
    s.bugunBahane = id;
    const g = s.ses[id];
    const ek = r1(g.guc / 3);
    d(s, 'istek', ek);
    s.aksamIstek = s.istek;
    return { id, soz: s.sinav && s.sinav.aktif ? SINAV[s.sinav.n].soz : bahane(id, s).soz, cevap: g.cevap ? bahane(id, s).cevap : null, ek };
  }

  function kullanTek(s, M, agir, mod, satirlar, liste) {
    const P = MP(M), tl = tolM(s, M);
    const kay = liste.find((x) => x.id === M);
    if (kay && kay.kaynak === 'kaan') satirlar.push(`${s.ikramci || 'Kaan'} ikram etti: ${madAd(M)}.`);
    else if (stokVar(s, M) > 0) { stokDus(s, M); satirlar.push(M === 'porno' ? 'Üyeliğin zaten açıktı. Şifreyi bile sormadı.' : coz(s, 'Sakladığın {mal} vardı.', M)); }
    else {
      const f = geceFiyat(s, agir ? 'u' : 'k', M);
      if (!yasal(M) && s.para < f) { const b = r1(f * 1.3); s.borc.satici += b; if (!s.borcGun.satici) s.borcGun.satici = s.gun; satirlar.push(`Paran yetmedi; ${s.kisiler.satici.ad} [[veresiye]] verdi. Borç: ${TL(s.borc.satici)}. "${gunJeton(s, 'CumaK')} kadar."`); }
      else { etiketli(s, M === 'bahis' ? 'Bahis sitesi' : M === 'porno' ? 'Dijital hizmet' : 'ATM, nakit çekim', () => d(s, 'para', -f)); satirlar.push(coz(s, `{gece}. −${TL(f)}`, M)); }
    }
    s.kumul[M] = (s.kumul[M] || 0) + (agir ? 1 : 0.5);
    ozelKullanim(s, M, agir, satirlar);
    // ara verdikten sonra: tolerans düştü, eski miktar fazla gelir
    const ara = s.sonKul[M] == null ? 99 : s.gun - s.sonKul[M];
    if (P.asiriDoz > 0 && M !== 'bonzai' && ara >= 5 && (s.bag[M] || 0) >= 30 && rnd(s) < P.asiriDoz * (agir ? 1 : 0.3) * (ara >= 11 ? 1.4 : 1)) {
      if (IC.MADDELER[M].sinif === 'uyarici') { s.acilTur = 'kalp'; s.bekleyen.push({ olay: 'karisim_acil' }); } // uyarıcılarda asıl risk kalp
      else s.bekleyen.push({ olay: 'asiri_doz', m: M, olum: olumZar(s) });
    }
    if (M === 'bonzai' && rnd(s) < (agir ? 0.09 : 0.04)) { d(s, 'saglik', -14); dc(s, 'partner', 'suphe', 12); satirlar.push('Kötü [[kafa]]: kalbin tekledi, yere yığıldın. ' + D(s, 'Deniz seni banyoda buldu.', 'Kendine geldiğinde banyonun zeminindeydin; kapıyı çalan yoktu.')); }
    let rahat = agir ? 48 * (1 - tl / 140) : 26 * (1 - tl / 170);
    if (M !== s.madde) rahat *= IC.ayniAile(M, s.madde) ? 0.7 : 0.4; // ikame: asıl isteği ancak kısmen bastırır
    tolEkle(s, M, (agir ? 3.5 : 1.4) * mod.tolerans * P.tol);
    const beden = (M === 'alkol' && s.durumlar.karaciger ? 1.25 : 1) * (s.durumlar.bobrek ? 1.15 : 1);
    d(s, 'saglik', -r1(((agir ? 4 : 1.5) + tl / (agir ? 25 : 50)) * mod.saglikHasar * P.sag * beden));
    if (IC.MADDELER[M].sinif === 'uyarici' && s.durumlar.kalp && agir && rnd(s) < 0.05) { s.acilTur = 'kalp'; s.bekleyen.push({ olay: 'karisim_acil' }); }
    d(s, 'mood', agir ? 6 : 3);
    bagEkle(s, M, (agir ? 7 : 4) * IC.MADDELER[M].bagim);
    s.sonKul[M] = s.gun;
    satirlar.push(coz(s, agir ? '{kulU}' : '{kulK}', M));
    return { rahat, gor: P.gor * (agir ? 1 : 0.5 * P.kontrolluGor) };
  }

  function aksam(s, secim, m, opt) {
    opt = opt || {};
    if (s.faz !== 'aksam') return null;
    m = clamp(m == null ? 0.8 : m, 0.55, 1.4);
    const mod = modlar(s);
    const b = s.ses[s.bugunBahane];
    const satirlar = [];
    let tur = secim; // 'd' diren, 'k' kontrollü, 'u' kullan
    if (secim === 'd') {
      const cevapBonus = b.cevap ? 6 : 0;
      // kayma riski: çok yüksek istekte, mini-oyun kötü giderse
      const p = clamp(((s.istek - 45) / 50) * (1.35 - m) * (b.cevap ? 0.5 : 1) * clamp(1 - 0.15 * (s.sesQ || 0), 0.4, 1.6) * (1 + 0.08 * (s.haltSay || 0)) * kaymaK(s), 0, 0.6);
      s.kaymaNeden = null;
      if (s.istek >= 45 && rnd(s) < p) {
        tur = 'u';
        s.kayma++; s.sonKayma = s.gun + 1; s.kaymaOncesiSeri = s.seri;
        s.kaymaNeden = { istek: Math.round(s.istek), risk: Math.round(p * 100), halt: Object.keys(s.halt || {}).filter((k) => s.halt[k]), cevap: !!b.cevap, dalga: m < 0.95, sinav: !!(s.sinav && s.sinav.aktif), bahane: s.bugunBahane };
        { const kk = (aksamMaddeleri(s).find((x) => x.id === s.madde) || {}).kaynak; satirlar.push(`Direnmeye çalıştın. ${DAVRANIS(s.madde) ? 'Saat ikide telefon yine elindeydi.' : kk === 'stok' ? 'Saat ikide çekmecenin önündeydin.' : kk === 'kaan' ? 'Gece yarısı telefon çaldı, açtın.' : 'Saat ikide kapıdan çıktın.'} Kaydın.`); }
      } else {
        const v = r1(6 * m) + cevapBonus + (perk(s, 'sadeceBugun') ? 4 : 0);
        xpVer(s, 'irade', 5);
        d(s, 'istek', -v);
        if (b.cevap) satirlar.push(`Ses: "${bahane(s.bugunBahane, s).soz}" — Sen: "${bahane(s.bugunBahane, s).cevap}"`);
        satirlar.push(`Direndin. İstek −${v}.`);
        b.guc = Math.max(4, b.guc - (b.cevap ? 5 : 1)); b.galip++;
        if (s.gunKullanim) satirlar.push('Ama sabah kullanmıştın; bu gün temiz sayılmaz.');
        else s.seri++;
        if (s.sinav && s.sinav.aktif && !s.gunKullanim) {
          const X = SINAV[s.sinav.n];
          (s.sinavlar = s.sinavlar || []).push({ n: s.sinav.n, gun: s.gun, ok: true });
          xpVer(s, 'irade', 14); d(s, 'mood', 6);
          for (const k of Object.keys(s.ses)) s.ses[k].guc = Math.max(4, s.ses[k].guc - 2);
          if (!b.cevap) b.cevap = true;
          satirlar.push(`Sınav gecesini geçtin: ${X.ad}. ${s.sinav.n} temiz gece. Ses'in bütün bahaneleri biraz zayıfladı; bu gecenin cevabını da artık biliyorsun.`);
        }
        s.toplamDiren++; s.haftaDiren++;
        if (s.sozGecesi && !s.kaanOldu) { dc(s, 'kaan', 'bag', -4); satirlar.push('Kaan iki kez aradı, açmadın. Bir sözü tutmadığına ilk kez sevindin.'); }
        d(s, 'saglik', s.seri >= 4 ? 2 : 1);
        s.dunKullandi = false; s.hangover = false;
        s.dunMaddeler = []; s.anaAra++;
        s.geceler.push('d'); s.gecelerMadde.push('');
      }
    }
    if ((tur === 'u' || tur === 'k') && s.sinav && s.sinav.aktif) (s.sinavlar = s.sinavlar || []).push({ n: s.sinav.n, gun: s.gun, ok: false });
    if (tur === 'u' || tur === 'k') {
      const agir = tur === 'u';
      if (s.seri >= 3 && secim !== 'd') { s.kayma++; s.sonKayma = s.gun + 1; s.kaymaOncesiSeri = s.seri; }
      const liste = aksamMaddeleri(s);
      const birinci = secim !== 'd' && opt.madde && liste.find((x) => x.id === opt.madde) ? opt.madde : s.madde;
      const ikinci = secim !== 'd' && opt.karisim && opt.karisim !== birinci && liste.find((x) => x.id === opt.karisim) ? opt.karisim : null;
      s._karisimVar = !!ikinci;
      const sonuc = [kullanTek(s, birinci, agir, mod, satirlar, liste)];
      if (ikinci) sonuc.push(kullanTek(s, ikinci, false, mod, satirlar, liste));
      let rahat = sonuc[0].rahat + (sonuc[1] ? sonuc[1].rahat * 0.8 : 0);
      d(s, 'istek', -Math.max(6, r1(rahat)));
      if (ikinci) {
        const E = IC.etkilesim(birinci, ikinci);
        s.karisimSay++;
        satirlar.push(`[[Karışım]] (${madAd(birinci)} + ${madAd(ikinci)}): ${E.ad}. ${E.uyari}`);
        d(s, 'saglik', r1(E.saglik * (agir ? 1.15 : 0.7) * mod.saglikHasar)); if (E.mood) d(s, 'mood', E.mood);
        const yeni = (id) => (s.bag[id] || 0) < 25 ? 1.4 : 1; // alışık olmayan maddeyle karışım daha tehlikeli
        if (E.asiriDoz && rnd(s) < E.asiriDoz * (agir ? 1 : 0.6) * Math.max(yeni(birinci), yeni(ikinci))) { s.acilTur = 'solunum'; s.bekleyen.push({ olay: 'karisim_acil', olum: olumZar(s) }); }
        if (E.kalp && rnd(s) < E.kalp * (agir ? 1.2 : 1) * (s.durumlar.kalp ? 1.6 : 1)) { s.acilTur = 'kalp'; s.bekleyen.push({ olay: 'karisim_acil' }); }
        if (E.kotuKafa && rnd(s) < E.kotuKafa) { d(s, 'saglik', -12); dc(s, 'partner', 'suphe', 10); satirlar.push('Kötü [[kafa]]: ne olduğunu hatırlamıyorsun. ' + D(s, 'Deniz seni koridorda yerde bulmuş.', 'Sabah koridorda, ayakkabılarınla uyandın.')); }
      }
      b.guc = Math.min(30, b.guc + (agir ? 4 : 3)); b.yenik++;
      s.seri = 0; s.toplamKul++;
      s.dunMaddeler = [birinci].concat(ikinci ? [ikinci] : []);
      s.anaAra = s.dunMaddeler.includes(s.madde) ? 0 : s.anaAra + 1;
      s.dunKullandi = true; s.hangover = agir || !!ikinci;
      // şüphe
      const gor = Math.max(...sonuc.map((x) => x.gor)) + (sonuc[1] ? Math.min(...sonuc.map((x) => x.gor)) * 0.5 : 0);
      for (const c of gizlenenler(s)) {
        if (c.biliyor) { if (c.id !== 'is') dc(s, c.id, 'bag', -3); continue; }
        if (c.id === 'is') continue; // işte akşamdan kalma ile artar
        dc(s, c.id, 'suphe', r1(c.gor * gor * (1 + c.yalan * 0.12) * mod.suphe));
      }
      s.geceler.push(tur); s.gecelerMadde.push(s.dunMaddeler.join('+'));
    }
    satirlar.forEach((t) => log(s, t, tur === 'd' ? 'iyi' : 'kotu'));
    s.faz = 'gece';
    return { tur, satirlar };
  }

  function gece(s) {
    if (s.faz !== 'gece') return null;
    const mod = modlar(s);
    const satirlar = [];
    // yaşam masrafı, maaş, kira, faiz
    etiketli(s, 'Market ve yol', () => d(s, 'para', -r1(45 * enf(s))));
    if (dow(s) === 4 && s.hakedis > 0) { let h = s.hakedis; if (s.haciz) { const k = r1(h * 0.25); h -= k; satirlar.push(`Maaş haczi: −${TL(k)}`); } etiketli(s, 'Maaş, haftalık pay', () => d(s, 'para', h)); satirlar.push(`Maaşının bu haftaki payı yattı: +${TL(h)}`); s.hakedis = 0; }
    gunlukEkonomi(s, satirlar);
    if (dow(s) === 6) { etiketli(s, 'Kira ve faturalar', () => d(s, 'para', -s.kira)); satirlar.push(`Kira ve faturaların bu haftaki payı: −${TL(s.kira)}`); if (s.para < 0) { const f = Math.min(-1, r1(s.para * 0.011)); etiketli(s, 'Kart faizi', () => d(s, 'para', f)); satirlar.push(`Kredi kartı faizi: ${TL(f)}`); } }
    // beden takibi
    const uyusuz = s.dunMaddeler.includes('buz') || (s.hangover && s.dunMaddeler.some((x) => x === 'kokain' || x === 'alkol' || x === 'porno')) || s.yoksunluk >= 0.6;
    s.uykusuzGece = uyusuz ? s.uykusuzGece + 1 : Math.max(0, s.uykusuzGece - 1);
    s.dusukMoodGun = s.mood < 32 ? s.dusukMoodGun + 1 : Math.max(0, s.dusukMoodGun - 1);
    amhaneSabah(s, satirlar);
    for (const [k, D] of Object.entries(IC.DURUMLAR)) {
      if (!s.durumlar[k] && D.kos(s)) { s.durumlar[k] = { gun: s.gun, bilinen: false }; satirlar.push(`Bedeninde bir şey değişti: ${D.belirti}`); }
      else if (s.durumlar[k] && D.iyi && D.iyi(s)) { satirlar.push(`${s.durumlar[k].bilinen ? D.ad : 'Bir şikâyetin'} geriledi.`); delete s.durumlar[k]; }
    }
    if (s.durumlar.kilo && s.halt && s.halt.ac) d(s, 'saglik', -2);
    // Deniz'in ültimatomu
    if (s.ultimatomGun && s.gun >= s.ultimatomGun && !s.partnerGitti) {
      s.ultimatomGun = 0;
      if (s.seri >= 4) { dc(s, 'partner', 'bag', 15); satirlar.push('Deniz\'in verdiği hafta doldu. Kaldı. "Devam."'); }
      else s.bekleyen.push({ olay: 'ayrilik' });
    }
    // işten çıkarma
    if (s.isVar && dow(s) < 5 && (s.ihtar >= 3 || (s.ihtar >= 2 && s.perf < 35))) s.bekleyen.push({ olay: 'isten_cikis' });
    // iş devamsızlığı
    if (s.raporBekliyor) { s.raporBekliyor = false; if (!s.isGitti) { d(s, 'perf', -6); dc(s, 'is', 'bag', -4); satirlar.push('Söz verdiğin rapor teslim edilmedi.'); } }
    if (s.isVar && !haftaSonu(s) && !s.isGitti) { d(s, 'perf', -7); dc(s, 'is', 'suphe', 4); satirlar.push('Bugün işe gitmedin. Performans düştü.'); }
    // şüphe sönümü (temiz gecede)
    for (const c of gizlenenler(s)) {
      if (c.biliyor) continue;
      if (!s.dunKullandi) dc(s, c.id, 'suphe', -3 + r1(c.yalan * 0.4));
      else if (c.yalan > 0) dc(s, c.id, 'suphe', r1(c.yalan * 0.5 * mod.suphe));
    }
    // bağ sönümü
    const sosyalYavas = s.atlas.sosyal >= 5 ? 0.5 : 1;
    if (!s.bugun.includes('partner')) dc(s, 'partner', 'bag', -r1(1.5 * sosyalYavas) || -1);
    if (!s.bugun.includes('aileara')) dc(s, 'aile', 'bag', rnd(s) < 0.6 * sosyalYavas ? -1 : 0);
    if (!s.bugun.includes('kaan')) dc(s, 'kaan', 'bag', s.seri >= 2 ? -2 : -1);
    if (s.isVar) dc(s, 'is', 'bag', s.perf > s.kisiler.is.bag ? 1 : -1);
    // sağlık ve tolerans genel
    if (s.dunKullandi && s.tolerans > 60) d(s, 'saglik', -1);
    if (!s.hangover && !(s.durumlar.kilo && s.halt && s.halt.ac) && !s.durumlar.akciger) d(s, 'saglik', 1);
    { const tv = saglikTavan(s); if (s.saglik > tv) { d(s, 'saglik', -Math.min(2, s.saglik - tv)); if (!s.tavanNot || s.gun - s.tavanNot >= 6) { s.tavanNot = s.gun; satirlar.push(`Beden toparlanamıyor: bu haftaki kullanım sağlığı en fazla ${tv}'de tutuyor.`); } } }
    // tolerans ve bağımlılık: kullanılmayan maddede yavaşça düşer
    if (!s.dunMaddeler.includes(s.madde)) d(s, 'tolerans', -(2 + (s.anaAra >= 2 ? 1 : 0)));
    for (const k of Object.keys(s.tolM)) if (!s.dunMaddeler.includes(k)) s.tolM[k] = Math.max(0, s.tolM[k] - 2);
    for (const k of Object.keys(s.bag)) if (!s.dunMaddeler.includes(k)) s.bag[k] = Math.max(0, s.bag[k] - (k === s.madde ? 1 : 1.5));
    // bağımlılık kayması: başka bir madde asıl maddenin yerini aldı mı?
    for (const [k, v] of Object.entries(s.bag)) {
      if (k !== s.madde && v >= 45 && v > (s.bag[s.madde] || 0) + 5 && !s.bekleyen.find((x) => x.olay === 'madde_kaymasi')) { s.bekleyen.push({ olay: 'madde_kaymasi', yeni: k }); break; }
    }
    // işlevsel gün sayacı
    if (['islevsel', 'yuksek'].includes(s.rutbe)) s.islevselGun++;
    s.haftaMaxSuphe = Math.max(s.haftaMaxSuphe, maxSuphe(s));

    // ifşalar
    for (const c of gizlenenler(s)) if (!c.biliyor && c.suphe >= 100 && !s.bekleyen.find((x) => x.ifsa === c.id)) s.bekleyen.push({ ifsa: c.id });

    // rütbe
    const eski = s.rutbe;
    s.rutbe = rutbeHesapla(s);
    let rutbeDegisti = null;
    if (s.rutbe !== eski) {
      rutbeDegisti = { eski, yeni: s.rutbe };
      if (!s.gorulenRutbe.includes(s.rutbe)) s.gorulenRutbe.push(s.rutbe);
      log(s, `Yeni rütbe: ${rutbe(s.rutbe).ad}`, 'rutbe');
    }

    // haftalık hedef (pazar gecesi)
    let haftalik = null;
    if (dow(s) === 6) {
      const h = hedef(s);
      if (h.ok(s)) { const o = sec(s, ODULLER); o.f(s); haftalik = { ok: true, ad: h.ad, odul: o.ad }; log(s, `Haftalık hedef tamam: ${o.ad}`, 'iyi'); }
      else { d(s, 'mood', -6); haftalik = { ok: false, ad: h.ad }; log(s, 'Haftalık hedef kaçtı. Mood −6', 'kotu'); }
      hedefSec(s);
    }

    // afişi çıkan sergi o cuma gerçekten açılır
    if (dow(s) === 4 && s.mesajSon.p_story && !s.partnerGitti && !(s.hik && s.hik.sergi) && !s.olayTek.deniz_sergi) { s.bekleyen.push({ olay: 'deniz_sergi' }); s.olaySon.deniz_sergi = s.gun; s.olayTek.deniz_sergi = true; }
    // ertelenmiş olaylar: vakti gelen bu gece kapıyı çalar
    if (s.ertelenen && s.ertelenen.length) { const v = s.ertelenen.filter((x) => s.gun >= x.gun); s.ertelenen = s.ertelenen.filter((x) => s.gun < x.gun); v.forEach((x) => s.bekleyen.push({ olay: x.olay })); }
    // olay seçimi (gece ~%55, bekleyen ifşa yoksa)
    if (!s.bekleyen.length && rnd(s) < 0.55) {
      const aday = [];
      let top = 0;
      for (const o of OLAYLAR) {
        if (o.tekSefer && s.olayTek[o.id]) continue;
        if (s.olaySon[o.id] && s.gun - s.olaySon[o.id] < 5) continue;
        const w = o.kosul(s) / (1 + 0.9 * ((s.olaySay && s.olaySay[o.id]) || 0));
        if (w > 0) { aday.push([o, w]); top += w; }
      }
      if (top > 0) {
        let x = rnd(s) * top;
        for (const [o, w] of aday) { x -= w; if (x <= 0) { s.bekleyen.push({ olay: o.id }); s.olaySon[o.id] = s.gun; (s.olaySay = s.olaySay || {})[o.id] = (s.olaySay[o.id] || 0) + 1; if (o.tekSefer) s.olayTek[o.id] = true; break; } }
      }
    }
    // kayma sonrası olayı ertesi sabah (zorunlu)
    if (s.sonKayma === s.gun + 1 && s.kaymaOncesiSeri >= 3) s.kaymaYarin = true;

    gorevGece(s, satirlar);
    komGece(s, satirlar);
    s.tarihce.push({ g: s.gun, i: r1(s.aksamIstek || s.istek), s: r1(s.saglik), p: r1(s.para), t: s.geceler[s.geceler.length - 1] || 'd', k: s.dunMaddeler.length > 1 });
    satirlar.forEach((t) => log(s, t, 'n'));
    // erken son
    if (s.saglik <= 0) s.bitti = sonHesapla(s, 'saglik');
    else if (s.para <= -2500) s.bitti = sonHesapla(s, 'borc');
    s.faz = 'olay';
    return { satirlar, rutbeDegisti, haftalik, ozet: Object.assign({}, s.ozet) };
  }

  function siradakiOlay(s) {
    const b = s.bekleyen[0];
    if (!b) return null;
    if (b.ifsa) {
      const c = s.kisiler[b.ifsa]; const t = IFSA[b.ifsa];
      return { tip: 'ifsa', id: b.ifsa, baslik: t.baslik, metin: t.metin, sec: [{ ad: 'Özür dile', ac: `${c.ad} artık biliyor. Bağ zarar görür.` }, { ad: 'Kendini savun', ac: 'Bağ ağır zarar görür.' + (b.ifsa === 'is' ? ' İşini kaybedersin.' : '') }] };
    }
    const o = OLAYLAR.find((x) => x.id === b.olay);
    let metin = o.metin;
    const km = o.id.startsWith('kaan') ? s.kaanMadde || s.madde : s.madde;
    if (o.id === 'madde_kaymasi') metin = `Son günlerde elin hep ${ek(madAd(b.yeni), 'a')} gidiyor. ${madAd(s.madde)} için verdiğin savaş başka bir kapıdan geri döndü. Bağımlılık maddeyi değil, beyni yakalar: asıl derdin artık ${madAd(b.yeni)}.`;
    if (o.id === 'karisim_acil') metin = s.acilTur === 'kalp' ? 'Göğsünde bir mengene, nabzın kulaklarında. Sonra yer ayağının altından kaydı. Gözünü açtığında acildeydin, kolunda serum.' : 'Gece yarısı nefesin yavaşladı, dudakların morardı. ' + D(s, 'Deniz seni sarsarak uyandırmaya çalıştı, sonra 112\'yi aradı.', 'Alt komşu düşen bardağın sesine çıkmış, kapı aralıkmış; 112\'yi o aramış.');
    if (o.id === 'kaan_alacak' && s.kaanYarim) metin = '"Kanka, öbür yarısı da lazım. Yarım borç yarım dost gibi, insanın aklında kalıyor."';
    if (o.id === 'cemo_teklif') metin = metin.replace('{hesapSifir}', s.borc.satici > 0 ? 'Hesabın da sıfır.' : 'İki sokak, on dakika.');
    if (o.id === 'deniz_gece') metin = metin.replace('{geceHava}', s.hava === 'yagmur' ? 'Yağmur camı dövüyor.' : s.hava === 'kar' ? 'Kar camın kenarında birikiyor.' : 'Sokak sustu, saat on biri geçti.');
    if (o.id === 'alkol_nobet' && s.partnerGitti) metin = 'Sabaha karşı titreme durmadı, sonra her şey karardı. Gözünü açtığında alt komşu telefonda 112 ile konuşuyordu; sesini duyup çıkmış.';
    if (o.id === 'ece_after' && s.partnerGitti) metin = metin.replace(' Telefonun titriyor: Deniz, "Uyudun mu?"', ' Telefonun sessiz. Kimse "Uyudun mu?" diye sormuyor.');
    if (o.id === 'benzo_nobet') metin = `${madAd(b.m || 'xanax')} kullanmadığın üçüncü gün, mutfakta bardak elinden düştü. Sonra her şey karardı. Gözünü açtığında yerdeydin; ${s.partnerGitti ? 'komşun kapıyı çalıyordu, sesini duymuş' : 'Deniz yanında ağlıyordu'}.`;
    if (o.id === 'asiri_doz' && b.m && b.m !== s.madde) metin = `Uzun süredir ${madAd(b.m)} kullanmamıştın; eskisi kadar aldın. Ama ara verince tolerans düşer. Nefesin yavaşladı, sonrası karanlık. Gözlerini ambulansta açtın.`;
    if (b.olum) return { tip: 'olay', id: o.id, olum: true, baslik: 'Sessizlik', metin: o.id === 'asiri_doz' ? 'Birkaç gecelik aradan sonra eskisi kadar aldın. Beden artık alışkın değildi; ara verince tolerans düşer. Nefesin yavaşladı. Odada kimse yoktu. Telefon yere düştü, ekranı yandı, söndü.' : 'Birlikte aldıkların solunumunu baskıladı. Nefesin yavaşladı, sonra durdu. Odada kimse yoktu.', sec: [{ ad: '…', ac: 'Yalnız kullanmak öldürür.', kapali: false }] };
    return { tip: 'olay', id: o.id, baslik: o.baslik, metin: coz(s, metin, km), sec: o.sec.map((x) => { const ad = typeof x.ad === 'function' ? x.ad(s) : x.ad; const r = { ad: coz(s, ad, km), ac: coz(s, x.ac, km), kapali: x.kosul ? !x.kosul(s) : false }; if (x.kontrol) r.kontrol = { nit: x.kontrol[0], ad: NITELIK[x.kontrol[0]].ad, sans: Math.round(sans(s, x.kontrol[0], x.kontrol[1], x.kavga) * 100) }; return r; }) };
  }
  function olayCoz(s, i) {
    const b = s.bekleyen.shift();
    if (!b) return null;
    let t;
    if (b.ifsa) t = ifsaCoz(s, b.ifsa, i);
    else {
      const o = OLAYLAR.find((x) => x.id === b.olay);
      if (b.yeni) s.kaymaYeni = b.yeni;
      if (b.olum) { s.bitti = sonHesapla(s, 'olum'); s.faz = 'son'; log(s, 'Sessizlik.', 'kotu'); return 'Ambulans geldiğinde çok geçti.'; }
      let c = o.sec[i];
      if (!c || (c.kosul && !c.kosul(s))) c = o.sec.find((x) => !x.kosul || x.kosul(s));
      if (c.kontrol) { const ok = zar(s, c.kontrol[0], c.kontrol[1], c.kavga); t = `${ok ? '✓' : '✗'} ${NITELIK[c.kontrol[0]].ad} ${ok ? 'tuttu' : 'tutmadı'}. ` + etiketli(s, o.baslik, () => c.f(s, ok)); }
      else t = etiketli(s, o.baslik, () => c.f(s));
    }
    log(s, t, 'olay');
    if (s.saglik <= 0 && !s.bitti) s.bitti = sonHesapla(s, 'saglik');
    return t;
  }

  // Deniz biliyorsa günleri o da sayar: on dört temiz geceden sonraki ilk kaymanın sabahında sorar
  const denizSayar = (s) => !s.partnerGitti && s.kisiler.partner.biliyor && (s.kaymaOncesiSeri || 0) >= 14 && !s.olayTek.deniz_sayi;
  function yeniGun(s) {
    if (s.bitti) return;
    s.gun++;
    if (s.gun > MAX_GUN) { s.bitti = sonHesapla(s); s.faz = 'son'; return; }
    sabah(s);
    if (s.kaymaYarin) { s.kaymaYarin = false; s.bekleyen.unshift({ olay: 'kayma_sonrasi' }); s.olaySon.kayma_sonrasi = s.gun; if (denizSayar(s)) { s.olayTek.deniz_sayi = true; s.bekleyen.push({ olay: 'deniz_sayi' }); } }
  }

  /* ---------- Sonlar ---------- */
  const SON_METIN = {
    temiz: { baslik: 'Temiz Sayfa', alt: 'Kurtulma yolu', metin: ['Otuzuncu günün sabahı alarmdan önce uyandın.', 'Ses hâlâ orada; bazen mutfakta, bazen asansörde fısıldıyor. Ama artık cevapların var.', 'Craving hiç sıfırlanmaz. Sen de bunu biliyorsun. Bugün de direneceksin, yarın da. Tek tek.'] },
    kirilgan: { baslik: 'Kırılgan Denge', alt: 'Kurtulma yolu, yarıda', metin: ['Bir haftadan fazladır temizsin. Yoksunluğun en sert günleri geride kaldı.', 'Ama zemin hâlâ ince. Bir kötü gün, bir telefon, bir Cuma akşamı yeter.', 'Yine de buradasın. Bu küçük bir şey değil.'] },
    maske: { baslik: 'Kusursuz Maske', alt: 'İşlevsel bağımlı', metin: ['Otuz gün. İş yerinde parlıyorsun, hesap dolu, kimse bir şey bilmiyor.', 'Sadece sen biliyorsun: aynı rahatlama için her hafta biraz daha fazlası gerekiyor.', 'Maske kusursuz. Ve her gün biraz daha ağır.'] },
    catlak: { baslik: 'Çatlak Maske', alt: 'İşlevsel bağımlı, ifşa', metin: ['Saklamaya çalıştın ama bazıları artık biliyor.', 'Bir yanın rahatladı: yalanları hatırlamak zorunda değilsin. Diğer yanın utançtan konuşamıyor.', 'Maske çatladı. Ne yapacağın hâlâ sana kalmış.'] },
    dongu: { baslik: 'Döngü', alt: 'Ne o, ne bu', metin: ['Kullanmaya devam ettin ama düzen de kuramadın.', 'İş aksıyor, para eriyor, insanlar uzaklaşıyor. Ses her akşam aynı cümleleri söylüyor ve sen her akşam ikna oluyorsun.', 'Döngünün çıkışı var. Ama kapıyı içeriden açman gerekiyor.'] },
    yaruyolda: { baslik: 'Yarı Yolda', alt: 'İki yol arasında', metin: ['Bazı geceler direndin, bazı geceler kaydın.', 'Ne temiz bir sayfan var ne de düzgün bir maske. Ama her kayıştan sonra kalktın.', 'Bu bir son değil, bir ara durak.'] },
    cezaevi: { baslik: 'Cezaevi', alt: 'TCK 188 · uyuşturucu ticareti', metin: ['Bir paket, on beş bin lira, bir hesabın sıfırlanması. Hepsi bu kadar basitti; tutuklanana kadar.', 'Kullanmak için bulundurmak ile ticaret arasındaki çizgiyi bir gecede geçtin. Bu kez erteleme yok; dosyada "ticaret" yazıyor ve uzun yıllar hapis istemi var.', 'Görüş günü annen camın arkasında. Konuşmuyor; sadece elini cama koyuyor.'] },
    degisen: { baslik: 'Değişen Madde', alt: 'Bağımlılık kayması', metin: [] },
    coklu: { baslik: 'Çoklu Bağımlılık', alt: 'Birden fazla madde', metin: ['Artık tek bir maddeye bağımlı değilsin. Akşamları neyin olduğuna değil, neyin bulunduğuna bakıyorsun.', 'Her karışım bir zar atışıydı; bazı geceleri nasıl atlattığını bilmiyorsun.', 'Tedavide buna "çoklu madde kullanımı" deniyor ve tek başına değil, ekiple çözülüyor.'] },
    dip: { baslik: 'Dip', alt: 'Çöküş', metin: ['Gözlerini hastane tavanına açtın. Deniz koridorda biriyle konuşuyor.', 'Beden, söylemediğin her şeyi söyledi.', 'Burası dip. İnsanlar dipten de dönüyor.'] },
    olum: { baslik: 'Sessizlik', alt: 'Ölüm', metin: ['Sabah alarm çaldı. Kapatan olmadı.', 'Telefonunda okunmamış mesajlar birikti: Deniz, annen, Selin Hanım, bir kurye uygulamasının indirim bildirimi. Dünya bir süre daha sana yazmaya devam etti.', 'Bağımlılık bazen yavaş öldürür, bazen tek bir gecede. Yalnız kullanmak, ara verdikten sonra eskisi gibi kullanmak, karıştırmak: hepsinin adı ölümcül risk.', 'Bu bir oyun. Gerçek hayatta yardım var ve işe yarıyor: acil durumda 112; danışmak için ALO 191 (Sağlık Bakanlığı, 7/24) ve 115 YEDAM (Yeşilay).'] },
    borc: { baslik: 'Borç Batağı', alt: 'Çöküş', metin: ['Kartlar kapandı, telefonlar susmuyor.', 'Bağımlılık sadece bedeni değil, hayatın her satırını yiyor.', 'Bir yerden başlamak lazım. Belki de birine anlatmaktan.'] },
  };
  function epilog(s, id) {
    const L = [];
    if (id === 'olum') {
      L.push(['Deniz', s.partnerGitti ? 'Deniz haberi bir arkadaştan aldı. Cenazede en arkada durdu, kimseyle konuşmadı.' : 'Deniz seni o sabah buldu. Aylarca o odaya giremedi.']);
      L.push(['Annen', 'Annen cenazede tabutun başından ayrılmadı. "Bana neden söylemedin?" diye sordu; sana, herkese, Allah\'a.']);
      L.push(['Kaan', s.kaanOldu ? 'Kaan\'ın mezarı iki sıra ötede.' : 'Kaan cenazeden sonra Hasan abiyi aradı. "Ben de sıradayım abi. Yardım et."']);
      if (!s.bakkalKapali) L.push(['Nuri amca', 'Nuri amca veresiye defterindeki sayfanı yırtmadı. Üstüne siyah kalemle bir çizgi çekti.']);
      L.push(['Ses', 'Ses de sustu. İlk ve son kez.']);
      return L;
    }
    const p = s.kisiler.partner, a = s.kisiler.aile, k = s.kisiler.kaan, w = s.kisiler.is;
    const temiz = s.seri >= 7;
    L.push(['Deniz', s.partnerGitti ? 'Deniz gitti. Eşyalarını bir pazar sabahı aldı; anahtarı mutfak masasına bıraktı.' : p.biliyor ? (temiz ? 'Deniz yanında. Bazı akşamlar toplantıya birlikte gidiyorsunuz.' : 'Deniz biliyor ve bekliyor. Ne kadar bekleyeceğini kendisi de bilmiyor.') : p.suphe >= 60 ? 'Deniz bir şeylerin ters gittiğini biliyor; sadece adını koymadı.' : 'Deniz hiçbir şey bilmiyor. Bu yalnızlığın da bir bedeli var.']);
    L.push(['Annen', a.biliyor ? (temiz ? 'Annen her pazar arıyor. Sesinde korkuyla umut aynı anda.' : 'Annen biliyor. Geceleri uyuyamıyor.') : a.bag < 30 ? 'Annenle aranız soğudu. Aramıyor, sen de aramıyorsun.' : 'Annen bir şey bilmiyor; "oğlum çok çalışıyor" diyor komşulara.'] );
    if (s.bilezikSatildi) L.push(['Bilezik', 'Annenin bileziği bir kuyumcunun vitrininde. Bir gün geri almayı düşünüyorsun.']);
    L.push(['Kaan', s.kaanOldu ? 'Kaan\'ın mezarına bir kez gittin. Karanfil bıraktın, bir de sigara.' : s.kaanAyik ? 'Kaan da temiz. Perşembe toplantılarında yan yana oturuyorsunuz.' : s.kaanHastane ? 'Kaan hâlâ kullanıyor. Hastaneden sonra biraz yavaşladı, sonra yine eski Kaan.' : 'Kaan aynı Kaan. Hâlâ akşamları "Akşam? 😏" yazıyor.']);
    if (s.sponsor) L.push(['Hasan abi', temiz ? 'Hasan abi sana bir anahtarlık verdi: 30 gün.' : 'Hasan abi telefonu hâlâ açıyor. "Ne zaman istersen."']);
    L.push(['İş', !s.isVar ? (s.isCikis ? 'İşten çıkarıldın. Kıdem tazminatını kira ve borçlar yuttu.' : s.kuryeci ? 'Hâlâ motordasın. Yağmurluğun yırtık, telefonun şarjda; şehir senden paket bekliyor.' : s.muzisyen ? 'Haftada iki gece meyhanede çalıyorsun. Bahşişler iyi, masalar tehlikeli.' : s.gecmis === 'mahalle' ? 'Sanayide gündelik iş buluyorsun. Ellerin nasırlı, cebin yarım.' : 'Hâlâ iş arıyorsun. CV\'nin son satırını değiştirdin: daha az yalan.') : s.ihtar ? `${s.ihtar} ihtarla işe devam ediyorsun; bir hata daha yok.` : s.terfi && s.perf >= 75 ? 'Yeni projeyi yürütüyorsun. Selin Hanım güveniyor.' : w.biliyor ? 'İşyeri biliyor; sağlık raporlarını kabul ediyorlar.' : s.perf >= 70 ? 'İşte kimse bir şey fark etmedi.' : 'Performansın düşük; Selin Hanım seni gözlüyor.']);
    if (s.dava) L.push(['Hukuk', 'Hakkında kamu davası açıldı. Duruşma tarihi belli; bu kez erteleme yok.']);
    else if (s.ds) L.push(['Hukuk', 'Denetimli serbestlik sürüyor. Erteleme beş yıl; her test bir sınav.']);
    const d = Object.keys(s.durumlar);
    L.push(['Beden', d.length ? d.map((x) => IC.DURUMLAR[x].ad + (s.durumlar[x].bilinen ? '' : ' (teşhis edilmemişti)')).join(', ') + '.' : s.saglik >= 70 ? 'Tahlillerin temiz. Beden affedicidir; bir yere kadar.' : 'Teşhis konmuş bir hastalığın yok ama beden yorgun.']);
    const borc = s.borc.kaan + s.borc.satici + (s.para < 0 ? -s.para : 0);
    L.push(['Para', borc > 0 ? `Toplam borcun ${TL(borc)}${s.borc.satici ? ` (bir kısmı torbacıya; en tehlikelisi o)` : ''}.` : s.para >= 2000 ? `Hesabında ${TL(s.para)} var.` : 'Ay sonunu zor getiriyorsun.']);
    komEpilog(s, L);
    if (s.hik) {
      const H = s.hik;
      if (H.nuri === 9) L.push(['Nuri amca', 'Bakkal ayakta. Vitrinde hâlâ o el yazısı kâğıt var: "Kırk birinci yılımız." Senin için her sabah bir simit ayırıyor.']);
      else if (s.bakkalKapali) L.push(['Nuri amca', 'Dükkânın yerinde zincir marketin turuncu tabelası. Nuri amcayı bir kez camide gördün; seni tanıdı, el salladı.']);
      if (H.eceKarar === 'arkadas') L.push(['Ece', 'Ece hâlâ barda. Sen gelince bardağına limonata koyuyor, kimse sormadan.']);
      else if (H.eceKarar === 'gitti') L.push(['Ece', 'Ece başka bir şehre taşındı. Story\'sinde yeni bir kırlangıç dövmesi var. Sekiz.']);
      if (H.cemo === 1) L.push(['Cemo', `Hâlâ Cemo için çalışıyorsun. ${s.cemoIsSay || 0} teslimat. Her siren sesinde başını çeviriyorsun.`]);
      else if (s.cemoYok) L.push(['Cemo', 'Cemo\'nun kepengi mühürlü. Mahallede yerini başkası aldı; sokak boşluk sevmez.']);
      if (H.cemo3 === 'ret') L.push(['Barış', 'Barış bir kafede garsonluk yapıyor. Seni görünce başıyla selam veriyor; nedenini bilmiyor.']);
      if (H.adim >= 9) L.push(['12 adım', 'Dokuzuncu adıma kadar geldin. Hasan abi: "Yolun yarısı değil bu; yolun kendisi."']);
      else if (H.adim >= 4) L.push(['12 adım', 'Envanterini yazdın. Defter çekmecede; bazen açıp okuyorsun.']);
      else if (H.adim >= 1) L.push(['12 adım', 'Birinci adımı attın. "Benim adım…" Gerisi sende.']);
      if (s.sabika) L.push(['Sicil', `Adli sicilinde ${s.sabika} kayıt var. Bir iş başvurusunda o kutucuğu işaretlemen gerekecek.`]);
    }
    { const gecen = (s.sinavlar || []).filter((x) => x.ok).map((x) => x.n), kalan = (s.sinavlar || []).filter((x) => !x.ok).length;
      if (gecen.length) L.push(['Sınav geceleri', `${[...new Set(gecen)].sort((a, b) => a - b).map((n) => n + '.').join(', ')} temiz geceyi Ses'in en güçlü haline rağmen geçtin.${kalan ? ` ${kalan} sınavda yenildin; yine de kalktın.` : ''}`]);
      else if (kalan) L.push(['Sınav geceleri', `${kalan} kez dönüm noktasına geldin ve Ses kazandı. O gecelerin cevabı hâlâ sende değil.`]); }
    if (s.nit) { const en = Object.entries(s.nit).sort((a, b) => b[1].lv - a[1].lv)[0]; L.push(['Sen', `${s.ad ? s.ad + ', ' : ''}seviye ${s.sev}. En güçlü yanın ${NITELIK[en[0]].ad} (${en[1].lv}).${s.perkler.length ? ' Yeteneklerin: ' + s.perkler.map((p) => YETENEKLER[p].ad).join(', ') + '.' : ''}`]); }
    if (s.satilanlar.length) L.push(['Satılanlar', s.satilanlar.map((x) => ({ saat: 'babandan kalan saat', gitar: 'gitar', laptop: 'laptop', bilezik: 'annenin bileziği' }[x])).join(', ') + '.']);
    return L;
  }
  function sonHesapla(s, neden) {
    let id;
    if (neden === 'olum') id = 'olum';
    else if (neden === 'cezaevi') id = 'cezaevi';
    else if (neden === 'saglik') id = 'dip';
    else if (neden === 'borc') id = 'borc';
    else {
      const son7 = s.geceler.slice(-7);
      const kul = son7.filter((x) => x !== 'd').length;
      const coklu = Object.values(s.bag).filter((v) => v >= 45).length >= 2;
      const anaTemiz = s.sonKul[s.ilkMadde] == null || s.gun - s.sonKul[s.ilkMadde] >= 14;
      if (s.seri >= 14 && s.saglik >= 50) id = 'temiz';
      else if (s.seri >= 7) id = 'kirilgan';
      else if (kul >= 3 && (s.degisimler.length > 0 || (anaTemiz && s.ilkMadde !== s.madde))) id = 'degisen';
      else if (kul >= 3 && anaTemiz && s.gecelerMadde.slice(-7).some((x) => x && !x.split('+').includes(s.ilkMadde))) id = 'degisen';
      else if (kul >= 4 && coklu) id = 'coklu';
      else if (kul >= 4) {
        const bilen = bilenSayisi(s);
        if (s.isVar && bilen === 0 && s.perf >= 60 && s.para >= 1000 && s.saglik >= 30 && maxSuphe(s) < 70) id = 'maske';
        else if (!s.isVar || bilen > 0) id = 'catlak';
        else id = 'dongu';
      } else id = 'yaruyolda';
    }
    const m = Object.assign({}, SON_METIN[id]);
    if (id === 'dip' && s.partnerGitti) m.metin = ['Gözlerini hastane tavanına açtın. Koridorda annenin sesi; biriyle konuşuyor.'].concat(m.metin.slice(1));
    if (id === 'olum') { const ad = [D(s, 'Deniz', ''), 'annen', s.isVar ? 'Selin Hanım' : ''].filter(Boolean); m.metin = m.metin.slice(); m.metin[1] = `Telefonunda okunmamış mesajlar birikti: ${ad.join(', ')}, bir kurye uygulamasının indirim bildirimi. Dünya bir süre daha sana yazmaya devam etti.`; }
    if (id === 'dip' && DAVRANIS(s.madde)) m.metin = mdil(s).dipMetin ? mdil(s).dipMetin.slice() : ['Gözlerini hastane tavanına açtın. Üç gece uykusuz, aç, telefonda maç saydın; bedenin bir yerde durdu.', 'Kupon bedeni değil, bedeni taşıyan her şeyi yedi: uykuyu, yemeği, insanları.', 'Burası dip. İnsanlar dipten de dönüyor.'];
    if (id === 'maske' && DAVRANIS(s.madde)) m.metin = mdil(s).maskeMetin ? mdil(s).maskeMetin.slice() : ['Otuz gün. İş yerinde parlıyorsun, kimse bir şey bilmiyor; banka ekstresini de kimse görmüyor.', 'Sadece sen biliyorsun: aynı heyecan için her hafta kupon biraz daha büyüyor.', 'Maske kusursuz. Ama kasa her zaman kazanır.'];
    if (id === 'degisen') {
      const son = s.gecelerMadde.slice(-7).filter(Boolean).join('+').split('+').filter(Boolean);
      const simdi = madAd(son.sort((a, c) => son.filter((x) => x === c).length - son.filter((x) => x === a).length)[0] || s.madde);
      m.metin = [`Başladığında derdin ${ek(madAd(s.ilkMadde), 'dı')}. Otuzuncu günün akşamı elinde ${simdi} var.`, 'Bir maddeyi bırakmak, bağımlılığı bırakmak değil. Boşluk bir yerden doldu; çoğu zaman en kolay ulaşılandan.', 'Ama bunu fark eden biri, ikinciden de çıkabilir. İlkinden çıktığını bilerek.'];
    }
    const ses = s.ses[enGucluBahane(s)];
    return {
      id, baslik: m.baslik, alt: `${IC.MADDELER[s.madde].ad} · ${m.alt}`, madde: s.madde, metin: m.metin.slice(), gun: Math.min(s.gun, MAX_GUN),
      rutbe: rutbe(s.rutbe).ad, gorulen: s.gorulenRutbe.length,
      sesSon: id === 'temiz' || id === 'kirilgan' ? 'Ses: "…Yarın akşam görüşürüz."' : `Ses: "${bahane(enGucluBahane(s), s).soz}"`,
      epilog: epilog(s, id),
      hayat: hayat(s) ? { ad: hayat(s).ad, ok: !!hayat(s).ok(s), ilerleme: hayat(s).ilerleme(s) } : null,
      gorevSay: { tamam: s.gorevler.filter((g) => g.durum === 'tamam').length, kacti: s.gorevler.filter((g) => g.durum === 'kacti').length },
      tarihce: s.tarihce.slice(),
      maddeler: Object.entries(s.bag).filter(([, v]) => v >= 15).map(([k, v]) => ({ ad: madAd(k), bag: r1(v) })), degisimler: s.degisimler.map((x) => `${madAd(x.eski)} → ${madAd(x.yeni)} (${x.gun}. gün)`), karisim: s.karisimSay,
      sayilar: { diren: s.toplamDiren, kullanim: s.toplamKul, kayma: s.kayma, itiraf: s.itiraflar, ifsa: s.ifsalar, yalan: toplamYalan(s), sesGuc: ses.guc },
    };
  }

  /* ---------- Akşam: Ses ile konuşma ---------- */
  function sesSecenek(s, tur) {
    const cev = s.ses[s.bugunBahane] && s.ses[s.bugunBahane].cevap;
    if (tur === 1) {
      const C = SES_CEVAP[sesAnahtar(s)];
      if (!C) return IC.SES_TUR1.filter((o) => !o.kosulCevap || cev).map((o) => ({ id: o.id, ad: o.id === 'cevap' ? `"${bahane(s.bugunBahane, s).cevap}"` : o.ad }));
      // sıra günden güne değişir (rastgele sayı tüketmeden); konum ipucu olmasın
      const sira = [['g', 'o', 't'], ['o', 't', 'g'], ['t', 'g', 'o'], ['o', 'g', 't'], ['t', 'o', 'g'], ['g', 't', 'o']][(s.gun * 7 + BAHANELER.findIndex((x) => x.id === s.bugunBahane)) % 6];
      const L = sira.map((k) => ({ id: k, ad: typeof C[k][0] === 'function' ? C[k][0](s) : C[k][0] }));
      if (cev) L.unshift({ id: 'cevap', ad: `"${bahane(s.bugunBahane, s).cevap}"`, ogrenilmis: true });
      return L;
    }
    return IC.SES_TUR2.map((o) => ({ id: o.id, ad: o.ad }));
  }
  function sesKonus(s, tur, id) {
    if (s.faz !== 'aksam' || s.sesTur >= tur) return null;
    const C = tur === 1 ? SES_CEVAP[sesAnahtar(s)] : null;
    if (tur === 1 && C && C[id]) {
      s.sesTur = 1;
      let ist, q, ses, not = '';
      if (id === 'g') {
        const dogru = !!C.g[1](s);
        if (dogru) { ist = -5; q = 2; ses = C.g[2]; xpVer(s, 'irade', 2); }
        else { ist = 2; q = -1; ses = typeof C.g[3] === 'function' ? C.g[3](s) : C.g[3]; not = 'Kendine söylediğin doğru değildi; Ses bunu biliyor.'; }
      } else if (id === 'o') { ist = -2; q = 1; ses = C.o[1]; }
      else { ist = 4; q = -1; ses = C.t[1]; not = 'Pazarlık Ses\'in dilidir.'; }
      d(s, 'istek', ist); s.sesQ += q;
      return { ses, istek: ist, not };
    }
    const L = tur === 1 ? IC.SES_TUR1 : IC.SES_TUR2;
    const o = L.find((x) => x.id === id);
    if (!o) return null;
    s.sesTur = tur;
    let ist = o.istek, q = o.q, ses = o.ses.length ? sec(s, o.ses) : '', not = '';
    if (o.sans) { if (rnd(s) < 0.5) { ist = -3; q = 1; } else { ist = 3; q = 0; } }
    if (o.ara) {
      const b = gizlenenler(s).filter((c) => c.biliyor && c.id !== 'is' && c.bag >= 30).concat(s.sponsor ? [s.kisiler.sponsor] : []).concat(s.kaanAyik ? [s.kisiler.kaan] : []);
      if (b.length) { const c = sec(s, b); ist = -8; q = 2; dc(s, c.id, 'bag', 2); ses = `${c.ad} telefonu ikinci çalışta açtı. Sesini duymak yetti. Ses bir süre sustu.`; }
      else { ist = 3; q = -1; ses = 'Kimi arayacaksın? Kimse bilmiyor. Ben hariç.'; not = 'Arayacak kimsen yok: biri bilse ya da bir sponsorun olsa bu en güçlü hamle olurdu.'; }
    }
    // ikinci tur bağlama göre: kabadayılık zirvede işlemez, nefes gerginken en çok işe yarar
    if (tur === 2 && o.id === 'direnc') {
      if (s.istek >= 80) { ist = 2; q = 0; ses = 'Ellerin titriyor. İkna olmuşsun bile.'; not = 'İstek bu kadar yüksekken meydan okumak işlemez.'; }
      else if (s.seri >= 3) { ist = -5; q = 2; ses = 'Kaç gecedir böylesin… Sinir bozucu.'; }
    }
    if (tur === 2 && o.id === 'nefes') { const H = haltHesapla(s); if (H.ofke || H.yorgun || s.istek >= 80) { ist = -5; q = 1; ses = 'Omuzların indi. Nefesin yavaşladı. Sevmedim bunu.'; } }
    d(s, 'istek', ist);
    s.sesQ += q;
    if (tur === 2 && !o.ara) ses = ses || '…';
    return { ses: ses.replace('{M}', IC.MADDELER[s.madde].ad), istek: ist, not };
  }
  function sesIsrar(s) {
    const L = ['Herkes yapıyor. Bir sen mi azizsin?', 'Yarın daha güçlü olursun. Bu gece dinlen.', 'Kendine bu kadar acımasız olma.', '{mal} olmadan uyuyamazsın, biliyorsun.', 'Bir gece. Sadece bir gece.', 'Bunca gün dayandın, bir ödülü hak ettin.'];
    // ilk turun sonucuna göre taktik değiştirir
    if ((s.sesQ || 0) >= 2) return sec(s, ['Peki. Başka yerden gelelim: bu gece çok uzun.', 'İyi cevap. Saat ikide de aynısını söyleyebilecek misin?', 'Tamam, haklısın. Yine de bir düşün: kim bilecek?', 'Bugün güçlüsün. Ben yarın da buradayım.']);
    if ((s.sesQ || 0) < 0) return sec(s, ['Gördün mü, sen de inanmıyorsun.', 'İçinde bana hak veren bir ses var. O ses benim.', 'Yarısına geldik bile. Devam et.', 'Kendini kandırma; ikimiz de biliyoruz.']);
    const isr = s.seri >= 3 ? 'Bak, kontrol sende olduğunu kanıtladın zaten.' : sec(s, L);
    return isr;
  }

  /* ---------- Karakter konuşmaları ---------- */
  function diyalogAgaci(s, kisi) {
    const a = IC.diyalog(s, kisi);
    const km = kisi === 'kaan' ? s.kaanMadde || s.madde : s.madde;
    return a && a.map((n) => ({ ...n, soz: coz(s, n.soz, km), sec: n.sec.map((o) => ({ ...o, ad: coz(s, o.ad, km), cevap: o.cevap && coz(s, o.cevap, km) })) }));
  }
  function etkiUygula(s, kisi, e) {
    if (!e) return;
    if (e.istek) d(s, 'istek', e.istek);
    if (e.mood) d(s, 'mood', e.mood);
    if (e.saglik) d(s, 'saglik', e.saglik);
    if (e.bag) dc(s, kisi, 'bag', e.bag);
    if (e.suphe) dc(s, kisi, 'suphe', e.suphe);
    if (e.yalan && !s.kisiler[kisi].biliyor) s.kisiler[kisi].yalan += e.yalan;
    if (e.itiraf && !s.kisiler[kisi].biliyor) log(s, itiraf(s, kisi), 'olay');
    if (e.kaanSoz) s.kaanSoz = true;
    if (e.kaanDavet) s.kaanDavetSay++;
  }


  /* ================= GÜNCEL HAYAT: yeni maddeler, ekonomi, telefon, bakkal, sabah niyeti ================= */
  const NURI_SOZ = [
    'Nuri amca gazeteyi katladı: "Kırk yıldır bu dükkândayım evlat. Kimin neyi neden aldığını bilirim. Sen kendine iyi bak."',
    'Nuri amca: "Ekmek on beş lira olsun, yirmi olsun, mesele değil. Mesele ekmeği kiminle yediğin."',
    'Nuri amca tespihini çevirdi: "Rahmetli babam derdi ki: borç yiğidin kamçısıdır. Ama kamçı da kendi sırtına iner."',
    'Nuri amca çay koydu: "Otur biraz. Bu mahallede herkes koşuyor, kimse bir yere varmıyor."',
    'Nuri amca kasaya baktı: "Eskiden iddaa kâğıtla oynanırdı, şimdi herkesin cebinde bir kumarhane. Yazık."',
  ];
  ATLAS.bakkal = { ad: 'Bakkal', ac: 'Nuri amca veresiye limitini 4.000₺\'ye çıkarır', esik: 4 };
  YERLER.push({ id: 'bakkal', ad: 'Bakkal', alt: 'Nuri amca', x: 20, y: 90 });

  function kumarSonuc(s, stake, agir) {
    const p = (agir ? 0.29 : 0.39) - Math.min(0.08, (s.kovala || 0) * 0.02);
    if (rnd(s) < p) {
      const surpriz = rnd(s) < 0.045, kat = surpriz ? 5 + Math.floor(rnd(s) * 6) : 1.4 + rnd(s) * 1.2;
      const k = r1(stake * kat); etiketli(s, 'Bahis sitesi', () => d(s, 'para', k)); s.kovala = 0; s.bahisNet = (s.bahisNet || 0) + k - stake;
      bagEkle(s, 'bahis', surpriz ? 9 : 2); d(s, 'mood', surpriz ? 10 : 4);
      return surpriz ? `[[Sürpriz]] tuttu: +${TL(k)}! Ellerin titriyor. Ses: "Sistemi çözdün. Bir daha."` : `Kupon tuttu: +${TL(k)}. "Gördün mü, [[banko]]ydu."`;
    }
    s.kovala = (s.kovala || 0) + 1; s.bahisNet = (s.bahisNet || 0) - stake; d(s, 'mood', -4);
    return sec(s, ['90+3\'te yenen golle [[kombine]] yattı.', 'Tek maç kaldı, tek maç. Kırmızı kart, kupon yattı.', '[[Banko]] dediğin maç berabere bitti.', '[[Canlı bahis]]te son dakika [[oran]] döndü. Kayıp.', 'Altı maçın beşi tuttu. Beşi. "Az kaldı."', `${s.faz === 'gun' ? 'Kore' : 'Gece üçte Kore'} ikinci liginde bir maça bastın. Kim olduklarını bile bilmiyorsun.`]);
  }
  function ozelKullanim(s, M, agir, satirlar) {
    if (M === 'bahis') {
      const stake = r1(geceFiyat(s, agir ? 'u' : 'k', 'bahis') * (s._karisimVar ? 1.6 : 1) * (1 + 0.35 * Math.min(4, s.kovala || 0)));
      if (s.kovala >= 2) satirlar.push(`Kaybı kovalıyorsun: kupon büyüdü (${TL(stake)}).`);
      if (s._karisimVar) satirlar.push('Kafan iyiyken kupon büyüdü. Ayık olsan oynamayacağın kadar.');
      satirlar.push(kumarSonuc(s, stake, agir));
      if (((s.bahisNet || 0) < -1500 || s.para < 0) && !s.kisiler.partner.biliyor && !s.partnerGitti) dc(s, 'partner', 'suphe', 4);
      if (agir) { d(s, 'saglik', -1); s.uykusuzGece++; }
    }
    if (M === 'porno') {
      // tırmanış: aynı etki için hep daha uzun, daha yeni; bedeli uyku, dikkat ve yanındaki insan
      const n = s.tirman = Math.min(6, (s.tirman || 0) + (agir ? 1 : 0.5));
      if (agir) d(s, 'mood', -r1(0.5 + n / 3));
      if (n >= 2) { tolEkle(s, 'porno', n * 0.5); satirlar.push(sec(s, ['[[Tırmanış]]: dün yeten bugün yetmedi. Bir saat daha gitti.', '[[Tırmanış]]: aradığın şey artık o değil, bir sonraki. Bir sonraki de o değil.', '[[Tırmanış]]: hız ikiye çıktı, sabır sıfıra indi. Hiçbirini sonuna kadar açmadın.'])); }
      if (n >= 3 && !s.partnerGitti) { dc(s, 'partner', 'bag', -r1(1 + n / 2)); if (rnd(s) < 0.5) satirlar.push(sec(s, ['Deniz elini uzattı, sen uyuyor gibi yaptın.', 'Yatağa döndüğünde Deniz duvara dönmüştü. Uyumuyordu.', 'Deniz sabah sordu: "Benden mi kaçıyorsun?" Cevap vermedin.'])); }
      else if (n >= 3 && s.partnerGitti) satirlar.push('Ekran kapanınca odada bir tek sen kaldın. En sessiz an bu.');
      if (s._karisimVar) satirlar.push('Kafan iyiyken gece uzadı. Ayık olsan çoktan kapatmıştın.');
    }
    if (M === 'ketamin' && agir && rnd(s) < 0.15) {
      const r = rnd(s);
      if (r < 0.4) { d(s, 'saglik', -7); satirlar.push('[[K-deliği]]: saatlerce yerde, bedeninin dışında. Kalktığında dizin morarmıştı.'); }
      else if (r < 0.7) { d(s, 'para', -r1(220 * enf(s))); satirlar.push('[[K-deliği]]: cüzdanın nerede? Hatırlamıyorsun. Taksiye mi bıraktın?'); }
      else { dc(s, 'partner', 'suphe', 10); satirlar.push(D(s, '[[K-deliği]]: Deniz konuşuyordu, sen boşluğa bakıyordun. "Neredesin sen?"', '[[K-deliği]]: telefon çalıyordu, sen ekrana bakıyordun. Arayanın adını okuyamadın.')); }
    }
    if (M === 'xanax' && agir && rnd(s) < 0.32) s.hafiza = true;
    if (M === 'ekstazi') s.cokusGun = s.gun + 2;
  }
  function yeniSabahEtkileri(s, dun, enerji) {
    if (s.cokusGun === s.gun) { d(s, 'mood', -11); d(s, 'istek', 4); s.sabahNot.push('[[Salı çöküşü]]: iki gün önceki o yapay mutluluğun faturası. Her şey gri, sebepsiz ağlamaklısın. (mood −11)'); }
    if (s.madde === 'ekstazi' && (dow(s) === 4 || dow(s) === 5)) { d(s, 'istek', 7); s.sabahNot.push(`${dow(s) === 4 ? 'Hafta sonu yaklaşıyor' : 'Bugün cumartesi'}. Telefonda [[parti]] davetleri birikmiş. (istek +7)`); }
    if (dun.includes('ketamin')) { d(s, 'mood', -3); if (rnd(s) < 0.3) { enerji(-1); s.sabahNot.push('Kopukluk: dünya hâlâ bir camın arkasında gibi. (enerji −1)'); } }
    if (s.durumlar.mesane) d(s, 'mood', -2);
    if (s.hafiza) { s.hafiza = false; const r = rnd(s); let t = '[[Hafıza boşluğu]]: dün gecenin son iki saati yok. ';
      if (r < 0.35 && !s.partnerGitti) { dc(s, 'partner', 'suphe', 8); t += 'Deniz soğuk: "Dün bana söylediklerini hatırlıyor musun?" Hatırlamıyorsun.'; }
      else if (r < 0.65) { d(s, 'para', -r1(160 * enf(s))); t += 'Hesabından gece yarısı bir sipariş geçmiş. Sen mi verdin?'; }
      else { dc(s, 'kaan', 'bag', 3); t += s.kaanOldu ? 'Kaan\'ın eski numarasına uzun, anlamsız sesli mesajlar atmışsın.' : 'Telefonda Kaan\'a attığın uzun, anlamsız sesli mesajlar var.'; }
      s.sabahNot.push(t); }
    if (dun.includes('lirika') && rnd(s) < 0.3) { enerji(-1); s.sabahNot.push('Baş dönmesi ve bulanık görme; merdivende tırabzana tutundun. (enerji −1)'); }
    if (dun.includes('xanax')) { d(s, 'mood', -2); s.sabahNot.push('Kafanda pamuk var; sana söylenenler geçip gidiyor.'); if (s.isVar && !haftaSonu(s)) d(s, 'perf', -2); }
    if (s.tirman) {
      if (dun.includes('porno')) { if (s.tirman >= 2 && s.isVar && !haftaSonu(s)) { d(s, 'perf', -2); s.sabahNot.push('Aynı satırı dört kez okudun. Kafan hâlâ [[kaydırmak]] istiyor. (performans −2)'); } }
      else if (s.seri >= 3) { s.tirman = 0; d(s, 'mood', 3); s.sabahNot.push('Üç gecedir ekran kapalı. [[Tırmanış]] sıfırlandı: küçük şeyler yeniden yetmeye başladı.'); }
    }
    if (s.madde === 'bahis') {
      if (dun.includes('bahis') && s.gun > 1) s.sabahNot.push(`Gözünü açar açmaz sonuçlara baktın. Bahis hesabı: ${(s.bahisNet || 0) >= 0 ? '+' : ''}${TL(r1(s.bahisNet || 0))} (ay başından beri).`);
      if (s.kovala >= 2) s.sabahNot.push('[[Kayıp kovalamak]]: "Bir büyük kupon her şeyi düzeltir." Ses bunu çok seviyor.');
    }
  }
  function gunlukEkonomi(s, satirlar) {
    if (dow(s) === 6) {
      const art = (0.018 + rnd(s) * 0.02) * (perk(s, 'hesapKitap') ? 0.5 : 1); s.enf = Math.round(enf(s) * (1 + art) * 1000) / 1000; s.sonZam = r1(art * 100 * 10) / 10;
      satirlar.push(`Haftalık zam: market, ulaşım ve sokaktaki her şey %${s.sonZam} pahalandı.`);
      if (s.kredi) { if (perk(s, 'hesapKitap') && !s.kredi.indirim) { s.kredi.indirim = true; s.kredi.taksit = r1(s.kredi.taksit * 0.85); } etiketli(s, 'Kredi taksiti', () => d(s, 'para', -s.kredi.taksit)); s.kredi.kalan--; satirlar.push(`Kredi taksiti: −${TL(s.kredi.taksit)} (kalan ${s.kredi.kalan})`); if (s.kredi.kalan <= 0) { s.kredi = null; satirlar.push('Kredi bitti. Bir yük kalktı.'); } }
      if (s.yapilandirma) { etiketli(s, 'İcra taksiti', () => d(s, 'para', -200)); s.yapilandirma--; satirlar.push(`İcra yapılandırma taksiti: −${TL(200)}`); if (s.yapilandirma <= 0) { s.haciz = false; satirlar.push('İcra dosyası kapandı.'); } }
    }
    if (dow(s) === 4 && s.borc.nuri > 0 && s.nuriAtla === s.gun) satirlar.push('Nuri amca bu cuma sayfanı açmadı. "Bir hafta," demişti.');
    else if (dow(s) === 4 && s.borc.nuri > 0) { if (s.para >= s.borc.nuri) { etiketli(s, 'Nuri amca, veresiye', () => d(s, 'para', -s.borc.nuri)); satirlar.push(`Nuri amcanın veresiyesini kapattın: −${TL(s.borc.nuri)}`); s.borc.nuri = 0; } else { d(s, 'mood', -3); satirlar.push('Nuri amcanın defteri hâlâ açık. "Olsun evlat, sonra." Utandın.'); } }
    if (s.paraKilit >= s.gun && s.dunKullandi && s.kilitKim) { const c = s.kisiler[s.kilitKim]; if (c && !c.biliyor) { dc(s, s.kilitKim, 'suphe', 7); satirlar.push(`Kartın ${c.ad === 'Annen' ? 'annende' : 'Deniz\'de'} olmasına rağmen bir yolunu buldun. Hesap soracaklar.`); } }
  }
  // ---- yeni eylemler ----
  EYLEMLER.push(
    { id: 'bakkalyemek', yer: 'bakkal', ad: 'Ekmek arası ve ayran', ac: 'Ucuz, karın doyurur ([[HALT]]: aç kalmazsın).', mini: null, kosul: (s) => !s.bugun.includes('yemek'),
      f(s) { const f = r1(15 * enf(s)); d(s, 'para', -f); d(s, 'saglik', 1); d(s, 'mood', 1); s.bugun.push('yemek'); return `${degis(s, 'ekmek', ['Nuri amca beyaz peynirli bir ekmek arası yaptı, yanına ayran.', 'Kaşarlı tost, çift bastırılmış, yanına ayran. Nuri amca: "Yavaş ye, kaçmıyor."', 'Domates, peynir, taze ekmek, ayran. Kaldırımda ayakta yedin.'])} −${TL(f)}`; } },
    { id: 'nuri', yer: 'bakkal', ad: 'Nuri amcayla sohbet', ac: 'Mahallenin hafızası. Yalnızlığa iyi gelir, istek biraz düşer.', mini: null,
      f(s) { s.sosyalTemas = true; d(s, 'mood', 4); d(s, 'istek', -3); return sec(s, NURI_SOZ.concat(D(s, 'Nuri amca: "Senin Deniz geçen gün ekmek almaya geldi. Gözleri yorgundu. Kızı üzme."', 'Nuri amca: "Deniz giderken uğradı, helalleşti. Senin için de bir şey söylemedi. Söylememek de bir şeydir evlat."'))); } },
    { id: 'veresiye', yer: 'bakkal', ad: 'Veresiye yazdır', ac: 'Nuri amca deftere yazar: +2.000₺. Cuma akşamı paran varsa kapanır.', mini: null, kosul: (s) => (s.borc.nuri || 0) < (s.atlas.bakkal >= 4 ? 400 : 200),
      f(s) { d(s, 'para', 200); s.borc.nuri = (s.borc.nuri || 0) + 200; d(s, 'mood', -2); return degis(s, 'veresiye', ['Nuri amca kalın, kareli defteri açtı, adının yanına yazdı: "İki bin. Acelesi yok evlat." [[Veresiye]] defterinde adın büyüyor.', 'Nuri amca kalemi kulağının arkasından aldı, sayfanı buldu. Artık çok kolay buluyor.', '"Yaz amca," dedin. "Yazdım evlat," dedi. İkiniz de deftere bakmadınız.']); } },
    { id: 'kazikazan', yer: 'bakkal', ad: 'Kazı kazan al', ac: '"Belki bu sefer." Ufak bir kumar; alışkanlık yapar.', mini: null, kosul: (s) => s.madde !== 'bahis',
      f(s) { const f = r1(10 * enf(s)); d(s, 'para', -f); bagEkle(s, 'bahis', 5); if (rnd(s) < 0.17) { const w = sec(s, [15, 30, 80]); d(s, 'para', w); d(s, 'mood', 5); bagEkle(s, 'bahis', 4); return `Kazandın: +${TL(w)}. İçinde tanıdık bir kıpırtı. Ses: "Bak, şanslısın."`; } d(s, 'mood', -1); return `Boş çıktı. −${TL(f)}. ${degis(s, 'kazi', ['İçinden bir ses "bir tane daha" dedi.', 'Tırnağında gümüş tozu kaldı.', 'İki aynı rakam, üçüncüsü yok. Bilerek yapıyorlar sanki.'])}`; } },
    { id: 'iddaa', yer: 'bakkal', ad: 'Gündüz kuponu yap', ac: 'İstek düşer; ama kaybedersen akşam [[kayıp kovalama]] başlar.', mini: null, kosul: (s) => s.madde === 'bahis' && s.para > 0 && !s.bugun.includes('kupon'),
      f(s) { const st = r1(geceFiyat(s, 'k', 'bahis') * 0.6); d(s, 'para', -st); d(s, 'istek', -8); bagEkle(s, 'bahis', 2); return `Nuri amcanın tezgâhında [[iddaa]] kuponu: −${TL(st)}. ` + kumarSonuc(s, st, false); } },
    { id: 'kurye', yer: 'tel', ad: 'Kurye vardiyası', ac: '1 enerji. Motorla paket taşı: hızlı para, yağmurda daha çok para ve daha çok risk.', mini: null,
      f(s) { const y = s.hava === 'yagmur' || s.hava === 'kar'; const g = r1((170 + rnd(s) * 90) * (y ? 1.3 : 1) * enf(s)); d(s, 'para', g); d(s, 'saglik', -2); d(s, 'mood', -2);
        if (rnd(s) < (y ? 0.14 : 0.07)) { d(s, 'saglik', -10); const t = r1(200 * enf(s)); d(s, 'para', -t); return `Islak zeminde motor kaydı. Dirsek kanadı, ayna kırıldı. Kazanç +${TL(g)}, tamir −${TL(t)}.`; }
        return sec(s, [`Dört saat, on yedi paket, bir sürü "kapıya bırakın". +${TL(g)}`, `${s.hava === 'yagmur' ? 'Yağmur' : s.hava === 'kar' ? 'Kar, buz' : 'Korna'}, trafik, asansörsüz beşinci kat. +${TL(g)} ve sırtında bir ağrı.`, `Bir müşteri bahşiş bıraktı, biri yıldız kırdı. +${TL(g)}`]); } },
    { id: 'bakiye', yer: 'tel', enerji: 0, ad: 'Bahis hesabına bakiye yükle', ac: 'Üç kuponluk bakiye. Gece kartı kullanmana gerek kalmaz; ama bakiye seni çağırır.', mini: null, kosul: (s) => s.madde === 'bahis' && s.para >= stokFiyat(s),
      f(s) { const f = stokFiyat(s); d(s, 'para', -f); d(s, 'stok', 3); d(s, 'istek', 8); return `Hesaba ${TL(f)} yükledin. "Hoş geldiniz! Yatırımınıza %100 [[bonus]]!" −${TL(f)}`; } },
    { id: 'ekranmola', yer: 'tel', ad: 'Öğle arasında ekrana kaç', ac: 'İstek düşer; ama bir saat gider ve [[tırmanış]] sürer. İş yerinde yapıldığında fark edilebilir.', mini: null, kosul: (s) => s.madde === 'porno' && !s.filtre,
      f(s) { d(s, 'istek', -8); bagEkle(s, 'porno', 2); d(s, 'mood', -2); s.tirman = Math.min(6, (s.tirman || 0) + 0.5); const is = s.isVar && !haftaSonu(s) && s.saat < 18; if (is) { d(s, 'perf', -2); if (!s.kisiler.is.biliyor && rnd(s) < 0.35) { dc(s, 'is', 'suphe', 6); return 'Tuvalette kırk dakika. Çıktığında Emre kapıda bekliyordu: "İyi misin sen?" Telefonu cebine soktun; elin titremiyordu, ama saklıyordu.'; } } return degis(s, 'ekranmola', ['On dakika dedin, bir saat oldu. Çayın soğumuş, çatının altındaki ışık değişmişti.', 'Kapıyı kilitledin, sesi kapattın. Bitince pencereyi açtın; hava aynı havaydı.', 'Kulaklığın bir teki takılıydı, öbürüyle dünyayı dinledin. İkisini de duymadın.']); } },
    { id: 'uyelik', yer: 'tel', enerji: 0, ad: 'Üç gecelik üyelik al', ac: 'Gece ayrıca para çıkmaz; ama açık duran üyelik seni çağırır. Ekstrede "dijital hizmet" yazar.', mini: null, kosul: (s) => s.madde === 'porno' && !s.filtre && s.para >= stokFiyat(s),
      f(s) { const f = stokFiyat(s); etiketli(s, 'Dijital hizmet', () => d(s, 'para', -f)); d(s, 'stok', 3); d(s, 'istek', 8); if (!s.partnerGitti && !s.kisiler.partner.biliyor) dc(s, 'partner', 'suphe', 4); return `−${TL(f)}. "Aramıza hoş geldin! İptal etmek için bizi arayabilirsin." Aranacak bir numara yazmıyordu.`; } },
    { id: 'filtre', yer: 'tel', enerji: 0, ad: 'Ekrana kilit koy', ac: (s) => `Filtreyi kur, şifresini ${s.partnerGitti ? 'annen' : 'Deniz'} belirlesin. Kalıcı: gece kayma riski düşer, istek artışı −1. Neden istediğini soracak.`, mini: null, kosul: (s) => s.madde === 'porno' && !s.filtre && (s.partnerGitti ? s.kisiler.aile.bag >= 30 : s.kisiler.partner.bag >= 35),
      f(s) { s.filtre = true; s.kalici.istekTick -= 1; d(s, 'istek', -6); d(s, 'stok', -s.stok); const k = s.partnerGitti ? 'aile' : 'partner'; dc(s, k, 'bag', 3); if (!s.kisiler[k].biliyor) dc(s, k, 'suphe', 5); return k === 'partner' ? 'Deniz telefonu aldı, bir şifre yazdı, geri verdi. "Ne için?" "Geceleri uyuyabilmek için." Yalan değildi. Ses: "Bir yolunu buluruz." Belki. Ama artık bir kapı var.' : 'Annen gözlüğünü taktı, dört rakam yazdı, elini ekrana siper etti. "Ne bu oğlum?" "Geceleri uyuyamıyorum anne." "Babanın radyosunu da böyle saklardım." Ses sustu.'; } },
    { id: 'kredi', yer: 'tel', enerji: 0, ad: 'İhtiyaç kredisi çek', ac: '+30.000₺ hemen; 8 hafta boyunca her pazar 4.000₺ taksit.', mini: null, kosul: (s) => !s.kredi && !s.krediAlindi && s.gun <= 22,
      f(s) { d(s, 'para', 3000); s.kredi = { kalan: 8, taksit: 400 }; s.krediAlindi = true; return 'Banka uygulaması üç dokunuşta onayladı: "Krediniz hesabınızda." Bu kadar kolay olmamalıydı.'; } },
    { id: 'kilitD', yer: 'tel', enerji: 0, ad: 'Kartını Deniz\'e ver (3 gün)', ac: 'Para kilidi: gece satın almak %35 pahalı, akşam istek −4. Deniz biraz merak eder.', mini: null, kosul: (s) => !s.partnerGitti && s.kisiler.partner.bag >= 35 && !(s.paraKilit >= s.gun),
      f(s) { s.paraKilit = s.gun + 2; s.kilitKim = 'partner'; dc(s, 'partner', 'bag', 3); if (!s.kisiler.partner.biliyor) dc(s, 'partner', 'suphe', 4); d(s, 'istek', -4); s.kilitSay = (s.kilitSay || 0) + 1; return s.kilitSay === 1 ? 'Deniz kartı aldı, cüzdanına koydu. "Neden?" diye sordu. "Kendimden korumak için," dedin. Sustu, sonra elini tuttu.' : degis(s, 'kilitD', ['Deniz elini uzattı, kartı verdin. Bu sefer sormadı; sadece "tamam" dedi.', 'Kartı masaya koydun. Deniz çantasına attı: "Üç gün." Üç gün.']); } },
    { id: 'kilitA', yer: 'tel', enerji: 0, ad: 'Kartını annene emanet et (3 gün)', ac: 'Para kilidi: gece satın almak %35 pahalı, akşam istek −4. Annen soru sorar.', mini: null, kosul: (s) => (s.partnerGitti || s.kisiler.partner.bag < 35) && s.kisiler.aile.bag >= 30 && !(s.paraKilit >= s.gun),
      f(s) { s.paraKilit = s.gun + 2; s.kilitKim = 'aile'; dc(s, 'aile', 'bag', 3); if (!s.kisiler.aile.biliyor) dc(s, 'aile', 'suphe', 5); d(s, 'istek', -4); return 'Annen kartı buzdolabının üstündeki kavanoza koydu. "Ne oluyor oğlum?" "Biriktirmek istiyorum anne."'; } },
    { id: 'engel', yer: 'tel', enerji: 0, ad: 'Bahis sitelerinden kendini engelle', ac: (s) => (s.madde === 'bahis' ? 'Kalıcı: gece kupon %50 pahalı (yeni site, aracı hesap), istek artışı kalıcı −1.' : 'Kalıcı: telefondan bir daha kupon yapamazsın. Bahis bağı geriler.'), mini: null, kosul: (s) => (s.madde === 'bahis' || (s.bag.bahis || 0) >= 10) && !s.bahisEngel,
      f(s) { s.bahisEngel = true; if (s.madde !== 'bahis') { bagEkle(s, 'bahis', -8); d(s, 'mood', 2); return 'Bankana "kumar sitelerine ödeme engeli" talimatı verdin, uygulamayı sildin. Daha büyümeden bir kapı kapandı.'; } s.kalici.istekTick -= 1; d(s, 'istek', -6); return 'Bankana "kumar sitelerine ödeme engeli" talimatı verdin, uygulamaları sildin. Ses güldü: "Yarın yenisini bulursun." Belki. Ama artık daha zor.'; } },
    { id: 'mhrs', yer: 'tel', enerji: 0, ad: 'MHRS\'den randevu al', ac: 'En erken iki gün sonraya, hafta içine aile hekimi randevusu: o gün hekim ziyareti iki kat etkili.', mini: null, kosul: (s) => !(s.randevu >= s.gun),
      f(s) { s.randevu = s.gun + 2; while (!isGunu(s.randevu)) s.randevu++; return `[[MHRS]] randevusu alındı: ${GUNLER[(s.randevu - 1) % 7]}, 10:40, Aile Sağlığı Merkezi. SMS geldi: "Randevunuza 15 dk önce geliniz."`; } },
    { id: 'sosyalm', yer: 'tel', enerji: 0, ad: 'Sosyal medyada gezin', ac: 'Ne çıkacağı belli olmaz. Ekran yalnızlığı gidermez.', mini: null,
      f(s) { const r = rnd(s);
        if (r < 0.25 && !s.kaanAyik && !s.kaanOldu) { d(s, 'istek', 6); d(s, 'mood', -2); return 'Kaan\'ın [[story]]si: loş ışık, masada bardaklar, "eski kafa". Altına kalp atanlar arasında senin eski numaran. (istek +6)'; }
        if (r < 0.45 && !s.partnerGitti) { dc(s, 'partner', 'bag', 2); d(s, 'mood', 3); return 'Deniz atölyeden bir fotoğraf paylaşmış: yarım bir tuval, mavi lekeler. Kalp attın; birkaç saniye sonra o da sana attı.'; }
        if (r < 0.62) { d(s, 'istek', -4); d(s, 'mood', 3); return 'Ayıklık hesabı paylaşmış: "100. gün. Kimse alkışlamadı, ama ben buradayım." Bir süre ekrana baktın. (istek −4)'; }
        if (r < 0.8) { d(s, 'mood', -4); return 'Eski sınıf arkadaşın evlenmiş, biri ev almış, biri Kanada\'ya gitmiş. Kaydırdıkça küçüldün. (mood −4)'; }
        d(s, 'mood', -2); return 'Bir saat boyunca kedi videosu, kira tartışması, kripto gurusu, yemek tarifi. Hiçbiri kalmadı aklında. Yalnızlık da gitmedi.'; } },
  );
  { const hk = eylem('hekim'); if (hk) { const k0 = hk.kosul; hk.kosul = (s) => s.randevu === s.gun || !k0 || k0(s); const f0 = hk.f; hk.f = function (s, m) { let t = f0.call(this, s, m); if (s.randevu === s.gun) { d(s, 'saglik', 5); d(s, 'istek', -6); s.randevu = null; t += ' Randevulu gittin: doktor acele etmedi, gerçekten dinledi.'; } return t; }; } }
  // ---- sabah niyeti ----
  const NIYETLER = [
    { id: 'erken', ad: 'Erken kalk, sahilde yürü', ac: 'Enerji −1 · sağlık +4 · mood +6 · istek −6', f(s) { s.enerji = Math.max(1, s.enerji - 1); d(s, 'saglik', 4); d(s, 'mood', 6); d(s, 'istek', -6); return 'Sahilde yarım saat: martılar, simitçi, soğuk ve temiz hava.'; } },
    { id: 'sessiz', ad: 'Telefonu sessize al', ac: (s) => `Bugün mesaj ve teklif gelmez · akşam istek −4${D(s, ' · Deniz biraz kırılır', '')}`, f(s) { s.sessizGun = s.gun; if (!s.partnerGitti) dc(s, 'partner', 'bag', -2); return 'Telefonu çekmeceye koydun. Bir saat boyunca elin cebine gitti, sonra unuttun.'; } },
    { id: 'kart', ad: 'Kartı evde bırak', ac: 'Bu gece satın almak %35 pahalı · akşam istek −5', f(s) { return 'Kart masanın üstünde, sen kapıdasın. Cebinde sadece akbil.'; } },
    { id: 'kahve', ad: 'Çift kahve, bir sigara', ac: 'Enerji +1 · sağlık −3 · istek +3', f(s) { s.enerji = Math.min(5, s.enerji + 1); s.enerjiMax = Math.min(5, s.enerjiMax + 1); d(s, 'saglik', -3); d(s, 'istek', 3); return 'Balkonda iki fincan sert kahve. Kalbin hızlandı, gün açıldı.'; } },
    { id: 'kahvalti', ad: 'Deniz\'le kahvaltı', ac: 'Enerji −1 · bağ +5 · mood +4', kosul: (s) => !s.partnerGitti, f(s) { s.enerji = Math.max(1, s.enerji - 1); dc(s, 'partner', 'bag', 5); d(s, 'mood', 4); if (s.dunKullandi && !s.kisiler.partner.biliyor) dc(s, 'partner', 'suphe', 3); return 'Menemen, çay, radyoda eski bir şarkı. Deniz gözlerinin içine baktı.'; } },
    { id: 'plan', ad: 'Akşamı şimdiden planla', ac: 'HALT\'ın akşam etkisi yarıya iner · istek −3', f(s) { d(s, 'istek', -3); return 'Bir kâğıda yazdın: öğlen ye, birini ara, akşam erken yat.'; } },
    { id: 'paragunu', ad: 'Bugün para günü', ac: 'İş geliri +%15 · akşam yorgun ([[HALT]])', kosul: (s) => s.isVar && !haftaSonu(s), f(s) { return 'Bugün kafa iş için çalışacak. Akşamı sonra düşünürsün.'; } },
    { id: 'spor', ad: 'Mahalle spor salonu', ac: (s) => `${TL(r1(35 * enf(s)))} · enerji −1 · mood +8 · sağlık +4 · istek −6`, kosul: (s) => s.para >= 35, f(s) { const f = r1(35 * enf(s)); d(s, 'para', -f); s.enerji = Math.max(1, s.enerji - 1); d(s, 'mood', 8); d(s, 'saglik', 4); d(s, 'istek', -6); return `Kırk dakika ağırlık, on dakika koşu bandı. Ter, nefes, sessizlik. −${TL(f)}`; } },
    { id: 'nefes', ad: 'Beş dakika nefes', ac: 'Bedava · istek −3 · mood +2', f(s) { d(s, 'istek', -3); d(s, 'mood', 2); return 'Dörde kadar say, tut, dörde kadar ver. Ses biraz uzaklaştı.'; } },
    { id: 'uygulama', ad: 'Bahis uygulamasını sil', ac: 'Bu gece kupon %40 pahalı · şimdi istek +4', kosul: (s) => s.madde === 'bahis', f(s) { d(s, 'istek', 4); return 'Uygulamayı sildin. Parmağın üç kez boşluğa dokundu.'; } },
    { id: 'salon', ad: 'Telefonu bu gece salonda şarj et', ac: 'Bu gece kayma riski düşer · şimdi istek +3', kosul: (s) => s.madde === 'porno', f(s) { d(s, 'istek', 3); return 'Bir çalar saat buldun, eski usul, tik tak. Telefonun yeri artık salondaki priz.'; } },
    { id: 'anne', ad: 'Annene sesli mesaj at', ac: 'Aile bağı +3 · yalnızlık azalır', f(s) { dc(s, 'aile', 'bag', 3); s.sosyalTemas = true; return '"Günaydın anne, iyiyim." Kırk saniye sonra: "Allah razı olsun oğlum, sesini duydum ya."'; } },
  ];
  function niyetHazirla(s) {
    s.niyet = null;
    const uygunlar = NIYETLER.filter((n) => !n.kosul || n.kosul(s));
    const L = [];
    while (L.length < 3 && L.length < uygunlar.length) { const n = sec(s, uygunlar); if (!L.includes(n.id)) L.push(n.id); }
    s.niyetSec = L;
  }
  function niyetSecenekleri(s) { return (s.niyetSec || []).map((id) => NIYETLER.find((n) => n.id === id)).filter(Boolean).map((n) => ({ id: n.id, ad: n.ad, ac: typeof n.ac === 'function' ? n.ac(s) : n.ac })); }
  function niyetUygula(s, id) {
    if (s.faz !== 'sabah' || s.niyet) return null;
    const n = NIYETLER.find((x) => x.id === id); if (!n || !(s.niyetSec || []).includes(id)) return null;
    s.niyet = id; const t = n.f(s); log(s, `Günün niyeti: ${n.ad}. ${t}`, 'eylem'); return t;
  }
  // ---- haberler ve banka ----
  const HABERLER = ['Ekmeğe yeni zam kapıda: fırıncılar maliyetleri gösterdi.', 'Metrobüs hattında arıza: Zincirlikuyu\'da uzun kuyruk.', 'Kira artışlarına yeni düzenleme tartışılıyor.', 'Asgari Ücret Tespit Komisyonu toplandı: gözler yeni rakamda.', 'Sahte bahis sitelerine yeni erişim engelleri.', 'Sentetik uyuşturucu operasyonu: 14 gözaltı.', 'Akaryakıta gece yarısı zam.', 'Kuvvetli yağış uyarısı: Avrupa yakasında sağanak.', 'Kredi kartı borçlarına yapılandırma imkânı.', 'Gençler arasında kumar bağımlılığı artıyor: uzmanlar uyarıyor.', 'Yeşilay: 115 YEDAM hattına başvurular arttı.', 'Kurye ücretlerine prim: yoğun saatlerde %30.', 'Derbi haftası: bahis reklamlarına ceza yağdı.', 'Dolar haftaya yükselişle başladı.', 'İstanbul\'da kiralık ev bulmak giderek zorlaşıyor.'];
  function haberler(s) { const L = []; const t = Math.floor((s.gun - 1) / 1); for (let i = 0; i < 4; i++) L.push(HABERLER[(t * 3 + i * 4) % HABERLER.length]); if (s.sonZam) L.unshift(`Bu hafta fiyatlar %${s.sonZam} arttı.`); return L.slice(0, 4); }
  function banka(s) { return { para: r1(s.para), kart: Math.max(0, -r1(s.para)), kredi: s.kredi ? { ...s.kredi } : null, haciz: !!s.haciz, enf: r1((enf(s) - 1) * 1000) / 10, nuri: s.borc.nuri || 0, satici: s.borc.satici || 0, kaan: s.borc.kaan || 0, bahisNet: s.madde === 'bahis' || s.bahisNet ? r1(s.bahisNet || 0) : null, kilit: s.paraKilit >= s.gun ? s.paraKilit - s.gun + 1 : 0 }; }
  // ---- yeni olaylar ----
  OLAYLAR.push(
    { id: 'benzo_nobet', baslik: 'Nöbet', metin: 'İlacı birden kestiğin üçüncü gün, mutfakta bardak elinden düştü. Sonra her şey karardı. Gözünü açtığında yerdeydin, Deniz yanında ağlıyordu.', kosul: () => 0,
      sec: [{ ad: 'Acilde uyan', ac: 'Sakinleştiricileri uzun süre kullandıktan sonra birden kesmek nöbete yol açabilir.', f: (s) => { d(s, 'saglik', -15); d(s, 'mood', -8); const c = s.kisiler.partner; if (!c.biliyor && !s.partnerGitti) { c.biliyor = true; c.suphe = 0; dc(s, 'partner', 'bag', -4); } return 'Doktor: "Bu ilaçları uzun süre kullandıktan sonra birden bırakmak tehlikelidir. Bırakmak istiyorsanız bunu mutlaka doktor gözetiminde, yavaş yavaş yapın. AMATEM size yardımcı olur."'; } }] },
    { id: 'fatura', baslik: 'Doğalgaz faturası', metin: 'Kapının altından fatura: aralık ayı, kombi bütün gün yanmış. Tutar beklediğinin iki katı.', kosul: (s) => (s.gun >= 4 && dow(s) <= 2 ? 0.7 : 0), tekSefer: true,
      sec: [
        { ad: 'Hemen öde', ac: 'Para gider, kafa rahat.', f: (s) => { const f = r1(420 * enf(s)); d(s, 'para', -f); return `Banka uygulamasından ödedin: −${TL(f)}. Kombiyi bir derece kıstın.`; } },
        { ad: 'Deniz\'le böl', ac: 'Yarısı, ama Deniz neden sıkışık olduğunu sorar.', kosul: (s) => !s.partnerGitti, f: (s) => { const f = r1(210 * enf(s)); d(s, 'para', -f); if (!s.kisiler.partner.biliyor) dc(s, 'partner', 'suphe', 4); return `Deniz yarısını gönderdi: "${s.isVar ? 'Maaşın yatmadı mı ya?' : 'Bu ay çok mu sıkışıksın?'}" −${TL(f)}`; } },
        { ad: 'Son güne bırak', ac: 'Şimdilik bir şey olmaz; gecikme faiziyle ödersin.', f: (s) => { const f = r1(470 * enf(s)); s.bekleyenOdeme = (s.bekleyenOdeme || 0) + f; d(s, 'para', -f); d(s, 'mood', -2); return `Gecikme zammıyla otomatik ödeme talimatı verdin: −${TL(f)}.`; } },
      ] },
    { id: 'sms_bonus', baslik: 'Bilinmeyen numara', metin: '"SADECE SİZE ÖZEL 🎁 500₺ DENEME BONUSU! Çevrimsiz, anında çekim. Hemen üye ol 👉 bit.ly/…"', kosul: (s) => (s.gun >= 3 ? (s.madde === 'bahis' ? 1.6 : 0.5) : 0),
      sec: [
        { ad: 'Sil', ac: 'Hiçbir şey olmaz.', f: (s) => { if (s.madde === 'bahis') d(s, 'istek', 3); return 'Sildin. On dakika sonra aynısı başka numaradan geldi.'; } },
        { ad: 'Numarayı engelle, şikâyet et', ac: 'İstek biraz düşer.', f: (s) => { d(s, 'istek', -3); return 'BTK\'ya şikâyet ettin, numarayı engelledin. Küçük bir zafer.'; } },
        { ad: 'Linke tıkla', ac: 'Merak. Ya da başka bir şey.', f: (s) => { if (s.madde === 'bahis') { d(s, 'istek', 10); if (rnd(s) < 0.35) { const k = r1(250 * enf(s)); d(s, 'para', -k); return `"Bonus" için kart bilgisi istedi. Girdin. Hesabından ${TL(k)} çekildi; site yok oldu. [[Dolandırıcı]].`; } return 'Site açıldı: rengârenk slotlar, canlı casino, "Hoş geldin VIP". Ses ellerini ovuşturdu. (istek +10)'; } bagEkle(s, 'bahis', 14); d(s, 'istek', 3); return 'Merakla açtın. Rengârenk ekran, "ilk yatırıma %200". Kapattın. Ama aklında kaldı.'; } },
      ] },
    { id: 'dolandirici', baslik: 'Kargo SMS\'i', metin: '"PTT: Gönderiniz gümrükte bekletilmektedir. Teslimat için 49,90₺ ödeme yapınız: ptt-kargo-takip…"', kosul: (s) => (s.gun >= 4 ? 0.45 : 0), tekSefer: true,
      sec: [
        { ad: 'Öde, belki gerçektir', ac: 'Kart bilgisi girersin.', f: (s) => { const k = r1(640 * enf(s)); d(s, 'para', -k); d(s, 'mood', -8); return `Ertesi saat bankadan bildirim: yurt dışında ${TL(k)} harcama. Kartı iptal ettirdin; para gitti.`; } },
        { ad: 'Sil, sahte', ac: 'Adres tuhaf.', f: (s) => { d(s, 'mood', 1); return 'Adreste "ptt" var ama .com değil. Sildin. Annenin telefonuna da bakmak lazım.'; } },
      ] },
    { id: 'metrobus', baslik: 'Metrobüs arızası', metin: 'Durakta yüz kişi, ekranda "arıza nedeniyle seferler gecikmeli". Saat 08:40.', kosul: (s) => (s.isVar && isGunu(s.gun + 1) && s.gun >= 2 ? 0.6 : 0),
      sec: [
        { ad: 'Bekle', ac: 'İşe geç kalırsın.', f: (s) => { d(s, 'perf', -3); d(s, 'mood', -3); return 'Kırk dakika sonra gelen otobüse sardalye gibi bindin. Selin Hanım saate baktı.'; } },
        { ad: 'Taksiye bin', ac: 'Para gider, zamanında varırsın.', f: (s) => { const f = r1(80 * enf(s)); d(s, 'para', -f); return `Taksimetre köprüde coştu: −${TL(f)}. Ama zamanındasın.`; } },
        { ad: 'Yürü ve vapur', ac: 'Sağlık ve mood; biraz gecikme.', f: (s) => { d(s, 'saglik', 2); d(s, 'mood', 3); d(s, 'perf', -1); return 'Vapurda simit, martı, çay. Geç kaldın ama kafan açıldı.'; } },
      ] },
    { id: 'arazam', baslik: 'Ara zam', metin: 'Şirketten e-posta: "Değerli çalışma arkadaşlarımız, enflasyon karşısında maaşlara %12 ara zam yapılmıştır."', kosul: (s) => (s.isVar && dow(s) < 5 && s.gun >= 9 && s.gun <= 20 ? 0.8 : 0), tekSefer: true,
      sec: [{ ad: 'Oh be', ac: 'Maaş +%12.', f: (s) => { s.maas = 1.12; d(s, 'mood', 4); return 'Hesap makinesine vurdun. Zam, son üç ayın enflasyonunun yarısı. Yine de iyi.'; } }] },
    { id: 'aile_grup', baslik: 'Aile WhatsApp grubu', metin: 'Annen sabah sabah "Hayırlı Cumalar" yazılı güllü bir resim atmış. Teyzen altına uzun bir sesli mesaj, eniştem dolar kuru grafiği.', kosul: (s) => (dow(s) === 4 ? 1.4 : 0),
      sec: [
        { ad: '"Amin, size de" yaz', ac: 'Aile bağı +2.', f: (s) => { dc(s, 'aile', 'bag', 2); return 'Annen hemen kalp attı. Teyzen: "Oğlum sen bizi unuttun."'; } },
        { ad: 'Grubu sessize al', ac: 'Huzur.', f: (s) => { d(s, 'mood', 1); return 'Bir yıl boyunca sessize al. Zaten hep sessizdeydi.'; } },
        { ad: 'Enişteye dolar hakkında cevap yaz', ac: 'Mood −4, ama yalnız hissetmezsin.', f: (s) => { d(s, 'mood', -4); s.sosyalTemas = true; dc(s, 'aile', 'bag', 1); return 'Yirmi dakikalık bir tartışma. Kimse ikna olmadı. Yine de konuştunuz.'; } },
      ] },
    { id: 'kripto', baslik: 'Emre\'nin coin\'i', metin: 'Emre telefonu masaya koydu: "Abi bu coin bu hafta on katı yapacak. On bin lira at, ay sonu kira senden çıkar."', kosul: (s) => (s.isVar && dow(s) < 5 && s.gun >= 5 && s.para >= 1000 ? 0.6 : 0), tekSefer: true,
      sec: [
        { ad: 'On bin lira at', ac: 'Kumar gibi. Belki.', f: (s) => { d(s, 'para', -1000); bagEkle(s, 'bahis', 8); if (rnd(s) < 0.4) { d(s, 'para', 2200); d(s, 'mood', 6); return 'İki gün sonra 22.000₺ ile çıktın. Emre: "Demedim mi?" İçinde tehlikeli bir sıcaklık.'; } d(s, 'mood', -8); return 'Coin bir gecede %91 düştü. Telegram grubu kapandı. Emre: "Abi ben de yandım."'; } },
        { ad: 'Geç', ac: 'Paran sende kalır.', f: (s) => { dc(s, 'emre', 'bag', -1); return 'Emre omuz silkti: "Sonra ağlama ama."'; } },
      ] },
    { id: 'icra', baslik: 'e-Vatandaş bildirimi', metin: 'Telefona bildirim: "Hakkınızda icra takibi başlatılmıştır." Kredi kartı borcun bankanın sabrını taşırdı.', kosul: (s) => (s.para < -1800 && !s.haciz && !s.yapilandirma ? 2.5 : 0),
      sec: [
        { ad: 'Yapılandır', ac: 'Altı hafta boyunca haftada 2.000₺.', f: (s) => { s.yapilandirma = 6; d(s, 'para', 900); d(s, 'mood', -4); return 'Bankayla yapılandırma: borcun bir kısmı taksite bağlandı (+9.000₺ nefes), altı hafta 2.000₺.'; } },
        { ad: 'Görmezden gel', ac: 'Maaşın varsa haciz gelir: her ödemenin %25\'i kesilir. Yoksa kapıya memur.', f: (s) => { if (!s.isVar) { d(s, 'para', -150); d(s, 'mood', -8); return 'Birkaç gün sonra kapıda bir memur, elinde tutanak. Televizyonu yazdı; sen çay ikram ettin. Dosya masrafı borcuna eklendi.'; } s.haciz = true; if (!s.kisiler.is.biliyor) dc(s, 'is', 'suphe', 10); return 'Birkaç gün sonra İK\'dan e-posta: "Maaşınıza haciz yazısı geldi." Selin Hanım bir şey demedi. Demesine gerek yoktu.'; } },
      ] },
    { id: 'yedam_ara', baslik: 'YEDAM arıyor', metin: 'Bilinmeyen bir 0212… Açtın: "Merhaba, Yeşilay Danışmanlık Merkezi\'nden arıyorum. Geçenlerde görüşmüştük, nasılsınız?"', kosul: (s) => (s.bugun && s.yedamAradi && s.gun - s.yedamAradi >= 3 && !s.yedamTakip ? 2 : 0), tekSefer: true,
      sec: [
        { ad: 'Konuş', ac: 'İstek −8, mood +4.', f: (s) => { s.yedamTakip = true; d(s, 'istek', -8); d(s, 'mood', 4); return '"Zorlanıyorum," dedin. Ses tonundan anladın: yargılamıyordu. Haftaya yine arayacaklar.'; } },
        { ad: 'Meşgule düşür', ac: 'Hiçbir şey olmaz.', f: (s) => { s.yedamTakip = true; return 'Telefon sustu. Bir süre ekrana baktın.'; } },
      ] },
  );
  { const ye = eylem('yedam'); if (ye) { const f0 = ye.f; ye.f = function (s, m) { s.yedamAradi = s.gun; return f0.call(this, s, m); }; } }
  // ---- yeni mesajlar ----
  MESAJLAR.push(
    { id: 'x_kurye', kim: 'x', adF: () => 'Kurye uygulaması', w: (s) => (s.para < 700 ? 1.2 : 0.4), metin: (s) => (s.hava === 'yagmur' ? '🌧 Yağmur primi: bugün paket başı ek ödeme var. Dikkatli sür.' : s.hava === 'kar' ? '❄️ Kar primi: bugün paket başı ek ödeme var. Yollar kaygan.' : ['⚡ Yoğun saat! Bugün teslimatlarda %30 prim. Vardiyaya katıl.', '⚡ Bölgende kurye az, sipariş çok. Vardiyaya katıl.', '🛵 Seni özledik! Bugün ilk pakette hoş geldin primi var.']),
      cev: [{ ad: 'Tamam', f: () => 'Telefondaki İşler uygulamasından vardiyaya çıkabilirsin.' }] },
    { id: 'x_banka', kim: 'x', adF: () => 'Bankan', w: (s) => (s.para < 0 ? 1.5 : 0), metin: 'Sayın müşterimiz, kredi kartı asgari ödeme tutarınız ödenmemiştir. Gecikme faizi uygulanacaktır.',
      cev: [{ ad: 'Gördüm', f: (s) => { d(s, 'mood', -2); return 'Ekrana baktın. Rakam büyüyor.'; } }] },
    { id: 'x_bahis', kim: 'x', adF: () => '0850…', w: (s) => (s.madde === 'bahis' ? 1.5 : (s.bag.bahis || 0) >= 20 ? 0.6 : 0), metin: ['Bu akşam DERBİ 🔥 Oranlar uçtu! Kayıp iadesi %25, VIP üyelere özel 💎', '⚽ Gecenin BANKO kuponu hazır! Son iki saat ⏰', '🎰 Bedava dönüş hakkın hesabında! Kaçırma 👑'],
      cev: [
        { ad: 'Sil', f: (s) => { d(s, 'istek', 2); return 'Sildin. Ama aklının bir köşesinde kaldı.'; } },
        { ad: 'Aç bak', f: (s) => { d(s, 'istek', 8); bagEkle(s, 'bahis', 3); return 'Oranlara baktın. Sadece baktın. Şimdilik.'; } },
      ] },
    { id: 'p_story', kim: 'partner', w: (s) => (s.partnerGitti || (s.hik && s.hik.sergi) || s.olayTek.deniz_sergi || s.gun < 6 || s.gun > 26 || s.kisiler.partner.bag < 50 ? 0 : 0.8), metin: 'Story\'me baktın mı? Sergi afişi çıktı 🎨 {Cum} açılış!',
      cev: [
        { ad: 'Harika olmuş! Geleceğim', f: (s) => { dc(s, 'partner', 'bag', 3); return 'Deniz: "Söz mü? 🥹"'; } },
        { ad: '👍', f: (s) => { dc(s, 'partner', 'bag', -1); return 'Deniz: "Sadece 👍 mu?"'; } },
      ] },
    { id: 'a_sesli', kim: 'aile', w: (s) => 0.7, metin: ['🎤 Sesli mesaj (1:47): "Oğlum, teyzenlerin oğlu nişanlanıyor, sen ne zaman… neyse. Kendine iyi bak. Kabağı doldurdum, gel al."', '🎤 Sesli mesaj (0:58): "Oğlum, rüyamda seni gördüm, küçüktün, elimi bırakmıyordun. Bir sesini duyayım dedim."', '🎤 Sesli mesaj (3:05): "Oğlum, bu telefonun sesi kısıldı, nasıl açılıyor? Uğrayınca bakarsın. Börek de var."', '🎤 Sesli mesaj (2:12): "Komşu Nermin\'in kızı doktor çıkmış, onu anlatacaktım… Neyse. Yemeğini ye oğlum."'],
      cev: [
        { ad: 'Akşam uğrarım anne', f: (s) => { dc(s, 'aile', 'bag', 3); return 'Annen: "Tamam oğlum. Kapıyı tıklat, zil bozuk."'; } },
        { ad: 'Sesli mesajla cevap ver', f: (s) => { dc(s, 'aile', 'bag', 2); if (s.dunKullandi && !s.kisiler.aile.biliyor) dc(s, 'aile', 'suphe', 3); return 'Sesin biraz kısık çıktı. Annen: "Hasta mısın sen?"'; } },
      ] },
  );
  // ---- yeni hayat hedefi ----
  HAYAT.push({ id: 'borcsuz', ad: 'Borçsuz bir ay sonu', ac: 'Ay sonunda hesabın artıda olsun; kredi, icra, veresiye ve torbacı borcun kalmasın.', ilerleme: (s) => `bakiye ${TL(r1(s.para))} · kredi ${s.kredi ? 'var' : 'yok'} · borç ${TL(r1((s.borc.nuri || 0) + s.borc.satici + s.borc.kaan))}`, ok: (s) => s.para >= 0 && !s.kredi && !s.haciz && !s.yapilandirma && !(s.borc.nuri > 0) && s.borc.satici <= 0 && s.borc.kaan <= 0 });

  /* ================= RPG: nitelikler, deneyim, seviye, yetenekler, geçmiş, huylar, çanta ================= */
  const NITELIK = {
    irade: { ad: 'İrade', ikon: '▲', ac: 'Direnmek, kaymamak, isteğin daha yavaş büyümesi. Düelloda darbeden sonra daha uzun toparlanırsın.' },
    beden: { ad: 'Beden', ikon: '●', ac: 'Sağlığın daha az hasar alması, koşu, kavga, kurye. Düelloda ışığın daha hızlı.' },
    zihin: { ad: 'Zihin', ikon: '◈', ac: 'İş geliri ve performans, satranç, hesap kitap. Düelloda nefesler daha sık gelir.' },
    karizma: { ad: 'Karizma', ikon: '✦', ac: 'İlişkilerde bağın daha hızlı büyümesi, ikna, sahne.' },
    sokak: { ad: 'Sokak', ikon: '◆', ac: 'Daha ucuz fiyatlar, polis ve dolandırıcıdan sıyrılmak.' },
    maske: { ad: 'Maske', ikon: '◐', ac: 'Şüphenin daha yavaş artması, yalanların tutması.' },
  };
  function rpgHazirla(s) {
    if (!s.nit) { s.nit = {}; for (const k of Object.keys(NITELIK)) s.nit[k] = { lv: 3, xp: 0 }; }
    for (const k of Object.keys(NITELIK)) if (!s.nit[k]) s.nit[k] = { lv: 3, xp: 0 };
    if (s.sev == null) { s.sev = 1; s.xp = 0; s.puan = 0; }
    kom(s); s.perkler = s.perkler || []; s.huylar = s.huylar || []; s.canta = s.canta || {}; s.hik = s.hik || {}; s.bildirim = s.bildirim || [];
    if (!s.kisiler.ece) s.kisiler.ece = { id: 'ece', ad: 'Ece', rol: 'Barmen', bag: 15, suphe: 0, biliyor: true, yalan: 0, gor: 0 };
    if (!s.kisiler.nuri) s.kisiler.nuri = { id: 'nuri', ad: 'Nuri amca', rol: 'Bakkal', bag: 45, suphe: 0, biliyor: false, yalan: 0, gor: 0 };
    if (s.grupSay == null) s.grupSay = 0;
    if (s.partnerGitti && s.hik.ihanet) s.hik.ihanet = false;
    return s;
  }
  const att = (s, k) => (s.nit && s.nit[k] ? s.nit[k].lv : 3);
  const perk = (s, id) => !!(s.perkler && s.perkler.includes(id));
  const huy = (s, id) => !!(s.huylar && s.huylar.includes(id));
  const xpEsik = (lv) => 7 + lv * 4;
  const seviyeEsik = (sev) => 20 * sev + 6 * sev * sev;
  function bildir(s, t, tur) { (s.bildirim = s.bildirim || []).push({ t, tur: tur || 'n' }); log(s, t, 'iyi'); }
  function xpVer(s, k, v) {
    if (!s.nit || !v || !s.nit[k]) return;
    const n = s.nit[k]; n.xp += v; s.xp = (s.xp || 0) + v;
    while (n.lv < 10 && n.xp >= xpEsik(n.lv)) { n.xp -= xpEsik(n.lv); n.lv++; bildir(s, `${NITELIK[k].ad} ${n.lv}. seviyeye çıktı.`, 'nit'); }
    if (n.lv >= 10) n.xp = Math.min(n.xp, xpEsik(10));
    while (s.xp >= seviyeEsik(s.sev)) { s.sev++; s.puan++; bildir(s, `Seviye ${s.sev}! Bir yetenek puanın var.`, 'sev'); }
  }
  // merkezi çarpanlar (nitelik 3 = etkisiz)
  function rpgD(s, k, v) {
    if (!s.nit) return v;
    if (k === 'saglik' && v < 0) return v * clamp(1 - 0.04 * (att(s, 'beden') - 3), 0.7, 1.15) * (perk(s, 'saglamBunye') ? 0.85 : 1);
    if (k === 'istek' && v > 0) return v * clamp(1 - 0.03 * (att(s, 'irade') - 3), 0.78, 1.1);
    return v;
  }
  function rpgDc(s, cid, k, v) {
    if (!s.nit) return v;
    if (k === 'suphe' && v > 0) return v * clamp(1 - 0.05 * (att(s, 'maske') - 3), 0.62, 1.15) * (perk(s, 'pokerYuzu') ? 0.85 : 1) * (cid === 'is' && perk(s, 'ciftHayat') ? 0.5 : 1);
    if (k === 'bag' && v > 0) return v * clamp(1 + 0.05 * (att(s, 'karizma') - 3), 0.85, 1.4) * (perk(s, 'tatliDil') ? 1.2 : 1);
    if (k === 'bag' && v < 0 && s._ozurAni && perk(s, 'ozurBilen')) return v * 0.5;
    return v;
  }
  const fiyatK = (s) => clamp(1 - 0.03 * (att(s, 'sokak') - 3), 0.8, 1.06) * (perk(s, 'sokakAkli') ? 0.9 : 1);
  const kaymaK = (s) => clamp(1 - 0.06 * (att(s, 'irade') - 3), 0.55, 1.15) * (perk(s, 'dalgaSorfcu') ? 0.7 : 1) * (huy(s, 'durtusel') ? 1.25 : 1) * (s.madde === 'porno' && s.filtre ? 0.75 : 1) * (s.niyet === 'salon' ? 0.7 : 1);
  function sans(s, k, zor, kavga) {
    let p = 0.5 + (att(s, k) - zor) * 0.12;
    if (k === 'maske' && perk(s, 'hikayeci')) p += 0.15;
    if (kavga && perk(s, 'dovuscu')) p += 0.2;
    if (k === 'karizma' && perk(s, 'tatliDil')) p += 0.05;
    if (k === 'sokak' && perk(s, 'kokuAlan')) p += 0.1;
    return clamp(p, 0.08, 0.95);
  }
  function zar(s, k, zor, kavga) { const p = sans(s, k, zor, kavga), ok = rnd(s) < p; xpVer(s, k, ok ? 4 : 2); return ok; }

  const GECMISLER = {
    plaza: { ad: 'Plaza çalışanı', ac: 'Pazarlamada uzman. Düzenli maaş, düzenli toplantı, düzenli yalan.', nit: { zihin: 4, maske: 4 }, ozet: 'İş var · 12.000₺ · Zihin 4 · Maske 4', f() {} },
    kurye: { ad: 'Motor kuryesi', ac: 'Sabit işin yok; telefonun, motorun ve yağmurun var. Şehrin her sokağını bilirsin.', nit: { beden: 5, sokak: 5, zihin: 2 }, ozet: 'İş yok, kuryelik · 6.500₺ · Beden 5 · Sokak 5', f(s) { s.isVar = false; s.para = 650; s.kuryeci = true; } },
    mezun: { ad: 'Mezun, işsiz', ac: 'Diploma duvarda, CV\'ler cevapsız. Annenin evi yakın, umut uzak.', nit: { zihin: 6, irade: 2 }, ozet: 'İş yok · 4.500₺ · Zihin 6 · annenle yakın', f(s) { s.isVar = false; s.para = 450; s.kisiler.aile.bag += 12; } },
    muzisyen: { ad: 'Bar müzisyeni', ac: 'Gitarınla meyhanelerde çalarsın. Gece hayatı hem ekmeğin hem tuzağın.', nit: { karizma: 6, irade: 2 }, ozet: 'Meyhanede çalarsın · 7.000₺ · Karizma 6', f(s) { s.isVar = false; s.para = 700; s.muzisyen = true; s.kisiler.kaan.bag += 8; s.gitarPratik = 4; } },
    mahalle: { ad: 'Mahallenin çocuğu', ac: 'Bu sokaklarda büyüdün. Herkes seni tanır; Cemo bile. Sanayide gündelik iş bulursun.', nit: { sokak: 7, maske: 2 }, ozet: 'Gündelik iş · 5.000₺ · Sokak 7 · Cemo tanıdık', f(s) { s.isVar = false; s.para = 500; s.kisiler.satici.bag += 22; s.kisiler.kaan.bag += 8; s.kisiler.nuri.bag += 15; } },
  };
  const HUYLAR = {
    sakin: { ad: 'Sakin kafa', iyi: true, ac: 'Başlangıçta istek −10.', f(s) { s.istek = Math.max(5, s.istek - 10); } },
    sosyal: { ad: 'Sosyal kelebek', iyi: true, ac: 'Deniz, annen ve Kaan\'la bağ +8.', f(s) { ['partner', 'aile', 'kaan'].forEach((k) => (s.kisiler[k].bag += 8)); } },
    sporcu: { ad: 'Eski sporcu', iyi: true, ac: 'Beden +2.', f(s) { s.nit.beden.lv += 2; } },
    okur: { ad: 'Kitap kurdu', iyi: true, ac: 'Zihin +1, İrade +1, çantada bir kitap.', f(s) { s.nit.zihin.lv++; s.nit.irade.lv++; s.canta.kitap = 1; } },
    tutumlu: { ad: 'Tutumlu', iyi: true, ac: '+6.000₺ birikim.', f(s) { s.para += 600; } },
    kaygili: { ad: 'Kaygılı', iyi: false, ac: 'Her gece istek biraz daha hızlı artar.', f(s) { s.kalici.istekTick += 1; } },
    durtusel: { ad: 'Dürtüsel', iyi: false, ac: 'Direnirken kayma riski %25 fazla; ama Karizma +1.', f(s) { s.nit.karizma.lv++; } },
    uykusuz: { ad: 'Uykusuz', iyi: false, ac: 'Uyku düzenin bozuk başlar; ama Zihin +1.', f(s) { s.uykusuzGece = 4; s.nit.zihin.lv++; } },
    borclu: { ad: 'Borç batağında', iyi: false, ac: 'Kart borcuyla başlarsın (−15.000₺); karşılığında 1 yetenek puanı.', f(s) { s.para -= 1500; s.puan += 1; } },
    yalniz: { ad: 'Yalnız kurt', iyi: false, ac: 'Herkesle bağ −8; ama İrade +1.', f(s) { ['partner', 'aile', 'kaan'].forEach((k) => (s.kisiler[k].bag -= 8)); s.nit.irade.lv++; } },
  };
  function karakterKur(s, ops) {
    rpgHazirla(s);
    ops = ops || {};
    s.ad = String(ops.ad || '').trim().slice(0, 18);
    const g = GECMISLER[ops.gecmis];
    if (g) { s.gecmis = ops.gecmis; for (const [k, v] of Object.entries(g.nit)) s.nit[k].lv = v; g.f(s); }
    for (const h of (ops.huylar || []).slice(0, 2)) if (HUYLAR[h] && !s.huylar.includes(h)) { s.huylar.push(h); HUYLAR[h].f(s); }
    for (const k of Object.keys(s.nit)) s.nit[k].lv = clamp(s.nit[k].lv, 1, 10);
    for (const c of Object.values(s.kisiler)) c.bag = clamp(c.bag, 0, 100);
    if (!s.isVar && s.hedefHayat === 'terfi') s.hedefHayat = 'borcsuz';
  }
  const YETENEKLER = {
    sadeceBugun: { ad: 'Sadece bugün', nit: ['irade', 4], ac: 'Direndiğin her gece istek ayrıca −4.' },
    dalgaSorfcu: { ad: 'Dalga sörfçüsü', nit: ['irade', 6], ac: 'Direnirken kayma riski %30 daha düşük.' },
    demirIrade: { ad: 'Demir irade', nit: ['irade', 8], ac: 'İsteğin gece artışı kalıcı olarak −1.', al(s) { s.kalici.istekTick -= 1; } },
    kosucu: { ad: 'Koşucu', nit: ['beden', 4], ac: 'Koşu ve yürüyüşte istek ayrıca −3, mood +2.' },
    saglamBunye: { ad: 'Sağlam bünye', nit: ['beden', 6], ac: 'Aldığın her sağlık hasarı %15 daha az.' },
    dovuscu: { ad: 'Sokak dövüşçüsü', nit: ['beden', 7], ac: 'Kavgalarda başarı şansı +%20.' },
    odak: { ad: 'Odak', nit: ['zihin', 4], ac: 'İşten ve kuryeden gelen gelir +%10.' },
    hesapKitap: { ad: 'Hesap kitap', nit: ['zihin', 5], ac: 'Haftalık zam seni yarı yarıya etkiler; kredi taksiti −%15.' },
    kendiniGozle: { ad: 'Kendini gözle', nit: ['zihin', 7], ac: 'HALT\'ın akşam etkisi yarıya iner.' },
    tatliDil: { ad: 'Tatlı dil', nit: ['karizma', 4], ac: 'Bağ artışları +%20; ikna zarlarında +%5.' },
    ozurBilen: { ad: 'Özür dilemeyi bilen', nit: ['karizma', 6], ac: 'İfşa ve itiraf anlarında bağ kaybı yarıya iner.' },
    sahneAdami: { ad: 'Sahne adamı', nit: ['karizma', 7], ac: 'Meyhanede çalabilirsin; açık mikrofonda başarı kolaylaşır.' },
    sokakAkli: { ad: 'Sokak aklı', nit: ['sokak', 4], ac: 'Her alışverişte fiyatlar −%10.' },
    kokuAlan: { ad: 'Koku alan', nit: ['sokak', 6], ac: 'Polis ve dolandırıcıyı önceden sezersin: Sokak zarlarında +%10, çevirme riski yarıya.' },
    tanidikVar: { ad: 'Tanıdık var', nit: ['sokak', 8], ac: 'Cemo borcuna faiz işletmez; tahsilata gelmez.' },
    pokerYuzu: { ad: 'Poker yüzü', nit: ['maske', 4], ac: 'Şüphe artışları ayrıca −%15.' },
    hikayeci: { ad: 'Hikâyeci', nit: ['maske', 6], ac: 'Yalan ve bahane zarlarında +%15.' },
    ciftHayat: { ad: 'Çift hayat', nit: ['maske', 8], ac: 'İşyerinde şüphe yarı hızda artar.' },
  };
  function yetenekAl(s, id) {
    const y = YETENEKLER[id]; if (!y || s.puan < 1 || perk(s, id) || att(s, y.nit[0]) < y.nit[1]) return null;
    s.puan--; s.perkler.push(id); if (y.al) y.al(s); log(s, `Yeni yetenek: ${y.ad}. ${y.ac}`, 'iyi'); return y.ad;
  }
  function yetenekListe(s) { return Object.entries(YETENEKLER).map(([id, y]) => ({ id, ad: y.ad, ac: y.ac, nit: y.nit[0], esik: y.nit[1], var: perk(s, id), acik: att(s, y.nit[0]) >= y.nit[1] })); }
  function karakter(s) {
    return { ad: s.ad, gecmis: s.gecmis ? GECMISLER[s.gecmis].ad : null, sev: s.sev, xp: s.xp, sonraki: seviyeEsik(s.sev), onceki: s.sev > 1 ? seviyeEsik(s.sev - 1) : 0, puan: s.puan,
      nit: Object.entries(NITELIK).map(([k, n]) => ({ id: k, ad: n.ad, ikon: n.ikon, ac: n.ac, lv: att(s, k), xp: s.nit[k].xp, esik: xpEsik(att(s, k)) })),
      huylar: s.huylar.map((h) => ({ id: h, ad: HUYLAR[h].ad, iyi: HUYLAR[h].iyi, ac: HUYLAR[h].ac })) };
  }
  const XP_EYLEM = { calis: [['zihin', 3]], mesai: [['zihin', 3], ['beden', 1]], isara: [['beden', 2], ['sokak', 1]], toparla: [['maske', 3]], emre: [['karizma', 2]], partner: [['karizma', 3]], aileara: [['karizma', 2]],
    dinlen: [['beden', 1]], gitar: [['karizma', 2]], yemek: [['beden', 1]], sat: [['sokak', 1]], kaan: [['karizma', 1], ['sokak', 1]], sponsor: [['irade', 3]], bar: [['karizma', 1]], sahne: [['karizma', 6]],
    grup: [['irade', 4]], terapi: [['irade', 4], ['zihin', 1]], yedam: [['irade', 3]], hekim: [['beden', 1]], amatem: [['irade', 6]], stok: [['sokak', 3]], kos: [['beden', 4]], yuruyus: [['beden', 2], ['irade', 1]], dalga: [['irade', 4]],
    nuri: [['karizma', 2]], veresiye: [['sokak', 1]], kurye: [['beden', 2], ['sokak', 2]], sosyalm: [['maske', 1]], iddaa: [['sokak', 1]], bakkalyemek: [['beden', 1]], mhrs: [['zihin', 1]], kilitD: [['irade', 3]], kilitA: [['irade', 3]], engel: [['irade', 4]], kredi: [['zihin', 1]] };

  /* ---------- Çanta ve ürünler ---------- */
  // aynı küçük teselli üst üste aynı etkiyi vermez
  function bugunKacinci(s, id) { if (!s.kulGun || s.kulGun.gun !== s.gun) s.kulGun = { gun: s.gun }; return (s.kulGun[id] = (s.kulGun[id] || 0) + 1); }
  function yakindaVerdi(s, id) { s.sonVer = s.sonVer || {}; const y = s.sonVer[id] != null && s.gun - s.sonVer[id] < 4; s.sonVer[id] = s.gun; return y; }
  const URUN = {
    simit: { ad: 'Simit', ikon: '🥯', fiyat: 3, yer: 'bakkal', ac: 'Aç kalmazsın (HALT).', kullan(s) { if (!s.bugun.includes('yemek')) s.bugun.push('yemek'); d(s, 'mood', 1); return 'Simiti çayla yedin. Mideye bir şey girince dünya biraz düzeldi.'; } },
    cikolata: { ad: 'Çikolata', ikon: '🍫', fiyat: 6, yer: 'bakkal', ac: 'Mood +3, istek −2. Günde ilki işe yarar.', kullan(s) { const n = bugunKacinci(s, 'cikolata'); if (n > 2) { d(s, 'mood', -1); return 'Miden bulandı. Ses: "Bununla mı oyalanacaksın?"'; } d(s, 'mood', n > 1 ? 1 : 3); d(s, 'istek', n > 1 ? -1 : -2); return n > 1 ? 'İkincisi ilkinin yerini tutmadı.' : 'Şeker beyne ulaştı. Ses bir an sustu.'; } },
    nane: { ad: 'Nane şekeri', ikon: '🍬', fiyat: 4, yer: 'bakkal', ac: 'İstek −3. Ağzın ve elin meşgul. Günde ilki işe yarar.', kullan(s) { const n = bugunKacinci(s, 'nane'); if (n > 2) return 'Dilin uyuştu; artık tadını bile almıyorsun.'; d(s, 'istek', n > 1 ? -1 : -3); return n > 1 ? 'Bir tane daha. Bu sefer daha çabuk bitti.' : 'Ağzında keskin bir nane. Elin cebinde oyalanacak bir şey buldu.'; } },
    enerji: { ad: 'Enerji içeceği', ikon: '🥫', fiyat: 8, yer: 'bakkal', ac: 'Gündüz +1 enerji (günde bir). Sağlık −2, istek +2.', kosul: (s) => s.faz === 'gun' && s.enerjiIcti !== s.gun,
      kullan(s) { s.enerjiIcti = s.gun; s.enerji = Math.min(5, s.enerji + 1); d(s, 'saglik', -2); d(s, 'istek', 2); return 'Kutuyu tek dikişte bitirdin. Kalbin hızlandı, göz kapakların açıldı. (+1 enerji)'; } },
    cicek: { ad: 'Çiçek', ikon: '💐', fiyat: 60, yer: 'bakkal', ac: 'Deniz\'e ver: bağ +6, küçük bir şüphe düşüşü.', kosul: (s) => !s.partnerGitti,
      kullan(s) { if (yakindaVerdi(s, 'cicek')) { dc(s, 'partner', 'bag', 1); if (!s.kisiler.partner.biliyor) dc(s, 'partner', 'suphe', 4); return 'Vazoda geçen günküler duruyordu. Deniz çiçeklere, sonra sana baktı: "Yine mi? Ne oldu?"'; } dc(s, 'partner', 'bag', 6); dc(s, 'partner', 'suphe', -3); d(s, 'mood', 2); xpVer(s, 'karizma', 2); return sec(s, ['Deniz çiçekleri koklayıp sana baktı: "Bir şey mi yaptın?" Güldün. Sonra o da güldü.', 'Çiçekleri eski bir rakı şişesine koydu. İkiniz de o şişeye bakıp bir şey demediniz.', 'Deniz: "Bu ne güzel ya." Yanağını öptü. Bazen bu kadar basit.']); } },
    baklava: { ad: 'Baklava', ikon: '🍯', fiyat: 130, yer: 'bakkal', ac: 'Annene götür: bağ +6, şüphe −4.', kullan(s) { if (yakindaVerdi(s, 'baklava')) { dc(s, 'aile', 'bag', 1); s.sosyalTemas = true; return 'Annen güldü: "Oğlum geçenki bitmedi daha." Yine de çayı koydu.'; } dc(s, 'aile', 'bag', 6); dc(s, 'aile', 'suphe', -4); s.sosyalTemas = true; xpVer(s, 'karizma', 2); return 'Annen kutuyu açınca gözleri doldu: "Ne zahmet ettin oğlum." Çayı demledi, saatlerce oturdunuz.'; } },
    defter: { ad: 'Defter', ikon: '📓', fiyat: 12, yer: 'bakkal', kalici: true, ac: 'Evde "Günlük yaz" eylemi açılır.' },
    kulaklik: { ad: 'Kulaklık', ikon: '🎧', fiyat: 300, yer: 'online', kalici: true, ac: 'Yürüyüş ve koşu mood +3; metrobüs ve kurye çilesi hafifler.' },
    ayakkabi: { ad: 'Koşu ayakkabısı', ikon: '👟', fiyat: 500, yer: 'online', kalici: true, ac: 'Koşuda Beden deneyimi iki kat, sağlık +2.' },
    kitap: { ad: '"Ayık Kalmak" kitabı', ikon: '📘', fiyat: 35, yer: 'online', kalici: true, ac: 'Evde "Kitap oku" eylemi açılır (Zihin, İrade).' },
    satranc: { ad: 'Cep satrancı', ikon: '♟', fiyat: 40, yer: 'online', kalici: true, ac: 'Parkta satrançta Zihin zarına +1.' },
  };
  function urunFiyat(s, id) { const u = URUN[id]; return u ? r1(u.fiyat * enf(s) * (u.yer === 'online' ? 1 : fiyatK(s))) : 0; }
  function urunler(s, yer) { return Object.entries(URUN).filter(([, u]) => u.yer === yer).map(([id, u]) => ({ id, ad: u.ad, ikon: u.ikon, ac: u.ac, fiyat: urunFiyat(s, id), var: s.canta[id] || 0, kalici: !!u.kalici, alinamaz: (u.kalici && s.canta[id] > 0) || s.para < urunFiyat(s, id) })); }
  function satinAl(s, id) {
    const u = URUN[id]; if (!u || s.faz !== 'gun') return null;
    const f = urunFiyat(s, id); if (s.para < f || (u.kalici && s.canta[id])) return null;
    if (id === 'cicek' && s.bakkalKapali) return null;
    etiketli(s, u.ad, () => d(s, 'para', -f)); s.canta[id] = (s.canta[id] || 0) + 1; log(s, `${u.ad} aldın. −${TL(f)}`, 'eylem');
    return `${u.ikon} ${u.ad} çantada. −${TL(f)}`;
  }
  function cantaListe(s) { return Object.entries(s.canta).filter(([id, n]) => n > 0 && URUN[id]).map(([id, n]) => { const u = URUN[id]; return { id, ad: u.ad, ikon: u.ikon, ac: u.ac, n, kalici: !!u.kalici, kullanilir: !u.kalici && (!u.kosul || u.kosul(s)) && (s.faz === 'gun' || s.faz === 'sabah') }; }); }
  function esyaKullan(s, id) {
    const u = URUN[id]; if (!u || u.kalici || !(s.canta[id] > 0) || (u.kosul && !u.kosul(s)) || (s.faz !== 'gun' && s.faz !== 'sabah')) return null;
    s.canta[id]--; const t = u.kullan(s); log(s, t, 'eylem'); return t;
  }

  /* ================= RPG içerik: aktiviteler, hikâye zincirleri, kavga, gözaltı ================= */
  // Olay içinde "o gece kullandın" (kayma) — miktar ya da yöntem yok, sadece sonuç
  function olayKullanim(s, m) {
    m = IC.MADDELER[m] ? m : s.madde;
    if (s.seri >= 3) { s.kayma++; s.sonKayma = s.gun + 1; s.kaymaOncesiSeri = s.seri; s.kaymaYarin = true; }
    s.seri = 0; s.dunKullandi = true; if (!s.dunMaddeler.includes(m)) s.dunMaddeler.push(m);
    if (m === s.madde) s.anaAra = 0;
    { const n = s.geceler.length - 1; if (n >= 0 && s.faz === 'olay') { if (s.geceler[n] === 'd') { s.geceler[n] = 'k'; s.gecelerMadde[n] = ''; s.toplamDiren = Math.max(0, s.toplamDiren - 1); s.toplamKul++; const t = s.tarihce[s.tarihce.length - 1]; if (t && t.g === s.gun) t.t = 'k'; } if (!(s.gecelerMadde[n] || '').split('+').includes(m)) s.gecelerMadde[n] = (s.gecelerMadde[n] ? s.gecelerMadde[n] + '+' : '') + m; } }
    bagEkle(s, m, 4 * IC.MADDELER[m].bagim); tolEkle(s, m, 1.5); s.sonKul[m] = s.gun; s.kumul[m] = (s.kumul[m] || 0) + 1;
    d(s, 'istek', -8); d(s, 'saglik', -3 * IC.MADDELER[m].p.sag); d(s, 'mood', 2);
  }
  function olumZar(s) {
    if (DAVRANIS(s.madde)) return false;
    const yalniz = s.partnerGitti || s.kisiler.partner.bag < 25;
    const p = (yalniz ? 0.3 : 0.07) * clamp(1 - 0.05 * (att(s, 'beden') - 3), 0.6, 1.2);
    return rnd(s) < p;
  }
  const kaanVar = (s) => !s.kaanAyik && !s.kaanOldu;

  EYLEMLER.push(
    // ---- ev ----
    { id: 'yemekyap', yer: 'ev', ad: 'Yemek pişir', ac: (s) => `Markete uğra, mutfağa gir. Sağlık, mood, HALT'ta aç kalmazsın.${D(s, ' Deniz\'in de gönlü olur.', '')}`, mini: null, kosul: (s) => !s.bugun.includes('yemek'), xp: [['beden', 1], ['zihin', 1]],
      f(s) { const f = r1(40 * enf(s)); d(s, 'para', -f); d(s, 'saglik', 4); d(s, 'mood', 4); s.bugun.push('yemek');
        let t = sec(s, ['Mercimek çorbası, pilav, cacık. Annenin tarifini telefonda sordun.', 'Menemen. Soğanlı mı soğansız mı tartışması yine çıktı; soğanlı yaptın.', 'Fırında tavuk ve patates. Ev yemek koktu; uzun zamandır ilk kez.']);
        if (!s.partnerGitti) { dc(s, 'partner', 'bag', 3); s.sosyalTemas = true; t += ' Deniz tabağını sıyırdı.'; } return `${t} −${TL(f)}`; } },
    { id: 'gunluk', yer: 'ev', enerji: 0, ad: 'Günlük yaz', ac: 'Defterine bugünü yaz: istek −4, mood +2. (Defter gerekir.)', mini: null, kosul: (s) => s.canta.defter > 0, xp: [['irade', 3]],
      f(s) { s.gunlukSay = (s.gunlukSay || 0) + 1; d(s, 'istek', -4); d(s, 'mood', 2);
        return sec(s, [...(s.partnerGitti ? ['"Bugün Deniz\'in kupasını yıkadım, yerine koydum. Neden, bilmiyorum."'] : s.kisiler.partner.biliyor ? ['"Deniz bugün \'nasılsın\' diye sordu. İlk kez gerçekten söyledim."'] : ['"Deniz\'e bugün yine yalan söyledim. Yazınca daha büyük görünüyor."']), '"Bugün Ses saat dörtte başladı. Saat altıda hâlâ konuşuyordu. Ben de yazıyorum."', '"Aç, öfkeli, yalnız, yorgun. Bugün üçü vardı. Yazınca biri gitti."', `"${s.seri} gecedir temizim. Ya da değilim. Yazmak yalanı zorlaştırıyor."`]); } },
    { id: 'oku', yer: 'ev', ad: 'Kitap oku', ac: '"Ayık Kalmak"tan bir bölüm. Zihin ve İrade, istek −4.', mini: null, kosul: (s) => s.canta.kitap > 0, xp: [['zihin', 2], ['irade', 2]],
      f(s) { d(s, 'istek', -4); d(s, 'mood', 3); return sec(s, ['Bir bölüm: "İstek bir dalgadır; tepeye çıkar, sonra iner. Her seferinde."', 'Altını çizdiğin cümle: "Bağımlılık yalnızlıkta büyür, bağlantıda küçülür."', 'Kitabı göğsüne koyup tavana baktın. Yazar da senin gibiymiş.']); } },
    // ---- park ----
    { id: 'satranc', yer: 'park', ad: 'Dayılarla satranç', ac: 'Bankta iki emekli: Remzi dayı ve Hikmet bey. Zihin zarı; kaybetsen de mood ve sohbet.', mini: null, kosul: (s) => s.hava !== 'yagmur' && s.hava !== 'kar' && s.saat < 18,
      f(s) { s.sosyalTemas = true; const ok = zar(s, 'zihin', 5 - (s.canta.satranc ? 1 : 0));
        if (ok) { d(s, 'mood', 6); d(s, 'istek', -4); return sec(s, ['Remzi dayının şahını filinle sıkıştırdın. "Vay be! Bu çocukta iş var Hikmet!"', 'Hikmet bey yenilgiyi sigarasını yakarak kabullendi: "Rövanş yarın. Kaçmak yok."']); }
        d(s, 'mood', 2); return sec(s, ['Remzi dayı seni on beş hamlede bitirdi: "Acele ediyorsun evlat. Satrançta da hayatta da."', 'Hikmet bey vezirini aldı, çayını yudumladı: "Kafan başka yerde senin."']); } },
    { id: 'guvercin', yer: 'park', enerji: 0, ad: 'Güvercinlere yem at', ac: 'Bir paket yem. İki dakika sessizlik.', mini: null, xp: [['irade', 1]],
      f(s) { const f = r1(4 * enf(s)); d(s, 'para', -f); d(s, 'mood', 2); d(s, 'istek', -1); return `${degis(s, 'guvercin', ['Güvercinler etrafını sardı. Biri ayakkabının ucuna kondu.', 'Topal bir güvercin hep en son geldi. Ona ayrıca attın.', 'Bir vapur düdüğü hepsini havalandırdı. Kanat sesi, sonra sessizlik.'])} −${TL(f)}`; } },
    // ---- sosyal ----
    { id: 'bilardo', yer: 'sosyal', ad: 'Bilardo / okey masası', ac: 'Masaya biraz para konur. Sokak zarı; kazanırsan cebine, kaybedersen masaya. Küçük kumar da kumardır.', mini: null, kosul: (s) => s.para >= 50,
      f(s) { s.sosyalTemas = true; const st = r1(50 * enf(s)); bagEkle(s, 'bahis', 2); xpVer(s, 'karizma', 1);
        if (zar(s, 'sokak', 5)) { const k = r1(st * 1.8); d(s, 'para', k - st); d(s, 'mood', 5); return sec(s, [`Son siyahı köşeye çaktın. Masadakiler söylene söylene parayı uzattı. +${TL(k - st)}`, `Okeyde çifte gittin, bitirdin. "{{Hilekâr pezevenk|Hilekâr}}," dedi biri gülerek. +${TL(k - st)}`]); }
        d(s, 'para', -st); d(s, 'mood', -2); return sec(s, [`Beyaz top deliğe düştü. "Kusura bakma abi." −${TL(st)}`, `Okeyde son taşı karşındaki bekliyormuş. −${TL(st)}`]); } },
    { id: 'ece', yer: 'sosyal', ad: 'Bar tezgâhında Ece\'yle sohbet', ac: 'Barmen Ece: dövmeli kolları, keskin dili. Sohbet iyi gelir ama bar ortamı isteği kaşır.', mini: null, kosul: (s) => !s.hik.eceSon && s.saat >= 12,
      f(s) { s.sosyalTemas = true; s.hik.ece = (s.hik.ece || 0) + 1; dc(s, 'ece', 'bag', 9); d(s, 'mood', 4); d(s, 'istek', s.hik.eceKarar === 'arkadas' ? -4 : 3); xpVer(s, 'karizma', 2);
        if (s.hik.eceKarar === 'arkadas') return sec(s, ['Ece önüne bir limonata koydu: "Bugün içki yok sana. Ben söyledim." Gülüştünüz.', 'Ece eski sevgilisini anlattı, sen Ses\'i. İkiniz de "aynı herif" dediniz.']);
        return sec(s, ['Ece bardak silerken gözünü senden ayırmadı: "Sen burada içmeyen tek adamsın. Şüpheli."', 'Ece kolundaki dövmeyi gösterdi: bir kırlangıç. "Her gidişte bir tane. Bu üçüncüsü."', '"Bu şehirde herkes bir şeyden kaçıyor," dedi Ece. "Senin kaçtığın ne?"', 'Ece tezgâhın üstünden eğildi: "Kapanışta bir sigara içelim mi? Arka kapıda."']); } },
    { id: 'calgig', yer: 'sosyal', ad: 'Meyhanede çal', ac: 'Gitarla iki set. Bahşiş ve gece ücreti; ama her masada bir kadeh seni bekler.', mini: 'tempo', kosul: (s) => (s.muzisyen || perk(s, 'sahneAdami')) && s.esyalar.includes('gitar') && s.saat >= 12, xp: [['karizma', 4]],
      f(s, m) { const g = r1((200 + rnd(s) * 180) * m * enf(s) * (1 + modlar(s).gelir)); d(s, 'para', g); d(s, 'istek', 5); d(s, 'mood', 4); s.gitarPratik++;
        return sec(s, [`"Gesi Bağları"nı çaldın; masalar eşlik etti. Bir dayı iki yüzlük sıkıştırdı. +${TL(g)}`, `Bir masa "Sezen çal" dedi, öbürü "Barış Manço". İkisini de çaldın. +${TL(g)}`, `Kimse dinlemedi ama para iyiydi. Son şarkıda bir kadın ağladı. +${TL(g)}`]); } },
    // ---- iş ----
    { id: 'sunum', yer: 'is', ad: 'Müşteri sunumu yap', ac: 'Haftada bir. Karizma zarı: başarırsan performans ve Selin Hanım\'ın güveni; batırırsan herkesin önünde.', mini: null, kosul: (s) => s.isVar && !haftaSonu(s) && !(s.sonSunum > s.gun - 5),
      f(s) { s.sonSunum = s.gun; const ok = zar(s, 'karizma', 5 + (s.hangover ? 2 : 0));
        if (ok) { d(s, 'perf', 9); dc(s, 'is', 'bag', 6); dc(s, 'is', 'suphe', -6); d(s, 'mood', 6); return 'Sunum bitti, müşteri alkışladı. Selin Hanım koridorda omzuna dokundu: "İşte bu."'; }
        d(s, 'perf', -5); dc(s, 'is', 'suphe', 5); d(s, 'mood', -6); return s.hangover ? 'Slaytlar bulanıktı, sesin titredi. Müşteri saatine baktı. Selin Hanım\'ın yüzündeki ifadeyi unutmayacaksın.' : 'Grafikleri karıştırdın, rakamlar tutmadı. "Bunu tekrar konuşalım," dedi Selin Hanım.'; } },
    { id: 'dedikodu', yer: 'is', enerji: 0, ad: 'Kahve makinesinde dedikodu', ac: 'Ofiste kim ne diyor? Şüphenin nabzını tutarsın.', mini: null, kosul: (s) => s.isVar && !haftaSonu(s), xp: [['maske', 2]],
      f(s) { s.sosyalTemas = true; dc(s, 'emre', 'bag', 2); const su = s.kisiler.is.suphe;
        return su >= 50 ? '"Selin Hanım İK ile senin hakkında konuşuyormuş." Emre sesini alçalttı. Kahve boğazında düğümlendi.' : su >= 25 ? '"Pazartesileri seni hep yorgun görüyorlar abi, dikkat." Emre göz kırptı.' : '"Muhasebedeki Gökhan istifa ediyormuş, kripto zengini olmuş." Kimse senden bahsetmiyor. Şimdilik.'; } },
    // ---- destek ----
    { id: 'gonullu', yer: 'destek', ad: 'Yeni gelenlere çay dağıt', ac: 'Kapıda titreyen yeni yüzler. Onlara bakarken kendini görürsün.', mini: null, kosul: (s) => s.seri >= 5 || (s.hik.adim || 0) >= 1, xp: [['irade', 4], ['karizma', 1]],
      f(s) { d(s, 'istek', -7); d(s, 'mood', 5); dc(s, 'sponsor', 'bag', 3); s.sosyalTemas = true; return sec(s, ['On dokuz yaşında bir çocuk bardağı iki eliyle tuttu: "Abi sen kaç gündür temizsin?" Söyledin. Gözleri büyüdü.', 'Bir kadın kocası için gelmiş. "O gelmedi," dedi. Çayını içip gitti. Kapı aralık kaldı.', 'Yaşlı bir adam: "Kırk yıl içtim. Yetmiş birimde bıraktım. Sen gençsin, çabuk ol."']); } },
    { id: 'nefesatolye', yer: 'destek', ad: 'Nefes ve farkındalık atölyesi', ac: 'Bir saatlik grup çalışması: istek −7, mood +3.', mini: null, xp: [['irade', 3]],
      f(s) { d(s, 'istek', -7); d(s, 'mood', 3); return degis(s, 'nefes', ['Kırk dakika yere uzandın; eğitmen "isteği bir misafir gibi karşılayın" dedi. Misafir geldi, oturdu, gitti.', 'Dört say al, dört say ver. Yanındaki adam uyuyakaldı; sen uyanıktın, ilk kez dingin.', 'Eğitmen "düşünceler geçen arabalar, binmek zorunda değilsiniz" dedi. Birkaçına yine bindin. Olsun.']); } },
    // ---- arka sokak ----
    { id: 'cemoIs', yer: 'riskli', ad: 'Cemo\'nun işi', ac: 'Bir teslimat. Cebine iyi para; ama her seferinde yakalanma ihtimali büyür. TCK 188: ticaret, yıllarca hapis.', mini: null, kosul: (s) => s.hik.cemo === 1 && !s.cemoYok && dow(s) !== 6, xp: [['sokak', 5]],
      f(s) { s.cemoIsSay = (s.cemoIsSay || 0) + 1; const p = clamp(0.08 + 0.025 * s.cemoIsSay - 0.02 * (att(s, 'sokak') - 3) - (perk(s, 'kokuAlan') ? 0.04 : 0), 0.03, 0.4);
        if (rnd(s) < p) { s.bekleyen.push({ olay: 'gozalti' }); d(s, 'mood', -6); return 'Köşeyi dönerken arkanda bir araba yavaşladı. Kalbin kulaklarında. Bu gece eve dönemeyebilirsin.'; }
        const g = r1((650 + rnd(s) * 450) * (1 + modlar(s).gelir)); d(s, 'para', g); d(s, 'mood', -4); d(s, 'istek', 3); if (s.borc.satici > 0) { s.borc.satici = 0; s.borcGun.satici = 0; }
        return sec(s, [`Bir apartman girişi, bir posta kutusu, bir telefon mesajı: "Tamam." +${TL(g)}. Ellerin hâlâ terli.`, `Kasklı bir adam paketi aldı, sana bakmadan gitti. +${TL(g)}. Midende bir taş.`, `Sanayinin arkası, kepengi inik bir dükkân. Kimse konuşmadı. +${TL(g)}`]); } },
    { id: 'riza', yer: 'riskli', ad: 'Rıza abiye yemek götür', ac: 'Köşede karton üstünde yaşayan Rıza abi: eski bir tornacı, eski bir bağımlı. Bir dürüm, biraz sohbet.', mini: null, xp: [['irade', 2], ['karizma', 1]],
      f(s) { const f = r1(25 * enf(s)); d(s, 'para', -f); d(s, 'mood', 3); d(s, 'istek', -2); s.sosyalTemas = true;
        return sec(s, ['Rıza abi dürümü yarıya böldü, yarısını kediye verdi: "Ben de senin gibiydim evlat. Fabrika, ev, kadın, çocuk. Sonra bir akşam, sonra her akşam."', 'Rıza abi: "Kartonun en iyisi buzdolabı kartonu. Kalın. Bunu da öğrenme inşallah."', 'Rıza abi uzun uzun öksürdü: "Bana bakıp korkma. Bana bakıp kaç."', `Rıza abi sana baktı: "Bugün gözlerin temiz. {{Siktir et gerisini|Gerisini boş ver}}, bugün temiz."`]) + ` −${TL(f)}`; } },
  );
  // kurye geçmişi ve odak yeteneği kurye gelirine; koşucu/kulaklık/ayakkabı koşu ve yürüyüşe
  { const e = eylem('kurye'); if (e) { const f0 = e.f; e.f = function (s, m) { const p0 = s.para; const t = f0.call(this, s, m); const dp = s.para - p0; if (dp > 0) { const ek = r1(dp * ((s.kuryeci ? 0.3 : 0) + (perk(s, 'odak') ? 0.1 : 0) + (s.canta.kulaklik ? 0.05 : 0))); if (ek) { d(s, 'para', ek); return t + ` (+${TL(ek)} tecrübe)`; } } return t; }; } }
  for (const id of ['kos', 'yuruyus']) { const e = eylem(id); if (!e) continue; const f0 = e.f; e.f = function (s, m) { let t = f0.call(this, s, m); if (perk(s, 'kosucu')) { d(s, 'istek', -3); d(s, 'mood', 2); } if (s.canta.kulaklik) { d(s, 'mood', 3); t += ' Kulaklıkta eski bir albüm.'; } if (id === 'kos' && s.canta.ayakkabi) { d(s, 'saglik', 2); xpVer(s, 'beden', 4); } return t; }; }
  { const e = eylem('grup'); if (e) { const f0 = e.f; e.f = function (s, m, c) { s.grupSay = (s.grupSay || 0) + 1; return f0.call(this, s, m, c); }; } }
  { const e = eylem('sahne'); if (e) { const k0 = e.kosul; e.kosul = (s) => (perk(s, 'sahneAdami') ? dow(s) === 5 && s.gitarPratik >= 3 && s.esyalar.includes('gitar') && !s.sahneBasari : k0(s)); } }
  // bakkal kapanınca Nuri amcanın eylemleri kalkar
  for (const id of ['bakkalyemek', 'nuri', 'veresiye', 'kazikazan', 'iddaa']) { const e = eylem(id); if (!e) continue; const k0 = e.kosul; e.kosul = (s) => !s.bakkalKapali && (!k0 || k0(s)); }
  { const e = eylem('veresiye'); if (e) { e.kosul = (s) => !s.bakkalKapali && (s.borc.nuri || 0) < (s.hik.nuri === 2 ? 600 : s.atlas.bakkal >= 4 ? 400 : 200); } }

  /* ---------- Hikâye zincirleri ---------- */
  OLAYLAR.push(
    // ===== Nuri amca: dükkân =====
    { id: 'nuri_market', baslik: 'Kepenk yarıya inmiş', metin: 'Nuri amca kepengi yarıya indirmiş, kasada hesap yapıyor. "Karşıya zincir market açılıyor evlat. Kira da iki katına çıktı. Kırk yıl… bilmiyorum artık."', tekSefer: true,
      kosul: (s) => (s.gun >= 5 && s.atlas.bakkal >= 2 && !s.hik.nuri && !s.bakkalKapali ? 3 : 0),
      sec: [
        { ad: '"Yardım ederim amca."', ac: 'Nuri amcanın hikâyesi başlar.', f: (s) => { s.hik.nuri = 1; s.hik.nuriGun = s.gun; dc(s, 'nuri', 'bag', 10); return 'Nuri amca gözlüğünü çıkarıp sildi: "Allah razı olsun. Ama bu iş zor, bilesin."'; } },
        { ad: '"Elden ne gelir ki…"', ac: 'Dükkânın kaderi sana kalmaz.', f: (s) => { s.hik.nuri = -1; s.hik.nuriGun = s.gun; dc(s, 'nuri', 'bag', -4); return 'Nuri amca başını salladı. "Haklısın evlat. Kimin elinden ne gelir."'; } },
      ] },
    { id: 'nuri_defter', baslik: 'Veresiye defteri', metin: 'Nuri amca kalın, yağlı kareli defteri önüne koydu: "Bu mahallede bana borcu olan otuz kişi var. Toplasam kirayı çıkarırım. Ama kimin kapısını çalayım, utanıyorum."', tekSefer: true,
      kosul: (s) => (s.hik.nuri === 1 && s.gun >= s.hik.nuriGun + 2 && !s.bakkalKapali ? 5 : 0),
      sec: [
        { ad: 'Kapı kapı dolaşıp konuşurum', ac: 'Mahalleliyi ikna etmek gerek.', kontrol: ['karizma', 5], f: (s, ok) => { if (ok) { s.hik.nuri = 2; dc(s, 'nuri', 'bag', 15); d(s, 'mood', 6); return 'Üç gün boyunca kapı çaldın. Kimi ağladı, kimi bağırdı; çoğu ödedi. Nuri amca defterin yarısını kırmızı kalemle çizdi.'; } s.hik.nuri = 3; d(s, 'mood', -3); return 'Kapılar yüzüne kapandı. "Sana ne?" dediler. Birkaç bin toplandı; kira için yetmez.'; } },
        { ad: 'Kendi paramla kapatırım (20.000₺)', ac: 'Nuri amca istemeyecek ama…', kosul: (s) => s.para >= 2000, f: (s) => { d(s, 'para', -2000); s.hik.nuri = 2; dc(s, 'nuri', 'bag', 22); d(s, 'mood', 5); return 'Nuri amca zarfı iki kez geri itti. Üçüncüde aldı, yüzünü çevirdi. Omuzları sarsılıyordu.'; } },
        { ad: 'Cemo\'yla konuşurum', ac: 'Sokağın yöntemi. Ama Cemo iyiliği unutmaz.', kosul: (s) => !s.cemoYok, kontrol: ['sokak', 6], f: (s, ok) => { if (ok) { s.hik.nuri = 2; s.cemoIyilik = true; dc(s, 'satici', 'bag', 6); return 'Cemo sigarasını söndürdü: "Mahallenin bakkalına borç takılmaz." İki gün sonra borçlular sırayla dükkândaydı. Nuri amca nedenini sormadı. Sen de söylemedin.'; } s.hik.nuri = 3; dc(s, 'satici', 'bag', -5); return 'Cemo güldü: "Ben tahsilatçı mıyım lan? Kendi borcunu öde önce."'; } },
      ] },
    { id: 'nuri_ayakta', baslik: 'Bakkal ayakta', metin: 'Sabah ekmek almaya indiğinde kepenk sonuna kadar açıktı. Nuri amca vitrine el yazısıyla bir kâğıt asmış: "Kırk birinci yılımız. Mahalleme teşekkürler."', tekSefer: true,
      kosul: (s) => (s.hik.nuri === 2 && s.gun >= s.hik.nuriGun + 5 ? 6 : 0),
      sec: [{ ad: 'İçeri gir', ac: 'Veresiye limitin 6.000₺, bir yetenek puanı.', f: (s) => { s.hik.nuri = 9; s.puan++; dc(s, 'nuri', 'bag', 10); d(s, 'mood', 8); return 'Nuri amca çayını koydu, defteri açtı, senin sayfanı yırttı: "Sen artık bu dükkânın ortağısın evlat. Ortağın veresiyesi olmaz; ama yine de yazarım, alışkanlık." (+1 yetenek puanı)'; } }] },
    { id: 'nuri_kapandi', baslik: 'Kepenk indi', metin: 'Bakkalın camında beyaz bir kâğıt: "DEVREN KİRALIK." Karşıda zincir marketin turuncu tabelası yanıp sönüyor. Nuri amcayı son kez kepengin önünde gördün; elinde bir kutu, içinde tespihleri ve kırk yıllık defterleri.', tekSefer: true,
      kosul: (s) => ((s.hik.nuri === 3 || s.hik.nuri === -1) && s.gun >= s.hik.nuriGun + 6 ? 6 : 0),
      sec: [{ ad: 'Yanına git', ac: 'Bakkal kapanır.', f: (s) => { ayrildi(s, 'nuri'); s.hik.nuri = 8; d(s, 'mood', -8); return 'Nuri amca kutuyu yere koydu, sana sarıldı: "Defterinde adın vardı, sildim. Kendine iyi bak. Bu şehir iyi adamları sevmez." Ertesi gün kepengin önünde kedi bekliyordu.'; } }] },

    // ===== Kaan: yalnız gece =====
    { id: 'kaan_ev', baslik: 'Kaan\'ın evi', metin: 'Kaan aradı, sesi titriyordu: "Lan gel ya. Yalnız kalamıyorum bu gece. Kafam {{sikik|berbat}}, ev üstüme geliyor." Kapıyı açtığında ev bir çöplük; perdeler kapalı, masada boş kutular. Kaan otuz yaşında ama yetmiş gibi.', tekSefer: true,
      kosul: (s) => (s.gun >= 6 && kaanVar(s) && s.kisiler.kaan.bag >= 40 && !s.hik.kaan ? 2.5 : 0),
      sec: [
        { ad: 'Kal, ama kullanma', ac: 'Kaan kullanacak. Sen yanında duracaksın.', kontrol: ['irade', 5], f: (s, ok) => { s.hik.kaan = 1; if (ok) { dc(s, 'kaan', 'bag', 12); s.kaanDavetSay = (s.kaanDavetSay || 0) + 1; d(s, 'istek', 4); return 'Sabaha kadar konuştunuz: babası, ilk işi, ilk ayrılığı. Saat beşte Kaan uyudu. Gitmeden üstüne battaniye örttün. Sabah mesajı: "İlk defa biri benimle kalıp kullanmadı lan."'; } olayKullanim(s, s.kaanMadde || s.madde); dc(s, 'kaan', 'bag', 6); return 'Saat üçte Kaan sana uzattı. "Bir kerecik, eskisi gibi." Eskisi gibi oldu. Sabah onun koltuğunda uyandın; boğazında bir yumru.'; } },
        { ad: 'Onunla kullan', ac: 'Eski günler gibi.', f: (s) => { s.hik.kaan = 2; olayKullanim(s, s.kaanMadde || s.madde); dc(s, 'kaan', 'bag', 8); d(s, 'mood', 3); return 'Eski şarkılar, eski şakalar, eski sen. Saat dörtte Kaan ağlamaya başladı; sen de. Sonra güldünüz. Sonra hiçbir şey.'; } },
        { ad: s0 => (s0.sponsor ? 'Hasan abiyi ara' : 'ALO 191\'i ara, beraber konuşun'), ac: 'Kaan kızacak. Ama bir kapı aralanabilir.', f: (s) => { s.hik.kaan = 1; s.kaanDavetSay = (s.kaanDavetSay || 0) + 2; dc(s, 'kaan', 'bag', -4); xpVer(s, 'karizma', 3); return s.sponsor ? 'Hasan abi yarım saatte geldi, poğaçayla. Kaan önce küfretti, sonra dinledi, sonra Hasan abinin omzunda uyudu. "Perşembe yedi," dedi Hasan abi kapıda. "İkiniz de."' : 'Telefonu hoparlöre aldın. Karşıdaki danışman yavaş, sakin konuştu. Kaan bir süre sustu, sonra "Ben… evet," dedi. Kapanınca sana baktı: "{{Orospu çocuğu|Hain}}," dedi. Ama gülüyordu.'; } },
        { ad: '"Gelemem kanka."', ac: 'Kaan yalnız kalır.', f: (s) => { s.hik.kaan = -1; dc(s, 'kaan', 'bag', -10); d(s, 'mood', -4); return 'Telefonu kapattın. Bir süre ekrana baktın. Sonra yattın. Uyuyamadın.'; } },
      ] },
    { id: 'kaan_gece3', baslik: '03:12', metin: 'Gece 03:12. Kaan\'dan sesli mesaj: önce uzun bir sessizlik, sonra ağır, kopuk bir nefes. "…iyi değilim kanka… nefes…" Sonra hiçbir şey. Aradın: açmıyor.', tekSefer: true,
      kosul: (s) => (s.gun >= 11 && kaanVar(s) && s.hik.kaan && !s.kaanHastane ? 3 : 0),
      sec: [
        { ad: 'Hemen git, 112\'yi ara', ac: 'Yol boyunca 112 hattında kal.', f: (s) => { s.kaanHastane = true; s.hik.kaanKurtardi = true; s.kaanDavetSay = (s.kaanDavetSay || 0) + 2; dc(s, 'kaan', 'bag', 18); d(s, 'mood', -5); d(s, 'saglik', -2); xpVer(s, 'beden', 3); return 'Kapıyı komşuyla omuzlayıp kırdınız. Kaan banyonun önündeydi, dudakları morarmış. 112\'deki ses ne yapacağını adım adım söyledi; sen yaptın. Ambulans dokuz dakikada geldi. Doktor koridorda: "Beş dakika sonra gelseydiniz…" Cümleyi bitirmedi.'; } },
        { ad: 'Sabah bakarım', ac: 'Belki uyumuştur. Belki.', f: (s) => { ayrildi(s, 'kaan'); d(s, 'mood', -26); d(s, 'istek', 12); s.ses.mahvoldun.guc += 6; return 'Sabah sekizde kapısı açıktı; polis ve ambulans içerideydi. Komşu kadın merdivende ağlıyordu. Kaan yalnızdı. Telefonunda son giden mesaj sana: "iyi değilim kanka." Yalnız kullanmak öldürür; o gece biri yanında olsaydı…'; } },
      ] },

    // ===== Deniz: sergi, gece, ev =====
    { id: 'deniz_sergi', baslik: 'Açılış gecesi', metin: 'Cuma akşamı, Karaköy\'de küçük bir galeri: Deniz\'in ilk kişisel sergisi. Beyaz duvarlar, şarap kadehleri, tanımadığın sanatçılar. Deniz kapıda seni bekliyor, elleri titriyor: "Geldin mi? Gerçekten geldin mi?"', tekSefer: true,
      kosul: (s) => (!s.partnerGitti && s.gun >= 7 && dow(s) === 4 && s.kisiler.partner.bag >= 50 && !s.hik.sergi ? 6 : 0),
      sec: [
        { ad: 'Ayık git, yanında dur', ac: 'Her yerde şarap. Her yerde.', kontrol: ['irade', 4], f: (s, ok) => { s.hik.sergi = 1; if (ok) { s.hik.sergiOk = true; dc(s, 'partner', 'bag', 12); dc(s, 'partner', 'suphe', -6); d(s, 'mood', 8); d(s, 'istek', -4); return 'Biri kadeh uzattı: "Teşekkürler, su alayım." Bütün gece Deniz\'in yanındaydın. Bir tablo satıldı. Deniz kalabalığın ortasında sana baktı ve sadece dudaklarıyla "teşekkürler" dedi.'; } olayKullanim(s, 'alkol'); dc(s, 'partner', 'bag', 4); dc(s, 'partner', 'suphe', 8); return 'İlk kadeh "kutlama" içindi. Üçüncüden sonra saymadın. Deniz\'in hocasına aynı fıkrayı iki kez anlattın. Eve dönerken Deniz hiç konuşmadı.'; } },
        { ad: 'Önce "hazırlan", sonra git', ac: 'Kalabalığa kafan iyi girmek.', f: (s) => { s.hik.sergi = 2; if (s.madde === 'bahis') { dc(s, 'partner', 'suphe', 10); dc(s, 'partner', 'bag', -3); return 'Galeride telefon elinde, Kore liginde son dakikaları saydın. Deniz konuşmasını yaparken ekrandan başını kaldırmadın. Gözlerinin içine bakan tek kişi kendi annesiydi.'; } if (s.madde === 'porno') { olayKullanim(s, 'porno'); dc(s, 'partner', 'suphe', 8); dc(s, 'partner', 'bag', -4); return 'Bir saat geç kaldın; "trafik" dedin. Deniz konuşmasını yaparken uykusuz gözlerin tablolardan kayıyordu. Birini bile sonuna kadar göremedin. O fark etti.'; } olayKullanim(s, s.madde); dc(s, 'partner', 'suphe', 12); dc(s, 'partner', 'bag', -2); return 'Gözlerin parlıyordu; çok konuştun, çok güldün. Deniz\'in bir arkadaşı kulağına bir şey fısıldadı. Deniz sana baktı. O bakışı tanıyorsun.'; } },
        { ad: '"İşim çıktı…"', ac: 'Gitmezsin.', f: (s) => { s.hik.sergi = -1; dc(s, 'partner', 'bag', -15); dc(s, 'partner', 'suphe', 6); d(s, 'mood', -6); return 'Gece Deniz\'in story\'sine baktın: kalabalık, alkış, sergi. Sen yoktun. Mesaj yok.'; } },
      ] },
    { id: 'deniz_gece', baslik: 'Kısık ışık', metin: '{geceHava} Deniz ışığı kıstı, plağı değiştirdi, alnını alnına dayadı: "Bu gece hiçbir şey konuşmayalım. Ne iş, ne para, ne sen, ne ben. Sadece biz."', tekSefer: true,
      kosul: (s) => (!s.partnerGitti && s.kisiler.partner.bag >= 68 && s.gun >= 9 && !s.hik.gece ? 2.2 : 0),
      sec: [
        { ad: 'Yanında ol', ac: 'Gerisi ikinizin.', f: (s) => { s.hik.gece = 1; dc(s, 'partner', 'bag', 10); d(s, 'mood', 12); d(s, 'istek', -8); xpVer(s, 'karizma', 2); let t = 'Gerisi ikinizin. Sabah çarşafların arasında, onun saçı yüzünde' + (s.hava === 'yagmur' ? ', yağmur hâlâ yağıyordu' : s.hava === 'kar' ? ', dışarısı bembeyazdı' : ', perdenin arasından ince bir ışık giriyordu') + '. Uzun zamandır ilk kez Ses hiç konuşmadı.';
          if (!s.kisiler.partner.biliyor && s.dunKullandi && !zar(s, 'maske', 5)) { dc(s, 'partner', 'suphe', 10); t += ' Kahvaltıda Deniz sordu: "Gece uykunda bir şeyler sayıyordun. Biri sana para mı borçlu? Sen mi birine?"'; } return t; } },
        { ad: '"Çok yorgunum bu gece."', ac: 'Deniz anlar. Ya da anlar gibi yapar.', f: (s) => { s.hik.gece = -1; dc(s, 'partner', 'bag', -5); d(s, 'mood', -3); return 'Deniz sırtını döndü. "Tamam." ' + (s.hava === 'yagmur' ? 'Yağmur sesi' : 'O sessizlik') + ' bütün gece aranızda kaldı.'; } },
      ] },
    { id: 'deniz_ev', baslik: 'Kahvaltıda bir soru', metin: 'Deniz çay bardağını iki eliyle tuttu: "Burası geçici diyorduk, üç yıl oldu. Daha büyük bir eve çıkalım mı? Kontratta ikimizin adı olsun. Ciddiyim." Gözlerinde bir soru daha var; sormuyor.', tekSefer: true,
      kosul: (s) => (!s.partnerGitti && s.kisiler.partner.bag >= 78 && s.gun >= 16 && !s.hik.ev ? 3 : 0),
      sec: [
        { ad: '"Evet. Ama önce sana anlatmam gereken bir şey var."', ac: 'Her şeyi anlatırsın.', kosul: (s) => !s.kisiler.partner.biliyor, f: (s) => { s.hik.ev = 1; s._ozurAni = true; const t = itiraf(s, 'partner'); s._ozurAni = false; dc(s, 'partner', 'bag', 10); d(s, 'istek', -10); d(s, 'mood', 4); xpVer(s, 'irade', 6); return t + ' Deniz uzun süre sustu. Sonra elini masanın üstünden uzattı: "Tamam. Ama artık yalan yok. Hiç."'; } },
        { ad: '"Evet!"', ac: 'Yeni ev, eski sırlar.', kontrol: ['maske', 6], f: (s, ok) => { s.hik.ev = 2; if (ok || s.kisiler.partner.biliyor) { dc(s, 'partner', 'bag', 10); d(s, 'mood', 8); return 'Deniz boynuna atladı. Akşam ilan sitelerine baktınız: Kurtuluş\'ta balkonlu bir 3+1. Kira korkunç. Ama balkonlu.'; } dc(s, 'partner', 'suphe', 14); dc(s, 'partner', 'bag', 4); return '"Evet" dedin ama sesin bir an tutuldu. Deniz fark etti. "Emin misin?" Emin olmadığını ikiniz de biliyordunuz.'; } },
        { ad: '"Biraz zaman ver."', ac: 'Deniz bekler. Ne kadar, bilinmez.', f: (s) => { s.hik.ev = -1; dc(s, 'partner', 'bag', -7); return 'Deniz başını salladı, bardağı lavaboya bıraktı. Musluk uzun süre açık kaldı.'; } },
      ] },

    // ===== Ece: kapanış saati =====
    { id: 'ece_after', baslik: 'Kapanış saati', metin: 'Saat iki. Sandalyeler masalara kalkmış. Ece önlüğünü çıkardı, saçını topladı: "Benim ev iki sokak ötede. Bir şişe şarap, biraz da {{başka şeyler|başka bir şey}} var. Gelsene." Telefonun titriyor: Deniz, "Uyudun mu?"', tekSefer: true,
      kosul: (s) => ((s.hik.ece || 0) >= 2 && s.kisiler.ece.bag >= 30 && !s.hik.eceKarar ? 4 : 0),
      sec: [
        { ad: 'Git', ac: 'Bir gecelik. Öyle diyorsun.', f: (s) => { s.hik.eceKarar = 'gitti'; s.hik.ihanet = !s.partnerGitti; s.hik.ihanetGun = s.gun; dc(s, 'ece', 'bag', 12); d(s, 'mood', 4); olayKullanim(s, 'alkol'); if (IC.MADDELER[s.madde].sinif === 'uyarici' && s.madde !== 'kokain') bagEkle(s, 'kokain', 6);
          return (s.partnerGitti ? 'Gerisi Ece\'nin loş odasında kaldı. Sabah beşte pencereden şehir griydi; Ece uyurken sırtındaki kırlangıçları saydın. Yedi tane.' : 'Gerisi Ece\'nin loş odasında kaldı. Sabah beşte ayakkabıların elinde, merdivenleri sessizce indin. Deniz\'in mesajı hâlâ okunmamış duruyordu: "Uyudun mu?" Hayır, uyumadın.'); } },
        { ad: 'Teşekkür et, eve git', ac: 'Kapıdan dönmek de bir karar.', f: (s) => { s.hik.eceKarar = 'gitmedi'; xpVer(s, 'irade', 4); dc(s, 'ece', 'bag', -4); if (!s.partnerGitti) dc(s, 'partner', 'bag', 3); return 'Ece güldü, sigarasını yaktı: "' + D(s, 'Sadık adam. Nesli tükeniyor.', 'Kapıdan dönen adam. Nesli tükeniyor.') + ' Git bakalım." ' + (s.hava === 'kar' ? 'Eve yürürken ayakların karda iz bıraktı. ' : 'Eve yürürken yağmur başladı. ') + D(s, 'Deniz uyuyordu; yanına uzandın.', 'Ev karanlıktı. Işığı yaktın, su içtin, yattın.'); } },
        { ad: (s) => D(s, 'Deniz\'den bahset', 'Kendinden bahset'), ac: 'Dürüst bir hayır.', kontrol: ['karizma', 4], f: (s, ok) => { s.hik.eceKarar = ok ? 'arkadas' : 'gitmedi'; xpVer(s, 'irade', 2); if (ok) { dc(s, 'ece', 'bag', 8); return 'Ece bir süre sustu: ' + D(s, '"Şanslı kızmış."', '"Demek sen de toparlanmaya çalışanlardansın."') + ' Sonra sana bir çay koydu, kendi de oturdu. Sabaha kadar konuştunuz: babaları, kaçışları, şehir. O geceden sonra Ece\'yle gerçek arkadaş oldunuz.'; } dc(s, 'ece', 'bag', -8); return 'Ece gözlerini devirdi: "Tamam, anladım. Kapı orada." Biraz kırgın, biraz rahatlamış çıktın.'; } },
      ] },
    { id: 'ece_ekran', baslik: 'Ekran görüntüsü', metin: 'Deniz telefonunu yüzüne tuttu. Ekranda Ece\'den bir mesaj: "Dün gece güzeldi 😏 Tokam sende kalmış." Deniz\'in sesi buz gibi: "Açıkla. Şimdi."', tekSefer: true,
      kosul: (s) => (s.hik.ihanet && !s.partnerGitti && s.gun >= s.hik.ihanetGun + 1 ? 5 : 0),
      sec: [
        { ad: 'İtiraf et', ac: 'Bağ ağır yara alır; ama yalan bitmiş olur.', f: (s) => { s.hik.ihanet = false; s._ozurAni = true; dc(s, 'partner', 'bag', -24); s._ozurAni = false; d(s, 'mood', -12); xpVer(s, 'irade', 3); if (s.kisiler.partner.bag < 25) s.bekleyen.push({ olay: 'ayrilik' }); return 'Anlattın. Deniz hiç bağırmadı; bu bağırmaktan kötüydü. Sadece "Neden?" dedi. Cevabın yoktu. O gece kanepede yattın.'; } },
        { ad: '"Müşteri, şaka yapıyor."', ac: 'Büyük yalan.', kontrol: ['maske', 7], f: (s, ok) => { s.hik.ihanet = false; s.kisiler.partner.yalan++; if (ok) { dc(s, 'partner', 'suphe', 8); dc(s, 'partner', 'bag', -4); return 'Ekrana bakmadan, gözlerinin içine bakarak anlattın: bar, müşteri, şaka. Deniz telefonu bıraktı. İnanmadı. Ama yorgundu; inanmaya karar verdi.'; } dc(s, 'partner', 'bag', -30); dc(s, 'partner', 'suphe', 20); d(s, 'mood', -10); if (s.kisiler.partner.bag < 30) s.bekleyen.push({ olay: 'ayrilik' }); return 'Daha cümleyi bitirmeden Deniz güldü; acı, kısa bir gülüş. "Tokasının rengini bile biliyorum. Bana yalan söyleme." Kapıyı çarpıp çıktı.'; } },
        { ad: 'Sus', ac: 'Sessizlik de bir cevap.', f: (s) => { s.hik.ihanet = false; dc(s, 'partner', 'bag', -18); dc(s, 'partner', 'suphe', 12); d(s, 'mood', -8); return 'Hiçbir şey demedin. Deniz telefonu masaya bıraktı, ceketini aldı. "Annemdeyim." Kapı yavaşça kapandı; çarpılsa daha iyiydi.'; } },
      ] },

    // ===== Cemo: eleman =====
    { id: 'cemo_eleman', baslik: 'Cemo\'nun işi', metin: 'Cemo seni dükkânın arkasına çekti, sigara yaktı: "Seni izliyorum. Sokağı biliyorsun, ağzın sıkı. Bana çalış. Haftada birkaç iş, cebine para, {{kimse sikini sallamaz|kimse dokunmaz}}." Arkada, motorun üstünde kasklı biri bekliyor.', tekSefer: true,
      kosul: (s) => (s.gun >= 8 && !s.hik.cemo && !s.cemoYok && (att(s, 'sokak') >= 5 || s.kisiler.satici.bag >= 50 || s.cemoIyilik) ? 2.2 : 0),
      sec: [
        { ad: '"Varım."', ac: 'Arka sokakta "Cemo\'nun işi" açılır. TCK 188: uyuşturucu ticareti, yakalanırsan yıllar.', f: (s) => { s.hik.cemo = 1; dc(s, 'satici', 'bag', 10); d(s, 'istek', 4); return 'Cemo elini sıktı, avucunda bir telefon numarası bıraktı: "Bu hat sadece iş için. Başka bir şey yazarsan kendini yakarsın." Eve dönerken her sivil arabaya baktın.'; } },
        { ad: '"Ben o işlerde yokum."', ac: 'Cemo bozulur.', f: (s) => { s.hik.cemo = -1; dc(s, 'satici', 'bag', -8); return 'Cemo sigarasının külünü silkti: "Sen bilirsin. Kapı bir kere açılır."'; } },
        { ad: 'Polise ihbar et', ac: 'Sokak bunu affetmez. Duyulursa…', kontrol: ['sokak', 6], f: (s, ok) => { s.hik.cemo = -2; if (ok) { cemoGider(s); xpVer(s, 'sokak', 4); return 'İsimsiz bir ihbar. İki gün sonra Cemo\'nun kepengi mühürlüydü. Mahallede kimse kimin söylediğini bilmiyor. Sen biliyorsun; geceleri bunu da biliyorsun.'; } ertele(s, 'cemo_intikam'); return 'İhbar ettin. Ertesi gün Cemo dükkânın önünde seni bekliyordu, gülümseyerek. "Karakolda benim de tanıdığım var, biliyor muydun?"'; } },
      ] },
    { id: 'cemo_cocuk', baslik: 'Barış', metin: 'Cemo: "İşler büyüyor, sana adam lazım. Şu Barış var, işsiz, boşta geziyor. Sen ona öğret." Barış on dokuz yaşında, daha geçen yaz garsonluk arıyordu. Annesi merdiven siliyor; babası yok.', tekSefer: true,
      kosul: (s) => (s.hik.cemo === 1 && (s.cemoIsSay || 0) >= 3 && !s.cemoYok ? 5 : 0),
      sec: [
        { ad: '"Hayır. Barış\'a dokunmayacaksın."', ac: 'Cemo\'ya kafa tutmak.', kontrol: ['karizma', 6], f: (s, ok) => { if (ok) { s.hik.cemo3 = 'ret'; dc(s, 'satici', 'bag', -4); xpVer(s, 'irade', 4); return 'Cemo uzun süre yüzüne baktı. "Tamam. O kalsın." Ertesi gün Barış\'ı parkta gördün; mahalledekilerle top peşindeydi, kahkahası sokağın başından duyuluyordu. İyi.'; } s.hik.cemo = -1; dc(s, 'satici', 'bag', -20); ertele(s, 'cemo_intikam'); return 'Cemo gülümsemedi: "Bana akıl veren adamla çalışmam. Sen de yoksun artık. Ama bil: borç biter, hesap bitmez."'; } },
        { ad: '"Ben bu işten çıkıyorum."', ac: 'Tek yol çıkış.', f: (s) => { s.hik.cemo = -1; dc(s, 'satici', 'bag', -15); xpVer(s, 'irade', 3); if (rnd(s) < 0.4) ertele(s, 'cemo_intikam'); return 'Telefonu çıkardın, Cemo\'nun hattını önünde sildin. "Bitti." Cemo omuz silkti. Arkanı dönünce sırtında bir bakış hissettin.'; } },
      ] },
    { id: 'gozalti', baslik: 'Gözaltı', metin: 'Teslimat noktasında iki sivil. "Narkotik! Yere yat, eller arkada!" Asfalt yüzünde, kelepçe bileklerinde. Karakolda soğuk bir oda, bir masa, bir lamba.', kosul: () => 0,
      sec: [
        { ad: 'Sus, avukat iste', ac: 'Sokağın kuralı. Kanıt yetersizse çıkarsın.', kontrol: ['sokak', 6], f: (s, ok) => { s.sabika = (s.sabika || 0) + 1; d(s, 'para', -1500); d(s, 'mood', -12); dc(s, 'aile', 'suphe', 15); if (!s.partnerGitti) dc(s, 'partner', 'suphe', 15);
          if (ok && s.sabika <= 1) return 'On altı saat. Avukat geldi, dosyaya baktı, savcıyla konuştu. "Delil yetersiz." Sabaha karşı çıktın; cebinde ne telefon ne para kaldı. (Avukat: 15.000₺)';
          if (s.sabika >= 2 || (s.cemoIsSay || 0) >= 5) { s.bitti = sonHesapla(s, 'cezaevi'); s.faz = 'son'; return 'Savcı dosyayı kapattı: "Tutuklama talebiyle hâkimliğe sevk." Ranzada ilk gece, koğuşun ışıkları hiç sönmedi.'; }
          s.ds = s.ds || { bas: s.gun, sonTest: s.gun, tedavi: false, uyari: false }; s.hik.cemo = -1; return 'Hâkim tutuklamadı ama dosya açıldı: adli kontrol, imza, denetim. Cemo\'nun hattı aynı gece kapandı.'; } },
        { ad: 'Cemo\'yu ver', ac: 'Etkin pişmanlık. Serbest kalırsın; sokak unutmaz.', f: (s) => { s.sabika = (s.sabika || 0) + 1; cemoGider(s); s.hik.cemo = -2; d(s, 'mood', -10); ertele(s, 'cemo_intikam'); return 'Adını, dükkânını, saatlerini anlattın. Komiser not aldı: "Etkin pişmanlık. Gidebilirsin." Kapıda durdun: "Gidebilir miyim gerçekten?" Cevap vermedi.'; } },
      ] },
    { id: 'cemo_intikam', baslik: 'Merdiven boşluğu', metin: 'Gece yarısı, apartmanın merdiven boşluğu. Lamba yanmıyor. Aşağıda iki gölge: Cemo\'nun adamları. "{{Ne o lan, ispiyoncu|Ne o, ispiyoncu}}? Konuşalım biraz."', kosul: () => 0,
      sec: [
        { ad: 'Dövüş', ac: 'İki kişiler.', kontrol: ['beden', 7], kavga: true, f: (s, ok) => { if (ok) { d(s, 'saglik', -7); d(s, 'mood', 4); xpVer(s, 'sokak', 3); return 'Birincisinin dizine bastın, ikincisi korkuluğa çarptı. Kaçtılar. Elinin üstü kan; senin değil. Kapıyı kilitleyip yere oturdun; ellerin bir saat titredi.'; } d(s, 'saglik', -24); d(s, 'mood', -12); if (!s.partnerGitti) dc(s, 'partner', 'suphe', 10); return 'Ne olduğunu anlamadan yerdeydin. Tekmeler. Biri kulağına eğildi: "Bir dahakine bıçak." Kaburgaların çatlak, kaşın yarık. Acilde "merdivenden düştüm" dedin.'; } },
        { ad: 'Kaç', ac: 'Arka bahçe, duvar, sokak.', kontrol: ['sokak', 6], f: (s, ok) => { if (ok) { d(s, 'mood', -4); return 'Bodrum kapısından arka bahçeye, oradan duvara. ' + (s.kaanOldu ? 'Sabaha kadar otogarda oturdun, telefon elinde.' : 'Sabaha kadar Kaan\'ın kanepesinde yattın, telefon elinde.'); } d(s, 'saglik', -15); d(s, 'mood', -8); return 'Duvarın üstünde ayağından yakaladılar. Asfalta düştüğün yer hâlâ sızlıyor.'; } },
        { ad: 'Öde (15.000₺)', ac: 'Para konuşur.', kosul: (s) => s.para >= 1500, f: (s) => { d(s, 'para', -1500); d(s, 'mood', -10); return 'Zarfı aldılar, saydılar. "Bu sefer." Merdivenleri çıkarken bacakların seni zor taşıdı.'; } },
      ] },

    // ===== Hasan abi: 12 adım =====
    { id: 'adim1', baslik: 'Birinci adım', metin: 'Toplantının sonunda Hasan abi sana döndü: "Bugün sen konuşacaksın." Yirmi kişi sana bakıyor. Plastik sandalyeler, çay kokusu, floresan ışığı.', tekSefer: true,
      kosul: (s) => (s.sponsor && s.grupSay >= 3 && !s.hik.adim ? 6 : 0),
      sec: [
        { ad: '"Benim adım {ad}. Ben bir bağımlıyım."', ac: 'Kabul. Her şey burada başlar.', f: (s) => { s.hik.adim = 1; d(s, 'istek', -10); d(s, 'mood', 6); xpVer(s, 'irade', 8); return 'Sesin çatladı. Yirmi kişi aynı anda "Merhaba" dedi. Kimse alkışlamadı; kimse yüzünü çevirmedi. Hasan abi çayını tazeledi: "Birinci adım. Bağımlılık karşısında güçsüz olduğunu kabul etmek. Hayat yönetilemez olmuş, değil mi?" Evet.'; } },
        { ad: 'Sadece dinlemek istiyorum', ac: 'Bugün değil.', f: (s) => { s.hik.adim = 0.5; return 'Hasan abi başını salladı: "Dinlemek de bir adım. Ama yürümezsen yol kısalmaz."'; } },
      ] },
    { id: 'adim1b', baslik: 'Birinci adım', metin: 'Hasan abi yine sana döndü. Bu sefer sormadı; sadece bekledi.', tekSefer: true,
      kosul: (s) => (s.sponsor && s.hik.adim === 0.5 && s.grupSay >= 5 ? 6 : 0),
      sec: [{ ad: '"Benim adım {ad}. Ben bir bağımlıyım."', ac: 'Kabul.', f: (s) => { s.hik.adim = 1; d(s, 'istek', -10); d(s, 'mood', 6); xpVer(s, 'irade', 8); return 'Bu sefer sesin çatlamadı. Hasan abi gülümsedi: "Hoş geldin."'; } }] },
    { id: 'adim4', baslik: 'Dördüncü adım: envanter', metin: 'Hasan abi bir defter uzattı: "Dördüncü adım: korkusuz bir envanter. Kime ne yaptın, kime ne yalan söyledin, kimden ne aldın. Hepsini yaz. Kimse okumayacak; sen okuyacaksın."', tekSefer: true,
      kosul: (s) => (s.hik.adim === 1 && s.grupSay >= 6 ? 6 : 0),
      sec: [{ ad: 'Yaz', ac: 'Zor bir gece.', kontrol: ['irade', 5], f: (s, ok) => { s.hik.adim = 4; s.canta.defter = Math.max(1, s.canta.defter || 0); if (ok) { s.puan++; d(s, 'mood', 4); d(s, 'istek', -8); return 'On iki sayfa. Deniz, annen, Selin Hanım, Kaan, Nuri amca. Yazdıkça yazdın. Sabaha karşı defteri kapattığında hafiflemiştin; utanç artık bir listeydi, bir bataklık değil. (+1 yetenek puanı)'; } d(s, 'mood', -6); d(s, 'istek', 4); return 'Üç sayfa yazıp durdun. Kalemi bıraktın, pencereye gittin. Defter masada açık kaldı. Yarım bir envanter; ama bir başlangıç.'; } }] },
    { id: 'adim9', baslik: 'Dokuzuncu adım: telafi', metin: 'Hasan abi: "Dokuzuncu adım. Zarar verdiğin biri var mı? Özür dilemek değil, telafi etmek. Kime gideceksin?"', tekSefer: true,
      kosul: (s) => (s.hik.adim === 4 && s.grupSay >= 9 ? 6 : 0),
      sec: [
        { ad: 'Deniz\'e', ac: 'Her şeyi düzeltmek için değil; doğru olanı yapmak için.', kosul: (s) => !s.partnerGitti, f: (s) => { s.hik.adim = 9; s.puan++; xpVer(s, 'irade', 6); s._ozurAni = true; const t = s.kisiler.partner.biliyor ? (dc(s, 'partner', 'bag', 15), 'Deniz\'e söylediğin her yalanı tek tek saydın. Hiçbirini savunmadın.') : itiraf(s, 'partner'); s._ozurAni = false; dc(s, 'partner', 'bag', 8); return t + ' Deniz uzun süre sustu, sonra: "Bunu yapman… bunu yapman önemli." (+1 yetenek puanı)'; } },
        { ad: 'Annene', ac: 'Bilezik, paralar, yalanlar.', f: (s) => { s.hik.adim = 9; s.puan++; xpVer(s, 'irade', 6); s._ozurAni = true; const t = s.kisiler.aile.biliyor ? (dc(s, 'aile', 'bag', 15), 'Annene bütün o telefonları, bütün "iyiyim"leri anlattın.') : itiraf(s, 'aile'); s._ozurAni = false; dc(s, 'aile', 'bag', 8); return t + ' Annen elini yüzüne koydu: "Ben senin anneninim. Her şeyini bilmek isterim; kötüsünü de." (+1 yetenek puanı)'; } },
        { ad: 'Kaan\'ın mezarına', ac: 'Bazı telafiler yalnız yapılır.', kosul: (s) => s.kaanOldu, f: (s) => { s.hik.adim = 9; s.puan++; xpVer(s, 'irade', 6); d(s, 'mood', 4); d(s, 'istek', -8); return 'Zincirlikuyu\'da, çam ağacının altında. Ona o gece gitmediğini söyledin. Rüzgâr çıktı. Bir şey değişmedi; sen değiştin. (+1 yetenek puanı)'; } },
        { ad: 'Nuri amcaya', ac: 'Veresiye defterindeki adın.', kosul: (s) => !s.bakkalKapali, f: (s) => { s.hik.adim = 9; s.puan++; xpVer(s, 'irade', 4); d(s, 'para', -(s.borc.nuri || 0)); s.borc.nuri = 0; dc(s, 'nuri', 'bag', 15); return 'Defterdeki her borcu kapattın, bir de kutu lokum bıraktın. Nuri amca: "Bunu niye yaptın evlat?" "Adım dokuz, amca." Anlamadı. Gülümsedi. (+1 yetenek puanı)'; } },
      ] },

    // ===== Sokak: sataşma =====
    { id: 'satasma', baslik: 'Kebapçının önü', metin: 'Gece dönüşü, kebapçının önünde iki sarhoş yolunu kesti. Biri omzuna omuz attı: "{{Ne bakıyon lan, gözün mü kaldı|Ne bakıyorsun, sorun mu var}}?" Öbürü çoktan yumruğunu sıkmış.',
      kosul: (s) => (s.gun >= 3 && (s.dunKullandi || s.bugun.includes('bar')) ? (s.dunMaddeler.includes('alkol') ? 1.1 : 0.5) : 0),
      sec: [
        { ad: 'Kafa at', ac: 'Önce vuran kazanır. Çoğu zaman.', kontrol: ['beden', 6], kavga: true, f: (s, ok) => { if (ok) { d(s, 'saglik', -3); d(s, 'mood', 4); xpVer(s, 'sokak', 2); if (rnd(s) < 0.2) { s.sabika = (s.sabika || 0); dc(s, 'aile', 'suphe', 6); return 'Birincisi kaldırıma oturdu, ikincisi kaçtı. Kebapçı polisi aramış; ifade verip çıktın. Gece yarısı karakolda annenin numarasını vermemek için yalvardın.'; } return 'Alnın adamın burnuna oturdu. İkisi de geri çekildi, küfrederek gittiler. Alnında bir şişlik, içinde tuhaf, karanlık bir sevinç.'; } d(s, 'saglik', -16); d(s, 'mood', -8); if (!s.partnerGitti) dc(s, 'partner', 'suphe', 6); const c = r1(90 * enf(s)); d(s, 'para', -c); return `Yumruk çeneni buldu, asfalt sırtını. Kalktığında cüzdanın yoktu (−${TL(c)}). Burnun kan içinde eve yürüdün.`; } },
        { ad: 'Lafla sakinleştir', ac: '"Abi, kusura bakma, iyi akşamlar."', kontrol: ['karizma', 5], f: (s, ok) => { if (ok) { d(s, 'mood', 2); return '"Abi kusura bakma, iyi akşamlar." Adam bir süre baktı, sonra güldü: "İyisin lan sen." Sırtına vurup gitti.'; } d(s, 'saglik', -6); d(s, 'mood', -4); return 'Konuşmaya başladın; tokat konuşmanın ortasında geldi. Kulağın çınladı, adamlar gülerek uzaklaştı.'; } },
        { ad: 'Yürü git', ac: 'Kavga etmemek de bir zafer. Bazen.', f: (s) => { d(s, 'mood', -3); xpVer(s, 'irade', 2); return 'Başını eğip yürüdün. Arkandan "{{siktir git korkak|korkak}}" diye bağırdılar. Eve kadar o kelime kulağında çınladı. Ama eve vardın.'; } },
      ] },
  );
  // ---- Mahalle olayları: her oyunda farklı karışım (tek seferlik, düşük ağırlık) ----
  OLAYLAR.push(
    { id: 'm_kedi', baslik: 'Kayıp kedi', metin: 'Apartman girişine el yazısıyla bir ilan asılmış: "Boncuk kayıp. Beyaz, bir gözü mavi. Kızım çok ağlıyor." Altında dördüncü kattaki Ayşe teyzenin numarası.', tekSefer: true, kosul: (s) => (s.gun >= 3 ? 0.35 : 0),
      sec: [
        { ad: 'Sokakları gez, ara', ac: 'Bir saat. Sokak zarı.', kontrol: ['sokak', 4], f: (s, ok) => { if (ok) { d(s, 'mood', 10); d(s, 'istek', -6); s.sosyalTemas = true; return 'Boncuk\'u bakkalın arkasındaki karton yığınında buldun, titriyordu. Ayşe teyzenin kızı kapıda boynuna sarıldı. O akşam kapına bir tabak sarma bırakıldı.'; } d(s, 'mood', 1); return 'İki saat aradın; kedi yok. Ama Ayşe teyze "Yine de sağ ol evladım" dedi, yüzün kızardı.'; } },
        { ad: 'Paylaş, geç', ac: 'Story\'ne koy.', f: (s) => { d(s, 'mood', 1); return 'İlanı story\'ne koydun. On iki kişi gördü. Kimse yazmadı.'; } },
      ] },
    { id: 'm_toplanti', baslik: 'Apartman toplantısı', metin: 'Yönetici Cevdet bey kapı kapı dolaşıyor: "Akşam sekizde toplantı var. Asansör, çatı, bir de… bazı kokular konusunu konuşacağız."', tekSefer: true, kosul: (s) => (s.gun >= 4 ? 0.4 : 0),
      sec: [
        { ad: 'Git, ağırbaşlı otur', ac: 'Kimin ne bildiğini görürsün.', kontrol: ['maske', 5], f: (s, ok) => { if (ok) { dc(s, 'partner', 'suphe', -3); return 'Toplantıda "koku" meselesi ikinci kattaki kızartmacı komşuya kaldı. Sen asansör aidatına itiraz edip alkış aldın.'; } dc(s, 'aile', 'suphe', 4); dc(s, 'partner', 'suphe', 4); return 'Cevdet bey "Gece geç saatlerde merdivenlerde sesler oluyor" derken sana baktı. Herkes sana baktı.'; } },
        { ad: 'Gitme', ac: 'Aidat zammı da sana kalır.', f: (s) => { const f = r1(150 * enf(s)); d(s, 'para', -f); return `Gitmedin. Ertesi gün kapına not: "Asansör için ek aidat: ${TL(f)}. Katılmayanlar itiraz edemez."`; } },
      ] },
    { id: 'm_dugun', baslik: 'Düğün davetiyesi', metin: 'Kuzenin evleniyor. Davetiyede altın yaldızlı harfler, kına gecesi, düğün salonu. Annen aradı: "Gelirsin değil mi oğlum? Herkes soracak."', tekSefer: true, kosul: (s) => (s.gun >= 6 ? 0.4 : 0),
      sec: [
        { ad: 'Git, ayık kal', ac: 'Masalarda rakı, kapıda halay. İrade zarı.', kontrol: ['irade', 5], f: (s, ok) => { const f = r1(400 * enf(s)); d(s, 'para', -f); dc(s, 'aile', 'bag', 10); s.sosyalTemas = true; if (ok) { d(s, 'mood', 8); return `Çeyreğin fiyatını görünce zarfı seçtin (−${TL(f)}), halaya kalktın, rakıya "sağ ol" dedin. Annen gözünü senden ayırmadı; gururluydu.`; } olayKullanim(s, 'alkol'); dc(s, 'aile', 'suphe', 10); return `Önce zarf (−${TL(f)}), sonra bir duble, sonra masadaki şişe. Gece sonunda enişten seni taksiye bindirdi. Annen hiçbir şey demedi.`; } },
        { ad: '"İşim var anne."', ac: 'Aile kırılır.', f: (s) => { dc(s, 'aile', 'bag', -10); d(s, 'mood', -3); return 'Annen sustu. Sonra: "Peki oğlum. Fotoğrafları gönderirim." Göndermedi.'; } },
      ] },
    { id: 'm_deprem', baslik: 'Sallantı', metin: 'Gece 02:47. Bina bir an sallandı; avize tik tak yaptı, köpekler havladı. Telefonuna bildirim: "4,6 büyüklüğünde deprem." Herkes merdivenlerde.', tekSefer: true, kosul: (s) => (s.gun >= 5 ? 0.25 : 0),
      sec: [
        { ad: 'Sokağa in, komşulara yardım et', ac: 'Yaşlı komşular, çocuklar, karmaşa.', f: (s) => { d(s, 'mood', 3); d(s, 'saglik', -1); s.uykusuzGece++; xpVer(s, 'karizma', 3); xpVer(s, 'beden', 2); return 'Dördüncü kattaki Remziye nineyi koluna takıp indirdin. Sabaha kadar parkta battaniyeler, termoslar, dedikodu. Kimse kimin ne olduğunu sormadı; sadece "iyi misin?"'; } },
        { ad: 'Yatakta kal', ac: '"Bir şey olmaz."', f: (s) => { d(s, 'mood', -4); d(s, 'istek', 5); s.uykusuzGece++; return 'Tavana bakıp sabahı bekledin. Her kamyon geçişinde yüreğin ağzına geldi. Ses: "Bu şehirde zaten her gün ölmüyor musun?"'; } },
      ] },
    { id: 'm_eski', baslik: 'Eski sevgili', metin: 'Metrobüs durağında Zeynep. Üç yıl önce sen "biraz ara verelim" demiştin; aslında içmek için yalnız kalmak istemiştin. Gülümsedi: "Sen hiç değişmemişsin."', tekSefer: true, kosul: (s) => (s.gun >= 7 ? 0.3 : 0),
      sec: [
        { ad: '"Değiştim aslında. Anlatayım mı?"', ac: 'Dürüst bir konuşma. Karizma zarı.', kontrol: ['karizma', 5], f: (s, ok) => { if (ok) { d(s, 'mood', 8); d(s, 'istek', -6); xpVer(s, 'irade', 2); return 'Bir kahve. Ona o yılları anlattın; şaşırmadı. "Biliyordum," dedi. "Ama söylemen iyi geldi." Ayrılırken sarıldı. Bir kapı kapandı; doğru kapandı.'; } d(s, 'mood', -4); return 'Anlatmaya başladın, Zeynep saatine baktı: "Otobüsüm geldi. Kendine iyi bak." Durağın camında kendi yansımana baktın.'; } },
        { ad: 'Kısa kes', ac: '"İyiyim, sen?"', f: (s) => { d(s, 'mood', -2); d(s, 'istek', 3); return '"İyiyim, sen?" "İyiyim." İki yalan, bir metrobüs.'; } },
      ] },
    { id: 'm_cuzdan', baslik: 'Yerde bir cüzdan', metin: 'Kaldırımda kahverengi bir cüzdan. İçinde 24.000₺, bir kimlik, bir de bebek fotoğrafı.', tekSefer: true, kosul: (s) => (s.gun >= 3 ? 0.3 : 0),
      sec: [
        { ad: 'Kimliğe bak, sahibine götür', ac: 'Doğrusu bu.', f: (s) => { d(s, 'mood', 8); xpVer(s, 'irade', 3); const o = rnd(s) < 0.5; if (o) d(s, 'para', 300); return o ? 'Adres iki sokak ötedeydi. Kapıyı açan genç baba ağladı: "Kira parasıydı." Zorla eline üç bin lira sıkıştırdı. (+3.000₺)' : 'Sahibi genç bir kuryeydi. Teşekkür bile edemedi, sadece sarıldı. Gün boyu hafif yürüdün.'; } },
        { ad: 'Parayı al, cüzdanı posta kutusuna at', ac: 'Kimse görmedi. Sen gördün.', f: (s) => { d(s, 'para', 2400); d(s, 'mood', -6); s.ses.mahvoldun.guc += 2; xpVer(s, 'sokak', 2); return 'Para cebinde, cüzdan posta kutusunda. Akşam bebek fotoğrafı aklından çıkmadı. Ses: "Zaten iyi bir insan değildin." (+24.000₺)'; } },
      ] },
    { id: 'm_ilan', baslik: 'İş ilanı', metin: 'Telefonuna bir mesaj: "Merhaba, LinkedIn\'de profilinizi gördük. Yarı zamanlı içerik ve sosyal medya pozisyonu için bu akşam görüntülü görüşmek ister misiniz?"', tekSefer: true, kosul: (s) => (!s.isVar && s.gun >= 5 && s.gun <= 24 ? 0.9 : 0),
      sec: [
        { ad: 'Görüşmeye gir', ac: 'Zihin zarı. Başarırsan iş sahibi olursun.', kontrol: ['zihin', 5], f: (s, ok) => { if (ok) { s.isVar = true; s.perf = 62; s.kisiler.is.bag = 45; s.kisiler.is.suphe = 0; d(s, 'mood', 12); return `Kırk dakikalık görüntülü görüşme. Portföyünü gösterdin, rakamları ezbere söyledin. Kapatmadan önce sordular: "${isGunu(s.gun + 1) ? 'Yarın' : 'Pazartesi'} başlayabilir misiniz?" Artık bir işin var ve Selin Hanım adında yeni bir müdürün.`; } d(s, 'mood', -6); return 'Görüşmede "son iki yıl ne yaptınız?" sorusuna cevap veremedin. "Size döneceğiz." Dönmediler.'; } },
        { ad: 'Boş ver', ac: 'Bu kafayla olmaz.', f: (s) => { d(s, 'mood', -2); return 'Mesajı okundu bıraktın. Ses haklıydı belki. Belki değildi.'; } },
      ] },
    { id: 'm_ece_kriz', baslik: 'Ece arıyor', metin: 'Gece 01:20, Ece: "Uyuyor musun? Dört aydır temizdim biliyor musun, kimseye söylemedim. Bu gece… elimde. Konuş benimle."', tekSefer: true, kosul: (s) => (s.hik && s.hik.eceKarar === 'arkadas' && s.gun >= (s.hik.ihanetGun || 0) + 3 ? 2 : 0),
      sec: [
        { ad: 'Konuş, yanına git', ac: 'Bir başkasını tutmak seni de tutar.', kontrol: ['karizma', 5], f: (s, ok) => { s.hik.eceKriz = ok ? 'kurtuldu' : 'kaydi'; dc(s, 'ece', 'bag', 12); xpVer(s, 'irade', 4); if (ok) { d(s, 'istek', -8); d(s, 'mood', 6); return 'Sabaha kadar Ece\'nin mutfağında çay içtiniz. Elindekini birlikte klozete döktünüz. Gün doğarken güldü: "Sen benim sponsorum musun lan şimdi?"'; } d(s, 'mood', -6); d(s, 'istek', 6); return 'Gittiğinde geç kalmıştın; Ece kanepede, gözleri uzakta. "Özür dilerim," dedi. Battaniyeyi üstüne örttün, sabaha kadar nefesini dinledin.'; } },
        { ad: '"Hasan abinin numarasını vereyim."', ac: 'Kendi yükünü taşıyamıyorsan bu da bir yol.', f: (s) => { s.hik.eceKriz = 'yonlendi'; dc(s, 'ece', 'bag', 4); return 'Ece numarayı aldı. İki gün sonra toplantıda, en arka sandalyede, kapüşonlu biri. Göz göze geldiniz; başını salladı.'; } },
      ] },
  );
  // çevirme: koku alan yeteneği riski yarıya indirir; tanıdık var: Cemo tahsilata gelmez
  { const o = OLAYLAR.find((x) => x.id === 'polis'); if (o) { const k0 = o.kosul; o.kosul = (s) => k0(s) * (perk(s, 'kokuAlan') ? 0.5 : 1) * clamp(1 - 0.06 * (att(s, 'sokak') - 3), 0.6, 1.2); } }
  { const o = OLAYLAR.find((x) => x.id === 'cemo_tahsilat'); if (o) { const k0 = o.kosul; o.kosul = (s) => (perk(s, 'tanidikVar') || s.cemoYok ? 0 : k0(s)); o.sec.push({ ad: 'Kapıyı aç, dövüş', ac: 'Cemo ve adamı.', kontrol: ['beden', 7], kavga: true, f: (s, ok) => { if (ok) { d(s, 'saglik', -8); dc(s, 'satici', 'bag', -10); s.borcGun.satici = s.gun; return 'Kapıyı açar açmaz adamın yakasına yapıştın. Cemo geri çekildi: "Tamam lan, tamam. ' + gunJeton(s, 'CumH') + '." Kapıyı kapattığında dizlerin titriyordu.'; } d(s, 'saglik', -20); s.borc.satici = r1(s.borc.satici * 1.4); return 'Cemo\'nun adamı seni duvara yapıştırdı. Cemo eğildi: "Faiz ikiye katlandı. Bir de dişçi parası."'; } }); } }
  // yalan ve itiraf deneyimi

  /* ================= v16: telefon ve akıllı saat ================= */
  // Yeni alanların hiçbiri zorunlu değildir: eski kayıtta yoksa boş sayılır (hareket, yazdi, skuter, adim, satSec).
  // Anneni aramak telefondan yapılır; doğum günü ve sofra günü ise yanına gidilir, o gün evdeki listede de durur
  const evdeAnne = (s) => ['anne_dogum', 'pazar_yemek'].some((id) => { const g = gorevAktif(s, id); return !!g && g.gun === s.gun; });

  /* ---------- telefondan kupon ---------- */
  const KUPON = 20;
  EYLEMLER.push(
    { id: 'kupon', yer: 'tel', ad: 'Maç arasında kupon yap', ac: (s) => (s.madde === 'bahis' ? 'Bir saat ekrana gömülürsün. İstek düşer; ama kaybedersen akşam [[kayıp kovalama]] başlar.' : `Eğlencesine, ${TL(r1(KUPON * enf(s)))}. Kasa uzun vadede hep kazanır; bahis bağı büyür.`), mini: null, xp: [['sokak', 1]],
      kosul: (s) => !s.bahisEngel && !s.bugun.includes('iddaa') && s.para >= (s.madde === 'bahis' ? 1 : r1(KUPON * enf(s))),
      f(s) {
        if (s.madde === 'bahis') { const st = r1(geceFiyat(s, 'k', 'bahis') * 0.6); d(s, 'para', -st); d(s, 'istek', -8); bagEkle(s, 'bahis', 2); return `Telefonda bir saat [[canlı bahis]]: −${TL(st)}. ` + kumarSonuc(s, st, false); }
        const st = r1(KUPON * enf(s)); d(s, 'para', -st); bagEkle(s, 'bahis', 5);
        if (rnd(s) < 0.39) { const k = r1(st * (1.4 + rnd(s) * 1.2)); d(s, 'para', k); d(s, 'mood', 3); bagEkle(s, 'bahis', 3); s.bahisNet = (s.bahisNet || 0) + k - st; return `Kupon tuttu: +${TL(k)}. ${degis(s, 'kuponT', ['Ekranda konfeti patladı. Uygulama hemen sordu: "Bir tane daha?"', 'Kalbin iki kat attı. Saatin "Koşuyor musun?" diye sordu.', 'Kolay para gibi geldi. Bu his kuponun asıl ödülü, asıl tuzağı da o.'])}`; }
        d(s, 'mood', -3); s.bahisNet = (s.bahisNet || 0) - st;
        return `Kupon yattı: −${TL(st)}. ${degis(s, 'kuponK', ['Bir gol eksik kaldı. Uygulama teselli bonusu yolladı.', 'Doksan artı dörtte yedin golü. "Az kaldı" hissi bir saat gitmedi.', 'Adını bilmediğin bir takım, adını bilmediğin bir ligde seni yaktı.'])}`; } },
    { id: 'saatnefes', yer: 'tel', enerji: 0, ad: 'Saatle nefes al', ac: 'Kolundaki saat ritmi verir, sen uyarsın. Bir dakika sürer. İstek −2, günde bir.', mini: null, xp: [['irade', 1]],
      f(s) { d(s, 'istek', -2); if (s.mood < 50) d(s, 'mood', 1); return degis(s, 'saatnefes', ['Saat bileğine hafifçe dokundu: "Bitti." Omuzların inmişti.', 'Üç uzun nefes. Nabzın birkaç vuruş düştü.', 'Bir dakika hiçbir şey olmadı. İyi gelen de buydu.']); } },
  );

  /* ---------- eşya satışı ---------- */
  const satilik = (s) => s.esyalar.filter((id) => ESYA[id]).map((id) => ({ id, ad: ESYA[id].ad, ikon: ESYA[id].ikon, fiyat: ESYA[id].fiyat, ac: typeof ESYA[id].ac === 'function' ? ESYA[id].ac(s) : ESYA[id].ac }));
  function esyaSat(s, id) { if (!s.esyalar.includes(id)) return null; s.satSec = id; const t = eylemYap(s, 'sat'); delete s.satSec; return t; }

  /* ---------- araç: taksi ve skuter ---------- */
  // taksi kapıdan kapıya götürür: tetikleyen yerlerin önünden geçilmez. Skuter o gün için hız verir, tetikleri yarıya indirir; yağmurda ve karda kiralanmaz
  const taksiFiyat = (s) => r1(22 * enf(s)), skuterFiyat = (s) => r1(12 * enf(s)), skuterVar = (s) => s.skuter === s.gun, islak = (s) => s.hava === 'yagmur' || s.hava === 'kar';
  function taksi(s, yer) {
    const f = taksiFiyat(s); if (s.faz !== 'gun' || s.para < f || !YERLER.some((y) => y.id === yer)) return null;
    etiketli(s, 'Taksi', () => d(s, 'para', -f)); s.konum = yer;
    const t = `${degis(s, 'taksi', ['Şoför radyoyu kıstı, konuşmadı. Bazen en iyi yol arkadaşı budur.', 'Şoför üç dakikada ekonomiyi, futbolu ve kayınbiraderini anlattı.', 'Camdan mahalleye baktın. Önünden geçmemen gereken kapılar arkada kaldı.', 'Taksimetre senden hızlıydı.'])} −${TL(f)}`;
    log(s, t, 'eylem'); return t;
  }
  function skuterKirala(s) {
    const f = skuterFiyat(s); if (s.faz !== 'gun' || skuterVar(s) || islak(s) || s.para < f) return null;
    etiketli(s, 'Skuter kiralama', () => d(s, 'para', -f)); s.skuter = s.gun;
    const t = `Skuterin kilidi açıldı, bugün senin. Kaldırımda yavaş. −${TL(f)}`; log(s, t, 'eylem'); return t;
  }

  /* ---------- sen yaz: kişi başına günde bir mesaj ---------- */
  // Ekran yalnızlığı gidermez: yazmak bağı biraz tutar, HALT'taki "yalnız"ı kapatmaz. Onun için arar ya da görüşürsün
// mesaj bağı 60'a kadar tutar; ötesi yan yana gelerek olur
  const yazBag = (s, kim, v) => (s.kisiler[kim].bag < 60 ? dc(s, kim, 'bag', Math.min(v, 60 - s.kisiler[kim].bag)) : 0);
  const YAZ = {
    partner: [
      { id: 'sev', ad: 'Seni düşünüyordum ❤️', f(s) { const c = s.kisiler.partner; if (!c.biliyor && c.suphe >= 55) { yazBag(s, 'partner', 1); return degis(s, 'yP0', ['Deniz: "Ben de seni düşünüyorum. Başka türlü."', 'Deniz: "Akşam konuşalım mı? Yüz yüze."']); } yazBag(s, 'partner', 2); return degis(s, 'yP1', ['Deniz: "Ben de ❤️"', 'Deniz: "Ne oldu, bir şey mi istiyorsun? 😄"', 'Deniz kalp attı. Sonra bir kalp daha.']); } },
      { id: 'eve', ad: 'Eve bir şey lazım mı?', f(s) { yazBag(s, 'partner', 1); d(s, 'mood', 1); return degis(s, 'yP2', ['Deniz: "Ekmek. Bir de sen."', 'Deniz: "Kedi maması bitmiş, ben aldım. Sen kendini getir."', 'Deniz: "Limon. Üç tane. Neden diye sorma."']); } },
      { id: 'zor', ad: 'Bugün zor geçiyor.', kosul: (s) => s.kisiler.partner.biliyor, f(s) { d(s, 'istek', -3); yazBag(s, 'partner', 1); return degis(s, 'yP3', ['Deniz: "Buradayım. Yaz, ara, gel; hangisi kolaysa."', 'Deniz: "Söylediğin iyi oldu. Akşama kadar beraber sayalım."']); } },
    ],
    aile: [
      { id: 'nas', ad: 'Nasılsın anne?', f(s) { yazBag(s, 'aile', 2); return degis(s, 'yA1', ['Annen: "İyiyim oğlum, dizlerim biraz. Sen yedin mi?"', 'Annen: "Ay sen mi yazdın 😊 İyiyim iyiyim."', 'Annen bir cümleyi üç mesajda yazdı: "iyiyim" "oğlum" "sen"']); } },
      { id: 'foto', ad: 'Eski bir fotoğraf gönder 📷', f(s) { yazBag(s, 'aile', 1); d(s, 'mood', 2); return degis(s, 'yA2', ['Annen: "O kazağı ben örmüştüm. Baban da ne gülmüştü o gün."', 'Annen: "Ne kadar küçükmüşsün. Hiç değişmemişsin."', 'Annen fotoğrafı kendi profiline koydu.']); } },
    ],
    kaan: [
      { id: 'nab', ad: 'Naber kanka?', kosul: (s) => !s.kaanAyik, f(s) { yazBag(s, 'kaan', 2); d(s, 'istek', 2); return degis(s, 'yK1', ['Kaan: "Yaşıyoruz işte. Uğrasana bi ara."', 'Kaan: "Kafam bi dünya. Sen?"', 'Kaan ses kaydı attı. Kırk saniye rüzgâr, sonra bir kahkaha.']); } },
      { id: 'iyi', ad: 'İyi misin gerçekten?', kosul: (s) => !s.kaanAyik, f(s) { yazBag(s, 'kaan', 1); return degis(s, 'yK2', ['Kaan gördü, yazmadı. On dakika sonra: "İyiyim lan. Sağ ol."', 'Kaan: "Bu nasıl soru oğlum." Sonra: "Değilim galiba."', 'Kaan: "Annem gibi konuşma 😂"']); } },
      { id: 'say', ad: 'Bugün kaçıncı gün?', kosul: (s) => s.kaanAyik, f(s) { yazBag(s, 'kaan', 2); d(s, 'istek', -2); return degis(s, 'yK3', ['Kaan: "Saymıyorum desem yalan. Sayıyorum."', 'Kaan: "Bugünkü. Gerisi matematik."']); } },
    ],
    sponsor: [
      { id: 'zor', ad: 'Abi zorlanıyorum.', kosul: (s) => s.istek >= 45, f(s) { d(s, 'istek', -4); yazBag(s, 'sponsor', 2); return degis(s, 'yS1', ['Hasan abi: "Zorlanıyorsan uğraşıyorsun demektir. Bir su iç, on dakika yürü, sonra yine yaz."', 'Hasan abi: "Dalga bu. Tepesindesin. Tepede kimse uzun kalmaz."', 'Hasan abi: "Telefon elinde olsun. Karar verme, sadece bekle."']); } },
      { id: 'iyi', ad: 'Bugün iyi gidiyor abi.', f(s) { d(s, 'istek', -1); yazBag(s, 'sponsor', 1); return degis(s, 'yS2', ['Hasan abi: "Güzel. İyi günde yazanı daha çok severim."', 'Hasan abi: "👍 Akşam da öyle gitsin."']); } },
    ],
    emre: [
      { id: 'dis', ad: 'Öğlen döner mi?', kosul: (s) => !haftaSonu(s), f(s) { yazBag(s, 'emre', 2); return degis(s, 'yE1', ['Emre: "Döner mi? Soru mu bu 😂"', 'Emre: "Bugün salata diyetindeyim. Yani evet, döner."']); } },
      { id: 'haf', ad: 'Hafta sonu nasıl geçiyor?', kosul: (s) => haftaSonu(s), f(s) { yazBag(s, 'emre', 2); return degis(s, 'yE2', ['Emre: "Yatıyorum. Ekmek bile almadım."', 'Emre: "Halı saha. Dizim gitti, moralim yerinde."']); } },
    ],
    is: [
      { id: 'hbr', ad: 'Bugünkü işleri toparladım, bilginize.', kosul: (s) => !haftaSonu(s) && s.bugun.includes('calis'), f(s) { yazBag(s, 'is', 2); if (!s.kisiler.is.biliyor) dc(s, 'is', 'suphe', -2); return degis(s, 'yI1', ['Selin Hanım: "Gördüm, teşekkürler."', 'Selin Hanım: "İyi iş."']); } },
    ],
    ece: [
      { id: 'kal', ad: 'Akşam kalabalık mı?', f(s) { yazBag(s, 'ece', 1); return degis(s, 'yC1', ['Ece: "Her zamanki gibi. Sana limonata ayırırım."', 'Ece: "İki masa, bir kedi. Sakin yani."']); } },
    ],
  };
  const YAZ_VAR = { partner: (s) => !s.partnerGitti, kaan: (s) => !s.kaanOldu, sponsor: (s) => s.sponsor, emre: (s) => s.isVar, is: (s) => s.isVar, ece: (s) => !!(s.hik && s.hik.ece) && !s.hik.eceSon };
  // { L: seçenekler, not: yazılamıyorsa nedeni }
  function yazListe(s, kim) {
    if (!YAZ[kim] || (YAZ_VAR[kim] && !YAZ_VAR[kim](s))) return { L: [], not: '' };
    if (s.faz !== 'gun') return { L: [], not: 'Mesajları gündüz yazarsın.' };
    if (s.sessizGun === s.gun) return { L: [], not: 'Telefon bugün sessizde. Sen de kimseye yazmıyorsun.' };
    if (s.yazdi && s.yazdi.g === s.gun && s.yazdi.k.includes(kim)) return { L: [], not: 'Bugün yazdın. Üst üste yazmak iyi durmaz.' };
    return { L: YAZ[kim].filter((o) => !o.kosul || o.kosul(s)).map((o) => ({ id: o.id, ad: o.ad })), not: '' };
  }
  function yazGonder(s, kim, id) {
    if (!yazListe(s, kim).L.some((o) => o.id === id)) return null;
    const o = YAZ[kim].find((x) => x.id === id), t = o.f(s);
    if (!s.yazdi || s.yazdi.g !== s.gun) s.yazdi = { g: s.gun, k: [] }; s.yazdi.k.push(kim);
    s.gelen.push({ no: ++s.mesajNo, mid: 'giden', giden: true, kim, ad: s.kisiler[kim].ad, metin: o.ad, gun: s.gun, saat: s.saat, cevap: '', sonuc: t });
    if (s.gelen.length > 40) s.gelen.shift();
    log(s, t.startsWith(s.kisiler[kim].ad) ? t : `${s.kisiler[kim].ad}: ${t}`, 'olay');
    return t;
  }

  /* ---------- akıllı saat: bedenden okunan değerler ---------- */
  // Hepsi oyunun kendi durumundan hesaplanır, rastgele sayı tüketmez: aynı durum hep aynı değeri verir. Saat teşhis koymaz, yalnız haber verir
  const ADIM_IS = { kos: 6200, yuruyus: 4300, kurye: 7800, calis: 1900, mesai: 700, isara: 3600, sokak: 2400, guvercin: 500, emre: 900, partner: 600, cemoIs: 3000 };
  function adimEkle(s, n) { if (!s.adim || s.adim.g !== s.gun) s.adim = { g: s.gun, n: 0 }; s.adim.n += n; return s.adim.n; }
  function saglikVeri(s) {
    const H = haltHesapla(s), dun = s.dunMaddeler || [], sinif = (x) => IC.MADDELER[x] && IC.MADDELER[x].sinif, var_ = (k) => !!(s.durumlar && s.durumlar[k]);
    const yok = Math.min(1.2, s.yoksunluk || 0), say = Object.values(H).filter(Boolean).length, dalga = ((s.gun * 37 + 11) % 13) / 13;
    const uyarici = dun.some((x) => sinif(x) === 'uyarici'), depresan = dun.some((x) => ['depresan', 'opioid'].includes(sinif(x)));
    const sakin = ['saatnefes', 'yuruyus', 'dalga', 'nefesatolye', 'dinlen'].filter((x) => s.bugun.includes(x)).length;
    const dinlenik = Math.round(clamp(61 + (100 - s.saglik) * 0.14 - (att(s, 'beden') - 3) * 1.6 + yok * 9 + (uyarici ? 7 : 0) + (var_('kalp') ? 5 : 0) + (var_('kilo') ? 2 : 0), 48, 104));
    const nabiz = Math.round(clamp(dinlenik + 6 + s.istek * 0.24 + yok * 9 + (s.hangover ? 6 : 0) + (H.ofke ? 5 : 0) - sakin * 2, 50, 158));
    const stres = Math.round(clamp(s.istek * 0.55 + say * 7 + yok * 16 + (50 - s.mood) * 0.25 - sakin * 5, 4, 99));
    const uyku = Math.round(clamp(7.4 + dalga * 0.8 - yok * 2.2 - (var_('uyku') ? 1.6 : 0) - (s.huylar && s.huylar.includes('uykusuz') ? 0.9 : 0) - (uyarici ? 2.3 : depresan ? 0.6 : s.dunKullandi ? 1 : 0), 1.8, 9) * 60);
    const oksijen = Math.round(clamp(98 - (var_('akciger') ? 3 : 0) - (100 - s.saglik) / 45 - (dun.some((x) => sinif(x) === 'opioid') ? 1 : 0), 90, 99));
    const adim = Math.round((s.adim && s.adim.g === s.gun ? s.adim.n : 0) + s.bugun.reduce((a, x) => a + (ADIM_IS[x] || 0), 0));
    const U = [];
    if (nobetRiski(s) && yok > 0.25) U.push({ tur: 'kotu', t: 'Elinde titreme algılandı. Uzun süreli ağır kullanımı birden kesmek tehlikelidir: AMATEM ya da 112.' });
    if (var_('kalp') && !s.durumlar.kalp.bilinen) U.push({ tur: 'kotu', t: 'Düzensiz ritim işareti. Saat teşhis koymaz; aile hekimine göster.' });
    if (nabiz >= 104) U.push({ tur: 'kotu', t: `Hareketsizken nabzın ${nabiz}. Otur, nefes al.` });
    if (oksijen <= 94) U.push({ tur: 'sari', t: `Kan oksijeni %${oksijen}. Nefes darlığın varsa hekime görün.` });
    if (uyku < 300) U.push({ tur: 'sari', t: `Dün gece ${Math.floor(uyku / 60)} saat ${uyku % 60} dakika uyudun. Bugün kolay yorulursun.` });
    if (H.ac && s.faz === 'gun' && s.saat >= 13) U.push({ tur: 'sari', t: 'Öğlen geçti, daha bir şey yemedin. Açlık akşam isteği büyütür.' });
    if (H.yalniz && s.faz === 'gun' && s.saat >= 15) U.push({ tur: 'sari', t: 'Bugün kimseyle konuşmadın. Birini ara.' });
    if (bulasSikayet(s)) U.push({ tur: 'sari', t: 'Ateşin yarım derece yüksek, uykun bölük. Geçmeyen şikâyetini hekime göster.' });
    if (adim >= 8000) U.push({ tur: 'iyi', t: `${String(adim).replace(/\B(?=(\d{3})+$)/g, '.')} adım. Bugünkü hedefini geçtin.` });
    return { nabiz, dinlenik, stres, uyku, oksijen, adim, ritim: var_('kalp') ? 'düzensiz' : 'düzenli', halt: H, uyari: U };
  }

  /* ---------- Amhane: arka sokakta bir kapı, ertesi sabah ve bulaşan hastalıklar ----------
     Herkes yetişkin ve kendi isteğiyle orada; kapının ardı anlatılmaz. Yalnızlığı gidermez (HALT), parası ve sabahı vardır.
     s.bulas = { k, gun, gor, ted, sakin }: kapıldığı gün, belirtinin geleceği gün (0: hiç), tedavinin biteceği gün, uçuğun yattığı gün */
  const BULASAN = [['klamidya', 0.4], ['belsoguklugu', 0.25], ['ucuk', 0.22], ['frengi', 0.13]];
  const KULUCKA = { belsoguklugu: [2, 5, 0.1], klamidya: [6, 11, 0.65], frengi: [9, 18, 0.15], ucuk: [3, 8, 0.2] }; // en erken, en geç, hiç belirti vermeme payı
  const bulasSikayet = (s) => !!(s.bulas && !s.bulas.ted && s.durumlar[s.bulas.k]);
  const bulasir = (s) => !!(s.bulas && !s.bulas.ted && !s.bulas.sakin);
  const bilinir = (s) => !!(s.bulas && s.durumlar[s.bulas.k] && s.durumlar[s.bulas.k].bilinen);
  function kondomVar(s) { if (!(s.canta.kondom > 0)) return false; s.canta.kondom--; return true; }
  function bulasKap(s, olasilik) {
    if (rnd(s) >= olasilik || s.bulas) return;
    let r = rnd(s), k = 'klamidya'; for (const [id, w] of BULASAN) { k = id; if ((r -= w) < 0) break; }
    const [a, b, sessiz] = KULUCKA[k]; s.bulas = { k, gun: s.gun, gor: rnd(s) < sessiz ? 0 : s.gun + a + Math.floor(rnd(s) * (b - a + 1)) };
  }
  // tahlil sonucu ve reçete: hekimde de, test merkezinde de aynı
  function bulasTahlil(s) {
    const b = s.bulas; if (!b || b.ted || b.sakin) return '';
    if (s.gun - b.gun < 2) return 'Kan da verdin. Sonuç temiz, ama hemşire not düştü: "Çok yeniyse görünmez. Birkaç gün sonra bir daha gelin."';
    const D = IC.DURUMLAR[b.k]; s.durumlar[b.k] = s.durumlar[b.k] || { gun: s.gun, bilinen: true }; s.durumlar[b.k].bilinen = true;
    b.ted = s.gun + D.bulas; etiketli(s, 'Eczane, reçete farkı', () => d(s, 'para', -r1(25 * enf(s))));
    return `Tahlilde çıktı: ${D.ad}. Doktor sesini hiç değiştirmeden reçeteyi yazdı: "Bunu günde kaç kişiye yazıyorum, bilseniz. ${D.bulas} gün aksatmayın. Birlikte olduğunuz kişi de baktırsın."`;
  }
  // Gece bitince: ertesi sabahın hesabı, tedavinin sonu, uçuğun geri gelişi, bakılmayan hastalığın bedeli
  function amhaneSabah(s, satirlar) {
    if (s.amhaneGun === s.gun) { const n = Math.min(4, s.amhaneSay - 1); d(s, 'mood', -(5 + n)); satirlar.push(degis(s, 'amhaneSabah', ['Amhane: dün akşam birinin yanındaydın, bu sabah yine yalnızsın. Aradaki fark cüzdanından çıkmış.', 'Amhane: ceketinde yabancı bir parfüm. Yıkadın. Sonra bir daha yıkadın.', 'Amhane: bir saatliğine susan yalnızlık, sabah biraz daha yüksek sesle konuştu.'])); }
    const b = s.bulas; if (!b) return;
    const D = IC.DURUMLAR[b.k];
    if (b.ted && s.gun >= b.ted) { delete s.durumlar[b.k]; satirlar.push(b.k === 'ucuk' ? 'Genital uçuk yatıştı. Bedeninden gitmedi, yalnız sustu.' : `İlaç bitti, kontrol temiz: ${D.ad} geçti.`); s.bulas = b.k === 'ucuk' ? { k: 'ucuk', gun: b.gun, gor: 0, sakin: s.gun + 6 + Math.floor(rnd(s) * 7) } : null; return; }
    if (b.sakin && s.gun >= b.sakin && (s.mood < 45 || s.uykusuzGece > 0 || s.yoksunluk >= 0.4)) { s.bulas = { k: 'ucuk', gun: b.gun, gor: s.gun }; return; }
    if (!b.ted && !b.sakin && b.gor && s.gun - b.gor >= 4) d(s, 'saglik', -1);
  }
  URUN.kondom = { ad: 'Prezervatif (tekli)', ikon: '◍', fiyat: 4, yer: 'bakkal', ac: 'Çantada dursun yeter; gerektiğinde kendiliğinden kullanılır. Bulaşma riskini çok düşürür, sıfırlamaz.', kosul: () => false, kullan() { return ''; } };
  EYLEMLER.push(
    { id: 'amhane', yer: 'riskli', ad: 'Amhane\'ye git', ac: (s) => `Arka sokakta, tabelası yarım yanan ev. ${TL(r1(320 * enf(s)))}. Yalnızlık bir saat susar, sabah geri gelir.${s.canta.kondom > 0 ? '' : ' Çantanda prezervatif yok.'}`, mini: null, kosul: (s) => s.saat >= 12 && s.para >= r1(320 * enf(s)), xp: [['sokak', 1]],
      f(s) {
        if (bulasSikayet(s)) { d(s, 'mood', -2); return 'Kapıdaki kadın yüzüne, sonra yürüyüşüne baktı. "Sen önce bir doktora görün," dedi. Paranı almadı, kapıyı da yavaş kapattı.'; }
        const f = r1(320 * enf(s)); etiketli(s, 'ATM, nakit çekim', () => d(s, 'para', -f));
        s.amhaneSay = (s.amhaneSay || 0) + 1; s.amhaneGun = s.gun; d(s, 'mood', 8); d(s, 'istek', 4);
        if (s.amhaneSay >= 3) s.ses.hissetme.guc += 1;
        if (!s.partnerGitti) dc(s, 'partner', 'suphe', s.amhaneBiliyor ? 10 : 6);
        const korundu = kondomVar(s); bulasKap(s, korundu ? 0.02 : 0.14);
        if (s.amhaneSay === 1) s.bekleyen.push({ olay: 'amhane_donus' });
        let t = degis(s, 'amhane', ['Zile bastın, kapı kendiliğinden açıldı. İçeride portakal kolonyası, kısık bir radyo, kimsenin kimseye soru sormadığı bir salon.', 'Kapıdaki kadın seni hatırladı, adını hatırlamadı. İkisi de iyi geldi.', 'Duvarda bir takvim vardı, geçen yılın. Çıkarken yine ona baktın.', 'Bir saat boyunca Ses konuşmadı. Belki o da utandı.']);
        if (rnd(s) < 0.03) { d(s, 'mood', -6); t += ' Sonra iki memur geldi, kimliklere baktı, gitti. Yarım saat kimse konuşmadı.'; }
        return `${t} −${TL(f)}${korundu ? '' : ' Korunmadın.'}`; } },
    { id: 'amhanecay', yer: 'riskli', ad: 'Amhane\'de yalnız çay iç', ac: (s) => `Salonda otur, konuş, kalk. ${TL(r1(60 * enf(s)))}. Kimse bir şey beklemez; yalnızlığa iyi gelir.`, mini: null, kosul: (s) => (s.amhaneSay || 0) >= 1 && s.saat >= 12 && s.para >= r1(60 * enf(s)), xp: [['karizma', 1]],
      f(s) { const f = r1(60 * enf(s)); etiketli(s, 'ATM, nakit çekim', () => d(s, 'para', -f)); s.sosyalTemas = true; d(s, 'mood', 4); d(s, 'istek', -2);
        return `${degis(s, 'amhanecay', ['Mutfakta Nermin abla vardı, kırk sekiz yaşında, okey taşlarını diziyordu. "Konuşmak da aynı kapıdan," dedi. İki el oynadınız, ikisini de aldı.', 'Nermin abla oğlunun mezuniyet fotoğrafını gösterdi. Senin annenin de duvarında bir tane var. Bunu söyledin; ikiniz de güldünüz.', 'Yağmur yağıyormuş gibi yaptınız ki kalkmayasın. Nermin abla çayı tazeledi: "Buraya gelen herkes yalnız. Yalnız olduğunu söyleyen bir sen çıktın."'])} −${TL(f)}`; } },
    { id: 'testmerkezi', yer: 'destek', ad: 'Anonim test merkezine git', ac: 'Kan ver, adını verme. Cinsel yolla bulaşan hastalıkların çoğu belirti vermez; tahlil gösterir. Ücretsiz.', mini: null, kosul: (s) => (s.amhaneSay || 0) >= 1 && !haftaSonu(s) && !(s.gun - (s.sonTest || -9) < 3) && !(s.bulas && s.bulas.ted), xp: [['irade', 1]],
      f(s) { s.sonTest = s.gun; const t = bulasTahlil(s); d(s, 'mood', t ? -3 : 3); return t || degis(s, 'testmerkezi', ['Kapıda sana bir numara verdiler, adını sormadılar. Sonuç temiz. Merdivenden inerken üç gündür nefesini tuttuğunu fark ettin.', 'Danışman broşürü önüne itti: "Korunursanız buraya yalnız çay içmeye gelirsiniz." Sonuç temiz.']); } },
    { id: 'amhanesoyle', yer: 'ev', ad: 'Deniz\'e Amhane\'yi anlat', ac: (s) => (bilinir(s) ? 'Ona da bulaşmış olabilir. Ağır bir konuşma; ama başkasından ya da tahlilden duymasından iyidir.' : 'Ağır bir konuşma. Sırrı taşımaktan hafif.'), mini: null, kosul: (s) => (s.amhaneSay || 0) >= 1 && !s.partnerGitti && !s.amhaneBiliyor, xp: [['irade', 2]],
      f(s) { s.amhaneBiliyor = true; s.denizBulas = 0; dc(s, 'partner', 'bag', -16); dc(s, 'partner', 'suphe', -12); d(s, 'mood', -4); d(s, 'istek', -3); return bilinir(s) ? 'Tahlil kâğıdını masaya koydun, sonra gerisini anlattın. Deniz kâğıda uzun uzun baktı. "En azından bunu tahlilden öğrenmedim," dedi. Ertesi gün o da kan verdi.' : 'Anlattın. Deniz bir süre fırça gibi tuttuğu kalemi bırakmadı. "Neden söylüyorsun?" dedi. "Bilmeni istediğim için." Kapıyı çarpmadı; keşke çarpsaydı.'; } },
  );
  OLAYLAR.push(
    { id: 'amhane_donus', baslik: 'Merdiven', metin: 'Apartmana girerken otomatiği yakmadın. Üçüncü kata karanlıkta çıktın; anahtar her zamankinden çok ses çıkardı. İçinden biri "kimse görmedi" dedi. Biri de "sen gördün".', tekSefer: true, kosul: () => 0,
      sec: [
        { ad: 'Yarın tahlil yaptır', ac: 'Aklında kalır, seni diri tutar.', f: (s) => { d(s, 'mood', 1); xpVer(s, 'irade', 2); return 'Telefona not düştün: "test merkezi, hafta içi." Yalnız bunu yazmak bile bir şeyi ciddiye almaktı.'; } },
        { ad: 'Duş al, unut', ac: 'Su sıcak, soru aynı.', f: (s) => { d(s, 'mood', 2); d(s, 'istek', 4); return 'Yarım saat suyun altında durdun. Kazan bitti. Ses: "Bak, unutmak ne kolay. Bende daha iyisi var."'; } },
      ] },
    { id: 'deniz_tahlil', baslik: 'Deniz\'in tahlili', metin: 'Deniz kanepede oturuyordu, elinde bir kâğıt. Televizyon kapalıydı. "Bugün doktora gittim," dedi. "Bende bir şey çıkmış. Bu, birinden geçen bir şeymiş." Durdu. "Ben kimseyle olmadım."', tekSefer: true,
      kosul: (s) => (s.denizBulas && s.gun >= s.denizBulas + 3 && !s.partnerGitti ? 9 : 0),
      sec: [
        { ad: '"Benden geçti."', ac: 'Bağ ağır yara alır. Ama yalan bitmiş olur.', f: (s) => { s.amhaneBiliyor = true; s.denizBulas = 0; dc(s, 'partner', 'bag', -26); dc(s, 'partner', 'suphe', -10); d(s, 'mood', -9); return 'Söyledin: nerede, kaç kere. Deniz kanepede uyudu. Sabah iki bardak su, iki kutu ilaç koydu masaya: "Önce ikimiz de iyileşeceğiz. Gerisini sonra konuşuruz. Konuşursak."'; } },
        { ad: '"Doktor yanılmıştır."', ac: 'Maske zarı. Tutmazsa her şeyi birden öğrenir.', kontrol: ['maske', 7], f: (s, ok) => { s.denizBulas = 0; if (ok) { dc(s, 'partner', 'bag', -8); dc(s, 'partner', 'suphe', 22); d(s, 'mood', -6); return 'Deniz sana baktı, kâğıda baktı, sana baktı. "Olabilir," dedi. İkiniz de inanmadınız; ikiniz de yattınız.'; } s.amhaneBiliyor = true; dc(s, 'partner', 'bag', -40); d(s, 'mood', -14); return 'Cümle ağzından çıkarken düştü. Deniz güldü, sonra gülmedi. "Hastalık değil," dedi, "yüzüme bakıp söylemen."'; } },
      ] },
  );
  { const pe = eylem('partner'), f0 = pe.f; pe.f = function (s, m) { const t = f0.call(this, s, m); if (bulasir(s) && !s.denizBulas && !s.amhaneBiliyor && rnd(s) < (kondomVar(s) ? 0.03 : 0.22)) s.denizBulas = s.gun; return t; }; }

  /* ---------- Dışa aktarım ---------- */
  /* ================= Edebiyat komşuları (docs/npc/TarikLab_NPC_kadrosu.md, ADDICTED ilk dalga) =================
     Mermer Usta, Safiye, Sidre, Meryem Han. Kayıtta s.kom: beş basamaklı bağ, son beş anı, duyulan haberler, hikâye durumu.
     Olayları rastgele havuza girmez (kosul 0); konuşmalar sıraya koyar. Böylece eski denge ve eski kayıtlar değişmez. */
  const KOM = IC.KOMSU, KOM_ID = Object.keys(KOM), KOM_BASAMAK = ['yabancı', 'tanıdık', 'dost', 'sırdaş', 'yoldaş'];
  const KOM_YER = { mermer: ['sosyal', 'park', 'destek'], safiye: ['destek', 'park'], sidre: ['sosyal', 'bakkal', 'park'], meryem: ['riskli', 'bakkal'] };
  function komYeni() { const o = { haber: [] }; for (const id of KOM_ID) o[id] = { bag: 8, gor: 0, an: [], duydu: [] }; return o; }
  function kom(s) { if (!s.kom) s.kom = komYeni(); for (const id of KOM_ID) if (!s.kom[id]) s.kom[id] = { bag: 8, gor: 0, an: [], duydu: [] }; if (!s.kom.haber) s.kom.haber = []; return s.kom; }
  const komBasamak = (b) => (b >= 80 ? 4 : b >= 60 ? 3 : b >= 40 ? 2 : b >= 20 ? 1 : 0);
  function komBag(s, id, v) { const c = kom(s)[id]; c.bag = clamp(Math.round(c.bag + v), 0, 100); if (v <= -4) c.kizdi = s.gun; }
  // Anı: oyuncuyla ilgili son beş önemli şey. Söylenmemiş aynı anı ikinci kez yazılmaz.
  function komAn(s, id, t, simdi) { const c = kom(s)[id]; if (c.an.some((a) => a.t === t && !a.s)) return; c.an.push({ t, g: simdi ? s.gun - 1 : s.gun, s: 0 }); if (c.an.length > 5) c.an.shift(); }
  // Haber: önemli bir olay ertesi gün bağlı olanlara ulaşır
  function komHaber(s, k) { const K = kom(s); if (!K.haber.some((h) => h.k === k)) K.haber.push({ k, g: s.gun }); }
  // Günlük program: herkesin işi, yeri ve bir kaçamağı var
  function komNerede(s, id) {
    const K = kom(s), h = s.saat || 8, hs = haftaSonu(s), kotu = s.hava === 'yagmur' || s.hava === 'kar';
    if (id === 'mermer') { if (K.marmara === 'tedavi') return !hs && h < 13 ? 'destek' : null; if (h < 12) return kotu ? null : 'park'; return K.marmara === 'evde' ? null : 'sosyal'; }
    if (id === 'safiye') return !hs && h < 12 ? 'destek' : h >= 16 && !kotu ? 'park' : null;
    if (id === 'sidre') { if (h >= 12) return 'sosyal'; if (dow(s) === 6) return kotu ? null : 'park'; return h < 11 && !s.bakkalKapali ? 'bakkal' : null; }
    if (id === 'meryem') return dow(s) === 4 && h >= 15 && !s.bakkalKapali ? 'bakkal' : h < 17 ? 'riskli' : null;
    return null;
  }
  // Haritada yanından geçerken duyulan söz
  function komSoz(s, id) { const c = kom(s)[id], P = KOM[id]; return c.gor ? P.soz[Math.min(3, komBasamak(c.bag))].filter((x) => komUygun(s, x)) : [P.tanisma]; }
  function komListe(s) {
    const K = kom(s), L = [];
    for (const id of KOM_ID) { const yer = komNerede(s, id); if (yer) L.push({ id: 'k_' + id, kom: id, ad: KOM[id].ad, yer, bag: K[id].bag, rol: K[id].gor ? `${KOM[id].rol} · ${KOM_BASAMAK[komBasamak(K[id].bag)]}` : KOM[id].rol, gorusuldu: K[id].son === s.gun }); }
    return L;
  }
  // Gitmiş birinin ya da kapanmış bir yerin adını anan satır söylenmez
  const komUygun = (s, x) => !(/Ece/.test(x) && (s.hik.eceSon || s.hik.eceKarar === 'gitti')) && !(/bakkal/i.test(x) && s.bakkalKapali) && !(/Kayıkçı/.test(x) && kom(s).kayik !== 'buldu' && /sormuş/.test(x));
  function kayikEtki(s) { const b = enGucluBahane(s, true); if (b) s.ses[b].cevap = true; d(s, 'istek', -8); d(s, 'mood', 4); }
  function komKonus(s, id, yer) {
    const K = kom(s), c = K[id], P = KOM[id], ilk = !c.gor, parca = [], ikram = [];
    c.gor++; c.son = s.gun; s.sosyalTemas = true; komBag(s, id, ilk ? 12 : 7);
    // kişiye göre: masa, su, çorba, sıra
    if (id === 'mermer') { if (yer === 'sosyal') { d(s, 'mood', 2); d(s, 'istek', 2); } else { d(s, 'mood', 2); d(s, 'istek', K.marmara ? -3 : -1); } }
    if (id === 'safiye') { d(s, 'istek', -3); d(s, 'mood', 2); }
    if (id === 'meryem') { d(s, 'istek', -4); d(s, 'saglik', 1); d(s, 'mood', 1); ikram.push(degis(s, 'kom_su', ['Meryem Han bardağı doldurdu, önüne koydu.', 'Merdiven altındaki tabureye oturdun. Su geldi.', 'Meryem Han bardağı çalkaladı, doldurdu.'])); }
    if (id === 'sidre') {
      if (yer === 'sosyal' && !s.bugun.includes('yemek')) { const f = r1(20 * enf(s)); s.bugun.push('yemek'); d(s, 'saglik', 2); if (s.para >= f) { d(s, 'para', -f); ikram.push(`Sidre önüne bir kâse çorba koydu. −${TL(f)}`); } else ikram.push('Sidre önüne bir kâse çorba koydu; parasını deftere yazdı, sana söylemedi.'); d(s, 'istek', -1); }
      else { d(s, 'mood', 2); d(s, 'istek', yer === 'sosyal' ? 1 : -2); }
    }
    // söz: "yarın gel" denmişti
    if (c.soz) { if (s.gun === c.soz) { komBag(s, id, 5); komAn(s, id, 'soz_tuttu', true); } c.soz = 0; }
    // taşınan kesekâğıdı: kime götürdüğün, kimin yanında durduğundur
    if (s.canta.horoz > 0 && (id === 'mermer' || id === 'safiye')) {
      s.canta.horoz = 0; const g = gorevAktif(s, 'kom_horoz'); komBag(s, 'meryem', 6); komAn(s, 'meryem', 'yardim');
      if (id === 'mermer') {
        K.horoz = 'baba'; K.mermerSir = true; komHaber(s, 'horoz_baba');
        const erken = komBasamak(c.bag) < 3; if (erken) komBag(s, 'mermer', -5);
        parca.push(`Kesekâğıdını masaya koydun. Mermer Usta şekerlere baktı, sonra bordroya. ${erken ? KOM.mermer.kizgin[1] + ' Sonra sesi düştü: ' : ''}${KOM.mermer.soz[3][1]}`);
      } else {
        K.horoz = 'kiz'; komBag(s, 'safiye', 8); komBag(s, 'mermer', -6); komHaber(s, 'horoz_kiz');
        parca.push('Kesekâğıdını Safiye\'ye uzattın. Bordroyu okumadı, katlayıp cebine koydu. Şekerlere baktı: "Demek otelde kalıyormuş. Demek aklındaydık."');
      }
      if (g) parca.push(gorevBitir(s, g, true, 'Meryem Han\'a verdiğin sözü tuttun.'));
      return parca.join(' ');
    }
    // sırrı ondan önce öğrenmişsen fark eder
    if (id === 'mermer' && K.mermerSir === 'erken' && !c.fark && !ilk) { c.fark = true; c.kizdi = 0; komBag(s, 'mermer', -11); return `Bordrodaki rakamı bildiğini yüzünden okudu. ${P.kizgin[1]}`; }
    if (ilk) parca.push(P.tanisma);
    else {
      const an = c.an.find((a) => !a.s && a.g < s.gun && P.an[a.t]);
      const hb = K.haber.find((h) => h.g < s.gun && P.haber[h.k] && !c.duydu.includes(h.k));
      const kim = komBasamak(c.bag) >= 1 ? KOM_ID.find((o) => o !== id && K[o].gor && P.haber[o] && !c.duydu.includes(o) && komUygun(s, P.haber[o])) : null;
      const b = Math.min(3, komBasamak(c.bag));
      const sonra = (id === 'mermer' || id === 'safiye') ? !!K.marmara : id === 'sidre' ? K.kayik === 'buldu' || !!K.marmara : !!K.anahtar;
      if (an) { an.s = 1; parca.push(P.an[an.t]); }
      else if (hb) { c.duydu.push(hb.k); parca.push(P.haber[hb.k]); }
      else if (c.kizdi && s.gun - c.kizdi <= 1) { c.kizdi = 0; parca.push(degis(s, 'kom_k_' + id, P.kizgin)); }
      else if (kim && c.gor % 2 === 0) { c.duydu.push(kim); parca.push(P.haber[kim]); }
      else if (sonra && c.gor % 2 === 1) parca.push(degis(s, 'kom_s_' + id, P.sonra.filter((x) => komUygun(s, x))));
      else parca.push(degis(s, 'kom_' + id + b, P.soz[b].filter((x) => komUygun(s, x))));
      if (b >= 3 && id === 'mermer') K.mermerSir = K.mermerSir || true;
    }
    parca.push(...ikram);
    // ikinci görüşmede söz ister: yarın yine gel
    if (c.gor === 2 && komNerede(Object.assign({}, s, { saat: 13, hava: 'acik' }), id)) { c.soz = s.gun + 1; parca.push(P.gel); }
    // hikâyeler sırasını bekler
    if (id === 'meryem' && c.gor >= 2 && !K.oda && !K.marmara) { K.oda = 'soruldu'; K.odaGun = s.gun; s.bekleyen.push({ olay: 'kom_oda' }); }
    if (id === 'meryem' && !K.anahtar && komBasamak(c.bag) >= 2 && (K.horoz === 'baba' || K.horoz === 'kiz')) { K.anahtar = true; s.canta.anahtar = 1; parca.push('Meryem Han önlüğünün cebinden bir anahtar çıkardı. Numarası silinmiş. "Hangi kapıyı açtığını bilen kalmadı. Sende dursun; bende çok var."'); }
    if (id === 'mermer' && yer === 'sosyal' && c.gor >= 3 && !K.tezgah && !K.marmara && !s.bekleyen.length) { K.tezgah = 'bekliyor'; s.bekleyen.push({ olay: 'kom_tezgah' }); }
    if ((id === 'sidre' || id === 'mermer') && yer === 'sosyal' && !K.marmara && K.tezgah && K.tezgah !== 'bekliyor' && K.sidre.gor >= 2 && K.mermer.gor >= 3 && s.gun >= (K.evGun || 0) && (K.evSay || 0) < 3 && !s.bekleyen.length) { K.marmara = 'soruldu'; K.evSay = (K.evSay || 0) + 1; s.bekleyen.push({ olay: 'kom_ev' }); }
    if (id === 'sidre' && yer === 'sosyal' && !K.kayik && komBasamak(c.bag) >= 2 && !s.bekleyen.length) { K.kayik = 'soruldu'; s.bekleyen.push({ olay: 'kom_kayikci' }); }
    return parca.join(' ');
  }
  const KOM_EYLEM_AD = {
    mermer: { sosyal: ['Mermer Usta\'nın masasına otur', 'Köşe masada eski bir memur. Rezaletini resmî dille anlatır. Meyhane ortamı isteği kaşır.'], park: ['Bankta Mermer Usta\'nın yanına otur', 'Sabahları bu bankta oturur; karşı pencereye bakar.'], destek: ['Poliklinik sırasında Mermer Usta\'yla konuş', 'Sıra numarası elinde, bekliyor.'] },
    safiye: { destek: ['Safiye\'yle konuş', 'Poliklinik kuyruğunda bir genç kadın. Fısıltıyla konuşur. İstek düşer.'], park: ['Bankta Safiye\'nin yanına otur', 'Akşamüstü meyhanenin kapısını gören bankta oturur.'] },
    sidre: { sosyal: ['Sidre\'nin tezgâhına otur', 'Meyhanenin sahibi. Sana kadeh koymaz; çorba koyar. Aç kalmazsın (HALT).'], bakkal: ['Bakkalda Sidre\'yle konuş', 'Mutfak alışverişinde. Önce dinler.'], park: ['Gölet başında Sidre\'yle konuş', 'Haftada bir sabah buraya iner. Nedenini sorma.'] },
    meryem: { riskli: ['Garaj otelinde Meryem Han\'dan su iste', 'Merdiven altında bir tabure, bir bardak su. Bu sokakta isteği düşüren tek kapı.'], bakkal: ['Bakkalda Meryem Han\'la konuş', 'Kasada birinin veresiyesini kapatıyor.'] },
  };
  for (const id of KOM_ID) for (const yer of KOM_YER[id]) EYLEMLER.push({ id: `kom_${id}_${yer}`, kom: id, yer, ad: KOM_EYLEM_AD[id][yer][0], ac: KOM_EYLEM_AD[id][yer][1], mini: null, kosul: (s) => komNerede(s, id) === yer && kom(s)[id].son !== s.gun, xp: [['karizma', 1]], f: (s) => komKonus(s, id, yer) });
  EYLEMLER.push(
    { id: 'kom_sofra', yer: 'sosyal', ad: 'Sidre\'nin sofrasına otur', ac: (s) => `Söz verdin: üç gün, üç tabak (${kom(s).sofra || 0}/3). Karnın doyar; meyhane ortamı isteği biraz kaşır.`, mini: null, kosul: (s) => kom(s).kayik === 'sofra' && komNerede(s, 'sidre') === 'sosyal' && kom(s).sofraGun !== s.gun, xp: [['irade', 2]],
      f(s) { const K = kom(s), f = r1(30 * enf(s)); K.sofra = (K.sofra || 0) + 1; K.sofraGun = s.gun; s.sosyalTemas = true; if (!s.bugun.includes('yemek')) s.bugun.push('yemek'); d(s, 'saglik', 2); d(s, 'mood', 2); d(s, 'istek', 2); if (s.para >= f) d(s, 'para', -f); komBag(s, 'sidre', 4);
        let t = degis(s, 'kom_sofra', ['Mercimek çorbası, yanında turşu. Sidre karşına oturdu, kaşığını izledi.', 'Kuru fasulye, pilav. "Yavaş ye," dedi Sidre. "Tabak kaçmıyor."', 'Sulu köfte. Sidre ekmeği kendi eliyle böldü.']);
        if (K.sofra >= 3) { K.kayik = 'buldu'; K.kayikGun = s.gun; komBag(s, 'sidre', 8); komAn(s, 'sidre', 'soz_tuttu'); komHaber(s, 'kayikci'); kayikEtki(s); const g = gorevAktif(s, 'kom_sofra'); t += ' Üçüncü tabak bitince Sidre sürgüyü açtı: "Gölet. Sabah yediden önce. Sarı kayık. Benim yolladığımı söyleme; bilir."'; if (g) t += ' ' + gorevBitir(s, g, true, 'Kayıkçı\'nın yerini öğrendin.'); }
        return t; } },
    { id: 'kom_kayik', yer: 'park', ad: 'Kayıkçı\'yla kürek çek', ac: 'Gölette sarı kayık. Dokuz yıldır kuru bir adam; nutuk atmaz, kürek uzatır. İstek −6.', mini: null, kosul: (s) => kom(s).kayik === 'buldu' && s.saat < 12 && s.hava !== 'yagmur' && s.hava !== 'kar' && !s.bugun.includes('kom_kayik'), xp: [['beden', 2], ['irade', 2]],
      f(s) { s.sosyalTemas = true; d(s, 'istek', -6); d(s, 'mood', 3); d(s, 'saglik', 1); return degis(s, 'kom_kayik', ['Kayıkçı küreği uzattı, bir şey sormadı. Yirmi dakika çektin; kollar yandı, kafa sustu.', '"Suya bakma, karşıya bak," dedi Kayıkçı. Bu sabahki tek cümlesi buydu.', 'Kayık göletin ortasında durdu. Kayıkçı termosundan çay koydu. Küreklere baktın, sonra ellerine. Dünkünden az titriyordu.']); } },
    { id: 'kom_birlikte', yer: 'destek', ad: 'Safiye\'yle birlikte içeri gir', ac: '"Git, söyle. Ben de seninle gelirim." Bir kez. Bu gecenin bahanesine cevap öğrenirsin.', mini: null, kosul: (s) => !kom(s).birlikte && komBasamak(kom(s).safiye.bag) >= 3 && komNerede(s, 'safiye') === 'destek', xp: [['irade', 4]],
      f(s) { const K = kom(s); K.birlikte = s.gun; s.sosyalTemas = true; s.haftaDestek++; komBag(s, 'safiye', 6); komAn(s, 'safiye', 'yardim'); kayikEtki(s); return 'Kapıya kadar yanında yürüdü. İçeri girmedi; koridordaki sandalyeye oturdu, çantasını dizine koydu. Sen içeride ilk kez yüksek sesle söyledin. Çıktığında oradaydı. Hiçbir şey sormadı; yalnızca kalktı.'; } },
    { id: 'raf', yer: 'destek', ad: 'Raftan bir sayfa oku', ac: 'Bekleme salonundaki kitaplık. Bir sayfa, bir saat: istek −3, Zihin.', mini: null, kosul: (s) => !s.bugun.includes('raf'), xp: [['zihin', 2]],
      f(s) { const R = IC.RAF; s.rafNo = ((s.rafNo == null ? Math.floor(rnd(s) * R.length) : s.rafNo + 1)) % R.length; const q = R[s.rafNo]; d(s, 'istek', -3); d(s, 'mood', 1); return `Raftan bir kitap çektin, açıldığı yerden okudun. ${q.yazar}, ${q.eser} (${q.yil}): «${q.soz}» Kenarına biri kurşun kalemle Türkçesini yazmış: ${q.tr}`; } },
  );
  GOREV.kom_horoz = { ad: 'Horoz şekeri', ac: 'Kesekâğıdını sahibine ya da kızına götür: öğleden sonra meyhanede Mermer Usta, hafta içi sabah poliklinik kuyruğunda ya da akşamüstü parkta Safiye.', kim: null, yer: 'sosyal' };
  GOREV.kom_sofra = { ad: 'Sidre\'nin sofrası', ac: 'Üç ayrı gün öğleden sonra meyhanede Sidre\'nin sofrasına otur.', kim: null, yer: 'sosyal' };
  URUN.horoz = { ad: 'Horoz şekeri', ikon: '🍭', fiyat: 0, yer: null, kalici: true, ac: 'Kesekâğıdında iki horoz şekeri ve bir maaş bordrosu: Mecit Marmara. Sahibine ya da kızına götür.' };
  URUN.anahtar = { ad: 'Numarası silinmiş anahtar', ikon: '🗝', fiyat: 0, yer: null, kalici: true, ac: 'Meryem Han verdi. Hangi kapıyı açtığını bilen kalmadı.' };
  function komKacti(s, ne) {
    const K = kom(s);
    if (ne === 'horoz') { s.canta.horoz = 0; K.horoz = 'yok'; komBag(s, 'meryem', -5); komAn(s, 'meryem', 'soz_tutmadi'); return 'Kesekâğıdı cebinde ezildi; şekerler kırıldı. Meryem Han\'a verdiğin sözü tutmadın.'; }
    K.kayik = 'yok'; komBag(s, 'sidre', -5); komAn(s, 'sidre', 'soz_tutmadi'); return 'Sidre\'nin sofrasına oturmadın. Ayırdığı tabaklar soğudu.';
  }
  function komGece(s, satirlar) {
    if (!s.kom) return; const K = kom(s);
    for (const id of KOM_ID) { const c = K[id]; if (c.soz && s.gun >= c.soz) { if (c.son !== c.soz) { komBag(s, id, -3); komAn(s, id, 'soz_tutmadi'); } c.soz = 0; } }
    const tanidik = KOM_ID.filter((id) => K[id].gor >= 2);
    if (s.sonKayma === s.gun + 1) for (const id of tanidik) komAn(s, id, 'kayma');
    else if ([7, 14, 21].includes(s.seri)) for (const id of tanidik) komAn(s, id, 'temiz');
    if ((K.oda === 'bakti' || K.oda === 'hayir') && !K.horoz && s.gun >= (K.odaGun || 0) + 2) K.horoz = 'meryem';
    if (K.marmara === 'evde' && s.gun >= (K.evdeGun || 0) + 3 && K.safiye.bag >= 40) { K.marmara = 'tedavi'; satirlar.push('Safiye babasını polikliniğe yazdırmış. Mermer Usta sabahları sıra bekliyormuş.'); }
  }
  const KOM_YER_AD = { sosyal: 'öğleden sonra meyhanede', park: 'parkta', destek: 'sabah poliklinik kuyruğunda', riskli: 'gündüz garaj otelinde', bakkal: 'bakkalda' };
  function komSabah(s) {
    if (!s.kom) return; const K = kom(s), id = KOM_ID.find((x) => K[x].soz === s.gun); if (!id) return;
    const yer = komNerede(Object.assign({}, s, { saat: id === 'safiye' && haftaSonu(s) ? 17 : id === 'mermer' || id === 'sidre' ? 13 : 9 }), id);
    if (yer) s.sabahNot.push(`Dün söz verdin: ${KOM[id].ad} bugün seni bekliyor, ${KOM_YER_AD[yer]}.`);
  }
  function komEpilog(s, L) {
    if (!s.kom) return; const K = kom(s);
    if (K.marmara === 'tedavi') L.push(['Marmara ailesi', 'Mermer Usta polikliniğe gidip geliyor; sıra numaralarını cüzdanında biriktiriyor. Safiye en küçüğün ayakkabısını hâlâ düzeltmiyor.']);
    else if (K.marmara === 'evde') L.push(['Marmara ailesi', 'Mermer Usta evde. Bazı akşamlar meyhanenin önünden geçiyor, girmiyor. Bazı akşamlar giriyor.']);
    else if (K.mermer.gor >= 2) L.push(['Mermer Usta', 'Mermer Usta hâlâ o köşe masada. Sidre fişlerini sarı küpte biriktiriyor.']);
    if (K.kayik === 'buldu') L.push(['Kayıkçı', 'Sabahları gölette sarı bir kayık var. Küreklerden biri senin için boş duruyor.']);
    if (K.anahtar) L.push(['Meryem Han', 'Garaj oteli satıldı mı, bilmiyorsun. Numarası silinmiş anahtar hâlâ cebinde.']);
  }
  OLAYLAR.push(
    // Grok içerik paketinden (ad-ic-16), koda göre düzeltilerek: sayıyı şişirmek toplantı sayılmaz
    { id: 'hasan_kacinci', baslik: 'Kaçıncı?', tekSefer: true, metin: 'Grup çıkışı. Hasan abi kapıda çay bardağını pervaza bıraktı. "Bu hafta kaçıncı toplantın?" Slogan söylemedi; sayıyı bekliyor.',
      kosul: (s) => { const g = s.sponsor && gorevAktif(s, 'sponsor_toplanti'); return g && [1, 2].includes(g.veri.say || 0) ? 2 : 0; },
      sec: [
        { ad: 'Doğru sayıyı söyle', ac: 'Söylemek gitmek değildir; ama yalan da değildir.', f: (s) => { const g = gorevAktif(s, 'sponsor_toplanti'), n = g ? g.veri.say || 0 : 0; dc(s, 'sponsor', 'bag', 3); return `"${n}," dedin. Hasan abi başını salladı: "Üçe ${3 - n} kaldı. Sandalyen duruyor."`; } },
        { ad: 'Bir fazla söyle', ac: 'Yalan. Hasan abi yoklama tutmaz; ama kimin gelmediğini bilir.', f: (s) => { dc(s, 'sponsor', 'bag', -5); d(s, 'mood', -2); return 'Hasan abi bardağını aldı. "Dün seni görmedim evlat. Saymayı ben de bilirim." Sayı değişmedi.'; } },
        { ad: '"Bırakıyorum ödevi."', ac: 'Ödev kapanır. Hasan abi kırılır, istek artar.', f: (s) => { const g = gorevAktif(s, 'sponsor_toplanti'); dc(s, 'sponsor', 'bag', -5); d(s, 'istek', 3); if (g) gorevBitir(s, g, false, 'Ödevi bıraktın.'); return 'Hasan abi bir şey demedi. Bardağını yıkadı, yerine koydu. "Kapı aynı kapı. Gelecek toplantı da yerinde."'; } },
      ] },
    // Aynı paketten dört sahne daha; koşulları ve bedelleri oyunun kurallarına göre yeniden yazıldı
    { id: 'selin_eller', baslik: '"Ellerin."', tekSefer: true, metin: 'Sabah. Selin Hanım masanın yanında durdu, uzattığın dosyayı almadı. Kâğıdın ucu titriyordu. Tek kelime etti: "Ellerin."',
      kosul: (s) => (s.isVar && !s.kisiler.is.biliyor && !DAVRANIS(s.madde) && dow(s) < 4 && s.gun >= 3 && (s.hangover || s.yoksunluk >= 0.6) ? 1.6 : 0),
      sec: [
        { ad: '"Uykusuzum."', ac: 'Şüphe biraz düşer, bir yalan daha birikir.', f: (s) => { yalan(s, 'is', 8); return 'Selin Hanım dosyayı masaya bıraktırdı. "Uyuyun o zaman," dedi. Bir daha sormadı; ama gün boyu iki kez ellerine baktı.'; } },
        { ad: '"Bırakmaya çalışıyorum."', ac: 'İşyeri bilir.', f: (s) => { itiraf(s, 'is'); return 'Selin Hanım kapıyı itip kapattı. Uzun bir sessizlik. "Bunu bana söylemeniz kolay olmadı," dedi. "Dosya öğleden sonraya kalsın." Kimseye anlatmadı.'; } },
        { ad: 'Dosyayı bırak, koridora çık', ac: 'Performans düşer, şüphe artar.', f: (s) => { d(s, 'perf', -2); dc(s, 'is', 'suphe', 5); return 'Lavaboda soğuk suyun altında tuttun; geçmedi. Döndüğünde toplantı senin cümlen olmadan bitmişti.'; } },
      ] },
    { id: 'nuri_persembe', baslik: 'Kareli defter', tekSefer: true, metin: 'Perşembe akşamı, bakkal kapanmak üzere. Nuri amcanın defteri tezgâhta açık. "Yarın maaş günü evlat. Benim sayfam da yarın."',
      kosul: (s) => (dow(s) === 3 && s.isVar && (s.borc.nuri || 0) > 0 && !s.bakkalKapali ? 2.5 : 0),
      sec: [
        { ad: '"Bu hafta dursun amca."', ac: 'Bu cuma kesilmez, borç durur. Bir kez.', f: (s) => { s.nuriAtla = s.gun + 1; d(s, 'mood', -1); return 'Nuri amca kalemi kulağının arkasına koydu. "Bir hafta," dedi. İkincisini söylemedi; sen de sormadın.'; } },
        { ad: 'Şimdi öde', ac: 'Sayfa bu akşam kapanır.', kosul: (s) => s.para >= s.borc.nuri, f: (s) => { d(s, 'para', -s.borc.nuri); s.borc.nuri = 0; dc(s, 'nuri', 'bag', 4); d(s, 'mood', 2); return 'Nuri amca saydı, üstüne bir çizgi çekti, çizginin yanına tarih attı. "Cumayı beklemedin," dedi. Bir ekmek uzattı: "Bu deftere girmez."'; } },
        { ad: '"O hesap kapanmadı mı?"', ac: 'Yalan. Defter ondadır; borç yerinde durur.', f: (s) => { dc(s, 'nuri', 'bag', -6); d(s, 'mood', -2); return 'Nuri amca sayfayı sana çevirdi. Kendi el yazınla imzan duruyordu. "Unutmuşsundur," dedi. İkiniz de unutmadığını biliyordunuz.'; } },
      ] },
    { id: 'bos_sandalye', baslik: 'Boş sandalye', tekSefer: true, metin: 'Toplantı. En arkada bir sandalye boş kaldı. Kaan\'ın numarası hâlâ telefonunda; "gel" yazmıştın, "bir gün" yazmıştı.',
      kosul: (s) => (s.kaanOldu && s.kaanDavetSay >= 1 && s.bugun.includes('grup') ? 5 : 0),
      sec: [
        { ad: 'O sandalyeye otur', ac: 'Ağır gelir; ama istek düşer.', f: (s) => { d(s, 'mood', -4); d(s, 'istek', -6); if (s.sponsor) dc(s, 'sponsor', 'bag', 2); return 'Kimse adını anmadı. Çayın bitti, kalktın. Arkandan biri sandalyeyi yerine itti, sıradan çıkarmadı.'; } },
        { ad: 'Kendi yerinde kal, ona bakma', ac: 'Kolay olan.', f: (s) => { d(s, 'mood', -1); return 'Konuşanlara baktın, saate baktın, çaydanlığa baktın. Oraya bakmadın. Çıkarken orada olduğunu yine de biliyordun.'; } },
        { ad: 'Çık, eski sokaktan yürü', ac: 'İstek artar.', f: (s) => { d(s, 'mood', -2); d(s, 'istek', 8); return 'İkinizin hep durduğu köşe. Duvar aynı, lamba aynı. Ses hemen yanındaydı: "Onun için bir tane." Durmadan yürüdün, ama yavaş yürüdün.'; } },
      ] },
    { id: 'deniz_sayi', baslik: 'Kaçıncı gün', tekSefer: true, metin: 'Deniz kahveni önüne koydu. Buzdolabının kapağında, mıknatısın altında küçük bir kâğıt: her sabah bir çizgi atıyormuş. "Bugün kaç oldu?"',
      kosul: () => 0, // kaymanın ertesi sabahı yeniGun() sıraya koyar
      sec: [
        { ad: 'Sıfırlandığını söyle', ac: 'Zor cümle. Bağ güçlenir, istek düşer.', f: (s) => { dc(s, 'partner', 'bag', 4); d(s, 'istek', -4); d(s, 'mood', -2); return 'Deniz kâğıdı çıkardı, arkasını çevirdi. Yeni bir çizgi çekti, kalemi sana uzattı: "Yarınkini sen at."'; } },
        { ad: 'Eski sayıdan devam et', ac: 'Yalan. Tutmazsa ağır düşer.', kontrol: ['maske', 6], f: (s, ok) => { s.kisiler.partner.yalan++; if (ok) { d(s, 'mood', -4); return 'Deniz bir çizgi daha attı, gülümsedi. Kâğıtta artık yalnız senin bildiğin bir yanlış var.'; } dc(s, 'partner', 'bag', -9); return 'Deniz kalemi bıraktı. "Dün gece uyanıktım," dedi. Kâğıdı yırtmadı; mıknatısın altından alıp cebine koydu.'; } },
        { ad: '"Sayma şunu."', ac: 'Bağ zayıflar.', f: (s) => { dc(s, 'partner', 'bag', -4); return 'Deniz kâğıdı indirdi. Mıknatıs kapakta tek başına kaldı. O akşam ne sen sordun ne o.'; } },
      ] },
    { id: 'kom_oda', baslik: 'Üç numara', kosul: () => 0,
      metin: 'Garaj otelinin merdiven altı. Meryem Han önüne bir bardak su, yanına bir kesekâğıdı koydu. İçinde iki horoz şekeri ve katlanmış bir maaş bordrosu: Mecit Marmara. "Üç numara. Günlerdir yok. Hesabı kapandı. Bu kaldı."',
      sec: [
        { ad: 'Sahibini bulurum', ac: 'Görev başlar: şekeri sahibine ya da kızına götür. Söz vermiş olursun.', f: (s) => { const K = kom(s); K.oda = 'aldi'; s.canta.horoz = 1; gorevEkle(s, 'kom_horoz', s.gun + 4); komBag(s, 'meryem', 6); return 'Kesekâğıdını cebine koydun. Meryem Han başını salladı: "Meyhanede oturan bir memur varmış. Kızı da sabahları poliklinik kuyruğunda bekliyormuş."'; } },
        { ad: 'Bordroya bak, geri koy', ac: 'Adamın sırrını ondan önce öğrenirsin; taşımazsın.', f: (s) => { const K = kom(s); K.oda = 'bakti'; K.mermerSir = K.mermerSir || 'erken'; komBag(s, 'meryem', -2); komAn(s, 'meryem', 'kirgin'); return 'Bordronun altında bir kesinti, bir avans, bir avans daha. Net: sıfıra yakın. Kâğıdı katlayıp geri koydun. Meryem Han bir şey demedi; kesekâğıdını önlüğünün cebine attı.'; } },
        { ad: 'Karışma', ac: 'Reddetmek de bir cevaptır.', f: (s) => { const K = kom(s); K.oda = 'hayir'; komBag(s, 'meryem', -4); komAn(s, 'meryem', 'kirgin'); return 'Suyu içtin, kalktın. Meryem Han kesekâğıdını aldı, bardağı yıkadı. Arkandan bakmadı.'; } },
      ] },
    { id: 'kom_tezgah', baslik: 'Bin lira', kosul: () => 0,
      metin: 'Akşamüstü, meyhane. Safiye kapının yanında babasını bekliyor; içeri girmiyor. Köşe masadan Lütfi Bey ayağa kalktı: "Masamdaki bin lira yok. Bu kız yanımdan geçti." Sidre sürgüyü çekti. Safiye\'nin hırkasının cebinden katlanmış bir banknot çıktı. Fısıltıyla: "Ben almadım." Mermer Usta köşesinde, bardağına bakıyor.',
      sec: [
        { ad: 'Garsona dön: "Sen gördün."', ac: 'Tanık konuşursa Safiye temize çıkar. Konuşmazsa leke kalır.', kontrol: ['karizma', 5], f: (s, ok) => { const K = kom(s);
          if (ok) { K.tezgah = 'tanik'; komBag(s, 'safiye', 14); komAn(s, 'safiye', 'yardim'); komBag(s, 'mermer', -5); komAn(s, 'mermer', 'kirgin'); komBag(s, 'sidre', 3); komHaber(s, 'tanik'); d(s, 'mood', 4); return 'Garson tepsiyi bıraktı. "Parayı kızın cebine Lütfi Bey koydu. Paltosunu alırken. Gördüm." Sidre sürgüyü açtı, kapıyı gösterdi: "Lütfi Bey. Hesabınız bizden." Safiye sana baktı; bir şey demedi, başını eğdi. Mermer Usta ayağa kalkmaya davrandı, oturdu.'; }
          K.tezgah = 'tanikyok'; komBag(s, 'safiye', 4); komBag(s, 'sidre', -2); d(s, 'mood', -3); return 'Garson yere baktı: "Ben bir şey görmedim abi." İşinden olmaktan korkuyor. Sidre bin lirayı kasadan çıkarıp Lütfi Bey\'in önüne koydu: "Kız benim misafirim. Konu kapandı." Kapanmadı; Safiye banknotu masaya bırakıp çıktı.'; } },
        { ad: 'Bin lirayı sen ver, kapansın', ac: '−1.000₺. Rezalet çıkmaz; ama ödemek, inanmak gibi durur.', kosul: (s) => s.para >= 100, f: (s) => { const K = kom(s); d(s, 'para', -100); K.tezgah = 'odedi'; komBag(s, 'sidre', 6); komBag(s, 'safiye', -8); komAn(s, 'safiye', 'borc'); komHaber(s, 'odedi'); return 'Parayı masaya koydun. Lütfi Bey saydı, cebine attı. Sidre sürgüyü açtı. Safiye yanından geçerken durdu: "Ödediniz. Demek inandınız." Sesi yükselmedi bile.'; } },
        { ad: 'Karışma', ac: 'Senin kavgan değil.', f: (s) => { const K = kom(s); K.tezgah = 'karismadi'; komBag(s, 'safiye', -12); komAn(s, 'safiye', 'kirgin'); komBag(s, 'sidre', -3); d(s, 'mood', -3); return 'Bardağına baktın. Sidre parayı kasadan kapattı, Lütfi Bey\'e kapıyı gösterdi. Safiye çıkarken kimseye bakmadı. Mermer Usta\'nın omuzları sarsılıyordu; o da kalkmadı.'; } },
      ] },
    { id: 'kom_ev', baslik: 'Gidecek yer', kosul: () => 0,
      metin: 'Sidre fişi katladı; Mermer Usta\'nın önüne değil, senin önüne koydu. "Marmara günlerdir bu masada. Ya evine gider ya bu kapıyı ona da sürgülerim." Mermer Usta ayağa kalktı, sandalyeye tutundu: "Sayın beyefendi, bana refakat eder misiniz? Kapıya kadar tek başıma gidebiliyorum. Zile uzanamıyorum."',
      sec: [
        { ad: 'Eve götür, zile sen bas', ac: (s) => (kom(s).safiye.gor ? 'Safiye akşamları evde; kapıyı o açar.' : 'Kapıyı kimin açacağını bilmiyorsun.'), f: (s) => { const K = kom(s);
          if (K.safiye.gor >= 1 && K.safiye.bag >= 15) { K.marmara = 'evde'; K.evdeGun = s.gun; komBag(s, 'mermer', 12); komAn(s, 'mermer', 'yardim'); komBag(s, 'safiye', 12); komBag(s, 'sidre', 6); komAn(s, 'sidre', 'yardim'); komHaber(s, 'eve'); d(s, 'mood', 5); d(s, 'istek', -4); xpVer(s, 'irade', 2); return 'Üç kat merdiven. Her sahanlıkta durdu, ceketini düzeltti. Zile sen bastın. Kapıyı Safiye açtı. "Baba." Tek kelime. Kenara çekildi; Mermer Usta eşikte ayakkabılarını çıkardı, içeriden bir çocuk sesi geldi. Safiye kapıyı kapatmadan sana baktı. "Siz de girin" demedi. "Yarın gelin" dedi.'; }
          K.marmara = null; K.evGun = s.gun + 2; komBag(s, 'mermer', -6); d(s, 'mood', -4); return 'Zile bastın. Kapıyı tanımadığın bir kadın açtı; gözleri kızarmış, kucağında bir çocuk. "Maaş nerede Mecit?" Mermer Usta cevap veremedi. Kapı kapanmadı, ama o merdiveni indi; sen de arkasından. Aşağıda durdu: "Kapıyı kimin açacağını bilmek lazımmış efendim. Kızım açsaydı girerdim."'; } },
        { ad: 'Önce polikliniğe götür', ac: 'Tedavi başlar; ama ailenin kararını sen vermiş olursun.', f: (s) => { const K = kom(s); K.marmara = 'tedavi'; K.evdeGun = s.gun; komBag(s, 'mermer', 6); komBag(s, 'sidre', 8); komAn(s, 'sidre', 'yardim'); if (K.safiye.gor) komBag(s, 'safiye', -8); komHaber(s, 'tedavi'); d(s, 'istek', -3); xpVer(s, 'irade', 2); return 'Ertesi sabah poliklinik kuyruğunda yanında durdun. Formu kendi doldurdu; el yazısı hâlâ memur yazısı. "Yatış değil, ayaktan takip," dedi doktor. Mermer Usta sıra numarasını cüzdanına koydu: "İlk defa bir evrakın altına kendi adıma imza attım efendim." Eve haber veren olmadı; Safiye başkasından duyacak.'; } },
        { ad: 'Benim işim değil', ac: 'Reddetmek de bir cevaptır.', f: (s) => { const K = kom(s); K.marmara = null; K.evGun = s.gun + 4; komBag(s, 'sidre', -6); komAn(s, 'sidre', 'kirgin'); komBag(s, 'mermer', -4); return 'Fişi geri ittin. Sidre bir şey demedi; fişi kasaya değil, sarı küpe attı. Mermer Usta oturdu: "Haklısınız efendim. Ben de olsam refakat etmezdim kendime."'; } },
      ] },
    { id: 'kom_kayikci', baslik: 'Kayıkçı', kosul: () => 0,
      metin: 'Kapanışa yakın. Sidre sürgüyü çekti, karşına oturdu. "Karşıya geçmek istiyorsun; yüzünden belli. Geçiren biri var, ona Kayıkçı derler. Dokuz yıldır kuru. Sabahları gölette kürek çektirir; kimseye nutuk atmaz. Yerini bir ben bilirim. Önce soframa otur: üç gün, üç tabak. Aç adamı o kayığa bindirmem."',
      sec: [
        { ad: 'Otururum', ac: 'Görev başlar: üç ayrı gün Sidre\'nin sofrasına otur. Söz vermiş olursun.', f: (s) => { const K = kom(s); K.kayik = 'sofra'; K.sofra = 0; gorevEkle(s, 'kom_sofra', s.gun + 6); komBag(s, 'sidre', 5); return 'Sidre önüne bir kaşık koydu. "Yarın. Çorba mercimek."'; } },
        { ad: 'Ece\'den öğrenirim', ac: 'Arkasından sormuş olursun. Sidre duyar.', kosul: (s) => !s.hik.eceSon && s.hik.eceKarar !== 'gitti', kontrol: ['sokak', 5], f: (s, ok) => { const K = kom(s); komBag(s, 'sidre', -10);
          if (ok) { K.kayik = 'buldu'; K.kayikGun = s.gun; komHaber(s, 'kayikci'); kayikEtki(s); return 'Ece bardağı silerken söyledi: "Gölet. Sabah yediden önce. Sarı kayık." Ertesi sabah oradaydı. Sidre de duymuştu; akşam kapıdan girerken yüzüne baktı, tabağını yine de koydu.'; }
          K.kayik = 'yok'; return 'Ece omuz silkti: "Bilsem de söylemem. Sidre abla duyar." Duydu da.'; } },
        { ad: 'İstemem', ac: 'Karşıya geçmek isteyen sen değilsin; öyle diyorsun.', f: (s) => { const K = kom(s); K.kayik = 'hayir'; komBag(s, 'sidre', -2); return 'Sidre sürgüyü açtı. "Olur. Kapı da kayık da yerinde."'; } },
      ] },
  );

  const ADX = {
    MAX_GUN, GUNLER, GUN_JETON, gunJeton, YERLER, EYLEMLER, OLAYLAR, BAHANELER, RUTBELER, ATLAS, SON_METIN, HEDEFLER,
    yeniOyun, gunBasla, eylemler, eylemYap, aksamBasla, aksam, gece, siradakiOlay, olayCoz, yeniGun, saglikTavan, SINAV, SES_CEVAP, bolgeGecis,
    HAYAT, GOREV, hayat, gorevAktif, aksamMaddeleri, tolM, madAd, coz, haltHesapla, sabahSecenek, sabahKullan,
    MESAJLAR, mesajSecenek, mesajCevapla, mesajUret, IC, sesSecenek, sesKonus, sesIsrar, diyalogAgaci, etkiUygula,
    rutbe, bahane, hedef, modlar, maxSuphe, bilenSayisi, toplamYalan, enGucluBahane, stokFiyat, geceFiyat, dow, haftaSonu, rnd,
    NIYETLER, niyetSecenekleri, niyetUygula, haberler, banka, yasal, nobetRiski, TL, ayrildi, cemoGider,
    komListe, komNerede, komBasamak, komSoz, KOM_BASAMAK, NITELIK, GECMISLER, HUYLAR, YETENEKLER, URUN, karakter, yetenekListe, yetenekAl, urunler, satinAl, ESYA, satilik, esyaSat, yazListe, yazGonder, taksiFiyat, taksi, skuterFiyat, skuterVar, skuterKirala, saglikVeri, adimEkle, evdeAnne, cantaListe, esyaKullan, rpgHazirla, att, perk, sans,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = ADX;
  else root.ADX = ADX;
})(this);
