// What happens in the street by itself. Nobody has called one; one comes round a corner and there it is: a scream and somebody who runs, a child beside the
// spring that is trying not to cry, a motorcycle on its side, two cars nose to nose, a man with twenty balloons. One looks, one takes a hand in it, or one
// walks past; the quarter has seen which. Where a life hangs on it, what is said is what is true: a helmet stays on, whoever cannot smile with both sides
// has no time to lose, nobody strikes a light where it smells of gas, no prosecutor has ever asked for a bracelet. The small letters are those of
// world/crime/nizam.ts. It comes after the first screen (core/late.ts).
import type { Sahne } from "../play/oyun.ts";
import type { Way } from "../crime/nizam.ts";

/** Whoever stands about in it: whose face, how many cells from the middle, which way they look, and how. */
export type Kisi = { f: string; x: number; y: number; d?: 1 | -1; p?: "yer" | "otur" | "konus" | "tel" | "tut" };
export type Olay = {
  id: string; ad: string;
  /** Somebody's life may hang on it. */
  agir?: true;
  /** What is seen of it from a few steps away. */
  gor: string;
  /** Whose it is: a neighbour, and what this one is to them. */
  kimin?: [string, string];
  /** Between which hours, in which months, on which days (0 is a Monday), only in the dry; how often beside the others; how long it goes on without one. */
  saat: [number, number]; ay?: number[]; gun?: number[]; kuru?: true; sik: number; dk: number;
  yer: [number, number][];
  sahne: Kisi[];
  /** What lies or stands there besides (render/olay.ts). */
  esya?: string[];
  adim: Sahne[];
  /** What it leaves with whoever has walked past it; and what became of it without one. */
  gec: string; kendi: string;
  /** Some days later: who is at the door, what they say, what they have brought. */
  sonra?: [string, string, string];
};
const S = (id: string, t: string, ...ways: Way[]): Sahne => ({ id, t, ways });
/** Whose face stands beside the question, where nobody has said a name: what they are. */
export const KONUSAN: Record<string, string> = { lokma: "Masadaki adam", gaz: "Karanlıktaki komşu", duman: "Aşağıdakiler", cocuk: "Defne", savci: "Nezihe Hanım", adim: "Genç kadın", ayna: "Haklı olan", kaput: "Direksiyondaki", marti: "Şemsiyeli kadın", zabita: "Simitçi", boru: "Leğenli kadın", konvoy: "Damat", balonlar: "Balonlu genç" };
const hm = (h: number, m = 0): number => h * 60 + m;

