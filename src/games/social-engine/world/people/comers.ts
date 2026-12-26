// The neighbours' own years. A shop keeps its nickname whoever opens the shutter, and a bell keeps the name that is written on it: the
// street is slower than its people. What is said the day somebody is carried down the stairs for the last time, the day a van stands
// at the door, the day two of them sign one book, and the first week of whoever comes after.
//
// {a} and {b} are what the street calls them, {y} the name whoever is new came with; {a.in}, {a.e} and the rest take their endings.
// What each answer leaves behind: m spirits, e energy, p lira, i the name one has, r with everybody who was close to them, n with
// whoever is new, x with the one who goes (it is remembered in the last glass of tea).
import type { Way } from "../work/moments.ts";
import type { Attr } from "../../core/types.ts";

export type Said = { id: string; text: string; ways: Way[]; if?: "dukkan" | "daire" | "yasli" | "genc" };
const A = (id: string, text: string, more: Partial<Said>, ...ways: Way[]): Said => ({ id, text, ways, ...more });
const at = (a: Attr, n: number): [Attr, number] => [a, n];

/** Names nobody in the street has yet. Whoever has just moved in brings one, and mostly keeps it to themselves. */
export const FIRST: { k: string[]; e: string[] } = {
  k: "Asuman Belgin Ceyda Dicle Ebru Figen Gonca Handan İpek Jale Kadriye Lerzan Mine Nihal Oya Pervin Reyhan Sevda Şule Tülin Ülker Vildan Yeliz Zerrin Ahu Berrak Ece Hale Nalan Suna Melike Sibel Perihan Aslı Leman Bahar Gözde Müge Safiye Tuba".split(" "),
  e: ("Adnan Bülent Cihan Doğan Engin Fikret Gürkan Haluk Irmak İlker Kerem Levent Murat Nedim Orhun Polat Recep Selim Şahin Taner Uğur Volkan Yavuz Zafer Alper Cenk Ertan Hamdi Korhan Sinan " +
    "Metin Tarkan Vedat Sabri Rüstem Oktay Nail Muzaffer Kudret İrfan Galip Faruk Erdal Dursun Celal Bora Ayhan Tamer Serkan Raif Özgür Mithat Lütfü Kâzım İhsan Gökhan Fuat Emin Cevat Aydın").split(" "),
};
export const LAST = "Akpınar Balcıoğlu Cebeci Duman Elverir Fırtına Gökmen Harmancı Işıldak İncesu Kavaklı Limoncu Merdiven Narlı Ocakçı Pınarbaşı Rüzgâroğlu Saatçi Şenyuva Tokmak Uçarlı Vişne Yazgan Zeytinci".split(" ");

