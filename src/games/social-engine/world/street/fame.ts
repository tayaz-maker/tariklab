// "Balkon", the thing on the telephone in which everybody looks at everybody: what one hangs out there hangs like washing, held by pegs, and
// whoever looks is called a "bakan", which is also the word for a minister; the street has not tired of the joke yet. What can be hung comes
// out of the day that has been lived (sim/street/fame.ts: CAN); nothing can be hung that did not happen. How it goes is in sim/street/fame.ts.
// Ways are written as in world/crime/nizam.ts; letters of their own: b percent of those who look (+ or −), and words of their own (!…).
// It comes after the first screen (core/late.ts).
import type { Tale, Way } from "../crime/nizam.ts";

/** One thing to hang: its name on the button, what is written under it (funny, from the heart, showing off), what it is worth, days before the same sort is worth anything again. */
export type Kare = { id: string; name: string; soz: [string, string, string]; v: number; ara: number; kin: string };
const K = (id: string, kin: string, name: string, v: number, ara: number, ...soz: [string, string, string]): Kare => ({ id, kin, name, v, ara, soz });
export const TON: [string, string][] = [["komik", "Güldür"], ["icten", "İçinden geldiği gibi"], ["havali", "Havanı at"]];
export const KARELER: Kare[] = [
  K("cay", "gun", "İnce belli bir çay", 0.16, 3, "Çay içiyorum. Haberlerin devamı bir sonraki bardakta.", "Bardağın yarısı boş diyorlar. Biri içmiş; o biri benim.", "Demi kendim ayarlattım."),
  K("batim", "gun", "Rıhtımda günün batışı", 0.42, 5, "Güneş battı, kimse bir şey yapmadı.", "Her gün oluyor, her gün şaşırıyorum.", "Manzara benim, çerçeve sizin."),
  K("vapur", "gun", "Vapurun kıçında bir martı", 0.38, 5, "Simidimin yarısı martıya gitti. Pazarlık yapılmadı.", "Karşıya geçiyorum; bir yanım kalıyor.", "Kaptan selam verdi. Bana."),
  K("kedi", "kedi", "Bir kedi", 0.55, 4, "Bana bakıyor. Kirayı soracak gibi.", "Bugün kimse benimle konuşmadı. O oturdu yanıma.", "Fotoğrafı ben çektim, pozu o verdi."),
  K("tabak", "yemek", "Akşamın tabağı", 0.3, 4, "Tarifte yazmayan her şeyi yaptım.", "Tek kişilik sofra da sofradır.", "Lokanta kapatır bunu yerse."),
  K("balik", "yemek", "Bir kova istavrit", 0.4, 4, "Tuttum. Onlar da beni üç saat tuttu.", "Dedem olsa \"azmış\" derdi.", "Kova küçük geldi."),
  K("giysi", "kilik", "Yeni ceket", 0.4, 6, "Etiketi içinde. Belli olmaz.", "Uzun zamandır kendime bir şey almamıştım.", "Sokak dar geldi."),
  K("sac", "kilik", "Berberden çıkmış baş", 0.3, 10, "Cemil \"biraz alayım\" dedi. Aldı.", "Aynaya baktım, tanıştık.", "Rüzgâr hazır olsun."),
  K("ayna", "kilik", "Aynadaki", 0.26, 7, "Aynayı silseymişim.", "Bugün kendime benziyorum.", "Işık iyi, malzeme iyi."),
  K("ev", "ev", "Evin yeni hâli", 0.38, 8, "Koltuk geldi. Koltuğun üstüne çamaşır geldi.", "Kapıyı açınca bir şey \"hoş geldin\" diyor artık.", "Dergi arasa açmam."),
  K("arac", "para", "Anahtar ve arkasındaki", 0.5, 12, "Benzini yok ama duruşu var.", "Babam görse kapısını iki kere kapatırdı.", "Yolu siz düşünün."),
  K("para", "para", "Masanın üstünde bir deste", 0.62, 14, "Sayarken uyumuşum.", "Bunun için çok sabah kalktım.", "Az kaldı, bitmez."),
  K("is", "is", "Yeni masa, yeni kart", 0.4, 14, "Çay ocağının yerini öğrendim; terfi sayılır.", "Kartın üstünde adım yazıyor. İki kere okudum.", "Bu daha başlangıç."),
  K("diploma", "is", "Çerçevede bir kâğıt", 0.5, 20, "Çerçevesi kâğıttan pahalı.", "Annem kâğıdı öptü.", "Sırada ne var?"),
  K("dukkan", "is", "Dükkânın kepengi", 0.4, 9, "Açtım. Kapatmayı sonra düşünürüz.", "Kepengin sesi bu sabah bana ait.", "Yeri belli, sırayı bozmayın."),
  K("dugun", "aile", "Halaydan bir an", 0.72, 30, "Halayın başındayım; sonu nerede bilmiyorum.", "Bugün herkes aynı odadaydı.", "Böylesi yapılmadı."),
  K("bebek", "aile", "Bir çift küçücük çorap", 0.75, 60, "Evdeki en küçük şey, en çok yer kaplıyor.", "Adını söyledik; uyudu.", "Dünyanın en güzel ayağı. Yüzünü size göstermem."),
  K("kar", "gun", "Kar altında sokak", 0.55, 12, "Soba yanıyor, ben yanmıyorum.", "Sokak bir geceliğine herkesin.", "İlk iz benim."),
  K("yagmur", "gun", "Camda yağmur", 0.24, 6, "Çamaşır dışarıdaydı.", "Yağmurun söyleyecek çok şeyi var; bölmüyorum.", "Şemsiye almam, ıslanırım."),
  K("bayram", "aile", "Kapıda ayakkabılar", 0.4, 20, "On iki çift ayakkabı, bir banyo.", "Bir tabak eksikti; o da boş durdu, dolu sayıldı.", "Baklavanın kenarı bana."),
  K("saha", "spor", "Halı saha hatırası", 0.3, 6, "Üç gol attım. İkisi bize.", "Dizim ağrıyor, içim ağrımıyor.", "Kaleci hâlâ topu arıyor."),
  K("kitap", "gun", "Altı çizili bir satır", 0.22, 5, "Kitabı okudum. Kitap da beni.", "Bir cümle için üç yüz sayfa. Değdi.", "Herkes okumasın, kalabalık olmasın."),
  K("temiz", "yurek", "Takvimde bir çarpı", 0.6, 25, "Bugün de olmadı. Yani oldu.", "Kaç gün olduğunu yazmıyorum. Kaç gün olduğunu biliyorum.", "Ben kazandım, o üzülsün."),
  K("gece", "gece", "Gecenin ışıkları", 0.42, 7, "Eve gidiyorum. İki saattir.", "Şarkı bitti, sandalyeler ters; ben hâlâ oradayım.", "Kapıda adımı bilirler."),
  K("kavga", "gece", "Yumruğun morluğu", 0.6, 15, "Kapıya çarptım. Kapı kaçtı.", "Gurur duymuyorum. Elim de duymuyor.", "Sırada kim var?"),
];

