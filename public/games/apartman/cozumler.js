// Apartman · what can be done about each problem.
//
// Every issue has its own answers: a leaking riser and a quarrel over a drill
// are not solved by the same four buttons. Mechanics live in TUR (shared by
// kind), wording and the people it touches live in SABLON. Rows are [tr, en, pl].

/**
 * Kinds of answer. `durable-maintenance`, `cheap-patch`, `wait` and `raise-dues`
 * keep the ids and part gains older saves and the shared engine know.
 *  - bedel: base price for a severity-2 issue (scaled by severity and site size)
 *  - parca: gain on the system it repairs
 *  - egi: keys looked up in each resident's `egilim`
 */
export const TUR = {
  "durable-maintenance": { kod: "d", bedel: 2800, parca: 12, kapatir: true, egi: ["kalici"], simge: "alet" },
  "cheap-patch": { kod: "y", bedel: 750, parca: 5, kapatir: true, egi: ["yama"], simge: "bant" },
  service: { kod: "s", bedel: 650, parca: 6, kapatir: true, egi: ["sozlesme"], simge: "sozlesme" },
  shutdown: { kod: "k", bedel: 0, parca: 0, kapatir: false, egi: ["kapat"], simge: "kilit" },
  rule: { kod: "r", bedel: 20, parca: 0, kapatir: true, egi: ["kural"], simge: "kural" },
  mediate: { kod: "m", bedel: 40, parca: 0, kapatir: true, egi: ["arabul"], simge: "cay" },
  fine: { kod: "c", bedel: 0, parca: 0, kapatir: true, egi: ["ceza"], simge: "ceza" },
  ban: { kod: "b", bedel: 0, parca: 0, kapatir: true, egi: ["yasak"], simge: "yasak" },
  free: { kod: "f", bedel: 0, parca: 0, kapatir: true, egi: ["serbest"], simge: "serbest" },
  spend: { kod: "h", bedel: 1300, parca: 4, kapatir: true, egi: ["harca"], simge: "para" },
  installments: { kod: "t", bedel: 0, parca: 0, kapatir: true, egi: ["taksit"], simge: "taksit" },
  interest: { kod: "i", bedel: 0, parca: 0, kapatir: true, egi: ["faiz"], simge: "yuzde" },
  enforce: { kod: "e", bedel: 600, parca: 0, kapatir: true, egi: ["icra"], simge: "terazi" },
  wait: { kod: "w", bedel: 0, parca: 0, kapatir: false, egi: ["ertele"], simge: "saat" },
  "raise-dues": { kod: "z", bedel: 0, parca: 0, kapatir: false, egi: ["zam"], simge: "yukari" },
  "lower-dues": { kod: "a", bedel: 0, parca: 0, kapatir: false, egi: ["indirim"], simge: "asagi" },
};
export const KOD = Object.fromEntries(Object.entries(TUR).map(([id, t]) => [t.kod, id]));

/**
 * What an answer really costs, as a share of its kind's base price: tightening a hinge is not
 * the price of a blue tarp, and neither is a façade. Lira of autumn 2026 (one unit is ten);
 * the sources are in docs/apartman/README.md. A quick fix that costs next to nothing also
 * does next to nothing (`yamaKazanci`). Whatever is not listed costs the base price.
 */
export const FIYAT_KAT = {
  i1: { d: 0.9, y: 0.25 }, "asansor-ariza": { d: 1.2, y: 0 }, "asansor-ruhsat": { d: 0.8, y: 0.5 }, "asansor-masraf": { d: 0.9, y: 1 }, "asansor-yedek2": { d: 1.5, y: 1.4 }, tasinma: { y: 0.3 },
  i4: { d: 0.5, y: 0.1, h: 1.4 }, "cati-akar": { d: 1.2, y: 0.25, h: 0.7 }, "cati-izolasyon": { d: 1.5, y: 1.8 }, "internet-kablo": { d: 0.7 }, "cati-gunes": { d: 4.2, y: 3.6 },
  i5: { d: 1, y: 0.1, h: 0.9 }, "su-kazan": { d: 1.1, y: 0.7 }, "su-sayac": { d: 1.5 }, "su-kesinti": { d: 1.1, y: 0.85 }, "kuyu-su": { d: 1, y: 0 }, "klima-su": { h: 0.4 },
  "elektrik-pano": { d: 1.3, y: 0.2 }, "elektrik-kablo": { d: 1.1, y: 0.1 }, jenerator: { d: 0.55, y: 0 },
  "isitma-paylasim": { d: 0.35 }, "isitma-kazan": { d: 1.2, y: 0 }, "yakıt-avans": { h: 2 }, "isitma-vana": { d: 0.8, y: 0 },
  "temizlik-kapici": { h: 0.4 }, "temizlik-cop": { d: 1, y: 0.05 },
  "guvenlik-kapi": { d: 0.35, y: 0 }, "yangin-merdiven": { d: 0.7, y: 0.02 }, "guvenlik-kart": { d: 0.5, y: 0.02 }, "otopark-yer": { d: 0.4 }, "otopark-cizik": { d: 0.4, y: 0.05, h: 0.5 },
  "terlik-gürültü": { h: 0.5 }, "komsu-borc": { h: 1 }, "bina-sigorta": { d: 1.3, y: 1 }, "yonetici-defter": { h: 1.3 },
  hayvan: { h: 0.45 }, "kedi-besleme": { h: 0.15 }, "kedi-disi": { h: 0.6 }, kargo: { d: 0.4 }, "kargo-dolap": { h: 2.6, y: 0 }, "dukkan-baca": { h: 2 }, "cocuk-bahce": { h: 0.5 },
  "cam-kirik": { d: 0.3, y: 0.02 }, "dis-cephe": { d: 2.4, y: 2.4 }, "su-kolon-mahkeme": { d: 1.4, y: 0.6, h: 2.6 }, "kamera-park": { d: 0.6, y: 0.15 }, "donusum-gundem": { h: 2.4 },
  "sarj-kablosu": { d: 2, y: 0.3 }, siginak: { h: 0.7 }, "hali-silkme": { h: 0.35 }, ayakkabilik: { h: 2.6 }, "giris-bisiklet": { h: 0.5 }, "zil-kacan": { d: 1 }, "neon-tabela": { h: 0.5 },
  "su-baskini-dukkan": { d: 1, y: 0.5, h: 2.2 }, guvercin: { d: 0.5, y: 0 }, "buz-merdiven": { d: 0.4, y: 0.08 },
};
export const fiyatKat = (issue, tur) => FIYAT_KAT[sablonAnahtar(issue)]?.[TUR[tur]?.kod] ?? 1;
/** Points a repair adds: a kick, a prayer or a pair of pliers mends less than a tradesman does. */
export const yamaKazanci = (issue, tur) => (tur === "cheap-patch" && fiyatKat(issue, tur) < 0.15 ? 2 : TUR[tur]?.parca || 0);

