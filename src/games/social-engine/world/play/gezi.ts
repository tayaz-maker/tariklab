// An evening out, in words: what is on (films, plays, people with a microphone, bands), what happens in the dark and on the way home, a table for two, a
// library with somebody else's pencil in its margins, and eighteen things that can be put into somebody's hand. Every title, band and book in here is
// made up. What an answer leaves behind is written the way of world/crime/nizam.ts, with a few letters more, read in sim/play/gezi.ts: `a` among people, `b` what
// one knows (and can talk of), `u` how close the two of them have come. It comes after the first screen (core/late.ts).
import type { Way } from "../crime/nizam.ts";

export type TurId = "komedi" | "gerilim" | "sanat" | "aksiyon" | "ask" | "uzay" | "aile" | "belgesel" | "tarih" | "korku";
export const TUR: Record<TurId, string> = { komedi: "komedi", gerilim: "gerilim", sanat: "sanat filmi", aksiyon: "aksiyon", ask: "aşk filmi", uzay: "bilimkurgu", aile: "aile filmi", belgesel: "belgesel", tarih: "tarihî film", korku: "korku" };
/** What it is called, what kind it is, what it is about, how good it is (0–4, and nobody is told), what is said of it by whoever liked it and by whoever did not. */
export type Film = [id: string, ad: string, tur: TurId, konu: string, iyi: number, seven: string, sevmeyen: string];
export const FILMLER: Film[] = [
  ["vapur", "Vapur Kaçtı", "komedi", "Son vapuru kaçıran dokuz yabancı, bir iskele büfesi, bir gece.", 3, "Büfeci konuşmadan oynadı, en çok ona güldüm.", "Kaçan vapurdu; ben niye kaçamadım?"],
  ["kat", "Dördüncü Kat", "gerilim", "Asansör hep dördüncü katta duruyor. Apartman üç katlı.", 4, "Merdivenden çıkıyorum artık. Evim zemin kat.", "Üç katlıysa zile bas, yönetici çözer."],
  ["sogan", "Soğan", "sanat", "Bir kadın bir soğanı üç saatte soyuyor. Yönetmen \"soğan da bizi soyuyor\" diyor.", 2, "Son yirmi dakikada ağladım. Soğandan mı, bilmiyorum.", "İki saat elli dakikası soğandı."],
  ["kayinco", "Kayınço 2", "komedi", "Birincisi hiç çekilmedi. Film bunu on kere söylüyor.", 1, "Kayınçonun düğünde uçması… bir daha izlerim.", "Birincisini çekmemekle iyi etmişler."],
  ["dolmus", "Son Dolmuş", "aksiyon", "Fren tutmuyor, para üstü de verilmiyor. Durulursa bomba patlayacak.", 3, "\"Müsait bir yerde\" dediği sahne!", "Köprü iki kere havaya uçtu. Aynı köprü."],
  ["utu", "Yağmurda Ütü", "ask", "Kuru temizlemecide karışan iki gömlek, karışan iki hayat.", 3, "Gömleği geri vermediği an… neyse, gözüme bir şey kaçtı.", "İkisi de telefon numarası sorsa film on dakika."],
  ["mars", "Mars'ta Apartman Toplantısı", "uzay", "İlk koloninin ilk sorunu: aidat.", 4, "Yöneticinin oksijeni kısması. Gerçek hayattan.", "Mars'a gitmişler, yine asansör tartışıyorlar."],
  ["biyik", "Babamın Bıyığı", "aile", "Baba bıyığını kesiyor. Aile üç gün konuşmuyor.", 4, "Bıyık geri geldiğinde salon ayağa kalktı.", "Bir bıyık için iki saat. Uzuyor o zaten."],
  ["eczane", "Nöbetçi", "korku", "Gece nöbetçi eczane. Reçetedeki isim, eczacının kendi adı.", 3, "Işıklar yanınca kimse önce kalkmadı.", "Korkunç olan bilet parasıydı."],
  ["domates", "Bir Kilo Domates", "belgesel", "Tarladan tezgâha bir domatesin yolu. Domates anlatıyor.", 3, "Bir daha domatese aynı gözle bakamam.", "Salata söyledim, vicdan azabı geldi."],
  ["terlik", "Kılıç ve Terlik", "tarih", "Padişahın terliği kayboluyor; imparatorluk sallanıyor.", 2, "Terlik ustasının nutku. Tüylerim diken diken.", "Savaş sahnesinde dört kişi vardı. İkisi aynı kişiydi."],
  ["raunt", "Üçüncü Raunt", "ask", "Bir boksör, bir hemşire, çok pansuman.", 2, "\"Yüzün en güzel şişken\" dedi ya, orada bittim.", "Adam iki saat dayak yedi. Ben de."],
  ["hortlak", "Hortlak Kiracı", "korku", "Ölmüş ama çıkmıyor. Kirası da güncel değil.", 3, "Ev sahibinin hortlaktan beter olması!", "Hortlağa hak verdim, korkamadım."],
  ["poyraz", "Poyraz", "aksiyon", "Üç balıkçı, bir fırtına, bir termos çay.", 4, "Termosun denize düştüğü an kalbim durdu.", "Çay içselerdi de dönselerdi."],
  ["tencere", "Kim Aldı Tencereyi?", "gerilim", "Altı daire, bir aşure günü, kayıp bir tencere.", 4, "Kapıcının \"kapağı bende\" demesi!", "Baştan belliydi: herkes almış."],
  ["koltuk", "İki Bilet, Bir Koltuk", "ask", "Aynı koltuğa iki bilet kesiliyor. İkisi de inatçı.", 3, "Koltuğu ikisi de bırakınca boş kalması… of.", "Gişeye sorsalar film bitiyor."],
  ["hala", "Robot Halam", "uzay", "Yapay zekâ evi ele geçiriyor ve herkese hırka giydiriyor.", 3, "\"Üşürsün\" diye kapıyı kilitlemesi.", "Benim halam daha ileri teknoloji."],
  ["koridor", "Uzun İnce Koridor", "gerilim", "Bir hastane, bir koridor, bir türlü gelmeyen sıra numarası.", 2, "Numara doksan dokuzdan sonra başa döndü ya…", "Bunu salı günü ücretsiz yaşadım."],
  ["tatil", "Şahane Tatil Faciası", "komedi", "Dört aile, bir villa, üç yatak. Kimse yanlış rezervasyonu kabul etmiyor.", 2, "Şambrelin üstünde barışmaları.", "Benim yazlık daha iyi senaryo."],
  ["dede", "Dedem Kaptan", "aile", "Dede karada kaptanlık yapıyor. Torun tek mürettebat.", 4, "Kanepeyle sefere çıkmaları. İkisi de geri dönmek istemedi.", "Kanepe batmadı, film battı."],
  ["sifir", "Sıfır Kelime", "sanat", "Doksan dakika kimse konuşmuyor. Bir ara biri konuşacak gibi oluyor.", 3, "O \"gibi oluyor\" sahnesi var ya.", "Yanımdaki konuştu, filmin en iyi yeriydi."],
  ["yildiz", "Yıldızlara Karşı Tavla", "uzay", "Dünyanın kaderi tek zara bağlı. Uzaylı düşeş atıyor.", 3, "\"Zar tutuyorsun\" dedi uzaylıya. Alkış koptu.", "Uzaylı haklıydı, zar yan durdu."],
  ["marti", "Sessiz Martı", "belgesel", "Bir martıyı bir yıl izlediler. Martı da onları.", 4, "Martının kameraya bakıp yürüyüp gitmesi.", "Simidi çaldı, kaçtı, jenerik."],
  ["sandik", "Büyükannenin Sandığı", "tarih", "Sandıktan bir mektup, mektuptan bir ülke çıkıyor.", 3, "Sandığın kapağı kapanınca benimki de açıldı.", "Üç saat mektup okudular. Postacı mıyım ben?"],
];
/** Plays, in the old hall: name, what kind, what about, how good, what is said. */
export const OYUNLAR: Film[] = [
  ["gicirti", "Kapı Gıcırtısı", "komedi", "İki perde, tek kapı, on bir yanlış anlama.", 4, "Kapı bile rolünü iyi oynadı.", "Yağlasalar oyun yoktu."],
  ["bekleme", "Bekleme Odası", "sanat", "Dört kişi bir doktoru bekliyor. Doktor seyirciler arasında.", 3, "Sekreterin son bakışı.", "Doktor gelseydi iyiydi. Ben de bekledim."],
  ["defter", "Bakkal Defteri", "aile", "Veresiye defterinden okunan otuz yıl.", 4, "\"Silindi\" dediği yerde salon sustu.", "Defterde benim de borcum çıkacak diye izleyemedim."],
  ["alkis", "Lütfen Alkışlamayın", "sanat", "Oyuncular alkıştan kaçıyor. Seyirci bilmiyor, alkışlıyor.", 3, "Bir kişi alkışladı, hepsi yere yattı!", "Ne zaman alkışlayacağımı hâlâ bilmiyorum."],
  ["golge", "Karagöz Vergi Dairesinde", "komedi", "Perde arkasında iki gölge, bir sıra numarası.", 4, "\"Mükellef mi, mükemmel mi?\" dedi ya!", "Memur haklıydı."],
  ["sandalye", "Sandalye", "gerilim", "Sahnede bir sandalye var. Üstüne kimin oturacağı söylenmiyor.", 2, "Sandalyenin devrilmesi… arkamdaki bağırdı.", "Oturup konuşsalardı."],
  ["mektup", "Yanlış Adres", "ask", "Elli yıl geç gelen bir mektup. Alan başkası, cevap yazan da.", 4, "Son mektubu okumadılar. İyi ki.", "Posta kodu yazsaydı."],
  ["paydos", "Paydos", "tarih", "Bir fabrikanın son günü; düdük kimin elinde kalacak?", 3, "Düdüğün çalmaması. En yüksek ses oydu.", "Düdüğü çalın artık."],
];
/** People with a microphone, first and third Thursdays: the name, what they are, how good, a line of theirs. */
export const KOMIKLER: [string, string, string, number, string][] = [
  ["tekin", "Tekin Değil", "sinirli bir mühendis", 4, "\"Karıma 'yaklaşık' dedim. Mühendis evliliği böyle bitiyor.\""],
  ["nalan", "Nalan Abla", "emekli santral memuru", 4, "\"Otuz yıl herkesi birbirine bağladım. Bana kimse bağlanmadı.\""],
  ["ferit", "Kuzen Ferit", "herkesin kuzeni", 2, "\"Sizin de bir kuzeniniz var. Benim. Borç var mı?\""],
  ["saffet", "Sessiz Saffet", "çok az konuşan biri", 3, "(On saniye baktı.) \"Bu da böyle.\""],
  ["feryal", "Muhasebeci Feryal", "muhasebeci", 3, "\"Hayatımı topladım. Çıkmıyor.\""],
  ["ikikere", "İki Kere Boşanmış Adam", "iki kere boşanmış bir adam", 3, "\"İkincisinde 'birincisi gibi olmasın' dedik. Olmadı. Daha çabuk bitti.\""],
];
/** Bands for a Sunday on the square: the name, what they play, how good, what the first row knows of them. */
export const GRUPLAR: [string, string, string, number, string][] = [
  ["kablo", "Kablolu Yayın", "gitarlı, terli", 3, "Davulcu her konserde bir baget fırlatır; geçen sefer balıkçının kovasına girdi."],
  ["ustkat", "Üst Kat Komşuları", "sakin, hüzünlü", 3, "Her şarkının arasında özür dilerler."],
  ["makbule", "Makbule ve Fasıl Heyeti", "kanun, keman, gözyaşı", 4, "İkinci şarkıda herkes birini hatırlar."],
  ["tepsi", "Tepsi", "hızlı konuşan iki genç", 3, "Mahallenin adını kafiye yapmayı denemişler; olmamış, yine de söylüyorlar."],
  ["kis", "Dört Mevsim Kış", "çok gürültülü, çok kibar", 2, "Solist bağırır, sonra \"rahatsız ettiysek\" der."],
  ["duduk", "Vapur Düdükleri", "üflemeli, düğün gibi", 4, "Düdük ötünce vapur cevap verir. Bazen gerçekten."],
];

