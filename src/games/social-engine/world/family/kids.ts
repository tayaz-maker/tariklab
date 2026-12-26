// A child of one's own, from two lines on a stick to a suitcase in the hall: what comes up on the way, who looks after them by
// day, where they go to school and what else they go to. Nobody is hurt in here, and whatever a teenager gets wrong is talked
// about, not punished.
//
// {c}: the child; {e}: the other parent; with an ending: {c.in} {c.i} {c.e} {c.de} {c.den}. {sen}: what the child calls the
// player. What each answer leaves behind is written small:
//   with the child   r how close, n how glad, o how school goes, l the weight of lessons, w the weight of friends
//   in the child     a open or shy, u easy or stubborn, k curious; and a tenth of an ability: z head, b body, s street,
//                    t tongue, v will, x poker face
//   with the player  m spirits, e energy, p lira, h the peace at home, i the name one has in the street, d dirt in the flat,
//                    g the grandparents
import type { Attr } from "../../core/types.ts";
import type { Way } from "../work/moments.ts";

export type Stage = "yolda" | "bebek" | "kucuk" | "okul" | "ergen" | "genc";
export type Fit =
  | "esli" | "essiz" | "yaz" | "kis" | "kres" | "nine" | "bakici" | "anahtar" | "servis" | "ders" | "arkadas" | "kursu" | "gergin" | "kardesli" | "tek" | "uzun" | "sira" | "erkek" | "kadin" | "bahar" | "okur" | "calisir" | "ayri" | "okulda";
export type KidMoment = {
  id: string;
  /** From which age to which: a whole number for `to` takes that year in, a broken one is where it stops. While it is on the way: how many
   *  days before the day. */
  from: number;
  to: number;
  text: string;
  ways: Way[];
  if?: Fit;
  /** Not again for so many days; left out: once in a childhood. */
  gap?: number;
  w?: number;
};
const K = (id: string, from: number, to: number, text: string, more: Partial<KidMoment>, ...ways: Way[]): KidMoment => ({ id, from, to: Number.isInteger(to) && to < 90 ? to + 1 : to, text, ways, ...more });
const at = (a: Attr, n: number): [Attr, number] => [a, n];

// ---- on the way ------------------------------------------------------------------------------------------------------------------------------
/** In the months before, in this order: each at so many days to go. */
export const COMING: KidMoment[] = [
  K("cubuk", 244, 252, "Banyoda bir çubuk. İki çizgi. İkiniz de çizgileri iki kere saydınız; ikisinde de iki çıktı.", {},
    ["Sarıl", null, "Uzun sürdü. Sonra aynı anda \"kime söyleyelim\" dediniz. Yarım saat sonra kimseye söylenmemişti, herkes biliyordu.", "h9 m9"],
    ["\"Emin miyiz?\"", null, "Eczacı da emindi, alt kattaki de. Bir sen soruyordun.", "h-3 m4"],
    ["Memleketi ara", null, "Annen telefonu düşürdü. Baban \"Düşürdü,\" dedi, o da telefonu düşürdü.", "h5 m7 g9"]),
  K("aserme", 180, 215, "Gece bir buçuk. Erik lazım. Mevsimi değil. Bunu ikiniz de biliyorsunuz, erik de biliyor.", {},
    ["Çık, bul", at("sokak", 3), "Manav İlyas'ın arka rafında bir kavanoz komposto. İçinde erik vardı; bir zamanlar.", "h9 e-10 p-18 m3", "Açık tek yer benzin istasyonuydu. Erikli sakızla döndün. Çiğnendi, affedildi.", "h4 e-10 p-6"],
    ["\"Yarın pazardan alırız\"", null, "Yarın canı erik istemedi. Turşu istedi. Turşu vardı; o da artık istenmiyordu.", "h-5 m-1"],
    ["Erik resmi göster", at("karizma", 4), "Güldü. Sonra ciddileşti: \"Bu daha kötü yaptı.\" Yine de güldü.", "h6 m3", "Baktı. Telefonu geri verdi. Oda biraz soğudu.", "h-6"]),
  K("isim0", 120, 150, "Buzdolabında isim listesi. {e} üç isim yazmış, sen iki. En altta tükenmezle bir isim daha var; kimsenin yazısı değil.", {},
    ["\"Annemin yazısı\"", null, "Anahtarı varmış. Listeye bakmaya değil, yoğurt bırakmaya gelmiş. Yoğurt da vardı.", "g4 h-2 m3"],
    ["Üstünü çiz", null, "Ertesi sabah isim geri gelmişti. Bu sefer büyük harfle.", "g-4 h4 m2"],
    ["Hiç konuşma", null, "Konuşulmadı. Doğacak olan bile gerildi.", "h-1"]),
  K("ultrason", 95, 118, "Ultrason. Doktor ekranı gösterdi: \"Bakın, el sallıyor.\" Ekranda hava durumu vardı.", {},
    ["\"Görüyorum\"", null, "Görmüyordun. Çıkışta {e} \"Ben de görmedim,\" dedi. İkiniz de el sallamıştınız.", "h7 m6"],
    ["\"Hangisi eli?\"", null, "Doktor gösterdi. Elmiş. Beş parmak: saydınız, çıkışta bir daha saydınız.", "h6 m7"]),
  K("besik", 25, 60, "Beşik kutudan yetmiş bir parça çıktı. Kılavuzda altmış sekiz yazıyor.", {},
    ["Kur", at("zihin", 4), "Üç parça arttı. Beşik sallanıyor; sallanması gerekiyordu.", "h6 e-12 m4", "Kurdun. Beşik oldu, ama kapısı da var. Kimse beşikte kapı görmemişti.", "h3 e-16 m2"],
    ["Nalbur Hasan'ı çağır", null, "On dakikada kurdu. Artan üç parçayı cebine koydu. \"Bunlar bende dursun,\" dedi.", "p-40 h3"],
    ["\"Zamanı var daha\"", null, "Var sanıyordun. Kutu üç hafta salonda sehpalık yaptı.", "h-6 m-1"]),
];

// ---- a baby ------------------------------------------------------------------------------------------------------------------------------------
const BEBEK: KidMoment[] = [
  K("gece", 0, 1.3, "Saat üç. Ağlıyor. İkiniz de uyuyor gibi yapıyorsunuz. İkiniz de iyi oyuncusunuz.", { if: "esli", gap: 40, w: 1.6 },
    ["Kalk", null, "{c} omzunda uyudu. Sen de olduğun yerde uyudun, ayakta. Uyandığınızda ikiniz de aynı yerdeydiniz.", "r6 n5 h5 e-14"],
    ["Nefesini düzenle, bekle", at("maske", 4), "{e} kalktı. Sabah \"Ne düzenli uyuyorsun,\" dedi. Çayın açık geldi.", "h-5 e3", "\"Horlamayı unuttun,\" dedi karanlık. İkiniz de kalktınız.", "h-2 r3 e-10"],
    ["\"Sıra sende\"", null, "Sıra kimdeydi, tartışıldı. Tartışma bitince {c} çoktan uyumuştu.", "h-6 e-7"]),
  K("geceT", 0, 1.3, "Saat üç. {c} ağlıyor. Yanına bakıyorsun: yanın boş. Sıra yine sende.", { if: "essiz", gap: 40, w: 1.6 },
    ["Omzunda gezdir", null, "Salonda kırk bir tur. Kırk birincide uyudu. Kırk ikinciyi alışkanlıktan attın.", "r8 n6 e-15"],
    ["Ninni söyle", at("karizma", 3), "Sözlerini hatırlamadığın yere tramvay duraklarını koydun. İskele'de uyudu.", "r8 n8 e-10 t1", "Sesin çatladı. Sustu, baktı. Merak ettiği için sustu, beğendiği için değil.", "r5 n3 e-12"]),
  K("kelime", 0.8, 1.7, "{c} ilk kelimesini söyledi. Kelime \"tam\". Tramvay mı demek istedi, bir şeyi mi onayladı, belli değil.", {},
    ["\"{sen} dedi\" diye yay", null, "Kimse inanmadı. {c} de inanmadı; yine \"tam\" dedi.", "h-2 m5 n3"],
    ["Tramvayı göster", null, "Tramvay geçti. \"Tam!\" Vatman kornaya bastı. İkisi de haklıydı.", "r6 n8 k4 m5"],
    ["Kaydet, gruba yolla", null, "On dört kalp, bir \"nazar değmesin\", bir de tramvay saati.", "i2 m4"]),
  K("ates", 0.3, 3, "{c.in} ateşi var. Derece otuz sekiz buçuk diyor. İkinci derece de otuz sekiz buçuk diyor; anlaşmışlar.", { gap: 200, if: "kis", w: 1.4 },
    ["Acile götür", null, "Doktor ağzına baktı. \"Diş,\" dedi. Üç harf, kırk beş lira. Yine de ömrünün en iyi haberi.", "r5 n3 p-45 e-12 m2"],
    ["Ilık su, ince örtü, saat başı ölç", at("zihin", 4), "Sabaha karşı indi. {c} acıktı, sen ağladın; o sırayla.", "r8 n5 e-14 z1", "İnmedi, çıktı. Taksi, acil, diş. Yol boyunca kendine kızdın.", "r5 p-65 e-16 m-3"],
    ["Müzeyyen Teyze'yi çağır", null, "Tülbent, ılık su, üç dua. Ateş düştü. Hangisi düşürdü, o günden beri tartışılıyor.", "r3 n3 i1 e-6"]),
  K("emek", 0.55, 0.95, "{c} emekliyor. Evdeki her şeyin alt kısmı artık onun.", {},
    ["Yere sen de in", null, "Dünya oradan başka görünüyor: kanepe bir dağ, sen bir dağın sahibi. Bir de altı aydır aradığın kumandayı buldun.", "r8 n9 e-5 m6"],
    ["Prizleri, köşeleri kapat", null, "Her şeye kapak taktın. Artık hiçbir çekmeceyi siz de açamıyorsunuz.", "n3 p-30 m1"],
    ["Yolunu yastıkla kes", null, "Yastığa baktı. Üstünden geçti. Yastığa bir daha bakmadı.", "n2 b1 v1"]),
  K("komsu", 0, 2, "Alt kattan biri kapıda: \"Bu çocuk hep mi ağlıyor?\" Hep değil. Bazen uyuyorsunuz.", { gap: 150 },
    ["Kucağına ver", null, "{c} sustu. Kadın kırk dakika kaldı. Giderken \"Yarın yine ağlarsa…\" dedi, umutla.", "i3 n4 m3"],
    ["\"Kusura bakmayın\"", null, "Bakmadı. Ama süpürge sapı o gece tavana iki kere vurdu; ritmi tutuyordu.", "i-1 m-1"],
    ["\"Siz hiç ağlamaz mısınız?\"", at("karizma", 5), "Düşündü. \"Geçen salı,\" dedi. İçeri girdi, anlattı.", "i3 m2", "\"Ben evimde ağlarım,\" dedi. Kapı.", "i-3"]),
  K("asi", 0.1, 1.2, "Aşı günü. Hemşire \"Bakma,\" dedi. Sana.", {},
    ["Bak", null, "Baktın. {c} ağlamadı. Oda biraz döndü; sana şeker verdiler.", "r5 m2"],
    ["Bakma, şarkı söyle", null, "Şarkı bittiğinde iş de bitmişti. Koridordaki dört bebek de susmuş, devamını bekliyordu.", "r6 n5 m4"]),
  K("adim", 0.95, 1.4, "Masadan koltuğa üç adım. Dördüncüde bütün dünyayı gördü, beşincide halıyı.", {},
    ["Alkışla", null, "Oturduğu yerden o da alkışladı. Kendini en iyi alkışlayan oydu.", "r5 n9 b2 v2 m8"],
    ["Hemen kaldır", null, "Kaldırdın. İndirmeni istedi. O günden sonra hep indirmeni istedi.", "r6 n2 v1 m5"],
    ["Kameraya çek", null, "Çektin. Görüntüde bir ayak, tavan ve \"Yürüyor! Yürü…\" diyen bir ses var.", "n4 m6 g6"]),
  K("mama", 0.5, 2, "Mama saati. Kaşık uçak, ağız hangar. Hangar kapalı.", { gap: 90 },
    ["Uçağı kendin ye", null, "Kendi ağzına indirdin. {c} hangarı açtı, ama itiraz için. Fırsat bu fırsattı.", "n6 r4 m3 d3"],
    ["Bekle, acıkır", null, "Acıktı. Gece iki buçukta.", "u2 e-9"],
    ["Tramvay de, uçak deme", null, "\"Tam!\" Kapı açıldı. Dört durak yedi, son durakta uyudu.", "n8 r5 d2"]),
  K("uyku", 0, 2, "Uyumuyor. Arabada uyurmuş bebekler. Araban ya yok ya uykun var; tramvay var.", { gap: 120 },
    ["Üç sefer tramvay", null, "İkinci turda uyudu. İnerken uyandı. Üçüncü turda sen uyudun, o seni bekledi.", "r7 n6 p-9 e-9"],
    ["Süpürgeyi çalıştır", null, "Uyudu. Süpürge susunca uyandı. O gece ev çok temizlendi.", "n4 d-20 e-10"],
    ["Karanlıkta anlat", at("zihin", 3), "Gününü anlattın: fırın, fatura, tramvay. Faturada uyudu. Herkes orada uyur.", "r8 n5 k2 e-4", "Gününü anlattın. Merak etti, uyanık kaldı.", "r6 k4 e-9"]),
  K("benzer", 0, 0.6, "Gelen herkes birine benzetiyor: burnu {e.in}, kulağı senin. Bakışı Bakkal Rıza'ya benziyormuş; açıklama yok.", {},
    ["\"Bana benziyor\"", null, "Aynaya tuttun. {c} aynadakini sevdi, seni de sevdi. İkisini ayrı ayrı.", "r5 n3 m5"],
    ["\"Kendine benziyor\"", null, "Oda sustu. Müzeyyen Teyze \"Doğru,\" dedi, ağladı. Neden, kimse bilmiyor.", "a2 i2 m4"]),
];

