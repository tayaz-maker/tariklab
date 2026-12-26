// The body over the years: what one notices before anybody has a word for it, what the doctor calls it, the box of pills on the
// kitchen counter, a tooth at three in the morning, eight Thursdays on a chair by a window, and what the years themselves have to
// say. No medicine is named here and no amount; whoever forgets a pill asks the chemist.
//
// What each answer leaves behind is written small: s health, m spirits, e energy, p lira, h the peace at home, i the name one has in
// the street; y how fast the illness goes on (less is better), d the doctor puts a name to it, t the teeth, f what stays of a talk.
import type { Way } from "../work/moments.ts";
import type { Attr } from "../../core/types.ts";

export type Ill = "tansiyon" | "seker" | "kalp" | "nefes" | "bel" | "diz";
export type Ache = { id: string; text: string; ways: Way[]; from?: number; to?: number; gap?: number };
const A = (id: string, text: string, more: Partial<Ache>, ...ways: Way[]): Ache => ({ id, text, ways, ...more });
const at = (a: Attr, n: number): [Attr, number] => [a, n];

export type IllDef = {
  name: string;
  /** Before which age it does not begin, and how likely it is in the year after that; it grows with every year. */
  from: number;
  base: number;
  /** What the box costs by the month. */
  pill: number;
  /** What is noticed before it has a name. */
  sign: Ache[];
  /** What the doctor says on the day it gets one. */
  told: string;
  /** In a word, by how far it has gone: kept in check, there, bad. */
  how: [string, string, string];
};
export const ILLS: Record<Ill, IllDef> = {
  tansiyon: {
    name: "Tansiyon", from: 42, base: 0.02, pill: 24, how: ["ilaçla düzgün", "oynuyor", "yüksek"],
    told: "Doktor üç kere ölçtü. Üçünde de aynı çıkınca kalemi bıraktı: \"Bununla yaşanır,\" dedi. \"Ama bilerek yaşanır.\"",
    sign: [
      A("kulak", "Kulağında bir uğultu var. Vapur sanıp döndün. Vapur yoktu.", {},
        ["Eczanede ölçtür", null, "Selin Hanım iki kere ölçtü. İkincisinde yüzü değişti, sesi değişmedi: \"Bir doktora görünün.\" Gittin; adını koydular.", "d1 m-1"],
        ["Ayran iç", null, "Ayran tuzluydu. Uğultu ikinci bardağı istedi.", "y2 m1"],
        ["\"Geçer\"", null, "Geçti. Akşam döndü, arkadaşını da getirmişti.", "y3"]),
      A("ense", "Ensende bir ağırlık var. Yastığı değiştirdin, yatağın yönünü değiştirdin. Ağırlık adresini biliyor.", {},
        ["Sağlık ocağına uğra", null, "Koluna bir bant sardılar, bant bir şey fısıldadı, doktor duydu.", "d1 e-3"],
        ["Müzeyyen Teyze'ye sor", null, "\"Üzüntüden,\" dedi, sarımsak verdi. Üzüntü geçmedi, sarımsak da.", "y2 i-1 m2"],
        ["Bir gün dinlen", null, "Bir gün dinlendin. Ağırlık da dinlendi, zinde uyandı.", "y2 e6"]),
    ],
  },
  seker: {
    name: "Şeker", from: 45, base: 0.017, pill: 32, how: ["dengede", "inip çıkıyor", "yüksek"],
    told: "Doktor sonucu sana çevirdi, bir sayının altını çizdi. \"Tatlıyla aran nasıl?\" dedi. Eski bir dosttan bahseder gibi sustun.",
    sign: [
      A("su", "Gece dördüncü kez suya kalktın. Sürahi artık seni adınla karşılıyor.", {},
        ["Kan verdir", null, "İki gün sonra kâğıdı uzattılar. Kâğıtta yıldızlı bir satır vardı; yıldız iyi bir şey değilmiş.", "d1 e-4"],
        ["Sürahiyi başucuna al", null, "Yol kısaldı. Susuzluk kısalmadı.", "y3 e2"],
        ["Turşuyu suçla", null, "Turşu iki hafta kesildi. Hikmet Usta dükkândan sana baktı, kırıldı.", "y2 m-1"]),
      A("masada", "Yemekten sonra masada uyudun. Uyandığında çay soğumuştu ve üç kişi seni izliyordu.", {},
        ["Doktora görün", null, "\"Ne sıklıkta?\" dedi. Üç parmak gösterdin. \"Haftada mı?\" Günde.", "d1"],
        ["\"Dinleniyordum\"", null, "İnandılar. Sandalyenin arkasına yastık koydular; bu da bir cevaptı.", "y3 m1"]),
    ],
  },
  kalp: {
    name: "Kalp", from: 52, base: 0.012, pill: 46, how: ["tıkırında", "arada tekliyor", "yorgun"],
    told: "Doktor kulaklığı çıkardı, bir süre taktığı yere baktı. \"Çalışıyor,\" dedi. \"Ama fazla mesai yazıyor.\"",
    sign: [
      A("anahtar", "Üçüncü katta durdun, anahtarı arıyormuş gibi yaptın. Anahtar elindeydi.", {},
        ["Aynı gün doktora git", null, "Göğsüne altı düğme yapıştırdılar, makine bir şiir yazdı. Doktor son mısrada durdu.", "d1 e-4"],
        ["Bir dakika dinlen, çık", null, "Çıktın. Ertesi gün anahtarı ikinci katta aradın.", "y4"],
        ["Sigarayı, tuzu, inadı say", at("zihin", 4), "Saydın, ikisini bıraktın. İnat kaldı; onu da haftaya bırakacaksın.", "y-1 s2 v1 m1", "Saydın. Uzun sürdü. Bir sigara yaktın.", "y4"]),
      A("poset", "Poşetleri eve iki molada taşıdın. İkinci molada Nuri Amca bankta yer açtı; hiçbir şey sormadı.", {},
        ["\"Kalbim çarpıyor amca\"", null, "\"Benimki de çarptı,\" dedi. \"Doktorun kapısı Köşe Han'da.\" Birlikte gittiniz; o da ölçtürdü.", "d1 m3"],
        ["\"Hava ağır bugün\"", null, "Hava hafifti. İkiniz de biliyordunuz.", "y4 m-1"]),
    ],
  },
  nefes: {
    name: "Nefes darlığı", from: 48, base: 0.008, pill: 38, how: ["açık", "hırıltılı", "kısa"],
    told: "\"Üfle,\" dedi doktor. Üfledin. İbre yarıda durup seni bekledi. \"Bir daha,\" dedi, kimseye bakmadan.",
    sign: [
      A("oksuruk", "Öksürüğün var. Alt kat eve geldiğini öksürüğünden anlıyor, çayı ona göre koyuyor.", {},
        ["Film çektir", null, "Filmde kaburgaların arasında hava durumu gibi bir şey vardı. Parçalı bulutlu.", "d1 e-3"],
        ["Ihlamur", null, "Ihlamur iyi geldi, öksürük de sevdi. İkisi birlikte takılıyorlar.", "y2 m2"],
        ["\"Sigaradandır\"", null, "Teşhis doğru, tedavi eksik.", "y3"]),
      A("mum", "Pastanın mumlarını üçüncüde söndürdün. Mumlar yaşından azdı.", {},
        ["Ertesi gün doktora", null, "\"Kaç mum?\" diye sordu doktor. Ciddiydi. Yazdı.", "d1"],
        ["\"Dilek uzundu\"", null, "Güldüler. Dilek gerçekten uzundu: bir nefes.", "y3 m3"]),
    ],
  },
  bel: {
    name: "Bel", from: 36, base: 0.022, pill: 18, how: ["söz dinliyor", "arada tutuluyor", "tutuk"],
    told: "Doktor filmi ışığa tuttu, iki kemiğin arasını gösterdi. \"Burada bir yastık olacaktı,\" dedi. Sen de aradın; yoktu.",
    sign: [
      A("egil", "Yere düşen anahtara eğildin. Anahtar elinde. Sen hâlâ yerdesin.", {},
        ["Komşuyu çağır, doktora git", null, "İki kişi kolundan tuttu, doktora yan yattın. Adını koydu; adı uzundu.", "d1 e-6"],
        ["Sıcak havlu, iki gün", null, "Kalktın. Anahtarı artık yüksekte bir çiviye asıyorsun.", "y2 e-4 m1"],
        ["Yavaşça doğrul, belli etme", at("irade", 4), "On dakika sürdü. Karşı pencere başından sonuna kadar izledi, sonunda alkışladı.", "y2 m1", "Yarı yolda kaldın. O gün herkese alttan baktın.", "y4 m-2 e-6"]),
      A("comur", "Yükü kaldırırken belinden bir ses çıktı. Yük de duydu. İkiniz de durdunuz.", {},
        ["Bırak, doktora görün", null, "\"Kaç kilo?\" dedi. Söyledin. \"Senin için sormuştum,\" dedi.", "d1 e-4"],
        ["Tek seferde çıkar", null, "Çıktı. Sesin devamı gece geldi.", "y4 e-8"]),
    ],
  },
  diz: {
    name: "Diz", from: 58, base: 0.03, pill: 20, how: ["yürüyor", "havayı biliyor", "inatçı"],
    told: "Doktor dizini büktü, diz bir kapı gibi konuştu. \"Yaş,\" dedi doktor. \"Tam olarak sizinki kadar.\"",
    sign: [
      A("yagmur", "Yağmuru dizin haber veriyor. Dün de verdi; meteoroloji bugün öğrendi.", {},
        ["Doktora sor", null, "\"Hangi diz?\" dedi. İkisi de el kaldırdı.", "d1"],
        ["Mahalleye hava durumu ver", null, "Bir haftada iki kere bildin. Balıkçılar sormaya başladı. Diz hâlâ ağrıyor, ama itibarı var.", "y2 i2 m3"],
        ["Şemsiyeyle konuş", null, "Şemsiye hak verdi.", "y1 m1"]),
      A("tramvay", "Tramvaya koşmadın. Baktın, el salladın. Vatman da el salladı.", {},
        ["Dizine baktır", null, "Doktor merdivenleri sordu. Sen saymışsın; o da sayanı ilk kez görmüş.", "d1 m1"],
        ["Bir sonrakini bekle", null, "Bir sonraki sekiz dakika sonra geldi. Bankta sekiz dakikalık bir hayat daha varmış.", "y1 m2"]),
    ],
  },
};

