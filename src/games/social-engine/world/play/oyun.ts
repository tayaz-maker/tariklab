// What is played, in words: a cellar with two green tables, two machines and four computers; a hoop at the edge of the market place; a cup that goes round
// the district once a month; and the road along the sea on the last Saturday, where nobody is racing if anybody asks. The small letters are those of
// world/crime/nizam.ts. Whoever plays for money in here plays for the table and a tost. It comes after the first screen (core/late.ts).
import type { Way } from "../crime/nizam.ts";

export type Sahne = { id: string; need?: string; t: string; ways: Way[] };
const S = (id: string, need: string, t: string, ...ways: Way[]): Sahne => ({ id, ...(need ? { need } : {}), t, ways });

// ---- a cellar with two tables --------------------------------------------------------------------------------------------------------------------------------------
export const JETON = {
  ad: "Jeton Oyun Salonu", alt: "Rüzgâr Apartmanı'nın altı. Kasada Şeref: jetonu parmaklarında çevirir, para üstünü jetonla verir, sorarsan jetonla cevap verir.",
  kapali: "Kepenk yarıda. Altından tek bir bilardo topu yuvarlandı, geri döndü.",
  bilardo: "İki masa, dört ıstaka. Biri düz; hangisi olduğunu Şeref söylemiyor. Masayı kaybeden öder.",
  masa: 6, calis: ["Yarım saat kendi kendine oynadın. Yendin de, yenildin de.", "Beyazı üç bant döndürdün, kimse görmedi. Şeref gördü: \"Bir daha yap.\" Yapamadın.", "Istakayı tebeşirledin. Uzun uzun. İşin yarısı bu."],
  bitti: "Bugünlük masa sende kalmaz; sıra bekleyen var.",
  kapanis: "Şeref ışıkları tek tek kapattı. Son ışık senin masanınki; o da göz kırptı.",
};
/** In the order in which they take one seriously: a neighbour's id, how hard, for how much, what is said before and after. */
export const BILARDOCU: { id: string; ad: string; zor: number; bahis: number; soz: string; oldu: string; olmadi: string }[] = [
  { id: "emre", ad: "Emre", zor: 0, bahis: 3, soz: "Istakayı süpürge gibi tuttu. \"Ben bunu telefonda çok oynadım,\" dedi.", oldu: "\"Telefonda böyle olmuyor,\" dedi. Telefonu çıkardı, gösterdi. Orada da olmuyormuş.", olmadi: "Gözünü kapatıp vurdu, üç top düştü. Açınca o da şaşırdı." },
  { id: "ferhat", ad: "Ferhat", zor: 1, bahis: 5, soz: "Tebeşiri kulağının arkasına koydu. \"Usta öyle yapıyordu,\" dedi. Usta marangozmuş.", oldu: "Kulağı mavi, yüzü kırmızı. Masanın parasını bozuk verdi.", olmadi: "Her vuruştan sonra masaya eğilip \"teşekkürler\" dedi. Masa ona çalışıyor." },
  { id: "tuncay", ad: "Tuncay", zor: 1, bahis: 5, soz: "Tepsiyi yan masaya bıraktı. \"Çay soğuyana kadar,\" dedi.", oldu: "Çay soğudu. Yüzü de biraz.", olmadi: "Son topu düşürürken \"kaç şeker?\" diye sordu. Düştü. İki şeker." },
  { id: "burak", ad: "Burak", zor: 2, bahis: 10, soz: "Kendi ıstakasıyla geldi. Kutudan üç parça çıktı; yarım saat taktı.", oldu: "Istakayı söktü. Üç parça. Sessizce.", olmadi: "Her vuruşun adını söyledi: \"Falso.\" \"Plase.\" \"Senin sıran.\" Senin sıran hiç gelmedi." },
  { id: "erkan", ad: "Erkan", zor: 3, bahis: 10, soz: "Şoför o. Masaya direksiyona bakar gibi baktı.", oldu: "\"Yol bozukmuş,\" dedi masaya.", olmadi: "Üç top üst üste. Sonra: \"İneceğiniz yeri söyleyin.\"" },
  { id: "ilyas", ad: "İlyas", zor: 3, bahis: 15, soz: "Konuşmuyor. Açıları gözüyle ölçüyor, dudağı kıpırdıyor: otuz iki, otuz üç.", oldu: "\"Otuz dörtmüş,\" dedi. İlk ve son sözü buydu.", olmadi: "Her top söylediği deliğe gitti. Hiçbirini söylememişti." },
  { id: "arif", ad: "Arif Usta", zor: 4, bahis: 20, soz: "Mezurasını çıkardı, topla delik arasını ölçtü, geri taktı. \"Olur,\" dedi.", oldu: "\"Kumaş kötü,\" dedi, örtüyü çekiştirdi. Sonra elini sıktı.", olmadi: "Bir top düşürdü, iğne deliğinden geçirir gibi. Beş kere." },
  { id: "seref", ad: "Şeref", zor: 5, bahis: 30, soz: "Kasadan ilk defa çıktı. Bacakları varmış. Düz ıstakayı aldı; demek oymuş.", oldu: "Jetonu havaya attı, tuttu, sana verdi. Üstünde \"1994\" yazıyor. \"Bunu benden alan olmadı,\" dedi.", olmadi: "Bir elinde ıstaka, öbüründe jeton. Jeton da düşmedi, topların hepsi düştü." },
];
export const BILARDO_SON = "Sekiz kişi, sekiz masa. Şeref düz ıstakanın üstüne adını kazıdı. Istaka artık biraz eğri.";

