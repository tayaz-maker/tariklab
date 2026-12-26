// What the years bring by themselves, in words: an evening of hail in the first summer, fifteen seconds in a September, two years in which one stayed at home,
// a winter morning on which nobody said good morning, a hundredth birthday; and what comes in any year, a street without current and a tap without water. The
// days are the days on which these things happened, and the hours the hours (docs/social-engine/PAKETLER.md, D9e, says where they are taken from); what
// happens to anybody in them is made up. Nobody who governed, spoke or decided is in here. The small letters are those of world/crime/nizam.ts.
// It comes after the first screen (core/late.ts).
import type { Sahne } from "../play/oyun.ts";
import type { Way } from "../crime/nizam.ts";

const S = (id: string, need: string, t: string, ...ways: Way[]): Sahne => ({ id, ...(need ? { need } : {}), t, ways });

/** The days themselves: year-month-day, and at what time of day. */
export const GUNLER = {
  dolu: ["2017-07-27", 17 * 60 + 40],
  sarsinti: ["2019-09-26", 13 * 60 + 59],
  haber: ["2020-03-11", 20 * 60 + 30],
  kapandi: ["2020-03-16", 21 * 60],
  alkis: ["2020-03-20", 21 * 60],
  kuyruk: ["2020-04-10", 22 * 60 + 5],
  acildi: ["2020-06-01", 10 * 60],
  bitti: ["2021-07-01", 10 * 60],
  subat: ["2023-02-06", 8 * 60 + 30],
  misafir: ["2023-03-11", 15 * 60],
  yuzuncu: ["2023-10-29", 19 * 60 + 30],
} as const satisfies Record<string, readonly [string, number]>;

/** What each letter from the ministry was called in the street, in the order of core/genelge.ts. */
export const GENELGE = ["İkinci bir emre kadar", "Hafta sonu evdeyiz", "Yeni normal: onda kapanır", "Yalnız paket", "Dokuzdan sonra evdeyiz", "Kontrollü", "Kısmi kapanma", "Tam kapanma", "Kademe kademe", "Son ay"];
/** When whose turn it is: from which day on, from what age on. */
export const ASI_SIRA: [string, number][] = [["2021-02-12", 65], ["2021-06-02", 55], ["2021-06-08", 50], ["2021-06-14", 40], ["2021-06-20", 30], ["2021-06-25", 18]];
export const ASI = {
  sms: "Sıra sende: Köşe Han, giriş kat. Kolunu ve kimliğini getir. Üç hafta sonra kolunu bir daha getir.",
  ikinci: "İkinci dozun günü geldi. Köşe Han, giriş kat. Aynı kol da olur, öbürü de.",
  grup: "Aşı",
  not: "Sıra yaşa göre gelir. İki doz, arası üç hafta. Hafif hastalanmak yine olur; ağırı çok azalır.",
  oldu: ["Birinci doz tamam. Kolun iki gün \"ben buradayım\" dedi.", "İkinci doz tamam. Bir kart verdiler; cüzdanda nüfus cüzdanının yanına koydun."],
};

