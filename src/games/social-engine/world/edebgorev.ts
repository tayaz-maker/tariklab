// What the twelve want of the player, in words: a giant across the water, a seal for one day, three shoes before a door, a night with a lamp in one's hand,
// a stone in a park, three evenings over a board, a portrait under a pillow, a letter in a work-basket, an envelope with an hour on it, a pavement; and a tale
// of forty nights. Every one of them has more than one way out, each of which pleases one and offends another, and "no" is an answer too. The small letters
// are those of world/nizam.ts (l: between the two of them). It comes after the first screen (core/late.ts).
import type { Sahne } from "./oyun.ts";
import type { Way } from "./nizam.ts";

const S = (id: string, t: string, ...ways: Way[]): Sahne => ({ id, t, ways });

export interface Gorev {
  /** What it is called on the page, and what is being waited for at each step. */
  ad: string;
  bekler: Record<string, string>;
  adim: Record<string, Sahne>;
}
/** {n} whoever it is about; {ipucu} what is to be seen before a door; {kim} somebody close. */
export const GOREVLER: Record<string, Gorev> = {
  kihano: {
    ad: "Karşı tepedeki dev", bekler: { sefer: "Cumartesi, ilk vapur; iskelede ol." },
    adim: {
      dev: S("dev", "Kihano Bey parmağını karşı kıyıya uzattı. Tepede beyaz, üç kollu bir şey dönüyor. \"Kırk gündür el sallıyor,\" dedi. \"Kimse selamını almadı.\"",
        ["\"O bir rüzgâr santrali\"", null, "\"Santral,\" dedi, deftere yazdı. \"Demek adı bu.\" Altına bir mızrak çizdi.", "l-2 !sus"],
        ["\"Ne zaman gidiyoruz?\"", null, "\"Cumartesi. İlk vapur.\" Elini omzuna koydu. El hafifti, omuz ağırlaştı.", "l8 m4 !sefer"],
        ["\"Selamını alsak yeter mi?\"", ["karizma", 5], "Düşündü, şapkasını çıkardı, üç kere salladı. Kollar bir tur daha döndü. \"Aldı,\" dedi. \"Ama yakından görmek ister.\" Cumartesi, ilk vapur.", "l12 m6 !sefer", "\"Uzaktan selam korkağın selamıdır,\" dedi. Cumartesi, ilk vapur.", "l5 !sefer"]),
      sefer: S("sefer", "Tepe. Yakından çok büyük, çok beyaz, çok sessiz. Kihano Bey tencere kapağını kaldırdı. Sadık köfteleri açtı: \"Düşman karşısında aç durulmaz.\"",
        ["Yanında dur", null, "Koştu, durdu, elini kuleye koydu. \"Titriyor,\" dedi. \"O da korkuyormuş.\" Sırtını sıvazladı. Dönüşte üçünüz de el salladınız; o da salladı.", "l16 m12 y6 e-22 h18 !dost"],
        ["\"Yeter Ali Bey, eve gidelim\"", null, "Durdu. İlk defa kendi adını duymuş gibiydi. \"Rüzgâr santrali,\" dedi. \"Elbette.\" Vapurda denize baktı; deniz de ona sıradan bir deniz gibi baktı.", "l-6 y-2 e-16 !akil"],
        ["\"Bakın, teslim oluyor!\"", ["maske", 5], "Tam o anda rüzgâr kesildi. Üç kol indi. Kihano Bey şapkasını çıkardı: \"Merhamet galibin borcudur.\" Rüzgâr kesilmese ne diyecektin, onu hiç bilmeyeceksin.", "l14 m10 t2 e-18 !oyun", "Kollar hızlandı. \"Teslim olan böyle dönmez,\" dedi. Sana değil, rüzgâra gücendi.", "l2 m3 e-18 !dost"]),
    },
  },
  sadik: {
    ad: "Bir günlük mühür", bekler: { dava: "Yarın on birde Selvili Muhtarlığı.", bufe: "Necdet'in dönmesi bekleniyor." },
    adim: {
      muhur: S("muhur", "Muhtar Necdet yarın dişçide. Sadık önlüğünü düzeltti. \"Bir gün,\" dedi. \"Bir günlük mühür. Davulun sesi uzaktan hoş gelir; bir de yakından duyayım.\"",
        ["\"Bu iş bize düşmez\"", null, "\"Dervişin fikri neyse zikri de odur,\" dedi. Fikri mühürdü.", "l-4 !sus"],
        ["Necdet'e Sadık'ı öner", ["karizma", 4], "Necdet güldü, sonra gülmeyi bıraktı. \"Bir gün,\" dedi. \"Mühür çekmecede, çekmece kilitli, kilit bozuk.\"", "l12 !muhtar", "Necdet \"köfteciye mühür?\" dedi. Akşama kadar başka kimse bulamadı.", "l9 !muhtar"],
        ["\"Ben otururum yanında\"", null, "\"Bir elin nesi var,\" dedi. Necdet ikinize birden bir mühür verdi; yarısı kimin, söylemedi.", "l10 !muhtar"]),
      dava: S("dava", "Masada mühür, arkasında Sadık, karşısında iki komşu. \"Borcumu ödedim,\" diyor biri, yemin ediyor. Yemin ederken şemsiyesini öbürüne tutturuyor: \"Şunu bir tut.\"",
        ["Karışma, Sadık'a bak", null, "Sadık şemsiyeye baktı, tarttı, açtı. Paralar yağdı. \"Ödemiş,\" dedi, \"şemsiyeyi tuttuğu kadar.\" Oda bir süre sustu; sonra herkes kendi şemsiyesine baktı.", "l10 m9 i1 !iyi"],
        ["Kulağına fısılda: şemsiye", ["zihin", 4], "\"Biliyorum,\" dedi fısıltıyla. \"Köfte de öyle ağır olur, içinde bir şey varsa.\" Açtı; paralar yağdı.", "l7 m6 i2 !iyi", "Yanlış duydu: \"Şemsiye mi? Hava açık.\" Karar yarına kaldı. İki komşu da teşekkür etti; kimse kazanmamıştı.", "l2 !orta"],
        ["\"İkisi de haklı,\" de", null, "\"İkisi birden haklı olmaz,\" dedi biri. \"Sen de haklısın,\" dedi Sadık. Akşama bütün mahalle haklıydı, kimsenin işi görülmemişti.", "l3 m4 i-1 !orta"]),
      bufe: S("bufe", "Necdet döndü, defteri açtı. Altı dava, altı karar. \"Bu adama bir büfe verilir,\" dedi. Yer bir tane: meydanda. Kihano Bey'in nöbet taşı da orada.",
        ["\"Seyyar kalsın, özgür kalsın\"", null, "\"Yuvarlanan taş yosun tutmaz,\" dedi, yutkundu. \"Ben o yosunu merak ediyordum.\" Tezgâh tekerlekte kaldı.", "l-8 y1 !seyyar"],
        ["İmza ver", null, "Sadık kendi ruhsatına mührü kendi basmak istedi; vermediler. Büfenin adını koydu: \"Vaat\". Kihano Bey'in taşı şimdi tezgâhın altında; Kihano Bey iki gün büfeye selam vermedi.", "l16 m8 !bufe !kustu"],
        ["\"Taş da yerinde kalsın\"", ["karizma", 5], "Büfe bir adım sola kaydı, taş yerinde kaldı. Kihano Bey büfeyi koruyor, Sadık Kihano Bey'i doyuruyor; anayasa bundan ibaret.", "l14 y5 m9 !bufe", "\"Taşa ruhsat yok,\" dedi Necdet. Taş gitti, büfe geldi. Kihano Bey iki gün büfeye selam vermedi.", "l10 !bufe !kustu"]),
    },
  },
  sahin: {
    ad: "Üç ayakkabı", bekler: {},
    adim: {
      iz: S("iz", "Fener'in üçüncü katı boş. Boş dairenin kapısında üç ayrı iz var. {ipucu} Şahin Bey kenara çekildi: \"Bu sefer sen bak. Ben bildim.\"",
        ["\"Üç kişi oturuyor\"", null, "Şahin Bey gözlerini kapattı. \"Üç ayakkabı,\" dedi. \"Ayağı sayan yok.\" Yine de kapıyı çaldı.", "l-1 !kapi"],
        ["\"Bir kişi. Yaşlı, yalnız\"", null, "\"Nasıl bildin?\" dedi. Bunu ilk defa o sordu. Kapıyı çaldı; içeride bir çay kaşığı durdu.", "l14 m8 i1 !kapi !bildin"],
        ["\"Boş. Tesisatçı gelmiş\"", null, "\"Gelmiş olsaydı su akardı,\" dedi. Kapıyı çaldı. Su akmıyordu; biri nefesini tutuyordu.", "l1 !kapi"]),
      kapi: S("kapi", "Kapıyı yaşlı bir adam açtı: İhsan Bey, eski ciltçi. Bu ev geçen yıla kadar onunmuş; kirayı ödeyemeyince çıkmış. Anahtarı vermiş, alışkanlığı verememiş. \"Gece geliyorum,\" dedi. \"Işık yakmıyorum.\"",
        ["\"Biz bir şey görmedik\"", null, "Şahin Bey büyüteci cebine koydu. \"Rapor: izler belirsiz.\" Hayatında ilk defa belirsiz bir şey yazdı; kalemi bile şaşırdı.", "l4 y9 m6 !sustu"],
        ["Ev sahibiyle konuş", ["karizma", 5], "Ev sahibi önce düşündü, sonra Şahin Bey'e baktı, sonra daha hızlı düşündü. \"Yarı kira,\" dedi, \"bir de kitaplığımı ciltlesin.\" İhsan Bey ışığı yaktı.", "l8 y12 m10 i2 !ikna", "Ev sahibi kilidi değiştirdi, kibarca. İhsan Bey o gece Sahaf Pasajı'nda, kendi ciltlediği kitapların arasında uyudu. Nurettin Bey ertesi sabah oraya bir masa koydu.", "l2 y2 !cikti"],
        ["Raporu eksiksiz yaz", null, "Eksiksiz yazdı: kapı, anahtar, çay kaşığı. Şirket teşekkür etti, İhsan Bey kutularını indirdi. Şahin Bey o gece hiç konuşmadı; bu da rapora girmedi.", "l10 y-9 i1 p60 !delil"]),
    },
  },
  vedat: {
    ad: "Gece nöbeti", bekler: { rapor: "Sabah Dr. Vedat defteri açacak." },
    adim: {
      nobet: S("nobet", "Dr. Vedat'ın çantası omzunda, nefesi önünde. \"Kıraathanenin çatı katında ateşi kırka vurmuş biri var,\" dedi. \"Tek elim yetiyor, ama o elin de feneri tutması lazım.\"",
        ["\"Bu gece olmaz\"", null, "\"Anladım,\" dedi. Anladığı için kızamadı; merdiveni yalnız çıktı.", "l-6 !hayir"],
        ["Feneri al, git", null, "Sabaha kadar: bez, su, bez. Yatan Raşit'ti. Dörde doğru ateşi düştü; ondan önce konuştu.", "l14 y9 e-34 h14 !gitti"],
        ["Şükran Hanım'ı uyandır", ["karizma", 4], "Şükran Hanım hırkasını ters giydi, merdiveni doktordan önce çıktı. \"Otuz yıl bunu yaptım,\" dedi. Sen çay demledin; sabaha kadar üç kişiydiniz. Raşit uykusunda konuştu.", "l10 y6 e-18 !gitti", "Şükran Hanım kapıyı açmadı; açsa kızacaktı, kızmamak için açmadı. İkiniz çıktınız. Yatan Raşit'ti; uykusunda konuştu.", "l9 y5 e-30 !gitti"]),
      rapor: S("rapor", "Dr. Vedat defteri açtı. \"Baştan yazalım. Kaçta çıktık, ne içti, ne dedi.\" Raşit gece üç şey söylemişti: bir ad, bir bahçe, bir taş.",
        ["\"Sayıkladı, o kadar\"", null, "\"Sayıkladı,\" yazdı. Nokta koydu. Noktaya biraz baktı.", "l4 y2 !biliyor"],
        ["Üçünü de söyle", null, "Yazdı: Münir, park, taş. Akşam Şahin okudu, \"hah,\" dedi. Defteri kimse çalmadı, ama o cümle evden çıktı.", "l8 y-6 !biliyor !yayildi"],
        ["\"Siz de duydunuz doktor\"", ["zihin", 4], "Kalemi bıraktı. \"Duydum,\" dedi. \"Hekim duyduğunu yazmaz, taşır. Sen karar ver; ben defteri kapatıyorum.\"", "l12 y7 !biliyor", "\"Ben fenerle uğraşıyordum,\" dedi. Fener sendeydi. İkiniz de bunu konuşmadınız.", "l3 !biliyor"]),
    },
  },
  rasit: {
    ad: "Dokuzuncu taş", bekler: { tas: "Amısulu Parkı'nda bir taş yerinden oynamış." },
    adim: {
      tas: S("tas", "Parkta on dört taş var. Dokuzuncusu yerinden oynamış. Altında bir kese: Emanetçi Münir'in, üstünde kendi mührü. Karşıda karakolun ışığı yanıyor; arada yirmi adım.",
        ["Yerine koy, üstünü ört", null, "Taş yerine oturdu. On dört. Elini pantolonuna sildin; el temizdi.", "y-2 !sakla"],
        ["Keseyi Münir'in kapısına bırak", ["sokak", 5], "Münir sabah kapıyı açtı, keseye baktı, sokağa baktı, saymadı. Kapıyı kapattı; sonra biraz aralık bıraktı.", "y8 i1 !iade", "Münir penceredeydi. Seni gördü, keseyi aldı, bir şey demedi. Akşama herkes onun ne demediğini biliyordu.", "y5 i-2 H4 !iade"],
        ["Keseyi Raşit'e götür", null, "Keseyi masaya koydun. Raşit masaya değil, sana baktı. \"Nihayet,\" dedi. Bir aydır ilk defa oturdu.", "l12 y4 !konus"],
        ["Karakola götür", null, "Pertan Bey keseyi açmadı bile. \"Nerede bulduğunuzu sormuyorum,\" dedi. \"Kih. Siz söylemeden önce ben çay söyleyeyim.\"", "y-1 !ihbar"]),
      itiraf: S("itiraf", "Raşit pencereyi açtı, kapattı. \"Gitsem,\" dedi, \"kapıda ne diyeceğim? 'Buyurun, ben geldim' mi?\"",
        ["\"Ne zaman istersen\"", null, "\"Zaman,\" dedi. Keseyi yatağın altına koydu. Taşın altından çıkmıştı; şimdi kendisinin altındaydı.", "l4 !bekler"],
        ["\"Kapıya kadar gelirim\"", null, "Kapıya kadar gittiniz. Durdu, sana değil kapıya \"ben yaptım,\" dedi; içeride bir daha dedi. İkincisi daha kolaymış. Pertan Bey ayağa kalktı, kıkırdamadı.", "l20 y14 m4 !itiraf"],
        ["\"Münir seni affetmiş,\" de", ["maske", 5], "Affetmemişti. Raşit inandı, gitti, keseyi uzattı, özür diledi. Münir şaşkınlıktan affetti. Yalan bazen erken kalkar.", "l12 y4 !iade", "\"Affetmez,\" dedi. \"Ben olsam ben de affetmem.\" Perdeyi çekti.", "l-6 !bekler"]),
    },
  },
  pertan: {
    ad: "Üç akşam, bir tahta", bekler: { ikinci: "Akşam yedi buçukta, kıraathanenin önünde.", ucuncu: "Son akşam: yedi buçukta, kıraathanenin önünde." },
    adim: {
      birinci: S("birinci", "Pertan Bey beyaz atı oynattı. \"Sizin sıranız,\" dedi. \"Bu arada, gece yürüyüşü sever misiniz? Ben severim. Kih. Kimseyle karşılaşmam, hep birilerini görürüm.\"",
        ["Sus, oyna", null, "Oynadın. \"Güzel hamle,\" dedi. Tahtaya bakmıyordu.", "!puan1"],
        ["\"Kimi gördünüz?\"", ["zihin", 5], "Bir an durdu. Soruyu o soracaktı. \"Bir pencere,\" dedi, piyonunu geri aldı.", "m4 !puan2", "\"Siz kimi gördünüz?\" dedi. Soru sana döndü, şapkasını astı, oturdu.", "!puan0"],
        ["\"Geceleri uyurum\"", ["maske", 5], "\"Ne güzel,\" dedi. İnandı ya da inanmayı oynadı; ikisi aynı kareye basıyor.", "!puan2", "\"Kaçta?\" dedi. Düşündün. Düşünmen uzun sürdü; o da saatine baktı.", "!puan0"]),
      ikinci: S("ikinci", "İkinci akşam. Filini köşeye çekti, çayını sana itti. \"Bir adam tanıyorum,\" dedi. \"Yapmamış, ama yapmış gibi yürüyor. Bir adam daha tanıyorum; tersi. Siz hangisine benziyorsunuz?\"",
        ["\"Çaya\"", null, "\"Kih!\" Masaya vurdu. Taşlar titredi, şahı devrildi. Geri koyarken bir kare ileri koydu; gördün.", "m5 !puan1"],
        ["Şahı yerine geri koy", ["sokak", 4], "\"Dikkatlisiniz,\" dedi. Bu sefer kıkırdamadı.", "i1 !puan2", "Yanlış kareye koydun. \"Orası değildi,\" dedi. \"Ama orayı seçtiniz.\" Deftere bir şey yazdı.", "!puan0"],
        ["\"İkisi de size benziyor\"", ["karizma", 6], "Sustu. Uzun bir susma; içinde bir çocukluk vardı. \"Oyun,\" dedi, \"şimdi başladı.\"", "l10 !puan2", "\"Bana mı? Kih kih.\" Güldü, güldü. Gözü gülmedi.", "l-3 !puan0"]),
      ucuncu: S("ucuncu", "Üçüncü akşam. Tahtada dört taş kaldı. \"Şimdi açık konuşalım,\" dedi. \"Raşit Bey'in komşususunuz. Komşular duyar. Ne duydunuz?\"",
        ["\"Hiçbir şey\"", null, "\"En sevdiğim cevap,\" dedi, \"içinde yer çok.\" Şahını kendi eliyle yatırdı. \"Berabere sayılır. Ben öyle sayarım.\"", "l3 !bitti"],
        ["\"Elinizde hiçbir şey yok\"", ["zihin", 6], "Kahkaha atacaktı, atmadı. \"Yok,\" dedi. \"Üç akşamdır biri söylesin diye bekliyorum. Rahatladım.\" Dosyayı açtı: boş kâğıt. Birini sana verdi, hatıra.", "l16 m9 i2 !bitti !yendin", "\"Var efendim,\" dedi. \"Siz varsınız.\" Bu sefer kıkırdamadı.", "l-4 H3 !bitti"],
        ["Raşit'i anlat", null, "Anlattın. Not almadı, çayını bitirdi. \"Keşke kendisi söyleseydi,\" dedi. \"Böyle olunca tadı kaçıyor.\" Ertesi sabah çatı katının ışığı yanmadı.", "l6 y-12 !bitti !ihbar"]),
    },
  },
  celasun: {
    ad: "Yastığın altındaki", bekler: { sonra: "Celâsun bavulunu topluyor." },
    adim: {
      portre: S("portre", "Celâsun kapıda, yüzü kâğıt. \"Merve Hanım'ın konuk odasında kalıyordum,\" dedi. \"Bugün yatakları değiştiriyorlar. Yastığın altında bir portre var. Bulunursa… Bulunmasın.\"",
        ["\"Bu senin işin\"", null, "\"Elbette,\" dedi. Dik durdu. Öyle dik durdu ki içinden bir şey geçti; onu da gördü.", "l-6 !bulundu"],
        ["Naile Hanım'a söyle, o alsın", ["karizma", 4], "\"Ben demiştim o yastık kabarık diye,\" dedi Naile. Önlüğünün cebinde indirdi. Portreye bir kere baktı: \"Yakışıklıymış,\" dedi, \"ama kısa.\"", "l12 m6 !kurtardi", "Naile \"hangi yastık?\" diye yüksek sesle sordu. Merve Hanım \"evet, hangi yastık?\" diye daha alçak sesle.", "l-6 !bulundu"],
        ["Sessizce gir, kendin al", ["sokak", 5], "Kapı aralık, oda boş, yastık yerinde. Portre avucundan küçük; içindeki adam sana da \"dik dur\" der gibi baktı.", "l14 m8 H1 !kurtardi", "Merve Hanım koltuktaydı. \"Kapı açıktı,\" dedin. \"Evet,\" dedi, \"ben açık bıraktım.\"", "l2 i-2 H3 !bulundu"],
        ["Merve Hanım'dan iste", null, "Portreyi çekmecesinden çıkardı; sabah bulmuş zaten. \"Alın,\" dedi. \"Bir iyilik sayılır. Ne zaman isteyeceğimi ben de merak ediyorum.\"", "l10 !kurtardi !borc"]),
      sonra: S("sonra", "Celâsun'un bavulu gerçekten küçükmüş. \"Kovulmadım,\" dedi. \"Çıktım. İki dakika erken çıktım.\"",
        ["\"Otur, bir çay iç\"", null, "İçti. Bardağı dik tuttu. \"Buradan yukarısı neresi?\" dedi. Gösterdin: kütüphane, merdivenin üstü. Ertesi hafta kapıda bir kâğıt vardı: \"Celâsun Hoca. Ücret: verebildiğiniz.\"", "l10 y4 !kurs"],
        ["Kütüphanede ders vermesini öner", ["karizma", 4], "İki hafta sonra kapıda bir kâğıt: \"Celâsun Hoca. Matematik, tarih. Ücret: verebildiğiniz.\" İlk öğrenci bir marangozdu: babası.", "l16 y9 m8 !kurs", "\"Sadaka mı bu?\" dedi. Değildi. Anlatman üç gün sürdü, kabul etmesi üç hafta.", "l4 !kurs"],
        ["Babasının dükkânına götür", null, "Baba oğul bir masanın iki yanında durdular. Masayı baba yapmıştı; ilk defa oğlan da dokundu. \"Ayağı sallanıyor,\" dedi. Rendeyi baba uzattı.", "l8 y10 m6 !marangoz"]),
    },
  },
  celil: {
    ad: "Karşı kıyının ışığı", bekler: { parti: "Cumartesi, dokuzdan sonra, Tepe Apartmanı.", bulusma: "Papatya cumartesi gelecek.", haber: "Papatya'ya giden zarf yolda." },
    adim: {
      davet: S("davet", "Kapının altında krem rengi bir zarf. İçinde tek satır: \"Cumartesi, dokuzdan sonra. C. Y.\" Bütün apartmana gelmiş; bir tek seninkinde adın yazılı.",
        ["Rafa koy", null, "Zarf rafta güzel durdu. Cumartesi gecesi camların sesini duydun; zarf da duydu.", "!sus"],
        ["Cumartesiyi ayır", null, "Ajandaya yazdın. \"Kravat\" diye de yazdın, altına bir soru işareti.", "m3 !gelecek"]),
      parti: S("parti", "Kırk kişi, üç oda, bir avize. Herkes Celil Bey'i anlatıyor: kimine göre pilot, kimine göre padişah torunu. Pencerenin önünde biri tek başına duruyor; bardağı dolu, ışığa bakıyor.",
        ["Kalabalığa karış", null, "Bir tabak, iki sohbet, üç söylenti. Çıkarken biri elini sıktı: \"Geldiğin için sağ ol aziz dostum.\" Ev sahibiymiş.", "m8 h-30 t1 e-12 l2"],
        ["Pencerenin önüne git", null, "\"Güzel parti,\" dedin. \"Öyle diyorlar,\" dedi. \"Ben hiç katılmadım.\" Işığı gösterdi: yeşil, karşı kıyıda, yanıp sönüyor. \"Orada biri oturuyor. Adı Papatya.\"", "m6 l14 h-20 e-12 !papatya"],
        ["Dans et", ["maske", 4], "Avizenin altında kırk kişi yer açtı. Celil Bey pencereden döndü, ilk defa kalabalığa baktı, gülümsedi; sonra yine ışığa. \"Papatya da böyle dans ederdi,\" dedi.", "m13 t3 i1 h-20 e-20 l6 !papatya", "Avizeye çarptın. Avize de dans etti; kırk kişi ikinizi birden alkışladı.", "m6 t2 h-20 e-16 l3"]),
      isik: S("isik", "Celil Bey suya bir taş attı. \"Ona beş yıl önce yazdım,\" dedi. \"Cevap gelmedi. Gelmeyince ev aldım, sonra daha büyük bir ev; görsün diye. Bir tek o gelse aziz dostum, kırkını da yollarım.\"",
        ["\"Gelmez, Celil Bey\"", null, "\"Gelmez,\" dedi. Kelimeyi ağzında tuttu, tattı, yutmadı. O hafta parti olmadı, sonraki hafta da. Işık yandı söndü; kimse saymadı.", "l-4 y2 !vazgec"],
        ["\"Karşıya geçer, sorarım\"", null, "Karşı iskelede küçük bir çiçekçi. Papatya seni dinledi. \"Mektup mu?\" dedi. \"Bana beş yıldır mektup gelmedi. Ben de unuttu sandım.\"", "l8 e-14 p-6 !sordu"],
        ["\"Postacıya sordun mu?\"", ["zihin", 4], "Durdu. \"O zamanlar evlerine Naile adında bir kadın bakardı,\" dedi. \"Mektubu kapıdan o alırdı.\" İkiniz de aynı anda sustunuz.", "l10 !naile", "\"Postacılar dürüsttür,\" dedi. Suya bir taş daha attı; taş da dürüsttü.", "l3"]),
      bulusma: S("bulusma", "Kırk kişi yok bu sefer; iki sandalye var. Papatya kapıda, elinde beş yıllık bir zarf. \"Geç geldi,\" dedi. \"Ben de.\" Celil Bey'in elinde iki bardak vardı; ikisini de ne yapacağını bilemedi.",
        ["Sessizce çık", null, "Kapıyı arkandan çektin. Sabah pencerenin ışığı sönüktü, karşı kıyınınki de. İkisi de uyumuş.", "l18 y8 m10 !yeni"],
        ["\"Bir de adını söyle,\" de", null, "\"Adım Celal,\" dedi. \"Celal Katık.\" Papatya güldü: \"Biliyorum. Zarfın arkasında yazıyor.\" Beş yıldır yazıyormuş.", "l22 y10 m12 !yeni"],
        ["Bardakları elinden al", ["karizma", 3], "Elleri boş kaldı; boş eller birbirini daha kolay buluyor. Sen iki bardağı da içtin.", "l20 m12 h-6 !yeni", "Bardağın biri düştü. Üçünüz de eğildiniz; en iyi konuşma yerde oldu.", "l16 m9 !yeni"]),
      soru: S("soru", "Komiser Kenan kapıda. \"Tepe Apartmanı'ndaki partiler,\" dedi. \"Şişeler nereden geliyor, duydun mu?\"",
        ["\"Ben gazoz içtim\"", null, "\"Gazoz,\" dedi Kenan, yazdı. Kalem bile inanmadı, ama yazdı.", "l6 y-1"],
        ["Bildiğini anlat", null, "Anlattın. Ertesi hafta iki kamyon geri döndü. Celil Bey cezayı ödedi, sana yine \"aziz dostum\" dedi. En çok o dokundu.", "l-16 i3 y1 !vergi"],
        ["\"Kendisine sorun, saklamaz\"", ["karizma", 4], "Sordu. Celil Bey saklamadı; ödemediği vergiyi ödedi, makbuzu çerçeveletti. \"İlk defa bir kâğıtta gerçek adım var,\" dedi.", "l8 y6 !vergi", "Sordu. Celil Bey \"ithalat\" dedi. Kenan not aldı; not kalındı.", "l-4"]),
    },
  },
  naile: {
    ad: "Sepetin dibi", bekler: { hesap: "Celil Bey ile Naile Hanım konuşacak." },
    adim: {
      mektup: S("mektup", "Naile Hanım yumağı çözdü. Sepetin dibinden bir zarf çıktı: pulu beş yıllık, ağzı kapalı, üstünde \"Papatya\". \"Ben demiştim,\" dedi, \"o çocuktan ona yâr olmaz diye. Kendi kendime demiştim. Mektuba sormadım.\"",
        ["\"Sepette kalsın\"", null, "Yumağı yine üstüne sardı. Bu sefer daha sıkı.", "l6 y-3 !kaldi"],
        ["\"Neden sakladın?\"", null, "\"Kız gidecekti,\" dedi. \"Ev sessiz kalacaktı. Sessizlikten korktum.\" Zarfı sana verdi. \"Sahibine sen götür. Ben götürürsem anlatırım.\"", "l14 y8 !gitsin"],
        ["Zarfı Celil Bey'e götür", null, "Celil Bey kendi yazısını tanıdı. Açmadı, tarihini okudu. \"Demek gitmemiş,\" dedi. Beş yıldır ilk defa derin bir nefes aldı; sonra \"kim?\" diye sordu.", "l-10 y3 !celile"]),
      hesap: S("hesap", "Celil Bey mektubu masaya koydu, Naile Hanım'ın karşısına oturdu. İkisi de mektuba bakıyor. Oda senden bir cümle bekliyor.",
        ["Sus", null, "\"Ben demiştim,\" dedi Naile Hanım, sonra ilk defa devam etti: \"Yanlış demişim.\" Celil Bey kalktı, çay koydu. İki bardak.", "l8 y6 !gitsin"],
        ["\"Beş yıl bu, Naile Hanım\"", null, "\"Biliyorum,\" dedi. \"Saydım. Her yumakta saydım.\" Celil Bey başını kaldırdı; ona kızacaktı, kadının ellerini gördü.", "l-6 y3 !gitsin"],
        ["\"Adres hâlâ aynı\"", ["zihin", 3], "İkisi de sana baktı. Naile Hanım önlüğünü çıkardı: \"Vapur kaçta?\" dedi.", "l12 y8 m6 !gitsin", "\"Taşındı sanıyordum,\" dedi Celil Bey. Kimse taşınmamıştı; bir tek mektup taşınmıştı, sepete.", "l4 !gitsin"]),
    },
  },
  merve: {
    ad: "Saat 23.41", bekler: { iyilik: "Merve Hanım'a bir iyilik borcun var." },
    adim: {
      zarf: S("zarf", "Meltem Hoca'nın gözleri kızarık. Bir ekran görüntüsü varmış: müdürü için arkadaşına yazdığı üç cümle. \"Merve Hanım'da,\" dedi. \"'Kullanmam,' dedi. Öyle bir dedi ki.\"",
        ["\"Zamanla unutulur\"", null, "\"Ekran görüntüsü unutmuyor,\" dedi. Haklıydı. İki hafta okula arka kapıdan girdi.", "y-4 !hayir"],
        ["Merve Hanım'dan iste", null, "\"Elbette,\" dedi Merve Hanım, zarfı uzattı ama bırakmadı. \"Bir iyilik,\" dedi. \"Küçük. Zamanı gelince.\" Zarfın iki ucunda iki el; sonra tek el.", "l6 y5 !borc !kurtardi"],
        ["\"Sizinki de bende\"", ["maske", 6], "Yoktu. Kaşının biri, yalnız biri, bir milim kalktı. Zarfı verdi. \"Nihayet,\" dedi, \"bu mahallede oynayacak biri.\"", "l16 i2 m9 !kurtardi", "\"Ne güzel,\" dedi. \"Okuyun o zaman.\" Okuyacak bir şey yoktu; o da bunu çekti.", "l-5 i-3 !yakalandi"],
        ["Gece bürosundan al", ["sokak", 6], "Köşe Han, ikinci çekmece. Zarflar saat sırasında; Meltem Hoca'nınki 23.41'di. Çıkarken kendi adını gördün. Zarfın ince. Şimdilik.", "m6 H3 !kurtardi", "Kilit açıldı, ışık da. Merve Hanım koltuktaydı: \"Kameraya selam verin,\" dedi.", "i-3 H8 !yakalandi"]),
      iyilik: S("iyilik", "Bir mesaj: \"İyiliğin günü geldi. Pazarcı Kâmil için küçük bir söylenti: terazisi hafif. Kahvede söylemeniz yeterli. M.\"",
        ["Söyleme", null, "Söylemedin. Akşam bir mesaj daha geldi: \"Anladım.\" Kelime kısaydı, gece uzadı.", "y6 l-12 !dondu"],
        ["Kahvede söyle", null, "Söyledin. Salı günü Kâmil'in tezgâhında kimse yoktu; terazinin iki kefesi boştu, dengede duruyordu.", "y-12 l10 !soyledi"],
        ["Kâmil'e haber ver", ["zihin", 4], "Kâmil tezgâha bir kâğıt astı: \"Terazim hafifse parası benden.\" O salı kuyruk oldu. Merve Hanım bir demet maydanoz aldı, tarttırdı, ödedi.", "y9 i3 l4 m8 !ters", "Kâmil \"kim demiş!\" diye bağırdı. Kimse dememişti; artık herkes duymuştu.", "y1 l2 !soyledi"]),
      goruntu: S("goruntu", "Telefonun susmuyor. Geçen ay yazdığın bir cümle grupta geziyor; kimin için yazdığın belli. {kim} görmüş.",
        ["Özür dile, uzatma", null, "\"Özür dilerim,\" yazdın. İki kelime. {kim} bir saat sonra bir kelime yazdı: \"Tamam.\" Tamam değildi ama başlangıçtı.", "y5 m-5 !ozur"],
        ["\"Ben yazdım, evet\"", ["irade", 4], "Altına adını yazdın. Grup sustu; kaçan bir şey kalmayınca kovalayan da kalmadı. {kim} \"en azından mertsin,\" yazdı.", "y3 i2 m-1 !mert", "Yazdın, sildin, yazdın. \"Bu mesaj silindi\" üç kere göründü; en çok onu konuştular.", "i-3 m-7 !ozur"],
        ["Merve Hanım'ı anlat", ["karizma", 6], "Zarfları anlattın. O gece on bir kişi \"benimki de mi?\" diye sordu. Sabah Köşe Han'ın önünde bir çuval vardı: zarflar, açılmamış. Üstünde bir not: \"Sıkılmıştım zaten.\"", "i4 m10 l-20 !ifsa", "\"Kanıtın var mı?\" dediler. Vardı; o da onda.", "i-2 m-6 !ozur"]),
    },
  },
  bodrumlu: {
    ad: "Kaldırım", bekler: { ikinci: "Altıyı beş geçe, Çarşı Sokağı.", ucuncu: "Son akşam: altıyı beş geçe, Çarşı Sokağı." },
    adim: {
      birinci: S("birinci", "Bodrumlu kaldırımın ortasında duruyor. Karşıdan Okan Bey geliyor, gazetesinin arkasında. \"Bugün çekilmeyeceğim,\" dedi. \"Siz de tanıksınız. Çekileceğim. Biliyorum.\"",
        ["Karşıdan izle", null, "Üç adım, iki adım, bir. Çekildi. Okan Bey geçti, gazete geçti. Bodrumlu duvara yaslandı: \"Gördünüz mü? Hiçbir şey olmadı. Tam bunu söylemiştim.\"", "l4 !gun"],
        ["Yanında yürü", null, "İki kişi olunca kaldırım doldu. Son anda ikiniz birden çekildiniz; hanginiz önce, onu konuşmadınız.", "l9 m2 !gun !omuz"],
        ["\"Çekilin gitsin, ne olacak\"", null, "\"Ne olacak!\" dedi. \"İki yıldır bunu soruyorum!\" Eve kadar seninle tartıştı. Sen yanında yoktun; yine de kazanamadı.", "l-5 !gun"]),
      ikinci: S("ikinci", "Şapkasını fırçalamış. Cebinde bir kâğıt: \"Bir: bakma. İki: yavaşlama. Üç: özür dileme.\" Okan Bey köşeyi döndü.",
        ["\"Dört: nefes al\"", null, "Aldı. Vermeyi unuttu. Kızardı, çekildi, sonra verdi. \"Dördüncü maddeyi gözden geçireceğim,\" dedi.", "l7 m3 !gun !omuz"],
        ["Kâğıdı al, yırt", ["karizma", 4], "\"Ne yapıyorsunuz!\" dedi, güldü; gülünce çekilmeyi unuttu. Yarım omuz değdi. Okan Bey \"hı\" dedi. Bodrumlu üç gün o \"hı\"yı anlattı.", "l13 m6 !gun !omuz !omuz", "Kâğıdın kopyası varmış. İki tane; biri sana.", "l2 !gun"],
        ["Okan Bey'e önceden söyle", null, "Okan Bey gazeteyi indirdi, yol verdi, \"buyurun efendim\" dedi. Bodrumlu bembeyaz oldu. \"Siz söylediniz,\" dedi sana. \"Bana acıdı.\"", "l-12 !bozdu"]),
      ucuncu: S("ucuncu", "Kâğıt yok, şapka yok. \"Çekilmezsem ne olur?\" dedi. \"İki yıldır düşünüyorum; hep ondan öncesini düşünmüşüm.\" Okan Bey geliyor.",
        ["Hiçbir şey deme", null, "{son}", "l12 m8 y5 !son"],
        ["\"Olacağı kadar olur\"", null, "{son}", "l14 m7 y4 !son"],
        ["\"Ben de hep çekilirim\"", ["irade", 3], "Sana baktı; ilk defa bir itiraz yazmadan. {son}", "l20 m9 y7 !son", "\"Siz mi? Hiç sanmam,\" dedi. Sonra düşündü. {son}", "l13 m6 y4 !son"]),
    },
  },
  sehrazat: {
    ad: "Kırk gecelik hikâye", bekler: {},
    adim: {
      son: S("son", "Stüdyo. Kırmızı ışık sönük. Defterde bir sayfa kaldı. \"Kırkıncı gecenin sonunu bilmiyorum,\" dedi Şehrazat. \"İlk defa. Sen bütün geceleri topladın; son kapının arkasında ne var?\"",
        ["\"Birinci kapı var\"", null, "Güldü. \"Demek hiç bitmiyormuş,\" dedi, yazdı. O gece masal başa döndü; dinleyen herkes ilk defa duyar gibi dinledi. O da yarın yine burada.", "l22 m14 y6 !basa"],
        ["\"Dinleyen var\"", null, "Bir süre yazmadı. \"Kapının arkasında dinleyen biri varmış,\" diye okudu o gece. \"Kırk gecedir oradaymış.\" Sabah radyonun telefonu öğlene kadar çalmadı; herkes uyumuş.", "l22 m12 y10 !dinleyen"],
        ["\"Bilmiyorum\"", null, "\"En iyi son,\" dedi. Mikrofona aynen söyledi: \"Bilmiyorum.\" Mahalle bir hafta kendi sonunu anlattı; kırk ayrı son çıktı, hepsi doğruydu.", "l18 m12 t3 !herkes"]),
    },
  },
};
/** Before a door on the third floor: what there is to be seen, three times over. All of it is one old man. */
export const IZLER = [
  "Biri büyük, biri küçük, biri terlik. Üçünün de bağcığı yok, üçünün de sol topuğu aynı yerden aşınmış; ikisi giriyor, terlik hiç çıkmıyor.",
  "Biri çizme, biri pabuç, biri yalınayak. Yalınayak olan pencereye kadar gidip duruyor, her sabah aynı yerde; adımlar kısa, duvar boyunca bir el izi.",
  "Üçü de aynı numara, üç ayrı yıldan. Sabahki iz topallıyor, akşamki topallamıyor; eşikte bir fincanlık temiz yer, tek fincan.",
];
/** The last evening on a pavement, by how often there was a shoulder beside his: they touch, or they dance. */
export const KALDIRIM = {
  omuz: "Omuz omuza değdi. Kimse düşmedi. Okan Bey durdu, gazeteyi indirdi. \"Pardon,\" dedi, ilk defa yüzüne baktı. Bodrumlu eve gitti, çay koydu. İki bardak.",
  dans: "İkisi de aynı yana çekildi, sonra aynı öbür yana, sonra yine. Üçüncüde Okan Bey güldü. \"Buyurun.\" \"Siz buyurun.\" Yarım saat buyurdular.",
};
/** What some of them say when it is over, in place of what they said before. */
export const SONRA: Record<string, string[]> = {
  "kihano:akil": ["Günaydın. Kütüphane onda açılıyor.", "Dün gece yedi saat uyudum. Rüyamda hiçbir şey yoktu.", "O tepedeki şey iki bin eve elektrik veriyormuş. Okudum. İyi. Bir şey değil.", "Şemsiyem yalnız yağmurda işe yarıyormuş. Bilmiyordum."],
  "kihano:dost": ["Devden selam var. Bu sabah iki kere döndü; biri senin içindi.", "Dost dediğin uzaktan görünendir. Benimki elli metre."],
  "kihano:oyun": ["Teslim olan devin bana borcu vardı. Sildim; büyüklük bizde kalsın.", "Sen o gün rüzgârı durdurdun. Kimseye söylemedim; Sadık'a söyledim."],
  "sadik:bufe": ["Vaat tutuldu. Söz uçar, büfe kalır.", "Eskiden müşteriye ben giderdim. Şimdi yolunu gözlüyorum; ikisi de bekâr adam işi değilmiş."],
  "sadik:seyyar": ["Tekerlek dönüyor, şükür. Büfe olsa köşe olurduk.", "Dereyi geçerken at değiştirilmez; ben tekerleği bile değiştiremedim."],
  "rasit:itiraf": ["Dört ay. \"Kendi geldi,\" diye az verdiler. İlk gece uyudum.", "Nurettin Bey'in yanındayım; kitapları siliyorum. Suç kitaplarını en üste koydum, toz almasınlar.", "Taşı yerine koydum. On dört. Artık saymıyorum."],
  "rasit:iade": ["Münir'e haftada bir çay götürüyorum. Kim olduğumu biliyor. İkimiz de çaydan konuşuyoruz.", "Uyuyorum artık. Yarım yarım; ama iki yarım da benim."],
  "rasit:ihbar": ["Geri geldim. Kimin söylediğini sormadım. Sormadığımı sen de bil.", "Tavan aynı yükseklikte. Ben biraz kısalmışım."],
  "celil:yeni": ["Adım Celal. Celil bir gömlekti; çıkardım.", "Yeşil ışığı söndürmüşler, fener değişmiş. Fark ettim, iki gün sonra. İki gün!", "Papatya cumartesileri geliyor. Kırk kişiden daha çok ses çıkarıyoruz, iki kişi."],
  "celil:vazgec": ["Parti yok artık. Avize duruyor; o da ben de sönük güzeliz, aziz dostum.", "Işığa bakmıyorum. Bakmadığım yerin nerede olduğunu biliyorum, o kadar."],
  "celasun:kurs": ["Bugün üç öğrenci geldi. Biri parası olmadığını söyledi. \"Senin de olmasın,\" dedim, \"benim de yok.\"", "Yükseldim. Kütüphane ikinci kat. Buradan bütün çarşı görünüyor, hiçbiri küçük değil."],
  "celasun:marangoz": ["Dün bir masa bitirdim. Başına oturmadım; altına baktım. Güzelmiş.", "Babam hâlâ az konuşuyor. Testere konuşuyor, biz anlıyoruz."],
  "bodrumlu:omuz": ["Okan Bey bu sabah bana selam verdi. Ne demek istedi? Üç gündür bakıyorum. Galiba selam.", "Artık ortadan yürüyorum. Kaldırım o kadar da geniş değilmiş; içim genişmiş."],
  "bodrumlu:dans": ["Okan Bey'le her akşam aynı şeyi yapıyoruz: ben sağa, o sağa. İki yılın en iyi sohbeti.", "Çekildim. O da çekildi. İkimiz birden çekilince ortada koca bir yer kaldı; oraya çay koyduk."],
  "bodrumlu:bozdu": ["Bana yol verdi. Bilerek. Bundan büyük hakaret olur mu? Olmaz. Yol açıktı, yürüdüm.", "Size kızgınım. Ama akşam altıda kızgın olmuyorum artık; altı buçukta oluyorum."],
  "merve:ifsa": ["Zarfları bıraktım. Ne kadar az yer kaplıyormuş herkes.", "Beni yendiniz. Bunu sizden duymamalarını rica ederim; benden duysunlar, daha güzel anlatırım."],
  "pertan:yendin": ["O boş kâğıdı sakladınız mı? Kih. İmzalatacağım bir gün.", "Sizinle oynamak güzeldi. Kaybetmeyi özlemişim; kimse beni yenmeye cesaret etmiyordu."],
  "sahin:ikna": ["İhsan Bey bana bir defter ciltledi. Boş. \"Çözemedikleriniz için,\" dedi. Hâlâ boş, sinirleniyorum."],
  "sahin:delil": ["O dosya kapandı. Doğru kapandı. Doğru kapanan dosya da ses çıkarıyormuş."],
};
/** What is heard on the radio about them once it is over: names changed, doors the same. By whom and how it ended. */
export const RADYO: Record<string, string> = {
  "kihano:dost": "Bir şövalye varmış, bir devin elini tutmuş; dev de meğer kırk gündür bunu bekliyormuş.", "kihano:akil": "Bir şövalye varmış, bir sabah uyanmış ki yalnızca bir adam. Atı o gün kendi kendine eve dönmüş.", "kihano:oyun": "Bir dev varmış, rüzgâr kesilince diz çökmüş. Rüzgârı kim kesti, onu yalnız bir kişi bilirmiş.",
  "sadik:bufe": "Bir seyise bir ada söz vermişler. Ada küçükmüş, dört tekerlekliymiş, soğan kokarmış; seyis kral olmuş.", "sadik:seyyar": "Bir seyise bir ada söz vermişler. Ada her sabah başka yerdeymiş.",
  "sahin:ikna": "Üç ayakkabılı bir adam varmış, tek kişiymiş. Işığını yakmasına izin vermişler.", "sahin:sustu": "Üç ayakkabılı bir adam varmış. İzini süren, izi silmiş.", "sahin:cikti": "Üç ayakkabılı bir adam kitapların arasına taşınmış.", "sahin:delil": "Üç ayakkabılı bir adam, bir gece dört kutuyla merdiven inmiş.",
  "rasit:itiraf": "Bir taşın altında bir ağırlık yatarmış. Sahibi gelip almış; taş hafiflemiş, kuş olmuş.", "rasit:iade": "Bir kese varmış, kendi yolunu bulmuş, kapıyı çalmış.", "rasit:ihbar": "Bir taş varmış, altındakini söylemiş. Taşların da ağzı varmış.",
  "celil:yeni": "Bir adam karşı kıyıdaki ışığa beş yıl bakmış. Bir gün ışık kalkmış, vapura binmiş, kendi gelmiş.", "celil:vazgec": "Bir adam karşı kıyıdaki ışığa beş yıl bakmış. Bir gün perdeyi çekmiş; ışık hâlâ yanıyormuş.",
  "celasun:kurs": "Bir marangozun oğlu bir merdiven yapmış; önce kendisi çıkmış, sonra herkesi çağırmış.", "celasun:marangoz": "Bir marangozun oğlu dünyayı dolaşmış, dönmüş, bir masanın ayağını düzeltmiş.", "celasun:kurtardi": "Bir yastığın altında bir general uyurmuş. Kimse uyandırmamış.",
  "merve:ifsa": "Bir kadının kırk zarfı varmış. Bir gece rüzgâr esmiş; zarflar sahiplerini tanımış.", "merve:ters": "Bir terazi varmış, hakkında yalan söylemişler. Terazi susmuş, tartmış, haklı çıkmış.",
  "bodrumlu:omuz": "Yerin altında bir adam varmış. Bir akşam birine çarpmış ve dünya yerinden oynamamış.", "bodrumlu:dans": "İki adam varmış, birbirine yol vermekten hiçbir yere gidememişler; sonunda komşu olmuşlar.",
  "pertan:yendin": "Bir bekçi varmış, boş bir sandığı kırk yıl beklemiş. Biri gelmiş, \"boş,\" demiş; bekçi o gece uyumuş.",
};