/** What the neighbours write under it. `kin`: only under such things. {ad} the player. */
export const YORUM: { who: string; kin?: string; t: string[] }[] = [
  { who: "muzeyyen", t: ["Zayıflamışsın.", "Üstüne bir şey al yavrum.", "Zayıflamışsın kuzum.", "Bu saatte uyumuyor musun?"] },
  { who: "halil", t: ["NASIL BÜYÜTÜYORUZ BUNU", "ÇOK GÜZEL OLMUŞ KİM ÇEKTİ", "TUŞ BÜYÜK KALDI KUSURA BAKMA", "İSMET DE BAKSIN"] },
  { who: "feride", t: ["Kızım ocağı kapattın mı", "Merhaba ben Feride. Bunu kim okuyor?", "Selin Hanım ilacım geldi mi", "Salı geliyorum inşallah pazara"] },
  { who: "sukran", t: ["Hayırlı günler. Tansiyonunuzu ölçtürdünüz mü?", "Cuma geçti ama gönül geçmedi.", "Bunu gruba da atıyorum."] },
  { who: "nurettin", t: ["Virgül bir önceki kelimeye bitişik yazılır; duygu yerinde.", "Güzel. Bir de okunsa.", "\"Herkes\"in s'si tektir."] },
  { who: "ismet", t: ["Bunu Postada kullanabilir miyim?", "Haber değeri var. Az.", "Halil'in zar tuttuğunu da yazacağım."] },
  { who: "cemal", t: ["Görüldü.", "Saat 02.10 itibarıyla görüldü.", "Asayiş berkemal."] },
  { who: "kaan", t: ["kanka efsane", "kanka bu ne kadar", "abi beni de çek"] },
  { who: "tolga", t: ["abi bu integrale gelir", "ders çalışmıyorum diye bakıyorum", "abi süper"] },
  { who: "elif", t: ["vapuru kaçırdım buna bakarken", "çerçevele bunu", "ev arkadaşlarım da bakıyor, selam söylediler"] },
  { who: "ozan", t: ["Bunun şarkısını yazarım.", "La minör bu.", "Işığı duydum."] },
  { who: "deniz", t: ["Renkler çok iyi.", "Bunu çizebilir miyim?", "Kadrajın solu bayılmış, güzel bayılmış."] },
  { who: "aylin", kin: "ev", t: ["Pencereyi kapatan o dolap mı? Neyse.", "Cephe güneydoğu, şanslısın.", "Süpürgelik ihmal edilmiş."] },
  { who: "zeki", kin: "yemek", t: ["Pilav ağlıyor.", "Tuzu sonradan attın değil mi. Belli.", "Fena değil. Akşam gel, doğrusunu ye."] },
  { who: "songul", kin: "yemek", t: ["Ağabeyim görmesin bunu.", "Tabak bizim tabağa benziyor.", "Eline sağlık, yanına turşu."] },
  { who: "hikmet", kin: "yemek", t: ["Turşu nerede?", "Turşusuz bu."] },
  { who: "sami", kin: "yemek", t: ["Gözü bulanık onun.", "Kova benim kova.", "Kediler sordu."] },
  { who: "arif", kin: "kilik", t: ["Kolu iki parmak uzun. Getir.", "Omuz düşmüş. Sen de biraz.", "Hazır giyim. Allah kolaylık versin."] },
  { who: "cemil", kin: "kilik", t: ["Ense benim eserim.", "Üç haftada gel, büyütme.", "Bir şey anlatmadın bu sefer, içimde kaldı."] },
  { who: "nazli", kin: "kedi", t: ["Kulağına bak, uyuz olmasın.", "Aşısı var mı?", "Tekir kıskanır."] },
  { who: "cansu", kin: "kedi", t: ["Bunun kaşı var, yemin ederim.", "Kitaba giriyor bu."] },
  { who: "okan", kin: "para", t: ["Sayarken lastiği iki kere dolayın.", "Bunu nakit tutmanız doğru değil."] },
  { who: "kadir", kin: "gun", t: ["Bu saatte ayakta olan bir ben sanırdım.", "Fırının dumanı da çıkmış, eyvallah."] },
  { who: "gulay", kin: "gun", t: ["18.45 seferi o. Üç dakika geç.", "Arkadaki amca her gün orada."] },
  { who: "erkan", kin: "spor", t: ["Halıyı onaracağım, yazma bir şey.", "O gol ofsayttı."] },
  { who: "baris", kin: "spor", t: ["Pas atsaydın.", "Kramponu ters giymişsin."] },
  { who: "hasan", kin: "yurek", t: ["Yarın da.", "Ben de saydım. İyi ki.", "Çayı ben koyuyorum."] },
  { who: "songul", kin: "yurek", t: ["Aferin sana.", "Kahvaltı benden."] },
  { who: "yildiz", kin: "gece", t: ["Işık güzelmiş, ışıkçı kim?", "O masada unutulan şemsiye senin mi?"] },
  { who: "meltem", kin: "is", t: ["Tebrikler. Bir de yazım yanlışı var.", "Öğrencilerime gösterdim, soru sordular."] },
  { who: "gulsum", kin: "aile", t: ["Maşallah. Nazar değmesin, bir kurşun döktürelim.", "Ağladım buna."] },
  { who: "zeliha", kin: "aile", t: ["Yufkayı ben açarım.", "Bir gözleme de oraya gider."] },
];

