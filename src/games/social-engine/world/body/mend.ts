// The way out of it, and who stands along it: those who have noticed, what is owed at the back door, the desk one is sent to, three weeks behind a glass
// door, a ring of chairs on a Thursday, the numbers that mean something, the morning after a bad night; three neighbours from whom nobody would have
// thought it; and, a year on, somebody who rings at three in the morning. The letters are those of world/body/habits.ts; {es}, {kim}, {patron}, {n} and {ad}
// are filled in by sim/body/habit.ts. Everybody here is grown up; nobody is laughed at; and nothing is ever said about how much, how, or where from.
import type { Tale, Way } from "../crime/nizam.ts";

const T = (id: string, text: string, ...ways: Way[]): Tale => ({ id, text, ways });

// ---- those who have noticed ------------------------------------------------------------------------------------------------------------------------------
export const SUPHE: Record<"es" | "anne" | "patron", Tale[]> = {
  es: [
    T("es1", "{es} kapıyı kapattı, sandalyeyi çekti. \"Dün gece saat kaçtı?\" dedi. Saati biliyordu.",
      ["Anlat", null, "Uzun sustu. Sonra \"Kaç zamandır?\" dedi, sonra \"Yarın birlikte gidelim.\" İki cümlenin arasında bir evlilik durdu, bekledi, oturdu.", "m-4 y3 h-6 !bildi"],
      ["\"İşte kaldım\"", ["maske", 4], "\"Peki,\" dedi. İnandı mı, inanmaya mı karar verdi, ayırt edilmiyor.", "!yalan", "Montunu gösterdi: kuruydu. Dışarıda yağmur vardı.", "h-14 !patladi"],
      ["\"Sorguya mı çekiliyorum?\"", null, "\"Hayır,\" dedi, ışığı kapattı. Karanlıkta soru daha büyük durdu.", "h-7 m-3 !kizdi"]),
    T("es2", "Çamaşırları ayırıyordu. Cebinden bir şey çıkardı, masaya koydu. İkiniz de ona baktınız; o size bakmadı.",
      ["Anlat", null, "Anlattın. {es} bir kere araya girdi: \"Yemek yedin mi bugün?\" Yememiştin.", "m-3 y3 h-4 !bildi"],
      ["\"Arkadaşın\"", ["maske", 5], "\"Arkadaşına söyle,\" dedi, \"cebini kendi boşaltsın.\" Bir gün kazandın.", "!yalan", "\"Hangi arkadaşın?\" Ad bulamadın. Bütün arkadaşların o an başka yerdeydi.", "h-14 !patladi"],
      ["Al, cebine koy", null, "Geri koydun. Çamaşır makinesi çalıştı; uzun programda.", "h-9 m-4 !kizdi"]),
  ],
  anne: [
    T("anne1", "Annen aradı. \"Sesin başka geliyor,\" dedi. \"Yemek yiyor musun?\" İkinci soru birincinin kılığına girmişti.",
      ["Anlat", null, "Uzun bir sessizlik; arkada saat işliyor. \"Ben o telefonu niye alıyorum,\" dedi, \"sen ara diye.\"", "m-2 y4 !bildi"],
      ["\"Üşüttüm anne\"", ["maske", 3], "\"Ihlamur iç,\" dedi. Kapatınca kendi de içti; sana inanmanın yarısı buydu.", "!yalan", "\"Üşütünce burnun çekilir senin,\" dedi. Burnun çekilmiyordu.", "!patladi"],
      ["\"İşim var, sonra ararım\"", null, "Sonra aramadın. O da saydı; saymayı o öğretmişti sana.", "m-3 !kizdi"]),
  ],
  patron: [
    T("patron1", "{patron} kapıyı kapattı. \"İki haftadır sabahları gelen sen değilsin,\" dedi. \"Olan kim, bilmiyorum; seni özledik.\"",
      ["Anlat", null, "Kalemi bıraktı. \"Benim de bir kardeşim vardı,\" dedi. Bir form uzattı: izin. Sebep hanesini kendi doldurdu: \"sağlık\".", "m2 y2 !bildi"],
      ["\"Mevsimdendir, geçer\"", ["maske", 5], "\"Geçsin,\" dedi, takvime baktı. Takvim artık seni de sayıyor.", "!yalan", "\"Hangi mevsim?\" dedi. Söylediğin mevsim iki ay önceydi. Bir daha gülmedi.", "n-10 !patladi"],
      ["\"İşimi yapıyorum\"", null, "\"Yarısını,\" dedi. Yarısını çizdi, imzaladı.", "n-6 !kizdi"]),
  ],
};
/** Later on, from whoever has been told. {n}: the days. */
export const SORAN: Record<"iyi" | "kaydi", Tale[]> = {
  iyi: [
    T("kac", "\"Kaç oldu?\" dedi {kim}. Sayıyı biliyordu; senden duymak istiyordu.", ["\"{n}\"", null, "\"{n},\" dedi o da. İki kişi söyleyince sayı yerinden kalkmıyor.", "m4 l3 k-6"], ["\"Sayma şunu\"", null, "\"Saymıyorum,\" dedi. Parmaklarını masanın altına indirdi.", "l-1"]),
    T("corba", "{kim} bir tencereyle geldi. \"Fazla yapmışım,\" dedi. Tencere dört kişilikti; o yalnız geldi.", ["Birlikte yiyin", null, "Konuşmadınız. Kaşık sesi, konuşmaktan daha düzgün bir şeymiş.", "m4 l4 k-5 !yedi"], ["\"Aç değilim\"", null, "Tencere kaldı, {kim} gitti. Gece ikide tencere haklı çıktı.", "l-2 !yedi"]),
    T("yuruyus", "{kim} ayakkabısını giymiş, kapıda. \"Yürüyoruz,\" dedi. Soru işareti yoktu.", ["Yürü", null, "Rıhtımın sonuna kadar gittiniz, sonu varmış. Dönüşte konuştunuz; martılardan.", "m5 l3 k-7 e-6"], ["\"Bugün olmasın\"", null, "\"Yarın aynı saatte,\" dedi. Ayakkabısını çıkarmadan gitti.", "l-1"]),
  ],
  kaydi: [
    T("yine", "\"Yine mi?\" dedi {kim}. Kızmadı; keşke kızsaydı.", ["\"Yine. Yarın yeniden\"", null, "\"Yarın bugündür,\" dedi, ceketini aldı. Nereye gittiğinizi sormadın; perşembeymiş.", "m2 l2 k-8 !perse"], ["\"Bırak peşimi\"", null, "Bıraktı. Peşin sessiz kaldı.", "m-4 l-6"]),
    T("sus", "{kim} hiçbir şey sormadı. Çayı koydu, şekeri iki attı; sen tek içersin. Aklı başka yerdeydi.", ["\"Kaydım\"", null, "\"Biliyorum,\" dedi. Şekeri kaşıkla geri aldı. Alınabiliyormuş.", "m3 l3 k-6"], ["Çayı iç, sus", null, "Şekerliydi. İçtin.", "l-1"]),
  ],
};

