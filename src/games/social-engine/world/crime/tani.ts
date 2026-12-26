// What a street keeps of somebody: a face, a coat, a number plate, and what the small grey boxes over the doors have seen. Which box sees what,
// how long a recording waits and what it is worth is reckoned in sim/crime/tani.ts; where they hang is on the map (world/map.ts: GOZLER). Nothing here
// says how a box is put out or a tape is made to go away: only that it was, who minded, and what it cost. It comes after the first screen.

/** What each kind of thing is called on the paper, and by the lawyer. */
export type Tur = "yuz" | "mont" | "dov" | "arac" | "kam" | "saat";
export const TUR: Record<Tur, { ad: string; /** What the lawyer says about it, what he asks for it, how often a judge agrees. */ laf: string; bedel: number; tutar: number }> = {
  yuz: { ad: "yüzün", laf: "Tanık o akşam gözlüksüzmüş", bedel: 300, tutar: 0.5 },
  mont: { ad: "montun", laf: "Bu monttan çarşıda kırk tane var", bedel: 160, tutar: 0.68 },
  dov: { ad: "dövmen", laf: "Bu çizimden iskelede üç kişide daha var, biri de zabıta", bedel: 240, tutar: 0.5 },
  arac: { ad: "plakan", laf: "Plakanın yarısını yağmur okumuş", bedel: 260, tutar: 0.46 },
  kam: { ad: "kamera", laf: "Kayıt izinsiz alınmış", bedel: 340, tutar: 0.6 },
  saat: { ad: "saatin", laf: "Nabız özel hayattır", bedel: 380, tutar: 0.64 },
};
/** What the police go by, in a word for the card in the corner. */
export const ARANAN = { yuz: "Yüzünü biliyorlar", mont: "Montunu arıyorlar", dov: "Dövmeni arıyorlar", arac: "Plakanı arıyorlar", yok: "Kimi aradıklarını bilmiyorlar" };

