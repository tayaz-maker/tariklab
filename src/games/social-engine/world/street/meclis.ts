// What a quarter does with a free Saturday and with a first Thursday: gloves on the shore, a ladle, a hand on a hand that holds a pencil; a room full of
// chairs where it is settled whether a street gets a lamp or keeps its stars, and what has been settled is built and stays; and a man with a folder who
// would like to pave something. How it goes is in sim/street/meclis.ts. {ad} whoever runs it, {kim} somebody there, {sen} the player; ways as in world/crime/nizam.ts;
// words of their own begin with "!". It comes after the first screen (core/late.ts).
import type { Attr } from "../../core/types.ts";
import type { Tale } from "../crime/nizam.ts";

const T = (id: string, text: string, ...ways: Tale["ways"]): Tale => ({ id, text, ways });

// ---- a Saturday for nothing ---------------------------------------------------------------------------------------------------------------------------------
export type Emek = { id: string; ad: string; not: string; saat: number; sure: number; x: number; y: number; bas: string; kim: string[]; attr: Attr; gir: string; sahne: Tale[] };
export const EMEKLER: Emek[] = [
  { id: "kiyi", ad: "Kıyı temizliği", not: "Cumartesi, dokuzda, rıhtımda. Eldiven onlardan, bel senden.", saat: 540, sure: 100, x: 30.5, y: 25.5, bas: "sami", kim: ["yusuf", "tuncay", "elif", "burak"], attr: "beden", gir: "Kaptan Sami adını bir kâğıda yazdı, kâğıdı cebine, cebini ilikledi.", sahne: [
    T("ayakkabi", "Kayaların arasından bir ayakkabı çıktı. Sol. Geçen hafta da bir sol çıkmış, ondan önceki hafta da. {kim}: \"Demek sağlar yürüyor.\"",
      ["Sağını ara", ["sokak", 4], "Sağını buldun; başka bir modelin. İkisi yan yana güneşte kurudu. Çift sayıldılar.", "m6 y2 i1", "Sağ yok. Sol, rıhtımın duvarına, öteki solların yanına dizildi. Turistler fotoğrafını çekiyor.", "m4 y2"],
      ["Çuvala at, devam et", null, "On bir çuval. Kaptan her çuvala \"kolay gelsin\" dedi; çuvallar cevap vermedi.", "y3 e-10 s1"]),
    T("sise", "Bir şişe, içinde bir mektup. Herkes sustu. {ad}: \"Aç,\" dedi. Kâğıtta bir telefon numarası: \"Halı yıkama, eve servis.\"",
      ["Ara", ["karizma", 4], "Aradın. Halıcı ağladı: üç yılda ilk arayan senmişsin. Muhtarlığın halısını bedava yıkadı.", "m7 i2 !{kim}", "Aradın. Numara el değiştirmiş; şimdi bir denizci. \"Şişede buldum\" dedin. Uzun sustu.", "m5"],
      ["Yenisini yaz, geri at", null, "\"Burası temizlendi, başka yere vur\" yazdınız. Şişe akıntıya karıştı; okumuş gibi döndü.", "m5 y2"]),
    T("adam", "Siz toplarken biri balkonundan izledi, sigarasını bitirdi, izmariti aşağı attı. İzmarit Kaptan'ın kasketine düştü. Kaptan kaskete, sonra yukarı baktı.",
      ["Eldivenle yukarı el salla", null, "Salladın. Sonra on iki kişi salladı. Adam on dakika sonra eldivenle aşağıdaydı.", "m7 y3 i2"],
      ["\"Kolay gelsin komşu!\"", ["karizma", 5], "Adam \"kime?\" dedi. \"Sana,\" dedin. Aşağı indi, kendi izmaritini, sonra başkalarınınkini aldı.", "m6 y2 i2", "\"Sağ ol,\" dedi, bir tane daha yaktı. Kaptan kasketini ters giydi: sefere hazır.", "m1 y1"]),
    T("fotograf", "Belediyeden bir ekip geldi: üç kişi, bir pankart, bir fotoğrafçı, sıfır eldiven. \"Şöyle elinizde çuvalla bir…\"",
      ["Çuvalı ver, fotoğrafı o çektirsin", null, "Verdin. Çuval delikti. Fotoğraf çok beğenildi; pantolon beğenilmedi.", "m8 i1"],
      ["\"Çuval orada, kıyı şurada\"", ["irade", 4], "Pankart katlandı, kollar sıvandı. Fotoğrafçı en son eğildi, en çok o topladı.", "m5 y3 i3", "\"Programımız yoğun\" dediler. Program pankartla birlikte katlandı, gitti.", "m1 i1"])] },
  { id: "asevi", ad: "Aşevi", not: "Cumartesi, on ikide, muhtarlığın arka odasında. Tencere altmış litre; soru sorulmaz.", saat: 720, sure: 110, x: 98.5, y: 10.5, bas: "zeliha", kim: ["gulsum", "hikmet", "nuri", "feride"], attr: "irade", gir: "Zeliha Abla önlük uzattı. \"Tuzu ben atarım,\" dedi. Kural bu kadar.", sahne: [
    T("porsiyon", "Sıradaki adam tabağı uzattı, sonra ikinciyi: \"Komşu gelemedi.\" Komşu her hafta gelemiyor. {ad} kepçeyi sana verdi, arkasını döndü.",
      ["İkisini de doldur", null, "Doldurdun. Adam kapıda birini durdurdu, tabağın birini ona verdi. Komşu varmış.", "y6 m4"],
      ["\"Komşunun adı ne?\"", ["zihin", 4], "\"Kendim,\" dedi, usulca. İkisini de doldurdun. Bir daha kimseye sormadın.", "y7 m2 !not", "\"Ne yapacaksın adını?\" dedi, tabağın birini bıraktı, gitti. Sıra sustu.", "y-2 m-5"]),
    T("tuz", "{ad} bir dakikalığına çıktı. Tencere kaynıyor. {kim} fısıldadı: \"Tuzu az bu. Atalım mı?\" Tuzu yalnız Zeliha Abla atar.",
      ["Bir tutam at", ["maske", 5], "Attın. Zeliha Abla döndü, tattı, durdu. \"Bugün elim iyi,\" dedi. Bu sır sizinle mezara gider.", "m8 !{kim}", "Attın. Tadına baktı. \"Kim?\" Mutfakta on bir kişi tavana baktı; tavan da sana.", "m3 i-1"],
      ["Bekle", null, "Döndü, attı, tattı: \"Oldu.\" Altmış litre, bir avuç; tartı yok, tereddüt yok.", "m4 y2"]),
    T("tanidik", "Sırada tanıdığın biri var. Göz göze geldiniz. İlk o başını eğdi.",
      ["Kepçeyi {kim} alsın, sen arkaya geç", null, "Geçtin. Tabağını aldı, oturdu, yedi. Pazartesi sokakta sana her zamankinden uzun selam verdi.", "y7 m2"],
      ["\"Hoş geldin, sen ekmekleri keser misin?\"", ["karizma", 5], "Kollarını sıvadı. Kestiği dilimler eşit değildi, kendisi eşitti. Haftaya da geldi; önlükle.", "y8 m7 i1", "\"Yok, ben… yanlış kapı,\" dedi, çıktı. Tabağı kapıya kadar götürdün; almıştı. Teşekkür etmedi; etmesin.", "y4 m-2"]),
    T("bayram", "Kazan bitti, sıra bitmedi: kapıda dört kişi daha. {ad} boş kazana baktı, sana baktı.",
      ["Fırına koş, ne varsa al", null, "Yirmi iki poğaça, bir tepsi börek. Fırıncı parasını yarım aldı, öbür yarısını \"yazmadım\" dedi.", "p-28 y7 m5"],
      ["Kendi payını böl", ["irade", 4], "Bir tabak dörde bölündü. Matematik olarak az, sofra olarak yetti.", "y8 m5 h14", "Böldün ama karnın ortada guruldadı. Dördü birden sana döndü, güldü; yemek bitti, gülme bitmedi.", "y6 m6 h18"])] },
  { id: "okuma", ad: "Okuma yazma kursu", not: "Cumartesi, üçte, sahafın arka odasında. Öğrenciler yetmişinde; ödevini yapan da var.", saat: 900, sure: 90, x: 17.5, y: 10.5, bas: "meltem", kim: ["feride", "nurettin", "muzeyyen", "sukran"], attr: "zihin", gir: "Meltem Hoca eline bir silgi verdi: \"En çok bu lazım olacak. Kimsenin elinden düşürme.\"", sahne: [
    T("ad", "Yetmiş iki yaşında bir kadın bugün ilk kez adını yazacak. Kalemi bir kaşık gibi tutuyor. \"Yanlış yazarsam ayıp olur mu?\"",
      ["Elini tut, birlikte yazın", null, "Beş harf, dört dakika. Kâğıda uzun baktı: \"Bu ben miyim?\" Oymuş.", "y9 m8"],
      ["\"Kendi adında yanlış olmaz\"", ["karizma", 4], "Bir harfi ters yazdı. Öyle bıraktınız. Kâğıt buzdolabına asıldı; torunu soyadı da öyle yazıyor artık.", "y8 m9 !{kim}", "Kalemi bıraktı: \"Haftaya.\" Haftaya geldi. Beş harfi evde yazmış, yüz kere.", "y7 m5"]),
    T("mektup", "{kim} cebinden bir mektup çıkardı. Kırk yıl önce gelmiş; okuyamadığını o gün söyleyememiş. \"Şimdi okuyabilir miyim dersin?\"",
      ["Yanında otur, o okusun", ["irade", 4], "Heceleyerek, yarım saatte okudu. Son satırda durdu, katladı. \"İyiymiş,\" dedi. Neyin iyi olduğunu sormadın.", "y10 m6 !{kim}", "Üçüncü satırda gözlüğünü çıkardı. \"Kalanını evde okurum,\" dedi. Kalanı da onundu.", "y8 m3"],
      ["\"Ben okuyayım mı?\"", null, "\"Yok,\" dedi, usulca geri aldı. \"Kırk yıl bekledi, beni beklesin.\"", "y4 m2"]),
    T("tabela", "Ders dışarıda: tabela okuyorlar. BAKKAL, BERBER, SATILIK. Sonra biri durdu: \"D… Ö… L…\" Meltem Hoca sana baktı.",
      ["\"Döllük Apartmanı, teyze\"", ["irade", 5], "Yüzün kıpırdamadı. Teyze heceledi, okudu, başını salladı: \"Bereketli isim.\"", "m9 i1", "Yüzün kıpırdadı. Teyze sana baktı, tabelaya baktı, sana baktı: \"Oğlum ben yedi çocuk doğurdum.\"", "m10"],
      ["Bir sonraki tabelaya geç", null, "Bir sonraki tabela Yaraklı'ydı. Bu sokakta ders işlenmiyor.", "m7"]),
    T("sinav", "Yıl sonu sınavı. On iki kişi, on iki sıra; biri torununu, biri ilacını getirmiş. Kopya çeken var: arka sırada, seksen yaşında.",
      ["Görme", null, "Görmedin. Kâğıdı yanlış kişiden çekmiş; ikisi de aynı soruda aynı yanlışı yaptı. Dostluk.", "m7 y2"],
      ["Yanına git, soruyu anlat", ["zihin", 5], "Anlattın. \"Ha, onu mu soruyormuş!\" dedi, doğru yazdı. Kopyasını da düzeltti; arkadaşı geçsin diye.", "m6 y4 i1", "Anlattın. Anlamadı, sen de tam anlamadın. İkiniz arkadaşına baktınız.", "m6 y1"])] },
];
/** A paper with a stamp on it, by how many Saturdays. */
export const BELGE: [number, string, string][] = [
  [6, "Teşekkür belgesi", "Altı cumartesi. Muhtarlıktan bir kâğıt geldi: \"Teşekkür belgesi.\" Çerçevesiz, mühürlü, biraz çorba kokuyor. İş görüşmesinde de duruşmada da işe yarar."],
  [20, "Onur belgesi", "Yirmi cumartesi. Bu sefer çerçeveli. Adını doğru yazmışlar; kursun son sınıfı yazmış."],
  [50, "Mahallenin emektarı", "Elli cumartesi. Adını bir duvara değil, bir çay ocağının veresiye defterine yazdılar: \"Bundan alınmaz.\""],
];