// ---- the back door writes things down ----------------------------------------------------------------------------------------------------------------------
export const BORC = {
  yaz: ["\"Yazalım,\" dedi. Yazacak bir şey çıkarmadı; aklına yazdı. Akıldaki yazı silinmez.", "Para uzatmadın. \"Olur,\" dedi adam, hiç olmayacak bir sesle."],
  mesaj: ["\"Hesap kabardı.\" Selam yok. Selam parayla.", "\"Unuttun mu?\" Altında bir resim: kendi kapın."],
  yol: T("borc", "İki kişi. Biri konuşuyor, biri bakıyor. Bakan daha pahalı. \"{borc},\" dedi konuşan.",
    ["Öde", null, "Saydı. İkinci kere saydı. \"Görüşürüz,\" dedi; görüşmemek için ödediğini anlamadı.", "!ode"],
    ["\"Haftaya, tamamı\"", ["karizma", 5], "\"Haftaya,\" dedi konuşan. Bakan başını iki yana salladı: haftaya o da gelecek.", "!ertele", "Bakan ilk kez konuştu. Kısaydı, elleriyle.", "s-9 m-7 !ertele"],
    ["\"Bir işinizi görürüm\"", null, "Bir çanta, bir adres, bir gece. Çantanın içi sorulmadı; ağırlığı cevaptı.", "m-4 y-4 H9 !tasidi"],
    ["\"Vurun bakalım\"", null, "Vurdular. Yarısı silindi, yarısı duruyor. Kaldırımdan kalkarken hangi yarısı olduğunu sormadın.", "s-14 m-9 e-20 !yari"]),
};

