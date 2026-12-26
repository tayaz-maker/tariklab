// The end of a long life, and the morning after it. A season is given for putting things in order; then somebody else has the keys.
// Nobody is hurt here and nobody is hurried: it is the one page of the game that speaks softly.
//
// Effects as in world/body/clinic.ts, and two more: c how close the children feel, d with the one there has been no greeting with for years.
import type { Way } from "../work/moments.ts";

export type Leaf = { id: string; text: string; ways: Way[]; if?: "cocuk" | "yalniz" | "dargin" };
const A = (id: string, text: string, more: Partial<Leaf>, ...ways: Way[]): Leaf => ({ id, text, ways, ...more });

export const SEASON: Leaf[] = [
  A("kagit", "Doktor kâğıda uzun baktı, gözlüğünü çıkardı, elini kâğıdın üstüne koydu. \"Bahçeniz var mı?\" dedi. \"Bu yıl gülleri erken budayın.\"", {},
    ["\"Ne kadar?\"", null, "\"Bir mevsim,\" dedi. \"İyi bir mevsim olsun.\" Merdivenden tutunmadan indin.", "m2"],
    ["\"Gülüm yok, bir kedim var\"", null, "\"Kedi olur,\" dedi. \"Onlar budanmaz.\"", "m5"],
    ["Pencereye bak", null, "Vapur geçiyordu. Doktor da baktı. İkiniz de sonuna kadar izlediniz; hiç kimse acele etmedi.", "m3"]),
  A("ara", "Çocukları aradın. \"Bir şey mi oldu?\" dediler, hepsi aynı sesle.", { if: "cocuk" },
    ["\"Pazar gelin\"", null, "Geldiler. Sofra kalabalıktı, çatal yetmedi; biri kaşıkla yedi, herkes ona güldü. O da sendin.", "c14 m9"],
    ["\"Yok, sesinizi duyayım dedim\"", null, "Telefon kapanınca ekrana baktın. Ekran da sana baktı, sonra karardı. On dakika sonra kapı çaldı; en yakında oturan koşmuş.", "c10 m6"]),
  A("rehber", "Rehberde aşağı indin, yukarı çıktın. Bazı isimlerin numarası var, kendisi yok. Silmemişsin.", { if: "yalniz" },
    ["Karşısına ilk çıkanı ara", null, "Yanlış numara çıktı. Kırk dakika konuştunuz. \"Yine arayın,\" dedi; yine aradın.", "m8"],
    ["Hepsine \"günaydın\" yaz", null, "Yedisi cevap verdi, üçü yıllardır beklediğini söyledi. Birinin oğlu yazdı: \"Babam da size günaydın derdi.\"", "m6 i2"]),
  A("dargin", "{d} ile selam sabah yok. Kaç yıldır, ikiniz de sayıyı şaşırdınız. Bugün kapısının önünde yavaşladın.", { if: "dargin" },
    ["Kapıyı çal", null, "Açtı. \"Geç kaldın,\" dedi. \"Kaldım,\" dedin. Çay ocaktaymış; belli ki hep ocaktaymış.", "d60 m9"],
    ["Selam ver, geç", null, "Selamı aldı. Ağır bir selamdı; iki eliyle tuttu.", "d34 m4"],
    ["Yürü", null, "Köşede durdun. Dönmedin, ama durdun. O da pencereden bunu gördü.", "d8 m-1"]),
  A("yer", "Hava ısındı. Evden çıkıp oturulacak yer aradın; bütün mahalle birer sandalye gösterdi.", {},
    ["Rıhtımdaki bank", null, "Vapurları sayıyorsun. Kaptanlar da seni sayıyor.", "m6"],
    ["Evin penceresi", null, "Perdeyi açtın, bir daha kapatmadın. Sokak alıştı; geçen herkes başını kaldırıyor.", "m6 h2"],
    ["Kıraathanenin cam kenarı", null, "Bardağın dolu geliyor, yarım gidiyor. Hesap defterine artık yazmıyorlar.", "m6 i1"]),
];
/** The last line of a life, by where it was sat out: the day, the age. */
export const LAST_LINE: Record<"rihtim" | "ev" | "kahve" | "hastane", string> = {
  rihtim: "{gun} sabahı, {yas} yaşında, rıhtımdaki bankta. Vapur çaldı; bu sefer bineni vardı.",
  ev: "{gun} sabahı, {yas} yaşında, uykusunda. Pencere açıktı, çay suyu konmuştu; altını bir komşu kapattı.",
  kahve: "{gun} akşamüstü, {yas} yaşında, cam kenarında. Bardağın yarısı doluydu. Ocakçı fark edince bütün ocak sustu.",
  hastane: "{gun} gecesi, {yas} yaşında. Elini tutan biri vardı; sabaha kadar bırakmadı.",
};

