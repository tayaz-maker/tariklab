// Apartman · the wall newspaper. Selin and her flatmates pin a new sheet in the
// entrance hall every Sunday. The front page is always about something that
// really happened that week; the classifieds are about life. [tr, en, pl]

/** key → [headline, deck] variants. {a} a neighbour, {e}/{h} votes, {n} a count. */
export const MANSET = {
  // ---- votes
  "ok:durable-maintenance": [
    [["Usta geldi, iş bitti", "The Builder Came. The Job Is Done", "Fachowiec przyszedł i skończył"], ["{e} el havada. Son kez bir iş yarım kalmadığında padişah vardı.", "{e} hands went up. The last time a job got finished, there was a sultan.", "{e} rąk w górze. Ostatnio robotę skończono tu za sułtana."]],
    [["Kalıcı tamir çıktı, bant yasta", "Real Repair Approved, Tape in Mourning", "Porządna naprawa przegłosowana, taśma w żałobie"], ["Hakan Usta'nın bant stoğu elinde kaldı.", "Hakan's shop is stuck with its stock of duct tape.", "Hakan został z zapasem taśmy klejącej."]],
  ],
  "ok:cheap-patch": [
    [["Bant kazandı", "Tape Wins", "Taśma wygrywa"], ["“Şimdilik idare eder.” Bu binanın resmî sloganı.", "“It'll do for now.” The official motto of this building.", "„Na razie wystarczy.” Oficjalne hasło tego budynku."]],
    [["Ucuz yama {e}-{h} geçti", "Cheap Patch Passes {e}-{h}", "Tania łata przechodzi {e}:{h}"], ["Uzmanlara göre üç hafta dayanır. Uzman: Okan.", "Experts give it three weeks. The expert is Okan.", "Eksperci dają jej trzy tygodnie. Ekspertem jest Okan."]],
  ],
  "ok:service": [[["Sözleşme imzalandı, Hasan Abi imzalamadı", "Contract Signed. Hasan Didn't", "Umowa podpisana. Hasan nie podpisał"], ["Dışarıdan firma kapıdan girdi. Kapı hâlâ düşünüyor.", "An outside firm walked through the door. The door is still thinking about it.", "Obca firma weszła przez drzwi. Drzwi wciąż to przeżywają."]]],
  "ok:shutdown": [[["Kapatıldı, anahtarı saklandı", "Shut Down, Key Hidden", "Zamknięte, klucz schowany"], ["Sorun çözülmedi ama artık kimse göremiyor.", "The problem isn't solved, but nobody can see it any more.", "Problem nie zniknął, ale już go nie widać."]]],
  "ok:rule": [[["Yeni kural asıldı, altına üç yazı eklendi", "New Rule Posted, Three Notes Added Below", "Nowa zasada wisi, pod nią trzy dopiski"], ["Biri imla düzeltmesi. Tahmin edin kimden.", "One is a spelling correction. Guess whose.", "Jeden to korekta pisowni. Zgadnijcie czyja."]]],
  "ok:mediate": [[["Barış masası kuruldu, börek vardı", "Peace Talks Held, With Pastry", "Rozmowy pokojowe przy cieście"], ["Taraflar börekte anlaştı, gerisi kendiliğinden geldi.", "The parties agreed on the pastry. The rest followed.", "Strony zgodziły się co do ciasta. Reszta przyszła sama."]]],
  "ok:fine": [[["Ceza kesildi, selam da kesildi", "Fine Issued, Greetings Withdrawn", "Kara nałożona, pozdrowienia wstrzymane"], ["Merdivende göz teması on beş gün askıda.", "Eye contact on the stairs suspended for two weeks.", "Kontakt wzrokowy na schodach zawieszony na dwa tygodnie."]]],
  "ok:ban": [[["Yasak geldi", "Banned", "Zakazane"], ["Kâğıt panoda. Yasağı delme planları grupta.", "The notice is on the board. Plans to dodge it are in the group chat.", "Kartka na tablicy. Plany obejścia zakazu na grupie."]]],
  "ok:free": [[["Serbest bırakıldı, kulaklar değil", "It's Allowed. Ears Not Consulted", "Dozwolone. Uszu nikt nie pytał"], ["Nuran Hoca'nın kaşı tarihi zirvesinde.", "Nuran's eyebrow has reached a record high.", "Brew Nuran na historycznym maksimum."]]],
  "ok:spend": [[["Kasa açıldı", "The Box Was Opened", "Kasa otwarta"], ["Kemal Bey rakamı görünce oturdu. Zaten oturuyordu.", "Kemal saw the figure and sat down. He was already sitting.", "Kemal zobaczył kwotę i usiadł. Już siedział."]]],
  "ok:installments": [[["Borç bölündü, ayıp bölünmedi", "Debt Split, Shame Not Included", "Dług rozłożony, wstydu nie naliczono"], ["Sekiz taksit, sıfır teşhir. Fatma Teyze bile sustu.", "Eight instalments, zero public shaming. Even Fatma kept quiet.", "Osiem rat, zero wytykania palcami. Nawet Fatma milczała."]]],
  "ok:interest": [[["Gecikme zammı yürürlükte", "Late Fees in Force", "Odsetki obowiązują"], ["Kâğıtta yüzde beş, bakışlarda yüzde kırk.", "Five per cent on paper, forty in the looks.", "Pięć procent na papierze, czterdzieści w spojrzeniach."]]],
  "ok:enforce": [[["İcra kararı çıktı", "Off to the Bailiff", "Sprawa u komornika"], ["Kapıya kâğıt gidecek. Tatlı tabağı bir daha gelmeyecek.", "A letter goes to the door. The plate of dessert won't be coming back.", "Pismo pójdzie pod drzwi. Talerz z ciastem już nie wróci."]]],
  "ok:wait": [[["Karar: karar verilmedi", "Decision: No Decision", "Decyzja: brak decyzji"], ["{e} kişi ertelemeyi hemen oyladı. Bir tek o ertelenmedi.", "{e} people voted at once to postpone. It was the only thing not postponed.", "{e} osób od razu zagłosowało za odłożeniem. Tylko tego nie odłożono."]]],
  "ok:raise-dues": [
    [["Aidata zam geldi", "Dues Go Up", "Opłaty w górę"], ["Asansör yerinde, aidat bir kat yukarıda.", "The lift hasn't moved. The dues are one floor up.", "Winda stoi, opłaty piętro wyżej."]],
    [["Zam geçti, zil sustu", "The Rise Passed. The Doorbell Went Quiet", "Podwyżka przeszła, dzwonek umilkł"], ["Yöneticinin zilini bu hafta yalnız kurye çaldı.", "Only the courier rang the manager's bell this week.", "Do zarządcy dzwonił w tym tygodniu tylko kurier."]],
  ],
  "ok:lower-dues": [[["Aidat indi, inanan yok", "Dues Cut. Nobody Believes It", "Opłaty w dół. Nikt nie wierzy"], ["Kemal Bey makbuzu ışığa tuttu.", "Kemal held the receipt up to the light.", "Kemal obejrzał pokwitowanie pod światło."]]],
  ret: [
    [["{h} el kalkmadı, karar çıkmadı", "{h} Said No", "{h} razy nie"], ["Toplantı 40 dakika sürdü. 35'i çay siparişiydi.", "The meeting took 40 minutes. 35 were spent ordering tea.", "Zebranie trwało 40 minut. Przez 35 zamawiano herbatę."]],
    [["Yönetici önerdi, bina güldü", "Manager Proposes, Building Laughs", "Zarząd proponuje, budynek się śmieje"], ["Öneri {e}-{h} reddedildi. Kapıda konuşulmamış.", "Voted down {e}-{h}. Nobody had been asked at their door.", "Odrzucono {e}:{h}. Nikogo wcześniej nie zapytano pod drzwiami."]],
    [["Ret", "Rejected", "Odrzucono"], ["Karar defteri bir sayfa daha boş kaldı. Güzel kâğıt, yazık.", "Another blank page in the minute book. Nice paper, too.", "Kolejna pusta strona w księdze. A taki ładny papier."]],
  ],
  "toplanti-yok": [
    [["Toplantı olmadı, herkes geldi", "No Meeting Held; Everyone Came", "Zebrania nie było, wszyscy przyszli"], ["On dört sandalye, sıfır gündem.", "Fourteen chairs, no agenda.", "Czternaście krzeseł, zero porządku obrad."]],
    [["Yönetici aranıyor", "Manager Wanted", "Poszukiwany zarządca"], ["Son görülme: posta kutuları. Üzerinde yorgun bir hırka vardı.", "Last seen by the mailboxes in a tired cardigan.", "Ostatnio widziano przy skrzynkach, w zmęczonym swetrze."]],
  ],
  acil: [[["Sandık yok, usta var", "No Vote, Just a Repairman", "Bez głosowania, za to z fachowcem"], ["Yönetici “acil” dedi, gece halletti. Nuran Hoca sabah yönetmeliği açtı.", "The manager said “emergency” and fixed it overnight. By morning Nuran had the rulebook open.", "Padło słowo „awaria” i w nocy było po sprawie. Rano Nuran otworzyła regulamin."]]],
  // ---- things that break
  "kriz:asansor": [[["Asansör indi, bir daha çıkmadı", "The Lift Went Down and Stayed There", "Winda zjechała i tak już została"], ["Rıza Bey yedinci kata piknik sepetiyle çıkıyor.", "Rıza now climbs to the seventh floor with a picnic basket.", "Rıza wchodzi na siódme z koszem piknikowym."]]],
  "kriz:cati": [[["Çatı değil, şelale", "Not a Roof, a Waterfall", "To nie dach, to wodospad"], ["Yedinci katta balık tutuldu diyen var. Balık yalan, oltayı gördük.", "Some say a fish was caught on the seventh floor. The fish is a lie. We saw the rod.", "Podobno na siódmym złowiono rybę. Ryba to bujda, wędkę widzieliśmy."]]],
  "kriz:su": [[["Su yolunu buldu: oturma odası", "Water Found Its Way: The Living Room", "Woda znalazła drogę: salon"], ["Murat'ın kovaları doldu, tencerelere geçildi.", "Murat ran out of buckets and moved on to saucepans.", "Muratowi skończyły się wiadra, sięgnął po garnki."]]],
  "kriz:elektrik": [[["Karanlık", "Darkness", "Ciemność"], ["Pano pes etti. Bu gazete mum ışığında yazıldı, yanlışlar mumdan.", "The fuse box gave up. This paper was written by candlelight; blame the candle for errors.", "Rozdzielnia się poddała. Gazeta powstała przy świecy, błędy to wina świecy."]]],
  "kriz:isitma": [[["Kalorifer kış uykusunda", "The Heating Is Hibernating", "Ogrzewanie zapadło w sen zimowy"], ["Evde montla oturanlar, montsuz olanlara battaniye verdi.", "Those sitting indoors in coats lent blankets to those without.", "Kto siedział w domu w kurtce, pożyczał koc temu bez kurtki."]]],
  "kriz:temizlik": [[["Çöp odası bağımsızlık ilan etti", "Bin Room Declares Independence", "Śmietnik ogłasza niepodległość"], ["Fareler heyet gönderdi. Talepleri makul bulundu.", "The mice sent a delegation. Their demands were found reasonable.", "Myszy przysłały delegację. Żądania uznano za rozsądne."]]],
  "kriz:guvenlik": [[["Kapı açık, buyurun", "The Door Is Open, Do Come In", "Otwarte, zapraszamy"], ["Giren giriyor. Dün bir düğün konvoyu yanlışlıkla ikinci kata çıktı.", "Anyone can walk in. Yesterday a wedding party reached the second floor by mistake.", "Wchodzi, kto chce. Wczoraj orszak weselny trafił przez pomyłkę na drugie piętro."]]],
  "kriz:otopark": [[["Otoparkta çukur yok, çukurda otopark var", "No Hole in the Car Park. A Car Park in the Hole", "Nie ma dziury w parkingu. Jest parking w dziurze"], ["Kemal Bey'in misafiri hâlâ aranıyor.", "Kemal's guest is still being looked for.", "Gość Kemala wciąż poszukiwany."]]],
  "kriz:sosyal": [
    [["Merdivende kopan fırtına", "Storm on the Stairs", "Burza na schodach"], ["Beklenen mesele bekledi, bekledi, bağırdı.", "The matter that was told to wait waited, waited, and shouted.", "Sprawa miała poczekać. Czekała, czekała i krzyknęła."]],
    [["Selam sabah kesildi", "Not on Speaking Terms", "Dzień dobry odwołane"], ["Asansörde yan yana iki kişi, iki ayrı tavana bakıyor.", "Two people side by side in the lift, looking at two different ceilings.", "Dwie osoby obok siebie w windzie patrzą na dwa różne sufity."]],
  ],
  "yama-patladi": [
    [["Bant dayanmadı", "The Tape Didn't Hold", "Taśma nie wytrzymała"], ["Ucuz iş ikinci kez ödendi. Üçüncü taksit yolda.", "The cheap job has now been paid for twice. A third payment is on its way.", "Za tanią robotę zapłacono drugi raz. Trzeci w drodze."]],
    [["Yama yamayı aradı", "The Patch Wants a Patch", "Łata prosi o łatę"], ["“Geçici çözüm” geçti gitti. Sorun kaldı.", "The temporary solution was temporary. The problem isn't.", "Rozwiązanie było tymczasowe. Problem nie."]],
  ],
  "yama-tuttu": [[["Mucize: bant tuttu", "Miracle: The Tape Held", "Cud: taśma trzyma"], ["Elif açıklama arıyor. Okan imza dağıtıyor.", "Elif is looking for an explanation. Okan is signing autographs.", "Elif szuka wyjaśnienia. Okan rozdaje autografy."]]],
  onlendi: [[["Bu hafta bozulmayan şey", "The Thing That Didn't Break", "To, co się nie zepsuło"], ["Bir arıza gece fenere yakalandı. Haber değeri yok, o yüzden manşet.", "A fault was caught by torchlight at night. That's not news, which is why it's the headline.", "Usterkę przyłapano nocą w świetle latarki. To żaden news, dlatego jest na czołówce."]]],
  "etiket:yesil": [[["Asansör yeşil etiketi aldı", "The Lift Got Its Green Label", "Winda z zieloną etykietą"], ["Kapıda foto kuyruğu. Rıza Bey üç kere bindi, üç kere indi.", "People queued for photos. Rıza rode it three times, both ways.", "Kolejka do zdjęć. Rıza przejechał się trzy razy, w obie strony."]]],
  "etiket:mavi": [[["Mavi etiket: biraz kusurlu, bizim gibi", "Blue Label: Slightly Faulty, Like Us", "Niebieska etykieta: lekko wadliwa, jak my"], ["Mühendis “idare eder” dedi. Kabinde fazla durmadı.", "“It'll do,” said the engineer, and didn't linger in the cabin.", "„Ujdzie” – powiedział inżynier i nie zabawił w kabinie."]]],
  "etiket:sari": [[["Sarı etiket, sararan yüzler", "Yellow Label, Paler Faces", "Żółta etykieta, blade twarze"], ["Binen dua ediyor, inen yönetmeliği okuyor.", "People pray going up and read the rules coming down.", "W górę z modlitwą, w dół z regulaminem."]]],
  "etiket:kirmizi": [[["Kırmızı etiket", "Red Label", "Czerwona etykieta"], ["Asansör mühürlendi. Bina yedi katlı, dizler tek parça değil.", "The lift is sealed. The building has seven floors; our knees have none left.", "Winda zaplombowana. Budynek ma siedem pięter, kolana już żadnego."]]],
  "sozlesme-bitti": [[["Sözleşme bitti, usta selam verdi", "The Contract Ran Out", "Umowa wygasła"], ["Artık bozulursa bizden bozulur.", "From now on, whatever breaks is ours.", "Od teraz co się zepsuje, to nasze."]]],
  "kural-delindi": [[["Kural vardı", "There Was a Rule", "Była zasada"], ["Kâğıt hâlâ panoda. Uyan tek şey raptiye.", "The notice is still up. The only thing keeping to it is the pin.", "Kartka wisi. Trzyma się jej już tylko pinezka."]]],
  // ---- people
  "soz-tuttu": [
    [["Söz verdi, tuttu", "Promised. Delivered", "Słowo dane, słowo dotrzymane"], ["{a} yazdığı kâğıdı yırttı. Mutluluktan.", "{a} tore up the note. Out of joy.", "{a} drze kartkę z obietnicą. Z radości."]],
    [["{a} güldü", "{a} Smiled", "{a} i uśmiech"], ["Görgü tanığı üç kişi. Biri fotoğraf çekti, inanan olmadı.", "Three witnesses. One took a photo. Nobody believed it.", "Trzech świadków. Jest zdjęcie, nikt nie wierzy."]],
  ],
  "soz-bozdu": [
    [["Söz uçtu, kapı kaldı", "The Promise Flew Off. The Door Stayed Shut", "Obietnica uleciała, drzwi zostały"], ["{a} o cümleyi kelimesi kelimesine hatırlıyor.", "{a} remembers the sentence word for word.", "{a} pamięta to zdanie słowo w słowo."]],
    [["“Bana söz vermişti”", "“That Was a Promise”", "„A miało być inaczej”"], ["{a} konuştu, bina dinledi. Yönetici zile bakmadı.", "{a} talked and the building listened. The manager didn't answer the bell.", "{a} mówi, budynek słucha. Zarząd nie otwiera."]],
  ],
  "borc-bitti": [[["{a} borcunu kapattı", "{a} Is Debt-Free", "{a} bez długów"], ["Makbuz üç kere katlanmış, cüzdanın en derinine konmuş.", "The receipt was folded three times and put in the deepest pocket.", "Pokwitowanie złożone na trzy i schowane na samo dno portfela."]]],
  odemiyor: [[["{a} ödemeyi kesti", "{a} Stopped Paying", "{a} przestaje płacić"], ["Gerekçe sözlü ve sansürlü.", "The reason was given verbally and has been censored.", "Uzasadnienie ustne, ocenzurowane."]]],
  icra: [[["Para geldi, komşu gitti", "The Money Came. The Neighbour Left", "Pieniądze przyszły, sąsiad odszedł"], ["Kasa doldu, merdiven sessiz.", "The box is full. The stairs are quiet.", "Kasa pełna, klatka milczy."]]],
  "zam-tepki": [[["Aidat isyanı beşinci kattan duyuldu", "Dues Revolt Heard on the Fifth Floor", "Bunt o opłaty słychać na piątym"], ["Slogan basit: “Asansör çalışsın, sonra konuşuruz.”", "The slogan is simple: “Fix the lift, then we'll talk.”", "Hasło proste: „Najpierw winda, potem rozmowa.”"]]],
  rakip: [[["{a} aday mı?", "Is {a} Running?", "Czy {a} startuje?"], ["Kapı kapı geziyor, elinde kek var. Kekte imza yeri de var.", "Going door to door with a cake. The cake comes with a dotted line.", "Chodzi od drzwi do drzwi z ciastem. Do ciasta dołączona lista podpisów."]]],
  imza: [
    [["İmza sayısı {n}", "{n} Signatures So Far", "Podpisów już {n}"], ["Son imza: {a}. Kalem: Kemal Bey'in.", "The latest: {a}. The pen is Kemal's.", "Najnowszy: {a}. Długopis Kemala."]],
    [["Kâğıt dolaşıyor", "A Paper Is Going Round", "Krąży papier"], ["{a} imzaladı. Gözlüksüz imzaladı ama imzaladı.", "{a} signed it. Without reading glasses, but signed.", "{a} też na liście. Bez okularów, ale na liście."]],
  ],
  "imza-geri": [[["Bir imza geri alındı", "One Signature Withdrawn", "Jeden podpis wycofany"], ["{a}: “Çayı iyiydi, ne yapayım.”", "{a}: “The tea was good. What can I say.”", "{a}: „Herbata była dobra. Co poradzę.”"]]],
  olaganustu: [[["Olağanüstü toplantı çağrısı", "Extraordinary Assembly Called", "Zwołano nadzwyczajne zebranie"], ["Maliklerin üçte biri imzaladı. İki hafta sonra sandık var.", "A third of the owners signed. The ballot box opens in two weeks.", "Podpisała jedna trzecia właścicieli. Za dwa tygodnie głosowanie."]]],
  "rakip-cekildi": [[["{a} vazgeçti", "{a} Stands Down", "{a} rezygnuje"], ["“Bu işin çayı bile bedava değilmiş.”", "“Turns out not even the tea is free in that job.”", "„W tej robocie nawet herbata nie jest za darmo.”"]]],
  "secim-gecti": [
    [["Koltuk yerinde", "Still in the Chair", "Fotel zajęty"], ["{e}-{h}. Koltuk plastik ama yerinde.", "{e}-{h}. The chair is plastic, but it holds.", "{e}:{h}. Fotel jest plastikowy, ale stoi."]],
    [["Güven oyu: {e} evet", "Confidence Vote: {e} in Favour", "Wotum zaufania: {e} za"], ["Kalan {h} kişi asansörde beklemede.", "Against: {h}. They're taking the stairs.", "Przeciw: {h}. Ci idą schodami."]],
  ],
  "secim-tam": [
    [["Oybirliği", "Unanimous", "Jednogłośnie"], ["{e}-{h}. Tutanağı Nuran Hoca üç kez saydı, sonra oturdu.", "{e}-{h}. Nuran counted three times, then had to sit down.", "{e}:{h}. Nuran liczyła trzy razy, potem musiała usiąść."]],
    [["Kimse itiraz etmedi", "Nobody Objected", "Nikt się nie sprzeciwił"], ["Bu bina 1987'den beri ilk kez aynı şeyi düşündü. Fotoğrafı panoda.", "The first time this building has agreed on anything since 1987. The photo is on the board.", "Pierwszy raz od 1987 roku budynek myśli to samo. Zdjęcie na tablicy."]],
  ],
  "secim-kaldi": [[["Güven yok, iki hafta var", "No Confidence. Two Weeks Left", "Bez zaufania. Zostały dwa tygodnie"], ["{e}-{h}. Yönetici kapı kapı dolaşmaya başladı. Geç mi, göreceğiz.", "{e}-{h}. The manager has started knocking on doors. Too late? We'll see.", "{e}:{h}. Zarząd ruszył od drzwi do drzwi. Czy za późno, zobaczymy."]]],
  son: [[["Anahtar el değiştirdi", "The Keys Changed Hands", "Klucze zmieniły właściciela"], ["Yeni yönetici ilk işini açıkladı: bir toplantı.", "The new manager's first act: a meeting.", "Pierwsza decyzja nowych władz: zebranie."]]],
  "hedef-oldu": [[["Yazdı, yaptı", "Written Down and Done", "Zapisane i zrobione"], ["Dönem başında panoya asılan kâğıt dönem sonunda da oradaydı. Bu bir ilk.", "The note pinned up at the start of the season was still there at the end. A first.", "Kartka z początku sezonu wisiała też na końcu. Pierwszy raz."]]],
  "hedef-olmadi": [[["Hedef vardı", "There Was a Goal", "Był taki cel"], ["Pano rutubet yapmış, yazı okunmuyor. Belki de iyi olmuş.", "The board got damp and the note can't be read. Perhaps for the best.", "Tablica zawilgła, kartki nie da się odczytać. Może i lepiej."]]],
  tur: [
    [["Gece feneri görüldü", "A Torch Was Seen", "Widziano latarkę"], ["Bodrumda, çatıda, bir de kedinin yanında. Hayalet değil, yönetici.", "In the basement, on the roof and beside the cat. Not a ghost, the manager.", "W piwnicy, na dachu i przy kocie. To nie duch, to zarządca."]],
    [["Ayak sesleri kime ait?", "Whose Footsteps?", "Czyje to kroki?"], ["Üç kapı kontrol edildi, iki bardak su istendi, bir terlik kayıp.", "Three doors checked, two glasses of water requested, one slipper missing.", "Sprawdzono troje drzwi, poproszono o dwie szklanki wody, zaginął jeden kapeć."]],
  ],
  // ---- the seasons
  "mevsim:kalorifer": [[["Kazan yandı, tartışma sönmedi", "Boiler Lit, Argument Not Out", "Kocioł płonie, dyskusja też"], ["Resmî kış, kasımda değil Ayşe'nin kapısında başlıyor.", "Officially, winter starts not in November but at Ayşe's door.", "Oficjalnie zima zaczyna się nie w listopadzie, lecz pod drzwiami Ayşe."]]],
  "mevsim:asure": [[["On altı kâse, bir sır", "Sixteen Bowls, One Secret", "Szesnaście misek, jedna tajemnica"], ["Fatma Teyze tarifi vermiyor. Nohudu suçluyor.", "Fatma won't give the recipe. She blames the chickpeas.", "Fatma nie zdradza przepisu. Winę zrzuca na ciecierzycę."]]],
  "mevsim:yilbasi": [[["Yeni yıl aynı merdivenden geldi", "The New Year Came Up the Same Stairs", "Nowy Rok wszedł tymi samymi schodami"], ["Tombalada büyük ikramiye: bir ay temizlik nöbetinden muafiyet.", "Top bingo prize: a month off the cleaning rota.", "Główna wygrana w tomboli: miesiąc bez dyżuru sprzątania."]]],
  "mevsim:ilk-kar": [[["Kar geldi, kürek bulundu", "Snow Came, a Shovel Was Found", "Spadł śnieg, znalazła się łopata"], ["Kürek Okan'daymış. Geçen yıldan beri.", "Okan had it. Since last year.", "Miał ją Okan. Od zeszłego roku."]]],
  "mevsim:kazan-gece": [[["Eksi dört derecede dayanışma", "Solidarity at Minus Four", "Solidarność przy minus czterech"], ["Kazan sustu, çorba konuştu.", "The boiler went quiet. The soup did the talking.", "Kocioł milczał, mówiła zupa."]]],
  "mevsim:asansor-denetim": [[["Mühendis kabinde zıpladı", "The Engineer Jumped in the Cabin", "Inżynier skakał w kabinie"], ["Bina nefesini tuttu. Asansör de.", "The building held its breath. So did the lift.", "Budynek wstrzymał oddech. Winda też."]]],
  "mevsim:fidan": [[["Bir ağaç, on altı fikir", "One Tree, Sixteen Opinions", "Jedno drzewo, szesnaście opinii"], ["Dikildi. Gölgesi 2049'da.", "It's planted. Shade expected in 2049.", "Posadzone. Cień w 2049 roku."]]],
  "mevsim:tasinma-gunu": [[["Buzdolabı kazandı", "The Fridge Won", "Lodówka górą"], ["Dört hamal, bir metre, sıfır santim pay.", "Four movers, one tape measure, zero clearance.", "Czterech tragarzy, jedna miarka, zero zapasu."]]],
  "mevsim:su-kesintisi": [[["Üç gün susuz, bir küvet meşhur", "Three Dry Days, One Famous Bathtub", "Trzy dni bez wody, jedna słynna wanna"], ["Kemal Bey küvetini “stratejik rezerv” diye tanımladı.", "Kemal described his bathtub as a “strategic reserve”.", "Kemal nazwał swoją wannę „rezerwą strategiczną”."]]],
  "mevsim:dugun": [[["Davul avluya girdi", "The Drum Entered the Courtyard", "Bęben wszedł na dziedziniec"], ["Gelini tanıyan yok, halaya giren on dört kişi.", "Nobody knows the bride. Fourteen joined the dance.", "Panny młodej nikt nie zna, w tańcu czternaście osób."]]],
  "mevsim:bos-bina": [[["Bina yazlıkta", "The Building Is on Holiday", "Budynek na wakacjach"], ["Kalanlar ışık yakıp söndürüyor. Hırsız da şaşkın.", "Those who stayed switch the lights on and off. The burglar is confused too.", "Kto został, zapala i gasi światła. Złodziej też zdezorientowany."]]],
  "mevsim:klima-sigorta": [[["On altı klima bir sigortayı yendi", "Sixteen Air Conditioners Beat One Fuse", "Szesnaście klimatyzatorów pokonało bezpiecznik"], ["Cemal Usta'nın etleri kimseyi beklemedi.", "Cemal's meat waited for no one.", "Mięso Cemala na nikogo nie czekało."]]],
  "mevsim:kesinti": [[["Kemal Bey asansörde kaldı", "Kemal Stuck in the Lift", "Kemal utknął w windzie"], ["“Ben önemli biriyim” dedi. Asansör ikna olmadı.", "“I'm an important person,” he said. The lift was unmoved.", "„Jestem kimś ważnym” – powiedział. Windy to nie ruszyło."]]],
  "mevsim:sallanti": [[["3,9", "3.9", "3,9"], ["On beş saniye. Herkes avluda, herkes komşu.", "Fifteen seconds. Everyone in the courtyard, everyone a neighbour.", "Piętnaście sekund. Wszyscy na dziedzińcu, wszyscy sąsiadami."]]],
  "mevsim:derbi": [[["Maç bitti, bina kaldı", "The Match Is Over. The Building Isn't", "Mecz się skończył, budynek został"], ["Skor önemli değil. Tencere sayısı: 9.", "The score doesn't matter. Saucepans banged: 9.", "Wynik nieważny. Garnków w użyciu: 9."]]],
  "mevsim:kira-kagidi": [[["Bir kâğıt, iki kat kira", "One Letter, Double the Rent", "Jeden list, podwójny czynsz"], ["Ayşe'nin kızı sordu: “Evin sahibi biz değil miyiz?”", "Ayşe's daughter asked: “Isn't it our home?”", "Córka Ayşe zapytała: „To nie jest nasz dom?”"]]],
  "mevsim:kapici-dairesi": [[["Düdüğün dairesi", "The Whistle's Flat", "Mieszkanie gwizdka"], ["Boş dairede bir düdük, bir takvim, 2014 yılı bulundu.", "In the empty flat: a whistle, a calendar, and the year 2014.", "W pustym mieszkaniu: gwizdek, kalendarz i rok 2014."]]],
  // ---- the stories
  "zincir:su-kolon": [[["Kolon konuşuyor", "The Riser Speaks", "Pion przemówił"], ["Murat “ıslak” diyor, Elif “nemli”. Kova “dolu” diyor.", "Murat says “wet”, Elif says “damp”. The bucket says “full”.", "Murat mówi „mokro”, Elif „wilgotno”. Wiadro mówi „pełne”."]]],
  "zincir:gurultu-4": [[["Dördüncü katta ateşkes arayışı", "Fourth Floor Seeks a Ceasefire", "Czwarte piętro szuka rozejmu"], ["Okan'ın matkabı 22.01'de, Nuran Hoca'nın dilekçesi 22.02'de.", "Okan's drill at 22:01, Nuran's petition at 22:02.", "Wiertarka Okana o 22:01, pismo Nuran o 22:02."]]],
  "zincir:aidat-leyla": [[["Bir kapı, bir hesap", "One Door, One Sum", "Jedne drzwi, jeden rachunek"], ["Leyla rakamı söyledi, gerisini yutkundu.", "Leyla said the number and swallowed the rest.", "Leyla podała kwotę, resztę przełknęła."]]],
  "zincir:aidat-liste": [[["Liste panoda", "The List Is Up", "Lista na tablicy"], ["Fatma Teyze'nin defteri artık herkesin defteri.", "Fatma's notebook is now everybody's notebook.", "Zeszyt Fatmy to teraz zeszyt wszystkich."]]],
  "zincir:otopark-kemal": [[["Bir motor, bir misafir, bir çizgi", "One Bike, One Guest, One Line", "Jeden motor, jeden gość, jedna linia"], ["Çizginin hangi tarafında olduğunu çizgi de bilmiyor.", "Not even the line knows which side it's on.", "Nawet linia nie wie, po której jest stronie."]]],
  "zincir:kedi-sevim": [[["Kediler gündemde", "Cats on the Agenda", "Koty w porządku obrad"], ["Kediler toplantıya geldi. Söz istemediler.", "The cats attended the meeting. They did not ask to speak.", "Koty przyszły na zebranie. O głos nie prosiły."]]],
  "zincir:dukkan-baca": [[["Çamaşırlar lahmacun kokuyor", "The Laundry Smells of Lahmacun", "Pranie pachnie lahmacunem"], ["Sevim Teyze şikâyetçi. Kediler memnun.", "Sevim has complained. The cats have not.", "Sevim się skarży. Koty nie."]]],
  "zincir:donusum-hasan": [[["Müteahhit kapıda, Hasan Abi eşikte", "Developer at the Door, Hasan on the Threshold", "Deweloper pod drzwiami, Hasan w progu"], ["Kapı bu kadar uzun süre hiç aralık kalmamıştı.", "The door has never stayed ajar for so long.", "Drzwi nigdy tak długo nie były uchylone."]]],
  "zincir:muteahhit-kemal": [[["Kemal Bey'in çantası açıldı", "Kemal Opened His Briefcase", "Kemal otworzył teczkę"], ["İçinde bir proje, iki anahtarlık, bir hayal.", "Inside: a project, two key rings, one dream.", "W środku projekt, dwa breloki i jedno marzenie."]]],
  "zincir:guven-fatma": [[["Beşinci katta fısıltı", "Whispers on the Fifth Floor", "Szepty na piątym"], ["Fısıltı o kadar gizliydi ki zemin kattan duyduk.", "So secret that we heard it on the ground floor.", "Tak tajne, że słychać było na parterze."]]],
  "zincir:cati-riza": [[["Rıza Bey demişti", "Rıza Told You So", "Rıza mówił"], ["Yağmur defteri üçüncü cildinde.", "The rain diary is now in its third volume.", "Dziennik deszczów ma już trzeci tom."]]],
  "zincir:cocuk-ayse": [[["Top avluda", "The Ball Is in the Yard", "Piłka na dziedzińcu"], ["Çocuklar 3, Kemal Bey'in camı 0.", "Children 3, Kemal's window 0.", "Dzieci 3, szyba Kemala 0."]]],
  "zincir:kiraci-murat": [[["Aidatı kim öder?", "Who Pays the Dues?", "Kto płaci?"], ["Ev sahibi “kiracı”, kiracı “ev sahibi” dedi. Tavan “şıp” dedi.", "The landlord said “the tenant”, the tenant said “the landlord”. The ceiling said “drip”.", "Właściciel: „najemca”. Najemca: „właściciel”. Sufit: „kap”."]]],
  "zincir:kamera-kvkk": [[["Kamera kime bakıyor?", "Who Is the Camera Watching?", "Na kogo patrzy kamera?"], ["Şimdilik herkes kameraya bakıyor.", "For now, everyone is watching the camera.", "Na razie to wszyscy patrzą na kamerę."]]],
  "zincir:yakit-kis": [[["Kışın hesabı güzden", "Winter Is Paid for in Autumn", "Zimę płaci się jesienią"], ["Vana açık mı kapalı mı? Komşuya göre değişiyor.", "Is the valve open or shut? Depends which neighbour you ask.", "Zawór otwarty czy zamknięty? Zależy, kogo spytać."]]],
  "zincir:asansor-gece": [[["Asansörde bir gece", "A Night in the Lift", "Noc w windzie"], ["Sevim Teyze içeriden seslendi: “Kediye mama verin.”", "Sevim called from inside: “Feed the cat.”", "Sevim wołała ze środka: „Nakarmcie kota.”"]]],
  "zincir:dis-cephe": [[["Cephe için dört ton bej", "Four Shades of Beige", "Cztery odcienie beżu"], ["Kemal Bey “kum”, Hasan Abi “eskisi” diyor.", "Kemal says “sand”. Hasan says “as it was”.", "Kemal mówi „piaskowy”. Hasan mówi „jak było”."]]],
  "zincir:selin-kargo": [[["Kargo kime geldi?", "Whose Parcel Is It?", "Czyja to paczka?"], ["Bizim daireye. Yine. Haberin kaynağı tarafsız değildir.", "Ours. Again. The source of this story is not neutral.", "Nasza. Znowu. Źródło nie jest neutralne."]]],
  "zincir:imza-eski": [[["İki kâğıt, bir kalem", "Two Papers, One Pen", "Dwa papiery, jeden długopis"], ["Hasan Abi ile Kemal Bey aynı kalemi bekliyor.", "Hasan and Kemal are waiting for the same pen.", "Hasan i Kemal czekają na ten sam długopis."]]],
  "zincir:elektrik-pano": [[["Pano sıcak, usta soğuk", "Hot Fuse Box, Cool Electrician", "Gorąca rozdzielnia, chłodny elektryk"], ["Cemal Usta panonun üstünde pide ısıtmayı bıraktı.", "Cemal has stopped warming his pide on the fuse box.", "Cemal przestał podgrzewać pide na rozdzielni."]]],
  "zincir:defter-usb": [[["USB'nin içinden çıkanlar", "What Was on the USB", "Co było na pendrivie"], ["Eski yöneticinin hesapları, iki düğün fotoğrafı, bir de fal.", "The old manager's accounts, two wedding photos and a horoscope.", "Rachunki poprzednika, dwa zdjęcia ślubne i horoskop."]]],
  "zincir:klima-alt": [[["Damla damla savaş", "A War, Drop by Drop", "Wojna kropla po kropli"], ["Klima üfledi, pervaz şişti, komşu sustu.", "The air conditioner blew, the frame swelled, the neighbours stopped talking.", "Klimatyzator wiał, futryna puchła, sąsiedzi umilkli."]]],
  "zincir:site-karsilat": [[["Yan site bizden iyi mi?", "Is Next Door Better?", "Czy obok jest lepiej?"], ["Havuzları varmış. Kimse girmiyormuş.", "They have a pool, apparently. Nobody swims in it.", "Mają podobno basen. Nikt w nim nie pływa."]]],
  "zincir:temizlik-nobet": [[["Süpürge kimde?", "Who Has the Broom?", "Kto ma miotłę?"], ["Çizelgeye göre Okan'da. Okan'a göre çizelgede.", "According to the rota, Okan. According to Okan, the rota.", "Według grafiku Okan. Według Okana grafik."]]],
  // ---- nothing much
  sakin: [
    [["Bu hafta bir şey olmadı", "Nothing Happened This Week", "W tym tygodniu nic się nie stało"], ["Muhabirlerimiz üç kere kontrol etti.", "Our reporters checked three times.", "Nasi reporterzy sprawdzili trzy razy."]],
    [["Sessizlik", "Silence", "Cisza"], ["Nuran Hoca haberi yorumsuz paylaştı.", "Nuran shared the story without comment.", "Nuran udostępniła bez komentarza."]],
    [["Asansör indi, çıktı, indi", "The Lift Went Down, Up, Down", "Winda w dół, w górę, w dół"], ["Büyük gelişmeler için yayında kalın.", "Stay tuned for major developments.", "Czekamy na dalszy rozwój wydarzeń."]],
  ],
};