/** While it has a name: a salt cellar, a walk, a box with the days of the week on it. */
export const KEPT: (Ache & { of: Ill[] })[] = [
  { of: ["tansiyon", "kalp"], ...A("tuz", "Doktor tuzu kesti. Sofrada tuzluk yerinde duruyor; ikiniz de birbirinize bakmıyorsunuz.", { gap: 700 },
    ["Tuzluğu kaldır", null, "Yemek üç gün hiçbir şeye benzemedi. Dördüncü gün domatesin tadı varmış.", "y-3 m-1 s1"],
    ["\"Bir fiske\"", null, "Fiske, parmakların büyüklüğüne bağlıymış.", "y2 m2"],
    ["Limon sık", null, "Her şey limonlu oldu. Çay bile. Alıştın.", "y-2 m1"]) },
  { of: ["seker"], ...A("baklava", "Komşu baklava getirmiş. Tabak sıcak, fıstık yeşil, sen de oradasın.", { gap: 400 },
    ["Bir dilim, yarısı", at("irade", 5), "Yarısını yedin. Öbür yarısı gece üçe kadar seninle konuştu; cevap vermedin.", "y-2 m3", "Yarısını yedin. Sonra öbür yarısını. Sonra tabağın kenarını.", "y4 m2"],
    ["\"Şekerim var\" de, geri ver", null, "Komşu tabağı aldı, ertesi gün badem getirdi. Tuzsuz.", "y-3 i1"],
    ["Ye", null, "Yedin. Güzeldi. Doktorun sesi fıstığın altından geldi.", "y5 m4"]) },
  { of: ["tansiyon", "seker", "kalp", "bel", "diz"], ...A("yuru", "Doktor \"yürüyün\" dedi. Nereye, demedi.", { gap: 500 },
    ["Her sabah sahile", null, "Üçüncü hafta martılar yolu öğrendi, dördüncü hafta sen.", "y-4 s2 e-4 m3"],
    ["Kıraathaneye kadar", null, "Günde dört yüz adım, dört yüz de laf.", "y-1 m3"],
    ["Maç izle, onlar koşuyor", null, "Doksan dakikada on bir kilometre koştular. Sen de nefes nefese kaldın.", "y2 m2"]) },
  { of: ["tansiyon", "seker", "kalp", "nefes", "bel", "diz"], ...A("kutu", "İlaç kutusunda bugün pazartesi. Dışarıda çarşamba.", { gap: 260 },
    ["Selin Hanım'a sor", null, "\"Unutulan unutulmuştur, üst üste binmez,\" dedi. Bunu başka konularda da kullanmaya karar verdin.", "y-1 m2"],
    ["Telefona alarm kur", null, "Alarm ötüyor. İlaç mutfakta, sen vapurdasın. Ama ötüyor.", "y-1"],
    ["Kutuyu çarşambaya çevir", null, "Hastalık takvime bakmıyormuş.", "y3"]) },
  { of: ["nefes"], ...A("merdiven3", "Dördüncü kat davet etti. Asansör yok. Merdiven sana baktı, sen merdivene.", { gap: 400 },
    ["Her katta bir dakika", null, "Üç mola, üç kapı, üç hatır. Yukarı vardığında çay demlenmişti; aşağıdan seslenmişler.", "y-1 m4 i1"],
    ["\"Siz inin\"", null, "İndiler. Tepsiyle. Merdivende içildi.", "m4 h1"],
    ["Tek seferde", null, "Çıktın. İlk on dakika senin yerine sandalye konuştu.", "y3 e-10"]) },
  { of: ["kalp"], ...A("mac", "Penaltılar. Doktor heyecanı yasaklamıştı; federasyona haber verilmemiş.", { gap: 500 },
    ["Mutfağa geç", null, "Bağırıştan anladın. Yanlış anladın, sonra doğrusunu anlattılar.", "y-2 m1"],
    ["İzle, elini göğsüne koy", null, "Kaleci kurtardı. Seninki de.", "y1 m6"]) },
];

