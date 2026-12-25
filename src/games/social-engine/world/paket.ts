// The lines of the street as the other games have them. The owner's other games share a pack that is written from this game's people and lines
// (scripts/daramcik-lines-build.mjs); where this game has come to say a thing in another way, the way it was said before stands here, so that nothing changes
// in a game that has not asked for it. Nothing in SOCIAL ENGINE reads this file, and it is not sent to anybody's browser.
export const BIO: Record<string, string[]> = {
  tuncay: ["Rıza Usta amcam olur; akşam vardiyası bende.", "Gündüz ders çalışıyorum, denizcilik okumak istiyorum.", "Bir gün o vapurlardan birinin köprüsünde ben olacağım, görürsün."],
  ferhat: ["Akşam servisi bende; gündüz rıhtımda olta atarım.", "Geçen kış karşıdan taşındım; buranın havası başka.", "Kaptan Sami'den balık tutmayı öğreniyorum, daha çırak sayılırım."],
  tolga: ["Öğleden sonraları Kaptan'ın yanında çalışıyorum.", "Sınava hazırlanıyorum; sabahları ders, öğleden sonra balık.", "Buz taşımaktan kolum kuvvetlendi, bir de matematik kuvvetlense."],
  burak: ["Yazılımcıyım; ofis karşıda, kalbim burada.", "Vapurda kod yazmayı denedim; martılar dikkatimi dağıtıyor.", "Hafta sonları rıhtımda bilgisayarsız oturmayı öğreniyorum."],
  elif: ["Üniversitede okuyorum; dokuz vapuruna zor yetişiyorum.", "Ev arkadaşlarımla Martı Apartmanı'nda kalıyoruz.", "Mezun olunca da buradan ayrılmayacağım, karar verdim."]
};
export const FIRST_MEET = ["Hoş geldin. Seni buralarda ilk kez görüyorum.", "Merhaba! Martı Apartmanı'na yeni taşınan sen misin?", "Buyur? Yüzün yabancı, mahalleye yeni mi geldin?", "Aa, yeni komşu! Hoş geldin Daramcık'a."];
export const SMALL: Record<string, string[]> = {
  rain: ["Yağmur fena bastırdı; şemsiyesiz çıkılmaz.", "İstanbul yağmuru böyledir; bir yağar, bir diner."],
  hungry: ["Açım aç; tam bir şeyler yemeye gidiyordum.", "Midem kazınıyor; lafı kısa keseceğim."],
  tea: ["Çayın yanına iki laf iyi gider, otursana.", "Bu bahçede zaman başka akıyor."],
  sit: ["Oturmuş denize bakıyorum; en iyi iş bu.", "Rıhtımda oturmayan Daramcıklı sayılmaz."],
  sabah: ["Sabah serinliği güzel; gün uzun.", "Erken kalkan yol alır derler."],
  öğle: ["Öğlen oldu bile; zaman su gibi.", "Tam öğle sıcağı; gölge arıyorum."],
  akşamüstü: ["Akşamüstü rıhtımın en güzel saati.", "Güneş alçaldı mı denizin rengi değişir."],
  akşam: ["Akşam oldu, mahalle sakinleşiyor.", "Işıklar yanınca meydan güzelleşiyor."],
  gece: ["Geç oldu; ben de eve gidiyordum.", "Gece sessizliği iyi geliyor."]
};
export const LORE = ["Karabatak heykelinin orası buluşma yeridir; 'Karabatak'ta buluşalım' dersen herkes anlar.", "Vapurun düdüğünü duyan martılar simit için sıraya girer.", "Çarşı Sokağı sabahları balık, akşamları çay kokar.", "Rıhtımda akşamüstü oturmayan Daramcıklı sayılmaz.", "Kediler buranın asıl sahibidir; Müzeyyen Teyze sabah akşam mamalarını verir.", "Keten Sokak'ta belediye yine kazı yapıyor; ne zaman biter, kimse bilmez.", "Karşıya ilk vapur yedi buçukta yanaşır; kaçıran bir sonrakini bekler.", "Rıza Usta'nın çayı tavşan kanıdır; ikinci bardağı içmeden kalkılmaz.", "Zeki Usta'nın kuru fasulyesi öğlen biter, erken git.", "Akşam olunca Ozan meydanda çalar; iyi çalar ha.", "Nurettin Bey'in sahafında aradığın her kitap çıkar; bulması biraz sürer sadece.", "Lodos çıkınca vapurlar rötar yapar, iskelede beklersin.", "Bekçi Cemal'in düdüğünü duyarsan saat onu geçmiş demektir.", "Balığın iyisini Kaptan Sami ayırır ama önce kedilere sorar.", "Martı Apartmanı mahallenin en eskisidir; merdiveni gıcırdar ama sağlamdır.", "Simitçi İlyas vapur saatlerini iskele görevlisinden iyi bilir.", "Çay bahçesindeki çınarlar heykelden de eskidir.", "Hikmet Usta'nın turşu suyunu içmeyen buralı olmaz."];
export const NEWS_LEAD = ["Duydun mu? ", "Az önce konuşuluyordu: ", "Haberin olsun: ", "Mahallenin gündemi şu: "];
export const NO_MORE = ["Daha ne anlatayım, hepsi bu kadar.", "Kalanını bir çay içerken anlatırım.", "Biraz daha tanışalım, sonra anlatırım."];
export const BUY_OK = ["Afiyet olsun.", "Buyur, taze taze.", "Güle güle kullan.", "Hayırlı olsun."];
export const BUY_POOR = ["Paran çıkışmıyor galiba; sonra gel, konuşuruz.", "Bu sefer olmadı; cebin dolunca bekleriz."];
export const INTRO = ["Ben {t}; {job} olarak çalışırım.", "{t} derler bana; mahallede {job} olarak bilinirim.", "Adım {n}; işim gücüm belli, {job} olarak buralarda herkes tanır."];
export const INTRO_FREE = ["Ben {t}; bu mahallenin eskilerindenim.", "{t} derler; emekliyim, vaktim bol.", "Adım {n}; buralıyım."];
export const SEASON_TALK: Record<string, string[]> = {
  spring: ["Erguvanlar açtı mı mahalle bir başka oluyor.", "Bahar geldi; insanın içi kıpır kıpır.", "Martılar yuva yapıyor; balkonları korumak lazım."],
  summer: ["Sıcaktan bunaldım; rıhtımda esinti olmasa duramam.", "Yazın akşamüstü denize girmeyen pişman olur.", "Bu sıcakta çay mı içilir dersin, ama içilir."],
  winter: ["Kar yağınca mahalle sessizleşiyor, çok güzel.", "Kaldırımlar buz; düşmeden yürümek marifet.", "Böyle havada salep içmeyen kalmaz; Rıza Usta'nınki meşhur."],
  snow: ["Lapa lapa yağıyor! Çocukluğum aklıma geldi.", "Bu karla vapurlar aksar, iskele yine kalabalık.", "Kar küreyen bulunursa iyi para verirler bugün."]
};
export const REMARK: Record<string, string[]> = {
  record: ["Duyduk ki başın polisle derde girmiş. Kendine dikkat et.", "Mahallede konuşuluyor; karakolla işin olmuş. Ben bir şey demiyorum.", "Sicil sicildir; temiz tutmak lazım evladım."],
  freed: ["Hoş geldin; içerisi zordur, bilirim. Geçmiş olsun.", "Dışarı çıkmışsın; mahalle seni özledi, inan."],
  respected: ["Mahallede senden hep iyi söz ediliyor.", "Sözü dinlenen biri oldun; maşallah.", "Senin gibi komşu bulunmaz, herkes öyle diyor."],
  disliked: ["Hakkında pek iyi şeyler duymuyorum, ona göre.", "Biraz toparlan; mahalle konuşuyor."],
  famous: ["Herkes senden bahsediyor bu aralar.", "Adın çay ocağında sık geçer oldu."],
  biz: ["İşler nasıl gidiyor? Kepenk erken açılıyor mu?", "Dükkânın hayırlı olsun; bereketli olsun.", "Esnaf olmak kolay değil; kolay gelsin."],
  married: ["Eşine selam söyle.", "Yuvanız şen olsun.", "Evlilik yakıştı sana."]
};
