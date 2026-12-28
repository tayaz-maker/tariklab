// The people one comes from: where they live, what kind of a house it was, and what they ring about on a Sunday evening.
// What each answer leaves behind is written small, as at work (world/work/moments.ts): r how close the one who rings feels, a the
// other parent, k the brother or sister, m spirits, e energy, i the name one has in the street, p lira out of the purse or
// into it, d lira borrowed from home without interest, g gold coins from a mother's drawer, f food for the larder, s the health
// of whoever is ill, z days one goes there for, y days they come here for, b neighbours who got a share, c how clean it is,
// q per cent of what is owed to them.
import type { Attr } from "../../core/types.ts";
import type { Way } from "../work/moments.ts";
import { TOWNS_PL } from "./pl.ts";

export type Town = {
  id: string;
  name: string;
  /** Hours on the coach, and a ticket one way in 2017 lira. */
  hours: number;
  fare: number;
  /** What the parcel from there smells of. */
  koli: string;
  /** What they say about the place, always. */
  hava: string;
  /** Too far for a coach; or there is a train. */
  air?: boolean;
  tren?: boolean;
};
export const TOWNS: Town[] = [
  { id: "ordu", name: "Ordu", hours: 14, fare: 85, koli: "fındık, mısır unu ve kapağı bantlı turşu", hava: "Burada yağmur var. Burada hep yağmur var." },
  { id: "trabzon", name: "Trabzon", hours: 17, fare: 100, koli: "tereyağı, kolot peyniri ve nedeni sorulmayan bir hamsi", hava: "Deniz dalgalı, biz de." },
  { id: "sivas", name: "Sivas", hours: 13, fare: 80, koli: "tulum peyniri, madımak ve üç kilo sessizlik", hava: "Kar kalktı. Yarın yine gelir." },
  { id: "malatya", name: "Malatya", hours: 15, fare: 90, koli: "kuru kayısı, kuru kayısı ve küçük bir poşette kuru kayısı", hava: "Kayısı çiçek açtı. Don vurmazsa iyi." },
  { id: "adana", name: "Adana", hours: 13, fare: 80, koli: "salça, turunç reçeli ve acısı kapaktan geçen biber", hava: "Sıcak. Nisan ama sıcak. Ocakta da sıcaktı." },
  { id: "antep", name: "Gaziantep", hours: 16, fare: 95, koli: "nar ekşisi, fıstık ve yemekten sayılmayan bir tepsi baklava", hava: "Hava iyi, baklava daha iyi." },
  { id: "diyarbakir", name: "Diyarbakır", hours: 18, fare: 105, koli: "örgü peyniri, sumak ve karpuz büyüklüğünde bir ekmek", hava: "Dicle yükselmiş. Kimseye bir şey dememiş." },
  { id: "van", name: "Van", hours: 22, fare: 125, koli: "otlu peynir; otobüsün yarısı kokusunu biliyor", hava: "Göl aynı göl. Kedi de aynı kedi." },
  { id: "konya", name: "Konya", hours: 10, fare: 65, koli: "bulgur, tarhana ve düz bir ovanın bütün sabrı", hava: "Düz. Hava da düz." },
  { id: "kastamonu", name: "Kastamonu", hours: 8, fare: 55, koli: "pastırma, sarımsak ve ıhlamur; sırayla koklayınca anlaşılıyor", hava: "Sis var. Sis dağılınca dağ var." },
  { id: "mersin", name: "Mersin", hours: 13, fare: 80, koli: "limon, cezerye ve komşunun da bir şey katması", hava: "Deniz çarşaf. Çarşafı da astık." },
  { id: "manisa", name: "Manisa", hours: 8, fare: 55, koli: "zeytin, üzüm pekmezi ve kesme mesir macunu", hava: "Üzüm iyi bu yıl. Her yıl iyi derler." },
  { id: "edirne", name: "Edirne", hours: 3, fare: 30, koli: "beyaz peynir, badem ezmesi ve süpürge biçiminde bir mum", hava: "Rüzgâr var; iki ülkeden birden esiyor." },
  { id: "duisburg", name: "Duisburg", hours: 6, fare: 330, koli: "çikolata, kahve ve üç litre deterjan; hepsi \"orada bulunmaz\"", hava: "Wetter grau. Ama düzenli gri.", air: true },
];