// ---- a table of concrete in the yard behind it --------------------------------------------------------------------------------------------------------------------------
export const TENIS = {
  ad: "Avludaki masa",
  not: "Arka kapı bir avluya çıkıyor: beton bir masa, sacdan bir ağ, üstünde çınar yaprakları. Raketler Şeref'te; kaybeden öder.",
  para: 4,
  calis: ["Duvara karşı oynadın. Duvar hiç kaçırmadı; saygı duydun.", "Yarım saat servis attın. Toplar avlunun köşesinde toplandı; toplantı yapıyorlar.", "Yirmi kere sektirdin; saymayı on sekizde bıraktın, sektirmeyi yirmi ikide."],
  bitti: "Kolun raketten önce yoruldu.",
};
/** In the order in which they come down into the yard. */
export const TENISCI: { id: string; ad: string; zor: number; soz: string; oldu: string; olmadi: string }[] = [
  { id: "elif", ad: "Elif", zor: 0, soz: "Raketi ters tuttu, çevirdi, yine ters tuttu. \"Böyle rahatım,\" dedi.", oldu: "\"Demek öbür türlüymüş,\" dedi. Raketi düzeltti, gitti.", olmadi: "Aldığı her sayıdan sonra özür diledi. Beş özür." },
  { id: "okan", ad: "Okan Bey", zor: 1, soz: "Kravatını omzundan arkaya attı. Kravat her vuruşta geri geldi.", oldu: "Hesabı bir daha yaptı. Beş, yine beş.", olmadi: "Kravat iki sayı aldı. Öbür üçünü kendi." },
  { id: "derya", ad: "Memur Derya", zor: 2, soz: "Topu ışığa tuttu, uzun baktı. \"Kimlik?\" dedi topa.", oldu: "\"Bu seferlik yazmıyorum,\" dedi.", olmadi: "Hep köşeye attı. \"Kaçacak yer bırakmam,\" dedi. Meslek." },
  { id: "gulay", ad: "Gülay", zor: 3, soz: "Masanın başına geçti, elini kaldırdı: \"Önce inenler.\" Top bekledi.", oldu: "\"Kaçırdım,\" dedi. On beş yıldır başkalarından duyduğu kelime.", olmadi: "Her topu dakikasında karşıladı. Bir tekine geç kalmadı; sen kaldın." },
  { id: "meltem", ad: "Meltem Hoca", zor: 4, soz: "Kollarını sıvadı. \"Ezber yok,\" dedi.", oldu: "Durdu, baktı, başını salladı. \"Otur,\" dedi. \"Yıldızlı.\"", olmadi: "Her hatanda bekledi. Kendin bulana kadar. Buldun; beş kere." },
  { id: "muzeyyen", ad: "Müzeyyen Teyze", zor: 5, soz: "Raketi istemedi. Terliğinin tekini çıkardı, elinde şöyle bir tarttı.", oldu: "Terliğini giydi. \"Kırk beş yıldır kimse,\" dedi, gerisini getirmedi. Bir kedi getirdi.", olmadi: "Terlik konuştu, sen dinledin. Beş kısa cümle." },
];
export const TENIS_SON = "Altı kişi, beş raket, bir terlik. Şeref sac ağın üstüne adını kazıdı; terliğin yanına.";

