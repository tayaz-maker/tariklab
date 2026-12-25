// Apartman · things that happen because of the time of year, not because of a
// story line: the first cold morning, New Year's Eve, a lift inspection, a small
// earthquake. At most one a week, each once a year. Effects use uygula() in
// motor.js. [tr, en, pl]

import { KONUK_OLAY } from "./konuklar.js";

const p = (s, id) => s.building?.parts?.find((x) => x.id === id)?.condition ?? 60;

/** hafta: window inside the year (1..48). */
const MEVSIM = [
  { id: "kalorifer", hafta: [3, 7], kim: ["r0", "r5", "r4"],
    b: ["Kalorifer ne zaman yansın?", "When does the heating go on?", "Kiedy włączamy ogrzewanie?"],
    g: ["Hasan “kasımdan önce yakılmaz” diyor. Ayşe “kızım montla ödev yapıyor” diyor. Kemal'in elinde geçen yılın faturası var.", "Hasan: “Never before November.” Ayşe: “My girl does her homework in her coat.” Kemal is holding last year's bill.", "Hasan: „Nigdy przed listopadem.” Ayşe: „Mała odrabia lekcje w kurtce.” Kemal trzyma zeszłoroczny rachunek."],
    sec: [
      { id: "bugun", ad: ["Bugün yak", "Light it today", "Włącz dziś"], etki: { kasa: -520, parca: { isitma: 2 }, guven: { r5: 8, r1: 3, r0: -3, r4: -3 } } },
      { id: "kasim", ad: ["Kasımın birinde", "On the first of November", "Pierwszego listopada"], etki: { guven: { r0: 6, r4: 3, r5: -6, r2: -3 } } },
      { id: "vana", ad: ["Yakalım, herkes vanasını açsın", "Light it, each opens their own valve", "Włączmy, każdy odkręca swój zawór"], etki: { kasa: -300, guven: { r3: 4, r4: 4, r5: -2 } } },
    ] },
  { id: "asure", hafta: [35, 38], kim: ["r9"],
    b: ["Fatma Teyze aşure kaynattı", "Fatma has made ashure", "Fatma ugotowała aşure"],
    g: ["Koca bir kazan. On altı kapı var. Fatma kâseleri sayarken soruyor: “Kime gitmesin?” Soru, tuzak.", "A huge pot, sixteen doors. Fatma counts the bowls and asks: “Who shouldn't get one?” The question is a trap.", "Wielki gar, szesnaścioro drzwi. Fatma liczy miski i pyta: „Kto ma nie dostać?” To pytanie to pułapka."],
    sec: [
      { id: "hepsi", ad: ["Hepsine gitsin, ben dağıtırım", "Everyone gets one, I'll carry them", "Każdy dostanie, ja rozniosę"], etki: { kasa: -40, hepsi: 3, guven: { r9: 5 } } },
      { id: "borclu", ad: ["Aidat borcu olana gitmesin", "Not to those who owe dues", "Nie dla tych, co zalegają"], etki: { guven: { r4: 3, r11: -9, r2: -7, r6: -5, r9: -3 } } },
      { id: "bilir", ad: ["Fatma Teyze bilir", "Fatma knows best", "Fatma wie najlepiej"], etki: { guven: { r9: 7, r0: 2 }, bil: ["r9"] } },
    ] },
  { id: "yilbasi", hafta: [12, 13], kim: ["r12", "r7", "r9"],
    b: ["Yılbaşı gecesi", "New Year's Eve", "Sylwester"],
    g: ["Selin'in evinde parti var. Nuran saati gösteriyor. Fatma tombala torbasını almış, davet bekliyor.", "There's a party at Selin's. Nuran is pointing at the clock. Fatma has brought her bingo bag and is waiting to be asked.", "U Selin impreza. Nuran wskazuje zegar. Fatma wzięła worek z tombolą i czeka na zaproszenie."],
    sec: [
      { id: "hol", ad: ["Partiyi hole indir, herkes davetli", "Move the party to the hall, everyone's invited", "Przenieś imprezę do holu, dla wszystkich"], etki: { kasa: -120, hepsi: 5, parca: { temizlik: -4 }, iliski: ["r7", "r12", 14] } },
      { id: "bir", ad: ["Saat birde biter", "Over at one o'clock", "Koniec o pierwszej"], etki: { guven: { r7: 6, r12: -2 } } },
      { id: "goz", ad: ["Yılda bir gece, göz yum", "One night a year, look away", "Jedna noc w roku, przymknij oko"], etki: { guven: { r12: 8, r8: 3, r7: -8 } } },
    ] },
  { id: "ilk-kar", hafta: [13, 20], hava: "kar", kim: ["r8", "r1", "r6"],
    b: ["Kar girişi kapattı", "Snow has blocked the entrance", "Śnieg zasypał wejście"],
    g: ["Barış motorla kaydı, bir şeyi yok. Sevim kapıdan çıkamıyor. Okan “kürek bende” diyor; ilk kez doğru alet, doğru saat.", "Barış slid on his bike but he's fine. Sevim can't get out. Okan says “I've got a shovel”: for once, the right tool at the right hour.", "Barış wywrócił się na motorze, nic mu nie jest. Sevim nie może wyjść. Okan mówi „mam łopatę”: raz właściwe narzędzie o właściwej porze."],
    sec: [
      { id: "beraber", ad: ["Hep beraber küreyin", "Shovel it together", "Odśnieżcie razem"], etki: { guven: { r6: 8, r1: 6, r8: 5, r0: 3 }, parca: { guvenlik: 4 }, hepsi: 1 } },
      { id: "firma", ad: ["Firma çağır", "Call a company", "Wezwij firmę"], etki: { kasa: -380, parca: { guvenlik: 5, otopark: 3 }, guven: { r0: -3, r4: 3 } } },
      { id: "gunes", ad: ["Güneş eritir", "The sun will melt it", "Słońce stopi"], etki: { guven: { r1: -7, r8: -5, r5: -4 }, parca: { guvenlik: -4 } } },
    ] },
  { id: "kazan-gece", hafta: [14, 23], kim: ["r13", "r3", "r10"], sart: (s) => p(s, "isitma") < 66,
    b: ["Kazan gece üçte sustu", "The boiler went quiet at three in the morning", "Kocioł ucichł o trzeciej w nocy"],
    g: ["Dışarısı eksi dört, sabaha altı saat var. Elif “basınç düşmüş” diyor. Rıza battaniyeyle kapında.", "It's minus four outside and six hours to dawn. Elif says “the pressure's dropped”. Rıza is at your door in a blanket.", "Na dworze minus cztery, do świtu sześć godzin. Elif mówi „spadło ciśnienie”. Rıza stoi u ciebie w kocu."],
    sec: [
      { id: "acil", ad: ["Acil servis, gece tarifesi", "Emergency engineer, night rate", "Pogotowie, taryfa nocna"], etki: { kasa: -1500, parca: { isitma: 12 }, hepsi: 3, guven: { r13: 5 } } },
      { id: "corba", ad: ["Herkes Cemal'in dükkânına: ocak sıcak, çorba var", "Everyone to Cemal's: the stove's hot, there's soup", "Wszyscy do Cemala: piec grzeje, jest zupa"], etki: { kasa: -90, hepsi: 4, parca: { isitma: -4 }, guven: { r10: 9 } } },
      { id: "sabah", ad: ["Sabahı bekleyelim", "Wait for morning", "Poczekajmy do rana"], etki: { hepsi: -5, parca: { isitma: -3 }, guven: { r5: -5, r13: -4 } } },
    ] },
  { id: "asansor-denetim", hafta: [20, 24], kim: ["r3", "r13"], denetim: true,
    b: ["Asansör muayenesi bugün", "Lift inspection today", "Dziś przegląd windy"],
    g: ["Muayene kuruluşu geldi. Mühendis kabinde zıplıyor, Elif not alıyor. Etiket rengi birazdan kapıya yapışacak.", "The inspection body is here. The engineer is jumping in the cabin, Elif is taking notes. In a moment a coloured label goes on the door.", "Przyjechała jednostka kontrolna. Inżynier podskakuje w kabinie, Elif notuje. Za chwilę na drzwiach pojawi się kolorowa etykieta."],
    sec: [
      { id: "olsun", ad: ["Etiket neyse o, as", "Post whatever colour it is", "Powieś, jaki by nie był"], etki: { denetim: true } },
      { id: "cay", ad: ["Mühendise çay ısmarla", "Offer the engineer tea", "Poczęstuj inżyniera herbatą"], etki: { denetim: true, guven: { r3: -2, r9: 2 } } },
      { id: "ertele", ad: ["Muayeneyi ertelet", "Have it postponed", "Przełóż przegląd"], etki: { guven: { r3: -7, r13: -4 }, parca: { asansor: -4 } } },
    ] },
  { id: "fidan", hafta: [26, 31], kim: ["r0", "r4", "r5"],
    b: ["Bahçeye bir ağaç", "A tree for the garden", "Drzewo do ogrodu"],
    g: ["Belediye bedava fidan dağıtıyor. Hasan ıhlamur, Kemal süs eriği istiyor. Ayşe'nin kızı “muz” diyor.", "The council is handing out free saplings. Hasan wants a linden, Kemal an ornamental plum. Ayşe's daughter says “banana”.", "Miasto rozdaje darmowe sadzonki. Hasan chce lipy, Kemal śliwy ozdobnej. Córka Ayşe mówi „banan”."],
    sec: [
      { id: "ihlamur", ad: ["Ihlamur, gölgesi torunlara", "Linden: shade for the grandchildren", "Lipa: cień dla wnuków"], etki: { guven: { r0: 8, r1: 4, r9: 3 }, parca: { temizlik: 2 } } },
      { id: "erik", ad: ["Süs eriği, fotoğrafı güzel", "Plum: it photographs well", "Śliwa: ładna na zdjęciach"], etki: { guven: { r4: 7, r3: 2 } } },
      { id: "cocuk", ad: ["Çocuklar seçsin", "Let the children choose", "Niech wybiorą dzieci"], etki: { guven: { r5: 8, r2: 6 }, hepsi: 1 } },
    ] },
  { id: "tasinma-gunu", hafta: [30, 38], kim: ["r8", "r3"],
    b: ["Bir buzdolabı, dört adam, bir asansör", "One fridge, four men, one lift", "Jedna lodówka, czterech ludzi, jedna winda"],
    g: ["Beşinci kata yeni biri taşınıyor. Hamallar “asansöre sığar” diyor. Elif metreyle ölçüyor: sığmaz.", "Someone is moving in on the fifth floor. The movers say “it'll fit in the lift”. Elif measures: it won't.", "Na piąte ktoś się wprowadza. Tragarze mówią „wejdzie do windy”. Elif mierzy: nie wejdzie."],
    sec: [
      { id: "vinc", ad: ["Cepheden vinçle çıksın", "Hoist it up the façade", "Niech wjedzie dźwigiem"], etki: { kasa: -300, guven: { r3: 6, r8: 2 }, hepsi: 1 } },
      { id: "sigar", ad: ["Zorlayın, sığar", "Push, it'll fit", "Pchajcie, wejdzie"], etki: { parca: { asansor: -9 }, guven: { r3: -6, r13: -4, r6: 3 } } },
      { id: "merdiven", ad: ["Merdivenden, herkes el atsın", "Up the stairs, everyone lends a hand", "Schodami, wszyscy pomagają"], etki: { hepsi: 2, parca: { temizlik: -3 }, guven: { r8: 5, r6: 4 } } },
    ] },
  { id: "su-kesintisi", hafta: [36, 45], kim: ["r4", "r7", "r2"],
    b: ["Su üç gün yok", "No water for three days", "Trzy dni bez wody"],
    g: ["Şebekede çalışma varmış. Depo yarım. Kemal küvetini doldurmuş, kapısını da kilitlemiş.", "They're working on the mains. The tank is half full. Kemal has filled his bathtub and locked his door.", "Pracują przy sieci. Zbiornik w połowie. Kemal napełnił wannę i zamknął drzwi na klucz."],
    sec: [
      { id: "esit", ad: ["Depoyu saatli aç, herkese eşit", "Open the tank by the clock, equal shares", "Woda na godziny, po równo"], etki: { hepsi: 2, guven: { r7: 5, r4: -4 } } },
      { id: "tanker", ad: ["Tanker getir", "Bring in a tanker", "Sprowadź cysternę"], etki: { kasa: -620, hepsi: 4, parca: { su: 1 } } },
      { id: "kuvet", ad: ["Kemal'in küvetini kamuya aç", "Nationalise Kemal's bathtub", "Upaństwowić wannę Kemala"], etki: { hepsi: 3, guven: { r4: -13 }, grup: "kuvet" } },
    ] },
  { id: "dugun", hafta: [38, 46], kim: ["r8", "r7", "r6"],
    b: ["Düğün konvoyu avluya girdi", "A wedding convoy rolls into the courtyard", "Orszak weselny wjeżdża na dziedziniec"],
    g: ["B bloktan gelin çıkıyor. Davul, zurna, on dört araba. Barış'ın motoru davulcunun altında kaldı.", "A bride is leaving Block B. Drum, zurna, fourteen cars. The drummer is sitting on Barış's bike.", "Z bloku B wychodzi panna młoda. Bęben, zurna, czternaście aut. Bębniarz siedzi na motorze Barışa."],
    sec: [
      { id: "ac", ad: ["Avluyu iki saatliğine ver", "Lend them the courtyard for two hours", "Oddaj dziedziniec na dwie godziny"], etki: { hepsi: 3, guven: { r8: -3, r7: -4 }, parca: { otopark: -4 } } },
      { id: "sokak", ad: ["Konvoy sokakta kalsın", "The convoy stays in the street", "Orszak zostaje na ulicy"], etki: { guven: { r7: 6, r4: 3 }, hepsi: -1 } },
      { id: "halay", ad: ["Sen de halaya gir", "Join the dance", "Dołącz do tańca"], etki: { hepsi: 5, parca: { guvenlik: -4, temizlik: -3 }, grup: "halay" } },
    ] },
  { id: "bos-bina", hafta: [41, 46], kim: ["r9", "r12"],
    b: ["Bina boşaldı", "The building has emptied out", "Budynek opustoszał"],
    g: ["Beş daire yazlıkta. Fatma “kapıda biri dolaşıyor” diyor. Işıkları kim yakıp söndürecek?", "Five flats are away for the summer. Fatma says “someone's been hanging around the door”. Who will switch the lights on and off?", "Pięć mieszkań na wakacjach. Fatma mówi „ktoś kręci się pod drzwiami”. Kto będzie zapalał i gasił światła?"],
    sec: [
      { id: "nobet", ad: ["Işık nöbeti: her gece başka daire", "A light rota: a different flat each night", "Dyżur świateł: co noc inne mieszkanie"], etki: { parca: { guvenlik: 5 }, guven: { r9: 5, r12: 3, r8: 2 } } },
      { id: "bekci", ad: ["Ağustosta sokakla ortak bekçi", "Share a watchman with the street in August", "W sierpniu stróż na spółkę z ulicą"], etki: { kasa: -1000, parca: { guvenlik: 10 }, guven: { r9: 6 } } },
      { id: "kim", ad: ["Bu binayı kim soysun", "Who would rob this building", "Kto by okradał ten budynek"], etki: { parca: { guvenlik: -7 }, guven: { r9: -7, r13: -2 } } },
    ] },
  { id: "klima-sigorta", hafta: [38, 47], hava: "sicak", kim: ["r4", "r10", "r3"],
    b: ["On altı klima, bir sigorta", "Sixteen air conditioners, one fuse", "Szesnaście klimatyzatorów, jeden bezpiecznik"],
    g: ["Saat üçte herkes aynı anda açtı, bina karardı. Cemal'in dolabında kırk kilo et var ve o et sabırsız.", "At three o'clock everyone switched on at once and the building went dark. Cemal has forty kilos of meat in the fridge and it is impatient.", "O trzeciej wszyscy włączyli naraz i budynek zgasł. Cemal ma w lodówce czterdzieści kilo mięsa, a mięso się niecierpliwi."],
    sec: [
      { id: "guc", ad: ["Güç artışı başvurusu, yeni kablo", "Apply for more power, new cable", "Wniosek o większą moc, nowy kabel"], etki: { kasa: -2400, parca: { elektrik: 12 }, guven: { r3: 5, r10: 5 } } },
      { id: "sira", ad: ["Kat kat sırayla çalışsın", "Take turns, floor by floor", "Włączać na zmianę, piętrami"], etki: { parca: { elektrik: 3 }, guven: { r7: 4, r4: -5 } } },
      { id: "mangal", ad: ["Et bozulmadan mangalı yak", "Light the barbecue before the meat spoils", "Rozpal grilla, zanim mięso się zepsuje"], etki: { hepsi: 4, guven: { r10: 6, r1: -2 }, parca: { elektrik: -2, temizlik: -2 }, kasa: -40 } },
    ] },
  // ---- any season
  { id: "kesinti", hafta: [6, 48], kim: ["r4", "r0", "r9"], olasi: 0.3,
    b: ["Elektrik gitti, asansörde biri var", "Power cut, and someone's in the lift", "Nie ma prądu, a ktoś jest w windzie"],
    g: ["Karanlıktan Kemal'in sesi geliyor: “Ben önemli biriyim!” Hasan mum dağıtıyor. Fatma dua mı ediyor, gülüyor mu, belli değil.", "Kemal's voice from the dark: “I am an important person!” Hasan is handing out candles. It's unclear whether Fatma is praying or laughing.", "Z ciemności głos Kemala: „Jestem ważną osobą!” Hasan rozdaje świece. Nie wiadomo, czy Fatma się modli, czy śmieje."],
    sec: [
      { id: "servis", ad: ["Yetkili servisi bekle, kabine dokunma", "Wait for the certified service, don't touch it", "Czekaj na serwis, nie ruszaj kabiny"], etki: { guven: { r3: 5, r7: 3, r4: -4 } } },
      { id: "indir", ad: ["Makine dairesinden elle indir", "Lower it by hand from the machine room", "Opuść ręcznie z maszynowni"], etki: { guven: { r4: 9, r0: 3, r3: -4 }, parca: { asansor: -4 } } },
      { id: "sohbet", ad: ["Kapı aralığından çay uzat, sohbet et", "Pass tea through the gap and chat", "Podaj herbatę przez szparę i pogadaj"], etki: { hepsi: 2, guven: { r4: 5, r9: 3 }, bil: ["r4"] } },
    ] },
  { id: "sallanti", hafta: [8, 48], kim: ["r3", "r13", "r5"], olasi: 0.16,
    b: ["3,9", "3.9", "3,9"],
    g: ["Gece 04.12, on beş saniye. Avizeler hâlâ sallanıyor. Herkes pijamayla avluda, ilk kez aynı yerde ve aynı fikirde.", "4:12 a.m., fifteen seconds. The lamps are still swinging. Everyone is in the courtyard in pyjamas, for once in the same place and of the same mind.", "4:12 w nocy, piętnaście sekund. Żyrandole jeszcze się kołyszą. Wszyscy w piżamach na dziedzińcu, po raz pierwszy w jednym miejscu i jednego zdania."],
    sec: [
      { id: "inceleme", ad: ["Binaya deprem incelemesi iste", "Request an earthquake survey", "Zamów ekspertyzę sejsmiczną"], etki: { kasa: -2800, hepsi: 4, guven: { r3: 7, r13: 4 }, parca: { guvenlik: 4 } } },
      { id: "yoklama", ad: ["Yoklama al, çay yap, toplanma yerini göster", "Take a roll call, make tea, show the assembly point", "Sprawdź listę, zrób herbatę, wskaż miejsce zbiórki"], etki: { kasa: -20, hepsi: 4, guven: { r7: 3 } } },
      { id: "yatin", ad: ["“Geçti, yatın”", "“It's over, go to bed”", "„Już po wszystkim, spać”"], etki: { hepsi: -4, guven: { r3: -5, r5: -5 } } },
    ] },
  { id: "derbi", hafta: [4, 34], kim: ["r6", "r8", "r7"], olasi: 0.3,
    b: ["Derbi gecesi", "Derby night", "Derbowy wieczór"],
    g: ["Bina ikiye bölündü, sınır dördüncü kattan geçiyor. Okan tencere, Barış korna hazırlamış. Nuran kulak tıkacı dağıtmayı teklif ediyor.", "The building is split in two and the border runs through the fourth floor. Okan has a saucepan ready, Barış a horn. Nuran offers to hand out earplugs.", "Budynek podzielony, granica biegnie przez czwarte piętro. Okan ma garnek, Barış klakson. Nuran proponuje rozdać zatyczki."],
    sec: [
      { id: "perde", ad: ["Hole perde as, hep beraber izleyin", "Hang a sheet in the hall, watch it together", "Powieś prześcieradło w holu, oglądajcie razem"], etki: { kasa: -60, hepsi: 3, guven: { r6: 5, r8: 5, r7: -3 }, iliski: ["r6", "r8", 10] } },
      { id: "sessiz", ad: ["Gol serbest, korna yasak", "Goals allowed, horns banned", "Gole wolno, klaksonów nie"], etki: { guven: { r7: 6, r6: -3, r8: -3 } } },
      { id: "taraf", ad: ["Atkını tak, taraf ol", "Put on your scarf and pick a side", "Załóż szalik i wybierz stronę"], etki: { guven: { r6: 7, r8: -5 }, hepsi: 1 } },
    ] },
  { id: "kira-kagidi", hafta: [16, 48], kim: ["r5", "r4"], olasi: 0.35,
    b: ["Ayşe'nin kira kâğıdı", "Ayşe's rent letter", "List w sprawie czynszu Ayşe"],
    g: ["Ev sahibi kirayı ikiye katlamak istiyor, yasal tavan yüzde 31. Ayşe “taşınırsak kızın okulu değişir” diyor. Kemal “piyasa” diyor.", "Her landlord wants to double the rent; the legal cap is 31 per cent. Ayşe says “if we move, my girl changes school”. Kemal says “it's the market”.", "Właściciel chce podwoić czynsz, a ustawowy limit to 31 procent. Ayşe mówi „jak się wyprowadzimy, mała zmieni szkołę”. Kemal mówi „rynek”."],
    sec: [
      { id: "dilekce", ad: ["Yasal sınırı göster, cevabı beraber yazın", "Show her the legal limit, write the reply together", "Pokaż jej ustawowy limit, napiszcie odpowiedź razem"], etki: { guven: { r5: 11, r3: 4, r12: 3, r4: -3 } } },
      { id: "ara", ad: ["Ev sahibini ara, orta yolu bul", "Call the landlord, find a middle way", "Zadzwoń do właściciela, znajdź złoty środek"], etki: { guven: { r5: 7, r4: 1 } } },
      { id: "degil", ad: ["Bu benim işim değil", "That's not my job", "To nie moja sprawa"], etki: { guven: { r5: -9, r2: -4, r12: -3 } } },
    ] },
  { id: "kapici-dairesi", hafta: [9, 40], kim: ["r1", "r12", "r15"], olasi: 0.4,
    b: ["Boş kapıcı dairesi", "The caretaker's empty flat", "Puste mieszkanie dozorcy"],
    g: ["Hakan depo istiyor. Selin “çamaşırhane olsun” diyor. Sevim “orada rahmetlinin düdüğü var” diyor.", "Hakan wants it for storage. Selin says “make it a laundry”. Sevim says “the old caretaker's whistle is still in there”.", "Hakan chce tam magazynu. Selin mówi „zróbmy pralnię”. Sevim mówi „tam jest jeszcze gwizdek dawnego dozorcy”."],
    sec: [
      { id: "kira", ad: ["Hakan'a depo diye kirala", "Rent it to Hakan as storage", "Wynajmij Hakanowi na magazyn"], etki: { kasa: 520, guven: { r1: -4, r12: -3, r4: 3 } } },
      { id: "camasir", ad: ["Çamaşırhane ve oturma köşesi", "A laundry and a sitting corner", "Pralnia i kącik do siedzenia"], etki: { kasa: -1900, hepsi: 3, guven: { r12: 6, r11: 6, r5: 4 }, parca: { temizlik: 5 } } },
      { id: "duduk", ad: ["Düdüğü çerçevelet, kapıyı kilitle", "Frame the whistle and lock the door", "Opraw gwizdek i zamknij drzwi"], etki: { guven: { r1: 8, r0: 5, r9: 3 }, kasa: -10 } },
    ] },
];
/** The seasons first, then the people who come and go (konuklar.js). */
export const MEVSIM_OLAY = [...MEVSIM, ...KONUK_OLAY];
/** The body of a door story; a guest's second one begins with what they remember. */
export const olayGovde = (o, s) => (typeof o.g === "function" ? o.g(s) : o.g);

/** Lift label by condition, the way Turkish inspections colour them. */
export function asansorEtiketi(kondisyon) {
  return kondisyon >= 72 ? "yesil" : kondisyon >= 56 ? "mavi" : kondisyon >= 40 ? "sari" : "kirmizi";
}
export const ETIKET = {
  yesil: { ad: ["Yeşil etiket: güvenli", "Green label: safe", "Zielona etykieta: bezpieczna"], renk: "#3fae6a" },
  mavi: { ad: ["Mavi etiket: hafif kusurlu", "Blue label: minor faults", "Niebieska etykieta: drobne usterki"], renk: "#3d7fd1" },
  sari: { ad: ["Sarı etiket: kusurlu", "Yellow label: faulty", "Żółta etykieta: wadliwa"], renk: "#e6b52e" },
  kirmizi: { ad: ["Kırmızı etiket: kullanılamaz", "Red label: not to be used", "Czerwona etykieta: zakaz używania"], renk: "#d6402f" },
};
