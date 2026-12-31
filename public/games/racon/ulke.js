/* Racon Manager · Türkiye: on iki şehir, belalı semtleri, ve hangi kademede hangisinin yolu açılır.
   Saf kurallar ve haritanın çizimi; oyunun durumunu index.html tutar.

   Avlu Semti uydurmadır; oyuncu onu gerçek bir semtin içine koyar. Şehirler ve semtler gerçek adlarını taşır,
   reisler, sözler ve bir semtin neye yaradığı uydurmadır.

   Durum (S.ulke): { v: 1, yurt: "<semt>", tut: { <semt>: { week, sadakat, gidis } }, yol: <son yolculuk haftası> }.
   yurt boşsa oyuncu henüz seçmemiştir; o zamana kadar İstanbul, Eyüp sayılır. */
(function (w) {
  "use strict";
  var SEHIR = [
    { id: "istanbul", ad: "İstanbul", yer: [28.95, 41.02], semt: ["eyup", "tarlabasi", "kadikoy", "sultangazi"] },
    { id: "ankara", ad: "Ankara", yer: [32.86, 39.94], semt: ["cincin", "siteler", "mamak"] },
    { id: "izmir", ad: "İzmir", yer: [27.14, 38.42], semt: ["tepecik", "kadifekale", "karabaglar"] },
    { id: "adana", ad: "Adana", yer: [35.32, 37.0], semt: ["daglioglu", "sakirpasa", "gulbahcesi"] },
    { id: "bursa", ad: "Bursa", yer: [29.06, 40.19], semt: ["arabayatagi", "duacinari"] },
    { id: "kocaeli", ad: "Kocaeli", yer: [29.75, 40.77], semt: ["gebze", "derince"] },
    { id: "antalya", ad: "Antalya", yer: [30.71, 36.89], semt: ["zeytinkoy", "kepez"] },
    { id: "mersin", ad: "Mersin", yer: [34.64, 36.8], semt: ["demirtas", "sevketsumer"] },
    { id: "gaziantep", ad: "Gaziantep", yer: [37.38, 37.07], semt: ["duztepe", "unaldi"] },
    { id: "samsun", ad: "Samsun", yer: [36.33, 41.29], semt: ["canik", "bafra"] },
    { id: "trabzon", ad: "Trabzon", yer: [39.72, 41.0], semt: ["comlekci", "moloz"] },
    { id: "diyarbakir", ad: "Diyarbakır", yer: [40.22, 37.92], semt: ["baglar", "benusen"] },
  ];
  /* soz: semt için bir cümle; reis: orayı bugün tutan; isi: ne iş yaptığı. Türkçe, İngilizce, Lehçe. */
  var SEMT = {
    eyup: { ad: "Eyüp", huy: "saygi", soz: ["Türbe çıkışı, turist, sahte tespih. Kalabalıkta kaybolursun.", "Shrine gate, tourists, fake prayer beads. You vanish in the crowd.", "Przy wyjściu z mauzoleum: turyści i fałszywe różańce. W tłumie łatwo zniknąć."], reis: "Tombalacı Rıza", isi: ["Kaçak kumar işletmecisi", "Illegal-gambling operator", "Właściciel nielegalnego kasyna"] },
    tarlabasi: { ad: "Tarlabaşı", huy: "korku", soz: ["Dar sokak, basık Tofaş, köşe başı. Kaçacak delik çoktur.", "Narrow street, dropped Tofaş, corner. Plenty of holes to slip through.", "Wąskie uliczki, niski Tofaş i uliczne rogi. Jest gdzie uciec."], reis: "Çakır Metin", isi: ["Tarlabaşı torbacısı", "Tarlabaşı dealer", "Diler z Tarlabaşı"] },
    kadikoy: { ad: "Kadıköy", huy: "nam", soz: ["Moda iskele, bar, kabadayı. Gece burada biter.", "Moda pier, bars, hard men. Night ends here.", "Przystań w Modzie, bary i twardziele. Tutaj kończy się noc."], reis: "Haydar Usta", isi: ["Liman gözcüsü", "Port lookout", "Czujka w porcie"] },
    sultangazi: { ad: "Sultangazi", huy: "kasa", soz: ["Mahalle ağı, senet, okey. Para sessiz akar.", "Neighborhood net, IOUs, okey. Money moves quiet.", "Sąsiedzka sieć, weksle i okey. Pieniądze płyną po cichu."], reis: "Vanlı Cuma", isi: ["Senet tahsildarı", "IOU collector", "Windykator weksli"] },
    cincin: { ad: "Çinçin", huy: "korku", soz: ["Yokuş, gecekondu, yıkım tabelası. Taksi bile kapısını kilitler.", "A steep slope, shacks, demolition signs. Even taxis lock their doors.", "Stromizna, chaty, tablice wyburzeń. Nawet taksówki blokują drzwi."], reis: "Yokuş Kemal", isi: ["Yokuşun bekçisi", "Watchman of the slope", "Strażnik stromizny"] },
    siteler: { ad: "Siteler", huy: "kasa", soz: ["Mobilyacılar çarşısı. Gündüz talaş, gece tahsilat.", "The furniture makers' market. Sawdust by day, collections by night.", "Targ meblarzy. W dzień trociny, w nocy ściąganie długów."], reis: "Talaş Nihat", isi: ["Mobilyacı tahsildarı", "Collector of the furniture market", "Poborca z targu meblowego"] },
    mamak: { ad: "Mamak", huy: "korku", soz: ["Tepeden şehre bakarsın. Kavga uzun, hafıza daha uzun.", "You look down on the city. The fights are long, the memory is longer.", "Patrzysz na miasto z góry. Bójki są długie, pamięć jeszcze dłuższa."], reis: "Demir Yılmaz", isi: ["Tepe kabadayısı", "Hard man of the hill", "Twardziel ze wzgórza"] },
    tepecik: { ad: "Tepecik", huy: "kasa", soz: ["Hal, minibüs, gece pazarı. Herkes bir şey taşır, kimse sormaz.", "Wholesale hall, minibuses, night market. Everyone carries something, nobody asks.", "Hala, minibusy, nocny targ. Każdy coś niesie, nikt nie pyta."], reis: "Kasa Orhan", isi: ["Hal kâhyası", "Steward of the wholesale hall", "Zarządca hali"] },
    kadifekale: { ad: "Kadifekale", huy: "korku", soz: ["Merdiven, sur, dar geçit. Yukarı çıkan önce görülür.", "Steps, city walls, a narrow pass. Whoever climbs up is seen first.", "Schody, mury, wąskie przejście. Kto wchodzi na górę, tego widać pierwszego."], reis: "Merdiven Suat", isi: ["Sur dibi gözcüsü", "Lookout under the walls", "Czujka pod murami"] },
    karabaglar: { ad: "Karabağlar", huy: "saygi", soz: ["Atölye, ayakkabıcı, kiralık dükkân. Para esnafın çekmecesinde.", "Workshops, shoemakers, shops to let. The money sits in the traders' drawers.", "Warsztaty, szewcy, lokale do wynajęcia. Pieniądze leżą w szufladach kupców."], reis: "Köseleci Ferit", isi: ["Atölye ortağı", "Partner in the workshops", "Wspólnik z warsztatów"] },
    daglioglu: { ad: "Dağlıoğlu", huy: "korku", soz: ["Sıcakta herkes kapı önünde. Bir bakış bir hafta sürer.", "In the heat everyone sits at the door. One look lasts a week.", "W upale wszyscy siedzą przed drzwiami. Jedno spojrzenie trwa tydzień."], reis: "Şalgam Hakkı", isi: ["Kapı önü kabadayısı", "Hard man of the doorstep", "Twardziel spod drzwi"] },
    sakirpasa: { ad: "Şakirpaşa", huy: "nam", soz: ["Eski havalimanı yolu, hurdacı, depo. Tel örgü delik deşik.", "The old airport road, scrap yards, depots. The wire fence is full of holes.", "Stara droga na lotnisko, złomowiska, magazyny. W siatce same dziury."], reis: "Pist Cengiz", isi: ["Hurda depocusu", "Scrap depot keeper", "Magazynier złomu"] },
    gulbahcesi: { ad: "Gülbahçesi", huy: "korku", soz: ["Adı gül, sokağı diken. Damdan dama kaçılır.", "Rose garden by name, thorns in the street. You escape from roof to roof.", "Z nazwy różany ogród, na ulicy kolce. Ucieka się z dachu na dach."], reis: "Diken Selma", isi: ["Damların hanımı", "Lady of the roofs", "Pani dachów"] },
    arabayatagi: { ad: "Arabayatağı", huy: "kasa", soz: ["Yan sanayi, kaporta, gece vardiyası. Her parçanın iki sahibi var.", "Parts makers, body shops, night shifts. Every part has two owners.", "Części, blacharnie, nocne zmiany. Każda część ma dwóch właścicieli."], reis: "Şasi Murat", isi: ["Çift ruhsatlı kaportacı", "Body man with two sets of papers", "Blacharz z podwójnymi papierami"] },
    duacinari: { ad: "Duaçınarı", huy: "racon", soz: ["Kahve, berber, çınar altı. Yabancıyı üç kişi sorar.", "Coffee house, barber, an old plane tree. Three people ask about a stranger.", "Kawiarnia, fryzjer, stary platan. O obcego pytają trzy osoby."], reis: "Çınar Ekrem", isi: ["Kahve ağası", "Lord of the coffee house", "Pan kawiarni"] },
    gebze: { ad: "Gebze", huy: "kasa", soz: ["Fabrika, şantiye, tır kuyruğu. Vardiya bitince sokak başlar.", "Factories, building sites, a queue of lorries. When the shift ends the street begins.", "Fabryki, budowy, kolejka ciężarówek. Kończy się zmiana, zaczyna ulica."], reis: "Vardiya Turan", isi: ["Şantiye haraççısı", "Extortionist of the building sites", "Ściągacz haraczu z budów"] },
    derince: { ad: "Derince", huy: "nam", soz: ["Liman, vinç, sis. Konteynerin numarası bir gecede değişir.", "Harbour, cranes, fog. The number on a container changes overnight.", "Port, dźwigi, mgła. Numer kontenera zmienia się w jedną noc."], reis: "Vinç Rahmi", isi: ["Konteyner simsarı", "Container broker", "Pośrednik od kontenerów"] },
    zeytinkoy: { ad: "Zeytinköy", huy: "nam", soz: ["Otellere beş dakika, kartpostala bir ömür uzak.", "Five minutes from the hotels, a lifetime from the postcard.", "Pięć minut od hoteli, całe życie od pocztówki."], reis: "Şezlong Bora", isi: ["Sahil torbacısı", "Dealer of the beach", "Diler z plaży"] },
    kepez: { ad: "Kepez", huy: "kasa", soz: ["Yazlıkçı aşağıda, kira yukarıda. Betonu kim döküyorsa söz onda.", "Holidaymakers below, rents above. Whoever pours the concrete has the say.", "Na dole wczasowicze, na górze czynsze. Kto leje beton, ten ma głos."], reis: "Beton Necdet", isi: ["Arsa çantacısı", "Land speculator", "Spekulant gruntami"] },
    demirtas: { ad: "Demirtaş", huy: "nam", soz: ["Limandan çıkan ilk burada soluklanır. Kamyon farları sönük.", "What leaves the harbour catches its breath here first. The lorry lights are off.", "Co wyjeżdża z portu, tu łapie oddech. Światła ciężarówek zgaszone."], reis: "Fener Salih", isi: ["Tır parkı reisi", "Boss of the lorry park", "Szef parkingu ciężarówek"] },
    sevketsumer: { ad: "Şevket Sümer", huy: "korku", soz: ["Portakal bahçesi bitince sokak başlar. Burada geri adım yok.", "Where the orange groves end the street begins. Nobody steps back here.", "Gdzie kończą się gaje pomarańczowe, zaczyna się ulica. Tu nikt się nie cofa."], reis: "Turunç İdris", isi: ["Bahçe arkası kabadayısı", "Hard man behind the groves", "Twardziel zza gajów"] },
    duztepe: { ad: "Düztepe", huy: "racon", soz: ["Fırın kuyruğu, dar sokak, demir kapı. Kapıyı içeriden açarlar.", "A queue at the bakery, narrow streets, iron doors. They open from the inside.", "Kolejka do piekarni, wąskie ulice, żelazne drzwi. Otwiera się je od środka."], reis: "Tepsi Mustafa", isi: ["Demir kapı bekçisi", "Keeper of the iron door", "Strażnik żelaznych drzwi"] },
    unaldi: { ad: "Ünaldı", huy: "kasa", soz: ["Küçük sanayi, dokuma tezgâhı, sahte etiket. Gürültü her şeyi örter.", "Small workshops, looms, fake labels. The noise covers everything.", "Małe zakłady, krosna, fałszywe metki. Hałas zagłusza wszystko."], reis: "Etiket Zeki", isi: ["Sahte marka ustası", "Master of fake labels", "Mistrz fałszywych metek"] },
    canik: { ad: "Canik", huy: "korku", soz: ["Demirci sesi, tepe, sahil yolu. Belindekini soran olmaz.", "Blacksmiths, hills, the coast road. Nobody asks what is in your belt.", "Kowale, wzgórza, droga nad morzem. Nikt nie pyta, co masz za pasem."], reis: "Örs Kadir", isi: ["Merdiven altı demirci", "Backstairs blacksmith", "Kowal spod schodów"] },
    bafra: { ad: "Bafra", huy: "saygi", soz: ["Tütün, ova, gece sevkiyatı. Çuvalın içine bakılmaz.", "Tobacco, the plain, night loads. Nobody looks inside the sacks.", "Tytoń, równina, nocne transporty. Nikt nie zagląda do worków."], reis: "Tütün Nafiz", isi: ["Gece sevkiyatçısı", "Night shipper", "Nocny spedytor"] },
    comlekci: { ad: "Çömlekçi", huy: "nam", soz: ["Liman arkası, eski otel, yıkık merdiven. Deniz görür, polis görmez.", "Behind the harbour, old hotels, broken steps. It sees the sea and no police.", "Za portem, stare hotele, rozbite schody. Widać morze, policji nie widać."], reis: "Halat Turgay", isi: ["Liman arkası kabadayısı", "Hard man behind the harbour", "Twardziel zza portu"] },
    moloz: { ad: "Moloz", huy: "saygi", soz: ["Balıkçı, minibüs, dolgu. Dalga gibi gelir, kaya gibi durur.", "Fishmongers, minibuses, reclaimed shore. Comes like a wave, stands like a rock.", "Rybacy, minibusy, nasyp. Przychodzi jak fala, stoi jak skała."], reis: "Dalga Osman", isi: ["İskele ağası", "Lord of the pier", "Pan przystani"] },
    baglar: { ad: "Bağlar", huy: "racon", soz: ["Kalabalık cadde, yüksek apartman, bir sürü göz. Balkon haber ajansıdır.", "Crowded avenues, tall blocks, many eyes. Every balcony is a news agency.", "Tłoczne aleje, wysokie bloki, mnóstwo oczu. Każdy balkon to agencja prasowa."], reis: "Balkon Yusuf", isi: ["Cadde tahsildarı", "Collector of the avenue", "Poborca z alei"] },
    benusen: { ad: "Benusen", huy: "korku", soz: ["Yamaç, dam, merdiven. Yol bitince kestirme başlar.", "Hillside, roofs, steps. Where the road ends the short cuts begin.", "Zbocze, dachy, schody. Gdzie kończy się droga, zaczynają się skróty."], reis: "Kestirme Ferhat", isi: ["Yamaç kuryesi", "Courier of the hillside", "Kurier ze zbocza"] },
  };
  /* Avlu'nun durduğu semt, yeni hayata küçük bir şey katar. */
  var HUY = {
    saygi: { ek: 4, ad: ["Saygı +4", "Respect +4", "Szacunek +4"] },
    korku: { ek: 4, ad: ["Korku +4", "Fear +4", "Strach +4"] },
    nam: { ek: 3, ad: ["Nam +3", "Name +3", "Rozgłos +3"] },
    racon: { ek: 4, ad: ["Racon +4", "Racon +4", "Racon +4"] },
    kasa: { ek: 2500, ad: ["Kasa +₺2.500", "Cash +₺2,500", "Kasa +2 500 ₺"] },
  };
  var KADEMELER = ["serseri", "delikanli", "kabadayi", "agabey", "baba", "aile_reisi", "hanedan"];
  var SIRA = Object.keys(SEMT);
  var SEHRI = {};
  SEHIR.forEach(function (c) {
    c.semt.forEach(function (s) { SEHRI[s] = c; });
  });
  var num = function (v, d) { return typeof v === "number" && isFinite(v) ? v : d; };
  var kes = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  function normalize(raw) {
    var u = raw && typeof raw === "object" ? raw : {};
    var tut = {};
    var eski = u.tut && typeof u.tut === "object" ? u.tut : {};
    SIRA.forEach(function (id) {
      var t = Object.prototype.hasOwnProperty.call(eski, id) ? eski[id] : null;
      if (!t || typeof t !== "object") return;
      tut[id] = { week: Math.max(1, Math.floor(num(t.week, 1))), sadakat: kes(num(t.sadakat, 40), 0, 100), gidis: Math.max(0, Math.floor(num(t.gidis, 0))) };
    });
    var yurt = typeof u.yurt === "string" && SEHRI[u.yurt] ? u.yurt : "";
    if (yurt) delete tut[yurt];
    return { v: 1, yurt: yurt, tut: tut, yol: Math.max(0, Math.floor(num(u.yol, 0))) };
  }
  function ev(u) { return (u && u.yurt) || "eyup"; }

  /* Kuş uçuşu kilometre. */
  function uzak(a, b) {
    var r = Math.PI / 180;
    var x1 = a.yer[0] * r, y1 = a.yer[1] * r, x2 = b.yer[0] * r, y2 = b.yer[1] * r;
    return 12742 * Math.asin(Math.sqrt(Math.pow(Math.sin((y2 - y1) / 2), 2) + Math.cos(y1) * Math.cos(y2) * Math.pow(Math.sin((x2 - x1) / 2), 2)));
  }
  /* Kendi şehrin önce, sonra en yakından en uzağa. */
  function sira(yurt) {
    var c = SEHRI[yurt];
    return SEHIR.slice().sort(function (a, b) { return uzak(c, a) - uzak(c, b); });
  }
  function sirasi(yurt, il) {
    return sira(yurt).map(function (c) { return c.id; }).indexOf(il);
  }
  /* Kabadayılıkta kendi şehrin ve iki komşu; ondan sonra her kademede üç şehir daha. */
  function kademe(yurt, il) {
    var n = sirasi(yurt, il);
    return n <= 2 ? "kabadayi" : n <= 5 ? "agabey" : n <= 8 ? "baba" : "aile_reisi";
  }
  function acik(yurt, il, stage) {
    return KADEMELER.indexOf(stage) >= KADEMELER.indexOf(kademe(yurt, il));
  }
  function bedel(yurt, semt) {
    var c = SEHRI[semt];
    return Math.round((60000 + sirasi(yurt, c.id) * 11000) * (1 + 0.2 * c.semt.indexOf(semt)) / 1000) * 1000;
  }
  /* Haftalık pay: bedel sekiz ayda döner. Sadakat 20'nin altındaysa kimse ödemez. */
  function pay(yurt, semt, sadakat) {
    return sadakat < 20 ? 0 : Math.round(bedel(yurt, semt) / 32 / 100) * 100;
  }
  function yolParasi(yurt, semt) { return 2500 + sirasi(yurt, SEHRI[semt].id) * 400; }
  /* Üç kapı: parayı bas, masaya otur ya da göz dağı ver. Ucuz olan kesin değildir. */
  var YOLLAR = {
    al: { ad: ["Satın al", "Buy them out", "Wykup"], kat: 1, not: ["Parayı basarsın, kimse itiraz etmez.", "You put the money down and nobody objects.", "Kładziesz pieniądze i nikt nie protestuje."] },
    masa: { ad: ["Masaya otur", "Sit at the table", "Usiądź do stołu"], kat: 0.7, not: ["Saygın konuşur. Tutmazsa saygı −1.", "Your respect does the talking. If it fails: respect −1.", "Mówi twój szacunek. Gdy się nie uda: szacunek −1."] },
    goz: { ad: ["Göz dağı ver", "Show your teeth", "Pokaż zęby"], kat: 0.45, not: ["Korkun konuşur. Dosya kabarır, racon −3. Tutmazsa nam −2.", "Fear does the talking. The file swells, racon −3. If it fails: name −2.", "Mówi strach. Teczka puchnie, racon −3. Gdy się nie uda: rozgłos −2."] },
  };
  function sans(yol, rep) {
    if (yol === "al") return 100;
    if (yol === "masa") return Math.round(kes(30 + num(rep.saygi, 0) * 0.55, 30, 85));
    return Math.round(kes(25 + num(rep.korku, 0) * 0.6, 25, 80));
  }
  function fiyat(yurt, semt, yol) { return Math.round(bedel(yurt, semt) * YOLLAR[yol].kat / 500) * 500; }

  /* Bir hafta: sadakat üç iner, sokak masası iki geri koyar; pay ancak sadakat tutuyorsa gelir. */
  function hafta(u, ekip) {
    var yurt = ev(u), olan = [];
    Object.keys(u.tut).forEach(function (id) {
      var t = u.tut[id];
      t.sadakat = kes(t.sadakat - (ekip ? 1 : 3), 0, 100);
      var p = pay(yurt, id, t.sadakat);
      if (t.sadakat <= 0) delete u.tut[id];
      olan.push({ id: id, pay: t.sadakat <= 0 ? 0 : p, koptu: t.sadakat <= 0 });
    });
    return olan;
  }

  /* ---- harita ---- */
  var veri = null, bekleyen = null;
  /* Yollar ayrı dosyada durur; harita ilk istendiğinde bir kez gelir. */
  function getir() {
    if (veri) return Promise.resolve(veri);
    if (!bekleyen) {
      bekleyen = import("./ulke-veri.js").then(function (m) { return (veri = m.ULKE); }, function (e) { bekleyen = null; throw e; });
    }
    return bekleyen;
  }
  /* o: { yurt, stage, tut, sec (semt), il (şehir), act (düğme adı), kapaliYok } */
  function ciz(o) {
    if (!veri) return "";
    var kutu = o.il ? sehirKutusu(o.il) : [172, 420, 1548, 770];
    var ince = Math.max(0.35, kutu[2] / 1548);
    var yollar = SIRA.map(function (id) {
      var c = SEHRI[id];
      var kilit = !o.kapaliYok && !acik(o.yurt, c.id, o.stage);
      var sinif = "u-s" + (id === o.yurt ? " ev" : o.tut && o.tut[id] ? " sen" : kilit ? " kilit" : "") + (id === o.sec ? " on" : "");
      return '<path class="' + sinif + '" d="' + veri.semt[id] + '" data-act="' + o.act + '" data-id="' + id + '"/>';
    }).join("");
    var adlar = SEHIR.map(function (c) {
      var p = veri.sehir[c.id];
      var kilit = !o.kapaliYok && !acik(o.yurt, c.id, o.stage);
      return o.il && o.il !== c.id ? "" : o.il ? "" : '<text class="u-ad' + (kilit ? " kilit" : "") + '" font-size="56" stroke-width="10" x="' + (p[0] + (KAY[c.id] || [0, 0])[0]) + '" y="' + (p[1] + (KAY[c.id] || [0, 0])[1]) + '">' + c.ad + "</text>";
    }).join("");
    if (o.il) adlar = SEHRI_BUL(o.il).semt.map(function (id) {
      var p = veri.yer[id];
      return '<text class="u-ad" font-size="' + (56 * ince).toFixed(1) + '" stroke-width="' + (10 * ince).toFixed(1) + '" x="' + p[0] + '" y="' + p[1] + '">' + SEMT[id].ad + "</text>";
    }).join("");
    return '<svg class="u-harita" viewBox="' + kutu.join(" ") + '" aria-hidden="true" focusable="false" style="--u-ince:' + ince.toFixed(2) + '">' +
      '<path class="u-kara" d="' + veri.kara + '"/><path class="u-tr" d="' + veri.tr + '"/><path class="u-il" d="' + veri.il + '"/>' + yollar + adlar + "</svg>";
  }
  /* Marmara'da adlar üst üste binmesin. */
  var KAY = { istanbul: [-52, -26], kocaeli: [92, -4], bursa: [-26, 34], izmir: [18, 0], ankara: [0, 0], antalya: [-30, 10], mersin: [-26, 40], adana: [26, -50], gaziantep: [40, 44], samsun: [0, -10], trabzon: [0, -12], diyarbakir: [0, 0] };
  function SEHRI_BUL(il) { return SEHIR.filter(function (c) { return c.id === il; })[0]; }
  function sehirKutusu(il) {
    var b = veri.sehir[il], en = b[4] - b[2], boy = b[5] - b[3], p = Math.max(en, boy) * 0.12 + 6;
    en += p * 2; boy += p * 2;
    /* yatık bir levha: harita kartı hep aynı boyda dursun */
    var oran = 1.75, w0 = Math.max(en, boy * oran), h0 = w0 / oran;
    return [Math.round((b[2] + b[4]) / 2 - w0 / 2), Math.round((b[3] + b[5]) / 2 - h0 / 2), Math.round(w0), Math.round(h0)];
  }

  w.RaconUlke = {
    SEHIR: SEHIR, SEMT: SEMT, HUY: HUY, YOLLAR: YOLLAR, SIRA: SIRA,
    normalize: normalize, ev: ev, sehri: function (s) { return SEHRI[s]; }, sira: sira, kademe: kademe, acik: acik,
    bedel: bedel, fiyat: fiyat, pay: pay, yolParasi: yolParasi, sans: sans, hafta: hafta, uzak: uzak,
    getir: getir, hazir: function () { return !!veri; }, ciz: ciz,
  };
})(typeof window !== "undefined" ? window : globalThis);
