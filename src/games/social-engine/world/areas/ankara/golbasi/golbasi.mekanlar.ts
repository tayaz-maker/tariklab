// Follow Haymana Yolu to the shore of Mogan. Only the cycle route points towards Eymir.
// The trail is open all year. The signs show the flowers as they look in May and June.
import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "gol.davet", tur: "dugun", ad: "Akşam Sefası’nda kır düğünü", x: 12.5, y: 9.5, yer: "gol.bahce", saat: [hm(18), hm(23)], gunler: 126,
    karsila: [
      "Çimenin bir ucuna tahta döşemişler. Damat bir ileri bir geri yürüyor, hangi tahtanın gıcırdadığını ezberliyor.",
      "Bahçe kapısında bir gelin ayakkabısı duruyor. Bir ayağında spor pabuçla gelen kız kardeşi “Tamam, buldum!” diye seslendi.",
    ],
    isler: [
      { id: "karsila", ad: "Konukları Ayça’yla karşıla", dk: 25, saat: [hm(18), hm(20)], biri: "gol.ayca", zar: ["karizma", 4], etki: "b3 i2 ka2", olmazEtki: "b1 ka1",
        olur: ["Ayça’nın listesinde üç tane dayı var. Hangisinin hangi dayı olduğunu geline uzaktan kaş göz ederek çözdün.", "“İki tarafın da akrabasıyız,” dediler. Baş masayı ortalayıp sandalyeleri yan yana çektin. Ayça deftere bir yıldız attı."],
        olmaz: ["Çiçekli gömleği masasına kadar götürdün. Geri geldi. “Bağlamayı nereye koyayım?”"] },
      { id: "oyun", ad: "Çimde Misket oyna", dk: 20, enerji: 6, acik: true, etki: "m6 be1",
        olur: ["Topuklar çime gömülüyor diye herkes ayakkabısını çıkardı. Sıra olup teker teker basınca çimenlerden su çıktı.", "Bir elinde mendil, öbüründe bir çift ruganla döndün. Sahibini bulduğunda o da senin ceketinle oynuyordu."] },
      { id: "kare", ad: "Bilgen’i de aile resmine al", dk: 15, saat: [hm(20, 15), hm(22, 30)], biri: "gol.bilgen", etki: "b4 m4 v1",
        olur: ["Sayacı kurdun. Bilgen gruba katılana kadar gelinin anneannesi bir adım öne çıktı. “Ben çekerim yavrum, sen de gel.”", "Bilgen kollarını nereye koyacağını bilemedi. Arkadan iki kişi birden koluna girdi. Tam o an bastın."] },
    ],
    dedikodu: ["Akşam Sefası’nda dün {ad} için iki taraf da “Bizimle geldi,” demiş.", "Dün kır düğününde {ad} ayakkabıları kapının oraya toplamış. En son bir çiftle bir çorap kalmış."],
  },
  {
    id: "gol.yanardoner", tur: "koru", ad: "Hacı Hasan’da sevgi çiçeği yolu", x: 15.5, y: 15.5, yer: "sevgi", saat: [hm(7), hm(19)],
    karsila: [
      "Panoda üç ayrı renk, altında bir tek ad. “Sevgi çiçeği. Mayıs ve haziranda açar. Koparmak yasaktır.”",
      "“Gelin düğmesi nerede?” Tabelada bir düğme aradın. Yanındaki resimde gördüğün sevgi çiçeğinin öteki adıymış.",
    ],
    isler: [
      { id: "yuru", ad: "İşaretli yoldan kırda yürü", dk: 35, enerji: 6, acik: true, etki: "m6 v2",
        olur: ["Kestirmeye sapmadan tarlayı dolandın. Dönüşte omzunun üstünden bakınca gölün incecik mavi bir şeridi göründü.", "Çizmenin ucunda bir parça toprak, defterinde bir göl, bir de kuş gölgesiyle döndün. Çiçeğin olduğu yere ayak basmadın."] },
      { id: "renk", ad: "Panodaki çiçeğin rengini tuttur", dk: 20, zar: ["zihin", 4], etki: "m4 zi2", olmazEtki: "m1 zi1",
        olur: ["Pembenin üstünden morla hafifçe geçtin. Kâğıdı gölgeye çekince panodaki incecik çizgiler de ortaya çıktı.", "Mayısta çekilmiş fotoğrafla defteri yan yana tuttun. Bir an panodaki kelebeği de sen çizmişsin gibi geldi."],
        olmaz: ["Kalemi kutusuna geri koydun. Ne kadar kırmızı sürsen de panodaki çiçek her seferinde biraz daha mora çaldı."] },
      { id: "sayim", ad: "Duygu’yla kuş say", dk: 20, saat: [hm(16, 30), hm(19)], acik: true, biri: "gol.duygu", etki: "m4 b3 zi1",
        olur: ["Sen yere konanları saydın, Duygu havalananları. Bir çift kanat eksik çıktı. Defteri kapatırken başınızın üstünden geçti.", "Bütün sayfayı sessizce doldurdunuz. Duygu en alta küçük bir ok çizdi. “Şu sesini duyup da göremediğimiz.”"] },
    ],
    dedikodu: ["{ad} dün Hacı Hasan tarafına bir kutu boya götürmüş. Kırmızılar kısacık kalmış.", "Kır yolunda {ad} ile yürüyenler gelin düğmesinin adını artık hiç unutmuyormuş."],
  },
  {
    id: "gol.durbunluk", tur: "manzara", ad: "Mogan Kuş Gözlem Evi", x: 7.5, y: 26.5, yer: "sazlik", saat: [hm(6), hm(19)],
    karsila: [
      "Tahta perdeye boy boy delikler açmışlar. Hangisinden baksan bir su tavuğu dönüp sana bakıyor.",
      "İçeride biri eliyle yer gösterdi. Önündeki defterde, saatin yanında küçük küçük ayak izleri çizili.",
    ],
    isler: [
      { id: "sabah", ad: "Günün ilk dalışını bekle", dk: 25, saat: [hm(6), hm(10)], etki: "m4 e2",
        olur: ["Bir baş kayboldu. Az ötede başka bir baş çıktı. Aynı kuş mu diye düşünürken ikisi birden daldı.", "Karabatak suyun altına girince dürbünü indirdin. Çıktığında o kadar yakındı ki gerek kalmadı."] },
      { id: "ses", ad: "Sazlıktaki sesi ayırt et", dk: 15, zar: ["zihin", 3], etki: "m4 zi2", olmazEtki: "zi1",
        olur: ["Kara boyunlu batağanı sesinden bildin. Yanındaki adam dürbününü uzattı. “Şimdi bir de yüzünü tanı.”", "İki sazın arasına baktın. Sakarmekenin ak alnı güneşi yakaladı. Deftere bir çentik daha."],
        olmaz: ["İnce bir ötüş duydun. Bir daha. Adam arkasına döndü. “Benim sandalye o, kusura bakma.”"] },
    ],
  },
  {
    id: "gol.kayikhane", tur: "sandal", ad: "Mogan Kayıkhanesi", x: 28.5, y: 26.5, yer: "kayik", saat: [hm(9), hm(22)],
    karsila: [
      "Yelekler askıda, sandallar kıyıya bağlı. Tahtanın bir ucuna basınca öbür ucunda uyuklayan kayıkçı gözünü açtı.",
      "Kayıkçıyla gölün kıyısında yan yana durdunuz. “Hafta sonu her gelen şu fenerin kaç metre olduğunu sorar. Sen de mi?”",
    ],
    isler: [
      { id: "mehtap", ad: "Mogan’da mehtap turuna çık", dk: 30, tl: 12, saat: [hm(20), hm(22)], acik: true, etki: "m7",
        olur: ["Kayık ayın suya düşen yolunu ikiye ayırdı. Dönüp arkana baktığında yol kendini çoktan onarmıştı.", "Kıyıdaki düğünün ışıkları küçüldü. Dönüşte ayın yanında bir de fenerin aksi var, kayık ikisinin arasından geçti."] },
      { id: "kopru", ad: "Kayıktan köprünün resmini çek", dk: 20, tl: 8, acik: true, zar: ["irade", 5], etki: "m5 ir2", olmazEtki: "m2 ir1",
        olur: ["Kayıktaki son kıpırtı da dindi. Marina Adası’na uzanan köprüyle sudaki eşi resmin ortasında uç uca değdi.", "Köprünün üstünde duran çift sana el salladı. Kayık hafifçe dönünce ikisinin tam arasına feneri denk getirdin."],
        olmaz: ["Fotoğrafa köprünün bir ucu, gömleğinin bir kolu ve bolca göl girdi. Kayıkçı bakıp “Göl güzel çıkmış,” dedi."] },
      { id: "dur", ad: "Sema Teyze’yle kıyıda dinlen", dk: 20, biri: "gol.sema", saat: [hm(10), hm(20)], etki: "b3 m4",
        olur: ["Sema Teyze iki tabureden birini ayaklarına çekti. Seni görünce ayağını indirdi. “Azıcık ısıttım, buyur.”", "Açılan kayıklara tek tek isim taktınız. En ağır gidene Sema Teyze kendi adını verdi. “Eve erken dönmesin.”"] },
    ],
  },
  {
    id: "gol.kilcik", tur: "meyhane", ad: "İki Kılçık’ın göl sofrası", x: 73.5, y: 20.5, yer: "gol.balik", saat: [hm(17), hm(0)], gunler: 126,
    karsila: [
      "İki Kılçık’ta masaları suya doğru çevirmişler. Akşamın ilk müşterisi mendiliyle camda kendine bir pencere açıyor.",
      "Garson biri sana, biri yanına iki tabak koydu. Tekim dedin. “Öbürü kılçığa,” dedi.",
    ],
    isler: [
      { id: "meze", ad: "Üç küçük tabak meze söyle", dk: 30, tl: 18, etki: "m4 t24",
        olur: ["Bir tabakta köz biber, birinde haydari, birinde fava. Ekmeğin son parçasını üçe bölmek gerekti.", "Cevizli ezmeyi öyle yavaş yedin ki garson beğenmedin sandı. Biraz daha isteyince yüzü aydınlandı."] },
      { id: "renk", ad: "Nevbahar’la sofrayı süsle", dk: 15, biri: "gol.nevbahar", saat: [hm(17), hm(20)], zar: ["zihin", 4], etki: "m5 b4 zi1", olmazEtki: "b2 m1",
        olur: ["Bir sıra pancar, bir sıra limon. Nevbahar iki tabak arasına dereotundan sazlık yaptı. Ortası Mogan.", "Masaya çıkan her tabağın kenarında bir parça gün batımı var. Nevbahar son turuncuyu senin tabağına ayırdı."],
        olmaz: ["Sen yeşillerin üstüne biraz mor koydun, Nevbahar baktı. “Bırak karışsın, salatamız da çıktı.”"] },
      { id: "dost", ad: "Yan masanın anısını dinle", dk: 25, etki: "v1 m4 so1",
        olur: ["Karşı kıyıda evlendikleri yeri gösterdiler. Biri sağ dedi, biri sol. Tepsiyi bırakan garson “İkiniz de bu masadaydınız,” dedi.", "Aynı arkadaş grubu yılda bir bu masaya gelirmiş. Gelemeyenin sandalyesine telefon koydular, sesini açtılar."] },
    ],
    dedikodu: ["İki Kılçık’ta dün {ad} göle sırtını dönmüş. Karşısında anlatacak çok şeyi olan biri varmış.", "Garsonun dediğine bakılırsa {ad} dün meyhanede son lokmayı bile üçe bölmüş."],
  },
  {
    id: "gol.kiyi", tur: "balik", ad: "İnce Misina’nın olta başı", x: 90.5, y: 20.5, yer: "gol.oltaevi", saat: [hm(6), hm(21)],
    karsila: [
      "İnce Misina’nın önünde üç tabure, iki kamış, bir de balık ekmek tezgâhı. Bekleyen kimse aç değil.",
      "Kıyıdan bir ses geldi. “Çek!” Tezgâhtaki adam da hevesle ekmeği ızgaradan aldı.",
    ],
    isler: [
      { id: "olta", ad: "Nejat Amca’yla olta bekle", dk: 35, saat: [hm(6), hm(20)], acik: true, biri: "gol.nejat", zar: ["irade", 5], etki: "m5 b3 ir2", olmazEtki: "m1 b2",
        olur: ["Şamandıra bir inip bir çıktı. Sen kıpırdamayınca Nejat Amca taburesini yaklaştırdı. “Artık seninle sabaha da çıkarım.”", "İpin ucundaki titreşimi sen fark ettin. Nejat Amca eğilip baktı. “Parmağınla mı görüyorsun sen?”"],
        olmaz: ["Ayağa kalktın. Nejat Amca elinle tuttuğun ipi gösterdi. “Dizine takıldı. Kendi kendini çekiyorsun.”"] },
      { id: "ekmek", ad: "Soğanlı balık ekmek ye", dk: 15, tl: 10, saat: [hm(11), hm(21)], etki: "t35 m3",
        olur: ["Ekmeği sıkınca limon suyu kâğıda aktı. En altta bekleyen iki halka soğanı da oraya bandın.", "Kokuyu alan kıyıya geldi. Bir lokma daha aldın, arkana baktın. Olta sırasında kimse kalmamış."] },
      { id: "misina", ad: "Tülinay’la kıyıyı temizle", dk: 20, enerji: 4, saat: [hm(17, 30), hm(20)], acik: true, biri: "gol.tulinay", etki: "b3 v3 i1",
        olur: ["Bankın ayağında ince bir parıltı gördün. Çözdüğünüz misinayı Tülinay boş makaraya sarınca makara doldu.", "Tahtaların arasından eski bir şamandıra çıktı. Tülinay ipiyle birlikte kutuya koydu. “Şimdi kuşlara takılmaz.”"] },
    ],
  },
  {
    id: "gol.sogut", tur: "bisiklet", ad: "Eymir yolu bisiklet durağı", x: 113.5, y: 9.5, yer: "gol.eymir", saat: [hm(8), hm(20)],
    karsila: [
      "Bir sırada bisikletler, öbür sırada onları bekleyenler. İki sıranın da en başında birer kırmızı kask.",
      "İlerde söğütler görünüyor. “Şu arkanda kalan su Mogan. Eymir’e daha pedal çevireceksin.”",
    ],
    isler: [
      { id: "kirala", ad: "Eymir yolunda bisiklet sür", dk: 45, tl: 8, enerji: 10, acik: true, etki: "m7 be2",
        olur: ["İlk söğüdün gölgesine girince omuzlarından sıcaklık çekildi. Dönüşte o ağacın altında su içmek için durdun.", "Arkana bir baktın, Mogan artık görünmüyor. Önündeki bisikletlinin sepetinden taşan ekmekler yol boyu sana baş salladı."] },
      { id: "zil", ad: "Kuzey’le acemilere eşlik et", dk: 25, enerji: 5, saat: [hm(8), hm(9)], acik: true, biri: "gol.kuzey", etki: "m4 b4 v1",
        olur: ["Sen arkadan yürüdün, Kuzey ileriden işaret verdi. İlk kez tek başına dönen adam bisikleti bırakıp ikinize de sarıldı.", "“Zili çalınca duralım,” dedin. İlk yüz metreyi hiç durmadan gittiniz. Sonra peş peşe üç sevinç zili çaldı."] },
      { id: "iz", ad: "Kiralıkların izini eşleştir", dk: 15, acik: true, zar: ["sokak", 5], etki: "m4 so2", olmazEtki: "m1 so1",
        olur: ["Kimin su birikintisinden geçtiğini lastik deseninden bildin. Sahibi paçasını gösterdi. “Oradan bakmak yasak!”", "Çift çizgiye aldanmadın. Biri ön tekerin izi, öbürü römorkun. Arkasına sepet takılı bisikleti getirdiler."],
        olmaz: ["Geniş lastikliyi parmağınla gösterdin. Görevli gülerek başını salladı. O izi simit arabası bırakmış."] },
    ],
    dedikodu: ["{ad} dün Eymir yolunda görülmüş. Zil çalan herkesin selamını almak kolay mı?", "Bisiklet durağında {ad} için bir kask ayırmışlar. Söğüdün dalında sallanıyor."],
  },
];
