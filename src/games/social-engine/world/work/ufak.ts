// Small work, at the two ends of a day. Before it is light there is a bundle in front of a shutter, with a string round it, and eight doors that expect to find
// something on the mat; after it has got dark there is a cart with a sack on it, and ten bins in which the quarter keeps what it does not know the worth of.
// Neither of them makes anybody rich, and nobody is laughed at for it here. What comes up at a door or beside a bin is told in the shape of world/crime/nizam.ts.
// It comes after the first screen (core/late.ts).
import type { Sahne } from "../play/oyun.ts";
import type { Way } from "../crime/nizam.ts";

const S = (id: string, need: string, t: string, ...ways: Way[]): Sahne => ({ id, ...(need ? { need } : {}), t, ways });

// ---- a bundle with a string round it ------------------------------------------------------------------------------------------------------------------------------
export const DESTE = {
  ad: "Sabah destesi", alt: "Kepenk inik, önünde ipli bir deste. Nurettin Bey kepengin arkasından konuşuyor: \"Sekiz kapı, yedi buçuk. İpi geri getir.\"",
  kapali: "Deste gitmiş. Yerde ıslak bir dikdörtgen var; gazete kadar.",
  tl: 8, uzak: 11, posetli: 1,
  yol: ["Çarşı yakası", "Karşı yaka"],
  aldi: ["Deste kolunun altında, mürekkebi gömleğinde. İlk kapı: {k}.", "İpi çözdün, cebine koydun. Sokak senin; bir de fırının. İlk kapı: {k}."],
  birak: [
    "Paspasın üstüne, başlığı yukarı. Sıradaki: {k}.", "Kapının altından ittin; içeriden biri çekti. İkiniz de korktunuz. Sıradaki: {k}.", "Paspasta \"Hoş geldin\" yazıyor; üstüne alındın. Sıradaki: {k}.",
    "Kapı koluna kıstırdın. Rüzgâr ilk sayfayı okumaya başladı bile. Sıradaki: {k}.", "Bir kedi gazetenin üstüne oturdu. Ekonomi sayfası sıcak. Sıradaki: {k}.", "İçeriden bir öksürük: teşekkür sayılır. Sıradaki: {k}.",
  ],
  islandi: "Gazetenin yarısı ıslandı. Öbür yarısı hava durumu.",
  bitti: "Sekiz kapı, sekiz gazete, bir ip. Nurettin Bey ipi parmağına sardı: \"Düzgün iş.\" {tl}.",
  bahsis: "Kapılardan biri \"kahve parası\" diye {tl} bırakmış; paspasın altında, bant ile.",
  hafta: "Altı gündür aksatmadın. Nurettin Bey bir zarf uzattı, üstünde \"ip parası\" yazıyor: {tl}.",
  yaka: "Nurettin Bey desteyi tarttı, sana baktı: \"Yarın istersen karşı yaka. Kapılar uzak, bahşişler yakın.\"",
  gec: "Saat yedi buçuğu geçti. Kalan {n} gazeteyi kıraathane aldı; bulmacalar orada toplu hâlde çözülüyor. {tl} geçti eline.",
};
/** What comes up at one of the eight, now and then. {n}: whoever lives there and is up. */
export const KAPIDA: Sahne[] = [
  S("birikmis", "tek", "Paspasta üç gazete duruyor: dünkü, önceki, ondan önceki. Bugünkü senin elinde. İçeride bir radyo açık.",
    ["Zile uzun bas, seslen; açan yoksa 112", null, "Ses yok. Sonra bir ses: çok aşağıdan, yerden. \"Düştüm evladım.\" 112 ile çilingir aynı anda geldi. Adı Behice Hanım; kalçası kırık, aklı yerinde. Sedyede giderken gazetelerin dördünü de istedi: \"Bulmacalar birikmiş.\"", "y10 i7 m4 !kurtuldu"],
    ["Karşı komşunun kapısını çal", null, "Komşunun anahtarı varmış. İki kişi girdiniz. Behice Hanım mutfakta yerdeydi, üstünde bir masa örtüsü: \"Üşümedim, örtü yünlü.\" 112 geldi. \"Üç gazete kapıda durmaz,\" dedi sağlıkçı. \"İyi okumuşsunuz.\"", "y9 i6 m4 !kurtuldu"],
    ["Dördüncüyü de üstüne koy", null, "Koydun. Öğlen bir ambulans geçti, o kapının önünde durdu. Kapıcı bulmuş. \"Gazeteler anlatıyormuş aslında,\" demiş. Kimse kimin bıraktığını sormamış. Sen sordun.", "y-7 m-7"]),
  S("cay", "biri", "Kapı aralık, içeriden çay kokusu geliyor. {n} pijamasının üstüne ceket giymiş: \"İki dakika. Ayakta içersin.\"",
    ["İç", null, "İki dakika on dakika oldu; ayakta başladı, oturarak bitti. {n} gazeteyi senin önünde açmadı. \"Misafir varken okunmaz,\" dedi.", "m5 h-4 l4 !gec"],
    ["\"Kapılar bekliyor\"", null, "Bardağı kapıda bir dikişte içtin; dilin yandı, için ısındı. {n} bardağı aldı: \"Yarın demli.\"", "m2 l2"]),
  S("kopek", "", "Kapının önünde bir köpek var, kapıdan büyük. Gazeteye bakıyor. Sonra sana. Sonra yine gazeteye.",
    ["\"Otur\" de", ["irade", 4], "Oturdu. Gazeteyi ağzına verdin; döndü, kapıyı burnuyla itti, içeri götürdü. Meslektaşınmış.", "m6", "Oturmadı. Pantolonun paçası onda kaldı, gazete sende. Değiş tokuş yaptınız; ikiniz de zararda.", "m1 e-4 !kir"],
    ["Yere koy, geri geri çekil", null, "Çekildin. Köpek gazetenin üstüne yattı. Sahibi kapıyı açtı: \"Hah, bugün spor sayfası sıcak.\"", "m3"]),
  S("terlik", "", "Üst kattan biri parmak ucunda iniyor, ayakkabıları elinde. Seni gördü. O kattan inmemesi gereken biri.",
    ["Gazeteye bak; başlık birden çok ilginç", null, "\"Kira artışı,\" dedin. \"Evet,\" dedi, \"çok fena.\" İndi. Kapıda ayakkabılarını giydi, sana başıyla selam verdi. O selam bir yıl idare eder.", "y3 i1 m2"],
    ["\"Erkencisiniz\"", ["maske", 4], "\"Geç kaldım,\" dedi. İkinizin de yüzü kıpırdamadı. Cebine on lira koydu: \"Gazete parası.\" Gazeteyi istemedi.", "p10 y-2 m2", "Kaşın kalkmış; engel olamadın. Adam merdivende öyle bir kızardı ki ışık otomatiği yandı.", "m3 y-1"]),
  S("bulmaca", "yasli", "{n} kapıyı açtı, elinde dünkü bulmaca, kulağının arkasında kalem. \"Altı harf,\" dedi. \"Her sabah kapıya gelir, içeri girmez.\"",
    ["\"Gazete\"", null, "Yazdı, saydı, sana baktı, eline baktı. \"Hay Allah,\" dedi. Bulmacayı bitirdi, kapıyı kapattı, yine açtı: \"Sağ ol.\"", "m5 l4 z1"],
    ["\"Kiracı\"", null, "O da altı harf. Yazdı. Altı yukarı hiç tutmadı. Bir haftadır her sabah kapıda: \"Emin misin?\"", "m6 l3"]),
  S("bebek", "", "Kapıda ayakta bir adam, kucağında bir bebek. Bebek uyuyor. Adam da. Bir gözünü açtı, dudaklarıyla söyledi: \"Kı-mıl-da-ma.\"",
    ["Gazeteyi ses çıkarmadan bırak", ["irade", 3], "Altı saniyede eğildin, dört saniyede kalktın. Bebek uyuyor. Adam gözüyle teşekkür etti; o gözle teşekkür etmek de iş.", "m5 y1", "Gazete hışırdadı. Bebek bir gözünü açtı, seni inceledi, kararını verdi. Artık bütün apartman uyanık.", "m-1 i-1"],
    ["\"Siz oturun, ben beklerim\"", null, "Adam merdivene oturdu, duvara yaslandı, beş dakika uyudu; bebek göğsünde. Kalkınca on yıl gençti. \"Bu iyiliği unutmam,\" dedi. Yarın unutacak; uykusuz.", "y4 m5 !gec"]),
  S("yanlis", "", "Pijamalı bir adam gazeteye baktı, sana baktı: \"Bu değil. Ben bulmacası kolay olanı istiyorum. Karımın yanında çözüyorum.\"",
    ["Değiştir, sırrı sakla", null, "Kolay olanı verdin. İçeriden bir kadın sesi: \"Ne kadar zekisin Kemal!\" Kemal kapıyı kapatırken göz kırptı.", "m6 i1"],
    ["\"Zorunu deneyin, ben cevabı yazarım\"", ["zihin", 5], "Kenarına kurşun kalemle altı cevap yazdın, belli belirsiz. Ertesi sabah kapıda bir poğaça buldun. Üstünde bir not: \"Yedi aşağı?\"", "m7 h-10 z1", "İkisini yanlış yazdın. Karısı doğrusunu bilmiş. Kemal şimdi kolay olanı alıyor; karısı zor olanı.", "m4"]),
  S("isik", "", "Bir pencerede ışık var. Camda bir kadın, önünde kırk kâğıt, elinde kırmızı kalem. Seni gördü, cama bir kâğıt tuttu: \"GÜNAYDIN · 44\".",
    ["Cama nefesle yaz: \"GEÇER Mİ?\"", null, "Düşündü. Kâğıdı aldı, bir yere bir puan daha buldu, camdan gösterdi: \"45\". Bir çocuk bu sabah sınıfı geçti; sebebini hiç öğrenmeyecek.", "y5 m8"],
    ["El salla", null, "O da salladı; kırmızı kalemle. Kâğıtların birinde artık fazladan bir çizgi var.", "m3"]),
  S("yagis", "yagis", "Deste ağırlaştı. Üstteki gazetenin başlığı akıyor; haber zaten akıcıydı.",
    ["Montunun içine al", null, "Gazeteler kuru, sen değil. Son kapıda biri gazeteye dokundu: \"Sıcacık.\" Gömleğinde ters basılmış bir manşet var; aynada okunuyor.", "i3 m2 s-1 !kuru !usu"],
    ["Koş", ["beden", 4], "Damlaların arasından geçtin. Bilim bunun olmadığını söylüyor; bilim o saatte uyuyordu.", "m4 e-8 !kuru", "Koştun, kaydın, deste önce gitti. Sekiz kapının ikisine ekler düştü, gerisine umut.", "m-2 e-8 s-1 !islan"],
    ["Islansın, haber haberdir", null, "Kapılar ıslak gazeteyi ıslak ıslak aldı. Biri kaloriferde kurutmuş; ev bütün gün mürekkep koktu.", "i-1 !islan"]),
];

