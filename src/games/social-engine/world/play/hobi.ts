// What one's own hands are for when nobody pays for it: a saz, a box of paints, a bench with a lamp, four pots on a balcony. Five steps each, what is said
// on the way, what comes of it, six evenings with somebody who knows, and a microphone on the last Friday of the month. Nothing here is a real song, a
// real painter or a real school. It comes after the first screen (core/late.ts).
import type { Attr } from "../../core/types.ts";
import type { Way } from "../crime/nizam.ts";

export type HobiId = "muzik" | "resim" | "tamir" | "bahce" | "yazi" | "orgu" | "foto";
/** Those on the first shelf (sim/play/hobi.ts); the other three stand on the second (sim/play/zanaat.ts). */
export const RAF1: HobiId[] = ["muzik", "resim", "tamir", "bahce"];
export interface Hobi {
  id: HobiId;
  ad: string;
  /** What stands at home for it (sim/family/house.ts: FURN), and what one does there. */
  alet: string;
  is: string;
  attr: Attr;
  /** Who knows, and lives here. */
  kim: string;
  /** From the first evening to the last step. */
  basamak: [string, string, string, string, string, string];
  /** One hour of it, by step: early ones, later ones. */
  acemi: string[];
  usta: string[];
}
export const HOBILER: Record<HobiId, Hobi> = {
  muzik: { id: "muzik", ad: "Müzik", alet: "saz", is: "Saz çal", attr: "maske", kim: "ozan", basamak: ["Elinde saz var", "Tıngırdatıyorsun", "Üç türkü biliyorsun", "Elin alıştı", "Dinletiyorsun", "Üstat diyorlar"],
    acemi: ["Do'yu buldun, sonra kaybettin. Komşunun köpeği buldu, uzun uzun çaldı.", "Parmak uçların acıyor. Ozan \"acısı geçince çalarsın\" demişti; acı da bunu duymuş, geçmiyor.", "Aynı üç nota, kırk dakika. Üst kat ritim tuttu, süpürge sapıyla.", "Bir tel koptu. Kopan tel, en iyi çaldığındı."],
    usta: ["Parmakların senden önce gidiyor. Sen arkadan bakıyorsun, gururla.", "Kapının önünde ayak sesi durdu, bir türkü boyu dinledi, sonra devam etti. Alkış budur.", "Bir türkünün ortasında kendi yerini buldun; orada biraz oturdun.", "Çaldın. Kimse bir şey demedi. Susmanın da türleri var; bu iyi olanıydı."] },
  resim: { id: "resim", ad: "Resim", alet: "boya", is: "Resim yap", attr: "zihin", kim: "cansu", basamak: ["Boyaların var", "Çöp adam çiziyorsun", "Vapur vapura benziyor", "Işığı görüyorsun", "Duranlar oluyor", "İmzan tanınıyor"],
    acemi: ["Bir ağaç çizdin. Sorana \"bulut\" dedin; daha inandırıcıydı.", "Maviyi çok sürdün. Deniz taştı, gökyüzüne bir yer kalmadı.", "Bir el çizdin. Altı parmak; biri yedek.", "Kâğıt buruştu, sen buruştun. İkinizi de bir gece masaya koydunuz."],
    usta: ["Bir gölge çizdin, resim birden durdu. Durması iyi bir şey.", "Fırçayı bıraktın, geri çekildin. Dokunmamak en zor boyaymış.", "Kırmızıyı bir nokta koydun, sokak uyandı.", "Arkandan biri baktı, bir şey demeden gitti, sonra birini alıp geldi."] },
  tamir: { id: "tamir", ad: "Tamir", alet: "tezgahcik", is: "Bir şey sök, tak", attr: "zihin", kim: "hasan", basamak: ["Bir tornaviden var", "Söküyorsun", "Takıyorsun da", "Sesinden anlıyorsun", "Kapına bırakıyorlar", "Elin değen çalışıyor"],
    acemi: ["Radyoyu söktün. Radyo artık on dokuz parça. Bir de vida.", "Kabloyu soydun, parmağını da biraz.", "Lehim masaya damladı. Masa artık çalışıyor.", "\"Bu nereye gidiyordu?\" dedin yüksek sesle. Parça da bilmiyordu."],
    usta: ["Kapağı açmadan bildin: kondansatör. Açtın: kondansatör. Kimse yoktu, yine de başını salladın.", "Saat işledi. Yirmi yıldır durduğu yerden devam etti, kimseye bir şey sormadan.", "Vida artmadı. Bunu bir kenara yaz; tarih olarak.", "Elektrik süpürgesi öptü yeri. Oldu, dedin; oldu, dedi."] },
  bahce: { id: "bahce", ad: "Balkon", alet: "saksi", is: "Saksılara bak", attr: "irade", kim: "sukran", basamak: ["Dört saksı toprağın var", "Sulamayı hatırlıyorsun", "Yaşıyorlar", "Seni tanıyorlar", "Komşu fide istiyor", "Balkon orman"],
    acemi: ["Suladın. Fazla. Toprak yüzme öğrendi.", "Bir filiz çıktı. Baktın: yabani ot. Yine de sevindin.", "Saksıya konuştun, karşı balkon cevap verdi.", "Tohumun paketi güzeldi. Şimdilik en güzel yanı o."],
    usta: ["Yaprağın altına baktın, sordun, cevabını aldın. Kahverengi leke konuşkan olur.", "Budadın. İki gün küstüler, sonra iki kat verdiler.", "Serçe geldi, oturdu. Balkon onun da artık; kira konuşulmadı.", "Bir domates kızardı. Bütün apartman gördü; sen görmemiş gibi yaptın."] },
  yazi: { id: "yazi", ad: "Yazı", alet: "daktilo", is: "Bir cümle yaz", attr: "zihin", kim: "nurettin", basamak: ["Bir daktilon var", "Virgül arıyorsun", "Cümleler oturuyor", "Sesin belli", "Bir okuyanın var", "Adını kapakta gördün"],
    // what is heard once the first sentence of one stands (sim/play/zanaat.ts)
    acemi: ["İlk cümle yerinde. Artık boş sayfa değil; bu en zoruydu.", "Bir sayfa yazdın, iki sayfa sildin. Hesap tutmuyor ama oluyor.", "Şerit bitti sandın; cümle bitmiş.", "Bir cümle, dokuz karalama. Dokuzu da onu buraya kadar getirdi."],
    usta: ["Yazdın. Cümle senden önce biliyormuş, sen de ses etmedin.", "İlk cümle geldi, ceketini çıkarmadan oturdu. Gerisini o çağıracak.", "Daktilo bir kere takıldı; doğru yerde.", "Bir cümle yazdın, durdun. Durmayı öğrenmek yazmaktan uzun sürdü."] },
  orgu: { id: "orgu", ad: "Örgü", alet: "orgu", is: "Ör", attr: "irade", kim: "muzeyyen", basamak: ["Şişler elinde", "İlmek kaçırıyorsun", "Yakalıyorsun da", "Bakmadan örüyorsun", "Desen soruyorlar", "Kapıya yün bırakıyorlar"],
    acemi: ["İki sıra ördün, üç sıra söktün. Yün sabırlı.", "Bir sıra düz, bir sıra ters. Akıl dağıldı, eller kaldı; eller daha iyi biliyormuş.", "Bir ilmek kaçtı, üç sıra aşağıda yakaladın. İlmek de rahatladı, sen de.", "Yumak kanepenin altına yuvarlandı. Orada eski bir yumak varmış; tanıştılar."],
    usta: ["Parmakların kendi arasında konuştu, sen pencereye baktın.", "Televizyon konuştu, sen ördün. Dizide biri öldü; sen koltuk altını bitirdin.", "Saymadın. Saydığını bitince fark ettin.", "Şişler o kadar hızlı ki kedi izlemeyi bıraktı."] },
  foto: { id: "foto", ad: "Fotoğraf", alet: "foto", is: "Kare çek", attr: "maske", kim: "cansu", basamak: ["Bir makinen var", "Parmağın kadrajda", "Işığı bekliyorsun", "Işık seni bekliyor", "Kareni tanıyorlar", "Sokak poz veriyor"],
    // what is on a picture of nothing in particular
    acemi: ["On iki kare: on biri parmağın. On ikinci fena değil.", "Bir kapı çektin. Kapı ciddiydi.", "Kadrajı kurdun, kadrajdan biri geçti. Teşekkür etti, niyeyse.", "Işık güzeldi, kapağı açmayı unuttun. Karanlığın da bir fotoğrafı oldu."],
    usta: ["Bir kere bastın. Yetti.", "Hiçbir şey yoktu; onu çektin. Baskıda duruyor, hiçbir şey, çok net.", "Kaldırımın bir köşesi. Yarın geçen fark etmeyecek; sen hep edeceksin.", "Boş bir bank. Kimin kalktığı belli."] },
};
/** What a song of one's own is called: where, and what of it. */
export const SARKI = {
  yer: ["Keten Sokak'ta", "Rıhtımda", "Üçüncü Katta", "Sokkum Çıkmazı'nda", "Vapurda", "Selvi Yokuşu'nda", "Bizim Balkonda", "Son Tramvayda", "Çınarın Altında", "Sikkale'de"],
  ne: ["Bir Işık", "Kimse Yok", "İki Çay", "Yağmur Var", "Sabaha Karşı", "Unuttum Adını", "Kedi Uyur", "Bir Daha Sorma", "Ayak Sesi", "Para Üstü"],
};
/** Playing in the street, by how it went, and what the box says. `{n}` listeners, `{p}` money. */
export const SOKAKTA = {
  iyi: ["{n} kişi durdu; biri çocuğunu omzuna aldı. Kutuda {p}.", "Bir teyze sözleri bildi, senden yüksek söyledi. {n} kişi ikinizi de dinledi. {p}.", "{n} kişi. Biri video çekti, biri ağladı; aynı kişi olabilir. Kutuda {p}."],
  orta: ["{n} kişi yavaşladı, yavaşlamak da bir şeydir. Kutuda {p}.", "Bir çocuk kutuya şeker attı. {p} ve bir şeker.", "Çaldın. Martılar kendi bildiğini söyledi. {p}."],
  kotu: ["Bir adam {p} bıraktı: \"Al evladım, bir şey ye, biraz dur.\"", "Akort kaçtı, bir kedi de kaçtı. {p}.", "Karşı pencere kapandı. Sıcakta. {p}."],
  /** How many of them put a hand in a pocket, and why there were no more. */
  veren: "{v} kişi elini cebine attı; gerisi başını salladı, o da bahşiş sayılıyor.",
  neden: {
    kose: "Aynı yüzler geçti; aynı türküye iki kere para vermezler. Yarın başka bir köşe.",
    yorgun: "Son türküde parmakların senden önce eve gitti.",
    hava: "Kaldırım ıslak, hava soğuk; duran az, geçen çok.",
    saat: "Herkes bir yere yetişiyordu, türkü yetişemedi.",
    acemi: "Yarısı türküye, yarısı cesaretine.",
  },
  zabita: ["Zabıta geldi. \"İznin var mı?\" Saz sustu; saz izin bilmiyordu. ₺38 ceza yazıldı.", "İki zabıta bir türkü boyu bekledi, sonra makbuzu çıkardı. Kibar bir ₺38."],
};
/** What a picture of the street is called, by where the easel stood. */
export const RESIM_AD = ["{yer}, saat {saat}", "{yer} ve bir kedi (kedi gitti)", "Kimsenin durmadığı {yer}", "{yer}, rüzgârlı", "{yer}. İkinci deneme", "{yer}, sevdiğim biri geçmeden önce"];
export const VERDI = ["{ad} resme baktı, sonra sana, sonra resme. \"Ben burada her gün oturuyorum\" dedi. \"Bunu görmemişim.\"", "{ad} çerçeve sordu. Kendi buldu. Resim artık onun duvarında; sen de biraz.", "\"Hangi taraf yukarı?\" dedi {ad}. Gösterdin. \"İkisi de güzelmiş\" dedi, astı."];

