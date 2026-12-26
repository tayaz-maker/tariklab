// What one owes to others and what others owe to one, in words: a name written under somebody else's loan, a piece of paper for a wardrobe, an afternoon that
// is nobody's idea, a mother or a father who cannot be alone any more, a child who comes with a bag and a stone, a sheet on which it says who gets what, and
// the birthdays that end in a nought. Whatever is asked here can be declined for nothing. The small letters are those of world/crime/nizam.ts; and here also
// a how close the one of one's own feels, v how well they are, u how it is at home, c how close the child feels, j how glad it is.
// It comes after the first screen (core/late.ts).
import type { Sahne } from "../play/oyun.ts";
import type { Way } from "../crime/nizam.ts";

const S = (id: string, need: string, t: string, ...ways: Way[]): Sahne => ({ id, ...(need ? { need } : {}), t, ways });

// ---- a name under somebody else's loan -----------------------------------------------------------------------------------------------------------------------------
/** {n} who asks, {tl} how much it is in all. */
export const KEFIL_SOR: Sahne[] = [
  S("form", "", "{n} kapıda, elinde bir form. \"İki imza lazım,\" dedi. \"Biri benim.\" Formda {tl} yazıyor, on iki ay; ikinci satır boş ve sana bakıyor.",
    ["\"İmzam bana lazım\"", null, "\"Haklısın,\" dedi. Haklı olduğunu bir hafta boyunca başkalarına da anlattı.", "l-5"],
    ["İmzala", null, "İmzan ilk defa düzgün çıktı. On iki ay boyunca ayın onunda ikinizin de karnı ağrıyacak.", "l12 y4 !kefil"],
    ["Üçte birini elden ver", null, "Bir zarf. \"Bunu bana banka vermez,\" dedi. \"Senet de istemedin.\" İstemediğin şeye üç kere teşekkür etti.", "l9 y3 !elden"]),
  S("cay", "", "{n} çayını karıştırıyor; şeker atmamıştı. \"Banka {tl} veriyor,\" dedi. \"Ama yanıma birini istiyor. Seni düşündüm.\" İki cümle de iltifat değil.",
    ["\"Beni düşünme\"", null, "Düşünmedi. Bir süre selamı da düşünerek verdi.", "l-6"],
    ["\"Ver kalemi\"", null, "Kalemi verdi, çayı da ödedi. Çayı ödemesi sana biraz geç geldi; kalem elindeydi.", "l13 y4 !kefil"],
    ["Hesabı birlikte yap", ["zihin", 4], "Kâğıdın arkasına yazdınız. Yarısı yetiyormuş. Yarısını da sen verdin, elden; banka hiç duymadı.", "l12 y4 !elden", "Rakamlar ikinizi de üzdü. \"Ben başkasına sorarım,\" dedi, kâğıdı katladı.", "l-1"]),
];
/** The bank writes about it. {ay}: one instalment. */
export const KEFIL_GEC = S("gec", "", "Bankadan bir mesaj: \"Kefili olduğunuz kredinin taksidi ödenmemiştir.\" {n} telefonu açmıyor. Telefonun açık olduğu belli; hatta başında oturduğu da.",
  ["Kapısına git, konuş", ["karizma", 5], "Kapıyı açtı, gözünü açmadı. Ertesi sabah taksit yattı. Altına \"utandım\" yazmış; banka onu işleyememiş.", "l2 !odedi", "\"Haftaya,\" dedi. Hangi hafta, onu takvim de bilmiyor.", "l-5 !bekle"],
  ["Taksidi sen yatır", null, "Yatırdın. Açıklamaya adını yazdın, sonra sildin. O da görünce bir şey yazdı, sonra sildi.", "l7 y5 !yatir"],
  ["Bekle", null, "Bekledin. Banka da bekledi; bankanın beklemesi ücretli.", "m-3 !bekle"]);
export const KEFIL = {
  baslik: "Kefil", grup: "Kefil", not: "Sicilin konuşmuyorsa senin yerine biri konuşur. Taksit aksarsa onu da arar.",
  bitti: "Bitti. Son taksit bugün yattı. Adını kâğıttan sildiler; benden silinmez. Akşam çay bende.",
  cekti: "Kefili olduğunuz kredinin iki taksidi hesabınızdan tahsil edilmiştir. Anlayışınız için teşekkür ederiz.",
  olur: "\"Kefil ne demek biliyor musun?\" \"Biliyorum.\" \"Ben de biliyorum,\" dedi, imzaladı. {n} artık her ay senin adına da dua ediyor.",
  olmaz: "\"Evladım, ben kendime kefil olamıyorum,\" dedi {n}. Kapıya kadar geçirdi; bu da bir cevaptı.",
  odedi: "Banka seni değil beni aradı. Taksidi yatırdım. Konuşmayalım; öde, yeter.",
  iyi: "Kefilin adını kâğıttan sildiler. {n} rahat bir nefes aldı; sen de duydun.",
};

