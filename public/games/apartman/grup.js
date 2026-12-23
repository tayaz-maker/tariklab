// Apartman · the building's group chat. Threads are one to three messages by
// people we know; a few react to what really happened last week. Once in a while
// somebody asks the manager something and the answer has a price. [tr, en, pl]

import { hava, takvim } from "./takvim.js";

const p = (s, id) => s.building.parts.find((x) => x.id === id)?.condition ?? 60;
const son = (s, k, f = () => true) => (s.apt?.rapor?.olay || []).some((o) => o.k === k && f(o));
const acik = (s, id) => s.issues.some((i) => i.status === "acik" && String(i.id).split("@")[0] === id);
const T = { guz: (_s, t) => t.mevsim === 0, kis: (_s, t) => t.mevsim === 1, bahar: (_s, t) => t.mevsim === 2, yaz: (_s, t) => t.mevsim === 3 };
const hv = (x) => (_s, _t, h) => h === x;

/** m: [who, tr, en, pl]. `w` > 1 means it is about this very week. */
export const SOHBET = [
  // ---- any week
  { id: "gunaydin", m: [["r9", "Hayırlı sabahlar 🌹 Cumanız mübarek olsun", "Good morning everyone 🌹 Have a blessed Friday", "Dzień dobry wszystkim 🌹 Dobrego piątku"], ["r12", "Fatma Teyze bugün çarşamba", "Fatma, it's Wednesday", "Fatma, jest środa"], ["r9", "Olsun kızım", "Never mind, dear", "Nie szkodzi, dziecko"]] },
  { id: "kapi-kim", m: [["r1", "Kapımı çalan kimdi", "Who knocked on my door", "Kto pukał do moich drzwi"], ["r8", "Kurye olabilir", "Maybe a courier", "Może kurier"], ["r1", "Sen kuryesin zaten", "You are a courier", "Ty jesteś kurierem"]] },
  { id: "asansor-dolu", m: [["r13", "Asansörü yedinciye çağıran insin", "Whoever called the lift to the seventh, get off", "Kto wezwał windę na siódme, niech wysiada"], ["r0", "Merdiven sağlıktır", "Stairs are healthy", "Schody to zdrowie"], ["r13", "Sen birinci kattasın Hasan", "You live on the first floor, Hasan", "Ty mieszkasz na pierwszym, Hasan"]] },
  { id: "yanlis-grup", m: [["r6", "abi 200 kilo alçı lazım gece indiririz", "mate I need 200 kilos of plaster we'll unload at night", "stary potrzebuję 200 kilo gipsu, rozładujemy w nocy"], ["r6", "yanlış grup", "wrong group", "zła grupa"], ["r7", "Doğru grup.", "Right group.", "Dobra grupa."]] },
  { id: "makarna", m: [["r12", "Tuz var mı kimde", "Does anyone have salt", "Ma ktoś sól"], ["r5", "Bende var, gelsin", "I do, come over", "Mam, przychodź"], ["r4", "Bu grup resmî duyurular içindir", "This group is for official announcements", "Ta grupa służy do ogłoszeń"]] },
  { id: "tapu", m: [["r4", "Yan sitede metrekare 95.000 olmuş", "Next door a square metre is now 95,000", "Obok metr kosztuje już 95 000"], ["r0", "Olsun", "So what", "No i co"], ["r4", "Hiç", "Nothing", "Nic"]] },
  { id: "excel", m: [["r3", "Tabloyu güncelledim, üçüncü sekmeye bakın", "I've updated the table, see the third tab", "Zaktualizowałam tabelę, patrzcie trzecia zakładka"], ["r10", "Açılmıyor bende", "It won't open for me", "U mnie się nie otwiera"], ["r3", "Cemal Usta onu fırının ekranından açma", "Cemal, not on the oven display", "Cemal, nie na wyświetlaczu pieca"]] },
  { id: "avukat", m: [["r14", "Müvekkilim bu gruptaki mesajları okumuştur.", "My client has read the messages in this group.", "Moja klientka zapoznała się z wiadomościami w tej grupie."], ["r9", "Melis kızım sen misin", "Melis dear, is that you", "Melis, dziecko, to ty?"], ["r14", "Evet.", "Yes.", "Tak."]] },
  { id: "bant", m: [["r15", "Bant geldi, yeni parti", "New batch of tape is in", "Przyszła nowa partia taśmy"], ["r6", "ayır abi üç tane", "put aside three for me", "odłóż mi trzy"], ["r3", "Lütfen ayırma", "Please don't", "Proszę nie odkładać"]] },
  { id: "ses-kaydi", m: [["r9", "🎤 Sesli mesaj 4:12", "🎤 Voice message 4:12", "🎤 Wiadomość głosowa 4:12"], ["r8", "Özet geçebilir mi biri", "Can someone sum it up", "Może ktoś streścić"], ["r11", "Aşure tarifi. Vermiyor.", "It's the ashure recipe. She won't give it.", "Przepis na aşure. Nie podaje go."]] },
  { id: "sifre", m: [["r12", "Ortak wifi şifresi neydi", "What was the shared wifi password", "Jakie było hasło do wspólnego wifi"], ["r6", "aidatiodedim123", "ipaidmydues123", "zaplacilemczynsz123"], ["r4", "Bunu kim koydu", "Who chose this", "Kto to ustawił"]] },
  { id: "komsu-dizi", m: [["r9", "Dizi başladı ses kısık olsun", "My show is on, keep it down please", "Zaczął się serial, proszę ciszej"], ["r7", "Fatma Hanım sizin sesiniz geliyor", "Fatma, it's yours we can hear", "Fatma, to panią słychać"]] },
  { id: "hali", m: [["r8", "Kafama halı tozu yağdı", "I've just been dusted by a carpet", "Właśnie spadł na mnie kurz z dywanu"], ["r11", "Pardon", "Sorry", "Przepraszam"], ["r8", "Kaskım vardı, sorun yok", "I had my helmet on, no harm done", "Miałem kask, nic się nie stało"]] },
  { id: "toplanti-soru", m: [["r5", "Toplantı kaçtaydı", "What time is the meeting", "O której zebranie"], ["r4", "Yazıyor yukarıda", "It says so above", "Jest napisane wyżej"], ["r5", "Yukarıda halı var", "Above there's a carpet", "Wyżej jest dywan"]] },
  { id: "cocuk-gol", m: [["r2", "Bizimki gol atmış", "My boy scored a goal", "Mój strzelił gola"], ["r4", "Camıma", "Into my window", "W moje okno"], ["r2", "Evet ama güzel gol", "Yes but it was a lovely goal", "Tak, ale piękny gol"]] },
  { id: "tespit", m: [["r7", "“Herkez” değil “herkes”.", "It's “everyone”, not “every one”.", "Pisze się „naprawdę”, nie „na prawdę”."], ["r6", "tamam hocam", "ok miss", "dobrze, pani profesor"], ["r7", "“Hocam” büyük harfle.", "“Miss” takes a capital.", "„Pani” wielką literą."]] },
  { id: "sari-kedi", m: [["r1", "Sarı kedi kimin", "Whose is the ginger cat", "Czyj jest rudy kot"], ["r0", "Kendisinin", "Its own", "Swój własny"]] },
  { id: "su-borusu", m: [["r2", "Tavandan ses geliyor", "The ceiling is making a noise", "Sufit wydaje dźwięki"], ["r3", "Ne diyor", "What is it saying", "Co mówi"], ["r2", "Şıp", "Drip", "Kap"]], sart: (s) => p(s, "su") < 62 },
  { id: "bes-dakika", m: [["r8", "Aşağı iniyorum 5 dk", "Coming down, 5 minutes", "Schodzę, 5 minut"], ["r13", "Asansörle mi", "By lift", "Windą?"], ["r8", "O zaman 25", "Then 25", "To 25"]], sart: (s) => p(s, "asansor") < 60 },
  { id: "otopark-isik", m: [["r4", "34 plakalı gri araç, farları açık", "Grey car, lights left on", "Szare auto, światła włączone"], ["r13", "Kaç 34", "Which plate", "Jaka rejestracja"], ["r4", "Benimmiş", "It's mine", "To moje"]] },
  { id: "matkap-saat", m: [["r7", "Saat 22.04.", "It is 22:04.", "Jest 22:04."], ["r6", "saatiniz ileri hocam", "your clock is fast miss", "pani zegarek się spieszy"], ["r7", "Atom saati.", "It's an atomic clock.", "To zegar atomowy."]], sart: (s) => !s.flags?.chainFlags?.gurultuYasak },
  { id: "misafir", m: [["r13", "Damat geliyor yer ayırın", "My son-in-law is coming, save a spot", "Przyjeżdża zięć, zostawcie miejsce"], ["r8", "Her gün geliyor zaten", "He comes every day", "Przyjeżdża codziennie"], ["r13", "Bugün arabayla", "Today by car", "Dziś autem"]] },
  { id: "cop-saat", m: [["r1", "Çöpü 7'den önce çıkaran kim", "Who puts their rubbish out before 7", "Kto wystawia śmieci przed 19"], ["r12", "Bizden değil", "Not us", "Nie my"], ["r1", "Poşette ders notu var kızım", "There are lecture notes in the bag, dear", "W worku są notatki z wykładu, dziecko"]] },
  { id: "komsuluk", m: [["r9", "Kim hasta, çorba yaptım", "Who's ill? I've made soup", "Kto chory? Ugotowałam zupę"], ["r12", "Hepimiz", "All of us", "Wszystkie"], ["r2", "Ben de fena sayılmam", "I'm not feeling great either", "Ja też nie najlepiej"]] },
  { id: "eski-foto", m: [["r0", "1978. Soldan ikinci benim", "1978. Second from the left is me", "1978. Drugi od lewej to ja"], ["r5", "Ne güzel bahçe", "What a lovely garden", "Jaki piękny ogród"], ["r0", "Orası şimdi otopark", "That's the car park now", "Teraz jest tam parking"]] },
  { id: "yarisma", m: [["r10", "Günün menüsü mercimek, pide, dumansız", "Today's menu: lentil soup, pide, no smoke", "Dziś: zupa z soczewicy, pide, bez dymu"], ["r1", "Son kısmı yalan", "The last bit is a lie", "To ostatnie to kłamstwo"]] },
  { id: "yonetici-nerede", m: [["r4", "Yönetici bu grubu okuyor mu", "Does the manager read this group", "Czy zarząd czyta tę grupę"], ["r9", "Okuyor, iki tik mavi", "Yes, two blue ticks", "Czyta, dwa niebieskie znaczki"], ["r4", "O zaman selamlar", "In that case, regards", "W takim razie pozdrawiam"]] },
  { id: "emekli", m: [["r0", "Emekli maaşı yattı", "The pension has come in", "Przyszła emerytura"], ["r9", "Bereketli olsun", "May it go far", "Niech starczy na długo"], ["r0", "Gitti bile", "It's already gone", "Już jej nie ma"]] },
  { id: "kapi-kolu", m: [["r12", "Kapı kolu elimde kaldı", "The door handle came off in my hand", "Klamka została mi w ręce"], ["r6", "getir takarım", "bring it, I'll fix it", "przynieś, założę"], ["r7", "Yarın takın.", "Fix it tomorrow.", "Proszę jutro."]], sart: (s) => p(s, "guvenlik") < 62 },
  { id: "akilli-ev", m: [["r3", "Dairem beni tanımadı, dışarıda kaldım", "My smart home didn't recognise me, I'm locked out", "Mój inteligentny dom mnie nie poznał, stoję za drzwiami"], ["r0", "Anahtar diye bir şey var", "There's this thing called a key", "Jest coś takiego jak klucz"]] },
  { id: "video", m: [["r9", "▶ Limonun bilinmeyen 40 faydası", "▶ 40 secret benefits of lemons", "▶ 40 nieznanych zalet cytryny"], ["r8", "Teyze 40'ını da izledim", "I watched all 40", "Obejrzałem wszystkie 40"], ["r9", "Aferin oğlum", "Good boy", "Dobry chłopak"]] },
  { id: "ozel-gun", m: [["r5", "Kızım bugün okudu: “Yangında kullanmayınız”", "My girl read her first sign today: “Do not use in case of fire”", "Mała przeczytała dziś: „Nie używać w razie pożaru”"], ["r7", "Aferin. Yarın virgülleri çalışalım.", "Well done. Commas tomorrow.", "Brawo. Jutro przecinki."]] },
  { id: "sessiz-grup", m: [["r7", "Bu grubu 1 yıl sessize aldım.", "I have muted this group for a year.", "Wyciszyłam tę grupę na rok."], ["r6", "👍", "👍", "👍"], ["r7", "O neydi?", "What was that?", "A to co?"]] },
  // ---- the seasons and the sky
  { id: "yagmur-riza", sart: hv("yagmur"), w: 3, m: [["r13", "Başladı", "It's started", "Zaczęło się"], ["r8", "Ne başladı Rıza Bey", "What has, Rıza", "Co się zaczęło, Rıza"], ["r13", "Yağmur. Bende. İçeride.", "Rain. At mine. Indoors.", "Deszcz. U mnie. W środku."]] },
  { id: "firtina", sart: hv("firtina"), w: 3, m: [["r4", "Çatıdan bir şey uçtu, kiminse", "Something flew off the roof, whose is it", "Coś zleciało z dachu, czyje to"], ["r6", "çanak mı", "a dish?", "antena?"], ["r4", "Çatı", "The roof", "Dach"]] },
  { id: "sis", sart: hv("sis"), w: 3, m: [["r5", "Dışarısı görünmüyor", "You can't see a thing outside", "Nic nie widać na zewnątrz"], ["r0", "İyi", "Good", "I dobrze"]] },
  { id: "kar-okul", sart: hv("kar"), w: 3, m: [["r5", "Okullar tatil 🎉", "Schools are closed 🎉", "Szkoły zamknięte 🎉"], ["r2", "Bizim çocuklar yazmış bunu benim telefondan", "My kids wrote that on my phone", "To moje dzieci napisały z mojego telefonu"], ["r5", "Bizimki de benimkinden", "Mine did it on mine", "A moja z mojego"]] },
  { id: "sicak", sart: hv("sicak"), w: 3, m: [["r9", "Balkonda yatan çıplak kim", "Who is sleeping naked on the balcony", "Kto śpi nago na balkonie"], ["r6", "şortum var teyze ten rengi", "I'm wearing shorts, they're beige", "mam spodenki, w kolorze skóry"]] },
  { id: "ilk-soguk", sart: T.guz, m: [["r1", "Kazan ne zaman yanar evladım", "When does the boiler go on, dear", "Kiedy włączą kocioł, dziecko"], ["r0", "Kasımda", "In November", "W listopadzie"], ["r1", "Hangi kasım", "Which November", "W którym listopadzie"]] },
  { id: "tursu", sart: T.guz, m: [["r9", "Turşu kuruyorum, kavanozu olan getirsin", "I'm making pickles, bring your jars", "Robię kiszonki, przynieście słoiki"], ["r8", "Bende kask var", "I've got a helmet", "Mam kask"]] },
  { id: "petek", sart: T.kis, m: [["r5", "Petekler ılık", "The radiators are lukewarm", "Kaloryfery są letnie"], ["r4", "Bende sıcak", "Mine are hot", "U mnie gorące"], ["r5", "Vananı biraz kıs Kemal Bey", "Then turn your valve down, Kemal", "To niech pan przykręci zawór"]] },
  { id: "yilbasi-tombala", sart: (_s, t) => t.yilHafta >= 11 && t.yilHafta <= 13, w: 2, m: [["r9", "Tombala bende, 90 taş tamam", "I've got the bingo set, all 90 pieces", "Mam tombolę, wszystkie 90 żetonów"], ["r13", "Geçen sene 77 yoktu", "Number 77 was missing last year", "W zeszłym roku brakowało 77"], ["r9", "77'yi ben çizdim", "I drew a new one", "77 narysowałam"]] },
  { id: "bahar-temizlik", sart: T.bahar, m: [["r1", "Yarın hep beraber merdiven yıkıyoruz", "We're all washing the stairs together tomorrow", "Jutro wszyscy razem myjemy schody"], ["r12", "🙋", "🙋", "🙋"], ["r6", "şehir dışındayım", "I'm out of town", "jestem poza miastem"], ["r7", "Matkabınız burada.", "Your drill isn't.", "Wiertarka jest na miejscu."]] },
  { id: "polen", sart: T.bahar, m: [["r8", "Hapşuran kim, merdiven yankılandı", "Who sneezed, the whole stairwell echoed", "Kto kichnął, niosło się po całej klatce"], ["r0", "Ihlamur", "The linden", "Lipa"]] },
  { id: "karpuz", sart: T.yaz, m: [["r10", "Karpuz kestim gelen yesin", "I've cut a watermelon, help yourselves", "Pokroiłem arbuza, częstujcie się"], ["r2", "Çocuklar indi bile", "The kids are already there", "Dzieci już zbiegły"], ["r10", "Karpuz bitti", "It's gone", "Już go nie ma"]] },
  { id: "yazlik", sart: T.yaz, m: [["r13", "Yazlıktayız, çiçekleri sulayan?", "We're at the summer house. Plants, anyone?", "Jesteśmy na letnisku. Kto podleje kwiaty?"], ["r1", "Ben sularım", "I will", "Ja podleję"], ["r13", "Balkondakiler plastik", "The ones on the balcony are plastic", "Te na balkonie są plastikowe"], ["r1", "Üç gündür suluyorum", "I've been watering them for three days", "Podlewam je od trzech dni"]] },
  { id: "elektrik-fatura", sart: T.yaz, m: [["r4", "Klimalar yüzünden sigorta atıyor", "The fuses keep blowing because of the air conditioners", "Klimatyzatory wybijają bezpieczniki"], ["r5", "Sizinki de klima", "Yours is one too", "Pana to też klimatyzator"], ["r4", "Benimki inverter", "Mine has an inverter", "Mój ma inwerter"]] },
  // ---- last week, in their own words
  { id: "zam-sonrasi", sart: (s) => son(s, "oylama", (o) => o.ok && o.t === "raise-dues"), w: 9, m: [["r6", "aidat mı arttı bana mı öyle geldi", "did the dues go up or is it me", "opłaty wzrosły czy mi się zdaje"], ["r11", "Sana öyle gelmedi", "It's not you", "Nie zdaje ci się"], ["r13", "Asansör de çıksın artık", "Maybe the lift could go up too", "To niech winda też pojedzie w górę"]] },
  { id: "bant-sonrasi", sart: (s) => son(s, "oylama", (o) => o.ok && o.t === "cheap-patch"), w: 7, m: [["r3", "Kayda geçsin: karşıydım", "For the record: I was against it", "Do protokołu: byłam przeciw"], ["r6", "tutar bu", "it'll hold", "wytrzyma"], ["r3", "Tarih de geçsin kayda", "Note the date as well", "Datę też proszę zapisać"]] },
  { id: "ret-sonrasi", sart: (s) => son(s, "oylama", (o) => !o.ok), w: 6, m: [["r9", "Toplantı nasıldı", "How was the meeting", "Jak było na zebraniu"], ["r4", "Kısa", "Short", "Krótko"], ["r2", "Börek vardı", "There was börek", "Był börek"]] },
  { id: "usta-sonrasi", sart: (s) => son(s, "oylama", (o) => o.ok && o.t === "durable-maintenance"), w: 7, m: [["r7", "Usta galoş giydi. Not ettim.", "The builder wore shoe covers. I made a note.", "Fachowiec założył ochraniacze na buty. Zanotowałam."], ["r3", "Fatura da kesti", "He gave a receipt too", "Wystawił też rachunek"], ["r0", "Bizim zamanımızda fatura yoktu, usta vardı", "In our day there were no receipts, there were craftsmen", "Za naszych czasów rachunków nie było, byli fachowcy"]] },
  { id: "patladi-sonrasi", sart: (s) => son(s, "yama-patladi"), w: 9, m: [["r3", "Geçen haftaki mesajıma cevap yazıyorum: demiştim", "Replying to my own message: I told you so", "Odpowiadam na swoją wiadomość: a nie mówiłam"], ["r6", "bant kalitesiz", "it's the tape's fault", "taśma słaba"], ["r15", "Bant kaliteli", "The tape is fine", "Taśma jest dobra"]] },
  { id: "kriz-sonrasi", sart: (s) => son(s, "kriz"), w: 9, m: [["r4", "Bunu üç haftadır yazıyoruz", "We've been writing this for three weeks", "Piszemy o tym od trzech tygodni"], ["r9", "Üç değil dört", "Four, not three", "Nie trzy, cztery"], ["r13", "Ben defterden baktım: beş", "I checked my diary: five", "Sprawdziłem w dzienniku: pięć"]] },
  { id: "rakip-sonrasi", sart: (s) => Boolean(s.apt?.rakip && !s.apt.rakip.bitti), w: 4, m: [["r9", "Kapıma kâğıt getirdiler", "Someone brought a paper to my door", "Ktoś przyniósł mi papier pod drzwi"], ["r8", "Neyin kâğıdı", "What paper", "Jaki papier"], ["r9", "Yönetici bu grupta evladım", "The manager is in this group, dear", "Zarząd jest w tej grupie, dziecko"]] },
  { id: "tur-sonrasi", sart: (s) => son(s, "tur"), w: 5, m: [["r5", "Dün gece merdivende fener gördüm", "I saw a torch on the stairs last night", "W nocy widziałam latarkę na schodach"], ["r9", "Hırsız mı", "A burglar?", "Złodziej?"], ["r1", "Yönetici. Kapı kollarını deniyordu.", "The manager. Trying the door handles.", "Zarząd. Sprawdzał klamki."], ["r9", "Aynı şey", "Same thing", "Na jedno wychodzi"]] },
  { id: "soz-sonrasi", sart: (s) => son(s, "soz-tuttu"), w: 7, m: [["r9", "Söz verip tutan ilk yönetici", "First manager ever to keep a promise", "Pierwszy zarządca, co dotrzymał słowa"], ["r0", "Yetmiş dokuzda bir tane vardı", "There was one in seventy-nine", "W siedemdziesiątym dziewiątym był jeden"], ["r9", "O da taşındı", "And he moved away", "I też się wyprowadził"]] },
  { id: "soz-bozuk", sart: (s) => son(s, "soz-bozdu"), w: 8, m: [["r11", "Söz ne kadar sürüyordu bu binada", "How long does a promise last in this building", "Ile trwa słowo w tym budynku"], ["r6", "seçime kadar", "until the election", "do wyborów"]] },
  { id: "yok-sonrasi", sart: (s) => son(s, "toplanti-yok"), w: 5, m: [["r4", "Sandalyeleri dizdik kimse gelmedi", "We set out the chairs and nobody came", "Rozstawiliśmy krzesła, nikt nie przyszedł"], ["r2", "Ben geldim", "I came", "Ja byłem"], ["r4", "Yönetici gelmedi", "The manager didn't", "Zarządu nie było"]] },
  { id: "secim-sonrasi", sart: (s) => son(s, "secim-gecti"), w: 9, m: [["r9", "Hayırlı olsun yöneticim 🌹", "Congratulations, manager 🌹", "Gratulacje dla zarządu 🌹"], ["r4", "Oyum gizli", "My vote is secret", "Mój głos jest tajny"], ["r9", "Kemal Bey elini gördük", "We all saw your hand, Kemal", "Kemal, widzieliśmy pana rękę"]] },
  { id: "kaldi-sonrasi", sart: (s) => son(s, "secim-kaldi"), w: 9, m: [["r4", "Demokrasi", "Democracy", "Demokracja"], ["r1", "Ben iyi çocuk diyorum", "I still say good heart", "A ja mówię: dobre serce"], ["r13", "Çatıya iyi değil", "Not good with roofs", "Do dachu nie"]] },
  { id: "asansor-etiket", sart: (s) => son(s, "etiket", (o) => o.renk === "kirmizi"), w: 9, m: [["r13", "Yedinci kattan selamlar", "Greetings from the seventh floor", "Pozdrowienia z siódmego"], ["r13", "İnemiyorum", "I can't get down", "Nie mogę zejść"], ["r8", "Pide söylersen getiririm", "Order a pide and I'll bring it up", "Zamów pide, to przyniosę"]] },
  // ---- open matters
  { id: "acik-gurultu", sart: (s) => acik(s, "i2") || acik(s, "gurultu-gece") || acik(s, "gurultu-tadilat"), w: 2, m: [["r7", "Bu titreşim nedir?", "What is that vibration?", "Co to za wibracje?"], ["r6", "telefonum", "my phone", "mój telefon"], ["r7", "Telefonunuzda 850 watt yazıyor.", "Your phone is rated at 850 watts.", "Na pana telefonie jest napisane 850 watów."]] },
  { id: "acik-kargo", sart: (s) => acik(s, "kargo") || acik(s, "kargo-dolap"), w: 2, m: [["r12", "Kargom teslim edilmiş görünüyor", "My parcel shows as delivered", "Moja paczka ma status „doręczona”"], ["r8", "Kime", "To whom", "Komu"], ["r12", "“Komşuya”", "“To a neighbour”", "„Sąsiadowi”"], ["r6", "kulaklık mıydı", "was it headphones", "to były słuchawki?"]] },
  { id: "acik-kedi", sart: (s) => acik(s, "hayvan") || acik(s, "kedi-besleme"), w: 2, m: [["r3", "Merdivende mama kabı sayısı: 7", "Food bowls on the stairs: 7", "Miski na schodach: 7"], ["r1", "Altı. Biri su.", "Six. One is water.", "Sześć. Jedna to woda."]] },
  { id: "acik-cop", sart: (s) => acik(s, "temizlik-cop") || p(s, "temizlik") < 45, w: 2, m: [["r12", "Çöp odası bana baktı", "The bin room looked at me", "Śmietnik na mnie spojrzał"], ["r2", "Bana selam verdi", "It said hello to me", "Mnie powiedział dzień dobry"]] },
  { id: "asansor-ses", sart: (s) => p(s, "asansor") < 52, w: 2, m: [["r1", "Asansör içini çekiyor", "The lift is sighing", "Winda wzdycha"], ["r3", "Halat o Sevim Teyze", "That's the cable, Sevim", "To lina, Sevim"], ["r1", "Kime çekmiş belli", "I know who it takes after", "Wiadomo, po kim to ma"]] },
  { id: "pano-koku", sart: (s) => p(s, "elektrik") < 55, w: 2, m: [["r10", "Dükkânda yanık kokusu", "There's a burning smell in the shop", "W lokalu czuć spaleniznę"], ["r8", "Usta sen ocakçısın", "You run an oven, Cemal", "Cemal, ty masz piec"], ["r10", "Bu benden değil", "This one isn't mine", "To nie mój"]] },
  { id: "karanlik-merdiven", sart: (s) => p(s, "guvenlik") < 48, w: 2, m: [["r11", "Dış kapı yine açık kalmış", "The front door was left open again", "Drzwi wejściowe znów otwarte"], ["r9", "İçeride tanımadığım biri vardı", "There was someone I didn't know inside", "W środku był ktoś obcy"], ["r15", "Bendim Fatma Teyze", "That was me, Fatma", "To byłem ja, Fatma"]] },
  // ---- moods
  { id: "iyi-hava", sart: (s) => s.residents.reduce((n, r) => n + r.trust, 0) / s.residents.length > 63, w: 2, m: [["r0", "Bina iyi gidiyor", "The building's doing well", "Z budynkiem idzie dobrze"], ["r4", "Nazar değdirme", "Don't jinx it", "Nie zapeszaj"], ["r0", "Pardon. Kötü gidiyor.", "Sorry. It's going badly.", "Przepraszam. Idzie źle."]] },
  { id: "kotu-hava", sart: (s) => s.residents.reduce((n, r) => n + r.trust, 0) / s.residents.length < 44, w: 2, m: [["r4", "Yönetim nerede", "Where is the management", "Gdzie jest zarząd"], ["r13", "Kayıp ilanı verelim", "Let's put up a missing poster", "Dajmy ogłoszenie o zaginięciu"], ["r9", "Fotoğrafı yok bende", "I haven't got a photo", "Nie mam zdjęcia"]] },
  { id: "okan-nuran", sart: (s) => (s.residents.find((r) => r.id === "r7")?.relations?.r6 ?? -40) > -8, w: 2, m: [["r7", "Okan Bey raf için teşekkür ederim.", "Okan, thank you for the shelf.", "Okan, dziękuję za półkę."], ["r6", "rica ederim hocam", "you're welcome miss", "nie ma za co"], ["r9", "Kıyamet alameti", "The end is nigh", "Koniec świata"]] },
  // ---- pushed by a scene or an event
  { id: "kedi-foto", ozel: true, m: [["r5", "❤️❤️❤️", "❤️❤️❤️", "❤️❤️❤️"], ["r3", "Kazan dairesinde hijyen?", "Hygiene? In the boiler room?", "Higiena w kotłowni?"], ["r1", "Kediler temiz", "The cats are clean", "Koty są czyste"]] },
  { id: "melis-tesekkur", ozel: true, m: [["r14", "Müvekkilim pizzaya sıcak bakmaktadır.", "My client is favourably disposed towards pizza.", "Moja klientka pozytywnie zapatruje się na pizzę."], ["r12", "Kaçta", "What time", "O której"]] },
  { id: "kuvet", ozel: true, m: [["r4", "Küvetimde yabancı kovalar var", "There are strange buckets in my bathtub", "W mojej wannie są obce wiadra"], ["r2", "Allah razı olsun Kemal Bey", "God bless you, Kemal", "Niech panu Bóg wynagrodzi"], ["r7", "Tarihe geçtiniz.", "You have made history.", "Przeszedł pan do historii."]] },
  { id: "halay", ozel: true, m: [["r8", "Halay videosu elimde", "I've got the dance on video", "Mam nagranie z tańca"], ["r9", "Mendili kim sallıyor o", "Who's that waving the handkerchief", "Kto tam macha chusteczką"], ["r8", "Yöneticimiz", "Our manager", "Zarząd"]] },
];