/** A street with forty doors: one a night, and always cut where it is best. */
export const MASAL: string[] = [
  "Bir sokak varmış, kırk kapılı. Her gece bir kapı açılır, sabaha kapanırmış. İlk gece birinci kapı açılmış; arkasında bir kapı daha varmış ve kolu sıcakmış…",
  "Kolu sıcakmış, çünkü öbür yanından biri tutuyormuş. \"Sen çek, ben iteyim,\" demiş. Çekmişler, itmişler. Kapı açılmış; öbür yanda duran da kendisiymiş, ama ıslak…",
  "Islakmış, çünkü orada yağmur başkaymış: aşağıdan yukarı yağarmış. Şemsiyeyi ters tutmuşlar. Şemsiyenin içi dolunca suyun dibinde bir anahtar görünmüş…",
  "Anahtar üçüncü kapıyı değil, bir kediyi açmış. Kedinin içinden bir düğüm ip, ipin ucundan bir mektup çıkmış. Mektup şöyle başlıyormuş: \"Eğer bunu okuyorsan, ben çoktan…\"",
  "\"…çoktan kahvaltı ettim, sana da ayırdım.\" İmza yokmuş. Masada iki tabak varmış; biri boş, biri bakıyormuş. Bakan tabak demiş ki…",
  "\"Beni bitiren gitmesin,\" demiş. Bitirmişler, gitmemişler. Akşam olmuş, sabah olmuş, evin duvarında bir çizgi belirmiş. Çizgi yavaşça gülümsemiş…",
  "Gülümseyen çizgi bir çatlakmış; çatlağın arkasında yedinci kapı varmış. Kapıcı uyuyormuş. Uykusunda birinin adını söylemiş. O ad…",
  "…senin adınmış. Duyan herkes dönüp bakmış; kimse bir şey dememiş, çünkü kapıcı hiç yanılmazmış. Tam o sırada saat on üçü vurmuş…",
  "On üçü vurunca sokaktaki bütün gölgeler ayağa kalkmış. Bir gölge sahibini beğenmemiş, başka birinin ayağına takılmış. O biri yürüyünce…",
  "…iki gölgesi birden yürümüş. Biri doğru yolu bilirmiş, öbürü güzel yolu. Yol ayrımında ikisi de aynı anda durmuş…",
  "Güzel yolda bir çeşme varmış, suyu söz verirmiş. İçen bir söz tutarmış. Adam eğilmiş, içmiş, doğrulmuş; ağzında bir ad kalmış…",
  "O ad bir vapurun adıymış. Vapur kırk yıldır sefere çıkmamış ama düdüğü her gece çalarmış. O gece düdük çalmamış. Onun yerine…",
  "…kaptan çıkmış güverteye. \"Yolcu bir kişi,\" demiş, \"bavul iki.\" İkinci bavul kımıldamış…",
  "Bavulda bir oda varmış, katlanmış. Açmışlar: dört duvar, bir lamba, bir sandalye. Sandalyede oturan başını kaldırmış, \"kapıyı kapatın,\" demiş, \"hikâye üşüyor.\"…",
  "Kapıyı kapatmışlar. Hikâye ısınmış, ayağa kalkmış, sesini açmış. İlk cümlesi şuymuş: \"Beni anlatan kızın bir sırrı var.\"…",
  "Kızın sırrı küçükmüş, avuç kadar. Açsa uçacakmış. Açmamış; ama parmağının arasından bir ışık sızmış, duvarda bir harita olmuş…",
  "Haritada sokak varmış, kapılar varmış, bir de kırmızı bir nokta. Noktanın yanında \"buradasın\" yazıyormuş. Nokta kımıldamış…",
  "Nokta yürüyünce herkes yürümüş. On sekizinci kapının önünde durmuşlar. Kapı kilitli değilmiş; kimse de iki yüz yıldır denememiş…",
  "Kapının arkasında iki yüz yıllık bir düğün varmış, hâlâ sürüyormuş. Gelin yorgunmuş, damat yeni gelmiş. Davulcu bir an durmuş, sessizlikte bir ses…",
  "…bir çocuk ağlıyormuş; hayır, gülüyormuş. İkisi uzaktan aynıymış. Yaklaşmışlar. Çocuğun elinde bir aynanın yarısı varmış…",
  "Aynanın öbür yarısı bir berberdeymiş. Berber demiş ki: \"Birleştirirseniz kendinizi değil, sizi özleyeni görürsünüz.\" Birleştirmişler. Aynada…",
  "…bir pencere görünmüş, önünde biri örgü örüyormuş. Örgünün ipi pencereden sarkmış, sokağa inmiş, ayaklarına dolanmış…",
  "İpi takip etmişler. İp bir fırına girmiş, bir fırından çıkmış, sıcak çıkmış. Ucunda bir ekmek, ekmeğin içinde bir yüzük, yüzüğün içinde bir yazı…",
  "Yazı ters yazılmışmış. Çevirmişler: \"Geri dön.\" Düz okumuşlar: \"Dön, geri.\" İkisi aynı şey değilmiş. Karar vermeleri gerekmiş, ama lamba sönmüş…",
  "Karanlıkta herkes bir el tutmuş. Işık gelince saymışlar: yedi kişi, sekiz el çifti. Fazla olan elin sahibi…",
  "…aralarında en sessiz olanmış. \"Ben yirmi altıncı kapıyım,\" demiş. \"Hep beni ararsınız, hep yanınızda yürürüm.\" Göğsünde bir tokmak varmış…",
  "Tokmağı çalmışlar, iki kere. İçeriden kalp sesi gelmiş, sonra ayak sesi, sonra bir öksürük. Kapı aralanmış. Aralıktan önce bir koku çıkmış…",
  "…annelerinin mutfağının kokusu. Herkesin annesi ayrıymış, koku aynıymış. İçeri girecekken bir el omuzlarına dokunmuş…",
  "\"Girmeyin,\" demiş elin sahibi. \"Girerseniz çıkmazsınız; güzeldir.\" Biri girmiş. Ötekiler kapının önünde sabaha kadar onun gülüşünü dinlemiş; sonra gülüş bir yerde kesilmiş…",
  "Kesilmiş, çünkü o da dinliyormuş: aşağı katta biri hikâye anlatıyormuş. Hikâyede bir sokak varmış, kırk kapılı…",
  "Demek hikâyenin içinde hikâye varmış. En alttakini kim anlatıyor diye inmişler. Merdiven bitmemiş. Otuz birinci basamakta bir terlik bulmuşlar, tek…",
  "Terliğin sahibi bir padişahmış, kırk gecedir uyumamış. \"Biri bana sonunu söylesin,\" demiş, \"tacımı vereyim.\" Kimse bilmiyormuş; bilen de söylemezmiş, çünkü…",
  "…çünkü sonunu söyleyen gidermiş. Padişah bunu bilmiyormuş. Kız biliyormuş. Kız ona bakmış, \"yarın,\" demiş. Padişah ilk defa esnemiş…",
  "Padişah esneyince bütün saray esnemiş, nöbetçiler, atlar, sudaki balıklar. Yalnız bir kişi esnememiş. Kapının yanında duran o kişi…",
  "…anahtarcıymış. Kırk anahtarı varmış, otuz dokuzu paslı. \"Paslılar açar,\" demiş, \"parlak olan kilitler.\" Kız elini uzatmış, bir anahtar seçmiş…",
  "Seçtiği anahtar ısınmış, küçülmüş, bir harf olmuş. Harfi kapıya yazmışlar. Kapı okumuş, düşünmüş, bir harf daha istemiş…",
  "Kırk harf istemiş kapı, otuz altısını bulmuşlar. Dördü eksikmiş. Biri denizde, biri birinin cebinde, biri unutulmuş bir adda, sonuncusu…",
  "…sonuncusu söylenmemiş bir cümledeymiş. O cümleyi söyleyecek olan yıllardır susuyormuş. O gece ağzını açmış, demiş ki…",
  "\"Gitme.\" Demiş, o kadar. Harfler tamam olmuş, kapı açılmış, içeriden rüzgâr değil, sessizlik esmiş. Eşikte bir gölge duruyormuş, sırtı dönük. Dönmüş…",
  "Dönen, dinleyenmiş. Kırkıncı kapının arkasında ne var, onu bir tek o görmüş. Bana dönüp dedi ki…",
];