// ---- three to five ---------------------------------------------------------------------------------------------------------------------------------
const KUCUK: KidMoment[] = [
  K("hayir", 1.5, 2, "Yeni kelimesi: \"Hayır.\" Soru sormamıştın.", { gap: 240 },
    ["\"Uyumak yok\"", null, "\"Hayır!\" dedi, yattı, uyudu. Yöntem bir hafta çalıştı; sonra {c} de çalıştı.", "r4 n3 t1 e4 m4"],
    ["Sen de \"hayır\" de", null, "On bir kere karşılıklı. On ikincide güldü. Kimin kazandığı zapta geçmedi.", "n6 r5 v3 e-3 m3"],
    ["Sabret", null, "Sabrettin. \"Hayır,\" dedi sabrına.", "v3 m-2"]),
  K("kumanda", 1.2, 2, "Kumanda kayıp. {c} çamaşır makinesinin önüne oturmuş, kapağa bakıyor; yayını bekliyor.", {},
    ["Makinenin içine bak", null, "Kumanda, tek çorap, yarım simit, senin anahtarın. Makineyi çalıştıran olmamış; bu sefer.", "k5 r3 n2 m2"],
    ["Bir gömlek at, yanına otur", null, "Kapağın önünde yan yana. Siyah beyaz bir gömlek döndü durdu. Kırk dakika, reklamsız.", "r7 n8 d-8 m4"],
    ["Yeni kumanda al", null, "Eskisi ertesi gün çıktı. Şimdi iki kumanda var, ikisi de onda.", "n3 p-35 m1"]),
  K("kutu", 1.4, 3, "Oyuncak bir köşede duruyor. {c} kutusunda oturuyor. Kutu şimdi vapur.", {},
    ["Bilet al", null, "Bilet bir düğme. Karşıya dört kere gidildi. Martı da vardı; sendin.", "r7 n9 e-4 m6"],
    ["Kutuya pencere aç", null, "Baktı, el salladı. Üç gün postasını oradan aldı.", "k5 n6 r4 d4"],
    ["Oyuncağı göster", null, "Baktı, kutuya aldı. Oyuncak artık yolcu; biletini de sen ödedin.", "k2 n2 m1"]),
  K("kasa", 1.6, 3, "Market kasasında yere yattı. Sebep bir sakız. Kuyruk sustu; herkes senin ne yapacağına bakıyor.", { gap: 300 },
    ["Yanına çömel, bekle", null, "Üç dakika. Kasiyer fişi bekletti, kuyruk nefesini. Kalktı, elini tuttu. Sakız rafta kaldı.", "r7 u4 v3 e-6 i2"],
    ["Sakızı al", null, "Sustu. Kuyruk da. Yarın aynı yere yatacağını ikiniz de biliyorsunuz.", "n4 x2 v-2 p-2"],
    ["Kucağına al, çık", null, "Alışveriş kasada kaldı, siz kapıda. Kasiyer poşeti camdan gösterdi; akşam aldın.", "r1 n-3 e-9 m-2"]),
  K("lazimlik", 1.8, 2, "Lazımlık odanın ortasında. Üstünde oyuncak ayı oturuyor. {c} bekliyor: önce o.", {},
    ["Ayıyı alkışla", null, "Ayı başardı, alkışlandı. Sırası gelince {c} de alkış istedi; hak etmişti.", "r5 u4 n6 m5"],
    ["Takvime yıldız yapıştır", null, "On dört yıldız. On beşinciyi alnına yapıştırdı, bakkala öyle gitti.", "v3 u2 n5 b1"],
    ["Acele ettirme", null, "İki hafta sonra kendisi haber verdi. Haber biraz geç gelmişti; niyeti iyiydi.", "r5 d8 m1"]),
  K("ters", 2, 3, "Ayakkabılarını kendi giydi. Ters. Çok gururlu; kapıdan çıkmanıza iki dakika var.", {},
    ["Ters çıkın", null, "Mahalleyi ters ayakkabıyla geçti. Berberin önünde üç kişi baktı, üçü de bir şey demedi.", "r6 n7 v4 e-2 m3"],
    ["\"Ayaklar küsmüş, barıştıralım\"", at("karizma", 3), "Değiştirdi. Merdivende ayaklara el sıkıştırdı.", "r7 n7 t2 m4", "\"Küsmemişler,\" dedi. Konu kapandı; ters gidildi.", "r3 n4 v3 m2"],
    ["Sen giydir", null, "On saniye sürdü. Merdivende çıkardı, baştan giydi. Ters.", "v4 u-3 e-4 m-1"]),
  K("karanlik", 2, 5, "Gece ikide yanına geldi, yastığıyla. \"Odamda karanlık var.\"", { gap: 420 },
    ["Kenara çekil", null, "Yatağın altıda beşi onun. Sabah hâlâ yataktaydın; bunu başarı saydın.", "r8 n6 e-10 m2"],
    ["Karanlığı birlikte gezin", null, "El feneriyle dolaştınız. Karanlık dolabın arkasına kaçtı. {c} dolaba iyi geceler diledi.", "r7 k5 n5 v2 e-8"],
    ["Işığı açık bırak", null, "Işık açık, kapı aralık, bardakta su. Şartnameyi kabul ettin.", "n4 u1 r2 e-3"]),
  K("neden", 3, 5, "Günün kırk birinci \"neden\"i: \"Deniz neden bitiyor?\"", { gap: 200 },
    ["\"Bitmiyor, biz göremiyoruz\"", at("zihin", 4), "Sustu. Denize uzun uzun baktı. \"O da bizi göremiyor,\" dedi.", "r6 k8 z2 m6", "\"Neden göremiyoruz?\" Kırk iki.", "k5 e-4"],
    ["\"Çünkü\"", null, "\"Çünkü neden?\" dedi. Bir kelimeyi kaybettin, bir daha kullanamayacaksın.", "k3 e-3"],
    ["Vapura bin, bakın", null, "Karşıya geçtiniz. Orada da deniz vardı, orada da bitiyordu. \"Tamam,\" dedi. Dosya kapandı.", "r8 n9 k7 p-10 e-6"]),
  K("duvar", 3, 5, "Duvara aileyi çizmiş. Boya kalıcı. Resimde bir kişi fazla var; kim, sorunca \"O hep orada,\" diyor.", {},
    ["Çerçevele", null, "Duvara çerçeve astın. İçinde duvar var. Misafirler \"modern\" diyor.", "r8 n8 k4 m4 p-20"],
    ["Birlikte silin", null, "Silinmedi. Ama duvar artık çok temiz bir bulut gibi; içinde dört buçuk kişi.", "r4 u3 e-8"],
    ["\"Bir daha duvara çizme\"", null, "Çizmedi. Buzdolabı duvar sayılmıyormuş.", "u2 n-3 x1"]),
  K("cevat", 3, 5, "Hayalî bir arkadaşı var: Cevat. Cevat sofrada yer istiyor, az yermiş.", {},
    ["Bir tabak koy", null, "Cevat pilavı bırakmış. \"Doydu,\" dedi {c}. Pilavı sen yedin; Cevat'ın hakkı kaldı.", "r8 n8 a2 k3 m5"],
    ["\"Cevat bugün evinde yesin\"", null, "Telefon açtı: \"Alo Cevat, izin çıkmadı.\" Karşısı uzun konuştu.", "u2 t3 m3"],
    ["Cevat'a iş ver", at("karizma", 4), "Oyuncakları Cevat topladı. {c} gösterdi, sen gördün, Cevat sustu.", "u5 n5 d-12 m4", "Cevat sigortasız çalışmazmış. Bunu nereden duydu, sormadın.", "t3 s2 m2"]),
  K("bes", 3, 6, "Parktan dönmüyor. \"Beş dakika,\" demiştin. Beş dakikanın ne kadar olduğunu artık o da biliyor.", { gap: 160 },
    ["Bir beş dakika daha", null, "Beş dakika sonra o geldi, elini tuttu. \"Bitti,\" dedi. Senin beş dakikan daha uzunmuş.", "r6 n7 u3 e-4"],
    ["\"Ben gidiyorum\"", null, "On adım attın, baktın. O da on adım atmış, ters yöne.", "r-3 v3 e-5 m-2"],
    ["Yarış et", null, "Eve kadar koştunuz. Kazandı. Kazandığını dört kata da söyledi.", "r6 n9 b3 e-10 m4"]),
  K("vazo", 3, 6, "Vazo kırık. \"Kedi yaptı,\" diyor {c}. Kediniz yok.", {},
    ["\"Kedinin adı ne?\"", null, "Düşündü. \"Cevat,\" dedi. Suç dosyası büyüdü.", "r4 t3 x2 m5"],
    ["\"Kızmadım, anlat\"", null, "Anlattı. Top, koltuk, uçuş. Vazo hikâyenin sonunda kırılıyordu; ortası çok güzeldi.", "r8 u4 t2 n4"],
    ["\"Kedi bir hafta tatlı yemeyecek\"", null, "Üçüncü gün \"Kedi pişman,\" dedi. Kedinin ağzı çikolataydı.", "u3 x3 n-2 m3"]),
  K("kresilk", 2, 4, "Kreşin ilk günü. Kapıda ağlayan o değildi.", { if: "kres" },
    ["Camdan bak", null, "Üç dakika baktın. {c} çoktan bir kamyonun başındaydı. Öğretmen perdeyi kapattı; senin için.", "r4 a4 m4 e-3"],
    ["Hızlı git, dönme", null, "Köşeye kadar dönmedin. Köşede döndün. Kapı kapanmıştı, sen açıktın.", "v3 m-2"]),
  K("kardes", 3, 6, "\"Kardeş istiyorum,\" dedi. Sonra: \"Ya da köpek.\" Sonra: \"Köpek.\"", { if: "tek" },
    ["\"Düşünürüz\"", null, "Düşünmek iki gün sürdü. İkinci gün ilk ismi köpeğe, ikinciyi kardeşe vermişti.", "r3 k2 m3"],
    ["Sokağın köpeğini sevmeye gidin", null, "Köpek sırt üstü yattı. {c} de. Kim kimi seviyor, karıştı.", "r7 n9 a3 s2 m4 d4"],
    ["\"Cevat sana kardeş\"", null, "\"Cevat büyüdü,\" dedi, cama baktı. Bir şeyin bittiğini ondan önce sen anladın.", "n-2 r2 m-1"]),
  K("agac", 3, 6, "Tabakta brokoli. \"Küçük ağaç\" dedin. \"Ağaç yenmez,\" dedi. Haklıydı.", { gap: 200 },
    ["Bir tane sen ye", null, "\"{sen} ağaç yedi!\" Apartman duydu. Merakından o da bir dal aldı.", "n6 k3 b2 m3"],
    ["\"Üç tane, sonra oyun\"", null, "Üç tane yedi, saydı, belgesini istedi. Yazılı verdin.", "u3 z1 b2"],
    ["Makarna yap", null, "Barış makarnayla sağlandı. Tarihte de çoğu böyle sağlanmış.", "n4 u-1 b-1"]),
  K("pazarda", 3, 5, "Salı pazarında elini bıraktı. On saniye. On saniye uzun bir şeymiş.", {},
    ["Adını bağır", null, "Dört {c} döndü. Beşincisi seninkiydi: elinde bir salatalık, yanında turşucu kadın, keyfi yerinde.", "r7 e-8 m-1"],
    ["Diz çök, onun boyundan bak", at("zihin", 4), "Aşağıdan bakınca pazar başka: ayaklar, kasalar ve üç adım ötede {c.in} kırmızı ayakkabısı.", "r9 n2 z1 e-5 m2", "Kasaların arasında bir kediyle konuşuyordu. Kedi seni daha önce görmüş gibi baktı.", "r6 e-9 m-2"]),
  K("dede", 4, 6, "Kaşık havada: \"Dedem de ölecek mi?\"", {},
    ["\"Bir gün, evet. Bugün değil\"", null, "Kaşığı ağzına götürdü. \"Bugün pazar,\" dedi. Pazarları kimse ölmezmiş; kabul ettin.", "r7 k4 u2 m2"],
    ["Dedesini ara", null, "\"Dede ölecek misin?\" Telefondan bir kahkaha: \"Önce sen yemeğini bitir.\" Bitirdi.", "r6 n6 g9 m5"],
    ["Konuyu değiştir", null, "Değişti. Gece üçte geri geldi, yastığıyla.", "r1 e-8 n-3"]),
];

