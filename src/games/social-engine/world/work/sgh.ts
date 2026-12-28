// SGH, the school of economics in Warsaw, as somebody from Daramcık comes to it: the letter, the desk of the students' office, what a lecture begins and ends
// with, four clubs of its own, the glass pyramid in winter and the grass in May; and, back at home, what a foreign degree goes through before it is one. The
// rules are in sim/work/sgh.ts, the lessons in sim/work/school.ts. The people are Mokotów's (world/areas/varsova/mokotow), all of them grown up.
import { DAY, dateOfDay, dayOf } from "../../core/time.ts";
import type { Kampus } from "./bogazici.ts";

// ---- its calendar ----------------------------------------------------------------------------------------------------------------------------------
/** The game day of a date: `dateOfDay` the other way round. */
const gunu = (y: number, mo: number, d: number): number => {
  const Y = y - (mo <= 2 ? 1 : 0);
  return 365 * Y + Math.floor(Y / 4) - Math.floor(Y / 100) + Math.floor(Y / 400) + Math.floor((153 * (mo > 2 ? mo - 3 : mo + 9) + 2) / 5) + d - 1 - 736742;
};
/** The term that begins next, or began less than three weeks ago: the first of October or the twentieth of February. */
export function donemBasi(m: number): number {
  const g = dayOf(m), y = dateOfDay(g).y;
  for (const [yil, mo, d] of [[y, 2, 20], [y, 10, 1], [y + 1, 2, 20]]) {
    const b = gunu(yil, mo, d);
    if (b >= g - 21) return b * DAY;
  }
  return m;
}
const TATIL: [number, number][] = [[1, 1], [1, 6], [5, 1], [5, 3], [8, 15], [11, 1], [11, 11], [12, 25], [12, 26]];
/** Whether Poland is at home on a day: the feasts with a date, Easter Monday and the Thursday sixty days after Easter, and between Christmas and New Year. */
export function plTatil(gun: number): boolean {
  const { y, mo, d } = dateOfDay(gun);
  if (TATIL.some(([a, b]) => a === mo && b === d) || (mo === 12 && d >= 22) || (mo === 1 && d === 2)) return true;
  const pazar = paskalya(y);
  return gun === pazar + 1 || gun === pazar + 60;
}
/** The day Easter falls on, by the calendar of Gauss, as Meeus writes it down. */
export function paskalya(y: number): number {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, e = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30,
    f = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - e - (c % 4)) % 7, n = e + f - 7 * Math.floor((a + 11 * e + 22 * f) / 451) + 114;
  return gunu(y, Math.floor(n / 31), (n % 31) + 1);
}