// ---- two machines ------------------------------------------------------------------------------------------------------------------------------------------------------
export const MAKINELER: { id: "vapur" | "tirtil"; ad: string; not: string; birim: string; cam: [string, number][] }[] = [
  { id: "vapur", ad: "Son Vapur", birim: "yolcu", not: "Kolun sol yanı sıkışık; soldan gelen tankerler bunu biliyor.", cam: [["ŞRF", 54], ["ŞRF", 46], ["KMY", 37], ["ŞRF", 28], ["AAA", 15]] },
  { id: "tirtil", ad: "Tırtılın Işığı", birim: "lamba", not: "Ekranın ortasında bir yanık var. Tırtıl oradan geçerken bir an kayboluyor; sen de.", cam: [["ŞRF", 48], ["MTN", 41], ["ŞRF", 33], ["ŞRF", 24], ["AAA", 11]] },
];
export const CAM = {
  girdi: "Camda {n}. sıradasın. Üç harf istedi: {ad}. Şeref kasadan baktı, bir şey demedi. Demedi ama baktı.",
  tepe: "Birinci sıra. Üstünde yıllardır \"ŞRF\" yazıyordu. Şeref kasadan kalktı, camı sildi, okudu, yine sildi. Hâlâ sen.",
  iyi: ["{n} {b}. Avucun terledi, kol ısındı.", "{n} {b}. Arkanda iki çocuk duruyor; biri nefesini tutmuştu, bıraktı."],
  az: ["{n} {b}. Makine teselli edici bir ses çıkardı, sesi kapalı.", "{n} {b}. \"Bir jeton daha,\" dedi içinden biri. Makine değildi."],
  kendi: "En iyin geçildi: {n} {b}. Eskisinin üstünü çizdin, içinden.",
};

// ---- four computers ------------------------------------------------------------------------------------------------------------------------------------------------------
export const NET = {
  ad: "Bilgisayarlar", not: "Dört tane. Üçü çalışıyor, birinde Emre. Saati ₺2; tost ayrı.",
  oyun: ["İki saat. Bir kale aldınız, bir kale verdiniz, bir de tost. Kulaklıktan \"abi sol abi SOL\" sesi geliyor; hangi sol, belli değil.", "On kişi, bir harita. Takımda bir \"xXKasapXx\" var; bakkalın oğluymuş, bakkalın oğlu da on yaşında. Seni üç kere kurtardı.", "Kaybettiniz. Herkes birbirine \"iyi oyundu\" yazdı. Kimse öyle düşünmüyordu, yazmak iyi geldi."],
  birlikte: "{n} yan masadaymış. Aynı takımdaydınız; konuşmadan. İki saat sonra konuştunuz da.",
  gece: "Gece paketi: on ikiden altıya, ₺8, tost dahil. Kepenk kapalı, ekranlar açık. Sabah altıda martılar sana bağırdı; haklılardı.",
  is: ["İlanlara baktın. \"Dinamik, esnek, prezantabl.\" Üçünü de sözlükten baktın. Yazıcı özgeçmişinin yarısını bastı; iyi yarısını.", "Otuz ilan, üçü aynı ilan. Birine yazdın. Sekiz saniye sonra cevap geldi: otomatikmiş."],
  odev: "Ansiklopedi sekmesi, sözlük sekmesi, bir de farkında olmadan açtığın kedi sekmesi. Ödev bitti; kedi bitmedi.",
};
/** What there is to it at home, and what it costs whoever does not stop. */
export const EVDE = {
  konsol: "Konsolu açtın. Televizyon \"beni yine kandırdın\" der gibi parladı.",
  iki: ["{n} ile iki kol, bir ekran. İlk eli o aldı, ikinciyi sen, üçüncüde kavga çıktı, dördüncüde kek.", "{n} \"bu kol bozuk\" dedi. Kolları değiştirdiniz. O kol da bozukmuş."],
  gec: ["\"Bir el daha.\" Saat üç. \"Bir el daha.\" Saat üç buçuk. Eller hep bir.", "Dışarıda ezan, içeride \"devam et?\" yazısı. İkisi de çağırıyor."],
};