/** Steps of being looked at: from how many on, what it is called, what it is like. */
export const BAKAN: [number, string, string][] = [
  [0, "Boş balkon", "Üç kişi bakıyor; biri yanlışlıkla."],
  [40, "Apartman bakıyor", "Apartman bakıyor. Alt kat beğenmiyor ama bakıyor."],
  [250, "Sokak bakıyor", "Sokağın başında \"sen o değil misin\" diyen çıkıyor."],
  [1500, "Semt bakıyor", "Semt bakıyor. Bakkal Hatice ekmeği uzatırken gülümsüyor; bir şey biliyor."],
  [8000, "Vapurda tanıyorlar", "Vapurda biri dirseğiyle yanındakini dürtüyor. Yanındaki sen değilsin."],
  [30000, "Karşı yaka da bakıyor", "Karşı yaka da bakıyor. Kendi adını iki kere duydun; ikincisi reklamdı."],
];
export const STEPS = ["", "\"Kırk bakanım var\" dedin çayda. Halil Amca kabineyi sordu.", "Bir çocuk kapıda \"Balkon'daki siz misiniz\" dedi. Çorapla olduğun için hayır dedin.", "Fırında önüne geçirdiler. Sonra sıradaki teyze seni geri aldı; teyze Balkon'a bakmıyor.",
  "Vapurda bir kız fotoğraf istedi. Çektin. Kendisini istiyormuş, seninle.", "Karşıda bir otobüste adının baş harfini gördün. Hat numarasıymış."];