type Sahne = { id: string; need?: string; t: string; ways: Way[] };
const S = (id: string, need: string, t: string, ...ways: Way[]): Sahne => ({ id, ...(need ? { need } : {}), t, ways });
/** What happens before the lights go down and after. `{o}` is whoever has come along; `need`: "iki" with somebody, "tek" alone, "yaz" under the open sky, "kis" in the hall, "sevgili" with the one one loves. */
export const PERDE: Record<"sinema" | "tiyatro" | "gulme" | "konser", { once: Sahne[]; icinde: Sahne[] }> = {
  sinema: {
    once: [
      S("cekirdek", "yaz", "Yazlık sinema: tahta sandalyeler, asma altında perde, bir kedi en ön sırada. Büfede gazoz ve külahta çekirdek var.",
        ["İki gazoz, bir külah", null, "Gazoz soğuk, çekirdek sıcak. Filmin yarısını çıtırtıdan duymayacaksınız; kimse şikâyetçi değil.", "p-6 m5 h-6 u2"],
        ["Yalnız gazoz", null, "Gazozun kapağını sandalyede açtın. Yandaki amca \"iyi teknik\" dedi.", "p-2 m3"],
        ["Bir şey alma", null, "Bir şey almadın. Yandaki amca yarım külahını uzattı. Reddedilmez.", "m2 h-3"]),
      S("misir", "kis", "Salon eski, koltuklar kırmızıydı bir zamanlar. Mısır makinesi patlıyor, kuyruk uzun, film başlamak üzere.",
        ["Kuyruğa gir, büyük boy", null, "Fragmanların bitişinde kova elinde. Bu kovayı kimse bitirmemiş; sen de bitirmeyeceksin.", "p-9 m4 h-10 u1"],
        ["Yerine geç, fragmanları izle", null, "Fragmanlar filmden iyi çıktı; hep öyle olur.", "m2"],
        ["\"Çantamda kuruyemiş var\"", ["maske", 4], "Hışırdatmadan açtın. Bütün salon kokuyu aldı, kimse kimin olduğunu bulamadı.", "m4 h-8 u1", "Görevli fenerini tuttu. Kuruyemişi teslim ettin; o da yedi.", "m-1 a1"]),
      S("koltuk", "", "Senin koltuğunda biri oturuyor. Biletini gösterdi: aynı numara, dünkü tarih.",
        ["\"Buyurun, siz oturun\"", null, "Yana kaydın. Adam film boyunca sana mısır uzattı. Dünkü biletle bugünkü dostluk.", "m2 y3 a2"],
        ["Yer göstericiyi çağır", null, "Fener geldi, tarih okundu. Adam kalktı, \"yarın gelirim o zaman\" dedi.", "m1"],
        ["\"Yarın gelseydim size denk gelirdim\"", ["karizma", 4], "Güldü, kalktı, yanına oturdu. İkiniz de haklıydınız.", "m4 a3 u1", "Anlamadı. Bir daha söyledin. Yine anlamadı. Fragman başladı.", "m-2"]),
      S("yer", "iki", "İki yer var: biri en arkada yan yana, biri ortada ama aranızda bir kolon.",
        ["En arka, yan yana", null, "Perde uzak, {o} yakın. Doğru hesap.", "m4 u4"],
        ["Ortası daha iyi görünür", null, "Çok iyi gördün. {o} da kolonu çok iyi gördü.", "m1 u-2"]),
      S("tek", "tek", "\"Kaç kişisiniz?\" dedi gişedeki. Arkana baktın. O da baktı.",
        ["\"Bir. Büyük bir bir\"", null, "Bir bilet kesti, yanına bir şeker koydu. Yalnız gelenlere hep koyarmış.", "m3 y1"],
        ["\"İki koltuk: biri paltoma\"", null, "Palto filmi hiç konuşmadan izledi. İdeal refakatçi.", "p-9 m4"]),
    ],
    icinde: [
      S("telefon", "", "Tam o sahnede bir telefon çaldı. Uzun uzun. Salon döndü. Telefon seninki.",
        ["Kapat, yerin dibine gir", null, "Kapattın. Yerin dibi doluydu; önceki seansın telefonu da oradaydı.", "m-3 t0.4"],
        ["Aç: \"Sinemadayım, mars düştü\"", null, "Salonun yarısı güldü, yarısı ayıpladı. Annen \"mars kim?\" dedi.", "m2 i-0.6 t1"],
        ["Yandakine bak, hayıflan", ["maske", 5], "\"Ne ayıp\" dedin, başını salladın. Yandaki kızardı, kendi telefonunu kapattı.", "m3 y-2", "Telefon cebinde yandı. Işığı yüzüne vurdu.", "m-4 i-1"]),
      S("uzun", "", "Önüne uzun biri oturdu. Uzun ve şapkalı. Şapka da uzun.",
        ["\"Affedersiniz, şapka…\"", null, "Çıkardı. Altından saçı çıktı; saçı şapkadan yüksekti.", "m1 a1"],
        ["Yana yat, filmi eğik izle", null, "Film eğikti ama güzeldi. Boynun üç gün eğik kaldı.", "m1 s-0.5"],
        ["Çocuk minderi iste", ["karizma", 4], "Getirdiler. Üstünde bir ördek var. Salonun en iyi yeri artık senin.", "m5 t0.5", "\"Yaşınız?\" dedi görevli. Söyledin. Sustunuz.", "m-1"]),
      S("koptu", "", "Film koptu. Perde beyaz kaldı. Arkadan biri \"makiniiist!\" diye bağırdı; üç nesildir aynı adam.",
        ["Sen de bağır", null, "Bağırdın. İçinden yirmi yıl çıktı. Film başladı, herkes üzüldü.", "m5 a2"],
        ["Perdeye elinle gölge kuşu yap", ["zihin", 4], "Kuş uçtu, alkış koptu. Film başlayınca yuhaladılar.", "m6 t1.2 i1", "Kuş yaptın sandın. \"Tencere mi o?\" dedi biri.", "m1 t0.4"],
        ["Bekle, {o} ile konuş", null, "Karanlıkta alçak sesle konuştunuz. Film başlamasa da olurdu.", "m4 u4"]),
      S("ses", "", "Arkandaki her şeyi yanındakine anlatıyor. Yanındaki de görüyor.",
        ["Dön, \"sonunu da söyler misiniz?\" de", null, "Söyledi. Bunu beklemiyordun.", "m-3"],
        ["Parmağını dudağına götür", null, "Sustu. On saniye. Sonra sana senin sustuğunu anlattı.", "m0.5"],
        ["Dinle; anlatımı filmden iyi", null, "Film bitti, sen arkadakini alkışladın. Eğildi, selam verdi.", "m4 a2"]),
      S("yagmur", "yaz", "Yazlıkta yağmur başladı. Perde ıslanıyor, kahraman da. Makinist şemsiyeyi projektöre tuttu, kendisi ıslanıyor.",
        ["Kal, sonuna kadar izle", null, "On bir kişi kaldınız. Film bitince birbirinizi tanıyordunuz.", "m7 a3 u3 s-0.5"],
        ["Kapının altına kaç", null, "Kapının altından perdenin yarısı görünüyordu. Kötü yarısı.", "m1"]),
      S("el", "sevgili", "Karanlık. {o} elini kolçağa koydu. Kolçakta senin elin var.",
        ["Elini tut", null, "Tuttun. Filmin geri kalanından tek kare hatırlamıyorsun.", "m6 u7"],
        ["Elini çek, yer aç", null, "Yer açtın. {o} yere baktı. Yer genişti.", "m-1 u-3"]),
      S("sessiz", "iki", "{o} eğildi: \"Bu adam öbür filmde ölmüştü.\" Hangi filmde, ikiniz de bilmiyorsunuz.",
        ["\"Bence de ölmüştü\"", null, "Film boyunca adamın neden yaşadığını konuştunuz. Kısık sesle. Kısık sandınız.", "m4 u3"],
        ["\"Şşt, izliyorum\"", null, "Sustu. Sonra sen bir şey söyleyecek oldun, \"şşt\" dedi. Adalet.", "m1 u-1"]),
    ],
  },
  tiyatro: {
    once: [
      S("vestiyer", "", "Vestiyerdeki kadın paltonu aldı, numara verdi: 13. \"On üç hep sona kalır\" dedi.",
        ["Bir lira bahşiş", null, "\"On dört yapalım o zaman\" dedi, numarayı değiştirdi.", "p-1 m2 i0.5"],
        ["\"Uğurumdur\"", null, "Uğurun çıkışta yarım saat sürdü.", "m-1"],
        ["Paltoyla gir", null, "İkinci perdede piştin. Oyun kışta geçiyordu, sana inandırıcı geldi.", "m-1 e-3"]),
      S("dilsiz", "", "Yerler numarasız, en ön sıra boş. Boş olmasının bir nedeni olmalı.",
        ["En öne otur", null, "Neden: tükürük menzili. Ama oyuncunun gözündeki yaşı da gördün.", "m4 b2"],
        ["Ortaya otur, akıllı ol", null, "Her şeyi kuru kuru izledin.", "m2 b1"]),
      S("program", "iki", "Broşürde oyunun özeti var. {o} \"okuma, tadı kaçar\" dedi.",
        ["Okuma", null, "Okumadın. İlk perdede kimin kim olduğunu on dakika fısıldaştınız.", "m3 u2"],
        ["Gizlice oku", ["maske", 4], "Okudun, bilmiyormuş gibi yaptın. \"Kız kardeşi bence\" dedin. \"Nereden bildin!\" dedi.", "m3 u3 b1", "Broşürün hışırtısını en arka duydu. {o} \"ee, kimmiş?\" dedi.", "m0 u-1"]),
    ],
    icinde: [
      S("oksuruk", "", "Sahne sessiz. Öyle sessiz ki. Boğazına bir şey geldi.",
        ["Öksür, bitsin", null, "Öksürdün. Başrol durdu, sana baktı, \"o da haklı\" dedi. Alkış.", "m3 t1.2"],
        ["Tut", ["irade", 5], "Üç dakika tuttun. Yüzün mor, gözün yaşlı. Yandaki \"ne kadar etkilendi\" dedi.", "m2 b1", "Tuttun, tuttun, patladı. Birinci balkondan cevap geldi. Salon beş dakika öksürdü.", "m-2 t0.6"],
        ["Şeker aç", null, "Kâğıdı yavaş açtın. Yavaş açınca daha uzun sürüyormuş.", "m-1 i-0.4"]),
      S("unuttu", "", "Oyuncu repliğini unuttu. Gözleri salonu dolaştı, sende durdu.",
        ["Başınla cesaret ver", null, "Başını salladın. Aklına geldi mi, uydurdu mu, bilinmez; ama sonra çok güzel söyledi.", "m4 y2"],
        ["Bir replik fısılda", ["zihin", 5], "Uydurdun. O da söyledi. Yazar kuliste ağladı: \"Daha iyiymiş.\"", "m7 t2 i1.5 b2", "\"Ekmek almayı unutma\" dedin. Söyledi. Oyun oradan başka bir yere gitti.", "m3 t1.5"],
        ["Yere bak", null, "Yere baktın. Yer de unutmuştu.", "m-1"]),
      S("sahneye", "", "Oyuncu ön sıraya indi, elini uzattı: \"Bir gönüllü?\" Salon bir anda yere bakmayı öğrendi.",
        ["Çık", ["karizma", 5], "Bir uşak oynadın: üç kelime. Üçünü de doğru söyledin. Selamda elini tuttular.", "m9 t3 i2 a3", "Bir uşak oynadın. Tepsiyi düşürdün. \"Her oyunda düşer\" dediler; düşmezmiş.", "m2 t2 i-0.5"],
        ["{o} çıksın diye göster", null, "{o} çıktı. Harikaydı. Sana üç gün teşekkür etti, iki gün kızdı.", "m4 u3"],
        ["Ayakkabını bağla", null, "Bağcıksız ayakkabı giymiştin. Yine de bağladın.", "m1"]),
      S("uyku", "", "İkinci perde ağır. Yandaki uyudu, başı omzuna düştü. Tanımıyorsun.",
        ["Bırak uyusun", null, "Uyudu. Selamda uyandı, en çok o alkışladı.", "m3 y3"],
        ["Omzunu çek", null, "Başı boşluğa düştü, uyandı, \"bravo!\" diye bağırdı. Oyunun ortasıydı.", "m4 t0.5"]),
      S("alkis", "", "Bitti mi? Işık söndü. Kimse alkışlamıyor. Belki daha var.",
        ["İlk sen alkışla", ["irade", 4], "Bitmişti. Salon senin arkandan geldi. Kısa bir an, hepsini sen yönettin.", "m5 t1", "Bitmemişti. Alkışın sessizlikte yürüdü, sahneye çıktı, geri döndü.", "m-2 t1"],
        ["Bekle", null, "Birisi alkışladı, bitmişti. O kişi sen olabilirdin.", "m2 b1"]),
    ],
  },
  gulme: {
    once: [
      S("on", "", "Martı'nın arka salonu: on iki masa, bir mikrofon, bir tuğla duvar. Tek boş masa en önde.",
        ["En öne otur", null, "Oturdun. Işık sana da vuruyor. Bunun bir bedeli olacak.", "m1 !on"],
        ["Ayakta, kapının yanında dur", null, "Kapının yanında on kişi var; hepsi öndeki masadan kaçmış.", "m1"]),
      S("bardak", "iki", "{o} \"beni güldüremezler\" dedi. Kollarını bağladı.",
        ["\"İddiaya var mısın?\"", null, "Bir çayına girdiniz. İlk şakada burnundan çay geldi. Ödül olarak burnundan.", "m5 u3"],
        ["\"Ben de\"", null, "İkiniz de kollarınızı bağladınız. Komik ikinize bakıp güldü.", "m3 u2"]),
    ],
    icinde: [
      S("sana", "on", "Işık döndü, mikrofon sana uzandı: \"Sen ne iş yapıyorsun?\"",
        ["Ne yapıyorsan onu söyle", null, "Söyledin. On dakika onunla geçti. Salon seni tanıyor artık.", "m3 t3"],
        ["\"Senin gibi: akşamları gülünüyorum\"", ["karizma", 5], "Salon koptu. Komik mikrofonu sana verdi, \"buyur\" dedi, oturdu. Bir dakika.", "m9 t4 i2 a2", "Sustu. \"Bunu evde mi hazırladın?\" dedi. Hazırlamıştın.", "m-2 t2"],
        ["Yanındakini göster", null, "Yanındaki seni gösterdi. Komik ikinizi de aldı.", "m2 t1.5"]),
      S("gulme", "", "Kimsenin gülmediği bir şakaya güldün. Tek başına. Uzun.",
        ["Gülmeye devam et", null, "Senin gülmene güldüler. Komik \"bu arkadaş yarın da gelsin\" dedi.", "m6 t1.5 a2"],
        ["Öksürüğe çevir", ["maske", 4], "Öksürük sandılar. Biri su getirdi.", "m2", "Öksürüğün de gülüyordu.", "m1 t0.8"]),
      S("laf", "", "Arka masadan biri laf attı; komik iyi değil bugün, salon gerildi.",
        ["\"Bırakın adam anlatsın\"", ["karizma", 4], "Sustular. Komik sana bir baş selamı verdi, sonra iyi bir şey anlattı.", "m4 i2 y2", "\"Avukatı mısın?\" dediler. Komik \"o benim\" dedi, seni gösterdi. Güldüler, geçti.", "m1 t1"],
        ["Karışma", null, "Karışmadın. Komik kendi hakkından geldi; işi o.", "m1"]),
      S("karin", "", "Karnına ağrı girdi. Nefes alamıyorsun. Komik bir tava anlatıyor, yalnız bir tava.",
        ["Bırak kendini", null, "Sandalyeden kaydın. Son bir ayın yükü de kaydı, orada kaldı.", "m9 s1"],
        ["Dışarı çık, soluklan", null, "Dışarıda da güldün. Bekçi \"iyi misin?\" dedi. İyiydin.", "m5"]),
    ],
  },
  konser: {
    once: [
      S("kalabalik", "", "Meydan dolu. Bir ayak daha sığmaz gibi, ama sığar: burası Türkiye.",
        ["Öne kadar ilerle", ["beden", 4], "Dirsek, özür, dirsek, özür. En öndesin. Hoparlör kalbine vuruyor.", "m6 e-6 a2 !on", "Ortada sıkıştın. İki uzun adamın arasında bir gökyüzü parçası izledin.", "m2 e-6"],
        ["Kenardan, duvara yaslan", null, "Ses orada daha güzel. Yaşlı bir amca \"biz de böyleydik\" dedi. Kimler, demedi.", "m3 y1"]),
      S("gazoz", "", "Seyyar satıcı geçiyor: ışıklı çubuk, yağmurluk, köfte ekmek.",
        ["Köfte ekmek", null, "İlk şarkıda bitti. Sosu gömleğinde ikinci şarkıya da kaldı.", "p-8 m3 h-26"],
        ["Işıklı çubuk", null, "Bir çocuk da istedi. İkinci bir çubuk oldu.", "p-5 m4 y2"],
        ["Hiçbiri", null, "Yağmurluk almadın. Bulut bunu gördü.", "m1"]),
    ],
    icinde: [
      S("omuz", "", "Önündeki çocuk göremiyor. Annesi yorgun, baba tuvalet kuyruğunda.",
        ["Omzuna al", null, "Üç şarkı omzunda durdu. Mikrofon ona uzandı, \"karnım acıktı\" dedi. Gecenin en çok alkışı.", "m7 y4 e-5 t1.5"],
        ["Annesine yer aç, öne geçsinler", null, "Kalabalık kendiliğinden yarıldı. Bazen oluyor.", "m4 y3"]),
      S("sarki", "", "O şarkıyı çaldılar. Meydanda herkes susup kendi içine baktı.",
        ["Sözlerini yüksek sesle söyle", null, "Yanlış söyledin. Yanındaki de aynı yerde aynı yanlışı yaptı. Kardeşsiniz artık.", "m6 a3"],
        ["Birini düşün", null, "Düşündün. Kim olduğunu bir tek sen biliyorsun, bir de şarkı.", "m3 y2 u2"],
        ["Telefonla çek", null, "Sekiz dakika çektin. İzlemeyeceksin. Kolun ağrıdı.", "m1 t0.8"]),
      S("yagmur", "", "Yağmur başladı. Sahnedekiler birbirine baktı, sonra kalabalığa.",
        ["\"Devam!\" diye bağır", null, "Bir kişi bağırdı, sonra bin kişi. Devam ettiler. Yıllar sonra herkes o gece oradaydı diyecek.", "m9 a3 s-0.6 t1"],
        ["Çatının altına koş", null, "Oradan yalnız davul duyuluyordu. O da güzeldi.", "m2"]),
      S("kayip", "iki", "{o} kayboldu. Bir dakika önce yanındaydı. Telefon çekmiyor.",
        ["Olduğun yerde el salla", null, "On dakika salladın. {o} da on metre ötede on dakika sallamış. Buluşunca ikiniz de kızdınız, sonra güldünüz.", "m4 u4"],
        ["Kararlaştırdığınız yere git", null, "Yer kararlaştırmamıştınız. Yine de ikiniz de aynı yere gittiniz: köfteci.", "m5 u5"]),
      S("bis", "", "Bitti dediler, gitmediler. Kalabalık \"bir daha!\" diyor. Sabah erken kalkacaksın.",
        ["\"Bir daha!\"", null, "Bir daha çaldılar. Bir daha. Eve ayakların kendisi gitti.", "m7 e-10 a2"],
        ["Kalabalık dağılmadan çık", null, "Son şarkıyı yolda, uzaktan dinledin. Uzaktan her şarkı eski şarkıdır.", "m4 e-2"]),
    ],
  },
};
/** At the door, afterwards. `{ad}` is what was on; the words depend on what one thinks of it and what they do. */
export const CIKIS = {
  sor: ["\"Ee?\" dedi {o}. Kapının önünde herkes sigarasını, paltosunu, fikrini arıyor.", "Sokağa çıktınız; ışık fazla geldi. {o} bekliyor: ilk sözü kim söyleyecek?", "{o} üç adım sustu. Dördüncüde \"şimdi…\" dedi ve sana baktı."],
  tek: ["Sokağa çıktın. {ad} hâlâ gözünün önünde; sokak ona göre biraz dekor gibi.", "Kapının önünde durdun. Herkes çift çift konuşuyor. Senin de fikrin var; içinden söyledin, haklı buldun."],
  ayni: ["\"Ben de!\" dedi {o}. Köşeye kadar aynı şeyi iki ayrı cümleyle söylediniz.", "Aynı yerde güldüğünüz ortaya çıktı. Yol uzasın diye yavaşladınız."],
  ayri: ["\"Ciddi misin?\" dedi {o}. Ciddiydin. Eve kadar tartıştınız; ikiniz de çok eğlendi.", "\"Aynı şeyi mi izledik?\" dedi {o}. Aynı şeydi. İkinizin gözü ayrı."],
  kavga: ["Tartışma uzadı. {o} \"sen zaten…\" dedi, cümleyi bitirmedi. Bitmeyen cümle uzun sürer."],
  kivir: ["\"İlginçti\" dedin. {o} \"yani beğenmedin\" dedi. İki kelimede yakalandın.", "\"Sen ne dedin önce?\" dedin. Söyledi. \"Aynen\" dedin. Bir şey anlamış gibi baktı."],
  kivirdin: ["\"Işığı iyi kullanmış\" dedin. {o} on dakika ışıktan bahsetti. Işığı ikiniz de görmemiştiniz.", "\"Sen anlat, ben ona göre söyleyeyim\" dedin. Anlattı. Çok güzel anlattı. \"Aynen öyle\" dedin; bu sefer sahiden öyleydi."],
};
/** Talked of later, in the street: whoever has seen it too. */
export const GORDUN = {
  sor: ["\"{ad} diye bir şey izledim,\" dedin."],
  gormus: ["\"Ben de gördüm!\" dedi {n}. {soz} Kaldırımda ikinci kez izlediniz.", "{n} yüzünü buruşturdu, sonra güldü: \"{soz}\" Durdunuz, beş dakika sürdü."],
  yok: ["{n} görmemiş. Sonunu söylememek için kendini tuttun; bunu gördü, teşekkür etti.", "\"Sonunu söyleme,\" dedi {n}. \"Ben de sonumu bilmiyorum, güzel gidiyoruz.\""],
};