// ---- a hoop --------------------------------------------------------------------------------------------------------------------------------------------------------------
export const POTA_YER = {
  ad: "Selvili Potası", alt: "Pazar yerinin kenarında tek pota. File belediyeden, çember rüzgârdan eğri. Salı günü altında domates satılır.",
  sut: ["On şut, bir direk. Top her seferinde sana döndü; tek sadık arkadaş o.", "Güneş batarken şut atmanın bir sesi var: file. Bazen de direk."],
  dolu: "Bugün salı; potanın altında tezgâh var. Domatese smaç basılmaz.",
};
export const POTACI: { id: string; ad: string; zor: number; soz: string; oldu: string; olmadi: string }[] = [
  { id: "baris", ad: "Kurye Barış", zor: 2, soz: "Kaskını çıkarmadı. \"Kurye her an kurye,\" dedi.", oldu: "\"Adresi buldun,\" dedi çembere.", olmadi: "Topu kapıya bırakır gibi bıraktı. Zile de bastı." },
  { id: "emre", ad: "Emre", zor: 2, soz: "Yeni ayakkabı. Etiketi üstünde; iade ihtimali var.", oldu: "Ayakkabıyı iade etti. Top da onunmuş, onu da.", olmadi: "Her sayıdan sonra ayakkabısına baktı. Ayakkabı da ona baktı." },
  { id: "kaan", ad: "Kaan", zor: 3, soz: "\"Eskiden bir takım vardı,\" dedi. Gerisini anlatmadı.", oldu: "Güldü. Uzun zamandır ilk; yüzü alışık değildi, yine de becerdi.", olmadi: "Elleri titremedi. Bütün maç. İkiniz de fark ettiniz, ikiniz de söylemediniz." },
  { id: "cemo", ad: "Cemo", zor: 4, soz: "Ceketini direğe astı. \"Faul yok,\" dedi. Kuraldı bu.", oldu: "Ceketini aldı, cebini yokladı, topu sana bıraktı: \"Sende dursun.\"", olmadi: "Omzuyla kibarca yer açtı. Kibarlığı üç gün ağrıdı." },
  { id: "selim", ad: "Uzun Selim", zor: 5, soz: "İki metre bir. Selvili'nin ampulleri ondan sorulur. \"Eğilmiyorum,\" dedi, \"haberin olsun.\"", oldu: "Eğildi, elini sıktı. Yolu uzundu.", olmadi: "Zıplamadı bile. Kolunu kaldırdı, çember oradaydı." },
];
export const POTA_SON = "Beş kişi, beş maç. Selim çemberi eliyle düzeltti: \"Artık senin yüzünden düz atmak lazım.\"";
/** Saturday mornings: a ball and whoever is small enough to be passed to. */
export const KOC = ["Altı çocuk, bir top. İkisi kavga etti, ikisi pas attı, biri kuş gördü. Altıncısı sayı attı; bütün takım altıncısı oldu.", "\"Hocam ne zaman maç?\" dediler. \"Hocam\" dediler. Arkana baktın; sendin.", "En küçüğü topu iki eliyle, altından, gözünü kapatarak attı. Girdi. Bugün senin en iyi sayın o."];

