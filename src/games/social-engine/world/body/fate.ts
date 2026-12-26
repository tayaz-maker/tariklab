// What a life can end of, and what tells of it beforehand. The table is the country's own; the words are the street's. A line here never says
// how much of anything, how it is done or where it is had, and nobody in this file goes of their own will. The rules are in sim/body/fate.ts; both
// come after the first screen (core/late.ts).

/** Of a hundred thousand who reach an age, how many do not reach the next, by single years from 18 to 99: men, women.
 *  TÜİK, Hayat Tabloları 2017–2019 (bulletin 33711, 17 September 2020). */
export const TABLO: [number[], number[]] = [
  [65, 66, 66, 69, 75, 77, 78, 76, 77, 75, 75, 74, 74, 75, 77, 80, 83, 86, 92, 98, 105, 113, 121, 132, 145, 164, 184, 204, 228, 254, 287, 318, 356, 400, 453, 510, 571, 635, 715, 794, 892, 972, 1087, 1201, 1356, 1482, 1625, 1765, 1949, 2143, 2355, 2545, 2780, 3060, 3424, 3798, 4181, 4619, 5116, 5651, 6234, 6797, 7480, 8119, 9006, 9903, 10976, 12078, 13351, 14733, 16158, 17616, 19314, 20887, 22464, 24021, 25827, 27516, 29486, 29846, 30868, 32683],
  [26, 27, 26, 24, 23, 24, 25, 25, 26, 28, 28, 30, 30, 33, 36, 40, 43, 46, 49, 53, 57, 62, 67, 73, 79, 88, 99, 111, 125, 137, 150, 161, 176, 194, 216, 241, 265, 290, 321, 355, 397, 433, 486, 538, 612, 679, 757, 832, 940, 1054, 1191, 1317, 1477, 1664, 1913, 2179, 2483, 2822, 3256, 3716, 4224, 4750, 5372, 5990, 6709, 7482, 8453, 9458, 10529, 11667, 12829, 14026, 15365, 16668, 18127, 19381, 20697, 21764, 22663, 23143, 23089, 23004],
];
/** What is written on the paper for whoever goes of an illness, by age (TÜİK, causes of death 2017, for 65–74, 75–84 and 85+; the first two are this
 *  game's own, growths being rarer in the young): the heart and the vessels, growths, the lungs. */
export const PAY: [number, number, number, number][] = [[28, 56, 22, 22], [52, 44, 43, 13], [65, 50, 34, 16], [75, 60, 20, 20], [85, 70, 10, 20]];

export type Cause =
  | "kalp" | "felc" | "kanser" | "seker" | "tansiyon" | "zaturre" | "apandisit" | "yas"
  | "bicak" | "silah" | "husumet" | "tayfa" | "tefeci" | "cezaevi" | "soz" | "polis"
  | "doz" | "karisim" | "ara" | "nobet"
  | "alkollu" | "uykusuz" | "kask" | "kemer" | "kovalamaca" | "yaya"
  | "soba" | "yangin" | "is" | "dusme" | "sicak" | "deniz" | "elektrik";
export type Family5 = "hasta" | "el" | "madde" | "yol" | "ev";
/** What can be answered: the words on the button, what comes of it, how much of the danger it takes away (0–1; at the moment itself: how much it
 *  adds to the chance), and what it does besides. */
export type Yol = [label: string, said: string, v: number, fx?: string];
export type Isaret = { text: string; ways: Yol[] };
export type Olum = {
  g: Family5;
  /** On the paper; and in a sentence. */
  ad: string;
  den: string;
  /** What tells of it. */
  isaret: Isaret[];
  /** The moment itself. */
  an: Isaret;
  /** How likely one comes through it, in the middle of life and of health. */
  sag: number;
  /** Days on a ward afterwards, and what is said on the way out. */
  gun: number;
  cik: string;
  /** The sentence after the last. */
  son: string;
  /** Why it came to this, for the page at the end. */
  neden: string;
};

const HEKIM = "hekim";
const o = (g: Family5, ad: string, den: string, sag: number, gun: number, isaret: Isaret[], an: Isaret, cik: string, son: string, neden: string): Olum => ({ g, ad, den, sag, gun, isaret, an, cik, son, neden });
const i = (text: string, ...ways: Yol[]): Isaret => ({ text, ways });

