import type { Hikaye } from "../../hikaye.ts";

export const HIKAYELER: Hikaye[] = [
  {
    kim: "wol.danuta", ad: "Ben buradayım", nerede: "Gündüz Pani Danuta’yı bul. Merkez Garı’nda danışmada çalışırmış.",
    sonlar: {
      tren: "Pani Danuta bu defa treni peronda karşılayıp içeri bindi. İki kardeş camı silip sana el salladılar. Kucağında bir tek pasta kutusu kaldı.",
      salon: "Büyük salonda iki kadın yan yana oturuyor. Trenler gelip gittikçe eski danışma memuru kalkmaya yelteniyor. Kız kardeşi koluna giriyor. “Bu da bizimki değil.”",
      yazi: "Kız kardeşi evine varınca bir kartın fotoğrafını yolladı. Önünde Merkez Garı’nın resmi, arkasında Danuta’nın el yazısıyla iki kelime. “Buzdolabımın üstüne astım.”",
    },
    sahneler: [
      { id: "wol.danisma", ac: "Bu kartonu niye ters tutuyorsun?",
        anlat: "Towarowa’dan tramvay geçince Danuta kartonu çevirdi. TU JESTEM. “Ben buradayım. Merkez Garı’nda otuz yıla yakın yolcuları birbirine kavuşturdum. Yarın kız kardeşim inecek. Ne giyeceksin diye sordu. Söyleyemedim.”",
        yollar: [
          { id: "tanimak", soz: "Ne zamandır görüşmediniz?", olur: "“Görüntülü konuşuyoruz. Hep de mutfakta.” Eliyle boynundan aşağısını gösterdi. “Buralarımı unutmuştur.”", etki: { bag: 9, iz: "ekran" }, sonra: "wol.holon", gun: 1 },
          { id: "ses", soz: "Danışmada nasıl seslenirdin?", zar: ["karizma", 4], olur: "“Sayın yolcular…” Karşı kaldırımda iki kişi durdu. Danuta sesini kıstı. “İşte böyle.”", etki: { bag: 11, iz: "anons" }, olmaz: "Danuta ceketinin cebine uzandı. “Rozeti takmadan pek olmuyor.”", olmazEtki: { bag: 5, iz: "rozet" }, sonra: "wol.holon", gun: 1 },
        ] },
      { id: "wol.holon", ac: "Karton işe yaradı mı?",
        anlat: "“Beni o buldu. Yanında bir pasta, pastanın yanında bir bilet daha. Giderken beni de götürecekmiş.” Danuta çantasından bir dilim çıkarıp sana uzattı. “Ben garın ötesini pek bilmem ki.”",
        ek: { ekran: "“Ayakkabılarımı çok beğenmiş.”", anons: "“Adımı bütün salona duyurdu. Sesi benimkinden gür.”", rozet: "Çantasının sapına küçük, mavi bir rozet takmış." },
        yollar: [
          { id: "gez", soz: "Bu sefer o sana yolu göstersin.", olur: "Kız kardeşini aradı. “Dönüşte cam kenarını bana bırakır mısın?”", etki: { bag: 9, iz: "bilet" }, sonra: "wol.karton", gun: 1 },
          { id: "kal", soz: "Biraz da burada otursanız.", olur: "“Bavulları yukarı çıkardım bile.” Kapısında ilk kez bir çift yabancı ayakkabı var.", etki: { bag: 10, iz: "sofra" }, sonra: "wol.karton", gun: 1 },
        ] },
      { id: "wol.karton", ac: "Bugün kim kimi uğurluyor?",
        anlat: "İki fincanın altında iki bilet. Birinin gideceği kesin. Danuta birini parmağıyla sana doğru itiyor. “Şu saati geçirmeden karar versem iyi olacak.”",
        ek: { bilet: "Danuta’nın ayak ucunda küçük bir valiz duruyor.", sofra: "Masanın öbür ucunda kahvaltı hâlâ kalkmamış." },
        yollar: [
          { id: "bin", varsa: "bilet", soz: "Valizini ben taşırım. Sen pastayı bırak.", olur: "Tek hamlede kalktı. “Giderken insanın canı daha mı az sıkılıyor, bir bakayım.”", etki: { bag: 15, moral: 6 }, son: "tren" },
          { id: "otur", soz: "Bilet değişir. Çayınız daha sıcak.", olur: "İki kardeş tren saatini değiştirdi. Birlikte bekleyecek bir öğleden sonraları var.", etki: { bag: 12, maneviyat: 4 }, son: "salon" },
          { id: "kart", soz: "Kartonun arkasına bu defa sen yaz.", olur: "Danuta masaya eğildi. “Seni buldum.” Kartonu katlayıp kardeşinin çantasına koydu.", etki: { bag: 13, moral: 4 }, son: "yazi" },
        ] },
    ],
  },
  {
    kim: "wol.wera", ad: "Yediyi sekiz geçe", nerede: "Evden çalışan Wera’yla gündüz karşılaşırsan servisi sor.",
    sonlar: {
      sabah: "Towarowa’daki ilk servis daha köşeyi dönmeden Wera elini kaldırdı. Şoför yavaşladı. Wera bu sefer bindi. O gün ofisteki masası bir saatliğine yine onun oldu.",
      telefon: "Wera’nın telefonu her sabah yediyi sekiz geçe çalıyor. Bazen konuşmuyorlar bile. Bir yanda kahve makinesi çalışıyor, öbür yanda şoför kapıları kapatıyor.",
      yuruyus: "Hala Mirowska’ya kadar bir tur, iki sıcak poğaçayla eve dönüş. Wera bu yola işe gidiş diyor. Eve varınca montunu çıkarıp masasının başına geçiyor.",
    },
    sahneler: [
      { id: "wol.erken", ac: "Durakta çok mu bekledin bugün?",
        anlat: "“Artık evden çalışıyorum. Yediye doğru kalkıyorum, dokuzu bekliyorum. Oysa eskiden arada koca bir yol vardı.” Wera elindeki iki kâğıt bardağı gösterdi. “Bir de kime götüreceğimi bildiğim bir kahve.”",
        yollar: [
          { id: "kime", soz: "Nerede otururdu?", olur: "“Hep şoförün arkasında. Yolun yarısında uyanır, öbür yarısında beni güldürürdü.”", etki: { bag: 9, iz: "koltuk" }, sonra: "wol.bardak", gun: 1 },
          { id: "yol", soz: "Biraz yürür müsün? Bardakları ben tutarım.", zar: ["beden", 4], olur: "Towarowa boyunca hızlı hızlı yürüdünüz. Wera cebinden parkta bulduğu bir kestaneyi çıkardı.", etki: { bag: 10, iz: "kestane" }, olmaz: "Sıcak karton avuçlarını yaktı. Wera iki kahveyi de alıp banka oturdu.", olmazEtki: { bag: 6, iz: "bank" }, sonra: "wol.bardak", gun: 1 },
        ] },
      { id: "wol.bardak", ac: "İkinci kahve sahibini buldu mu?",
        anlat: "“Şoför götürdü. Kapağın üstüne numaramı yazdım. Aradı, ne dedi beğenirsin? ‘Bu sabah bütün Towarowa açıktı, daha uyanamadan vardık.’ Wola’nın trafiğine ilk kez üzüldüm.”",
        ek: { koltuk: "“Benim cam kenarı hâlâ boşmuş.”", kestane: "Kestane artık çalışma masasının üstünde.", bank: "“Bankta otururken benim bütün ekip geçmiş.”" },
        yollar: [
          { id: "davet", soz: "Bir sabah ofiste buluşsanız?", olur: "“Kartım çalışıyor mu acaba?” Yıpranmış boyun askısını çantasının dibinden buldu.", etki: { bag: 10, iz: "kart" }, sonra: "wol.sekiz", gun: 1 },
          { id: "mola", soz: "İşe başlamadan o iki saati kendine ayır.", olur: "“İki saat bana çok. İlkinden başlayalım.” Saatine yarım saatlik bir yürüyüş koydu.", etki: { bag: 9, iz: "tur" }, sonra: "wol.sekiz", gun: 1 },
        ] },
      { id: "wol.sekiz", ac: "Yarın yine yedide kalkıyor musun?",
        anlat: "“Yediyi sekiz geçe arayacak. O saatte şoför radyoyu açardı. Arkadaşım bana hangi parça çalıyor diye soracak. Yarın nereden dinleyeceğimi söylemedim.”",
        ek: { kart: "İş yerinden cevap gelmiş. “Sabah ilk serviste yerin var.”", tur: "Spor ayakkabılarının çamurunu silmiş." },
        yollar: [
          { id: "rota", soz: "Halden dolaşarak işe gitsen?", olur: "“Kestirme yok ama.” Çiçekçileri de katıp elinle bir daire çizdin.", etki: { bag: 13, moral: 5 }, son: "yuruyus" },
          { id: "ses", soz: "Kahveni hazırla. Yolda konuşursunuz.", olur: "“İkinci fincanı o doldursun.” Wera telefonuna sabah için bir not düştü.", etki: { bag: 12, maneviyat: 4 }, son: "telefon" },
          { id: "git", varsa: "kart", soz: "İki bardakla durakta bekle. Sürpriz olsun.", olur: "“Ya kahveyi içmeden uyursa?” Gülerek kartını boynuna taktı.", etki: { bag: 15, itibar: 4 }, son: "sabah" },
        ] },
    ],
  },
  {
    kim: "wol.pola", ad: "Artı bir çatal", nerede: "Pazar dışında sabah altıdan ikiye kadar salata tezgâhında Pola’yla konuş.",
    sonlar: {
      masa: "On ikinci katta bir pencere açık. Önünde beş kişi oturuyor. Pola çatalı ilk defa masanın o tarafından uzattı. “Tuz isteyen?”",
      asagi: "Öğlen vakti aşağıya bir asansör dolusu insan iniyor. Artık salatasını alan hemen gitmiyor. Pola taburesini masaya yanaştırdı.",
      tur: "Her hafta bir kişi öğleden sonra Pola’ya çalıştığı katı gezdiriyor. İlk gün yanlışlıkla muhasebeye girdiler. Oradan da iki sipariş çıktı.",
    },
    sahneler: [
      { id: "wol.salata", ac: "Yine yukarıyı mı sayıyorsun?",
        anlat: "“On ikiye kadar. Şu camın önünde dört kişi yerdi. Dördü de benden alırdı.” Pola elindeki turpu çevirdi. “Bir haftadır hiçbiri yok. Dün dördünü de metrodan çıkarken gördüm.”",
        yollar: [
          { id: "ofis", soz: "Girişteki görevliye soralım.", olur: "“Çalışıyorlar. Geçen hafta büyük bir kutu getirdiler. İçinden on altı tane kaşık çıktı.”", etki: { bag: 8, iz: "kasik" }, sonra: "wol.kase", gun: 1 },
          { id: "cam", soz: "Şu perdeler kapanmış olabilir mi?", zar: ["zihin", 4], olur: "Camın önünde küçük bir buzdolabı var. Biri kapağını açtı.", etki: { bag: 10, iz: "dolap" }, olmaz: "Bir kat aşağıya bakıyormuşsun. Pola sana sıfırıncı katı gösterdi.", olmazEtki: { bag: 6 }, sonra: "wol.kase", gun: 1 },
        ] },
      { id: "wol.kase", ac: "Turpu niye benim önüme koydun?",
        anlat: "“Bir tadına bak. Dördü de evden yemek getirmeye başlamış. Sırayla yapıyorlarmış. İlk salatayı ben yapayım, dedim.” Pola pancarın üstüne turp rendeledi. “Müşteriye yemek yapmak daha kolaymış.”",
        ek: { kasik: "“Kaşık tamam. Ben çatal götüreceğim.”", dolap: "“Dolabı da eve götürürüz diye ortak almışlar.”" },
        yollar: [
          { id: "imza", soz: "Hep yaptığından yap. Tadını özlemişlerdir.", olur: "“Birinin dereotu, birinin soğan derdi vardı.” Dört ayrı kap çıkardı.", etki: { bag: 9 }, sonra: "wol.tabak", gun: 1 },
          { id: "sira", soz: "Sen onlara götür. Sıra onlara da gelir.", olur: "Pola kapaktaki fiyatı sildi. Altına adını yazdı. “Bir de ne iş yaptıklarını göreyim.”", etki: { bag: 10, iz: "kat" }, sonra: "wol.tabak", gun: 1 },
        ] },
      { id: "wol.tabak", ac: "Nasıl buldular?",
        anlat: "“Bilmiyorum, beraber yiyelim diye bekletmişler.” Pola önlüğünü çözdü. “Tezgâhı toplayınca ben temizliğe girişirim. Bir kereliğine önce yemek yesem?”",
        yollar: [
          { id: "git", soz: "Sen çık, ben şu kasaları dizerim.", olur: "Beşinci çatalı kulağının arkasına sıkıştırdı. Asansöre binmeden fark etti.", etki: { bag: 14, enerji: -3 }, son: "masa" },
          { id: "davetiye", soz: "Şu masaya hepsi sığar. Aşağıya çağır.", olur: "“Çatalınızı da getirin. Bende bir tane kaldı.” Biraz sonra dördü de kapıdaydı.", etki: { bag: 11, moral: 5 }, son: "asagi" },
          { id: "merak", varsa: "kat", soz: "Bir de yarın için söz al. Öteki katları gez.", olur: "“Tamam. Temizlik de beklesin. Yarın da beklesin.” Giderken asansörü tuttu. “Geliyor musun?”", etki: { bag: 15, itibar: 3 }, son: "tur" },
        ] },
    ],
  },
  {
    kim: "wol.ludoslaw", ad: "Bir defa takıldı", nerede: "Ludek pazar dışında sekizden dörde kadar kravat satar.",
    sonlar: {
      iade: "Ludek artık iş görüşmesi için kravat kiralıyor. İş bulan, iç yüzüne günün tarihini yazıyor. Aynı salının tarihi üç ayrı kravatta var.",
      basvuru: "Ertesi salı Ludek yeşil kravatıyla kulenin girişinde sıra bekledi. Kendi adının yazılı olduğu ziyaretçi kartını akşama kadar çıkarmadı.",
      ders: "Tezgâh açılırken ayna karşı kaldırıma dönük. Ludek işe yetişenlere kravat bağlamayı gösteriyor. Aynadan bakınca sağla sol karışmıyor.",
    },
    sahneler: [
      { id: "wol.dugum", ac: "Yeşil olan kaç para?",
        anlat: "“O benim. İş görüşmesine saklıyorum.” Ludek vitrini düzeltti. “Dün birine ödünç verdim. İlk maaşımda öderim, dedi. Sabah işe almadılar diye geri getirdi.”",
        yollar: [
          { id: "sor", soz: "Düğümünü kim yaptı?", olur: "“Ben. Çıkarmak için biraz gevşet, yeter, dedim. Sabah boynunda geri getirdi. Gece onunla uyumuş.”", etki: { bag: 9, iz: "bogaz" }, sonra: "wol.ayna", gun: 1 },
          { id: "ilk", soz: "Senin görüşmen ne zaman?", zar: ["karizma", 4], olur: "“Sırada sırf o var. Yani başvurudan hemen sonra.” Kaşını kaldırınca alttan bir ilan çıkardı.", etki: { bag: 11, iz: "ilan" }, olmaz: "“Şey, önce bir ilan bulacağım.” Tezgâhtaki bütün kravatları sola taradı.", olmazEtki: { bag: 6 }, sonra: "wol.ayna", gun: 1 },
        ] },
      { id: "wol.ayna", ac: "Adam yeniden mi geldi?",
        anlat: "“Bu sefer arkadaşıyla. Birinin görüşmesi on birde, ötekinin ikide. Aynı kravatı kullanacaklar.” Ludek düğümleri saydı. “Bir görüşme de üç buçukta. O benim.”",
        ek: { bogaz: "Adam elini yakasına götürünce Ludek de götürüyor.", ilan: "İlanın köşesine mavi kalemle bir kat numarası yazılmış." },
        yollar: [
          { id: "yedek", soz: "Sen yeşili tak. Onlar için bir tane seçelim.", olur: "“Çizgilinin nasıl bağlandığını da gösterelim. Öğlen beni burada bulamazlar.”", etki: { bag: 9, iz: "cizgi" }, sonra: "wol.saatuc", gun: 1 },
          { id: "paylas", soz: "Sen de yeşili sıraya koy.", olur: "“Üç kişinin boyu da ayrı. Önce biraz prova.” Aynayı telden söktü, duvara dayadı.", etki: { bag: 9 }, sonra: "wol.saatuc", gun: 1 },
        ] },
      { id: "wol.saatuc", ac: "Görüşmelere yetiştiniz mi?",
        anlat: "“İkisi de gitti. Ben çıkarken telefon ettiler. Görüşmeyi salıya aldık, dediler.” Ludek aynada kendine bakıyor. “Başka işe girersem burada gelip beni kim bulacak?”",
        yollar: [
          { id: "sali", soz: "Salıya kadar düşün. Yine de git dinle.", olur: "Yeşili özenle katladı. “Orada ben de birkaç şey sorabilir miyim?”", etki: { bag: 12, moral: 4 }, son: "basvuru" },
          { id: "kirala", soz: "Bunu işe çevirsen? Alan geri getirsin.", olur: "Ludek boş askıya bir not astı. “Bir kere takıldı. İkinci seferde uğur getirebilir.”", etki: { bag: 13, itibar: 2 }, son: "iade" },
          { id: "ogret", varsa: "cizgi", soz: "Bir de bana göster, şu çizgiliyi nasıl bağladın?", olur: "“Yanımda dur, karşımdan zor.” İki kişi daha yanaştı. Ludek aynayı kaldırdı.", etki: { bag: 14, ogret: ["karizma", 3] }, son: "ders" },
        ] },
    ],
  },
  {
    kim: "wol.kaja", ad: "Cetvelin ucundaki kent", nerede: "Mühendislik öğrencisi Kaja’yı gündüz bul. Gözü vinçlerdedir.",
    sonlar: {
      gotur: "Hoca cetvelin ucundaki evleri görünce elini uzattı. Kaja cetveli pencereden yana çevirdi. “Önce buradan bakın.”",
      ev: "Kaja karşı duvara bir kâğıt daha astı. Haftada bir kez aynı mutfak taburesinden gördüklerini çiziyor. Annesi vinçleri birer birer boyuyor.",
      cadde: "Kaja kalem kutusuyla her hafta başka bir evin mutfağına gidiyor. Wola’nın en uzun sokağını çizerken bir kere bile dışarı çıkmadı.",
    },
    sahneler: [
      { id: "wol.cetvel", ac: "Cetveli niye havaya tutuyorsun?",
        anlat: "“Dün şu vinç öbüründen bir santim daha uzundu. İkisine de bir şey yapmamışlar.” Kaja bankın üstünde sola doğru kaydı. “Aha, oldu. Ben yanlış yerde durmuşum.”",
        yollar: [
          { id: "isaret", soz: "Nereden baktığını da çiz.", olur: "Kaja oturduğu tahtadaki budağı işaretledi. “Biri buraya oturunca ne yapacağız?”", etki: { bag: 9, iz: "budak" }, sonra: "wol.perspektif", gun: 1 },
          { id: "eski", soz: "Burada eskiden ne görüyordun?", zar: ["zihin", 4], olur: "Çizimlerin en altındakini sen buldun. Üç duvar, bir dam, çiçekli bir pencere.", etki: { bag: 10, iz: "pencere" }, olmaz: "En eski sayfa boş çıktı. Kaja arkadaki ekmek listesini gösterdi. “Yanlış defter.”", olmazEtki: { bag: 6 }, sonra: "wol.perspektif", gun: 1 },
        ] },
      { id: "wol.perspektif", ac: "Bugün vinçlere bakmıyor musun?",
        anlat: "“Annemin mutfağından bakıyorum. Eskiden halamla iki pencereden el sallardık. Yeni bina yükseldikçe halam bir karış bir karış gitti.” Kaja cetvelin ucunu gösterdi. “Şimdi bir saksısı kaldı.”",
        ek: { budak: "“Mutfakta kimsenin oturmadığı bir tabure var.”", pencere: "Çiçekli pencereyi sen de tanıdın." },
        yollar: [
          { id: "ters", soz: "Bir de halandan baksak?", olur: "Halasından üç fotoğraf geldi. Üçünde de ışık yanan bir mutfak var. “Bak, biz daha bitmemişiz.”", etki: { bag: 10, iz: "ters" }, sonra: "wol.teslim", gun: 2 },
          { id: "olcu", soz: "Çizimleri okuldakilere göstersene.", olur: "“Hoca rakam ister. Benim ölçü birimim sardunya.” Yine de yaprakları sıraya dizdi.", etki: { bag: 8 }, sonra: "wol.teslim", gun: 2 },
        ] },
      { id: "wol.teslim", ac: "Son saksı duruyor mu?",
        anlat: "“Bu sabah görünmedi. Arayıp sordum, halam su vermek için almış.” Çizimlerin altında tarihler var. “Bir şey yapayım bunlarla. Yazık olacak defterin arasında.”",
        yollar: [
          { id: "dosya", soz: "Hocana götür. Nasıl ölçtüğünü anlat.", olur: "Kaja bütün çizimleri cetvele küçük bir mandalla tutturdu. “Bu da ölçü aletim.”", etki: { bag: 12, ogret: ["zihin", 3] }, son: "gotur" },
          { id: "mutfak", soz: "İlkini mutfağınıza asalım.", olur: "“Annemin şu duvarında bir yer var. Tam penceremizin karşısında.”", etki: { bag: 11, moral: 4 }, son: "ev" },
          { id: "zincir", varsa: "ters", soz: "Halanın öbür penceresi kime bakıyor?", olur: "Kaja telefona sarıldı. “Teyze, ben halamdan mutfağınızı görüyorum. Sizden neresi görünüyor?”", etki: { bag: 14, itibar: 3 }, son: "cadde" },
        ] },
    ],
  },
  {
    kim: "wol.boleslaw", ad: "Paydosu kim çalacak?", nerede: "Eski fabrika işçilerinden Pan Bolek’e gündüz vardiyasını sor.",
    sonlar: {
      tik: "Avluya bakan pencere artık akşamları azıcık aralık duruyor. İçerideki saat vurunca karşı pencereden biri bardağını kaldırıyor.",
      ses: "Eski işçiler bir masanın çevresinde buluştu. Bolek en geç geldi. Hepsi bir ağızdan, yıllardır duymadığı bir sesle paydosu çaldı.",
      mesai: "Wola’da bir büro cuma akşamları tam beşte boşalıyor. Aşağıda onları bekleyen bir adam var. Kolundaki saat iki dakika geri.",
    },
    sahneler: [
      { id: "wol.paydos", ac: "Hâlâ vardiya mı bekliyorsun?",
        anlat: "“Eskiden Norblin’den çıkıp avludan geçerdik. Biri bağırırdı, geç kalan herkes duysun diye. Şimdi şu camlara bak.” Bolek yukarıyı gösterdi. “Bunca ışık yanıyor, paydos diyen yok.”",
        yollar: [
          { id: "saat", soz: "Kolundaki saat o zamanlardan mı?", olur: "“İlk maaş. İki dakika geri almıştım. Eve kadar bir arkadaş yetişsin diye.”", etki: { bag: 9, iz: "gec" }, sonra: "wol.isiklar", gun: 1 },
          { id: "kule", soz: "Bakalım ilk ışık kaçta sönecek?", zar: ["irade", 4], olur: "Yediyi geçti. Bir tek pencere karardı. Bir kadın avludan geçip ikinize iyi akşamlar dedi.", etki: { bag: 10, iz: "yedi" }, olmaz: "Boynun tutuldu. Bolek sana avludaki eski sırada yer açtı.", olmazEtki: { bag: 7 }, sonra: "wol.isiklar", gun: 1 },
        ] },
      { id: "wol.isiklar", ac: "Akşam kaç kişi geçti?",
        anlat: "“İki kişi. Biri temizlikçi, öbürü büroda tek başına çalışıyormuş. Bugün biri bana da paydos dese, dedi.” Bolek saatine baktı. “Bağırsam duyulur mu buradan?”",
        ek: { gec: "Yelkovan hâlâ iki dakika geriden geliyor.", yedi: "Dün selam veren kadının penceresini gösterdi." },
        yollar: [
          { id: "buro", soz: "Önce kadına sor. Paydosu kaçta istiyor?", olur: "“Cuma, beş. Öbür bürolardaki arkadaşları da kalırmış normalde.” Bolek kurşunkalemle avucuna beş yazdı.", etki: { bag: 11, iz: "cuma" }, sonra: "wol.zil", gun: 1 },
          { id: "kendi", soz: "Sana kim paydos derdi?", olur: "“Geç kalan arkadaş. Yüz metre öteden.” Telefon defterinden bir numara buldu. Aramadan kapağını geri kapattı.", etki: { bag: 10, iz: "dost" }, sonra: "wol.zil", gun: 1 },
        ] },
      { id: "wol.zil", ac: "Bugün iki saat mi takıyorsun?",
        anlat: "“Birini evden getirdim, sesli çalışıyor.” Pan Bolek cebinden küçük bir çalar saat çıkardı. “Bir de şu eski arkadaşlara telefon ettim. Neredeyse hepsi komşu sokakta oturuyormuş.”",
        ek: { dost: "Defterde bir ismin yanına iki dakikayı hatırlatan iki çizgi çekmiş.", cuma: "Avucunda beş rakamının izi kaldı." },
        yollar: [
          { id: "ev", soz: "Çalar saati avluya bakan pencereye koy.", olur: "“Sesi karşı duvardan döner. Ben de oturduğum yerden duyarım.”", etki: { bag: 11, moral: 4 }, son: "tik" },
          { id: "eski", soz: "Eski vardiyayı bir akşam topla.", olur: "Bolek bir numara daha çevirdi. “En arkada kalan sen miydin, ben miydim?”", etki: { bag: 13, maneviyat: 5 }, son: "ses" },
          { id: "yeni", varsa: "cuma", soz: "Cuma beşte aşağıda buluşalım.", olur: "“Benim saatle beşe iki kala.” Elini kaldırıp o en üst pencereye söz verdi.", etki: { bag: 14, itibar: 3 }, son: "mesai" },
        ] },
    ],
  },
];