/** How one asks after it, in a talk: whoever is asked, the step, the words. */
export const SOR: Record<string, string> = {
  "kihano:dev": "Karşıda neye bakıyorsun?", "sadik:muhur": "Aklında bir şey var gibi.", "sadik:bufe": "Necdet dönmüş, ne dedi?", "sahin:iz": "Bir dosya mı var?", "rasit:itiraf": "Keseyi ne yapacaksın?", "pertan:birinci": "Bir el oynar mıyız?", "pertan:ikinci": "Kaldığımız yerden?",
  "pertan:ucuncu": "Son eli oynayalım.", "celasun:portre": "Yüzün bembeyaz, ne oldu?", "celasun:sonra": "Bavul mu o?", "celil:isik": "Orada ne görüyorsun?", "naile:mektup": "Sepetin dibinde ne var?", "naile:hesap": "Celil Bey sizi bekliyor.", "merve:zarf": "Gözlerin kızarmış, ne oldu?",
  "bodrumlu:birinci": "Kaldırımın ortasında ne yapıyorsunuz?", "bodrumlu:ikinci": "Bugün deneyecek misiniz?", "bodrumlu:ucuncu": "Bu akşam mı?", "sehrazat:son": "Kırkıncı gece bu gece.", "vedat:rapor": "Dün geceyi yazacak mıyız?",
};
/** What the street has made of how it ended, by whoever hears of it: one line for each end. */
export const DUYULAN: Record<string, string> = {
  "kihano:dost": "Kihano Bey karşı tepede bir direğe sarılmış. Direk razıymış.", "kihano:akil": "Kihano Bey'in aklı başına gelmiş diyorlar. Sevindik; sonra bir şey eksik geldi, hâlâ arıyoruz.", "kihano:oyun": "Kihano Bey bir devi teslim almış. Tutanağı Sadık tutmuş, köfte lekeli.",
  "sadik:bufe": "Meydandaki büfe Sadık'ınmış artık. Adı \"Vaat\". Köfte aynı, gurur zamlı.", "sadik:seyyar": "Sadık'a büfe çıkacakmış, çıkmamış. Tekerlek bu sabah biraz ağır döndü.",
  "sahin:ikna": "Fener'in üçüncü katında ışık yanıyor. İhsan Bey dönmüş, bu sefer kapıdan.", "sahin:sustu": "Fener'in boş dairesinde kimse yokmuş. Kimse yokken çay kokuyormuş.", "sahin:cikti": "Pasajda bir masa var, bir ciltçi. Nurettin Bey \"hep oradaydı,\" diyor.", "sahin:delil": "Fener'in üçüncü katından dört kutu indi. Taşıyan yaşlıydı, kutular kitaptı.",
  "rasit:itiraf": "Raşit karakola kendi yürümüş. Kapıya \"ben yaptım,\" demiş; kapı şahit.", "rasit:iade": "Münir'in kesesi geri gelmiş. Kim getirmiş, Münir söylemiyor. Çay içiyor, düşünüyor.", "rasit:ihbar": "Raşit'i sabah almışlar. Biri söylemiş. Kim, onu soran yok; o yüzden herkes biliyor.",
  "celil:yeni": "Celil Bey'in adı Celal'miş. Partiler bitti; cumartesileri iki sandalye çıkıyor balkona.", "celil:vazgec": "Celil Bey perdeleri çekmiş. Avize satılıkmış, kimse o kadar tavan bulamıyor.",
  "celasun:kurs": "Kütüphanede ders veren hoca marangozun oğluymuş. Sandalyelerin hepsi düzeldi, bundanmış.", "celasun:marangoz": "Marangozun oğlu dükkâna dönmüş. Tabelada artık iki ad var, ikisi de aynı boyda.", "celasun:kurtardi": "Merve Hanım'ın hocası her sabah yatağını kendi yapıyormuş. Yastığı da kendi kabartıyormuş.",
  "merve:kurtardi": "Meltem Hoca'nın gözleri düzelmiş. Bir zarf geri gelmiş, içi dolu, dışı kapalı.", "merve:hayir": "Meltem Hoca iki haftadır arka kapıdan giriyor okula.", "merve:ifsa": "Köşe Han'ın önünde bir çuval zarf çıkmış. Herkes kendininkini almış, komşununkine bakmamış. Bakmışlar.", "merve:soyledi": "Kâmil'in terazisi hafifmiş diyorlar. Kim diyor? Herkes. Kim ilk dedi? Kimse.", "merve:ters": "Kâmil tezgâha kâğıt asmış: \"Hafifse parası benden.\" Kuyruk fırına kadar.",
  "bodrumlu:omuz": "Bodrumdaki adam Okan Bey'e çarpmış. Okan Bey \"pardon\" demiş. İkisi de o günden beri daha dik.", "bodrumlu:dans": "Okan Bey'le bodrumdaki adam kaldırımda yarım saat birbirine yol vermiş. Tramvay beklemiş.", "bodrumlu:bozdu": "Bodrumdaki adam artık altı buçukta çıkıyormuş. Altıda birine kızgınmış.",
  "pertan:yendin": "Amir Pertan'ı satrançta yenen çıkmış. Pertan üç gündür gülümsüyor, sebepsiz; en korkutucusu bu.", "sehrazat:basa": "Radyodaki masal başa dönmüş. Dinleyenler \"bunu hiç duymamıştım,\" diyor, kırk gecedir.", "sehrazat:dinleyen": "Dün gece masal bitmiş. Sabah kimse vaktinde kalkamamış; ilk defa hep beraber uyumuşuz.", "sehrazat:herkes": "Masalın sonunu kimse bilmiyormuş. Kahvede altı ayrı son var, yedincisi yolda.",
};
/** What somebody asks for by telephone, and what they say when nobody came. */
export const YOLDA = {
  papatya: "Karşı iskeledeki çiçekçi Papatya aradı: \"Zarfı aldım. Beş yıl önce yazılmış, dün gibi. Cumartesi gelirim, saat sekiz. Ona söyleme; ya da söyle, uyusun.\"",
  zarfta: "Zarfı karşıya sen götürdün. Papatya pulu okşadı, açmadı. \"Akşam,\" dedi. \"Bunu ayakta okuyamam.\"",
  sordu: "Celil Bey bunu duyunca iki kişiyi aynı anda düşündü: birini karşıda, birini mutfakta. \"Naile Hanım,\" dedi yavaşça. \"O mektubu ona vermiştim.\"",
  vedat: "Dr. Vedat uğradı. \"Geçiyordum,\" dedi; geçmiyordu. Ihlamur, bir hap, bir \"yat\". Ateşin utandı.",
  sahin: "Kapının altından bir zarf: {tl}. \"Hırsızınız solakmış, tembelmiş, bir de borçluymuş. Yarısını buldum; öbür yarısını harcamış. Ş. H.\"",
  kihano: "Gece kapının önünde bir ses: \"Dur, kimsin!\" Sonra koşan iki ayak, sonra bir şemsiye. Sabah kapıda bir not: \"Kale düşmedi. A. K.\"",
};

