import type { Hikaye } from "../../hikaye.ts";

export const HIKAYELER: Hikaye[] = [
  {
    kim: "zol.lidia", ad: "Paydostaki piknik", nerede: "Lidia her gün üçte Uzun Pazar’dan çıkar. Paydostan sonra yanına uğra.",
    sonlar: {
      mendil: "Parkta, çimlere serilen örtüde artık bir peçete hep ters duruyor. Orası Lidia’nın yeri. Önlüğünü çıkarıp gelene kadar kimse ilk lokmayı almıyor.",
      masa: "Lidia boş tepsiyi bırakıp pencereyi kapattı. Öbür tarafta onu bir sıra alkış karşıladı. İlk defa bütün yemeğini sıcakken yedi.",
      birlikte: "İkiniz gölgede kaldınız. Lidia çimenlere uzanıp lokantanın penceresini sana gösterdi. “Oradan burası daha uzak görünüyor.”",
    },
    sahneler: [
      { id: "zol.ortu", ac: "Peçeteleri niye birbirine dikiyorsun?",
        anlat: "Lidia iğneyi kumaşa sapladı. “Pazar kahvaltısını sepetle alanlar çime yayılıyor. Bir gün ben de şu tezgâhtan çıkıp oturayım dedim. O zaman da nereye oturacağımı bilemedim.”",
        yollar: [
          { id: "alan", soz: "Örtünün şu köşesi benim olsun.", olur: "“Dar gelmesin?” Bir peçete daha ekledi.", etki: { bag: 9, iz: "kose" }, sonra: "zol.mola", gun: 1 },
          { id: "cagir", soz: "Her gün gelenlere soralım. Belki yer ayırırlar.", zar: ["karizma", 4], olur: "Dört kişi birden tezgâha eğildi. “Bizim Lidia’nın paydosu mu varmış?”", etki: { bag: 11, iz: "masa" }, olmaz: "Herkesin kulağı kahve makinesinde. Biri de hesabı istediğini sandı.", olmazEtki: { bag: 6, iz: "acele" }, sonra: "zol.mola", gun: 1 },
        ] },
      { id: "zol.mola", ac: "Renia seni kaçta bırakıyor?",
        anlat: "“Üçte. Ertesi sabahın sepetlerini de dizersem üç buçukta.” Lidia beyaz örtüyü koluna takıp pencereyle kapı arasını yürüdü. “O saatte de herkes çoktan yemiş oluyor.”",
        ek: { kose: "Senin köşene küçük bir çatal işlemiş.", masa: "Dördü de masadan en son kalkmaya söz vermiş.", acele: "Bir müşterinin bıraktığı fişin arkasında “Yarın da buradayız” yazıyor." },
        yollar: [
          { id: "ser", soz: "Örtüyü önceden sererim. Görünce gelirsin.", olur: "“Seninle bir işaret uyduralım.” Kolunu kaldırıp peçeteyi salladı.", etki: { bag: 10, iz: "mendil" }, sonra: "zol.lokma", gun: 1 },
          { id: "yemek", soz: "Pikniği bir de senin masanda deneyelim.", olur: "Küçük masanın üstüne örtü tam geldi. Lidia, müşterinin oturduğu tarafa geçti.", etki: { bag: 9, iz: "iceri" }, sonra: "zol.lokma", gun: 1 },
        ] },
      { id: "zol.lokma", ac: "Paydos oldu. Pencereyi kapatıyor musun?",
        anlat: "Lidia kapının orada iki tabakla duruyor. Çimde bir grup ayağa kalkmış onu çağırıyor. Renia eliyle saati gösterdi. “Smacznego! Afiyet olsun!”",
        ek: { mendil: "Bir peçete rüzgârda çırpınıyor.", iceri: "İçerideki masaya iki bardak da konmuş." },
        yollar: [
          { id: "kalabalik", varsa: "mendil", soz: "İşareti verdiler. Gidelim.", olur: "Lidia bir tabağı sana verdi, öbürünü kalabalığa doğru kaldırdı.", etki: { bag: 15, itibar: 3 }, son: "mendil" },
          { id: "tezgah", soz: "Sen masaya geç. Ben içecekleri alırım.", olur: "İskemleyi bir karış öne çekip ayaklarını uzattı.", etki: { bag: 12, moral: 5 }, son: "masa" },
          { id: "golge", soz: "İki kişiyiz. Şuradaki ağaç yeter.", olur: "“Tabaklar da hafifmiş.” Sokağın karşısına geçtiniz.", etki: { bag: 13, moral: 4 }, son: "birlikte" },
        ] },
    ],
  },
  {
    kim: "zol.pavlo", ad: "Üçüncü ev arkadaşı", nerede: "Frizbisini yanından ayırmayan Pavlo’yu gündüz bul.",
    sonlar: {
      isim: "Buzdolabına asılan çizelgede çöpü atacak kişinin yanı boş. Üç ev arkadaşı oraya parktaki buluşma saatini yazmış. Dönüşte çöpü kim atacak, onu frizbi belirliyor.",
      mutfak: "O akşam mutfakta üç kişi oturdu. İki taburenin arasına konan valiz Pavlo’nunkiydi. İçini sonunda boşaltıp yatağın altına kaldırdı.",
      park: "Üç ayrı kapıdan aynı çime çıktılar. Pavlo ilk atışı kim yapacak diye etrafına bakarken frizbi elden ele dolaşıp ona geri döndü.",
    },
    sahneler: [
      { id: "zol.ucuncu", ac: "Frizbinin arkasına adres mi yazdın?",
        anlat: "Pavlo avucunu açtı. “Evin adresi. Kaybolursa diye. Evde üç kişiyiz. Biri sabah dersinde, biri akşam işinde. Ders saatleri değişeli beri üçümüz bir kez bile yan yana gelmedik.”",
        yollar: [
          { id: "park", soz: "Evde kim var nasıl anlıyorsun?", olur: "“Askıdaki yeşil mont sayısına bakıyorum. İkisinde de aynı mont var.”", etki: { bag: 9, iz: "mont" }, sonra: "zol.yesil", gun: 1 },
          { id: "not", soz: "Adresin altına bir de buluşma saati yaz.", zar: ["zihin", 4], olur: "Üç çizelgeyi üst üste koydunuz. Ortak on yedi dakika çıktı.", etki: { bag: 10, iz: "dakika" }, olmaz: "Yemek saatleri de ayrı. Pavlo takvimi ters çevirdi. “Bir yüzü de boş kalsın.”", olmazEtki: { bag: 6, iz: "takvim" }, sonra: "zol.yesil", gun: 1 },
        ] },
      { id: "zol.yesil", ac: "Oyun için birini buldun mu?",
        anlat: "“Kępa Potocka’da iki kişiyle oynadım. Frizbiyi çimde unutmuşum. Eve geldim, bizim bal kavanozunun üstünde duruyor.” Pavlo diski çevirip sana gösterdi. Adresin altına birisi ‘Yahu biz de burada oturuyoruz’ yazmış.",
        ek: { mont: "“Biri montla parktan geçmiş. Keşke başımı kaldırsaymışım.”", dakika: "“On yedi dakika farkla kaçırmışız birbirimizi.”", takvim: "Takvimin arkasına parkın krokisini çizmişler." },
        yollar: [
          { id: "devam", soz: "Yarın aynı yerde bir tur daha.", olur: "Pavlo frizbiye üç ufak ağaç çizdi. “Tam burada bekleyeceğim.”", etki: { bag: 10, iz: "cim" }, sonra: "zol.valiz", gun: 1 },
          { id: "mutfak", soz: "Bu kez sen onları mutfağa çağır.", olur: "“İki tabure var.” Biraz düşündü. “Bir de benim yarısı dolu valiz.”", etki: { bag: 9, iz: "bavul" }, sonra: "zol.valiz", gun: 1 },
        ] },
      { id: "zol.valiz", ac: "Üçünüze de uyan bir saat çıktı mı?",
        anlat: "“Yarın ilk defa aynı anda boşuz. Biri önce evin işini aradan çıkaralım demiş. Öbürü açık havada kahvaltı istiyor.” Pavlo frizbinin arkasını çevirdi. Yazacak bir parmak yer kalmış.",
        ek: { cim: "Ağaçların altına iki işaret daha gelmiş.", bavul: "“Bir minder de koyunca rahat ediliyor.”" },
        yollar: [
          { id: "ev", soz: "Mutfakta başlayın. Üçünüz bir valizi boşaltırsınız.", olur: "“Bütün çay bardaklarım da onda!” Pavlo eve doğru hızlandı.", etki: { bag: 13, moral: 4 }, son: "mutfak" },
          { id: "ortak", soz: "Önce bir tur atın. Kim tutamazsa ilk iş onda.", olur: "“Benim iki elim dolu, en baştan kaybettim.” Gülerek poşetlerini kaldırdı.", etki: { bag: 12, itibar: 3 }, son: "isim" },
          { id: "agac", varsa: "cim", soz: "Üç ağacın oraya bir kahve işareti koy.", olur: "Pavlo bir fincan çizdi, yanına üç kulp ekledi.", etki: { bag: 15, moral: 6 }, son: "park" },
        ] },
    ],
  },
  {
    kim: "zol.aldona", ad: "Duvardaki dört delik", nerede: "Gündüz ev sahibi Pani Aldona’yla konuş. Bir odayı kiraya hazırlıyor.",
    sonlar: {
      raf: "Aldona yeni rafın en ucuna bir fincan koydu. Taşınan öğrenci ilk iş yanına bir fincan daha ekledi. Ders çalışırken bile komşusuna çay demliyor.",
      bos: "Yeni kiracı duvara memleketinin haritasını astı. Aldona ayda bir, kirayı almaya geldiğinde başka bir kasabanın hikâyesini dinliyor.",
      dolap: "Dolabı iki oda arasındaki hole kurdunuz. Eski bir not defteriyle yeni bir ders kitabı, aynı kapağı açıp kapatan iki ayrı elden geçiyor.",
    },
    sahneler: [
      { id: "zol.dortdelik", ac: "Kiraya vereceğin odanın eksiği ne?",
        anlat: "“Dört delik fazlası var.” Aldona katlanır metresini açtı. “Duvar dolabımı söktüm. Oda küçük görünmesin diye. Şimdi de kapıdan girenin gözü o izlere gidiyor.”",
        yollar: [
          { id: "sor", soz: "Dolapta ne saklardın?", olur: "“Üstte kışlıklar, altta defterlerim. Bir de Żoliborz’da taşındığım bütün evlerin ölçüsü.”", etki: { bag: 9, iz: "olcu" }, sonra: "zol.dolap", gun: 1 },
          { id: "yer", soz: "Öğrenci olsam odaya nereden bakarım, göstereyim.", zar: ["zihin", 4], olur: "Yere oturdun. Priz tam yatağın hizasında. Aldona ilk defa duvarın altına baktı.", etki: { bag: 10, iz: "priz" }, olmaz: "Yatağı pencerenin önüne çizdin. “Kışın radyatörü sen mi açacaksın?”", olmazEtki: { bag: 6, iz: "cam" }, sonra: "zol.dolap", gun: 1 },
        ] },
      { id: "zol.dolap", ac: "Odaya bakan oldu mu?",
        anlat: "“Bir öğrenci geldi. Defterlerimi nereye koyacağım diye sordu. Ben de ona bütün evlerimi anlattım. Zamanında biri bana da yer gösterseydi keşke.”",
        ek: { olcu: "Geldiği ilk odanın boyu hâlâ aklında.", priz: "Prizin yanına bir masa çekmiş.", cam: "Pencerenin önü boş kalmış." },
        yollar: [
          { id: "koridor", soz: "Şu koridorun enini ölçelim.", olur: "Kapı açılınca bir karış pay kalıyor. “Tam dolaplık.”", etki: { bag: 10, iz: "hol" }, sonra: "zol.anahtarlik", gun: 1 },
          { id: "defter", soz: "Boş bir sayfa ver. O da ilk odasını çizsin.", olur: "Öğrenci kâğıda önce pencereyi çizmiş, karşısına da bahçedeki elma ağacını.", etki: { bag: 9, iz: "resim" }, sonra: "zol.anahtarlik", gun: 1 },
        ] },
      { id: "zol.anahtarlik", ac: "İlk odasına ne koyacak?",
        anlat: "“Yarın geliyor. Anahtarı vereceğim.” Aldona dört küçük deliğin arasına kurşunkalemle çerçeve çizmiş. “Şu kadarcık yer bile kime ait, bak karar veremiyorum.”",
        ek: { hol: "Dolabın kapaklarını holdeki duvara yaslamış.", resim: "Ağaçlı resim çerçeveye sığacak gibi." },
        yollar: [
          { id: "raflik", soz: "Bir raf takalım. İsterse indirir.", olur: "“Önce ona bir sorayım.” Telefondan cevap çabuk geldi. “İki raf olur mu?”", etki: { bag: 13, moral: 5 }, son: "raf" },
          { id: "duvar", soz: "Bırak öyle kalsın. Anahtarla birlikte verirsin.", olur: "“Dört delik de kiraya dahil.” Kalem izini sildi.", etki: { bag: 12, itibar: 3 }, son: "bos" },
          { id: "ortak", varsa: "hol", soz: "Dolap ortada dursun. Yarısı onun, yarısı senin.", olur: "Aldona iki komşuyu çağırdı. En ağır kapağı kendine ayırdı.", etki: { bag: 15, maneviyat: 5 }, son: "dolap" },
        ] },
    ],
  },
  {
    kim: "zol.jagoda", ad: "Yirmi iki saniye", nerede: "Gündüz gitarıyla provaya giden Jagoda’ya sinemayı sor.",
    sonlar: {
      sus: "Filmde kapı açılınca salon susuyor. Jagoda, her akşam başka bir seyircinin nefesini tutup bıraktığı yeri duyuyor.",
      ayak: "Gösterimin sonunda iki kişi sahneye çıktı. Biri gitarıyla, öteki kucağında kocaman bir çift ayakkabıyla eğilip selam verdi.",
      fort: "Jagoda’nın Fort Sokolnickiego’daki ilk provasını altı kişi dinledi. İkinciye aynı altı kişi birer çift terlik getirdi.",
    },
    sahneler: [
      { id: "zol.kapi", ac: "Yirmi ikiden geriye mi sayıyorsun?",
        anlat: "Jagoda ellerini tellerin üstüne koydu. “Mahalle sinemasında sessiz filme gitarla eşlik edeceğim. Bir kapı açılıyor. Biri yirmi iki saniye boyunca merdivenden iniyor. Yüzü yok, ayakları var. Orada elim duruyor.”",
        yollar: [
          { id: "ses", soz: "Yürüyeyim. Sen gözünü kapatıp dinle.", zar: ["irade", 4], olur: "Sekiz adımda avlunun başına geldin. Jagoda gözünü açmadan hangi ayağının taşa takıldığını bildi.", etki: { bag: 10, iz: "adim" }, olmaz: "Yirmi ikiyi beklerken kendi adımlarını şaşırdın. “Filmdekinde de bir duraksama var.”", olmazEtki: { bag: 7, iz: "dur" }, sonra: "zol.ayak", gun: 1 },
          { id: "biri", soz: "Merdivenden kim iniyor?", olur: "“İşe gitmek istemeyen biri. Bir basamak geri çıkıyor da ondan.” İlk defa o sahneyi gülerek anlattı.", etki: { bag: 8, iz: "geri" }, sonra: "zol.ayak", gun: 1 },
        ] },
      { id: "zol.ayak", ac: "Prova nasıl geçti?",
        anlat: "“Çalmayı bıraktığım yerde makinist bir şey düşürdü. Tak. Sonra bir daha tak. Perdenin dibine koştum, adam iki ayakkabıyı eline geçirmiş.” Jagoda kılıfı açtı. Gitarın yanında bir çift kösele var.",
        ek: { adim: "Sağ tekin ucunda bir taş takılı.", dur: "“İki vuruş arasında durdu. Tıpkı senin gibi.”", geri: "“Geri adımı görünce ikisini birden sakladı.”" },
        yollar: [
          { id: "beraber", soz: "Makiniste de bir iskemle koyalım.", olur: "“Film başladığında yukarıda olması lazım. Aşağıda sen olsan?” Ayakkabılar sana kaldı.", etki: { bag: 10, iz: "sahne" }, sonra: "zol.salon", gun: 1 },
          { id: "deneme", soz: "Bir kere de salondan dinleyelim.", olur: "Koltuk gıcırdadı. Jagoda elini kaldırıp sana döndü. “Şunu da aklımda tutayım.”", etki: { bag: 9 }, sonra: "zol.salon", gun: 1 },
        ] },
      { id: "zol.salon", ac: "Bu gece ayakkabı lazım mı?",
        anlat: "“Boş salonda başka, insan olunca başka.” Jagoda kuyruğun ucunu gösterdi. “Şimdi ben hiç ses çıkarmasam, şu sıradakilerden biri ayağıyla tempo tutar mı acaba?”",
        yollar: [
          { id: "bos", soz: "O arayı boş bırak. Bakalım ne duyacağız.", olur: "“Yirmi iki saniyede kaç kişi kıpırdar?” Saymak için sana bir kalem verdi.", etki: { bag: 12, maneviyat: 4 }, son: "sus" },
          { id: "cal", varsa: "sahne", soz: "Köseleler hazır. İlk adımı işaret et.", olur: "Daha kapı açılmadan senin bir ayağın yere vurdu. Salondan birinin ayağı da karşılık verdi.", etki: { bag: 15, moral: 6 }, son: "ayak" },
          { id: "davet", soz: "Hepsini yarınki provaya çağıralım.", olur: "Jagoda biletlerin arkasına saati yazdı. “Ayakkabı mecburi. İsteyen elinde getirsin.”", etki: { bag: 13, itibar: 2 }, son: "fort" },
        ] },
    ],
  },
  {
    kim: "zol.eugenia", ad: "İkinci pencere", nerede: "Pani Eugenia pazar dışında sabah sekizle dört arası çiçek tezgâhında.",
    sonlar: {
      bahce: "Bir pazar günü Eugenia kendi bahçesinin kapısında sıra bekledi. Kapıyı yeni komşu açtı. Elinde iki çay, arkasında sıra sıra sardunya.",
      pervaz: "İlkbaharda iki pencere aynı hafta çiçek açtı. Eugenia bütün sokağa kaçıncı saksının önce açtığını anlatıyor. Karşıdaki kadın aksini söylüyor.",
      demet: "Yeni ev sahibi her hafta bir demet alıp eski ev sahibine getiriyor. Eugenia kapıyı boş bir vazoyla açıyor. Birlikte oturup saplarını kısaltıyorlar.",
    },
    sahneler: [
      { id: "zol.demetcik", ac: "Bu demetin niye hepsi bir tarafa bakıyor?",
        anlat: "“İkinci pencereye gidecek. Bütün gün oradan ışık alır.” Pani Eugenia sokağın aşağısındaki bahçeli evi gösterdi. “Orada kırk sene oturdum. Şimdi oturan kadın benden her hafta kendi bahçesine çiçek alıyor.”",
        yollar: [
          { id: "bil", soz: "Senin orada oturduğunu biliyor mu?", olur: "“Söylemedim. Bahçede bıraktığım üç saksıyı sormaya utanıyorum.”", etki: { bag: 9, iz: "saksi" }, sonra: "zol.tohum", gun: 1 },
          { id: "birlik", soz: "Demeti götürmene yardım edeyim.", zar: ["karizma", 4], olur: "Kadın kapıyı açınca Eugenia’ya ismiyle seslendi. Kapı zilinde hâlâ onun soyadı var.", etki: { bag: 10, iz: "zil" }, olmaz: "Evde kimse yok. Eugenia eliyle ikinci pencereye selam verdi.", olmazEtki: { bag: 6 }, sonra: "zol.tohum", gun: 1 },
        ] },
      { id: "zol.tohum", ac: "Bu saksı nereden çıktı?",
        anlat: "“Eski evden. Kadın getirdi. Ne ektiysem olmadı diyor.” Eugenia saksıyı çevirdi. Altında kurşunkalemle yazılmış küçük bir iki var. “Her pencerenin saksısını ayrı tutardım.”",
        ek: { saksi: "Öbür ikisini de getirecekmiş.", zil: "Yeni komşu zile ikinci bir soyadı eklemiş." },
        yollar: [
          { id: "dal", soz: "Bir dal kesip ikinize de diksek?", olur: "“İkimizden hangisi ilk çiçeği alır?” İki küçük saksıyı yan yana koydu.", etki: { bag: 10, iz: "dal" }, sonra: "zol.sardunya", gun: 2 },
          { id: "defter", soz: "Eski bahçenin sırrını ona da öğret.", olur: "Eugenia bir kâğıt aradı. Sonra ikinci bir sandalye çekti. “Oturup anlatayım.”", etki: { bag: 9 }, sonra: "zol.sardunya", gun: 2 },
        ] },
      { id: "zol.sardunya", ac: "Çiçekleri beraber mi seçtiniz?",
        anlat: "“Pazar sabahı çaya bekliyorum, sardunyalara birlikte bakalım, dedi.” Eugenia bir dal sardunyayı avucunun içinde düzeltti. “O evin kapısını hiç dışarıdan çalmadım.”",
        yollar: [
          { id: "gir", soz: "Bir kez de misafir olarak gir.", olur: "“Çayı ben doldurmayacağım ama. Bir defa da oturduğum yere gelsin.”", etki: { bag: 13, moral: 4 }, son: "bahce" },
          { id: "sen", soz: "Önce sen davet et. Yeni evini görsün.", olur: "“Gelirken eli boş gelsin.” Telefonu yerine koydu. “Çiçek hariç.”", etki: { bag: 12, maneviyat: 3 }, son: "demet" },
          { id: "yaris", varsa: "dal", soz: "İki saksı da ikinci pencerede dursun.", olur: "“Biri onda, biri bende. Kazanan öbürüne çay ısmarlar.”", etki: { bag: 15, moral: 4 }, son: "pervaz" },
        ] },
    ],
  },
  {
    kim: "zol.remigiusz", ad: "Köpeğin yazdığı son", nerede: "Gün içinde, köpeğini dolaştıran yazar Remek’e defterini sor.",
    sonlar: {
      burun: "Romanın son sayfasına bir sokak planı eklendi. Altında küçük harflerle, güzergâhı belirleyen burnun adı yazıyor.",
      serbest: "Remek son sayfayı boş bırakmadı. Son cümleyi yarıda kesti. Köşeyi döner dönmez ona rastlayan herkes cümlenin sonuna bir şey ekliyor.",
      komsu: "Pazar kahvaltısında romanın üç ayrı sonu okundu. Remek hepsini beğendi. Birini kitabına aldı, ötekileri avludaki ilan tahtasına astı.",
    },
    sahneler: [
      { id: "zol.tasma", ac: "İkinizden hangisi yürüyüşe çıkmak istiyor?",
        anlat: "“Bugün ben. Roman bitti sayılır. Şu köşeyi dönünce sonunu bulacağım.” Köpek oturdu. Remek de yanına çömeldi. “Dün de burada iki saat oturduk. Öbür kaldırımda ne var sence?”",
        yollar: [
          { id: "kokla", soz: "Bir kere yolu o seçsin.", olur: "Köpek bir bahçe duvarına burnunu dayadı. Arkadan yaşlı bir ses geldi. “Bugün erken geldiniz.”", etki: { bag: 9, iz: "duvar" }, sonra: "zol.okur", gun: 1 },
          { id: "sor", soz: "Buralarda seni tanıyan başka yazar var mı?", zar: ["sokak", 4], olur: "“İki şair, bir romancı, bir tane de bizi yazan komşu.” Tam o anda perde aralandı.", etki: { bag: 10, iz: "perde" }, olmaz: "Köpeğin adını soran üç kişi çıktı. Remek’inkini soran olmadı.", olmazEtki: { bag: 7 }, sonra: "zol.okur", gun: 1 },
        ] },
      { id: "zol.okur", ac: "Dünkü köşeyi dönebildiniz mi?",
        anlat: "“Bir ev ileri gittik.” Remek katlanmış bir mektup çıkardı. “Komşudan. Bir aydır her sabah beni şu duvarın önünde gözlüyormuş. Ben de bir aydır romanıma tam bu kadını yazıyorum.”",
        ek: { duvar: "Mektubun köşesine küçük bir burun çizmiş.", perde: "“Perdeyi açtı mı ben de yavaşlarım.”" },
        yollar: [
          { id: "davet", soz: "Bir kahvaltıda birbirinize okusanız?", olur: "“Ben kendi cümlemi sesli okuyamam. Sen gelir misin?” Ertesi pazar için sözleştiniz.", etki: { bag: 11, iz: "sofra" }, sonra: "zol.nokta", gun: 1 },
          { id: "onay", soz: "Yazdıklarını kadına okut. O da seni okusun.", olur: "Remek iki kalın zarf aldı. “Köpek beni hangi kelimelerle tarif ediyordur acaba?”", etki: { bag: 10 }, sonra: "zol.nokta", gun: 1 },
        ] },
      { id: "zol.nokta", ac: "Sonu buldun mu?",
        anlat: "“Komşu sağ olsun, bir tane yazıp gönderdi. Benimkiyle birbirini tutmuyor.” Remek köpeğinin peşinden ilk defa yan sokağa saptı. “Oho. Buraları hiç bilmiyorum ben.”",
        yollar: [
          { id: "rota", soz: "İşte son sayfan. Nereye girerse çiz.", olur: "Remek kalemini çıkardı. İlk çizgi iki kere aynı ağacın etrafında döndü.", etki: { bag: 13, moral: 5 }, son: "burun" },
          { id: "bitir", soz: "Köşeyi döndüğünüz yerde kes.", olur: "“Peki sonrası?” Köpek tasmayı çekiştirdi. “Tamam. Sonrası bize.”", etki: { bag: 11, maneviyat: 4 }, son: "serbest" },
          { id: "oy", varsa: "sofra", soz: "Pazar günü ikisini de okurum. Üçüncüyü ben yazayım.", olur: "“Bizimkinden uzun olmasın. Kahvaltı soğuyor.” Defterin son yaprağını sana verdi.", etki: { bag: 14, itibar: 2 }, son: "komsu" },
        ] },
    ],
  },
];