// ---- a piece of paper for a wardrobe ----------------------------------------------------------------------------------------------------------------------------------
export const SENET = {
  grup: "Senetle · altı ay", not: "Hicran Hanım'ın çekmecesinde bir defter var. Tanıdığa altı senet; vade farkı yüzde on iki, tatlı söz bedava.",
  aldi: "Altı senet, altı imza. Hicran Hanım pulu yaladı, yapıştırdı: \"Tatlı söz de var, onu da al.\" İlk günü {t}.",
  protesto: "Senet protesto oldu: {tl}, masrafıyla. Adın bir listede; liste kapıda asılı değil ama herkes biliyor.",
  geri: "İki adam geldi, {ne} girdiği kapıdan çıktı. Duvarda açık renk bir yer kaldı; onu götürmediler.",
  bitti: "Son senedi yırttın. Hicran Hanım'ın defterinde adının üstüne bir çizgi: düz, güzel, kalın.",
};
export const SENET_GUN: Sahne[] = [
  S("cirak", "", "Zil. Hicran Hanım'ın çırağı; bir elinde senet, bir elinde ayakkabısının teki. \"Yokuş,\" dedi. Senette {tl} yazıyor.",
    ["Öde, senedi yırt", null, "Yırttın. Çırak iki parçayı da cebine koydu. \"Hanımım birleştirip bakıyor,\" dedi.", "m3 !ode"],
    ["\"Haftaya uğra\"", null, "Not aldı: \"Haftaya.\" Altına tarih, tarihin altına bir soru işareti.", "i-1 !haftaya"],
    ["Evde yokmuş gibi yap", ["maske", 4], "Nefesini tuttun. Çırak kapıya bir not bıraktı: \"Yokmuş gibi yapıyor.\" Yine de gitti.", "m-1 !haftaya", "Telefonun çaldı. Arayan çıraktı. \"Sesi geliyor,\" dedi kapının öbür tarafından.", "m-4 t1 !haftaya"]),
  S("defter", "", "Hicran Hanım aradı. \"Defteri açtım, sen çıktın,\" dedi. Defterde bugünün altında adın var, adının altında {tl}.",
    ["Hemen yatır", null, "\"Geldi,\" dedi. Bir çizgi çizdiğini duydun; güzel bir ses.", "m3 !ode"],
    ["\"Haftaya olur mu?\"", null, "\"Olur,\" dedi. Tatlı söyledi. En çok o tatlılık işledi.", "i-1 !haftaya"],
    ["Yarısını öde, gönlünü al", ["karizma", 5], "\"Yarısını sildim,\" dedi. \"Ama bir kere.\" Bir kere olduğunu üç kere söyledi.", "m5 !yarisi", "\"Yarım senet olmaz evladım. Yarım gardırop var mı?\"", "m-2 !haftaya"]),
];