// ---- how they come, how they call, what is said when nobody came -----------------------------------------------------------------------------------------------
/** The morning somebody new steps off the half past ten, or carries their boxes up. */
export const GELIS: Record<string, string> = {
  kihano: "10:30 vapurundan uzun bir adam indi: elinde kapalı bir şemsiye, göğsünde bir tencere kapağı. İskeleyi selamladı. İskele karşılık verdi, diyor.",
  sadik: "Aynı vapurdan kısa boylu biri indi: bir mangal, iki çuval, bir de başkasının valizi. \"Ben bunun yanındayım,\" dedi, önden yürüyen uzun adamı gösterdi.",
  bodrumlu: "10:30 vapurundan biri herkesten sonra indi. Herkesin inmesini beklemiş, kimse fark etmemiş; fark etmediklerini fark etmiş.",
  naile: "Has Fırın'ın üstüne Naile Hanım taşındı: iki koltuk, bir örgü sepeti, kapıya bakan bir sandalye. Kutuları açmadan üst katın adını öğrenmiş.",
  sehrazat: "Lale Apartmanı'nda gece bir ışık yanıyor artık. Taşınan kızın tek bavulu varmış, içi defter.",
  rasit: "Kıraathanenin tavan arası tutulmuş. Tutan genç kirayı iki kere saymış; kendi parasıymış.",
  sahin: "Rüzgâr Apartmanı'na iki kiracı geldi. Biri taşıyıcının solak olduğunu söylemiş, öbürü belinin ağrıdığını.",
  vedat: "Rüzgâr'ın yeni doktoru valizini açmadan üç kişinin tansiyonuna bakmış. Üçü de iyiymiş; valiz yüksekmiş.",
  pertan: "Karakola yeni bir amir geldi. Kapıda durdu, kimseye bir şey sormadı. On dakikada altı kişi bir şey anlattı.",
  celasun: "Çınar Apartmanı'na bir özel öğretmen taşındı. Kolileri merdivenden tören adımıyla çıkardı.",
  merve: "Fener Apartmanı'nın ikinci katı doldu. Yeni komşu herkese aynı gülümsemeyi verdi, herkes kendine özel sandı.",
  celil: "Tepe Apartmanı'nın en üst katına üç kamyon eşya çıktı; ikisi avizeymiş. Ev sahibi kendi taşınmasını karşı kaldırımdan seyretti.",
};
/** Called out across a pavement by whoever has something to say: at most once a day. */
export const CAGIR: Record<string, string> = {
  "kihano:dev": "Dur! Tepeye bak. Ne gördüğünü söyleme!", "sadik:muhur": "Bir dakika! Bir elin nesi var, senin elin var.", "sadik:bufe": "Necdet döndü! Ben de döndüm, yerimde.", "sahin:iz": "Ayakkabınız sağa basıyor. Güzel. Sağa gidiyoruz.", "vedat:rapor": "Bir saniyen var mı? Dün gece senin de sesin vardı.",
  "rasit:itiraf": "Bir şey soracağım. Sormasam da biliyorsun.", "pertan:birinci": "Taşları dizdim. Siz gelmeseniz de dizecektim, kih.", "pertan:ikinci": "Sıra sizde. Dünden beri.", "pertan:ucuncu": "Sıra sizde. Hep sizdeydi.", "celasun:portre": "Bekler misiniz? Koşmuyorum. Hızlı yürüyorum.",
  "celasun:sonra": "Bavul ağır değil. İçi ağır.", "celil:isik": "Aziz dostum! Bir ışık, bir dakikan.", "naile:mektup": "Gel evladım. Bir şey demeyeceğim, otur.", "naile:hesap": "Celil Bey çayını içmiyor. İçmeyen adamdan korkulur.", "merve:zarf": "Bir dakika… Cümleyi kuramıyorum.",
  "bodrumlu:birinci": "Bakmayın! Yani bakın. Tanık lazım.", "bodrumlu:ikinci": "Geleceğinizi biliyordum. Gelmemenizi umuyordum.", "bodrumlu:ucuncu": "Bugün son. Dün de sondu, bugün daha son.", "sehrazat:son": "Bu gece kırkıncı. Ben korkuyorum. Sen?",
};
/** Nobody stood where somebody had said they would. */
export const KACTI: Record<string, string> = {
  sefer: "Vapur kalktı. Kihano Bey küpeşteden iskeleye baktı, sana ayırdığı yere. \"Haftaya,\" demiş. \"Dev de bekler.\"",
  sefer2: "Bu cumartesi de gelmedin. Kihano Bey'le Sadık karşıya iki kişi gitti, iki kişi döndü. Kim kazandı, söylemediler.",
  dava: "On biri geçti. Sadık davaya tek başına baktı: şemsiyeyi açtı, paralar yağdı. Kimse görmedi diye bir daha kapatıp açtı.",
  parti: "Tepe'nin camları sabaha kadar titredi. Pencerenin önünde bir kişi duruyormuş; yanındaki yer senindi, boştu.",
  bulusma: "Cumartesi sekizde Papatya gelmiş. Kapıyı arkasından çeken olmamış; ikisi de üşümüş, ikisi de söylememiş.",
  tahta: "Pertan Bey taşları dizdi, bekledi, senin yerine de oynadı. Berabere kaldınız; sana haber vermeye gelmedi, tebrik etmeye geldi.",
};
/** What became of it after a no, or after nothing: that is an end as well. */
export const SUSTU: Record<string, string> = {
  "kihano:sus": "Kihano Bey karşıya tek başına gitmiş. Şemsiyesi kırık dönmüş, keyfi sağlam. \"Santral kazandı,\" demiş, \"ama sayıyla.\"",
  "sadik:sus": "Muhtar dişçideyken muhtarlığın kapısında bir kâğıt vardı: \"Dişteyim.\" Sadık kâğıdı üç kere okumuş, katlayıp cebine koymuş.",
  "vedat:hayir": "Dr. Vedat o gece Raşit'in başında yalnız beklemiş. Sabah ikisinin de gözleri kırmızıydı; biri iyileşmişti.",
  "celil:sus": "Celil Bey'in partisinde kırk kişi varmış. Kapıda açılmamış bir davetiye daha duruyormuş, üstünde senin adın.",
  "naile:kaldi": "Naile Hanım'ın sepetinde yün bitmiş. Yenisini almış, eskisinin üstüne sarmış. Sepet kapanmıyormuş artık.",
  "rasit:bekler": "Raşit bir sabah karakola kendi gitmiş. Kapıda durmuş, yirmi dakika. Sonra girmiş. Kimse yanında yokmuş; bunu üç kişi görmüş.",
};
/** A third evening when what it was all about has already been settled. */
export const KAPANDI: Sahne = S("ucuncu", "Üçüncü akşam. Tahtada dört taş kaldı; dosya da kapandı. \"Raşit Bey'in işi bitti,\" dedi. \"Taşları niye diziyoruz, onu soruyorum. Kih. Kendime.\"",
  ["\"Oyun bitmedi diye\"", null, "\"Kih,\" dedi, ilk defa kısa. Dört taşla bir saat oynadınız. Dört taş bir saate yetiyormuş.", "l8 m6 !bitti"],
  ["\"Siz de yalnızsınız diye\"", ["karizma", 5], "Şapkasını çıkardı, masaya koydu. Altında yorgun bir adam varmış. \"Perşembe?\" dedi. Perşembe.", "l16 m8 y3 !bitti !yendin", "\"Yalnız mı? Yüz elli sayfa dosyam var,\" dedi. Kapağını açmadı.", "l2 !bitti"],
  ["Şahını yatır, kalk", null, "\"Erken,\" dedi arkandan. \"Herkes erken kalkıyor.\"", "l-5 !bitti"]);