/** A table for two, at the Rıhtım: three moments, one after another. `{o}` across the table. */
export const SOFRA: Sahne[][] = [
  [
    S("menu", "", "Menüde fiyat yok. Garson \"sorarsanız söyleriz\" dedi, sormanızı istemez gibi.",
      ["Sor", null, "Sordun. Garson rahatladı, {o} da. Meğer herkes sorulsun istiyormuş.", "m2 u2 p-46"],
      ["\"Sen seç\" de", null, "Garson seçti. Üç tabak geldi, biri ateşliydi.", "m3 u3 p-74"],
      ["Günün çorbası, iki kaşık", null, "Tek kâse, iki kaşık. Garson bir daha gelmedi; kaşıklar ara ara çarpıştı.", "m3 u4 p-22"]),
    S("masa", "", "Rezervasyonun yok ya da var ama deftere başka adla yazılmış. \"Kayınço\" diye bir masa duruyor.",
      ["\"Kayınço benim\"", ["maske", 4], "Oturdunuz. Gece boyunca garson sana \"kayınço\" dedi. {o} da.", "m5 u4 p-48", "Asıl kayınço geldi. Sandalye çekti, beraber yediniz.", "m3 u1 p-58 a2"],
      ["\"Bekleriz\"", null, "Yirmi dakika barda beklediniz. En güzel yirmi dakikaydı.", "m3 u4 p-52"]),
  ],
  [
    S("konu", "", "Tabaklar geldi, laf bitti. {o} peçeteyi katlıyor: önce kare, sonra gemi.",
      ["\"Küçükken ne olacaktın?\"", null, "Anlattı. Peçeteden gemiyi sana verdi. Ceketinin cebinde hâlâ duruyor.", "m4 u7"],
      ["Kendi en rezil hikâyeni anlat", ["karizma", 4], "Anlattın. Yan masa da dinledi. {o} gözünü sildi: \"Bir daha anlat, balığın olduğu yeri.\"", "m6 u7", "Anlattın. Rezil olan yeri atladın, {o} fark etti: \"Bir şey eksik.\"", "m1 u2"],
      ["İşten konuş", null, "Konuştun. Balık soğudu. Balık bile.", "m-1 u-2"]),
    S("kilcik", "", "{o} bir an durdu, yutkundu. Balığın kılçığı. Yüzü değişti.",
      ["Ekmek içi uzat, sakin ol", null, "Geçti. Yan masadaki teyze \"ne güzel bakıyorsun ona\" dedi. İkiniz de duymamış gibi yaptınız.", "m2 u6 y2"],
      ["Garsonu çağır", null, "Üç garson, bir ekmek, bir dua. Geçti. Hesapta ekmek yoktu.", "m1 u3"]),
    S("eski", "", "Kapıdan {o}'nun eski bir tanıdığı girdi. \"Tanıdık\" derken bir an durdu.",
      ["Kalk, elini sık, yer göster", null, "Oturmadı. \"İyi seçmişsin\" dedi {o}'ya, sana bakarak. Kimin kimi seçtiği konuşulmadı.", "m3 u5 i1"],
      ["Balığına bak", null, "Balık sana baktı. {o} güldü: \"Kıskanınca balığa mı bakıyorsun?\"", "m2 u2"]),
    S("saz", "", "Köşede iki kişilik fasıl: ud ve uykusu. Udi masanıza eğildi: \"Bir istek?\"",
      ["{o}'ya sor", null, "Adını söyledi. İlk notada gözü doldu. Sormadın; söyledi sonra.", "m5 u6 p-10"],
      ["\"Sen ne istersen\"", null, "Udi bunu otuz yıldır bekliyormuş. Yarım saat çaldı. Balık yine soğudu, kimse duymadı.", "m6 u3 p-10"],
      ["Başını salla, teşekkür et", null, "Udi anladı, yan masaya geçti. Müzik yine de size kadar geldi.", "m2 u1"]),
  ],
  [
    S("hesap", "", "Hesap kutusu masanın tam ortasında. İkiniz de ona bakıyorsunuz, kutu size.",
      ["Kutuyu kap", null, "Kaptın. {o} \"gelecek sefer benden\" dedi. Gelecek sefer dedi.", "m2 u4 p-30"],
      ["\"Yarı yarıya\"", null, "İkiye bölündü, bahşiş bölünemedi; garson ikinizi de sevdi.", "m2 u2 p-15"],
      ["Tuvalete git", null, "Döndüğünde hesap ödenmiş. {o} bir şey demedi. Demediğini uzun uzun demedi.", "m-1 u-6 y-2"]),
    S("yol", "", "Dışarı çıktınız. Deniz karanlık, lamba bir yanıyor bir yanmıyor. Kimse \"iyi geceler\" demek istemiyor.",
      ["\"İskeleye kadar yürüyelim mi?\"", null, "Yürüdünüz. İskele bitti, geri yürüdünüz. İskele bir daha bitti.", "m6 u7 e-4"],
      ["Kapıya kadar götür", null, "Kapıda anahtarını üç dakika aradı. Elindeydi.", "m4 u5"],
      ["\"İyi geceler\"", null, "Söyledin. İkiniz de döndünüz, ikiniz de geri baktınız; aynı anda değil.", "m1 u1"]),
  ],
];