/** What happens once, on its day. `need`: `araba` a car of one's own out of doors, `yaya` none; `ic` under a roof, `dis` under the sky. */
export const GUNUN: Sahne[] = [
  // ---- 27 July 2017 -----------------------------------------------------------------------------------------------------------------------------------------------
  S("dolu", "araba", "Saat altıya yirmi var, sokak lambaları yandı. İlk tane kaldırıma düştü, sekti: ceviz. İkincisi ceviz değildi.",
    ["Halıyı kap, arabanın üstüne ser", null, "Salonun halısı arabanın üstünde, sen halının üstünde. On dakika dövüldünüz. Kaportada tek göçük yok; halıda elli.", "e-14 s-2 m5 !hali"],
    ["Arabayı köprünün altına çek", ["sokak", 4], "Çektin. Altında on bir araba daha vardı, hepsinin şoförü birbirine başıyla selam verdi. Kimse konuşmadı; duyulmazdı.", "m6 !kurtar", "Köprünün altı doluydu. Dolu da doluydu. Ön cam önce düşündü, sonra bir haritaya döndü.", "m-6 !cam"],
    ["Saçağın altında bekle", null, "Bekledin. Arabanın tavanı bir davul gibi çaldı. Ritmi fena değildi.", "m-3 !cam"]),
  S("dolu", "yaya", "Saat altıya yirmi var, sokak lambaları yandı. İlk tane kaldırıma düştü, sekti: ceviz. İkincisi ceviz değildi.",
    ["Feride Teyze'yi saçağın altına al", ["beden", 3], "Teyze filesini başına tutuyordu, filede yumurta vardı. İkisini de kurtardın. \"Gökten yumurta yağdı,\" dedi, \"benimkiler sağlam.\"", "m6 y3 e-6 !feride", "Teyze senden hızlı çıktı; saçağın altından el salladı. Sen kafana üç tane yedin.", "s-4 m1"],
    ["Bir tane al, buzluğa koy", null, "Koydun. Kimse inanmayacak; bu yüzden. Buzlukta artık tarihî bir eser var.", "m5 !buz"],
    ["Camın arkasından seyret", null, "Cam titredi, sen titremedin. On beş dakika sonra sokak beyazdı, takvim temmuzdu.", "m3"]),
  // ---- 26 September 2019 ------------------------------------------------------------------------------------------------------------------------------------------
  S("sarsinti", "ic", "Önce bardaktaki çay titredi. Sonra bardak. Sonra lamba sallandı, dolap konuştu. Yerin altından bir kamyon geçiyor; kamyon yok.",
    ["Çök, kapan, tutun", null, "Masanın altındasın; bir elin ensende, bir elin masanın ayağında. On beş saniye; sayınca uzun. Durdu. Lamba durmadı.", "m-2 !dogru"],
    ["Merdivene koş", ["beden", 7], "İndin. Merdiven bitti, sarsıntı da. Aşağıda tek terlikli on kişi vardı. Şanslıydın: sallanırken merdiven, bir evin en kötü yeridir.", "m-5 e-8", "Merdiven seni beklemedi. Bileğin döndü. Durduğunda üçüncü basamakta oturuyordun; sallanırken inilmez, artık biliyorsun.", "s-9 m-6 !bilek"],
    ["Telefonu kaldır, videoya çek", null, "Görüntüde bir lamba, bir tavan, bir de senin nefesin. Çok izlendi. En çok annen izledi.", "m-4 t2 y-2 !video"]),
  S("sarsinti", "dis", "Martılar bir anda sustu, sonra hepsi birden kalktı. Yer bir kere yutkundu. Camlar şakırdadı.",
    ["Binalardan uzağa, açığa çık", null, "Sokağın ortasına geçtin. Bir saksı, az önce durduğun yere düştü. Artık orada değildin.", "m-2 !dogru"],
    ["Duvara yaslan", null, "Duvar da titriyordu. Kimin kime yaslandığı belli olmadı.", "m-6"],
    ["Yanındakinin elini tut", ["karizma", 3], "Tanımadığın bir kadındı. Durunca bıraktınız. Adınızı sormadınız; ikiniz de sorduğunuzu sandınız.", "m1 y2", "Uzandın, o koştu. Haklıydı; herkes koşuyordu.", "m-4"]),
  S("meydan", "", "Bütün mahalle iskele meydanında. Terlikle gelen var, yarım tıraşla gelen, elinde kepçeyle gelen. Telefonlar çekmiyor; herkes haberi birbirinin yüzünden alıyor.",
    ["Kapıdaki çantayı aç, dağıt", null, "Çanta kaldırımda açıldı: su, bisküvi, bir düdük, bir battaniye. \"Kim hazırladı bunu?\" dediler. \"Ben,\" dedin. O gün on altı kişiye yetti; ertesi gün on altı kişi nalbura gitti.", "i8 m6 y4 !canta"],
    ["Yukarıda kalan var mı, say", ["zihin", 4], "Saydın: bir eksik. Nuri Amca dördüncü kattaydı, kedisini arıyordu; kedisi yoktu. Kolundan indirdin. \"Alışkanlık,\" dedi.", "i5 y4 e-8 !nuri", "Saydın, iki kere farklı çıktı. Üçüncüde herkes kendini saydı.", "m1"],
    ["Çay getir", null, "Rıza Usta demliği meydana indirdi, sen bardakları. Yer bir daha titredi, kimse bardağını bırakmadı.", "m5 e-5 p-12"],
    ["Eve çık, uzan", null, "Çıktın. Yatak sabitti. Sen değildin.", "m-3"]),
  S("catlak", "", "Duvarda ince bir çizgi. Dün var mıydı? Dün duvara bakmamıştın.",
    ["Mühendis çağır · ₺180", null, "Kadın elini duvara koydu, sonra kulağını. \"Sıva,\" dedi. \"Kolon değil.\" Bir kâğıt verdi; kâğıdı dolaba astın, bütün apartman okumaya geldi.", "p-180 m6 i2 !bakildi"],
    ["Zorunlu sigortaya yaz", null, "Geldiler, baktılar, yazdılar, ödediler. Dört fiil, üç hafta. Duvar boyandı.", "m5 p240 !bakildi"],
    ["Üstüne takvim as", null, "Astın. Ekim'in altında bir çizgi olduğunu yalnız sen biliyorsun. Geceleri takvimin sesi var.", "m-3"]),
  // ---- March 2020 to July 2021 ------------------------------------------------------------------------------------------------------------------------------------
  S("haber", "", "Televizyonda bir masa, bir bayrak, kısa bir cümle: ilk vaka. Aşağıda bakkalın ışığı hâlâ açık; bu saatte açık olmazdı.",
    ["Kolonya bul", ["sokak", 4], "Eczanede bitmiş, berberde varmış. Cemil yarım şişe verdi. \"Limon,\" dedi. \"Tütün olanı kendime sakladım.\"", "m3 p-8 !kolonya", "Bulamadın. Evde yılbaşından kalan bir parfüm var; ellerin şimdi çok iddialı.", "m1"],
    ["Yirmi paket makarna al", null, "Aldın. Kasada önündeki de yirmi almıştı; selamlaştınız. Dolap kapanmıyor. Eve çıkınca utandın; sonra makarna yaptın.", "p-40 y-2 !erzak"],
    ["Bir şey alma", null, "\"Geçer,\" dedin. Herkes \"geçer\" dedi. Sonra kimse bir şey demedi.", "m-1"]),
  S("kapandi", "", "Karabatak'ın camında bir kâğıt: ikinci bir emre kadar. İçeride sandalyeler masaların üstünde, bacakları havada; ilk defa dinleniyorlar.",
    ["Kapıdan son bir çay iç", null, "Rıza Usta bardağı kapı aralığından uzattı, geri istemedi. \"Açılınca getirirsin,\" dedi. Bardak şimdi rafında, bir söz gibi.", "m4 !bardak"],
    ["Kalan sandalyeleri birlikte kaldırın", null, "Otuz iki sandalye. Sonuncusuna Rıza Usta oturdu, bir dakika. Sonra onu da kaldırdı.", "y2 e-6 !riza"],
    ["Yürü, geç", null, "Yürüdün. Ayakkabının sesi varmış; bu sokakta hiç duymamıştın.", "m-3"]),
  S("alkis", "", "Saat dokuz. Bir pencere açıldı, biri alkışladı. Sonra bir pencere daha. Sonra bir tencere.",
    ["Pencereyi aç, alkışla", null, "Hastanedekiler içinmiş. Karşı pencerede adını bilmediğin bir adam sana baktı, sen ona. Bir sokak dolusu insan, kimse kimseye değmeden, aynı şeyi yaptı.", "m9 y3"],
    ["Tencere çal", null, "Tencerenin dibi çıktı. Şükran Hanım pencerede; otuz yıl hemşirelik yapmış. \"Kapağı da varmış,\" dedi, gözünü sildi.", "m8 !sukran"],
    ["Işığı yak, söndür", null, "Yaktın, söndürdün. Karşıdan biri aynısını yaptı. Yeni bir dil; iki kelimesi var: buradayım, ben de.", "m7"]),
  S("kuyruk", "", "Bütün telefonlar aynı anda öttü: iki saat sonra sokağa çıkmak yasak. Saat on. Fırının önünde iki yüz kişi, içeride on bir ekmek.",
    ["Eve dön, hamur yoğur", null, "Un vardı, maya yoktu; yoğurtla oldu. İlk ekmeğin yamuktu. İkincisi de yamuktu ama o kendi isteğiyle.", "m7 h-20 !ekmek"],
    ["Yaşlıların listesini topla", ["karizma", 4], "\"Altmış beş üstü çıkmasın, söylesin,\" diye bağırdın. Yedi pencere, yedi liste. Birinde yalnız \"gazete\" yazıyordu.", "i6 y5 e-10 !liste", "Dört pencere açılmadı. Haklılardı; saat ondu ve yüzünde atkı vardı.", "y2 m-1"],
    ["Sıraya gir", null, "Kırk dakika. Ekmek bitti, sıra bitmedi; insanlar birbirine evdeki undan bahsetti. Elin boş döndün, üç tarifle.", "m-4 e-6 !risk"]),
  S("acildi", "", "Karabatak açıldı. Rıza Usta önce masaları saydı, sonra sandalyeleri, sonra insanları.",
    ["Bardağı geri götür", null, "Rıza Usta ışığa tuttu: \"Çizilmemiş.\" Çayı o bardakta verdi. Üç ay sonra ilk çay; tadı aynıymış, sen değilmişsin.", "m13 !geri"],
    ["Herkese uzaktan selam ver", null, "Dirsekle, yumrukla, ayakla. Yedi kişi, yedi ayrı selam; hiçbiri tutmadı, hepsi güldü.", "m9"],
    ["Kapıdan bak, bir hafta daha bekle", null, "Bekledin. Çay da bekledi; çay beklemeyi sevmez ama anladı.", "m3 y1"]),
  S("bitti", "", "Sabah beşte bitti. Kimse saat beşte sevinemedi, saat onda sevindiler. Sokakta herkes herkese biraz fazla yakın duruyor.",
    ["Meydanda bir tur at, hiç acele etme", null, "Attın. İkinci turda birine çarptın; ikiniz de özür dilemediniz, ikiniz de sevindiniz.", "m12"],
    ["Rızalı sarıl", ["karizma", 3], "\"Olur mu?\" dedin. Oldu. On altı ay olmuş; kolların yerini biliyormuş.", "m14 y3", "\"Bir ay daha,\" dedi, elini kalbine koydu. O da bir sarılma sayılır; saydınız.", "m6 y2"],
    ["Penceredekilerin adını sor", null, "Karşı pencereye el salladın. \"Nevzat!\" diye bağırdı. On altı aydır birbirinize ışık yakıyordunuz; adı buymuş.", "m11 i2"]),
  // ---- February and March 2023 -----------------------------------------------------------------------------------------------------------------------------------
  S("subat", "", "Sabah. Kimse günaydın demiyor. Kahvede televizyon açık, çaylar soğumuş. Biri muhtarlığın önüne boş bir koli koydu; on dakika sonra koli dolmuştu, yanında dokuz koli daha.",
    ["Üç gece koli yap", null, "Bant, kalem, liste: battaniye, çocuk bezi, çorap. Üçüncü gece birinin koluna bir \"geçmiş olsun\" yapışmıştı; çıkarmadı. Tır sabah beşte kalktı.", "y9 i6 e-34 !koli"],
    ["Montunu ver", null, "Cebine bir çift çorap koydun, bir de not: \"Üşüme.\" O kışı hırkayla geçirdin. Üşümedin.", "y9 !usu"],
    ["Kan ver", ["beden", 3], "Sıra sokağı dönüyordu. Dört saat. Kolunda bir pamuk, elinde bir meyve suyu; içtiğin en ağır meyve suyu.", "y8 e-16 !kan", "\"Değerleriniz düşük,\" dedi hemşire, meyve suyunu yine de verdi. Kapıda sıra tuttun, başkaları için.", "y5 e-8"],
    ["₺150 gönder", null, "Dekontta küçük bir satır. Kimse görmesin diye katladın; Nuri Amca da kendi satırını katlıyordu.", "y6 p-150"]),
  S("misafir", "", "Rüzgâr Apartmanı'nın ikinci katına biri taşındı. Antakya'dan, yetmiş yaşında, adı Meryem Teyze. Elinde bir valiz, bir de anahtar. Anahtarın kapısı artık yok.",
    ["Kapıyı çal, bir tabak götür", null, "\"Buyur,\" dedi. Üç sandalye vardı, üçü de komşularınmış. Kahve yaptı; cezveyi Hatice vermiş, kahveyi Nuri, fincanı sen getirdin. İlk yudumda sustunuz.", "y7 m3 p-8 !meryem"],
    ["Evdeki fazla lambayı ver", null, "Lambayı pencereye koydu. Akşamları o pencere yanıyor; sokak bir pencere kazandı.", "y8 m5 !meryem"],
    ["Muhtara sor, ne lazım", null, "Bir liste verdi: doktor, soba, sandalye. Üçünü de buldunuz. Sandalye en uzun sürdü; herkes kendisininkini vermek istedi.", "y6 i4 e-6 !meryem"]),
  // ---- 29 October 2023 --------------------------------------------------------------------------------------------------------------------------------------------
  S("yuzuncu", "", "Meydanda fener alayı var. Yüz fener yapılacaktı, yüz dört olmuş; dördünü kim yaptı, belli değil.",
    ["Bir fener al, yürü", null, "Yürüdün. Mum iki kere söndü, iki kere yanındaki yaktı. Denizin üstünde yüz dört ışık daha yürüyordu; ters, ama aynı yöne.", "m11 y3"],
    ["Marşa sen başla", ["karizma", 4], "Yüksek başladın; ikinci satırda kimse çıkamadı, herkes güldü, baştan aldınız. İkincisinde bütün meydan bildi.", "m11 t2 i2", "Başladın. Kimse duymadı: bando da o an başlamıştı.", "m6"],
    ["Nuri Amca'yı sandalyesiyle getir", null, "\"Ellinciyi de gördüm,\" dedi, \"yüzüncüyü de. Arada iyi ki oturdum.\"", "m9 y5 e-8 !nuri"]),
];