/** The day in the doctor's book: in good order, or not. */
export const VISIT: { iyi: string[]; eh: string[]; kotu: string[] } = {
  iyi: ["Doktor kâğıda baktı, sana baktı, kâğıda döndü. \"Devam,\" dedi. Hayatında duyduğun en güzel kelime.", "\"Siz böyle gelin, ben hiç reçete yazmayayım,\" dedi. Yazdı ama. Alışkanlık.", "Hemşire bandı çözdü, \"Gençsiniz,\" dedi. Bandı da götürmek istedin."],
  eh: ["\"Kötü değil,\" dedi doktor. İkiniz de cümlenin devamını bekledi; gelmedi.", "Doktor bir oku yana çizdi. Ne yukarı, ne aşağı. \"Buna da şükür,\" dedi, ok gibi."],
  kotu: ["Doktor gözlüğünü çıkardı. Gözlük takılıyken iyi haber verirler; bunu öğrendin.", "\"İlacı alıyor musunuz?\" dedi. \"Alıyorum,\" dedin. Eczaneden almak anlamında. O öbür anlamda sormuştu."],
};
/** Once a year, whoever goes in without being sent: every number in the book, and the teeth counted. */
export const CHECKUP = ["Boyun bir santim kısalmış. \"Olur,\" dedi doktor, \"dünya bastırıyor.\"", "Kilon geçen yılkiyle aynı. Dağılımı değişmiş.", "Bütün kâğıtlar temiz. Doktor biraz da hayal kırıklığıyla imzaladı."];