// ---- what a friend does ------------------------------------------------------------------------------------------------------------------------------------------
/** Once in three weeks, from "dost" on: what is asked, what they do about it, what it leaves. */
export const HAK: Record<string, [string, string, string]> = {
  kihano: ["Bana bir kitap seç.", "Rafa değil, sana baktı. Sırtı kopuk, içi sağlam bir kitap uzattı. \"Zırh olarak da kullanılır,\" dedi.", "m5 !kitap"],
  sadik: ["Karnım aç, cebim de.", "\"Borç yiğidin kamçısıdır,\" dedi, ekmeği ikiye böldü. \"Bu kamçı değil. Köfte.\"", "h-56 m4"],
  sahin: ["Peşimde biri var mı?", "Arkana baktı, ayakkabına baktı, güvercinlere baktı. \"Üç gündür yok,\" dedi. \"Dördüncü gün yolunu değiştir.\"", "H-8 m2"],
  vedat: ["Bana bir bakar mısın?", "Dinledi, yine dinledi. \"Kalbin iyi,\" dedi. \"Sen de ona iyi davran.\" Reçeteye tek kelime yazdı: \"uyku\".", "s7 m3"],
  celasun: ["Bana bir şey öğret.", "Yarım saat, tek konu, tahta yerine peçete. Kalkarken daha dik kalktın; onu öğretmemişti.", "!ders m2"],
  celil: ["Giyecek bir şeyim yok.", "Dolabı açtı: kırk gömlek. Birini sana giydirdi, yakasını düzeltti. \"Aynaya değil, kapıya bak,\" dedi.", "i5 t2 m4"],
  merve: ["Hakkımda bir laf dönüyor.", "\"Dönüyordu,\" dedi. Üç kişiye üç kelime yazdı. Akşama laf durdu; başı dönmüş, oturmuş.", "!laf y-2"],
  bodrumlu: ["Bir şeye karar veremiyorum.", "\"Ben hiç veremem,\" dedi, çay koydu. Kırk dakika ikinizin de neden veremediğini konuştunuz. Kapıdan çıkarken kararın belliydi.", "m7 y2"],
  rasit: ["Biraz yürüyelim mi?", "Köprüye kadar konuşmadan yürüdünüz. Dönüşte \"iyi konuştuk,\" dedi. Konuşmuştunuz.", "m7 e-6"],
  pertan: ["Bende bir dosyanız var mı?", "\"Var,\" dedi, açtı: boş. \"Kih. Boş kalsın diye uğraşıyorum. Siz de uğraşın.\"", "H-10 i1"],
  sehrazat: ["Bana bir selam gönderir misin?", "O gece, şarkıdan hemen önce: \"Bu da uyumayan birine. Kim olduğunu biliyor.\" Ertesi gün dört kişi üstüne alınmış; biri haklıydı.", "t3 m6"],
  naile: ["Benim bilmediğim ne var?", "\"Otur,\" dedi. Bir şiş, iki ilmek, üç haber. Üçüncüsü doğruydu; hangisi üçüncüydü, onu da sen bul.", "m3 !haber"],
};
/** What is wrapped up with every half loaf: a proverb, nearly the right one. */
export const ATASOZU = [
  "Damlaya damlaya köfte olur.", "Acele işe soğan karışır.", "Bir elin nesi var, iki elin köftesi var.", "Ak akçe kara gün içindir, köfte bugün için.", "Aç ayı oynamaz. Tok ayı da oynamıyor, onu kimse söylemiyor.", "Üzüm üzüme baka baka kararır, köfte ateşe.",
  "Sakla samanı, gelir zamanı. Köfteyi saklama.", "Dost acı söyler; ben biber koyuyorum.", "Güvenme varlığa, düşersin darlığa. Köfteye güven.", "Sabreden derviş muradına ermiş; acıkmış ama ermiş.",
];