// ---- a cup ------------------------------------------------------------------------------------------------------------------------------------------------------------------
export type KupaId = "tavla" | "bilardo" | "saha";
export const KUPA: Record<KupaId, { ad: string; yer: string; para: number; ikinci: number; giris: number; not: string; tur: string[]; ele: string[] }> = {
  tavla: { ad: "Daramcık Tavla Kupası", yer: "kıraathane", para: 180, ikinci: 50, giris: 15, not: "Üç akşam, sekiz kişi, bir tavla. Zarı kahveci atar, itirazı kahveci dinler, çayı kahveci satar.",
    tur: ["Çeyrek final. Karşında {o}. Zarları avucunda ısıttı, sana üfletti. Üflemek uğurmuş; kime, söylemedi.", "Yarı final. {o} sandalyesini değiştirdi, bardağını değiştirdi, gömleğini de değiştirecekti, durdurdular.", "Final. Kıraathane dolu, camlar buğulu. {o} pullarını sıvazladı. Biri radyoyu kapattı; biri de saati."],
    ele: ["Mars. {o} pulları toplarken \"zar\" dedi. Zar demek kibarlıktır.", "Son zar düşeş geldi. {o}'ya. Kahveci bile \"yok artık\" dedi."] },
  bilardo: { ad: "Daramcık Bilardo Kupası", yer: "Jeton Oyun Salonu", para: 200, ikinci: 60, giris: 15, not: "Üç akşam, sekiz ıstaka. Düz olanı kurayla.",
    tur: ["Çeyrek final. Kura düz ıstakayı {o}'ya verdi. Sana kalan biraz sola bakıyor; sen de biraz sağa bak.", "Yarı final. {o} topları dizerken ıslık çaldı. Şeref \"ıslık yok\" dedi. Islık kesildi, gerginlik başladı.", "Final. Şeref ikinci masayı kapattı, bütün lambaları birinciye çevirdi. {o} tebeşiri sana uzattı."],
    ele: ["Beyazı da düşürdün. {o} masayı dolaştı, bir şey demedi; dolaşması yetti.", "Son top deliğin ağzında durdu, düşündü, düşmedi."] },
  saha: { ad: "Selvili Halı Saha Kupası", yer: "halı saha", para: 260, ikinci: 80, giris: 25, not: "Üç akşam, sekiz takım, altışar kişi. Kaleye geçen çay ısmarlamaz.",
    tur: ["Çeyrek final: {o}'nun takımı. Formaları var; senin takımda tişörtlerin yarısı ters.", "Yarı final. {o} kaptanlık pazubandını koluna taktı, sonra başına. Yağmur çiseliyor.", "Final. Tellerin arkası dolu. {o} elini uzattı, eli buz gibi: heyecandan ya da dondurmadan."],
    ele: ["Uzatmanın son dakikası, köşeden bir gol. {o} formasını çıkardı, bir formanın altından bir forma daha çıktı.", "Penaltılar. Senin top hâlâ aranıyor; Selvi Apartmanı'nda bir balkondaymış."] },
};
export const KUPA_SOZ = {
  yaz: ["Adını tebeşirle yazdılar. Yanına bir de çay lekesi; o da kuradanmış.", "Sekiz isim, sekiz kâğıt, bir kasket. Sen altıncı çıktın. \"Uğurlu,\" dedi biri. Herkese öyle demiş."],
  gec: ["{o} yerinden kalktı, kolunu kaldırdı. Senin kolunu. Bir tur daha var.", "Geçtin. {o} \"finalde görüşürüz\" dedi, sonra elendiğini hatırladı."],
  kazandi: "Kupa teneke, içi bozuk para dolu, üstünde senin adın var: yanlış yazılmış. {t} {tl} cebinde, kupa rafta. Mahalle bir hafta seni böyle çağırdı: yanlış.",
  ikinci: "İkinci. Madalya çikolata çıktı; altın kâğıtlı. {tl} de var. {o} seninle fotoğraf çektirdi: ikiniz de gülüyorsunuz, biriniz sahiden.",
  hukmen: "Saatinde gelmedin. Tahtadaki adının üstüne bir çizgi çekildi; çizgiyi çekenin eli biraz titredi, o kadar.",
  duyuru: "{yer}: bu ay {ad}. Kayıtlar açık, {tl}. Kaybeden mızıkçılık etmez; yazıyor.",
  gazete: "{ad} {sen}'in. Kupa eve gitmeden üç kahveye uğradı.",
};