/** What kind of a house it was: the two of them, what they live on, and how the talk goes at table. */
export type House = {
  id: string;
  name: string;
  /** For the creator, and for whoever tells it. */
  text: string;
  anne: string[];
  baba: string[];
  /** What they could spare at the most, in lira. */
  can: [number, number];
  /** How often the wedding comes up. */
  baski: number;
};
export const HOUSES: House[] = [
  { id: "memur", name: "Memur", text: "Ayın on beşi bayramdı, gerisi hesap. Bavullar hep yarı doluydu: tayin.", anne: ["emekli öğretmen", "emekli hemşire", "ev hanımı"], baba: ["tapu memuru", "emekli postacı", "nüfus memuru"], can: [900, 2200], baski: 1 },
  { id: "esnaf", name: "Esnaf", text: "Dükkân evin salonuydu, müşteri de akraba. Veresiye defteri aile albümünden kalındı.", anne: ["dükkânın asıl sahibi", "ev hanımı"], baba: ["zahireci", "manifaturacı", "nalbur"], can: [600, 2600], baski: 1.2 },
  { id: "ciftci", name: "Çiftçi", text: "Toprak çok, para mevsimlik. Hasatta herkes amcaydı, borçta kimse.", anne: ["tarlada, bahçede, her yerde", "ev hanımı"], baba: ["çiftçi", "emekli tarım işçisi"], can: [300, 1700], baski: 1.5 },
  { id: "isci", name: "İşçi", text: "Vardiya sofrası: biri yerken öbürü uyurdu. Pazar günü herkes aynı anda uyanıktı, yadırgardınız.", anne: ["fabrikada paketçi", "evlere temizliğe gider", "ev hanımı"], baba: ["emekli tornacı", "vardiya amiri", "şoför"], can: [300, 1200], baski: 1 },
  { id: "dagilmis", name: "Dağılmış", text: "İki ev, iki anahtar, tek çocukluk. Bayramın sabahı ayrı, öğleni ayrıydı.", anne: ["kuaför", "muhasebeci", "terzi"], baba: ["kamyoncu", "emlakçı", "\"serbest\""], can: [300, 1500], baski: 0.7 },
];
export const houseOf = (id: string): House => HOUSES.find((q) => q.id === id) ?? HOUSES[3];
export const townOf = (id: string): Town => TOWNS.find((q) => q.id === id) ?? TOWNS_PL.find((q) => q.id === id) ?? TOWNS[2];
export const KIN_NAMES = {
  anne: ["Emine", "Hatun", "Fadime", "Sevim", "Gülizar", "Nezahat", "Şerife", "Melahat", "Zehra", "Hanife", "Saniye", "Türkan"],
  baba: ["Mustafa", "İsmet", "Rıza", "Hüseyin", "Bekir", "Osman", "Kâzım", "Dursun", "Yaşar", "Ali İhsan", "Cemal", "Sabri"],
  k: ["Büşra", "Merve", "Gizem", "Tuğba", "Esra", "Kübra", "Pınar"],
  e: ["Furkan", "Oğuz", "Serdar", "Yiğit", "Berat", "Samet", "Taylan"],
} as const;
/** What the younger one is at, and from which age on one can be at it. */
export const SIBLING_JOBS: [number, string][] = [[0, "lisede; devamsızlığı devamlı"], [18, "üniversite sınavına hazırlanıyor; üçüncü kez"], [18, "kargoda çalışıyor"], [19, "\"iş bakıyor\""], [18, "berberde, usta olmasına bir makas kaldı"], [20, "otelde ön büroda, geceleri"], [18, "evde video çekiyor; izleyen yirmi kişi"], [24, "belediyede sözleşmeli"], [26, "kuaför, kendi dükkânı yolda"], [30, "minibüs hattında, kendi arabası"]];

export type KinWho = "anne" | "baba" | "kardes";
export type Ring = {
  id: string;
  who: KinWho;
  text: string;
  ways: Way[];
  /** Not again for so many days; 0: once in a life. */
  gap: number;
  /** In which houses; and what must be so. */
  ev?: string[];
  if?: "bekar" | "issiz" | "isli" | "sabikali" | "dukkanli" | "okullu" | "hasta" | "yakin" | "bozdurdu" | "kuskun" | "evli" | "borclu" | "uzak" | "mulksuz" | "mulklu" | "bayram" | "ikisi";
  /** Drawn so many times more often than the others. */
  w?: number;
};
const R = (id: string, who: KinWho, gap: number, text: string, more: Partial<Ring>, ...ways: Way[]): Ring => ({ id, who, gap, text, ways, ...more });
const at = (a: Attr, n: number): [Attr, number] => [a, n];

/** {sen}: how they call the player; {aday}: the neighbour's son or daughter; {koli}: what comes from there; {hava}: what it
 *  is like there; {kar}: the brother or sister; {abi}: how that one calls the player; {hasta}: whoever is ill; {baba}, {anne}. */