/** What it brings that nobody asked for: who saw it, under what sort of thing, and what comes of it. */
export type Goren = { id: string; kin: string[]; need?: string; text: string; ways: Way[] };
export const GOREN: Goren[] = [
  { id: "patron", kin: ["gun", "gece", "spor"], need: "izinli", text: "{patron} kareyi beğendi. Altına bir şey yazmadı. Bugün işe gelmemiştin; o gelmişti.", ways: [
    ["\"Hastaydım, hava almaya çıktım\"", ["maske", 5], "\"Geçmiş olsun\" dedi. Geçtiğini gördüğünü de söyledi. Mesele kapandı; dosya kapanmadı.", "m1", "\"Hastalık güneşte bronzlaşıyormuş\" dedi. Yanındaki iki kişi güldü, sen saymadın.", "m-3 !sicil"],
    ["\"Haklısınız. Bir daha olmaz\"", null, "\"Olmaz\" dedi. Bir daha ne olmaz, ikiniz de sormadınız.", "m-1 i1"]] },
  { id: "ev", kin: ["ev", "para", "arac"], need: "kira", text: "{ev} kareye baktı; ev sahibi olarak. \"Maşallah,\" yazdı, \"işler yolunda.\" Kira gününe daha on gün var; kira günü bir anda yaklaştı.", ways: [
    ["\"Hepsi taksit\"", ["maske", 4], "\"Taksit iyidir\" dedi. Kendi taksitini anlattı, yarım saat. Zam konusu kapandı.", "m1", "\"Taksitle maşallah\" dedi. Yeni yıla kadar düşüneceğini söyledi; düşünürken gülümsüyordu.", "!zam m-2"],
    ["Bir kalp koyup geç", null, "Kalbi gördü. Ev sahipleri kalpten anlar ama kiradan daha iyi anlar.", "m-1"]] },
  { id: "komiser", kin: ["kavga", "gece", "arac", "para"], need: "aranan", text: "Komiser Kenan kareyi beğendi. Yorum yazmadı. Beğenmesi zaten bir yorum.", ways: [
    ["Kareyi indir", null, "İndirdin. Kırk iki kişi görmüştü; kırk ikincisi oydu.", "!indir H-2"],
    ["Bırak dursun", null, "Durdu. Bir hafta sonra yolda selam verdi, selamı biraz uzun tuttu.", "H7 t1"]] },
  { id: "anne", kin: ["gece", "kavga", "kilik"], need: "anne", text: "Annen Balkon'a girmiş. Kim öğretti bilinmiyor. İlk yorumunu yazdı: \"BU NE\". İkincisi: \"BÜYÜK YAZMAYI KAPATAMIYORUM\".", ways: [
    ["Hemen ara", null, "Aradın. Kareyi unutmuştu bile; kardeşinin dişini anlattı. Kapatırken \"çok güzel çıkmışsın\" dedi.", "m4 !anne"],
    ["\"Eski fotoğraf o anne\"", ["maske", 4], "\"Eskiden daha güzelmişsin\" dedi. İnandı mı, taş mı attı, anlayamadın.", "m1", "\"Ceketini geçen ay ben gönderdim\" dedi. Sessizlik; arkasında bir çay kaşığı.", "m-4"]] },
  { id: "eski", kin: ["aile", "kilik", "gun"], need: "eski", text: "{eski} kareye baktı. Balkon söylüyor: \"{eski} baktı.\" Beğenmedi, yazmadı; yalnızca baktı, gece bir buçukta.", ways: [
    ["Görmezden gel", null, "Telefonu ters koydun. Ters telefon da bakıyor insana.", "m-1"],
    ["\"Nasılsın?\" yaz", null, "\"İyiyim, sen?\" geldi, üç gün sonra. İkiniz de iyiymişsiniz; öyle kaldı.", "m2 !eskiyle"]] },
  { id: "hirsiz", kin: ["gun", "gece", "spor"], need: "disarida", text: "Kareyi vapurdan attın. Bir saat sonra alt kattan yazdılar: \"Kapında biri vardı. Zile değil, kilide bakıyordu. Işığı yaktım, gitti.\"", ways: [
    ["\"Allah razı olsun\"", null, "Bir tepsi börek götürdün. Kilide baktın: bir çizik var, bir de senin yeni alışkanlığın; ikincisi daha derin.", "p-14 m1 !komsu"],
    ["Eve koş", ["beden", 4], "Yirmi dakikada geldin. Kimse yoktu, her şey yerindeydi, kalbin değildi.", "m-1", "Koşarken cüzdanın düştü. Hırsız kapıdaydı, sen kaldırımda kendi cüzdanını kaybettin.", "p-22 m-4"],
    ["\"Çalacak bir şey yok zaten\"", null, "Yoktu. Yine de akşam kilidi iki kere çevirdin; üçüncüyü içinden.", "m-1"]] },
  { id: "karsi", kin: ["gun", "gece", "arac"], need: "dusman", text: "Karşı taraftan biri kareyi büyütmüş, arkadaki tabelayı okumuş, saate bakmış. Altına yazdı: \"Güzel sokak.\"", ways: [
    ["Yerini değiştir, haber uçur", ["sokak", 5], "Geldiler; kediler karşıladı. Yeni bir şey öğrendin: tabelayı kesip çekmek.", "r1", "Geldiler. Konuşmadılar, camı işaret edip gittiler. Cam ertesi gün yoktu.", "p-60 m-4"],
    ["Bir kare daha at, el salla", null, "El salladın. Onlar da salladı. Husumet bir süre el sallayarak sürdü.", "r2 !kizdi"]] },
  { id: "is", kin: ["yemek", "ev", "kilik", "gun", "is"], need: "is", text: "Tanımadığın biri yazdı: \"Karelerinizin ışığı güzel. Bizim menüye iki fotoğraf lazım. Bütçemiz kısıtlı ama içten.\"", ways: [
    ["Git, çek", ["zihin", 5], "Üç tabak, bir pencere, yarım saat. Pilavı sen yedin. Zarf inceydi ama gerçekti.", "p95 m3 b2", "Pilav soğudu, güneş kaçtı, menüde köfte kitap gibi çıktı. Zarfın yarısı geldi.", "p40 m-1"],
    ["\"Vaktim yok\"", null, "\"Bizim de bütçemiz yoktu zaten\" dedi. Barıştınız.", ""]] },
  { id: "hayran", kin: ["kilik", "yurek", "aile", "kedi"], need: "", text: "Bir okur değil, bir \"bakan\" mektup yazmış; kâğıda, elle. Zarfta bir de kurutulmuş menekşe var. \"Siz atınca ben de çıkıyorum balkona,\" diyor.", ways: [
    ["Elle cevap yaz", null, "Yarım sayfa yazdın, el yazın utandı. Pulu da sen yaladın.", "p-3 m5 b2 y2"],
    ["Kareyle cevap ver", null, "Menekşeyi astın. Altına bir şey yazmadın; anlayan anladı.", "m3 b4"]] },
];

