// KIZILAY after work and before it: the pavyon on the Maltepe side, a cellar where somebody always knows the words, a cart that gives more than one asked
// for, an office that is a theatre three nights a week, the swans. Prices are those of 2017; the rules are in sim/play/mekan.ts.
import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

/** Thursday, Friday, Saturday. */
const PERDE = 8 + 16 + 32;

export const MEKANLAR: Mekan[] = [
  {
    id: "cnk.sarizarf", tur: "pavyon", ad: "Sarı Zarf", x: 28.5, y: 20.5, yer: "sarizarf", saat: [hm(21, 30), hm(4)],
    karsila: [
      "Merdiven kırmızı. Kazım Abi seni süzdü, ceketinin düğmesini gösterdi. İlikledin, geçtin.",
      "“Kaç kişisiniz?” “Tekim.” Kazım Abi başını salladı. “Burada herkes tek gelir, kalabalık çıkar.”",
      "Aşağıdan bağlama geliyor, yukarıdan son metronun rüzgârı. İkisi merdivenin ortasında buluşmuş.",
    ],
    kadro: { assolist: "Nurten Gecekuşu", garson: "Turgay", kapi: "Kazım Abi", parcalar: ["Dikmen’e Kar Yağmış", "Memur Beyim", "Son Dolmuş Kaçtı", "Üç Nüsha Mektup", "Yandı Güvenpark"] },
    isler: [
      { id: "meyve", ad: "Meyve tabağı söyle", dk: 20, tl: 45, etki: "m2 t10 i1",
        olur: ["Ananasın içinde maytap yanıyor. Yan masa alkışladı. Doğum günün sandılar, düzeltmedin.", "Karpuz aralık ayında geldi. Turgay sorma der gibi baktı, sormadın."] },
      { id: "pecete", ad: "Yan masaya peçete gönder", dk: 15, zar: ["karizma", 5], etki: "m5 i2 ka2", olmazEtki: "m-3 i-1",
        olur: ["“Efkârınıza ortağım” yazdın. Yan masadan kadeh kalktı. Adam emekli tapucuymuş, kartını bıraktı.", "Peçete üç masa gezip geri geldi. Altına herkes bir satır eklemiş, sonuncusu telefon numarası."],
        olmaz: ["Peçete yanlış masaya gitti. İki amca birbirine bakıp sandalyelerini uzaklaştırdı.", "Yazın okunmamış. Garsona sormuşlar, o da “hesap istiyor” demiş."] },
    ],
    dedikodu: ["{ad} dün gece Maltepe tarafında bir merdivenden çıkmış. Saat dört, elinde bir karanfil.", "Turgay {ad} için “abimiz” demiş. Kızılay’da bunu duymayan kalmadı."],
  },
  {
    id: "cnk.telkoptu", tur: "bar", ad: "Tel Koptu", x: 57.6, y: 9.5, yer: "telkoptu", saat: [hm(18), hm(2)],
    karsila: [
      "Dershanenin altı. Yukarıda soru çözülüyor, aşağıda kimse cevap aramıyor.",
      "Duvarda kopmuş teller asılı, her birinin altında bir tarih. En yenisi dünden.",
      "Sahnede Başak var. Göz kırptı, akordu bozmadan.",
    ],
    isler: [
      { id: "eslik", ad: "Masaya vurarak eşlik et", dk: 40, enerji: 8, etki: "m7 so1",
        olur: ["Üç masa birleşti. Kimsenin adını bilmiyorsun, hepsiyle aynı nakarattasın.", "Avuçların kızardı. Karşındaki memur kravatını başına bağlamış, yarın dokuzda mesaisi var."] },
      { id: "saz", ad: "Duvardaki sazı iste", dk: 25, enerji: 6, zar: ["zihin", 6], etki: "m9 i3 zi3", olmazEtki: "m-2 zi2", biri: "cnk.basak",
        olur: ["Başak yerini verdi. İkinci parçada biri ışığı kıstı, bu iyiye işaretmiş.", "Çaldın. Sustun. Bir masa da sustu. Başak kulağına eğildi, “Yarın da gel,” dedi."],
        olmaz: ["Tel koptu. Bütün mekân ayağa kalktı alkışladı. Tarihi sen yazdın, duvara asıldı."] },
      { id: "dert", ad: "Bir öğrencinin tezini dinle", dk: 30, etki: "m3 zi2 v1",
        olur: ["Tarcan üç yıldır aynı bölümü yazıyormuş. İki saat anlattı, sonunda bölümü buldunuz.", "“Danışmanım emekli oldu,” dedi biri. Bir bardak daha geldi, yeni danışman sendin."] },
    ],
    dedikodu: ["{ad} dün gece dershanenin altındaymış. Üst kattakiler son soruyu ritimle çözmüş.", "Konur’da {ad} için masa ayırmışlar. Üstünde bir kopuk tel, bir çay."],
  },
  {
    id: "cnk.ikram", tur: "lezzet", ad: "İkramcı Yaşar", x: 48.5, y: 13.5, yer: "ikram", saat: [hm(11), hm(2, 30)],
    karsila: ["Bir dürüm istedin. Önüne beş tabak kondu. “Bunlar daha gelmeden,” dedi Yaşar.", "Ankara’da aç kalmak yetenek ister. Yaşar’ın arabasının yanında imkânsız."],
    isler: [
      { id: "durum", ad: "Soslu dürüm ye", dk: 20, tl: 12, kere: 2, etki: "t45 m3",
        olur: ["Sos dirseğine kadar indi. Peçete istedin, çiğ köfte geldi.", "Son lokmaya uzandın, tabağın altından bir tabak daha çıktı.", "Yaşar hesabı yazarken güldü. “Künefeyi saymadım, onu ben istedim.”"] },
      { id: "hayir", ad: "“Doydum” demeyi dene", dk: 10, zar: ["irade", 7], etki: "m6 i2 ir3", olmazEtki: "t20 m2",
        olur: ["Kararlı durdun. Yaşar elini kalbine koydu. “Kırk yılda üçüncüsün,” dedi, adını tahtaya yazdı.", "“Gerçekten doydum,” dedin. Sıradakiler sustu. Yaşar tabağı geri aldı, eli titriyordu."],
        olmaz: ["“Doydum” dedin. Yaşar bunu künefenin yanına ne içersin diye anladı.", "Ağzını açtın. Kapatırken içinde bir irmik helvası vardı."] },
      { id: "ikili", ad: "Celal’le ayaküstü ye", dk: 25, tl: 24, etki: "t45 m5 b4", biri: "cnk.celal",
        olur: ["Celal ezmeyi evrak gibi üç kopya istedi. Üçü de geldi.", "Celal bir lokmada mesaisini anlattı, öbüründe istifasını. Üçüncüde vazgeçti."] },
    ],
    dedikodu: ["{ad} Yaşar’ın arabasında ikinci tabağa geçmeden pes etmiş.", "{ad} gece yarısı Karanfil’de dürüm yerken görülmüş. Yanında dört boş tabak, bir dolu."],
  },
  {
    id: "cnk.oda", tur: "sahne", ad: "Mesai Sonrası Tiyatrosu", x: 63.5, y: 20.5, yer: "cnk.daire", saat: [hm(19, 30), hm(23)], gunler: PERDE, giris: 15,
    karsila: [
      "Evrak dairesinin toplantı salonu. Masalar kenara çekilmiş, bayrak perde olmuş, Sema Hanım bilet kesiyor.",
      "Dekor bir masa, bir mühür, bir de sandalye. Hepsinin altında demirbaş numarası yazılı.",
    ],
    isler: [
      { id: "izle", ad: "Oyunu izle", dk: 95, etki: "m7 zi2 v1",
        olur: ["Oyunun adı “Eksik Evrak”. İkinci perdede salonun yarısı kendi sırasını hatırlayıp ağladı.", "Celal bir memuru oynuyor. Hiç rol yapmıyor, o yüzden çok iyi.", "Finalde herkes imza attı. Sen de attın, sonra düşündün neye attığını."] },
      { id: "rol", ad: "Figüranlık iste", dk: 60, enerji: 8, zar: ["maske", 5], etki: "m9 i3 ma3", olmazEtki: "m-2 ma2", biri: "cnk.sema",
        olur: ["Üç dakika sırada bekledin, tek kelime etmedin. Eleştirmen “en sahici rol” yazdı.", "“Bugün git yarın gel,” dedin. Salon ayağa kalktı. Sema Hanım kuliste elini sıktı."],
        olmaz: ["Lafını unuttun. “Sistem gitti,” dedin. Salon rol sandı, Sema Hanım sanmadı."] },
    ],
    dedikodu: ["{ad} evrak dairesinde sahneye çıkmış. Dilekçesi hâlâ içerideymiş.", "Sema Hanım {ad} için “gelir” demiş. Sema Hanım kimse için öyle demez."],
  },
  {
    id: "cnk.kugular", tur: "koru", ad: "Kuğulu Park’ın korkuluğu", x: 109.4, y: 18.5, yer: "kugulu", saat: [hm(6), hm(23)],
    karsila: ["Siyah kuğu seni tanıdı. Belli etmedi, onların âdeti böyle.", "Korkuluk soğuk. Suyun üstünde bir tüy dönüyor, kimse acele etmiyor."],
    isler: [
      { id: "yem", ad: "Kuğulara marul at", dk: 15, tl: 3, saat: [hm(7), hm(19)], etki: "m4 v1",
        olur: ["Beyazlar kibarca aldı. Siyah olan yaprağı sana geri itti. Tadını beğenmedi.", "Bir çocuk sana ekmek vermemeyi öğretti. Tabelayı da o okudu, sen okumamıştın.", "Ördekler hepsini kaptı. Kuğular bunu yıllardır biliyormuş gibi baktı."] },
      { id: "otur", ad: "Ayşen Teyze’yle bankta sus", dk: 30, etki: "m5 b3 v1", biri: "cnk.aysen",
        olur: ["Yarım saat sustunuz. Kalkarken “Ne güzel konuştuk,” dedi.", "Ayşen Teyze kuğuların akrabalıklarını saydı. Siyah olan damatmış."] },
      { id: "foto", ad: "Yabancı bir çiftin fotoğrafını çek", dk: 10, saat: [hm(9), hm(20)], zar: ["karizma", 3], etki: "m4 i1", olmazEtki: "m1",
        olur: ["Tam bastığın an siyah kuğu kanat açtı. Çift fotoğrafa değil sana sarıldı.", "“Bir tane de siz,” dediler. Üçünüz aynı karedesiniz artık. Seni düğünde soracaklar."], olmaz: ["Fotoğrafta parmağın, bir ördek ve yarım bir damat var. “Çok doğal,” dediler."] },
    ],
  },
  {
    id: "cnk.matine", tur: "sinema", ad: "Lacivert Sineması", x: 97, y: 9.5, yer: "cnk.sinema", saat: [hm(14), hm(23, 30)], giris: 12,
    karsila: ["Koltuklar kadife, yaylar meraklı. İlhan Bey makine dairesinden el salladı.", "Salonda yedi kişisiniz. İlhan Bey yine de ışığı bütün salon için kıstı."],
    isler: [
      { id: "matine", ad: "Matineye gir", dk: 110, saat: [hm(14), hm(18)], etki: "m5 e6",
        olur: ["Film güneşliydi. Çıktın, Tunalı’da kar. Bir süre hangisinin içinde olduğunu düşündün.", "Arka sırada bir memur uyuyor. Horultusu filmin müziğine uydu, kimse uyandırmadı."] },
      { id: "suare", ad: "Son seansa kal", dk: 120, saat: [hm(20), hm(23, 30)], etki: "m7 zi1",
        olur: ["Jenerik bitene kadar kalktınız mı diye baktın. Kimse kalkmadı. İyi seyirciymişsiniz.", "Son sahnede film koptu. İlhan Bey sonunu mikrofondan anlattı, filmden güzeldi."] },
      { id: "makine", ad: "Makine dairesine çık", dk: 45, etki: "m6 b4 zi2", biri: "cnk.ilhan",
        olur: ["İlhan Bey bobinleri ezbere bilir. “Bu öpüşme tam kırk bir kare,” dedi. Saydınız, kırk bir.", "Küçük pencereden salona baktınız. İlhan Bey filme değil, yüzlere bakıyormuş yıllardır."] },
    ],
    dedikodu: ["{ad} Lacivert’in son seansından çıkıp Tunalı’yı baştan yürümüş. Filmi bitirememiş.", "İlhan Bey {ad} için ışığı on saniye geç yakmış."],
  },
];
