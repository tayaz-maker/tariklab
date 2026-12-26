// What the street makes of somebody who goes about things in a certain way: a word for the way itself, after a while a word for whoever it is.
// What is said in the yard of the mosque on a Friday. And what one has on one, has in the wall at home, and has in the boot.
// How it goes is in sim/crime/ad.ts; the small letters behind a way are those of world/crime/nizam.ts. It comes after the first screen (core/late.ts).
import type { Tale } from "./nizam.ts";

export type Tarz = "sessiz" | "sert" | "kanli";
/** Three ways of going about it, in the order they are counted in (Law.tarz). */
export const TARZ: Record<Tarz, { ad: string; polis: string; sokak: string; dendi: string }> = {
  sessiz: {
    ad: "Sessiz", polis: "Karakolda adının yanında bir soru işareti var: dosyan çabuk soğur, seni geç bulurlar.", sokak: "Kimse bir şey görmemiş, herkes biliyor. Rica edince yumuşarlar; haraçta kimse çekinmez.",
    dendi: "Karakolda dosyana bakan memur \"bu kim?\" demiş. İyi soruymuş, altını çizmişler.",
  },
  sert: {
    ad: "Sert", polis: "Karakolda adının yanında bir ünlem var.", sokak: "Esnaf uzatmadan verir, korkutulan tanık susar. Rica ettiğinde kimse inanmaz.",
    dendi: "Çarşıda iki esnaf senden söz ederken sesini alçaltmış. Biri zaten kısık sesliymiş; hiç duyulmamış.",
  },
  kanli: {
    ad: "Kanlı", polis: "Karakolda adının altı iki kere çizili: kalabalık gelirler, dosyan geç soğur, ceza ağır kesilir.", sokak: "Kavgada çoğu geri adım atar. Kapını çalan azalır; yeni tanıştığın bir adım geride durur.",
    dendi: "Sokakta biri seni görünce karşıya geçti. Karşıda yol çalışması vardı; yine de geçti.",
  },
};

