'use strict';

if (!SADE) {
  ayOlayi('yonetici','Apartman kurası','ev','hatice','Apartman yöneticiliği kurayla bir kiracıya kaldı.',
    'Çekilişten kapıcı çıktı. Şimdi kendi maaşını ödeyemedi diye kendine ihtar çekecek.',[
      ['Aidat açığını kapat','Kapıcı maaşını aldı. Önce kendi elini sıktı, sonra seninkini.',-3,2],
      ['Kurayı ev sahipleriyle tekrarla','Kiracıları kurtardın. Ev sahibi diye bir tek ben kalmışım.',0,1],
      ['Ücretle tahsildar ol','Tahsilat payın yattı. Alt kattakiler zile bant çekti.',3,-2]
    ],'ic_ev');

  ayOlayi('karne','Süt karnesi','bakkal','nuri','Fabrika artık çalışan başına süt veriyor.',
    'Üç çocuklu eve tek şişe çıktı. Çocukları ne diye yazalım?',[
      ['Üçünü de çırak yaz','Üç şişeyi verdiler. En küçüğü mührü emince zabıta imzanı sordu.',0,2,1],
      ['İki şişe daha al','Küçük olan üçünü de saydı. Bu sefer bölme yok.',-2,1],
      ['Sütü mandıraya geri taşı','Taşıma paranı al. Çocuklara da yoğurt gözüküyor. Vitrinden.',2,-1]
    ],'ic_bakkal');

  ayOlayi('sayim','Gece sayımı','muhtar','muhtar','Gece vardiyasındakileri nüfustan düşmüşler.',
    'On dört kişi sabah evine döndü. Kâğıda göre kimse dönmedi.',[
      ['İtiraz pullarını al','On dört kişiyi hayata döndürdük. Kaşe biraz kurusun.',-2,2],
      ['Vardiya defterini getir','On dördü de kayda geçti. Zabıta defteri kimin izinsiz çıkardığını soruyor.',0,1,.5],
      ['Boş evleri emlakçıya bildir','Emlakçı payını verdi. Evdekiler ilanı görmüş. Zabıta da gördü.',4,-2,1]
    ],'ic_muhtar');

  ayOlayi('tatbikat','Yangın tatbikatı','depo','amir','Depoda yangın tatbikatı var. Çıkış kapısı zincirli.',
    'Müdür kronometreyi başlattı. Anahtar müdürde. Kendisi dışarıda.',[
      ['Tutanağa “sorun yok” yaz','Müdür primini yatırdı. Zincirin iç tarafındakiler imzanı gördü.',3,-2],
      ['Çilingiri çağır','Kapıyı açtı. Müdür ilk iş saati durdurdu.',-1,1],
      ['Zinciri kopar','Herkes çıktı. Müdür zabıtaya adını verdi. Anahtarı hâlâ vermedi.',0,2,1]
    ],'ic_depo');

  ayOlayi('penalti','Son penaltı','kahve','kahveci','Kahvede maçın son dakikası için para toplanıyor.',
    'Topu diktiler, yayın kesildi. Hepimiz kalecinin hangi yana yatacağını biliyoruz. Topu merak ettik.',[
      ['Yayını açtır','Kaçırdı. Bir daha göstersinler diyecek oldum, herkes sana baktı.',-1,1],
      ['Çatıdan kaçak yayın çek','Toplananı sana verdik. Zabıta çanağı gördü. Ayı seyrediyorduk dersin.',1,0,1],
      ['Radyoyu aç','Spiker de bizim kahvedeymiş. Koşa koşa çıktı.',0]
    ],'ic_kahvehane');

  ayOlayi('cirak','Ustalık sınavı','saatci','kadir','Kadir’in çırağı bugün sınava giriyor.',
    'Parçaları saydılar. Bir yay eksik. Çocuk sabahtan beri yerde, heyet sandalyede.',[
      ['Yeni yay al','Yayı taktı. Heyet bu sefer de artan vidayı soruyor.',-1,1],
      ['Mühürlü kutuyu aç','Yay en üstteymiş. Heyet çırağı geçirdi. Kırık mührü zabıtaya verdi.',0,2,1],
      ['Heyetin saatlerini parlat','Bahşişini bıraktılar. Çocuk yeri süpürüyor.',2,-1]
    ],'ic_saatci');

  ayOlayi('sis','Siste kalanlar','kopru','gorevli','Sis bastı. Köprü altında son vapur kalkmadı.',
    'İskele bekleme ücreti kesiyor. Yolcular çıkmak istiyor. Çıkış kapısı vapurla açılıyor.',[
      ['Bekleme ücretlerini öde','Herkes çıktı. Şimdi de vapur yanaştı.',-3,2],
      ['Yan kapının sürgüsünü çek','Yolcular çıktı. Zabıta paslı sürgüye baktı. Şimdi ellerinize bakacak.',0,1,.5],
      ['Gişede nöbet tut','Payınız yattı. Şu camın altından konuşun, yüzünüz görünmesin.',2,-1]
    ],'olay_ziyaret');

  ayOlayi('ninni','Uyku bandı','ev','elif','Ebediye’de bir otel mahalle sesleri satın alıyor.',
    'Müşteriler sessizlikten uyuyamıyormuş. Pencereye bir mikrofon bıraktılar.',[
      ['Komşuları habersiz kaydet','Otel paranı yolladı. Üst kattakiler barışmıştı. Bu sefer seninle kavgalılar.',3,-1],
      ['Kendi sesinle ninni oku','İkinci kıtayı duymadım. Demek işe yarıyor.',0],
      ['Çocuk korosuna telif öde','Parayı bölüştüler. En küçükleri soloyu da bölüşelim diyor.',-1,2]
    ],'ic_ev');

  ayOlayi('dolap','Demirbaş','depo9','amir','Depo 9’daki işçi dolapları hurdaya ayrıldı.',
    'Kamyon kapıda. Cepleri dolu on iki önlük var içeride. Cepler demirbaşa girer mi?',[
      ['Önlükleri evlere dağıt','Yol parası senden. Bir cepten iki süt dişi çıktı. Kızını görmeden işe geleninmiş.',-2,2],
      ['Eşyaları kahveye bırak','Kahveci düğmeleri saydı. Zabıta da izinsiz çıkardığın önlükleri.',0,1,.5],
      ['Olduğu gibi tarttır','Bozukluklar da demir fiyatından gitti. Al, kantar payın.',3,-2]
    ],'ic_depo9');

  ayOlayi('cesme','Jetonlu çeşme','muhtar','muhtar','Sokak çeşmesine jeton kutusu takılıyor.',
    'İlk yüz jeton mahalleye bedava. Mahalle yüz on üç hane. Sen hesabı benden iyi bilirsin.',[
      ['Kalan on üçü satın al','Son hanede tek kişi var. Üç damacanayla kapıda bekliyor.',-2,2],
      ['Bir avluya bir jeton ver','Herkes aynı saatte avluda. Çeşme nihayet toplantı yeter sayısını buldu.',0,1],
      ['Jetonları hamamcıya devret','Hamamcı komisyonu ödedi. Susuz kalanlar zabıtanın kapısında sıraya girdi.',4,-2,.5]
    ],'ic_muhtar');

  ayOlayi('imza','İlk imza','kahve','recep','Kahvede okuma yazma dersleri başladı.',
    'Şunca sene başparmak bastım. Adımı yazmayı öğrendim. Kadir de hemen bir kâğıt getirdi.',[
      ['Senedi yüksek sesle oku','Kefil arıyormuş. Masadakiler birer birer ceketini aldı.',0,1],
      ['Ders için defter al','Defterleri dağıttık. İlk sayfaya adımı yazdım. Altına da kocaman bir çizgi çektim.',-2,2],
      ['Kadir’in tanığı ol','Tanık ücreti de bana yazılmış. Hayrını gör.',2,-1]
    ],'ic_kahvehane');

  ayOlayi('buz','Eriyen emanet','bakkal','nuri','Buz kamyonu yolda kalmış. Balıkçılar bakkalda.',
    'Bir kalıp buz kaldı. İki tekne istavrit, bir yaş pasta. Gel de gönül yap.',[
      ['Pasta için taksi tut','Mumlar dolmuşla gitti. Buzu balıkçılar aldı.',-2,2],
      ['Buzu kır, kasalara pay et','Pastayı da dilimledik. Şu köşe sana, balığa değmedi.',0,1],
      ['Buzu açık artırmaya çıkar','Otel aldı. Satış payın burada. Bu akşam içkiler soğuk, balıklar sıcak.',3,-1]
    ],'ic_bakkal');
}