// ---- four pots -------------------------------------------------------------------------------------------------------------------------------------------------
export interface Bitki {
  id: string;
  ad: string;
  /** What the seed costs, how many days until it gives, which months it may be put in, and whether it stands a winter. */
  tl: number;
  gun: number;
  ay: number[];
  kis?: boolean;
  /** What comes of it: so many for the kitchen, or a flower to be given. */
  n: number;
  cicek?: boolean;
  not: string;
  /** When it is picked. */
  t: string;
  renk: [string, string];
}
export const BITKILER: Bitki[] = [
  { id: "feslegen", ad: "Fesleğen", tl: 4, gun: 24, ay: [4, 5, 6, 7, 8], n: 3, not: "Elini sürünce kokar. Pizzanın yarısı odur.", t: "Fesleğen kestin; ellerin akşama kadar Akdeniz.", renk: ["#4fc26a", "#8df0a0"] },
  { id: "domates", ad: "Çeri domates", tl: 6, gun: 62, ay: [4, 5, 6], n: 6, not: "Güneş ister, bir de sabır; ikisini de sen veremezsin.", t: "Altı domates. Altısını da tek tek tanıyordun.", renk: ["#3f9f5a", "#ff4d4d"] },
  { id: "biber", ad: "Sivri biber", tl: 6, gun: 66, ay: [4, 5, 6], n: 5, not: "Tatlı mı acı mı, yiyen bilir.", t: "Beş biber; dördü tatlı. Beşinciyi kim yedi, sesinden anlaşıldı.", renk: ["#3f9f5a", "#c6f04f"] },
  { id: "nane", ad: "Nane", tl: 3, gun: 18, ay: [3, 4, 5, 6, 7, 8, 9, 10], kis: true, n: 3, not: "Ölmez. Saksıyı da ele geçirir, balkonu da.", t: "Nane. Bir demet daha; bitmiyor, bitmeyecek.", renk: ["#2fb87a", "#7dffb0"] },
  { id: "sogan", ad: "Taze soğan", tl: 2, gun: 28, ay: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], kis: true, n: 4, not: "Bakkaldan bir baş al, göm, unut. Unutmaya dayanır.", t: "Bir demet taze soğan. Kimseyle konuşmayacağın bir akşama denk getir.", renk: ["#7ad05a", "#f4f0e0"] },
  { id: "sardunya", ad: "Sardunya", tl: 8, gun: 40, ay: [3, 4, 5, 6, 7], n: 1, cicek: true, not: "Balkonun hemşiresi. Kırmızı açar, gelene geçene bakar.", t: "Sardunya açtı. Karşı apartmandan biri el salladı; sana mı ona mı, belli değil.", renk: ["#4fae6a", "#ff5c7a"] },
  { id: "gul", ad: "Saksı gülü", tl: 14, gun: 75, ay: [2, 3, 4, 5, 10, 11], kis: true, n: 1, cicek: true, not: "Nazlı. Her gün bakılır; her gün bakıldığını da bilmek ister.", t: "Bir gül. Tek. Yetti.", renk: ["#3f8f5a", "#ff2e88"] },
  { id: "cilek", ad: "Çilek", tl: 7, gun: 70, ay: [3, 4, 9, 10], kis: true, n: 4, not: "Dört tane verir. Üçünü serçe yer; biriyle de sen övünürsün.", t: "Dört çilek. Serçe geç kaldı.", renk: ["#4fae6a", "#ff4d6a"] },
];
export const SAKSI = { susuz: "{ad} boynunu büktü. Su istemiş, sen de kendi derdindeymişsin.", oldu: "{ad} kurudu. Saksıda sap, balkonda sessizlik.", don: "Gece don vurdu; {ad} gitti. Ocakta balkonda ne işi vardı, onu da sen bilirsin." };