// ---- an afternoon that is nobody's idea ------------------------------------------------------------------------------------------------------------------------------------
/** {t} whose idea it is, {a} who will be there. */
export const GORUCU: Record<"davet" | "cay" | "tuz" | "zil", Sahne> = {
  davet: S("davet", "", "{t} kolundan tuttu. \"Perşembe çaya gel. Tesadüfen {a} da gelecek.\" Tesadüfün saati de belli: dört.",
    ["\"Kısmet teyze\"", null, "\"Kısmet kapıya gelmez,\" dedi. Sen gidince aynı şeyi iki kişiye daha söyledi.", "t1"],
    ["\"Gelirim\"", null, "\"Aç gelme, tok da gelme,\" dedi. Arkandan bir de seslendi: \"Gömlek!\"", "m3 !gel"],
    ["\"{a} bunu biliyor mu?\"", ["zihin", 4], "\"O da bana onu sordu.\" İkiniz de biliyorsunuz artık; bu iyi bir başlangıç sayılır.", "m4 !gel !bilir", "\"Sürpriz,\" dedi. Kime, söylemedi.", "!gel"]),
  cay: S("cay", "", "Çınarın altında bir masa: üç bardak, iki kişi, bir teyze. {a} sana baktı, sen şekere. {t} \"Ben bir bakayım,\" dedi, kalktı. Baktığı yer sizsiniz.",
    ["\"Kaç şeker?\"", null, "\"Şekersiz.\" \"Ben de.\" Şekerlik ikinizin arasında kaldı, işsiz.", "l5 m2"],
    ["\"Siz de mi tesadüfen?\"", ["karizma", 4], "Güldü. \"Saat dörde tesadüf ettim,\" dedi. Teyze uzaktan başparmağını kaldırdı.", "l11 m5", "Gülmedi. Teyze uzaktan alnına vurdu.", "l1 m-2"],
    ["Doğruyu söyle: ayağın geri geldi", null, "\"Benim de,\" dedi. Bu kadar rahat bir yarım saat hiç olmamıştı.", "l8 y3 m4"]),
  tuz: S("tuz", "", "Kahve geldi. Seninkinde tuz var. {a}'nın yüzünde hiçbir şey yok; fazla hiçbir şey yok.",
    ["\"Tuz var bunda\"", null, "\"Biliyorum,\" dedi. \"Teyze koydu.\" İkiniz de teyzeye baktınız; teyze buluta baktı.", "l6 m3"],
    ["İç, belli etme", ["irade", 4], "Telvesine kadar içtin. \"Nasıl?\" dedi. \"Denizli,\" dedin.", "l10 m3", "Yarısında gözün yaşardı. \"Duygulandım,\" dedin.", "l7 m1"],
    ["Fincanları değiştir", ["sokak", 4], "O da içti, o da belli etmedi. Berabere.", "l11 m5", "Yakaladı. \"Bu numaralar için erken,\" dedi.", "l3"]),
  zil: S("zil", "", "Güneş çınarın arkasına geçti. {t} öbür masadan üçüncü kez öksürdü. Bu bir bitiş zili.",
    ["El sık, ayrıl", null, "El sıktınız. Teyze akşama kadar iki kere sıkılan bir elin anlamını anlattı; dinleyen herkes ikna oldu.", "l2 t1"],
    ["\"Bir daha, teyzesiz\"", null, "\"Teyzesiz,\" dedi. Teyze kırk metreden duydu; alındı, sevindi.", "l10 m5 !numara"],
    ["Numarasını iste", ["karizma", 5], "Verdi; kâğıda değil, telefonuna, kendi eliyle. \"Tesadüf\" diye kaydetmiş.", "l8 m6 !numara", "\"Teyzede var,\" dedi. Teyzede herkesin var.", "l1 !numara"]),
};

// ---- somebody of one's own who cannot be alone any more -----------------------------------------------------------------------------------------------------------------------
export type Bakim = "ev" | "bakici" | "yurt" | "kardes";
/** What each of the four costs a month, in the lira of 2017; and what a month of it does to how well they are. */
export const BAKIM_TL: Record<Bakim, number> = { ev: 110, bakici: 900, yurt: 1500, kardes: 250 };
export const BAKIM_IYI: Record<Bakim, number> = { ev: 1.6, bakici: 1.1, yurt: 0.2, kardes: -0.7 };
export const BAKIM_AD: Record<Bakim, string> = { ev: "seninle, evinde", bakici: "kendi evinde, Sevim Hanım'la", yurt: "bir huzurevinde", kardes: "kardeşinin yanında" };
/** {h} who it is ("Annen"), {hi} the same as an object, {kar} the brother or sister or whoever rings instead. */
export const DUSTU = S("dustu", "", "{kar} arıyor. \"{h} düşmüş. Kalça.\" Arkada bir hastane koridorunun sesi var. \"Artık tek başına olmaz,\" dedi, sonra sustunuz; ikiniz de aynı cümleyi bekliyorsunuz.",
  ["\"Yanıma gelsin\"", null, "Koltuğu açtın, banyoya bir tutamak, koridora bir gece lambası. Valizini dört saatte boşalttı: iki hırka, kırk yıl.", "y7 m2 a12 !ev"],
  ["Evinde bir bakıcı bul", null, "Adı Sevim Hanım. Her akşam yazıyor: \"Yedi, güldü, uyudu.\" Üç kelimelik bir günlük; artık en sevdiğin kitap.", "y3 a4 !bakici"],
  ["Bir huzurevi bul", null, "Bahçesi var, çınarı var, yemek saati var. Odayı gördü, \"temiz\" dedi. Başka bir şey demedi; sen de duydun.", "m-6 a-8 !yurt"],
  ["\"{kar}, sende kalsın\"", null, "\"Tabii,\" dedi. Bu kelime hiç bu kadar uzun sürmemişti.", "m-2 y-4 !kardes"]);
