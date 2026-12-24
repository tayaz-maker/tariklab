// Who comes to rent a place, and what they ring about once they live there. What each answer leaves behind is written small, as
// at work (world/moments.ts): t lira in the owner's purse, g how content the tenant is, c the state the place is in (out of a
// hundred), b the neighbours on the stairs, k the rent in hundredths, i the name one has in the street, m spirits, e energy.
import type { Attr } from "../core/types.ts";
import type { Moment, Way } from "./moments.ts";

export type TenantKind = {
  id: string;
  name: string;
  age: number;
  job: string;
  look: number;
  /** How surely the rent comes, and how the place is looked after: 0 to 1. */
  pay: number;
  care: number;
  /** What they offer, beside the going rent. */
  bid: number;
  /** For which places: flats by their size, or a shop and an office. */
  fits: number[];
  /** At the viewing, and what Nevzat has heard. */
  say: string;
  clue: string;
};
const who = (id: string, name: string, age: number, job: string, look: number, pay: number, care: number, bid: number, fits: number[], say: string, clue: string): TenantKind => ({ id, name, age, job, look, pay, care, bid, fits, say, clue });
export const TENANTS: TenantKind[] = [
  who("serkan", "Serkan", 29, "gemi mühendisi", 4, 0.98, 0.72, 1, [0, 1, 2], "Ayın üç haftası denizdeyim. Kalan haftada da uyuyorum.", "Bordrosu var, yatağı yok."),
  who("gulten", "Gülten Hanım", 63, "emekli öğretmen", 10, 1, 0.95, 0.92, [0, 1, 2], "Sessizlik arıyorum. Bulamazsam kendim yaparım.", "Otuz yıl aynı evde oturmuş. Ev sahibi ölünce çıkmış."),
  who("volkan", "Volkan", 26, "davulcu", 7, 0.62, 0.5, 1, [0, 1], "Davul elektronik. Yani çoğu.", "Önceki mahalle onu özlüyormuş. Uzaktan."),
  who("aysun", "Aysun ile Kerem", 27, "yeni evli, ikisi de çalışıyor", 2, 0.92, 0.86, 1, [1, 2, 3], "Perdeyi ölçebilir miyiz? Daha tutmadık, biliyoruz. Ölçebilir miyiz?", "Çeyiz arabada bekliyor."),
  who("cihangir", "Cihangir Bey", 46, "\"iş insanı\"", 12, 0.38, 0.6, 1.16, [2, 3, 4], "Altı ayı peşin veririm. Yarın.", "Kartviziti kalın. Çok kalın."),
  who("nermin", "Nermin", 34, "gece hemşiresi", 5, 0.96, 0.82, 1, [0, 1, 2], "Gündüz uyuyorum. Matkabı olan komşu var mı, önce onu bir tanıyayım.", "Eski ev sahibi telefonda övdü, bir de iğnesini sordu."),
  who("berkay", "Berkay ve arkadaşları", 20, "öğrenci", 8, 0.76, 0.32, 1.1, [1, 2, 3], "İki kişiyiz.", "Merdivende dört kişi bekliyordu."),
  who("haydar", "Haydar Usta", 51, "boya badana", 3, 0.8, 1, 0.96, [0, 1, 2], "Duvarı ben boyarım. Kirayı sen konuş.", "Eli değen yer parlıyor. Cebi her ay değil."),
  who("mualla", "Mualla Hanım", 48, "evde dikiş", 9, 0.9, 0.9, 0.97, [1, 2, 3], "Makine gece çalışmaz. Akşam biraz.", "Kapı komşusunun paçası on yıldır bedava."),
  who("mertcan", "Mertcan", 24, "\"içerik üretiyor\"", 6, 0.56, 0.5, 1.13, [1, 2, 3, 4], "Işık nasıl? Akşam altıda ışık nasıl?", "Ne üretiyor sordum. \"Mutluluk\" dedi."),
  who("rifat", "Rıfat Bey ve ailesi", 41, "memur, üç çocuk", 1, 0.99, 0.46, 1, [2, 3, 4], "Çocuklar uslu. Bu hafta.", "Maaş ayın on beşinde. Üçü de zıplıyor."),
  who("rana", "Rana", 28, "stajyer avukat", 11, 0.88, 0.82, 0.98, [0, 1, 2], "Sözleşmenizi okudum. Yedinci madde kanuna aykırı, altını çizdim.", "Çizdiği yer haklıymış, avukata sordum."),
  who("ihsan", "İhsan Kaptan", 67, "emekli kaptan", 13, 0.93, 0.74, 0.95, [0, 1, 2, 4], "Pencere denize bakmıyor. Olsun, ben bakarım.", "Emekli maaşı düzenli. Hikâyeleri uzun."),
  who("handan", "Handan", 38, "kuaför", 14, 0.82, 0.58, 1.02, [1, 2], "Bir kedim var.", "Bir dedi. Taşıma kutusu üç tane."),
  who("orkun", "Orkun", 31, "evden yazılımcı", 15, 0.95, 0.62, 1.06, [1, 2, 3, 4], "İnternet kaç mega? Önce onu, sonra mutfağı göreyim.", "Üç aydır dışarı çıkmamış. Kira için ideal."),
  who("selami", "Selami Bey", 55, "\"danışman\"", 16, 0.44, 0.9, 1.05, [1, 2, 3], "Eski kiracıyla derdiniz neydi? Benim derdim hep ev sahibiyle oldu.", "Dört yılda beş ev. Beşinde de ev sahibi suçluymuş."),
  who("dilek", "Çiçekçi Dilek", 36, "çiçekçi", 17, 0.9, 0.84, 1, [9], "Dükkân gölge. Güzel. Çiçek güneşi sever ama müşteri sevmez.", "Öbür dükkânı yıkım kararıyla kapandı, hesabı temiz."),
  who("sezgin", "Telefoncu Sezgin", 30, "telefon kılıfı", 18, 0.7, 0.55, 1.12, [9], "Vitrine ışık koyacağım. Işık dediğim, uçaktan görünür.", "Bir yılda üç tabela değiştirmiş. Üçü de aynı dükkân."),
  who("sukru", "Mali Müşavir Şükrü", 58, "mali müşavir", 19, 0.99, 0.9, 0.95, [8], "Sessiz, serin, tabelasız. Müşterim de öyle ister.", "Kirayı ayın birinden önce yatırıyor. Neden, bilmiyorum."),
  who("berna", "Diş Teknisyeni Berna", 33, "diş teknisyeni", 20, 0.92, 0.78, 1.03, [8, 9], "Gürültü biraz olur. Diş gıcırtısı gibi düşünün.", "Elli kişinin gülüşü onun elinden."),
];

