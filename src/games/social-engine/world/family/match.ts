// "Kibrit": a face, three lines, and one either strikes the match or leaves it in the box. Everybody in it is of age (twenty-four and up) and
// made up; some are not who they say, and once in a while it is somebody from the next street. How it goes is in sim/family/match.ts.
// Ways as in world/crime/nizam.ts. It comes after the first screen (core/late.ts).
import type { Way } from "../crime/nizam.ts";

/** What is said of oneself, in three lines; `gercek`: what it turns out to be. */
export type Aday = { id: string; ad: string; yas: number; e?: 1; satir: [string, string, string]; /** what the first evening is like */ gercek: "iyi" | "yalan" | "satici" | "para" | "eksik"; bulus: string; ways: Way[]; son: string };
export const ADAYLAR: Aday[] = [
  { id: "derin", ad: "Derin", yas: 29, satir: ["Kütüphaneci. Sesimi alçaltmayı işte öğrendim.", "Çayı şekersiz, filmi altyazılı.", "Aradığım: bir cümleyi bitirmemi bekleyen biri."], gercek: "iyi", bulus: "Çay bahçesi, köşe masa. Derin geldi; fotoğrafındaki kadar, sesi fotoğrafından iyi. İkiniz de menüye fazla baktınız; menüde çay var.", ways: [
    ["Bir şey sor, sonra sus", ["karizma", 4], "Sordun, sustun. Cevap uzun geldi, çay üç kere. Kalkarken \"haftaya\" dedi, sen de aynı anda.", "m7 !iyi", "Sordun, sustun, o da sustu. İki sessizlik yan yana oturdu; kötü değildi.", "m2 !iyi"],
    ["Kendini anlat", ["zihin", 5], "Güldürdün. Bir ara gözünden yaş geldi; gülmekten, kontrol ettin.", "m6 !iyi", "Yirmi dakika anlattın. Derin saatine değil, vapura baktı. Vapur geldi.", "m-3 !bitti"],
    ["Çayı iç, saati sorma", null, "Saati kimse sormadı. Çay bitti; ikiniz de bitmemiş gibi yaptınız.", "m3 !iyi"]], son: "Derin'le üç film, iki kavga, bir şemsiye paylaştınız. Sonra başka şehirde iş buldu. Bazen bir kitap yolluyor; altını çizmiş." },
  { id: "bora", ad: "Bora", yas: 34, e: 1, satir: ["Veteriner hekim.", "Köpeğim var, ondan izin alırım.", "Aradığım: yürümeyi seven. Yavaş olur."], gercek: "yalan", bulus: "Rıhtım, akşam. Bora geldi. Köpek de geldi; köpek onun değil, komşusununmuş. Veteriner de değilmiş; mama satıyormuş. \"Yakın sayılır\" dedi.", ways: [
    ["\"Neden doğrusunu yazmadın?\"", ["karizma", 5], "\"Doğrusuna kimse çakmadı,\" dedi. Bu kadar dürüst bir yalancıyı ilk defa gördün. Yürüdünüz; köpek ikinizi de gezdirdi.", "m5 y2 !iyi", "Omuz silkti. Köpek utandı sanki.", "m-2 !bitti"],
    ["Köpeği sev, kalk", null, "Köpeği sevdin. En dürüst buluşma onunla oldu.", "m2 !bitti"]], son: "Bora mama satmaya devam ediyor. Mesleğini düzeltmiş. Altına bir satır eklemiş: \"Biri sordu, düzelttim.\"" },
  { id: "melis", ad: "Melis", yas: 27, satir: ["Girişimciyim, zamanım kıymetli.", "Hayat bir fırsattır.", "Aradığım: vizyon."], gercek: "satici", bulus: "Kafe, öğlen. Melis çantasından bir dosya çıkardı. Dosyanın adı \"Özgürlük\". İkinci sayfada bir piramit var; \"piramit değil,\" dedi, \"üçgen\".", ways: [
    ["\"Ben çaya geldim\"", null, "\"Çay da var,\" dedi; çayı da o satıyormuş. Hesabı bölüştünüz, üçgeni bölüşmediniz.", "p-9 m-1 !bitti"],
    ["Dosyayı sonuna kadar dinle", ["zihin", 5], "Dördüncü sayfadaki toplamı buldun: yanlış. Gösterdin. Melis uzun baktı. \"Bana da kimse göstermemişti,\" dedi, dosyayı kapattı.", "y3 m3 i1 !bitti", "Sona geldiğinde elinde bir \"başlangıç paketi\" vardı. İçinde krem var; kremin yüzü yok.", "p-85 m-4 !bitti"],
    ["\"Benim üçgenim var, evde\"", null, "Kalktın. \"Kaç kenarlı?\" diye sordu arkandan. İyi satıcı; kötü buluşma.", "m-1 !bitti"]], son: "Melis üçgeni bırakmış. Şimdi bir muhasebede çalışıyormuş; toplamaları doğru." },
  { id: "kerem", ad: "Kerem", yas: 38, e: 1, satir: ["Yurt dışında petrol platformundayım.", "Dönünce ilk işim bir kahve.", "Aradığım: güven."], gercek: "para", bulus: "Kerem gelmedi; mesajı geldi. Uçak biletini alacakmış, kartı bloke. \"Küçük bir miktar,\" yazmış, \"dönünce ikiye katlarım.\" Platformun fotoğrafında arkada bizim iskele var.", ways: [
    ["\"İskeleyi tanıdım\"", null, "Profil iki dakikada kayboldu. İskele yerinde duruyor.", "y1 i1 !bitti !uyar"],
    ["Biraz gönder", null, "Gönderdin. Kahve hâlâ içilmedi. Platform battı mı diye baktın; hiç yoktu ki.", "p-120 m-7 !bitti"],
    ["Komiser Kenan'a göster", null, "Kenan ekrana baktı. \"On birinci Kerem,\" dedi, bir dosya açtı. Seni teşekkürle, Kerem'i ekran görüntüsüyle uğurladı.", "i3 n1 !bitti"]], son: "Karşıda bir internet kafede üç kişi yakalanmış. Üçünün de adı Kerem'miş; hiçbirinin değilmiş." },
  { id: "asya", ad: "Asya", yas: 33, satir: ["Gece hemşiresi. Gündüz uyuyan tek ben değilimdir.", "Elim soğuk, çayım sıcak.", "Aradığım: sabah kahvaltısını akşam yapmaya razı biri."], gercek: "iyi", bulus: "Sabah yedi. Asya nöbetten çıkmış, sen yeni kalkmışsın. Biriniz kahvaltı ediyor, biriniz akşam yemeği; aynı menemen.", ways: [
    ["Dinle", ["karizma", 4], "Geceyi anlattı; bir hastanın elini bırakmamış, çayı soğumuş. Sen de elindeki bardağı bırakmadın. Bir saat oturdunuz.", "m6 y2 !iyi", "Dinlerken esnedin. O da esnedi. Bulaşıcı bir buluşma oldu.", "m2 !iyi"],
    ["Uyuması için erken kalk", null, "\"İlk defa biri bunu düşündü,\" dedi. Akşam bir mesaj: \"Uyudum. Sağ ol.\"", "m4 y2 !iyi"]], son: "Asya'nın nöbetleri değişti, senin sabahların. Hâlâ ayda bir kahvaltı ediyorsunuz; biriniz için akşam." },
  { id: "tibet", ad: "Tibet", yas: 31, e: 1, satir: ["Gezginim. 41 ülke.", "Çantam hazır.", "Aradığım: yol arkadaşı."], gercek: "eksik", bulus: "Tibet geldi, çantası küçük. Kırk bir ülkeyi sordun; kırk birini de havaalanından görmüş. Kabin memuruymuş. \"Pencere kenarı hep doluydu,\" dedi.", ways: [
    ["\"Bir yere benimle iner misin?\"", ["karizma", 5], "Karşı kıyıya indiniz. Kırk ikinci ülke dedi. Bir çay bahçesinde oturdunuz; pasaport sormadılar.", "p-12 m8 !iyi", "\"Yarın yedide uçuşum var,\" dedi. Hep yarın yedide.", "m-1 !bitti"],
    ["Havaalanlarını anlattır", null, "Anlattı. En güzel simit neredeymiş, öğrendin: burada.", "m3 !iyi"]], son: "Tibet'ten kart geliyor; hepsinin arkasında aynı cümle: \"Buradan da göründü.\"" },
  { id: "ece", ad: "Ece", yas: 41, satir: ["İki çocuk, bir balkon, sıfır sabır.", "Şaka: sabrım var. Çocuk sayısı gerçek.", "Aradığım: aramadığım biri."], gercek: "iyi", bulus: "Ece tam vaktinde geldi, bir buçuk saati varmış; bakıcı saatlik. \"Hızlı tanışalım,\" dedi. On dakikada adını, boşanmasını, limonlu kekini öğrendin.", ways: [
    ["Sen de on dakikada anlat", ["zihin", 4], "Dokuz dakikada bitirdin. \"Bir dakikan kaldı,\" dedi. O bir dakika en iyisiydi.", "m6 !iyi", "On dakikada çocukluğunun yarısına geldin. Bakıcı aradı.", "m1 !iyi"],
    ["\"Acelem yok\"", null, "\"Benim var,\" dedi, güldü. \"Ama senin olmaması iyi.\" Keki bir dahaki sefere getirecekmiş.", "m4 !iyi"]], son: "Ece'yle olmadı; kek oldu. Çocukların doğum gününde sihirbaz sen oldun, bir kere, ikna edilerek." },
  { id: "onur", ad: "Onur", yas: 45, e: 1, satir: ["Bekârım.", "Ciddi düşünüyorum.", "Aradığım: ciddiyet."], gercek: "yalan", bulus: "Onur ciddi. Yüzük parmağında bir beyaz çizgi var; çizgi yüzünden daha dürüst.", ways: [
    ["Çizgiyi göster", null, "Parmağına baktı. \"Unutmuşum,\" dedi. Yüzüğü mü, evliliği mi, sormadın. Kalktın; çayın parasını o ödesin.", "y3 m-1 !bitti"],
    ["\"Eve git\" de", ["karizma", 5], "Uzun sustu. Kalktı, ceketini aldı, seninkini değil. İki hafta sonra profili yoktu; kapıda birinin eline çiçek veriyormuş.", "y5 m2 !bitti", "\"Ben de tam gidiyordum,\" dedi. Başka masaya.", "m-2 !bitti"]], son: "" },
  { id: "lale", ad: "Lale", yas: 52, satir: ["Emekli dansöz. Şaka değil.", "Dizim tutmuyor, dilim tutmuyor.", "Aradığım: dinleyici. Tercihen oturan."], gercek: "iyi", bulus: "Lale içeri girdi; masalar toparlandı. Garson çayı iki eliyle getirdi. \"Beni mi, geçmişimi mi görmeye geldin?\" dedi.", ways: [
    ["\"İkinizi de\"", ["karizma", 4], "Güldü. İki saat anlattı: bir turne, bir yangın, bir vali. Kalkarken \"sen iyi oturuyorsun\" dedi. En büyük iltifatın o oldu.", "m7 t1 !iyi", "\"Klişe,\" dedi. Yine de anlattı. İyi klişeymiş.", "m4 !iyi"],
    ["Bir şarkı iste", null, "Şarkıyı masada, alçak sesle söyledi. Yan masa çatalını bıraktı.", "m6 !iyi"]], son: "Lale artık arkadaşın. Yıldız Hanım'la tanışıyorlarmış; konuşmuyorlarmış; sebebi bir vali." },
  { id: "can", ad: "Can", yas: 26, e: 1, satir: ["Yazılımcı. Kod gibi biriyim: çalışıyorum, nedenini bilmiyorum.", "Evcil hayvan: bir kaktüs, küs.", "Aradığım: hata raporu."], gercek: "iyi", bulus: "Can on dakika erken gelmiş, yirmi dakika erken gelmemek için iki tur atmış. Terlemiş. \"Şu an çok iyi gidiyor bence,\" dedi, henüz oturmadan.", ways: [
    ["\"Bence de\"", null, "Omuzları indi. Sonrası kolay oldu: iki çay, üç hata raporu, bir dondurma; hesabı o kaptı.", "m6 !iyi"],
    ["Onu güldür", ["karizma", 5], "Güldü; çay burnundan geldi. İkiniz de o ânı kimseye anlatmamaya söz verdiniz. O anlatmış.", "m7 !iyi", "Şakayı açıkladın. Açıklanan şaka gibi gitti akşam.", "m-1 !bitti"]], son: "Can karşı yakada bir eve çıktı. Kaktüs barışmış; fotoğrafını yolladı." },
];
/** What one writes first, and how it lands: said on the button, rolled against, what comes back. */
export const YAZ: [string, "karizma" | "zihin" | "maske", string, string][] = [
  ["Bir şaka yap", "karizma", "\"Güldüm,\" yazdı. Üç nokta, sonra: \"Sahiden.\"", "\"Haha\" yazdı. Tek h ile olsaydı daha iyiydi."],
  ["Satırlarından birini sor", "zihin", "\"Okumuşsun,\" yazdı. Bu kelimeye iki dakika baktın.", "Bir gün sonra cevap geldi: \"Efendim?\""],
  ["Kendini biraz büyüt", "maske", "\"Çok ilginç bir hayatın var,\" yazdı. Kimin hayatı olduğunu sonra düşünürsün.", "\"Kaptan mısın, pilot mu? İkisini de yazmışsın.\""],
];
/** Somebody from the next street turns out to have been behind the name. */
export const KOMSU_CIKTI = "Takma adı \"{takma}\" olan geldi. {ad}. Bir an ikiniz de kaçacak bir kapı aradınız; çay bahçesinin kapısı yok. Sonra {ad} güldü: \"Aynı sokağa bakıyormuşuz, telefondan.\"";
export const KOMSU_YOL: Way[] = [
  ["Otur, baştan tanışın", ["karizma", 4], "\"Memnun oldum,\" dediniz, ikiniz de. İlk defa gerçekten. Kalkarken yan yana yürüdünüz; yol zaten aynıydı.", "l18 m7 !komsuiyi", "Oturdunuz. Bir süre ikiniz de Balkon'dan bahsettiniz; hava kararınca rahatladınız.", "l8 m2 !komsuiyi"],
  ["\"Bunu kimseye anlatmayalım\"", null, "Anlatmadınız. Her sabah selamlaşırken ikiniz de yarım gülüyorsunuz.", "l10 m3 !bitti"],
];
export const TAKMA = ["Rıhtım_42", "sessiz_vapur", "Üçüncü Kat", "limonlu", "BirazGeç", "çaykolik", "pencere kenarı", "salı pazarı"];
/** Whoever has somebody at home, and is seen in it. */
export const YAKALANDI = { id: "yakalandi", text: "{es} telefonunu uzattı. Ekranda Kibrit; Kibrit'te sen. \"Kuzenim gösterdi,\" dedi. \"Işık güzelmiş.\"", ways: [
  ["\"Sildim\" de, önünde sil", null, "Sildin. Kutu boşaldı, oda dolmadı. Üç gün kısa cümlelerle konuştunuz.", "m-4 y2 !huzur-14"],
  ["\"Eskiden kalma\"", ["maske", 6], "\"Eskiden kalma,\" dedi o da. Fotoğraftaki ceketi geçen ay o almıştı; söylemedi.", "m-2 y-5 !huzur-6", "\"Ceketi geçen ay ben aldım,\" dedi. Ceket sandalyede asılıydı; ikiniz de ona baktınız.", "m-6 y-5 !huzur-24"],
  ["Neden baktığını anlat", ["irade", 5], "Anlattın. Kolay değildi, güzel de değildi. O gece kapı kapanmadı.", "m1 y5 !huzur-4", "Anlatırken sesin haklı çıkmaya çalıştı. Haklı ses yalnız kaldı.", "m-3 !huzur-16"]] as Way[] };
