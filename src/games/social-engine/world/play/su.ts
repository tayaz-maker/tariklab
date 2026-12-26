// The water, the fair and the snow, in words: how far one swims and what lies under four metres of it, a towel and too much of the sun, a rowing boat for an
// hour, a basket on the grass; two weeks of lamps on the market place; and what is thrown when it has snowed. Nobody goes down alone: that is said
// every time it is asked. The small letters are those of world/crime/nizam.ts. It comes after the first screen (core/late.ts).
import type { Sahne } from "./oyun.ts";
import type { Way } from "../crime/nizam.ts";

const S = (id: string, need: string, t: string, ...ways: Way[]): Sahne => ({ id, ...(need ? { need } : {}), t, ways });

// ---- how far ----------------------------------------------------------------------------------------------------------------------------------------------------------------
/** One after another: what it is, how many metres, how hard the water makes it, what is said when it has been done. */
export const YUZUS: { ad: string; m: number; zor: number; oldu: string }[] = [
  { ad: "Merdivenin ucundaki halka", m: 25, zor: 0, oldu: "Halkayı tuttun. Halka paslı, sen değilsin." },
  { ad: "Kırmızı şamandıra", m: 100, zor: 1, oldu: "Şamandıraya elini koydun. Rıhtım uzaktan küçük; sen de rıhtımdan. Eşitlendiniz." },
  { ad: "İki şamandıra", m: 200, zor: 2, oldu: "İkincisinde bir martı oturuyordu. Yerini vermedi, yer açtı." },
  { ad: "Sikkale'nin taşları", m: 400, zor: 3, oldu: "Rıfkı yukarıdan bağırdı: \"Bilet!\" Mayonun cebinde yoktu. \"Olsun,\" dedi, \"yüzerek gelene bedava.\"" },
  { ad: "Kangele'den Sikkale'ye", m: 700, zor: 4, oldu: "Çıktığında rıhtımda dört kişi vardı, sonra on kişi. Kaptan Sami şapkasını çıkardı. Yusuf Reis bir şey demedi; o da çıkardı." },
];
export const YUZ_SOZ = { olmadi: ["Yarı yolda sırtüstü yattın, döndün. Deniz gücenmedi.", "Kolların \"yeter\" dedi. İkisi birden; nadir anlaşırlar."], son: "Bu kıyıda yüzülecek yer kalmadı. Rıfkı kulenin defterine yazdı: tarih, saat, adın. Altına da: \"yine bilet almadı\"." };
/** A towel. */
export const HAVLU = {
  not: "Rıhtımın sıcak taşları. Bir saat keyif, ikincisi inat.", krem: 14,
  iyi: ["Gözünü kapattın. Kulağında motor sesi, burnunda tuz, üstünde bir martının gölgesi; geçti.", "Bir saat hiçbir şey yapmadın. Zor işti, başardın."],
  kremli: "Beyaz beyaz kremlendin; mahallede kısa süreli bir hayalet söylentisi çıktı. Yanmadın.",
  yandi: "Kalkınca taşın izi sırtındaydı, güneşinki omzunda. Bu gece sırtüstü yatılmaz; yüzüstü de.",
  aci: ["Gömlek omzuna değdi. Gömlekten nefret ettin.", "Biri sırtına dostça vurdu. Dostluğunuz sarsıldı."],
  dovme: "Dövmen güneşte bir ton soldu. O da tatilde.",
};