// ---- at school ----------------------------------------------------------------------------------------------------------------------------------------
const OKUL: KidMoment[] = [
  K("servis", 5, 7, "Önlük bir beden büyük, çanta kendisinden büyük. Servisin kapısında bir kere döndü, baktı.", { if: "servis", w: 30 },
    ["El salla", null, "Salladın. O sallamadı; arkadaşları görür. Camdan iki parmak kalktı, yalnız senin göreceğin kadar.", "r7 n6 m4"],
    ["Servisin peşinden git", null, "Okulun kapısına kadar yürüdün. Orada on bir ebeveyn daha vardı; kimse kimseyle göz göze gelmedi.", "r4 e-8 m2"]),
  K("aileodev", 6, 9, "Ödev: \"Ailemi tanıtıyorum.\" Meslek hanesinde sıra sende. Kalem havada.", { if: "okulda" },
    ["Doğrusunu yaz", null, "Yazdı. Sınıfta okudu. Öğretmen altına \"Çok samimi\" yazmış; kırmızıyla.", "r6 o3 u2 m3"],
    ["\"Serbest\"", null, "\"Hapisten mi?\" diye sordu. Gülmedin. Sonra güldün.", "r3 t2 m2"],
    ["Biraz büyüt", at("maske", 4), "Kâğıtta \"ithalat ihracat\" yazıyor. Sınıfta alkış almış. Öğretmen seni görmek istiyor; ithalat soracak.", "n5 x3 i2", "\"Bu yalan mı?\" dedi. Sildiniz. Silgi izi kaldı, soru da.", "r-3 u-2 m-2"]),
  K("cam", 7, 12, "Top, cam, sessizlik. Sonra Nalbur Hasan'ın sesi.", { gap: 700 },
    ["Birlikte git, özür dilesin", null, "Diledi. Hasan camı kendi taktı, parasını aldı, topu geri verdi. \"Sol ayağı iyi,\" dedi.", "r7 u5 t2 p-70 i2"],
    ["Harçlığından düş", null, "Haftada beş lira. On dört hafta. On dördüncü hafta makbuz istedi.", "u4 v4 n-5 r-1"],
    ["\"Kim attı?\" diye sor", null, "\"Top attı,\" dedi. Hukuken ilginç. Camı yine sen ödedin.", "x4 t3 p-70 u-2"]),
  K("dudak", 7, 13, "Dudağı patlak. \"Düştüm,\" diyor. Düştüğü çocuğun adını da söylüyor.", { gap: 400 },
    ["Dinle, buz koy", null, "Anlattı. Sebep bir silgiydi. İkisi de silgiyi kaybetmiş; yarın birlikte arayacaklar.", "r8 n3 u3 w-3"],
    ["\"Sen de vur\"", null, "Ertesi gün ikisinin de velisi çağrıldı. Öbür çocuğun babasıyla aynı bankta oturdunuz, aynı cümleyi kurmuştunuz.", "s4 u-4 o-4 w2 i-2"],
    ["Öbür evi ara", at("karizma", 4), "Telefonda iki yetişkin, iki özür. Cumartesi parkta buluşuldu; en çok siz konuştunuz.", "r4 w-4 i2 a2", "\"Benimki yapmaz,\" dedi ses. Yapmış; seninki de yapmıştı.", "w1 m-3"]),
  K("agacrol", 6, 10, "Yıl sonu gösterisinde ağaç olacak. Repliği yok. Üç haftadır çalışıyor.", { if: "okulda" },
    ["En öne otur", null, "Rüzgâr sahnesinde herkesten iyi sallandı. Yanındaki prens repliğini unuttu; ağaç fısıldadı.", "r8 n10 a3 t2 m8 e-3"],
    ["Yaprağını sen dik", null, "Kırk iki yaprak. Biri provada düştü. \"Sonbahar,\" dedi öğretmen, kurtardı.", "r6 n6 e-8 p-15 m4"],
    ["\"Bu sefer gelemem\"", null, "\"Tamam,\" dedi. Tamamı ağaç gibi söyledi: hiç kıpırdamadan.", "r-9 n-8 m-4"]),
  K("telefon", 9, 13, "Telefon istiyor. \"Sınıfta bir ben kaldım.\" Aynı cümleyi kuran üç kişi daha varmış; birbirlerini tanıyorlar.", {},
    ["Eskini ver", null, "Üç yaşında, ekranı çatlak. \"Antika,\" dedi. Sonra uyurken elinden aldın.", "n8 r3 w-3 o-3 a1"],
    ["\"Karneden sonra\"", null, "Karneye kadar evde bir geri sayım başladı. Buzdolabında, büyük harfle.", "o5 l2 u2 n-2"],
    ["Yenisini al", null, "O akşam seni aradı. Yan odadan. \"Çalışıyor mu?\" Çalışıyordu.", "n12 r3 w-4 o-4 p-900"]),
  K("ogretmen", 7, 13, "Öğretmen çağırdı: \"Zeki ama çalışmıyor.\" Bu cümleyi bir kere daha duymuştun; o zaman annen dinliyordu.", { gap: 500, w: 1.2, if: "okulda" },
    ["Birlikte bir saat koyun", null, "Her akşam yedi buçuk. İlk hafta ikiniz de saate baktınız, ikinci hafta yalnız o.", "o8 v3 r2 l2 e-5"],
    ["\"Ne seviyor?\" diye sor", null, "Öğretmen durdu. \"Sahi,\" dedi. İkiniz de sormaya eve gittiniz.", "o4 k5 r5 l-2"],
    ["\"Ben de öyleydim\"", null, "Öğretmen seni süzdü. Sonuca baktı. Not aldı.", "r3 o-2 m2"]),
  K("zam", 8, 13, "Harçlığına zam istiyor. Elinde bir kâğıt: simit, ayran, kantin, oklar.", { gap: 360 },
    ["Yüzde yüz", null, "\"Bir dahaki toplantı altı ay sonra,\" dedi, elini sıktı. Kâğıdı da imzalattı.", "n6 r3 t3 p-40"],
    ["Pazarlık et", at("karizma", 4), "Yüzde otuzda anlaştınız. İkiniz de öbürünün zorlandığını sandı.", "t5 z2 r4 p-20", "Yüzde otuzdan yüzde altmışa çıktı. Kaybettiğini üç gün sonra anladın.", "t6 n6 p-30 m2"],
    ["\"Bulaşık sırası da artar\"", null, "Kâğıdı katladı. \"Düşüneyim,\" dedi. Hâlâ düşünüyor.", "z2 n-2 u1"]),
  K("canta", 8, 13, "Teneffüste çantasını saklayan biri varmış. Adını söylemedi. Yüzünü söyledi.", { w: 1.2, if: "okulda" },
    ["Öğretmenle sen konuş", null, "Konuştun. Çanta bir daha kaybolmadı. O çocuk da bir gün bizimkiyle simit böldü; o da saklanıyormuş.", "r5 w-6 n5 e-4"],
    ["\"Sen olsan ne yapardın?\" diye sor", null, "Uzun uzun düşündü. Ertesi gün çantayı kendisi sakladı, sonra birlikte buldular. Bir oyun olmuş.", "z3 v3 w-4 r6"],
    ["\"Büyüyünce geçer\"", null, "Büyümek uzun bir şey. O gece ışığı açık yattı.", "r-6 n-7 w5 m-3"]),
  K("fener", 8, 13, "Yorganın altında ışık. Saat on bir. Fenerle kitap okuyor.", {},
    ["Pilini değiştir", null, "Ertesi gece fenerin yanında bir not: \"Teşekkürler gece bekçisi.\"", "r8 n6 k7 z3 e-2"],
    ["\"Hadi uyu\"", null, "Uyudu. Kahraman mağarada kaldı; ikinizin de aklı oradaydı.", "u2 o2 k1"],
    ["Yanına yat, bir bölüm", null, "Üç bölüm. Birinde sen uyudun, o sayfayı senin yerine de okudu.", "r10 n7 k5 m5 e-3"]),
  K("yedek", 8, 14, "Mahalle takımında yedek. Seksen dakika ısındı.", {},
    ["Hocayla konuş", null, "Hoca \"Haftaya,\" dedi. Haftaya on dakika oynadı. İki kere topa değdi; ikisini de anlattı.", "n6 r2 b2"],
    ["\"Isınmak da oyundur\"", null, "Baktı sana. \"{sen}, sen hiç oynadın mı?\" dedi. Hiç oynamamıştın.", "r4 v3 m3"],
    ["Akşam ikiniz oynayın", null, "Sokakta tek kale. On üçe dokuz kaybettin. Hakem Cevat'mış; yıllar sonra.", "r9 n9 b4 e-10 m5"]),
  K("gezi", 8, 13, "Sınıf gezisi: Bilim Merkezi. Kırk lira, imza, bir de \"yanında su bulundursun\".", { gap: 330, if: "okulda" },
    ["İmzala, ver", null, "Akşam üç saat anlattı. Yerçekimini anladın; daha önce bilmiyormuşsun.", "n8 k6 z2 p-40 r2"],
    ["\"Bu ay olmasın\"", null, "\"Zaten gitmek istemiyordum,\" dedi. İkiniz de o cümlenin nereden geldiğini bildiniz.", "r-4 n-7 x2 m-4"]),
  K("kopya", 9, 14, "Kopya çekerken yakalanmış. Kâğıtta senin el yazın var; dün akşam \"örnek\" diye yazmıştın.", { if: "okulda" },
    ["Müdüre doğrusunu anlat", null, "Müdür kâğıda baktı, sana baktı. \"Örnek de yanlış,\" dedi.", "r5 o-3 u3 i-1 m1"],
    ["Sınava birlikte yeniden çalışın", null, "Bu sefer yetmiş aldı. Kendi yazısıyla. Buzdolabına o kâğıt asıldı.", "o8 v4 r5 e-8"],
    ["\"Yakalanmasaydın\"", null, "Güldü. Sonra sana baktı, gülmedi. Bu cümle yıllarca evde kaldı.", "x4 u-5 o-4 m-3"]),
  K("masada", 9, 14, "Etüt, test, ödev. Masada uyumuş. Yanağında ters yazıyla 7×8 var.", { if: "ders", gap: 220, w: 2 },
    ["Yatağına taşı, okula not yaz", null, "\"Dün akşam çocuk oldu,\" yazdın. Öğretmen imzaladı.", "r7 n7 l-7 e-4"],
    ["Uyandır, bitsin", null, "Bitti. Elli altı. Sabah kahvaltıda da elli altı dedi, kimse sormadan.", "o4 l4 n-6 r-3"],
    ["Bir hafta ders yok", null, "Birinci gün ne yapacağını bilemedi. Üçüncü gün ağaca çıktı.", "l-9 n9 o-3 b2 m4"]),
  K("kapanan", 6, 13, "Siz konuşurken kapısını kapattı. Usulca. Usulca kapanan kapı çok ses çıkarıyor.", { if: "gergin", gap: 120, w: 2.4 },
    ["Kapısını çal, yere otur", null, "\"Benim yüzümden mi?\" dedi. \"Hayır,\" dediniz ikiniz birden. Uzun zamandır ilk kez aynı şeyi söylediniz.", "r8 n6 h6 m-1"],
    ["Sesi kısın", null, "Fısıltıyla tartıştınız. Fısıltı daha korkutucuymuş; bunu yıllar sonra söyleyecek.", "n-4 x3 h-2"],
    ["Dondurmaya çıkın, üçünüz", null, "Yolda kimse konuşmadı. Dönüşte üçünüz de aynı yere bastınız: kaldırım çizgisine.", "r6 n8 h5 p-18 m3"]),
  K("anahtar", 7, 13, "Anahtarı boynunda, evde tek. Makarna yapmış. Tencere siyah, makarna da.", { if: "anahtar", gap: 260, w: 1.5 },
    ["Ye", null, "İki tabak. Dişinde bir şey kaldı, haftalarca. Yüzü ışıl ışıldı.", "r8 n9 v4 m4 d8"],
    ["Ocağı yasakla", null, "Ertesi gün soğuk sandviç yapmış, senin için de. Ekmeğin kenarlarını kesmiş.", "u2 v2 r3"],
    ["Birlikte makarna dersi", null, "Su kaynamadan atılmaz. Bunu sen de o gün öğrendin.", "r9 n6 v3 z1 e-4"]),
  K("dis", 5, 7, "İlk dişi düştü. Avucunda. \"Şimdi ne olacak?\"", {},
    ["Yastığının altına", null, "Sabah yastığın altında beş lira vardı. \"Az,\" dedi. \"Ön dişti.\"", "n6 t2 p-5 m4"],
    ["Çatıya atın", null, "Üçüncü denemede çatıda kaldı. Kiremitler artık bir diş fazla.", "r5 n7 s2 m4"],
    ["Kutuya koy", null, "Kutunun içinde bir saç, bir bileklik, bir diş. Bir insanın müzesi küçük bir kutuymuş.", "r6 m6"]),
];