// ---- the last time down the stairs ---------------------------------------------------------------------------------------------------------------
export const FAREWELL: Said[] = [
  A("sela", "Öğleye doğru sela okundu, bir isim geçti: {a}. Çay ocağında bütün bardaklar aynı anda masaya kondu.", {},
    ["Omuz ver", null, "Dört kişi taşıdınız, kırk kişi yürüdü. Dönüşte tramvay boştu; kimse binmedi.", "r8 i2 m-3 e-10"],
    ["Helva kavur, kapı kapı dağıt", null, "Un, yağ, sabır. Kokusu üç sokağı dolaştı; herkes kendi ölüsünü hatırladı.", "p-40 r10 m1 e-8"],
    ["Camı aç, dinle", null, "Dinledin, camı kapattın. Akşam kimse nerede olduğunu sormadı; bu da bir soruydu.", "m-2 r-2"]),
  A("sandalye", "{a.in} sandalyesi bu sabah boş. Çaycı yine de bir bardak koymuş. Kimse kaldırmıyor.", {},
    ["Bardağı sen iç", null, "Soğuktu, dört şekerliydi. Doktor yasaklamıştı; demek kimseye söylememiş.", "r6 m-2"],
    ["Karşısına otur, bir şey deme", null, "Yanına biri daha oturdu, sonra biri daha. İkindiye kadar on bir kişi hiçbir şey konuşmadı.", "r8 m1"],
    ["Yürü, geç", null, "Üç adım sonra bağcığını bağladın. Bağlıydı.", "m-3"]),
  A("kepenk", "{a.in} kepengi inik. Camda bir kâğıt: \"Cenaze nedeniyle.\" Altına biri kurşun kalemle yazmış: \"Borcum vardı.\"", { if: "dukkan" },
    ["Altına \"benim de\" yaz", null, "Akşama kâğıtta on dört imza vardı. Bir muhasebeci toplasa dükkânı satın alırdınız.", "r9 m1"],
    ["Kâğıdı düzelt, bandını yenile", null, "Yağmur geliyordu. Kâğıt bir hafta dayandı; bant senden.", "r6"],
    ["Alışverişini karşıdan yap", null, "Karşıdaki de kapalıydı. Kâğıdında \"Karşıdayım\" yazıyordu; o da cenazedeydi.", "m-2 r-1"]),
  A("ayakkabi", "Bir kapının önünde kırk çift ayakkabı. {a.in} kapısı; hiç bu kadar misafiri olmamıştı.", {},
    ["Gir, tabak taşı", null, "Mutfakta ağlanıyor, salonda susuluyordu. Sen koridordaydın; en çok sana sarıldılar.", "r9 m-1 e-8"],
    ["Ayakkabıları çiftle", null, "Kimse görmedi sandın. Çıkan herkes ayakkabısını eşiyle, burnu kapıya dönük buldu.", "r7 m3 e-4"],
    ["Mendil bırak, dön", null, "Mendil bitti. Akşam biri paketini geri getirdi, içi doluydu; başkası almış.", "p-6 r3"]),
  A("kedi", "Kapının önünde üç kedi oturuyor. {a} artık çıkmayacak; onlara söyleyen yok.", {},
    ["Sen söyle", null, "Söyledin. Biri kalktı, gitti. İkisi akşama kadar bekledi; belli ki seni tanımıyorlardı.", "r4 m-2"],
    ["Her sabah sen besle", null, "Üçüncü sabah senin kapındaydılar. Vasiyet böyle de açılırmış.", "p-25 r6 m4"]),
  A("foto", "Mahalle grubuna bir fotoğraf düşmüş: {a}, saçları kendi renginde, gülüyor. Altında kırk iki kalp.", {},
    ["Bir anını yaz", at("karizma", 4), "Üç satır yazdın. Kızı aradı: \"Bunu bilmiyorduk,\" dedi. Güldü, ağladı, teşekkür etti; sırayla.", "r9 m2", "Yazdın, sildin, yazdın. Sonunda \"Başımız sağ olsun\" gitti. O da bir cümle.", "r3"],
    ["Kalp koy", null, "Kırk üç.", "r1"]),
  A("anahtarlik", "{a.in} cebinden dokuz anahtar çıkmış. Altısının kapısını kimse bilmiyor. Muhtar mahalleyi dolaşıyor.", { if: "yasli" },
    ["Muhtarla dolaş", null, "İkisi komşu eviymiş, \"lazım olur\" diye. Biri senin kapın. Hiç söylememişti.", "r8 m2 e-8"],
    ["\"Birini ben saklayayım\"", null, "En küçüğünü aldın. Neyi açtığını bilmiyorsun; o yüzden her şeyi açabilir.", "m3 r3"]),
];

