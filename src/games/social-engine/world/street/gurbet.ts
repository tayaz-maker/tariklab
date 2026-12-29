// A guest in Turkey: the visa that is bought on the telephone (nobody from Poland needs one from 2 March 2020 on), the file for a residence permit, which is
// sent from the telephone as well, and what it asks; the passport of whoever is at home in Warsaw. The rows of the law are in world/oturum.ts, the rules in
// sim/street/gurbet.ts. It comes after the first screen.
export const GURBET = {
  /** On a button, and what is said about it. */
  evizeYok: "e-vizen yok",
  evizeNot: "Türkiye için e-vize telefondan alınır, üç dakika sürer. Yüz seksen günde doksan gün.",
  evize: "E-vize al",
  evizeAldin: "E-vizen geldi, {t} gününe kadar. Barkodun yanında bir de lale var; memurlar laleye bakıyor.",
  kisa: ["E-vize", "Vizesiz giriş"],
  pasaport: "Pasaport Varşova’da, Yabancılar Dairesi’nin yan kapısından alınır, hafta içi. Bir ayda gelir.",
  daire: { baslik: "Yan bina: vatandaşlar", not: "Sıra gerçekten daha uzun. En azından küfürleri anlıyorsun.", dugme: "Pasaport, on yıllık", aldi: "Fotoğraf, imza, parmak izi. “Otuz gün,” dedi memur. “Otuz bir de olabilir, o zaman ay uzundur.”" },
  pasaportGeldi: "Pasaportun geldi, {t} yılına kadar geçerli. Kartal parlıyor, fotoğraf parlamıyor.",
  /** The page of the residence permits, on the telephone. */
  ikamet: "İkamet", sigorta: "Yabancı sağlık sigortası, bir yıl", sigortaAlt: "İkametin istediği poliçe", sigortaOldu: "Poliçe geldi: on bir sayfa. Onuncu sayfada neyin karşılandığı yazıyor.",
  verdin: ["e-İkamet randevu verdi: iki hafta sonra, sabah dokuz elli iki. Elli ikiye neden, kimse sormuyor.", "Dosyan sistemde. Sistemin de bir dosyası var: senin dosyanı bekliyor."],
  belge: "Müracaat belgen telefonunda. Karar gelene kadar bununla kalırsın; çıkarsan yeniden girişte başa dönersin.",
  yurttas: "Artık Türkiye Cumhuriyeti vatandaşısın. Memur kimliği uzattı, eline kolonya döktü, sıradaki de alkışladı. Polonya pasaportun da duruyor.",
  asker: "Vatandaş oldun, yaşın da yirmi ikinin altında. Şube bunu senden önce fark etti.",
  askerYok: "Yirmi ikisini geçmişken vatandaş olana askerlik yapılmış sayılıyor. Kâğıdını verdiler, üstünde tek satır.",
};
/** Work, for whoever may not yet do any here (as world/money/varsova.ts: IS). */
export const IS_TR = {
  teklif: "Ama çalışma iznin yok.\" Çay söyledi. \"Başvuruyu ben yaparım, sen telefondan ikametine bağlarsın. Kart gelene kadar yerin durur.\"",
  mektup: "Başvursun, kartı bekle", kacak: "İzinsiz, elden {n} · müfettiş gelirse sınır dışı",
  aldin: "Sözleşme cebinde. Telefonda e-Obywatel’in dilekçelerinden “Çalışma izni”ni gönder; {t} gününe kadar yerin duruyor.",
  geldi: "İznin çıkmış, kargocu söyledi. {t} gününe kadar uğra, önlüğün asılı.",
  baskin: "İki müfettiş çay istemedi. İzin belgesi istediler. Ceza {n}, iş bitti, {t} gününe kadar çıkış; bir yıl giriş yasağı. Patron önlüğünü asmadan önce bir an tuttu.",
};
export const DILTR = {
  ad: "Türkçe", sub: "Günde altı kelime. Üç kere doğru bilinen kelime senin olur. Kalanını çay öğretir.",
  dogru: ["Doğru.", "Tamam.", "Bildin.", "Evet, aynen."], yanlis: ["Değil.", "Olmadı.", "Yok, hayır."],
  not: "Vatandaşlık bunu ister. On iki sorudan sekizi.",
};
/** The registry office on the top floor, for whoever lives in Warsaw: a paper, a month to think it over (the family code there, art. 4), and a counter. */
export const NIKAH = {
  baslik: "Üst kat: nikâh dairesi", harc: 84, gun: 31,
  yuzuk: "Girişte yüzük satan bir tezgâh var. Yerini iyi düşünmüş.", yuzukDugme: "Tektaş yüzük", yuzukAldin: "Kutuya koydu, kutuyu keseye, keseyi eline. “Üst kat asansörlü,” dedi.", yuzukSoz: "Yüzüksüz teklif olmaz. Yabancılar Dairesi’nin girişinde satan bir tezgâh var.",
  beyan: "Beyan ver", not: "Yasa bir ay düşünme süresi veriyor. Çiftlerin çoğu bu ayı sandalye seçerek geçiriyor.", verdin: "İki imza, iki kimlik. “Engel var mı?” dedi memur. Birbirinize baktınız. Engel yokmuş. {t} itibarıyla gelebilirsiniz.",
  evet: "“Evet” de", hazir: "Kâğıtlar tamam. Memurun boynunda zincirli kartal var, ciddi bir gün.",
  oldu: "Memur okudu, siz “tak” dediniz, zincirdeki kartal da duydu. Artık {n} ile evlisiniz. Kapıda tuzla ekmek tuttular; tuz sahiden tuzluymuş.",
  soz: "“Evet!” dedi. Söz sizin. Gerisi Yabancılar Dairesi’nin üst katında: beyan, bir ay, bir “evet” daha.",
  aile: "Baban üç kere sordu, ben ağladım, komşu da ağladı. Ne zaman geliyoruz? Kaç kişilik pierogi açayım", geldiler: "Geldik, gördük, ağladık. Baban kravatını trende unuttu, fotoğrafta elini boynunda tutan o.",
  haber: "{p} ile {n} evlendi. Nikâh dairesinde on iki dakika sürdü, dördü alkıştı.",
};