// ---- what lies under it -------------------------------------------------------------------------------------------------------------------------------------------------------
export const DALIS = {
  ad: "Kulenin dibi", not: "Maske Rıfkı'dan, kendisi kayanın üstünde, elinde ip. \"Yalnız dalınmaz,\" dedi. \"Ben bakmıyorsam sen de bakmıyorsun.\"",
  kural: "Nefes tutma yarışı değil bu. Kulağın acırsa, başın dönerse çık. İp iki kere çekilirse çık. Kimse sormaz.",
  soru: ["Üç metre. Su yeşil, ışık çubuk çubuk iniyor. Kayaların arasında bir şey parlıyor; biraz daha aşağıda.", "Beş metre. Kulağında bir baskı var, yuttun, geçti. Parlayan şey bir adım daha ötede; hep öyle olur.", "Yedi metre. Ses yok. Kendi kalbin var. Rıfkı ipi bir kere oynattı: \"nasılsın\" demek."],
  yolda: "Yolun yarısında su soğudu.",
  cikti: ["Başını çıkardın, hava içtin. Rıfkı ipi topladı: \"Hâlâ sensin.\"", "Yukarı baktın, ışık vardı; ona gittin."],
  cekti: "Göğsün sıkıştı. İp gerildi: Rıfkı seni topladı, kayaya oturttu, havluyu omzuna attı. Kızmadı. Kızmaması daha kötüydü. \"Bugünlük deniz kapandı,\" dedi.",
};
/** What is found, by depth: how likely beside the others, what it is, what is said. */
export const BULUNAN: { id: string; en: number; ne: string; t: string; fx: string }[] = [
  { id: "midye", en: 0, ne: "Bir torba midye", t: "Kayadan bir torba midye söktün. Kaptan \"temiz suyun midyesi\" dedi, parasını verdi, üçünü yedi.", fx: "p18 m2" },
  { id: "gazoz", en: 0, ne: "1978 şişesi", t: "Bir gazoz şişesi. Üstünde 1978 yazıyor, içinde bir yengeç. Yengeç kirada; şişeyi bıraktın, adresini aldın.", fx: "m3" },
  { id: "terlik", en: 0, ne: "Tek terlik", t: "Tek bir terlik. Üç metreden, tek bir terlik. Rıfkı baktı, sessizce içeri girdi, öbür tekini getirdi. Yedi yıldır saklıyormuş.", fx: "m4 i1" },
  { id: "telefon", en: 1, ne: "Eski bir telefon", t: "Tuşlu bir telefon. Çalışmıyor. Bir gece kuruttun, açıldı: \"37 cevapsız arama: Annem.\" Bir hafta düşündün.", fx: "m1 y3" },
  { id: "anahtar", en: 1, ne: "Bir deste anahtar", t: "On iki anahtarlı bir deste. Karakola bıraktın. Memur Derya deftere yazdı: \"Denizden: anahtar.\" Üstünde de: \"Denizden: anahtar.\" Altında da.", fx: "i2 y2" },
  { id: "yuzuk", en: 2, ne: "Bir yüzük", t: "", fx: "" },
  { id: "saat", en: 2, ne: "Bir cep saati", t: "Kapağı midye bağlamış bir cep saati. Arka yüzünde bir vapurun adı. Halil Amca'ya gösterdin; oturdu. Uzun oturdu. \"Kaptanımındı,\" dedi. Saat artık onun; duruyor, ama onda duruyor.", fx: "y7 i4 m5" },
  { id: "tas", en: 2, ne: "Yazılı bir taş", t: "Üstünde harfler olan bir taş. Yerinden oynatmadın, muhtara söyledin. Bir ay sonra iki kişi geldi, bir iple çevirdi, bir tabela koydu: \"Dalınmaz.\" Yanına daldın.", fx: "i5 n2 y3" },
];
/** A ring that belongs to somebody: two ways with it. */
export const YUZUK = {
  soru: "İçinde ince bir yazı: \"{ad} · 1974\". O yıl mahallede bir {ad} var; hâlâ var. {n}.",
  yol: [["{n}'ye götür", "Parmağına olmadı; kırk yıl önce oluyormuş. Zincire taktı, boynuna astı. Konuşmadı, elini tuttu. Kapıdan çıkarken cebine bir avuç şeker koydu.", "y9 i4 m6"], ["Kuyumcuya bozdur", "Kuyumcu tarttı, içini okudu, sana baktı. Parayı masaya bıraktı, elini sıkmadı.", "p140 y-10 m-3"], ["Denize geri at", "Attın. Deniz \"emanet\" dedi, aldı.", "m-1"]] as [string, string, string][],
};