// ---- fourteen to seventeen ------------------------------------------------------------------------------------------------------------------------
const ERGEN: KidMoment[] = [
  K("kapi", 14, 16, "Kapısında bir kâğıt: \"Tıkla.\" Tıkladın. İçeriden: \"Şimdi de bekle.\"", {},
    ["Bekle", null, "Dört dakika. Kapı açıldı. \"Bekledin,\" dedi. İlk kez bir şeyi başarmıştın onun gözünde.", "r7 u3 m3"],
    ["\"Bu evin kapıları benim\"", null, "Kapı senin çıktı. İçerisi değildi.", "r-7 a-3 n-4"],
    ["Altından not at", null, "\"Makarna var.\" Geri geldi: \"Kaç dakika?\" O akşam altı mektup gidip geldi.", "r6 n5 t2 m4"]),
  K("asma", 14, 17, "Okuldan mesaj: \"Öğrencimiz bugün derslere katılmamıştır.\" Öğrencimiz akşam eve tam saatinde geldi.", { gap: 260, w: 1.4, if: "okulda" },
    ["\"Gününüz nasıldı?\"", null, "\"İyi,\" dedi. Sustun. Sekiz dakika sonra \"Sahile gittik,\" dedi. Sessizlik iyi sorudur.", "r7 u4 l-4 o-2"],
    ["Mesajı masaya koy", null, "Okudu. \"Tamam,\" dedi. Tamamın içinde üç cümle vardı, hiçbiri çıkmadı.", "r-3 o3 l3 x2"],
    ["Bir gün birlikte asın", null, "Salı. Vapur, simit, hiç sınav konuşmamak. Çarşamba kendi kalktı.", "r10 n10 l-8 o-3 m7 e-4"]),
  K("duman", 14, 17, "Montunda sigara kokusu. \"Arkadaşın,\" diyor. Hangi arkadaş, sorma; o da senin montunu tanıyor.", {},
    ["Kendi başlangıcını anlat", null, "Anlattın: kim, nerede, neden saçma. Sonunu da anlattın. Paketi kendi çıkardı masaya, içinde on dokuz vardı.", "r8 u4 w-3 v3"],
    ["\"Kızmıyorum, korkuyorum\"", null, "Bunu beklemiyordu. Mont balkona asıldı, konu da. Bir hafta sonra \"Bıraktım,\" dedi; başlamamış gibi.", "r7 v4 w-2 m-1"],
    ["Montu yıka, sus", null, "Mont temizlendi. Ertesi hafta mont yine kokuyordu; sustuğunu duymuştu.", "r-2 w3 x2"]),
  K("mavi", 14, 17, "Saçı mavi. Lavabo da.", {},
    ["\"Yakışmış\"", null, "Yakışmıştı da. Lavabo bir daha beyaz olmadı; ona da yakıştı.", "r7 n8 a3 w-3 d6"],
    ["\"Okul ne diyecek?\"", null, "Okul \"Lacivert say,\" demiş. Müdür yardımcısının da gençliği varmış.", "n3 t2 m2"],
    ["Bir tutam da sen", null, "Kulağının arkasında küçük bir mavi. İş yerinde soran olmadı; bakan oldu.", "r12 n10 m6 i-1"]),
  K("ayna", 14, 17, "Aynaya bakıyor, telefona bakıyor, aynaya bakıyor. Yemeğini yemedi. \"Bir şey yok.\"", {},
    ["Tatlıyı bırak, git", null, "On dakika sonra tatlı bitmişti. Kapı biraz aralık kaldı; eskiden kapanırdı.", "r5 n4 m2"],
    ["Kendi rezilliğini anlat", at("karizma", 4), "Şiiri okudun; kırk yıllık. Gülmekten ağladı. \"Bunu yolladın mı?\" Yollamıştın.", "r10 n8 t3 m5", "Şiiri okudun. \"Neden?\" dedi, samimiyetle.", "r4 n3 m-1"],
    ["\"Kim o?\"", null, "Kapı. Hafif değil.", "r-5 n-3"]),
  K("liste", 15, 17, "Meslek listesi yapmış: 1. Müzik. 2. Müzik. 3. Annem sorarsa mühendislik.", { gap: 400 },
    ["Dinle", null, "Üç şarkı. Biri senin hakkındaydı. Kötü değildin orada.", "r10 n10 k3 t3 m8"],
    ["\"Hem oku hem çal\"", null, "Çaldı da okudu da. Komşular okumasını tercih etti.", "o4 v4 r3 n2 l2"],
    ["\"Müzikle karın doymaz\"", null, "\"Senin işinle doyuyor mu?\" dedi. Tabağa baktınız.", "r-7 n-6 m-4"]),
  K("onbir", 15, 17, "On birde gelecekti. On bir yirmi. On bir kırk. On ikide anahtar sesi, çok usulca.", { gap: 240, w: 1.2 },
    ["Işığı aç, çorba koy", null, "İçti. \"Tramvayı kaçırdık,\" dedi. Sonra asıl olanı anlattı. Çorba ikinci tabakta konuşturuyor.", "r8 u4 w-3 e-4"],
    ["\"Bir hafta çıkmak yok\"", null, "Bir hafta evdeydi. Evdeydi ama yoktu.", "u2 r-6 n-7 w3"],
    ["Uyuyor gibi yap", null, "Ayakkabılarını eline almış. İkiniz de aynı parkeye basmamaya çalıştınız.", "x2 s2 u-3 e-3"]),
  K("elli", 14, 17, "Cüzdanında elli lira eksik. Cebin delik değil.", {},
    ["\"İhtiyacın varsa söyle\"", null, "Akşam elli lira cüzdana dönmüştü. Yanında bir not: \"Vardı. Geçti.\"", "r6 u4 v3 m1"],
    ["Cüzdanı masada bırak", null, "Üç gün masada durdu. Üçüncü gün içinde elli lira fazla vardı. Kimse konuşmadı, herkes anlaştı.", "r4 v5 x2"],
    ["Bağır", null, "Haklıydın. Haklı olmanın sesi çok çıktı.", "r-8 n-6 x4 m-4"]),
  K("kafe", 15, 17, "Yazın kafede çalışmak istiyor. \"Bahşiş benim,\" diyor. \"Ütü senin.\"", { if: "yaz" },
    ["\"Haftada üç gün\"", null, "İlk hafta ayakları şişti, ikinci hafta herkesin kahvesini biliyordu. Sana da bir kahve ısmarladı; hesabı uzattı.", "v6 t4 s2 r4 n4 p60"],
    ["\"Dinlen, sınav yılı\"", null, "Dinlendi. Dinlenmek de yoruyormuş; bütün yaz bunu anlattı.", "o4 n-4 v-1"]),
  K("karsi", 14, 15, "Okulun kapısında seni görünce yolunu değiştirdi. Köşeden baktı, geri geldi. \"Neden geldin?\"", { if: "okulda" },
    ["\"Geçiyordum\"", null, "Geçmiyordun. Yan yana yürüdünüz; o iki adım önde, sen iki adım gururlu.", "r4 n2 m2"],
    ["\"Anahtarı unutmuşsun\"", null, "Aldı. Arkadaşlarına \"Komşumuz,\" dedi. Eve kadar komşu komşu geldiniz.", "r5 t2 m1"]),
  K("fisilti", 17, 17, "Sınav haftası. Evde herkes fısıldıyor. Buzdolabı bile.", { if: "okulda", w: 6 },
    ["Sınav konuşulmasın", null, "Beş gün hava durumu konuştunuz. Yağmur bile sınav gibi yağdı ama kimse söylemedi.", "l-8 n6 r6 o2"],
    ["Birlikte son tekrar", at("zihin", 5), "Türev sana hâlâ kırgınmış. Yine de üçüncü soruda barıştınız.", "o7 r5 z2 e-8", "Türevi sen de bilmiyordun. O anlattı; anlatınca o öğrendi.", "o5 r7 m3 e-8"],
    ["\"Bütün ailenin gözü sende\"", null, "Biliyordu. O gözlerin hepsini tek tek sayabilirdi.", "l9 n-8 o-2 r-4"]),
  K("buzdolabi", 14, 17, "Gece mutfak. Işık kapalı, buzdolabı açık. \"Uyuyamadım,\" dedi. Sen de.", { gap: 200 },
    ["Peynir ekmek, iki kişilik", null, "Üçe kadar konuştunuz. Ne konuştunuz, sabah ikiniz de hatırlamadınız; iyi gelmişti.", "r11 n8 w-4 l-4 m5 e-8"],
    ["\"Yat, sabah okul var\"", null, "Yattı. Buzdolabı kapandı. İkinizin de ışığı ikiye kadar yandı.", "r-2 e-2"]),
  K("hurmet", 14, 17, "Dersler ağırlaştı. Duvarda üç renk takvim, hiçbir renkte uyku yok.", { if: "ders", gap: 200, w: 2 },
    ["Bir rengi birlikte silin", null, "Yeşili sildiniz. Yeşil neydi, kimse hatırlamadı. İyi ki silinmiş.", "l-9 n6 r5"],
    ["Etüt ekle", null, "Dördüncü renk. Turuncu.", "o6 l6 n-6 r-2 p-60"]),
  K("ekip", 14, 17, "Yeni arkadaşları var. Hepsi aynı ayakkabıyı giyiyor, hepsi \"boş ver\" diyor.", { if: "arkadas", gap: 200, w: 2 },
    ["Hepsini yemeğe çağır", null, "Beş kişi, iki tencere. En \"boş ver\" diyen bulaşığı yıkadı. Adı Cevat'mış.", "r6 w-8 n7 p-60 d10 m4"],
    ["\"Onlarla gezme\"", null, "Gezdi. Artık anlatmadan.", "w5 x4 r-6"],
    ["Dinle, isim ezberle", null, "Kim kime küsmüş, kim barışmış, öğrendin. Bir ülkenin siyaseti kadar karışıktı, daha dürüsttü.", "r7 w-4 a2 m2"]),
];