// ---- a van at the door --------------------------------------------------------------------------------------------------------------------------------
/** Why somebody goes: read out inside {neden}. */
export const WHY: Record<"dukkan" | "daire" | "yasli", string[]> = {
  dukkan: ["\"Kırk yıl aynı kapıyı açtım, bir kere de kapatayım dedim.\"", "\"Ege'de bir bahçe aldım. Üç zeytin, bir ben.\"", "\"Devrettim. Defteri de devrettim, borcun orada duruyor.\"", "\"Oğlan 'gel buraya' dedi. Buranın orası olduğunu bilmiyor.\""],
  daire: ["\"Şirket Ankara'ya taşınıyor. Deniz sığmamış, bırakıyoruz.\"", "\"Memlekete dönüyorum. Annem soba yakmayı unutmuş.\"", "\"Balkonlu bir yer buldum. Balkon var, manzara yok; sırayla.\"", "\"Bir yıl gidip göreceğim.\" Bir yıllık bavul böyle büyük olmaz."],
  yasli: ["\"Kızım 'gel' dedi. Üçüncü deyişinde duydum.\"", "\"Merdivenler benden genç.\"", "\"Torun 'dede' demiş, telefonda. Gidip bir daha dedirteceğim.\""],
};
export const LEAVING: Said[] = [
  A("kamyonet", "{a.in} kapısında bir kamyonet. Koltuk ters, halı rulo, saksı kucakta. {neden}", {},
    ["Koltuğun öbür ucundan tut", null, "Merdivende sıkıştı, üç kişi akıl verdi, biri kapıyı söktü. Kapı da gitti onunla.", "x12 r5 m2 e-12"],
    ["Saksıyı sen al", null, "\"Haftada bir su,\" dedi. \"Konuşursan iki.\"", "x8 m4"],
    ["El salla", null, "El salladı. Kamyonet köşeyi dönünce elini indirmeyi unuttun.", "x2 m-2"]),
  A("tabak", "{a} kapına geldi, elinde bir tabak. Senin tabağın. \"Üç yıldır bende,\" dedi. {neden}", {},
    ["Doldur, geri ver", null, "Dolu tabakla gitti. O tabak bir gün başka bir mahallede, başka bir kapıda duracak.", "p-12 x10 m3"],
    ["\"Sende kalsın\"", null, "\"Kalsın,\" dedi. İkiniz de tabağa baktınız; tabak bir şey demedi, tabak zaten.", "x6 m1"]),
  A("vapur", "{a} bu sabah vapura iki bavulla binmiş. {neden} İskeledekiler akşam anladı: dönüş jetonu almamış.", { if: "genc" },
    ["Telefon et", null, "Açtı. Arkada başka bir martı bağırıyordu. \"Buradakiler daha terbiyesiz,\" dedi, sevindi.", "x8 m2"],
    ["Penceresine bak", null, "Perde yok, ışık yok, çivi izi var. İnsan çividen anlaşılırmış.", "m-2"]),
  A("cay", "Çay ocağında {a.in} vedası var. Herkes gelmiş, konuşan yok. {neden}", {},
    ["Hesabı sen öde", null, "\"Olmaz,\" dedi. Oldu. Cüzdanını çıkarıp çıkarıp koydu; son kez.", "p-18 x9 r4 i1"],
    ["Bir şey hatırlat, güldür", at("karizma", 4), "Hatırlattın. Önce o güldü, sonra ocak. Çaycı tepsiyi bıraktı.", "x12 r5 m4", "Hatırlattığın başkasıymış. O da güldü, ayıp olmasın diye.", "x4 m1"],
    ["Bardağını bitir, kalk", null, "Sen kalkınca herkes kalktı. Meğer sen bekleniyormuşsun.", "x2"]),
  A("grup", "{a} mahalle grubundan ayrıldı. Üç saniye sonra geri eklendi. Sonra bir daha ayrıldı. {neden}", {},
    ["Özelden yaz", null, "\"Oradakiler 'günaydın' yazmıyormuş,\" dedi. Her sabah yazacağına söz verdin. Dört gün yazdın.", "x7 m1"],
    ["Bir daha ekle", null, "Bir daha ayrıldı. Ama iki dakika bekledi.", "x3 m2"]),
];

// ---- one book, two signatures -----------------------------------------------------------------------------------------------------------------------------------
export const WED: Said[] = [
  A("davetiye", "{a} ile {b} evleniyor. Davetiyede ikisinin de adı yanlış; matbaacı da davetli.", {},
    ["Git, çeyrek tak", null, "Taktın. Takı memuru adını bağırdı, yanlış bağırdı; o gün herkesin adı yanlıştı.", "p-240 x14 r4 i2 m5"],
    ["Git, iki elin cebinde", null, "Takı sırasında tuvaletteydin, pasta sırasında salonda. İkisi de fark edildi.", "x3 m4 i-1"],
    ["Çiçek yolla", null, "Çiçekte \"Mutluluklar\" yazıyordu, kurdelesi başka düğündenmiş: \"Yeni şubemize hayırlı olsun.\"", "p-45 x6"]),
  A("bankta", "Altı aydır aynı bankın iki ucunda oturuyorlardı: {a} ile {b}. Bugün ortada oturuyorlar. Cumaya nikâh var.", {},
    ["Şahit ol", null, "\"Kendi isteğiyle mi?\" dedi memur. \"Bank şahit,\" dedin. Sen de imzaladın, bank imzalayamadı.", "x16 m5 i1 e-6"],
    ["Pilavı sen yap", null, "Tencere elli kişilikti, yetmiş kişi yedi. Pilav bu konuda bir şey söylemedi.", "p-60 x12 r5 m3 e-12"],
    ["Uzaktan sevin", null, "Sevindin. Bank boş kaldı; akşam iki kişi daha oturdu, iki ucuna.", "m3"]),
  A("diz", "{a} iskelede diz çöktü; herkes bağcığını bağlıyor sandı. {b} \"Evet\" dedi. Bağcık da çözükmüş.", {},
    ["Alkışı başlat", null, "Alkış vapura kadar gitti. Kaptan düdük çaldı; tarife üç dakika kaydı, kimse şikâyet etmedi.", "x10 r3 m6"],
    ["Düğüne kadar bekle", null, "Düğün iki hafta sonraydı. Masa numaran yoktu; çocuk masasına oturdun, en iyi masaymış.", "p-60 x8 m6"]),
];