// ---- a boat for an hour ----------------------------------------------------------------------------------------------------------------------------------------------------------
export const SANDAL = {
  ad: "Sandalcı Dursun", alt: "Kangele'nin ucunda üç sandal: Umut, Umut 2 ve Yeter. Dursun durmaz, konuşur.",
  tl: 15, dalga: "\"Bugün olmaz,\" dedi Dursun. \"Yeter bile bağlı.\"", kapali: "Sandallar ters çevrilmiş, üstlerinde birer kedi. Nisanda çevrilirler; kediler de bilir.",
  kurek: ["Bir saat kürek. Dönüşte avucunda iki su toplaması, kafanda hiçbir şey.", "Kıyıdan uzaklaşınca mahalle bir oyuncak. Işıklar yandı; hangisi senin, buldun."],
  iyi: "Dursun kıyıdan bağırdı: \"Kolların yazılmış senin!\" İyi bir şey olsa gerek.", kotu: "Sandal iki kere kendi etrafında döndü. Dursun \"manzara için\" dedi.",
  acik: ["Kıyının sesi bitince deniz başlıyor. Misina kendi kendine kıpırdadı; sen de.", "İki saat, bir termos, bir misina. Balık vardı, söz yoktu; ikisi de iyiydi."],
  firtina: S("firtina", "", "Rüzgâr döndü. Birden. Kıyı aynı yerde ama su başka yere gidiyor. Kovada balık var, ağır.",
    ["Kovayı boşalt, küreklere asıl", null, "Balıklar bir an şaşırdı, sonra gitti. Sen de. Dursun iskelede elinde halatla bekliyordu; bağırmadı, halatı attı.", "e-16 m2 !bos"],
    ["Balığı bırakma, asıl", ["beden", 6], "Kolların titreye titreye getirdi. Hem kova hem sen. Dursun ikinizi de tarttı.", "e-24 m5 i1", "Bir dalga içeri girdi, kova gitti, kürek gitti. Kaptan Sami motorla geldi: \"Balık alınır, sen alınmazsın.\"", "e-26 s-6 m-5 !bos !kork"],
    ["Kıyıya el salla, bekle", null, "Kaptan Sami yirmi dakikada geldi. Hiç laf etmedi. Akşam bütün kıraathane biliyordu.", "i-1 m-1 !bos"]),
};
/** Two in a boat, two on the grass: the three moments of it, in the shape of an evening out (sim/play/gezi.ts). */
export const SANDALDA: Sahne[][] = [
  [S("sd1", "", "{o} sandala adım attı, sandal da ona adım attı. Bir an ikisi de karar veremedi.",
    ["Elini uzat", null, "Tuttu. Oturunca da bırakmadı; biraz geç fark ettiniz, biraz geç söylediniz.", "u2 m2"],
    ["\"Ağırlığını ortaya ver\"", ["zihin", 4], "Denge bilgisi verdin. Dinledi. Düşmedi. Romantik değildi ama kuruydu.", "u1 b1", "\"Orta neresi?\" dedi. Bir ayakkabı ıslandı. Ayakkabı suçsuzdu.", "u-1 m1"]),
  S("sd2", "", "Dursun ipi çözdü: \"Yeter'i verdim size. Yetmezse bağırın.\" {o} sana baktı: kürekler kimde?",
    ["İkisi de sende", null, "Sen çektin, {o} anlattı. Kıyı uzaklaştı, laf uzadı.", "e-6 u2 m1"],
    ["Birer tane", null, "Üç dakika kendi etrafınızda döndünüz. Dördüncü dakikada anlaştınız. O dördüncü dakika başka bir şeydi.", "e-3 u3 m3"])],
  [S("sd3", "", "Kıyının sesi bitti. {o} elini suya soktu, bıraktı öyle. \"Burada kimse bizi duymuyor,\" dedi.",
    ["Bir sırrını söyle", null, "Söyledin. Su aldı, götürdü. {o} \"bende kalsın\" dedi; suda da kalsın.", "u4 m3 y2"],
    ["Şarkı söyle", ["maske", 4], "Uzaktaki bir motor kornayla eşlik etti. {o} kahkahasını denize düşürdü.", "u3 m4", "Sesin suda daha uzağa gidiyormuş. Kıyıdan biri \"yeter!\" diye bağırdı; belki sandala.", "u1 m1"],
    ["Sus", null, "Sustunuz. Uzun. Kötü bir suskunluk olsa anlardınız.", "u2 m2 y1"]),
  S("sd4", "", "Bir karabatak dibinizde çıktı, baktı, daldı. {o} saymaya başladı: \"Bir… iki…\"",
    ["Sen de say", null, "Otuz dörtte çıktı. Bambaşka bir yerden. Alkışladınız; karabatak eğilmedi ama anladı.", "u2 m3"],
    ["\"Kırk\" diye bahse gir", null, "Otuz dört. Kaybettin; borcun bir çay, vadesi bu akşam.", "u3 m2 p-3"])],
  [S("sd5", "", "Güneş suya değdi. Değdiği yer önce turuncu, sonra {o}'nun yüzü oldu.",
    ["Bak. Ona", null, "Baktın. Fark etti. \"Güneş orada,\" dedi, parmağıyla. Parmağına bakmadın.", "u5 m4"],
    ["Fotoğraf çek", null, "Fotoğrafta güneş yanık, {o} karanlık, bir de senin parmağın var. İkiniz de sakladınız.", "u2 m3"]),
  S("sd6", "", "Dönüş. Akıntı size karşı, ışıklar yandı. {o} ceketinin yakasını kaldırdı.",
    ["Ceketini ver", null, "Verdin. İki ceket, bir kişi. Üşüdün; değdi.", "u4 m2 s-1"],
    ["Hızlı çek", null, "Terledin, geldiniz. Dursun saatine baktı: \"On dakika fazla.\" Almadı parasını. Anlamış.", "e-8 u2 m2"])],
];
export const CIMENDE: Sahne[][] = [
  [S("pk1", "", "Örtü serildi. Dört köşe, üç taş. Dördüncü köşe {o}'nun ayakkabısı.",
    ["Sepeti sen aç", null, "Kapağı açtın; {o} içine baktı, sana baktı. \"Bunları sen mi yaptın?\" Bir an düşündün, \"evet\" dedin. Kurabiye fırınındı.", "u2 m2"],
    ["\"Önce çay\"", null, "Semaver üfledi, sen üfledin, {o} üfledi. Çay en son oldu, en iyisi oydu.", "u3 m2"]),
  S("pk2", "", "Bir karınca sırası örtünün ortasından geçiyor. Yol eskiden onlarınmış.",
    ["Örtüyü kaydır", null, "Örtü bir karış sola. Karıncalar başlarını kaldırmadan devam etti. {o} \"kibarsın\" dedi.", "u3 y2"],
    ["Bir kırıntı bırak", null, "Dört karınca, bir kırıntı, büyük bir organizasyon. {o} ile iddiaya girdiniz; kırıntı kazandı.", "u2 m3"])],
  [S("pk3", "", "{o} sırtüstü yattı, buluta parmağını uzattı: \"Bu tavşan.\" Sana göre çaydanlık.",
    ["\"Tavşan\"", null, "Tavşan oldu. Beş dakika sonra ikiniz de çaydanlığı gördünüz; o da söylemedi, sen de.", "u2 m1"],
    ["\"Çaydanlık\"", null, "Yarım saat tartıştınız. Bulut dağıldı. Kanıt kalmadı; zafer de.", "u3 m3"],
    ["Yanına yat", null, "Gökyüzü ikinize birden baktı.", "u4 m3"]),
  S("pk4", "", "Yan örtüden bir top geldi, tam salatanın içine. Arkasından bir çocuk: \"Amca top!\"",
    ["Topu ver, salatayı da", null, "Çocuk ikisini de aldı. Anası bir tabak börek yolladı. Kârdasınız.", "m4 i1 u1 h-10"],
    ["\"Bir el de biz\"", ["beden", 4], "Yarım saat maç. {o} kaleye geçti; kale iki ayakkabı. Hiç gol yemedi.", "m5 u3 e-8", "Topa vurdun, havuza gitti. Havuzdaki ördek topu sahiplendi.", "m3 u2 e-6"])],
  [S("pk5", "", "Gölge örtüyü geçti. {o} topladı, sen katladın; örtünün iki ucunda, ortada buluşarak.",
    ["\"Haftaya da\"", null, "\"Haftaya da,\" dedi {o}. Hava durumuna bakmadınız.", "u4 m3"],
    ["Çöpleri tek tek topla", null, "Yandakilerinkini de. Bekçi Cemal uzaktan şapkasını kaldırdı.", "y3 i2 u1"]),
  S("pk6", "", "Yağmur üç damla düştü, durdu, düşündü. {o} gökyüzüne baktı: \"Blöf.\"",
    ["Kal", ["irade", 4], "Blöfmüş. Bulut gitti, siz kaldınız. Park size kaldı.", "u3 m4", "Blöf değilmiş. Örtünün altında koştunuz, ikinizin de saçı aynı yöne yattı.", "u4 m3 s-1"],
    ["Ağacın altına", null, "Amağacı'nın altı kuru. Üç aile, iki köpek, bir semaver. Semaver dönüyordu.", "u2 m3"])],
];

