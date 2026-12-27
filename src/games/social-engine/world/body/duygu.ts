// What one feels, and why. A number says how somebody is; a name says what is the matter. Eleven names, and for every one of them the things that bring
// it: each has a sentence of its own, a weight and an end, so that it can always be read where it comes from and that it will pass. What a name does to
// a throw of the dice and to learning stands beside it. It comes after the first screen (core/late.ts).
import type { Attr } from "../../core/types.ts";

export type Hal = "nese" | "gurur" | "ask" | "ilham" | "huzur" | "ofke" | "gergin" | "keder" | "utanc" | "korku" | "biktim";
export interface HalDef {
  ad: string;
  /** 1: one would keep it. −1: one would rather not. */
  iyi: 1 | -1;
  renk: string;
  /** One sentence, on the page. */
  soz: string;
  /** Points on a throw, by attribute. */
  zar: Partial<Record<Attr, number>>;
  /** How quickly things are learnt. */
  ogren: number;
  /** What it does besides, in words. */
  baska: string;
  /** What is good for it, in words. */
  iyigelen: string;
}
export const HALLER: Record<Hal, HalDef> = {
  nese: { ad: "Neşeli", iyi: 1, renk: "#ffd23f", soz: "Kendi kendine bir şarkı tutturmuşsun; sözlerini bilmiyorsun, durmuyorsun.", zar: { karizma: 0.06, irade: -0.02 }, ogren: 1.1, baska: "Konuştukların da biraz neşelenir.", iyigelen: "Paylaşınca uzar." },
  gurur: { ad: "Gururlu", iyi: 1, renk: "#ff9f43", soz: "Omuzların iki santim yukarıda. Vitrinlere yan bakıyorsun.", zar: { karizma: 0.04, irade: 0.05, maske: -0.03 }, ogren: 1.05, baska: "Bir kere anlatılır; ikincisinde kibir olur.", iyigelen: "Bir kişiye anlat, tek kişiye." },
  ask: { ad: "Âşık", iyi: 1, renk: "#ff5c9e", soz: "Çayına üç kere şeker attın. Şekersiz içersin sen.", zar: { karizma: 0.06, zihin: -0.05 }, ogren: 0.95, baska: "Akşam sesi az çıkar; iş biraz unutulur.", iyigelen: "Onu görmek." },
  ilham: { ad: "İlhamlı", iyi: 1, renk: "#4fe3e0", soz: "Aklına bir şey geldi; kâğıt arıyorsun, peçete buldun.", zar: { zihin: 0.09 }, ogren: 1.35, baska: "Bir hobi bugün iki kat yürür.", iyigelen: "Elini bir işe değdir; kaçar." },
  huzur: { ad: "Huzurlu", iyi: 1, renk: "#7dffb0", soz: "Bir şey düşünmüyorsun. Düşünmediğini de sonradan fark ettin.", zar: { irade: 0.09, sokak: -0.02 }, ogren: 1.15, baska: "Uyku derin, istek kısık.", iyigelen: "Bozma, yeter." },
  ofke: { ad: "Öfkeli", iyi: -1, renk: "#ff4d4d", soz: "Kapıyı biraz sert kapattın. Kapı bir şey yapmamıştı.", zar: { beden: 0.06, karizma: -0.09, irade: -0.06 }, ogren: 0.9, baska: "Direksiyonda tehlikeli; alışkanlıkların sesi açılır.", iyigelen: "Yürümek, nefes almak, birine anlatmak." },
  gergin: { ad: "Gergin", iyi: -1, renk: "#c77dff", soz: "Dizin masanın altında kendi başına çalışıyor.", zar: { maske: -0.07, zihin: -0.04, sokak: 0.03 }, ogren: 0.9, baska: "Uyku yarım kalır.", iyigelen: "Nefes, duş, bir bardak çay; asıl sebebi halletmek." },
  keder: { ad: "Kederli", iyi: -1, renk: "#5b8def", soz: "Bir yere bakıyorsun; orada bir şey yok.", zar: { karizma: -0.05, zihin: -0.03, irade: -0.03 }, ogren: 0.8, baska: "İştah gider.", iyigelen: "Anlatmak, anneni aramak, ağlamak. Ağlamak serbest." },
  utanc: { ad: "Mahcup", iyi: -1, renk: "#ff8fa3", soz: "Aklına geldi, yolun ortasında \"of\" dedin. Yanından geçen \"efendim?\" dedi.", zar: { karizma: -0.08, maske: 0.03 }, ogren: 0.95, baska: "Kalabalıkta daha uzun sürer.", iyigelen: "Gülüp geçmek; olmazsa bir gece." },
  korku: { ad: "Ürkek", iyi: -1, renk: "#9aa5ff", soz: "Arkanda ayak sesi var. Durdun, o da durdu. Senin ayak sesinmiş.", zar: { sokak: -0.08, beden: -0.05, irade: -0.04 }, ogren: 0.85, baska: "Nabız yüksek; kalabalıkta azalır.", iyigelen: "Işık, insan, yanında yürüyen biri." },
  biktim: { ad: "Bıkkın", iyi: -1, renk: "#a8a29e", soz: "Tavandaki lekeyi ezberledin. Bir ülkeye benziyor; hangisi, onu da biliyorsun.", zar: { zihin: -0.05, irade: -0.04 }, ogren: 0.75, baska: "Aynı iş aynı işi doğurur.", iyigelen: "Uzun zamandır yapmadığın herhangi bir şey." },
};
/** What brings it: which of them, how strongly (0–100), for how many hours, and how it is told. `{…}` is filled in by sim/body/duygu.ts. */
export interface Neden {
  k: Hal;
  g: number;
  h: number;
  t: string;
}
export const NEDEN: Record<string, Neden> = {
  // ---- nese
  kahvede: { k: "nese", g: 24, h: 3, t: "Sohbet iyiydi; kalkarken kimse saate bakmadı." },
  oyunda: { k: "nese", g: 22, h: 3, t: "Oyundan kalktın, elin hâlâ kolda. Baş parmağın bir şeye basmak istiyor." },
  ekran: { k: "biktim", g: 34, h: 9, t: "Günlerdir ekran. Gözünü kapatınca harita, açınca tavan." },
  denizde: { k: "huzur", g: 40, h: 9, t: "Tuz kurudu, ses kesildi. İçinde bir parça deniz kaldı." },
  yandin: { k: "gergin", g: 26, h: 20, t: "Sırtın sana ait değil bugün; güneşe ait." },
  karda: { k: "nese", g: 38, h: 6, t: "Burnun kırmızı, eldivenin ıslak, yaşın dokuz." },
  lunada: { k: "nese", g: 40, h: 7, t: "En tepeden baktın. Her şey küçüktü, dertler de." },
  kupa: { k: "gurur", g: 62, h: 40, t: "Kupa tenekeden. Sen değilsin." },
  gazladin: { k: "nese", g: 36, h: 5, t: "Yol bitti, kalbin bitmedi. Ellerin hâlâ direksiyonu tutuyor." },
  cimende: { k: "huzur", g: 36, h: 8, t: "Pantolonunda çimen izi. Çıkmayacak; çıkmasın." },
  // what happens in the street by itself, small work, a journey
  yetistin: { k: "gurur", g: 50, h: 46, t: "Yetiştin: {ad}. Kimse seyrederken değil; kimse kıpırdamazken." },
  yetmedi: { k: "keder", g: 46, h: 60, t: "Elinden geleni yaptın. Eller bazen yetmiyor; yine de o ellerdi." },
  gectin: { k: "utanc", g: 34, h: 30, t: "Yanından geçtin: {ad}. Ayakların gitti, aklın hâlâ orada." },
  tesekkur: { k: "huzur", g: 40, h: 40, t: "Kapıda {ad} vardı. Bazı teşekkürler evi ısıtıyor." },
  isgordu: { k: "huzur", g: 20, h: 9, t: "Ellerin iş gördü bugün. Cebin az, omzun çok ağır; ikisi de helal." },
  yolvar: { k: "nese", g: 26, h: 40, t: "Cebinde bir bilet var. Günde üç kere bakıyorsun: {ad}." },
  kacamak: { k: "huzur", g: 44, h: 60, t: "{ad} hâlâ kulağında. Mahalle biraz daha yavaş akıyor." },
  tatil: { k: "huzur", g: 56, h: 96, t: "{ad} dönüşü. Bavul boşaldı, sen daha boşalmadın; iyi ki." },
  balon: { k: "nese", g: 60, h: 50, t: "Bir vadinin üstünde, bir sepette, bir alevin altında durdun. Yer çekimi sana artık bir öneri." },
  kazandin: { k: "nese", g: 38, h: 5, t: "Kazandın. Zar iyiydi ama onu söylemeyeceksin." },
  saha: { k: "nese", g: 34, h: 5, t: "Halı saha. Dizin ağrıyor, yüzün gülüyor." },
  misafir: { k: "nese", g: 32, h: 6, t: "Evde misafir vardı; bardaklar lavaboda, iyi ki." },
  parti: { k: "nese", g: 44, h: 10, t: "Dün geceki ev kalabalığı. Komşu hâlâ konuşuyor." },
  balik: { k: "nese", g: 26, h: 3, t: "Balık vurdu. Boyunu iki elinle gösterirken biraz açtın." },
  denize: { k: "nese", g: 34, h: 6, t: "Denize girdin. Tuz hâlâ kolunda." },
  kedi: { k: "nese", g: 20, h: 2, t: "Bir kedi seni seçti. Beş kişi geçti, seni seçti." },
  maas: { k: "nese", g: 30, h: 9, t: "Maaş yattı. Hesaba üç kere baktın; hâlâ orada." },
  hediye: { k: "nese", g: 34, h: 8, t: "Biri seni düşünüp bir şey yollamış." },
  bayram: { k: "nese", g: 28, h: 12, t: "Bayram. Cebinde nereden geldiğini bilmediğin üç şeker var." },
  dans: { k: "nese", g: 28, h: 4, t: "Dans ettin. Bakan oldu; sen de baktın." },
  lezzet: { k: "nese", g: 26, h: 4, t: "Yemek güzel olmuştu. Tencerenin dibini ekmekle konuştunuz." },
  istek: { k: "nese", g: 34, h: 8, t: "İstediğin bir şey oldu. Küçüktü; büyük geldi." },
  karti: { k: "nese", g: 22, h: 4, t: "Kart doldu, raf bir şey daha gördü." },
  oyun: { k: "nese", g: 18, h: 2, t: "Taş, kâğıt, makas. Çocukken de kâğıt derdin." },
  ilkkar: { k: "nese", g: 30, h: 6, t: "Kar yağıyor. Yaşın kaç olursa olsun cama gittin." },
  gulduk: { k: "nese", g: 34, h: 6, t: "O kadar güldün ki karnın ağrıdı. Neye güldüğünü hatırlamıyorsun." },
  pistte: { k: "nese", g: 36, h: 8, t: "Pistte bir an yalnız sen vardın. Yanındaki on kişi de öyle sanıyordu." },
  mactan: { k: "nese", g: 34, h: 8, t: "Maçı kazandınız. “Biz” diyorsun, sahada yoktun." },
  verdin: { k: "nese", g: 28, h: 8, t: "{ad} paketi açarken yüzüne baktın. Asıl hediye oydu." },
  // ---- gurur
  terfi: { k: "gurur", g: 48, h: 24, t: "Terfi ettin. Kartvizitine iki kere baktın." },
  diploma: { k: "gurur", g: 52, h: 36, t: "Diploma. Çerçeve soruldu, büyük boy alındı." },
  derman: { k: "gurur", g: 38, h: 12, t: "Birinin derdine derman oldun. Teşekkürü yarım ağızla etti; tam duydun." },
  eserin: { k: "gurur", g: 36, h: 10, t: "Elinden bir şey çıktı ve duruyor: {ne}." },
  onardin: { k: "gurur", g: 30, h: 8, t: "Kendin onardın. Arttı bir vida; onu cebinde taşıyorsun." },
  yendin: { k: "gurur", g: 34, h: 6, t: "Kavgada ayakta kalan sendin. Yarın sabah pişman olursun; bu akşam değil." },
  korktun: { k: "gurur", g: 50, h: 24, t: "Korktuğun şeyin üstüne gittin. O geri çekildi." },
  basamak: { k: "gurur", g: 55, h: 36, t: "Hayattan istediğin şeye bir adım daha." },
  dolukepenk: { k: "gurur", g: 34, h: 10, t: "Dükkân ayı kârla kapattı." },
  temizgun: { k: "gurur", g: 34, h: 12, t: "Bir temiz gün daha. Kimse saymıyor; sen sayıyorsun." },
  dovmen: { k: "gurur", g: 36, h: 24, t: "Derinde yeni bir şey var. Kolunu üç kere açıp baktın." },
  ringde: { k: "gurur", g: 46, h: 18, t: "Zil çaldı, kolunu kaldırdılar. Kol senindi." },
  tam12: { k: "gurur", g: 26, h: 6, t: "Kâğıdın ortası yok artık. Katlayıp cebine koydun." },
  // ---- ask
  bulusma: { k: "ask", g: 46, h: 12, t: "{ad} ile geçen saat. Yolda iki kere durup gülümsedin." },
  yakinlik: { k: "ask", g: 40, h: 10, t: "{ad} bugün bir başka baktı. Belki güneş gözüne gelmişti." },
  dugun: { k: "ask", g: 60, h: 72, t: "Evlendin. Parmağındaki şeye alışamadın; alışma." },
  // ---- ilham
  okudun: { k: "ilham", g: 34, h: 6, t: "Okuduğun sayfada seni anlatan bir cümle vardı." },
  gunbatti: { k: "ilham", g: 34, h: 5, t: "Bankta güneşin batışını sonuna kadar izledin. Alkışlayan olmadı." },
  vapurda: { k: "ilham", g: 30, h: 5, t: "Denizin ortasında karşı yakaya baktın; sanki bir şey diyecekti." },
  sarki: { k: "ilham", g: 32, h: 5, t: "Ozan bir şey çaldı. Sözlerini sen tamamladın, içinden." },
  yagmurda: { k: "ilham", g: 26, h: 4, t: "Yağmurda yürüdün, koşmadın. Herkes koşuyordu." },
  ders: { k: "ilham", g: 34, h: 8, t: "Derste bir şey oldu; elin senden önce anladı." },
  perdede: { k: "ilham", g: 32, h: 8, t: "{ne}: bitti ama sende bitmedi." },
  // ---- huzur
  terledin: { k: "huzur", g: 26, h: 5, t: "Terledin. Omzun ağır, kafan hafif." },
  kitapta: { k: "huzur", g: 24, h: 5, t: "Pencere kenarında iki saat. Dünya aramadı; iyi etti." },
  bankta: { k: "huzur", g: 24, h: 3, t: "Bir bankta oturdun ve hiçbir şey olmadı." },
  duada: { k: "huzur", g: 34, h: 8, t: "Duadan çıktın; omzundan bir şey inmiş." },
  hamamda: { k: "huzur", g: 34, h: 8, t: "Hamam. Kendinden iki kat deri attın, hafifsin." },
  uykunaldin: { k: "huzur", g: 26, h: 6, t: "Uykunu aldın. Tavan bile dinlenmiş duruyordu." },
  evin: { k: "huzur", g: 28, h: 9, t: "Evin güzel. Kapıyı açınca bir an durdun." },
  borcsuz: { k: "huzur", g: 30, h: 12, t: "Kimseye borcun yok. Bunu bir daha oku." },
  cicegin: { k: "huzur", g: 24, h: 6, t: "Saksıdaki bir yaprak daha açmış." },
  agaci: { k: "huzur", g: 26, h: 4, t: "Amağacı'nın altında oturdun. Yaprak konuştu, sen dinledin." },
  dost: { k: "huzur", g: 26, h: 6, t: "{ad} yanında yürüdü; bir şey konuşmadınız, güzeldi." },
  nefeste: { k: "huzur", g: 18, h: 2, t: "Beş nefes aldın. Beşincisi gerçekti." },
  // ---- ofke
  lafyedin: { k: "ofke", g: 34, h: 5, t: "{ad} bir laf etti. Cevabı şimdi geldi aklına, merdivende." },
  kavgaettin: { k: "ofke", g: 40, h: 5, t: "Yumruklar konuştu. Elin hâlâ kapalı." },
  ceza: { k: "ofke", g: 28, h: 6, t: "Ceza yedin. Makbuzdaki tutarı değil, memurun kalemini unutamıyorsun." },
  kazik: { k: "ofke", g: 40, h: 12, t: "Kazık yedin. Bir de teşekkür etmişsin." },
  calindi: { k: "ofke", g: 48, h: 18, t: "Bir şeyini çalmışlar. En çok, düzgün katlanmış bırakmalarına kızdın." },
  gurultu: { k: "ofke", g: 28, h: 4, t: "Üst kat. Yine." },
  kesinti: { k: "ofke", g: 22, h: 3, t: "Bir şey kesik: ya su, ya ışık, ya sabır." },
  kovuldun: { k: "ofke", g: 48, h: 24, t: "İşten çıkarıldın. Kahve bardağın hâlâ orada." },
  patladi: { k: "ofke", g: 24, h: 3, t: "Yapamadın ve suçu tornavidaya attın." },
  kaybettin: { k: "ofke", g: 26, h: 3, t: "Kaybettin. \"Oyun bu\" dedin, dişlerinin arasından." },
  macgitti: { k: "ofke", g: 22, h: 4, t: "Maçı verdiniz. Hakemin soyadını da öğrendin." },
  kutudan: { k: "ofke", g: 40, h: 8, t: "Sinirin tepende. Kasların da." },
  // ---- gergin
  borclu: { k: "gergin", g: 36, h: 1, t: "Ödenmemiş bir şey var ve sen onun yanından geçiyorsun." },
  aranma: { k: "gergin", g: 44, h: 1, t: "Siren uzaktaydı. Yine de kapı aralığına girdin." },
  sinavvar: { k: "gergin", g: 34, h: 1, t: "Sınav yaklaşıyor. Kitabı çantanda gezdirmek çalışmak sayılmıyor." },
  mahkemede: { k: "gergin", g: 46, h: 1, t: "Duruşma günü yazıyor kâğıtta. Kâğıdı katlayınca gün gitmiyor." },
  uykusuz: { k: "gergin", g: 28, h: 1, t: "Uykusuzsun. Sesler biraz geç geliyor." },
  ackaldin: { k: "gergin", g: 24, h: 1, t: "Açsın. Dünya da biraz kabahatli." },
  hastasin: { k: "gergin", g: 26, h: 1, t: "Bedenin bir şey söylüyor; sen \"geçer\" diyorsun." },
  dagin: { k: "gergin", g: 20, h: 1, t: "Ev dağınık. Bir çorap teki sana bakıyor." },
  ocaktamiydi: { k: "gergin", g: 30, h: 3, t: "Ocağı kapattın mı? Kapattın. Kapattın mı?" },
  // ---- keder
  oldu: { k: "keder", g: 70, h: 96, t: "{ad} artık yok. Cümleyi hâlâ şimdiki zamanda kuruyorsun." },
  ayrildin: { k: "keder", g: 60, h: 72, t: "Ayrıldınız. Diş fırçalığındaki boşluk çok konuşuyor." },
  yalnizsin: { k: "keder", g: 30, h: 1, t: "Üç gündür kimseyle iki cümle etmedin. Kasiyer sayılmaz." },
  sesleri: { k: "keder", g: 26, h: 8, t: "Memleketi özledin. Bir koku geldi, geçti; sen kaldın." },
  gitti: { k: "keder", g: 50, h: 48, t: "Kap duruyor, sahibi yok." },
  pazaraksami: { k: "keder", g: 18, h: 3, t: "Pazar akşamı. Kimse ölmedi ama öyle bir şey." },
  // ---- utanc
  rezil: { k: "utanc", g: 48, h: 20, t: "Herkes gördü. Gece üçte bir daha göreceksin, tek başına." },
  yakalandin: { k: "utanc", g: 46, h: 24, t: "Yakalandın. Muhtar oradaydı; annenin tanıdığı da." },
  unuttun: { k: "utanc", g: 36, h: 14, t: "Söz verdin, unuttun. Bekleyen kişi beklemeyi saymış." },
  dustun: { k: "utanc", g: 26, h: 4, t: "Düştün. Kalkarken \"bir şey yok\" dedin; soran olmamıştı." },
  yandi: { k: "utanc", g: 20, h: 3, t: "Yemeği yaktın. Apartman menüyü biliyor." },
  yanlisyazi: { k: "utanc", g: 26, h: 10, t: "Kolundaki söz yanlış yazılmış. Herkes okuyabiliyor." },
  yerdekaldin: { k: "utanc", g: 28, h: 8, t: "Dövüş gecesinde yere baktın, yer de sana." },
  yersallandi: { k: "korku", g: 34, h: 30, t: "Yer bir kere sallandı. Sen hâlâ arada bir avizeye bakıyorsun." },
  subat: { k: "keder", g: 52, h: 60, t: "Bugün kimse yüksek sesle konuşmuyor. Sen de." },
  acildi: { k: "nese", g: 40, h: 36, t: "Meydan dolu. Kimse kimseye çarpmadan duramıyor; kimse de şikâyetçi değil." },
  sakatlandin: { k: "keder", g: 26, h: 12, t: "Bir yerin tutuldu. Merdiven bugün uzun." },
  // ---- korku
  saldirdilar: { k: "korku", g: 56, h: 30, t: "Yolunu kestiler. O sokağı artık başka türlü yürüyorsun." },
  yaralandin: { k: "korku", g: 50, h: 30, t: "Yaran sızlıyor; asıl sızlayan başka." },
  kaza: { k: "korku", g: 50, h: 30, t: "Çarptın. Frenin sesi hâlâ kulağında; kendi sesin de." },
  bogulma: { k: "korku", g: 56, h: 36, t: "Su bir an seni tutmadı. O an uzun sürdü." },
  kovaladi: { k: "korku", g: 36, h: 3, t: "Koştun. Arkanda kim vardı, hâlâ bilmiyorsun." },
  alev: { k: "korku", g: 50, h: 20, t: "Mutfakta alev vardı. Kibrit kutusunu çekmeceye kaldırdın." },
  carpildin: { k: "korku", g: 44, h: 12, t: "Elektrik çarptı. Saçların bir süre fikir ayrılığı yaşadı." },
  fobi: { k: "korku", g: 40, h: 1, t: "Yine o şey: {ne}. Avucun terledi." },
  belirti: { k: "korku", g: 40, h: 8, t: "Göğsünde bir şey oldu ve geçti. Geçti mi?" },
  // ---- biktim
  aynigun: { k: "biktim", g: 28, h: 1, t: "Günlerdir kendine ait bir saatin olmadı." },
  onislegun: { k: "biktim", g: 34, h: 1, t: "On gündür üst üste çalışıyorsun. Takvim de sıkıldı." },
  bosduvar: { k: "biktim", g: 18, h: 1, t: "Evin duvarları boş. Sesin geri geliyor, o da sıkılmış." },
  tekrar: { k: "biktim", g: 22, h: 2, t: "Aynı şeyi üçüncü kere yaptın. İlk ikisi yeterdi." },
};
/** When nothing has the upper hand. */
export const SAKIN = { ad: "Sakin", renk: "#d8c8f0", soz: "Ne iyi ne kötü. Günlerin çoğu böyledir; kimse anlatmaz." };