// ---- what is said ----------------------------------------------------------------------------------------------------------------------------------
export const SGH_SOZ = {
  ad: "SGH Varşova Ekonomi Okulu",
  sub: [
    "Tepede camdan bir piramit var. Yağmurda hocadan yüksek ses çıkarıyor.",
    "Salonun adı Paraşüt. Bugüne kadar yere düşen yalnız notlar.",
    "Merdivenler geniş yapılmış. Herkes aynı anda geç kalıyor.",
    "Kapı ağır, tavan yüksek, ses kısık. İçerideki herkes bir şeyi yetiştiriyor.",
  ],
  tanit: "Dersler İngilizce, kantin Lehçe, dedikodu iki dilde.",
  basvur: "Diploman tarandı, çevrildi, mühürlendi, bir daha tarandı. Dosya Varşova yolunda. Cevap iki üç haftaya gelir.",
  kabul: "SGH: Kabul edildin. Management, İngilizce, altı dönem. İlk dönem {t}. Sırası şöyle: Rüzgâr Turizm’den uzun kalış vizesi, uçak, okulun kapısında kayıt. Mektubu katlama, onu da soruyorlar.",
  gec: "SGH: Kabul yazının süresi doldu. Seni unutmadık, dosyan duruyor. Yeniden başvurman bir imza.",
  ofis: { baslik: "Öğrenci İşleri", kapali: "Kapalı. Hafta içi 10:00–15:00. Kapıda bir saksı bekliyor.", not: ["Pani Grażyna salı günleri gülüyor. Bugün salı.", "Pani Grażyna salı günleri gülüyor. Bugün salı olmadığını hatırlattı."] },
  kayit: "Öğrenci kartın hazır. Adının üç harfi doğru. Gerisi için form var, formun da formu var.",
  harc: "Harç yattı: {t}. Makbuzu ikiye böldüler, büyük yarısı onlarda kaldı.",
  harcGeldi: "Pani Grażyna: {n}. dönemin harcı {t}. Son gün {g}. Okulun kapısından ya da telefonundan yatır, makbuzu atma.",
  dondu: "Pani Grażyna: Harç gelmedi, kaydın dondu. Ben kızgın değilim, sistem kızgın. Yatırınca ikimiz de geçeriz.",
  acildi: "Harcın yattı, kaydın açıldı. Pani Grażyna bir çikolata gösterdi, kendi yedi.",
  kurs: ["Hoca altı kelimeyi koroya söyletti. Sen bas partisindeydin, üçü kaldı.", "Lehçe kursunda sıra sana geldi. “Szczęście” dedin, camdaki kuş kalktı, hoca alkışladı.", "Tahtada yedi hâl var. Bugün ikisiyle tanıştınız, biri el sıktı."],
  bitti: "Diplomanı Paraşüt Salonu’nda verdiler. Işık tepeden indi, adını yine üç harf doğru okudular. Alkış tamdı.",
};
/** What a lesson begins with (after the name and a colon) and ends with. */
export const SGH_DERS = {
  giris: [
    "hoca İngilizce başladı, projektöre Lehçe kızdı, sınıftan İngilizce özür diledi",
    "bugünkü vaka bir mobilya firması. Vidası eksikmiş, sınıfın da yarısı",
    "grup ödevi: dört ülke, dört saat dilimi, bir sunum, sıfır cevap",
    "piramitten ışık indi, herkes üç dakika önemli biri gibi oturdu",
    "yoklama kâğıdı dolaştı. Otuz kişi, kırk iki imza",
  ],
  cikis: [
    "“Sorusu olan?” Kimsenin yoktu. Hoca rahatladı, siz de",
    "Bugün öğrendiğin: her şey bir süreçtir. Öğlen çorba kuyruğu da",
    "Tabloda bir hücre kırmızı kaldı. Hoca onu ibret olsun diye sildirmedi",
    "Strateji dersi bitti, herkes aynı kapıdan çıkmaya çalıştı",
    "Son slaytta “Teşekkürler” yazıyordu. En çok not alınan slayt o oldu",
  ],
};
/** The sibling student: whoever of those nearby the school puts at one's side on the first day. */
export const KARDES: Record<string, string> = {
  "mok.kerem": "Hoş geldin, ben Kerem. Okul beni sana kardeş öğrenci yazdı. Büyük binayı müze sanıp geçme, okul o. Ben üç kere geçtim",
  "mok.zuza": "Hej, ben Zuza, kardeş öğrencin. Yirmi kavanozum var, ikisi senin. Haritayı da anlatırım, önce kavanoz",
  "mok.lan": "Merhaba, ben Lan. Kardeş öğrenci listesinde adın bana düştü. Kartını kaybetme, ikincisi üç imza",
  "mok.kuba": "Kuba ben, kardeş öğrencin. Gündüz geç cevap veririm. Gece barda ararsan hemen",
};
export const SGH_TANISMA = [
  "Ben, amfide arkandaki. Ödeve üçüncü kişi lazım. İkincisi ben, birincisi de ben",
  "Numaranı yoklamadan aldım. Yazını okuyabiliyor musun? Ben benimkini okuyamıyorum",
  "Süt barında yer tuttum. Çorba beş, sohbet bedava. Tabağını kendin götürüyorsun",
  "Yarınki salon değişmiş. Kapıda yazmıyor, ben temizlikçiden öğrendim. Sen de benden öğren",
];
/** Four tables under the pyramid. Every fourth meeting is an evening of its own. */
const KULUPLER: Kampus["kulupler"] = [
  { id: "girisim", ad: "Girişim Kulübü", nitelik: "zihin", not: "Masada bir limonata sürahisi, yanında bir kâğıt: “Kurucu ortak aranıyor. Bardağı kendinden.”",
    toplanti: ["Fikir: kavanoz taşıyan otobüs. Anneler ilk günden kuyruğa girdi, sermaye turşuyla ödendi.", "İş planının ilk sayfası bitti. İkinci sayfası da ilk sayfa, daha koyu harfle.", "Beyin fırtınası yaptınız. Geriye üç şemsiye, bir fikir kaldı. Fikir şemsiyeydi."],
    gece: "Yatırımcı gecesi", olur: "Üç dakika konuştun, yatırımcı iki dakika sustu, sonra kartını verdi. Kartı bütün kulüp sırayla tuttu.", olmaz: "Yatırımcı “Rakibiniz kim?” diye sordu. “Uyku,” dedin. Güldü, kartı cebinde kaldı. Kurabiyeler güzeldi." },
  { id: "sofra", ad: "Yabancılar Sofrası", nitelik: "karizma", not: "Masada on dört küçük bayrak, bir büyük tencere. Tencere kimin, üstlenen yok.",
    toplanti: ["Herkes kendi mantısını getirdi. Dört ülke “bizimki asıl” dedi, dördü de bitti.", "Yirmi dilde “şerefe” öğrendin. On dokuzunu aynı gece geri verdin.", "Çay demledin. Biri süt sordu. Kulüp bu konuda tutanak tuttu."],
    gece: "Dünya gecesi", olur: "Masalar birleşti, müzik on kere ülke değiştirdi. Son halayda dört kıta vardı, mendil çorba peçetesiydi.", olmaz: "Mercimek dibini tuttu, yangın alarmı öttü. Avluda otuz ülke, tek battaniye. En çok o gece konuşuldu." },
  { id: "kosu", ad: "Koşu Takımı", nitelik: "beden", not: "Masada kimse yok. Kâğıtta yazıyor: “Koşuyoruz, yetiş.”",
    toplanti: ["Pole Mokotowskie’de üç tur. İkincisinde yetmişlik bir amca sizi geçti, selam verdi.", "Eksi altıda koştunuz. Kirpikler dondu, sohbet donmadı.", "Isınma yarım saat, koşu on dakika. Soğuma süt barında, iki saat."],
    gece: "Vistül yarışı", olur: "Köprüde bando çaldı, son kilometrede yalnız kalbin. Madalya bisküviye benziyor, yine de sakladın.", olmaz: "On yedide kaldın. Folyoya sardılar, eline çay verdiler. Bitirenler seni kıskandı." },
  { id: "radyo", ad: "Öğrenci Radyosu", nitelik: "irade", not: "Masada bir mikrofon, üstünde çorap. Çorap filtreymiş.",
    toplanti: ["Gece yayını. Dinleyici on bir kişi, dokuzu stüdyoda.", "Haberlerde “źdźbło” çıktı. Sustun, şarkıya girdiler.", "Kayıt cihazı bir saat boşluğu kaydetmiş. Haftanın en çok dinleneni o."],
    gece: "Sabaha kadar yayın", olur: "Dörtte bir taksici aradı, hayatını anlattı. Kimse şarkıya girmedi.", olmaz: "Üçte sesin gitti. Yayın iki saat öksürükle sürdü, dinleyiciler ıhlamur tarif etti." },
];
const kis = (m: number): boolean => ((mo) => mo >= 11 || mo <= 3)(dateOfDay(dayOf(m)).mo);
export const SGH_KAMPUS: Kampus = {
  k: "sgh:", okul: "sgh.", semt: "mokotow", on: "mok.", sinif: ["mok.kerem", "mok.zuza", "mok.lan", "mok.kuba"], cimde: ["mok.defne", "mok.patrycja"], kulupler: KULUPLER,
  senlik: {
    gun: 12, baslik: "Juwenalia", not: "Şehrin anahtarı üç günlüğüne öğrencilerde. Kilidi bulan çıkmadı.",
    olur: [
      "Kostümlü yürüyüş okuldan çıktı. Sen kavanoz oldun, yanındaki turşu. Şehir pencereden el salladı.",
      "On bin kişi aynı şarkının aynı yerini yanlış söyledi. Şarkıcı sizinkini beğendi, ikinci sefer o da öyle söyledi.",
      "Sosis kuyruğunda iki hoca vardı. Kostüm sanıldılar, alkışlandılar, selam verdiler.",
    ],
  },
  cim: (m) => kis(m)
    ? { baslik: "Piramidin altında", not: "Kaloriferin dibi boşsa otur. Çay senden.", bos: "Tanıdığın kimse yok daha. Bir öğrenciyle tanış ya da derse gir; kaloriferin dibi kalabalıklaşır.", yer: "Kaloriferin dibindeki yeri atkısıyla tutmuş.", otur: [
      "{n} ile kaloriferin dibine oturdunuz. O yer bir kapılırsa akşama kadar verilmez.",
      "Dışarısı eksi dokuz. {n} “Bu daha sonbahar,” dedi. Takvimi göstermedi.",
      "{n} termosu açtı. Kapağından içtiniz, sırayla, saygıyla.",
    ] }
    : { baslik: "Parkta, çimde", not: "Pole Mokotowskie okulun hemen yanında. Kim müsaitse yanına çök, çay senden.", bos: "Tanıdığın kimse yok daha. Bir öğrenciyle tanış ya da derse gir; çim kalabalıklaşır.", yer: "Çimde yanındaki yeri ceketiyle tutmuş.", otur: [
      "{n} ile çime oturdunuz. Çim ıslaktı. Bütün park biliyordu, kimse kalkmadı.",
      "{n} sınavı anlattı, sen de. Yarım saat sonra anladınız, ayrı sınavlarmış.",
      "Güneş çıktı, park aynı anda montunu çıkardı. {n} “Nisan,” dedi, açıklaması buydu.",
      "{n} bir kavanoz çıkardı. Kapağı yan gruptan üç kişi açtı, üçü de oturdu.",
    ] },
  ders: [
    "{n} formülü peçeteye yazdı. Peçete sınava giremedi, siz girdiniz.",
    "Kütüphanede fısıldayarak tartıştınız. En sessiz kavganızdı, soru çözüldü.",
    "Bir saat, üç konu. {n} dördüncüsüne “hoca da bilmiyor” dedi, haklıydı.",
  ],
  yuru: "Parkı dolaşın · bir saat",
  yuruyus: [
    "{n} ile parkı turladınız. İkinci turda eldiveninin teki ondaydı, üçüncüde elin.",
    "Morskie Oko’nun merdiveninde durdunuz. Göl küçük, sessizlik büyük. {n} omzuna yaslandı.",
    "Puławska boyunca yürüdünüz. Üç tramvay geçti, üçüne de binmediniz.",
  ],
  gece: [
    "{n} kapıyı kapattı, kaloriferi açtı, az sonra ona gerek kalmadı. Prezervatif cüzdandaydı, kahkaha ikinizde. Sabah buz pencerenin dışındaydı.",
    "Film Lehçe, altyazı İngilizceydi. On beşinci dakikada ikisini de bıraktınız. Sabah {n} senin kazağını giymişti, geri istemedin.",
    "Yatak doksan santim, şikâyet eden yok. Sabah {n} yorganın tamamındaydı, kahveyi yatağa sen getirdin.",
  ],
};
/** A degree from abroad, before the council in Ankara has said that it is one. */
export const DENKLIK = {
  baslik: "Denklik", not: "Diploman Varşova’da diploma. Türkiye’de iş isterken YÖK’ün kâğıdını da sorarlar.",
  yolla: "On dört belge, üç tercüme, bir apostil. Dosya YÖK’e gitti. Sistem “alındı” dedi, kimin aldığını yazmadı.",
  eksik: "YÖK: Dosyanda eksik var: {x}. Tamamlayınca sıran korunur. Sıranın kaçıncı olduğu gizlidir.",
  eksikler: ["ders içeriklerinin tercümesi", "pasaportun boş sayfaları", "not sistemini açıklayan yazının açıklaması", "giriş çıkış dökümünün ıslak imzalısı"],
  tamam: "Eksik belge gitti. Yanına “başka eksik yoktur” diye bir kâğıt koydun. Onu da dosyaladılar.",
  cikti: "YÖK: Denkliğin çıktı. Diploman artık Türkiye’de de diploma. Altı dönem orada okudun, yedincisini burada bekledin.",
  ister: "diplomanın denkliğini istiyor",
};