// ---- the desk, and three weeks behind a glass door ---------------------------------------------------------------------------------------------------------
export const POLI = {
  sabah: T("sabah", "Bugün saat onda bir randevun var: karşı yaka, üçüncü kat, \"Bağımlılık Polikliniği\". Kâğıdı üç kere katlamışsın.",
    ["Git", null, "", "!gitti"], ["\"Bugün olmaz\"", null, "Kâğıdı dördüncü kere katladın. Dörde katlanan kâğıt atılmaz; on gün sonrasına yazdılar.", "m-3 !ertelendi"]),
  oda: T("oda", "Koridorda altı kişi, altısı da yere bakıyor. Kapı açıldı. \"Sıra sizde,\" dedi Dr. Levent, \"yere bakmak burada da serbest.\" Dinledi, not almadı. \"İki yol var,\" dedi. \"İkisi de uzun, birinin kapısı var.\"",
    ["Evden, ilaçla", null, "\"İki haftada bir göreceğim sizi,\" dedi. \"Gelmediğiniz gün en çok gelmeniz gereken gündür. Onu da yazıyorum.\"", "m5 !ilac"],
    ["Yatış: yirmi bir gün", null, "Bavula ne konur diye sordun. \"Terlik,\" dedi. \"Bir de sıkılmayı becerecek bir kitap.\"", "m3 !yatis"],
    ["\"Biraz düşüneyim\"", null, "\"Düşünün,\" dedi. \"Ben buradayım. O da orada; o da düşünüyor.\"", "m-1 !dusundu"]),
  kontrol: T("kontrol", "Poliklinik günü. Bekleme odasında geçen seferki altı kişiden dördü var; diğer ikisini kimse sormuyor.",
    ["Git", null, "\"Uyku?\" dedi Dr. Levent. \"Var.\" \"Yemek?\" \"Var.\" \"O?\" \"Var. Ama daha az konuşuyor.\" Yazdı.", "m4 k-10 !geldi"],
    ["Bu seferlik atla", null, "Atladın. Akşam telefon çaldı: \"Sizi merak ettik,\" dedi bir ses. Merak edilmek zor geldi.", "m-2 !gelmedi"]),
  bitti: "\"Benden bu kadar,\" dedi Dr. Levent, \"yani senden bu kadar.\" Kapıya kadar geçirdi; orada çalışan kimse kimseyi kapıya kadar geçirmezmiş.",
};
/** The days behind it: on which day each of them comes. */
export const YATIS: { gun: number; t: Tale }[] = [
  { gun: 0, t: T("giris", "Bavulu açtılar. Tıraş losyonu gitti, kemer gitti, roman kaldı. Odada iki yatak, bir pencere. Öbür yatakta Vedat Usta: dolmuşçu, elli bir yaşında, üçüncü gelişi. \"Cam kenarı senin,\" dedi. \"Ben geçen sefer baktım.\"",
    ["\"Ne vardı?\"", null, "\"Otopark,\" dedi. \"Yirmi bir gün baktım; çıkınca oraya park ettim.\"", "m3"], ["Yat, duvara dön", null, "Duvarda önceki yatanların çentikleri vardı. En uzunu yirmi birdi.", "m-1"]) },
  { gun: 2, t: T("uc", "Üçüncü gece. Koridorda dört kişi terlikle yürüyor. Kimse kimseye nereye demiyor; koridor bir yere gitmiyor.",
    ["Beşinci ol", null, "Kırk tur attınız. Hemşire saydı: \"Kadıköy'den Bostancı.\" Kırk birincide uyku geldi.", "m4 e-6 k-8"], ["Hemşireyi çağır", null, "Geldi, oturdu, gitmedi. \"Bu gece en zoru,\" dedi. \"Yarın 'en zoru dündü' dersiniz.\" Dedin.", "m3 k-10"], ["\"Beni çıkarın\"", ["irade", 4], "\"Kapı açık,\" dedi hemşire. Açıktı. Baktın. Kapıya bakmak yetti.", "m3 k-6", "Kapıya kadar gittin. Güvenlik sana değil dışarıya baktı: \"Yağıyor,\" dedi. Yağıyordu. Döndün.", "m-2"]) },
  { gun: 6, t: T("grup", "Grup saati. On bir kişi, plastik sandalye. Soru aynı: \"Bugün ne hissediyorsunuz?\" Herkes \"iyiyim\" diyor. Psikolog tahtaya yazdı: iyiyim, bir duygu değildir.",
    ["\"Korkuyorum\"", null, "Tahtaya yazdı. On kişi daha aynı kelimeyi istedi; tahta yetmedi.", "m5 y3 !ogrendi"], ["\"Açım\"", null, "Güldüler. Psikolog da yazdı: \"Bu da bir duygu değil ama başlangıç.\"", "m3"]) },
  { gun: 10, t: T("ziyaret", "Ziyaret günü. Kapıda {gelen}. Elinde bir poşet, poşette mandalina; içeri mandalina girebiliyor.",
    ["Bahçeye çıkın", null, "Bankta oturdunuz, kabukları cebine koydu. \"Rengin gelmiş,\" dedi. Aynada bakmamıştın; baktın.", "m8 l6 k-6"], ["\"Beni böyle görme\"", null, "\"Nasıl görürsem öyle götürürüm,\" dedi. Poşeti bıraktı. Mandalinalar üç gün yetti.", "m2 l2"]) },
  { gun: 15, t: T("bahce", "Bahçede Vedat Usta fidan dikiyor. \"Her gelişimde bir tane,\" dedi. İki ağaç ve bir çukur var.",
    ["Çukuru tut, toprağı at", null, "Diktiniz. \"Üçüncü bu,\" dedi. \"Dördüncüyü sen dikme.\"", "m5 y3"], ["\"Ben de bir tane dikeyim\"", null, "\"Sen dikme,\" dedi, ciddi ciddi. \"Diken geri geliyor.\" Sonra güldü, sonra güldüğüne şaşırdı.", "m4"]) },
  { gun: 20, t: T("cikis", "Son gün. Bavul aynı, sen biraz ağırsın: dört kilo almışsın. Dr. Levent bir kâğıt uzattı: on dört telefon. \"En üstteki biziz,\" dedi. \"En alttaki sizsiniz. Kendinizi aramayı unutuyorsunuz.\"",
    ["Kâğıdı cüzdana koy", null, "Koydun. Cüzdan uzun zamandır ilk kez kalındı; içinde bir tek kâğıt vardı.", "m7 y2"], ["Vedat Usta'yla vedalaş", null, "\"Görüşmeyelim,\" dedi, elini sıktı. Bir insana söylenen en sıcak görüşmeyelimdi.", "m7 y2"]) },
];
/** Awake again on a ward one was carried into. */
export const TABURCU: Tale = T("taburcu", "Işık beyaz, tavan beyaz, önlük beyaz. \"Şanslıydınız,\" dedi doktor. \"Şans, ikinci kere sorulmayan bir şeydir.\" Masada iki kâğıt vardı.",
  ["Yatış kâğıdı", null, "İmzaladın. Elin titriyordu; imza yine senindi.", "m2 !yatis"], ["Poliklinik kâğıdı", null, "\"Beş gün sonra, saat onda,\" dedi. Kâğıdı üç kere katladın.", "m2 !randevu"], ["\"Ben iyiyim\"", null, "\"Bunu herkes ayakta söyler,\" dedi. Sen yatarken söylemiştin.", "m-3"]);