export const OLUM: Record<Cause, Olum> = {
  // ---- the body ----------------------------------------------------------------------------------------------------------------------------------
  kalp: o("hasta", "Kalp krizi", "kalp krizinden", 0.72, 6, [
    i("Üçüncü katta durdun. Göğsüne biri oturmuş gibi. Bir dakika sonra kalktı, özür dilemeden.",
      ["Köşe Han'a, Dr. Sibel'e git", "Kâğıtta zikzaklar. Doktor kâğıda senden uzun baktı. \"Bunu iyi ki bugün getirdiniz,\" dedi.", 0.72, HEKIM],
      ["Merdiveni azalt, tuzu da", "İki hafta asansör, tuzsuz çorba. Göğsündeki adam arada uğruyor.", 0.3, "m-2"],
      ["\"Gaz yapmıştır\"", "Soda içtin. Soda masumdu.", 0]),
    i("Gece sol kolun uyuştu. \"Üstüne yatmışım,\" dedin. Üstüne yatmamıştın.",
      ["Köşe Han'a, Dr. Sibel'e git", "Sırtına soğuk bir dinleme aleti, önüne bir ilaç kutusu. İkisi de zamanında.", 0.72, HEKIM],
      ["Yastığı değiştir", "Yeni yastık yumuşak. Kol aynı kol.", 0]),
  ], i("Göğsünün ortasında bir mengene. Soğuk ter, sol kol, çene. Oda dönmüyor; sen dönüyorsun.",
    ["112'yi ara, kapıyı aç, otur", "Sekiz dakika. Sekiz dakikayı saydın; siren dokuzuncuda köşeyi döndü.", 0.1],
    ["Komşunun duvarına vur", "Duvarın öbür yanından \"Geliyorum!\" dediler. Terlikle geldiler; telefon ellerinde.", 0.05],
    ["Geçmesini bekle", "Bekledin. Geçmedi; komşu gürültüye geldi.", -0.36]),
  "Kapıda Dr. Sibel. \"Bu bir uyarıydı,\" dedi. \"İkincisini böyle konuşmayız.\"", "Ambulans Selvi Yokuşu'nu çıkarken pencerede ışık yanıyordu.", "Kalbi uzun süredir haber veriyordu."),
  felc: o("hasta", "Felç", "felçten", 0.72, 14, [
    i("Bir dakika kelimeler gelmedi. Kasada \"şey\" dedin, \"şeyi\" uzattılar. Doğru çıktı; şans.",
      ["Köşe Han'a, Dr. Sibel'e git", "\"Bir dakika sürmesi iyi haber değil,\" dedi. İlacı yazdı, altını çizdi.", 0.72, HEKIM],
      ["Kimseye söyleme", "Söylemedin. Zaten kelimeler gelmiyordu.", 0]),
    i("Fincan elinden kaydı. El oradaydı, sen oradaydın; aranızda kimse yoktu.",
      ["Köşe Han'a, Dr. Sibel'e git", "Parmağını takip ettirdi, gülümsetti, kollarını kaldırttı. Sonra telefona uzandı.", 0.72, HEKIM],
      ["Yeni fincan al", "Yeni fincanın kulpu büyük. Tedbir sayılmaz.", 0]),
  ], i("Aynada yüzünün yarısı gülüyor, öbür yarısı haber almamış. Bir kolun ağır. Konuşuyorsun, kelimeler başkasının.",
    ["112'yi ara, saati söyle, uzan", "\"Ne zaman başladı?\" dediler. Saati söyledin. O saat işe yaradı.", 0.12],
    ["Eczaneye kadar yürü", "Eczacı kapıda koluna girdi; telefonu omzuyla tuttu.", -0.08],
    ["Uyu, geçer", "Uyudun. Geçmedi; sabah biri kapıyı kırdı.", -0.36]),
  "Kelimeler geri geldi, sırayla. Sol elin hâlâ biraz geç kalıyor.", "Cümlesi yarım kaldı; ne diyeceğini herkes biliyordu.", "Kelimeleri bir kere gitmiş, geri gelmişti."),
  kanser: o("hasta", "Kanser", "kanserden", 0.6, 9, [
    i("Öksürük üç haftadır gidiyor. Gitmiyor, gidiyor; işte öyle.",
      ["Köşe Han'a, tetkike git", "Film, kan, bir film daha. Doktor ışığa tuttu; ışık bir yerde durdu.", 0.55, "teshis"],
      ["Ihlamur kaynat", "Ihlamur güzeldi. Öksürük de beğendi, kaldı.", 0],
      ["İnternetten bak", "On dört sonuç, on üçü ölüm. Telefonu kapattın; öksürük kapanmadı.", 0, "m-6"]),
    i("Kemere iki delik daha. Diyet yapmıyordun.",
      ["Köşe Han'a, tetkike git", "\"Kaç kilo verdiniz?\" Söyledin. Kalemi bıraktı, eldiven taktı.", 0.55, "teshis"],
      ["Yeni pantolon al", "Bir beden küçük. Kasiyer \"maşallah\" dedi.", 0, "p-70"]),
    i("Duşta, avucunun altında, orada olmaması gereken bir sertlik.",
      ["Köşe Han'a, tetkike git", "\"Kendiniz mi buldunuz?\" dedi. \"Afferin.\" Sonra hemşireyi çağırdı.", 0.6, "teshis"],
      ["Belki hep vardı", "Hep yoktu. Elin bir daha oraya gitmedi; gitmemesi bir cevaptı.", 0, "m-4"]),
  ], i("Altı ay bitti. Kemoterapi, bulantı, bir bere, bir defter dolusu kan değeri. Sonuç kâğıdı zarfın içinde, zarf masanın ortasında.",
    ["Zarfı doktora açtır", "Dr. Sibel gözlüğünü çıkardı, taktı, gülümsedi. Üçü de aynı saniyede oldu.", 0.06],
    ["Zarfı kendin aç", "İlk satırı üç kere okudun. Üçünde de aynı şey yazıyordu; iyi bir şey.", 0.04],
    ["Zarfı çekmeceye koy, bir ay sonra bak", "Bir ay sonra açtın. İçinde bir ay önceki tarih, bir de \"acil\" yazıyordu.", -0.22]),
  "\"Temiz,\" dediler. Eve yürüyerek döndün; yokuş bile kısaydı.", "Son sabah pencereyi açtırdı; martı sesini sevmediğini söyledi, gülerek.", "Beden bir şey söylemişti, uzun uzun."),
  seker: o("hasta", "Şeker koması", "şeker komasından", 0.8, 5, [
    i("Bir sürahi su içtin, bir sürahi daha. Gözlük takmıyorsun ama yazılar buğulu.",
      ["Köşe Han'a, kan ver", "Parmaktan bir damla. Alet üç haneli bir şey söyledi, hemşire kaşını kaldırdı.", 0.9, HEKIM],
      ["Tatlıyı bırak", "Baklavayı bıraktın. Baklava seni bırakmadı; vitrinden el sallıyor.", 0.35, "m-3"],
      ["Su iyidir", "Üçüncü sürahi. Su iyidir; bu kadarı değil.", 0]),
  ], i("Odanın kenarları kayıyor. Ağzın kuru, dilin kalın. Biri adını soruyor; doğru cevabı bulamıyorsun.",
    ["112'yi ara, \"şekerim var\" de", "\"Şekerim var,\" dedin, iki kelime. Gerisini serum söyledi.", 0.1],
    ["Biraz uzan", "Uzandın. Uyku değildi o.", -0.34]),
  "Çantana küçük bir ölçüm aleti koydular. \"Bununla konuş,\" dedi hemşire.", "Dolapta son kullanma tarihi geçmiş bir kutu ilaç duruyordu.", "Şekerine yıllarca bakmadı."),
  tansiyon: o("hasta", "Beyin kanaması", "beyin kanamasından", 0.64, 12, [
    i("Ensende bir davul. Burnun kanadı, gömleğe; gömlek yeniydi.",
      ["Köşe Han'a, tansiyona baktır", "Alet kolunu sıktı, sıktı, bir sayı söyledi. Doktor aleti değiştirdi; sayı değişmedi.", 0.9, HEKIM],
      ["Sarımsak ye, limon iç", "Eskilerin reçetesi. Eskiler de tansiyondan gitti.", 0.2],
      ["Gömleği soğuk suya bas", "Leke çıktı. Davul çalıyor.", 0]),
  ], i("Başının içinde bir şimşek çaktı. Hayatının en büyük ağrısı; ışık canını yakıyor, ses canını yakıyor.",
    ["112'yi ara, karanlıkta otur", "Kapıyı aralık bıraktın. Aralıktan önce ses girdi, sonra sedye.", 0.12],
    ["Ağrı kesici bul", "Kutuyu açamadın. Kutu bir çocuk kilidiydi; iyi ki.", -0.22]),
  "Saçının bir yanını kazımışlar. \"Yenisi gelir,\" dedi berber Cemil. Saç için dedi.", "Gömleği hâlâ çamaşır ipindeydi.", "Tansiyonuna yıllarca bakmadı."),
  zaturre: o("hasta", "Zatürre", "zatürreden", 0.8, 7, [
    i("Grip geçti sandın. Ateş otuz dokuz; nefes alınca sırtının altına bir iğne batıyor.",
      ["Doktora git, film çektir", "\"Zatürre başlamış,\" dedi. Başlamış; bitmemiş. İlacı bugün aldın.", 0.92, "p-60 e-10"],
      ["Ihlamur, limon, iki battaniye", "Üç gün terledin. İğne biraz kısaldı, orada duruyor.", 0.35, "e-10"],
      ["İşine bak", "İşine baktın. İşin de sana baktı; bembeyazdın.", -0.3]),
  ], i("Nefes yarım geliyor. İki kelime, bir nefes. Dudaklarının rengi aynada başkasının.",
    ["112'yi ara, dik otur", "\"Yat\" demediler, \"dik otur\" dediler. Oturdun. Maske ferahtı.", 0.1],
    ["Bir battaniye daha", "Battaniye sıcaktı. Nefes başka şey.", -0.32]),
  "Ciğerin temiz. \"Kışa kadar,\" dedi doktor; sonra güldü, sonra gülmedi.", "Başucunda yarım bir ihlamur vardı, soğumuş.", "Bir gribi yatmadan geçirmeye çalıştı."),
  apandisit: o("hasta", "Geç kalınan ameliyat", "geç kalınan bir ameliyattan", 0.78, 8, [
    i("Göbeğinin etrafında dolaşan ağrı sağ alta yerleşti. Yerinden memnun görünüyor.",
      ["Acile git", "Aynı gece aldılar; ameliyat kırk dakika. \"İki gün daha dursaydınız,\" dedi cerrah. Gerisini söylemedi.", 1, "y3 m-3"],
      ["Sabaha bak", "Sabah oldu. Ağrı da uyandı, senden önce.", 0.15],
      ["\"Dünkü balıktandır\"", "Balık masumdu. Kaptan Sami yemin etti.", 0]),
  ], i("Ağrı bir anda kesildi. İki dakika sevindin. Sonra bütün karnın tahta gibi oldu; titriyorsun.",
    ["112'yi ara", "Sedyede ters döndün, düz döndüler. Ameliyathane ışığı altı tane; saydın, beşte uyudun.", 0.12],
    ["Taksiyle acile", "Taksici dikiz aynasından baktı, kornaya bastı, hiç kaldırmadı.", 0.06],
    ["Kesildiyse geçmiştir", "Geçmemişti. Gece yarısı Şükran Hanım sesine geldi.", -0.36]),
  "Karnında uzun bir dikiş. \"Kısa da olabilirdi,\" dedi cerrah.", "Ağrıyı üç gün \"geçer\" diye taşıdı.", "Üç günlük bir ağrıyı sabaha bıraktı."),
  yas: o("hasta", "Yaşlılık", "yaşlılıktan", 0, 0, [], i(""), "", "", "Yılları bitti."),

  // ---- by somebody's hand --------------------------------------------------------------------------------------------------------------------------
  bicak: o("el", "Bıçaklanma", "bıçaklanarak", 0.89, 9, [], i("Kaldırım soğuk. Elin karnında, elin ıslak. Adımlar uzaklaşıyor.",
    ["112'yi ara, elini çekme", "\"Elinizi çekmeyin,\" dedi telefondaki ses, dört kere. Dördünde de çekmedin.", 0.12],
    ["Bağır; bir pencere açılır", "Üç pencere açıldı. Üçüncüsü aşağı indi, havluyla.", 0.05],
    ["Kalk, eve yürü", "On adım yürüdün. On birincide seni bulan bekçiydi.", -0.34]),
  "Dikişler on dört tane. Sayan sensin; yatmaktan yapacak iş kalmıyor.", "Kaldırım soğuktu. Sonra o da kalmadı.", "Bıçağın olduğu yerde kaldı."),
  silah: o("el", "Kurşunlanma", "kurşunla vurularak", 0.76, 16, [], i("Bir ses duydun, havai fişek sandın. Sonra ayaklarının altından yer çekildi.",
    ["112'yi ara, iki elinle bastır", "Ekran kaygandı; numarayı üçüncüde bastın. Üç rakam, hepsi kolay.", 0.14],
    ["Geçen arabayı durdur", "Koltuğu mahvettin. Adam bir hafta sonra çiçek getirdi; koltuğu sormadı.", 0.08],
    ["Kimseye haber verme, tanıdık var", "Tanıdık, veterinerliğe yarım kalmış biriydi. Elinden geleni yaptı; eli de yarımdı.", -0.26]),
  "Bir parçasını içeride bırakmışlar. \"Yerinde rahat,\" dedi cerrah. \"Siz de olun.\"", "Balkonlardan bakanlar, sonra içeri girip ışığı kapattı.", "Silahların konuştuğu bir yerde durdu."),
  husumet: o("el", "Husumet", "bir husumette", 0.82, 11, [
    i("Gizli numara. Önce nefes, sonra bir cümle: \"Adresini biliyoruz.\" Postacı da biliyor, ama o nefes almıyor.",
      ["Araya bir büyük koy", "Çınarın altında üç çay. İki özür, bir tokalaşma. Çaylar soğudu; öbürü de.", 0.86, "p-120 i-2 b"],
      ["Karakola bildir", "Tutanak tutuldu, tutanak dosyaya kondu. O gece sokağın başında bir ekip bekledi.", 0.6, "i-3"],
      ["Bir hafta mahalleden uzaklaş", "Bir haftada kızgınlık yorulur. Döndüğünde kimse beklemiyordu.", 0.7, "u7"],
      ["\"Buyursunlar gelsinler\"", "Telefonu kapattın. Kapıyı iki kere kilitledin; ikincisi cevaptı.", 0]),
    i("Kapının koluna siyah bir ip bağlanmış. \"Rüzgârdır,\" dedi komşu. Rüzgâr fiyonk atmaz.",
      ["Araya bir büyük koy", "Kimin yaptığını herkes biliyordu, kimse söylemedi; ip ertesi gün yoktu.", 0.86, "p-120 i-2 b"],
      ["Karakola bildir", "İpi poşete koydular. Poşete bir numara verdiler. Numara işe yaradı.", 0.6, "i-3"],
      ["İpi çöz, çöpe at", "Çözdün. Düğüm sağlamdı; bağlayan da öyle.", 0]),
  ], i("Sokağın lambası sönük. Dün yanıyordu. Arkanda iki çift ayak, önünde bir.",
    ["Işığa koş", "Meydan yüz adımdı. Sekseninci adımda simitçi seslendi; ayaklar durdu.", 0.13],
    ["Dur, konuş", "\"Bu iş burada bitsin,\" dedin. Uzun bir sessizlik. Biri tükürdü, üçü gitti.", 0.04],
    ["Üstlerine yürü", "Üç kişiydiler. Üç, birden büyük; matematik değişmedi.", -0.24]),
  "Kaburgan iki, dişin bir eksik. Davan var, ya da susman. İkisi de ağrıyor.", "Kimse bir şey görmemişti. On iki pencere, kimse.", "Birileri ona kızgındı; kızgınlıkları soğumadı."),
  tayfa: o("el", "Hesaplaşma", "bir hesaplaşmada", 0.82, 13, [
    i("Çarşıda biri omuz attı, geçti. Cebinde bir kâğıt: \"Cumaya kadar.\" Neyin cumaya kadar olduğu yazmıyor.",
      ["Haber yolla: konuşalım", "Kıraathanenin arka masası. Konuşan iki kişi, dinleyen dokuz. Cuma, sıradan bir cuma oldu.", 0.85, "p-200 r"],
      ["Bir hafta ortalıkta görünme", "Köşe bir hafta sensiz döndü. Sen de köşesiz.", 0.7, "u7"],
      ["Kâğıdı yırt", "Yırttın. Cuma yırtılmıyor.", 0]),
  ], i("Köşede bir araba yavaşladı. Camı açık. Aralık ayında camı açık arabayı kimse sevmez.",
    ["Yere yat, duvara", "Duvar senden önce yedi. Sıva hâlâ dökülüyor.", 0.13],
    ["Dükkâna dal", "Vitrin gitti. Sahibi \"camın canı cehenneme\" dedi, seni tezgâhın altına çekti.", 0.08],
    ["Elini beline at", "Eline davranan ilk sen oldun; son olmadın.", -0.22]),
  "Hastane kapısında iki kişi bekliyor. Biri polis; öbürünü sen tanıyorsun.", "Köşe ertesi gün başkasınındı.", "Başkasının köşesinde ışık yaktı."),
  tefeci: o("el", "Tefeci borcu", "ödenmemiş bir borç yüzünden", 0.8, 10, [
    i("Sabri'nin arabası kapının önünde. Farları kapalı, motoru açık. Bu sefer kendi gelmemiş.",
      ["Ne varsa ver, gerisini söze bağla", "Saydılar, bir daha saydılar. Motor sustu; sokağın sesi geri geldi.", 0.85, "s"],
      ["Karakola bildir", "\"Faiz\" kelimesini memur yavaş yazdı. Araba o gece kayboldu; Sabri kaybolmadı.", 0.6, "i-2"],
      ["Arka kapıdan çık", "Arka kapıda da araba var. Küçük; ama araba.", 0]),
  ], i("İki kişi koluna girdi, dost gibi. Yürüyorsunuz. Köprünün altına doğru yürüyorsunuz.",
    ["\"Yarın öğlen, hepsi\"", "\"Yarın öğlen,\" dediler. Bir parmağını rehin aldılar; kırık, ama yerinde.", 0.1],
    ["Kolunu kurtar, koş", "Ceketin onlarda kaldı. Ceket sana olmuştu, onlara olmadı.", 0.05],
    ["\"Vermiyorum\"", "Verdin. Başka bir şey verdin.", -0.26]),
  "Alçının üstüne kimse imza atmadı. Borç duruyor, biraz daha yavaş yürüyerek ödeyeceksin.", "Defterde adının üstü çizildi; borcun değil.", "Ödeyemeyeceği yerden borç aldı."),
  cezaevi: o("el", "Cezaevinde kavga", "cezaevindeki bir kavgada", 0.74, 9, [
    i("Avluda biri seni sayıyor. Volta atanlar önünden geçerken yavaşlıyor; bir şeyi hizaya getiriyorlar.",
      ["Dayı Ziya'ya söyle", "Dayı tespihini durdurdu. Ertesi gün o adam başka koğuştaydı; kimse taşındığını görmedi.", 0.86],
      ["Görevliye söyle, koğuş değiştir", "Yatağını topladın. Yeni koğuşta kimse sormadı; sormamak da bir soruydu.", 0.8, "m-4"],
      ["Sırtını duvara ver", "Duvar iyi bir arkadaş. Ama avlunun dört duvarı var, bir sırtın.", 0.15]),
  ], i("Tuvalet sırası. Kapı kapandı, musluk açıldı. Üç kişi; birinin eli cebinde.",
    ["Bağır, kapıya vur", "Demir kapı iyi ses veriyor. Anahtar sesi geldi; üçü de ellerini yıkıyordu.", 0.12],
    ["Musluğu kapat, konuş", "Su susunca söz duyuldu. Mesele sen değilmişsin; olmaman kolay oldu.", 0.06],
    ["İlk sen vur", "İlki iyiydi. İkincisi onlarındı, üçüncüsü de.", -0.2]),
  "Revirde yedi gün. Dayı Ziya çay yolladı; bardağın altında bir özür vardı.", "Avlunun duvarında adı bir süre daha durdu.", "İçeride kendine düşman buldu."),
  soz: o("el", "Tutulmayan söz", "tutmadığı bir söz yüzünden", 0.76, 9, [
    i("\"Söz ağızdan çıkar,\" demişti. Bu sabah o cümle kapının altından girdi, el yazısıyla.",
      ["Git, yüzüne söyle, tamamla", "Yüzüne söylemek zor oldu, eksiği kapatmak daha zor. Elini sıktı; elin hâlâ yerinde.", 0.88, "p-160 i1"],
      ["Bir tanıdık araya girsin", "Tanıdık üç kahve içti, bir söz verdi. Bu sefer tutulan cinsten.", 0.7, "p-40"],
      ["Kâğıdı buruştur", "Buruşturdun. Yazı içinden okunuyor.", 0]),
  ], i("Kapı çalındı. Üç kısa vuruş; senin adamlarının vuruşu. Gelen senin adamın, elindeki değil.",
    ["Kapıyı aralama, komşuya seslen", "Merdivende ışıklar yandı, katlar teker teker. Işıkta kimse iş görmez.", 0.12],
    ["Aç, konuş", "\"Haklısın,\" dedin. Bunu duymaya gelmişti; başka bir şey için gelmemeye çalıştı.", 0.06],
    ["Pencereden atla", "Birinci kattı. Ayağın kırıldı, gerisi durdu.", -0.12]),
  "Dikişler arasında düşündün: söz de dikiş gibi, açılınca acıyor.", "Cebinde yarım bırakılmış bir liste vardı.", "Söz verdi, arkasında durmadı."),
  polis: o("el", "Polisle çatışma", "polisle çatışmada", 0.55, 18, [
    i("\"Silahını yere bırak!\" Bunu ilk söyleyişleri. Üçüncüsü olmayacak bir ses.",
      ["Yavaşça yere bırak, ellerini kaldır", "Asfalt soğuktu, silah ağırdı; ikisi de yerinde kaldı. Kelepçe sıktı. Nefes alıyorsun.", 1, "t"],
      ["Silahla koş", "Koştun. Arkanda ikinci cümle.", 0]),
  ], i("Işıklar mavi, kırmızı, mavi. Elin belinde; bütün sokağın gözü o elde.",
    ["Bırak, diz çök", "Metal asfalta değdi. Sokak nefes verdi; sen de.", 0.3, "t"],
    ["Karanlığa at kendini", "Karanlık dar geldi. Omzundan sıyırdı; omuz iyileşir.", -0.02, "t"],
    ["Çek", "Çektin. Onlar da.", -0.3, "t"]),
  "Yatağın ucunda kelepçe, kapıda memur. Hemşire serumu değiştirirken ikisine de bakmadı.", "Sokak iki gün kapalı kaldı.", "Silahını yere bırakmadı."),

  // ---- what is taken ---------------------------------------------------------------------------------------------------------------------------------
  doz: o("madde", "Aşırı doz", "aşırı dozdan", 0.9, 3, [], i("Dudakların uyuştu. Nefes almayı hatırlaman gerekiyor; unutuyorsun.",
    ["112'yi ara, ne olduğunu saklama", "\"Ne aldınız?\" dediler. Söyledin. O cümle, serumdan önce işe yaradı.", 0.1],
    ["Kapıyı aç, komşuya seslen", "Komşu geldi, yan çevirdi, adını söyletti. On bir kere söyledin.", 0.04],
    ["Yüzüne su çarp, yürü", "Üç adım. Üçüncüsü banyonun zemini.", -0.34]),
  "Hemşire bileğini bıraktı. \"Biz polis değiliz,\" dedi. \"Bir dahaki sefere daha erken arayın.\"", "Musluk açık kalmıştı.", "Bedenin saydığını o saymadı."),
  karisim: o("madde", "Karışım", "karıştırdıklarından", 0.82, 4, [], i("Birini tanıyordun, ötekini de. İkisi tanışınca seni unuttular. Göz kapakların iniyor.",
    ["112'yi ara, ikisini de söyle", "İkisini de söyledin. Telefondaki ses bir an durdu, sonra hızlandı.", 0.12],
    ["Kapıyı aç, komşuya seslen", "Komşu geldi, uyutmadı. Fıkra anlattı; kötüydü, uyanık tuttu.", 0.04],
    ["Biraz uyu", "Uyudun. Uyku da karışımdanmış.", -0.38]),
  "\"İkisi ayrı ayrı da kötü,\" dedi doktor, \"birlikte hesap tutmuyor.\"", "Masada iki şey yan yana duruyordu.", "İkisini aynı geceye koydu."),
  ara: o("madde", "Ara verip dönmek", "ara verip döndüğü maddeden", 0.79, 4, [], i("Eskisi kadar aldın. Beden eskisi değil; aradaki haftaları sen saymadın, o saydı. Nefes seyrek.",
    ["112'yi ara, ne olduğunu saklama", "\"Ara vermiştim,\" dedin. Ses, \"Anladım,\" dedi. Gerçekten anlamıştı.", 0.12],
    ["Kapıyı aç, komşuya seslen", "Kapı açıktı, ses kısıktı. İkisi yetti; ucu ucuna.", 0.05],
    ["Geçer", "Geçmek üzere olan sendin.", -0.4]),
  "Dr. Sibel oturdu, dosyayı açmadı. \"Kaymak bitmek değil,\" dedi. \"Ama bunu yalnız yapmayın.\"", "Takvimde temiz geçen günler işaretliydi.", "Bıraktığı yere, bıraktığı ölçüyle döndü."),
  nobet: o("madde", "Yoksunluk nöbeti", "birden bırakmanın getirdiği nöbetten", 0.84, 8, [
    i("Üç gündür tek damla yok. Ellerin titriyor, çarşaf ıslak; duvardaki leke kıpırdadı, sonra selam verdi.",
      ["Köşe Han'a git: bunu doktorla bırak", "\"Bu, birden kesilmez,\" dedi Dr. Sibel. \"Kahramanlık değil, kimya.\" Bir hafta yatış, azala azala.", 1, "y7 h"],
      ["Bir tanıdığı çağır, yalnız kalma", "Geldi, oturdu, gitmedi. Leke ikinize birden selam verdi; o görmedi.", 0.45],
      ["Dişini sık", "Sıktın. Diş dayanıklı; gerisi o kadar değil.", 0]),
  ], i("Çenen kilitlendi. Tavan gidip geliyor. Bir ara gidiyor, gelmiyor.",
    ["112'yi ara, kapıyı aç", "Kapıyı açık buldular. Seni yerde; yan yatmış. Biri \"iyi düşmüş\" dedi.", 0.1],
    ["Yere uzan, bekle", "Bekledin. İkincisi geldi, sonra bir komşu.", -0.2]),
  "\"Bırakmak doğru,\" dedi doktor. \"Yalnız bırakmak yanlış.\"", "Mutfakta boş şişeler dizilmişti, bir törende gibi.", "Tek başına, birden bıraktı."),

  // ---- on the road -----------------------------------------------------------------------------------------------------------------------------------
  alkollu: o("yol", "Alkollü sürüş", "alkollü kullandığı aracın kazasında", 0.78, 12, [
    i("Anahtar elinde, içki içinde. Araç iki tane görünüyor; ikisi de senin.",
      ["Anahtarı bırak, yürü", "Yürüdün. Sokak iki taneydi, sen doğru olanda yürüdün.", 1],
      ["Taksi çağır", "Taksici \"Aferin,\" dedi, taksimetreyi açtı. Aferin ücrete dahil değildi.", 1, "p-18"],
      ["\"İki sokak canım\"", "Kontağı ikinci denemede buldun. İkinci sokak, birinciden uzun.", 0]),
  ], i("Direksiyon sende, yol başkasında. Direk büyüdü, büyüdü, durdu.",
    ["112'yi ara, kıpırdama", "\"Boynunuzu oynatmayın,\" dediler. Oynatmadın; canın sıkıldı, boynun kurtuldu.", 0.1],
    ["Geçenlere el salla", "İlk araba geçti, ikincisi durdu. İlkinin plakası aklında; niye bilmiyorsun.", 0.03],
    ["Çık, kaçmaya bak", "Kapı açıldı, bacak açılmadı.", -0.24, "t"]),
  "Üfledin; alet şaşırdı, savcı şaşırmadı. Koltuk değneği bir ay.", "Radyo çalmaya devam ediyordu.", "İçip direksiyona geçti."),
  uykusuz: o("yol", "Uykusuz sürüş", "direksiyonda uyuyakaldığı kazada", 0.8, 11, [
    i("Yeşil yandı, fark etmedin. Arkadan korna. İyi ki korna var.",
      ["Kenara çek, yirmi dakika uyu", "Yirmi dakika. Camda bir martı, izin istemeden seyretti.", 1, "e14"],
      ["Camı aç, müziği aç", "Rüzgâr ve bir türkü. İkisi de seni üç sokak uyanık tuttu.", 0.25],
      ["Az kaldı", "Az kalmıştı. Uykuya da.", 0]),
  ], i("Gözün bir saniye kapandı. Saniye uzundu; içine bir bariyer sığdı.",
    ["112'yi ara, kıpırdama", "Kıpırdamadın. Uykun da geldi; telefondaki ses uyutmadı.", 0.1],
    ["Kapıyı zorla, çık", "Çıktın, oturdun kaldırıma. Oturman gerekiyormuş.", -0.06]),
  "Doktor \"Kaç saat uyumuştunuz?\" dedi. Parmakla gösterdin.", "Yolun kenarında fren izi yoktu.", "Uykusuz yola çıktı."),
  kask: o("yol", "Kasksız kaza", "kasksız bindiği motorun kazasında", 0.88, 12, [
    i("Kask evde, vestiyerin üstünde. Manzarası senden iyi.",
      ["Dön, al", "Döndün, aldın. Saçın bozuldu; saç uzar.", 1, "k"],
      ["\"Sıcak, takılmaz\"", "Rüzgâr güzel. Rüzgârın bir garantisi yok.", 0]),
  ], i("Kum. Ön teker başka yere gitti, sen başka yere. Asfalt senden sert; bunu kitapta okumuştun.",
    ["Kıpırdama, 112", "Biri başını tuttu, biri trafiği. Tanımadığın iki kişi; bir daha da görmedin.", 0.1],
    ["Kalk, motora bak", "Motora baktın. Motor sana baktı; ikinizin de şasesi eğri.", -0.2]),
  "Dizinde bir harita. Doktor kaskı sordu; cevabını filmde gördü.", "Kask vestiyerin üstünde duruyordu, tertemiz.", "Kask evdeydi."),
  kemer: o("yol", "Kemersiz kaza", "kemersiz bindiği aracın kazasında", 0.9, 9, [
    i("Araç bip ediyor. Kemeri arkandan taktın, sustu. Akıllı araç, akıllı sen.",
      ["Doğru tak", "Taktın. Göğsünden geçen o şerit, kimsenin sana sarılmadığı kadar sıkı.", 1, "c"],
      ["Bip istemiyorum", "Bip yok. Fizik var.", 0]),
  ], i("Fren, cam, gök, asfalt. Bu sırayla.",
    ["Kıpırdama, 112", "Cam kırığı saçında, telefon paspasta. Sesli aramayı ilk kez o gün kullandın.", 0.1],
    ["Araçtan çık", "Çıktın. Ön camdan çıkmıştın zaten; bu ikinci çıkıştı.", -0.16]),
  "Göğsünde kemer izi yok. Olsaydı daha iyiydi.", "Kemer koltuğun arkasında tokalıydı.", "Kemeri arkadan tokaladı."),
  kovalamaca: o("yol", "Kovalamacada kaza", "kovalamacadaki kazada", 0.76, 13, [], i("Siren arkada, viraj önde. İkisi aynı anda geldi.",
    ["Ellerini direksiyonda tut, bağır", "\"Yaralıyım!\" Koşanlar silahını değil, çantasını açtı.", 0.12, "t"],
    ["Kapıyı aç, kaç", "Kapı açıldı. Kaçmak için iki bacak lazım; biri itiraz etti.", -0.22, "t"]),
  "Refakatçin üniformalı. Çorbayı uzattı, kelepçeyi gevşetmedi.", "Siren en son sustu.", "Durması gereken yerde hızlandı."),
  yaya: o("yol", "Yaya kazası", "karşıya geçerken", 0.84, 9, [
    i("Kornayı son anda duydun. Şoför camdan baktı, sen ona baktın. Bir şey demediniz; haklıydı.",
      ["Telefonu cebine koy, ışığı bekle", "Kırmızıda durdun. Yanında biri daha durdu; durmak bulaşıcı.", 1],
      ["\"O da yavaş gitsin\"", "Haklısın. Haklı olmak fren tutmuyor.", 0]),
  ], i("Işık sana yeşildi. Haklıydın; far bunu bilmiyordu.",
    ["112'yi arat, kıpırdama", "\"Arıyorum!\" dedi dört kişi. Dördü de aradı; operatör dördünü de tanıdı.", 0.1],
    ["Ayağa kalk", "Kalktın, düştün. İkincisini kaldırım kendi yaptı.", -0.18]),
  "Ayakkabının tekini bulmuşlar, öbür kaldırımda. Bağcığı çözülmemiş.", "Yeşil yanmaya devam etti, kimse geçmedi.", "Yolun ortasında aklı başka yerdeydi."),

  // ---- at home and at work ------------------------------------------------------------------------------------------------------------------------------
  soba: o("ev", "Soba zehirlenmesi", "soba zehirlenmesinden", 0.74, 3, [
    i("Başın çatlayarak uyandın, camlar buğulu. Pencereyi açınca geçti. Gece lodos vardı.",
      ["Bacacı çağır", "Bacadan bir kuş yuvası, iki kova kurum çıktı. Kuş gelmedi, kurum geldi.", 1, "p-60 g"],
      ["Nalburdan gaz alarmı al", "Kırmızı bir lamba, küçük bir kutu. Hiç ötmesin diye alınan tek müzik aleti.", 0.95, "p-85 a"],
      ["Sobayı erken söndür", "Üşüdün. Başın ağrımadı.", 0.5, "m-2"],
      ["\"Nezle başlangıcı\"", "Limon sıktın. Baca limon bilmez.", 0]),
  ], i("Uyandın ama kolların uyanmadı. Oda ılık, tatlı bir uyku. Lamba iki tane, ikisi de uzak.",
    ["Yere in, kapıya sürün", "Eşikten sokağın havası girdi. Soğuktu; hayatında içtiğin en iyi şeydi.", 0.14],
    ["Pencereye uzan, aç", "Kol, mandal, kol, mandal. Dördüncüde açıldı.", 0.08],
    ["Beş dakika daha", "Beş dakika. Şükran Hanım'ın kira günüydü; iyi ki kapıyı çaldı.", -0.44]),
  "Maske iki gün yüzünde. \"Lodosta soba yakılmaz,\" dedi itfaiyeci, senden küçüktü.", "Soba sabaha kadar yanmıştı.", "Bacaya bakılmadı, lodos çıktı."),
  yangin: o("ev", "Yangın", "evinde çıkan yangında", 0.82, 6, [
    i("Yastıkta kahverengi bir yanık, sigara kadar. Gece onunla uyumuşsun; o senden önce sönmüş.",
      ["Yatakta sigara bitti", "Kül tablasını balkona koydun. Uzak; soğuk; iyi.", 1],
      ["Duman alarmı tak", "Tavanda beyaz bir yuvarlak. İlk gece kızarmış ekmeğe öttü.", 0.9, "p-85 d"],
      ["Yastığı ters çevir", "Öbür yüzü temiz. Öbür gece de var.", 0]),
  ], i("Gözünü açtın, tavan yok. Yerine siyah bir yorgan var; alçalıyor.",
    ["Eğil, kapıya, bağırarak", "\"Yangın!\" dedin, merdiven uyandı. Herkes pijamayla indi; kimse kimsenin pijamasına bakmadı.", 0.14],
    ["Pencereye çık, 112", "Aşağıda bir battaniye gerdiler. İşe yaramayacaktı; itfaiye yetişti.", 0.05],
    ["Önce albüm, cüzdan, telefon", "Albümü buldun. Kapıyı bulmak daha uzun sürdü.", -0.28]),
  "Ev is kokuyor, sen de. İkisi de yıkanınca geçiyor; biri daha yavaş.", "Merdivenden inenler onu saydı; bir eksik çıktı.", "Ateşi söndürmeden uyudu."),
  is: o("ev", "İş kazası", "iş kazasında", 0.82, 12, [
    i("İstif sallanıyor. Şef \"Bir şey olmaz,\" dedi; on yıldır bir şey olmayan adamların sesiyle.",
      ["\"Böyle girmem\" de", "Şef baktı, istife baktı, sana baktı. İstifi indirttiler. Bir saat gitti, kimse gitmedi.", 1, "n-3"],
      ["Baret ve yelek iste", "Baret bir numara büyük. Büyük, yoktan iyidir.", 0.8, "n-1"],
      ["Bir şey olmaz", "O gün bir şey olmadı. Bir gün daha olmayan günlere eklendi.", 0]),
  ], i("Önce bir gıcırtı, sonra bir gölge. Gölge senin değildi.",
    ["Olduğun yerde kal, 112", "\"Kaldırmayın!\" diye bağırdı biri. Kaldırmadılar. Doğrusu buymuş.", 0.1],
    ["Kendin çıkmaya çalış", "Çıktın. Çıkmaman gerekiyormuş; doktor filmi iki kere gösterdi.", -0.14],
    ["\"Bir şeyim yok\" de", "Bir şeyin vardı.", -0.24]),
  "Tutanakta \"dikkatsizlik\" yazıyor. Kimin dikkatsizliği olduğu yazmıyor.", "Vardiya bir saat durdu, sonra devam etti.", "Bir şey olmaz denilen yerde bir şey oldu."),
  dusme: o("ev", "Düşme", "evde düşerek", 0.78, 14, [
    i("Banyoda ayağın kaydı, havluluğa tutundun. Havluluk tutunmak için yapılmamış; artık ikiniz de biliyorsunuz.",
      ["Tutunma kolu taktır", "Usta iki delik açtı, kola asıldı, \"Bu beni taşır,\" dedi. Doksan kiloydu.", 1, "p-70 l"],
      ["Kilimi kaldır, paspas koy", "Kilim balkona taşındı. Küstü; kuruyor.", 0.6],
      ["\"Dikkat ederim\"", "Üç gün dikkat ettin. Banyo dört gündür aynı.", 0]),
  ], i("Yerdesin. Kalçan başka bir şey söylüyor. Telefon masada, masa üç metre ötede.",
    ["Sürün, telefona ulaş", "Üç metre, yirmi dakika. Parmağın üç rakamı ezbere biliyormuş.", 0.06],
    ["Duvara vur, seslen", "Yan daireden cevap geldi: önce \"Sessiz olun!\", sonra \"Geliyorum!\"", 0.04],
    ["Biraz dinlen, kalkarsın", "Dinlendin. Zemin dinlenmek için yapılmamış.", -0.26]),
  "İki çivi, bir yürüteç. Yürüteç gıcırdıyor; kediler sesi öğrendi.", "Terliğinin teki banyonun kapısındaydı.", "Bir kere tutunmuştu; ikincisinde tutunacak bir şey yoktu."),
  sicak: o("ev", "Sıcak çarpması", "sıcak çarpmasından", 0.9, 3, [
    i("Gölgede otuz sekiz. Gölge yok. Ağzın kurudu, terin durdu; durmasını iyi sandın.",
      ["Gölgeye çekil, su iç, paydos", "Çınarın altında bir sürahi su. Patron homurdandı, sonra o da oturdu.", 1, "m1"],
      ["Şapkayı ıslat, devam", "Şapka on dakika serindi. Güneş daha uzun.", 0.5, "e-8"],
      ["Az kaldı", "Az kalmıştı. İş de, sen de.", 0]),
  ], i("Meydan eğildi. Biri \"İyi misin?\" diyor. Ses uzakta, sen daha uzakta.",
    ["\"Değilim\" de, otur", "Otur oturmaz üç kişi su döktü, biri yelpaze yaptı: muhtarlık ilanıydı.", 0.1],
    ["\"İyiyim\" de", "İyi değildin. Dizlerin söyledi.", -0.16]),
  "Serumun buz gibiydi. \"Öğlen dışarıda çalışılmaz,\" dedi hemşire; dışarısı pencereden baktı.", "Şapkası tezgâhın üstünde kaldı.", "Güneşin altında durdu, durması gereken yerde değil."),
  deniz: o("ev", "Boğulma", "denizde boğularak", 0.74, 4, [
    i("Dalga rıhtımı dövüyor. Kaptan Sami başını iki yana salladı; balıkları da öyle.",
      ["Kıyıda kal", "Ayaklarını soktun. Deniz ayaklarını sevdi, gerisini istemedin.", 1],
      ["Boyunu geçme", "Suyun belinde, gözün kıyıda. Beş dakika; yetti.", 0.8, "m2 e-6"],
      ["Atla", "Soğuk, tuzlu, güzel. Dalga seni tanımıyor.", 0, "m5 e-14"]),
  ], i("Kıyı uzaklaşıyor. Sen yüzüyorsun; kıyı daha iyi yüzüyor.",
    ["Sırtüstü dön, kıyı boyunca git", "Akıntıyla kavga etmedin. İki yüz metre ötede seni kendi bıraktı.", 0.14],
    ["El salla, bağır", "Yusuf Reis kürekleri suya vurdu. \"Bağırma,\" dedi, \"nefesini tut.\" Tuttun.", 0.08],
    ["Bütün gücünle kıyıya", "Akıntı senden güçlü. Yusuf Reis'in kancası gömleğinden yakaladı.", -0.24]),
  "Ciğerinden yarım bardak Marmara çıkardılar. \"Tuzlu,\" dedi hemşire. Bakmıştı.", "Rıhtımda havlusu, katlanmış, onu bekliyordu.", "Denizin sözünü dinlemedi."),
  elektrik: o("ev", "Elektrik çarpması", "evinde elektrik çarpmasından", 0.84, 4, [
    i("Kolunda iki küçük yanık: biri girdiği yer, biri çıktığı. Kalbin arada bir adım atlıyor, merdivende gibi.",
      ["Köşe Han'a git, kalbini dinlet", "Makine kâğıda dağlar çizdi; dağlar eşitmiş. \"Şanslısınız,\" dedi doktor. \"İkinci kere demem.\"", 1, HEKIM],
      ["Kaçak akım rölesi taktır", "Panoda küçük beyaz bir kutu. Aldığın en sessiz eşya; konuşacağı gün işe yarayacak.", 0.9, "p-95"],
      ["Saçım düzeldi hiç değilse", "Düzelmedi.", 0]),
  ], i("Elin yapıştı. Sen bırakmak istiyorsun, elin istemiyor. Oda uzun bir \"mmm\" sesi.",
    ["Bütün gövdenle geri düş", "Düştün. Yer sertti; hayatının en iyi yeri orası çıktı.", 0.14],
    ["Ayağınla sandalyeyi devir", "Sandalye kabloyu çekti, ışık söndü. Karanlıkta nefesini duydun; iyi sesti.", 0.05],
    ["Öbür elinle tut, ayır", "Öbür elin de yapıştı.", -0.34]),
  "İki gün gözetim. Yan yatakta bir elektrikçi vardı; ona da öyle olmuş, yirmi yılda üç kere. Dördüncüyü istemiyor.", "Tornavida halının üstündeydi, ucu kapıya dönük.", "Şalter indirilmemişti."),
};
/** Those that are only ever the body's own. */
export const HASTA: Cause[] = ["kalp", "felc", "kanser", "seker", "tansiyon", "zaturre", "apandisit"];
/** How it is written on the first line of the last page: "{gun}, {yas} yaşında {den} hayatını kaybetti." */
export const SATIR = "{gun}, {yas} yaşında {den} hayatını kaybetti.";
/** What is said in the street about somebody who has gone before their time, by what it was. {a} is who. */
export const ERKEN: Record<string, string[]> = {
  kalp: ["{a.in} kalbi durmuş. Dün akşam çay içiyordu, şekersiz.", "{a} merdivende oturmuş, bir daha kalkmamış."],
  kanser: ["{a.i} hastaneden getirmişler; ağustostan beri söylemiyormuş.", "{a} aylardır başörtü ya da bere takıyordu. Kimse sormamıştı."],
  trafik: ["{a.e} karşıya geçerken çarpmışlar. Işık yeşilmiş, ona.", "{a} sahil yolunda kaza yapmış. Yağmur yeni başlamış."],
  is: ["{a} işte düşmüş. \"Bir şey olmaz\" demişler.", "{a.in} çalıştığı yerde bir şey devrilmiş."],
  vuruldu: ["{a.i} gece kapısının önünde vurmuşlar. On iki pencere, kimse görmemiş.", "{a} bir hesaplaşmanın ortasında kalmış. Hesap onun değilmiş, ya da onunmuş."],
};
/** The last evening, put to whoever has had a season's notice. */
export const SON_AKSAM = i("Akşam. Pencere açık, sokağın sesi içeride. Yarın diye bir şey konuşulmuyor bu odada.",
  ["Bir çay iste", "Çay geldi, ince belli. İki yudum. Tadı yerindeydi.", 0],
  ["Pencereyi açık bırak", "Vapur düdüğü, bir top sesi, birinin kahkahası. Hepsi yerli yerinde.", 0],
  ["Işığı kapat", "Karanlıkta oda büyüdü. Hiçbir şey ağrımıyor.", 0]);
/** When somebody has been told what it is: the way through. */
export const TEDAVI = i("Doktor kapıyı kapattı, sandalyesini yaklaştırdı. \"Adını koyalım,\" dedi, koydu. Kelime küçüktü, oda küçüldü. \"Altı ay. Zor bir altı ay.\"",
  ["Yarın başlayalım", "Takvim artık hastanenin. Perşembeler serum, cumalar bulantı, pazarlar pazar.", 0.12],
  ["Önce ikinci bir hekime danış", "İkinci hekim de aynı kelimeyi söyledi, daha uzun cümleyle. Başladınız.", 0.12, "p-300"],
  ["Bitkisel bir şeyler satan biri varmış", "Kavanozda yeşil bir toz. Üç ay sonra kavanoz bitti, zaman da biraz.", -0.4, "p-450"],
  ["Yaz geçsin", "Yaz geçti. Güzel yazdı; pahalı yazdı.", -0.28]);