// ---- two weeks of lamps --------------------------------------------------------------------------------------------------------------------------------------------------------------
export const LUNA = {
  ad: "Yaz Lunaparkı", alt: "20 Temmuz'dan 5 Ağustos'a, Selvili pazar yeri. Dönme dolap, çarpışan arabalar, bir de korku tüneli: içinde Zeki Usta'nın eski aynaları.",
  kapali: "Işıklar sönük, dolap bağlı. Akşam altıda açılıyor; ışıklar beşte dayanamayıp bir denenir.", yagmur: "Yağmur. Dolap dönmüyor, pamuk şeker şeker oldu.",
  donme: ["En tepede durdu. Bütün Daramcık ayağının altında; senin pencerende ışık açık kalmış.", "Bir tur, iki tur. Üçüncüde aşağıdan biri sana el salladı. Tanımadığın biri; salladın."],
  donmeIki: ["En tepede durdu. {n} aşağı bakmadı, sana baktı. Dolabı bekleten adam bir çay parası istedi; kim ısmarladıysa.", "{n} \"yüksekten korkarım\" dedi, elini tuttu. İnince bırakmadı. Demek zeminden de korkuyormuş."],
  seker: ["Pamuk şeker burnuna yapıştı, bir çocuk sana güldü, onunki de yapışmıştı.", "Bulutu çubuğa sarmışlar. Bir ısırık, yok oldu; hava parası verdin, tadı güzeldi."],
  tunel: ["Karanlıkta bir el omzuna dokundu. Arkanda oturan yaşlı teyze: \"Evladım bu tünel ne zaman bitiyor?\"", "Zeki Usta'nın aynası: kısa ve genişsin. Sonraki: uzun ve incesin. Sonraki ayna yok, orada bir adam duruyor."],
  tunelIki: "{n} ilk iskelette sana sarıldı, ikincide iskelete. Çıkışta \"hiç korkmadım\" dedi; kolunda beş parmağın izi.",
  cocuk: ["{c} üç kere bindi, dördüncüde \"midem dönüyor\" dedi, beşinciye bindi.", "{c} dolabın tepesinden bağırdı: \"BABAAA\" mı \"ANNEEE\" mi, bütün mahalle başını kaldırdı. Sana."],
  carpan: S("carpan", "", "Çarpışan arabalar. On iki araba, on bir ehliyetsiz. {n} karşı köşede direksiyona yumuldu, sana bakıyor.",
    ["Ona doğru, tam gaz", null, "Bum. İkiniz de güldünüz. Sonra yandan Pazarcı Bayram geldi: ikinize birden bum.", "m5 l3"],
    ["Usta gibi sıyrıl", ["zihin", 4], "Üç kişi birbirine girdi, sen aradan geçtin. Kimseye çarpmadan bir tur: burada yasak, alkışladılar.", "m4 i1", "Kenara sıkıştın. Dört dakika. Görevli seni eliyle çevirdi; direksiyonu değil, seni.", "m2"],
    ["Köşede bekle, arkadan çarp", ["sokak", 4], "Pusu. {n} kasketini aradı; kasket Bayram'ın arabasındaydı.", "m5 l1 r1", "Pusuda beklerken elektrik bitti. Herkes indi, sen hâlâ bekliyordun.", "m1"]),
  /** By how well one shoots: what is handed over the counter. */
  odul: [["Bir anahtarlık", "Anahtarlık verdiler. Ucunda minik bir ördek; ördeğin anahtarı yok."], ["Peluş bir balık", "Peluş bir balık. Kaptan görmesin."], ["Dev bir ayı", "Senden büyük bir ayı. Eve giderken iki kişi ona selam verdi."]] as [string, string][],
  balon: "Balon atışı", tl: { donme: 5, carpisan: 5, balon: 5, seker: 3, tunel: 5 },
};