/** What somebody ends up being called, by what they are best known for, and what is said when it gets about. */
export const SOKAK_ADI: Record<string, { ad: [string, string, string]; niye: string }> = {
  sessiz: { ad: ["Terlik", "Perde", "Fısıltı"], niye: "Merdivenden çıktığını kimse duymuyormuş. İndiğini de." },
  sert: { ad: ["Mengene", "Balyoz", "Kapı Kolu"], niye: "Elini sıkan bir daha sıkmıyormuş." },
  kanli: { ad: ["Kırmızı Kart", "Dikiş", "Sargı"], niye: "Geçtiğin sokakta pencereler sırayla kapanıyormuş." },
  kurye: { ad: ["Koli", "Zil", "Üçüncü Kat"], niye: "Kapıyı çalmadan açıyorlarmış; ayak sesinden tanıyorlarmış." },
  balik: { ad: ["Kova", "Rastgele", "Misina"], niye: "Rıhtımda senin bir yerin varmış. Sen yokken de kimse oturmuyormuş." },
  esnaf: { ad: ["Siftah", "Kepenk", "Para Üstü"], niye: "Kepengi hep aynı dakikada kaldırıyormuşsun; saatini sana göre kuran varmış." },
  elden: { ad: ["Son Fiyat", "Kelepir", "Ne Lazım"], niye: "Sen misafirliğe gelince eşyasını toplayan varmış; beğenir alırsın diye." },
  usta: { ad: ["Tornavida", "İdare Eder", "Vida"], niye: "Bozulanı sana gösteriyorlarmış. Bozulmayanı da, ne olur ne olmaz." },
  kitap: { ad: ["Dipnot", "Önsöz", "Cetvel"], niye: "Kahvede laf arasında kaynak gösteriyormuşsun." },
  oyun: { ad: ["Şeşbeş", "Istaka", "Yek"], niye: "Masada iskemlen ayrıymış; başkası oturunca zar küsüyormuş." },
  spor: { ad: ["Uzatma", "Deplasman", "Taç"], niye: "Halı sahada forman varmış. Numarası on bir değil, on bir buçuk." },
  yol: { ad: ["Rölanti", "Debriyaj", "Geri Vites"], niye: "Arabanı sesinden tanıyorlarmış. Park edişinden de." },
  mesai: { ad: ["Mühür", "Öğle Arası", "Nüsha"], niye: "Her sabah aynı saatte geçiyormuşsun; Kadir ekmeği ona göre çıkarıyormuş." },
  komsu: { ad: ["Yetiş", "Merdiven", "Bir Dakika"], niye: "Kimin başı sıkışsa senin zilini çalıyormuş. Zil bir kere değişmiş, yenisi de eskimiş." },
  veresiye: { ad: ["Haftaya", "Ay Başı", "Yaz Deftere"], niye: "Bakkalın defterinde sana ayrı bir sayfa açılmış. Sayfa dolmuş." },
  hic: { ad: ["Şey", "Hani Şu", "Adı Neydi"], niye: "Kimse çıkaramamış. Üç kişi \"hani şu\" demiş, dördüncüsü başını sallamış: \"Tamam, o.\"" },
};
/** The afternoon one hears of it. */
export const ADSOZ: Tale = {
  id: "lakap", text: "Çay ocağında iki masa ötede senden konuşuyorlar. Adını söylemediler, \"{s}\" dediler. Dönüp baktın; demek senmişsin. {niye}",
  ways: [
    ["Çayını iç, duymamış ol", null, "Duymamış oldun. Akşama bakkal da duymamış oldu: \"Buyur {s}.\"", "m1 !ad"],
    ["\"{s} benim\" de, selam ver", null, "Masa ayağa kalktı, biri sandalyesini de kaldırdı. Elini sıktılar. Artık iki adın var; biri kimlikte.", "m4 t3 i1 !ad"],
    ["\"Benim bir adım var\"", ["karizma", 6], "\"Haklısın,\" dediler, adını söylediler. Kendileri de şaşırdı: yakışıyormuş.", "i2 !adyok", "\"Haklısın {s},\" dediler.", "m-2 t1 !adkizdi"],
  ],
};
/** How whoever knows it says hello. */
export const AD_SELAM = ["{s}! Gel, otur.", "Ooo {s}, nereye böyle?", "Bak, {s} geçiyor. Selam.", "{s}, bir şey soracaktım; unuttum. Selam."];
/** What the station writes on a deed nobody had a face for. */
export const AD_ARAMA = "“{s}” diye birini arıyorlar";

