// Whoever is born in Poland: the pasts to choose from, the names, the towns their people live in, and what those ring about. Its shape is that of
// world/family/kin.ts and world/people.ts (ORIGINS); each past is one of theirs underneath (`gibi`), so that everything that reads a past goes on reading it.
// Chosen by the owner, 28 December 2026: born in Poland, and off to Turkey from there. It comes after the first screen.
import type { Attr } from "../../core/types.ts";
import type { Way } from "../work/moments.ts";
import type { Ring, Town } from "./kin.ts";

export type Kok = { id: string; gibi: string; label: string; text: string; money: number; /** Words of Turkish from home (world/street/lehce.ts: the first so many). */ dil?: number; /** Enrolled at SGH, with a bed in its hostel. */ sgh?: true };
export const KOKLER: Kok[] = [
  { id: "pl.lodz", gibi: "tasra", label: "Łódź’dan yeni gelen", text: "Dokuma tezgâhları susunca trene bindin. Bavulunda iki kazak, cebinde bir adres. Adres yanlış çıktı, kazaklar doğru.", money: 1150 },
  { id: "pl.tersane", gibi: "asker", label: "Tersaneden çıkan", text: "Gdańsk’ta vinç durdu, sen de. Kolların sağlam, vapur düdüğünü hâlâ mesai sanıyorsun.", money: 1000 },
  { id: "pl.birakan", gibi: "ogrenci", label: "Politeknik’i bırakan", text: "Dördüncü yılda bıraktın. Diploma yok ama bütün laboratuvarın kapı şifresini biliyorsun.", money: 900 },
  { id: "pl.londra", gibi: "gurbetci", label: "Londra’dan dönen", text: "On yıl depo, on yıl yağmur. Birikimin var, tanıdığın yok; çayı sütlü içtiğini de saklıyorsun.", money: 4200 },
  { id: "pl.dukkan", gibi: "esnaf", label: "Dükkânı batmış bakkal", text: "Köşeye zincir market açıldı, köşede sen kaldın. Terazin duruyor, dükkân durmuyor.", money: 750 },
  { id: "pl.memur", gibi: "memur", label: "İstifa etmiş memur", text: "On bir yıl kaşe bastın. Bir sabah kaşeyi kendi dilekçene bastın.", money: 1700 },
  { id: "pl.polonezkoy", gibi: "tasra", label: "Polonezköylü torun", text: "Deden İstanbul’un Polonezköy’ünde doğmuş. Evde üç kelime Türkçe kaldı: çay, hadi, yavaş. Merakı da sana kaldı. Türkçe A1 ile başlarsın.", money: 1200, dil: 18 },
  { id: "pl.sgh", gibi: "tasra", label: "SGH’yi kazanan", text: "Olgunluk sınavı iyi geçti: SGH Management. Kaydın açık, dersler ekimde. O güne kadar yurtta bir odan, buzdolabında bir rafın var.", money: 1600, sgh: true },
];
export const kokOf = (id: string | undefined): Kok | undefined => KOKLER.find((q) => q.id === id);
/** Who writes, for them: a bank, a line, a paper and an office by the river. All of them made up. */
export const KURUM_PL: Record<string, string> = {
  gsm: "Wiślana Sieć", banka: "Bank Wiślany", gazete: "Kurier Wiślany", muhtar: "Semt Dairesi (Urząd)", elektrik: "Wiślana Energia", suidare: "Wiślane Wodociągi", net: "Wiślana Sieć · internet", karakol: "Komisariat", kosehan: "Przychodnia", saglik: "Przychodnia",
};
/** The first line of the paper on New Year's Day. */
export const OCAK_PL = "Asgari ücret net {n}. Ekmek kuyruğunda herkes aynı hesabı yaptı, kimse aynı sonucu bulmadı.";
/** Names for whoever is asked for one; those of the two quarters are left out where the creator draws from them. */
export const ADLAR = {
  e: ["Bartosz", "Jakub", "Maciej", "Wiktor", "Kamil", "Oskar", "Norbert", "Damian", "Artur", "Sebastian"],
  k: ["Hania", "Maja", "Lena", "Nina", "Weronika", "Aniela", "Klara", "Justyna", "Iga", "Marcelina"],
} as const;
export const AKRABA = {
  anne: ["Bogusława", "Danuta", "Elżbieta", "Grażyna", "Halina", "Irena", "Jolanta", "Maria", "Renata", "Teresa"],
  baba: ["Andrzej", "Bogdan", "Czesław", "Edward", "Henryk", "Jan", "Kazimierz", "Mieczysław", "Stanisław", "Zbigniew"],
  k: ["Agata", "Dominika", "Kinga", "Milena", "Paulina", "Zosia"],
  e: ["Dawid", "Hubert", "Konrad", "Mikołaj", "Patryk", "Tymek"],
} as const;
export const TOWNS_PL: Town[] = [
  { id: "lodz", name: "Łódź", hours: 2, fare: 29, koli: "tütsülü sucuk, salatalık turşusu ve bir top kumaş", hava: "Bacalar tütmüyor. Hava temiz, iş yok.", tren: true },
  { id: "krakow", name: "Kraków", hours: 3, fare: 55, koli: "tütsülü peynir, halka çörek ve bir ejderha biblosu", hava: "Sis var. Ejderha da sisten şikâyetçi.", tren: true },
  { id: "gdansk", name: "Gdańsk", hours: 3, fare: 60, koli: "ringa, zencefilli kurabiye ve cep dolusu kehribar", hava: "Rüzgâr denizden. Deniz de rüzgârdan.", tren: true },
  { id: "lublin", name: "Lublin", hours: 3, fare: 40, koli: "soğanlı pide, bal ve kurutulmuş mantar", hava: "Mantar çok bu yıl. Hepsi yenmiyor.", tren: true },
  { id: "bialystok", name: "Białystok", hours: 3, fare: 40, koli: "patates böreği ve peynire sarılmış peynir", hava: "Ormanın ucunda bizon görmüşler. Bizon da onları görmüş.", tren: true },
  { id: "zakopane", name: "Zakopane", hours: 6, fare: 65, koli: "koyun peyniri ve yün çorap; hangisi hangisi, koklayınca belli", hava: "Kar. Dağ. Kar.", tren: true },
  { id: "poznan", name: "Poznań", hours: 3, fare: 55, koli: "haşhaşlı hilal çörek; gramı belgeli", hava: "Saat kulesinde keçiler öğlen yine tokuştu. Berabere.", tren: true },
  { id: "londra", name: "Londra", hours: 5, fare: 260, koli: "çay, yine çay ve üstünde kraliçe olan bir teneke", hava: "Yağmur. Ama kuyrukta.", air: true },
];
/** What the people in Turkey ring about and these do not. */
export const YERLI_ARAMA = new Set(["yemek", "evlen", "misafir", "tarla", "davet", "neis", "altin", "ceyrek", "bayram", "koli", "komsuoglu", "dolandirici"]);
const R = (id: string, who: Ring["who"], gap: number, text: string, more: Partial<Ring>, ...ways: Way[]): Ring => ({ id, who, gap, text, ways, ...more });
const at = (a: Attr, n: number): [Attr, number] => [a, n];
/** Written as in world/family/kin.ts. */
export const RINGS_PL: Ring[] = [
  R("yemekpl", "anne", 100, "\"Ne yedin?\" Merhaba yok. Merhaba ikinci soru.", { w: 1.5 },
    ["\"Pierogi\" de", at("maske", 4), "\"Hangisi?\" dedi. \"Patatesli.\" Bir an sustu. Geçtin.", "r4 m2", "\"Donmuş,\" dedi. Donmuşun sesi varmış.", "r2 m1"],
    ["\"Kebap\"", null, "\"Yine mi?\" Arkadan babanın sesi: \"Sosu hangisi, onu sor.\"", "r3 a1 m1"],
    ["\"Sen ne yaptın?\"", null, "Et suyu. Pazarın et suyu üç saat kaynar, anlatması dört.", "r6 m2 e-1"]),
  R("disci", "anne", 120, "\"Halinka'nın {aday} ne oldu biliyor musun? Notermiş. Notere kim hayır der?\"", { if: "bekar", w: 1.4 },
    ["\"Ben derim anne\"", null, "\"Sen her şeye hayır dersin,\" dedi. \"Evet,\" dedin. Uzun bir sessizlik.", "r2 m2"],
    ["Konuyu havaya getir", at("karizma", 4), "Hava konusu on iki dakika tuttu. {hava}", "r3 m2", "\"Havayı boş ver,\" dedi. \"Noterin yazlığı var diyorum.\"", "m-1"],
    ["\"Numarasını yolla, tapu işim olacak\"", null, "Yolladı. Yanına bir de kalp koydu, sonra kalbi sildi.", "r3 m2"]),
  R("kavanoz", "anne", 85, "Trenin kondüktörü aradı: adına bir koli varmış, içinden cam sesi geliyormuş. Gönderen annen.", { w: 2 },
    ["Dolaba diz", null, "{koli}. On iki de kavanoz. Kapaklarında tarih var, biri geçen yüzyıldan.", "f3 r3 m4"],
    ["Merdivende dağıt", null, "Üç kapı, üç kavanoz. İkisi boş döndü. Boş kavanoz da bir selamdır.", "f1 b3 i2 m3 r1"],
    ["\"Zahmet etme anne\"", null, "\"Zahmet değil, kavanoz,\" dedi, gücendi. \"Boşları geri getir.\" On iki boş kavanoz, bir vicdan.", "f3 r-2 m2"]),
  R("sazan", "baba", 330, "Baban küvete bir sazan koymuş. \"Adını koyma,\" demiş annen. Adı Zenon. Zenon'un suyu değişecek, banyo sırası karışmış.", {},
    ["Zenon'u savun", at("karizma", 4), "Zenon gölete götürüldü. Baban arkasından el sallamış, annen onu sallarken çekmiş.", "r9 a6 m6", "\"O zaman sen ye,\" dedi baban. Neyi yiyeceğini söylemedi.", "r3 a2 m1"],
    ["\"Banyoyu nerede yapıyorsunuz?\"", null, "Komşuda. Komşunun küvetinde de Zygmunt varmış.", "r5 m5"],
    ["\"Olur baba\"", null, "\"Olur mu, olmaz mı onu sormadım,\" dedi. \"Haber verdim.\"", "r4 m2"]),
  R("isimgunu", "anne", 330, "\"Bugün isim günün!\" Doğum gününü iki kere unuttu, isim gününü hiç: duvardaki takvimde yazıyor.", {},
    ["Teşekkür et, şarkıyı dinle", null, "\"Yüz yıl yaşa\" diye söylediler. Baban yarısını, köpek sonunu.", "r7 a5 m6"],
    ["\"Pasta var mı bari?\"", null, "Vardı. Sen yokken yenmiş. Fotoğrafı güzel çıkmış.", "r4 k2 m3"]),
  R("mantar", "baba", 300, "\"Cumartesi mantara,\" dedi baban. \"Dörtte.\" Sabahın dördü. Yerini telefonda söylemedi, hat dinleniyormuş: enişte.", {},
    ["Git", null, "Bir sepet. Baban her mantarın yanında durdu, şapkasını çıkardı. Dönüşte arabada mantar kokusu, evde mantar, rüyada mantar.", "z2 r12 a7 k3 f3 m8"],
    ["Yerini sor", at("maske", 5), "\"Eski köprünün oralar,\" dedi. Eski köprü yirmi kilometre. Yine de kimseye söylememişti.", "r7 m3", "\"Hangi mantar?\" dedi. Kapattı.", "r-1 m2"],
    ["\"Marketten alırım\"", null, "Uzun bir nefes. \"Markette de var tabii,\" dedi baban. Sesinde orman yoktu.", "r-6 m-2"]),
  R("dugunpl", "anne", 240, "Kuzenin evleniyor. Düğün cumartesi, pazar da düzeltmesi varmış: ilk gün yanlış giden ne varsa ikinci gün baştan. Annen: \"Zarfa isim yaz, geçen sefer yazmamışsın.\"", {},
    ["Git", null, "On iki sıcak yemek, bir akordeon, gece yarısı kırmızı pancar çorbası. Pazar günü herkes birbirinden özür diledi, sonra yine oynadı.", "z2 p-250 r10 a6 k4 m8"],
    ["Zarfı yolla", null, "Üstüne adını yazdın. İçine de. Emin olsunlar.", "p-250 r4"],
    ["\"Bu ay gelemem\"", null, "\"Düzeltmesine gel bari,\" dedi. Olmadı. Düzelmedi.", "r-8 a-2 m-2"]),
  R("neispl", "baba", 160, "\"Ne iş yapıyorsun orada?\" Cevabı garajda anlatacak, ona göre konuş.", { if: "issiz" },
    ["Olduğu gibi anlat", null, "\"Çalışana iş çoktur,\" dedi. Garajda \"projede\" demiş. Kimse hangisi olduğunu sormamış.", "r5 m1"],
    ["\"Korpoda\"", at("maske", 4), "\"Korpo ne yapar?\" dedi. \"Toplantı.\" Anladı. O da kooperatifte çalışmıştı.", "r7 m2", "\"Yani işsizsin,\" dedi. Öyle.", "r2 m-1"]),
  R("gelpl", "kardes", 300, "{kar} geliyor. \"Üç gün, yerde yatarım, ses çıkarmam.\"", {},
    ["\"Gel\"", null, "Dokuz gün kaldı. Koltuk onun şeklini aldı, buzdolabı da.", "p-90 k12 m6 r3"],
    ["\"Hostel tutayım\"", null, "Hostelden seni aradı: \"Burada kahvaltı var {abi}, sende yoktu.\"", "p-160 k5"],
    ["\"Bu hafta olmaz\"", null, "Annen iki dakika sonra aradı. Kardeşin yavaştır, haber hızlı.", "k-7 r-3"]),
  R("torunoyunu", "baba", 0, "Baban fısıldıyor: \"Torunum aradı, kaza yapmış, para lazımmış. Kimseye söyleme dedi.\" Babanın torunu yok.", {},
    ["\"Baba, torunun yok\"", null, "Uzun sustu. \"Sesi de güzeldi,\" dedi. Kapattı, sonra geri aradı: \"Olursa haberim olsun.\"", "r9 a7 m3"],
    ["\"Numarayı bana ver\"", at("sokak", 5), "\"Dziadek?\" diye açtı. \"Benim,\" dedin. Üçüncü soruda dedesiz kaldı.", "r12 a8 i1 m4", "Seni de torun sanıp para istedi. Bir an düşündün.", "r6 m-1"]),
  R("swieta", "anne", 0, "\"Yarın sofradasın,\" dedi annen. Soru işareti koymadı. Boş tabak bu yıl da varmış, belki sen gelirsin diye.", { if: "bayram" },
    ["Git", null, "Kapıda üç kuşak ayakkabı. Boş tabağın önüne seni oturttular; tabak doldu, yanına bir boş daha kondu.", "z3 r11 a11 k6 m7"],
    ["\"Siz gelin\"", null, "Geldiler. Yemekle geldiler, sandalyeyle geldiler, bir de köpekle.", "y4 r7 a5"],
    ["Telefonla kutla", null, "Telefon elden ele dolaştı. On bir kişiyle kutlaştın, dokuzunu tanıdın.", "r1 a1 m-1"]),
];
