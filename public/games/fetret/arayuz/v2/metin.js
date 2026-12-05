// FETRET arayüz v2: kabuğun kendi düğme ve etiket metinleri (Türkçe).
// Tarih metni yoktur: olay, şehzade, il ve kaynak metinleri veriden ve motordan gelir. Kabuk bağlanınca bu anahtarlar
// `dil/tr.json`, `en.json`, `pl.json` sözlüklerine taşınır (05-ui-kilavuzu §1.3); o güne dek yalnız Türkçe vardır.
// Terimler 05-ui-kilavuzu §1.2'deki tek adları izler (Divan Gücü, Akçe/Hazine, Oyun türü, Oyun kodu…).
// Şehzade durum satırları ve tutsak seçenek adları bugünkü arayüzden aynen alındı (arayuz/sekmeler.js, pencereler.js).

const TR = {
  "uygulama.ad": "FETRET 1402–1413",
  "uygulama.yukleniyor": "Yükleniyor…",
  "uygulama.hata": "Oyun yüklenemedi: {hata}",

  // Başlangıç akışı: Senaryo seç → Şehzade seç → Başla. Senaryo adları ve açıklamaları senaryo.json'dadır.
  "secim.adim": "Adım {n}/{toplam}",
  "secim.senaryoBaslik": "Senaryo seç",
  "secim.senaryolar": "Senaryolar",
  "secim.geri": "Senaryoya dön",
  "secim.senaryo": "Senaryo: {ad}",
  "secim.zorlukRozet": "Zorluk: {ad}",
  "secim.zorlukYok": "Zorluk: —",
  "secim.ozet": "Tarih özeti",
  "secim.ozetYok": "Fable yazacak.",

  // Şehzade seçimi
  "secim.baslik": "Şehzadeni seç",
  "secim.yolu": "Yolu: {yol}",
  "secim.baslangic": "Başlangıç",
  "secim.il": "{n} il",
  "secim.topraksiz": "Topraksız",
  "secim.saray": "{saray} sarayında",
  "secim.asker": "{n} bölük",
  "secim.akce": "{n} akçe",
  "secim.ozellikler": "Özellikler",
  "secim.sec": "Seç",
  "secim.secili": "Seçildi",
  "secim.hayali": "Hayalî portre",
  "secim.hayaliIpucu": "Bu kişilerin güvenilir dönem portresi yoktur; resim hayal ürünüdür.",
  "secim.ayarlar": "Oyun ayarları",
  "secim.zorluk": "Zorluk",
  "secim.kod": "Oyun kodu",
  "secim.kodIpucu": "Aynı kodla aynı oyun yeniden kurulur.",
  "secim.kodYenile": "Yeni kod",
  "secim.basla": "{ad} ile başla",
  "secim.gelir": "Senin gelirin ×{senin}, rakiplerin ×{rakip}",
  "secim.rakipAtak": "rakipler daha atak",
  "secim.rakipCekingen": "rakipler daha çekingen",

  // Üst çubuk
  "ust.hazine": "Hazine",
  "ust.asker": "Asker",
  "ust.divan": "Divan Gücü",
  "ust.divanIpucu": "Karar vermek için harcadığın güç. Her ay birikir.",
  "ust.akce": "{n} akçe",
  "ust.gelir": "Gelir (mevsimde)",
  "ust.gider": "Gider (mevsimde)",
  "ust.net": "Kalan",
  "ust.toplam": "Toplam",
  "ust.bolukBirim": "{n} bölük",
  "ust.orduTavani": "Ordu tavanı",
  "ust.ucretli": "Ücretli bölük",
  "ust.bezginlik": "Savaş bezginliği",
  "ust.divanArtisi": "Her ay +{n}",
  "ust.orduHakkiVar": "Bu mevsim ordu hakkın duruyor",
  "ust.orduHakkiYok": "Bu mevsim ordu hakkını kullandın",
  "ust.mesruiyet": "Meşruiyet",
  "ust.sonDegisim": "Son değişimler",
  "ust.tehdit": "{n} tehdit",
  "ust.tehditYok": "Tehdit yok",
  "ust.tehditSatir": "{kim}: {il}",
  "ust.karar": "Bekleyen karar",
  "ust.oynat": "Oynat",
  "ust.duraklat": "Duraklat",
  "ust.hiz": "Hız {n}",
  "ust.zaman": "Takvim ve saat",
  "ust.kaynaklar": "Kaynaklar",
  "ust.ilerleGun": "Bir gün ilerle",
  "ust.ilerleMevsim": "Mevsimi bitir",
  "ust.mevsimNo": "Mevsim {n}/{toplam}",
  "ust.kalanGun": "Oyunun bitmesine {n} gün",
  "ust.kalanMevsim": "Oyunun bitmesine {n} mevsim",
  "ust.tur": "Oyun türü: {tur} · {zorluk}",

  // Şehzade durumu (arayuz/sekmeler.js sehzadeHali ile aynı)
  "durum.olu": "Öldü",
  "durum.ordu": "Ordusu {il} ilinde",
  "durum.hukumdar": "Hükümdar",
  "durum.emanet": "Timur'un elinde rehine",
  "durum.surgun": "Sürgün: {saray}",
  "durum.tutsak": "Tutsak: {tutan} zindanında",

  // Olay penceresi
  "olay.tarihte": "Tarihte",
  "olay.alternatif": "Alternatif tarih",
  "olay.celiski": "Kaynaklar farklı anlatıyor",
  "olay.kurgu": "Kurgu",
  "olay.kaynaklar": "Kaynaklar",
  "olay.sakla": "Önce haritaya bak",
  "olay.kuyruk": "{n} karar bekliyor",
  "olay.olasilik": "%{y} olasılıkla",
  "olay.olmazsa": "Olmazsa",
  "olay.kapali": "Şimdi kapalı",
  "olay.dahaEtki": "+{n} etki daha",
  "olay.etkiYok": "Görünür etkisi yok",
  "olay.secenekEtiketi.tarihte_olan": "Tarihte olan",
  "olay.secenekEtiketi.alternatif": "Alternatif",
  "olay.esirBaslik": "Tutsak kardeş",
  "olay.esirMetin": "{ad} senin elinde.",
  "olay.ahitMetin": "{kimden} sana bir ahit öneriyor: {tur}.",
  "olay.kin": "Sana kini: {n}",
  "olay.ahitSure.ittifak": "{yil} yıl ittifak",
  "olay.ahitSure.saldirmazlik": "{yil} yıl saldırmazlık",
  "olay.ahitBozma": "Bozarsan: Hanedan {hanedan}, Ulema {ulema}, kin",
  "olay.ahitRetKini": "{ad}: sana kin {kin}",
  "olay.bilinmeyen": "Karar",
  "secenek.oldur": "Boğdur",
  "secenek.hapset": "Zindana kapat",
  "secenek.saliver": "Salıver",
  "secenek.kabul": "Kabul et",
  "secenek.ret": "Reddet",
  "son.baslik": "Oyun bitti",
  "son.zafer": "Zafer",
  "son.olum": "Ölüm",
  "son.fetret": "Süre doldu",
  "son.kazanan": "Kazanan: {ad}",
  "son.yeni": "Yeni oyun",

  // Sekmeler (05-ui-kilavuzu §6)
  "sekme.divan": "Divan",
  "sekme.iller": "İller",
  "sekme.saray": "Saray",
  "sekme.aile": "Aile",
  "sekme.ordu": "Ordu",
  "sekme.diplomasi": "Diplomasi",
  "sekme.entrika": "Entrika",
  "sekme.hedefler": "Hedefler",
  "sekme.defter": "Defter",
  "sekme.gunluk": "Günlük",
  "sekme.daha": "Daha fazla",
  "sekme.liste": "Paneller",
  "panel.bos": "Bu panel motor yığını birleşince bağlanacak.",
  "panel.divanOzet": "Divan Gücü {ep}/{toplam}",
  "panel.eylemSayisi": "{n} karar yapılabilir",
  "panel.sinif.ordu": "Ordu",
  "panel.sinif.divan": "Divan",
  "panel.sinif.serbest": "Serbest",
  "panel.sinif.diger": "Öbür",
  "panel.eylemNot": "Kararlar bağlanınca buradan verilecek.",
  "panel.sinifNot.divan": "Her biri Divan Gücü harcar.",
  "panel.sinifNot.ordu": "Mevsimde bir ordu emri verilir.",
  "panel.sinifNot.serbest": "Bedelsiz.",
  "panel.eskiAd": "Eski adı: {ad}",
  "panel.secenekSayisi": "{n} seçenek",
  "panel.bedelAkce": "{n} akçe",
  "panel.bedelDivan": "{n} Divan Gücü",
  "panel.beklemeGun": "Yeniden: {n} gün sonra",
  "panel.beklemeMevsim": "Yeniden: {n} mevsim sonra",
  "panel.hedef.acik": "Açık",
  "panel.hedef.tamam": "Tamamlandı",
  "panel.hedef.kilitli": "Kilitli",
  "panel.odul": "Ödül",
  "panel.gunlukBos": "Henüz kayıt yok.",

  // Çekmece, ipucu, harita
  "cekmece.tutamak": "Paneli büyüt ya da küçült",
  "cekmece.kapat": "Paneli kapat",
  "ipucu.kapat": "Kapat",
  "ipucu.bilgi": "{ad}: ayrıntı",
  "harita.ad": "Harita",
  "harita.not": "Harita bu alana bağlanacak.",
};