/** One line under each answer: what it really does. */
export const ETKI = {
  "durable-maintenance": ["Meseleyi bitirir, sistem sağlamlaşır.", "Ends the matter and strengthens the system.", "Kończy sprawę i wzmacnia system."],
  "cheap-patch": ["Bugün biter, birkaç hafta sonra dönebilir.", "Done today, may come back in a few weeks.", "Dziś załatwione, za parę tygodni może wrócić."],
  service: ["24 hafta yıpranmaz, her hafta ücreti var.", "No wear for 24 weeks, with a weekly fee.", "Przez 24 tygodnie bez zużycia, z tygodniową opłatą."],
  shutdown: ["Tehlikeyi durdurur, mesele kapanmaz.", "Stops the danger; the matter stays open.", "Usuwa zagrożenie, sprawa zostaje otwarta."],
  rule: ["Panoya yazılır. Tarafları dinletirsen tutar.", "Goes on the board. Holds if both sides trust you.", "Trafia na tablicę. Działa, jeśli strony ci ufają."],
  mediate: ["Tarafları barıştırır. Güvenleri düşükse tutmaz.", "Reconciles both sides. Fails if they don't trust you.", "Godzi strony. Nie zadziała, jeśli ci nie ufają."],
  fine: ["Suçlu bir daha yapmaz. Seni de affetmez.", "The culprit won't do it again. Or forgive you.", "Winny więcej tego nie zrobi. I ci nie wybaczy."],
  ban: ["Kesin çözüm. Kesin küskünlük.", "A firm solution. A firm grudge.", "Stanowcze rozwiązanie. Stanowcza uraza."],
  free: ["Özgürlük kazanır, şikâyetçi kaybeder.", "Freedom wins, the complainer loses.", "Wygrywa wolność, przegrywa skarżący."],
  spend: ["Para sorunu çözer. Kasadan.", "Money solves it. The building's money.", "Pieniądze załatwiają sprawę. Te z kasy."],
  installments: ["Borç sekiz haftada kasaya döner.", "The debt comes back to the cash box over eight weeks.", "Dług wraca do kasy w osiem tygodni."],
  interest: ["Kanuna göre ayda yüzde beş. Sana güvenen, borcun yarısını hemen öder.", "Five per cent a month, by law. Those who trust you pay half at once.", "Ustawowe pięć procent miesięcznie. Kto ci ufa, od razu płaci połowę."],
  enforce: ["Borcun çoğu gelir, komşuluk gider.", "Most of the debt comes in; neighbourliness goes out.", "Większość długu wraca, sąsiedztwo znika."],
  wait: ["Bedava. İki hafta sonra daha pahalı.", "Free. More expensive in two weeks.", "Za darmo. Za dwa tygodnie drożej."],
  "raise-dues": ["Her hafta kasaya daha çok girer.", "More money comes in every week.", "Co tydzień wpływa więcej."],
  "lower-dues": ["Herkes sevinir, kasa sevinmez.", "Everyone is happy except the cash box.", "Wszyscy zadowoleni, oprócz kasy."],
};

const BEKLE = ["w", "Ertele, izle", "Put it off and watch", "Odłóż i obserwuj"];

/**
 * konu: topic keys for `egilim`; sucu / magdur: who it is about.
 * `b` is the title of issues this file adds itself; `m` the seasons they fit.
 */