/** What comes up about once a month while they live under one's own roof. */
export const BAKIM_EV: Sahne[] = [
  S("ilac", "", "İlaç kutusunda pazartesi duruyor, salı yok. Bugün çarşamba. {h} \"İçtim,\" diyor. Hangisini, onu söylemiyor.",
    ["Kutuyu birlikte doldurun", null, "Yedi göz, üç renk. Her renge bir isim taktı; mavi olan sensin.", "a5 v4 m3"],
    ["Saatine alarm kur", ["zihin", 4], "Saat ötünce \"Kim o?\" diyor. \"İlaç,\" diyorsun. \"Buyursun,\" diyor.", "v6 m3", "Alarm gece üçte çaldı. İkiniz de içtiniz; çay.", "e-6 a3 v1"],
    ["\"Sen bilirsin\"", null, "Bilmiyordu. Akşam başı döndü, duvar tuttu. Duvara teşekkür etti.", "v-6 m-3"]),
  S("gece", "", "Gece üç. Mutfakta ışık var. {h} sofraya dört tabak koymuş. Siz iki kişisiniz.",
    ["Otur, dördünü de doldur", null, "Boş iki tabağa da çorba koydu, afiyet olsun dedi. Sabah tabakları sen yıkadın; dördünü de.", "a8 y6 e-10"],
    ["Elinden tut, yatır", null, "Koridorda sana eski bir isimle seslendi. Cevap verdin.", "a5 y4 e-6"],
    ["Kapıya bir çan as", null, "Çan üç gece çaldı. Dördüncü gece çalmadı; bu sefer de sen kalktın, niye çalmıyor diye.", "v4 e-8 m-1"]),
  S("banyo", "", "Banyo günü. {h} \"Kendim yaparım,\" diyor. Yıllar önce bu cümleyi sen kurmuştun; boyun lavaboya yetmiyordu.",
    ["Kapının önünde otur, konuş", null, "Kapı aralık, sen dışarıda. Su sesi, bir türkü, sonra: \"Havlu!\" Havlu senin görevin.", "a8 y3 m3"],
    ["Tabure ve tutamak al · ₺45", null, "Üçünü de beğenmedi: tabureyi, tutamağı, rengi. Üçünü de kullanıyor.", "p-45 v7 a2"],
    ["Yardım et, konuşma", ["irade", 3], "Konuşmadınız. Suyun sıcaklığını sormadı, ayarlamışsın.", "a7 v3 y5", "Bir şey söyledin, ikiniz de güldünüz. Lif yere düştü, o da güldü.", "a6 m4"]),
  S("kumanda", "", "Televizyonun kumandası buzdolabında, yumurtaların yanında. {h} haberi soğumaya bırakmış.",
    ["Yerine koyma, orada dursun", null, "Artık evde herkes kumandayı buzdolabında arıyor. Buzdolabı bu görevden memnun.", "a6 m5"],
    ["Etiket yapıştır", ["zihin", 3], "\"KUMANDA\" yazdın. Ertesi gün yumurtaların üstünde \"YUMURTA\" yazıyordu, onun yazısıyla.", "a5 v3 m5", "Etiket sabah alnındaydı: \"KUMANDA.\" Kimin yapıştırdığı belli; gülüyordu.", "a7 m6"],
    ["Haberi sen anlat", null, "Anlattın. Yarısını düzelttin, daha iyi bir ülke oldu. \"Demek öyle,\" dedi, uyudu.", "a7 y3 e-3"]),
  S("kapi", "", "Kapı açık, {h} yok. Terlikler yerinde değil.",
    ["Mahalleye yaz", null, "On bir kişi aynı anda baktı. Cemil berber koltuğuna oturtmuş, saçını tarıyordu.", "a4 i3 m-2 v1"],
    ["Sokağı ara", ["sokak", 3], "Bakkalın önündeydi; bir tabure vermişler. \"Eve gidiyorum,\" dedi. Hangi eve, onu ikiniz de sormadınız.", "a6 e-6 y3", "Yarım saat sürdü. İskelede buldun, memleketin vapurunu soruyordu. Yokmuş.", "a5 e-14 m-6 v-3"],
    ["Bundan sonra kilitle", null, "Kilitledin. O gece kapının kolunu iki kere yokladı. İkincisinde açtın, birlikte yürüdünüz.", "e-8 a3 y5"]),
  S("foto", "", "Bir ayakkabı kutusu dolusu fotoğraf. {h} birini kaldırdı: \"Bu kim?\" Sensin.",
    ["\"Benim\"", null, "Fotoğrafa baktı, sana baktı. \"Büyümüşsün,\" dedi.", "a9 y4 m2"],
    ["Sen sor: \"Kim?\"", null, "Kırk dakika anlattı; yedi yaşındaki seni. Hiç bilmediğin iki şey öğrendin. İkisi de sana benziyor.", "a10 y5 m5"],
    ["Kutuyu kaldır", null, "Kaldırdın. Akşam yine masadaydı. Kutunun ayağı yok; onun var.", "a-3 m-2"]),
  S("altkat", "", "Alt kat geldi: gece yürüyüşünün sesi varmış. {h} odanın kapısında, duyuyor.",
    ["\"Yürüyor,\" de. O kadar", null, "Alt kat başını eğdi. Ertesi gün bir tabak aşure çıktı; tabağın altında bir kâğıt: \"Yürüsün.\"", "i2 a6 m4"],
    ["Yere bir yolluk ser · ₺90", null, "Yolluk uzun, yol kısa. Gece adımları artık halıdan; alt kat uykuya, o yola alıştı.", "p-90 v3 i2"],
    ["Özür dile", null, "Diledin. {h} odaya döndü, terliğini çıkardı, bir hafta çorapla yürüdü. Çorap daha sessiz; sessizlik daha ağır.", "a-5 i2 m-4"]),
  S("aksam", "", "Üç aydır bir akşamın olmadı. Aynada biri var: yorgun, sakin, sen.",
    ["Komşudan bir akşam iste", null, "Müzeyyen Teyze geldi, \"Git,\" dedi. Sahilde iki saat yürüdün. Döndüğünde ikisi iskambil oynuyordu; seni fark etmediler.", "m12 e10 a3"],
    ["Kardeşine yaz", ["karizma", 4], "\"Pazarları benim,\" yazdı. O pazar geldi. Öbür pazar da geldi. Yazdığına kendi de şaşırmış.", "m9 e6", "\"Bu ara çok yoğunum,\" yazdı. Üç nokta koydu. Noktalar yoğun değildi.", "m-5"],
    ["Devam et", null, "Ettin. Kimse alkışlamadı. {h} uyurken elini tuttu, uyanınca bıraktı.", "y6 e-5 a5"]),
];
/** And while they live somewhere else. `need`: which of the three it is. */
export const BAKIM_UZAK: Sahne[] = [
  S("gunluk", "bakici", "Sevim Hanım bugün dört kelime yazmış: \"Yedi, güldü, uyudu, sordu.\"",
    ["Akşam ara", null, "Açtı, \"Kim?\" dedi. Adını söyledin. \"Biliyorum,\" dedi, \"öyle sordum.\"", "a8 y3"],
    ["\"Neyi sordu?\"", null, "\"Ne zaman geleceğinizi.\" Bir de nokta koymuş; Sevim Hanım nokta koymazdı.", "a3 m-5"],
    ["Bir fotoğraf yolla", null, "Çerçeveletmiş. Televizyonun üstünde duruyorsun; altyazılar çenene denk geliyor.", "a7 m4"]),
  S("zam", "bakici", "Sevim Hanım zam istiyor. Haklı. Rakamı söylerken sesi seninkinden utangaç.",
    ["Fazlasını ver · ₺120", null, "Ertesi günün mesajı beş kelimeydi. Beşincisi \"sağ olun\".", "p-120 y4 v4"],
    ["\"Yılbaşında bakalım\"", null, "\"Olur,\" dedi. Günlük o ay iki kelimeye indi: \"Yedi, uyudu.\"", "v-3 m-2"]),
  S("resim", "yurt", "Yurttan bir zarf: suluboya. {h} kursa yazılmış. Resimde bir ev var, kapısında sen; boyun evden uzun.",
    ["Duvara as", null, "Astın. Misafirler \"kim yaptı?\" diye soruyor. Söyleyince bir daha bakıyorlar.", "m8 a6"],
    ["Bir kutu boya yolla · ₺35", null, "Öbür ay üç resim geldi. İkisi deniz, biri yine sen; bu sefer boyun ölçülü.", "p-35 a10 m5 v2"]),
  S("pazar", "yurt", "Ziyaret pazarı. {h} saat ondan beri bankta oturuyormuş; ziyaret ikide.",
    ["Ara, yarım saat konuş", null, "Bankın yanındakine telefonu uzattı: \"Bu da benimki.\" Yanındaki de kendininkini anlattı.", "a7 y3"],
    ["Bir koli yolla · ₺60", null, "Kolinin içinden önce terlik çıktı, sonra lokum. Lokum bir saatte bitti; terlikler dağıtıldı.", "p-60 a6 m3"],
    ["\"Öbür ay\" de", null, "\"Olur,\" dedi. Bank soğukmuş; onu hemşire söyledi.", "a-7 m-6"]),
  S("insan", "kardes", "{kar} yazmış: \"Ben de insanım.\" Altında üç nokta, onun altında bir saat sessizlik.",
    ["Bir hafta sen bak: git", null, "Gittin. Yedi gün, yedi çorba. Dönüşte {kar} kapıda sarıldı; sarılması bir haftalıktı.", "a12 v5 y8 e-20 p-160 k14"],
    ["Bu ay iki katını yolla", null, "Para geldi, nokta geldi. Üç nokta bire indi.", "k6 !iki"],
    ["\"Haklısın\"", null, "\"Biliyorum,\" yazdı. İkiniz de haklıydınız; bu hiçbir işe yaramadı.", "k-2 m-3"]),
];
export const BAKIM_SON = "{h} odasını topladın. Gece lambası hâlâ yanıyor; söndürmek için daha vakit var.";