// ---- grown ---------------------------------------------------------------------------------------------------------------------------------------------
const GENC: KidMoment[] = [
  K("valiz", 18, 19, "Holde bir valiz. Bu sefer valiz onun.", { if: "okur" },
    ["İskeleye kadar götür", null, "Vapur ayrıldı. El salladı; bu sefer bütün eliyle, herkesin göreceği kadar.", "r9 n6 m3 e-5"],
    ["Valize bir şey sakla", null, "Akşam mesaj geldi: \"Bu çaydanlığı neden koydun?\" Sonra: \"İyi ki.\"", "r8 n5 m4 p-25"]),
  K("ikisi", 18, 25, "Yanında biriyle geldi. \"Sadece arkadaş,\" dediler. Aynı anda.", {},
    ["Çay koy, hiçbir şey sorma", null, "Sormadın. Bardakları dizerken üçünüz de gülümsediniz; dördüncü bardağı neden koydun, bilmiyorsun.", "r7 n7 m5"],
    ["Bebeklik fotoğrafını getir", null, "Leğende, tek diş. \"{sen}!\" dedi. Bu evde herkesin bir leğen fotoğrafı var.", "r5 n3 m8"]),
  K("kravat", 18, 24, "İlk maaşıyla sana bir hediye almış. Rengi tartışmalı.", { if: "calisir" },
    ["Hemen tak", null, "Bir hafta çıkarmadın. Renk mahallede konuşuldu, sonunda moda oldu.", "r9 n9 m9 i1"],
    ["Sakla", null, "Dolabın en üstünde, kutusunda. Kutuya ara sıra bakıyorsun; kutu da sana.", "r6 n4 m7"]),
  K("camasir", 18, 26, "Pazar yemeğine geldi. Çamaşır da getirdi. Çamaşır daha çok.", { gap: 170 },
    ["Makineyi çalıştır", null, "İki posta. Beklerken üç saat oturdu. Çamaşır bahaneymiş; ikinizin de.", "r7 n5 m5 e-3"],
    ["\"Makine orada\"", null, "Kendi attı. Beyazlar pembe oldu. O gün büyüdüğünü pembeden anladın.", "v3 r3 m4"]),
  K("borc", 18, 26, "\"Bir şey isteyeceğim ama kızma,\" dedi. Kızılmayacak şeyler böyle başlamaz.", { gap: 300 },
    ["Üç yüz lira ver", null, "\"Ay başı,\" dedi. Hangi ay, sormadın. Bu cümleyi bir yerden tanıyordun.", "r6 n5 p-300"],
    ["\"Birlikte bütçe yapalım\"", null, "Bir kâğıt, iki sütun. Bir sütun \"kahve\"ydi. Yalnız kahve.", "r4 v4 z2 m2"]),
];

