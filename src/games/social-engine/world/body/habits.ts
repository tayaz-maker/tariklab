// What has a hold on people, one by one: how it asks on an evening, what it is like, what it leaves in the morning, and how the days without it
// go, in the order in which they go (sim/body/vice.ts keeps the hours). Nothing here says how much, how, or where from; nothing praises it and nothing
// shames whoever it has got hold of. Everybody in it is grown up. A tale is a tale of world/crime/nizam.ts, with the same letters:
//   m spirits, s health, i standing, y peace of mind, e strength, p lira of 2017 (− is paid), k how much one wants it now,
//   l what somebody present feels about it, a and !word: what only sim/body/habit.ts knows how to do.
import type { Tale, Way } from "../crime/nizam.ts";

export type Kin = "bastiran" | "uyaran" | "afyon" | "koparan" | "kenevir" | "belirsiz" | "duman" | "oyun";
export type Huy = {
  name: string;
  /** What it is, in one sentence, on the page about it. */
  what: string;
  kin: Kin;
  /** How hard it holds: 0 to 3, on top of the difficulty of an evening. */
  zor: number;
  /** What an evening of it takes out of the pocket, and what it is called when it lies in front of one. */
  price: number; ver: string;
  sor: string[]; an: string[]; kotu?: string; ertesi: string[];
  /** The first hours, the worst of it, when it lets go, and long after. */
  kriz: [string, string, string, string];
  /** What somebody should know before they stop, or before they go back. */
  uyari?: string;
};
export const HUYLAR: Record<string, Huy> = {
  alkol: {
    name: "İçki", what: "Yasal, ucuz, her köşede. Kimse \"bir tek\"e laf etmez; her akşam olana kadar.", kin: "bastiran", zor: 1.4, price: 12, ver: "Bir bardak koy",
    sor: ["Akşam oldu. Dolabın kapağı kendi kendine açılmadı; ama sen de açtığını hatırlamıyorsun.", "Bardak tezgâhta duruyor. Dün de oradaydı, evvelsi gün de. Yıkanmayı beklemiyor; seni bekliyor."],
    an: ["İçin ısındı, omuzların indi. Yarım saat kadar her şey çözülür gibi oldu.", "Şişe boşaldı, dert dolu kaldı. İkisinin de yeri aynı.", "Aynı hikâyeyi iki kez anlattın. İkincisinde dinleyen yoktu; birincisinde de yokmuş."],
    ertesi: ["Ağzın kuru, başın iki kişilik. Dün geceden bir cümle eksik; önemli bir cümleydi galiba.", "Ellerin bu sabah senden önce uyanmış. Çay bardağı tabağında zil çaldı."],
    kriz: ["Ellerin ince ince titriyor, gömleğin sırtına yapıştı.", "Uyku yok, her ses batıyor. Duvardaki leke kıpırdadı gibi. Böyle olursa 112.", "Titreme diniyor. Yerine yorgunluk geldi, sandalyeyi çekip oturdu.", "Elin bardağa değil çaydanlığa gitti. Fark edince ikisine de baktın."],
    uyari: "Uzun süre içen birden kesmez: beden buna nöbetle cevap verebilir. Doktorla bırakılır.",
  },
  sigara: {
    name: "Sigara", what: "Her molada sorulan soru. Cevabı kısa, faturası uzun.", kin: "duman", zor: 0.6, price: 11, ver: "Bir dal yak",
    sor: ["Mola verildi. Kapının önünde üç kişi, üç duman, bir boşluk. Boşluk senin boyunda.", "Çayın yanında eksik bir şey var. Elin cebinde; aradığı şey de orada."],
    an: ["Bir dal bitti, mesele yerinde duruyor.", "Derin bir nefes aldın. İçinde nefesten başka bir şey vardı."],
    ertesi: ["Sabah öksürüğü saatinde geldi. Geç kaldığı hiç görülmedi."],
    kriz: ["Elin cebine gidip gidip boş dönüyor.", "Her şeye parlıyorsun. Kaşık düştü, kaşığa küstün.", "Merdiven bitti, sen bitmedin.", "Yanında biri yaktı. Kokusu güzel gelmedi; bu da yeni."],
  },
  esrar: {
    name: "Esrar", what: "\"Bundan bir şey olmaz\" diye anlatılır. Yavaş alır; önce sabahları, sonra hevesi.", kin: "kenevir", zor: 1, price: 24, ver: "Kullan",
    sor: ["Akşam uzun, kafan dolu. Bir şey ikisini de yavaşlatır, biliyorsun.", "Televizyon açık, sesi kapalı. Böyle de izleniyor, diyor içinden biri."],
    an: ["Zaman ağırlaştı. Dolaptaki makarnayı pişirmeden sevdin.", "Güldüğün şeyi unuttun, gülmeye devam ettin.", "Omuzların gevşedi, her şey biraz yavaşladı. Karnın acıktı."],
    kotu: "Apartmanda bir kapı kapandı. Herkes biliyor gibi geldi; ışığı söndürüp yarım saat bekledin.",
    ertesi: ["Sen uyandın, sabah uyanmadı. Öğlene kadar pamukta yürüdün.", "Anahtarı buzdolabında buldun. Mantıklı bir yer; soğuk."],
    kriz: ["Uyku gelmiyor; yatakta yer değiştiren bir yorgan oldun.", "İştah yok, sinir çok. Rüyalar renkli ve kalabalık.", "Rüyalar hâlâ canlı, ama artık sonları geliyor.", "Üç haftanın uykusu bir gecede geldi. Öğlen uyandın, şaşırdın."],
  },
  bonzai: {
    name: "Bonzai", what: "İçinde ne olduğunu satan da bilmez. Her seferi ayrı bir kumardır, kasası hastane.", kin: "belirsiz", zor: 1.8, price: 18, ver: "Kullan",
    sor: ["İçinde ne olduğunu kimse bilmiyor. Bunu bildiğin hâlde aklından geçmesi de ayrı bir bilgi.", "Ucuz. Neden ucuz olduğunu bir düşünsen vazgeçersin; düşünmek istemiyorsun."],
    an: ["Dünya bir basamak kaydı. Sonra yer geldi.", "Üç saat eksik. Nereye gittiğini soracak kimse yok."],
    kotu: "Kalbin önce kapıyı çaldı, sonra yumrukladı. Kaldırım soğuktu; soğuk olduğunu bilmek iyi geldi.",
    ertesi: ["Ağzında kum, kafanda boş bir oda. Odada bir sandalye bile yok.", "Dizinde bir morluk var. Nasıl olduğunu diz de bilmiyor."],
    kriz: ["Terliyorsun ve üşüyorsun; ikisi sıraya girmemiş.", "Göğsünde biri oturuyor, kalkmıyor. Kalkmazsa 112.", "Dalgalar seyrekleşti. Aralarında bir bardak su içilebiliyor.", "Bir cümleyi başından sonuna kadar dinledin. Haber bülteniydi; yine de."],
  },
  amfetamin: {
    name: "Amfetamin", what: "Yarının gücünü bugünden kullandırır. Yarın gelir, gücü sorar.", kin: "uyaran", zor: 1.4, price: 35, ver: "Kullan",
    sor: ["Yarın çok iş var, bugün çok yorgunsun. Arada küçük bir hesap hatası gibi duruyor.", "Gözün kapanıyor. Kapanmayabilirdi, diyor biri; o biri sensin."],
    an: ["Gözün açıldı, çenen düştü. Üç kişiye aynı anda cevap verdin; ikisi soru sormamıştı.", "Çekmeceyi düzelttin. Sonra öbür çekmeceyi. Saat dört."],
    ertesi: ["Çöktün. Beden gecenin faturasını kuruşu kuruşuna kesmiş.", "Karnın aç, dolap uzak."],
    kriz: ["Uyuyorsun, uyanıyorsun, ikisi arasında fark az.", "Her şey ağır. Kaşık ağır.", "Öğleden sonra bir saatliğine kendin geldin, sonra gittin.", "Yorgunluğun adı kondu: yorgunluk. Başka bir şey değil."],
  },
  buz: {
    name: "Metamfetamin", what: "Uykuyu, iştahı, korkuyu siler; sonra üçünü birden geri getirir, yanında başkalarıyla.", kin: "uyaran", zor: 2.3, price: 70, ver: "Kullan",
    sor: ["Kafanda yüz plan var, hepsi bu gece başlayacak. Hiçbiri sabahı konuşmuyor.", "Uyumak vakit kaybı, diyor. Kaç gündür söylüyor, sayamadın."],
    an: ["Evi üç kere temizledin. Dördüncüde evin haberi oldu.", "Yüz plan yaptın, doksan dokuzunu yazdın. Yazı sana benzemiyor."],
    kotu: "Karşı pencerede perde oynadı. Perde hep oynar; bu sefer saatini yazdın.",
    ertesi: ["İki gündür ayaktasın. Ayakların bu konuda bir şey diyecek.", "Aynadaki yüz senden büyük. Selam vermedi."],
    kriz: ["Bir gün uyudun. Uyandığında hangi gün olduğunu sordun; kimse yoktu.", "Renkler çekildi, sesler kaldı.", "Acıktın. Uzun zamandır ilk defa sahiden.", "Haftalar geçti. Bir sabah perde yalnızca perdeydi."],
  },
  kokain: {
    name: "Kokain", what: "Kırk beş dakikalık büyük adamlık. Kirası saatlik, kefili sensin.", kin: "uyaran", zor: 1.7, price: 90, ver: "Kullan",
    sor: ["Bu akşam büyük biri olabilirsin. Yarın küçük; ama yarın yarın.", "Cebindeki para kendini harcamak istiyor. Paranın dili yok; dili olan başka biri."],
    an: ["Kırk beş dakika boyunca haklıydın. Sonra herkes eve gitti, sen haklı kaldın.", "Bir iş kurdun, iki iş kurdun, masadan kalkınca hepsi battı."],
    ertesi: ["Gri bir gün. Gri bile biraz solmuş.", "Sen cüzdana baktın, cüzdan önüne baktı."],
    kriz: ["Çöküş. Yatak derin, perde kalın.", "Hiçbir şey tat vermiyor. Çay bile yalnız sıcak.", "İstek uğradı, kapıda bekledi, gitti.", "Bir şarkı yetti. Haftalar sonra bile bir şarkı yetiyor."],
  },
  ekstazi: {
    name: "Ekstazi", what: "Birkaç saat herkesi seversin. Sonra birkaç gün kendini bile sevemezsin.", kin: "uyaran", zor: 0.9, price: 45, ver: "Kullan",
    sor: ["Hafta sonu geldi. Herkes seni seviyor olabilir; bunun kolay bir yolu var, diyor.", "Bir gece herkese sarılmıştın ya. O gecenin perdesi hâlâ aralık."],
    an: ["Herkesi sevdin. Kapıdaki görevliyi de; o da şaşırdı.", "Müzik içinden geçti, çıkarken bir şey götürdü."],
    kotu: "Yandın. Başın döndü, biri seni dışarı, serine çıkardı. Kim olduğunu hiç öğrenemedin.",
    ertesi: ["Çenen ağrıyor. Kaç kişiye sarıldığını sayamadın; arayan da olmadı."],
    kriz: ["Boşluk. İçinde dans eden yok.", "Sebepsiz gözün doldu; simitçi üstünü yanlış vermiş gibi yaptın.", "Hüzün inceldi.", "Bir şakaya güldün. Fark edince bir daha güldün."],
  },
  ketamin: {
    name: "Ketamin", what: "Dünyayı bir camın arkasına koyar. Camın faturası da var; mesaneye yazılır.", kin: "koparan", zor: 1.2, price: 50, ver: "Kullan",
    sor: ["Bugün her şey fazla yakın, fazla sesli. Bir camın arkasına geçmek mümkün, diyor.", "Bir saatliğine burada olmasan kim fark eder, diyor. Sorunun tehlikeli yanı, cevap aramaması."],
    an: ["Elin uzakta kaldı. Senin elin; ama uzakta.", "Tavan aşağı indi, sonra bir şey olmamış gibi yerine çıktı."],
    kotu: "Düştün. Kalktığında dizin de cebin de eksikti.",
    ertesi: ["Dünden parçalar var; aynı yapbozun değiller.", "Karnının altında bir sızı. Bu gece üçüncü kalkışındı."],
    kriz: ["Her şey çok gerçek. Zil, ışık, sen.", "İstek dalga dalga; arada kıyı var.", "Bir filmi sonuna kadar izledin. Kötü filmdi.", "Dünya aynı yerde. Camı kim silmiş?"],
  },
  eroin: {
    name: "Eroin", what: "Her şeyin sesini kısar. Sesi kısılanlar arasında sen de varsın.", kin: "afyon", zor: 3, price: 40, ver: "Kullan",
    sor: ["Kemiklerin saati biliyor. Saate bakman gerekmiyor.", "Dünyanın sesi çok. Kısmanın tek bir yolu var, diyor; yalan söylüyor, ama çok yumuşak söylüyor."],
    an: ["Sessizlik. Pamuk gibi, içinde kimse yok. Sen de.", "Hiçbir şeyin önemi kalmadı. Önemi olanlar da bunu gördü."],
    ertesi: ["Gözlerin ağır, gün uzakta. Adın iki kere söylendi."],
    kriz: ["Burnun akıyor, esniyorsun; üşütmüş gibi. Üşütmedin.", "Kemiklerin içinden sızlıyor. Yorgan ağır, yorgansız soğuk.", "Ağrı çekiliyor, seni kıyıda bırakıyor.", "Beden bitirdi. Akıl ayda bir arıyor."],
    uyari: "Ara veren bedenin dayanıklılığı düşer. Eskisi gibi dönmek öldürebilir; dönenlerin çoğu bunu bilmiyordu.",
  },
  sakin: {
    name: "Yeşil reçeteli", what: "Kaygıyı siler; yanındaki birkaç şeyi de. \"Doktor yazdı\" diye başlar, doktorun yazdığı yerde bitmez.", kin: "bastiran", zor: 2, price: 22, ver: "Kutuyu aç",
    sor: ["Kalbin hızlı, gece uzun. Kutu çekmecede. Çekmecenin yerini karanlıkta da biliyorsun.", "\"Doktor yazdı,\" diyorsun. Doktor bir aylık yazmıştı; hangi ayın, o belli değil."],
    an: ["Kaygı silindi. Yanında birkaç şey daha silindi; ne olduklarını sonra anlarsın.", "Yumuşak bir sis. Telefonda biriyle konuştun; kimdi?"],
    ertesi: ["Dün gecenin yarısı yok. Öbür yarısı da emin değil.", "Ocağa üç kere baktın, üçünde de kapalıydı. İlk ikisini hatırlamıyorsun."],
    kriz: ["Kaygı geri geldi; akrabalarını da getirdi.", "Işık batıyor, bir kasın kendi kendine seğiriyor. Bunu tek başına yapma; nöbet olursa 112.", "Dalga dalga. Araları açılıyor.", "Gece bir kere uyandın. Saate bakmadın, döndün uyudun."],
    uyari: "Birden kesmek nöbet yapabilir, içkiyle birlikte nefesi yavaşlatır. Doktorla, azala azala bırakılır.",
  },
  kapsul: {
    name: "Ağrı kapsülü", what: "\"İlaç bu\" diye hafife alınır. İlaçtır; senin ilacın değildir.", kin: "bastiran", zor: 1.2, price: 14, ver: "Kutuyu aç",
    sor: ["\"İlaç bu,\" diyor. İlaç. Kutuda başkasının belinin adı yazıyor.", "Ağrın yok. Kutu var. Sıra ters işliyor."],
    an: ["Ayakların yere basmadı. Kelimeler ağzında yuvarlandı, bir tanesi hiç çıkmadı.", "Hafifledin. Merdiven de seninle hafifledi; az kalsın."],
    ertesi: ["Göz bulanık, gün yamuk. Merdiveni sayarak indin: on yedi. On altıymış."],
    kriz: ["İçinde bir şey kaşınıyor, kaşınacak yeri yok.", "Bacakların yatakta yürüyor.", "İlk kez dört saat, kesintisiz.", "Bir hafta oldu. Merdiven on altı."],
    uyari: "Uzun süre alan birden kesmez; içkiyle birlikte nefesi yavaşlatır.",
  },
  kumar: {
    name: "Bahis", what: "Bedene değil cebe vurur. Kaybettiğini geri aldırmak ister; aldıranı gören olmadı.", kin: "oyun", zor: 1.6, price: 60, ver: "Bir kupon",
    sor: ["Saat geç. Adını bilmediğin bir ülkede, adını bilmediğin iki takım oynuyor. Kalbin tribünde.", "Dünkü kayıp masada duruyor, adıyla soyadıyla. \"Geri alırsın,\" diyor; alanı gören yok."],
    an: ["Son dakikada gol. Öbür takımdan. O dakikaya kadar bu takımın kalecisinin adını öğrenmiştin.", "Köşe vuruşu saydın. Dokuz oldu, on lazımdı. Hayatında hiçbir şeye bu kadar dikkatle bakmadın.", "Tutmadı. \"Az kaldı,\" yazdı ekran. Hep az kalır; cepte."],
    ertesi: ["Telefon elinde uyumuşsun. Ekranda bir maç sürüyor; tribünde kimse yok."],
    kriz: ["Telefonu üç kere açtın, saate baktın, saati görmedin.", "Maç sesleri başka evlerden geliyor. Hepsi sana oynuyor.", "Bir maç seyrettin, kuponsuz. Tuhaf: yalnızca futboldu.", "Skor sormadın. Soran oldu; sen de sormuş gibi dinledin."],
  },
};
/** Two that go by other steps than the rest: one of them is there every day from the start, and one takes no room in a body. */
export const KENDI: Record<string, Partial<Record<"dene" | "arada" | "duzenli" | "bagimli", string>>> = {
  sigara: { arada: "Yalnız içince, yalnız sinirlenince, yalnız çayla. Yalnızlar çoğalıyor.", duzenli: "Günde bir paket. Üstündeki yazıyı okumuyorsun artık; o seni okuyor.", bagimli: "Uyanınca ilk iş, yatmadan son iş. Arası da iş." },
  kumar: { arada: "Arada bir kupon. \"Eğlencesine\"; eğlenen kim, belli değil.", duzenli: "Haftanın yarısı. Öbür yarısında kaybı düşünüyorsun; adı var, rakamı var.", bagimli: "Kazanmak için değil artık; kaybettiğini geri almak için. O da yolda." },
};
/** Two at once, and what the second does to the first: told as what it is, a danger. How many times likelier it is to end badly. */
export function karisim(a: Kin, b: Kin): { x: number; text: string } | null {
  const has = (k: Kin): boolean => a === k || b === k,
    low = (k: Kin): boolean => k === "bastiran" || k === "afyon";
  if (has("oyun") || has("duman")) return null;
  if (low(a) && low(b)) return { x: a === "afyon" || b === "afyon" ? 5 : 3, text: "İkisi birden nefesi yavaşlatır. Uyuyan bunu fark etmez." };
  if (has("koparan") && (low(a) || low(b))) return { x: 3.5, text: "Biri bilinci kapatır, öbürü nefesi." };
  if (has("belirsiz")) return { x: 2.5, text: "Birinin içinde ne olduğunu bilmiyordun; şimdi ikisinin." };
  if (has("uyaran") && (low(a) || low(b))) return { x: 2.5, text: "Biri öbürünün sesini bastırır; kalp ikisini de duyar." };
  if (a === "uyaran" && b === "uyaran") return { x: 3, text: "Kalp iki kapıya birden koşuyor." };
  if (has("kenevir") && has("uyaran")) return { x: 1.4, text: "Kuşku ikiye katlandı, biri de sensin." };
  if (has("kenevir")) return { x: 1.2, text: "Oda döndü, sen durdun; tersi de olabilir." };
  return { x: 2, text: "İkisi birbirini tanımıyor. Tanıştıran sensin." };
}
/** Which step of it one stands on: said, never counted. The last two are two ways of standing on the same one. */
export const BASAMAK: Record<"dene" | "arada" | "duzenli" | "bagimli" | "gizli" | "dip" | "birakti", string[]> = {
  dene: ["Denedin. Bir şey olmadı; herkeste öyle başlar."],
  arada: ["Arada bir. \"İstediğim zaman bırakırım\" cümlesinin en rahat yeri burası.", "Takvime bakmıyorsun; takvim sana bakmaya başladı."],
  duzenli: ["Haftanın yarısı. Öbür yarısında onu düşünüyorsun.", "Akşam planları onun etrafında dönüyor; o da ortada duruyor."],
  bagimli: ["Keyif için değil artık; sabah kalkabilmek için.", "Onsuz geçen gün bir gün değil, bir iş."],
  gizli: ["Dışarıdan her şey yerinde: iş, fatura, gömlek. İçeride bir oda kilitli, anahtarı herkes sende sanıyor."],
  dip: ["Gidecek yer azaldı. Dibin bir iyi yanı var; yukarıyı gösteriyor."],
  birakti: ["Bırakıyorsun. Her gün bir gün.", "Bıraktın. Cümle geçmiş zaman oldu; dikkat et, o da duyuyor."],
};

