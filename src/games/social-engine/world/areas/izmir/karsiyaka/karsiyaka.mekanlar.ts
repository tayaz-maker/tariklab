import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "ksk.pena", tur: "bar", ad: "Kırık Pena", x: 5.5, y: 19.5, yer: "barKapi", saat: [hm(18), hm(2)],
    karsila: ["Barda bir kavanoz dolusu pena var. Üstünde “Cebinden bizimki çıkarsa buraya” yazıyor.", "İçeride gitarın tekinden cızırtı geliyor. Kapıyı açtın, kesildi. Kapadın, gene başladı."],
    isler: [
      { id: "soda", ad: "Mandalinalı soda iç", dk: 15, tl: 4, etki: "m4 e2",
        olur: ["Mandalinanın kabuğunu bardağın ağzına sürmüşler. Her yudumda burnunun ucuna biraz daha kokusu sindi.", "Pipeti bir çekişte tıkadın. Çıkarıp üfleyince barın öbür ucuna bir mandalina çekirdeği gitti."] },
      { id: "ses", ad: "Derin’le cızırtıyı bul", dk: 20, biri: "ksk.derin", zar: ["zihin", 4], etki: "m4 b4 zi2", olmazEtki: "b1 zi1",
        olur: ["Kapı kapanınca tabelanın kablosu amfiye değiyormuş. Derin ikisini ayırdı. Gitarist sana iki eliyle birden selam verdi.", "Derin gitarın başında bekledi, sen kabloyu karış karış yokladın. Cızırtı tam bir karış uzaktaymış."],
        olmaz: ["Bir tek senin elinde uslu duruyor. Derin sandalyeyi uzattı. “Bu akşam burada otursan?”"] },
      { id: "forma", ad: "Cenk’e tribünü anlattır", dk: 25, biri: "ksk.cenk", etki: "m4 b3 so1",
        olur: ["Cenk bardak altlıklarıyla tribünü kurdu. Köşede iki boşluk var. “Orası bizim. Daha gevrek alıyoruz.”", "“Ben o maçı görmedim,” dedi. “Önümdeki bayrağı tuttum.” Gene de bütün golleri tek tek anlattı."] },
    ],
    dedikodu: ["{ad} dün gece Kırık Pena’daymış. Kapı açıldıkça herkes dönüp ona bakmış.", "Derin, {ad} için barın ucunda yer tutmuş. Oradan sahne de sokak da görünür."],
  },
  {
    id: "ksk.kilcik", tur: "meyhane", ad: "Kılçık Meyhanesi", x: 24.5, y: 20.5, yer: "mezeKapi", saat: [hm(17), hm(1)],
    karsila: ["Vapurdan inenler sokağı doldurdu. İçlerinden altısı hiç konuşmadan aynı masaya oturdu.", "Çatalın yanına bir mandal koymuşlar. Kapıdan ilk rüzgâr girince örtünün ucuna taktın."],
    isler: [
      { id: "fava", ad: "Canan’la favaya şekil ver", dk: 20, biri: "ksk.canan", saat: [hm(17), hm(22)], tl: 8, etki: "m4 t16 b4",
        olur: ["Çatalla körfezi çizdin. Canan ucuna bir zeytin koydu. “Senin vapur daha Bostanlı’da.”", "Canan soğanı incecik kesti. İki halkayı birbirine geçirip ortasına koydun. Yan masadakiler nişanlanıyormuş."] },
      { id: "tabak", ad: "Kâzım’la barbun paylaş", dk: 35, biri: "ksk.kazim", tl: 18, etki: "m5 t35 b3",
        olur: ["Kâzım en ufak barbunu ayırdı. “Bunun nesi var?” “Bir şeyi yok, en çıtırı bu.” İkiye böldü.", "Kâzım başları bir yana, kuyrukları öbür yana dizdi. Aradaki boşluğa ikiniz de aynı anda ekmek bandınız."] },
      { id: "salgam", ad: "Acısız şalgam söyle", dk: 10, tl: 3, etki: "m3",
        olur: ["Bardağın içindeki havucu en sona bıraktın. Sen uzanınca dibinden bir tane daha çıktı.", "Bıyığını mor görünce masadaki adam peçete aradı. Seninkini de işaret etti. Bıyığın yoktu halbuki."] },
    ],
    dedikodu: ["Kılçık’ta dün {ad} oturmuş cam kenarına. Bir masa dolusu insan son vapuru kaçırmış.", "Canan, {ad} gelirse şu örtüyü serin demiş. Hani ucunda mandal olanı."],
  },
  {
    id: "ksk.pedal", tur: "bisiklet", ad: "İnce Tel kıyı turu", x: 9.5, y: 9.5, yer: "ksk.tel", saat: [hm(8), hm(18)],
    karsila: ["Dükkânın önünde ters çevrilmiş bir bisiklet. Arka teker hâlâ dönüyor.", "Askıda dört kask var. Birinin içine serçe yuva yapmış, onun altına “dolu” yazmışlar."],
    isler: [
      { id: "kirala", ad: "Bisiklet kirala, kıyıyı dolaş", dk: 45, tl: 7, enerji: 8, acik: true, etki: "m6 be2",
        olur: ["Mavi yolda bir vapurla yan yana gittin. O yanaşırken sen de ayağını yere koydun.", "Dönüşte rüzgârı arkana aldın. Gidişte yokuş sandığın yer dümdüzmüş."] },
      { id: "tel", ad: "Aysu’yla jantı düzelt", dk: 25, biri: "ksk.aysu", zar: ["irade", 4], etki: "b4 m3 ir2", olmazEtki: "b1 ir1",
        olur: ["Aysu tekeri çevirdi. Eskiden her turda bir kere pabuca sürterdi. Şimdi içeriden saatin sesi geliyor.", "“Bir çeyrek tur daha.” Anahtarı bıraktığında jant dümdüzdü. Aysu seni dükkânın önündeki bisiklete çağırdı."],
        olmaz: ["Bir teli gerdin, yanındaki gevşedi. Aysu önlüğünü çıkarıp sana uzattı. “Akşama buradayız.”"] },
    ],
  },
  {
    id: "ksk.susam", tur: "lezzet", ad: "İskelede gevrek", x: 81.5, y: 28.5, yer: "iskele", saat: [hm(6), hm(21)],
    karsila: ["Vapur düdüğüyle kâğıt hışırtısı aynı anda başladı. Sıranın ucu iki adımda eridi.", "Tezgâhın bir ayağına tahta sıkıştırmışlar. Vapur yanaştıkça susamlar bir köşeye toplanıyor."],
    isler: [
      { id: "ilk", ad: "Fırat’tan sıcak gevrek al", dk: 10, tl: 2, biri: "ksk.firat", saat: [hm(6), hm(15)], etki: "m3 t16 b2",
        olur: ["Fırat kâğıdı iki kat sardı. Kâğıt bile sıcacık. İlk ısırıkta omzuna kadar susam sıçradı.", "“Koyu mu, açık mı?” Fırat ikisini de ortadan kırıp sana birer yarım verdi. Bir dahakine koyu alacaksın."] },
      { id: "aksam", ad: "Gevrekle gün batımına otur", dk: 25, saat: [hm(17), hm(20, 30)], tl: 4, acik: true, etki: "m5 t18",
        olur: ["Gevreğin ortasına bir vapur sığdırdın. Bir lokma aldın, çerçeve gitti.", "Çayını karıştırırken su bakır rengine döndü. Bardağı kaldırdın. Altta hâlâ gündüzden kalma bir gölge."] },
    ],
  },
  {
    id: "ksk.alkis", tur: "sahne", ad: "Bostanlı kıyı konseri", x: 37.5, y: 19.5, yer: "ksk.amfi", saat: [hm(18), hm(23)], gunler: 8 + 16 + 32 + 64,
    karsila: ["Beton basamaklarda minderler yan yana. Birinin üstünde kocaman bir nota defteri açık.", "Sahnenin önünde bir düğüm kablo var. Bir ucundan tutan, öbür ucunda kendini buluyor."],
    isler: [
      { id: "prova", ad: "Pırıl’ın ses provasına katıl", dk: 20, biri: "ksk.piril", saat: [hm(18), hm(20)], zar: ["karizma", 4], etki: "m5 b4 ka2", olmazEtki: "b2 ka1",
        olur: ["En üst basamağa çıktın. Pırıl mikrofona fısıldadı. Sen de fısıldadın. “Seninki çalışmıyor,” diye güldü.", "“Duyuluyor mu?” diye sordu Pırıl. “Gayet iyi!” Senden önce köprünün üstündeki biri cevap verdi."],
        olmaz: ["Mikrofonu uzattılar, soyadını heceledin. Pırıl gülmekten ilk parçaya giremedi."] },
      { id: "dinle", ad: "Mindere kurul, konseri dinle", dk: 70, tl: 10, saat: [hm(20), hm(23)], acik: true, etki: "m8 e2",
        olur: ["Bir ara gitar sustu. Vapur düdüğü tam boşluğa denk geldi. Gitarist iskeleye selam verdi.", "Önündeki kadın şarkıları elleriyle anlatıyor. Yanındaki adam alkışlayınca sen de ellerini havaya kaldırdın."] },
    ],
    dedikodu: ["Kıyıda dün {ad} en arkadaymış. Sesi en önden geliyordu diyorlar.", "Pırıl sahneden {ad} diye seslenmiş. Üç kişi birden el kaldırmış."],
  },
  {
    id: "ksk.pupa", tur: "spor", ad: "Karşıyaka Yelken Okulu", x: 100.5, y: 20.5, yer: "ksk.yelken", saat: [hm(9), hm(18)],
    karsila: ["Direklerdeki ipler rüzgârla tıkırdıyor. Sundurmanın altı ıslak can yeleği dolu.", "Kapının önündeki ufak teknenin içinde bir çift ayakkabı duruyor. Tayfası yalınayak."],
    isler: [
      { id: "dugum", ad: "Onur’la izbarço bağı at", dk: 20, biri: "ksk.onur", zar: ["zihin", 4], etki: "zi2 b4 m3", olmazEtki: "zi1 b1",
        olur: ["Onur ipin ucunu çekti. Halka aynı boyda kaldı. Bu kez arkasını dönüp “Bir daha,” dedi.", "Çözüp yeniden bağladın. Onur cebinden kısa bir ip çıkardı. “Ben de otobüste öğrendim.”"],
        olmaz: ["Halka ufaldı, ipin ucu ortadan kayboldu. Onur eğildi. “Dur, bu da güzelmiş. Nasıl yaptın?”"] },
      { id: "yelken", ad: "Eğitmenle körfeze açıl", dk: 50, tl: 20, enerji: 10, acik: true, etki: "m7 be2 ir1",
        olur: ["Yeleğini ilikledin. Rüzgâr yelkeni doldurunca iskele birden küçüldü. Karşıyaka’yı ilk kez bu kadar uzun gördün.", "Dümene geçince kıyıda tek bir noktaya bak dediler. Seçtiğin beyaz nokta vapurmuş, o da gidiyor."] },
    ],
  },
  {
    id: "ksk.ani", tur: "muze", ad: "Latife Hanım Köşkü Anı Evi", x: 56.5, y: 8.5, yer: "ksk.latife", saat: [hm(9), hm(17)],
    karsila: ["Çarşı’dan buraya kadar arkandan gelen tekerlek sesi bahçenin girişinde kesildi.", "Ahşap kepenklerin arasından ince bir ışık düşmüş. Merdivenin halısı orada daha açık kırmızı."],
    isler: [
      { id: "ev", ad: "Odalardaki eşyaları incele", dk: 30, etki: "m4 zi2",
        olur: ["Vitrindeki fincan seninkinin yarısı kadar. Çay kaşığına bakınca kendi mutfağındaki çekmeceyi hatırladın.", "Bir fotoğrafın önünde oyalandın. Arkanda bekleyen kadın en köşeyi gösterdi. Aynı ağacı bahçede de görmüşsün."] },
      { id: "ciz", ad: "Bahçeden köşkü çiz", dk: 25, acik: true, etki: "m5 ir1",
        olur: ["Kepenkleri tek tek taradın. Son pencerede kalemin ucu bitti, onu açık bıraktın.", "Kapıya çıkan basamakları sığdıramadın. Kâğıdın altına müze broşürünü ekledin. Bahçeye bile yer kaldı."] },
    ],
  },
  {
    id: "ksk.teras", tur: "manzara", ad: "Bostanlı Gün Batımı Terası", x: 7.5, y: 26.5, yer: "kopru", saat: [hm(6), hm(24)],
    karsila: ["Köprünün altında dere körfeze karışıyor. Üstünde iki çift paten yan yana gidiyor.", "Ahşap sıralarda boş yer var. Birine oturunca ayakların kendiliğinden ileri uzandı."],
    isler: [
      { id: "su", ad: "Köprünün altında balık ara", dk: 15, etki: "m4",
        olur: ["Suya düşen yaprak bir an durdu. Altından bir avuç gümüş balığı geçti, yaprak gene yola koyuldu.", "Önce bir gölge geldi, sonra bir tane daha. Korkuluğa yaslanan herkes aynı anda sağa döndü."] },
      { id: "bekle", ad: "Berna’yla gün batımını bekle", dk: 35, saat: [hm(17), hm(20, 30)], biri: "ksk.berna", acik: true, etki: "m6 b4",
        olur: ["Berna, “Yarın şu ağacın bir sıra sağına oturalım,” dedi. Güneşin yerini her akşam buradan takip ediyormuş.", "Son ışık köprünün korkuluğunda kaldı. Berna fotoğrafı çekti. İkiniz de kadraja girmişsiniz. İki upuzun gölge."] },
    ],
  },
];
