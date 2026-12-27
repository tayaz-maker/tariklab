'use strict';

// Apartman'ın duvar gazetesi. Akrep Postası pazartesi çıkar. Manşet, geçen hafta
// gerçekten olan bir şeydir: oyuncunun yaptığı ya da başına gelen. İlanlar hayattır.
const Gazete = (() => {
  if (SADE) return;
  const say = ['kaz', 'calinan', 'verilen', 'kazK', 'kayK', 'kumarNet', 'olen', 'paket', 'imece'];
  const cekim = () => ({ ...Object.fromEntries(say.map(k => [k, G.ist[k] || 0])), kira:G.kiraKacan || 0, evsiz:!!G.evsiz,
    vurgun:G.vurgunAdet || 0, fiyat:G.fiyat, olay:(G.buAy || []).length, imza:G.mahir?.imza || 0, liste:Liste.biten().length });
  // [koşul, manşet, spot]. d haftanın farkı. Önemlisi önce gelir, aynı manşet ikinci kez atılmaz.
  const manset = {
    kilit:[d => d.evsiz, 'KİLİT DEĞİŞTİ, ZİL KALDI', () => G.ad + ' ile kardeşi kapının önünde. Hatice Hanım “Çorba sahanlıkta,” dedi. Çilingir konuşmadı, fiş kesti.'],
    kasa:[d => d.vurgun > 0, 'DEPO 9 HAFİFLEMİŞ', d => 'Sayımda ' + d.vurgun + ' kez eksik çıktı. Bekçi uyumadığını, uykusunda söyledi.'],
    olum:[d => d.olen > 0, 'SOKAKTA BİR SAAT DURDU', () => 'Kolunda sıfır, cebinde yarına randevu kâğıdı vardı. Kâğıt iade alınmadı.'],
    cep:[d => d.calinan >= 6, 'CEPLER DİKİLİYOR', d => 'Mahallede ' + fmt(d.calinan) + ' eksik. Terzi herkesin cebini kapattı, kendininkini en son.'],
    comert:[d => d.verilen >= 8, 'BU MAHALLEDE BİRİ SAAT DAĞITIYOR', d => fmt(d.verilen) + ' el değiştirmiş. Adını sorduk. “Yazmayın,” dedi. Yazdık, ' + G.ad + '.'],
    imece:[d => d.imece > 0, 'SON DAKİKADA BİR SOKAK', () => 'Kolundaki sıfıra bir vardı. On iki kişi birer dakika verdi. Sekizi geri istiyor.'],
    bilek:[d => d.kazK >= 2, 'RECEP’İN BİLEĞİ SARGIDA', d => d.kazK + ' el kaybetti. Kahveci masaya yeni örtü aldı, masa payından.'],
    kirik:[d => d.kayK >= 2, 'KURYE BİLEĞİNİ KAHVEDE UNUTTU', () => 'Bulan Recep. Geri vermeyi düşünmüyor.'],
    tura:[d => d.kumarNet <= -16, 'YAZI GELDİ, TURA GİTTİ', d => 'Bir müşteri kahvede ' + fmt(-d.kumarNet) + ' bıraktı. Çay ikram edildi, bardak edilmedi.'],
    dik:[d => d.kumarNet >= 16, 'PARA DİK DURDU', () => 'Kahveci “Teknik arıza,” dedi. Arıza kazanan tarafa ödendi.'],
    kapi:[d => d.paket >= 44, 'BİR HAFTADA ÇOK KAPI ÇALINDI', d => d.paket + ' paket, bir çift ayakkabı. Ayakkabı ifade veremeyecek durumda.'],
    kira:[d => d.kira > 0, 'HATİCE HANIM İDARE EDİYOR', () => 'Kaç kişiyi idare ettiğini parmakla saydı. Görenler kira sandı.'],
    sapka:[d => d.imza > 0, 'KÖPRÜ YOLUNDA ŞAPKALI BİR BEY', () => 'Kimseyi zorlamadığı bildirildi. Zorlamadığı üç kişi aranıyor.'],
    liste:[d => d.liste > 0, 'KÂRSIZ BİR İŞ TAMAMLANDI', () => 'Bir kurye yapacak listesinden bir satır çizmiş. İktisatçılar şaşkın.'],
    merdiven:[d => d.paket <= 18, 'PAKETLER MERDİVENDE KALDI', () => 'Amir “Yürüyen çıkar,” dedi. Paketler yürümedi.'],
    zam:[d => d.fiyat >= .09, 'ETİKET ETİKETİ GEÇTİ', () => 'Bakkal Nuri aynı gün iki kez etiket bastı. İlki ikincinin yanında ucuz kaldı.'],
    hafta:[() => true, 'GEÇEN HAFTA GEÇTİ', () => 'Uzmanlar bu haftanın da geçeceğini söylüyor. Uzman, Muhtar Şükrü.'],
    sakin:[() => true, 'BU HAFTA KİMSE BİR ŞEY YAPMADI', () => 'Yapan varsa da bize yakalanmadı. Muhabirimiz berberde.'],
    hava:[() => true, 'YAĞMUR, ARALIKLARLA HAYAT', () => 'Meteoroloji şemsiye öneriyor. Şemsiye dakikayla.']
  };
  // İlanlar. İkinci sütunu olan ilanın temiz dili ayrıdır. Yer adları Daramcık'ın öteki oyunlarıyla ortaktır.
  const ilan = [
    ['KİRALIK', 'Otuzbirler Apartmanı, bodrum. Güneş almaz, laf alır.', 'Bodrum kat. Güneş almaz, laf alır.'],
    ['ZAYİ', 'Kimliğimi ve geçen perşembeyi kaybettim. İkisi de hükümsüzdür.'],
    ['SATILIK', 'Az kullanılmış umut. Vadesi geçmemiştir.'],
    ['DEVREN', 'Döllük Apartmanı yöneticiliği. Eski yönetici sağdır, balkondadır, inmiyor.', 'Apartman yöneticiliği. Eski yönetici sağdır, balkondadır, inmiyor.'],
    ['SU', 'Ampınar Çeşmesi çarşamba akmayacak. Perşembe de akmaz, çarşambadan belli.'],
    ['DERS', 'Yavaş yürüme kursu. Ebediye’ye hazırlık. İlk derse koşarak geliniz.'],
    ['ARANIYOR', 'Dalıyarak köyünden gelen hısımımız. Köyün adını sorana kızıyor.', 'Köyden gelen hısımımız. Adını sorana kızıyor.'],
    ['TAKAS', 'İki bayram sabahını bir tam uykuyla değişirim.'],
    ['DAVET', 'Sikkale’de gün doğumu. Doksan altı basamak. Yaşlılar dünden başlasın.'],
    ['ELDEN', 'Damatlık. Bir kez giyildi, yarısına kadar.'],
    ['DUYURU', 'Yaraklı Sokak’ta kanal açıldı. Koku cumaya biter, sokağın adı kalır.', 'Arka sokakta kanal açıldı. Koku cumaya biter.'],
    ['İHTAR', 'Merdivene bisiklet bırakan gelip bisikletini alsın. Merdiveni de getirsin.'],
    ['ELEMAN', 'Sokhane kapısına nöbetçi. Uzun boylu, kısa cümleli.'],
    ['TEŞEKKÜR', 'Son dakikama yetişen komşulara. Adlarınızı yazardım, borç çıkar diye yazmadım.']
  ];
  const defter = () => G.gazete ??= { sayilar:[], eski:null };
  function sabah() {
    if (G.ebediye || G.kule) return;
    const d = defter();
    d.eski ??= cekim();
    if (haftaGunu() !== 1 || G.gun < 8 || d.sayilar.at(-1)?.gun === G.gun) return;
    const s = cekim(), e = d.eski, f = Object.fromEntries(Object.keys(s).map(k => [k, k === 'evsiz' ? s.evsiz && !e.evsiz : +(s[k] - (e[k] || 0)).toFixed(3)]));
    const eski = d.sayilar.map(x => x.m), uygun = Object.keys(manset).filter(k => !eski.includes(k) && manset[k][0](f));
    d.sayilar.push({ gun:G.gun, m:uygun[0], iki:uygun.find((k, i) => i && !['hafta', 'sakin', 'hava'].includes(k)) || null, f,
      ilan:[0, 1, 2].map(i => ((G.tohum || 0) + d.sayilar.length * 3 + i) % ilan.length), erzak:+enf(DENGE.FOOD).toFixed(3), kopru:+kopruUcreti().toFixed(3) });
    d.eski = s;
  }
  function sayfa(s) {
    const e = (etiket, sinif, metin) => { const x = document.createElement(etiket); x.className = sinif; if (metin) x.textContent = metin; return x; };
    const k = e('article', 'gazete');
    k.append(e('b', 'gzAd', 'AKREP POSTASI'), e('small', 'gzKunye', 'Sayı ' + Math.ceil(s.gun / 7) + ' · ' + s.gun + '. gün · Duvardan okunur, sökmek yasak'));
    k.append(e('h3', '', manset[s.m][1]), e('p', 'gzSpot', manset[s.m][2](s.f)));
    if (s.iki) k.append(e('h4', '', manset[s.iki][1]), e('p', '', manset[s.iki][2](s.f)));
    k.append(e('p', 'gzBorsa', 'Erzak ' + fmt(s.erzak) + ' · Köprü ' + fmt(s.kopru) + ' · Umut, işlem görmedi'));
    const l = e('div', 'gzIlan');
    for (const i of s.ilan) { const [b, sert, temiz] = ilan[i], p = e('p', ''); p.append(e('b', '', b + ' '), Yer(Dil.sec(sert, temiz || sert))); l.append(p); }
    k.append(l);
    return k;
  }
  function ekran(api) {
    if (G.ebediye || G.kule) return;
    const s = G.gazete?.sayilar || [];
    if (s.length) $('telIcerik').prepend(sayfa(s.at(-1)));
    if (G.kart) { const k = api.yazi('Bu sabah', G.kart); $('telIcerik').prepend(k); }
  }
  const bugun = () => !!G && G.gazete?.sayilar.at(-1)?.gun === G.gun && !G.ebediye && !G.kule;
  function gazeteIlan() { return bugun() ? 'Akrep Postası çıktı. Manşet, “' + manset[G.gazete.sayilar.at(-1).m][1] + '”' : ''; }
  // Ölüm dekontunda yarınki sayı.
  function fis(s) {
    if (G.neden) s.push(['n', 'Akrep Postası, yarınki sayı · “' + (G.itibar >= 8 ? G.ad + ' bugün gelmedi. Kahvede bir sandalye boş, kimse çekmedi.' :
      G.ist.paket >= 60 ? G.ist.paket + ' kapı çalmış bir kurye durdu. Kapıların üçü üzülmüş.' : 'Bir kolda saat durdu. Paketler başka kola yazıldı.') + '”']);
    else if (G.kule?.son && G.gazete?.sayilar.length) s.push(['Akrep Postası', G.gazete.sayilar.length + ' sayıda ' + G.gazete.sayilar.filter(x => !['hafta', 'sakin', 'hava'].includes(x.m)).length + ' kez manşettin']);
  }
  Dakka.bagla('haber', ekran);
  return { sabah, ilan:gazeteIlan, fis, sayfa, manset, ilanlar:ilan };
})();
if (!SADE) Mahalle.ekle(Gazete);