/** Going out live: a page of two moments, each with its own dice. */
export const CANLI: Tale[] = [
  { id: "yemek", text: "Telefonu tuzluğa dayadın, ocağı yaktın. \"Bugün menemen yapıyoruz.\" İlk yorum geldi: \"Soğanlı mı soğansız mı?\" Mahalle ikiye bölündü; tava ısınıyor.", ways: [
    ["\"Soğanlı. Tartışmıyorum\"", ["karizma", 4], "Soğansızcılar kapıya dayandı, kimse çıkmadı. Tava ortada, yorumlar uçuşuyor; menemen fena olmadı.", "!buyu m4", "Tartışırken soğan yandı. Duman, alarm, komşunun süpürge sapı. Yayın dumanla kapandı.", "!rezil"],
    ["İki tava yap", ["zihin", 4], "Solda soğanlı, sağda soğansız. Barışı bir ocak gözü sağladı; ekmeği herkes kendi evinden bandı.", "!buyu m5 i2", "İki tavaya bir göz yetişmedi. Sağdakinin adı artık omlet.", "!rezil m-1"]] },
  { id: "vapur", text: "Vapurun üst güvertesi, akşam, rüzgâr. Yayını açtın. Bir martı omzuna kondu ve gitmiyor. İzleyen yüz kişi oldu; martıyı izliyorlar.", ways: [
    ["Martıyla konuş", ["karizma", 4], "Sordun, bağırdı; sordun, bağırdı. Kırk dakika sürdü. Mahallenin en dürüst söyleşisi oldu.", "!buyu m5", "Martı simidi değil, telefonu aldı. Son görüntü: gökyüzü, kanat, bir de sen, küçük.", "!rezil p-45"],
    ["Hiç kıpırdama", ["irade", 3], "Kıpırdamadın. Martı da. Yayının altına biri \"ikisi de heykel\" yazdı; yayın o gece en çok bakılan şeydi.", "!buyu m3", "Burnun kaşındı. İki saniye. Martı gitti, izleyen gitti, burnun hâlâ kaşınıyor.", "!rezil"]] },
  { id: "sarki", text: "\"Bir şarkı söyle\" yazdılar. Şaka. Sonra yirmi kişi daha yazdı; şaka olmaktan çıktı.", ways: [
    ["Söyle", ["karizma", 5], "Sesin titredi, sonra yerini buldu. Alt katta televizyonun sesi kısıldı. Şarkıyı bitirdin; bir süre kimse yazmadı.", "!buyu m7 t1", "Nakaratı iki farklı şarkıdan aldın. Yayının sesi alındı, altına müzik eklendi, şehirde dolaşıyor.", "!rezil"],
    ["Ozan'ı çağır, sen alkışla", null, "Ozan çaldı, sen tuttun telefonu. \"Bu kim\" diye soran çok oldu. O akşam şapka iki kere doldu.", "!buyu m4 !ozan"]] },
  { id: "soru", text: "\"Bana soru sorun\" dedin. Kırk soru geldi. Otuz sekizi \"nerelisin\", biri \"maaşın kaç\", biri de \"mutlu musun\".", ways: [
    ["\"Mutlu musun\"u cevapla", ["irade", 4], "Düşündün. \"Salıları,\" dedin. Kimse gülmedi. Ertesi gün üç kişi yolda \"salın nasıl geçti\" diye sordu.", "!buyu m6 y2", "Cevap verirken gözün doldu, ekran da. \"Yayın dondu\" sandılar; donmamıştı.", "m-3 b2"],
    ["Maaşı söyle", ["maske", 4], "\"Kiradan fazla, ihtiyaçtan az\" dedin. Yarım saat alkış simgesi aktı.", "!buyu m3", "Rakamı söyledin. Patron da yayındaymış. Kırk izleyenin kırkı da sustu.", "!rezil !sicil"]] },
  { id: "pazar", text: "Salı pazarı, telefon elde. Bayram kareye girdi, domatesi kameraya uzattı: \"Kokusu geliyor mu?\" Yorumlardan biri: \"Geliyor.\"", ways: [
    ["Pazarlığı yayında yap", ["zihin", 4], "Üç lirayı ikiye indirdin, izleyenler alkışladı, Bayram yayında ağladı; sonra beşe başkasına sattı.", "!buyu m3 i1", "Bayram pazarlığı yayında kazandı. İki kilo domatesi beş liradan aldın; şehir gördü.", "!rezil p-10"],
    ["Bayram'a ver telefonu", null, "Bayram bağırarak yayın yaptı. Telefonun hoparlörü o günden beri cızırdıyor; tezgâhı akşama kalmadı.", "!buyu m2 !bayram"]] },
  { id: "tamir", text: "Musluk damlıyor. \"Canlı tamir\" dedin; hayatında musluk tamir etmedin. Hasan Abi yayına girdi, bir şey yazmıyor, yalnızca izliyor.", ways: [
    ["Hasan Abi'ye sor", null, "\"Önce vanayı kapat evlat\" yazdı. Kapattın. Elli kişi vananın yerini öğrendi; musluk sustu.", "!buyu m3 i1"],
    ["Sormadan sök", ["beden", 4], "Söktün, taktın, sustu. Kendin de şaşırdın; şaşkınlığın yayının en iyi yeriymiş.", "!buyu m5", "Vanayı kapatmamışsın. Yayının son yirmi saniyesi sualtı belgeseli.", "!rezil p-40"]] },
];