// ---- after a divorce ------------------------------------------------------------------------------------------------------------------------------
const AYRI: KidMoment[] = [
  K("canta2", 2, 15, "Cuma altı. Kapıda iki çanta: birinde kıyafet, birinde oyuncak. Arasında {c}.", { if: "sira", gap: 200, w: 2 },
    ["{e} ile iki dakika konuş", null, "\"Öksürüyor biraz.\" \"Şurup verdim.\" Dünyanın en kısa, en önemli toplantısı.", "r4 n6 a1"],
    ["Çantayı al, kapıyı kapat", null, "Kapı kapandı. {c} kapıya bir süre daha baktı.", "n-5 r1"]),
  K("ikiev", 3, 12, "\"Öbür evde pijamam var,\" dedi. Öbür ev. Demek burası da bir ev.", { if: "ayri" },
    ["Bir pijama da buraya", null, "Aynı desenden aldın. \"Şimdi ikisi de evim,\" dedi. Desen dinozordu.", "r8 n9 p-35 m4"],
    ["\"Hangisi daha güzel?\"", null, "Sorar sormaz pişman oldun. O da cevap verirken.", "r-3 n-5 m-4"]),
  K("bayram", 2, 15, "Bayram kimde? Takvim ikiye bölünüyor. Bayram üç gün.", { if: "ayri", gap: 330, w: 1.4 },
    ["İlk gün onda, sonrası sende", null, "İki kere bayramlaştı, iki harçlık aldı. \"Fena değil,\" dedi.", "n8 r3 t2"],
    ["Üç günü de iste", null, "Aldın. Üçüncü gün telefona bakıp durdu.", "r1 n-5 m-1"]),
  K("pastel", 4, 12, "{e.in} yeni biriyle görüştüğünü pastel boyadan öğrendin. Resimde eli var, yüzü daha yok.", { if: "ayri" },
    ["\"Güzel çizmişsin\"", null, "\"Yüzünü sonra yapacağım,\" dedi. \"Daha bilmiyorum.\" Dünyanın en adil cümlesiydi.", "r7 n5 m1"],
    ["Boyayı kaldır", null, "Kalemle çizdi. Kalem silinir, sorular silinmez.", "r-5 n-5 m-3"]),
  K("bes2", 2, 15, "Beşte teslim edecektin. Tramvay arızalı, telefonun susmuyor.", { if: "ayri", gap: 260 },
    ["Ara, \"yarım saat\" de", null, "\"Tamam,\" dedi {e}. Yarım saatte {c} ile durağın bütün reklamlarını okudunuz.", "r5 n3 e-4"],
    ["Koş", null, "On dakika geç, bir ayakkabı eksik. Ayakkabı tramvayda kalmış; hattın bütün duraklarını gezmiş.", "r6 n6 e-14 m2"]),
];

// ---- who looks after them ---------------------------------------------------------------------------------------------------------------------------
const BAKIM: KidMoment[] = [
  K("nermin", 0, 5, "Bakıcı \"Bugün çok uslu durdu,\" dedi. Banyonun kapısı içeriden kilitliydi; o da içerideymiş, iki saat.", { if: "bakici", gap: 220 },
    ["Kilidi sök", null, "Söktün. Artık banyoda herkes şarkı söylüyor; \"dolu\" demek için.", "n3 m3 e-3"],
    ["Zam ver", null, "\"Ben zaten seviyorum onu,\" dedi, zammı da sevdi.", "p-60 n4 m1"]),
  K("cikolata", 1, 6, "Nine çikolata vermiş. \"Bir tane,\" diyor. Kutuda bir tane kalmış.", { if: "nine", gap: 220 },
    ["Sus", null, "Gece on birde {c} hâlâ koşuyordu. Nine çoktan uyumuştu.", "n6 u-3 e-7 h2"],
    ["\"Kutuyu dolaba kaldıralım\"", at("karizma", 4), "Kaldırdı. Ertesi gün dolapta kutu yoktu; ninenin çantası ağırdı.", "u3 h1 m2", "\"Ben beş çocuk büyüttüm,\" dedi. Beşi de aynı anda arandı.", "h-6 g-3"]),
  K("burun", 2, 5, "Kreşten burun akıntısıyla döndü. Bu ay üçüncü. Kreşin sistemi belli: bulaştır, iyileş, bulaştır.", { if: "kres", gap: 90, w: 1.4 },
    ["İki gün evde kal", null, "Battaniye, çizgi film, çorba. Üçüncü gün o iyileşti, sen hastalandın.", "r8 n6 e-12 m2"],
    ["Nöbeti {e.e} devret", null, "\"Benim de işim var,\" dedi. Vardı. Yine de kaldı.", "h-5 n3", ],
    ["Yolla", null, "Öğretmen aradı. \"Gelip alın,\" dedi. Öbür on bir velinin sesi de arkadaydı.", "n-6 r-3 i-1"]),
  K("alti", 2, 5, "Kreş altıda kapanıyor. Saat altı on. Kapıda bir çocuk kalmış: senin.", { if: "kres", gap: 170 },
    ["Özür dile, gecikme parasını öde", null, "Öğretmen saatini gösterdi. {c} de olmayan saatini gösterdi.", "p-20 r2 n-3"],
    ["Yolda dondurma", null, "\"Yarın da geç kal,\" dedi.", "r5 n7 p-12"]),
  K("zamcik", 0, 5, "Bakıcı pazartesi gelmedi. Salı geldi, elinde bir ilan: başka bir ev, iki yüz lira fazla.", { if: "bakici" },
    ["Farkı ver", null, "İlanı buruşturdu. {c.in} ayakkabısını bağladı, aynı elle.", "p-200 n4"],
    ["\"Hayırlısı\"", null, "Kaldı. \"Çocuğa alıştım,\" dedi. İlan hâlâ çantasında.", "n-1 m1"]),
];
export const KID_MOMENTS: KidMoment[] = [...BEBEK, ...KUCUK, ...OKUL, ...ERGEN, ...GENC, ...AYRI, ...BAKIM];