// ---- a child who comes with a bag and a stone -------------------------------------------------------------------------------------------------------------------------------------------
export const YUVA = {
  grup: "Koruyucu aile", not: "Bir çocuğun odası boş kalmasın diye doldurulan uzun bir form. Bir yıl koruyucu aile olunur; sonra, herkes isterse, evlat edinilir.",
  basvur: "Formu aldın: on dört sayfa. Son sayfada tek soru vardı: \"Neden?\" Üç satır yer bırakmışlar.",
  randevu: "Başvurunuz alındı. {t} günü, saat ikide evinizi göreceğiz. Temizlik yapmayın; yapacaksınız, biliyoruz.",
  olumsuz: "Dosyanız altı ay sonra yeniden değerlendirilecek. Sebep: {ne}. Kapımız açık; formumuz da.",
  kurs: "Cumartesi on birde eğitim var. Sekiz aile, sekiz sandalye. Kalem getirin.",
  bekle: "Dosyanız tamam. Telefonunuzu açık tutun; ne zaman, bilmiyoruz.",
  destek: "Koruyucu aile desteği yattı: {tl}.",
};
/** {c} the child's name, {yas} how old. */
export const YUVA_AN: Record<"ziyaret" | "kurs" | "telefon" | "tanis" | "geldi" | "karar", Sahne> = {
  ziyaret: S("ziyaret", "", "İki kişi geldi: biri yazıyor, biri bakıyor. Bakan buzdolabını açtı, yazan gülümsedi. Bütün dolapların hayatlarının sınavında.",
    ["Evi olduğu gibi göster", null, "Gıcırdayan kapıyı da gösterdin. \"Çocuklar gıcırtıyı sever,\" dedi yazan. Yazmadı bunu.", "m2 !bak"],
    ["Çay koy, anlat", ["karizma", 4], "Bakan oturdu, yazan kalemi bıraktı. Yirmi dakika çocukluğundan konuştunuz; üçünüzün de aynı bisikleti varmış.", "m5 !iyi !bak", "Çay demini almamıştı. \"Biz de heyecanlanıyoruz,\" dedi bakan.", "m1 !bak"],
    ["Boş odayı göster", null, "Oda boş değildi: perdeyi dün akşam asmışsın. Bakan perdeye dokundu, yazan bir şey yazdı, altını çizdi.", "y3 !iyi !bak"]),
  kurs: S("kurs", "", "Sekiz sandalye, sekiz aile, bir soru: \"Gece ağlarsa ne yaparsınız?\" Kimse ilk konuşan olmak istemiyor.",
    ["\"Yanına otururum\"", null, "Eğitmen tahtaya hiçbir şey yazmadı. \"Doğru cevap yok,\" dedi. \"Ama bu ona benziyor.\"", "y5 m3 !gecti"],
    ["\"Ben de ağlarım\"", null, "Güldüler. Sonra susup düşündüler. Üç aile not aldı.", "m6 y3 !gecti"],
    ["Not al, sus", null, "Dört sayfa. Eve gelince okudun: yarısı \"sabır\", öbür yarısı aynı kelime, daha büyük.", "y2 !gecti"]),
  telefon: S("telefon", "", "Kayıtlı olmayan bir numara. \"{yas} yaşında,\" dedi kadın. \"Adı {c}. Az konuşur, çok bakar.\" Oturdun; ayakta olduğunu o zaman fark ettin.",
    ["\"Biraz daha zaman\"", null, "\"Elbette,\" dedi. Kapatınca ev çok sessizdi; perde sana baktı.", "m-4 !sonra"],
    ["\"Ne zaman gelelim?\"", null, "\"Yarın,\" dedi. O gece uyumadın. Bir oyuncakçının vitrinini ezberledin.", "m10 y4 !tanis"]),
  tanis: S("tanis", "", "Bir oyun odası, küçük sandalyeler. {c} seni görmedi; gördü ama söylemedi. Yerde bir yapboz var, bir parçası eksik.",
    ["Yere otur, yapboza bak", null, "On dakika konuşmadınız. Sonra eksik parçanın yerini gösterdi: \"Burası pencere.\" Pencereden biraz baktınız.", "c8 m6"],
    ["Adını söyle, bekle", null, "Bekledin. \"Benimki {c},\" dedi en sonunda, sen bilmiyormuşsun gibi. Bilmiyormuş gibi yaptın.", "c7 m5"],
    ["Mukavvadan bir parça kes", ["zihin", 4], "Uymadı. Ama pencereye perde oldu. \"Daha iyi,\" dedi.", "c12 m8", "Uymadı. \"Olsun,\" dedi, seni teselli etti. {yas} yaşında.", "c9 m6"]),
  geldi: S("geldi", "", "Kapıda bir sırt çantası; içinde bir pijama, bir diş fırçası, bir taş. \"Taş benim,\" dedi {c}.",
    ["\"Taşın yeri neresi olsun?\"", null, "Düşündü. Pencerenin önü. Taş oraya kondu; ev o an biraz ağırlaştı, yerine oturdu.", "c10 j8 m12"],
    ["Odayı göster, kapıyı açık bırak", null, "İçeri girdi, kapıyı kapattı, sonra biraz açtı. O aralık gece boyunca ışık verdi.", "c8 j9 m11"],
    ["Makarna yap", null, "İki tabak yedi. Üçüncüde uyudu, çatal elinde. Çatalı almaya kıyamadın.", "c9 j7 m11 h-15"]),
  karar: S("karar", "", "Bir yıl oldu. Hâkim kalın gözlüğünün üstünden sana değil {c}'ye sordu: \"Orası mı?\" {c} önce sana baktı, sonra ayakkabısına, sonra yine sana.",
    ["Bekle, sen karışma", null, "\"Orası,\" dedi {c}. \"Taşım da orada.\" Hâkim bir şey yazdı. En kısa karar, en uzun cümle.", "c12 j10 m16 y8 !evlat"],
    ["Elini uzat", null, "Tuttu. Hâkim gözlüğünü sildi. \"Bu da bir ifade,\" dedi, tutanağa öyle geçti.", "c14 j9 m16 y8 !evlat"]),
};
export const YUVA_ADI: Record<"k" | "e", string[]> = { k: ["Defne", "Zeynep", "Masal", "Nehir", "Elif Su", "Duru"], e: ["Umut", "Yusuf", "Ali", "Deniz", "Mert", "Toprak"] };

