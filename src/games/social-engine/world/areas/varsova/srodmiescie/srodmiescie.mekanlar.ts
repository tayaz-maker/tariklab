import { hm } from "../../../../core/time.ts";
import { SIX } from "../../../kisi.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "srd.talerz", tur: "lezzet", ad: "Süt Barı Papatya", x: 75.5, y: 20.5, yer: "srd.sutbari", saat: [hm(7), hm(15)], gunler: SIX,
    karsila: ["Halina, “Ruskie bitti,” dedi. Arkadaki adam tepsisini indirdi. “Peynirliyi ne zaman çıkarırsın?”", "Camın arkasındaki yazılar değişiyor. Tebeşir bitince fiyat listesi de bitti."],
    isler: [
      { id: "pierogi", ad: "Soğanlı pierogi söyle", dk: 20, tl: 7, etki: "m5",
        olur: ["Hamuru kesince patatesin buharı gözlüğüne vurdu. Arkadaki sırayı ilk kez görmüyorsun.", "Çıtır soğanları sona sakladın. Yan masadan biri taktiğini anladı."] },
      { id: "pencere", ad: "Halina’ya siparişi Lehçe ver", dk: 15, biri: "srd.halina", zar: ["zihin",3], etki: "m3 b3", olmazEtki: "m-1",
        olur: ["“Dziękuję.” Halina’yla aynı anda teşekkür ettiniz. İlk kez bozukluğu tam çıkardın.", "Bir kâse, iki kaşık. Halina yandaki tabureyi ayağıyla sana çekti."],
        olmaz: ["Süt yerine tuz istedin. Halina önce kavanozu, sonra kaşını kaldırıp sütü uzattı."] },
    ],
  },
  {
    id: "srd.perde", tur: "sahne", ad: "Küçük Tiyatro Perde Arası", x: 38.5, y: 18.5, yer: "srd.sahne", saat: [hm(14), hm(23)], gunler: SIX,
    karsila: ["Sahne kapısından bir el uzandı. “Piyanonun öbür ucundan tutar mısın?”", "Bir çift kırmızı ayakkabı kuliste. İçinde kimin duracağına bu akşam karar verilecek."],
    isler: [
      { id: "prova", ad: "Ola’yla sessiz prova yap", dk: 35, biri: "srd.ola", zar: ["irade",4], enerji: 3, saat: [hm(14), hm(18)], etki: "m5 b3", olmazEtki: "m-1",
        olur: ["Sahneye çay bıraktın. Boş salondan tek bir alkış geldi. Sahne amiriymiş.", "Koca perdenin arkasında tek kuş sesi. Ola dudaklarını büzüp bekledi."],
        olmaz: ["Tabanın gıcırdadı. Ola, “O sesi üçüncü sahneye ayıralım,” dedi."] },
      { id: "bilet", ad: "Son sıradan oyunu seyret", dk: 85, tl: 24, saat: [hm(18), hm(22)], etki: "m10",
        olur: ["Yanındaki adam bütün oyunu gözleri kapalı dinledi. Finalde ilk o ayağa kalktı.", "Sahne karardığında balkonun altından bir çift daha el çırptı."] },
    ],
  },
  {
    id: "srd.teras", tur: "manzara", ad: "Sarayın otuzuncu katı", x: 45.5, y: 8.5, yer: "srd.saray", saat: [hm(10), hm(20)],
    karsila: ["Asansörün aynasında sekiz kişi var. Kapı açılınca sekizi de rüzgârı yedi.", "Görevli kapıyı tutuyor. “Cebindekileri içeri koy. Aşağıdakiler bozuk para beklemiyor.”"],
    isler: [
      { id: "peron", ad: "Yukarıdan garı ara", dk: 25, tl: 20, acik: true, etki: "m7",
        olur: ["Raylar kayboldu, trenler binaların arasından çıkıyor. Aşağıda gördüğün o koşan nokta sensin sanki.", "Camdaki yansımanda şehri bir palto gibi üstüne geçirdin."] },
      { id: "ilk", ad: "Marek’le ilk evini bul", dk: 20, biri: "srd.marek", saat: [hm(10), hm(19)], etki: "b3 m3",
        olur: ["Marek bir dam gösterdi. “Kirayı bölüştüğümüz dördüncü kişi güvercindi.”", "Kırmızı çatıyı üçüncü denemede buldunuz. Karşısındaki ağaç ondan büyük olmuş."] },
    ],
  },
  {
    id: "srd.sontramvay", tur: "bar", ad: "Votka Barı Son Tramvay", x: 104.5, y: 9.5, yer: "srd.votka", saat: [hm(17), hm(3)],
    karsila: ["İlk kapıdan girince ikinci bir sokak çıktı. Jacek, “Gelen ayakta içer, oturacak yer arıyorsan tramvay geldi,” dedi.", "Masadaki küçük çatallar eksiksiz. Masaya yaslanınca boyu anca dirseğine geliyor."],
    isler: [
      { id: "tursu", ad: "Çavdar ekmeğiyle turşu al", dk: 25, tl: 5, etki: "m4",
        olur: ["Turşu öyle bir çıtırdadı ki yan masanın sohbeti durdu. “Bir porsiyon da bize.”", "Ekmek kalındı. En son lokmaya kadar turşu suyunu tuttu."] },
      { id: "selam", ad: "Jacek’le kadeh kaldır", dk: 30, tl: 9, biri: "srd.jacek", saat: [hm(17), hm(23)], etki: "m5 b3 a12",
        olur: ["“Na zdrowie.” Jacek bardağını uzattı. Sen de “Sağlığına,” dedin. Aynı anda turşuya uzandınız.", "Jacek kadehini elma suyuyla doldurdu. “Bendeki de bahçeden.” Göz göze gülüştünüz."] },
    ],
  },
  {
    id: "srd.bodrum", tur: "kulup", ad: "Kulüp Bodrum", x: 106.5, y: 7.5, yer: "srd.kulup", saat: [hm(21), hm(3)], gunler: 48,
    karsila: ["Vestiyerin sırası merdivene dayanmış. İçeriden her bas vuruşunda askılar birbirine çarpıyor.", "Kapıda bir adam ayakkabısını bağlıyor. Müziğin arasına tam iki düğüm sığdı."],
    isler: [
      { id: "ritim", ad: "Kırık ritmi yakala", dk: 40, enerji: 6, tl: 12, zar: ["beden",4], etki: "m8", olmazEtki: "m-1",
        olur: ["Müzik bir an sustu. Sadece senin ayakkabın tam zamanında zemine vurdu.", "Biri senden iki adım aldı. Sen de ondan omuz hareketini kaptın."],
        olmaz: ["Yanlış yöne döndün. Herkesle sırayla göz göze geldin."] },
      { id: "isik", ad: "Tomek’le ışık dene", dk: 15, biri: "srd.tomek", etki: "m3 b4",
        olur: ["Tomek merdiveni maviye boyadı. Düğmeye bastın, aşağıya mor basamaklarla indin.", "Işığı köşede tek başına dans eden adama çevirdiniz. Eğildi, gölgesini selamladı."] },
    ],
  },
  {
    id: "srd.salon", tur: "muze", ad: "Ulusal Müze", x: 106.5, y: 20.5, yer: "srd.muze", saat: [hm(10), hm(18)],
    karsila: ["İçeri girince tramvayın sesi kesildi. Dışarıdaki hızını alman iki salon sürdü.", "Gardıroba paltoyu verdin. Görevli gülümsedi. “Cepler de sergiye dahil mi?”"],
    isler: [
      { id: "fresk", ad: "Faras salonunu dolaş", dk: 45, tl: 15, etki: "m7",
        olur: ["Duvar resminin önünde bir çift kendi kendine fısıldıyor. Yaklaşınca sadece çerçeveyi konuştuklarını duydun.", "Dar koridordan dönünce boyalı duvarların arasında ayak sesin değişti."] },
      { id: "kalem", ad: "Alesia’yla ayrıntı seç", dk: 30, biri: "srd.alesia", saat: [hm(10), hm(11)], zar: ["zihin",4], etki: "m4 b4", olmazEtki: "m-1",
        olur: ["Sen köşedeki eli çizdin, Alesia tırnağın üstünde kalan ışığı. Yan yana koyunca oldu.", "Alesia çerçevenin gölgesini çizdi. Senin sayfanın kenarına tam oturdu."],
        olmaz: ["Senin bulduğun imza, camın öbür yüzündeki yaka kartı çıktı."] },
    ],
  },
  {
    id: "srd.avlubaski", tur: "atolye", ad: "Chmielna baskı tezgâhı", x: 70.5, y: 7.5, yer: "srd.pasaz", saat: [hm(10), hm(19)],
    karsila: ["Bir kapı aralık. İçeride iki kişi bir harfin kuyruğuna bakıyor.", "Dizgi kutusunun en geniş gözü boş. Usta, “Sesli harfler öğleye kalmıyor,” dedi."],
    isler: [
      { id: "kagit", ad: "Kendi kartını bas", dk: 25, tl: 4, etki: "m4",
        olur: ["Mürekkep kururken adresin de ezberine yerleşti. Postaneye sormayacaksın artık.", "Kartta yer kalmadı. Dönüş adresine kaldığın avlunun kapısını çizdin."] },
      { id: "harf", ad: "Ł harfinin çizgisini yerleştir", dk: 20, zar: ["zihin",5], etki: "m4", olmazEtki: "m-1",
        olur: ["Usta kâğıdı cama kaldırdı. Çizgi tam yerine oturunca ikiniz de aynı adı okudunuz.", "Küçük kasanın dibinden iki çizgi çıktı. Biri sana, biri yedeğe."],
        olmaz: ["Çizgi ters bastı. Usta kâğıdı aynaya dayadı. “Bizim taraftan doğru.”"] },
    ],
  },
  {
    id: "srd.ders", tur: "gazoz", ad: "Merdiven altı kafesi", x: 28.5, y: 20.5, yer: "srd.okul", saat: [hm(8), hm(22)],
    karsila: ["Çizim tüpleri duvara yaslanmış. Masanın en kıdemlisi üç gündür buradaki kahve fincanı.", "Biri sandalyeyi gösterdi. “Orası boş ama birazdan bir köprü gelecek.”"],
    isler: [
      { id: "maket", ad: "Adam’ın köprü maketini tut", dk: 20, biri: "srd.adam", saat: [hm(9), hm(17)], etki: "m4 b4",
        olur: ["Ufacık halatı bir cımbızla tuttunuz. Adam mühendislikten çok terziliğe benzediğini söyledi.", "Köprünün ayakları havada kaldı. Adam iki küp şeker istedi, tramvay geçene kadar dayandı."] },
      { id: "kompot", ad: "Erik kompostosu al", dk: 15, tl: 3, etki: "m3",
        olur: ["Bardağın dibindeki eriği çıkarana kadar karşı masanın çizimi bitti.", "Kaşık isteyince iki kişi aynı anda çantasını açtı. Belli ki herkes hazırlıklı."] },
    ],
  },
];
