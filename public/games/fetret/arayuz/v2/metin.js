// FETRET arayüz v2: kabuğun kendi düğme ve etiket metinleri (Türkçe).
// Tarih metni yoktur: olay, şehzade, il ve kaynak metinleri veriden ve motordan gelir. Kabuk bağlanınca bu anahtarlar
// `dil/tr.json`, `en.json`, `pl.json` sözlüklerine taşınır (05-ui-kilavuzu §1.3); o güne dek yalnız Türkçe vardır.
// Terimler 05-ui-kilavuzu §1.2'deki tek adları izler (Divan Gücü, Akçe/Hazine, Oyun türü, Oyun kodu…).
// Şehzade durum satırları ve tutsak seçenek adları bugünkü arayüzden aynen alındı (arayuz/sekmeler.js, pencereler.js).

const TR = {
  "uygulama.ad": "FETRET 1402–1413",
  "uygulama.yukleniyor": "Yükleniyor…",
  "uygulama.hata": "Oyun yüklenemedi: {hata}",

  // Başlangıç akışı: Senaryo seç → Şehzade seç → Başla. Senaryo adları, imalı cümleleri ve açıklamaları senaryo.json'dadır.
  // Düğme, adım, rozet ve ipucu yazıları sade Türkçedir (dil rehberi, Blok A).
  "secim.adim": "Adım {n}/{toplam}",
  "secim.senaryoBaslik": "Senaryo seç",
  "secim.senaryolar": "Senaryolar",
  "secim.kayitlar": "Kayıtlı oyunlar",
  "secim.otomatik": "Otomatik kayıt",
  "secim.yuva": "Yuva {n}",
  "secim.surdur": "Kaldığın yerden sürdür",
  "secim.yukle": "Yükle",
  "secim.kayitBitti": "oyun bitti",
  "secim.geri": "Senaryoya dön",
  "secim.senaryo": "Senaryo: {ad}",
  "secim.zorlukRozet": "Zorluk: {ad}",
  "secim.zaferOrani": "Deneme oyunlarında zafer: {oran} ({oyun} oyun)",
  "secim.zaferOraniSayisiz": "Deneme oyunlarında zafer: {oran}",
  "secim.ozet": "Tarih özeti",
  "secim.akis": "Tarihi Akış",

  // Şehzade seçimi
  "secim.baslik": "Şehzadeni seç",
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
  "son.yenilgi": "Meşruiyet çöktü",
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
  "panel.bos": "Bu bölüm henüz hazır değil.",
  "panel.divanOzet": "Divan Gücü {ep}/{toplam}",
  "panel.eylemSayisi": "{n} karar verilebilir",
  "panel.sinif.ordu": "Ordu",
  "panel.sinif.divan": "Divan",
  "panel.sinif.serbest": "Serbest",
  "panel.sinif.diger": "Diğer",
  "panel.eylemNot": "Bu kararlar yakında buradan verilebilecek.",
  "panel.sinifNot.divan": "Her biri Divan Gücü harcar.",
  "panel.sinifNot.ordu": "Mevsimde bir ordu emri verilir.",
  "panel.sinifNot.serbest": "Bedelsizdir; Divan Gücü harcamaz.",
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
  "harita.yukleniyor": "Harita çiziliyor…",
  "harita.hata": "Harita açılamadı: {hata}",
  "harita.kipler": "Harita kipi",
  "harita.yakinlas": "Yakınlaş",
  "harita.uzaklas": "Uzaklaş",
  "harita.tamami": "Haritanın tamamı",
  "harita.il.sahipsiz": "Sahipsiz",
  "harita.il.asi": "{ad} (ayaklanma)",
  "harita.il.asiAdsiz": "Ayaklanma",
  "harita.il.sayilar": "Gelir {gelir} · insan {insan} · sur {kale}",
  "harita.il.huzursuzluk": "huzursuzluk {n}",
  "harita.il.yikim": "yıkım {n}",
  "harita.il.bey": "{ad}: sana bağlılığı {n}",
  "harita.il.ordu": "{ad}: {n} bölük",
  "harita.il.kusatan": "Kuşatan: {ad}",
  "harita.ulke.taraf": "{ad} tarafını tutuyor",
  "harita.ulke.tarafsiz": "Taraf tutmuyor",
  "harita.ulke.bag": "sana bağlılığı {n}",
  "harita.ulke.ahit": "Seninle ahitli",
  "harita.ulke.konuk": "Konuğu: {adlar}",
  "menu.hakkinda": "Hakkında",
  "menu.hakkinda.yapayZeka": "Görsellerin bir kısmı yapay zekâ (Grok Imagine) ile üretilmiştir.",
};