/** Books of the public library: id, title, who wrote it, in how many sittings, what it leaves behind once, and what is said of it. */
export type Kitap = [id: string, ad: string, yazan: string, oturum: number, etki: string, soz: string];
export const RAF: Kitap[] = [
  ["martilar", "Martılar Ne Biliyor?", "N. Kıyıcı", 3, "zihin:14 balik", "Martılar her şeyi biliyormuş. Söylemiyorlarmış."],
  ["nezaket", "Kapı Nasıl Tutulur", "Belkıs Zarif", 2, "karizma:16", "Kapıyı üç saniyeden uzun tutarsan karşıdaki koşar. Bu, şiddettir."],
  ["musluk", "Damlayan Musluk ve Diğer Aile Trajedileri", "Usta Cevat", 3, "tamir:26", "Son bölüm: \"Su yolunu bulur. Siz de.\""],
  ["corba", "Kırk Çorba, Bir Kepçe", "Zehra Kazan", 3, "yemek:20", "Otuz sekizinci çorbada kepçe kırılıyor. Beklemiyordun."],
  ["deniz", "Denizi Doldurma Kılavuzu", "bir belediye", 4, "zihin:18 kent", "Kapağında deniz var. İçinde yok."],
  ["sabir", "Yedi Günde Sabır", "Dr. Aceleci", 1, "irade:12", "Beşinci güne geçtin, dayanamadın."],
  ["borc", "Borcun Kısa Tarihi", "F. Mizan", 4, "zihin:16 para", "Kısa değilmiş. Tarih de borç da."],
  ["siir", "Balkondan Düşen Dizeler", "Saadet Ilık", 2, "karizma:14 moral", "Kırk şiir. Otuz dokuzu balkon, biri düşmek üzerine."],
  ["hukuk", "Komşu Hakkı, Kapı Hakkı, Baca Hakkı", "Av. Rasih Tebliğ", 4, "zihin:16 hukuk", "Bacada kimin hakkı varsa artık biliyorsun."],
  ["beden", "Ayakta Durma Sanatı", "Pehlivan bir anonim", 2, "beden:14", "Resimli. Adam elli sayfa ayakta duruyor. Son sayfada oturuyor, içini çekiyor."],
  ["yildizlar", "Damdan Gökyüzü", "Müneccim Sıtkı", 3, "zihin:14 moral", "Balkondan altı yıldız sayılıyormuş; biri uçak."],
  ["gece", "Gece Bekçisinin Not Defteri", "adı silinmiş", 3, "sokak:16", "\"Köşede duran her zaman kötü değildir. Bazen kapıyı bekliyordur.\""],
  ["satranc", "Kaybetmenin 101 Yolu: Satranç", "K. Mat", 3, "zihin:18", "Yüz birincisi: taşları dizmemek."],
  ["bitki", "Saksıdakinin Hatırı", "Şerbetçi Nadide", 2, "bahce:24", "\"Çok sulayan sevdiğinden sular. Sevgiyi azaltın.\""],
  ["resim", "Boş Kâğıt Korkusu", "R. Çizgi", 2, "resim:24", "İlk yirmi sayfa boş. Alıştırma onlarmış."],
  ["turku", "Üç Nota Yeter", "Âşık bir amca", 2, "muzik:24", "Dördüncü notayı istersen ikinci cildi varmış."],
  ["maske", "Yüz Okuma, Yüz Kapama", "Ferda Perde", 3, "maske:16", "Yazarın fotoğrafı yok."],
  ["macera", "Bavulsuz Dünya Turu", "S. Kaçak", 3, "moral karizma:8", "İlk bölümde bavulu çaldırıyor. Kitap ondan sonra açılıyor."],
  ["polisiye", "Katil Kütüphaneci", "Agah Kristal", 3, "zihin:10 maske:6 moral", "Kütüphaneci bu kitabı verirken sana biraz uzun baktı."],
  ["aile", "Annem Haklıymış, 1. Cilt", "Herkes", 2, "moral vicdan", "On dokuz cilt."],
  ["mahalle", "Daramcık: Bir Semtin Yanlış Tarihi", "Emekli bir öğretmen", 4, "zihin:12 kent", "Önsöz: \"Hepsi yanlış ama hepsini ben duydum.\""],
  ["uyku", "Uyuyamayanlar İçin", "T. Esneme", 1, "uyku", "On ikinci sayfada uyudun. On üçüncüyü gören yokmuş."],
  ["ask", "Mektup Yazma Kılavuzu", "Gönül Posta", 2, "karizma:14 ask", "\"Üç nokta koymayın. Üç nokta, söyleyememektir…\""],
  ["para", "Ay Sonu", "bir memur", 2, "irade:10 para", "Roman sanıyordun. Bütçeymiş. Yine de ağladın."],
];
/** Pencil in the margins, always the same hand, one in each of six books; then a table by the window. `{kim}`: whose hand it was. */
export const KENAR = {
  notlar: [
    "Kenarda, kurşun kalemle: \"Bu sayfayı üç kere okudum. Sen kaçıncıdasın?\"",
    "Aynı el yazısı. \"Yazar burada yalan söylüyor. Ben orada oturdum.\"",
    "Bu kez bir ok, bir kitap adı ve tek kelime: \"Sıradaki.\"",
    "\"Buraya kadar geldiysen inatçısın. İyi. Çay sever misin?\"",
    "Sayfanın arasında kurutulmuş bir yaprak. Altında: \"Perşembeleri pencere kenarındayım. Söylemedim say.\"",
    "Son not: \"Bu perşembe. Kitabı da getir, geciktirmişsin.\"",
  ],
  bul: "Pencere kenarındaki masada {kim} oturuyor. Önünde bir kurşun kalem, ucu yeni açılmış. Kitabı masaya koydun. Kitaba baktı, sana baktı.",
  ways: [
    ["\"Üçüncüdeyim\"", null, "Güldü. \"Ben dördüncüde vazgeçmiştim,\" dedi. Çay söylediniz; kütüphanede çay yasak, kütüphaneci de içti.", "m9 a4 l14 b3"],
    ["Karşısına otur, oku", null, "Oturdun. İki saat konuşmadınız. Kalkarken \"haftaya?\" dedi. Bu da konuşmaktı.", "m7 y3 l12 b4"],
    ["\"Kitapları çizmek yasak\"", null, "\"Biliyorum,\" dedi. \"Otuz yıldır siliyorlar, otuz yıldır yazıyorum. İlk sen cevap verdin.\"", "m5 l8 b2"],
  ] as Way[],
  /** Whose hand it can be: people who read, or who would never say so. */
  eller: ["nuri", "cansu", "aylin", "okan", "hikmet", "feride", "ismet", "deniz"],
};