// ---- a cart with a sack on it ------------------------------------------------------------------------------------------------------------------------------------------
export type Tur = "kagit" | "plastik" | "teneke" | "cam";
/** What a kilo of it is worth, in the lira of 2017: the paper is heavy and the tin is light. */
export const KILO: Record<Tur, { ad: string; tl: number }> = { kagit: { ad: "Kâğıt, karton", tl: 0.2 }, plastik: { ad: "Plastik", tl: 0.6 }, teneke: { ad: "Teneke, kutu", tl: 1.4 }, cam: { ad: "Cam", tl: 0.06 } };
export const CEKCEK = {
  ad: "Hurdacı Cabbar", alt: "Tulumba Sokak'ın dibinde bir avlu, bir kantar, on iki çekçek. Cabbar kantarı düz tutar; kendisi bir yana eğridir.",
  kapali: "Avlunun kapısında zincir var, zincirin ucunda bir kedi. Kedi bekçi.",
  not: "Akşamları dükkânlar kartonu dışarı koyar, on çöpün başına bak. Doldukça ağırlaşır. On birden önce getir; sonra kantar uyur.",
  al: ["Cabbar bir çekçek seçti, tekerini tekmeledi, dinledi. \"Bu iyi. Sola çeker ama iyi niyetlidir.\"", "Eldiveni de verdi. \"Cam olur,\" dedi. Kendi eline baktı."],
  dolu: "Çuval ağzına kadar doldu. Bir karton daha koysan çekçek seni çeker.",
  bos: ["Bir muz kabuğu, bir fiş, bir umut. Fişte dört yüz lira yazıyor; muz ucuzmuş.", "Senden önce biri geçmiş. Düzgün geçmiş; kapağı da kapatmış."],
  buldu: ["{kg} kilo. En üstte bir pizza kutusu; içinde bir dilim yok, bir not var: \"Son dilimi kim yedi?\"", "{kg} kilo. Kartonları ezdin, çuvala bastın. Ses güzel: iş yapılıyor sesi.", "{kg} kilo. Altından bir ordu gazoz kutusu çıktı; hepsi ezilmiş, hepsi hizada.", "{kg} kilo. Bir kedi kapaktan baktı, sana yol verdi. Vardiyası bitmiş."],
  tartti: ["Kantar düşündü, titredi, durdu: {kg} kilo. Cabbar parayı saydı, bir daha saydı, bir lira da üstüne koydu: \"Kedi maması.\"", "{kg} kilo. \"Fena değil,\" dedi Cabbar. Ondan bunu duyan üçüncü kişisin."],
  gecti: "Saat on bir. Çekçeği avlunun kapısına bağladın; çuvalı sabaha Cabbar tartar, kendi kantarıyla: {tl}.",
  buldum: { radyo: ["Bozuk bir radyo", "Bozuk bir radyo. Kulağına tuttun; içinde biri konuşuyor gibi. Tezgâhın olsa onarırsın."], kitap: ["Kapaksız bir kitap", "Kapaksız bir kitap. İlk sayfası yok, adı yok. İkinci sayfası çok iyi."], resim: ["Çerçeveli bir deniz resmi", "Çerçeveli bir deniz resmi. Deniz eğri; ya da çerçeve. Duvarda düzelir."] } as Record<string, [string, string]>,
};
/** What comes up beside a bin. */
export const COPTE: Sahne[] = [
  S("abuzer", "", "Çöpün başında bir çekçek daha var, arkasında yaşlıca bir adam. \"Yirmi iki yıldır,\" dedi, \"yedide ben geçerim.\" Saat yediyi geçiyor.",
    ["\"Buyur, senin\"", null, "Kapağı ona tuttun. Karıştırdı, ayırdı, kartonu sana verdi: \"Ben teneke seviyorum.\" Artık yedide o, yediyi çeyrek geçe sen.", "y4 r1 m3 !sira"],
    ["Yarı yarıya", ["karizma", 3], "\"Olur,\" dedi. İkiniz de yarısından fazlasını öbürüne verdiniz; çuvallar tartışmadan sonra hafifledi, akşam uzadı.", "m5 y2 !yari", "\"Yarı yarıya demek,\" dedi, \"yirmi iki yılın yarısı on bir.\" Hesap doğruydu. Kapağı bıraktın.", "y1 m1"],
    ["\"Kim önce gelirse\"", null, "Adam baktı. Bir şey demedi. Tekeri gıcırdayarak gitti; gıcırtı bir sokak sürdü.", "y-3 m-2 !hep"]),
  S("album", "", "Bir poşetin içinde bir fotoğraf albümü. Kırk yıl, tek bir aile. Son sayfada bir taşınma kamyonu.",
    ["Kapının önündeki kamyona yetiş", ["beden", 4], "Kamyon köşeyi dönüyordu. Kadın kucağında albümle yarım saat kaldırımda oturdu. Şoför motoru kapattı. \"Yanlış poşet,\" dedi kadın. \"Yanlış poşet.\"", "y9 m8 i3 e-8", "Kamyon gitmiş. Kapıcıda yeni adres vardı; postaladın. Üç hafta sonra bir zarf: içinde bir fotoğraf. Sen yoksun, arkasında adın var.", "y8 m6 p-4"],
    ["Kapıcıya bırak", null, "\"Bilirim,\" dedi kapıcı, \"beşinci kat. Kırk yıl oturdular.\" Albümü çöpten değil, senden aldığını söyleyecek.", "y4 m3"]),
  S("karton", "biri", "{n} dükkânın arkasından seslendi: \"Kartonları ayırdım sana. İple bağladım.\"",
    ["Al, teşekkür et", null, "On sekiz kilo, iple bağlı, fiyonklu. {n} \"fiyonk alışkanlık,\" dedi, \"paket dükkânında çalıştım.\"", "m5 l3 !karton"],
    ["\"Bir çayını içerim\"", null, "Çayı içtin, kartonları aldın, {n} sana iki yeni karton daha buldu. Ayrılırken el sıkıştınız; eldivenleri çıkararak.", "m6 l5 !karton"]),
  S("laf", "", "Kravatlı biri yanından geçerken yavaşladı. Telefondakine: \"Şurada biri çöp karıştırıyor.\" Sana bakmadı.",
    ["\"Karıştırmıyorum, ayırıyorum\"", ["irade", 4], "Durdu. Elindeki boş şişeye baktı, sana uzattı. \"Kapağı ayrı,\" dedin. Kapağı çıkardı. İki kişi, bir şişe, iki kutu.", "m6 i2 y2", "Sesin titredi. O duymadı, sen duydun. Bir sonraki çöpte şişeleri daha sert ezdin.", "m-3"],
    ["İşine bak", null, "Baktın. Bir çöpte bir hafta yazar: kim kiminle küsmüş, kim diyete başlamış, kim başlayamamış. Kravatlının çöpünü de biliyorsun. Söylemedin.", "m2 y1"]),
  S("pil", "", "Bir poşet pil, yanında bir kutu tarihi geçmiş ilaç. Hepsi çorbanın içinde.",
    ["Ayır: pil muhtarlıktaki kutuya, ilaç eczaneye", null, "Selin Hanım ilaçları aldı, \"doğrusu bu,\" dedi, \"çöpe atınca suya karışıyor.\" Muhtarlıktaki pil kutusu ilk defa doldu. Muhtar kutunun yanında fotoğraf çektirdi.", "y5 i3 m2 e-3"],
    ["Bırak, orada dursun", null, "Bıraktın. İki sokak sonra hâlâ düşünüyordun. Çorba da düşünüyordu herhâlde.", "y-2 m-1"]),
  S("zabita", "", "Zabıta arabası yavaşladı. Memur çekçeğe baktı, sana baktı, deftere baktı. \"Biliyorsun, bunlar toplanıyor.\"",
    ["\"Son çöp memur bey, sonra dönüyorum\"", ["karizma", 4], "\"Son çöp,\" dedi. Camı kapattı, yine açtı: \"Bizim oradaki kartonlar arka kapıda.\" Belediyenin kartonu en temizi.", "m4 i1 !karton", "Çuvalı aldı, çekçeği bıraktı: \"Araba Cabbar'ın, onunla uğraşamam.\" Boş çekçek daha çok ses çıkarıyor.", "m-5 !bosalt"],
    ["Yan sokağa çek", ["sokak", 4], "Keten Sokak'ta bir duvara döndün, çekçekle birlikte duvar oldunuz. Araba geçti. Duvarda bir kedi: \"Miyav.\" O da saklanıyor.", "m4 r1", "Yan sokak çıkmazdı, zabıta da oradaymış. Güldünüz. Çuvalın yarısını aldı, yarısını bıraktı: \"Yakalanma payı.\"", "m0 !yarim"],
    ["Çuvalı kendin indir", null, "İndirdin. Memur bir çuvala baktı, bir sana. \"Bu akşam geç kaldık diyelim,\" dedi, yarısını geri koydu. Araba gitti; tepe lambası köşede bir kere döndü.", "m-1 y1 !yarim"]),
];