/** More sheets for the weeks that come round most often. */
const DAHA = {
  "secim-tam": [
    [["{e}-{h}, tek çatlak ses yok", "{e}-{h}, Not One Dissent", "{e}:{h}, bez głosu sprzeciwu"], ["Rıza Bey bile “şimdilik” demeden kaldırdı elini.", "Even Rıza raised his hand without adding “for now”.", "Nawet Rıza podniósł rękę i nie dodał „na razie”."]],
    [["Sandık sıkıldı", "The Ballot Box Got Bored", "Urna się nudziła"], ["Hepsi aynı renk pusula. Sayım çaydan önce bitti.", "Every slip the same colour. The count ended before the tea did.", "Wszystkie kartki tego samego koloru. Liczenie skończyło się przed herbatą."]],
    [["Koltuk sağlam, şüphe yerinde", "Chair Safe, Suspicions Intact", "Fotel pewny, podejrzenia też"], ["{e}-{h}. Kemal Bey sonucu beğendi ama saymayı da bırakmadı.", "{e}-{h}. Kemal likes the result. He is still counting.", "{e}:{h}. Kemalowi wynik się podoba. Nadal liczy."]],
  ],
  "secim-gecti": [
    [["{e} evet, {h} homurtu", "{e} Yes, {h} Grumbles", "{e} za, {h} pomruków"], ["Homurdananlar da çaya kaldı. Demokrasi budur.", "The grumblers stayed for tea too. That's democracy.", "Niezadowoleni też zostali na herbacie. Na tym polega demokracja."]],
  ],
  "ok:durable-maintenance": [
    [["Fatura geldi, çatlak gitti", "The Bill Arrived, the Crack Left", "Rachunek przyszedł, usterka wyszła"], ["Usta garanti belgesi bıraktı. Nuran Hoca çerçeveletmeyi önerdi.", "The builder left a written warranty. Nuran suggests framing it.", "Fachowiec zostawił gwarancję na piśmie. Nuran proponuje ją oprawić."]],
    [["İki günlük gürültü, on yıllık sessizlik", "Two Days of Noise, Ten Years of Quiet", "Dwa dni hałasu, dziesięć lat ciszy"], ["{e}-{h} geçti. Gürültüye tek itiraz Okan'dan: “Ben niye çağrılmadım?”", "Passed {e}-{h}. Only Okan minded the noise: “Why wasn't I invited?”", "Przeszło {e}:{h}. Na hałas skarżył się tylko Okan: „Czemu beze mnie?”"]],
  ],
  "ok:rule": [
    [["Panoya bir madde daha", "One More Line on the Board", "Kolejny punkt na tablicy"], ["Panoda yer kalmadı. Sıradaki kural: panoya az kural asılsın.", "The board is full. The next rule will be about fewer rules.", "Na tablicy brak miejsca. Następna zasada: mniej zasad."]],
    [["Kural kondu, herkes başkasına baktı", "A Rule Was Made. Everyone Looked at Someone Else", "Jest zasada. Każdy spojrzał na sąsiada"], ["{e} kişi “tam da onun için” diyerek oy verdi.", "{e} people voted for it, each with somebody in mind.", "{e} osób było za, każda z myślą o kimś innym."]],
  ],
  "ok:mediate": [
    [["İki sandalye, bir demlik", "Two Chairs, One Teapot", "Dwa krzesła, jeden dzbanek"], ["Üçüncü bardakta özür, dördüncüde şeker geldi.", "The apology came with the third glass, the sugar with the fourth.", "Przeprosiny przy trzeciej szklance, cukier przy czwartej."]],
    [["Küslük bitti, dedikodu işsiz", "Feud Over, Gossip Out of Work", "Koniec kłótni, plotki bez pracy"], ["Merdivende yeniden selam var. Biraz resmî ama var.", "People greet each other on the stairs again. Stiffly, but they do.", "Na schodach znów „dzień dobry”. Sztywne, ale jest."]],
  ],
  "ok:service": [
    [["İmza atıldı, takvim asıldı", "Signed, Dated, Hung on the Wall", "Podpisane i wywieszone"], ["Firma her ay gelecek. Hakan Usta dükkândan uzun uzun baktı.", "The firm will come every month. Hakan watched from his shop for a long time.", "Firma przyjdzie co miesiąc. Hakan długo patrzył ze sklepu."]],
  ],
  "borc-bitti": [
    [["{a} için son makbuz", "The Last Receipt for {a}", "Ostatnie pokwitowanie, {a}"], ["Sekiz hafta, sekiz makbuz. Dokuzuncu hafta tatlı geldi.", "Eight weeks, eight receipts. In the ninth week there was dessert.", "Osiem tygodni, osiem pokwitowań. W dziewiątym był deser."]],
  ],
  "rakip": [
    [["Merdivende seçim havası", "Election Weather on the Stairs", "Na schodach pachnie wyborami"], ["{a} herkese hâl hatır soruyor. İsimleri kâğıttan okuyor.", "{a} is asking after everyone's health, reading the names off a list.", "{a} pyta wszystkich o zdrowie. Imiona czyta z kartki."]],
  ],
  "yama-patladi": [
    [["Bant emekli oldu", "The Tape Has Retired", "Taśma przeszła na emeryturę"], ["Görev süresi üç hafta. Kendisine başarılar dileriz.", "It served for three weeks. We wish it well.", "Służyła trzy tygodnie. Życzymy powodzenia."]],
  ],
  "tur": [
    [["Merdivende ışık, kapıda terlik", "A Light on the Stairs, Slippers at the Door", "Światło na schodach, kapcie pod drzwiami"], ["Yönetici gece dolaştı. Kedi peşindeydi, raporu o yazacakmış.", "The manager did the rounds. The cat came along and will write the report.", "Nocny obchód. Kot szedł z tyłu i ma napisać raport."]],
    [["Bina uyurken biri uyanıktı", "Someone Was Awake While the Building Slept", "Budynek spał, ktoś czuwał"], ["Kazan homurdandı, fener yaklaştı, kazan sustu.", "The boiler grumbled, the torch came closer, the boiler stopped.", "Kocioł mruczał, latarka podeszła, kocioł umilkł."]],
    [["Saat iki, dördüncü kat", "Two O'Clock, Fourth Floor", "Druga w nocy, czwarte piętro"], ["Işık yandı, bir kapı açıldı, biri “sen miydin” dedi, kapı kapandı.", "A light went on, a door opened, a voice said “oh, it's you”, and the door closed.", "Zapaliło się światło, ktoś uchylił drzwi, rzucił „a, to zarząd” i zamknął."]],
  ],
  "onlendi": [
    [["Arıza randevusuna gelmedi", "The Breakdown Missed Its Appointment", "Awaria nie przyszła na spotkanie"], ["Bir vida gece sıkıldı. Kimse fark etmedi, biz ettik.", "A screw was tightened in the night. Nobody noticed. We did.", "W nocy ktoś dokręcił śrubę. Nikt nie zauważył, my tak."]],
  ],
  "toplanti-yok": [
    [["Karar defteri dinlendi", "The Minute Book Had a Rest", "Księga uchwał odpoczywa"], ["Toplantı yoktu. Dedikodu gündemi olduğu gibi devraldı.", "There was no meeting. Gossip took over the agenda unchanged.", "Zebrania nie było. Porządek obrad przejęły plotki."]],
  ],
  "soz-tuttu": [
    [["Söz defterinde bir çizik", "One Line Crossed Off", "Jedna obietnica skreślona"], ["{a} “not almıştım zaten” dedi. Notu gösterdi. Tarihi de vardı.", "{a} had written it down and showed us the note. It was dated.", "{a} ma to zapisane. Widzieliśmy kartkę. Z datą."]],
  ],
  "zincir:site-karsilat": [
    [["Yan sitede de asansör bozukmuş", "The Lift Next Door Is Broken Too", "Obok winda też nie działa"], ["Haber sevinçle karşılandı. Dayanışma mesajı yarın gönderilecek.", "The news was received with joy. A message of sympathy goes out tomorrow.", "Wiadomość przyjęto z radością. Wyrazy współczucia wyślemy jutro."]],
  ],
  "zincir:temizlik-nobet": [
    [["Bezin izi üçüncü katta kayboldu", "Trail of the Mop Lost on the Third Floor", "Ślad mopa urywa się na trzecim"], ["İkinci kat parlıyor, üçüncü kat “sıra bizde değildi” diyor.", "The second floor shines. The third says it wasn't their turn.", "Drugie piętro lśni. Trzecie twierdzi, że to nie jego kolej."]],
  ],
  "zincir:dis-cephe": [
    [["İskele kurulmadan kavga kuruldu", "The Argument Went Up Before the Scaffolding", "Kłótnia stanęła przed rusztowaniem"], ["Renk kartelası elden ele dolaştı, geri geldiğinde bir rengi eksikti.", "The colour chart went round the building and came back one colour short.", "Wzornik kolorów obszedł budynek i wrócił bez jednego koloru."]],
  ],
  "zincir:otopark-kemal": [
    [["Otoparkta diplomatik kriz", "Diplomatic Crisis in the Car Park", "Kryzys dyplomatyczny na parkingu"], ["Taraflar kornayla görüştü. Tutanak kısa sürdü.", "Talks were held by horn. The minutes are brief.", "Rozmowy prowadzono klaksonem. Protokół jest krótki."]],
  ],
  "zincir:asansor-gece": [
    [["İki kat arası, iki saat", "Two Floors, Two Hours", "Między piętrami, dwie godziny"], ["Kabinde mahsur kalan Sevim Teyze bulmacayı bitirdi, bizi sordu.", "Stuck in the cabin, Sevim finished her crossword and asked how we were.", "Sevim utknęła w kabinie, skończyła krzyżówkę i spytała, co u nas."]],
  ],
  "zincir:cati-riza": [
    [["Yedinci katta bulut var", "Cloud Reported on the Seventh Floor", "Na siódmym chmura"], ["Rıza Bey hava durumunu tavana bakarak veriyor.", "Rıza now gives the forecast by looking at his ceiling.", "Rıza podaje prognozę, patrząc na sufit."]],
  ],
  "zincir:kedi-sevim": [
    [["Mama kabı büyüdü", "The Food Bowl Has Grown", "Miska urosła"], ["Kedi sayısı açıklanmadı. Elif'in tablosunda soru işareti var.", "The number of cats was not disclosed. Elif's table has a question mark.", "Liczby kotów nie podano. W tabeli Elif jest znak zapytania."]],
  ],
  "zincir:defter-usb": [
    [["Eski defter yeniden açıldı", "The Old Books Were Opened Again", "Stare księgi znów otwarte"], ["Bir makbuzda “muhtelif” yazıyor. Muhtelif kim, araştırılıyor.", "One receipt reads “Miscellaneous”. We are trying to find out who that is.", "Na jednym pokwitowaniu stoi „Różne”. Ustalamy, kto to."]],
  ],
  "mevsim:kalorifer": [
    [["Petekler tıkırdadı", "The Radiators Are Ticking", "Kaloryfery stukają"], ["İlk sıcaklık üçüncü katta görüldü. Yedinci kat beklemede.", "The first warmth was sighted on the third floor. The seventh is waiting.", "Pierwsze ciepło widziano na trzecim. Siódme czeka."]],
  ],
  "mevsim:dugun": [
    [["Halay otoparka taştı", "The Dance Spilled into the Car Park", "Taniec wylał się na parking"], ["Mendil Fatma Teyze'nin. Damat hâlâ iade etmedi.", "The handkerchief is Fatma's. The groom has yet to return it.", "Chusteczka jest Fatmy. Pan młody jeszcze nie oddał."]],
  ],
  "mevsim:bos-bina": [
    [["On altı kapı, dört ışık", "Sixteen Doors, Four Lights", "Szesnaście drzwi, cztery światła"], ["Çiçekleri Sevim Teyze suluyor. Plastik olanları da.", "Sevim is watering the plants. The plastic ones too.", "Sevim podlewa kwiaty. Sztuczne też."]],
  ],
  "mevsim:ilk-kar": [
    [["Avlu bir geceliğine tertemiz", "For One Night the Yard Is Spotless", "Na jedną noc podwórko jest czyste"], ["İlk ayak izi kedinin. İkincisi kediyi arayan Sevim Teyze'nin.", "The first footprints are the cat's. The second are Sevim's, looking for it.", "Pierwsze ślady zostawił kot. Drugie Sevim, która go szukała."]],
  ],
  "mevsim:fidan": [
    [["Kürek, su, on altı uzman", "One Spade, Some Water, Sixteen Experts", "Łopata, woda, szesnastu ekspertów"], ["Ağaç dikildi. Çukuru kazan bir kişiydi, anlatan on beş.", "The tree is in. One person dug. Fifteen explained.", "Drzewo posadzone. Kopała jedna osoba, tłumaczyło piętnaście."]],
  ],
  "mevsim:klima-sigorta": [
    [["Serinlik yedi dakika sürdü", "Seven Minutes of Cool", "Chłód trwał siedem minut"], ["Sonra pano “ben de insanım” dedi.", "Then the fuse box asked to be treated as a person.", "Potem rozdzielnia poprosiła o ludzkie traktowanie."]],
  ],
  "mevsim:asure": [
    [["Kepçe Fatma Teyze'de", "Fatma Holds the Ladle", "Chochlę trzyma Fatma"], ["Her kapıya bir kâse. Boş dönen kâse defteri tutuluyor.", "One bowl per door. A record is kept of bowls that come back empty.", "Miska pod każde drzwi. Prowadzi się rejestr misek, które wróciły puste."]],
  ],
  "mevsim:tasinma-gunu": [
    [["Koltuk merdivende yaşıyor", "The Sofa Lives on the Stairs Now", "Kanapa mieszka na schodach"], ["Üçüncü katla dördüncü kat arasında. Oturan memnun.", "Between the third and fourth floors. Those sitting on it are pleased.", "Między trzecim a czwartym. Kto usiadł, nie narzeka."]],
  ],
  "mevsim:su-kesintisi": [
    [["Bidon sırası altıncı kata uzadı", "The Queue for Water Reached the Sixth Floor", "Kolejka po wodę sięga szóstego piętra"], ["Sırada tanışanlar oldu. On yıldır komşularmış.", "Some people met in the queue. They have been neighbours for ten years.", "W kolejce poznali się ludzie. Od dziesięciu lat są sąsiadami."]],
  ],
  "mevsim:kazan-gece": [
    [["Battaniyeler birleşti", "The Blankets Joined Forces", "Koce połączyły siły"], ["Kazan dairesinde on bir kişi, bir termos, sıfır bilgi.", "Eleven people in the boiler room, one flask, no expertise.", "W kotłowni jedenaście osób, jeden termos, zero wiedzy."]],
  ],
  "sakin": [
    [["Hafta geçti, bina durdu", "The Week Passed. The Building Stayed", "Tydzień minął, budynek stoi"], ["Muhabirimiz üç gün bekledi. Bir ampul değişti.", "Our reporter waited three days. One light bulb was changed.", "Nasz reporter czekał trzy dni. Wymieniono jedną żarówkę."]],
  ],
};
for (const [k, v] of Object.entries(DAHA)) MANSET[k].push(...v);