// ---- a first Thursday -----------------------------------------------------------------------------------------------------------------------------------------
/** What there is to settle: on either side something that gets built, and what the street says once it stands there. */
export type Karar = { id: string; baslik: string; a: string; b: string; oldu: [string, string]; tale: Tale };
const K = (id: string, baslik: string, a: string, b: string, oldu: [string, string], text: string, sayA: string, sayB: string, kal: string): Karar => ({ id, baslik, a, b, oldu, tale: T(id, text,
  [`${a}`, ["karizma", 4], sayA, "!a i2 m3", sayB, "!b m-1"],
  [`${b}`, ["karizma", 4], sayB, "!b i2 m3", sayA, "!a m-1"],
  ["Dinle, elini kaldırma", null, kal, "!kura"]) });
export const KARARLAR: Karar[] = [
  K("lamba", "Keten Sokak karanlık", "\"Lamba konsun\"", "\"Yıldızlar kalsın, bir bank konsun\"",
    ["Keten Sokak'a iki lamba kondu. Karanlıkta iş gören birkaç kişi mağdur; dernek kurmaları bekleniyor.", "Keten Sokak'a bir bank kondu. Yıldız sayan üç kişi, uyuyan bir kişi var."],
    "Gündem bir: Keten Sokak. Geceleri önünü görmüyorsun, önünü kesen seni görüyor. Yıldız Hanım el kaldırdı: \"Ama mahallede yıldız görünen tek sokak o.\" Salon ikiye bölündü; ortada sen kaldın.",
    "Lamba. On dörde dokuz. Yıldız Hanım tutanağa bir not düştü: \"Gök bu mahalleden üç oyla alınmıştır.\"", "Bank. On ikiye on bir. Lambacılar fenerle geldiklerini söylediler; tutanağa geçti.", "Elini kaldırmadın. Sayım iki kere yapıldı; ikisinde de sen eksiktin."),
  K("kasis", "Selvi Yokuşu'ndan uçarak inenler", "\"Kasis\"", "\"Yaya geçidi\"",
    ["Selvi Yokuşu'na kasis kondu. İlk atlayan, kasisi isteyen dilekçeyi yazan kişiymiş.", "Selvi Yokuşu'na yaya geçidi çizildi. Arabalar durmuyor ama artık ayıp ettiklerini biliyorlar."],
    "Yokuştan inenler frene değil, kısmete basıyor. Halil Amca'nın filesi geçen hafta kendi başına aşağı indi. \"Kasis!\" dedi yarısı. Öbür yarısı: \"Belim!\"",
    "Kasis. Oylama bitmeden biri dışarıda fren yaptı; çekimserler ikna oldu.", "Yaya geçidi. Boya muhtarlıktan, fırça gönülden, cesaret yayadan.", "Dinledin. İki taraf da seni karşı taraftan sandı."),
  K("mama", "Sokak hayvanları", "\"Mama otomatı: şişe at, mama al\"", "\"Herkes kapısının önüne bir kap\"",
    ["Değirmen Parkı'na mama otomatı kondu. Bir şişe atana bir avuç mama. Sıranın başında iki kedi var; şişeleri yok.", "Mahallede kap sayısı kapı sayısını geçti. Su içen kuşlar kimin kapısı olduğuna bakmıyor."],
    "Hayvan başına düşen mama konuşuluyor. Bir köpek de salonda, arka sırada; dinleyici. \"Otomat koyalım,\" dedi gençler. \"Elimiz mi yok?\" dedi teyzeler.",
    "Otomat. Köpek kuyruğunu iki kere vurdu; tutanağa \"alkış\" diye geçti.", "Kaplar. Teyzeler toplantı bitmeden dağıtıma başladı.", "Köpekle birlikte dinledin. Çıkışta ikiniz de aynı fikirdeydiniz."),
  K("resim", "Selvili Pazarı'nın boş zemini", "\"Yere kocaman bir balık resmi\"", "\"Reklam panosu, geliri mahalleye\"",
    ["Selvili Pazarı'nın zeminine dev bir balık çizildi. Salı günleri üstünde domates satılıyor; balık alışıyor.", "Selvili Pazarı'na bir reklam panosu dikildi. İlk ilan: \"Bu pano kiralıktır.\""],
    "Pazar kurulmadığı gün meydan boş. Cansu bir çizim açtı: yere on adım boyunda bir balık. Erkan bir tablo açtı: pano, yıllık gelir, altı sıfır. Sıfırların ikisi kuruş.",
    "Balık. Çocuklar değil, seksenlikler alkışladı; \"ben üstünde yürüyeceğim,\" dediler.", "Pano. Cansu çizimini katladı: \"O zaman panoya balık çizerim.\" Çizecek.", "Elini kaldırmadın. Cansu ile Erkan çıkışta ikisi de sana küstü; sonra birbirlerine."),
  K("bostan", "Caminin yanındaki boş köşe", "\"Mahalle bostanı\"", "\"Otopark\"",
    ["Caminin yanındaki boş köşe bostan oldu. Domatesin üstünde isim yazmıyor; herkes hangisi kimin biliyor.", "Caminin yanındaki boş köşeye çizgi çekildi: dört araçlık otopark. Yedi araç sığıyor."],
    "Caminin yanında bir köşe var; yıllardır kimsenin değil, güvercinlerin. \"Domates,\" dedi Gülsüm Abla. \"Otopark,\" dedi Tolga. Birinin fidesi vardı, birinin arabası; ikisi de dışarıda bekliyordu.",
    "Bostan. Gülsüm Abla fideyi zaten getirmiş; salon karar verirken o dikmişti.", "Otopark. Gülsüm Abla fidesini aldı, saksısını kucağına oturttu, tutanağı imzalamadı.", "Dinledin. Domatesin de arabanın da haklı olduğu yerler vardı."),
  K("bekci", "Geceleri kim bakacak", "\"Bekçi kulübesi\"", "\"Kamera\"",
    ["İskele Meydanı'na bir bekçi kulübesi kondu. İçinde bir bekçi, bir radyo, bir termos var; hırsızın en çok korktuğu radyo.", "İskele Meydanı'na bir kamera daha asıldı. İlk hafta kaydettiği: merceğe konan bir karga, yedi saat."],
    "Üç ayda dört kapı zorlanmış. \"Bekçi,\" dedi yaşlılar, \"düdüğüyle.\" \"Kamera,\" dedi gençler, \"kaydıyla.\" Memur Derya arka sırada; elinde ikisi de var.",
    "Bekçi. Düdük demirbaşa yazıldı; bekçi yazılmadı, insanmış.", "Kamera. Yaşlılar \"kayda bakan kim?\" diye sordu. Herkes yanındakine baktı.", "Dinledin. Derya çıkışta \"ikisi de yetmez, komşu lazım,\" dedi. Tutanakta yok."),
];
/** When there is nothing left to build, there is still a first Thursday. */
export const SOHBET: Tale[] = [
  T("gurultu", "Gündem: gece kaçtan sonra gürültü sayılır. On bir, dedi biri. On iki, dedi öteki. {kim}: \"Benimki horlama; saat dinlemiyor.\"",
    ["Ortayı bul: hafta içi on bir", ["karizma", 4], "Kabul edildi. {kim} için \"müzik sayılır\" maddesi eklendi.", "i2 m4", "Saat on ikiye kadar tartışıldı. Alt kattan süpürge sapıyla vuruldu; gündem kendiliğinden kapandı.", "m3"],
    ["\"Herkes komşusuna sorsun\"", null, "Salon sustu. Kimse komşusuna sormayı düşünmemiş. Dört barışma, bir küslük.", "y2 m3 !{kim}"]),
  T("tutanak", "Tutanağı yazan gelmemiş. Defter sana uzatıldı. İki saat konuşma, bir sayfa yer.",
    ["Olduğu gibi yaz", ["zihin", 4], "Yazdın: \"Herkes haklı, kimse razı değil.\" Muhtar okudu: \"En doğru tutanağımız.\"", "i3 m4", "Yazdın. Kendi yazını okuyamadın. Tutanak oy birliğiyle kabul edildi.", "m4"],
    ["Yalnız sonucu yaz", null, "\"Karar: gelecek ay konuşulacak.\" Geçen ayın sayfasını açtın; aynı cümle, başka el.", "m3"]),
  T("isim", "Bir yabancı dilekçe vermiş: \"Sokak ve apartman adlarınız değişsin.\" Dilekçe elden ele dolaştı. Kimse ne demek istediğini anlamadı.",
    ["\"Nesi varmış adlarımızın?\"", ["irade", 4], "Bütün salon aynı anda aynı ciddiyetle sana baktı. \"Hiçbir şeyi yok,\" dediler. Dilekçe oy birliğiyle dosyaya.", "m9 i2", "Dudağın titredi. {ad} \"ağlama evladım, değiştirmeyiz,\" dedi.", "m9"],
    ["Adamı çaya çağır", null, "Geldi. Yaraklı Apartmanı'nda Otuzbirler'den biriyle tanıştı, Amcıklı Yokuşu'ndan döndü. Dilekçesini geri aldı; galiba taşınıyor. Buraya.", "m8 i1"]),
  T("kutlama", "Gündemde tek madde var: \"Gündem yok.\" Biri kek getirmiş.",
    ["Keki kes", null, "On dokuz dilim, yirmi üç kişi. Meclisin en hızlı bölüşümü; kavga çıkmadı.", "m6 h-8 !{kim}"],
    ["\"O zaman ben bir şey isteyeyim\"", ["karizma", 5], "Konuştun, dinlediler. Alkış kısa, not uzundu; muhtar altını iki kere çizdi.", "i3 m5", "Konuştun. Kek bitti. Dinleyen vardı ama ağzı doluydu.", "m3"]),
];
export const DAVET = ["Bu akşam sekizde muhtarlıkta mahalle meclisi. Gündem: {g}. Gelen konuşur, gelmeyen söylenir.", "Meclis bu akşam sekizde. Konu: {g}. Sandalye bol; geçen sefer kavga da boldu."];
export const GELMEDIN = "Meclis sensiz toplandı, sensiz karar aldı: {k}. Sensiz söylenmedi; adın üç kere geçti.";