/** It has been taken the wrong way, or the right way. */
export const LINC: Tale[] = [
  { id: "corap", text: "Kareyi büyütmüşler; arkada, sandalyede bir çorap. \"Bu mu ev\" yazmış biri. Üç yüz kişi çorabı konuşuyor. Çorabın teki.", ways: [
    ["Öbür tekini as", ["karizma", 4], "\"Eşi bulundu\" yazdın, astın. Şehir rahatladı. Çorap artık senden meşhur.", "b8 m4", "Yanlış teki astın: renkleri farklı. Yeni bir gün, yeni bir konu.", "b-2 m-3"],
    ["Sus, geçer", null, "Üç gün sonra bir başkasının perdesini konuşmaya başladılar. Perdeye üzüldün.", "b-3 m-2"]] },
  { id: "alinti", text: "Kareye yazdığın sözü on yıl önce başkası söylemiş. Biri bulmuş, yan yana koymuş. \"Hırsız\" diyen var; söz üç kelimeydi.", ways: [
    ["Özür dile, sahibini yaz", null, "Yazdın. Sahibi cevap verdi: \"Ben de dedemden duymuştum.\" Konu dedesine geçti.", "b-1 m1 y3 i2"],
    ["\"Tesadüf\" de", ["maske", 6], "\"Üç kelimenin sahibi mi olurmuş\" diyenler çoğaldı. Bir haftada unutuldu; sen unutmadın.", "m-1", "Eski karelerini taradılar. İkinci bir tesadüf buldular, sonra üçüncüsünü.", "b-9 i-4 m-5"]] },
  { id: "yasli", text: "Yaşlı bir adamı uyurken çekmişsin, altına \"vapurun kaptanı\" yazmışsın. Güldüler. Sonra kızı yazdı: \"O benim babam. Hastaneden dönüyordu.\"", ways: [
    ["İndir, kızını ara", null, "Aradın. Uzun sustunuz. Babası sormuş: \"Güzel çıkmış mıyım?\" Çıkmıştı.", "!indir b-1 m-1 y6 i3"],
    ["\"Kötü bir niyetim yoktu\" yaz", ["karizma", 6], "Kızı \"biliyorum\" yazdı. Kare durdu; altındaki söz değişti.", "y1 m-1", "Kimse niyeti konuşmuyordu. Üç gün boyunca yaşlı adamın elini konuştular; eli senin karende, uykuda.", "b-7 i-5 m-6 y-3"]] },
  { id: "reklam", text: "\"Bu reklam mı?\" yazdı biri. Sonra yüz biri. Karede bir ayran var; ayranın yüzü kameraya dönük, senin yüzün dönük değil.", ways: [
    ["\"Ayranı ben aldım, fişi burada\"", ["maske", 4], "Fişi astın. İki lira. Şehir fişe baktı, ayranı içti, dağıldı.", "b3 m2", "Fişte iki ayran yazıyordu. \"Öbürü kimin?\" Yeni sezon başladı.", "b2 m-2"],
    ["Ayranı iç, boş bardağı as", null, "Boş bardak seksen kişi kaybettirdi, iki kişi kazandırdı. İkisi de ayran sever.", "b-1 m2"]] },
  { id: "komsuluk", text: "Müzeyyen Teyze'nin sesi karede çıkmış: \"Ali'nin oğlu yine gelmemiş.\" Ali'nin oğlu Balkon'a bakıyormuş.", ways: [
    ["İkisini çaya çağır", ["karizma", 5], "Geldiler. Çay üç kere tazelendi, kabahat beş kere el değiştirdi. Oğlan ertesi pazar babasına gitmiş.", "i4 m4 y3 !muzeyyen", "Geldiler. Müzeyyen Teyze sesin kendisi olduğunu kabul etmedi; oğlan da oğul olduğunu.", "m-2"],
    ["Sesi kes, yeniden as", null, "Kestin. Sessiz kare daha çok konuşuldu.", "b1 m-1"]] },
];