// ---- Thursday -------------------------------------------------------------------------------------------------------------------------------------------------
export const HALKA: { id: string; text: string }[] = [
  { id: "nail", text: "Şoför Nail anlattı: on bir yıl aynı durakta hiç inmemiş, çünkü durak bir birahaneye bakıyormuş. Geçen hafta inmiş. \"Yıkmışlar,\" dedi. \"Boşuna dolaşmışım.\"" },
  { id: "pervin", text: "Hemşire Pervin: \"Otuz yıl herkese baktım, kendime bir su veremedim.\" Biri kalkıp su verdi. Bardak elden ele geldi." },
  { id: "rifat", text: "Kasap Rıfat'ın sırası geldi, sustu. Üç dakika sustu. Herkes dinledi; güzel sustu." },
  { id: "nevin", text: "Emekli öğretmen Nevin yarım saat tebeşir tozundan söz etti. Sonra \"Tebeşir değildi,\" dedi. Kimse şaşırmadı; şaşırmamak buranın bir terbiyesi." },
  { id: "bos", text: "Bir kişi eksik. Sandalyesi duruyor. Kimse üstüne ceket koymadı." },
  { id: "yeni", text: "Yirmi dört yaşında biri gelmiş, ayakkabılarının burnu kapıya dönük oturdu. Çayını bitirdiğinde ayakkabıları da dönmüştü." },
  { id: "termos", text: "Termos bitti, konuşma bitmedi. Hasan Abi musluktan doldurdu; ılık su, herkes içti, biri \"demli\" dedi." },
  { id: "mum", text: "Dolmuşçu Vedat bir yılını doldurmuş. Poğaça getirmiş, üstünde mum. Üfleyen olmadı; bitene kadar yandı." },
  { id: "elektrik", text: "Elektrik kesildi. Karanlıkta herkes daha düzgün konuştu. Işık gelince herkes biraz utandı, kimse kalkmadı." },
  { id: "kahkaha", text: "Biri en kötü gününü anlatırken güldü. Bir kişi daha güldü. Sonra on iki kişi, niye olduğunu bilmeden. En kötü gün bir daha o kadar kötü anlatılamadı." },
];
export const HALKA_YOL: Way[] = [
  ["Söz al", ["irade", 3], "Söyledin. Sesin ikinci cümlede kendini buldu. Biri not almış; notu sana verdi: \"{cevap}\"", "m6 y3 !cevap", "Adını söyledin, gerisi gelmedi. \"Adı da yeter,\" dediler. Yetti.", "m3 !cevapsiz"],
  ["Dinle", null, "Dinledin. Bir cümle eve kadar seninle geldi: \"{cevap}\"", "m4 y1 !cevap"],
  ["Bardakları topla", null, "On iki bardak, bir leğen. Hasan Abi kuruladı. \"En iyi konuşma burada olur,\" dedi, musluğun başında.", "m4 y2 !kurula"],
];