// ---- who gets what ----------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** For whoever is sixty-five and has nothing coming in (sim/family/vefa.ts); the amounts are those of the first half of 2017 (docs/social-engine/BALANCE.md). */
export const YAS65 = {
  grup: "Altmış beş aylığı", not: "Necdet formu çekmeceden çıkardı. \"Utanacak bir şey yok,\" dedi. \"Sıra numarası bile yok.\"",
  verdi: "Dilekçeyi verdin. \"Vakıftan iki kişi gelir, buzdolabına bakar,\" dedi Necdet. \"Alınma; herkesinkine bakıyorlar.\"",
  oldu: "Vakıf: aylığınız bağlandı, ayda {tl}. İki kişi buzdolabınızı hâlâ konuşuyor.",
  olmadi: "Vakıf: başvurunuz uygun bulunmadı: {neden}. Buzdolabınız uygundu.",
  bitti: "Vakıf: durumunuz düzeldiği için aylığınız durduruldu. Sevinenlerin arasında biz de varız.",
};
export const VASIYET = {
  grup: "Vasiyet", not: "El yazısıyla, tarihiyle, imzasıyla geçerli. Saklı pay kimseden alınamaz; gerisi senin.",
  yaz: "Kâğıdı aldın. En üste tarihi yazdın, altına \"ben\" yazdın; en zor kelime oydu.",
  esit: "Herkese eşit", hayvan: "Evdeki hayvan", soz: "Son satır",
  oldu: "Zarfı yapıştırdın. Avukat Selim Bey üstüne bir numara verdi; hayatının en düzenli kâğıdı oldu.",
  /** One last line, to be read out. */
  satir: ["\"Çiçekleri sulayın. Gerisi olur.\"", "\"Borcum yok. Olan varsa çay içtik sayın.\"", "\"Kavga etmeyin. Edecekseniz oturarak edin.\"", "\"İyi yaşadım. Üç gün hariç; onları da siz bilmezsiniz.\"", "\"Televizyon kimin olursa olsun, sesi kısık olsun.\""],
  okundu: "Zarf açıldı. Son satırda şu yazıyordu: {soz}",
  hayvana: "{n} kapıyı açtı, mamayı da minderi de aldı. Zarfta öyle yazıyordu.",
  alt: "Evdeki hayvanı alt kattan Müzeyyen Teyze aldı. \"Alışırız,\" dedi. Kim kime, söylemedi.",
};