// ---- a man with a folder -----------------------------------------------------------------------------------------------------------------------------------------
export const IHALE: Record<"teklif" | "kirik" | "tehdit" | "savci", Tale> = {
  teklif: T("teklif", "Klasörlü bir adam. Adı Rüstem, kartında \"yol, kaldırım, danışmanlık\" yazıyor. Klasörde 480 metre kaldırım: kâğıtta granit, yerde beton, arada sen. \"Senin bir lafın yeter,\" dedi. Klasörün altında bir zarf duruyor.",
    ["Klasörü kapat, geri ver", null, "\"Sen bilirsin,\" dedi. Başka bir kapıya gitti. Klasör inceldi, zarf kalınlaştı.", "y3 !verdi"],
    ["Zarfı al", null, "Aldın. Rüstem klasörü kapattı, elini uzattı. Eli kuruydu, sözü ıslaktı.", "!aldi y-8 n3"],
    ["Savcılığa götür", ["irade", 5], "Fotokopisini çektin, aslını götürdün. Memur üç kere okudu, sonra kapıyı kapattı, bir daha okudu.", "y7 i3 !savci", "Götürdün. Dosya numarası verildi. Dosya da numara da ertesi hafta yoktu; kayboluşunun tutanağı duruyor.", "y4 m-4 !verdi"]),
  kirik: T("kirik", "Yeni kaldırım çatladı. Önce bir çizgi, sonra bir harita; Feride Teyze üstünde sendeledi. Müfettiş bir parça koparmış, elinde ufalıyor: \"Granit böyle olmaz. Bu işte kimin lafı geçti?\"",
    ["Cebinden yaptır", null, "Dokuz bin lira, dört usta, iki gece. Kimse sormadı; herkes yeni kaldırıma, sonra sana baktı.", "p-9000 y4 !onar"],
    ["\"Ben kaldırımdan anlamam\"", ["maske", 6], "Müfettiş yazdı: \"Anlamıyor.\" Bu cümle seni kurtardı. Kaldırım hâlâ çatlak.", "y-4 n3", "Müfettiş klasörden bir kâğıt çıkardı: imza yok, ama bir çay fişi var; Rüstem'le aynı masada, aynı saatte.", "!dosya i-6 H16"],
    ["Anlat", null, "Anlattın. Zarfı da, elini de. Müfettiş kalemi bıraktı, dinledi. \"Bunu mahkemede de böyle söyle,\" dedi.", "y6 i-3 !itiraf"]),
  tehdit: T("tehdit", "Kapının altından bir parça kaldırım taşı itilmiş. Gerçek granit; ağır. Üstünde kalemle: \"Bundan koyacaktık.\" Merdivende sigara dumanı, henüz sıcak.",
    ["Taşı saksının altına koy", ["irade", 4], "Koydun. Saksı düzeldi, sen de. Bir hafta sonra Rüstem'in arabası başka mahallede görülmüş.", "r3 i2 m2", "Koydun ama gece üç kere kalkıp kapıya baktın. Taş yerindeydi; uykun değildi.", "m-5 e-14"],
    ["Karakola götür", null, "Derya taşı tarttı: \"Kanıt torbası yırtılır,\" dedi. Yine de yazdı; sokağa iki gece ekip koydu.", "m1 !derya"]),
  savci: T("savci", "Mahkemeden bir kâğıt: Rüstem'in şirketi ihalelerden men edilmiş. Kaldırım yeniden yapılacak; bu sefer kâğıtta ne yazıyorsa yerde de o. Usta sana bir taş uzattı: \"İlkini sen koy.\"",
    ["Koy", ["beden", 3], "Koydun. Üstüne bastın: tok bir ses. Mahallede bir taşın altında kimin ne sakladığını artık biliyorsun: hiçbir şey.", "m9 i4 y3 !tas", "Koydun, biraz yamuk. Usta düzeltmedi. \"Kimin koyduğu belli olsun,\" dedi.", "m9 i3 y3 !tas"],
    ["Feride Teyze koysun", null, "Teyze koydu, iki kere vurdu, dua etti. O taşa kimse basmıyor; etrafından dolanıyorlar.", "m8 y6 !tas !feride"]),
};
/** The envelope under the folder. */
export const ZARF = 9000;