// ---- days that come by themselves ---------------------------------------------------------------------------------------------------------------------
/** The name is asked at the bed; the three names stand in the ways. */
export const NAMING = "Hemşire bir form uzattı. \"Adı?\" İkiniz de dokuz aydır bu soruya çalışıyordunuz.";
export const NAMED = ["{c}. Üç kere söylediniz. Üçünde de bir şey yerine oturdu.", "{c} dediler, döndü. Tesadüf. Kimse tesadüf demedi.", "{c}. Kulağına da söylendi. Esnedi; kabul etti."];
export const REPORT: Record<"iyi" | "orta" | "zayif", KidMoment[]> = {
  iyi: [K("karneiyi", 6, 17, "Karne. Hepsi iyi, biri çok iyi. {c} kâğıdı ters verdi; sen çevirince yüzüne baktı.", {},
    ["Buzdolabına as", null, "Mıknatıs düştü, karne düşmedi. Bir ay herkes suya karnenin önünden gitti.", "r6 n8 o2 m7"],
    ["Hediye al", null, "Bisiklet istemişti. Zilini aldın, \"bisiklet sonra\" dedin. Zili bir ay çaldı.", "n9 r3 p-45 m4"],
    ["\"O tek 'iyi' neden 'pek iyi' değil?\"", null, "Kâğıdı aldı, baktı, katladı. Küçülünce cebe sığdı.", "o3 l5 n-9 r-7"]),
  K("karneiyi2", 6, 17, "Karne iyi. Altında öğretmenin notu: \"Arkadaşlarına da anlatıyor.\" {c} notu üç kere okuttu; üçünde de başka yere bakarak.", {},
    ["Memleketi ara, okusun", null, "Okudu. Telefonun öbür ucunda alkış koptu, ardından bir şey devrildi.", "r5 n8 g8 t1 m6"],
    ["\"Kime anlatıyorsun?\"", null, "Dört isim saydı. Dördü de zayıf almış, bu sefer geçmiş. Karnesinden çok buna sevindi.", "r7 n7 a3 t2 m7"],
    ["\"Aferin\", televizyona dön", null, "Karneyi kapının altından bir daha itti. Bu sefer resimli tarafı üstte.", "n-3 r-4 m-1"])],
  orta: [K("karneorta", 6, 17, "Karne. Ne iyi ne kötü. Beden eğitimi pek iyi; matematik öğretmeni bir şey yazmış, okunmuyor.", {},
    ["\"Hangisini sevdin?\"", null, "\"Resim,\" dedi. Karnede resim yoktu. Arkasına çizmiş.", "r6 n5 k3 m3"],
    ["Yazıyı birlikte çözün", at("zihin", 3), "\"İsterse yapar\" yazıyormuş. {c} iki kere okudu.", "o5 v3 r3", "\"İstese yapar\" mı, \"iste, yaptır\" mı? Tartışması karneden uzun sürdü.", "r4 m3"],
    ["\"Seneye daha iyi\"", null, "Seneye kadar kimse konuşmadı.", "o1 n-1"]),
  K("karneorta2", 6, 17, "Karne orta. {c} sana vermeden önce kendisi değerlendirmiş: arkasına \"ben buna yetmiş veririm\" yazmış.", {},
    ["\"Ben seksen veririm\"", null, "Pazarlık seksen beşte bitti. Resmî değil ama ikinizin de imzası var.", "r8 n7 t2 m5"],
    ["\"Eksik otuz nerede?\"", null, "Saydı: on beş matematik, on kompozisyon, beş de cam kenarı. Cam kenarından taviz yok.", "o5 z1 l2 r2"],
    ["Bir şey deme, imzala", null, "İmzaladın. İmzana bakıp \"Sen bununla yetmiş alamazsın,\" dedi.", "r1 n1 m2"])],
  zayif: [K("karnezayif", 6, 17, "Karne. İki zayıf. Kâğıdı kapıdan uzattı, kendisi merdivende bekledi.", {},
    ["Merdivene otur", null, "Yan yana oturdunuz. Işık söndü, yaktınız, söndü. Karanlıkta daha kolay konuşuluyormuş.", "r10 n6 o3 l-4 m-1"],
    ["Plan yap: her akşam bir saat", null, "Plan buzdolabında. Üç renk. İlk hafta tutuldu; ikincisi de, neredeyse.", "o7 l4 v3 n-3"],
    ["\"Ben senin yaşındayken…\"", null, "Senin yaşındayken iki zayıfın vardı. Annen tam o anda aradı.", "r3 g3 m2"],
    ["Bağır", null, "Kapıcı duydu, dördüncü kat duydu. Merdivende ışık söndü, kimse yakmadı.", "r-11 n-12 o-2 x3 m-5"]),
  K("karnezayif2", 6, 17, "Karneyi üç gün sonra buldun: bisküvi kutusunda. Bisküviler de yoktu.", {},
    ["Kutuya bisküvi koy, karneyi al", null, "Akşam kutuyu açtı, anladı. Yanına oturdu. Birlikte yediniz, sonra konuştunuz; o sırayla.", "r10 n5 u3 l-3 m2"],
    ["\"Bunu bana sen getirecektin\"", null, "\"Üzülme diye,\" dedi. Üzüldün; ama başka bir şeye.", "r4 u3 o2 x1 m-1"],
    ["Etüt yazdır", null, "Üç akşam etüt. Notlar kıpırdadı; bisküvi kutusu artık kilitli bir çekmecede.", "o6 l5 n-5 r-2 p-90"])],
};
export const BIRTHDAY: KidMoment[] = [
  K("pasta", 1, 6, "Doğum günü. {c} mumlara bakıyor. Üflemeyi değil, yakmayı istiyor.", { gap: 300 },
    ["Mahalleyi çağır", null, "On sekiz kişi, bir pasta, dokuz dilim. Müzeyyen Teyze sayıyı tutturdu, kimse nasıl bilmiyor.", "n12 a3 i3 p-140 d14 m6"],
    ["Üçünüze küçük pasta", null, "Mumu üç kere yaktınız. Üçünde de aynı dileği tuttu; yüzünden okunuyordu.", "r8 n9 p-35 m5"],
    ["Yalnız \"iyi ki doğdun\"", null, "Dedin. Baktı. Eline bir şey verirsin diye bekledi.", "n-6 r-2"]),
  K("pastaB", 7, 13, "Doğum günü. Davetli listesi yapmış: on bir isim. En üstte sen yoksun; en altta \"{sen} (kapıyı açacak)\".", { gap: 300 },
    ["Evi ver", null, "Üç saat. Kanepe hâlâ başka duvarda. Giden herkes \"Sağ ol amca/teyze\" dedi; yaşlandın.", "n13 w-5 a3 p-120 d18 m4"],
    ["Lunaparka götür", null, "Dört kişi, on iki bilet. Çarpışan arabada en çok sana çarptılar.", "n12 r7 p-150 e-10 m6"],
    ["\"Bu yıl sade olsun\"", null, "Sade oldu. O kadar sade ki kimse fark etmedi.", "n-7 r-4"]),
  K("pastaC", 14, 17, "Doğum günü. \"Bir şey istemiyorum,\" dedi. Bu cümlenin tercümesi yok.", { gap: 300 },
    ["Kulaklık al", null, "Taktı. Bir daha çıkarmadı. \"Teşekkür ederim\"i de içinden söyledi, dudağından okudun.", "n9 r3 p-160"],
    ["Mektup yaz", null, "Okumadı, \"Sonra,\" dedi. Yıllar sonra taşınırken çekmecede bulundu: köşeleri yumuşamış.", "r11 n5 m6"],
    ["İstemediğine inan", null, "İnandın. O da istemediğine inanmak zorunda kaldı.", "r-6 n-7 m-2"]),
  K("pasta2", 1, 6, "Doğum günü. Pastanın üstünde adı yanlış yazılmış; pastacı \"Yeni harf devrimi,\" diyor.", { gap: 300 },
    ["Bir harfi sen ye", null, "Düzeldi. {c} geri kalan harfleri saydı, hepsini istedi. Adını yiyerek öğrendi.", "n10 r5 k3 p-30 m6"],
    ["Bütün gün onun dediği olsun", null, "Kahvaltıda pasta, öğlen park, akşam park. Karanlıkta da park. Salıncak ikinizi de taşıdı.", "r10 n12 e-14 m5"],
    ["\"Yarın kutlarız\"", null, "Yarın geldi. Mumlar bakkalda, bakkal kapalıydı.", "n-7 r-4 m-2"]),
  K("pastaB2", 7, 13, "Doğum günü. \"Bu yıl hediye değil, bir gün istiyorum,\" dedi. Bir gün. Takvime baktın; dolu.", { gap: 300 },
    ["Günü ver", null, "Hiçbir şey yapmadınız. Baştan sona, birlikte. Akşam \"En iyisi buydu,\" dedi.", "r13 n12 e-6 m9"],
    ["Yarım gün, bir de bisiklet", null, "Bisiklet kırmızı. Yarım gün daha kırmızıydı; onu daha çok anlattı.", "r5 n10 b2 p-420"],
    ["\"Hafta sonu bakarız\"", null, "Hafta sonu baktınız. O gün doğum günü değildi.", "r-6 n-7 m-3"]),
  K("pastaC2", 14, 17, "Doğum günü. Eve on bir kişi girdi, on birinin de adı \"kanka\". Mutfak bitti.", { gap: 300 },
    ["Kapıyı çek, yukarı kata çay içmeye çık", null, "Müzeyyen Teyze'yle dört bardak. Döndüğünde ev temizdi; fazla temiz. Sormadın.", "n11 a3 w-3 r4 d6 m3"],
    ["Salonun ortasına otur", null, "On iki kişi sustu. On dakika sonra biri \"Abi siz de anlatın,\" dedi. Anlattın. Çok mu anlattın?", "r3 n4 m6 p-50"],
    ["Pastayı bırak, not yaz", null, "\"Ben senin yaşındayken doğmamıştın, iyi ki doğdun.\" Notu odasına asmış; ters.", "r8 n8 p-45 m4"]),
];
/** The parents' evening at school. */
export const VELI: KidMoment[] = [K("veli", 6, 17, "Veli toplantısı bu akşam. Sıralar küçük, dizler büyük.", { gap: 100 },
  ["Git, dinle", null, "Kırk dakika başkasının çocuğunu dinledin, iki dakika kendininkini. O iki dakika için değdi.", "o5 r4 i1 e-6"],
  ["{e} gitsin", null, "Döndüğünde \"Bir şey yok,\" dedi. Bir şey vardı; akşam yemeğinde çıktı.", "o3 h-3"],
  ["Boş ver", null, "Adınızın yanında bir çizgi kaldı. {c} çizgiyi ertesi gün gördü.", "o-3 r-5 n-3"]),
  K("veli2", 6, 17, "Bu akşam veli toplantısı. Gündem tek madde: perde parası. Geçen yıl da perde parasıydı; perde yok.", { gap: 100 },
    ["Kalk, \"Perdeyi ben takarım\" de", null, "Alkışladılar. Pazar günü altı pencere, altı korniş. {c} arkadaşlarına \"Şu merdivendeki,\" dedi.", "r7 n5 o2 i3 e-10"],
    ["Sessizce ver, çık", null, "Kapıda öğretmen durdurdu. \"{c} geçen hafta bir çocuğu güldürdü, üç gündür ilk kez gülüyordu,\" dedi. Perdeye değerdi.", "o3 r4 p-40 m5"],
    ["{e} gitsin", null, "Perdeyi {e} aldı. Bu yıl gerçekten perde var; rengi tartışmalı.", "o2 h-2"]),
  K("veli3", 6, 17, "Veli toplantısı. {c.in} sırasına oturdun. Sıranın altında kazınmış bir isim var: seninki değil, bir önceki kuşaktan.", { gap: 100 },
    ["Öğretmeni dinle, not al", null, "Dört madde yazdın. Eve gelince biri \"süt al\" çıktı.", "o5 r3 e-5"],
    ["Yanındaki veliyle konuş", at("karizma", 4), "Onunki de geceleri uyumuyormuş. İkiniz de rahatladınız; çocuklar uyusa da olur artık.", "w-4 a2 i2 m3", "\"Bizimki çok başarılı,\" dedi, kırk dakika. Öğretmen de ondan kaçıyormuş.", "o1 m-2"])];
/** Leave is over: who will be there by day. The ways are made out of what can be had. */
export const LEAVE = "İzin bitiyor. Takvimde bir çarpı, altında üç soru: kim, nerede, kaça.";
export const COURT = "Dosyada bir sayfa daha var: {c}. Hâkim gözlüğünü çıkardı. \"Çocuk kimde kalsın istiyorsunuz?\"";