// ---- six evenings with somebody who knows --------------------------------------------------------------------------------------------------------------------
export interface Kurs {
  id: string;
  ad: string;
  hoca: string;
  hobi: HobiId | "yemek";
  /** Day of the week (Monday 0), at what time, and where the door is. */
  gun: number;
  saat: number;
  at: [number, number];
  yer: string;
  para: number;
  soz: string;
  /** Five evenings and the last one. */
  ders: { t: string; ways: Way[] }[];
}
export const KURSLAR: Kurs[] = [
  { id: "saz", ad: "Saz, altı akşam", hoca: "ozan", hobi: "muzik", gun: 1, saat: 1170, at: [17.5, 10.2], yer: "Sahaf Pasajı'nın üst katı", para: 45, soz: "Ozan altı akşamda türkü öğretiyor. \"Yetenek gerekmez\" diyor. \"Üst kat komşusu olmasın yeter.\"", ders: [
    { t: "Altı kişi, altı saz, altı ayrı akort. Ozan gözlerini kapattı. \"Aynı anda çalmayalım\" dedi. \"Hiçbir zaman.\"", ways: [["Dinle, önce hiç çalma", null, "Dinledin. Ozan başıyla seni gösterdi: \"Bak, o anladı.\"", "m3 !xp6"], ["Çal, ne olursa olsun", null, "Çaldın. Oda bir an durdu. Sonra herkes çalmaya başladı, senin yüzünden.", "a2 !xp5"], ["Yanındakiyle göz göze gel, gül", null, "Yanındaki de gülüyordu. Ders sonunda numaranızı değil, aynı yanlışı paylaştınız.", "a4 m4 !xp3"]] },
    { t: "Bu akşam ritim. Ozan masaya vuruyor: üç, dört, bir. Sen de vuruyorsun: üç, dört, masa.", ways: [["Ayağınla say", null, "Ayağın bildi, elin izledi. Alt kat sahaf; kitap düştü.", "m2 !xp7"], ["Gözünü kapat", ["irade", 4], "Kapattın. Ritim karanlıkta daha kolay bulunuyormuş; lamba düğmesi gibi.", "m4 !xp9", "Kapattın. Açtığında herkes bitirmişti, seni bekliyorlardı. Nazikçe.", "m-1 !xp4"], ["\"Ben ritimsizim\" de", null, "\"Kalbin atıyor mu?\" dedi Ozan. \"Atıyor.\" \"O zaman yalan söyleme.\"", "y2 !xp5"]] },
    { t: "Bir tel koptu, senin telin. Yedek tek. Karşıdaki çocuk da tel istiyor; onunki de kopmuş, bir hafta önce.", ways: [["Çocuğa ver", null, "Verdin. Sen o akşam dört telle çaldın; Ozan \"eksikle çalan çalgıcı olur\" dedi.", "y4 i1 !xp4"], ["Kendine tak", null, "Taktın. Çocuk seni izledi, bütün ders. İyi çaldın; içine sinmedi.", "y-2 !xp8"], ["Teli ikiye böl", ["zihin", 4], "Tel ikiye bölünmez. Ama denerken bir ses çıktı, ikiniz de güldünüz; ders o ses üstüne geçti.", "a3 m4 !xp7", "Tel ikiye bölünmezmiş. Şimdi ikinizin de teli yok.", "m-2 a2 !xp2"]] },
    { t: "Ozan saz çalmadı bu akşam. Oturdu, bir şey anlattı: yirmi yaşında bir sahne, boş bir salon, bir bilet. \"O bileti alan hâlâ gelir\" dedi.", ways: [["\"Kim?\" diye sor", null, "\"Cansu\" dedi. Kimse bir şey demedi. Sonra herkes aynı anda akort yapmaya başladı.", "a3 m2 !xp5"], ["Bir şey çal, ona", ["maske", 4], "Çaldın. Üç yanlış, bir doğru. Doğru olan yeterdi; Ozan'ın gözü pencereye kaydı.", "m5 y2 !xp9", "Çaldın. Üç yanlış, bir yanlış daha. Yine de alkışladı.", "m2 !xp5"], ["Sus", null, "Sustun. Bazı hikâyelerin eşliği odur.", "y3 !xp4"]] },
    { t: "Herkes birer türkü seçecek. Senin listen boş. Ozan bekliyor; Ozan sabırlı adam, bu daha kötü.", ways: [["Annenin söylediğini seç", null, "Sözlerinin yarısını biliyordun. Öbür yarısını Ozan bildi; anneler aynı.", "m5 y2 !xp7"], ["En zorunu seç", ["zihin", 5], "Zordu. Bitince ellerin titriyordu. Ozan \"bir daha\" dedi; övgüymüş.", "m6 !xp12", "Zordu. Yarısında durdun. Ozan \"orası benim de yerim\" dedi; bir ömür orada durmuş.", "m1 !xp7"], ["En kısasını seç", null, "Kırk saniye. Kırk saniyelik bir türkü de türküdür; bitince pişman olmaya vakit kalmıyor.", "m2 !xp5"]] },
    { t: "Son akşam. On iki sandalye koydular; on dört kişi geldi. İki kişi ayakta, biri senin için gelmiş olabilir. Ozan başını salladı: sıra sende.", ways: [["Çal, ne biliyorsan", ["maske", 4], "Çaldın. Bir yerde şaşırdın, kimse bilmedi; bilen de söylemedi. On dört kişi, yirmi sekiz el.", "m9 i2 !belge", "Çaldın. Ortada durdun, baştan aldın. İkinci başlangıç birinciden güzeldi; hayatta da olsa.", "m5 !belge"], ["Ozan'la birlikte çal", null, "İki saz, bir türkü. Senin yanlışlarını Ozan süs gibi gösterdi.", "m6 a4 !belge"]] } ] },
  { id: "resim", ad: "Resim, altı pazar", hoca: "cansu", hobi: "resim", gun: 6, saat: 840, at: [38.5, 22.6], yer: "Meydan Köşkü", para: 40, soz: "Cansu pazarları Meydan Köşkü'nde ders veriyor. \"Çizmeyi öğretemem\" diyor. \"Bakmayı belki.\"", ders: [
    { t: "Cansu masaya bir limon koydu. \"Bunu çizin.\" Yirmi dakika sonra yedi patates vardı.", ways: [["Limona on dakika daha bak", null, "Baktın. Limonun bir gölgesi, gölgenin de bir limonu varmış.", "m3 !xp7"], ["Limonu kokla", null, "Kokladın. Cansu not aldı; kendi için.", "m4 !xp5"], ["\"Bu patates\" de, imzala", null, "İmzaladın. Cansu astı. Altına \"Limon\" yazdı.", "a3 m4 !xp4"]] },
    { t: "Bugün rüzgâr var, kâğıtlar uçuyor. Birinin resmi vapura doğru gitti.", ways: [["Peşinden koş", ["beden", 4], "Yakaladın, iskelenin ucunda. Resmin sahibi \"bitmemişti\" dedi; şimdi bir de ayak izin var üstünde, bitti.", "a4 m4 !xp5", "Yakalayamadın. Resim denize indi, açıldı, yüzdü. \"En iyi hâli\" dedi Cansu.", "m3 a2 !xp4"], ["Kâğıdın üstüne çay koy", null, "Bardak bir halka bıraktı. Halkayı güneş yaptın.", "m4 !xp8"], ["Rüzgârı çiz", ["zihin", 5], "Çizilmez sanıyordun. Bir ceketi eğdin, oldu.", "m6 !xp11", "Çizilmiyormuş. Bir sürü eğik çizgi, bir de sen.", "m1 !xp5"]] },
    { t: "Cansu birbirinizi çizin dedi. Karşında {arkadas} oturuyor; kıpırdamamaya çalışıyor, bu yüzden her yeri kıpırdıyor.", ways: [["Olduğu gibi çiz", ["zihin", 4], "Benzedi. {arkadas} uzun baktı: \"Yorgun muyum ben?\" Yorgunmuş.", "a3 !xp9", "Benzemedi. Yine de cebine koydu; kendini çizdiren herkes gibi.", "a2 !xp6"], ["Biraz güzel çiz", null, "\"Bu benim gençliğim\" dedi {arkadas}. Gençliğini o akşam eve götürdü.", "a5 !xp5"], ["Sadece ellerini çiz", null, "Sadece eller. Cansu durdu, \"işte bu\" dedi, fazlasını söylemedi.", "m5 !xp9"]] },
    { t: "Siyahı yasakladı. \"Gece bile siyah değil\" dedi. Dışarı çıkıp geceye baktınız; hepiniz.", ways: [["Mor sür", null, "Mor. Hiç gece bu kadar gece olmamıştı.", "m4 !xp8"], ["Gizlice siyah sür", ["maske", 4], "Cansu gördü. Gülümsedi. \"Bende de bir tüp var\" dedi, \"çekmecede.\"", "a3 !xp6", "Cansu gördü. Gülümsemedi. Siyah tüpü aldı; tüp hâlâ onda.", "m-2 !xp4"], ["Bak, bugün çizme", null, "Baktın. On bir ayrı mavi saydın; on ikincisi senin montunmuş.", "m4 y2 !xp6"]] },
    { t: "Sergi için resim seçilecek. Senin üç resmin var: biri düzgün, biri yamuk, biri yanlışlıkla güzel.", ways: [["Düzgün olanı ver", null, "Düzgün. Herkes \"düzgün\" dedi. Kelime bir süre odada kaldı.", "i1 !xp6"], ["Yamuk olanı ver", null, "Yamuk. Önünde en çok onun durdular. Yamuk olan insana yer açıyor.", "m5 !xp8"], ["Yanlışlıkla güzel olanı ver, bir şey deme", ["maske", 3], "\"Nasıl yaptın?\" dediler. \"Çalıştım\" dedin. Tek doğru cevap buydu, o da yalandı.", "m4 i2 !xp7", "\"Nasıl yaptın?\" dediler. \"Fırça düştü\" dedin. Daha da çok sevdiler.", "m5 a2 !xp7"]] },
    { t: "Son pazar. Köşkün duvarında ip, ipte mandallar, mandallarda resimler. Bir teyze seninkine baktı, gözlüğünü taktı, bir daha baktı.", ways: [["Yanına git, sor", ["karizma", 3], "\"Burası bizim eski ev\" dedi. Bilmiyordun. Bir saat o evi dinledin; resim artık onda.", "m8 a4 y2 !belge", "Sordun. \"Bakıyorum evladım\" dedi, \"bakılmaz mı?\" Bakılır.", "m5 !belge"], ["Uzaktan izle", null, "Uzaktan izledin. Teyze resme bir şey söyledi, gitti. Ne dediğini resim biliyor.", "m6 y2 !belge"]] } ] },
  { id: "tornavida", ad: "Söktüm, taktım", hoca: "hasan", hobi: "tamir", gun: 2, saat: 1170, at: [70.5, 9.8], yer: "Değirmen Nalburiye'nin deposu", para: 35, soz: "Hasan Abi depoda altı akşam gösteriyor: priz, musluk, radyo, sabır. \"Dördüncüsü rafta yok\" diyor.", ders: [
    { t: "Masada bir çalar saat var, kapağı açık. \"Bu saat bozuk değil\" dedi Hasan Abi. \"Siz bozacaksınız, sonra yapacaksınız.\"", ways: [["Her parçayı sırayla diz", null, "Dizdin. Sona geldiğinde sıra seni geri götürdü. Saat çaldı, herkes zıpladı.", "m4 !xp9"], ["Fotoğrafını çek, öyle sök", null, "Hasan Abi telefona baktı. \"Benim zamanımda hafıza vardı\" dedi. Sonra \"bir de bana çeksene\" dedi.", "a2 !xp7"], ["Güvenle sök", ["zihin", 4], "Söktün, taktın, çalıştı. Bir vida arttı. \"Artan vida ustanın harçlığı\" dedi Hasan Abi.", "m4 !xp9", "Söktün. Hâlâ sökük. Saat zamanı biliyor, söylemiyor.", "m-1 !xp5"]] },
    { t: "Priz akşamı. Hasan Abi önce hiçbir şey göstermedi, sadece şalteri indirdi ve elini üstünde tuttu. \"Ders bu\" dedi. \"Gerisi vida.\"", ways: [["Şalterin yanında dur", null, "Durdun. Kimse dokunmadı. O akşam en çok sen öğrendin; bunu yıllar sonra anlayacaksın.", "y2 !xp8 !salter"], ["Kalemle iki kere kontrol et", null, "Yok. Yine yok. Hasan Abi \"iki kere bakanın iki eli olur\" dedi.", "m2 !xp8 !salter"], ["\"Bir şey olmaz\" de", null, "Hasan Abi gömleğinin kolunu sıyırdı. Oda sustu. Kimse bir daha o cümleyi kurmadı.", "m-2 !xp7 !salter"]] },
    { t: "Bir kadın bir radyo getirdi. Kocasınınmış. Çalışmıyormuş; çalışsın istemiyormuş, sadece ses gelsin istiyormuş, cızırtı da olur.", ways: [["Cızırtıyı bul", ["zihin", 4], "Buldun. Cızırtı geldi, arkasında uzak bir türkü. Kadın elini ağzına götürdü. Kimse konuşmadı.", "m7 y4 !xp10", "Bulamadın. Hasan Abi bir kere vurdu, geldi. \"Radyo da vurulmayı özlüyor\" dedi.", "m3 y2 !xp6"], ["Kocasını sor", null, "Anlattı. Radyo ondan sonra kendiliğinden çalıştı; Hasan Abi \"olur öyle\" dedi, inanarak.", "a4 y3 !xp5"], ["Yenisini öner", null, "Kadın sana baktı. Bütün depo sana baktı. Çok şey öğrendin o akşam.", "m-3 y-1 !xp4"]] },
    { t: "Musluk. Conta bitmiş. Depoda üç yüz çeşit conta var; hepsi aynı, hiçbiri aynı değil.", ways: [["Ölç, sonra ara", null, "Ölçtün. İkinci çekmecede buldun. Hasan Abi başıyla onayladı; o baş her zaman sallanmaz.", "m3 !xp9"], ["Gözünle seç", ["sokak", 4], "Gözünle seçtin, oturdu. \"Göz ölçüsü\" dedi Hasan Abi, \"yirmi yılda gelir. Sende dört haftada gelmiş. Şans deme.\"", "m5 !xp10", "Gözünle seçtin. Musluk üç kişiyi ıslattı, biri Hasan Abi.", "a3 m2 !xp5"], ["Üç tane al, birini dene", null, "İkincisi oldu. Üçüncüsü cebinde; bir gün lazım olur, o gün cebinde olmaz.", "m1 !xp6"]] },
    { t: "Herkes evden bir bozuk getirecekti. Biri fön, biri ütü getirdi; bir adam da kapı zilini. \"Çalmıyor\" dedi. \"Çalsa da gelen yok.\"", ways: [["Zili sen al", null, "Zili onardın. Adam prize taktı, çaldı, kapıya baktı. Baktın: herkes kapıya bakıyordu.", "y4 a3 !xp8"], ["Ütüyü al", null, "Ütü ısındı. Sahibi gömleğini orada ütüledi, sevinçten.", "m3 !xp8"], ["Kendi getirdiğinle uğraş", ["zihin", 4], "Oldu. Evde bir şey artık çalışıyor ve bunu yalnız sen biliyorsun.", "m4 !xp10", "Olmadı. Ama neresi olmadığını biliyorsun; geçen hafta onu da bilmiyordun.", "!xp6"]] },
    { t: "Son akşam. Hasan Abi masaya bir kutu koydu: on iki parça, resim yok. \"Bu ne, bilmiyorum\" dedi. \"Kırk yıldır duruyor. Yapan alır.\"", ways: [["Başla", ["zihin", 5], "İki saat. Sonra bir müzik kutusu çaldı; kimsenin bilmediği bir melodi. Hasan Abi \"demek buymuş\" dedi ve bir süre arkasını döndü.", "m10 y2 !belge", "İki saat. Bir şeye benzedi, bir ses çıkardı, durdu. Hasan Abi \"kırk yılda en ileri giden sensin\" dedi.", "m5 !belge"], ["Hep birlikte yapın", null, "Altı kişi, on iki parça. Çaldı. Kimse almadı; depoda duruyor, isteyen gidip kuruyor.", "a6 m6 !belge"]] } ] },
  { id: "balkon", ad: "Balkonda ne biter", hoca: "sukran", hobi: "bahce", gun: 5, saat: 660, at: [98.5, 10.5], yer: "Muhtarlığın arka avlusu", para: 25, soz: "Şükran Hanım cumartesileri arka avluda fide veriyor. Ders ücretinin içinde toprak da var, laf da.", ders: [
    { t: "\"Önce toprak\" dedi Şükran Hanım. Bir avuç aldı, kokladı, uzattı. \"Kokla. Ekşiyse küsmüş.\"", ways: [["Kokla", null, "Kokladın. Yağmur gibi kokuyor. \"Tamam\" dedi. \"Küsmemiş.\"", "m3 !xp7"], ["\"Toprak küser mi?\" de", null, "\"Sen küsmez misin üstüne basılsa?\" Mantıklı.", "a2 !xp5"], ["Bir avuç cebine koy", null, "Koydun. Akşam cebinden bir solucan çıktı. Balkona yerleşti, kira konuşulmadı.", "m4 !xp6"]] },
    { t: "Sulama. Şükran Hanım'ın kuralı: \"Parmağını sok. Kuruysa su, yaşsa sabır.\" Parmağın toprakta, herkes sana bakıyor.", ways: [["\"Yaş\" de", null, "\"Sabır o zaman\" dedi. Sabrettin. Sabretmek de sulamak kadar yoruyor.", "y2 !xp8"], ["Yine de sula", null, "Suladın. Su üstte kaldı, sana baktı. Şükran Hanım da.", "m-1 !xp5"], ["Bütün saksılara bak, sırayla", null, "On dört saksı, on dört parmak ölçüsü. On üçü yaş, biri plastikmiş.", "m4 a2 !xp8"]] },
    { t: "Fidelerden biri yan yatmış. \"Onu at\" dedi biri. Şükran Hanım bir şey demedi; sana baktı.", ways: [["Dik, bir çubuk bağla", null, "Bağladın. Haftaya en uzunu o olacak. Bunu bugün kimse bilmiyor; Şükran Hanım biliyor.", "y4 m3 !xp8"], ["Al, eve götür", null, "Eve götürdün. Üç gün düşündü, dördüncü gün doğruldu.", "m4 y2 !xp7"], ["At", null, "Attın. Sonra çöpten geri aldın; kimse görmedi. Şükran Hanım gördü.", "y1 !xp5"]] },
    { t: "Bitler. Küçük, yeşil, kalabalık. Birinin çözümü sabunlu su, birininki dua, birininki yeni saksı.", ways: [["Sabunlu su", null, "Sıktın, sildin, bekledin. Bitler taşındı. Karşı balkona; ama konu bu değil.", "m2 !xp9"], ["Uğur böceği bul", ["sokak", 4], "Parkta buldun, avcunda getirdin. Şükran Hanım \"işte bu\" dedi; böcek işe başladı, mesai sormadan.", "m6 !xp10", "Parkta iki saat aradın. Eve bir salyangoz getirdin. Salyangoz karşı tarafmış.", "m2 !xp4"], ["Hepsini tek tek topla", ["irade", 4], "Yüz kırk iki tane. Yüz kırk üçüncüyle göz göze geldiniz; onu bıraktın.", "y3 !xp9", "Yüz kırk iki tane. Yarın iki yüz olacaklar, matematikleri iyi.", "!xp5"]] },
    { t: "Yağmur başladı, ders avluda. Herkes saçağın altına kaçtı; Şükran Hanım saksıları yağmura taşıyor, tek başına.", ways: [["Yardım et", null, "Taşıdınız. Islandın. \"Musluk suyu karın doyurur\" dedi, \"yağmur başka.\"", "y3 m4 !xp8"], ["Saçaktan şemsiye tut", null, "Şemsiyeyi ona tuttun, sen ıslandın. Kira konusunda bir şey değişmedi ama çayı artık açık koymuyor.", "a4 y2 !xp5"], ["Yağmuru seyret", null, "Seyrettin. Yapraklar da seyrediyordu; aynı şeye bakıyordunuz.", "m5 !xp4"]] },
    { t: "Son cumartesi. Herkes kendi büyüttüğünü getirdi. Seninki küçük, biraz yamuk, çok yeşil. Şükran Hanım gözlüğünü taktı.", ways: [["\"Yamuk oldu\" de", null, "\"Işığa dönmüş\" dedi. \"Yamuk değil o. Aklı var.\" Üstüne bir fide daha verdi.", "m7 !belge"], ["Birine hediye et", null, "Yanındakine verdin. O da sana kendininkini verdi. Daha yamuktu; daha çok sevdin.", "a5 m6 y2 !belge"]] } ] },
  { id: "kepce", ad: "Lokantanın arka kapısı", hoca: "zeki", hobi: "yemek", gun: 3, saat: 1290, at: [34.5, 10.2], yer: "Rıhtım Lokantası'nın mutfağı", para: 50, soz: "Zeki Usta kapanıştan sonra altı akşam mutfağı açıyor. Kural tek: tadına bakmadan \"oldu\" denmez.", ders: [
    { t: "Zeki Usta herkese bir soğan verdi. \"Doğrayın.\" On dakika sonra altı kişi ağlıyordu; biri soğandan değildi.", ways: [["Doğra, ağla, devam et", null, "İnce ince. Usta baktı: \"Soğan seni tanıdı.\"", "m2 !xp8"], ["Ağlayanın yanına git", null, "\"Annemin mutfağı\" dedi. Birlikte doğradınız; soğan bitti, konu bitmedi.", "a4 y3 !xp5"], ["Nefesini tut", ["irade", 4], "Kırk saniye, bir soğan. Rekor kırdın; kimse saat tutmadı.", "m4 !xp8", "Yirmi saniyede nefes aldın. Soğan bunu bekliyordu.", "m1 !xp5"]] },
    { t: "Tuz akşamı. Üç tencere, üç kaşık. \"Hangisi tam?\" Üçü de sana aynı geliyor.", ways: [["Üçüncü de", ["zihin", 4], "\"Üçüncü\" dedin. Usta kaşığı bıraktı: \"Dilin varmış.\"", "m5 !xp10", "\"Üçüncü\" dedin. Üçüncüde hiç tuz yokmuş. \"Umut güzel şey\" dedi Usta.", "m1 !xp5"], ["\"Aynılar\" de", null, "\"Aynılar\" dedi Usta. \"Aynı tencere. Üç kere koydum. Dürüst çıktın.\"", "m5 y2 !xp8"], ["Bir daha tat", null, "Bir daha, bir daha. Karnın doydu. Ders bitti.", "h-8 m2 !xp6"]] },
    { t: "Pilav. Zeki Usta sesini alçalttı. \"Kapağı açan\" dedi, \"benim düşmanımdır.\" On sekiz dakika. Kapak sana en yakın.", ways: [["Açma", ["irade", 4], "Açmadın. On sekizinci dakikada Usta açtı: tane tane. Sana baktı; bir orduyu yönetebilirsin.", "m5 y2 !xp10", "On ikinci dakikada açtın. Sessizlik. Pilav da baktı sana, Usta da.", "m-3 !xp5"], ["Kapağın üstüne elini koy", null, "Kendinden korudun. Elin yandı biraz, pilav oldu.", "s-1 m3 !xp7"], ["Kapağı en uzaktakine ver", null, "Kapağı ona doğru ittin. O açtı. Artık düşman o.", "a-1 !xp6"]] },
    { t: "Lokantaya geç bir müşteri geldi. Usta kapalı demedi; önlüğü sana uzattı. \"Sen yap.\"", ways: [["Bildiğini yap: çorba", null, "Çorba götürdün. Adam içti, kaşığı bıraktı, \"elinize sağlık\" dedi. Eline. Çoğul.", "m6 i1 !xp8"], ["Yeni öğrendiğini dene", ["zihin", 5], "Denedin. Adam ekmek istedi, bir daha istedi. Usta mutfaktan seni izliyordu; kepçeyi ters tutarak.", "m8 i1 !xp12", "Denedin. Adam nazikti. Nazik insanlar yavaş yer.", "m1 !xp7"], ["\"Hazır değilim\" de", null, "\"Kimse değil\" dedi Usta. \"O da hazır değil, karnı aç sadece.\" Yaptın.", "y2 !xp7"]] },
    { t: "Pazardan kalan: iki patlıcan, bir salkım domates, yarım limon, bir avuç bulgur. \"Bundan altı kişi doyacak\" dedi Usta.", ways: [["Hepsini bir tencereye koy", null, "Koydun. Adı yok. Altı kişi doydu, yedincisi tencereyi sıyırdı.", "m5 y1 !xp8"], ["Önce herkese sor: ne sever?", null, "Sordun. Altı kişi, altı cevap. Yine bir tencere oldu ama artık herkesin tenceresiydi.", "a5 !xp7"], ["Limonu sona sakla", ["zihin", 4], "Son dakikada sıktın. Yemek uyandı. Usta \"kim söyledi bunu sana?\" dedi. Kimse.", "m6 !xp11", "Limonu sona sakladın ve unuttun. Limon masada, düşünceli.", "m1 !xp6"]] },
    { t: "Son akşam lokanta sizin. On iki kişilik masa, menü sizden. Zeki Usta ilk kez müşteri sandalyesinde oturuyor; ellerini nereye koyacağını bilmiyor.", ways: [["Ona ilk tabağı sen götür", null, "Götürdün. Tattı. Uzun sustu. \"Birinci siz olurdunuz\" dedi; yarışmayı hâlâ unutmamış.", "m10 i2 !belge"], ["Mutfakta kal, sesi dinle", null, "Çatal sesi, bir gülüş, bir sessizlik, bir \"var mı daha?\". Bir aşçı alkışı böyle duyar.", "m8 y3 !belge"]] } ] },
];

// ---- the last Friday of the month ------------------------------------------------------------------------------------------------------------------------------
export const MIKROFON = {
  at: [8.6, 16.4] as [number, number],
  yer: "Karabatak Çay Ocağı",
  gel: "Karabatak'ta açık mikrofon: ayın son cuması, akşam sekiz buçuk. Rıza Usta mikrofonu demliğin yanına koydu; ikisi de tıslıyor.",
  /** By how it went: how many clap, and what is said. `{n}` */
  iyi: ["{n} kişi sustu. Bir sandalye bile gıcırdamadı; gıcırdayacak olan da utandı. Sonra alkış.", "{n} kişi. İkinci türküde ışığı kıstılar. Rıza Usta çay dağıtmayı unuttu; olmaz böyle şey."],
  orta: ["{n} kişi dinledi, yarısı çayıyla konuştu. Sonunda alkışladılar; çay da bitti.", "{n} kişi alkışladı. Biri yanlış yerde başladı, iyi niyetten."],
  kotu: ["{n} kişi alkışladı. Biri bittiği için; o da dürüst adam.", "Mikrofon öttü, sen öttün. {n} kişi, ikisini ayırt edemedi."],
};