/** What can be done about it, by oneself. Each takes a while and takes the edge off some of them. */
export interface Care {
  id: string;
  label: string;
  not: string;
  /** Minutes. */
  dk: number;
  /** What is left of each afterwards. */
  kalan: Partial<Record<Hal, number>>;
  /** Only at home. */
  evde?: boolean;
  said: string[];
}
export const BAKIM: Care[] = [
  { id: "nefes", label: "Beş nefes al", not: "Olduğun yerde, üç dakika.", dk: 3, kalan: { ofke: 0.6, gergin: 0.6, korku: 0.65 }, said: ["İçine çektin, tuttun, bıraktın. Dördüncüde biri \"iyi misin\" diye sordu.", "Beş nefes. Üçüncüsünde saymayı unuttun; iyi işaret.", "Aldığın nefes egzoz kokuyordu; yine de nefesti."] },
  { id: "dus", label: "Duşa gir", not: "Evde, bir çeyrek.", dk: 15, evde: true, kalan: { gergin: 0.5, ofke: 0.7, biktim: 0.75, keder: 0.85 }, said: ["Su sıcaktı. Bir şarkının sadece nakaratını söyledin, altı kere.", "Duşta herkese cevabını verdin. Hepsi haklı buldu.", "Buhar aynayı kapattı; bir süre kendine bakmadın, iyi geldi."] },
  { id: "agla", label: "Ağla", not: "Evde. Ne kadar sürerse.", dk: 12, evde: true, kalan: { keder: 0.45, ofke: 0.6, utanc: 0.6, gergin: 0.8 }, said: ["Ağladın. Yüzünü yıkadın. Havlu bir şey sormadı.", "Bir reklama ağladın; reklam deterjandı.", "Yastık ıslandı, ters çevirdin. Öbür yüzü serindi."] },
  { id: "muzik", label: "Kulaklığı tak, bir şarkı aç", not: "Yirmi dakika. Kimse \"efendim\" demez.", dk: 20, kalan: { keder: 0.8, biktim: 0.55, gergin: 0.8, ofke: 0.75 }, said: ["Aynı şarkıyı dört kere dinledin. Dördüncüde sana yazılmış oldu.", "Yürürken adımın şarkıya uydu; şarkı da sana.", "Şarkı bitti, kulaklığı çıkarmadın. Kimse konuşmasın diye."] },
  { id: "gulup", label: "Gülüp geç", not: "Kendine.", dk: 2, kalan: { utanc: 0.5 }, said: ["Aynaya bakıp güldün. Ayna da güldü; aynı fikirdeydiniz.", "\"Ben olsam ben de gülerdim\" dedin. Sendin, güldün.", "Yüksek sesle anlattın kendine. Komik yerini buldun; vardı."] },
];