/**
 * Divan paneli karar kartları: motorun karar kimliğine (tip) göre sade bir fiil başlığı ve oyun içindeki etkisini anlatan
 * tek satır. Motorun kendi adı ("Salma sal") kartta küçük "Eski adı" etiketi olarak kalır. Açıklamalar motordaki
 * etkilerin özetidir (motor/eylemler.js), tarih iddiası değildir. Listede olmayan kimlikte kart motorun adını gösterir.
 */
const EYLEM_KARTLARI = {
  intikal: ["Orduyu taşı", "Ordunu kendi ilin ya da dost bir il arasında yürütürsün."],
  sefer: ["Bir ile saldır", "Ordunla bir ile girer, onu sahibinden almaya çalışırsın."],
  hucum: ["Surlara saldır", "Kuşattığın kaleye hücum edersin; kayıp verebilirsin."],
  akin: ["Akın yap", "Komşu Hristiyan topraklarından ganimet alırsın; gazi desteğin artar."],
  vergi: ["Vergi topla", "Hazineye hemen akçe girer; halk hoşnutsuz olur."],
  asker: ["Asker topla", "Akçe karşılığı ordana bölük eklersin; halk biraz hoşnutsuz olur."],
  ucretli: ["Paralı asker tut", "Bir yıllığına bölük kiralarsın; bedeli ağırdır."],
  taraftar: ["Destekçi topla", "Topraksızken akçeyle birkaç bölük adam toplarsın."],
  lutuf: ["Bağış yap", "Bir beye ya da kişiye akçe verirsin; sana bağlılığı artar."],
  elci: ["Elçi gönder", "Yabancı bir güçle hediye, ittifak ya da evlilikle bağ kurarsın."],
  ahit: ["Ant teklif et", "Bir kardeşine saldırmazlık ya da ittifak önerirsin; kabul edip etmemek onda."],
  imar: ["Bina yaptır", "Bir ilinde vakıf, han ya da sur yaptırırsın."],
  divan: ["Şikâyetleri dinle", "Halk ve ulema memnun olur, huzursuzluk azalır; bir bey küsebilir."],
  ilan: ["Hükümdarlığını duyur", "Hanedan desteğin artar; öbür kardeşlerin sana kin duyar."],
  tertip: ["Gizli plan kur", "Bir rakibe karşı zamanla olgunlaşan gizli bir iş başlatırsın."],
  tertipUygula: ["Planı uygula", "Hazır olan gizli planını harekete geçirirsin."],
  tertipBirak: ["Plandan vazgeç", "Süren gizli planını bırakırsın."],
  tedbir: ["Korumayı artır", "Muhafızların artar; sana karşı kurulan planlar açığa çıkabilir."],
  iade: ["Kardeşini geri iste", "Sığındığı saraydan akçe karşılığı teslimini istersin; reddedilebilir."],
  infaz: ["Tutsağı idam ettir", "Rakip ortadan kalkar, ordusunun bir kısmı sana geçer; desteğin ağır düşer."],
  saliver: ["Tutsağı serbest bırak", "Hanedan ve halk desteğin artar; kardeşin kurtulur ama sana kin tutar."],
  siginma: ["Başka saraya geç", "Topraksızken başka bir hükümdarın yanına sığınırsın."],
  kacis: ["Kaçmayı dene", "Zindandan kaçmayı denersin; şansın düşüktür."],
  ata: ["Göreve ata", "Bir taraftarını makama getirir ya da makamı boşaltırsın."],
  siyaset: ["Politika değiştir", "Ülkende bir siyaseti yürürlüğe koyar ya da kaldırırsın."],
  durus: ["Ordu tavrını seç", "Bir iline saldırı olunca ordunun yardıma koşup koşmayacağını seçersin."],
  yuruyusIptal: ["Yürüyüşü durdur", "Verdiğin yürüyüş emrini geri alırsın."],
  bekle: ["Bekle", "Bir şey yapmadan zamanı geçirirsin."],
};

/** Karar kartının başlığı ve açıklaması; kimlik listede yoksa null (kart motorun adını gösterir). */
export function eylemKarti(tip) {
  const k = EYLEM_KARTLARI[tip];
  return k ? { baslik: k[0], aciklama: k[1] } : null;
}

/** Kabuk metni: `{ad}` yer tutucuları doldurulur. Anahtar yoksa anahtarın kendisi döner (eksik göze batsın). */
export function m(anahtar, degiskenler = {}) {
  const kalip = TR[anahtar];
  if (kalip === undefined) return anahtar;
  return kalip.replace(/\{(\w+)\}/g, (_, ad) => (degiskenler[ad] === undefined ? `{${ad}}` : String(degiskenler[ad])));
}

/** Testler için: bütün anahtarlar. */
export const ANAHTARLAR = Object.freeze(Object.keys(TR));