/**
 * Divan paneli karar kartları (dil rehberi, Blok A). Her kart üç parçadır:
 * - `ad`: saray dilinde kısa karar adı (2-4 sözcük).
 * - `ima`: saray dilinde tek, imalı cümle (en çok ~110 karakter).
 * - `etki`: SADE etki satırı. Sayılar motordaki sabitlerdir (motor/eylemler.js, savas.js, kardes.js, ahit.js, tertip.js,
 *   ekonomi.js); motorda sabit değişirse satır da değişmeli. Duruma göre değişen miktar sözle anlatılır. Bedel çipleri
 *   (akçe, Divan Gücü, bekleme) ayrıca çizildiği için burada tekrarlanmaz. Terimler sade adla ya da ayraç içinde açıklanır.
 * Motorun kendi adı ("Salma sal") kartta küçük "Eski adı" etiketi olarak kalır. Metinler tarih iddiası değildir.
 * Listede olmayan kimlikte kart motorun adını gösterir.
 */
const EYLEM_KARTLARI = {
  // Ordu
  intikal: {
    ad: "Ordugâhı taşı",
    ima: "Ordu kendi toprağında yol alır Şehzadem; ne kılıç çekilir ne kale dövülür.",
    etki: "Ordu kendi illerinde en çok iki il öteye geçer, savaş olmaz · Kuşatman sürüyorsa kalkar",
  },
  sefer: {
    ad: "Sefer fermanı ver",
    ima: "Kılıç kınından çıkınca söz biter Şehzadem; gerisini talih ile ordunun bileği yazar.",
    etki: "Sonuç ordu gücüne ve şansa bağlı · Kazanırsan il ya da kuşatma · Yenilirsen asker ve Hanedan kaybı",
  },
  hucum: {
    ad: "Surlara merdiven daya",
    ima: "Kuşatma sabır ister, hücum kan; kale bugün düşer ya da yiğitler sur dibinde kalır.",
    etki: "Alırsan il hemen senin, Gaziler +3, asker −%20 · Kırılırsan asker −%30, Hanedan −2",
  },
  akin: {
    ad: "Akıncıları sal",
    ima: "Uç beyleri ganimet kokusu aldı; komşu kapının bunu unutmayacağı ise belli.",
    etki: "Hazine +6 ve üstü (ganimet) · Gaziler +5 · Halk +1 · Hedefin Görüşü düşer · %20 ihtimalle 3 bölük kayıp",
  },
  // Divan
  vergi: {
    ad: "Salma tahsil ettir",
    ima: "Hazine dolar Şehzadem; reayanın kesesiyle birlikte sabrı da incelir.",
    etki: "Olağanüstü vergi (salma): Hazineye il gelirlerinin 1,2 katı, Halk −5 · Ağırı: 2 katı, Halk −10, Ulema −2, her ilde Huzursuzluk +1",
  },
  asker: {
    ad: "Sancağa er çağır",
    ima: "Köyden gelen her yiğit orduya güç katar; tarlada kalan boşluğu ise halk sessizce sayar.",
    etki: "Ordu büyür: bölük sayısı illerinin insan gücüne, Halk desteğine ve ordu tavanına bağlı · Halk −1",
  },
  ucretli: {
    ad: "Paralı kılıç tut",
    ima: "Akçeyle gelen kılıç akçeyle gider; kese boşaldığı gün çadırlar da boşalır.",
    etki: "Ordu +4 bölük, 4 mevsimliğine · Ordu tavanına sayılmaz · Mevsimlik maaşı olağan askerin 3 katı · Gaziler −1",
  },
  taraftar: {
    ad: "Adam devşir",
    ima: "Sürgünde bile kılıç kuşanacak birkaç sadık el bulunur, yeter ki kese açılsın.",
    etki: "Ordu +4 bölük (topraksızken ya da rehineyken)",
  },
  lutuf: {
    ad: "Kese bağışla",
    ima: "Cömert el dost kazandırır; bedelini ise çoğu zaman halkın kesesi öder.",
    etki: "Hediye (ihsan): kişinin Sadakati artar, zamanla söner · Halk −1 (ulemaya verilirse düşmez)",
  },
  elci: {
    ad: "Elçiyi yola çıkar",
    ima: "Elçinin dili tatlı, heybesi dolu gerek; gerisini karşı sarayın terazisi tartar.",
    etki: "Hediye: Görüşü artar · İttifak: dost olur · Evlilik: Hanedan +2 · Hristiyan sarayla bağ Gaziler ya da Ulema'yı düşürür",
  },
  ahit: {
    ad: "Kardeşe el uzat",
    ima: "El sıkışılır ki kılıç kınında kalsın; o elin ne zaman çekileceğini ise kimse bilmez.",
    etki: "Ahit (yeminli anlaşma): 2 yıl saldırmazlık ya da ittifak · Kabul ederse karşılıklı kin −10 · Kardeşin reddedebilir",
  },
  imar: {
    ad: "Eser bina ettir",
    ima: "Taşa yazılan ad kolay silinmez; lakin harcın akçesi hazineden akar.",
    etki: "Vakıf (cami, medrese): Ulema +5, Halk +2, Gaziler −2, Huzursuzluk −1 · Han: Halk +1, il geliri artar · Sur: kale +1",
  },
  divan: {
    ad: "Arzuhalleri dinle",
    ima: "Reayanın sesi Divan'da duyulur; her hükmün ise hoşnut kalmayan bir beyi vardır.",
    etki: "Halk +4 · Ulema +2 · Huzursuzluk −2 bulunduğun ilde, −1 en huzursuz ilde · En güçlü beyinin Sadakati düşer",
  },
  ilan: {
    ad: "Adına hutbe okut",
    ima: "Cuma hutbesinde adın okunur, sikkede adın parlar; kardeşlerin ise bu sesi uzaktan da işitir.",
    etki: "Hanedan +10 · Öbür kardeşlerinin kini +10 · Timur'a bağlı ilanda Hanedan +5, Gaziler −4 · Timur Anadolu'dayken bağımsız ilan: %50 ihtimalle asker −%30, Halk −6",
  },
  tertip: {
    ad: "Perde ardında iş çevir",
    ima: "Sarayda duvarların kulağı vardır Şehzadem; fısıltı ya olgunlaşır ya sahibini ele verir.",
    etki: "Entrika (gizli plan): zamanla olgunlaşır, hazır olunca uygulanır · Bu arada açığa çıkabilir · Aynı anda en çok 2",
  },
  tertipUygula: {
    ad: "Vakti gelen işi gör",
    ima: "Olgunlaşan meyve dalda bekletilmez; ama her meyvenin tatlı çıkacağı da yazılı değildir.",
    etki: "Tutma şansı entrikanın türüne göre · Tutmazsa yarı yarıya açığa çıkar",
  },
  tedbir: {
    ad: "Muhafızları çoğalt",
    ima: "Yabancı yüz azaldıkça uyku rahatlar; belki bir hançer de gün yüzüne çıkar.",
    etki: "Koruma +1 · Sana kurulan her entrika %35 ihtimalle hemen açığa çıkar",
  },
  iade: {
    ad: "Sığınan kardeşi talep et",
    ima: "Misafir teslim edilmez derler; lakin altın, en mert ev sahibini de düşündürür.",
    etki: "Kabul edilirse kardeşin tutsağın olur · Reddedilirse kardeşinin kini +10, ev sahibinin Görüşü düşer",
  },
  infaz: {
    ad: "Kardeş kanına gir",
    ima: "Taht iki kişiyi taşımaz Şehzadem; ama dökülen kan, hanedanın hafızasından kolay silinmez.",
    etki: "Kardeşin ölür, akçesinin yarısı senin · Hanedan −14, Halk −9, Ulema −7 (Ulema desteğin yüksekse Halk ve Ulema kaybı yarıya iner) · Öbür kardeşlerinin kini +10",
  },
  saliver: {
    ad: "Kardeşe aman ver",
    ima: "Merhamet halkın dilinde dua olur; salınan kardeşin yüreğinde ise kin.",
    etki: "Hanedan +6 · Halk +5 · Ulema +2 · Kardeşin 3 bölükle bir saraya sığınır, sana kini en az 40",
  },
  siginma: {
    ad: "Yeni bir kapı çal",
    ima: "Sofra değişince ekmeğin tadı da değişir; yeni kapının da kendi hesabı vardır.",
    etki: "Başka bir sarayın konuğu olursun · Eski ev sahibinin Görüşü düşer · Harçlığın yeni ev sahibinin Görüşüne bağlı",
  },
  kacis: {
    ad: "Zindandan firar et",
    ima: "Nöbetçi uyur, kilit paslanır; talih bir gece kapıyı aralayabilir.",
    etki: "Şans %15'ten başlar (tutanın Halk desteği 40'ın altındaysa %10 artar) · Kaçarsan 4 bölükle bir saraya sığınırsın",
  },
  // Serbest
  ata: {
    ad: "Makam ver, makam al",
    ima: "Makam verilen dost kazanılır; makamdan inen ise küskünlüğünü kapıda bırakmaz.",
    etki: "Atananın Sadakati artar, azledilenin düşer · Makamın işini atananın becerisi belirler",
  },
  siyaset: {
    ad: "Devlet yolunu seç",
    ima: "Her yol bir kapıyı açar, bir başkasını kapar; hangisinin açık kalacağı senin hükmündür.",
    etki: "Etkisi seçtiğin siyasete göre · Aynı anda en çok 3 siyaset · Yürürlüğe koymak için toprak sahibi olmalısın",
  },
  tertipBirak: {
    ad: "Gizli işten el çek",
    ima: "Vaktinde bırakılan iş iz bırakmaz; harcanan akçe ise geri dönmez.",
    etki: "Süren entrika silinir · Başta ödenen akçe geri gelmez",
  },
  durus: {
    ad: "Sınır nöbetini düzenle",
    ima: "Komşu il yanarken ordu ya koşar ya bekler; ikisinin de bir bedeli vardır.",
    etki: "Ordunun yanı başındaki bir iline saldırı olunca: hep koşar, ezilmeyecekse koşar ya da yerinde kalır",
  },
  yuruyusIptal: {
    ad: "Orduyu yoldan çevir",
    ima: "Yolda dönmek ayıp sayılmaz; ayıp olan, yanlış kapıya varmaktır.",
    etki: "Verilen yürüyüş emri iptal olur; ordu yerinde kalır",
  },
  bekle: {
    ad: "Vakti kolla",
    ima: "Acele işe şeytan karışır; bazen en doğru hüküm, hiç hüküm vermemektir.",
    etki: "Hiçbir şey değişmez",
  },
};

/** Karar kartının adı, imalı cümlesi ve etki satırı ({ ad, ima, etki }); kimlik listede yoksa null (kart motorun adını gösterir). */
export function eylemKarti(tip) {
  return Object.hasOwn(EYLEM_KARTLARI, tip) ? EYLEM_KARTLARI[tip] : null;
}

/** Kabuk metni: `{ad}` yer tutucuları doldurulur. Anahtar yoksa anahtarın kendisi döner (eksik göze batsın). */
export function m(anahtar, degiskenler = {}) {
  const kalip = TR[anahtar];
  if (kalip === undefined) return anahtar;
  return kalip.replace(/\{(\w+)\}/g, (_, ad) => (degiskenler[ad] === undefined ? `{${ad}}` : String(degiskenler[ad])));
}

/** Testler için: bütün anahtarlar. */
export const ANAHTARLAR = Object.freeze(Object.keys(TR));