/** What can be said about it to somebody, on top of everything else one may say. `need`: how close they have to be. */
export interface Dert {
  k: Hal;
  label: string;
  need: number;
  /** What they say; the one who hears it is `{ad}`. */
  t: string[];
  /** What is left of it, and what it does between the two. */
  kalan: number;
  rel: number;
}
export const KIBIR = "Anlattın. {ad} \"söylemiştin\" dedi. İlkinde \"helal\" demişti; bu sefer çayına baktı.";
export const DERTLER: Dert[] = [
  { k: "nese", label: "\"Bugün bir güzel, bir güzel…\"", need: 0, kalan: 1.15, rel: 2, t: ["{ad} neden diye sordu, anlattın. Sonunda ikiniz de neden güldüğünüzü unuttunuz.", "\"Bulaşıcı mı bu?\" dedi {ad}. Bulaşıcıydı."] },
  { k: "gurur", label: "\"Sana bir şey anlatayım mı?\"", need: 5, kalan: 0.7, rel: 1.5, t: ["{ad} dinledi, başını salladı. \"Helal\" dedi. Tek kelime; tam yerindeydi.", "Anlattın. {ad} \"ben de bir keresinde\" diye başladı. Olsun."] },
  { k: "ask", label: "Ondan bahset", need: 15, kalan: 1.05, rel: 2, t: ["Yarım saat anlattın. {ad} bir kere \"kim bu?\" dedi, bir daha soramadı.", "\"Belli oluyor\" dedi {ad}. \"Neremden?\" dedin. \"Üç şekerden.\""] },
  { k: "ilham", label: "Aklındakini anlat", need: 8, kalan: 0.9, rel: 1.5, t: ["{ad} \"olur bu\" dedi. Kimin aklına ne gelse önce bunu duymak ister.", "Peçeteye çizdin. {ad} peçeteyi cebine koydu; biri saklasın."] },
  { k: "huzur", label: "Bir şey deme, yanında dur", need: 12, kalan: 1.1, rel: 2.5, t: ["{ad} da bir şey demedi. İkinizden biri konuşsaydı bozulurdu.", "Yan yana durdunuz. {ad} sonunda \"iyi oldu\" dedi; neyin iyi olduğunu sormadın."] },
  { k: "ofke", label: "Sinirini ondan çıkar", need: -100, kalan: 0.5, rel: -6, t: ["{ad} bir şey yapmamıştı. Bunu ikiniz de biliyordunuz; sen iki dakika sonra bildin.", "Bağırdın. {ad} \"geçti mi?\" dedi. Geçmişti. Daha kötüsü buydu."] },
  { k: "ofke", label: "\"Ne oldu biliyor musun?\" de, anlat", need: 18, kalan: 0.45, rel: 2, t: ["Anlattın; {ad} senin yerine küfretti. Rahatladın, o sinirlendi.", "\"Haklısın\" dedi {ad}. Haklı olup olmadığına bakmadan; dostluk biraz budur."] },
  { k: "gergin", label: "\"Aklım bir yerde\" de", need: 15, kalan: 0.6, rel: 2, t: ["\"Belli\" dedi {ad}. \"Çayı tuzluyorsun.\" Birlikte bir liste yaptınız; üç maddeymiş hepsi.", "{ad} çözmedi, dinledi. Çözmüş kadar oldu."] },
  { k: "keder", label: "İçini dök", need: 25, kalan: 0.4, rel: 4, t: ["{ad} hiç konuşmadı. Arada bir çay doldurdu. En doğru cevap oymuş.", "Anlatırken bir yerde sesin gitti. {ad} öbür tarafa baktı, geri gelsin diye."] },
  { k: "utanc", label: "Rezilliğini kendin anlat", need: 12, kalan: 0.35, rel: 3, t: ["{ad} gülmemeye çalıştı, olmadı. Sen de tutamadın. Artık komik bir hikâye.", "\"Bir şey mi bu?\" dedi {ad}, kendi rezilliğini anlattı. Kazandı."] },
  { k: "korku", label: "\"Biraz yanında durabilir miyim?\"", need: 10, kalan: 0.45, rel: 3, t: ["{ad} sebebini sormadı, kenara çekildi. Kenarda iki kişilik yer varmış.", "\"Dur tabii\" dedi {ad}. Konuyu değiştirdi: hava, domates, kaldırım. Nabzın domateste düştü."] },
  { k: "biktim", label: "\"Hadi bir şey yapalım\" de", need: 14, kalan: 0.5, rel: 2.5, t: ["{ad} \"ne yapalım\" dedi. Kaldırımda çizgiye basmadan yürüdünüz. Bir şeydi.", "\"Ben de bunu diyecektim\" dedi {ad}. Kimse kimsenin ne diyeceğini bilmiyordu."] },
];
