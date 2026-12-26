// A journey, in words. "Rüzgâr Turizm" is a counter under Yokuş Han: a lady who has never been further than the pier and knows every timetable by heart. It has
// two days, a week, and what lies on the other side of a border, for which one needs a booklet and now and then a stamp in it. The places are where they
// are; the houses one sleeps in, the people one meets and what they say are made up. What it costs is what such a thing cost in 2017. The small letters
// are those of world/crime/nizam.ts. It comes after the first screen (core/late.ts).
import type { Sahne } from "./oyun.ts";
import type { Way } from "../crime/nizam.ts";

const S = (id: string, need: string, t: string, ...ways: Way[]): Sahne => ({ id, ...(need ? { need } : {}), t, ways });

export type Yer = {
  id: string; ad: string; /** "-de/-da", "-e/-a", as it is said. */ de: string; ye: string;
  /** For how many nights; which months are no good; what it takes to be let in. */
  gece: number; tur: "kacamak" | "tatil" | "yurtdisi"; ay?: number[]; belge?: "kimlik" | "pasaport" | "vize";
  /** There and back by coach and by air (0: not that way), a night and its food, what a car drinks on the way. */
  otobus: number; ucak: number; gun: number; yakit: number;
  not: string;
  /** What is brought back: said of it, and what it is for whoever is given it. */
  getir: string;
  /** On the back of a card. */
  kart: string;
  sahne: Sahne[];
};