/** What comes up now and then while those letters hang on the doors, and what comes up in any year. */
export const EVDE: Sahne[] = [
  S("sepet", "", "Üçüncü kattan bir sepet indi, ipin ucunda. İçinde bir liste, bir ellilik, bir de not: \"Üstü kalsın, sen de sağ kal.\"",
    ["Doldur, ipi iki kere çek", null, "Süt, ekmek, peynir, gazete. İpi iki kere çektin. Sepet çıktı; bir tabak sarmayla geri indi. Tabak yarın yine inecek.", "y5 h-25 e-6 !yasli"],
    ["Bir de çikolata koy · ₺5", null, "Yukarıdan bir ses: \"Şekerim var!\" Sepet yine de çikolatasız indi.", "y5 m4 p-5 !yasli"],
    ["\"Bugün çıkamam\"", null, "\"Olsun,\" dedi. Sepet yarım saat daha sallandı. Sonra biri doldurdu; sen olmayan biri.", "y-4 m-3"]),
  S("ekran", "", "Ekranda on altı küçük kare, on altı insan. Biri konuşuyor, sesi yok. On beş kişi aynı anda: \"Sesin gelmiyor.\"",
    ["Arkana kitaplık koy", null, "Herkes kitaplara baktı, sana kimse. Üç saat sürdü; ikisinde kameran kapalıydı.", "m2 e-6 i1"],
    ["Pijamanın üstüne gömlek giy", null, "Üst yarın toplantıda, alt yarın evde. Kalkman gerekti. Kalktın. On beş kişi gördü; on beşi de aynı pijamadaydı.", "m7"],
    ["\"Benim sesim geliyor mu?\"", ["maske", 4], "Geliyordu. Yalnız seninki. Toplantıyı sen bitirdin.", "m4 n2", "Gelmiyordu. Toplantıyı dudaklarınla bitirdin.", "m2"]),
  S("maya", "", "Mahallede maya bitti. Hatice'de son iki paket var; tezgâhın altında, mücevher gibi.",
    ["Bir paketi komşuyla bölüş", null, "Yarım paket sana, yarım paket karşı daireye. Akşam iki ayrı pencereden aynı koku çıktı.", "y3 m6 h-15 p-3"],
    ["Ekşi maya tut", ["irade", 4], "Kavanoza ad koydun: Kâzım. Her sabah besledin. Beşinci gün Kâzım kabardı, taştı, tezgâha yürüdü.", "m9 z1 h-15", "Kâzım üçüncü gün renk değiştirdi. Vedalaştınız.", "m2"],
    ["Bakkal ekmeği ye", null, "Yedin. Fotoğrafını çekmedin; bu bahar bunu yapan tek kişisin.", "m1"]),
  S("berber", "", "Aynada biri var: saçı kulağında, kendi kestiği perçemi yamuk. Tanıştınız. Sensin.",
    ["Makası bir daha dene", ["zihin", 5], "Arkası olmadı, önü oldu. Kimse arkanı görmüyor: herkes ekranda.", "m5", "Kulağının üstünde bir merdiven var artık. Bir hafta şapkayla uyudun.", "m-2 !sac"],
    ["Cemil'i görüntülü ara", null, "\"Sola. Daha sola. DUR.\" On beş dakika. Cemil ücret istemedi, ağladı sadece.", "m7 !cemil"],
    ["Uzat gitsin", null, "Uzattın. İkinci ayda sana yakıştı; üçüncü ayda sen ona.", "m3"]),
  // ---- it can happen to anybody -------------------------------------------------------------------------------------------------------------------------------------
  S("hasta", "", "Kahve kokmuyor. Kolonya da kokmuyor. Sabunu kokladın: sabun da bir şey demedi. Öğleden sonra telefonun kırmızı oldu.",
    ["Kapıyı kapat, gördüğün herkese söyle", null, "Son üç günde gördüğün herkesi aradın: on bir kişi. Akşam kapıda bir tencere çorba vardı; zili çalıp kaçmışlar.", "y6 i4 m2 !ev !haber"],
    ["Kimseye söyleme, evde kal", null, "Perdeler kapalı, ışık açık. Mahalle bir gün bekledi, ikinci gün bildi.", "y-4 !ev"],
    ["\"Nezledir\" de, çık", null, "Çıktın. Üç kişiyle konuştun. Bir hafta sonra ikisi aradı. Üçüncüsünü oğlu aradı, hastaneden.", "y-14 i-10 !gezdi"]),
  S("iyi", "", "Sabah. Ocakta kahve. Durdun: kahve kokuyor.",
    ["Bütün kavanozları aç", null, "Nane, kekik, karabiber. Karabibere hapşırdın; bu sefer hapşırık yalnız hapşırıktı.", "m11"],
    ["Tencereyi sahibine götür", null, "Üç kişi \"ben değilim\" dedi. Üçü de aynı tencereden bahsetti: \"Dibi biraz tutar.\"", "m8 y3 !tencere"]),
  // ---- in any year -------------------------------------------------------------------------------------------------------------------------------------------------------
  S("elektrik", "", "Bir \"tık\", sonra bütün sokak sustu; buzdolabı bile. Karanlıkta önce pencereler açıldı, sonra kapılar.",
    ["Mum yak, kapıyı aralık bırak", null, "Merdivende altı mum, altı komşu. Biri okey takımını getirdi; taşları kimse göremedi, herkes okeye döndü.", "m8 !merdiven"],
    ["Sigortaya bak", ["zihin", 4], "Sigortada bir şey yok, trafoda var. Baktığını gören beş kişi sana \"ne olmuş\" dedi. \"Trafo,\" dedin. Seni elektrikçi sandılar.", "i2 z1 m3", "Sigortayı kaldırdın, indirdin, kaldırdın. O an elektrik geldi. Herkes teşekkür etti; sustun.", "i3 y-1 m2"],
    ["Yat, uyu", null, "Gece üçte bütün ışıklar, televizyon ve süpürge aynı anda uyandı. Sen de.", "e10 m-1"]),
  S("su", "", "Musluk öksürdü, hava verdi, sustu. Kapıda kâğıt: arıza, akşama kadar. Hangi akşam, yazmıyor.",
    ["Bidonu al, Ampınar Çeşmesi'ne git", null, "Çeşmenin önünde yirmi bidon; sırayı bidonlar bekliyor. Şükran Hanım onları sayıyor. İki bidon su, bir kova dedikodu.", "e-12 m4 t1 !cesme"],
    ["Bakkaldan damacana al · ₺14", null, "Damacanayla yıkandın. Köpüklü bir lüks.", "p-14 m2"],
    ["Bekle", null, "Bekledin. Saçın da bekledi, şampuanıyla.", "m-4 !kir"]),
  S("hafif", "", "Avize bir kere sordu, sonra sustu. Mahallede herkes aynı anda birbirine aynı şeyi yazdı: \"Hissettin mi?\"",
    ["\"Hissettim\" yaz, çantaya bak", null, "Su değişecek, pil değişecek. Değiştirdin. Küçük olanlar hatırlatmak için gelirmiş; öyle derler.", "m1 !tazele"],
    ["Yaşlı komşunu ara", null, "\"Uyuyordum,\" dedi. \"Sen aradın, uyandım.\" Yine de sevindi; kapatmadı, on dakika konuştu.", "y4 m3 !yasli"],
    ["Hissetmedim de", null, "Dedin. On yedi kişi sana sarsıntıyı anlattı. Artık sen de hissettin.", "m2"]),
];