/** Who can stand between two people: the first of them who is about, and on neither side. */
export const ARACI = ["halil", "nuri", "necdet", "ismet"];
export const ARA = {
  sor: "\"Araya girer misin?\"",
  husum: "\"{ad} ile mi?\" {t} bastonunu öbür eline aldı. \"Babasını da ben barıştırmıştım, dedesiyle. Cuma çıkışı, cami avlusunda. Erken gel, ayakkabılar karışıyor.\"",
  rakip: "\"{re} ben söylerim,\" dedi {t}. \"Onun da annesi bizim sokaktandı. Cuma çıkışı, avluda. İkiniz de yalnız; kalabalık zaten orada.\"",
  hayir: "\"Geçen sefer araya girmiştim,\" dedi {t}. \"Arada kaldım. Bir daha girmem.\"",
  hatir: "\"Bugün cuma,\" diye yazmış {t}, sonra bir mesaj daha: \"Bilmiyorsan diye.\" Çıkışta avludaymış. Namaza girmesen de olur, bekleyen çok.",
  bekledi: "{t} cuma çıkışı avluda bir saat beklemiş. Ayakkabılar bitmiş, cemaat bitmiş, o beklemiş.",
  bozdu: "Cuma çıkışı yüz kişinin önünde verdiğin söz bozulmuş. Yüz kişi var, her biri ayrı anlatıyor.",
};
export const CUMA: Record<"husum" | "rakip", Tale> = {
  husum: {
    id: "husum", text: "Avlu boşalıyor, herkes ayakkabısını arıyor. {t} ikinizin arasında; bir eli senin omzunda, bir eli {adin}. \"Burada yüz kişi var,\" dedi. \"Yüzü de duyacak.\"",
    ways: [
      ["Elini uzat, sözünü ver", null, "Sıktınız. Yüz kişi birden \"maşallah\" dedi; biri yanlış zamanda hapşırdı, ona da \"çok yaşa\" dediler.", "i4 m4 r-1 !cumasoz"],
      ["\"Önce o söylesin\"", ["karizma", 5], "{ad} söyledi. Kısa söyledi ama söyledi. Elini ondan sonra uzattın.", "i5 r3 m3 !cumasoz", "Kimse önce söylemedi. {t} ikinizin adına konuştu, kendi kendine söz verdi, kendi elini sıktı. Saydılar.", "i1 !cumasoz"],
      ["Ellerini cebinden çıkarma", null, "Avlu sustu. {t} elini omzundan çekti; omzun hafifledi, gerisi ağırlaştı.", "i-6 r3 m-3 !cumayok"],
    ],
  },
  rakip: {
    id: "rakip", text: "{r} tek başına gelmiş; ceketinin düğmesi ilikli, ayakkabısı elinde. {t} ortada: \"İkinizin de mezarı bu mahallede olacak,\" dedi. \"Yan yana. Şimdiden alışın.\"",
    ways: [
      ["Elini uzat, sözünü ver", null, "Sıktınız. {r} ayakkabısını yere koydu, giydi, bağcığını sana bakmadan bağladı. Bu da bir güven.", "i4 m3 !cumasoz"],
      ["\"Köşelerin adını koyalım\"", ["zihin", 5], "{t} bastonunun ucuyla toprağa mahalleyi çizdi. Yağmur yağana kadar orada durdu; söz yağmurdan sonra da.", "i4 r3 n2 !cumasoz", "Çizerken bir köşe unutuldu. Unutulan köşede kimse durmuyordu zaten.", "i2 !cumasoz"],
      ["Ellerini cebinden çıkarma", null, "{r} başını salladı: \"Ben geldim,\" dedi avluya. Avlu bunu duydu.", "i-6 r2 m-2 !cumayok"],
    ],
  },
};

/** What is on one, and what is not. */
export const UST = {
  title: "Üstün, dolabın arkası, bagaj",
  not: "Üstünde iki alet taşınır: biri belinde, biri kolunda. Üçüncüsü yürürken ses çıkarır.",
  dolu: "Üstünde iki alet var; üçüncüsü yürürken ses çıkarır. Birini eve ya da bagaja bırak.",
  ev: "Dolabın arkasında bir tahta oynuyor. Arkasında komşunun duvarı, önünde seninkiler.",
  bagaj: "Bagajın halısının altı. Yedek lastik de orada; o da bir şey görmedi.",
  kondu: "{n} yerinde. Dolabı ittin; dolap biraz öksürdü.",
  kondubagaj: "{n} halının altında. Bagaj ikinci seferde kapandı.",
  alindi: "{n} üstünde. Ceketin bunu belli etmiyor; yürüyüşün ediyor.",
  gece: "Gece uyuyamayıp {n} dolabın arkasına koydun. Üstünde fazlaydı.",
  bagajda: "Bagajı açtırdılar, halıyı kaldırdılar. {n} dosyaya girdi.",
  evde: "Dolabı da çekmişler: {n} dosyaya girdi. Dolabı yerine koymamışlar.",
  cantavar: "Bagajı açtırdılar: yedek lastik, reflektör, ilk yardım çantası. \"Bunlar herkeste yok,\" dedi memur, biraz da duygulandı.",
  sargi: "Yarayı temizledin, bastırdın, sardın. Sargı eğri oldu ama işini biliyor.",
  sargidolu: "Çantaya baktın: sarılacak bir şeyin yok. Yine de bir yara bandı aldın.",
  adam: "Yarasını kaldırımda sardın. Hastanede \"kim sardı?\" demişler, beğenmişler.",
};
/** Somebody who knows one looks a second time at a coat with a vest under it. */
export const YELEK_LAF = ["Kilo mu aldın {p}? Yakışmış ama ceket üzülüyor.", "Dik duruyorsun bugün {p}. Belin mi tuttu?"];