// ---- teeth -------------------------------------------------------------------------------------------------------------------------------------------
export const TOOTH: Ache[] = [
  A("uyandi", "Gece üçte dişin uyandı. Sen de.", {},
    ["Sabah ilk iş dişçiye", null, "Kapıda ilk sendin. İkinci de geldi; aynı yanağı tutuyordu. Konuşmadan anlaştınız.", "p-120 t34 e-6 m2"],
    ["Karanfil bas, bekle", null, "Karanfil uyuştu. Diş uyuşmadı.", "t-4 e-12 m-3"],
    ["Öbür tarafla çiğne", null, "Öbür taraf bir hafta dayandı, sonra o da konuştu.", "t-7 m-2"]),
  A("dondurma", "Dondurmadan bir kaşık aldın. Kulağına kadar bir şimşek gitti. Dondurma masum.", {},
    ["Randevu al", null, "Dişçi baktı, bir taneyi gösterdi. \"Bu,\" dedi. Biliyordun; üç aydır üstüne konuşmuyordunuz.", "p-120 t30 m1"],
    ["Dondurmayı bırak", null, "Dondurmasız bir yaz. Diş kazandı.", "t-5 m-4"]),
  A("ayna", "Aynada gülümsedin. Arkada, sağda, bir kapı koyu renk.", {},
    ["Baktır", null, "\"Zamanında gelmişsiniz,\" dedi dişçi. Bu cümleyi yılda iki kere söylermiş.", "p-90 t28 m2"],
    ["Gülümsemeyi soldan yap", null, "Fotoğraflarda gizemli çıkıyorsun. Mahalle bir şey biliyorsun sanıyor.", "t-5 i1"]),
];
/** Left to itself for years, it leaves by itself. */
export const LOST: Ache = A("dustu", "Elmayı ısırdın. Elmada bir diş kaldı. Senin.", {},
  ["Mendile sar, dişçiye götür", null, "\"Bunu yerine koyamam,\" dedi, \"ama yerini boş bırakmam.\" Yenisi eskisinden beyaz; ötekiler rahatsız.", "p-260 t70 m-1"],
  ["Elmayı bitir", null, "Bitirdin. Bir taraftan ıslık çalabiliyorsun artık; istemesen de.", "t46 m-6 i-2"]);