// ---- the first time it is offered ----------------------------------------------------------------------------------------------------------------------------------
const T = (id: string, text: string, ...ways: Way[]): Tale => ({ id, text, ways });
/** One for each of them, once in a life, on an evening that suits it. No is always there, and no is always worth something. */
export const TEKLIF: Record<string, Tale> = {
  alkol: T("alkol", "Cuma. İşten çıkanlar kapıda, içlerinden biri \"Bir tek,\" dedi. Bir tek, saat yedide başlar ve sabaha kadar tek kalır.",
    ["\"Bir tek\"", null, "Dört oldu. Dördüncüde herkes kardeşti; hesapta kimse akraba çıkmadı.", "m5 p-30 !basla"], ["\"Ben çay içerim\"", null, "Çayını içtin. Saat dokuzda herkes aynı şeyi üçüncü kez anlatırken sen eve yürüyordun, düz.", "m3 y1"], ["\"Hepiniz bize, köfte var\"", ["karizma", 4], "Köfte vardı, mutfak küçüktü, dokuz kişi sığdı. Kimse içkiyi sormadı; hardalı sordular.", "m8 i2 p-24", "Kimse köfteye kanmadı. Köfte sana kaldı; sen kandın.", "m2 p-10"]),
  sigara: T("sigara", "Depo kapısında mola. Biri paketi uzattı. \"Al,\" dedi, \"dinlenirsin.\" Kendisi on bir yıldır dinleniyormuş.",
    ["Bir tane al", null, "Öksürdün, güldüler. İkincide öksürmedin; kimse gülmedi.", "m2 !basla"], ["\"Elim boş dursun\"", null, "Elin boş durdu, sonra cebine girdi. On dakika yine on dakikaydı.", "m2"], ["\"Sen de yakma, yürüyelim\"", ["karizma", 5], "Binanın etrafını döndünüz. \"Dinlendim,\" dedi, şaşırarak.", "m5 i1", "\"Yürüyerek mi dinleneceğiz?\" dedi, yaktı.", "m1"]),
  esrar: T("esrar", "Damda beş kişi, bir gitar, bir de dolaşan bir şey. Sıra sana geliyor; kimse sıra demiyor.",
    ["Sıranı al", null, "Yıldızlar biraz ağırlaştı. Sabah gitarın yalnız iki akordu olduğunu anladın.", "m4 !basla"], ["Sıranı savdır, gitarı al", null, "İki akoru sen çaldın. Üçüncüyü arayan olmadı; güzel geceydi.", "m4 y1"], ["\"Bana müsaade\"", null, "Merdivenden inerken gülüşmeleri duydun. Sana değildi; ama kulağın bir kat boyunca ona inandı.", "m1"]),
  bonzai: T("bonzai", "Alt geçitte biri yanaştı. \"Çok ucuz abi,\" dedi. Dizleri başka bir müzikle sallanıyordu.",
    ["\"Ne var içinde?\"", null, "\"Bilsem ucuz mu satardım,\" dedi. Bu yıl duyduğun en dürüst satış konuşmasıydı.", "m2 y1"], ["Yürü geç", null, "Yürüdün. Merdivenin üstünde hava vardı; sen fark ettin.", "m2"], ["\"Ver bakalım\"", null, "Yer yaklaştı, sen uzaklaştın. Seni kaldıran simitçiymiş; ertesi gün selam vermedi, elini tuttu.", "m-6 s-6 !basla"]),
  amfetamin: T("amfetamin", "Çift vardiya. Arkadaşın avucunu gösterdi. \"Bununla yıkılmazsın,\" dedi. Gözleri iki gündür nöbetteydi.",
    ["Al", null, "Yıkılmadın. Ertesi gün yıkıldın, üstüne bir gün daha.", "e30 m2 !basla"], ["\"Ben yıkılayım\"", null, "Saat dörtte kolinin üstünde on dakika uyudun. On dakika, bir ömür gibiydi; ucuzdu.", "e6 m2"], ["Kahve yap, ona da ver", null, "\"Bu da bir şey,\" dedi. Titreyen eliyle ikinci bardağı uzattı; bardağı doldurdun, avucunu kapattı.", "m4 y1"]),
  buz: T("buz", "Tamirhanenin arka ışığı üç gecedir yanıyor. İçerideki adam on dört radyo sökmüş, hiçbirini toplamamış. \"Bende uykunun ilacı var,\" dedi, \"uyutmayanı.\"",
    ["\"Bir radyoyu beraber toplayalım\"", ["zihin", 5], "Üç saat sürdü. Radyo bir hava durumu buldu; adam dinlerken ağladı, sonra uyudu. Işığı sen söndürdün.", "m7 y2 i1", "Vidalar karıştı. \"Olsun,\" dedi, on beşinciyi sökmeye başladı.", "m1"], ["Işığı söndür, çık", null, "Arkandan yine yaktı. Bir ışığın yorulduğunu ilk defa gördün.", "m-1"], ["\"Ver\"", null, "Sabaha kadar konuştun. Sabah dişlerin birbirini tanımıyordu.", "e40 m3 s-3 !basla"]),
  kokain: T("kokain", "Yıldız'ın arka masası. Saatini soran olmadan gösteren bir adam. \"Bizim masada herkes büyüktür,\" dedi, tabağı itti.",
    ["Tabağı geri it", null, "\"Ben orta boyum,\" dedin. Masada biri güldü; saat sustu.", "m5 i2"], ["\"Bir tuvalete gideyim\"", ["maske", 3], "Gittin, arka kapıdan. Hesap da onlara kaldı.", "m3", "Yan masadaki tanıdık seni kapıda gördü. \"Büyümüşsün,\" dedi. Büyümemiştin; yalnızca oradaydın.", "i-1"], ["Kal", null, "Kırk beş dakika sen de saat gösterdin. Saatin yoktu.", "m6 !basla"]),
  ekstazi: T("ekstazi", "Cumartesi, büyük bir salon, küçük bir avuç. \"Bununla herkes kardeş,\" dedi avucun sahibi. Kardeşlerinin adını bilmiyordu.",
    ["\"Ben kardeşlerimi tanıyorum\"", null, "Arkadaşlarını buldun, dip dibe dans ettiniz, ayağına üç kere basıldı. Üçünde de özür dilendi.", "m6"], ["Dışarı çık, hava al", null, "Dışarıda altı kişi daha hava alıyordu. Yedinci oldunuz; simit yediniz.", "m4 p-3"], ["Avucu boşalt", null, "Herkes kardeş oldu. İki gün sonra o kalabalık aileden arayan olmadı.", "m9 s-2 !basla !huzun"]),
  ketamin: T("ketamin", "Ev partisi. Koltukta biri gözü açık yatıyor. \"Uzayda,\" dediler. Çorabının teki yoktu.",
    ["Üstünü ört, yanında otur", null, "Bir saat sonra döndü. \"Neredeydim?\" dedi. \"Burada,\" dedin. İkiniz de rahatladınız.", "m4 y2"], ["\"Ben burada kalayım\"", null, "Kaldın. Mutfakta bulaşık yıkayan biri vardı; gecenin en iyi sohbeti lavabodaydı.", "m5"], ["\"Beni de gönderin\"", null, "Gittin. Cam vardı, camın arkasında yine sen. Düşerken sehpayı da götürdün.", "m1 s-4 !basla"]),
  eroin: T("eroin", "Değirmenaltı'ndan eski bir yüz. Kolunu sıvamamıştı; sıvamadığını fark ettin. \"Her şey susuyor,\" dedi. Kendisi de çok konuşmuyordu.",
    ["\"Gel, bir çorba içelim\"", null, "Çorbayı içti, ekmeği cebine koydu. \"Bir daha söyle,\" dedi giderken, \"belki o gün gelirim.\"", "m2 y3 p-12"], ["Numarayı yaz ver: 115", null, "Kâğıdı dörde katladı. Dörde katlanan kâğıt atılmaz; öyle bilirsin.", "y2 m1"], ["\"Sustur\"", null, "Sustu. Her şey. Bir hafta sonra ilk konuşan kemiklerindi.", "m10 s-4 !basla"]),
  sakin: T("sakin", "\"Uyuyamıyorsunuz,\" dedi Dr. Sibel, sormadan. Kalemi eline aldı, reçeteye baktı, sana baktı. \"İki yolu var,\" dedi. \"Biri kısa.\"",
    ["Kısa olan", null, "\"On beş gün,\" dedi, \"sonra geri gelin.\" Kutu küçüktü. Çekmecede yeri hemen belli oldu.", "m6 !kutu"], ["Uzun olan", null, "\"Üçüncü kat,\" dedi, \"sekiz perşembe.\" O gece yine uyuyamadın; ama uyuyamamanın bir randevusu vardı.", "m3 y2 !ucuncukat"], ["\"Ben bir yürüyeyim\"", null, "Yürüdün. Dördüncü sokakta esnedin; ona da şükür.", "m2"]),
  kapsul: T("kapsul", "Belin tutuldu. Komşu çekmecesini açtı. \"Benimkinden al,\" dedi, \"bana iyi geldi.\" Kutunun üstünde onun adı yazıyordu, altında \"başkasına vermeyin\".",
    ["Al", null, "Ağrı gitti, merdiven yumuşadı. Ertesi hafta ağrı yoktu; kutu vardı.", "m2 !kutu2"], ["\"Bana bir sıcak su torbası\"", null, "Torba geldi. Ağrı üç günde geçti; komşu her gün sordu. Kimseye sorulmayan yeri de iyileşti.", "m4"], ["Dr. Sibel'e görün", null, "\"Bu sizin değil,\" dedi doktor, \"bel de öyle ucuz değil.\" İki gün yatak verdi, bir de azar.", "s3 m1"]),
  kumar: T("kumar", "Telefona mesaj düştü: \"Hoş geldin! İlk kuponun bizden.\" Bir yere gelmemiştin. Hoş geldiğini nereden bildiler?",
    ["Sil, engelle", null, "Sildin. Yarın başka bir numaradan yine hoş geleceksin; engel bir kapıdır, kilitlenir.", "m2"], ["Kuponu oyna", null, "Tuttu. ₺40 yazdı, çekilmiyor; önce sen yatıracakmışsın. İlk kuponun onlardan olduğu doğruydu.", "m5 !basla"], ["Kıraathanede göster", null, "Dört kişide aynı mesaj varmış. Beşincisi güldü, telefonunu masanın altına çevirdi.", "m2 !gordun"]),
};