/** Somebody asks the manager. Three answers, each heard by somebody else too. */
export const SORULAR = [
  { id: "park-cizgi", kim: "r8", q: ["Motorun yanına iki santim daha verir misin?", "Could my bike have two more centimetres?", "Dasz mojemu motorowi jeszcze dwa centymetry?"], c: [
    { id: "ver", ad: ["Verdim gitti", "Done", "Załatwione"], etki: { guven: { r8: 5, r4: -3 } }, son: ["r4", "O iki santim benim aynamdı", "Those two centimetres were my mirror", "Te dwa centymetry to moje lusterko"] },
    { id: "olc", ad: ["Metreyle geliyorum", "Coming with a tape measure", "Idę z miarką"], etki: { guven: { r3: 4, r8: 1 } }, son: ["r3", "Metre bende, lazerli", "I have one. With a laser", "Mam miarkę. Laserową"] },
    { id: "yok", ad: ["Çizgi çizgidir", "A line is a line", "Linia to linia"], etki: { guven: { r8: -4, r4: 3 } }, son: ["r4", "👏", "👏", "👏"] },
  ] },
  { id: "misafir-gurultu", kim: "r7", q: ["Üst kattan gelen ses müzik mi, imdat mı?", "Is the noise upstairs music or a call for help?", "Ten hałas z góry to muzyka czy wołanie o pomoc?"], c: [
    { id: "bak", ad: ["Çıkıp bakıyorum", "I'll go up and look", "Idę sprawdzić"], etki: { guven: { r7: 5, r12: -1 } }, son: ["r12", "Doğum günüymüş, pasta ayırdık Hoca'ya", "It's a birthday, we saved Nuran some cake", "To urodziny, odłożyłyśmy Nuran kawałek tortu"] },
    { id: "muzik", ad: ["Müzik. Güzel de bir parça", "Music. Quite a good track", "Muzyka. Całkiem niezły kawałek"], etki: { guven: { r12: 5, r7: -4 } }, son: ["r7", "Zevk tartışılmaz. Desibel tartışılır.", "There's no arguing about taste. There is about decibels.", "O gustach się nie dyskutuje. O decybelach tak."] },
    { id: "sus", ad: ["Grup mesajı atmadan önce kapıyı çalın", "Try knocking before texting", "Najpierw proszę zapukać, potem pisać"], etki: { guven: { r7: -2, r9: 2 } }, son: ["r9", "Doğru söze ne denir", "Can't argue with that", "Trudno się nie zgodzić"] },
  ] },
  { id: "makbuz", kim: "r4", q: ["Geçen ayın gider dökümünü görebilir miyiz?", "May we see last month's expenses?", "Czy możemy zobaczyć wydatki z zeszłego miesiąca?"], c: [
    { id: "as", ad: ["Yarın panoda, kalem kalem", "On the board tomorrow, line by line", "Jutro na tablicy, pozycja po pozycji"], etki: { guven: { r4: 5, r3: 4, r7: 2 } }, son: ["r3", "Pivot tablo da ister miyiz", "Shall I add a pivot table", "Dorzucić tabelę przestawną?"] },
    { id: "gel", ad: ["Kapım açık, gel bak", "My door's open, come and look", "Drzwi otwarte, proszę przyjść"], etki: { guven: { r4: 3 } }, son: ["r4", "Geldim, açık değildi", "I came. It wasn't open", "Byłem. Nie były otwarte"] },
    { id: "neden", ad: ["Neden soruyorsun?", "Why do you ask?", "A czemu pan pyta?"], etki: { guven: { r4: -6, r9: -2, r3: -2 } }, son: ["r9", "Hmm", "Hmm", "Hmm"] },
  ] },
  { id: "kapici-odasi", kim: "r15", q: ["Boş kapıcı odasına iki koli koysam?", "Mind if I put two boxes in the caretaker's room?", "Mogę wstawić dwa kartony do pustej dozorcówki?"], c: [
    { id: "olur", ad: ["İki koli, bir hafta", "Two boxes, one week", "Dwa kartony, tydzień"], etki: { kasa: 25, guven: { r1: -2 } }, son: ["r1", "İkisi sekiz olmuş", "Two have become eight", "Z dwóch zrobiło się osiem"] },
    { id: "kira", ad: ["Kirası var", "There's rent", "Za opłatą"], etki: { kasa: 60, guven: { r4: 2 } }, son: ["r15", "Bantla ödesem?", "Can I pay in tape?", "A mogę zapłacić taśmą?"] },
    { id: "yok", ad: ["Orası ortak alan", "That's common space", "To część wspólna"], etki: { guven: { r1: 4, r0: 2 } }, son: ["r0", "Doğru karar", "Right call", "Słuszna decyzja"] },
  ] },
  { id: "top-izni", kim: "r5", q: ["Çocuklar akşam yediye kadar oynasa olur mu?", "Can the children play until seven?", "Czy dzieci mogą się bawić do siódmej?"], c: [
    { id: "olur", ad: ["Yediye kadar, camdan uzak", "Until seven, away from windows", "Do siódmej, z dala od okien"], etki: { guven: { r5: 5, r2: 5, r4: -2 } }, son: ["r2", "Bizimki kaleci oldu artık", "Mine's a goalkeeper now", "Mój jest teraz bramkarzem"] },
    { id: "alti", ad: ["Altıda biter", "Six o'clock", "Do szóstej"], etki: { guven: { r5: 1, r7: 2 } }, son: ["r7", "Uygundur.", "Acceptable.", "Do przyjęcia."] },
    { id: "yok", ad: ["Kemal Bey'e sorun", "Ask Kemal", "Proszę pytać Kemala"], etki: { guven: { r5: -5, r2: -4, r4: -2 } }, son: ["r4", "Bana niye", "Why me", "A czemu mnie"] },
  ] },
  { id: "aidat-gec", kim: "r11", q: ["Bu ay üç gün geç yatırsam olur mu? Özelden yazacaktım, elim kaydı.", "Can I pay three days late this month? I meant to send this privately.", "Mogę w tym miesiącu zapłacić trzy dni później? Miało być prywatnie."], c: [
    { id: "olur", ad: ["Ne demek. Mesajı da sil istersen", "Of course. Delete the message if you like", "Jasne. Możesz usunąć wiadomość"], etki: { guven: { r11: 9, r12: 3, r4: -2 } }, son: ["r12", "Ne mesajı, ben bir şey görmedim", "What message? I saw nothing", "Jaka wiadomość? Nic nie widziałam"] },
    { id: "kural", ad: ["Kural herkese aynı", "The rule is the same for everyone", "Zasady są równe dla wszystkich"], etki: { guven: { r11: -7, r4: 4, r7: 2 } }, son: ["r4", "Nihayet", "At last", "Nareszcie"] },
    { id: "kapida", ad: ["Kapıda konuşalım", "Let's talk at the door", "Porozmawiajmy przy drzwiach"], etki: { guven: { r11: 4 } }, son: ["r9", "Çayı ben koyarım", "I'll make the tea", "Ja zrobię herbatę"] },
  ] },
  { id: "kedi-ismi", kim: "r1", q: ["Yeni kediye isim lazım", "The new cat needs a name", "Nowy kot potrzebuje imienia"], c: [
    { id: "aidat", ad: ["Aidat", "Dues", "Czynsz"], etki: { hepsi: 1, guven: { r1: 3 } }, son: ["r6", "aidat geldi kapıyı tırmalıyor", "dues are here, scratching at the door", "czynsz przyszedł i drapie w drzwi"] },
    { id: "yonetici", ad: ["Yönetici", "Manager", "Zarządca"], etki: { guven: { r1: 4, r9: 2 } }, son: ["r13", "O da kapıya bakmıyor zaten", "It doesn't answer the door either", "Też nie otwiera drzwi"] },
    { id: "yok", ad: ["Bir kedi daha mı?", "Another cat?", "Kolejny kot?"], etki: { guven: { r1: -5, r3: 4 } }, son: ["r3", "Tabloya ekliyorum", "Adding it to the table", "Dopisuję do tabeli"] },
  ] },
  { id: "son-siparis", kim: "r10", q: ["Toplantıya kaç lahmacun yapayım?", "How many lahmacuns for the meeting?", "Ile lahmacunów na zebranie?"], c: [
    { id: "otuz", ad: ["Otuz. Aç karnına karar olmaz", "Thirty. Nobody decides on an empty stomach", "Trzydzieści. Na głodnego się nie decyduje"], etki: { kasa: -45, hepsi: 2, guven: { r10: 4 } }, son: ["r2", "Gündem uzun olsun", "I hope the agenda's long", "Niech porządek obrad będzie długi"] },
    { id: "kendi", ad: ["Herkes kendininkini öder", "Everyone pays for their own", "Każdy płaci za siebie"], etki: { guven: { r10: 1, r4: 1 } }, son: ["r4", "Ben tokum", "I've eaten", "Ja już po obiedzie"] },
    { id: "yok", ad: ["Çay yeter", "Tea is enough", "Wystarczy herbata"], etki: { guven: { r10: -3 } }, son: ["r10", "Anladım. Dumanı size göndereyim", "Understood. I'll send you the smoke", "Rozumiem. To przyślę wam dym"] },
  ] },
  { id: "eski-direk", kim: "r0", q: ["Bahçedeki çardağı söktürmüyorsunuz değil mi?", "You're not taking down the old pergola, are you?", "Nie rozbieracie starej altany, prawda?"], c: [
    { id: "duruyor", ad: ["Duruyor, boyatacağız", "It stays. We'll paint it", "Zostaje. Pomalujemy"], etki: { guven: { r0: 7, r1: 2 }, kasa: -30 }, son: ["r0", "Yeşile", "Green", "Na zielono"] },
    { id: "bilmem", ad: ["Toplantıda konuşuruz", "We'll discuss it at the meeting", "Porozmawiamy na zebraniu"], etki: { guven: { r0: -2, r4: 1 } }, son: ["r4", "Yerine iki araçlık yer olur", "It would make room for two cars", "Zmieściłyby się dwa auta"] },
    { id: "sok", ad: ["Çürük, sökülecek", "It's rotten. It has to go", "Spróchniała, do rozbiórki"], etki: { guven: { r0: -9, r4: 5, r3: 3 } }, son: ["r0", "Ben de çürüğüm", "So am I", "Ja też"] },
  ] },
  { id: "gazete-roportaj", kim: "r12", q: ["Duvar gazetesine röportaj verir misin? Tek soru: Bu işi neden yapıyorsun?", "An interview for the wall paper? One question: why do you do this?", "Wywiad do gazetki? Jedno pytanie: po co to robisz?"], c: [
    { id: "asansor", ad: ["Asansör çalışsın diye", "So that the lift works", "Żeby winda działała"], etki: { guven: { r13: 5, r12: 3 } }, son: ["r13", "Manşet budur", "That's your headline", "I to jest nagłówek"] },
    { id: "cay", ad: ["Çay güzel", "The tea is good", "Dobra herbata"], etki: { guven: { r9: 5, r12: 4 } }, son: ["r9", "Benim çayım", "My tea", "Moja herbata"] },
    { id: "bilmem", ad: ["Ben de bilmiyorum", "I don't know either", "Nie mam pojęcia"], etki: { hepsi: 1 }, son: ["r0", "Dürüst adam severim", "I like honesty", "Lubię szczerość"] },
  ] },
  { id: "isik-suresi", kim: "r13", q: ["Merdiven ışığı üçüncü katta sönüyor, ben yedide oturuyorum?", "The stair light goes out at the third floor and I live on the seventh?", "Światło gaśnie na trzecim, a ja mieszkam na siódmym?"], c: [
    { id: "uzat", ad: ["Bu akşam uzatıyorum", "I'll fix the timer tonight", "Dziś wieczorem przestawię"], etki: { guven: { r13: 6 }, kasa: -10 }, son: ["r8", "Karanlıkta 41 basamak saymıştım", "I once counted 41 steps in the dark", "Naliczyłem kiedyś 41 stopni po ciemku"] },
    { id: "zipla", ad: ["Dördüncüde bir daha basın", "Press it again on the fourth", "Proszę nacisnąć jeszcze raz na czwartym"], etki: { guven: { r13: -3, r3: 1 } }, son: ["r13", "Dördüncüdeki de bozuk", "The one on the fourth is broken", "Ten na czwartym nie działa"] },
    { id: "fener", ad: ["Kapınıza fener bırakıyorum", "I'm leaving a torch at your door", "Zostawiam panu latarkę pod drzwiami"], etki: { guven: { r13: 3 }, hepsi: 1 }, son: ["r9", "Bana da", "One for me too", "Mnie też"] },
  ] },
  { id: "dugun-davet", kim: "r9", q: ["Oğlum bayramda geliyor, çatıda fotoğraf çekilebilir mi?", "My son is coming for the holidays. Can we take photos on the roof?", "Syn przyjeżdża na święta. Możemy zrobić zdjęcia na dachu?"], c: [
    { id: "beraber", ad: ["Beraber çıkalım, korkuluk var mı bakayım", "Let's go up together, I'll check the railing", "Chodźmy razem, sprawdzę barierkę"], etki: { guven: { r9: 7 }, parca: { guvenlik: 1 } }, son: ["r9", "Sen de girersin kareye", "You'll be in the picture too", "Też będziesz na zdjęciu"] },
    { id: "kilit", ad: ["Çatı kilitli, güvenlik", "The roof is locked, for safety", "Dach zamknięty, względy bezpieczeństwa"], etki: { guven: { r9: -4, r3: 3, r13: 2 } }, son: ["r13", "Doğrusu bu", "Quite right", "I słusznie"] },
    { id: "avlu", ad: ["Avluda çekelim, ışık güzel", "The courtyard has nicer light", "Na dziedzińcu jest ładniejsze światło"], etki: { guven: { r9: 4, r0: 2 } }, son: ["r0", "Ihlamurun önünde", "In front of the linden", "Przed lipą"] },
  ] },
];

/** This week's threads: what just happened first, small talk after. */
export function grupHafta(s, zar) {
  const t = takvim(s.week);
  const h = hava(s.meta.seed, s.week);
  const son6 = new Set((s.apt.grup || []).slice(-26).map((x) => x.id));
  const aday = SOHBET.filter((x) => !x.ozel && !son6.has(x.id) && (!x.sart || x.sart(s, t, h)));
  const satir = [];
  const kac = 2 + (zar() < 0.45 ? 1 : 0);
  while (satir.length < kac && aday.length) {
    const w = aday.map((x) => (x.w || 1) ** 2);
    let z = zar() * w.reduce((a, b) => a + b, 0);
    let i = 0;
    while (i < aday.length - 1 && (z -= w[i]) > 0) i += 1;
    satir.push(aday.splice(i, 1)[0].id);
  }
  const eski = s.apt.grupSorulan || [];
  const sorular = SORULAR.filter((q) => !eski.includes(q.id));
  const soru = s.week > 1 && zar() < 0.42 && sorular.length ? sorular[Math.floor(zar() * sorular.length)].id : null;
  return { satir, soru };
}
