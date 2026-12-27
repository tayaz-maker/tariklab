// Three stops along the edge of Göksu, with the tea garden by the striped parasol.
// Friday at the covered market in Elvankent. The museum closes on Mondays.
import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "eti.elvankent", tur: "pazar", ad: "Elvankent Pazarı", x: 22.5, y: 25.5, yer: "tente", saat: [hm(7), hm(19)], gunler: 16,
    karsila: [
      "Tezgâhın bir ucunda çarşaf, öbüründe mezura. “Yeni bloklara taşınanlar önce bir yatağı ölçsün!”",
      "Kapalı pazarda bir ses “Ayyıldız’a giden var mı?” diye soruyor. Kucağında kendinden büyük bir yorgan.",
    ],
    isler: [
      { id: "kantar", ad: "Selman Amca’yla elma tart", dk: 15, tl: 3, biri: "eti.selman", saat: [hm(8), hm(17)], zar: ["zihin", 4], etki: "t8 b3 zi2", olmazEtki: "t8 b2",
        olur: ["Avucundan tartıya bir elma daha bıraktın. Tam bir kilo. Selman Amca başını salladı. “Yarın pancara başlarsın.”", "“Biraz eksik,” dedin. Tartı bir yanıp söndü. Selman Amca senin önüne küçük bir elma yuvarladı. “Eksiği bu.”"],
        olmaz: ["“Şu koca elmayı saymadın,” dedi Selman Amca. Haklı. Öbür elinde bir ısırık almışsın bile."] },
      { id: "saksi", ad: "Saadet Teyze’yle sardunya seç", dk: 20, tl: 5, mevsim: "yaz", biri: "eti.saadet", saat: [hm(9), hm(17)], etki: "b4 m4",
        olur: ["Daha kırmızısı var mı diye sordun. Saadet Teyze sana bir perde parçası uzattı. Çiçeği onunla yan yana tutacaksın.", "İki saksının arasında kaldınız. Birini aldın, ötekini Saadet Teyze’ye ayırttın. “Komşu kalsınlar,” dedi."] },
      { id: "etiket", ad: "Çeyizlik havlulara harf bul", dk: 15, etki: "m3 so1",
        olur: ["Kutusunda bir tek E kalmış. “Evlenecek çiftin adları ne?” dedin. “Daha tanışmadılar,” dedi teyzesi.", "Tezgâhın altından bir E, üstünden bir A çıktı. İki taraf da adım başta olsun diye tutturdu. Havluları üst üste koydun."] },
    ],
    dedikodu: ["Elvankent’te pazarcı {ad} için haftaya da bir kasa ayırmış. Eve nasıl gidecek o kadar elma?", "Dün pazarda {ad} ile karşılaşan üç kişi, ellerinde aynı desen havluyla dönmüş."],
  },
  {
    id: "eti.cevre", tur: "bisiklet", ad: "Göksu Göl Yolu", x: 41.5, y: 9.5, yer: "eti.goksu", saat: [hm(8), hm(21)],
    karsila: [
      "Kiraya verilen bisikletlerin selesi hep en aşağıda. Görevli seni görünce daha selam vermeden anahtarı eline aldı.",
      "Yol göle kıvrılıyor. Bir bisiklet zili duyuldu, iki yürüyüşçü hiç konuşmadan tek sıraya geçti.",
    ],
    isler: [
      { id: "tur", ad: "Bisiklet kirala, gölü dolaş", dk: 35, tl: 6, enerji: 8, acik: true, etki: "m6 be2",
        olur: ["Karşı kıyıya varınca blokların hepsi üst üste bindi. Pedalı azıcık daha çevirince aralarından metro göründü.", "Çıkarken yanından geçtiğin iki kişi el ele yürüyordu. Yolun sonunda birinin montunu öteki taşıyor."] },
      { id: "pervin", ad: "Pervin’le yan yana sür", dk: 25, tl: 5, enerji: 7, saat: [hm(18, 30), hm(21)], acik: true, biri: "eti.pervin", etki: "m4 b3 be2",
        olur: ["Pervin ilk dönemeçte adım saymayı bıraktı. “Bu akşam sayacak bir şey kalmasın,” deyip saatini de çıkardı.", "Pervin iş çıkışı hep aynı bankta yorulurmuş. Bu kez bankı görünce elini kaldırdı, selam verip geçtiniz."] },
      { id: "denge", ad: "Yavaş sürme yarışına katıl", dk: 15, tl: 3, enerji: 4, acik: true, zar: ["beden", 5], etki: "m5 be2 i1", olmazEtki: "m1 be1",
        olur: ["Son çizgiden en son sen geçtin. Birinciliğe sevinene kadar öndeki üç kişi geri gelip seni tebrik etti.", "Yanındaki acele edip iki karış öne fırladı. Senin ön teker son bir tur atana kadar alkışlar başladı."],
        olmaz: ["Yürüyüşe çıkan bir amca durup sana yol verdi. Ayıp olmasın diye hızlanınca elendin."] },
    ],
  },
  {
    id: "eti.duba", tur: "sandal", ad: "Göksu’da sandal ve deniz bisikleti", x: 46.5, y: 9.5, yer: "eti.goksu", saat: [hm(10), hm(22)],
    karsila: [
      "İskelede sarı yelekler boy boy asılı. Gişedeki adam gölü gösterdi. “Şu beyaz dubalardan berisi sizin.”",
      "Dönenler ayakkabısına bakıyor, binecekler saate. Göksu’da sıra iki ıslak ayak izi kadar ilerledi.",
    ],
    isler: [
      { id: "pedal", ad: "Deniz bisikletiyle göle açıl", dk: 25, tl: 10, enerji: 6, acik: true, etki: "m6 be1",
        olur: ["Göksu’nun ortasına gelince ayağını pedaldan çektin. Sudan çıkan her palet sırayla son sözünü söyledi.", "Fıskiyenin serpintisi yüzüne vurdu. Dümeni kırdın. Dönüşte aynı serinliğe bu kez bilerek girdin."] },
      { id: "batarken", ad: "İpek’le son ışıkta sandala bin", dk: 25, tl: 12, enerji: 4, saat: [hm(18, 30), hm(21)], mevsim: "yaz", acik: true, biri: "eti.ipek", etki: "m6 b4",
        olur: ["İpek küpeşteye iki parmağıyla vuruyordu. “Makineyi burada da mı duyuyorsun?” Gülümsedi. “Bu, suyun sesi.”", "İpek kıyıdaki servis arabasını gösterdi. “Şu kadar uzaktan ilk kez görüyorum.” Biraz daha açıkta kaldınız."] },
      { id: "yansima", ad: "Sudaki blokların resmini çek", dk: 10, acik: true, zar: ["irade", 4], etki: "m4 ir2", olmazEtki: "m1",
        olur: ["Dalgalar dinene kadar bekledin. Fotoğrafı ters çevirince balkonların birinden göğe doğru bir ördek yüzdü.", "Güneş Apartmanı’nın bir yüzü suya indi. En üst kattaki havlunun rengi bile belli."],
        olmaz: ["Sıra sıra bloklar tam suya oturmuştu. Bir deniz bisikleti hepsini ortadan ikiye böldü."] },
    ],
    dedikodu: ["Göksu’daki iskeleci {ad} için “Karada da böyle ağırdan mı alır?” diye sormuş.", "Dün suyun üstünden {ad} seslenmiş. Eryaman’da üç balkon birden cevap vermiş."],
  },
  {
    id: "eti.kizak", tur: "lunapark", ad: "Göksu Lunaparkı", x: 50.5, y: 9.5, yer: "eti.goksu", saat: [hm(11), hm(23)],
    karsila: [
      "Dağ kızağının tepesinden ince bir çığlık geldi. Gişedeki kadının başı kalktı. “Yine mi bizimki?”",
      "Bir elinde pamuk şeker, öbüründe avuç dolusu biletle dönen adam kapıdan geri seslendi. “Ceketim kimde?”",
    ],
    isler: [
      { id: "ray", ad: "Dağ kızağına bin", dk: 15, tl: 6, acik: true, zar: ["irade", 4], etki: "m7 ir2", olmazEtki: "m2 ir1",
        olur: ["İlk inişte sesin çıkmadı. İkinci virajdan sonra ne söylediysen aşağıda herkes el sallıyordu.", "Yukarıda bütün göl avucuna sığdı. Aşağıda seni bekleyen adamın gülüşü bir anda kocaman oldu."],
        olmaz: ["Elin frenden hiç ayrılmadı. İndiğinde görevli saati gösterdi. “Manzarayı sevdin galiba.”"] },
      { id: "halka", ad: "Şişelere halka at", dk: 10, tl: 3, kere: 2, zar: ["beden", 5], etki: "m5 be2", olmazEtki: "be1 m-1",
        olur: ["En öndekini tutturdun. Ödül bir düdük. İlk üfleyişte sıradaki herkes iki yana açıldı.", "Halka şişenin boynunda döndü, yerine oturdu. Tezgâhtaki bez ayıların en şaşkın bakanını seçtin."],
        olmaz: ["Şişeler olduğu gibi duruyor. Halkalar da aralarındaki bütün boşlukları buldu."] },
      { id: "seker", ad: "Leyla’yla pamuk şeker paylaş", dk: 15, tl: 3, biri: "eti.leyla", saat: [hm(20, 15), hm(23)], etki: "m4 b3 t6",
        olur: ["“Parmaklar tellere yapışıyor,” dedi Leyla. Çubuğu sen çevirdin, o kıyısından ısırdı.", "İkiye böldüğünde Leyla’nın payına koca bir bulut düştü. Gitar kılıfının üstünden pembe iplikler topladınız."] },
    ],
    dedikodu: ["Lunaparkta {ad} için bir bilet daha kesmişler. Gişeye dönüp dönüp bakanı tanırlarmış.", "Göksu’da gölün öbür ucundan bir kahkaha duyulmuş. Soranlara “{ad} kızağa binmiştir,” demişler."],
  },
  {
    id: "eti.semsiyeler", tur: "caybahcesi", ad: "Çizgili Şemsiye Çay Bahçesi", x: 49.5, y: 15.5, yer: "semsiye", saat: [hm(8), hm(23, 30)],
    karsila: [
      "Şemsiyenin desenleri masanın yarısına düşmüş. Öbür yarısını karşıdaki bloklardan biri gölgeliyor.",
      "Yan masada iki anne kalkacak gibi oldu. İki bardak daha geldi. Bebek arabaları yeniden yan yana çekildi.",
    ],
    isler: [
      { id: "tez", ad: "İnce belli bardakta çay iç", dk: 15, tl: 2, kere: 2, etki: "m3 e2",
        olur: ["Bir çay boyunca viyadükten iki tren geçti. İkisine de yetişmek zorunda değildin.", "Kaşığı çıkardın. Tabağa bırakırken uzakta bir bardaktan daha aynı ses geldi. İkiniz de başınızı kaldırdınız."] },
      { id: "mola", ad: "Celile Hanım’la yolu kısalt", dk: 25, tl: 4, biri: "eti.celile", saat: [hm(9), hm(21)], etki: "m4 b4",
        olur: ["Peçeteye gölün kıyısını çizdiniz. Celile Hanım yürüyüşü kısaltmak için yolu bahçenin içinden geçirdi. “Burada otururuz.”", "Dönüş yolunda en sık bank neredeymiş, onu anlattı. İkinci çay gelince vazgeçti. “Bugünlük burası yeter.”"] },
      { id: "not", ad: "Yan masanın ev hesabına katıl", dk: 20, etki: "m3 zi1",
        olur: ["İki kira, iki yol parası, bir kreş. Masada üç kişinin atladığı şeyi sen buldun. “Burada anneanne var.”", "“Ucuz da işe uzak,” dedi biri. Günlük yolu yıl hesabına vurunca garson sandalye çekip kendi evini de sordu."] },
    ],
  },
  {
    id: "eti.hangar", tur: "muze", ad: "Hava Kuvvetleri Müzesi", x: 114.5, y: 9.5, yer: "eti.muze", saat: [hm(9), hm(16, 30)], gunler: 126, giris: 5,
    karsila: [
      "İstanbul Yolu’nun gürültüsü kapıda kaldı. Bahçede kanat kanada uçak var, bir motor sesi yok.",
      "Görevli içeri girenleri sayıyor. Sırada bir adam küçük bir uçak maketi taşıyor. Büyüğünü bulmaya gelmiş.",
    ],
    isler: [
      { id: "kokpit", ad: "Uçağa bin, kokpite otur", dk: 20, etki: "m6 zi1",
        olur: ["Basamakları çıktın. Koltuğa yerleşince gözünün önüne bütün göstergeler aynı anda geldi. İlk tanıdığın saat oldu.", "Yerdeyken başının üstündeki kanat şimdi dirseğinin hizasında. Bir an olsun Şaşmaz’ın ötesini gördün."] },
      { id: "gezi", ad: "Gaye’yle eski uçakları gez", dk: 40, biri: "eti.gaye", etki: "b4 m5 zi1",
        olur: ["Gaye parmağıyla gövdedeki pencereleri saydı. Sondan üçüncüde durdu. “Bizimkileri bir gün şuraya oturtacağım.”", "“Bunun karşısında büyüdüm.” Gaye bir uçağı gösterdi. Sonra birlikte kanadın altından çocukluğunun penceresini aradınız."] },
      { id: "maket", ad: "Maketin büyüğünü bul", dk: 25, zar: ["zihin", 5], etki: "zi3 m4", olmazEtki: "zi1 m1",
        olur: ["Önce kuyruğun açısını çizdin. Sonra kanadın ucunu. Bahçede kâğıdı havaya kaldırınca iki çizgi de yerine oturdu.", "Uçağı burnundan tanıdın. Yanındaki ziyaretçi senin baktığın yöne döndü. “Ben az önce altından geçmişim.”"],
        olmaz: ["Üçü de benziyordu. Dönüp makete bir daha baktın. Sağa sola bakarken pervaneyi atlamışsın."] },
    ],
    dedikodu: ["{ad} dün müzeden çıkınca otobüste cam kenarına oturmuş. “Kanat hizası olmasın,” demiş.", "Şaşmaz’dan geçenler {ad} için “Bunca uçak arasından bize el sallayan oydu,” dediler."],
  },
];
