// What a morning can be given to by whoever has an evening to get through; why a night was lost, as far as anybody can tell; what is carried out of
// a flat under an arm, and the morning after there is nothing left to carry; a night on a chair in a corridor. How it goes is in sim/body/sabah.ts; the
// small letters behind a way are those of sim/body/habit.ts. It comes after the first screen (core/late.ts).
import type { Tale } from "../crime/nizam.ts";

/** Ten things to mean of a morning: what it is called, what it is good for, and what comes of it there and then. */
export const NIYET: Record<string, { ad: string; ne: string; oldu: string }> = {
  yuru: { ad: "Kıyıda yürü", ne: "yarım saat", oldu: "Kıyıda yarım saat. Martılar seni tanımadı; bugün bu iyi geldi." },
  sessiz: { ad: "Telefonu çekmeceye koy", ne: "akşam sessiz olur", oldu: "Telefon çekmecede. Elin üç kere cebine gitti, cep şaşırdı." },
  cuzdan: { ad: "Cüzdanı evde bırak", ne: "akşam alması pahalı", oldu: "Cüzdan masada, sen kapıdasın. Cebinde anahtar, bir de katlanmış peçete." },
  yaz: { ad: "Akşamı kâğıda yaz", ne: "açlık, öfke, yalnızlık, yorgunluk yarıya iner", oldu: "\"Yedide ye, dokuzda ara, on birde yat.\" Kâğıt buzdolabında; buzdolabı da okudu." },
  gunaydin: { ad: "Birine günaydın yaz", ne: "bugün yalnız sayılmazsın", oldu: "{kim} bir güneş yolladı. Güneşin gözlüğü vardı." },
  kahvalti: { ad: "Oturup kahvaltı et", ne: "tok çıkarsın", oldu: "Yumurta, çay, iki dilim; oturarak. Sandalyeler bunu unutmuş." },
  yol: { ad: "Başka yoldan git", ne: "bugün hiçbir köşe çağırmaz", oldu: "Bir sokak yukarıdan gittin. Dört dakika uzun; dört dakikada bir şey olmadı, güzeldi." },
  nefes: { ad: "Beş dakika otur", ne: "bedava", oldu: "Dörde kadar aldın, dörde kadar verdin. Üçüncüde aklın bakkala gitti; döndü." },
  sil: { ad: "Kupon uygulamasını sil", ne: "akşam eline gelmez", oldu: "Sildin. Parmağın boş yere üç kere dokundu; boş yer buna alışkın değildi." },
  dok: { ad: "Evde kalanı dök", ne: "üstündeki de gider", oldu: "Lavabo aldı. Lavaboya bir şey olmadı; o öyle bir lavabo." },
};
export const NIYET_AYNI = "Üç sabahtır aynı niyet. Niyet de alışıyor: yarısı kaldı.";
/** Said on the first mornings of it, so that it is known that a morning can be used. */
export const NIYET_HATIRLAT = ["Bugünün bir niyeti olsun: Defter › Cep › Alışkanlıkların. Öğlene kadar.", "Akşam daha uzakta. Bugün neyi başka yapacaksın? Alışkanlıkların sayfasında üç şey var."];
export const NIYET_SOR = "Akşam uzak görünüyor; değil. Bugün neyin farklı olsun?";
/** How the day is going to go, in a line. */
export const EGRI = { tepe: "Tepesi {saat} civarı.", dalga: "Dalgadır: on beş dakikada kabarır, kendi iner.", duz: "Bugün denizde kıpırtı yok." };

/** Why, as far as anybody can tell: read the morning after, and never as a reproach. */
export const NEDEN = {
  ac: "açtın", kizgin: "kızgındın", yalniz: "yalnızdın", yorgun: "yorgundun",
  istek: "İçindeki ses yüz üstünden {n} idi",
  yer: "Yolun iki kere aynı köşeden geçti",
  cevap: "O bahaneye bir cevabın yoktu",
  sinav: "{n}. geceydi; o gecelerin kendi lafı vardır",
  niyet: "Sabah bir niyetin yoktu",
  kimse: "Kimse bilmiyordu",
  para: "Cebinde para vardı, planda yoktu",
  iyi: "Dayandığın {n} gece duruyor; onlar sayılmış gecelerdir",
};