export const SABLON = {
  // ---- lift
  i1: { konu: ["asansor"], c: [["d", "Yetkili servis motoru söküp baksın", "Have the certified service strip the motor", "Niech autoryzowany serwis rozbierze silnik"], ["y", "Yağla, ses kesilsin", "Oil it until it goes quiet", "Naoliwić, żeby ucichła"], ["s", "Aylık bakım sözleşmesi imzala", "Sign a monthly maintenance contract", "Podpisać umowę na stały serwis"]] },
  "asansor-ariza": { konu: ["asansor"], magdur: ["r1", "r13"], c: [["d", "Kumanda kartını yenile", "Replace the control board", "Wymienić płytę sterującą"], ["y", "Şalteri indir kaldır, dua et", "Flip the breaker and pray", "Wyłączyć i włączyć korek, pomodlić się"], ["k", "Kabini kilitle, merdivene talim", "Lock the cabin, everyone takes the stairs", "Zamknąć kabinę, wszyscy schodami"]] },
  "asansor-ruhsat": { konu: ["asansor"], c: [["d", "Kontrolden önce eksikleri gider", "Fix the faults before the inspection", "Usunąć usterki przed kontrolą"], ["y", "Etiketi sarıya razı et", "Settle for a yellow label", "Zadowolić się żółtą etykietą"], ["s", "Bakım firmasıyla yıllık anlaş", "Hire a maintenance firm for the year", "Umówić się z firmą na cały rok"]] },
  "asansor-masraf": { konu: ["asansor"], c: [["d", "Orijinal parça, faturalı", "Genuine part, with an invoice", "Oryginalna część, z fakturą"], ["y", "Çıkma parça bulunur", "Find a second-hand part", "Znajdzie się część z odzysku"], ["m", "Servisle pazarlık çayı iç", "Have tea with the service firm and haggle", "Wypić z serwisem herbatę i się targować"]] },
  "asansor-yedek2": { konu: ["asansor"], magdur: ["r13"], c: [["d", "Halatların tamamını değiştir", "Replace all the cables", "Wymienić wszystkie liny"], ["y", "En yıpranmış halatı değiştir", "Replace only the worst cable", "Wymienić tylko najgorszą linę"], ["k", "Halat gelene kadar kabini kapat", "Shut the cabin until the cables arrive", "Zamknąć kabinę do przyjazdu lin"]] },
  tasinma: { konu: ["asansor"], c: [["h", "Paneli yenile, kapansın", "Replace the panel and be done", "Wymienić panel i po sprawie"], ["r", "Taşınana depozito kuralı", "Make movers leave a deposit", "Kaucja od przeprowadzających się"], ["y", "Çiziğin üstüne ayna as", "Hang a mirror over the scratch", "Powiesić lustro na rysie"]] },
  // ---- roof
  i4: { konu: ["cati"], magdur: ["r13"], c: [["d", "Dereyi söküp yenile", "Rip out the gutter and replace it", "Wymienić całą rynnę"], ["y", "Biri dalı çubukla açsın", "Have someone poke it clear with a stick", "Przepchnąć patykiem"], ["h", "Vinç çağır, bütün çatıyı temizlet", "Bring a lift and clean the whole roof", "Podnośnik i czyszczenie całego dachu"]] },
  "cati-akar": { konu: ["cati"], magdur: ["r13"], c: [["d", "Kiremidi kaldır, membran döşe", "Lift the tiles and lay a membrane", "Zdjąć dachówki, położyć membranę"], ["y", "Mavi branda, iki taş", "Blue tarp, two stones", "Niebieska plandeka i dwa kamienie"], ["h", "Rıza Bey'in tavanını da boyat", "Repaint Rıza's ceiling while at it", "Przy okazji pomalować sufit Rızy"]] },
  "cati-izolasyon": { konu: ["cati"], c: [["d", "Yalıtımı tam yaptır", "Do the insulation properly", "Zrobić porządną izolację"], ["y", "Yalnız rüzgâr alan tarafı yap", "Insulate only the windy side", "Ocieplić tylko stronę od wiatru"], ["s", "Yıllık çatı bakımına bağla", "Put the roof on a yearly plan", "Objąć dach stałą opieką"]] },
  "internet-kablo": { konu: ["cati"], magdur: ["r13"], sucu: ["r12"], c: [["d", "Merkezî çanak, tek hat", "One shared dish, one cable run", "Jedna antena, jeden przewód"], ["r", "Çatıya çıkan deftere yazılsın", "Everyone who goes up signs a book", "Kto wchodzi na dach, wpisuje się"], ["f", "Kiminki duruyorsa dursun", "Let them all stay", "Niech wszystkie zostaną"]] },
  "cati-gunes": { konu: ["cati"], c: [["d", "Paneli kur, ortak elektrik güneşten", "Install the panels, light the stairs with sun", "Zamontować panele, klatka na słońce"], ["y", "Önce iki panelle dene", "Try two panels first", "Najpierw dwa panele na próbę"], ["b", "Çatıya kimse bir şey takmasın", "Nobody bolts anything to the roof", "Nikt nic nie montuje na dachu"]] },
  // ---- water
  i5: { konu: ["su"], magdur: ["r2", "r3"], c: [["d", "Duvarı aç, kolonu değiştir", "Open the wall and replace the riser", "Rozkuć ścianę i wymienić pion"], ["y", "Macun, bant, havlu", "Putty, tape and a towel", "Kit, taśma i ręcznik"], ["h", "Murat'ın tavanını da yaptır", "Fix Murat's ceiling as well", "Naprawić też sufit Murata"]] },
  "su-kazan": { konu: ["su"], c: [["d", "Drenaj hattı çektir", "Lay a proper drain", "Położyć porządny drenaż"], ["y", "Nem alıcı koy, kapıyı aralık bırak", "A dehumidifier and a door left ajar", "Osuszacz i uchylone drzwi"], ["s", "Kazan dairesini bakıma bağla", "Put the boiler room under contract", "Objąć kotłownię umową"]] },
  "su-sayac": { konu: ["su"], magdur: ["r2", "r3"], c: [["d", "Her daireye ayrı sayaç", "A separate meter for each flat", "Osobny licznik dla każdego"], ["m", "Sayacı birlikte okuyun", "Read the meter together", "Odczytać licznik razem"], ["r", "Ayın biri okuma günü", "The first of the month is reading day", "Pierwszy dzień miesiąca to dzień odczytu"]] },
  "su-kesinti": { konu: ["su"], c: [["d", "Depoyu yenile, şamandırayı da", "Renew the tank and its float valve", "Wymienić zbiornik z pływakiem"], ["y", "Tankerle doldur, bugünü kurtar", "Fill it from a tanker for today", "Napełnić z cysterny na dziś"], ["r", "Kesintide saatli su kuralı", "Set water hours during cuts", "Godziny poboru wody przy awarii"]] },
  "kuyu-su": { konu: ["su", "gurultu"], magdur: ["r1", "r7"], c: [["d", "Sessiz hidrofor tak", "Fit a silent pump", "Zamontować cichy hydrofor"], ["y", "Altına eski halı koy", "Put an old rug under it", "Podłożyć stary dywan"], ["r", "Gece 23–06 arası kapalı", "Off between 11 p.m. and 6 a.m.", "Wyłączony między 23 a 6"]] },
  "klima-su": { konu: ["su"], sucu: ["r4"], magdur: ["r5"], c: [["m", "Kemal ile Ayşe'yi balkonda buluştur", "Bring Kemal and Ayşe together on the balcony", "Spotkanie Kemala i Ayşe na balkonie"], ["c", "Kemal'e yedi gün süre ver", "Give Kemal seven days to fix it", "Dać Kemalowi siedem dni"], ["h", "Gideri kasadan yaptır", "Pay for the drain from the cash box", "Zapłacić za odpływ z kasy"]] },
  // ---- electrics
  "elektrik-pano": { konu: ["elektrik"], magdur: ["r10"], c: [["d", "Panoyu komple yenile", "Replace the whole fuse box", "Wymienić całą rozdzielnię"], ["y", "Vantilatör koy, kapağı aç", "Point a fan at it and leave the lid off", "Postawić wentylator i otworzyć klapę"], ["s", "Elektrikçiyle yıllık anlaş", "Keep an electrician on contract", "Stała umowa z elektrykiem"]] },
  "elektrik-kablo": { konu: ["elektrik"], c: [["d", "Bodrum hattını baştan çek", "Rewire the basement", "Położyć nową instalację w piwnicy"], ["y", "İzole bant, bol bol", "Insulating tape, lots of it", "Taśma izolacyjna, dużo"], ["k", "Bodrumun elektriğini kes", "Cut the basement's power", "Odciąć prąd w piwnicy"]] },
  jenerator: { konu: ["elektrik"], c: [["d", "Bakımını yaptır, aküyü değiştir", "Service it and change the battery", "Zrobić przegląd i wymienić akumulator"], ["y", "Marşa bir tekme, çalışıyor işte", "Kick the starter. See? It runs", "Kopniak w rozrusznik i działa"], ["r", "Her ay deneme günü", "A test run every month", "Co miesiąc próbne uruchomienie"]] },
  // ---- heating
  "isitma-paylasim": { konu: ["isitma"], magdur: ["r4", "r5"], c: [["d", "Pay ölçerleri kalibre ettir", "Have the heat meters calibrated", "Skalibrować podzielniki"], ["m", "İki faturayı yan yana koyun", "Put the two bills side by side", "Położyć oba rachunki obok siebie"], ["f", "Eşit bölünsün, tartışma bitsin", "Split it equally and stop arguing", "Dzielić po równo i koniec kłótni"]] },
  "isitma-kazan": { konu: ["isitma"], c: [["d", "Kazanı söktür, brülörü yenile", "Strip the boiler, renew the burner", "Rozebrać kocioł, wymienić palnik"], ["y", "Dereceyi iki kıs, idare et", "Turn it down two degrees and cope", "Zmniejszyć o dwa stopnie i jakoś będzie"], ["s", "Kazan bakım sözleşmesi", "A boiler service contract", "Umowa serwisowa na kocioł"]] },
  "yakıt-avans": { konu: ["isitma", "pahali"], c: [["h", "Yakıtı kasadan al", "Buy the fuel from the cash box", "Kupić opał z kasy"], ["t", "Avansı sekiz haftaya böl", "Spread the advance over eight weeks", "Rozłożyć zaliczkę na osiem tygodni"], ["r", "Kaloriferi 07–23 arası yak", "Heating on from 7 a.m. to 11 p.m.", "Ogrzewanie od 7 do 23"]] },
  "isitma-vana": { konu: ["isitma"], magdur: ["r5"], c: [["d", "Bütün vanaları elden geçir", "Overhaul every valve", "Przejrzeć wszystkie zawory"], ["y", "Pense ile bir çevir", "One turn with the pliers", "Przekręcić kombinerkami"], ["s", "Tesisatçıyla kışlık anlaş", "Book a plumber for the winter", "Hydraulik na umowę zimową"]] },
  // ---- cleaning
  "temizlik-kapici": { konu: ["temizlik"], magdur: ["r1"], sucu: ["r10"], c: [["s", "Temizlik şirketiyle anlaş", "Hire a cleaning company", "Wynająć firmę sprzątającą"], ["r", "Kat nöbeti çizelgesi as", "Put up a rota by floor", "Powiesić grafik dyżurów pięter"], ["h", "Sevim Teyze'ye ücret bağla", "Pay Sevim for what she already does", "Płacić Sevim za to, co i tak robi"]] },
  "temizlik-cop": { konu: ["temizlik"], c: [["d", "Çöp odasını fayansla, vantilatör tak", "Tile the bin room and fit a fan", "Wyłożyć śmietnik płytkami i dać wentylator"], ["r", "Çöp akşam sekizden sonra", "Rubbish only after 8 p.m.", "Śmieci dopiero po 20:00"], ["y", "Oda kokusu as", "Hang an air freshener", "Powiesić odświeżacz"]] },
  // ---- security
  "guvenlik-kamera": { konu: ["guvenlik", "guvenlik:kamera"], magdur: ["r9"], sucu: ["r12"], c: [["r", "Kaydı tutanakla iki kişi izlesin", "Two people view it, with minutes", "Nagranie ogląda dwoje, z protokołem"], ["f", "Kaydı salonda herkese aç", "Show the footage to everyone", "Pokazać nagranie wszystkim"], ["b", "Kimseye gösterme, süresi dolunca sil", "Show nobody, delete on schedule", "Nikomu nie pokazywać, usunąć w terminie"]] },
  "guvenlik-kapi": { konu: ["guvenlik"], magdur: ["r12"], c: [["d", "Kilidi ve menteşeyi değiştir", "Replace the lock and the hinges", "Wymienić zamek i zawiasy"], ["y", "Tornavida ile bir sık", "Tighten it with a screwdriver", "Dokręcić śrubokrętem"], ["s", "Sokakla ortak gece bekçisi tut", "Share a night watchman with the street", "Nocny stróż na spółkę z ulicą"]] },
  "yangin-merdiven": { konu: ["guvenlik"], magdur: ["r13"], c: [["d", "Panik kollu kapı tak", "Fit a door with a panic bar", "Drzwi z dźwignią antypaniczną"], ["y", "Kilidi sök, ip bağla", "Take off the lock, tie it with string", "Zdjąć kłódkę, związać sznurkiem"], ["r", "Anahtar her katta camlı kutuda", "A key in a glass box on every floor", "Klucz w szklanej skrzynce na każdym piętrze"]] },
  "guvenlik-kart": { konu: ["guvenlik"], c: [["d", "Okuyucuyu yenile", "Replace the card reader", "Wymienić czytnik"], ["y", "Kapının altına takoz", "Wedge the door open", "Klin pod drzwi"], ["f", "Kartı kaldır, eski anahtar kalsın", "Drop the cards, keep the old keys", "Koniec z kartami, zostają klucze"]] },
  // ---- car park
  "otopark-yer": { konu: ["otopark"], sucu: ["r4"], magdur: ["r8"], c: [["d", "Yerleri çiz, numarala", "Paint and number the bays", "Wymalować i ponumerować miejsca"], ["m", "Kemal ile Barış'a çay ısmarla", "Buy Kemal and Barış a tea", "Postawić Kemalowi i Barışowi herbatę"], ["r", "Misafir en çok iki gece", "Guests stay two nights at most", "Goście najwyżej na dwie noce"]] },
  "otopark-cizik": { konu: ["otopark"], magdur: ["r8"], c: [["d", "Lamba ve tampon koy", "Put in a lamp and bumpers", "Zamontować lampę i odboje"], ["h", "Çiziği kasadan boyat", "Pay for the scratch", "Zapłacić za rysę"], ["y", "Duvara eski lastik as", "Hang old tyres on the wall", "Powiesić stare opony"]] },
  // ---- noise
  i2: { konu: ["gurultu"], sucu: ["r6"], magdur: ["r7"], c: [["r", "Matkap 10–18 arası, yazılı", "Drilling 10 to 6 only, in writing", "Wiercenie 10–18, na piśmie"], ["m", "Okan ile Nuran'ı bir masaya oturt", "Sit Okan and Nuran at one table", "Posadzić Okana i Nuran przy jednym stole"], ["c", "Yönetim planından ihtar çek", "Send Okan a formal warning", "Wysłać Okanowi upomnienie"]] },
  "gurultu-gece": { konu: ["gurultu"], sucu: ["r12"], magdur: ["r7"], c: [["r", "Gece 23'ten sonra kısık ses", "Keep it low after 11 p.m.", "Po 23 cicho"], ["m", "Nuran Hoca'yı kızların çayına götür", "Take Nuran to tea with the girls", "Zabrać Nuran na herbatę do dziewczyn"], ["f", "Gülmek suç değil", "Laughing is not a crime", "Śmiech to nie przestępstwo"]] },
  "gurultu-tadilat": { konu: ["gurultu"], sucu: ["r6"], magdur: ["r7"], c: [["b", "Hafta sonu kırıcı yasak", "No demolition at weekends", "W weekendy bez kucia"], ["m", "Okan'a cumartesi öğleyi ver", "Give Okan Saturday noon", "Dać Okanowi sobotnie południe"], ["c", "İkinci ihtar, bu kez cezalı", "A second warning, with a fine", "Drugie upomnienie, tym razem z karą"]] },
  "terlik-gürültü": { konu: ["gurultu"], magdur: ["r7"], sucu: ["r8"], c: [["h", "Üst kata halı al, bitsin", "Buy the flat upstairs a rug", "Kupić sąsiadowi z góry dywan"], ["m", "Barış'a ev terliği hediye et", "Give Barış a pair of soft slippers", "Podarować Barışowi miękkie kapcie"], ["f", "Apartman burası, kütüphane değil", "It's a block of flats, not a library", "To blok, nie biblioteka"]] },
  // ---- money
  i3: { konu: ["aidat"], borclu: true, c: [["t", "Taksitlendir, kimse duymasın", "Instalments, and nobody has to know", "Raty, i nikt nie musi wiedzieć"], ["i", "Gecikme tazminatını işlet", "Apply the late charge", "Naliczyć opłatę za zwłokę"], ["e", "İcra takibi başlat", "Start enforcement", "Rozpocząć egzekucję"]] },
  "kiraci-mal": { konu: ["aidat"], borclu: ["r2"], c: [["m", "Ev sahibini üçlü görüşmeye çağır", "Call the landlord into a three-way talk", "Zaprosić właściciela na rozmowę we troje"], ["t", "Murat'a taksit, ev sahibine yazı", "Instalments for Murat, a letter to the landlord", "Raty dla Murata, pismo do właściciela"], ["e", "Ev sahibine icra gönder", "Send the bailiff to the landlord", "Wysłać komornika do właściciela"]] },
  "aidat-gecikme": { konu: ["aidat"], sucu: ["r9"], magdur: ["r11"], borclu: ["r11"], c: [["b", "Listeyi indir, isim asılmaz", "Take the list down; no names on walls", "Zdjąć listę, nazwisk się nie wiesza"], ["t", "Leyla'ya sessiz taksit", "Quiet instalments for Leyla", "Ciche raty dla Leyli"], ["f", "Liste kalsın, borç borçtur", "The list stays; a debt is a debt", "Lista zostaje, dług to dług"]] },
  "komsu-borc": { konu: ["aidat"], magdur: ["r9"], c: [["h", "Muhasebeciye defteri baştan yazdır", "Have an accountant rebuild the ledger", "Niech księgowy odtworzy księgi"], ["m", "Eski yöneticiyle bir kahve iç", "Have coffee with the last manager", "Wypić kawę z poprzednim zarządcą"], ["e", "Eski yöneticiye dava aç", "Sue the last manager", "Pozwać poprzedniego zarządcę"]] },
  "site-karsilastirma": { konu: ["aidat"], sucu: ["r4"], c: [["r", "Gelir gider tablosunu panoya as", "Post the full accounts on the board", "Wywiesić pełne rozliczenie"], ["a", "Aidatı bir tık indir", "Lower the dues a notch", "Obniżyć opłaty o jeden ząbek"], ["m", "Kemal'i yan siteye geziye götür", "Take Kemal on a tour of the estate next door", "Zabrać Kemala na wycieczkę do sąsiadów"]] },
  "bina-sigorta": { konu: ["finans"], c: [["d", "Deprem ve yangın dahil tam poliçe", "Full cover, earthquake and fire included", "Pełna polisa, z trzęsieniem ziemi i pożarem"], ["y", "En ucuz poliçe, küçük yazıyı okuma", "The cheapest policy; skip the small print", "Najtańsza polisa, bez czytania drobnego druku"], ["m", "Sigortacı Kemal'in tanıdığı, konuşsun", "The agent knows Kemal; let him talk", "Agent zna Kemala, niech pogada"]] },
  "yonetici-defter": { konu: ["finans"], magdur: ["r9"], c: [["r", "Belleği tutanakla aç", "Open the USB stick with witnesses", "Otworzyć pendrive przy świadkach"], ["h", "Denetçiye incelettir", "Have it audited", "Zlecić audyt"], ["b", "Çekmeceye kilitle, geçmiş geçmişte", "Lock it away; the past is past", "Zamknąć w szufladzie, było minęło"]] },
  // ---- shared life
  hayvan: { konu: ["hayvan"], sucu: ["r1"], magdur: ["r3"], c: [["h", "Bahçeye kedi evi yaptır", "Build a cat house in the garden", "Zbudować domek dla kotów w ogrodzie"], ["r", "Kap duracak, her akşam yıkanacak", "The bowl stays, washed every evening", "Miska zostaje, myta co wieczór"], ["b", "Merdivende mama yasak", "No feeding on the stairs", "Zakaz karmienia na klatce"]] },
  "kedi-besleme": { konu: ["hayvan"], sucu: ["r1"], magdur: ["r3"], c: [["m", "Elif'e kediyi kucağına ver", "Put the cat in Elif's lap", "Posadzić Elif kota na kolanach"], ["h", "Mama köşesine raf ve tabela", "A shelf and a sign for the feeding corner", "Półka i tabliczka w kąciku karmienia"], ["b", "Kapı önü temiz kalacak", "Keep the entrance clear", "Wejście ma być czyste"]] },
  "kedi-disi": { konu: ["hayvan"], magdur: ["r1"], c: [["h", "Veteriner parasını kasadan öde", "Pay the vet from the cash box", "Zapłacić weterynarzowi z kasy"], ["m", "Belediyeden randevu al, Sevim'le git", "Book the council vet and go with Sevim", "Umówić miejskiego weterynarza, iść z Sevim"], ["f", "Doğa bildiğini yapsın", "Let nature take its course", "Niech natura robi swoje"]] },
  kargo: { konu: ["kargo"], magdur: ["r12", "r8"], c: [["d", "Diyafonu tamir ettir", "Repair the intercom", "Naprawić domofon"], ["r", "Kurye saatleri listesi as", "Post the courier hours", "Wywiesić godziny dla kurierów"], ["f", "Kapı gündüz açık kalsın", "Leave the door open in the daytime", "W dzień drzwi otwarte"]] },
  "kargo-dolap": { konu: ["kargo"], magdur: ["r12", "r8"], c: [["h", "Girişe şifreli kargo dolabı", "A parcel locker at the entrance", "Paczkomat przy wejściu"], ["y", "Eski ayakkabılık iş görür", "The old shoe rack will do", "Wystarczy stara szafka na buty"], ["m", "Cemal Usta emanet alsın", "Let Cemal hold the parcels", "Niech Cemal przyjmuje paczki"]] },
  "dukkan-baca": { konu: ["dukkan"], sucu: ["r10"], magdur: ["r1"], c: [["h", "Baca filtresini binadan yaptır", "Fit a flue filter at the building's cost", "Filtr w kominie na koszt budynku"], ["r", "Kızartma 14.00'e kadar", "No frying after 2 p.m.", "Smażenie tylko do 14:00"], ["b", "Ocağı kapattır", "Shut the kitchen down", "Zamknąć kuchnię"]] },
  "balkon-izgara": { konu: ["dukkan"], sucu: ["r10"], magdur: ["r1"], c: [["r", "Mangal yalnız bahçede", "Barbecues in the garden only", "Grill tylko w ogrodzie"], ["m", "Ortak mangal günü ilan et", "Announce a shared barbecue day", "Ogłosić wspólny dzień grilla"], ["b", "Balkonda ateş yasak", "No fire on balconies", "Zakaz ognia na balkonach"]] },
  "ortak-salon": { konu: ["ortak"], sucu: ["r12"], magdur: ["r9"], c: [["r", "Salonu saatlik kiraya ver", "Rent the hall by the hour", "Wynajmować salę na godziny"], ["f", "Düğün olsun, herkes gelsin", "Let there be a wedding, everyone's invited", "Niech będzie wesele, wszyscy zaproszeni"], ["b", "Salon toplantıya kalsın", "Keep the hall for meetings", "Sala tylko na zebrania"]] },
  "cocuk-bahce": { konu: ["cocuk"], magdur: ["r5", "r2"], sucu: ["r4"], c: [["f", "Akşam ezanına kadar top serbest", "Ball games allowed until dusk", "Piłka dozwolona do zmroku"], ["h", "File ger, kale koy", "Put up a net and a goal", "Postawić siatkę i bramkę"], ["b", "Bahçede top yasak", "No ball games in the garden", "Zakaz gry w piłkę"]] },
  "sigara-merdiven": { konu: ["ortak"], magdur: ["r7", "r3"], sucu: ["r6"], c: [["r", "Küllük terasa, merdiven temiz", "Ashtray on the terrace, clean stairs", "Popielniczka na tarasie, czysta klatka"], ["b", "Merdivende sigara yasak, tabela as", "No smoking on the stairs, with a sign", "Zakaz palenia na klatce, z tabliczką"], ["c", "Yakalanana ceza", "Fine whoever gets caught", "Kara dla przyłapanych"]] },
  "cam-kirik": { konu: ["hasar"], c: [["d", "Kırılmaz camla değiştir", "Replace it with safety glass", "Wymienić na szkło bezpieczne"], ["y", "Koli bandı, X şeklinde", "Parcel tape in an X", "Taśma pakowa na krzyż"], ["m", "Kim kırdı, çocukla konuş", "Find the child who did it and talk", "Znaleźć dziecko i porozmawiać"]] },
  "cam-balkon": { konu: ["ortak"], magdur: ["r8", "r11"], sucu: ["r0"], c: [["r", "Tek renk, tek model, izin var", "One colour, one model, allowed", "Jeden kolor, jeden model, zgoda"], ["f", "Herkes kendi balkonunun kralı", "Everyone is king of their balcony", "Każdy jest królem swojego balkonu"], ["b", "Cephe bozulmaz, cam balkon yok", "The façade stays; no glazing", "Fasada zostaje, bez zabudowy"]] },
  "dis-cephe": { konu: ["cephe"], sucu: ["r4"], magdur: ["r0"], c: [["d", "Mantolamayı başlat, peşinat kasadan", "Start the insulation, down payment from the box", "Zacząć ocieplenie, zaliczka z kasy"], ["y", "Yalnız dökülen yerleri sıvat", "Plaster only the bits falling off", "Otynkować tylko to, co odpada"], ["m", "Hasan ile Kemal'i kahveye oturt", "Get Hasan and Kemal over a coffee", "Kawa dla Hasana i Kemala"]] },
  "yonetici-secim": { konu: ["secim"], sucu: ["r9", "r4"], c: [["r", "Hesapları herkese açık tut", "Open the books to everyone", "Otworzyć księgi dla wszystkich"], ["m", "Fatma Teyze'nin çayına git", "Go to Fatma's for tea", "Iść do Fatmy na herbatę"], ["f", "Konuşsunlar, sandık orada", "Let them talk; the ballot box is there", "Niech gadają, urna czeka"]] },
  // ---- issues the shared engine or the stories file themselves
  "su-kolon-mahkeme": { konu: ["su"], magdur: ["r2", "r3", "r5"], c: [["d", "Kolonu baştan aşağı yenile", "Renew the riser from top to bottom", "Wymienić pion od góry do dołu"], ["y", "Sızan eki değiştir", "Replace the leaking joint", "Wymienić cieknące złącze"], ["h", "Üç daireye hasar öde", "Compensate the three flats", "Zapłacić trzem mieszkaniom"]] },
  "kamera-park": { konu: ["otopark", "guvenlik:kamera"], magdur: ["r4", "r8"], sucu: ["r12"], c: [["d", "Yalnız otoparka kamera tak", "A camera in the car park only", "Kamera tylko na parkingu"], ["y", "Sahte kamera, gerçek tabela", "A fake camera with a real sign", "Atrapa kamery, prawdziwa tabliczka"], ["b", "Kamera sözünü geri al", "Take back the camera promise", "Wycofać obietnicę kamery"]] },
  "donusum-gundem": { konu: ["cephe"], sucu: ["r4"], magdur: ["r0"], c: [["h", "Riskli yapı incelemesi yaptır", "Commission a structural survey", "Zlecić ekspertyzę konstrukcji"], ["r", "Karar için altı ay ortak süre", "Agree to decide within six months", "Decyzja w ciągu sześciu miesięcy"], ["b", "Dönüşüm bu dönem gündemde yok", "Redevelopment is off the table this term", "Przebudowa nie w tej kadencji"]] },
  // ---- new everyday quarrels (titles are theirs)
  "gunluk-kiralik": { b: ["14 numara günlük kiraya veriliyor", "Flat 14 is being let by the night", "Mieszkanie 14 wynajmowane na doby"], tip: "ortak", sev: 3, konu: ["guvenlik"], magdur: ["r9", "r13"], m: [2, 3], c: [["b", "İzin yok, ilan insin", "No permission; the listing comes down", "Brak zgody, ogłoszenie znika"], ["r", "Misafir kimliği kapıda yazılsın", "Guests sign in at the door", "Goście wpisują się przy wejściu"], ["f", "Valiz sesi hoş geldin sesidir", "The sound of suitcases is a welcome sound", "Stukot walizek brzmi gościnnie"]] },
  "sarj-kablosu": { b: ["Pencereden sarkan elektrikli araç kablosu", "An electric car cable hanging from a window", "Kabel do auta elektrycznego zwisa z okna"], tip: "elektrik", sistem: "elektrik", sev: 2, konu: ["elektrik", "otopark"], sucu: ["r4"], c: [["d", "Otoparka sayaçlı şarj noktası", "A metered charging point in the car park", "Ładowarka z licznikiem na parkingu"], ["y", "Kabloyu boru içinden geçir", "Run the cable through a pipe", "Przeciągnąć kabel przez rurę"], ["b", "Kablo toplanacak", "The cable has to go", "Kabel ma zniknąć"]] },
  siginak: { b: ["Sığınak eski koltuk deposuna dönmüş", "The shelter has become a sofa graveyard", "Schron zamienił się w skład starych kanap"], tip: "ortak", sev: 2, konu: ["temizlik", "guvenlik"], sucu: ["r6", "r0"], magdur: ["r3"], c: [["h", "Kamyonet tut, boşalt", "Hire a van and clear it out", "Wynająć furgonetkę i opróżnić"], ["r", "On beş gün süre, kalan bağışa", "Fifteen days, then it goes to charity", "Piętnaście dni, reszta na cele dobroczynne"], ["m", "Bahçede eşya takas günü yap", "Hold a swap day in the garden", "Urządzić w ogrodzie dzień wymiany"]] },
  "hali-silkme": { b: ["Balkondan halı silkme kavgası", "A fight over rugs shaken from balconies", "Awantura o trzepanie dywanów z balkonu"], tip: "ortak", sev: 1, konu: ["ortak"], sucu: ["r11"], magdur: ["r8"], m: [2, 3], c: [["r", "Halı cumartesi, bahçede", "Rugs on Saturdays, in the garden", "Dywany w soboty, w ogrodzie"], ["h", "Halı askısı yaptır", "Put up a carpet rail", "Postawić trzepak"], ["b", "Balkondan silkmek yasak", "No shaking from balconies", "Zakaz trzepania z balkonów"]] },
  ayakkabilik: { b: ["Kapı önünde on dört çift ayakkabı", "Fourteen pairs of shoes in the hallway", "Czternaście par butów na korytarzu"], tip: "ortak", sev: 1, konu: ["temizlik"], sucu: ["r12"], magdur: ["r7"], c: [["r", "Kapı önü en çok iki çift", "Two pairs per door at most", "Najwyżej dwie pary przed drzwiami"], ["h", "Kat başına kapaklı ayakkabılık", "A cabinet with doors on every floor", "Zamykana szafka na każdym piętrze"], ["f", "Misafir ayakkabısı berekettir", "Guests' shoes bring blessings", "Buty gości przynoszą szczęście"]] },
  "giris-bisiklet": { b: ["Giriş holünde üç bisiklet, bir puset", "Three bikes and a pram in the entrance", "Trzy rowery i wózek w holu"], tip: "ortak", sev: 1, konu: ["cocuk"], sucu: ["r5", "r11"], magdur: ["r0"], m: [0, 2, 3], c: [["h", "Merdiven altına bisiklet demiri", "A bike rack under the stairs", "Stojak na rowery pod schodami"], ["f", "Çocuk varsa puset de var", "Where there are children, there are prams", "Gdzie dzieci, tam i wózki"], ["b", "Hol boş kalacak", "The hall stays empty", "Hol ma być pusty"]] },
  "zil-kacan": { b: ["Zilleri çalıp kaçıyorlar", "Someone keeps ringing the bells and running", "Ktoś dzwoni domofonem i ucieka"], tip: "ortak", sev: 1, konu: ["cocuk"], sucu: ["r2"], magdur: ["r1", "r9"], c: [["m", "Çocuklara “zil bekçisi” rozeti ver", "Make the kids official bell guards", "Mianować dzieci strażnikami dzwonka"], ["d", "Kameralı zil paneli tak", "Fit a bell panel with a camera", "Zamontować wideodomofon"], ["c", "Ailelere yazı gönder", "Write to the parents", "Napisać do rodziców"]] },
  "neon-tabela": { b: ["Cemal'in neon tabelası gece odaya vuruyor", "Cemal's neon sign lights up a bedroom", "Neon Cemala świeci w sypialni"], tip: "dukkan", sev: 2, konu: ["dukkan"], sucu: ["r10"], magdur: ["r0", "r1"], c: [["r", "Tabela 23'te sönsün", "The sign goes dark at 11 p.m.", "Neon gaśnie o 23:00"], ["h", "Hasan ile Sevim'e kalın perde", "Thick curtains for Hasan and Sevim", "Grube zasłony dla Hasana i Sevim"], ["f", "Yanık yağ kokusundan iyidir", "It beats the smell of burnt oil", "Lepsze to niż swąd oleju"]] },
  "sosyal-medya": { b: ["Apartman grubunda kavga çıktı", "A fight broke out in the building's group chat", "Awantura na czacie budynku"], tip: "ortak", sev: 2, konu: ["ortak"], sucu: ["r6", "r4"], magdur: ["r9"], c: [["r", "Gruba kural: gece mesaj yok", "Group rule: no messages at night", "Zasada: w nocy nie piszemy"], ["m", "İkisini de arayıp konuş", "Phone them both", "Zadzwonić do obu"], ["b", "Grubu yalnız yönetici yazsın", "Only the manager may post", "Pisać może tylko zarządca"]] },
  "su-baskini-dukkan": { b: ["Nalburun bodrumunu su bastı", "The hardware shop's cellar has flooded", "Zalało piwnicę sklepu żelaznego"], tip: "su", sistem: "su", sev: 3, konu: ["su", "dukkan"], magdur: ["r10"], m: [0, 1], c: [["d", "Gideri kırıp genişlet", "Break open and widen the drain", "Rozkuć i poszerzyć odpływ"], ["y", "Motopompa kirala, bas gitsin", "Rent a pump and get it out", "Wypożyczyć pompę i po sprawie"], ["h", "Hakan'ın malını öde", "Pay for Hakan's stock", "Zapłacić Hakanowi za towar"]] },
  guvercin: { b: ["Çatı arasına güvercin yerleşti", "Pigeons have moved into the loft", "Gołębie zadomowiły się na strychu"], tip: "cati", sistem: "cati", sev: 1, konu: ["cati", "hayvan"], magdur: ["r13"], m: [2, 3], c: [["d", "Tel çek, açıkları kapat", "Mesh the gaps and seal it", "Założyć siatkę i uszczelnić"], ["y", "Korkuluk olarak eski CD as", "Hang old CDs as scarecrows", "Powiesić stare płyty jako straszaki"], ["f", "Onlar da kiracı sayılır", "Count them as tenants", "Uznać je za lokatorów"]] },
  "buz-merdiven": { b: ["Giriş basamakları buz tuttu", "The front steps are iced over", "Stopnie przy wejściu oblodzone"], tip: "guvenlik", sistem: "guvenlik", sev: 2, konu: ["guvenlik"], magdur: ["r1", "r0", "r5"], m: [1], c: [["d", "Tutunma demiri ve kaymaz bant", "A handrail and non-slip strips", "Poręcz i taśma antypoślizgowa"], ["y", "Tuz dök, karton ser", "Salt and cardboard", "Sól i karton"], ["m", "Gençlere kürek nöbeti yaz", "Give the young ones a shovelling rota", "Grafik odśnieżania dla młodych"]] },
};