export const YERLER: Yer[] = [
  // ---- two days ------------------------------------------------------------------------------------------------------------------------------------------------------
  {
    id: "agva", ad: "Ağva", de: "Ağva'da", ye: "Ağva'ya", gece: 2, tur: "kacamak", otobus: 34, ucak: 0, gun: 85, yakit: 55, getir: "bir kavanoz kestane balı", kart: "Burada iki dere var, ikisi de sakin. Ben üçüncüsüyüm.",
    not: "İki dere, bir deniz, ahşap pansiyonlar. Dışarı bakmak için gidilir.",
    sahne: [
      S("dere", "", "Pansiyonun iskelesinde bir kayık bağlı. Sahibi: \"Alın gezin, ama ördeklere yol verin. Onlar daha eski müşteri.\"",
        ["Kürek çek", null, "Dere yeşil, sessiz. Bir ördek öne geçti, on dakika yol gösterdi. Dönüşte teşekkür bekledi; ekmek verdin.", "m8 e-6"],
        ["İskelede oturup bak", null, "Bir saat baktın. Dere de baktı. Bir ara göz göze geldiniz.", "m7 e6"]),
      S("elektrik", "", "Akşam bütün ilçede elektrik gitti. Pansiyoncu bir kucak mum getirdi: \"Romantik değil, sigorta.\"",
        ["Mumları dereye karşı diz", null, "On iki mum, on iki de suda. Yan odadakiler sandalyelerini getirdi. Elektrik geldi; kimse düğmeye basmadı.", "m9 y1"],
        ["Pansiyoncuya sigortada yardım et", ["zihin", 4], "Bir kablo, bir karınca yuvası. Karıncaları taşıdın, kabloyu bağladın. Ertesi sabahki kahvaltıda fazladan bir tabak bal vardı.", "m6 i1 h-20", "Doğru kabloyu buldun; yanlış ele. Saçın bir saat dik durdu. Pansiyoncu ona mum taktı.", "m3 s-1"]),
    ],
  },
  {
    id: "safranbolu", ad: "Safranbolu", de: "Safranbolu'da", ye: "Safranbolu'ya", gece: 2, tur: "kacamak", otobus: 110, ucak: 0, gun: 80, yakit: 120, getir: "iki kutu safranlı lokum", kart: "Evlerin hepsi birbirinin penceresine saygılı. Bizim apartmana okudum.",
    not: "Üç yüz yıllık evler, sarı lokum, dolabın içinde banyo.",
    sahne: [
      S("dolap", "", "Konaktaki odada bir dolap var. Açtın: içinde bir banyo. Kapattın, yine açtın: hâlâ bir banyo.",
        ["Gir, yıkan", null, "Üç yüz yıllık bir dolapta duş aldın. Çıkarken başını çarptın; ev boyunu ölçtü.", "m7 s1"],
        ["Ev sahibine sor", null, "\"Dedemin dedesi yaptırmış,\" dedi, \"ayıp olmasın diye.\" Sonra bütün evi gezdirdi: dönen dolap, gizli kapı, kedinin yeri. Kedi yerindeydi.", "m6 z1"]),
      S("lokum", "", "Çarşıda her dükkân bir lokum uzatıyor. Yirmi dükkân, yirmi lokum. Yirmi birincide bir amca: \"Bu tek gerçeği.\"",
        ["Ye", null, "Safranlı. Sarı. Hepsi öyleydi. Ama amca haklı; nedenini anlatamazsın, ağzın dolu.", "m6 h-20"],
        ["\"Safranı göster\"", ["zihin", 4], "Cam kavanozdan üç tel çıkardı, avucuna koydu: \"Yüz elli çiçek, bir gram.\" Kokladın. Bir gramı kokladığın için dükkân sana çay ısmarladı.", "m8 z1", "Kavanozu gösterdi: zerdeçal. İkiniz de sustunuz. Yarı fiyatına iki kutu aldın; susmanın karşılığı.", "m4 p-6"]),
    ],
  },
  {
    id: "bozcaada", ad: "Bozcaada", de: "Bozcaada'da", ye: "Bozcaada'ya", gece: 2, tur: "kacamak", ay: [5, 6, 7, 8, 9], otobus: 140, ucak: 0, gun: 130, yakit: 170, getir: "bir kavanoz domates reçeli", kart: "Rüzgâr var. Öyle böyle değil; bu kartı üç kere yakaladım.",
    not: "Feribot, bağlar, rüzgâr. Rüzgârı da faturaya yazıyorlar.",
    sahne: [
      S("ruzgar", "", "Gün batımı için adanın ucuna yürüdün. Rüzgâr da yürüyor; ters yöne.",
        ["Yaslan, bırakma", ["beden", 4], "Rüzgâra yaslandın, kırk beş derece durdun. Beş kişi fotoğrafını çekti. Güneş battı, rüzgâr kesildi, sen devam ettin: yere.", "m9 e-5", "Şapkan Yunanistan'a gitti. Pasaportsuz. Sen kaldın.", "m6 p-8"],
        ["Bağ evinin duvarına sığın", null, "Duvarın arkasında yedi kişi, bir çoban köpeği ve bir şişe üzüm suyu. Güneşi duvarın deliğinden sırayla seyrettiniz.", "m8 y1"]),
      S("feribot", "", "Feribotta bir teyze, kucağında bir horoz. Horozun bileti var, senin yok; gişede unuttun.",
        ["Teyzeyle konuş", ["karizma", 3], "\"Horoz çocuk bileti,\" dedi teyze, \"fark et, ikiniz binin.\" Görevli horoza baktı, sana baktı: \"Hanginiz çocuk?\"", "m8", "Horoz seni sevmedi. Belli etti. Görevli acıdı; bilet kesti, yara bandı da verdi.", "m4 s-1 p-7"],
        ["Kaptana git, öde", null, "Kaptan parayı aldı, dümene bir dakika seni koydu: \"Tut, çay alıp geliyorum.\" Bir dakika koskoca bir vapur sendeydi. Ada yerinde.", "m9 p-7"]),
    ],
  },
  {
    id: "abant", ad: "Abant", de: "Abant'ta", ye: "Abant'a", gece: 2, tur: "kacamak", otobus: 72, ucak: 0, gun: 110, yakit: 90, getir: "bir torba kuru mantar", kart: "Göl, çam, sis. Sis kalkınca göl kalkmıyor; saydım.",
    not: "Göl, çam, sis; kışın kar. Etrafı yedi kilometre, konuşarak daha kısa.",
    sahne: [
      S("tur", "", "Gölün etrafı yedi kilometre. Fayton da var, ata acıyan da; sen varsın, bir de ayakkabın.",
        ["Yürü", ["beden", 3], "Beşinci kilometrede bir geyik çıktı. İkiniz de durdunuz. İkiniz de \"önce siz\" dediniz. O gitti; sen iki kilometre gülümsedin.", "m9 e-10", "Dördüncü kilometrede su toplaması, altıncıda ikincisi. İkisine de isim verdin. Göl güzeldi; ayakların görmedi.", "m5 e-14"],
        ["Kıyıda çay iç, sisi bekle", null, "Sis geldi, gölü aldı, bir saat sonra geri verdi: aynı göl, biraz daha mavi.", "m7 e6"]),
      S("mantar", "", "Kahvaltıda pansiyoncunun babası bir sepet mantarla geldi. \"Bilmediğini toplama,\" dedi, \"bildiğini de bana göster.\"",
        ["Onunla ormana git", null, "İki saat. Kırk mantar gösterdi, otuz sekizine \"elleme\" dedi. Akşam iki çeşit yediniz. İkisi de hâlâ iyi geliyor.", "m7 z1 h-30"],
        ["Kendin topla, ona göster", null, "Sepetini açtı, tek tek çıkardı: \"Öldürür. Öldürür. Güldürür, sonra öldürür. Bu taş.\" Taşı saklıyorsun.", "m6 z1"]),
    ],
  },
  {
    id: "eskisehir", ad: "Eskişehir", de: "Eskişehir'de", ye: "Eskişehir'e", gece: 2, tur: "kacamak", otobus: 80, ucak: 0, gun: 75, yakit: 105, getir: "bir lüle taşı pipo", kart: "Şehrin ortasında bir çay var, içinde gondol var, gondolun içinde bir öğrenci uyuyor.",
    not: "Bir çay, on köprü, elli bin öğrenci. Çiğ böreği üç tane yemeden bırakmazlar.",
    sahne: [
      S("gondol", "", "Porsuk'ta bir gondol var. Gondolcu çizgili tişörtlü, hukuk ikinci sınıf. \"Venedik'e gitmedim,\" dedi, \"ama ödevimi yaptım.\"",
        ["Bin", null, "Yarı yolda bir türkü söyledi; İtalyanca sandın, Emirdağ'mış. Köprüden biri alkışladı, biri simit attı. İkisi de isabetli.", "m8 p-8"],
        ["Ödevine yardım et", ["zihin", 5], "Kıyıda bir saat borçlar hukuku çalıştınız. \"Faiz ana parayı geçemez,\" dedin. \"Keşke herkes bilse,\" dedi. Bir tur bedava.", "m7 z1", "İkiniz de anlamadınız. Birlikte anlamamak iyi geldi. Yine de geçmiş; altmış beşle, mesaj attı.", "m6"]),
      S("borek", "", "Çiğ börekçide bir kural var: üç tane. İki tane isteyene garson bakıyor. Uzun.",
        ["Üç", null, "Üçüncüde garson omzuna dokundu: \"Oldun.\" Yağ dirseğine kadar indi. Dirseğin de memnun.", "m7 h-40"],
        ["\"Altı\"", ["beden", 5], "Dükkân sustu. Altıncıda alkış koptu. Duvarda bir fotoğrafın var; altında bir tarih, üstünde bir yağ lekesi.", "m9 h-60 t1", "Beşincide durdun. Durmak istedin; börek istemedi. Garson altıncıyı pakete koydu: \"Yolda pişman olursun.\" Oldun.", "m5 h-55 s-1"]),
    ],
  },
  // ---- a week -----------------------------------------------------------------------------------------------------------------------------------------------------------
  {
    id: "kas", ad: "Kaş", de: "Kaş'ta", ye: "Kaş'a", gece: 7, tur: "tatil", ay: [5, 6, 7, 8, 9, 10], otobus: 190, ucak: 330, gun: 95, yakit: 280, getir: "bir şişe keçiboynuzu pekmezi", kart: "Deniz o kadar berrak ki tekne havada duruyor. Ben de biraz.",
    not: "Yokuş, begonvil, dibi görünen deniz. Karşıda bir ada; adı başka dilde.",
    sahne: [
      S("ada", "", "Karşıdaki ada iki kilometre. Işıkları yandı. Pansiyoncu: \"Dedem oradan evlenmiş. Yüzerek gidip gelmiş. Düğüne tekneyle.\"",
        ["Hikâyeyi sonuna kadar dinle", null, "Üç kadeh, iki savaş, bir mübadele, bir çeyiz sandığı. Sandık hâlâ odanda; çarşafların oradan.", "m8 y2"],
        ["Işıkları say", null, "Elli dört. Biri yanıp söndü. Pansiyoncu balkondan bir lamba yaktı, söndürdü. \"Kuzenim,\" dedi, \"iyi geceler diyor.\"", "m9 y1"]),
      S("kaplumbaga", "", "Kayalıktan suya bakıyorsun. Altından bir tabak geçti. Tabağın kafası var. Kafa sana baktı.",
        ["Sessizce suya gir, uzaktan yüz", null, "Yan yana on dakika. Dokunmadın; o da dokunmadı. Yüz yirmi yaşında olabilirmiş. Senden daha yeni görünüyordu.", "m12 s1 !deniz"],
        ["Yerinden kıpırdama", null, "O da kıpırdamadı. Bir nefes aldı, sesini duydun. Bir hayvanın nefesini duymayalı ne kadar olmuş, hesap edemedin.", "m9 y1"]),
      S("begonvil", "", "Pansiyonun avlusunda kahvaltı. Yirmi iki küçük tabak. Bir yaprak düştü, bala.",
        ["Yirmi iki tabağın hepsini bitir", null, "Yirmi birincide pansiyoncu bir yirmi üçüncü getirdi. \"Boş yer gördüm,\" dedi. Masada değil, sende.", "m7 h-50 e8"],
        ["Tarifini yaz: çilek reçeli, kekikli", null, "Peçeteye yazdın, peçete uçtu, komşu masa yakaladı, onlar da yazdı. Akşam dört masa bir reçel yaptınız.", "m8 l2"]),
    ],
  },
  {
    id: "kapadokya", ad: "Kapadokya", de: "Kapadokya'da", ye: "Kapadokya'ya", gece: 5, tur: "tatil", otobus: 160, ucak: 280, gun: 115, yakit: 240, getir: "bir çömlek; yolda çatlamayanından", kart: "Mağarada uyudum. Telefon çekmiyor. Şikâyet değil, tavsiye.",
    not: "Peri bacaları, mağara odalar, şafakta yüz balon.",
    sahne: [
      S("balon", "", "Sabah beş. Tarlada yüz balon yatıyor, uyuyan devler gibi. Pilot: \"Bir kişilik yer var. İnişi rüzgâr seçer.\"",
        ["Bin", null, "Kalktın; kimse konuşmadı. Yüz balon, tek bir ses: alev. Güneş geldiğinde vadinin gölgesi altında kaldı, sen üstünde. İnişte bir at arabasına kondunuz. At alışkınmış.", "m16 p-420 !duy:balon"],
        ["Yerden seyret, çay iç", null, "Bir teyze sana battaniye verdi, bir de gözleme. Balonlar üstünüzden geçti, sepetten biri el salladı. \"Üşüyorlardır,\" dedi teyze.", "m9 h-20"]),
      S("magara", "", "Odan bir mağara. Bin beş yüz yıllık. Duvarda bir oyuk var; bir şamdan yeri, bir de isim: yarısı silinmiş.",
        ["Bir mum koy, sus", null, "Mum yandı, isim göründü, okuyamadın. Bin beş yüz yıl önce biri aynı duvara bakıp uyuyamamış. Sen uyudun; dokuz saat.", "m9 e20 y2"],
        ["Yankıyı dene", null, "\"Kira var mı?\" dedin. \"Var mı, var mı, mı,\" dedi mağara. Yan odadan bir ses: \"Yok kardeşim, uyu.\"", "m8"]),
      S("vadi", "", "Vadide yol ikiye ayrıldı. Tabelada iki ok, ikisi de aynı yeri gösteriyor.",
        ["Sola", ["sokak", 4], "Bir kayısı bahçesine çıktın. Sahibi bir kova uzattı: \"Topladığın yarı yarıya.\" İki saat topladın. Yarısı üç kilo etti.", "m9 h-20 e-8", "Üç saat, dört uçurum, bir çoban. Çoban \"burası sağ,\" dedi. \"Solu bana sormayacaktın.\"", "m5 e-16"],
        ["Sağa", null, "Bir çömlekçi. Çarkı sana verdi. Yaptığın şey bir vazo değil, bir küllük de değil. Çömlekçi uzun baktı: \"Bunu saklayın.\"", "m8 !hobi:resim"]),
    ],
  },
  {
    id: "ayder", ad: "Ayder Yaylası", de: "Ayder'de", ye: "Ayder'e", gece: 6, tur: "tatil", ay: [6, 7, 8, 9], otobus: 215, ucak: 320, gun: 80, yakit: 360, getir: "iki kilo tereyağı; yarısı yolda eridi", kart: "Bulutun içindeyim. Dışarıdan nasıl görünüyor?",
    not: "Bulutun içi. Çay, horon, muhlama; gürültü olarak dere.",
    sahne: [
      S("horon", "", "Bir tulum başladı. On kişi el ele tutuştu, yirmi oldu, halka sana geldi: iki el uzandı, ikisi de beklemiyor.",
        ["Gir", ["beden", 4], "İlk dakika ayağın yalnız kaldı, ikinci dakika ayak yalnız kalmadı. Üçüncü dakikada kimse kimseyi tutmuyordu; yer tutuyordu.", "m13 e-12", "Sola gidilirken sağa gittin. Halka seni aldı götürdü; yöne sonra karar verdiler. Kimse gülmedi. Herkes gülüyordu zaten.", "m10 e-12"],
        ["Tulumcuya su götür", null, "Bir dikişte içti, durmadan çaldı. \"Yirmi sene önce de biri su getirmişti,\" dedi, \"evlendim onunla.\" Kadın el salladı.", "m9 y1"]),
      S("sis", "", "Sis indi. Patikada elini uzatıyorsun, elin yok. Bir çan sesi: ya bir inek ya bir kilise; burada kilise yok.",
        ["Çana doğru yürü", null, "İnekmiş. Adı Papatya. Seni pansiyona kadar götürdü; pansiyoncu ineğe teşekkür etti, sana \"otur\" dedi.", "m10"],
        ["Olduğun yerde bekle", ["irade", 4], "Yarım saat oturdun. Sis bir perde gibi açıldı: iki adım ötende uçurum. Uçurumun dibinde gökkuşağı. Beklemek bazen her şeydir.", "m11 y2", "Sekizinci dakikada \"bir adım\" dedin. Ayağının altı kaydı, bir dala tutundun. Dal sana tutundu. Çay ikram ettiler; dala da.", "m3 s-3"]),
      S("cay", "", "Çay bahçesinde bir kadın, sırtında sepet, elinde makas. \"Bakma,\" dedi, \"toplanıyor bu.\"",
        ["Bir sepet de sen al", null, "İki saatte dört kilo. O yirmi. \"Şehirli için iyi,\" dedi. Yüz kere duyduğun en güzel hakaret. Akşam çayını kendi topladığınla demledi.", "m9 e-14 p5"],
        ["Bir türkü öğren", null, "Dört dize. Dördünde de biri gidiyor. Kalan toplamaya devam ediyor.", "m7 y1 !hobi:muzik"]),
    ],
  },
  {
    id: "mardin", ad: "Mardin", de: "Mardin'de", ye: "Mardin'e", gece: 5, tur: "tatil", ay: [3, 4, 5, 9, 10, 11], otobus: 220, ucak: 300, gun: 90, yakit: 400, getir: "bir kese badem şekeri, mavi", kart: "Ovaya bakıyorum; ova deniz sanıyor kendini. Kimse düzeltmemiş.",
    not: "Taş evler, abbaralar, akşam denize benzeyen bir ova.",
    sahne: [
      S("ova", "", "Damda oturuyorsun. Gece ova karardı, ışıklar yandı. Yanındaki çocuk: \"Deniz bu,\" dedi. Deniz yok; en yakını beş saat.",
        ["\"Vapur ne zaman?\"", null, "\"Sabah,\" dedi çocuk, hiç düşünmeden. Sabah damda bekledi. Sen de bekledin. Bir kuş geçti. \"O,\" dedi.", "m10 y2"],
        ["Dedesine bak", null, "Dedesi başını salladı: \"Ben de öyle derdim.\" Üç kişi denize baktınız. Dalga sesi bile vardı; rüzgâr ekinden geçiyor.", "m9 y1"]),
      S("telkari", "", "Bir ustanın dükkânı: elinde saçtan ince gümüş, burnunda iki gözlük. \"Üç dil konuşurum,\" dedi, \"dördüncüsü bu.\"",
        ["Otur, izle", null, "Üç saat. Bir kelebek çıktı, iki kanadı eşit değildi. \"Bilerek,\" dedi. \"Eşit olursa makine sanırlar.\"", "m8 z1"],
        ["Bir tel de sen bük", ["zihin", 5], "Bir halka yaptın. Usta büyüteçle baktı: \"Çırak ararsam ararım.\" Halka anahtarlığında; anahtarların bir anda ağırbaşlı.", "m9 z1 p-15", "Tel kırıldı. \"Benimkiler de kırılıyor,\" dedi usta, bir çekmece açtı: kırık tellerle dolu. Kırk yıl.", "m7 y1"]),
      S("dugun", "", "Sokakta bir düğün. Kimse seni tanımıyor; bu yüzden en öne oturttular.",
        ["Halaya gir", null, "Baştaki mendili salladı, sen de salladın; seninki kâğıt mendildi. İki saat sonra damadın amcası oldun. Zarfa on lira koydun; sana on beş liralık yemek koydular.", "m12 p-10 h-40 e-10"],
        ["Yaşlılarla otur", null, "Bir teyze elini tuttu, Süryanice bir şey söyledi. Torunu çevirdi: \"Annen de bekliyordur, ara.\" Aradın.", "m8 y3 !aile"]),
    ],
  },
  {
    id: "palmiye", ad: "Her şey dahil", de: "Grand Palmiye'de", ye: "Grand Palmiye'ye", gece: 7, tur: "tatil", ay: [5, 6, 7, 8, 9, 10], otobus: 170, ucak: 290, gun: 140, yakit: 280, getir: "on dört küçük şampuan", kart: "Bileğimde bir bant var. Bantla her şey bedava. Bandı çıkaramıyorum.",
    not: "Grand Palmiye Resort: üç havuz, iki kaydırak, bir bileklik. Palmiyeler plastik, güneş gerçek.",
    sahne: [
      S("sezlong", "", "Sabah altı buçuk. Havuz başında kırk şezlong, kırk havlu, sıfır insan. Bir havlu daha geldi, koşarak.",
        ["Sen de koş", ["beden", 4], "Son şezlongu bir Alman amcayla aynı anda tuttunuz. Bakıştınız. \"Halb, halb,\" dedi. Bir hafta yarı yarıya yattınız; adı Dieter, tavlayı öğrettin.", "m10 e-6", "Kaydın, havuza. Kıyafetle. Animatör \"günün ilk aktivitesi!\" diye anons etti. Alkış koptu; havlular alkışlamadı.", "m8"],
        ["Havluları karıştır", ["maske", 5], "Saat dokuzda kırk kişi kırk yanlış şezlongdaydı. Birbirleriyle tanıştılar. Otelin en iyi haftası oldu; sebebini kimse bulamadı.", "m13 y-1", "Güvenlik kamerası varmış. Müdür seni odasına çağırdı, görüntüyü birlikte izlediniz, ikiniz de güldünüz. Bir hafta havlu dağıttın.", "m7 i-1"],
        ["Yatağına dön", null, "Dokuza kadar uyudun. Şezlong yoktu; kumda yattın, bedava, denize daha yakın. Kırk havlu bütün hafta kırk şezlongu bekledi, sahipleri büfedeydi.", "m7 e8"]),
      S("bufe", "", "Açık büfe. Dört yüz çeşit. İnsanlar tabaklarına bir kule yapıyor; kulenin tepesinde karpuz.",
        ["Üç çeşit al, otur", ["irade", 5], "Garson yanına geldi, fısıldadı: \"On bir yıldır buradayım. İlk siz.\" Aşçı mutfaktan çıktı, elini sıktı.", "m7 h-30 i1", "Üç dedin, on dokuz oldu. Tatlının üstüne pilav koymuşsun. Yedin; fena değildi.", "m5 h-60 s-1"],
        ["Kule", null, "On bir kat. Mimar bir hanım taşıyıcı sisteme baktı: \"Patates iyi fikir.\" Yıkılmadı; sen yıkıldın, şezlonga.", "m8 h-60 s-1"]),
      S("animasyon", "", "Akşam şovu. Animatör sahneden parmağını uzattı: \"SEN! Evet sen!\" Arkana baktın. Arkanda duvar.",
        ["Çık", ["maske", 4], "Bir hula hop, bir muz, bir evlilik teklifi taklidi. Üç yüz kişi ayakta. Asansörde bir hafta \"muzcu\" dediler, saygıyla.", "m12 t1", "Çember dizinde kaldı, sen yerde. Üç yüz kişi yine ayakta; görmek için.", "m8 t1"],
        ["Duvara dönüş", null, "Duvara baktın. Animatör yanındakini aldı. Yanındaki hâlâ sana küs; ama kupası var.", "m5"]),
    ],
  },
  // ---- over a border --------------------------------------------------------------------------------------------------------------------------------------------------------
  {
    id: "batum", ad: "Batum", de: "Batum'da", ye: "Batum'a", gece: 4, tur: "yurtdisi", belge: "kimlik", otobus: 230, ucak: 340, gun: 85, yakit: 420, getir: "bir ip cevizli sucuk", kart: "Yurt dışındayım! Otobüsle geldim. Teyzeler bizim teyzelerin aynısı, dilleri başka.",
    not: "Kimlikle girilir. Bulvar, palmiye, peynirli ekmek; kapıda uzun bir kuyruk.",
    sahne: [
      S("kapi", "", "Sarp kapısı. Kuyrukta üç yüz kişi, üç yüz kişinin de çantasında çay var. Çay oradan mı geliyor, oraya mı gidiyor, belli değil.",
        ["Sıranı bekle", ["irade", 4], "İki saat. Memur kimliğe baktı, sana baktı, kimliğe baktı. \"Kilo almışsınız,\" dedi. Damga yok; keşke damga olsaydı.", "m6", "Bir buçuk saat sonra \"ben gidiyorum\" dedin. Gittiğin yer Batum'du. Kapı açılmış.", "m7"],
        ["Teyzenin çantasını taşı", null, "Yirmi kilo ne olduğunu sormadın. Kapıdan ikiniz geçtiniz; öbür tarafta çantayı açtı: yirmi kilo ekmek. \"Kızım orada,\" dedi, \"ekmeklerini sevmiyor.\"", "m9 y3 e-8"]),
      S("hacapuri", "", "Garson önüne bir kayık koydu: ekmekten, içinde peynir, ortada bir yumurta. \"Kayığı batırma,\" dedi, Türkçe.",
        ["Ucundan kopar, ortaya batır", null, "Doğrusu buymuş. Garson başını salladı, oturdu, o da bir uç kopardı. İki uçtan ortaya geldiniz.", "m9 h-50"],
        ["Çatalla başla", null, "Mutfaktan üç kişi çıktı, baktı, bir şey demedi. Çatalı sen bıraktın. Alkış.", "m7 h-50"]),
      S("bulvar", "biri", "Bulvarda iki heykel var: bir kadın, bir erkek. Her akşam birbirinin içinden geçiyorlar, sonra ayrılıyorlar. {o} saate baktı: \"Yedide.\"",
        ["Sonuna kadar izleyin", null, "Yaklaştılar, geçtiler, ayrıldılar. On dakika. {o} koluna girdi. \"Biz geçmeyelim,\" dedi, \"duralım.\"", "m11 u6"],
        ["\"Yarın yine mi?\"", null, "\"Her akşam,\" dedi {o}. \"Çelikten olmasalar yorulurlardı.\" Bir dondurma, iki kaşık.", "m9 u4 p-4"]),
    ],
  },
  {
    id: "saraybosna", ad: "Saraybosna", de: "Saraybosna'da", ye: "Saraybosna'ya", gece: 4, tur: "yurtdisi", belge: "pasaport", otobus: 0, ucak: 480, gun: 100, yakit: 0, getir: "bakır bir cezve", kart: "Sebilden su içtim; içen yine gelirmiş. Bir avuç daha içtim.",
    not: "Pasaport yeter, vize yok. Başçarşı, köprüler, küçük bir bardakta büyük bir kahve.",
    sahne: [
      S("kahve", "", "Küçük bir tepsi: cezve, fincan, bir küp şeker, bir bardak su. Yan masadaki amca parmağını kaldırdı: \"Şeker dile. Kahve üstüne. Acele yok.\"",
        ["Dediği gibi yap", null, "Bir saat sürdü, iki yudum. Amca bir şey anlattı, sen bir şey anlattın; ortak on kelimeniz vardı, onu da yetti.", "m9 y2"],
        ["Bir dikişte iç", null, "Telve dişinde kaldı. Amca güldü, ikinciyi ısmarladı. \"Bu öğrenilir,\" dedi gözüyle.", "m7"]),
      S("duvar", "", "Bir duvarın önünden geçiyorsun. Delikler var, sıvanmamış. Bir kadın bir deliğe bir karanfil koydu, yürüdü.",
        ["Dur, oku", null, "Tabelada isimler, yanlarında yaşlar. Okudun, sonuna kadar. Sonra bir banka oturdun, bir süre bir şey yapmadın. Yapılacak bir şey yoktu; oturmak yapılacak şeydi.", "y5 m-2 z1"],
        ["Bir karanfil al, sen de koy", null, "Çiçekçi parasını almadı. Bir delik daha karanfilli. Akşam kadın yine geçti, iki karanfile baktı, sana baktı, başını salladı.", "y7 m2"]),
      S("kopru", "", "Mostar. Köprüden adamlar atlıyor; yirmi dört metre, nehir buz gibi. Aşağıda bir şapka dolaşıyor.",
        ["Şapkaya at, seyret", null, "Adam ellerini açtı, bir an havada durdu. Herkes nefesini tuttu; nehir tutmadı. Çıktı, saçını sıktı, bir daha.", "m9 p-6"],
        ["\"Ben de atlayabilir miyim?\"", null, "\"Kursu var,\" dedi adam, \"dört metreden başlar.\" Dört metreden baktın. Dört metre de çokmuş. Oradan dondurmaya atladın.", "m8 p-4"]),
    ],
  },
  {
    id: "selanik", ad: "Selanik", de: "Selanik'te", ye: "Selanik'e", gece: 3, tur: "yurtdisi", belge: "vize", otobus: 190, ucak: 420, gun: 140, yakit: 330, getir: "bir kutu kurabiye; adı iki dilde aynı", kart: "Kahvenin adı burada başka. Fincan aynı, telve aynı, falcı aynı.",
    not: "Schengen vizesi ister. Kordon, yokuşlar, aynı yemeklerin öbür adları.",
    sahne: [
      S("musaka", "", "Menüde dolma, cacık, köfte, musaka. Garson: \"Bizim yemeklerimiz.\" Yan masadan biri: \"Bizim.\" İkisi de sana bakıyor.",
        ["\"Anneannemin\"", null, "Sessizlik. Garson: \"Benim de.\" Yan masa: \"Benim de.\" Üç anneanne, bir tencere. Hesapta musaka yazmadı.", "m11 y2 h-40"],
        ["\"Hesabı ayrı alalım\"", null, "Güldüler. Cacık ortadan, köfte üçe. Rakı da vardı, uzo da; ikisi de suyla aynı renge döndü.", "m9 h-40 p-10"]),
      S("ev", "", "Yokuşta bir ev: pembe boyalı, bahçesinde nar. Kapısında bir kuyruk, kuyruktakiler fısıldıyor.",
        ["Bahçede bir dakika dur", null, "Narın gölgesi yerde. Bir teyze yaprağını okşadı, kopardı sandın; okşadı. Sessiz bir dakika. Kuş bozdu; bozması iyi oldu.", "m6 y3"],
        ["Deftere bir şey yaz", null, "Kalem elinde kaldı. Önceki sayfada bir çocuk: \"Geldim.\" Sen de yazdın: \"Geldim.\"", "m7 y2"]),
      S("mubadele", "", "Bir antikacı bir anahtar gösterdi: büyük, paslı. \"Türkiye'den,\" dedi. \"Dedemin evi. Yer: Kadıköy yakını. Adı: Da-ram-cık.\"",
        ["Adresi sor", null, "Bir kâğıt çıkardı: \"Çarşı Sokağı, köşede çeşme.\" Çeşme duruyor. Fotoğrafını çekip yollarsın diye adresini yazdı. Anahtarın resmini çektin.", "m9 y4 !anahtar"],
        ["\"Çeşme hâlâ akıyor\"", null, "Adam oturdu. Anahtarı avucunda çevirdi. \"Ben hiç gitmedim,\" dedi, \"ama suyun tadını biliyorum.\"", "m7 y5"]),
    ],
  },
  {
    id: "roma", ad: "Roma", de: "Roma'da", ye: "Roma'ya", gece: 5, tur: "yurtdisi", belge: "vize", otobus: 0, ucak: 640, gun: 230, yakit: 0, getir: "minik bir vespa; mıknatıslı", kart: "Burada her taş iki bin yaşında. Kendimi genç hissettim, dizlerim hariç.",
    not: "Schengen vizesi ister. Taş, motor, dondurma. Her köşede bir çeşme, her çeşmede bir turist.",
    sahne: [
      S("cesme", "", "Büyük bir çeşme, iki yüz telefon. Kural: sırtını dön, sağ elinle, sol omzundan bir bozukluk.",
        ["At, dile", null, "Attın. Bir Japon amcanın kaskına çarptı, suya öyle düştü. \"Sayılır,\" dedi amca, işaretle. Dilek ikinizin oldu.", "m10 p-4"],
        ["Bozukluğu dondurmaya ver", null, "Fıstıklı, limonlu, bir de adını bilmediğin. Çeşmeye dondurmayla baktın. Çeşme kıskandı.", "m9 h-15 p-10"]),
      S("vespa", "", "Kiralık motorun başındaki kadın anahtarı salladı: \"Kırmızıda dur derler. Tavsiyedir.\"",
        ["Kirala, kask tak", ["sokak", 5], "Kaskını taktın, taşların üstünde zangır zangır, iki bin yıllık bir yokuştan indin. Bir köşede üç motor sana korna çaldı; kabul edildin.", "m13 p-60", "Aynı meydandan dört kere geçtin. Dördüncüde kahvedekiler ayağa kalktı, beşinci için kapıyı gösterdiler: çıkış oradaymış.", "m9 p-60"],
        ["Yürü", null, "On bir kilometre. Her yüz metrede biri \"beş dakika sonra\" dedi. Beş dakikalar iki saat sürdü; hiçbiri boş değildi.", "m9 e-16"]),
      S("yankesici", "", "Metroda biri sana gazete uzattı, biri özür diledi, biri cebindeydi. Üçü de aynı ayakkabıdan giymiş.",
        ["Cebindeki eli tut", ["sokak", 4], "\"Buona sera,\" dedin. El çekildi. Yirmi yaşında bir çocuk: \"Turco?\" \"Turco.\" \"Rispetto,\" dedi, indi. Gazete sende kaldı.", "m10 r1", "Cüzdanın gitti; içinde on beş avro ve kütüphane kartın. Kartı ertesi gün konsolosluğa bırakmışlar. Kitabın gecikmesin diye.", "m1 p-60"],
        ["\"HIRSIZ!\" diye bağır", null, "Türkçe. Bütün vagon anladı. Üç durak boyunca herkes herkesin cebini tuttu; vagonda ilk defa kimse telefonuna bakmadı.", "m8"]),
    ],
  },
];