export const OLAYLAR: Olay[] = [
  // ---- where a life may hang on it --------------------------------------------------------------------------------------------------------------------------------
  {
    id: "inme", ad: "Eğik kahve", agir: true, kimin: ["nuri", "masa arkadaşı Tahsin Bey"], saat: [hm(9), hm(19)], sik: 5, dk: 50,
    gor: "Bankta yaşlı bir adam oturuyor. Kahvesi eğik duruyor. Yüzü de.",
    yer: [[29.5, 19.6], [33.5, 22.6], [94.5, 18.6], [60.5, 22.6]],
    sahne: [{ f: "tahsin", x: 0, y: 0, d: 1, p: "otur" }, { f: "esi", x: 0.95, y: 0.25, d: -1, p: "konus" }],
    adim: [S("inme", "\"İyiyim,\" diyor, ama kelime ağzında dağılıyor. Ağzının bir köşesi aşağıda, bir eli dizinden kaymış. Yanındaki kadın: \"Şekeri düşmüştür, bir lokum verelim.\"",
      ["Gülümset, iki kolunu kaldırt, konuştur; hemen 112", null, "Yarım gülümsedi, bir kolu kalkmadı, adı \"Tah\" diye başladı, bitmedi. Üçü de inme. Saate baktın, ambulanstakine söyledin. \"Saati söyleyen az çıkıyor,\" dedi. İlacı saate göre veriyorlarmış; vermişler.", "y8 i6 m3 !ambulans !bildi !kurtuldu"],
      ["Lokumu ver, toparlasın", null, "Lokum yutulmadı; öksürdü, üçünüz de korktunuz. Yoldan geçen biri 112'yi aradı. \"İnme geçirene bir şey yedirilmez, yutamaz,\" dedi ambulanstaki. Kızmadı. Not etti.", "y1 m-4 !ambulans !ogren"],
      ["Uzansın, birazdan geçer", null, "Uzandı. Geçmedi. Kırk dakika sonra bir komşu aradı. \"Her dakika,\" dedi ambulanstaki, cümleyi bitirmedi. Bitirmesine gerek yoktu.", "y-3 m-6 !ambulans !ogren"])],
    gec: "y-5 m-4", kendi: "Meydanda bankta fenalaşan bir adamı ambulans almış. \"Biraz daha erken aransaymış,\" diyorlar.",
    sonra: ["Tahsin Bey", "Kapıda Tahsin Bey, bir elinde baston, öbüründe bir kutu baklava. \"Adımı sonuna kadar söyleyebiliyorum,\" dedi. Söyledi: \"Tah-sin.\" İki kere.", "m8 i2 h-20"],
  },
  {
    id: "kalp", ad: "Halkanın ortası", agir: true, kimin: ["songul", "dayısı Şevket Bey"], saat: [hm(8), hm(21)], sik: 2, dk: 14,
    gor: "Durakta biri yığıldı. Etrafında bir halka var; halkadaki herkes bir başkasının başlamasını bekliyor.",
    yer: [[31.5, 10.8], [70.5, 10.8], [103.5, 10.8]],
    sahne: [{ f: "sevket", x: 0, y: 0, p: "yer" }, { f: "h1", x: -1.5, y: 0.1, d: 1 }, { f: "h2", x: 1.6, y: 0.15, d: -1, p: "tel" }, { f: "h3", x: 0.5, y: -0.75, d: -1 }],
    adim: [S("kalp", "Elli yaşlarında bir adam. Omzuna dokundun, seslendin: cevap yok. Göğsü kalkmıyor. Halkadan biri: \"İlk yardım bilen var mı?\" Kimse ses çıkarmadı. Sen de filmden biliyorsun, o kadar.",
      ["Birini göster: \"Sen, 112!\" Göğsünün ortasına bas", ["irade", 4], "Bastın. Sert, hızlı, durmadan; telefondaki ses seninle saydı. Dokuzuncu dakikada ambulans, onuncuda bir çizgi, sonra bir tepe. \"Geldi,\" dediler. Kollarının titremesi akşama kadar geçmedi.", "y10 i9 m4 e-22 !ambulans !bildi !kurtuldu", "Bastın, ambulans devraldı, yirmi dakika daha uğraştılar. Sonra biri saatine baktı. Sağlıkçı elini omzuna koydu: \"Sen başladın diye bir şansı oldu.\" Doğruydu. Yetmedi.", "y8 i6 m-9 e-22 !ambulans !bildi !yas"],
      ["Nabzını ara", null, "Bileğinde aradın, boynunda aradın; bulduğun kendi nabzındı. Bir hemşire halkayı yardı, diz çöktü, başladı. \"Nefes almıyorsa aramayın,\" dedi basarken, \"basın.\" Birlikte bastınız. Adam yaşıyor.", "y3 i1 m-2 e-10 !ambulans !ogren"],
      ["Suratına su çarp", null, "Su boşa gitti, bir dakika da. Bir hemşire halkayı yardı, seni eliyle kenara aldı, başladı. Adam yaşıyor; ucu ucuna. Bardak hâlâ elindeydi.", "y-1 m-5 !ambulans !ogren"])],
    gec: "y-7 m-6", kendi: "Durakta yığılan bir adama bir hemşire yarım saat kalp masajı yapmış. Halkadakiler anlatıyor; kimse elini uzattığını anlatmıyor.",
    sonra: ["Şevket Bey'in kızı", "Kapıda genç bir kadın. Bir şey demedi, sarıldı. Sonra dedi: \"Babam pazar günü mangal yakıyor. Sensiz yakmam diyor. Doktor mangalı yasakladı, dumanına bakacakmış.\"", "m12 i3"],
  },
  {
    id: "kurye", ad: "Devrilen motor", agir: true, kimin: ["baris", "aynı şirketten Yunus"], saat: [hm(11), hm(23)], sik: 6, dk: 40,
    gor: "Bir fren, bir çatırtı. Motor yan yatmış, kurye yerde oturuyor. Pizza kutusu ayakta kalmış, tek başına.",
    yer: [[40.5, 11.6], [64.5, 11.6], [89.5, 11.6], [105.5, 11.6]],
    sahne: [{ f: "yunus", x: 0, y: 0, d: 1, p: "otur" }, { f: "h1", x: 1.7, y: -0.3, d: -1, p: "konus" }], esya: ["motor", "kutu"],
    adim: [S("kurye", "Boynunu tutuyor, bileği ters duruyor. \"Bir şeyim yok abi, siparişim soğuyor,\" diyor. Biri kaskını çıkarmaya uzandı.",
      ["\"Kaska dokunma!\" Yolu kapat, 112'yi ara", null, "Montunu yola serdin, arabalar kenardan aktı. \"Kaskımı çıkarayım mı?\" dedi. \"Hayır,\" dedin, \"onu onlar çıkarsın.\" Ambulanstaki kaska baktı, sana baktı: \"Boynunda çatlak var. İyi ki.\"", "y7 i6 m3 !ambulans !bildi !kurtuldu"],
      ["Kaskını çıkar, nefes alsın", null, "Kask çıktı, yüzü bembeyaz oldu, boynunu iki eliyle tuttu. \"Kazadan sonra kask çıkarılmaz,\" dedi ambulanstaki. \"Boyun kırıksa son çıkarışınız olur.\" Kırık değilmiş. Bu sefer.", "y1 m-5 i-1 !ambulans !ogren"],
      ["Ayağa kaldır, motoru kenara çek", null, "Kalktı, iki adım attı, oturdu. Bu sefer kendi isteğiyle değil. \"Yaralıyı kımıldatmayın,\" dedi telefondaki ses; telefonu geç açmıştınız.", "m-3 y1 !ambulans !ogren"],
      ["112'yi ara, siparişi sen götür", ["sokak", 3], "\"Kırk iki numara abi, soğumasın.\" Önce 112, sonra kırk iki. Kapıdaki adam saatine baktı. \"Motor devrildi,\" dedin. Adam bir zarf hazırladı, zile bastığın kadar beklettiği için özür diledi. Zarf Yunus'un.", "y6 i4 m5 e-6 !ambulans !kurtuldu", "Kırk iki yerine yirmi dörde gittin. Pizza yanlış kapıda, doğru çocuğun doğum gününe denk geldi. Yunus hastanede güldü; gülünce bileği ağrıdı.", "y4 i2 m5 e-6 !ambulans"])],
    gec: "y-4 m-3", kendi: "Caddede bir kurye düşmüş, ambulans almış. Pizza kutusu hâlâ kaldırımda; martılar sırada.",
    sonra: ["Kurye Yunus", "Kapıda Yunus, boynunda boyunluk, elinde bir pizza. \"Parası ödendi,\" dedi, \"boynumla.\" Kutunun üstüne \"KASK\" yazmış.", "m7 h-35 i1"],
  },
  {
    id: "lokma", ad: "Devrilen sandalye", agir: true, saat: [hm(12), hm(21)], sik: 4, dk: 6,
    gor: "Lokantanın önündeki masada bir sandalye devrildi. Adam ayakta, iki eli boğazında. Sesi yok.",
    yer: [[34.5, 10.8], [59.5, 10.8]],
    sahne: [{ f: "bogulan", x: 0, y: 0, d: 1 }, { f: "h1", x: -1.2, y: 0.2, d: 1, p: "konus" }, { f: "asci", x: 1.7, y: -0.1, d: -1 }], esya: ["sandalye"],
    adim: [S("lokma", "Yüzü kızardı, sonra morarmaya başladı. Karısı: \"Su! Su verin!\" Garson suyu getirdi bile.",
      ["Öksüremiyorsa: sırtına beş, olmazsa karnına beş", ["beden", 3], "Öne eğdin, kürek kemiklerinin arasına beş kere vurdun; olmadı. Arkasına geçtin, göbeğinin üstünden içe ve yukarı: üçüncüde bir zeytin çıktı, masayı geçti, kediye gitti. Adam ağladı. Sonra bütün lokantanın hesabını ödedi.", "y8 i7 m7 e-6 h-15 !bildi !kurtuldu", "Beş sırtına, beş karnına, bir daha beş. Aşçı geldi, sıra onda; altıncıda çıktı. İkiniz de yere oturdunuz. Zeytinin çekirdeği varmış; menüde \"çekirdeksiz\" yazıyor.", "y7 i5 m4 e-10 !bildi !kurtuldu"],
      ["Suyu ver", null, "Su girmedi, geri geldi. Aşçı seni eliyle kenara aldı, adamı eğdi, vurdu, bir daha vurdu. Çıktı. \"Tıkanana su verilmez,\" dedi soluk soluğa, \"yolu yok ki gitsin.\"", "m-4 y1 !ogren"],
      ["Ağzını aç, parmağınla ara", null, "Parmağın buldu, bir parmak daha aşağı itti. Aşçı yetişti, eğdi, vurdu. \"Görmediğini arama,\" dedi, sonra sana bir çay koydu. Elin titriyordu; onunki de.", "m-6 y0 !ogren"])],
    gec: "y-5 m-4", kendi: "Lokantada boğazına zeytin kaçan bir adamı aşçı kurtarmış. Zeytini kedi almış.",
  },
  {
    id: "gaz", ad: "Merdivendeki koku", agir: true, saat: [hm(17), hm(23)], ay: [11, 12, 1, 2, 3], sik: 5, dk: 30,
    gor: "Bir apartmanın kapısı açık; merdivenden çürük yumurta gibi bir koku geliyor. Yukarıdan bir ses: \"Işık yanmıyor, çakmağı olan var mı?\"",
    yer: [[80.5, 10.7], [113.5, 10.7], [21.5, 10.7]],
    sahne: [{ f: "karanlik", x: -0.4, y: -0.35, d: 1, p: "konus" }, { f: "h2", x: 1.4, y: 0.1, d: -1 }],
    adim: [S("gaz", "Koku merdivenle birlikte iniyor. Adam cebini yokluyor: \"Dur, bende varmış.\"",
      ["\"ÇAKMA!\" Pencereleri aç, herkesi indir, dışarıdan 187", null, "Sesin üç kat çıktı. Düğmeye dokunmadınız, zile basmadınız; kapılara elle vurup herkesi indirdiniz. 187 dokuz dakikada geldi, vanayı kapattı. Adam çakmağını sana hediye etti: \"Bende durmasın.\"", "y8 i8 m4 !itfaiye !bildi !kurtuldu"],
      ["Işığı yakıp bakalım", null, "Parmağın düğmeye değmeden biri bileğini tuttu: üst kattaki hanım. \"Kıvılcım,\" dedi. Bir kelime. Dışarı çıktınız. Saç diplerin o kelimeyi hâlâ biliyor.", "m-7 y0 !kork !ogren"],
      ["Zillere bas, haber ver", null, "Tam basacaktın, yukarıdan biri bağırdı: \"Zil de kıvılcım çakar!\" Kapılara elle vurdunuz. Biri uyanmadı, omuz attın; uyandı, kapıya ağladı. Kapı gitti, o burada.", "y5 i3 m1 e-6 !itfaiye !ogren"])],
    gec: "y-5 m-4", kendi: "Bir apartmanda gaz kaçağı varmış; üst kattaki hanım herkesi terliklerle indirmiş.",
    sonra: ["Apartmanın yöneticisi", "Yönetici geldi, elinde bir karar defteri. \"Oy birliğiyle,\" dedi, okudu: \"Adına merdivene bir ampul takılmıştır.\" Kıvılcım çıkarmayanındanmış.", "m7 i3"],
  },
  {
    id: "duman", ad: "Üçüncü kat", agir: true, saat: [hm(10), hm(23)], sik: 3, dk: 20,
    gor: "Üçüncü kattan duman çıkıyor. Kara değil, gri; kararsız. Aşağıda altı kişi, altısının da telefonu havada. Beşi çekiyor.",
    yer: [[107.5, 10.8], [58.5, 10.8]],
    sahne: [{ f: "h1", x: -1.3, y: 0.2, d: 1, p: "tel" }, { f: "h2", x: 1.2, y: 0.3, d: -1, p: "tel" }, { f: "h3", x: 0.2, y: 0.6, d: 1, p: "tel" }], esya: ["duman"],
    adim: [S("duman", "Bir kadın: \"Üçte Nafiz Amca var, kulağı ağır işitir.\" Altıncı kişi hâlâ meşgul; sonra anladın, o da çekiyor.",
      ["{110}'u ara; katı, kapıyı, içeride biri olduğunu söyle", null, "\"Üçüncü kat, sağ daire, içeride yaşlı biri var.\" Dört cümle, dördü de lazımmış. Kapılara vurup herkesi merdivenden indirdiniz, asansöre kimse binmedi. İtfaiye altı dakikada geldi; Nafiz Amca pijamasıyla, kucağında radyosuyla indi.", "y7 i7 m4 e-8 !itfaiye !bildi !kurtuldu"],
      ["Merdivenden çık, kapıyı elinin tersiyle yokla", ["irade", 5], "Kapı soğuktu; açtın. Eğilerek girdin, yüzünde ıslak atkı. Nafiz Amca televizyonun karşısında: \"Sis mi bastı?\" Koluna girdin. Perde yanıyordu; kapıyı arkandan çektin. İtfaiyeci \"kapıyı kapatan kim?\" dedi. \"İyi etmiş.\"", "y9 i9 m5 e-16 s-3 !itfaiye !kurtuldu", "Kapı sıcaktı. Açmadın; açsan alev çıkardı. Kapının önüne oturup bağırdın: \"Balkona çık amca!\" Çıktı. İtfaiye merdiveni oradan aldı. Bazen kahramanlık bir kapıyı açmamak.", "y8 i6 m3 e-14 s-2 !itfaiye !bildi !kurtuldu"],
      ["Asansöre bin, üçe bas", null, "İkiyle üç arasında durdu, ışık söndü. Yangında asansöre binilmez; o cümle asansörün içinde yazıyordu, karşında, on bir dakika. İtfaiye önce seni çıkardı. \"İki iş çıkardın bize,\" dedi, gülmeden.", "m-6 i-3 s-2 !itfaiye !ogren"])],
    gec: "y-5 m-4", kendi: "Üçüncü katta perde yanmış, itfaiye söndürmüş. Videosu beş ayrı açıdan var.",
    sonra: ["Nafiz Amca", "Nafiz Amca kapıda, kucağında radyo. \"Bunu tamir eden var mı?\" dedi. Tamir ettin. \"Parası?\" dedi. \"Kapıyı çalınca aç,\" dedin. Güldü; duymuş.", "m8 i2 y1"],
  },
  // ---- where somebody is in trouble ----------------------------------------------------------------------------------------------------------------------------------
  {
    id: "kapkac", ad: "\"Çantam!\"", kimin: ["muzeyyen", "eltisi Nebahat Hanım"], saat: [hm(9), hm(22)], sik: 8, dk: 25,
    gor: "Bir çığlık: \"Çantam!\" Kapüşonlu biri koşuyor, kolunda ona hiç yakışmayan bir çanta. Koş!",
    yer: [[37.5, 11.4], [52.5, 11.4], [72.5, 11.4], [98.5, 11.4], [22.5, 11.4]],
    sahne: [{ f: "nebahat", x: 0, y: 0, d: 1, p: "konus" }],
    adim: [
      S("yakaladin", "Duvara yaslandı, nefesi bitmiş. On dokuz yaşında ya var ya yok, ayakkabısının tabanı açık. Çanta hâlâ kolunda; o da farkında, yakışmıyor.",
        ["Çantayı al, bırak gitsin", null, "Uzattı. \"Abi,\" dedi, gerisini bulamadı. Gitti; bu sefer yavaş. Nebahat Hanım çantayı açtı, saydı, içinden bir şeker çıkardı, sana verdi. Eksik olan tek şey oydu.", "y6 i5 m6 !canta"],
        ["Kolunu bırakma, {155}'i ara", null, "Ekip yedi dakikada geldi. Yedi dakika uzun; iki cümle konuştunuz. Nebahat Hanım ifade verdi, çocuğa baktı, \"üşümüş bu,\" dedi. Hırkasını çantadan çıkardı.", "i6 n1 H-5 y2 !canta !polis"],
        ["\"Yarısı benim\"", ["sokak", 5], "Yarısı seksen lira çıktı. Nebahat Hanım uzakta duvara tutunmuş, ikinize bakıyor. Uzaktan ikiniz aynı kişisiniz.", "p80 y-10 r2 i-4 !suc", "\"Senin de mi çantan yok abi?\" dedi. Cevap bulamadın. Çantayı aldın, götürdün. O soru sende kaldı.", "y-1 m-3 !canta"]),
      S("kacti", "Köşeyi döndü. Sen de döndün. Köşe boştu. Nebahat Hanım kaldırımda oturuyor, elinde çantanın sapı; bir o kalmış.",
        ["Yanına otur, {155}'i ara", null, "\"İçinde torunumun fotoğrafı vardı,\" dedi. Parayı söylemedi. Ekip gelene kadar oturdunuz. Çanta üç gün sonra bir çöpte bulundu: parası yok, fotoğrafı var.", "y5 i3 m1 !polis"],
        ["Tarif et: boyu, montu, gittiği yön", ["zihin", 4], "\"Gri kapüşon, sol ayağını sürüyor, tabanı açık,\" dedin. Memur kalemi durdurdu, baktı. İki saat sonra açık tabanlı bir ayakkabının içinde birini buldular. Çanta da onda.", "i6 y4 m4 !canta !polis", "\"Orta boylu, koşuyordu,\" dedin. Memur yazdı: \"Orta boylu, koşuyordu.\" İkiniz de okudunuz. O tarife bütün mahalle uyuyor, sabah vapuru vaktinde.", "y2 m-1 !polis"]),
    ],
    gec: "y-3 m-2", kendi: "Çarşıda bir kadının çantasını almışlar. Herkes görmüş; kimse tarif edemiyor.",
    sonra: ["Nebahat Hanım", "Nebahat Hanım kapıda. Kolunda o çanta, içinden bir kavanoz çıktı: ayva reçeli. \"Çantanın hakkı,\" dedi. Kavanozun kapağını açamadın; o açtı.", "m6 h-15 i1"],
  },
  {
    id: "cocuk", ad: "Kayıp çocuk", saat: [hm(10), hm(18)], kuru: true, sik: 8, dk: 30,
    gor: "Dört beş yaşlarında bir çocuk, elinde bir balon. Ağlamıyor. Ağlamamaya çalışıyor; daha zor olanı.",
    yer: [[12.5, 22.6], [27.5, 20.5], [92.5, 20.6], [41.5, 16.6]],
    sahne: [{ f: "defne", x: 0, y: 0, d: 1 }], esya: ["balon"],
    adim: [S("cocuk", "\"Annem buradaydı,\" diyor, yeri gösteriyor. Yerde bir anne yok; bir iz de yok. Adı Defne, yaşı bir el.",
      ["Çömel. \"Olduğumuz yerde bekleyelim\"", null, "\"Gelir mi?\" dedi. \"Gelir,\" dedin. Aranızda bir metre, ikiniz de aynı yöne baktınız. On dakika sonra bir kadın koşarak geldi, sarıldı, kızdı, yine sarıldı. \"Yerinden ayırmamışsınız,\" dedi. En çok buna ağladı.", "y6 i5 m7 !bildi !kurtuldu"],
      ["{155}'i ara, yanından ayrılma", null, "Santral \"yerinizden ayrılmayın\" dedi. Ayrılmadınız. Defne ekip otosuna el salladı, ekip de ona. Annesi ekipten önce geldi; memur yine de bir kalem verdi. Kalem şimdi balona bağlı.", "y6 i5 m6 !bildi !kurtuldu !polis"],
      ["Elinden tut, karakola götür", null, "Annesi yerine koştu, çocuk yoktu. O altı dakika kadının ömründen gitti. Karakolda buluştular. \"Keşke kaybettiği yerde bekleseydiniz,\" dedi memur, kibarca. \"İlk oraya bakarlar.\"", "y3 i1 m1 !ogren"],
      ["Şeker al, oyala", null, "Uzattın. \"Yabancıdan şeker almam,\" dedi. Aferin. Şekeri sen yedin, o seyretti. Annesi sizi öyle buldu: biri küçük, biri şekerli, iki çocuk.", "y3 i1 m4 p-2"])],
    gec: "y-5 m-4", kendi: "Meydanda bir çocuk kaybolmuş, annesi yarım saat sonra bulmuş. Balonu hâlâ ağaçta.",
    sonra: ["Defne", "Kapının altından bir resim atılmış: iki kişi, bir balon. Birinin üstünde adın yazıyor; harflerin yarısı ters. Doğru yazılmış hâli hiç bu kadar güzel olmamıştı.", "m9"],
  },
  {
    id: "savci", ad: "\"Evet savcım\"", kimin: ["sukran", "ablası Nezihe Hanım"], saat: [hm(10), hm(17)], gun: [0, 1, 2, 3, 4], sik: 7, dk: 25,
    gor: "Bankamatiğin önünde yaşlı bir kadın. Bir elinde telefon, bir elinde torba. Fısıldıyor: \"Evet savcım. Kimseye söylemiyorum savcım.\"",
    yer: [[31.3, 25.2], [57.7, 25.2]],
    sahne: [{ f: "nezihe", x: 0, y: 0, d: 1, p: "tel" }], esya: ["torba"],
    adim: [S("savci", "Torbanın ağzı açık: bilezikler. \"Hesabıma dolandırıcılar girmiş,\" diye fısıldadı sana. \"Savcı bey altınları emanete alacak. Bir çocuk gelecekmiş, ona vereceğim.\"",
      ["\"Savcı altın istemez\" de, telefonu kapat", ["karizma", 4], "Kapattın. Yine çaldı, yine kapattın. \"Ama adımı biliyordu,\" dedi. \"Herkesin adını biliyorlar,\" dedin. Torbada on dört bilezik, bir ömür. Karakola kol kola gittiniz; torba ortanızda.", "y9 i7 m5 !bildi !kurtuldu", "\"Sen kimsin?\" dedi, korktu, uzaklaştı. Telefondaki ses yükseldi: \"Yanında kim var?\" Savcı bağırınca Nezihe Hanım durdu, telefona baktı. \"Savcı bağırmaz,\" dedi. Kapattı.", "y6 i4 m3 !kurtuldu"],
      ["{155}'i ara, yanından ayrılma", null, "Ekip gelene kadar ona hava durumunu anlattın. Telefondaki sabırsızlandı, küfretti. Kadın o zaman anladı. \"Savcı küfretmez,\" dedi. Çocuğu köşede bekleyen ekip buldu; çocuk da kandırılmış, başka bir savcıya.", "y8 i7 m3 !bildi !kurtuldu !polis"],
      ["\"Verin, ben konuşayım\"", ["maske", 5], "\"Buyurun, ben de savcıyım,\" dedin. Sessizlik. \"Hangi savcı?\" \"Siz hangisiyseniz, onun üstü.\" Kapattı. Nezihe Hanım güldü, sonra oturdu, sonra uzun uzun ağladı. Bilezikler şıngırdadı.", "y7 i5 m8 !kurtuldu", "Sana da bir dosya numarası verdi. Dosyan kabarıkmış; bir an inandın. Bankanın güvenliği telefonu aldı, kapattı. \"Bugün üçüncü,\" dedi.", "y4 i2 m1 !kurtuldu"])],
    gec: "y-4 m-3", kendi: "Bir kadının on dört bileziğini \"savcıyız\" diye almışlar. Karakolda bir çay içirmişler; çaya da inanmamış.",
    sonra: ["Nezihe Hanım", "Nezihe Hanım aradı. Önce sen konuştun, sustu. \"Bir şey sor,\" dedi, \"sen olduğunu anlayayım.\" Sordun. \"Tamam,\" dedi, \"akşama sarma yaptım.\"", "m7 h-25 i1"],
  },
  {
    id: "vapur", ad: "Yedi vapuru", kimin: ["cemil", "babası Sadık Amca"], saat: [hm(22, 30), hm(5)], sik: 6, dk: 45,
    gor: "Pijamalı yaşlı bir adam, elinde bir bavul, iskeleye doğru yürüyor. Terliğinin teki yok. Acelesi var.",
    yer: [[31.5, 24.6], [62.5, 24.6], [97.5, 24.6], [44.5, 24.6]],
    sahne: [{ f: "sadik", x: 0, y: 0, d: -1 }], esya: ["bavul"],
    adim: [S("vapur", "\"Yedi vapuru,\" dedi. \"Kaçırırsam Nermin kızar.\" Saat gece. O vapur kırk yıldır yok. Bavul hafif; içinde bir çift beyaz eldiven.",
      ["\"Yediye daha var. Bir çay içelim mi?\"", null, "\"Var mı?\" dedi, saate baktı; saat bileğinde değildi. Yan yana yürüdünüz, Nermin'i anlattı: beyaz eldiven, 1962. Sokağın başında oğlu bekliyordu, elinde bir terlik. \"Her kış bir kere gidiyor,\" dedi. \"Bu sefer yalnız gitmemiş.\"", "y9 m6 i5 !bildi !kurtuldu"],
      ["\"Amca, o vapur yok ki\"", null, "\"Biliyorum!\" dedi, kızdı, hızlandı. Haklı olmak hiçbir işe yaramadı. Üç adım arkasından yürüdün, köşede oğluna rastladınız. \"Ona hak verin yeter,\" dedi oğlu. \"Biz öğrendik.\"", "y4 m0 i1 !kurtuldu !ogren"],
      ["Montunu ver, {155}'i ara, yanında bekle", null, "Mont ona büyük geldi. Cebinden senin anahtarını çıkardı: \"Bu Nermin'in.\" Kayıp diye bildirilmişmiş; ekip oğlunu buldu. Anahtarı geri aldın. Zor oldu; bir an sen de inanmıştın.", "y7 i5 m4 s-1 !kurtuldu !polis"])],
    gec: "y-5 m-4", kendi: "Sadık Amca yine iskeleye inmiş, gece. Sabah çaycı bulmuş, battaniyeyle. \"Vapur rötarlı,\" demiş çaycıya.",
    sonra: ["Berber Cemil", "Cemil dükkânın önünde yolunu kesti, koltuğu gösterdi. Tıraş bedava. Aynada göz göze geldiniz. \"Nermin annemdi,\" dedi. Makası durdu, sonra devam etti.", "m7 y1 i1"],
  },
  {
    id: "adim", ad: "Arkasındaki adım", saat: [hm(21, 30), hm(2)], sik: 6, dk: 12,
    gor: "Bir kadın hızlı yürüyor. Yirmi adım arkasında biri de hızlı yürüyor. Kadın karşıya geçti. O da geçti.",
    yer: [[66.5, 11.6], [18.5, 11.6], [101.5, 24.6], [78.5, 24.6]],
    sahne: [{ f: "ayse", x: 0, y: 0, d: 1, p: "tel" }, { f: "gri", x: -3.2, y: 0.1, d: 1 }],
    adim: [S("adim", "Kadın sana baktı. Bir şey demedi. Telefonu kulağında, ekranı kapalı.",
      ["\"Ayşe! Nerede kaldın?\" deyip yanında yürü", null, "Adı Ayşe değildi. \"Geç kaldım, kusura bakma,\" dedi. Koluna girmeden, yanında yürüdün. Arkadaki adım yavaşladı, bir vitrine baktı; vitrin boştu. Kapısına kadar üç cümle konuştunuz. Üçüncüsü \"sağ ol\"du.", "y8 i5 m3 !bildi !kurtuldu"],
      ["{155}'i ara, duyacağı kadar yüksek", null, "\"Evet memur bey, gri mont, şu an tam arkasında.\" Gri mont ilk sokaktan döndü. Kadın durdu, başını salladı. Yeterdi.", "y7 i5 m2 !kurtuldu !polis"],
      ["Adamın önüne çık", ["sokak", 5], "\"Kolay gelsin,\" dedin. \"Kime?\" dedi. \"Sana,\" dedin, \"buradan ötesi zor.\" Baktı, tarttı, döndü.", "y6 r3 i3 m2 !kurtuldu", "İttirdi. Sen de. Bir pencere açıldı, bir ışık yandı, bir terlik indi. Adam koştu; terlik isabetliydi. Kadın da terliği yukarı geri attı: isabetli.", "s-4 y6 r1 i2 m1 !kurtuldu"])],
    gec: "y-5 m-4", kendi: "Dün gece bir kadın markete koşup kepengi arkasından kapattırmış. Yolda üç kişi görmüş. Üçü de \"tanıyor sandım\" diyor.",
  },
  {
    id: "ayna", ad: "Burun buruna", saat: [hm(8), hm(20)], sik: 8, dk: 20,
    gor: "İki araba burun buruna, iki adam da. Arkada yedi araba var. Yedisi de haklı.",
    yer: [[50.5, 11.8], [76.5, 11.8], [92.5, 11.8]],
    sahne: [{ f: "kizgin1", x: -0.7, y: 0, d: 1, p: "konus" }, { f: "kizgin2", x: 0.7, y: 0.05, d: -1, p: "konus" }], esya: ["iki"],
    adim: [S("ayna", "\"Aynama değdin!\" \"Aynan bana değdi!\" İkisinin de elinde bir ayna parçası var. Birleşince bir ayna ediyor.",
      ["Ortalarına gir, ikisine de \"abi\" de", ["karizma", 4], "Aynı \"abi\"yi ikisine birden dedin; hangisine dediğin anlaşılmadı, ikisi de üstüne alındı. Biri güldü. Biri gülünce öbürü tutamadı. Ayna yarı yarıya ödendi.", "i6 y3 m5 t1", "Birinin eli kalktı, ötekine gidiyordu; yolda sen vardın. İkisi de özür diledi, sırayla. Barıştılar. Burnun hâlâ taraf tutuyor.", "s-5 y3 i3 m-1"],
      ["Arkadaki yedi arabayı sırayla geçir", ["zihin", 4], "Kollarını açtın, trafik polisi gibi. Yedi araba geçti, yedisi de korna çaldı, teşekkür kornası. Kavga seyircisiz kaldı, sönüverdi.", "i6 m6 t1", "İkinci araba birincinin yanına sıkıştı. Artık dört kişi haklı.", "m1 i-1"],
      ["Telefonu kaldır, çek", null, "\"Çekme lan!\" dediler, ikisi birden. O gün ilk kez aynı fikirdeydiler. Barıştılar; sana karşı.", "m4 i-1"])],
    gec: "m0", kendi: "Caddede iki sürücü bir ayna için kırk dakika tartışmış. Ayna on beş lira.",
  },
  // ---- where it is only odd ------------------------------------------------------------------------------------------------------------------------------------------------
  {
    id: "kaput", ad: "Kaputun altı", saat: [hm(7), hm(10)], ay: [11, 12, 1, 2, 3], sik: 8, dk: 20,
    gor: "Bir adam arabasını çalıştırmak üzere. Kaputun altından miyavlama geliyor. Adam radyoya bakıyor.",
    yer: [[13.5, 11.9], [84.5, 11.9], [116.5, 11.9]],
    sahne: [{ f: "sofor", x: -1.6, y: -0.9, d: 1 }], esya: ["araba"],
    adim: [S("kaput", "\"Radyo miyavlıyor,\" dedi adam. Radyo kapalı.",
      ["\"Çalıştırma! Önce kaputa vur\"", null, "Kaputa üç kere vurdunuz. Bir patırtı, bir patırtı daha; kül rengi bir yavru kaldırıma düştü, ikinize de kızdı, gitti. \"Her sabah vururum artık,\" dedi adam. Kışın motor sıcak; onlar da biliyor.", "y6 m7 i2 !kedi !bildi"],
      ["Kolunu sok, çıkar", ["sokak", 4], "Yağ, kablo, yağ, tüy. Tüyü ensesinden tuttun, çıkardın. Gömleğin gitti. Yavru gömleğe yerleşti, uyudu. Gömlek zaten onunmuş.", "y6 m8 i2 !kedi !kir", "Tüyü buldun; tüy de seni. Dört tırnak, dört ayrı yerde. Yavru korkudan kendi çıktı. Sen de.", "y3 m2 s-2 !kedi !kir"],
      ["Bir ton balığı aç", null, "Kutu \"tık\" dedi, miyavlama kesildi, tampondan bir burun çıktı. Arkasından iki burun daha. Radyoda grup varmış.", "y5 m8 p-6 !kedi"])],
    gec: "y-2 m-2", kendi: "Bir adam kaputunda üç yavru kediyle vapur iskelesine kadar gitmiş. Hepsi iyi. Kediler işe geç kalmış.",
  },
  {
    id: "marti", ad: "Uçamayan martı", saat: [hm(7), hm(20)], ay: [6, 7], sik: 7, dk: 60,
    gor: "Kaldırımda gri, yuvarlak, çok kızgın bir kuş. Martı yavrusu. Damdan inmiş; plan bu kadarmış.",
    yer: [[19.5, 24.8], [69.5, 24.8], [38.5, 23.4]],
    sahne: [{ f: "h2", x: 1.8, y: 0.2, d: -1 }], esya: ["yavru"],
    adim: [S("marti", "Tepende bir gölge dönüyor: annesi. Yarım metreye her yaklaşana dalıyor. Yanındaki kadın iki kere şemsiyesini açtı; güneş yok.",
      ["Bırak; annesi besliyor. Yolu biraz kapat", null, "Bir kasa buldunuz, ters çevirdiniz, gölgesini yaptınız. Annesi indi, besledi, sana baktı. Bir şey bırakmadı üstüne; martıca teşekkür. Dört gün sonra uçtu, çöp kutusuna.", "y5 m7 i2 !bildi"],
      ["Kucağına al, veterinere götür", null, "Annesi seni veterinere kadar götürdü, yukarıdan. Nazlı baktı: \"Hasta değil, ergen,\" dedi. Yerine geri götürdün. Anne yine yukarıda. Şapkan beyazdı zaten; şimdi daha beyaz.", "y3 m3 e-6 !kir !ogren"],
      ["Simit at", null, "Yavru simide baktı. Annesi simide baktı. Yirmi iki martı daha simide baktı. Simit yok, sen de az kalsın.", "m5 p-1 e-4 !kir"])],
    gec: "m0", kendi: "Yavru martı kaldırımı dört gün kapatmış, belediye yolu ondan geçirmiş.",
  },
  {
    id: "zabita", ad: "Baştaki tezgâh", saat: [hm(7), hm(19)], gun: [0, 1, 2, 3, 4], sik: 7, dk: 12,
    gor: "Zabıta arabası yanaştı. Seyyar simitçi tezgâhını başına aldı, sağa baktı, sola baktı, sana baktı.",
    yer: [[24.5, 11.5], [56.5, 11.5], [88.5, 11.5]],
    sahne: [{ f: "simitci", x: 0, y: 0, d: -1, p: "tut" }, { f: "memur", x: 3.1, y: -0.2, d: -1 }], esya: ["simit"],
    adim: [S("zabita", "\"Üç dakika,\" dedi, \"üç dakika sende dursun.\" Tezgâhta elli simit var. Zabıta defterini açtı.",
      ["Tezgâhı al, bir apartmana gir", ["sokak", 4], "Kapı açıktı. Merdivende sen, elli simit ve bir komşu; komşu bir şey sormadı, bir simit aldı. Zabıta gitti. \"Borcum ne?\" dedi simitçi. \"Komşu bir simit yedi,\" dedin.", "y4 m6 i2 r1 h-14", "Kapı kilitliymiş. Sen, tezgâh ve zabıta, üçünüz kapıda. Memur bir simit aldı, parasını verdi, tutanağı yazdı. Kanun kanun, simit simit.", "y3 m1 p-10"],
      ["Memurla konuş", ["karizma", 5], "\"Biliyorum,\" dedi memur, \"benim babam da simitçiydi.\" Saatine baktı. \"On dakika sonra buradan geçeceğim.\" On dakika uzun süre. Yirmi beş simit sattı.", "y4 i4 m4", "\"Bana mı anlatıyorsun?\" dedi memur. Anlattın. O da sana anlattı; daha uzun. Tutanak yazıldı ama yarısı indirimli.", "y2 m0"],
      ["Bir simit al, seyret", null, "Susamlıydı. Zabıta tezgâhı arabaya koydu, simitçi arkasından baktı. Sen de baktın. Simit bitmedi bir türlü.", "p-1 h-10 y-2 m-2"],
      ["Ayakkabının bağını bağla", null, "Bağcık uzundu, zabıta kısa sürdü. Kalktığında köşede yalnız susam kalmıştı. Güvercinler topladı; tutanak tutulmadı.", "y-2 m-3"])],
    gec: "m0 y-1", kendi: "Zabıta bir simit tezgâhı toplamış. Martılar arabanın peşinden gitmiş.",
  },
  {
    id: "boru", ad: "Fıskiye", saat: [hm(8), hm(20)], ay: [4, 5, 6, 7, 8, 9, 10], sik: 7, dk: 45,
    gor: "Kaldırımın ortasında bir fıskiye var. Dün yoktu. Çocuklar memnun; bodrumda oturanlar değil.",
    yer: [[33.5, 17.6], [61.5, 11.7], [110.5, 11.7]],
    sahne: [{ f: "legen", x: 1.6, y: -0.4, d: -1, p: "tut" }, { f: "ufak1", x: -1.3, y: 0.3, d: 1 }, { f: "ufak2", x: -0.8, y: -0.7, d: 1 }], esya: ["su"],
    adim: [S("boru", "Bodrumdan bir kadın çıktı, elinde leğen: \"Halı yüzüyor!\" Belediye \"ekip yolda\" diyor. Ekip hep yolda.",
      ["Vanayı bul, kapat", ["zihin", 4], "Kapağın altında bir vana, üstünde 1974 yazıyor. Yarım tur, bir tur, iki tur. Fıskiye alçaldı, özür diledi, sustu. Kadın \"kim kapattıysa Allah…\" dedi; gerisini duymadın, kulağında su vardı.", "y5 i6 m5 e-8 !islak", "Bir vana buldun, çevirdin. O değilmiş. Artık karşı kaldırımda da bir fıskiye var. Çocuklar seni alkışladı.", "m3 i-2 e-6 !islak"],
      ["Kapı önlerine kum torbası diz", ["beden", 4], "Nalburdan on iki torba. Su döndü, dolaştı, bulamadı. Halı kurtuldu. Halının sahibi seni halıya oturttu, çay verdi. Halı ıslaktı.", "y5 i6 m4 e-14 !islak", "Sekizincide belin \"bu kadar\" dedi. Sekiz torba yetti; sekiz buçukuncuya gerek yokmuş.", "y4 i4 m2 e-16 s-1 !islak"],
      ["Ayakkabını çıkar, çocuklara katıl", null, "Yirmi dakika. Kırk yaşında da olsan altı yaşındasın. Ekip geldi, vanayı kapattı, bir an durdu; biri botunu çıkardı.", "m9 s-1 !islak"])],
    gec: "m0", kendi: "Su borusu patlamış, bodrumdaki halı iki gün balkonda durmuş. Çocuklar yenisini bekliyor.",
  },
  {
    id: "konvoy", ad: "Gelin arabası", saat: [hm(13), hm(19)], ay: [5, 6, 7, 8, 9], gun: [5, 6], sik: 10, dk: 15,
    gor: "Korna, korna, korna. Gelin arabasının önüne üç çocuk ip germiş. İpin bir ucu boş. Sana bakıyorlar.",
    yer: [[48.5, 11.8], [81.5, 11.8], [28.5, 11.8]],
    sahne: [{ f: "ufak1", x: -1.7, y: 0.1, d: 1 }, { f: "ufak2", x: -1.6, y: -0.8, d: 1 }, { f: "damat", x: 1.5, y: -0.9, d: -1, p: "konus" }], esya: ["gelin", "ip"],
    adim: [S("konvoy", "\"Abi tut şu ucu, zarf çıkacak!\" Damat camı indirdi. Terliyor; sıcaktan ya da bugünden.",
      ["İpin ucunu tut", null, "Zarftan beş lira çıktı, dörde bölünmedi. Çocuklar kendi aralarında toplantı yaptı, sana bir lira verdi: \"İp parası.\" Hayatının en adil işi.", "p1 m8 i2"],
      ["Oyna", ["maske", 3], "Davulcu arabadan indi, hiç hesapta yokken. Gelin indi. Damat indi. Yol on dakika kapandı, kimse korna çalmadı; çalanlar da ritim tuttu.", "m10 i4 t2 e-6", "Ayağın ipe takıldı. Düşerken gelinin elini tuttun, gelin damadın, damat kapının. Fotoğraf muhteşem; düğün albümünün kapağında sen varsın.", "m7 t2 s-1"],
      ["\"Mutluluklar\" de, ipi indir", null, "\"Sağ ol abi,\" dedi damat, zarfı sana uzattı. Çocuklar zarfa baktı. Zarfı çocuklara verdin. Araba gitti, kutuları takır takır.", "m5 y2 i1"])],
    gec: "m1", kendi: "Gelin arabası çocuklardan geçememiş, zarflar bitince damat ayakkabısını vermiş.",
  },
  {
    id: "balonlar", ad: "Yirmi balon", saat: [hm(16), hm(21)], ay: [4, 5, 6, 7, 8, 9, 10], kuru: true, sik: 7, dk: 25,
    gor: "Yirmi kırmızı balonu olan bir adam, balonlardan daha telaşlı. \"Şunları iki dakika tutar mısın? Evleneceğim. Yani, soracağım.\"",
    yer: [[26.5, 24.9], [73.5, 24.9], [108.5, 24.9]],
    sahne: [{ f: "asik", x: 0, y: 0, d: 1, p: "konus" }], esya: ["balonlar"],
    adim: [S("balonlar", "\"Ben işaret edince bırakacaksın,\" dedi. \"İşaret ne?\" dedin. Düşünmemiş. Kız köşeyi döndü bile.",
      ["Tut; diz çökünce bırak", null, "Diz çöktü, bıraktın. Yirmi balon çıktı, biri direğe takıldı. Kız önce balona baktı, sonra ona, sonra yüzüğe. \"Evet\" dedi. Balonların arkasından sen de ağladın; güneştendi.", "m11 i2 y2"],
      ["\"Ellerin titriyor. Bir nefes al\"", ["karizma", 4], "Aldı. Bir daha aldı. Balonları sana unuttu, gitti, konuştu. Döndüler, el ele. \"Balonlar?\" dedi kız. \"Onlar arkadaşın,\" dedi adam. Yirmi balonla eve yürüdün; yolda on dokuz çocuğa rastladın.", "m10 i3 y3", "Aldı, veremedi. Kız geldi, sırtına vurdu. \"Evet,\" dedi, o daha sormadan. Adam nefesini verdi.", "m9 i1"],
      ["Tutamam, işim var", null, "\"Olsun,\" dedi. Balonları bileğine bağladı. Kız geldiğinde yerden iki santim yüksekteydi. O da olur.", "m1"])],
    gec: "m0", kendi: "Rıhtımda biri evlenme teklif etmiş. Kız balonlara, balonlar martılara evet demiş.",
    sonra: ["Balonlu adam", "Posta kutusunda bir davetiye. Zarfın üstünde \"Balonları tutan\" yazıyor. İçinde iki kişilik yer ve bir balon; şişirilmemiş, kullanıma hazır.", "m7 i1"],
  },
];

