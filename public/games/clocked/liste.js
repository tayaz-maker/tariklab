'use strict';

// Son 100 Gün'ün listesi. Orada ölümden önce, burada saat bitmeden.
// Altı şeyden üçü seçilir, her biri üç adım. Kârı yok. Günde bir adım atılır,
// köprüden geçince kalan bu kıyıda kalır. Karşılığı yalnız dekontta ve sondadır.
const ONERI_LISTE = { ilk:11, sec:3 }; // Elif on sekizine bastıktan üç gün sonra. Altıdan üçü.
// Daramcık'ın öteki oyunlarıyla ortak yer adları. Temiz dilde düz adları okunur.
const Yer = s => SADE || Ayar.deger.sert ? s : s.replaceAll('Sikkale’nin taşları', 'eski kalenin taşları').replaceAll('Sikkale', 'Eski Kale')
  .replaceAll('Sokhane', 'Bodrum').replaceAll('Sokkum Sokak', 'Arka sokak').replaceAll('Otuzbirler Apartmanı', 'Köşedeki apartman').replaceAll('Ampınar Çeşmesi', 'Mahalle çeşmesi');
const Liste = (() => {
  if (SADE) return;
  const a = ONERI_LISTE;
  // [ad, özet, bitince, kalınca, adımlar]. Adım: [ad, metin, dakika, seçenekler]. Seçenek: [yazı, sonuç, saat, itibar, aranma].
  const is = {
    deniz: ['Denizi gör', 'Kıyı kiralık olalı karşıdan bakıyorsunuz. Ayağın değecek.',
      'Denize girdin. Tuzu üç gün kolunda kaldı, yıkamadın.', 'Deniz yerinde duruyor. Sen gidemedin.', [
      ['Yol', 'Kahveci haritayı peçeteye çizdi. Sahilin sekiz girişi var, yedisi turnikeli. Sekizincisi Sikkale’nin taşları.', 20, [
        ['Peçeteyi al, çay ısmarla', 'Peçetenin arkasına hesabı da yazmış. Yol bedava, çay değil.', -.25],
        ['Yolu Elif’e sor', 'Elif biliyormuş. “Babamla gitmiştik. Sen uyuyordun. Uyandırmadık, sonra da söylemedik.”']]],
      ['Doksan altı basamak', 'Sikkale’nin doksan altı basamağı var. Babanın borcu kadar. Kapıda bilet kesiyorlar.', 40, [
        ['Bilet al', 'Biletçi bileti kesti, basamakları kesmedi. Doksan altısını da saydın.', -1],
        ['Telin altından geç', 'Pantolonun yırtıldı. Zabıta fenerini denize tuttu. Deniz kaçmadı.', 0, 0, .5]]],
      ['Su', 'Güneş daha doğmadı. Taşlar boş, su simsiyah ve sana ait.', 60, [
        ['Soyun, gir', ['Soğuk her yerini tek tek saydı. Taşakların istifa etti. Küfrettin, güldün, sırtüstü yattın. Balıkçı uzaktan alkışladı, neyi alkışladığını sormadın.',
          'Soğuk her yerini tek tek saydı. Küfrettin, güldün, sırtüstü yattın. Balıkçı uzaktan alkışladı.']],
        ['Elif’i ara, sesi dinlet', 'Telefonu suya uzattın. İkiniz de konuşmadınız. Elif “Biraz daha,” dedi.']]]]],
    alacak: ['Babanın alacağını bul', 'Herkes babandan alacaklıydı. Bir kişi hariç.',
      'Babanın tek alacağı kapandı. Ne aldığını deftere yazmadın.', 'Bodrumda bir adam hâlâ kapı sesine bakıyor.', [
      ['Islak kâğıt', 'Cüzdanın astarından bir senet çıktı. Üç saat. Otuzbirler Apartmanı, bodrum. Adı ıslanmış.', 20, [
        ['Muhtara okut', 'Muhtar adı okudu, tarifeyi de okudu. “Cevat. Yaşıyor. Ben de şaşırdım.”', -.25],
        ['Zillere tek tek bas', ['On dört zil, on üç küfür, bir “Sikerim zilini.” Sonuncusu babanın adını duyunca kapıyı tuttu.',
          'On dört zil, on üç azar. Sonuncusu babanın adını duyunca kapıyı tuttu.']]]],
      ['Bodrum', 'Cevat’ın kolunda beş saat var. “Ben o adama borçluyum,” dedi. “Yalnız saati değil.”', 30, [
        ['Otur, anlatsın', 'Baban bir gece onun vardiyasını tutmuş. Cevat o gece karısının başında bekleyebilmiş. Kadın mutfaktan sana çay getirdi.'],
        ['“Üç saat,” de', '“Haklısın,” dedi. Haklı olduğun için bir süre kimse konuşmadı.']]],
      ['Hesap', 'Cevat kolunu uzattı. Üç saati verirse ikisi kalıyor.', 10, [
        ['Üç saati al', 'Aldın. Kâğıtta yazan buydu. Yazmayan kısmı sende kaldı.', 3, -1],
        ['Senedi yırt', 'Kâğıdı yırttın. Yarısını istedi, cüzdanına koydu. “Bu da benim senedim,” dedi.', 0, 1]]]]],
    kedi: ['Sarı kediye ev bul', 'Üç apartmanda üç adı var. Kapısı yok.',
      'Sarı kedinin bir kapısı var. İçeriden tırmalıyor.', 'Sarı kedi hâlâ üç kapının ortasında oturuyor.', [
      ['Adı', 'Nuri “Veresiye” diyor, Hatice Teyze “Paşa”, berber “Zam.” Üçüne de bakmıyor.', 10, [
        ['Veresiye kalsın', 'Nuri deftere yazdı. Borç hanesi boş. Mahallede ilk.'],
        ['“Saat” koy', 'Çağırınca herkes koluna baktı. Kedi gelmedi, üç komşu geldi.']]],
      ['Kulak', 'Bir kulağı yırtık. Veteriner dakikayla bakıyor, ağrıyı ayrı yazıyor.', 30, [
        ['Veterinere götür', 'İki dikiş, bir külah. Külahla üç gün Vadeci’ye benzedi.', -1],
        ['Hatice Teyze baksın', 'Kolonya, pamuk, yetmiş bir yıllık el. Kedi bir kez bağırdı, Hatice iki kez.']]],
      ['Kapı', 'Akşam oldu. Bir kapı açık kalacaksa bu akşam kalacak.', 10, [
        ['Nuri’nin kepengini aralık bıraktır', '“Fare için,” dedi Nuri. Faresi yok. Kedi terazide uyudu, üç buçuk kilo çıktı.', 0, 1],
        ['Eve al', 'Elif yastığını böldü. Sabah kedi ortadaydı, siz kenarda.', 0, 0, 0, () => G.evsiz ? 'Kapı kilitli' : '']]]]],
    gece: ['Bir geceyi israf et', 'On dokuz yaşındasın. Boşa geçmiş tek gecen yok.',
      'Bir geceyi boşa harcadın. Listedeki en dolu gece o çıktı.', 'Hiç israf etmedin. Hepsi gitti.', [
      ['Gömlek', 'Dolapta tek kıyafet var, üstünde deponun adı yazıyor.', 20, [
        ['Eskiciden gömlek al', 'Cebinden başkasının sinema bileti çıktı. Film dün bitmiş, sen başlıyorsun.', -.5],
        ['Yeleği ters giy', 'Reflektör içeride kaldı. Karanlıkta ilk kez kimse seni görmedi.']]],
      ['Sokhane', 'Sokkum Sokak, bodrum kat. Kapıda Tırtıl Metin. Kimlik değil, bilek soruyor.', 90, [
        ['Gir, dans et', ['Elli kişi omuz omuza, ter, duman, yanlış bele dolanmış eller. Birini öptün, adını sormadın. O da saatini sormadı. Hayatının en pahalı doksan dakikası, helal olsun amk.',
          'Elli kişi omuz omuza. Birini öptün, adını sormadın. O da saatini sormadı. Hayatının en pahalı doksan dakikası, helal olsun.'], -1],
        ['Kapıda Metin’le laflat', 'Metin eskiden kaptanmış. İçeri hiç girmemiş. “Ben müziği kapıdan severim,” dedi.']]],
      ['Sabah çorbası', 'Saat beş. Çorbacıda yedi kişi var, yedisi de dün yaşamış.', 20, [
        ['Herkese ısmarla', 'Yedi kaşık aynı anda durdu. Çorbacı hesabı küsuratsız yazdı.', -1, 1],
        ['Tek kâse, iki kaşık iste', 'Karşına oturan konuşmadı, kâseyi ortaya itti. Kalkarken “Yarın da israf edelim,” dedi.']]]]],
    mum: ['Elif’in mumu', 'On sekizine bastığı gece pasta yoktu. Kira vardı.',
      'Elif mumunu üfledi. Dileğini söylemedi, zam gelir diye.', 'On sekiz mum bakkalda, rafta. Tozunu Nuri alıyor.', [
      ['Pasta', 'Nuri’de pasta yok. Kakaolu bir şey var, adını o da bilmiyor.', 10, [
        ['Al', 'Kutuyu kurdeleyle bağladı. Kurdele, veresiye defterinin ipi.', -.5],
        ['Hatice Teyze’ye un götür', '“Yumurtasız kek olmaz,” dedi. Oldu. Sormadın.']]],
      ['On sekiz mum', 'Mumun tanesi bir dakika. On sekiz mum, on sekiz dakika.', 10, [
        ['On sekizini de al', 'Satıcı bir tane fazla koydu. “Seneye,” dedi. Mahallede duyduğun en iddialı söz.', -.3],
        ['Bir tane al, on sekiz kere üflesin', 'On birincide gülmekten üfleyemedi. “Say,” dedi. Saydın.']]],
      ['Dilek', 'Elif mumun önünde duruyor. Kolundaki rakamlar yüzüne yeşil vuruyor.', 15, [
        ['“Ne diledin?” diye sor', '“Söylersem zam gelir,” dedi.'],
        ['Elinle kolunu kapat', 'Yeşil söndü. Bir süre ikiniz de kaç saatiniz olduğunu bilmediniz.']]]]],
    islik: ['Babanın ıslığını tamamla', 'Merdivende çaldığı bir ıslık vardı. Sonunu hatırlamıyorsun.',
      'Islığın sonunu biliyorsun. Yol boşsa çalarsın.', 'Islık yine aynı yerde kesildi.', [
      ['İlk yarısı', 'Elif başını biliyor, sen ortasını. Sonu ikinizde de yok.', 10, [
        ['Kahvede çal', 'Dört kişi dört ayrı türkü söyledi. Beşincisi “O ıslık değildi,” dedi. “İşaretti.”'],
        ['Hatice Teyze’ye çal', '“Kira günü çalardı,” dedi. “Kapıyı açmadan anlardım, verecek mi, vermeyecek mi.”']]],
      ['Radyo', 'Gece radyosu istek hattını açtı. “Islıkla istek ilk,” dediler. “Canlı yayın dakikayla.”', 15, [
        ['Canlı yayında çal', 'Akrep Sokağı dinledi. Üç pencereden ıslık geldi. Üçü de aynı yerde kesildi.', -.5],
        ['Mektupla anlat', '“Merdiveni ikişer çıkan bir ıslık,” diye yazdın. Spiker okurken sesi titredi. Cızırtı dedi.']]],
      ['Sonu', 'Gece kapının önünden bir ses geçti. Islık. Sonuna kadar.', 5, [
        ['Çık, bak', 'Vardiyadan dönen yaşlı bir kurye. “Baban öğretti,” dedi. “Yol boşsa sonunu çalarsın.”'],
        ['Kal, eşlik et', 'Sonunu birlikte çaldınız. Ayak sesleri uzaklaştı. Artık biliyorsun.']]]]]
  };
  const adlar = Object.keys(is);
  const defter = () => G.liste ??= { sec:[], adim:{}, son:'', gun:0 };
  const biten = d => d.sec.filter(id => (d.adim[id] || 0) >= is[id][4].length);
  const metin = s => Yer(Array.isArray(s) ? Dil.sec(...s) : s);
  const kisa = h => (h > 0 ? '+' : '−') + fmt(Math.abs(h));
  function bedel([, , h = 0, it = 0, r = 0]) {
    return [h && kisa(h), it && (it > 0 ? '+' : '') + it + ' itibar', r && '+' + String(r).replace('.', ',') + ' aranma'].filter(Boolean).map(x => ' · ' + x).join('');
  }
  function ekran(api) {
    if (G.gun < a.ilk && !G.ebediye) return api.yazi('Liste', 'Elif bir kâğıt arıyor. ' + a.ilk + '. gün bulur.');
    const d = defter();
    if (d.sec.length < a.sec) {
      if (G.ebediye || G.kule) return api.yazi('Boş kâğıt', 'Seçmeden geçtiniz. Kâğıt öteki kıyıda, masanın üstünde.');
      api.yazi('Elif’in kâğıdı', '“Ölünce ne kaldı diye soruyorlar. Biz önce yazalım. Üç şey seç. Hiçbiri kâr getirmesin.” Seçilen ' + d.sec.length + '/' + a.sec + '.');
      for (const id of adlar) if (!d.sec.includes(id)) api.islem('sec_' + id, is[id][0], 1, () => {
        d.sec.push(id); d.adim[id] = 0;
        return is[id][1] + (d.sec.length === a.sec ? ' Liste tamam. Elif altına “kârsız” yazdı.' : '');
      });
      return;
    }
    const b = biten(d);
    api.yazi('Liste · ' + b.length + '/' + a.sec, d.son || 'Günde bir adım. Fazlası mesaiye girer.');
    for (const id of d.sec) {
      const [ad, ozet, bitti, kaldi, adim] = is[id], n = d.adim[id] || 0;
      const isaret = '●'.repeat(n) + '○'.repeat(adim.length - n);
      if (n >= adim.length) { api.yazi(isaret + ' ' + ad, bitti); continue; }
      if (G.ebediye || G.kule) { api.yazi(isaret + ' ' + ad, 'Öteki kıyıda kaldı. ' + kaldi); continue; }
      if (d.gun === G.gun) { api.yazi(isaret + ' ' + ad, ozet + ' Sırada: ' + Yer(adim[n][0]) + '. Yarın.'); continue; }
      const [baslik, yer, dk, sec] = adim[n];
      api.yazi(isaret + ' ' + ad + ' · ' + Yer(baslik), Yer(yer));
      sec.forEach((s, i) => {
        const [t, , h = 0, it = 0, r = 0, kilit] = s;
        api.islem('liste_' + id + '_' + n + '_' + i, t + bedel(s), dk, () => {
          d.adim[id] = n + 1; d.gun = G.gun; d.son = metin(s[1]);
          if (h > 0) al(h);
          if (h < 0) ver(-h, 'Liste');
          G.itibar = clamp(G.itibar + it, 0, DENGE.REP_CAP); G.aranma += r; G.gost = G.t;
          return d.son;
        }, kilit?.() || (h < 0 && G.t <= -h + dk / 60 ? 'Saatin yetmez' : ''));
      });
    }
  }
  function ilan() {
    if (G.ebediye || G.kule) return '';
    if (G.gun === a.ilk) return 'Elif bir liste yapmış. Dakkafon’da Liste.';
    return '';
  }
  function fis(s) {
    const d = G.liste;
    if (!d?.sec.length) return;
    const b = biten(d), k = d.sec.find(id => !b.includes(id));
    const ad = b.map(id => is[id][0]).join(', '); // Uzun adlar fişe sığmaz.
    s.push(['Liste', b.length + '/' + a.sec + (b.length === a.sec ? ' · kârsız, tamam' : ad && ad.length < 36 ? ' · ' + ad : '')]);
    if (b.length) s.push(['n', is[b.at(-1)][2]]);
    if (k && (G.neden || G.kule || G.ebediye)) s.push(['n', is[k][3]]);
  }
  function soz(son) {
    const d = G.liste;
    if (!d || !biten(d).length) return '';
    return { dagit:'Listenin arkasına biri kendi üç şeyini yazmış. Sıra onda.',
      baskan:'Liste hâlâ cebinde. Masanın üstüne koymadın.',
      kac:'Listeyi Elif taşıyor. Altında üç satır boş bırakmış.' }[son];
  }
  Dakka.bagla('liste', ekran);
  return { ekran, ilan, fis, soz, biten:() => G.liste ? biten(G.liste) : [], is };
})();
if (!SADE) Mahalle.ekle(Liste);