// ---- the birthdays that end in a nought, or nearly --------------------------------------------------------------------------------------------------------------------------------------------
export const YASLAR: Record<number, Sahne> = {
  30: S("otuz", "", "Otuz. Aynadaki aynı, ışık başka. Telefonda bir uygulama artık seni \"30-44\" diye çağırıyor; kırk dörtle aynı odadasın.",
    ["Yirmi dokuzum de", ["maske", 3], "Dedin. Kimse inanmadı ama herkes gülümsedi; yirmi dokuz bu demekmiş.", "m6 t1", "\"Yine mi?\" dedi biri. Geçen yıl da öyleymişsin.", "m3"],
    ["Bir liste yap", null, "Yedi madde. Üçü geçen yılın listesinden. İkisinin üstünü çizdin: birini yapmışsın, birini istemiyormuşsun.", "m4 y4"],
    ["Uyu, geçer", null, "Uyudun, geçmedi. Sabah da otuzdun ama biraz daha alışmıştın.", "e8"]),
  40: S("kirk", "", "Mönüyü kolunun sonuna kadar götürdün. Yazı hâlâ küçük. Yazı aynı; kolun kısa.",
    ["Gözlükçüye git · ₺140", null, "Dünya kenarlarına kavuştu. Yaprakların tek tek olduğunu unutmuşsun. Aynaya da baktın; ona hazır değildin.", "p-140 m5 !gozluk"],
    ["Işığı aç, mönüyü uzat", null, "Lambanın altında mönüyü okuyan üç kişiydiniz. Tanıştınız: kırk, kırk iki, kırk bir.", "m3 y1"],
    ["\"Ne varsa ondan\"", null, "İşkembe varmış.", "m-2 h-20"]),
  45: S("bel", "", "Eğildin, düşen kalemi aldın, kalktın. Kalkarken bir ses geldi. Kalemden değil.",
    ["Yere uzan, bekle", null, "Tavanı ilk defa bu kadar inceledin. Köşede bir leke var; şekli Konya. Kırk dakika sonra ikiniz de rahattınız.", "e-4 m2 !bel"],
    ["Bir gün izin ver kendine", null, "Sıcak su torbası, battaniye, eski bir film. Bel sustu. Film konuşmaya devam etti, dinledin.", "m6 e8"],
    ["Bir şey olmadı", ["irade", 5], "Olmadı dedin, olmadı. Gece bir ara oldu.", "m3", "Oldu. Üç gün merdivenleri yan çıktın; Cemil \"yengeç\" dedi.", "s-6 m-4 !bel"]),
  50: S("elli", "", "Elli. Nuri Amca sokakta \"genç\" diye seslendi. İlk defa alaysız geldi.",
    ["Yanına otur", null, "Oturdun. \"Ben ellimde ağaca çıkmıştım,\" dedi. İkiniz ağaca baktınız. Ağaç biraz geri çekildi.", "m7 y4"],
    ["Bir ağaç dik · ₺25", null, "Parkın kenarına bir ıhlamur. Boyu dizinde. \"On yıla gölge yapar,\" dedi görevli. On yılı bu sefer uzun bulmadın.", "p-25 y7 m6 !agac"],
    ["Kontrol için gün al", null, "Üç tüp kan, bir liste, bir nasihat. Liste temiz çıktı; nasihati cebine koydun.", "s4 m3"]),
  60: S("altmis", "", "Altmış. Vapurda biri sana yer verdi. Teşekkür ettin, oturdun, sonra ayağa kalktın, sonra yine oturdun.",
    ["Otur, denize bak", null, "Martılar aynı. Bir simit aldın, yarısını attın. Yarısını almadılar; onlar da yaşlanmış.", "m8 y5"],
    ["Yeri bir çocuğa ver", null, "Çocuk oturdu, bacakları sallandı. Annesi \"{teyzeye} teşekkür et\" dedi. Kelimeyi ilk defa sevdin.", "m9 y4"],
    ["Bir sonraki vapuru bekle", null, "Bir sonrakinde de yer verdiler. İkincide daha kolay oturdun.", "m3 e4"]),
};
/** Every ten years somebody finds everybody: at twenty-eight, thirty-eight, forty-eight, fifty-eight. {k} how many years it has been. */
export const LISE = S("lise", "", "Lise grubundan: \"{k} yıl olmuş, cumartesi.\" Eklenen fotoğrafta otuz dört kişi var. Ön sırada, solda, saçı çok olan sensin.",
  ["Git", null, "Yirmi iki kişi geldi, on altısını tanıdın, on dördü doğruydu. Matematikçi de gelmiş; hepinizin notunu hatırlıyor.", "m9 e-8 p-40 t2 !lise"],
  ["Git, biraz abart", ["maske", 4], "\"İthalat,\" dedin. Üç kişi kartını istedi, biri iş teklif etti. İthal ettiğin tek şey bu cümleydi.", "m8 i3 p-40 t3 !lise", "\"İthalat\" dedin. Karşındaki gümrükteymiş.", "m-4 t1 p-40 !lise"],
  ["\"Selam söyleyin\"", null, "Söylemişler. Fotoğraf geldi: ön sırada, solda, bir boşluk bırakmışlar.", "m-2 y2"]);