/** Fallback answers for issues without their own entry. */
const GENEL = {
  sistem: [["d", "Kalıcı onarım yaptır", "Do a lasting repair", "Zrobić trwałą naprawę"], ["y", "Ucuz yama yap", "Make a cheap patch", "Zrobić tanią łatę"], ["s", "Bakım sözleşmesi yap", "Sign a maintenance contract", "Podpisać umowę serwisową"]],
  borc: [["t", "Taksitlendir", "Offer instalments", "Rozłożyć na raty"], ["i", "Gecikme tazminatını işlet", "Apply the late charge", "Naliczyć opłatę za zwłokę"], ["e", "İcra takibi başlat", "Start enforcement", "Rozpocząć egzekucję"]],
  sosyal: [["r", "Kural yaz, panoya as", "Write a rule and post it", "Spisać zasadę i wywiesić"], ["m", "Tarafları bir masaya oturt", "Sit both sides at one table", "Posadzić strony przy jednym stole"], ["h", "Parayla çöz", "Solve it with money", "Załatwić pieniędzmi"]],
  fatura: [["t", "Faturayı taksite bağlat", "Get the bill split into instalments", "Rozłożyć rachunek na raty"], ["m", "Kurumla konuş, süre iste", "Talk to the utility, ask for time", "Porozmawiać z dostawcą, poprosić o czas"], ["z", "Aidatı artır", "Raise the dues", "Podnieść opłaty"]],
};
const GENEL_FATURA = { konu: ["pahali"], c: GENEL.fatura };