// ---- the notary's table -------------------------------------------------------------------------------------------------------------------------------------
export const TABLE = "Kırkı çıktı. Noterde uzun bir masa, kısa bir kâğıt. Memur iki satır okudu, bir mühür bastı. Bir ömür iki satır, bir mühür.";
/** The same table, with whoever it is about still sitting at it. */
export const HAND = "Masaya anahtarları koydun. {c} baktı. \"Nereye?\" dedi. \"Memlekete,\" dedin. \"Tek katlı, önü bahçe. Merdiveni yok; onu özellikle sordum.\"";
export const CHOSE: Record<"kalsin" | "satilsin" | "ret" | "devir", string> = {
  devir: "Otogarda iki bavul, bir saksı. Otobüs kalkarken camdan bir şey söyledi, duymadın; akşam telefonda sordun. \"Ocağın altını kapat,\" demiş.",
  kalsin: "Anahtarlar masada. Üçünün hangi kapıyı açtığını kimse bilmiyor. Hepsini aldın.",
  satilsin: "Ev boşaldı. Eskici duvar saatini tarttı; çalıştığını söylemedin.",
  ret: "\"Reddediyorum,\" dedin, memur kalemi uzattı. Kâğıtlar dosyada kaldı. Albümü sen aldın; onu kimse yazmamıştı.",
};
/** What the street says to whoever comes round the corner with that nose. */
export const GREET: string[] = [
  "\"Sen onun çocuğusun,\" dedi çaycı, bardağı sormadan koydu. Şekeri de onunki kadar.",
  "Bakkaldan çıkarken biri arkandan seslendi: annenin mi babanın mı adıyla, ikinizin de yürüyüşü aynıymış.",
  "Sokakta üç kişi durdu, bir kişi ağladı, bir kişi alacağını hatırlattı. Üçü de aynı cümleyle başladı: \"Rahmetli…\"",
];
/** While a child is not grown yet, the years go by without anybody at the wheel. */
export const WAIT = "{c} on sekizine kadar {kim} yanında büyüdü. Evin anahtarı bir çekmecede bekledi; çekmecenin yerini ona on sekizinci yaş gününde söylediler.";

// ---- the ones one comes from ------------------------------------------------------------------------------------------------------------------------------------
/** It rings, and it is not Sunday. {k} is whoever is left to say it. */
export const LOSS: Record<"anne" | "baba", Leaf[]> = {
  anne: [
    A("sabah", "Telefon sabah çaldı. Pazar değildi. {k} \"Annem,\" dedi, orada durdu.", {},
      ["Yola çık", null, "Evde kırk kişi vardı. Mutfakta tarhana seriliydi, daha kurumamıştı. Kimse kaldırmadı; sen her sabah çevirdin.", "g3 m-10"],
      ["Gidemiyorsun", null, "Akşam bir fotoğraf geldi: sokağın başı, çok insan, hepsi ayakta. Bir tek sandalye boştu; telefonu önüne koyup oturdun.", "k-12 m-16"]),
    A("numara", "Annenin numarası çaldı. Açtın. Nefesi değildi.", {},
      ["Yola çık", null, "Dolabın üst rafında adın yazan bir poşet vardı: ilkokul önlüğün, ütülü. Onu kim ütüledi, ne zaman; sormadın.", "g3 m-10"],
      ["Gidemiyorsun", null, "Mutfağa girdin, onun tarifini yaptın. Tuzu eksik oldu. Yıllardır söylüyordu; şimdi anladın.", "k-12 m-16"]),
  ],
  baba: [
    A("aramazdi", "Baban hiç aramazdı. Bugün onun numarası çaldı; konuşan komşuydu.", {},
      ["Yola çık", null, "Ceketinin iç cebinden senin ilk maaş bordronun fotokopisi çıktı. Katlana katlana dörde ayrılmıştı.", "g3 m-10"],
      ["Gidemiyorsun", null, "Akşam ocağın altını kapatıp kapatmadığına üç kere baktın. O da öyle yapardı; kimden geçtiğini bilmezdin.", "k-12 m-16"]),
    A("saat", "{k} aradı. \"Saatini sana bırakmış,\" dedi. Bir şey daha diyecekti. Anladın.", {},
      ["Yola çık", null, "Saat beş dakika ileriydi. \"Vapura yetişsin diye,\" dedi biri. Orada deniz yok.", "g3 m-10"],
      ["Gidemiyorsun", null, "Saat kargoyla geldi, bir kazağa sarılı. Beş dakika ileri. Ayarlamadın; o günden beri her yere erken gidiyorsun.", "k-12 m-15"]),
  ],
};
/** When there is nobody left in that house. */
export const HOUSE: Leaf = A("evde", "Memleketteki evde artık kimse yok. {k} sordu: \"Satalım mı?\" Kapının yanında, duvarda boyunuzun çizgileri var; kurşun kalem, iki isim, tarihler.", {},
  ["Satılsın, bölüşelim", null, "Alan genç bir çift. \"Duvarı boyamayız,\" dediler. Boyarlar; ama öyle demeleri iyiydi.", "e1 m2"],
  ["Pervazı sök, gerisi satılsın", null, "Marangoz bir saatte söktü, senden para almadı. Pervaz sende; her taşındığında yine sökeceksin.", "e1 p-150 m8"],
  ["{k} otursun", null, "Bir süre konuşmadınız. Sonra \"Anahtarın bir tanesi hep sende,\" dedi. Kapı aynı kapı, zil aynı zil.", "k30 m7"]);
/** Off the coach, after those three days. */
export const AFTER = "Döndün. Çantada bir kavanoz, bir fotoğraf, bir anahtar. Üçünün de yeri yok bu evde; üçünü de masaya koydun.";