// ---- when it has snowed ----------------------------------------------------------------------------------------------------------------------------------------------------------------
export const KAR = {
  ad: "Kar yerde", alt: "Meydan beyaz, sesler yumuşak. İlk izi bir kedi bırakmış, pişman olup kendi izinden geri dönmüş.",
  adam: ["İki yuvarladın, bir yuvarladın, üst üste koydun. Hatice Abla havuç getirdi, Rıza Usta kasket. Kasketi akşam geri aldı; adam üşüdü.", "Kardan adam oldu. Biraz muhtara benziyor. Muhtar geldi, baktı, \"kim bu?\" dedi. Kimse söylemedi.", "Gözleri düğme, ağzı kömür, burnu biber: Bayram'da havuç kalmamış. Mahalle bir hafta ona selam verdi."],
  bozuk: ["Kardan adamın başını bir köpek götürdü. Top sanmış. Haklı.", "Güneş çıktı. Kardan adam önce burnunu, sonra fikrini bıraktı."],
  eridi: "Meydanda bir kasket, iki düğme, bir ıslaklık. Kardan adam gitti; kasketi yerine koydun.",
  top: S("top", "", "{n} seni görmedi. Elinde bir kar topu var; senin elinde yani. Yuvarlak, sıkı, vicdani.",
    ["At", ["beden", 4], "Ensesinden. {n} yavaşça döndü. Beş dakika sonra meydanda on kişi, hepsi birbirine düşman, hepsi gülüyor.", "m6 l4 e-6", "Iskaladın: arkadaki Komiser Kenan'ın şapkası. Şapka düştü. Kenan eğildi, şapkayı aldı, bir de kar aldı.", "m4 l2 e-6"],
    ["Havaya at, ıslık çal", null, "{n} ıslığa döndü, sana baktı, eline baktı. \"Yiyorsa,\" dedi. Yedi.", "m4 l3"],
    ["Bırak, sıcak salep al", null, "{n}'ye de aldın. İki salep, bir tarçın kavgası.", "m3 l5 p-8"]),
  kizak: ["Selvi Yokuşu, bir leğen, sıfır fren. Aşağıda Kâmil'in tezgâhı vardı. Artık yok; yerine karpuz karı var.", "Leğenle kaydın. Üç çocuk alkışladı, bir dördüncüsü \"şimdi benim leğenim\" dedi. Haklıydı, onundu."],
};
