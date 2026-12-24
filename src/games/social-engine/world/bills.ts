// What comes through the letter box and out of the account month by month: what a kilowatt hour and a cubic metre cost, what a line into the
// house costs, the memberships nobody remembers taking out, what a credit card asks for its patience, and the words all of it is said in.
// Where the numbers come from stands at the end of docs/social-engine/PAKETLER.md. It comes after the first screen (core/late.ts).

/** Lira of its own day for a kilowatt hour at home, taxes and all, every half year from 2018 on; and in 2017. After the last of them it goes
 *  up with everything else. */
export const POWER = { y17: 0.412, h: [0.465, 0.541, 0.555, 0.647, 0.71, 0.73, 0.796, 0.916, 1.457, 1.79, 1.75, 1.5, 1.5, 2.07, 2.33, 2.59] };
/** And for a cubic metre of water, with what it costs to take it away again. */
export const WATER = { y17: 4.6, h: [4.4, 4.4, 4.4, 4, 4.4, 4.8, 5.2, 5.6, 7.2, 9.3, 12, 17.4, 23.7, 32.3, 40, 48] };
/** A cut is lifted when all of it has been paid, and this. */
export const REOPEN = { el: 13, su: 11, net: 0 } as const;
/** The line into the house: what a month of it costs, and for how many months one gives one's word. */
export const LINES: Record<string, { name: string; price: number; not: string }> = {
  ev: { name: "Ev interneti", price: 65, not: "Yirmi dört ay söz. Modem emanet, kablosu kısa." },
  hizli: { name: "Hızlı ev interneti", price: 95, not: "\"Yüze kadar\" diyorlar. O kadar'ın içinde sıfır da var." },
};
export const PROMISE = 24;
/** For every month of the promise that is left. */
export const BREACH = 9;

/** Memberships: the first month is free, and that is the trick. */
export const CLUBS: Record<string, { name: string; price: number; not: string; idle: string }> = {
  perde: { name: "Perde · dizi ve film", price: 16, not: "Akşam evdeyken açılır, moralini toplar. İnternet ister.", idle: "Perde bu ay hiç açılmadı. {tl} yine de perdeyi çekti." },
  kulak: { name: "Kulak · müzik", price: 15, not: "Yürürken, vapurda, işe giderken çalar.", idle: "Kulak bu ay hiç çalmadı. {tl} sessizce gitti." },
  bulut: { name: "Bulut · fotoğraf deposu", price: 3, not: "Dört fotoğrafın duruyor. Üçü bulanık.", idle: "Bulutta yeni bir şey yok. Hava kapalı, {tl}." },
  sandik: { name: "Sandık · ayın kutusu", price: 45, not: "Her ay bir kutu gelir. İçinde ne var, onlar da bilmiyor.", idle: "Sandık geldi: üç örnek krem, bir broşür. {tl}." },
};
/** What the box of the month has in it. */
export const BOXES = ["Bir mum, bir defter, \"kendine iyi davran\" yazan bir kart. Kart en işe yarayanı.", "Üç çorap. Üçü de sol.", "Baharat seti. Birinin adı yok, kokusu var.", "Mini bir sukulent. Yolda ölmüş, ama kibarca.", "Bir yapboz, bin parça. Dokuz yüz doksan yedisi içinde.", "Lavanta. Hangi biçimde olduğunu anlamak iki gün sürdü."];
/** Three times they ask, and are hurt a little more each time. */
export const LEAVE = ["Gitmek istediğine emin misin?", "Bizsiz akşamları nasıl geçireceksin?", "Peki. Biz de seni hiç sevmemiştik."];

/** The month the letters come on: read, and by when. */
export const SAID = {
  el: ["Elektrik okundu: {n} kWh, {tl}. Son ödeme {gun}.", "Sayaç {n} yazmış, sen de {tl} yazacaksın. Son ödeme {gun}.", "Elektrik faturası {tl}. {n} kWh. Buzdolabı da bir insan kadar yaşıyor. Son ödeme {gun}."],
  su: ["Su faturası: {n} m³, {tl}. Son ödeme {gun}.", "Su {tl}. {n} metreküp; damlayan musluk da dahil. Son ödeme {gun}."],
  net: ["İnternet faturası {tl}. Son ödeme {gun}.", "İnternet {tl}. Hız geldiği kadar, fatura tam. Son ödeme {gun}."],
  gec: ["{ad} faturasının günü geçti: {tl}. Yirmi gün içinde ödenmezse kesilir.", "{ad} için ikinci kâğıt geldi. Bu sefer rengi kırmızı: {tl}."],
  kes: { el: "Elektriğin kesildi. Sayaca bir mühür taktılar, üstünde senin adın.", su: "Suyun kesildi. Musluk bir kere öksürdü, sustu.", net: "İnternetin kesildi. Modemin tek ışığı yanıyor, o da kırmızı." },
  ac: { el: "Elektrik açıldı. Buzdolabı derin bir nefes aldı.", su: "Su açıldı. İlk bardak kahverengi, gelenektir.", net: "İnternet geldi. Telefonun üç yüz bildirimi birden hatırladı." },
};
export const NAMES = { el: "Elektrik", su: "Su", net: "İnternet" } as const;