// ---- numbers, and the morning after ----------------------------------------------------------------------------------------------------------------------------
export const GUNLER: Record<number, string> = {
  1: "Bir gün. Kimseye söylemeye değmez; aynaya söyledin.",
  7: "Yedi gün. Bir haftanın bütün günleri senden birer tane aldı.",
  30: "Otuz gün. Takvimin bir yaprağı bitti, arkasından sen çıktın.",
  90: "Doksan gün. O yaprakları atmadın; katladın, cüzdana koydun.",
  180: "Yüz seksen gün. İki mevsim, iki ceket, bir sen.",
};
export const YIL: Tale = T("yil", "Üç yüz altmış beş. Hasan Abi takvimi duvardan indirmiş, masaya koymuş. \"Bu kadar kâğıt,\" dedi, \"bir akşamda okunmaz. Birer birer okudun.\" Herkes sana bakıyor; söz sende.",
  ["Konuş", null, "Ne dediğini hatırlamıyorsun. Biri ağladı, biri not aldı, köşedeki yeni gelen ayakkabılarını çevirdi. En çok ona konuşmuşsun.", "m18 y10 i6 !yil"], ["\"Çay var mı?\"", null, "Güldüler. Çay vardı. O akşamın en uzun konuşması dört kelimeydi.", "m16 y8 i4 !yil"]);
export const KAYMA: Record<"ac" | "kizgin" | "yalniz" | "yorgun" | "yer" | "bilmem", [string, string]> = {
  ac: ["\"Açtım\"", "Aç mide kötü danışmandır. Mutfağa bir kâğıt astın: \"Önce ye.\""],
  kizgin: ["\"Kızgındım\"", "Kime kızdığını yazdın, sonra kâğıdı kızdığın kişiye değil çöpe verdin. İkisi de rahatladı."],
  yalniz: ["\"Yalnızdım\"", "Rehberi açtın, üç adın yanına yıldız koydun. Yıldızlar gece de açıkmış."],
  yorgun: ["\"Yorgundum\"", "Yorgunluğun yatağı var. Dün akşam onu yanlış adrese göndermişsin."],
  yer: ["\"Oradan geçtim\"", "Haritada bir sokağı çizdin. Üç dakika uzun yol; üç dakikaya ucuz."],
  bilmem: ["\"Bilmiyorum\"", "Bilmemek de bir cevap. Kahvaltı ettin; bilmeden de edilebiliyor."],
};
export const SABAH = "Sabah. Dünün üstünde duruyorsun. {n} günün vardı; o {n} gün gitmedi, arkada bekliyor. Sayı yeniden başladı, sen yeniden başlamadın. Ne oldu dün akşam?";