const AGIR = {
  son: 200, "secim-kaldi": 150, "secim-gecti": 110, olaganustu: 120, kriz: 88, rakip: 80, etiket: 76, "yama-patladi": 66, "soz-bozdu": 64, icra: 62, acil: 58, "rakip-cekildi": 60,
  "zam-tepki": 56, odemiyor: 48, "hedef-oldu": 52, "hedef-olmadi": 34, "soz-tuttu": 50, "borc-bitti": 46, imza: 54, "imza-geri": 40, "yama-tuttu": 38, onlendi: 34, "kural-delindi": 40, "sozlesme-bitti": 26, "toplanti-yok": 22, tur: 18,
};
const OYLAMA_AGIR = { "raise-dues": 78, enforce: 66, "lower-dues": 60, ban: 48, fine: 48, free: 46, shutdown: 54, wait: 40 };

/** Story key and weight of one log entry, or null when it is only small print. */
export function haberAnahtar(o) {
  if (o.k === "oylama") return o.ok ? [`ok:${o.t}`, OYLAMA_AGIR[o.t] || 40] : ["ret", 52];
  if (o.k === "hikaye") return o.c === "mevsim" ? [`mevsim:${o.n}`, 72] : [`zincir:${o.c}`, 45];
  if (o.k === "kriz") return [`kriz:${o.sistem || "sosyal"}`, AGIR.kriz];
  if (o.k === "secim-gecti" && !o.h) return ["secim-tam", AGIR["secim-gecti"]];
  if (o.k === "etiket") return [`etiket:${o.renk}`, AGIR.etiket];
  return AGIR[o.k] && MANSET[o.k] ? [o.k, AGIR[o.k]] : null;
}