/** The bag by the door: what goes into it, for how much, and what is said of it. */
export const CANTA: { id: string; ad: string; tl: number; not: string }[] = [
  { id: "su", ad: "Altı şişe su", tl: 4, not: "Altı ayda bir değişir; değiştirilen içilir." },
  { id: "duduk", ad: "Düdük", tl: 3, not: "Bağırmak yorar, düdük yormaz." },
  { id: "fener", ad: "El feneri", tl: 12, not: "Pilsiz bir şeye yaramaz; pil aşağıda." },
  { id: "pil", ad: "Pil", tl: 5, not: "Fenerin içinde değil, yanında durur." },
  { id: "ilk", ad: "İlk yardım kutusu", tl: 18, not: "Gazlı bez, bandaj, makas. Makas kesmez; hiçbirininki kesmez." },
  { id: "battaniye", ad: "Battaniye", tl: 22, not: "Nuri Amca'nın kedisi yok ama tüyü var; battaniye kapalı pakette." },
  { id: "biskuvi", ad: "Bisküvi", tl: 6, not: "Yemeyeceksin. Yemeyeceksin." },
  { id: "evrak", ad: "Evrak kopyaları", tl: 2, not: "Kimlik, tapu, sigorta; naylonda. Naylonu bir öğretmen verdi." },
];
export const NALBUR = {
  ad: "Değirmen Nalburiye", alt: "Hasan Abi'nin rafları. Üç yüz çeşit conta, bir çeşit sessizlik.",
  not: "Kapının yanında durur, kimse görmez; bir gün herkes sorar.",
  tam: "Çanta tamam. Kapının yanına koydun, kolunla tarttın. On bir kilo iç rahatlığı.",
  dask: "Zorunlu deprem sigortası", daskNot: "Duvar senin, risk herkesin. Yılda bir ödenir; ödeyen, çatlak için para istemekten utanmaz.",
};
/** What becomes of what had been agreed on for an evening on which the doors are shut. */
export const ERTELE = {
  gezi: "Köşk'ün camındaki bütün afişlere aynı şerit yapıştırıldı: ertelendi. Senin akşamın da onların arasında.",
  yol: "Sefer iptal. Paranın tamamı hesabında: {tl}. Valizini boşaltma, kalbini de; bir gün gideceksin.",
  kupa: "Kupa ertelendi. Giriş paran geri: {tl}. Kupa dolapta, tozu alınıyor.",
  parti: "Genelge çıktı, bu akşam olmaz. Börek bende kaldı; yarısını kapına bıraktım.",
  bulus: "Bugün çıkamıyoruz. Pencereye çık, sekizde el sallarım.",
  kulup: "{ad} bundan sonra ekranda. Sandalyeler salonda, biz evde. Kamerayı açan ilk kişi çay bardağını devirdi.",
};
/** What hangs on a door that is shut, and what a watchman says. */
export const KAPIDA_KAGIT = ["Genelge camda: \"{ad}.\" Altına biri kurşun kalemle yazmış: \"Özledik.\"", "Kapı kilitli. Kâğıtta \"{ad}\", kâğıdın üstünde toz.", "\"{ad}.\" İçeride bir ışık yanıyor; kimse yok, ışık alışmış."];
export const BEKCI = {
  ilk: "Bir ekip arabası yavaşladı, cam indi: \"Hayırdır?\" Hayırdı. \"Bu seferlik,\" dediler. \"Genelge kapınızda asılı.\"",
  ceza: "Ekip arabası bu sefer durdu. Makbuz uzun, isim kısa: {tl}. \"Evde kal,\" dedi memur, yorgundu.",
  /** The same week a second time: nobody writes two papers for one address. */
  yine: ["Aynı ekip, aynı araba. Cam inmedi bu sefer; bir el evi gösterdi.", "\"Makbuzun mürekkebi kurumadı,\" dedi memur. Sen eve, o kahveye. Kahve kapalı.", "Farlar iki kere yanıp söndü. Bu, \"evde kal\"ın kısaltması."],
  /** What one may be out for. */
  neden: {
    kopek: ["Tasmayı görünce bekçi başını salladı: \"Köpek gezer.\""],
    is: ["Görev kâğıdını uzattın. Memur kâğıda değil ayakkabılarına baktı: \"Belli. Geç.\"", "\"Vardiya mı?\" \"Vardiya.\" Ekip arabası yoluna gitti, sen de."],
    emanet: ["\"Kime?\" dediler. Paketin üstündeki adı okudun. \"Soğutma,\" dediler.", "Ekip arabası yavaşladı, elindekini gördü, hızlandı. Kapı kapı gezen tek kişi sensin."],
    donus: ["Boş çantayı açıp gösterdin. \"Dönüş,\" dedin. \"Dön,\" dediler."],
    ekmek: ["Elinde bir file, saat on yediye var. Ekip arabası yavaşlamadı bile: ekmek herkesin."],
    hasta: ["\"Eczaneye,\" dedin, burnun da aynı şeyi söyledi. Memur bir adım geri çekilip yolu gösterdi."],
  },
};
/** What is said of a day one spends behind one's own door. */
export const EVDESIN = ["Kapıda çorba var. Tencere geçen günkünden büyük.", "Ateşin düştü. Kahveyi kokladın: yok.", "Pencereden biri el salladı; sen de. Bugünün konuşması buydu.", "Aynaya \"iyiyim\" dedin. Ayna inanmadı ama ısrar etmedi.", "Kapının altından bir bulmaca itildi. Üç kare doldurulmuş, kolayları."];
export const AGIR = "Gece nefesin merdiven çıkar gibi. Merdiven yok; yataktasın. Şükran Hanım telefonda: \"Bekleme.\"";
