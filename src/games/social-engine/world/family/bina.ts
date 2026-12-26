// A building and what is over one's head in it: a drill on a Sunday, heels at midnight, a map of a province on the ceiling, a list on the glass of the
// door; and, where the flat is shared, a jar with money in it and a chart on the fridge. How it goes is in sim/family/bina.ts. {ust} whoever lives upstairs,
// {yon} whoever keeps the book of the building, {n} the flatmate, {j} what is in the jar; ways as in world/crime/nizam.ts; letters of their own:
//   g how things stand (upstairs: how tense; at home: how well)   d the floor   f the larder   j the jar   words of their own (!…).
// It comes after the first screen (core/late.ts).
import type { Tale } from "../crime/nizam.ts";

const T = (id: string, text: string, need: string, ...ways: Tale["ways"]): Tale => ({ id, text, ways, ...(need ? { need } : {}) });
/** `need`: iyi, kotu (how things stand), borclu (the one upstairs is on the list), listede (one is on it oneself), ses (it has been loud down here). */
export const KOMSU: Tale[] = [
  T("matkap", "Pazar, sabah sekiz. Üst kattan matkap. Duvara ne asıyorlarsa ağır; üç haftadır asıyorlar. Tavandan bardağına bir toz düştü.", "",
    ["Çık, kapıyı çal", ["karizma", 4], "{ust} kapıyı elinde matkapla açtı. \"Raf,\" dedi. Rafa baktın: tablo. Birlikte astınız; düz oldu.", "g-14 m4 !ust", "\"Pazar benim tek günüm,\" dedi. Senin de tek günündü. Bunu söyleyene kadar matkap başladı.", "g8 m-3 e-6"],
    ["Süpürge sapıyla tavana vur", null, "Vurdun. Matkap durdu, üç kere vurarak cevap verdi. Alfabesi yok ama anlamı var.", "g9 m3"],
    ["Yastığı başına çek", null, "Yastık titredi. Sekiz buçukta bitti; dokuzda başka birinin matkabı başladı.", "g2 e-10 m-1"]),
  T("topuk", "Gece yarısı. Üst katta biri yürüyor: mutfak, salon, mutfak. Ayakkabıyla. Evde tek kişi var, adım çok.", "",
    ["Sabah kapısına bir çift terlik as", null, "Astın, not yok. Akşam aynı yürüyüş, sessiz. Terlik bir numara büyükmüş; ucunu kâğıtla doldurmuş.", "p-12 g-12 m3 !ust"],
    ["\"Uyuyamıyor musun?\" diye sor", ["irade", 4], "\"Uyuyamıyorum,\" dedi {ust}. Çay koydu, konuştunuz. O gece iki kat birden sustu.", "g-16 m5 y3 !ust !ust", "\"Sen niye uyanıksın?\" dedi. Güzel soruydu; cevabın gelmeden kapı kapandı.", "g4"],
    ["Müziği aç", null, "Açtın. Yürüyüş ritme uydu. Üçüncü şarkıda tempoyu o tutuyordu.", "g5 m4"]),
  T("su", "Tavanda bir leke. Dün avuç içi kadardı, bugün bir il haritası. Damla, düşeceği yeri buldu: yastığın.", "",
    ["Üst kata çık, suyu kapattır", null, "Banyoda açık bir musluk, musluğun yanında uyuyakalmış {ust}. Kapattınız. Tavanı o boyattı; rengi tutmadı, emeği tuttu.", "g-4 m-2 !ust"],
    ["Tesisatçı çağır, parasını bölelim de", ["karizma", 4], "Yarısını verdi, üstüne bir de kek. Kek lekeden büyüktü.", "p-70 g-10 m3", "\"Suyun suçu yerçekimi,\" dedi, \"benim değil.\" Tamamını sen ödedin.", "p-140 g10 m-4"],
    ["Altına bir tencere koy", null, "Tencere doldu, taştı, alt kata indi. Senin de bir alt komşun varmış; o da kapıda.", "g2 i-2 m-3"]),
  T("liste", "Kapının camında {yon} imzalı bir kâğıt: \"AİDATINI ÖDEMEYENLER.\" Altında tek isim var: {ust}. Üç ay. Yanına biri kurşun kalemle \"ayıp\" yazmış; yazı onun yazısı.", "borclu",
    ["Bir ayını sen öde, söyleme", null, "Ödedin. {ust} kimin ödediğini biliyor. Merdivende bir şey demedi; bir basamak kenara çekildi.", "p-30 g-18 y5 !ust !odedi"],
    ["\"Borcunu öde komşu\"", ["irade", 4], "\"Haklısın,\" dedi, ertesi gün ödedi. Haklı olmak sana bir hafta selama mal oldu.", "g6 i2 !odedi", "\"Sen önce sesini öde,\" dedi. Hangi ses, sormadın; hepsi.", "g14 m-3"],
    ["Kâğıdı indir", null, "İndirdin. Ertesi gün daha büyüğü asıldı. Bu sefer senin adın da vardı: \"kâğıt indiren\".", "g-6 i-2 m3"]),
  T("benim", "Kapının camındaki kâğıtta bu ay senin adın var. {yon} altını iki kere çizmiş; cetvelle.", "listede",
    ["Öde", null, "Ödedin. {yon} kâğıdı indirdi, camı sildi, sana bir makbuz, bir de mandalina verdi.", "!ode m3 i1"],
    ["\"Ay başında\"", ["karizma", 5], "\"Hangi ayın?\" dedi ama gülerek. Adının yanına küçük bir yıldız kondu.", "g2 m1", "\"Geçen ay da ay başıydı,\" dedi. Asansörün anahtarını uzun uzun anahtarlığına taktı.", "i-3 g5 m-3"]),
  T("cati", "Apartman toplantısı: kapı önünde, ayakta. Çatı akıyor. Usta bir fiyat yazmış; on iki daire, bir çatı, on dört fikir. {ust}: \"Çatıya yakınım diye ben mi ödeyeceğim?\"", "",
    ["\"Herkes eşit ödesin\"", ["karizma", 4], "Eller kalktı, çatı kapandı. {ust} \"adil,\" dedi. Kelime ağzına yakıştı.", "p-180 g-8 i3", "Oylama üç kere yapıldı. Dördüncüde yağmur başladı, herkes imzaladı.", "p-180 i1"],
    ["\"En üsttekiler ödesin\"", null, "En üsttekiler sana baktı. Yağmurda hepiniz ıslandınız; en üsttekiler biraz daha.", "g16 i-1"],
    ["\"Ben karışmam\"", null, "Karışmadın. Çatı yine yapıldı; payın kapının altından makbuz olarak geldi.", "p-180 g2 m-2"]),
  T("hali", "Çamaşırların balkonda, beyaz. Üstte {ust} halı silkiyor. Şimdi çamaşırların balkonda, halı desenli.", "",
    ["Yukarı bak, bekle", ["irade", 3], "Göz göze geldiniz. Halı durdu. Akşam kapında yıkanmış, ütülenmiş bir yığın vardı; çoğu senindi.", "g-10 m4 !ust", "\"Rüzgâr!\" dedi. Rüzgâr yoktu; bayrak şahit.", "g5 m-2"],
    ["Yukarı çık, halıyı sen silk", null, "Kolların koptu. \"Şimdi aşağı in, yukarı bak,\" dedin. Anladı. Artık haber veriyor: \"HALIII!\"", "g-6 m4 e-8"]),
  T("poset", "Kapının önünde bir çöp poşeti. Senin değil. Üstünde not: \"Sen de benim kapıma bırakmıştın.\" Bırakmamıştın.", "",
    ["Poşeti ve notu üst kata götür", null, "\"Bu benim yazım değil ki,\" dedi {ust}. İkiniz poşete baktınız. Karşı daire kapısını usulca kapattı.", "g-9 m4 !ust"],
    ["Poşeti geri bırak", null, "Poşet bir hafta kapıdan kapıya gezdi. Pazar günü kendi yürüyecek hâldeydi.", "g8 m2 i-1"]),
  T("asure", "Kapı. {ust}, elinde üstü peçeteli bir kâse. \"Tabağı geri getirirken boş getirme,\" dedi, gülerek. Şaka değildi.", "iyi",
    ["Dolu geri götür", null, "Kurabiye koydun. O da içine börek koydu. Kâse üç aydır yolda; kimin olduğu unutuldu.", "m7 h-20 g-8 p-8 !ust"],
    ["Kâseyi yıka, teşekkür et", null, "Yıkadın, verdin. Bakışı \"boş ha?\" dedi. Bir dahaki aşurede payın yarım kaşık eksikti.", "m4 h-20 g2"]),
  T("pijama", "Kapıda {ust}, pijamayla, kolunda saat. \"Bu ses dünden beri var,\" dedi. Arkanda ses, önünde pijama.", "ses",
    ["Sesi kıs, özür dile", null, "Kıstın. \"Dizi bitseydi ben de gelirdim,\" dedi, gitti. Meğer gelmek istiyormuş; bir dahakine çağır.", "g-10 m-1"],
    ["\"Gel, bir şey iç\"", ["karizma", 5], "Pijamayla geldi, üçte gitti. Ses en son ondan çıktı.", "g-20 m6 !ust !ust", "\"Ben karakolu ararım,\" dedi. Aramış da.", "g12 !polis"],
    ["Kapıyı kapat", null, "Kapattın. Beş dakika sonra kapı yine çaldı; bu sefer şapkalıydı.", "g16 m-3 !polis"]),
  T("sahanlik", "Sahanlıkta karşılaştınız. Aylardır biriken her şey iki basamağın arasında: matkap, topuk, su, poşet. Önce {ust} konuştu; sesi merdiven boşluğunda üç kat oldu.", "kotu",
    ["\"Sen haklısın. Ben de haklıyım.\"", ["karizma", 5], "Boşluk sustu. Kapılar aralandı; alkış gelmedi ama kapılar açık kaldı. Çay onda içildi.", "g-45 m6 i3 !ust !ust", "\"İkimiz birden olamayız,\" dedi. Işık otomattan söndü; karanlıkta ikiniz de biraz küçüldünüz.", "g4 m-5"],
    ["Yumruğunu sık", null, "Sıktın. O da sıktı.", "g-20 !kavga"],
    ["{yon} gelsin", null, "{yon} defterle geldi, iki sütun açtı: seninkiler, onunkiler. Toplam eşit çıktı. \"Barışın,\" dedi, \"yoksa ikinize de yazarım.\"", "g-30 m1"]),
];
/** At home, where there are two of them and one jar. */
export const KAVANOZ: Tale[] = [
  T("eksik", "Kavanozda on beş lira eksik, bir not fazla: \"Ekmek, süt, bir de kendime moral.\" {n} mutfakta; morali yerinde.", "dolu",
    ["\"Moral ortak gider mi?\"", ["karizma", 3], "Tartıştınız, yazdınız: ayda bir moral, on liraya kadar. Kavanozun anayasası böyle başladı.", "g6 m4 j-15", "\"Sen geçen hafta ne aldın?\" dedi. Aldığını hatırladın, sustun.", "g-3 m-1 j-15"],
    ["Notu çerçevelet", null, "Çerçeve moralden pahalı çıktı. Ama gelen herkes onu soruyor.", "g4 m5 j-24"]),
  T("cizelge", "Buzdolabındaki çizelgede senin sıran kırmızı kalemle daire içinde. {n} kalemi cebine koyuyor; göz göze geldiniz.", "aksadi",
    ["Şimdi yap", null, "Yaptın. {n} dairenin içine gülen bir yüz çizdi. Biraz alaycı ama gülüyor.", "g6 d-14 e-7"],
    ["Kalemi al, onun sırasını da daire içine al", null, "İki daire, bir kalem. Akşama çizelge bayrağa döndü; hangi ülkenin, bulamadınız.", "g-2 m5"]),
  T("tost", "Kavanoz dolmuş: {j}. {n}: \"Ya tost makinesi ya tasarruf. Ben tosttan yanayım, haberin olsun.\"", "bol",
    ["Tost makinesi", null, "Aldınız. İlk hafta kahvaltıda tost, öğlen tost, akşam \"yemekte ne var?\" Tost.", "j-60 g8 m6 f2"],
    ["Tasarruf", null, "Kavanoz dolmaya devam etti. {n} her sabah kavanoza bakıp ekmeğini soğuk yiyor.", "g-2 m-1"]),
];
export const AIDAT = { geldi: "Aidat ödendi: {v}. Merdiven ışığı bu ay da sana yanıyor.", yok: "Aidat günüydü, cebin değildi. {yon} bir şey demedi; deftere bir şey dedi.", mesaj: "Aidat. Bir şey demiyorum. Sadece: aidat.", oda: "Aidat makbuzu" };
/** The four things a flat asks for in a week. */
export const ISLER: [string, string][] = [["bulasik", "Bulaşık"], ["cop", "Çöp"], ["banyo", "Banyo"], ["alisveris", "Alışveriş"]];
export const SIRA = ["sen", "o", "sırayla"];
export const HAFTA = {
  tam: ["Bu hafta çizelgede boş kutu yok. {n} fotoğrafını çekti; kimse inanmaz.", "Dört iş, iki kişi, sıfır tartışma. Buzdolabı bile daha sessiz."],
  sen: ["{is} senin sırandı. Sıra hâlâ orada; {is} de.", "{n} bir şey demedi. {is} için demediğini duydun."],
  o: ["{is} onun sırasıydı. \"Yapacaktım,\" dedi {n}. Fiilin çekimi doğru, zamanı yanlış.", "{is} duruyor. {n} de duruyor. İkisine de baktın."],
};
/** How things stand with whoever is over one's head, from the best to the worst. */
export const ARASI: [number, string][] = [[14, "kâse gidip geliyor"], [32, "merdivende selam var"], [52, "selam kısaldı"], [72, "süpürge sapı elinin altında"], [101, "iki kat, bir savaş"]];
export const KAHVE = ["Kahveye çağırdın. Üç fincan sonra tavanın ne kadar ince olduğunu konuştunuz; ikiniz de her şeyi duyuyormuşsunuz.", "Geldi, oturdu, tavana baktı. \"Aşağıdan böyle görünüyormuş,\" dedi.", "Fincanı kapattı, falına baktı: \"Üst kattan bir haber var.\" Haber oymuş."];
export const NOT = ["Kapısına not astın: \"Saat sekizde uyunur, sekizde matkaplanmaz.\" Altına yazdı: \"Matkaplanmaz diye bir kelime yok.\"", "Not astın. Notun üstüne not astı. Kapı artık bir forum."];