/** Out of the door with it. */
export const SATIS = [
  "{n} kucağında, merdiven uzun. Aşağıda biri \"hayırlı olsun\" dedi; taşınıyorsun sandı.",
  "{n} de gitti. Alan adam pazarlık etmedi; pazarlık etmeyen adam iyi bir şey almıştır.",
  "{n} kapıdan çıkarken duvara değdi. Duvarda bir iz kaldı; evde kalan en yeni şey o.",
  "{n} için teşekkür ettiler. Sen de ettin. Neye ettiğini yolda düşündün.",
];
/** And one morning there is nothing left to say no with. */
export const DIP: Tale = {
  id: "dip", text: "Sabah. Duvarda televizyonun yeri, yerde halının yeri, masada üç zarf. Ev senden önce boşalmış. Bunun altı bodrum; orada da kiracı var.",
  ways: [
    ["Telefonu aç, ilk çıkana söyle", null, "\"Alo?\" dedi {kim}. Bir süre konuşmadın. \"Neredesin?\" dedi. \"Evde.\" \"Geliyorum,\" dedi. Geldi, oturacak yer aradı, yere oturdu.", "m6 !soyledi"],
    ["Köşe Han'a yürü, sıraya gir", null, "Sıra yoktu. \"Saat kaçtan beri uyanıksınız?\" dedi kapıdaki. Kaç gün dediğini yazdı, bir randevu verdi, bir de su.", "m5 !basvur"],
    ["Perdeyi kapat", null, "Perde yoktu; onu da götürmüşsün. Güneş geldi, oturdu karşına.", "m-6"],
  ],
};