// ---- three from whom nobody would have thought it, and whoever rings at three --------------------------------------------------------------------------------------
export const KOMSU: Record<"okan" | "aylin" | "arif", { huy: string; adim: Tale[]; iyi: Tale; kotu: Tale; laf: [string, string] }> = {
  okan: {
    huy: "kumar",
    adim: [
      T("kravat", "Okan Bey kapıda, kravatı düzgün. \"Maaş gecikti,\" dedi, \"iki yüz lira, cumaya.\" Okan Bey bankacı. Bankanın maaşı gecikmez; ikiniz de biliyorsunuz.", ["Ver, sorma", null, "Cumaya getirdi. Kuruşu kuruşuna, elleri soğuktu. Getirmesi, getirmemesinden daha kötü göründü.", "p-200 !geri !eksi"], ["\"Neyi kovalıyorsun?\"", ["zihin", 4], "Kravatını gevşetti. \"Bir korner,\" dedi. \"Bir korner eksikti.\" Kapının eşiğine oturdu.", "l6 !arti", "\"Otobüsü,\" dedi, gitti. Otobüs yoktu o saatte.", ""], ["\"Bende de yok\"", null, "\"Tabii,\" dedi, üst kata çıktı. Üst katta da aynı cümleyi kurdu; duydun.", ""]),
      T("korner", "Gece iki. Martı'nın kapısında Okan Bey, telefonunun ışığında, tek başına tezahürat ediyor. Sessizce.", ["Yanına otur, maça bak", null, "İkinci lig, uzak bir ülke. \"Bu kaleci kim?\" dedin. Üç kuşak anlattı. Sonra sustu: \"Karımın doğum gününü bu kadar bilmiyorum.\"", "l5 !arti"], ["\"İyi geceler Okan Bey\"", null, "\"Geceler,\" dedi. İyisini saklamadı; vermedi.", "!eksi"]),
      T("araba", "Okan Bey'in arabası yok artık. \"Vapur daha güzel,\" diyor. Vapuru iskelede kaçırdı; koşmadı.", ["\"Bankaya beraber gidelim, adını listeye yazdır\"", ["karizma", 5], "Yazdırdı. \"Kendimi kendime yasakladım,\" dedi. Kâğıdı cebine koydu, eli cebinde kaldı.", "l8 !arti !arti", "\"Ne listesi?\" dedi. Herkes ne listesi olduğunu bilir; o en iyi bilir.", "l-2"], ["\"Perşembeleri bir yer var\"", null, "\"Bana göre değil,\" dedi. Perşembe akşamı muhtarlığın önünden iki kere geçti. Gören söyledi.", "l3 !arti"], ["Karışma", null, "Karışmadın. O da kendine karışmıyordu; bunu kimse yapmadı.", "!eksi"]),
    ],
    iyi: T("iyi", "Okan Bey çayı ısmarladı. Bozuk parayla, sayarak. \"Kırk gün,\" dedi. \"Maçları sonucundan okuyorum artık; hiçbirini beğenmiyorum.\"", ["Çayı iç", null, "Çay iyiydi. Para üstünü masada bıraktı; eli titremedi.", "m7 l12 y2 i2"]),
    kotu: T("kotu", "Okan Bey'in kapısına bir kamyonet yanaştı. İçeri bir şey girmedi; içeriden çıktı: televizyon, halı, buzdolabı. \"Yeniliyorum,\" dedi. Kamyonetin kapısında icra dairesinin adı yazıyordu.", ["Dolabın öbür ucundan tut", null, "Tuttun. \"Borcum var sana,\" dedi. Yoktu. \"Olsun,\" dedi, \"alışkanlık.\"", "m-6 l6"], ["Pencereden bak", null, "Baktın. Kamyonet dönerken buzdolabının kapağı açıldı; içi boştu, ışığı yandı.", "m-7"]),
    laf: ["Okan Bey maç sonuçlarını sabah gazetesinden okuyor, okuyunca da katlayıp kaldırıyormuş.", "Okan Bey'in duvarında televizyonun yeri kalmış, bir de gölgesi. Maçı gölgeden seyrediyor diyorlar; gülen olmamış."],
  },
  aylin: {
    huy: "sakin",
    adim: [
      T("kat", "Merdivende Aylin durdu, hangi kata çıktığını sordu. Dört yıldır aynı katta oturuyor.", ["Kapısına kadar götür", null, "Anahtarı üçüncüde buldu. \"Uyuyamıyorum da,\" dedi. Uyurken söylüyor gibiydi.", "l5 !arti"], ["\"Üçüncü kat\"", null, "\"Tabii ya,\" dedi, ikide indi.", ""]),
      T("cizim", "Aylin'in çizdiği evin merdiveni pencereye çıkıyormuş. Müteahhit aramış, gülmüş; Aylin de gülmüş, sonra kapıyı kilitlemiş.", ["\"Kutuyu görebilir miyim?\"", ["karizma", 4], "Gösterdi. Üç kutu, üç ayrı ad. \"Bir tanesi benim,\" dedi, hangisi olduğuna bakmadan.", "l7 !arti", "\"Ne kutusu?\" dedi, kutunun önüne geçti.", "l-3"], ["\"Güzel fikir, pencereden manzara vardır\"", null, "Biraz güldü. Gülmek de bir merdiven; pencereye çıkıyor.", "m2 l2"], ["\"Biraz dinlen\"", null, "\"Dinleniyorum,\" dedi. \"Dinlenmekten yoruldum.\"", "!eksi"]),
      T("ocak", "Aylin'in kapısı aralık. İçeride çaydanlık kapkara, ocak yanıyor, Aylin koltukta; adını üçüncüde duydu.", ["112'yi ara, yanında bekle", null, "Beklediniz. Ambulansta elini bırakmadı. \"Saat kaç?\" diye sordu; dört kere söyledin, dördüncüde inandı.", "l14 y3 e-15 !arti !arti"], ["Ocağı kapat, uyandır, konuş", ["karizma", 5], "Sabaha kadar oturdunuz. \"Azala azala bırakılırmış,\" dedi, \"doktorla.\" Numarayı sen çevirdin, o konuştu.", "l12 !arti", "\"Uykum var,\" dedi. Uykusu vardı; başka kimsesi yok gibiydi.", "m-3 !eksi"], ["Kapıyı çek, git", null, "Çektin. Yanık kokusu iki kat boyunca peşinden geldi. Sabah kapıyı Şükran Hanım açmış; sana bir şey sormadı, o daha kötüydü.", "m-9 y-4 !eksi"]),
    ],
    iyi: T("iyi", "Aylin kapıya bir plan asmış: Martı'nın terası, sandalyeler, bir asma. Merdiveni terasa çıkıyor. \"Yarım yarım azalttık,\" dedi, \"ben tam çıktım.\"", ["\"Asma tutar mı?\"", null, "\"Tutar,\" dedi. Elini tırabzana koydu; tırabzan da tuttu.", "m7 l12 y2 i1"]),
    kotu: T("kotu", "Aylin iki haftalığına annesine gitti, iki ay sonra döndü. Kapısında hâlâ o kâğıt: \"Çiçekler sulanacak.\" Çiçek yok; saksı var. Sana selam verdi, adını sordu.", ["Adını söyle, saksıya su ver", null, "Söyledin, verdin. Üç hafta sonra saksıdan bir ot çıktı. Ot da sayılır.", "m-3 y3 l3"], ["Kâğıdı kapıdan al", null, "Aldın. Merdivende bir an hangi kata indiğini düşündün.", "m-6"]),
    laf: ["Aylin'in çizdiği terasa üç sandalye çıkarılmış; dördüncüsünü Şükran Hanım yasaklamış.", "Aylin'in penceresinde ışık gündüz yanıyor, gece sönükmüş; postacı üç kere sormuş, üçünde de aynı cevabı almış: \"Kim?\""],
  },
  arif: {
    huy: "alkol",
    adim: [
      T("igne", "Arif Usta iğneye iplik geçiriyor. Dördüncü kez. \"Kumaş kaygan,\" dedi. Kumaş çuha.", ["İpliği sen geçir", null, "Geçirdin. \"Gözlük,\" dedi. Gözlüğü gözündeydi. Dolabın kapağını ayağıyla kapattı; içerden bir şişe sesi geldi, ikiniz de saate baktınız.", "l5 !arti"], ["\"Kolay gelsin usta\"", null, "\"Gelir,\" dedi. Kolay olan gelmedi.", ""]),
      T("paca", "Arif Usta bir paçayı dizden kesmiş. Müşteri gülmemiş. Usta da gülmemiş; dükkânı saat ikide kapatmış.", ["Müşteriyle sen konuş", ["karizma", 4], "\"Şort oldu işte,\" dedin. Adam düşündü, ağustostu, aldı. Usta sana bir gömlek dikti; düğmeleri düzgün sıradaydı.", "l8 i2 !arti", "\"Şort mu?\" dedi adam. Ocaktı.", "l3"], ["\"Usta, elin ne zamandır titriyor?\"", null, "\"Karım öldüğünden beri,\" dedi. \"Ondan önce de titriyordu ama o tutuyordu.\"", "y3 l6 !arti"], ["Duymamış ol", null, "Duymamış oldun. O da anlatmamış oldu.", "!eksi"]),
      T("kepenk", "Terzinin kepengi öğlene kadar kapalı. Arkadan bir ses geliyor; dikiş makinesi değil.", ["Kapıyı çal, çorba götür", null, "Açtı. Çorbayı içerken kaşık tabağa vurdu durdu; dinlediniz. \"Perşembe nedir?\" dedi sonunda. Söyledin.", "p-12 l9 y2 !arti !arti"], ["\"Doktorla bırakılır bu usta, birden değil\"", ["zihin", 4], "\"Birden bırakınca gördüğüm şeyleri anlatsam,\" dedi. Anlattı. Pazartesi polikliniğe gitti; sen de.", "l10 !arti !arti", "\"Doktor da içiyor,\" dedi. Doktor çay içiyordu.", "l1"], ["Kepengi aç, gürültü olsun", null, "Açıldı. Işık girdi, usta elini gözüne koydu. \"Kapat,\" dedi. Kapattın.", "m-2 !eksi"]),
    ],
    iyi: T("iyi", "Arif Usta iğneye ipliği ilk seferde geçirdi. Kimseye göstermedi; gördüğünü gördü. \"Yetmiş iki gün,\" dedi, dikişe devam etti.", ["Gömleğini düğmele, çık", null, "Beş düğme, beşi de yerinde. Kapıda arkandan \"Cebini genişlettim,\" dedi, \"anahtarlık koyarsın.\"", "m7 l12 y3 i1"]),
    kotu: T("kotu", "Terzinin camında bir kâğıt: \"Bugün yok.\" Kâğıt üç haftadır asılı; her gün doğru. Usta içeride, ışık kapalı, makinenin üstünde yarım bir ceket.", ["Kâğıdın altına bir şey yaz", null, "\"Yarın?\" yazdın. Ertesi gün altında başka bir el vardı, titrek: \"Bakarız.\"", "m-3 y3 l3"], ["Geç git", null, "Geçtin. Paçan bir santim uzundu; kısaltacak kimse yoktu.", "m-6"]),
    laf: ["Arif Usta iğneyi gözlüksüz takmış; dükkânda alkışlayan olmuş, usta kızmış, sonra bir daha takmış.", "Terzinin camındaki yarım ceketi soran çokmuş; kolu olmayan yanını kimse sormuyormuş."],
  },
};
export const YENI: Tale[] = [
  T("bir", "Saat üç. Telefon. Perşembeden, ayakkabıları kapıya dönük oturan Taylan. \"Uyandırdım mı?\" dedi. Uyandırmıştı.", ["\"Uyumuyordum\"", null, "Uyuyordun. On dakika musluk contası anlattın; nereden bildiğine kendin de şaşırdın. Geçti.", "m8 y6 e-10"], ["\"Neredesin?\"", null, "Söyledi. Yirmi dakika sonra oradaydın, üstünde pijama, elinde simit. Kimse komik bulmadı; sabah buldunuz.", "m9 y7 e-18 p-3"]),
  T("iki", "Taylan yine aradı. Bu sefer öğlen. \"Bir şey yok,\" dedi. \"Bir şey yokken de aranıyor mu?\"", ["\"En çok o zaman\"", null, "Kırk dakika bir şey olmadı. İkiniz de memnundunuz.", "m7 y4"], ["\"Çaya gel\"", null, "Geldi. Çayı üç şekerli içiyor. \"Şekere başladım,\" dedi; bu konuda bir şey söylemedin.", "m7 y4 p-3"]),
  T("uc", "Taylan otuzuncu gününde sana bir anahtarlık verdi. \"Bende iki tane oldu,\" dedi. Bir tane vardı.", ["Al, tak", null, "Taktın. Kapıyı her açışında iki kişi giriyorsunuz.", "m12 y6 i2"]),
];
/** The day of the test, for whoever is out on conditions. */
export const TAHLIL: Tale = T("tahlil", "Denetim günü. Bir form, bir kap, bir imza. Memur yüzüne bakmıyor; baktığını belli ediyor.",
  ["Ver", null, "", "!tahlil"], ["\"Bugün gelemem\" de", ["maske", 6], "\"Pazartesi,\" dedi memur, \"ama pazartesi ikinci kere.\"", "!erteledi", "\"Gelmemek de bir sonuçtur,\" dedi, yazdı.", "!tahlilyok"]);
