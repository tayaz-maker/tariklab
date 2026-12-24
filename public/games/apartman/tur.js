// Apartman · the night round. One evening, a torch, three stops.
//
// The dark estate gives away six sounds; the player checks three of them. Each
// scene is short and ends in a choice. `ses` is the sound drawn on the map,
// `kisi` whoever is standing there. Effects use the vocabulary of uygula() in
// motor.js: parca (systems), guven (people), hepsi (everyone), kasa (cash),
// onlem (a fault caught early), bil (whose vote you can now read). [tr, en, pl]

const p = (s, id) => s.building?.parts?.find((x) => x.id === id)?.condition ?? 60;
const g = (s, id) => s.residents?.find((r) => r.id === id)?.trust ?? 50;

export const SAHNELER = [
  { id: "cati-legen", yer: "cati", ses: ["tıp… tıp…", "drip… drip…", "kap… kap…"], sart: (s) => p(s, "cati") < 68, onem: 3,
    t: ["Çatı arasında bir leğen var. İçinde su, suyun içinde ay. Leğen yarısına kadar dolmuş.", "There's a basin in the loft. Water in the basin, the moon in the water. It is half full.", "Na strychu stoi miska. W misce woda, w wodzie księżyc. Jest do połowy pełna."],
    sec: [
      { id: "ac", ad: ["Dereyi elinle aç", "Clear the gutter by hand", "Oczyść rynnę ręką"], etki: { parca: { cati: 5 }, onlem: "cati" }, son: ["Elin dondu ama dere açıldı. Bu yağmur atlatıldı.", "Your hand is frozen, but the gutter runs. This rain is dealt with.", "Ręka zdrętwiała, ale rynna drożna. Ten deszcz mamy z głowy."] },
      { id: "bosalt", ad: ["Leğeni boşalt, yerini not al", "Empty the basin and note the spot", "Opróżnij miskę i zapisz miejsce"], etki: { onlem: "cati" }, son: ["Leğen boş. Sabah ustayı arayacaksın. Arayacaksın, değil mi?", "The basin is empty. You'll call someone in the morning. You will, won't you?", "Miska pusta. Rano zadzwonisz po fachowca. Zadzwonisz, prawda?"] },
    ] },
  { id: "cati-canak", yer: "cati", ses: ["vınnn", "whirr", "wrrr"], onem: 1,
    t: ["On dört çanak anten ayın altında dikiliyor. Biri Okan'ın, biri kimsenin. Kablosu asansör boşluğuna sarkıyor.", "Fourteen satellite dishes stand under the moon. One is Okan's, one is nobody's. Its cable dangles into the lift shaft.", "Czternaście anten stoi pod księżycem. Jedna Okana, jedna niczyja. Jej kabel zwisa do szybu windy."],
    sec: [
      { id: "bagla", ad: ["Kabloyu topla, bağla", "Gather the cable and tie it", "Zbierz kabel i zwiąż"], etki: { parca: { asansor: 3, cati: 2 } }, son: ["Asansör bir engelden kurtuldu. Biri de maçın son on dakikasından.", "The lift lost an obstacle. Someone lost the last ten minutes of the match.", "Winda straciła przeszkodę. Ktoś stracił końcówkę meczu."] },
      { id: "birak", ad: ["Dokunma, kimin olduğu belli değil", "Leave it, who knows whose it is", "Zostaw, nie wiadomo czyj"], etki: { hepsi: 0 }, son: ["Bilge bir karar. Hiçbir şey olmadı.", "A wise decision. Nothing happened.", "Mądra decyzja. Nic się nie stało."] },
    ] },
  { id: "teras-selin", yer: "cati", kisi: "r12", ses: ["cızz", "fsss", "psss"], onem: 1,
    t: ["Terasta kırmızı bir nokta: Selin'in sigarası. “Evde içemiyorum, kızlar kızıyor,” diyor. Aslında konuşacak birini arıyor.", "A red dot on the terrace: Selin's cigarette. “The girls won't let me smoke inside,” she says. Really she's looking for someone to talk to.", "Czerwony punkcik na tarasie: papieros Selin. „Dziewczyny nie pozwalają w domu” – mówi. Tak naprawdę szuka kogoś do rozmowy."],
    sec: [
      { id: "otur", ad: ["Yanına otur, dinle", "Sit down and listen", "Usiądź i posłuchaj"], etki: { guven: { r12: 7 }, bil: ["r12"] }, son: ["Kirası artacakmış. Kapı kilidini senden, gerisini hayattan bekliyor.", "Her rent is going up. She expects the door lock from you and the rest from life.", "Podnoszą jej czynsz. Od ciebie oczekuje zamka, od życia reszty."] },
      { id: "in", ad: ["“Kapıyı kapat” de, in", "Say “Shut the door” and go down", "Rzuć „zamknij drzwi” i zejdź"], etki: { guven: { r12: -2 }, parca: { guvenlik: 2 } }, son: ["Kapı kapandı. Bir şey daha kapandı.", "The door closed. So did something else.", "Drzwi się zamknęły. I coś jeszcze."] },
    ] },
  { id: "asansor-hayalet", yer: "asansor", ses: ["gırç… gırç…", "creak… creak…", "skrzyp… skrzyp…"], sart: (s) => p(s, "asansor") < 64, onem: 3,
    t: ["Asansör boş ama çalışıyor. Dördüncü katta duruyor, kapısını açıyor, kimseyi almadan kapatıyor.", "The lift is empty but moving. It stops at the fourth floor, opens its doors, takes nobody and closes them.", "Winda jest pusta, ale jeździ. Staje na czwartym, otwiera drzwi, nikogo nie zabiera, zamyka."],
    sec: [
      { id: "sifirla", ad: ["Makine dairesine çık, sıfırla", "Climb to the machine room and reset it", "Wejdź do maszynowni i zresetuj"], etki: { parca: { asansor: 5 }, onlem: "asansor" }, son: ["Hayalet indi. Bir arıza da onunla birlikte.", "The ghost got off, and took a breakdown with it.", "Duch wysiadł, a z nim awaria."] },
      { id: "yaz", ad: ["“Arızalı” yaz, kapıya as", "Hang an “Out of order” sign", "Powieś kartkę „Nieczynna”"], etki: { onlem: "asansor", guven: { r13: -3, r1: 2 } }, son: ["Rıza Bey sabah yazıyı görünce yedi kat boyunca seni andı.", "Rıza saw the sign in the morning and mentioned you on all seven floors.", "Rıza zobaczył rano kartkę i wspominał cię przez siedem pięter."] },
    ] },
  { id: "asansor-ruj", yer: "asansor", ses: ["hıh", "heh", "heh"], onem: 0,
    t: ["Kabin aynasına biri rujla yazmış: “BU ASANSÖR BENDEN YAŞLI.” Altında başka bir yazı: “BENDEN DEĞİL. Hasan.”", "Someone has written on the lift mirror in lipstick: “THIS LIFT IS OLDER THAN ME.” Below, in pen: “NOT THAN ME. Hasan.”", "Ktoś napisał szminką na lustrze windy: „TA WINDA JEST STARSZA ODE MNIE.” Niżej długopisem: „ODE MNIE NIE. Hasan.”"],
    sec: [
      { id: "sil", ad: ["Sil, ayna ayna olsun", "Wipe it off", "Zetrzyj"], etki: { parca: { temizlik: 2 } }, son: ["Ayna temiz. Bina bir şakasını kaybetti.", "The mirror is clean. The building lost a joke.", "Lustro czyste. Budynek stracił żart."] },
      { id: "birak", ad: ["Bırak, moral olsun", "Leave it for morale", "Zostaw, dla morale"], etki: { hepsi: 1 }, son: ["Sabah inen herkes gülerek indi. Fatma Teyze hariç, o yazıyı düzeltti.", "Everyone came down smiling. Except Fatma, who corrected the spelling.", "Wszyscy zjechali z uśmiechem. Oprócz Fatmy, która poprawiła pisownię."] },
    ] },
  { id: "su-sayac", yer: "su", ses: ["tık tık tık", "tick tick tick", "tik tik tik"], sart: (s) => p(s, "su") < 66, onem: 3,
    t: ["Herkes uyuyor ama ortak su sayacı dönüyor. Bir yerde boru delik. Sayaç fısıldamıyor, bağırıyor.", "Everyone's asleep, yet the shared water meter is spinning. A pipe is leaking somewhere. The meter isn't whispering, it's shouting.", "Wszyscy śpią, a wspólny wodomierz się kręci. Gdzieś cieknie rura. Licznik nie szepcze, licznik krzyczy."],
    sec: [
      { id: "takip", ad: ["Vanayı kıs, sesi takip et", "Close the valve and follow the sound", "Zakręć zawór i idź za dźwiękiem"], etki: { parca: { su: 5 }, onlem: "su" }, son: ["Ek yerini buldun, kelepçeyi sıktın. Sayaç sustu, sen de sustun.", "You found the joint and tightened the clamp. The meter went quiet, and so did you.", "Znalazłeś złączkę, dokręciłeś obejmę. Licznik ucichł, ty też."] },
      { id: "not", ad: ["Rakamı not et, sabah bak", "Note the reading, check at dawn", "Spisz stan, sprawdź rano"], etki: { onlem: "su" }, son: ["Sabah rakam yine artmış. En azından artık biliyorsun.", "By morning the number had climbed again. At least now you know.", "Rano liczba znów wzrosła. Przynajmniej już wiesz."] },
    ] },
  { id: "su-murat", yer: "kat2", kisi: "r2", ses: ["şıp şıp", "plip plop", "plum plum"], sart: (s) => p(s, "su") < 72 && g(s, "r2") < 66, onem: 2,
    t: ["Murat mutfakta, elinde havlu, önünde üç kova. “Uyandırmak istemedim,” diyor. Borcu var diye arızayı söylemeye utanmış.", "Murat is in his kitchen with a towel and three buckets. “I didn't want to wake anyone.” He owes dues, so he was ashamed to report it.", "Murat w kuchni, z ręcznikiem i trzema wiadrami. „Nie chciałem nikogo budzić.” Zalega z opłatami i wstydził się zgłosić."],
    sec: [
      { id: "tasi", ad: ["Kovaları beraber boşaltın", "Empty the buckets together", "Wylejcie wiadra razem"], etki: { guven: { r2: 9 }, parca: { su: 2 }, onlem: "su" }, son: ["Üçüncü kovada güldü. “Yönetici de ıslanıyormuş.”", "By the third bucket he laughed. “So managers get wet too.”", "Przy trzecim wiadrze się zaśmiał. „To zarządcy też mokną.”"] },
      { id: "azarla", ad: ["“Bunu önceden söylemeliydin”", "“You should have told me sooner”", "„Trzeba było mówić wcześniej”"], etki: { guven: { r2: -5 }, onlem: "su" }, son: ["Haklıydın. Haklı olmak bazen hiçbir işe yaramıyor.", "You were right. Sometimes being right is no use at all.", "Miałeś rację. Czasem racja na nic się nie przydaje."] },
    ] },
  { id: "elektrik-ilik", yer: "elektrik", ses: ["vızzz", "bzzz", "bzzz"], sart: (s) => p(s, "elektrik") < 72, onem: 3,
    t: ["Bodrumda yanık plastik kokusu. Panonun kapağı ılık. Panolar için “ılık” iyi bir kelime değildir.", "A smell of burnt plastic in the basement. The fuse box is lukewarm. With fuse boxes, “lukewarm” is not a nice word.", "W piwnicy swąd spalonego plastiku. Drzwiczki rozdzielni są ciepławe. Przy rozdzielniach „ciepławe” to złe słowo."],
    sec: [
      { id: "indir", ad: ["Şalteri indir, elektrikçiyi bekle", "Cut the breaker, wait for the electrician", "Wyłącz bezpiecznik, czekaj na elektryka"], etki: { parca: { elektrik: 6 }, onlem: "elektrik", kasa: -40 }, son: ["Gevşek uç bulundu. Yarım saat karanlık, uzun bir huzur.", "They found the loose end. Half an hour of dark, a long stretch of peace.", "Znaleziono luźny przewód. Pół godziny ciemności, długi spokój."] },
      { id: "cemal", ad: ["Cemal'i uyandır, duvarı onun duvarı", "Wake Cemal, it's his wall", "Obudź Cemala, to jego ściana"], etki: { parca: { elektrik: 3 }, onlem: "elektrik", guven: { r10: 4 } }, son: ["Cemal Usta pijamayla geldi, dükkândaki yangın tüpüyle nöbet tuttu. Panoya o günden beri selam veriyor.", "Cemal came in pyjamas and stood guard with the shop's extinguisher. He has nodded to the fuse box ever since.", "Cemal przyszedł w piżamie i trzymał wartę z gaśnicą ze sklepu. Od tamtej pory kłania się rozdzielni."] },
    ] },
  { id: "elektrik-kacak", yer: "elektrik", kisi: "r6", ses: ["cızırt", "zzt", "bzyt"], onem: 2,
    t: ["Ortak sayaçtan bir kablo çıkıyor, duvara giriyor ve 7 numarada bitiyor. Okan merdivenin elektriğiyle matkap çalıştırıyor.", "A cable leaves the shared meter, enters the wall and ends in flat 7. Okan is running his drill on the stairwell's electricity.", "Ze wspólnego licznika wychodzi kabel, znika w ścianie i kończy się pod siódemką. Okan wierci na prąd z klatki."],
    sec: [
      { id: "kapi", ad: ["Kabloyu çek, kapısını çal", "Pull the cable and knock", "Wyciągnij kabel i zapukaj"], etki: { guven: { r6: -6, r3: 4, r7: 3 }, kasa: 70 }, son: ["“Abi geçiciydi.” Geçen yıldan beri geçiciymiş. Parasını verdi.", "“It was temporary.” Temporary since last year, it turns out. He paid.", "„To tymczasowo.” Tymczasowo od zeszłego roku. Zapłacił."] },
      { id: "fis", ad: ["Yalnız fişi çek, anlar", "Just unplug it; he'll understand", "Tylko wyjmij wtyczkę, zrozumie"], etki: { guven: { r6: 2, r3: -2 }, kasa: 25 }, son: ["Ertesi gün kapında bir kutu vida vardı. Okan'ca özür.", "Next day there was a box of screws at your door. An apology, in Okan.", "Nazajutrz pod drzwiami leżało pudełko śrub. Przeprosiny po okanowemu."] },
    ] },
  { id: "kazan-sari", yer: "isitma", ses: ["güm… güm…", "thud… thud…", "łup… łup…"], sart: (s, t) => p(s, "isitma") < 70 && t.mevsim <= 1, onem: 3,
    t: ["Kazanın alevi sarı yanıyor. Mavi yanmalı. Sarı alev, karbonmonoksit demek.", "The boiler flame is burning yellow. It should be blue. A yellow flame means carbon monoxide.", "Płomień w kotle jest żółty. Powinien być niebieski. Żółty płomień to czad."],
    sec: [
      { id: "kapat", ad: ["Kazanı kapat, servisi çağır", "Shut the boiler off and call the engineer", "Wyłącz kocioł i wezwij serwis"], etki: { parca: { isitma: 7 }, onlem: "isitma", kasa: -90, hepsi: 1 }, son: ["Brülör temizlendi, alev maviye döndü. Kimse ne atlattığını bilmiyor. Sen biliyorsun.", "The burner was cleaned and the flame went blue. Nobody knows what they escaped. You do.", "Palnik wyczyszczony, płomień niebieski. Nikt nie wie, co go ominęło. Ty wiesz."] },
      { id: "havalandir", ad: ["Kapıları aç, dedektör as, sabaha yaz", "Open the doors, hang a detector, book it for morning", "Otwórz drzwi, powieś czujnik, zapisz na rano"], etki: { onlem: "isitma", parca: { isitma: 2, guvenlik: 2 }, kasa: -80 }, son: ["Dedektör yeşil yanıyor. Bütün gece gözün onda kaldı.", "The detector glows green. You watched it all night.", "Czujnik świeci na zielono. Patrzyłeś na niego całą noc."] },
    ] },
  { id: "kazan-kediler", yer: "isitma", ses: ["mırrr", "purrr", "mrrr"], sart: (_s, t) => t.mevsim <= 1, onem: 0,
    t: ["Kazanın üstünde dört kedi uyuyor. Binanın en sıcak, en huzurlu toplantısı: gündem yok, oybirliği var.", "Four cats are asleep on the boiler. The warmest, calmest meeting in the building: no agenda, full agreement.", "Na kotle śpią cztery koty. Najcieplejsze i najspokojniejsze zebranie w budynku: bez porządku obrad, jednomyślnie."],
    sec: [
      { id: "cik", ad: ["Işığı söndür, parmak ucunda çık", "Turn off the light and tiptoe out", "Zgaś światło i wyjdź na palcach"], etki: { guven: { r1: 4 }, hepsi: 1 }, son: ["Sevim Teyze ertesi gün bunu biliyordu. Kediler anlatmış olmalı.", "Sevim knew about it the next day. The cats must have told her.", "Sevim wiedziała o tym nazajutrz. Koty musiały jej powiedzieć."] },
      { id: "foto", ad: ["Fotoğrafını gruba at", "Post a photo to the group", "Wrzuć zdjęcie na grupę"], etki: { hepsi: 2, guven: { r3: -2 }, grup: "kedi-foto" }, son: ["On bir kalp, bir “hijyen?” yorumu. Yorum Elif'ten.", "Eleven hearts and one “hygiene?”. That one's from Elif.", "Jedenaście serduszek i jedno „higiena?”. To od Elif."] },
    ] },
  { id: "cop-fare", yer: "temizlik", ses: ["hışır hışır", "rustle rustle", "szur szur"], sart: (s) => p(s, "temizlik") < 68, onem: 3,
    t: ["Çöp odasında bir hareket. Feneri tuttun: üç fare, bir lahmacun. Lahmacun kaybediyor.", "Something moves in the bin room. You raise the torch: three mice, one lahmacun. The lahmacun is losing.", "W śmietniku coś się rusza. Świecisz: trzy myszy, jeden lahmacun. Lahmacun przegrywa."],
    sec: [
      { id: "bagla", ad: ["Poşetleri bağla, kapağı kapat", "Tie the bags and shut the lid", "Zawiąż worki i zamknij klapę"], etki: { parca: { temizlik: 5 }, onlem: "temizlik" }, son: ["Fareler B bloğa taşındı. Diplomatik bir kriz olabilir.", "The mice moved to Block B. A diplomatic crisis may follow.", "Myszy przeniosły się do bloku B. Może być kryzys dyplomatyczny."] },
      { id: "not", ad: ["Cemal'in kepengine not bırak", "Leave a note on Cemal's shutter", "Zostaw kartkę na rolecie Cemala"], etki: { parca: { temizlik: 3 }, guven: { r10: -3 } }, son: ["“Benim lahmacunum faresiz satılır,” diye cevap yazmış.", "“My lahmacun is sold without mice,” he wrote back.", "„Mój lahmacun sprzedaję bez myszy” – odpisał."] },
    ] },
  { id: "merdiven-sevim", yer: "merdiven", kisi: "r1", ses: ["şırş şırş", "swish swish", "szuru-buru"], onem: 2,
    t: ["Saat 01.20. Sevim Teyze merdiven siliyor. “Gündüz basıyorlar evladım,” diyor.", "1:20 a.m. Sevim is mopping the stairs. “In the daytime they walk on it, dear.”", "1:20 w nocy. Sevim myje schody. „W dzień po nich chodzą, dziecko.”"],
    sec: [
      { id: "kova", ad: ["Kovayı sen taşı", "Carry the bucket for her", "Ponieś za nią wiadro"], etki: { guven: { r1: 9 }, parca: { temizlik: 3 } }, son: ["Yedi kat, bir kova, bir ömürlük hikâye. Altıncı katta kocasını anlattı.", "Seven floors, one bucket, a lifetime of stories. On the sixth she told you about her husband.", "Siedem pięter, jedno wiadro, historia całego życia. Na szóstym opowiedziała o mężu."] },
      { id: "yatir", ad: ["“Git yat, ben birini bulurum”", "“Go to bed, I'll find someone”", "„Idź spać, znajdę kogoś”"], etki: { guven: { r1: 3 } }, son: ["“Buldun mu?” diye soracak. Her gün.", "“Did you find someone?” she will ask. Every day.", "„Znalazłeś kogoś?” – będzie pytać. Codziennie."] },
    ] },
  { id: "kapi-mendil", yer: "guvenlik", ses: ["gıcırr", "creeeak", "skrzyyp"], sart: (s) => p(s, "guvenlik") < 66, onem: 3, kisi: "r8",
    t: ["Dış kapı aralık. Arasına mendil kutusu sıkıştırılmış. Biri ya anahtarını unutmuş ya bizi.", "The front door is ajar, wedged with a box of tissues. Someone forgot either their key or the rest of us.", "Drzwi wejściowe uchylone, podparte pudełkiem chusteczek. Ktoś zapomniał albo klucza, albo o nas."],
    sec: [
      { id: "kapat", ad: ["Kapıyı kapat, kilidi yağla", "Shut it and oil the lock", "Zamknij i naoliw zamek"], etki: { parca: { guvenlik: 5 }, onlem: "guvenlik" }, son: ["Kapı kapandı. Mendil kutusu delil olarak alındı.", "The door shuts. The tissue box is taken as evidence.", "Drzwi zamknięte. Pudełko zabezpieczono jako dowód."] },
      { id: "bekle", ad: ["Bekle, kim gelecek gör", "Wait and see who comes", "Poczekaj, kto przyjdzie"], etki: { guven: { r8: 8 }, bil: ["r8"], parca: { guvenlik: 2 } }, son: ["Barış geldi, kucağında üç paket. Anahtarı kaybolalı iki ay olmuş, söyleyememiş.", "Barış turns up with three parcels. He lost his key two months ago and never dared say so.", "Przychodzi Barış z trzema paczkami. Dwa miesiące temu zgubił klucz i nie śmiał powiedzieć."] },
    ] },
  { id: "posta-yabanci", yer: "guvenlik", ses: ["çıt… çıt", "click… click", "klik… klik"], onem: 2,
    t: ["Posta kutularının önünde biri zarfları karıştırıyor. “9 numaranın misafiriyim,” diyor. 9 numara da şu an arkanda duruyor.", "Someone is going through the mailboxes. “I'm visiting flat 9.” Flat 9 happens to be standing right behind you.", "Ktoś grzebie w skrzynkach. „Jestem gościem spod dziewiątki.” Dziewiątka stoi właśnie za tobą."],
    sec: [
      { id: "eslik", ad: ["Kapıya kadar eşlik et", "Walk him to the door", "Odprowadź go do drzwi"], etki: { parca: { guvenlik: 4 }, guven: { r8: 4, r9: 3 } }, son: ["Barış kaskını çıkarmadı bile. Adam çok hızlı misafirliği bitirdi.", "Barış didn't even take off his helmet. The man ended his visit very quickly.", "Barış nawet nie zdjął kasku. Pan bardzo szybko skończył wizytę."] },
      { id: "polis", ad: ["Polisi ara, tutanak tutulsun", "Call the police and file a report", "Wezwij policję, spisz protokół"], etki: { parca: { guvenlik: 5 }, guven: { r7: 4, r9: 4, r12: -1 } }, son: ["Tutanak iki sayfa. Nuran Hoca iki yazım hatası buldu.", "The report ran to two pages. Nuran found two spelling mistakes.", "Protokół ma dwie strony. Nuran znalazła dwa błędy."] },
    ] },
  { id: "bekci", yer: "guvenlik", ses: ["horrr", "zzz", "chrrr"], sart: (s) => Boolean(s.apt?.hizmet?.guvenlik), onem: 1,
    t: ["Kulübede ışık var, bekçi de var. Uyanık olan yalnız ışık.", "The booth has a light and a watchman. Only the light is awake.", "W budce jest światło i stróż. Nie śpi tylko światło."],
    sec: [
      { id: "tiklat", ad: ["Camı tıklat", "Tap on the glass", "Zastukaj w szybę"], etki: { parca: { guvenlik: 3 } }, son: ["“Gözümü dinlendiriyordum.” Gözü üç saattir dinleniyormuş.", "“I was resting my eyes.” For three hours, it seems.", "„Oczy odpoczywały.” Od trzech godzin."] },
      { id: "ort", ad: ["Üstünü ört, turu sen at", "Cover him and do his round", "Przykryj go i zrób obchód za niego"], etki: { hepsi: 1, parca: { guvenlik: 1 } }, son: ["Yeni doğan bebeği varmış. Ertesi gece sana çay getirdi.", "He has a newborn at home. The next night he brought you tea.", "Ma w domu noworodka. Następnej nocy przyniósł ci herbatę."] },
    ] },
  { id: "otopark-not", yer: "otopark", kisi: "r4", ses: ["düt düt", "beep beep", "pip pip"], onem: 2,
    t: ["Kemal Bey'in yerinde yabancı bir araç. Camında not: “Beş dakikaya geliyorum.” Not dünkü.", "A stranger's car is in Kemal's spot. A note on the windscreen: “Back in five minutes.” The note is from yesterday.", "Na miejscu Kemala stoi obce auto. Za szybą kartka: „Wracam za pięć minut.” Kartka jest z wczoraj."],
    sec: [
      { id: "cekici", ad: ["Çekiciyi ara", "Call the tow truck", "Wezwij lawetę"], etki: { guven: { r4: 6 }, parca: { otopark: 2 } }, son: ["Kemal Bey pencereden izledi. Alkışladığını kimseye söyleme.", "Kemal watched from the window. Don't tell anyone he clapped.", "Kemal patrzył z okna. Nie mów nikomu, że klaskał."] },
      { id: "kibar", ad: ["Kibar bir not bırak", "Leave a polite note", "Zostaw grzeczną kartkę"], etki: { guven: { r4: -3, r8: 1 }, parca: { otopark: 1 } }, son: ["Cevap geldi: “Beş dakikaya geliyorum.”", "A reply came: “Back in five minutes.”", "Przyszła odpowiedź: „Wracam za pięć minut.”"] },
    ] },
  { id: "otopark-krater", yer: "otopark", ses: ["tak!", "clunk!", "łup!"], sart: (s) => p(s, "otopark") < 68, onem: 3,
    t: ["Fener ışığında çukurlar krater gibi. Birinin içinde bir ayakkabı teki var. Öbür teki muhtemelen sahibinde.", "In the torchlight the potholes look like craters. In one lies a single shoe. The other is presumably still with its owner.", "W świetle latarki dziury wyglądają jak kratery. W jednej leży but. Drugi ma pewnie właściciel."],
    sec: [
      { id: "doldur", ad: ["Çakılla doldur, bas", "Fill it with gravel and stamp", "Zasyp żwirem i udepcz"], etki: { parca: { otopark: 5 }, onlem: "otopark" }, son: ["Bir gece işi, bir mevsim dayanır.", "One night's work that lasts a season.", "Robota na jedną noc, starczy na sezon."] },
      { id: "serit", ad: ["Etrafına şerit çek", "Put tape around it", "Ogrodź taśmą"], etki: { onlem: "otopark" }, son: ["Çocuklar şeridi olay yeri sanıp ifade almaya başladı.", "The kids decided it was a crime scene and started taking statements.", "Dzieci uznały to za miejsce zbrodni i zaczęły przesłuchania."] },
    ] },
  { id: "otopark-termos", yer: "otopark", kisi: "r13", ses: ["fısır fısır", "whisper", "szeptu-szeptu"], onem: 0,
    t: ["Rıza Bey'in kızıyla damadı arabada oturuyor, termosla çay içiyor. “Evde babam var,” diyorlar. Evliler ve kırk iki yaşındalar.", "Rıza's daughter and son-in-law are sitting in the car with a thermos. “Dad's at home,” they say. They are married and forty-two.", "Córka Rızy z mężem siedzą w aucie z termosem. „W domu jest tata” – mówią. Są małżeństwem i mają po czterdzieści dwa lata."],
    sec: [
      { id: "gormedi", ad: ["Görmedin say", "You saw nothing", "Nic nie widziałeś"], etki: { guven: { r13: 3 } }, son: ["Rıza Bey zaten biliyormuş. Termosu o doldurmuş.", "Rıza already knew. He filled the thermos.", "Rıza i tak wiedział. To on nalał herbaty do termosu."] },
      { id: "cay", ad: ["Bir bardak çay iste", "Ask for a glass", "Poproś o szklankę"], etki: { guven: { r13: 5 }, bil: ["r13"] }, son: ["Arka koltukta üçüncü kişi oldun. Bina hakkında çok şey öğrendin.", "You became the third wheel in the back seat and learned a great deal about the building.", "Zostałeś trzeci na tylnym siedzeniu i wiele się dowiedziałeś o budynku."] },
    ] },
  { id: "avlu-kedi", yer: "avlu", ses: ["miyav", "meow", "miau"], onem: 1, kisi: "r1",
    t: ["Kamelyanın altında yeni bir kedi. Bir gözü kapalı, öbürü seni denetliyor.", "A new cat under the pergola. One eye closed, the other auditing you.", "Nowy kot pod altaną. Jedno oko zamknięte, drugie cię kontroluje."],
    sec: [
      { id: "sevim", ad: ["Sevim Teyze'ye haber ver", "Tell Sevim", "Powiedz Sevim"], etki: { guven: { r1: 6, r3: -2 } }, son: ["Adı şimdiden konmuş: Denetçi.", "It already has a name: the Auditor.", "Ma już imię: Audytor."] },
      { id: "mama", ad: ["Kabını doldur, geç", "Fill its bowl and move on", "Napełnij miskę i idź dalej"], etki: { guven: { r1: 3 }, kasa: -5 }, son: ["Kedi başını salladı. Bütçe onaylandı.", "The cat nodded. Budget approved.", "Kot skinął głową. Budżet zatwierdzony."] },
    ] },
  { id: "avlu-salincak", yer: "avlu", kisi: "r2", ses: ["gıy… gıy…", "squeak… squeak…", "skrzyp… skrzyp…"], onem: 1,
    t: ["Salıncak kendi kendine sallanıyor. Rüzgâr yok. Tamam, Murat'ın küçüğüymüş. Saat 23.10.", "The swing is moving on its own. There is no wind. All right, it's Murat's youngest. It's 11:10 p.m.", "Huśtawka rusza się sama. Wiatru nie ma. Dobrze, to najmłodsze Murata. Jest 23:10."],
    sec: [
      { id: "gotur", ad: ["Elinden tut, eve götür", "Take the child home by the hand", "Weź dziecko za rękę i odprowadź"], etki: { guven: { r2: 7 } }, son: ["Murat kapıyı pantolonsuz açtı, teşekkür ederken fark etti.", "Murat opened the door without trousers and noticed halfway through thanking you.", "Murat otworzył bez spodni i zauważył to w połowie podziękowań."] },
      { id: "salla", ad: ["On kere salla, sonra götür", "Ten pushes, then home", "Dziesięć pchnięć i do domu"], etki: { guven: { r2: 5, r5: 3 } }, son: ["Onuncuda uyuyakaldı. En kısa toplantın buydu, en verimlisi de.", "Asleep by the tenth. Your shortest meeting, and the most productive.", "Przy dziesiątym zasnęło. Twoje najkrótsze zebranie i najbardziej owocne."] },
    ] },
  { id: "avlu-hasan", yer: "avlu", kisi: "r0", ses: ["hıh hıh", "ahem", "ekhm"], onem: 2,
    t: ["Hasan Abi bankta oturuyor. “Şu ağacı ben diktim,” diyor, “yetmiş sekizde. O da emekli oldu, hâlâ ayakta.”", "Hasan is on the bench. “I planted that tree,” he says, “in seventy-eight. It's retired too, and still standing.”", "Hasan siedzi na ławce. „To drzewo ja sadziłem” – mówi – „w siedemdziesiątym ósmym. Też na emeryturze, a stoi.”"],
    sec: [
      { id: "otur", ad: ["Yanına otur, ağacı dinle", "Sit down and hear about the tree", "Usiądź i posłuchaj o drzewie"], etki: { guven: { r0: 8 }, bil: ["r0"] }, son: ["Binanın ilk kışını anlattı. Kömür kuyruğunda herkes herkesi tanırmış.", "He told you about the building's first winter. In the coal queue, everyone knew everyone.", "Opowiedział o pierwszej zimie w budynku. W kolejce po węgiel wszyscy się znali."] },
      { id: "kok", ad: ["“Kökleri otoparkı kaldırıyor”", "“Its roots are lifting the car park”", "„Jego korzenie podnoszą parking”"], etki: { guven: { r0: -7, r4: 3 }, parca: { otopark: 2 } }, son: ["“O kök benden de derin,” dedi, kalktı.", "“Those roots go deeper than I do,” he said, and got up.", "„Te korzenie sięgają głębiej niż ja” – powiedział i wstał."] },
    ] },
  { id: "kat4-desibel", yer: "kat4", kisi: "r7", ses: ["şşşt!", "shhh!", "ćśśś!"], onem: 2,
    t: ["Nuran Hoca sahanlıkta, elinde desibel ölçer. “Kırk iki,” diyor. “Sen konuşunca elli bir oldu.”", "Nuran is on the landing with a decibel meter. “Forty-two,” she says. “It went to fifty-one when you spoke.”", "Nuran stoi na półpiętrze z decybelomierzem. „Czterdzieści dwa” – mówi. „Jak się odezwałeś, pięćdziesiąt jeden.”"],
    sec: [
      { id: "fisilda", ad: ["Fısıltıyla özür dile", "Apologise in a whisper", "Przeproś szeptem"], etki: { guven: { r7: 7 }, bil: ["r7"] }, son: ["“Kırk üç,” dedi. Bu ondan gelebilecek en sıcak cümle.", "“Forty-three,” she said. From her, that is affection.", "„Czterdzieści trzy” – powiedziała. U niej to czułość."] },
      { id: "okan", ad: ["Cihazı Okan'ın kapısına tut", "Point it at Okan's door", "Przystaw go do drzwi Okana"], etki: { guven: { r7: 8, r6: -5 } }, son: ["Doksan altı. Nuran Hoca rakamı çerçeveletecek.", "Ninety-six. Nuran is having the number framed.", "Dziewięćdziesiąt sześć. Nuran oprawi tę liczbę w ramki."] },
    ] },
  { id: "kat4-matkap", yer: "kat4", kisi: "r6", ses: ["VRRRR", "VRRRR", "WRRRR"], sart: (s) => !s.flags?.chainFlags?.gurultuYasak, onem: 2,
    t: ["Dördüncü kattan matkap sesi. Saat 23.40. Kapıyı Okan açıyor: “Abi vallahi son delik.”", "A drill on the fourth floor. It's 11:40 p.m. Okan opens: “I swear this is the last hole.”", "Wiertarka na czwartym. Jest 23:40. Otwiera Okan: „Przysięgam, ostatnia dziura.”"],
    sec: [
      { id: "fis", ad: ["Fişi çek", "Pull the plug", "Wyciągnij wtyczkę"], etki: { guven: { r7: 7, r6: -6 }, iliski: ["r6", "r7", -4] }, son: ["Sessizlik. Karşı kapının deliğinden bir göz sana selam verdi.", "Silence. An eye at the peephole opposite salutes you.", "Cisza. Oko w judaszu naprzeciwko ci zasalutowało."] },
      { id: "tut", ad: ["Rafı tut, çabuk bitsin", "Hold the shelf so it ends quickly", "Przytrzymaj półkę, będzie szybciej"], etki: { guven: { r6: 9, r7: -5 } }, son: ["Raf eğri ama dostluk doğru. Bitti sandın, bir delik daha varmış.", "The shelf is crooked but the friendship is straight. You thought that was it; there was one more hole.", "Półka krzywa, przyjaźń prosta. Myślałeś, że koniec, była jeszcze jedna dziura."] },
    ] },
  { id: "kat5-fisilti", yer: "kat5", kisi: "r9", ses: ["fısır fısır", "psst psst", "psst psst"], sart: (s) => (s.politics?.confidence ?? 60) < 62 || Boolean(s.apt?.rakip), onem: 3,
    t: ["Beşinci kat sahanlığında iki gölge: Fatma Teyze ile Kemal Bey. Seni görünce havadan bahsetmeye başladılar. Hava falan yok.", "Two shadows on the fifth-floor landing: Fatma and Kemal. They see you and start talking about the weather. There is no weather.", "Dwa cienie na półpiętrze: Fatma i Kemal. Na twój widok zaczynają mówić o pogodzie. Pogody nie ma żadnej."],
    sec: [
      { id: "otur", ad: ["“Ben de çay içerim” de, otur", "“I'd love some tea too,” and sit", "„Też napiję się herbaty” i usiądź"], etki: { guven: { r9: 5, r4: 3 }, bil: ["r9", "r4"] }, son: ["Senden bahsediyorlarmış. Artık seninle bahsediyorlar.", "They had been talking about you. Now they are talking with you.", "Rozmawiali o tobie. Teraz rozmawiają z tobą."] },
      { id: "dinle", ad: ["Köşeyi dön, dinle", "Turn the corner and listen", "Skręć za róg i podsłuchaj"], etki: { bil: ["r9", "r4", "r0", "r13", "r7"] }, son: ["Beş kişinin ne düşündüğünü öğrendin. İkisi seni şaşırttı.", "You learned what five people think. Two of them surprised you.", "Wiesz już, co myśli pięć osób. Dwie cię zaskoczyły."] },
    ] },
  { id: "kat6-leyla", yer: "kat6", kisi: "r11", ses: ["of…", "sigh…", "ech…"], sart: (s) => (s.apt?.borc?.r11 || 0) > 0 || g(s, "r11") < 60, onem: 2,
    t: ["Leyla merdivende oturuyor, elinde fatura. İçeride çocuklar uyuyor. “Burada kimse benden bir şey istemiyor,” diyor.", "Leyla is sitting on the stairs with a bill. The children are asleep inside. “Nobody wants anything from me out here.”", "Leyla siedzi na schodach z rachunkiem. Dzieci śpią. „Tu nikt niczego ode mnie nie chce.”"],
    sec: [
      { id: "sus", ad: ["Yanına otur, bir şey isteme", "Sit beside her and ask for nothing", "Usiądź obok i o nic nie proś"], etki: { guven: { r11: 10 }, bil: ["r11"] }, son: ["On dakika sustunuz. Bu binanın en iyi konuşmasıydı.", "Ten minutes of silence. It was the best conversation in this building.", "Dziesięć minut ciszy. Najlepsza rozmowa w tym budynku."] },
      { id: "borc", ad: ["Borcu nazikçe hatırlat", "Gently mention the debt", "Delikatnie wspomnij o długu"], etki: { guven: { r11: -9 } }, son: ["Nazikçeydi. Yine de içeri girdi.", "It was gentle. She went inside anyway.", "Było delikatnie. I tak weszła do środka."] },
    ] },
  { id: "kat3-basamak", yer: "kat3", kisi: "r5", ses: ["tıkır", "wobble", "chybot"], onem: 2,
    t: ["Ayşe üçüncü kattaki basamağı gösteriyor. Oynuyor. “Kızım her sabah buna basıyor.”", "Ayşe shows you a step on the third floor. It wobbles. “My girl stands on this every morning.”", "Ayşe pokazuje stopień na trzecim. Chybocze się. „Moja mała staje na nim co rano.”"],
    sec: [
      { id: "simdi", ad: ["Şimdi sabitle", "Fix it now", "Przymocuj teraz"], etki: { guven: { r5: 9, r2: 2 }, parca: { guvenlik: 2 }, kasa: -15 }, son: ["Gece ikide çekiç sesi. Nuran Hoca bu sefer sustu.", "Hammering at two in the morning. For once, Nuran said nothing.", "Młotek o drugiej w nocy. Tym razem Nuran milczała."] },
      { id: "yarin", ad: ["Üstüne çarpı koy, yarına yaz", "Mark it with an X for tomorrow", "Zaznacz krzyżykiem, zapisz na jutro"], etki: { guven: { r5: -2 } }, son: ["Çarpının yanına küçük bir ayak resmi çizilmiş. Bekliyor.", "Someone drew a small foot next to the X. Waiting.", "Obok krzyżyka ktoś narysował małą stopę. Czeka."] },
    ] },
  { id: "kat2-stetoskop", yer: "kat2", kisi: "r3", ses: ["gulp", "glug", "glu-glu"], sart: (s) => p(s, "su") < 80, onem: 2,
    t: ["Elif duvarı stetoskopla dinliyor. “Kolonun içinde su var,” diyor, “ama dışarı çıkmaya henüz karar vermemiş.”", "Elif is listening to the wall with a stethoscope. “There's water in the riser,” she says, “but it hasn't decided to come out yet.”", "Elif osłuchuje ścianę stetoskopem. „W pionie jest woda” – mówi – „ale jeszcze nie zdecydowała, że wyjdzie.”"],
    sec: [
      { id: "olc", ad: ["Ölçümü beraber alın", "Take the readings together", "Zróbcie pomiary razem"], etki: { parca: { su: 3 }, onlem: "su", guven: { r3: 7 } }, son: ["Bir tablo, üç grafik, bir önlem. Elif gülümsedi, tablo da.", "One table, three charts, one precaution. Elif smiled. So did the table.", "Jedna tabela, trzy wykresy, jedno zabezpieczenie. Elif się uśmiechnęła. Tabela też."] },
      { id: "uyu", ad: ["“Git uyu Elif”", "“Go to sleep, Elif”", "„Idź spać, Elif”"], etki: { guven: { r3: -4 } }, son: ["Uyumadı. Rapor sabah kapındaydı.", "She didn't. The report was at your door by morning.", "Nie poszła. Rano raport leżał pod drzwiami."] },
    ] },
  { id: "sokak-simit", yer: "sokak", ses: ["siimiit", "siimiit!", "siimiit!"], onem: 1,
    t: ["Köşede simitçi son simitleri sayıyor. “Sizin bina meşhur,” diyor. “Asansörü bütün mahalle konuşuyor.”", "On the corner the simit seller is counting his last ones. “Your building's famous,” he says. “The whole street talks about that lift.”", "Na rogu sprzedawca liczy ostatnie simity. „Wasz budynek jest sławny” – mówi. „O tej windzie gada cała ulica.”"],
    sec: [
      { id: "al", ad: ["Kalanları al, kapı kollarına as", "Buy the rest and hang them on the doorknobs", "Kup resztę i powieś na klamkach"], etki: { kasa: -48, hepsi: 2 }, son: ["Sabah on altı kapıda on altı simit. Kimden geldiğini herkes bildi.", "Sixteen simits on sixteen doors by morning. Everyone knew who.", "Rano szesnaście simitów na szesnastu drzwiach. Wszyscy wiedzieli od kogo."] },
      { id: "sor", ad: ["“Ne konuşuyorlarmış?”", "“What are they saying?”", "„A co mówią?”"], etki: { bil: 4 }, son: ["Simitçi senden iyi muhbir çıktı. Dört ismi ezberden saydı.", "The simit seller turned out to be a better informant than you. He listed four names by heart.", "Sprzedawca okazał się lepszym informatorem niż ty. Wymienił z pamięci cztery nazwiska."] },
    ] },
  { id: "sokak-emlakci", yer: "sokak", kisi: "r4", ses: ["çat", "flash", "błysk"], onem: 1,
    t: ["Bir emlakçı gece vakti, flaşla, cephenin fotoğrafını çekiyor. “Işık güzel,” diyor.", "An estate agent is photographing the façade. At night. With a flash. “The light's lovely,” he says.", "Pośrednik fotografuje fasadę. W nocy. Z fleszem. „Ładne światło” – mówi."],
    sec: [
      { id: "kart", ad: ["Kartını al, Kemal'e ver", "Take his card for Kemal", "Weź wizytówkę dla Kemala"], etki: { guven: { r4: 6, r0: -5 } }, son: ["Kemal Bey kartı cüzdanına koydu. Hasan Abi bunu üç kat aşağıdan hissetti.", "Kemal put the card in his wallet. Hasan felt it two floors below.", "Kemal schował wizytówkę. Hasan poczuł to dwa piętra niżej."] },
      { id: "satilik", ad: ["“Burası satılık değil”", "“This place isn't for sale”", "„To nie jest na sprzedaż”"], etki: { guven: { r0: 7, r1: 3, r4: -3 } }, son: ["Adam gitti, fotoğraf kaldı. Fotoğrafta sen de varsın, elinde fener.", "He left, the photo stayed. You're in it, holding a torch.", "Odszedł, zdjęcie zostało. Jesteś na nim, z latarką."] },
    ] },
  { id: "merdiven-otomatik", yer: "merdiven", ses: ["çıt", "click", "pstryk"], onem: 1, kisi: "r13",
    t: ["Merdiven otomatiği 40 saniye yanıyor. Rıza Bey'in yedinci kata çıkması 70 saniye. Aradaki 30 saniyede herkes aynı kelimeyi söylüyor.", "The stair light stays on for 40 seconds. Rıza needs 70 to reach the seventh floor. In the missing 30, everyone says the same word.", "Światło na klatce świeci 40 sekund. Rıza potrzebuje 70, by wejść na siódme. W brakujących 30 wszyscy mówią to samo słowo."],
    sec: [
      { id: "uzat", ad: ["Süreyi 90 saniyeye al", "Set it to 90 seconds", "Ustaw na 90 sekund"], etki: { guven: { r13: 6, r1: 4, r0: 2 }, kasa: -20 }, son: ["O kelime binada artık daha az duyuluyor.", "That word is heard less often in the building now.", "To słowo słychać teraz w budynku rzadziej."] },
      { id: "bant", ad: ["Basamaklara fosforlu bant", "Glow tape on the steps", "Taśma fluorescencyjna na stopniach"], etki: { parca: { guvenlik: 3 }, guven: { r5: 4 }, kasa: -60 }, son: ["Merdiven uçak pisti gibi oldu. Çocuklar iniş izni istiyor.", "The stairs look like a runway. The kids are requesting permission to land.", "Schody wyglądają jak pas startowy. Dzieci proszą o zgodę na lądowanie."] },
    ] },
  { id: "merdiven-posta", yer: "merdiven", kisi: "r14", ses: ["pat", "flop", "plask"], onem: 0,
    t: ["14 numaranın posta kutusu taşmış. En üstte mahkeme zarfı, altında pizza broşürü. Hayat bu sırayla geliyor.", "Flat 14's mailbox is overflowing. A court envelope on top, a pizza flyer underneath. Life comes in that order.", "Skrzynka czternastki się przelewa. Na wierzchu koperta z sądu, pod spodem ulotka z pizzą. Życie przychodzi w tej kolejności."],
    sec: [
      { id: "topla", ad: ["Düzelt, kapağını kapat", "Tidy it and close the flap", "Poukładaj i zamknij klapkę"], etki: { hepsi: 1 }, son: ["Melis bunu fark etti. Avukatı aracılığıyla teşekkür etti.", "Melis noticed. She thanked you through her lawyer.", "Melis zauważyła. Podziękowała przez adwokata."] },
      { id: "cikar", ad: ["Kapısına kadar çıkar", "Take it up to her door", "Zanieś pod drzwi"], etki: { hepsi: 1, grup: "melis-tesekkur" }, son: ["Kapı üç parmak açıldı. “Sağ ol,” dedi, “pizzaya birlikte bakarız belki.”", "The door opened three fingers wide. “Thanks,” she said. “Maybe we'll look at the pizza together.”", "Drzwi uchyliły się na trzy palce. „Dzięki” – powiedziała. „Może razem obejrzymy tę pizzę.”"] },
    ] },
  { id: "eski-zarf", yer: "merdiven", ses: ["hışş", "rustle", "szelest"], sart: (s) => !s.apt?.gorulen?.["eski-zarf"], onem: 1,
    t: ["Merdiven altındaki eski kasada bir zarf: “1994 boya parası.” İçinde altı milyon lira. Bugünün parasıyla altı lira.", "In the old safe under the stairs, an envelope: “Paint money, 1994.” Six million lira inside. In today's money, six lira.", "W starym sejfie pod schodami koperta: „Na farbę, 1994.” W środku sześć milionów lir. W dzisiejszych pieniądzach sześć lir."],
    sec: [
      { id: "defter", ad: ["Karar defterine yapıştır", "Glue it into the minute book", "Wklej do księgi uchwał"], etki: { hepsi: 3 }, son: ["Herkes gelip baktı. Boya hâlâ yapılmamıştı.", "Everyone came to look. The painting still hadn't been done.", "Wszyscy przyszli obejrzeć. Malowania nadal nie było."] },
      { id: "nuran", ad: ["Nuran Hoca'ya ver, ders olsun", "Give it to Nuran for a lesson", "Daj Nuran, będzie na lekcję"], etki: { guven: { r7: 6, r5: 2 } }, son: ["Çocuklara enflasyonu anlattı. En çok Kemal Bey etkilendi.", "She taught the kids about inflation. Kemal was the most shaken.", "Opowiedziała dzieciom o inflacji. Najbardziej przejął się Kemal."] },
    ] },
  { id: "yangin-tupu", yer: "merdiven", ses: ["tın", "clang", "brzdęk"], sart: (s) => p(s, "guvenlik") < 74, onem: 2,
    t: ["Yangın tüpünün son kontrol tarihi 2009. Yanında bir çiçek saksısı var. Çiçek daha güncel.", "The fire extinguisher was last checked in 2009. There's a flowerpot next to it. The flower is more up to date.", "Ostatni przegląd gaśnicy: 2009. Obok stoi doniczka. Kwiatek jest bardziej aktualny."],
    sec: [
      { id: "yeni", ad: ["Yenisini al, her kata bir tane", "Buy new ones, one per floor", "Kup nowe, po jednej na piętro"], etki: { kasa: -900, parca: { guvenlik: 7 }, guven: { r13: 4, r3: 3 } }, son: ["Rıza Bey tüpün yanında fotoğraf çektirdi.", "Rıza had his picture taken next to it.", "Rıza zrobił sobie przy niej zdjęcie."] },
      { id: "cevir", ad: ["Etiketi duvara çevir", "Turn the label to the wall", "Obróć etykietę do ściany"], etki: { parca: { guvenlik: -2 }, guven: { r3: -3 } }, son: ["Sorun çözüldü. Yangın çıkmadığı sürece.", "Problem solved. As long as there's no fire.", "Problem rozwiązany. Dopóki się nie pali."] },
    ] },
  { id: "hava-sis", yer: "avlu", ses: ["…", "…", "…"], sart: (_s, _t, h) => h === "sis", onem: 1,
    t: ["Sis avluyu yutmuş. Kamelyanın tepesi ada gibi. Bina gemiye benziyor, sen de kaptanına.", "Fog has swallowed the courtyard. The pergola roof looks like an island. The building looks like a ship, and you like its captain.", "Mgła połknęła dziedziniec. Dach altany jak wyspa. Budynek wygląda jak statek, a ty jak jego kapitan."],
    sec: [
      { id: "bak", ad: ["Bir dakika dur, bak", "Stop for a minute and look", "Zatrzymaj się na chwilę i popatrz"], etki: { hepsi: 1 }, son: ["On altı pencereden on altı kişi aynı sise bakıyordu.", "From sixteen windows, sixteen people were looking at the same fog.", "Z szesnastu okien szesnaście osób patrzyło w tę samą mgłę."] },
      { id: "devam", ad: ["Kapıları tek tek kontrol et", "Check the doors one by one", "Sprawdź drzwi po kolei"], etki: { parca: { guvenlik: 3 } }, son: ["Hepsi kilitli. Bir tek kaptan köşkü açık.", "All locked. Only the bridge was open.", "Wszystkie zamknięte. Otwarty tylko mostek."] },
    ] },
  { id: "hava-kar", yer: "avlu", ses: ["gırç gırç", "crunch crunch", "chrup chrup"], sart: (_s, _t, h) => h === "kar", onem: 1,
    t: ["Kar otoparkı affetmiş. Çukurlar, çizikler, yağ lekeleri: hepsi bembeyaz. Sabaha kadar geçerli.", "Snow has forgiven the car park. Potholes, scratches, oil stains: all white. Valid until morning.", "Śnieg wybaczył parkingowi. Dziury, rysy, plamy oleju: wszystko białe. Ważne do rana."],
    sec: [
      { id: "kure", ad: ["Basamakları kürele", "Shovel the steps", "Odśnież stopnie"], etki: { parca: { guvenlik: 4 }, guven: { r1: 3, r0: 3, r8: 2 } }, son: ["Sabah ilk çıkan Sevim Teyze kaymadı. Kayanlar listesi boş.", "Sevim was first out and didn't slip. The slip list is empty.", "Sevim wyszła pierwsza i się nie poślizgnęła. Lista poszkodowanych pusta."] },
      { id: "kartopu", ad: ["B bloğa kartopu at", "Throw a snowball at Block B", "Rzuć śnieżką w blok B"], etki: { hepsi: 2 }, son: ["Cevap geldi. Savaş kırk dakika sürdü, kazanan yok, üşüyen çok.", "They answered. The war lasted forty minutes. No winners, many cold hands.", "Odpowiedzieli. Wojna trwała czterdzieści minut. Zwycięzców brak, zmarzniętych wielu."] },
    ] },
  { id: "hava-sicak", yer: "avlu", ses: ["horr… horr…", "zzz… zzz…", "chrr… chrr…"], sart: (_s, _t, h) => h === "sicak", onem: 1,
    t: ["Herkes balkonda uyuyor. On altı yatak, on altı horlama. Nuran Hoca kulak tıkaçlı, Okan matkapsız.", "Everyone is asleep on their balcony. Sixteen beds, sixteen snores. Nuran in earplugs, Okan without his drill.", "Wszyscy śpią na balkonach. Szesnaście łóżek, szesnaście chrapań. Nuran w zatyczkach, Okan bez wiertarki."],
    sec: [
      { id: "su", ad: ["Soğuk su dağıt", "Hand out cold water", "Roznieś zimną wodę"], etki: { kasa: -25, hepsi: 2 }, son: ["Uykusunda teşekkür eden oldu. Adını karıştırdı ama olsun.", "Someone thanked you in their sleep. They got your name wrong, but still.", "Ktoś podziękował przez sen. Pomylił imię, ale trudno."] },
      { id: "sessiz", ad: ["Parmak ucunda geç", "Tiptoe past", "Przejdź na palcach"], etki: { guven: { r7: 3 }, hepsi: 1 }, son: ["Binanın en sessiz gecesi. Sen de bir parçasıydın.", "The building's quietest night. You were part of it.", "Najcichsza noc w budynku. Byłeś jej częścią."] },
    ] },
];