/** Somebody would like to be seen beside one: made-up shops all of them. Paid in the lira of 2017 for every step of being looked at. */
export const REKLAM: { id: string; ad: string; mal: string; soz: string }[] = [
  { id: "semsiye", ad: "Poyraz Şemsiye", mal: "tersine dönmeyen bir şemsiye", soz: "\"Şemsiyemiz tersine dönmez,\" diyorlar. Zarfta bir şemsiye var; tersine dönmüş." },
  { id: "hali", ad: "Dertsiz Halı Yıkama", mal: "bir halı yıkatma kuponu", soz: "\"Halınızı alalım, derdinizi de,\" diyorlar. Dert için ayrı kupon varmış." },
  { id: "kuruyemis", ad: "Kıtır Dünyası", mal: "üç kilo leblebi", soz: "Üç kilo leblebi geldi. Not: \"Hepsini yemek zorunda değilsiniz ama yiyeceksiniz.\"" },
  { id: "yorgan", ad: "Bulut Yorgan", mal: "tek kişilik bir yorgan", soz: "\"İçinde bulut var,\" yazıyor kutuda. İçinde elyaf var; bulut kapağın resmi." },
  { id: "tras", ad: "Pürüz Kolonya", mal: "bir koli kolonya", soz: "Bir koli kolonya. Bayramda kapıya gelenin eline dökersin diye düşünmüşler; bayrama yedi ay var." },
  { id: "terlik", ad: "Şıpıdık Terlik", mal: "iki çift terlik", soz: "\"Ünlülerin ayağında,\" diyorlar. Hangi ünlü, sormadın; ayağın büyümüş gibi hissettin." },
];
export const REKLAM_YOL: Way[] = [
  ["As, \"reklam\" diye yaz", null, "Yazdın. Birkaç kişi gitti, kalanlar daha dikkatli bakıyor.", "!reklam b-1 y2 i1"],
  ["As, bir şey yazma", ["maske", 5], "Kimse sormadı. Şemsiyeyi, halıyı, leblebiyi konuşan çok oldu; seni konuşan yok.", "!reklam b2 y-2", "\"Bu reklam değil mi?\" İlk yorum buydu, son yorum da. Para geldi, güven gitti.", "!reklam b-8 i-3 y-3 m-3"],
  ["\"Almayayım\"", null, "\"Siz bilirsiniz,\" dediler. Leblebi kaldı; geri istemediler.", "y1"],
];