// ---- 97.7, from half past ten to half past one ------------------------------------------------------------------------------------------------------------------
export const RADYO_SOZ = {
  ad: "Gece Radyosu", alt: "97.7. Her gece 22:30'dan 01:30'a. Bir ses, bir masal, arada mahalleden bir haber; adlar değişik, kapılar aynı.",
  yok: "97.7'de yalnızca cızırtı var. Kimse gelmemiş daha; cızırtı bekliyor.", kapali: "22:30'da başlıyor", ayakta: "otur ya da evine gir", dinledin: "bu geceki masalı dinledin", dinle: "Kulaklığı tak, dinle · 25 dk",
  acilis: ["\"Uyumayanlara iyi geceler,\" dedi Şehrazat. Sesi odanın köşesinden geliyordu.", "Önce bir sayfa sesi geldi, sonra Şehrazat: \"Dün nerede kalmıştık? Tam yerinde.\"", "\"Pencerenizi bir parmak açın,\" dedi Şehrazat. \"Masal havalansın.\" Açtın."],
  tekrar: "Dün geceyi kaçırdım.", anlatti: "Gözünü kapattı, sesi gece sesine döndü. Çay ocağı bir an sustu.", haber: "Arada bir haber okudu, haber gibi değil:",
};
/** Where two of them stand beside each other, and talk whether anybody is there or not: on which days (bits, Monday first), from when, for how long, where. */
export const BULUS: Record<string, [number, number, number, number, number]> = {
  "kihano|sadik": [64, 725, 40, 33.1, 25.4], "sahin|vedat": [42, 1235, 40, 5.4, 16.6], "pertan|sahin": [4, 1180, 30, 60.6, 11.2], "pertan|rasit": [17, 1210, 30, 59.6, 11.2], "celil|naile": [32, 870, 35, 80.4, 11.2],
  "merve|naile": [9, 756, 25, 41.2, 11.4], "celasun|merve": [10, 1116, 25, 40.2, 11.4], "bodrumlu|rasit": [36, 1425, 30, 30.6, 11.6], "kihano|sehrazat": [64, 680, 30, 99.8, 11.4],
};
/** What somebody can say who has been standing there. */
export const ARAYA: [string, string, string][] = [["hak", "Bence sen haklısın.", "\"Öyle,\" dedi, öbür yana baktı. Öbür yan da sana baktı."], ["o", "O da haksız değil.", "\"Öyle mi?\" dedi, uzunca. Sonra güldü; gülmesi yarındı daha."], ["duydum", "Ben bir şey duymadım.", "\"İyi,\" dedi. \"Duymayan komşu, iki kere komşudur.\""]];
/** Doors with an hour: which, what is pressed. */
export const KAPILAR: Record<string, { ad: string; label: string; x: number; y: number; once: number; sonra: number }> = {
  sefer: { ad: "İskele, ilk vapur", label: "Sefere çık", x: 25.5, y: 26.4, once: 45, sonra: 6 },
  dava: { ad: "Selvili Muhtarlığı", label: "Duruşmaya gir", x: 97.2, y: 10.4, once: 40, sonra: 35 },
  parti: { ad: "Tepe Apartmanı, en üst kat", label: "Partiye çık", x: 80.5, y: 10.3, once: 20, sonra: 180 },
  bulusma: { ad: "Tepe Apartmanı, en üst kat", label: "Yukarı çık", x: 80.5, y: 10.3, once: 30, sonra: 45 },
};
export const EDEB = {
  baslik: "Edebiyat komşuları", oldu: ["", "", "Dost oldunuz.", "Sırdaş oldunuz.", "Yoldaş oldunuz."], anlatti: "Kimseye söylemediğini sana söyledi:",
  tas: "Parkta bir taş yerinden oynamış gibi. Dokuzuncu.", davetiye: "Kapının altından bir zarf girdi, arkasından ayak sesi gitmedi; bekledi, sonra gitti.",
};