/** The front page of the week: the heaviest story, with a nudge against repeats. */
export function mansetSec(s, rapor, z) {
  const eski = (s.apt?.kapaklar || []).slice(-6).map((k) => k.id);
  let en = null;
  for (const o of rapor.olay) {
    const a = haberAnahtar(o);
    if (!a || !MANSET[a[0]]) continue;
    const tekrar = eski.lastIndexOf(a[0]);
    const w = a[1] - (tekrar >= 0 ? 34 + tekrar * 3 : 0) + (karistir(o) % 9);
    if (!en || w > en.w) en = { w, id: a[0], o };
  }
  if (!en || en.w < 6) return { id: "sakin", v: yeniSayi(s, "sakin", z), d: {} };
  const { k: _k, ...d } = en.o;
  return { id: en.id, v: yeniSayi(s, en.id, z), d };
}
/** The same story twice in a year gets a sheet that has not hung on the wall yet. */
function yeniSayi(s, id, z) {
  const n = MANSET[id].length;
  const asili = Array(n).fill(0);
  for (const k of s.apt?.kapaklar || []) if (k.id === id) asili[k.v % n] += 1;
  const az = Math.min(...asili);
  const bos = asili.flatMap((x, i) => (x === az ? [i] : []));
  return bos[Math.floor(z * bos.length)];
}
const karistir = (o) => [...JSON.stringify(o)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Who is drawn on the front page, and in which mood (0 angry … 3 warm). */
const YUZ = {
  "ok:durable-maintenance": ["r3", 3], "ok:cheap-patch": ["r6", 3], "ok:service": ["r0", 0], "ok:shutdown": ["r13", 0], "ok:rule": ["r7", 2], "ok:mediate": ["r9", 3], "ok:fine": ["r7", 2], "ok:ban": ["r6", 0], "ok:free": ["r7", 0],
  "ok:spend": ["r4", 1], "ok:installments": ["r11", 2], "ok:interest": ["r4", 2], "ok:enforce": ["r11", 0], "ok:wait": ["r0", 2], "ok:raise-dues": ["r2", 0], "ok:lower-dues": ["r4", 2], ret: ["r4", 1], "toplanti-yok": ["r1", 1], acil: ["r7", 0],
  "kriz:asansor": ["r13", 0], "kriz:cati": ["r13", 0], "kriz:su": ["r2", 0], "kriz:elektrik": ["r10", 1], "kriz:isitma": ["r5", 0], "kriz:temizlik": ["r1", 0], "kriz:guvenlik": ["r9", 0], "kriz:otopark": ["r4", 0], "kriz:sosyal": ["r7", 0],
  "yama-patladi": ["r3", 0], "yama-tuttu": ["r6", 3], onlendi: ["r3", 2], "etiket:yesil": ["r13", 3], "etiket:mavi": ["r3", 1], "etiket:sari": ["r1", 1], "etiket:kirmizi": ["r13", 0], "sozlesme-bitti": ["r0", 3], "kural-delindi": ["r7", 0],
  icra: ["r11", 0], "zam-tepki": ["r11", 0], olaganustu: ["r4", 2], "secim-gecti": ["r9", 3], "secim-tam": ["r7", 3], "secim-kaldi": ["r9", 0], son: ["r4", 3], "hedef-oldu": ["r3", 3], "hedef-olmadi": ["r3", 1], tur: ["r1", 2],
  "mevsim:kalorifer": ["r5", 1], "mevsim:asure": ["r9", 3], "mevsim:yilbasi": ["r12", 3], "mevsim:ilk-kar": ["r6", 3], "mevsim:kazan-gece": ["r13", 1], "mevsim:asansor-denetim": ["r3", 2], "mevsim:fidan": ["r0", 3], "mevsim:tasinma-gunu": ["r3", 1],
  "mevsim:su-kesintisi": ["r4", 0], "mevsim:dugun": ["r8", 3], "mevsim:bos-bina": ["r9", 1], "mevsim:klima-sigorta": ["r10", 2], "mevsim:kesinti": ["r4", 0], "mevsim:sallanti": ["r5", 1], "mevsim:derbi": ["r6", 3], "mevsim:kira-kagidi": ["r5", 0], "mevsim:kapici-dairesi": ["r1", 2],
  "zincir:su-kolon": ["r2", 0], "zincir:gurultu-4": ["r7", 0], "zincir:aidat-leyla": ["r11", 1], "zincir:aidat-liste": ["r9", 2], "zincir:otopark-kemal": ["r8", 1], "zincir:kedi-sevim": ["r1", 2], "zincir:dukkan-baca": ["r10", 1], "zincir:donusum-hasan": ["r0", 0],
  "zincir:muteahhit-kemal": ["r4", 3], "zincir:guven-fatma": ["r9", 2], "zincir:cati-riza": ["r13", 1], "zincir:cocuk-ayse": ["r5", 2], "zincir:kiraci-murat": ["r2", 1], "zincir:kamera-kvkk": ["r12", 1], "zincir:yakit-kis": ["r4", 1], "zincir:asansor-gece": ["r1", 1],
  "zincir:dis-cephe": ["r0", 1], "zincir:selin-kargo": ["r12", 1], "zincir:imza-eski": ["r0", 1], "zincir:elektrik-pano": ["r10", 1], "zincir:defter-usb": ["r7", 2], "zincir:klima-alt": ["r5", 0], "zincir:site-karsilat": ["r4", 1], "zincir:temizlik-nobet": ["r1", 1], sakin: ["r7", 3],
};
const KISISEL = { "soz-tuttu": 3, "soz-bozdu": 0, "borc-bitti": 3, odemiyor: 0, rakip: 2, imza: 1, "imza-geri": 3, "rakip-cekildi": 2 };
export function kapakYuzu(m) {
  if (m.d?.kim && KISISEL[m.id] != null) return [m.d.kim, KISISEL[m.id]];
  return YUZ[m.id] || ["r12", 2];
}

/** Headline and deck with the week's names and numbers filled in. */
export function mansetMetni(m, adi) {
  const [b, alt] = (MANSET[m.id] || MANSET.sakin)[m.v % (MANSET[m.id] || MANSET.sakin).length];
  const doldur = (t) => t.map((x) => x.replace("{a}", m.d?.kim ? adi(m.d.kim) : "").replace("{e}", m.d?.e ?? "").replace("{h}", m.d?.h ?? "").replace("{n}", m.d?.n ?? ""));
  return [doldur(b), doldur(alt)];
}

/** Classifieds. Two a week, none twice until all have run. */
export const ILAN = [
  ["KAYIP: Sol terlik. Bulan 12 numaraya. Sağ terlik de razı.", "LOST: Left slipper. Please return to flat 12. The right one misses it.", "ZGUBIONO: Lewy kapeć. Zwrot pod dwunastkę. Prawy tęskni."],
  ["SATILIK: Az kullanılmış matkap. Kullanmayan arıyor. (8 numara)", "FOR SALE: Lightly used drill. Buyer must promise not to use it. (Flat 8)", "SPRZEDAM: Mało używana wiertarka. Kupujący ma nie używać. (nr 8)"],
  ["ARANIYOR: Dün akşam asansörde “iyi akşamlar” diyen kişi. Cevap veremedim.", "SEEKING: Whoever said “good evening” in the lift last night. I didn't get to answer.", "SZUKAM: Osoby, która wczoraj w windzie powiedziała „dobry wieczór”. Nie zdążyłam odpowiedzieć."],
  ["DÜZELTME: Geçen sayımızda Kemal Bey'e “cimri” dedik. Doğrusu “tutumlu” olacaktı. Kendisi düzeltti.", "CORRECTION: Last week we called Kemal “stingy”. It should read “thrifty”. He told us so.", "SPROSTOWANIE: Nazwaliśmy Kemala „skąpym”. Miało być „oszczędny”. Sam nas poprawił."],
  ["ÜCRETSİZ: Üç yavru kedi. Dördüncüsü yönetimde.", "FREE: Three kittens. The fourth is in management.", "ZA DARMO: Trzy kociaki. Czwarty jest w zarządzie."],
  ["TEŞEKKÜR: Kargomu alan komşuya. Şimdi geri verir misin?", "THANK YOU to the neighbour who took in my parcel. May I have it now?", "DZIĘKUJĘ sąsiadowi za odebranie paczki. Mogę ją już dostać?"],
  ["DERS VERİLİR: Matematik, Türkçe, merdivende susma. (Nuran Hoca)", "LESSONS: Maths, grammar, silence on the stairs. (Nuran)", "LEKCJE: Matematyka, gramatyka, cisza na schodach. (Nuran)"],
  ["BULUNDU: Bodrumda bir bisiklet. 1987'den beri orada. Sahibi büyümüş olabilir.", "FOUND: A bicycle in the basement. There since 1987. The owner may have grown.", "ZNALEZIONO: Rower w piwnicy. Stoi od 1987. Właściciel mógł urosnąć."],
  ["DUYURU: Çatıda çamaşır kurutmak yasak değil, ama rüzgâr aynı fikirde değil.", "NOTICE: Drying laundry on the roof is allowed. The wind disagrees.", "UWAGA: Suszenie prania na dachu jest dozwolone. Wiatr ma inne zdanie."],
  ["KİRALIK: Sessizlik. Aylık. (8 numaranın karşısı hariç)", "TO LET: Silence. Monthly. (Not opposite flat 8)", "DO WYNAJĘCIA: Cisza. Miesięcznie. (Nie naprzeciwko ósemki)"],
  ["HAVA: Yedinci katta yağış, birinci katta söylenti bekleniyor.", "WEATHER: Rain on the seventh floor, rumours on the first.", "POGODA: Na siódmym opady, na pierwszym plotki."],
  ["BURÇLAR: Bu hafta bütün burçlara aidat görünüyor.", "HOROSCOPE: This week all signs point to dues.", "HOROSKOP: W tym tygodniu wszystkim znakom gwiazdy wróżą opłaty."],
  ["TAKAS: Üç kilo turşu ile bir park yeri. (10 numara)", "SWAP: Three kilos of pickles for one parking spot. (Flat 10)", "ZAMIENIĘ: Trzy kilo kiszonek na miejsce parkingowe. (nr 10)"],
  ["ELEMAN ARANIYOR: Kapıcı. Maaş dolgun, bina yorgun.", "HELP WANTED: Caretaker. Full pay, tired building.", "ZATRUDNIMY: Dozorcę. Pełna pensja, zmęczony budynek."],
  ["BULMACA: Yedi harfli, inmeyen, çıkmayan. (Cevap: asansör)", "CROSSWORD: Four letters, goes neither up nor down. (Answer: lift)", "KRZYŻÓWKA: Pięć liter, ani w górę, ani w dół. (Odpowiedź: winda)"],
  ["RİCA: Gece ikide sifonu çeken arkadaş, hepimiz seninleyiz.", "REQUEST: To whoever flushes at 2 a.m., we are all with you.", "PROŚBA: Do osoby spłukującej o drugiej w nocy: wszyscy jesteśmy z tobą."],
  ["REKLAM: Hakan Nalbur. Bant, vida, umut.", "ADVERTISEMENT: Hakan Hardware. Tape, screws, hope.", "REKLAMA: Hakan, artykuły żelazne. Taśma, śruby, nadzieja."],
  ["REKLAM: Cemal'in Ocağı. Dumanı üstünde, şikâyeti altında.", "ADVERTISEMENT: Cemal's Oven. Served hot, complained about warmly.", "REKLAMA: Piec Cemala. Danie gorące, skargi ciepłe."],
  ["ÖZÜR: Geçen haftaki bulmacanın cevabı “huzur” değilmiş. Biz de bulamadık.", "APOLOGY: The answer to last week's puzzle was not “peace”. We couldn't find it either.", "PRZEPRASZAMY: Hasłem poprzedniej krzyżówki nie był „spokój”. My też go nie znaleźliśmy."],
  ["SORU: “Yönetici ne iş yapar?” Cevabınızı 500 kelimeyi geçmeden yazınız.", "QUESTION: “What does a manager do?” Answer in no more than 500 words.", "PYTANIE: „Co robi zarządca?” Odpowiedź do 500 słów."],
];
export const ilanlar = (seed, hafta) => {
  const n = ILAN.length;
  const i = ((seed % 97) + (hafta - 1) * 2) % n;
  return [ILAN[i], ILAN[(i + 1) % n]];
};