// ---- a road along the sea ------------------------------------------------------------------------------------------------------------------------------------------------------
export const YARISCI: { ad: string; zor: number; bahis: number; soz: string; oldu: string; olmadi: string }[] = [
  { ad: "Çırak Mert", zor: 0, bahis: 50, soz: "Ustasının arabası. Ustasının haberi yok; ustası da burada, sakallı bir şapkayla.", oldu: "Mert anahtarı ustasına verdi. Ustası zaten elini uzatmıştı.", olmadi: "Mert camdan el salladı. Usta da salladı; başka bir şeye." },
  { ad: "Baso Hakan", zor: 1, bahis: 100, soz: "Bagajında bir orkestra var. Motorun sesi duyulmuyor; motoru var mı, belli değil.", oldu: "Müziği kıstı. İlk defa. Herkes birbirinin sesini duydu, yadırgadı.", olmadi: "Önünden geçerken bütün mahalle seninle birlikte titredi." },
  { ad: "Prenses", zor: 2, bahis: 150, soz: "Beyaz araba, pembe eldiven. \"Ben kazanınca ağlayan oluyor,\" dedi. \"Mendil var.\"", oldu: "Mendili kendine ayırdı. Sonra güldü: \"Rövanş.\"", olmadi: "Mendil uzattı. Üstünde plakası işlenmiş." },
  { ad: "Kaptan Köşkü", zor: 3, bahis: 200, soz: "Eski bir minibüs şoförü. \"Kırk yolcuyla gittim bu yolu,\" dedi. \"Boş araba nedir ki.\"", oldu: "\"Boş gidince insan yolu unutuyor,\" dedi. Boş gittiğini ilk defa söyledi.", olmadi: "Finişte durdu, kapıyı açtı: \"Son durak.\"" },
  { ad: "Gölge", zor: 4, bahis: 300, soz: "Farları kapalı geldi. Kaskı var, arabada. Kimse yüzünü görmedi; adını da kendisi koymuş.", oldu: "Kaskını çıkardı. Muhtarın yeğeniymiş. \"Dayıma söyleme,\" dedi. Bütün sahil söz verdi.", olmadi: "Farlarını bir kere yaktı, söndürdü. Geçmiş olsun demekmiş." },
];
export const YOL = {
  label: "Sahil yolunda yarış", not: "Kemerler takılı, bahis termosun altında. Yolu bir uçtan bir uca, bir kere. Komşu uyanırsa kimse yarışmıyordu.",
  yok: "Bu yol bu gece kapandı: ucunda mavi ışık var.", son: "Beş araba, beş gece. Termosun sahibi termosu sana verdi. İçinde çay; hâlâ sıcak.",
  polis: "Finişte alkış yok, ışık var: mavi. Herkes aynı anda \"ben öylesine geldim\" dedi, sen hâlâ hareket hâlindeydin.",
  vurdun: "Araba kendini yan sokakta topladı. Bir çamurluk eksik, bir yaş fazla.",
  sarhos: "Anahtarı elinden aldılar. Prenses cebine koydu: \"Yarın alırsın. Yarın diye bir şey olsun.\"",
  uyku: "Üç kişi yüzüne el salladı; üçüncüde gördün. \"Sen bu gece yan koltuktasın,\" dediler.",
};
/** Now and then, in here or beside the hoop: somebody says something. */
export const LAF: Sahne[] = [
  S("tezgah", "jeton", "Yan masadaki iki kişi göz kırptı: \"Şu çocuk her şeyini masaya koyuyor. Bir el yeniver, yarısı senin.\" Çocuk dedikleri yirmi iki yaşında, elleri titriyor.",
    ["Çocuğun koluna gir, çıkar", null, "Merdivende oturdunuz. \"Bu ay kiraydı,\" dedi. Kirası cebinde kaldı. Senin bir akşamın gitti; iyi gitti.", "y5 i3 m2"],
    ["Şeref'e söyle", ["karizma", 4], "Şeref jetonu masaya vurdu. İki kişi ıstakalarını bırakıp çıktı; ıstakalar salonunmuş, geri aldırdı.", "i3 y3 m1", "Şeref omuz silkti. İki kişi seni duydu. Çocuk yine de kalktı; bir şey sezmişti.", "y2 r-1"],
    ["\"Yarısı değil, üçte ikisi\"", ["maske", 5], "Yendin. Çocuk ceplerini ters çevirdi: içinden bir otobüs bileti çıktı. Payını aldın. Bilet yerde kaldı.", "p120 y-9 m-3", "Seni de tezgâha oturttular. Çocukla aynı merdivende oturdunuz.", "p-60 m-4"]),
  S("cocuk", "jeton", "Dokuz on yaşlarında bir kız makinenin başında. Jetonu bitmiş, kolu bırakmıyor; ekran kendi kendine oynuyor, o da oynatıyormuş gibi yapıyor.",
    ["Bir jeton at, ona bırak", null, "Oynadı, dördüncü oldu, üç harf yazdı: \"SEN\". Sana baktı: \"Adını bilmiyorum ki.\"", "m4 y3 p-1"],
    ["Nasıl oynandığını göster", null, "Sen gösterdin, o dinledi, sonra senden iyi oynadı. Annesi çağırınca koşarak gitti; kol hâlâ sallanıyordu.", "m3 y1 s1"]),
  S("rovans", "jeton", "Geçen gün yendiğin biri kapıda bekliyor. Kolunun altında bir kutu; kutudan yeni bir ıstaka çıktı. Bir haftadır çalışıyormuş, gözlerinden belli.",
    ["\"Otur, çay benden\"", null, "Oynamadınız. Istakayı sana gösterdi, uzun uzun. Güzel ıstakaydı.", "m3 i2 p-3"],
    ["\"Rövanş benden\"", ["zihin", 5], "Yine yendin; bu sefer zor. Elini sıktı. \"Bir hafta daha,\" dedi.", "m3 i1", "Yendi. Salonu bir turladı. O turu hak etmişti.", "m1 i1 y1"]),
  S("faul", "pota", "Top yola kaçtı. Bir araba durdu, şoför indi, topu aldı. Bir an baktı. Kravatlı.",
    ["\"Abi at\"", null, "Atmadı. Ceketini kaputa koydu, üç adım aldı, bastı. Kravat omzunda. \"Yirmi yıl,\" dedi. Bindi gitti.", "m5 s1"],
    ["Koş, özür dile", null, "\"Ne özrü,\" dedi. \"Bana da pas ver.\" Beş dakika verdin.", "m4 i1"]),
  S("bozuk", "pota", "Çember çatlamış. Belediyeye üç dilekçe gitmiş; üçü de \"değerlendirmede\".",
    ["Hasan Abi'den demir iste, kendin yap", ["beden", 4], "Hasan Abi demiri kesti, sen tuttun. Çember yerinde. Üstünde iki isim: seninki okunuyor.", "i5 m3 e-10 p-15", "Çember yerinde ama hafif sola. Artık herkes hafif sola atıyor. Alıştılar.", "i3 m2 e-10 p-15"],
    ["Dördüncü dilekçeyi yaz", ["zihin", 4], "Bir hafta sonra bir kamyon geldi. Üç yeni pota. İkisi yanlış adrese.", "i4 n1", "\"Değerlendirmede.\" En azından aynı dosyada.", "m-1"],
    ["Bırak, eğri de olur", null, "Eğri de oldu. Bir çocuk \"böyle daha zor\" dedi, sevinerek.", "m0"]),
];