export type Lease = Moment & { only?: "daire" | "is"; months?: number[]; /** What must be so between owner and tenant. */ if?: "memnun" | "kirgin" | "gec" | "kedili" };
const M = (id: string, text: string, more: Partial<Lease>, ...ways: Way[]): Lease => ({ id, text, ways, ...more });
const roll = (a: Attr, d: number): [Attr, number] => [a, d];
/** What a tenant rings about. {n} is the tenant, {k} a neighbour on the same stairs. */
export const LEASE: Lease[] = [
  M("gurultu", "{k} merdivende yakaladı. \"{n} dün gece ne taşıdı bilmiyorum, ama üç kere geri taşıdı.\"", { only: "daire" },
    ["Kiracıyla konuş", roll("karizma", 4), "\"Haklılar\" dedi. Ertesi gün halı serilmiş; halı konuşmadan da eski.", "g-1 b5", "\"Yaşıyoruz burada\" dedi. O akşam biraz daha yaşadılar.", "g-7 b-3"],
    ["Kalın bir halı al, kapısına bırak", null, "Halı alt kata da iyi geldi, üst kata da. Fişi sende kaldı.", "t-150 g5 b4"],
    ["\"Apartman hayatı\"", null, "Başını salladı. O baş sallayış toplantı tutanağına geçti.", "b-6"]),
  M("kedi", "{n} arıyor: \"Bir kedi buldum. Sokakta kalmasın.\" Yolladığı fotoğrafta üç kedi var.", { only: "daire" },
    ["\"Kalsın\"", null, "Kaldı. Üçü de.", "g8 c-3 m2"],
    ["\"Kalsın, depozito biraz artsın\"", roll("karizma", 5), "\"Kedi başına mı?\" diye sordu, sonra sorduğuna pişman oldu.", "t180 g-1 c-2", "\"Kedinin depozitosu olmaz\" dedi. Arkadan bir miyav onayladı.", "g-5 c-3"],
    ["\"Olmaz\"", null, "Kediler gitti. Pencerede üç küçük yuvarlak iz kaldı.", "g-9"]),
  M("yesil", "{n} salonu yeşile boyamak istiyor. Boyayı almış; kapağı da açmış.", { only: "daire" },
    ["\"Boya benden\"", null, "Güzel oldu. Ormana açılan bir salonun var, orman biraz boya kokuyor.", "t-110 g7 c5"],
    ["\"Boya, ama çıkarken beyaz görürüm\"", null, "\"Tabii\" dedi. Bu kelimeyi ikiniz de tanıyorsunuz.", "g3 c1"],
    ["\"Beyaz kalsın\"", null, "Kapağı kapattı. Kapak tam oturmadı.", "g-5"]),
  M("evlilik", "\"Kızma, bir şey diyeceğim: evleniyorum. Eşim de gelecek. Bir de eşimin piyanosu.\"", { only: "daire" },
    ["\"Hayırlı olsun, gelsinler\"", null, "Düğüne çağırdılar. Piyano üçüncü katta kaldı, dördüncüde sesi.", "g10 c-2 b-2 m3"],
    ["\"Bir kişi arttı, kira da artsın\"", roll("maske", 5), "\"İki maaş olduk zaten\" dedi. Kendi söyledi, sen sadece başını salladın.", "k6 g-2", "\"Tebrik beklerdik\" dedi. Tebrik etmediğini o anda fark ettin.", "g-8"],
    ["\"Eşin olur, piyano olmaz\"", null, "Piyano satıldı. Eşi seninle merdivende hiç konuşmuyor.", "g-4 b1"]),
  M("oda", "Kapıyı tanımadığın biri açtı. \"Ben arka odanın kiracısıyım\" dedi. \"Siz kimsiniz?\"", { only: "daire" },
    ["İkisini de oturt, yeniden konuş", roll("zihin", 5), "Yeni sözleşme, iki imza, bir kira daha. Çayı arka oda demledi.", "k9 g1 c-2", "Hesap karıştı. Çıktığında kimin kime kira verdiğini bilmiyordun.", "g-4 c-3"],
    ["Sözleşmenin o maddesini göster", null, "Arka oda pazar sabahı boşaldı. Anahtarı paspasın altına koymuş, paspas da yeni.", "g-8 c1"],
    ["Görmemiş ol", null, "Üç kişi oldular. Dördüncü merdivende telefonla konuşuyordu.", "c-5 m-2"]),
  M("altkat", "{k} kapında, saçı ıslak. \"Tavanım ağlıyor\" dedi. Kendi de ağlamaya yakın.", { only: "daire" },
    ["Zararı öde, ustayı yolla", null, "Tavan kurudu, komşu da. Boyası seninkinden güzel oldu.", "t-460 b7 c3"],
    ["\"Kiracım öder\"", roll("karizma", 6), "Ödedi. Bir daha ararken önce derin nefes aldı.", "g-6 b4 c1", "\"Boru benim değil\" dedi. Haklıydı, boru senin.", "t-460 g-9 b-2"],
    ["Vanayı kapat, yarına bırak", null, "Ertesi gün alt kat değil, onun da altı aradı.", "t-520 b-9 c-7 m-3"]),
  M("asure", "Kapında bir tabak aşure. Altında not: \"Kombi için sağ olun. Tabak annemin.\" İmza: {n}.", { if: "memnun" },
    ["Tabağı dolu geri gönder", null, "Tabak bir aydır iki ev arasında gidiyor. Kimse boş göndermeye cesaret edemiyor.", "t-18 g6 m5"],
    ["Tabağı yıka, teşekkür et", null, "Nar taneleri iki gün aklından çıkmadı.", "g3 m4"]),
  M("aidat", "Yönetici kâğıdı asmış: asansör yenilenecek, daire başı ₺340. {n} \"O sizin kâğıt\" diyor. Kâğıtta da öyle yazıyor.", { only: "daire" },
    ["Öde", null, "Asansör geldi. Üçüncü katta hâlâ duruyor, ama artık yeni.", "t-340 c3 g3 b2"],
    ["Toplantıya git, itiraz et", roll("karizma", 5), "Üç firma çağrıldı, fiyat düştü. Yönetici seni yönetici yapmak istedi.", "t-210 b4 i2", "İki saat konuştun. Fiyat aynı, çay bitti.", "t-340 b-3 m-2"]),
  M("yarim", "Sesi ilk defa kısa: \"İşten çıkardılar. İki ay yarım ödesem?\"", {},
    ["\"Olur\"", null, "Uzun bir sessizlik, sonra bir \"Allah razı olsun\". İkisi de ağırdı.", "g16 i2 m3"],
    ["\"Bu ayı bekleyebilirim\"", null, "\"O da olur\" dedi. O da oldu.", "g5"],
    ["\"Kira kiradır\"", null, "Ödedi. Bir daha hiç aramadı, musluk için bile.", "g-13 i-1"]),
  M("corap", "Banyo dolabının arkasından bir çorap çıkmış; içinde ₺280 ve bir vesikalık. {n}: \"Benden öncekinin herhalde.\"", { only: "daire" },
    ["\"Sende dursun, sahibi çıkarsa verirsin\"", null, "Sahibi çıkmadı. Çorabın teki çıktı, başka dolaptan.", "g5 i1"],
    ["Vesikalıktan sahibini bul", roll("sokak", 4), "Üç kahve, bir berber sonra buldun. Adam paraya değil, fotoğrafa sevindi.", "i4 m5", "Berber \"Buna çok kişi benzer\" dedi. En çok sana benziyordu.", "m1 e-6"],
    ["Al, cebine koy", null, "Vesikalık cüzdanında duruyor. Kasada sıra beklerken yüz yüze geliyorsunuz.", "t280 g-4 i-1 m-2"]),
  M("gunluk", "İlanda senin evin var: \"Günlük kiralık, merkezî, samimi.\" İlanı {n} vermiş, yastıkları kendi almış.", { only: "daire" },
    ["Müşteri gibi ara, yer ayırt", roll("maske", 5), "Kapıyı güler yüzle açtı. Yüzü sırayla üç renk oldu. İlan kalktı, kira arttı.", "k7 g-6 i2", "Sesinden tanıdı. \"Müsaitlik yok\" dedi, kendi evine.", "g-8 c-3"],
    ["Payını iste", roll("karizma", 5), "Yüzde konuştunuz. Mahalle çarşaf sayısından çözdü.", "t220 c-6 b-5", "\"Hangi pay?\" dedi. Tapuyu gösterdin, o yıldızları gösterdi: 4,7.", "g-6 c-5"],
    ["İlanı kaldırt", null, "Kaldırdı. Yorumlar kaldı: \"Ev sahibi uğramıyor, çok rahat.\"", "g-5 c1"]),
  M("soba", "{n}: \"İçerisi on dört derece, ben on dört katlıyım. Elektrikli soba alsam, faturayı bölüşsek?\"", { months: [12, 1, 2, 3] },
    ["\"Bölüşelim\"", null, "Bölüştünüz. Fatura gelince o ısınmıştı, sen terledin.", "t-85 g7"],
    ["Pencerelere bant çek", roll("zihin", 3), "İki rulo bant, bir öğleden sonra. Rüzgâr başka eve gitti.", "t-14 g6 c2 e-8", "Bant tuttu, pencere tutmadı.", "t-14 g-1 e-8"],
    ["\"Kış kısa\"", null, "Kış uzun sürdü. Bütün mahalle hatırlıyor.", "g-8"]),
  M("matkap", "Pazar sabahı sekiz. {k} yazmış: \"Kiracınız raf asıyor. Yedinci raf. Kaç kitabı var bu insanın?\"", { only: "daire" },
    ["\"Matkabı bana versin, öğleden sonra ben asayım\"", null, "Yedi raf, iki kitap. Öbürleri biblo.", "g5 b5 e-10 c-1"],
    ["\"Pazar bitince konuşurum\"", null, "Pazar bitti. Raflar da.", "b-4 c-1"]),
  M("tabela", "{n} vitrine bir ışık koymuş. Karşı kaldırımda oturanlar perdeyi artık gece de kapatıyor.", { only: "is" },
    ["\"Onda sönsün\" diye anlaş", roll("karizma", 4), "Onda sönüyor. Onu beş geçe cadde rahat bir nefes alıyor.", "b5 g1", "\"Işık ticarettir\" dedi, bir ampul daha taktı.", "b-5 g-2"],
    ["Karışma", null, "Perdeciler memnun. Mahalle perdecilerden değil.", "b-5 g3"]),
  M("tadilat", "{n} dükkânın ortasına bir duvar örmek istiyor. \"Çıkarken yıkarım\" diyor. Duvarın malzemesi beton.", { only: "is" },
    ["\"Alçıpan olursa olur\"", null, "Alçıpan oldu. Üstüne de saksı koydu, saksı düştü.", "g4 c-1"],
    ["\"Ör, ama bir kira fazladan depozito\"", roll("zihin", 4), "Hesabı önüne koydun, o da parayı.", "t450 g-1 c-3", "\"O paraya kendi dükkânımı örerim\" dedi.", "g-5"],
    ["\"Olmaz\"", null, "Ortaya bir perde astı. Perde betondan ağır konuşuyor.", "g-6"]),
  M("tesekkur", "{n} evi arkadaşına göstermiş, arkadaşı da ev arıyormuş. \"Senin gibi ev sahibi kaldı mı?\" diye soruyor.", { if: "memnun" },
    ["\"Kaldı, bir tane\"", null, "Lafın çarşıya senden önce vardı.", "i3 m4 g2"],
    ["\"Kirayı duyunca vazgeçer\"", roll("karizma", 4), "Güldüler. Biri gülerken hesapladı.", "k3 g1 m2", "Güldüler. İkisi de hesapladı.", "g-3"]),
];