/** What can be put into somebody's hand: name, price, where it is from, what it is for, and what one says of it oneself. */
export type Zevk = "ev" | "mutfak" | "kitap" | "ses" | "giyim" | "oyun" | "deniz" | "sus";
export const ZEVK: Record<Zevk, [string, string]> = {
  ev: ["evine düşkün", "Evin köşelerini anlatırken sesi değişiyor."], mutfak: ["sofrasını sever", "Tarif sorunca yüzü açılıyor."], kitap: ["okur", "Cebinde hep bir şey var; ucu kıvrık."], ses: ["müziksiz duramaz", "Konuşurken masaya vuruyor: üç, dört."],
  giyim: ["üstüne başına bakar", "Düğmen açıksa önce onu söylüyor."], oyun: ["oyunbaz", "Yenilince \"bir el daha\" diyor. Yenince de."], deniz: ["denizci", "Rüzgârı sormadan söylüyor."], sus: ["ince şeyleri sever", "Küçük bir şeyi eline alıp uzun uzun bakıyor."],
};
export const ARMAGAN: [string, string, number, string, Zevk[], string][] = [
  ["battaniye", "Yün battaniye", 48, "Tepe Mobilya", ["ev"], "Ağır. Üstüne örtünce insan karar veremiyor."],
  ["lamba", "Eğik duran masa lambası", 36, "Tepe Mobilya", ["ev", "kitap"], "Eğik satılıyor. Düzeltince yanmıyor."],
  ["cezve", "Bakır cezve", 32, "Değirmen Nalburiye", ["mutfak", "sus"], "Tek kişilik. İki kişi içiyor."],
  ["baharat", "On iki baharat, on iki kavanoz", 27, "Çarşı Bakkalı", ["mutfak"], "On birinin adı yazılı. On ikincisi sürpriz."],
  ["defter", "Çizgisiz defter", 14, "Sahaf Pasajı", ["kitap", "sus"], "İlk sayfası zor. Onu sen yırt."],
  ["roman", "İmzalı bir roman", 24, "Sahaf Pasajı", ["kitap"], "İmza yazarın değil. Kimin, bilinmiyor."],
  ["plak", "Cızırtılı plak", 26, "Sahaf Pasajı", ["ses"], "Cızırtı ikinci yüzde daha güzel."],
  ["mizika", "Ağız mızıkası", 19, "Sahaf Pasajı", ["ses", "oyun"], "Üç türkü çalıyor, üçü de aynı."],
  ["atki", "El örgüsü atkı", 30, "Değirmen Giyim", ["giyim"], "Bir ucu uzun. Örenin aklı başka yerdeymiş."],
  ["dugme", "Kol düğmesi, bir çift", 42, "Terzi Arif", ["giyim", "sus"], "Gömleği olmayanı gömlek aldırır."],
  ["satranc", "Bir atı eksik satranç", 34, "Sahaf Pasajı", ["oyun"], "Atın yerine bir vida var. Herkes vidayı istiyor."],
  ["yapboz", "Bin parça yapboz: deniz", 22, "Sahaf Pasajı", ["oyun", "deniz"], "Dokuz yüz parçası mavi."],
  ["olta", "Oymalı olta kutusu", 38, "Kaptan'ın Balıkçısı", ["deniz"], "İçi boş. Balıkçıya boş kutu verilmez; bir iğne koydular."],
  ["pusula", "Eski pusula", 45, "Sahaf Pasajı", ["deniz", "sus"], "Kuzeyi gösteriyor. Ne yapacağını göstermiyor."],
  ["kutu", "Müzikli kutu", 40, "Sahaf Pasajı", ["sus", "ses"], "Kapağı açılınca bir vals, kapanınca bir iç çekiş."],
  ["cerceve", "Boş çerçeve", 18, "Tepe Mobilya", ["ev", "sus"], "Boş vermek anlamlı. Doldurmak onun işi."],
  ["onluk", "Üstünde balık olan önlük", 21, "Salı pazarı", ["mutfak", "giyim"], "Balık gülüyor. Neden, bilmiyoruz."],
  ["ucurtma", "Uçurtma", 16, "Salı pazarı", ["oyun"], "Rüzgâr bedava. İp bitiyor."],
];
/** Said when it is given: loved it, fine, no idea what to do with it; and by the day it is given on. */
export const VERINCE = {
  bayildi: ["{n} paketi açtı, bir şey demedi, bir daha kapattı, bir daha açtı. \"{ne}…\" dedi. Sesi biraz gitti.", "\"Bunu kimseye söylememiştim,\" dedi {n}. Söylememişti; sen bakmıştın.", "{n} {neyi} göğsüne bastırdı. \"Sen beni dinlemişsin,\" dedi. Bu, hediyeden büyüktü."],
  iyi: ["{n} \"ne zahmet ettin\" dedi, üç kere. Üçüncüsü sahiciydi.", "{n} {neyi} evirdi çevirdi, gülümsedi. \"Yerini buldum bile,\" dedi."],
  anlamadi: ["{n} {neye} baktı. \"Çok… {ne}\" dedi. Doğru.", "{n} teşekkür etti. {ne} ile ne yapacağını bir hafta düşünecek."],
  ikinci: ["{n} güldü: \"Bundan bir tane daha oldu. Artık koleksiyon.\""],
  gun: { dogum: "Doğum günüydü; bilerek geldiğini anladı.", bayram: "Bayram sabahı eli boş gelmedin.", yok: "" },
  /** The paper it is wrapped in. */
  not: ["\"Bir sebebi yok\" yazdın karta.", "Karta bir şey yazamadın; boş verdin. Boşluğu okudu.", "Karta adını yazdın, altına da onun adını. İkisi yan yana iyi durdu."],
};
/** The library's own words. */
export const KUTUPHANE = {
  ad: "Daramcık Halk Kütüphanesi", alt: "Muhtarlığın üst katı. Pazartesi hariç her gün 09.00–19.00. Kütüphaneci Mürüvvet Hanım; parmağı dudağında doğmuş.",
  kart: "Kartı kendi yazdı, mürekkebi kurusun diye üfledi. \"On beş gün,\" dedi. \"On altı değil.\"",
  aldin: ["Mürüvvet Hanım damgayı bastı. Damga sesi, bu binadaki tek gürültü.", "\"Köşesini kıvırma,\" dedi. Kıvrıktı zaten. İkiniz de biliyordunuz."],
  verdin: ["Kitabı salladı; arasından eski bir otobüs bileti düştü. Senin değildi. Şimdi senin.", "Tarihe baktı, sana baktı, başını salladı. Mürüvvet Hanım'dan bu, alkıştır."],
  gec: ["{gun} gün gecikme: {tl}. \"Para önemli değil,\" dedi Mürüvvet Hanım. \"Bekleyen vardı.\""],
  sus: ["Üç saat oturdun. Dışarısı dışarıda kaldı.", "Pencere kenarı boştu. Sayfalar, bir radyatör tıkırtısı, uzakta bir vapur. Çalıştın mı, dinlendin mi, ayıramadın."],
};
export const SALON_YERI = { sinema: ["Meydan Köşkü", "köşkün bahçesi, yazlık sinema"], tiyatro: "Meydan Köşkü, büyük salon", gulme: "Karabatak Çay Ocağı, arka salon", konser: "İskele Meydanı", sofra: "Rıhtım Lokantası" };
export const DAVET = {
  gel: ["\"Olur,\" dedi {n}. \"Ben de ne zamandır…\" Cümleyi bitirmedi, gülümsedi.", "\"Bilet sende mi? O zaman mısır bende,\" dedi {n}.", "\"Ne giysem?\" dedi {n}. Bu, evet demekti."],
  yok: ["\"O akşam olmaz,\" dedi {n}. \"Başka bir akşam sor. Sor ama.\"", "{n} düşündü. \"Bu ara çok yorgunum,\" dedi. Sahiden yorgundu."],
  uzak: ["\"Biz… o kadar tanışıyor muyuz?\" dedi {n}. Haklıydı; önce bir çay."],
  tur: ["\"Ben {tur} izleyince uyuyorum,\" dedi {n}. \"Ama seninle uyunur.\"", "\"{Tur} mu? İşte bu,\" dedi {n}, saatine baktı: daha iki gün vardı."],
};