// ---- the card ----------------------------------------------------------------------------------------------------------------------------------
/** The highest interest a card may ask a month, in per cent, every half year from 2018 on; and in 2017. */
export const CARD_RATE = { y17: 1.84, h: [1.84, 2.1, 2.15, 1.8, 1.35, 1.4, 1.87, 1.95, 1.8, 1.6, 1.36, 3, 4, 4.25, 3.8, 3.4] };
export const CARD = {
  hazir: ["Kart limitiniz hazır: {tl}. Hayırlı olsun demiyoruz, siz bilirsiniz.", "Adınıza ayrılmış bir kart var, limiti {tl}. Zarfın içinde bir de teşekkür mektubu; daha bir şey yapmadın."],
  dokum: ["Kart ekstren: {tl}. En az {az}, son gün {gun}.", "Ekstre geldi: {tl}. Altında ince harfle \"asgari {az}\" yazıyor, kalınını görmezden gelme. Son gün {gun}."],
  gecti: ["Kartın asgarisi de ödenmedi. Banka nazik bir mesaj attı; nazikliği de faize dahil.", "Kart borcunun günü geçti. Bankadan bir numara arıyor, açınca müzik çalıyor."],
  kapandi: "Kartın kullanıma kapandı. Kasiyer makineye baktı, makine kasiyere.",
  takip: "Kart borcu avukata gitti: {tl}. Banka artık mektupla konuşuyor.",
  artti: "Kart limitin {tl} oldu. Kimse istemedi; banka seni düşünüyormuş.",
};

// ---- for old age, and in gold --------------------------------------------------------------------------------------------------------------------
export const NEST = {
  otomatik: "Maaşından yüzde üç bireysel emekliliğe ayrıldı. Devlet dörtte birini ekliyor. İki ay içinde \"istemem\" dersen paran geri gelir.",
  ayrildi: "Bireysel emeklilikten çıktın. Devletin payından sana kalan {pay}, toplam {tl} hesabında. Emeklilik bir süre daha emekli olmayacak.",
};
/** The gold day: who asks, how it is said, and what is said over tea when it comes round. */
export const GUN = {
  davet: ["{n} çayını koydu, sesini alçalttı: \"Altın günü kuruyoruz. On kişiyiz, ayda bir çeyrek. Sırası gelen dokuz çeyreği alır. Sen de gir, elin para tutsun.\"", "\"Bankaya güven, bize de güven,\" dedi {n}. \"Ayda bir çeyrek getirirsin, bir ay dokuzunu birden alırsın. Böreği ben yapıyorum.\""],
  girdi: "Kura çekildi. Sana {k}. ay çıktı. {n} kâğıdı katlayıp tuzluğun altına koydu; resmî yer orası.",
  hayir: "\"Olsun,\" dedi {n}. \"Kapı açık. Börek kapalı.\"",
  gunu: ["Bugün gün {nin} evinde, saat üçte. Çeyreğini unutma.", "Gün {nin} evinde. Üçte. Kısır var diyorlar, gelenlerin çoğu ona geliyor."],
  oturdu: ["Dört tabak geldi, üçü boş gitti. {laf}", "Çay üç kere tazelendi, konu beş kere. {laf}", "Börek sıcaktı, laf daha sıcak. {laf}"],
  sira: ["Sıra sendeydi. Dokuz çeyrek bir keseye girdi, kese de çekmecene. Evin bir saat sekiz kişi gürültüsü çekti, sonra çok sessiz oldu.", "Senin günün. Kısır az tuzluydu, kimse söylemedi, herkes tuz istedi. Dokuz çeyrek masada bir yıldız gibi duruyordu."],
  yok: "Çeyreğini gönderemedin. {n} \"olur,\" dedi, defterine bir çizgi çekti.",
  atildi: "Seni günden çıkardılar. {n} telefonu kendisi açtı: \"Kusura bakma evladım, gün dediğin güne gelir.\"",
  bitti: "On ay bitti, gün bitti. {n} yeni kâğıtları kesmeye başladı bile.",
  kacti: "Dokuz çeyreği alıp gelmemeye başlamıştın. Mahallede bunun bir adı var; adını artık seninle birlikte söylüyorlar.",
};

// ---- the coin that has no other side -----------------------------------------------------------------------------------------------------------
export const COIN = {
  name: "Mangır", code: "MNGR",
  /** What one cost in dollars at the end of each month, November 2017 to December 2025. Its name is made up; how it jumped is not. */
  usd: "10230 14160 10220 10400 6970 9240 7490 6400 7780 7040 6630 6320 4020 3740 3460 3850 4110 5350 8570 10820 10090 9630 8290 9200 7570 7190 9350 8600 6440 8660 9460 9140 11320 11680 10780 13780 19630 29000 33110 45140 58920 57750 37330 35040 41630 47170 43790 61320 57010 46310 38480 43190 45540 37710 31790 19780 23310 20050 19430 20500 17170 16550 23140 23150 28480 29270 27220 30480 29230 25930 26970 34670 37710 42270 42580 61200 71330 60640 67490 62680 64620 58970 63330 70220 96450 93430 102400 84370 82550 94210 104640 107140 115760 108240 114060 109560 90390 87500".split(" ").map(Number),
  geldi: "Bankam'a yeni bir sayfa geldi: Mangır. Ne olduğunu kimse anlatamıyor, herkes anlatıyor.",
  uyari: ["Mangır'ını borsada bırakma diyorlar. Kimin dediğini sorma, dayım.", "Borsanın sahibi kendine ada bakıyormuş. Mangır'ı cüzdanına al.", "Benim kuzen parasını çekememiş, \"bakım var\" demişler. Sen al çıkar şunu."],
  batti: "Mangır borsası bu sabah açılmadı. Sahibinin telefonu kapalı, bavulu yokmuş; ikisi birlikte gitmiş.",
  gitti: "İçinde bıraktığın {n} MNGR de onunla gitti. Şikâyet için sıra numaran 41.207.",
  kurtuldu: "Senin Mangır'ın cüzdanındaydı. Bugün mahallede bir tek sen rahat çay içtin.",
};