/** The telephone in the middle of a night, about somebody else. */
export const NOBET: Record<"ara" | "koridor" | "otomat" | "doktor" | "sabah", Tale> = {
  ara: {
    id: "ara", text: "Saat 01:20. \"{ad} için arıyorum,\" dedi bir ses. \"Yakını mısınız? Telefonunda son aranan sizsiniz.\" Arkada bir sedye tekerleği dönüyor. Acildelermiş.",
    ways: [
      ["Git", null, "Ceketi ters giydin, kapıda düzelttin. Acilin ışığı geceyi tanımıyor.", "e-14 !nobet"],
      ["Ailesini bul, haber ver", null, "Annesi ikinci çalışta açtı; hiç uyumamış gibi. \"Geliyoruz,\" dedi. Kapattıktan sonra bir süre telefona baktın.", "m-3 y2 l5"],
      ["Telefonu yüzüstü çevir", null, "Çevirdin. İçinden biri, \"sen onun gibi değilsin,\" dedi. Sormamıştın.", "m-7 y-2 l-15 k8"],
    ],
  },
  koridor: {
    id: "koridor", text: "Koridorda dört sandalye var, üçü kırık. Dördüncüde bir baba uyuyor; elinde bir çift küçük terlik değil, büyük terlik. Oğlu kırk yaşındaymış.",
    ways: [
      ["Yanına, yere otur", null, "Yer soğuktu, duvar da. Adam uyanınca sana yer açtı; ikiniz bir sandalyeye oturdunuz. Hesap tutmadı ama oturdunuz.", "m3 y2"],
      ["Duvardaki yazıyı oku", null, "\"Sessiz olunuz.\" Altına biri kurşun kalemle \"oluyoruz\" yazmış.", "m2"],
    ],
  },
  otomat: {
    id: "otomat", text: "Saat üç. Otomat parayı aldı, çayı vermedi. Arkandan geçen hemşire yumruğunu gösterdi: \"Şuradan. Bir kere, sert değil.\"",
    ways: [
      ["Vur", ["beden", 2], "İki çay düştü. Birini babaya götürdün. \"Parası?\" dedi. \"Otomat ısmarladı,\" dedin.", "m5 p-2 y1", "Otomat sustu. Hemşire geçerken tek parmağıyla dokundu; çay geldi, üstelik şekerli.", "m2 p-2"],
      ["Boş ver, su iç", null, "Musluktan içtin. Aynada biri vardı, saçı seninki gibiydi. Baktınız.", "k-6 m-1"],
    ],
  },
  doktor: {
    id: "doktor", text: "Doktor eldivenini çıkarırken geldi. \"Uyandı,\" dedi. \"Önce su istedi, sonra telefonunu, sonra sizi.\" Sıranın önemi yokmuş gibi söyledi; vardı.",
    ways: [
      ["\"Bir daha olur mu?\"", null, "\"Olur,\" dedi. \"Yanında biri olursa daha az olur.\" Bunu reçeteye yazmadı, ama kalemi elindeydi.", "k-5 y1"],
      ["\"Girebilir miyim?\"", null, "\"Beş dakika.\" Beş dakika bir hastanede uzun bir süredir; saatine bakan yoktu.", "m2 l4"],
    ],
  },
  sabah: {
    id: "sabah", text: "{ad} gözünü açtı, seni gördü, bir daha kapattı. Yüzü bir aynaydı; içinde sen de vardın. Dışarıda bir çöp kamyonu geri geri geliyor, kimse kızmıyor.",
    ways: [
      ["Elini tut", null, "Tuttun. \"Saat kaç?\" dedi. \"Sabah,\" dedin. Uzun zamandır kimse ona bu haberi vermemiş.", "m4 y4 l14 !ayna"],
      ["\"Perşembe sekizde bir sandalye var\"", ["karizma", 5], "\"Sandalye rahat mı?\" dedi. \"Değil,\" dedin. Güldü; serumun hortumu da güldü. Perşembe geldi.", "m6 y4 l16 !ayna !perse", "\"Bakarız,\" dedi. Bakarız, bu mahallede üçe ayrılır; bu ikincisiydi.", "m2 y3 l8 !ayna"],
      ["Hiçbir şey deme, otur", null, "Oturdun. O uyudu. Sen de uyudun; hemşire ikinizin üstünü birden örttü.", "m3 y3 l12 !ayna"],
    ],
  },
};
/** What comes four days later. */
export const NOBET_SON = ["O gece için bir şey yazacaktım. Yazdım, sildim. Sağ ol işte.", "Annem sana dolma yapmış. Yirmi kişilik. Annem öyle teşekkür eder."];
/** And the other way round: whoever has slept on the chair outside one's own door. */
export const BEKLEYEN = "Koridordaki sandalyede {kim} uyuyakalmış; ceketi senin üstünde. ";
/** Asked for help before anybody asked for them. */
export const KORUMA = "Memur dosyaya baktı, tarihe baktı: başvurun ondan önceymiş. Satırın üstünü çizdi. \"Doktorun beklesin,\" dedi, \"biz beklemeyelim.\"";

/** What stands on the other side of the table when it is had out: the words come along the pavement. What is true today comes as well. */
export const YUZLES = {
  ad: "Yüzleş", not: "on altı saniye, parmakla ya da ok tuşlarıyla",
  basla: "Gece, kaldırım, sen. Laflar karşıdan gelir; yol ver. Işıklı pencereler nefestir. Bugün doğru olan ne varsa altın renginde gelir: al.",
  iyi: "Karşıya geçti. Arkasından baktın; yürüyüşü seninkine benziyordu.",
  kotu: "Omzuna çarpa çarpa geçtiler. Sokak bitti, laf bitmedi.",
  temiz: "Tek laf omzuna değmedi. Sokağın sonunda dönüp baktın: kimse yoktu.",
  inat: "İyi yürüdün; o da inatçı çıktı. Yarın aynı sokaktan bir daha geçersiniz.",
};
/** The things that may be true of a day, as short as they can be said. */
export const DOGRU: Record<string, string> = { is: "Bugün çalıştın", konus: "Biriyle konuştun", tok: "Karnın tok", adim: "Bedeni yordun", bilen: "Bilen var", gun: "{n} gün oldu", niyet: "Niyetin vardı", kendin: "Kendine vakit ayırdın" };