// ---- whoever comes after ----------------------------------------------------------------------------------------------------------------------------------------------
export const COMING: Said[] = [
  A("tabela", "{a.in} kepengi açıldı. Tezgâhta {y}, {bag}. Tabelayı değiştirecekmiş; mahalle \"Dursun,\" dedi. Akşama ona da {a} diyorlardı.", { if: "dukkan" },
    ["Gir, bir şey al", null, "Paranın üstünü yanlış verdi, sen düzelttin, o teşekkür etti. İlk müşterisi değildin, ilk düzelteni oldun.", "p-15 n14 m2"],
    ["\"Sen {a} değilsin\"", null, "\"Değilim,\" dedi. \"Ama terliği oluyor.\"", "n6 m3"],
    ["Camdan bak", null, "Rafları silerken seni gördü, bezi salladı. Selam mıydı, toz muydu, belli değil.", "n3"]),
  A("sira", "{y}, {bag}, dükkânda her şeyi başka yere koymuş. Müşteri kendi arıyor, kendi buluyor, parasını kendi bozuyor. Yine de ona {a} diyorlar.", { if: "dukkan" },
    ["Eski yerlerini göster", null, "Bir öğleden sonra sürdü. En son tartıyı koydunuz. \"Bunu nereye koyardı?\" dedi. İkiniz de sustunuz.", "n16 e-8 m1"],
    ["\"Böylesi daha iyi\"", null, "Değildi. Ama sevindi; üç gün sonra her şey eski yerine döndü.", "n9"]),
  A("defter", "{y} veresiye defterini açmış, kapı kapı geziyor: \"{a.in} defterinde siz de varsınız.\" Senin sayfanda bir çay ile bir gülen yüz var.", { if: "dukkan" },
    ["Çayın parasını ver", null, "Verdin. Gülen yüzün karşılığını sordun; onun hesabı kapanmıyormuş.", "p-2 n12 m2"],
    ["Sayfayı iste", null, "Kopardı, verdi. Cüzdanında duruyor, fişlerin arasında, hâlâ gülüyor.", "n8 m4"]),
  A("zil", "{a.in} dairesine biri taşındı: {y}. Zildeki isim sökülmüyor; bir hafta uğraştı, sonra vazgeçti. Postacı kararını vermiş, mahalle de: o da {a}.", { if: "daire" },
    ["Börek götür", null, "Böreğe baktı, sana baktı. \"Karşı pencere,\" dedin. \"Ha,\" dedi, \"terlikleriniz güzel.\"", "p-20 n16 m2"],
    ["Kutularını taşı", null, "Kutuların üstünde \"mutfak\", \"kitap\", \"bilmiyorum\" yazıyordu. En ağırı üçüncüsüydü.", "n14 e-12"],
    ["Perdeden bak", null, "O da bakıyordu. El salladınız, ikiniz de perdeye.", "n4"]),
  A("keman", "Üst katta biri keman öğreniyor: {y}, {a.in} dairesinde. Zilde hâlâ {a} yazıyor. Aynı dört nota; sokak ezberledi.", { if: "daire" },
    ["Beşinci notayı ıslıkla", null, "Ertesi akşam beş nota çaldı. Altıncı için kapına geldi.", "n14 m4"],
    ["\"Akşam sekizden sonra çalma\"", null, "Sekize kadar çalıyor. Yedide herkesin işi çıkıyor.", "n-4 m1"],
    ["Alkışla", null, "Camdan alkışladın. İki cam daha katıldı. Bis yaptı; aynı dört nota.", "n12 m3"]),
  A("kizim", "{y} seni sokakta durdurdu. \"Bana {a} demeyin,\" dedi. \"Olur {a},\" dedin. Alışkanlık.", { if: "daire" },
    ["Adıyla çağırmaya söz ver", null, "Bir hafta tuttun. Sonra o sana kapıdan seslendi: \"Ben {a}, tuz var mı?\"", "n13 m3"],
    ["\"Burada böyle\"", null, "\"Burada böyle,\" diye tekrarladı, düşündü, omuz silkti. Mahalleli olmuştu; sekiz günde.", "n9"]),
];
/** What whoever takes over is to whoever was there before. */
export const BOND: Record<"k" | "e", string[]> = { k: ["kızı", "yeğeni", "torunu"], e: ["oğlu", "yeğeni", "torunu"] };