/** Yearly contracts: which systems can have one and what a week costs. */
export const SOZLESME = {
  asansor: { hafta: 105, ad: ["Asansör bakım sözleşmesi", "Lift maintenance contract", "Umowa serwisowa na windę"] },
  isitma: { hafta: 80, ad: ["Kazan bakım sözleşmesi", "Boiler service contract", "Umowa serwisowa na kocioł"] },
  temizlik: { hafta: 150, ad: ["Temizlik şirketi", "Cleaning company", "Firma sprzątająca"] },
  guvenlik: { hafta: 250, ad: ["Ortak gece bekçisi", "Shared night watchman", "Wspólny nocny stróż"] },
  elektrik: { hafta: 60, ad: ["Elektrikçi anlaşması", "Electrician on call", "Elektryk na umowie"] },
  su: { hafta: 60, ad: ["Tesisat bakım anlaşması", "Plumbing contract", "Umowa hydrauliczna"] },
  cati: { hafta: 60, ad: ["Yıllık çatı bakımı", "Yearly roof care", "Roczna opieka nad dachem"] },
  otopark: { hafta: 50, ad: ["Otopark bakımı", "Car park upkeep", "Utrzymanie parkingu"] },
};

/** The budget agenda: the only way to touch the dues is a vote. */
export const BUTCE = [
  { id: "raise-dues", ad: ["Aidatı artır", "Raise the dues", "Podnieść opłaty"] },
  { id: "lower-dues", ad: ["Aidatı indir", "Lower the dues", "Obniżyć opłaty"] },
];

export const sablonAnahtar = (issue) => {
  const id = String(issue?.id || "");
  if (SABLON[id]) return id;
  // re-filed templates carry a week suffix: "hayvan@14"
  const kok = id.split("@")[0];
  return SABLON[kok] ? kok : null;
};

export function sablon(issue) {
  const k = sablonAnahtar(issue);
  if (k) return SABLON[k];
  if (issue?.type === "fatura") return GENEL_FATURA;
  if (issue?.system) return { konu: [issue.system], c: GENEL.sistem };
  if (issue?.type === "aidat") return { konu: ["aidat"], borclu: true, c: GENEL.borc };
  return { konu: [issue?.type === "secim" ? "secim" : "ortak"], c: GENEL.sosyal };
}

/** The answers offered for an issue, "put it off" always last. */
export function cozumler(issue) {
  return [...sablon(issue).c, BEKLE].map(([kod, tr, en, pl]) => ({ id: KOD[kod], ad: [tr, en, pl] }));
}