// ---- the choices ---------------------------------------------------------------------------------------------------------------------------------------------
export type Care = "es" | "ben" | "nine" | "bakici" | "kres" | "etut" | "anahtar";
/** By day, who: what it costs a month, how well a child does there, and what it teaches. */
export const CARE: Record<Care, { name: string; cost: number; good: number; from: number; to: number; not: string; fx: string }> = {
  es: { name: "Eşin evde", cost: 0, good: 0.82, from: 0, to: 13, not: "İşini bırakır, maaşı durur. Söylemez ama duyarsın.", fx: "r0 u1" },
  ben: { name: "Sen evdesin", cost: 0, good: 0.88, from: 0, to: 13, not: "Hafta içi gündüz evde olman gerekir. Olmazsan komşu bakar, komşu da konuşur.", fx: "r1" },
  nine: { name: "Nine", cost: 0, good: 0.74, from: 0, to: 13, not: "Bedava. Bedeli çikolata, tavsiye ve senin çocukluğun.", fx: "u-1 a1" },
  bakici: { name: "Bakıcı", cost: 1450, good: 0.76, from: 0, to: 5, not: "Hafta içi 08:00–18:30. Evin sırrını da o biliyor.", fx: "u1" },
  kres: { name: "Kreş", cost: 780, good: 0.7, from: 2, to: 5, not: "Arkadaş, resim, burun akıntısı.", fx: "a2 k1" },
  etut: { name: "Etüt", cost: 320, good: 0.62, from: 6, to: 13, not: "Okuldan sonra altıya kadar. Ödev biter, akşam başlar.", fx: "o1 l1" },
  anahtar: { name: "Anahtarı boynunda", cost: 0, good: 0.42, from: 6, to: 13, not: "Kapıyı kendi açar. İki saat evin en büyüğü odur.", fx: "v1 a-1" },
};
export const SCHOOLING = {
  devlet: { name: "Mahallenin okulu", cost: 60, good: 0, not: "Kırk iki kişilik sınıf. Öğretmen hepsinin adını biliyor." },
  ozel: { name: "Özel okul", cost: 1650, good: 9, not: "On dört kişilik sınıf, iki dil, bir maket okul." },
} as const;
export type Schooling = keyof typeof SCHOOLING;
export type Club = { id: string; name: string; cost: number; from: number; fx: string; not: string };
/** Something besides school: once a week, by the month. */
export const CLUBS: Club[] = [
  { id: "futbol", name: "Halı saha", cost: 90, from: 6, fx: "b2 a1 w-2 n1", not: "Yedek kulübesi de antrenmana dahil." },
  { id: "yuzme", name: "Yüzme", cost: 160, from: 4, fx: "b3 v1 n1", not: "Klor kokusu, ıslak saç, derin uyku." },
  { id: "satranc", name: "Satranç", cost: 80, from: 6, fx: "z3 v1 a-1", not: "Kaybedince el sıkılıyor. Zor kısmı orası." },
  { id: "baglama", name: "Bağlama", cost: 120, from: 7, fx: "t2 k1 n1", not: "İlk üç ay komşular da kursa gidiyor sayılır." },
  { id: "resim", name: "Resim", cost: 100, from: 4, fx: "k3 n2", not: "Duvarlar rahat eder. Belki." },
  { id: "dil", name: "Yabancı dil", cost: 210, from: 7, fx: "z2 t1 o2 l1", not: "Evde \"yes\" ile \"hayır\" karışır." },
  { id: "tiyatro", name: "Tiyatro", cost: 110, from: 8, fx: "t3 a3 x1", not: "Ağaçtan prensliğe uzun bir yol." },
];
/** The three who come to the house by day, one of them to a family. */
export const MINDERS: { name: string; style: number; hair: number; top: number; good: number }[] = [
  { name: "Nermin Abla", style: 3, hair: 0, top: 5, good: 0.04 },
  { name: "Gülizar Hanım", style: 6, hair: 3, top: 11, good: 0 },
  { name: "Sevda", style: 2, hair: 1, top: 9, good: -0.05 },
];
export const NAMES: Record<"k" | "e", string[]> = {
  k: ["Defne", "Zeynep", "Ada", "Nehir", "Elif", "Mira", "Azra", "Duru", "Asya", "Ela", "Nil", "Hazal", "İdil", "Derya", "Masal", "Lale", "Rüya", "Ceren"],
  e: ["Ege", "Yusuf", "Mert", "Kerem", "Emir", "Rüzgâr", "Poyraz", "Ali", "Deniz", "Can", "Aras", "Umut", "Kaan", "Toprak", "Efe", "Çınar", "Barış", "Demir"],
};

// ---- what they say ---------------------------------------------------------------------------------------------------------------------------------------------
/** A word in passing: by age, and by how they are. */
export const SAYS: Record<Exclude<Stage, "yolda">, { iyi: string[]; eh: string[]; kotu: string[] }> = {
  bebek: {
    iyi: ["\"Tam!\" dedi. Tramvay geçmiyordu; olsun.", "Burnunu tuttu, çekti. Yerinde olduğunu ikiniz de teyit ettiniz.", "Güldü. Sebebi yoktu; en iyi sebep.", "Parmağını tuttu. Bırakması on dakika sürdü, senin on yıl."],
    eh: ["Baktı. Uzun baktı. Bir karara vardı, söylemedi.", "Esnedi. Sen de. Sonra o yine.", "Çorabının tekini yedi. Teki hep kayıptı, artık nerede olduğu belli."],
    kotu: ["Ağlıyor. Altı kuru, karnı tok. Bazen insan ağlar.", "Yüzünü çevirdi. Bebekler de küser; kısa sürer ama ciddidir."],
  },
  kucuk: {
    iyi: ["\"Büyüyünce tramvay olacağım,\" dedi. \"Vatman mı?\" \"Tramvay.\"", "Sana bir taş verdi. \"Sakla,\" dedi. Cebinde on dört taş oldu.", "\"Bugün hiç düşmedim,\" dedi, dizindeki yara bandıyla.", "Elini tuttu. Sormadan. Yol kendiliğinden kısaldı."],
    eh: ["\"Cevat bugün konuşmuyor,\" dedi.", "\"Neden\" dedi. Neyin nedeni, söylemedi.", "Yere bir çizgi çekti. \"Buraya kadar benim.\""],
    kotu: ["\"Sen hep gidiyorsun,\" dedi. Beş kelime bile değildi.", "Oyuncağını duvara çevirmiş. \"Cezalı,\" dedi. \"Beni bekletti.\""],
  },
  okul: {
    iyi: ["\"{sen}, yıldız kaç kilo?\" Bilmiyordun. \"Ben de,\" dedi, rahatladı.", "Sınıfta seni taklit etmiş. İyi olmuş, öğretmen de gülmüş.", "Bir sır verdi. Sır şu: arkadaşının da bir sırrı varmış.", "\"Bugün iyiydi,\" dedi. Karnede böyle bir ders yok; olmalı."],
    eh: ["\"Okul nasıl?\" \"Normal.\" Normal, bir ülkenin adı gibi.", "Çantası ağır. \"Ne var içinde?\" \"Kitap,\" dedi, \"bir de taş.\"", "Kantinde ayran bitmiş. Günün manşeti."],
    kotu: ["\"Bir şey yok,\" dedi. Bir şey vardı; ayakkabısının ucunda duruyordu.", "Yemeğini çatalla dolaştırdı. Tabakta bir tur attı, yemedi."],
  },
  ergen: {
    iyi: ["Kulaklığın tekini uzattı. Bir şarkı boyunca aynı yaştaydınız.", "\"Fena değilsin,\" dedi. Bu yaşta bu, madalyadır.", "\"Sen benim yaşımdayken internet var mıydı?\" Vardı. Yavaştı. Sen de."],
    eh: ["\"Hı.\" Üç saatlik sohbetin özeti.", "\"Sonra,\" dedi. Sonranın tarihi yok.", "Kapı aralık. Aralık, ilerlemedir."],
    kotu: ["Kulaklık takılı. Müzik yok; kablosu da takılı değil.", "\"Anlamazsın,\" dedi. Anlamadığını anladın."],
  },
  genc: {
    iyi: ["\"Bir şey lazım mı?\" diye sordu. Roller değişiyor; belli etmedin.", "Seninle senin gençliğini konuştu. Bazı yerleri düzeltti.", "Faturayı o ödedi. Göz göze gelmediniz; ikiniz de gülümsediniz."],
    eh: ["\"İyiyim, sen?\" İki yetişkin gibi. Tuhaf ve güzel.", "Telefona baktı, sana baktı, telefonu ters çevirdi."],
    kotu: ["\"Vaktim yok,\" dedi. Bu cümleyi nereden öğrendiğini biliyordun.", "Çayı yarım bıraktı. Yarım bardak uzun durdu masada."],
  },
};
/** What comes of half an hour with them: by what was done. */
export const DOES: Record<"oyna" | "oku" | "ders" | "dertles" | "salincak", string[]> = {
  oyna: ["Halının üstü denizdi, kanepe ada. Sen timsahtın; iyi bir timsah.", "Yirmi dakika bakkalcılık. Hesabı şişirdi, bozuk yok dedi.", "Saklambaç. Perdenin arkasındaydı, perdeden iki ayak çıkıyordu. On dakika bulamadın.", "Bir kule yaptınız. En güzel yanı yıkılmasıydı."],
  oku: ["Kitabı ezbere biliyor. Bir kelime atladın, durdurdu.", "Kurdun sesini yaptın. Kurttan çok sana güldü.", "Son sayfada uyudu. Kitabın sonunu sen de merak ediyordun; oturup okudun."],
  ders: ["Kesirler. Pizza üzerinden gittiniz. Sonunda pizza söylemek istediniz.", "Üç soru, iki silgi, bir zafer.", "\"Bizim zamanımızda böyle çözülmezdi,\" dedin. Böyle de çözülmüyormuş."],
  dertles: ["Yarım saat konuştu. On dakikasında ne dediğini anladın, hepsinde yanındaydın.", "Hiç öğüt vermedin. Dilini ısırdın; değdi.", "\"Bunu kimseye anlatma,\" dedi. Anlatmadın. Bu, evin en sağlam duvarı oldu."],
  salincak: ["\"Daha yüksek!\" Daha yüksek. Gökyüzü biraz indi.", "Sen ittin, o uçtu. Sonra yer değiştirdiniz; zincir şikâyet etti.", "Kaydıraktan on dört kere kaydı. On dördünü de \"Bak!\" diye başlattı."],
};