// ---- what it does to a body ------------------------------------------------------------------------------------------------------------------------------------------
export type Iz = {
  name: string;
  /** From which of them, and after how much of it (nights, weighed). */
  from: Record<string, number>; at: number;
  sign: string[]; told: string; how: string;
  /** What it takes from the ceiling of one's health, and what each day of it costs. */
  top: number; fx: string;
  /** Whether it goes again, and in how many clean days. */
  heal: number;
};
export const IZLER: Record<string, Iz> = {
  karaciger: { name: "Karaciğer yağlanması", from: { alkol: 1, eroin: 0.6 }, at: 70, sign: ["Sağ yanında bir dolgunluk var. Kemer bir delik ileri gitti, sen gitmedin.", "Yağlı bir şey yedin, gece seninle tartıştı. Kazanan o oldu."], told: "\"Karaciğeriniz yağlanmış,\" dedi. \"Durursanız döner; o sizden sabırlı.\"", how: "çabuk yoruluyorsun", top: 10, fx: "e-5", heal: 90 },
  kalp: { name: "Kalp ritmi", from: { kokain: 1.2, buz: 1.4, amfetamin: 0.7, ekstazi: 0.5 }, at: 34, sign: ["Kalbin bir vuruşu atladı, sonra iki tane birden verdi. Sayan sen değildin.", "Merdivende durdun; kalbin durmadı, iki kat daha çıktı."], told: "\"Ritmi bozulmuş,\" dedi. \"Bu kalır. Siz de kalın.\"", how: "ara sıra tekliyor", top: 12, fx: "", heal: 0 },
  akciger: { name: "Uzun bronşit", from: { esrar: 1, bonzai: 1.2, sigara: 0.35 }, at: 70, sign: ["Üçüncü katta durup manzaraya baktın. Merdiven boşluğunun manzarası yoktur."], told: "\"Bronşit,\" dedi, \"uzun olanından. Dumanı kesin, kendisi kısalır.\"", how: "sabahları öksürük", top: 7, fx: "e-4", heal: 60 },
  bobrek: { name: "Böbrek yorgunluğu", from: { bonzai: 1, eroin: 0.2 }, at: 16, sign: ["Belinin iki yanı aynı anda konuşuyor. İdrarın demli çay rengi."], told: "\"Böbrekleriniz yorulmuş,\" dedi. \"Su için, ve bir daha onu değil.\"", how: "bel ağrısı", top: 10, fx: "m-1", heal: 60 },
  dis: { name: "Dişler", from: { buz: 1.6, amfetamin: 0.4, ekstazi: 0.4, eroin: 0.6 }, at: 26, sign: ["Soğuk suya dişlerin cevap verdi. Hepsi birden."], told: "\"Sıkmışsınız,\" dedi Orhan, \"hem de uykuda değil.\"", how: "geri gelmiyor", top: 0, fx: "m-1 d-0.6", heal: 0 },
  kilo: { name: "Kilo kaybı", from: { buz: 1.5, kokain: 0.8, amfetamin: 1, eroin: 0.7 }, at: 20, sign: ["Kemere yeni bir delik açtın. Eskileri boşta geziyor."], told: "\"Beden kendini yemiş,\" dedi. \"Önüne başka bir şey koyun.\"", how: "pantolonlar bol", top: 6, fx: "g-0.25 e-4", heal: 30 },
  uyku: { name: "Uyku bozukluğu", from: { buz: 1.4, amfetamin: 1, kokain: 0.8, alkol: 0.35, kumar: 0.8, eroin: 0.6 }, at: 24, sign: ["Gece üçte tavanı ezberledin. Köşede bir çatlak var, Kızılırmak'a benziyor."], told: "\"Uykunuz evi terk etmiş,\" dedi. \"Kapıyı açık bırakın, döner.\"", how: "geceler bölük pörçük", top: 3, fx: "e-9", heal: 24 },
  mesane: { name: "Mesane", from: { ketamin: 1 }, at: 16, sign: ["Bu gece dördüncü kalkış. Koridorun kaç adım olduğunu artık biliyorsun."], told: "\"Mesane duvarı tahriş olmuş,\" dedi. \"Erken geldiniz. Bunu her zaman söyleyemiyoruz.\"", how: "geceleri kalkıyorsun", top: 6, fx: "m-2 e-4", heal: 60 },
  hafiza: { name: "Hafıza", from: { sakin: 1, ketamin: 0.8, esrar: 0.45, eroin: 0.3 }, at: 30, sign: ["Komşunun adını aradın, bulamadın. On yıldır aynı adı kullanıyor.", "Markete bir şey için girdin. O şey seni kapıda bekliyormuş; o da hatırlamadı."], told: "\"Not alın,\" dedi. Aldın. Notu nereye koyduğunu da not almak gerekiyormuş.", how: "isimler kaçıyor", top: 0, fx: "z", heal: 45 },
  cokuntu: { name: "Çökkünlük", from: {}, at: 1e9, sign: ["Hiçbir şeyin tadı yok. Tuz var, tat yok."], told: "\"Bunun da adı var,\" dedi, \"tedavisi de. İkisi de ayıp değil.\"", how: "sabahlar uzun", top: 0, fx: "m-2", heal: 21 },
};
export const IZ_YOL: Tale = T("iz", "{iz}",
  ["Dr. Sibel'e git", null, "{ad}", "p-10 !adkondu"], ["\"Geçer\"", null, "Geçmedi; ama o akşam bir daha konuşmadı.", "m-1"]);
