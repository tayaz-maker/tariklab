import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "mok.trawa", tur: "okulbahcesi", ad: "SGH kampüs çimi", x: 55.5, y: 20.5, yer: "koc", saat: [hm(7), hm(22)],
    karsila: ["Zuza montunu yere serdi. “Dik oturursan arkadakilere de birer yer çıkar.”", "Cam piramidin gölgesi çimin ucuna geldi. Birinin notları güneşte sararıyor."],
    isler: [
      { id: "ders", ad: "Zuza’yla sunumu prova et", dk: 35, biri: "mok.zuza", saat: [hm(15), hm(22)], zar: ["zihin",4], acik: true, etki: "m4 b4", olmazEtki: "m-1",
        olur: ["“Biraz yavaş.” İlk slayttan üçüncü denemede çıkabildin. Sonrası yağ gibi aktı.", "Ayakkabıları müşteri, termosu rakip yaptınız. Termosun pazar payı büyüdü."],
        olmaz: ["Notlar rüzgârla dağıldı. İki cümleyi ezbere tuttun. İkisi de teşekkür."] },
      { id: "kagit", ad: "İlan panosunda oda ara", dk: 15, acik: true, etki: "m3",
        olur: ["Camlı odanın resmi var ama pencereden yalnız öbür odanın mutfağı görünüyor.", "Telefon numarasının son şeridini aldın. Arkasında el yazısıyla “Kedi olur” yazıyor."] },
    ],
  },
  {
    id: "mok.staw", tur: "koru", ad: "Pole Mokotowskie göleti", x: 53.5, y: 17.8, yer: "staw", saat: [hm(6), hm(23)],
    karsila: ["Suya düşen bir yaprağın peşinde üç ördek. Çimenlerin üstündeki çantanın peşinde bir dördüncüsü.", "Bisiklet yolunda konuşan herkes cümlenin sonuna bir zil sesi ekliyor."],
    isler: [
      { id: "tur", ad: "Göletin kıyısını dolaş", dk: 40, enerji: 4, acik: true, etki: "m6",
        olur: ["İkinci turda aynı bankta başka bir çifte rastladın. Güneş hâlâ aynı gazetenin üzerinde.", "Yürüdükçe sazların arasındaki ses büyüdü. Ördekler köprünün altına toplantı kurmuş."] },
      { id: "dinle", ad: "Kerem’le notları karşılaştır", dk: 20, biri: "mok.kerem", saat: [hm(15), hm(20)], acik: true, etki: "m4 b3",
        olur: ["“Şu harf ne?” Kerem sayfaya eğildi. “Ben de onu sana soracaktım.”", "Kerem’in defterinden bir tarif çıktı. “Bu mercimek hesabı. Ödev arkasında.”"] },
    ],
  },
  {
    id: "mok.kolo", tur: "bisiklet", ad: "Kampüs bisiklet yolu", x: 40.5, y: 24.5, yer: "serwis", saat: [hm(9), hm(18)],
    karsila: ["Michał ön tekeri çevirdi. “Sesini dinle. Çamurluk hep aynı yerde öksürüyor.”", "Pompanın hortumu bütün sabah sırayla üç çantadan çıktı. Sapı kimde, bilen yok."],
    isler: [
      { id: "zil", ad: "Michał’la zili toparla", dk: 20, biri: "mok.michal", saat: [hm(10), hm(18)], zar: ["zihin",3], etki: "m4 b3", olmazEtki: "m-1",
        olur: ["Küçük yayı masanın altından çıkardın. Eskisinden ince bir ses verdi. Michał da aynısını ıslıkla çaldı.", "Kapağı kapattın. İlk denemede yoldaki iki kişi aynı anda yana çekildi."],
        olmaz: ["Zil sessiz. Avucuna bakınca içinden artan tek parçayı gördün."] },
      { id: "orman", ad: "Parkta bisiklet sür", dk: 35, enerji: 7, tl: 6, acik: true, etki: "m7",
        olur: ["Ofise giden kestirmeyi kaçırdın. İlk kez gölün öbür ucuna kadar pedal bastın.", "Dönerken zincirin tıkırtısına uydun. Kaldırıma gelene kadar bir kere bile ayağını indirmedin."] },
    ],
  },
  {
    id: "mok.obiad", tur: "lezzet", ad: "Süt Barı Kepçe", x: 25.5, y: 20.5, yer: "mok.sutbari", saat: [hm(7), hm(16)], gunler: 63,
    karsila: ["Dariusz kepçeyi kaldırdı. “Hangisi?” Birinden dereotu, ötekinden kavrulmuş soğan kokuyor.", "Sıranın başında tepsiyi alıyorsun. Sonunda tanımadığın biri tuzu sana uzatıyor."],
    isler: [
      { id: "zupa", ad: "Ekşi çavdar çorbası al", dk: 20, tl: 5, etki: "m5",
        olur: ["Tabağın dibinde yarım yumurta saklıydı. Yan masadaki memur kendi payını çoktan bulmuş.", "Son lokmayı ekmekle sıyırdın. Dariusz tabağı ışığa kaldırıp başını salladı."] },
      { id: "bilet", ad: "Wiesia’yla fişleri ayır", dk: 15, biri: "mok.wiesia", saat: [hm(8), hm(15)], etki: "m3 b3",
        olur: ["Sabahın ilk fişini en alta koydun. “Onu saklıyorum. Kasaya geçtiğim gün de aynı siparişti.”", "On iki çorba, on üç kaşık çıktı. Wiesia gülerek kendi kaşığını gösterdi."] },
    ],
  },
  {
    id: "mok.raket", tur: "spor", ad: "Morskie Oko masası", x: 100.5, y: 16.6, yer: "stol", saat: [hm(7), hm(21)],
    karsila: ["Topu kaçıran yokuş aşağı koşuyor. Bu yüzden servisler çok yavaş.", "File bir uçtan sarkmış. Kenardaki oyuncu kartvizitini ikiye katlayıp altına sıkıştırıyor."],
    isler: [
      { id: "set", ad: "Tek set oyna", dk: 25, enerji: 5, zar: ["beden",4], acik: true, etki: "m5", olmazEtki: "m-1",
        olur: ["Top masanın ucuna sürtündü. Rakibin göle koşmadan önce başparmağını kaldırdı.", "İlk kez sayı değil vuruş saydınız. Yirmi yedide ikiniz de gülmeye başladınız."],
        olmaz: ["İlk serviste top çime gitti. Bulduğunuz ikinci top da sizin değilmiş."] },
      { id: "cift", ad: "Marcin’le eşleş", dk: 20, biri: "mok.marcin", saat: [hm(17), hm(21)], enerji: 3, acik: true, etki: "m3 b4",
        olur: ["“Ben solak sayılırım.” Marcin raketi her sayıda öbür eline geçiriyor.", "Yan yana iki sayı aldınız. Marcin işaretlerinize bir de çay molası ekledi."] },
    ],
  },
  {
    id: "mok.kantin", tur: "gazoz", ad: "Yurt kantini", x: 28.5, y: 9.5, yer: "mok.yurt", saat: [hm(10), hm(23)],
    karsila: ["Bir fincanın üstünde “Ortak”, altındaysa dört ayrı isim var.", "Prizin birine beş sandalye dönük. Birinin bilgisayarı dolunca bütün masa yer değiştiriyor."],
    isler: [
      { id: "komsu", ad: "Zuza’yla ev ilanını çevir", dk: 20, biri: "mok.zuza", saat: [hm(15), hm(22)], etki: "m4 b3",
        olur: ["“Przytulny. Şirin demek.” Fotoğrafta yatağın iki ucu da duvara dayanıyor.", "Zuza ev sahibini aradı. Arayan sizsiniz ama önce o size bir oda tarif ettirdi."] },
      { id: "kakao", ad: "İki kupaya kakao böl", dk: 15, tl: 4, etki: "m4",
        olur: ["Büyük kupa son anda çatlak çıktı. İki küçük kupada tam kararında oldu.", "Kaşığı uzattın. Karşındaki bir kaşık da tarçın kattı. Kat mutfağının usulü buymuş."] },
    ],
  },
  {
    id: "mok.heykel", tur: "muze", ad: "Królikarnia Heykel Müzesi", x: 71.5, y: 20.5, yer: "mok.muze", saat: [hm(10), hm(18)],
    karsila: ["Çimenin içinden bir taş omuz yükseliyor. Arkasında biri aynı duruşu deniyor.", "Kapının önünde iki kişi aynı heykelin yüzünü arıyor. Birinin yüz dediği yere öteki sırt diyor."],
    isler: [
      { id: "golge", ad: "Heykelin gölgesini çiz", dk: 30, acik: true, etki: "m6",
        olur: ["Gölge sen çizerken kıpırdadı. Kâğıtta heykelin üç ayrı burnu oldu.", "Defterdeki şekli yola tuttun. Yanından geçen adam iki adım geri çekildi."] },
      { id: "kubbe", ad: "Kubbenin altında dolaş", dk: 40, tl: 10, etki: "m6",
        olur: ["Köşeyi dönünce heykelin göğsünde küçük bir parmak izi gördün. Oda birden küçüldü.", "Ayak sesin senden önce kapıya vardı. İçerideki görevli kapıyı sana açtı."] },
    ],
  },
  {
    id: "mok.paydos", tur: "bar", ad: "Bar Çim Saat", x: 99.5, y: 9.5, yer: "mok.bar", saat: [hm(15), hm(1)],
    karsila: ["Kapıya kocaman bir saat asmışlar. Pili biteli çok olmuş. İlk fark eden hep servisi kaçıran oluyor.", "Paltosunu çıkarmayan adam yarım saattir “Bir dakika,” diyor."],
    isler: [
      { id: "yer", ad: "Kuba’ya masa açarken yardım et", dk: 25, biri: "mok.kuba", saat: [hm(17), hm(1)], etki: "m4 b3",
        olur: ["İki yabancı masalarını birleştirdi. Meğer aynı katta çalışıyorlarmış.", "Kuba sana pencereyi ayırdı. Servis gelmeden iki kavşak öteden görebiliyorsun."] },
      { id: "elma", ad: "Sıcak elma suyu iste", dk: 25, tl: 6, etki: "m4",
        olur: ["Tarçın çubuğu bardağın dibinde döndü. Elini ısıtana kadar dışarıdaki kuyruk eridi.", "Dışarıda yağmur, içeride karanfil kokusu. Bir durak daha geç gitmeye değdi."] },
    ],
  },
  {
    id: "mok.konser", tur: "sahne", ad: "Pałac Szustra salonu", x: 109.5, y: 20.5, yer: "mok.szuster", saat: [hm(12), hm(22)],
    karsila: ["Kapı kapandığında dışarıdaki trafik bir cümle ortasında kesildi.", "Piyanonun kapağı açık. Kendi yüzünü karanlık bir suya bakar gibi görüyorsun."],
    isler: [
      { id: "duet", ad: "Oda konserine kal", dk: 50, tl: 14, saat: [hm(17), hm(21)], etki: "m8",
        olur: ["Son notadan sonra bir yaprak cama vurdu. Salondan bir kişi daha alkışa katıldı.", "İki yay aynı anda havada durdu. Önündeki adam nefesini o zaman bıraktı."] },
      { id: "konuk", ad: "Program kâğıtlarını dağıt", dk: 15, etki: "m4",
        olur: ["Son kâğıt sana kaldı. Arkasında piyano akortçusunun çizdiği küçücük bir kuş var.", "Bir kadın her satırı parmağıyla takip edip yanındaki boş koltuğa bir kâğıt daha bıraktı."] },
    ],
  },
];
