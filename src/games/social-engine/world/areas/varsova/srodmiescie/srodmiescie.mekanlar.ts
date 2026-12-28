import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "srd.talerz", tur: "lezzet", ad: "Üç Kaşık Süt Barı", x: 48.5, y: 9.5, yer: "srd.mleko", saat: [hm(8), hm(17)],
    karsila: ["Zofia, “Ruskie bitti,” dedi. Arkadaki adam tepsisini indirdi. “Peynirliyi ne zaman çıkarırsın?”", "Camın arkasındaki yazılar değişiyor. Tebeşir bitince fiyat listesi de bitti."],
    isler: [
      { id: "pierogi", ad: "Soğanlı pierogi söyle", dk: 20, tl: 7, etki: "m5",
        olur: ["Hamuru kesince patatesin buharı gözlüğüne vurdu. Arkadaki sırayı ilk kez görmüyorsun.", "Çıtır soğanları sona sakladın. Yan masadan biri taktiğini anladı."] },
      { id: "pencere", ad: "Zofia’ya siparişi Lehçe ver", dk: 15, biri: "srd.zofia", zar: ["zihin",3], etki: "m3 b3", olmazEtki: "m-1",
        olur: ["“Dziękuję.” Zofia parayı sayarken başıyla eğildi. Aynı anda teşekkür ettiniz.", "Bir kase, iki kaşık. Zofia yandaki tabureyi ayağıyla sana çekti."],
        olmaz: ["Süt yerine tuz istedin. Zofia önce kavanozu, sonra gülerek sütü uzattı."] },
    ],
  },
  {
    id: "srd.perde", tur: "sahne", ad: "Nowogrodzka Sahnesi", x: 17.5, y: 20.5, yer: "srd.teatr", saat: [hm(13), hm(23)],
    karsila: ["Sahne kapısından bir el uzandı. “Piyanonun öbür ucundan tutar mısın?”", "Bir çift kırmızı ayakkabı kuliste. İçinde kimin duracağına bu akşam karar verilecek."],
    isler: [
      { id: "prova", ad: "Olek’le sessiz prova yap", dk: 35, biri: "srd.olek", zar: ["irade",4], enerji: 3, saat: [hm(13), hm(18)], etki: "m5 b3", olmazEtki: "m-1",
        olur: ["Sahneye çay bıraktın. Boş salondan tek bir alkış geldi. Sahne amiriymiş.", "Koca perdenin arkasında tek kuş sesi. Olek dudaklarını büzüp bekledi."],
        olmaz: ["Tabanın gıcırdadı. Olek, “O sesi üçüncü sahneye ayıralım,” dedi."] },
      { id: "bilet", ad: "Son sıradan oyunu seyret", dk: 85, tl: 24, saat: [hm(18), hm(22)], etki: "m10",
        olur: ["Yanındaki adam bütün oyunu gözleri kapalı dinledi. Finalde ilk o ayağa kalktı.", "Sahne karardığında balkonun altından bir çift daha el çırptı."] },
    ],
  },
  {
    id: "srd.teras", tur: "manzara", ad: "Sarayın otuzuncu katı", x: 66.5, y: 9.5, yer: "srd.saray", saat: [hm(10), hm(20)],
    karsila: ["Asansörün aynasında sekiz kişi var. Kapı açılınca sekizi de rüzgârı yedi.", "Görevli kapıyı tutuyor. “Cebindekileri içeri koy. Aşağıdakiler bozuk para beklemiyor.”"],
    isler: [
      { id: "peron", ad: "Yukarıdan garı ara", dk: 25, tl: 20, acik: true, etki: "m7",
        olur: ["Raylar kayboldu, trenler binaların arasından çıkıyor. Aşağıda gördüğün o koşan nokta sensin sanki.", "Camdaki yansımanda şehri bir palto gibi üstüne geçirdin."] },
      { id: "ilk", ad: "Kaja’yla ilk evini bul", dk: 20, biri: "srd.kaja", etki: "b3 m3",
        olur: ["Kaja bir dam gösterdi. “Kirayı bölüştüğümüz dördüncü kişi güvercindi.”", "Kırmızı çatıyı üçüncü denemede buldunuz. Karşısındaki ağaç ondan büyük olmuş."] },
    ],
  },
  {
    id: "srd.avlu", tur: "bar", ad: "Yağmur Avlusu", x: 94.5, y: 20.5, yer: "srd.bar", saat: [hm(16), hm(2)],
    karsila: ["İlk kapıdan girince ikinci bir sokak çıktı. Barmen, “Yağmurdan kaçan arka masaya,” dedi.", "Masadaki küçük çatallar eksiksiz. Sandalyelerden biri yine yandaki avluda."],
    isler: [
      { id: "tursu", ad: "Çavdar ekmeğiyle turşu al", dk: 25, tl: 5, etki: "m4",
        olur: ["Turşu öyle bir çıtırdadı ki yan masanın sohbeti durdu. “Bir porsiyon da bize.”", "Ekmek kalındı. En son lokmaya kadar turşu suyunu tuttu."] },
      { id: "selam", ad: "Iga’yla kadeh kaldır", dk: 30, tl: 9, biri: "srd.iga", saat: [hm(17), hm(23)], etki: "m5 b3 a12",
        olur: ["“Na zdrowie.” Iga bardağını uzattı. Sen de “Sağlığına,” dedin. Aynı anda turşuya uzandınız.", "Iga kadehini elma suyuyla doldurdu. “Bendeki de bahçeden.” Göz göze gülüştünüz."] },
    ],
  },
  {
    id: "srd.bodrum", tur: "kulup", ad: "Bodrumda Dans", x: 102.5, y: 9.5, yer: "srd.kulup", saat: [hm(21), hm(4)],
    karsila: ["Vestiyerin sırası merdivene dayanmış. İçeriden her bas vuruşunda askılar birbirine çarpıyor.", "Kapıda bir adam ayakkabısını bağlıyor. Müziğin arasına tam iki düğüm sığdı."],
    isler: [
      { id: "ritim", ad: "Kırık ritmi yakala", dk: 40, enerji: 6, tl: 12, zar: ["beden",4], etki: "m8", olmazEtki: "m-1",
        olur: ["Müzik bir an sustu. Sadece senin ayakkabın tam zamanında zemine vurdu.", "Biri senden iki adım aldı. Sen de ondan omuz hareketini kaptın."],
        olmaz: ["Yanlış yöne döndün. Herkesle sırayla göz göze geldin."] },
      { id: "robert", ad: "Robert’a askı yetiştir", dk: 15, biri: "srd.robert", etki: "m3 b4",
        olur: ["Robert üç siyah paltoyu tek bakışta ayırdı. “En ağırında hep kitap çıkar.”", "Paltonun birinden başka kulübün fişi düştü. Robert onu da sıraya koydu."] },
    ],
  },
  {
    id: "srd.salon", tur: "muze", ad: "Ulusal Müze", x: 106.5, y: 20.5, yer: "srd.muze", saat: [hm(10), hm(18)],
    karsila: ["İçeri girince tramvayın sesi kesildi. Dışarıdaki hızını alman iki salon sürdü.", "Gardıroba paltoyu verdin. Görevli gülümsedi. “Cepler de sergiye dahil mi?”"],
    isler: [
      { id: "fresk", ad: "Faras salonunu dolaş", dk: 45, tl: 15, etki: "m7",
        olur: ["Duvar resminin önünde bir çift kendi kendine fısıldıyor. Yaklaşınca sadece çerçeveyi konuştuklarını duydun.", "Dar koridordan dönünce boyalı duvarların arasında ayak sesin değişti."] },
      { id: "kalem", ad: "Marta’yla ayrıntı seç", dk: 30, biri: "srd.marta", zar: ["zihin",4], etki: "m4 b4", olmazEtki: "m-1",
        olur: ["Sen köşedeki eli çizdin, Marta tırnağın üstünde kalan ışığı. Yan yana koyunca oldu.", "Marta çerçevenin gölgesini çizdi. Senin sayfanın kenarına tam oturdu."],
        olmaz: ["Senin bulduğun imza, camın öbür yüzündeki yaka kartı çıktı."] },
    ],
  },
  {
    id: "srd.avlubaski", tur: "atolye", ad: "Chmielna baskı tezgâhı", x: 95.5, y: 9.5, yer: "srd.pasaz", saat: [hm(10), hm(19)],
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
    id: "srd.ders", tur: "gazoz", ad: "Merdiven altı kafesi", x: 19.5, y: 9.5, yer: "srd.politeknik", saat: [hm(8), hm(22)],
    karsila: ["Çizim tüpleri duvara yaslanmış. Masanın en kıdemlisi üç gündür buradaki kahve fincanı.", "Biri sandalyeyi gösterdi. “Orası boş ama birazdan bir köprü gelecek.”"],
    isler: [
      { id: "maket", ad: "Kaja’nın maketini tut", dk: 20, biri: "srd.kaja", etki: "m4 b4",
        olur: ["Ufacık balkonu bir cımbızla tuttunuz. Kaja mühendislikten çok terziliğe benzediğini söyledi.", "Uçan çatıyı peçeteyle yakaladın. Kaja projeye bir kış bahçesi ekledi."] },
      { id: "kompot", ad: "Erik kompostosu al", dk: 15, tl: 3, etki: "m3",
        olur: ["Bardağın dibindeki eriği çıkarana kadar karşı masanın çizimi bitti.", "Kaşık isteyince iki kişi aynı anda çantasını açtı. Belli ki herkes hazırlıklı."] },
    ],
  },
];