export const MASKE = {
  al: "Boyunluk siyah, yün, kaşıntılı. Kasiyer \"soğuk mu?\" dedi. Mayıstı. \"Üşütüyorum,\" dedin.",
  tak: "Boyunluğu burnuna kadar çektin. Aynada biri vardı; kim olduğunu sen de çıkaramadın.",
  indir: "Boyunluğu indirdin. Dünya yine seni tanıyor; iyi mi kötü mü, ona kalmış.",
  bak: ["Memur elini kaldırdı: \"Yüzünü bir görelim.\" Gördü. Sen de onunkini gördün.", "\"Hava sıcak,\" dedi memur. İndirdin. Hava gerçekten sıcaktı.", "Ekip yavaşladı. Camdan bir parmak: aşağı. Boyunluk da indi."],
  kis: ["Memur baktı, burnunu çekti, geçti. Şubat herkesi suçlu gösteriyor."],
};
/** A box put out: what was done, whoever saw it, and the morning after. */
export const KOR = {
  tamam: ["Bir taş, bir ses, bir küçük kırmızı ışığın sönmesi. Sokak bir göz kapadı.", "Kutu yana döndü. Bundan sonrasını yalnız duvar görecek.", "Işık söndü. Karşı pencerede bir perde kıpırdadı; rüzgâr olsun."],
  ses: ["Alarm değil, köpek öttü. Köpeklerin de bir hafızası var.", "Taş sekti, vitrin titredi, sen titremedin. İçeride bir ışık yandı."],
  sabah: ["{ad} kamerasını gece biri kırmış. {t} yenisini ısmarlamış; bu seferki gece de görüyormuş.", "{t} sabah merdivene çıkmış, inmiş, bir çay içmiş. Kamera yokmuş."],
  sehir: ["Meydandaki kamera iki gündür gökyüzünü çekiyormuş. Belediye \"arıza\" demiş, martılar memnun."],
};
/** The recording reaches the station, or does not. */
export const KAYIT = {
  geldi: ["Karakolda üç kişi bir ekranın başında: {ad} kamerası. Sesi yokmuş; el kol hareketlerin yetmiş.", "{ad} kamerasının kaydı dosyaya girmiş. Yürüyüşün, diyorlar, hemen belli oluyormuş."],
  maskeli: ["{ad} kamerasında yüzü kapalı biri var. Montu açık.", "Kaydı izlemişler. Yüz yok; \"montu güzelmiş,\" demiş biri."],
  dost: ["Dünkü kaydı istediler. \"Cihaz eski,\" dedim. Eski de. Ama dün çalışıyordu.", "Karakoldan geldiler, kaydı sordular. Fişi süpürgeye takılmış, dedim. Süpürgeyi de gösterdim."],
  silindi: ["{t} bir düğmeye bastı, bekledi, bir daha bastı. \"Cihaz diyor ki dün hiç olmamış.\"", "{t} kaseti çıkardı, çekmeceye koydu, çekmeceyi kilitledi, anahtara baktı. \"Kaybolur bunlar,\" dedi."],
  olmaz: ["\"Ben o cihaza beş taksit ödüyorum,\" dedi {t}. \"Beşincisi geçen aydı. Yalan söylemesin istiyorum.\"", "{t} ekranı sana çevirdi. Ekranda sen vardın. \"Bunu mu?\" dedi."],
  kenan: ["Kenan kâğıdı ters çevirdi. \"Meydandaki kamera,\" dedi, \"pazartesileri dalgındır.\" Çarşambaydı."],
};
/** Asked of whoever hangs under the box. */
export const SORU = { rica: "Şu kaydı bir daha izlemesen?", para: "O cihaz bozulsa ne tutar?", kenan: "Meydandaki kayıt kaybolur mu?" };
/** The lawyer goes through the file. */
export const AYIK = {
  basla: "Av. Selim Bey dosyayı ışığa tuttu, bir satırın altını çizdi. \"{laf},\" dedi. \"Bir haftaya söylerim; hâkim de insandır, haftası var.\"",
  tuttu: ["Selim ben. Dilekçe kabul: {ad} dosyadan çıktı. Sevinme, gülümse; sevinç tutanağa geçiyor.", "Selim ben. Hâkim okudu, başını salladı, bu sefer doğru yöne. {Ad} artık delil değil."],
  tutmadi: ["Selim ben. Olmadı; {ad} dosyada kaldı. Hâkim \"güzel yazılmış\" dedi. Reddetmeden önce hep öyle derler.", "Selim ben. Reddedildi. {Ad} duruyor. Başka satır var mı, bakıyorum."],
  gecti: "Selim ben. Duruşma dilekçeden önce geldi; {ad} o masada konuşuldu. Bazen saat kazanır.",
};
/** One of one's own is inside: the door of whoever waits for them, what is said there, and Sundays. */
export const HANE = {
  /** The first word, the day after. {ad}: his name in full, {e}: to him. */
  ilk: ["Oğlum bir numara verdi, \"ona sor\" dedi. Ne soracağımı söylemedi. Ben annesiyim. Akşam yemeği ocakta, kimse gelmedi.", "{ad} iki gündür eve gelmiyor. \"Merak etme, onlar bakar,\" demiş. Onlar siz misiniz?"],
  soz: "Cuma günleri bir zarf gelir. Merak etmeyin.",
  sus: "Yanlış numara.",
  bos: "Bu cuma kapı çalınmadı. Yanlış anlamayın, bekliyor değilim. Saate bakıyordum sadece.",
  zarf: ["Kadın zarfı almadı, terliklerinin yanına koymanı söyledi. Kapı kapandı, açıldı, zarf içeri girdi.", "\"Bunu da mı yazdınız deftere?\" dedi annesi. Yazmadın. \"O zaman alırım.\"", "Zarfı uzattın. O da sana bir kavanoz reçel uzattı. Kimse kimseye borçlu kalmadı."],
  ihtiyac: [
    ["Tüp bitmiş", 52, "Tüpü omzunda çıkardın. Dört kat. Annesi arkandan \"o da böyle taşırdı\" dedi, sesi üçüncü katta kaldı."],
    ["Küçüğün okul çantası", 65, "Çanta mavi, üstünde bir roket. Küçük, çantayı evin içinde taktı. Abisini sormadı; çantaya sordu."],
    ["Reçete var, eczane kapanmadan", 48, "İlacı bıraktın. Kutunun üstüne günde iki yazdı, yanına da oğlunun adını."],
    ["Doğalgaz kesilecekmiş", 88, "Faturayı yatırdın. Peteğe elini koydu, \"o da üşümüyordur inşallah\" dedi."],
  ] as [string, number, string][],
  cay: ["Çay koydu. Üç bardak çıkardı, birini geri koydu. Anlattın: iyi, kilo almış, volta atıyor. Kilo almamıştı.", "Fotoğrafı gösterdi: sünnet, üstünde pelerin. \"O zaman da kimseyi ele vermedi,\" dedi. \"Sünnetçiyi bile.\""],
  /** He has said something in there after all; and what is said about a door nobody knocks at. */
  konustu: "{ad} içeride konuşmuş. Annesi bakkala borçlanmış; bunu duyan konuşur.",
  dedi: ["{ad} içerideyken annesi veresiye yazdırıyormuş. Sokak bunu saydı; hangi sokak olursa olsun sayar.", "{adin} kapısını kimse çalmamış. Tayfa bunu öğrendi, kimse yüksek sesle söylemedi."],
  yayildi: "Cuma günleri {adin} evine bir zarf gidiyormuş. Tayfa bunu duymuş, akşam çaylar sessizdi, ama iyi sessizdi.",
  dondu: "{ad} çıktı, önce annesine gitti, sonra sana. \"Reçel getirdim,\" dedi. Kavanoz tanıdıktı.",
  kirgin: "{ad} çıktı. Selam verdi, saatine baktı. Bir çay içmeye vakti yokmuş; bir daha da olmayacak gibi.",
};
/** Behind the glass, on a Sunday. */
export const CAM = {
  yol: "Pazar. Minibüs altıda kalktı, dolu; arkada sekiz kadın, sekiz poşet, tek cümle: \"seninki kaç yıl?\" Kapıda kemerin, kapıda adın.",
  yuz: "Camın öbür yanında {ad}. Zayıflamış ya da ışık öyle. Telefonu kaldırdı, sen de.",
  yollar: [
    ["Dışarısı bende", "\"Biliyorum,\" dedi. \"Annem reçel yapmış.\" Cam buğulandı; ikinizden biri silmedi."],
    ["Dosyada ne var?", "Gözleriyle sağı gösterdi, eliyle solu. Anladın: {ne}."],
    ["Sakın konuşma", "Güldü. \"Kime?\" dedi. \"Burada herkes konuşuyor, kimse dinlemiyor.\" Gülüşü yarıda kaldı."],
  ] as [string, string][],
  temiz: "bir şey dememiş", soylemis: "bir şeyler demiş; adın iki kere geçmiş",
};
/** And while one is inside oneself: whether anybody knocks at one's own door. */
export const EVE = ["Tayfa cuma günleri evine zarf bırakmış. Üstünde bir şey yazmıyormuş; içinde de makbuz yokmuş.", "Kapıya cuma günleri bir poşet asılmış: ekmek, peynir, bir de para. {kim} \"kim\" diye sormamış."];