/** The other half of one's own bed. It is said once in a life. */
export const WIDOW: Said = A("es", "Bu sabah iki bardak çay koydun. Birini kimse içmedi. {a}, uykusunda; pencere açıktı, çiçekler sulanmıştı.", {},
  ["Yanına otur", null, "Kapı çalındı, açmadın. Bir daha çalındı. Öğlen açtın; mahalle merdivende oturuyormuş, herkes bir basamakta.", "r10 m-12"],
  ["Komşuya haber ver", null, "Söyledin. Cümle kısa sürdü, sokak uzun. Akşam kapında on dört tencere vardı.", "r12 m-14"]);

/** The same, long before its time. What it was stands behind it, in one line. */
export const WIDOWED: Said = A("eserken", "Telefon çaldı. Karşıdaki ses önce adını söyletti, sonra oturmanı istedi. {a}.", {},
  ["Yola çık", null, "Koridor uzundu, lambası titriyordu. Elini tuttun; bir süre daha sıcaktı. Kapıda bekleyen mahalle hiç konuşmadı.", "r10 m-16"],
  ["Komşunun kapısını çal", null, "Kapı açıldı, bir şey diyemedin. Terliğiyle çıktı, çantasını almadı, seninle geldi.", "r14 m-15"]);
/** What a friend has left for one, in a box with one's name on it. */
export const KEEPSAKE: string[] = [
  "Sana bir kutu bırakmış: tavla takımı, bir zarı eksik. Eksik olan sendeydi, yıllardır.", "Sana bir zarf bırakmış. İçinde bir fotoğraf: ikiniz, gülerken. Kimin çektiğini hatırlamıyorsun.",
  "Sana saatini bırakmış. On dakika geri; düzeltmedin.", "Sana bir anahtar bırakmış, etiketinde \"sen bilirsin\" yazıyor. Bilmiyorsun. Saklıyorsun.",
];

// ---- in the paper, for whoever was not asked -----------------------------------------------------------------------------------------------------------------------------
export const NEWS: Record<"cenaze" | "veda" | "dugun" | "yeni" | "bebek", string[]> = {
  cenaze: ["{a} toprağa verildi. Meydanda o saatte bir tek martılar konuştu.", "{a.in} ardından çay ocağı bir gün şekersiz çalıştı.", "{a} gitti. Kepenkler yarıya indi; kimse söylememişti."],
  veda: ["{a} taşındı. Kamyonetin peşinden iki çocuk, bir köpek koştu.", "{a} gitti. Anahtarı bakkala bırakmış, \"kim gelirse\" diye.", "{a} mahalleden ayrıldı; veda etmeyi iki kere unuttu, iki kere geri geldi."],
  dugun: ["{a} ile {b} evlendi. Halay meydanı iki tur döndü, sayan olmadı.", "{a} ile {b} imzayı attı. Kalem memurda kaldı, memur mahallede."],
  yeni: ["{a.in} yerine {y} geldi. Üç gün adı sorulmuş, dördüncü gün {a} olmuş.", "{y} artık {a}. Kendisine de öyle söylenmiş."],
  bebek: ["{a} ile {b.in} bebeği olmuş. \"Kime benziyor?\" oylamasında muhtar önde.", "{a} ile {b} artık üç kişi. Sokak iki akşamdır fısıldıyor; bebek bağırıyor."],
};