export const RINGS: Ring[] = [
  R("yemek", "anne", 100, "\"Ne yedin?\" Selam yok, nasılsın yok. Önce bu.", { w: 1.5 },
    ["\"Dolma\" de", at("maske", 4), "\"Kim yaptı?\" Bir soru daha hazırlamış; onu da geçtin.", "r4 m2", "\"Sesinden belli, makarna yedin,\" dedi. Makarna sesi ele veriyormuş.", "r2 m1"],
    ["\"Makarna\"", null, "\"Yine mi?\" Arkadan babanın sesi: \"Bırak {sen}, İtalya'da da yiyorlar.\"", "r3 a1 m1"],
    ["\"Sen ne yaptın?\"", null, "Yirmi dakika anlattı. Tarifi öğrendin. Malzemesi orada, sen burada.", "r6 m2 e-1"]),
  R("kamera", "anne", 160, "Görüntülü arıyor. Ekranda tavan var, bir de annenin alnının üst yarısı.", {},
    ["Tavanla konuş", null, "Tavan iyi dinliyor. On dakika sonra telefon devrildi; ev halkını ayaklarından tanıdın.", "r5 m4"],
    ["Telefonu tutmayı öğret", at("zihin", 4), "Öğrendi. Artık tavan yok, çok yakından bir göz var.", "r6 m2", "Kapattı, açtı, mutfağın lambasını aradı. Lamba açtı.", "r3 m3"]),
  R("evlen", "anne", 120, "\"Nermin'in {aday} ne oldu biliyor musun? Diş hekimi. Boyu da uzun. İlgilenmiyorum, laf olsun diye söylüyorum.\"", { if: "bekar", w: 1.4 },
    ["\"Kısmet anne\"", null, "\"Kısmet kapıya gelmez, kapı kısmete gider,\" dedi. Atasözü kendisinin.", "r1"],
    ["Konuyu havaya getir", at("karizma", 4), "Hava konusu on iki dakika tuttu. Rekorun.", "r3 m2", "\"Havayı boş ver,\" dedi. \"Boyu uzun diyorum.\"", "m-1"],
    ["\"Diş hekimine ihtiyacım var aslında\"", null, "Sevindi. Sonra anladı. Sonra yine de numarayı yolladı.", "r2 m2"]),
  R("cati", "anne", 260, "\"Bir şey isteyeceğim ama isteme sayılmaz,\" dedi. Çatı akıyormuş; usta dört yüz lira demiş.", { ev: ["ciftci", "isci", "dagilmis", "esnaf"] },
    ["₺400 gönder", null, "Duanı aldın. Usta parasını aldı. Çatı hiçbirini almadı ama bir haftadır akmıyormuş.", "p-400 r12 a6 m3"],
    ["Yarısını gönder", null, "\"Kalanını baban yapar,\" dedi. Bu cümlede bir tehdit vardı, kime belli değil.", "p-200 r6 a-1"],
    ["\"Bu ay olmaz\"", null, "\"Olsun, leğen koyarız,\" dedi. Leğenin sesini de dinletti.", "r-4 m-2"]),
  R("baba", "baba", 150, "Baban arıyor. Baban aramaz. Son aradığında yanlış basmıştı. \"Nasılsın?\" dedi, sonra ikiniz de sustunuz.", {},
    ["Sen de sus", null, "Kırk saniye. \"İyi o zaman,\" dedi. En uzun konuşmanızdı.", "r7 m4"],
    ["\"Baba bir şey mi oldu?\"", null, "\"Yok. Annen dedi ara diye.\" Arkadan annen: \"Ben öyle bir şey demedim.\"", "r4 a2 m3"],
    ["Maçı sor", null, "Yirmi dakika. Hakem hakkında birleştiniz; bir konuda ilk defa.", "r8 m3"]),
  R("borc", "kardes", 150, "{kar} yazmış: \"{abi} müsait misin, önemli değil ama acil.\" Üç yüz lira.", {},
    ["Gönder, sorma", null, "Bir kalp yolladı, yanında bir de cüzdan. Cüzdan boş.", "p-300 k10 m1"],
    ["\"Ne için, onu söyle\"", at("zihin", 4), "Kulaklık. İki yüzü kulaklık, yüzü \"lazım olur\". Yüzünü yolladın, lazım olmuş.", "p-100 k5", "\"Boş ver,\" yazdı. Üç nokta koydu. Sonra bir nokta daha.", "k-3 m-1"],
    ["\"Yok\"", null, "Görüldü. Görüldüğünün görüldüğünü de gördün.", "k-5"]),
  R("misafir", "kardes", 300, "{kar} İstanbul'a geliyor. \"Üç gün, koltukta yatarım, ses çıkarmam.\"", {},
    ["\"Gel\"", null, "Dokuz gün kaldı. Koltuk onun şeklini aldı, buzdolabı da.", "p-90 k12 m6 r3"],
    ["\"Otelini tutayım\"", null, "Otelden seni aradı: \"Burada kahvaltı var {abi}, sende yoktu.\"", "p-240 k5"],
    ["\"Bu hafta olmaz\"", null, "Annen iki dakika sonra aradı. Kardeşin yavaştır, haber hızlı.", "k-7 r-3"]),
  R("tarla", "baba", 0, "Amcan tarlanın ortasından ip geçirmiş. \"Dedem öyle demişti,\" diyor. Deden bunu başka kimseye dememiş.", { ev: ["ciftci"] },
    ["\"Avukata verelim\"", null, "Dava açıldı. Avukat dosyayı torununa da göstereceğini söyledi; torunu daha doğmamış.", "p-350 r8 m-2"],
    ["Amcanı sen ara", at("karizma", 6), "İp toplandı. Amcan \"Zaten çamaşır ipiydi,\" dedi. Kimse sormadı.", "r14 a5 i1", "Amcan seni de tarladan saydı: ip artık İstanbul'dan geçiyor.", "r-3 m-4"],
    ["\"Bölünsün gitsin\"", null, "Baban sustu. İpin öbür yanında dedenin ceviz ağacı kaldı.", "r-10 a-4 p900"]),
  R("hasta", "anne", 60, "\"Önemli bir şey değil,\" dedi. Bu cümleyi yalnız önemli şeylerde kurar. {hasta} hastanedeymiş, tansiyon.", { if: "hasta", w: 6 },
    ["Hemen git", null, "Kapıda seni görünce \"Niye geldin?\" dedi, elini de bırakmadı.", "z2 r12 a10 k4 s24"],
    ["₺500 gönder, kardeşin baksın", null, "Kardeşin baktı. Faturayı da baktı; ikisini de sana yolladı.", "p-500 r3 k-4 s14"],
    ["Her akşam ara", null, "Bir hafta aynı saatte aradın. Üçüncü gün hemşire açtı: \"Bugün daha iyi, sizi bekliyor.\"", "r6 a4 e-2 s9 m-2"]),
  R("koli", "anne", 85, "Kargodan aradılar: on dört kilo. Gönderen annen, içindekiler: \"bir iki bir şey\".", { w: 2 },
    ["Dolaba diz", null, "{koli}. Bir haftalık yemek, iki haftalık koku.", "f3 r3 m4"],
    ["Komşulara dağıt", null, "{koli}. Üç kapı çaldın, üç tabak gitti. İkisi boş döndü, biri aşureyle.", "f1 b3 i2 m3 r1"],
    ["\"Zahmet etme anne\"", null, "\"Zahmet değil,\" dedi, gücendi. Sonraki koli yirmi kilo gelecek.", "f3 r-2 m2"]),
  R("davet", "anne", 240, "Halanın kızı evleniyor. Davetiyenin arkasına annen yazmış: \"Gelmezsen de olur.\" Altını iki kere çizmiş.", {},
    ["Git", null, "Halaya tutuştun, bacağın üç gün tutmadı. Çeyreği taktın, adını iki kere anons ettiler; birinde başkasınınkiydi.", "z2 p-250 r10 a6 k4 m7"],
    ["Çeyreği yolla", null, "Annen senin yerine takmış, fotoğrafını çekmiş. Fotoğrafta çeyrek yok, parmak var.", "p-250 r4"],
    ["Gelmezsen de olurmuş", null, "Olmazmış.", "r-8 a-2 m-2"]),
  R("neis", "baba", 160, "\"Ne iş yapıyorsun?\" diye sordu. Cevabı kahvede anlatacak; ona göre konuş.", { if: "issiz" },
    ["Olduğu gibi anlat", null, "\"Çalışana iş çoktur,\" dedi. Kahvede ne dediğini öğrenemedin ama iki kere çay ısmarlamış.", "r5 m1"],
    ["\"Lojistik\"", at("maske", 4), "Kahvede \"İstanbul'da lojistikte\" demiş. Kimse ne olduğunu sormamış; kendisi de.", "r7 m2", "\"Hamallık yani,\" dedi. Öyle.", "r2 m-1"]),
  R("isli", "baba", 300, "\"İşe girmişsin,\" dedi. \"Sigortan var mı?\" Babanın dilinde bu, seninle gurur duyuyorum demektir.", { if: "isli" },
    ["\"Var\"", null, "\"İyi,\" dedi. Sonra telefonu annene uzattı; sesi biraz kısıktı.", "r8 a4 m5"],
    ["\"Maaş da fena değil\"", null, "\"Maaşı sormadım,\" dedi. Rakamı bekledi.", "r5 m2"]),
  R("sabika", "anne", 0, "\"Bana bir şey söylediler,\" dedi annen. \"İnanmadım.\" İnanmış.", { if: "sabikali", w: 3 },
    ["Doğruyu anlat", null, "Uzun sustu. Sonra \"Yemek yiyor musun?\" dedi. Affetmek onlarda böyle söyleniyor.", "r-3 a-6 m3"],
    ["\"İsim benzerliği\"", at("maske", 6), "\"Biliyordum,\" dedi. Bilmiyordu. Gece uyuyamadın.", "r2 m-5", "\"Soyadı da mı benziyor?\" dedi. Sesi çok sakindi; keşke bağırsaydı.", "r-12 a-8 m-7"],
    ["Telefonu kapat", null, "Çevir sesi. Annen iki gün aynı koltukta oturmuş, kardeşin söyledi.", "r-10 a-5 m-6"]),
  R("dukkan", "baba", 0, "\"Dükkân açmışsın,\" dedi baban. \"Kepengi kim kaldırıyor?\"", { if: "dukkanli" },
    ["\"Ben\"", null, "\"İyi. Kepengi sahibi kaldırır,\" dedi. Sonra on beş dakika kepenk yağı anlattı. Haklı çıktı.", "r10 a4 m4"],
    ["\"Eleman var\"", null, "\"Elemanın kasası senin kasan değildir,\" dedi. O gece kasayı iki kere saydın.", "r3 m-1"]),
  R("okul", "baba", 0, "\"Bu yaşta okul mu?\" dedi baban. Arkada annen ağlıyordu; iyi anlamda.", { if: "okullu" },
    ["\"Geç olsun, güç olmasın\"", null, "\"Güç olsun da olsun,\" dedi. Atasözünü düzelttiğini sanıyordu, düzeltmişti de.", "r8 a10 m5"],
    ["\"Harcı biraz fazla\"", null, "Ertesi gün hesabına dört yüz lira yattı. Açıklama: \"KİTAP\". Büyük harfle.", "r2 a4 p400 m3"]),
  R("iki", "anne", 110, "Annen \"Cumartesi gel,\" diyor. Baban da \"Cumartesi,\" diyor. Dünyada tek cumartesi var.", { ev: ["dagilmis"], w: 2 },
    ["Anneye söz ver", null, "Baban \"Anladım,\" dedi. Anladığı belliydi, o yüzden fenaydı.", "r8 a-6"],
    ["Babana söz ver", null, "Annen \"Tabii, git,\" dedi. Sonra uzun uzun bir tencere kapağı düştü.", "r-6 a8"],
    ["Sabah biri, akşam öbürü", null, "İkisinde de sofraya oturdun, ikisinde de \"Az yedin,\" dediler. Dönüş yolunda midenin fikri vardı.", "r4 a4 e-14 m-1"]),
  R("grup", "kardes", 120, "Aile grubunda altmış iki mesaj: kırk günaydın, yirmi bir gül, bir de eniştenin yanlışlıkla attığı fiş.", {},
    ["\"Günaydın\" yaz", null, "Yedi kişi cevap verdi. Saat akşamın sekizi.", "r2 a2 k2 m1"],
    ["Fişi sor", at("zihin", 3), "Enişte gruptan çıktı. Hala eklendi. Enişte geri geldi. Kimse konuşmadı.", "k5 m5", "\"O fiş babanındı,\" yazdılar. Grup üç gün sustu.", "a-3 m2"],
    ["Sessize al", null, "Fark edildi. Nasıl fark edildiği hâlâ araştırılıyor.", "r-2 m2"]),
  R("emekli", "baba", 0, "Baban emekli oldu. \"Artık evdeyim,\" dedi. Arkadan annenin sesi: \"Artık evde.\"", { ev: ["memur", "isci", "esnaf"] },
    ["Olta takımı yolla", null, "Her sabah gölete gidiyormuş. Balık yok. Annen balık olmasın diye dua ediyormuş; dönüşü gecikiyor.", "p-180 r12 a8 m3"],
    ["Anneni dinle", null, "Bir saat konuştu. Babanın bulaşık makinesini nasıl dizdiğini artık sen de biliyorsun.", "a12 r-1 m-1"],
    ["\"Kahveye yazıl baba\"", null, "Yazılmış. Kahve de iki hafta sonra emekli olmak istemiş.", "r5 a2 m2"]),
  R("donus", "anne", 210, "\"Ne zaman dönüyorsun?\" Odan duruyormuş. İçinde ütü masası da duruyormuş.", { if: "uzak" },
    ["\"Hayatım burada anne\"", null, "\"Hayatın nerede olursa olsun da çorabını giy,\" dedi.", "r1 m1"],
    ["\"Belki bir gün\"", null, "\"Bir gün\" dedin ya, takvime yazdı. Hangi güne yazdığını söylemedi.", "r5 m-2"],
    ["\"Siz gelin\"", null, "Kapatmadan valizi indirmiş.", "y6 r8 a4"]),
  R("geliyoruz", "anne", 280, "\"Bir haftalığına geliyoruz,\" dedi annen. Sormadı. Bileti almış, cam kenarı.", { w: 1.2 },
    ["\"Gelin\"", null, "Kapıdan girince önce banyoya baktı, sonra sana.", "y7 r8 a6"],
    ["\"Ben geleyim, yorulmayın\"", null, "Bileti yaktı, sen aldın. Kapıda \"Zayıflamışsın,\" dedi; iki kilo almıştın.", "z3 r7 a6"],
    ["\"Ev müsait değil\"", at("karizma", 6), "\"Boya yapılıyor,\" dedin. Boya deyince akan sular durur.", "r-1 m-1", "\"Biz yabancı mıyız?\" dedi. Valizi geri açtığı duyuldu.", "r-10 a-5 m-3"]),
  R("altin", "anne", 0, "Kargodan bir çorap çıktı. Çorabın içinde çorap, onun içinde bir çeyrek altın. Kâğıtta: \"Darda kalırsan.\"", { if: "yakin" },
    ["Sakla", null, "Çeyreği çorabına geri koydun. Çorabı giymedin; çorap artık kasa.", "g1 r4 m5"],
    ["Geri gönder", null, "Geri geldi. Bu sefer iki çorap.", "g1 r2 m4"]),
  R("ceyrek", "anne", 0, "\"Çeyrek duruyor mu?\" diye sordu annen. Bu bir soru değil, bir sınav.", { if: "bozdurdu", w: 5 },
    ["\"Duruyor\"", at("maske", 6), "\"İyi,\" dedi. İnandı ya da inanmayı seçti; annelerde fark edilmiyor.", "r1 m-3", "\"Agop söyledi,\" dedi. Agop'u nereden tanıdığını hiçbir zaman öğrenemeyeceksin.", "r-8 m-4"],
    ["\"Bozdurdum\"", null, "Sustu. \"Onun için verdim ya,\" dedi. Sesini ilk defa yaşlı buldun.", "r2 m-1"]),
  R("ilac", "kardes", 170, "{kar} arıyor, fısıldıyor: \"Babam ilacını içmiyor. Sana söyleme dedi, o yüzden söylüyorum.\"", {},
    ["Babanı ara", at("karizma", 5), "\"Kim dedi?\" dedi. \"Kimse,\" dedin. İçmiş. Kimin dediğini de anlamış.", "a5 k4 s12", "\"Benim ilacım sensin,\" deyip konuyu kapattı. Güzel laf; ilaç hâlâ kutuda.", "a2 m-2"],
    ["\"Çorbasına kat\"", null, "Kardeşin katmış. Baban çorbayı beğenmiş; tarifini soruyor.", "k5 s8 m2"]),
  R("harita", "anne", 0, "Annen telefonda haritayı bulmuş. \"Evinin önünde beyaz bir araba var,\" diyor. \"O kim?\"", {},
    ["\"Anne o fotoğraf iki yıllık\"", null, "\"İki yıldır orada mı duruyor?\" dedi. Plakayı da not almış.", "r4 m5"],
    ["\"Komşunun\"", null, "Artık her aradığında komşunun arabasını soruyor.", "r5 m2"]),
  R("ses", "anne", 200, "Yedi dakikalık bir ses kaydı. İlk dört dakikası \"Bu çekiyor mu?\"", {},
    ["Hepsini dinle", null, "Son yirmi saniyede \"Seni çok özledim,\" diyor. Sonra yine \"Çekiyor mu?\"", "r7 m6 e-1"],
    ["\"Yazar mısın anne\"", null, "Yazdı: \"TAMAM.\" Büyük harf, nokta. Üç gün aramadı.", "r-3 m-1"]),
  R("borcun", "baba", 45, "\"Acelesi yok,\" dedi baban. Bu cümle bir tarih içeriyordu, gizliden.", { if: "borclu", w: 5 },
    ["Yarısını yolla", null, "\"Hepsini isteyen mi oldu?\" dedi. Parayı saydığı duyuldu.", "q50 r5"],
    ["\"Ay başında\"", null, "\"Hangi ay?\" dedi. Şaka yapıyordu. Galiba.", "r-3 m-2"],
    ["Hepsini yolla", null, "\"Evlatla hesap olmaz,\" dedi. Deftere de çizgisini çekmiş.", "q100 r9 a4 m3"]),
  R("kusluk", "kardes", 40, "{kar} yazmış: \"Annem küs sana. Küs olduğunu söylemememi söyledi.\"", { if: "kuskun", w: 6 },
    ["Hemen ara", null, "Üçüncü çalışta açtı. Telefonun başındaymış. \"Kim arıyor?\" dedi.", "r12 a4 m2"],
    ["Çiçek yolla", null, "Çiçek yarın kurur, diye söylendi. Vazoyu üç kere değiştirmiş.", "p-70 r15 m1"],
    ["\"Geçer\"", null, "Geçmedi. Geçmeyen şeylerin adı annelerde birikir.", "r-6 k-2 m-3"]),
  R("torun", "anne", 150, "\"Biz de yaşlanıyoruz,\" dedi annen. Bu cümlenin sonunda hep bir torun vardır.", { if: "evli" },
    ["\"Anne…\"", null, "\"Ben bir şey demedim,\" dedi. Patiği yarılamış.", "r1 m-1"],
    ["\"Konuşuyoruz\"", null, "O gün altı akraba haber almış; ikisi isim önerdi.", "r7 a4 m1"],
    ["\"Kediyle başlayalım dedik\"", null, "Uzun bir sessizlik. \"Kedinin adı ne?\"", "r3 m3"]),
  R("bayram", "anne", 0, "Arife günü. \"Yarın bayram,\" dedi annen; takvimi yokmuşsun gibi. {aracta} yer varmış, baban sordurmuş.", { if: "bayram" },
    ["Git", null, "Kapıda üç kuşak ayakkabı vardı. El öptün, elin öpüldü; ikisine de alışamadın.", "z3 r11 a11 k6 m6"],
    ["\"Siz gelin\"", null, "\"Olur mu öyle,\" dedi. Olur muydu? Oldu; bileti çevirmişler.", "y4 r7 a5"],
    ["Telefonla kutla", null, "Telefon elden ele dolaştı. On bir kişiyle bayramlaştın, dokuzunu tanıdın.", "r1 a1 m-1"]),
  R("dolandirici", "baba", 0, "Baban fısıldıyor: \"Savcı aradı. Hesabımı kurtarmak için parayı başka hesaba alacaklarmış. Kimseye söyleme dedi, o yüzden sana söylüyorum.\"", {},
    ["\"Baba kapat, o savcı değil\"", null, "\"Ben anladım zaten,\" dedi. Anlamamıştı; bir saat sonra savcıyı geri arayıp sövmüş.", "r9 a7 m2"],
    ["\"Numarayı bana ver\"", at("sokak", 5), "Savcıyı sen aradın. Üçüncü soruda savcılığı bıraktı.", "r12 a8 i1 m4", "Savcı seni de ikna etmeye çalıştı. İki dakika boyunca fena da gitmedi.", "r6 m-1"]),
  R("sifre", "baba", 0, "Baban devlet kapısının şifresini unutmuş. İpucu: \"Annenin doğum tarihi.\" Evde bu konuda üç ayrı görüş var.", {},
    ["Üçünü de dene", null, "Üçüncüde hesap kilitlendi. Annen o tarihi zaten kendisi uydurmuş; daha küçükmüş.", "r4 a5 m5"],
    ["Yeni şifre al", at("zihin", 4), "Yeni şifre: dördüncü bir görüş. Kâğıda yazıp buzdolabına astılar.", "r8 a3", "Telefona gelen kodu yüksek sesle okudu. Kahvede.", "r3 m2"]),
  R("hali", "anne", 0, "İki halı fotoğrafı yolladı. \"Hangisi?\" İkisi de bej. Biri daha bej.", {},
    ["\"Soldaki\"", null, "\"Ben de sağdakini beğenmiştim,\" dedi. Sağdaki geldi. Seçim kutlandı.", "r5 m3"],
    ["\"Daha bej olan\"", null, "\"Gözün varmış,\" dedi. Bej konusunda bugüne kadar aldığın tek övgü.", "r7 m4"],
    ["\"Halıya ihtiyacınız var mı?\"", null, "Soru havada kaldı. Halı geldi.", "r-1 m1"]),
  R("kombi", "baba", 0, "\"Kombi ötüyor,\" dedi baban. Telefonu kombiye tuttu. Kombi haklı gibi ötüyordu.", {},
    ["Telefonda tarif et", at("zihin", 4), "Kırk dakika, on bir düğme. Sustu. Kombi de, baban da.", "r9 a5 m2", "Yanlış düğme. Komşunun kombisi de öttü. Nasıl olduğunu kimse bilmiyor.", "r3 m2"],
    ["Servis yolla · ₺120", null, "Servis geldi, fişi taktı, gitti. Baban \"Ben de onu diyecektim,\" dedi.", "p-120 r6 a4"]),
  R("komsuoglu", "anne", 0, "\"Sevim'in oğlu ev almış,\" dedi annen. Sevim'i tanımıyorsun. Oğlunu artık tanıyorsun.", { if: "mulksuz" },
    ["\"Hayırlı olsun\"", null, "\"Hayırlı olsun tabii,\" dedi. Sonra oğlanın mutfağını dolap dolap anlattı.", "r2 m-2"],
    ["\"Krediyle almıştır\"", null, "\"Peşin,\" dedi annen, fazla hızlı. O akşam sen de kiranı peşin hatırladın.", "r1 m-3"],
    ["\"Sevim kim anne?\"", null, "Kırk dakika. Sevim artık senin de komşun.", "r7 m2 e-2"]),
  R("tapu", "baba", 0, "\"Tapuyu gördün mü?\" dedi baban. \"Kendin gördün mü, elinle?\" Ev alınmış, inanılmamış.", { if: "mulklu" },
    ["Fotoğrafını yolla", null, "Fotoğrafı büyütüp ada, parsel okudu. Sonra annene okudu. Sonra kahveye.", "r12 a10 m5"],
    ["\"Kredisi de var\"", null, "\"Olsun,\" dedi, \"borçsuz ev, evsiz borç olurdu.\" Üstünde bir gün düşündün.", "r7 a4 m1"]),
  R("sigara", "kardes", 0, "{kar} yazmış: \"Babam sigarayı bıraktı. Balkonda bırakıyor, günde dört kere.\"", { if: "ikisi" },
    ["\"Görmemiş gibi yap\"", null, "Herkes görmemiş gibi yapıyor. Baban da görülmemiş gibi yapıyor. Balkon biliyor.", "k4 a2 m2"],
    ["Babanı ara, sor", at("karizma", 5), "\"Bıraktım,\" dedi. Sonra gerçekten bıraktı. Kimin için olduğunu söylemedi.", "a9 k3 s16", "\"Bıraktım,\" dedi. Arkadan çakmak sesi.", "a-2 m-1"]),
  R("yildonumu", "kardes", 330, "Anne babanın evlilik yıl dönümü. {kar}: \"Ortak hediye alalım, sen yüz elli ver, ben fikri vereyim.\"", { if: "ikisi", ev: ["memur", "esnaf", "ciftci", "isci"] },
    ["₺150 ver", null, "Fikir: tansiyon aleti. İkisi de çok sevindi; ilk ölçümde ikisininki de çıktı.", "p-150 r7 a7 k5 s4"],
    ["Fikri de sen ver", at("zihin", 4), "Düğün fotoğraflarını büyüttün. Baban fotoğraftaki adama uzun uzun baktı. \"Zayıfmışım,\" dedi.", "p-60 r12 a12 k2 m3", "Fikrin: ikinci bir tansiyon aleti. İkişer ikişer ölçüyorlar.", "p-90 r5 a5 m2"],
    ["\"Ben ayrıca ararım\"", null, "Aradın. Ayrıca sayıldı.", "r-2 k-4"]),
  R("hal", "kardes", 45, "{kar} arıyor. \"Hiç, öyle,\" dedi. Kardeşlerin \"hiç\"i en az yirmi dakikadır.", {},
    ["Dinle", null, "On sekizinci dakikada geldi asıl konu: yalnız kalmış. Bir şey demedin, kapatmadın da.", "k11 m2 e-2"],
    ["Anlat", null, "Sen anlattın, o dinledi. Sonra \"Ben de seni merak etmiştim,\" dedi. Aynı anda aramışsınız gibi oldu.", "k8 m5"],
    ["\"İşim var, sonra\"", null, "\"Tamam {abi},\" dedi. Tamamı ağırdı.", "k-6 m-1"]),
  R("ders", "kardes", 200, "{kar}: \"{abi} bir şey soracağım, kızma.\" Annenin vazosu. Dedenden kalma. Kalmamış artık.", {},
    ["\"Yapıştır\"", at("zihin", 3), "Yapıştırdı. Annen vazoya baktı, \"Bu çatlak hep vardı,\" dedi. Yoktu.", "k9 m3", "Yapıştırdı, vazo iki santim kısaldı. Annen boyunu ölçmüyor, şimdilik.", "k6 m4"],
    ["\"Söyle, geçer\"", null, "Söyledi. Annen güldü: \"O vazoyu ben yirmi yıl önce kırmıştım, bu üçüncüsü.\"", "k7 r5 m4"]),
  R("bolum", "anne", 150, "Mahalledeki dizinin son bölümünü anlatmanı istedi. Yayın kesilmiş. Sen o diziyi izlemiyorsun.", {},
    ["Uydur", at("maske", 4), "Uydurdun. Ertesi hafta: \"Senin dediğin gibi olmadı ama seninki daha iyiydi.\"", "r9 m5", "\"O adam geçen sezon öldü,\" dedi. Senin anlattığında evleniyordu.", "r5 m4"],
    ["\"Açayım, birlikte izleyelim\"", null, "Telefonlar açık, iki ekran, dört saniye fark. Annen hep önce şaşırdı.", "r13 m6 e-3"]),
];