export const CHAIR: Ache = A("koltukta", "Dişçi, ağzın açıkken soruyor: \"Nerede çalışıyorsunuz?\"", {},
  ["\"Aaı\"", null, "\"Güzel yer,\" dedi. Kuzeni de oradaymış.", "m3 i1"],
  ["Göz kırp: bir evet, iki hayır", null, "Sohbet on dakika sürdü. Evliymişsin, iki de çocuğun varmış. Dolgu bitti.", "m5"],
  ["Ağzını kapat, cevap ver", null, "Cevap güzeldi. Dolgu yamuk oldu; bir daha açtınız.", "m-1 t-3 e-3"]);

// ---- eight Thursdays --------------------------------------------------------------------------------------------------------------------------------------
export const TALKS: Ache[] = [
  A("bir", "Köşe Han, üçüncü kat. Koltuğa oturdun. Sessizlik. Nilgün Hanım: \"Nereden başlamak istersiniz?\" Kapıdan.", {},
    ["\"Baştan\"", null, "Kırk beş dakikada dörde geldin. Dört yaşına.", "f2 m2 e-4"],
    ["\"İyiyim ben\"", null, "\"Haftaya görüşürüz,\" dedi. Haftaya geldin.", "f1"],
    ["Sus", null, "Sustun. O da sustu. İyi susuyor; bunun okulunu okumuş.", "f1 m1"]),
  A("iki", "Masada mendil kutusu var, sana dönük. \"Ağlamam ben,\" dedin. Kutu cevap vermedi.", {},
    ["Kutuyu ters çevir", null, "Güldü. Sonra sordu: \"En son kimin yanında güldünüz?\" Biraz düşünmen gerekti.", "f2 m3"],
    ["Bir tane al, elinde tut", null, "Çıkışta mendil hâlâ elindeydi, kupkuru, kat kat. Attığın çöp kutusuna bir daha baktın.", "f2 m1"]),
  A("uc", "\"Bunu ilk ne zaman hissettiniz?\" Tarih versen inanmaz; bir öğleden sonraydı, perdeler çekiliydi.", {},
    ["Perdeyi anlat", null, "Perdenin rengini bile biliyormuşsun. Oda biraz genişledi.", "f3 m-2 e-4"],
    ["\"Hatırlamıyorum\"", null, "\"Peki,\" dedi, yazdı. Yazdığı kelime \"peki\"den uzundu.", "f1"]),
  A("dort", "\"Annenizi anlatın.\" Saate baktın. Kırk dakika var. Yetmeyecek.", {},
    ["Tarhanadan gir", null, "Tarhanadan girdin, bir kapı sesinden çıktın. İkisi de aynı mutfaktaymış.", "f3 m2 g1"],
    ["\"Babamı anlatayım\"", null, "\"Onu da haftaya,\" dedi. Sıra varmış.", "f2 m1"]),
  A("bes", "Bugün anlatacak bir şeyin yok. Yolda düşündün, yok. Kapıda bir tane buldun, küçük.", {},
    ["Küçüğü anlat", null, "Otuz dakika sürdü. Küçükmüş; kapıdan öyle görünmüş.", "f3 m2 e-4"],
    ["Tramvayı anlat", null, "Tramvayı dinledi. Sonra \"Siz hangi duraktasınız?\" dedi. Durak adı söyledin; o sormamıştı.", "f2 m1"]),
  A("alti", "\"Kimseye söylemediğiniz bir şey?\" Oda küçük, kapı kalın, dışarıda yağmur.", {},
    ["Söyle", at("irade", 4), "Söyledin. Tavan yerinde kaldı. Yağmur da devam etti; hiçbiri şaşırmadı.", "f4 m5 e-6", "Yarısını söyledin. Öbür yarısı ağzında döndü, geri indi. \"Burada kalır,\" dedi. Yarısı bile.", "f2 m-1 e-6"],
    ["\"Var\" de, dur", null, "\"Olduğunu söylediniz,\" dedi. Meğer yarısı buymuş.", "f2 m2"]),
  A("yedi", "\"Nasıldı hafta?\" \"İyiydi.\" \"İyi nasıl?\" Bunu sana kimse sormamıştı.", {},
    ["Düşün, anlat", null, "Salı günü bir bardak çay varmış, sıcakmış, kimse aramamış. İyi buymuş.", "f3 m5"],
    ["\"Kötü değil gibi\"", null, "\"Kötü değil gibi de bir yerdir,\" dedi. Haritada işaretlediniz.", "f2 m2"]),
  A("sekiz", "Son perşembe. \"Bundan sonrası sizde,\" dedi. Çantanı aradın, neyi koyacağını bilemedin.", {},
    ["Teşekkür et", null, "Kapıyı bu sefer yavaş kapattın. Merdivende bir kat fazla indin, güldün, çıktın.", "f4 m6"],
    ["\"Perşembeleri ne yapacağım?\"", null, "\"Yürüyün,\" dedi. Yürüdün. Saat üçte bir yere varmış oldun.", "f4 m5 s1"]),
];