/** What comes up wherever one is, or on the way there. Needs: `biri` somebody along, `tek` nobody, `kis`, `yaz`, `otobus`, `ucak`, `araba`, `sinir`. */
export const YOLDA: Sahne[] = [
  S("kaptan", "otobus", "Uzun yol. Muavin kolonya döküyor, sonra kek, sonra yine kolonya. Yanındaki koltukta bir amca, omzunda senin omzun; uyuyor.",
    ["Kıpırdama", ["irade", 3], "Dört saat. Amca Bolu'da uyandı, omzuna baktı, senin omzuna baktı: \"Rahatmış.\" Çantasından bir elma çıkardı, ikiye böldü.", "m5 y3 h-10", "Omzun uyuştu, çektin, amca cama gitti. \"Cam da iyi,\" dedi. Değildi.", "m2"],
    ["Şoförle öne otur", null, "Şoför on sekiz yıldır bu yolda. \"Her virajın adı var,\" dedi, sırayla söyledi. Birinin adı Nurcan'dı. Sormadın.", "m7"]),
  S("mola", "otobus", "Mola yeri, öğleden sonra üç. Kırk otobüs, kırkı da beyaz. Çorbanı bitirdin, çıktın; hangisi?",
    ["Muavinin sesini takip et", null, "\"DARAMCIK'TAN BİNEN!\" Ses üçüncü sıradan geliyor. Bütün otobüs seni alkışladı; senin yerine binen teyze de.", "m6"],
    ["Plakayı hatırla", ["zihin", 4], "Son iki hane doğum yılın. Yerine oturdun; koltuğun ısınmış, yerine bir çocuk oturmuş. Kucağına aldın bir saat.", "m6 y1", "Yanlış otobüse bindin. Yozgat iyi bir şehirmiş; bir saat sonra kendi otobüsün benzinlikte seni bekledi. Kaptan bir şey demedi; bir saat.", "m3 e-6"]),
  S("cam", "ucak", "Uçakta cam kenarı. Şehir küçüldü, küçüldü, bir devre kartı oldu. Yanındaki kadın gözünü kapattı, kolçağı tuttu. Kolçak senin kolun.",
    ["\"Birazdan geçer\"", null, "Geçmedi; bir saat elli dakika sürdü. İnişte kolunda beş parmak izi. \"İlk uçuşumdu,\" dedi. \"Kolum da öyle,\" dedin.", "m7 y3"],
    ["Bulutları anlat", ["karizma", 3], "\"Şu bir fil,\" dedin. Bir gözünü açtı. \"O fil değil,\" dedi, \"kayınvalidem.\" İnene kadar akrabaları dizdiniz.", "m9 y2", "\"Şu bir kuzu\" derken uçak o kuzunun içinden geçti. Kolun hâlâ onda.", "m5 y2"]),
  S("lastik", "araba", "Direksiyon çekti; lastik indi. Yol kenarı, ayçiçek tarlası, en yakın usta \"şurada\". Şura yirmi kilometre.",
    ["Yedeği tak", ["beden", 4], "Kriko, bijon, on sekiz dakika. Ellerin kara, tarlada bir traktör durdu: \"Lazım değilmişim,\" dedi çiftçi, bir karpuz bıraktı.", "m8 h-15 e-5", "Dört bijonun üçü çıktı. Traktörlü bir çiftçi dördüncüyü çıkardı, bir de karpuz verdi. Karpuzu almak zorundaydın; ağlamıştın.", "m6 h-15 e-8"],
    ["Yol yardımı bekle, tarlaya bak", null, "İki saat. Ayçiçekleri yüzünü güneşe döndü, sen de. Yol yardımı geldiğinde sana sormadı; kime baktığını anlamamıştı.", "m7 p-30"]),
  S("tabela", "araba", "Navigasyon \"iki yüz metre sonra sağa\" dedi. Sağda bir göl var. Navigasyon ısrarlı.",
    ["Bir amcaya sor", null, "\"Düz git, çınarı gör, çınardan dönme.\" Çınardan dönmedin. Vardın. Navigasyon hâlâ gölde.", "m7"],
    ["Navigasyona güven", ["sokak", 4], "Gölün yanında bir yol varmış: toprak, dar, muhteşem. Kırk dakika kazandın, bir ömürlük bir manzara; egzoz biraz ağladı.", "m10", "Toprak yol bir ahırda bitti. İnek kapıyı açtı. Ya da öyle göründü.", "m4 e-6"]),
  S("yagmur", "", "Gökyüzü açıldı, içindekileri boşalttı. Programda bugün \"yürüyüş\" yazıyor.",
    ["Pansiyonun salonunda kal", null, "Bir okey takımı, bir soba, üç yabancı aile. Akşama kadar dördüncü oldun. Yağmur dinince kimse fark etmedi.", "m8"],
    ["Yine de çık", null, "Sırılsıklam. Sokakta senden başka bir köpek, bir de sen. Köpek sana baktı: \"Sen de mi?\" Birlikte yürüdünüz.", "m7 s-1 e-6"]),
  S("sinirda", "sinir", "Pasaport kuyruğu. Memur ekrana baktı, sana baktı. Ekran bir şey söylüyor; memur söylemiyor.",
    ["Gülümse", null, "\"Ne kadar kalacaksınız?\" \"Param bitene kadar.\" Damga indi. \"O zaman kısa,\" dedi.", "m7"],
    ["Dönüş biletini göster", null, "\"Dönüşü olan gitsin,\" dedi memur. Damga indi. Mürekkebi kokladın; ülke kokuyordu.", "m6"]),
  S("para", "", "Bankamatik kartı geri vermedi. \"İşleminiz yapılıyor\" yazıyor; yarım saattir yapılıyor.",
    ["Bankaya git, bekle", null, "Görevli kapağı açtı, içinden kart, bir düğme ve bir simit parçası çıktı. \"Simit sizin mi?\" Değildi. Yine de düşündün.", "m2 e-3"],
    ["Cebindekiyle idare et", ["irade", 4], "Üç gün simit, peynir, domates. En iyi üç öğün. Kart geri geldi; restoranlara küsmüştün bile.", "m7 y1", "İlk gün idare ettin. İkinci gün garsona saatini gösterdin. Garson kendi saatini gösterdi: \"Benimki de idare ediyor.\" Bir çorba ısmarladı.", "m4 h-10"]),
  S("oda", "biri", "Rezervasyonda bir karışıklık: iki kişi, bir oda, bir yatak. Resepsiyondaki üzgün; siz değil gibi yapıyorsunuz.",
    ["Koltuk bende", null, "Koltuk kısaydı, gece uzundu. Sabah üstünde {o}'nun battaniyesi vardı. \"Üşümüşsün,\" dedi, bakmadan.", "m5 u5 e-6"],
    ["Yatağı ortadan yastıkla ayır", null, "Sınır çizildi. Gece yastık yere düştü. Sabah ikiniz de yastığı suçladınız.", "m7 u4"],
    ["Resepsiyona baskı yap", ["karizma", 4], "Bir oda daha çıktı: çatı katı, yıldızlı. {o} \"ben orayı alırım,\" dedi. Kahvaltıda rüyalarınızı anlattınız.", "m6 u3", "\"Bayram,\" dedi resepsiyondaki. Bayram değildi. Adamın adıymış.", "m4 u2"]),
  S("kaybolduk", "biri", "Harita {o}'da. Aynı fırının önünden üçüncü geçiş. Fırıncı el sallamaya başladı.",
    ["\"Harita sende kalsın\"", null, "Bir sokak daha, bir sokak daha: küçük bir meydan, bir çınar, iki sandalye. Haritada yok. {o} haritayı katladı: \"Bulduk işte.\"", "m10 u5"],
    ["\"Ver bakayım\"", ["zihin", 4], "Ters tutuyormuş. Söylemedin. \"Şu taraf galiba,\" dedin. {o} sana baktı: \"Ters tutuyordum, değil mi?\"", "m6 u3 z1", "Sen de ters tuttun. Fırıncı iki poğaça getirdi.", "m7 u3 h-15"]),
  S("sessiz", "biri", "Akşam yemeği. {o} ile iki gündür birliktesiniz; laf bitti. Garson mumu yaktı, gitti.",
    ["Susmaya devam et", null, "On dakika. Sonra ikiniz de aynı anda \"şu\" dediniz, aynı anda sustunuz, aynı anda güldünüz. Laf bitmemiş; dinleniyormuş.", "m8 u6"],
    ["\"En çok neden korkarsın?\"", ["karizma", 4], "Düşündü, söyledi. Burada yazmaz. Sen de söyledin. Mum bitti, masa kalktı, siz oturdunuz.", "m9 u8 y1", "\"Hesaptan,\" dedi {o}. Hesap geldi. Haklıymış.", "m6 u2 p-20"]),
  S("yalniz", "tek", "Tek kişilik masa. Garson karşı sandalyeyi aldı, götürdü. Sonra geri getirdi: \"Çantanız otursun.\"",
    ["Çantayla ye", null, "Çanta iyi dinledi. Yan masadaki yaşlı çift sana tatlı yolladı, yanında bir not: \"Biz de kırk yıl önce ayrı masalardaydık.\"", "m8 h-15"],
    ["Yan masaya sor: \"Tuz var mı?\"", ["karizma", 3], "Tuz geldi, sohbet geldi, sandalyen öbür masaya gitti. Gece ikide beş kişiydiniz.", "m11 l0", "Tuz geldi. Yalnız tuz. İyi tuzdu.", "m4"]),
  S("cocukla", "cocuk", "{c} otobüsten inmeden sordu: \"Eve ne zaman gidiyoruz?\" Daha inmediniz.",
    ["\"Denizi görünce\"", null, "Gördü. Bir saat konuşmadı. Akşam: \"Buraya taşınabilir miyiz?\"", "m10 !cocuk"],
    ["Kovayı küreği eline ver", null, "Bir kale yaptı, içine seni oturttu, kapıyı kapattı. \"Buradan çıkma,\" dedi. Çıkmak isteyen kim.", "m11 !cocuk"]),
];
/** Moments whose words say what time it is; all others come by day. */
export const SAATI: Record<string, number> = {
  elektrik: 1230, ruzgar: 1175, ada: 1235, begonvil: 565, balon: 300, magara: 1290, ova: 1275, dugun: 1210, sezlong: 390, animasyon: 1300, bufe: 1160, bulvar: 1130, mantar: 540,
  mola: 900, sessiz: 1215, yalniz: 1205,
};
export const KART_SAHNE = {
  t: "Dönmeye bir gün var. Köşede dönen bir kartpostal rafı, bir pul makinesi, ipe bağlı bir kalem. Kime?",
  yolla: "Yazdın, bir cümle; ikinci cümle sığmadı. {ye} yola çıktı. Sen ondan önce varırsın.",
  hicbiri: ["Kimseye", "Rafı bir tur döndürdün. Kart almadın. Kalem ipinde sallanıyor."],
  geldi: "Kartın geldi! Üstünde {yer}, arkasında sen: \"{kart}\" Sen çoktan döndün; kart daha yeni. Dolaba astım.",
};
export const ACENTE = {
  ad: "Rüzgâr Turizm", alt: "Yokuş Han'ın altı. Camda güneşten solmuş bir palmiye, tezgâhta Nalan Hanım: iskeleden öteye geçmemiş, bütün tarifeleri ezbere biliyor.",
  kapali: "Camda bir karton: \"Döneceğim.\" Yanına biri yazmış: \"Biz de.\"",
  not: "Bileti Nalan keser, servis kapıdan kalkar: hafta sonu cumartesi sekizde, ötekiler iki gün sonra sekizde.",
  kesti: "Nalan Hanım bileti kesti, deldi, üfledi. \"Dönünce anlat,\" dedi. \"En çok yolu anlat.\"",
  soz: "Yolculuk · {yer}",
  iptal: "Nalan Hanım bileti geri aldı, kestiği yerden bantladı. {tl} geri verdi: \"Kalanı üzüntü payı.\"",
  gelmez: ["{n} takvimine baktı: \"Çok isterdim. İsterdim ama.\" Yalnız çıkıyorsun; yanındaki koltuk çantanın.", "{n}: \"O hafta teyzem geliyor.\" Teyzesi bir haftadır burada. Yalnız çıkıyorsun."],
  gelir: ["{n} bavulunu çoktan indirmiş. \"Ne zaman soracaksın diye bekliyordum,\" dedi.", "{n}: \"Bir şey getireyim mi?\" Getirdi: bir liste, iki termos, üç kazak."],
  kacti: "Servis sekizde kalktı. Nalan Hanım arkasından el sallamış; sana sandı. Biletin yarısı yandı: {tl} geri.",
};
export const PASAPORT = {
  ad: "Pasaport", alt: { eski: "Polis Merkezi'nde bir gişe, bir parmak izi makinesi, bir fotoğraf: gülme.", yeni: "Muhtarlığın yanındaki nüfus gişesi. Numara al, otur, parmağını hazırla. Fotoğrafta gülme." },
  uzun: 665, kisa: 267, // the fee and the booklet in the lira of 2017: ten years, one year
  verdi: "Parmak izin alındı, on parmak; biri direndi. \"Bir haftaya kapınızda,\" dedi memur. Fotoğrafına baktı, bir şey demedi.",
  geldi: "Pasaportun geldi. Bordo, düz, boş. Boş sayfalarına bir baktın; onlar da sana.",
  asker: "Memur ekrana baktı: \"Önce askerlik şubesi.\" Ekran da öyle diyormuş.",
  yasak: "\"Yurt dışı çıkış yasağınız var,\" dedi memur. \"Mahkeme kalkınca gelin.\"",
  var: "geçerli: {t}",
};
export const VIZE = {
  ad: "Vize dosyası", not: "{avro} avro ve otuz sekiz kâğıt: banka dökümü, işten yazı, sigorta, iki fotoğraf, bir umut. On beş gün.",
  verdi: "Dosya kalındı; memur bir kere açtı, bir kere kapattı. \"Bekleyin,\" dedi. En uzun kelime.",
  tamam: "Vizen çıktı! Pasaportta yarım sayfa: yeşil, parlak, çok ciddi. {t} gününe kadar.",
  ret: "\"Ziyaretinizin amacı ve koşulları güvenilir bulunmadı.\" Bir kâğıt, bir çarpı. Amacın dondurmaydı.",
};
export const ANAHTAR = {
  t: "Servis kapıda. Anahtar elinde. {ne} Kime bırakıyorsun?",
  kimse: ["Kimseye; paspasın altına", "Paspas biraz kabarık durdu. Bütün mahalle bilir o kabarığı."],
  birak: "{n} anahtarı aldı, cebine koydu, cebine vurdu: \"Gözün arkada kalmasın.\"",
  iyi: "{n} anahtarı geri verdi. Ev havalanmış, {ne}masada bir tencere var; kapağı bantlı.",
  kotu: "Ev kapalı kalmış, kokuyor. {ne}Paspasın altındaki anahtar yer değiştirmiş; ya da sana öyle geldi.",
};
export const DONUS = [
  "Servis Daramcık'a indi. Meydan küçülmüş mü, sen mi büyümüşsün, belli değil. Rıza Usta çayı görmeden koydu.",
  "Döndün. Bavulda kum, cebinde bir bilet, yüzünde başka bir yerin güneşi. İlk gören \"nereden\" demedi; anladı.",
  "Kapıyı açtın. Ev seni bir an tanımadı, sonra buzdolabı homurdandı: tamam, evdesin.",
];