/** What the ambulance man leaves in one's hand after the first time: from then on one knows. */
export const KART = {
  ver: "Ambulanstaki gitmeden cebinden bir kart çıkardı, sana verdi: \"Bir dahaki sefere.\"",
  ad: "İlk yardım kartı",
  satir: [
    "Önce kendi güvenliğin, sonra 112. Nerede olduğunu söyle; telefonu onlar kapatır.",
    "Yüzünün yarısı düşen, kolu kalkmayan, dili dolanan: inme. Saate bak. Yedirme, içirme.",
    "Cevap vermiyor ve nefes almıyorsa: göğsünün ortasına iki elinle, dakikada 100-120, beş santim, ambulans gelene kadar.",
    "Tıkanan öksürebiliyorsa öksürt. Öksüremiyorsa sırtına beş, olmazsa karnına beş.",
    "Kazada kaskı çıkarma, yaralıyı kımıldatma.",
    "Gaz kokusunda düğme, zil, çakmak yok. Pencere, kapı, dışarı, 187.",
    "Yangında asansör yok. Sıcak kapıyı açma. Çıkarken kapıyı çek.",
    "Kayıp çocuk kaybolduğu yerde beklenir.",
  ],
};
/** Saturday afternoons over the clinic: four hours, a doll without arms, a paper with a stamp. */
export const KURS = {
  ad: "İlk yardım kursu", tl: 25, not: "Cumartesi 13.00-17.00, Köşe Han'ın üst katı. Bir hemşire, sekiz sandalye, kolsuz bir manken: adı Kâzım.",
  oldu: "Dört saat Kâzım'ın göğsüne bastın. Hemşire Sevda \"daha hızlı, daha derin, dirsek düz\" dedi. Son yarım saat Kâzım'dan ses geldi; herkes alkışladı. Belgen hazır; soğuk damgalı.",
  var: "Belgen duvarda.",
};
/** What is said when one has gone by and somebody has seen it. */
export const GECTIN = ["{ad} yanından geçmiş, durmamış.", "{ad} de oradaymış; bakmış, gitmiş.", "Beş kişi görmüş, biri {ad}. Beşi de \"biri aramıştır\" demiş."];
/** The one who runs. */
export const KACAN = {
  tut: "Yakala", az: ["Nefesi kesiliyor…", "Yavaşladı, az kaldı!"], gitti: "Köşeyi döndü, yok.",
};
/** When the numbers became one: until June 2021 the police and the fire brigade had their own. */
export const TEK_NUMARA = "2021-07-01";