// ---- the years themselves --------------------------------------------------------------------------------------------------------------------------------
export const YEARS: Ache[] = [
  A("amca", "Bakkaldaki çocuk sana \"amca\" dedi. Arkana baktın. Arkanda kimse yoktu.", { from: 34, to: 46 },
    ["\"Abi\" diye düzelt", null, "\"Tamam abi amca,\" dedi. Uzlaşma bu.", "m2"],
    ["Kabul et", null, "Bir ekmek, iki su, bir amca. Fişte yazmıyordu.", "m-1 i1"]),
  A("beyaz", "Aynada bir beyaz tel. Çektin. Ertesi sabah cenazesine yedi tanesi gelmişti.", { from: 38, to: 50 },
    ["Bırak, gelsinler", null, "Berber Cemil \"Yakışır,\" dedi. Bunu herkese diyor; yine de iyi geldi.", "m4 i1"],
    ["Berbere koş", null, "Boya iki ay dayandı. Yedi tel yetmiş oldu; örgütlenmişler.", "p-45 m2"]),
  A("gozluk", "Menüyü okumak için uzağa tuttun. Kolun yetmedi. Garson menüyü senin için tuttu.", { from: 44, to: 58 },
    ["Gözlük al", null, "Dünya geri geldi. Yanında toz da geldi; ev meğer böyleymiş.", "p-85 m4"],
    ["\"Her zamankinden\"", null, "Her zamanki ne, garson da bilmiyordu. Güveç geldi.", "m2"]),
  A("kemer", "Kemere yeni bir delik açtın. Eski deliklerin yanlış tarafına.", { from: 40, to: 62 },
    ["Akşam yemeğini erkene al", null, "Yedide yedin. Dokuzda buzdolabı ışığı yandı; sen değildin, elin yaktı.", "s2 m-1"],
    ["Yeni kemer al", null, "Yeni kemer eskisinden uzun. Satıcı \"Kemerler küçülüyor,\" dedi, sağ olsun.", "p-40 m2"]),
  A("yer", "Tramvayda bir genç kalktı, yerini gösterdi. Etrafa baktın: kime? Sana.", { from: 58, to: 72 },
    ["Otur", null, "Otur otur, güzelmiş. Üç durak fazla gittin.", "m4 e4"],
    ["\"Ben ineceğim evladım\"", null, "Bir durak erken indin, yürüdün. Genç camdan baktı; anlamış.", "e-5 m1 s1"]),
  A("bank", "Rıhtımdaki banktakiler yer açtı. \"Hoş geldin,\" dediler. Kırk yıldır önlerinden geçiyordun.", { from: 60, to: 78 },
    ["Otur", null, "İki saat. Dört hükümet kuruldu, üçü bozuldu. Bankın bir tarafı senin şeklini almaya başladı.", "m6 i2"],
    ["Selam ver, yürü", null, "\"Daha genç,\" dediler arkandan. Bir süre dik yürüdün.", "m4 s1"]),
  A("isim", "Bir adam sana adınla seslendi, sarıldı, çocuğunu sordu. Kim olduğunu bilmiyorsun. Sıra sende.", { from: 62, to: 90 },
    ["\"Seninkiler nasıl?\"", null, "Seninkiler iyiymiş. Uzun anlattı. Hâlâ kim olduğunu bilmiyorsun, ama torunu dişçi.", "m3 i1"],
    ["\"Adın dilimin ucunda\"", null, "\"Benim de seninki,\" dedi. Az önce söylemişti. İkiniz de güldünüz, ikiniz de korktunuz.", "m4"]),
  A("foto", "Dolaptan bir fotoğraf çıktı. Dört kişi gülüyor. İkisi artık yok, biri sensin.", { from: 64, to: 96 },
    ["Duvara as", null, "Astın. Akşamları dördünüz oturuyorsunuz.", "m2 h2"],
    ["Arkasına isimleri yaz", null, "Üçünü yazdın. Dördüncüye \"ben\" yazdın. Sonra çizdin, adını yazdın; bulan bilsin.", "m1 f1"]),
  A("mutfak", "Mutfağa bir şey almaya girdin. Ne olduğunu unuttun. Dolabı açtın; dolap da hatırlamadı.", { from: 66, to: 96, gap: 900 },
    ["Salona dön, hatırla", null, "Salonda hatırladın: çay. Mutfağa döndün. Ocak yanıyordu; demek ki bir önceki sen de hatırlamış.", "m2"],
    ["Bir şey al, çık", null, "Kaşık aldın. Lazım olmadı, ama elin boş dönmedi.", "m2"]),
  A("bagcik", "Ayakkabının bağı çözülmüş. Yere baktın. Yer eskiden daha yakındı.", { from: 72, to: 98 },
    ["Banka otur, öyle bağla", null, "Bağladın. Kalkmak ayrı bir konu, onu da bankla konuştunuz.", "m2"],
    ["Geçen çocuğa rica et", null, "Bağladı, çift düğüm. \"Annem böyle yapıyor,\" dedi. Akşam çözerken anneye selam söyledin.", "m6 i1"]),
  A("yaprak", "Takvimden yaprak kopardın. Kalan yapraklar parmaklarının arasında incecik.", { from: 76, to: 98 },
    ["Yılbaşını beklemeden yenisini as", null, "İki takvim yan yana. Misafir sordu; \"Yetişsin diye,\" dedin. Neye, demedi.", "m3"],
    ["Yaprağın arkasını oku", null, "\"Bugün: ıspanaklı börek.\" Yaptın. Güzel gündü.", "m5"]),
];
/** At the table, with a pen: once, late. */
export const WILL: Ache = A("vasiyet", "Masada bir kâğıt, bir kalem. En üste \"Kime ne\" yazdın. Saat üçten beri ilk madde televizyon.", { from: 70, to: 99 },
  ["\"Hepsi eşit\"", null, "Eşit yazdın. Televizyonu bölemedin; ona \"kim gelirse\" dedin.", "m3 h3"],
  ["Bir de mektup yaz", at("irade", 3), "Mektup kısa oldu, zarf büyük. İçine bir de anahtar koydun; hangi kapının, yazmadın. Bilirler.", "m5 f2", "\"Sevgili\" yazdın, orada kaldı. Kâğıdı katladın; bazen kelimenin biri yeter.", "m2 f1"],
  ["Kâğıdı alışveriş listesi yap", null, "Süt, ekmek, ampul. Vasiyet de olur; ışık yansın istiyorsun.", "m3"]);
